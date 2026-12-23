"""Soundtrack for the product video.

Music  : arranged from Apple Loops already installed on this Mac (royalty-free inside
         your own soundtrack; the loops themselves must not be shared, so they are read
         from the system library and never copied here), plus parts synthesised below.
Effects: all synthesised below, tuned to the music (C minor).
Timing : 120 BPM. audio/cues.json comes from src/timeline.js, so sound and picture agree.
"""
import glob, json, os, subprocess
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; LEN = 60; N = SR * LEN
rng = np.random.default_rng(11)
T = lambda d: np.arange(int(round(SR * d))) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
db = lambda x: 10 ** (x / 20)
noise = lambda d: rng.standard_normal(int(round(SR * d)))
def env(t, a, d): return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / d)
def filt(x, lo=0, hi=0, order=2):
    n = x.shape[-1]; F = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR) + 1e-6; g = np.ones_like(f)
    if lo: g /= np.sqrt(1 + (lo / f) ** (2 * order))
    if hi: g /= np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(F * g, n)
def stereo(x, pan=0.):
    if x.ndim == 2: return x
    a = (np.asarray(pan) + 1) * np.pi / 4
    return np.stack([x * np.cos(a), x * np.sin(a)]) * 1.2
def add(bus, x, t, g=1., pan=0.):
    x = stereo(x, pan); i = int(round(t * SR)); s = max(0, -i); i = max(0, i); j = min(N, i + x.shape[1] - s)
    if j > i: bus[:, i:j] += x[:, s:s + j - i] * g
def seq(items, d):
    x = np.zeros(int(SR * d))
    for t, y in items: i = int(t * SR); y = y[:max(0, len(x) - i)]; x[i:i + len(y)] += y
    return x
def reverb(x, d, lo=250, hi=7000, pre=.012, seed=3):
    r = np.random.default_rng(seed); n = int(SR * d); size = N + n; out = np.empty_like(x); k = int(pre * SR)
    for ch in range(2):
        ir = filt(r.standard_normal(n), lo, hi) * np.exp(-np.arange(n) / (SR * d / 6)); ir[:k] = 0; ir /= np.sqrt((ir ** 2).sum())
        out[ch] = np.fft.irfft(np.fft.rfft(x[ch], size) * np.fft.rfft(ir, size), size)[:N]
    return out

# ───────────────────────── effects ─────────────────────────
def sweep(f0, f1, d, curve=1.): k = np.linspace(0, 1, int(round(SR * d))) ** curve; return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** k) / SR)
def fm(m, d, dec, ratio=2., idx=2.5, idec=.05, a=.002):
    """a struck, mallet-like note: bright at the hit, pure as it rings"""
    t = T(d); f = hz(m); return np.sin(2 * np.pi * f * t + idx * np.exp(-t / idec) * np.sin(2 * np.pi * f * ratio * t)) * env(t, a, dec)
def bell(m, d, dec): return fm(m, d, dec, 3.5, 1.1, dec * .4) * .7 + fm(m + 12, d, dec * .6, 1.0, .4, .1) * .25
def air(d, f0, f1, peak=.6, width=1.7):
    """wind: noise through a band gliding f0 → f1, swelling to `peak`"""
    x = noise(d); t = np.linspace(0, 1, len(x)); out = np.zeros_like(x); K = 16
    for i in range(K):
        c = f0 * (f1 / f0) ** (i / (K - 1)); out += filt(x, c / width, c * width) * np.clip(1 - np.abs(t * (K - 1) - i), 0, 1)
    e = np.where(t < peak, (t / peak) ** 2.2, np.exp(-(t - peak) / (1 - peak) * 4.5)); out *= e
    return out / np.abs(out).max()
def body(f0, f1, d, dec, drive=1.6): return np.tanh(sweep(f0, f1, d, .28) * env(T(d), .0015, dec) * drive)
def crack(d=.12, lo=900, hi=9000, dec=.02): return filt(noise(d), lo, hi) * env(T(d), .0004, dec)
def mousec(): return seq([(0, crack(.03, 1500, 8000, .0025) * .9 + sweep(2100, 900, .03) * env(T(.03), .0003, .004) * .35), (.075, crack(.03, 2200, 9000, .002) * .45 + sweep(2600, 1400, .03) * env(T(.03), .0003, .003) * .2)], .14)
def key():
    f = rng.uniform(.88, 1.14); return (crack(.05, 2200 * f, 8500, .003) * .7 + sweep(420 * f, 190 * f, .05) * env(T(.05), .0006, .011) * .55 + sweep(1500 * f, 1100 * f, .05) * env(T(.05), .0004, .004) * .3) * rng.uniform(.6, 1)
def typing(d):
    """keys fall on 32nd notes, with small gaps and a hair of human timing"""
    out = []; pat = [1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 0, 0]
    for i in range(int(d / .0625)):
        if pat[i % 16]: out.append((max(0, i * .0625 + rng.normal(0, .003)), key() * (1.15 if i % 4 == 0 else .8)))
    return seq(out, d + .1)
SCALE = [60, 63, 65, 67, 70]                                    # C minor pentatonic
pent = lambda i: SCALE[i % 5] + 12 * (i // 5)
def countup():
    x = seq([(i * .0625, fm(pent(i), .2, .035 + i * .002, 2, 1.6, .02) * (.45 + i * .028)) for i in range(18)] + [(i * .0625, key() * .35) for i in range(18)], 1.5)
    r = air(1.12, 300, 6500, .97) * .35; x[:len(r)] += r; return x
def slam():
    return seq([(0, body(190, 32.7, 1.4, .34) * .95), (0, crack(.3, 300, 6000, .035) * .55), (.004, filt(noise(1.0), 120, 1400) * env(T(1.0), .002, .12) * .5)], 1.5)
def drop():
    c = filt(noise(3.2), 2800, 15000) * env(T(3.2), .002, .8) * .16
    return seq([(0, slam()), (0, body(82, 32.7, 2.4, .8, 1.2) * .5), (0, c)], 3.3)
def talk():
    """a soft voice-like patter while a reply types out"""
    n = [7, 9, 8, 10, 7, 9, 11, 8]; return seq([(i * .125, fm(pent(n[i]), .12, .03, 1, .7, .03) * rng.uniform(.5, .85)) for i in range(8)], 1.2) * .6
def success(): return seq([(i * .0625, bell(m, 1.6, .38) * (.7 + .1 * i)) for i, m in enumerate([72, 75, 79, 84])] + [(.1875, bell(91, 1.4, .3) * .4)], 2.0)
def error():
    b = lambda d, m: np.tanh(sum(np.sin(2 * np.pi * hz(m + x) * T(d)) + .4 * np.sin(6 * np.pi * hz(m + x) * T(d)) for x in (0, 1)) * 1.8) * env(T(d), .003, d * .4)
    return seq([(0, b(.16, 55)), (.125, b(.5, 49)), (0, body(120, 40, .5, .12) * .7)], .8)
def alarm(): return seq([(i * .25 + j * .125, fm([79, 73][j], .16, .045, 1, 1.4, .06) * .6) for i in range(4) for j in range(2)], 1.1)
def crash():
    bits = [(abs(rng.exponential(.16)), crack(.09, rng.uniform(1500, 5000), 11000, rng.uniform(.004, .02)) * rng.uniform(.1, .5)) for _ in range(46)]
    return seq([(0, slam()), (0, sweep(620, 38, 1.0, .45) * env(T(1.0), .002, .4) * .35)] + bits, 1.8)
def burst():
    bits = [(abs(rng.exponential(.2)), fm(pent(rng.integers(8, 19)), .14, rng.uniform(.012, .04), 1.5, 1.2, .02) * rng.uniform(.08, .32)) for _ in range(60)]
    return seq([(0, body(170, 41, .9, .2) * .8), (0, air(.9, 7000, 500, .06) * .45)] + bits, 1.4)
def glass():
    t = T(2.2); f = hz(91); return sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t / d) for r, g, d in ((1, .5, .5), (1.003, .3, .55), (2.76, .26, .26), (5.4, .12, .12))) * np.minimum(1, t / .003)
FX = {
 'countup': (countup, .55, .25), 'slam': (slam, .85, .22), 'drop': (drop, .95, .3), 'crash': (crash, .9, .3),
 'falldown': (lambda: seq([(0, sweep(1050, 52, .6, .9) * np.linspace(.6, 1, int(.6 * SR)) * .5), (0, air(.6, 5000, 250, .8) * .6)] + [(i * .0625, fm(pent(14 - i * 2) - 12, .12, .03) * .4) for i in range(8)], .7), .5, .2),
 'thud': (lambda: body(120, 32.7, 1.1, .28) * .9 + np.pad(crack(.1, 200, 2500, .02) * .4, (0, int(1.0 * SR))), .85, .15),
 'whoosh': (lambda: air(.56, 260, 5200, .56), .5, .18), 'roll': (lambda: air(.7, 180, 1400, .5) * .8, .45, .15),
 'zoom': (lambda: air(.34, 300, 8000, .74), .45, .15), 'squeeze': (lambda: sweep(300, 1400, .2, 1.6) * np.linspace(0, 1, int(.2 * SR)) ** 2 * np.minimum(1, np.linspace(12, 0, int(.2 * SR))) * .5 + air(.2, 900, 6000, .9) * .5, .4, .1),
 'blip': (lambda: fm(84, .2, .04, 1, .5) * .8, .4, .45), 'suck': (lambda: air(.25, 400, 9000, .97), .55, .05),
 'shine': (lambda: seq([(i * .0625, bell(m, 1.8, .5) * .5) for i, m in enumerate([79, 84, 87, 91, 96])], 2.2), .34, .5),
 'typing': (lambda: typing(1.69), .66, .05), 'typeshort': (lambda: typing(.44), .7, .05), 'click': (mousec, .95, .06),
 'bubble': (lambda: seq([(0, fm(75, .25, .06, 1, .8)), (.0625, fm(82, .35, .09, 1, .8))], .45), .42, .2), 'talk': (talk, .4, .15),
 'error': (error, .55, .12), 'success': (success, .42, .4), 'alarm': (alarm, .4, .25), 'burst': (burst, .75, .3), 'glass': (glass, .2, .5),
 'snap': (lambda: seq([(0, body(420, 110, .16, .035) * .8), (0, crack(.05, 1200, 8000, .006) * .6), (.004, fm(79, .3, .06) * .35)], .35), .65, .12),
 'riseup': (lambda: seq([(i * .0625, fm(pent(i + 3), .25, .05) * (.35 + i * .04)) for i in range(12)], 1.1), .42, .3),
}
FX.update({f'pop{i}': ((lambda i=i: seq([(0, fm([72, 75, 79, 84][i], .6, .13, 2, 2.2, .03)), (0, body(500, 180, .06, .015) * .35)], .65)), .38, .28) for i in range(4)})
FX.update({f'lock{i}': ((lambda i=i: seq([(0, crack(.05, 1400, 7000, .005) * .8), (0, body(330, 98, .2, .035) * .8), (.03, fm([60, 63, 67, 72][i], .4, .08) * .35)], .45)), .7, .15) for i in range(4)})
PEAK = {'whoosh': .56 * .56, 'roll': .3, 'zoom': .25, 'squeeze': .2, 'suck': .25}   # these swell into the cut
cues = json.load(open(os.path.join(HERE, 'cues.json')))
dry = np.zeros((2, N)); wet = np.zeros((2, N))
for c in cues:
    make, g, send = FX[c['sound']]; x = make(); x = x / np.abs(x).max(); pan = c.get('pan') or [0, 0]
    x = stereo(x, np.linspace(pan[0], pan[1], len(x))); t = c['t'] - PEAK.get(c['sound'], 0) if c['sound'] != 'suck' else c['t']
    add(dry, x, t, g * c['gain']); add(wet, x, t, g * c['gain'] * send)

# ───────────────────────── music ─────────────────────────
LOOPS = {os.path.basename(p)[:-4]: p for p in glob.glob('/Library/Audio/Apple Loops/Apple/*/*.caf')}
def loop(name, seconds, level):
    """decode, trim to its exact musical length, and set a common loudness"""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', LOOPS[name], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, 'f4').reshape(-1, 2).T.astype(float); n = int(seconds * SR); x = np.pad(x, ((0, 0), (0, max(0, n - x.shape[1]))))[:, :n]
    return x / np.sqrt((x ** 2).mean()) * db(level)
L = {'kick': loop('Disco Swagger Beat 01', 4, -19), 'clap': loop('Disco Swagger Beat 02', 4, -23), 'dbl': loop('Doubledown Beat 01', 4, -19), 'dbl2': loop('Doubledown Beat 02', 4, -23),
     'hats': loop('Glitter Nights Hi-Hat Topper', 8, -33), 'laBass': loop('Landing in LA Bass 01', 4, -20), 'laBass2': loop('Landing in LA Bass 02', 8, -20), 'laGtr': loop('Landing in LA Guitar', 2, -27),
     'la1': loop('Landing in LA Synth 01', 4, -23), 'la2': loop('Landing in LA Synth 02', 4, -28), 'la3': loop('Landing in LA Synth 03', 4, -26),
     'rtBass': loop('Road Trip Summer Bass', 8, -20), 'rtGtr': loop('Road Trip Summer Guitar', 8, -26), 'rtSyn': loop('Road Trip Summer Synth', 16, -24)}
drums = np.zeros((2, N)); bass = np.zeros((2, N)); synth = np.zeros((2, N)); bed = np.zeros((2, N)); send = np.zeros((2, N))
def play(bus, name, a, b, g=1., start=None, lp=None, hp=0, fade=(0, 0), rev=0.):
    """loop `name` from a to b seconds; `start` is where its first bar line sits; lp may glide (from, to)"""
    x = L[name]; n = int(round((b - a) * SR)); off = int(round(((a - (a if start is None else start)) * SR))) % x.shape[1]
    y = np.take(x, (np.arange(n) + off) % x.shape[1], axis=1).copy()
    if hp: y = filt(y, hp)
    if lp:
        lo, hi = lp if isinstance(lp, tuple) else (lp, lp); k = np.linspace(0, 1, n); K = 7 if lo != hi else 1
        y = sum(filt(y, 0, lo * (hi / lo) ** (i / max(1, K - 1))) * (np.clip(1 - np.abs(k * (K - 1) - i), 0, 1) if K > 1 else 1) for i in range(K))
    e = np.ones(n); f = max(int(.004 * SR), int(fade[0] * SR)); e[:f] = np.linspace(0, 1, f); f = max(int(.006 * SR), int(fade[1] * SR)); e[-f:] *= np.linspace(1, 0, f)
    add(bus, y * e, a, g)
    if rev: add(send, y * e, a, g * rev)
def saw(m, d, cut, det=0.):
    t = T(d); f = hz(m + det); return sum(np.sin(2 * np.pi * f * h * t + h * 1.7) / h * np.exp(-(f * h / cut) ** 2) for h in range(1, 40) if f * h < 15000)
def pad(ms, a, b, g=.05, cut=900, att=.4, rel=.4, bus=None):
    d = b - a; t = T(d); e = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel); bus = synth if bus is None else bus
    for p, det in ((-.75, -.08), (.75, .08), (0, 0)): y = sum(saw(m, d, cut, det) for m in ms) * e; add(bus, y, a, g, p); add(send, y, a, g * .5, p)
def stab(ms, t, g=.1, dec=.3, cut=2600):
    for p, det in ((-.7, -.09), (.7, .09)): y = sum(saw(m, 1.6, cut, det) for m in ms) * env(T(1.6), .003, dec); add(synth, y, t, g, p); add(send, y, t, g * .7, p)
def sub(m, a, d, g=.3): t = T(d); add(bass, np.tanh(np.sin(2 * np.pi * hz(m) * t) * 1.3) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .04), a, g)
def rise(a, b, g=.16):
    d = b - a; x = air(d, 300, 9000, .98) * .8 + sweep(130.8, 523.3, d, 1.5) * np.linspace(0, 1, int(round(d * SR))) ** 3 * .16
    x[-int(.01 * SR):] *= np.linspace(1, 0, int(.01 * SR)); add(synth, x, a, g); add(send, x, a, g * .4)
def swell(t, d=1., g=.09): c = filt(noise(d), 3000, 14000) * (np.linspace(0, 1, int(round(d * SR))) ** 3.2); add(drums, stereo(c), t - d, g)
def splash(t, g=.1):
    for p in (-.6, .6): add(drums, filt(noise(2.6), 3500, 15000) * env(T(2.6), .002, .62), t, g, p)
hit = {'k': L['kick'][:, :int(.24 * SR)], 'c': L['clap'][:, int(.5 * SR):int(.74 * SR)]}
for v in hit.values(): v[:, -480:] *= np.linspace(1, 0, 480)
def fill(t, beats=1, g=.8):
    """clap roll into bar line t: eighths, then sixteenths, getting louder"""
    n = beats * 4
    for i in range(n):
        if i >= n // 2 or i % 2 == 0: add(drums, filt(hit['c'], 250), t - (n - i) * .125, g * (.35 + .65 * i / n), .25 * (-1) ** i)
def ticks(a, b, g=.05):
    for i in range(int(round((b - a) / .25))): add(drums, crack(.05, 3500 if i % 2 else 5200, 12000, .006), a + i * .25, g * (1.25 if i % 4 == 0 else .8), .3 * (-1) ** i)

# 0–2  the count: hats and a rising filter     2–5  the fall: a heartbeat under a cold pad
play(drums, 'kick', 0, 2, .75, lp=(500, 4000)); play(drums, 'hats', 0, 2, 1.1); play(synth, 'la3', 0, 2, .8, lp=(500, 5000), rev=.3)
pad([48, 55, 58, 63], 2, 7.15, .02, 420, .5, .05, bed)
for i, t in enumerate(np.arange(3, 5, .5)): add(bass, body(74, 41, .34, .09), t, .5); add(bass, body(66, 38, .3, .07), t + .17, .28)
# 5–7.25  three questions, three rising stabs (dotted rhythm), then nothing
for t, ch in ((5, [48, 55, 60, 63]), (5.75, [49, 56, 61, 65]), (6.5, [51, 57, 60, 66])): stab(ch, t, .05); sub(ch[0] - 12, t, .5, .34); [add(drums, filt(hit['c'], 300), t + q, .35, p) for q, p in ((.375, -.4), (.5, .4))]
ticks(5, 7.25, .06)
# 8–12  the drop: everything
def groove(a, b, g=1., clap=1., hats=1.):
    play(drums, 'kick', a, b, g, start=8); clap and play(drums, 'clap', a, b, g * clap, start=8); hats and play(drums, 'hats', a, b, hats, start=8)
def la(a, b, bassg=1., one=1., three=0., gtr=0., two=0., lp=None, start=8):
    if bassg: play(bass, 'laBass', a, b, bassg, start=start, lp=lp)
    for n, g, r in (('la1', one, .15), ('la3', three, .25), ('laGtr', gtr, .2), ('la2', two, .35)):
        if g: play(synth, n, a, b, g, start=start, lp=lp, rev=r)
splash(8); groove(8, 12); la(8, 12, 1, 1, .7, .8); fill(12)
# 12–20  code: lighter; the bug pulls the floor out; the fix builds back
splash(12, .06); groove(12, 14.75, .9, 0, .8); la(12, 14.75, .95, .55, .8)
play(drums, 'hats', 14.75, 17.5, .5, start=8); la(14.75, 17.5, .8, .8, 0, lp=(260, 700)); add(synth, stereo(sweep(65, 41, .5) * env(T(.5), .004, .2)), 14.75, .3)
la(17.5, 18.5, .9, .8, .6, lp=(700, 7000)); play(drums, 'hats', 17.5, 18.5, .9, start=8); fill(18.5, 2, .75); rise(17.5, 18.5, .12)
splash(18.5); groove(18.5, 20); la(18.5, 20, 1, 1, .8, .8)
# 20–28  system design: second theme; it breaks at 23, holds at 26.5
def rt(a, b, bassg=1., syn=1., gtr=0., lp=None):
    for bus, n, g, r in ((bass, 'rtBass', bassg, 0), (synth, 'rtSyn', syn, .22), (synth, 'rtGtr', gtr, .15)):
        if g: play(bus, n, a, b, g, start=20, lp=lp, rev=r)
swell(20); splash(20, .07); play(drums, 'dbl', 20, 23, .85, start=20); play(drums, 'hats', 20, 23, .7, start=20); rt(20, 23, .95, .9)
pad([48, 54, 60], 22, 23, .025, 1600, .8, .02); rise(22, 23, .1)
pad([44, 51, 56, 60], 23.5, 26.5, .018, 700, .6, .2); ticks(24, 25.5, .05); rt(24, 26.5, .8, .8, lp=(300, 6500)); play(drums, 'dbl', 25.5, 26.5, .7, start=20, lp=(400, 5000)); fill(26.5, 2, .8); rise(25.5, 26.5, .12)
splash(26.5); play(drums, 'dbl', 26.5, 28, 1, start=20); play(drums, 'dbl2', 26.5, 28, 1, start=20); play(drums, 'hats', 26.5, 28, 1, start=20); rt(26.5, 28, 1, 1, .8)
# 28–34  debugging: guitar and claps
swell(28); splash(28, .06); play(drums, 'dbl', 28, 33.5, .95, start=20); play(drums, 'dbl2', 28, 33.5, .9, start=20); play(drums, 'hats', 28, 33.5, .8, start=20); rt(28, 33.5, 1, .55, 1); splash(32, .06); swell(34, .5, .07)
# 34–40  the test: clock, sub and space
for i, t in enumerate(np.arange(34, 40, 1.)): sub([36, 36, 32, 32, 34, 34][i], t, .85, .2)
ticks(34, 36.25, .045); pad([48, 55, 58, 63], 34, 38, .014, 520, .6, .3); pad([46, 53, 58, 62], 38, 40, .015, 640, .4, .2); play(drums, 'kick', 36.25, 39.5, .55, start=8, lp=900)
for i, t in enumerate(np.arange(36.5, 40, .5)): add(drums, crack(.06, 2400 if i % 2 else 3300, 9000, .008) + np.pad(fm(96 if i % 2 else 91, .05, .008, 1, .5), (0, int(.01 * SR))) * .5, t, .13, .2 * (-1) ** i); add(send, stereo(crack(.06, 2400, 9000, .008)), t, .06)
play(synth, 'la2', 36.25, 40, .55, start=36, rev=.5); swell(40)
# 40–46  the interview: no drums, warm, then the score lifts it
la(40, 43.75, .55, .9, 0, 0, .8, lp=(900, 2600), start=40); pad([44, 51, 55, 60], 40, 42, .012, 800); pad([41, 48, 55, 60], 42, 43.9, .012, 800)
la(43.75, 46, .9, .9, .5, .4, start=40); play(drums, 'hats', 43.75, 46, .9, start=8); play(drums, 'kick', 44, 45.5, .8, start=8); fill(46, 2, .8); rise(44.5, 46, .13)
# 46–51  the real app: the biggest section     51–54  stop-time on each number
splash(46, .11); groove(46, 50.5, 1.05); play(drums, 'dbl2', 46, 50.5, .7, start=46); la(46, 50.5, 1, 1, .8, .9, .5, start=46); splash(49.5, .08); rise(49.5, 51, .16); fill(51, 2, .85)
for t, ch in ((51, [44, 51, 56, 60, 63]), (52, [41, 53, 56, 60, 65]), (53, [46, 53, 58, 62, 65])):
    stab(ch, t, .05, .4, 3200); sub(ch[0] - 12 if ch[0] > 41 else ch[0], t, .7, .3); play(drums, 'hats', t, t + 1, 1, start=8); [add(drums, filt(hit['c'], 250), t + q, .55, p) for q, p in ((.5, 0), (.75, .3))]
fill(54, 1, .9)
# 54–58  last chorus, 58 the button is pressed: one chord rings out
splash(54, .11); groove(54, 57.5, 1.0); la(54, 57.5, 1, 1, .8, .9, .4, start=54); rise(56.5, 58, .14); fill(58, 1, .8)
stab([48, 55, 60, 63, 67, 72], 58, .06, .8, 3400); sub(24 + 12, 58, 1.7, .32); pad([48, 55, 60, 63, 70], 58, 59.95, .022, 1500, .02, 1.6); splash(58, .12)

# ───────────────────────── mix ─────────────────────────
t = np.arange(N) / SR; pump = np.ones(N)
for a, b in ((8, 14.75), (18.5, 20), (46, 50.5), (54, 57.5)):          # the chords breathe with the kick
    s = (t >= a) & (t < b); ph = (t[s] % .5) / .5; pump[s] = .52 + .48 * np.clip(ph / .55, 0, 1) ** 1.3
low = lambda x: np.repeat(filt(x.mean(0), 0, 130)[None], 2, 0); bass = filt(bass, 28); bass = bass - np.stack([filt(b, 0, 130) for b in bass]) + low(bass)   # mono below 130 Hz
music = drums * 1.0 + bass * .95 * (.35 + .65 * pump) + np.stack([filt(s, 140) for s in synth]) * pump + bed + reverb(send, 2.2) * .55 * pump
def tapestop(a, d):
    """the record slows to a halt: used where the count and the servers collapse"""
    i, n = int(a * SR), int(d * SR); pos = np.cumsum(np.linspace(1, 0, n) ** 1.2); src = music[:, i - int(.0 * SR):i + n].copy()
    k = np.linspace(0, 1, n); idx = np.clip(pos, 0, n - 2); f = idx.astype(int); y = src[:, f] * (1 - (idx - f)) + src[:, f + 1] * (idx - f); return i, n, y * (1 - k) ** .6
for a, d, back in ((1.95, .4, 2.0), (22.97, .55, 23.0)):
    src = music.copy(); i, n = int(a * SR), int(d * SR); prev = src[:, i - n:i]; pos = np.cumsum(np.linspace(1, 0, n) ** 1.2); f = np.clip(pos, 0, n - 2).astype(int)
    music[:, i:i + n] = music[:, i:i + n] + prev[:, f] * (1 - np.linspace(0, 1, n)) ** .8 * .8
e = np.sqrt(np.convolve((dry ** 2).mean(0), np.ones(960) / 960, 'same')); g = 1 / (1 + (e / .11) ** 1.4 * .55)            # the music steps back for each effect
g = np.minimum(g, np.interp(np.arange(N), np.arange(0, N, 240), np.convolve(np.pad(g[::240], 12, 'edge'), np.ones(25) / 25, 'valid')[:len(range(0, N, 240))])); music = music * g
gate = np.ones(N); gate[int(7.25 * SR):int(8 * SR)] = np.exp(-np.arange(int(8 * SR) - int(7.25 * SR)) / (SR * .035)); music *= gate                       # the hush is really silent
def tilt(x):
    """a little less weight at the bottom, more air at the top"""
    F = np.fft.rfft(x); f = np.fft.rfftfreq(x.shape[-1], 1 / SR); return np.fft.irfft(F * db(4.5 / (1 + (3200 / np.maximum(f, 1)) ** 2)) * db(-2.0 / (1 + (f / 110) ** 4)), x.shape[-1])
music = np.stack([tilt(m) for m in music])
mix = music * db(2.0) + (dry + reverb(wet, 1.5, 300, 9000, .008, 9) * .9) * db(-1.0)
stems = {'music': music, 'fx': dry}
mix = np.tanh(mix * 1.25) / 1.25
f = int(.35 * SR); mix[:, -f:] *= np.linspace(1, 0, f) ** 1.5
np.save(os.path.join(HERE, 'stems.npy'), np.stack([music.mean(0), dry.mean(0)]).astype('f4')[:, ::2])
mix.T.astype('<f4').tofile(os.path.join(HERE, 'raw.f32'))
