import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, ChevronDown, ClipboardCheck, Code2, Flame, Lock, Mic, PlayCircle } from 'lucide-react';
import { MODULES, subjectLectures } from '../data/learnerModules';
import { MODULE_ICONS } from '../data/moduleIcons';
import './CuratedJourney.css';

/* ══════════════════════════════════════════════════════════════
   Home: "Learn from a curated journey". A peek at the learner dashboard
   showing the real curriculum (the Core + Plus modules from
   learnerModules.js, one Full Stack track), without naming any plan.
   Only part of the dashboard shows: the window is cropped and fades out,
   and later lectures are blurred. Modules cycle by themselves; hovering
   or picking one stops the cycle.
   ══════════════════════════════════════════════════════════════ */

const CYCLE_MS = 3800;

// Core + Plus modules; Development shows just the MERN track (learners pick one track)
const JOURNEY = MODULES.filter((m) => m.tier === 'core' || m.tier === 'plus').map((m) => ({
  ...m,
  subjects: m.subjects.filter((s) => !s.track || s.track === 'mern')
}));

const lecturesOf = (mod) => mod.subjects.flatMap(subjectLectures);
const hours = (mins) => Math.round(mins / 60);

// made-up progress for the demo learner, per module (first ones further along)
const PROGRESS = [0.72, 0.46, 0.18, 0.06, 0, 0];

const TOTALS = (() => {
  const all = JOURNEY.flatMap(lecturesOf);
  return { modules: JOURNEY.length, lectures: all.length, hours: hours(all.reduce((n, l) => n + l.mins, 0)) };
})();

const STEPS = [
  { Icon: PlayCircle, label: 'Watch' },
  { Icon: Code2, label: 'Practice' },
  { Icon: ClipboardCheck, label: 'Test' },
  { Icon: Mic, label: 'Interview' }
];

const Ring = ({ p }) => (
  <svg className="cj-ring" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="8" />
    <circle cx="10" cy="10" r="8" className="cj-ring-on" style={{ strokeDashoffset: 50.3 * (1 - p) }} />
  </svg>
);

const CuratedJourney = () => {
  const navigate = useNavigate();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || hover || !inView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % JOURNEY.length), CYCLE_MS);
    return () => clearTimeout(t);
  }, [active, auto, hover, inView]);

  // keep the open module's chip in view in the phone strip (scrolls the strip only, never the page)
  const listRef = useRef(null);
  useEffect(() => {
    const list = listRef.current;
    const btn = list?.querySelector('button.is-on');
    if (!list || !btn || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: btn.offsetLeft - (list.clientWidth - btn.offsetWidth) / 2, behavior: 'smooth' });
  }, [active]);

  const mod = JOURNEY[active];
  const Icon = MODULE_ICONS[mod.icon] || BookOpen;
  const stats = useMemo(() => {
    const lec = lecturesOf(mod);
    return { subjects: mod.subjects.length, lectures: lec.length, hours: hours(lec.reduce((n, l) => n + l.mins, 0)) };
  }, [mod]);

  // first subject opens; its first units show, the rest of the dashboard stays hidden
  const [first, ...rest] = mod.subjects;
  const units = first.units.slice(0, 3);
  const doneUnits = Math.round(units.length * PROGRESS[active]);

  const pick = (i) => { setAuto(false); setActive(i); };

  return (
    <section className="hs-section cj" id="curated-journey">
      <div className="container">
        <header className="hs-head">
          <h2 className="hs-title">Learn from a <span className="hs-accent">curated journey</span></h2>
          <p className="hs-sub">
            {TOTALS.modules} modules, {TOTALS.lectures}+ lectures and {TOTALS.hours}+ hours, put in the order interviews ask for them. Every topic ends in practice, a test and a mock interview.
          </p>
        </header>

        <div className="cj-stage" ref={ref} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          <div className="cj-window" aria-label="Preview of the learning dashboard">
            <div className="cj-bar" aria-hidden="true">
              <span className="cj-dots"><i /><i /><i /></span>
              <span className="cj-url">cipherschools.com/dashboard</span>
            </div>

            <div className="cj-body">
              {/* sidebar: the journey */}
              <nav className="cj-side" aria-label="Modules">
                <p className="cj-side-title">Your journey</p>
                <ol ref={listRef}>
                  {JOURNEY.map((m, i) => {
                    const MIcon = MODULE_ICONS[m.icon] || BookOpen;
                    return (
                      <li key={m.id}>
                        <button type="button" className={i === active ? 'is-on' : ''} aria-current={i === active} onClick={() => pick(i)}>
                          <span className="cj-side-icon"><MIcon size={15} /></span>
                          <span className="cj-side-text"><b>{m.title}</b><small>{m.short}</small></span>
                          <Ring p={PROGRESS[i]} />
                          {i === active && auto && !hover && <i key={`${active}-bar`} className="cj-side-timer" style={{ animationDuration: `${CYCLE_MS}ms` }} />}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              {/* main: the open module */}
              <div className="cj-main" key={mod.id}>
                <div className="cj-mod-head">
                  <span className="cj-mod-icon"><Icon size={20} /></span>
                  <div>
                    <p className="cj-mod-kicker">Module {String(active + 1).padStart(2, '0')}</p>
                    <h3>{mod.title}</h3>
                    <p className="cj-mod-meta">{stats.subjects} {stats.subjects === 1 ? 'subject' : 'subjects'} · {stats.lectures} lectures · {stats.hours}h</p>
                  </div>
                </div>

                <ol className="cj-steps" aria-label="Every topic follows four steps">
                  {STEPS.map(({ Icon: S, label }, i) => (
                    <li key={label} className={i === 0 ? 'is-now' : ''}><S size={14} /> {label}</li>
                  ))}
                </ol>

                <div className="cj-subject is-open">
                  <div className="cj-subject-head">
                    <b>{first.fullTitle || first.title}</b>
                    <span>{first.units.length} units</span>
                    <ChevronDown size={16} />
                  </div>
                  <ul className="cj-units">
                    {units.map((u, i) => {
                      const state = i < doneUnits ? 'done' : i === doneUnits ? 'now' : 'next';
                      return (
                        <li key={u.id} className={`is-${state}`} style={{ '--i': i }}>
                          <span className="cj-unit-mark">{state === 'done' ? <Check size={12} strokeWidth={3} /> : state === 'now' ? <i /> : String(i + 1)}</span>
                          <span className="cj-unit-text">
                            <b>{u.title}</b>
                            <small>{u.lectures.map((l) => l.title).join(' · ')}</small>
                          </span>
                          <span className="cj-unit-count">{u.lectures.length} lectures</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* everything past here is only hinted at */}
                {rest.slice(0, 2).map((s) => (
                  <div key={s.id} className="cj-subject is-veiled" aria-hidden="true">
                    <div className="cj-subject-head">
                      <b>{s.fullTitle || s.title}</b>
                      <span>{s.units.length} units</span>
                      <Lock size={14} />
                    </div>
                  </div>
                ))}
                {rest.length === 0 && first.units.length > 3 && (
                  <div className="cj-subject is-veiled" aria-hidden="true">
                    <div className="cj-subject-head"><b>+{first.units.length - 3} more units</b><Lock size={14} /></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* same checkout as the hero's Upgrade to Plus */}
          <div className="cj-cta">
            <button type="button" className="cj-cta-btn" onClick={() => navigate('/premium/checkout/plus', { state: { fromPremiumCta: true } })}>
              <Flame size={18} /> Upgrade to Plus <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CuratedJourney;
