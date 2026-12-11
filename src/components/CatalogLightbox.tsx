import { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from './Icon';
import { useModal } from '../hooks/useModal';
import { useI18n } from '../i18n/I18nProvider';

export const CATALOG_PAGES = 10;

interface Props { page: number | null; onChange: (p: number | null) => void; single?: boolean }

/** Shows an original catalog page. */
export function CatalogLightbox({ page, onChange, single = false }: Props) {
  const { t, f } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => onChange(null), [onChange]);
  useModal(page !== null, close, ref);

  const go = useCallback(
    (d: number) => page !== null && onChange(((page - 1 + d + CATALOG_PAGES) % CATALOG_PAGES) + 1),
    [page, onChange],
  );

  useEffect(() => {
    if (page === null || single) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [page, single, go]);

  return (
    <AnimatePresence>
      {page !== null && (
        <motion.div className="overlay lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div ref={ref} className="lightbox__inner" role="dialog" aria-modal="true" aria-label={f(t.product.catalogPageAlt, { n: page })}>
            <button type="button" className="icon-btn lightbox__close" onClick={close} aria-label={t.common.close}>
              <Icon name="close" />
            </button>
            <motion.img
              key={page}
              src={`/images/catalog/page-${page}.webp`}
              alt={f(t.product.catalogPageAlt, { n: page })}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            />
            {!single && (
              <div className="lightbox__nav">
                <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label={t.common.back}>
                  <Icon name="arrowLeft" />
                </button>
                <span>
                  {page} / {CATALOG_PAGES}
                </span>
                <button type="button" className="icon-btn" onClick={() => go(1)} aria-label={t.common.learnMore}>
                  <Icon name="arrowRight" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
