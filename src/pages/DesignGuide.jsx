import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft, ArrowRight, Check, CircleAlert, CircleCheck, CirclePlay, ClipboardList, FileText, Hand, MousePointer2, Spline, RotateCcw, SquareDashedMousePointer, X
} from 'lucide-react';
import { PARTS } from '../data/designParts';
import { TRIAL_AREA, trialTasks } from '../utils/designTrial';
import { calm, isPhone, switchOff, useFrames, useGuideHost, useRects } from '../utils/guideParts';
import './DesignGuide.css';

/* ──────────────────────────────────────────────────────────────
   First-visit guide for the System Design page. Two intro cards, then a
   spotlight that moves over the real page while a small animation shows
   each action. The demo blocks are drawn on a sheet above the board, so
   the learner's own design is never touched.
   Drag, connect and run also have "Try it": the learner does the step on a
   practice board (utils/designTrial.js) and tasks tick off as they go.
   Opens once by itself (cs_sd_guide_seen) and again from "Guide me".
   Targets on the page: data-guide, data-part and a few sdx- classes.
   With reduced motion every animation rests on its last frame.
   ────────────────────────────────────────────────────────────── */

/* Scroll only the list an element sits in, never the page */
const reveal = (selector, listSelector, instant = false) => {
  const el = document.querySelector(selector);
  const list = document.querySelector(listSelector);
  if (!el || !list) return;
  const a = el.getBoundingClientRect();
  const b = list.getBoundingClientRect();
  const opt = { behavior: instant || calm() ? 'auto' : 'smooth' };
  if (a.top < b.top || a.bottom > b.bottom) list.scrollBy({ top: a.top < b.top ? a.top - b.top - 12 : Math.min(a.bottom - b.bottom + 16, a.top - b.top), ...opt });
  if (a.left < b.left || a.right > b.right) list.scrollBy({ left: a.left - b.left, ...opt });
};

/* ── Animations inside the card ── */

const GROWTH = [
  { users: '1 user', servers: 1, state: 'ok', note: 'One server is enough' },
  { users: '10,000 users', servers: 1, state: 'over', note: 'The server can’t keep up' },
  { users: '1 million users', servers: 3, state: 'ok', note: 'A better design handles it' }
];
const GrowthArt = () => {
  const g = GROWTH[useFrames([2000, 2200, 3200])];
  const { client: { Icon: Client }, app: { Icon: Server }, sql: { Icon: Db } } = PARTS;
  const ys = g.servers === 1 ? [60] : [22, 60, 98];
  return (
    <div className={`sdg-art sdg-growth is-${g.state}`} aria-hidden="true">
      <div className="sdg-growth-map">
        <svg viewBox="0 0 320 120" preserveAspectRatio="none">
          {ys.map((y) => (
            <g key={`${g.users}${y}`}>
              <path d={`M46,60 C100,60 100,${y} 160,${y}`} />
              <path d={`M160,${y} C220,${y} 220,60 274,60`} />
              <circle r="3.5"><animateMotion dur={g.state === 'over' ? '2.6s' : '1.1s'} repeatCount="indefinite" path={`M46,60 C100,60 100,${y} 160,${y} C220,${y} 220,60 274,60`} /></circle>
            </g>
          ))}
        </svg>
        <span className="sdg-chip" style={{ left: '12%', top: '50%' }}><Client size={18} /></span>
        {ys.map((y) => <span key={y} className="sdg-chip is-server" style={{ left: '50%', top: `${(y / 120) * 100}%` }}><Server size={18} /></span>)}
        <span className="sdg-chip" style={{ left: '88%', top: '50%' }}><Db size={18} /></span>
      </div>
      <p key={g.users}><b>{g.users}</b><span>{g.note}</span></p>
    </div>
  );
};

const FLOW = [
  [FileText, 'Read the problem'],
  [SquareDashedMousePointer, 'Drag components onto the board'],
  [Spline, 'Connect them with arrows'],
  [CirclePlay, 'Run the simulation'],
  [ClipboardList, 'Answer 3 questions and submit']
];
const FlowArt = () => {
  const at = useFrames([900, 900, 900, 900, 900, 1800]);
  return (
    <ol className="sdg-flow">
      {FLOW.map(([Icon, text], i) => <li key={text} className={i < at ? 'is-done' : i === at ? 'is-now' : ''}><span>{i < at ? <Check size={15} /> : <Icon size={16} />}</span>{text}</li>)}
    </ol>
  );
};

const READ = [
  ['Functional', 'What the system must do'],
  ['Non-functional', 'How fast and reliable it must be'],
  ['Scale', 'How much traffic to expect']
];
const ReadArt = ({ onRing }) => {
  const at = useFrames([2600, 2600, 2600]);
  useEffect(() => {
    const target = `.sdx-problem .sdx-req:nth-of-type(${at + 1})`;
    reveal(target, '.sdx .dx-ws-scroll');
    onRing(target);
  }, [at, onRing]);
  return <ul className="sdg-read">{READ.map(([a, b], i) => <li key={a} className={i === at ? 'is-now' : ''}><b>{a}</b>{b}</li>)}</ul>;
};

const MEET = [
  ['client', 'A person’s phone or browser. Every request starts here.'],
  ['lb', 'Shares requests between several servers.'],
  ['app', 'Does the work, like signing someone in.'],
  ['cache', 'Keeps popular answers ready, so they come back fast.'],
  ['sql', 'Saves data so nothing is lost.']
];
const MeetArt = ({ onRing }) => {
  const at = useFrames(MEET.map(() => 2600));
  const [kind, text] = MEET[at];
  const { Icon, label } = PARTS[kind];
  useEffect(() => {
    reveal(`[data-part="${kind}"]`, '.sdx-parts-list');
    onRing(`[data-part="${kind}"]`);
  }, [kind, onRing]);
  return (
    <>
      <div className="sdg-meet" key={kind} aria-hidden="true"><span><Icon size={22} /></span><p><b>{label}</b>{text}</p></div>
      <ul className="dx-sr">{MEET.map(([k, t]) => <li key={k}>{PARTS[k].label}: {t}</li>)}</ul>
    </>
  );
};

const ANSWER = ['It', 'answers', 'popular', 'requests', 'much', 'faster'];
const AnswerArt = () => {
  const n = useFrames([700, 260, 260, 260, 260, 260, 2400]);
  return (
    <div className="sdg-answer" aria-hidden="true">
      <b>Why did you add a cache?</b>
      <p>{ANSWER.slice(0, n).join(' ')}<i /></p>
      <small className={n >= 5 ? 'is-ok' : ''}>{n >= 5 ? <><CircleCheck size={13} /> {n} words</> : `${n} of 5 words`}</small>
    </div>
  );
};

const CHECKS = ['Handles average traffic', 'Handles 2x peak traffic', 'Keeps working if one server fails'];
const CheckArt = () => {
  const n = useFrames([600, 600, 600, 2600]);
  return <ul className="sdg-checks" aria-hidden="true">{CHECKS.map((c, i) => <li key={c} className={i < n ? 'is-on' : ''}><CircleCheck size={17} />{c}</li>)}</ul>;
};

/* ── The demo drawn over the board: drag → connect → run ── */

const DEMO = ['client', 'app', 'sql'];
const BW = 164;
const BH = 54;
const DRAG = [...DEMO.flatMap(() => [950, 220, 900, 320]), 1800];           // go to part, press, drag, drop
const CONNECT = [800, 220, 850, 350, 550, 220, 850, 350, 1800];             // go to dot, press, pull, let go
const RUN = [900, 260, 2400, 2600, 3200];                                   // go to Run, press, fine, overloaded, fixed
const DEMO_FRAMES = { drag: DRAG, connect: CONNECT, run: RUN };

const Demo = ({ step }) => {
  const at = useFrames(DEMO_FRAMES[step]);
  const [canvas, run, ...parts] = useRects(['.sdx-canvas', '[data-guide="run"]', ...DEMO.map((k) => `[data-part="${k}"]`)]);
  const nth = step === 'drag' ? Math.min(2, Math.floor(at / 4)) : 0;
  useEffect(() => { if (step === 'drag') reveal(`[data-part="${DEMO[nth]}"]`, '.sdx-parts-list', true); }, [step, nth]);
  if (!canvas) return null;

  // A row on a wide board, a column on a narrow one; always clear of the card at the bottom
  const wide = canvas.w >= 3 * BW + 90;
  const gap = wide ? Math.min(70, (canvas.w - 3 * BW - 40) / 2) : 34;
  const room = isPhone() ? Math.min(canvas.h, window.innerHeight - 270 - canvas.y) : canvas.h - 250;
  const spots = DEMO.map((_, i) => (wide
    ? { x: canvas.x + (canvas.w - 3 * BW - 2 * gap) / 2 + i * (BW + gap), y: canvas.y + Math.max(70, room / 2 - BH / 2) }
    : { x: canvas.x + (canvas.w - BW) / 2, y: canvas.y + Math.max(48, (room - 3 * BH - 2 * gap) / 2) + i * (BH + gap) }));
  const out = (i) => (wide ? { x: spots[i].x + BW, y: spots[i].y + BH / 2 } : { x: spots[i].x + BW / 2, y: spots[i].y + BH });
  const into = (i) => (wide ? { x: spots[i].x, y: spots[i].y + BH / 2 } : { x: spots[i].x + BW / 2, y: spots[i].y });
  const mid = (r) => r && { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  const middle = (i) => ({ x: spots[i].x + BW / 2, y: spots[i].y + BH / 2 });

  let cursor;
  let pressed;
  let placed = 3;
  let ghost = null;
  const wires = [0, 0]; // 0 none, 1 being pulled, 2 connected
  let mode = 'idle';
  if (step === 'drag') {
    const sub = at % 4;
    const done = at >= 12;
    const from = mid(parts[nth]) || middle(nth);
    placed = done ? 3 : nth + (sub === 3 ? 1 : 0);
    cursor = done ? middle(2) : sub < 2 ? from : middle(nth);
    pressed = !done && (sub === 1 || sub === 2);
    if (pressed) ghost = { ...cursor, kind: DEMO[nth] };
  } else if (step === 'connect') {
    const k = at < 4 ? 0 : 1;
    const sub = at % 4;
    const done = at >= 8;
    cursor = done || sub >= 2 ? into(done ? 2 : k + 1) : out(k);
    pressed = !done && (sub === 1 || sub === 2);
    wires[0] = at >= 3 ? 2 : at === 2 ? 1 : 0;
    wires[1] = at >= 7 ? 2 : at === 6 ? 1 : 0;
  } else {
    wires.fill(2);
    mode = ['idle', 'idle', 'ok', 'over', 'fixed'][at];
    cursor = at < 2 ? mid(run) || middle(0) : at < 4 ? { x: middle(1).x + 30, y: spots[1].y + BH + 34 } : middle(1);
    pressed = at === 1;
  }
  const live = mode !== 'idle';
  const load = { ok: ['584/s', 58, 30, '584/s'], over: ['1,169/s', 117, 51, '1,000/s'], fixed: ['1,169/s', 39, 60, '1,169/s'] }[mode]; // server rate, server %, database %, database rate
  const start = step === 'drag' && at === 0;

  return (
    <div className="sdg-demo" aria-hidden="true">
      <div className="sdg-sheet" style={{ left: canvas.x, top: canvas.y, width: canvas.w, height: canvas.h }} />
      {live && (
        <p key={mode} className={`sdg-state is-${mode === 'over' ? 'over' : 'ok'}`} style={{ left: canvas.x + canvas.w / 2, top: canvas.y + (wide ? 22 : 8) }}>
          {mode === 'over' ? <CircleAlert size={15} /> : <CircleCheck size={15} />}
          {{ ok: 'Healthy', over: 'Double the traffic: overloaded', fixed: 'Healthy again with 3 servers' }[mode]}
        </p>
      )}
      <svg className="sdg-wires">
        {[0, 1].map((i) => {
          if (!wires[i]) return null;
          const a = out(i);
          const b = into(i + 1);
          const d = `M${a.x},${a.y} L${b.x},${b.y}`;
          const tone = !live ? 'idle' : i === 0 && mode === 'over' ? 'over' : 'ok';
          return (
            <g key={`${i}${wires[i]}${mode}`} className={`is-${tone}`}>
              <path d={d} pathLength="1" className={wires[i] === 1 ? 'is-pulled' : ''} />
              {wires[i] === 2 && <path d={wide ? `M${b.x - 9},${b.y - 5} L${b.x - 1},${b.y} L${b.x - 9},${b.y + 5} z` : `M${b.x - 5},${b.y - 9} L${b.x},${b.y - 1} L${b.x + 5},${b.y - 9} z`} className="is-tip" />}
              {live && <circle r="4"><animateMotion dur={mode === 'ok' ? '1s' : '0.6s'} repeatCount="indefinite" path={d} /></circle>}
            </g>
          );
        })}
      </svg>
      {DEMO.slice(0, placed).map((k, i) => {
        const { Icon, label } = PARTS[k];
        const pct = load && i > 0 ? load[i] : null;
        const dot = step === 'connect' && at < 8 && ((at < 4 ? i === 0 : i === 1) ? 'out' : (at < 4 ? i === 1 : i === 2) ? 'in' : '');
        return (
          <div key={k} className={`sdg-block ${pct > 100 ? 'is-over' : ''} ${dot ? `has-${dot}` : ''} ${wide ? '' : 'is-tall'}`} style={{ left: spots[i].x, top: spots[i].y, width: BW, height: BH }}>
            <Icon size={18} />
            <div><strong>{label}</strong>{load && <small>{i === 2 ? load[3] : load[0]}</small>}</div>
            {pct !== null && <em>{mode === 'fixed' && i === 1 ? '×3' : `${pct}%`}</em>}
            {pct !== null && <i style={{ width: `${Math.min(100, pct)}%` }} />}
          </div>
        );
      })}
      {ghost && (() => {
        const { Icon, label } = PARTS[ghost.kind];
        return <div key={ghost.kind} className="sdg-block is-ghost" style={{ left: ghost.x - BW / 2, top: ghost.y - BH / 2, width: BW, height: BH }}><Icon size={18} /><strong>{label}</strong></div>;
      })()}
      {cursor && <span className={`sdg-cursor ${pressed ? 'is-down' : ''} ${start ? 'is-new' : ''}`} style={{ left: cursor.x, top: cursor.y }}><MousePointer2 size={24} /></span>}
    </div>
  );
};

/* ── Try it: the tasks of a step, ticked off as they are done ── */
const DONE = { drag: ['All three are on the board', 'Next, connect them.'], connect: ['Connected', 'Requests can now travel to the database.'], run: ['You fixed an overloaded server', 'That’s the heart of system design.'] };
const Tasks = ({ tasks, step }) => {
  const now = tasks.findIndex((t) => !t.done);
  return (
    <>
      <ol className="sdg-tasks">
        {tasks.map((t, i) => <li key={t.label} className={t.done ? 'is-done' : i === now ? 'is-now' : ''}><span>{t.done ? <Check size={14} /> : i + 1}</span>{t.label}{t.done && <em className="dx-sr"> (done)</em>}</li>)}
      </ol>
      <div role="status">{now === -1 && <p className="sdg-well"><CircleCheck size={26} /><span><b>{DONE[step][0]}</b>{DONE[step][1]}</span></p>}</div>
    </>
  );
};

/* ── The steps ──
   hole: the part of the page left bright. rings: what pulses. place: where the card sits. */
const STEPS = [
  { id: 'what', title: 'What is system design?', text: 'It’s deciding which parts an app needs, and how they work together, so it stays fast when millions of people use it.', Art: GrowthArt, place: 'center' },
  { id: 'flow', title: 'How to get started', text: 'Every problem here follows the same five steps.', Art: FlowArt, place: 'center' },
  { id: 'read', title: 'Read the problem first', text: 'It tells you what to build. Look for three things:', Art: ReadArt, hole: '.sdx .dx-ws-left', place: 'right' },
  { id: 'parts', title: 'Meet the components', text: 'A component is one part of your system. Each does one job.', Art: MeetArt, hole: '.sdx-parts', place: 'right', page: '.sdx-right' },
  { id: 'drag', title: 'Drag and drop', text: 'Pick a component and drop it on the board. Start with a Client, since requests come from there. A click adds it too.', demo: true, hole: '.sdx-board', place: 'board', page: '.sdx-right' },
  { id: 'connect', title: 'Connect them', text: 'Each block has a dot on every side. Pull from a dot to the next block to draw an arrow. Requests follow the arrows.', demo: true, hole: '.sdx-canvas', place: 'board', page: '.sdx-right' },
  { id: 'run', title: 'Run the simulation', text: 'This sends traffic through your design. Green is healthy, red is overloaded. To fix a red block, select it and add copies.', demo: true, hole: '.sdx-right', rings: ['[data-guide="run"]'], place: 'board', page: '.sdx-right' },
  { id: 'answer', title: 'Healthy? Now explain it', text: 'Open Answer Questions and say why you designed it this way. Five words or more for each.', Art: AnswerArt, hole: '.sdx-foot', rings: ['[data-guide="answer"]'], place: 'above', page: '.sdx-foot' },
  { id: 'submit', title: 'Submit your design', text: 'You’ll see which checks pass and what to improve. To see this again, turn on Guide me below the board.', Art: CheckArt, hole: '.sdx-right', rings: ['[data-guide="submit"]', '[data-guide="again"]'], place: 'submit', page: '.sdx-right' }
];
const CARD = 372;
const PAD = 16;

const Guide = ({ host, trial, onTry, onClose }) => {
  const [at, setAt] = useState(0);
  const [ring, setRing] = useState(''); // set by the read and components steps as they move along
  const cardRef = useRef(null);
  const nextRef = useRef(null);
  const step = STEPS[at];
  const last = at === STEPS.length - 1;
  const tasks = trial ? trialTasks(trial) : [];
  const task = tasks.find((t) => !t.done);
  const well = !!trial && !task;
  const [hole, canvas, target, ...found] = useRects([step.hole || '', '.sdx-canvas', step.rings?.[0] || '', ...(trial ? task?.at || [''] : step.rings || [ring])]);
  const rings = trial ? [found.find(Boolean)] : found; // trying: point at one thing, the next to do
  const go = (i) => { if (trial) onTry(null); setRing(''); setAt(Math.max(0, Math.min(STEPS.length - 1, i))); };

  // The page behind can't be used while the guide is open, except the part being tried.
  // Runs after every render, as the page's own buttons come and go.
  useEffect(() => switchOff(trial ? TRIAL_AREA[trial.step].map((s) => document.querySelector(s)).filter(Boolean) : []));
  useEffect(() => { if (well) nextRef.current?.focus({ preventScroll: true }); }, [well]);
  useEffect(() => {
    const before = document.activeElement;
    nextRef.current?.focus({ preventScroll: true });
    return () => {
      before?.focus?.({ preventScroll: true });
    };
  }, []);
  // On phones the page is one long column: bring the step's part to the top (or the bottom bar into view)
  useLayoutEffect(() => {
    if (!isPhone()) return;
    const el = document.querySelector(step.page || step.hole || '.sdx');
    if (!el) return;
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + (step.place === 'above' ? r.bottom - window.innerHeight + 24 : r.top - 80) });
  }, [step]);
  useEffect(() => {
    const onKey = (e) => {
      if (trial) { if (e.key === 'Escape') onTry(null); return; } // keys belong to the board while trying
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && !last) go(at + 1);
      else if (e.key === 'ArrowLeft') go(at - 1);
      else if (e.key === 'Tab') { // keep focus inside the card
        const list = [...cardRef.current.querySelectorAll('button')];
        const i = list.indexOf(document.activeElement);
        e.preventDefault();
        list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length].focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const tight = !!trial && !!hole && hole.x < 280 + 2 * PAD; // no room beside the board: a small card in its corner
  const beside = trial && hole ? Math.min(CARD, Math.max(280, hole.x - 2 * PAD)) : CARD; // trying: next to the board, not on it
  const fitX = (x) => Math.max(PAD, Math.min(vw - CARD - PAD, x));
  const where = (() => {
    if (step.place === 'center' || !hole) return { left: '50%', top: '50%', translate: '-50% -50%' };
    if (isPhone()) return { left: 12, right: 12, width: 'auto', ...(step.place === 'above' ? { top: 84 } : { bottom: 12 }) };
    if (tight) return { left: Math.min(hole.x + hole.w, window.innerWidth) - 320 - PAD, bottom: Math.max(0, window.innerHeight - hole.y - hole.h) + PAD, width: 320 };
    if (trial) return { left: Math.max(PAD, hole.x - beside - PAD), top: '50%', translate: '0 -50%', width: beside };
    if (step.place === 'right') return { left: fitX(hole.x + hole.w + 20), top: Math.max(PAD, Math.min(vh - 400, hole.y + 56)) };
    if (step.place === 'board') return { left: fitX((canvas || hole).x + ((canvas || hole).w - CARD) / 2), bottom: Math.max(PAD, vh - (canvas || hole).y - (canvas || hole).h + 20) };
    if (step.place === 'above') return { left: fitX(target ? target.x + target.w - CARD : hole.x), bottom: vh - hole.y + 16 };
    return { left: fitX(target ? target.x + target.w - CARD : hole.x), top: (target || hole).y + (target || hole).h + 18 };
  })();
  const box = step.hole && hole ? { left: hole.x, top: hole.y, width: hole.w, height: hole.h } : { left: vw / 2, top: vh / 2, width: 0, height: 0 };

  return createPortal(
    <div className={`sdg ${trial ? 'is-trying' : ''} ${tight ? 'is-tight' : ''}`}>
      <div className="sdg-hole" style={box} />
      {step.demo && !trial && <Demo key={step.id} step={step.id} />}
      {rings.map((r, i) => r && <span key={trial ? 'task' : step.rings ? step.rings[i] : 'moving'} className="sdg-ring" style={{ left: r.x - 5, top: r.y - 5, width: r.w + 10, height: r.h + 10 }} />)}

      <section ref={cardRef} className={`sdg-card ${step.place === 'center' ? 'is-center' : ''}`} style={where} role="dialog" aria-modal={!trial} aria-labelledby="sdg-title" aria-describedby="sdg-text">
        <button type="button" className="sdg-x" onClick={onClose} aria-label="Close the guide"><X size={17} /></button>
        <div className="sdg-body" key={`${step.id}${trial ? '-try' : ''}`}>
          {step.place === 'center' && step.id === 'what' && <step.Art />}
          <h2 id="sdg-title">{trial ? 'Your turn' : step.title}</h2>
          <p id="sdg-text">{trial ? 'This is a practice board. Your own design is safe.' : step.text}</p>
          {trial && <Tasks tasks={tasks} step={trial.step} />}
          {step.Art && step.id !== 'what' && <step.Art onRing={setRing} />}
        </div>
        <footer>
          <span className="sdg-bar" role="img" aria-label={`Step ${at + 1} of ${STEPS.length}`}>{STEPS.map((s, i) => <i key={s.id} className={i <= at ? 'is-on' : ''} />)}</span>
          {trial ? <button type="button" className="sdg-btn" onClick={() => onTry(null)}><RotateCcw size={15} /> Watch again</button> : at === 0
            ? <button type="button" className="sdg-btn" onClick={onClose}>Skip</button>
            : <button type="button" className="sdg-btn" onClick={() => go(at - 1)} aria-label="Previous step"><ArrowLeft size={16} /></button>}
          <button ref={nextRef} type="button" className={`sdg-btn ${step.demo && !well ? '' : 'is-main'}`} onClick={() => (last ? onClose() : go(at + 1))}>
            {at === 0 ? 'Show me how' : last ? 'Start designing' : 'Next'} {!last && !(step.demo && !trial) && <ArrowRight size={16} />}
          </button>
          {step.demo && !trial && <button type="button" className="sdg-btn is-main" onClick={() => onTry(step.id)}><Hand size={16} /> Try it</button>}
        </footer>
      </section>
    </div>,
    host
  );
};

const DesignGuide = (props) => {
  const host = useGuideHost();
  return host && <Guide host={host} {...props} />;
};

export default DesignGuide;
