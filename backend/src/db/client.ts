import 'dotenv/config';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema.js';

export type Database = ReturnType<typeof drizzle<typeof schema>>;

let cachedDb: Database | null = null;

export function getDb(): Database {
  if (cachedDb) return cachedDb;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      'DATABASE_URL belum diatur. Isi DATABASE_URL di backend/.env atau environment variables Vercel.',
    );
  }

  // `prepare: false` aman untuk Supabase Transaction Pooler (PgBouncer port 6543) & Neon Serverless
  const client = postgres(url, {
    prepare: false,
    max: 5,
    idle_timeout: 20,
    connect_timeout: 15,
  });

  cachedDb = drizzle(client, { schema });
  return cachedDb;
}
