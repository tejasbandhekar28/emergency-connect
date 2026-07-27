/**
 * Lightweight validation helpers (no external deps).
 * Every controller validates inputs server-side even though
 * the frontend also validates with react-hook-form.
 */

const isEmail = (v) => typeof v === 'string' && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
const isPhone = (v) => typeof v === 'string' && /^[+]?[\d\s-]{10,15}$/.test(v);
const isNonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;
const isLat = (v) => typeof v === 'number' && v >= -90 && v <= 90;
const isLng = (v) => typeof v === 'number' && v >= -180 && v <= 180;

/** Strip basic HTML to mitigate stored XSS. */
const sanitize = (v) =>
  typeof v === 'string' ? v.replace(/</g, '&lt;').replace(/>/g, '&gt;').trim() : v;

/** Throw a 400 with a friendly message. */
function badRequest(message) {
  const err = new Error(message);
  err.status = 400;
  return err;
}

module.exports = { isEmail, isPhone, isNonEmpty, isLat, isLng, sanitize, badRequest };
