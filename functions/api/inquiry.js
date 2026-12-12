// POST /api/inquiry → Telegram. Runs on Cloudflare (Worker via server/worker-entry.mjs, or Pages Function).
// Secrets: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
// ALLOWED_ORIGINS (comma-separated): other sites allowed to post here, e.g. the Firebase Hosting
// domains https://<project>.web.app,https://<project>.firebaseapp.com. The Worker's own origin is always allowed.
import { relayInquiry } from '../../server/inquiry-relay.mjs';

const MAX_BYTES = 20_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map(); // best-effort, per instance

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function allowedOrigin(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin) return { ok: true, cors: null };
  const self = new URL(request.url).origin;
  const list = String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
  if (origin === self) return { ok: true, cors: null };
  if (list.includes(origin)) return { ok: true, cors: origin };
  return { ok: false, cors: null };
}

function headers(cors) {
  const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  if (cors) {
    h['Access-Control-Allow-Origin'] = cors;
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type, Accept';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

const reply = (status, body, cors) => new Response(JSON.stringify(body), { status, headers: headers(cors) });

export function onRequestOptions({ request, env }) {
  const o = allowedOrigin(request, env);
  if (!o.ok) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers: headers(o.cors) });
}

export async function onRequestPost({ request, env }) {
  const o = allowedOrigin(request, env);
  if (!o.ok) return reply(403, { ok: false, error: 'origin_not_allowed' }, null);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (rateLimited(ip)) return reply(429, { ok: false, error: 'too_many_requests' }, o.cors);

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return reply(413, { ok: false, error: 'too_large' }, o.cors);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, error: 'invalid_json' }, o.cors);
  }
  const result = await relayInquiry(body, env);
  return reply(result.status, result.body, o.cors);
}

export function onRequest() {
  return reply(405, { ok: false, error: 'method_not_allowed' }, null);
}
