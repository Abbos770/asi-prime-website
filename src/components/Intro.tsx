import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useI18n } from '../i18n/I18nProvider';

const KEY = 'asi-prime:intro-seen';

function shouldShow() {
  try {
    return !window.sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** Short cinematic brand reveal, once per browser session; skippable at any time. */
export function Intro() {
  const reduced = useReducedMotion();
  const { t } = useI18n();
  const [show, setShow] = useState(() => !reduced && shouldShow());

  useEffect(() => {
    if (!show) return;
    try {
      window.sessionStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
    const timer = window.setTimeout(() => setShow(false), 2600);
    const skip = () => setShow(false);
    window.addEventListener('keydown', skip);
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchmove', skip, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
    };
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: [0.6, 0, 0.3, 1] } }}
          onClick={() => setShow(false)}
          role="presentation"
        >
          <motion.div className="intro__burst" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1.2, opacity: 1 }} transition={{ duration: 1.6, ease: 'easeOut' }} />
          <motion.div className="intro__line intro__line--top" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, ease: [0.7, 0, 0.2, 1] }} />
          <motion.div className="intro__line intro__line--bottom" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, delay: 0.1, ease: [0.7, 0, 0.2, 1] }} />
          <motion.div
            className="intro__logo"
            initial={{ clipPath: 'inset(0 50% 0 50%)', opacity: 0, y: 12 }}
            animate={{ clipPath: 'inset(0 0% 0 0%)', opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.35, ease: [0.7, 0, 0.2, 1] }}
          >
            <img src="/images/brand/logo.webp" alt="" width={416} height={235} />
            <span className="intro__shine" />
          </motion.div>
          <motion.p aria-hidden="true" className="intro__tagline" initial={{ opacity: 0, letterSpacing: '0.6em' }} animate={{ opacity: 1, letterSpacing: '0.32em' }} transition={{ duration: 1.2, delay: 1 }}>
            {t.intro.tagline}
          </motion.p>
          <button type="button" className="intro__skip" onClick={() => setShow(false)}>
            {t.intro.skip}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
