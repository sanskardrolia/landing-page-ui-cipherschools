import { useState } from 'react';
import { Check, Lock } from 'lucide-react';
import WaitlistComing from './WaitlistComing';
import { pad, rupees } from './waitlistUtils';

/* ══════════════════════════════════════════════════════════════
   Step between joining and the pass: what's coming, then a game:
   guess what 12 months of the new plan will cost. The real price
   stays hidden until launch. Skipping goes straight to the pass.
   ══════════════════════════════════════════════════════════════ */

const MIN = 8000;
const MAX = 30000;
const STEP = 500;

const WaitlistGuess = ({ pass, onDone }) => {
  const [amount, setAmount] = useState(MIN);
  const pct = ((amount - MIN) / (MAX - MIN)) * 100;
  return (
    <main className="wl-hero wl-guess">
      <span className="wl-joined"><Check size={14} /> You&apos;re in at #{pad(pass.number)}</span>
      <h2 className="wl-guess-h">Here&apos;s what&apos;s coming</h2>
      <WaitlistComing />

      <section className="wl-guess-card" aria-labelledby="wl-guess-q">
        <p id="wl-guess-q" className="wl-guess-q"><Lock size={14} /> Guess the price: <b>12 months</b> of the new plan</p>
        <output className="wl-guess-num" htmlFor="wl-guess-range" key={amount}>{rupees(amount)}</output>
        <input
          id="wl-guess-range" className="wl-guess-range" type="range" min={MIN} max={MAX} step={STEP} value={amount}
          onChange={(e) => setAmount(Number(e.target.value))} style={{ '--p': `${pct}%` }}
          aria-label="Your guess for 12 months, in rupees" aria-valuetext={rupees(amount)}
        />
        <div className="wl-guess-scale" aria-hidden="true"><span>{rupees(MIN)}</span><span>{rupees(MAX)}</span></div>
        <button type="button" className="wl-guess-go" onClick={() => onDone(amount)}>Lock my guess &amp; see my pass</button>
        <button type="button" className="wl-guess-skip" onClick={() => onDone(null)}>Skip</button>
      </section>
    </main>
  );
};

export default WaitlistGuess;
