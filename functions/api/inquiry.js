// Cloudflare Pages Function: POST /api/inquiry → Telegram.
// Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID as secrets in the Pages project
// (Settings → Variables and Secrets), then redeploy. Same origin as the site, so no CORS is needed.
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

const reply = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

export async function onRequestPost({ request, env }) {
  // Reject cross-site posts: browsers always send Origin on POST from a page.
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return reply(403, { ok: false, error: 'origin_not_allowed' });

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
}

export function onRequest() {
  return reply(405, { ok: false, error: 'method_not_allowed' });
}
