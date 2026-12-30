import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { FROM_START, START_PATH } from '../data/startPlan';
import {
  ArrowLeft, ChevronLeft, ChevronRight, CircleCheck, CirclePlay, CircleX, ClipboardList, Clock, FileText, GripVertical, Pause, Play, Send, Square, Trash2, X
} from 'lucide-react';
import { findModule, isExtendedPlan, moduleForPlan, moduleUnlocked, subjectExtended } from '../data/learnerModules';
import { findPracticeItem, practiceForUnit } from '../data/practiceBank';
import { perSecond, scaleLines } from '../data/systemDesign';
import { reviewDesign, simulate } from '../utils/designSim';
import { TRIAL_MAX, beginTrial, changeTrial, trialSim, trialTraffic } from '../utils/designTrial';
import { recordAttempt } from '../utils/practiceAttempts';
import AiOrb from '../components/AiOrb';
import { LevelBadge } from './DashboardModuleView';
import LectureAI from './DashboardLectureAI';
import DesignBoard from './DesignBoard';
import DesignGuide from './DesignGuide';
import './DashboardDesign.css';

/* ══════════════════════════════════════════════════════════════
   System Design practice — /dashboard/m/:moduleId/practice/:itemId
   (items whose id ends in --sd-N). Problem on the left, whiteboard on
   the right (DesignBoard.jsx). Run Simulation sends the problem's
   traffic through the design (utils/designSim.js); Submit runs a list
   of checks on it. The written answers are saved, not marked.
   Board and answers are saved on this device as they change.
   ══════════════════════════════════════════════════════════════ */

const BOARD_KEY = 'cs_sd_board:'; // + item id: { nodes, edges, answers }
const SUBS_KEY = 'cs_demo_submissions'; // shared with the coding workspace
const GUIDE_KEY = 'cs_sd_guide_seen'; // set once the guide has been finished or skipped
const MIN_WORDS = 5;
const EMPTY = { nodes: [], edges: [] };
const KOBI_STARTERS = [
  { kind: 'article', label: 'Where do I start?' },
  { kind: 'article', label: 'Give me a hint, not the answer' },
  { kind: 'quiz', label: 'Quiz me on this topic' }
];
const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
const wordsIn = (t = '') => t.trim().split(/\s+/).filter(Boolean).length;
const clampPct = (p) => Math.min(60, Math.max(24, p));
const clampAi = (w) => Math.round(Math.min(560, Math.max(300, w)));
const when = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const List = ({ title, items }) => (
  <section className="sdx-req">
    <h2>{title}</h2>
    <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
  </section>
);

const DashboardDesign = ({ ctx, isOpen = null }) => {
  const { moduleId, itemId } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  const { planId, progress, set } = ctx;
  const mod = ctx.preview ? ctx.modules.find((m) => m.id === moduleId) || null : moduleForPlan(findModule(moduleId), planId, ctx.devTrack);
  const probe = mod ? findPracticeItem(mod, itemId, isExtendedPlan(planId)) : null;
  const isExt = probe ? subjectExtended(isExtendedPlan(planId), mod, probe.subject) : false;
  const found = mod ? findPracticeItem(mod, itemId, isExt) : null;
  const problem = found?.item.design;

  const [saved] = useState(() => readJSON(BOARD_KEY + itemId));
  const [board, setBoard] = useState(() => ({ nodes: saved.nodes || [], edges: saved.edges || [] }));
  const [answers, setAnswers] = useState(() => saved.answers || ['', '', '']);
  const [past, setPast] = useState([]); // earlier boards, for undo
  const [saving, setSaving] = useState(null); // null | 'saving' | 'saved'
  const [toast, setToast] = useState(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [times, setTimes] = useState(0.5); // traffic, as a multiple of the average
  const [asking, setAsking] = useState(null); // questions panel: null | 'open' | 'needed'
  const [tab, setTab] = useState('problem');
  const [subs, setSubs] = useState(() => readJSON(SUBS_KEY)[itemId] || []);
  const [leftPct, setLeftPct] = useState(36);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiW, setAiW] = useState(360);

  // The guide opens by itself the first time; the "Guide me" switch runs it again
  const [guiding, setGuiding] = useState(() => { try { return !localStorage.getItem(GUIDE_KEY); } catch { return false; } });
  const [trial, setTrial] = useState(null); // the guide's practice board, see utils/designTrial.js
  const trying = !!trial?.on;
  const startGuide = () => { // show the page as the guide describes it
    setTab('problem');
    setAsking(null);
    setLive(false);
    setAiOpen(false);
    setGuiding(true);
  };
  const endGuide = () => {
    setGuiding(false);
    setTrial(null);
    setToast(null);
    try { localStorage.setItem(GUIDE_KEY, '1'); } catch { /* storage blocked */ }
  };

  /* ── the board ── */
  const checkpoint = () => setPast((p) => [...p.slice(-39), board]);
  const edit = (fn, keep = true) => {
    if (keep) checkpoint();
    setBoard(fn);
    setSaving('saving');
  };
  const say = (text, undoable = false) => setToast({ text, undo: undoable });
  const undo = () => {
    if (!past.length) return;
    setBoard(past[past.length - 1]);
    setPast((p) => p.slice(0, -1));
    setSaving('saving');
    setToast(null);
  };
  useEffect(() => {
    if (saving !== 'saving') return undefined;
    writeJSON(BOARD_KEY + itemId, { ...board, answers });
    const t = setTimeout(() => setSaving('saved'), 500);
    return () => clearTimeout(t);
  }, [board, answers, itemId, saving]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), toast.undo ? 7000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);

  /* ── the simulation ── */
  const avg = problem ? perSecond(problem) : { r: 0, w: 0 };
  const traffic = { r: avg.r * times, w: avg.w * times, x: times };
  const sim = live ? simulate(board, traffic) : null;

  if (!mod) return <Navigate to="/dashboard" replace />;
  if (!moduleUnlocked(mod, planId, ctx.devTrack) && !ctx.preview) return <Navigate to={`/dashboard/m/${mod.id}`} replace />;
  const backTo = !ctx.preview && search.includes(FROM_START) ? START_PATH : `/dashboard/m/${mod.id}?tab=practice`;
  if (!problem) return <Navigate to={backTo} replace />;

  const list = found.subject.units.flatMap((u) => practiceForUnit(mod, u, isExt)).filter((p) => p.design && (!isOpen || isOpen(p.id)));
  const at = list.findIndex((p) => p.id === itemId);
  const go = (p) => navigate(`/dashboard/m/${mod.id}/practice/${p.id}`);
  const answered = answers.filter((a) => wordsIn(a) >= MIN_WORDS).length;
  const total = problem.questions.length;

  const ready = () => {
    const clients = board.nodes.filter((n) => n.kind === 'client');
    if (!clients.length) { say('Add a Client first. That’s where requests come from.'); return false; }
    if (!board.edges.some((e) => clients.some((c) => c.id === e.a))) { say('Connect the Client to the next component first.'); return false; }
    return true;
  };
  const run = () => {
    if (trying) { setTrial((t) => changeTrial(t, { live: true })); return; }
    if (ready()) { setPaused(false); setLive(true); setAsking(null); }
  };
  const clear = () => {
    if (!board.nodes.length) return;
    edit(() => EMPTY);
    setLive(false);
    say('Board cleared.', true);
  };
  const submit = () => {
    if (!ready()) return;
    if (answered < total) { setAsking('needed'); return; }
    const { checks, passed } = reviewDesign(board, problem);
    const entry = { at: new Date().toISOString(), lang: 'design', status: passed ? 'Passed' : 'Needs work', checks, board };
    const next = [entry, ...subs].slice(0, 10);
    setSubs(next);
    const all = readJSON(SUBS_KEY);
    all[itemId] = next;
    writeJSON(SUBS_KEY, all);
    recordAttempt(itemId);
    if (passed) set('practice', itemId, true);
    setAsking(null);
    setTab('subs');
    if (window.matchMedia('(max-width: 1100px)').matches) window.scrollTo({ top: 0 });
  };

  /* ── resizing the columns ── */
  const drag = (e, onMove) => {
    e.preventDefault();
    const box = e.currentTarget.parentElement.getBoundingClientRect();
    const move = (ev) => onMove(ev.clientX, box);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  const toggleAi = () => {
    if (!aiOpen) setLeftPct((p) => Math.min(p, 28));
    setAiOpen(!aiOpen);
  };

  return (
    <>
      {ctx.topSlot && createPortal(
        <>
          <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm dx-ws-prev" onClick={() => go(list[at - 1])} disabled={!list[at - 1]} aria-label="Previous problem"><ChevronLeft size={15} /> <span>Previous</span></button>
          <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm dx-ws-next" onClick={() => go(list[at + 1])} disabled={!list[at + 1]} aria-label="Next problem"><span>Next</span> <ChevronRight size={15} /></button>
        </>,
        ctx.topSlot
      )}
      <div className={`dx-ws sdx ${aiOpen ? 'has-ai' : ''}`} style={{ '--ws-left': `${leftPct}%`, '--ws-ai': `${aiW}px` }}>
        <section className="dx-ws-left">
          <div className="dx-ws-tabs">
            <Link to={backTo} className="dx-icon-btn" aria-label="Back to practice"><ArrowLeft size={18} /></Link>
            <button type="button" className={`dx-ws-tab ${tab === 'problem' ? 'active' : ''}`} onClick={() => setTab('problem')}><FileText size={16} /> Problem</button>
            <button type="button" className={`dx-ws-tab ${tab === 'subs' ? 'active' : ''}`} onClick={() => setTab('subs')}><Clock size={16} /> Submissions{subs.length > 0 && <span className="dx-count">{subs.length}</span>}</button>
          </div>
          <div className="dx-ws-scroll" key={tab}>
            {tab === 'problem' ? (
              <article className="sdx-problem">
                <h1>{problem.title}</h1>
                <div className="dx-tags">
                  <LevelBadge level={problem.level} />
                  {problem.tags.map((t) => <span key={t} className="dx-tag">{t}</span>)}
                  {progress.practice[itemId] && <span className="dx-tag dx-tag-ok"><CircleCheck size={13} /> Solved</span>}
                </div>
                <p className="sdx-statement">{problem.statement}</p>
                <List title="Functional Requirements" items={problem.functional} />
                <List title="Non-Functional Requirements" items={problem.nonFunctional} />
                <List title="Scale Requirements" items={scaleLines(problem)} />
              </article>
            ) : !subs.length ? (
              <p className="dx-muted">No submissions yet. Submit your design to see how it holds up.</p>
            ) : subs.map((s, i) => {
              const ok = s.checks.filter((c) => c.ok).length;
              return (
                <details key={s.at} className="sdx-sub" open={i === 0}>
                  <summary>
                    <span className={`sdx-sub-state ${s.status === 'Passed' ? 'is-ok' : ''}`}>{s.status}</span>
                    <span>{ok} of {s.checks.length} checks</span>
                    <time dateTime={s.at}>{when(s.at)}</time>
                  </summary>
                  <ul>
                    {s.checks.map((c) => (
                      <li key={c.label} className={c.ok ? 'is-ok' : 'is-bad'}>
                        {c.ok ? <CircleCheck size={16} aria-label="Passed" /> : <CircleX size={16} aria-label="Not yet" />}
                        <div>{c.label}{!c.ok && <small>{c.tip}</small>}</div>
                      </li>
                    ))}
                  </ul>
                  <p className="sdx-sub-foot">
                    {i === 0 && <span>Your written answers are saved but not marked yet.</span>}
                    {s.board && <button type="button" className="dx-mini-link" onClick={() => { edit(() => s.board); say('This design is back on the board.', true); }}>Open this design</button>}
                  </p>
                </details>
              );
            })}
          </div>
        </section>

        <div className="dx-ws-divider" role="separator" aria-orientation="vertical" aria-label="Resize panels" tabIndex={0}
          onPointerDown={(e) => drag(e, (x, box) => setLeftPct(clampPct(((x - box.left) / box.width) * 100)))}
          onKeyDown={(e) => { if (e.key === 'ArrowLeft') setLeftPct((p) => clampPct(p - 3)); if (e.key === 'ArrowRight') setLeftPct((p) => clampPct(p + 3)); }}>
          <GripVertical size={14} />
        </div>

        <section className="dx-ws-right sdx-right">
          <div className="sdx-bar">
            {(trying ? trial.live : live) ? (
              <>
                <span className={`sdx-live ${paused ? 'is-paused' : ''}`}>{paused ? 'Paused' : 'Live'}</span>
                <button type="button" className="sdx-btn is-plain" onClick={() => setPaused(!paused)}>{paused ? <Play size={15} /> : <Pause size={15} />} <span>{paused ? 'Resume' : 'Pause'}</span></button>
                <button type="button" className="sdx-btn is-plain" onClick={() => (trying ? setTrial((t) => ({ ...t, live: false })) : setLive(false))}><Square size={14} /> <span>Exit</span></button>
              </>
            ) : <button type="button" className="sdx-btn is-soft" data-guide="run" onClick={run}><CirclePlay size={16} /> Run Simulation</button>}
            {saving && <span className={`sdx-saved is-${saving}`}>{saving === 'saving' ? 'Saving...' : <><CircleCheck size={14} /> Saved</>}</span>}
            <span className="sdx-gap" />
            <button type="button" className={`sdx-btn ${aiOpen ? 'is-on' : ''}`} onClick={toggleAi} aria-pressed={aiOpen}><AiOrb size={18} still /> <span>Ask Kobi</span></button>
            <button type="button" className="sdx-btn is-soft" onClick={clear} disabled={!board.nodes.length} aria-label="Clear Board"><Trash2 size={15} /> <span>Clear Board</span></button>
            <button type="button" className="sdx-btn is-main" data-guide="submit" onClick={submit}><Send size={15} /> Submit</button>
          </div>

          {trying ? (
            <DesignBoard key={`try-${trial.step}`} board={trial} edit={(fn) => setTrial((t) => changeTrial(t, fn({ nodes: t.nodes, edges: t.edges })))} checkpoint={() => {}} undo={() => {}}
              sim={trialSim(trial)} paused={false} traffic={trialTraffic(trial)} setTraffic={(x) => setTrial((t) => changeTrial(t, { times: x }))} say={say} toast={toast} guiding maxTraffic={TRIAL_MAX} />
          ) : <DesignBoard board={board} edit={edit} checkpoint={checkpoint} undo={undo} sim={sim} paused={paused} traffic={traffic} setTraffic={setTimes} say={say} toast={toast} guiding={guiding} />}

          {asking && (
            <section className="sdx-questions" aria-label="Design analysis">
              <header>
                <div>
                  <h2>Design Analysis</h2>
                  <p className={asking === 'needed' && answered < total ? 'is-needed' : ''}>{asking === 'needed' && answered < total ? `Answer all ${total} questions to submit.` : `At least ${MIN_WORDS} words each.`}</p>
                </div>
                <button type="button" className="dx-icon-btn" onClick={() => setAsking(null)} aria-label="Close questions"><X size={18} /></button>
              </header>
              <div className="sdx-questions-list">
                {problem.questions.map((q, i) => {
                  const n = wordsIn(answers[i]);
                  return (
                    <label key={q}>
                      <span>{i + 1}. {q}</span>
                      <textarea rows={3} value={answers[i]} autoFocus={i === 0} onChange={(e) => { const t = e.target.value; setAnswers((a) => a.map((x, j) => (j === i ? t : x))); setSaving('saving'); }} />
                      <small className={n >= MIN_WORDS ? 'is-ok' : ''}>{n >= MIN_WORDS ? <><CircleCheck size={13} /> {n} words</> : `${n} of ${MIN_WORDS} words`}</small>
                    </label>
                  );
                })}
              </div>
              <footer>
                <button type="button" className="sdx-btn is-soft" onClick={() => setAsking(null)}>Back to board</button>
                <button type="button" className="sdx-btn is-main" onClick={submit} disabled={answered < total}><Send size={15} /> Submit</button>
              </footer>
            </section>
          )}

          <div className="sdx-foot">
            <strong>Design Analysis</strong>
            <span>{answered} of {total} answered · min {MIN_WORDS} words each</span>
            <span className="sdx-gap" />
            <button type="button" role="switch" aria-checked={guiding} className="sdx-guide-switch" data-guide="again" onClick={guiding ? endGuide : startGuide}>Guide me <i aria-hidden="true" /></button>
            <button type="button" className="sdx-btn" data-guide="answer" onClick={() => setAsking(asking ? null : 'open')} aria-expanded={!!asking}><ClipboardList size={16} /> Answer Questions</button>
          </div>
        </section>

        {/* Ask Kobi: hidden, not unmounted, so the chat survives closing */}
        <div className="dx-ws-divider dx-ws-ai-edge" hidden={!aiOpen} role="separator" aria-orientation="vertical" aria-label="Resize the Kobi panel" tabIndex={0}
          onPointerDown={(e) => drag(e, (x, box) => setAiW(clampAi(box.right - x)))}
          onKeyDown={(e) => { if (e.key === 'ArrowLeft') setAiW((w) => clampAi(w + 40)); if (e.key === 'ArrowRight') setAiW((w) => clampAi(w - 40)); }}>
          <GripVertical size={14} />
        </div>
        <aside className="dx-ws-ai" hidden={!aiOpen}>
          <LectureAI kind="problem" className="dx-ai-ws" lecture={{ title: problem.title }} unitTitle={['System Design', ...problem.tags].join(' ')} starters={KOBI_STARTERS} onClose={() => setAiOpen(false)} />
        </aside>
      </div>
      {guiding && <DesignGuide trial={trying ? trial : null} onTry={(step) => { setToast(null); setTrial((t) => (step ? beginTrial(step, t) : t && { ...t, on: false })); }} onClose={endGuide} />}
    </>
  );
};

export default DashboardDesign;
