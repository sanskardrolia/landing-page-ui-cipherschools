import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import { loadFont as loadTight } from '@remotion/google-fonts/InterTight';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';

const latin = { subsets: ['latin'] };
export const HEAD = loadTight('normal', { weights: ['600', '700', '800'], ...latin }).fontFamily;
export const BODY = loadInter('normal', { weights: ['400', '500', '600', '700'], ...latin }).fontFamily;
export const MONO = loadMono('normal', { weights: ['400', '500', '700'], ...latin }).fontFamily;

export const C = {
  ink: '#14181E', ink2: '#1E242C', line2: '#343C47', paper: '#F7F5F2', white: '#fff', line: '#E6E1DA',
  o: '#F3912E', od: '#C2600A', peach: '#FDE6CD', mut: '#6B7280', green: '#15803D', greenBg: '#E8F7EE', greenHi: '#34C77B',
  red: '#D92D20', redBg: '#FDECEA'
};

export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const INOUT = Easing.bezier(0.76, 0, 0.24, 1);
export const IN = Easing.bezier(0.7, 0, 0.84, 0);
export const BACK = Easing.bezier(0.3, 1.55, 0.5, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };
/* progress 0→1 from frame a to b */
export const p = (f, a, b, easing = OUT) => interpolate(f, [a, b], [0, 1], { ...clamp, easing });
export const mix = (k, a, b) => a + (b - a) * k;
/* a value moved through keyframes [[frame, value], …], eased between each pair */
export const keys = (f, list, easing = INOUT) => {
  if (f <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (f <= list[i][0]) return mix(p(f, list[i - 1][0], list[i][0], easing), list[i - 1][1], list[i][1]);
  return list[list.length - 1][1];
};

/* Headline: words rise out of a mask, one after another. Lines are arrays of words;
   wrap a word in *stars* to colour it. `out` lifts it away again. */
export const Type = ({ lines, at = 0, out, size = 120, color = C.ink, accent = C.o, gap = 3, align = 'left', weight = 700, lh = 1.0, style }) => {
  const f = useCurrentFrame();
  let n = 0;
  return (
    <div style={{ fontFamily: HEAD, fontWeight: weight, fontSize: size, lineHeight: lh, letterSpacing: '-0.03em', color, textAlign: align, ...style }}>
      {lines.map((line, li) => (
        <div key={li} style={{ whiteSpace: 'nowrap' }}>
          {line.split(' ').map((raw, wi) => {
            const hot = raw.startsWith('*');
            const word = raw.replaceAll('*', '');
            const start = at + n++ * gap;
            const k = p(f, start, start + 26);
            const x = out === undefined ? 0 : p(f, out + wi * 1.5, out + 14 + wi * 1.5, IN);
            return (
              <span key={wi} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', padding: '0.08em 0.05em 0.2em', margin: '-0.08em -0.05em -0.2em', marginRight: '0.19em' }}>
                <span style={{ display: 'inline-block', color: hot ? accent : undefined, translate: `0 ${mix(k, 125, 0) - x * 125}%`, rotate: `${mix(k, 7, 0)}deg`, transformOrigin: '0 100%' }}>{word}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/* Whip pan: the content races in from one side and out of the other with motion blur.
   Grounds don't move, so the cut lands inside the blur. */
let uid = 0;
export const Whip = ({ dur, inn = true, out = true, axis = 'x', children }) => {
  const f = useCurrentFrame();
  const [id] = React.useState(() => `wb${++uid}`);
  const a = inn ? 1 - p(f, 0, 20, Easing.bezier(0.1, 0.9, 0.2, 1)) : 0;
  const b = out ? p(f, dur - 9, dur, Easing.bezier(0.6, 0, 1, 0.6)) : 0;
  const size = axis === 'x' ? 1920 : 1080;
  const d = a * size * 0.7 - b * size * 0.7;
  const blur = Math.max(a * 70, b * 80);
  return (
    <AbsoluteFill style={{ translate: axis === 'x' ? `${d}px 0` : `0 ${d}px`, filter: blur > 0.6 ? `url(#${id})` : undefined }}>
      {blur > 0.6 && <svg width="0" height="0" style={{ position: 'absolute' }}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={axis === 'x' ? `${blur} 0` : `0 ${blur}`} /></filter></svg>}
      {children}
    </AbsoluteFill>
  );
};

export const Ground = ({ color, children }) => <AbsoluteFill style={{ background: color, overflow: 'hidden' }}>{children}</AbsoluteFill>;

/* 3D camera over a scene */
export const Cam = ({ x = 0, y = 0, z = 1, rx = 0, ry = 0, rz = 0, children }) => (
  <AbsoluteFill style={{ perspective: 2200 }}>
    <AbsoluteFill style={{ transform: `scale(${z}) translate(${-x}px, ${-y}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

export const Win = ({ style, children }) => (
  <div style={{ background: '#fff', border: `1px solid ${C.line}`, borderRadius: 12, overflow: 'hidden', boxShadow: '0 2px 4px rgba(20,24,30,.05), 0 50px 100px -40px rgba(20,24,30,.35)', fontFamily: BODY, color: C.ink, ...style }}>{children}</div>
);

export const Btn = ({ solid, press = 0, children, style }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, height: 60, padding: '0 26px', whiteSpace: 'nowrap', fontFamily: BODY, fontWeight: 600, fontSize: 25, borderRadius: 6, color: solid ? '#fff' : C.ink, background: solid ? C.o : '#fff', border: `1.5px solid ${solid ? C.o : '#D9D4CC'}`, scale: String(1 - press * 0.07), ...style }}>{children}</span>
);

/* pointer moved through [frame, x, y]; clicks: frames where it presses */
export const Cursor = ({ path, clicks = [], size = 58 }) => {
  const f = useCurrentFrame();
  const x = keys(f, path.map(([t, a]) => [t, a]));
  const y = keys(f, path.map(([t, , b]) => [t, b]));
  const c = clicks.map((t) => f - t).find((d) => d >= -5 && d < 24);
  const press = c === undefined ? 0 : c < 0 ? (c + 5) / 5 : Math.max(0, 1 - c / 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 50 }}>
      {c >= 0 && <span style={{ position: 'absolute', left: -50, top: -50, width: 100, height: 100, borderRadius: 99, border: `5px solid ${C.o}`, scale: String(mix(p(c, 0, 22), 0.2, 1.1)), opacity: 1 - p(c, 4, 22) }} />}
      <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: 'absolute', left: -size * 0.14, top: -size * 0.1, scale: String(1 - press * 0.18), transformOrigin: '10% 10%', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.3))' }}>
        <path d="M3.5 2.5l16.5 8.2-7 2.1-2.6 7z" fill="#14181E" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  );
};
export const pressAt = (f, t) => (f < t - 5 || f > t + 9 ? 0 : f < t ? (f - t + 5) / 5 : 1 - (f - t) / 9);

export const Kobi = ({ size = 60, f = 0, style }) => (
  <Img src={staticFile('kobi.svg')} style={{ width: size, height: size, rotate: `${Math.sin(f / 14) * 5}deg`, scale: `1 ${1 + Math.sin(f / 9) * 0.03}`, flex: 'none', ...style }} />
);

/* the logo, traced from public/cipherschools-logo.png; k: 0→1 assembles it */
export const Logo = ({ size, k = 1, style }) => {
  const disc = p(k, 0, 0.45, BACK);
  const ring = p(k, 0.25, 0.8, OUT);
  const key = p(k, 0.6, 1, BACK);
  return (
    <svg width={size} height={size} viewBox="0 0 1024 1024" style={{ overflow: 'visible', ...style }}>
      <circle cx="511.5" cy="511.5" r="459.5" fill="#232932" style={{ scale: String(disc), transformOrigin: '511px 511px' }} />
      <g style={{ rotate: `${mix(ring, -200, 0)}deg`, transformOrigin: '511px 511px' }}>
        {/* the C, wiped on along its own arc */}
        <mask id="lg"><path d="M735 290A285 288 0 1 0 735 733" fill="none" stroke="#fff" strokeWidth="230" pathLength="1" strokeDasharray="1 1.2" strokeDashoffset={1 - ring} /></mask>
        <path mask={ring < 1 ? 'url(#lg)' : undefined} opacity={ring > 0 ? 1 : 0} d="M763 256A350 356 0 1 0 763 767L664 666A210.5 215 0 1 1 664 357Z" fill="#F3952F" stroke="#CF7D0E" strokeWidth="9" strokeLinejoin="round" />
      </g>
      <g fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" style={{ scale: String(key), transformOrigin: '780px 540px' }}>
        <path d="M797 314C822 357 845 408 846 436L738 470C734 446 720 410 704 384Z" />
        <path d="M743 498L854 467C858 500 858 552 849 585C837 630 804 692 781 711L738 688C760 650 782 606 785 579L734 577C741 556 743 530 743 498Z" />
      </g>
    </svg>
  );
};

/* ── Glass: blurs what is behind it, with a bright rim, a lit top edge and a
   streak of light that crosses once, starting at frame `shine`.
   Needs something behind it to blur, so pair it with <Light> or real content. ── */
const TINT = { light: 'rgba(255,255,255,.58)', dark: 'rgba(255,255,255,.09)', smoke: 'rgba(20,24,30,.58)' };
export const Glass = ({ tone = 'light', tint, radius = 10, blur = 26, sat = 1.5, shine, rim = 1, style, children }) => {
  const f = useCurrentFrame();
  const s = shine === undefined ? 0 : p(f, shine, shine + 64, INOUT);
  const lit = tone === 'light' ? [1, 0.35] : [0.6, 0.08];
  return (
    <div style={{ position: 'relative', borderRadius: radius, background: tint ?? TINT[tone], backdropFilter: `blur(${blur}px) saturate(${sat})`, boxShadow: `inset 0 1.5px 0 rgba(255,255,255,${lit[0] * 0.7}), inset 0 -20px 40px -24px rgba(255,255,255,${lit[0] * 0.3}), 0 50px 90px -40px rgba(10,13,17,.5)`, fontFamily: BODY, ...style }}>
      {children}
      <span style={{ position: 'absolute', inset: 0, borderRadius: radius, padding: 2.5, pointerEvents: 'none', opacity: rim, background: `linear-gradient(135deg, rgba(255,255,255,${lit[0]}), rgba(255,255,255,${lit[1]}) 38%, rgba(255,255,255,${lit[1] * 0.6}) 62%, rgba(255,255,255,${lit[0] * 0.8}))`, WebkitMask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)' }} />
      {s > 0 && s < 1 && <span style={{ position: 'absolute', inset: 0, borderRadius: radius, overflow: 'hidden', pointerEvents: 'none' }}><i style={{ position: 'absolute', top: '-30%', bottom: '-30%', width: '26%', left: `${mix(s, -40, 120)}%`, rotate: '16deg', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.18), transparent)' }} /></span>}
    </div>
  );
};

/* a soft pool of brand light that drifts behind the glass */
export const Light = ({ x, y, size = 700, color = C.o, o = 0.8, drift = 60, seed = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size, opacity: o, translate: `${Math.sin(f / 70 + seed) * drift}px ${Math.cos(f / 55 + seed) * drift}px`, background: `radial-gradient(circle, ${color} 0%, color-mix(in srgb, ${color} 78%, transparent) 20%, color-mix(in srgb, ${color} 42%, transparent) 38%, color-mix(in srgb, ${color} 14%, transparent) 54%, transparent 70%)` }} />;
};

/* One word at a time: it lands oversized with a ghosted edge, then keeps shrinking
   slowly, so it never sits still. Swap words with a hard cut between two Pops. */
export const Pop = ({ at = 0, from = 1.45, drift = 0.0016, size = 200, color = C.ink, weight = 700, origin = '50% 50%', style, children }) => {
  const f = useCurrentFrame();
  const s = (t) => mix(p(t, at, at + 24), from, 1) * (1 - Math.max(0, t - at) * drift);
  const speed = Math.abs(s(f - 1) - s(f));
  return (
    <div style={{ position: 'relative', whiteSpace: 'nowrap', fontFamily: HEAD, fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing: '-0.03em', color, ...style }}>
      {speed > 0.006 && [1, 2, 3].map((j) => <div key={j} style={{ position: 'absolute', inset: 0, textAlign: 'inherit', opacity: 0.26 - j * 0.05, scale: String(s(f) + speed * j * 0.55), transformOrigin: origin }}>{children}</div>)}
      <div style={{ scale: String(s(f)), transformOrigin: origin }}>{children}</div>
    </div>
  );
};

/* Moves its content along path(frame) → [x, y, scale?, scaleX?] and blurs it along
   the direction of travel, only as much as it is really moving. */
export const Move = ({ path, amount = 0.42, style, children }) => {
  const f = useCurrentFrame();
  const [id] = React.useState(() => `mv${++uid}`);
  const [x, y, s = 1, sx = 1] = path(f);
  const [px, py] = path(f - 1);
  const bx = Math.min(90, Math.abs(x - px) * amount);
  const by = Math.min(90, Math.abs(y - py) * amount);
  const on = bx > 0.8 || by > 0.8;
  return (
    <div style={{ translate: `${x}px ${y}px`, scale: `${s * sx} ${s}`, filter: on ? `url(#${id})` : undefined, ...style }}>
      {on && <svg width="0" height="0" style={{ position: 'absolute' }}><filter id={id} x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={`${bx} ${by}`} /></filter></svg>}
      {children}
    </div>
  );
};

/* Matched cut: enter still moving the way the last shot left, leave speeding up.
   from/to are the travel directions, e.g. [-1, 0] is leftwards. */
const LAND = Easing.bezier(0.08, 0.82, 0.17, 1);
const LEAVE = Easing.bezier(0.7, 0, 1, 0.65);
export const travel = (dur, from, to, inn = 16, out = 11) => (t) => {
  const a = from ? 1 - p(t, -2, inn, LAND) : 0;
  const b = to ? p(t, dur - out, dur, LEAVE) : 0;
  return [(from?.[0] ?? 0) * -a * 1250 + (to?.[0] ?? 0) * b * 1250, (from?.[1] ?? 0) * -a * 760 + (to?.[1] ?? 0) * b * 760];
};

/* A ring of square pixels that bursts outwards from (x, y) inside a w × h box */
export const Burst = ({ at, x, y, w, h, cell = 30, dur = 50, color = C.o }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > dur) return null;
  const reach = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 160;
  const r = p(f, 0, dur, Easing.bezier(0.15, 0.7, 0.4, 1)) * reach;
  const band = mix(p(f, 0, dur), 60, 210);
  const cells = [];
  for (let j = 0; j * cell < h; j++) for (let i = 0; i * cell < w; i++) {
    const d = Math.hypot((i + 0.5) * cell - x, (j + 0.5) * cell - y);
    const e = 1 - Math.abs(d - r) / band;
    const n = random(`b${i}-${j}`);
    if (e > 0 && e > n * 0.85) cells.push(<rect key={`${i}-${j}`} x={i * cell + 1} y={j * cell + 1} width={cell - 2} height={cell - 2} fill={n > 0.8 ? '#fff' : n > 0.25 ? color : C.od} opacity={Math.min(1, e * 1.8)} />);
  }
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {[0.42, 0.6, 0.78].map((k, i) => <circle key={k} cx={x} cy={y} r={r * k} fill="none" stroke={color} strokeWidth={10 - i * 2} opacity={0.32 * (1 - f / dur)} />)}
      {cells}
    </svg>
  );
};
