import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { curriculumRoutes } from './routes/curriculum.js';
import { lessonRoutes } from './routes/lesson.js';
import { userRoutes } from './routes/user.js';
import { ttsRoutes } from './routes/tts.js';
import { repository } from './db/repository.js';

export const app = new Hono();

app.use(
  '*',
  cors({
    origin: (origin) => {
      const raw = process.env.CORS_ORIGINS?.trim();
      if (!raw || raw === '*') return origin || '*';
      const allowed = raw
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
      if (!origin) return allowed[0] ?? '*';
      if (allowed.includes(origin) || origin.endsWith('.vercel.app')) {
        return origin;
      }
      return allowed[0] ?? '*';
    },
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'X-User-Id', 'Authorization'],
    maxAge: 86400,
  }),
);

app.get('/', (c) =>
  c.json({
    service: 'Tagalindual API',
    status: 'ok',
    endpoints: [
      'GET /api/curriculum',
      'GET /api/lesson/:lessonId',
      'GET /api/user/stats',
      'POST /api/user/login',
      'POST /api/user/profile',
      'POST /api/lesson/complete',
      'POST /api/user/heart/lose',
      'POST /api/user/heart/refill',
    ],
  }),
);

app.get('/api/health', (c) =>
  c.json({
    ok: true,
    dbMode: repository.getMode(),
    timestamp: new Date().toISOString(),
  }),
);

app.route('/api', curriculumRoutes);
app.route('/api', lessonRoutes);
app.route('/api', userRoutes);
app.route('/api', ttsRoutes);

app.onError((err, c) => {
  console.error('[Tagalindual API Error]', err);
  return c.json(
    {
      error: err.message || 'Terjadi kesalahan pada server Tagalindual.',
    },
    500,
  );
});

export default app;
