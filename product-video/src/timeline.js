/* One timeline for picture and sound. 60 fps, 120 BPM: a beat is 30 frames, a bar 120.
   sounds.mjs reads the same file, so every hit lands on its frame. */
export const FPS = 60;
export const TOTAL = 3600;

// [start, end] in frames
export const S = {
  solved: [0, 120], offers: [120, 210], because: [210, 300],
  q1: [300, 345], q2: [345, 390], q3: [390, 435], hush: [435, 480],
  logo: [480, 600], plan: [600, 720],
  code: [720, 1200], design: [1200, 1680], build: [1680, 2040],
  test: [2040, 2400], interview: [2400, 2760],
  wall: [2760, 3060], numbers: [3060, 3240], end: [3240, 3600]
};

// frames inside each scene when something happens
export const CODE = { type: 8, typed: 112, run: 135, fail: 160, ask: 215, reply: 232, replied: 300, fix: 318, fixed: 338, stack: 340, rerun: 364, pass: 390 };
export const DESIGN = { client: 14, app: 29, db: 44, test: 90, hot: 120, broke: 180, lb: 240, app1: 255, app2: 270, cache: 285, again: 330, pass: 390 };
export const BUILD = { type: 78, line1: 118, line2: 160, line3: 202, ship: 240 };
export const TEST = { locks: [45, 60, 75, 90], enter: 120, live: 135 };
export const TALK = { ask: 24, asked: 84, answer: 100, answered: 210, score: 222 };
export const END = { logo: 0, line: 50, btn: 120, click: 188 };

const s = (scene, frame, sound, gain = 1) => ({ t: (S[scene][0] + frame) / FPS, sound, gain });
export const SOUNDS = [
  s('solved', 0, 'countup'), s('solved', 66, 'slam'),
  s('offers', 0, 'falldown'), s('offers', 32, 'thud'),
  s('because', 0, 'whoosh'),
  s('q1', 0, 'slam', 0.8), s('q2', 0, 'slam', 0.8), s('q3', 0, 'slam', 0.8),
  s('q1', 0, 'swipe'), s('q2', 0, 'swipe'), s('q3', 0, 'swipe'), s('hush', 0, 'cut'), s('hush', 12, 'blip', 0.6), s('hush', 30, 'suck'),
  s('logo', 0, 'drop'), s('logo', 40, 'whoosh', 0.8), s('logo', 66, 'swipe'), s('logo', 75, 'thud', 0.8), s('logo', 78, 'shine'),
  s('plan', 0, 'whoosh'), ...[30, 45, 60, 75].map((f, i) => s('plan', f, `pop${i}`)),
  s('code', 0, 'whoosh'), s('code', CODE.type, 'typing'), s('code', CODE.run, 'click'), s('code', CODE.fail, 'error'),
  s('code', CODE.ask, 'click'), s('code', CODE.reply, 'bubble'), s('code', CODE.fix, 'typeshort'), s('code', CODE.stack + 4, 'swipe'), s('code', CODE.stack + 10, 'pop0'), s('code', CODE.stack + 15, 'pop1'), s('code', CODE.rerun, 'click'), s('code', CODE.pass, 'burst'), s('code', CODE.pass, 'success'),
  s('design', 0, 'whoosh'), ...['client', 'app', 'db'].map((k, i) => s('design', DESIGN[k] + 10, `pop${i}`)),
  s('design', DESIGN.test, 'click'), s('design', DESIGN.hot, 'alarm'), s('design', DESIGN.broke, 'slam', 0.9),
  ...['lb', 'app1', 'app2', 'cache'].map((k, i) => s('design', DESIGN[k] + 10, `pop${i}`)), s('design', DESIGN.again, 'click'), s('design', DESIGN.pass, 'success'),
  s('build', 0, 'whoosh'), s('build', BUILD.type, 'typeshort'), s('build', BUILD.line1, 'snap'), s('build', BUILD.line1 + 8, 'typeshort'), s('build', BUILD.line2, 'snap'), s('build', BUILD.line2 + 8, 'typeshort'), s('build', BUILD.line3, 'snap'), s('build', BUILD.ship, 'success'),
  s('test', 0, 'whoosh'), ...TEST.locks.map((f) => s('test', f, 'lock')), s('test', TEST.enter, 'click'), s('test', TEST.live, 'thud', 0.8), ...[180, 240, 300].map((f) => s('test', f, 'tick')),
  s('interview', 0, 'whoosh'), s('interview', TALK.ask, 'bubble'), s('interview', TALK.answer, 'bubble', 0.7), s('interview', TALK.score, 'riseup'), s('interview', TALK.score + 50, 'success'),
  s('logo', 6, 'glass'), s('code', CODE.ask + 8, 'glass'), s('design', DESIGN.test + 2, 'glass', 0.8), s('build', BUILD.ship, 'glass'), s('test', 12, 'glass', 0.8), s('interview', TALK.score - 8, 'glass'), s('wall', 212, 'glass'), ...[4, 64, 124].map((f) => s('numbers', f, 'glass', 0.7)), s('end', END.click + 14, 'glass'),
  s('wall', 0, 'whoosh'), ...[60, 90, 120, 150].map((f) => s('wall', f, 'swipe')), s('wall', 210, 'slam', 0.8), s('wall', 210, 'riser'),
  s('numbers', 0, 'slam'), s('numbers', 60, 'slam'), s('numbers', 120, 'slam'),
  s('end', 0, 'drop'), s('end', END.line, 'whoosh', 0.6), s('end', END.btn, 'pop2'), s('end', END.click, 'click'), s('end', END.click + 6, 'shine')
];
