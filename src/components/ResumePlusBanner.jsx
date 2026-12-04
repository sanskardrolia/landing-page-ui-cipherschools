import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Briefcase, Code2, GraduationCap, Mic, Sparkles, Trophy, X } from 'lucide-react';
import { PLANS_12M_DATA } from '../pages/PremiumPage';
import './ResumePlusBanner.css';

/* ══════════════════════════════════════════════════════════════
   Slim Plus banner pinned under the site navbar on the resume
   pages. One short line that fits what the learner is doing:
   the landing page pitches "resume → interview"; in the editor
   the line follows the section being filled. Dismiss hides it
   for the rest of the visit. A spacer keeps page content from
   sliding under it.
   ══════════════════════════════════════════════════════════════ */

const PLUS = PLANS_12M_DATA.find((p) => p.id === 'plus');
const OFF_KEY = 'cs_resume_plus_off';

/* what the line says, by context (landing page, or the editor section in focus) */
const LINES = {
  landing: { Icon: Sparkles, text: <>Your resume gets the interview. <b>Plus gets you ready for it.</b></> },
  personal: { Icon: GraduationCap, text: <>First resume? <b>Plus adds what recruiters look for:</b> projects, DSA, mock interviews.</> },
  education: { Icon: GraduationCap, text: <>Grades get you shortlisted. <b>Skills get you hired.</b> Build them with Plus.</> },
  experience: { Icon: Briefcase, text: <>No internship yet? <b>Build real full-stack projects</b> with Plus and list them here.</> },
  skills: { Icon: Code2, text: <>Listing DSA? <b>Back it up</b> with practice and proctored tests in Plus.</> },
  projects: { Icon: Code2, text: <>Need stronger projects? <b>Ship a MERN or Java app</b> with Plus.</> },
  certifications: { Icon: Trophy, text: <>Earn <b>CipherSchools certificates</b> worth adding here, with Plus.</> },
  ready: { Icon: Mic, text: <>Resume done. <b>Now practise the interview:</b> A.I. mock interviews in Plus.</> }
};

const isOff = () => { try { return sessionStorage.getItem(OFF_KEY) === '1'; } catch { return false; } };

/* Sit right under the fixed navbar, matching its left edge and width (it narrows next to the sidebar) */
const useUnderNavbar = (ref) => {
  useLayoutEffect(() => {
    const el = ref.current;
    const nav = document.querySelector('.navbar');
    if (!el || !nav) return undefined;
    const place = () => {
      const r = nav.getBoundingClientRect();
      el.style.top = `${Math.max(0, r.bottom)}px`;
      el.style.left = `${r.left}px`;
      el.style.width = `${r.width}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(nav);
    // the navbar animates its padding (load, scroll): re-measure when that settles
    nav.addEventListener('transitionend', place);
    const late = [300, 800, 1600].map((ms) => setTimeout(place, ms));
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    return () => {
      ro.disconnect(); late.forEach(clearTimeout); nav.removeEventListener('transitionend', place);
      window.removeEventListener('scroll', place); window.removeEventListener('resize', place);
    };
  }, [ref]);
};

const ResumePlusBanner = ({ context = 'landing', newTab = false, onShownChange }) => {
  const [off, setOff] = useState(isOff);
  const ref = useRef(null);
  useUnderNavbar(ref);
  useEffect(() => { onShownChange?.(!off); }, [off, onShownChange]);
  if (off || !PLUS) return null;

  const line = LINES[context] || LINES.landing;
  const { Icon } = line;
  const close = () => { try { sessionStorage.setItem(OFF_KEY, '1'); } catch { /* storage off */ } setOff(true); };

  return (
    <>
      <div className="rpb-spacer" aria-hidden="true" />
      <div className="rpb" ref={ref} role="region" aria-label="CipherSchools Plus">
        <div className="rpb-inner">
          <span className="rpb-tag"><Sparkles size={12} /> Plus</span>
          <span key={context} className="rpb-line"><Icon size={15} className="rpb-icon" /> <span>{line.text}</span></span>
          <span className="rpb-price">
            <strong>{PLUS.priceFormatted}</strong>/yr <s>{PLUS.originalPrice}</s>
            <em>{PLUS.discount}</em> · {PLUS.monthlyPriceFormatted}/mo
          </span>
          <a className="rpb-cta" href="/premium#plans" {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            See Plus <ArrowRight size={14} />
          </a>
          <button type="button" className="rpb-x" onClick={close} aria-label="Hide this banner"><X size={15} /></button>
        </div>
      </div>
    </>
  );
};

export default ResumePlusBanner;
