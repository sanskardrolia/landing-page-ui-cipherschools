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
export const CODE = { type: 8, typed: 112, run: 135, fail: 165, ask: 210, reply: 225, replied: 292, fix: 315, fixed: 330, stack: 330, rerun: 360, pass: 390 };
export const DESIGN = { client: 20, app: 35, db: 50, test: 90, hot: 120, broke: 180, lb: 230, app1: 245, app2: 260, cache: 275, again: 330, pass: 390 };
export const BUILD = { type: 75, line1: 120, line2: 165, line3: 210, ship: 240 };
export const TEST = { locks: [45, 60, 75, 90], enter: 120, live: 135 };
export const TALK = { ask: 30, asked: 88, answer: 105, answered: 208, score: 225 };
export const END = { logo: 0, line: 45, btn: 120, click: 240 };

/* t: seconds, on the grid (15 frames = an eighth note). pan: [from, to], so a sound
   travels the way the picture does. */
const s = (scene, frame, sound, gain = 1, pan) => ({ t: (S[scene][0] + frame) / FPS, sound, gain, pan });
const LEFT = [0.8, -0.8], RIGHT = [-0.8, 0.8];
export const SOUNDS = [
  // hook
  s('solved', 0, 'countup'), s('solved', 66, 'slam'), s('offers', 0, 'falldown'), s('offers', 32, 'thud'),
  s('because', 0, 'whoosh', 1, LEFT),
  s('q1', 0, 'whoosh', 0.8, LEFT), s('q1', 0, 'slam', 0.9), s('q2', 0, 'whoosh', 0.8), s('q2', 0, 'slam', 0.95), s('q3', 0, 'whoosh', 0.8, RIGHT), s('q3', 0, 'slam', 1),
  s('q3', 33, 'squeeze'), s('hush', 15, 'blip'), s('hush', 30, 'suck'),
  // logo
  s('logo', 0, 'drop'), s('logo', 42, 'roll', 1, [0.3, -0.6]), s('logo', 67, 'whoosh', 0.9, [0.9, 0]), s('logo', 75, 'thud', 0.8), s('logo', 75, 'shine'),
  s('plan', 0, 'whoosh', 1, LEFT), ...[30, 45, 60, 75].map((f, i) => s('plan', f, `pop${i}`, 1, [i * 0.4 - 0.6, i * 0.4 - 0.6])), s('plan', 105, 'zoom'),
  // code
  s('code', 0, 'whoosh', 1, LEFT), s('code', CODE.type, 'typing'), s('code', CODE.run, 'click'), s('code', CODE.fail, 'error'),
  s('code', CODE.ask, 'click'), s('code', CODE.ask + 7.5, 'bubble'), s('code', CODE.reply + 8, 'talk'), s('code', CODE.fix, 'typeshort'),
  s('code', CODE.stack + 7.5, 'pop0', 0.8), s('code', CODE.stack + 15, 'pop1', 0.8), s('code', CODE.rerun, 'click'), s('code', CODE.pass, 'burst'), s('code', CODE.pass, 'success'),
  // system design
  s('design', 0, 'whoosh', 1, LEFT), ...['client', 'app', 'db'].map((k, i) => s('design', DESIGN[k] + 10, `pop${i}`, 1, [i * 0.6 - 0.6, i * 0.6 - 0.6])),
  s('design', DESIGN.test, 'click'), s('design', DESIGN.hot, 'alarm'), s('design', DESIGN.broke, 'crash'),
  ...['lb', 'app1', 'app2', 'cache'].map((k, i) => s('design', DESIGN[k] + 10, `pop${i}`, 1, [i * 0.35 - 0.4, i * 0.35 - 0.4])), s('design', DESIGN.again, 'click'), s('design', DESIGN.pass, 'success'),
  // debugging
  s('build', 0, 'whoosh', 1, LEFT), ...['line1', 'line2', 'line3'].flatMap((k) => [s('build', BUILD[k] - 30, 'typeshort', 0.9), s('build', BUILD[k], 'snap')]), s('build', BUILD.ship, 'success'), s('build', BUILD.ship, 'glass'),
  // test
  s('test', 0, 'whoosh', 1, LEFT), ...TEST.locks.map((f, i) => s('test', f, `lock${i}`)), s('test', TEST.enter, 'click'), s('test', TEST.live, 'slam', 0.8),
  // interview
  s('interview', 0, 'whoosh', 1, LEFT), s('interview', TALK.ask, 'talk'), s('interview', TALK.answer, 'bubble', 0.8), s('interview', TALK.score, 'riseup'), s('interview', TALK.score + 45, 'success'),
  // real screens
  s('wall', 0, 'whoosh', 1, LEFT), ...[60, 90, 120, 150].map((f) => s('wall', f, 'whoosh', 1, LEFT)), ...[0, 60, 90, 120, 150].map((f) => s('wall', f, 'glass', 0.6)), s('wall', 210, 'slam', 0.9), s('wall', 210, 'glass'),
  s('numbers', 0, 'slam'), s('numbers', 60, 'slam'), s('numbers', 120, 'slam'), ...[0, 60, 120].map((f) => s('numbers', f, 'whoosh', 0.5, RIGHT)),
  // end
  s('end', 0, 'drop', 0.8), s('end', END.line, 'whoosh', 0.5), s('end', END.btn, 'pop3'), s('end', END.click, 'click'), s('end', END.click, 'drop'), s('end', END.click + 15, 'shine')
];
