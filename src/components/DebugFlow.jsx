import { useEffect, useRef } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronsDownUp, Cloud, Code2, Eye, FileText, ListChecks, Loader2, Lock, Play, RotateCcw, Send, Terminal, X } from 'lucide-react';
import { useLoopClock } from './useLoopClock';
import AiOrb from './AiOrb';
import './PracticeFlow.css';
import './DebugFlow.css';

/* ══════════════════════════════════════════════════════════════
   Home: Development practice, the Debugging tab. A motion mock-up of the
   real debugging workspace: read the ticket, reproduce the bug in Preview,
   run the tests (one fails), ask Kobi, open the file, fix the line, re-run,
   check Preview again, submit. One clock drives it, like PracticeFlow.
   ══════════════════════════════════════════════════════════════ */

/* timeline (ms) */
const T = {
  preview: 3400, filter: 4800, run: 7500, fail: 8500, ask: 10700, reply: 11500, code: 15000, file: 16100,
  erase: 17500, type: 18000, fixed: 19400, rerun: 20300, pass: 21300, check: 23000, submit: 24800, done: 25600, end: 29000
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));

const SUMMARY = 'Users are experiencing an issue while filtering tasks based on their completion status in TaskFlow.';
const BODY = [
  'TaskFlow helps users organize their daily activities and track the progress of their tasks.',
  'However, when a user selects a task status filter, the displayed task list does not correctly reflect the selected status.',
  'Your task is to investigate and resolve this issue so that each filter displays the appropriate tasks.'
];
const READ_ITEMS = BODY.length + 1;

const FILES = [
  { name: 'backend', depth: 0, dir: true },
  { name: 'seed', depth: 1, dir: true },
  { name: 'seed.js', depth: 2, locked: true },
  { name: 'src', depth: 1, dir: true },
  { name: 'controllers', depth: 2, dir: true },
  { name: 'authController.js', depth: 3 },
  { name: 'tasksController.js', depth: 3 },
  { name: 'usersController.js', depth: 3 },
  { name: 'lib', depth: 2, dir: true },
  { name: 'dates.js', depth: 3 },
  { name: 'jwt.js', depth: 3 },
  { name: 'app.js', depth: 2 }
];

const APP_JS = `import express from 'express';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { apiRouter } from './routes/index.js';

/** The HTTP app. Kept separate from index.js. */
export function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.use('/api', apiRouter(db));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}`;

// The bug: any non-empty string is truthy, so "pending" also becomes true
const BUG = 'Boolean(status)';
const FIX = "status === 'completed'";
const BUG_LINE = 6; // 0-based
const tasksJs = (expr) => `/** GET /api/tasks?status=completed|pending */
export const listTasks = (db) => async (req, res) => {
  const { status } = req.query;
  const query = { owner: req.user.id };

  if (status) {
    query.completed = ${expr};
  }

  const tasks = await db.tasks.find(query);
  res.json({ tasks });
};`;

const TESTS = ['All shows every task', 'Completed shows only completed tasks', 'Pending shows only pending tasks'];
const TASKS = [
  { name: 'Write unit tests', done: false },
  { name: 'Set up the database', done: true },
  { name: 'Review pull request', done: false },
  { name: 'Design login page', done: true }
];

const ASK = 'Pending shows completed tasks. Where do I look?';
const REPLY = "Look at how the task query uses status. What does Boolean('pending') return?";

/* the pointer: when it sets off for a target, and when it clicks */
const MOVES = [
  { at: T.preview - 700, to: 'tab-preview', click: T.preview },
  { at: T.filter - 750, to: 'pending', click: T.filter },
  { at: T.run - 800, to: 'run', click: T.run },
  { at: T.ask - 800, to: 'ask', click: T.ask },
  { at: T.code - 700, to: 'tab-code', click: T.code },
  { at: T.file - 750, to: 'file', click: T.file },
  { at: T.erase - 800, to: 'bug', click: T.erase - 100 },
  { at: T.rerun - 750, to: 'run', click: T.rerun },
  { at: T.check - 750, to: 'tab-preview', click: T.check },
  { at: T.submit - 800, to: 'submit', click: T.submit }
];

/* tiny JavaScript highlighter, coloured like the workspace's editor */
const TOKENS = /(\/\*\*.*?\*\/)|('[^']*'?)|(\b(?:import|from|export|const|function|return|if|async|await)\b)/g;
const Highlight = ({ text }) => {
  const out = [];
  let last = 0;
  text.replace(TOKENS, (m, comment, str, kw, idx) => {
    if (idx > last) out.push(text.slice(last, idx));
    out.push(<span key={idx} className={comment ? 'df-com' : str ? 'df-str' : 'df-kw'}>{m}</span>);
    last = idx + m.length;
    return m;
  });
  if (last < text.length) out.push(text.slice(last));
  return out;
};

const TABS = [
  { id: 'code', label: 'Code', Icon: Code2 },
  { id: 'preview', label: 'Preview', Icon: Eye },
  { id: 'tests', label: 'Tests', Icon: ListChecks },
  { id: 'output', label: 'Output', Icon: Terminal }
];

const DebugFlow = () => {
  const ref = useRef(null);
  const cursorRef = useRef(null);
  const clock = useLoopClock(T.end, ref);
  const between = (a, b) => clock >= a && clock < b;

  const tab = clock < T.preview ? 'code' : clock < T.run ? 'preview' : clock < T.code ? 'tests' : clock < T.rerun ? 'code' : clock < T.check ? 'tests' : 'preview';
  const readLine = clock < T.preview - 600 ? Math.min(READ_ITEMS - 1, Math.floor((clock / (T.preview - 600)) * READ_ITEMS)) : -1;

  // tests
  const running = between(T.run, T.fail) || between(T.rerun, T.pass);
  const passed = clock >= T.pass;
  const submitting = between(T.submit, T.done);
  const accepted = clock >= T.done;

  // Kobi stays open while the line is fixed, so the hint can be read next to it
  const aiOpen = between(T.ask, T.rerun);
  const reply = REPLY.slice(0, Math.round(clamp01((clock - T.reply) / (T.code - T.reply - 900)) * REPLY.length));
  const focus = clock < T.preview ? 'problem' : between(T.ask, T.code) ? 'ai' : 'work';

  // editor: app.js first, then the controller; the bug is erased and the fix typed
  const inTasks = clock >= T.file;
  let expr = BUG;
  if (clock >= T.type) expr = FIX.slice(0, Math.round(clamp01((clock - T.type) / (T.fixed - T.type)) * FIX.length));
  else if (clock >= T.erase) expr = BUG.slice(0, Math.round((1 - clamp01((clock - T.erase) / (T.type - T.erase))) * BUG.length));
  const editing = between(T.erase, T.fixed);
  const lines = (inTasks ? tasksJs(expr) : APP_JS).split('\n');

  // preview: before the fix, Pending lists the completed tasks
  const pending = clock >= T.filter;
  const wrong = pending && clock < T.check;
  const shown = pending ? TASKS.filter((t) => t.done === wrong) : TASKS;

  // pointer: follow the current target (layout offsets, so the card's zoom does not matter)
  const move = MOVES.filter((m) => clock >= m.at).pop();
  const target = move && clock < move.click + 700 ? move.to : null;
  const clicking = move ? between(move.click, move.click + 250) : false;
  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !ref.current) return;
    const el = target && ref.current.querySelector(`[data-df="${target}"]`);
    if (!el || !el.offsetParent) { cursor.style.opacity = 0; return; }
    let x = el.offsetWidth / 2;
    let y = el.offsetHeight / 2;
    for (let n = el; n && n !== ref.current; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    cursor.style.opacity = 1;
    cursor.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }, [target, clock]);

  return (
    <div className="pf pf-solo">
      <div ref={ref} className={`pf-window df-window ${aiOpen ? 'is-ai' : ''}`} data-focus={focus} aria-hidden="true">
        {/* ticket */}
        <div className="df-pane df-problem">
          <div className="pf-tabs df-ptabs"><ArrowLeft size={14} /><span className="is-on">Problem</span><span>Submissions <em>{accepted ? 1 : 0}</em></span></div>
          <div className="df-ticket">
            <b className="df-title">Task Status Filter Not Working</b>
            <span className="pf-easy">Easy</span>
            <p className="df-meta"><b>Ticket:</b> TF-101 · Priority: Low</p>
            <p className={`pf-line ${readLine === 0 ? 'is-read' : ''}`}><b>Summary:</b> {SUMMARY}</p>
            {BODY.map((t, i) => <p key={t} className={`pf-line ${readLine === i + 1 ? 'is-read' : ''}`}>{t}</p>)}
          </div>
        </div>

        {/* workspace */}
        <div className="df-pane df-work">
          <div className="df-bar">
            <div className="df-tabs">
              {TABS.map(({ id, label, Icon }) => (
                <span key={id} data-df={`tab-${id}`} className={tab === id ? 'is-on' : ''}><Icon size={13} /> {label}</span>
              ))}
            </div>
            <div className="df-actions">
              <span className="df-btn" data-df="ask"><AiOrb size={16} still /> Ask Kobi</span>
              <span className={`df-btn ${running ? 'is-press' : ''}`} data-df="run">{running ? <Loader2 size={12} className="pf-spin" /> : <Play size={12} />} Run Tests</span>
              <span className={`df-btn is-submit ${submitting ? 'is-press' : ''}`} data-df="submit">{submitting ? <Loader2 size={12} className="pf-spin" /> : <Send size={12} />} Submit</span>
              <span className="df-btn is-icon"><RotateCcw size={12} /></span>
            </div>
          </div>

          <div className="df-stage">
            {tab === 'code' && (
              <div className="df-view df-code-view">
                <div className="df-files">
                  <div className="df-files-head">FILES <ChevronsDownUp size={13} /></div>
                  {FILES.map((f) => {
                    const isTasks = f.name === 'tasksController.js';
                    const open = f.name === (inTasks ? 'tasksController.js' : 'app.js');
                    return (
                      <span key={f.name} data-df={isTasks ? 'file' : undefined} className={open ? 'is-open' : ''} style={{ paddingLeft: 10 + f.depth * 10 }}>
                        {f.dir ? <ChevronDown size={12} /> : <FileText size={12} />}<i>{f.name}</i>{f.locked && <Lock size={11} />}
                      </span>
                    );
                  })}
                </div>
                <div className="pf-code df-code">
                  {lines.map((l, i) => {
                    const hit = inTasks && i === BUG_LINE;
                    return (
                      <div key={i} className={`pf-code-line ${hit && clock >= T.file + 500 && clock < T.fixed ? 'is-bug' : ''} ${hit && clock >= T.fixed ? 'is-fixed' : ''}`}>
                        <span className="pf-gutter">{i + 1}</span>
                        <span className="pf-src" data-df={hit ? 'bug' : undefined}>
                          {hit && editing ? <><Highlight text={l.slice(0, -1)} /><i className="pf-caret" />;</> : <Highlight text={l} />}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'preview' && (
              <div className="df-view df-preview">
                <div className="df-app">
                  <div className="df-app-head"><b>TaskFlow</b><small>My tasks</small></div>
                  <div className="df-filters">
                    <span className={!pending ? 'is-on' : ''}>All</span>
                    <span>Completed</span>
                    <span data-df="pending" className={pending ? 'is-on' : ''}>Pending</span>
                  </div>
                  <ul key={pending ? (wrong ? 'wrong' : 'right') : 'all'}>
                    {shown.map((t) => (
                      <li key={t.name} className={`${t.done ? 'is-done' : ''} ${wrong ? 'is-wrong' : ''}`}>
                        <i>{t.done && <Check size={10} strokeWidth={3} />}</i>{t.name}<small>{t.done ? 'Completed' : 'Pending'}</small>
                      </li>
                    ))}
                  </ul>
                  {pending && <p key={wrong ? 'bad' : 'good'} className={`df-note ${wrong ? 'is-fail' : 'is-pass'}`}>{wrong ? 'Pending is showing completed tasks' : 'Pending shows pending tasks'}</p>}
                </div>
              </div>
            )}

            {tab === 'tests' && (
              <div className="df-view df-tests">
                <div className="df-tests-head">
                  <b>Test results</b>
                  <em className={running ? '' : passed ? 'is-pass' : 'is-fail'}>{running ? 'Running…' : passed ? '3 of 3 passed' : '2 of 3 passed'}</em>
                </div>
                {TESTS.map((t, i) => {
                  const bad = i === 2 && !passed;
                  return (
                    <div key={t} className={`df-test ${running ? '' : bad ? 'is-fail' : 'is-pass'}`}>
                      {running ? <Loader2 size={13} className="pf-spin" /> : bad ? <X size={13} strokeWidth={3} /> : <Check size={13} strokeWidth={3} />}{t}
                    </div>
                  );
                })}
                {!running && !passed && (
                  <div className="df-diff">
                    <code>GET /api/tasks?status=pending</code>
                    <span><small>Expected</small><b className="is-pass">completed: false</b></span>
                    <span><small>Received</small><b className="is-fail">completed: true</b></span>
                  </div>
                )}
              </div>
            )}

            {accepted && (
              <div className="pf-accepted df-accepted">
                <span className="pf-accepted-icon"><Check size={18} strokeWidth={3} /></span>
                <div><b>Bug fixed</b><small>TF-101 resolved · 3/3 tests passed</small></div>
              </div>
            )}
          </div>

          <div className="df-status">
            <span><i /> Connected</span>
            <span><Cloud size={12} /> {editing ? 'Saving…' : 'All changes saved'}</span>
            <code>{inTasks ? 'backend/src/controllers/tasksController.js' : 'backend/src/app.js'}</code>
          </div>
        </div>

        {/* Kobi */}
        <div className="df-pane pf-ai df-ai">
          <div className="pf-ai-head"><AiOrb size={20} /> <b>Kobi</b><small>Hints, not answers</small></div>
          <div className="pf-ai-chat">
            {clock >= T.ask + 300 && <p className="pf-msg is-me">{ASK}</p>}
            {between(T.ask + 500, T.reply) && <p className="pf-msg is-bot pf-typing"><i /><i /><i /></p>}
            {reply && <p className="pf-msg is-bot">{reply}{reply.length < REPLY.length && <i className="pf-caret" />}</p>}
          </div>
          <div className="pf-ai-input"><span>Ask about this problem…</span><Send size={14} /></div>
        </div>

        <span ref={cursorRef} className={`df-cursor ${clicking ? 'is-click' : ''}`}>
          <svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5v14.2l3.9-3.4 2.5 5.7 2.7-1.2-2.5-5.5 5.2-.4z" /></svg>
        </span>
      </div>
    </div>
  );
};

export default DebugFlow;
