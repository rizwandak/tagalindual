import type { SentenceBuilderPayload } from '@/data/types';
import { AudioSpeaker } from '@/components/AudioSpeaker';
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
    <div className="space-y-6">
      <div className="space-y-2">
        <span className="inline-block rounded-full border-2 border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-heading font-extrabold uppercase tracking-wider text-[#0038A8]">
          Susun Kalimat · Drag & Drop
        </span>
        <h2 className="font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {payload.prompt}
        </h2>
      </div>

      {(payload.promptAudioTl || (payload.promptTokens && payload.promptTokens.length > 0)) && (
        <Card className="flex flex-wrap items-center gap-4 bg-white p-4 sm:p-5">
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
