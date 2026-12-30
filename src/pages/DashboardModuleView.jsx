import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, CalendarClock, CalendarDays, Camera, ChevronDown, Circle, CircleCheck, CirclePlay,
  ClipboardCheck, ExternalLink, Info, ListChecks, Lock, Mic, Monitor,
  Timer, X
} from 'lucide-react';
import {
  TEST_UNLOCK_AT, subjectInterview, subjectPlansLabel, findModule, moduleForPlan, moduleUnlocked, subjectExtended, subjectLectures, subjectTests, subjectTier,
  subjectUnlocked, allLectures
} from '../data/learnerModules';
import ModuleIcon from '../components/ModuleIcon';
import { PAGE_KINDS, practiceForUnit, problemOfTheDay } from '../data/practiceBank';
import { ADDITIONAL_META, INTERVIEW_PASS_PCT, TEST_AVG_PCT, demoTestScore, stageTests } from '../data/testBank';
import { newInUnit } from '../data/newProblems';
import { previewFree } from '../utils/previewAccess';
import { attemptsFromActivity, mergeAttempts, readAttempts, whenLabel } from '../utils/practiceAttempts';
import { PRO_TRACKS } from '../data/proTracks';
import { FilterMenu, SearchBox } from './PracticeFilters';
import DashboardWorkspaceBoot from './DashboardWorkspaceBoot';

/* One module = four steps: Watch → Practice → Test → Mock Interview.
   Tests unlock at TEST_UNLOCK_AT of the subject watched; mock interviews at 100%. */

const TABS = [
  { id: 'watch', label: 'Lectures', short: 'Lectures', Icon: CirclePlay },
  { id: 'practice', label: 'Practice', short: 'Practice', Icon: ListChecks },
  { id: 'test', label: 'Proctored Tests', short: 'Test', Icon: ClipboardCheck },
  { id: 'interview', label: 'Mock Interview', short: 'Interview', Icon: Mic }
];

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const pct = (done, total) => (total ? Math.round((done / total) * 100) : 0);

/* The four pillars, done / total, across some sections of a module (ids as the tabs use them) */
const PILLAR_KEYS = [
  { key: 'lectures', label: 'Lectures' },
  { key: 'practice', label: 'Practice' },
  { key: 'tests', label: 'Tests' },
  { key: 'mock', label: 'Mock' }
];
const pillarProgress = (ctx, mod, subjects) => {
  const { watched, practice, tests, interviews } = ctx.progress;
  const out = { lectures: [0, 0], practice: [0, 0], tests: [0, 0], mock: [0, 0] };
  const seen = new Set();
  const tick = (k, id, done) => { if (seen.has(id)) return; seen.add(id); out[k][1] += 1; if (done) out[k][0] += 1; };
  subjects.forEach((subj) => {
    const isExt = subjectExtended(ctx.extended, mod, subj);
    subjectLectures(subj).forEach((l) => tick('lectures', `l:${l.id}`, watched[l.id]));
    subj.units.forEach((u) => practiceForUnit(mod, u, isExt).forEach((p) => tick('practice', `p:${p.id}`, practice[p.id])));
    stageTests(mod, subj).forEach((t) => tick('tests', `t:${t.id}`, tests[t.id]?.count > 0));
    subjectTests(mod, subj).forEach((t) => {
      const id = `${mod.id}:${t.kind}:${t.perSubject ? subj.id : 'module'}`;
      tick('tests', `t:${id}`, tests[id]?.count > 0);
    });
    const iv = subjectInterview(mod, subj);
    if (iv) {
      const scope = iv.perSubject ? subj.id : 'module';
      for (let r = 1; r <= (isExt ? 2 : 1); r++) { const key = `${mod.id}:interview:${scope}:${r}`; tick('mock', `i:${key}`, interviews[key]); }
    }
  });
  const parts = PILLAR_KEYS.map(({ key, label }) => ({ key, label, done: out[key][0], total: out[key][1], pct: pct(out[key][0], out[key][1]) }))
    .filter((x) => x.total > 0);
  // Overall: the average of the pillars this scope has
  const overall = parts.length ? Math.round(parts.reduce((a, x) => a + x.pct, 0) / parts.length) : 0;
  return { parts, overall };
};

/* How each tab works (shown from the i button next to the tab) */
const tabInfo = (id, mod, subject, ctx) => {
  const pctLabel = Math.round(TEST_UNLOCK_AT * 100);
  if (id === 'watch') {
    return ctx.preview
      ? `Every ${subject.title} lecture, unit by unit.${ctx.lockedView ? '' : ' The first lectures are open to watch; tap a locked one to unlock it.'}`
      : `Watch ${subject.title} unit by unit. Open a lecture to play it, or tick the circle to mark it watched. Tests unlock at ${pctLabel}% and the mock interview when the subject is complete.`;
  }
  if (id === 'practice') return 'Practice follows the lectures unit by unit. Watch a unit, then solve its questions here.';
  if (id === 'test') {
    return `Module tests: one per unit, in lecture order; each unlocks after you watch ${pctLabel}% of its unit and attempt the previous stage. `
      + (subjectTests(mod, subject).length ? `Additional tests are module-wide and unlock after ${pctLabel}% of their content. ` : '')
      + 'All tests are proctored: camera on, full-screen and tab-switch monitoring.';
  }
  const iv = subjectInterview(mod, subject);
  if (!iv) return 'Mock interviews unlock once you complete the section.';
  return `A live mock interview on ${iv.perSubject ? subject.title : mod.title}, unlocked once you've completed ${iv.perSubject ? 'the subject' : 'the module'}. You get detailed feedback after each round.`;
};

export const TabInfo = ({ id, label, text }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <span className="dx-tab-info" ref={ref} data-free>
      <button type="button" className={`dx-tab-info-btn ${open ? 'is-on' : ''}`} onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={`dx-tab-info-${id}`} aria-label={`How ${label} works`} title={`How ${label} works`}>
        <Info size={14} />
      </button>
      {open && <span id={`dx-tab-info-${id}`} role="note" className="dx-tab-info-pop"><strong>{label}</strong>{text}</span>}
    </span>
  );
};

/* The line under each tab that leads to the matching Troubleshoot guides */
const TROUBLE = {
  watch: { ask: 'Trouble with a lecture?', area: 'lectures' },
  practice: { ask: 'Trouble with practice?', area: 'practice' },
  test: { ask: 'Trouble with a test?', area: 'tests' },
  interview: { ask: 'Trouble with a mock interview?', area: 'mock' }
};

const ModuleView = ({ ctx }) => {
  const { moduleId } = useParams();
  const [params, setParams] = useSearchParams();
  const { planId, extended, progress } = ctx;
  // Preview only has its own short list of modules (DSA, Development, System Design)
  const fullMod = ctx.preview ? ctx.modules.find((m) => m.id === moduleId) || null : findModule(moduleId);
  const mod = moduleForPlan(fullMod, planId, ctx.devTrack); // what the plan includes (Core: DSA Basics; Plus: one track)


  // DBMS is now a subject inside Computer Fundamentals; keep old links working
  // DSA Advanced is now the Advanced subject of DSA
  // System Design and DevOps & Cloud are now the two sections of Beyond Development
  if (moduleId === 'system-design' || moduleId === 'devops') {
    return <Navigate to={`/dashboard/m/beyond-development?subject=${moduleId === 'devops' ? 'devops-cloud-computing' : 'system-design'}`} replace />;
  }
  // MERN and JFS are now the two tracks of Development
  if (moduleId === 'mern' || moduleId === 'jfs') return <Navigate to={`/dashboard/m/development?subject=${moduleId}`} replace />;
  if (moduleId === 'dsa-advanced') return <Navigate to="/dashboard/m/dsa?subject=advanced" replace />;
  if (moduleId === 'dbms') return <Navigate to="/dashboard/m/computer-fundamentals?subject=database-management-system" replace />;
  if (!mod) return <Navigate to="/dashboard" replace />;
  // Paid dashboards only list the plan's own modules; a link to any other goes home
  if (!moduleUnlocked(mod, planId, ctx.devTrack)) return <Navigate to="/dashboard" replace />;

  const tab = TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'watch';
  // Tab and subject both live in the URL (?tab=…&subject=…) so the sidebar can link to a subject
  const setQuery = (patch) => setParams((prev) => {
    const next = new URLSearchParams(prev);
    Object.entries(patch).forEach(([k, v]) => next.set(k, v));
    return next;
  }, { replace: true });
  const setTab = (id) => setQuery({ tab: id });
  const setSubjectId = (id) => setQuery({ subject: id });
  const subjectId = params.get('subject');
  // Subjects outside the plan (Core → DSA Advanced) are still listed and open read-only, locked
  const subject = fullMod.subjects.find((s) => s.id === subjectId) || mod.subjects[0];
  const subjectLocked = !ctx.preview && !subjectUnlocked(fullMod, subject, planId, ctx.devTrack);
  const viewMod = subjectLocked ? fullMod : mod;
  // A locked subject reuses preview's locked rendering; taps on its content do nothing
  const lockedCtx = subjectLocked ? { ...ctx, preview: true, lockedView: true, lockedTap: () => {} } : ctx;
  const isExt = subjectExtended(extended, viewMod, subject); // Ultra's higher limits apply to Plus & Ultra content
  // Preview: the first ~30% of each pillar in this section is open to try (`free` holds their ids)
  const viewCtx = ctx.preview ? { ...lockedCtx, free: previewFree(viewMod, subject, isExt) } : lockedCtx;

  const lectures = allLectures(mod);
  const watchedCount = lectures.filter((l) => progress.watched[l.id]).length;
  const modProg = pillarProgress(ctx, mod, mod.subjects); // the plan's sections of this module

  return (
    <div className="dx-module">

      <Link to="/dashboard/content" className="dx-mod-back" title="Back to all modules">
        <ArrowLeft size={15} /> Back
      </Link>
      <header className="dx-mod-head">
        <span className="dx-mc-icon dx-mc-icon-lg"><ModuleIcon mod={mod} size={22} /></span>
        <div className="dx-mod-head-text">
          <h1>
            {mod.title}
          </h1>
          <p className="dx-muted">{mod.short} · {lectures.length} lectures{!ctx.preview && ` · ${watchedCount} watched`}</p>
        </div>
        {/* One bar, four short segments (Lectures · Practice · Tests · Mock); the number is their average */}
        <div className="dx-mod-progress dx-pp" aria-label={`Overall ${modProg.overall}%: ${modProg.parts.map((x) => `${x.label} ${x.done} of ${x.total}`).join(', ')}`}>
          <span className="dx-pp-overall">{modProg.overall}%</span>
          <div className="dx-pp-bar" aria-hidden="true">
            {modProg.parts.map((x) => (
              <span key={x.key} className={`dx-pp-seg is-${x.key}`} title={`${x.label}: ${x.done}/${x.total}`}><i style={{ width: `${x.pct}%` }} /></span>
            ))}
          </div>
          <div className="dx-pp-legend" aria-hidden="true">
            {modProg.parts.map((x) => (
              <span key={x.key} className={`is-${x.key}`}><b />{x.label} {x.done}/{x.total}</span>
            ))}
          </div>
        </div>
      </header>

      {fullMod.subjects.length > 1 && (
        <div className="dx-subjects" role="group" aria-label="Subject">
          {fullMod.subjects.map((s) => {
            const locked = !ctx.preview && !subjectUnlocked(fullMod, s, planId, ctx.devTrack);
            const sp = locked ? null : pillarProgress(ctx, fullMod, [s]); // same combined % as the header
            return (
              <button
                key={s.id}
                type="button"
                className={`dx-subject ${s.id === subject.id ? 'active' : ''} ${locked ? 'is-locked' : ''}`}
                onClick={() => setSubjectId(s.id)}
              >
                {s.title}
                {locked
                  ? <Lock size={13} className="dx-subject-pct" aria-label="Locked" />
                  : <span className="dx-subject-pct" title={sp.parts.map((x) => `${x.label} ${x.done}/${x.total}`).join(' · ')}>{sp.overall}%</span>}
              </button>
            );
          })}
        </div>
      )}

      <div className="dx-tabs" role="tablist">
        {TABS.map((t, i) => (
          <div key={t.id} className={`dx-tab-wrap ${tab === t.id ? 'active' : ''}`}>
            <button
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`dx-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span className="dx-tab-step">{i + 1}</span>
              <t.Icon size={16} />
              <span className="dx-tab-long">{t.label}</span>
              <span className="dx-tab-short">{t.short}</span>
            </button>
            {/* The tab's "how it works" note, behind an i button */}
            <TabInfo id={t.id} label={t.label} text={tabInfo(t.id, viewMod, subject, viewCtx)} />
          </div>
        ))}
      </div>

      {/* Preview: everything stays visible; any tap on content (not unit/test-group toggles) opens the plan pop-up */}
      {/* Preview: a locked tap asks for the plan that includes this subject (DSA Advanced → Plus) */}
      {subjectLocked && (
        <p className="dx-locked-note"><Lock size={14} /> {subject.title} is included in {subjectPlansLabel(fullMod, subject)}.</p>
      )}

      <div onClickCapture={viewCtx.preview ? (e) => previewGuard(e, () => viewCtx.lockedTap({ ...viewMod, tier: subjectTier(viewMod, subject), track: subject.track })) : undefined}>
        {tab === 'watch' && <WatchTab key={subject.id} mod={viewMod} subject={subject} ctx={viewCtx} isExt={isExt} />}
        {tab === 'practice' && <PracticeTab key={subject.id} mod={viewMod} subject={subject} ctx={viewCtx} isExt={isExt} />}
        {tab === 'test' && <TestTab key={subject.id} mod={viewMod} subject={subject} ctx={viewCtx} isExt={isExt} />}
        {tab === 'interview' && <InterviewTab key={subject.id} mod={viewMod} subject={subject} ctx={viewCtx} isExt={isExt} />}
      </div>

      <p className="dx-ts-link">
        {TROUBLE[tab].ask}{' '}
        <button type="button" onClick={() => ctx.openSupport(`?area=${TROUBLE[tab].area}`, { label: viewMod.subjects.length > 1 ? `${viewMod.title} · ${subject.title}` : viewMod.title, path: `/dashboard/m/${mod.id}?tab=${tab}&subject=${subject.id}` })}>Troubleshoot</button>
      </p>
    </div>
  );
};

/* Practice › Pro: one subject area's practice on its own, with the same units, problems,
   "Newly added" labels, company tags and locking as its Content › module › Practice tab.
   DSA Pro shows both DSA subjects (Basics / Advanced); Programming Pro and SQL Pro show
   one subject of Computer Fundamentals each. */

export const ProView = ({ ctx, track = 'dsa' }) => {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(''); // kept while switching Basics / Advanced
  const pro = PRO_TRACKS[track];
  const { planId, extended } = ctx;
  // Preview only carries a few modules; Pro is shown locked there anyway, so fall back to the full module
  const fullMod = (ctx.preview && ctx.modules.find((m) => m.id === pro.moduleId)) || findModule(pro.moduleId) || null;
  const mod = fullMod ? moduleForPlan(fullMod, planId, ctx.devTrack) : null;
  if (!mod) return <Navigate to="/dashboard/practice" replace />;

  const pick = (list) => (pro.subjects ? list.filter((s) => pro.subjects.includes(s.id)) : list);
  const allSubjects = pick(fullMod.subjects);
  const planSubjects = pick(mod.subjects);
  const subject = allSubjects.find((s) => s.id === params.get('subject')) || planSubjects[0] || allSubjects[0];
  if (!subject) return <Navigate to="/dashboard/practice" replace />;
  const subjectLocked = !ctx.preview && !subjectUnlocked(fullMod, subject, planId, ctx.devTrack);
  const viewMod = subjectLocked ? fullMod : mod;
  const lockedCtx = subjectLocked ? { ...ctx, preview: true, lockedView: true, lockedTap: () => {} } : ctx;
  const isExt = subjectExtended(extended, viewMod, subject);
  const viewCtx = ctx.preview ? { ...lockedCtx, free: previewFree(viewMod, subject, isExt) } : lockedCtx;
  const items = subject.units.flatMap((u) => practiceForUnit(viewMod, u, isExt));
  const solved = items.filter((i) => ctx.progress.practice[i.id]).length;
  const where = allSubjects.length > 1 ? ` in ${subject.title}` : '';

  // Not enrolled in a plan (free / preview): Pro is locked. The practice list shows blurred behind an upgrade card.
  if (ctx.preview) {
    return (
      <div className="dx-module dx-dsapro is-locked">
        <header className="dx-mod-head">
          <span className="dx-mc-icon dx-mc-icon-lg"><ModuleIcon mod={mod} size={22} /></span>
          <div className="dx-mod-head-text">
            <h1>{pro.label} <Lock size={18} className="dx-dsapro-lock" aria-label="Locked" /></h1>
            <p className="dx-muted">{pro.blurb} · {items.length}+ items{where}</p>
          </div>
        </header>
        <div className="dx-dsapro-gate">
          <div className="dx-dsapro-blur" aria-hidden="true" inert>
            <PracticeTab key={subject.id} mod={viewMod} subject={subject} ctx={{ ...viewCtx, lockedView: true }} isExt={isExt} />
          </div>
          <div className="dx-card dx-dsapro-card" role="region" aria-label={`Unlock ${pro.label}`}>
            <span className="dx-dsapro-card-ico"><Lock size={20} /></span>
            <h2>Unlock {pro.label} with a plan</h2>
            <p className="dx-muted">{pro.pitch} Included in every plan.</p>
            <div className="dx-dsapro-card-btns">
              <button type="button" className="dx-btn dx-btn-primary" onClick={() => ctx.lockedTap(mod)}>See plans</button>
              <Link to="/dashboard/practice" className="dx-btn dx-btn-ghost">Start FREE Practicing</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Same search in the other subject (Basics / Advanced), offered when this one has no match
  const elsewhere = allSubjects.filter((s) => s.id !== subject.id).map((s) => {
    const unlocked = subjectUnlocked(fullMod, s, planId, ctx.devTrack);
    const from = unlocked ? mod : fullMod;
    const ext = subjectExtended(extended, from, s);
    const n = query.trim() ? s.units.reduce((a, u) => a + practiceForUnit(from, u, ext).filter((i) => matchesQuery(i, u, query, unlocked)).length, 0) : 0;
    return { title: s.title, n, go: () => setParams({ subject: s.id }, { replace: true }) };
  }).filter((x) => x.n > 0);

  return (
    <div className="dx-module dx-dsapro">
      <header className="dx-mod-head">
        <span className="dx-mc-icon dx-mc-icon-lg"><ModuleIcon mod={mod} size={22} /></span>
        <div className="dx-mod-head-text">
          <h1>{pro.label}</h1>
          <p className="dx-muted">{pro.blurb} · {solved}/{items.length} done{where}</p>
        </div>
      </header>

      {allSubjects.length > 1 && (
        <div className="dx-subjects" role="group" aria-label="Module">
          {allSubjects.map((s) => {
            const locked = !ctx.preview && !subjectUnlocked(fullMod, s, planId, ctx.devTrack);
            return (
              <button key={s.id} type="button" className={`dx-subject ${s.id === subject.id ? 'active' : ''} ${locked ? 'is-locked' : ''}`}
                onClick={() => setParams({ subject: s.id }, { replace: true })}>
                {s.title}
                {locked && <Lock size={13} className="dx-subject-pct" aria-label="Locked" />}
              </button>
            );
          })}
        </div>
      )}

      {subjectLocked && <p className="dx-locked-note"><Lock size={14} /> {subject.title} is included in {subjectPlansLabel(fullMod, subject)}.</p>}

      <div onClickCapture={viewCtx.preview ? (e) => previewGuard(e, () => viewCtx.lockedTap({ ...viewMod, tier: subjectTier(viewMod, subject), track: subject.track })) : undefined}>
        <PracticeTab key={subject.id} mod={viewMod} subject={subject} ctx={viewCtx} isExt={isExt} search={{ query, setQuery, elsewhere }} />
      </div>
    </div>
  );
};

/* Preview mode: let unit accordions and the test-group switch work, lock every other tap */
const PREVIEW_FREE = '.dx-unit-head, .dx-test-switch, [data-free]'; // [data-free]: open-to-try items
const PREVIEW_ACTION = 'a, button, tr, .dx-card, .dx-lecture';
const previewGuard = (e, onLocked) => {
  if (e.target.closest(PREVIEW_FREE)) return;
  if (!e.target.closest(PREVIEW_ACTION)) return;
  e.preventDefault();
  e.stopPropagation();
  onLocked();
};

/* ─────────────── 1. Watch ─────────────── */

const WatchTab = ({ mod, subject, ctx, isExt }) => {
  const { progress, toggle } = ctx;
  const firstOpen = subject.units.find((u) => u.lectures.some((l) => !progress.watched[l.id]))?.id || subject.units[0]?.id;
  // Preview shows every unit expanded; otherwise open the first unfinished one
  const [open, setOpen] = useState(() => new Set(ctx.preview ? subject.units.map((u) => u.id) : [firstOpen])); // keyed by subject id

  const flip = (id) => setOpen((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  return (
    <section className="dx-tab-panel">
      <div className="dx-units">
        {subject.units.map((u, idx) => {
          const d = u.lectures.filter((l) => progress.watched[l.id]).length;
          const mins = u.lectures.reduce((a, l) => a + l.mins, 0);
          const isOpen = open.has(u.id);
          return (
            <div key={u.id} className={`dx-unit ${isOpen ? 'open' : ''}`}>
              <button type="button" className="dx-unit-head" onClick={() => flip(u.id)} aria-expanded={isOpen}>
                <span className="dx-unit-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="dx-unit-title">{u.title}</span>
                <span className="dx-unit-meta">{d}/{u.lectures.length} · {mins} min</span>
                {d === u.lectures.length && <CircleCheck size={16} className="dx-done-icon" />}
                <ChevronDown size={16} className={`dx-chev ${isOpen ? 'up' : ''}`} />
              </button>
              {isOpen && (
                <ul className="dx-lectures">
                  {u.lectures.map((l) => {
                    const done = !!progress.watched[l.id];
                    const free = ctx.preview && ctx.free?.has(l.id);
                    return (
                      <li key={l.id} className={`dx-lecture ${done ? 'done' : ''} ${free ? 'is-free' : ''}`} data-free={free || undefined}>
                        {ctx.preview && !free ? (
                          <span className="dx-lecture-check dx-pv-lock" aria-label="Locked"><Lock size={15} /></span>
                        ) : (
                        <button
                          type="button"
                          className="dx-lecture-check"
                          onClick={() => toggle('watched', l.id)}
                          aria-label={done ? `Mark "${l.title}" as not watched` : `Mark "${l.title}" as watched`}
                          aria-pressed={done}
                        >
                          {done ? <CircleCheck size={18} className="dx-done-icon" /> : <Circle size={18} />}
                        </button>
                        )}
                        <Link to={`/dashboard/m/${mod.id}/watch/${l.id}`} className="dx-lecture-link">
                          <CirclePlay size={16} className="dx-lecture-play" />
                          <span className="dx-lecture-title">{l.title}</span>
                          <span className="dx-lecture-mins">{l.mins} min</span>
                        </Link>
                      </li>
                    );
                  })}
                  {/* End of the unit: jump to its practice questions (opens that unit in Practice) */}
                  <UnitPracticeRow mod={mod} subject={subject} unit={u} ctx={ctx} isExt={isExt} />
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

/* "Practice <unit> Questions" — last row of each unit in Lectures */
const UnitPracticeRow = ({ mod, subject, unit, ctx, isExt }) => {
  const items = practiceForUnit(mod, unit, isExt);
  if (!items.length) return null;
  const solved = items.filter((p) => ctx.progress.practice[p.id]).length;
  const problems = items.filter((p) => PAGE_KINDS.includes(p.kind)).length;
  const count = problems ? plural(problems, 'question', 'questions') : plural(items.length, 'set', 'sets');
  const all = solved === items.length;
  return (
    <li className={`dx-lecture dx-unit-practice ${all ? 'done' : ''}`} data-free>
      <Link to={`/dashboard/m/${mod.id}?tab=practice&subject=${subject.id}&unit=${unit.id}`} className="dx-unit-practice-link">
        <span className="dx-unit-practice-icon"><ListChecks size={15} /></span>
        <span className="dx-unit-practice-text">
          <strong>Practice {unit.title} Questions</strong>
          <small>{count}{problems && items.length > problems ? ` · ${plural(items.length - problems, 'set', 'sets')}` : ''} · {solved}/{items.length} solved</small>
        </span>
        <span className="dx-unit-practice-cta">
          {all ? <><CircleCheck size={15} /> All solved</> : <>Practice <ArrowRight size={14} /></>}
        </span>
      </Link>
    </li>
  );
};

/* ─────────────── 2. Practice ─────────────── */

const LEVEL_CLASS = { Easy: 'easy', Medium: 'medium', Hard: 'hard' };
const KIND_LABEL = { debugging: 'Debugging', vibe: 'Vibe Coding', sql: 'SQL', coding: 'Coding' };
const LANG_LABEL = { javascript: 'JavaScript', java: 'Java', sql: 'SQL', cpp: 'C++', python: 'Python' };

export const LevelBadge = ({ level }) => (
  <span className={`dx-level dx-level-${LEVEL_CLASS[level] || 'medium'}`}>{level}</span>
);

// Daily featured problem — DSA modules only; renders nothing elsewhere
const ProblemOfTheDay = ({ mod, isExt, progress, preview: inPreview, free }) => {
  const { pathname } = useLocation(); // DSA Pro lives under /dashboard/practice/…, for the archive's back link
  const potd = problemOfTheDay(mod, isExt);
  if (!potd) return null;
  const { item, unit } = potd;
  const preview = inPreview && !free?.has(item.id); // preview: locked unless it's one of the open problems
  const solved = !!progress.practice[item.id];

  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const mins = Math.max(1, Math.round((midnight - now) / 60000));
  const resetsIn = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;

  return (
    <div className="dx-card dx-potd" data-free={(inPreview && !preview) || undefined}>
      <div className="dx-potd-main">
        <span className="dx-kicker dx-potd-kicker">
          <CalendarDays size={14} /> Problem of the Day · {now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </span>
        <h2>{item.title}</h2>
        <div className="dx-tags dx-potd-tags">
          <LevelBadge level={item.level} />
          <span className="dx-tag">{unit.title}</span>
          {(item.companies || []).map((c) => <span key={c} className="dx-tag">{c}</span>)}
        </div>
        <p className="dx-muted dx-small">{item.statement}</p>
      </div>
      <div className="dx-potd-side">
        {solved && <span className="dx-tag dx-tag-ok"><CircleCheck size={13} /> Solved</span>}
        <Link to={`/dashboard/m/${mod.id}/practice/${item.id}`} className={`dx-btn ${solved ? 'dx-btn-ghost' : 'dx-btn-primary'}`}>
          {preview ? <><Lock size={14} /> Unlock to solve</> : <>{solved ? 'Solve again' : 'Solve now'} <ArrowRight size={15} /></>}
        </Link>
        <span className="dx-muted dx-small">New problem in {resetsIn}</span>
        <Link to={`/dashboard/potd?from=${pathname.startsWith('/dashboard/practice/') ? 'pro' : 'module'}`} className="dx-mini-link dx-potd-past">
          Past problems <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
};

/* Last column of a practice row, as plain text: "Solved · 2 attempts · 3 days ago" */
const LastAttempt = ({ a, done }) => {
  const parts = [];
  if (done) parts.push(<span key="s" className="dx-last-solved">Solved</span>);
  if (a?.n) parts.push(a.n === 1 ? '1 attempt' : `${a.n} attempts`);
  if (a?.last) parts.push(whenLabel(a.last));
  if (!parts.length) return <span className="dx-last is-none">Not attempted</span>;
  return (
    <span className="dx-last" title={a?.last ? `Last attempted ${new Date(a.last).toLocaleDateString('en-IN', { dateStyle: 'medium' })}` : undefined}>
      {parts.map((p, i) => <span key={i}>{i > 0 && <span className="dx-last-dot"> · </span>}{p}</span>)}
    </span>
  );
};

/* Pro search: problem name, unit (topic), kind and, where they're visible, companies */
const matchesQuery = (item, unit, query, showCompanies) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [item.title, unit.title, KIND_LABEL[item.kind], ...((showCompanies && item.companies) || [])]
    .some((t) => t && t.toLowerCase().includes(q));
};
const NO_FILTERS = { level: 'All', topic: 'All', status: 'All' };

// Practice follows the Watch units one-to-one: same units, same order.
// `search` (Pro pages only) adds the search box and filters above the units.
const PracticeTab = ({ mod, subject, ctx, isExt, search = null }) => {
  const { progress, toggle } = ctx;
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [active, setActive] = useState(null);
  const [log] = useState(readAttempts); // read on open: attempts happen on the MCQ / workspace pages
  const attempts = mergeAttempts(log, attemptsFromActivity(progress.activity));

  const units = subject.units.map((u) => ({ unit: u, items: practiceForUnit(mod, u, isExt) }));
  // ?unit= (from "Practice <unit> Questions" in Lectures) opens that unit; else the first unfinished one
  const asked = units.find((x) => x.unit.id === params.get('unit'))?.unit.id;
  const firstOpen = asked || units.find((x) => x.items.some((i) => !progress.practice[i.id]))?.unit.id || units[0]?.unit.id;
  const [open, setOpen] = useState(() => new Set(ctx.preview ? units.map((x) => x.unit.id) : [firstOpen]));
  // Coming from a unit's "Practice … Questions" row: bring that unit into view
  // (after a beat: the dashboard scrolls to the top when a page opens, and that runs after this)
  useEffect(() => {
    if (!asked) return undefined;
    const t = setTimeout(() => {
      const el = document.getElementById(`dx-pu-${asked}`);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 140 }); // clear the sticky top bar
    }, 120);
    return () => clearTimeout(t);
  }, [asked]);
  const flip = (id) => setOpen((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });

  // Search and filters: only units with a match stay, opened, each showing just its matches
  const [filters, setFilters] = useState(NO_FILTERS);
  const setFilter = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));
  const query = search?.query || '';
  const filterCount = Object.values(filters).filter((v) => v !== 'All').length;
  const filtering = !!query.trim() || filterCount > 0;
  const sig = [query, filters.level, filters.topic, filters.status].join('|');
  const [shut, setShut] = useState({ sig: '', ids: [] }); // units folded by hand in these results
  const shutIds = shut.sig === sig ? shut.ids : [];
  const flipFound = (id) => setShut({ sig, ids: shutIds.includes(id) ? shutIds.filter((x) => x !== id) : [...shutIds, id] });
  const matches = (item, unit) => (
    (filters.level === 'All' || item.level === filters.level)
    && (filters.topic === 'All' || unit.id === filters.topic)
    && (filters.status === 'All' || (filters.status === 'Solved') === !!progress.practice[item.id])
    && matchesQuery(item, unit, query, !ctx.preview || ctx.free?.has(item.id))
  );
  const shown = units
    .map((x, idx) => ({ ...x, idx, rows: filtering ? x.items.filter((i) => matches(i, x.unit)) : x.items }))
    .filter((x) => !filtering || x.rows.length > 0);
  const found = shown.reduce((a, x) => a + x.rows.length, 0);
  const clearAll = () => { search.setQuery(''); setFilters(NO_FILTERS); };
  const anyCompany = units.some((x) => x.items.some((i) => i.companies));

  const openItem = (item) => {
    if (PAGE_KINDS.includes(item.kind)) navigate(`/dashboard/m/${mod.id}/practice/${item.id}`);
    else if (item.kind === 'mcq') navigate(`/dashboard/m/${mod.id}/mcq/${item.id}`); // full-screen MCQ test page
    else setActive(item);
  };

  return (
    <section className="dx-tab-panel">
      {/* No Problem of the Day on a locked subject of a paid plan: it would only say "Unlock to solve" */}
      {!ctx.lockedView && <ProblemOfTheDay mod={mod} isExt={isExt} progress={progress} preview={ctx.preview} free={ctx.free} />}

      {search && (
        <div className="dx-fp-tools dx-pro-tools" data-free>
          <SearchBox value={query} onChange={search.setQuery} placeholder={anyCompany ? 'Search problems, topics or companies' : 'Search practice sets or topics'} />
          <FilterMenu active={filterCount} onReset={() => setFilters(NO_FILTERS)}>
            <label>
              <span>Difficulty</span>
              <select value={filters.level} onChange={setFilter('level')}>
                <option value="All">All difficulties</option>
                {Object.keys(LEVEL_CLASS).map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label>
              <span>Topic</span>
              <select value={filters.topic} onChange={setFilter('topic')}>
                <option value="All">All topics</option>
                {units.map((x) => <option key={x.unit.id} value={x.unit.id}>{x.unit.title}</option>)}
              </select>
            </label>
            <label>
              <span>Status</span>
              <select value={filters.status} onChange={setFilter('status')}>
                <option value="All">All status</option>
                <option>Solved</option>
                <option>Unsolved</option>
              </select>
            </label>
          </FilterMenu>
          {filtering && <button type="button" className="dx-fp-clear" onClick={clearAll}>Clear</button>}
          <span className="dx-sr" role="status">{filtering ? plural(found, 'result', 'results') : ''}</span>
        </div>
      )}

      {filtering && found === 0 && (
        <div className="dx-fp-empty" data-free>
          <p>Nothing in {subject.title} matches.</p>
          {filterCount === 0 && search.elsewhere.map((x) => (
            <button key={x.title} type="button" className="dx-mini-link dx-pro-else" onClick={x.go}>{plural(x.n, 'match', 'matches')} in {x.title} <ArrowRight size={13} /></button>
          ))}
          <button type="button" className="dx-fp-clear" onClick={clearAll}>{filterCount ? 'Clear filters' : 'Clear search'}</button>
        </div>
      )}

      <div className="dx-units">
        {shown.map(({ unit: u, items, rows, idx }) => {
          const solved = items.filter((i) => progress.practice[i.id]).length;
          const isOpen = filtering ? !shutIds.includes(u.id) : open.has(u.id);
          const lecturesDone = u.lectures.filter((l) => progress.watched[l.id]).length;
          const hasCompany = items.length > 0 && items.every((i) => i.companies);
          const workspace = items.some((i) => PAGE_KINDS.includes(i.kind));
          const fresh = newInUnit(subject, u, items); // "Newly added" problems in this unit
          return (
            <div key={u.id} id={`dx-pu-${u.id}`} className={`dx-unit ${isOpen ? 'open' : ''}`}>
              <button type="button" className="dx-unit-head" onClick={() => (filtering ? flipFound(u.id) : flip(u.id))} aria-expanded={isOpen}>
                <span className="dx-unit-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="dx-unit-title">{u.title}</span>
                {!filtering && fresh.size > 0 && <span className="dx-new-tag">{fresh.size} new</span>}
                <span className="dx-unit-meta">{filtering ? `${rows.length} of ${items.length}` : `${solved}/${items.length} solved`}</span>
                {items.length > 0 && solved === items.length && <CircleCheck size={16} className="dx-done-icon" />}
                <ChevronDown size={16} className={`dx-chev ${isOpen ? 'up' : ''}`} />
              </button>

              {isOpen && (
                <div className="dx-ptable-wrap">
                  <div className="dx-ptable-note">
                    <span className="dx-muted dx-small">Lectures watched: {lecturesDone}/{u.lectures.length}</span>
                    <Link to={`/dashboard/m/${mod.id}/watch/${u.lectures[0].id}`} className="dx-mini-link">
                      <CirclePlay size={14} /> Watch this unit
                    </Link>
                  </div>
                  <table className="dx-ptable">
                    <thead>
                      <tr>
                        <th className="dx-col-status" scope="col"><span className="dx-sr">Status</span></th>
                        <th scope="col">{workspace ? 'Problem Name' : 'Practice Set'}</th>
                        <th scope="col" className="dx-col-level">Level</th>
                        <th scope="col" className="dx-col-tags">{hasCompany ? 'Company' : 'Details'}</th>
                        <th scope="col" className="dx-col-last">Last attempted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((item) => {
                        const done = !!progress.practice[item.id];
                        const free = ctx.preview && ctx.free?.has(item.id);
                        return (
                          <tr key={item.id} className={`${done ? 'done' : ''} ${free ? 'is-free' : ''}`} data-free={free || undefined}>
                            <td className="dx-col-status">
                              {ctx.preview && !free
                                ? <Lock size={15} className="dx-pv-lock" aria-label="Locked" />
                                : done ? <CircleCheck size={17} className="dx-done-icon" aria-label="Solved" /> : <Circle size={17} className="dx-muted" aria-label="Not solved" />}
                            </td>
                            <td>
                              <button type="button" className="dx-prow-title" onClick={() => openItem(item)}>
                                {item.title}
                                {fresh.has(item.id) && <span className="dx-new-tag" title="Newly added">Newly added</span>}
                              </button>
                            </td>
                            <td className="dx-col-level"><LevelBadge level={item.level} /></td>
                            <td className="dx-col-tags">
                              <div className="dx-tags">
                                {item.companies && ctx.preview && !free
                                  ? <span className="dx-co-lock is-static"><Lock size={12} /> Companies</span>
                                  : item.companies
                                  ? item.companies.map((c) => <span key={c} className="dx-tag">{c}</span>)
                                  : KIND_LABEL[item.kind]
                                    ? <>
                                        <span className="dx-tag">{KIND_LABEL[item.kind]}</span>
                                        {item.language && <span className="dx-tag">{LANG_LABEL[item.language]}</span>}
                                      </>
                                    : item.design
                                      ? item.topics.map((t) => <span key={t} className="dx-tag">{t}</span>)
                                      : <span className="dx-tag">{item.count} {item.noun}</span>}
                              </div>
                            </td>
                            <td className="dx-col-last"><LastAttempt a={attempts[item.id]} done={done} /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {active && (
        <Dialog title={active.title} onClose={() => setActive(null)}>
          <p className="dx-muted">
            {active.count} {active.noun} · <LevelBadge level={active.level} />
          </p>
          <div className="dx-demo-note">This practice set opens here. In this demo you can mark it as done.</div>
          <div className="dx-dialog-actions">
            <button type="button" className="dx-btn dx-btn-ghost" onClick={() => setActive(null)}>Close</button>
            <button
              type="button"
              className="dx-btn dx-btn-primary"
              onClick={() => { if (!progress.practice[active.id]) toggle('practice', active.id); setActive(null); }}
            >
              <CircleCheck size={16} /> Mark set as done
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
};

/* ─────────────── 3. Proctored tests ─────────────── */

// Scope for gating: the selected subject for per-subject items, otherwise the whole module
const scopeOf = (mod, subject, perSubject) =>
  perSubject
    ? { id: subject.id, name: subject.title, lectures: subjectLectures(subject) }
    : { id: 'module', name: mod.title, lectures: allLectures(mod) };

const TestTab = ({ mod, subject, ctx, isExt }) => {
  const { progress, set } = ctx;
  const [view, setView] = useState('module');
  const [active, setActive] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [bootTest, setBootTest] = useState(null); // a development test whose workspace is building
  const attemptsAllowed = isExt ? 2 : 1;
  const recordAttempt = (t) => {
    const prev = progress.tests[t.id];
    const score = Math.max(prev?.score ?? 0, demoTestScore());
    set('tests', t.id, { count: t.used + 1, last: new Date().toISOString(), score });
  };
  const pctLabel = Math.round(TEST_UNLOCK_AT * 100);

  // Module Tests: one stage per unit (in lecture order), unlocked one after another
  const stages = stageTests(mod, subject);
  const moduleRows = stages.map((t, i) => {
    const watched = t.unit.lectures.filter((l) => progress.watched[l.id]).length;
    const need = Math.ceil(t.unit.lectures.length * TEST_UNLOCK_AT) - watched;
    const prevDone = i === 0 || !!progress.tests[stages[i - 1].id];
    return {
      id: t.id,
      unit: t.unit,
      stage: `#${i + 1}`,
      name: t.name,
      mins: t.mins,
      count: `${t.questions} ${t.noun}`,
      testType: t.testType,
      format: t.format,
      unlocked: prevDone && need <= 0,
      reason: !prevDone ? `Attempt stage #${i} first` : `Watch ${need} more lecture${need === 1 ? '' : 's'} of ${t.unit.title}`
    };
  });

  // Additional Tests: the module-wide tests (per subject where configured)
  const additionalRows = subjectTests(mod, subject).map((t, i) => {
    const scope = scopeOf(mod, subject, t.perSubject);
    const watched = scope.lectures.filter((l) => progress.watched[l.id]).length;
    const need = Math.ceil(scope.lectures.length * TEST_UNLOCK_AT) - watched;
    const meta = ADDITIONAL_META[t.kind] || { testType: t.label, format: 'MCQ' };
    return {
      id: `${mod.id}:${t.kind}:${scope.id}`,
      stage: `#${i + 1}`,
      name: t.perSubject ? `${scope.name} · ${t.label}` : t.label,
      mins: t.mins,
      count: `${t.questions} Questions`,
      testType: t.perSubject && t.kind === 'proctored' ? 'Full Subject' : meta.testType,
      format: meta.format,
      unlocked: need <= 0,
      reason: `Watch ${pctLabel}% of ${scope.name} (${need} more lecture${need === 1 ? '' : 's'})`
    };
  });

  const rows = view === 'module' ? moduleRows : additionalRows;

  // Module Tests are grouped by unit (same accordions as the Problem tab)
  const unitGroups = subject.units
    .map((u, idx) => ({ unit: u, idx, rows: moduleRows.filter((r) => r.unit.id === u.id) }))
    .filter((g) => g.rows.length);
  const firstOpenUnit = (unitGroups.find((g) => g.rows.some((r) => r.unlocked && !progress.tests[r.id]))
    || unitGroups.find((g) => g.rows.some((r) => !progress.tests[r.id])) || unitGroups[0])?.unit.id;
  const [openUnits, setOpenUnits] = useState(() => new Set(ctx.preview ? unitGroups.map((g) => g.unit.id) : [firstOpenUnit]));
  const flipUnit = (id) => setOpenUnits((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  const renderRow = (r) => {
              const record = progress.tests[r.id];
              const used = record?.count || 0;
              const left = attemptsAllowed - used;
              // Preview: the open tests can be launched straight away; the rest stay locked
              const free = ctx.preview && ctx.free?.has(r.id);
              const pvLocked = ctx.preview && !free;
              const open = ctx.preview ? free : r.unlocked;
              return (
                <tr key={r.id} className={free ? 'is-free' : undefined} data-free={free || undefined}>
                  <td className="dx-col-stage">{r.stage}</td>
                  <td>
                    <div className="dx-tname">{r.name}</div>
                    <div className="dx-tmeta">
                      <span><Timer size={13} /> {r.mins} mins</span>
                      <span>{r.count}</span>
                      {isExt && <span className="dx-ext-tag">2 attempts</span>}
                    </div>
                    {!ctx.preview && !r.unlocked && <div className="dx-treason"><Lock size={12} /> {r.reason}</div>}
                  </td>
                  <td><span className="dx-chip-type">{r.testType}</span></td>
                  <td><span className="dx-chip-format">{r.format}</span></td>
                  <td className="dx-muted dx-small">Chrome Browser</td>
                  <td>
                    {used > 0
                      ? <span className="dx-chip-result ok">Attempted{attemptsAllowed > 1 ? ` ${used}/${attemptsAllowed}` : ''}</span>
                      : <span className="dx-chip-result">Unattempted</span>}
                  </td>
                  <td className={used > 0 ? 'dx-small' : 'dx-muted'}>
                    {used === 0 ? 'N/A' : record.score == null ? 'Pending' : <strong className={`dx-tmarks ${record.score >= TEST_AVG_PCT ? 'ok' : 'is-low'}`} title={`Certificates need a ${TEST_AVG_PCT}% average across this subject's tests`}>{record.score}%</strong>}
                  </td>
                  <td className="dx-col-link">
                    {pvLocked || !open ? (
                      <button type="button" className="dx-btn dx-btn-locked dx-btn-sm" disabled={!pvLocked} title={pvLocked ? 'Unlock with a plan' : r.reason}>
                        Locked <Lock size={14} />
                      </button>
                    ) : left > 0 ? (
                      <button
                        type="button"
                        className="dx-btn dx-btn-primary dx-btn-sm"
                        onClick={() => { setAgreed(false); setActive({ ...r, used }); }}
                      >
                        {used > 0 ? 'Retake Test' : 'Launch Test'} <ExternalLink size={14} />
                      </button>
                    ) : (
                      <button type="button" className="dx-btn dx-btn-locked dx-btn-sm" disabled>
                        Completed <CircleCheck size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              );
  };

  const testTable = (list, firstCol = 'Stage') => (
    <table className="dx-ptable dx-ttable">
      <thead>
        <tr>
          <th scope="col" className="dx-col-stage">{firstCol}</th>
          <th scope="col">Name</th>
          <th scope="col">Test Type</th>
          <th scope="col">Type</th>
          <th scope="col">Platform</th>
          <th scope="col">Result</th>
          <th scope="col">Marks</th>
          <th scope="col" className="dx-col-link">Link</th>
        </tr>
      </thead>
      <tbody>{list.map(renderRow)}</tbody>
    </table>
  );


  return (
    <section className="dx-tab-panel">
      <div className="dx-test-switch" role="tablist" aria-label="Test groups">
        <button type="button" role="tab" aria-selected={view === 'module'} className={view === 'module' ? 'active' : ''} onClick={() => setView('module')}>
          Module Tests <span className="dx-count">{moduleRows.length}</span>
        </button>
        {additionalRows.length > 0 && (
          <button type="button" role="tab" aria-selected={view === 'additional'} className={view === 'additional' ? 'active' : ''} onClick={() => setView('additional')}>
            Additional Tests <span className="dx-count">{additionalRows.length}</span>
          </button>
        )}
      </div>

      {view === 'module' ? (
        <div className="dx-units">
          {unitGroups.map(({ unit: u, idx, rows: list }) => {
            const attempted = list.filter((r) => progress.tests[r.id]?.count > 0).length;
            const isOpen = openUnits.has(u.id);
            const lecturesDone = u.lectures.filter((l) => progress.watched[l.id]).length;
            const allLocked = !ctx.preview && list.every((r) => !r.unlocked);
            return (
              <div key={u.id} id={`dx-tu-${u.id}`} className={`dx-unit ${isOpen ? 'open' : ''}`}>
                <button type="button" className="dx-unit-head" onClick={() => flipUnit(u.id)} aria-expanded={isOpen}>
                  <span className="dx-unit-num">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="dx-unit-title">{u.title}</span>
                  {allLocked && attempted === 0 && <Lock size={13} className="dx-muted" aria-label="Locked" />}
                  <span className="dx-unit-meta">{attempted}/{list.length} attempted</span>
                  {attempted === list.length && <CircleCheck size={16} className="dx-done-icon" />}
                  <ChevronDown size={16} className={`dx-chev ${isOpen ? 'up' : ''}`} />
                </button>
                {isOpen && (
                  <div className="dx-ptable-wrap">
                    <div className="dx-ptable-note">
                      <span className="dx-muted dx-small">Lectures watched: {lecturesDone}/{u.lectures.length} · tests open at {pctLabel}%</span>
                      <Link to={`/dashboard/m/${mod.id}/watch/${u.lectures[0].id}`} className="dx-mini-link">
                        <CirclePlay size={14} /> Watch this unit
                      </Link>
                    </div>
                    {testTable(list)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="dx-card dx-ttable-card">{testTable(rows, '#')}</div>
      )}

      {active && (
        <Dialog title={active.name} onClose={() => setActive(null)}>
          <p className="dx-muted">{active.testType} · {active.format} · {active.count} · {active.mins} minutes</p>
          <ul className="dx-rules">
            <li><Camera size={15} /> Camera stays on for the whole test</li>
            <li><Monitor size={15} /> Test runs in full-screen; leaving it is flagged</li>
            <li><X size={15} /> Tab switches and copy-paste are monitored</li>
            <li><Timer size={15} /> The timer can't be paused once you start</li>
          </ul>
          <label className="dx-check">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            I understand the proctoring rules
          </label>
          <div className="dx-demo-note">The proctored test environment launches here. In this demo, starting records an attempt with a sample score. For the certificate, your scores in this subject need to average {TEST_AVG_PCT}% or more.</div>
          <div className="dx-dialog-actions">
            <button type="button" className="dx-btn dx-btn-ghost" onClick={() => setActive(null)}>Cancel</button>
            <button
              type="button"
              className="dx-btn dx-btn-primary"
              disabled={!agreed}
              onClick={() => {
                // development tests run in a project workspace: build it first, timer starts after
                if (mod.id === 'development') { setBootTest(active); setActive(null); return; }
                recordAttempt(active);
                setActive(null);
              }}
            >
              Start proctored test
            </button>
          </div>
        </Dialog>
      )}
      {bootTest && (
        <DashboardWorkspaceBoot
          mode="test"
          title={bootTest.name}
          onReady={() => { recordAttempt(bootTest); setBootTest(null); }}
          onCancel={() => setBootTest(null)}
        />
      )}
    </section>
  );
};

/* ─────────────── 4. Mock interview ─────────────── */

const nextSlots = () => {
  const out = [];
  const base = new Date();
  for (let d = 1; d <= 3; d++) {
    const day = new Date(base);
    day.setDate(base.getDate() + d);
    for (const h of [10, 15, 19]) {
      const s = new Date(day);
      s.setHours(h, 0, 0, 0);
      out.push(s.toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }));
    }
  }
  return out;
};

const InterviewTab = ({ mod, subject, ctx, isExt }) => {
  const { progress, set } = ctx;
  const [booking, setBooking] = useState(null);
  const [slot, setSlot] = useState('');
  const [slots] = useState(nextSlots);
  const iv = subjectInterview(mod, subject); // a section can have its own (System Design vs DevOps)
  const scope = scopeOf(mod, subject, iv.perSubject);
  const watched = scope.lectures.filter((l) => progress.watched[l.id]).length;
  const subjectDone = scope.lectures.length > 0 && watched === scope.lectures.length;
  const rounds = isExt ? 2 : 1;

  return (
    <section className="dx-tab-panel">
      <div className="dx-test-grid">
        {Array.from({ length: rounds }, (_, i) => {
          const key = `${mod.id}:interview:${scope.id}:${i + 1}`;
          const booked = progress.interviews[key];
          const score = progress.interviewScores?.[key];
          // Preview: the open round can be booked straight away; others stay locked
          const free = ctx.preview && ctx.free?.has(key);
          const complete = ctx.preview ? free : subjectDone;
          return (
            <div key={key} className={`dx-card dx-test ${complete ? '' : 'locked'} ${free ? 'is-free' : ''}`} data-free={free || undefined}>
              <div className="dx-set-top">
                <h3>{iv.label}{rounds > 1 ? ` · Round ${i + 1}` : ''}</h3>
                {!complete ? <Lock size={15} className="dx-muted" /> : score != null
                  ? <strong className={`dx-tmarks ${score >= INTERVIEW_PASS_PCT ? 'ok' : 'is-low'}`} title={`Certificates need ${INTERVIEW_PASS_PCT}% or more in the mock interview`}>{score}%</strong>
                  : booked && <CalendarClock size={16} className="dx-done-icon" />}
              </div>
              <p className="dx-muted dx-small">{scope.name} · {iv.mins} min{isExt && i === 1 ? ' · Ultra' : ''}</p>
              {!complete ? (
                <div className="dx-gate">
                  <div className="dx-progress"><span style={{ width: `${pct(watched, scope.lectures.length)}%` }} /></div>
                  <p className="dx-small dx-muted">
                    {ctx.preview ? 'Locked' : `${watched}/${scope.lectures.length} lectures watched — finish all to unlock`}
                  </p>
                </div>
              ) : booked && score != null ? (
                <>
                  <p className="dx-small"><strong>Attended:</strong> {booked} · {score >= INTERVIEW_PASS_PCT ? 'passed' : `below ${INTERVIEW_PASS_PCT}%`}</p>
                  {score < INTERVIEW_PASS_PCT && (
                    <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => { set('interviewScores', key, null); set('interviews', key, null); }}>
                      <CalendarClock size={15} /> Book a retake
                    </button>
                  )}
                </>
              ) : booked ? (
                <>
                  <p className="dx-small"><strong>Booked:</strong> {booked}</p>
                  <div className="dx-iv-actions">
                    {/* DEMO: stands in for the live interview; the interviewer's score lands here */}
                    <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={() => set('interviewScores', key, Math.max(score ?? 0, demoTestScore()))}>Attend now (demo)</button>
                    <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => set('interviews', key, null)}>Cancel booking</button>
                  </div>
                  <p className="dx-small dx-muted">Score {INTERVIEW_PASS_PCT}% or more to count toward your certificate.</p>
                </>
              ) : (
                <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={() => { setSlot(''); setBooking({ key, round: i + 1 }); }}>
                  <CalendarClock size={15} /> Book a slot
                </button>
              )}
            </div>
          );
        })}
      </div>

      {booking && (
        <Dialog title={`Book ${iv.label}${rounds > 1 ? ` · Round ${booking.round}` : ''}`} onClose={() => setBooking(null)}>
          <p className="dx-muted">Pick a time. Slots are {iv.mins} minutes with an interviewer.</p>
          <div className="dx-slots">
            {slots.map((s) => (
              <button key={s} type="button" className={`dx-slot ${slot === s ? 'active' : ''}`} onClick={() => setSlot(s)}>{s}</button>
            ))}
          </div>
          <div className="dx-dialog-actions">
            <button type="button" className="dx-btn dx-btn-ghost" onClick={() => setBooking(null)}>Cancel</button>
            <button
              type="button"
              className="dx-btn dx-btn-primary"
              disabled={!slot}
              onClick={() => { set('interviews', booking.key, slot); setBooking(null); }}
            >
              Confirm slot
            </button>
          </div>
        </Dialog>
      )}
    </section>
  );
};

/* ─────────────── Locked module ─────────────── */

/* ─────────────── Dialog (shadcn-style) ─────────────── */

export const Dialog = ({ title, onClose, children }) => {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="dx-dialog-backdrop" onClick={onClose} data-free>
      <div className="dx-dialog" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="dx-dialog-head">
          <h2>{title}</h2>
          <button type="button" className="dx-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default ModuleView;
