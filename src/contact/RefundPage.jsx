import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import { SiteFooter } from '../home/LandingFooter';
import './contact.css';

/* /contact/refund: the 7-day refund in plain words. Every rule here comes from the
   "Return and Refund Policy" part of the terms on the main site (TERMS), except one: those terms still say goods on sale can't be refunded.
   Discounted plans ARE covered (confirmed 28 Dec 2026), so that line has to come out of the terms. */

const EMAIL = 'support@cipherschools.com';
const MAIL_TO = `mailto:${EMAIL}?subject=${encodeURIComponent('Need Refund')}`;
const TERMS = 'https://www.cipherschools.com/terms-and-conditions#return-and-refund-policy';

const STEPS = [
  { when: 'Within 7 days', title: 'Email us', text: <>Write to <a className="ct-link" href={MAIL_TO}>{EMAIL}</a> with the subject “Need Refund”. Use the email you paid with. You don’t have to give a reason.</> },
  { when: 'Next', title: 'We check your order', text: 'We find your payment and make sure it meets the conditions below.' },
  { when: 'In 48–72 hours', title: 'You get your money back', text: 'We refund the same payment method you used. There is no fee.' }
];

const RefundPage = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const prev = document.title;
    document.title = 'Refund Policy | CipherSchools';
    return () => { document.title = prev; };
  }, []);

  return (
    <>
      <div className="ct">
        <div className="ct-wrap">
          <Link className="ct-back" to="/contact"><ArrowLeft size={16} aria-hidden="true" /> Contact us</Link>
          <h1>7-day refund policy</h1>
          <p className="ct-lead">Not happy with your plan? Ask for a refund within 7 days of buying it, and we’ll return your money.</p>
          <a className="ct-btn" href={MAIL_TO}>Request a refund</a>

          <h2>How it works</h2>
          <ol className="ct-steps">
            {STEPS.map((s) => (
              <li key={s.title}>
                <span className="ct-when">{s.when}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>

          <h2>Conditions</h2>
          <ul className="ct-rules">
            <li><Check size={18} className="is-yes" aria-label="Refundable:" /> You bought the plan in the last 7 days.</li>
            <li><Check size={18} className="is-yes" aria-label="Refundable:" /> Plans bought at a discount are covered too.</li>
            <li><Check size={18} className="is-yes" aria-label="Refundable:" /> The plan has not been used.</li>
            <li><X size={18} className="is-no" aria-label="Not refundable:" /> Orders made to your own specifications, or clearly personalised, can’t be refunded.</li>
          </ul>
          <p className="ct-note">We may refuse a request that does not meet these conditions. This is a summary, so please also read the full <a className="ct-link" href={TERMS} target="_blank" rel="noopener noreferrer">Return and Refund Policy</a> in our terms.</p>
        </div>
      </div>
      <SiteFooter />
    </>
  );
};

export default RefundPage;
