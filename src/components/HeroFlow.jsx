import { BookOpen, ClipboardCheck, Code2, Layers, Mic, Network } from 'lucide-react';
import './HeroFlow.css';

/* ══════════════════════════════════════════════════════════════
   Home hero diagram, open layout (no card boxes):
   offerings on the left → soft curves into the CipherSchools hub
   → a cropped, faded peek of the learner's plan (Learn, Practice,
   Test, Interview), dashboard-like without showing the dashboard. One accent colour, light lines,
   a "comet" of orange travelling each curve. Drawn on a fixed
   1200×520 board so lines and text always meet; stacks on phones.
   ══════════════════════════════════════════════════════════════ */

const OFFERINGS = [
  { Icon: Code2, name: 'DSA', stat: '1,200+', unit: 'problems' },
  { Icon: Layers, name: 'Development', stat: '2', unit: 'full-stack tracks' },
  { Icon: Network, name: 'System Design', stat: 'HLD', unit: '+ LLD' },
  { Icon: Mic, name: 'A.I. Interviews', stat: 'Voice', unit: 'rounds + feedback' },
  { Icon: ClipboardCheck, name: 'Proctored Tests', stat: '100+', unit: 'company sets' }
];

/* the right side: a peek of the learner's plan, dashboard-like but cropped and faded (not the full dashboard) */
// right side says only what's personal (progress, what's next); the left already names each offering
const PATH = [
  { Icon: BookOpen, title: 'Learn', line: 'Arrays · 4 lectures left', value: '75%', p: 75 },
  { Icon: Code2, title: 'Practice', line: '6 left this week', value: '34/40', p: 85 },
  { Icon: ClipboardCheck, title: 'Test', line: 'Checkpoint 3 of 4', value: '82%', p: 62 },
  { Icon: Mic, title: 'A.I. Mock interview', value: 'Next', p: 30 }
];

const W = 1200;
const H = 520;
const LIST_W = 372;
const ROW = 96;
const rowY = (i) => 68 + i * ROW;
const HUB = { x: 572, y: 260, r: 50 };
const NODE_X = 700; // left edge of the plan card
const nodeY = (i) => 168 + i * 92; // centre of each plan row

const IN = OFFERINGS.map((_, i) => {
  const y = rowY(i);
  return `M ${LIST_W} ${y} C ${LIST_W + 110} ${y}, ${HUB.x - HUB.r - 90} ${HUB.y}, ${HUB.x - HUB.r} ${HUB.y}`;
});
const OUT = PATH.map((_, i) => {
  const y = nodeY(i);
  return `M ${HUB.x + HUB.r} ${HUB.y} C ${HUB.x + HUB.r + 80} ${HUB.y}, ${NODE_X - 60} ${y}, ${NODE_X} ${y}`;
});
const pct = (v, of) => `${(v / of) * 100}%`;

const HeroFlow = () => (
  <div className="hf" aria-label="Everything CipherSchools offers, in one path to interview-ready">
    <div className="hf-board">
      {/* soft wash behind the path */}
      <span className="hf-wash" aria-hidden="true" />

      <svg className="hf-lines" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="hfFade" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#F3912E" stopOpacity="0" />
            <stop offset="100%" stopColor="#F3912E" stopOpacity="1" />
          </linearGradient>
        </defs>
        {[...IN, ...OUT].map((d) => <path key={d} d={d} className="hf-line" vectorEffect="non-scaling-stroke" />)}
        {/* a short orange "comet" runs along each curve */}
        {IN.map((d, i) => <path key={`ci${i}`} d={d} pathLength="100" className="hf-comet" style={{ '--d': `${i * 0.35}s` }} vectorEffect="non-scaling-stroke" />)}
        {OUT.map((d, i) => <path key={`co${i}`} d={d} pathLength="100" className="hf-comet" style={{ '--d': `${1.1 + i * 0.35}s` }} vectorEffect="non-scaling-stroke" />)}
      </svg>

      {/* left: offerings, as an open list */}
      <ul className="hf-list">
        {OFFERINGS.map(({ Icon, name, stat, unit }, i) => (
          <li key={name} className="hf-row" style={{ top: pct(rowY(i) - 30, H), height: pct(60, H), width: pct(LIST_W, W), '--n': i }}>
            <span className="hf-ico"><Icon size={18} strokeWidth={1.8} /></span>
            <b className="hf-name">{name}</b>
            <span className="hf-stat"><strong>{stat}</strong> {unit}</span>
          </li>
        ))}
      </ul>

      {/* centre: the hub */}
      <div className="hf-hub" style={{ left: pct(HUB.x - HUB.r, W), top: pct(HUB.y - HUB.r, H), width: pct(HUB.r * 2, W) }}>
        <span className="hf-hub-glow" aria-hidden="true" />
        <span className="hf-hub-flow" aria-hidden="true" />
        <span className="hf-hub-flow is-out" aria-hidden="true" />
        <img src="/cipherschools-logo.png" alt="CipherSchools" />
      </div>

      {/* right: a peek of the plan, dashboard-like, cropped and faded on the right */}
      <section className="hf-dash" style={{ left: pct(NODE_X, W) }} aria-label="Your plan">
        <header className="hf-dash-top">
          <span className="hf-dash-dots" aria-hidden="true"><i /><i /><i /></span>
          <b>Your plan</b>
          <span className="hf-dash-week">Week 6</span>
          <span className="hf-dash-ready"><span className="hf-ring" style={{ '--p': 72 }} aria-hidden="true" /> 72% interview-ready</span>
        </header>
      </section>
      <ol className="hf-plan">
        {PATH.map(({ Icon, title, line, value, p }, i) => (
          <li key={title} className="hf-prow" style={{ top: pct(nodeY(i) - 34, H), left: pct(NODE_X, W), height: pct(68, H), '--n': i }}>
            <span className="hf-pico"><Icon size={16} /></span>
            <span className="hf-ptxt"><b>{title}</b>{line && <small>{line}</small>}</span>
            <span className="hf-pbar" aria-hidden="true"><i style={{ width: `${p}%` }} /></span>
            <span className="hf-pval">{value}</span>
          </li>
        ))}
      </ol>
    </div>
  </div>
);

export default HeroFlow;
