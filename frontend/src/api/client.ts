import type {
  CompleteLessonResult,
  CurriculumLesson,
  CurriculumUnitSummary,
  UserStats,
} from '@/data/types';
import { getOrCreateAnonUserId, localApi } from './local';

const rawApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim() ?? '';
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');
export const IS_REMOTE_API = Boolean(API_BASE_URL);

export type SyncStatus = 'synced' | 'local' | 'unknown';
let lastSyncStatus: SyncStatus = IS_REMOTE_API ? 'unknown' : 'local';

export function getLastSyncStatus(): SyncStatus {
  return lastSyncStatus;
}

export interface LoginResult {
  stats: UserStats;
  isNew: boolean;
  completedLessonsCount: number;
  syncedToDb: boolean;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const userId = getOrCreateAnonUserId();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error((errBody as { error?: string }).error || `API Error (${res.status})`);
  }

  return res.json() as Promise<T>;
}

/**
 * Klien data terpadu dengan fallback otomatis ke `localStorage`:
 * - Jika `VITE_API_URL` kosong -> langsung memakai `localApi` (100% fitur berjalan offline/lokal).
 * - Jika `VITE_API_URL` diisi tetapi backend tidak merespons -> fallback elegan ke `localApi`.
 */
export const tagalindualApi = {
  async getCurriculum(): Promise<CurriculumUnitSummary[]> {
    if (!IS_REMOTE_API) {
      lastSyncStatus = 'local';
      return localApi.getCurriculum();
    }
    try {
      const data = await apiFetch<{ units: CurriculumUnitSummary[] }>('/api/curriculum');
      lastSyncStatus = 'synced';
      return data.units;
    } catch (err) {
      lastSyncStatus = 'local';
      console.warn('[Tagalindual] Fallback ke localStorage curriculum:', err);
      return localApi.getCurriculum();
    }
  },

  async getLesson(lessonId: string): Promise<CurriculumLesson> {
    if (!IS_REMOTE_API) return localApi.getLesson(lessonId);
    try {
      const data = await apiFetch<{ lesson: CurriculumLesson }>(`/api/lesson/${lessonId}`);
      return data.lesson;
    } catch (err) {
      console.warn('[Tagalindual] Fallback ke localStorage lesson:', err);
      return localApi.getLesson(lessonId);
    }
  },

  async getStats(): Promise<UserStats> {
    if (!IS_REMOTE_API) return localApi.getStats();
    try {
      const data = await apiFetch<{ stats: UserStats }>('/api/user/stats');
      return data.stats;
    } catch (err) {
      console.warn('[Tagalindual] Fallback ke localStorage stats:', err);
      return localApi.getStats();
    }
  },

  async completeLesson(lessonId: string, score = 100): Promise<CompleteLessonResult> {
    if (!IS_REMOTE_API) return localApi.completeLesson(lessonId, score);
    try {
      return await apiFetch<CompleteLessonResult>('/api/lesson/complete', {
        method: 'POST',
        body: JSON.stringify({ lessonId, score }),
      });
    } catch (err) {
      console.warn('[Tagalindual] Fallback ke localStorage completeLesson:', err);
      return localApi.completeLesson(lessonId, score);
    }
  },

  async loseHeart(): Promise<UserStats> {
    if (!IS_REMOTE_API) return localApi.loseHeart();
    try {
      const data = await apiFetch<{ stats: UserStats }>('/api/user/heart/lose', {
        method: 'POST',
      });
      return data.stats;
    } catch (err) {
      console.warn('[Tagalindual] Fallback ke localStorage loseHeart:', err);
      return localApi.loseHeart();
    }
  },

  async refillHearts(): Promise<UserStats> {
    if (!IS_REMOTE_API) return localApi.refillHearts();
    try {
      const data = await apiFetch<{ stats: UserStats }>('/api/user/heart/refill', {
        method: 'POST',
      });
      return data.stats;
    } catch (err) {
      console.warn('[Tagalindual] Fallback ke localStorage refillHearts:', err);
      return localApi.refillHearts();
    }
  },

  async saveProfileName(name: string): Promise<UserStats> {
    // Selalu simpan nama di localStorage juga agar halaman login tahu user sudah masuk
    const localStats = await localApi.saveProfileName(name);
    if (!IS_REMOTE_API) return localStats;
    try {
      const data = await apiFetch<{ stats: UserStats }>('/api/user/profile', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });
      lastSyncStatus = 'synced';
      return data.stats;
    } catch (err) {
      lastSyncStatus = 'local';
      console.warn('[Tagalindual] Fallback ke localStorage saveProfileName:', err);
      return localStats;
    }
  },

  async loginWithUserId(userId: string, name: string): Promise<LoginResult> {
    const localStats = await localApi.loginWithUserId(userId, name);
    if (!IS_REMOTE_API) {
      lastSyncStatus = 'local';
      return { stats: localStats, isNew: true, completedLessonsCount: 0, syncedToDb: false };
    }
    try {
      const data = await apiFetch<{
        stats: UserStats;
        isNew: boolean;
        completedLessonsCount: number;
      }>('/api/user/login', {
        method: 'POST',
        body: JSON.stringify({ userId, name }),
      });
      lastSyncStatus = 'synced';
      return {
        stats: data.stats,
        isNew: data.isNew,
        completedLessonsCount: data.completedLessonsCount,
        syncedToDb: true,
      };
    } catch (err) {
      lastSyncStatus = 'local';
      console.warn('[Tagalindual] Fallback ke localStorage loginWithUserId:', err);
      return { stats: localStats, isNew: true, completedLessonsCount: 0, syncedToDb: false };
    }
  },
};
