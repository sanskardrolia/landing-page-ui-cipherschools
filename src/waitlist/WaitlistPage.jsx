import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Copy, Download, Gift, Loader2, ScanSearch, Sparkles, Wrench, X } from 'lucide-react';
import { markWaitlistSeen } from './waitlistGate';
import QRCode from 'qrcode';
import WaitlistPass from './WaitlistPass';
import WaitlistGuess from './WaitlistGuess';
import WaitlistHeardPopup from './WaitlistHeardPopup';
import WaitlistFreddy from './WaitlistFreddy';
import { trackWaitlistHearAboutSubmitted } from './waitlistTracking';
import WaitlistEmailPreview from './WaitlistEmailPreview';
import { WaitlistVoicesCycle, WaitlistVoicesFloat } from './WaitlistVoices';
import { downloadPass, isEmail, showDevTools, joinWaitlist, nameFrom, pad, rupees, saveGuess, saveSource, shareText, shareUrl, spotFor, waitingCount } from './waitlistUtils';
import './waitlist.css';

/* ══════════════════════════════════════════════════════════════
   /waitlist — standalone DEMO page (own route, no site navbar or
   footer, lazy-loaded so the main site's bundle is untouched).
   Minimal white layout: one headline, one input. The pass card stays
   hidden until you join: a pixel splash then dissolves into the pass page.
   DEMO: nothing is sent; see waitlistUtils.js.
   ══════════════════════════════════════════════════════════════ */

const COLS = 16;
const ROWS = 10;
// stable pseudo-random delay per pixel, so the dissolve looks scattered
const CELLS = Array.from({ length: COLS * ROWS }, (_, i) => ((i * 7919) % 97) / 97);


/* Soft gradient trail behind the cursor (canvas; skipped on touch screens and reduced motion) */
const CursorTrail = () => {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !window.matchMedia?.('(pointer: fine)').matches) return undefined;
    const g = c.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    const pts = [];
    let raf = 0;
    // fill the gap between pointer events so fast moves still draw one smooth ribbon
    const onMove = (e) => {
      const t = performance.now();
      const last = pts[pts.length - 1];
      if (last) {
        const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
        const steps = Math.min(24, Math.floor(dist / 5));
        for (let s = 1; s < steps; s++) {
          const f = s / steps;
          pts.push({ x: last.x + (e.clientX - last.x) * f, y: last.y + (e.clientY - last.y) * f, t: last.t + (t - last.t) * f });
        }
      }
      pts.push({ x: e.clientX, y: e.clientY, t });
      if (pts.length > 260) pts.splice(0, pts.length - 260);
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const LIFE = 650;
    function draw() {
      const now = performance.now();
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      g.clearRect(0, 0, innerWidth, innerHeight);
      pts.forEach((p, i) => {
        const k = 1 - (now - p.t) / LIFE;            // 1 → 0 as the point ages
        const r = 10 + 26 * k;
        const hue = i / Math.max(1, pts.length - 1); // tail → head: lilac → orange
        const col = hue > 0.5 ? '243, 145, 46' : '167, 139, 250';
        const grad = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        grad.addColorStop(0, `rgba(${col}, ${0.09 * k})`);
        grad.addColorStop(1, `rgba(${col}, 0)`);
        g.fillStyle = grad;
        g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill();
      });
      raf = pts.length ? requestAnimationFrame(draw) : 0;
    }
    window.addEventListener('pointermove', onMove);
    window.addEventListener('resize', size);
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('resize', size); cancelAnimationFrame(raf); };
  }, []);
  return <canvas ref={ref} className="wl-trail" aria-hidden="true" />;
};

/* Full-screen pixel splash: "cover" fills the screen pixel by pixel, "reveal" dissolves it */
const PixelSplash = ({ phase }) => (
  <div className={`wl-px is-${phase}`} aria-hidden="true" style={{ '--cols': COLS, '--rows': ROWS }}>
    {CELLS.map((d, i) => <i key={i} style={{ '--d': d }} />)}
    <span className="wl-px-label"><span className="wl-px-dots"><b /><b /><b /></span> Building your pass</span>
  </div>
);

const WaitlistPage = () => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle'); // idle · error · loading · guess · done
  const [phase, setPhase] = useState(null);   // pixel splash: cover · reveal · null
  const [asking, setAsking] = useState(false); // "Where did you hear about us?" pop-up, after Join
  const [pass, setPass] = useState(null);
  const [qr, setQr] = useState(null);
  const [copied, setCopied] = useState(false);
  const [count, setCount] = useState(waitingCount);
  const [extra, setExtra] = useState(0); // DEMO: people "joining" after you while the page is open
  const timers = useRef([]);
  const [devTools] = useState(showDevTools);
  const navigate = useNavigate();
  const ref = new URLSearchParams(window.location.search).get('ref');

  useEffect(() => {
    const prev = document.title;
    document.title = 'Join the waitlist · CipherSchools';
    markWaitlistSeen(); // the homepage won't redirect back here during this visit
    const t = timers.current;
    return () => { document.title = prev; t.forEach(clearTimeout); };
  }, []);

  // DEMO: a new sign-up lands every few seconds, so "behind you" and the live count keep climbing
  useEffect(() => {
    if (state !== 'done') return undefined;
    let t;
    const tick = () => { t = setTimeout(() => { setExtra((n) => n + 1 + Math.floor(Math.random() * 2)); tick(); }, 2200 + Math.random() * 2600); };
    tick();
    return () => clearTimeout(t);
  }, [state]);

  const later = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Join: a new email answers "Where did you hear about us?" first (pop-up), then joins
  const submit = (e) => {
    e.preventDefault();
    if (!isEmail(email)) { setState('error'); return; }
    if (spotFor(email)?.source) { join(null); return; }   // already answered with this email
    setAsking(true);
  };

  const join = (heard) => {
    setAsking(false);
    setState('loading');
    let p = joinWaitlist(email, ref);
    if (heard) {
      saveSource(p.email, heard);
      trackWaitlistHearAboutSubmitted({ source: heard.id, detail: heard.detail, referred: !!ref });
      p = { ...p, source: heard };
    }
    QRCode.toDataURL(shareUrl(p.code), { margin: 0, width: 220, color: { dark: '#0B0B0D', light: '#FFFFFF' } }).then(setQr).catch(() => setQr(null));
    // first time: what's coming + the price guess; already guessed (same email again): straight to the pass
    const show = () => { setPass(p); setCount(waitingCount()); setState(p.guess === undefined ? 'guess' : 'done'); window.scrollTo({ top: 0 }); };
    if (reduced()) { later(400, show); return; }
    // button spins → pixels cover the screen → page swaps underneath → pixels dissolve
    later(700, () => setPhase('cover'));
    later(1700, () => { show(); setPhase('reveal'); });
    later(2600, () => setPhase(null));
  };

  const url = pass ? shareUrl(pass.code) : '';
  const copy = () => navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {});
  const linkedIn = pass ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` : '#';
  // WhatsApp: the message and the link go in one text (opens the app on phones, WhatsApp Web on desktop)
  const whatsApp = pass ? `https://wa.me/?text=${encodeURIComponent(`${shareText(pass.number)} ${url}`)}` : '#';

  return (
    <div className={`wl is-${state}`}>
      <header className="wl-top">
        <a href="/" className="wl-logo"><img src="/cipherschools-logo.png" alt="" /> CipherSchools</a>
        <span className="wl-top-right">
          {/* on the pass page the heading already says where they are, so the top right
              shows only what keeps changing: how many joined after them */}
          {state === 'done' && pass
            ? <span className="wl-live" aria-label="Joined after you"><i /> <span><b key={extra}>{(count + extra - pass.number).toLocaleString('en-IN')}</b> <span className="wl-live-long">joined </span>after you</span></span>
            : <span className="wl-live"><i /> {(count + extra).toLocaleString('en-IN')} joined</span>}
          <button type="button" className="wl-close" onClick={() => navigate('/')} aria-label="Close the waitlist and go to the homepage" title="Close">
            <X size={18} />
          </button>
        </span>
      </header>

      {state !== 'done' && state !== 'guess' ? (
        <main className="wl-hero">
          {ref && <span className="wl-invite"><Sparkles size={13} /> A friend saved you a spot</span>}
          {/* two lines on every screen; the font follows the screen width */}
          <h1 aria-label="CipherSchools is upgrading for an A.I. Era.">
            <span className="wl-h-line">
              <span className="wl-word" style={{ '--i': 0 }}>CipherSchools{' '}</span>
              <span className="wl-word" style={{ '--i': 1 }}>is{' '}</span>
              <br className="wl-h-br" />
              <span className="wl-word" style={{ '--i': 2 }}>upgrading</span>
            </span>
            <span className="wl-h-line">
              <span className="wl-word" style={{ '--i': 3 }}>for{' '}</span>
              <span className="wl-word" style={{ '--i': 4 }}>an{' '}</span>
              <span className="wl-word wl-h-brand" style={{ '--i': 5 }}>A.I.{' '}</span>
              <span className="wl-word wl-h-brand" style={{ '--i': 6 }}>Era</span>
            </span>
          </h1>
          {/* why, in one line, then the three skills as a glance */}
          <p className="wl-sub wl-tests" aria-label="DSA isn't enough anymore. Interviews now test how you read, review and build code with A.I.">
            <span className="wl-tests-label"><b>DSA isn&apos;t enough anymore.</b> <span className="wl-nowrap">Interviews test how you</span></span>
            <span className="wl-tests-row" aria-hidden="true">
              <span className="wl-test"><BookOpen size={15} /> Read</span>
              <span className="wl-test"><ScanSearch size={15} /> Review</span>
              <span className="wl-test"><Wrench size={15} /> Build code with A.I.</span>
            </span>
          </p>

          <p className="wl-offer"><Gift size={15} aria-hidden="true" /> Join now, get <b>2 months of Pro access FREE</b></p>
          <form className={`wl-form ${state === 'error' ? 'is-shake' : ''}`} onSubmit={submit} noValidate onAnimationEnd={() => state === 'error' && setState('idle')}>
            <input
              type="email" value={email} placeholder="you@email.com" aria-label="Email address" autoComplete="email"
              onChange={(e) => { setEmail(e.target.value); if (state === 'error') setState('idle'); }} disabled={state === 'loading'}
            />
            <button type="submit" disabled={state === 'loading'}>
              {state === 'loading' ? <><Loader2 size={16} className="wl-spin" /> Joining</> : <>Join waitlist <ArrowRight size={16} /></>}
            </button>
          </form>
          <p className={`wl-note ${state === 'error' ? 'is-err' : ''}`}>{state === 'error' ? 'That email looks off. Try again?' : 'You’ll receive Pro access once we launch. No spam.'}</p>
          <WaitlistVoicesCycle />
        </main>
      ) : state === 'guess' ? (
        <WaitlistGuess pass={pass} onDone={(amount) => {
          saveGuess(pass.email, amount);
          setPass({ ...pass, guess: amount });
          setState('done');
          window.scrollTo({ top: 0 });
        }} />
      ) : (
        <main className="wl-done">
          <section className="wl-done-main">
            <h2>You&apos;re on the list at <em>#{pad(pass.number)}</em></h2>
            <p className="wl-sub">Thanks for joining, {nameFrom(pass.email).split(' ')[0]}. You&apos;ll be the first to know when we launch, so keep an eye on your inbox.</p>
            <p className="wl-perk"><Gift size={16} aria-hidden="true" /> <span><b>2 months of Pro access</b> <span className="wl-nowrap">for FREE</span><small>You&apos;ll receive it once we launch.</small></span></p>
            {pass.guess != null && <p className="wl-guessed">Your 12-month guess: <b>{rupees(pass.guess)}</b> · real price at launch</p>}
          </section>

          <section className="wl-done-pass" aria-label="Your pass">
            <WaitlistPass pass={pass} qr={qr} size="lg" />
            <button type="button" className="wl-dl" onClick={() => downloadPass({ name: nameFrom(pass.email), number: pass.number, joined: pass.joined, code: pass.code, qr })}>
              <Download size={14} /> Download your pass
            </button>
          </section>

          <aside className="wl-ref" aria-label="Refer friends">
            <p className="wl-ref-sub">Invite friends and classmates to join the waitlist too.</p>

            <div className="wl-ref-link">
              <input readOnly value={url} aria-label="Your invite link" onFocus={(e) => e.target.select()} />
              <button type="button" onClick={copy}>{copied ? <><Check size={15} /> Copied</> : <><Copy size={15} /> Copy</>}</button>
            </div>

            <div className="wl-ref-share">
              <a className="wl-btn" href={whatsApp} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="#25D366" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.31-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.49-8.41" /></svg>
                Share on WhatsApp
              </a>
              <a className="wl-btn" href={linkedIn} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="#0A66C2" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>
                Share on LinkedIn
              </a>
            </div>
          </aside>
        </main>
      )}

      {state !== 'done' && state !== 'guess' && <WaitlistVoicesFloat />}
      {/* Freddy's hint chat: join screen only, quiet while the pop-up or splash is up */}
      {(state === 'idle' || state === 'error') && <WaitlistFreddy paused={asking || !!phase} />}
      {/* dev tool: preview of the confirmation email this person gets (local, *.vercel.app or ?dev=1) */}
      {devTools && state === 'done' && pass && <WaitlistEmailPreview pass={pass} />}
      <CursorTrail />
      {asking && <WaitlistHeardPopup onClose={() => setAsking(false)} onConfirm={join} />}
      {phase && <PixelSplash phase={phase} />}
    </div>
  );
};

export default WaitlistPage;
