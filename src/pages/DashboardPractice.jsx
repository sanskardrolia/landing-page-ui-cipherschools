import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, CircleCheck, Lock, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { FREE_LEVELS, INDIAN_COMPANIES, FREE_PROBLEMS, FREE_TRACKS, companiesOpen, findFreeProblem, markFreeSolved, readFreeSolved, topicsFor } from '../data/freePractice';
import { LevelBadge } from './DashboardModuleView';
import { CheckoutPopup, CompanyTags, PlusPopup } from './PracticeCompanyLock';
import { COMPANY_PRICE, allCompaniesOpen, readCompanyUnlocks, rupees } from '../data/companyUnlock';
import DashboardWorkspace from './DashboardWorkspace';
import CompanyMark from './CompanyMark';

/* ══════════════════════════════════════════════════════════════
   Practice — /dashboard/practice (free DSA · Programming · SQL bank)
   Separate from the per-unit practice inside Content: its own list,
   its own solved store, open on every plan. "Solve" opens the same
   coding workspace at /dashboard/practice/:problemId.
   ══════════════════════════════════════════════════════════════ */

/* One filter button: Difficulty, Topic and Status live in its pop-over */
const FilterMenu = ({ active, onReset, children }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="dx-fp-filter" ref={ref}>
      <button type="button" className={`dx-fp-filter-btn ${open || active ? 'active' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`Filters${active ? `, ${active} on` : ''}`} title="Filters">
        <SlidersHorizontal size={16} />
        {active > 0 && <b>{active}</b>}
      </button>
      {open && (
        <div className="dx-fp-filter-pop" role="dialog" aria-label="Filters">
          {children}
          {active > 0 && <button type="button" className="dx-fp-clear dx-fp-filter-reset" onClick={onReset}>Reset filters</button>}
        </div>
      )}
    </div>
  );
};

/* Right column: companies in this list and how many of its problems each asks.
   Tap companies to pick several. Unlocked ones filter the table; if any picked company is
   still locked, the table isn't filtered and the centre offers to unlock it or upgrade. On Core / free preview, the picked companies that
   are still locked add up at ₹1,000 a year each; from 2 on, Plus is suggested instead. */
const TopCompanies = ({ bank, picked, onToggle, onClear, unlocked, allOpen }) => {
  const [find, setFind] = useState('');
  const [region, setRegion] = useState('Global');
  const all = useMemo(() => {
    const n = {};
    bank.forEach((p) => p.companies.forEach((c) => { n[c] = (n[c] || 0) + 1; }));
    return Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [bank]);
  const q = find.trim().toLowerCase();
  const list = all.filter(([c]) => (region === 'Indian') === INDIAN_COMPANIES.has(c) && (!q || c.toLowerCase().includes(q)));
  return (
    <aside className="dx-card dx-fp-co" aria-label="Top companies">
      <div className="dx-fp-co-head">
        <h2>Top Companies</h2>
        <span className="dx-muted dx-small">{all.length} total</span>
      </div>
      <label className="dx-fp-search dx-fp-co-search">
        <Search size={14} />
        <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search companies" aria-label="Search companies" />
      </label>
      <div className="dx-fp-track dx-fp-co-region" role="group" aria-label="Region">
        {['Global', 'Indian'].map((r) => (
          <button key={r} type="button" className={region === r ? 'active' : ''} aria-pressed={region === r} onClick={() => setRegion(r)}>{r}</button>
        ))}
      </div>
      <div className="dx-fp-co-list">
        {list.map(([c, n]) => {
          const on = picked.includes(c);
          return (
            <button key={c} type="button" className={`dx-fp-co-row ${on ? 'active' : ''}`} aria-pressed={on} onClick={() => onToggle(c)}>
              <CompanyMark name={c} />
              <span className="dx-fp-co-name">
                <strong>{c}{(allOpen || unlocked[c]) ? <Check size={13} className="dx-fp-co-owned" aria-label="Unlocked" /> : <Lock size={12} className="dx-fp-co-lock" aria-label="Locked" />}</strong>
                <small>{n.toLocaleString('en-IN')} {n === 1 ? 'Question' : 'Questions'}</small>
              </span>
            </button>
          );
        })}
        {list.length === 0 && <p className="dx-muted dx-small">No companies match.</p>}
      </div>

      {picked.length > 0 && (
        <button type="button" className="dx-fp-clear dx-fp-co-reset" onClick={onClear}>Clear {picked.length === 1 ? 'selection' : `${picked.length} companies`}</button>
      )}
    </aside>
  );
};

/* Centre, in place of the table, when a picked company is still locked */
const LockedCompanies = ({ ctx, locked, onUnlocked, onClear }) => {
  const [plus, setPlus] = useState(false);
  const [cart, setCart] = useState(false);
  const names = locked.length <= 3 ? locked.join(', ') : `${locked.slice(0, 2).join(', ')} and ${locked.length - 2} more`;
  return (
    <div className="dx-fp-locked">
      <span className="dx-fp-locked-icon" aria-hidden="true"><Lock size={20} /></span>
      <h3>{names} {locked.length === 1 ? 'is' : 'are'} locked</h3>
      <p>Unlock to see the questions {locked.length === 1 ? 'this company asks' : 'these companies ask'} and filter the list by {locked.length === 1 ? 'it' : 'them'}.</p>
      <ul className="dx-fp-locked-list" aria-label="Locked companies">
        {locked.map((c) => <li key={c}><CompanyMark name={c} /> {c}</li>)}
      </ul>
      <div className="dx-fp-locked-actions">
        <button type="button" className="dx-btn dx-btn-primary" onClick={() => setCart(true)}>
          Unlock {locked.length === 1 ? locked[0] : `${locked.length} companies`} · {rupees(locked.length * COMPANY_PRICE)}<small>/year</small>
        </button>
        <button type="button" className={`dx-fp-co-plus ${locked.length > 1 ? 'is-best' : ''}`} onClick={() => setPlus(true)}>
          <Sparkles size={13} /> Every company with Plus <ArrowRight size={13} />
        </button>
      </div>
      <button type="button" className="dx-fp-clear" onClick={onClear}>Clear selection</button>
      {cart && <CheckoutPopup ctx={ctx} companies={locked} onPaid={onUnlocked} onClose={() => setCart(false)} />}
      {plus && <PlusPopup ctx={ctx} compare={locked.length > 1 ? `these ${locked.length}` : null} onClose={() => setPlus(false)} />}
    </div>
  );
};

const DashboardPractice = ({ ctx }) => {
  const [solved] = useState(readFreeSolved);
  const [unlocked, setUnlocked] = useState(readCompanyUnlocks); // companies bought one by one (demo)
  const allOpen = allCompaniesOpen(ctx);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('All');
  const [topic, setTopic] = useState('All');
  const [status, setStatus] = useState('All');
  const [picked, setPicked] = useState([]); // companies picked in Top Companies
  // picked from the sidebar (Practice › Sheet), so there's no switch on the page
  const [params] = useSearchParams();
  const track = FREE_TRACKS.find((t) => t.id === params.get('track')) || FREE_TRACKS[0];
  const bank = useMemo(() => FREE_PROBLEMS.filter((p) => p.track === track.id), [track.id]);
  const topics = useMemo(() => topicsFor(track.id), [track.id]);
  // a new sheet starts with its own topic and company filters cleared
  const [shownTrack, setShownTrack] = useState(track.id);
  if (shownTrack !== track.id) {
    setShownTrack(track.id);
    setTopic('All');
    setPicked([]);
  }

  // a picked company that's still locked means no company filter, just the unlock offer
  const locked = useMemo(() => (allOpen ? [] : picked.filter((c) => !unlocked[c])), [allOpen, picked, unlocked]);
  const byCompany = useMemo(() => (locked.length ? [] : picked), [locked, picked]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bank.filter((p) => (
      (level === 'All' || p.level === level)
      && (topic === 'All' || p.topics.includes(topic))
      && (status === 'All' || (status === 'Solved') === !!solved[p.id])
      && (!byCompany.length || p.companies.some((c) => byCompany.includes(c)))
      && (!q || p.title.toLowerCase().includes(q) || p.companies.some((c) => c.toLowerCase().includes(q)) || p.topics.some((t) => t.toLowerCase().includes(q)))
    ));
  }, [bank, query, level, topic, status, byCompany, solved]);

  const count = (lv) => {
    const all = bank.filter((p) => p.level === lv);
    return { done: all.filter((p) => solved[p.id]).length, total: all.length };
  };
  const solvedTotal = bank.filter((p) => solved[p.id]).length;
  const filtered = query || level !== 'All' || topic !== 'All' || status !== 'All' || picked.length > 0;
  const clear = () => { setQuery(''); setLevel('All'); setTopic('All'); setStatus('All'); setPicked([]); };
  // long lists load 50 rows at a time; changing any filter starts again from 50
  const PAGE = 50;
  const sig = [track.id, query, level, topic, status, picked.join()].join('|');
  const [more, setMore] = useState({ sig: '', n: PAGE });
  const limit = more.sig === sig ? more.n : PAGE;
  const togglePick = (c) => setPicked((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));

  return (
    <div className="dx-fp">
      <div className="dx-fp-layout">
      <div className="dx-fp-main">
      {/* DSA sheet only: the daily problem's archive (same as Content › DSA › Practice) */}
      {track.id === 'DSA' && (
        <Link to="/dashboard/potd?from=starter" className="dx-fp-potd">
          <CalendarDays size={15} aria-hidden="true" />
          <span><strong>Problem of the Day</strong> · today&apos;s and every past one</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      )}
      {/* one light line: progress, then the three difficulties as quiet filters (no cards) */}
      <div className="dx-fp-sum">
        <div className="dx-fp-sum-total">
          <span className="dx-fp-sum-k">Solved</span>
          <strong>{solvedTotal}<span>/{bank.length}</span></strong>
          <span className="dx-fp-sum-bar" aria-hidden="true"><i style={{ width: `${(solvedTotal / bank.length) * 100}%` }} /></span>
        </div>
        <div className="dx-fp-sum-lv" role="group" aria-label="Filter by difficulty">
          {FREE_LEVELS.map((lv) => {
            const c = count(lv);
            return (
              <button key={lv} type="button" className={`dx-fp-sum-btn dx-fp-lv-${lv.toLowerCase()} ${level === lv ? 'active' : ''}`} onClick={() => setLevel(level === lv ? 'All' : lv)} aria-pressed={level === lv}>
                <i aria-hidden="true" /> {lv} <b>{c.done}<span>/{c.total}</span></b>
              </button>
            );
          })}
        </div>
      </div>

      <div className="dx-fp-tools">
        <label className="dx-fp-search">
          <Search size={15} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search problems, topics or companies" aria-label="Search problems" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}
        </label>
        <FilterMenu
          active={[level, topic, status].filter((v) => v !== 'All').length}
          onReset={() => { setLevel('All'); setTopic('All'); setStatus('All'); }}
        >
          <label>
            <span>Difficulty</span>
            <select value={level} onChange={(e) => setLevel(e.target.value)}>
              <option value="All">All difficulties</option>
              {FREE_LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          <label>
            <span>Topic</span>
            <select value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option value="All">All topics</option>
              {topics.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>
            <span>Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="All">All status</option>
              <option>Solved</option>
              <option>Unsolved</option>
            </select>
          </label>
        </FilterMenu>
        {filtered && <button type="button" className="dx-fp-clear" onClick={clear}>Clear</button>}
      </div>

      {locked.length > 0 ? (
        <div className="dx-card dx-fp-card">
          <LockedCompanies ctx={ctx} locked={locked} onUnlocked={() => setUnlocked(readCompanyUnlocks())} onClear={() => setPicked([])} />
        </div>
      ) : (
      <div className="dx-card dx-fp-card">
        <table className="dx-ptable dx-fp-table">
          <thead>
            <tr>
              <th scope="col">Problem</th>
              <th scope="col" className="dx-col-level">Difficulty</th>
              <th scope="col" className="dx-fp-col-co">Companies</th>
              <th scope="col" className="dx-fp-col-topics">Topics</th>
              <th scope="col" className="dx-fp-col-cta"><span className="dx-sr">Solve</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((p, i) => {
              const done = !!solved[p.id];
              return (
                <tr key={p.id} className={done ? 'done' : ''}>
                  <td>
                    <Link to={`/dashboard/practice/${p.id}`} className="dx-prow-title">
                      <span className="dx-fp-num">{bank.indexOf(p) + 1}.</span>{p.title}
                      {done && <CircleCheck size={15} className="dx-done-icon" aria-label="Solved" />}
                    </Link>
                  </td>
                  <td className="dx-col-level"><LevelBadge level={p.level} /></td>
                  <td className="dx-fp-col-co">
                    <CompanyTags ctx={ctx} companies={p.companies} open={allOpen || companiesOpen(p)} unlocked={unlocked} />
                  </td>
                  <td className="dx-fp-col-topics"><span className="dx-fp-topics">{p.topics.join(' · ')}</span></td>
                  <td className="dx-fp-col-cta">
                    <Link to={`/dashboard/practice/${p.id}`} className={`dx-fp-solve ${done ? 'is-done' : ''}`} data-row={i}>
                      {done ? 'Solve again' : 'Solve'} <ArrowRight size={14} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length > limit && (
          <div className="dx-fp-more">
            <span className="dx-muted dx-small">Showing {limit} of {rows.length}</span>
            <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => setMore({ sig, n: limit + PAGE })}>Show {Math.min(PAGE, rows.length - limit)} more</button>
          </div>
        )}
        {rows.length === 0 && (
          <div className="dx-fp-empty">
            <p>No problems match these filters.</p>
            <button type="button" className="dx-fp-clear" onClick={clear}>Clear filters</button>
          </div>
        )}
      </div>
      )}
      </div>
      <TopCompanies bank={bank} picked={picked} onToggle={togglePick} onClear={() => setPicked([])} unlocked={unlocked} allOpen={allOpen} />
      </div>
    </div>
  );
};

/* /dashboard/practice/:problemId — the coding workspace for one free problem */
export const FreePracticeSolve = ({ ctx }) => {
  const { problemId } = useParams();
  const item = findFreeProblem(problemId);
  const [solved, setSolved] = useState(() => !!readFreeSolved()[problemId]);
  if (!item) return <Navigate to="/dashboard/practice" replace />;
  const onSolved = (id) => { markFreeSolved(id); setSolved(true); };
  const back = item.track && item.track !== FREE_TRACKS[0].id ? `/dashboard/practice?track=${item.track}` : '/dashboard/practice';
  return <DashboardWorkspace key={item.id} ctx={ctx} free={{ item, solved, onSolved, backTo: back, companiesOpen: allCompaniesOpen(ctx) || companiesOpen(item), crumbs: [{ label: 'Practice', to: back }] }} />;
};

export default DashboardPractice;
