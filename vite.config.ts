import { defineConfig, loadEnv, type Plugin, type Connect } from 'vite';
import react from '@vitejs/plugin-react';
// @ts-expect-error plain JS module shared with the Cloudflare Pages Function
import { relayInquiry } from './server/inquiry-relay.mjs';

/**
 * Serves POST /api/inquiry in `npm run dev` and `npm run preview`, forwarding to Telegram with
 * TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID from .env.local. These variables have no VITE_ prefix,
 * so they never reach the browser bundle.
 */
function inquiryRelay(env: Record<string, string>): Plugin {
  const handler: Connect.NextHandleFunction = (req, res, next) => {
    if (req.url?.split('?')[0] !== '/api/inquiry') return next();
    const send = (status: number, body: unknown) => {
      res.statusCode = status;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(body));
    };
    if (req.method !== 'POST') return send(405, { ok: false, error: 'method_not_allowed' });
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 20_000) req.destroy();
    });
    req.on('end', async () => {
      try {
        const result = await relayInquiry(JSON.parse(raw), env);
        send(result.status, result.body);
      } catch {
        send(400, { ok: false, error: 'invalid_json' });
      }
    });
  };
  return {
    name: 'asi-inquiry-relay',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), inquiryRelay(env)],
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      chunkSizeWarningLimit: 600,
    },
  };
});
