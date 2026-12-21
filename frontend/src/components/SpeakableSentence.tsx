import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { WordToken } from '@/data/types';
import { speakTagalog } from '@/audio/speech';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface SpeakableSentenceProps {
  tokens: WordToken[];
  size?: 'md' | 'lg';
  className?: string;
}

/**
 * Interactive Word Hover/Tap Audio:
 * Setiap kata Tagalog bisa diklik/di-hover untuk mendengar pengucapan kata tersebut
 * secara terpisah dan melihat arti harfiahnya dalam tooltip kecil.
 */
export function SpeakableSentence({ tokens, size = 'lg', className }: SpeakableSentenceProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <TooltipProvider delayDuration={120}>
      <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-2', className)}>
        {tokens.map((tok, idx) => {
          const cleanWord = tok.tl.replace(/[.,!?]/g, '');
          const isOpen = openIdx === idx;
          return (
            <Tooltip
              key={`${tok.tl}-${idx}`}
              open={isOpen}
              onOpenChange={(next) => setOpenIdx(next ? idx : null)}
            >
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => {
                    setOpenIdx(idx);
                    speakTagalog(tok.pronunciation || cleanWord, 'normal');
                  }}
                  className={cn(
                    'group inline-flex items-center gap-1 rounded-xl border-b-2 border-dashed border-[#0038A8]/50 px-1.5 py-1 font-heading font-bold text-slate-900 transition-colors hover:border-[#0038A8] hover:bg-[#EAF1FF] hover:text-[#0038A8] cursor-pointer',
                    size === 'lg' ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg',
                  )}
                >
                  <span>{tok.tl}</span>
                  <Volume2 className="h-3.5 w-3.5 text-[#0038A8] opacity-60 group-hover:opacity-100" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">
                <div className="flex flex-col items-center gap-0.5 text-center">
                  <span className="text-[11px] uppercase tracking-wider text-[#FCD116]">
                    Arti harfiah
                  </span>
                  <span className="text-sm font-bold text-white">{tok.id}</span>
                </div>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
