import fs from 'node:fs';
import path from 'node:path';
import { CURRICULUM_UNITS } from '../data/curriculum.js';

function esc(str: string): string {
  return `'${str.replace(/'/g, "''")}'`;
}

function escJson(val: unknown): string {
  return `${esc(JSON.stringify(val))}::jsonb`;
}

const lines: string[] = [];

lines.push(`-- ============================================================================`);
lines.push(`-- TAGALINDUAL — SUPABASE SQL EDITOR SETUP & FULL 12-UNIT SEED`);
lines.push(`-- Cara pakai:`);
lines.push(`--   1. Buka Supabase Dashboard -> SQL Editor -> New Query`);
lines.push(`--   2. Copy-paste SELURUH isi file ini lalu klik tombol "Run"`);
lines.push(`--   3. Selesai! Tabel, Policy RLS, dan 12 Unit (43 Lesson + 300+ Soal) siap!`);
lines.push(`-- ============================================================================`);
lines.push(``);
lines.push(`BEGIN;`);
lines.push(``);
lines.push(`-- 1. Buat 5 Tabel Utama Tagalindual`);
lines.push(`CREATE TABLE IF NOT EXISTS public.users (`);
lines.push(`  id text PRIMARY KEY,`);
lines.push(`  email text NOT NULL UNIQUE,`);
lines.push(`  name text NOT NULL DEFAULT 'Pelajar Tagalindual',`);
lines.push(`  xp integer NOT NULL DEFAULT 0,`);
lines.push(`  streak integer NOT NULL DEFAULT 0,`);
lines.push(`  last_active_date date,`);
lines.push(`  hearts integer NOT NULL DEFAULT 5,`);
lines.push(`  created_at timestamptz NOT NULL DEFAULT now()`);
lines.push(`);`);
lines.push(``);
lines.push(`CREATE TABLE IF NOT EXISTS public.units (`);
lines.push(`  id text PRIMARY KEY,`);
lines.push(`  "order" integer NOT NULL,`);
lines.push(`  badge text NOT NULL,`);
lines.push(`  title text NOT NULL,`);
lines.push(`  description text NOT NULL,`);
lines.push(`  accent text NOT NULL DEFAULT 'blue',`);
lines.push(`  guidebook jsonb NOT NULL`);
lines.push(`);`);
lines.push(``);
lines.push(`CREATE TABLE IF NOT EXISTS public.lessons (`);
lines.push(`  id text PRIMARY KEY,`);
lines.push(`  unit_id text NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,`);
lines.push(`  "order" integer NOT NULL,`);
lines.push(`  title text NOT NULL,`);
lines.push(`  subtitle text NOT NULL DEFAULT '',`);
lines.push(`  xp_reward integer NOT NULL DEFAULT 20`);
lines.push(`);`);
lines.push(``);
lines.push(`CREATE TABLE IF NOT EXISTS public.questions (`);
lines.push(`  id text PRIMARY KEY,`);
lines.push(`  lesson_id text NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,`);
lines.push(`  "order" integer NOT NULL,`);
lines.push(`  type text NOT NULL,`);
lines.push(`  payload jsonb NOT NULL`);
lines.push(`);`);
lines.push(``);
lines.push(`CREATE TABLE IF NOT EXISTS public.user_progress (`);
lines.push(`  user_id text NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,`);
lines.push(`  lesson_id text NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,`);
lines.push(`  best_score integer NOT NULL DEFAULT 100,`);
lines.push(`  completed_at timestamptz NOT NULL DEFAULT now(),`);
lines.push(`  PRIMARY KEY (user_id, lesson_id)`);
lines.push(`);`);
lines.push(``);
lines.push(`-- Index untuk performa query cepat`);
lines.push(`CREATE INDEX IF NOT EXISTS idx_lessons_unit_order ON public.lessons(unit_id, "order");`);
lines.push(`CREATE INDEX IF NOT EXISTS idx_questions_lesson_order ON public.questions(lesson_id, "order");`);
lines.push(`CREATE INDEX IF NOT EXISTS idx_user_progress_user ON public.user_progress(user_id);`);
lines.push(``);
lines.push(`-- 2. Aktifkan Row Level Security (RLS) & Policy untuk Backend Hono (Publishable/Anon Key)`);
lines.push(`ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;`);
lines.push(`ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;`);
lines.push(`ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;`);
lines.push(`ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;`);
lines.push(`ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;`);
lines.push(``);
lines.push(`-- Kurikulum bersifat publik untuk dibaca (read-only bagi anon/publishable key)`);
lines.push(`DROP POLICY IF EXISTS "Public read units" ON public.units;`);
lines.push(`CREATE POLICY "Public read units" ON public.units FOR SELECT USING (true);`);
lines.push(``);
lines.push(`DROP POLICY IF EXISTS "Public read lessons" ON public.lessons;`);
lines.push(`CREATE POLICY "Public read lessons" ON public.lessons FOR SELECT USING (true);`);
lines.push(``);
lines.push(`DROP POLICY IF EXISTS "Public read questions" ON public.questions;`);
lines.push(`CREATE POLICY "Public read questions" ON public.questions FOR SELECT USING (true);`);
lines.push(``);
lines.push(`-- Profil & progres pelajar anonim (X-User-Id) diakses melalui API Backend Hono`);
lines.push(`DROP POLICY IF EXISTS "Allow backend anon users access" ON public.users;`);
lines.push(`CREATE POLICY "Allow backend anon users access" ON public.users FOR ALL USING (true) WITH CHECK (true);`);
lines.push(``);
lines.push(`DROP POLICY IF EXISTS "Allow backend anon progress access" ON public.user_progress;`);
lines.push(`CREATE POLICY "Allow backend anon progress access" ON public.user_progress FOR ALL USING (true) WITH CHECK (true);`);
lines.push(``);
lines.push(`GRANT SELECT ON public.units, public.lessons, public.questions TO anon, authenticated;`);
lines.push(`GRANT SELECT, INSERT, UPDATE ON public.users, public.user_progress TO anon, authenticated;`);
lines.push(``);
lines.push(`-- 3. Seed Default Demo User`);
lines.push(
  `INSERT INTO public.users (id, email, name, xp, streak, hearts) VALUES ('demo-user', 'demo@tagalindual.app', 'Pelajar Nusantara', 0, 0, 5) ON CONFLICT (id) DO NOTHING;`,
);
lines.push(``);

let totalLessons = 0;
let totalQuestions = 0;

lines.push(`-- 4. Seed 12 Unit Kurikulum Tagalindual (Upsert Aman)`);
for (const u of CURRICULUM_UNITS) {
  lines.push(
    `INSERT INTO public.units (id, "order", badge, title, description, accent, guidebook) VALUES (${esc(u.id)}, ${u.order}, ${esc(u.badge)}, ${esc(u.title)}, ${esc(u.description)}, ${esc(u.accent)}, ${escJson(u.guidebook)}) ON CONFLICT (id) DO UPDATE SET "order" = EXCLUDED."order", badge = EXCLUDED.badge, title = EXCLUDED.title, description = EXCLUDED.description, accent = EXCLUDED.accent, guidebook = EXCLUDED.guidebook;`,
  );

  for (const l of u.lessons) {
    totalLessons += 1;
    lines.push(
      `INSERT INTO public.lessons (id, unit_id, "order", title, subtitle, xp_reward) VALUES (${esc(l.id)}, ${esc(u.id)}, ${l.order}, ${esc(l.title)}, ${esc(l.subtitle)}, ${l.xpReward}) ON CONFLICT (id) DO UPDATE SET unit_id = EXCLUDED.unit_id, "order" = EXCLUDED."order", title = EXCLUDED.title, subtitle = EXCLUDED.subtitle, xp_reward = EXCLUDED.xp_reward;`,
    );

    for (const q of l.questions) {
      totalQuestions += 1;
      lines.push(
        `INSERT INTO public.questions (id, lesson_id, "order", type, payload) VALUES (${esc(q.id)}, ${esc(l.id)}, ${q.order}, ${esc(q.type)}, ${escJson(q.payload)}) ON CONFLICT (id) DO UPDATE SET lesson_id = EXCLUDED.lesson_id, "order" = EXCLUDED."order", type = EXCLUDED.type, payload = EXCLUDED.payload;`,
      );
    }
  }
}

lines.push(``);
lines.push(`COMMIT;`);
lines.push(``);
lines.push(
  `-- Selesai! Total ter-seed: ${CURRICULUM_UNITS.length} units, ${totalLessons} lessons, ${totalQuestions} questions.`,
);

const outDir = path.resolve(import.meta.dirname, '../../supabase');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'setup_and_seed.sql');
fs.writeFileSync(outPath, lines.join('\n'), 'utf8');

console.log(
  `✅ Berhasil membuat ${outPath} (${CURRICULUM_UNITS.length} unit, ${totalLessons} lesson, ${totalQuestions} soal)!`,
);
