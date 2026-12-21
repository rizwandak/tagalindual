import { Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { MultipleChoicePayload } from '@/data/types';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { SpeakableSentence } from '@/components/SpeakableSentence';
import { Card } from '@/components/ui/card';
import { playClickSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { cn } from '@/lib/utils';

interface MultipleChoiceStepProps {
  payload: MultipleChoicePayload;
  selectedOptionId: string | null;
  disabled?: boolean;
  onSelectOption: (optionId: string) => void;
}

export function MultipleChoiceStep({
  payload,
  selectedOptionId,
  disabled,
  onSelectOption,
}: MultipleChoiceStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <span className="inline-block rounded-full border-2 border-[#E7E0CC] bg-[#FFFDF6] px-3 py-1 text-xs font-heading font-extrabold uppercase tracking-wider text-[#0038A8]">
          Pilihan Ganda Audio & Teks
        </span>
        <h2 className="font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {payload.prompt}
        </h2>
      </div>

      {(payload.audioTl || (payload.promptTokens && payload.promptTokens.length > 0)) && (
        <Card className="flex flex-wrap items-center gap-4 bg-white p-4 sm:p-5">
          {payload.audioTl && (
            <AudioSpeaker text={payload.audioTl} size="md" autoPlayOnMount />
          )}
          {payload.promptTokens && payload.promptTokens.length > 0 ? (
            <SpeakableSentence tokens={payload.promptTokens} size="lg" />
          ) : (
            payload.audioTl && (
              <span className="font-heading text-2xl font-extrabold text-slate-900">
                {payload.audioTl}
              </span>
            )
          )}
        </Card>
      )}

      {/* Maksimal 4 opsi sesuai Hukum Cognitive Load Reduction & Fitts's Law >= 48px */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {payload.options.slice(0, 4).map((opt, idx) => {
          const isSelected = selectedOptionId === opt.id;
          const badgeLetter = String.fromCharCode(65 + idx);
          return (
            <motion.button
              key={opt.id}
              type="button"
              disabled={disabled}
              whileTap={disabled ? undefined : { y: 2 }}
              onClick={() => {
                if (disabled) return;
                playClickSfx();
                if (opt.audioTl) speakTagalog(opt.audioTl, 'normal');
                onSelectOption(opt.id);
              }}
              className={cn(
                'min-h-[64px] flex items-center justify-between gap-3 rounded-2xl border-2 border-b-4 p-4 text-left transition-all cursor-pointer select-none',
                isSelected
                  ? 'border-[#0038A8] bg-[#EAF1FF] text-[#0038A8]'
                  : 'border-[#E7E0CC] bg-white text-slate-800 hover:border-slate-300 hover:bg-[#FFFDF6]',
                disabled && 'cursor-default',
              )}
            >
              <div className="flex min-w-0 items-start sm:items-center gap-3">
                <span
                  className={cn(
                    'flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border-2 font-heading text-xs sm:text-sm font-extrabold mt-0.5 sm:mt-0',
                    isSelected
                      ? 'border-[#0038A8] bg-[#0038A8] text-white'
                      : 'border-[#E7E0CC] bg-[#FFFDF6] text-slate-500',
                  )}
                >
                  {badgeLetter}
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-sm sm:text-base font-bold leading-snug break-words">
                    {opt.label}
                  </p>
                  {opt.sublabel && (
                    <p className="mt-0.5 text-xs font-medium text-slate-500 leading-snug break-words">
                      {opt.sublabel}
                    </p>
                  )}
                </div>
              </div>

              {opt.audioTl && (
                <Volume2 className="h-4 w-4 shrink-0 text-[#0038A8] opacity-70" />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
