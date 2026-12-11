import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Circle, CircleCheck, Lock } from 'lucide-react';
import { potdArchive, potdDayCount } from '../data/practiceBank';
import { subjectExtended } from '../data/learnerModules';
import { previewFreeInModule } from '../utils/previewAccess';
import { LevelBadge } from './DashboardModuleView';

/* ══════════════════════════════════════════════════════════════
   Problem of the Day archive: /dashboard/potd
   Every past DSA Problem of the Day, newest first, grouped by month.
   Opened from the Problem of the Day card (Content › DSA › Practice,
   DSA Pro) and from the DSA Starter sheet; ?from= picks the back link.
   Same daily pick as the card, so a date here shows what was shown then.
   ══════════════════════════════════════════════════════════════ */

const FROM = {
  module: { to: '/dashboard/m/dsa?tab=practice', label: 'DSA practice' },
  pro: { to: '/dashboard/practice/dsa-pro', label: 'DSA Pro' },
  starter: { to: '/dashboard/practice?track=DSA', label: 'DSA Starter' },
};
const LEVELS = ['Easy', 'Medium', 'Hard'];
const PAGE = 30; // days shown at a time

const sameDay = (a, b) => a.toDateString() === b.toDateString();

const DashboardPotdArchive = ({ ctx }) => {
  const [params] = useSearchParams();
  const back = FROM[params.get('from')] || FROM.module;
  const [level, setLevel] = useState('All');
  const [status, setStatus] = useState('All');
  const [shown, setShown] = useState(PAGE);

  const mod = ctx.modules.find((m) => m.id === 'dsa');
  const isExt = mod ? subjectExtended(ctx.extended, mod, mod.subjects[0]) : false;
  const total = potdDayCount();
  const all = useMemo(() => (mod ? potdArchive(mod, isExt, total) : []), [mod, isExt, total]);
  const free = useMemo(() => (ctx.preview && mod ? previewFreeInModule(mod, ctx.extended) : null), [ctx.preview, mod, ctx.extended]);

  const done = (id) => !!ctx.progress.practice[id];
  const rows = all.filter((r) => (level === 'All' || r.item.level === level)
    && (status === 'All' || (status === 'Solved') === done(r.item.id)));
  const visible = rows.slice(0, shown);
  const solvedCount = all.filter((r) => done(r.item.id)).length;
  const today = new Date();

  // month headings: "December 2026"
  const groups = [];
  visible.forEach((r) => {
    const key = r.date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    if (groups[groups.length - 1]?.key !== key) groups.push({ key, rows: [] });
    groups[groups.length - 1].rows.push(r);
  });

  return (
    <div className="dx-potd-arc">
      <Link to={back.to} className="dx-back-link"><ArrowLeft size={14} /> Back to {back.label}</Link>
      <header className="dx-page-head">
        <div>
          <span className="dx-kicker dx-potd-kicker"><CalendarDays size={14} /> Problem of the Day</span>
          <h1>Past Problems of the Day</h1>
          <p className="dx-muted">Every daily DSA problem so far. Missed one? Solve it here.</p>
        </div>
        <span className="dx-page-head-meta"><CircleCheck size={14} /> {solvedCount}/{all.length} solved</span>
      </header>

      <div className="dx-potd-arc-tools">
        <div className="dx-act-filters" role="radiogroup" aria-label="Difficulty">
          {['All', ...LEVELS].map((lv) => (
            <button key={lv} type="button" role="radio" aria-checked={level === lv} className={level === lv ? 'active' : ''} onClick={() => { setLevel(lv); setShown(PAGE); }}>
              {lv === 'All' ? 'All levels' : lv}
            </button>
          ))}
        </div>
        <div className="dx-act-filters" role="radiogroup" aria-label="Status">
          {['All', 'Unsolved', 'Solved'].map((st) => (
            <button key={st} type="button" role="radio" aria-checked={status === st} className={status === st ? 'active' : ''} onClick={() => { setStatus(st); setShown(PAGE); }}>
              {st}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="dx-card dx-potd-arc-empty">
          <p className="dx-muted">No problems match these filters.</p>
        </div>
      ) : groups.map((g) => (
        <section key={g.key} className="dx-card dx-potd-arc-month">
          <h2>{g.key}</h2>
          <table className="dx-ptable dx-potd-arc-table">
            <thead>
              <tr>
                <th className="dx-col-status" scope="col"><span className="dx-sr">Status</span></th>
                <th scope="col" className="dx-potd-arc-date">Date</th>
                <th scope="col">Problem</th>
                <th scope="col" className="dx-col-level">Level</th>
                <th scope="col" className="dx-col-tags">Company</th>
                <th scope="col" className="dx-potd-arc-cta"><span className="dx-sr">Solve</span></th>
              </tr>
            </thead>
            <tbody>
              {g.rows.map(({ date, item, unit }) => {
                const locked = free && !free.has(item.id);
                const solved = done(item.id);
                const isToday = sameDay(date, today);
                return (
                  <tr key={date.toDateString()} className={solved ? 'done' : ''}>
                    <td className="dx-col-status">
                      {locked
                        ? <Lock size={15} className="dx-pv-lock" aria-label="Locked" />
                        : solved ? <CircleCheck size={17} className="dx-done-icon" aria-label="Solved" /> : <Circle size={17} className="dx-muted" aria-label="Not solved" />}
                    </td>
                    <td className="dx-potd-arc-date">
                      {date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {isToday && <span className="dx-new-tag">Today</span>}
                    </td>
                    <td>
                      <span className="dx-potd-arc-title">{item.title}</span>
                      <small className="dx-muted">
                        <span className="dx-potd-arc-when">{date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}{isToday ? ' · Today' : ''} · </span>
                        {unit.title}
                      </small>
                    </td>
                    <td className="dx-col-level"><LevelBadge level={item.level} /></td>
                    <td className="dx-col-tags">
                      <div className="dx-tags">
                        {locked
                          ? <span className="dx-co-lock is-static"><Lock size={12} /> Companies</span>
                          : (item.companies || []).map((c) => <span key={c} className="dx-tag">{c}</span>)}
                      </div>
                    </td>
                    <td className="dx-potd-arc-cta">
                      {locked
                        ? <span className="dx-muted dx-small"><Lock size={12} /> Plus</span>
                        : (
                          <Link to={`/dashboard/m/dsa/practice/${item.id}`} className="dx-mini-link">
                            {solved ? 'Solve again' : 'Solve'} <ArrowRight size={13} />
                          </Link>
                        )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ))}

      {rows.length > shown && (
        <button type="button" className="dx-btn dx-btn-ghost dx-potd-arc-more" onClick={() => setShown((n) => n + PAGE)}>
          Show older problems ({rows.length - shown} more)
        </button>
      )}
    </div>
  );
};

export default DashboardPotdArchive;
