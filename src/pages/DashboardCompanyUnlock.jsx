import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Building2, Check, CircleCheck, Loader2, Lock, Sparkles, X } from 'lucide-react';
import { FREE_PROBLEMS } from '../data/freePractice';
import { COMPANY_PRICE, allCompaniesOpen, plusQuote, readCompanyUnlocks, rupees, unlockCompanies } from '../data/companyUnlock';

/* ══════════════════════════════════════════════════════════════
   /dashboard/practice/unlock — unlock company tags on free Practice
   ?c=Amazon,Google → pay ₹1,000/yr per company (Plus suggested from 2 on)
   ?plan=plus       → straight to the Plus upgrade (from a lock icon)
   DEMO: "Pay" only saves the companies in this browser.
   ══════════════════════════════════════════════════════════════ */

const PLUS_POINTS = ['Company tags on every problem', 'DSA Advanced and 6 job-ready modules', 'One Full Stack track: MERN or Java'];

/* how many free Practice problems each company asks */
const COUNTS = FREE_PROBLEMS.reduce((n, p) => { p.companies.forEach((c) => { n[c] = (n[c] || 0) + 1; }); return n; }, {});
const ALL_COMPANIES = Object.keys(COUNTS).sort((a, b) => COUNTS[b] - COUNTS[a] || a.localeCompare(b));

export const PlusCard = ({ ctx, compare, featured, onLeave }) => {
  const navigate = useNavigate();
  const quote = plusQuote(ctx);
  const goPlus = () => { onLeave?.(); return ctx.preview
    ? navigate('/premium/checkout/plus', { state: { fromPremiumCta: true } })
    : navigate('/premium/checkout/plus/payment', { state: { fromPremiumCta: true, details: ctx.enrollment.learner, upgradeFrom: ctx.planId } }); };
  return (
    <section className={`dx-card dx-cu-plus ${featured ? 'is-featured' : ''}`}>
      {compare && <span className="dx-cu-rec"><Sparkles size={12} /> Recommended</span>}
      <h2>{featured ? 'Unlock every company with Plus' : 'Get every company with Plus'}</h2>
      <p className="dx-cu-price">{quote.payableLabel}<small>/year</small></p>
      {compare && <p className="dx-cu-compare">All {ALL_COMPANIES.length} companies, not just {compare}</p>}
      {!ctx.preview && quote.credit > 0 && <p className="dx-muted dx-small">You only pay the difference from Core</p>}
      <ul className="dx-cu-points">
        {PLUS_POINTS.map((t) => <li key={t}><Check size={14} /> {t}</li>)}
      </ul>
      <button type="button" className={`dx-btn ${compare || featured ? 'dx-btn-primary' : 'dx-btn-ghost'} dx-cu-cta`} onClick={goPlus}>Upgrade to Plus</button>
    </section>
  );
};

/* The company basket + pay, with Plus suggested beside it from 2 companies on.
   Used on the unlock page and in the pop-up from Top Companies.
   done → `onFinish` (pop-up closes) or a link back to Practice (page). */
export const CompanyCheckout = ({ ctx, initial, onPaid, onFinish, onLeave }) => {
  const [owned] = useState(readCompanyUnlocks);
  const [list, setList] = useState(() => initial.filter((c) => COUNTS[c] && !owned[c]));
  const [pay, setPay] = useState('idle'); // idle · paying · done
  const [paid, setPaid] = useState([]);
  const total = list.length * COMPANY_PRICE;
  const addable = ALL_COMPANIES.filter((c) => !list.includes(c) && !owned[c]);

  const checkout = () => {
    setPay('paying');
    setTimeout(() => { unlockCompanies(list); setPaid(list); setPay('done'); onPaid?.(); }, 900);
  };

  if (pay === 'done') {
    return (
      <section className="dx-card dx-cu-done">
        <CircleCheck size={34} />
        <h2>{paid.join(' and ')} unlocked</h2>
        <p className="dx-muted">Their company tags now show on every Practice problem.</p>
        {onFinish
          ? <button type="button" className="dx-btn dx-btn-primary" onClick={onFinish}>Done</button>
          : <Link to="/dashboard/practice" className="dx-btn dx-btn-primary">Back to Practice</Link>}
      </section>
    );
  }
  if (!list.length) return <PlusCard ctx={ctx} featured onLeave={onLeave} />;

  return (
    <div className={`dx-cu-grid ${list.length > 1 ? 'has-rec' : ''}`}>
      <section className="dx-card dx-cu-cart">
        <h2>Unlock company questions</h2>
        <p className="dx-muted dx-small">See which problems each company asks. {rupees(COMPANY_PRICE)} per company, yearly.</p>

        <ul className="dx-cu-items">
          {list.map((c) => (
            <li key={c}>
              <span className="dx-cu-co"><Building2 size={15} /> {c}</span>
              <span className="dx-muted dx-small">{COUNTS[c]} question{COUNTS[c] === 1 ? '' : 's'}</span>
              <span className="dx-cu-amt">{rupees(COMPANY_PRICE)}</span>
              <button type="button" className="dx-icon-btn" onClick={() => setList((l) => l.filter((x) => x !== c))} aria-label={`Remove ${c}`}><X size={15} /></button>
            </li>
          ))}
        </ul>

        {addable.length > 0 && (
          <select className="dx-cu-add" value="" onChange={(e) => e.target.value && setList((l) => [...l, e.target.value])} aria-label="Add a company">
            <option value="">+ Add a company</option>
            {addable.map((c) => <option key={c} value={c}>{c} · {COUNTS[c]} question{COUNTS[c] === 1 ? '' : 's'}</option>)}
          </select>
        )}

        <div className="dx-cu-total">
          <span>Total</span>
          <strong>{rupees(total)}<small>/year</small></strong>
        </div>
        <button type="button" className={`dx-btn ${list.length > 1 ? 'dx-btn-ghost dx-cu-cta-alt' : 'dx-btn-primary'} dx-cu-cta`} onClick={checkout} disabled={pay === 'paying'}>
          {pay === 'paying' ? <><Loader2 size={15} className="dx-cu-spin" /> Processing</> : `Pay ${rupees(total)}`}
        </button>
        <p className="dx-muted dx-small dx-cu-fine">Renews yearly. Cancel anytime.</p>
      </section>

      {list.length > 1 && <PlusCard ctx={ctx} compare={`these ${list.length}`} onLeave={onLeave} />}
    </div>
  );
};

const DashboardCompanyUnlock = ({ ctx }) => {
  const [params] = useSearchParams();
  if (allCompaniesOpen(ctx)) return <Navigate to="/dashboard/practice" replace />;
  const initial = (params.get('c') || '').split(',').map((c) => c.trim()).filter(Boolean);

  return (
    <div className="dx-cu">
      <Link to="/dashboard/practice" className="dx-back-link"><ArrowLeft size={15} /> Practice</Link>
      {params.get('plan') === 'plus' || !initial.length ? (
        <div className="dx-cu-solo">
          <PlusCard ctx={ctx} featured />
          <p className="dx-cu-alt"><Lock size={13} /> Need just one company? <Link to="/dashboard/practice">Pick it in Top Companies</Link> for {rupees(COMPANY_PRICE)}/year</p>
        </div>
      ) : <CompanyCheckout ctx={ctx} initial={initial} />}
    </div>
  );
};

export default DashboardCompanyUnlock;
