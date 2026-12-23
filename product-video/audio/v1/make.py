"""Soundtrack for the product video: music and every effect are synthesised here,
so nothing needs a licence. Reads audio/cues.json (written from src/timeline.js)."""
import json, os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; LEN = 60; N = SR * LEN
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(SR * d)) / SR
env = lambda t, a, d: np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / d)
def filt(x, lo=0, hi=SR / 2, soft=0.25):
    n = len(x); F = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR) + 1e-6; g = np.ones_like(f)
    if lo: g *= 1 / (1 + (lo / f) ** 4)
    if hi < SR / 2: g *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(F * g, n)
noise = lambda d: rng.standard_normal(int(SR * d))
def add(bus, x, t, g=1.0, pan=0.0):
    i = int(round(t * SR)); 
    if x.ndim == 1: x = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)]) * 1.414
    j = min(N, i + x.shape[1])
    if i < N: bus[:, i:j] += x[:, :j - i] * g
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def sweep(f0, f1, d, curve=1.0):
    t = T(d); k = (t / d) ** curve; return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** k) / SR)
def tone(m, d, a=.004, dec=.3, harm=((1, 1),)):
    t = T(d); return sum(g * np.sin(2 * np.pi * hz(m) * h * t) for h, g in harm) * env(t, a, dec)

# ── effects ──
def moving_noise(d, f0, f1, width=1.6):
    """noise through a band that slides from f0 to f1"""
    x = noise(d); out = np.zeros_like(x); steps = 14
    t = np.linspace(0, 1, len(x))
    for i in range(steps):
        c = f0 * (f1 / f0) ** (i / (steps - 1)); w = np.clip(1 - np.abs(t * (steps - 1) - i), 0, 1)
        out += filt(x, c / width, c * width) * w
    return out / (np.abs(out).max() + 1e-9)
def whoosh(d=.5): x = moving_noise(d, 350, 5200); t = np.linspace(0, 1, len(x)); return x * np.sin(np.pi * t ** .8) ** 2
def click(): return filt(noise(.03), 1800, 9000) * env(T(.03), .0005, .004) * .7 + np.pad(filt(noise(.02), 900, 5000) * env(T(.02), .0005, .004) * .35, (0, int(.01 * SR))) 
def pop(i): return tone([72, 76, 79, 84][i], .35, .002, .07, ((1, 1), (2, .25))) * .6 + np.pad(sweep(900, 300, .03) * .3, (0, int(.32 * SR)))
def kick(d=.42, top=150): return sweep(top, 46, d, .35) * env(T(d), .002, .13)
def slam():
    b = sweep(170, 36, 1.1, .3) * env(T(1.1), .002, .32); c = filt(noise(1.1), 200, 5000) * env(T(1.1), .001, .05) * .5
    return np.tanh((b + c) * 1.6) * .8
def key(): return filt(noise(.035), 1200, 7000) * env(T(.035), .0006, .006) * rng.uniform(.35, .6)
def typing(d, rate=19):
    x = np.zeros(int(SR * (d + .1))); t = 0
    while t < d: k = key(); i = int(t * SR); x[i:i + len(k)] += k; t += rng.uniform(.7, 1.3) / rate
    return x
def chord(ms, d, dec, a=.004): return sum(tone(m, d, a, dec, ((1, 1), (2, .3), (3, .1))) for m in ms) / len(ms) * 1.6
def seq(items, d):
    x = np.zeros(int(SR * d))
    for t, y in items: i = int(t * SR); y = y[:len(x) - i]; x[i:i + len(y)] += y
    return x
def countup():
    items = []; ts = 0
    for i in range(34):
        ts = 1.1 * (i / 34) ** 1.05; items.append((ts, tone(60 + i * .7, .06, .001, .016, ((1, .5), (2, .2))) * .7 + 0)); items.append((ts, key()))
    x = seq(items, 1.3); r = moving_noise(1.1, 300, 4000) * np.linspace(0, 1, int(1.1 * SR)) ** 2 * .25; x[:len(r)] += r; return x
FX = {
 'countup': countup, 'slam': slam, 'whoosh': whoosh,
 'falldown': lambda: sweep(900, 70, .55, .8) * np.linspace(1, .5, int(.55 * SR)) * .35 + whoosh(.55)[::-1] * .4,
 'thud': lambda: sweep(110, 34, .9, .3) * env(T(.9), .002, .26),
 'cut': lambda: tone(33, 1.0, .002, .3) * .5,
 'blip': lambda: tone(81, .12, .001, .02) * .5,
 'suck': lambda: moving_noise(.25, 500, 7000) * np.linspace(0, 1, int(.25 * SR)) ** 3 * .8,
 'drop': lambda: np.tanh(seq([(0, slam()), (0, filt(noise(1.8), 3000) * env(T(1.8), .001, .45) * .35), (0, chord([57, 64, 69, 72], 1.8, .6) * .4)], 1.9)),
 'shine': lambda: seq([(i * .035, tone(m, 1.1, .002, .28, ((1, .5), (2, .15)))) for i, m in enumerate([76, 81, 84, 88, 93])], 1.4) * .45,
 'typing': lambda: typing(1.72), 'typeshort': lambda: typing(.5, 17), 'click': click,
 'error': lambda: seq([(0, np.tanh(chord([64, 65], .18, .08) * 5) * .5), (.13, np.tanh(chord([57, 58], .4, .15) * 5) * .5)], .6),
 'bubble': lambda: sweep(330, 760, .09, .6) * env(T(.09), .002, .035) * .7,
 'success': lambda: seq([(0, chord([72, 76], .3, .1)), (.09, chord([79, 84], .9, .26))], 1.1) * .7,
 'alarm': lambda: seq([(i * .25, chord([64, 70], .12, .05) * .55) for i in range(4)], 1.0),
 'snap': lambda: seq([(0, whoosh(.16) * .5), (.05, sweep(500, 140, .1, .5) * env(T(.1), .001, .03)), (.05, click())], .25),
 'lock': lambda: seq([(0, click()), (.035, sweep(420, 190, .12, .5) * env(T(.12), .001, .03) * .8)], .2),
 'glass': lambda: sum(g * np.sin(2 * np.pi * 1318.5 * r * T(1.5)) * np.exp(-T(1.5) / d) for r, g, d in ((1, .5, .4), (2.76, .3, .22), (5.4, .16, .1), (8.93, .08, .05))) * np.minimum(1, T(1.5) / .002),
 'tick': lambda: filt(noise(.03), 2500, 8000) * env(T(.03), .0005, .004) * .6,
 'riseup': lambda: seq([(i * .083, tone(64 + [0, 3, 5, 7, 10, 12, 15, 17, 19, 22][i], .2, .002, .05, ((1, .5), (2, .2)))) for i in range(10)], 1.05) * .5,
 'burst': lambda: filt(noise(.9), 1500, 10000) * (rng.random(len(T(.9))) > .985) * np.exp(-T(.9) / .22) * 2.2 + moving_noise(.9, 5000, 500) * np.exp(-T(.9) / .16) * .5 + np.pad(slam(), (0, max(0, len(T(.9)) - len(slam()))))[:len(T(.9))] * .5,
 'swipe': lambda: whoosh(.24) * .8,
 'riser': lambda: (moving_noise(1.5, 250, 7000) * .6 + sweep(110, 440, 1.5, 1.4) * .15) * np.linspace(0, 1, int(1.5 * SR)) ** 2.4,
}
FX.update({f'pop{i}': (lambda i=i: pop(i)) for i in range(4)})
LEVEL = {'whoosh': .42, 'swipe': .4, 'typing': .5, 'typeshort': .5, 'click': .75, 'slam': .8, 'drop': .85, 'error': .7, 'success': .5, 'shine': .45, 'alarm': .4, 'countup': .7, 'lock': .75, 'riser': .5, 'tick': .5, 'thud': .9, 'bubble': 1.1, 'glass': .3}
sfx = np.zeros((2, N))
cues = json.load(open(os.path.join(HERE, 'cues.json')))
for i, c in enumerate(cues):
    lead = .12 if c['sound'] in ('whoosh', 'swipe') else 0  # the swell peaks on the cut
    add(sfx, FX[c['sound']](), max(0, c['t'] - lead), c['gain'] * LEVEL.get(c['sound'], .6), [0, -.25, .25][i % 3] if c['sound'].startswith('pop') else 0)

# ── music: 120 BPM, A minor, four-bar loop Am F C G ──
B = .5; drums = np.zeros((2, N)); bass = np.zeros((2, N)); keysb = np.zeros((2, N)); duck = np.ones(N)
CH = [([57, 60, 64, 67], 33), ([53, 57, 60, 64], 29), ([55, 60, 64, 67], 36), ([55, 59, 62, 67], 31)]
K = kick(); hatc = filt(noise(.05), 7500) * env(T(.05), .0005, .012); hato = filt(noise(.2), 6500) * env(T(.2), .001, .06)
clap = seq([(o, filt(noise(.2), 900, 6000) * env(T(.2), .0005, g)) for o, g in ((0, .008), (.011, .008), (.022, .07))], .25)
pumps = np.clip(np.arange(int(.32 * SR)) / (.32 * SR), 0, 1) ** 1.4 * .75 + .25
def saw(m, d, cut, det=.0):
    t = T(d); f = hz(m + det); x = sum(np.sin(2 * np.pi * f * h * t + h) / h * np.exp(-(f * h / cut) ** 2) for h in range(1, 24) if f * h < 14000); return x
def part(t):  # which section a time is in → (kick, clap, hats, bass, chords cutoff, chord gain)
    if t < 8: return (0, 0, 0, 0, 0, 0)
    if t < 12: return (1, 1, 1, 1, 2600, 1)
    if t < 20: return (1, 1, 1, 1, 1900, .85)
    if t < 23: return (1, 0, 1, 1, 1100, .8)
    if t < 24: return (0, 0, 0, 0, 500, .5)
    if t < 28: return (1, 1, 1, 1, 2400, 1)
    if t < 34: return (1, 1, 1, 1, 2100, .9)
    if t < 36.2: return (1, 0, 1, 1, 900, .6)
    if t < 40: return (1, 0, 0, 1, 700, .55)
    if t < 43.5: return (0, 0, 1, 0, 1300, .9)
    if t < 46: return (1, 0, 1, 1, 1700, .9)
    if t < 50.5: return (1, 1, 1, 1, 2700, 1)
    if t < 51: return (0, 0, 0, 0, 2700, .6)
    if t < 58: return (1, 1, 1, 1, 3000, 1.05)
    return (0, 0, 0, 0, 0, 0)
for b in range(int(LEN / B)):
    t = b * B; k, c, h, bs, cut, cg = part(t); bar = int((t - 8) // 2) % 4; notes, root = CH[bar]
    if k:
        add(drums, K, t, .85); i = int(t * SR); duck[i:i + len(pumps)] = np.minimum(duck[i:i + len(pumps)], pumps[:N - i])
    if c and b % 2: add(drums, clap, t, .42)
    if h: add(drums, hato, t + .25, .2, .15); [add(drums, hatc, t + q * .125, .16 if q % 2 else .1, -.2) for q in range(4)]
    if bs:
        for q, m in ((0, root), (.25, root), (.375, root + 12)):
            d = .2; x = saw(m, d, 420) * env(T(d), .004, .12); add(bass, np.tanh(x * 1.5), t + q, .34)
    if cut:
        for q, g in ((0, 1), (.375, .7)) if b % 2 == 0 else ((.25, .85),):
            d = .5; e = env(T(d), .003, .13)
            for s, det in ((-.6, -.07), (.6, .07)): add(keysb, sum(saw(m + 12, d, cut, det) for m in notes) * e / 4, t + q, .3 * cg, s)
        if b % 4 == 0:  # a held pad under it
            d = 2.0; tt = T(d); e = np.minimum(1, tt / .15) * np.minimum(1, (d - tt) / .2)
            for s, det in ((-.8, -.05), (.8, .05)): add(keysb, sum(saw(m, d, cut * .45, det) for m in notes) * e / 4, t, .17 * cg, s)
        if cut > 1500:  # plucked line on top
            for q, n in enumerate([0, 2, 1, 3]): add(keysb, tone(notes[(n + b) % 4] + 24, .3, .002, .07, ((1, .6), (2, .2))), t + q * .125, .085 * cg, .5 if q % 2 else -.5)
# intro: a low pulse under the hook, silent in the hush; outro: last chord rings
for b in range(2, 14): add(bass, sweep(70, 40, .3, .4) * env(T(.3), .003, .08), b * B, .55)
t = T(7.2); dr = sum(saw(m, 7.2, 260, d) for m, d in ((33, 0), (33, .06), (40, 0))) * np.minimum(1, t / 1.5) * np.minimum(1, (7.2 - t) / .05); add(bass, dr, 0, .12)
add(keysb, chord([45, 57, 64, 69, 72, 76], 2, .75), 58, .8); add(drums, slam(), 58, .5)
def reverb(x, d, g):
    n = int(SR * d); size = N + n; out = np.empty_like(x)
    for ch in range(2):
        ir = filt(rng.standard_normal(n), 250, 6500) * np.exp(-np.arange(n) / (SR * d / 5)); ir /= np.sqrt((ir ** 2).sum())
        out[ch] = np.fft.irfft(np.fft.rfft(x[ch], size) * np.fft.rfft(ir, size), size)[:N]
    return x + out * g
music = drums + (bass + reverb(keysb, 1.3, .3)) * duck
dip = np.ones(N)  # the music ducks out of the way of the story beats
for c in cues:
    if c['sound'] in ('error', 'success', 'bubble'):
        i = int(c['t'] * SR); d = int({'error': .5, 'success': .3, 'bubble': .15}[c['sound']] * SR); low = {'error': .18, 'success': .5, 'bubble': .5}[c['sound']]
        shape = low + (1 - low) * np.clip((np.arange(d) / d - .6) / .4, 0, 1); dip[i:i + d] = np.minimum(dip[i:i + d], shape[:N - i])
mix = music * dip * .72 + reverb(sfx, .9, .16)
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * .9)
fade = np.ones(N); fade[-int(.25 * SR):] = np.linspace(1, 0, int(.25 * SR)); mix *= fade
with wave.open(os.path.join(HERE, 'raw.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix.T, -1, 1) * 32000).astype('<i2').tobytes())
