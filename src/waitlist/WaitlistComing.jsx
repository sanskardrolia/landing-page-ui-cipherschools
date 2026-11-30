import { Bug, Check, ClipboardList, Mic, Network, Wand2 } from 'lucide-react';

/* ══════════════════════════════════════════════════════════════
   "What's coming" (after joining): open text, no tiles.
   One line of what we're adding beyond lectures, one line of what
   the plan gives you. DEMO copy: confirm before going live.
   ══════════════════════════════════════════════════════════════ */

const BEYOND = [
  { Icon: ClipboardList, label: 'Practice questions' },
  { Icon: Network, label: 'System design' },
  { Icon: Bug, label: 'Debugging' },
  { Icon: Mic, label: 'Mock interviews' },
  { Icon: Wand2, label: 'Vibe coding' }
];

const WaitlistComing = () => (
  <section className="wl-coming" aria-labelledby="wl-coming-h">
    <h2 id="wl-coming-h" className="wl-sr">What&apos;s coming</h2>
    <p className="wl-beyond-lede">We&apos;re bringing more than lectures:</p>
    <ul className="wl-beyond">
      {BEYOND.map(({ Icon, label }, i) => (
        <li key={label} style={{ '--n': i }}><Icon size={15} aria-hidden="true" />{label}</li>
      ))}
    </ul>
    <p className="wl-beyond-get">
      <Check size={15} aria-hidden="true" /> Every new feature, built for next-gen hiring.
    </p>
  </section>
);

export default WaitlistComing;
