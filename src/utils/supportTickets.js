/* ══════════════════════════════════════════════════════════════
   Support tickets (Troubleshoot page).
   Issues only: feedback about the platform is in utils/feedback.js.
   DEMO: tickets live in localStorage, and "CipherSchools Support" answers
   a few seconds after each message, so the whole loop can be tried.
   Swap load / save for a real tickets API later.
   ══════════════════════════════════════════════════════════════ */

import { saveFeedback } from './feedback';

const KEY = 'cs_dash_tickets';
const LEGACY_KEY = 'cs_dash_support'; // submissions saved before tickets existed
export const REPLY_DELAY = 6000; // DEMO: how long "support" takes to answer
export const STATUS_LABEL = { open: 'Open', replied: 'Replied', closed: 'Closed' };

const DAY = 86400000;
const isoAgo = (ms) => new Date(Date.now() - ms).toISOString();

export const ago = (iso) => {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
export const stamp = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const subjectOf = (t) => t.issue || t.topic;

// what "support" says back (DEMO)
const autoReply = (t, isFollowUp) => {
  if (isFollowUp) return 'Thanks for the details. We have passed this to the right team and will update you here.';
  const ask = t.where ? '' : ' If you can, reply with the lecture, problem or test name so we can fix it faster.';
  return `Hi! Thanks for raising this. We are looking into it now.${ask}`;
};

// DEMO: two example tickets on first open, so the list isn't empty
const SAMPLES = () => [
  {
    id: 'CS-10231', topic: 'Practice', issue: 'The workspace is stuck on setup', status: 'replied', sample: true,
    createdAt: isoAgo(3 * DAY), updatedAt: isoAgo(2 * DAY),
    messages: [
      { from: 'you', at: isoAgo(3 * DAY), text: 'The MERN practice workspace got stuck on "Installing packages" for more than 5 minutes.' },
      { from: 'support', at: isoAgo(2 * DAY), text: 'Sorry about that! A slow package mirror caused it, and we fixed it yesterday. Could you open the workspace again and tell us if it loads?' }
    ]
  },
  {
    id: 'CS-10198', topic: 'Mock interviews', issue: 'I need a different time', status: 'closed', sample: true,
    createdAt: isoAgo(9 * DAY), updatedAt: isoAgo(7 * DAY),
    messages: [
      { from: 'you', at: isoAgo(9 * DAY), text: 'I cancelled my mock interview slot by mistake. Can I still book again?' },
      { from: 'support', at: isoAgo(8 * DAY), text: 'Yes. Open the Mock Interview tab and press Book a slot. Cancelling does not use up your round.' },
      { from: 'system', at: isoAgo(7 * DAY), text: 'You closed this ticket.' }
    ]
  }
];

export const newNumber = (list) => {
  let n;
  do n = `CS-${10300 + Math.floor(Math.random() * 89000)}`; while (list.some((t) => t.id === n));
  return n;
};

// a due "support" answer becomes a real message
export const settle = (list) => {
  const now = Date.now();
  let changed = false;
  const next = list.map((t) => {
    if (!t.replyDueAt || t.replyDueAt > now || t.status === 'closed') return t;
    changed = true;
    const at = new Date(t.replyDueAt).toISOString();
    const followUp = t.messages.some((m) => m.from === 'support');
    const rest = { ...t };
    delete rest.replyDueAt;
    return { ...rest, status: 'replied', updatedAt: at, messages: [...t.messages, { from: 'support', at, text: autoReply(t, followUp) }] };
  });
  return changed ? next : list;
};

// Feedback used to be saved as tickets: move it to the feedback store
const moveFeedback = (list) => {
  const old = list.filter((t) => t.mode === 'feedback');
  const real = old.filter((t) => !t.sample);
  if (real.length) saveFeedback(...real.map((t) => ({ id: `fb-${t.createdAt}`, at: t.createdAt, plan: t.plan, rating: t.rating, answers: { overall: t.rating }, improve: '', message: t.messages[0]?.text || '' })));
  return old.length ? list.filter((t) => t.mode !== 'feedback') : list;
};

export const loadTickets = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return settle(moveFeedback(JSON.parse(raw)));
    // first open: earlier submissions become tickets, plus the two examples
    const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]');
    const list = SAMPLES();
    legacy.forEach((s) => list.unshift({
      id: newNumber(list), mode: s.mode, topic: s.topic, rating: s.rating, status: 'open',
      createdAt: s.at, updatedAt: s.at, messages: [{ from: 'you', at: s.at, text: s.message }]
    }));
    return settle(moveFeedback(list));
  } catch {
    return SAMPLES();
  }
};
export const saveTickets = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 50))); } catch { /* storage blocked */ } };
