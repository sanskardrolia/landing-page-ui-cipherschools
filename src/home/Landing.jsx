import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Code2, Layers, Mic, Network, Pause, Play, PlayCircle, Star, Timer } from 'lucide-react';
import { SiAtlassian, SiGoldmansachs, SiGoogle, SiIntuit, SiPaytm, SiPhonepe, SiPostman, SiRazorpay, SiSwiggy, SiUber, SiZerodha, SiZoho, SiZomato } from 'react-icons/si';
import HeroFlow from '../components/HeroFlow';
import { PlatformCanvas } from '../components/PlatformExperience';
import PracticeFlow from '../components/PracticeFlow';
import { FAQS, PremiumOnHome } from '../pages/PremiumPage';
import { startPreview } from '../utils/preview';
import { STUDENT_FEEDBACK } from '../data/studentFeedback';
import { COMPANY_LOGOS, FEATURES, FOOTER_LINKS, HOME_FAQS, KOBI_LINES, KOBI_POINTS, NUMBERS, START_STEPS, WHY_POINTS } from './landingData';
import FreddyGuide from './FreddyGuide';
import Freddy from '../components/Freddy';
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
/* Square grid behind the hero, faded out toward the bottom and as you scroll.
   Small icons for what the plan covers (code, lectures, system design, mock
   interviews) drift down its outer vertical lines, clear of the headline. Motion is CSS (off for reduced motion). */
const GRID = 64;                                   // square size, px
const GRID_ICONS = [                               // n: which vertical line, counted from the centre (− left, + right)
  { n: -5, Icon: Code2, label: 'code' },
  { n: 7, Icon: PlayCircle, label: 'lecture' },
  { n: -9, Icon: Network, label: 'system design' },
  { n: 5, Icon: Mic, label: 'mock interview' },
  { n: -7, Icon: PlayCircle, label: 'lecture' },
  { n: 9, Icon: Network, label: 'system design' },
];
const HeroLines = () => (
  <div className="lp-hero-lines" aria-hidden="true" style={{ '--grid': `${GRID}px` }}>
    {GRID_ICONS.map(({ n, Icon }, i) => (
      <span key={n} className="lp-grid-icon" style={{ left: `calc(50% + ${n * GRID}px)`, animationDelay: `${-i * 2.4}s` }}>
        <Icon size={13} strokeWidth={1.75} />
      </span>
    ))}
  </div>
);

const Hero = () => {
  const tryFree = useTryFree();
  return (
    <section className="lp-hero" id="hero-impact-section" data-guide="hero">
      <HeroLines />
      <div className="lp-wrap lp-hero-in">
        <a href="#plans-section" className="lp-hero-pill"><span>See plans</span> <ArrowRight size={13} /></a>
        <h1 className="lp-h1">The <span className="lp-hl">placement prep</span> platform for <span className="lp-hl is-second">college students</span></h1>
        <p className="lp-sub">Lectures, practice, proctored tests and mock interviews in one plan, from your first lecture to the final round.</p>
        <div className="lp-ctas">
          <button type="button" className="lp-btn lp-btn-primary" onClick={tryFree}>Start learning free <ArrowRight size={16} className="lp-arrow" /></button>
          <a href="#plans-section" className="lp-btn lp-btn-dark">Upgrade to Plus</a>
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
/* one company in the strip: its mark (file, Simple Icons glyph or Microsoft's squares) and its name */
const SI = { SiAtlassian, SiGoldmansachs, SiGoogle, SiIntuit, SiPaytm, SiPhonepe, SiPostman, SiRazorpay, SiSwiggy, SiUber, SiZerodha, SiZoho, SiZomato };
const MsSquares = () => (
  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" className="lp-ms">
    <rect x="0" y="0" width="9.2" height="9.2" fill="#F25022" /><rect x="10.8" y="0" width="9.2" height="9.2" fill="#7FBA00" />
    <rect x="0" y="10.8" width="9.2" height="9.2" fill="#00A4EF" /><rect x="10.8" y="10.8" width="9.2" height="9.2" fill="#FFB900" />
  </svg>
);
const CompanyLogo = ({ c, copy }) => {
  const Icon = c.si && SI[c.si];
  return (
    <li aria-hidden={copy || undefined} style={c.color ? { '--brand': c.color } : undefined}>
      {c.src && <img src={c.src} alt="" loading="lazy" />}
      {Icon && <Icon size={20} aria-hidden="true" />}
      {c.mark === 'ms' && <MsSquares />}
      <span>{c.name}</span>
    </li>
  );
};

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
              {[...COMPANY_LOGOS, ...COMPANY_LOGOS].map((c, i) => <CompanyLogo key={`${c.name}-${i}`} c={c} copy={i >= COMPANY_LOGOS.length} />)}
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

/* ── 2b. Why: the problem, named before the plan that answers it ──
   Each problem gets a small line drawing instead of more words:
   scattered tabs, a test clock already running, an interviewer's first question. */
const WhyArt = ({ kind }) => {
  if (kind === 0) return (
    <div className="lp-why-art is-pieces" aria-hidden="true">
      <span className="lp-why-tab is-a"><PlayCircle size={12} /> Lecture</span>
      <span className="lp-why-tab is-b"><Code2 size={12} /> Problems</span>
      <span className="lp-why-tab is-c"><Layers size={12} /> Notes</span>
    </div>
  );
  if (kind === 1) return (
    <div className="lp-why-art is-clock" aria-hidden="true">
      <span className="lp-why-ring"><Timer size={14} /> 44:59</span>
      <span className="lp-why-chip is-rec">Webcam on</span>
      <span className="lp-why-chip">Fullscreen</span>
    </div>
  );
  return (
    <div className="lp-why-art is-ask" aria-hidden="true">
      <span className="lp-why-q">Walk me through your approach.</span>
      <span className="lp-why-a"><i /><i /><i /></span>
    </div>
  );
};
const Why = () => (
  <section className="lp-section lp-why" data-guide="why">
    <div className="lp-wrap">
      <h2 className="lp-h2">Most students prepare in pieces</h2>
      <ul className="lp-why-list">
        {WHY_POINTS.map((w, i) => (
          <li key={w.title}>
            <WhyArt kind={i} />
            <b>{w.title}</b>
            <p>{w.text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

/* ── 3. How it works: one card per part, text beside a peach visual panel ── */
/* The workspace is drawn at a desktop width (DEV_W) and zoomed down to fit the
   card, so it reads as a real desktop screen instead of a squeezed one.
   Only where the card is side by side (1024px and up); smaller screens keep
   the workspace's own responsive layout at full size. */
const DEV_W = 980;
const DevVisual = () => {
  const [view, setView] = useState('design');
  const box = useRef(null);
  const [zoom, setZoom] = useState(0);   // 0: not zoomed
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const wide = window.matchMedia('(min-width: 1024px)');
    const fit = () => setZoom(wide.matches ? Math.min(1, el.clientWidth / DEV_W) : 0);
    const ro = new ResizeObserver(fit);
    wide.addEventListener('change', fit);
    ro.observe(el);
    return () => { ro.disconnect(); wide.removeEventListener('change', fit); };
  }, []);
  return (
    <div className="lp-dev">
      <div className="lp-tabs" role="tablist" aria-label="Development practice">
        <button type="button" role="tab" aria-selected={view === 'debug'} className={view === 'debug' ? 'is-on' : ''} onClick={() => setView('debug')}>Debugging</button>
        <button type="button" role="tab" aria-selected={view === 'design'} className={view === 'design' ? 'is-on' : ''} onClick={() => setView('design')}>System design</button>
      </div>
      <div className="lp-dev-screen" ref={box}>
        <div className="lp-dev-zoom" style={zoom ? { width: DEV_W, zoom } : undefined}>
          <PracticeFlow key={view} part={view === 'debug' ? 'coding' : 'design'} />
        </div>
      </div>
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
  <article className={`lp-card lp-feature ${flip ? 'is-flip' : ''}`} id={`built-${f.id}`}>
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

/* Stacked cards: each card sticks under the navbar and the next one slides
   over it, so there is one card to read at a time and the earlier ones stay
   peeking out above it (the context). Each card's stick point comes from its own
   height: a card taller than the screen only sticks once its bottom is in view,
   so nothing is ever cut off. The covered card shrinks back and fades a little. */
const useStackedCards = (listRef) => {
  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    const cards = [...list.children];
    const STEP = 14; // how much of each earlier card peeks out above the next
    let tops = [];
    let raf = 0;
    const layout = () => {
      const nav = document.querySelector('.navbar')?.getBoundingClientRect().bottom || 0;
      const base = Math.max(16, nav) + 16;
      tops = cards.map((c, i) => Math.min(base + i * STEP, window.innerHeight - c.offsetHeight - 16));
      cards.forEach((c, i) => c.style.setProperty('--stick', `${Math.round(tops[i])}px`));
    };
    const cover = () => {
      raf = 0;
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next) return;
        // 0 while the next card is a screen away, 1 once it sits on top of this one
        const gap = next.getBoundingClientRect().top - tops[i];
        const p = Math.min(1, Math.max(0, 1 - gap / c.offsetHeight));
        c.style.setProperty('--cover', p.toFixed(3));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(cover); };
    const onResize = () => { layout(); onScroll(); };
    layout(); cover();
    const ro = new ResizeObserver(onResize);
    cards.forEach((c) => ro.observe(c));
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); };
  }, [listRef]);
};

const HowItWorks = () => {
  const list = useRef(null);
  useStackedCards(list);
  return (
    <section className="lp-section lp-how" id="student-section" data-guide="how">
      <div className="lp-wrap">
        <h2 className="lp-h2 has-sub">How CipherSchools gets you placement-ready</h2>
        <p className="lp-h2-sub">One platform that fixes all three, in the order you&apos;ll need it: learn, practise, test, then interview.</p>
        <div className="lp-features is-stacked" ref={list}>
          {FEATURES.map((f, i) => <Feature key={f.id} f={f} flip={i % 2 === 1} />)}
        </div>
      </div>
    </section>
  );
};

/* ── 3b. Meet Kobi: the companion through every step, in the story itself ──
   Tap him: a hop and his next line. He follows the pointer while on screen. */
const MeetKobi = () => {
  const me = useRef(null);
  const [line, setLine] = useState(0);
  // also brings the floating guide back if it was hidden
  const tap = () => { me.current?.poke('bounce'); setLine((n) => (n + 1) % KOBI_LINES.length); window.dispatchEvent(new Event('cs:kobi-show')); };
  return (
    <section className="lp-section lp-kobi" data-guide="kobi">
      <div className="lp-wrap lp-kobi-in">
        <div className="lp-kobi-me">
          <p className="lp-kobi-say" key={line} aria-live="polite">{KOBI_LINES[line]}</p>
          <div className="lp-kobi-orb">
            <button type="button" className="lp-kobi-btn" onClick={tap} aria-label="Tap Kobi">
              <Freddy ref={me} size="100%" state={line % 2 ? 'playful' : 'happy'} followPointer ariaLabel="Kobi" />
            </button>
          </div>
        </div>
        <div className="lp-kobi-text">
          <p className="lp-label">Meet Kobi</p>
          <h2 className="lp-h2">Not a chatbot. Your companion.</h2>
          <p className="lp-kobi-lede">Kobi goes through the whole plan with you, from your first lecture to your last mock round.</p>
          <ul className="lp-kobi-list">
            {KOBI_POINTS.map((k) => <li key={k.step}><b>{k.step}</b><span>{k.text}</span></li>)}
          </ul>
        </div>
      </div>
    </section>
  );
};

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
        <div className="lp-start-card">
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
              <button type="button" className="lp-btn lp-btn-primary" onClick={tryFree}>Start learning free <ArrowRight size={16} className="lp-arrow" /></button>
              <a href="#plans-section" className="lp-btn lp-btn-dark">Upgrade to Plus</a>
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
    <Why />
    <HowItWorks />
    <MeetKobi />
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
