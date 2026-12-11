// Cloudflare Worker: receives inquiry form submissions and forwards them to Telegram.
// Deploy: see server/README.md. Secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
// Variable: ALLOWED_ORIGINS (comma-separated site origins, e.g. https://asiprime.uz,https://www.asiprime.uz).
import { relayInquiry } from './inquiry-relay.mjs';

const MAX_BYTES = 20_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map(); // best-effort, per worker instance

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const originOk = allowed.length === 0 || allowed.includes(origin);
    const cors = {
      'Access-Control-Allow-Origin': originOk && origin ? origin : allowed[0] || '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Accept',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    };
    const reply = (status, body) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { ok: false, error: 'method_not_allowed' });
    if (!originOk) return reply(403, { ok: false, error: 'origin_not_allowed' });

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (rateLimited(ip)) return reply(429, { ok: false, error: 'too_many_requests' });

    const raw = await request.text();
    if (raw.length > MAX_BYTES) return reply(413, { ok: false, error: 'too_large' });
    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return reply(400, { ok: false, error: 'invalid_json' });
    }

    const result = await relayInquiry(body, env);
    return reply(result.status, result.body);
  },
};
