/**
 * Wrapper Web Speech Recognition (input suara mikrofon user) untuk latihan pelafalan Tagalog.
 * Mendukung Chrome, Edge, Android Chrome, dan Safari modern.
 */

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return Boolean(getRecognitionCtor());
}

export interface WordMatchResult {
  word: string;
  matched: boolean;
}

export interface PronunciationEvaluation {
  score: number; // 0..100
  passed: boolean; // >= 70
  transcript: string;
  words: WordMatchResult[];
}

function normalizeToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9ñ\s-]/gi, '')
    .replace(/-/g, ' ')
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0] ?? 0;
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j] ?? 0;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min((dp[j] ?? 0) + 1, (dp[j - 1] ?? 0) + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n] ?? 0;
}

function tokenSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  // Toleransi ejaan suara yang umum dalam transkripsi Tagalog
  const canon = (s: string) =>
    s.replace(/^nang$/, 'ng').replace(/ou/g, 'u').replace(/ph/g, 'f').replace(/c/g, 'k');
  const ca = canon(a);
  const cb = canon(b);
  if (ca === cb) return 1;
  const dist = levenshtein(ca, cb);
  const maxLen = Math.max(ca.length, cb.length);
  return maxLen === 0 ? 1 : Math.max(0, 1 - dist / maxLen);
}

export function evaluatePronunciation(
  targetText: string,
  transcript: string,
): PronunciationEvaluation {
  const targetTokens = normalizeToken(targetText).split(/\s+/).filter(Boolean);
  const spokenTokens = normalizeToken(transcript).split(/\s+/).filter(Boolean);

  if (targetTokens.length === 0) {
    return { score: 100, passed: true, transcript, words: [] };
  }
  if (spokenTokens.length === 0) {
    return {
      score: 0,
      passed: false,
      transcript,
      words: targetTokens.map((word) => ({ word, matched: false })),
    };
  }

  let totalSim = 0;
  const words: WordMatchResult[] = targetTokens.map((tWord) => {
    let best = 0;
    for (const sWord of spokenTokens) {
      const sim = tokenSimilarity(tWord, sWord);
      if (sim > best) best = sim;
    }
    totalSim += best;
    return { word: tWord, matched: best >= 0.72 };
  });

  // Hitung juga kecocokan keseluruhan kalimat tanpa spasi agar frasa tergabung tetap dinilai adil
  const flatTarget = targetTokens.join('');
  const flatSpoken = spokenTokens.join('');
  const flatSim = tokenSimilarity(flatTarget, flatSpoken);

  const avgTokenScore = totalSim / targetTokens.length;
  const score = Math.round(Math.max(avgTokenScore, flatSim * 0.95) * 100);

  return {
    score,
    passed: score >= 70,
    transcript: transcript.trim(),
    words,
  };
}

export interface RecognitionSessionOptions {
  targetText: string;
  lang?: string;
  onInterim?: (text: string) => void;
  onResult?: (evaluation: PronunciationEvaluation) => void;
  onError?: (message: string) => void;
  onEnd?: () => void;
}

export interface ActiveRecognitionController {
  stop: () => void;
  abort: () => void;
}

export function startTagalogRecognition(
  options: RecognitionSessionOptions,
): ActiveRecognitionController | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    options.onError?.(
      'Browser ini belum mendukung pengenalan suara. Gunakan Google Chrome atau Microsoft Edge.',
    );
    options.onEnd?.();
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = options.lang || 'fil-PH';
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;

  let finalTranscript = '';
  let latestTranscript = '';
  let deliveredResult = false;
  let retriedLang = false;

  const finalize = (text: string) => {
    if (deliveredResult) return;
    deliveredResult = true;
    const evaluation = evaluatePronunciation(options.targetText, text);
    options.onResult?.(evaluation);
  };

  recognition.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      if (!result) continue;
      const bestAlt = result[0]?.transcript ?? '';
      if (result.isFinal) {
        finalTranscript += `${bestAlt} `;
      } else {
        interim += `${bestAlt} `;
      }
    }
    latestTranscript = `${finalTranscript}${interim}`.trim();
    if (latestTranscript) {
      options.onInterim?.(latestTranscript);
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'language-not-supported' && !retriedLang) {
      retriedLang = true;
      try {
        recognition.lang = 'tl-PH';
        recognition.start();
        return;
      } catch {
        // fall through to error message
      }
    }

    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      options.onError?.('Izin mikrofon ditolak. Aktifkan izin mikrofon di browser lalu coba lagi.');
    } else if (event.error === 'no-speech') {
      options.onError?.('Suara belum terdengar. Coba dekatkan mikrofon dan ucapkan lebih jelas.');
    } else if (event.error === 'audio-capture') {
      options.onError?.('Mikrofon tidak ditemukan di perangkat ini.');
    } else if (event.error !== 'aborted') {
      options.onError?.('Gagal mengenali suara. Silakan coba ketuk mikrofon lagi.');
    }
  };

  recognition.onend = () => {
    if (latestTranscript && !deliveredResult) {
      finalize(latestTranscript);
    }
    options.onEnd?.();
  };

  try {
    recognition.start();
  } catch {
    options.onError?.('Tidak bisa memulai mikrofon saat ini. Coba ulangi.');
    options.onEnd?.();
    return null;
  }

  return {
    stop: () => {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
    abort: () => {
      deliveredResult = true;
      try {
        recognition.abort();
      } catch {
        // ignore
      }
    },
  };
}
