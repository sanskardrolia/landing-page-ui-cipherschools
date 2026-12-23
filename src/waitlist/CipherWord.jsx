import { useEffect, useRef, useState } from 'react';

/* A word with some letters swapped for symbols (H&*K). Once per page
   load, when it is first in view, the whole word scrambles like a cipher and
   settles left to right. It waits while the countdown layer covers the note.
   The settled letters hold the width, so the line around it never moves. */
const GLYPHS = '#$*!?+=</>{}[]01^'; // no wide ones (@ % &): they would overlap over a narrow letter
const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
const TICK_MS = 55;
const HOLD = 6; // ticks of full scramble before the first letter settles
const STEP = 3; // ticks between one letter settling and the next
const WAIT = 14; // ticks before it starts, so the note has faded in

const CipherWord = ({ text, delay = 0 }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(null); // scrambled letters; null at rest

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const busy = HOLD + text.length * STEP;
    let tick = -WAIT - delay;
    let id = 0;
    const step = () => {
      if (ref.current.closest('[inert]')) return; // the countdown is in front
      tick += 1;
      if (tick < 0) return;
      if (tick < busy) setShown([...text].map((_, i) => (tick < HOLD + i * STEP ? glyph() : null)));
      else { setShown(null); clearInterval(id); seen.disconnect(); }
    };
    // runs only while the word is on screen
    const seen = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (e.isIntersecting) id = setInterval(step, TICK_MS);
      else setShown(null);
    });
    seen.observe(ref.current);
    return () => { seen.disconnect(); clearInterval(id); };
  }, [text, delay]);

  return (
    <span ref={ref} className="wl-cipher" role="img" aria-label={text}>
      {[...text].map((ch, i) => (
        <span key={i} className={`${/[a-z]/i.test(ch) ? '' : 'is-sym'} ${shown?.[i] ? 'is-on' : ''}`} data-g={shown?.[i] ?? ''}>{ch}</span>
      ))}
    </span>
  );
};

export default CipherWord;
