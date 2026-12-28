import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MainPage from './pages/MainPage';
import UniversityPage from './pages/UniversityPage';
import LoginPage from './pages/LoginPage';
import GuideMePage from './pages/GuideMePage';
import PremiumPage from './pages/PremiumPage';
import CheckoutRedirect from './checkout/CheckoutRedirect';
import { CheckoutPage } from './checkout/CheckoutModal';
import LearnerDashboardPage from './pages/LearnerDashboardPage';
import FeedbackDrawer from './components/FeedbackDrawer';
import ResumePage from './pages/ResumePage';
import ResumeBuilderPage from './pages/ResumeBuilderPage';
import ResumeTemplatesPage from './pages/ResumeTemplatesPage';
import ResumeSavedPage from './pages/ResumeSavedPage';
import AtsCheckerPage from './pages/AtsCheckerPage';
import AtsLandingPage from './pages/AtsLandingPage';
import CompilerPage from './pages/CompilerPage';
import PracticePage from './pages/PracticePage';
import SplashScreen from './components/SplashScreen';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import './App.css';
import { WAITLIST_FIRST, waitlistSeen } from './waitlist/waitlistGate';

// /waitlist: standalone demo page in its own bundle (loaded only on that route)
const WaitlistPage = lazy(() => import('./waitlist/WaitlistPage'));
const AlumniPage = lazy(() => import('./alumni/AlumniPage'));
// /u/:username: a learner's public profile
const PublicProfilePage = lazy(() => import('./pages/PublicProfilePage'));
const AboutPage = lazy(() => import('./about/AboutPage'));
const ContactPage = lazy(() => import('./contact/ContactPage'));
const RefundPage = lazy(() => import('./contact/RefundPage'));

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showSplash, setShowSplash] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  useSmoothScroll();

  const isLoginPage = location.pathname === '/login';
  const isResumeBuilder = location.pathname.startsWith('/resume/builder');
  const hideFooter = isResumeBuilder;

  useEffect(() => {
    if (isLoginPage || location.pathname === '/guide-me' || location.pathname === '/guide' || location.pathname === '/practice' || location.pathname === '/premium' || location.pathname.startsWith('/premium/checkout') || location.pathname === '/feedback' || location.pathname === '/resume' || location.pathname === '/resume/templates' || location.pathname === '/online-compiler' || location.pathname === '/compiler' || location.pathname.startsWith('/resume/ats-checker')) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('section-revealed');
        }
      });
    }, { threshold: 0.12 });

    const timeout = setTimeout(() => {
      const sections = document.querySelectorAll('.section');
      sections.forEach(el => {
        if (!el.classList.contains('section-revealed')) {
          el.classList.add('section-hidden');
          observer.observe(el);
        }
      });
    }, 50);

    return () => {
      clearTimeout(timeout);
      observer.disconnect();
    };
  }, [location.pathname, isLoginPage]);

  // Allow replaying splash screen on demand
  useEffect(() => {
    const handleReplay = () => setShowSplash(true);
    window.addEventListener('replay-splash', handleReplay);
    return () => window.removeEventListener('replay-splash', handleReplay);
  }, []);

  // Global Feedback Drawer event listeners
  useEffect(() => {
    const handleOpenFeedback = () => setIsFeedbackOpen(true);
    const handleCloseFeedback = () => setIsFeedbackOpen(false);
    window.addEventListener('open-feedback-drawer', handleOpenFeedback);
    window.addEventListener('close-feedback-drawer', handleCloseFeedback);
    return () => {
      window.removeEventListener('open-feedback-drawer', handleOpenFeedback);
      window.removeEventListener('close-feedback-drawer', handleCloseFeedback);
    };
  }, []);

  // Handle direct navigation to /feedback
  useEffect(() => {
    if (location.pathname === '/feedback') {
      setIsFeedbackOpen(true);
      navigate('/', { replace: true });
    }
  }, [location.pathname, navigate]);

  if (isLoginPage) {
    return <LoginPage />;
  }

  // Waitlist first: the main link opens the waitlist once per visit; closing it comes back here
  if (WAITLIST_FIRST && location.pathname === '/' && !waitlistSeen()) {
    return <Navigate to={`/waitlist${location.search}`} replace />;
  }

  // Waitlist demo: full-screen, no site navbar/footer
  if (location.pathname === '/waitlist') {
    return <Suspense fallback={<div style={{ minHeight: '100vh', background: '#09090B' }} />}><WaitlistPage /></Suspense>;
  }

  // Checkout is full-screen (own top bar, no site navbar/footer)
  if (location.pathname === '/checkout') {
    return <CheckoutPage />;
  }

  // Learner dashboard is full-screen (own course sidebar); it self-guards on a paid enrollment
  if (location.pathname === '/dashboard' || location.pathname.startsWith('/dashboard/')) {
    return <LearnerDashboardPage />;
  }

  // Public learner profile: its own light top bar, no site navbar/footer
  if (location.pathname.startsWith('/u/')) {
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
        <Routes><Route path="/u/:username" element={<PublicProfilePage />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>
      </Suspense>
    );
  }

  return (
    <>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      <FeedbackDrawer isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
      <div className="app-container">
        <Navbar />
        <main>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/courses" element={<Navigate to="/premium" replace />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/premium" element={<PremiumPage />} />
            {/* Old checkout links go to /checkout */}
            <Route path="/premium/checkout/:planSlug" element={<CheckoutRedirect />} />
            <Route path="/premium/checkout/:planSlug/payment" element={<CheckoutRedirect />} />
            <Route path="/guide-me" element={<GuideMePage />} />
            <Route path="/guide" element={<GuideMePage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/resume/templates" element={<ResumeTemplatesPage />} />
            <Route path="/resume/builder" element={<ResumeBuilderPage />} />
            <Route path="/resume/saved" element={<ResumeSavedPage />} />
            <Route path="/ats-checker" element={<Navigate to="/resume/ats-checker" replace />} />
            <Route path="/ats-checker/scan" element={<Navigate to="/resume/ats-checker/scan" replace />} />
            <Route path="/resume/ats-checker" element={<AtsLandingPage />} />
            <Route path="/resume/ats-checker/scan" element={<AtsCheckerPage />} />
            <Route path="/online-compiler" element={<CompilerPage />} />
            <Route path="/compiler" element={<Navigate to="/online-compiler" replace />} />
            <Route path="/university" element={<UniversityPage />} />
            <Route path="/about-us" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><AboutPage /></Suspense>} />
            <Route path="/about" element={<Navigate to="/about-us" replace />} />
            <Route path="/contact" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><ContactPage /></Suspense>} />
            <Route path="/contact/refund" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><RefundPage /></Suspense>} />
            <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
            <Route path="/alumni" element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><AlumniPage /></Suspense>} />
            <Route path="/*" element={<MainPage />} />
          </Routes>
        </main>
        {/* The editor keeps the navbar and sidebar but has no footer */}
        {!hideFooter && <Footer />}
      </div>
    </>
  );
}

export default App;
