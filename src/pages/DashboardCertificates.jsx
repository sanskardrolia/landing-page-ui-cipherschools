import { useEffect, useRef, useState } from 'react';
import { Award, ChevronDown, CircleCheck, CirclePlay, ClipboardCheck, Eye, ListChecks, Lock, Mail, Mic, Printer, Share2, X } from 'lucide-react';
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
const fmtShort = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/* One icon per criterion, for the compact progress chips on each card */
const CRIT_ICON = { lectures: CirclePlay, practice: ListChecks, tests: ClipboardCheck, interview: Mic };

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

/* Share an earned certificate: LinkedIn, X, WhatsApp or email, from a small drop-down */
const GLYPHS = {
  linkedin: <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#0A66C2" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>,
  x: <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z" /></svg>,
  whatsapp: <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#25D366" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.31-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.49-8.41" /></svg>
};

const ShareMenu = ({ mod, serial }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', away);
    return () => document.removeEventListener('mousedown', away);
  }, [open]);
  const url = 'https://www.cipherschools.com';
  const text = `I just earned the ${mod.title} certificate from CipherSchools! Credential ID: ${serial}`;
  const enc = encodeURIComponent;
  const links = [
    ['linkedin', 'LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`],
    ['x', 'X', `https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`],
    ['whatsapp', 'WhatsApp', `https://wa.me/?text=${enc(`${text} ${url}`)}`],
    ['email', 'Email', `mailto:?subject=${enc(`My ${mod.title} certificate from CipherSchools`)}&body=${enc(`${text}\n\n${url}`)}`]
  ];
  return (
    <div className="dx-cert-share" ref={ref}>
      <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Share2 size={14} /> Share <ChevronDown size={14} />
      </button>
      {open && (
        <div className="dx-cert-share-menu" role="menu">
          {links.map(([id, label, href]) => (
            <a key={id} role="menuitem" href={href} target={id === 'email' ? undefined : '_blank'} rel="noopener noreferrer" onClick={() => setOpen(false)}>
              <span className={`dx-share-ic is-${id}`}>{id === 'email' ? <Mail size={15} /> : GLYPHS[id]}</span> {label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

/* Card thumbnail: a pared-down certificate (logo, title, module, seal) that reads at card size */
const CertificateMini = ({ mod }) => (
  <div className="dx-cert-mini" aria-hidden="true">
    <img src="/cipherschools-logo.png" alt="" className="dx-cert-mini-logo" />
    <span className="dx-cert-mini-kicker">Certificate</span>
    <span className="dx-cert-mini-mod">{mod.title}</span>
    <span className="dx-cert-mini-seal"><Award size={14} /></span>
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
                <CertificateMini mod={mod} />
                {!earned && <span className="dx-cert-lock" title={ctx.preview ? 'Earned with a plan' : 'Locked'}><Lock size={13} /></span>}
              </div>
              <div className="dx-cert-body">
                <div className="dx-cert-title">
                  <span className="dx-mc-icon"><ModuleIcon mod={mod} size={16} /></span>
                  <h3>{mod.title}</h3>
                </div>
                {earned ? (
                  <div className="dx-cert-earned">
                    <p className="dx-cert-status ok"><CircleCheck size={14} /> {fmtShort(date)}{sample && <span className="dx-cert-sample">Sample</span>}</p>
                    <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={() => setOpen({ mod, date, serial })}><Eye size={14} /> View</button>
                  </div>
                ) : (
                  <>
                    <div className="dx-cert-progress" aria-label={`${pct}% complete`}>
                      <span className="dx-cert-bar"><i style={{ width: `${pct}%` }} /></span>
                      <span className="dx-cert-pct">{pct}%</span>
                    </div>
                    <ul className="dx-cert-chips">
                      {req.list.map((c) => {
                        const Icon = CRIT_ICON[c.key];
                        return (
                          <li key={c.key} className={c.ok ? 'ok' : ''} title={`${c.short}: ${c.done}/${c.total}`}>
                            {c.ok ? <CircleCheck size={13} /> : <Icon size={13} />}
                            <span>{c.done}/{c.total}</span>
                            <span className="dx-sr">{c.short}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </>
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
                <ShareMenu mod={open.mod} serial={open.serial} />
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
