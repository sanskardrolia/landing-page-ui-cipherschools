import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { track } from '../utils/analytics';
import './PlusPill.css';

/* ══════════════════════════════════════════════════════════════
   Pill-shaped Plus banner that floats just under the navbar pill on
   the free-tool landing pages (resume builder, ATS checker, compiler).
   It stays out of the way:
   - hidden on the first screen (the tool itself is the point there)
   - tucked away while the page's own Plus section or the footer is on
     screen, so the offer never shows twice at once
   - × hides it for the rest of the visit
   ══════════════════════════════════════════════════════════════ */

const OFF_KEY = 'cs_plus_pill_off';

const LINES = {
  resume: { long: 'Resume ready? Get interview-ready with Plus.', short: 'Ace the interview' },
  ats: { long: 'Score sorted? Clear the rounds that follow with Plus.', short: 'Clear every round' },
  compiler: { long: 'Code runs? Make it interview-ready with Plus.', short: 'Ace the interview' },
};

const isOff = () => { try { return sessionStorage.getItem(OFF_KEY) === '1'; } catch { return false; } };

/* centre the pill under the navbar's visible pill (it moves next to the sidebar and on scroll) */
const useUnderNav = (ref) => {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    const place = () => {
      raf = 0;
      const nav = document.querySelector('.navbar .navbar-container') || document.querySelector('.navbar');
      if (!nav) return;
      const r = nav.getBoundingClientRect();
      el.style.top = `${Math.max(0, r.bottom) + 10}px`;
      el.style.left = `${r.left + r.width / 2}px`;
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(place); };
    place();
    const late = [300, 800, 1600].map((ms) => setTimeout(place, ms));
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf); late.forEach(clearTimeout);
      window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue);
    };
  }, [ref]);
};

/* page: 'resume' | 'ats' | 'compiler'; avoid: selector of the page's own Plus section */
const PlusPill = ({ page, avoid }) => {
  const [off, setOff] = useState(isOff);
  const [shown, setShown] = useState(false);
  const ref = useRef(null);
  useUnderNav(ref);

  useEffect(() => {
    if (off) return undefined;
    let raf = 0;
    const onScreen = (sel) => [...document.querySelectorAll(sel)].some((n) => {
      const r = n.getBoundingClientRect();
      return r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15;
    });
    const check = () => {
      raf = 0;
      const pastHero = window.scrollY > window.innerHeight * 0.6;
      const clash = onScreen([avoid, '.footer-wrapper', '.lp-footer'].filter(Boolean).join(','));
      setShown(pastHero && !clash);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue); };
  }, [off, avoid]);

  if (off) return null;
  const line = LINES[page] || LINES.resume;
  const hide = () => { try { sessionStorage.setItem(OFF_KEY, '1'); } catch { /* storage off */ } setOff(true); };

  return (
    <div className={`plus-pill ${shown ? 'is-shown' : ''}`} ref={ref} role="region" aria-label="CipherSchools Plus" aria-hidden={!shown}>
      <a
        className="plus-pill-link"
        href="/premium"
        tabIndex={shown ? 0 : -1}
        onClick={() => track('plus_pill_click', { page })}
      >
        <span className="plus-pill-tag"><Sparkles size={12} /> Plus</span>
        <span className="plus-pill-long">{line.long}</span>
        <span className="plus-pill-short">{line.short}</span>
        <span className="plus-pill-cta">Upgrade <ArrowRight size={14} /></span>
      </a>
      <button type="button" className="plus-pill-x" onClick={hide} tabIndex={shown ? 0 : -1} aria-label="Hide the Plus banner">
        <X size={14} />
      </button>
    </div>
  );
};

export default PlusPill;
