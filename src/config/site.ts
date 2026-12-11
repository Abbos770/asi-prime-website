/**
 * Central business configuration.
 * Everything here is official information taken from the
 * "ASI PRIME KATALOG 2026" catalog, or is configured through environment
 * variables (see .env.example). Do not add unverified details here.
 */
export const SITE = {
  name: 'A.S.I PRIME',
  /** Official phone number as printed on catalog page 10. */
  phoneE164: '+998946017070',
  phoneDisplay: '+998 94 601 70 70',
  /** Official Instagram URL — set VITE_INSTAGRAM_URL. Hidden when empty. */
  instagramUrl: (import.meta.env.VITE_INSTAGRAM_URL as string | undefined)?.trim() || '',
  /**
   * JSON POST endpoint for inquiries. Defaults to the same-site /api/inquiry
   * (Cloudflare Pages Function, or the Vite dev/preview server). Set VITE_INQUIRY_ENDPOINT
   * to "off" to disable online sending, or to another URL to use a different backend.
   */
  inquiryEndpoint: (() => {
    const v = (import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined)?.trim();
    if (v === 'off') return '';
    return v || '/api/inquiry';
  })(),
  catalogPdf: '/catalog/ASI-PRIME-KATALOG-2026.pdf',
  copyrightYear: 2026,
} as const;

export const telHref = `tel:${SITE.phoneE164}`;
