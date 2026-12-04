import { useEffect, useRef, useState } from 'react';
import { Code2, FileText, Mic, Tv } from 'lucide-react';
import './WhyCipher.css';

/* ══════════════════════════════════════════════════════════════
   The problem we solve and how, in the hero right above the HeroFlow
   diagram: scattered prep → one path (snapshot | text). The snapshot
   animates once the row scrolls into view.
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

const ROWS = [
  {
    label: 'All in one place',
    title: <>Ten tabs become <span>one plan.</span></>,
    text: 'Lectures on one site, questions on another, notes in a PDF and nobody to interview you. CipherSchools puts all of it in one path, in the order interviews ask for it.',
    Visual: OnePlan,
    flip: true // snapshot on the left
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

/* Sits in the hero, right above the HeroFlow diagram it leads into */
const WhyCipher = () => (
  <div className="wc wc-hero" id="why-cipherschools">
    {ROWS.map((row) => <Row key={row.label} row={row} flip={row.flip} />)}
  </div>
);

export default WhyCipher;
