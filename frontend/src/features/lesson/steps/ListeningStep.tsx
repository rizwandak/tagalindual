import { Ear } from 'lucide-react';
import type { ListeningPayload } from '@/data/types';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { Card } from '@/components/ui/card';
import { WordBlockAssembler } from './WordBlockAssembler';

interface ListeningStepProps {
  payload: ListeningPayload;
  disabled?: boolean;
  revealTranscript?: boolean;
  onChangeAnswer: (words: string[]) => void;
}

export function ListeningStep({
  payload,
  disabled,
  revealTranscript = false,
  onChangeAnswer,
}: ListeningStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#F59E0B]/30 bg-[#FFF6D6] px-3 py-1 text-xs font-heading font-extrabold uppercase tracking-wider text-amber-800">
          <Ear className="h-3.5 w-3.5" />
          Latihan Mendengar
        </span>
        <h2 className="font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
          {payload.prompt}
        </h2>
      </div>

      <Card className="flex flex-col items-center justify-center gap-4 bg-white p-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-4">
          <AudioSpeaker
            text={payload.audioTl}
            size="lg"
            label="Putar Ucapan"
            autoPlayOnMount
          />
        </div>
        <div className="text-sm text-slate-500">
          {revealTranscript ? (
            <div className="rounded-2xl border-2 border-[#16A34A]/30 bg-[#F0FDF4] px-4 py-2 text-left">
              <p className="font-heading font-bold text-[#16A34A]">{payload.audioTl}</p>
              <p className="text-xs text-slate-600">Arti: “{payload.meaningId}”</p>
            </div>
          ) : (
            <p className="font-medium">
              Gunakan tombol <strong>kura-kura (0.6x)</strong> bila ingin mendengar tiap suku kata.
            </p>
          )}
        </div>
      </Card>

      <WordBlockAssembler
        wordBank={payload.wordBank}
        speakBlocksAsTagalog
        disabled={disabled}
        onChangeAnswer={onChangeAnswer}
      />
    </div>
  );
}
