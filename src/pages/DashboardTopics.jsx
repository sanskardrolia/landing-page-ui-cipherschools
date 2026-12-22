import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Binary, ChevronDown, Code2, Database, Lock, Network } from 'lucide-react';
import { tryGroup } from '../utils/tryGroup';

/* ══════════════════════════════════════════════════════════════
   My activity › Problems practiced by topic, split into DSA, SQL,
   Development (Feature Development · Debugging) and System Design.
   Counts are solved problems, all time. Groups the plan doesn't
   include are left out. Data: profileStats → topicGroups.
   ══════════════════════════════════════════════════════════════ */

const ICON = { dsa: Binary, sql: Database, dev: Code2, sd: Network };
const FEW = 5;
const fmt = (n) => n.toLocaleString('en-IN');

const TopicList = ({ topics, pub }) => {
  const [all, setAll] = useState(false);
  return (
    <>
      <ul>
        {(all ? topics : topics.slice(0, FEW)).map((t) => {
          const row = (
            <>
              <span className="dx-act-topic-name">{t.title}</span>
              <span className="dx-act-topic-track" aria-hidden="true"><span style={{ width: `${(t.done / t.total) * 100}%`, background: '#3B82F6' }} /></span>
              <span className="dx-act-topic-n"><strong>{fmt(t.done)}</strong>/{fmt(t.total)}</span>
            </>
          );
          return <li key={t.title}>{pub ? <div className="dx-act-topic is-static">{row}</div> : <Link to={t.to} className="dx-act-topic">{row}</Link>}</li>;
        })}
      </ul>
      {topics.length > FEW && (
        <button type="button" className="dx-act-topics-more" aria-expanded={all} onClick={() => setAll((v) => !v)}>
          {all ? 'Show fewer' : `Show all ${topics.length} topics`} <ChevronDown size={14} className={all ? 'up' : ''} />
        </button>
      )}
    </>
  );
};

/* Public profile: a visitor can practise the same group, or see the plans when theirs leaves it out */
const GiveItATry = ({ group }) => {
  const [{ to, locked }] = useState(() => tryGroup(group.id));
  return (
    <Link to={to} className="dx-btn dx-btn-ghost dx-btn-sm dx-tg-try" aria-label={`${locked ? 'Unlock' : 'Give it a try'}: ${group.title}`}>
      {locked ? <><Lock size={13} /> Unlock</> : <>Give it a try <ArrowRight size={13} /></>}
    </Link>
  );
};

const DashboardTopics = ({ groups, pub }) => {
  if (!groups.length) return null;
  const done = groups.reduce((a, g) => a + g.done, 0);
  const total = groups.reduce((a, g) => a + g.total, 0);
  return (
    <section className="dx-act-card dx-act-topics" aria-labelledby="dx-act-topics-h">
      <header className="dx-act-topics-head">
        <h3 id="dx-act-topics-h">Problems practiced by topic</h3>
        <span className="dx-muted dx-small"><strong>{fmt(done)}</strong> of {fmt(total)} solved, all time</span>
      </header>
      <div className="dx-tg-grid">
        {groups.map((g) => {
          const Icon = ICON[g.id];
          return (
            <section key={g.id} className={`dx-tg is-${g.id}`} aria-labelledby={`dx-tg-${g.id}`}>
              <header>
                <Icon size={16} aria-hidden="true" />
                <h4 id={`dx-tg-${g.id}`}>{g.title}</h4>
                <span><strong>{fmt(g.done)}</strong>/{fmt(g.total)}</span>
                {pub && <GiveItATry group={g} />}
              </header>
              <div className="dx-tg-parts">
              {g.parts.map((p) => (
                <div key={p.title || g.id} className="dx-tg-part">
                  {p.title && <h5>{p.title} <span>{fmt(p.done)}/{fmt(p.total)}</span></h5>}
                  <TopicList topics={p.topics} pub={pub} />
                </div>
              ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
};

export default DashboardTopics;
