/* ══════════════════════════════════════════════════════════════
   A "tick" each time the price slider moves a step.

   Browsers can't drive a MacBook's Force Touch trackpad (there is no
   web haptics API on macOS, in any browser), so on a Mac the tick is
   a very short, quiet click sound, like a detent, plus the number's
   bump on screen. Phones get a real buzz where the browser allows it:
     Android (Chrome, etc.) → navigator.vibrate
     iPhone (Safari 18+)    → toggling a hidden native switch, which
                              iOS answers with its own haptic tap
   Muted for people who ask for reduced motion.
   ══════════════════════════════════════════════════════════════ */

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* a Mac, not an iPad (iPads also report "MacIntel", but have touch points) */
export const isMac = () => {
  if (typeof navigator === 'undefined') return false;
  const p = navigator.userAgentData?.platform || navigator.platform || '';
  return /mac/i.test(p) && (navigator.maxTouchPoints || 0) <= 1;
};
const isIOS = () => typeof navigator !== 'undefined'
  && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1));

/* Mac: a crisp detent click, like a dial notch. Two layers:
   a bright "snap" (a burst of filtered noise) and a short low
   "body" (a pitched-down sine) so it feels solid, not tinny. */
const VOLUME = 0.8; // overall loudness, 0 to 1 (peaks around 0.45, no clipping)
let ctx = null;
let noise = null;
const click = () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx ||= new AC();
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime;

  const out = ctx.createGain();
  out.gain.value = VOLUME;
  out.connect(ctx.destination);

  // snap: 10 ms of noise through a band-pass around 3.2 kHz
  if (!noise) {
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.012), ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  }
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 3200;
  band.Q.value = 1.4;
  const snap = ctx.createGain();
  snap.gain.setValueAtTime(1, t);
  snap.gain.exponentialRampToValueAtTime(0.001, t + 0.012);
  src.connect(band).connect(snap).connect(out);
  src.start(t);

  // body: a quick low thump, 220 → 90 Hz over ~25 ms
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.025);
  const body = ctx.createGain();
  body.gain.setValueAtTime(0.0001, t);
  body.gain.exponentialRampToValueAtTime(0.9, t + 0.002);
  body.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  osc.connect(body).connect(out);
  osc.start(t);
  osc.stop(t + 0.035);
};

/* iPhone: a hidden <input type="checkbox" switch>; clicking its label makes iOS tap */
let iosLabel = null;
const iosTap = () => {
  if (!iosLabel) {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.id = 'wl-tick-switch';
    iosLabel = document.createElement('label');
    iosLabel.htmlFor = input.id;
    iosLabel.setAttribute('aria-hidden', 'true');
    iosLabel.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden;';
    iosLabel.append(input);
    document.body.append(iosLabel);
  }
  iosLabel.click();
};

let last = 0;
export const tick = () => {
  if (reduced()) return;
  const now = performance.now();
  if (now - last < 30) return; // a fast drag shouldn't turn into a buzz
  last = now;
  try {
    if (isMac()) click();
    else if (isIOS()) iosTap();
    else navigator.vibrate?.(6);
  } catch { /* feedback is a nicety; never break the slider */ }
};
