import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Blocks, Bug, Check, CircleCheck, CirclePlay, Code, Code2, Compass, Flame, Lock, MousePointer2, Network, Sparkles, X } from 'lucide-react';
import { START_PATH, startPlan } from '../data/startPlan';
import { useCheckout } from '../checkout/checkoutContext';
import { LevelBadge } from './DashboardModuleView';
import { FeatureTask, SystemDesignTask } from './DashboardOfferBanner';
import StartGuide from './StartGuide';
import './DashboardStart.css';

/* ══════════════════════════════════════════════════════════════
   Where to start (paid plans): the Overview banner and its page,
   /dashboard/start. The plan itself is in data/startPlan.js.
   ══════════════════════════════════════════════════════════════ */

const ICONS = { programming: Code2, dsa: Blocks, streak: Flame, development: Code, design: Network };
const isDone = (s) => s.total > 0 && s.done === s.total;

/* ── Overview ── */
export const StartBanner = ({ ctx, onHide }) => {
  const plan = useMemo(() => startPlan(ctx), [ctx]);
  if (!plan.current) return null; // all done
  const begun = plan.done > 0;
  return (
    <section className="dxs-banner" aria-labelledby="dxs-banner-title">
      <div className="dxs-banner-in">
        <div className="dxs-banner-text">
          <h2 id="dxs-banner-title">{begun ? 'Start from here' : 'Confused where to start?'}</h2>
          {!begun && <p>Follow this, one step at a time.</p>}
        </div>
        <ol className="dxs-path">
          {plan.steps.map((s) => {
            const Icon = ICONS[s.id];
            return (
              <li key={s.id} className={isDone(s) ? 'is-done' : s === plan.current ? 'is-now' : ''}>
                <span>{isDone(s) ? <Check size={19} /> : <Icon size={19} />}</span>{s.short}
              </li>
            );
          })}
        </ol>
        <Link to={START_PATH} className="dxs-go">
          {begun ? 'Continue' : 'Follow this'} <ArrowRight size={16} />
          <span className="dxs-tap" aria-hidden="true"><MousePointer2 size={24} /></span>
        </Link>
        <button type="button" className="dxs-hide" onClick={onHide} aria-label="Hide this banner" title="Hide. It stays as a link at the top of Overview."><X size={16} /></button>
      </div>
    </section>
  );
};

/* Stays in the Overview header once the banner is hidden */
export const StartLink = () => <Link to={START_PATH} className="dxs-link"><Compass size={15} /> Where to start</Link>;

/* ── The page ── */
const Solve = ({ item }) => (
  <Link to={item.to} className="dxs-row">
    {item.done ? <CircleCheck size={18} className="dxs-tick" aria-label="Solved" /> : <i aria-hidden="true" />}
    <strong>{item.title}</strong>
    <LevelBadge level={item.level} />
    <span className="dxs-row-go">{item.done ? 'Solve again' : 'Solve'} <ArrowRight size={14} /></span>
  </Link>
);

/* A tile per day; the picked day's questions show underneath */
const Days = ({ step, wide }) => {
  const now = step.days.findIndex((d) => d.items.some((i) => !i.done));
  const [picked, setPicked] = useState(now === -1 ? 0 : now);
  const day = step.days[picked];
  return (
    <>
      <div className={`dxs-days ${wide ? 'is-wide' : ''}`} role="group" aria-label="Days">
        {step.days.map((d, i) => {
          const done = d.items.every((x) => x.done);
          return (
            <button key={i} type="button" className={`${done ? 'is-done' : ''} ${i === now ? 'is-now' : ''}`} aria-pressed={i === picked} onClick={() => setPicked(i)}
              aria-label={`Day ${i + 1}: ${d.topic}${done ? ', done' : ''}`}>
              {wide && <small>Day {i + 1}</small>}
              <span>{wide ? d.topic : i + 1}</span>
              {done && <Check size={13} />}
            </button>
          );
        })}
      </div>
      <div className="dxs-today" key={picked}>
        <p>Day {picked + 1} · {day.topic}</p>
        {day.items.map((i) => <Solve key={i.id} item={i} />)}
      </div>
    </>
  );
};

const Streak = ({ step }) => (
  <div className="dxs-streak">
    <p className="dxs-count"><Flame size={26} /><strong>{step.count}</strong> {step.count === 1 ? 'day' : 'days'} in a row</p>
    <ol className="dxs-week">
      {step.week.map((d) => <li key={d.key} className={`${d.on ? 'is-on' : ''} ${d.today ? 'is-today' : ''}`}><span>{d.on && <Check size={14} />}</span>{d.today ? 'Today' : d.day}<em className="dx-sr">{d.on ? ' solved' : ' nothing solved'}</em></li>)}
    </ol>
    {step.potd && <div className="dxs-today"><p>Problem of the Day</p><Solve item={step.potd} /></div>}
  </div>
);

const TASK_ICONS = { lecture: CirclePlay, debugging: Bug, vibe: Sparkles, sd: Network };
const Kickstart = ({ ctx, step, visual, name }) => {
  const { openCheckout } = useCheckout();
  return (
    <div className="dxs-kick">
      <div className="dxs-kick-art">{visual}</div>
      {step.locked ? (
        <div className="dxs-locked">
          <p><Lock size={15} /> {name} is part of Plus.</p>
          <button type="button" className="dx-btn dxs-btn" onClick={() => openCheckout('plus', { upgradeFrom: ctx.planId })}>Upgrade to Plus</button>
        </div>
      ) : (
        <div>
          <ol className="dxs-tasks">
            {step.items.map((t) => {
              const Icon = TASK_ICONS[t.kind];
              return (
                <li key={t.id}>
                  <Link to={t.to} className={`${t.done ? 'is-done' : ''} ${t === step.next ? 'is-next' : ''}`}>
                    <span>{t.done ? <Check size={16} /> : <Icon size={16} />}</span>
                    <strong>{t.title}<small>{t.label}{t.done && ' · Done'}</small></strong>
                    <ArrowRight size={15} />
                  </Link>
                </li>
              );
            })}
          </ol>
          <Link to={step.moreTo} className="dxs-more">See all of {name} <ArrowRight size={14} /></Link>
        </div>
      )}
    </div>
  );
};

const ALL_KEY = 'cs_start_show_all'; // the "Show all steps" switch
const GUIDE_KEY = 'cs_start_guide_seen'; // set once Kobi's tour has been finished or skipped

const DashboardStart = ({ ctx }) => {
  // Kobi's tour opens by itself the first time; the "Guide me" switch runs it again
  const [guiding, setGuiding] = useState(() => { try { return !localStorage.getItem(GUIDE_KEY); } catch { return false; } });
  const [folded, setFolded] = useState(false); // the tour shows every step, then folds the later ones away
  const [showAll, setShowAll] = useState(() => { try { return localStorage.getItem(ALL_KEY) === '1'; } catch { return false; } });
  const toggleAll = () => { setShowAll(!showAll); try { localStorage.setItem(ALL_KEY, showAll ? '0' : '1'); } catch { /* storage blocked */ } };
  const endGuide = () => { setGuiding(false); setFolded(false); try { localStorage.setItem(GUIDE_KEY, '1'); } catch { /* storage blocked */ } };
  const plan = useMemo(() => startPlan(ctx), [ctx]);
  const [programming, dsa, streak, development, design] = plan.steps;
  const everything = showAll || (guiding && !folded);
  const upNext = plan.steps.find((s) => !s.open); // the only closed step whose name can be read
  const parts = [
    { step: programming, title: 'First 10 days of Programming', text: 'Two short questions a day, in any language you like.', body: <Days step={programming} wide /> },
    { step: dsa, title: 'Then 30 DSA questions in 30 days', text: 'One a day, from arrays to graphs. Solve these before any others.', body: <Days step={dsa} /> },
    { step: streak, title: 'As you’re consistent with DSA, let’s solve some POTD', text: 'Problem of the Day: a new question every day.', body: <Streak step={streak} /> },
    { step: development, title: 'It’s high time: start Development', text: 'Two lectures, one bug, one feature.', body: <Kickstart ctx={ctx} step={development} name="Development" visual={<FeatureTask />} /> },
    { step: design, title: 'You think Development is enough? You need to think beyond Development', text: 'System Design: two lectures, then two designs on the board.', body: <Kickstart ctx={ctx} step={design} name="System Design" visual={<SystemDesignTask />} /> }
  ];
  return (
    <div className={`dxs ${guiding ? 'is-guided' : ''}`}>
      <header className="dxs-head">
        <div>
          <h1>Confused where to start? Follow this.</h1>
          <p>Go top to bottom. Everything you solve is ticked off here.</p>
        </div>
        <div className="dxs-switches">
          <button type="button" role="switch" aria-checked={guiding} className="sdx-guide-switch" onClick={guiding ? endGuide : () => setGuiding(true)}>Guide me <i aria-hidden="true" /></button>
          <button type="button" role="switch" aria-checked={showAll} className="sdx-guide-switch" onClick={toggleAll}>Show all steps <i aria-hidden="true" /></button>
        </div>
        <div className="dxs-total">
          <span><b>{plan.done}</b> of {plan.total} done</span>
          <span className="dx-progress" aria-hidden="true"><span style={{ width: `${(plan.done / plan.total) * 100}%` }} /></span>
        </div>
      </header>
      <ol className="dxs-steps">
        {parts.map(({ step, title, text, body }) => {
          const Icon = ICONS[step.id];
          const now = step === plan.current;
          const shut = !step.open && !everything;
          const veiled = shut && step !== upNext;
          return (
            <li key={step.id} data-step={step.id} className={`${isDone(step) ? 'is-done' : ''} ${now ? 'is-now' : ''} ${shut ? 'is-shut' : ''} ${veiled ? 'is-veiled' : ''}`} aria-current={now ? 'step' : undefined}>
              <span className="dxs-mark" aria-hidden="true">{isDone(step) ? <Check size={18} /> : shut ? <Lock size={16} /> : <Icon size={18} />}</span>
              <section aria-label={veiled ? 'A later step' : title}>
                <header>
                  <div aria-hidden={veiled || undefined}>
                    <h2>{title}</h2>
                    <p>{shut ? step.after : text}</p>
                  </div>
                  {now && <span className="dxs-here">You’re here</span>}
                  {step.total > 0 && !shut && <span className="dxs-num">{step.done}/{step.total}</span>}
                </header>
                <div className="dxs-fold" inert={shut}><div>{body}</div></div>
              </section>
            </li>
          );
        })}
      </ol>
      {guiding && <StartGuide plan={plan} folds={!showAll && !!upNext} onFold={setFolded} onClose={endGuide} />}
    </div>
  );
};

export default DashboardStart;
