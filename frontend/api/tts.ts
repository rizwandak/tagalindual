import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

export default async function handler(
  req: { query?: Record<string, string | string[] | undefined> },
  res: {
    status: (code: number) => { send: (body: unknown) => void };
    setHeader: (name: string, value: string) => void;
    send: (body: Buffer) => void;
  },
) {
  const rawText = Array.isArray(req.query?.text) ? req.query?.text[0] : req.query?.text;
  const text = (rawText || '').trim().slice(0, 260);
  const slowParam = Array.isArray(req.query?.slow) ? req.query?.slow[0] : req.query?.slow;
  const voiceParam = Array.isArray(req.query?.voice) ? req.query?.voice[0] : req.query?.voice;

  if (!text) {
    res.status(400).send({ error: 'Missing text parameter' });
    return;
  }

  const slow = slowParam === '1';
  const voice = voiceParam === 'male' ? 'fil-PH-AngeloNeural' : 'fil-PH-BlessicaNeural';

  try {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(text, {
      rate: slow ? '-38%' : '-4%',
    });
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const mp3 = Buffer.concat(chunks);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.send(mp3);
  } catch {
    res.status(502).send({ error: 'Neural TTS failed' });
  }
}
