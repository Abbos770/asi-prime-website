/**
 * Post-build SEO step (no extra dependencies):
 *  - writes a route-specific HTML file for every page/product, each with its own
 *    <title>, description, canonical URL, Open Graph tags and JSON-LD, so crawlers
 *    and link previews get correct metadata before JavaScript runs;
 *  - writes sitemap.xml and robots.txt;
 *  - writes 404.html (SPA fallback for static hosts).
 *
 * Set SITE_URL (e.g. in .env or the CI environment) to the public origin.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

function readEnv() {
  const env = { ...process.env };
  for (const f of ['.env', '.env.production', '.env.local', '.env.production.local']) {
    const p = join(root, f);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !(m[1] in process.env)) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  return env;
}
const env = readEnv();
const SITE_URL = (env.SITE_URL || '').replace(/\/+$/, '');
const PHONE = '+998946017070';
const INSTAGRAM = (env.VITE_INSTAGRAM_URL || '').trim();

// Pull product data straight from the TypeScript source (simple, dependency-free parse)
const src = readFileSync(join(root, 'src/data/products.ts'), 'utf8').replace(/\r\n/g, '\n');
const blocks = src.split(/\n  \{\n    id: '/).slice(1);
const products = blocks.map((b) => {
  const get = (re) => (b.match(re) || [])[1];
  return {
    slug: get(/slug: '([^']+)'/),
    category: get(/category: '([^']+)'/),
    name: get(/name: '([^']+)'/),
    line: get(/line: '([^']+)'/),
    weightG: Number(get(/weightG: (\d+)/)) || undefined,
    image: get(/src: '([^']+)'/),
    flavorUz: get(/flavor: \{ uz: '([^']+)'/),
    descUz: get(/description: \{\n\s+uz: '((?:[^'\\]|\\.)+)'/),
  };
});
if (products.length !== 10 || products.some((p) => !p.slug || !p.descUz)) {
  console.error('[postbuild] product parse failed', products);
  process.exit(1);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (p) => (SITE_URL ? SITE_URL + p : p);
const BRAND = 'A.S.I PRIME';

const pages = [
  { path: '/', title: 'A.S.I PRIME — Premium makkajo‘xori shariklari va gazaklar', desc: 'A.S.I PRIME rasmiy sayti: Premium Corn Balls shirinliklari (shokolad, qulupnay, karamel, banan, sut) va ASI Premium gazaklari. Hamkorlik va buyurtma so‘rovlari.', priority: '1.0',
    ld: { '@context': 'https://schema.org', '@type': 'Organization', name: BRAND, ...(SITE_URL ? { url: SITE_URL + '/', logo: SITE_URL + '/images/brand/logo.png' } : {}), telephone: PHONE, ...(INSTAGRAM ? { sameAs: [INSTAGRAM] } : {}) } },
  { path: '/about', title: `Brend haqida | ${BRAND}`, desc: 'A.S.I PRIME — sifat, tabiiy mahsulot va ishonch. Brend, mahsulotlar qatori va hamkorlik imkoniyatlari bilan tanishing.', priority: '0.7' },
  { path: '/sweets', title: `Shirinliklar — Premium Corn Balls | ${BRAND}`, desc: 'A.S.I PRIME Premium Corn Balls: shokolad, qulupnay, karamel va banan ta’mli 100 g idishlar, sut va shokolad ta’mli 60 g qadoqlar.', priority: '0.9' },
  { path: '/snacks', title: `Gazaklar — ASI Premium | ${BRAND}`, desc: 'ASI Premium gazaklari: Salami Supreme, Sour Cream & Onion Deluxe, Golden Cheese va Smoky Grill BBQ.', priority: '0.9' },
  { path: '/contacts', title: `Aloqa va hamkorlik | ${BRAND}`, desc: 'A.S.I PRIME bilan bog‘laning: telefon, hamkorlik va buyurtma so‘rovlari distribyutorlar, ulgurji xaridorlar va do‘konlar uchun.', priority: '0.8' },
  ...products.map((p) => {
    const title = `${p.name}${p.weightG ? ` ${p.weightG} g` : ''}`;
    return {
      path: `/${p.category}/${p.slug}`,
      title: `${title} | ${BRAND}`,
      desc: `${p.name} — ${p.flavorUz}${p.weightG ? `, ${p.weightG} g` : ''}. ${p.descUz}`.slice(0, 300),
      image: p.image,
      type: 'product',
      priority: '0.8',
      ld: {
        '@context': 'https://schema.org', '@type': 'Product', name: title, image: abs(p.image), description: p.descUz,
        brand: { '@type': 'Brand', name: p.line === 'ASI PREMIUM' ? 'ASI Premium' : BRAND },
        ...(p.weightG ? { weight: { '@type': 'QuantitativeValue', value: p.weightG, unitCode: 'GRM' } } : {}),
      },
    };
  }),
];

const template = readFileSync(join(dist, 'index.html'), 'utf8');

function render(page) {
  const img = abs(page.image || '/images/brand/og-image.jpg');
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(page.desc)}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(page.title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(page.desc)}" />`)
    .replace(/<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${esc(img)}" />`)
    .replace(/<meta property="og:type" content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${page.type === 'product' ? 'product' : 'website'}" />`);
  const extra = [
    SITE_URL && `<link rel="canonical" href="${esc(SITE_URL + page.path)}" />`,
    SITE_URL && `<meta property="og:url" content="${esc(SITE_URL + page.path)}" />`,
    `<meta property="og:locale" content="uz_UZ" />`,
    page.ld && `<script type="application/ld+json" id="ld-page">${JSON.stringify(page.ld).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n    ');
  return html.replace('<!--seo-extra-->', extra);
}

for (const page of pages) {
  const out = page.path === '/' ? join(dist, 'index.html') : join(dist, page.path, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, render(page));
}

// Customer account page: app shell, not indexed, not in the sitemap
{
  const out = join(dist, 'account', 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(
    out,
    render({ path: '/account', title: `Shaxsiy kabinet | ${BRAND}`, desc: 'A.S.I PRIME mijozlar kabineti.' })
      .replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>'),
  );
}

// 404 fallback: same app shell, marked noindex
writeFileSync(
  join(dist, '404.html'),
  render({ path: '/404', title: `Sahifa topilmadi | ${BRAND}`, desc: 'Sahifa topilmadi.' }).replace('<!--seo-extra-->', '').replace('</head>', '  <meta name="robots" content="noindex" />\n  </head>'),
);

const today = new Date().toISOString().slice(0, 10);
if (SITE_URL) {
  const urls = pages
    .map((p) => `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`)
    .join('\n');
  writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  console.log(`[postbuild] ${pages.length} pages, sitemap.xml and robots.txt written for ${SITE_URL}`);
} else {
  writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  console.warn('[postbuild] SITE_URL is not set: sitemap.xml and canonical URLs were skipped. Set SITE_URL and rebuild before going live.');
}
