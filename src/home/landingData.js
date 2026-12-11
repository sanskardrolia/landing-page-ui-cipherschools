/* ══════════════════════════════════════════════════════════════
   Content for the home page (src/home/Landing.jsx).
   Layout follows docs/landing-redesign-codeant-analysis.md.
   ══════════════════════════════════════════════════════════════ */

/* Trust: companies our students work at. Each shows its mark (a file in
   /public/logos/companies, or a Simple Icons glyph from react-icons/si) with its
   name beside it; companies whose only logo is a wordmark show just the name.
   Same companies as the site's "placed at" strip (components/PlacedLogos.jsx):
   keep this to companies students have actually been placed at. */
export const COMPANY_LOGOS = [
  { name: 'Google', si: 'SiGoogle', color: '#4285F4' },
  { name: 'Microsoft', mark: 'ms' },
  { name: 'Amazon' },
  { name: 'Flipkart', src: '/logos/companies/flipkart.svg' },
  { name: 'Goldman Sachs', si: 'SiGoldmansachs', color: '#7399C6' },
  { name: 'Atlassian', si: 'SiAtlassian', color: '#0052CC' },
  { name: 'D. E. Shaw' },
  { name: 'Uber', si: 'SiUber', color: '#000000' },
  { name: 'Razorpay', si: 'SiRazorpay', color: '#0C2451' },
  { name: 'Myntra', src: '/logos/companies/myntra-mark.svg' },
  { name: 'Swiggy', si: 'SiSwiggy', color: '#FC8019' },
  { name: 'Dream11' },
  { name: 'Zomato', si: 'SiZomato', color: '#E23744' },
  { name: 'Freshworks', src: '/logos/companies/freshworks-mark.svg' },
  { name: 'PhonePe', si: 'SiPhonepe', color: '#5F259F' },
  { name: 'Paytm', si: 'SiPaytm', color: '#00BAF2' },
  { name: 'Zerodha', si: 'SiZerodha', color: '#387ED1' },
  { name: 'Ola' },
  { name: 'Postman', si: 'SiPostman', color: '#FF6C37' },
  { name: 'Capgemini', src: '/logos/companies/capgemini-mark.svg' },
  { name: 'Zoho', si: 'SiZoho', color: '#E42527' },
  { name: 'Cognizant' },
  { name: 'Intuit', si: 'SiIntuit', color: '#236CFF' },
  { name: 'CRED' }
];

/* Same figures as the rest of the site */
export const NUMBERS = [
  { value: '1,20,000+', label: 'Learners' },
  { value: '30k+', label: 'Certificates issued' },
  { value: '20k+', label: 'Campus tests conducted' },
  { value: '300+', label: 'Senior tech mentors' }
];

/* How it works: one card per part of the platform, in the order a student goes
   through it (learn, practise, test, interview), then rewards that keep them going.
   The For Students menu in the navbar follows the same order.
   visual: a PlatformCanvas id, or 'development' (debugging + system design). */
export const FEATURES = [
  { id: 'kobi', eyebrow: 'At every step · Kobi', title: 'Not a chatbot. Your companion.', text: 'We built Kobi, your A.I. companion, into every step of your learning: lectures, practice, proctored tests and mock interviews.',
    points: ['Quizzes and explains in lectures', 'Hints in practice, never answers', 'Shows where you lost marks'],
    cta: { label: 'Try Kobi free' }, visual: 'kobi-journey' },
  { id: 'lectures', eyebrow: 'Step 1 · Lecture', title: 'Learn each concept in order', text: 'Short lectures, one unit at a time. Kobi explains any part again, or quizzes you before you move on.',
    points: ['Hand-curated order', 'Notes with every lecture', 'Kobi re-explains and quizzes you'],
    cta: { label: 'Watch a free lecture' }, visual: 'buddy' },
  { id: 'dsa', eyebrow: 'Step 2 · Practice · DSA', title: 'Solve DSA right after you learn it', text: 'Problems for every unit, tagged with the companies that ask them. Stuck? Kobi gives a hint, never the answer.',
    points: ['1,200+ company-tagged problems', 'Problem of the Day', 'Hints from Kobi, not answers'],
    cta: { label: 'Open DSA practice', to: '/practice' }, visual: 'practice' },
  { id: 'development', eyebrow: 'Step 2 · Practice · Development', title: 'Build and debug like on the job', text: 'Build features from a spec, fix failing code and design systems. When a test fails, ask Kobi for a hint.',
    points: ['Feature tasks from a spec', 'Debug failing code', 'HLD and LLD practice'],
    cta: { label: 'Try a debugging problem' }, visual: 'development' },
  { id: 'tests', eyebrow: 'Step 3 · Proctored test', title: 'Sit a real OA before the real OA', text: 'A timed, proctored test after every subject, so the first one never counts. Kobi then shows where you lost marks.',
    points: ['Fullscreen, webcam and mic on', 'Score the moment you submit', 'Kobi breaks down every mistake'],
    cta: { label: 'Take a sample test' }, visual: 'proctored' },
  { id: 'interview', eyebrow: 'Step 4 · Mock interview', title: 'Face an interviewer, not a mirror', text: 'DSA, system design, full stack and HR rounds, any time. Kobi marks every answer and tells you what to fix.',
    points: ['Start anytime, no booking', 'Company-specific rounds', 'Feedback from Kobi on every answer'],
    cta: { label: 'Start a mock interview' }, visual: 'interview' },
  { id: 'rewards', eyebrow: 'Every day · Rewards', title: 'Show up daily, earn as you go', text: 'Daily missions, weekly targets and streaks earn CipherCoins, so the journey becomes a habit. Referrals earn wallet cash.',
    points: ['Daily missions', 'Weekly practice targets', '₹250 wallet cash per referral'],
    cta: { label: 'See your missions' }, visual: 'rewards-dash' }
];

/* Why: what goes wrong with how most students prepare today (the problem the plan answers) */
export const WHY_POINTS = [
  { title: 'A little lecture, a little practice', text: 'A video here, a few problems there. Nothing connects, so the concept fades before you use it.' },
  { title: 'Never sat a proctored test', text: 'Your first timed, webcam-on test is the real online assessment.' },
  { title: 'Interview practice in front of a mirror', text: 'Or a friend, who may cheer you on or quietly compete. Neither shows your gaps, so you walk in unsure.' }
];

/* Meet Kobi: why he is part of the plan (the back-story), then what he does for you */
export const KOBI_STORY = [
  'Over the years, we kept seeing the same thing. Students started strong, then a busy week turned into a missed month. The lectures were never the hard part. Staying consistent was.',
  'So we built Kobi into your learning journey. Not another tool to open, but a companion who walks the whole plan with you, from your first lecture to your last mock round.'
];
export const KOBI_HELPS = ['Talk to Kobi any time', 'Reminds you to show up', 'Tracks your progress', 'Supports every step'];
export const KOBI_LINES = [
  "Hi, I'm Kobi, your companion.",
  "I'm not a chatbot. I have feelings, I have emotions, and I have you.",
  "Let's learn and grow together.",
  'Tap me again. I like it.'
];

/* FAQ shown on home (pricing questions come from the pricing page) */
export const HOME_FAQS = [
  { q: 'Is CipherSchools free?', a: 'The practice problems, resume builder, ATS checker and online compiler are free. You can also try about 30% of the paid course content before buying.' },
  { q: 'Do I need a card to start?', a: 'No. Starting free needs no payment details. You only pay when you choose a plan.' },
  { q: 'Who is this for?', a: 'College students preparing for internships and placements, from first year to final year, with or without a CS background.' },
  { q: 'How do I earn a certificate?', a: 'Watch 80% of the lectures, solve 80% of the practice, average 70% in each subject\'s tests and score 70% in the mock interview.' }
];

/* Home footer link columns (real routes only) */
export const FOOTER_LINKS = [
  { title: 'Learn', links: [
    { label: 'Plans and pricing', to: '/premium' },
    { label: 'DSA practice', to: '/practice' },
    { label: 'Guide me', to: '/guide-me' },
    { label: 'Online compiler', to: '/online-compiler' }
  ] },
  { title: 'Careers', links: [
    { label: 'Resume builder', to: '/resume' },
    { label: 'ATS checker', to: '/resume/ats-checker' },
    { label: 'For universities', to: '/university' }
  ] },
  { title: 'Company', links: [
    { label: 'About us', to: '/about-us' },
    { label: 'Alumni', to: '/alumni' }
  ] }
];
