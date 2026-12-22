import { allLectures, subjectExtended, subjectInterview, subjectTests } from '../data/learnerModules';
import { practiceForUnit } from '../data/practiceBank';
import { INTERVIEW_PASS_PCT as IV_PCT, TEST_AVG_PCT as AVG_PCT, stageTests } from '../data/testBank';
import { SHOW_DEMO_PROGRESS } from './demoActivity';

/* Certificate rules, shared by the Certificates page and the learner profile */

/* Modules whose subjects each earn their own certificate */
const SPLIT_BY_SUBJECT = ['dsa'];

const WATCH_PCT = 80;
const PRACTICE_PCT = 80;

export const CRITERIA = [
  { key: 'lectures', label: 'Videos watched', caption: `${WATCH_PCT}% of the lectures`, short: `Watch ${WATCH_PCT}% videos`,
    detail: `Watch ${WATCH_PCT}% of all the lectures in the module, across every subject.` },
  { key: 'practice', label: 'Problems solved', caption: `${PRACTICE_PCT}% of the practice`, short: `Practice ${PRACTICE_PCT}% problems`,
    detail: `Solve ${PRACTICE_PCT}% of the practice: coding problems, MCQ sets and SQL queries all count.` },
  { key: 'tests', label: `${AVG_PCT}% test average`, caption: 'All tests, per subject', short: `Tests: ${AVG_PCT}%+ avg per subject`,
    detail: `Attend every test. In each subject your scores must average ${AVG_PCT}% or more, e.g. (70% + 70% + 70%) ÷ 3 = 70%. Your best attempt of each test counts.` },
  { key: 'interview', label: `${IV_PCT}% in mock interview`, caption: 'Each subject', short: `Mock interview: ${IV_PCT}%+`,
    detail: `Attend the A.I. mock interview for each subject in the module and score ${IV_PCT}% or more. You can book again to retake it.` }
];


/* Tests, per subject: every test attempted, and the scores averaging AVG_PCT or more.
   Attempts saved before scores existed have none: they count as attempted but are left out of the average. */
const subjectTestsMet = (ids, tests) => {
  if (!ids.every((id) => tests[id]?.count > 0)) return false;
  const scores = ids.map((id) => tests[id].score).filter((v) => typeof v === 'number');
  return scores.length === 0 || scores.reduce((a, v) => a + v, 0) / scores.length >= AVG_PCT;
};

const requirements = (mod, progress, extended) => {
  const { watched, practice, tests } = progress;
  const ivScores = progress.interviewScores || {};
  const lectures = allLectures(mod);
  const lecturesDone = lectures.filter((l) => watched[l.id]).length;

  const problems = new Set();
  const testsBySubject = [];
  const interviewKeys = new Set();
  mod.subjects.forEach((subj) => {
    const isExt = subjectExtended(extended, mod, subj);
    subj.units.forEach((u) => practiceForUnit(mod, u, isExt).forEach((p) => problems.add(p.id)));
    const ids = [
      ...stageTests(mod, subj).map((t) => t.id),
      ...subjectTests(mod, subj).map((t) => `${mod.id}:${t.kind}:${t.perSubject ? subj.id : 'module'}`)
    ];
    if (ids.length) testsBySubject.push([...new Set(ids)]);
    const iv = subjectInterview(mod, subj);
    if (iv) interviewKeys.add(`${mod.id}:interview:${iv.perSubject ? subj.id : 'module'}:1`);
  });
  const problemsDone = [...problems].filter((id) => practice[id]).length;
  const subjectsMet = testsBySubject.filter((ids) => subjectTestsMet(ids, tests)).length;
  const interviewsDone = [...interviewKeys].filter((k) => (ivScores[k] ?? -1) >= IV_PCT).length;

  const atLeast = (done, total, pct) => total === 0 || done * 100 >= total * pct;
  const items = {
    lectures: { done: lecturesDone, total: lectures.length, ok: atLeast(lecturesDone, lectures.length, WATCH_PCT), need: Math.ceil((lectures.length * WATCH_PCT) / 100) },
    practice: { done: problemsDone, total: problems.size, ok: atLeast(problemsDone, problems.size, PRACTICE_PCT), need: Math.ceil((problems.size * PRACTICE_PCT) / 100) },
    tests: { done: subjectsMet, total: testsBySubject.length, ok: subjectsMet === testsBySubject.length, need: testsBySubject.length, unit: 'subjects' },
    interview: { done: interviewsDone, total: interviewKeys.size, ok: interviewsDone === interviewKeys.size, need: interviewKeys.size }
  };
  const list = CRITERIA.map((c) => ({ ...c, ...items[c.key] })).filter((c) => c.total > 0);
  // Overall: how far along each criterion is toward its own target, averaged
  const pct = Math.round(list.reduce((a, c) => a + Math.min(1, c.need ? c.done / c.need : 1), 0) / (list.length || 1) * 100);
  return { list, pct, earned: list.length > 0 && list.every((c) => c.ok) };
};

/* One row per certificate: what it needs, whether it's earned, its date and serial */
export const certificateRows = (ctx, mods, now) => {
  // DSA gets two certificates, Basics and Advanced: each a copy of the module holding just that subject
  const certs = mods.flatMap((mod) => (SPLIT_BY_SUBJECT.includes(mod.id)
    ? mod.subjects.map((subj) => ({ ...mod, subjects: [subj], title: subj.fullTitle || `DSA ${subj.title}`, certId: `${mod.id}-${subj.id}` }))
    : [{ ...mod, certId: mod.id }]));
  return certs.map((mod, i) => {
    const req = requirements(mod, ctx.progress, ctx.extended);
    const sample = SHOW_DEMO_PROGRESS && !ctx.preview && i === 0 && !req.earned;
    const earned = !ctx.preview && (req.earned || sample);
    const date = earned ? new Date(now - 12 * 86400000) : null;
    const serial = `CS-${mod.certId.replace(/[^a-z]/g, '').slice(0, 3).toUpperCase()}${mod.certId === mod.id ? '' : mod.subjects[0].id.slice(0, 1).toUpperCase()}-${String(1000 + i * 137).padStart(4, '0')}`;
    return { mod, req, earned, sample, date, serial };
  });
};
