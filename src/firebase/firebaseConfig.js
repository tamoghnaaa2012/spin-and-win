// ============================================================================
// Firebase initialization.
//
// This file is safe to import even if Firebase is not configured -- it will
// simply export `isFirebaseConfigured = false` and `null` services, and the
// rest of the app (see src/services/database.js) will transparently fall
// back to the local mock database instead.
//
// To go live with Firebase:
//   1. Create a project at https://console.firebase.google.com
//   2. Enable Firestore (Build > Firestore Database > Create database)
//   3. Enable Authentication > Sign-in method > Email/Password
//   4. Project settings > General > "Your apps" > Web app > copy the config
//   5. Put those values into your .env file (see .env.example)
//   6. Restart `npm run dev` / rebuild -- the app auto-detects the config
//      and switches from mock mode to live Firestore automatically.
// ============================================================================

import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

let app = null;
let db = null;
let auth = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (err) {
    // Fail safe: if Firebase initialization throws for any reason (bad
    // config, network policy, etc.) we log it and let the app continue in
    // mock mode rather than crashing the whole site.
    // eslint-disable-next-line no-console
    console.error('Firebase failed to initialize, falling back to mock mode.', err);
    app = null;
    db = null;
    auth = null;
  }
}

export { app, db, auth };
