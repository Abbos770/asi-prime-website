import { products, type Product } from '../data/products';
import { LANGS } from '../i18n/types';

/**
 * Multilingual product search (Uzbek Latin, Russian Cyrillic, English).
 * Text is normalised to a common Latin form so "шоколад", "shokolad" and
 * "chocolate" all reach the same products; small typos are tolerated.
 */

const CYR: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l',
  м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh',
  щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h',
};

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[‘’ʻʼ'`´]/g, '')
    .replace(/[а-яёўқғҳ]/g, (c) => CYR[c] ?? c)
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const tokenize = (s: string) => normalize(s).split(' ').filter(Boolean);

const CATEGORY_WORDS: Record<Product['category'], string> = {
  sweets: 'sweets sweet shirinlik shirinliklar сладости сладкое десерт corn balls makkajoxori shariklari кукурузные шарики',
  snacks: 'snacks snack gazak gazaklar снеки снек закуска sharlik шарики chips чипсы',
};

interface Indexed { product: Product; strong: string[]; weak: string[] }

const INDEX: Indexed[] = products.map((p) => {
  const strong = [
    p.name,
    p.line,
    ...LANGS.map((l) => p.flavor[l]),
    CATEGORY_WORDS[p.category],
    p.weightG ? `${p.weightG} ${p.weightG}g` : '',
    ...p.keywords,
  ];
  const weak = [...LANGS.map((l) => p.description[l]), ...LANGS.map((l) => p.tagline[l])];
  return { product: p, strong: [...new Set(strong.flatMap(tokenize))], weak: [...new Set(weak.flatMap(tokenize))] };
});

function lev(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

function tokenScore(q: string, tokens: string[]): number {
  let best = 0;
  const maxTypos = q.length >= 7 ? 2 : q.length >= 4 ? 1 : 0;
  for (const tok of tokens) {
    let s = 0;
    if (tok === q) s = 10;
    else if (tok.startsWith(q)) s = 8;
    else if (q.length >= 3 && tok.includes(q)) s = 5;
    else if (maxTypos) {
      // compare with the whole token and with its prefix of the query's length
      const d = Math.min(lev(q, tok, maxTypos), tok.length > q.length ? lev(q, tok.slice(0, q.length), maxTypos) : maxTypos + 1);
      if (d <= maxTypos) s = 4 - d;
    }
    if (s > best) best = s;
    if (best === 10) break;
  }
  return best;
}

export function searchProducts(query: string): Product[] {
  const qTokens = tokenize(query);
  if (!qTokens.length) return [];
  const scored: { p: Product; score: number }[] = [];
  for (const item of INDEX) {
    let total = 0;
    let ok = true;
    for (const q of qTokens) {
      const s = Math.max(tokenScore(q, item.strong), tokenScore(q, item.weak) * 0.4);
      if (s <= 0) {
        ok = false;
        break;
      }
      total += s;
    }
    if (ok) scored.push({ p: item.product, score: total });
  }
  return scored.sort((a, b) => b.score - a.score).map((x) => x.p);
}
