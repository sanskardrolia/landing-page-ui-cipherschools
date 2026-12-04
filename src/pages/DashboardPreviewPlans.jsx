import { useEffect, useState } from 'react';
import { ArrowRight, Check, Crown, Flame, Lock, Minus, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import { planById } from '../data/upgrade';
import { PLAN_COMPARE as COMPARE } from '../data/planRows';
import { plansIncluding } from '../utils/preview';
import { useCheckout } from '../checkout/checkoutContext';

/* ══════════════════════════════════════════════════════════════
   Preview mode pop-up: shown when a guest taps anything locked.
   Lists the plans that include what they tapped (or all plans),
   with Plus pre-selected when it qualifies, and sends them to the
   normal purchase flow (details form → payment).
   ══════════════════════════════════════════════════════════════ */

const ICONS = { starter: Zap, plus: Flame, compete: Crown };
const ALL = ['starter', 'plus', 'compete'];

const Cell = ({ v }) => (v === true
  ? <Check size={16} className="dx-pv-yes" aria-label="Included" />
  : v === false
    ? <Minus size={16} className="dx-pv-no" aria-label="Not included" />
    : <span className="dx-pv-val">{v}</span>);

const DashboardPreviewPlans = ({ mod, target, onClose }) => {
  const { openCheckout } = useCheckout();
  const ids = mod ? plansIncluding(mod) : target ? ALL.slice(ALL.indexOf(target)) : ALL;
  const plans = ids.map(planById);
  const [selected, setSelected] = useState(ids.includes('plus') ? 'plus' : ids[0]);
  const plan = planById(selected);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const names = plans.map((p) => p.name);
  const includedIn = names.length === 3 ? 'every plan' : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]} only`;
  const title = mod ? `Unlock ${mod.title}` : target === 'compete' ? 'Unlock with Ultra' : 'Choose your plan';
  const isTrack = !!mod?.track; // a Full Stack track (MERN / JFS) of Development

  const buy = () => {
    onClose();
    openCheckout(selected);
  };

  return (
    <div className="dx-dialog-backdrop">
      <div className="dx-dialog dx-pv" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="dx-dialog-head">
          <div>
            <span className="dx-pv-kicker">{mod ? <><Lock size={13} /> Locked in preview</> : <><Sparkles size={13} /> Unlock the full dashboard</>}</span>
            <h2>{title}</h2>
            <p className="dx-muted dx-small">
              {mod || target === 'compete' ? `Included in ${includedIn}.` : 'Everything you see in this dashboard unlocks with a plan.'}
              {isTrack && ' Plus includes one Full Stack track, Ultra includes both.'}
            </p>
          </div>
          <button type="button" className="dx-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div className="dx-pv-scroll">
          <table className="dx-pv-table" style={{ '--n': plans.length }}>
            <colgroup><col className="dx-pv-col-label" />{plans.map((p) => <col key={p.id} />)}</colgroup>
            <thead>
              <tr>
                <th scope="col" className="dx-pv-corner">Compare plans</th>
                {plans.map((p) => {
                  const Icon = ICONS[p.id];
                  return (
                    <th key={p.id} scope="col" className={selected === p.id ? 'is-sel' : ''}>
                      <button type="button" className="dx-pv-head" aria-pressed={selected === p.id} onClick={() => setSelected(p.id)}>
                        <span className="dx-pv-head-name"><Icon size={15} /> {p.name}</span>
                        {p.isPopular && <em className="dx-pv-pop">Popular</em>}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            {COMPARE.map(({ group, rows }) => (
              <tbody key={group}>
                <tr className="dx-pv-group"><th scope="rowgroup" colSpan={plans.length + 1}>{group}</th></tr>
                {rows.map(([label, note, v, ai]) => (
                  <tr key={label}>
                    <th scope="row">{label}{ai && <span className="dx-pv-ai">AI</span>}{note && <small>{note}</small>}</th>
                    {plans.map((p) => (
                      <td key={p.id} className={selected === p.id ? 'is-sel' : ''} onClick={() => setSelected(p.id)}>
                        <Cell v={v[ALL.indexOf(p.id)]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
            <tfoot>
              <tr>
                <th scope="row"><ShieldCheck size={14} /> 7-day money-back guarantee</th>
                {plans.map((p) => (
                  <td key={p.id} className={selected === p.id ? 'is-sel' : ''}>
                    <button type="button" className="dx-pv-price" aria-pressed={selected === p.id} onClick={() => setSelected(p.id)}>
                      <span className="dx-upg-radio" aria-hidden="true" />
                      <span>
                        <strong>{p.priceFormatted}<small>/yr</small></strong>
                        <span className="dx-pv-price-off"><s>{p.originalPrice}</s> {p.discount}</span>
                        <span className="dx-pv-price-sub"><span className="dx-pv-ba">Billed annually · </span>{p.monthlyPriceFormatted}/mo</span>
                      </span>
                    </button>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="dx-dialog-actions">
          <button type="button" className="dx-btn dx-btn-ghost" onClick={onClose}>Keep exploring</button>
          <span className="dx-pv-sel">{plan.name} · {plan.priceFormatted} billed annually <s>{plan.originalPrice}</s> <b>{plan.discount}</b> · only {plan.monthlyPriceFormatted}/mo</span>
          <button type="button" className="dx-btn dx-btn-primary" onClick={buy}>
            Get {plan.name} · {plan.priceFormatted} <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPreviewPlans;
