import { Hono } from 'hono';
import { and, asc, eq } from 'drizzle-orm';
import { getDb } from '../db/client';
import { lessons, questions, userProgress, users } from '../db/schema';
import { findLessonById, getOrderedLessons } from '../data/curriculum';
import { ensureUser, MAX_HEARTS, resolveUserId } from '../lib/user';
import { computeUpdatedStreakOnComplete, getTodayIsoDate } from '../lib/streak';
import type { CompleteLessonResult, CurriculumLesson } from '../data/types';

export const lessonRoutes = new Hono();

lessonRoutes.get('/lesson/:lessonId', async (c) => {
  const lessonId = c.req.param('lessonId');
  const db = getDb();

  const dbLesson = await db.query.lessons.findFirst({
    where: eq(lessons.id, lessonId),
  });

  if (dbLesson) {
    const dbQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.lessonId, lessonId))
      .orderBy(asc(questions.order));

    const payload: CurriculumLesson = {
      id: dbLesson.id,
      unitId: dbLesson.unitId,
      order: dbLesson.order,
      title: dbLesson.title,
      subtitle: dbLesson.subtitle,
      xpReward: dbLesson.xpReward,
      questions: dbQuestions,
    };
    return c.json({ lesson: payload });
  }

  // Fallback jika DB belum di-seed
  const found = findLessonById(lessonId);
  if (!found) {
    return c.json({ error: 'Lesson tidak ditemukan' }, 404);
  }
  return c.json({ lesson: found.lesson });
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

  const score = typeof body.score === 'number' ? Math.max(0, Math.min(100, Math.round(body.score))) : 100;

  const db = getDb();
  const user = await ensureUser(db, userId);

  const dbLesson = await db.query.lessons.findFirst({
    where: eq(lessons.id, lessonId),
  });
  const staticMatch = findLessonById(lessonId);
  const xpReward = dbLesson?.xpReward ?? staticMatch?.lesson.xpReward ?? 20;

  if (!dbLesson && !staticMatch) {
    return c.json({ error: 'Lesson tidak ditemukan' }, 404);
  }

  const todayIso = getTodayIsoDate();
  const { nextStreak, incremented, nextLastActiveDate } = computeUpdatedStreakOnComplete(
    user.streak,
    user.lastActiveDate,
    todayIso,
  );

  const nextXp = user.xp + xpReward;

  await db
    .update(users)
    .set({
      xp: nextXp,
      streak: nextStreak,
      lastActiveDate: nextLastActiveDate,
    })
    .where(eq(users.id, userId));

  // Simpan bestScore tertinggi jika lesson ada di tabel `lessons`
  let finalBestScore = score;
  if (dbLesson) {
    const existingProg = await db.query.userProgress.findFirst({
      where: and(eq(userProgress.userId, userId), eq(userProgress.lessonId, lessonId)),
    });
    finalBestScore = Math.max(existingProg?.bestScore ?? 0, score);

    await db
      .insert(userProgress)
      .values({
        userId,
        lessonId,
        bestScore: finalBestScore,
      })
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.lessonId],
        set: {
          bestScore: finalBestScore,
          completedAt: new Date(),
        },
      });
  }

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
