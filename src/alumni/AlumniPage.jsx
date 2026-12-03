import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Loader2, Mic, Quote, Search, Users, Video, X } from 'lucide-react';
import { FaLinkedinIn } from 'react-icons/fa6';
import { ALUMNI, ALUMNI_REVIEWS } from './alumniData';
import { PROGRAMS } from '../../api/_alumniJoin.js';
import './alumni.css';

/* ══════════════════════════════════════════════════════════════
   /alumni: the alumni network, in the same white theme as /waitlist
   (Unbounded display type, mono eyebrows, one orange accent, 4px corners).
   Hero → where they work → directory → stories → give back + join form.
   The join form posts to /api/alumni-join, which adds a row to the alumni sheet.
   ══════════════════════════════════════════════════════════════ */

const COMPANIES = (() => {
  const count = new Map();
  ALUMNI.forEach((a) => count.set(a.company, (count.get(a.company) || 0) + 1));
  return [...count.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
})();
const TOP = COMPANIES.filter(([, n]) => n >= 3).map(([c]) => c);
const WALL = ['Nayanika Deb', 'Avnish Kumar', 'Amrit Raj', 'Eva Mathur', 'Akshat Srivastava', 'Arpita Sharma', 'Anupam Mishra', 'Abhishek Bora', 'Vikram Sharma']
  .map((n) => ALUMNI.find((a) => a.name === n)).filter(Boolean);
const PAGE = 12;
// spotlight order around the wall, so two neighbours never light up one after the other
const SPOT = [4, 0, 8, 2, 6, 1, 7, 3, 5];

/* the photo wall: columns float slowly, and one photo at a time comes into colour.
   Pauses while hovered (hover lights that photo) and when off screen; still for reduced motion. */
const PhotoWall = () => {
  const ref = useRef(null);
  const [lit, setLit] = useState(-1);
  const [hover, setHover] = useState(-1);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const phone = window.matchMedia('(max-width: 560px)');
    let step = 0;
    let timer = null;
    const tick = () => {
      const order = phone.matches ? SPOT.filter((i) => i < 6) : SPOT;
      setLit(order[step % order.length]);
      step += 1;
    };
    const start = () => { if (!timer) { tick(); timer = setInterval(tick, 2400); } };
    const stop = () => { clearInterval(timer); timer = null; };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.2 });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, []);

  const on = hover >= 0 ? hover : lit;
  return (
    <div ref={ref} className="al-wall" aria-hidden="true" onMouseLeave={() => setHover(-1)}>
      {WALL.map((p, i) => (
        <figure key={p.name} className={`al-wall-tile${on === i ? ' is-lit' : ''}`} style={{ '--i': i }} onMouseEnter={() => setHover(i)}>
          <Photo person={p} size={200} />
          <figcaption><b>{p.name.split(' ')[0]}</b><span>{p.company}</span></figcaption>
        </figure>
      ))}
    </div>
  );
};

const initials = (name) => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

const Photo = ({ person, size }) => {
  const [failed, setFailed] = useState(!person.photo);
  return (
    <span className="al-photo" style={{ '--s': `${size}px` }}>
      {failed
        ? <b>{initials(person.name)}</b>
        : <img src={person.photo} alt="" loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
};

const isCampus = (c) => /university/i.test(c);

const AlumniPage = () => {
  const [query, setQuery] = useState('');
  const [company, setCompany] = useState('All');
  const [shown, setShown] = useState(PAGE);
  const [openStory, setOpenStory] = useState(null);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALUMNI.filter((a) => (company === 'All' || a.company === company)
      && (!q || `${a.name} ${a.role} ${a.company}`.toLowerCase().includes(q)));
  }, [query, company]);

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    setSending(true); setFormError(''); setFieldErrors({});
    try {
      const res = await fetch('/api/alumni-join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form)))
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) { form.reset(); setSent(true); return; }
      if (out.errors) setFieldErrors(out.errors);
      else setFormError(out.error || "We couldn't send that just now. Please try again.");
    } catch {
      setFormError('No connection. Check your internet and try again.');
    } finally {
      setSending(false);
    }
  };
  const err = (k) => fieldErrors[k] && <small className="al-field-err">{fieldErrors[k]}</small>;

  const pick = (c) => { setCompany(c); setShown(PAGE); };
  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="al">
      {/* ── hero ── */}
      <section className="al-hero">
        <div className="al-hero-copy">
          <h1>From campus<br />to <em>careers</em></h1>
          <p className="al-lead">
            {ALUMNI.length} learners who studied with us now build at {COMPANIES.length}+ companies, from Adobe and Amazon to Palo Alto Networks. Find them, ask them, learn from them.
          </p>
          <div className="al-cta-row">
            <button type="button" className="al-btn is-brand" onClick={() => goTo('directory')}>Explore alumni <ArrowRight size={16} /></button>
            <button type="button" className="al-btn is-ghost" onClick={() => goTo('join')}>I'm an alumnus</button>
          </div>
          <dl className="al-stats">
            <div><dt>{ALUMNI.length}</dt><dd>Alumni listed</dd></div>
            <div><dt>{COMPANIES.length}+</dt><dd>Companies</dd></div>
            <div><dt>{ALUMNI_REVIEWS.length}</dt><dd>Stories</dd></div>
          </dl>
        </div>

        <PhotoWall />
      </section>

      {/* ── where they work ── */}
      <section className="al-logos" aria-label="Where our alumni work">
        <h2 className="al-logos-title">Where our alumni work</h2>
        <div className="al-marquee">
          <div className="al-marquee-track">
            {[0, 1].map((k) => (
              <span key={k} aria-hidden={k === 1}>
                {COMPANIES.slice(0, 32).map(([c]) => <i key={c}>{c}</i>)}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── directory ── */}
      <section className="al-section" id="directory">
        <header className="al-head">
          <div>
            <h2>Connect with our alumni</h2>
            <p className="al-sub">Ask about interviews, roles and teams. Everyone here studied at CipherSchools.</p>
          </div>
          <label className="al-search">
            <Search size={16} />
            <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} placeholder="Search name, role or company" aria-label="Search alumni" />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}
          </label>
        </header>

        <div className="al-chips" role="group" aria-label="Filter by company">
          {['All', ...TOP].map((c) => (
            <button key={c} type="button" className={company === c ? 'is-on' : ''} aria-pressed={company === c} onClick={() => pick(c)}>
              {c}{c !== 'All' && <small>{COMPANIES.find(([n]) => n === c)[1]}</small>}
            </button>
          ))}
          {company !== 'All' && !TOP.includes(company) && <button type="button" className="is-on" onClick={() => pick('All')}>{company} <X size={12} /></button>}
        </div>

        {results.length ? (
          <ul className="al-grid">
            {results.slice(0, shown).map((a) => (
              <li key={`${a.name}-${a.company}`} className="al-card">
                <Photo person={a} size={52} />
                <div className="al-card-text">
                  <b>{a.name}</b>
                  {a.role && <span>{a.role}</span>}
                  <button type="button" className="al-card-co" onClick={() => pick(a.company)} title={`Show everyone at ${a.company}`}>{a.company}</button>
                </div>
                {a.linkedin && (
                  <a className="al-in" href={a.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${a.name} on LinkedIn`}>
                    <FaLinkedinIn size={14} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="al-empty">No alumni match "{query}". Try a company name.</p>
        )}

        {results.length > shown && (
          <button type="button" className="al-more" onClick={() => setShown((n) => n + PAGE * 2)}>
            Show more <span>{results.length - shown} left</span>
          </button>
        )}
      </section>

      {/* ── stories ── */}
      <section className="al-section is-tint">
        <header className="al-head is-center">
          <div>
            <h2>What learning here did for them</h2>
          </div>
        </header>
        <div className="al-stories">
          {ALUMNI_REVIEWS.slice(0, 9).map((r, i) => {
            const long = r.quote.length > 220;
            const open = openStory === i;
            return (
              <article key={r.name} className="al-story">
                <Quote size={18} className="al-story-q" />
                <p className={long && !open ? 'is-clamped' : ''}>{r.quote}</p>
                {long && <button type="button" className="al-story-more" onClick={() => setOpenStory(open ? null : i)}>{open ? 'Show less' : 'Read more'}</button>}
                <footer>
                  <Photo person={r} size={36} />
                  <span><b>{r.name}</b><small>{isCampus(r.company) ? 'LPU learner' : r.company}</small></span>
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── give back + join ── */}
      <section className="al-section" id="join">
        <div className="al-join">
          <div className="al-join-copy">
            <h2>Help the next batch get where you are</h2>
            <p className="al-sub">Add yourself to the directory and choose how you'd like to give back.</p>
            <ul className="al-give">
              <li><Video size={18} /><span><b>Live workshops</b>Teach a session on what you use at work.</span></li>
              <li><Users size={18} /><span><b>Mentorship</b>Guide a few students through their placement year.</span></li>
              <li><Mic size={18} /><span><b>Interview insights</b>Share how your interviews went, round by round.</span></li>
            </ul>
          </div>

          <div className="al-form-card">
            {sent ? (
              <div className="al-sent">
                <span className="al-sent-icon"><Check size={22} /></span>
                <h3>Sent for verification</h3>
                <p>We'll check your details and add you to the directory within a few days.</p>
                <button type="button" className="al-btn is-ghost" onClick={() => setSent(false)}>Add someone else</button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h3>Add yourself to the directory</h3>
                {/* hidden from people; bots fill it */}
                <input className="al-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <label>Full name<input required name="name" autoComplete="name" maxLength={80} aria-invalid={!!fieldErrors.name} />{err('name')}</label>
                <label>LinkedIn profile<input required name="linkedin" type="url" placeholder="https://linkedin.com/in/…" maxLength={200} aria-invalid={!!fieldErrors.linkedin} />{err('linkedin')}</label>
                <div className="al-form-row">
                  <label>Company<input required name="company" autoComplete="organization" maxLength={80} aria-invalid={!!fieldErrors.company} />{err('company')}</label>
                  <label>Role<input name="role" autoComplete="organization-title" maxLength={80} /></label>
                </div>
                <label>Program you took
                  <select name="program" defaultValue="">
                    <option value="" disabled>Choose a program</option>
                    {PROGRAMS.map((p) => <option key={p}>{p}</option>)}
                  </select>
                </label>
                {formError && <p className="al-form-err" role="alert">{formError}</p>}
                <button type="submit" className="al-btn is-full" disabled={sending}>
                  {sending ? <><Loader2 size={16} className="al-spin" /> Sending…</> : <>Send for verification <ArrowUpRight size={16} /></>}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default AlumniPage;
