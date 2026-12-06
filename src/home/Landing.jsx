import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Pause, Play, Star } from 'lucide-react';
import HeroFlow from '../components/HeroFlow';
import { PlatformCanvas } from '../components/PlatformExperience';
import PracticeFlow from '../components/PracticeFlow';
import { FAQS, PremiumOnHome } from '../pages/PremiumPage';
import { startPreview } from '../utils/preview';
import { STUDENT_FEEDBACK } from '../data/studentFeedback';
import { COMPANY_LOGOS, FEATURES, FOOTER_LINKS, HOME_FAQS, NUMBERS, START_STEPS } from './landingData';
import FreddyGuide from './FreddyGuide';
import './Landing.css';

/* ══════════════════════════════════════════════════════════════
   Home page, laid out on the tasteskill.dev pattern:
   a dark-to-orange hero that fades into a warm cream page, centred
   section heads, soft white cards, feature cards with a peach visual
   panel, one two-column FAQ card, and a dark footer that ends on a
   huge glowing wordmark. Story: plan → practice → test → interview
   → lectures → rewards → start → pricing → questions.
   ══════════════════════════════════════════════════════════════ */

const useTryFree = () => {
  const navigate = useNavigate();
  return () => { startPreview(); navigate('/dashboard'); };
};

/* ── 1. Hero ── */
const Hero = () => {
  const tryFree = useTryFree();
  return (
    <section className="lp-hero" id="hero-impact-section" data-guide="hero">
      <div className="lp-wrap lp-hero-in">
        <a href="#plans-section" className="lp-hero-pill"><b>Plans from ₹3,500 a year</b> <span>See plans</span> <ArrowRight size={13} /></a>
        <h1 className="lp-h1">The <span className="lp-hl">placement prep</span> platform for <span className="lp-hl is-second">college students</span></h1>
        <p className="lp-sub">Lectures, practice, proctored tests and mock interviews in one plan, from your first lecture to the final round.</p>
        <div className="lp-ctas">
          <button type="button" className="lp-btn lp-btn-light" onClick={tryFree}>Start learning free <ArrowRight size={16} className="lp-arrow" /></button>
          <a href="#plans-section" className="lp-btn lp-btn-dark">See plans and prices</a>
        </div>
        <div className="lp-stage">
          <div className="lp-window">
            <div className="lp-window-bar">
              <span className="lp-dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="lp-crumbs">Your plan · first lecture → final round</span>
            </div>
            <div className="lp-window-body"><HeroFlow /></div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── 2. Trust: logo strip in one card, four figures under it ── */
const Trust = () => {
  const [paused, setPaused] = useState(false);
  return (
    <section className="lp-section lp-trust" data-guide="trust">
      <div className="lp-wrap">
        <div className="lp-trust-head">
          <p className="lp-label">Our students work at</p>
          <button type="button" className="lp-pause" onClick={() => setPaused((v) => !v)} aria-pressed={paused}>
            {paused ? <Play size={13} /> : <Pause size={13} />} {paused ? 'Play' : 'Pause'}
          </button>
        </div>
        <div className="lp-card lp-trust-card">
          <div className={`lp-marquee ${paused ? 'is-paused' : ''}`}>
            <ul className="lp-logos">
              {[...COMPANY_LOGOS, ...COMPANY_LOGOS].map((c, i) => (
                <li key={`${c.name}-${i}`} aria-hidden={i >= COMPANY_LOGOS.length}><img src={c.src} alt={i < COMPANY_LOGOS.length ? c.name : ''} loading="lazy" /></li>
              ))}
            </ul>
          </div>
          <ul className="lp-numbers">
            {NUMBERS.map((n) => <li key={n.label}><strong>{n.value.replace(/\+$/, '')}{n.value.endsWith('+') && <span className="lp-plus">+</span>}</strong><small>{n.label}</small></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
};

/* ── 3. How it works: one card per part, text beside a peach visual panel ── */
const DevVisual = () => {
  const [view, setView] = useState('debug');
  return (
    <div className="lp-dev">
      <div className="lp-tabs" role="tablist" aria-label="Development practice">
        <button type="button" role="tab" aria-selected={view === 'debug'} className={view === 'debug' ? 'is-on' : ''} onClick={() => setView('debug')}>Debugging</button>
        <button type="button" role="tab" aria-selected={view === 'design'} className={view === 'design' ? 'is-on' : ''} onClick={() => setView('design')}>System design</button>
      </div>
      <PracticeFlow key={view} part={view === 'debug' ? 'coding' : 'design'} />
    </div>
  );
};

const FeatureCta = ({ cta }) => {
  const tryFree = useTryFree();
  return cta.to
    ? <Link to={cta.to} className="lp-btn lp-btn-outline">{cta.label} <ArrowRight size={16} className="lp-arrow" /></Link>
    : <button type="button" className="lp-btn lp-btn-outline" onClick={tryFree}>{cta.label} <ArrowRight size={16} className="lp-arrow" /></button>;
};

const Feature = ({ f, flip }) => (
  <article className={`lp-card lp-feature ${flip ? 'is-flip' : ''} ${f.visual === 'development' ? 'is-wide' : ''}`} id={`built-${f.id}`}>
    <div className="lp-feature-visual">
      <div className="lp-feature-visual-in">
        {f.visual === 'development' ? <DevVisual /> : <PlatformCanvas id={f.visual} />}
      </div>
    </div>
    <div className="lp-feature-text">
      <p className="lp-label">{f.eyebrow}</p>
      <h3>{f.title}</h3>
      <p>{f.text}</p>
      <ul className="lp-points">
        {f.points.map((pt) => <li key={pt}><Check size={15} aria-hidden="true" />{pt}</li>)}
      </ul>
      <FeatureCta cta={f.cta} />
    </div>
  </article>
);

const HowItWorks = () => (
  <section className="lp-section" id="student-section" data-guide="how">
    <div className="lp-wrap">
      <h2 className="lp-h2">How CipherSchools gets you placement-ready</h2>
      <div className="lp-features">
        {FEATURES.map((f, i) => <Feature key={f.id} f={f} flip={i % 2 === 1} />)}
      </div>
    </div>
  </section>
);

/* ── 4. Stories: one lead quote, three short ones ── */
const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('');
const Stars = ({ n }) => <span className="lp-stars" aria-label={`${n} out of 5`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={13} className={i < n ? 'is-on' : ''} />)}</span>;
const Stories = () => {
  const lead = STUDENT_FEEDBACK[3];
  const rest = STUDENT_FEEDBACK.filter((_, i) => i !== 3).slice(0, 3);
  return (
    <section className="lp-section lp-stories" data-guide="stories">
      <div className="lp-wrap">
        <h2 className="lp-h2">What students say</h2>
        <figure className="lp-card lp-quote">
          <blockquote>“{lead.text}”</blockquote>
          <figcaption><span className="lp-avatar">{initials(lead.name)}</span><span><b>{lead.name}</b><small>{lead.meta}</small></span></figcaption>
        </figure>
        <ul className="lp-story-grid">
          {rest.map((f) => (
            <li key={f.name} className="lp-card">
              <Stars n={f.rating} />
              <p>“{f.text}”</p>
              <span className="lp-who"><span className="lp-avatar is-sm">{initials(f.name)}</span><span><b>{f.name}</b><small>{f.meta}</small></span></span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

/* ── 5. Start in under a minute ── */
const Start = () => {
  const tryFree = useTryFree();
  return (
    <section className="lp-section lp-start" data-guide="start">
      <div className="lp-wrap">
        <h2 className="lp-h2">Start learning in under a minute</h2>
        <div className="lp-card lp-start-card">
          <ol className="lp-steps">
            {START_STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="lp-step-n">{i + 1}</span>
                <b>{s.title}</b>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="lp-start-foot">
            <p>No card and no forms.</p>
            <button type="button" className="lp-btn lp-btn-primary" onClick={tryFree}>Start learning free <ArrowRight size={16} className="lp-arrow" /></button>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── 6. Pricing (shared plan cards) ── */
const Pricing = () => (
  <section className="lp-section lp-pricing" data-guide="pricing">
    <PremiumOnHome />
  </section>
);

/* ── 7. Common questions: one card, two columns, every answer open ── */
const QUESTIONS = [...HOME_FAQS, ...FAQS.slice(0, 2)];
const Faq = () => (
  <section className="lp-section" id="faq" data-guide="faq">
    <div className="lp-wrap">
      <h2 className="lp-h2">Common questions</h2>
      <dl className="lp-card lp-faq">
        {QUESTIONS.map((x) => (
          <div key={x.q} className="lp-faq-item">
            <dt>{x.q}</dt>
            <dd>{x.a}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);

/* ── 8. Footer: the close, link columns, legal row, then the wordmark ── */
const LandingFooter = () => {
  const tryFree = useTryFree();
  return (
    <footer className="lp-footer" data-guide="footer">
      <div className="lp-wrap">
        <div className="lp-footer-top">
          <div className="lp-footer-cta">
            <h2>Start your placement prep today</h2>
            <p>Free to start. Upgrade when you are ready.</p>
            <div className="lp-ctas">
              <button type="button" className="lp-btn lp-btn-light" onClick={tryFree}>Start learning free <ArrowRight size={16} className="lp-arrow" /></button>
              <a href="#plans-section" className="lp-btn lp-btn-dark">See plans and prices</a>
            </div>
          </div>
          <nav className="lp-footer-cols" aria-label="Footer">
            {FOOTER_LINKS.map((col) => (
              <div key={col.title}>
                <h3>{col.title}</h3>
                <ul>{col.links.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}</ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="lp-footer-legal">
          <p>© {new Date().getFullYear()} CipherSchools · Placement prep for college students</p>
          <p>Company names and logos are trademarks of their owners. <Link to="/alumni">Meet our alumni <ArrowUpRight size={13} /></Link></p>
        </div>
      </div>
      <div className="lp-footer-mark" aria-hidden="true">
        <span className="lp-footer-glow" />
        <span className="lp-footer-word">CipherSchools</span>
      </div>
    </footer>
  );
};

/* the home page brings its own footer: hide the site footer while it is shown */
const useOwnFooter = () => {
  useEffect(() => {
    document.body.classList.add('lp-home');
    return () => document.body.classList.remove('lp-home');
  }, []);
};

const Landing = () => {
  useOwnFooter();
  const tryFree = useTryFree();
  return (
  <div className="lp">
    <Hero />
    <Trust />
    <HowItWorks />
    <Stories />
    <Start />
    <Pricing />
    <Faq />
    <LandingFooter />
    <FreddyGuide onStart={tryFree} />
  </div>
  );
};

export default Landing;
