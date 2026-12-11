import { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from './Icon';
import { QtyControl } from './QtyControl';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/cart';
import { useUi } from '../state/ui';
import { useToast } from '../state/toast';
import { useModal } from '../hooks/useModal';
import { productPath } from '../data/products';
import { SITE, telHref } from '../config/site';

export function CartDrawer() {
  const { cartOpen, setCartOpen } = useUi();
  const { lines, totalUnits, setQty, remove, clear } = useCart();
  const { t, lang, p, f } = useI18n();
  const toast = useToast();
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const [confirming, setConfirming] = useState(false);
  const close = () => setCartOpen(false);
  useModal(cartOpen, close, panelRef);
  useEffect(() => {
    if (!cartOpen) setConfirming(false);
  }, [cartOpen]);

  const requestQuote = () => {
    close();
    navigate('/contacts?inquiry=quote#inquiry');
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div className="overlay cart-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <motion.aside
            ref={panelRef}
            className="cart"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
          >
            <div className="cart__head">
              <div>
                <h2 id="cart-title">{t.cart.title}</h2>
                <p className="cart__sub">{p(t.cart.items, lines.length)}</p>
              </div>
              <button type="button" className="icon-btn" onClick={close} aria-label={t.common.close}>
                <Icon name="close" />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="cart__empty">
                <div className="cart__empty-icon">
                  <Icon name="cart" size={40} />
                </div>
                <h3>{t.cart.empty}</h3>
                <p>{t.cart.emptyText}</p>
                <div className="cart__empty-actions">
                  <Link className="btn btn--gold" to="/sweets" onClick={close}>
                    {t.cart.browseSweets}
                  </Link>
                  <Link className="btn btn--ghost" to="/snacks" onClick={close}>
                    {t.cart.browseSnacks}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <ul className="cart__lines">
                  <AnimatePresence initial={false}>
                    {lines.map(({ id, qty, product }) => (
                      <motion.li
                        key={id}
                        className="cart-line"
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 60, height: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <Link
                          to={productPath(product)}
                          onClick={close}
                          className="cart-line__img"
                          style={{ ['--c-center' as string]: product.theme.center, ['--c-edge' as string]: product.theme.edge }}
                        >
                          <img src={product.image.src} alt={product.name} width={product.image.width} height={product.image.height} loading="lazy" />
                        </Link>
                        <div className="cart-line__body">
                          <Link to={productPath(product)} onClick={close} className="cart-line__name">
                            {product.name}
                          </Link>
                          <p className="cart-line__meta">
                            {product.flavor[lang]}
                            {product.weightG ? ` · ${f(t.product.weightValue, { n: product.weightG })}` : ''}
                          </p>
                          <div className="cart-line__row">
                            <QtyControl value={qty} onChange={(n) => setQty(id, n)} label={product.name} />
                            <button
                              type="button"
                              className="cart-line__remove"
                              onClick={() => {
                                remove(id);
                                toast(f(t.cart.removedToast, { name: product.name }));
                              }}
                              aria-label={`${t.cart.remove}: ${product.name}`}
                            >
                              <Icon name="trash" size={18} />
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <div className="cart__foot">
                  <div className="cart__total">
                    <span>{t.cart.totalItems}</span>
                    <strong>{totalUnits}</strong>
                  </div>
                  <p className="cart__note">
                    <Icon name="alert" size={16} /> {t.cart.quoteNote}
                  </p>
                  <button type="button" className="btn btn--gold btn--block" onClick={requestQuote}>
                    {t.cart.requestQuote} <Icon name="arrowRight" size={18} />
                  </button>
                  <a className="btn btn--ghost btn--block" href={telHref}>
                    <Icon name="phone" size={18} /> {t.cart.callToConfirm} · {SITE.phoneDisplay}
                  </a>
                  {confirming ? (
                    <div className="cart__confirm" role="alertdialog" aria-label={t.cart.clearConfirm}>
                      <p>{t.cart.clearConfirm}</p>
                      <div>
                        <button
                          type="button"
                          className="btn btn--danger btn--sm"
                          onClick={() => {
                            clear();
                            setConfirming(false);
                            toast(t.cart.clearedToast);
                          }}
                        >
                          {t.cart.confirmYes}
                        </button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirming(false)}>
                          {t.cart.confirmNo}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" className="cart__clear" onClick={() => setConfirming(true)}>
                      <Icon name="trash" size={16} /> {t.cart.clear}
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
