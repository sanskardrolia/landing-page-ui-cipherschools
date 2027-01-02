import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BadgePercent, Check, ChevronDown, CircleCheck, ClipboardCheck, ListChecks, Clock, Crown, Eye,
  Flame, Gift, Info, Lock, Mic, Minus, PlayCircle, RefreshCw, ShieldCheck, Sparkles,
  Users, X, Zap
} from 'lucide-react';
import { getEnrollment } from '../utils/enrollment';
import { FREE_COMPARE, FREE_KOBI_CREDITS, KOBI_CREDITS, PLAN_COL, PLAN_COMPARE, VALUE_INFO } from '../data/planRows';
import { startPreview } from '../utils/preview';
import './PremiumPage.css';
import './PremiumRedesign.css';
import { NEW_YEAR_OFFER, newYearOfferLeft, offerApplies, useAppliedOffer } from '../data/offer';
import { useCheckout } from '../checkout/checkoutContext';
import InfoTip from '../components/InfoTip';
import { SiteFooter } from '../home/LandingFooter';
import OfferSticker from '../home/OfferSticker';

/* ── Topic lists shown in the (i) hover tooltip next to DSA ── */
const DSA_INFO_CORE = {
  title: 'Data Structure & Algorithms',
  topics: ['Arrays', 'Strings', 'Recursion', 'LinkedList', 'Stack', 'Queue', 'Tree', 'Binary Tree', 'Graph']
};
const DSA_INFO_PLUS = {
  title: 'Data Structure & Algorithms',
  topics: ['Arrays', 'Strings', 'Hashing', 'Recursion', 'LinkedList', 'Stack', 'Queue', 'Tree', 'Binary Tree', 'Heaps', 'Graph', 'Dynamic Programming']
};

/* ── Shared offering building blocks (module → sub-offerings tree) ── */
const aiAssistedTest = () => ({ text: 'AI Assisted Test', children: [{ text: 'Approach Based' }, { text: 'AI Literacy Based' }] });
const proctoredTest = () => ({ text: 'Proctored AI Assisted Test (Industry Standard)', children: [{ text: 'Debugging Test' }, { text: 'Vibe Coding Test' }] });
const GENERIC_AND_COMPANY = 'Test Type: Generic + Company Specific';
const recordedLectures = () => ({ text: 'Recorded Lectures' });

const dsaAdvancedModule = (info) => ({
  text: 'DSA Core + Advanced Module',
  info,
  children: [recordedLectures(), aiAssistedTest(), { text: GENERIC_AND_COMPANY }, { text: '1,200 DSA Questions + 20 new questions/mon' }]
});
const devopsModule = () => ({ text: 'DevOps & Cloud Computing Module', children: [recordedLectures()] });
const systemDesignModule = () => ({
  text: 'System Design Module',
  children: [
    recordedLectures(),
    { text: 'HLD System Design Practice (AI)' },
    { text: 'Interactive System Design Test (Proctored)' }
  ]
});
const genAiModule = () => ({ text: 'Generative A.I. Module', children: [recordedLectures()] });
const commBehaviouralModule = () => ({ text: 'Communication & Behavioural Module', children: [recordedLectures()] });

/* Plus includes ONE Full Stack track, picked at checkout */
const fullStackChoiceModule = () => ({
  text: 'Full Stack Development Module — choose MERN or JFS',
  children: [recordedLectures(), { text: 'Debugging Practice (AI)' }, { text: 'Feature Development Practice (AI)' }, proctoredTest(), { text: GENERIC_AND_COMPANY }]
});

/* Everything Plus adds on top of Core */
const plusOnlyModules = (info) => [
  dsaAdvancedModule(info),
  fullStackChoiceModule(),
  devopsModule(),
  systemDesignModule(),
  genAiModule(),
  commBehaviouralModule()
];

/* Ultra = every Plus module with higher limits, both Full Stack tracks, and the Ultra modules.
   `swap` replaces a Plus sub-line (by its text); `add` appends the Ultra allowance. */
const withHigherLimits = (mod, { swap = {}, add = [] } = {}) => ({
  ...mod,
  children: [
    ...(mod.children || []).map((c) => (swap[c.text] ? { ...c, text: swap[c.text] } : c)),
    ...add.map((text) => ({ text }))
  ]
});

const ultraModules = (info) => [
  withHigherLimits(dsaAdvancedModule(info), {
    swap: { '1,200 DSA Questions + 20 new questions/mon': '2,000 DSA Questions + 30 new questions/mon' }
  }),
  {
    text: 'Full Stack Development — both MERN & JFS',
    children: [recordedLectures(), { text: 'Debugging Practice (AI)' }, { text: 'Feature Development Practice (AI)' }, proctoredTest(), { text: 'Additional Proctored AI Assisted Tests (Debugging & Vibe Coding)' }]
  },
  withHigherLimits(devopsModule(), { add: ['More Cloud Sandbox Hours'] }),
  withHigherLimits(systemDesignModule(), { add: ['Additional Interactive System Design Tests (Proctored)'] }),
  withHigherLimits(genAiModule(), { add: ['Additional GenAI Project Reviews'] }),
  withHigherLimits(commBehaviouralModule(), { add: ['Additional 1:1 HR Mock Rounds'] }),
  {
    text: '1:1 Mentorship',
    children: [{ text: '3 meeting credits included' }, { text: 'Book a mentor for DSA, Development, System Design or Career' }, { text: 'Buy more credits any time' }]
  }
];

/* ── 12-Month Commitment Plans Data (50% launch discount) ── */
export const PLANS_12M_DATA = [
  {
    id: 'starter',
    name: 'Core',
    isPopular: false,
    duration: '12m',
    durationMonths: 12,
    durationLabel: '12 Months',
    commitmentText: 'with a commitment of 12 months',
    price: 3500, // 50% off ₹7,000/yr · ~₹292/mo billed annually
    priceFormatted: '₹3,500',
    monthlyPrice: 292,
    monthlyPriceFormatted: '₹292',
    originalPrice: '₹7,000',
    originalMonthlyPrice: '₹583',
    discount: '50% OFF',
    period: 'mon',
    dailyCost: 10,
    dailyText: '~₹10 / day',
    chaiComparison: 'Barely ₹10 a day! Cheaper than any tapri chai ☕',
    pitch: 'Full 365-day placement runway. Master foundational CS & DSA with zero pressure.',
    accentColor: '#3B82F6',
    extensionCost: 99,
    extensionFormatted: '₹99/mon',
    features: [
      {
        text: 'Computer Fundamentals Module',
        children: [recordedLectures(), { text: 'Operating System' }, { text: 'Computer Networks' }, { text: 'OOPs & Programming Language' }]
      },
      { text: 'DBMS Module', children: [recordedLectures()] },
      {
        text: 'Data Structures & Algorithms Module',
        info: DSA_INFO_CORE,
        children: [
          recordedLectures(),
          aiAssistedTest(),
          { text: 'Test Type: Generic' },
          { text: '600 DSA Questions' },
          { text: 'Company Specific Tests', excluded: true }
        ]
      },
      { text: 'Generic Mock Interview' },
    ],
    ctaText: 'Choose 1-Year Core',
    ctaVariant: 'outline'
  },
  {
    id: 'plus',
    name: 'Plus',
    isPopular: true,
    duration: '12m',
    durationMonths: 12,
    durationLabel: '12 Months',
    commitmentText: 'with a commitment of 12 months',
    price: 4500, // 50% off ₹9,000/yr · ₹375/mo billed annually
    priceFormatted: '₹4,500',
    monthlyPrice: 375,
    monthlyPriceFormatted: '₹375',
    originalPrice: '₹9,000',
    originalMonthlyPrice: '₹750',
    discount: '50% OFF',
    period: 'mon',
    dailyCost: 12,
    dailyText: '~₹12 / day',
    chaiComparison: 'Less than 1 single cup of canteen tea ☕',
    pitch: 'A full year of 100+ proctored tests, system design & AI mock interview feedback.',
    accentColor: '#F3912E',
    extensionCost: 200,
    extensionFormatted: '₹200/mon',
    inheritedLabel: 'All in Core, plus:',
    features: [
      ...plusOnlyModules(DSA_INFO_PLUS),
      { text: 'Company Specific Mock Interview' },
    ],
    ctaText: 'Claim 1-Year Plus Access',
    ctaVariant: 'primary'
  },
  {
    id: 'compete',
    name: 'Ultra',
    isPopular: false,
    duration: '12m',
    durationMonths: 12,
    durationLabel: '12 Months',
    commitmentText: 'with a commitment of 12 months',
    price: 7000, // 50% off ₹14,000/yr · ~₹583/mo billed annually
    priceFormatted: '₹7,000',
    monthlyPrice: 583,
    monthlyPriceFormatted: '₹583',
    originalPrice: '₹14,000',
    originalMonthlyPrice: '₹1,167',
    discount: '50% OFF',
    period: 'mon',
    dailyCost: 19,
    dailyText: '~₹19 / day',
    chaiComparison: 'Just 1 tapri tea with a friend ☕',
    pitch: 'The gold-standard 365-day placement program covering every FAANG & Tier-1 assessment.',
    accentColor: '#10B981',
    extensionCost: 280,
    extensionFormatted: '₹280/mon',
    inheritedLabel: 'All in Plus, with higher limits:',
    // Ultra = Plus with higher limits + both tracks + Ultra modules (see ultraModules)
    features: [
      ...ultraModules(DSA_INFO_PLUS),
      { text: 'Company Specific Mock Interview' },
    ],
    ctaText: 'Go All-In for 1 Year',
    ctaVariant: 'slate'
  }
];

/* URL slug for each checkout-able plan id (Core's internal id is 'starter') */
export const PLAN_SLUGS = { starter: 'core', plus: 'plus', compete: 'ultra' };
const PLAN_RANK = ['starter', 'plus', 'compete']; // Core → Plus → Ultra

/* ── Recursive offering tree: module → sub-offerings (excluded state inherits downward) ── */
export const FeatureTree = ({ nodes, level = 0, excluded = false }) => (
  <ul className={level === 0 ? 'plan-features-list' : 'feature-children'}>
    {nodes.map((node, idx) => {
      const isExcluded = excluded || !!node.excluded;
      if (node.header !== undefined) {
        return (
          <li key={idx} className="feature-group">
            {node.header && <div className="feature-group-label">{node.header}</div>}
            <FeatureTree nodes={node.items} level={0} excluded={node.excluded} />
          </li>
        );
      }
      return (
        <li
          key={idx}
          className={`feature-item feature-level-${level} ${isExcluded ? 'feat-excluded' : ''} ${node.extension ? 'feat-extension' : ''}`}
        >
          <div className="feature-row">
            <span className="feature-check-icon">
              {isExcluded ? <X size={level === 0 ? 14 : 11} strokeWidth={2.8} /> : (level === 0 ? <Check size={14} strokeWidth={2.8} /> : <span className="feature-dot" />)}
            </span>
            <span className={`feature-text ${level === 0 ? 'feat-bold' : ''}`}>{node.text}</span>
            {node.info && (
              <span className="info-tip" tabIndex={0} aria-label={`${node.info.title} topics`}>
                <Info size={14} />
                <span className="info-tip-box" role="tooltip">
                  <span className="info-tip-title">{node.info.title}</span>
                  <ul>
                    {node.info.topics.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                </span>
              </span>
            )}
          </div>
          {node.children && <FeatureTree nodes={node.children} level={level + 1} excluded={isExcluded} />}
        </li>
      );
    })}
  </ul>
);

/* ══════════════════════════════════════════════════════════════
   PREMIUM PAGE CONTENT
   ══════════════════════════════════════════════════════════════ */


/* Hero offer card: the four strongest reasons to buy each plan */
const HERO_POINTS = {
  plus: ['1,200 DSA questions + 20 new every month', '9 modules incl. DSA Core + Advanced & System Design', 'Your Full Stack track: MERN or JFS', 'Company-specific tests & mock interviews'],
  compete: ['Everything in Plus, with higher limits', 'Both Full Stack tracks: MERN + JFS', '2,000 DSA questions + 30 new every month', '1:1 Mentorship with 3 meeting credits']
};

/* Offer card micro-interaction: tilt towards the cursor and move a spotlight with it.
   Writes CSS variables straight to the element, so nothing re-renders. */
const tiltCard = (e) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
  el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
};
const resetCard = (e) => {
  ['--rx', '--ry'].forEach((v) => e.currentTarget.style.setProperty(v, '0deg'));
};

/* Payment methods under each paid plan's button: UPI, cards (Visa, Mastercard, RuPay) and net banking.
   UPI and RuPay use their real logos; Visa and Mastercard are simple stand-in marks. */
const PayMethods = () => (
  <div className="pr-pc-pay">
    <span>Pay by UPI, card or net banking</span>
    <span className="pr-pay-marks" role="img" aria-label="UPI, Visa, Mastercard and RuPay accepted">
      <span className="pr-pay-mark is-logo" aria-hidden="true"><img src="/logos/upi.webp" alt="" width="40" height="11" /></span>
      <span className="pr-pay-mark is-visa" aria-hidden="true">VISA</span>
      <span className="pr-pay-mark is-mc" aria-hidden="true">
        <svg viewBox="0 0 24 15" width="22" height="14"><circle cx="8" cy="7.5" r="6.5" fill="#EB001B" /><circle cx="16" cy="7.5" r="6.5" fill="#F79E1B" /><path d="M12 2.4a6.5 6.5 0 0 1 0 10.2 6.5 6.5 0 0 1 0-10.2z" fill="#FF5F00" /></svg>
      </span>
      <span className="pr-pay-mark is-logo" aria-hidden="true"><img src="/logos/rupay.webp" alt="" width="42" height="11" /></span>
    </span>
  </div>
);

/* Pricing page columns: the free Starter plan, Core and Plus (Ultra is hidden on the pricing page) */
const FREE_PLAN = { id: 'free', name: 'Starter', price: 0, priceFormatted: '₹0', monthlyPriceFormatted: '₹0', isPopular: false, isFree: true };
const PRICING_PLANS = [FREE_PLAN, ...PLANS_12M_DATA.filter((p) => p.id !== 'compete')];
// The pricing table names only MERN for Plus; JFS is still a choice at checkout and in the dashboard pop-up
const PRICING_LABEL = { 'MERN or JFS': 'MERN' };
const compareValue = (plan, label, v) => {
  if (plan.isFree) return FREE_COMPARE[label] ?? false;
  const val = v[PLAN_COL[plan.id]];
  return PRICING_LABEL[val] ?? val;
};
const isLimited = (val) => typeof val === 'string' && val.startsWith('Limited');

const PLAN_META = {
  free: { Icon: Sparkles, tagline: 'Try every core subject, free', cta: 'Start for free' },
  starter: { Icon: Zap, tagline: 'Build strong CS & DSA foundations', cta: 'Get Core' },
  plus: { Icon: Flame, tagline: 'Everything you need to get placed', cta: 'Get Plus' },
  compete: { Icon: Crown, tagline: 'All-in: both tracks & 1:1 mentorship', cta: 'Get Ultra' }
};

/* 50% launch offer countdown — set OFFER_ENDS to the real end date of the offer */
const endOfThisMonth = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth() + 1, 1, 0, 0, 0).getTime();
};
const OFFER_ENDS = endOfThisMonth();
const msLeft = () => Math.max(0, OFFER_ENDS - Date.now());
const splitTime = (ms) => {
  const s = Math.floor(ms / 1000);
  return [
    ['days', Math.floor(s / 86400)],
    ['hrs', Math.floor((s % 86400) / 3600)],
    ['mins', Math.floor((s % 3600) / 60)],
    ['secs', s % 60]
  ];
};

const STATS = [
  { value: '10', label: 'Modules across CS, DSA, development & career' },
  { value: '2,000+', label: 'Curated DSA questions in Ultra' },
  { value: '100+', label: 'Proctored tests with A.I. assistance' },
  { value: '1,20,000+', label: 'Learners preparing with CipherSchools' }
];

const VALUE_COMPARE = [
  { title: 'College fees', price: '₹1,00,000+', per: 'per semester', desc: 'Builds fundamentals, but placement preparation is still on you.' },
  { title: 'Offline coaching & bootcamps', price: '₹25,000+', per: 'per course', desc: 'Fixed batches and one stack at a time.' }
];

export const FAQS = [
  { q: 'How does pricing work?', a: 'Every plan is a 12-month plan at 50% off, billed once a year: Core ₹3,500 (about ₹292/month) and Plus ₹4,500 (₹375/month).' },
  { q: 'Can I upgrade later?', a: 'Yes, any time from your dashboard. You pay only the difference between the two plans, and your validity resets to 12 months from the day you upgrade.' },
  { q: 'Which Full Stack track do I get with Plus?', a: 'Plus includes one Full Stack track, MERN or JFS, which you pick at checkout. Ultra includes both.' },
  { q: 'What happens after my plan ends?', a: 'You keep lifetime access to the video lectures of your plan. Practice questions and solutions you unlocked stay in your dashboard.' },
  { q: 'Is there a refund policy?', a: 'Every paid plan comes with a 7-day 100% money-back guarantee.' },
  { q: 'How are the tests proctored?', a: 'Tests run with camera on, full-screen mode and tab-switch monitoring, the same way many companies run online assessments.' }
];

/* Headline effect: the censored letters (*) keep cycling through grawlix symbols,
   in short bursts, while the word glitches with an RGB split (see .pr-glitch). */
const GRAWLIX = '@#$%&!*?';
const grawlix = (text) => text.replace(/\*/g, () => GRAWLIX[Math.floor(Math.random() * GRAWLIX.length)]);

export const GrawlixWord = ({ text }) => {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let burst = 0;
    const t = setInterval(() => {
      burst = (burst + 1) % 24;          // ~2.9s cycle: 8 fast swaps, then rest on the asterisks
      setShown(burst < 8 ? grawlix(text) : text);
    }, 120);
    return () => clearInterval(t);
  }, [text]);
  return (
    <span className="pr-glitch" data-text={shown} aria-hidden="true">
      {shown.split('').map((ch, i) => (
        <span key={i} className={text[i] === '*' ? 'pr-censor' : undefined}>{ch}</span>
      ))}
    </span>
  );
};

/* Everything the plan CTAs need: the learner's current plan, CTA labels, checkout routing,
   the featured plan and the offer countdown. Shared by /premium and the home page. */
const usePlanActions = () => {
  const navigate = useNavigate();
  const { openCheckout } = useCheckout();
  const [enrollment] = useState(getEnrollment); // existing plan, if any — drives CTA labels and routing
  const [left, setLeft] = useState(msLeft);

  // Offer countdown
  useEffect(() => {
    const t = setInterval(() => setLeft(msLeft()), 1000);
    return () => clearInterval(t);
  }, []);

  /* Plan CTAs depend on what the learner already has:
     new → details form → checkout · higher → upgrade checkout (pay the difference)
     same/lower → dashboard (already included) */
  const planRelation = (planId) => {
    if (!enrollment) return 'new';
    const diff = PLAN_RANK.indexOf(planId) - PLAN_RANK.indexOf(enrollment.planId);
    return diff > 0 ? 'upgrade' : diff === 0 ? 'current' : 'included';
  };
  const upgradeCost = (planId) => {
    const target = PLANS_12M_DATA.find((p) => p.id === planId);
    const current = PLANS_12M_DATA.find((p) => p.id === enrollment?.planId);
    return `₹${Math.max(0, (target?.price || 0) - (current?.price || 0)).toLocaleString('en-IN')}`;
  };
  const ctaLabel = (plan, fallback) => ({
    new: fallback,
    upgrade: `Upgrade · Pay ${upgradeCost(plan.id)}`,
    current: 'Current plan · Go to dashboard',
    included: 'Included in your plan'
  })[planRelation(plan.id)];

  const handleOpenCheckout = (planOrId) => {
    const planId = typeof planOrId === 'string' ? planOrId : planOrId?.id;
    const slug = PLAN_SLUGS[planId];
    if (!slug) return;
    const rel = planRelation(planId);
    if (rel === 'new') openCheckout(planId);
    else if (rel === 'upgrade') openCheckout(planId, { upgradeFrom: enrollment.planId });
    else navigate('/dashboard');
  };

  // "Experience before you pay": open the full dashboard as a guest, everything locked
  const experience = () => {
    if (!enrollment) startPreview();
    navigate('/dashboard');
  };

  // The plan to push in hero, value section and sticky bar: Plus, or the next tier up
  const featuredId = !enrollment ? 'plus' : PLAN_RANK[PLAN_RANK.indexOf(enrollment.planId) + 1] || null;
  const featured = PLANS_12M_DATA.find((p) => p.id === featuredId);
  const plus = PLANS_12M_DATA.find((p) => p.id === 'plus');
  const offerOn = left > 0;
  const clock = splitTime(left);
  const FeaturedIcon = featured ? PLAN_META[featured.id].Icon : Crown;

  return { enrollment, planRelation, ctaLabel, handleOpenCheckout, experience, featured, plus, offerOn, clock, FeaturedIcon };
};

/* Premium hero: the pitch + the featured plan offer. On home it sits as a band below the
   home hero (onHome: an h2, contained card styling). */
export const PremiumHero = ({ actions, onCompare, onHome = false }) => {
  const { enrollment, ctaLabel, handleOpenCheckout, experience, featured, offerOn, clock, FeaturedIcon } = actions;
  const Heading = onHome ? 'h2' : 'h1';
  return (
      <header className={`pr-hero ${onHome ? 'pr-hero-home' : ''}`}>
        <div className="pr-hero-copy">
          <span className="pr-eyebrow"><Sparkles size={13} /> CipherSchools Premium</span>
          <Heading className="pr-h1-beyond" aria-label="Beyond LeetCode shit">
            <span className="pr-beyond" aria-hidden="true">Beyond</span>{' '}
            <GrawlixWord text="L**tC*de" />{' '}
            <span className="pr-bleep" aria-hidden="true"><span className="pr-hl pr-hl-draw">shit</span></span>
          </Heading>
          <p className="pr-hero-sub">
            Lectures, practice, proctored tests and mock interviews for CS fundamentals, DSA, development and system design.
          </p>
          <div className="pr-hero-ctas">
            <button type="button" className="pr-btn pr-btn-dark pr-btn-lg" onClick={onCompare}>Compare all plans <ArrowRight size={17} /></button>
            <button type="button" className="pr-btn pr-btn-ghost pr-btn-lg" onClick={experience}>
              <Eye size={17} /> {enrollment ? 'Go to your dashboard' : 'Experience before you pay'}
            </button>
          </div>
          <ul className="pr-trust">
            <li><Users size={15} /> 1,20,000+ learners</li>
            <li><ShieldCheck size={15} /> 7-day money-back guarantee</li>
            <li><RefreshCw size={15} /> Upgrade any time, pay only the difference</li>
          </ul>
        </div>

        {featured ? (
          <aside className="pr-offer-card" aria-label={`${featured.name} plan offer`} onMouseMove={tiltCard} onMouseLeave={resetCard}>
            <div className="pr-oc-top">
              <span className="pr-oc-plan"><FeaturedIcon size={16} /> {featured.name}</span>
              <span className="pr-oc-badge">{featured.id === 'plus' ? 'Most popular' : 'Best value'}</span>
            </div>
            <div className="pr-oc-price">
              <strong>{featured.monthlyPriceFormatted}</strong><span>/month</span>
              <s>{featured.originalPrice}</s>
              <span className="pr-oc-off">{featured.discount}</span>
            </div>
            <p className="pr-oc-billed">Only if billed {featured.priceFormatted} annually</p>
            <ul className="pr-oc-points">
              {HERO_POINTS[featured.id].map((pt, i) => <li key={pt} style={{ '--i': i }}><Check size={15} /> {pt}</li>)}
            </ul>
            {offerOn && (
              <div className="pr-oc-timer">
                <Clock size={14} /> 50% off ends in
                <b>{clock[0][1]}d</b><b>{String(clock[1][1]).padStart(2, '0')}h</b><b>{String(clock[2][1]).padStart(2, '0')}m</b><b key={clock[3][1]} className="pr-tick">{String(clock[3][1]).padStart(2, '0')}s</b>
              </div>
            )}
            <button type="button" className="pr-btn pr-btn-primary pr-btn-lg pr-btn-block" onClick={() => handleOpenCheckout(featured)}>
              {ctaLabel(featured, `Get ${featured.name} now`)} <ArrowRight size={17} />
            </button>
            <p className="pr-oc-foot"><ShieldCheck size={13} /> 7-day money-back · Instant access</p>
          </aside>
        ) : (
          <aside className="pr-offer-card" aria-label="Your plan">
            <div className="pr-oc-top">
              <span className="pr-oc-plan"><Crown size={16} /> Ultra</span>
              <span className="pr-oc-badge">Your plan</span>
            </div>
            <p className="pr-oc-billed">You have every module, both Full Stack tracks and 1:1 Mentorship.</p>
            <Link to="/dashboard" className="pr-btn pr-btn-primary pr-btn-lg pr-btn-block">Go to dashboard <ArrowRight size={17} /></Link>
          </aside>
        )}
      </header>
  );
};

/* Pricing: the three plan cards, offer countdown and assurances, with the full-offering pop-up */
export const PremiumPricing = ({ actions, sectionRef, id = 'plans', page = false }) => {
  const { planRelation, ctaLabel, handleOpenCheckout, experience, enrollment, offerOn, clock } = actions;
  // The free plan opens the dashboard; a paying learner already has everything in it
  const freeRel = enrollment ? 'included' : 'new';
  const relOf = (plan) => (plan.isFree ? freeRel : planRelation(plan.id));
  // New Year offer: shown on the Core and Plus cards of new learners; checkout applies it by itself
  const applied = useAppliedOffer();
  const offerFor = (plan) => offerApplies(plan.id, !!enrollment);
  const openPlan = (plan) => {
    if (plan.isFree) experience();
    else handleOpenCheckout(plan);
  };
  // The slim plan bar pins to the bottom of the screen once the plan cards have scrolled up
  // under the navbar, and only while the compare table is still on screen
  const cardsRef = useRef(null);
  const tableRef = useRef(null);
  const [cardsGone, setCardsGone] = useState(false);
  const [tableOn, setTableOn] = useState(false);
  useEffect(() => {
    const cards = cardsRef.current;
    const table = tableRef.current;
    if (!cards || !table) return undefined;
    const a = new IntersectionObserver(([e]) => setCardsGone(!e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-72px 0px 0px 0px' });
    const b = new IntersectionObserver(([e]) => setTableOn(e.isIntersecting), { rootMargin: '0px 0px -60px 0px' });
    a.observe(cards);
    b.observe(table);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  const stuck = cardsGone && tableOn;
  return (
    <>
      <section className="pr-section pr-pricing" id={id} ref={sectionRef}>
        {page ? (
          /* Pricing page hero: centered, with dotted shapes behind it */
          <header className="pr-phero">
            <span className="pr-phero-dots is-left" aria-hidden="true" />
            <span className="pr-phero-dots is-right" aria-hidden="true" />
            <span className="pr-phero-eyebrow">Pricing</span>
            <h1>Simple pricing. <span className="pr-hl">Serious prep.</span></h1>
            <p>One plan for your whole placement year: lectures, practice, proctored tests and A.I. mock interviews. Upgrade any time and pay only the difference.</p>
            {offerOn && (
              <div className="pr-phero-offer" role="timer" aria-label="Offer countdown">
                <BadgePercent size={15} /> <strong>50% off</strong> all 12-month plans · ends in
                {clock.map(([unit, n]) => <b key={unit}>{String(n).padStart(2, '0')}{unit[0].toLowerCase()}</b>)}
              </div>
            )}
            <ul className="pr-phero-trust">
              <li><Users size={15} /> 1,20,000+ learners</li>
              <li><ShieldCheck size={15} /> 7-day money-back guarantee</li>
              <li><RefreshCw size={15} /> Upgrade any time</li>
            </ul>
          </header>
        ) : (
          <>
            <div className="pr-head">
              <span className="pr-pill">Pricing Plans</span>
              <h2>Pick your plan, <span className="pr-hl">save 50%</span></h2>
              <p>12-month plans, billed once. Start with Core, or go straight to Plus.</p>
            </div>
            {offerOn && (
              <div className="pr-offer" role="timer" aria-label="Offer countdown">
                <span className="pr-offer-text"><BadgePercent size={16} /> <strong>50% OFF</strong> on all 12-month plans · offer ends in</span>
                <span className="pr-clock">
                  {clock.map(([unit, n]) => (
                    <span key={unit} className="pr-clock-cell"><strong>{String(n).padStart(2, '0')}</strong><small>{unit}</small></span>
                  ))}
                </span>
              </div>
            )}
          </>
        )}

        {/* Plan cards sit on top of the comparison table's columns */}
        <div className="pr-plans" id="compare-plans">
          <div className="pr-plans-row" ref={cardsRef}>
            <div className="pr-plans-lead">
              <h2>Choose your plan</h2>
              <p>12 months, billed once a year.</p>
              <span className="pr-plans-inc">Every subject includes</span>
              <ul>
                {[[PlayCircle, 'Lectures'], [ListChecks, 'Practice'], [ClipboardCheck, 'Tests'], [Mic, 'A.I. Mock interviews']].map(([I, t]) => (
                  <li key={t}><I size={14} /> {t}</li>
                ))}
              </ul>
            </div>
            {PRICING_PLANS.map((plan) => {
              const meta = PLAN_META[plan.id];
              const rel = relOf(plan);
              const offer = offerFor(plan);
              return (
                <div key={plan.id} className="pr-pc-col">
                  <article id={`plan-${plan.id}`} className={`pr-pc ${offer && applied && plan.id === NEW_YEAR_OFFER.planId ? 'has-offer' : ''} ${plan.isPopular ? 'is-popular' : ''} ${rel === 'current' ? 'is-current' : ''}`}>
                    <div className="pr-pc-head">
                      <h3><meta.Icon size={16} /> {plan.name}</h3>
                      {rel === 'current'
                        ? <span className="pr-pc-badge is-current">Your plan</span>
                        : plan.isPopular && <span className="pr-pc-badge">Most popular</span>}
                    </div>
                    <p className="pr-pc-tag">{meta.tagline}</p>
                    {plan.isFree ? (
                      <>
                        <p className="pr-pc-was is-free"><span>Free forever</span></p>
                        <p className="pr-pc-price"><strong>₹0</strong></p>
                        <p className="pr-pc-month">No payment needed</p>
                      </>
                    ) : (
                      <>
                        <p className="pr-pc-was"><s>{plan.originalPrice}</s> <span>{plan.discount}</span></p>
                        <p className="pr-pc-price"><strong>{plan.monthlyPriceFormatted}</strong>/month</p>
                        <p className="pr-pc-month">Only if billed <strong>{plan.priceFormatted}</strong> annually</p>
                      </>
                    )}
                    {(plan.isFree || KOBI_CREDITS[plan.id]) && (
                      <p className="pr-pc-kobi"><Sparkles size={13} aria-hidden="true" /> {(plan.isFree ? FREE_KOBI_CREDITS : KOBI_CREDITS[plan.id]).toLocaleString('en-IN')} Kobi A.I. credits</p>
                    )}
                    <button
                      type="button"
                      className={`pr-pc-btn ${plan.isPopular ? 'is-primary' : ''} ${rel === 'included' || rel === 'current' ? 'is-muted' : ''}`}
                      onClick={() => openPlan(plan)}
                    >
                      {plan.isFree ? (rel === 'included' ? 'Included in your plan' : meta.cta) : ctaLabel(plan, meta.cta)}
                    </button>
                    {plan.isFree
                      ? <p className="pr-pc-pay is-free">Upgrade any time, pay only the difference</p>
                      : offer ? (
                        <div className="pr-pc-code" role="status">
                          <CircleCheck size={16} aria-hidden="true" />
                          <span><b>{NEW_YEAR_OFFER.code}</b> {plan.id !== NEW_YEAR_OFFER.planId ? 'Free upgrade to Plus' : applied?.copied ? 'Copied and applied' : 'Applied for you'}</span>
                        </div>
                      ) : <PayMethods />}
                  </article>
                </div>
              );
            })}
          </div>

          <table className={`pr-ctable ${stuck ? 'is-stuck' : ''}`} ref={tableRef}>
            <colgroup><col className="pr-ct-label" />{PRICING_PLANS.map((p) => <col key={p.id} className="pr-ct-plan" />)}</colgroup>
            {/* column names for the rows (screen readers; shown plainly on phones) */}
            <thead className="pr-ct-thead">
              <tr>
                <th scope="col" className="pr-ct-corner"><span className="pr-sr">Feature</span></th>
                {PRICING_PLANS.map((plan) => {
                  const meta = PLAN_META[plan.id];
                  return (
                    <th key={plan.id} scope="col">
                      <span className="pr-ct-id">
                        <span className="pr-ct-name"><meta.Icon size={14} /> {plan.name}</span>
                        <span className="pr-ct-price">{plan.isFree ? 'Free' : <>{plan.priceFormatted}<small>/yr</small></>}</span>
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            {PLAN_COMPARE.map(({ group, rows }) => (
              <tbody key={group}>
                <tr className="pr-ct-group"><th scope="rowgroup" colSpan={PRICING_PLANS.length + 1}>{group}</th></tr>
                {rows.map(([label, note, v, ai]) => (
                  <tr key={label}>
                    <th scope="row">{label}{ai && <span className="pr-ct-ai">AI</span>}{note && <small>{note}</small>}</th>
                    {PRICING_PLANS.map((plan) => {
                      const val = compareValue(plan, label, v);
                      return (
                        <td key={plan.id}>
                          {val === true
                            ? <CircleCheck size={19} className="pr-yes" aria-label="Included" />
                            : val === false
                              ? <Minus size={17} className="pr-no" aria-label="Not included" />
                              : isLimited(val)
                                ? <span className="pr-ct-limited">{val}</span>
                                : <span className="pr-ct-val">{val}{VALUE_INFO[label]?.[val] && <InfoTip info={VALUE_INFO[label][val]} />}</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
            {/* slim plan bar: pinned to the bottom of the screen while the rows scroll */}
            <tfoot className="pr-ct-bar" aria-label="Plans">
              <tr>
                <td className="pr-ct-corner" />
                {PRICING_PLANS.map((plan) => {
                  const meta = PLAN_META[plan.id];
                  const rel = relOf(plan);
                  const label = plan.isFree && rel === 'new' ? 'Start free' : { new: 'Get', upgrade: 'Upgrade', current: 'Your plan', included: 'Included' }[rel];
                  return (
                    <td key={plan.id}>
                      <div className="pr-ct-head">
                        <span className="pr-ct-id">
                          <span className="pr-ct-name"><meta.Icon size={14} /> {plan.name}</span>
                          <span className="pr-ct-price">{plan.isFree ? 'Free' : <>{plan.priceFormatted}<small>/yr</small></>}</span>
                        </span>
                        <button
                          type="button"
                          className={`pr-ct-btn ${plan.isPopular ? 'is-primary' : ''} ${rel === 'included' || rel === 'current' ? 'is-muted' : ''}`}
                          onClick={() => openPlan(plan)}
                          disabled={rel === 'included'}
                          tabIndex={stuck ? undefined : -1}
                          aria-label={`${label} ${plan.name}`}
                        >
                          {label}
                        </button>
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>

        <ul className="pr-assure">
          <li><ShieldCheck size={16} /> 7-day 100% money-back guarantee</li>
          <li><Zap size={16} /> Instant access after payment</li>
          <li><RefreshCw size={16} /> Upgrade any time, pay only the difference</li>
          <li><Lock size={16} /> Secure payments via UPI, cards & net banking</li>
        </ul>
      </section>
    </>
  );
};

/* Slim sticky banner at the bottom. While the New Year offer runs, visitors without a plan see
   that (the button opens checkout with the code applied). Otherwise it pushes Core to visitors without a plan and Plus to Core
   learners. Plus learners don't see it: Ultra is hidden, so there is nothing to upgrade to.
   Home page only, and it steps aside while the pricing section is on screen
   (the pricing page itself doesn't show it: the plans are already there). */
export const PremiumStickyBar = ({ actions, onHome = false }) => {
  const { ctaLabel, handleOpenCheckout, planRelation, offerOn, clock } = actions;
  const featured = PRICING_PLANS.find((p) => !p.isFree && ['new', 'upgrade'].includes(planRelation(p.id)));
  const [away, setAway] = useState(false);
  useEffect(() => {
    const plans = document.getElementById('plans-section');
    if (!plans) return undefined;
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting));
    io.observe(plans);
    return () => io.disconnect();
  }, []);
  const { openCheckout } = useCheckout();
  if (!featured) return null;
  // `actions` ticks every second, so the time left stays live and the offer drops off when it ends
  const offerLeft = planRelation(NEW_YEAR_OFFER.planId) === 'new' ? newYearOfferLeft() : 0;
  if (offerLeft > 0) {
    const [[, d], [, h], [, m]] = splitTime(offerLeft);
    return createPortal(
      <div className={`pr-sticky is-offer ${onHome ? 'is-home' : ''} ${away ? 'is-away' : ''}`} role="region" aria-label="New Year offer" aria-hidden={away || undefined} inert={away || undefined}>
        <div className="pr-sticky-inner">
          <span className="pr-sticky-tag"><Gift size={15} /> <span><span className="pr-sticky-get">Get </span>Plus for {NEW_YEAR_OFFER.months} months <em>FREE</em></span></span>
          <span className="pr-sticky-code"><span>Code </span><b>{NEW_YEAR_OFFER.code}</b></span>
          <span className="pr-sticky-timer"><Clock size={13} /> Till {NEW_YEAR_OFFER.endsLabel} · {d}d {h}h {String(m).padStart(2, '0')}m left</span>
          <button type="button" className="pr-sticky-btn" onClick={() => openCheckout(NEW_YEAR_OFFER.planId, { code: NEW_YEAR_OFFER.code })}>
            <span>Claim<span className="pr-sticky-get"> offer</span></span> <ArrowRight size={14} />
          </button>
        </div>
      </div>,
      document.body
    );
  }
  // Rendered straight into <body>: Safari clips position:fixed inside an ancestor with overflow: clip (.pr)
  return createPortal(
        <div className={`pr-sticky ${onHome ? 'is-home' : ''} ${away ? 'is-away' : ''}`} role="region" aria-label={`Upgrade to ${featured.name}`} aria-hidden={away || undefined} inert={away || undefined}>
          <div className="pr-sticky-inner">
            <span className="pr-sticky-tag"><Flame size={14} /> Upgrade to {featured.name}</span>
            <span className="pr-sticky-price">
              <strong>{featured.monthlyPriceFormatted}</strong>/mo
              <span className="pr-sticky-off">{featured.discount}</span>
              <span className="pr-sticky-billed">· billed {featured.priceFormatted}/yr</span>
            </span>
            {offerOn && <span className="pr-sticky-timer"><Clock size={13} /> ends in {clock[0][1]}d {clock[1][1]}h {String(clock[2][1]).padStart(2, '0')}m</span>}
            <button type="button" className="pr-sticky-btn" onClick={() => handleOpenCheckout(featured)}>
              {ctaLabel(featured, `Upgrade to ${featured.name}`)} <ArrowRight size={14} />
            </button>
          </div>
        </div>,
    document.body
  );
};

/* Home page: the pricing (with its offer pop-up) and the sticky upgrade bar */
export const PremiumOnHome = () => {
  const actions = usePlanActions();
  const plansRef = useRef(null);
  return (
    <div className="pr pr-on-home">
      <PremiumPricing actions={actions} sectionRef={plansRef} id="plans-section" />
      <PremiumStickyBar actions={actions} onHome />
    </div>
  );
};

const PremiumPage = () => {
  const actions = usePlanActions();
  const { ctaLabel, handleOpenCheckout, featured, plus } = actions;
  const [openFaq, setOpenFaq] = useState(0);
  const plansRef = useRef(null);

  const location = useLocation();
  // Land at the top, or on the plan comparison when linked as /premium#plans (e.g. from dashboard preview)
  useEffect(() => {
    if (location.hash !== '#plans') { window.scrollTo(0, 0); return undefined; }
    // The page is still settling after the route change (layout, other scroll resets),
    // so keep nudging towards the plans for a moment until we're there.
    let tries = 0;
    const t = setInterval(() => {
      const el = plansRef.current;
      tries += 1;
      if (!el) return;
      const target = el.getBoundingClientRect().top + window.scrollY - 72;
      if (Math.abs(window.scrollY - target) < 8 || tries > 12) { clearInterval(t); return; }
      window.scrollTo({ top: target });
    }, 120);
    return () => clearInterval(t);
  }, [location.hash]);

  const scrollToPlans = () => plansRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
    <div className="pr">
      <PremiumPricing actions={actions} sectionRef={plansRef} page />

      {/* ── Numbers ── */}
      <section className="pr-section pr-stats-wrap">
        <div className="pr-stats">
          {STATS.map((s) => (
            <div key={s.label} className="pr-stat">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Value for money ── */}
      <section className="pr-section">
        <div className="pr-head">
          <span className="pr-pill">Value for money</span>
          <h2>Invest in your <span className="pr-hl">future</span></h2>
          <p>Compare what you pay with what you get.</p>
        </div>
        <div className="pr-value">
          {VALUE_COMPARE.map((v) => (
            <div key={v.title} className="pr-value-card">
              <h3>{v.title}</h3>
              <p>{v.desc}</p>
              <div className="pr-value-price"><strong>{v.price}</strong> <span>{v.per}</span></div>
            </div>
          ))}
          <div className="pr-value-card is-ours">
            <h3><Flame size={18} /> CipherSchools Plus</h3>
            <ul>
              <li><Check size={15} /> A clear path through 9 modules</li>
              <li><Check size={15} /> Practice and proctored tests for every unit</li>
              <li><Check size={15} /> Company-specific tests & mock interviews</li>
              <li><Check size={15} /> Full Stack Development: MERN</li>
            </ul>
            <div className="pr-value-price"><strong>₹{plus.dailyCost}</strong> <span>/day for a full year</span></div>
            <button type="button" className="pr-btn pr-btn-primary pr-btn-block" onClick={() => handleOpenCheckout(plus)}>
              {ctaLabel(plus, `Get Plus · ${plus.priceFormatted}/year`)} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="pr-section pr-faq">
        <div className="pr-faq-side">
          <span className="pr-pill">FAQ</span>
          <h2>Questions, answered</h2>
          <p>Still unsure? Every plan has a 7-day money-back guarantee, so you can try it without risk.</p>
        </div>
        <div className="pr-faq-list">
          {FAQS.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={f.q} className={`pr-faq-item ${open ? 'open' : ''}`}>
                <button type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? null : i)}>
                  {f.q} <ChevronDown size={17} />
                </button>
                {open && <p>{f.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="pr-final">
        <h2>Your placement year starts today</h2>
        <p>Join 1,20,000+ learners preparing with CipherSchools.</p>
        <div className="pr-hero-ctas">
          {featured && (
            <button type="button" className="pr-btn pr-btn-primary pr-btn-lg" onClick={() => handleOpenCheckout(featured)}>
              {ctaLabel(featured, `Get ${featured.name} · ${featured.monthlyPriceFormatted}/month`)} <ArrowRight size={17} />
            </button>
          )}
          <button type="button" className="pr-btn pr-btn-light pr-btn-lg" onClick={scrollToPlans}>Compare plans</button>
        </div>
      </section>

      {/* ── Slim sticky banner: always on screen, pushes the next plan up (Plus for new learners) ── */}
    </div>
    {/* the landing page's footer, in place of the site footer */}
    <SiteFooter />
    {/* the same New Year offer sticker as the home page; it tucks away before it reaches the Plus card */}
    <OfferSticker tuckAt={230} />
    </>
  );
};

export default PremiumPage;
