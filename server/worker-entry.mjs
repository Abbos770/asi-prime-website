// Cloudflare Workers entry (static assets + /api/inquiry). Configured in wrangler.jsonc.
// Static files in dist/ are served by the assets binding; only /api/* reaches this code.
import { onRequestPost, onRequest } from '../functions/api/inquiry.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/inquiry') {
      return request.method === 'POST' ? onRequestPost({ request, env }) : onRequest();
    }
    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ ok: false, error: 'not_found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
