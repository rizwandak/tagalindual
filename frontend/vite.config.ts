import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

/**
 * Plugin Vite lokal agar selama `npm run dev` (meskipun tanpa backend terpisah),
 * `/api/tts` langsung menghasilkan suara penutur asli Filipina `fil-PH-BlessicaNeural`!
 */
function filipinoNeuralTtsDevPlugin(): Plugin {
  const cache = new Map<string, Buffer>();

  return {
    name: 'tagalindual-filipino-neural-tts',
    configureServer(server) {
      server.middlewares.use('/api/tts', async (req, res) => {
        try {
          const url = new URL(req.url || '', 'http://localhost');
          const text = (url.searchParams.get('text') || '').trim().slice(0, 260);
          const slow =
            url.searchParams.get('slow') === '1' || url.searchParams.get('rate') === 'slow';
          const voice =
            url.searchParams.get('voice') === 'male'
              ? 'fil-PH-AngeloNeural'
              : 'fil-PH-BlessicaNeural';

          if (!text) {
            res.statusCode = 400;
            res.end('Missing text');
            return;
          }

          const key = `${voice}:${slow ? 'slow' : 'norm'}:${text}`;
          let buf = cache.get(key);

          if (!buf) {
            const tts = new MsEdgeTTS();
            await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
            const { audioStream } = tts.toStream(text, {
              rate: slow ? '-38%' : '-4%',
            });
            const chunks: Buffer[] = [];
            for await (const chunk of audioStream) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
            }
            buf = Buffer.concat(chunks);
            if (buf.length > 0) cache.set(key, buf);
          }

          res.statusCode = 200;
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.end(buf);
        } catch (err) {
          console.error('[Vite Neural TTS Error]', err);
          res.statusCode = 502;
          res.end('TTS unavailable');
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), filipinoNeuralTtsDevPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
});
