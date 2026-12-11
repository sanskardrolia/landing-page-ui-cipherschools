import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { startPreview } from '../utils/preview';
import { FOOTER_LINKS } from './landingData';
import './Landing.css';

/* The landing page's footer, shared with other pages (the pricing page).
   Elsewhere, render <SiteFooter />: it brings the landing styles (.lp) and
   hides the old site footer while it is shown. */

const useTryFree = () => {
  const navigate = useNavigate();
  return () => { startPreview(); navigate('/dashboard'); };
};

/* ── 8. Footer: the close, link columns, legal row, then the wordmark ── */
export const LandingFooter = () => {
  const tryFree = useTryFree();
  // the plans section is #plans-section on home and #plans on the pricing page
  const toPlans = (e) => {
    const plans = document.getElementById('plans-section') || document.getElementById('plans');
    if (!plans) return;
    e.preventDefault();
    plans.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <footer className="lp-footer" data-guide="footer">
      <div className="lp-wrap">
        <div className="lp-footer-top">
          <div className="lp-footer-cta">
            <h2>Start your placement prep today</h2>
            <p>Free to start. Upgrade when you are ready.</p>
            <div className="lp-ctas">
              <button type="button" className="lp-btn lp-btn-primary" onClick={tryFree}>Start learning free <ArrowRight size={16} className="lp-arrow" /></button>
              <a href="#plans-section" className="lp-btn lp-btn-dark" onClick={toPlans}>Upgrade to Plus</a>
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

/* For pages other than home: the same footer in place of the site footer */
export const SiteFooter = () => {
  useEffect(() => {
    document.body.classList.add('lp-own-footer');
    return () => document.body.classList.remove('lp-own-footer');
  }, []);
  return <div className="lp lp-footer-only"><LandingFooter /></div>;
};
