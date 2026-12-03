import { useEffect, useRef, useState } from 'react';
import { Check, ClipboardCheck, Code2, FileText, Mic, PlayCircle, Tv } from 'lucide-react';
import './WhyCipher.css';

/* ══════════════════════════════════════════════════════════════
   The problem we solve and how, as a 2×2 bento in the hero, right above
   the HeroFlow diagram (snapshot | text, then text | snapshot):
   1. scattered prep      → one path
   2. watching ≠ knowing  → every lecture ends in practice, a test, a mock
   Each snapshot animates once its row scrolls into view.
   ══════════════════════════════════════════════════════════════ */

/* 1 · ten tabs collapse into one plan */
const MESSY_TABS = [
  { Icon: Tv, label: 'Arrays in 1 shot' },
  { Icon: Code2, label: 'Two Sum · practice site' },
  { Icon: FileText, label: 'dsa_notes_final(2).pdf' },
  { Icon: FileText, label: 'Placement sheet' },
  { Icon: Mic, label: 'mock interview?' }
];
const PLAN = [
  ['Learn', 'Arrays · 4 lectures left', 75],
  ['Practice', '34 of 40 questions', 85],
  ['Test', 'Checkpoint 2 of 4', 50],
  ['A.I. mock interview', 'Next week', 0]
];
const OnePlan = () => (
  <div className="wc-card wc-plan">
    <div className="wc-tabs" aria-hidden="true">
      {MESSY_TABS.map(({ Icon, label }, i) => (
        <span key={label} className="wc-tab is-messy" style={{ '--i': i }}><Icon size={12} /> {label}</span>
      ))}
      <span className="wc-tab is-one"><img src="/cipherschools-logo.png" alt="" /> CipherSchools · Your plan</span>
    </div>
    <div className="wc-plan-body">
      <p className="wc-kicker">Week 6 of 24</p>
      <h3>Your plan</h3>
      <ul>
        {PLAN.map(([t, s, p], i) => (
          <li key={t} style={{ '--i': i }}>
            <span className="wc-plan-n">{String(i + 1).padStart(2, '0')}</span>
            <span className="wc-plan-t"><b>{t}</b><small>{s}</small></span>
            <i className="wc-plan-bar"><b style={{ '--wc-w': `${p}%` }} /></i>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

/* 2 · one topic, start to finish */
const TOPIC = [
  { Icon: PlayCircle, t: 'Watch the lecture', s: 'Two Pointers · 12 min' },
  { Icon: Code2, t: 'Solve the questions', s: '4 of 4 solved' },
  { Icon: ClipboardCheck, t: 'Take the test', s: 'Scored 8 / 10' },
  { Icon: Mic, t: 'A.I. mock interview', s: 'On the same topic' }
];
const LearnProve = () => (
  <div className="wc-card wc-topic">
    <p className="wc-kicker">Unit 3 · Arrays</p>
    <h3>Two Pointers</h3>
    <ol>
      {TOPIC.map(({ Icon, t, s }, i) => (
        <li key={t} style={{ '--i': i }} className={i === TOPIC.length - 1 ? 'is-next' : ''}>
          <span className="wc-topic-mark"><Check size={13} strokeWidth={3} className="wc-tick" /><Icon size={14} className="wc-ic" /></span>
          <span className="wc-topic-t"><b>{t}</b><small>{s}</small></span>
          {i === TOPIC.length - 1 && <em>Up next</em>}
        </li>
      ))}
    </ol>
    <p className="wc-accepted"><Check size={13} strokeWidth={3} /> pairSum(nums, target) · Accepted · 1 ms</p>
  </div>
);

const ROWS = [
  {
    label: 'All in one place',
    title: <>Ten tabs become <span>one plan.</span></>,
    text: 'Lectures on one site, questions on another, notes in a PDF and nobody to interview you. CipherSchools puts all of it in one path, in the order interviews ask for it.',
    Visual: OnePlan,
    flip: true // snapshot on the left
  },
  {
    label: 'Learn by doing',
    title: <>Watch it. <span>Then prove it.</span></>,
    text: 'Watching is not knowing. Every lecture is followed by questions, a test and an A.I. mock interview on the same topic, so it sticks before you move on.',
    Visual: LearnProve // snapshot on the right
  }
];

const Row = ({ row, flip }) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { Visual } = row;
  return (
    <div ref={ref} className={`wc-row ${flip ? 'is-flip' : ''} ${inView ? 'is-in' : ''}`}>
      <div className="wc-copy">
        <p className="wc-label">{row.label}</p>
        <h2>{row.title}</h2>
        <p className="wc-text">{row.text}</p>
      </div>
      <div className="wc-visual" aria-hidden="true"><Visual /></div>
    </div>
  );
};

/* Both rows sit in the hero, right above the HeroFlow diagram they lead into */
const WhyCipher = () => (
  <div className="wc wc-hero" id="why-cipherschools">
    {ROWS.map((row) => <Row key={row.label} row={row} flip={row.flip} />)}
  </div>
);

export default WhyCipher;
