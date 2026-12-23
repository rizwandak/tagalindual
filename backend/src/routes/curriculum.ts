import { Hono } from 'hono';
import { repository } from '../db/repository.js';
import { CURRICULUM_UNITS } from '../data/curriculum.js';
import type { CurriculumUnitSummary, LessonStatus } from '../data/types.js';
import { resolveUserId } from '../lib/user.js';

export const curriculumRoutes = new Hono();

curriculumRoutes.get('/curriculum', async (c) => {
  const userId = resolveUserId(c);
  await repository.ensureUser(userId);

  const {
    units: dbUnits,
    lessons: dbLessons,
    questionLessonIds,
    progress: progressRows,
  } = await repository.getCurriculumData(userId);

  const progressMap = new Map(progressRows.map((p) => [p.lessonId, p]));

  const questionCountMap = new Map<string, number>();
  for (const lid of questionLessonIds) {
    questionCountMap.set(lid, (questionCountMap.get(lid) ?? 0) + 1);
  }

  // Jika DB belum di-seed lengkap, otomatis gabungkan kurikulum statis + progres user dari DB
  const sourceUnits =
    dbUnits.length >= CURRICULUM_UNITS.length
      ? dbUnits.map((u) => {
          const unitLessons = dbLessons
            .filter((l) => l.unitId === u.id)
            .sort((a, b) => a.order - b.order);
          return {
            ...u,
            lessons: unitLessons.map((l) => ({
              ...l,
              questionCount: questionCountMap.get(l.id) ?? 0,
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

  // Aturan Mastery 100%: unit berikutnya terkunci bila unit sebelumnya belum 100% semua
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
