import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, FastForward, Play } from 'lucide-react';
import SketchLogo, { SketchLogoPlay } from './SketchLogo';
import { showDevTools } from './waitlistUtils';

/* ══════════════════════════════════════════════════════════════
   Launch countdown: a full-screen layer over the founder's note. The
   note itself is untouched underneath.
   · Slides in from the right; "Read the note" slides it back, leaving a
     small tab on the right edge that brings it in again.
   · At LAUNCH_AT the layer turns into a 60-second countdown while its
     pixels fall away and the note shows through. The logo is sketched and
     coloured in along with the seconds, and closes the reveal at zero.
     Skip jumps to that finish.
     Someone arriving mid-reveal joins at the right second.
   · "Simulate launch" plays the reveal early. Dev tool: local,
     *.vercel.app or ?dev=1 only, never on the live site.
   ══════════════════════════════════════════════════════════════ */

const LAUNCH_AT = Date.parse('2026-12-23T19:45:00+05:30');
const REVEAL_MS = 60000;
const SLIDE_MS = 620;
const BURST_MS = 1900; // the finish: logo completes, holds, and the last pixels clear

const OFF_KEY = 'cs_waitlist_countdown_off'; // slid away: stays away for this tab's visit
const isOff = () => { try { return sessionStorage.getItem(OFF_KEY) === '1'; } catch { return false; } };
const setOff = (off) => { try { if (off) sessionStorage.setItem(OFF_KEY, '1'); else sessionStorage.removeItem(OFF_KEY); } catch { /* storage off */ } };

const pad = (n) => String(n).padStart(2, '0');
const partsOf = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const d = Math.floor(s / 86400);
  return [...(d ? [['Days', d]] : []), ['Hours', Math.floor(s / 3600) % 24], ['Minutes', Math.floor(s / 60) % 60], ['Seconds', s % 60]];
};
const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ── The pixel wall: one canvas, dark square tiles with a slow drift of brand orange ── */
const DARK = [24, 29, 36];
const SLATE = [44, 52, 63];
const ORANGE = [243, 145, 46];
const mix = (a, b, k) => a + (b - a) * k;
const noise = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

const buildTiles = (w, h) => {
  const size = Math.max(22, Math.round(Math.sqrt((w * h) / 1300)));
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const far = Math.hypot(cols, rows) / 2;
  const tiles = Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols;
    const y = Math.floor(i / cols);
    const dist = Math.hypot(x + 0.5 - cols / 2, y + 0.5 - rows / 2) / far;
    // scattered, but the edges tend to go first so the number keeps its backdrop longest
    return { x, y, dist, seed: noise(i), rank: noise(i + 9973) * 0.65 + (1 - dist) * 0.35, at: 0 };
  });
  [...tiles].sort((a, b) => a.rank - b.rank).forEach((t, i, all) => { t.at = i / all.length; });
  return { size, tiles };
};

/* live: { start: reveal start or null while counting, burst: time Skip or zero cleared the rest } */
const PixelWall = ({ start, burst }) => {
  const ref = useRef(null);
  const live = useRef({ start, burst });
  useEffect(() => { live.current = { start, burst }; }, [start, burst]);

  useEffect(() => {
    const c = ref.current;
    const g = c.getContext('2d');
    const still = reducedMotion();
    let wall;
    let raf = 0;
    let last = 0;

    const draw = () => {
      const { start: from, burst: cut } = live.current;
      const now = Date.now();
      const t = still ? 0 : performance.now() / 1000;
      let gone = from === null ? 0 : Math.min(1, Math.max(0, (now - from) / REVEAL_MS)) * 0.96;
      let fall = 0.014; // how long one tile takes to go, as a share of the whole reveal
      if (cut) { gone += (1.2 - gone) * Math.min(1, (now - cut) / (BURST_MS - 300)); fall = 0.16; }
      const beat = from === null || still ? -1 : ((now - from) % 1000) / 1000 * 1.35; // a ring of light every second
      const { size, tiles } = wall;
      g.clearRect(0, 0, c.width, c.height);
      tiles.forEach(({ x, y, dist, seed, at }) => {
        const k = gone > at ? (gone - at) / fall : 0; // 0 in place → 1 gone
        if (k >= 1) return;
        // two slow waves; only where both peak do a few tiles warm up to orange
        const wave = Math.sin(x * 0.1 + t * 0.22 + Math.sin(y * 0.15 - t * 0.16) * 1.5) * 0.5 + Math.sin(y * 0.12 - x * 0.06 + t * 0.18) * 0.5;
        const warm = Math.max(0, Math.min(1, (wave - 0.25 + (seed - 0.75) * 1.5) * 1.6)) * 0.95;
        const ring = beat < 0 ? 0 : Math.max(0, 1 - Math.abs(dist - beat) * 7) * 0.22;
        const glow = Math.min(1, Math.max(warm, k * 1.4) + ring);
        const [r, gr, bl] = [0, 1, 2].map((n) => Math.round(mix(mix(DARK[n], SLATE[n], seed), ORANGE[n], glow)));
        const s = Math.ceil(size * (1 - k * k));
        g.fillStyle = `rgb(${r},${gr},${bl})`;
        g.fillRect(x * size + (size - s) / 2, y * size + (size - s) / 2, s, s);
      });
    };
    const fit = () => { c.width = c.clientWidth; c.height = c.clientHeight; wall = buildTiles(c.width, c.height); draw(); };
    const loop = (ts) => {
      const { start: from, burst: cut } = live.current;
      const every = still && !cut ? 500 : from === null ? 45 : 22;
      if (ts - last >= every) { last = ts; draw(); }
      raf = requestAnimationFrame(loop);
    };
    fit();
    raf = requestAnimationFrame(loop);
    window.addEventListener('resize', fit);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', fit); };
  }, []);
  return <canvas ref={ref} className="wl-cd-wall" aria-hidden="true" />;
};

const WaitlistCountdown = () => {
  const [now, setNow] = useState(() => Date.now());
  const [sim, setSim] = useState(null); // when a simulated launch began
  const [view, setView] = useState(() => (Date.now() < LAUNCH_AT + REVEAL_MS && !isOff() ? 'open' : 'closed')); // open · closing · burst · closed
  const [burst, setBurst] = useState(null);
  const [devTools] = useState(showDevTools);
  const layer = useRef(null);
  const [returned, setReturned] = useState(false); // the layer was just put away: focus moves to its tab
  const start = sim ?? LAUNCH_AT;
  const phase = now < start ? 'count' : now < start + REVEAL_MS ? 'reveal' : 'done';
  const revealing = view === 'burst' || phase !== 'count';

  const clearRest = () => { setBurst(Date.now()); setView('burst'); };
  const slideAway = () => { setOff(true); setView('closing'); };
  const slideIn = () => { setOff(false); setNow(Date.now()); setView('open'); };
  const simulate = () => { const t = Date.now(); window.scrollTo({ top: 0 }); setNow(t); setSim(t); setView('open'); };

  // the clock; the reveal clears itself when its 60 seconds are up
  useEffect(() => {
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (view === 'open' && t >= start + REVEAL_MS) { setBurst(t); setView('burst'); }
    }, 200);
    return () => clearInterval(id);
  }, [view, start]);

  // leaving: slide out or dissolve, then take the layer off the page
  useEffect(() => {
    if (view !== 'closing' && view !== 'burst') return undefined;
    const id = setTimeout(() => { setView('closed'); setSim(null); setBurst(null); setReturned(true); }, view === 'burst' ? BURST_MS : SLIDE_MS);
    return () => clearTimeout(id);
  }, [view]);

  // while the layer is in front, the page behind can't scroll or take focus
  const covering = view === 'open' || view === 'burst';
  useEffect(() => {
    if (!covering) return undefined;
    const el = layer.current;
    const behind = [...el.parentElement.children].filter((n) => n !== el);
    const root = document.documentElement;
    const before = root.style.overflow;
    behind.forEach((n) => { n.inert = true; });
    root.style.overflow = 'hidden';
    el.focus({ preventScroll: true });
    return () => { behind.forEach((n) => { n.inert = false; }); root.style.overflow = before; };
  }, [covering]);

  const onKeyDown = (e) => { if (e.key === 'Escape' && view === 'open') { if (revealing) clearRest(); else slideAway(); } };

  if (view === 'closed') {
    if (phase === 'done' && !devTools) return null;
    const left = phase === 'count' ? partsOf(start - now).map(([, n]) => pad(n)).join(':') : `0:${pad(Math.ceil((start + REVEAL_MS - now) / 1000))}`;
    return (
      <button autoFocus={returned} type="button" className="wl-cd-tab" onClick={phase === 'done' ? simulate : slideIn} aria-label={phase === 'done' ? 'Replay the launch reveal' : 'Show the launch countdown'}>
        <ChevronLeft size={17} aria-hidden="true" /> {phase === 'done' ? 'Replay reveal' : left}
      </button>
    );
  }

  const secs = view === 'burst' ? 0 : Math.min(60, Math.max(0, Math.ceil((start + REVEAL_MS - now) / 1000)));
  // how much of the logo is drawn: done by the last second; frozen where Skip was pressed
  const drawn = Math.min(0.97, Math.max(0, ((burst ?? now) - start) / (REVEAL_MS - 1000)));
  return (
    <div ref={layer} className={`wl-cd is-${view}`} role="dialog" aria-modal="true" aria-label={revealing ? 'Launch reveal' : 'Launch countdown'} tabIndex={-1} onKeyDown={onKeyDown}>
      <PixelWall start={revealing ? start : null} burst={burst} />
      {revealing ? (
        <div className="wl-cd-glass is-big">
          {view === 'burst'
            ? <SketchLogoPlay ms={900} from={drawn} className="is-end" />
            : <SketchLogo t={drawn} />}
          <div className="wl-cd-side">
            <p className={`wl-cd-num ${secs <= 10 ? 'is-last' : ''}`} role="timer" aria-label={`${secs} seconds`}><span key={secs}>{secs}</span></p>
            <button type="button" className="wl-cd-btn" onClick={clearRest}>Skip <FastForward size={16} aria-hidden="true" /></button>
          </div>
        </div>
      ) : (
        <div className="wl-cd-glass">
          <SketchLogoPlay ms={3400} delay={500} />
          <p className="wl-cd-when">23 December, 7:45 PM IST</p>
          <h2>The new CipherSchools is almost here</h2>
          <div className="wl-cd-units" role="timer">
            {partsOf(start - now).map(([label, n]) => (
              <div key={label}>
                <strong>{[...pad(n)].map((ch, i) => <span key={`${i}${ch}`}>{ch}</span>)}</strong>
                <small>{label}</small>
              </div>
            ))}
          </div>
          <div className="wl-cd-btns">
            <button type="button" className="wl-cd-btn is-solid" onClick={slideAway}>Read the note <ArrowRight size={16} aria-hidden="true" /></button>
            {devTools && <button type="button" className="wl-cd-btn" onClick={simulate}><Play size={15} aria-hidden="true" /> Simulate launch</button>}
          </div>
        </div>
      )}
    </div>
  );
};

export default WaitlistCountdown;
