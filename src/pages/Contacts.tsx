import { useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Reveal } from '../components/Reveal';
import { Icon, type IconName } from '../components/Icon';
import { InquiryForm, INQUIRY_TYPES, type InquiryType } from '../components/InquiryForm';
import { useI18n } from '../i18n/I18nProvider';
import { useSeo } from '../hooks/useSeo';
import { SITE, telHref } from '../config/site';

export default function Contacts() {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const [params] = useSearchParams();
  const { hash, key } = useLocation();
  const q = params.get('inquiry');
  const initialType: InquiryType | '' = (INQUIRY_TYPES as readonly string[]).includes(q ?? '') ? (q as InquiryType) : '';

  useSeo({
    title: t.meta.contactsTitle,
    description: t.meta.contactsDesc,
    path: '/contacts',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: t.meta.contactsTitle,
      mainEntity: { '@type': 'Organization', name: SITE.name, telephone: SITE.phoneE164, ...(SITE.instagramUrl ? { sameAs: [SITE.instagramUrl] } : {}) },
    },
  });

  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }), 120);
    return () => window.clearTimeout(id);
  }, [hash, key, reduced]);

  const partners: { icon: IconName; title: string; text: string; type: InquiryType }[] = [
    { icon: 'truck', title: t.contacts.partners.distributors, text: t.contacts.partners.distributorsText, type: 'distribution' },
    { icon: 'box', title: t.contacts.partners.wholesale, text: t.contacts.partners.wholesaleText, type: 'wholesale' },
    { icon: 'store', title: t.contacts.partners.retail, text: t.contacts.partners.retailText, type: 'retail' },
    { icon: 'basket', title: t.contacts.partners.supermarkets, text: t.contacts.partners.supermarketsText, type: 'supermarket' },
    { icon: 'globe', title: t.contacts.partners.importExport, text: t.contacts.partners.importExportText, type: 'importExport' },
  ];

  return (
    <>
      <section className="page-hero page-hero--contacts" aria-labelledby="contacts-title">
        <div className="container page-hero__inner">
          <motion.p className="eyebrow" initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="eyebrow__line" /> {t.contacts.eyebrow}
          </motion.p>
          <motion.h1 id="contacts-title" className="page-hero__title" initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
            {t.contacts.title}
          </motion.h1>
          <motion.p className="page-hero__lead" initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
            {t.contacts.lead}
          </motion.p>
          <motion.div className="contact-cards" initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}>
            <a className="contact-card" href={telHref}>
              <span className="contact-card__icon">
                <Icon name="phone" size={26} />
              </span>
              <span>
                <small>{t.contacts.phoneLabel}</small>
                <strong>{SITE.phoneDisplay}</strong>
                <em>
                  {t.contacts.callNow} <Icon name="arrowRight" size={14} />
                </em>
              </span>
            </a>
            {SITE.instagramUrl && (
              <a className="contact-card" href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer">
                <span className="contact-card__icon">
                  <Icon name="instagram" size={26} />
                </span>
                <span>
                  <small>{t.contacts.instagramLabel}</small>
                  <strong>Instagram</strong>
                  <em>
                    {t.contacts.followUs} <Icon name="arrowRight" size={14} />
                  </em>
                </span>
              </a>
            )}
          </motion.div>
        </div>
      </section>

      <section id="partnership" className="partners" aria-labelledby="partners-title">
        <div className="container">
          <Reveal className="section-head section-head--center">
            <p className="eyebrow eyebrow--center">{t.contacts.partnerEyebrow}</p>
            <h2 id="partners-title" className="section-title">
              {t.contacts.partnerTitle}
            </h2>
            <p className="section-lead">{t.contacts.partnerLead}</p>
          </Reveal>
          <ul className="partner-cards">
            {partners.map((p, i) => (
              <Reveal as="li" key={p.type} delay={i * 0.06} className="partner-card">
                <span className="partner-card__icon">
                  <Icon name={p.icon} size={30} />
                </span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <Link to={{ search: `?inquiry=${p.type}`, hash: 'inquiry' }} replace className="link-gold">
                  {t.contacts.partnerCta} <Icon name="arrowRight" size={14} />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section id="inquiry" className="inquiry-section" aria-labelledby="inquiry-title">
        <div className="container inquiry-section__grid">
          <Reveal className="inquiry-section__intro">
            <h2 id="inquiry-title" className="section-title section-title--sm">
              {t.contacts.formTitle}
            </h2>
            <p className="section-lead">{t.contacts.formLead}</p>
            <a className="inquiry-section__phone" href={telHref}>
              <Icon name="phone" size={20} /> {SITE.phoneDisplay}
            </a>
          </Reveal>
          <Reveal delay={0.1}>
            <InquiryForm initialType={initialType} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
