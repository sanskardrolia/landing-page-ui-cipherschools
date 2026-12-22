import { FREE_PROBLEMS, readFreeSolved } from '../data/freePractice';
import { subjectExtended } from '../data/learnerModules';
import { WORKSPACE_KINDS, practiceForUnit } from '../data/practiceBank';
import { SHOW_DEMO_PROGRESS } from './demoActivity';
import { dayKey } from './learnerProgress';
import { attemptsFromActivity, mergeAttempts, readAttempts } from './practiceAttempts';

/* ──────────────────────────────────────────────────────────────
   Numbers for the learner profile: problems solved per group (DSA, SQL,
   Development, System Design), topic and difficulty, and the latest solves. Module problems
   the plan includes plus the open Practice list.
   DEMO: with SHOW_DEMO_PROGRESS on, sample solves are added so a fresh
   account isn't empty (same switch as the dashboard's other samples).
   ────────────────────────────────────────────────────────────── */

const PROFILE_LEVELS = ['Easy', 'Medium', 'Hard'];
const SAMPLE_SHARE = { Easy: 0.46, Medium: 0.27, Hard: 0.12 };

/* Topic groups on My activity. Development splits by the kind of work; the rest have one list. */
const GROUPS = [
  { id: 'dsa', title: 'Data Structures & Algorithms', parts: [''] },
  { id: 'sql', title: 'SQL', parts: [''] },
  { id: 'dev', title: 'Development', parts: ['Feature Development', 'Debugging'] },
  { id: 'sd', title: 'System Design', parts: [''] }
];
const KIND_GROUP = { coding: ['dsa', ''], sql: ['sql', ''], vibe: ['dev', 'Feature Development'], debugging: ['dev', 'Debugging'], sd: ['sd', ''] };
const TRACK_GROUP = { DSA: ['dsa', ''], SQL: ['sql', ''] }; // open Practice; Programming isn't one of the groups

/* Every problem the plan includes, plus the open Practice list */
const allProblems = (ctx, modules) => [
  ...modules.flatMap((mod) => mod.subjects.flatMap((subj) => subj.units.flatMap((unit) =>
    practiceForUnit(mod, unit, subjectExtended(ctx.extended, mod, subj))
      .filter((p) => KIND_GROUP[p.kind])
      .map((p) => ({
        id: p.id, title: p.title, level: p.level, from: mod.title, modId: mod.id, to: `/dashboard/m/${mod.id}/practice/${p.id}`,
        coding: WORKSPACE_KINDS.includes(p.kind), group: KIND_GROUP[p.kind], topic: unit.title, topicTo: `/dashboard/m/${mod.id}?tab=practice`
      }))))),
  ...FREE_PROBLEMS.map((p) => ({
    id: p.id, title: p.title, level: p.level, from: p.track, to: `/dashboard/practice/${p.id}`,
    coding: true, group: TRACK_GROUP[p.track], topic: p.topics[0], topicTo: `/dashboard/practice?track=${p.track}`
  }))
];

const tally = (list, solved) => ({ done: list.filter((p) => solved.has(p.id)).length, total: list.length });

/* Solved / total per topic, inside each group (and each part of Development) */
const groupTopics = (problems, solved) => GROUPS.map(({ id, title, parts }) => {
  const inGroup = problems.filter((p) => p.group?.[0] === id);
  return {
    id, title, ...tally(inGroup, solved),
    levels: PROFILE_LEVELS.map((level) => ({ title: level, ...tally(inGroup.filter((p) => p.level === level), solved) })).filter((l) => l.total > 0),
    parts: parts.map((part) => {
      const list = inGroup.filter((p) => p.group[1] === part);
      const topics = [...new Set(list.map((p) => p.topic))].map((topic) => {
        const own = list.filter((p) => p.topic === topic);
        return { title: topic, to: own[0].topicTo, ...tally(own, solved) };
      }).sort((x, y) => y.done - x.done || x.title.localeCompare(y.title));
      return { title: part, ...tally(list, solved), topics };
    }).filter((p) => p.total > 0)
  };
}).filter((g) => g.total > 0);

// Steady 0–99 per problem, so sample solves spread over every topic
const spread = (id) => [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261) % 100;

export const profileStats = (ctx, modules, activity) => {
  const everything = allProblems(ctx, modules);
  const problems = everything.filter((p) => p.coding); // System Design counts in its group, not among recent coding solves
  const freeSolved = readFreeSolved();
  const solved = new Set(everything.filter((p) => ctx.progress.practice[p.id] || freeSolved[p.id]).map((p) => p.id));

  // When each was last solved; free Practice keeps its own solve time
  const when = mergeAttempts(readAttempts(), attemptsFromActivity(ctx.progress.activity));
  const recent = problems.filter((p) => solved.has(p.id))
    .map((p) => ({ ...p, at: when[p.id]?.last || (typeof freeSolved[p.id] === 'string' ? freeSolved[p.id] : null) }))
    .filter((p) => p.at)
    .sort((a, b) => new Date(b.at) - new Date(a.at));

  if (SHOW_DEMO_PROGRESS) {
    const sampled = [];
    everything.forEach((p) => {
      if (solved.has(p.id) || spread(p.id) >= SAMPLE_SHARE[p.level] * 100) return;
      solved.add(p.id);
      if (p.coding) sampled.push(p);
    });
    // Sample solves sit on the latest past days that show practice in the heatmap
    const today = dayKey();
    const days = Object.keys(activity).filter((k) => k < today && activity[k].practice).sort().reverse();
    const titles = new Set(recent.map((p) => p.title));
    const picks = sampled.map((_, i) => sampled[(i * 37) % sampled.length])
      .filter((p) => !titles.has(p.title) && titles.add(p.title)).slice(0, 6);
    picks.forEach((p, i) => { if (days[i]) recent.push({ ...p, at: `${days[i]}T12:00:00` }); });
    recent.sort((a, b) => new Date(b.at) - new Date(a.at));
  }

  return { topicGroups: groupTopics(everything, solved), recent: recent.slice(0, 6) };
};
