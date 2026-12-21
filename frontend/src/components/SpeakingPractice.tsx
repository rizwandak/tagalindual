import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Mic, MicOff, RotateCcw, Square } from 'lucide-react';
import {
  isSpeechRecognitionSupported,
  startTagalogRecognition,
  type ActiveRecognitionController,
  type PronunciationEvaluation,
} from '@/audio/recognition';
import { playCorrectSfx, playPopSfx, playWrongSfx } from '@/audio/sfx';
import { stopSpeech } from '@/audio/speech';
import { cn } from '@/lib/utils';

export interface SpeakingPracticeProps {
  targetText: string;
  compact?: boolean;
  onPass?: (evaluation: PronunciationEvaluation) => void;
  onStateChange?: (state: 'idle' | 'listening' | 'passed' | 'retry') => void;
}

export function SpeakingPractice({
  targetText,
  compact = false,
  onPass,
  onStateChange,
}: SpeakingPracticeProps) {
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [evaluation, setEvaluation] = useState<PronunciationEvaluation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const controllerRef = useRef<ActiveRecognitionController | null>(null);

  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    setListening(false);
    setInterimText('');
    setEvaluation(null);
    setErrorMsg(null);
    controllerRef.current?.abort();
    controllerRef.current = null;
    onStateChange?.('idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetText]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, []);

  const handleToggleMic = () => {
    if (listening) {
      controllerRef.current?.stop();
      setListening(false);
      return;
    }

    stopSpeech();
    playPopSfx();
    setErrorMsg(null);
    setEvaluation(null);
    setInterimText('');
    setListening(true);
    onStateChange?.('listening');

    const ctrl = startTagalogRecognition({
      targetText,
      lang: 'fil-PH',
      onInterim: (text) => setInterimText(text),
      onResult: (result) => {
        setEvaluation(result);
        setInterimText(result.transcript);
        if (result.passed) {
          playCorrectSfx();
          onStateChange?.('passed');
          onPass?.(result);
        } else {
          playWrongSfx();
          onStateChange?.('retry');
        }
      },
      onError: (msg) => {
        setErrorMsg(msg);
        onStateChange?.('idle');
      },
      onEnd: () => {
        setListening(false);
        controllerRef.current = null;
      },
    });

    controllerRef.current = ctrl;
    if (!ctrl) {
      setListening(false);
    }
  };

  if (!supported) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border-2 border-[#E7E0CC] bg-[#FFFDF6] px-4 py-3 text-xs sm:text-sm font-semibold text-slate-600">
        <MicOff className="h-5 w-5 shrink-0 text-slate-400" />
        <span>
          Fitur mikrofon membutuhkan <strong>Google Chrome</strong> atau <strong>Microsoft Edge</strong>.
        </span>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', compact ? 'pt-1' : 'pt-2')}>
      <div className={cn('flex flex-wrap items-center gap-3', !compact && 'flex-col sm:flex-row sm:justify-center')}>
        <motion.button
          type="button"
          whileTap={{ y: 2, scale: 0.96 }}
          onClick={handleToggleMic}
          data-sfx="off"
          aria-pressed={listening}
          aria-label={listening ? 'Hentikan rekaman suara' : `Ucapkan: ${targetText}`}
          className={cn(
            'sheen relative inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-2 border-b-[5px] font-heading font-extrabold transition-colors select-none',
            compact ? 'min-h-[48px] px-4 py-2 text-sm' : 'min-h-[60px] w-full sm:w-auto px-7 py-3 text-base sm:text-lg',
            listening
              ? 'border-[#9F0D1D] bg-[#CE1126] text-white ring-4 ring-[#CE1126]/25'
              : evaluation?.passed
                ? 'border-[#15803D] bg-[#16A34A] text-white hover:bg-[#15803D]'
                : 'border-[#002B80] bg-[#0038A8] text-[#FCD116] hover:bg-[#002B80]',
          )}
        >
          {listening ? (
            <>
              <Square className="h-4 w-4 fill-white text-white" />
              <span>Mendengarkan... (Ketuk stop)</span>
            </>
          ) : evaluation?.passed ? (
            <>
              <CheckCircle2 className="h-5 w-5 text-white" />
              <span>Bagus! Ucapkan lagi</span>
            </>
          ) : (
            <>
              <Mic className={cn(compact ? 'h-4 w-4' : 'h-6 w-6')} />
              <span>{evaluation ? 'Coba ucapkan lagi' : 'Ketuk & Ucapkan'}</span>
            </>
          )}
        </motion.button>

        {evaluation && !listening && (
          <button
            type="button"
            onClick={handleToggleMic}
            data-sfx="off"
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-[#E7E0CC] bg-white px-3.5 py-2 font-heading text-xs font-extrabold text-slate-700 hover:bg-[#FFFDF6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Ulang</span>
          </button>
        )}
      </div>

      {/* Equalizer aktif hanya saat merekam */}
      {listening && (
        <div className="flex items-center justify-center gap-1.5 py-1" aria-hidden>
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="eq-bar h-5 w-1.5 rounded-full bg-[#CE1126]"
              style={{ animationDelay: `${i * 0.08}s` }}
            />
          ))}
        </div>
      )}

      {/* Transkrip sementara */}
      {listening && interimText && (
        <p className="rounded-2xl border-2 border-[#0038A8]/20 bg-[#EAF1FF] px-4 py-2 text-center font-heading text-sm font-bold text-[#0038A8]">
          Terdengar: “{interimText}”
        </p>
      )}

      {/* Pesan error mikrofon */}
      {errorMsg && (
        <p
          role="alert"
          className="rounded-2xl border-2 border-[#CE1126]/30 bg-[#FEF2F2] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[#CE1126]"
        >
          {errorMsg}
        </p>
      )}

      {/* Hasil penilaian kata per kata */}
      {evaluation && !listening && (
        <div
          className={cn(
            'rounded-2xl border-2 p-3.5 sm:p-4 space-y-2.5',
            evaluation.passed
              ? 'border-[#16A34A]/40 bg-[#F0FDF4]'
              : 'border-[#D97706]/40 bg-[#FFF6D6]',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                'font-heading text-sm sm:text-base font-extrabold',
                evaluation.passed ? 'text-[#15803D]' : 'text-amber-900',
              )}
            >
              {evaluation.passed
                ? 'Magaling! Pelafalanmu tepat!'
                : 'Hampir! Coba ulangi kata yang berwarna kuning:'}
            </span>
            <span
              className={cn(
                'rounded-full px-2.5 py-0.5 font-heading text-xs font-extrabold',
                evaluation.passed
                  ? 'bg-[#16A34A] text-white'
                  : 'bg-[#FCD116] text-slate-950',
              )}
            >
              Skor {evaluation.score}%
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {evaluation.words.map((w, idx) => (
              <span
                key={`${w.word}-${idx}`}
                className={cn(
                  'rounded-xl border-2 px-2.5 py-1 font-heading text-xs sm:text-sm font-bold',
                  w.matched
                    ? 'border-[#16A34A]/40 bg-white text-[#15803D]'
                    : 'border-[#D97706]/40 bg-white text-amber-800',
                )}
              >
                {w.word}
              </span>
            ))}
          </div>

          {evaluation.transcript && (
            <p className="text-xs font-semibold text-slate-600">
              Yang tertangkap mikrofon: <em>“{evaluation.transcript}”</em>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
