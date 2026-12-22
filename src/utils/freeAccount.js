/* ──────────────────────────────────────────────────────────────
   My Account for the free Starter plan (no payment, so no enrollment).
   Details are kept on this device per login email; a guest who hasn't
   logged in has one record, removed when they exit.
   DEMO: move to the real account API with the rest of sign-in.
   ────────────────────────────────────────────────────────────── */

const KEY = 'cs_free_accounts';
const GUEST = 'guest';
const idOf = (session) => (session?.email || GUEST).trim().toLowerCase();

const readAll = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; }
};
const writeAll = (all) => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage blocked */ } };

/* { learner, joinedAt }: saved details over the login's own name and email */
export const loadFreeAccount = (session) => {
  const saved = readAll()[idOf(session)] || {};
  return {
    joinedAt: saved.joinedAt || new Date().toISOString(),
    learner: { name: session?.name || 'Guest', ...(session?.email ? { email: session.email } : {}), ...saved.learner }
  };
};

export const saveFreeAccount = (session, account) => writeAll({ ...readAll(), [idOf(session)]: account });

export const clearGuestAccount = () => {
  const { [GUEST]: _guest, ...rest } = readAll();
  if (_guest) writeAll(rest);
};
