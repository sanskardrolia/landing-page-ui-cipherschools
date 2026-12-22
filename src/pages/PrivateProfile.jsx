import { Link } from 'react-router-dom';
import { ArrowRight, Lock } from 'lucide-react';
import { ProfileHeader } from './DashboardProfile';

/* ══════════════════════════════════════════════════════════════
   What a visitor sees on /u/:username when the profile is private:
   who the learner is (privateCard fields only), a private notice, and
   an invitation to join CipherSchools.
   ══════════════════════════════════════════════════════════════ */

/* Small drawings, one per topic. Classes: l = line, f = soft block, a = accent line, af = accent block */
const TOPICS = [
  { title: 'System Design', art: (
    <>
      <path className="l" d="M44 36h26M94 30l22-14M94 42l22 14" />
      <rect className="f" x="18" y="25" width="26" height="22" rx="3" />
      <rect className="af" x="70" y="24" width="24" height="24" rx="3" />
      <rect className="f" x="116" y="6" width="26" height="20" rx="3" />
      <rect className="f" x="116" y="46" width="26" height="20" rx="3" />
    </>
  ) },
  { title: 'Feature Development', art: (
    <>
      <rect className="f" x="26" y="8" width="108" height="56" rx="3" />
      <path className="l" d="M26 20h108M36 32h34M36 41h26" />
      <circle className="d" cx="33" cy="14" r="1.8" /><circle className="d" cx="40" cy="14" r="1.8" />
      <rect className="af" x="36" y="49" width="24" height="8" rx="2" />
      <rect className="l" x="84" y="30" width="40" height="26" rx="2" />
    </>
  ) },
  { title: 'Debugging', art: (
    <>
      <path className="l" d="M38 12h50M38 24h70M38 48h58M38 60h36" />
      <rect className="as" x="20" y="29" width="120" height="14" rx="2" />
      <path className="a" d="M38 36h46" />
      <circle className="ad" cx="28" cy="36" r="3" />
      <path className="a" d="M122 36l4 4 7-8" />
    </>
  ) },
  { title: 'DSA', art: (
    <>
      <path className="l" d="M80 14L52 34M52 34L36 56M52 34l16 22M108 34l16 22" />
      <path className="a" d="M80 14l28 20-16 22" />
      <circle className="f" cx="52" cy="34" r="7" /><circle className="f" cx="36" cy="58" r="7" />
      <circle className="f" cx="68" cy="58" r="7" /><circle className="f" cx="124" cy="58" r="7" />
      <circle className="af" cx="80" cy="13" r="7" /><circle className="af" cx="108" cy="34" r="7" /><circle className="af" cx="92" cy="58" r="7" />
    </>
  ) },
  { title: 'AI-assisted coding', art: (
    <>
      <rect className="f" x="20" y="10" width="78" height="20" rx="3" />
      <path className="l" d="M29 20h46" />
      <rect className="as" x="46" y="38" width="94" height="26" rx="3" />
      <path className="a" d="M70 47h58M70 55h36" />
      <path className="ad" d="M58 44l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
    </>
  ) },
  { title: 'Mock interviews', art: (
    <>
      <rect className="f" x="20" y="10" width="56" height="52" rx="3" />
      <rect className="as" x="84" y="10" width="56" height="52" rx="3" />
      <circle className="l" cx="48" cy="29" r="7" /><path className="l" d="M34 52c2-9 26-9 28 0" />
      <path className="a" d="M98 32v8M105 26v20M112 30v12M119 24v24M126 33v6" />
    </>
  ) }
];

const PrivateProfile = ({ profile, isOwner }) => (
  <div className="dx-priv">
    {isOwner && (
      <p className="dx-pub-note" role="status">
        <Lock size={15} /> <span>This is what visitors see while your profile is private. <Link to="/dashboard/activity">Change in My activity</Link></span>
      </p>
    )}
    <h1 className="dx-priv-sr">{profile.name}'s profile</h1>
    <ProfileHeader ctx={{ publicView: profile, preview: false }} />

    <section className="dx-priv-lock">
      <span aria-hidden="true"><Lock size={18} /></span>
      <div>
        <h2>This profile is private</h2>
        <p>Practice activity, solved problems and certificates are hidden.</p>
      </div>
    </section>

    <section className="dx-priv-join" aria-labelledby="dx-priv-join-h">
      <div className="dx-priv-pitch">
        <h2 id="dx-priv-join-h">Make your own profile with CipherSchools</h2>
        <p>Practise the skills companies hire for, and let your profile show the work.</p>
        <Link to="/premium" className="dx-btn dx-btn-primary">Join CipherSchools <ArrowRight size={16} /></Link>
      </div>
      <ul className="dx-priv-topics" aria-label="What you can practise">
        {TOPICS.map(({ title, art }) => (
          <li key={title}>
            <svg viewBox="0 0 160 72" aria-hidden="true">{art}</svg>
            <strong>{title}</strong>
          </li>
        ))}
      </ul>
      <p className="dx-priv-more">and more</p>
    </section>
  </div>
);

export default PrivateProfile;
