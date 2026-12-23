import type { Context } from 'hono';
import { eq } from 'drizzle-orm';
import type { Database } from '../db/client.js';
import { users } from '../db/schema.js';

export const MAX_HEARTS = 5;

export function normalizeUserId(raw: string): string | null {
  const cleaned = raw.trim().toLowerCase();
  if (!/^[a-z0-9_-]{4,48}$/.test(cleaned)) return null;
  return cleaned;
}

export function resolveUserId(c: Context): string {
  const headerId = c.req.header('x-user-id')?.trim();
  if (headerId) {
    const normalized = normalizeUserId(headerId);
    if (normalized) return normalized;
  }
  return 'demo-user';
}

export async function ensureUser(db: Database, userId: string) {
  const existing = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });
  if (existing) return existing;

  const [created] = await db
    .insert(users)
    .values({
      id: userId,
      email: `${userId}@anon.tagalindual.app`,
      name: 'Pelajar Nusantara',
      xp: 0,
      streak: 0,
      hearts: MAX_HEARTS,
    })
    .onConflictDoNothing()
    .returning();

  if (created) return created;

  const retry = await db.query.users.findFirst({
    where: eq(users.id, userId),
  });
  if (!retry) throw new Error('Gagal membuat profil pengguna.');
  return retry;
}
