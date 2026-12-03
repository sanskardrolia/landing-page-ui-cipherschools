import { useEffect, useRef, useState } from 'react';
import { Users } from 'lucide-react';
import { SiAtlassian, SiGoldmansachs, SiGoogle, SiMeta, SiRazorpay, SiSwiggy, SiZomato } from 'react-icons/si';

/* ══════════════════════════════════════════════════════════════
   Why Pro matters: small WhatsApp-style messages from this year's
   learners, floating around the hero (drift with the cursor, bob gently).
   Wide screens: 4 cards in the side margins; every few seconds one fades
   to a message not on screen. Any card that would cover the copy hides itself.
   Narrow screens: one card under the form that cycles through the messages.
   Each card is drawn as a phone screenshot; profile photos are blurred placeholders.
   DEMO copy: swap in real student messages (with their OK) before launch.
   ══════════════════════════════════════════════════════════════ */

// `me: true` = the phone owner's message (green bubble). Group chats (`group: true`)
// show each sender's name in colour, the members under the title, and a group photo.
const CHATS = [
  { name: 'Ananya K.', company: 'Atlassian', Logo: SiAtlassian, tone: '#8B5CF6', msgs: [
    { t: 'Got the Atlassian offer 🥹 the A.I. mock interview was so close to the real round', at: '9:41 PM' },
    { t: 'Congrats Ananya!! 🎉', at: '9:44 PM', me: true }
  ] },
  { group: true, name: 'Placement Prep 2026 🎯', members: 'Neha, Rahul, Aman, You', tag: 'Placement group · CSE batch', Logo: Users, tone: '#F59E0B', msgs: [
    { from: 'Neha', color: '#C2410C', t: 'Cleared the Flipkart OA 🎉 CipherSchools company tests were spot on', at: '9:12 PM' },
    { from: 'Rahul', color: '#7C3AED', t: 'Same pattern for me! The A.I. mock interviews fixed my nerves 😅', at: '9:14 PM' },
    { t: 'CipherSchools carried our whole batch 🙌', at: '9:15 PM', me: true }
  ] },
  { name: 'Rohit S.', company: 'Razorpay', Logo: SiRazorpay, tone: '#0EA5E9', msgs: [
    { t: 'Razorpay OA cleared ✅ same pattern as the company test here', at: '6:12 PM' },
    { t: 'Let’s gooo 🔥', at: '6:15 PM', me: true }
  ] },
  { group: true, name: 'DSA Grind Squad 🔥', members: 'Sara, Dev, Ishaan, You', tag: 'Study group · 2nd year', Logo: Users, tone: '#06B6D4', msgs: [
    { from: 'Sara', color: '#0E7490', t: 'Anyone else on the CipherSchools graphs track? Finally makes sense', at: '11:02 PM' },
    { from: 'Dev', color: '#BE185D', t: 'Me! 40 problems this week, never managed that before', at: '11:04 PM' },
    { from: 'Ishaan', color: '#15803D', t: 'Their system design notes > any playlist 💯', at: '11:06 PM' }
  ] },
  { name: 'Sneha M.', company: 'Google', Logo: SiGoogle, tone: '#F3912E', msgs: [
    { t: 'They asked me to review A.I.-written code. Did exactly this here 😅', at: '11:05 AM' },
    { t: 'That’s the new normal 💪', at: '11:10 AM', me: true }
  ] },
  { name: 'Karan P.', company: 'Swiggy', Logo: SiSwiggy, tone: '#16A34A', msgs: [
    { t: 'Joined Swiggy as SDE-1 🙌 the system design feedback really helped', at: '8:30 PM' },
    { t: 'So proud of you Karan!', at: '8:33 PM', me: true }
  ] },
  { group: true, name: 'Final Year Squad 🎓', members: 'Tanya, Kabir, You', tag: 'Friends group · final year', Logo: Users, tone: '#A855F7', msgs: [
    { from: 'Tanya', color: '#B45309', t: 'Got the Razorpay internship!! 😭', at: '6:40 PM' },
    { from: 'Kabir', color: '#1D4ED8', t: 'Congrats!! Those CipherSchools mocks paid off 🔥', at: '6:41 PM' },
    { t: 'Pro was worth every rupee fr', at: '6:43 PM', me: true }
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

const Ticks = () => (
  <svg viewBox="0 0 16 11" width="13" height="9" aria-hidden="true"><path fill="#53BDEB" d="M11.07.65 10.4.12a.4.4 0 0 0-.56.07L4.4 7.05 2.3 5.07a.4.4 0 0 0-.56 0l-.6.6a.4.4 0 0 0 0 .57l2.98 2.84c.17.16.44.15.6-.03L11.14 1.2a.4.4 0 0 0-.07-.55Zm4 0-.67-.53a.4.4 0 0 0-.56.07L8.4 7.05l-.8-.76-.98 1.24 1.56 1.48c.17.16.44.15.6-.03L15.14 1.2a.4.4 0 0 0-.07-.55Z" /></svg>
);

/* profile photo, blurred for privacy: a soft head-and-shoulders shape on the person's colour */
const Avatar = ({ tone, group }) => (
  <span className="wl-chat-av" aria-hidden="true">
    <svg viewBox="0 0 40 40">
      <rect width="40" height="40" fill={tone} />
      <circle cx="30" cy="8" r="12" fill="#fff" opacity="0.35" />
      {group ? (
        <>
          {/* a group photo: three friends side by side */}
          <circle cx="11" cy="19" r="5.5" fill="#E8C3A4" /><path d="M1 42c.5-8 4.5-12 10-12s9.5 4 10 12Z" fill="#334155" opacity="0.85" />
          <circle cx="29" cy="19" r="5.5" fill="#D9AE8A" /><path d="M19 42c.5-8 4.5-12 10-12s9.5 4 10 12Z" fill="#7C2D12" opacity="0.8" />
          <circle cx="20" cy="15" r="6" fill="#F3D7BF" /><path d="M8 42c1-9 5.5-13.5 12-13.5S31 33 32 42Z" fill="#1F2937" opacity="0.9" />
        </>
      ) : (
        <>
          <circle cx="20" cy="16" r="7.5" fill="#F3D7BF" />
          <path d="M5 42c1-10 7-15 15-15s14 5 15 15Z" fill="#1F2937" opacity="0.8" />
        </>
      )}
    </svg>
  </span>
);

/* tiny phone + WhatsApp chrome so each card reads as a real screenshot */
const StatusBar = ({ at }) => (
  <span className="wl-chat-status" aria-hidden="true">
    <b>{at.replace(/ [AP]M$/, '')}</b>
    <span>
      <svg viewBox="0 0 16 10" width="12" height="8"><path fill="currentColor" d="M0 7h2.5v3H0zm4.5-2H7v5H4.5zM9 3h2.5v7H9zm4.5-3H16v10h-2.5z" /></svg>
      <svg viewBox="0 0 16 12" width="11" height="8"><path fill="currentColor" d="M8 12 5.6 9.4a3.4 3.4 0 0 1 4.8 0ZM2.8 6.6a7.4 7.4 0 0 1 10.4 0l-1.4 1.4a5.4 5.4 0 0 0-7.6 0ZM0 3.8a11.3 11.3 0 0 1 16 0l-1.4 1.4a9.3 9.3 0 0 0-13.2 0Z" /></svg>
      <svg viewBox="0 0 22 11" width="17" height="8"><rect x="0.5" y="0.5" width="18" height="10" rx="2.5" fill="none" stroke="currentColor" opacity="0.6" /><rect x="2" y="2" width="12" height="7" rx="1.2" fill="currentColor" /><rect x="19.5" y="3.5" width="2" height="4" rx="1" fill="currentColor" opacity="0.6" /></svg>
    </span>
  </span>
);

const Icon = ({ d, size = 12 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path fill="currentColor" d={d} /></svg>
);
const BACK = 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z';
const VIDEO = 'M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z';
const CALL = 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z';
const MORE = 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4m0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4m0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4';
const MIC = 'M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3m5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.9V21h2v-3.1a7 7 0 0 0 6-6.9z';
const SMILE = 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m-3.5 6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3m7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3M12 17.5A5.5 5.5 0 0 1 6.9 14h10.2a5.5 5.5 0 0 1-5.1 3.5';
const CLIP = 'M16.5 6v11.5a4 4 0 0 1-8 0V5a2.5 2.5 0 0 1 5 0v10.5a1 1 0 0 1-2 0V6H10v9.5a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v12.5a5.5 5.5 0 0 0 11 0V6z';

const Chat = ({ chat }) => (
  <figure className="wl-chat">
    <StatusBar at={chat.msgs[chat.msgs.length - 1].at} />
    <figcaption className="wl-chat-head">
      <Icon d={BACK} size={13} />
      <Avatar tone={chat.tone} group={chat.group} />
      <span className="wl-chat-who">
        <b>{chat.name}</b>
        <small>{chat.group ? chat.members : 'online'}</small>
      </span>
      <span className="wl-chat-acts"><Icon d={VIDEO} /><Icon d={CALL} size={11} /><Icon d={MORE} /></span>
    </figcaption>
    <div className="wl-chat-body">
      <span className="wl-chat-day">Today</span>
      {chat.msgs.map((m) => (
        <p key={m.t} className={`wl-bubble ${m.me ? 'is-me' : ''}`}>
          {m.from && <span className="wl-bubble-from" style={{ color: m.color }}>{m.from}</span>}
          {m.t}
          <span className="wl-bubble-at">{m.at}{m.me && <Ticks />}</span>
        </p>
      ))}
    </div>
    <div className="wl-chat-input" aria-hidden="true">
      <span className="wl-chat-field"><Icon d={SMILE} size={11} /> Message <Icon d={CLIP} size={11} /></span>
      <span className="wl-chat-mic"><Icon d={MIC} size={11} /></span>
    </div>
    {/* not part of the screenshot: where they were preparing for, or what the group is */}
    <span className="wl-chat-tag"><chat.Logo aria-hidden="true" /> {chat.tag || `Prepared for ${chat.company}`}</span>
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
