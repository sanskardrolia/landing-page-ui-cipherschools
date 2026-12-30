import { simulate } from './designSim';
import { PARTS } from '../data/designParts';

/* ──────────────────────────────────────────────────────────────
   "Try it" in the System Design guide: a small practice board, apart from
   the learner's own, for the drag, connect and run steps.
   trial = { on, step, nodes, edges, live, times, hit }
   `hit` = the server has been overloaded once, so fixing it counts.
   What was built in one step carries on into the next.
   ────────────────────────────────────────────────────────────── */

const CHAIN = ['client', 'app', 'sql'];
export const TRIAL_MAX = 1.5; // past this the database overloads too, and adding servers can't fix it
const LOAD = { r: 1157, w: 12 }; // average traffic here: just too much for one server
const onPhone = () => window.innerWidth <= 900;
// Blocks already in place, for anyone who skipped the step before: a row, or a column on phones
const ready = () => {
  const tall = onPhone();
  const nodes = CHAIN.map((kind, i) => ({ id: `try-${kind}`, kind, name: PARTS[kind].label, x: tall ? 0 : i * 250, y: tall ? i * 130 : 0, copies: 1 }));
  const edges = [0, 1].map((i) => ({ id: `try-${i}`, a: nodes[i].id, b: nodes[i + 1].id, sa: tall ? 'bottom' : 'right', sb: tall ? 'top' : 'left' }));
  return { nodes, edges };
};

const linked = (t, from, to) => {
  const kind = Object.fromEntries(t.nodes.map((n) => [n.id, n.kind]));
  return t.edges.some((e) => kind[e.a] === from && kind[e.b] === to);
};
const has = (t, kind) => t.nodes.some((n) => n.kind === kind);

export const trialTraffic = (t) => ({ r: LOAD.r * t.times, w: LOAD.w * t.times, x: t.times });
export const trialSim = (t) => (t.live ? simulate(t, trialTraffic(t)) : null);

/* Any change goes through here, so an overload is noticed the moment it happens */
export const changeTrial = (t, change) => {
  const next = { ...t, ...change };
  return trialSim(next)?.status === 'over' ? { ...next, hit: true } : next;
};

export const beginTrial = (step, prev) => {
  const fresh = { on: true, step, live: false, times: 0.5, hit: false };
  if (step === 'drag') return { ...fresh, nodes: [], edges: [] };
  if (onPhone()) return { ...fresh, ...ready(), ...(step === 'connect' && { edges: [] }) }; // there's no room to keep their own layout
  const built = prev && CHAIN.every((k) => has(prev, k));
  if (step === 'connect') return { ...fresh, nodes: built ? prev.nodes : ready().nodes, edges: [] };
  const wired = built && linked(prev, 'client', 'app') && linked(prev, 'app', 'sql');
  return { ...fresh, ...(wired ? { nodes: prev.nodes.map((n) => ({ ...n, copies: 1 })), edges: prev.edges } : ready()) };
};

/* What to do in this step: label, done or not, and what to point at (first match on the page wins) */
export const trialTasks = (t) => {
  if (t.step === 'drag') return CHAIN.map((k) => ({ label: `Drag ${k === 'app' ? 'an' : 'a'} ${PARTS[k].label} onto the board`, done: has(t, k), at: [`[data-part="${k}"]`] }));
  if (t.step === 'connect') {
    return [['client', 'app'], ['app', 'sql']].map(([a, b]) => ({ label: `Pull an arrow from ${PARTS[a].label} to ${PARTS[b].label}`, done: linked(t, a, b), at: [`.sdx-node[data-kind="${a}"]`] }));
  }
  const status = trialSim(t)?.status;
  return [
    { label: 'Press Run Simulation', done: t.live, at: ['[data-guide="run"]'] },
    { label: 'Move Traffic up until the server turns red', done: t.hit, at: ['.sdx-traffic'] },
    { label: 'Select the App Server and press + to add copies', done: t.hit && t.times >= 1 && !!status && status !== 'over', at: ['.sdx-copies button:last-child', '.sdx-node[data-kind="app"]'] }
  ];
};
/* The only parts of the page that work while trying a step */
export const TRIAL_AREA = { drag: ['.sdx-board'], connect: ['.sdx-canvas'], run: ['[data-guide="run"]', '.sdx-canvas'] };
