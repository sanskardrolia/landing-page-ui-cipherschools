import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Box, Check, FileCode2, Package, Server } from 'lucide-react';
import AiOrb from '../components/AiOrb';
import WorkspaceGames from './WorkspaceGames';
import './DashboardWorkspaceBoot.css';

/* ══════════════════════════════════════════════════════════════
   Workspace boot screen for development practice and development
   proctored tests. A real project workspace (container, packages,
   backend + preview, the issue applied) takes 1–2 minutes, so this
   shows it as one moving pipeline with honest time left, plus a
   small game to play meanwhile.
   Nothing here talks to a server yet: the steps run on timers.
   ══════════════════════════════════════════════════════════════ */

const STEPS = [
  { id: 'container', short: 'Container', label: 'Starting your container', Icon: Box, secs: 14 },
  { id: 'install', short: 'Packages', label: 'Installing packages', Icon: Package, secs: 28 },
  { id: 'serve', short: 'Server', label: 'Starting the server and preview', Icon: Server, secs: 22 },
  { id: 'issue', short: 'Your issue', label: 'Loading your issue', Icon: FileCode2, secs: 12 },
];

const TIPS = [
  'Read the failing test first.',
  'Change one thing, then run the tests.',
  'Stuck? Ask me for a hint, not the answer.',
  'Keep the preview open beside the code.',
];

// Local check only: localStorage cs_ws_fast = '1' runs the steps about 12× faster
const speed = () => { try { return localStorage.getItem('cs_ws_fast') === '1' ? 0.08 : 1; } catch { return 1; } };
const fmt = (s) => {
  const v = Math.max(0, Math.ceil(s));
  return v >= 60 ? `${Math.floor(v / 60)}m ${String(v % 60).padStart(2, '0')}s` : `${v}s`;
};

/* ── The build graphic: four stations on one line, a glow under the one at work ── */

const Pipeline = ({ at, frac }) => (
  <ol className="wsb-pipe">
    {STEPS.map(({ id, short, Icon }, i) => {
      const state = i < at ? 'done' : i === at ? 'run' : 'wait';
      return (
        <li key={id} className={`wsb-node is-${state}`}>
          {i > 0 && (
            <span className="wsb-wire" aria-hidden="true">
              <span className="wsb-wire-fill" style={{ width: i < at ? '100%' : i === at ? `${Math.round(frac * 100)}%` : '0%' }} />
              {i === at && <><i className="wsb-dot" /><i className="wsb-dot" /><i className="wsb-dot" /></>}
            </span>
          )}
          <span className="wsb-node-ic" aria-hidden="true">{state === 'done' ? <Check size={20} /> : <Icon size={20} />}</span>
          <span className="wsb-node-label">{short}</span>
        </li>
      );
    })}
  </ol>
);

/* mode: 'practice' | 'test'. onReady is called when the learner opens the workspace. */
const DashboardWorkspaceBoot = ({ mode = 'practice', title, onReady, onCancel }) => {
  const [elapsed, setElapsed] = useState(0); // seconds of build time done
  const [tip, setTip] = useState(0);
  const total = STEPS.reduce((s, x) => s + x.secs, 0);
  const done = elapsed >= total;
  const isTest = mode === 'test';

  useEffect(() => {
    if (done) return undefined;
    const k = speed();
    const t = setInterval(() => setElapsed((e) => Math.min(total, e + 0.25 / k)), 250);
    return () => clearInterval(t);
  }, [done, total]);
  useEffect(() => {
    const t = setInterval(() => setTip((i) => (i + 1) % TIPS.length), 8000);
    return () => clearInterval(t);
  }, []);

  // which step is running, and how far into it
  let acc = 0;
  let at = STEPS.length;
  let frac = 1;
  STEPS.forEach((s, i) => {
    const into = elapsed - acc;
    if (into < s.secs && at === STEPS.length) { at = i; frac = Math.max(0, into / s.secs); }
    acc += s.secs;
  });
  const pct = Math.round((elapsed / total) * 100);

  return (
    <div className="wsb" role="dialog" aria-modal="true" aria-label={isTest ? 'Preparing your test workspace' : 'Preparing your workspace'}>
      <header className="wsb-bar">
        <button type="button" className="wsb-back" onClick={onCancel}>
          <ArrowLeft size={16} /> {isTest ? 'Cancel' : 'Back'}
        </button>
        <img src="/cipherschools-logo.png" alt="" className="wsb-logo" />
        <span className="wsb-bar-title">{title}</span>
        <span className={`wsb-status ${done ? 'is-ready' : ''}`}><i /> {done ? 'Ready' : 'Connecting'}</span>
      </header>

      <main className="wsb-main">
        <section className="wsb-stage" aria-label="Workspace setup">
          <h1>{done ? 'Your workspace is ready' : 'Setting up your workspace'}</h1>
          <p className="wsb-sub">{done ? (isTest ? 'Your timer starts when you open it.' : 'Code, tests and live preview are running.') : (isTest ? 'Usually 1–2 minutes. Your timer starts after.' : 'Usually 1–2 minutes')}</p>

          <Pipeline at={at} frac={frac} />

          {done ? (
            <button type="button" className="dx-btn dx-btn-primary wsb-go" onClick={onReady} autoFocus>
              {isTest ? 'Start test · timer starts now' : 'Open workspace'} <ArrowRight size={16} />
            </button>
          ) : (
            <div className="wsb-progress">
              <div className="wsb-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Workspace setup">
                <span style={{ width: `${pct}%` }} />
              </div>
              <div className="wsb-progress-meta">
                <span key={at} className="wsb-now">{STEPS[at]?.label}…</span>
                <span>{fmt((total - elapsed) * speed())} left</span>
              </div>
            </div>
          )}
        </section>

        <section className="wsb-card" aria-label="A game to play while you wait">
          <WorkspaceGames />
        </section>

        {!done && (
          <p className="wsb-fine">
            {isTest ? "Don't refresh or leave this page: that counts as leaving the test." : 'Refreshing starts the setup again.'}
          </p>
        )}
      </main>

      <aside className="wsb-kobi" aria-live="polite">
        <AiOrb size={28} still />
        <p key={tip}>{TIPS[tip]}</p>
      </aside>
    </div>
  );
};

export default DashboardWorkspaceBoot;
