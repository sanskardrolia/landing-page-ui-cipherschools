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

const LAUNCH_AT = Date.parse('2026-12-24T18:00:00+05:30');
// "24 December, 6:00 PM IST": written from LAUNCH_AT, so the two always match
const LAUNCH_LABEL = `${new Date(LAUNCH_AT).toLocaleDateString('en-US', { day: 'numeric', timeZone: 'Asia/Kolkata' })} ${new Date(LAUNCH_AT).toLocaleDateString('en-US', { month: 'long', timeZone: 'Asia/Kolkata' })}, ${new Date(LAUNCH_AT).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })} IST`;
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

/* ── The pixel wall: one canvas, white square tiles with a slow soft shadow ── */
const noise = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/* stage: size of the countdown in the middle. Its tiles stay and are the last to go
   (only in the finish), so the dark numbers never sit on the note's text. */
const buildTiles = (w, h, stage) => {
  const size = Math.max(22, Math.round(Math.sqrt((w * h) / 1300)));
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const far = Math.hypot(cols, rows) / 2;
  const tiles = Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols;
    const y = Math.floor(i / cols);
    const dx = (x + 0.5) * size - w / 2;
    const dy = (y + 0.5) * size - h / 2;
    const dist = Math.hypot(dx, dy) / size / far;
    const seed = noise(i);
    // an oval around the countdown with a loose, scattered edge, so it never reads as a box
    const reach = Math.abs(dx / (stage.w / 2 + size)) ** 2.6 + Math.abs(dy / (stage.h / 2 + size)) ** 2.6;
    const middle = reach < 1 + seed * 0.9;
    // scattered, but the further from the countdown, the sooner a tile goes
    return { x, y, dist, seed, middle, rank: noise(i + 9973) * 0.55 - Math.min(1, reach / 9) * 0.45, at: 0.975 + seed * 0.02 };
  });
  const outer = tiles.filter((t) => !t.middle).sort((a, b) => a.rank - b.rank);
  outer.forEach((t, i) => { t.at = (i / outer.length) * 0.9; });
  return { size, tiles };
};

/* live: { start: reveal start or null while counting, burst: time Skip or zero cleared the rest } */
const PixelWall = ({ start, burst }) => {
  const ref = useRef(null);
  const live = useRef({ start, burst });
  const refit = useRef(null);
  useEffect(() => { live.current = { start, burst }; }, [start, burst]);
  useEffect(() => { refit.current?.(); }, [start]); // the 60-second stage has its own size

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
      let fall = 0.035; // how long one tile takes to go, as a share of the whole reveal
      if (cut) { gone += (1.2 - gone) * Math.min(1, (now - cut) / (BURST_MS - 300)); fall = 0.16; }
      const beat = from === null || still ? -1 : ((now - from) % 1000) / 1000 * 1.35; // a ring of light every second
      const { size, tiles } = wall;
      g.globalAlpha = 1;
      g.clearRect(0, 0, c.width, c.height);
      tiles.forEach(({ x, y, dist, seed, at }) => {
        const k = gone > at ? (gone - at) / fall : 0; // 0 in place → 1 gone
        if (k >= 1) return;
        // paper white, with a slow soft shadow moving across it so the pixels show
        const wave = 0.5 + 0.5 * Math.sin(x * 0.1 + t * 0.35 + Math.sin(y * 0.15 - t * 0.25) * 1.5);
        const ring = beat < 0 ? 0 : Math.max(0, 1 - Math.abs(dist - beat) * 6) * 14;
        const v = Math.round(255 - seed * (5 + wave * 13) - ring * 0.6);
        const s = Math.ceil(size * (1 - k * k * 0.35));
        g.globalAlpha = 1 - k; // tiles fade as they go
        g.fillStyle = `rgb(${v},${v},${Math.min(255, v + 1)})`;
        g.fillRect(x * size + (size - s) / 2, y * size + (size - s) / 2, s, s);
      });
    };
    const fit = () => {
      c.width = c.clientWidth; c.height = c.clientHeight;
      const el = c.parentElement.querySelector('.wl-cd-stage');
      wall = buildTiles(c.width, c.height, { w: el.offsetWidth, h: el.offsetHeight });
      draw();
    };
    refit.current = fit;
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
        <div className="wl-cd-stage is-big">
          {view === 'burst'
            ? <SketchLogoPlay ms={900} from={drawn} className="is-end" />
            : <SketchLogo t={drawn} />}
          <div className="wl-cd-side">
            <p className={`wl-cd-num ${secs <= 10 ? 'is-last' : ''}`} role="timer" aria-label={`${secs} seconds`}><span key={secs}>{secs}</span></p>
            <button type="button" className="wl-cd-btn" onClick={clearRest}>Skip <FastForward size={16} aria-hidden="true" /></button>
          </div>
        </div>
      ) : (
        <div className="wl-cd-stage">
          <SketchLogoPlay ms={3400} delay={500} />
          <p className="wl-cd-when">{LAUNCH_LABEL}</p>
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
