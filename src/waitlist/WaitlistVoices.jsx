import { useEffect, useRef, useState } from 'react';
import { SiAtlassian, SiGoldmansachs, SiGoogle, SiMeta, SiRazorpay, SiSwiggy, SiZomato } from 'react-icons/si';

/* ══════════════════════════════════════════════════════════════
   Why Pro matters: small WhatsApp-style messages from this year's
   learners, floating around the hero (drift with the cursor, bob gently).
   Wide screens: 4 cards in the side margins; every few seconds one fades
   to a message not on screen. Any card that would cover the copy hides itself. Narrow screens: one card under the form that
   cycles through the messages.
   DEMO copy: swap in real student messages (with their OK) before launch.
   ══════════════════════════════════════════════════════════════ */

// `me: true` = our reply (green bubble)
const CHATS = [
  { name: 'Ananya K.', company: 'Atlassian', Logo: SiAtlassian, tone: '#8B5CF6', msgs: [
    { t: 'Got the Atlassian offer 🥹 the A.I. mock interview was so close to the real round', at: '9:41 PM' },
    { t: 'Congrats Ananya!! 🎉', at: '9:44 PM', me: true }
  ] },
  { name: 'Rohit S.', company: 'Razorpay', Logo: SiRazorpay, tone: '#0EA5E9', msgs: [
    { t: 'Razorpay OA cleared ✅ same pattern as the company test here', at: '6:12 PM' },
    { t: 'Let’s gooo 🔥', at: '6:15 PM', me: true }
  ] },
  { name: 'Sneha M.', company: 'Google', Logo: SiGoogle, tone: '#F3912E', msgs: [
    { t: 'They asked me to review A.I.-written code. Did exactly this here 😅', at: '11:05 AM' },
    { t: 'That’s the new normal 💪', at: '11:10 AM', me: true }
  ] },
  { name: 'Karan P.', company: 'Swiggy', Logo: SiSwiggy, tone: '#16A34A', msgs: [
    { t: 'Joined Swiggy as SDE-1 🙌 the system design feedback really helped', at: '8:30 PM' },
    { t: 'So proud of you Karan!', at: '8:33 PM', me: true }
  ] },
  { name: 'Priya R.', company: 'Goldman Sachs', Logo: SiGoldmansachs, tone: '#EC4899', msgs: [
    { t: 'Cleared Goldman Sachs round 2 🙏 the timed company tests made it feel easy', at: '7:02 PM' },
    { t: 'Amazing Priya! 👏', at: '7:05 PM', me: true }
  ] },
  { name: 'Arjun V.', company: 'Meta', Logo: SiMeta, tone: '#2563EB', msgs: [
    { t: 'Meta screen done ✅ explaining my code out loud in mocks really paid off', at: '10:18 PM' },
    { t: 'Proud of you Arjun 🚀', at: '10:21 PM', me: true }
  ] },
  { name: 'Ishita G.', company: 'Zomato', Logo: SiZomato, tone: '#DC2626', msgs: [
    { t: 'Zomato SDE intern offer 🎉 building dev projects alongside DSA made the difference', at: '5:47 PM' },
    { t: 'Congrats Ishita!! 🥳', at: '5:50 PM', me: true }
  ] }
];

const SWAP_EVERY = 3200; // ms between swaps; one card changes at a time
const FADE = 450;        // ms, must match .wl-fc-chat.is-out in waitlist.css

// where each card floats on wide screens (side margins, clear of the centred copy)
const SPOTS = [
  { side: 'left', x: '5%', y: '20%', rot: -3, depth: 16 },
  { side: 'right', x: '5%', y: '17%', rot: 3, depth: 22 },
  { side: 'left', x: '8%', y: '57%', rot: 2, depth: 26 },
  { side: 'right', x: '7%', y: '54%', rot: -2, depth: 14 }
];

const initials = (name) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

const Ticks = () => (
  <svg viewBox="0 0 16 11" width="13" height="9" aria-hidden="true"><path fill="#53BDEB" d="M11.07.65 10.4.12a.4.4 0 0 0-.56.07L4.4 7.05 2.3 5.07a.4.4 0 0 0-.56 0l-.6.6a.4.4 0 0 0 0 .57l2.98 2.84c.17.16.44.15.6-.03L11.14 1.2a.4.4 0 0 0-.07-.55Zm4 0-.67-.53a.4.4 0 0 0-.56.07L8.4 7.05l-.8-.76-.98 1.24 1.56 1.48c.17.16.44.15.6-.03L15.14 1.2a.4.4 0 0 0-.07-.55Z" /></svg>
);

const Chat = ({ chat }) => (
  <figure className="wl-chat">
    <figcaption className="wl-chat-head">
      <span className="wl-chat-av" style={{ background: chat.tone }}>{initials(chat.name)}</span>
      <span className="wl-chat-who">
        <b>{chat.name}</b>
        <small><chat.Logo aria-hidden="true" /> Prepared for {chat.company}</small>
      </span>
    </figcaption>
    <div className="wl-chat-body">
      {chat.msgs.map((m) => (
        <p key={m.t} className={`wl-bubble ${m.me ? 'is-me' : ''}`}>
          {m.t}
          <span className="wl-bubble-at">{m.at}{m.me && <Ticks />}</span>
        </p>
      ))}
    </div>
  </figure>
);

/* wide screens: the 4 floating cards */
export const WaitlistVoicesFloat = () => {
  const ref = useRef(null);
  const [shown, setShown] = useState([0, 1, 2, 3]); // which chat sits in each spot
  const current = useRef([0, 1, 2, 3]);
  const [out, setOut] = useState(-1);                // spot that is fading out

  // every few seconds one spot fades out and comes back with a chat that isn't on screen
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let tick = 0;
    let next = SPOTS.length;
    let swap;
    const t = setInterval(() => {
      const spot = tick % SPOTS.length;
      tick += 1;
      setOut(spot);
      swap = setTimeout(() => {
        // worked out here, not inside setShown, so the queue only moves once per swap
        const cur = current.current;
        let n = next % CHATS.length;
        while (cur.includes(n)) n = (n + 1) % CHATS.length;
        next = n + 1;
        current.current = cur.map((c, k) => (k === spot ? n : c));
        setShown(current.current);
        setOut(-1);
      }, FADE);
    }, SWAP_EVERY);
    return () => { clearInterval(t); clearTimeout(swap); };
  }, []);

  // drift with the cursor (parallax by depth)
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let raf = 0;
    const onMove = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--mx', ((e.clientX / innerWidth) - 0.5).toFixed(3));
        el.style.setProperty('--my', ((e.clientY / innerHeight) - 0.5).toFixed(3));
      });
    };
    window.addEventListener('pointermove', onMove);
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
  }, []);

  // hide any card that would sit on the copy at this window size
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const PAD = 16;
    const hits = (a, b) => a.left < b.right + PAD && a.right > b.left - PAD && a.top < b.bottom + PAD && a.bottom > b.top - PAD;
    const check = () => {
      const copy = [...document.querySelectorAll('.wl-word, .wl-tests-label, .wl-test, .wl-offer, .wl-form, .wl-note, .wl-invite, .wl-top')].map((n) => n.getBoundingClientRect());
      el.querySelectorAll('.wl-fc').forEach((card) => {
        card.classList.remove('is-hidden');
        const r = card.getBoundingClientRect();
        if (r.bottom > innerHeight || copy.some((c) => hits(r, c))) card.classList.add('is-hidden');
      });
    };
    const t = setTimeout(check, shown.join() === '0,1,2,3' ? 1300 : 0); // first run waits for the heading to settle
    window.addEventListener('resize', check);
    return () => { clearTimeout(t); window.removeEventListener('resize', check); };
  }, [shown]);

  return (
    <section ref={ref} className="wl-fcs" aria-label="Why Pro matters: messages from this year's learners">
      {SPOTS.map((s, i) => {
        const c = CHATS[shown[i]];
        return (
          <div key={i} className="wl-fc" style={{ [s.side]: s.x, top: s.y, '--d': s.depth, '--r': `${s.rot}deg`, '--n': i }}>
            <div className="wl-fc-bob">
              <div key={c.name} className={`wl-fc-chat ${out === i ? 'is-out' : ''}`}><Chat chat={c} /></div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

/* narrow screens: one card under the form; the messages cross-fade in place
   (all stacked in one grid cell, so the space never jumps or goes blank) */
export const WaitlistVoicesCycle = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setI((n) => (n + 1) % CHATS.length), 4200);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="wl-cycle" aria-label="Why Pro matters: messages from this year's learners">
      <div className="wl-cycle-stack">
        {CHATS.map((c, n) => (
          <div key={c.name} className={`wl-cycle-card ${n === i ? 'is-on' : ''}`} aria-hidden={n !== i || undefined}><Chat chat={c} /></div>
        ))}
      </div>
      <span className="wl-cycle-dots" aria-hidden="true">{CHATS.map((c, n) => <i key={c.name} className={n === i ? 'is-on' : ''} />)}</span>
    </section>
  );
};
