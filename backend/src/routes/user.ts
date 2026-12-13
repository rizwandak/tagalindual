import { Hono } from 'hono';
import { repository } from '../db/repository';
import { MAX_HEARTS, resolveUserId } from '../lib/user';
import { computeEffectiveStreak, getTodayIsoDate } from '../lib/streak';
import type { UserStats } from '../data/types';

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
