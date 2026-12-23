import React from 'react';
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from 'remotion';
import { BACK, BODY, C, Cam, Cursor, Glass, Light, Ground, HEAD, IN, INOUT, Kobi, Logo, MONO, Type, Whip, Win, Btn, keys, mix, p, pressAt } from './kit';
import { ArrowRight, Camera, Check, ClipboardX, Database, Lock, Maximize, Mic, Monitor, Network, Puzzle, Server, Zap } from 'lucide-react';
import { BUILD, DESIGN as D, END, TALK, TEST } from './timeline';

/* ── System design: build it, load it, watch it break, scale it ── */
const NW = 356; const NH = 150;
const NODES = {
  client: { x: 270, y: 620, at: D.client, label: 'Client', Icon: Monitor },
  lb: { x: 725, y: 620, at: D.lb, label: 'Load Balancer', Icon: Network },
  app: { x: 1180, y: 620, at: D.app, label: 'App Server', Icon: Server },
  app1: { x: 1180, y: 420, at: D.app1, label: 'App Server', Icon: Server },
  app2: { x: 1180, y: 820, at: D.app2, label: 'App Server', Icon: Server },
  cache: { x: 1640, y: 500, at: D.cache, label: 'Cache', Icon: Zap },
  db: { x: 1640, y: 740, at: D.db, label: 'Database', Icon: Database }
};
const curve = (a, b) => { const x1 = a.x + NW / 2, x2 = b.x - NW / 2, m = (x1 + x2) / 2; return [[x1, a.y], [m, a.y], [m, b.y], [x2, b.y]]; };
const bez = (c, t) => [0, 1].map((i) => (1 - t) ** 3 * c[0][i] + 3 * (1 - t) ** 2 * t * c[1][i] + 3 * (1 - t) * t * t * c[2][i] + t ** 3 * c[3][i]);
const EDGES1 = [['client', 'app'], ['app', 'db']];
const EDGES2 = [['client', 'lb'], ['lb', 'app'], ['lb', 'app1'], ['lb', 'app2'], ['app', 'cache'], ['app1', 'cache'], ['app2', 'cache'], ['app2', 'db']];
export const DesignScene = () => {
  const f = useCurrentFrame();
  const scaled = f >= D.lb + 10;
  const hot = f >= D.hot && f < D.lb + 10;
  const load = (f >= D.test && f < D.lb) || f >= D.again;
  const pass = f >= D.pass;
  const rps = f >= D.again ? 50 * p(f, D.again, D.pass, INOUT) : f >= D.test ? 31 * p(f, D.test, D.broke, INOUT) : 0;
  const p99 = f >= D.again ? 86 : f >= D.test ? Math.round(40 + 2360 * p(f, D.test, D.broke, (x) => x * x)) : 0;
  const words = [[0, 'Design it.'], [D.test, 'Load it.'], [D.broke, 'It breaks.'], [D.lb, 'Scale it.'], [D.pass, 'It holds.']];
  const flash = f >= D.broke ? 1 - p(f, D.broke, D.broke + 30) : 0;
  return (
    <Ground color={C.ink}>
      <AbsoluteFill style={{ backgroundColor: C.red, opacity: flash * 0.55 }} />
      <Whip dur={480} axis="y">
        <Cam z={keys(f, [[0, 1.12], [60, 1], [D.hot, 1.02], [D.broke, 1.05], [D.lb, 1], [D.pass, 0.98], [470, 1.04]])} rx={keys(f, [[0, 34], [70, 16], [D.broke, 10], [D.lb, 18], [470, 8]])} rz={keys(f, [[0, -7], [70, -2], [D.broke, 0], [D.lb, 2], [470, 0]])} y={keys(f, [[0, 0], [D.lb, 0]])}>
          <AbsoluteFill style={{ inset: '-500px', width: 2920, height: 2080, backgroundImage: `radial-gradient(${C.line2} 2.4px, transparent 2.8px)`, backgroundSize: '44px 44px' }} />
          <Light x={620} y={640} size={1100} o={hot ? 0 : 0.42} drift={120} />
          <Light x={1420} y={620} size={1200} color={hot ? '#D92D20' : pass ? '#15803D' : C.od} o={hot ? 0.55 : 0.5} drift={90} seed={2} />
          <svg width="1920" height="1080" style={{ position: 'absolute', overflow: 'visible' }}>
            {(scaled ? EDGES2 : EDGES1).map(([a, b]) => {
              const from = NODES[a], to = NODES[b], c = curve(from, to);
              const k = p(f, Math.max(from.at, to.at, scaled ? D.lb : 0) + 10, Math.max(from.at, to.at, scaled ? D.lb : 0) + 34, INOUT);
              const tone = hot ? '#F97066' : pass ? C.greenHi : '#7B8594';
              return (
                <g key={a + b + scaled}>
                  <path d={`M${c[0]} C${c[1]} ${c[2]} ${c[3]}`} fill="none" stroke={tone} strokeWidth="4" pathLength="1" strokeDasharray="1 1.1" strokeDashoffset={1 - k} opacity={k ? 0.75 : 0} />
                  {load && k === 1 && Array.from({ length: hot ? 9 : 5 }, (_, i) => {
                    const t = ((f * (hot ? 0.009 : 0.022) + i / (hot ? 9 : 5) + random(a + b) * 0.5) % 1);
                    const [x, y] = bez(c, t);
                    return <circle key={i} cx={x} cy={y} r={hot ? 10 : 8} fill={hot ? '#FDA29B' : C.o} />;
                  })}
                </g>
              );
            })}
          </svg>
          {Object.entries(NODES).map(([id, n]) => {
            const k = p(f, n.at, n.at + 22, BACK);
            if (f < n.at) return null;
            const bad = hot && (id === 'app' || id === 'db');
            const good = pass && id !== 'client';
            const cpu = id.startsWith('app') && f >= D.test ? (bad ? `CPU ${Math.round(mix(p(f, D.test, D.broke), 30, 100))}%` : f >= D.again ? 'CPU 38%' : '1 instance') : null;
            const sub = cpu ?? { client: f >= D.test ? '50k req/s' : 'Users', lb: 'Round robin', cache: f >= D.again ? 'Hit rate 94%' : 'Redis', db: bad ? 'Overloaded' : 'Postgres', app: '1 instance', app1: '1 instance', app2: '1 instance' }[id];
            const jit = bad ? Math.sin(f * 1.7 + n.y) * 4 : 0;
            return (
              <Glass key={id} tone="dark" radius={10} blur={20} tint={bad ? 'rgba(240,68,56,.34)' : good ? 'rgba(52,199,123,.16)' : 'rgba(255,255,255,.13)'} style={{ position: 'absolute', left: n.x - NW / 2 + jit, top: n.y - NH / 2, width: NW, height: NH, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px', boxSizing: 'border-box', color: '#fff', outline: `3px solid ${bad ? '#F97066' : good ? C.greenHi : 'transparent'}`, scale: String(mix(k, 1.7, 1)), opacity: Math.min(1, k * 3), translate: `0 ${(1 - k) * -160}px` }}>
                <n.Icon size={52} color={bad ? '#FECDCA' : C.o} style={{ flex: 'none' }} />
                <div><div style={{ fontWeight: 700, fontSize: 33, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{n.label}</div><div style={{ marginTop: 4, fontSize: 29, fontWeight: 500, color: bad ? '#FEE4E2' : '#D3D9E1' }}>{sub}</div></div>
              </Glass>
            );
          })}
        </Cam>
        {words.map(([at, w], i) => f >= at && f < (words[i + 1]?.[0] ?? 999) && (
          <div key={w} style={{ position: 'absolute', left: 110, top: 80 }}><Type lines={[w]} at={i ? at : -10} out={words[i + 1] && words[i + 1][0] - 12} size={190} color={i === 2 ? '#F97066' : i === 4 ? C.greenHi : '#fff'} /></div>
        ))}
        {f >= D.test && (
          <Glass tone="dark" radius={10} style={{ position: 'absolute', right: 80, top: 62, padding: '30px 44px 28px', display: 'flex', gap: 64, fontFamily: HEAD, color: '#fff', textAlign: 'right', opacity: p(f, D.test, D.test + 12) }}>
            {[[`${rps.toFixed(0)}k`, 'requests / sec'], [p99 >= 1000 ? `${(p99 / 1000).toFixed(1)} s` : `${p99} ms`, 'p99 latency']].map(([v, l]) => (
              <div key={l}><div style={{ fontWeight: 700, fontSize: 108, lineHeight: 1, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums', color: hot && f > D.hot + 20 ? '#F97066' : pass ? C.greenHi : '#fff' }}>{v}</div><div style={{ marginTop: 10, fontFamily: BODY, fontWeight: 500, fontSize: 32, color: '#D3D9E1' }}>{l}</div></div>
            ))}
          </Glass>
        )}
      </Whip>
    </Ground>
  );
};

/* ── Development: the real "Fix the Broken Flex Layout" task ── */
const CSS = [['display', 'flex'], ['justify-content', 'space-between'], ['align-items', 'center']];
const NAVS = ['Home', 'Courses', 'Practice'];
export const BuildScene = () => {
  const f = useCurrentFrame();
  const a = p(f, BUILD.line1, BUILD.line1 + 22, BACK); // row
  const b = p(f, BUILD.line2, BUILD.line2 + 22, BACK); // spread
  const c = p(f, BUILD.line3, BUILD.line3 + 22, BACK); // centred
  const ok = p(f, BUILD.ship, BUILD.ship + 20, BACK);
  const starts = [BUILD.type, BUILD.line1 + 8, BUILD.line2 + 8];
  const ends = [BUILD.line1 - 2, BUILD.line2 - 2, BUILD.line3 - 2];
  // each item: stacked → in a row on the left → spread → centred
  const pos = (i) => {
    const row = [0, 230, 360, 530, 700][i];
    const wide = [0, 280, 430, 625, 826][i];
    return { x: mix(b, a * row, wide), y: mix(a, i * 92, [0, 0, 0, 0, 0][i]) + mix(c, 0, [0, 14, 14, 14, 2][i]) * a };
  };
  return (
    <Ground color={C.o}>
      <Whip dur={360}>
        <div style={{ position: 'absolute', left: 110, top: 74 }}>
          {f < 262 ? <Type color="#fff" lines={['Real bugs. Real features.']} size={150} at={-10} out={246} /> : <Type color="#fff" lines={['Shipped like on the job.']} size={150} at={262} />}
        </div>
        <Cam z={keys(f, [[0, 1.05], [BUILD.type, 1.02], [BUILD.line3, 1.07], [350, 1.01]])} rx={keys(f, [[0, 8], [BUILD.type, 3], [350, 1]])} ry={keys(f, [[0, 10], [BUILD.line3, -3], [350, -5]])}>
          <Win style={{ position: 'absolute', left: 110, top: 320, width: 720, height: 640, background: C.ink, border: `1px solid ${C.line2}`, color: '#E5E7EB' }}>
            <div style={{ display: 'flex', alignItems: 'center', height: 84, padding: '0 32px', fontFamily: MONO, fontSize: 27, borderBottom: `1px solid ${C.line2}`, color: '#AEB6C2' }}>styles.css</div>
            <div style={{ padding: '44px 38px', fontFamily: MONO, fontSize: 30, lineHeight: '74px', whiteSpace: 'pre' }}>
              <div><span style={{ color: '#FDBA74' }}>.navbar</span> {'{'}</div>
              {CSS.map(([k, v], i) => {
                const s = `${k}: ${v};`; const n = Math.floor(p(f, starts[i], ends[i], (x) => x) * s.length); const t = s.slice(0, n); const cut = t.indexOf(':');
                return <div key={k} style={{ height: 74, margin: '0 -38px', paddingLeft: 38, background: n === s.length ? 'rgba(52,199,123,.13)' : undefined }}>{'  '}<span style={{ color: '#93C5FD' }}>{cut < 0 ? t : t.slice(0, cut)}</span>{cut < 0 ? '' : t.slice(cut)}{f >= starts[i] - 10 && f < ends[i] + 4 && <i style={{ display: 'inline-block', width: 4, height: 40, marginLeft: 3, verticalAlign: -8, background: C.o }} />}</div>;
              })}
              <div>{'}'}</div>
            </div>
          </Win>
          <Win style={{ position: 'absolute', left: 790, top: 372, width: 1050, height: 640 }}>
            <div style={{ display: 'flex', alignItems: 'center', height: 70, padding: '0 28px', fontSize: 25, fontWeight: 600, color: C.mut, borderBottom: `1px solid ${C.line}` }}>Live preview</div>
            <div style={{ position: 'relative', height: 90, margin: '36px 40px 0' }}>
              {[<span key="l" style={{ display: 'flex', alignItems: 'center', gap: 14, fontWeight: 700, fontSize: 34 }}><span style={{ width: 56, height: 56, borderRadius: 10, background: C.ink }} />myshop</span>,
                ...NAVS.map((n) => <span key={n} style={{ fontSize: 29, fontWeight: 500 }}>{n}</span>),
                <span key="b" style={{ display: 'grid', placeItems: 'center', height: 58, padding: '0 28px', borderRadius: 6, fontSize: 26, fontWeight: 600, background: C.o, color: '#fff' }}>Login</span>
              ].map((el, i) => { const q = pos(i); return <div key={i} style={{ position: 'absolute', left: q.x, top: q.y, whiteSpace: 'nowrap' }}>{el}</div>; })}
            </div>
            <div style={{ position: 'absolute', left: 40, right: 40, top: mix(a, 610, 230), display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
              {['#FBD0A3', '#D8DEE6', '#BFE5CE'].map((bg) => <div key={bg}><div style={{ height: 210, borderRadius: 10, background: bg }} /><div style={{ height: 20, width: '75%', marginTop: 20, borderRadius: 4, background: '#E7E3DD' }} /><div style={{ height: 20, width: '45%', marginTop: 12, borderRadius: 4, background: '#EFECE7' }} /></div>)}
            </div>
            </Win>
          <Glass radius={10} blur={14} tint="rgba(21,128,61,.74)" style={{ position: 'absolute', left: 1080, top: 700, display: 'flex', alignItems: 'center', gap: 22, height: 128, padding: '0 46px', color: '#fff', fontWeight: 700, fontSize: 50, letterSpacing: '-0.02em', scale: String(ok) }}><Check size={56} strokeWidth={3} /> All checks passed</Glass>
        </Cam>
      </Whip>
    </Ground>
  );
};

/* ── Proctored test: the locks close on the beat, then the timer runs ── */
const LOCKS = [['Fullscreen only', Maximize], ['Tab switching blocked', Lock], ['Copy & paste off', ClipboardX], ['Extensions blocked', Puzzle]];
export const TestScene = () => {
  const f = useCurrentFrame();
  const live = f >= TEST.live;
  const go = p(f, TEST.live, TEST.live + 30);
  const left = 45 * 60 - Math.max(0, Math.floor((f - TEST.live) / 60)) - 48;
  const beat = live ? 1 + 0.018 * (1 - p((f - TEST.live) % 60, 0, 24)) : 1;
  return (
    <Ground color={C.ink}>
      <Whip dur={360}>
        {!live ? (
          <AbsoluteFill style={{ scale: String(1 + p(f, TEST.enter + 2, TEST.live, IN) * 0.5), opacity: 1 - p(f, TEST.enter + 6, TEST.live, IN) }}>
            <div style={{ position: 'absolute', left: 110, top: 300 }}><Type lines={['Sit a real', '*test,*', 'locked down.']} size={154} at={-10} color="#fff" lh={0.98} /></div>
            <Light x={1760} y={260} size={900} o={0.95} />
            <Light x={1500} y={960} size={820} color={C.od} o={0.9} seed={3} />
            <Glass tone="dark" radius={10} blur={34} style={{ position: 'absolute', left: 1080, top: 150, width: 730, boxSizing: 'border-box', padding: 40, color: '#fff' }}>
              {LOCKS.map(([label, Icon], i) => {
                const k = p(f, TEST.locks[i], TEST.locks[i] + 14, BACK);
                return (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 22, height: 126, padding: '0 30px', marginBottom: 18, borderRadius: 8, boxSizing: 'border-box', fontSize: 36, fontWeight: 600, border: `2px solid ${k > 0 ? 'rgba(82,214,146,.85)' : 'rgba(255,255,255,.22)'}`, background: k > 0 ? 'rgba(18,84,48,.72)' : 'rgba(20,24,30,.42)', scale: String(k > 0 ? mix(k, 1.05, 1) : 1) }}>
                    <Icon size={42} color={k > 0 ? '#7BE3AC' : '#D3D9E1'} /> {label}
                    <span style={{ position: 'relative', marginLeft: 'auto', width: 92, height: 52, borderRadius: 30, background: k > 0 ? '#22A861' : 'rgba(255,255,255,.28)' }}><i style={{ position: 'absolute', top: 6, left: mix(k, 6, 46), width: 40, height: 40, borderRadius: 30, background: '#fff' }} /></span>
                  </div>
                );
              })}
              <Btn solid press={pressAt(f, TEST.enter)} style={{ width: '100%', height: 104, justifyContent: 'center', fontSize: 38, boxSizing: 'border-box', borderRadius: 8 }}>Enter lock-down</Btn>
            </Glass>
            <Cursor path={[[60, 1700, 1150], [TEST.enter - 6, 1480, 850]]} clicks={[TEST.enter]} size={74} />
          </AbsoluteFill>
        ) : (
          <AbsoluteFill>
            <Light x={330} y={120} size={900} o={0.55} />
            <Light x={1640} y={980} size={1000} color={C.od} o={0.5} seed={2} />
            <AbsoluteFill style={{ border: `${mix(go, 60, 14)}px solid ${C.o}` }} />
            <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 560, lineHeight: 0.85, letterSpacing: '-0.03em', color: '#fff', fontVariantNumeric: 'tabular-nums', scale: String(mix(go, 1.5, 1) * beat * (1 + (f - TEST.live) * 0.0002)), marginTop: -70 }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
              <div style={{ marginTop: 60 }}><Type lines={['Sit a real OA *before the real OA.*']} at={TEST.live + 22} size={112} color="#fff" align="center" /></div>
            </AbsoluteFill>
            <div style={{ position: 'absolute', left: 70, top: 64, display: 'flex', gap: 26, fontFamily: BODY, fontWeight: 600, fontSize: 34, color: '#fff', opacity: p(f, TEST.live + 14, TEST.live + 30) }}>
              {[[Camera, 'Webcam on'], [Mic, 'Mic on'], [Maximize, 'Fullscreen']].map(([Icon, t]) => <Glass key={t} tone="dark" tint="rgba(20,24,30,.4)" radius={10} style={{ display: 'flex', alignItems: 'center', gap: 14, height: 78, padding: '0 28px' }}><Icon size={34} color={C.greenHi} /> {t}</Glass>)}
            </div>
          </AbsoluteFill>
        )}
      </Whip>
    </Ground>
  );
};

/* ── A.I. interview ── */
const QUESTION = 'Walk me through your approach for an LRU cache.';
const ANSWER = 'A hash map for O(1) lookups, and a linked list for the order.';
const words = (s, k) => { const w = s.split(' '); return w.slice(0, Math.ceil(k * w.length)).join(' '); };
export const InterviewScene = () => {
  const f = useCurrentFrame();
  const asking = f >= TALK.ask && f < TALK.asked;
  const answering = f >= TALK.answer && f < TALK.answered;
  const score = p(f, TALK.score, TALK.score + 50, INOUT);
  const panel = p(f, TALK.score - 14, TALK.score + 14);
  const tone = answering ? C.o : C.ink;
  return (
    <Ground color={C.paper}>
      <Whip dur={360} axis="y">
        <div style={{ position: 'absolute', left: 110, top: 80 }}>
          {f < 206 ? <Type lines={['Face an interviewer,', 'not a *mirror.*']} size={150} at={-10} out={190} accent={C.od} lh={1} /> : <Type lines={['Know exactly', 'what to *fix.*']} size={150} at={206} accent={C.od} lh={1} />}
        </div>
        {/* the voice */}
        <div style={{ position: 'absolute', left: 110, right: 110, top: 480, height: 150, display: 'flex', alignItems: 'center', gap: 11, opacity: 1 - p(f, TALK.answered - 4, TALK.answered + 10), scale: `${mix(p(f, 6, 34), 0, 1)} 1` }}>
          {Array.from({ length: 74 }, (_, i) => {
            const mid = 1 - Math.abs(i - 36.5) / 40;
            const v = asking || answering ? Math.abs(Math.sin(f * 0.21 + i * 0.55) * Math.sin(f * 0.093 + i * 0.21)) * mid : 0.02;
            return <i key={i} style={{ flex: 1, height: 10 + v * 190, borderRadius: 8, background: tone }} />;
          })}
        </div>
        <div style={{ position: 'absolute', left: 110, top: 670, width: 1700, display: 'flex', flexDirection: 'column', gap: 26, fontFamily: BODY, fontWeight: 500, fontSize: 48, lineHeight: 1.35, letterSpacing: '-0.02em', color: C.ink, opacity: 1 - p(f, TALK.answered - 4, TALK.answered + 10) }}>
          {f >= TALK.ask && <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}><Kobi size={96} f={f} /><span>{words(QUESTION, p(f, TALK.ask, TALK.asked, (x) => x))}</span></div>}
          {f >= TALK.answer && <div style={{ display: 'flex', gap: 28, alignItems: 'center', color: C.od }}><span style={{ display: 'grid', placeItems: 'center', flex: 'none', width: 78, height: 78, margin: '0 9px', borderRadius: 50, background: C.o, color: '#fff' }}><Mic size={42} /></span><span style={{ maxWidth: 1480 }}>{words(ANSWER, p(f, TALK.answer, TALK.answered - 14, (x) => x))}</span></div>}
        </div>
        {/* the feedback */}
        {panel > 0 && <div style={{ position: 'absolute', left: 1290, top: 250, width: 620, height: 620, borderRadius: 620, background: C.o, scale: String(p(f, TALK.score - 16, TALK.score + 26, BACK)), translate: `${Math.sin(f / 40) * 26}px ${Math.cos(f / 34) * 20}px` }} />}
        {panel > 0 && <div style={{ position: 'absolute', left: 560, top: 800, width: 300, height: 300, borderRadius: 300, background: C.ink, scale: String(p(f, TALK.score - 6, TALK.score + 36, BACK)), translate: `${Math.cos(f / 36) * 30}px ${Math.sin(f / 44) * 14}px` }} />}
        <Glass radius={10} blur={30} tint="rgba(255,255,255,.62)" shine={TALK.score + 52} style={{ position: 'absolute', left: 110, top: 470, width: 1700, height: 500, color: C.ink, display: 'grid', gridTemplateColumns: '600px 1fr', visibility: panel ? 'visible' : 'hidden', translate: `0 ${(1 - panel) * 700}px`, scale: String(1 + p(f, TALK.score, 360, (x) => x) * 0.035) }}>
          <div style={{ display: 'grid', placeContent: 'center', textAlign: 'center', background: 'rgba(20,24,30,.93)', borderRadius: '10px 0 0 10px', color: '#fff', fontFamily: HEAD }}>
            <div style={{ fontWeight: 800, fontSize: 250, lineHeight: 0.9, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums' }}>{(8.2 * score).toFixed(1)}</div>
            <div style={{ marginTop: 26, fontFamily: BODY, fontWeight: 500, fontSize: 38, color: '#D3D9E1' }}>out of 10</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 46, padding: '0 70px' }}>
            {[['Approach', 82], ['Code quality', 74], ['Communication', 90]].map(([l, v], i) => {
              const k = p(f, TALK.score + i * 8, TALK.score + 48 + i * 8, INOUT);
              return <div key={l} style={{ display: 'grid', gridTemplateColumns: '1fr auto', rowGap: 16, fontSize: 42, fontWeight: 600, letterSpacing: '-0.02em' }}><span>{l}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>{(v * k / 10).toFixed(1)}</span><span style={{ gridColumn: '1 / 3', height: 18, borderRadius: 10, background: 'rgba(20,24,30,.13)', overflow: 'hidden' }}><i style={{ display: 'block', height: '100%', width: `${v * k}%`, borderRadius: 10, background: C.od }} /></span></div>;
            })}
          </div>
        </Glass>
      </Whip>
    </Ground>
  );
};

/* ── Every screen, real captures ── */
const COLSET = [['overview', 'resume', 'activity', 'practice'], ['solve', 'home', 'certs', 'content'], ['ats', 'dsa', 'compiler']];
const SHOTS = [[0, ['Lectures.'], 'dsa'], [60, ['Practice.'], 'practice'], [90, ['Resume', 'builder.'], 'resume'], [120, ['ATS', 'checker.'], 'ats'], [150, ['Certificates.'], 'certs']];
const ALL = 210;
export const Wall = () => {
  const f = useCurrentFrame();
  const g = f - ALL;
  const drift = p(f, 0, 300, (x) => x);
  return (
    <Ground color={C.ink}>
      <Whip dur={300}>
        {f < ALL && SHOTS.map(([at, l, img], i) => {
          const end = SHOTS[i + 1]?.[0] ?? ALL;
          if (f < at || f >= end + 8) return null;
          const k = p(f, at - (i ? 0 : 12), at + 18);
          const gone = p(f, end, end + 8, IN);
          return (
            <React.Fragment key={img}>
              <div style={{ position: 'absolute', left: 740, top: 110, perspective: 2000, zIndex: i }}>
                <Img src={staticFile(`screens/${img}.jpg`)} style={{ width: 1376, height: 860, borderRadius: 14, display: 'block', transformOrigin: '0 50%', transform: `translateY(${(1 - k) * 980}px) rotateY(${-18 + k * 6 + (f - at) * 0.05}deg) rotateX(${(1 - k) * 24}deg) scale(${1 - gone * 0.08})`, boxShadow: '0 60px 120px -20px rgba(0,0,0,.7)', filter: gone ? `brightness(${1 - gone * 0.6})` : undefined }} />
              </div>
              {f < end && <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 90, zIndex: 20 }}><Glass tone="smoke" radius={10} blur={22} style={{ width: 850, boxSizing: 'border-box', padding: '58px 60px 64px' }}><Type lines={l} at={i ? at - 6 : -10} gap={2} size={132} color="#fff" lh={1} /></Glass></AbsoluteFill>}
            </React.Fragment>
          );
        })}
        {g >= 0 && (
          <>
            <AbsoluteFill style={{ perspective: 1900, scale: String(mix(p(g, 0, 40), 1.5, 1)) }}>
              <div style={{ position: 'absolute', left: 40, top: -620, display: 'flex', gap: 34, transform: `rotateX(24deg) rotateY(-10deg) rotateZ(${mix(drift, 20, 12)}deg)`, transformStyle: 'preserve-3d' }}>
                {COLSET.map((col, ci) => (
                  <div key={ci} style={{ display: 'flex', flexDirection: 'column', gap: 34, translate: `0 ${(ci % 2 ? -1 : 1) * g * 2.2 - 60}px` }}>
                    {[...col, col[0]].map((n, i) => <Img key={i} src={staticFile(`screens/${n}.jpg`)} style={{ width: 660, height: 412, borderRadius: 12, display: 'block' }} />)}
                  </div>
                ))}
              </div>
            </AbsoluteFill>
            <AbsoluteFill style={{ background: C.ink, opacity: 0.3 * p(g, 0, 16) }} />
            <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}><Glass tone="smoke" tint="rgba(20,24,30,.76)" radius={10} blur={30} shine={ALL + 22} style={{ padding: '70px 90px 84px', scale: String(mix(p(g, 0, 24, BACK), 0.8, 1)) }}><Type lines={['All in *one* *place.*']} at={ALL + 2} size={214} color="#fff" align="center" /></Glass></AbsoluteFill>
          </>
        )}
      </Whip>
    </Ground>
  );
};

/* ── three numbers, one per second ── */
const NUMS = [['1,200+', 'DSA problems', C.o, '#fff'], ['100+', 'proctored tests', C.ink, '#fff'], ['1,20,000+', 'learners', C.paper, C.ink]];
export const Numbers = () => {
  const f = useCurrentFrame();
  const i = Math.min(2, Math.floor(f / 60));
  const [n, l, bg, fg] = NUMS[i];
  const k = p(f - i * 60, 0, 34);
  return (
    <Ground color={bg}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', scale: String(mix(p(f - i * 60, 0, 60, (x) => x), 1, 1.05)) }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: [470, 560, 345][i], lineHeight: 0.9, letterSpacing: '-0.03em', color: fg, scale: String(mix(k, 1.35, 1)), fontVariantNumeric: 'tabular-nums' }}>{n}</div>
        <div style={{ marginTop: 50 }}><Type key={i} lines={[l]} at={i * 60 + 5} size={130} color={fg} align="center" /></div>
      </AbsoluteFill>
    </Ground>
  );
};

/* ── end card ── */
export const End = () => {
  const f = useCurrentFrame();
  const side = p(f, 36, 66, INOUT);
  const btn = p(f, END.btn, END.btn + 22, BACK);
  const lit = p(f, END.click, END.click + 34, INOUT);
  /* drawn twice: dark on paper, and white inside the orange as it spreads */
  const card = (fg, hi) => (
      <AbsoluteFill style={{ alignItems: 'center', scale: String(mix(p(f, 60, 360, (x) => x), 1, 1.035)) }}>
        <div style={{ position: 'absolute', top: mix(side, 330, 130), display: 'flex', alignItems: 'center', gap: 34 }}>
          <Logo size={mix(side, 420, 150)} k={0.1 + 0.9 * p(f, 0, 40, (x) => x)} />
          <div style={{ overflow: 'hidden', width: side * 720, fontFamily: BODY, fontWeight: 700, fontSize: 100, letterSpacing: '-0.045em', whiteSpace: 'nowrap', color: fg }}>CipherSchools</div>
        </div>
        <div style={{ position: 'absolute', top: 390 }}>{f >= END.line && <Type lines={['It’s time to', 'prepare *differently.*']} at={END.line} size={196} align="center" color={fg} accent={hi} lh={1} />}</div>
        <div style={{ position: 'absolute', top: 846, display: 'flex', alignItems: 'center', gap: 24, height: 128, padding: '0 58px', borderRadius: 8, background: C.ink, color: '#fff', fontFamily: BODY, fontWeight: 600, fontSize: 50, letterSpacing: '-0.02em', scale: String(btn * (1 - pressAt(f, END.click) * 0.07)) }}>Start free at cipherschools.com <ArrowRight size={50} /></div>
      </AbsoluteFill>
  );
  return (
    <Ground color={C.paper}>
      {card(C.ink, C.od)}
      <AbsoluteFill style={{ background: C.o, clipPath: `circle(${lit * 130}% at 61% 85%)` }} />
      {[[1500, 8], [1040, 0]].map(([d, late]) => <Glass key={d} radius={d} blur={4} sat={1} tint="rgba(190,84,4,.2)" style={{ position: 'absolute', left: 1171 - d / 2, top: 918 - d / 2, width: d, height: d, scale: String(p(f, END.click + 10 + late, END.click + 50 + late, BACK)) }} />)}
      <AbsoluteFill style={{ clipPath: `circle(${lit * 130}% at 61% 85%)` }}>{card('#fff', '#fff')}</AbsoluteFill>
      {f < 300 && <Cursor path={[[END.btn + 14, 1650, 1130], [END.click - 6, 1180, 915], [END.click + 40, 1180, 915], [END.click + 90, 1700, 1180]]} clicks={[END.click]} size={78} />}
    </Ground>
  );
};
