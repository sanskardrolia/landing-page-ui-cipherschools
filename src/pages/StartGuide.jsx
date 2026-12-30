import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, MousePointer2, X } from 'lucide-react';
import Freddy from '../components/Freddy';
import { calm, isPhone, switchOff, useFrames, useGuideHost, useRects } from '../utils/guideParts';
import './DesignGuide.css';
import './StartGuide.css';

/* ──────────────────────────────────────────────────────────────
   Kobi's tour of "Where to start" (/dashboard/start). He says hello, then
   walks down the page: each part lights up while he introduces it, looks at
   it, and a cursor shows how it's used. Nothing on the page is changed.
   Opens once by itself (cs_start_guide_seen) and again from "Guide me".
   Shares its look (sdg-*) and helpers with the System Design guide.
   ────────────────────────────────────────────────────────────── */

/* hole: the part left bright. tour: what the cursor visits, in order. mood: Kobi's face. */
const part = (id) => `[data-step="${id}"] > section`;
const daysTour = (id) => [`${part(id)} .dxs-days [aria-pressed="true"]`, `${part(id)} .dxs-row`, `${part(id)} .dxs-row-go`];
const kickTour = (id, locked) => (locked ? [`${part(id)} .dxs-locked button`] : [1, 2, 3, 4].map((n) => `${part(id)} .dxs-tasks li:nth-child(${n}) a`));

const stepsFor = ({ steps, current }, folds) => {
  const locked = (id) => steps.find((s) => s.id === id).locked;
  const next = current?.next;
  return [
    { id: 'hello', mood: 'happy', move: 'bounce', title: 'Hi, I’m Kobi!', text: 'Not sure where to start? I’ll walk you through this page. It takes a minute.' },
    { id: 'programming', mood: 'coding', title: 'First, 10 days of Programming', text: 'Two short questions a day. Pick a day, then press Solve.', hole: part('programming'), tour: daysTour('programming') },
    { id: 'dsa', mood: 'listening', title: 'Then, one DSA question a day', text: 'Thirty questions, picked for you. Start with arrays and work up to graphs.', hole: part('dsa'), tour: daysTour('dsa') },
    { id: 'streak', mood: 'excited', title: 'Then, the Problem of the Day', text: 'Take one new problem a day, starting today. Watch your days fill up.', hole: part('streak'), week: true },
    { id: 'development', mood: 'proud', title: 'Now build something real', hole: part('development'), tour: kickTour('development', locked('development')),
      text: locked('development') ? 'Watch, fix a bug, build a feature. This one is part of Plus, so it can wait.' : 'Watch two lectures, fix a real bug, then build your first feature.' },
    { id: 'design', mood: 'curious', title: 'Think beyond Development', hole: part('design'), tour: kickTour('design', locked('design')),
      text: locked('design') ? 'This is System Design, where you plan whole systems on a board. It comes with Plus too.' : 'This is System Design. Learn how big apps stay fast, then design two yourself.' },
    ...(folds ? [{ id: 'fold', mood: 'playful', move: 'bounce', title: 'Too much? One step at a time', text: 'I’ll put the rest away for now. Finish a step and the next one opens.', hole: '.dxs-steps' }] : []),
    { id: 'progress', mood: 'approving', title: 'I’ll keep count', text: folds ? 'What you solve is ticked off by itself. Curious? Show all steps opens everything.' : 'Whatever you solve is ticked off by itself. Need me again? Switch on Guide me.', hole: '.dxs-head', tour: ['.dxs-total', '.dxs-switches button:first-child', ...(folds ? ['.dxs-switches button:last-child'] : [])] },
    ...(next ? [{ id: 'go', mood: 'celebrate', move: 'spin', title: 'You start here', text: `Your next one is ${next.title}. Shall we?`, hole: part(current.id), to: next.to, tour: ['.dxs-here'] }] : [])
  ];
};

/* The cursor taps each stop in turn, with a ring round it */
const Tour = ({ stops, floor }) => {
  const at = useFrames(stops.map(() => 1500));
  const r = useRects([stops[at]])[0];
  if (!r || r.y + r.h > floor) return null; // under Kobi's bubble (small screens)
  return (
    <>
      <span className="sdg-ring" style={{ left: r.x - 5, top: r.y - 5, width: r.w + 10, height: r.h + 10 }} />
      <span className="sdg-cursor kbg-cursor" style={{ left: r.x + Math.min(r.w * 0.6, 260), top: r.y + r.h * 0.6 }}><i key={at}><MousePointer2 size={22} /></i></span>
    </>
  );
};

/* The week fills up, a day at a time */
const DAYS = [1, 2, 3, 4, 5, 6, 7].map((n) => `.dxs-week li:nth-child(${n}) span`);
const Week = ({ floor }) => {
  const at = useFrames([700, 350, 350, 350, 350, 350, 350, 1800]);
  const rects = useRects(DAYS);
  return rects.map((r, i) => r && i < at && r.y + r.h < floor && (
    <span key={DAYS[i]} className="kbg-day" style={{ left: r.x, top: r.y, width: r.w, height: r.h }}><Check size={14} /></span>
  ));
};

/* Kobi's words appear as he says them; the full line is always there for screen readers */
const Says = ({ text }) => {
  const [n, setN] = useState(() => (calm() ? text.length : 0));
  useEffect(() => {
    if (n >= text.length) return undefined;
    const t = setTimeout(() => setN(n + 1), 16);
    return () => clearTimeout(t);
  }, [n, text]);
  return <p id="kbg-text">{text.slice(0, n)}<span className="kbg-unsaid">{text.slice(n)}</span></p>;
};

const GAP = 16;
const BAR = 72; // height of the dashboard's top bar
const Guide = ({ host, plan, folds, onFold, onClose }) => {
  const navigate = useNavigate();
  const [steps] = useState(() => stepsFor(plan, folds));
  const [at, setAt] = useState(0);
  const rootRef = useRef(null);
  const talkRef = useRef(null);
  const nextRef = useRef(null);
  const kobi = useRef(null);
  const step = steps[at];
  const last = at === steps.length - 1;
  const [hole, talk] = useRects([step.hole || '', '.kbg-talk']);
  const go = (i) => setAt(Math.max(0, Math.min(steps.length - 1, i)));
  const finish = () => { onClose(); if (step.to) navigate(step.to); };

  useEffect(() => switchOff([])); // after every render, as the page's own parts come and go
  useEffect(() => {
    const before = document.activeElement;
    nextRef.current?.focus({ preventScroll: true });
    // the page only moves with the tour
    const el = rootRef.current;
    const hold = (e) => { e.stopPropagation(); if (!e.target.closest('.kbg-bubble')) e.preventDefault(); };
    el.addEventListener('wheel', hold, { passive: false });
    return () => { el.removeEventListener('wheel', hold); before?.focus?.({ preventScroll: true }); };
  }, []);
  // Bring the part to the top, under the top bar, and give Kobi a small move
  useLayoutEffect(() => {
    const show = (selector) => {
      const r = selector && document.querySelector(selector)?.getBoundingClientRect();
      // not enough room for both (phones): let the part's heading go under the top bar, so Kobi doesn't cover its questions
      const room = window.innerHeight - talkRef.current.offsetHeight - 2 * GAP;
      const top = r ? r.top + window.scrollY - Math.min(isPhone() ? 76 : 92, room - r.height) : 0;
      window.scrollTo({ top: Math.max(0, top), behavior: calm() ? 'auto' : 'smooth' });
    };
    const timers = [setTimeout(() => kobi.current?.poke(step.move || 'nod'), 450)];
    if (step.id === 'fold') { // back up to the first step, watch the rest fold away, then fit what's left on screen
      show(part('programming'));
      timers.push(setTimeout(() => onFold(true), 900), setTimeout(() => show(step.hole), 1750));
    } else {
      onFold(folds && at > steps.findIndex((s) => s.id === 'fold'));
      show(step.hole);
    }
    return () => timers.forEach(clearTimeout);
  }, [step, steps, at, folds, onFold]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && !last) go(at + 1);
      else if (e.key === 'ArrowLeft') go(at - 1);
      else if (e.key === 'Tab') { // keep focus inside the bubble
        const list = [...talkRef.current.querySelectorAll('.kbg-bubble button')];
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
  const hello = !step.hole || !hole;
  const size = { w: talk?.w || Math.min(560, vw - 24), h: talk?.h || 210 };
  const pad = isPhone() ? 6 : 16;
  const lift = step.id === 'progress' ? 14 : 0; // the page header has no space of its own round it
  const top = hello ? 0 : Math.max(BAR, hole.y - lift);
  const box = hello ? { left: vw / 2, top: vh / 2, width: 0, height: 0 } : { left: hole.x - pad, top, width: hole.w + pad * 2, height: Math.max(0, hole.y + hole.h + lift - top) };
  // He stands under the part he's introducing; on a small screen, at the bottom of the window
  const where = hello
    ? { left: (vw - size.w) / 2, top: Math.max(12, (vh - size.h) / 2) }
    : { left: isPhone() ? (vw - size.w) / 2 : Math.min(hole.x + 24, vw - size.w - GAP), top: Math.max(12, Math.min(vh - size.h - GAP, hole.y + hole.h + lift + GAP)) };
  const floor = hello ? 0 : where.top + (isPhone() ? 0 : 8);

  return createPortal(
    <div className="sdg kbg" ref={rootRef}>
      <div className="sdg-hole" style={box} />
      {!hello && step.tour && <Tour key={step.id} stops={step.tour} floor={floor} />}
      {!hello && step.week && <Week floor={floor} />}

      <section ref={talkRef} className={`kbg-talk ${step.hole ? '' : 'is-hello'}`} style={where} role="dialog" aria-modal="true" aria-labelledby="kbg-title" aria-describedby="kbg-text">
        <div className="kbg-kobi"><Freddy ref={kobi} size="100%" state={step.mood} lookAt={hello ? null : [0.35, 0.55]} ariaLabel="Kobi" /></div>
        <div className="kbg-bubble">
          <button type="button" className="sdg-x" onClick={onClose} aria-label="Close the tour"><X size={17} /></button>
          <div className="sdg-body" key={step.id}>
            <h2 id="kbg-title">{step.title}</h2>
            <Says text={step.text} />
          </div>
          <footer>
            <span className="sdg-bar" role="img" aria-label={`Step ${at + 1} of ${steps.length}`}>{steps.map((s, i) => <i key={s.id} className={i <= at ? 'is-on' : ''} />)}</span>
            {at === 0
              ? <button type="button" className="sdg-btn" onClick={onClose}>Skip</button>
              : <button type="button" className="sdg-btn" onClick={() => go(at - 1)} aria-label="Previous"><ArrowLeft size={16} /></button>}
            <button ref={nextRef} type="button" className="sdg-btn is-main" onClick={() => (last ? finish() : go(at + 1))}>
              {at === 0 ? 'Show me around' : last ? (step.to ? 'Let’s start' : 'Done') : 'Next'} <ArrowRight size={16} />
            </button>
          </footer>
        </div>
      </section>
    </div>,
    host
  );
};

const StartGuide = (props) => {
  const host = useGuideHost();
  return host && <Guide host={host} {...props} />;
};

export default StartGuide;
