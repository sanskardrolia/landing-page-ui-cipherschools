import { useState } from 'react';
import { CalendarPlus, Check, Lock, Percent, Target } from 'lucide-react';
import WaitlistComing from './WaitlistComing';
import { pad, rupees } from './waitlistUtils';
import { tick } from './sliderTick';

/* ══════════════════════════════════════════════════════════════
   Step between joining and the pass: what's coming, then a game:
   guess what 12 months of the new plan will cost. The real price
   stays hidden until launch. Skipping goes straight to the pass.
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
      <h2 className="wl-guess-h">Here&apos;s what&apos;s coming</h2>
      {/* left: what's coming · right: the price guess (stacks on phones) */}
      <div className="wl-guess-split">
      <WaitlistComing />

      <section className="wl-guess-card" aria-labelledby="wl-guess-q">
        <p id="wl-guess-q" className="wl-guess-q"><Lock size={14} /> Guess the price to <b>unlock perks</b></p>
        <ul className="wl-guess-perks" aria-label="Perks">
          <li><Percent size={13} aria-hidden="true" /> Up to 20% off</li>
          <li className="is-or" aria-hidden="true">and</li>
          <li><CalendarPlus size={13} aria-hidden="true" /> 2 extra months free</li>
        </ul>
        <p className="wl-guess-win"><Target size={14} aria-hidden="true" /> Guess right and these perks are yours</p>
        <p className="wl-guess-of">For 12 months of the new plan</p>
        <output className="wl-guess-num" htmlFor="wl-guess-range" key={amount}>{rupees(amount)}</output>
        <input
          id="wl-guess-range" className="wl-guess-range" type="range" min={MIN} max={MAX} step={STEP} value={amount}
          onChange={(e) => { const v = Number(e.target.value); if (v !== amount) tick(); setAmount(v); }} style={{ '--p': `${pct}%` }}
          aria-label="Your guess for 12 months, in rupees" aria-valuetext={rupees(amount)}
        />
        <div className="wl-guess-scale" aria-hidden="true"><span>{rupees(MIN)}</span><span>{rupees(MAX)}</span></div>
        {/* the note that frames the price: nothing free is going away */}
        <p className="wl-guess-note"><b>Free stays free.</b> The new plan is what we built to take you beyond standard DSA.</p>
        <button type="button" className="wl-guess-go" onClick={() => onDone(amount)}>Lock my guess &amp; see my pass</button>
        <button type="button" className="wl-guess-skip" onClick={() => onDone(null)}>Skip</button>
      </section>
      </div>
    </main>
  );
};

export default WaitlistGuess;
