import { Building2, FileSearch, Lock, Mic, Network, Sparkles } from 'lucide-react';

/* ══════════════════════════════════════════════════════════════
   "What's coming": a quiet row under the email form (part of the
   page, not floating). Five headline features of the new platform,
   then one tile that keeps the plans' price and the new look under
   wraps until launch. DEMO copy: confirm before going live.
   ══════════════════════════════════════════════════════════════ */

/* short titles on the tiles; the full line stays as the hover tip and for screen readers */
const FEATURES = [
  { Icon: Sparkles, title: 'Buddy A.I.', line: 'A tutor inside every lecture and problem' },
  { Icon: Mic, title: 'A.I. interviews', line: 'Real mock rounds, feedback in minutes' },
  { Icon: FileSearch, title: 'Code reviews', line: 'Read, review and fix A.I. code' },
  { Icon: Network, title: 'System design', line: 'HLD and LLD, the way interviews ask' },
  { Icon: Building2, title: 'Company tags', line: '450+ problems tagged by company' }
];

const VERBS = ['Design', 'Write', 'Debug', 'Solve'];

const WaitlistComing = () => (
  <section className="wl-coming" aria-labelledby="wl-coming-h">
    <h2 id="wl-coming-h" className="wl-coming-h">What&apos;s coming</h2>
    {/* the idea behind the row: you do things here, not just watch */}
    <p className="wl-coming-lede">
      Not just lectures: <span className="wl-verbs">{VERBS.map((v, i) => <b key={v} style={{ '--n': i }}>{v}</b>)}</span> in one place.
    </p>
    <ul className="wl-coming-row">
      {FEATURES.map(({ Icon, title, line }, i) => (
        <li key={title} className="wl-ft" style={{ '--n': i }} title={line}>
          <span className="wl-ft-icon"><Icon size={15} /></span>
          <b>{title}</b>
          <span className="wl-sr">: {line}</span>
        </li>
      ))}
      {/* plans and the new look: shown up front, the details stay blurred until launch */}
      <li className="wl-ft wl-ft-reveal" style={{ '--n': FEATURES.length }} title="New plans and a new look, revealed at launch">
        <span className="wl-ft-icon"><Lock size={14} /></span>
        <b>New plans</b>
        <span className="wl-ft-blur" aria-hidden="true"><em>₹•••</em><i /><i /></span>
        <span className="wl-ft-tag">At launch</span>
      </li>
    </ul>
  </section>
);

export default WaitlistComing;
