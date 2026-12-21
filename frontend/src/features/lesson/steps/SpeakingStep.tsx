import { useState } from 'react';
import { Eye, EyeOff, Mic } from 'lucide-react';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { Mascot } from '@/components/Mascot';
import { SpeakingPractice } from '@/components/SpeakingPractice';
import { Card } from '@/components/ui/card';

export interface SpeakingStepPayload {
  type: 'speaking';
  prompt: string;
  indonesianMeaning: string;
  targetTagalog: string;
  syllables?: string;
  explanation: string;
}

interface SpeakingStepProps {
  payload: SpeakingStepPayload;
  onPassed: (score: number) => void;
}

export function SpeakingStep({ payload, onPassed }: SpeakingStepProps) {
  const [showHint, setShowHint] = useState(true);
  const [micState, setMicState] = useState<'idle' | 'listening' | 'passed' | 'retry'>('idle');

  const mascotMood =
    micState === 'passed'
      ? 'cheer'
      : micState === 'listening'
        ? 'think'
        : micState === 'retry'
          ? 'sad'
          : 'happy';

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#CE1126]/30 bg-[#FEF2F2] px-3.5 py-1 font-heading text-xs font-extrabold text-[#CE1126]">
            <Mic className="h-3.5 w-3.5" />
            Latihan Bicara · Indonesia → Tagalog
          </span>
          <h2 className="font-heading text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
            {payload.prompt}
          </h2>
        </div>
        <Mascot who="sari" mood={mascotMood} size={74} interactive className="hidden sm:block" />
      </div>

      {/* Panggung Soal: Arti Indonesia dulu + tombol intip/dengar Tagalog */}
      <Card className="pat-banig-ink overflow-hidden border-b-[6px] bg-white p-5 sm:p-7 space-y-5">
        <div className="text-center space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Ucapkan dalam Bahasa Tagalog
          </p>
          <p className="font-heading text-2xl font-extrabold text-[#0038A8] sm:text-3xl">
            “{payload.indonesianMeaning}”
          </p>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-[#E7E0CC] bg-[#FFFDF6] p-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <AudioSpeaker text={payload.targetTagalog} size="md" label="Dengar contoh" />
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-2xl border-2 border-b-4 border-[#E7E0CC] bg-white px-4 py-2 font-heading text-sm font-extrabold text-slate-700 hover:bg-[#EAF1FF] hover:text-[#0038A8]"
            >
              {showHint ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span>{showHint ? 'Sembunyikan teks' : 'Lihat teks Tagalog'}</span>
            </button>
          </div>

          {showHint && (
            <div className="text-center pt-1">
              <p className="font-heading text-xl font-extrabold text-slate-900 sm:text-2xl">
                {payload.targetTagalog}
              </p>
              {payload.syllables && (
                <p className="text-xs font-bold text-[#0038A8]">[{payload.syllables}]</p>
              )}
            </div>
          )}
        </div>

        <SpeakingPractice
          targetText={payload.targetTagalog}
          onStateChange={setMicState}
          onPass={(evalResult) => onPassed(evalResult.score)}
        />
      </Card>
    </div>
  );
}
