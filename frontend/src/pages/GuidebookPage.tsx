import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft, BookOpen, Compass, Lightbulb, Play, Volume2 } from 'lucide-react';
import { Mascot } from '@/components/Mascot';
import { useCurriculumQuery } from '@/api/queries';
import { TopBar } from '@/components/TopBar';
import { AudioSpeaker } from '@/components/AudioSpeaker';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { speakTagalog } from '@/audio/speech';
import { useLenisScroll } from '@/lib/useLenis';

export function GuidebookPage() {
  useLenisScroll(true);
  const { unitId } = useParams({ from: '/guidebook/$unitId' });
  const { data: units, isLoading } = useCurriculumQuery();

  const unit = units?.find((u) => u.id === unitId);
  const firstPlayableLesson =
    unit?.lessons.find((l) => l.status === 'available') ?? unit?.lessons[0];

  return (
    <div className="pat-doodle min-h-screen">
      <TopBar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2.5">
          <Button asChild variant="secondary" size="sm">
            <Link to="/">
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>Peta Belajar</span>
            </Link>
          </Button>

          {firstPlayableLesson && (
            <Button asChild variant="primary" size="sm">
              <Link
                to="/lesson/$lessonId"
                params={{ lessonId: firstPlayableLesson.id }}
              >
                <Play className="h-4 w-4 shrink-0 fill-white" />
                <span>Latihan Unit</span>
              </Link>
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="h-64 animate-pulse rounded-3xl border-2 border-[#E7E0CC] bg-white" />
        ) : !unit ? (
          <Card className="p-8 text-center">
            <h1 className="font-heading text-2xl font-extrabold text-slate-900">
              Buku Panduan tidak ditemukan
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Unit dengan ID “{unitId}” tidak tersedia.
            </p>
          </Card>
        ) : (
          <div className="space-y-10">
            {/* Header Buku Panduan */}
            <div className="chamfer pat-banig relative overflow-hidden border-2 border-b-[6px] border-[#002B80] bg-[#0038A8] p-6 pr-28 text-white sm:p-8 sm:pr-44">
              <div className="absolute bottom-0 right-3 sm:right-8">
                <Mascot who="sari" mood="think" size={84} interactive className="hidden sm:block" />
                <Mascot who="sari" mood="think" size={64} interactive className="sm:hidden" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1 font-heading text-xs font-extrabold text-[#FCD116]">
                <BookOpen className="h-4 w-4" />
                Buku Panduan · {unit.badge}
              </div>
              <h1 className="mt-3 font-heading text-2xl font-extrabold sm:text-4xl">
                {unit.title}
              </h1>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-white/90">
                {unit.guidebook.summary}
              </p>

              <div className="mt-5 flex items-start gap-3 rounded-2xl border-2 border-white/20 bg-white/10 p-4 text-sm">
                <Compass className="h-5 w-5 shrink-0 text-[#FCD116] mt-0.5" />
                <p>
                  <strong className="text-[#FCD116]">Jembatan Indonesia – Filipina:</strong>{' '}
                  {unit.guidebook.culturalBridge}
                </p>
              </div>
            </div>

            {/* Penjelasan Tata Bahasa & Fonetik */}
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-6 w-6 text-[#F59E0B]" />
                <h2 className="font-heading text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Kunci Tata Bahasa & Pelafalan
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {unit.guidebook.tips.map((tip) => (
                  <Card key={tip.title} className="bg-white p-6">
                    <h3 className="font-heading text-lg font-extrabold text-[#0038A8]">
                      {tip.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{tip.body}</p>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {tip.examples.map((ex) => {
                        const cleanSpeech = ex.tl.replace(/\([^)]*\)/g, '').replace('->', ',');
                        return (
                          <button
                            key={ex.tl}
                            type="button"
                            onClick={() => speakTagalog(cleanSpeech, 'normal')}
                            className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#E7E0CC] bg-[#FFFDF6] px-3.5 py-3 text-left hover:border-[#0038A8]/40 hover:bg-[#EAF1FF] transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="font-heading text-sm font-extrabold text-slate-900 break-words">
                                {ex.tl}
                              </p>
                              <p className="mt-0.5 text-xs font-medium text-slate-500 break-words">
                                {ex.id}
                              </p>
                            </div>
                            <Volume2 className="h-4 w-4 shrink-0 text-[#0038A8]" />
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* Tabel Kosakata Lengkap dengan AudioSpeaker (1.0x & 0.6x) */}
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-extrabold text-slate-900 sm:text-2xl">
                Tabel Kosakata & Pelafalan ({unit.guidebook.vocabulary.length} Kata)
              </h2>

              <div className="overflow-hidden rounded-3xl border-2 border-[#E7E0CC] bg-white">
                <div className="divide-y-2 divide-[#E7E0CC]">
                  {unit.guidebook.vocabulary.map((item) => (
                    <div
                      key={item.tagalog}
                      className="flex items-start justify-between gap-3 p-4 sm:items-center sm:px-6"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-heading text-base sm:text-lg font-extrabold text-slate-900 break-words">
                            {item.tagalog}
                          </span>
                          <span className="text-[11px] sm:text-xs font-bold text-[#0038A8]">
                            [{item.syllables}]
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#16A34A] break-words">
                          {item.indonesian}
                        </p>
                        {item.note && (
                          <p className="text-xs text-slate-500 break-words">{item.note}</p>
                        )}
                      </div>

                      <AudioSpeaker
                        text={item.tagalog.split('/')[0]?.trim() || item.tagalog}
                        size="sm"
                        className="shrink-0"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
