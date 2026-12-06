import { useEffect, useState } from 'react';

/* ══════════════════════════════════════════════════════════════
   Freddy A.I. credits: every question asked uses 1. A daily
   allowance that resets each day. Shared by every Freddy chat
   (lecture player + problem page), kept in sync across them.
   DEMO: stored in this browser only.
   ══════════════════════════════════════════════════════════════ */

export const AI_DAILY_CREDITS = 20;
const KEY = 'cs_ai_credits';
const EVT = 'cs-ai-credits';
const today = () => new Date().toISOString().slice(0, 10);

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (v && v.day === today()) return v.used;
  } catch { /* storage blocked */ }
  return 0;
};

export const useAiCredits = () => {
  const [used, setUsed] = useState(read);
  useEffect(() => {
    const sync = () => setUsed(read());
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync); };
  }, []);
  const spend = () => {
    const next = Math.min(AI_DAILY_CREDITS, read() + 1);
    try { localStorage.setItem(KEY, JSON.stringify({ day: today(), used: next })); } catch { /* storage blocked */ }
    setUsed(next);
    window.dispatchEvent(new Event(EVT));
  };
  return { used, left: Math.max(0, AI_DAILY_CREDITS - used), total: AI_DAILY_CREDITS, spend };
};
