import { useEffect, useId, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Icon } from '../components/Icon';
import { useI18n } from '../i18n/I18nProvider';
import { useSeo } from '../hooks/useSeo';
import { AuthError, useAuth, type SavedInquiry } from '../state/auth';
import { phoneIsValid, INQUIRY_TYPES, type InquiryType } from '../components/InquiryForm';

type Mode = 'signin' | 'signup' | 'reset';

export default function Account() {
  const { t } = useI18n();
  const auth = useAuth();
  useSeo({ title: t.account.eyebrow, description: t.account.lead, path: '/account' });

  useEffect(() => auth.ensureLoaded(), [auth]);

  if (!auth.enabled) return <Navigate to="/" replace />;

  return (
    <section className="account section">
      <meta name="robots" content="noindex" />
      <div className="container account__inner">
        <p className="eyebrow">{t.account.eyebrow}</p>
        {!auth.ready ? (
          <div className="page-loading" role="status">
            <span className="spinner" aria-hidden="true" />
            <span>{t.account.loading}</span>
          </div>
        ) : auth.user ? (
          <Dashboard />
        ) : (
          <AuthPanel />
        )}
      </div>
    </section>
  );
}

function useErrorText() {
  const { t } = useI18n();
  return (err: unknown) => t.account.errors[err instanceof AuthError ? err.key : 'generic'];
}

function AuthPanel() {
  const { t } = useI18n();
  const auth = useAuth();
  const errText = useErrorText();
  const uid = useId();
  const [mode, setMode] = useState<Mode>('signin');
  const [v, setV] = useState({ name: '', phone: '', email: '', password: '' });
  const [fieldErr, setFieldErr] = useState<Partial<Record<keyof typeof v, string>>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  const switchMode = (m: Mode) => {
    setMode(m);
    setError('');
    setNotice('');
    setFieldErr({});
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const fe: typeof fieldErr = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) fe.email = t.account.errors.invalidEmail;
    if (mode !== 'reset' && !v.password) fe.password = t.account.errors.passwordRequired;
    if (mode === 'signup') {
      if (v.name.trim().length < 2) fe.name = t.account.errors.nameRequired;
      if (!phoneIsValid(v.phone)) fe.phone = t.account.errors.phoneInvalid;
      if (v.password && v.password.length < 6) fe.password = t.account.errors.weakPassword;
    }
    setFieldErr(fe);
    setError('');
    if (Object.keys(fe).length) return;
    setBusy(true);
    try {
      if (mode === 'signin') await auth.signIn(v.email, v.password);
      else if (mode === 'signup') await auth.signUp(v);
      else {
        await auth.resetPassword(v.email);
        setNotice(t.account.resetSent);
      }
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError('');
    setBusy(true);
    try {
      await auth.signInGoogle();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  };

  const field = (k: keyof typeof v, label: string, type: string, autoComplete: string, extra?: string) => (
    <div className={`field${fieldErr[k] ? ' has-error' : ''}`}>
      <label htmlFor={`${uid}-${k}`}>{label}</label>
      <input
        id={`${uid}-${k}`}
        name={k}
        type={type}
        autoComplete={autoComplete}
        value={v[k]}
        onChange={set(k)}
        aria-invalid={fieldErr[k] ? true : undefined}
        aria-describedby={fieldErr[k] ? `${uid}-${k}-err` : extra ? `${uid}-${k}-hint` : undefined}
        placeholder={k === 'phone' ? '+998 __ ___ __ __' : undefined}
        inputMode={k === 'phone' ? 'tel' : undefined}
        maxLength={k === 'password' ? 128 : 160}
      />
      {fieldErr[k] ? (
        <p className="field__error" id={`${uid}-${k}-err`}>{fieldErr[k]}</p>
      ) : extra ? (
        <p className="field__hint" id={`${uid}-${k}-hint`}>{extra}</p>
      ) : null}
    </div>
  );

  return (
    <div className="account__card">
      <h1 className="account__title">{t.account.title}</h1>
      <p className="account__lead">{t.account.lead}</p>

      {mode !== 'reset' && (
        <div className="account__tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'is-active' : ''} onClick={() => switchMode('signin')}>
            {t.account.tabSignIn}
          </button>
          <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'is-active' : ''} onClick={() => switchMode('signup')}>
            {t.account.tabSignUp}
          </button>
        </div>
      )}

      {mode !== 'reset' && (
        <>
          <button type="button" className="btn btn--ghost account__google" onClick={google} disabled={busy}>
            <GoogleMark /> {t.account.google}
          </button>
          <p className="account__or"><span>{t.account.or}</span></p>
        </>
      )}

      <form className="form" noValidate onSubmit={submit}>
        {error && (
          <div className="form__alert" role="alert">
            <Icon name="alert" size={20} />
            <div><p>{error}</p></div>
          </div>
        )}
        {notice && (
          <p className="account__notice" role="status"><Icon name="check" size={18} /> {notice}</p>
        )}
        {mode === 'signup' && field('name', t.account.name, 'text', 'name')}
        {mode === 'signup' && field('phone', t.account.phone, 'tel', 'tel')}
        {field('email', t.account.email, 'email', 'email')}
        {mode !== 'reset' &&
          field('password', t.account.password, 'password', mode === 'signup' ? 'new-password' : 'current-password', mode === 'signup' ? t.account.passwordHint : undefined)}

        <button type="submit" className="btn btn--gold account__submit" disabled={busy}>
          {busy ? t.account.working : mode === 'signin' ? t.account.signIn : mode === 'signup' ? t.account.signUp : t.account.resetSend}
        </button>
      </form>

      {mode === 'signin' && (
        <button type="button" className="link-btn account__forgot" onClick={() => switchMode('reset')}>
          {t.account.forgot}
        </button>
      )}
      {mode === 'reset' && (
        <button type="button" className="link-btn account__forgot" onClick={() => switchMode('signin')}>
          <Icon name="arrowLeft" size={14} /> {t.account.backToSignIn}
        </button>
      )}
      <p className="account__privacy">{t.account.privacy}</p>
    </div>
  );
}

function Dashboard() {
  const { t, lang } = useI18n();
  const auth = useAuth();
  const errText = useErrorText();
  const uid = useId();
  const [p, setP] = useState({ name: auth.profile?.name || '', phone: auth.profile?.phone || '', company: auth.profile?.company || '' });
  const [saveState, setSaveState] = useState<'' | 'busy' | 'saved'>('');
  const [error, setError] = useState('');
  const [phoneErr, setPhoneErr] = useState('');
  const [items, setItems] = useState<SavedInquiry[] | null>(null);
  const [histErr, setHistErr] = useState(false);

  useEffect(() => {
    let alive = true;
    auth
      .listInquiries()
      .then((r) => alive && setItems(r))
      .catch(() => alive && setHistErr(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.user?.uid]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (p.phone.trim() && !phoneIsValid(p.phone)) {
      setPhoneErr(t.account.errors.phoneInvalid);
      return;
    }
    setPhoneErr('');
    setSaveState('busy');
    try {
      await auth.saveProfile(p);
      setSaveState('saved');
      window.setTimeout(() => setSaveState(''), 2500);
    } catch (err) {
      setError(errText(err));
      setSaveState('');
    }
  };

  const dateFmt = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang === 'ru' ? 'ru-RU' : 'uz-Latn-UZ', { dateStyle: 'medium', timeStyle: 'short' });
  const typeLabel = (k: string) => (INQUIRY_TYPES.includes(k as InquiryType) ? t.contacts.types[k as InquiryType] : k);

  return (
    <div className="account__dash">
      <div className="account__head">
        <div>
          <h1 className="account__title">
            {t.account.hello}{auth.profile?.name ? `, ${auth.profile.name.split(' ')[0]}` : ''}
          </h1>
          <p className="account__email">{auth.user?.email}</p>
        </div>
        <button type="button" className="btn btn--ghost" onClick={() => void auth.signOut()}>
          <Icon name="logout" size={18} /> {t.account.signOut}
        </button>
      </div>

      <div className="account__grid">
        <form className="account__card form" noValidate onSubmit={save}>
          <h2>{t.account.profileTitle}</h2>
          <p className="account__lead">{t.account.profileLead}</p>
          {error && (
            <div className="form__alert" role="alert">
              <Icon name="alert" size={20} />
              <div><p>{error}</p></div>
            </div>
          )}
          <div className="field">
            <label htmlFor={`${uid}-name`}>{t.account.name}</label>
            <input id={`${uid}-name`} type="text" autoComplete="name" value={p.name} maxLength={120} onChange={(e) => setP({ ...p, name: e.target.value })} />
          </div>
          <div className={`field${phoneErr ? ' has-error' : ''}`}>
            <label htmlFor={`${uid}-phone`}>{t.account.phone}</label>
            <input id={`${uid}-phone`} type="tel" inputMode="tel" autoComplete="tel" placeholder="+998 __ ___ __ __" value={p.phone} maxLength={24} onChange={(e) => setP({ ...p, phone: e.target.value })} aria-invalid={phoneErr ? true : undefined} />
            {phoneErr && <p className="field__error">{phoneErr}</p>}
          </div>
          <div className="field">
            <label htmlFor={`${uid}-company`}>{t.account.company}</label>
            <input id={`${uid}-company`} type="text" autoComplete="organization" value={p.company} maxLength={160} onChange={(e) => setP({ ...p, company: e.target.value })} />
          </div>
          <button type="submit" className="btn btn--gold" disabled={saveState === 'busy'}>
            {saveState === 'saved' ? <><Icon name="check" size={18} /> {t.account.saved}</> : saveState === 'busy' ? t.account.working : t.account.save}
          </button>
        </form>

        <div className="account__card">
          <div className="account__hist-head">
            <h2>{t.account.historyTitle}</h2>
            <Link to="/contacts#inquiry" className="btn btn--gold btn--sm">
              <Icon name="plus" size={16} /> {t.account.newInquiry}
            </Link>
          </div>
          {histErr ? (
            <p className="account__empty">{t.account.historyError}</p>
          ) : items === null ? (
            <div className="page-loading" role="status"><span className="spinner" aria-hidden="true" /></div>
          ) : items.length === 0 ? (
            <p className="account__empty">{t.account.historyEmpty}</p>
          ) : (
            <ul className="account__hist">
              <AnimatePresence initial={false}>
                {items.map((it) => (
                  <motion.li key={it.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="account__hist-top">
                      <strong>{typeLabel(it.type)}</strong>
                      <time>{it.createdAt ? dateFmt.format(it.createdAt) : ''}</time>
                    </div>
                    {it.cart.length > 0 && (
                      <ul className="account__hist-cart" aria-label={t.account.items}>
                        {it.cart.map((c) => (
                          <li key={c.id}>
                            {c.name}{c.weight ? ` · ${c.weight}` : ''} <em>({c.flavor})</em> — {c.qty} {t.account.pieces}
                          </li>
                        ))}
                      </ul>
                    )}
                    {it.message && <p className="account__hist-msg">{it.message}</p>}
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
