import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from './Icon';
import { useI18n } from '../i18n/I18nProvider';
import { useCart } from '../state/cart';
import { useUi } from '../state/ui';
import { SITE, telHref } from '../config/site';
import { useAuth } from '../state/auth';

export const INQUIRY_TYPES = ['quote', 'distribution', 'wholesale', 'retail', 'supermarket', 'importExport', 'other'] as const;
export type InquiryType = (typeof INQUIRY_TYPES)[number];

interface Values { name: string; phone: string; email: string; company: string; type: InquiryType | ''; message: string; website: string }
type Errors = Partial<Record<'name' | 'phone' | 'email' | 'type' | 'message', string>>;
type Status = 'idle' | 'sending' | 'success' | 'error' | 'not-configured';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function phoneIsValid(raw: string): boolean {
  if (!/^[+\d\s()-]+$/.test(raw.trim())) return false;
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('998')) return digits.length === 12;
  return digits.length >= 9 && digits.length <= 15;
}

export function InquiryForm({ initialType = '' }: { initialType?: InquiryType | '' }) {
  const { t, lang } = useI18n();
  const { lines, clear } = useCart();
  const { setCartOpen } = useUi();
  const auth = useAuth();
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>({ name: '', phone: '', email: '', company: '', type: initialType, message: '', website: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState<'' | 'ok' | 'fail'>('');

  useEffect(() => {
    if (initialType) setValues((v) => ({ ...v, type: initialType }));
  }, [initialType]);

  // Signed-in customers: fill empty contact fields from their profile.
  useEffect(() => {
    const pr = auth.profile;
    if (!pr) return;
    setValues((v) => ({
      ...v,
      name: v.name || pr.name,
      phone: v.phone || pr.phone,
      email: v.email || pr.email,
      company: v.company || pr.company,
    }));
  }, [auth.profile]);

  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status === 'idle' || status === 'sending') return;
    const id = window.setTimeout(() => boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    return () => window.clearTimeout(id);
  }, [status]);

  const includeCart = values.type === 'quote' && lines.length > 0;

  const validate = (v: Values): Errors => {
    const e: Errors = {};
    if (v.name.trim().length < 2) e.name = t.contacts.errors.nameRequired;
    if (!v.phone.trim()) e.phone = t.contacts.errors.phoneRequired;
    else if (!phoneIsValid(v.phone)) e.phone = t.contacts.errors.phoneInvalid;
    if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = t.contacts.errors.emailInvalid;
    if (!v.type) e.type = t.contacts.errors.typeRequired;
    const minMsg = v.type === 'quote' && lines.length ? 0 : 10;
    if (v.message.trim().length < minMsg) e.message = t.contacts.errors.messageRequired;
    return e;
  };

  // live re-validation of touched fields (also re-translates messages on language change)
  useEffect(() => {
    const all = validate(values);
    setErrors(Object.fromEntries(Object.entries(all).filter(([k]) => touched[k])) as Errors);
  }, [values, touched, lang, lines.length]);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const blur = (k: string) => () => setTouched((tt) => ({ ...tt, [k]: true }));

  const cartSummary = useMemo(
    () =>
      lines.map((l) => ({
        id: l.id,
        name: l.product.name,
        flavor: l.product.flavor[lang],
        weight: l.product.weightG ? `${l.product.weightG} g` : null,
        qty: l.qty,
      })),
    [lines, lang],
  );

  const plainText = useMemo(() => {
    const L = t.contacts.fields;
    const rows = [
      `A.S.I PRIME — ${t.contacts.formTitle}`,
      `${L.name}: ${values.name.trim()}`,
      `${L.phone}: ${values.phone.trim()}`,
      values.email.trim() && `${L.email}: ${values.email.trim()}`,
      values.company.trim() && `${L.company}: ${values.company.trim()}`,
      values.type && `${L.type}: ${t.contacts.types[values.type]}`,
      includeCart && `\n${t.cart.title}:\n${cartSummary.map((c) => `• ${c.name}${c.weight ? ` ${c.weight}` : ''} (${c.flavor}) × ${c.qty}`).join('\n')}`,
      values.message.trim() && `\n${L.message}:\n${values.message.trim()}`,
    ];
    return rows.filter(Boolean).join('\n');
  }, [values, includeCart, cartSummary, t]);

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    const all = validate(values);
    setTouched({ name: true, phone: true, email: true, type: true, message: true });
    setErrors(all);
    if (Object.keys(all).length) {
      const first = Object.keys(all)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (values.website) return; // honeypot: silently ignore bots

    setStatus('sending');
    const record = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email.trim() || null,
      company: values.company.trim() || null,
      type: values.type,
      message: values.message.trim(),
      cart: includeCart ? cartSummary : [],
      language: lang,
      page: window.location.href,
    };

    // 1) Save to Firestore (when Firebase is configured) and 2) notify Telegram, in parallel.
    const saved = auth.recordInquiry(record);
    const notified = (async (): Promise<'ok' | 'off' | 'fail'> => {
      if (!SITE.inquiryEndpoint) return 'off';
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 15000);
      try {
        const res = await fetch(SITE.inquiryEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...record, submittedAt: new Date().toISOString(), text: plainText }),
          signal: ctrl.signal,
        });
        if (res.ok) return 'ok';
        // No relay on this host, or it has no Telegram credentials yet.
        const info = (await res.json().catch(() => null)) as { error?: string } | null;
        if (res.status === 404 || res.status === 405 || res.status === 501 || info?.error === 'not_configured') return 'off';
        return 'fail';
      } catch {
        return 'fail';
      } finally {
        window.clearTimeout(timer);
      }
    })();

    const [stored, sent] = await Promise.all([saved, notified]);
    if (stored || sent === 'ok') {
      if (includeCart) clear();
      setStatus('success');
    } else if (!auth.enabled && sent === 'off') {
      setStatus('not-configured');
    } else {
      setStatus('error');
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
  };

  const reset = () => {
    setValues({ name: '', phone: '', email: '', company: '', type: '', message: '', website: '' });
    setTouched({});
    setErrors({});
    setStatus('idle');
    setCopied('');
  };

  const fid = (k: string) => `${uid}-${k}`;
  const errId = (k: string) => `${uid}-${k}-err`;
  const fieldProps = (k: keyof Errors) => ({
    id: fid(k),
    name: k,
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? errId(k) : undefined,
    onBlur: blur(k),
  });
  const Err = ({ k }: { k: keyof Errors }) =>
    errors[k] ? (
      <p className="field__error" id={errId(k)}>
        <Icon name="alert" size={14} /> {errors[k]}
      </p>
    ) : null;

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="inquiry" ref={boxRef}>
      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div key="ok" className="inquiry__result inquiry__result--ok" role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <span className="inquiry__result-icon">
              <Icon name="check" size={30} />
            </span>
            <h3>{t.contacts.successTitle}</h3>
            <p>{t.contacts.successText}</p>
            <button type="button" className="btn btn--ghost" onClick={reset}>
              {t.contacts.newInquiry}
            </button>
          </motion.div>
        ) : status === 'not-configured' ? (
          <motion.div key="nc" className="inquiry__result" role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <span className="inquiry__result-icon inquiry__result-icon--info">
              <Icon name="alert" size={30} />
            </span>
            <h3>{t.contacts.notConfiguredTitle}</h3>
            <p>{t.contacts.notConfiguredText}</p>
            <textarea className="inquiry__text" readOnly value={plainText} rows={Math.min(14, plainText.split('\n').length + 1)} aria-label={t.contacts.formTitle} onFocus={(e) => e.currentTarget.select()} />
            <div className="inquiry__result-actions">
              <button type="button" className="btn btn--gold" onClick={copy}>
                <Icon name={copied === 'ok' ? 'check' : 'copy'} size={18} /> {copied === 'ok' ? t.contacts.copied : t.contacts.copy}
              </button>
              <a className="btn btn--ghost" href={telHref}>
                <Icon name="phone" size={18} /> {SITE.phoneDisplay}
              </a>
            </div>
            {copied === 'fail' && <p className="field__error">{t.contacts.copyFailed}</p>}
            <button type="button" className="link-btn" onClick={() => setStatus('idle')}>
              <Icon name="arrowLeft" size={14} /> {t.common.back}
            </button>
          </motion.div>
        ) : (
          <motion.form key="form" ref={formRef} className="form" noValidate onSubmit={submit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {status === 'error' && (
              <div className="form__alert" role="alert">
                <Icon name="alert" size={20} />
                <div>
                  <strong>{t.contacts.errorTitle}</strong>
                  <p>{t.contacts.errorText}</p>
                </div>
              </div>
            )}
            {hasErrors && status !== 'error' && touched.message && (
              <p className="form__summary" role="alert">
                {t.contacts.errors.summary}
              </p>
            )}

            <div className="form__row">
              <div className={`field${errors.name ? ' has-error' : ''}`}>
                <label htmlFor={fid('name')}>
                  {t.contacts.fields.name} <span className="field__req" aria-hidden="true">*</span>
                </label>
                <input {...fieldProps('name')} type="text" autoComplete="name" value={values.name} onChange={set('name')} placeholder={t.contacts.placeholders.name} required maxLength={120} />
                <Err k="name" />
              </div>
              <div className={`field${errors.phone ? ' has-error' : ''}`}>
                <label htmlFor={fid('phone')}>
                  {t.contacts.fields.phone} <span className="field__req" aria-hidden="true">*</span>
                </label>
                <input {...fieldProps('phone')} type="tel" autoComplete="tel" inputMode="tel" value={values.phone} onChange={set('phone')} placeholder={t.contacts.placeholders.phone} required maxLength={24} />
                <Err k="phone" />
              </div>
            </div>

            <div className="form__row">
              <div className={`field${errors.email ? ' has-error' : ''}`}>
                <label htmlFor={fid('email')}>
                  {t.contacts.fields.email} <span className="field__opt">({t.contacts.fields.optional})</span>
                </label>
                <input {...fieldProps('email')} type="email" autoComplete="email" value={values.email} onChange={set('email')} placeholder={t.contacts.placeholders.email} maxLength={160} />
                <Err k="email" />
              </div>
              <div className="field">
                <label htmlFor={fid('company')}>
                  {t.contacts.fields.company} <span className="field__opt">({t.contacts.fields.optional})</span>
                </label>
                <input id={fid('company')} name="company" type="text" autoComplete="organization" value={values.company} onChange={set('company')} placeholder={t.contacts.placeholders.company} maxLength={160} />
              </div>
            </div>

            <div className={`field${errors.type ? ' has-error' : ''}`}>
              <label htmlFor={fid('type')}>
                {t.contacts.fields.type} <span className="field__req" aria-hidden="true">*</span>
              </label>
              <div className="select">
                <select {...fieldProps('type')} value={values.type} onChange={set('type')} required>
                  <option value="">{t.contacts.types.select}</option>
                  {INQUIRY_TYPES.map((k) => (
                    <option key={k} value={k}>
                      {t.contacts.types[k]}
                    </option>
                  ))}
                </select>
                <Icon name="chevronDown" size={18} />
              </div>
              <Err k="type" />
            </div>

            {includeCart && (
              <div className="form__cart">
                <p className="form__cart-title">
                  <Icon name="cart" size={18} /> {t.contacts.cartAttached}
                </p>
                <ul>
                  {cartSummary.map((c) => (
                    <li key={c.id}>
                      <span>
                        {c.name}
                        {c.weight ? ` · ${c.weight}` : ''} <em>({c.flavor})</em>
                      </span>
                      <strong>× {c.qty}</strong>
                    </li>
                  ))}
                </ul>
                <button type="button" className="link-btn" onClick={() => setCartOpen(true)}>
                  {t.contacts.editCart}
                </button>
              </div>
            )}

            <div className={`field${errors.message ? ' has-error' : ''}`}>
              <label htmlFor={fid('message')}>
                {t.contacts.fields.message} {!includeCart && <span className="field__req" aria-hidden="true">*</span>}
              </label>
              <textarea {...fieldProps('message')} rows={5} value={values.message} onChange={set('message')} placeholder={t.contacts.placeholders.message} maxLength={3000} />
              <Err k="message" />
            </div>

            {/* honeypot */}
            <div className="hp" aria-hidden="true">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
              </label>
            </div>

            <div className="form__submit">
              <button type="submit" className="btn btn--gold btn--lg" disabled={status === 'sending'}>
                {status === 'sending' ? (
                  <>
                    <span className="spinner" aria-hidden="true" /> {t.contacts.sending}
                  </>
                ) : status === 'error' ? (
                  <>
                    {t.contacts.retry} <Icon name="arrowRight" size={18} />
                  </>
                ) : (
                  <>
                    {t.contacts.submit} <Icon name="arrowRight" size={18} />
                  </>
                )}
              </button>
              <p className="form__privacy">{t.contacts.privacy}</p>
            </div>
            <p className="visually-hidden" aria-live="polite">
              {status === 'sending' ? t.contacts.sending : ''}
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
