// Shared logic that turns a website inquiry into a Telegram message.
// Used by the Cloudflare Pages Function (functions/api/inquiry.js) in production and by the
// Vite dev/preview server (vite.config.ts) locally. The bot token is only ever
// read on the server side: it must never be put in a VITE_* variable.

const TYPE_LABELS = {
  quote: 'Tijorat taklifi (savat)',
  distribution: 'Distribyutorlik',
  wholesale: 'Ulgurji savdo',
  retail: 'Chakana savdo',
  supermarket: 'Supermarketlar',
  importExport: 'Import / eksport',
  other: 'Boshqa',
};
const LANG_LABELS = { uz: "O'zbekcha", ru: 'Русский', en: 'English' };

const LIMITS = { name: 120, phone: 40, email: 160, company: 160, message: 2500 };
const TELEGRAM_MAX = 4096;

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Validates the JSON body sent by the inquiry form. Returns { ok, data } or { ok:false, error }. */
export function parseInquiry(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'invalid_body' };
  if (str(body.website, 200)) return { ok: false, error: 'spam', silent: true }; // honeypot

  const data = {
    name: str(body.name, LIMITS.name),
    phone: str(body.phone, LIMITS.phone),
    email: str(body.email, LIMITS.email),
    company: str(body.company, LIMITS.company),
    type: Object.hasOwn(TYPE_LABELS, body.type) ? body.type : 'other',
    message: str(body.message, LIMITS.message),
    language: Object.hasOwn(LANG_LABELS, body.language) ? body.language : '',
    page: str(body.page, 300),
    cart: Array.isArray(body.cart)
      ? body.cart.slice(0, 30).map((l) => ({
          name: str(l?.name, 120),
          flavor: str(l?.flavor, 80),
          weight: str(l?.weight, 30),
          qty: Number.isInteger(l?.qty) && l.qty > 0 && l.qty <= 999 ? l.qty : 0,
        })).filter((l) => l.name && l.qty)
      : [],
  };

  if (data.name.length < 2) return { ok: false, error: 'name' };
  if ((data.phone.match(/\d/g) || []).length < 7) return { ok: false, error: 'phone' };
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { ok: false, error: 'email' };
  return { ok: true, data };
}

/** Builds the Telegram HTML message. */
export function formatInquiry(d, now = new Date()) {
  const when = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short',
  }).format(now);
  const lines = [
    `<b>📩 Yangi so'rov — A.S.I PRIME sayti</b>`,
    '',
    `<b>Turi:</b> ${esc(TYPE_LABELS[d.type])}`,
    `<b>Ism:</b> ${esc(d.name)}`,
    `<b>Telefon:</b> ${esc(d.phone)}`,
  ];
  if (d.email) lines.push(`<b>Email:</b> ${esc(d.email)}`);
  if (d.company) lines.push(`<b>Kompaniya:</b> ${esc(d.company)}`);
  if (d.cart.length) {
    lines.push('', `<b>Savatdagi mahsulotlar:</b>`);
    for (const l of d.cart) {
      const meta = [l.flavor, l.weight].filter(Boolean).join(', ');
      lines.push(`• ${esc(l.name)}${meta ? ` (${esc(meta)})` : ''} — <b>${l.qty}</b> dona`);
    }
  }
  const footer = ['', '', `<i>${esc(when)} (Toshkent)${d.language ? ` · ${esc(LANG_LABELS[d.language])}` : ''}</i>`];

  const head = lines.join('\n');
  let msg = d.message ? `\n\n<b>Xabar:</b>\n${esc(d.message)}` : '';
  const room = TELEGRAM_MAX - head.length - footer.join('\n').length - 10;
  if (msg.length > room) msg = msg.slice(0, Math.max(0, room)).replace(/&[a-z]*$/i, '') + '…';
  return head + msg + footer.join('\n');
}

/**
 * Validates, formats and sends an inquiry. Returns { status, body } for the HTTP response.
 * env: { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID }
 */
export async function relayInquiry(body, env, fetchImpl = fetch) {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return { status: 503, body: { ok: false, error: 'not_configured' } };

  const parsed = parseInquiry(body);
  if (!parsed.ok) {
    // Pretend success to bots so they don't retry; real users never fill the hidden field.
    if (parsed.silent) return { status: 200, body: { ok: true } };
    return { status: 422, body: { ok: false, error: parsed.error } };
  }

  const ids = chatId.split(',').map((s) => s.trim()).filter(Boolean);
  const text = formatInquiry(parsed.data);
  let delivered = 0;
  for (const id of ids) {
    try {
      const res = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: id, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) delivered++;
      else console.error('Telegram sendMessage failed', id, res.status, json.description);
    } catch (err) {
      console.error('Telegram request error', id, err);
    }
  }
  return delivered > 0
    ? { status: 200, body: { ok: true } }
    : { status: 502, body: { ok: false, error: 'telegram_failed' } };
}
