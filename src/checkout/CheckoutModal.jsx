import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Crown, Flame, Gift, Loader2, Lock, RotateCcw, ShieldCheck, Tag, Users, Wallet, Zap } from 'lucide-react';
import { CheckoutContext } from './checkoutContext';
import { payWithRazorpay, paymentMethod } from './razorpay';
import { checkCoupon, checkReferral } from './codes';
import { NEW_YEAR_OFFER, offerApplies } from '../data/offer';
import { getEnrollment, saveEnrollment } from '../utils/enrollment';
import { readWallet, spendWallet, walletBalance } from '../utils/wallet';
import { DEV_TRACKS, DEV_TRACK_LABELS } from '../data/learnerModules';
import { PLAN_ORDER, isUpgrade, planById, planSlug, upgradeQuote } from '../data/upgrade';
import './CheckoutModal.css';

/* ══════════════════════════════════════════════════════════════
   Checkout page: /checkout?plan=core|plus|ultra[&from=core|plus][&code=COUPON]
   Full screen (no site navbar), opened from every "buy / upgrade" button.
   It collects only who is buying. Razorpay's own window takes the
   payment, so there is no UPI / card / bank form here.
   While the New Year offer runs it is applied here for every new learner
   and can't be removed; someone who picked Core is moved up to Plus.
   ══════════════════════════════════════════════════════════════ */

const PLAN_ICONS = { starter: Zap, plus: Flame, compete: Crown };
const EMPTY = { name: '', phone: '', email: '' };

const validate = (f) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Enter your full name';
  if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = 'Enter a valid 10-digit mobile number';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Enter a valid email address';
  return e;
};

const Field = ({ label, error, children }) => (
  <label className={`ck-field ${error ? 'has-error' : ''}`}>
    <span className="ck-label">{label}</span>
    {children}
    {error && <span className="ck-error">{error}</span>}
  </label>
);

const rupees = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

/* One code row: input + Apply, or the applied code with Remove (`locked`: no Remove) */
const CodeRow = ({ Icon, label, placeholder, applied, check, onApply, onRemove, disabled, locked }) => {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const apply = () => {
    if (!value.trim()) return;
    const r = check(value);
    if (!r.ok) { setError(r.error); return; }
    setError('');
    setValue('');
    onApply(r);
  };
  return (
    <div className="ck-code">
      <span className="ck-code-label"><Icon size={13} /> {label}</span>
      {applied ? (
        <div className="ck-code-applied">
          <span><b>{applied.code}</b> · {applied.label}</span>
          {locked
            ? <span className="ck-code-auto"><Lock size={12} /> Auto-applied</span>
            : <button type="button" onClick={onRemove} disabled={disabled}>Remove</button>}
        </div>
      ) : (
        <div className={`ck-code-input ${error ? 'has-error' : ''}`}>
          <input
            type="text" value={value} placeholder={placeholder} disabled={disabled}
            onChange={(e) => { setValue(e.target.value.toUpperCase()); setError(''); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}
          />
          <button type="button" onClick={apply} disabled={disabled || !value.trim()}>Apply</button>
        </div>
      )}
      {error && <span className="ck-error">{error}</span>}
    </div>
  );
};

const CheckoutDialog = ({ request, code, onClose }) => {
  const navigate = useNavigate();
  const [enrollment] = useState(getEnrollment);
  const upgradeFrom = request.upgradeFrom && enrollment?.planId === request.upgradeFrom ? request.upgradeFrom : null;

  const { planId, offer, pickedId } = request; // offer: applied for them and locked · pickedId: the plan they chose, if we moved them up
  const [form, setForm] = useState(() => ({ ...EMPTY, ...(enrollment?.learner || {}) }));
  const [devTrack, setDevTrack] = useState(enrollment?.devTrack || null);
  const [agreed, setAgreed] = useState(false);
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | paying | success | failed
  const [payError, setPayError] = useState('');
  const [txnId, setTxnId] = useState('');
  const couponCheck = (raw) => checkCoupon(raw, { planId, upgradeFrom, hasPlan: !!enrollment });
  // A code in the link (?code=) is applied on arrival, if it's valid here
  const [coupon, setCoupon] = useState(() => {
    const r = code ? couponCheck(code) : null;
    return r?.ok ? r : null;
  });
  const [referral, setReferral] = useState(null);
  // Wallet cash (from referrals): on by default when there is some; only enrolled learners have a wallet
  const [walletBal] = useState(() => (getEnrollment() ? walletBalance(readWallet()) : 0));
  const [useWalletCash, setUseWalletCash] = useState(true);
  const firstInput = useRef(null);

  const plan = planById(planId);
  const PlanIcon = PLAN_ICONS[planId] || Zap;
  const months = coupon?.months || 12;
  const isFreeOffer = !!coupon?.months; // the free offer covers it all, so no referral or wallet on top
  const quote = upgradeQuote(upgradeFrom, planId, undefined, months);
  const needsTrack = planId === 'plus';
  // coupon first, then the referral, never below zero
  const couponOff = coupon ? Math.min(coupon.off(quote.payable), quote.payable) : 0;
  const referralOff = referral && !isFreeOffer ? Math.min(referral.off(quote.payable - couponOff), quote.payable - couponOff) : 0;
  const afterCodes = quote.payable - couponOff - referralOff;
  const walletOff = walletBal > 0 && useWalletCash ? Math.min(walletBal, afterCodes) : 0;
  const total = afterCodes - walletOff;
  const totalLabel = rupees(total);
  const errors = validate(form);
  if (needsTrack && !devTrack) errors.devTrack = 'Choose MERN or JFS';
  if (!agreed) errors.agreed = 'Please accept to continue';
  const show = (k) => touched[k] && errors[k];

  const busy = status === 'paying';
  useEffect(() => { window.scrollTo(0, 0); firstInput.current?.focus({ preventScroll: true }); }, []);

  const set = (k, fmt = (v) => v) => (ev) => setForm((f) => ({ ...f, [k]: fmt(ev.target.value) }));
  const blur = (k) => () => setTouched((t) => ({ ...t, [k]: true }));

  const onPay = async (ev) => {
    ev.preventDefault();
    setTouched({ name: true, phone: true, email: true, devTrack: true, agreed: true });
    if (Object.keys(errors).length) return;
    setStatus('paying');
    setPayError('');
    const learner = { ...form, name: form.name.trim(), email: form.email.trim() };
    try {
      // Fully covered by wallet cash: nothing to charge, so no payment window
      const { paymentId } = total === 0 ? { paymentId: `${isFreeOffer ? 'FREE' : 'WALLET'}-${Date.now().toString(36).toUpperCase()}` } : await payWithRazorpay({
        amount: total,
        description: `${plan.name} · 12 months${upgradeFrom ? ' (upgrade)' : ''}`,
        prefill: { name: learner.name, email: learner.email, contact: learner.phone },
        notes: { plan: plan.id, ...(needsTrack ? { track: devTrack } : {}), ...(coupon ? { coupon: coupon.code } : {}), ...(referral ? { referral: referral.code } : {}), ...(walletOff ? { wallet: walletOff } : {}) }
      });
      if (walletOff) spendWallet(walletOff, `${plan.name}${upgradeFrom ? ' upgrade' : ' plan'} · checkout`, paymentId);
      // how they paid (UPI / card): wallet cash-outs go back to that same account
      const payMethod = total === 0 ? null : await paymentMethod(paymentId);
      saveEnrollment({
        planId: plan.id,
        planName: plan.name,
        durationLabel: isFreeOffer ? `${months} Months free` : plan.durationLabel,
        ...(isFreeOffer ? { accessMonths: months } : {}),
        amount: totalLabel,
        txnId: paymentId,
        ...(coupon ? { coupon: coupon.code } : {}),
        ...(referralOff ? { referral: referral.code } : {}),
        ...(walletOff ? { walletUsed: walletOff } : {}),
        ...(payMethod ? { payMethod } : {}),
        paidAt: new Date().toISOString(), // validity (12 months, or accessMonths) counts from here and resets on upgrade
        learner: { ...(enrollment?.learner || {}), ...learner },
        ...(needsTrack ? { devTrack } : enrollment?.devTrack ? { devTrack: enrollment.devTrack } : {}),
        ...(upgradeFrom ? { upgradedFrom: upgradeFrom } : {})
      });
      setTxnId(paymentId);
      setStatus('success');
    } catch (err) {
      setStatus('failed');
      setPayError(err.message === 'dismissed' ? 'Payment was cancelled. You can try again.' : err.message);
    }
  };

  const goDashboard = () => navigate('/dashboard', { replace: true });

  return (
    <div className="ck-page">
      <header className="ck-topbar">
        <Link to="/" className="ck-brand" aria-label="CipherSchools home">
          <img src="/cipherschools-logo.png" alt="" width="26" height="26" />
          <span>CipherSchools</span>
        </Link>
        <span className="ck-topbar-secure"><Lock size={13} /> Secure checkout</span>
        {status !== 'success' && (
          <button type="button" className="ck-back" onClick={onClose} disabled={busy}><ArrowLeft size={16} /> Back</button>
        )}
      </header>
      <main className="ck-dialog" aria-label="Checkout">

        {status === 'success' ? (
          <div className="ck-success">
            <CheckCircle2 size={44} className="ck-success-icon" />
            <h2>{upgradeFrom ? `You're now on ${plan.name}` : isFreeOffer ? `${plan.name} is yours, free` : 'Payment successful'}</h2>
            <p className="ck-muted">Welcome to {plan.name}, {form.name.trim().split(' ')[0]}! Your access is active till {quote.validTillLabel}.</p>
            <dl className="ck-receipt">
              <div><dt>Amount paid</dt><dd>{totalLabel}</dd></div>
              {walletOff > 0 && <div><dt>Paid from wallet</dt><dd>{rupees(walletOff)}</dd></div>}
              <div><dt>{isFreeOffer ? 'Reference' : 'Payment ID'}</dt><dd>{txnId}</dd></div>
              <div><dt>Receipt sent to</dt><dd>{form.email}</dd></div>
            </dl>
            <button type="button" className="ck-btn" onClick={goDashboard}>Go to my dashboard <ArrowRight size={16} /></button>
          </div>
        ) : (
          <form className="ck-form" onSubmit={onPay} noValidate>
            {/* ── Left: who is buying ── */}
            <section className="ck-left">
              <span className="ck-dots" aria-hidden="true" />
              <span className="ck-eyebrow"><Lock size={12} /> Secure checkout</span>
              <h2 className="ck-title">{upgradeFrom ? 'Upgrade your plan' : 'Checkout'}</h2>
              <p className="ck-sub">Your details for the receipt and your account.</p>
              <div className="ck-grid">
                <Field label="Name" error={show('name')}>
                  <input ref={firstInput} type="text" value={form.name} onChange={set('name')} onBlur={blur('name')} autoComplete="name" placeholder="Your full name" />
                </Field>
                <Field label="Phone" error={show('phone')}>
                  <div className="ck-phone">
                    <span>+91</span>
                    <input type="tel" inputMode="numeric" maxLength={10} value={form.phone} onChange={set('phone', (v) => v.replace(/\D/g, ''))} onBlur={blur('phone')} autoComplete="tel-national" placeholder="10-digit mobile" />
                  </div>
                </Field>
                <Field label="Email" error={show('email')}>
                  <input type="email" value={form.email} onChange={set('email')} onBlur={blur('email')} autoComplete="email" placeholder="you@example.com" />
                </Field>
              </div>
              <ul className="ck-trust" aria-label="Why it's safe to buy">
                <li><RotateCcw size={15} /> 7-day money-back</li>
                <li><Zap size={15} /> Instant access</li>
                <li><Users size={15} /> 1,20,000+ learners</li>
              </ul>
            </section>

            {/* ── Right: plan, codes, total, pay ── */}
            <aside className="ck-right">
              {pickedId && (
                <div className="ck-upgraded" role="status">
                  <Gift size={18} aria-hidden="true" />
                  <p>
                    <strong>We&apos;ve upgraded you to {plan.name}, free for {months} months</strong>
                    <span>You picked {planById(pickedId).name}. {plan.name} includes all of it, and more.</span>
                  </p>
                </div>
              )}
              <div className="ck-plan-card">
                <span className="ck-plan-stripes" aria-hidden="true" />
                <span className="ck-plan-icon"><PlanIcon size={18} /></span>
                <div className="ck-plan-info">
                  <span className="ck-plan-name">{plan.name}</span>
                  <span className="ck-plan-meta">
                    {upgradeFrom
                      ? <>Upgrade from {planById(upgradeFrom).name} · 12 months</>
                      : isFreeOffer
                        ? <>Free for {months} months · till {quote.validTillLabel}</>
                        : <>Billed annually · only {plan.monthlyPriceFormatted}/mo</>}
                  </span>
                </div>
              </div>

              {needsTrack && (
                <div className={`ck-track ${show('devTrack') ? 'has-error' : ''}`}>
                  <span className="ck-label">Full Stack track</span>
                  <div className="ck-seg" role="radiogroup" aria-label="Full Stack track">
                    {DEV_TRACKS.map((t) => (
                      <button key={t} type="button" role="radio" aria-checked={devTrack === t} className={devTrack === t ? 'is-on' : ''} onClick={() => setDevTrack(t)} title={DEV_TRACK_LABELS[t]}>
                        {t.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  {show('devTrack') && <span className="ck-error">{errors.devTrack}</span>}
                </div>
              )}

              <div className="ck-codes">
                <CodeRow Icon={Tag} label="Coupon code" placeholder="Enter coupon" applied={coupon} check={couponCheck} onApply={setCoupon} onRemove={() => setCoupon(null)} disabled={busy} locked={offer} />
                {!isFreeOffer && <CodeRow Icon={Users} label="Referral code" placeholder="Friend's code" applied={referral} check={checkReferral} onApply={setReferral} onRemove={() => setReferral(null)} disabled={busy} />}
              </div>

              {walletBal > 0 && !isFreeOffer && (
                <label className={`ck-wallet ${useWalletCash ? 'is-on' : ''}`}>
                  <input type="checkbox" checked={useWalletCash} onChange={(e) => setUseWalletCash(e.target.checked)} disabled={busy} />
                  <span className="ck-wallet-ico"><Wallet size={16} /></span>
                  <span className="ck-wallet-text"><strong>Use wallet cash</strong><small>{rupees(walletBal)} available from referrals</small></span>
                  <b>−{rupees(Math.min(walletBal, afterCodes))}</b>
                </label>
              )}

              <dl className="ck-lines">
                {isFreeOffer ? (
                  <div><dt>{plan.name} · {months} months</dt><dd>Free</dd></div>
                ) : upgradeFrom ? (
                  <>
                    <div><dt>{plan.name} · 12 months</dt><dd>{quote.priceLabel}</dd></div>
                    <div className="is-save"><dt>{planById(upgradeFrom).name} plan credit</dt><dd>−{quote.creditLabel}</dd></div>
                  </>
                ) : (
                  <>
                    <div><dt>{plan.name} · 12 months</dt><dd>{quote.listLabel}</dd></div>
                    <div className="is-save"><dt>Launch offer · {plan.discount}</dt><dd>−{quote.discountLabel}</dd></div>
                  </>
                )}
                {coupon && !isFreeOffer && <div className="is-save"><dt>Coupon {coupon.code}</dt><dd>−{rupees(couponOff)}</dd></div>}
                {referral && !isFreeOffer && <div className="is-save"><dt>Referral {referral.code}</dt><dd>−{rupees(referralOff)}</dd></div>}
                {walletOff > 0 && <div className="is-save"><dt>Wallet cash</dt><dd>−{rupees(walletOff)}</dd></div>}
                <div className="ck-total"><dt>Total</dt><dd>{totalLabel}</dd></div>
              </dl>

              <label className={`ck-agree ${show('agreed') ? 'has-error' : ''}`}>
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                <span>I agree to the CipherSchools Terms of Service and the <a href="/contact/refund" target="_blank" rel="noopener noreferrer">7-day refund policy</a>.</span>
              </label>

              {status === 'failed' && <p className="ck-pay-error" role="alert">{payError}</p>}

              <div className="ck-paybar">
              <button type="submit" className="ck-btn ck-pay" disabled={busy}>
                {busy
                  ? <><Loader2 size={16} className="ck-spin" /> Opening secure payment…</>
                  : isFreeOffer
                    ? <>Get {plan.name} free for {months} months <ArrowRight size={15} /></>
                  : (total === 0
                    ? <><Wallet size={15} /> {upgradeFrom ? 'Upgrade' : 'Get plan'} with wallet</>
                    : <><Lock size={15} /> {upgradeFrom ? 'Upgrade' : 'Pay'} {totalLabel}</>)}
              </button>
              <p className="ck-secure">
                <ShieldCheck size={14} /> {isFreeOffer ? 'No payment needed' : total === 0 ? 'Paid in full from your wallet · nothing to charge' : 'Secured by Razorpay · UPI, cards, net banking'}
              </p>
              </div>
            </aside>
          </form>
        )}
      </main>
    </div>
  );
};

/* Slug or id in the URL → plan id (core → starter, ultra → compete) */
const planFromParam = (v) => (v ? PLAN_ORDER.find((id) => id === v || planSlug(id) === v) || null : null);

/* /checkout?plan=…&from=…  Back returns to the page that opened it (or /premium). */
export const CheckoutPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const picked = planFromParam(params.get('plan'));
  // Fixed on arrival: finishing checkout saves a plan, which must not change the page under them
  const [offer] = useState(() => offerApplies(picked, !!getEnrollment()));
  const planId = offer ? NEW_YEAR_OFFER.planId : picked;
  const fromId = planFromParam(params.get('from'));
  const back = useCallback(() => navigate(state?.back || '/premium'), [navigate, state]);
  if (!planId) return <Navigate to="/premium" replace />;
  const request = { planId, upgradeFrom: fromId && isUpgrade(fromId, planId) ? fromId : null, offer, pickedId: offer && picked !== planId ? picked : null };
  return <CheckoutDialog key={`${planId}:${fromId}`} request={request} code={offer ? NEW_YEAR_OFFER.code : params.get('code')} onClose={back} />;
};

/* Wraps the app. Any button calls useCheckout().openCheckout(planId, { upgradeFrom, code }) → /checkout */
export const CheckoutProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const here = `${location.pathname}${location.search}`;

  const openCheckout = useCallback((planId, opts = {}) => {
    if (!planById(planId)) return;
    const from = opts.upgradeFrom && isUpgrade(opts.upgradeFrom, planId) ? opts.upgradeFrom : null;
    navigate(`/checkout?plan=${planSlug(planId)}${from ? `&from=${planSlug(from)}` : ''}${opts.code ? `&code=${opts.code}` : ''}`, { state: { back: here } });
  }, [navigate, here]);

  const value = useMemo(() => ({ openCheckout }), [openCheckout]);
  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>;
};
