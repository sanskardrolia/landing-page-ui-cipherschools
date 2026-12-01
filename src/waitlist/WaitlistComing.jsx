import { Check, Code2, Mic, Plus, ShieldCheck } from 'lucide-react';
import { SiAtlassian, SiGoogle, SiPostman, SiRazorpay, SiSwiggy } from 'react-icons/si';

/* a few company marks for the company-specific tests, in neutral grey */
const COMPANIES = [
  { name: 'Google', Icon: SiGoogle },
  { name: 'Atlassian', Icon: SiAtlassian },
  { name: 'Postman', Icon: SiPostman },
  { name: 'Razorpay', Icon: SiRazorpay },
  { name: 'Swiggy', Icon: SiSwiggy }
];

/* ══════════════════════════════════════════════════════════════
   "What's coming" (after joining): open text, no tiles.
   One line of what we're adding beyond lectures, one line of what
   the plan gives you. DEMO copy: confirm before going live.
   ══════════════════════════════════════════════════════════════ */

const BEYOND = [
  { Icon: Code2, label: 'Practice DSA, system design & dev as you learn' },
  { Icon: Mic, label: 'AI-powered mock interviews' },
  { Icon: ShieldCheck, label: 'AI-proctored, company-specific tests', logos: true },
  { Icon: Plus, label: 'and more', more: true }
];

const WaitlistComing = () => (
  <section className="wl-coming" aria-labelledby="wl-coming-h">
    <h2 id="wl-coming-h" className="wl-sr">What&apos;s coming</h2>
    <p className="wl-beyond-lede">We&apos;re bringing more than lectures:</p>
    <ul className="wl-beyond">
      {BEYOND.map(({ Icon, label, more, logos }, i) => (
        <li key={label} className={more ? 'is-more' : undefined} style={{ '--n': i }}>
          <Icon size={15} aria-hidden="true" />
          <span>
            {label}
            {logos && (
              <span className="wl-beyond-logos" aria-label="like Google, Atlassian, Postman, Razorpay, Swiggy">
                {COMPANIES.map(({ name, Icon: Mark }) => <Mark key={name} title={name} aria-hidden="true" />)}
                <em>+ more</em>
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
    <p className="wl-beyond-get">
      <Check size={15} aria-hidden="true" /> Every new feature, built for next-gen hiring.
    </p>
  </section>
);

export default WaitlistComing;
