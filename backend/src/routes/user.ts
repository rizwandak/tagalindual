import { Hono } from 'hono';
import { eq } from 'drizzle-orm';
import { getDb } from '../db/client';
import { users } from '../db/schema';
import { ensureUser, MAX_HEARTS, resolveUserId } from '../lib/user';
import { computeEffectiveStreak, getTodayIsoDate } from '../lib/streak';
import type { UserStats } from '../data/types';

export const userRoutes = new Hono();

userRoutes.get('/user/stats', async (c) => {
  const userId = resolveUserId(c);
  const db = getDb();
  const user = await ensureUser(db, userId);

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
  const db = getDb();
  const user = await ensureUser(db, userId);

  const nextHearts = Math.max(0, user.hearts - 1);
  await db.update(users).set({ hearts: nextHearts }).where(eq(users.id, userId));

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
  const db = getDb();
  const user = await ensureUser(db, userId);

  await db.update(users).set({ hearts: MAX_HEARTS }).where(eq(users.id, userId));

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
