import { API_BASE_URL } from '@/api/client';

export type SpeechRateMode = 'normal' | 'slow';
export type FilipinoVoiceGender = 'female' | 'male';
export type SpeechSource = 'neural' | 'browser';

export interface ActiveSpeechState {
  text: string;
  mode: SpeechRateMode;
  source?: SpeechSource;
}

type SpeechListener = (state: ActiveSpeechState | null) => void;

const listeners = new Set<SpeechListener>();
let activeState: ActiveSpeechState | null = null;
let lastSpeechSource: SpeechSource | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];
let fallbackTimer: number | null = null;
let currentAudio: HTMLAudioElement | null = null;
let playSeq = 0;

// Client-side Blob URL cache agar kata yang pernah diputar langsung instan 0ms
const blobUrlCache = new Map<string, string>();
let preferredGender: FilipinoVoiceGender = 'female';

export function getPreferredVoiceGender(): FilipinoVoiceGender {
  if (typeof window === 'undefined') return preferredGender;
  const saved = window.localStorage.getItem('tagalindual.voiceGender');
  if (saved === 'male' || saved === 'female') preferredGender = saved;
  return preferredGender;
}

export function setPreferredVoiceGender(gender: FilipinoVoiceGender) {
  preferredGender = gender;
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('tagalindual.voiceGender', gender);
  }
}

function notify(next: ActiveSpeechState | null) {
  activeState = next;
  listeners.forEach((fn) => fn(next));
}

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  cachedVoices = window.speechSynthesis.getVoices();
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
}

function pickBrowserFallbackVoice(): { voice: SpeechSynthesisVoice | null; lang: string } {
  if (cachedVoices.length === 0) loadVoices();

  // Utamakan voice Neural/Online jika ada di browser (Edge/Chrome)
  const neuralTl = cachedVoices.find(
    (v) => /^(fil|tl)/i.test(v.lang) && /natural|neural|online|blessica|angelo/i.test(v.name),
  );
  if (neuralTl) return { voice: neuralTl, lang: neuralTl.lang };

  const exactTl = cachedVoices.find((v) => /^(fil|tl)(-PH)?$/i.test(v.lang));
  if (exactTl) return { voice: exactTl, lang: exactTl.lang };

  const prefixTl = cachedVoices.find(
    (v) =>
      v.lang.toLowerCase().startsWith('fil') ||
      v.lang.toLowerCase().startsWith('tl') ||
      /filipino|tagalog/i.test(v.name),
  );
  if (prefixTl) return { voice: prefixTl, lang: prefixTl.lang };

  const indo = cachedVoices.find(
    (v) => v.lang.toLowerCase().startsWith('id') || /indonesia/i.test(v.name),
  );
  if (indo) return { voice: indo, lang: indo.lang };

  return { voice: cachedVoices[0] ?? null, lang: 'fil-PH' };
}

function normalizeTagalogText(raw: string): string {
  return raw
    .replace(/·/g, '')
    .replace(/\bOo\b/g, 'Oo')
    .replace(/Taga-Indonesia/gi, 'Taga Indonesia')
    .trim();
}

function normalizeForIndonesianFallback(raw: string): string {
  return raw
    .replace(/\bOo\b/g, 'O, o')
    .replace(/\boo\b/g, 'o, o')
    .replace(/\bNg\b/g, 'Nang')
    .replace(/\bng\b/g, 'nang')
    .replace(/Taga-Indonesia/gi, 'Taga Indonesia');
}

export function stopSpeech() {
  playSeq += 1;
  if (fallbackTimer !== null) {
    globalThis.clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.src = '';
    } catch {
      // ignore
    }
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  notify(null);
}

function speakWithBrowserFallback(cleaned: string, mode: SpeechRateMode, seq: number) {
  if (seq !== playSeq) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    fallbackTimer = globalThis.setTimeout(() => notify(null), 850) as unknown as number;
    return;
  }

  const rate = mode === 'slow' ? 0.6 : 0.98;
  try {
    const { voice, lang } = pickBrowserFallbackVoice();
    const isNativeTl = /^(fil|tl)/i.test(lang);
    const textToRead = isNativeTl ? cleaned : normalizeForIndonesianFallback(cleaned);

    const utterance = new SpeechSynthesisUtterance(textToRead);
    if (voice) utterance.voice = voice;
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1.02;

    const estimatedMs = Math.max(900, Math.min(6000, (cleaned.length * 85) / rate));
    fallbackTimer = globalThis.setTimeout(() => {
      if (seq === playSeq) notify(null);
    }, estimatedMs + 600) as unknown as number;

    utterance.onend = () => {
      if (seq === playSeq) notify(null);
    };
    utterance.onerror = () => {
      if (seq === playSeq) notify(null);
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    notify(null);
  }
}

async function fetchFromEndpoint(url: string, timeoutMs = 12000): Promise<string> {
  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('audio')) {
      throw new Error('Response bukan audio MP3');
    }
    const blob = await res.blob();
    if (blob.size < 200) throw new Error('Audio kosong');
    return URL.createObjectURL(blob);
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

async function fetchNeuralBlobUrl(
  text: string,
  mode: SpeechRateMode,
  gender: FilipinoVoiceGender,
): Promise<string> {
  const key = `${gender}:${mode}:${text}`;
  const cached = blobUrlCache.get(key);
  if (cached) return cached;

  const params = new URLSearchParams({
    text,
    slow: mode === 'slow' ? '1' : '0',
    voice: gender,
  });

  const candidates = API_BASE_URL
    ? [`${API_BASE_URL}/api/tts?${params.toString()}`, `/api/tts?${params.toString()}`]
    : [`/api/tts?${params.toString()}`];

  let lastErr: unknown = null;
  for (const endpoint of candidates) {
    try {
      const url = await fetchFromEndpoint(endpoint, 12000);
      blobUrlCache.set(key, url);
      return url;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr ?? new Error('TTS unavailable');
}

/**
 * Memutar suara pelafalan Tagalog Asli (Native Neural `fil-PH-BlessicaNeural` / `AngeloNeural`)
 * dengan fallback otomatis ke Web Speech API apabila offline.
 */
export function speakTagalog(text: string, mode: SpeechRateMode = 'normal') {
  const cleaned = normalizeTagalogText(text);
  if (!cleaned) return;

  stopSpeech();
  const mySeq = playSeq;
  notify({ text: text.trim(), mode });

  if (typeof window === 'undefined') {
    notify(null);
    return;
  }

  const gender = getPreferredVoiceGender();

  void (async () => {
    try {
      const blobUrl = await fetchNeuralBlobUrl(cleaned, mode, gender);
      if (mySeq !== playSeq) return;

      lastSpeechSource = 'neural';
      notify({ text: text.trim(), mode, source: 'neural' });

      const audio = new Audio(blobUrl);
      currentAudio = audio;

      audio.onended = () => {
        if (mySeq === playSeq) {
          currentAudio = null;
          notify(null);
        }
      };

      audio.onerror = () => {
        if (mySeq === playSeq) {
          currentAudio = null;
          lastSpeechSource = 'browser';
          notify({ text: text.trim(), mode, source: 'browser' });
          speakWithBrowserFallback(cleaned, mode, mySeq);
        }
      };

      await audio.play();
    } catch {
      if (mySeq === playSeq) {
        lastSpeechSource = 'browser';
        notify({ text: text.trim(), mode, source: 'browser' });
        speakWithBrowserFallback(cleaned, mode, mySeq);
      }
    }
  })();
}

export function subscribeSpeechState(listener: SpeechListener): () => void {
  listeners.add(listener);
  listener(activeState);
  return () => {
    listeners.delete(listener);
  };
}

export function getActiveSpeechState(): ActiveSpeechState | null {
  return activeState;
}

export function getLastSpeechSource(): SpeechSource | null {
  return lastSpeechSource;
}
