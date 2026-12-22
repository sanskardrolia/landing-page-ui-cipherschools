import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, History, Sparkles } from 'lucide-react';
import AiOrb from '../components/AiOrb';
import { useAiCredits } from '../utils/aiCredits';
import { FREE_KOBI_CREDITS, KOBI_CREDITS } from '../data/planRows';

/* ══════════════════════════════════════════════════════════════
   Top bar › Kobi A.I. credits: Kobi's face and the credits left,
   next to the notifications bell. The drop-down shows the plan's
   credits (left, used, total) and today's allowance.
   Every question to Kobi uses 1 credit (lecture player + problem page).
   Free preview has no plan credits: today's allowance and "Get a plan".
   ══════════════════════════════════════════════════════════════ */

const fmt = (n) => n.toLocaleString('en-IN');
// pill: 19,980 → "19.9k" so it stays narrow; under 1,000 shows the number
const short = (n) => (n >= 1000 ? `${(Math.floor(n / 100) / 10).toLocaleString('en-IN')}k` : String(n));

const KobiMenu = ({ ctx }) => {
  const ai = useAiCredits();
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey); };
  }, [open]);

  const plan = ctx.preview ? FREE_KOBI_CREDITS : KOBI_CREDITS[ctx.planId] || 0;
  const left = plan ? Math.max(0, plan - ai.usedTotal) : ai.left;
  const pct = plan ? Math.round((left / plan) * 100) : Math.round((ai.left / ai.total) * 100);
  const close = () => setOpen(false);

  return (
    <div className="dx-kobi" ref={wrap}>
      <button
        type="button"
        className={`dx-kobi-pill ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Kobi A.I. credits: ${fmt(left)} left`}
        title="Kobi A.I. credits"
      >
        <AiOrb size={18} still />
        <strong>{short(left)}</strong>
      </button>

      {open && (
        <div className="dx-kobi-pop" role="dialog" aria-label="Kobi A.I. credits">
          <div className="dx-kobi-head">
            <AiOrb size={40} />
            <span>
              <strong>{fmt(left)}</strong>
              <small>{plan ? `of ${fmt(plan)} Kobi A.I. credits left` : `of ${ai.total} free credits left today`}</small>
            </span>
          </div>
          <span className="dx-kobi-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>

          {plan > 0 && (
            <dl className="dx-kobi-stats">
              <div><dt>Used so far</dt><dd>{fmt(ai.usedTotal)}</dd></div>
              <div><dt>Used today</dt><dd>{ai.used} of {ai.total}</dd></div>
            </dl>
          )}
          <p className="dx-kobi-note">Each question to Kobi uses 1 credit, in Video or Practice. Proctored tests and mock interviews are on us.</p>
          <Link to="/dashboard/kobi-credits" className="dx-kobi-hist" onClick={close}><History size={14} /> View credit history</Link>

          {!ctx.preview ? (
            <Link to="/dashboard/content" className="dx-kobi-go" onClick={close}>Ask Kobi in a lecture <ArrowRight size={14} /></Link>
          ) : (
            <button type="button" className="dx-kobi-go is-upgrade" onClick={() => { close(); ctx.openUpgrade(); }}>
              <Sparkles size={14} /> Get a plan for {fmt(KOBI_CREDITS.starter)}+ credits
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default KobiMenu;
