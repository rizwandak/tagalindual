import { CURRICULUM_UNITS, findLessonById, getOrderedLessons } from '@/data/curriculum';
import type {
  CompleteLessonResult,
  CurriculumLesson,
  CurriculumUnitSummary,
  LessonStatus,
  UserStats,
} from '@/data/types';
import {
  computeEffectiveStreak,
  computeUpdatedStreakOnComplete,
  getTodayIsoDate,
} from '@/lib/streak';

const STORAGE_KEYS = {
  userId: 'tagalindual.userId.v1',
  userName: 'tagalindual.userName.v1',
  stats: 'tagalindual.stats.v1',
  progress: 'tagalindual.progress.v1',
};

export function normalizeUserId(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  if (!/^[a-z0-9_-]{4,48}$/.test(cleaned)) return null;
  return cleaned;
}

export function generateUserIdFromName(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 12);
  const suffix = Math.floor(100 + Math.random() * 900);
  return `${slug || 'sobat'}-${suffix}`;
}

export function getStoredUserId(): string | null {
  if (typeof window === 'undefined') return null;
  const val = window.localStorage.getItem(STORAGE_KEYS.userId)?.trim();
  return val ? normalizeUserId(val) ?? val : null;
}

export function setStoredUserId(userId: string) {
  if (typeof window === 'undefined') return;
  const normalized = normalizeUserId(userId);
  if (!normalized) return;
  window.localStorage.setItem(STORAGE_KEYS.userId, normalized);
}

export function getStoredLearnerName(): string | null {
  if (typeof window === 'undefined') return null;
  const val = window.localStorage.getItem(STORAGE_KEYS.userName)?.trim();
  return val ? val : null;
}

export function setStoredLearnerName(name: string) {
  if (typeof window === 'undefined') return;
  const cleaned = name.trim().slice(0, 48);
  if (!cleaned) {
    window.localStorage.removeItem(STORAGE_KEYS.userName);
    return;
  }
  window.localStorage.setItem(STORAGE_KEYS.userName, cleaned);
}

export function logoutStoredLearner(resetNewSession = false) {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEYS.userName);
  if (resetNewSession) {
    window.localStorage.removeItem(STORAGE_KEYS.userId);
    window.localStorage.removeItem(STORAGE_KEYS.stats);
    window.localStorage.removeItem(STORAGE_KEYS.progress);
  }
}

const MAX_HEARTS = 5;

interface StoredStats {
  id: string;
  name: string;
  xp: number;
  streak: number;
  hearts: number;
  lastActiveDate: string | null;
  lastHeartResetDate: string | null;
}

type StoredProgressMap = Record<string, { bestScore: number; completedAt: string }>;

export function getOrCreateAnonUserId(): string {
  if (typeof window === 'undefined') return 'local-user';
  const existing = window.localStorage.getItem(STORAGE_KEYS.userId);
  if (existing) return existing;

  const generated =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
      : `usr_${Math.random().toString(36).slice(2, 14)}`;

  window.localStorage.setItem(STORAGE_KEYS.userId, generated);
  return generated;
}

function readStoredStats(): StoredStats {
  const userId = getOrCreateAnonUserId();
  const todayIso = getTodayIsoDate();
  const fallback: StoredStats = {
    id: userId,
    name: 'Pelajar Nusantara',
    xp: 0,
    streak: 0,
    hearts: MAX_HEARTS,
    lastActiveDate: null,
    lastHeartResetDate: todayIso,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.stats);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<StoredStats>;
    const merged: StoredStats = {
      id: parsed.id || userId,
      name: parsed.name || 'Pelajar Nusantara',
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      hearts: typeof parsed.hearts === 'number' ? parsed.hearts : MAX_HEARTS,
      lastActiveDate: parsed.lastActiveDate ?? null,
      lastHeartResetDate: parsed.lastHeartResetDate ?? todayIso,
    };

    // Isi ulang hati otomatis setiap berganti hari baru
    if (merged.lastHeartResetDate !== todayIso && merged.hearts < MAX_HEARTS) {
      merged.hearts = MAX_HEARTS;
      merged.lastHeartResetDate = todayIso;
      window.localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(merged));
    }

    return merged;
  } catch {
    return fallback;
  }
}

function writeStoredStats(next: StoredStats) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(next));
}

function readStoredProgress(): StoredProgressMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.progress);
    return raw ? (JSON.parse(raw) as StoredProgressMap) : {};
  } catch {
    return {};
  }
}

function writeStoredProgress(next: StoredProgressMap) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(next));
}

function toPublicStats(stored: StoredStats): UserStats {
  const todayIso = getTodayIsoDate();
  return {
    id: stored.id,
    name: stored.name,
    xp: stored.xp,
    streak: computeEffectiveStreak(stored.streak, stored.lastActiveDate, todayIso),
    hearts: stored.hearts,
    maxHearts: MAX_HEARTS,
    lastActiveDate: stored.lastActiveDate,
  };
}

export const localApi = {
  async getCurriculum(): Promise<CurriculumUnitSummary[]> {
    const progress = readStoredProgress();
    let allPreviousUnitsMastered = true;
    let blockingUnitTitle: string | null = null;

    return CURRICULUM_UNITS.map((unit) => {
      const unitLocked = !allPreviousUnitsMastered;
      const lockedByUnitTitle = unitLocked ? blockingUnitTitle : null;

      let prevLessonInUnitPerfect = true;
      const lessonSummaries = unit.lessons.map((lesson) => {
        const entry = progress[lesson.id];
        const bestScore = entry?.bestScore;
        const isPerfect = typeof bestScore === 'number' && bestScore >= 100;

        let status: LessonStatus;
        if (unitLocked) {
          status = 'locked';
        } else if (isPerfect) {
          status = 'completed';
          prevLessonInUnitPerfect = true;
        } else if (entry && typeof bestScore === 'number' && bestScore < 100) {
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
          kind: lesson.kind,
          title: lesson.title,
          subtitle: lesson.subtitle,
          xpReward: lesson.xpReward,
          questionCount: lesson.questions.length,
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
  },

  async getLesson(lessonId: string): Promise<CurriculumLesson> {
    const found = findLessonById(lessonId);
    if (!found) {
      throw new Error(`Lesson "${lessonId}" tidak ditemukan.`);
    }
    return found.lesson;
  },

  async getStats(): Promise<UserStats> {
    return toPublicStats(readStoredStats());
  },

  async completeLesson(lessonId: string, score = 100): Promise<CompleteLessonResult> {
    const found = findLessonById(lessonId);
    const xpReward = found?.lesson.xpReward ?? 20;

    const stored = readStoredStats();
    const todayIso = getTodayIsoDate();
    const { nextStreak, incremented, nextLastActiveDate } = computeUpdatedStreakOnComplete(
      stored.streak,
      stored.lastActiveDate,
      todayIso,
    );

    const updatedStats: StoredStats = {
      ...stored,
      xp: stored.xp + xpReward,
      streak: nextStreak,
      lastActiveDate: nextLastActiveDate,
    };
    writeStoredStats(updatedStats);

    const progress = readStoredProgress();
    const prevBest = progress[lessonId]?.bestScore ?? 0;
    const finalBest = Math.max(prevBest, score);
    progress[lessonId] = {
      bestScore: finalBest,
      completedAt: new Date().toISOString(),
    };
    writeStoredProgress(progress);

    let unlockedLessonId: string | null = null;
    if (finalBest >= 100) {
      const ordered = getOrderedLessons().map((l) => l.id);
      const idx = ordered.indexOf(lessonId);
      unlockedLessonId = idx >= 0 && idx + 1 < ordered.length ? ordered[idx + 1] : null;
    }

    return {
      xpEarned: xpReward,
      totalXp: updatedStats.xp,
      streak: nextStreak,
      streakIncremented: incremented,
      unlockedLessonId,
      stats: toPublicStats(updatedStats),
    };
  },

  async loseHeart(): Promise<UserStats> {
    const stored = readStoredStats();
    const updated: StoredStats = {
      ...stored,
      hearts: Math.max(0, stored.hearts - 1),
    };
    writeStoredStats(updated);
    return toPublicStats(updated);
  },

  async refillHearts(): Promise<UserStats> {
    const stored = readStoredStats();
    const updated: StoredStats = {
      ...stored,
      hearts: MAX_HEARTS,
      lastHeartResetDate: getTodayIsoDate(),
    };
    writeStoredStats(updated);
    return toPublicStats(updated);
  },

  async saveProfileName(name: string): Promise<UserStats> {
    const cleaned = name.trim().slice(0, 48);
    setStoredLearnerName(cleaned);
    const stored = readStoredStats();
    const updated: StoredStats = {
      ...stored,
      name: cleaned || stored.name,
    };
    writeStoredStats(updated);
    return toPublicStats(updated);
  },

  async loginWithUserId(userId: string, name: string): Promise<UserStats> {
    const normalizedId = normalizeUserId(userId) ?? getOrCreateAnonUserId();
    const cleanedName = name.trim().slice(0, 48);
    setStoredUserId(normalizedId);
    setStoredLearnerName(cleanedName);
    const stored = readStoredStats();
    const isSwitching = stored.id !== normalizedId;
    const updated: StoredStats = isSwitching
      ? {
          id: normalizedId,
          name: cleanedName || 'Pelajar Nusantara',
          xp: 0,
          streak: 0,
          hearts: MAX_HEARTS,
          lastActiveDate: null,
          lastHeartResetDate: getTodayIsoDate(),
        }
      : {
          ...stored,
          id: normalizedId,
          name: cleanedName || stored.name,
        };
    writeStoredStats(updated);
    if (isSwitching) {
      writeStoredProgress({});
    }
    return toPublicStats(updated);
  },
};
