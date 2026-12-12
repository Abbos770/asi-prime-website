import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { firebaseEnabled, loadFirebase, type FirebaseKit } from '../lib/firebase';

export type Profile = { name: string; phone: string; company: string; email: string };
export type AccountUser = { uid: string; email: string; displayName: string; google: boolean };
export type SavedInquiry = {
  id: string;
  type: string;
  message: string;
  createdAt: Date | null;
  cart: { id: string; name: string; flavor: string; weight: string | null; qty: number }[];
};
export type InquiryRecord = {
  name: string;
  phone: string;
  email: string | null;
  company: string | null;
  type: string;
  message: string;
  cart: SavedInquiry['cart'];
  language: string;
  page: string;
};

/** i18n keys of t.account.errors */
export type AuthErrorKey =
  | 'invalidCredentials' | 'emailInUse' | 'weakPassword' | 'invalidEmail' | 'tooManyRequests'
  | 'network' | 'popupClosed' | 'generic';

export class AuthError extends Error {
  constructor(public key: AuthErrorKey) {
    super(key);
  }
}

function mapError(err: unknown): AuthError {
  const code = (err as { code?: string })?.code || '';
  const key: AuthErrorKey =
    code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found' ? 'invalidCredentials'
    : code === 'auth/email-already-in-use' ? 'emailInUse'
    : code === 'auth/weak-password' ? 'weakPassword'
    : code === 'auth/invalid-email' ? 'invalidEmail'
    : code === 'auth/too-many-requests' ? 'tooManyRequests'
    : code === 'auth/network-request-failed' || code === 'unavailable' ? 'network'
    : code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' ? 'popupClosed'
    : 'generic';
  return new AuthError(key);
}

type Ctx = {
  enabled: boolean;
  ready: boolean;
  user: AccountUser | null;
  profile: Profile | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (p: { name: string; phone: string; email: string; password: string }) => Promise<void>;
  signInGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (p: Omit<Profile, 'email'>) => Promise<void>;
  listInquiries: () => Promise<SavedInquiry[]>;
  /** Saves an inquiry to Firestore (linked to the account when signed in). Resolves false if Firebase is off. */
  recordInquiry: (r: InquiryRecord) => Promise<boolean>;
  ensureLoaded: () => void;
};

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!firebaseEnabled);
  const [user, setUser] = useState<AccountUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const started = useRef(false);

  const fetchProfile = useCallback(async (k: FirebaseKit, uid: string, email: string, fallbackName: string) => {
    try {
      const snap = await k.fsMod.getDoc(k.fsMod.doc(k.db, 'users', uid));
      const d = snap.exists() ? (snap.data() as Partial<Profile>) : {};
      setProfile({ name: d.name || fallbackName, phone: d.phone || '', company: d.company || '', email });
    } catch {
      setProfile({ name: fallbackName, phone: '', company: '', email });
    }
  }, []);

  const ensureLoaded = useCallback(() => {
    if (!firebaseEnabled || started.current) return;
    started.current = true;
    loadFirebase()
      .then((k) => {
        k.authMod.useDeviceLanguage(k.auth);
        k.authMod.onAuthStateChanged(k.auth, (u) => {
          if (!u) {
            setUser(null);
            setProfile(null);
            setReady(true);
            return;
          }
          const google = u.providerData.some((p) => p.providerId === 'google.com');
          setUser({ uid: u.uid, email: u.email || '', displayName: u.displayName || '', google });
          void fetchProfile(k, u.uid, u.email || '', u.displayName || '').finally(() => setReady(true));
        });
      })
      .catch(() => {
        started.current = false;
        setReady(true);
      });
  }, [fetchProfile]);

  // Restore a saved session shortly after the first paint, without blocking it.
  useEffect(() => {
    if (!firebaseEnabled) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(ensureLoaded, { timeout: 2500 }) : window.setTimeout(ensureLoaded, 1200);
    return () => {
      if (!w.requestIdleCallback) window.clearTimeout(id);
    };
  }, [ensureLoaded]);

  const run = useCallback(async <T,>(fn: (k: FirebaseKit) => Promise<T>): Promise<T> => {
    ensureLoaded();
    try {
      return await fn(await loadFirebase());
    } catch (err) {
      throw err instanceof AuthError ? err : mapError(err);
    }
  }, [ensureLoaded]);

  const writeProfile = async (k: FirebaseKit, uid: string, p: Omit<Profile, 'email'>, email: string, isNew: boolean) => {
    const { doc, setDoc, serverTimestamp } = k.fsMod;
    await setDoc(
      doc(k.db, 'users', uid),
      {
        name: p.name.trim().slice(0, 120),
        phone: p.phone.trim().slice(0, 40),
        company: p.company.trim().slice(0, 160),
        email: email.slice(0, 160),
        updatedAt: serverTimestamp(),
        ...(isNew ? { createdAt: serverTimestamp() } : {}),
      },
      { merge: true },
    );
  };

  const value = useMemo<Ctx>(() => ({
    enabled: firebaseEnabled,
    ready,
    user,
    profile,
    ensureLoaded,
    signIn: (email, password) =>
      run(async (k) => {
        await k.authMod.signInWithEmailAndPassword(k.auth, email.trim(), password);
      }),
    signUp: ({ name, phone, email, password }) =>
      run(async (k) => {
        const cred = await k.authMod.createUserWithEmailAndPassword(k.auth, email.trim(), password);
        await k.authMod.updateProfile(cred.user, { displayName: name.trim() });
        await writeProfile(k, cred.user.uid, { name, phone, company: '' }, cred.user.email || email.trim(), true);
        setUser({ uid: cred.user.uid, email: cred.user.email || '', displayName: name.trim(), google: false });
        setProfile({ name: name.trim(), phone: phone.trim(), company: '', email: cred.user.email || '' });
      }),
    signInGoogle: () =>
      run(async (k) => {
        const provider = new k.authMod.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        try {
          const cred = await k.authMod.signInWithPopup(k.auth, provider);
          const snap = await k.fsMod.getDoc(k.fsMod.doc(k.db, 'users', cred.user.uid));
          if (!snap.exists()) {
            await writeProfile(k, cred.user.uid, { name: cred.user.displayName || '', phone: '', company: '' }, cred.user.email || '', true);
            setProfile({ name: cred.user.displayName || '', phone: '', company: '', email: cred.user.email || '' });
          }
        } catch (err) {
          if ((err as { code?: string })?.code === 'auth/popup-blocked') {
            await k.authMod.signInWithRedirect(k.auth, provider);
            return;
          }
          throw err;
        }
      }),
    resetPassword: (email) =>
      run(async (k) => {
        await k.authMod.sendPasswordResetEmail(k.auth, email.trim());
      }),
    signOut: () =>
      run(async (k) => {
        await k.authMod.signOut(k.auth);
      }),
    saveProfile: (p) =>
      run(async (k) => {
        const u = k.auth.currentUser;
        if (!u) throw new AuthError('generic');
        await writeProfile(k, u.uid, p, u.email || '', false);
        if (p.name.trim() && p.name.trim() !== u.displayName) await k.authMod.updateProfile(u, { displayName: p.name.trim() });
        setProfile({ name: p.name.trim(), phone: p.phone.trim(), company: p.company.trim(), email: u.email || '' });
      }),
    listInquiries: () =>
      run(async (k) => {
        const u = k.auth.currentUser;
        if (!u) return [];
        const { collection, query, where, getDocs } = k.fsMod;
        const snap = await getDocs(query(collection(k.db, 'inquiries'), where('uid', '==', u.uid)));
        return snap.docs
          .map((d) => {
            const x = d.data();
            return {
              id: d.id,
              type: String(x.type || ''),
              message: String(x.message || ''),
              createdAt: x.createdAt?.toDate ? (x.createdAt.toDate() as Date) : null,
              cart: Array.isArray(x.cart) ? (x.cart as SavedInquiry['cart']) : [],
            };
          })
          .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
      }),
    recordInquiry: async (r) => {
      if (!firebaseEnabled) return false;
      try {
        return await run(async (k) => {
          const { addDoc, collection, serverTimestamp } = k.fsMod;
          await addDoc(collection(k.db, 'inquiries'), {
            uid: k.auth.currentUser?.uid ?? null,
            name: r.name.slice(0, 120),
            phone: r.phone.slice(0, 40),
            email: r.email ? r.email.slice(0, 160) : null,
            company: r.company ? r.company.slice(0, 160) : null,
            type: r.type,
            message: r.message.slice(0, 2500),
            cart: r.cart.slice(0, 30).map((c) => ({ id: c.id, name: c.name, flavor: c.flavor, weight: c.weight ?? null, qty: c.qty })),
            language: r.language,
            page: r.page.slice(0, 300),
            createdAt: serverTimestamp(),
          });
          return true;
        });
      } catch {
        return false;
      }
    },
  }), [ready, user, profile, run, ensureLoaded]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
