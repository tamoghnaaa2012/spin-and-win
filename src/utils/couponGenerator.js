// ============================================================================
// Coupon code generation.
// Produces short, human-friendly, hard-to-confuse codes, e.g. "WIN-7K4P-QX2M".
// ============================================================================

// Deliberately excludes visually confusable characters: 0/O, 1/I/L.
const SAFE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function randomSegment(length) {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += SAFE_CHARS[Math.floor(Math.random() * SAFE_CHARS.length)];
  }
  return out;
}

/**
 * Generates a coupon code like "WIN-7K4P-QX2M".
 * @param {string} prefix - short brand/campaign prefix, e.g. "WIN"
 */
export function generateCouponCode(prefix = 'WIN') {
  const cleanPrefix = (prefix || 'WIN').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || 'WIN';
  return `${cleanPrefix}-${randomSegment(4)}-${randomSegment(4)}`;
}

/**
 * Generates a coupon code guaranteed not to collide with any code already
 * present in `existingCodes` (a Set or array of strings). Falls back safely
 * after a reasonable number of attempts by lengthening the code.
 */
export function generateUniqueCouponCode(prefix, existingCodes = []) {
  const existing = existingCodes instanceof Set ? existingCodes : new Set(existingCodes);
  for (let attempt = 0; attempt < 20; attempt++) {
    const code = generateCouponCode(prefix);
    if (!existing.has(code)) return code;
  }
  // Extremely unlikely fallback: add a timestamp fragment for uniqueness.
  return `${generateCouponCode(prefix)}-${Date.now().toString(36).toUpperCase()}`;
}
