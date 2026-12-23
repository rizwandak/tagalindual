import { asc, and, eq } from 'drizzle-orm';
import { getDb } from './client.js';
import { getSupabaseClient, hasDatabaseUrl } from './supabase.js';
import { lessons, questions, units, userProgress, users } from './schema.js';
import { MAX_HEARTS } from '../lib/user.js';
import type { QuestionPayload, QuestionType, UnitGuidebook } from '../data/types.js';

export interface DbUserRow {
  id: string;
  email: string;
  name: string;
  xp: number;
  streak: number;
  lastActiveDate: string | null;
  hearts: number;
}

export interface DbUnitRow {
  id: string;
  order: number;
  badge: string;
  title: string;
  description: string;
  accent: 'blue' | 'red' | 'gold' | 'emerald';
  guidebook: UnitGuidebook;
}

export interface DbLessonRow {
  id: string;
  unitId: string;
  order: number;
  title: string;
  subtitle: string;
  xpReward: number;
}

export interface DbQuestionRow {
  id: string;
  lessonId: string;
  order: number;
  type: QuestionType;
  payload: QuestionPayload;
}

export interface DbProgressRow {
  userId: string;
  lessonId: string;
  bestScore: number;
}

function getActiveMode(): 'drizzle' | 'supabase' {
  if (hasDatabaseUrl()) return 'drizzle';
  if (getSupabaseClient()) return 'supabase';
  throw new Error(
    'Database belum dikonfigurasi! Isi SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY (atau DATABASE_URL) di backend/.env atau Environment Variables Vercel.',
  );
}

export const repository = {
  getMode(): 'drizzle' | 'supabase' | 'unconfigured' {
    if (hasDatabaseUrl()) return 'drizzle';
    if (getSupabaseClient()) return 'supabase';
    return 'unconfigured';
  },

  async findUser(userId: string): Promise<DbUserRow | null> {
    const mode = getActiveMode();

    if (mode === 'drizzle') {
      const db = getDb();
      const existing = await db.query.users.findFirst({ where: eq(users.id, userId) });
      return existing ?? null;
    }

    const sb = getSupabaseClient()!;
    const { data: found, error } = await sb
      .from('users')
      .select('id, email, name, xp, streak, last_active_date, hearts')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw new Error(`Supabase users select: ${error.message}`);
    if (!found) return null;

    return {
      id: found.id as string,
      email: found.email as string,
      name: found.name as string,
      xp: Number(found.xp ?? 0),
      streak: Number(found.streak ?? 0),
      lastActiveDate: (found.last_active_date as string | null) ?? null,
      hearts: Number(found.hearts ?? MAX_HEARTS),
    };
  },

  async countCompletedLessons(userId: string): Promise<number> {
    const mode = getActiveMode();

    if (mode === 'drizzle') {
      const db = getDb();
      const rows = await db
        .select({ lessonId: userProgress.lessonId })
        .from(userProgress)
        .where(eq(userProgress.userId, userId));
      return rows.length;
    }

    const sb = getSupabaseClient()!;
    const { count, error } = await sb
      .from('user_progress')
      .select('lesson_id', { count: 'exact', head: true })
      .eq('user_id', userId);

    if (error) throw new Error(`Supabase progress count: ${error.message}`);
    return count ?? 0;
  },

  async ensureUser(userId: string): Promise<DbUserRow> {
    const mode = getActiveMode();

    if (mode === 'drizzle') {
      const db = getDb();
      const existing = await db.query.users.findFirst({ where: eq(users.id, userId) });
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
      const retry = await db.query.users.findFirst({ where: eq(users.id, userId) });
      if (!retry) throw new Error('Gagal membuat user di PostgreSQL.');
      return retry;
    }

    const sb = getSupabaseClient()!;
    const { data: found, error: selErr } = await sb
      .from('users')
      .select('id, email, name, xp, streak, last_active_date, hearts')
      .eq('id', userId)
      .maybeSingle();

    if (selErr) throw new Error(`Supabase users select: ${selErr.message}`);
    if (found) {
      return {
        id: found.id as string,
        email: found.email as string,
        name: found.name as string,
        xp: Number(found.xp ?? 0),
        streak: Number(found.streak ?? 0),
        lastActiveDate: (found.last_active_date as string | null) ?? null,
        hearts: Number(found.hearts ?? MAX_HEARTS),
      };
    }

    const { data: inserted, error: insErr } = await sb
      .from('users')
      .upsert(
        {
          id: userId,
          email: `${userId}@anon.tagalindual.app`,
          name: 'Pelajar Nusantara',
          xp: 0,
          streak: 0,
          hearts: MAX_HEARTS,
        },
        { onConflict: 'id' },
      )
      .select('id, email, name, xp, streak, last_active_date, hearts')
      .single();

    if (insErr || !inserted) {
      throw new Error(`Supabase users upsert: ${insErr?.message ?? 'Unknown error'}`);
    }

    return {
      id: inserted.id as string,
      email: inserted.email as string,
      name: inserted.name as string,
      xp: Number(inserted.xp ?? 0),
      streak: Number(inserted.streak ?? 0),
      lastActiveDate: (inserted.last_active_date as string | null) ?? null,
      hearts: Number(inserted.hearts ?? MAX_HEARTS),
    };
  },

  async getCurriculumData(userId: string): Promise<{
    units: DbUnitRow[];
    lessons: DbLessonRow[];
    questionLessonIds: string[];
    progress: DbProgressRow[];
  }> {
    const mode = getActiveMode();

    if (mode === 'drizzle') {
      const db = getDb();
      const [dbUnits, dbLessons, dbQuestions, progressRows] = await Promise.all([
        db.select().from(units).orderBy(asc(units.order)),
        db.select().from(lessons).orderBy(asc(lessons.order)),
        db.select({ lessonId: questions.lessonId }).from(questions),
        db.select().from(userProgress).where(eq(userProgress.userId, userId)),
      ]);
      return {
        units: dbUnits,
        lessons: dbLessons,
        questionLessonIds: dbQuestions.map((q) => q.lessonId),
        progress: progressRows.map((p) => ({
          userId: p.userId,
          lessonId: p.lessonId,
          bestScore: p.bestScore,
        })),
      };
    }

    const sb = getSupabaseClient()!;
    const [uRes, lRes, qRes, pRes] = await Promise.all([
      sb.from('units').select('*').order('order', { ascending: true }),
      sb.from('lessons').select('*').order('order', { ascending: true }),
      sb.from('questions').select('lesson_id'),
      sb.from('user_progress').select('user_id, lesson_id, best_score').eq('user_id', userId),
    ]);

    if (uRes.error) throw new Error(`Supabase units: ${uRes.error.message}`);
    if (lRes.error) throw new Error(`Supabase lessons: ${lRes.error.message}`);
    if (qRes.error) throw new Error(`Supabase questions: ${qRes.error.message}`);
    if (pRes.error) throw new Error(`Supabase user_progress: ${pRes.error.message}`);

    return {
      units: (uRes.data ?? []).map((u) => ({
        id: u.id as string,
        order: Number(u.order),
        badge: u.badge as string,
        title: u.title as string,
        description: u.description as string,
        accent: (u.accent as DbUnitRow['accent']) ?? 'blue',
        guidebook: u.guidebook as UnitGuidebook,
      })),
      lessons: (lRes.data ?? []).map((l) => ({
        id: l.id as string,
        unitId: l.unit_id as string,
        order: Number(l.order),
        title: l.title as string,
        subtitle: (l.subtitle as string) ?? '',
        xpReward: Number(l.xp_reward ?? 20),
      })),
      questionLessonIds: (qRes.data ?? []).map((q) => q.lesson_id as string),
      progress: (pRes.data ?? []).map((p) => ({
        userId: p.user_id as string,
        lessonId: p.lesson_id as string,
        bestScore: Number(p.best_score ?? 100),
      })),
    };
  },

  async getLessonWithQuestions(lessonId: string): Promise<{
    lesson: DbLessonRow;
    questions: DbQuestionRow[];
  } | null> {
    const mode = getActiveMode();

    if (mode === 'drizzle') {
      const db = getDb();
      const dbLesson = await db.query.lessons.findFirst({ where: eq(lessons.id, lessonId) });
      if (!dbLesson) return null;
      const dbQuestions = await db
        .select()
        .from(questions)
        .where(eq(questions.lessonId, lessonId))
        .orderBy(asc(questions.order));
      return { lesson: dbLesson, questions: dbQuestions };
    }

    const sb = getSupabaseClient()!;
    const { data: lRow, error: lErr } = await sb
      .from('lessons')
      .select('*')
      .eq('id', lessonId)
      .maybeSingle();

    if (lErr) throw new Error(`Supabase lesson: ${lErr.message}`);
    if (!lRow) return null;

    const { data: qRows, error: qErr } = await sb
      .from('questions')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('order', { ascending: true });

    if (qErr) throw new Error(`Supabase questions: ${qErr.message}`);

    return {
      lesson: {
        id: lRow.id as string,
        unitId: lRow.unit_id as string,
        order: Number(lRow.order),
        title: lRow.title as string,
        subtitle: (lRow.subtitle as string) ?? '',
        xpReward: Number(lRow.xp_reward ?? 20),
      },
      questions: (qRows ?? []).map((q) => ({
        id: q.id as string,
        lessonId: q.lesson_id as string,
        order: Number(q.order),
        type: q.type as QuestionType,
        payload: q.payload as QuestionPayload,
      })),
    };
  },

  async updateUserStatsAndProgress(params: {
    userId: string;
    lessonId: string;
    lessonExistsInDb: boolean;
    nextXp: number;
    nextStreak: number;
    nextLastActiveDate: string;
    score: number;
  }): Promise<number> {
    const mode = getActiveMode();

    if (mode === 'drizzle') {
      const db = getDb();
      await db
        .update(users)
        .set({
          xp: params.nextXp,
          streak: params.nextStreak,
          lastActiveDate: params.nextLastActiveDate,
        })
        .where(eq(users.id, params.userId));

      let finalBest = params.score;
      if (params.lessonExistsInDb) {
        const existingProg = await db.query.userProgress.findFirst({
          where: and(
            eq(userProgress.userId, params.userId),
            eq(userProgress.lessonId, params.lessonId),
          ),
        });
        finalBest = Math.max(existingProg?.bestScore ?? 0, params.score);

        await db
          .insert(userProgress)
          .values({
            userId: params.userId,
            lessonId: params.lessonId,
            bestScore: finalBest,
          })
          .onConflictDoUpdate({
            target: [userProgress.userId, userProgress.lessonId],
            set: {
              bestScore: finalBest,
              completedAt: new Date(),
            },
          });
      }
      return finalBest;
    }

    const sb = getSupabaseClient()!;
    const { error: uErr } = await sb
      .from('users')
      .update({
        xp: params.nextXp,
        streak: params.nextStreak,
        last_active_date: params.nextLastActiveDate,
      })
      .eq('id', params.userId);

    if (uErr) throw new Error(`Supabase update user: ${uErr.message}`);

    let finalBest = params.score;
    if (params.lessonExistsInDb) {
      const { data: existingProg } = await sb
        .from('user_progress')
        .select('best_score')
        .eq('user_id', params.userId)
        .eq('lesson_id', params.lessonId)
        .maybeSingle();

      finalBest = Math.max(Number(existingProg?.best_score ?? 0), params.score);

      const { error: pErr } = await sb.from('user_progress').upsert(
        {
          user_id: params.userId,
          lesson_id: params.lessonId,
          best_score: finalBest,
          completed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' },
      );

      if (pErr) throw new Error(`Supabase upsert progress: ${pErr.message}`);
    }

    return finalBest;
  },

  async updateUserHearts(userId: string, nextHearts: number): Promise<void> {
    const mode = getActiveMode();

    if (mode === 'drizzle') {
      const db = getDb();
      await db.update(users).set({ hearts: nextHearts }).where(eq(users.id, userId));
      return;
    }

    const sb = getSupabaseClient()!;
    const { error } = await sb.from('users').update({ hearts: nextHearts }).eq('id', userId);
    if (error) throw new Error(`Supabase update hearts: ${error.message}`);
  },

  async updateUserName(userId: string, name: string): Promise<DbUserRow> {
    const cleaned = name.trim().slice(0, 48);
    const user = await this.ensureUser(userId);
    const mode = getActiveMode();

    if (mode === 'drizzle') {
      const db = getDb();
      await db.update(users).set({ name: cleaned }).where(eq(users.id, userId));
      return { ...user, name: cleaned };
    }

    const sb = getSupabaseClient()!;
    const { error } = await sb.from('users').update({ name: cleaned }).eq('id', userId);
    if (error) throw new Error(`Supabase update name: ${error.message}`);
    return { ...user, name: cleaned };
  },
};
