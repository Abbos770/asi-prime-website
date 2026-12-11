import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from './Icon';
import { useI18n } from '../i18n/I18nProvider';
import { useUi } from '../state/ui';
import { useModal } from '../hooks/useModal';
import { searchProducts } from '../lib/search';
import { productPath, type Product } from '../data/products';

const POPULAR: Record<string, string[]> = {
  uz: ['shokolad', 'qulupnay', 'karamel', 'banan', 'sut', 'pishloq', 'BBQ'],
  ru: ['шоколад', 'клубника', 'карамель', 'банан', 'молоко', 'сыр', 'салями'],
  en: ['chocolate', 'strawberry', 'caramel', 'banana', 'milk', 'cheese', 'onion'],
};

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useUi();
  const { t, lang, p, f } = useI18n();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const deferred = useDeferredValue(q);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const close = () => setSearchOpen(false);
  useModal(searchOpen, close, panelRef, inputRef);

  const results = useMemo(() => searchProducts(deferred), [deferred]);
  useEffect(() => setActive(0), [deferred]);
  useEffect(() => {
    if (!searchOpen) setQ('');
  }, [searchOpen]);

  const open = (prod: Product) => {
    close();
    navigate(productPath(prod));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      open(results[active]);
    }
  };

  const trimmed = deferred.trim();

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div className="overlay search" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <motion.div
            ref={panelRef}
            className="search__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-title"
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          >
            <div className="search__head">
              <h2 id="search-title" className="visually-hidden">
                {t.search.title}
              </h2>
              <Icon name="search" className="search__icon" />
              <input
                ref={inputRef}
                className="search__input"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={t.search.placeholder}
                aria-label={t.search.title}
                aria-controls="search-results"
                aria-activedescendant={results.length ? `sr-${results[active]?.id}` : undefined}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
              />
              {q && (
                <button type="button" className="search__clear" onClick={() => { setQ(''); inputRef.current?.focus(); }}>
                  {t.search.clear}
                </button>
              )}
              <button type="button" className="icon-btn" onClick={close} aria-label={t.common.close}>
                <Icon name="close" />
              </button>
            </div>

            <div className="search__body">
              {!trimmed && (
                <div className="search__empty-state">
                  <p className="search__hint">{t.search.hint}</p>
                  <p className="search__label">{t.search.popular}</p>
                  <div className="chips">
                    {(POPULAR[lang] ?? POPULAR.en).map((w) => (
                      <button key={w} type="button" className="chip" onClick={() => { setQ(w); inputRef.current?.focus(); }}>
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {trimmed && (
                <>
                  <p className="search__count" aria-live="polite">
                    {results.length ? p(t.search.results, results.length) : ''}
                  </p>
                  {results.length ? (
                    <ul id="search-results" className="search__results" role="listbox" aria-label={t.search.title}>
                      {results.map((prod, i) => (
                        <li key={prod.id} id={`sr-${prod.id}`} role="option" aria-selected={i === active}>
                          <button
                            type="button"
                            className={`search__result${i === active ? ' is-active' : ''}`}
                            onClick={() => open(prod)}
                            onMouseEnter={() => setActive(i)}
                            style={{ ['--c-center' as string]: prod.theme.center, ['--c-edge' as string]: prod.theme.edge }}
                          >
                            <span className="search__thumb">
                              <img src={prod.image.src} alt="" width={prod.image.width} height={prod.image.height} loading="lazy" />
                            </span>
                            <span className="search__meta">
                              <strong>{prod.name}</strong>
                              <span>
                                {prod.flavor[lang]}
                                {prod.weightG ? ` · ${f(t.product.weightValue, { n: prod.weightG })}` : ''} · {t.nav[prod.category]}
                              </span>
                            </span>
                            <span className="search__go">
                              {t.search.open} <Icon name="arrowRight" size={16} />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="search__none" role="status">
                      <Icon name="alert" size={28} />
                      <p className="search__none-title">{f(t.search.noResults, { q: trimmed })}</p>
                      <p>{t.search.noResultsHint}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
