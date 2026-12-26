import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Compass, Sparkles, X } from 'lucide-react';
import Freddy from '../components/Freddy';
import { NEW_YEAR_OFFER, useAppliedOffer } from '../data/offer';
import './FreddyGuide.css';

/* ══════════════════════════════════════════════════════════════
   Kobi, your companion on the page (avatar made in Avatar Lab,
   rendered by @bible-strong/avatar-react).
   - Watches which landing section is in view and switches to that
     section's pose and line, shown in a speech bubble for a few seconds.
   - Tap: a little jump plus a reaction, and a menu of actions
     (next section, roadmap, start free, plans, hide).
   Sections opt in with data-guide="<key>" (see Landing.jsx).
   ══════════════════════════════════════════════════════════════ */

const STEPS = {
  hero: { state: 'happy', line: "Hi, I'm Kobi, your companion. Scroll and I'll walk you through CipherSchools." },
  trust: { state: 'proud', line: 'Our students work at these companies.' },
  why: { state: 'thinking', line: 'Sound familiar? Most students prepare in pieces.' },
  how: { state: 'coding', line: 'Learn, practise, test, then interview. One plan, in that order.' },
  kobi: { state: 'excited', line: "That's me! Tap the big me." },
  stories: { state: 'listening', line: 'Here is what students say about it.' },
  pricing: { state: 'curious', line: 'Compare the plans side by side.' },
  faq: { state: 'approving', line: 'Most questions are answered here.' },
  footer: { state: 'celebrate', line: 'That is the tour. Ready to start?' },
};
const REACTIONS = ['laughing', 'playful', 'surprised', 'happy'];
const HIDE_KEY = 'cs_freddy_hidden';

const scrollToEl = (el) => el?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const FreddyGuide = ({ onStart }) => {
  const [hidden, setHidden] = useState(() => sessionStorage.getItem(HIDE_KEY) === '1');
  const [step, setStep] = useState('hero');
  const [bubble, setBubble] = useState(false);
  const [menu, setMenu] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [look, setLook] = useState(null);         // where he faces while crawling: [x, y], or null when still
  const [high, setHigh] = useState(true);           // in the top half: bubble and menu open below
  const [left, setLeft] = useState(false);          // on the left half: bubble and menu open to his right
  const menuOpen = useRef(false);
  // the offer code was just applied: he stays quiet and in his corner, off the Plus card
  const offer = useAppliedOffer();
  const offerOn = useRef(false);
  useEffect(() => { offerOn.current = Boolean(offer); }, [offer]);
  const avatar = useRef(null);
  const root = useRef(null);
  const taps = useRef(0);
  const timers = useRef({});

  const sections = () => [...document.querySelectorAll('[data-guide]')];

  // bring him back: the "Show Kobi" pill below, or tapping the big Kobi in Meet Kobi
  const show = useCallback(() => { sessionStorage.removeItem(HIDE_KEY); setHidden(false); }, []);
  useEffect(() => {
    window.addEventListener('cs:kobi-show', show);
    return () => window.removeEventListener('cs:kobi-show', show);
  }, [show]);

  // which section owns the middle of the screen
  useEffect(() => {
    if (hidden) return undefined;
    let raf = 0;
    const check = () => {
      raf = 0;
      const mid = window.innerHeight * 0.45;
      const hit = sections().find((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
      const key = hit?.dataset.guide;
      if (key && STEPS[key]) setStep(key);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [hidden]);

  // movement, in two modes:
  // - hero: he wanders the hero, crawling slowly to a random spot every few
  //   seconds, never over the headline, the copy, the pill or the buttons
  // - after the hero: he follows the scroll down the right edge, from under the
  //   navbar (top) to his resting corner (end of the page)
  // Positions are offsets (--fg-x, --fg-y) from his resting corner.
  useEffect(() => {
    const el = root.current;
    if (hidden || !el) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TOP = 84; const PAD = 16;
    let cur = null; let target = { x: 0, y: 0 }; let raf = 0; let wanderT = 0; let wandering = false; let lastLook = '';
    const rest = () => {
      const size = el.offsetHeight;
      return { left: window.innerWidth - parseFloat(getComputedStyle(el).right) - size, top: window.innerHeight - parseFloat(getComputedStyle(el).bottom) - size, size };
    };
    const heroBox = () => {
      const hero = document.querySelector('[data-guide="hero"]');
      if (!hero) return null;
      const r = hero.getBoundingClientRect();
      return r.bottom > window.innerHeight * 0.55 ? r : null;   // the hero still owns most of the screen
    };
    const blocked = () => ['.lp-hero .lp-h1', '.lp-hero .lp-sub', '.lp-hero .lp-ctas']
      .map((q) => document.querySelector(q)?.getBoundingClientRect()).filter(Boolean);
    const pick = (hero) => {
      const { left, top, size } = rest();
      const minY = Math.max(TOP, hero.top + PAD); const maxY = Math.min(window.innerHeight - size - PAD, hero.bottom - size - PAD);
      const minX = PAD; const maxX = window.innerWidth - size - PAD;
      const avoid = blocked();
      for (let i = 0; i < 20; i += 1) {
        const x = minX + Math.random() * (maxX - minX); const y = minY + Math.random() * Math.max(0, maxY - minY);
        const hit = avoid.some((r) => x < r.right + 12 && x + size > r.left - 12 && y < r.bottom + 12 && y + size > r.top - 12);
        if (!hit) return { x: x - left, y: y - top };
      }
      return { x: 0, y: TOP - top };   // nowhere free: the top right corner
    };
    const edge = () => {
      if (offerOn.current) {
        const card = document.getElementById(`plan-${NEW_YEAR_OFFER.planId}`)?.getBoundingClientRect();
        if (card && card.top < window.innerHeight && card.bottom > 0) return { x: 0, y: 0 };
      }
      const { top } = rest();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      return { x: 0, y: -(1 - p) * Math.max(0, top - TOP) };
    };
    const faceTo = (dx, dy) => {
      const d = Math.hypot(dx, dy);
      const next = d < 3 ? null : [Math.round((dx / d) * 6) / 10, Math.round((-dy / d) * 6) / 10];
      const key = String(next);
      if (key !== lastLook) { lastLook = key; setLook(next); }
    };
    const frame = () => {
      raf = 0;
      if (cur === null || still) cur = { ...target };
      else {
        const k = wandering ? 0.035 : 0.14;   // a slow crawl in the hero, a quick follow on the edge
        cur = { x: cur.x + (target.x - cur.x) * k, y: cur.y + (target.y - cur.y) * k };
      }
      const dx = target.x - cur.x; const dy = target.y - cur.y;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) cur = { ...target };
      faceTo(dx, dy);
      el.style.setProperty('--fg-x', `${cur.x.toFixed(1)}px`);
      el.style.setProperty('--fg-y', `${cur.y.toFixed(1)}px`);
      const { left, top } = rest();
      setHigh(top + cur.y < window.innerHeight * 0.5);
      setLeft(left + cur.x < window.innerWidth * 0.5);
      if (cur.x !== target.x || cur.y !== target.y) raf = requestAnimationFrame(frame);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const wander = () => {
      clearTimeout(wanderT);
      const hero = heroBox();
      if (!hero || still) return;
      if (!menuOpen.current) { target = pick(hero); go(); }
      wanderT = setTimeout(wander, 3500 + Math.random() * 2500);
    };
    const update = () => {
      const hero = still ? null : heroBox();
      if (hero && !wandering) { wandering = true; wander(); }
      else if (!hero) {
        if (wandering) { wandering = false; clearTimeout(wanderT); }
        target = edge();
      }
      go();
    };
    const first = setTimeout(update, 1400);   // after his entrance
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      clearTimeout(first); clearTimeout(wanderT); cancelAnimationFrame(raf);
      window.removeEventListener('scroll', update); window.removeEventListener('resize', update);
    };
  }, [hidden]);

  useEffect(() => { menuOpen.current = menu; }, [menu]);

  // a new section: say its line for a few seconds, with a nod
  useEffect(() => {
    if (hidden) return undefined;
    const show = setTimeout(() => { setBubble(true); avatar.current?.poke('nod'); }, 350);
    const hide = setTimeout(() => setBubble(false), 6500);
    return () => { clearTimeout(show); clearTimeout(hide); };
  }, [step, hidden]);

  // close the menu on outside tap or Esc
  useEffect(() => {
    if (!menu) return undefined;
    const onDown = (e) => { if (!root.current?.contains(e.target)) setMenu(false); };
    const onKey = (e) => { if (e.key === 'Escape') setMenu(false); };
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); window.removeEventListener('keydown', onKey); };
  }, [menu]);

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  const tap = useCallback(() => {
    // three quick taps: a spin; otherwise a bounce and a short reaction
    taps.current += 1;
    clearTimeout(timers.current.taps);
    timers.current.taps = setTimeout(() => { taps.current = 0; }, 900);
    if (taps.current >= 3) { avatar.current?.poke('spin'); taps.current = 0; } else avatar.current?.poke('bounce');
    setReaction(REACTIONS[Math.floor(Math.random() * REACTIONS.length)]);
    clearTimeout(timers.current.react);
    timers.current.react = setTimeout(() => setReaction(null), 2200);
    setBubble(false);
    setMenu((m) => !m);
  }, []);

  if (hidden) {
    return (
      <div className="fg-restore">
        <button type="button" onClick={show} aria-label="Show Kobi, your companion">
          <Sparkles size={13} aria-hidden="true" /> Show Kobi
        </button>
      </div>
    );
  }

  const list = sections();
  const idx = list.findIndex((s) => s.dataset.guide === step);
  const next = idx >= 0 ? list[idx + 1] : null;
  const act = (fn) => () => { setMenu(false); avatar.current?.poke('nod'); fn(); };

  const actions = [
    next
      ? { key: 'next', icon: ArrowDown, label: 'Show me the next part', run: () => scrollToEl(next) }
      : { key: 'top', icon: ArrowDown, label: 'Back to the top', run: () => window.scrollTo({ top: 0, behavior: 'smooth' }), flip: true },
    { key: 'roadmap', icon: Compass, label: 'Find my roadmap', run: () => window.dispatchEvent(new Event('cs:goal-open')) },
    { key: 'plans', icon: Sparkles, label: 'See plans and prices', run: () => scrollToEl(document.getElementById('plans-section')) },
    { key: 'start', icon: ArrowRight, label: 'Start learning free', run: onStart, primary: true },
  ];

  const s = STEPS[step];
  return (
    <div className={`fg ${look ? 'is-crawling' : ''} ${high ? 'is-high' : ''} ${left ? 'is-left' : ''}`} ref={root}>
      {bubble && !menu && !(offer && step === 'pricing') && (
        <p className="fg-bubble" role="status" key={step} onClick={() => setBubble(false)}>{s.line}</p>
      )}
      {menu && (
        <div className="fg-menu" role="menu" aria-label="Kobi">
          {/* who he is, every time he's tapped */}
          <div className="fg-intro">
            <p className="fg-intro-name">I&apos;m Kobi, your companion.</p>
            <p className="fg-intro-text">I&apos;m not a chatbot. I have feelings, I have emotions, and I have you. Let&apos;s learn and grow together.</p>
          </div>
          <p className="fg-menu-head">What would you like to do?</p>
          {actions.map((a) => (
            <button key={a.key} type="button" role="menuitem" className={`fg-item ${a.primary ? 'is-primary' : ''}`} onClick={act(a.run)}>
              <a.icon size={15} className={a.flip ? 'is-flip' : ''} aria-hidden="true" />{a.label}
            </button>
          ))}
          <button type="button" className="fg-hide" onClick={() => { sessionStorage.setItem(HIDE_KEY, '1'); setMenu(false); setHidden(true); }}>
            <X size={13} aria-hidden="true" /> Hide Kobi
          </button>
        </div>
      )}
      <button type="button" className={`fg-btn ${menu ? 'is-open' : ''}`} onClick={tap}
        aria-haspopup="menu" aria-expanded={menu} aria-label="Kobi, your companion. Open actions">
        <Freddy
          ref={avatar}
          className="fg-avatar"
          size="100%"
          state={reaction || s.state}
          lookAt={look || (bubble || menu ? [left ? 0.55 : -0.55, high ? -0.25 : 0.25] : null)}
          followPointer
          ariaLabel="Kobi"
        />
      </button>
    </div>
  );
};

export default FreddyGuide;
