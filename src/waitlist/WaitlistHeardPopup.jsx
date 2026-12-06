import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import WaitlistSource from './WaitlistSource';

/* ══════════════════════════════════════════════════════════════
   The pop-up right after Join, before the price guess:
   "Where did you hear about us?" (required). Continue joins and
   moves on to the guess; ×, Esc or a click outside goes back to
   the join form without joining.
   ══════════════════════════════════════════════════════════════ */

const WaitlistHeardPopup = ({ onClose, onConfirm }) => {
  const [source, setSource] = useState(null);
  const [error, setError] = useState(false);
  const card = useRef(null);
  const closeRef = useRef(onClose);
  const ok = !!source && (source.id !== 'other' || !!source.detail);

  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  // once on open: lock the page scroll, focus the dialog, Esc goes back to the form
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => card.current?.focus(), 60);   // the dialog itself, so no answer looks pre-picked
    const onKey = (e) => { if (e.key === 'Escape') closeRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, []);

  const confirm = () => {
    if (!ok) { setError(true); document.getElementById(source?.id === 'other' ? 'wl-src-other' : 'wl-src-first')?.focus(); return; }
    onConfirm(source);
  };

  return (
    <div className="wl-heard" role="presentation" onMouseDown={(e) => { if (!card.current?.contains(e.target)) onClose(); }}>
      <div className="wl-heard-card" ref={card} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="wl-heard-h">
        <button type="button" className="wl-heard-x" onClick={onClose} aria-label="Close"><X size={16} /></button>
        <p className="wl-heard-kicker">Almost in</p>
        <h3 id="wl-heard-h" className="wl-heard-h">Where did you hear about us?</h3>
        <p className="wl-heard-sub">Pick one and we&apos;ll save your spot.</p>
        <WaitlistSource value={source} error={error} hideLabel onChange={(v) => { setSource(v); setError(false); }} />
        <button type="button" className={`wl-heard-go ${ok ? '' : 'is-off'}`} onClick={confirm} aria-disabled={!ok}>
          Continue <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default WaitlistHeardPopup;
