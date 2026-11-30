import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ChevronDown, CirclePlay, ClipboardCheck, Flame, Info, ListChecks, Mic, Sparkles, Trophy } from 'lucide-react';
import ModuleIcon from '../components/ModuleIcon';
import { dayKey } from '../utils/learnerProgress';
import { findModule, isExtendedPlan, moduleForPlan, moduleUnlocked, subjectExtended, subjectPractice } from '../data/learnerModules';
import { activityFor } from '../utils/demoActivity';

/* ══════════════════════════════════════════════════════════════
   Activity — /dashboard/activity
   1. Header: total, pillar filter, period
   2. Summary: total · current streak · longest streak · active days
   3. Heatmap (GitHub-style year grid)
   4. Insights: activity mix · weekly rhythm · top modules
   Built from the dated `progress.activity` log (+ demo sample).
   Colours match the dashboard pillars.
   ══════════════════════════════════════════════════════════════ */

const KINDS = [
  { id: 'lecture', label: 'Lectures', one: 'lecture', many: 'lectures', tab: 'watch', Icon: CirclePlay, color: '#E8801A' },
  { id: 'practice', label: 'Practice', one: 'practice submission', many: 'practice submissions', tab: 'practice', Icon: ListChecks, color: '#3B82F6' },
  { id: 'test', label: 'Tests', one: 'test attempt', many: 'test attempts', tab: 'test', Icon: ClipboardCheck, color: '#10B981' },
  { id: 'interview', label: 'Mock', one: 'mock interview', many: 'mock interviews', tab: 'interview', Icon: Mic, color: '#A855F7' }
];
const PRACTICE_COLOR = KINDS.find((k) => k.id === 'practice').color;
const FILTERS = [{ id: 'all', label: 'All', color: '#E8801A' }, ...KINDS];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAYS_LONG = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];

const fmt = (n) => n.toLocaleString('en-IN');
const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many}`;
const level = (n) => (n <= 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4); // GitHub-style buckets
const countFor = (day, filter) =>
  !day ? 0 : filter === 'all' ? KINDS.reduce((a, k) => a + (day[k.id] || 0), 0) : day[filter] || 0;
const hash = (str) => [...str].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

const DashboardActivity = ({ ctx }) => {
  const { enrollment } = ctx;
  // Demo: every plan, and the preview, gets a year of sample activity from its own modules under the real log
  const activity = activityFor(ctx, ctx.modules.filter((m) => moduleUnlocked(m, ctx.planId, ctx.devTrack)));
  const [filter, setFilter] = useState('all');
  const [period, setPeriod] = useState('last'); // 'last' or a year number
  const [showHow, setShowHow] = useState(false);
  // Heatmap square size: fill the card's width (between 10 and 22px); narrow screens scroll instead
  const scrollRef = useRef(null);
  const [cell, setCell] = useState(11);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  /* Period → visible range */
  let rangeStart;
  let rangeEnd;
  if (period === 'last') {
    rangeEnd = today;
    rangeStart = new Date(today);
    rangeStart.setDate(rangeStart.getDate() - 364);
  } else {
    rangeStart = new Date(period, 0, 1);
    rangeEnd = new Date(Math.min(new Date(period, 11, 31).getTime(), today.getTime()));
  }
  const inRange = (d) => d >= rangeStart && d <= rangeEnd;

  /* Years: from the earlier of enrollment / first activity, to this year */
  const firstYear = Math.min(
    today.getFullYear(),
    enrollment?.paidAt ? new Date(enrollment.paidAt).getFullYear() : today.getFullYear(),
    ...Object.keys(activity).map((k) => Number(k.slice(0, 4)))
  );
  const years = [];
  for (let y = today.getFullYear(); y >= firstYear; y--) years.push(y);

  /* Heatmap grid: Sunday-aligned week columns covering the range */
  const gridStart = new Date(rangeStart);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());
  const gridEnd = period === 'last' ? today : new Date(period, 11, 31);
  const weeks = [];
  for (let d = new Date(gridStart); d <= gridEnd || weeks.at(-1)?.length < 7; d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 0) weeks.push([]);
    weeks.at(-1).push(inRange(d) ? { date: new Date(d), key: dayKey(d) } : null);
  }
  const weekCount = weeks.length;
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const GAP = 3;
    const DAYS_COL = 36; // weekday labels + gap, with a little room so it never needs a scrollbar
    const fit = () => {
      const size = Math.floor(((el.clientWidth - DAYS_COL + GAP) / weekCount - GAP) * 100) / 100; // fractional px so it fills exactly
      setCell(Math.max(10, Math.min(22, size)));
    };
    const first = setTimeout(fit, 0);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    return () => { clearTimeout(first); ro?.disconnect(); };
  }, [weekCount]);

  const monthLabels = weeks.map((w, i) => {
    const first = w.find(Boolean)?.date;
    const prev = weeks[i - 1]?.find(Boolean)?.date;
    return first && (!prev || prev.getMonth() !== first.getMonth()) ? MONTHS[first.getMonth()] : '';
  });

  /* Totals + streaks */
  const rangeKeys = Object.keys(activity).filter((k) => inRange(parseKey(k)));
  const total = rangeKeys.reduce((a, k) => a + countFor(activity[k], filter), 0);
  const activeAll = new Set(Object.keys(activity).filter((k) => countFor(activity[k], 'all') > 0));
  const activeInRange = rangeKeys.filter((k) => countFor(activity[k], filter) > 0).length;
  const daysInRange = Math.round((rangeEnd - rangeStart) / 86400000) + 1;
  const runBack = (d) => { let n = 0; const c = new Date(d); while (activeAll.has(dayKey(c))) { n++; c.setDate(c.getDate() - 1); } return n; };
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const currentStreak = activeAll.has(dayKey(today)) ? runBack(today) : runBack(yesterday);
  const longestStreak = [...activeAll].reduce((best, k) => {
    const d = parseKey(k);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    return activeAll.has(dayKey(next)) ? best : Math.max(best, runBack(d)); // measure only at the end of a run
  }, 0);

  /* Insights over the range: kind mix, weekday rhythm, top modules */
  const mix = KINDS.map((k) => ({ ...k, n: rangeKeys.reduce((a, key) => a + (activity[key][k.id] || 0), 0) }));
  const mixTotal = mix.reduce((a, m) => a + m.n, 0);
  const weekday = WEEKDAYS.map(() => 0);
  const modCount = {};
  rangeKeys.forEach((key) => {
    const day = activity[key];
    weekday[(parseKey(key).getDay() + 6) % 7] += countFor(day, filter);
    Object.entries(day.mods || {}).forEach(([tag, c]) => {
      const [kind, mod] = tag.split('|');
      if (filter === 'all' || filter === kind) modCount[mod] = (modCount[mod] || 0) + c;
    });
  });
  const weekdayMax = Math.max(1, ...weekday);
  const busiest = weekday.indexOf(Math.max(...weekday));
  const modTitle = (id) => (ctx.modules.find((m) => m.id === id) || findModule(id))?.title || id;
  const modOf = (id) => ctx.modules.find((m) => m.id === id) || findModule(id);
  const topMods = Object.entries(modCount).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topMax = Math.max(1, ...topMods.map(([, n]) => n));

  /* Practice by topic: each module's solved count spread over its units (topics), earlier units
     first, as learners practise in course order. The log keeps modules, not topics, so this is
     an estimate per unit, capped at the unit's problem count. Shown on All and Practice. */
  const [topicsShown, setTopicsShown] = useState(8);
  // submissions include retries; roughly 3 in 5 are a newly solved problem
  const practiceByMod = {};
  rangeKeys.forEach((key) => Object.entries(activity[key].mods || {}).forEach(([tag, c]) => {
    const [kind, mod] = tag.split('|');
    if (kind === 'practice') practiceByMod[mod] = (practiceByMod[mod] || 0) + c;
  }));
  const showTopics = filter === 'all' || filter === 'practice';
  const topicRows = !showTopics ? [] : Object.entries(practiceByMod).flatMap(([id, subs]) => {
    const solved = Math.round(subs * 0.6);
    const base = modOf(id);
    if (!base) return [];
    const mod = moduleForPlan(base, ctx.planId, ctx.devTrack);
    const ext = isExtendedPlan(ctx.planId);
    const units = mod.subjects.flatMap((subj) => subj.units.map((u) => ({
      id: `${id}|${subj.id}|${u.id}`, title: u.title, mod,
      total: subjectPractice(mod, subj).reduce((a, k) => a + ((subjectExtended(ext, mod, subj) && k.extendedPerUnit) || k.perUnit || 0), 0)
    }))).filter((u) => u.total > 0);
    let left = solved;
    const weights = units.map((u, i) => (units.length - i) * (1 + (hash(u.id) % 5) / 10));
    const wSum = weights.reduce((a, w) => a + w, 0) || 1;
    const rows = units.map((u, i) => {
      const n = Math.min(u.total, Math.round((solved * weights[i]) / wSum), left);
      left -= n;
      return { ...u, n };
    });
    // whatever rounding or caps left over goes to the next topics with room
    rows.forEach((r) => { const add = Math.min(left, r.total - r.n); r.n += add; left -= add; });
    return rows;
  }).sort((a, b) => b.n - a.n || a.title.localeCompare(b.title));
  const topicSolved = topicRows.reduce((a, r) => a + r.n, 0);
  const topicTotal = topicRows.reduce((a, r) => a + r.total, 0);

  const color = FILTERS.find((f) => f.id === filter).color;
  const periodLabel = period === 'last' ? 'in the last year' : `in ${period}`;
  const kindFor = KINDS.find((k) => k.id === filter);

  return (
    <div className="dx-act">
      {/* 1. Header */}
      <header className="dx-act-head">
        <p className="dx-act-total">
          <strong>{fmt(total)}</strong> {filter === 'all' ? (total === 1 ? 'activity' : 'activities') : (total === 1 ? kindFor.one : kindFor.many)} {periodLabel}
        </p>
        <div className="dx-act-controls">
          <div className="dx-act-filters" role="radiogroup" aria-label="Show">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" role="radio" aria-checked={filter === f.id} className={filter === f.id ? 'active' : ''} onClick={() => setFilter(f.id)} style={{ '--f': f.color }}>
                {f.id !== 'all' && <i />}{f.label}
              </button>
            ))}
          </div>
          <label className="dx-act-period">
            <CalendarDays size={14} />
            <select value={period} onChange={(e) => setPeriod(e.target.value === 'last' ? 'last' : Number(e.target.value))} aria-label="Period">
              <option value="last">Last 12 months</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
        </div>
      </header>

      {/* 2. Summary */}
      <section className="dx-act-kpis" aria-label="Summary">
        <div className="dx-act-kpi">
          <span className="dx-act-kpi-label"><Sparkles size={14} /> Activities</span>
          <strong>{fmt(total)}</strong>
          <span className="dx-act-kpi-sub">{activeInRange ? `≈ ${(total / activeInRange).toFixed(1)} per active day` : 'Nothing yet'}</span>
        </div>
        <div className="dx-act-kpi is-streak">
          <span className="dx-act-kpi-label"><Flame size={14} /> Current streak</span>
          <strong>{currentStreak}<small> {currentStreak === 1 ? 'day' : 'days'}</small></strong>
          <span className="dx-act-kpi-sub">{currentStreak ? 'Keep it going today' : 'Start one today'}</span>
        </div>
        <div className="dx-act-kpi">
          <span className="dx-act-kpi-label"><Trophy size={14} /> Longest streak</span>
          <strong>{longestStreak}<small> {longestStreak === 1 ? 'day' : 'days'}</small></strong>
          <span className="dx-act-kpi-sub">{currentStreak && currentStreak >= longestStreak ? 'You’re on your best run' : `${Math.max(0, longestStreak - currentStreak)} days to beat it`}</span>
        </div>
        <div className="dx-act-kpi">
          <span className="dx-act-kpi-label"><CalendarDays size={14} /> Active days</span>
          <strong>{activeInRange}</strong>
          <span className="dx-act-kpi-sub">{Math.round((activeInRange / Math.max(1, daysInRange)) * 100)}% of days</span>
        </div>
      </section>

      {/* 3. Heatmap */}
      <section className="dx-act-card dx-gh-box" style={{ '--hm': color }}>
        <div className="dx-gh-scroll" ref={scrollRef}>
          <div className="dx-gh-cal" role="img" aria-label={`Activity heatmap: ${total} ${periodLabel}`} style={{ '--cell': `${cell}px` }}>
            <div className="dx-gh-months" aria-hidden="true">
              {monthLabels.map((m, i) => <span key={i}>{m}</span>)}
            </div>
            <div className="dx-gh-body">
              <div className="dx-gh-days" aria-hidden="true">
                <span /><span>Mon</span><span /><span>Wed</span><span /><span>Fri</span><span />
              </div>
              <div className="dx-gh-grid">
                {weeks.map((w, wi) => (
                  <div key={wi} className="dx-gh-week">
                    {w.map((cell, di) => {
                      if (!cell) return <span key={di} className="dx-gh-cell blank" />;
                      const day = activity[cell.key];
                      const n = countFor(day, filter);
                      const parts = KINDS.filter((k) => day?.[k.id]).map((k) => plural(day[k.id], k.one, k.many));
                      const when = cell.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' });
                      return (
                        <span key={di} className={`dx-gh-cell l${level(n)}`} title={parts.length ? `${parts.join(', ')} on ${when}` : `No activity on ${when}`} />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="dx-gh-foot">
          <button type="button" className="dx-gh-link" onClick={() => setShowHow((v) => !v)} aria-expanded={showHow}>
            <Info size={13} /> How activity is counted
          </button>
          <span className="dx-gh-legend" aria-hidden="true">
            Less {[0, 1, 2, 3, 4].map((l) => <span key={l} className={`dx-gh-cell l${l}`} />)} More
          </span>
        </div>
        {showHow && (
          <p className="dx-gh-how">
            A lecture counts the first time it's watched. Every practice submission, proctored test attempt and mock
            interview booking counts once.
          </p>
        )}
      </section>

      {/* 4. Insights */}
      <div className="dx-act-insights">
        <section className="dx-act-card dx-act-mix">
          <h3>Activity mix</h3>
          {mixTotal === 0 ? <p className="dx-muted dx-small">No activity yet.</p> : (
            <>
              <div className="dx-act-mixbar" aria-hidden="true">
                {mix.filter((m) => m.n).map((m) => (
                  <span key={m.id} style={{ flexGrow: m.n, background: m.color }} className={filter !== 'all' && filter !== m.id ? 'is-dim' : ''} />
                ))}
              </div>
              <ul className="dx-act-mixlist">
                {mix.map((m) => (
                  <li key={m.id} className={filter !== 'all' && filter !== m.id ? 'is-dim' : ''}>
                    <i style={{ background: m.color }} />
                    <span>{m.label}</span>
                    <strong>{fmt(m.n)}</strong>
                    <em>{Math.round((m.n / mixTotal) * 100)}%</em>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="dx-act-card dx-act-week">
          <h3>Weekly rhythm</h3>
          <div className="dx-act-bars" style={{ '--c': color }}>
            {weekday.map((n, i) => (
              <div key={WEEKDAYS[i]} className={`dx-act-bar ${i === busiest && n > 0 ? 'is-top' : ''}`} title={`${WEEKDAYS_LONG[i]}: ${fmt(n)}`}>
                <span className="dx-act-bar-track"><span style={{ height: `${Math.max(n ? 6 : 0, (n / weekdayMax) * 100)}%` }} /></span>
                <small>{WEEKDAYS[i][0]}</small>
              </div>
            ))}
          </div>
          <p className="dx-act-note">{weekday[busiest] > 0 ? <>You learn most on <strong>{WEEKDAYS_LONG[busiest]}</strong>.</> : 'No pattern yet.'}</p>
        </section>

        <section className="dx-act-card dx-act-top">
          <h3>Top modules</h3>
          {topMods.length === 0 ? <p className="dx-muted dx-small">No activity yet.</p> : (
            <ul>
              {topMods.map(([id, n]) => {
                const mod = modOf(id);
                return (
                  <li key={id}>
                    <Link to={`/dashboard/m/${id}`} className="dx-act-top-row">
                      <span className="dx-act-top-icon">{mod ? <ModuleIcon mod={mod} size={14} /> : null}</span>
                      <span className="dx-act-top-name">{modTitle(id)}</span>
                      <span className="dx-act-top-n">{fmt(n)}</span>
                      <span className="dx-act-top-track" aria-hidden="true"><span style={{ width: `${(n / topMax) * 100}%`, background: color }} /></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* 4b. Practice: problems solved per topic */}
      {showTopics && topicRows.length > 0 && (
        <section className="dx-act-card dx-act-topics" aria-labelledby="dx-act-topics-h">
          <header className="dx-act-topics-head">
            <h3 id="dx-act-topics-h">{filter === 'all' ? 'Problems practiced by topic' : 'Solved by topic'}</h3>
            <span className="dx-muted dx-small"><strong>{fmt(topicSolved)}</strong> of {fmt(topicTotal)} problems · {topicRows.filter((r) => r.n > 0).length} topics practised</span>
          </header>
          <ul className="dx-act-topics-list">
            {topicRows.slice(0, topicsShown).map((r) => {
              const pct = Math.round((r.n / r.total) * 100);
              return (
                <li key={r.id}>
                  <Link to={`/dashboard/m/${r.mod.id}?tab=practice`} className="dx-act-topic">
                    <span className="dx-act-topic-name">{r.title}<small>{r.mod.title}</small></span>
                    <span className="dx-act-topic-track" aria-hidden="true"><span style={{ width: `${pct}%`, background: PRACTICE_COLOR }} /></span>
                    <span className="dx-act-topic-n"><strong>{r.n}</strong>/{r.total}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {topicRows.length > 8 && (
            <button type="button" className="dx-act-topics-more" onClick={() => setTopicsShown((n) => (n >= topicRows.length ? 8 : topicRows.length))}>
              {topicsShown >= topicRows.length ? 'Show fewer' : `Show all ${topicRows.length} topics`}
              <ChevronDown size={14} className={topicsShown >= topicRows.length ? 'up' : ''} />
            </button>
          )}
        </section>
      )}
    </div>
  );
};

export default DashboardActivity;
