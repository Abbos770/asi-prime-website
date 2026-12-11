import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { NAV } from './Header';
import { useI18n } from '../i18n/I18nProvider';
import { SITE, telHref } from '../config/site';

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer">
      <div className="footer__glow" aria-hidden="true" />
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link to="/" aria-label={t.nav.home}>
            <Logo className="footer__logo" />
          </Link>
          <p className="footer__tagline">{t.footer.tagline}</p>
          <LanguageSwitcher className="footer__lang" />
        </div>

        <nav className="footer__col" aria-label={t.footer.navigation}>
          <h2 className="footer__title">{t.footer.navigation}</h2>
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to}>{t.nav[item.key]}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__col">
          <h2 className="footer__title">{t.footer.categories}</h2>
          <ul>
            <li>
              <Link to="/sweets">{t.nav.sweets} — Premium Corn Balls</Link>
            </li>
            <li>
              <Link to="/snacks">{t.nav.snacks} — ASI Premium</Link>
            </li>
            <li>
              <a href={SITE.catalogPdf} download>
                {t.common.downloadCatalog}
              </a>
            </li>
          </ul>
          <h2 className="footer__title footer__title--spaced">{t.footer.partnership}</h2>
          <p className="footer__text">{t.footer.partnershipText}</p>
          <Link className="footer__link-gold" to="/contacts#partnership">
            {t.home.partnerCta} <Icon name="arrowRight" size={16} />
          </Link>
        </div>

        <div className="footer__col">
          <h2 className="footer__title">{t.footer.contact}</h2>
          <a className="footer__phone" href={telHref}>
            <span className="footer__phone-icon">
              <Icon name="phone" size={18} />
            </span>
            {SITE.phoneDisplay}
          </a>
          {SITE.instagramUrl && (
            <a className="footer__social" href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
              <Icon name="instagram" size={20} />
              <span>Instagram</span>
            </a>
          )}
        </div>
      </div>
      <div className="footer__bottom">
        <div className="container">
          <p>{t.footer.rights}</p>
        </div>
      </div>
    </footer>
  );
}
