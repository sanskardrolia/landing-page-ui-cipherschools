import { PEAK, perSecond } from '../data/systemDesign';

/* ──────────────────────────────────────────────────────────────
   Traffic simulation for System Design practice.
   A board is { nodes: [{ id, kind, name, x, y, copies }], edges: [{ id, a, b, sa, sb }] }.
   Requests start at the Client blocks and follow the arrows. Each block
   has a capacity per copy (reads/s, writes/s) and a base latency that
   climbs as it fills up: base / (1 - load).
   It is a teaching model, not a benchmark: the capacities are round
   numbers for one ordinary machine.
   ────────────────────────────────────────────────────────────── */

const inf = Infinity;
export const SPEC = {
  client: { r: inf, w: inf, ms: 0 },
  dns: { r: 50000, w: 50000, ms: 2 },
  cdn: { r: 50000, w: 50000, ms: 8 },
  lb: { r: 20000, w: 20000, ms: 1 },
  gateway: { r: 10000, w: 10000, ms: 3 },
  app: { r: 1000, w: 1000, ms: 20 },
  service: { r: 1000, w: 1000, ms: 15 },
  cache: { r: 20000, w: 20000, ms: 1 },
  sql: { r: 2000, w: 500, ms: 5 },
  nosql: { r: 10000, w: 5000, ms: 4 },
  replica: { r: 2000, w: 5000, ms: 5 }, // its writes are only the copy of the main database's
  queue: { r: 10000, w: 10000, ms: 2 },
  worker: { r: 500, w: 500, ms: 40 },
  storage: { r: 5000, w: 5000, ms: 30 },
  search: { r: 3000, w: 1000, ms: 12 },
  custom: { r: 1000, w: 1000, ms: 10 }
};
const HIT = { cache: 0.8, cdn: 0.7 }; // share of reads answered without going further
const COMPUTE = ['app', 'service', 'worker', 'custom'];
const STORES = ['sql', 'nosql', 'storage', 'search'];
const KEEPS_DATA = ['sql', 'nosql', 'storage']; // where a write counts as saved
export const HOT = 0.8; // above this a block is close to its limit

/* How a block passes on what it handled: [{ edge, r, w, async }] */
const spread = (node, flow, outs) => {
  const res = [];
  const send = (list, r, w, async = false) => list.forEach((o) => res.push({ edge: o.edge, r: r / list.length, w: w / list.length, async }));
  const of = (...kinds) => outs.filter((o) => kinds.includes(o.to.kind));
  let { r, w } = flow;

  if (node.kind === 'replica') return res;
  if (STORES.includes(node.kind)) { // a database copies its changes onward (replicas, queues)
    outs.forEach((o) => res.push({ edge: o.edge, r: 0, w, async: true }));
    return res;
  }
  if (node.kind === 'queue') { send(outs, r, w, true); return res; }
  if (HIT[node.kind]) r *= 1 - HIT[node.kind];

  // A DNS block with nothing after it is just looked up; the request itself goes on elsewhere
  const lookups = outs.filter((o) => o.to.kind === 'dns' && !o.leads);
  lookups.forEach((o) => res.push({ edge: o.edge, r, w: 0 }));
  let rest = outs.filter((o) => !lookups.includes(o));

  // Caches and CDNs get the reads first; what they miss carries on (through them, or from here)
  const front = rest.filter((o) => HIT[o.to.kind]);
  if (front.length) {
    rest = rest.filter((o) => !front.includes(o));
    const share = r / front.length;
    front.forEach((o) => res.push({ edge: o.edge, r: share, w: rest.length ? 0 : w / front.length }));
    r = front.reduce((sum, o) => sum + (o.leads ? 0 : share * (1 - HIT[o.to.kind])), 0);
  }
  if (!rest.length) return res;
  if (!COMPUTE.includes(node.kind)) { send(rest, r, w); return res; } // routers share requests out

  // Servers call each kind of thing they need; several of one kind share the work
  outs = rest;
  const queues = of('queue');
  const working = queues.filter((o) => o.leads);
  if (queues.length) send(queues, 0, w); // handing over is quick; what follows runs in the background
  const now = working.length ? 0 : w;    // a worker behind the queue does the saving
  const replicas = of('replica');
  const sql = of('sql');
  if (replicas.length) send(replicas, r, sql.length ? 0 : now);
  if (sql.length) send(sql, replicas.length ? 0 : r, now);
  [...new Set(rest.map((o) => o.to.kind))]
    .filter((k) => !['queue', 'replica', 'sql'].includes(k))
    .forEach((k) => send(of(k), r, now));
  return res;
};

/* `load` = { r, w } requests per second from all clients together */
export const simulate = (board, load) => {
  const byId = Object.fromEntries(board.nodes.map((n) => [n.id, n]));
  const edges = board.edges.filter((e) => byId[e.a] && byId[e.b]);
  const outOf = (id) => edges.filter((e) => e.a === id);
  const clients = board.nodes.filter((n) => n.kind === 'client');

  // Order from the clients on; arrows that lead back into the path (replies) carry nothing
  const seen = {};
  const order = [];
  const back = new Set();
  const visit = (id) => {
    seen[id] = 1;
    outOf(id).forEach((e) => { if (seen[e.b] === 1) back.add(e.id); else if (!seen[e.b]) visit(e.b); });
    seen[id] = 2;
    order.unshift(id);
  };
  clients.forEach((c) => { if (!seen[c.id]) visit(c.id); });

  const into = Object.fromEntries(board.nodes.map((n) => [n.id, { r: 0, w: 0 }]));
  const active = clients.filter((c) => outOf(c.id).length);
  active.forEach((c) => { into[c.id] = { r: load.r / active.length, w: load.w / active.length }; });

  const nodes = {};
  const flows = {};
  const calls = {};
  board.nodes.forEach((n) => { nodes[n.id] = { rate: 0, util: 0, ms: SPEC[n.kind].ms, state: 'idle' }; });
  order.forEach((id) => {
    const n = byId[id];
    const { r, w } = into[id];
    const spec = SPEC[n.kind];
    const copies = n.copies || 1;
    const util = r / (spec.r * copies) + w / (spec.w * copies);
    const kept = util > 1 ? 1 / util : 1;
    nodes[id] = {
      rate: r + w, r, w, util, kept,
      ms: spec.ms / (1 - Math.min(util, 0.95)),
      state: r + w === 0 ? 'idle' : util > 1 ? 'over' : util >= HOT ? 'hot' : 'ok'
    };
    const outs = outOf(id).filter((e) => !back.has(e.id))
      .map((edge) => ({ edge, to: byId[edge.b], leads: outOf(edge.b).some((x) => !back.has(x.id)) }));
    calls[id] = spread(n, { r: r * kept, w: w * kept }, outs);
    calls[id].forEach((c) => {
      into[c.edge.b].r += c.r;
      into[c.edge.b].w += c.w;
      flows[c.edge.id] = c.r + c.w;
    });
  });

  // Time to answer: each block's own time plus the calls it waits for
  const total = {};
  [...order].reverse().forEach((id) => {
    const here = nodes[id].rate * (nodes[id].kept ?? 1);
    total[id] = nodes[id].ms + calls[id].reduce((s, c) => s + (c.async || !here ? 0 : ((c.r + c.w) / here) * total[c.edge.b]), 0);
  });

  const list = board.nodes.map((n) => ({ ...n, ...nodes[n.id] }));
  const saved = list.some((n) => KEEPS_DATA.includes(n.kind) && n.w > 0);
  const over = list.filter((n) => n.state === 'over').sort((a, b) => b.util - a.util);
  const hot = list.filter((n) => n.state === 'hot').sort((a, b) => b.util - a.util);
  return {
    nodes, flows, list, over, hot, saved,
    running: active.length > 0,
    latency: active.length ? active.reduce((s, c) => s + total[c.id], 0) / active.length : 0,
    status: over.length ? 'over' : !saved ? 'open' : hot.length ? 'hot' : 'ok'
  };
};

/* One or two plain suggestions for the Details panel */
export const advice = (sim) => {
  const out = [];
  sim.over.slice(0, 2).forEach((n) => out.push(`${n.name} gets more than it can handle and is dropping requests. Select it and add copies, or send it less traffic.`));
  if (!sim.saved) out.push('New data isn’t saved anywhere yet. Connect a server to a SQL DB, NoSQL DB or Object Storage.');
  if (!sim.over.length) sim.hot.slice(0, 1).forEach((n) => out.push(`${n.name} is close to its limit. A small rise in traffic will overload it.`));
  const idle = sim.list.filter((n) => n.state === 'idle');
  if (idle.length) out.push(`${idle.map((n) => n.name).join(', ')} ${idle.length > 1 ? 'get' : 'gets'} no requests. Check the arrows leading there.`);
  if (!out.length) out.push('Everything is within its limits. Raise the traffic to see what gives way first.');
  return out;
};

/* The checks shown after Submit. `must` ones decide whether the problem counts as solved. */
export const reviewDesign = (board, problem) => {
  const avg = perSecond(problem);
  const at = (x) => simulate(board, { r: avg.r * x, w: avg.w * x });
  const one = at(1);
  const peak = at(PEAK);
  const used = one.list.filter((n) => n.state !== 'idle');
  const servers = used.filter((n) => n.kind === 'app' || n.kind === 'service');
  const names = (l) => l.map((n) => n.name).join(', ');
  // Two copies, or two blocks of the same kind, both survive one failing
  const alone = servers.filter((n) => (n.copies || 1) < 2 && servers.filter((s) => s.kind === n.kind).length < 2);
  const checks = [
    { must: true, ok: one.running && one.saved, label: 'Requests reach a place that saves data', tip: 'Connect the Client to a server, and the server to a database.' },
    { must: true, ok: one.running && !one.over.length, label: 'Handles average traffic', tip: `Overloaded: ${names(one.over)}. Add copies.` },
    { ok: one.running && !peak.over.length, label: `Handles ${PEAK}x peak traffic`, tip: `Overloaded at peak: ${names(peak.over)}. Add copies.` },
    { ok: one.saved && !one.over.length && one.latency <= problem.latency, label: `Answers in under ${problem.latency} ms`, tip: `Now about ${Math.round(one.latency)} ms. Busy blocks are slower, so add copies or a cache.` },
    { ok: servers.length > 0 && !alone.length, label: 'Keeps working if one server fails', tip: servers.length ? `Only one copy of ${names(alone)}. Run at least two.` : 'Add an App Server or Microservice, with at least two copies.' },
    ...problem.wants.map((x) => ({ ok: used.some((n) => x.any.includes(n.kind)), label: x.label, tip: x.tip }))
  ];
  return { checks, passed: checks.filter((c) => c.must).every((c) => c.ok) };
};
