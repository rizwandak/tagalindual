import { useEffect, useState } from 'react';
import { Turtle, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  speakTagalog,
  subscribeSpeechState,
  type ActiveSpeechState,
} from '@/audio/speech';
import { cn } from '@/lib/utils';

export interface AudioSpeakerProps {
  text: string;
  showSlow?: boolean;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  autoPlayOnMount?: boolean;
  className?: string;
}

export function AudioSpeaker({
  text,
  showSlow = true,
  size = 'md',
  label,
  autoPlayOnMount = false,
  className,
}: AudioSpeakerProps) {
  const [speech, setSpeech] = useState<ActiveSpeechState | null>(null);

  useEffect(() => subscribeSpeechState(setSpeech), []);

  useEffect(() => {
    if (!autoPlayOnMount || !text) return;
    const id = window.setTimeout(() => {
      speakTagalog(text, 'normal');
    }, 220);
    return () => window.clearTimeout(id);
  }, [autoPlayOnMount, text]);

  const isPlayingNormal = speech?.text === text.trim() && speech?.mode === 'normal';
  const isPlayingSlow = speech?.text === text.trim() && speech?.mode === 'slow';
  const isFallback =
    speech?.text === text.trim() && speech?.source === 'browser';

  const mainSizes = {
    sm: 'min-h-[48px] min-w-[48px] px-3 rounded-xl',
    md: 'min-h-[52px] min-w-[52px] px-4 rounded-2xl',
    lg: 'min-h-[64px] min-w-[64px] px-5 rounded-2xl',
  }[size];

  const slowSizes = {
    sm: 'min-h-[48px] min-w-[48px] px-2.5 rounded-xl',
    md: 'min-h-[52px] min-w-[52px] px-3.5 rounded-2xl',
    lg: 'min-h-[64px] min-w-[56px] px-4 rounded-2xl',
  }[size];

  return (
    <div className={cn('inline-flex flex-wrap items-center gap-2.5', className)}>
      {/* Tombol Speaker Utama (1.0x) */}
      <motion.button
        type="button"
        whileTap={{ y: 2 }}
        onClick={(e) => {
          e.stopPropagation();
          speakTagalog(text, 'normal');
        }}
        aria-label={`Dengarkan pelafalan normal: ${text}`}
        title="Putar suara normal (1.0x)"
        className={cn(
          'sheen inline-flex items-center justify-center gap-2.5 bg-[#0038A8] text-white border-2 border-[#002B80] border-b-4 hover:bg-[#002B80] active:translate-y-[2px] active:border-b-2 font-heading font-extrabold transition-colors cursor-pointer select-none',
          mainSizes,
        )}
      >
        {isPlayingNormal ? (
          <span className="inline-flex items-end gap-[3px] h-5 w-5 justify-center" aria-hidden>
            {[0, 1, 2, 3].map((bar) => (
              <motion.span
                key={bar}
                className="w-[3px] rounded-full bg-[#FCD116]"
                animate={{ height: ['6px', '18px', '8px', '16px', '6px'] }}
                transition={{
                  duration: 0.65,
                  repeat: Infinity,
                  delay: bar * 0.1,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </span>
        ) : (
          <Volume2 className={cn(size === 'lg' ? 'h-7 w-7' : 'h-5 w-5')} />
        )}
        {label && <span className="text-sm sm:text-base">{label}</span>}
      </motion.button>

      {/* Tombol Kura-kura / Lambat (0.6x) */}
      {showSlow && (
        <motion.button
          type="button"
          whileTap={{ y: 2 }}
          onClick={(e) => {
            e.stopPropagation();
            speakTagalog(text, 'slow');
          }}
          aria-label={`Dengarkan pelafalan lambat (0.6x): ${text}`}
          title="Putar lambat per suku kata (0.6x)"
          className={cn(
            'inline-flex items-center justify-center gap-1.5 bg-white text-[#0038A8] border-2 border-[#E7E0CC] border-b-4 hover:bg-[#EAF1FF] hover:border-[#0038A8]/40 active:translate-y-[2px] active:border-b-2 font-heading font-bold text-xs transition-colors cursor-pointer select-none',
            slowSizes,
            isPlayingSlow && 'border-[#0038A8] bg-[#EAF1FF]',
          )}
        >
          <Turtle className={cn('h-5 w-5', isPlayingSlow && 'animate-bounce text-[#0038A8]')} />
          <span className="hidden sm:inline">0.6x</span>
        </motion.button>
      )}

      {isFallback && (
        <span
          title="Server suara neural belum terjangkau, memakai suara bawaan perangkat."
          className="rounded-full border border-[#D97706]/40 bg-[#FFF6D6] px-2.5 py-0.5 font-heading text-[11px] font-bold text-amber-900"
        >
          Suara perangkat
        </span>
      )}
    </div>
  );
}
