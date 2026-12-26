/* ──────────────────────────────────────────────────────────────
   Demo enrollment store (browser localStorage only).
   Written when the demo payment succeeds; the learner dashboard
   only renders when an enrollment exists. Replace with the real
   backend/session check once payments are live.
   ────────────────────────────────────────────────────────────── */

const KEY = 'cs_demo_enrollment';

export const saveEnrollment = (enrollment) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(enrollment));
  } catch {
    /* storage blocked (private mode etc.) — dashboard just won't unlock */
  }
};

export const getEnrollment = () => {
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : null;
    return data && data.planId ? data : null;
  } catch {
    return null;
  }
};

/* When access ends: 12 months from payment, or fewer for a free offer (accessMonths) */
export const accessEnd = (enrollment) => {
  const end = new Date(enrollment.paidAt);
  end.setMonth(end.getMonth() + (enrollment.accessMonths || 12));
  return end;
};

export const clearEnrollment = () => {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
};
