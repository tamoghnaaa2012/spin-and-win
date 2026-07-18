// ============================================================================
// Admin authentication service.
//
// Mock mode: checks the entered username/password against
// VITE_ADMIN_USERNAME / VITE_ADMIN_PASSWORD and stores a session flag in
// sessionStorage. This is convenient for demos and small internal deployments
// but the credentials do ship in the built JS bundle -- it is NOT a
// substitute for real authentication on a public site.
//
// Firebase mode: uses real Firebase Authentication (email/password), which
// is the recommended setup for any production deployment that the public
// can reach. Enable it by configuring Firebase (see firebaseConfig.js) and
// creating an admin user under Authentication > Users in the console.
// ============================================================================

import { auth, isFirebaseConfigured } from '../firebase/firebaseConfig.js';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

export const USING_FIREBASE_AUTH = isFirebaseConfigured;

const SESSION_KEY = 'sw_admin_session';

const MOCK_USERNAME = import.meta.env.VITE_ADMIN_USERNAME || 'admin';
const MOCK_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || 'changeme123';

export async function login(usernameOrEmail, password) {
  if (USING_FIREBASE_AUTH) {
    const cred = await signInWithEmailAndPassword(auth, usernameOrEmail, password);
    return { uid: cred.user.uid, email: cred.user.email };
  }

  await new Promise((r) => setTimeout(r, 300)); // simulate network latency
  if (usernameOrEmail === MOCK_USERNAME && password === MOCK_PASSWORD) {
    const session = { uid: 'local-admin', email: usernameOrEmail, ts: Date.now() };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }
  throw new Error('Incorrect username or password.');
}

export async function logout() {
  if (USING_FIREBASE_AUTH) {
    await signOut(auth);
    return;
  }
  sessionStorage.removeItem(SESSION_KEY);
}

export function getCurrentSession() {
  if (USING_FIREBASE_AUTH) return null; // handled via onAuthStateChanged instead
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Subscribes to auth state changes. Works in both modes:
 *  - Firebase mode: real onAuthStateChanged listener
 *  - Mock mode: fires once immediately with the current sessionStorage state
 * Returns an unsubscribe function in both cases.
 */
export function subscribeToAuthState(callback) {
  if (USING_FIREBASE_AUTH) {
    return onAuthStateChanged(auth, (user) => {
      callback(user ? { uid: user.uid, email: user.email } : null);
    });
  }
  callback(getCurrentSession());
  return () => {};
}
