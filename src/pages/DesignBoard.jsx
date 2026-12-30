import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft, ChevronRight, CircleCheck, CircleAlert, Gauge, Maximize, Minus, Plus, Spline, Table2, Timer, Trash2, X
} from 'lucide-react';
import { PARTS } from '../data/designParts';
import { advice } from '../utils/designSim';

/* ──────────────────────────────────────────────────────────────
   The whiteboard of the System Design page: a parts list on the left,
   a dotted canvas on the right. Drag a part onto the canvas (or click it),
   drag from a dot on its edge to another block to connect them.
   Drag the background to move around, pinch or Ctrl/Cmd + scroll to zoom.
   With `sim` set, blocks show their load and requests run along the arrows.
   The board itself lives in DashboardDesign.jsx; `edit(fn)` changes it.
   ────────────────────────────────────────────────────────────── */

const PALETTE = Object.keys(PARTS).filter((k) => k !== 'custom');
const W = 168;
const H = 50;
const H_LIVE = 104;
const SIDES = ['top', 'right', 'bottom', 'left'];
const NORMAL = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };
const MAX_COPIES = 30;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const snap = (v) => Math.round(v / 10) * 10;
const uid = () => Math.random().toString(36).slice(2, 9);
const num = (n) => Math.round(n).toLocaleString('en-IN');
const STATUS = { ok: 'Healthy', hot: 'Near limit', over: 'Overloaded', open: 'Not saving data' };

const anchor = (n, side, h) => ({
  x: n.x + (side === 'left' ? 0 : side === 'right' ? W : W / 2),
  y: n.y + (side === 'top' ? 0 : side === 'bottom' ? h : h / 2)
});
const nearestSide = (n, p, h) => SIDES.reduce((best, s) => {
  const a = anchor(n, s, h);
  const d = Math.hypot(a.x - p.x, a.y - p.y);
  return d < best.d ? { s, d } : best;
}, { s: 'left', d: Infinity }).s;
const curve = (p, ps, q, qs) => {
  const c = clamp(Math.hypot(q.x - p.x, q.y - p.y) * 0.4, 24, 160);
  const [ax, ay] = NORMAL[ps];
  const [bx, by] = NORMAL[qs];
  return `M${p.x},${p.y} C${p.x + ax * c},${p.y + ay * c} ${q.x + bx * c},${q.y + by * c} ${q.x},${q.y}`;
};

const DesignBoard = ({ board, edit, checkpoint, undo, sim, paused, traffic, setTraffic, say, toast, guiding, maxTraffic = 10 }) => {
  const { nodes, edges } = board;
  const h = sim ? H_LIVE : H;
  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);

  const canvasRef = useRef(null);
  const flowRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [view, setView] = useState(null); // { x, y, k }: null until the canvas has been measured
  const [picked, setPicked] = useState(null); // { type: 'node' | 'edge', id }
  const [wire, setWire] = useState(null); // the arrow being drawn: { from, side, to: point, over: node id }
  const [linkFrom, setLinkFrom] = useState(null); // "Connect" pressed: the next block clicked is the target
  const [ghost, setGhost] = useState(null); // the part being dragged out of the list
  const [naming, setNaming] = useState(null);
  const [partsShown, setPartsOpen] = useState(true);
  const partsOpen = partsShown || guiding; // the guide points at them
  const [details, setDetails] = useState(false);
  const v = view || { x: 0, y: 0, k: 1 };

  const pickedNode = picked?.type === 'node' ? byId[picked.id] : null;
  const pickedEdge = picked?.type === 'edge' ? edges.find((e) => e.id === picked.id) : null;

  const [under, setUnder] = useState(0);
  const covered = guiding ? under : 0; // on phones the guide's card hides the bottom of the board

  /* ── view ── */
  const fitTo = useCallback((list, box, top = 0, bottom = 0) => { // top, bottom: covered by something
    if (!list.length || !box.w) return { x: 40, y: 40, k: 1 };
    const x0 = Math.min(...list.map((n) => n.x));
    const y0 = Math.min(...list.map((n) => n.y));
    const bw = Math.max(...list.map((n) => n.x)) + W - x0;
    const bh = Math.max(...list.map((n) => n.y)) + H_LIVE - y0;
    const k = clamp(Math.min((box.w - 80) / bw, (box.h - (top || bottom ? top + bottom + 20 : 150)) / bh), 0.3, 1);
    return { k, x: (box.w - bw * k) / 2 - x0 * k, y: top + (box.h - top - bottom - bh * k) / 2 - y0 * k };
  }, []);
  useLayoutEffect(() => {
    const el = canvasRef.current;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    const box = { w: el.clientWidth, h: el.clientHeight };
    const hidden = guiding && window.innerWidth <= 900 ? Math.max(0, el.getBoundingClientRect().bottom - window.innerHeight + 185) : 0;
    setUnder(hidden);
    setView(fitTo(nodes, box, hidden ? 95 : 0, hidden));
    return () => ro.disconnect();
    // only on opening: later the learner controls the view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const zoomAt = useCallback((factor, px, py) => setView((o) => {
    const k = clamp(o.k * factor, 0.3, 2);
    return { k, x: px - ((px - o.x) / o.k) * k, y: py - ((py - o.y) / o.k) * k };
  }), []);
  // React attaches wheel listeners as passive, which can't stop the page from scrolling
  useEffect(() => {
    const el = canvasRef.current;
    const onWheel = (e) => {
      if (e.target.closest('.sdx-panel')) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
      else setView((o) => ({ ...o, x: o.x - e.deltaX, y: o.y - e.deltaY }));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);
  useEffect(() => {
    if (paused) flowRef.current?.pauseAnimations?.(); else flowRef.current?.unpauseAnimations?.();
  }, [paused, sim]);

  const toWorld = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: (e.clientX - r.left - v.x) / v.k, y: (e.clientY - r.top - v.y) / v.k };
  };
  const nodeAt = (p) => [...nodes].reverse().find((n) => p.x > n.x - 14 && p.x < n.x + W + 14 && p.y > n.y - 14 && p.y < n.y + h + 14);

  /* Follow one pointer until it is released */
  const follow = (e, onMove, onEnd) => {
    const id = e.pointerId;
    const move = (ev) => { if (ev.pointerId === id) onMove(ev); };
    const stop = (ev) => {
      if (ev.pointerId !== id) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
      onEnd?.(ev, ev.type === 'pointercancel');
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };

  /* ── adding ── */
  const addPart = (kind, at) => {
    const same = nodes.filter((n) => n.kind === kind).length;
    const id = uid();
    edit((b) => ({ ...b, nodes: [...b.nodes, { id, kind, name: PARTS[kind].label + (same ? ` ${same + 1}` : ''), x: snap(at.x), y: snap(at.y), copies: 1 }] }));
    setPicked({ type: 'node', id });
    if (kind === 'custom') setNaming(id);
  };
  // Clicked or pressed Enter: to the right of the last block (below it on a narrow board), or in the middle of an empty view
  const addNear = (kind) => {
    const seen = size.h - covered;
    const narrow = size.w < 2 * W + 120;
    const mid = { x: (size.w / 2 - v.x) / v.k - W / 2, y: (narrow ? 70 - v.y : seen / 2 - v.y) / v.k - (narrow ? 0 : H / 2) };
    const from = pickedNode || nodes[nodes.length - 1];
    const at = from ? (narrow ? { x: from.x, y: from.y + H_LIVE + 30 } : { x: from.x + W + 80, y: from.y }) : { ...mid, x: narrow ? mid.x : Math.min(mid.x, (50 - v.x) / v.k + 40) };
    while (nodes.some((n) => Math.abs(n.x - at.x) < W + 20 && Math.abs(n.y - at.y) < H_LIVE + 20)) at.y += H_LIVE + 30;
    addPart(kind, at);
    // bring it into view
    const sx = at.x * v.k + v.x;
    const sy = at.y * v.k + v.y;
    const dx = sx + W * v.k > size.w - 20 ? size.w - 20 - W * v.k - sx : sx < 20 ? 20 - sx : 0;
    const dy = sy + H_LIVE * v.k > seen - 20 ? seen - 20 - H_LIVE * v.k - sy : sy < 70 ? 70 - sy : 0;
    if (dx || dy) setView((o) => ({ ...o, x: o.x + dx, y: o.y + dy }));
  };
  const dragOut = useRef(false);
  const onPartDown = (e, kind) => {
    if (e.button) return;
    const start = { x: e.clientX, y: e.clientY };
    dragOut.current = false;
    follow(e, (ev) => {
      if (!dragOut.current && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 6) return;
      dragOut.current = true;
      setGhost({ kind, x: ev.clientX, y: ev.clientY });
    }, (ev, cancelled) => {
      setGhost(null);
      if (!dragOut.current || cancelled) return;
      const r = canvasRef.current.getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;
      const p = toWorld(ev);
      addPart(kind, { x: p.x - W / 2, y: p.y - H / 2 });
    });
  };
  const onPartClick = (kind) => { // a drag also ends in a click: ignore that one
    if (dragOut.current) { dragOut.current = false; return; }
    addNear(kind);
  };

  /* ── connecting ── */
  const connect = (a, b, sa, sb) => {
    if (a === b) return;
    if (byId[b].kind === 'client') { say('Requests start at the client, so arrows go out of it, not in.'); return; }
    if (edges.some((e) => e.a === a && e.b === b)) { say('These two are already connected.'); return; }
    edit((x) => ({ ...x, edges: [...x.edges, { id: uid(), a, b, sa, sb }] }));
  };
  const onDotDown = (e, n, side) => {
    if (e.button) return;
    e.stopPropagation();
    e.preventDefault();
    follow(e, (ev) => {
      const p = toWorld(ev);
      const over = nodeAt(p);
      setWire({ from: n.id, side, to: p, over: over && over.id !== n.id ? over.id : null });
    }, (ev, cancelled) => {
      setWire(null);
      const p = toWorld(ev);
      const over = nodeAt(p);
      if (!cancelled && over) connect(n.id, over.id, side, nearestSide(over, p, h));
    });
  };
  const linkTo = (id) => {
    const a = byId[linkFrom];
    const b = byId[id];
    setLinkFrom(null);
    if (!a || a === b) return;
    const flat = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
    connect(a.id, b.id, flat ? (b.x > a.x ? 'right' : 'left') : (b.y > a.y ? 'bottom' : 'top'), flat ? (b.x > a.x ? 'left' : 'right') : (b.y > a.y ? 'top' : 'bottom'));
  };

  /* ── moving ── */
  const onNodeDown = (e, n) => {
    if (e.button || naming === n.id) return;
    e.stopPropagation();
    if (linkFrom) { linkTo(n.id); return; }
    setPicked({ type: 'node', id: n.id });
    const start = { x: e.clientX, y: e.clientY };
    let moved = false;
    follow(e, (ev) => {
      const dx = (ev.clientX - start.x) / v.k;
      const dy = (ev.clientY - start.y) / v.k;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      if (!moved) { checkpoint(); moved = true; }
      edit((b) => ({ ...b, nodes: b.nodes.map((x) => (x.id === n.id ? { ...x, x: snap(n.x + dx), y: snap(n.y + dy) } : x)) }), false);
    });
  };
  const onCanvasDown = (e) => {
    if (e.button > 1 || e.target.closest('.sdx-panel')) return;
    canvasRef.current.focus({ preventScroll: true });
    setPicked(null);
    setLinkFrom(null);
    const start = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y };
    follow(e, (ev) => setView((o) => ({ ...o, x: start.vx + ev.clientX - start.x, y: start.vy + ev.clientY - start.y })));
  };

  /* ── editing the picked block or arrow ── */
  const patch = (id, change) => edit((b) => ({ ...b, nodes: b.nodes.map((n) => (n.id === id ? { ...n, ...change } : n)) }));
  const remove = () => {
    if (!picked) return;
    const { type, id } = picked;
    edit((b) => (type === 'edge'
      ? { ...b, edges: b.edges.filter((e) => e.id !== id) }
      : { nodes: b.nodes.filter((n) => n.id !== id), edges: b.edges.filter((e) => e.a !== id && e.b !== id) }));
    setPicked(null);
    setLinkFrom(null);
  };
  const rename = (id, value) => {
    const name = value.trim().slice(0, 24);
    if (name && name !== byId[id]?.name) patch(id, { name });
    setNaming(null);
  };
  const onKeyDown = (e) => {
    if (e.target.closest('input, textarea')) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); return; }
    if (e.key === 'Escape') { setPicked(null); setLinkFrom(null); return; }
    if (!picked) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(); return; }
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (step && pickedNode && !e.target.closest('.sdx-panel')) { e.preventDefault(); patch(pickedNode.id, { x: pickedNode.x + step[0], y: pickedNode.y + step[1] }); }
  };

  const tone = (id) => sim?.nodes[id]?.state || 'idle';
  const wirePath = wire && (() => {
    const p = anchor(byId[wire.from], wire.side, h);
    const over = wire.over && byId[wire.over];
    const side = over ? nearestSide(over, wire.to, h) : { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }[wire.side];
    return curve(p, wire.side, over ? anchor(over, side, h) : wire.to, side);
  })();
  const mid = pickedEdge && (() => {
    const p = anchor(byId[pickedEdge.a], pickedEdge.sa, h);
    const q = anchor(byId[pickedEdge.b], pickedEdge.sb, h);
    return { x: ((p.x + q.x) / 2) * v.k + v.x, y: ((p.y + q.y) / 2) * v.k + v.y };
  })();

  /* Overview map, bottom right */
  const map = (() => {
    if (!nodes.length || !size.w) return null;
    const seen = { x: -v.x / v.k, y: -v.y / v.k, w: size.w / v.k, h: size.h / v.k };
    const x0 = Math.min(seen.x, ...nodes.map((n) => n.x)) - 40;
    const y0 = Math.min(seen.y, ...nodes.map((n) => n.y)) - 40;
    const x1 = Math.max(seen.x + seen.w, ...nodes.map((n) => n.x + W)) + 40;
    const y1 = Math.max(seen.y + seen.h, ...nodes.map((n) => n.y + h)) + 40;
    return { seen, box: `${x0} ${y0} ${x1 - x0} ${y1 - y0}` };
  })();

  return (
    <div className={`sdx-board ${partsOpen ? '' : 'is-wide'}`} onKeyDown={onKeyDown}>
      <aside className="sdx-parts" aria-label="Components" hidden={!partsOpen}>
        <h2>Components</h2>
        <div className="sdx-parts-list">
          {PALETTE.map((k) => {
            const { label, Icon } = PARTS[k];
            return <button key={k} type="button" data-part={k} className="sdx-part" onPointerDown={(e) => onPartDown(e, k)} onClick={() => onPartClick(k)} title="Drag onto the board, or click to add"><Icon size={17} /> {label}</button>;
          })}
        </div>
        <button type="button" className="sdx-part sdx-part-custom" onPointerDown={(e) => onPartDown(e, 'custom')} onClick={() => onPartClick('custom')} title="Drag onto the board, then name it"><Plus size={17} /> Custom</button>
      </aside>

      <div
        ref={canvasRef}
        className={`sdx-canvas ${wire || linkFrom ? 'is-linking' : ''}`}
        tabIndex={0}
        role="application"
        aria-label={`Design board, ${nodes.length} components, ${edges.length} connections`}
        onPointerDown={onCanvasDown}
        style={{ backgroundSize: `${22 * v.k}px ${22 * v.k}px`, backgroundPosition: `${v.x}px ${v.y}px` }}
      >
        {view && (
          <div className="sdx-world" style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.k})` }}>
            <svg ref={flowRef} className="sdx-edges" aria-hidden="true">
              <defs>
                {['idle', 'ok', 'hot', 'over', 'on'].map((t) => (
                  <marker key={t} id={`sdx-tip-${t}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">
                    <path d="M0,0 L10,5 L0,10 z" className={`sdx-tip is-${t}`} />
                  </marker>
                ))}
              </defs>
              {edges.map((e) => {
                const a = byId[e.a];
                const b = byId[e.b];
                if (!a || !b) return null;
                const d = curve(anchor(a, e.sa, h), e.sa, anchor(b, e.sb, h), e.sb);
                const flow = sim?.flows[e.id] || 0;
                const t = flow ? tone(e.b) : 'idle';
                const on = picked?.type === 'edge' && picked.id === e.id;
                return (
                  <g key={e.id} className={`sdx-edge is-${t} ${on ? 'is-on' : ''}`}>
                    <path d={d} className="sdx-line" markerEnd={`url(#sdx-tip-${on ? 'on' : t})`} />
                    <path d={d} className="sdx-hit" onPointerDown={(ev) => { if (ev.button) return; ev.stopPropagation(); canvasRef.current.focus({ preventScroll: true }); setPicked({ type: 'edge', id: e.id }); }} />
                    {flow > 0 && (
                      <g className="sdx-flow">
                        <circle r="4"><animateMotion dur="1.8s" repeatCount="indefinite" path={d} /></circle>
                        <rect x="-9" y="-2.5" width="18" height="5" rx="2.5"><animateMotion dur="1.8s" begin="-0.9s" repeatCount="indefinite" rotate="auto" path={d} /></rect>
                      </g>
                    )}
                  </g>
                );
              })}
              {wirePath && <path d={wirePath} className="sdx-line sdx-wire" markerEnd="url(#sdx-tip-on)" />}
            </svg>

            {nodes.map((n) => {
              const { Icon, label } = PARTS[n.kind];
              const s = sim?.nodes[n.id];
              const on = picked?.type === 'node' && picked.id === n.id;
              return (
                <div
                  key={n.id}
                  data-kind={n.kind}
                  className={`sdx-node is-${tone(n.id)} ${on ? 'is-on' : ''} ${wire?.over === n.id ? 'is-target' : ''}`}
                  style={{ left: n.x, top: n.y, width: W, height: h }}
                  tabIndex={0}
                  role="group"
                  aria-label={`${n.name}${n.copies > 1 ? `, ${n.copies} copies` : ''}${s ? `, ${num(s.rate)} requests a second` : ''}`}
                  onPointerDown={(e) => onNodeDown(e, n)}
                  onFocus={(e) => { if (e.target === e.currentTarget && !linkFrom) setPicked({ type: 'node', id: n.id }); }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget && linkFrom) linkTo(n.id); }}
                  onDoubleClick={() => setNaming(n.id)}
                >
                  <div className="sdx-node-head">
                    <Icon size={19} />
                    {naming === n.id ? (
                      <input autoFocus defaultValue={n.name} maxLength={24} aria-label="Component name" onFocus={(e) => e.target.select()}
                        onBlur={(e) => rename(n.id, e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setNaming(null); }} />
                    ) : <strong title={n.name === label ? undefined : label}>{n.name}</strong>}
                    {n.copies > 1 && <em>×{n.copies}</em>}
                  </div>
                  {s && (
                    <div className="sdx-node-load">
                      <p><b>{num(s.rate)}/s</b><span>{n.kind === 'client' ? '–' : s.state === 'idle' ? 'No traffic' : `${Math.round(s.util * 100)}%`}</span></p>
                      <small>~{Math.round(s.ms)}ms</small>
                      <i><i style={{ width: `${n.kind === 'client' ? 0 : Math.min(100, s.util * 100)}%` }} /></i>
                    </div>
                  )}
                  {SIDES.map((side) => <span key={side} className={`sdx-dot is-${side}`} aria-hidden="true" onPointerDown={(e) => onDotDown(e, n, side)} />)}
                </div>
              );
            })}
          </div>
        )}

        {!nodes.length && (
          <div className="sdx-empty">
            <strong>Start with a Client</strong>
            <p>Drag components here, then pull an arrow from one dot to the next.</p>
          </div>
        )}

        {/* Tools for the picked block or arrow */}
        {pickedNode && !wire && (
          <div className="sdx-panel sdx-tools" style={{ left: clamp((pickedNode.x + W / 2) * v.k + v.x, 134, Math.max(134, size.w - 134)), top: Math.max(sim ? 74 : 8, pickedNode.y * v.k + v.y - 50) }}>
            {linkFrom ? <span className="sdx-tools-note">Pick where the arrow goes</span> : (
              <>
                {pickedNode.kind !== 'client' && (
                  <span className="sdx-copies" title="How many machines run this">
                    <button type="button" onClick={() => patch(pickedNode.id, { copies: pickedNode.copies - 1 })} disabled={pickedNode.copies < 2} aria-label="One copy fewer"><Minus size={14} /></button>
                    <span>{pickedNode.copies} {pickedNode.copies > 1 ? 'copies' : 'copy'}</span>
                    <button type="button" onClick={() => patch(pickedNode.id, { copies: pickedNode.copies + 1 })} disabled={pickedNode.copies >= MAX_COPIES} aria-label="One copy more"><Plus size={14} /></button>
                  </span>
                )}
                <button type="button" onClick={() => setLinkFrom(pickedNode.id)}><Spline size={14} /> Connect</button>
                <button type="button" onClick={remove} aria-label={`Delete ${pickedNode.name}`} title="Delete"><Trash2 size={14} /></button>
              </>
            )}
          </div>
        )}
        {mid && <button type="button" className="sdx-panel sdx-cut" style={{ left: mid.x, top: mid.y }} onClick={remove} aria-label="Delete this connection" title="Delete"><X size={13} /></button>}

        <button type="button" className="sdx-panel sdx-fold" onClick={() => setPartsOpen((o) => !o)} aria-label={partsOpen ? 'Hide components' : 'Show components'} aria-expanded={partsOpen}>
          {partsOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>

        {sim && (
          <div className="sdx-panel sdx-hud">
          <div className="sdx-meter" role="group" aria-label="Simulation">
            <span className={`sdx-status is-${sim.status}`} role="status">{sim.status === 'ok' ? <CircleCheck size={14} /> : <CircleAlert size={14} />} {STATUS[sim.status]}</span>
            <span className="sdx-meter-rate"><Gauge size={15} /> <b>{num(traffic.r)}</b> reads/s · <b>{num(traffic.w)}</b> writes/s</span>
            <span className="sdx-meter-ms"><Timer size={15} /> est. latency <b>{Math.round(sim.latency)}ms</b></span>
            <span className="sdx-gap" />
            <label className="sdx-traffic">Traffic
              <input type="range" min="0.5" max={maxTraffic} step="0.5" value={traffic.x} onChange={(e) => setTraffic(+e.target.value)} style={{ '--p': `${((traffic.x - 0.5) / (maxTraffic - 0.5)) * 100}%` }} aria-valuetext={`${traffic.x} times the average`} />
              <b>{traffic.x}×</b>
            </label>
            <button type="button" className="sdx-avg" onClick={() => setTraffic(1)} title="Set to average traffic">1× avg</button>
            <button type="button" className={`sdx-details-btn ${details ? 'is-on' : ''}`} onClick={() => setDetails((d) => !d)} aria-expanded={details}><Table2 size={15} /> Details</button>
          </div>
          {details && (
          <section className="sdx-details" aria-label="Simulation details">
            <ul>{advice(sim).map((a) => <li key={a}>{a}</li>)}</ul>
            <table>
              <thead><tr><th scope="col">Component</th><th scope="col">Requests</th><th scope="col">Load</th><th scope="col">Time</th></tr></thead>
              <tbody>
                {sim.list.filter((n) => n.kind !== 'client').map((n) => (
                  <tr key={n.id} className={`is-${n.state}`}>
                    <th scope="row">{n.name}{n.copies > 1 && ` ×${n.copies}`}</th>
                    <td>{num(n.rate)}/s</td>
                    <td>{n.state === 'idle' ? '–' : `${Math.round(n.util * 100)}%`}</td>
                    <td>~{Math.round(n.ms)}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          )}
          </div>
        )}

        <div className="sdx-panel sdx-zoom">
          <button type="button" onClick={() => zoomAt(1.2, size.w / 2, size.h / 2)} aria-label="Zoom in"><Plus size={17} /></button>
          <button type="button" onClick={() => zoomAt(1 / 1.2, size.w / 2, size.h / 2)} aria-label="Zoom out"><Minus size={17} /></button>
          <button type="button" onClick={() => setView(fitTo(nodes, size))} aria-label="Fit the design in view"><Maximize size={16} /></button>
        </div>
        {map && (
          <svg className="sdx-panel sdx-map" viewBox={map.box} aria-hidden="true">
            <rect className="sdx-map-seen" x={map.seen.x} y={map.seen.y} width={map.seen.w} height={map.seen.h} />
            {nodes.map((n) => <rect key={n.id} className={`sdx-map-node is-${tone(n.id)}`} x={n.x} y={n.y} width={W} height={h} />)}
          </svg>
        )}
        {toast && (
          <div className="sdx-panel sdx-toast" role="status">{toast.text}{toast.undo && <button type="button" onClick={undo}>Undo</button>}</div>
        )}
      </div>

      {ghost && (() => {
        const { Icon, label } = PARTS[ghost.kind];
        return <div className="sdx-ghost" style={{ left: ghost.x, top: ghost.y, width: W, height: H }}><Icon size={19} /> <strong>{label}</strong></div>;
      })()}
    </div>
  );
};

export default DesignBoard;
