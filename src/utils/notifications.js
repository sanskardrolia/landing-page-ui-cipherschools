import { useMemo, useSyncExternalStore } from 'react';
import { CalendarDays, Code2, Activity, BookOpen, Gift, ListChecks, Mic } from 'lucide-react';
import { NEW_PROBLEMS_ADDED, newInModule } from '../data/newProblems';
import { moduleUnlocked, subjectExtended, subjectInterview } from '../data/learnerModules';
import { PLANNER_LIVE } from '../data/features';
import { dayKey } from './learnerProgress';

/* ══════════════════════════════════════════════════════════════
   The notifications feed, shared by the top-bar bell and the
   My Notifications page (/dashboard/notifications), newest first.
   Read state stays on this device; both places update together.
   For now it holds one message, WELCOME, dated the day the learner
   joined. Set SHOW_DEMO_NOTIFICATIONS to true to add the samples below.
   An item goes somewhere (`to`) or opens a longer `message` on the page.
   ══════════════════════════════════════════════════════════════ */

const SHOW_DEMO_NOTIFICATIONS = false;
const READ_KEY = 'cs_notif_read';

/* read ids, kept as the saved JSON text so every reader sees the same snapshot */
const listeners = new Set();
let memory = null; // used when storage is blocked
const snapshot = () => { try { return localStorage.getItem(READ_KEY) ?? memory ?? '[]'; } catch { return memory ?? '[]'; } };
const parse = (text) => { try { return new Set(JSON.parse(text) || []); } catch { return new Set(); } };
const subscribe = (fn) => {
  listeners.add(fn);
  window.addEventListener('storage', fn); // another tab
  return () => { listeners.delete(fn); window.removeEventListener('storage', fn); };
};
const markRead = (ids) => {
  memory = JSON.stringify([...new Set([...parse(snapshot()), ...ids])]);
  try { localStorage.setItem(READ_KEY, memory); } catch { /* storage off: kept for this visit */ }
  listeners.forEach((fn) => fn());
};

/* local calendar date, so "Today" changes at midnight here */
const dateOf = (day) => new Date(`${day}T00:00:00`);

export const whenLabel = (day) => {
  const days = Math.max(0, Math.round((dateOf(dayKey()) - dateOf(day)) / 86400000));
  return days === 0 ? 'Today' : days === 1 ? 'Yesterday' : days < 7 ? `${days} days ago` : dateOf(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const samples = (ctx) => {
  const mods = ctx.preview ? ctx.modules : ctx.modules.filter((m) => moduleUnlocked(m, ctx.planId, ctx.devTrack));
  const today = dayKey();
  const watchedToday = ctx.progress.activity?.[today]?.lecture > 0;
  const interviewMod = !ctx.preview && mods.find((m) => m.subjects.some((s) => subjectInterview(m, s)));
  const dsa = mods.find((m) => m.id === 'dsa');
  const hasDp = dsa?.subjects.some((s) => s.units.some((u) => u.title === 'Dynamic Programming'));

  return [
    // a new one each day, until a lecture is finished that day
    !watchedToday && { id: `streak:${today}`, Icon: Activity, title: 'Keep your streak going', body: 'Finish one lecture today to stay on track.', at: today, to: '/dashboard/content' },
    interviewMod && { id: 'interviews:open', Icon: Mic, title: 'Mock interviews are open', body: 'Pick a slot that works for you this week.', at: '2026-12-23', to: `/dashboard/m/${interviewMod.id}?tab=interview` },
    ...mods
      .map((m) => ({ m, n: newInModule(m, (s) => subjectExtended(ctx.extended, m, s)) }))
      .filter((x) => x.n > 0)
      .map(({ m, n }) => ({
        id: `new-problems:${m.id}:${NEW_PROBLEMS_ADDED}`,
        Icon: ListChecks,
        title: `${n} new problem${n === 1 ? '' : 's'} in ${m.title}`,
        body: 'Look for the "Newly added" label in the Problem tab.',
        at: NEW_PROBLEMS_ADDED,
        to: `/dashboard/m/${m.id}?tab=practice`
      })),
    hasDp && { id: 'new-lectures:dsa', Icon: BookOpen, title: `4 new lectures in ${dsa.title}`, body: 'Graphs and dynamic programming are now available.', at: '2026-11-20', to: '/dashboard/m/dsa' },
    { id: 'feature:buddy', orb: true, title: 'Meet Kobi', body: 'Tap Ask Kobi in any lecture for a quiz, runnable code or a simple explanation.', at: '2026-11-18', to: '/dashboard/content' },
    { id: 'feature:free-practice', Icon: Code2, title: 'Free DSA practice is live', body: 'Interview questions you can solve anytime, separate from your course.', at: '2026-11-15', to: '/dashboard/practice' },
    !PLANNER_LIVE && { id: 'soon:planner', Icon: CalendarDays, title: 'Planner is coming soon', body: 'Plan your week, add lectures and problems in a tap and set a weekly goal.', at: '2026-11-12' }
  ].filter(Boolean);
};

/* message: a string is a paragraph, { head } a bold line, { list } bullets of [label, text] */
const WELCOME = {
  id: 'welcome:waitlist',
  Icon: Gift,
  title: 'Welcome to CipherSchools! 🚀',
  body: 'Enjoy 2 months of FREE access to the platform.',
  message: [
    'Thank you for joining the CipherSchools waitlist!',
    'As a token of appreciation, enjoy 2 months of FREE access to the platform.',
    { head: 'What’s coming?' },
    'We’re rolling out content in phases:',
    { list: [
      ['Phase 01', 'DSA & OOPs'],
      ['Phase 02', 'DBMS'],
      ['Phase 03', 'Development'],
      ['Phase 04', 'Beyond Development'],
      ['Phase 05', 'Generative AI']
    ] },
    { head: 'Coming Soon:', text: 'Computer Networks (CN) & Operating Systems (OS).' },
    'More content, features, and learning experiences will unlock with every phase.',
    'Happy Learning!',
    { head: 'Team CipherSchools' }
  ]
};

const buildList = (ctx) => {
  const joined = new Date(ctx.enrollment.paidAt || Date.now());
  const welcome = { ...WELCOME, at: dayKey(Number.isNaN(joined.getTime()) ? new Date() : joined) };
  return SHOW_DEMO_NOTIFICATIONS ? [welcome, ...samples(ctx)].sort((a, b) => b.at.localeCompare(a.at)) : [welcome];
};

/* → { list: [{ …item, unread }], unread: count, markRead(ids), markAllRead() } */
export const useNotifications = (ctx) => {
  const saved = useSyncExternalStore(subscribe, snapshot);
  const items = useMemo(() => buildList(ctx), [ctx]);
  const read = parse(saved);
  const list = items.map((n) => ({ ...n, unread: !read.has(n.id) }));
  return {
    list,
    unread: list.filter((n) => n.unread).length,
    markRead,
    markAllRead: () => markRead(items.map((n) => n.id))
  };
};
