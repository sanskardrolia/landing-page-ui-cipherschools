import { PLAN_ORDER, upgradeQuote } from './upgrade';

/* ══════════════════════════════════════════════════════════════
   Company tags on free Practice
   • Plus and Ultra: every company is shown.
   • Free preview and Core: the first 2 problems of each list show
     them; the rest are locked. A company can be unlocked on its own
     for ₹1,000 a year, or all of them with Plus.
   DEMO: "paying" for a company only saves it in this browser.
   ══════════════════════════════════════════════════════════════ */

export const COMPANY_PRICE = 1000; // per company, per year
export const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

const KEY = 'cs_company_unlocks';
export const readCompanyUnlocks = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const unlockCompanies = (names) => {
  const all = readCompanyUnlocks();
  const at = new Date().toISOString();
  names.forEach((n) => { all[n] = at; });
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* storage blocked */ }
};

/* Plus and above see every company */
export const allCompaniesOpen = (ctx) => !ctx.preview && PLAN_ORDER.indexOf(ctx.planId) >= PLAN_ORDER.indexOf('plus');

/* What Plus costs this learner: full price in preview, the difference on Core */
export const plusQuote = (ctx) => upgradeQuote(ctx.preview ? null : ctx.planId, 'plus');
