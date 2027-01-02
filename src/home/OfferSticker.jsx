import { useEffect, useState } from 'react';
import { ArrowRight, Gift, X } from 'lucide-react';
import { NEW_YEAR_OFFER, applyOffer, newYearOfferLeft } from '../data/offer';
import { getEnrollment } from '../utils/enrollment';
import './OfferSticker.css';

/* Home and pricing pages: the New Year offer as a paper coupon stuck on the right (200 × 200, no box behind it).
   Open beside the hero on wide screens. Past the hero, or on narrow screens, it tucks into a small
   tab on the edge so it never covers the page. Closing or reopening it is remembered for the visit.
   "Grab it" goes to the Plus card in the pricing section with the code copied and applied.
   Not shown to learners with a plan, or once the offer ends (data/offer.js). */

const KEY = 'cs_offer_sticker'; // 'open' | 'closed', once the visitor has chosen
const readChoice = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
const ROOM = '(min-width: 1270px)'; // enough space beside the headline
const HERO = 360;                   // px scrolled before it tucks away (`tuckAt` on a page with a shorter hero)
const hasRoom = (tuckAt) => window.matchMedia(ROOM).matches && window.scrollY < tuckAt;

/* Bring the Plus card to the middle of the screen; once more after the scroll, as sections on the
   way can change height while they load. */
const goToPlus = (planId) => {
  const card = document.getElementById(`plan-${planId}`);
  if (!card) return;
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = () => card.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'center' });
  go();
  let last = -1;
  const settle = setInterval(() => {
    if (Math.abs(window.scrollY - last) > 1) { last = window.scrollY; return; }
    clearInterval(settle);
    const r = card.getBoundingClientRect();
    if (Math.abs(r.top + r.height / 2 - window.innerHeight / 2) > 40) go();
    card.querySelector('button')?.focus({ preventScroll: true });
  }, 200);
};

const OfferSticker = ({ tuckAt = HERO }) => {
  const [show] = useState(() => !getEnrollment() && newYearOfferLeft() > 0);
  const [choice, setChoice] = useState(readChoice);
  const [room, setRoom] = useState(() => hasRoom(tuckAt));
  useEffect(() => {
    const update = () => setRoom(hasRoom(tuckAt));
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [tuckAt]);
  if (!show) return null;

  const { planId, months } = NEW_YEAR_OFFER;
  const choose = (v) => { setChoice(v); try { sessionStorage.setItem(KEY, v); } catch { /* blocked */ } };
  const grab = () => { applyOffer(); choose('closed'); goToPlus(planId); };
  const open = choice ? choice === 'open' : room;

  if (!open) {
    return (
      <button type="button" className="ofs-tab" onClick={() => choose('open')} aria-label={`Show the offer: ${months} months of Plus for free`}>
        <Gift size={16} /><span>{months} months FREE</span>
      </button>
    );
  }
  return (
    <aside className="ofs" aria-label="New Year offer">
      <button type="button" className="ofs-paper" onClick={grab} aria-label={`Grab ${months} months of Plus for free`}>
        <span className="ofs-top">New Year offer</span>
        <span className="ofs-big">FREE</span>
        <span className="ofs-what">{months} months of Plus</span>
        <span className="ofs-cta">Grab it <ArrowRight size={14} /></span>
      </button>
      <button type="button" className="ofs-x" onClick={() => choose('closed')} aria-label="Close the offer"><X size={14} /></button>
    </aside>
  );
};

export default OfferSticker;
