import { useEffect, useRef } from 'react';
import { Check, ChevronDown, Loader2, Play, Send, X } from 'lucide-react';
import { useLoopClock } from './useLoopClock';
import AiOrb from './AiOrb';
import SystemDesignFlow from './SystemDesignFlow';
import './PracticeFlow.css';

/* ══════════════════════════════════════════════════════════════
   Home: "Practice beyond lectures". A motion mock-up of the practice
   workspace (same light look as /dashboard practice): read the problem,
   write code, run the tests (one fails), ask Freddy A.I., fix, re-run,
   submit. Everything comes from one clock. Pauses off screen; still for reduced motion.
   ══════════════════════════════════════════════════════════════ */

// The bug: j starts at i, so an element pairs with itself (3 + 3 = 6)
const CODE = `vector<int> twoSum(vector<int>& nums, int target) {
    for (int i = 0; i < nums.size(); i++)
        for (int j = i; j < nums.size(); j++)
            if (nums[i] + nums[j] == target)
                return {i, j};
    return {};
}`;
const BUG_LINE = 2; // 0-based
const FIXED_LINE = '        for (int j = i + 1; j < nums.size(); j++)';

const CASES = [
  { input: 'nums = [2, 7, 11, 15], target = 9', expected: '[0, 1]', got: '[0, 1]' },
  { input: 'nums = [3, 2, 4], target = 6', expected: '[1, 2]', got: '[0, 0]' },
  { input: 'nums = [3, 3], target = 6', expected: '[0, 1]', got: '[0, 0]' }
];

/* what gets read, top to bottom; the pane scrolls to follow */
const STATEMENT = [
  'Return the indices of the two numbers in nums that add up to target.',
  'Exactly one valid pair exists.',
  'You may not use the same element twice.'
];
const EXAMPLES = [
  { title: 'Example 1', input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', why: 'nums[0] + nums[1] = 2 + 7 = 9' },
  { title: 'Example 2', input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', why: 'nums[1] + nums[2] = 2 + 4 = 6' }
];
const CONSTRAINTS = ['2 ≤ nums.length ≤ 10⁴', '-10⁹ ≤ nums[i] ≤ 10⁹', 'Only one valid answer exists'];
const READ_ITEMS = STATEMENT.length + EXAMPLES.length + 2; // + constraints + follow-up

const ASK = 'Case 2 fails. Why am I getting [0, 0]?';
const REPLY = "You're pairing an element with itself: 3 + 3 = 6. Where should j start so it never equals i?";

/* timeline (ms) */
const T = {
  read: 0, write: 6000, run: 10800, fail: 11600, ask: 13800, reply: 14600, fix: 17800, rerun: 18800, pass: 19500, submit: 21500, done: 22300, end: 25700
};
// read → write → run → ask Freddy A.I. → fix & re-run → submit
const STEP_STARTS = [T.read, T.write, T.run, T.ask, T.fix, T.submit];
const stepAt = (c) => STEP_STARTS.reduce((s, at, i) => (c >= at ? i : s), 0);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

/* tiny C++ highlighter for the typed text */
const TOKENS = /(\b(?:for|if|return|int|vector)\b)|(\b\d+\b)|([{}()[\];<>=+&,.])/g;
const Highlight = ({ text }) => {
  const out = [];
  let last = 0;
  text.replace(TOKENS, (m, kw, num, punct, idx) => {
    if (idx > last) out.push(text.slice(last, idx));
    out.push(<span key={idx} className={kw ? 'pf-kw' : num ? 'pf-num' : 'pf-p'}>{m}</span>);
    last = idx + m.length;
    return m;
  });
  if (last < text.length) out.push(text.slice(last));
  return out;
};

/* part: 'all' (heading + coding + system design), 'coding' (the coding window only) or 'design' (system design only) */
const PracticeFlow = ({ part = 'all' }) => {
  const ref = useRef(null); // the coding window: it plays while on screen
  const clock = useLoopClock(T.end, ref);

  const step = stepAt(clock);

  // editor text: typed, then the bug line swapped for the fix
  const typed = CODE.slice(0, Math.round(clamp01((clock - T.write) / (T.run - T.write - 400)) * CODE.length));
  const fixedNow = clock >= T.fix + 500;
  const lines = (clock >= T.run ? CODE : typed).split('\n');
  if (fixedNow) lines[BUG_LINE] = FIXED_LINE;
  const typingCode = clock >= T.write && clock < T.run - 400;

  // console
  const running = (clock >= T.run && clock < T.fail) || (clock >= T.rerun && clock < T.pass);
  const failed = clock >= T.fail && clock < T.rerun;
  const passed = clock >= T.pass;
  const showResult = failed || passed;
  const submitting = clock >= T.submit && clock < T.done;
  const accepted = clock >= T.done;

  // Freddy A.I.
  const aiOpen = clock >= T.ask && clock < T.submit;
  const asked = clock >= T.ask + 300;
  const reply = REPLY.slice(0, Math.round(clamp01((clock - T.reply) / (T.fix - T.reply - 400)) * REPLY.length));

  // reading highlight
  const readLine = clock < T.write ? Math.min(READ_ITEMS - 1, Math.floor((clock / (T.write - 400)) * READ_ITEMS)) : -1;

  // scroll the problem to the part being read (DOM only, no re-render); back to the top afterwards
  const viewRef = useRef(null);
  const paperRef = useRef(null);
  const thumbRef = useRef(null);
  useEffect(() => {
    const view = viewRef.current;
    const paper = paperRef.current;
    if (!view || !paper) return;
    const max = Math.max(0, paper.scrollHeight - view.clientHeight);
    const item = readLine >= 0 ? paper.querySelector(`[data-read="${readLine}"]`) : null;
    const y = item ? Math.min(max, Math.max(0, item.offsetTop - view.clientHeight * 0.3)) : 0;
    paper.style.transform = `translateY(${-y}px)`;
    if (thumbRef.current) {
      const ratio = view.clientHeight / paper.scrollHeight;
      thumbRef.current.style.height = `${Math.min(100, ratio * 100)}%`;
      thumbRef.current.style.transform = `translateY(${max ? (y / max) * ((1 - ratio) / ratio) * 100 : 0}%)`;
      thumbRef.current.parentElement.style.opacity = readLine >= 0 && max ? 1 : 0;
    }
  }, [readLine]);

  if (part === 'design') return <div className="pf pf-solo"><SystemDesignFlow /></div>;
  const solo = part === 'coding';

  const coding = (
        <div ref={ref} className={`pf-window ${aiOpen ? 'is-ai' : ''}`} data-focus={step === 0 ? 'problem' : step === 3 ? 'ai' : 'editor'} aria-hidden="true">
          {/* toolbar */}
          <div className="pf-bar">
            <span className="pf-crumbs">Practice <i>/</i> DSA <i>/</i> <b>Two Sum</b></span>
            <span className="pf-lang">C++ <ChevronDown size={13} /></span>
            <span className={`pf-btn ${running ? 'is-press' : ''}`}>{running ? <Loader2 size={13} className="pf-spin" /> : <Play size={13} />} Run Code</span>
            <span className={`pf-btn is-submit ${submitting ? 'is-press' : ''}`}>{submitting ? <Loader2 size={13} className="pf-spin" /> : null} Submit</span>
          </div>

          <div className="pf-body">
            {/* problem */}
            <div className={`pf-problem ${step === 0 ? 'is-focus' : ''}`}>
              <div className="pf-tabs"><span className="is-on">Problem</span><span>Submissions</span></div>
              <div className="pf-problem-view" ref={viewRef}>
                <div className="pf-problem-in" ref={paperRef}>
                  <div className="pf-title"><b>Two Sum</b><span className="pf-easy">Easy</span></div>
                  <div className="pf-tags"><span>Amazon</span><span>Google</span></div>
                  {STATEMENT.map((t, i) => (
                    <p key={t} data-read={i} className={`pf-line ${readLine === i ? 'is-read' : ''} ${i === 2 && clock >= T.reply && clock < T.submit ? 'is-key' : ''}`}>{t}</p>
                  ))}
                  {EXAMPLES.map((ex, i) => (
                    <div key={ex.title} data-read={STATEMENT.length + i} className={`pf-example ${readLine === STATEMENT.length + i ? 'is-read' : ''}`}>
                      <b>{ex.title}</b>
                      <code>Input: {ex.input}</code>
                      <code>Output: {ex.output}</code>
                      <small>{ex.why}</small>
                    </div>
                  ))}
                  <div data-read={READ_ITEMS - 2} className={`pf-block ${readLine === READ_ITEMS - 2 ? 'is-read' : ''}`}>
                    <b>Constraints</b>
                    <ul>{CONSTRAINTS.map((c) => <li key={c}>{c}</li>)}</ul>
                  </div>
                  <div data-read={READ_ITEMS - 1} className={`pf-block ${readLine === READ_ITEMS - 1 ? 'is-read' : ''}`}>
                    <b>Follow-up</b>
                    <p>Can you do it in less than O(n²) time?</p>
                  </div>
                </div>
                <span className="pf-scrollbar" aria-hidden="true"><i ref={thumbRef} /></span>
              </div>
            </div>

            {/* editor + console */}
            <div className={`pf-editor ${step > 0 && step !== 3 ? 'is-focus' : ''}`}>
              <div className="pf-code">
                {lines.map((l, i) => (
                  <div key={i} className={`pf-code-line ${fixedNow && i === BUG_LINE ? 'is-fixed' : ''} ${failed && i === BUG_LINE && clock >= T.reply ? 'is-bug' : ''}`}>
                    <span className="pf-gutter">{i + 1}</span>
                    <span className="pf-src"><Highlight text={l} />{typingCode && i === lines.length - 1 && <i className="pf-caret" />}</span>
                  </div>
                ))}
              </div>

              <div className="pf-console">
                <div className="pf-console-head">
                  <span className={!showResult ? 'is-on' : ''}>Test Cases</span>
                  <span className={showResult ? 'is-on' : ''}>Result</span>
                  {showResult && <em className={passed ? 'is-pass' : 'is-fail'}>{passed ? 'All cases passed' : '1 of 3 passed'}</em>}
                </div>
                <div className="pf-cases">
                  {CASES.map((c, i) => {
                    const ok = passed || (failed && i === 0);
                    const bad = failed && i > 0;
                    return (
                      <span key={c.input} className={`pf-case ${showResult ? (ok ? 'is-pass' : bad ? 'is-fail' : '') : ''}`}>
                        {showResult && (ok ? <Check size={11} strokeWidth={3} /> : bad ? <X size={11} strokeWidth={3} /> : null)}
                        Case {i + 1}
                      </span>
                    );
                  })}
                </div>
                {failed ? (
                  <div className="pf-diff">
                    <code>{CASES[1].input}</code>
                    <span><small>Expected</small><b className="is-pass">{CASES[1].expected}</b></span>
                    <span><small>Your output</small><b className="is-fail">{CASES[1].got}</b></span>
                  </div>
                ) : (
                  <div className="pf-diff"><code>{passed ? `${CASES[1].input}  →  ${CASES[1].expected}` : CASES[0].input}</code></div>
                )}
              </div>

              {/* Freddy A.I. launcher, like the real workspace */}
              {!aiOpen && !accepted && <span className="pf-ask"><AiOrb size={15} still /> Ask Freddy A.I.</span>}

              {/* accepted */}
              {accepted && (
                <div className="pf-accepted">
                  <span className="pf-accepted-icon"><Check size={18} strokeWidth={3} /></span>
                  <div><b>Accepted</b><small>3/3 tests · hidden tests passed · 12/15 this week</small></div>
                </div>
              )}
            </div>

            {/* Freddy A.I. */}
            <div className="pf-ai">
              <div className="pf-ai-head"><AiOrb size={20} /> <b>Freddy A.I.</b><small>Hints, not answers</small></div>
              <div className="pf-ai-chat">
                {asked && <p className="pf-msg is-me">{ASK}</p>}
                {asked && clock < T.reply && <p className="pf-msg is-bot pf-typing"><i /><i /><i /></p>}
                {reply && <p className="pf-msg is-bot">{reply}{reply.length < REPLY.length && <i className="pf-caret" />}</p>}
              </div>
              <div className="pf-ai-input"><span>Ask about this problem…</span><Send size={14} /></div>
            </div>
          </div>
        </div>
  );

  if (solo) return <div className="pf pf-solo">{coding}</div>;

  return (
    <section className="hs-section pf" id="practice-flow">
      <div className="container">
        <header className="hs-head">
          <h2 className="hs-title">Practice <span className="hs-accent">beyond lectures</span></h2>
        </header>

        <h3 className="pf-label">Coding Practice</h3>
        {coding}

        {/* system design practice: canvas + load test */}
        <h3 className="pf-label is-next">System Design Practice</h3>
        <SystemDesignFlow />
      </div>
    </section>
  );
};

export default PracticeFlow;
