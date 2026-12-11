import { useI18n } from '../i18n/I18nProvider';
import { LANGS, LANG_LABEL, LANG_SHORT } from '../i18n/types';

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label={t.nav.language}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          className={l === lang ? 'is-active' : undefined}
          aria-pressed={l === lang}
          aria-label={LANG_LABEL[l]}
          title={LANG_LABEL[l]}
          onClick={() => setLang(l)}
        >
          {LANG_SHORT[l]}
        </button>
      ))}
    </div>
  );
}
