import { useState } from 'react';
import { Check, Gift, Mail, Target } from 'lucide-react';
import WaitlistComing from './WaitlistComing';
import { pad, rupees } from './waitlistUtils';
import { tick } from './sliderTick';

/* ══════════════════════════════════════════════════════════════
   Step between joining and the pass: what's coming, then a game:
   guess what 12 months of the new plan will cost. The real price
   stays hidden until launch. Lock or Skip goes to the pass.
   ("Where did you hear about us?" is asked before this, right after Join.)
   ══════════════════════════════════════════════════════════════ */

const MIN = 1000;
const MAX = 30000;
const STEP = 500;

const WaitlistGuess = ({ pass, onDone }) => {
  const [amount, setAmount] = useState(MIN);
  const pct = ((amount - MIN) / (MAX - MIN)) * 100;

  return (
    <main className="wl-hero wl-guess">
      <span className="wl-joined"><Check size={14} /> You&apos;re in at #{pad(pass.number)}</span>
      {/* the hook: joining already earned them something */}
      <h2 className="wl-guess-h">Congratulations!</h2>
      <p className="wl-guess-hook"><Gift size={18} aria-hidden="true" /> <span>You have <b>2 months of Pro access</b> <span className="wl-nowrap">for FREE</span></span></p>
      <p className="wl-guess-mail"><Mail size={14} aria-hidden="true" /> You&apos;ll receive an email once we launch it</p>
      {/* left: what's coming · right: the price guess (stacks on phones) */}
      <div className="wl-guess-split">
      <WaitlistComing />

      <section className="wl-guess-card" aria-labelledby="wl-guess-q">
        <p id="wl-guess-q" className="wl-guess-win"><Target size={14} aria-hidden="true" /> Guess what Pro will cost</p>
        <p className="wl-guess-of">For 12 months of the new plan</p>
        <p className="wl-guess-bonus"><Gift size={13} aria-hidden="true" /> <span>Guess close and get <b>1 extra month</b> <span className="wl-nowrap">of Pro free</span></span></p>
        <output className="wl-guess-num" htmlFor="wl-guess-range" key={amount}>{rupees(amount)}</output>
        <input
          id="wl-guess-range" className="wl-guess-range" type="range" min={MIN} max={MAX} step={STEP} value={amount}
          onChange={(e) => { const v = Number(e.target.value); if (v !== amount) tick(); setAmount(v); }} style={{ '--p': `${pct}%` }}
          aria-label="Your guess for 12 months, in rupees" aria-valuetext={rupees(amount)}
        />
        <div className="wl-guess-scale" aria-hidden="true"><span>{rupees(MIN)}</span><span>{rupees(MAX)}</span></div>
        <button type="button" className="wl-guess-go" onClick={() => onDone(amount)}>Lock my guess &amp; see my pass</button>
        <button type="button" className="wl-guess-skip" onClick={() => onDone(null)}>Skip</button>
      </section>
      </div>
    </main>
  );
};

export default WaitlistGuess;
