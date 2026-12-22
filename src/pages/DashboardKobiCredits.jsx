import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, CirclePlay, Code2, Gift, Sparkles, X, Zap } from 'lucide-react';
import AiOrb from '../components/AiOrb';
import { useAiCredits } from '../utils/aiCredits';
import { FREE_KOBI_CREDITS, KOBI_CREDITS } from '../data/planRows';
import { detectIntent } from '../data/lectureAssistant';

/* ══════════════════════════════════════════════════════════════
   Kobi A.I. credits history — /dashboard/kobi-credits
   Opened from the top bar's Kobi drop-down. Credits are used in two
   places only: Video (Ask Kobi in the lecture player) and Practice
   (Ask Kobi on a problem). Proctored tests and mock interviews are free.
   Summary on top, then every credit, newest first, grouped by day.
   A row shows where the credit went; the question itself stays out of
   the list and opens in a pop-up with the full prompt Kobi was sent.
   ══════════════════════════════════════════════════════════════ */

const PAGE = 30;
const fmt = (n) => n.toLocaleString('en-IN');
const AREAS = {
  video: { label: 'Video', Icon: CirclePlay, what: 'Lecture' },
  practice: { label: 'Practice', Icon: Code2, what: 'Problem' }
};
const FILTERS = [['all', 'All'], ['video', 'Video'], ['practice', 'Practice']];

const dayKey = (iso) => new Date(iso).toDateString();
const dayLabel = (iso) => {
  const d = new Date(iso);
  const t = new Date();
  const y = new Date(); y.setDate(t.getDate() - 1);
  if (d.toDateString() === t.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
};
const timeOf = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const whenOf = (iso) => new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const ANSWER = { quiz: 'a 3-question quiz', code: 'a code snippet you can run', article: 'a plain-English explanation' };

// the place the most credits went in one area: { item, n } or null
const topPlace = (log, area) => {
  const n = {};
  log.forEach((e) => { if (e.area === area && e.item) n[e.item] = (n[e.item] || 0) + 1; });
  const [item, count] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || [];
  return item ? { item, n: count } : null;
};

/* ── Pop-up: the full prompt behind one credit ── */
const PromptDialog = ({ entry: e, onClose }) => {
  useEffect(() => {
    const k = (ev) => { if (ev.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const A = AREAS[e.area] || AREAS.video;
  const kind = e.kind || detectIntent(e.q);
  const isPractice = e.area === 'practice';
  const context = isPractice
    ? [`The problem “${e.item || 'this problem'}”${e.unit ? ` (${e.unit})` : ''}`, 'Its test cases and your code at that moment', 'Your last run and any failing test']
    : [`The lecture “${e.item || 'this lecture'}”${e.unit ? ` (${e.unit})` : ''}`, 'Its transcript up to where you were watching'];

  return (
    <div className="dx-dialog-backdrop" onClick={onClose}>
      <div className="dx-dialog dx-kc-dialog" role="dialog" aria-modal="true" aria-labelledby="kc-dialog-title" onClick={(ev) => ev.stopPropagation()}>
        <div className="dx-dialog-head">
          <h2 id="kc-dialog-title"><AiOrb size={26} still /> Prompt sent to Kobi</h2>
          <button type="button" className="dx-icon-btn" onClick={onClose} aria-label="Close" autoFocus><X size={18} /></button>
        </div>

        <dl className="dx-kc-facts">
          <div><dt>Where</dt><dd><span className={`dx-kc-ico is-${e.area}`}><A.Icon size={13} /></span>{A.label} · {A.what}: {e.item || '—'}</dd></div>
          <div><dt>When</dt><dd>{whenOf(e.at)}</dd></div>
          <div><dt>Credits used</dt><dd><Zap size={13} /> 1 credit</dd></div>
        </dl>

        <div className="dx-kc-prompt">
          <small>You asked</small>
          <p>{e.q || 'Asked Kobi'}</p>
          <small>Kobi also read</small>
          <ul>{context.map((c) => <li key={c}>{c}</li>)}</ul>
          <small>Kobi answered with</small>
          <p className="is-plain">{ANSWER[kind] || ANSWER.article}</p>
        </div>
        {e.sample && <p className="dx-muted dx-small dx-kc-note">Sample entry, so you can try this page.</p>}
      </div>
    </div>
  );
};

const DashboardKobiCredits = ({ ctx }) => {
  const ai = useAiCredits();
  const [area, setArea] = useState('all');
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState(null); // the entry whose prompt is open

  const plan = ctx.preview ? FREE_KOBI_CREDITS : KOBI_CREDITS[ctx.planId] || 0;
  const left = plan ? Math.max(0, plan - ai.usedTotal) : ai.left;
  const by = (a) => ai.log.filter((e) => e.area === a).length;

  const rows = ai.log.filter((e) => area === 'all' || e.area === area);
  const visible = rows.slice(0, shown);
  const groups = [];
  visible.forEach((e) => {
    const k = dayKey(e.at);
    if (groups[groups.length - 1]?.key !== k) groups.push({ key: k, label: dayLabel(e.at), items: [] });
    groups[groups.length - 1].items.push(e);
  });

  return (
    <div className="dx-kc">
      <header className="dx-page-head">
        <div>
          <h1 className="dx-sr">Kobi A.I. credit history</h1>{/* named for screen readers; the top bar shows the title */}
          <p className="dx-muted">Where your credits went. Each question to Kobi uses 1 credit. Open one to see the prompt.</p>
        </div>
      </header>

      <section className="dx-kc-sum" aria-label="Summary">
        <div className="dx-card dx-kc-stat is-left">
          <small>{plan ? 'Credits left' : 'Free credits left today'}</small>
          <strong>{fmt(left)}</strong>
          <span>{plan ? `of ${fmt(plan)} on your plan` : `of ${ai.total} a day`}</span>
        </div>
        <div className="dx-card dx-kc-stat">
          <small><CirclePlay size={14} /> Video</small>
          <strong>{fmt(by('video'))}</strong>
          <span>{topPlace(ai.log, 'video') ? <>Most on <b>{topPlace(ai.log, 'video').item}</b> · {topPlace(ai.log, 'video').n} credit{topPlace(ai.log, 'video').n === 1 ? '' : 's'}</> : 'Ask Kobi in lectures'}</span>
        </div>
        <div className="dx-card dx-kc-stat">
          <small><Code2 size={14} /> Practice</small>
          <strong>{fmt(by('practice'))}</strong>
          <span>{topPlace(ai.log, 'practice') ? <>Most on <b>{topPlace(ai.log, 'practice').item}</b> · {topPlace(ai.log, 'practice').n} credit{topPlace(ai.log, 'practice').n === 1 ? '' : 's'}</> : 'Ask Kobi on problems'}</span>
        </div>
      </section>

      <p className="dx-kc-free">
        <Gift size={16} />
        <span><b>Proctored tests and mock interviews are on us.</b> They never use Kobi credits.</span>
      </p>

      <div className="dx-kc-tools">
        <div className="dx-act-filters" role="radiogroup" aria-label="Where credits were used">
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" role="radio" aria-checked={area === id} className={area === id ? 'active' : ''} onClick={() => { setArea(id); setShown(PAGE); }}>
              {label}{id !== 'all' && <em>{by(id)}</em>}
            </button>
          ))}
        </div>
        <span className="dx-muted dx-small">Used today: {ai.used} of {ai.total}</span>
      </div>

      {groups.length === 0 ? (
        <div className="dx-card dx-kc-empty">
          <AiOrb size={44} />
          <p><b>{area === 'all' ? 'No credits used yet' : `No credits used in ${AREAS[area].label} yet`}</b></p>
          <p className="dx-muted">Ask Kobi while you watch a lecture or solve a problem. Each question shows up here.</p>
          <Link to={area === 'practice' ? '/dashboard/practice' : '/dashboard/content'} className="dx-btn dx-btn-primary">
            {area === 'practice' ? 'Open practice' : 'Open a lecture'} <ArrowRight size={15} />
          </Link>
        </div>
      ) : groups.map((g) => (
        <section key={g.key} className="dx-card dx-kc-day">
          <h2>{g.label}<span>{g.items.length} credit{g.items.length === 1 ? '' : 's'}</span></h2>
          <ul>
            {g.items.map((e, i) => {
              const A = AREAS[e.area] || AREAS.video;
              return (
                <li key={`${e.at}-${i}`}>
                  <button type="button" className="dx-kc-row" onClick={() => setOpen(e)} aria-label={`${A.label}: ${e.item || 'Kobi'}, 1 credit. See the prompt`}>
                    <span className={`dx-kc-ico is-${e.area}`}><A.Icon size={16} /></span>
                    <span className="dx-kc-txt">
                      <b>{e.item || 'Asked Kobi'}</b>
                      <small>{A.label} · {timeOf(e.at)}{e.sample ? ' · sample' : ''}{e.unit ? ` · ${e.unit}` : ''}</small>
                    </span>
                    <span className="dx-kc-amt"><Zap size={12} /> 1 credit</span>
                    <ChevronRight size={16} className="dx-kc-go" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {rows.length > shown && (
        <button type="button" className="dx-btn dx-btn-ghost dx-kc-more" onClick={() => setShown((n) => n + PAGE)}>
          Show older ({rows.length - shown} more)
        </button>
      )}

      {open && <PromptDialog entry={open} onClose={() => setOpen(null)} />}

      {ctx.preview && (
        <div className="dx-card dx-kc-upgrade">
          <Sparkles size={18} />
          <span>Plans come with {fmt(KOBI_CREDITS.starter)} to {fmt(KOBI_CREDITS.plus)} Kobi credits.</span>
          <button type="button" className="dx-btn dx-btn-primary" onClick={ctx.openUpgrade}>See plans</button>
        </div>
      )}
    </div>
  );
};

export default DashboardKobiCredits;
