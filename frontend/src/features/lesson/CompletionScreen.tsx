import { useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Crown,
  Flame,
  Gem,
  Home,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { CompleteLessonResult } from '@/data/types';
import { playFanfareSfx } from '@/audio/sfx';
import { speakTagalog } from '@/audio/speech';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface CompletionScreenProps {
  lessonId: string;
  lessonTitle: string;
  isReviewLesson?: boolean;
  firstTryAccuracy: number;
  maxCombo: number;
  result: CompleteLessonResult;
  onRetryPerfect: () => void;
}

export function CompletionScreen({
  lessonTitle,
  isReviewLesson = false,
  firstTryAccuracy,
  maxCombo,
  result,
  onRetryPerfect,
}: CompletionScreenProps) {
  const xpCounterRef = useRef<HTMLSpanElement | null>(null);
  const totalXpRef = useRef<HTMLSpanElement | null>(null);
  const accuracyCounterRef = useRef<HTMLSpanElement | null>(null);
  const flameWrapRef = useRef<HTMLDivElement | null>(null);
  const trophyRef = useRef<HTMLDivElement | null>(null);

  const isPerfect = firstTryAccuracy >= 100;

  useEffect(() => {
    playFanfareSfx(isPerfect);

    if (isPerfect) {
      speakTagalog('Ang galing mo! Perpekto!');
      // Meriam confetti kiri-kanan meriah untuk 100% Perfect!
      const end = Date.now() + 1300;
      const colors = ['#0038A8', '#CE1126', '#FCD116', '#16A34A'];
      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 60,
          origin: { x: 0.05, y: 0.65 },
          colors,
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 60,
          origin: { x: 0.95, y: 0.65 },
          colors,
        });
        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
    } else {
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#0038A8', '#FCD116', '#16A34A'],
      });
    }

    const earnedCounter = { val: 0 };
    const accCounter = { val: 0 };
    const startTotal = Math.max(0, result.totalXp - result.xpEarned);
    const totalCounter = { val: startTotal };

    const tl = gsap.timeline();

    if (trophyRef.current) {
      tl.fromTo(
        trophyRef.current,
        { scale: 0.25, rotation: -18, opacity: 0 },
        { scale: 1, rotation: 0, opacity: 1, duration: 0.65, ease: 'elastic.out(1, 0.55)' },
      );
    }

    tl.to(
      earnedCounter,
      {
        val: result.xpEarned,
        duration: 0.95,
        ease: 'power2.out',
        onUpdate: () => {
          if (xpCounterRef.current) {
            xpCounterRef.current.textContent = `+${Math.round(earnedCounter.val)}`;
          }
        },
      },
      '-=0.3',
    );

    tl.to(
      accCounter,
      {
        val: firstTryAccuracy,
        duration: 0.95,
        ease: 'power2.out',
        onUpdate: () => {
          if (accuracyCounterRef.current) {
            accuracyCounterRef.current.textContent = `${Math.round(accCounter.val)}%`;
          }
        },
      },
      '<',
    );

    tl.to(
      totalCounter,
      {
        val: result.totalXp,
        duration: 0.95,
        ease: 'power2.out',
        onUpdate: () => {
          if (totalXpRef.current) {
            totalXpRef.current.textContent = `${Math.round(totalCounter.val)} XP`;
          }
        },
      },
      '<',
    );

    if (flameWrapRef.current) {
      tl.fromTo(
        flameWrapRef.current,
        { scale: 0.7 },
        {
          scale: 1.22,
          duration: 0.32,
          yoyo: true,
          repeat: 1,
          ease: 'power2.inOut',
        },
        '-=0.35',
      );
    }

    return () => {
      tl.kill();
    };
  }, [firstTryAccuracy, isPerfect, result]);

  return (
    <div className="relative mx-auto flex min-h-[88vh] max-w-xl flex-col items-center justify-center overflow-hidden px-4 py-8 text-center">
      {/* Dekorasi Bintang Melayang */}
      {isPerfect && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: [0.3, 0.9, 0.3],
                y: [0, -16, 0],
                rotate: [0, 15, -15, 0],
              }}
              transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.4 }}
              style={{
                left: `${12 + i * 24}%`,
                top: `${10 + (i % 2) * 12}%`,
              }}
              className="absolute text-[#F59E0B]"
            >
              <Sparkles className="h-6 w-6" />
            </motion.div>
          ))}
        </div>
      )}

      <div
        ref={trophyRef}
        className={`mb-4 flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-3xl border-2 border-b-[6px] shadow-xl ${
          isPerfect
            ? 'border-[#D97706] bg-[#FCD116] text-slate-950'
            : 'border-[#002B80] bg-[#0038A8] text-[#FCD116]'
        }`}
      >
        {isReviewLesson && isPerfect ? (
          <Crown className="h-14 w-14 stroke-[2.4]" />
        ) : (
          <Trophy className="h-13 w-13" />
        )}
      </div>

      <span
        className={`rounded-full border-2 px-4 py-1 text-xs font-heading font-extrabold uppercase tracking-wider ${
          isPerfect
            ? 'border-[#16A34A]/40 bg-[#F0FDF4] text-[#16A34A]'
            : 'border-[#F59E0B]/40 bg-[#FFFBEB] text-amber-800'
        }`}
      >
        {isPerfect
          ? '🌟 PERPEKTO 100%! LULUS SEMPURNA!'
          : '💪 Latihan Selesai — Butuh 100% untuk Lanjut!'}
      </span>

      <h1 className="mt-3 font-heading text-2xl font-extrabold text-slate-900 sm:text-4xl">
        {lessonTitle}
      </h1>

      {isPerfect ? (
        <p className="mt-2 max-w-md text-sm sm:text-base text-slate-600">
          Luar biasa! Kamu menjawab seluruh soal di percobaan pertama dengan skor{' '}
          <strong className="text-[#16A34A]">100%</strong>. Gerbang pelajaran berikutnya resmi
          terbuka!
        </p>
      ) : (
        <div className="mt-3 flex items-start gap-2.5 rounded-2xl border-2 border-[#F59E0B]/50 bg-[#FFFBEB] p-3.5 text-left text-xs sm:text-sm text-amber-900">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#D97706] mt-0.5" />
          <p>
            Skor percobaan pertamamu adalah <strong>{firstTryAccuracy}%</strong>. Sesuai aturan{' '}
            <strong>Mastery 100% Tagalindual</strong>, ulangi pelajaran ini hingga 100% tanpa salah
            agar pelajaran & unit berikutnya terbuka!
          </p>
        </div>
      )}

      {/* 3 Kartu Statistik GSAP */}
      <div className="mt-6 grid w-full grid-cols-3 gap-2.5 sm:gap-3.5">
        <Card className="p-3.5 sm:p-4 bg-[#EFF6FF] border-[#0038A8]/30">
          <div className="flex items-center justify-center gap-1 text-[#0038A8]">
            <Gem className="h-4 w-4 sm:h-5 sm:w-5 fill-[#FCD116] text-[#F59E0B]" />
            <span className="text-[10px] sm:text-xs font-heading font-extrabold uppercase">
              XP
            </span>
          </div>
          <p className="mt-1.5 font-heading text-xl sm:text-2xl font-extrabold text-[#0038A8]">
            <span ref={xpCounterRef}>+0</span>
          </p>
          <p className="mt-0.5 text-[10px] sm:text-xs font-semibold text-slate-500">
            <span ref={totalXpRef}>{result.totalXp} XP</span>
          </p>
        </Card>

        <Card
          className={`p-3.5 sm:p-4 ${
            isPerfect
              ? 'bg-[#F0FDF4] border-[#16A34A]/40'
              : 'bg-[#FFFBEB] border-[#F59E0B]/40'
          }`}
        >
          <div
            className={`flex items-center justify-center gap-1 ${
              isPerfect ? 'text-[#16A34A]' : 'text-amber-700'
            }`}
          >
            <Zap className="h-4 w-4 sm:h-5 sm:w-5 fill-current" />
            <span className="text-[10px] sm:text-xs font-heading font-extrabold uppercase">
              Akurasi
            </span>
          </div>
          <p
            className={`mt-1.5 font-heading text-xl sm:text-2xl font-extrabold ${
              isPerfect ? 'text-[#16A34A]' : 'text-amber-700'
            }`}
          >
            <span ref={accuracyCounterRef}>0%</span>
          </p>
          <p className="mt-0.5 text-[10px] sm:text-xs font-semibold text-slate-500">
            Combo x{Math.max(1, maxCombo)}
          </p>
        </Card>

        <Card className="p-3.5 sm:p-4 bg-[#FFFBEB] border-[#F59E0B]/40">
          <div
            ref={flameWrapRef}
            className="flex items-center justify-center gap-1 text-amber-700"
          >
            <Flame className="h-4 w-4 sm:h-5 sm:w-5 fill-[#F59E0B] text-[#F59E0B]" />
            <span className="text-[10px] sm:text-xs font-heading font-extrabold uppercase">
              Streak
            </span>
          </div>
          <p className="mt-1.5 font-heading text-xl sm:text-2xl font-extrabold text-amber-700">
            {result.streak}hr
          </p>
          <p className="mt-0.5 text-[10px] sm:text-xs font-semibold text-amber-700/80">
            Menyala!
          </p>
        </Card>
      </div>

      {/* Tombol Aksi Utama */}
      <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row">
        <Button asChild variant="secondary" size="lg" className="flex-1">
          <Link to="/">
            <Home className="h-5 w-5" />
            Peta Belajar
          </Link>
        </Button>

        {!isPerfect ? (
          <Button
            variant="gold"
            size="lg"
            onClick={onRetryPerfect}
            className="flex-1"
          >
            <RotateCcw className="h-5 w-5" />
            Ulangi Raih 100%!
          </Button>
        ) : (
          result.unlockedLessonId && (
            <Button asChild variant="primary" size="lg" className="flex-1">
              <Link to="/lesson/$lessonId" params={{ lessonId: result.unlockedLessonId }}>
                Lanjut Pelajaran
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
          )
        )}
      </div>
    </div>
  );
}
