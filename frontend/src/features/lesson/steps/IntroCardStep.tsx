import { Sparkles } from 'lucide-react';
import type { IntroCardPayload } from '@/data/types';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { SpeakableSentence } from '@/components/SpeakableSentence';
import { Card } from '@/components/ui/card';

interface IntroCardStepProps {
  payload: IntroCardPayload;
}

export function IntroCardStep({ payload }: IntroCardStepProps) {
  return (
    <div className="space-y-5">
      <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#0038A8]/20 bg-[#EFF6FF] px-3.5 py-1 text-xs font-heading font-extrabold uppercase tracking-wider text-[#0038A8]">
        <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
        Kosakata & Bunyi Baru
      </div>

      <Card className="p-5 sm:p-8 bg-white">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1.5">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 break-words">
              Suku Kata: <span className="text-[#0038A8]">{payload.syllables}</span>
            </p>
            <h2 className="font-heading text-2xl font-extrabold text-slate-900 sm:text-4xl leading-tight break-words">
              {payload.tagalog}
            </h2>
            <p className="font-heading text-lg sm:text-xl font-bold text-[#16A34A] break-words">
              {payload.indonesian}
            </p>
          </div>

          <AudioSpeaker
            text={payload.tagalog.split('&')[0]?.trim() || payload.tagalog}
            size="md"
            autoPlayOnMount
            className="self-start sm:self-auto shrink-0"
          />
        </div>

        <div className="mt-5 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-slate-700 space-y-1.5">
          <p className="font-semibold text-slate-900">Cara Baca:</p>
          <p>{payload.phoneticHint}</p>
          {payload.cognateNote && (
            <p className="pt-1 text-[#0038A8] font-medium">
              💡 Jembatan Nusantara: {payload.cognateNote}
            </p>
          )}
        </div>

        {/* Contoh Kalimat Interaktif */}
        <div className="mt-6 border-t-2 border-[#E2E8F0] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Contoh Kalimat (klik tiap kata untuk arti & suara)
            </span>
            <AudioSpeaker text={payload.exampleTl} size="sm" />
          </div>
          <SpeakableSentence tokens={payload.exampleTokens} size="lg" />
          <p className="mt-2 text-base font-medium text-slate-600">“{payload.exampleId}”</p>
        </div>
      </Card>
    </div>
  );
}
