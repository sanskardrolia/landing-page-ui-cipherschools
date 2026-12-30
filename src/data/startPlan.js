import { findFreeProblem, readFreeSolved } from './freePractice';
import { practiceForUnit, problemOfTheDay } from './practiceBank';
import { moduleUnlocked, subjectLectures } from './learnerModules';
import { dayKey } from '../utils/learnerProgress';

/* ══════════════════════════════════════════════════════════════
   "Where to start": the plan behind the Overview banner and
   /dashboard/start (paid plans). In order: 10 days of programming,
   30 DSA questions in 30 days, keep the streak, then kick-starts for
   Development and System Design.
   Ids: `fp-…` is the free question bank; `dsa--unit--n` is DSA Basics,
   which every paid plan has. So the first three steps suit every plan.
   Nothing is stored here: a step is done when its questions are.
   ══════════════════════════════════════════════════════════════ */

export const START_PATH = '/dashboard/start';
export const FROM_START = 'from=start';

/* Two questions a day */
const PROGRAMMING = [
  ['Basics', 'celsius', 'simple-interest'],
  ['Conditions', 'leap-year', 'largest-of-three'],
  ['Loops', 'fizzbuzz', 'factorial'],
  ['Digits', 'sum-of-digits', 'palindrome-number'],
  ['Number logic', 'prime-number', 'armstrong'],
  ['Strings', 'count-vowels', 'reverse-string'],
  ['Arrays', 'largest-element', 'second-largest'],
  ['Patterns', 'star-triangle', 'running-total'],
  ['Recursion', 'fibonacci', 'gcd'],
  ['Bring it together', 'word-frequency', 'matrix-spiral']
];

/* One question a day, easier topics first */
const DSA = [
  ['Arrays', 'dsa--arrays--0', 'dsa--arrays--1', 'fp-best-time-stock', 'fp-majority-element', 'fp-binary-search', 'fp-product-except-self', 'fp-merge-intervals'],
  ['Strings', 'dsa--strings--0', 'dsa--strings--1', 'fp-group-anagrams', 'fp-longest-substring', 'dsa--strings--2'],
  ['Recursion', 'dsa--recursion--0', 'dsa--recursion--1'],
  ['Linked List', 'dsa--linked-list--0', 'dsa--linked-list--1'],
  ['Stack & Heap', 'dsa--stack-queue--0', 'dsa--stack-queue--1', 'fp-kth-largest'],
  ['Trees', 'dsa--trees--0', 'dsa--trees--1', 'fp-lca-bst', 'dsa--trees--2'],
  ['Graphs', 'dsa--graphs--1', 'dsa--graphs--0', 'dsa--graphs--2'],
  ['Final stretch', 'dsa--arrays--2', 'fp-coin-change', 'fp-trapping-rain', 'dsa--linked-list--2']
];

const question = (ctx, solved, id, topic) => {
  if (id.startsWith('fp-')) {
    const p = findFreeProblem(id);
    return p && { id, topic, title: p.title, level: p.level, to: `/dashboard/practice/${id}?${FROM_START}`, done: !!solved[id] };
  }
  const [modId, unitId] = id.split('--');
  const mod = ctx.modules.find((m) => m.id === modId);
  const unit = mod?.subjects.flatMap((s) => s.units).find((u) => u.id === unitId);
  const p = unit && practiceForUnit(mod, unit, false).find((x) => x.id === id);
  return p && { id, topic, title: p.title, level: p.level, to: `/dashboard/m/${modId}/practice/${id}?${FROM_START}`, done: !!ctx.progress.practice[id] };
};

/* Kick-start: the first lectures of a subject, then its first hands-on work */
const LABEL = { debugging: 'Fix a bug', vibe: 'Build a feature', sd: 'Design it on the board' };
const kickstart = (ctx, modId, subjectOf, kinds) => {
  const mod = ctx.modules.find((m) => m.id === modId);
  if (!mod || !moduleUnlocked(mod, ctx.planId)) return null; // not in this plan
  const subj = subjectOf(mod);
  const lectures = subjectLectures(subj).slice(0, 2).map((l) => ({
    id: l.id, kind: 'lecture', label: `Watch · ${l.mins} min`, title: l.title, to: `/dashboard/m/${modId}/watch/${l.id}`, done: !!ctx.progress.watched[l.id]
  }));
  const items = practiceForUnit(mod, subj.units[0], false);
  const work = kinds.map((k, i) => items.filter((p) => p.kind === k)[kinds.slice(0, i).filter((x) => x === k).length]).filter(Boolean).map((p) => ({
    id: p.id, kind: p.kind, label: LABEL[p.kind], title: p.title, to: `/dashboard/m/${modId}/practice/${p.id}?${FROM_START}`, done: !!ctx.progress.practice[p.id]
  }));
  return { tasks: [...lectures, ...work], subject: subj, moreTo: `/dashboard/m/${modId}?subject=${subj.id}` };
};

/* Days in a row with something solved, from the learner's own work only (no sample activity) */
const streakOf = (ctx, solved) => {
  const days = new Set(Object.values(solved).map((at) => dayKey(new Date(at))));
  Object.entries(ctx.progress.activity || {}).forEach(([k, d]) => { if (d.practice || d.test || d.interview) days.add(k); });
  const back = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  let count = 0;
  for (let n = days.has(dayKey()) ? 0 : 1; days.has(dayKey(back(n))); n++) count += 1;
  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => ({ key: dayKey(back(n)), day: back(n).toLocaleDateString('en-IN', { weekday: 'short' }), on: days.has(dayKey(back(n))), today: n === 0 }));
  return { count, week };
};

/* Steps open one at a time, so the page never shows everything at once. `after` says what opens a closed one.
   A step the learner has already started is always open. The Problem of the Day is open from day one. */
const openUp = ([programming, dsa, streak, development, design]) => {
  const full = (s) => s.done === s.total;
  const set = (s, open, after) => Object.assign(s, { open: open || s.done > 0, after });
  set(programming, true);
  set(dsa, full(programming), 'Opens when you finish Programming');
  set(streak, true);
  set(development, full(dsa), 'Opens when you finish the 30 DSA questions');
  set(design, development.locked ? development.open : development.open && full(development), development.locked ? development.after : 'Opens when you finish Development');
};

const dsaMod = (ctx) => ctx.modules.find((m) => m.id === 'dsa');

export const startPlan = (ctx) => {
  const solved = readFreeSolved();
  const programming = PROGRAMMING.map(([topic, ...ids]) => ({ topic, items: ids.map((id) => question(ctx, solved, `fp-${id}`, topic)).filter(Boolean) }));
  const dsa = DSA.flatMap(([topic, ...ids]) => ids.map((id) => question(ctx, solved, id, topic)).filter(Boolean)).map((q) => ({ topic: q.topic, items: [q] }));
  const dev = kickstart(ctx, 'development', (m) => m.subjects[0], ['debugging', 'vibe']);
  const design = kickstart(ctx, 'beyond-development', (m) => m.subjects.find((s) => s.id === 'system-design'), ['sd', 'sd']);
  const potd = problemOfTheDay(dsaMod(ctx), false)?.item;

  const step = (id, short, items) => ({ id, short, items, done: items.filter((i) => i.done).length, total: items.length, next: items.find((i) => !i.done) || null });
  const steps = [
    { ...step('programming', 'Programming', programming.flatMap((d) => d.items)), days: programming },
    { ...step('dsa', '30 DSA questions', dsa.flatMap((d) => d.items)), days: dsa },
    { id: 'streak', short: 'Daily streak', ...streakOf(ctx, solved), potd: potd && { title: potd.title, level: potd.level, done: !!ctx.progress.practice[potd.id], to: `/dashboard/m/dsa/practice/${potd.id}?${FROM_START}` } },
    { ...step('development', 'Development', dev?.tasks || []), locked: !dev, moreTo: dev?.moreTo, subject: dev?.subject },
    { ...step('design', 'System Design', design?.tasks || []), locked: !design, moreTo: design?.moreTo }
  ];
  openUp(steps);
  // Where the learner is: the first step with something left. The streak never ends, so it's skipped.
  const current = steps.find((s) => s.next) || null;
  const counted = steps.filter((s) => s.items);
  return { steps, current, done: counted.reduce((n, s) => n + s.done, 0), total: counted.reduce((n, s) => n + s.total, 0) };
};

/* Back / Previous / Next for a question opened from the plan; null if it isn't one of its questions */
export const planNav = (ctx, itemId) => {
  const { steps } = startPlan(ctx);
  const list = steps.flatMap((s) => s.items || []).filter((i) => i.kind !== 'lecture');
  const at = list.findIndex((i) => i.id === itemId);
  // today's problem isn't on the list, but still goes back to the plan
  return { backTo: START_PATH, prevTo: (at > 0 && list[at - 1].to) || null, nextTo: (at >= 0 && list[at + 1]?.to) || null };
};
