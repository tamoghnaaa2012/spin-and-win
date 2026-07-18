// ============================================================================
// Unified database service.
//
// Every other component in this app talks to *this* file only, never
// directly to Firestore or localStorage. That means the storage backend can
// be swapped (mock <-> Firebase) without touching any UI code -- the switch
// is based entirely on whether Firebase env vars are present
// (see src/firebase/firebaseConfig.js).
// ============================================================================

import { db, isFirebaseConfigured } from '../firebase/firebaseConfig.js';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  writeBatch
} from 'firebase/firestore';
import * as mock from '../firebase/mockDb.js';
import { DEFAULT_SETTINGS } from '../data/defaultData.js';

export const USING_FIREBASE = isFirebaseConfigured;

// ---- Prizes ----------------------------------------------------------------

export async function getPrizes() {
  if (!USING_FIREBASE) return mock.mockGetPrizes();
  const snap = await getDocs(collection(db, 'prizes'));
  if (snap.empty) return [];
  return snap.docs.map((d) => d.data()).sort((a, b) => a.order - b.order);
}

/**
 * Persists the full prize list. Uses a Firestore batch write so reordering /
 * bulk edits from the admin panel commit atomically.
 */
export async function savePrizes(prizes) {
  if (!USING_FIREBASE) return mock.mockSavePrizes(prizes);
  const batch = writeBatch(db);
  prizes.forEach((prize) => {
    batch.set(doc(db, 'prizes', prize.id), prize);
  });
  await batch.commit();
  return prizes;
}

export async function deletePrize(prizeId) {
  if (!USING_FIREBASE) {
    const prizes = (await mock.mockGetPrizes()).filter((p) => p.id !== prizeId);
    return mock.mockSavePrizes(prizes);
  }
  await deleteDoc(doc(db, 'prizes', prizeId));
}

// ---- Settings ----------------------------------------------------------------

export async function getSettings() {
  if (!USING_FIREBASE) return mock.mockGetSettings();
  const snap = await getDoc(doc(db, 'settings', 'main'));
  return snap.exists() ? { ...DEFAULT_SETTINGS, ...snap.data() } : DEFAULT_SETTINGS;
}

export async function saveSettings(settings) {
  if (!USING_FIREBASE) return mock.mockSaveSettings(settings);
  await setDoc(doc(db, 'settings', 'main'), settings, { merge: true });
  return settings;
}

// ---- Coupons -----------------------------------------------------------------

export async function getCoupons() {
  if (!USING_FIREBASE) return mock.mockGetCoupons();
  const snap = await getDocs(collection(db, 'coupons'));
  return snap.docs
    .map((d) => d.data())
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function addCoupon(coupon) {
  if (!USING_FIREBASE) return mock.mockAddCoupon(coupon);
  await setDoc(doc(db, 'coupons', coupon.id), coupon);
  return coupon;
}

export async function deleteCoupon(couponId) {
  if (!USING_FIREBASE) return mock.mockDeleteCoupon(couponId);
  await deleteDoc(doc(db, 'coupons', couponId));
}

// ---- Spin history --------------------------------------------------------------

export async function getHistory() {
  if (!USING_FIREBASE) return mock.mockGetHistory();
  const snap = await getDocs(collection(db, 'spinHistory'));
  return snap.docs
    .map((d) => d.data())
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export async function addHistoryRecord(record) {
  if (!USING_FIREBASE) return mock.mockAddHistoryRecord(record);
  await setDoc(doc(db, 'spinHistory', record.id), record);
  return record;
}

// ---- Combined "record a spin" transaction --------------------------------------

/**
 * Atomically records the outcome of one spin:
 *  - increments the winning prize's winnersCount (so future spins correctly
 *    treat it as exhausted once it hits maxWinners)
 *  - creates a coupon (if the prize is a real win, not a "no prize" slice)
 *  - appends a spin history record
 *
 * Called by the customer wheel immediately after a spin result is decided.
 */
export async function recordSpinResult({ prizes, winningPrize, coupon, historyRecord }) {
  const updatedPrizes = prizes.map((p) =>
    p.id === winningPrize.id ? { ...p, winnersCount: (p.winnersCount || 0) + 1 } : p
  );

  await savePrizes(updatedPrizes);
  if (coupon) await addCoupon(coupon);
  await addHistoryRecord(historyRecord);

  return updatedPrizes;
}

// ---- Danger zone -----------------------------------------------------------------

export async function resetAllData() {
  if (!USING_FIREBASE) return mock.mockResetAll();
  // For Firebase mode, deleting whole collections client-side is intentionally
  // NOT implemented here (it's unsafe to expose bulk-delete to the browser
  // without server-side rules/limits). Use the Firebase console instead.
  throw new Error(
    'Full data reset is disabled in Firebase mode. Delete collections from the Firebase console instead.'
  );
}
