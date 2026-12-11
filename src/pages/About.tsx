import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Reveal } from '../components/Reveal';
import { Icon, type IconName } from '../components/Icon';
import { Logo } from '../components/Logo';
import { CatalogLightbox, CATALOG_PAGES } from '../components/CatalogLightbox';
import { useI18n } from '../i18n/I18nProvider';
import { useSeo } from '../hooks/useSeo';
import { products, productsByCategory, productPath } from '../data/products';
import { SITE } from '../config/site';

export default function About() {
  const { t, f, lang } = useI18n();
  const reduced = useReducedMotion();
  const [page, setPage] = useState<number | null>(null);
  useSeo({ title: t.meta.aboutTitle, description: t.meta.aboutDesc, path: '/about' });

  const values: { icon: IconName; title: string; text: string }[] = [
    { icon: 'grain', title: t.about.values.quality, text: t.about.values.qualityText },
    { icon: 'leaf', title: t.about.values.natural, text: t.about.values.naturalText },
    { icon: 'shield', title: t.about.values.trust, text: t.about.values.trustText },
    { icon: 'people', title: t.about.values.care, text: t.about.values.careText },
  ];
  const swatches = [...new Map(products.map((p) => [p.decor, p])).values()];

  return (
    <>
      <section className="page-hero page-hero--about" aria-labelledby="about-title">
        <div className="container about-hero">
          <div>
            <motion.p className="eyebrow" initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="eyebrow__line" /> {t.about.eyebrow}
            </motion.p>
            <motion.h1 id="about-title" className="page-hero__title" initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
              {t.about.title}
            </motion.h1>
            <motion.p className="page-hero__lead" initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
              {t.about.lead}
            </motion.p>
          </div>
          <motion.div className="about-hero__logo" initial={reduced ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.2 }}>
            <div className="about-hero__ring" aria-hidden="true" />
            <Logo eager />
          </motion.div>
        </div>
      </section>

      <section className="about-block">
        <div className="container about-split">
          <Reveal>
            <h2 className="section-title section-title--sm">{t.about.identityTitle}</h2>
            <p className="prose">{t.about.identityText}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="swatches" aria-label={t.about.identityTitle}>
              <li className="swatch swatch--navy">
                <span /> Navy
              </li>
              <li className="swatch swatch--gold">
                <span /> Gold
              </li>
              {swatches.map((p) => (
                <li key={p.decor} className="swatch">
                  <span style={{ background: `radial-gradient(circle at 35% 30%, ${p.theme.center}, ${p.theme.edge})` }} />
                  {p.flavor[lang]}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="about-block about-block--dark">
        <div className="container">
          <Reveal className="section-head section-head--center">
            <h2 className="section-title section-title--sm">{t.about.rangeTitle}</h2>
          </Reveal>
          <div className="range">
            <Reveal className="range__card">
              <div className="range__imgs">
                {productsByCategory('sweets').map((p) => (
                  <Link key={p.id} to={productPath(p)} aria-label={`${p.name} — ${p.flavor[lang]}`}>
                    <img src={p.image.src} alt="" width={p.image.width} height={p.image.height} loading="lazy" />
                  </Link>
                ))}
              </div>
              <h3>{t.about.rangeSweets}</h3>
              <p>{t.about.rangeSweetsText}</p>
              <Link to="/sweets" className="btn btn--outline btn--sm">
                {t.nav.sweets} <Icon name="arrowRight" size={16} />
              </Link>
            </Reveal>
            <Reveal className="range__card" delay={0.1}>
              <div className="range__imgs range__imgs--snacks">
                {productsByCategory('snacks').map((p) => (
                  <Link key={p.id} to={productPath(p)} aria-label={p.name}>
                    <img src={p.image.src} alt="" width={p.image.width} height={p.image.height} loading="lazy" />
                  </Link>
                ))}
              </div>
              <h3>{t.about.rangeSnacks}</h3>
              <p>{t.about.rangeSnacksText}</p>
              <Link to="/snacks" className="btn btn--outline btn--sm">
                {t.nav.snacks} <Icon name="arrowRight" size={16} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="about-block">
        <div className="container about-split">
          <Reveal>
            <h2 className="section-title section-title--sm">{t.about.qualityTitle}</h2>
            <p className="prose">{t.about.qualityText}</p>
          </Reveal>
          <Reveal className="pdp-card" delay={0.1}>
            <h3 className="pdp-card__title">{t.about.freeFromTitle}</h3>
            <ul className="free-from">
              <li>{t.product.freeFrom.transFat}</li>
              <li>{t.product.freeFrom.colors}</li>
              <li>{t.product.freeFrom.preservatives}</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="about-block about-block--tint">
        <div className="container">
          <Reveal className="section-head section-head--center">
            <h2 className="section-title section-title--sm">{t.about.valuesTitle}</h2>
          </Reveal>
          <ul className="value-cards">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={i * 0.07} className="value-card">
                <span className="value-card__icon">
                  <Icon name={v.icon} size={28} />
                </span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="about-block">
        <div className="container">
          <Reveal className="section-head">
            <h2 className="section-title section-title--sm">{t.about.catalogTitle}</h2>
            <p className="section-lead">{t.about.catalogText}</p>
          </Reveal>
          <ul className="catalog-grid">
            {Array.from({ length: CATALOG_PAGES }, (_, i) => i + 1).map((n) => (
              <li key={n}>
                <button type="button" onClick={() => setPage(n)} aria-label={`${t.about.openPage}: ${f(t.product.catalogPageAlt, { n })}`}>
                  <img src={`/images/catalog/page-${n}.webp`} alt="" loading="lazy" width={1024} height={1536} />
                  <span>
                    {t.about.pageLabel} {n}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="center-row">
            <a className="btn btn--gold" href={SITE.catalogPdf} download>
              <Icon name="download" size={18} /> {t.common.downloadCatalog}
            </a>
          </div>
        </div>
      </section>

      <section className="about-block about-block--dark">
        <Reveal className="container cta-band">
          <div>
            <h2 className="section-title section-title--sm">{t.contacts.partnerTitle}</h2>
            <p className="section-lead">{t.home.partnerText}</p>
          </div>
          <Link to="/contacts#partnership" className="btn btn--gold btn--lg">
            {t.home.partnerCta} <Icon name="arrowRight" size={18} />
          </Link>
        </Reveal>
      </section>

      <CatalogLightbox page={page} onChange={setPage} />
    </>
  );
}
