import { Link } from 'react-router-dom';
import { Icon } from './Icon';
import { AddToCartButton } from './AddToCartButton';
import { CornBall } from './decor/pieces';
import { DECOR } from './decor/DecorField';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/cart';
import { productPath, type Product } from '../data/products';

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const { t, lang, f } = useI18n();
  const { qtyOf } = useCart();
  const inCart = qtyOf(product.id);
  const href = productPath(product);
  const tone = DECOR[product.decor].ball;

  return (
    <article
      className={`pcard pcard--${product.theme.tone}`}
      style={{ ['--c-center' as string]: product.theme.center, ['--c-edge' as string]: product.theme.edge, ['--accent' as string]: product.theme.accent }}
    >
      <Link to={href} className="pcard__visual" aria-label={`${product.name} — ${t.product.viewDetails}`} tabIndex={-1}>
        <span className="pcard__balls" aria-hidden="true">
          <CornBall tone={tone} className="pcard__ball pcard__ball--1" />
          <CornBall tone={tone} className="pcard__ball pcard__ball--2" />
          <CornBall tone={tone} className="pcard__ball pcard__ball--3" />
        </span>
        <img
          src={product.image.src}
          width={product.image.width}
          height={product.image.height}
          alt={f(t.product.imageAlt, { name: product.name })}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        {inCart > 0 && <span className="pcard__incart">{f(t.product.inCart, { n: inCart })}</span>}
      </Link>
      <div className="pcard__body">
        <p className="pcard__line">{product.line}</p>
        <h3 className="pcard__name">
          <Link to={href}>{product.name}</Link>
        </h3>
        <p className="pcard__meta">
          <span>
            {t.product.flavor}: {product.flavor[lang]}
          </span>
          {product.weightG && <span className="pcard__weight">{f(t.product.weightValue, { n: product.weightG })}</span>}
        </p>
        <p className="pcard__desc">{product.tagline[lang]}</p>
        <div className="pcard__actions">
          <AddToCartButton product={product} size="sm" />
          <Link to={href} className="btn btn--ghost btn--sm">
            {t.product.viewDetails} <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
