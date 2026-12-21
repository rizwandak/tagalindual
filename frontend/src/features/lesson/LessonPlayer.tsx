import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import { ArrowLeftRight, Flame, Heart, RefreshCw, RotateCcw, Star, X } from 'lucide-react';
import type { CompleteLessonResult, CurriculumLesson, CurriculumQuestion } from '@/data/types';
import {
  useCompleteLessonMutation,
  useLoseHeartMutation,
  useRefillHeartsMutation,
  useUserStatsQuery,
} from '@/api/queries';
import { playClickSfx, playComboSfx, playRefillSfx, playWrongSfx } from '@/audio/sfx';
import { Mascot } from '@/components/Mascot';
import { stopSpeech } from '@/audio/speech';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { IntroCardStep } from './steps/IntroCardStep';
import { SentenceBuilderStep } from './steps/SentenceBuilderStep';
import { MatchDropStep } from './steps/MatchDropStep';
import { MultipleChoiceStep } from './steps/MultipleChoiceStep';
import { ListeningStep } from './steps/ListeningStep';
import { SpeakingStep, type SpeakingStepPayload } from './steps/SpeakingStep';
import { FeedbackSheet, type FeedbackState } from './FeedbackSheet';
import { CompletionScreen } from './CompletionScreen';

interface LessonPlayerProps {
  lesson: CurriculumLesson;
}

type ActiveStepPayload = CurriculumQuestion['payload'] | SpeakingStepPayload;

interface QueuedStep {
  instanceKey: string;
  questionId: string;
  payload: ActiveStepPayload;
  isRetry: boolean;
  isReverseGenerated?: boolean;
}

function buildSpeakingStep(lesson: CurriculumLesson): QueuedStep | null {
  const intro = lesson.questions.find((q) => q.payload.type === 'intro');
  if (intro && intro.payload.type === 'intro') {
    const target = intro.payload.exampleTl || intro.payload.tagalog.split('/')[0]?.trim() || '';
    const meaning = intro.payload.exampleId || intro.payload.indonesian;
    if (target && meaning) {
      return {
        instanceKey: `${lesson.id}-speaking-auto`,
        questionId: `${lesson.id}-speaking-auto`,
        isRetry: false,
        payload: {
          type: 'speaking',
          prompt: 'Ucapkan kalimat ini dengan suara lantang!',
          indonesianMeaning: meaning,
          targetTagalog: target,
          syllables: intro.payload.exampleTl ? undefined : intro.payload.syllables,
          explanation: `Bagus! “${target}” berarti “${meaning}”.`,
        },
      };
    }
  }

  const listening = lesson.questions.find((q) => q.payload.type === 'listening');
  if (listening && listening.payload.type === 'listening') {
    return {
      instanceKey: `${lesson.id}-speaking-auto`,
      questionId: `${lesson.id}-speaking-auto`,
      isRetry: false,
      payload: {
        type: 'speaking',
        prompt: 'Sekarang giliranmu mengucapkan!',
        indonesianMeaning: listening.payload.meaningId,
        targetTagalog: listening.payload.audioTl,
        explanation: `Bagus! “${listening.payload.audioTl}” berarti “${listening.payload.meaningId}”.`,
      },
    };
  }

  return null;
}

function buildReverseMcqFromIntros(lesson: CurriculumLesson): QueuedStep[] {
  const intros = lesson.questions
    .map((q) => q.payload)
    .filter((p): p is Extract<CurriculumQuestion['payload'], { type: 'intro' }> => p.type === 'intro');

  if (intros.length < 2) return [];

  return intros.slice(0, 2).map((target, idx) => {
    const distractors = intros
      .filter((other) => other.tagalog !== target.tagalog)
      .slice(0, 3);
    const pool = [target, ...distractors];
    // Deterministic reorder supaya jawaban benar tidak selalu di A
    const ordered = [...pool].sort((a, b) => {
      const ha = (a.tagalog.charCodeAt(0) * 17 + idx * 13) % 41;
      const hb = (b.tagalog.charCodeAt(0) * 17 + idx * 13) % 41;
      return ha - hb;
    });

    const targetClean = target.tagalog.split('/')[0]?.split('&')[0]?.trim() || target.tagalog;

    return {
      instanceKey: `${lesson.id}-rev-mcq-${idx}`,
      questionId: `${lesson.id}-rev-mcq-${idx}`,
      isRetry: false,
      isReverseGenerated: true,
      payload: {
        type: 'multiple_choice',
        prompt: `Apa Bahasa Tagalog dari “${target.indonesian}”?`,
        options: ordered.map((item, oi) => {
          const cleanTl = item.tagalog.split('/')[0]?.split('&')[0]?.trim() || item.tagalog;
          return {
            id: `rev-opt-${idx}-${oi}`,
            label: cleanTl,
            sublabel: item.syllables,
            audioTl: cleanTl,
          };
        }),
        correctOptionId: `rev-opt-${idx}-${ordered.findIndex((o) => o.tagalog === target.tagalog)}`,
        explanation: `“${target.indonesian}” dalam Bahasa Tagalog adalah “${targetClean}”.`,
      },
    };
  });
}

function buildLessonQueue(lesson: CurriculumLesson, reverseMode: boolean): QueuedStep[] {
  const base: QueuedStep[] = lesson.questions.map((q) => ({
    instanceKey: q.id,
    questionId: q.id,
    payload: q.payload,
    isRetry: false,
  }));

  if (reverseMode) {
    const revMcqs = buildReverseMcqFromIntros(lesson);
    base.splice(Math.min(2, base.length), 0, ...revMcqs);
  }

  const speakingStep = buildSpeakingStep(lesson);
  if (speakingStep) {
    // Sisipkan setelah intro pertama atau menjelang akhir agar alur tetap nyaman
    const insertAt = Math.min(base.length, Math.max(1, base.length - 1));
    base.splice(insertAt, 0, speakingStep);
  }

  return base;
}

const CHEER_WORDS = ['Magaling!', 'Ang galing!', 'Tama! Tepat!', 'Mahusay!', 'Tuloy-tuloy!'];

function normalizeWords(words: string[]): string {
  return words
    .map((w) => w.trim().toLowerCase().replace(/[.,!?]/g, ''))
    .filter(Boolean)
    .join(' ');
}

export function LessonPlayer({ lesson }: LessonPlayerProps) {
  const navigate = useNavigate();
  const { data: stats } = useUserStatsQuery();
  const loseHeartMutation = useLoseHeartMutation();
  const refillHeartsMutation = useRefillHeartsMutation();
  const completeMutation = useCompleteLessonMutation();

  const [reverseMode, setReverseMode] = useState(false);

  const initialQueue = useMemo<QueuedStep[]>(
    () => buildLessonQueue(lesson, reverseMode),
    [lesson, reverseMode],
  );

  const [queue, setQueue] = useState<QueuedStep[]>(initialQueue);
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [assembledWords, setAssembledWords] = useState<string[]>([]);
  const [allPairsMatched, setAllPairsMatched] = useState(false);
  const [speakingPassed, setSpeakingPassed] = useState(false);

  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);

  // Pelacak akurasi percobaan pertama (untuk syarat wajib 100% buka pelajaran/unit berikutnya!)
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [firstTryTotal, setFirstTryTotal] = useState(0);

  // Gamifikasi seru: Combo Streak & Floating Cheer
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [cheerToast, setCheerToast] = useState<string | null>(null);

  const [completionResult, setCompletionResult] = useState<CompleteLessonResult | null>(null);
  const [exitOpen, setExitOpen] = useState(false);

  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const resetLessonSession = (nextReverse = reverseMode) => {
    stopSpeech();
    const built = buildLessonQueue(lesson, nextReverse).map((s) => ({
      ...s,
      instanceKey: `${s.questionId}-${Date.now()}`,
    }));
    setQueue(built);
    setStepIndex(0);
    setSelectedOptionId(null);
    setAssembledWords([]);
    setAllPairsMatched(false);
    setSpeakingPassed(false);
    setFeedback(null);
    setFirstTryCorrect(0);
    setFirstTryTotal(0);
    setCombo(0);
    setMaxCombo(0);
    setCheerToast(null);
    setCompletionResult(null);
  };

  useEffect(() => {
    setQueue(initialQueue);
    setStepIndex(0);
    setSelectedOptionId(null);
    setAssembledWords([]);
    setAllPairsMatched(false);
    setSpeakingPassed(false);
    setFeedback(null);
    setFirstTryCorrect(0);
    setFirstTryTotal(0);
    setCombo(0);
    setMaxCombo(0);
    setCheerToast(null);
    setCompletionResult(null);
    return () => stopSpeech();
  }, [lesson.id, initialQueue]);

  const totalSteps = queue.length;
  const currentQueued = queue[stepIndex];
  const hearts = stats?.hearts ?? 5;
  const outOfHearts = hearts <= 0 && !completionResult;

  // Animasi GSAP Progress Bar
  useEffect(() => {
    if (!progressFillRef.current) return;
    const pct =
      totalSteps > 0
        ? Math.min(100, ((stepIndex + (feedback?.status === 'correct' ? 1 : 0.35)) / totalSteps) * 100)
        : 0;
    gsap.to(progressFillRef.current, {
      width: `${pct}%`,
      duration: 0.45,
      ease: 'power2.out',
    });
  }, [stepIndex, feedback, totalSteps]);

  if (completionResult) {
    const firstTryAccuracy =
      firstTryTotal > 0 ? Math.round((firstTryCorrect / firstTryTotal) * 100) : 100;
    return (
      <CompletionScreen
        lessonId={lesson.id}
        lessonTitle={lesson.title}
        isReviewLesson={lesson.kind === 'review'}
        firstTryAccuracy={firstTryAccuracy}
        maxCombo={maxCombo}
        result={completionResult}
        onRetryPerfect={() => resetLessonSession(reverseMode)}
      />
    );
  }

  if (!currentQueued) return null;

  const payload = currentQueued.payload;
  const isIntro = payload.type === 'intro';
  const isSpeaking = payload.type === 'speaking';

  const canCheck = (() => {
    if (isIntro || isSpeaking) return true;
    if (payload.type === 'multiple_choice') return Boolean(selectedOptionId);
    if (payload.type === 'sentence_builder' || payload.type === 'listening') {
      return assembledWords.length > 0;
    }
    if (payload.type === 'match_drop') return allPairsMatched;
    return false;
  })();

  const advanceToNextStep = async () => {
    stopSpeech();
    setFeedback(null);
    setCheerToast(null);
    setSelectedOptionId(null);
    setAssembledWords([]);
    setAllPairsMatched(false);
    setSpeakingPassed(false);

    if (stepIndex + 1 < queue.length) {
      setStepIndex((prev) => prev + 1);
      return;
    }

    const firstTryAccuracy =
      firstTryTotal > 0 ? Math.round((firstTryCorrect / firstTryTotal) * 100) : 100;
    const result = await completeMutation.mutateAsync({
      lessonId: lesson.id,
      score: firstTryAccuracy,
    });
    setCompletionResult(result);
  };

  const handlePrimaryCheck = () => {
    if (isIntro) {
      playClickSfx();
      void advanceToNextStep();
      return;
    }

    if (isSpeaking) {
      playClickSfx();
      if (speakingPassed) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        playComboSfx(nextCombo);
        confetti({
          particleCount: 22,
          spread: 55,
          startVelocity: 24,
          scalar: 0.85,
          origin: { y: 0.78 },
          colors: ['#16A34A', '#FCD116', '#0038A8', '#CE1126'],
        });
      }
      void advanceToNextStep();
      return;
    }

    let isCorrect = false;
    let correctAnswerText = '';
    let explanation = '';

    if (payload.type === 'multiple_choice') {
      isCorrect = selectedOptionId === payload.correctOptionId;
      const rightOpt = payload.options.find((o) => o.id === payload.correctOptionId);
      correctAnswerText = rightOpt?.label ?? '';
      explanation = payload.explanation;
    } else if (payload.type === 'sentence_builder') {
      isCorrect = normalizeWords(assembledWords) === normalizeWords(payload.answer);
      correctAnswerText = payload.answer.join(' ');
      explanation = payload.explanation;
    } else if (payload.type === 'listening') {
      isCorrect = normalizeWords(assembledWords) === normalizeWords(payload.answer);
      correctAnswerText = `${payload.answer.join(' ')} (“${payload.meaningId}”)`;
      explanation = payload.explanation;
    } else if (payload.type === 'match_drop') {
      isCorrect = allPairsMatched;
      explanation = payload.explanation;
    }

    if (!currentQueued.isRetry) {
      setFirstTryTotal((c) => c + 1);
      if (isCorrect) {
        setFirstTryCorrect((c) => c + 1);
      }
    }

    if (isCorrect) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      playComboSfx(nextCombo);

      const cheer = CHEER_WORDS[(stepIndex + nextCombo) % CHEER_WORDS.length] ?? 'Magaling!';
      setCheerToast(nextCombo >= 2 ? `${cheer} · ${nextCombo}x COMBO!` : cheer);

      // Mini-confetti semarak setiap jawaban benar (ekstra meriah saat combo >= 3!)
      confetti({
        particleCount: nextCombo >= 3 ? 28 : 14,
        spread: nextCombo >= 3 ? 60 : 42,
        startVelocity: 24,
        scalar: 0.8,
        origin: { y: 0.78 },
        colors: ['#16A34A', '#FCD116', '#0038A8', '#CE1126'],
      });

      setFeedback({
        status: 'correct',
        explanation,
      });
    } else {
      playWrongSfx();
      setCombo(0);
      setCheerToast(null);
      setShakeTrigger((s) => s + 1);
      loseHeartMutation.mutate();

      // Masukkan soal yang salah ke akhir antrean supaya user benar-benar paham sebelum selesai!
      setQueue((prev) => [
        ...prev,
        {
          instanceKey: `${currentQueued.questionId}-retry-${prev.length}`,
          questionId: currentQueued.questionId,
          payload: currentQueued.payload,
          isRetry: true,
          isReverseGenerated: currentQueued.isReverseGenerated,
        },
      ]);

      setFeedback({
        status: 'wrong',
        correctAnswerText,
        explanation: `${explanation} (Soal ini akan diulang di akhir sesi agar makin hafal!)`,
      });
    }
  };

  return (
    <div className="pat-doodle min-h-screen pb-36">
      {/* Top Lesson Bar: Responsive Mobile & Desktop */}
      <div className="glass sticky top-0 z-30">
        <div className="mx-auto flex max-w-3xl items-center gap-2.5 px-3 py-3 sm:gap-4 sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={() => {
              playClickSfx();
              setExitOpen(true);
            }}
            aria-label="Keluar dari lesson"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[#E7E0CC] bg-white text-slate-500 hover:border-[#CE1126] hover:bg-[#FEF2F2] hover:text-[#CE1126] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Progress bar bersegmen (HUD) */}
          <div
            className="seg-track relative h-4 flex-1 overflow-hidden rounded-full border-2 border-[#E7E0CC] bg-[#EDE6D2]"
            style={{ ['--seg-gap' as string]: '#F4EEDC' }}
          >
            <div
              ref={progressFillRef}
              className={`relative h-full rounded-full transition-colors ${
                combo >= 3 ? 'bg-[#FCD116]' : 'bg-[#0038A8]'
              }`}
              style={{ width: '8%' }}
            >
              <span className="absolute inset-x-2 top-0.5 h-1 rounded-full bg-white/40" />
            </div>
          </div>

          {/* Combo Badge Animasi */}
          <AnimatePresence>
            {combo >= 2 && (
              <motion.div
                key={`combo-${combo}`}
                initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                className="flex items-center gap-1 rounded-2xl border-2 border-[#D97706] bg-[#FCD116] px-2.5 py-1 font-heading text-xs font-extrabold text-slate-950 shadow-sm"
              >
                <Flame className="h-3.5 w-3.5 fill-[#CE1126] text-[#CE1126]" />
                <span>{combo}x</span>
              </motion.div>
            )}
          </AnimatePresence>

          <span className="hidden text-xs font-heading font-extrabold text-slate-400 md:inline">
            {stepIndex + 1}/{totalSteps}
          </span>

          {/* Hearts Indicator */}
          <div className="flex items-center gap-1 rounded-2xl border-2 border-[#CE1126]/25 bg-[#FEF2F2] px-2.5 py-1 sm:px-3 sm:py-1.5">
            <Heart className="h-4 w-4 sm:h-5 sm:w-5 fill-[#CE1126] text-[#CE1126]" />
            <span className="font-heading text-xs sm:text-sm font-extrabold text-[#CE1126]">
              {hearts}
            </span>
          </div>
        </div>
      </div>

      {/* Floating Cheer Toast saat Benar / Combo */}
      <AnimatePresence>
        {cheerToast && (
          <motion.div
            key={cheerToast}
            initial={{ opacity: 0, y: -18, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            className="mx-auto mt-3 flex w-fit items-center gap-2 rounded-full border-2 border-[#16A34A] bg-[#F0FDF4] px-4 py-1.5 font-heading text-xs sm:text-sm font-extrabold text-[#15803D] shadow-md"
          >
            <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
            <span>{cheerToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Konten Langkah Kuis */}
      <main className="mx-auto max-w-3xl px-3.5 pt-4 sm:px-6 sm:pt-6">
        {/* Toggle Arah Latihan: Campuran vs Balik Indonesia -> Tagalog */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="font-heading text-xs font-extrabold text-slate-500">
            {lesson.title}
          </span>
          <button
            type="button"
            onClick={() => {
              const next = !reverseMode;
              playClickSfx();
              setReverseMode(next);
              resetLessonSession(next);
            }}
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-b-[3px] px-3.5 py-1 font-heading text-xs font-extrabold transition-colors ${
              reverseMode
                ? 'border-[#D97706] bg-[#FCD116] text-slate-950'
                : 'border-[#E7E0CC] bg-white text-[#0038A8] hover:bg-[#EAF1FF]'
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>{reverseMode ? 'Mode Balik: ID → TL (Aktif)' : 'Balik: ID → TL'}</span>
          </button>
        </div>

        {currentQueued.isRetry && (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border-2 border-[#F59E0B]/40 bg-[#FFF6D6] px-3 py-1 font-heading text-xs font-extrabold text-amber-800">
            <RotateCcw className="h-3.5 w-3.5" />
            Tantangan Pengulangan — Perbaiki Jawaban Sebelumnya!
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQueued.instanceKey}
            initial={{ opacity: 0, x: 28, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -28, scale: 0.98 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            <motion.div
              key={`shake-${shakeTrigger}`}
              animate={
                shakeTrigger > 0
                  ? { x: [0, -12, 12, -9, 9, -4, 4, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.42 }}
            >
              {payload.type === 'intro' && <IntroCardStep payload={payload} />}

              {payload.type === 'sentence_builder' && (
                <SentenceBuilderStep
                  payload={payload}
                  disabled={Boolean(feedback)}
                  onChangeAnswer={setAssembledWords}
                />
              )}

              {payload.type === 'match_drop' && (
                <MatchDropStep
                  payload={payload}
                  disabled={Boolean(feedback)}
                  reverse={reverseMode}
                  onAllMatchedChange={setAllPairsMatched}
                />
              )}

              {payload.type === 'multiple_choice' && (
                <MultipleChoiceStep
                  payload={payload}
                  selectedOptionId={selectedOptionId}
                  disabled={Boolean(feedback)}
                  isReverse={currentQueued.isReverseGenerated}
                  onSelectOption={setSelectedOptionId}
                />
              )}

              {payload.type === 'listening' && (
                <ListeningStep
                  payload={payload}
                  disabled={Boolean(feedback)}
                  revealTranscript={Boolean(feedback)}
                  onChangeAnswer={setAssembledWords}
                />
              )}

              {payload.type === 'speaking' && (
                <SpeakingStep
                  payload={payload}
                  onPassed={() => setSpeakingPassed(true)}
                />
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Action Bar */}
      {!feedback && (
        <div
          className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#E7E0CC] bg-[#FFFDF6] px-3.5 pt-3.5 pb-4 sm:px-6 sm:py-4"
          style={{ paddingBottom: 'max(0.9rem, env(safe-area-inset-bottom))' }}
        >
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
            <p className="hidden text-xs font-semibold text-slate-500 sm:block">
              {isIntro
                ? 'Dengarkan suara asli Filipina atau coba ucapkan sebelum lanjut.'
                : isSpeaking
                  ? speakingPassed
                    ? 'Pelafalanmu tepat! Tekan Lanjutkan.'
                    : 'Tekan mikrofon untuk berlatih bicara, atau lewati jika sedang tidak bisa bicara.'
                  : 'Jawab benar semua di percobaan pertama untuk raih skor 100%!'}
            </p>
            <Button
              variant={isIntro ? 'primary' : isSpeaking ? (speakingPassed ? 'success' : 'secondary') : 'success'}
              size="lg"
              disabled={!canCheck || completeMutation.isPending}
              onClick={handlePrimaryCheck}
              className="w-full sm:w-auto sm:min-w-[210px] ml-auto"
            >
              {isIntro
                ? 'Mengerti, Lanjut'
                : isSpeaking
                  ? speakingPassed
                    ? 'Lanjutkan'
                    : 'Lewati Bicara'
                  : 'Periksa Jawaban'}
            </Button>
          </div>
        </div>
      )}

      {/* Feedback Bottom Sheet */}
      <FeedbackSheet
        feedback={feedback}
        onContinue={() => {
          playClickSfx();
          void advanceToNextStep();
        }}
      />

      {/* Dialog Konfirmasi Keluar */}
      <Dialog open={exitOpen} onOpenChange={setExitOpen}>
        <DialogContent>
          <DialogTitle className="font-heading text-xl font-extrabold text-slate-900">
            Keluar dari sesi belajar?
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-slate-600">
            Progres pada lesson <strong>{lesson.title}</strong> ini belum disimpan. Kamu bisa
            kembali kapan saja dari Peta Belajar.
          </DialogDescription>
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setExitOpen(false)}>
              Lanjut Belajar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                stopSpeech();
                setExitOpen(false);
                void navigate({ to: '/' });
              }}
            >
              Keluar ke Peta
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Dialog Isi Ulang Nyawa Gratis */}
      <Dialog open={outOfHearts}>
        <DialogContent hideClose>
          <div className="flex flex-col items-center text-center">
            <Mascot who="juan" mood="sad" size={96} />
            <DialogTitle className="mt-2 font-heading text-2xl font-extrabold text-slate-900">
              Nyawa Habis!
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm text-slate-600">
              Tenang, belajar bahasa baru memang butuh latihan! Isi ulang 5 nyawa secara gratis
              untuk melanjutkan kuis ini sampai tuntas.
            </DialogDescription>

            <div className="mt-6 flex w-full flex-col gap-2.5">
              <Button
                variant="primary"
                size="lg"
                disabled={refillHeartsMutation.isPending}
                onClick={() => {
                  playRefillSfx();
                  refillHeartsMutation.mutate();
                }}
                className="w-full"
              >
                <RefreshCw className="h-5 w-5" />
                Isi Ulang 5 Nyawa Gratis
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  stopSpeech();
                  void navigate({ to: '/' });
                }}
              >
                Kembali ke Peta Belajar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
