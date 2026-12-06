import Freddy from './Freddy';
import './AiOrb.css';

/* ══════════════════════════════════════════════════════════════
   The face of Freddy A.I.: Freddy the mascot, drawn small.
   idle     → Freddy idles, then settles so rows of messages stay calm
   thinking → Freddy's thinking state (his body becomes three dots)
   still    → paused, one picture (used outside the chat, e.g. the Ask button)
   The avatar honours prefers-reduced-motion on its own.
   Kept the AiOrb name and props so every place that showed the orb shows Freddy.
   ══════════════════════════════════════════════════════════════ */

const AiOrb = ({ size = 28, thinking = false, still = false, className = '' }) => (
  <span className={`ai-orb ${thinking ? 'is-thinking' : ''} ${className}`} style={{ '--orb': `${size}px` }} aria-hidden="true">
    <Freddy
      className="ai-orb-freddy"
      size="100%"
      state={thinking ? 'thinking' : 'idle'}
      paused={still && !thinking}
      settleAfterMs={thinking ? 0 : 4000}
      ariaLabel="Freddy A.I."
    />
  </span>
);

export default AiOrb;
