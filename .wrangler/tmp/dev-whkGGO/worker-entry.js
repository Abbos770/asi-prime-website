var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// server/inquiry-relay.mjs
var TYPE_LABELS = {
  quote: "Tijorat taklifi (savat)",
  distribution: "Distribyutorlik",
  wholesale: "Ulgurji savdo",
  retail: "Chakana savdo",
  supermarket: "Supermarketlar",
  importExport: "Import / eksport",
  other: "Boshqa"
};
var LANG_LABELS = { uz: "O'zbekcha", ru: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", en: "English" };
var LIMITS = { name: 120, phone: 40, email: 160, company: 160, message: 2500 };
var TELEGRAM_MAX = 4096;
var str = /* @__PURE__ */ __name((v, max) => typeof v === "string" ? v.trim().slice(0, max) : "", "str");
var esc = /* @__PURE__ */ __name((s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), "esc");
function parseInquiry(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "invalid_body" };
  if (str(body.website, 200)) return { ok: false, error: "spam", silent: true };
  const data = {
    name: str(body.name, LIMITS.name),
    phone: str(body.phone, LIMITS.phone),
    email: str(body.email, LIMITS.email),
    company: str(body.company, LIMITS.company),
    type: Object.hasOwn(TYPE_LABELS, body.type) ? body.type : "other",
    message: str(body.message, LIMITS.message),
    language: Object.hasOwn(LANG_LABELS, body.language) ? body.language : "",
    page: str(body.page, 300),
    cart: Array.isArray(body.cart) ? body.cart.slice(0, 30).map((l) => ({
      name: str(l?.name, 120),
      flavor: str(l?.flavor, 80),
      weight: str(l?.weight, 30),
      qty: Number.isInteger(l?.qty) && l.qty > 0 && l.qty <= 999 ? l.qty : 0
    })).filter((l) => l.name && l.qty) : []
  };
  if (data.name.length < 2) return { ok: false, error: "name" };
  if ((data.phone.match(/\d/g) || []).length < 7) return { ok: false, error: "phone" };
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { ok: false, error: "email" };
  return { ok: true, data };
}
__name(parseInquiry, "parseInquiry");
function formatInquiry(d, now = /* @__PURE__ */ new Date()) {
  const when = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Asia/Tashkent",
    dateStyle: "short",
    timeStyle: "short"
  }).format(now);
  const lines = [
    `<b>\u{1F4E9} Yangi so'rov \u2014 A.S.I PRIME sayti</b>`,
    "",
    `<b>Turi:</b> ${esc(TYPE_LABELS[d.type])}`,
    `<b>Ism:</b> ${esc(d.name)}`,
    `<b>Telefon:</b> ${esc(d.phone)}`
  ];
  if (d.email) lines.push(`<b>Email:</b> ${esc(d.email)}`);
  if (d.company) lines.push(`<b>Kompaniya:</b> ${esc(d.company)}`);
  if (d.cart.length) {
    lines.push("", `<b>Savatdagi mahsulotlar:</b>`);
    for (const l of d.cart) {
      const meta = [l.flavor, l.weight].filter(Boolean).join(", ");
      lines.push(`\u2022 ${esc(l.name)}${meta ? ` (${esc(meta)})` : ""} \u2014 <b>${l.qty}</b> dona`);
    }
  }
  const footer = ["", "", `<i>${esc(when)} (Toshkent)${d.language ? ` \xB7 ${esc(LANG_LABELS[d.language])}` : ""}</i>`];
  const head = lines.join("\n");
  let msg = d.message ? `

<b>Xabar:</b>
${esc(d.message)}` : "";
  const room = TELEGRAM_MAX - head.length - footer.join("\n").length - 10;
  if (msg.length > room) msg = msg.slice(0, Math.max(0, room)).replace(/&[a-z]*$/i, "") + "\u2026";
  return head + msg + footer.join("\n");
}
__name(formatInquiry, "formatInquiry");
async function relayInquiry(body, env, fetchImpl = fetch) {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return { status: 503, body: { ok: false, error: "not_configured" } };
  const parsed = parseInquiry(body);
  if (!parsed.ok) {
    if (parsed.silent) return { status: 200, body: { ok: true } };
    return { status: 422, body: { ok: false, error: parsed.error } };
  }
  const ids = chatId.split(",").map((s) => s.trim()).filter(Boolean);
  const text = formatInquiry(parsed.data);
  let delivered = 0;
  for (const id of ids) {
    try {
      const res = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: id, text, parse_mode: "HTML", disable_web_page_preview: true })
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) delivered++;
      else console.error("Telegram sendMessage failed", id, res.status, json.description);
    } catch (err) {
      console.error("Telegram request error", id, err);
    }
  }
  return delivered > 0 ? { status: 200, body: { ok: true } } : { status: 502, body: { ok: false, error: "telegram_failed" } };
}
__name(relayInquiry, "relayInquiry");

// functions/api/inquiry.js
var MAX_BYTES = 2e4;
var WINDOW_MS = 10 * 6e4;
var MAX_PER_WINDOW = 5;
var hits = /* @__PURE__ */ new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5e3) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}
__name(rateLimited, "rateLimited");
var reply = /* @__PURE__ */ __name((status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
}), "reply");
async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return reply(403, { ok: false, error: "origin_not_allowed" });
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if (rateLimited(ip)) return reply(429, { ok: false, error: "too_many_requests" });
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return reply(413, { ok: false, error: "too_large" });
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { ok: false, error: "invalid_json" });
  }
  const result = await relayInquiry(body, env);
  return reply(result.status, result.body);
}
__name(onRequestPost, "onRequestPost");
function onRequest() {
  return reply(405, { ok: false, error: "method_not_allowed" });
}
__name(onRequest, "onRequest");

// server/worker-entry.mjs
var worker_entry_default = {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/api/inquiry") {
      return request.method === "POST" ? onRequestPost({ request, env }) : onRequest();
    }
    if (pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ ok: false, error: "not_found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" }
      });
    }
    return env.ASSETS.fetch(request);
  }
};

// ../../AppData/Local/npm-cache/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../AppData/Local/npm-cache/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-Ht3ZGB/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_entry_default;

// ../../AppData/Local/npm-cache/_npx/c943b712072b77c4/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-Ht3ZGB/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker-entry.js.map
