import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { CornBall, GrillChunk, CheeseCube, ChocolateChunk, Strawberry, CaramelCube, BananaSlice, SalamiSlice, OnionRing } from '../components/decor/pieces';
import { useI18n } from '../i18n/I18nProvider';
import { useSeo } from '../hooks/useSeo';
import { productPath, productsByCategory, type Category as Cat } from '../data/products';

type Filter = 'all' | 'jar' | 'pack';

export default function Category({ category }: { category: Cat }) {
  const { t, p, lang } = useI18n();
  const reduced = useReducedMotion();
  const all = productsByCategory(category);
  const [filter, setFilter] = useState<Filter>('all');
  const list = useMemo(() => (filter === 'all' ? all : all.filter((x) => x.packaging === filter)), [all, filter]);
  const isSweets = category === 'sweets';

  useSeo({
    title: isSweets ? t.meta.sweetsTitle : t.meta.snacksTitle,
    description: isSweets ? t.meta.sweetsDesc : t.meta.snacksDesc,
    path: `/${category}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: isSweets ? t.meta.sweetsTitle : t.meta.snacksTitle,
      itemListElement: all.map((x, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: window.location.origin + productPath(x),
        name: `${x.name}${x.weightG ? ` ${x.weightG} g` : ''} — ${x.flavor[lang]}`,
      })),
    },
  });

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: t.category.filterAll },
    { key: 'jar', label: t.category.filterJar },
    { key: 'pack', label: t.category.filterPack },
  ];

  return (
    <>
      <section className={`page-hero page-hero--${category}`} aria-labelledby="cat-title">
        <div className="page-hero__decor" aria-hidden="true">
          {isSweets ? (
            <>
              <ChocolateChunk className="ph-piece ph-piece--1" />
              <Strawberry className="ph-piece ph-piece--2" />
              <CaramelCube className="ph-piece ph-piece--3" />
              <BananaSlice className="ph-piece ph-piece--4" />
              <CornBall tone="caramel" className="ph-piece ph-piece--5" />
              <CornBall tone="chocolate" className="ph-piece ph-piece--6" />
            </>
          ) : (
            <>
              <SalamiSlice className="ph-piece ph-piece--1" />
              <CheeseCube className="ph-piece ph-piece--2" />
              <GrillChunk className="ph-piece ph-piece--3" />
              <OnionRing className="ph-piece ph-piece--4" />
              <CornBall tone="puff" className="ph-piece ph-piece--5" />
              <CornBall tone="cheese" className="ph-piece ph-piece--6" />
            </>
          )}
        </div>
        <div className="container page-hero__inner">
          <motion.p className="eyebrow" initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="eyebrow__line" /> {isSweets ? t.category.sweetsEyebrow : t.category.snacksEyebrow}
          </motion.p>
          <motion.h1 id="cat-title" className="page-hero__title" initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
            {isSweets ? t.category.sweetsTitle : t.category.snacksTitle}
          </motion.h1>
          <motion.p className="page-hero__lead" initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
            {isSweets ? t.category.sweetsLead : t.category.snacksLead}
          </motion.p>
        </div>
      </section>

      <section className="catalog-section" aria-label={isSweets ? t.category.sweetsTitle : t.category.snacksTitle}>
        <div className="container">
          <div className="catalog-toolbar">
            {isSweets ? (
              <div className="chips" role="group" aria-label={t.product.packaging}>
                {filters.map((fl) => (
                  <button key={fl.key} type="button" className={`chip${filter === fl.key ? ' is-active' : ''}`} aria-pressed={filter === fl.key} onClick={() => setFilter(fl.key)}>
                    {fl.label}
                  </button>
                ))}
              </div>
            ) : (
              <span />
            )}
            <p className="catalog-toolbar__count" aria-live="polite">
              {p(t.category.count, list.length)}
            </p>
          </div>

          <motion.div layout={!reduced} className={`grid ${isSweets ? 'grid--3' : 'grid--4'}`}>
            <AnimatePresence mode="popLayout">
              {list.map((prod, i) => (
                <motion.div
                  key={prod.id}
                  layout={!reduced}
                  initial={reduced ? false : { opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.45, delay: reduced ? 0 : i * 0.06 }}
                >
                  <ProductCard product={prod} eager={i < 3} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          <Reveal className="catalog-note">
            <p>
              {t.common.priceOnRequest}. {t.product.priceNote}
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
