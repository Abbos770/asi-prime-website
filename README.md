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
| `VITE_INQUIRY_ENDPOINT` | URL that receives inquiry/quotation forms as JSON `POST`. Until it is set, the form validates and then honestly tells the visitor that online sending is not connected, offering to copy the text or call. |
| `VITE_INSTAGRAM_URL` | Official Instagram profile. The Instagram link (footer + contacts) is hidden until it is set. |

Rebuild after changing any value. Phone number lives in `src/config/site.ts` (taken from catalog page 10: +998 88 199 02 90).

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

The form posts to a small relay that formats the inquiry and sends it to a Telegram chat through a bot.
The bot token stays on the server: it is never in a `VITE_*` variable or in the browser bundle.

- `server/inquiry-relay.mjs`: validation, HTML-escaped message formatting, sending (shared code).
- `server/worker.mjs` + `server/wrangler.toml`: Cloudflare Worker for production (CORS restricted to
  `ALLOWED_ORIGINS`, 20 KB body limit, 5 requests per 10 minutes per IP).
- `vite.config.ts`: the same relay at `/api/inquiry` during `npm run dev` and `npm run preview`.

**1. Create the bot.** In Telegram open @BotFather, send `/newbot`, choose a name, copy the token.

**2. Find the chat ID.** Send any message to the new bot (or add the bot to a staff group and write there), then:

```powershell
node scripts/telegram-chat-id.mjs
```

It reads `TELEGRAM_BOT_TOKEN` from `.env.local` and prints the chat IDs (group IDs start with `-`).

**3. Test locally.** Create `.env.local` (git-ignored):

```
VITE_INQUIRY_ENDPOINT=/api/inquiry
TELEGRAM_BOT_TOKEN=123456:ABC...
TELEGRAM_CHAT_ID=123456789
```

Restart `npm run dev`, submit the contact form, and the message arrives in Telegram.

**4. Production.** A free Cloudflare account is enough:

```powershell
cd server
npx wrangler login
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler deploy
```

Put the site's domain in `ALLOWED_ORIGINS` in `server/wrangler.toml` before deploying (empty allows any
origin). Then build the site with `VITE_INQUIRY_ENDPOINT=<worker URL>`.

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

`dist/` is a static site. The build pre-renders an HTML file per route (`/about/index.html`,
`/sweets/<product>/index.html`, …) with its own title, description, Open Graph and JSON-LD, plus `404.html`.
Any static host works (Netlify, Vercel, Cloudflare Pages, nginx). For nginx use
`try_files $uri $uri/ /index.html;`.
