import { useEffect, useState } from 'react';
import { Award, CircleCheck, Circle, Eye, Lock, Printer, X } from 'lucide-react';
import ModuleIcon from '../components/ModuleIcon';
import { allLectures, moduleUnlocked, subjectExtended, subjectInterview, subjectTests } from '../data/learnerModules';
import { practiceForUnit } from '../data/practiceBank';
import { INTERVIEW_PASS_PCT as IV_PCT, TEST_AVG_PCT as AVG_PCT, stageTests } from '../data/testBank';
import { SHOW_DEMO_PROGRESS } from '../utils/demoActivity';

/* ══════════════════════════════════════════════════════════════
   Certificates — /dashboard/certificates
   One certificate per module, earned when all four criteria are met:
     1. Watch 80% of the lectures
     2. Solve 80% of the practice problems
     3. Attempt every test; each subject's scores average 70%+
     4. Attend the mock interview(s) and score 70%+ in each
   Earned ones open full-size and print (or save as PDF from the print dialog).
   DEMO: with SHOW_DEMO_PROGRESS on, the first module shows as a
   sample earned certificate so the page isn't empty.
   ══════════════════════════════════════════════════════════════ */

/* Modules whose subjects each earn their own certificate */
const SPLIT_BY_SUBJECT = ['dsa'];

const fmt = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

const WATCH_PCT = 80;
const PRACTICE_PCT = 80;

const CRITERIA = [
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

const CertificateArt = ({ mod, name, date, serial }) => (
  <div className="dx-cert-art">
    <div className="dx-cert-art-top">
      <img src="/cipherschools-logo.png" alt="" />
      <span>CipherSchools</span>
    </div>
    <p className="dx-cert-kicker">Certificate of Completion</p>
    <p className="dx-cert-presented">This is presented to</p>
    <p className="dx-cert-name">{name}</p>
    <p className="dx-cert-for">for completing the <strong>{mod.title}</strong> module</p>
    <div className="dx-cert-foot">
      <span>{date ? fmt(date) : '—'}</span>
      <span className="dx-cert-seal"><Award size={20} /></span>
      <span>{serial}</span>
    </div>
  </div>
);

const DashboardCertificates = ({ ctx }) => {
  const name = ctx.preview ? 'Your name' : ctx.enrollment.learner?.name?.trim() || 'Learner';
  const mods = ctx.preview ? ctx.modules : ctx.modules.filter((m) => moduleUnlocked(m, ctx.planId, ctx.devTrack));
  const [open, setOpen] = useState(null);
  const [now] = useState(() => Date.now()); // fixed for this visit (sample earned date)

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // DSA gets two certificates, Basics and Advanced: each a copy of the module holding just that subject
  const certs = mods.flatMap((mod) => (SPLIT_BY_SUBJECT.includes(mod.id)
    ? mod.subjects.map((subj) => ({ ...mod, subjects: [subj], title: subj.fullTitle || `DSA ${subj.title}`, certId: `${mod.id}-${subj.id}` }))
    : [{ ...mod, certId: mod.id }]));
  const rows = certs.map((mod, i) => {
    const req = requirements(mod, ctx.progress, ctx.extended);
    const sample = SHOW_DEMO_PROGRESS && !ctx.preview && i === 0 && !req.earned;
    const earned = !ctx.preview && (req.earned || sample);
    const date = earned ? new Date(now - 12 * 86400000) : null;
    const serial = `CS-${mod.certId.replace(/[^a-z]/g, '').slice(0, 3).toUpperCase()}${mod.certId === mod.id ? '' : mod.subjects[0].id.slice(0, 1).toUpperCase()}-${String(1000 + i * 137).padStart(4, '0')}`;
    return { mod, req, earned, sample, date, serial };
  });
  const earnedCount = rows.filter((r) => r.earned).length;

  return (
    <div className="dx-certs">
      <header className="dx-page-head">
        <div>
          <p className="dx-muted">Earn a certificate for every module you complete.</p>
        </div>
        <span className="dx-page-head-meta"><Award size={15} /> {earnedCount} of {rows.length} earned</span>
      </header>

      {/* What it takes: the same four criteria for every module, drawn rather than written */}
      <section className="dx-card dx-cert-criteria" aria-labelledby="dx-cert-criteria-h">
        <h2 id="dx-cert-criteria-h">How to earn a certificate</h2>
        <ol className="dx-crit-steps">
          {CRITERIA.map(({ key, label, caption, detail }, i) => (
            <li key={key} title={detail}>
              <span className="dx-crit-num-circle" aria-hidden="true">{i + 1}</span>
              <div className="dx-crit-text">
                <small>Step {i + 1}</small>
                <strong>{label}</strong>
                <span>{caption}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="dx-cert-grid">
        {rows.map(({ mod, req, earned, sample, date, serial }) => {
          const { pct } = req;
          return (
            <article key={mod.certId} className={`dx-card dx-cert-card ${earned ? 'is-earned' : ''}`}>
              <div className="dx-cert-thumb">
                <CertificateArt mod={mod} name={name} date={date} serial={serial} />
                {!earned && <span className="dx-cert-veil"><Lock size={16} /> {ctx.preview ? 'Earned with a plan' : `${pct}% complete`}</span>}
              </div>
              <div className="dx-cert-body">
                <div className="dx-cert-title">
                  <span className="dx-mc-icon"><ModuleIcon mod={mod} size={16} /></span>
                  <h3>{mod.title}</h3>
                </div>
                {earned ? (
                  <>
                    <p className="dx-cert-status ok"><CircleCheck size={14} /> Earned {fmt(date)}{sample && <span className="dx-cert-sample">Sample</span>}</p>
                    <div className="dx-cert-actions">
                      <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={() => setOpen({ mod, date, serial })}><Eye size={14} /> View</button>
                    </div>
                  </>
                ) : (
                  <ul className="dx-cert-req">
                    {req.list.map((c) => (
                      <li key={c.key} className={c.ok ? 'ok' : ''}>
                        {c.ok ? <CircleCheck size={14} /> : <Circle size={14} />}
                        {c.short} <span>{c.done}/{c.total}{c.unit ? ` ${c.total === 1 ? c.unit.replace(/s$/, '') : c.unit}` : ''}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {open && (
        <div className="dx-dialog-backdrop dx-cert-modal" onClick={() => setOpen(null)} data-free>
          <div className="dx-cert-view" role="dialog" aria-modal="true" aria-label={`${open.mod.title} certificate`} onClick={(e) => e.stopPropagation()}>
            <div className="dx-cert-view-bar">
              <strong>{open.mod.title}</strong>
              <div>
                <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => window.print()}><Printer size={14} /> Print / Save PDF</button>
                <button type="button" className="dx-icon-btn" onClick={() => setOpen(null)} aria-label="Close"><X size={18} /></button>
              </div>
            </div>
            <div className="dx-cert-print">
              <CertificateArt mod={open.mod} name={name} date={open.date} serial={open.serial} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardCertificates;
