/**
 * Central business configuration.
 * Everything here is official information taken from the
 * "ASI PRIME KATALOG 2026" catalog, or is configured through environment
 * variables (see .env.example). Do not add unverified details here.
 */
export const SITE = {
  name: 'A.S.I PRIME',
  /** Official phone number as printed on catalog page 10. */
  phoneE164: '+998881990290',
  phoneDisplay: '+998 88 199 02 90',
  /** Official Instagram URL — set VITE_INSTAGRAM_URL. Hidden when empty. */
  instagramUrl: (import.meta.env.VITE_INSTAGRAM_URL as string | undefined)?.trim() || '',
  /** JSON POST endpoint for inquiries — set VITE_INQUIRY_ENDPOINT. */
  inquiryEndpoint: (import.meta.env.VITE_INQUIRY_ENDPOINT as string | undefined)?.trim() || '',
  catalogPdf: '/catalog/ASI-PRIME-KATALOG-2026.pdf',
  copyrightYear: 2026,
} as const;

export const telHref = `tel:${SITE.phoneE164}`;
