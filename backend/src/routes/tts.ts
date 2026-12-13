import { Hono } from 'hono';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

export const ttsRoutes = new Hono();

const audioCache = new Map<string, Uint8Array>();
const MAX_CACHE_ITEMS = 250;

const VOICES = {
  female: 'fil-PH-BlessicaNeural',
  male: 'fil-PH-AngeloNeural',
} as const;

export async function synthesizeFilipinoNeuralMp3(
  rawText: string,
  slow = false,
  voiceKey: 'female' | 'male' = 'female',
): Promise<Uint8Array> {
  const cleaned = rawText.trim().slice(0, 260);
  const cacheKey = `${voiceKey}:${slow ? 'slow' : 'norm'}:${cleaned}`;
  const hit = audioCache.get(cacheKey);
  if (hit) return hit;

  const tts = new MsEdgeTTS();
  await tts.setMetadata(
    VOICES[voiceKey] ?? VOICES.female,
    OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
  );

  const { audioStream } = tts.toStream(cleaned, {
    rate: slow ? '-38%' : '-4%',
  });

  const chunks: Buffer[] = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  const bytes = new Uint8Array(Buffer.concat(chunks));
  if (bytes.byteLength > 0) {
    if (audioCache.size >= MAX_CACHE_ITEMS) {
      const oldest = audioCache.keys().next().value;
      if (oldest) audioCache.delete(oldest);
    }
    audioCache.set(cacheKey, bytes);
  }
  return bytes;
}

ttsRoutes.get('/tts', async (c) => {
  const text = c.req.query('text')?.trim() ?? '';
  const slow = c.req.query('slow') === '1' || c.req.query('rate') === 'slow';
  const voice = c.req.query('voice') === 'male' ? 'male' : 'female';

  if (!text) {
    return c.json({ error: 'Parameter text wajib diisi' }, 400);
  }

  try {
    const mp3 = await synthesizeFilipinoNeuralMp3(text, slow, voice);
    const ab = mp3.buffer.slice(mp3.byteOffset, mp3.byteOffset + mp3.byteLength) as ArrayBuffer;
    return new Response(ab, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=604800, immutable',
      },
    });
  } catch (err) {
    console.error('[TTS Neural Error]', err);
    return c.json({ error: 'Gagal membuat suara neural Tagalog' }, 502);
  }
});
