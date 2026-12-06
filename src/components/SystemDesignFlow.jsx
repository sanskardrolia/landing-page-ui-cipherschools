import { useRef, useSyncExternalStore } from 'react';
import { Check, Database, Gauge, Globe, Layers, Loader2, Monitor, Network, Send, Server, X, Zap } from 'lucide-react';
import { useLoopClock } from './useLoopClock';
import AiOrb from './AiOrb';

/* ══════════════════════════════════════════════════════════════
   Home, under the coding mock-up: system design practice. Read the
   problem, drag components onto the canvas, run a load test (it fails:
   one server, no cache), ask Freddy A.I., add a load balancer, more
   servers and a cache, re-run, submit. One clock drives it all.
   ══════════════════════════════════════════════════════════════ */

/* canvas, in SVG units: component palette on the left, the design on the right */
const VB_W = 620;
const VB_H = 320;
const PAL_W = 116;
const W = 104; // node size
const H = 38;

const PALETTE = [
  { kind: 'client', label: 'Client', Icon: Monitor },
  { kind: 'lb', label: 'Load Balancer', Icon: Network },
  { kind: 'app', label: 'App Server', Icon: Server },
  { kind: 'cache', label: 'Cache', Icon: Zap },
  { kind: 'db', label: 'Database', Icon: Database },
  { kind: 'queue', label: 'Queue', Icon: Layers },
  { kind: 'cdn', label: 'CDN', Icon: Globe }
];
const KIND = Object.fromEntries(PALETTE.map((p, i) => [p.kind, { ...p, i }]));
const palY = (i) => 44 + i * 37; // top of a palette slot (30 tall)

/* timeline (ms) */
const T = {
  read: 0, build: 4400, run: 9400, fail: 11800, ask: 12800, reply: 13600, fix: 17000, rerun: 22000, pass: 24000, submit: 25000, done: 25600, end: 29000
};
const DRAG = 900;

/* every component, where it lands, and when its drag starts */
const NODES = [
  { id: 'client', kind: 'client', x: 180, y: 160, at: 4600 },
  { id: 'app0', kind: 'app', x: 424, y: 160, at: 5900 },
  { id: 'db', kind: 'db', x: 562, y: 224, at: 7200 },
  // after Freddy's hint
  { id: 'lb', kind: 'lb', x: 300, y: 160, at: 17400 },
  { id: 'app1', kind: 'app', x: 424, y: 72, at: 18500 },
  { id: 'app2', kind: 'app', x: 424, y: 248, at: 19500 },
  { id: 'cache', kind: 'cache', x: 562, y: 96, at: 20600 }
];
const NODE = Object.fromEntries(NODES.map((n) => [n.id, n]));
const APPS = ['app0', 'app1', 'app2'];

const STATEMENT = 'Design a service that turns long links into short ones and sends visitors to the original link.';
const BLOCKS = [
  { title: 'Requirements', items: ['Create a short link', 'Redirect in one hop', 'Links never expire'] },
  { title: 'Scale', items: ['10M daily users', '100 reads for every write', 'Peak 50k redirects / sec'] }
];
const CHECKS = ['Serves 50k req/s', 'p99 under 200 ms', 'No single point of failure'];
const READ_ITEMS = 2 + BLOCKS.length; // statement + blocks + checks

const ASK = 'The load test failed at 50k req/s. What is breaking?';
const REPLY = 'Every request goes to one app server, and every redirect reads the database. How could you spread the traffic, and keep popular links away from the database?';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/* the edge between two nodes: side to side, or top to bottom when stacked */
const edgePath = (a, b) => {
  if (Math.abs(a.x - b.x) < W) return `M${a.x} ${a.y + H / 2} L${b.x} ${b.y - H / 2 - 4}`;
  const x1 = a.x + W / 2;
  const x2 = b.x - W / 2 - 4;
  const mx = (x1 + x2) / 2;
  return `M${x1} ${a.y} C${mx} ${a.y} ${mx} ${b.y} ${x2} ${b.y}`;
};

/* phones crop the palette off so the design stays readable */
const NARROW = '(max-width: 640px)';
const subscribeNarrow = (cb) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
const useNarrow = () => useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);

const Box = ({ kind, x, y, sub, className = '' }) => {
  const { Icon, label } = KIND[kind];
  return (
    <g className={`sd-node ${className}`}>
      <rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx="4" />
      <Icon className="sd-ic" x={x - W / 2 + 9} y={y - 8} size={16} />
      <text className="sd-l" x={x - W / 2 + 32} y={y - 2}>{label}</text>
      {sub && <text className="sd-s" x={x - W / 2 + 32} y={y + 10}>{sub}</text>}
    </g>
  );
};

const SystemDesignFlow = () => {
  const ref = useRef(null);
  const clock = useLoopClock(T.end, ref);
  const narrow = useNarrow();

  const placed = (id) => clock >= NODE[id].at + DRAG;
  const dragging = NODES.find((n) => clock >= n.at && clock < n.at + DRAG);

  // load test
  const running1 = clock >= T.run && clock < T.fail;
  const failed = clock >= T.fail && clock < T.rerun;
  const running2 = clock >= T.rerun && clock < T.pass;
  const passed = clock >= T.pass;
  const running = running1 || running2;
  const showResult = failed || passed;
  const submitting = clock >= T.submit && clock < T.done;
  const accepted = clock >= T.done;
  const r1 = clamp01((clock - T.run) / (T.fail - T.run));
  const r2 = clamp01((clock - T.rerun) / (T.pass - T.rerun));
  const hot = clock >= T.run + 1300 && clock < T.fix; // the lone server and the database buckle

  let stats = null;
  if (clock >= T.rerun) stats = { rps: 50 * r2, p99: 40 + 46 * r2, err: 0 };
  else if (clock >= T.run) stats = { rps: Math.min(31, 50 * r1), p99: 40 + 2360 * r1 * r1, err: 14 * r1 * r1 };
  const fmtMs = (ms) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`);
  const tone = failed ? 'is-fail' : passed ? 'is-pass' : '';

  // Freddy A.I.
  const aiOpen = clock >= T.ask && clock < T.fix;
  const asked = clock >= T.ask + 300;
  const reply = REPLY.slice(0, Math.round(clamp01((clock - T.reply) / (T.fix - T.reply - 400)) * REPLY.length));

  const readLine = clock < T.build ? Math.min(READ_ITEMS - 1, Math.floor((clock / (T.build - 300)) * READ_ITEMS)) : -1;
  const focus = clock < T.build ? 'problem' : aiOpen ? 'ai' : 'canvas';

  // node captions
  const cpu = running1 || (failed && clock < T.fix) ? Math.round(30 + 70 * r1) : running2 || passed ? Math.round(30 + 8 * r2) : null;
  const sub = {
    client: running ? '50k req/s' : 'Users',
    lb: 'Round robin',
    app: cpu ? `CPU ${cpu}%` : '1 instance',
    cache: running2 || passed ? 'Hit rate 94%' : 'Redis',
    db: hot ? 'Overloaded' : running2 || passed ? 'Reads 3k/s' : 'Postgres'
  };

  // edges follow what is on the canvas
  const apps = APPS.filter(placed);
  const edges = [];
  if (placed('lb')) {
    edges.push(['client', 'lb']);
    apps.forEach((a) => edges.push(['lb', a]));
  } else if (placed('app0')) edges.push(['client', 'app0']);
  const store = placed('cache') ? 'cache' : 'db';
  if (placed(store)) apps.forEach((a) => edges.push([a, store]));
  if (placed('cache') && placed('db')) edges.push(['cache', 'db']);

  // drag: from the palette slot to the drop point
  let ghost = null;
  if (dragging) {
    const t = ease(clamp01((clock - dragging.at) / DRAG));
    const from = { x: 8 + 50, y: palY(KIND[dragging.kind].i) + 15 };
    ghost = { kind: dragging.kind, x: from.x + (dragging.x - from.x) * t, y: from.y + (dragging.y - from.y) * t };
  }

  return (
    <div ref={ref} className={`pf-window sd-window ${aiOpen ? 'is-ai' : ''}`} data-focus={focus} aria-hidden="true">
      <div className="pf-bar">
        <span className="pf-crumbs">Practice <i>/</i> System Design <i>/</i> <b>URL Shortener</b></span>
        <span className={`pf-btn ${running ? 'is-press' : ''}`}>{running ? <Loader2 size={13} className="pf-spin" /> : <Gauge size={13} />} Run load test</span>
        <span className={`pf-btn is-submit ${submitting ? 'is-press' : ''}`}>{submitting ? <Loader2 size={13} className="pf-spin" /> : null} Submit</span>
      </div>

      <div className="sd-body">
        {/* problem */}
        <div className="pf-problem">
          <div className="pf-tabs"><span className="is-on">Problem</span><span>Submissions</span></div>
          <div className="pf-problem-view">
            <div className="pf-problem-in">
              <div className="pf-title"><b>URL Shortener</b><span className="pf-easy sd-medium">Medium</span></div>
              <div className="pf-tags"><span>Amazon</span><span>Uber</span></div>
              <p className={`pf-line ${readLine === 0 ? 'is-read' : ''}`}>{STATEMENT}</p>
              {BLOCKS.map((b, i) => (
                <div key={b.title} className={`pf-block ${readLine === i + 1 ? 'is-read' : ''}`}>
                  <b>{b.title}</b>
                  <ul>{b.items.map((it) => <li key={it}>{it}</li>)}</ul>
                </div>
              ))}
              <div className={`pf-block ${readLine === READ_ITEMS - 1 ? 'is-read' : ''}`}>
                <b>Checks</b>
                <ul>
                  {CHECKS.map((c, i) => (
                    <li key={c} className={i === 2 && clock >= T.reply && clock < T.rerun ? 'sd-key' : ''}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* canvas + load test */}
        <div className="sd-canvas">
          <div className="sd-board">
            <svg viewBox={narrow ? `${PAL_W} 0 ${VB_W - PAL_W} ${VB_H}` : `0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                <marker id="sd-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0 L8 4 L0 8 z" className="sd-arrow" />
                </marker>
              </defs>

              {/* palette */}
              <rect className="sd-pal-bg" x="0" y="0" width={PAL_W} height={VB_H} />
              <line className="sd-pal-line" x1={PAL_W} y1="0" x2={PAL_W} y2={VB_H} />
              <text className="sd-pal-title" x="12" y="28">Components</text>
              {PALETTE.map(({ kind, label, Icon }, i) => (
                <g key={kind} className={`sd-pal ${dragging?.kind === kind ? 'is-pick' : ''}`}>
                  <rect x="8" y={palY(i)} width="100" height="30" rx="4" />
                  <Icon className="sd-ic" x="15" y={palY(i) + 8} size={14} />
                  <text x="35" y={palY(i) + 19}>{label}</text>
                </g>
              ))}

              {/* wires, with traffic while a test runs */}
              {edges.map(([a, b]) => {
                const d = edgePath(NODE[a], NODE[b]);
                const state = hot && (a === 'app0' || b === 'app0') ? 'is-hot' : running2 || passed ? 'is-ok' : '';
                return (
                  <g key={`${a}-${b}`}>
                    <path className={`sd-edge ${state}`} d={d} pathLength="1" markerEnd="url(#sd-arrow)" />
                    {running && [0, 1, 2].map((k) => (
                      <circle key={k} r="2.6" className={`sd-dot ${hot ? 'is-hot' : ''}`}>
                        <animateMotion dur={running1 && r1 > 0.5 ? '1.8s' : '0.9s'} begin={`${k * 0.3}s`} repeatCount="indefinite" path={d} />
                      </circle>
                    ))}
                  </g>
                );
              })}

              {/* placed components */}
              {NODES.filter((n) => placed(n.id)).map((n) => {
                const isHot = hot && (n.id === 'app0' || n.id === 'db');
                const ok = running2 || passed;
                return <Box key={n.id} kind={n.kind} x={n.x} y={n.y} sub={sub[n.kind]} className={`is-new ${isHot ? 'is-hot' : ok ? 'is-ok' : ''}`} />;
              })}

              {/* the one being dragged, and the cursor */}
              {ghost && <Box kind={ghost.kind} x={ghost.x} y={ghost.y} className="sd-ghost" />}
              {ghost && (
                <path className="sd-cursor" transform={`translate(${ghost.x + 8} ${ghost.y + 4})`} d="M0 0 L0 14 L3.6 10.6 L6.2 16.4 L8.6 15.3 L6 9.6 L11 9.6 Z" />
              )}
            </svg>
          </div>

          <div className="pf-console sd-test">
            <div className="pf-console-head">
              <span className="is-on">Load test</span>
              <span>Logs</span>
              {showResult && <em className={passed ? 'is-pass' : 'is-fail'}>{passed ? 'All checks passed' : '0 of 3 checks passed'}</em>}
            </div>
            <div className="sd-stats">
              <span><small>Throughput</small><b className={tone}>{stats ? `${Math.round(stats.rps)}k req/s` : '—'}</b></span>
              <span><small>p99 latency</small><b className={tone}>{stats ? fmtMs(stats.p99) : '—'}</b></span>
              <span><small>Errors</small><b className={tone}>{stats ? `${Math.round(stats.err)}%` : '—'}</b></span>
            </div>
            <div className="pf-cases">
              {CHECKS.map((c) => (
                <span key={c} className={`pf-case ${showResult ? (passed ? 'is-pass' : 'is-fail') : ''}`}>
                  {showResult && (passed ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />)}
                  {c}
                </span>
              ))}
            </div>
          </div>

          {!aiOpen && !accepted && <span className={`pf-ask ${failed ? 'is-nudge' : ''}`}><AiOrb size={15} still /> Ask Freddy A.I.</span>}

          {accepted && (
            <div className="pf-accepted">
              <span className="pf-accepted-icon"><Check size={18} strokeWidth={3} /></span>
              <div><b>Design accepted</b><small>3/3 checks · 50k req/s at 86 ms · +20 CipherCoins</small></div>
            </div>
          )}
        </div>

        {/* Freddy A.I. */}
        <div className="pf-ai">
          <div className="pf-ai-head"><AiOrb size={20} /> <b>Freddy A.I.</b><small>Hints, not answers</small></div>
          <div className="pf-ai-chat">
            {asked && <p className="pf-msg is-me">{ASK}</p>}
            {asked && clock < T.reply && <p className="pf-msg is-bot pf-typing"><i /><i /><i /></p>}
            {reply && <p className="pf-msg is-bot">{reply}{reply.length < REPLY.length && <i className="pf-caret" />}</p>}
          </div>
          <div className="pf-ai-input"><span>Ask about this design…</span><Send size={14} /></div>
        </div>
      </div>
    </div>
  );
};

export default SystemDesignFlow;
