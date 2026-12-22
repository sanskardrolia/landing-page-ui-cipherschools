import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award, Building2, CalendarDays, Check, Code2, Copy, ExternalLink, Eye, GitBranch, Globe, Link2, Lock, MapPin, Pencil
} from 'lucide-react';
import PublicCertificate from './PublicCertificate';
import { githubUrl, loadProfile, safeUrl, saveProfile, skillList, validateProfile } from '../utils/publicProfile';
import { whenLabel } from '../utils/practiceAttempts';

/* ══════════════════════════════════════════════════════════════
   Learner profile blocks around My activity, and on /u/:username:
   ProfileHeader  who they are, links, skills + Private / Public switch
   ProfileSolved  System Design, Development and DSA problems solved
   ProfileProof   certificates and recent solves; a visitor opens a
                  certificate in a view-only pop-up
   Email, phone, plan and payments are never part of the profile.
   ══════════════════════════════════════════════════════════════ */

const initialsOf = (name) => name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const fmt = (n) => n.toLocaleString('en-IN');
const FIELDS = [
  { key: 'username', label: 'Username', placeholder: 'your-name', max: 24 },
  { key: 'headline', label: 'Headline', placeholder: 'Final-year CSE student, learning full stack', max: 90 },
  { key: 'location', label: 'Location', placeholder: 'City, State', max: 60 },
  { key: 'skills', label: 'Skills', placeholder: 'Java, React, SQL', max: 160, hint: 'Separate with commas, up to 10' },
  { key: 'github', label: 'GitHub', placeholder: 'Username or link', max: 120 },
  { key: 'website', label: 'Website', placeholder: 'yourname.dev', max: 160 }
];

export const ProfileHeader = ({ ctx }) => {
  const { enrollment, publicView } = ctx;
  const [saved, setSaved] = useState(() => publicView || loadProfile(enrollment));
  const [form, setForm] = useState(null); // open while editing
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const canEdit = !publicView && !ctx.preview;
  const errors = form ? validateProfile(form, enrollment) : {};

  const save = (patch) => {
    const next = saveProfile(enrollment, patch);
    setFailed(!next);
    if (next) setSaved(next);
    return !!next;
  };
  const submit = (e) => {
    e.preventDefault();
    if (Object.keys(errors).length) return;
    if (save(Object.fromEntries(FIELDS.map((f) => [f.key, form[f.key].trim()])))) setForm(null);
  };
  const path = `/u/${saved.username}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked: the link is on screen to copy by hand */ }
  };

  const skills = skillList(saved.skills);
  const links = [
    { label: 'LinkedIn', href: safeUrl(saved.linkedin), Icon: Link2 },
    { label: 'GitHub', href: githubUrl(saved.github), Icon: GitBranch },
    { label: 'Website', href: safeUrl(saved.website), Icon: Globe }
  ].filter((l) => l.href);
  const joined = new Date(saved.paidAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });

  return (
    <section className="dx-act-card dx-pf" aria-label="Profile">
      <div className="dx-pf-main">
        <span className="dx-acct-avatar" aria-hidden="true">{initialsOf(saved.name)}</span>
        <div className="dx-pf-who">
          <div className="dx-pf-name">
            <h2>{saved.name}</h2>
            {!ctx.preview && <span>@{saved.username}</span>}
          </div>
          {saved.headline
            ? <p className="dx-pf-headline">{saved.headline}</p>
            : canEdit && !form && <p className="dx-pf-headline is-empty">Add a headline so visitors know what you do.</p>}
          <ul className="dx-pf-facts">
            {saved.college && <li><Building2 size={14} /> {saved.college}{saved.passoutYear && `, ${saved.passoutYear}`}</li>}
            {saved.location && <li><MapPin size={14} /> {saved.location}</li>}
            {!ctx.preview && <li><CalendarDays size={14} /> Joined {joined}</li>}
            {links.map(({ label, href, Icon }) => (
              <li key={label}><a href={href} target="_blank" rel="noopener noreferrer nofollow"><Icon size={14} /> {label}</a></li>
            ))}
          </ul>
          {skills.length > 0 && <ul className="dx-pf-skills" aria-label="Skills">{skills.map((s) => <li key={s}>{s}</li>)}</ul>}
          {canEdit && !form && (
            <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => setForm(saved)}><Pencil size={14} /> Edit profile</button>
          )}
        </div>
      </div>

      {canEdit && (
        <div className="dx-pf-vis">
          <strong id="dx-pf-vis-h">Who can see this page</strong>
          <div className="dx-act-filters" role="radiogroup" aria-labelledby="dx-pf-vis-h">
            {[{ on: false, label: 'Private', Icon: Lock }, { on: true, label: 'Public', Icon: Globe }].map(({ on, label, Icon }) => (
              <button key={label} type="button" role="radio" aria-checked={saved.isPublic === on} className={saved.isPublic === on ? 'active' : ''}
                style={{ '--f': on ? 'var(--ok)' : 'var(--muted)' }} onClick={() => saved.isPublic !== on && save({ isPublic: on })}>
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>
          <p role="status">{saved.isPublic ? 'Anyone with the link can see it.' : 'Visitors see only your name, username, headline and joined date.'} Your email, phone and plan are never shown.</p>
          {saved.isPublic ? (
            <>
              <code className="dx-pf-url">{window.location.host}{path}</code>
              <div className="dx-pf-vis-btns">
                <button type="button" className="dx-btn dx-btn-primary dx-btn-sm" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy link'}</button>
                <a className="dx-btn dx-btn-ghost dx-btn-sm" href={path} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> View</a>
              </div>
            </>
          ) : (
            <div className="dx-pf-vis-btns">
              {[['', 'Private view'], ['?preview=1', 'Public view']].map(([query, label]) => (
                <a key={label} className="dx-btn dx-btn-ghost dx-btn-sm" href={`${path}${query}`} target="_blank" rel="noopener noreferrer"
                  onClick={(e) => { if (!save({})) e.preventDefault(); }}><ExternalLink size={14} /> {label}</a>
              ))}
            </div>
          )}
          {failed && <p className="dx-pf-error" role="alert">Couldn't save. Your browser is blocking storage.</p>}
        </div>
      )}

      {form && (
        <form className="dx-pf-form" onSubmit={submit} noValidate>
          <div className="dx-pf-fields">
            {FIELDS.map((f) => (
              <label key={f.key} className={`dx-acct-field ${errors[f.key] ? 'has-error' : ''}`}>
                <span className="dx-acct-label">{f.label}</span>
                <input type="text" value={form[f.key]} maxLength={f.max} placeholder={f.placeholder} aria-invalid={!!errors[f.key]}
                  onChange={(e) => setForm((v) => ({ ...v, [f.key]: f.key === 'username' ? e.target.value.toLowerCase().replace(/\s/g, '-') : e.target.value }))} />
                {errors[f.key] ? <small>{errors[f.key]}</small> : f.hint && <span className="dx-pf-hint">{f.hint}</span>}
              </label>
            ))}
          </div>
          <div className="dx-pf-form-foot">
            <p>
              Name, college and LinkedIn come from <Link to="/dashboard/account">My Account</Link>.
              {saved.isPublic && form.username !== saved.username && ' Changing your username breaks links you have already shared.'}
            </p>
            <div className="dx-acct-actions">
              <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="dx-btn dx-btn-primary dx-btn-sm" disabled={Object.keys(errors).length > 0}>Save profile</button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
};

/* Ring: one arc per part, each as long as its share of all problems in the card */
const R = 52;
const SolvedRing = ({ done, total, parts }) => (
  <div className="dx-pf-ring">
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r={R} className="is-track" />
      {parts.map((p, i) => p.done > 0 && (
        <circle key={p.title} cx="60" cy="60" r={R} className={p.tone} pathLength="1"
          strokeDasharray={`${p.done / total} 1`} strokeDashoffset={-parts.slice(0, i).reduce((a, x) => a + x.done, 0) / total} />
      ))}
    </svg>
    <p><strong>{fmt(done)}</strong><span>of {fmt(total)}</span></p>
  </div>
);

/* Three cards; Development splits by kind of work, the others by difficulty */
const CARDS = [
  { id: 'sd', title: 'System Design problems solved' },
  { id: 'dev', title: 'Development problems solved', byPart: true },
  { id: 'dsa', title: 'DSA problems solved' }
];
const PART_TONE = { 'Feature Development': 'dx-pf-feature', Debugging: 'dx-pf-debug' };

export const ProfileSolved = ({ groups }) => {
  // A plan without Development or System Design shows only what it includes
  const cards = CARDS.map((c) => ({ ...c, group: groups.find((g) => g.id === c.id) })).filter((c) => c.group);
  return (
    <div className="dx-pf-row" style={{ '--cards': cards.length }}>
      {cards.map(({ id, title, byPart, group }) => {
        const parts = byPart
          ? group.parts.map((p) => ({ ...p, tone: PART_TONE[p.title] }))
          : group.levels.map((l) => ({ ...l, tone: `dx-fp-lv-${l.title.toLowerCase()}` }));
        return (
          <section key={id} className="dx-act-card">
            <h3>{title}</h3>
            <div className="dx-pf-solved">
              <SolvedRing done={group.done} total={group.total} parts={parts} />
              <ul className="dx-pf-levels">
                {parts.map((p) => (
                  <li key={p.title}>
                    <span className={p.tone}>{p.title}</span>
                    <span><strong>{fmt(p.done)}</strong>/{fmt(p.total)}</span>
                    <span className={`dx-pf-bar ${p.tone}`} aria-hidden="true"><i style={{ width: `${(p.done / p.total) * 100}%` }} /></span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}
    </div>
  );
};

const shortDate = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const ProfileProof = ({ stats, certs, pub, name }) => {
  const [open, setOpen] = useState(null); // certificate a visitor is viewing
  return (
  <div className="dx-pf-row is-two">
    <section className="dx-act-card">
      <h3>Recently solved</h3>
      {stats.recent.length > 0 ? (
        <ul className="dx-pf-list">
          {stats.recent.map((p) => (
            <li key={p.id}>
              <Code2 size={16} aria-hidden="true" />
              <span className="dx-pf-list-t">{pub ? p.title : <Link to={p.to}>{p.title}</Link>}<small>{p.from}</small></span>
              <span className={`dx-fp-lv-${p.level.toLowerCase()}`}>{p.level}</span>
              <time dateTime={p.at}>{whenLabel(p.at)}</time>
            </li>
          ))}
        </ul>
      ) : <p className="dx-muted dx-small">No problems solved yet.</p>}
    </section>

    <section className="dx-act-card">
      <h3>Certificates</h3>
      {certs.length > 0 ? (
        <ul className="dx-pf-list">
          {certs.map((cert) => {
            const { mod, date, serial, sample } = cert;
            const row = (
              <>
                <Award size={16} aria-hidden="true" />
                <span className="dx-pf-list-t">{pub ? mod.title : <Link to="/dashboard/certificates">{mod.title}</Link>}<small>{serial}</small></span>
                {sample && <span className="dx-cert-sample">Sample</span>}
                <time>{shortDate(date)}</time>
              </>
            );
            return pub
              ? <li key={serial} className="is-open"><button type="button" aria-haspopup="dialog" onClick={() => setOpen(cert)}>{row}<span className="dx-pf-view"><Eye size={14} aria-hidden="true" /> View</span></button></li>
              : <li key={serial}>{row}</li>;
          })}
        </ul>
      ) : <p className="dx-muted dx-small">No certificates yet.</p>}
    </section>
    {open && <PublicCertificate cert={open} name={name} onClose={() => setOpen(null)} />}
  </div>
  );
};
