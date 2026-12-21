import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Braces, CalendarDays, Database, Lock, Network, Sparkles } from 'lucide-react';
import { FREE_PROBLEMS, readFreeSolved } from '../data/freePractice';
import { PRO_ORDER, PRO_TRACKS } from '../data/proTracks';
import { findModule, subjectExtended } from '../data/learnerModules';
import { practiceForUnit } from '../data/practiceBank';

/* ══════════════════════════════════════════════════════════════
   Practice home — /dashboard/practice (no ?track=)
   Free starter sheets and Pro tracks side by side as cards.
   A card opens its list: Free → /dashboard/practice?track=…,
   Pro → its own page (locked on the free preview).
   ══════════════════════════════════════════════════════════════ */

const ICONS = { Programming: Braces, DSA: Network, SQL: Database, programming: Braces, dsa: Network, sql: Database };

const FREE_CARDS = [
  { track: 'Programming', label: 'Programming Starter', blurb: 'Logic and language basics, one small problem at a time.' },
  { track: 'DSA', label: 'DSA Starter', blurb: 'Interview DSA questions, tagged by company and topic.' },
  { track: 'SQL', label: 'SQL Starter', blurb: 'Queries asked in data and backend interviews.' }
];

/* Easy / Medium / Hard counts, from whatever level field the items carry */
const levelsOf = (items) => {
  const n = { Easy: 0, Medium: 0, Hard: 0 };
  items.forEach((i) => { const l = i.level || i.difficulty; if (n[l] !== undefined) n[l] += 1; });
  return n;
};

/* Pro: every practice item in the track's subjects, and how many are solved */
const proCount = (t, ctx) => {
  const pro = PRO_TRACKS[t];
  const mod = findModule(pro.moduleId);
  if (!mod) return { total: 0, solved: 0 };
  const subjects = pro.subjects ? mod.subjects.filter((s) => pro.subjects.includes(s.id)) : mod.subjects;
  const items = subjects.flatMap((s) => s.units.flatMap((u) => practiceForUnit(mod, u, subjectExtended(ctx.extended, mod, s))));
  return { total: items.length, solved: items.filter((i) => ctx.progress.practice[i.id]).length, levels: levelsOf(items) };
};

/* Difficulty mix as one segmented bar with a small legend; hidden when the items carry no level */
const Mix = ({ levels }) => {
  const sum = levels.Easy + levels.Medium + levels.Hard;
  if (!sum) return null;
  return (
    <div className="dx-ph-mix">
      <span className="dx-ph-mix-bar" aria-hidden="true">
        {['Easy', 'Medium', 'Hard'].map((l) => levels[l] > 0 && <i key={l} className={`is-${l.toLowerCase()}`} style={{ flexGrow: levels[l] }} />)}
      </span>
      <span className="dx-ph-mix-legend">
        {['Easy', 'Medium', 'Hard'].map((l) => <span key={l} className={`is-${l.toLowerCase()}`}>{l} <b>{levels[l]}</b></span>)}
      </span>
    </div>
  );
};

/* One track card: icon and count on top, title, blurb, difficulty mix, then progress and the action */
const TrackCard = ({ to, Icon, label, blurb, total, solved, levels, pro, locked }) => {
  const pct = total ? Math.round((solved / total) * 100) : 0;
  return (
    <Link to={to} className={`dx-ph-card ${pro ? 'is-pro' : ''} ${locked ? 'is-locked' : ''}`}>
      <div className="dx-ph-top">
        <span className="dx-ph-ico"><Icon size={18} /></span>
        <span className="dx-ph-total">{locked ? <><Lock size={12} /> {total}+</> : total} questions</span>
      </div>
      <h3>{label}</h3>
      <p>{blurb}</p>
      <Mix levels={levels} />
      <div className="dx-ph-foot">
        {locked
          ? <span className="dx-ph-solved">Needs a plan</span>
          : <span className="dx-ph-solved"><span className="dx-ph-ring" style={{ '--p': pct }} aria-hidden="true" /><span><b>{solved}</b>/{total} solved</span></span>}
        <span className="dx-ph-cta">{locked ? 'Preview' : solved ? 'Continue' : 'Start'} <ArrowRight size={14} /></span>
      </div>
    </Link>
  );
};

const DashboardPracticeHub = ({ ctx }) => {
  const free = useMemo(() => {
    const solved = readFreeSolved();
    return FREE_CARDS.map((c) => {
      const list = FREE_PROBLEMS.filter((p) => p.track === c.track);
      return { ...c, total: list.length, solved: list.filter((p) => solved[p.id]).length, levels: levelsOf(list) };
    });
  }, []);
  const pro = useMemo(() => PRO_ORDER.map((t) => ({ t, ...PRO_TRACKS[t], ...proCount(t, ctx) })), [ctx]);
  const locked = !!ctx.preview;

  return (
    <div className="dx-ph">
      <header className="dx-ph-head">
        <h1>Practice</h1>
        <p className="dx-muted">Pick a track to start. Free sheets are open to everyone; Pro goes unit by unit with your course.</p>
      </header>

      <Link to="/dashboard/potd" className="dx-ph-potd">
        <CalendarDays size={16} />
        <span><b>Problem of the Day</b> · today's and every past one</span>
        <ArrowRight size={16} />
      </Link>

      <section className="dx-ph-group" aria-labelledby="ph-free">
        <div className="dx-ph-group-head">
          <h2 id="ph-free">Free</h2>
          <span className="dx-ph-tag is-free">Open on every plan</span>
        </div>
        <div className="dx-ph-grid">
          {free.map((c) => (
            <TrackCard key={c.track} to={`/dashboard/practice?track=${c.track}`} Icon={ICONS[c.track]} {...c} />
          ))}
        </div>
      </section>

      <section className="dx-ph-group" aria-labelledby="ph-pro">
        <div className="dx-ph-group-head">
          <h2 id="ph-pro">Pro</h2>
          <span className="dx-ph-tag is-pro"><Sparkles size={12} /> {locked ? 'Included in every plan' : 'In your plan'}</span>
        </div>
        <div className="dx-ph-grid">
          {pro.map((p) => (
            <TrackCard key={p.t} to={p.path} Icon={ICONS[p.t]} pro locked={locked} {...p} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default DashboardPracticeHub;
