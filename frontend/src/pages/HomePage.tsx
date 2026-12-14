import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Check,
  Crown,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { useCurriculumQuery, useUserStatsQuery } from '@/api/queries';
import { getStoredLearnerName } from '@/api/local';
import type { CurriculumLessonSummary, CurriculumUnitSummary } from '@/data/types';
import { TopBar } from '@/components/TopBar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { playClickSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { useLenisScroll } from '@/lib/useLenis';
import { cn } from '@/lib/utils';

const UNIT_BANNER_STYLES: Record<
  CurriculumUnitSummary['accent'],
  { bg: string; border: string; badgeBg: string; softBg: string }
> = {
  blue: {
    bg: 'bg-[#0038A8] text-white',
    border: 'border-[#002B80]',
    badgeBg: 'bg-white/15 text-[#FCD116]',
    softBg: 'from-[#EFF6FF]/70 to-white',
  },
  red: {
    bg: 'bg-[#CE1126] text-white',
    border: 'border-[#9F0D1D]',
    badgeBg: 'bg-white/15 text-[#FCD116]',
    softBg: 'from-[#FEF2F2]/70 to-white',
  },
  gold: {
    bg: 'bg-[#0F172A] text-white',
    border: 'border-slate-950',
    badgeBg: 'bg-[#FCD116] text-slate-950',
    softBg: 'from-[#FFFBEB]/80 to-white',
  },
  emerald: {
    bg: 'bg-[#16A34A] text-white',
    border: 'border-[#15803D]',
    badgeBg: 'bg-white/20 text-white',
    softBg: 'from-[#F0FDF4]/80 to-white',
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

function LessonNode({
  lesson,
  index,
}: {
  lesson: CurriculumLessonSummary;
  index: number;
}) {
  const offsetClass = WINDING_OFFSETS_CLASSES[index % WINDING_OFFSETS_CLASSES.length] ?? '';
  const isCompleted = lesson.status === 'completed';
  const isNeedsPerfect = lesson.status === 'needs_perfect';
  const isAvailable = lesson.status === 'available';
  const isLocked = lesson.status === 'locked';
  const isReview = lesson.kind === 'review';

  const nodeCircle = (
    <motion.div
      whileHover={isLocked ? undefined : { y: -4, scale: 1.04 }}
      whileTap={isLocked ? undefined : { y: 2, scale: 0.97 }}
      className={cn(
        'relative flex items-center justify-center rounded-3xl border-2 border-b-[6px] transition-colors select-none',
        isReview ? 'h-22 w-24 sm:h-24 sm:w-28' : 'h-20 w-20 sm:h-22 sm:w-22',
        isCompleted &&
          (isReview
            ? 'border-[#D97706] bg-[#FCD116] text-slate-950 shadow-lg'
            : 'border-[#15803D] bg-[#16A34A] text-white shadow-md'),
        isNeedsPerfect &&
          'border-[#D97706] bg-[#FFFBEB] text-[#D97706] shadow-lg ring-4 ring-[#F59E0B]/25',
        isAvailable &&
          'border-[#002B80] bg-[#0038A8] text-[#FCD116] shadow-xl ring-4 ring-[#0038A8]/20',
        isLocked && 'border-[#CBD5E1] bg-[#F1F5F9] text-slate-400 cursor-not-allowed',
      )}
    >
      {isAvailable && (
        <span className="absolute -top-8 whitespace-nowrap rounded-xl border-2 border-[#0038A8] bg-white px-3 py-0.5 font-heading text-[11px] font-extrabold uppercase tracking-wider text-[#0038A8] shadow-sm animate-bounce">
          {isReview ? 'Ujian Rekap!' : 'Mulai!'}
        </span>
      )}

      {isNeedsPerfect && (
        <span className="absolute -top-8 whitespace-nowrap rounded-xl border-2 border-[#D97706] bg-[#FCD116] px-2.5 py-0.5 font-heading text-[11px] font-extrabold uppercase tracking-wider text-slate-950 shadow-sm animate-bounce">
          {lesson.bestScore}% · Raih 100%!
        </span>
      )}

      {isCompleted ? (
        isReview ? (
          <Crown className="h-10 w-10 stroke-[2.5]" />
        ) : (
          <Check className="h-9 w-9 stroke-[3]" />
        )
      ) : isNeedsPerfect ? (
        <RotateCcw className="h-8 w-8 stroke-[2.6]" />
      ) : isAvailable ? (
        isReview ? (
          <Award className="h-10 w-10 text-[#FCD116]" />
        ) : (
          <Play className="h-9 w-9 fill-[#FCD116] text-[#FCD116] ml-0.5" />
        )
      ) : isReview ? (
        <Crown className="h-8 w-8 opacity-60" />
      ) : (
        <Lock className="h-7 w-7" />
      )}
    </motion.div>
  );

  return (
    <div className={cn('flex flex-col items-center text-center transition-transform', offsetClass)}>
      {isLocked ? (
        <div title="Raih skor 100% di pelajaran sebelumnya untuk membuka">{nodeCircle}</div>
      ) : (
        <Link
          to="/lesson/$lessonId"
          params={{ lessonId: lesson.id }}
          onClick={() => playClickSfx()}
          className="focus:outline-none"
        >
          {nodeCircle}
        </Link>
      )}

      <div className="mt-4 max-w-[230px] sm:max-w-[270px] px-2">
        {isReview && (
          <span className="mb-1 inline-block rounded-full border border-[#D97706]/40 bg-[#FFFBEB] px-2.5 py-0.5 font-heading text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
            Evaluasi Rekap · Wajib 100%
          </span>
        )}
        <p
          className={cn(
            'font-heading text-sm sm:text-base font-extrabold leading-snug',
            isLocked ? 'text-slate-400' : 'text-slate-900',
          )}
        >
          {lesson.order}. {lesson.title}
        </p>
        <p className="mt-0.5 text-xs font-medium text-slate-500">{lesson.subtitle}</p>
        <div className="mt-1.5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600 shadow-2xs">
          <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
          <span>+{lesson.xpReward} XP</span>
          <span>·</span>
          <span>{lesson.questionCount} langkah</span>
          {typeof lesson.bestScore === 'number' && (
            <>
              <span>·</span>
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
  const [filter, setFilter] = useState<TrackFilter>('all');

  const totalLessons = units?.reduce((acc, u) => acc + u.lessons.length, 0) ?? 0;
  const masteredLessons =
    units?.reduce(
      (acc, u) => acc + u.lessons.filter((l) => (l.bestScore ?? 0) >= 100).length,
      0,
    ) ?? 0;
  const overallPercent =
    totalLessons > 0 ? Math.round((masteredLessons / totalLessons) * 100) : 0;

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
    <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden">
      <TopBar />

      <main className="mx-auto max-w-4xl px-3.5 py-6 sm:px-6 sm:py-10">
        {/* Hero Card Playful & Progress Global */}
        <Card className="mb-8 overflow-hidden border-2 border-[#E2E8F0] border-b-[6px] bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2.5 max-w-xl">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border-2 border-[#0038A8]/20 bg-[#EFF6FF] px-3 py-1 text-[11px] sm:text-xs font-heading font-extrabold text-[#0038A8]">
                <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" />
                12 Unit Lengkap · Tata Bahasa + Kosakata Tematik + Evaluasi Rekap
              </div>
              <h1 className="font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl leading-tight">
                Mabuhay, <span className="text-[#0038A8]">{learnerName}</span>! Siap Taklukkan 12
                Unit Bahasa Tagalog?
              </h1>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                Dari kata kembar Nusantara, tata bahasa Fokus Objek, hingga kosakata isi rumah
                (<em>mesa, upuan, pinto</em>), pasar, tubuh, cuaca, dan kantor. Setiap unit wajib{' '}
                <strong className="text-slate-900">lulus 100%</strong> termasuk ujian rekapnya
                sebelum unit berikutnya terbuka!
              </p>
            </div>

            <div className="flex flex-col gap-2.5 shrink-0">
              {nextActiveLesson && (
                <Button asChild variant="primary" size="default" onClick={() => playClickSfx()}>
                  <Link to="/lesson/$lessonId" params={{ lessonId: nextActiveLesson.id }}>
                    <Play className="h-4 w-4 fill-[#FCD116] text-[#FCD116]" />
                    {nextActiveLesson.status === 'needs_perfect'
                      ? 'Sempurnakan 100%!'
                      : 'Lanjut Belajar'}
                  </Link>
                </Button>
              )}

              <button
                type="button"
                onClick={() =>
                  speakTagalog('Mabuhay! Handa ka na bang mag-aral ng Tagalog?', 'normal')
                }
                className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#E2E8F0] border-b-4 bg-[#F8FAFC] px-4 py-2 font-heading text-xs sm:text-sm font-extrabold text-[#0038A8] hover:border-[#0038A8]/40 hover:bg-[#EFF6FF] active:translate-y-[2px] cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-[#0038A8]" />
                <span>Tes Suara Asli Filipina</span>
              </button>
            </div>
          </div>

          {/* Global Mastery Progress Bar */}
          <div className="mt-5 rounded-2xl border-2 border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:p-4">
            <div className="mb-1.5 flex items-center justify-between text-xs font-heading font-extrabold">
              <span className="flex items-center gap-1.5 text-slate-700">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
                Penguasaan Kurikulum 100% ({masteredLessons} / {totalLessons} Pelajaran)
              </span>
              <span className="text-[#0038A8]">{overallPercent}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0038A8] via-[#16A34A] to-[#F59E0B] transition-all duration-500"
                style={{ width: `${Math.max(3, overallPercent)}%` }}
              />
            </div>
          </div>
        </Card>

        {/* Filter Tab Jalur Belajar (Mobile Scrollable) */}
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {(
            [
              { id: 'all', label: 'Semua (12 Unit)' },
              { id: 'foundation', label: 'Unit 1–4 · Dasar' },
              { id: 'advanced', label: 'Unit 5–8 · Intermediate & Advanced' },
              { id: 'thematic', label: 'Unit 9–12 · Tema Rumah, Kota & Kerja' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playClickSfx();
                  setFilter(tab.id);
                }}
                className={cn(
                  'min-h-[42px] whitespace-nowrap rounded-2xl border-2 border-b-4 px-4 py-2 font-heading text-xs sm:text-sm font-extrabold transition-all cursor-pointer',
                  active
                    ? 'border-[#002B80] bg-[#0038A8] text-white'
                    : 'border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Winding Learning Path per Unit */}
        {isLoading ? (
          <div className="space-y-8">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-64 animate-pulse rounded-3xl border-2 border-[#E2E8F0] bg-white"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {filteredUnits?.map((unit) => {
              const style = UNIT_BANNER_STYLES[unit.accent];
              const perfectInUnit = unit.lessons.filter(
                (l) => (l.bestScore ?? 0) >= 100,
              ).length;
              const unitPct =
                unit.lessons.length > 0
                  ? Math.round((perfectInUnit / unit.lessons.length) * 100)
                  : 0;

              return (
                <section
                  key={unit.id}
                  className={cn(
                    'rounded-3xl border-2 border-[#E2E8F0] bg-gradient-to-b p-4 sm:p-7 shadow-xs',
                    style.softBg,
                  )}
                >
                  {/* Unit Header Banner */}
                  <div
                    className={cn(
                      'rounded-3xl border-2 border-b-[6px] p-5 sm:p-7',
                      style.bg,
                      style.border,
                    )}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              'rounded-xl px-3 py-1 font-heading text-xs font-extrabold uppercase tracking-wider',
                              style.badgeBg,
                            )}
                          >
                            {unit.badge}
                          </span>
                          <span className="rounded-xl bg-black/20 px-2.5 py-1 text-xs font-bold">
                            {perfectInUnit}/{unit.lessons.length} Lulus 100% ({unitPct}%)
                          </span>
                          {unit.isMastered && (
                            <span className="inline-flex items-center gap-1 rounded-xl bg-[#FCD116] px-2.5 py-1 font-heading text-xs font-extrabold text-slate-950">
                              <Crown className="h-3.5 w-3.5" />
                              MASTERED
                            </span>
                          )}
                        </div>
                        <h2 className="font-heading text-xl font-extrabold sm:text-2xl">
                          {unit.title}
                        </h2>
                        <p className="max-w-xl text-xs sm:text-sm opacity-90 leading-relaxed">
                          {unit.description}
                        </p>

                        {unit.lockedByUnitTitle && (
                          <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-black/25 px-3 py-1.5 text-xs font-semibold text-[#FCD116]">
                            <Lock className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              Selesaikan 100% seluruh pelajaran di{' '}
                              <strong>{unit.lockedByUnitTitle}</strong> untuk membuka unit ini.
                            </span>
                          </div>
                        )}
                      </div>

                      <Button
                        asChild
                        variant="secondary"
                        size="default"
                        onClick={() => playClickSfx()}
                        className="w-full sm:w-auto shrink-0 text-slate-900"
                      >
                        <Link to="/guidebook/$unitId" params={{ unitId: unit.id }}>
                          <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 text-[#0038A8]" />
                          <span>Buku Panduan ({unit.guidebook.vocabulary.length})</span>
                        </Link>
                      </Button>
                    </div>
                  </div>

                  {/* Winding Nodes */}
                  <div className="relative flex flex-col items-center gap-12 pt-11 pb-5">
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

      <footer className="mt-16 border-t-2 border-[#E2E8F0] bg-white py-8 px-4 text-center text-xs font-medium text-slate-500">
        Tagalindual · 12 Unit Lengkap Bahasa Indonesia → Tagalog dengan Suara Neural Asli Filipina.
      </footer>
    </div>
  );
}
