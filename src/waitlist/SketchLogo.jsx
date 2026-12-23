import { useEffect, useState } from 'react';

/* ══════════════════════════════════════════════════════════════
   The CipherSchools logo as a technical drawing on white: guide lines,
   exact outline, parallel lines that thicken into solid colour, then the
   finished logo.
   Shapes are traced from /cipherschools-logo.png (1024 × 1024); redraw
   them if the logo changes. t: 0 empty → 1 finished logo.
   ══════════════════════════════════════════════════════════════ */

const DISC = 'M511.5 52A459.5 459.5 0 1 0 511.5 971A459.5 459.5 0 1 0 511.5 52Z';
const C = 'M763 256A350 356 0 1 0 763 767L664 666A210.5 215 0 1 1 664 357Z';
const KEY_TOP = 'M797 314C822 357 845 408 846 436L738 470C734 446 720 410 704 384Z';
const KEY_LOW = 'M743 498L854 467C858 500 858 552 849 585C837 630 804 692 781 711L738 688C760 650 782 606 785 579L734 577C741 556 743 530 743 498Z';

const HATCH = 64; // gap between the colouring lines

const part = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
const Line = ({ d, k, ...rest }) => <path d={d} pathLength="1" strokeDasharray="1 1.1" strokeDashoffset={1 - k} opacity={k > 0 ? 1 : 0} {...rest} />;

const SketchLogo = ({ t, className = '' }) => {
  const outline = 1 - part(t, 0.93, 1);
  const fill = part(t, 0.52, 0.94);
  return (
    <svg className={`wl-sk ${className}`} viewBox="0 0 1024 1024" role="img" aria-label="CipherSchools">
      <defs>
        <pattern id="wl-sk-hatch" width={HATCH} height={HATCH} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={HATCH} height={fill * (HATCH + 1)} fill="#fff" />
        </pattern>
        <mask id="wl-sk-fill" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
          <rect width="1024" height="1024" fill="url(#wl-sk-hatch)" />
        </mask>
      </defs>
      {/* construction lines */}
      <g className="wl-sk-guide" opacity={part(t, 0, 0.01) * outline}>
        <path d="M511.5 0V1024M0 511.5H1024M150 150L874 874M150 874L874 150" />
        <circle cx="517" cy="511.5" r="284" />
      </g>
      {fill > 0 && (
        <g mask={t < 0.94 ? 'url(#wl-sk-fill)' : undefined}>
          <path d={DISC} fill="#232932" />
          <path d={C} fill="#F3952F" stroke="#CF7D0E" strokeWidth="9" strokeLinejoin="round" />
          <path d={KEY_TOP} fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
          <path d={KEY_LOW} fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
        </g>
      )}
      <g className="wl-sk-line" opacity={outline}>
        <Line d={DISC} k={part(t, 0.005, 0.2)} />
        <Line d={C} k={part(t, 0.18, 0.4)} className="is-c" />
        <Line d={KEY_TOP} k={part(t, 0.39, 0.45)} />
        <Line d={KEY_LOW} k={part(t, 0.44, 0.52)} />
      </g>
    </svg>
  );
};

/* Plays by itself, once, over `ms`; finishes from wherever `from` is */
export const SketchLogoPlay = ({ ms, delay = 0, from = 0, className }) => {
  const [still] = useState(() => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [t, setT] = useState(still ? 1 : from);
  useEffect(() => {
    if (still) return undefined;
    let raf = 0;
    const began = performance.now() + delay;
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - began) / ms));
      setT(from + (1 - from) * k);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [still, ms, delay, from]);
  return <SketchLogo t={t} className={className} />;
};

export default SketchLogo;
