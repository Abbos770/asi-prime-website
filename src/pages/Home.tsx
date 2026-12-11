import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Icon, type IconName } from '../components/Icon';
import { Reveal } from '../components/Reveal';
import { ProductStage } from '../components/ProductStage';
import { ProductCard } from '../components/ProductCard';
import { AddToCartButton } from '../components/AddToCartButton';
import { GoldFlake } from '../components/decor/pieces';
import { useI18n } from '../i18n/I18nProvider';
import { useSeo } from '../hooks/useSeo';
import { productPath, productsByCategory } from '../data/products';
import { SITE } from '../config/site';

const sweets = productsByCategory('sweets');
const snacks = productsByCategory('snacks');

export default function Home() {
  const { t } = useI18n();
  useSeo({
    description: t.meta.homeDesc,
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE.name,
      url: typeof window !== 'undefined' ? window.location.origin : undefined,
      logo: typeof window !== 'undefined' ? `${window.location.origin}/images/brand/logo.png` : undefined,
      telephone: SITE.phoneE164,
      ...(SITE.instagramUrl ? { sameAs: [SITE.instagramUrl] } : {}),
    },
  });

  return (
    <>
      <Hero />
      <ValuesStrip />
      <FlavorCollection />
      <SnacksShowcase />
      <Serving />
      <PartnerBand />
    </>
  );
}

/* ------------------------------------------------------------------ */

function Hero() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '18%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduced ? '0%' : '40%']);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduced ? 1 : 0]);

  const item = (i: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y: 30 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, delay: 0.25 + i * 0.12, ease: [0.2, 0.7, 0.2, 1] as const },
        };

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__aurora" />
        <div className="hero__grain" />
        {!reduced &&
          Array.from({ length: 14 }).map((_, i) => (
            <span key={i} className="hero__flake" style={{ ['--i' as string]: i, left: `${(i * 41 + 5) % 100}%` }}>
              <GoldFlake />
            </span>
          ))}
      </div>

      <div className="container hero__grid">
        <motion.div className="hero__copy" style={{ y: textY, opacity: fade }}>
          <motion.p className="eyebrow" {...item(0)}>
            <span className="eyebrow__line" /> {t.home.eyebrow}
          </motion.p>
          <motion.h1 id="hero-title" className="hero__title" {...item(1)}>
            {t.home.heroTitle}
          </motion.h1>
          <motion.p className="hero__text" {...item(2)}>
            {t.home.heroText}
          </motion.p>
          <motion.div className="hero__ctas" {...item(3)}>
            <Link to="/sweets" className="btn btn--gold btn--lg">
              {t.home.ctaSweets} <Icon name="arrowRight" size={18} />
            </Link>
            <Link to="/snacks" className="btn btn--outline btn--lg">
              {t.home.ctaSnacks}
            </Link>
          </motion.div>
          <motion.div className="hero__links" {...item(4)}>
            <Link to="/about">
              {t.home.ctaAbout} <Icon name="arrowRight" size={14} />
            </Link>
            <Link to="/contacts">
              {t.home.ctaContacts} <Icon name="arrowRight" size={14} />
            </Link>
          </motion.div>
        </motion.div>

        <motion.div className="hero__visual" style={{ y: imgY }}>
          <motion.div
            className="hero__stage"
            initial={reduced ? false : { opacity: 0, scale: 0.94, filter: 'blur(12px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.4, delay: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="hero__halo" aria-hidden="true" />
            <img
              src="/images/brand/lineup.webp"
              width={1023}
              height={690}
              alt="A.S.I PRIME — Premium Corn Balls & ASI Premium"
              fetchPriority="high"
              decoding="async"
            />
            <div className="hero__arc" aria-hidden="true" />
          </motion.div>
        </motion.div>
      </div>

      <a href="#values" className="hero__scroll" aria-label={t.home.scroll}>
        <span className="hero__mouse" aria-hidden="true">
          <span />
        </span>
      </a>
    </section>
  );
}

/* ------------------------------------------------------------------ */

const VALUES: { key: keyof ReturnType<typeof useI18n>['t']['home']['values']; icon: IconName }[] = [
  { key: 'quality', icon: 'grain' },
  { key: 'natural', icon: 'leaf' },
  { key: 'certified', icon: 'shield' },
  { key: 'safe', icon: 'people' },
];

function ValuesStrip() {
  const { t } = useI18n();
  return (
    <section id="values" className="values" aria-labelledby="values-title">
      <div className="container">
        <Reveal>
          <h2 id="values-title" className="values__title">
            {t.home.valuesTitle}
          </h2>
        </Reveal>
        <ul className="values__list">
          {VALUES.map((v, i) => (
            <Reveal as="li" key={v.key} delay={i * 0.08} className="values__item">
              <span className="values__icon">
                <Icon name={v.icon} size={28} />
              </span>
              <span>{t.home.values[v.key]}</span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function FlavorCollection() {
  const { t, lang, f } = useI18n();
  const [idx, setIdx] = useState(0);
  const product = sweets[idx];
  const reduced = useReducedMotion();

  return (
    <section
      className={`collection collection--${product.theme.tone}`}
      style={{ ['--c-center' as string]: product.theme.center, ['--c-edge' as string]: product.theme.edge, ['--accent' as string]: product.theme.accent }}
      aria-labelledby="collection-title"
    >
      <div className="collection__bg" aria-hidden="true" />
      <div className="container">
        <Reveal className="section-head section-head--center">
          <p className="eyebrow eyebrow--center">{t.home.sweetsEyebrow}</p>
          <h2 id="collection-title" className="section-title">
            {t.home.sweetsTitle}
          </h2>
          <p className="section-lead">{t.home.sweetsText}</p>
        </Reveal>

        <div className="collection__tabs" role="tablist" aria-label={t.home.sweetsTitle}>
          {sweets.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              id={`flavor-tab-${i}`}
              aria-selected={i === idx}
              aria-controls="flavor-panel"
              className={`collection__tab${i === idx ? ' is-active' : ''}`}
              onClick={() => setIdx(i)}
              style={{ ['--tab-c' as string]: p.theme.center }}
            >
              <span className="collection__dot" aria-hidden="true" />
              {p.flavor[lang]}
              {p.weightG && <small>{f(t.product.weightValue, { n: p.weightG })}</small>}
            </button>
          ))}
        </div>

        <div id="flavor-panel" role="tabpanel" aria-labelledby={`flavor-tab-${idx}`} className="collection__panel">
          <ProductStage product={product} playKey={product.id} className="collection__stage" />
          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              className="collection__info"
              initial={reduced ? false : { opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: -20 }}
              transition={{ duration: 0.45 }}
            >
              <p className="collection__tagline">{product.tagline[lang]}</p>
              <h3 className="collection__name">{product.name}</h3>
              <p className="collection__spec">
                {t.product.flavor}: <strong>{product.flavor[lang]}</strong>
                {product.weightG && (
                  <>
                    {' · '}
                    {t.product.weight}: <strong>{f(t.product.weightValue, { n: product.weightG })}</strong>
                  </>
                )}
              </p>
              <p className="collection__desc">{product.description[lang]}</p>
              <div className="collection__actions">
                <AddToCartButton product={product} />
                <Link to={productPath(product)} className="btn btn--ghost">
                  {t.product.viewDetails} <Icon name="arrowRight" size={16} />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function SnacksShowcase() {
  const { t } = useI18n();
  return (
    <section className="snacks-show" aria-labelledby="snacks-title">
      <div className="snacks-show__smoke" aria-hidden="true" />
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">
            <span className="eyebrow__line" /> {t.home.snacksEyebrow}
          </p>
          <h2 id="snacks-title" className="section-title">
            {t.home.snacksTitle}
          </h2>
          <p className="section-lead">{t.home.snacksText}</p>
        </Reveal>
        <div className="grid grid--4">
          {snacks.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
        <Reveal className="center-row">
          <Link to="/snacks" className="btn btn--outline">
            {t.home.viewAll} <Icon name="arrowRight" size={16} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Serving() {
  const { t } = useI18n();
  const serving: { icon: IconName; title: string; text: string }[] = [
    { icon: 'milk', title: t.home.serving.milk, text: t.home.serving.milkText },
    { icon: 'yogurt', title: t.home.serving.yogurt, text: t.home.serving.yogurtText },
    { icon: 'icecream', title: t.home.serving.icecream, text: t.home.serving.icecreamText },
  ];
  const occasions: { icon: IconName; text: string }[] = [
    { icon: 'tv', text: t.home.occasions.movie },
    { icon: 'people', text: t.home.occasions.friends },
    { icon: 'basket', text: t.home.occasions.road },
    { icon: 'leaf', text: t.home.occasions.family },
  ];
  return (
    <section className="serving" aria-label={`${t.home.servingTitle} / ${t.home.occasionsTitle}`}>
      <div className="container serving__grid">
        <Reveal className="serving__card">
          <h2 className="serving__title">{t.home.servingTitle}</h2>
          <p className="serving__sub">Premium Corn Balls</p>
          <ul className="serving__list">
            {serving.map((s) => (
              <li key={s.title}>
                <span className="serving__icon">
                  <Icon name={s.icon} size={26} />
                </span>
                <span>
                  <strong>{s.title}</strong>
                  {s.text}
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal className="serving__card serving__card--dark" delay={0.1}>
          <h2 className="serving__title">{t.home.occasionsTitle}</h2>
          <p className="serving__sub">ASI Premium</p>
          <ul className="serving__list">
            {occasions.map((o) => (
              <li key={o.text}>
                <span className="serving__icon">
                  <Icon name={o.icon} size={26} />
                </span>
                <span>{o.text}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function PartnerBand() {
  const { t } = useI18n();
  const items: { icon: IconName; text: string }[] = [
    { icon: 'truck', text: t.contacts.partners.distributors },
    { icon: 'box', text: t.contacts.partners.wholesale },
    { icon: 'store', text: t.contacts.partners.retail },
    { icon: 'basket', text: t.contacts.partners.supermarkets },
    { icon: 'globe', text: t.contacts.partners.importExport },
  ];
  return (
    <section className="partner-band" aria-labelledby="partner-title">
      <div className="container">
        <Reveal className="partner-band__made">
          <Icon name="leaf" size={20} />
          <span>{t.home.madeInTitle}</span>
          <span className="partner-band__sep" aria-hidden="true" />
          <Icon name="globe" size={20} />
          <span>{t.home.madeInText}</span>
        </Reveal>
        <Reveal className="partner-band__box">
          <h2 id="partner-title" className="partner-band__title">
            {t.home.partnerTitle}
          </h2>
          <p className="partner-band__text">{t.home.partnerText}</p>
          <ul className="partner-band__list">
            {items.map((it) => (
              <li key={it.text}>
                <span className="partner-band__icon">
                  <Icon name={it.icon} size={26} />
                </span>
                {it.text}
              </li>
            ))}
          </ul>
          <div className="partner-band__actions">
            <Link to="/contacts#partnership" className="btn btn--gold btn--lg">
              {t.home.partnerCta} <Icon name="arrowRight" size={18} />
            </Link>
            <a href={SITE.catalogPdf} className="btn btn--outline btn--lg" download>
              <Icon name="download" size={18} /> {t.common.downloadCatalog}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
