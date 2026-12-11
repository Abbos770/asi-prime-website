import { useEffect } from 'react';
import { useI18n } from '../i18n/I18nProvider';
import { OG_LOCALE } from '../i18n/types';

interface SeoInput {
  /** Page title without the brand suffix; omit for the home page. */
  title?: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'product';
  jsonLd?: object | object[];
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Per-route title, description, canonical, Open Graph and JSON-LD. */
export function useSeo({ title, description, path, image = '/images/brand/og-image.jpg', type = 'website', jsonLd }: SeoInput) {
  const { lang, t } = useI18n();
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const origin = window.location.origin;
    const fullTitle = title ? `${title} | ${t.meta.siteTitle}` : t.meta.homeTitle;
    const url = origin + path;
    const img = image.startsWith('http') ? image : origin + image;

    document.title = fullTitle;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', img);
    setMeta('property', 'og:type', type === 'product' ? 'product' : 'website');
    setMeta('property', 'og:locale', OG_LOCALE[lang]);
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', img);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    document.getElementById('ld-page')?.remove();
    if (ld) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = 'ld-page';
      s.textContent = ld;
      document.head.appendChild(s);
    }
  }, [title, description, path, image, type, ld, lang, t]);
}
