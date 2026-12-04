import { useEffect, useState } from 'react';
import { SHOW_DEMO_PROGRESS } from './demoActivity';

/* ══════════════════════════════════════════════════════════════
   Wallet: real money (₹) a learner can spend on any CipherSchools
   purchase: a plan, an upgrade, anything sold later.
   It fills from referrals: when a friend buys a plan with your code,
   REFERRAL_CASH lands here (coins are for learning, cash is for referrals).
   Store (localStorage, demo until a backend exists):
     { txns: [{ id, amount, label, kind: 'referral' | 'spend' | 'sample', at }] }
   amount is + for money in, − for money spent. Balance = sum of amounts.
   DEMO: with SHOW_DEMO_PROGRESS on, a new wallet starts with one
   sample referral credit so the wallet and checkout can be tried.
   ══════════════════════════════════════════════════════════════ */

const KEY = 'cs_wallet';
const EVENT = 'cs-wallet'; // fired on every change, so open views update
export const REFERRAL_CASH = 250;

const seed = () => (SHOW_DEMO_PROGRESS
  ? { txns: [{ id: 'sample:referral', amount: REFERRAL_CASH, label: 'Referral · sample credit', kind: 'sample', at: new Date().toISOString() }] }
  : { txns: [] });

export const readWallet = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) { const s = seed(); localStorage.setItem(KEY, JSON.stringify(s)); return s; }
    const w = JSON.parse(raw);
    return { txns: Array.isArray(w.txns) ? w.txns : [] };
  } catch { return { txns: [] }; }
};
export const walletBalance = (w = readWallet()) => Math.max(0, w.txns.reduce((a, t) => a + t.amount, 0));

const write = (w) => {
  try { localStorage.setItem(KEY, JSON.stringify(w)); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVENT));
};
const txn = (amount, label, kind, id) => ({ id: id || `${kind}:${Date.now()}`, amount, label, kind, at: new Date().toISOString() });

/* Money in: a friend bought a plan with your code (called by the backend once it exists) */
export const creditReferral = (friend = 'A friend') => {
  const w = readWallet();
  write({ txns: [...w.txns, txn(REFERRAL_CASH, `Referral · ${friend} joined`, 'referral')] });
};

/* Money out: spent at checkout. Never more than the balance. */
export const spendWallet = (amount, label, ref) => {
  const w = readWallet();
  const take = Math.min(Math.max(0, Math.round(amount)), walletBalance(w));
  if (!take) return 0;
  write({ txns: [...w.txns, txn(-take, label, 'spend', ref && `spend:${ref}`)] });
  return take;
};

/* Live wallet for a view. Preview ("Experience before you pay") shows an empty wallet. */
export const useWallet = (preview = false) => {
  const [w, setW] = useState(() => (preview ? { txns: [] } : readWallet()));
  useEffect(() => {
    if (preview) return undefined;
    const sync = () => setW(readWallet());
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVENT, sync); window.removeEventListener('storage', sync); };
  }, [preview]);
  return { txns: w.txns, balance: walletBalance(w) };
};

export const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
