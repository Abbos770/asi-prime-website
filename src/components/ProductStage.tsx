import { useCallback, type PointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import type { Product } from '../data/products';
import { DECOR, DecorField, FxLayer } from './decor/DecorField';
import { useFinePointer, useLiteMode } from '../hooks/useMedia';
import { useI18n } from '../i18n/I18nProvider';

interface Props {
  product: Product;
  /** Changing this replays the "exploding" entry animation. */
  playKey?: string | number;
  className?: string;
  priority?: boolean;
}

/**
 * Signature product presentation: the ORIGINAL packaging image sits in the
 * centre, untouched (no rotation, skew or re-drawing — only a gentle vertical
 * float). Decorative flavour elements fly out from behind it and drift on
 * layered depth planes with pointer parallax.
 */
export function ProductStage({ product, playKey, className = '', priority = false }: Props) {
  const reduced = useReducedMotion() ?? false;
  const lite = useLiteMode();
  const fine = useFinePointer();
  const { t, f } = useI18n();
  const animated = !reduced;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 });
  const my = useSpring(rawY, { stiffness: 60, damping: 18 });

  const onMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (!fine || reduced) return;
      const r = e.currentTarget.getBoundingClientRect();
      rawX.set(((e.clientX - r.left) / r.width - 0.5) * 2);
      rawY.set(((e.clientY - r.top) / r.height - 0.5) * 2);
    },
    [fine, reduced, rawX, rawY],
  );
  const onLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  const { theme, image } = product;
  const cfg = DECOR[product.decor];

  return (
    <div
      className={`stage stage--${theme.tone} stage--${product.decor}${image.width / image.height > 0.6 ? ' stage--wide' : ''} ${className}`}
      style={{ ['--c-center' as string]: theme.center, ['--c-edge' as string]: theme.edge, ['--accent' as string]: theme.accent }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <div className="stage__bg" aria-hidden="true" />
      {!lite && <div className="stage__rays" aria-hidden="true" />}
      <FxLayer fx={cfg.fx} animated={animated} accent={theme.accent} />
      <DecorField kind={product.decor} mx={mx} my={my} animated={animated} lite={lite} layer="back" playKey={playKey} />
      <div className="stage__glow" aria-hidden="true" />
      <motion.div
        key={`p-${playKey ?? ''}`}
        className="stage__product"
        initial={animated ? { opacity: 0, y: 34 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <div className={animated ? 'stage__float' : undefined}>
          <img
            src={image.src}
            width={image.width}
            height={image.height}
            alt={f(t.product.imageAlt, { name: product.name })}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            draggable={false}
          />
        </div>
        <div className="stage__shadow" aria-hidden="true" />
      </motion.div>
      <DecorField kind={product.decor} mx={mx} my={my} animated={animated} lite={lite} layer="front" playKey={playKey} />
    </div>
  );
}
