import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ProductStage } from '../components/ProductStage';
import { AddToCartButton } from '../components/AddToCartButton';
import { QtyControl } from '../components/QtyControl';
import { ProductCard } from '../components/ProductCard';
import { CatalogLightbox } from '../components/CatalogLightbox';
import { Reveal } from '../components/Reveal';
import { Icon, type IconName } from '../components/Icon';
import { useI18n } from '../i18n/I18nProvider';
import { useSeo } from '../hooks/useSeo';
import { useCart } from '../state/cart';
import { getProductBySlug, productPath, productsByCategory, type Category } from '../data/products';
import NotFound from './NotFound';

const FEATURE_ICON: Record<string, IconName> = {
  grain: 'grain', flavor: 'flavor', shield: 'shield', people: 'people', leaf: 'leaf', fire: 'fire', smoke: 'smoke', bowl: 'bowl', thumb: 'thumb',
};

export default function ProductPage({ category }: { category: Category }) {
  const { slug = '' } = useParams();
  const product = getProductBySlug(slug);
  if (!product || product.category !== category) return <NotFound />;
  // key resets local state (qty, lightbox) and replays the animation between products
  return <ProductView key={product.id} slug={slug} />;
}

function ProductView({ slug }: { slug: string }) {
  const product = getProductBySlug(slug)!;
  const { t, lang, f } = useI18n();
  const { qtyOf } = useCart();
  const reduced = useReducedMotion();
  const [qty, setQty] = useState(1);
  const [catalogPage, setCatalogPage] = useState<number | null>(null);

  const siblings = productsByCategory(product.category);
  const idx = siblings.findIndex((p) => p.id === product.id);
  const prev = siblings[(idx - 1 + siblings.length) % siblings.length];
  const next = siblings[(idx + 1) % siblings.length];
  const related = siblings.filter((p) => p.id !== product.id).slice(0, 3);
  const catLabel = t.nav[product.category];
  const inCart = qtyOf(product.id);
  const isSweet = product.category === 'sweets';

  const title = `${product.name}${product.weightG ? ` ${product.weightG} g` : ''}`;
  useSeo({
    title,
    description: `${product.name} — ${product.flavor[lang]}${product.weightG ? `, ${product.weightG} g` : ''}. ${product.description[lang]}`.slice(0, 300),
    path: productPath(product),
    image: product.image.src,
    type: 'product',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: title,
        image: window.location.origin + product.image.src,
        description: product.description[lang],
        brand: { '@type': 'Brand', name: product.line === 'ASI PREMIUM' ? 'ASI Premium' : 'A.S.I PRIME' },
        category: catLabel,
        ...(product.weightG ? { weight: { '@type': 'QuantitativeValue', value: product.weightG, unitCode: 'GRM' } } : {}),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t.nav.home, item: `${window.location.origin}/` },
          { '@type': 'ListItem', position: 2, name: catLabel, item: `${window.location.origin}/${product.category}` },
          { '@type': 'ListItem', position: 3, name: title },
        ],
      },
    ],
  });

  const enter = (i: number) =>
    reduced ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: 0.35 + i * 0.09, ease: [0.2, 0.7, 0.2, 1] as const } };

  return (
    <>
      <section
        className={`pdp pdp--${product.theme.tone}`}
        style={{ ['--c-center' as string]: product.theme.center, ['--c-edge' as string]: product.theme.edge, ['--accent' as string]: product.theme.accent }}
        aria-labelledby="pdp-title"
      >
        <div className="pdp__bg" aria-hidden="true" />
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link to="/">{t.nav.home}</Link>
              </li>
              <li>
                <Link to={`/${product.category}`}>{catLabel}</Link>
              </li>
              <li aria-current="page">{title}</li>
            </ol>
          </nav>

          <div className="pdp__grid">
            <div className="pdp__visual">
              <ProductStage product={product} playKey={product.id} priority className="pdp__stage" />
              <div className="pdp__switch">
                <Link to={productPath(prev)} className="pdp__switch-btn" aria-label={`${t.common.back}: ${prev.name} — ${prev.flavor[lang]}`}>
                  <Icon name="arrowLeft" size={18} />
                  <span>{prev.flavor[lang]}</span>
                </Link>
                <Link to={productPath(next)} className="pdp__switch-btn" aria-label={`${next.name} — ${next.flavor[lang]}`}>
                  <span>{next.flavor[lang]}</span>
                  <Icon name="arrowRight" size={18} />
                </Link>
              </div>
            </div>

            <div className="pdp__info">
              <motion.p className="pdp__line" {...enter(0)}>
                {product.line}
              </motion.p>
              <motion.h1 id="pdp-title" className="pdp__title" {...enter(1)}>
                {product.name}
              </motion.h1>
              <motion.p className="pdp__tagline" {...enter(2)}>
                {product.tagline[lang]}
              </motion.p>

              <motion.dl className="pdp__specs" {...enter(3)}>
                <div>
                  <dt>{t.product.flavor}</dt>
                  <dd>{product.flavor[lang]}</dd>
                </div>
                {product.weightG && (
                  <div>
                    <dt>{t.product.weight}</dt>
                    <dd>{f(t.product.weightValue, { n: product.weightG })}</dd>
                  </div>
                )}
                <div>
                  <dt>{t.product.packaging}</dt>
                  <dd>{product.packaging === 'jar' ? t.product.jar : t.product.pack}</dd>
                </div>
                <div>
                  <dt>{t.product.category}</dt>
                  <dd>{catLabel}</dd>
                </div>
              </motion.dl>

              <motion.p className="pdp__desc" {...enter(4)}>
                {product.description[lang]}
              </motion.p>

              <motion.div className="pdp__buy" {...enter(5)}>
                <QtyControl value={qty} onChange={(n) => setQty(Math.max(1, n))} label={product.name} />
                <AddToCartButton product={product} qty={qty} size="lg" />
              </motion.div>
              <motion.p className="pdp__price-note" {...enter(6)}>
                <Icon name="alert" size={16} /> {t.common.priceOnRequest}. {t.product.priceNote}
                {inCart > 0 && <span className="pdp__incart"> · {f(t.product.inCart, { n: inCart })}</span>}
              </motion.p>

              <motion.button type="button" className="pdp__catalog-btn" onClick={() => setCatalogPage(product.catalogPage)} {...enter(7)}>
                <Icon name="sparkle" size={16} /> {t.product.viewCatalogPage}
              </motion.button>
            </div>
          </div>
        </div>
      </section>

      <section className="pdp-details" aria-label={t.product.features}>
        <div className="container pdp-details__grid">
          <Reveal className="pdp-card pdp-card--wide">
            <h2 className="pdp-card__title">{t.product.features}</h2>
            <ul className="features">
              {product.features.map((feat) => (
                <li key={feat.title.en}>
                  <span className="features__icon" style={{ ['--accent' as string]: product.theme.accent }}>
                    <Icon name={FEATURE_ICON[feat.icon]} size={24} />
                  </span>
                  <span>
                    <strong>{feat.title[lang]}</strong>
                    {feat.text && <span>{feat.text[lang]}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          {product.freeFromClaims && (
            <Reveal className="pdp-card" delay={0.05}>
              <h2 className="pdp-card__title">{t.product.freeFromTitle}</h2>
              <ul className="free-from">
                <li>{t.product.freeFrom.transFat}</li>
                <li>{t.product.freeFrom.colors}</li>
                <li>{t.product.freeFrom.preservatives}</li>
              </ul>
            </Reveal>
          )}

          {isSweet ? (
            <>
              <Reveal className="pdp-card" delay={0.1}>
                <h2 className="pdp-card__title">{t.product.packagingTitle}</h2>
                <p>{f(product.packaging === 'jar' ? t.product.packagingJar : t.product.packagingPack, { n: product.weightG ?? '' })}</p>
                <h2 className="pdp-card__title pdp-card__title--spaced">{t.product.storageTitle}</h2>
                <p>{t.product.storageText}</p>
              </Reveal>
              <Reveal className="pdp-card" delay={0.15}>
                <h2 className="pdp-card__title">{t.home.servingTitle}</h2>
                <ul className="mini-list">
                  <li>
                    <Icon name="milk" size={20} /> <strong>{t.home.serving.milk}</strong> — {t.home.serving.milkText}
                  </li>
                  <li>
                    <Icon name="yogurt" size={20} /> <strong>{t.home.serving.yogurt}</strong> — {t.home.serving.yogurtText}
                  </li>
                  <li>
                    <Icon name="icecream" size={20} /> <strong>{t.home.serving.icecream}</strong> — {t.home.serving.icecreamText}
                  </li>
                </ul>
              </Reveal>
            </>
          ) : (
            <>
              <Reveal className="pdp-card" delay={0.1}>
                <h2 className="pdp-card__title">{t.product.packagingTitle}</h2>
                <p className="pdp-card__mono">{t.product.snackPackText}</p>
                <p>{t.product.weightOnRequest}</p>
              </Reveal>
              <Reveal className="pdp-card" delay={0.15}>
                <h2 className="pdp-card__title">{t.home.occasionsTitle}</h2>
                <ul className="mini-list">
                  <li>
                    <Icon name="tv" size={20} /> {t.home.occasions.movie}
                  </li>
                  <li>
                    <Icon name="people" size={20} /> {t.home.occasions.friends}
                  </li>
                  <li>
                    <Icon name="basket" size={20} /> {t.home.occasions.road}
                  </li>
                </ul>
              </Reveal>
            </>
          )}
        </div>
        <div className="container">
          <p className="decor-note">
            {t.product.decorNote} {t.common.catalogSource}.
          </p>
        </div>
      </section>

      <section className="related" aria-labelledby="related-title">
        <div className="container">
          <Reveal className="section-head">
            <h2 id="related-title" className="section-title section-title--sm">
              {t.product.related}
            </h2>
          </Reveal>
          <div className="grid grid--3">
            {related.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.07}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <div className="center-row">
            <Link to={`/${product.category}`} className="btn btn--outline">
              <Icon name="arrowLeft" size={16} /> {f(t.product.backTo, { category: catLabel })}
            </Link>
          </div>
        </div>
      </section>

      <CatalogLightbox page={catalogPage} onChange={setCatalogPage} single />
    </>
  );
}
