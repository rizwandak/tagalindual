let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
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
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Suara klik taktil halus saat memilih blok atau tombol */
export function playClickSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 560, 0, 0.055, 'triangle', 0.08);
}

/** Nada "ding" ceria dua not naik saat jawaban benar */
export function playCorrectSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 587.33, 0, 0.14, 'sine', 0.15); // D5
  playTone(ctx, 880.0, 0.09, 0.28, 'sine', 0.17); // A5
}

/** Suara "buzz" lembut dua not turun saat jawaban salah */
export function playWrongSfx() {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 240, 0, 0.14, 'sawtooth', 0.07);
  playTone(ctx, 185, 0.11, 0.22, 'sawtooth', 0.07);
}

/** Suara streak combo makin tinggi nadanya sesuai jumlah jawaban benar beruntun! */
export function playComboSfx(comboCount: number) {
  const ctx = getCtx();
  if (!ctx) return;
  const boost = Math.min(6, Math.max(0, comboCount - 1)) * 45;
  playTone(ctx, 587.33 + boost, 0, 0.12, 'sine', 0.14);
  playTone(ctx, 880.0 + boost, 0.08, 0.24, 'triangle', 0.16);
  if (comboCount >= 3) {
    playTone(ctx, 1174.66 + boost, 0.16, 0.3, 'sine', 0.14);
  }
}

/** Fanfare arpeggio meriah saat menyelesaikan lesson (ekstra megah bila 100% Perfect!) */
export function playFanfareSfx(perfect = false) {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = perfect
    ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98]
    : [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(
      ctx,
      freq,
      idx * 0.085,
      idx === notes.length - 1 ? 0.55 : 0.18,
      'triangle',
      0.16,
    );
  });
}
