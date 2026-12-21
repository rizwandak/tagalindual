let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastClickAt = 0;

const SFX_KEY = 'tagalindual:sfx';

export function isSfxEnabled(): boolean {
  try {
    return localStorage.getItem(SFX_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSfxEnabled(on: boolean) {
  try {
    localStorage.setItem(SFX_KEY, on ? 'on' : 'off');
  } catch {
    /* penyimpanan tidak tersedia */
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined' || !isSfxEnabled()) return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.14,
  freqEnd?: number,
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Desis / tepukan: derau disaring, bisa menyapu frekuensi */
function playNoise(
  ctx: AudioContext,
  startOffset: number,
  duration: number,
  freq: number,
  peakGain = 0.1,
  freqEnd?: number,
) {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const now = ctx.currentTime + startOffset;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.1;
  filter.frequency.setValueAtTime(freq, now);
  if (freqEnd) filter.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + Math.min(0.03, duration / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.02);
}

const PENTATONIC = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093, 2349.32];

/** Kerlip lonceng acak, nada pentatonik supaya selalu enak didengar */
export function playSparkleSfx(count = 5) {
  const ctx = getCtx();
  if (!ctx) return;
  for (let i = 0; i < count; i += 1) {
    const f = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)] ?? 1318.51;
    playTone(ctx, f, i * 0.055 + Math.random() * 0.02, 0.22, 'sine', 0.06);
  }
}

/** Klik taktil berlapis. Dipanggil juga oleh pendengar global; panggilan ganda dalam 220ms diabaikan */
export function playClickSfx() {
  const now = performance.now();
  if (now - lastClickAt < 220) return;
  lastClickAt = now;
  const ctx = getCtx();
  if (!ctx) return;
  const detune = 0.94 + Math.random() * 0.12;
  playTone(ctx, 480 * detune, 0, 0.09, 'sine', 0.12, 780 * detune);
  playTone(ctx, 1500 * detune, 0, 0.03, 'triangle', 0.05);
}

/** Pop kecil saat memilih opsi atau memasang blok */
export function playPopSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  const d = 0.95 + Math.random() * 0.1;
  playTone(ctx, 360 * d, 0, 0.1, 'sine', 0.14, 860 * d);
  playTone(ctx, 1240 * d, 0.03, 0.06, 'triangle', 0.05);
}

/** Whoosh saat pindah halaman */
export function playSwooshSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  playNoise(ctx, 0, 0.26, 500, 0.07, 3200);
  playTone(ctx, 300, 0, 0.2, 'sine', 0.04, 620);
}

/** Cicit lucu maskot saat dicolek */
export function playSqueakSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  const d = 0.9 + Math.random() * 0.25;
  playTone(ctx, 720 * d, 0, 0.1, 'sine', 0.13, 1500 * d);
  playTone(ctx, 1400 * d, 0.1, 0.14, 'sine', 0.12, 980 * d);
  playTone(ctx, 2100 * d, 0.02, 0.07, 'triangle', 0.04);
  playSparkleSfx(2);
}

/** Bonk lembut saat node terkunci ditekan */
export function playLockedSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 190, 0, 0.12, 'square', 0.06, 150);
  playTone(ctx, 150, 0.1, 0.18, 'square', 0.06, 110);
}

/** Nada "ding" ceria dua not naik saat jawaban benar, ditambah kerlip */
export function playCorrectSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 587.33, 0, 0.14, 'sine', 0.15); // D5
  playTone(ctx, 880.0, 0.09, 0.28, 'sine', 0.17); // A5
  playTone(ctx, 1174.66, 0.18, 0.3, 'triangle', 0.06);
  playSparkleSfx(3);
}

/** Buzz turun + "boing" lembut saat jawaban salah */
export function playWrongSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 240, 0, 0.14, 'sawtooth', 0.07);
  playTone(ctx, 185, 0.11, 0.22, 'sawtooth', 0.07);
  playTone(ctx, 330, 0.26, 0.3, 'sine', 0.1, 110);
}

/** Streak combo: nada makin tinggi, kerlip makin ramai */
export function playComboSfx(comboCount: number) {
  const ctx = getCtx();
  if (!ctx) return;
  const boost = Math.min(6, Math.max(0, comboCount - 1)) * 45;
  playTone(ctx, 587.33 + boost, 0, 0.12, 'sine', 0.14);
  playTone(ctx, 880.0 + boost, 0.08, 0.24, 'triangle', 0.16);
  if (comboCount >= 3) {
    playTone(ctx, 1174.66 + boost, 0.16, 0.3, 'sine', 0.14);
  }
  playSparkleSfx(Math.min(8, 2 + comboCount));
}

/** Isi ulang nyawa: tiga nada naik */
export function playRefillSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  [523.25, 659.25, 880].forEach((f, i) => playTone(ctx, f, i * 0.09, 0.2, 'triangle', 0.14));
  playSparkleSfx(3);
}

/** Fanfare + bass + tepuk tangan penonton. Lebih panjang bila 100% */
export function playFanfareSfx(perfect = false) {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = perfect
    ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
    : [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(ctx, freq, idx * 0.085, idx === notes.length - 1 ? 0.55 : 0.18, 'triangle', 0.16);
  });
  const end = notes.length * 0.085;
  playTone(ctx, 130.81, 0, 0.5, 'sine', 0.16);
  playTone(ctx, 196, end, 0.6, 'sine', 0.12);
  [523.25, 659.25, 783.99].forEach((f) => playTone(ctx, f, end, 0.7, 'sine', 0.06));

  // Tepuk tangan: rentetan desis pendek
  const claps = perfect ? 26 : 12;
  for (let i = 0; i < claps; i += 1) {
    playNoise(ctx, end + 0.1 + i * 0.075 + Math.random() * 0.05, 0.06, 1800 + Math.random() * 2200, 0.06);
  }
  playSparkleSfx(perfect ? 9 : 4);
}

/** Letak blok / drop: gedebuk kecil */
export function playDropSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 220, 0, 0.12, 'sine', 0.16, 90);
  playTone(ctx, 1100, 0, 0.03, 'triangle', 0.05);
}

/** Pasang pendengar global: setiap tap tombol/tautan berbunyi, tanpa menyentuh tiap komponen */
export function installUiSounds() {
  if (typeof document === 'undefined') return;
  document.addEventListener(
    'pointerdown',
    (e) => {
      const target = e.target as Element | null;
      const el = target?.closest?.('button, a, [role="button"]');
      if (!el) return;
      if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return;
      if (el.closest('[data-sfx="off"]')) return;
      playClickSfx();
    },
    { passive: true },
  );
}
