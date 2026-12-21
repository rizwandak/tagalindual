import { Ear } from 'lucide-react';
import type { ListeningPayload } from '@/data/types';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { Mascot } from '@/components/Mascot';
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
    <div className="space-y-5">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#D97706]/50 bg-[#FFF6D6] px-3.5 py-1 font-heading text-xs font-extrabold text-amber-900">
          <Ear className="h-3.5 w-3.5" />
          Latihan Mendengar
        </span>
        <h2 className="font-heading text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
          {payload.prompt}
        </h2>
      </div>

      {/* Panggung Audio Biru Filipina dengan Pola Sinar Matahari */}
      <div className="chamfer pat-rays relative overflow-hidden border-2 border-b-[6px] border-[#002B80] bg-[#0038A8] p-5 text-white sm:p-7">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <AudioSpeaker
              text={payload.audioTl}
              size="lg"
              label="Putar Ucapan"
              autoPlayOnMount
            />
            {revealTranscript ? (
              <div className="rounded-2xl border-2 border-white/30 bg-white/15 px-4 py-2 text-left">
                <p className="font-heading text-lg font-extrabold text-[#FCD116]">
                  {payload.audioTl}
                </p>
                <p className="text-xs font-semibold text-white/90">Arti: “{payload.meaningId}”</p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm font-semibold text-white/90 text-center sm:text-left">
                Ketuk tombol kura-kura (0.6x) untuk mendengar tiap suku kata lebih pelan.
              </p>
            )}
          </div>

          <Mascot
            who="sari"
            mood={revealTranscript ? 'cheer' : 'think'}
            size={84}
            interactive
            className="shrink-0"
          />
        </div>
      </div>

      <WordBlockAssembler
        wordBank={payload.wordBank}
        speakBlocksAsTagalog
        disabled={disabled}
        onChangeAnswer={onChangeAnswer}
      />
    </div>
  );
}
