import { useEffect, useState } from 'react';
import { ArrowRight, Check, Flame, Lock, Minus, ShieldCheck, Sparkles, X, Zap } from 'lucide-react';
import { planById } from '../data/upgrade';
import { FREE_COMPARE, PLAN_COL, PLAN_COMPARE as COMPARE, VALUE_INFO } from '../data/planRows';
import InfoTip from '../components/InfoTip';
import { plansIncluding } from '../utils/preview';
import { NEW_YEAR_OFFER, offerApplies } from '../data/offer';
import { useCheckout } from '../checkout/checkoutContext';

/* ══════════════════════════════════════════════════════════════
   Preview mode pop-up: shown when a guest taps anything locked.
   Same offer as the pricing page: the free Starter column (what they
   have now) beside Core and Plus. Ultra is hidden there, so also here.
   Plus is pre-selected; buying goes to the normal purchase flow.
   ══════════════════════════════════════════════════════════════ */

const ICONS = { starter: Zap, plus: Flame };
const IDS = ['starter', 'plus'];

const Cell = ({ label, v }) => (v === true
  ? <Check size={16} className="dx-pv-yes" aria-label="Included" />
  : v === false
    ? <Minus size={16} className="dx-pv-no" aria-label="Not included" />
    : typeof v === 'string' && v.startsWith('Limited')
      ? <span className="dx-pv-limited">{v}</span>
      : <span className="dx-pv-val">{v}{VALUE_INFO[label]?.[v] && <InfoTip info={VALUE_INFO[label][v]} />}</span>);

const DashboardPreviewPlans = ({ mod, onClose }) => {
  const { openCheckout } = useCheckout();
  const plans = IDS.map(planById);
  const [selected, setSelected] = useState('plus');
  const plan = planById(selected);
  const offer = offerApplies(selected, false); // guests only see this pop-up, so they have no plan

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const includedIn = mod && plansIncluding(mod).includes('starter') ? 'Core and Plus' : 'Plus';
  const title = mod ? `Unlock ${mod.title}` : 'Choose your plan';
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
              {mod ? `Included in ${includedIn}.` : 'Everything you see in this dashboard unlocks with a plan.'}
              {isTrack && ' You pick one Full Stack track, MERN or JFS, at checkout.'}
            </p>
          </div>
          <button type="button" className="dx-icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>

        <div className="dx-pv-scroll">
          <table className="dx-pv-table" style={{ '--n': plans.length + 1 }}>
            <colgroup><col className="dx-pv-col-label" /><col />{plans.map((p) => <col key={p.id} />)}</colgroup>
            <thead>
              <tr>
                <th scope="col" className="dx-pv-corner">Compare plans</th>
                <th scope="col"><span className="dx-pv-head is-free"><span className="dx-pv-head-name"><Sparkles size={15} /> Starter</span></span></th>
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
                <tr className="dx-pv-group"><th scope="rowgroup" colSpan={plans.length + 2}>{group}</th></tr>
                {rows.map(([label, note, v, ai]) => (
                  <tr key={label}>
                    <th scope="row">{label}{ai && <span className="dx-pv-ai">AI</span>}{note && <small>{note}</small>}</th>
                    <td className="is-free"><Cell label={label} v={FREE_COMPARE[label] ?? false} /></td>
                    {plans.map((p) => (
                      <td key={p.id} className={selected === p.id ? 'is-sel' : ''} onClick={() => setSelected(p.id)}>
                        <Cell label={label} v={v[PLAN_COL[p.id]]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
            <tfoot>
              <tr>
                <th scope="row"><ShieldCheck size={14} /> 7-day money-back guarantee</th>
                <td className="is-free">
                  <span className="dx-pv-price is-free"><span>
                    <strong>₹0</strong>
                    <span className="dx-pv-price-off">Free forever</span>
                    <span className="dx-pv-price-sub">What you have now</span>
                  </span></span>
                </td>
                {plans.map((p) => (
                  <td key={p.id} className={selected === p.id ? 'is-sel' : ''}>
                    <button type="button" className="dx-pv-price" aria-pressed={selected === p.id} onClick={() => setSelected(p.id)}>
                      <span className="dx-upg-radio" aria-hidden="true" />
                      <span>
                        <strong>{p.monthlyPriceFormatted}<small>/month</small></strong>
                        <span className="dx-pv-price-off"><s>{p.originalPrice}</s> {p.discount}</span>
                        <span className="dx-pv-price-sub"><span className="dx-pv-ba">Only if billed </span><b>{p.priceFormatted}</b><span className="dx-pv-ba"> annually</span><span className="dx-pv-yr">/yr</span></span>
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
          {offer ? (
            <span className="dx-pv-sel"><b>{NEW_YEAR_OFFER.code}</b> applied · {selected === NEW_YEAR_OFFER.planId ? `free for ${NEW_YEAR_OFFER.months} months` : `free upgrade to Plus for ${NEW_YEAR_OFFER.months} months`}</span>
          ) : <span className="dx-pv-sel">{plan.name} · {plan.monthlyPriceFormatted}/month, only if billed {plan.priceFormatted} annually <s>{plan.originalPrice}</s> <b>{plan.discount}</b></span>}
          <button type="button" className="dx-btn dx-btn-primary" onClick={buy}>
            Get {plan.name}{!offer && ` · ${plan.priceFormatted}`} <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPreviewPlans;
