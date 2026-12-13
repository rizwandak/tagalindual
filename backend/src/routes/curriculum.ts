import { Hono } from 'hono';
import { asc, eq } from 'drizzle-orm';
import { getDb } from '../db/client';
import { lessons, questions, units, userProgress } from '../db/schema';
import { CURRICULUM_UNITS } from '../data/curriculum';
import type { CurriculumUnitSummary, LessonStatus } from '../data/types';
import { ensureUser, resolveUserId } from '../lib/user';

export const curriculumRoutes = new Hono();

curriculumRoutes.get('/curriculum', async (c) => {
  const userId = resolveUserId(c);
  const db = getDb();
  await ensureUser(db, userId);

  const [dbUnits, dbLessons, dbQuestions, progressRows] = await Promise.all([
    db.select().from(units).orderBy(asc(units.order)),
    db.select().from(lessons).orderBy(asc(lessons.order)),
    db.select({ id: questions.id, lessonId: questions.lessonId }).from(questions),
    db.select().from(userProgress).where(eq(userProgress.userId, userId)),
  ]);

  const progressMap = new Map(progressRows.map((p) => [p.lessonId, p]));

  // Jika DB belum di-seed, otomatis gunakan kurikulum statis tetapi tetap pakai progres user dari DB
  const sourceUnits =
    dbUnits.length > 0
      ? dbUnits.map((u) => {
          const unitLessons = dbLessons
            .filter((l) => l.unitId === u.id)
            .sort((a, b) => a.order - b.order);
          return {
            ...u,
            lessons: unitLessons.map((l) => ({
              ...l,
              questionCount: dbQuestions.filter((q) => q.lessonId === l.id).length,
            })),
          };
        })
      : CURRICULUM_UNITS.map((u) => ({
          id: u.id,
          order: u.order,
          badge: u.badge,
          title: u.title,
          description: u.description,
          accent: u.accent,
          guidebook: u.guidebook,
          lessons: u.lessons.map((l) => ({
            id: l.id,
            unitId: l.unitId,
            order: l.order,
            title: l.title,
            subtitle: l.subtitle,
            xpReward: l.xpReward,
            questionCount: l.questions.length,
          })),
        }));

  const staticKindMap = new Map(
    CURRICULUM_UNITS.flatMap((u) => u.lessons.map((l) => [l.id, l.kind])),
  );

  // Hitung status dengan aturan Mastery 100%: unit berikutnya terkunci bila unit sebelumnya belum 100% semua
  let allPreviousUnitsMastered = true;
  let blockingUnitTitle: string | null = null;

  const result: CurriculumUnitSummary[] = sourceUnits.map((unit) => {
    const unitLocked = !allPreviousUnitsMastered;
    const lockedByUnitTitle = unitLocked ? blockingUnitTitle : null;

    let prevLessonInUnitPerfect = true;
    const lessonSummaries = unit.lessons.map((lesson) => {
      const prog = progressMap.get(lesson.id);
      const bestScore = prog?.bestScore;
      const isPerfect = typeof bestScore === 'number' && bestScore >= 100;

      let status: LessonStatus;
      if (unitLocked) {
        status = 'locked';
      } else if (isPerfect) {
        status = 'completed';
        prevLessonInUnitPerfect = true;
      } else if (prog && typeof bestScore === 'number' && bestScore < 100) {
        status = 'needs_perfect';
        prevLessonInUnitPerfect = false;
      } else if (prevLessonInUnitPerfect) {
        status = 'available';
        prevLessonInUnitPerfect = false;
      } else {
        status = 'locked';
      }

      return {
        id: lesson.id,
        unitId: lesson.unitId,
        order: lesson.order,
        kind: staticKindMap.get(lesson.id),
        title: lesson.title,
        subtitle: lesson.subtitle,
        xpReward: lesson.xpReward,
        questionCount: lesson.questionCount,
        status,
        bestScore,
      };
    });

    const isMastered = lessonSummaries.every((l) => (l.bestScore ?? 0) >= 100);
    if (!isMastered && allPreviousUnitsMastered) {
      allPreviousUnitsMastered = false;
      blockingUnitTitle = `${unit.badge}: ${unit.title}`;
    }

    return {
      id: unit.id,
      order: unit.order,
      badge: unit.badge,
      title: unit.title,
      description: unit.description,
      accent: unit.accent,
      guidebook: unit.guidebook,
      isMastered,
      lockedByUnitTitle,
      lessons: lessonSummaries,
    };
  });

  return c.json({ units: result });
});
