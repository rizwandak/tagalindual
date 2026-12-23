import { Hono } from 'hono';
import { repository } from '../db/repository.js';
import { MAX_HEARTS, normalizeUserId, resolveUserId } from '../lib/user.js';
import { computeEffectiveStreak, getTodayIsoDate } from '../lib/streak.js';
import type { UserStats } from '../data/types.js';

export const userRoutes = new Hono();

userRoutes.get('/user/stats', async (c) => {
  const userId = resolveUserId(c);
  const user = await repository.ensureUser(userId);

  const todayIso = getTodayIsoDate();
  const effectiveStreak = computeEffectiveStreak(user.streak, user.lastActiveDate, todayIso);

  const stats: UserStats = {
    id: user.id,
    name: user.name,
    xp: user.xp,
    streak: effectiveStreak,
    hearts: user.hearts,
    maxHearts: MAX_HEARTS,
    lastActiveDate: user.lastActiveDate,
  };

  return c.json({ stats });
});

userRoutes.post('/user/login', async (c) => {
  const body = await c.req
    .json<{ userId?: string; name?: string }>()
    .catch(() => ({ userId: '', name: '' }));

  const userId = normalizeUserId(body.userId ?? '');
  if (!userId) {
    return c.json(
      {
        error:
          'User ID wajib 4–48 karakter (hanya huruf kecil/besar, angka, tanda hubung - atau garis bawah _).',
      },
      400,
    );
  }

  const cleanedName = (body.name ?? '').trim().slice(0, 48);
  if (cleanedName.length < 2) {
    return c.json({ error: 'Nama panggilan minimal 2 huruf.' }, 400);
  }

  const existing = await repository.findUser(userId);
  const isNew = !existing;
  const user = existing
    ? cleanedName && cleanedName !== existing.name
      ? await repository.updateUserName(userId, cleanedName)
      : existing
    : await repository.updateUserName(userId, cleanedName);

  const completedLessonsCount = await repository.countCompletedLessons(userId);
  const todayIso = getTodayIsoDate();

  const stats: UserStats = {
    id: user.id,
    name: user.name,
    xp: user.xp,
    streak: computeEffectiveStreak(user.streak, user.lastActiveDate, todayIso),
    hearts: user.hearts,
    maxHearts: MAX_HEARTS,
    lastActiveDate: user.lastActiveDate,
  };

  return c.json({ stats, isNew, completedLessonsCount });
});

userRoutes.post('/user/profile', async (c) => {
  const userId = resolveUserId(c);
  const body: { name?: string } = await c.req
    .json<{ name?: string }>()
    .catch(() => ({}));

  const cleanedName = (body.name ?? '').trim().slice(0, 48);
  if (!cleanedName) {
    return c.json({ error: 'Nama wajib diisi' }, 400);
  }

  const updated = await repository.updateUserName(userId, cleanedName);
  const todayIso = getTodayIsoDate();

  const stats: UserStats = {
    id: updated.id,
    name: updated.name,
    xp: updated.xp,
    streak: computeEffectiveStreak(updated.streak, updated.lastActiveDate, todayIso),
    hearts: updated.hearts,
    maxHearts: MAX_HEARTS,
    lastActiveDate: updated.lastActiveDate,
  };

  return c.json({ stats });
});

userRoutes.post('/user/heart/lose', async (c) => {
  const userId = resolveUserId(c);
  const user = await repository.ensureUser(userId);

  const nextHearts = Math.max(0, user.hearts - 1);
  await repository.updateUserHearts(userId, nextHearts);

  const todayIso = getTodayIsoDate();
  const stats: UserStats = {
    id: user.id,
    name: user.name,
    xp: user.xp,
    streak: computeEffectiveStreak(user.streak, user.lastActiveDate, todayIso),
    hearts: nextHearts,
    maxHearts: MAX_HEARTS,
    lastActiveDate: user.lastActiveDate,
  };

  return c.json({ stats });
});

userRoutes.post('/user/heart/refill', async (c) => {
  const userId = resolveUserId(c);
  const user = await repository.ensureUser(userId);

  await repository.updateUserHearts(userId, MAX_HEARTS);

  const todayIso = getTodayIsoDate();
  const stats: UserStats = {
    id: user.id,
    name: user.name,
    xp: user.xp,
    streak: computeEffectiveStreak(user.streak, user.lastActiveDate, todayIso),
    hearts: MAX_HEARTS,
    maxHearts: MAX_HEARTS,
    lastActiveDate: user.lastActiveDate,
  };

  return c.json({ stats });
});
