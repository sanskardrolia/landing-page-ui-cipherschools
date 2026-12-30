import { useRef } from 'react';
import { ArrowRight, Check, Circle, CircleCheck, Database, Gift, Search, Server, Users, Zap } from 'lucide-react';
import { useLoopClock } from '../components/useLoopClock';
import { useCheckout } from '../checkout/checkoutContext';
import { NEW_YEAR_OFFER, newYearOfferLeft } from '../data/offer';
import './DashboardOfferBanner.css';

/* Overview, free plan only: the New Year offer (Plus free for 2 months) with one task from each of
   three Plus practice types, as the learner sees it. Gone by itself when the offer ends
   (see data/offer.js). */

const Win = ({ task, result, done = true, children }) => (
  <div className="dxo-win" aria-hidden="true">
    <span className="dxo-win-task">{task}</span>
    <div className="dxo-win-body">{children}</div>
    <span className={`dxo-win-res ${done ? '' : 'is-open'}`}>{done ? <CircleCheck size={15} /> : <Circle size={15} />} {result}</span>
  </div>
);

/* System design: the finished design for the task, drawn at true size (1 unit = 1px on desktop) */
const NODES = [
  { label: 'Users', Icon: Users, x: 0, y: 53, w: 76 },
  { label: 'Servers', Icon: Server, x: 98, y: 53, w: 90, main: true },
  { label: 'Cache', Icon: Zap, x: 208, y: 14, w: 80 },
  { label: 'Database', Icon: Database, x: 184, y: 96, w: 104 }
];
const LINES = ['M76 70 H98', 'M188 70 H192 Q198 70 198 64 V37 Q198 31 204 31 H208', 'M143 87 V107 Q143 113 149 113 H184'];

export const SystemDesignTask = () => (
  <Win task="Design a URL shortener" result="Handles 50k requests/sec">
  <svg className="dxo-sd" viewBox="-1 0 290 140">
    {LINES.map((d) => <path key={d} d={d} />)}
    {LINES.map((d) => <path key={`p${d}`} className="is-pulse" d={d} pathLength="100" />)}
    {NODES.map(({ label, Icon, x, y, w, main }) => (
      <g key={label} className={main ? 'is-main' : undefined}>
        <rect x={x} y={y} width={w} height="34" rx="4" />
        <Icon x={x + 10} y={y + 10} size={14} />
        <text x={x + 30} y={y + 21.5}>{label}</text>
      </g>
    ))}
  </svg>
  </Win>
);

/* Feature development: a search being added to a working task app. The component is written, turns
   into the real search box, and is then used; the requirements tick off as each part works.
   With reduced motion the clock rests on the end: the feature finished. */
const T = { code: 1000, box: 2700, type: 3500, filter: 4500, mark: 5000, end: 9000 };
const CODE = '<SearchBar />';
const QUERY = 'design';
const APP_TASKS = [
  { name: 'Design login page', done: true },
  { name: 'Write unit tests', done: false },
  { name: 'Design review with team', done: false }
];
const typed = (text, clock, from, to) => text.slice(0, Math.round(text.length * Math.max(0, Math.min(1, (clock - from) / (to - from)))));

export const FeatureTask = () => {
  const ref = useRef(null);
  const clock = useLoopClock(T.end, ref);
  const box = clock >= T.box;
  const filtered = clock >= T.filter;
  const marked = clock >= T.mark;
  const met = [box, filtered, marked].filter(Boolean).length;
  const query = typed(QUERY, clock, T.type, T.filter - 200);
  return (
    <Win task="Add search to a task app" result={`${met} of 3 requirements met`} done={met === 3}>
      <div className="dxo-app" ref={ref}>
        <div className={`dxo-slot ${clock >= T.code ? 'is-open' : ''}`}>
          <div>
            {box
              ? <span className="dxo-field"><Search size={14} /><span>{query || <em>Search tasks</em>}{query && <i />}</span></span>
              : <code className="dxo-new">+ {typed(CODE, clock, T.code + 300, T.box - 400)}<i /></code>}
          </div>
        </div>
        {APP_TASKS.map(({ name, done }) => {
          const hit = name.toLowerCase().startsWith(QUERY);
          return (
            <span key={name} className={`dxo-row ${done ? 'is-done' : ''} ${filtered && !hit ? 'is-out' : ''}`}>
              <b>{done && <Check size={11} />}</b>
              <span>{marked && hit ? <><mark>{name.slice(0, QUERY.length)}</mark>{name.slice(QUERY.length)}</> : name}</span>
            </span>
          );
        })}
      </div>
    </Win>
  );
};

const DebugTask = () => (
  <Win task="Fix the broken status filter" result="3 of 3 tests passed">
  <pre className="dxo-diff">
    <code>{'  if (status) {'}</code>
    <code className="is-del">{'-   done = Boolean(status);'}</code>
    <code className="is-add">{"+   done = status === 'done';"}</code>
    <code>{'  }'}</code>
  </pre>
  </Win>
);

const TASKS = [
  { type: 'System Design', View: SystemDesignTask },
  { type: 'Feature Development', View: FeatureTask },
  { type: 'Debugging', View: DebugTask }
];

const DashboardOfferBanner = () => {
  const { openCheckout } = useCheckout();
  if (!newYearOfferLeft()) return null;
  const { planId, code, months, endsLabel } = NEW_YEAR_OFFER;
  return (
    <section className="dxo" aria-labelledby="dxo-title">
      <div className="dxo-in">
        <header className="dxo-top">
          <div>
            <span className="dxo-tag"><Gift size={14} /> New Year offer · till {endsLabel}</span>
            <h2 id="dxo-title">Upgrade to Plus for <em>FREE</em> for {months} months</h2>
          </div>
          <div className="dxo-act">
            <span className="dxo-chip">Code <b>{code}</b></span>
            <button type="button" className="dxo-btn" onClick={() => openCheckout(planId, { code })}>Claim offer <ArrowRight size={16} /></button>
          </div>
        </header>

        <ul className="dxo-tasks" aria-label="Practice included in Plus">
          {TASKS.map(({ type, View }) => (
            <li key={type}>
              <h3>{type}</h3>
              <View />
            </li>
          ))}
        </ul>
        <p className="dxo-more">Also in Plus: DSA Advanced, DevOps &amp; Cloud, Generative AI and more</p>
      </div>
    </section>
  );
};

export default DashboardOfferBanner;
