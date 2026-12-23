import 'dotenv/config';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema.js';
import { CURRICULUM_UNITS } from '../data/curriculum.js';

async function seed() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('❌ DATABASE_URL belum diatur di backend/.env');
    process.exit(1);
  }

  console.log('🌱 Menghubungkan ke PostgreSQL & melakukan seed kurikulum Tagalindual...');
  const sql = postgres(url, { prepare: false, max: 1 });
  const db = drizzle(sql, { schema });

  for (const unit of CURRICULUM_UNITS) {
    await db
      .insert(schema.units)
      .values({
        id: unit.id,
        order: unit.order,
        badge: unit.badge,
        title: unit.title,
        description: unit.description,
        accent: unit.accent,
        guidebook: unit.guidebook,
      })
      .onConflictDoUpdate({
        target: schema.units.id,
        set: {
          order: unit.order,
          badge: unit.badge,
          title: unit.title,
          description: unit.description,
          accent: unit.accent,
          guidebook: unit.guidebook,
        },
      });

    for (const lesson of unit.lessons) {
      await db
        .insert(schema.lessons)
        .values({
          id: lesson.id,
          unitId: unit.id,
          order: lesson.order,
          title: lesson.title,
          subtitle: lesson.subtitle,
          xpReward: lesson.xpReward,
        })
        .onConflictDoUpdate({
          target: schema.lessons.id,
          set: {
            unitId: unit.id,
            order: lesson.order,
            title: lesson.title,
            subtitle: lesson.subtitle,
            xpReward: lesson.xpReward,
          },
        });

      for (const q of lesson.questions) {
        await db
          .insert(schema.questions)
          .values({
            id: q.id,
            lessonId: lesson.id,
            order: q.order,
            type: q.type,
            payload: q.payload,
          })
          .onConflictDoUpdate({
            target: schema.questions.id,
            set: {
              lessonId: lesson.id,
              order: q.order,
              type: q.type,
              payload: q.payload,
            },
          });
      }
    }
  }

  // Buat default demo user
  await db
    .insert(schema.users)
    .values({
      id: 'demo-user',
      email: 'demo@tagalindual.app',
      name: 'Pelajar Nusantara',
      xp: 0,
      streak: 0,
      hearts: 5,
    })
    .onConflictDoNothing();

  console.log(
    `✅ Seed selesai! ${CURRICULUM_UNITS.length} unit & ${CURRICULUM_UNITS.reduce((acc, u) => acc + u.lessons.length, 0)} lesson berhasil disimpan.`,
  );
  await sql.end();
}

seed().catch((err) => {
  console.error('❌ Gagal melakukan seed:', err);
  process.exit(1);
});
