import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Eye, Lock, Pencil } from 'lucide-react';
import DashboardActivity from './DashboardActivity';
import { MODULES, isExtendedPlan, moduleForPlan } from '../data/learnerModules';
import { readProgress } from '../utils/learnerProgress';
import { findProfile } from '../utils/publicProfile';
import './LearnerDashboardPage.css';

/* ══════════════════════════════════════════════════════════════
   Public learner profile — /u/:username
   My activity as a visitor sees it: read-only, no links into the
   dashboard. A private profile and an unknown username look the same
   to a visitor. The owner can open a private one with ?preview=1.
   ══════════════════════════════════════════════════════════════ */

const isDark = () => { try { return localStorage.getItem('cs_dash_theme') === 'dark'; } catch { return false; } };

const PublicProfile = ({ username, wantsPreview }) => {
  const [found] = useState(() => findProfile(username));
  const [progress] = useState(readProgress);
  const [dark] = useState(isDark);
  const isOwner = !!found?.isOwner;
  const visible = !!found && (found.profile.isPublic || (isOwner && wantsPreview));
  const profile = visible ? found.profile : null;

  useEffect(() => {
    const before = document.title;
    document.title = profile ? `${profile.name} (@${profile.username}) | CipherSchools` : 'Profile not available | CipherSchools';
    return () => { document.title = before; };
  }, [profile]);

  const ctx = profile && {
    planId: profile.planId, devTrack: profile.devTrack, extended: isExtendedPlan(profile.planId),
    enrollment: { paidAt: profile.paidAt }, progress, preview: false, publicView: profile,
    modules: MODULES.map((m) => moduleForPlan(m, profile.planId, profile.devTrack))
  };

  return (
    <div className={`dx dx-pub ${dark ? '' : 'dx-light'}`}>
      <header className="dx-pub-top">
        <div>
          <Link to="/" className="dx-pub-brand"><img src="/cipherschools-logo.png" alt="" width="28" height="28" /> CipherSchools</Link>
          {isOwner
            ? <Link to="/dashboard/activity" className="dx-btn dx-btn-ghost dx-btn-sm"><Pencil size={14} /> Edit profile</Link>
            : <Link to="/practice" className="dx-btn dx-btn-primary dx-btn-sm">Start practising</Link>}
        </div>
      </header>
      <main className="dx-pub-main">
        {profile ? (
          <>
            {!profile.isPublic && <p className="dx-pub-note" role="status"><Eye size={15} /> Preview. This profile is private, so only you can see it.</p>}
            <DashboardActivity ctx={ctx} />
          </>
        ) : (
          <section className="dx-pub-none">
            <Lock size={26} aria-hidden="true" />
            <h1>This profile isn't available</h1>
            <p>{isOwner ? 'Your profile is private. Make it public from My activity to share this link.' : 'It may be private, or the link may be wrong.'}</p>
            <Link to={isOwner ? '/dashboard/activity' : '/'} className="dx-btn dx-btn-primary dx-btn-sm">{isOwner ? 'Open My activity' : 'Go to CipherSchools'}</Link>
          </section>
        )}
      </main>
    </div>
  );
};

const PublicProfilePage = () => {
  const { username } = useParams();
  const [params] = useSearchParams();
  return <PublicProfile key={username} username={username} wantsPreview={params.get('preview') === '1'} />;
};

export default PublicProfilePage;
