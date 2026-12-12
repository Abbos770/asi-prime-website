import { lazy, Suspense, useEffect, useLayoutEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Intro } from './components/Intro';
import { SearchOverlay } from './components/SearchOverlay';
import { CartDrawer } from './components/CartDrawer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useI18n } from './i18n/I18nProvider';
import Home from './pages/Home';

const About = lazy(() => import('./pages/About'));
const Category = lazy(() => import('./pages/Category'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const Contacts = lazy(() => import('./pages/Contacts'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Account = lazy(() => import('./pages/Account'));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function PageFallback() {
  const { t } = useI18n();
  return (
    <div className="page-loading" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="visually-hidden">{t.common.loading}</span>
    </div>
  );
}

function CrashFallback() {
  const { t } = useI18n();
  return (
    <div className="page-loading">
      <p>{t.contacts.errorTitle}</p>
      <button type="button" className="btn btn--gold" onClick={() => window.location.reload()}>
        {t.contacts.retry}
      </button>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const reduced = useReducedMotion();
  const { t } = useI18n();

  // Pages for which the product route key should stay stable (product → product handles its own transition)
  const routeKey = location.pathname.split('/').slice(0, 2).join('/') || '/';

  useEffect(() => {
    document.documentElement.classList.toggle('is-home', location.pathname === '/');
  }, [location.pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        {t.common.skipToContent}
      </a>
      {location.pathname === '/' && <Intro />}
      <ScrollManager />
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          key={routeKey}
          tabIndex={-1}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <ErrorBoundary fallback={<CrashFallback />}>
            <Suspense fallback={<PageFallback />}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/sweets" element={<Category category="sweets" />} />
                <Route path="/snacks" element={<Category category="snacks" />} />
                <Route path="/sweets/:slug" element={<ProductPage category="sweets" />} />
                <Route path="/snacks/:slug" element={<ProductPage category="snacks" />} />
                <Route path="/contacts" element={<Contacts />} />
                <Route path="/account" element={<Account />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <SearchOverlay />
      <CartDrawer />
    </>
  );
}
