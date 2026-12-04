import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Check, Copy, ExternalLink, Share2, Target } from 'lucide-react';
import { CHECKIN_LADDER, linkedInComposeUrl, linkedInTag } from '../utils/cipherCoins';

/* Shared CipherCoins pieces: coin, check-in dots, level badge, mission row */

export const Coin = ({ size = 18 }) => (
  <span className="dx-coin" style={{ width: size, height: size, fontSize: size * 0.54 }} aria-hidden="true">C</span>
);

/* The 7-day check-in cycle as small dots (done · today · ahead) */
export const CheckinDots = ({ coins, onDark }) => {
  const done = coins.checkedToday ? coins.ladderPos + 1 : coins.ladderPos;
  return (
    <ol className={`dx-ckd ${onDark ? 'on-dark' : ''}`} aria-label={`Check-in day ${done} of ${CHECKIN_LADDER.length}`}>
      {CHECKIN_LADDER.map((amt, i) => (
        <li key={i} className={i < done ? 'is-done' : ''} title={`Day ${i + 1}: +${amt}`}>
          <span>{i < done ? <Check size={11} strokeWidth={3} /> : i + 1}</span>
        </li>
      ))}
    </ol>
  );
};

/* Level badge: a shield with the number and a LEVEL ribbon; grey until reached */
export const LevelBadge = ({ level, state = 'passed', size = 64 }) => (
  <span className={`dx-lvb is-${state}`} style={{ '--s': `${size}px` }} aria-hidden="true">
    <span className="dx-lvb-shield"><span>{level}</span></span>
    <span className="dx-lvb-ribbon">LEVEL</span>
  </span>
);

/* LinkedIn's "in" mark, drawn plainly (lucide has no brand icons) */
const InMark = () => <span className="dx-ms-in" aria-hidden="true">in</span>;
const MISSION_ICONS = { signin: <CalendarCheck size={16} />, potd: <Target size={16} />, linkedin: <InMark /> };

export const MissionRow = ({ m, onClaim, onGo, onAction }) => {
  const [open, setOpen] = useState(false);
  return (
  <>
  <div className={`dx-ms is-${m.status}`}>
    {m.icon && <span className="dx-ms-ico">{m.status === 'claimed' ? <Check size={15} strokeWidth={2.6} /> : MISSION_ICONS[m.icon]}</span>}
    <span className="dx-ms-text">
      <strong>{m.title}</strong>
      <small>{m.desc}</small>
      {m.total > 1 && m.status === 'open' && (
        <span className="dx-ms-prog">
          <span className="dx-ms-bar" aria-hidden="true"><span style={{ width: `${Math.round((m.done / m.total) * 100)}%` }} /></span>
          <em>{m.done}/{m.total}</em>
        </span>
      )}
    </span>
    <span className="dx-ms-reward">+{m.reward} <Coin size={13} /></span>
    {m.status === 'ready' && <button type="button" className="dx-ms-cta is-claim" onClick={() => onClaim(m)}>Claim</button>}
    {m.status === 'claimed' && <span className="dx-ms-cta is-claimed"><Check size={14} /> Done</span>}
    {m.status === 'open' && (m.action && onAction
      ? <button type="button" className={`dx-ms-cta is-act ${open ? 'is-on' : ''}`} onClick={() => setOpen((v) => !v)} aria-expanded={open}><Share2 size={14} /> Share</button>
      : m.to
        ? <Link to={m.to} className="dx-ms-cta is-go" onClick={onGo} aria-label={`Go: ${m.title}`}><ArrowRight size={15} /></Link>
        : <span className="dx-ms-cta is-claimed">—</span>)}
  </div>
  {m.action === 'linkedin' && m.status === 'open' && open && <LinkedInPost m={m} onSubmit={onAction} />}
  {m.action === 'linkedin' && m.postUrl && (
    <a className="dx-li-done" href={m.postUrl} target="_blank" rel="noopener noreferrer">{linkedInTag(m.day)} · view post <ExternalLink size={12} /></a>
  )}
  </>
  );
};

/* LinkedIn mission, step by step: copy the day's tag → post on LinkedIn → paste the post link */
const LinkedInPost = ({ m, onSubmit }) => {
  const tag = linkedInTag(m.day);
  const [url, setUrl] = useState('');
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(tag); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ }
  };
  const submit = (e) => {
    e.preventDefault();
    setError(onSubmit(url));
  };
  return (
    <form className="dx-li" onSubmit={submit} noValidate>
      <ol>
        <li>
          <span className="dx-li-n">1</span>
          <span>Post today's progress on LinkedIn with <b className="dx-li-tag">{tag}</b></span>
          <button type="button" className="dx-li-mini" onClick={copy}>{copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy tag</>}</button>
          <a className="dx-li-mini" href={linkedInComposeUrl(m.day)} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} /> Open LinkedIn</a>
        </li>
        <li>
          <span className="dx-li-n">2</span>
          <span>Paste the link to your post</span>
        </li>
      </ol>
      <div className={`dx-li-field ${error ? 'has-error' : ''}`}>
        <input type="url" inputMode="url" value={url} onChange={(e) => { setUrl(e.target.value); setError(null); }}
          placeholder="https://www.linkedin.com/posts/…" aria-label="LinkedIn post link" aria-invalid={!!error} />
        <button type="submit" className="dx-ms-cta is-claim">Submit</button>
      </div>
      {error && <p className="dx-li-err" role="alert">{error}</p>}
    </form>
  );
};

