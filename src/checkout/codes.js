/* ══════════════════════════════════════════════════════════════
   Coupon and referral codes at checkout.
   DEMO: checked in the browser against this list. Replace both
   functions with a backend call that returns the same shape, and
   apply the discount to the Razorpay order on the server too.
   ══════════════════════════════════════════════════════════════ */

const COUPONS = {
  CIPHER10: { type: 'percent', value: 10, label: '10% off' },
  WELCOME500: { type: 'flat', value: 500, label: '₹500 off' }
};

export const REFERRAL_OFF = 300; // what a friend's referral code takes off

/* → { ok: true, code, label, off(amount) } or { ok: false, error } */
export const checkCoupon = (raw) => {
  const code = raw.trim().toUpperCase();
  const c = COUPONS[code];
  if (!c) return { ok: false, error: 'This coupon is not valid' };
  return {
    ok: true,
    code,
    label: c.label,
    off: (amount) => (c.type === 'percent' ? Math.round((amount * c.value) / 100) : c.value)
  };
};

export const checkReferral = (raw) => {
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{6,12}$/.test(code)) return { ok: false, error: 'Referral codes are 6 to 12 letters or numbers' };
  return { ok: true, code, label: `₹${REFERRAL_OFF} off from a friend`, off: () => REFERRAL_OFF };
};
