/* ══════════════════════════════════════════════════════════════
   New Year offer: Plus free for 2 months with a code.
   Shown in the home page's bottom banner and accepted at checkout,
   both only until `endsAt`. After that the banner goes back to the
   normal upgrade message by itself.
   For new learners only: on top of a paid plan it would swap their
   12 months for 2.
   DEMO: enforced in the browser. The backend must also check the
   date and that each learner uses the code once.
   ══════════════════════════════════════════════════════════════ */
import { useSyncExternalStore } from 'react';

export const NEW_YEAR_OFFER = {
  code: 'NEWYEAR100',
  planId: 'plus',
  months: 2,
  endsAt: new Date('2027-01-11T00:00:00+05:30').getTime(), // through 10 January, India time
  endsLabel: '10 Jan'
};

export const newYearOfferLeft = () => Math.max(0, NEW_YEAR_OFFER.endsAt - Date.now());

/* "Grab it" on the home page sticker copies the code and applies it to the Plus card in the
   pricing section. Kept in memory for the visit: { copied } once applied, else null. */
let applied = null;
const listeners = new Set();
const setApplied = (v) => { applied = v; listeners.forEach((fn) => fn()); };
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const useAppliedOffer = () => useSyncExternalStore(subscribe, () => applied);
export const removeOffer = () => setApplied(null);
// for browsers that refuse the clipboard API
const copyOldWay = (text) => {
  const box = document.createElement('textarea');
  box.value = text;
  box.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(box);
  box.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* not supported */ }
  box.remove();
  return ok;
};
export const applyOffer = async () => {
  setApplied({ copied: false }); // applied straight away; "copied" is only said once it really is
  try {
    await navigator.clipboard.writeText(NEW_YEAR_OFFER.code);
    setApplied({ copied: true });
  } catch {
    if (copyOldWay(NEW_YEAR_OFFER.code)) setApplied({ copied: true });
  }
};
