import { useState } from 'react';
import { CONTRIBUTORS, MISSION, STATS, TEAM_PHOTOS, VISION } from './aboutData';
import '../alumni/alumni.css';
import './about.css';

/* ══════════════════════════════════════════════════════════════
   /about-us: same white theme as /alumni and /waitlist (it reuses the
   .al tokens, buttons and section styles; about.css adds the rest).
   Hero → team photos and quote → vision & mission → contributors.
   ══════════════════════════════════════════════════════════════ */

const FIRST = 12;

const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const Person = ({ p }) => {
  const [failed, setFailed] = useState(!p.photo);
  return (
    <li className="ab-person">
      <span className="al-photo" style={{ '--s': '56px' }}>
        {failed ? <b>{initials(p.name)}</b> : <img src={p.photo} alt="" loading="lazy" onError={() => setFailed(true)} />}
      </span>
      <span className="ab-person-text"><b>{p.name}</b><small>{p.role}</small></span>
    </li>
  );
};

const AboutPage = () => {
  const [all, setAll] = useState(false);

  return (
    <div className="al ab">
      {/* ── hero ── */}
      <section className="ab-hero">
        <h1>We help students learn<br />what gets them <em>hired</em></h1>
        <p className="al-lead">
          CipherSchools is a bootstrapped learning platform from India. We connect students who want it badly with industry experts who've done it, and give them the practice to get there.
        </p>
        <dl className="ab-stats">
          {STATS.map((s) => <div key={s.label}><dt>{s.value}</dt><dd>{s.label}</dd></div>)}
        </dl>
      </section>

      {/* ── team photos ── */}
      <section className="ab-photos" aria-label="Our team">
        <figure className="ab-photo"><img src={TEAM_PHOTOS[0].src} alt={TEAM_PHOTOS[0].alt} loading="lazy" /></figure>
        <figure className="ab-photo is-quote">
          <blockquote>More than just courses. We're building a movement for a more secure digital future.</blockquote>
          <figcaption>The CipherSchools team</figcaption>
        </figure>
        <figure className="ab-photo"><img src={TEAM_PHOTOS[1].src} alt={TEAM_PHOTOS[1].alt} loading="lazy" /></figure>
      </section>

      {/* ── vision & mission ── */}
      <section className="al-section ab-vm">
        <article>
          <span className="ab-num">01</span>
          <h3 className="ab-vm-title">Our vision</h3>
          <p className="ab-statement">{VISION}</p>
        </article>
        <article>
          <span className="ab-num">02</span>
          <h3 className="ab-vm-title">Our mission</h3>
          <p className="ab-statement">{MISSION}</p>
        </article>
      </section>

      {/* ── contributors ── */}
      <section className="al-section">
        <header className="al-head">
          <div>
            <h2>Meet our contributors</h2>
            <p className="al-sub">This journey wouldn't be the same without the people who believed in it early. Thank you.</p>
          </div>
        </header>
        <ul className="ab-people">
          {(all ? CONTRIBUTORS : CONTRIBUTORS.slice(0, FIRST)).map((p) => <Person key={p.name} p={p} />)}
        </ul>
        {!all && CONTRIBUTORS.length > FIRST && (
          <button type="button" className="al-more" onClick={() => setAll(true)}>
            Show everyone <span>{CONTRIBUTORS.length - FIRST} more</span>
          </button>
        )}
      </section>
    </div>
  );
};

export default AboutPage;
