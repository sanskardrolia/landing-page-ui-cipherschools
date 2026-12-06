import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import Freddy from '../components/Freddy';
import { trackWaitlistFreddyClosed, trackWaitlistFreddyOpened, trackWaitlistFreddyViewed } from './waitlistTracking';

/* ══════════════════════════════════════════════════════════════
   Kobi on the join screen: a one-way chat in the bottom-right
   corner. He types a few hints about what's coming, one at a time,
   then folds away to just himself (tap to read them again).
   Every visit (and reload) plays it again from the first line.
   Never in the way of joining:
   - waits while the email field has focus, and while `paused`
     (the "heard about us" pop-up or the pixel splash is up)
   - the page only mounts him on the join screen
   - phone: one bubble at a time; × folds him away
   The hints follow WaitlistComing. DEMO copy: confirm before going live.
   ══════════════════════════════════════════════════════════════ */

const SCRIPT = [
  { state: 'happy', text: "Hi, I'm Kobi, your companion. I'm not a chatbot. I have feelings, I have emotions, and I have you. Let's learn and grow together." },
  { state: 'curious', text: "I've seen what's coming to CipherSchools. Want a few hints?" },
  { state: 'coding', hint: 1, text: "You won't only watch lectures. You'll practise DSA, system design and dev right next to them." },
  { state: 'playful', hint: 2, text: 'Mock interviews with an A.I. interviewer. I might be the one asking.' },
  { state: 'curious', hint: 3, text: "Tests built the way real companies hire. You'll recognise a few names." },
  { state: 'surprised', hint: 4, text: "And one more thing I'm not allowed to show yet." },
  { state: 'excited', text: 'Join the waitlist and you get 2 months of Pro free at launch.', cta: true },
];
const HINTS = SCRIPT.filter((m) => m.hint).length;
const START = 3200;        // after the headline has landed
const TYPING = 2000;       // the "..." before each line
const FOLD_AFTER = 14000;   // after the last line, fold to just Freddy

const WaitlistFreddy = ({ paused = false }) => {
  const [count, setCount] = useState(0);   // lines said so far (every visit starts from the first line)
  const [typing, setTyping] = useState(false);
  const [open, setOpen] = useState(true);
  const [phone, setPhone] = useState(() => window.matchMedia('(max-width: 640px)').matches);
  const avatar = useRef(null);
  const pausedRef = useRef(paused);
  const openRef = useRef(open);

  useEffect(() => { pausedRef.current = paused; }, [paused]);
  useEffect(() => { openRef.current = open; }, [open]);
  useEffect(() => { trackWaitlistFreddyViewed(); }, []);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const on = () => setPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // the script: type, say, wait to be read, next; holds while the visitor is busy
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = 0; let i = 0;
    const busy = () => pausedRef.current || !openRef.current || document.hidden
      || document.activeElement?.closest?.('.wl-form');
    const step = () => {
      if (busy()) { t = setTimeout(step, 800); return; }
      setTyping(true);
      t = setTimeout(() => {
        setTyping(false);
        i += 1;
        setCount(i);
        avatar.current?.poke('nod');
        if (i >= SCRIPT.length) {
          t = setTimeout(() => setOpen(false), FOLD_AFTER);
          return;
        }
        t = setTimeout(step, 4000 + SCRIPT[i - 1].text.length * 50);   // time to read it, slowly
      }, still ? 0 : TYPING);
    };
    t = setTimeout(step, START);
    return () => clearTimeout(t);
  }, []);

  const toggle = () => {
    avatar.current?.poke('bounce');
    if (count === 0) return;   // nothing said yet: just a hop
    if (open) { setOpen(false); trackWaitlistFreddyClosed({ said: count }); return; }
    setOpen(true);
    trackWaitlistFreddyOpened({ said: count });
  };

  const said = SCRIPT.slice(0, count);
  const visible = phone ? (typing ? [] : said.slice(-1)) : said.slice(-3);   // phone: the dots take the last line's place
  const now = typing ? 'thinking' : (said[said.length - 1]?.state || 'idle');

  return (
    <aside className={`wl-fred ${open && (count > 0 || typing) ? 'is-open' : ''}`} aria-label="Kobi">
      {open && (count > 0 || typing) && (
        <div className="wl-fred-chat">
          <div className="wl-fred-head">
            <span className="wl-fred-name">Kobi</span>
            {HINTS > 0 && <span className="wl-fred-count">{Math.min(HINTS, said.filter((m) => m.hint).length)}/{HINTS} hints</span>}
            <button type="button" className="wl-fred-x" onClick={toggle} aria-label="Hide Kobi's hints"><X size={13} /></button>
          </div>
          <ol className="wl-fred-list" aria-live="polite">
            {visible.map((m) => (
              <li key={m.text} className={`wl-fred-msg ${m.cta ? 'is-cta' : ''}`}>
                {m.hint && <span className="wl-fred-tag">Hint {m.hint}</span>}
                {m.text}
              </li>
            ))}
            {typing && <li className="wl-fred-msg wl-fred-typing" aria-label="Kobi is typing"><i /><i /><i /></li>}
          </ol>
        </div>
      )}
      <button type="button" className="wl-fred-me" onClick={toggle} aria-expanded={count > 0 ? open : undefined}
        aria-label={open ? "Hide Kobi's hints" : "Show Kobi's hints"}>
        <Freddy ref={avatar} size="100%" state={now} lookAt={open ? [-0.45, 0.35] : null} ariaLabel="Kobi" />
        {!open && count > 0 && <span className="wl-fred-badge" aria-hidden="true">{HINTS}</span>}
      </button>
    </aside>
  );
};

export default WaitlistFreddy;
