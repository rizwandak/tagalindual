import { useState } from 'react';
import type { IntroCardPayload } from '@/data/types';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { Mascot } from '@/components/Mascot';
import { SpeakableSentence } from '@/components/SpeakableSentence';
import { SpeakingPractice } from '@/components/SpeakingPractice';
import { Card } from '@/components/ui/card';

interface IntroCardStepProps {
  payload: IntroCardPayload;
}

export function IntroCardStep({ payload }: IntroCardStepProps) {
  const [micState, setMicState] = useState<'idle' | 'listening' | 'passed' | 'retry'>('idle');
  const mainSpeechText = payload.tagalog.split('&')[0]?.split('/')[0]?.trim() || payload.tagalog;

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
        <div className="inline-flex items-center rounded-full border-2 border-[#0038A8]/25 bg-[#EAF1FF] px-4 py-1.5 font-heading text-xs sm:text-sm font-extrabold text-[#0038A8]">
          Kosakata &amp; Bunyi Baru
        </div>
        <Mascot who="juan" mood={mascotMood} size={64} interactive />
      </div>

      {/* Kartu Utama dengan Pola Anyaman Banig */}
      <Card className="pat-banig-ink border-b-[6px] bg-white p-5 sm:p-7 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs font-bold text-slate-500 break-words">
              Suku kata: <span className="text-[#0038A8] font-extrabold">{payload.syllables}</span>
            </p>
            <h2 className="font-heading text-3xl font-extrabold text-slate-900 sm:text-4xl leading-tight break-words">
              {payload.tagalog}
            </h2>
            <p className="font-heading text-xl font-extrabold text-[#16A34A] break-words">
              {payload.indonesian}
            </p>
          </div>

          <AudioSpeaker
            text={mainSpeechText}
            size="lg"
            autoPlayOnMount
            className="self-start sm:self-auto shrink-0"
          />
        </div>

        {/* Latihan Bicara langsung dari kartu pengenalan */}
        <div className="rounded-2xl border-2 border-[#0038A8]/20 bg-[#EAF1FF]/70 p-3.5 sm:p-4">
          <p className="mb-1.5 font-heading text-xs font-extrabold text-[#0038A8]">
            Coba ucapkan sekarang (opsional):
          </p>
          <SpeakingPractice targetText={mainSpeechText} compact onStateChange={setMicState} />
        </div>

        <div className="rounded-2xl border-2 border-[#E7E0CC] bg-[#FFFDF6] p-4 text-sm text-slate-700 space-y-1.5">
          <p className="font-heading font-extrabold text-slate-900">Cara Baca:</p>
          <p>{payload.phoneticHint}</p>
          {payload.cognateNote && (
            <p className="pt-1 text-[#0038A8] font-bold">
              Jembatan Nusantara: {payload.cognateNote}
            </p>
          )}
        </div>

        {/* Contoh Kalimat Interaktif */}
        <div className="border-t-2 border-[#E7E0CC] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <span className="text-xs font-bold text-slate-500">
              Contoh kalimat (ketuk tiap kata untuk arti &amp; suara)
            </span>
            <AudioSpeaker text={payload.exampleTl} size="sm" />
          </div>
          <SpeakableSentence tokens={payload.exampleTokens} size="lg" />
          <p className="mt-2 text-base font-semibold text-slate-600">“{payload.exampleId}”</p>
        </div>
      </Card>
    </div>
  );
}
