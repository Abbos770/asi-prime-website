import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import uz, { type Dict } from './locales/uz';
import ru from './locales/ru';
import en from './locales/en';
import { DEFAULT_LANG, LANGS, LANG_TAG, type Lang } from './types';

/** Register new languages here (plus in ./types.ts). */
const DICTS: Record<Lang, Dict> = { uz, ru, en };
const STORAGE_KEY = 'asi-prime:lang';

export type PluralForms = { one: string; few: string; many: string };

interface I18nValue {
  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;
  /** Replace {placeholders} in a string */
  f: (s: string, vars?: Record<string, string | number>) => string;
  /** Pick plural form and interpolate {n} */
  p: (forms: PluralForms, n: number) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

const isLang = (v: unknown): v is Lang => typeof v === 'string' && (LANGS as readonly string[]).includes(v);

function initialLang(): Lang {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (isLang(fromUrl)) return fromUrl;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(stored)) return stored;
  } catch {
    /* storage unavailable (private mode) — fall back to default */
  }
  return DEFAULT_LANG;
}

function pluralIndex(lang: Lang, n: number): keyof PluralForms {
  if (lang === 'ru') {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'one';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'few';
    return 'many';
  }
  return n === 1 ? 'one' : 'many';
}

const format = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : s;

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = LANG_TAG[lang];
  }, [lang]);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      t: DICTS[lang],
      setLang,
      f: format,
      p: (forms, n) => format(forms[pluralIndex(lang, n)], { n }),
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
