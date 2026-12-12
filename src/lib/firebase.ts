// Firebase is loaded lazily (separate chunk) so the first page render stays fast.
// Config comes from VITE_FIREBASE_* variables (.env.production). Without them,
// account features are hidden and the site works exactly as before.
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

const env = import.meta.env;
const config = {
  apiKey: (env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() || '',
  authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() || '',
  projectId: (env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() || '',
  storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined)?.trim() || undefined,
  messagingSenderId: (env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined)?.trim() || undefined,
  appId: (env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() || '',
};

export const firebaseEnabled = Boolean(config.apiKey && config.projectId && config.appId && config.authDomain);

export type FirebaseKit = {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  authMod: typeof import('firebase/auth');
  fsMod: typeof import('firebase/firestore');
};

let kit: Promise<FirebaseKit> | null = null;

export function loadFirebase(): Promise<FirebaseKit> {
  if (!firebaseEnabled) return Promise.reject(new Error('firebase_not_configured'));
  kit ??= (async () => {
    const [{ initializeApp }, authMod, fsMod] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]);
    const app = initializeApp(config);
    const auth = authMod.initializeAuth(app, {
      persistence: [authMod.indexedDBLocalPersistence, authMod.browserLocalPersistence],
      popupRedirectResolver: authMod.browserPopupRedirectResolver,
    });
    const db = fsMod.getFirestore(app);
    return { app, auth, db, authMod, fsMod };
  })();
  kit.catch(() => (kit = null));
  return kit;
}
