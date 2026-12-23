import React from 'react';
import { AbsoluteFill, Easing, random, useCurrentFrame } from 'remotion';
import { BACK, BODY, C, Cam, Glass, Cursor, Ground, HEAD, IN, INOUT, Kobi, Logo, MONO, OUT, Type, Whip, Win, Btn, Burst, Move, Pop, keys, mix, p, pressAt, travel } from './kit';
import { Bug, Check, Code2, Mic, Network, Play, PlayCircle, ShieldCheck, X } from 'lucide-react';
import { CODE } from './timeline';

/* 300 tiles, one per solved problem: they light up with the count, then all go dark */
const COLS = 25;
export const Solved = () => {
  const f = useCurrentFrame();
  const count = Math.round(p(f, -6, 66, (x) => 1 - (1 - x) ** 2.2) * 300);
  const drop = p(f, 120, 146, INOUT);
  const shown = f < 120 ? count : Math.round(300 * (1 - drop));
  const lit = f < 120 ? count : 300 * (1 - p(f, 120, 150, INOUT));
  const slam = f < 66 ? 1 : 1 + 0.09 * (1 - p(f, 66, 92));
  const shake = f >= 66 && f < 80 ? Math.sin(f * 2.4) * (80 - f) * 0.7 : 0;
  const zero = f >= 152 ? 1 + 0.12 * (1 - p(f, 152, 176)) : 1;
  return (
    <Ground color={C.ink}>
      <AbsoluteFill style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: 'repeat(12, 1fr)', gap: 6, padding: 6, scale: String(mix(p(f, 0, 210, (x) => x), 1.12, 1)) }}>
        {Array.from({ length: 300 }, (_, i) => {
          const order = f < 120 ? i : Math.floor(random(`t${i}`) * 300);
          const on = Math.min(1, Math.max(0, lit - order));
          return (
            <div key={i} style={{ display: 'grid', placeItems: 'center', borderRadius: 4, background: on ? '#1B2A23' : '#171C23', color: on ? '#2F6B4A' : 'transparent' }}>
              <Check size={30} strokeWidth={3} />
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', translate: `${shake}px 0` }}>
        <div style={{ position: 'relative', fontFamily: HEAD, fontWeight: 800, fontSize: 540, lineHeight: 0.8, letterSpacing: '-0.02em', color: f >= 146 ? C.o : '#fff', fontVariantNumeric: 'tabular-nums', scale: String(slam * zero) }}>{shown}</div>
        <div style={{ position: 'relative', height: 150, marginTop: 56 }}>
          {f < 126 && <Type lines={['problems solved.']} at={20} out={110} size={128} color="#fff" align="center" />}
          {f >= 146 && <Type lines={['offers.']} at={150} size={128} color="#fff" align="center" />}
        </div>
      </AbsoluteFill>
    </Ground>
  );
};

/* Matched cuts: each line leaves in a direction and the next one arrives already
   travelling the same way. Left, then up, then right, then squeezed into a cursor. */
const L = [-1, 0], R = [1, 0], UP = [0, -1];
export const Because = () => (
  <Ground color={C.paper}>
    <Move path={travel(90, L, L)} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 150 }}>
      <Type lines={['Interviews don’t', 'stop at *DSA.*']} size={230} at={-40} accent={C.od} lh={0.98} />
    </Move>
  </Ground>
);
const Ask = ({ bg, color, lines, Icon, from, to, squeeze }) => {
  const f = useCurrentFrame();
  const go = travel(45, from, to);
  const k = squeeze ? p(f, 33, 45, IN) : 0;
  return (
    <Ground color={bg}>
      <Move path={(t) => go(t).map((v) => v * 0.6)} style={{ position: 'absolute', right: -60, top: 130, opacity: 0.13 * (1 - k) }}><Icon size={820} strokeWidth={1} color={color} style={{ rotate: `${mix(p(f, 0, 45), -14, -4)}deg` }} /></Move>
      <Move path={go} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 150 }}>
        <div style={{ transformOrigin: '810px 50%', scale: `${mix(k, 1.03 - f * 0.0007, 0.012)} ${mix(k, 1.03 - f * 0.0007, 0.56)}`, filter: k > 0.05 ? `blur(${k * 5}px)` : undefined }}>
          <Type lines={lines} size={210} at={-40} color={color} lh={0.98} />
        </div>
      </Move>
    </Ground>
  );
};
export const Q1 = () => <Ask from={L} to={UP} bg={C.o} color="#fff" lines={['Design a', 'URL shortener.']} Icon={Network} />;
export const Q2 = () => <Ask from={UP} to={R} bg={C.ink} color="#fff" lines={['Why is this', 'test failing?']} Icon={Bug} />;
export const Q3 = () => <Ask from={R} squeeze bg={C.paper} color={C.ink} lines={['Walk me through', 'your approach.']} Icon={Mic} />;

/* nothing to say: a lone cursor blinks, then becomes the logo */
export const Hush = () => {
  const f = useCurrentFrame();
  const k = p(f, 28, 45, IN);
  return (
    <Ground color={C.paper}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: mix(k, 22, 120), height: mix(k, 230, 120), borderRadius: mix(k, 2, 60), background: C.ink, opacity: f % 24 < 13 || f > 26 ? 1 : 0 }} />
      </AbsoluteFill>
    </Ground>
  );
};

/* The logo is the carrier: it rolls left and uncovers the line behind it, then the
   name rushes in and squashes that line flat against the logo. */
const ROLL = [28, 52], NAME = [62, 78];
export const LogoDrop = () => {
  const f = useCurrentFrame();
  const flood = p(f, 0, 26, OUT);
  const at = (t) => mix(p(t, ...ROLL, INOUT), 960, 300);
  const roll = p(f, ROLL[0], ROLL[1] + 10, INOUT);
  const size = mix(p(f, ...ROLL, INOUT), 520, 340);
  const x = at(f);
  /* how far right of its slot the name still is; the old line fills the gap that is left */
  const gap = (t) => (1 - p(t, NAME[0], NAME[1], Easing.bezier(0.3, 0.3, 0.2, 1))) * 1450;
  const hit = 1 - Math.min(1, Math.max(0, (gap(f) - 50) / 1130));
  const nudge = f >= NAME[1] - 3 ? Math.sin((f - NAME[1] + 3) * 0.55) * 26 * Math.exp(-(f - NAME[1] + 3) / 7) : 0;
  const text = { position: 'absolute', left: 510, top: 540 - 105, fontFamily: HEAD, fontWeight: 700, fontSize: 190, lineHeight: '210px', letterSpacing: '-0.035em', whiteSpace: 'nowrap', color: '#fff' };
  return (
    <Ground color={C.paper}>
      <AbsoluteFill style={{ background: C.o, clipPath: `circle(${flood * 76}% at 50% 50%)` }} />
      <Whip dur={120} inn={false}>
        {[[1180, 6], [820, 0]].map(([d, late]) => (
          <Glass key={d} radius={d} blur={6} sat={1} tint="rgba(190,84,4,.2)" shine={16 + late} style={{ position: 'absolute', left: x - d / 2, top: 540 - d / 2, width: d, height: d, scale: String(p(f, 4 + late, 26 + late, BACK)) }} />
        ))}
        {f >= ROLL[0] && hit < 1 && <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${x}px)` }}><div style={{ ...text, transformOrigin: '0 50%', scale: `${1 - hit} 1`, filter: hit > 0.4 ? `blur(${hit * 6}px)` : undefined }}>Meet the new</div></AbsoluteFill>}
        {f >= NAME[0] && <Move path={(t) => [gap(t), 0]} style={text}>CipherSchools.</Move>}
        <Move path={(t) => [at(t) - 960 - nudge, 0]} amount={0.2} style={{ position: 'absolute', left: 960 - size / 2, top: 540 - size / 2 }}><Logo size={size} k={0.12 + 0.88 * p(f, 0, 30, (v) => v)} style={{ display: 'block', rotate: `${-360 * roll}deg` }} /></Move>
      </Whip>
    </Ground>
  );
};

/* the four steps on one line; the camera dives into Practise */
const STEPS = [['Learn', PlayCircle], ['Practise', Code2], ['Test', ShieldCheck], ['Interview', Mic]];
export const Plan = () => {
  const f = useCurrentFrame();
  const line = p(f, 22, 80, INOUT);
  const dive = p(f, 92, 120, IN);
  return (
    <Ground color={C.paper}>
      <Whip dur={120} out={false}>
        <AbsoluteFill style={{ transformOrigin: '755px 700px', scale: String(1 + dive * 7), opacity: 1 - p(f, 112, 120, (x) => x) }}>
          <div style={{ position: 'absolute', left: 150, top: 150 }}>
            <Type lines={['One plan. First lecture', 'to *final* *round.*']} at={-10} size={150} accent={C.od} />
          </div>
          <div style={{ position: 'absolute', left: 250, top: 697, width: 1420 * line, height: 6, background: C.o }} />
          <div style={{ position: 'absolute', left: 60, top: 620, width: 1800, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {STEPS.map(([name, Icon], i) => {
              const k = p(f, 30 + i * 15 - 6, 30 + i * 15 + 14, BACK);
              return (
                <div key={name} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
                  <div style={{ display: 'grid', placeItems: 'center', width: 160, height: 160, borderRadius: 14, background: i === 1 ? C.o : C.ink, color: '#fff', scale: String(k) }}><Icon size={78} strokeWidth={2} /></div>
                  <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 68, letterSpacing: '-0.035em', color: C.ink, opacity: k > 0 ? 1 : 0, translate: `0 ${(1 - k) * 30}px` }}>{name}</div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </Whip>
    </Ground>
  );
};

/* ── Practise: write it, watch it fail, ask Kobi, fix it ── */
const BEFORE = ['def two_sum(nums, target):', '    n = len(nums)', '    for i in range(n):', '        for j in range(i, n):', '            if nums[i] + nums[j] == target:', '                return [i, j]'];
const KW = /\b(def|for|in|if|return|range|len)\b|(\d+)/g;
const tint = (line) => {
  const out = []; let last = 0;
  line.replace(KW, (m, kw, num, at) => { out.push(line.slice(last, at), <span key={at} style={{ color: num ? '#B45309' : /range|len/.test(m) ? '#0F766E' : '#C2410C' }}>{m}</span>); last = at + m.length; return m; });
  out.push(line.slice(last));
  return out;
};
const Case = ({ n, ok, show }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 62, padding: '0 24px', borderRadius: 6, fontSize: 26, fontWeight: 600, scale: String(show), color: ok ? C.green : C.red, background: ok ? C.greenBg : C.redBg }}>{ok ? <Check size={28} strokeWidth={3} /> : <X size={28} strokeWidth={3} />} Case {n}</div>
);
export const CodeScene = () => {
  const f = useCurrentFrame();
  const all = BEFORE.join('\n');
  const typed = Math.floor(p(f, CODE.type, CODE.typed, (x) => x) * all.length);
  const insert = ' + 1'.slice(0, Math.floor(p(f, CODE.fix, CODE.fixed, (x) => x) * 4));
  const lines = all.slice(0, typed).split('\n').map((l, i) => (i === 3 && f >= CODE.fix ? `        for j in range(i${insert}, n):` : l));
  const failed = f >= CODE.fail && f < CODE.rerun;
  const passed = f >= CODE.pass;
  const running = (f >= CODE.run + 4 && f < CODE.fail) || (f >= CODE.rerun + 4 && f < CODE.pass);
  const chat = p(f, CODE.ask + 4, CODE.ask + 30) * (1 - p(f, CODE.fix - 12, CODE.fix + 8, INOUT));
  const reply = 'Case 3 uses the same number twice. Where should j start?';
  const said = reply.slice(0, Math.floor(p(f, CODE.reply + 8, CODE.replied, (x) => x) * reply.length));
  const jolt = f >= CODE.fail && f < CODE.fail + 14 ? Math.sin(f * 2.6) * (CODE.fail + 14 - f) : 0;
  const t0 = passed ? CODE.pass : CODE.fail;
  const words = [[0, 'Write it.'], [CODE.fail, 'Break it.'], [CODE.ask, 'Ask Kobi.'], [CODE.fix, ''], [CODE.pass, 'It works.']];
  return (
    <Ground color={C.peach}>
      <Whip dur={480}>
        {words.map(([at, w], i) => w && f >= at && f < (words[i + 1]?.[0] ?? 999) && (
          <div key={w} style={{ position: 'absolute', left: 90, top: 390 }}>
            {i ? <Pop at={at} from={i === 4 ? 1.06 : 1.18} drift={0.0007} size={i === 4 ? 184 : 196} origin="0 50%" color={i === 1 ? C.red : i === 4 ? C.green : C.ink}>{w.split(' ').map((t) => <div key={t}>{t}</div>)}</Pop>
              : <Type lines={w.split(' ')} at={-10} size={196} lh={1} />}
          </div>
        ))}
        {/* pull back: the steps so far drop in and stack above the last one, then step sideways */}
        {f >= CODE.fix && f < CODE.pass && ['Write it.', 'Break it.', 'Fix it.'].map((w, i) => (
          <Move key={w} path={(t) => {
            const k = p(t, CODE.stack, CODE.stack + 18);
            const fall = p(t, CODE.stack + (i ? 2 : 6), CODE.stack + (i ? 20 : 24));
            const step = p(t, CODE.stack + 24, CODE.stack + 38, INOUT) * (i - 1) * 34;
            return i === 2 ? [34 + step, k * 150, mix(k, 1.36, 1) * mix(p(t, CODE.fix, CODE.fix + 20), 1.2, 1)] : [34 + step, (i - 1) * 150 - (1 - fall) * 900];
          }} style={{ position: 'absolute', left: 90, top: 465, transformOrigin: '0 50%', fontFamily: HEAD, fontWeight: 700, fontSize: 140, lineHeight: '150px', letterSpacing: '-0.03em', whiteSpace: 'nowrap', color: i === 1 ? C.red : C.ink }}>{w}</Move>
        ))}
        <Cam z={keys(f, [[0, 1], [CODE.typed, 1.03], [CODE.fail, 1.08], [CODE.fix, 1.08], [CODE.fixed, 1.14], [CODE.pass, 1.04], [470, 1]])} x={keys(f, [[0, 0], [CODE.typed, 40], [CODE.pass, 40], [470, 0]])} y={0}
          ry={keys(f, [[0, -9], [CODE.typed, -5], [CODE.fail, -3], [CODE.pass, -4], [470, -8]])} rx={keys(f, [[0, 5], [CODE.fail, 1], [470, 4]])}>
          <Win style={{ position: 'absolute', left: 740, top: 120, width: 1110, height: 840, translate: `${jolt}px 0`, scale: String(1 + (f >= CODE.pass ? 0.035 * Math.exp(-(f - CODE.pass) / 7) : 0)) }}>
            <div style={{ display: 'flex', alignItems: 'center', height: 96, padding: '0 28px', gap: 16, borderBottom: `1px solid ${C.line}` }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontSize: 26, fontWeight: 500, marginRight: 'auto' }}><Code2 size={30} color={C.o} /> solution.py</span>
              <Btn press={pressAt(f, CODE.ask)}><Kobi size={44} f={f} /> Ask Kobi</Btn>
              <Btn solid press={Math.max(pressAt(f, CODE.run), pressAt(f, CODE.rerun))}><Play size={24} fill="#fff" /> {running ? 'Running' : 'Run'}</Btn>
            </div>
            <div style={{ padding: '36px 0', fontFamily: MONO, fontSize: 32, lineHeight: '62px', whiteSpace: 'pre' }}>
              {BEFORE.map((_, i) => {
                const bug = i === 3 && failed && f < CODE.fix;
                const fix = i === 3 && f >= CODE.fix;
                return (
                  <div key={i} style={{ display: 'flex', height: 62, background: bug ? C.redBg : fix ? C.greenBg : undefined, borderLeft: `6px solid ${bug ? C.red : fix ? C.greenHi : 'transparent'}` }}>
                    <span style={{ width: 74, textAlign: 'right', paddingRight: 28, color: '#A8A29E' }}>{i + 1}</span>
                    <span>{tint(lines[i] ?? '')}{((typed < all.length && i === lines.length - 1) || (i === 3 && f >= CODE.fix && f < CODE.fixed)) && <i style={{ display: 'inline-block', width: 4, height: 38, marginLeft: 2, verticalAlign: -7, background: C.o }} />}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 250, padding: '28px 32px', borderTop: `1px solid ${C.line}`, background: '#FBFAF8' }}>
              <div style={{ fontWeight: 600, fontSize: 28, marginBottom: 24, color: failed ? C.red : passed ? C.green : C.mut }}>{failed ? '2 of 3 test cases passed' : passed ? 'Accepted. All test cases passed' : running ? 'Running test cases' : 'Test cases'}</div>
              <div style={{ display: 'flex', gap: 18 }}>
                {(failed || passed) && [1, 2, 3].map((n, i) => <Case key={`${t0}${n}`} n={n} ok={passed || n < 3} show={p(f, t0 + i * 5, t0 + i * 5 + 16, BACK)} />)}
              </div>
              {failed && <div style={{ marginTop: 20, fontFamily: MONO, fontSize: 25, color: C.ink }}>nums = [3, 2, 4], target = 6 → got [0, 0]</div>}
            </div>
            <Burst at={CODE.pass} x={1020} y={58} w={1110} h={840} />
          </Win>
          {chat > 0 && (
            <Glass radius={10} blur={16} tint="rgba(255,238,220,.66)" style={{ position: 'absolute', left: 1110, top: 512, width: 710, boxSizing: 'border-box', padding: '30px 36px 34px', color: C.ink, scale: String(mix(chat, 0.7, 1)), opacity: Math.min(1, chat * 2), transformOrigin: '60% 0%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 32, fontWeight: 700 }}><Kobi size={78} f={f} /> Kobi <span style={{ fontSize: 25, fontWeight: 500, color: C.mut }}>Hints, not answers</span></div>
              <div style={{ marginTop: 18, height: 150, fontSize: 37, lineHeight: 1.35, fontWeight: 600, fontFamily: BODY }}>{said}</div>
            </Glass>
          )}
          <Cursor path={[[100, 1500, 1120], [CODE.run - 4, 1760, 178], [CODE.fail + 20, 1760, 178], [CODE.ask - 4, 1540, 180], [CODE.ask + 40, 1700, 1040], [CODE.replied, 1700, 1040], [CODE.fix, 1500, 480], [CODE.fixed, 1500, 480], [CODE.rerun - 4, 1760, 178], [CODE.pass + 10, 1760, 178], [CODE.pass + 60, 1700, 1180]]} clicks={[CODE.run, CODE.ask, CODE.rerun]} />
        </Cam>
      </Whip>
    </Ground>
  );
};
