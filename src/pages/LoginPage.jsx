import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, CheckCircle2, Lock, Mail, RotateCw, User, KeyRound } from 'lucide-react';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../data/demoAccounts';
import { signIn } from '../utils/auth';
import './LoginPage.css';

/* Forgot password (DEMO, no email is really sent):
   'forgot' asks for the email → 'sent' says a link went out *if* an account exists
   (never confirms whether it does) → the link opens /login?reset=<token> → 'reset'
   asks for the new password twice → 'reset-done'. Swap in the real API calls later. */
const RESET_LINK_TTL = '30 minutes';
const RESEND_WAIT = 30; // seconds before "Resend" works again
const MIN_PASSWORD = 8;

const LoginPage = () => {
  const [params] = useSearchParams();
  // 'login' | 'signup' | 'invite' | 'forgot' | 'sent' | 'reset' | 'reset-done'
  const [authMode, setAuthMode] = useState(() => (params.get('reset') ? 'reset' : params.get('forgot') ? 'forgot' : params.get('signup') ? 'signup' : 'login')); // ?signup=1 opens Sign Up (used by the waitlist email), ?forgot=1 the password reset (contact page)
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [wait, setWait] = useState(0); // resend countdown
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    inviteCode: '',
    rememberMe: true
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const main = authMode === 'login' || authMode === 'signup';

  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const switchMode = (mode) => { setError(''); setBusy(false); setAuthMode(mode); };
  const backToLogin = () => {
    if (params.get('reset')) navigate('/login', { replace: true });
    setNewPassword(''); setConfirmPassword(''); setShowPassword(false);
    switchMode('login');
  };
  const sendResetLink = () => {
    setBusy(true);
    setTimeout(() => { setBusy(false); setWait(RESEND_WAIT); setAuthMode('sent'); }, 700);
  };
  // DEMO: stands in for tapping the link inside the email
  const openResetLink = () => {
    navigate('/login?reset=demo-link', { replace: true });
    setNewPassword(''); setConfirmPassword('');
    switchMode('reset');
  };
  const longEnough = newPassword.length >= MIN_PASSWORD;
  const matches = confirmPassword.length > 0 && newPassword === confirmPassword;

  // DEMO: log in / sign up opens the dashboard — the paid one for a plan, else the preview
  const go = (result) => {
    if (!result.ok) { setError(result.error); setBusy(false); return; }
    // ?next= returns to the dashboard page that asked for login (dashboard paths only)
    const next = params.get('next') || '';
    setTimeout(() => navigate(/^\/dashboard\/[\w\-/]+(\?[\w=&-]*)?$/.test(next) ? next : '/dashboard'), 350);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (authMode === 'forgot') {
      if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) { setError('Enter a valid email address.'); return; }
      sendResetLink();
      return;
    }
    if (authMode === 'reset') {
      if (!longEnough) { setError(`Use at least ${MIN_PASSWORD} characters.`); return; }
      if (!matches) { setError('The two passwords don’t match.'); return; }
      setBusy(true);
      setTimeout(() => { setBusy(false); navigate('/login', { replace: true }); setAuthMode('reset-done'); }, 700);
      return;
    }
    if (authMode === 'invite') {
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
      return;
    }
    setBusy(true);
    go(signIn(formData.email, formData.password));
  };
  const fillDemo = (acc) => {
    setAuthMode('login');
    setError('');
    setFormData((f) => ({ ...f, email: acc.email, password: DEMO_PASSWORD }));
  };
  const googleSignIn = () => {
    setError('');
    if (!formData.email) { setError('Enter your email first, then continue with Google (demo).'); return; }
    setBusy(true);
    go(signIn(formData.email, '', { provider: 'google' }));
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="login-page-container">
      
      {/* Top Mobile/Header Bar */}
      <div className="login-top-bar">
        <Link to="/" className="login-back-link">
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
        <Link to="/" className="login-brand-logo">
          <img src="/cipherschools-logo.png" alt="CipherSchools" />
          <span className="logo-text">CipherSchools</span>
        </Link>
      </div>

      <div className="login-split-layout">
        
        {/* ═══════════════════════════════════════════════
            LEFT SIDE: THE CIPHERSCHOOLS STORY NEWSPAPER
            ═══════════════════════════════════════════════ */}
        <div className="login-left-panel">
          <div className="login-story-wrap">
            
            {/* The Daily Dispatch Story Newspaper Card */}
            <div className="login-newspaper-card">
              <div className="founder-story-content">
                
                {/* Editorial Masthead Header */}
                <div className="toi-masthead-wrapper">
                  <div className="toi-masthead-center">
                    <h2 className="toi-brand-title">THE DAILY DISPATCH</h2>
                  </div>

                  <div className="toi-nav-strip">
                    <div className="toi-nav-left">
                      <span className="toi-logo-badge">DAILY<span className="toi-plus">+</span></span>
                      <span className="toi-nav-item">Editorial</span>
                      <span className="toi-nav-item">Campus</span>
                      <span className="toi-nav-item">Innovation</span>
                      <span className="toi-nav-item">Technology</span>
                      <span className="toi-nav-item">Careers</span>
                    </div>
                    <div className="toi-nav-right">
                      <span className="toi-live-pill">🔴 Special Edition</span>
                    </div>
                  </div>
                </div>

                {/* Main Newspaper Body with Side Column */}
                <div className="newspaper-columns-grid">
                  <div className="newspaper-main-column">
                    <p className="founder-story-paragraph">
                      <span className="founder-drop-cap">S</span>ince <strong>2020</strong>, <strong>CipherSchools</strong> has been building more than a learning platform. We started by helping students learn <strong className="founder-text-highlight">practical skills</strong>, <strong className="founder-text-highlight">build projects</strong>, and <strong className="founder-text-highlight">prepare for their careers</strong>. Today, we work with <strong className="founder-highlight-univ">universities</strong> to strengthen <strong className="founder-text-highlight">learning, assessment, training, and career readiness</strong>—while continuing to support students beyond the classroom.
                    </p>
                    <p className="founder-story-paragraph founder-story-tagline">
                      <span className="story-tagline-highlight">Started in 2020. Still learning. Still building. Still growing.</span>
                    </p>
                    <div className="founder-signoff">
                      <span className="founder-name">Anurag</span>
                      <span className="founder-sep">—</span>
                      <span className="founder-role">Founder, CipherSchools</span>
                    </div>
                  </div>

                  {/* Blurred Right Newspaper Column Preview */}
                  <div className="newspaper-side-column-blur">
                    <div className="news-side-header">Recent post</div>
                    <div className="news-side-card">
                      <div className="news-side-avatar">
                        <span>🎓</span>
                      </div>
                      <div className="news-side-info">
                        <span className="news-side-date">2020 – 2026</span>
                        <h5 className="news-side-title">Campus Impact</h5>
                      </div>
                    </div>
                    <div className="news-side-dummy-lines">
                      <span className="dummy-line" style={{ width: '92%' }}></span>
                      <span className="dummy-line" style={{ width: '78%' }}></span>
                      <span className="dummy-line" style={{ width: '84%' }}></span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* ═══════════════════════════════════════════════
            RIGHT SIDE: AUTHENTICATION CONTAINER (Notion Style)
            ═══════════════════════════════════════════════ */}
        <div className="login-right-panel">
          <div className="login-card-inner">
            
            {/* Brand Header */}
            <div className="login-header-group">
              <Link to="/" className="login-logo-desktop">
                <img src="/cipherschools-logo.png" alt="CipherSchools Logo" />
                <span className="logo-title">CipherSchools</span>
              </Link>
              
              <h1 className="login-main-title">
                {authMode === 'login' && 'Welcome back'}
                {authMode === 'signup' && 'Create your account'}
                {authMode === 'invite' && 'Join with Invite Code'}
                {authMode === 'forgot' && 'Reset your password'}
                {authMode === 'sent' && 'Check your email'}
                {authMode === 'reset' && 'Set a new password'}
                {authMode === 'reset-done' && 'Password updated'}
              </h1>
              
              <p className="login-sub-text">
                {authMode === 'login' && 'Enter your credentials to access CipherSchools Eco-system'}
                {authMode === 'signup' && 'Start learning, practicing, and building production projects today.'}
                {authMode === 'invite' && 'Enter your university or campus cohort code to unlock access.'}
                {authMode === 'forgot' && 'Enter the email you use for CipherSchools and we’ll send you a link to reset your password.'}
                {authMode === 'sent' && <>If an account exists for <strong>{formData.email.trim()}</strong>, we’ve sent a link to reset your password.</>}
                {authMode === 'reset' && 'Choose a new password for your CipherSchools account.'}
                {authMode === 'reset-done' && 'Your password has been changed. Log in with your new password.'}
              </p>
            </div>

            {/* Auth Mode Tabs Toggle (only for log in / sign up) */}
            {main && (
              <div className="login-mode-tabs">
                <button 
                  type="button"
                  className={`login-tab-btn ${authMode === 'login' ? 'active' : ''}`}
                  onClick={() => setAuthMode('login')}
                >
                  Log In
                </button>
                <button 
                  type="button"
                  className={`login-tab-btn ${authMode === 'signup' ? 'active' : ''}`}
                  onClick={() => setAuthMode('signup')}
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Reset link sent: no form, just what happens next */}
            {authMode === 'sent' && (
              <div className="login-reset-note animate-fade-in">
                <ul>
                  <li>The link works for {RESET_LINK_TTL}.</li>
                  <li>Not in your inbox? Check spam or promotions.</li>
                </ul>
                <button type="button" className="login-submit-btn" onClick={openResetLink}>
                  <span>Open the reset link (demo)</span>
                  <ArrowRight size={17} />
                </button>
                <p className="login-reset-resend">
                  Didn’t get it?{' '}
                  <button type="button" onClick={sendResetLink} disabled={wait > 0 || busy}>
                    <RotateCw size={13} /> {busy ? 'Sending…' : wait > 0 ? `Resend in ${wait}s` : 'Resend link'}
                  </button>
                  <span aria-hidden="true">·</span>
                  <button type="button" onClick={() => switchMode('forgot')}>Use a different email</button>
                </p>
              </div>
            )}

            {/* Password changed */}
            {authMode === 'reset-done' && (
              <div className="login-reset-note is-done animate-fade-in">
                <button type="button" className="login-submit-btn" onClick={backToLogin}>
                  <span>Back to log in</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            )}

            {/* Form */}
            {authMode !== 'sent' && authMode !== 'reset-done' && (
            <form onSubmit={handleSubmit} className="login-form" noValidate={authMode === 'forgot' || authMode === 'reset'}>
              
              {/* Name (Sign Up only) */}
              {authMode === 'signup' && (
                <div className="login-input-group animate-fade-in">
                  <label className="login-input-label">Full Name</label>
                  <div className="login-input-wrap">
                    <User size={17} className="login-input-icon" />
                    <input 
                      type="text" 
                      placeholder="Sanskar Drolia" 
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              {(main || authMode === 'forgot') && (
                <div className="login-input-group">
                  <label className="login-input-label">Email Address</label>
                  <div className="login-input-wrap">
                    <Mail size={17} className="login-input-icon" />
                    <input 
                      type="email" 
                      placeholder="name@university.edu" 
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      autoFocus={authMode === 'forgot'}
                      required
                    />
                  </div>
                </div>
              )}

              {/* New password, twice (from the emailed link) */}
              {authMode === 'reset' && (
                <>
                  <div className="login-input-group">
                    <label className="login-input-label" htmlFor="login-new-pwd">New password</label>
                    <div className="login-input-wrap">
                      <Lock size={17} className="login-input-icon" />
                      <input
                        id="login-new-pwd" type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters"
                        value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" autoFocus required
                      />
                      <button type="button" className="login-pwd-toggle" onClick={() => setShowPassword(!showPassword)} title={showPassword ? 'Hide passwords' : 'Show passwords'}>
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div className="login-input-group">
                    <label className="login-input-label" htmlFor="login-confirm-pwd">Retype new password</label>
                    <div className="login-input-wrap">
                      <Lock size={17} className="login-input-icon" />
                      <input
                        id="login-confirm-pwd" type={showPassword ? 'text' : 'password'} placeholder="Type it again"
                        value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required
                      />
                    </div>
                  </div>
                  <ul className="login-pwd-rules" aria-live="polite">
                    <li className={longEnough ? 'is-ok' : ''}><Check size={13} /> At least {MIN_PASSWORD} characters</li>
                    <li className={matches ? 'is-ok' : ''}><Check size={13} /> Both passwords match</li>
                  </ul>
                </>
              )}

              {/* Password */}
              {main && (
                <div className="login-input-group">
                  <div className="login-label-row">
                    <label className="login-input-label">Password</label>
                    {authMode === 'login' && (
                      <a href="#forgot" className="login-forgot-link" onClick={(e) => { e.preventDefault(); switchMode('forgot'); }}>
                        Forgot password?
                      </a>
                    )}
                  </div>
                  <div className="login-input-wrap">
                    <Lock size={17} className="login-input-icon" />
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••••••" 
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      required
                    />
                    <button 
                      type="button" 
                      className="login-pwd-toggle" 
                      onClick={() => setShowPassword(!showPassword)}
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              )}

              {/* Invite Code Form (If Invite Mode Active) */}
              {authMode === 'invite' && (
                <div className="login-invite-box animate-fade-in">
                  <div className="login-input-group">
                    <label className="login-input-label">Invite Code</label>
                    <div className="login-input-wrap">
                      <KeyRound size={17} className="login-input-icon text-brand" />
                      <input 
                        type="text" 
                        placeholder="e.g. CIPHER-LPU-2026" 
                        value={formData.inviteCode}
                        onChange={(e) => handleInputChange('inviteCode', e.target.value.toUpperCase())}
                        required
                        className="invite-code-input"
                      />
                    </div>
                    <span className="invite-input-hint">
                      Issued by your university department or workshop mentor.
                    </span>
                  </div>

                  <div className="login-input-group" style={{ marginTop: '1rem' }}>
                    <label className="login-input-label">Email</label>
                    <div className="login-input-wrap">
                      <Mail size={17} className="login-input-icon" />
                      <input 
                        type="email" 
                        placeholder="student@campus.edu" 
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button type="submit" className="login-submit-btn" disabled={busy}>
                <span>
                  {busy && authMode === 'forgot' && 'Sending link…'}
                  {busy && authMode === 'reset' && 'Saving…'}
                  {busy && main && 'Signing you in…'}
                  {!busy && authMode === 'forgot' && 'Send reset link'}
                  {!busy && authMode === 'reset' && 'Update password'}
                  {!busy && authMode === 'login' && 'Log In to CipherSchools'}
                  {!busy && authMode === 'signup' && 'Create Free Account'}
                  {!busy && authMode === 'invite' && 'Verify & Join Cohort'}
                </span>
                <ArrowRight size={17} />
              </button>

              {error && <p className="login-error" role="alert">{error}</p>}

              {submitted && (
                <div className="login-feedback-toast animate-fade-in">
                  <CheckCircle2 size={16} />
                  <span>Request received. Redirecting to workspace...</span>
                </div>
              )}

            </form>
            )}

            {/* Social OAuth Providers (Placed below credentials) */}
            {main && (
              <>
                <div className="login-divider-row">
                  <span className="login-divider-line"></span>
                  <span className="login-divider-text">OR CONTINUE WITH</span>
                  <span className="login-divider-line"></span>
                </div>

                <div className="login-oauth-group">
                  <button type="button" className="login-oauth-btn google-oauth-btn" onClick={googleSignIn} disabled={busy}>
                    <svg className="oauth-svg-icon" viewBox="0 0 24 24" width="18" height="18">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                </div>
              </>
            )}

            {/* DEMO accounts: tap to fill the form */}
            {main && (
              <div className="login-demo">
                <p className="login-demo-title">Demo accounts <span>password: <code>{DEMO_PASSWORD}</code></span></p>
                <div className="login-demo-grid">
                  {DEMO_ACCOUNTS.map((a) => (
                    <button key={a.email} type="button" className={`login-demo-chip ${formData.email === a.email ? 'is-on' : ''}`} onClick={() => fillDemo(a)}>
                      <strong>{a.label}</strong>
                      <small>{a.email}</small>
                      <em>{a.note}</em>
                    </button>
                  ))}
                </div>
                <p className="login-demo-foot">Any other email opens the free preview dashboard.</p>
              </div>
            )}

            {/* Have an invite code label link (replaces big box) */}
            {main ? (
              <div className="login-invite-label-wrap">
                <button 
                  type="button" 
                  className="login-invite-label-btn"
                  onClick={() => setAuthMode('invite')}
                >
                  <KeyRound size={14} className="text-brand" />
                  <span>Have an invite code? <strong className="invite-action-text">Join with code &rarr;</strong></span>
                </button>
              </div>
            ) : authMode !== 'reset-done' && (
              <div className="login-invite-label-wrap">
                <button 
                  type="button" 
                  className="login-invite-label-btn"
                  onClick={backToLogin}
                >
                  <ArrowLeft size={14} className="text-brand" />
                  <span>{authMode === 'invite' ? 'Back to regular login' : 'Back to log in'}</span>
                </button>
              </div>
            )}

            <div className="login-terms-notice">
              By continuing, you agree to CipherSchools' <a href="#" onClick={(e) => e.preventDefault()}>Terms of Service</a> and <a href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>.
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
