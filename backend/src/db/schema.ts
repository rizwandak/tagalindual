import {
  pgTable,
  text,
  integer,
  date,
  timestamp,
  jsonb,
  primaryKey,
} from 'drizzle-orm/pg-core';
import type { QuestionPayload, QuestionType, UnitGuidebook } from '../data/types.js';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull().default('Pelajar Tagalindual'),
  xp: integer('xp').notNull().default(0),
  streak: integer('streak').notNull().default(0),
  lastActiveDate: date('last_active_date'),
  hearts: integer('hearts').notNull().default(5),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const units = pgTable('units', {
  id: text('id').primaryKey(),
  order: integer('order').notNull(),
  badge: text('badge').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  accent: text('accent').$type<'blue' | 'red' | 'gold' | 'emerald'>().notNull().default('blue'),
  guidebook: jsonb('guidebook').$type<UnitGuidebook>().notNull(),
});

export const lessons = pgTable('lessons', {
  id: text('id').primaryKey(),
  unitId: text('unit_id')
    .notNull()
    .references(() => units.id, { onDelete: 'cascade' }),
  order: integer('order').notNull(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull().default(''),
  xpReward: integer('xp_reward').notNull().default(20),
});

export const questions = pgTable('questions', {
  id: text('id').primaryKey(),
  lessonId: text('lesson_id')
    .notNull()
    .references(() => lessons.id, { onDelete: 'cascade' }),
  order: integer('order').notNull(),
  type: text('type').$type<QuestionType>().notNull(),
  payload: jsonb('payload').$type<QuestionPayload>().notNull(),
});

export const userProgress = pgTable(
  'user_progress',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: text('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    bestScore: integer('best_score').notNull().default(100),
    completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.lessonId] })],
);
