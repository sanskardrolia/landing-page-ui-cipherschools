import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CirclePlay, Code2, Gift, Sparkles } from 'lucide-react';
import AiOrb from '../components/AiOrb';
import { useAiCredits } from '../utils/aiCredits';
import { KOBI_CREDITS } from '../data/planRows';

/* ══════════════════════════════════════════════════════════════
   Kobi A.I. credits history — /dashboard/kobi-credits
   Opened from the top bar's Kobi drop-down. Credits are used in two
   places only: Video (Ask Kobi in the lecture player) and Practice
   (Ask Kobi on a problem). Proctored tests and mock interviews are free.
   Summary on top, then every question, newest first, grouped by day.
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

const DashboardKobiCredits = ({ ctx }) => {
  const ai = useAiCredits();
  const [area, setArea] = useState('all');
  const [shown, setShown] = useState(PAGE);

  const plan = ctx.preview ? 0 : KOBI_CREDITS[ctx.planId] || 0;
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
          <p className="dx-muted">Every question you asked Kobi, and where. Each question uses 1 credit.</p>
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
          <span>Ask Kobi in lectures</span>
        </div>
        <div className="dx-card dx-kc-stat">
          <small><Code2 size={14} /> Practice</small>
          <strong>{fmt(by('practice'))}</strong>
          <span>Ask Kobi on problems</span>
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
                  <span className={`dx-kc-ico is-${e.area}`}><A.Icon size={16} /></span>
                  <span className="dx-kc-txt">
                    <b>{e.q ? `“${e.q}”` : 'Asked Kobi'}</b>
                    <small>{A.label} · {A.what}: {e.item || '—'} · {timeOf(e.at)}{e.sample ? ' · sample' : ''}</small>
                  </span>
                  <span className="dx-kc-amt">−1</span>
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

      {!plan && (
        <div className="dx-card dx-kc-upgrade">
          <Sparkles size={18} />
          <span>Plans come with {fmt(KOBI_CREDITS.starter)} to {fmt(KOBI_CREDITS.compete)} Kobi credits.</span>
          <button type="button" className="dx-btn dx-btn-primary" onClick={ctx.openUpgrade}>See plans</button>
        </div>
      )}
    </div>
  );
};

export default DashboardKobiCredits;
