import { useCallback, useEffect, useState } from 'react';
import { dayKey } from './learnerProgress';
import { PLANNER_LIVE } from '../data/features';
import { problemOfTheDay } from '../data/practiceBank';
import { subjectExtended } from '../data/learnerModules';

/* ══════════════════════════════════════════════════════════════
   CipherCoins: earned for showing up and doing the work.
   Store (localStorage, demo until a backend exists):
     { ledger:   [{ id, amount, label, kind, at }],   // every coin earned
       checkins: { 'YYYY-MM-DD': true },             // daily check-ins
       claimed:  { missionKey: true } }               // missions already paid out
   Missions are computed from learning progress; a finished mission
   is claimed by the learner (Claim → coins land in the ledger).
   Daily missions carry the date in their key, so they reset each day.
   Preview ("Experience before you pay") keeps coins for the visit only.
   ══════════════════════════════════════════════════════════════ */

const KEY = 'cs_dash_coins';
const EMPTY = { ledger: [], checkins: {}, claimed: {}, shared: {} };

/* Daily sign-in: +1 every day, shown as a 7-day cycle of dots */
export const CHECKIN_LADDER = [1, 1, 1, 1, 1, 1, 1];
export const DAILY_REWARD = 1; // sign-in, Problem of the Day, LinkedIn share: +1 each

/* Weekly practice targets (questions solved Monday–Sunday) and their coins */
export const WEEKLY_TIERS = [[15, 7], [25, 14], [50, 28]];

/* LinkedIn mission: post your progress tagged "#DayN at CipherSchools", then paste the post's link.
   N counts the days you've posted: #Day1, #Day2, … */
export const linkedInTag = (day) => `#Day${day} at CipherSchools`;
export const linkedInDay = (shared = {}, today = dayKey()) =>
  shared[today] ? Object.keys(shared).filter((d) => d <= today).length : Object.keys(shared).filter((d) => d < today).length + 1;
// Opens LinkedIn's post composer with the day's tag filled in
export const linkedInComposeUrl = (day) =>
  `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(`${linkedInTag(day)} 🚀\n\nToday I worked on: `)}`;
/* A LinkedIn post link: linkedin.com/posts/… or linkedin.com/feed/update/urn:li:activity|share|ugcPost:<id> */
const LINKEDIN_POST = /^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\/(posts\/[\w%-]+|feed\/update\/urn:li:(activity|share|ugcPost):\d+)\/?(\?.*)?$/i;
export const checkLinkedInPost = (raw, shared = {}) => {
  const url = (raw || '').trim();
  if (!url) return 'Paste the link to your LinkedIn post.';
  if (!LINKEDIN_POST.test(url)) return 'That isn\'t a LinkedIn post link. Open your post, tap ··· › Copy link to post, and paste it here.';
  const clean = url.split('?')[0].replace(/\/$/, '').toLowerCase();
  if (Object.values(shared).some((u) => typeof u === 'string' && u.split('?')[0].replace(/\/$/, '').toLowerCase() === clean)) return 'This post was already used on another day. Share a new one.';
  return null;
};

const DAY = 86400000;
const shiftDay = (key, n) => {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(new Date(y, m - 1, d).getTime() + n * DAY));
};

/* Consecutive days (ending today, or yesterday if today isn't done yet) that pass `has` */
const runEndingNow = (has, today) => {
  let start = has(today) ? today : shiftDay(today, -1);
  let n = 0;
  while (has(start)) { n += 1; start = shiftDay(start, -1); }
  return n;
};

const read = () => {
  try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return EMPTY; }
};

/* Levels: reached by total coins earned (spending later never lowers a level) */
export const LEVELS = [0, 100, 250, 500, 1000, 1750, 2750, 4000, 6000, 9000];
export const levelOf = (earned) => {
  let lv = 1;
  LEVELS.forEach((need, i) => { if (earned >= need) lv = i + 1; });
  const next = LEVELS[lv] ?? null; // coins needed for the next level (null at the top)
  const from = LEVELS[lv - 1];
  return { level: lv, next, from, pct: next ? Math.round(((earned - from) / (next - from)) * 100) : 100 };
};

const entry = (id, amount, label, kind) => ({ id, amount, label, kind, at: new Date().toISOString() });

/* First open of the day checks in automatically: returns the updated store and the toast to show */
const autoCheckIn = (store) => {
  const today = dayKey();
  if (store.checkins[today]) return { store, toast: null };
  const streakBefore = runEndingNow((k) => store.checkins[k], today); // ends yesterday (today isn't in yet)
  const pos = streakBefore % CHECKIN_LADDER.length;
  const amount = CHECKIN_LADDER[pos];
  const id = `checkin:${today}`;
  return {
    store: {
      ...store,
      checkins: { ...store.checkins, [today]: true },
      claimed: { ...store.claimed, [id]: true },
      ledger: [...store.ledger, entry(id, amount, 'Daily sign-in', 'checkin')]
    },
    toast: { amount, kind: 'checkin', streak: streakBefore + 1, label: `Day ${streakBefore + 1} streak · signed in`, id }
  };
};

export const useCipherCoins = (preview) => {
  // Read once, check in for today if needed (preview: coins last for this visit only)
  const [boot] = useState(() => autoCheckIn(preview ? EMPTY : read()));
  const [store, setStore] = useState(boot.store);
  const [toast, setToast] = useState(boot.toast);

  useEffect(() => {
    if (preview) return;
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage blocked */ }
  }, [store, preview]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const claim = useCallback((m) => {
    if (m.status !== 'ready') return;
    setStore((s) => (s.claimed[m.key] ? s : {
      ...s,
      claimed: { ...s.claimed, [m.key]: true },
      ledger: [...s.ledger, entry(m.key, m.reward, m.title, m.group)]
    }));
    setToast({ amount: m.reward, label: m.title, kind: 'claim', id: `${m.key}:${Date.now()}` });
  }, []);

  // Several at once (Claim all): one toast with the total
  const claimMany = useCallback((list) => {
    const ready = list.filter((m) => m.status === 'ready');
    if (!ready.length) return;
    setStore((s) => {
      const fresh = ready.filter((m) => !s.claimed[m.key]);
      return {
        ...s,
        claimed: { ...s.claimed, ...Object.fromEntries(fresh.map((m) => [m.key, true])) },
        ledger: [...s.ledger, ...fresh.map((m) => entry(m.key, m.reward, m.title, m.group))]
      };
    });
    setToast({ amount: ready.reduce((a, m) => a + m.reward, 0), label: `${ready.length} missions claimed`, kind: 'claim', id: `many:${Date.now()}` });
  }, []);

  // LinkedIn: a valid, unused post link marks today's share mission as done (ready to claim). Returns an error or null.
  const submitLinkedIn = useCallback((url) => {
    const error = checkLinkedInPost(url, store.shared || {});
    if (error) return error;
    setStore((s) => ({ ...s, shared: { ...(s.shared || {}), [dayKey()]: url.trim() } }));
    return null;
  }, [store.shared]);

  const today = dayKey();
  const checkedToday = !!store.checkins[today];
  const checkinStreak = runEndingNow((k) => store.checkins[k], today);
  const ladderPos = ((checkedToday ? checkinStreak - 1 : checkinStreak) % CHECKIN_LADDER.length + CHECKIN_LADDER.length) % CHECKIN_LADDER.length;
  const balance = store.ledger.reduce((a, e) => a + e.amount, 0);
  const earned = balance; // nothing is spent until the rewards store opens
  const weekFrom = shiftDay(today, -6); // last 7 days, today included
  const thisWeek = store.ledger.filter((e) => dayKey(new Date(e.at)) >= weekFrom).reduce((a, e) => a + e.amount, 0);

  return {
    store, balance, earned, thisWeek, today, checkedToday, checkinStreak, ladderPos, level: levelOf(earned),
    claim, claimMany, submitLinkedIn, toast, dismissToast: () => setToast(null)
  };
};

/* ───────────── Missions ───────────── */

/* Learning streaks pay one coin per day of the streak: 3 days → +3, 7 → +7 … */
const STREAK_LADDER = [3, 7, 14, 30].map((n) => [n, n]);

const mondayOf = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return shiftDay(key, -((date.getDay() + 6) % 7));
};

/* Every mission, grouped, with live progress and its state:
   'ready' (claim it) · 'claimed' · 'open' (still to do) */
export const buildMissions = (ctx, coins) => {
  const { progress, enrollment } = ctx;
  const today = coins.today;
  const act = progress.activity || {};
  const dayOf = (k) => act[k] || {};
  const status = (key, done, total) => (coins.store.claimed[key] ? 'claimed' : done >= total ? 'ready' : 'open');
  const make = (group, key, title, desc, done, total, reward, to) => ({
    group, key, title, desc, done: Math.min(done, total), total, reward, to, status: status(key, done, total)
  });

  const solved = Object.keys(progress.practice || {}).length;

  /* Daily: sign in, Problem of the Day, share on LinkedIn (+1 each, reset at midnight) */
  const dsa = ctx.modules.find((m) => m.id === 'dsa');
  const potd = dsa ? problemOfTheDay(dsa, subjectExtended(ctx.extended, dsa, dsa.subjects[0])) : null;
  const potdDone = potd && progress.practice[potd.item.id] ? 1 : 0;
  const daily = [
    { ...make('daily', `checkin:${today}`, 'Sign in', 'Automatic when you open the dashboard', coins.checkedToday ? 1 : 0, 1, DAILY_REWARD), icon: 'signin' },
    { ...make('daily', `daily:${today}:potd`, 'Solve the Problem of the Day', potd ? potd.item.title : 'A new DSA problem every day', potdDone, 1, DAILY_REWARD, '/dashboard/practice/dsa-pro'), icon: 'potd' },
    { ...make('daily', `daily:${today}:linkedin`, 'Share your progress on LinkedIn', `Post it as ${linkedInTag(linkedInDay(coins.store.shared, today))} and add the link`, coins.store.shared?.[today] ? 1 : 0, 1, DAILY_REWARD), icon: 'linkedin', action: 'linkedin', day: linkedInDay(coins.store.shared, today), postUrl: typeof coins.store.shared?.[today] === 'string' ? coins.store.shared[today] : null }
  ];

  /* Practice: three weekly targets on one track, Monday to Sunday */
  let weekSolved = 0;
  const monday = mondayOf(today);
  for (let i = 0; i < 7; i++) weekSolved += dayOf(shiftDay(monday, i)).practice || 0;
  const practice = WEEKLY_TIERS.map(([n, r]) => make('practice', `practice:week:${monday}:${n}`, `Solve ${n} questions this week`, 'Resets every Monday', weekSolved, n, r, '/dashboard/practice'));
  const daysLeft = 7 - ((new Date().getDay() + 6) % 7); // today included

  /* Learning streak (days with practice, a test or a mock; watching lectures earns no coins) */
  const hasActivity = (k) => ['practice', 'test', 'interview'].some((x) => (act[k]?.[x] || 0) > 0);
  const learnStreak = runEndingNow(hasActivity, today);
  const streaks = STREAK_LADDER.map(([n, r]) => make('streak', `streak:${n}`, `${n}-day learning streak`, 'Learn something every day', learnStreak, n, r, '/dashboard/activity'));

  /* Bonuses (referrals are shown on their own card) */
  const l = enrollment.learner || {};
  const profileFields = ['name', 'email', 'phone', 'college', 'passoutYear', 'linkedin'];
  const filled = profileFields.filter((k) => (l[k] || '').trim()).length;
  const bonuses = [
    make('bonus', 'bonus:welcome', 'Welcome bonus', 'For joining CipherSchools', 1, 1, 100),
    make('bonus', 'bonus:profile', 'Complete your profile', 'Fill every field in My Account', filled, profileFields.length, 50, '/dashboard/account'),
    // hidden while the Planner is "Coming soon"
    ...(PLANNER_LIVE ? [make('bonus', 'bonus:planner', 'Tick off a planned task', 'Complete a task in the Planner', plannerDone(), 1, 30, '/dashboard/planner')] : [])
  ];

  return {
    learnStreak,
    weekly: { solved: weekSolved, daysLeft, tiers: WEEKLY_TIERS, total: solved },
    groups: [
      { id: 'daily', title: 'Daily missions', note: 'Reset at midnight', items: daily },
      { id: 'practice', title: 'Practice missions', note: `Weekly · ${daysLeft} day${daysLeft === 1 ? '' : 's'} left`, items: practice },
      { id: 'streak', title: 'Streak bonuses', note: `${learnStreak}-day learning streak`, items: streaks },
      { id: 'bonus', title: 'Bonuses', note: 'One-time', items: bonuses }
    ]
  };
};

/* Planner tasks marked done (the Planner keeps its own store) */
const plannerDone = () => {
  try {
    const p = JSON.parse(localStorage.getItem('cs_dash_planner') || 'null');
    return Object.values(p?.tasks || {}).flat().filter((t) => t.done).length;
  } catch { return 0; }
};

export const fmtCoins = (n) => n.toLocaleString('en-IN');

/* A short, stable referral code from the learner's name */
export const referralCode = (name = 'learner') => {
  const base = name.trim().split(/\s+/)[0].replace(/[^a-z]/gi, '').toUpperCase().slice(0, 6) || 'CIPHER';
  const n = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 900 + 100;
  return `${base}${n}`;
};
