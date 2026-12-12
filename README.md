# A.S.I PRIME — official website

React + TypeScript + Vite, Framer Motion animations, React Router, no backend required to run.
Uzbek (Latin) is the default language; Russian and English are included.

## Run

```
npm install
npm run dev        # development, http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build, http://localhost:4173
```

## Configuration (`.env`, see `.env.example`)

| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public origin, e.g. `https://www.example.uz`. Needed for `sitemap.xml`, canonical URLs and absolute Open Graph links. Without it the build still works but skips the sitemap. |
| `VITE_INQUIRY_ENDPOINT` | Where the form posts (JSON). Default `/api/inquiry` on the same site; `off` disables online sending. If the endpoint is absent or has no Telegram credentials, the form honestly tells the visitor that online sending is not connected and offers to copy the text or call. |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Server-side only (never `VITE_`). Bot that receives inquiries; several chat IDs may be comma-separated. |
| `VITE_INSTAGRAM_URL` | Official Instagram profile. The Instagram link (footer + contacts) is hidden until it is set. |

Rebuild after changing any value. Phone number lives in `src/config/site.ts` (+998 94 601 70 70, confirmed by the owner; the catalog artwork itself still shows the older printed number and is left unchanged). It is also repeated in `scripts/postbuild.mjs` (structured data).

### Inquiry payload

```json
{
  "name": "…", "phone": "…", "email": "… or null", "company": "… or null",
  "type": "quote | distribution | wholesale | retail | supermarket | importExport | other",
  "message": "…",
  "cart": [{ "id": "corn-balls-caramel-100g", "name": "Premium Corn Balls Caramel Flavored", "flavor": "…", "weight": "100 g", "qty": 3 }],
  "language": "uz | ru | en", "page": "https://…", "submittedAt": "ISO date",
  "text": "ready-to-read plain-text version of the whole inquiry"
}
```

Any 2xx response is treated as delivered; anything else shows an error with retry.

### Receiving inquiries in Telegram

The form posts to `/api/inquiry` on the same site. That endpoint formats the inquiry and sends it to a Telegram
chat through a bot. The bot token stays on the server: it is never in a `VITE_*` variable or in the browser bundle.

- `server/inquiry-relay.mjs`: validation, HTML-escaped message formatting, sending (shared code).
- `functions/api/inquiry.js`: the `/api/inquiry` handler (same-origin only, 20 KB body limit,
  5 requests per 10 minutes per IP). Runs as a Pages Function, or through `server/worker-entry.mjs`
  when deployed as a Worker (`wrangler.jsonc`).
- `vite.config.ts`: the same endpoint during `npm run dev` and `npm run preview`.

**1. Create the bot.** In Telegram open @BotFather, send `/newbot`, choose a name, copy the token.

**2. Find the chat ID.** Send any message to the new bot (or add the bot to a staff group and write there),
put the token in `.env.local` as `TELEGRAM_BOT_TOKEN=...`, then run:

```powershell
node scripts/telegram-chat-id.mjs
```

It prints the chat IDs (group IDs start with `-`).

**3. Test locally.** `.env.local` (git-ignored):

```
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_CHAT_ID=123456789
```

Restart `npm run dev`, submit the contact form, and the message arrives in Telegram.

**4. Production (Cloudflare).** In the Worker (or Pages) project open *Settings → Variables and Secrets*, add
`TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` as **Secret** for Production, then redeploy
(or push any commit).

## Content rules

- `src/data/products.ts` is the single product source, transcribed from *ASI PRIME KATALOG 2026.pdf*.
  No prices, discounts, snack weights, ingredients or nutrition values are shown because the catalog has none.
- Product images in `public/images/products/` are the original packaging cut out of the catalog pages
  (background removed only; packaging pixels unchanged). The logo is the catalog's original artwork.
- Flavour decorations around products are vector illustrations (`src/components/decor/`), labelled on product
  pages as decorative only.
- Translations: `src/i18n/locales/{uz,ru,en}.ts`. The Uzbek file defines the shape; TypeScript rejects a missing key.
  To add a language, add a locale file and register it in `src/i18n/types.ts` and `src/i18n/I18nProvider.tsx`.

## Deploying

### Firebase (main site: https://asi-prime.web.app)

Double-click `deploy.cmd` (a launcher is also on the desktop). It installs packages on first run, signs in to
Firebase (`npx firebase login`, browser), builds, and runs `npx firebase deploy --only hosting,firestore`.
Settings: `firebase.json` (hosting, clean URLs, cache headers), `.firebaserc` (project `asi-prime`),
`firestore.rules`. Public build values (Firebase web config, `SITE_URL`, inquiry endpoint) are in `.env.production`.

- Customer accounts: Firebase Authentication (Email/Password and Google), page `/account`.
- Every inquiry is stored in Firestore `inquiries` (guests: `uid: null`); profiles in `users/{uid}`.
  Customers read only their own inquiries; the owner sees all of them in the Firebase console.
- Telegram notifications still go through the Cloudflare Worker (`/api/inquiry`), which allows the Firebase
  origins via `ALLOWED_ORIGINS` in `wrangler.jsonc`.

### Cloudflare

`dist/` is a static site. The build pre-renders an HTML file per route (`/about/index.html`,
`/sweets/<product>/index.html`, …) with its own title, description, Open Graph and JSON-LD, plus `404.html`.
Recommended: Cloudflare Workers connected to the GitHub repository (*Workers & Pages → Create application →
From Git repository*, Worker name `asi-prime`, build command `npm run build`, deploy command `npx wrangler deploy`,
build variable `NODE_VERSION=22`). `wrangler.jsonc` serves `dist/` and routes `/api/inquiry` to the relay. Any other
static host works for the site itself (Netlify, Vercel, nginx), but then the inquiry endpoint must be provided separately. For nginx use
`try_files $uri $uri/ /index.html;`.
