import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Eye, Pencil, SearchX } from 'lucide-react';
import DashboardActivity from './DashboardActivity';
import PrivateProfile from './PrivateProfile';
import { MODULES, isExtendedPlan, moduleForPlan } from '../data/learnerModules';
import { readProgress } from '../utils/learnerProgress';
import { findProfile, privateCard } from '../utils/publicProfile';
import './LearnerDashboardPage.css';

/* ══════════════════════════════════════════════════════════════
   Public learner profile — /u/:username
   My activity as a visitor sees it: read-only, no links into the
   dashboard. A private profile shows only the learner's name, username,
   headline and joined date, with an invitation to join. Its owner can
   open the full page with ?preview=1.
   ══════════════════════════════════════════════════════════════ */

const isDark = () => { try { return localStorage.getItem('cs_dash_theme') === 'dark'; } catch { return false; } };

const PublicProfile = ({ username, wantsPreview }) => {
  const [found] = useState(() => findProfile(username));
  const [progress] = useState(readProgress);
  const [dark] = useState(isDark);
  const isOwner = !!found?.isOwner;
  const visible = !!found && (found.profile.isPublic || (isOwner && wantsPreview));
  const profile = visible ? found.profile : null;
  const locked = found && !visible ? privateCard(found.profile) : null;
  const shown = profile || locked;
  const title = shown ? `${shown.name} (@${shown.username}) | CipherSchools` : 'Profile not found | CipherSchools';

  useEffect(() => {
    const before = document.title;
    document.title = title;
    return () => { document.title = before; };
  }, [title]);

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
            {!profile.isPublic && <p className="dx-pub-note" role="status"><Eye size={15} /> Preview of your public page. Your profile is private, so only you can see this.</p>}
            <DashboardActivity ctx={ctx} />
          </>
        ) : locked ? <PrivateProfile profile={locked} isOwner={isOwner} /> : (
          <section className="dx-pub-none">
            <SearchX size={26} aria-hidden="true" />
            <h1>Profile not found</h1>
            <p>No one has this username. Check the link and try again.</p>
            <Link to="/" className="dx-btn dx-btn-primary dx-btn-sm">Go to CipherSchools</Link>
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
