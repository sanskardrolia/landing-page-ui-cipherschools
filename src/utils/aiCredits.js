import { useEffect, useState } from 'react';
import { SHOW_DEMO_PROGRESS } from './demoActivity';

/* ══════════════════════════════════════════════════════════════
   Kobi credits: every question asked uses 1. A daily
   allowance that resets each day. Shared by every Kobi chat
   (lecture player + problem page), kept in sync across them.
   Every credit is also logged ({ at, area, item, unit, kind, q }) for the
   credit history page: area is 'video' (lecture player) or 'practice'
   (problem page); kind is the answer Kobi gave (quiz, code or article). Proctored tests and mock interviews never use credits.
   DEMO: stored in this browser only; with SHOW_DEMO_PROGRESS on, a new
   log starts with a few sample entries from earlier days.
   ══════════════════════════════════════════════════════════════ */

export const AI_DAILY_CREDITS = 20;
const KEY = 'cs_ai_credits';
const TOTAL_KEY = 'cs_ai_credits_total'; // every credit used since the plan began (the top bar's Kobi overview)
const LOG_KEY = 'cs_ai_credits_log'; // newest first, capped at LOG_MAX
const LOG_MAX = 500;
const EVT = 'cs-ai-credits';
const today = () => new Date().toISOString().slice(0, 10);

const read = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (v && v.day === today()) return v.used;
  } catch { /* storage blocked */ }
  return 0;
};

const readTotal = () => {
  try { return Number(localStorage.getItem(TOTAL_KEY)) || 0; } catch { return 0; }
};

// sample history: questions on earlier days, so the history page can be tried
const SAMPLE = [
  [1, 'video', 'Two Pointers', 'Arrays and Strings', 'quiz', 'Quiz me on this lecture'],
  [1, 'video', 'Two Pointers', 'Arrays and Strings', 'article', 'Explain it more simply'],
  [1, 'practice', 'Pair Sum in a Sorted Array', 'Arrays and Strings', 'article', 'Why does my loop never end?'],
  [2, 'practice', 'Subsets', 'Recursion and Backtracking', 'article', 'Why is my output all empty lists?'],
  [2, 'practice', 'Subsets', 'Recursion and Backtracking', 'article', 'Give me one more hint'],
  [2, 'video', 'Recursion Basics', 'Recursion and Backtracking', 'code', 'Show me the code'],
  [4, 'video', 'Prefix Sums', 'Arrays and Strings', 'article', 'When should I use prefix sums?'],
  [5, 'practice', 'Valid Parentheses', 'Stacks and Queues', 'article', 'Which data structure fits here?']
];
const seedLog = () => {
  if (!SHOW_DEMO_PROGRESS) return [];
  const log = SAMPLE.map(([daysAgo, area, item, unit, kind, q], i) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(21 - i, 10 + i * 6, 0, 0);
    return { at: d.toISOString(), area, item, unit, kind, q, sample: true };
  });
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(log));
    localStorage.setItem(TOTAL_KEY, String(readTotal() + log.length)); // keep "used so far" in step with the log
  } catch { /* storage blocked */ }
  return log;
};
export const readCreditLog = () => {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    if (raw === null) return seedLog();
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch { return []; }
};

export const useAiCredits = () => {
  const [used, setUsed] = useState(read);
  const [log, setLog] = useState(readCreditLog); // also seeds the sample log first, before the total is read
  const [usedTotal, setUsedTotal] = useState(readTotal);
  useEffect(() => {
    const sync = () => { setUsed(read()); setUsedTotal(readTotal()); setLog(readCreditLog()); };
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(EVT, sync); window.removeEventListener('storage', sync); };
  }, []);
  // what: { area: 'video' | 'practice', item: lecture or problem title, unit, kind: answer type, q: the question }
  const spend = (what = {}) => {
    const before = read();
    const next = Math.min(AI_DAILY_CREDITS, before + 1);
    const counted = next > before;
    const total = readTotal() + (counted ? 1 : 0);
    const nextLog = counted
      ? [{ at: new Date().toISOString(), area: what.area === 'practice' ? 'practice' : 'video', item: what.item || '', unit: what.unit || '', kind: what.kind || '', q: what.q || '' }, ...readCreditLog()].slice(0, LOG_MAX)
      : readCreditLog();
    try {
      localStorage.setItem(KEY, JSON.stringify({ day: today(), used: next }));
      localStorage.setItem(TOTAL_KEY, String(total));
      localStorage.setItem(LOG_KEY, JSON.stringify(nextLog));
    } catch { /* storage blocked */ }
    setUsed(next);
    setUsedTotal(total);
    setLog(nextLog);
    window.dispatchEvent(new Event(EVT));
  };
  return { used, left: Math.max(0, AI_DAILY_CREDITS - used), total: AI_DAILY_CREDITS, usedTotal, log, spend };
};
