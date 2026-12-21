import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Award, BookOpen, Check, Copy, Crown, KeyRound, Lock, Play, RotateCcw, Star, Volume2 } from 'lucide-react';
import { useCurriculumQuery, useUserStatsQuery } from '@/api/queries';
import { getStoredLearnerName, getStoredUserId } from '@/api/local';
import type { CurriculumLessonSummary, CurriculumUnitSummary } from '@/data/types';
import { TopBar } from '@/components/TopBar';
import { Mascot } from '@/components/Mascot';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { playLockedSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { useLenisScroll } from '@/lib/useLenis';
import { cn } from '@/lib/utils';

const UNIT_BANNER_STYLES: Record<
  CurriculumUnitSummary['accent'],
  { bg: string; pattern: string; border: string; badgeBg: string }
> = {
  blue: {
    bg: 'bg-[#0038A8] text-white',
    pattern: 'pat-rays',
    border: 'border-[#002B80]',
    badgeBg: 'bg-white/15 text-[#FCD116]',
  },
  red: {
    bg: 'bg-[#CE1126] text-white',
    pattern: 'pat-kawung',
    border: 'border-[#9F0D1D]',
    badgeBg: 'bg-white/15 text-[#FCD116]',
  },
  gold: {
    bg: 'bg-[#0B1B3F] text-white',
    pattern: 'pat-rays',
    border: 'border-[#050C20]',
    badgeBg: 'bg-[#FCD116] text-slate-950',
  },
  emerald: {
    bg: 'bg-[#16A34A] text-white',
    pattern: 'pat-kawung',
    border: 'border-[#15803D]',
    badgeBg: 'bg-white/20 text-white',
  },
};

type TrackFilter = 'all' | 'foundation' | 'advanced' | 'thematic';

// Offset horizontal yang aman di layar HP sempit (320px–375px) maupun desktop
const WINDING_OFFSETS_CLASSES = [
  'translate-x-0',
  '-translate-x-6 sm:-translate-x-12',
  'translate-x-6 sm:translate-x-12',
  '-translate-x-4 sm:-translate-x-8',
  'translate-x-4 sm:translate-x-8',
];

/** Warna muka & dasar heksagon per status. Dasar yang digeser ke bawah memberi kesan koin tebal */
function nodeColors(
  status: CurriculumLessonSummary['status'],
  isReview: boolean,
): { face: string; base: string; icon: string } {
  if (status === 'completed') {
    return isReview
      ? { face: 'bg-[#FCD116]', base: 'bg-[#D97706]', icon: 'text-slate-950' }
      : { face: 'bg-[#16A34A]', base: 'bg-[#15803D]', icon: 'text-white' };
  }
  if (status === 'needs_perfect') {
    return { face: 'bg-[#FFF6D6]', base: 'bg-[#D97706]', icon: 'text-[#D97706]' };
  }
  if (status === 'available') {
    return { face: 'bg-[#0038A8]', base: 'bg-[#002B80]', icon: 'text-[#FCD116]' };
  }
  return { face: 'bg-[#EDE6D2]', base: 'bg-[#D6CCAE]', icon: 'text-slate-400' };
}

function LessonNode({ lesson, index }: { lesson: CurriculumLessonSummary; index: number }) {
  const offsetClass = WINDING_OFFSETS_CLASSES[index % WINDING_OFFSETS_CLASSES.length] ?? '';
  const isCompleted = lesson.status === 'completed';
  const isNeedsPerfect = lesson.status === 'needs_perfect';
  const isAvailable = lesson.status === 'available';
  const isLocked = lesson.status === 'locked';
  const isReview = lesson.kind === 'review';
  const colors = nodeColors(lesson.status, isReview);
  const isLive = isAvailable || isNeedsPerfect;

  const dims = isReview ? 'h-[104px] w-[100px]' : 'h-[92px] w-[88px]';

  const nodeCoin = (
    <motion.div
      whileHover={isLocked ? undefined : { y: -4, scale: 1.05 }}
      whileTap={isLocked ? { x: [0, -6, 6, -4, 4, 0] } : { y: 3, scale: 0.96 }}
      className={cn(
        'relative select-none',
        dims,
        // Glow hanya di node yang sedang aktif: satu fokus per unit
        isLive && '[filter:drop-shadow(0_0_12px_rgba(252,209,22,0.75))]',
      )}
    >
      {isAvailable && (
        <span className="absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-[#D97706] bg-[#FCD116] px-3 py-0.5 font-heading text-xs font-extrabold text-slate-950">
          {isReview ? 'Ujian Rekap' : 'Mulai'}
        </span>
      )}
      {isNeedsPerfect && (
        <span className="absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-[#D97706] bg-[#FCD116] px-2.5 py-0.5 font-heading text-xs font-extrabold text-slate-950">
          {lesson.bestScore}% · Raih 100%
        </span>
      )}

      <div className={cn('hex absolute inset-x-0 bottom-0 top-2', colors.base)} />
      <div
        className={cn(
          'hex absolute inset-x-0 bottom-2 top-0 flex items-center justify-center',
          colors.face,
          colors.icon,
          (isAvailable || isCompleted) && 'pat-rays',
        )}
      >
        {isCompleted ? (
          isReview ? (
            <Crown className="h-10 w-10 stroke-[2.5]" />
          ) : (
            <Check className="h-9 w-9 stroke-[3.2]" />
          )
        ) : isNeedsPerfect ? (
          <RotateCcw className="h-8 w-8 stroke-[2.6]" />
        ) : isAvailable ? (
          isReview ? (
            <Award className="h-10 w-10" />
          ) : (
            <Play className="ml-0.5 h-9 w-9 fill-current" />
          )
        ) : isReview ? (
          <Crown className="h-8 w-8 opacity-60" />
        ) : (
          <Lock className="h-7 w-7" />
        )}
      </div>
    </motion.div>
  );

  return (
    <div className={cn('relative flex flex-col items-center text-center', offsetClass)}>
      {isLocked ? (
        <div
          role="button"
          aria-disabled="true"
          tabIndex={0}
          onClick={() => playLockedSfx()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') playLockedSfx();
          }}
          title="Raih skor 100% di pelajaran sebelumnya untuk membuka"
          className="cursor-not-allowed rounded-3xl"
        >
          {nodeCoin}
        </div>
      ) : (
        <Link
          to="/lesson/$lessonId"
          params={{ lessonId: lesson.id }}
          className="rounded-3xl focus-visible:outline-offset-4"
          aria-label={`${lesson.order}. ${lesson.title}`}
        >
          {nodeCoin}
        </Link>
      )}

      <div className="mt-3 max-w-[230px] px-2 sm:max-w-[270px]">
        {isReview && (
          <span className="mb-1 inline-block rounded-full border border-[#D97706]/40 bg-[#FFF6D6] px-2.5 py-0.5 font-heading text-xs font-extrabold text-amber-800">
            Evaluasi Rekap · Wajib 100%
          </span>
        )}
        <p
          className={cn(
            'font-heading text-base font-extrabold leading-snug',
            isLocked ? 'text-slate-400' : 'text-slate-900',
          )}
        >
          {lesson.order}. {lesson.title}
        </p>
        <p className="mt-0.5 text-xs font-semibold text-slate-500">{lesson.subtitle}</p>
        <div className="mt-1.5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#E7E0CC] bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600">
          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
          <span>+{lesson.xpReward} XP</span>
          <span aria-hidden>·</span>
          <span>{lesson.questionCount} langkah</span>
          {typeof lesson.bestScore === 'number' && (
            <>
              <span aria-hidden>·</span>
              <span
                className={cn(
                  'font-extrabold',
                  lesson.bestScore >= 100 ? 'text-[#16A34A]' : 'text-[#D97706]',
                )}
              >
                {lesson.bestScore}%
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function HomePage() {
  useLenisScroll(true);
  const { data: units, isLoading } = useCurriculumQuery();
  const { data: stats } = useUserStatsQuery();
  const learnerName = getStoredLearnerName() || stats?.name || 'Sobat';
  const learnerUserId = getStoredUserId() || stats?.id || '';
  const [filter, setFilter] = useState<TrackFilter>('all');
  const [copiedId, setCopiedId] = useState(false);

  const handleCopyUserId = async () => {
    if (!learnerUserId) return;
    try {
      await navigator.clipboard.writeText(learnerUserId);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // clipboard fallback ignored
    }
  };

  const totalLessons = units?.reduce((acc, u) => acc + u.lessons.length, 0) ?? 0;
  const masteredLessons =
    units?.reduce((acc, u) => acc + u.lessons.filter((l) => (l.bestScore ?? 0) >= 100).length, 0) ??
    0;
  const overallPercent = totalLessons > 0 ? Math.round((masteredLessons / totalLessons) * 100) : 0;

  // Cari lesson aktif berikutnya untuk tombol "Lanjutkan Belajar" instan
  const nextActiveLesson = units
    ?.flatMap((u) => u.lessons)
    .find((l) => l.status === 'needs_perfect' || l.status === 'available');

  const filteredUnits = units?.filter((u) => {
    if (filter === 'foundation') return u.order <= 4;
    if (filter === 'advanced') return u.order >= 5 && u.order <= 8;
    if (filter === 'thematic') return u.order >= 9;
    return true;
  });

  return (
    <div className="pat-doodle min-h-screen overflow-x-hidden">
      <TopBar />

      <main className="mx-auto max-w-4xl px-3.5 py-6 sm:px-6 sm:py-10">
        {/* Hero + progres global */}
        <Card className="pat-banig-ink mb-8 overflow-hidden border-b-[6px] p-5 sm:p-7">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-3">
              <h1 className="font-heading text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
                Mabuhay, <span className="text-[#0038A8]">{learnerName}</span>!
              </h1>

              {learnerUserId && (
                <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-2xl border-2 border-[#0038A8]/20 bg-white px-3 py-1.5">
                  <KeyRound className="h-4 w-4 shrink-0 text-[#0038A8]" />
                  <span className="text-xs font-bold text-slate-500">User ID:</span>
                  <code className="truncate font-heading text-sm font-extrabold text-[#0038A8]">
                    {learnerUserId}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopyUserId()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#E7E0CC] bg-[#FFFDF6] px-2 py-0.5 font-heading text-xs font-extrabold text-slate-700 hover:border-[#0038A8]/40 hover:bg-[#EAF1FF] hover:text-[#0038A8]"
                    aria-label="Salin User ID kamu"
                  >
                    {copiedId ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span className="text-[#16A34A]">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
              )}
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                12 unit dari sapaan sampai kantor, dengan suara asli Filipina. Lulus 100% satu unit
                (termasuk ujian rekapnya) untuk membuka unit berikutnya.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-1">
                {nextActiveLesson && (
                  <Button asChild variant="primary">
                    <Link to="/lesson/$lessonId" params={{ lessonId: nextActiveLesson.id }}>
                      <Play className="h-4 w-4 fill-[#FCD116] text-[#FCD116]" />
                      {nextActiveLesson.status === 'needs_perfect'
                        ? 'Sempurnakan 100%'
                        : 'Lanjut Belajar'}
                    </Link>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    speakTagalog('Mabuhay! Handa ka na bang mag-aral ng Tagalog?', 'normal')
                  }
                >
                  <Volume2 className="h-4 w-4 text-[#0038A8]" />
                  Dengar suara Filipina
                </Button>
              </div>
            </div>

            {/* Maskot: bisa dicolek, menyapa dalam Tagalog */}
            <div className="flex shrink-0 items-end justify-center gap-1 self-center">
              <Mascot who="sari" mood="cheer" size={92} interactive />
              <Mascot who="juan" mood="happy" size={92} interactive />
            </div>
          </div>

          <div className="mt-5 rounded-2xl border-2 border-[#E7E0CC] bg-white p-3.5 sm:p-4">
            <div className="mb-2 flex items-center justify-between font-heading text-sm font-extrabold">
              <span className="text-slate-700">
                Penguasaan: {masteredLessons} dari {totalLessons} pelajaran lulus 100%
              </span>
              <span className="text-[#0038A8]">{overallPercent}%</span>
            </div>
            <div
              className="seg-track h-4 w-full overflow-hidden rounded-full bg-[#EDE6D2]"
              style={{ ['--seg-gap' as string]: '#fff' }}
              role="progressbar"
              aria-valuenow={overallPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Penguasaan kurikulum"
            >
              <div
                className="h-full rounded-full bg-[#0038A8] transition-all duration-500"
                style={{ width: `${Math.max(3, overallPercent)}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Filter jalur belajar */}
        <div
          role="tablist"
          aria-label="Jalur belajar"
          className="no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-2"
        >
          {(
            [
              { id: 'all', label: 'Semua (12 Unit)' },
              { id: 'foundation', label: 'Unit 1–4 · Dasar' },
              { id: 'advanced', label: 'Unit 5–8 · Intermediate & Advanced' },
              { id: 'thematic', label: 'Unit 9–12 · Rumah, Kota & Kerja' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'min-h-[44px] cursor-pointer whitespace-nowrap rounded-2xl border-2 border-b-4 px-4 py-2 font-heading text-sm font-extrabold transition-all',
                  active
                    ? 'sheen border-[#D97706] bg-[#FCD116] text-slate-950'
                    : 'border-[#E7E0CC] bg-white text-slate-700 hover:bg-[#FFFDF6]',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Jalur belajar per unit */}
        {isLoading ? (
          <div className="space-y-8" aria-label="Memuat peta belajar">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-64 animate-pulse rounded-3xl border-2 border-[#E7E0CC] bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-14">
            {filteredUnits?.map((unit, unitIdx) => {
              const style = UNIT_BANNER_STYLES[unit.accent];
              const perfectInUnit = unit.lessons.filter((l) => (l.bestScore ?? 0) >= 100).length;
              const unitPct =
                unit.lessons.length > 0 ? Math.round((perfectInUnit / unit.lessons.length) * 100) : 0;
              const buddy = unitIdx % 2 === 0 ? 'sari' : 'juan';
              const buddyMood = unit.isMastered ? 'cheer' : unit.lockedByUnitTitle ? 'think' : 'happy';

              return (
                <section key={unit.id}>
                  {/* Banner unit: sudut terpotong + pola identitas + maskot mengintip */}
                  <div
                    className={cn(
                      'chamfer relative overflow-hidden border-2 border-b-[6px] p-5 pr-24 sm:p-7 sm:pr-40',
                      style.bg,
                      style.pattern,
                      style.border,
                    )}
                  >
                    <div className="absolute bottom-0 right-2 sm:right-6">
                      <Mascot who={buddy} mood={buddyMood} size={84} interactive className="hidden sm:block" />
                      <Mascot who={buddy} mood={buddyMood} size={64} interactive className="sm:hidden" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'rounded-xl px-3 py-1 font-heading text-xs font-extrabold',
                            style.badgeBg,
                          )}
                        >
                          {unit.badge}
                        </span>
                        <span className="rounded-xl bg-black/20 px-2.5 py-1 text-xs font-bold">
                          {perfectInUnit}/{unit.lessons.length} lulus 100% ({unitPct}%)
                        </span>
                        {unit.isMastered && (
                          <span className="inline-flex items-center gap-1 rounded-xl bg-[#FCD116] px-2.5 py-1 font-heading text-xs font-extrabold text-slate-950">
                            <Crown className="h-3.5 w-3.5" />
                            MASTERED
                          </span>
                        )}
                      </div>
                      <h2 className="font-heading text-2xl font-extrabold leading-tight sm:text-3xl">
                        {unit.title}
                      </h2>
                      <p className="max-w-xl text-sm leading-relaxed opacity-90">{unit.description}</p>

                      {unit.lockedByUnitTitle && (
                        <div className="inline-flex items-start gap-1.5 rounded-xl bg-black/25 px-3 py-1.5 text-xs font-semibold text-[#FCD116]">
                          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>
                            Selesaikan 100% seluruh pelajaran di <strong>{unit.lockedByUnitTitle}</strong>{' '}
                            untuk membuka unit ini.
                          </span>
                        </div>
                      )}

                      <div className="pt-1">
                        <Button asChild variant="secondary" size="sm" className="text-slate-900">
                          <Link to="/guidebook/$unitId" params={{ unitId: unit.id }}>
                            <BookOpen className="h-4 w-4 shrink-0 text-[#0038A8]" />
                            <span>Buku Panduan ({unit.guidebook.vocabulary.length})</span>
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Jalur node heksagon di atas jalan putus-putus */}
                  <div className="relative flex flex-col items-center gap-12 pb-4 pt-12">
                    <div
                      className="absolute inset-y-6 left-1/2 w-0 -translate-x-1/2 border-l-4 border-dashed border-[#0038A8]/15"
                      aria-hidden
                    />
                    {unit.lessons.map((lesson, idx) => (
                      <LessonNode key={lesson.id} lesson={lesson} index={idx} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </main>

      <footer className="pat-banig-ink mt-16 border-t-2 border-[#E7E0CC] bg-white/70 px-4 pb-8 pt-6 text-center">
        <div className="flex items-end justify-center gap-2">
          <Mascot who="sari" mood="cheer" size={64} interactive />
          <Mascot who="juan" mood="cheer" size={64} interactive />
        </div>
        <p className="mt-2 text-xs font-semibold text-slate-500">
          Tagalindual · Bahasa Indonesia → Tagalog dengan suara neural asli Filipina.
        </p>
      </footer>
    </div>
  );
}
