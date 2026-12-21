import type { SentenceBuilderPayload } from '@/data/types';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { Mascot } from '@/components/Mascot';
import { SpeakableSentence } from '@/components/SpeakableSentence';
import { Card } from '@/components/ui/card';
import { WordBlockAssembler } from './WordBlockAssembler';

interface SentenceBuilderStepProps {
  payload: SentenceBuilderPayload;
  disabled?: boolean;
  onChangeAnswer: (words: string[]) => void;
}

export function SentenceBuilderStep({
  payload,
  disabled,
  onChangeAnswer,
}: SentenceBuilderStepProps) {
  const isTagalogBlocks = payload.direction === 'id_to_tl';

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <span
            className={`inline-block rounded-full border-2 px-3.5 py-1 font-heading text-xs font-extrabold ${
              isTagalogBlocks
                ? 'border-[#D97706]/50 bg-[#FFF6D6] text-amber-900'
                : 'border-[#0038A8]/25 bg-[#EAF1FF] text-[#0038A8]'
            }`}
          >
            {isTagalogBlocks ? 'Susun Kalimat · Indonesia → Tagalog' : 'Susun Kalimat · Tagalog → Indonesia'}
          </span>
          <h2 className="font-heading text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
            {payload.prompt}
          </h2>
        </div>
        <Mascot who="juan" mood="happy" size={68} interactive className="hidden sm:block" />
      </div>

      {(payload.promptAudioTl || (payload.promptTokens && payload.promptTokens.length > 0)) && (
        <Card className="chamfer pat-banig-ink flex flex-wrap items-center gap-4 border-2 border-b-[6px] border-[#0038A8]/25 bg-white p-5">
          {payload.promptAudioTl && (
            <AudioSpeaker text={payload.promptAudioTl} size="md" autoPlayOnMount />
          )}
          {payload.promptTokens && payload.promptTokens.length > 0 && (
            <SpeakableSentence tokens={payload.promptTokens} size="lg" />
          )}
        </Card>
      )}

      <WordBlockAssembler
        wordBank={payload.wordBank}
        speakBlocksAsTagalog={isTagalogBlocks}
        blockAudioMap={payload.blockAudioMap}
        disabled={disabled}
        onChangeAnswer={onChangeAnswer}
      />
    </div>
  );
}
