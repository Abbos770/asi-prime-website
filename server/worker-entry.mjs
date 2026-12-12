// Cloudflare Workers entry (static assets + /api/inquiry). Configured in wrangler.jsonc.
// Static files in dist/ are served by the assets binding; only /api/* reaches this code.
import { onRequestPost, onRequestOptions, onRequest } from '../functions/api/inquiry.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/inquiry') {
      if (request.method === 'POST') return onRequestPost({ request, env });
      if (request.method === 'OPTIONS') return onRequestOptions({ request, env });
      return onRequest();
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
