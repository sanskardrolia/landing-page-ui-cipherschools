import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';
import './InfoTip.css';

/* The i button beside a table value: opens on hover, focus or tap. The note is placed in
   <body> so the table or pop-up can't clip it, and is kept inside the screen on phones. */
const TIP_W = 290;
const InfoTip = ({ info }) => {
  const btn = useRef(null);
  const [pos, setPos] = useState(null);
  const id = useId();
  const show = () => {
    const r = btn.current.getBoundingClientRect();
    const top = btn.current.parentElement.getBoundingClientRect().top; // above the value itself, never over it
    const w = Math.min(TIP_W, window.innerWidth - 24);
    const mid = r.left + r.width / 2;
    const left = Math.min(Math.max(12, mid - w / 2), window.innerWidth - w - 12);
    const below = top < 230; // no room above (the site nav sits there)
    setPos({ width: w, left, '--tip-x': `${mid - left}px`, ...(below ? { top: r.bottom + 10 } : { bottom: window.innerHeight - top + 8 }) });
  };
  const hide = () => setPos(null);
  useEffect(() => {
    if (!pos) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setPos(null); } }; // closes the note, not the pop-up behind it
    const onDown = (e) => { if (!btn.current?.contains(e.target)) setPos(null); };
    const onScroll = () => setPos(null);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [pos]);
  return (
    <>
      <button ref={btn} type="button" className="pr-tip-btn" aria-label={`About ${info.title.toLowerCase()}`} aria-describedby={pos ? id : undefined}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(); }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') hide(); }}
        onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) show(); }} onBlur={hide} onClick={show}>
        <Info size={15} />
      </button>
      {pos && createPortal(
        <div id={id} role="tooltip" className={`pr-tip ${pos.top !== undefined ? 'is-below' : ''}`} style={pos}>
          <strong>{info.title}</strong>
          <p>{info.text}</p>
        </div>, document.body)}
    </>
  );
};

export default InfoTip;
