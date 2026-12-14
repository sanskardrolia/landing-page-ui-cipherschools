import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Crosshair, Hash, Heart, RotateCcw, Timer } from 'lucide-react';
import AiOrb from '../components/AiOrb';

/* ══════════════════════════════════════════════════════════════
   Small games for the workspace setup screen (DashboardWorkspaceBoot).
   The learner picks one: Bug squash, Tic-tac-toe against Kobi, or
   Bug blaster (a shooter). Each keeps its own best score.
   Styles: .wsg-* in DashboardWorkspaceBoot.css.
   ══════════════════════════════════════════════════════════════ */

const readNum = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch { return 0; } };
const saveBest = (k, setBest, s) => setBest((b) => {
  if (s <= b) return b;
  try { localStorage.setItem(k, String(s)); } catch { /* storage off */ }
  return s;
});

const BugIcon = ({ size = 26 }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
    <g stroke="#7F1D1D" strokeWidth="1.6" strokeLinecap="round" fill="none">
      <path d="M10 14 5 11" /><path d="M22 14 27 11" /><path d="M10 20 5 21" /><path d="M22 20 27 21" /><path d="M10 25 6 28" /><path d="M22 25 26 28" />
    </g>
    <ellipse cx="16" cy="19" rx="7.5" ry="9" fill="#E5484D" />
    <path d="M16 11v16.5" stroke="#9F1F23" strokeWidth="1.1" />
    <circle cx="16" cy="9" r="3.6" fill="#1F2937" />
  </svg>
);

/* ── 1. Bug squash: bugs pop up on the field; click them ── */

const SQUASH_BEST = 'cs_ws_bug_best';
const ROUND = 30; // seconds a round lasts

const BugSquash = ({ head }) => {
  const [phase, setPhase] = useState('idle'); // idle | play | over
  const [bug, setBug] = useState(null); // { x, y, key }
  const [pops, setPops] = useState([]);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(ROUND);
  const [best, setBest] = useState(() => readNum(SQUASH_BEST));
  const scoreRef = useRef(0);
  const leftRef = useRef(ROUND);
  const timers = useRef([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  const spawn = useCallback(() => {
    const key = Date.now();
    setBug({ x: 8 + Math.random() * 84, y: 14 + Math.random() * 72, key });
    const stay = Math.max(650, 1300 - scoreRef.current * 35); // quicker as you score
    timers.current.push(setTimeout(() => setBug((b) => (b?.key === key ? null : b)), stay));
  }, []);

  useEffect(() => {
    if (phase !== 'play' || bug) return undefined;
    const t = setTimeout(spawn, 250 + Math.random() * 400);
    return () => clearTimeout(t);
  }, [phase, bug, spawn]);

  useEffect(() => {
    if (phase !== 'play') return undefined;
    const t = setInterval(() => {
      leftRef.current -= 1;
      setLeft(leftRef.current);
      if (leftRef.current > 0) return;
      clearInterval(t);
      clear();
      setBug(null);
      setPhase('over');
      saveBest(SQUASH_BEST, setBest, scoreRef.current);
    }, 1000);
    return () => clearInterval(t);
  }, [phase]);
  useEffect(() => clear, []);

  const start = () => {
    clear();
    scoreRef.current = 0;
    leftRef.current = ROUND;
    setScore(0); setLeft(ROUND); setBug(null); setPops([]); setPhase('play');
  };
  const squash = () => {
    if (!bug) return;
    scoreRef.current += 1;
    setScore(scoreRef.current);
    const pop = { x: bug.x, y: bug.y, key: bug.key };
    setPops((p) => [...p.slice(-5), pop]);
    timers.current.push(setTimeout(() => setPops((p) => p.filter((q) => q.key !== pop.key)), 600));
    setBug(null);
  };

  return (
    <>
      {head(
        <span className="wsg-stats" aria-live="polite">
          <b>{score}</b>
          {phase === 'play' ? <span className="wsg-clock"><Timer size={13} /> {left}s</span> : <span>Best {best}</span>}
        </span>
      )}
      <div className={`wsg-field ${phase === 'play' ? 'is-live' : ''}`}>
        {bug && (
          <button key={bug.key} type="button" className="wsg-bug" style={{ left: `${bug.x}%`, top: `${bug.y}%` }} onClick={squash} aria-label="Squash the bug">
            <BugIcon />
          </button>
        )}
        {pops.map((p) => <span key={p.key} className="wsg-pop" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">+1</span>)}
        {phase !== 'play' && (
          <div className="wsg-cover">
            {phase === 'over' && <strong>{score} squashed{score > 0 && score >= best ? ' · new best!' : ''}</strong>}
            {phase === 'idle' && <span>Click the bugs before they hide. They get faster.</span>}
            <button type="button" className="dx-btn dx-btn-primary" onClick={start}>
              {phase === 'over' ? <><RotateCcw size={15} /> Play again</> : 'Play · 30s'}
            </button>
          </div>
        )}
      </div>
    </>
  );
};

/* ── 2. Tic-tac-toe against Kobi: you are X and go first ── */

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winnerOf = (b) => {
  for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return { who: b[a], line: [a, c, d] };
  return b.every(Boolean) ? { who: 'draw', line: [] } : null;
};
// Kobi plays well but not perfectly: win, block, then centre or a corner, sometimes a random square
const kobiMove = (b) => {
  const free = b.map((v, i) => (v ? null : i)).filter((i) => i !== null);
  const finish = (mark) => free.find((i) => { const t = [...b]; t[i] = mark; return winnerOf(t)?.who === mark; });
  const win = finish('O'); if (win !== undefined) return win;
  const block = finish('X'); if (block !== undefined) return block;
  if (Math.random() < 0.25) return free[Math.floor(Math.random() * free.length)];
  if (!b[4]) return 4;
  const corners = [0, 2, 6, 8].filter((i) => !b[i]);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return free[Math.floor(Math.random() * free.length)];
};

const TicTacToe = ({ head }) => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [tally, setTally] = useState({ you: 0, kobi: 0, draw: 0 });
  const [thinking, setThinking] = useState(false);
  const result = winnerOf(board);

  const play = (i) => {
    if (board[i] || result || thinking) return;
    const next = [...board]; next[i] = 'X';
    setBoard(next);
    const r = winnerOf(next);
    if (r) { setTally((t) => ({ ...t, [r.who === 'X' ? 'you' : 'draw']: t[r.who === 'X' ? 'you' : 'draw'] + 1 })); return; }
    setThinking(true);
    setTimeout(() => {
      const after = [...next]; after[kobiMove(next)] = 'O';
      setBoard(after);
      setThinking(false);
      const r2 = winnerOf(after);
      if (r2) setTally((t) => ({ ...t, [r2.who === 'O' ? 'kobi' : 'draw']: t[r2.who === 'O' ? 'kobi' : 'draw'] + 1 }));
    }, 450);
  };
  const again = () => { setBoard(Array(9).fill(null)); setThinking(false); };

  const status = result
    ? (result.who === 'X' ? 'You win!' : result.who === 'O' ? 'Kobi wins this one' : "It's a draw")
    : thinking ? 'Kobi is thinking…' : 'Your turn · you are X';

  return (
    <>
      {head(
        <span className="wsg-stats" aria-live="polite">
          <span>You <b>{tally.you}</b></span>
          <span>Kobi <b>{tally.kobi}</b></span>
          <span>Draw <b>{tally.draw}</b></span>
        </span>
      )}
      <div className="wsg-field wsg-ttt-field">
        <div className="wsg-ttt" role="grid" aria-label="Tic-tac-toe board">
          {board.map((v, i) => (
            <button
              key={i}
              type="button"
              className={`wsg-cell ${v ? `is-${v.toLowerCase()}` : ''} ${result?.line.includes(i) ? 'is-win' : ''}`}
              onClick={() => play(i)}
              disabled={!!v || !!result || thinking}
              aria-label={v ? `Square ${i + 1}: ${v === 'X' ? 'you' : 'Kobi'}` : `Square ${i + 1}: empty`}
            >
              {v === 'X' && <span className="wsg-x" />}
              {v === 'O' && <span className="wsg-o" />}
            </button>
          ))}
        </div>
        <div className="wsg-ttt-side">
          <span className="wsg-ttt-kobi"><AiOrb size={26} still thinking={thinking} /> {status}</span>
          {result && <button type="button" className="dx-btn dx-btn-primary" onClick={again}><RotateCcw size={15} /> Play again</button>}
        </div>
      </div>
    </>
  );
};

/* ── 3. Bug blaster: move the ship, it fires on its own; stop the bugs reaching the bottom ── */

const BLAST_BEST = 'cs_ws_blast_best';
const LIVES = 3;

const Ship = () => (
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    <path d="M16 3 26 27l-10-5-10 5z" fill="var(--accent)" />
    <path d="M16 11v9" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const BugBlaster = ({ head }) => {
  const [phase, setPhase] = useState('idle'); // idle | play | over
  const fresh = () => ({ ship: 50, shots: [], bugs: [], hits: [], score: 0, lives: LIVES, keys: {}, spawnIn: 600, fireIn: 0, id: 0 });
  const [view, setView] = useState(fresh); // a copy of the game state, drawn each frame
  const [best, setBest] = useState(() => readNum(BLAST_BEST));
  const field = useRef(null);
  const g = useRef(null);

  const start = () => {
    g.current = fresh();
    setView(g.current);
    setPhase('play');
    field.current?.focus();
  };

  useEffect(() => {
    if (phase !== 'play') return undefined;
    let raf = 0;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = g.current;
      if (s.keys.ArrowLeft) s.ship = Math.max(5, s.ship - 70 * dt);
      if (s.keys.ArrowRight) s.ship = Math.min(95, s.ship + 70 * dt);
      // the ship fires on its own
      s.fireIn -= dt * 1000;
      if (s.fireIn <= 0) { s.shots.push({ x: s.ship, y: 84, id: s.id++ }); s.fireIn = 330; }
      // bugs drop in, faster as you score
      s.spawnIn -= dt * 1000;
      if (s.spawnIn <= 0) {
        s.bugs.push({ x: 6 + Math.random() * 88, y: -6, v: 14 + s.score * 0.9 + Math.random() * 6, id: s.id++ });
        s.spawnIn = Math.max(420, 1000 - s.score * 22);
      }
      s.shots.forEach((b) => { b.y -= 130 * dt; });
      s.bugs.forEach((b) => { b.y += b.v * dt; });
      // hits
      s.bugs = s.bugs.filter((b) => {
        const shot = s.shots.find((t) => Math.abs(t.x - b.x) < 5.5 && Math.abs(t.y - b.y) < 8);
        if (!shot) return true;
        s.shots = s.shots.filter((t) => t !== shot);
        s.score += 1;
        s.hits.push({ x: b.x, y: b.y, at: now, id: b.id });
        return false;
      });
      // bugs that reach the bottom cost a life
      const through = s.bugs.filter((b) => b.y >= 96).length;
      if (through) { s.lives -= through; s.bugs = s.bugs.filter((b) => b.y < 96); }
      s.shots = s.shots.filter((t) => t.y > -4);
      s.hits = s.hits.filter((h) => now - h.at < 500);
      if (s.lives <= 0) {
        s.lives = 0;
        setView({ ...s });
        setPhase('over');
        saveBest(BLAST_BEST, setBest, s.score);
        return;
      }
      setView({ ...s, shots: [...s.shots], bugs: [...s.bugs], hits: [...s.hits] });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const aim = (e) => {
    if (phase !== 'play' || !field.current || !g.current) return;
    const r = field.current.getBoundingClientRect();
    g.current.ship = Math.min(95, Math.max(5, ((e.clientX - r.left) / r.width) * 100));
  };
  const onKey = (e, down) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    if (g.current) g.current.keys[e.key] = down;
  };
  const s = view;

  return (
    <>
      {head(
        <span className="wsg-stats" aria-live="polite">
          <b>{s.score}</b>
          {phase === 'play'
            ? <span className="wsg-lives" aria-label={`${s.lives} lives left`}>{Array.from({ length: LIVES }, (_, i) => <Heart key={i} size={13} className={i < s.lives ? 'is-on' : ''} />)}</span>
            : <span>Best {best}</span>}
        </span>
      )}
      <div
        ref={field}
        className={`wsg-field wsg-blast ${phase === 'play' ? 'is-live' : ''}`}
        tabIndex={0}
        onPointerMove={aim}
        onPointerDown={aim}
        onKeyDown={(e) => onKey(e, true)}
        onKeyUp={(e) => onKey(e, false)}
        aria-label="Bug blaster. Move with the mouse, a finger or the arrow keys."
      >
        {phase !== 'idle' && (
          <>
            {s.bugs.map((b) => <span key={b.id} className="wsg-fall" style={{ left: `${b.x}%`, top: `${b.y}%` }}><BugIcon size={24} /></span>)}
            {s.shots.map((t) => <span key={t.id} className="wsg-shot" style={{ left: `${t.x}%`, top: `${t.y}%` }} />)}
            {s.hits.map((h) => <span key={h.id} className="wsg-boom" style={{ left: `${h.x}%`, top: `${h.y}%` }} />)}
            <span className="wsg-ship" style={{ left: `${s.ship}%` }}><Ship /></span>
          </>
        )}
        {phase !== 'play' && (
          <div className="wsg-cover">
            {phase === 'over' && <strong>{s.score} blasted{s.score > 0 && s.score >= best ? ' · new best!' : ''}</strong>}
            {phase === 'idle' && <span>Move with the mouse, a finger or ← →. It fires on its own. Three bugs through and it's over.</span>}
            <button type="button" className="dx-btn dx-btn-primary" onClick={start}>
              {phase === 'over' ? <><RotateCcw size={15} /> Play again</> : 'Play'}
            </button>
          </div>
        )}
      </div>
    </>
  );
};

/* ── The picker ── */

const GAMES = [
  { id: 'squash', name: 'Bug squash', blurb: 'Click fast · 30s', Icon: () => <BugIcon size={22} />, Game: BugSquash },
  { id: 'ttt', name: 'Tic-tac-toe', blurb: 'Beat Kobi', Icon: () => <Hash size={20} />, Game: TicTacToe },
  { id: 'blast', name: 'Bug blaster', blurb: 'Shoot them down', Icon: () => <Crosshair size={20} />, Game: BugBlaster },
];

const WorkspaceGames = () => {
  const [pick, setPick] = useState(null);
  const game = GAMES.find((x) => x.id === pick);

  if (!game) {
    return (
      <div className="wsg">
        <div className="wsg-head"><h3>Play a game while you wait?</h3></div>
        <div className="wsg-pick">
          {GAMES.map(({ id, name, blurb, Icon }) => (
            <button key={id} type="button" className="wsg-tile" onClick={() => setPick(id)}>
              <span className="wsg-tile-ic"><Icon /></span>
              <b>{name}</b>
              <span>{blurb}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const { Game, name } = game;
  const head = (stats) => (
    <div className="wsg-head">
      <button type="button" className="wsg-back" onClick={() => setPick(null)} aria-label="Pick another game"><ArrowLeft size={15} /></button>
      <h3>{name}</h3>
      {stats}
    </div>
  );
  return <div className="wsg"><Game key={game.id} head={head} /></div>;
};

export default WorkspaceGames;
