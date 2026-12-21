import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleCheck, CircleX, LayoutGrid, MinusCircle, RotateCcw, X } from 'lucide-react';
import { findModule, isExtendedPlan, moduleForPlan, moduleUnlocked } from '../data/learnerModules';
import { findPracticeItem } from '../data/practiceBank';
import { mcqSet } from '../data/mcqBank';
import { recordAttempt } from '../utils/practiceAttempts';
import AiOrb from '../components/AiOrb';
import LectureAI from './DashboardLectureAI';
import './DashboardMcq.css';

/* ══════════════════════════════════════════════════════════════
   MCQ practice — /dashboard/m/:moduleId/mcq/:itemId
   Opens an MCQ set (Computer Fundamentals practice) inside the dashboard,
   with the sidebar collapsed (see onPlayer in LearnerDashboardPage).
   Practice, not a test: no clock, no marks. Pick an option, check it,
   and see right or wrong with the reason straight away. Answers are
   saved as you go (cs_mcq_practice), so leaving and coming back resumes.
   Finishing shows a summary; the set then counts as done.
   Ask Kobi opens a chat column on the right, as on the coding workspace
   (each question to Kobi uses 1 credit, logged under Practice).
   ══════════════════════════════════════════════════════════════ */

const LETTERS = ['A', 'B', 'C', 'D'];
const KOBI_STARTERS = [
  { kind: 'article', label: 'Explain this question' },
  { kind: 'article', label: 'Give me a hint, not the answer' },
  { kind: 'quiz', label: 'Quiz me on this topic' }
];
const STORE = 'cs_mcq_practice'; // { [itemId]: { answers: { [index]: option }, at } }
const readAll = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
const saveOne = (id, v) => {
  try {
    const all = readAll();
    if (v) all[id] = v; else delete all[id];
    localStorage.setItem(STORE, JSON.stringify(all));
  } catch { /* storage off */ }
};

const DashboardMcq = ({ ctx }) => {
  const { moduleId, itemId } = useParams();
  const navigate = useNavigate();
  const { planId, set: setProgress } = ctx;
  const mod = ctx.preview ? ctx.modules.find((m) => m.id === moduleId) || null : moduleForPlan(findModule(moduleId), planId, ctx.devTrack);
  const found = mod ? findPracticeItem(mod, itemId, isExtendedPlan(planId)) : null;
  const item = found?.item;
  const setNo = Number(String(itemId).split('mcq-')[1]) || 0;
  const questions = found ? mcqSet(found.subject.id, found.unit.title, setNo, item.count || 10) : [];
  const total = questions.length;

  const [answers, setAnswers] = useState(() => readAll()[itemId]?.answers || {}); // checked answers: index -> option
  const [at, setAt] = useState(() => Math.min(readAll()[itemId]?.at || 0, Math.max(0, total - 1)));
  const [picked, setPicked] = useState(null); // chosen, not checked yet
  const [done, setDone] = useState(false);
  const [showPalette, setShowPalette] = useState(false); // phone only
  const [aiOpen, setAiOpen] = useState(false);
  const loggedRef = useRef(false);

  const backTo = `/dashboard/m/${moduleId}?tab=practice`;
  const checked = answers[at] !== undefined;
  const attempted = Object.keys(answers).length;

  // keep progress so the set resumes where it was left
  useEffect(() => { if (!done) saveOne(itemId, { answers, at }); }, [answers, at, done, itemId]);
  // a finished set counts as done
  useEffect(() => { if (done) setProgress('practice', itemId, true); }, [done, setProgress, itemId]);

  const go = (i) => {
    if (i < 0 || i >= total) return;
    setAt(i);
    setPicked(null);
    setShowPalette(false);
  };
  const check = () => {
    if (picked === null || checked) return;
    // one attempt per sitting: logged on the first answer checked since the set was opened or restarted
    if (!loggedRef.current) { recordAttempt(itemId); loggedRef.current = true; }
    setAnswers((a) => ({ ...a, [at]: picked }));
  };
  const next = () => {
    // the next question not tried yet, else simply the next one, else the summary
    const open = questions.findIndex((_, i) => i > at && answers[i] === undefined);
    if (open !== -1) go(open);
    else if (at < total - 1) go(at + 1);
    else setDone(true);
  };

  // keyboard: 1-4 or A-D picks, Enter checks then moves on, arrows move
  useEffect(() => {
    if (done) return undefined;
    const k = (e) => {
      if (e.target.closest('input, textarea, [contenteditable]') || e.metaKey || e.ctrlKey) return;
      const n = '1234'.indexOf(e.key) + 1 || 'abcd'.indexOf(e.key.toLowerCase()) + 1;
      if (n && !checked && n <= (questions[at]?.options.length || 0)) setPicked(n - 1);
      else if (e.key === 'Enter' && !e.target.closest('button')) { if (checked) next(); else check(); }
      else if (e.key === 'ArrowRight') go(at + 1);
      else if (e.key === 'ArrowLeft') go(at - 1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  if (!mod) return <Navigate to="/dashboard" replace />;
  if (!ctx.preview && !moduleUnlocked(mod, planId, ctx.devTrack)) return <Navigate to={`/dashboard/m/${mod.id}`} replace />;
  if (!item || item.kind !== 'mcq' || !total) return <Navigate to={backTo} replace />;

  const q = questions[at];
  const right = questions.filter((x, i) => answers[i] === x.answer).length;
  const wrong = attempted - right;
  const stateOf = (i) => (answers[i] === undefined ? 'new' : answers[i] === questions[i].answer ? 'right' : 'wrong');
  const restart = () => { loggedRef.current = false; saveOne(itemId, null); setAnswers({}); setPicked(null); setAt(0); setDone(false); };

  const bar = (
    <header className="mcq-bar">
      <button type="button" className="mcq-icon" onClick={() => navigate(backTo)} aria-label="Back to practice"><ArrowLeft size={18} /></button>
      <span className="mcq-title">{item.title}</span>
      <span className="mcq-progress" aria-label={`${attempted} of ${total} done`}>
        <i aria-hidden="true"><i style={{ width: `${(attempted / total) * 100}%` }} /></i>
        {attempted}/{total}
      </span>
      {!done && (
        <>
          <button type="button" className={`dx-ws-ai-btn mcq-ai-btn ${aiOpen ? 'active' : ''}`} onClick={() => setAiOpen((v) => !v)} aria-pressed={aiOpen}>
            <AiOrb size={16} still /> <span>Ask Kobi</span>
          </button>
          <button type="button" className="mcq-icon mcq-palette-btn" onClick={() => setShowPalette((v) => !v)} aria-label="Show all questions" aria-expanded={showPalette}><LayoutGrid size={18} /></button>
          <button type="button" className="dx-btn dx-btn-ghost mcq-end" onClick={() => setDone(true)}>Finish</button>
        </>
      )}
    </header>
  );

  /* ── Summary ── */
  if (done) {
    const skipped = total - attempted;
    const pct = Math.round((right / total) * 100);
    return (
      <div className="mcq" role="main" aria-label="Practice summary">
        {bar}
        <main className="mcq-result">
          <section className="mcq-score">
            <div className="mcq-ring" style={{ '--p': pct }} aria-label={`${right} of ${total} right`}>
              <strong><span>{right}<small>/{total}</small></span></strong>
            </div>
            <div>
              <h1>{pct >= 80 ? 'Nicely done!' : pct >= 50 ? 'Good practice' : 'Worth another round'}</h1>
              <p className="dx-muted">{skipped ? `You left ${skipped} for later.` : 'You went through every question.'} Wrong ones are the best ones to revisit.</p>
              <div className="mcq-result-actions">
                <button type="button" className="dx-btn dx-btn-ghost" onClick={restart}><RotateCcw size={15} /> Practise again</button>
                <button type="button" className="dx-btn dx-btn-primary" onClick={() => navigate(backTo)}>Back to practice <ArrowRight size={15} /></button>
              </div>
            </div>
            <dl className="mcq-stats">
              <div className="is-ok"><dt><CircleCheck size={15} /> Right</dt><dd>{right}</dd></div>
              <div className="is-bad"><dt><CircleX size={15} /> Wrong</dt><dd>{wrong}</dd></div>
              <div><dt><MinusCircle size={15} /> Not tried</dt><dd>{skipped}</dd></div>
            </dl>
          </section>

          <h2 className="mcq-review-h">All questions</h2>
          <ol className="mcq-review">
            {questions.map((x, i) => {
              const mine = answers[i];
              const ok = mine === x.answer;
              return (
                <li key={x.id} className={`mcq-rv ${mine === undefined ? 'is-skip' : ok ? 'is-ok' : 'is-bad'}`}>
                  <div className="mcq-rv-head">
                    <span>Q{i + 1}</span>
                    <em>{mine === undefined ? 'Not tried' : ok ? 'Right' : 'Wrong'}</em>
                  </div>
                  <p className="mcq-rv-q">{x.q}</p>
                  <ul>
                    {x.options.map((o, j) => (
                      <li key={o} className={`${j === x.answer ? 'is-answer' : ''} ${j === mine && !ok ? 'is-mine' : ''}`}>
                        <b>{LETTERS[j]}</b> {o}
                        {j === x.answer && <Check size={14} aria-label="Right answer" />}
                        {j === mine && !ok && <X size={14} aria-label="Your answer" />}
                      </li>
                    ))}
                  </ul>
                  <p className="mcq-why"><AiOrb size={20} still /> {x.why}</p>
                </li>
              );
            })}
          </ol>
        </main>
      </div>
    );
  }

  /* ── Practice ── */
  const mine = answers[at];
  const gotIt = checked && mine === q.answer;
  const optState = (j) => {
    if (!checked) return picked === j ? 'is-picked' : '';
    if (j === q.answer) return 'is-right';
    if (j === mine) return 'is-wrong';
    return 'is-dim';
  };

  return (
    <div className={`mcq ${aiOpen ? 'has-ai' : ''}`} role="main" aria-label={item.title}>
      {bar}

      <div className="mcq-body">
        <main className="mcq-card mcq-q">
          <div className="mcq-q-head">
            <span>Question <b>{at + 1}</b> of {total}</span>
            <span className="dx-muted">{found.unit.title}</span>
          </div>

          <div className="mcq-q-body" key={at}>
            <h1 className="mcq-q-text">{q.q}</h1>
            <div className="mcq-options" role="radiogroup" aria-label={`Options for question ${at + 1}`}>
              {q.options.map((o, j) => (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={(checked ? mine : picked) === j}
                  aria-disabled={checked}
                  className={`mcq-opt ${optState(j)}`}
                  onClick={() => { if (!checked) setPicked(j); }}
                >
                  <b>{checked && j === q.answer ? <Check size={15} /> : checked && j === mine ? <X size={15} /> : LETTERS[j]}</b>
                  <span>{o}</span>
                </button>
              ))}
            </div>

            {checked && (
              <div className={`mcq-feedback ${gotIt ? 'is-right' : 'is-wrong'}`} role="status">
                <strong>{gotIt ? <><CircleCheck size={17} /> Right!</> : <><CircleX size={17} /> Not quite. The answer is {LETTERS[q.answer]}.</>}</strong>
                <p><AiOrb size={20} still /> {q.why}</p>
              </div>
            )}
          </div>

          <footer className="mcq-actions">
            <button type="button" className="dx-btn dx-btn-ghost" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous question"><ArrowLeft size={15} /></button>
            {!checked && <button type="button" className="dx-btn dx-btn-ghost" onClick={next}>Skip</button>}
            <span className="mcq-actions-gap" />
            {checked ? (
              <button type="button" className="dx-btn dx-btn-primary" onClick={next} autoFocus>
                {attempted === total ? 'See summary' : 'Next question'} <ArrowRight size={15} />
              </button>
            ) : (
              <button type="button" className="dx-btn dx-btn-primary" onClick={check} disabled={picked === null}>Check answer</button>
            )}
          </footer>
        </main>

        <aside className={`mcq-side ${showPalette ? 'is-open' : ''}`} aria-label="Questions">
          <section className="mcq-card mcq-grid-card">
            <div className="mcq-side-head">
              <h3>Questions</h3>
              <button type="button" className="mcq-icon mcq-side-x" onClick={() => setShowPalette(false)} aria-label="Close the question list"><X size={16} /></button>
            </div>
            <div className="mcq-grid">
              {questions.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  className={`mcq-chip is-${stateOf(i)} ${i === at ? 'is-current' : ''}`}
                  onClick={() => go(i)}
                  aria-label={`Question ${i + 1}, ${stateOf(i) === 'right' ? 'right' : stateOf(i) === 'wrong' ? 'wrong' : 'not tried'}`}
                  aria-current={i === at ? 'step' : undefined}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <ul className="mcq-key">
              <li><i className="mcq-dot is-right" />Right <b>{right}</b></li>
              <li><i className="mcq-dot is-wrong" />Wrong <b>{wrong}</b></li>
              <li><i className="mcq-dot is-new" />Not tried <b>{total - attempted}</b></li>
            </ul>
          </section>
          <p className="mcq-side-note">Your answers save as you go. Come back any time to carry on.</p>
        </aside>

        {/* Ask Kobi: hidden, not unmounted, so the chat survives closing */}
        <aside className="mcq-ai" hidden={!aiOpen} aria-label="Ask Kobi">
          <LectureAI kind="problem" noun="question" className="dx-ai-ws" lecture={{ title: found.unit.title }} unitTitle={found.subject.title} starters={KOBI_STARTERS} onClose={() => setAiOpen(false)} />
        </aside>
      </div>
    </div>
  );
};

export default DashboardMcq;
