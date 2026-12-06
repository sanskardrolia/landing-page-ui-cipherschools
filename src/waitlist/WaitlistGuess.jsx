import { useState } from 'react';
import { Check, Gift, Mail, Target } from 'lucide-react';
import WaitlistComing from './WaitlistComing';
import WaitlistSource from './WaitlistSource';
import { pad, rupees } from './waitlistUtils';
import { tick } from './sliderTick';

/* ══════════════════════════════════════════════════════════════
   Step between joining and the pass: what's coming, then a game:
   guess what 12 months of the new plan will cost. The real price
   stays hidden until launch. Skipping goes straight to the pass.
   Under the slider: where they heard about us (required dropdown),
   handed to onDone with the guess. Lock and Skip both need an answer
   ("Other" needs a few words); without one the field shows an error.
   ══════════════════════════════════════════════════════════════ */

const MIN = 1000;
const MAX = 30000;
const STEP = 500;

const WaitlistGuess = ({ pass, onDone }) => {
  const [amount, setAmount] = useState(MIN);
  const [source, setSource] = useState(null);
  const [srcError, setSrcError] = useState(false);
  const srcOk = !!source && (source.id !== 'other' || !!source.text?.trim());
  // Lock and Skip both need the source; without it, show the error and focus the field
  const finish = (guess) => {
    if (!srcOk) { setSrcError(true); document.getElementById(source?.id === 'other' ? 'wl-src-other' : 'wl-src-select')?.focus(); return; }
    onDone(guess, source);
  };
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
        <WaitlistSource value={source} error={srcError} onChange={(v) => { setSource(v); setSrcError(false); }} />
        <button type="button" className="wl-guess-go" onClick={() => finish(amount)}>Lock my guess &amp; see my pass</button>
        <button type="button" className="wl-guess-skip" onClick={() => finish(null)}>Skip</button>
      </section>
      </div>
    </main>
  );
};

export default WaitlistGuess;
