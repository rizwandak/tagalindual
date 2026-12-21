import { Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import type { MultipleChoicePayload } from '@/data/types';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { Mascot } from '@/components/Mascot';
import { SpeakableSentence } from '@/components/SpeakableSentence';
import { Card } from '@/components/ui/card';
import { playPopSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { cn } from '@/lib/utils';

interface MultipleChoiceStepProps {
  payload: MultipleChoicePayload;
  selectedOptionId: string | null;
  disabled?: boolean;
  isReverse?: boolean;
  onSelectOption: (optionId: string) => void;
}

export function MultipleChoiceStep({
  payload,
  selectedOptionId,
  disabled,
  isReverse = false,
  onSelectOption,
}: MultipleChoiceStepProps) {
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <span
            className={cn(
              'inline-block rounded-full border-2 px-3.5 py-1 font-heading text-xs font-extrabold',
              isReverse
                ? 'border-[#D97706]/50 bg-[#FFF6D6] text-amber-900'
                : 'border-[#0038A8]/25 bg-[#EAF1FF] text-[#0038A8]',
            )}
          >
            {isReverse ? 'Balik · Indonesia → Tagalog' : 'Pilihan Ganda Audio & Teks'}
          </span>
          <h2 className="font-heading text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
            {payload.prompt}
          </h2>
        </div>
        <Mascot
          who="sari"
          mood={selectedOptionId ? 'cheer' : 'think'}
          size={68}
          interactive
          className="hidden sm:block"
        />
      </div>

      {(payload.audioTl || (payload.promptTokens && payload.promptTokens.length > 0)) && (
        <Card className="chamfer pat-banig-ink flex flex-wrap items-center gap-4 border-2 border-b-[6px] border-[#0038A8]/25 bg-white p-5 sm:p-6">
          {payload.audioTl && (
            <AudioSpeaker text={payload.audioTl} size="md" autoPlayOnMount />
          )}
          {payload.promptTokens && payload.promptTokens.length > 0 ? (
            <SpeakableSentence tokens={payload.promptTokens} size="lg" />
          ) : (
            payload.audioTl && (
              <span className="font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {payload.audioTl}
              </span>
            )
          )}
        </Card>
      )}

      {/* Maksimal 4 opsi taktil 3D */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {payload.options.slice(0, 4).map((opt, idx) => {
          const isSelected = selectedOptionId === opt.id;
          const badgeLetter = String.fromCharCode(65 + idx);
          return (
            <motion.button
              key={opt.id}
              type="button"
              disabled={disabled}
              whileHover={disabled ? undefined : { y: -2 }}
              whileTap={disabled ? undefined : { y: 2, scale: 0.98 }}
              onClick={() => {
                if (disabled) return;
                playPopSfx();
                if (opt.audioTl) speakTagalog(opt.audioTl, 'normal');
                onSelectOption(opt.id);
              }}
              className={cn(
                'sheen min-h-[68px] flex items-center justify-between gap-3 rounded-2xl border-2 border-b-[5px] p-4 text-left transition-colors cursor-pointer select-none',
                isSelected
                  ? 'border-[#D97706] bg-[#FFF6D6] text-slate-950 ring-4 ring-[#FCD116]/35'
                  : 'border-[#E7E0CC] bg-white text-slate-800 hover:border-[#0038A8]/40 hover:bg-[#EAF1FF]/40',
                disabled && 'cursor-default',
              )}
            >
              <div className="flex min-w-0 items-start sm:items-center gap-3">
                <span
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-b-[3px] font-heading text-sm font-extrabold mt-0.5 sm:mt-0',
                    isSelected
                      ? 'border-[#D97706] bg-[#FCD116] text-slate-950'
                      : 'border-[#E7E0CC] bg-[#FFFDF6] text-[#0038A8]',
                  )}
                >
                  {badgeLetter}
                </span>
                <div className="min-w-0">
                  <p className="font-heading text-base font-extrabold leading-snug break-words">
                    {opt.label}
                  </p>
                  {opt.sublabel && (
                    <p className="mt-0.5 text-xs font-semibold text-slate-600 leading-snug break-words">
                      {opt.sublabel}
                    </p>
                  )}
                </div>
              </div>

              {opt.audioTl && (
                <Volume2
                  className={cn(
                    'h-4 w-4 shrink-0',
                    isSelected ? 'text-amber-900' : 'text-[#0038A8] opacity-75',
                  )}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
