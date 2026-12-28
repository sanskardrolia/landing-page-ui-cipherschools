import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SiteFooter } from '../home/LandingFooter';
import './contact.css';

/* /contact: how to reach the team, where to look first, and the company details
   (the payment provider needs those on the page). Same content as cipherschools.com/contact.
   The careers page only exists on the main site, so that link goes there. */

const EMAIL = 'support@cipherschools.com';

const TOPICS = [
  { title: 'Plans and payments', text: 'Write from the email you paid with, so we can find your payment.', link: 'Refund policy', to: '/contact/refund' },
  { title: 'Account and login', text: 'Tell us your account email and what you see on the screen.', link: 'Reset your password', to: '/login?forgot=1' },
  { title: 'Universities', text: 'Training, assessments and placement support for your campus.', link: 'See what we offer', to: '/university' },
  { title: 'Careers', text: 'Questions about a role, or about an application you sent.', link: 'Open roles', to: 'https://www.cipherschools.com/careers' }
];

const ContactPage = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' }); // opened from a footer link
    const prev = document.title;
    document.title = 'Contact Us | CipherSchools';
    return () => { document.title = prev; };
  }, []);

  return (
    <>
      <div className="ct">
        <div className="ct-wrap">
          <h1>Contact Us</h1>
          <p className="ct-lead">Need help with your plan, a payment or your account? Email us, and our team will get back to you as soon as possible.</p>
          <a className="ct-btn" href={`mailto:${EMAIL}`}>Email support</a>

          <h2>What is it about?</h2>
          <ul className="ct-topics">
            {TOPICS.map((t) => (
              <li key={t.title}>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                {t.to.startsWith('/')
                  ? <Link className="ct-link" to={t.to}>{t.link}</Link>
                  : <a className="ct-link" href={t.to} target="_blank" rel="noopener noreferrer">{t.link}</a>}
              </li>
            ))}
          </ul>

          <h2>Company Details</h2>
          <dl className="ct-company">
            <div><dt>Merchant Legal Entity Name:</dt><dd>HIRESCRIPT SOLUTION PRIVATE LIMITED</dd></div>
            <div><dt>Operational Address:</dt><dd>Orbit Signature Walk, Mohali, Punjab, 140603, India</dd></div>
            <div><dt>Email ID:</dt><dd><a className="ct-link" href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
          </dl>
          <p className="ct-updated">Last Updated: 7 July 2025</p>
        </div>
      </div>
      <SiteFooter />
    </>
  );
};

export default ContactPage;
