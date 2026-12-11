export const LANGS = ['uz', 'ru', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'uz';
export const LANG_LABEL: Record<Lang, string> = { uz: 'O‘zbekcha', ru: 'Русский', en: 'English' };
export const LANG_SHORT: Record<Lang, string> = { uz: 'UZ', ru: 'RU', en: 'EN' };
/** BCP-47 tags used for <html lang> and Open Graph locale */
export const LANG_TAG: Record<Lang, string> = { uz: 'uz-Latn', ru: 'ru', en: 'en' };
export const OG_LOCALE: Record<Lang, string> = { uz: 'uz_UZ', ru: 'ru_RU', en: 'en_US' };
