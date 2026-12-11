import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Award, BookOpen, Bot, Building2, CalendarCheck, Cpu, Layers, Network, Sparkles, Workflow, Check, CirclePlay, Code2, Coins, FileText, Flame, ListChecks, Mic, Pause, Play,
  Lock, ShieldAlert, ShieldCheck, Target, Timer, Video, Wallet
} from 'lucide-react';
import AiOrb from './AiOrb';
import './PlatformExperience.css';

/* ══════════════════════════════════════════════════════════════
   Home › Platform experience — "how it feels to use CipherSchools".
   Feature tabs (Curriculum, Practice, Kobi, A.I. Interview, Proctored Test, CipherCoins). Each tab is a
   small product canvas (fixed 760×460 design space) and a list of
   steps. Each step plays like a screen recording: the camera zooms
   out, the cursor travels to the feature, the camera zooms in on it,
   the cursor clicks and the feature reacts. Then the next step.
   After the last step it moves to the next tab. Clicking a tab or a
   step jumps there and keeps playing from it. Starts when in view.
   ══════════════════════════════════════════════════════════════ */

const W = 760;
const H = 460;
const STEP_MS = 4600;

/* ── Canvas 1 · Curriculum ── */
const SUBJECTS = [
  { name: 'Computer Fundamentals', note: 'OS · CN · OOPs', Icon: Cpu, state: 'done' },
  { name: 'DSA', note: 'Unit 3 of 9 · Recursion', Icon: Workflow, state: 'now' },
  { name: 'Development', note: 'MERN or Java Full Stack', Icon: Layers },
  { name: 'System Design', note: 'HLD & LLD', Icon: Network },
  { name: 'Generative AI', note: 'LLMs, RAG & agents', Icon: Sparkles }
];
const DSA_UNITS = [['Arrays', 'done'], ['Strings', 'done'], ['Recursion', 'now']];
const CurriculumCanvas = ({ done }) => (
  <>
    <section className="pe-panel" style={{ left: 20, top: 20, width: 250, height: 420 }}>
      <p className="pe-ph"><BookOpen size={14} /> Your curriculum</p>
      <ol className="pe-subjects">
        {SUBJECTS.map((x) => (
          <li key={x.name} className={x.state ? `is-${x.state}` : ''}>
            <span className="pe-subj-ico">{x.state === 'done' ? <Check size={12} strokeWidth={3} /> : <x.Icon size={13} />}</span>
            <span className="pe-subj-txt"><b>{x.name}</b><small>{x.note}</small></span>
            {x.state === 'now' && done[0] && (
              <span className="pe-subj-units">
                {DSA_UNITS.map(([u, st]) => <i key={u} className={`is-${st}`}>{st === 'done' && <Check size={9} strokeWidth={3} />}{u}</i>)}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>

    {/* lecture panel: Video | Article */}
    <section className="pe-panel pe-video" style={{ left: 290, top: 20, width: 450, height: 220 }}>
      <div className="pe-vtabs">
        <span className={done[2] ? '' : 'is-on'}><CirclePlay size={13} /> Video</span>
        <span className={done[2] ? 'is-on' : ''} data-pe="article"><FileText size={13} /> Article</span>
        <em>{done[2] ? '6 min read' : done[1] ? 'Now playing · 18 min' : '18 min'}</em>
      </div>
      {done[2] ? (
        <article className="pe-article">
          <h4>Recursion: getting the base case right</h4>
          <p>Every recursive function needs a condition that stops it. Without one, the calls never end and the stack overflows.</p>
          <code>if n == 0: return 1</code>
          <p className="is-dim">Next, draw the recursion tree for factorial(3)…</p>
        </article>
      ) : (
        <div className={`pe-thumb ${done[1] ? 'is-playing' : ''}`}>
          <span className="pe-play">{done[1] ? <Pause size={22} /> : <Play size={22} />}</span>
          <span className="pe-thumb-title">Recursion · Lecture 3 · Base cases</span>
          <span className="pe-thumb-bar"><i /></span>
        </div>
      )}
    </section>

    <section className="pe-panel" style={{ left: 290, top: 256, width: 215, height: 184 }}>
      <p className="pe-ph"><FileText size={14} /> My notes</p>
      <div className={`pe-notes ${done[3] ? 'is-typed' : ''}`}>
        <span>Every call needs a base case</span>
        <span>Stack depth = n</span>
        <span>Draw the recursion tree first</span>
      </div>
    </section>

    <section className="pe-panel pe-prog" style={{ left: 520, top: 256, width: 220, height: 184 }}>
      <p className="pe-ph">Section progress</p>
      <span className="pe-ring" style={{ '--p': done[4] ? 62 : 44 }}><b>{done[4] ? '62%' : '44%'}</b></span>
      <span className={`pe-mini-btn ${done[4] ? 'is-on' : ''}`} data-pe="complete">{done[4] ? <><Check size={12} /> Completed</> : 'Mark complete'}</span>
    </section>
  </>
);

/* ── Canvas 4 · CipherCoins (same ideas as the dashboard: daily check-in ladder,
   missions, streak bonuses and levels) ── */
/* Same economy as the dashboard: +1 a day for sign-in and POTD; weekly practice +7/+14/+28; streak of N days = +N */
const LADDER = [1, 1, 1, 1, 1, 1, 1];
const MISSIONS = [
  ['Solve the Problem of the Day', 'Daily', 1, 'ready'],
  ['Solve 15 questions this week', '11/15', 7],
  ['Solve 25 questions this week', '11/25', 14]
];
const CoinsCanvas = ({ done }) => {
  const bal = 241 + (done[0] ? 1 : 0) + (done[1] ? 1 : 0) + (done[2] ? 7 : 0);
  const pct = Math.min(100, ((bal - 100) / 150) * 100);
  return (
    <>
      <section className="pe-panel pe-checkin" style={{ left: 20, top: 20, width: 440, height: 160 }}>
        <p className="pe-ph"><CalendarCheck size={14} /> Daily check-in
          <span className={`pe-ck-btn ${done[0] ? 'is-on' : ''}`} data-pe="checkin">{done[0] ? <><Check size={12} /> +1 claimed</> : 'Check in · +1'}</span>
        </p>
        <div className="pe-ladder">
          {LADDER.map((c, i) => (
            <span key={i} className={i < 5 || (i === 5 && done[0]) ? 'is-got' : i === 5 ? 'is-today' : ''}>
              <small>Day {i + 1}</small>
              <b>{i < 5 || (i === 5 && done[0]) ? <Check size={13} strokeWidth={3} /> : <Coins size={13} />}</b>
              <em>+{c}</em>
            </span>
          ))}
        </div>
      </section>

      <section className="pe-panel pe-balance" style={{ left: 480, top: 20, width: 260, height: 160 }}>
        <p className="pe-ph"><Coins size={14} /> Balance</p>
        <span className="pe-bal"><Coins size={20} /> <b key={bal}>{bal.toLocaleString('en-IN')}</b></span>
        <span className="pe-lvl"><span>{done[3] ? 'Level 3' : 'Level 2'}</span><i><b style={{ width: done[3] ? '6%' : `${pct}%` }} /></i>
          <small>{done[3] ? `${bal} / 500 to Level 4` : `${bal} / 250 to Level 3`}</small></span>
        {pct >= 100 && !done[3] && <span className="pe-lvlup" data-pe="levelup">Level up!</span>}
        {done[3] && <span className="pe-lvlup is-done"><Award size={12} /> Level 3</span>}
      </section>

      <section className="pe-panel" style={{ left: 20, top: 200, width: 440, height: 240 }}>
        <p className="pe-ph"><Target size={14} /> Missions</p>
        <ul className="pe-missions">
          {MISSIONS.map(([t, prog, c, st], i) => {
            const claimed = i === 0 && done[1];
            return (
              <li key={t} className={claimed ? 'is-claimed' : st === 'ready' ? 'is-ready' : ''}>
                <span className="pe-m-t"><b>{t}</b><small>{prog}</small></span>
                {claimed ? <em className="pe-m-done"><Check size={12} /> +{c}</em>
                  : st === 'ready' ? <em className="pe-m-claim" data-pe="claim">Claim +{c}</em>
                    : <em className="pe-m-c"><Coins size={11} /> {c}</em>}
              </li>
            );
          })}
        </ul>
      </section>

      <section className={`pe-panel pe-streakbox ${done[2] ? 'is-won' : ''}`} style={{ left: 480, top: 200, width: 260, height: 240 }}>
        <p className="pe-ph"><Flame size={14} /> Learning streak</p>
        <span className="pe-flame"><Flame size={30} /><b>{done[2] ? 7 : 6}</b><small>days</small></span>
        <span className="pe-week">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <i key={i} className={i < 6 || done[2] ? 'is-on' : ''}>{d}</i>)}</span>
        <span className={`pe-bonus ${done[2] ? 'is-on' : ''}`} data-pe="bonus">{done[2] ? <><Check size={12} /> 7-day streak · +7</> : '7-day streak · +7 tomorrow'}</span>
      </section>
    </>
  );
};

/* ── Canvas 2 · Practice ──
   A real practice round: the problem from the unit just finished, code in the
   browser, a failing run, Ask Kobi (a hint, never the answer), the fix, Accepted. */
const P_CODE = [
  'def subsets(nums):',
  '    res, path = [], []',
  '    def dfs(i):',
  '        if i == len(nums):',
  '            res.append(path)',
  '            return',
  '        path.append(nums[i]); dfs(i + 1)',
  '        path.pop(); dfs(i + 1)',
  '    dfs(0)',
  '    return res'
];
const P_BUG = 4; // line 5: saves the shared list, not a copy
const P_FIX = '            res.append(path[:])';
const PracticeCanvas = ({ done }) => {
  const kobi = done[3];
  const verdict = done[5] ? 'pass' : done[2] ? 'fail' : 'idle';
  return (
    <>
      {kobi ? (
        <section className="pe-panel pe-bd-chat pe-pk" style={{ left: 20, top: 20, width: 270, height: 420 }}>
          <p className="pe-bd-head"><AiOrb size={20} /> <b>Ask Kobi</b><small>Subsets</small></p>
          <div className="pe-bd-reply" style={{ top: 56 }}>
            <span className="pe-bd-user">Why is my output all empty lists?</span>
            <BdThink label="Reading your code" />
            <div className="pe-bd-msg"><AiOrb size={16} /> <span><b className="pe-pk-tag">Hint, not the answer</b> Look at line 5. You save <code>path</code>, then keep changing that same list. What is left in it once the recursion unwinds?</span></div>
            {done[4] && <div className="pe-bd-msg pe-pk-next"><AiOrb size={16} /> <span>That&apos;s it. Each subset is now its own copy. Submit when you&apos;re ready.</span></div>}
          </div>
        </section>
      ) : (
        <section className={`pe-panel pe-prob ${done[0] ? 'is-open' : ''}`} style={{ left: 20, top: 20, width: 270, height: 420 }}>
          <p className="pe-ph"><ListChecks size={14} /> Recursion · Practice <em>3 of 8</em></p>
          <h4 className="pe-prob-t">Subsets <i className="lvl-medium">Medium</i></h4>
          <span className="pe-prob-co">{['Amazon', 'Google', 'Meta'].map((c) => <i key={c}>{c}</i>)}</span>
          <p className="pe-prob-d">Given an array of unique integers <code>nums</code>, return all possible subsets. The answer must not contain duplicates.</p>
          <div className="pe-prob-ex"><b>Example</b><span>Input: nums = [1, 2]</span><span>Output: [[], [1], [2], [1, 2]]</span></div>
          <p className="pe-prob-foot">{done[0] ? <><Check size={12} /> Unit 3 · Recursion finished</> : 'Unlocked after Unit 3 · Recursion'}</p>
        </section>
      )}

      <section className="pe-panel pe-editor pe-pe" style={{ left: 306, top: 20, width: 434, height: 290 }}>
        <p className="pe-ph"><Code2 size={14} /> solution.py <span className={`pe-mini-btn pe-bd-ask pe-pe-ask ${kobi ? 'is-ask' : ''}`}><AiOrb size={14} still /> Ask Kobi</span></p>
        <pre className={done[1] ? 'is-typed' : ''}>
          {P_CODE.map((l, i) => {
            const line = i === P_BUG && done[4] ? P_FIX : l;
            const mark = i === P_BUG ? (done[4] ? 'is-fixed' : kobi ? 'is-bug' : '') : '';
            return <span key={i} className={mark} style={{ '--i': i }}><b>{i + 1}</b>{line}</span>;
          })}
        </pre>
      </section>

      <section className="pe-panel pe-runbar" style={{ left: 306, top: 322, width: 434, height: 44 }}>
        <span className="pe-ph">Python 3 · 3 test cases</span>
        <span className="pe-pe-btns">
          <span className="pe-mini-btn"><Play size={11} /> Run</span>
          <span className={`pe-run ${done[5] ? 'is-on' : ''}`}>Submit</span>
        </span>
      </section>

      <section className={`pe-panel pe-verdict pe-pv is-${verdict}`} style={{ left: 306, top: 378, width: 434, height: 62 }}>
        {verdict === 'pass' && <><span><Check size={15} /> <b>Accepted</b> · 3/3 tests passed · 38 ms</span><span className="pe-pop"><Coins size={12} /> +1 · Problem of the Day</span></>}
        {verdict === 'fail' && <span className="pe-pv-fail"><span><b>✕ Wrong answer</b> · 1/3 tests passed</span><small>nums = [1, 2] · expected 4 subsets · got [[], [], [], []]</small></span>}
        {verdict === 'idle' && <span className="pe-ph">Run your code to see the verdict</span>}
      </section>
    </>
  );
};

/* ── Canvas 3 · Interview ── */
const TOPICS = ['DSA', 'System Design', 'Full Stack', 'HR & Behavioural'];
const COMPANIES = ['Amazon', 'Google', 'Microsoft', 'Flipkart'];
const InterviewCanvas = ({ done }) => (
  <>
    <section className="pe-panel" style={{ left: 20, top: 20, width: 250, height: 260 }}>
      <p className="pe-ph"><Bot size={14} /> Start an A.I. interview</p>
      <ul className="pe-slots">
        {TOPICS.map((t, i) => <li key={t} className={i === 0 && done[0] ? 'is-on' : ''}>{t}{i === 0 && done[0] && <Check size={12} />}</li>)}
      </ul>
      <span className={`pe-start ${done[0] ? 'is-on' : ''}`}>{done[0] ? 'Starting…' : 'Start now'}</span>
      <p className="pe-hint">{done[0] ? 'No booking, no waiting' : 'Any time, as often as you like'}</p>
    </section>

    <section className="pe-panel pe-live" style={{ left: 290, top: 20, width: 450, height: 260 }}>
      <p className="pe-ph"><Bot size={14} /> A.I. interviewer · DSA round {done[1] && <em className="pe-rec">● Live</em>}</p>
      <div className="pe-bubble">Walk me through your approach for an LRU cache.</div>
      {done[1] && <div className="pe-bubble is-me">I&apos;d use a hash map with a doubly linked list…</div>}
      <div className="pe-mic-row">
        <span className={`pe-wave ${done[1] ? 'is-on' : ''}`}>{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span>
        <span className={`pe-mic ${done[1] ? 'is-on' : ''}`}><Mic size={16} /></span>
      </div>
    </section>

    <section className="pe-panel" style={{ left: 20, top: 300, width: 250, height: 140 }}>
      <p className="pe-ph"><Building2 size={14} /> Company rounds</p>
      <span className="pe-chips">{COMPANIES.map((c, i) => <i key={c} className={i === 0 && done[3] ? 'is-on' : ''}>{c}</i>)}</span>
      <p className="pe-hint">{done[3] ? 'Amazon-style A.I. round ready' : 'Practise the real format'}</p>
    </section>

    <section className="pe-panel pe-feedback" style={{ left: 290, top: 300, width: 450, height: 140 }}>
      <p className="pe-ph"><Target size={14} /> A.I. feedback {done[2] && <em>Overall 8.2 / 10</em>}</p>
      {[['Approach', 82], ['Code quality', 74], ['Communication', 90]].map(([k, v]) => (
        <div key={k} className="pe-score"><span>{k}</span><i><b style={{ width: done[2] ? `${v}%` : '0%' }} /></i><em>{done[2] ? (v / 10).toFixed(1) : '–'}</em></div>
      ))}
    </section>
  </>
);

/* ── Canvas · Proctored test (an industry-style online assessment) ── */
const LOCKS = ['Fullscreen only', 'Tab switching blocked', 'Copy & paste off', 'Extensions blocked'];
const PT_LOG = [['10:00', 'Lock-down on'], ['10:00', 'Webcam on'], ['10:01', 'Mic on'], ['10:14', 'Copy attempt blocked']];
const ProctoredCanvas = ({ done }) => (
  <>
    <section className="pe-panel" style={{ left: 20, top: 20, width: 250, height: 260 }}>
      <p className="pe-ph"><Lock size={14} /> Lock-down check</p>
      <ul className="pe-pt-locks">
        {LOCKS.map((l) => (
          <li key={l} className={done[0] ? 'is-on' : ''}>{l}<em>{done[0] ? <Check size={12} strokeWidth={3} /> : 'Off'}</em></li>
        ))}
      </ul>
      <span className={`pe-start ${done[0] ? 'is-on' : ''}`}>{done[0] ? 'Locked in · fullscreen' : 'Enter lock-down'}</span>
    </section>

    <section className="pe-panel pe-pt-test" style={{ left: 290, top: 20, width: 450, height: 260 }}>
      <p className="pe-ph">
        <Timer size={14} /> Amazon SDE · Online assessment
        {done[0] && <span className="pe-pt-badge"><Lock size={11} /> Locked</span>}
        <em className="pe-pt-timer">44:12</em>
      </p>
      <p className="pe-pt-q-n">Question 2 of 3</p>
      <p className={`pe-pt-q ${done[3] ? 'is-sel' : ''}`}>Find the length of the longest substring without repeating characters.</p>
      <span className="pe-pt-lines">{[86, 64, 92, 48, 72].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</span>
      {done[3] && <p className="pe-pt-toast"><ShieldAlert size={15} /> Copying is turned off in this test. This attempt has been logged.</p>}
    </section>

    <section className={`pe-panel pe-pt-cam ${done[1] ? 'is-on' : ''}`} style={{ left: 20, top: 300, width: 250, height: 140 }}>
      <span className="pe-pt-face" />
      <span className="pe-pt-frame" />
      {done[1]
        ? <><em className="pe-pt-rec">● REC</em><em className="pe-pt-ok">Face in frame</em></>
        : <span className="pe-pt-allow"><Video size={13} /> Allow camera</span>}
    </section>

    <section className="pe-panel" style={{ left: 290, top: 300, width: 450, height: 140 }}>
      <p className="pe-ph"><ShieldCheck size={14} /> Proctoring</p>
      <div className="pe-pt-mic">
        <Mic size={14} />
        <span className={`pe-wave ${done[2] ? 'is-on' : ''}`}>{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</span>
        {done[2] ? <em>Mic on · voices flagged</em> : <span className="pe-mini-btn">Allow mic</span>}
      </div>
      <ul className="pe-pt-log">
        {PT_LOG.map(([t, x], i) => done[i] && <li key={x} className={i === 3 ? 'is-flag' : ''}><b>{t}</b>{x}</li>)}
      </ul>
    </section>
  </>
);

/* ── Canvas · Ask Kobi (inside the lecture player) ──
   Reply areas use a CSS-only beat: the orb "thinks" for a moment, then the answer fades in. */
const BD_OPTIONS = ['Move right pointer left', 'Move left pointer right', 'Move both pointers', 'Restart from middle'];
const BD_CODE = [
  'function pairSum(nums, target) {',
  '  let l = 0, r = nums.length - 1;',
  '  while (l < r) {',
  '    const s = nums[l] + nums[r];',
  '    if (s === target) return [l, r];',
  '    s < target ? l++ : r--;',
  '  }',
  '}'
];
const BdThink = ({ label }) => (
  <div className="pe-bd-think"><AiOrb size={18} thinking /><span>{label}</span><i /><i /></div>
);
const FreddyCanvas = ({ done }) => {
  const stage = !done[0] ? 'closed' : !done[1] ? 'hello' : !done[3] ? 'quiz' : 'code';
  return (
    <>
      <section className="pe-panel pe-bd-video" style={{ left: 20, top: 20, width: 440, height: 250 }}>
        <span className="pe-bd-play"><Play size={18} /></span>
        <span className="pe-bd-cap">Two Pointers · Lecture 2 of 16</span>
        <span className="pe-bd-prog"><i /></span>
      </section>
      <section className="pe-panel pe-bd-actions" style={{ left: 20, top: 286, width: 440, height: 46 }}>
        <span className="pe-mini-btn is-on"><Check size={12} /> Completed</span>
        <span className={`pe-mini-btn pe-bd-ask ${done[0] ? 'is-ask' : ''}`} data-pe="ask"><AiOrb size={14} still /> Ask Kobi</span>
        <span className="pe-mini-btn">Report</span>
      </section>
      <section className="pe-panel" style={{ left: 20, top: 348, width: 440, height: 92 }}>
        <p className="pe-ph"><ListChecks size={14} /> Up next</p>
        <ul className="pe-bd-next"><li><CirclePlay size={13} /> Prefix Sums <em>20 min</em></li><li><CirclePlay size={13} /> Sliding Window <em>22 min</em></li></ul>
      </section>

      {stage === 'closed' ? (
        <section className="pe-panel" style={{ left: 480, top: 20, width: 260, height: 420 }}>
          <p className="pe-ph"><BookOpen size={14} /> Arrays</p>
          <ul className="pe-units">
            {[['Array Basics', 'done'], ['Two Pointers', 'now'], ['Prefix Sums'], ['Sliding Window']].map(([u, st], i) => (
              <li key={u} className={st ? `is-${st}` : ''}><span className="pe-unit-n">{st === 'done' ? <Check size={11} strokeWidth={3} /> : i + 1}</span>{u}{st === 'now' && <em>Now</em>}</li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="pe-panel pe-bd-chat" style={{ left: 480, top: 20, width: 260, height: 420 }}>
          <p className="pe-bd-head"><AiOrb size={20} /> <b>Ask Kobi</b><small>Two Pointers</small></p>

          {stage === 'hello' && (
            <div key="hello" className="pe-bd-reply" style={{ top: 56 }}>
              <BdThink label="Opening Kobi" />
              <div className="pe-bd-msg"><AiOrb size={16} /> <span>Hi! I&apos;m Kobi, your companion. I can quiz you, write code or explain this lecture simply.</span></div>
            </div>
          )}

          {stage === 'quiz' && (
            <div key="quiz" className="pe-bd-reply" style={{ top: 56 }}>
              <span className="pe-bd-user">Ask me a quiz</span>
              <BdThink label="Writing your questions" />
              <div className="pe-bd-quiz">
                <p>The sum is too small. What do you do?</p>
                {BD_OPTIONS.map((o, i) => (
                  <span key={o} className={`pe-bd-opt ${done[2] && i === 1 ? 'is-right' : ''} ${done[2] && i !== 1 ? 'is-dim' : ''}`}>
                    <b>{String.fromCharCode(65 + i)}</b>{o}{done[2] && i === 1 && <Check size={11} strokeWidth={3} />}
                  </span>
                ))}
                {done[2] && <em className="pe-bd-why">Correct. A bigger left value raises the sum.</em>}
              </div>
            </div>
          )}

          {stage === 'code' && (
            <div key="code" className="pe-bd-reply" style={{ top: 56 }}>
              <span className="pe-bd-user">Show me the code</span>
              <BdThink label="Writing the code" />
              <div className="pe-bd-code">
                <p className="pe-bd-code-bar"><span>pairSum.js</span><span className={`pe-bd-run ${done[4] ? 'is-on' : ''}`}><Play size={10} /> Run</span></p>
                <pre>{BD_CODE.join('\n')}</pre>
                {done[4] && <p className="pe-bd-out"><b>Output</b> › [2, 4] · 1 ms</p>}
              </div>
            </div>
          )}

          <span className="pe-bd-chips">
            {stage === 'hello' || stage === 'closed'
              ? <><i data-pe="quiz">Ask me a quiz</i><i>Write code</i></>
              : <><i>Another quiz</i><i data-pe="code">Show me the code</i></>}
          </span>
          <span className="pe-bd-input">Ask anything about this lecture</span>
        </section>
      )}
    </>
  );
};

/* ── Solo canvas · Kobi across the journey ──
   Kobi on the left, the four steps of the plan on the right. Each beat lights
   one step and Kobi says what he does there; the last beat lights them all. */
const KJ_STEPS = [
  { Icon: CirclePlay, name: 'Lecture', note: 'Two Pointers · 18 min', say: 'Want a quick quiz on this lecture before you move on?', chip: 'Quiz ready' },
  { Icon: Code2, name: 'Practice', note: 'Subsets · Medium', say: 'Hint, not the answer: look at line 5 again.', chip: 'Hint on line 5' },
  { Icon: ShieldCheck, name: 'Proctored test', note: 'Recursion · 45 min', say: 'You lost most marks on base cases. Revise Unit 3?', chip: '2 topics to revise' },
  { Icon: Mic, name: 'Mock interview', note: 'DSA round · A.I.', say: 'Clear approach. Say the time complexity out loud next time.', chip: 'Feedback ready' }
];
const KobiJourneyCanvas = ({ done }) => {
  const at = done.lastIndexOf(true); // -1 before the first click
  const all = at >= KJ_STEPS.length;
  const say = all ? "I'm not a chatbot. I'm your companion, at every step." : at >= 0 ? KJ_STEPS[at].say : "Hi, I'm Kobi. Let's learn and grow together.";
  return (
    <>
      <section className="pe-panel pe-kj-me" style={{ left: 20, top: 20, width: 300, height: 420 }}>
        <p className="pe-ph"><Sparkles size={14} /> Your companion</p>
        <span className={`pe-kj-orb ${at >= 0 ? 'is-hop' : ''}`} key={`orb${at}`}><AiOrb size={120} /></span>
        <div className="pe-kj-say" key={`say${at}`}>{say}</div>
        <span className="pe-kj-name"><b>Kobi</b> · with you from first lecture to last round</span>
      </section>

      <ol className="pe-kj-steps">
        {KJ_STEPS.map((x, i) => {
          const on = all || i === at;
          const seen = all || i < at;
          return (
            <li key={x.name} className={`pe-panel pe-kj-step ${on ? 'is-on' : ''} ${seen && !on ? 'is-seen' : ''}`} style={{ left: 340, top: 20 + i * 108, width: 400, height: 96 }}>
              <span className="pe-kj-ico"><x.Icon size={18} /></span>
              <span className="pe-kj-txt"><small>Step {i + 1}</small><b>{x.name}</b><em>{x.note}</em></span>
              {(on || seen) && <span className="pe-kj-chip" key={`c${i}${on}`}><AiOrb size={16} still /> {x.chip}</span>}
            </li>
          );
        })}
      </ol>
    </>
  );
};

/* Each step: what it says, where the camera zooms (canvas coords + zoom) and where the cursor clicks */
const TABS = [
  {
    id: 'curriculum', label: 'Curriculum', Icon: BookOpen, Canvas: CurriculumCanvas, title: 'Your curriculum',
    steps: [
      { t: 'Every subject, one path', d: 'Computer Fundamentals to Generative AI, in the right order.', cam: [145, 230, 1.55], cur: [140, 140] },
      { t: 'Lectures, unit by unit', d: 'Short lectures that build on the last one.', cam: [515, 130, 1.5], cur: [518, 142] },
      { t: 'Read the article too', d: 'Every lecture has a short article to revise from.', cam: [470, 110, 1.6], cur: [420, 48] },
      { t: 'Notes beside every lecture', d: 'Write as you watch; they stay with the lecture.', cam: [397, 348, 1.7], cur: [398, 338] },
      { t: 'See your progress grow', d: 'Every lecture you finish moves the section forward.', cam: [630, 348, 1.6], cur: [630, 400] }
    ]
  },
  {
    id: 'practice', label: 'Practice', Icon: Code2, Canvas: PracticeCanvas, title: 'Practice · Recursion',
    steps: [
      { t: 'Practice right after the unit', d: 'Finish Recursion and its problems open next, tagged by company.', cam: [155, 210, 1.45], cur: [92, 74] },
      { t: 'Code in the browser', d: 'Write your solution right next to the question.', cam: [523, 165, 1.35], cur: [470, 150] },
      { t: 'Run against real tests', d: 'See which test fails, with the input and the output.', cam: [523, 380, 1.5], cur: [640, 344] },
      { t: 'Stuck? Ask Kobi', d: 'Kobi reads your code and points to where it goes wrong.', cam: [400, 170, 1.15], cur: [690, 41] },
      { t: 'A hint, not the answer', d: 'Kobi shows where to look. You make the fix yourself.', cam: [340, 170, 1.2], cur: [520, 151] },
      { t: 'Submit and earn', d: 'Accepted. The Problem of the Day pays a CipherCoin.', cam: [523, 380, 1.5], cur: [703, 344] }
    ]
  },
  {
    id: 'buddy', label: 'Kobi', Icon: Sparkles, Canvas: FreddyCanvas, title: 'Lecture · Two Pointers',
    steps: [
      { t: 'Ask Kobi, mid-lecture', d: 'One tap opens Kobi right beside the video.', cam: [240, 300, 1.75], cur: [207, 309] },
      { t: 'Quiz yourself in a tap', d: 'Kobi turns the lecture into quick questions.', cam: [610, 330, 1.6], cur: [540, 399] },
      { t: 'Instant feedback', d: 'Pick an answer and see why it is right.', cam: [610, 250, 1.6], cur: [600, 237] },
      { t: 'Ask for code', d: 'Get a snippet for the exact idea you just watched.', cam: [610, 330, 1.6], cur: [646, 399] },
      { t: 'Run it right in the chat', d: 'Press Run and see the output without leaving the lecture.', cam: [610, 200, 1.7], cur: [694, 147] }
    ]
  },
  {
    id: 'interview', label: 'A.I. Interview', Icon: Mic, Canvas: InterviewCanvas, title: 'A.I. mock interview',
    steps: [
      { t: 'Start anytime, no booking', d: 'Pick a topic and the A.I. interviewer starts in seconds.', cam: [145, 160, 1.6], cur: [150, 212] },
      { t: 'Talk it through with A.I.', d: 'It asks, listens and follows up, like a real round.', cam: [515, 150, 1.45], cur: [698, 245] },
      { t: 'Instant A.I. feedback', d: 'Scores on approach, code and communication, right after.', cam: [515, 370, 1.5], cur: [600, 400] },
      { t: 'Company-specific rounds', d: 'The A.I. runs the format your target company uses.', cam: [145, 370, 1.7], cur: [62, 352] }
    ]
  },
  {
    id: 'proctored', label: 'Proctored Test', Icon: ShieldCheck, Canvas: ProctoredCanvas, title: 'Proctored test',
    steps: [
      { t: 'Full system lock-down', d: 'Fullscreen only. No tab switching, copy-paste or extensions.', cam: [145, 150, 1.6], cur: [150, 230] },
      { t: 'Webcam on, start to finish', d: 'Your face stays in frame, the way company tests check.', cam: [145, 370, 1.8], cur: [150, 372] },
      { t: 'Mic on the whole time', d: 'Other voices in the room get flagged.', cam: [515, 370, 1.5], cur: [700, 352] },
      { t: 'Every slip is logged', d: 'Try to copy or switch tabs: it is blocked and recorded. Real industry-style exposure.', cam: [515, 150, 1.45], cur: [470, 102] }
    ]
  }
];

TABS.push({
  id: 'coins', label: 'CipherCoins', Icon: Coins, Canvas: CoinsCanvas, title: 'CipherCoins',
  steps: [
    { t: 'Check in every day', d: 'Sign in every day for +1.', cam: [240, 100, 1.45], cur: [392, 52] },
    { t: 'Missions that pay', d: 'Problem of the Day and weekly practice targets pay coins.', cam: [240, 300, 1.5], cur: [405, 268] },
    { t: 'Streak bonuses', d: 'Learn N days in a row for +N coins.', cam: [610, 320, 1.6], cur: [612, 362] },
    { t: 'Level up as you go', d: 'Coins move you through levels from Beginner to Legend.', cam: [610, 100, 1.6], cur: [694, 52] }
  ]
});

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const PlatformExperience = () => {
  const [tab, setTab] = useState(0);
  const [step, setStep] = useState(0);
  const [clicked, setClicked] = useState(false);   // current step's click has happened
  const [zoomed, setZoomed] = useState(false);     // camera on the step's focus (vs. overview)
  const [cursor, setCursor] = useState([380, 520]);
  const [pressing, setPressing] = useState(false);
  const [live, setLive] = useState(false);         // section has scrolled into view
  const [fit, setFit] = useState(1);
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const tabsRef = useRef(null);

  // on narrow screens the tab strip scrolls: keep the playing tab in view (moves the strip only, never the page)
  useEffect(() => {
    const strip = tabsRef.current;
    const btn = strip?.children[tab];
    if (!strip || !btn || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: btn.offsetLeft - (strip.clientWidth - btn.offsetWidth) / 2, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [tab]);

  // scale the 760×460 canvas to the stage width
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setFit(e.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // start once visible
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setLive(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLive(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // one step: zoom out → cursor travels → zoom in → click → hold → next
  useEffect(() => {
    if (!live) return undefined;
    const s = TABS[tab].steps[step];
    const still = reducedMotion();
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    at(0, () => { setClicked(false); setZoomed(false); setCursor(s.cur); });
    at(still ? 0 : 750, () => setZoomed(true));
    at(still ? 0 : 1650, () => setPressing(true));
    at(still ? 10 : 1820, () => { setPressing(false); setClicked(true); });
    at(STEP_MS, () => {
      const last = step === TABS[tab].steps.length - 1;
      if (last) { setTab((t) => (t + 1) % TABS.length); setStep(0); } else setStep(step + 1);
    });
    return () => timers.forEach(clearTimeout);
  }, [live, tab, step]);

  const T = TABS[tab];
  const s = T.steps[step];
  const done = T.steps.map((_, i) => i < step || (i === step && clicked));

  // camera: put the focus point in the middle of the stage, never showing past the canvas edges
  const z = zoomed && !reducedMotion() ? s.cam[2] : 1;
  const k = fit * z;
  const clamp = (v, lo) => Math.min(0, Math.max(lo, v));
  const tx = clamp((W * fit) / 2 - s.cam[0] * k, W * fit - W * k);
  const ty = clamp((H * fit) / 2 - s.cam[1] * k, H * fit - H * k);

  const pick = (ti, si = 0) => { setTab(ti); setStep(si); setLive(true); };

  return (
    <section className="hs-section pe-section" id="platform-section" ref={rootRef}>
      <div className="container">
        <header className="pe-head">
          <h2>One platform. <span>Every step of your prep.</span></h2>
        </header>

        <div className="pe-tabs" ref={tabsRef} role="tablist" aria-label="Platform features">
          {TABS.map((x, i) => (
            <button key={x.id} type="button" role="tab" aria-selected={tab === i} className={tab === i ? 'is-on' : ''} onClick={() => pick(i)}>
              <x.Icon size={15} /> {x.label}
            </button>
          ))}
        </div>

        <div className="pe-body">
          <ol className="pe-steps">
            {T.steps.map((x, i) => (
              <li key={x.t}>
                <button type="button" className={i === step ? 'is-on' : i < step ? 'is-past' : ''} onClick={() => pick(tab, i)}>
                  <span className="pe-step-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="pe-step-text"><b>{x.t}</b>{i === step && <small>{x.d}</small>}</span>
                  {i === step && live && <i key={`${tab}-${step}`} className="pe-step-bar" style={{ '--ms': `${STEP_MS}ms` }} />}
                </button>
              </li>
            ))}
          </ol>

          <div className="pe-stage-wrap">
            <div className="pe-window">
              <div className="pe-window-bar"><em>{T.title}</em></div>
              <div className="pe-stage" ref={stageRef} style={{ height: H * fit }} aria-hidden="true">
                <div className="pe-canvas" style={{ width: W, height: H, transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
                  <T.Canvas done={done} />
                  <span className={`pe-cursor ${pressing ? 'is-down' : ''}`} style={{ left: cursor[0], top: cursor[1] }}>
                    <svg width="18" height="20" viewBox="0 0 18 20"><path d="M1.5 1.5 16 9.2l-6.4 1.6-3 6.7z" fill="#111827" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                    <i className={`pe-click ${pressing ? 'is-on' : ''}`} />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PlatformExperience;

/* One feature canvas on its own (used by the home "Built for students" rows).
   Plays that feature's steps on a loop, same screen-recording style, once in view. */
/* ── Solo canvas · Rewards, drawn like the dashboard's Rewards page ──
   Top: streak, level + balance, wallet. Below: the Missions tab.
   Beats: claim sign-in, claim Problem of the Day, hit the weekly target,
   win the 7-day streak bonus (level up), then a referral fills the wallet. */
const RW_ROWS = [
  { kind: 'Daily', t: 'Sign in today', sub: 'Check-in · day 7', c: 1 },
  { kind: 'Daily', t: 'Solve the Problem of the Day', sub: 'Subsets · Medium', c: 1 },
  { kind: 'This week', t: 'Solve 15 questions', sub: 'Mon–Sun', c: 7, of: 15 },
  { kind: 'Streak', t: '7-day learning streak', sub: 'Learn 7 days in a row', c: 7 }
];
const RewardsDashCanvas = ({ done }) => {
  const got = RW_ROWS.map((_, i) => done[i]);
  const bal = 236 + RW_ROWS.reduce((a, r, i) => a + (got[i] ? r.c : 0), 0);
  const lv3 = bal >= 250;
  const pct = lv3 ? ((bal - 250) / 250) * 100 : ((bal - 100) / 150) * 100;
  const streak = got[3] ? 7 : 6;
  const cash = done[4] ? 500 : 250;
  return (
    <>
      <section className="pe-panel pe-rw-streak" style={{ left: 20, top: 20, width: 230, height: 128 }}>
        <span className="pe-rw-big"><b key={streak}>{streak}</b> day streak</span>
        <span className="pe-rw-dots">{Array.from({ length: 7 }, (_, i) => <i key={i} className={i < streak ? 'is-on' : ''}>{i < streak && <Check size={9} strokeWidth={3.5} />}</i>)}</span>
        <small>{got[0] ? 'Checked in today · +1' : 'Check in today for +1'}</small>
        <Flame className="pe-rw-flame" size={86} strokeWidth={1.5} />
      </section>

      <section className="pe-panel pe-rw-level" style={{ left: 262, top: 20, width: 246, height: 128 }}>
        <span className={`pe-rw-badge ${lv3 ? 'is-up' : ''}`} key={lv3 ? 'l3' : 'l2'}><Award size={22} /><b>{lv3 ? 3 : 2}</b></span>
        <span className="pe-rw-lt">
          <small>Level {lv3 ? 3 : 2}{lv3 && got[3] && <em className="pe-rw-up">Level up!</em>}</small>
          <strong><Coins size={17} /> <b key={bal}>{bal}</b></strong>
          <i className="pe-rw-bar"><b style={{ width: `${Math.max(4, Math.min(100, pct))}%` }} /></i>
          <em>{lv3 ? `${500 - bal} coins to Level 4` : `${250 - bal} coins to Level 3`}</em>
        </span>
      </section>

      <section className={`pe-panel pe-rw-wallet ${done[4] ? 'is-on' : ''}`} style={{ left: 520, top: 20, width: 220, height: 128 }}>
        <span className="pe-rw-wico"><Wallet size={20} /></span>
        <span className="pe-rw-lt">
          <small>Wallet</small>
          <strong><b key={cash}>₹{cash}</b></strong>
          <em>Referral cash · any purchase</em>
        </span>
        {done[4] && <span className="pe-pop pe-rw-ref">+₹250 · Riya joined</span>}
      </section>

      <div className="pe-rw-tabs" style={{ left: 20, top: 160, width: 720 }}>
        {['Missions', 'Wallet', 'Levels', 'How to earn', 'Goodies', 'History'].map((t) => (
          <span key={t} className={t === (done[4] ? 'Wallet' : 'Missions') ? 'is-on' : ''}>{t}{t === 'Goodies' && <em>Soon</em>}</span>
        ))}
      </div>

      <section className="pe-panel pe-rw-missions" style={{ left: 20, top: 200, width: 720, height: 240 }}>
        <ul>
          {RW_ROWS.map((r, i) => (
            <li key={r.t} className={got[i] ? 'is-got' : ''}>
              <span className="pe-rw-kind">{r.kind}</span>
              <span className="pe-rw-mt"><b>{r.t}</b><small>{r.sub}</small></span>
              {r.of && <span className="pe-rw-prog"><i><b style={{ width: `${((got[i] ? r.of : r.of - 1) / r.of) * 100}%` }} /></i><small>{got[i] ? r.of : r.of - 1}/{r.of}</small></span>}
              {got[i] ? <em className="pe-rw-done"><Check size={12} /> +{r.c}</em> : <em className="pe-rw-claim">Claim +{r.c}</em>}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
};

/* Canvases only the home feature cards use (not tabs in the tour above) */
const SOLO = [
  {
    id: 'kobi-journey', Canvas: KobiJourneyCanvas, title: 'Kobi · your companion',
    steps: [
      { t: 'In every lecture', d: 'Kobi quizzes you or explains it again.', cam: [400, 74, 1.06], cur: [560, 68] },
      { t: 'Beside you in practice', d: 'A hint when you are stuck, never the answer.', cam: [400, 182, 1.06], cur: [560, 176] },
      { t: 'After every test', d: 'Kobi shows where you lost marks.', cam: [400, 290, 1.06], cur: [560, 284] },
      { t: 'After every mock round', d: 'Feedback on every answer, with what to fix.', cam: [400, 386, 1.06], cur: [560, 392] },
      { t: 'Not a chatbot. A companion.', d: 'With you at every step of the plan.', cam: [380, 230, 1], cur: [170, 200] }
    ]
  },
  {
    id: 'rewards-dash', Canvas: RewardsDashCanvas, title: 'Rewards',
    steps: [
      { t: 'Check in every day', d: 'Sign in and claim +1 coin.', cam: [380, 250, 1.1], cur: [684, 234] },
      { t: 'Solve the Problem of the Day', d: 'One problem a day, +1 coin.', cam: [380, 280, 1.1], cur: [684, 286] },
      { t: 'Hit your weekly target', d: '15, 25 or 50 questions a week pays +7, +14 or +28.', cam: [380, 320, 1.15], cur: [684, 338] },
      { t: 'Keep the streak, level up', d: '7 days in a row pays +7. Coins move you up a level.', cam: [380, 230, 1.02], cur: [684, 390] },
      { t: 'Refer a friend, earn cash', d: '₹250 wallet cash when a friend joins with your code.', cam: [560, 110, 1.35], cur: [640, 84] }
    ]
  }
];
export const PlatformCanvas = ({ id }) => {
  const T = [...TABS, ...SOLO].find((x) => x.id === id) || TABS[0];
  const [step, setStep] = useState(0);
  const [clicked, setClicked] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [cursor, setCursor] = useState([380, 520]);
  const [pressing, setPressing] = useState(false);
  const [live, setLive] = useState(false);
  const [fit, setFit] = useState(1);
  const stageRef = useRef(null);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setFit(e.contentRect.width / W));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // play only while on screen
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setLive(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!live) return undefined;
    const s = T.steps[step];
    const still = reducedMotion();
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    at(0, () => { setClicked(false); setZoomed(false); setCursor(s.cur); });
    at(still ? 0 : 750, () => setZoomed(true));
    at(still ? 0 : 1650, () => setPressing(true));
    at(still ? 10 : 1820, () => { setPressing(false); setClicked(true); });
    at(STEP_MS, () => setStep((n) => (n + 1) % T.steps.length));
    return () => timers.forEach(clearTimeout);
  }, [live, step, T]);

  const s = T.steps[step];
  const done = T.steps.map((_, i) => i < step || (i === step && clicked));
  const z = zoomed && !reducedMotion() ? s.cam[2] : 1;
  const k = fit * z;
  const clamp = (v, lo) => Math.min(0, Math.max(lo, v));
  const tx = clamp((W * fit) / 2 - s.cam[0] * k, W * fit - W * k);
  const ty = clamp((H * fit) / 2 - s.cam[1] * k, H * fit - H * k);

  return (
    <div className="pe-window pe-window-solo">
      <div className="pe-window-bar"><em>{T.title}</em><span className="pe-solo-step">{s.t}</span></div>
      <div className="pe-stage" ref={stageRef} style={{ height: H * fit }} aria-hidden="true">
        <div className="pe-canvas" style={{ width: W, height: H, transform: `translate(${tx}px, ${ty}px) scale(${k})` }}>
          <T.Canvas done={done} />
          <span className={`pe-cursor ${pressing ? 'is-down' : ''}`} style={{ left: cursor[0], top: cursor[1] }}>
            <svg width="18" height="20" viewBox="0 0 18 20"><path d="M1.5 1.5 16 9.2l-6.4 1.6-3 6.7z" fill="#111827" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
            <i className={`pe-click ${pressing ? 'is-on' : ''}`} />
          </span>
        </div>
      </div>
    </div>
  );
};
