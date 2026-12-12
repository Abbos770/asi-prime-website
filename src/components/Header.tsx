import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Logo } from './Logo';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/cart';
import { useUi } from '../state/ui';
import { useModal } from '../hooks/useModal';
import { SITE, telHref } from '../config/site';
import { useAuth } from '../state/auth';

export const NAV = [
  { to: '/', key: 'home' },
  { to: '/about', key: 'about' },
  { to: '/sweets', key: 'sweets' },
  { to: '/snacks', key: 'snacks' },
  { to: '/contacts', key: 'contacts' },
] as const;

export function Header() {
  const { t } = useI18n();
  const { totalUnits } = useCart();
  const { setSearchOpen, setCartOpen } = useUi();
  const auth = useAuth();
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeMenu = () => setMenuOpen(false);
  useModal(menuOpen, closeMenu, menuRef);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 24));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <header className={`header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="header__inner container">
        <Link to="/" className="header__logo" aria-label={`${SITE.name} — ${t.nav.home}`}>
          <Logo eager />
        </Link>

        <nav className="header__nav" aria-label={t.nav.menu}>
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.to === '/'} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
                  {({ isActive }) => (
                    <>
                      {t.nav[item.key]}
                      {isActive && (
                        <motion.span className="nav-underline" layoutId="nav-underline" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header__actions">
          <LanguageSwitcher className="header__lang" />
          <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label={t.nav.search}>
            <Icon name="search" />
          </button>
          {auth.enabled && (
            <Link to="/account" className={`icon-btn account-btn${auth.user ? ' is-signed-in' : ''}`} aria-label={t.nav.account} title={t.nav.account}>
              <Icon name="user" />
            </Link>
          )}
          <button type="button" className="icon-btn cart-btn" onClick={() => setCartOpen(true)} aria-label={`${t.nav.cart} (${totalUnits})`}>
            <Icon name="cart" />
            <AnimatePresence>
              {totalUnits > 0 && (
                <motion.span
                  key={totalUnits}
                  className="cart-btn__badge"
                  initial={reduced ? false : { scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                  aria-hidden="true"
                >
                  {totalUnits > 99 ? '99+' : totalUnits}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button
            type="button"
            className="icon-btn header__burger"
            onClick={() => setMenuOpen(true)}
            aria-label={t.nav.openMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <Icon name="menu" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.menu}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="mobile-menu__top container">
              <Logo />
              <button type="button" className="icon-btn" onClick={closeMenu} aria-label={t.nav.closeMenu}>
                <Icon name="close" />
              </button>
            </div>
            <nav className="mobile-menu__nav container" aria-label={t.nav.menu}>
              <ul>
                {NAV.map((item, i) => (
                  <motion.li
                    key={item.to}
                    initial={reduced ? false : { opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * i + 0.05, duration: 0.4 }}
                  >
                    <NavLink to={item.to} end={item.to === '/'} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
                      {t.nav[item.key]}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="mobile-menu__bottom container">
              {auth.enabled && (
                <Link to="/account" className="mobile-menu__account">
                  <Icon name="user" size={18} /> {t.nav.account}
                </Link>
              )}
              <LanguageSwitcher />
              <a className="mobile-menu__phone" href={telHref}>
                <Icon name="phone" size={18} /> {SITE.phoneDisplay}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
