// ============================================================================
// Local "mock" database.
// Implements the exact same async function signatures as the Firestore
// implementation (see src/services/database.js) but persists everything to
// the browser's localStorage instead. This lets the whole app be developed,
// demoed, and even run in production (single-device use) with zero backend.
// ============================================================================

import { DEFAULT_PRIZES, DEFAULT_SETTINGS } from '../data/defaultData.js';

const KEYS = {
  prizes: 'sw_prizes',
  coupons: 'sw_coupons',
  settings: 'sw_settings',
  history: 'sw_history'
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`Mock DB: failed to read "${key}"`, err);
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Mock DB: failed to write "${key}"`, err);
    throw new Error('Could not save data locally. Your browser storage may be full or disabled.');
  }
}

// Small artificial delay so UI loading states behave the same as they would
// against a real network-backed database.
const tick = () => new Promise((resolve) => setTimeout(resolve, 120));

// ---- Prizes ----------------------------------------------------------------

export async function mockGetPrizes() {
  await tick();
  return read(KEYS.prizes, DEFAULT_PRIZES);
}

export async function mockSavePrizes(prizes) {
  await tick();
  write(KEYS.prizes, prizes);
  return prizes;
}

// ---- Settings ----------------------------------------------------------------

export async function mockGetSettings() {
  await tick();
  return { ...DEFAULT_SETTINGS, ...read(KEYS.settings, {}) };
}

export async function mockSaveSettings(settings) {
  await tick();
  write(KEYS.settings, settings);
  return settings;
}

// ---- Coupons -----------------------------------------------------------------

export async function mockGetCoupons() {
  await tick();
  return read(KEYS.coupons, []);
}

export async function mockAddCoupon(coupon) {
  await tick();
  const coupons = read(KEYS.coupons, []);
  coupons.unshift(coupon);
  write(KEYS.coupons, coupons);
  return coupon;
}

export async function mockDeleteCoupon(couponId) {
  await tick();
  const coupons = read(KEYS.coupons, []).filter((c) => c.id !== couponId);
  write(KEYS.coupons, coupons);
}

// ---- Spin history --------------------------------------------------------------

export async function mockGetHistory() {
  await tick();
  return read(KEYS.history, []);
}

export async function mockAddHistoryRecord(record) {
  await tick();
  const history = read(KEYS.history, []);
  history.unshift(record);
  write(KEYS.history, history);
  return record;
}

// ---- Danger zone: full reset ---------------------------------------------------

export async function mockResetAll() {
  await tick();
  localStorage.removeItem(KEYS.prizes);
  localStorage.removeItem(KEYS.coupons);
  localStorage.removeItem(KEYS.settings);
  localStorage.removeItem(KEYS.history);
}
