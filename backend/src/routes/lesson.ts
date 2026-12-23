import { Hono } from 'hono';
import { repository } from '../db/repository.js';
import { findLessonById, getOrderedLessons } from '../data/curriculum.js';
import { MAX_HEARTS, resolveUserId } from '../lib/user.js';
import { computeUpdatedStreakOnComplete, getTodayIsoDate } from '../lib/streak.js';
import type { CompleteLessonResult, CurriculumLesson } from '../data/types.js';

export const lessonRoutes = new Hono();

lessonRoutes.get('/lesson/:lessonId', async (c) => {
  const lessonId = c.req.param('lessonId');
  const staticMatch = findLessonById(lessonId);

  const dbBundle = await repository.getLessonWithQuestions(lessonId);
  if (dbBundle && dbBundle.questions.length > 0) {
    const payload: CurriculumLesson = {
      id: dbBundle.lesson.id,
      unitId: dbBundle.lesson.unitId,
      order: dbBundle.lesson.order,
      kind: staticMatch?.lesson.kind,
      title: dbBundle.lesson.title,
      subtitle: dbBundle.lesson.subtitle,
      xpReward: dbBundle.lesson.xpReward,
      questions: dbBundle.questions,
    };
    return c.json({ lesson: payload });
  }

  if (!staticMatch) {
    return c.json({ error: 'Lesson tidak ditemukan' }, 404);
  }
  return c.json({ lesson: staticMatch.lesson });
});

lessonRoutes.post('/lesson/complete', async (c) => {
  const userId = resolveUserId(c);
  const body: { lessonId?: string; score?: number } = await c.req
    .json<{ lessonId?: string; score?: number }>()
    .catch(() => ({}));
  const lessonId = body.lessonId;

  if (!lessonId) {
    return c.json({ error: 'lessonId wajib diisi' }, 400);
  }

  const score =
    typeof body.score === 'number' ? Math.max(0, Math.min(100, Math.round(body.score))) : 100;

  const user = await repository.ensureUser(userId);
  const dbBundle = await repository.getLessonWithQuestions(lessonId);
  const staticMatch = findLessonById(lessonId);

  if (!dbBundle && !staticMatch) {
    return c.json({ error: 'Lesson tidak ditemukan' }, 404);
  }

  const xpReward = dbBundle?.lesson.xpReward ?? staticMatch?.lesson.xpReward ?? 20;

  const todayIso = getTodayIsoDate();
  const { nextStreak, incremented, nextLastActiveDate } = computeUpdatedStreakOnComplete(
    user.streak,
    user.lastActiveDate,
    todayIso,
  );

  const nextXp = user.xp + xpReward;

  const finalBestScore = await repository.updateUserStatsAndProgress({
    userId,
    lessonId,
    lessonExistsInDb: Boolean(dbBundle),
    nextXp,
    nextStreak,
    nextLastActiveDate,
    score,
  });

  // Lesson berikutnya hanya terbuka apabila finalBestScore >= 100
  let unlockedLessonId: string | null = null;
  if (finalBestScore >= 100) {
    const orderedIds = getOrderedLessons().map((l) => l.id);
    const currentIdx = orderedIds.indexOf(lessonId);
    unlockedLessonId =
      currentIdx >= 0 && currentIdx + 1 < orderedIds.length ? orderedIds[currentIdx + 1] : null;
  }

  const response: CompleteLessonResult = {
    xpEarned: xpReward,
    totalXp: nextXp,
    streak: nextStreak,
    streakIncremented: incremented,
    unlockedLessonId,
    stats: {
      id: user.id,
      name: user.name,
      xp: nextXp,
      streak: nextStreak,
      hearts: user.hearts,
      maxHearts: MAX_HEARTS,
      lastActiveDate: nextLastActiveDate,
    },
  };

  return c.json(response);
});
