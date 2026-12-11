import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from './Icon';
import { useCart } from '../state/cart';
import { useToast } from '../state/toast';
import { useI18n } from '../i18n/I18nProvider';
import type { Product } from '../data/products';

interface Props { product: Product; qty?: number; className?: string; size?: 'sm' | 'md' | 'lg' }

export function AddToCartButton({ product, qty = 1, className = '', size = 'md' }: Props) {
  const { add } = useCart();
  const toast = useToast();
  const { t, f } = useI18n();
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = () => {
    add(product.id, qty);
    toast(f(t.cart.addedToast, { name: product.name }), product.image.src);
    setDone(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(false), 1600);
  };

  return (
    <button type="button" className={`btn btn--gold btn--${size} add-btn ${className}`} onClick={onClick} aria-label={`${t.product.addToCart}: ${product.name}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={done ? 'done' : 'add'}
          className="add-btn__label"
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <Icon name={done ? 'check' : 'cart'} size={18} />
          {done ? t.product.added : t.product.addToCart}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
