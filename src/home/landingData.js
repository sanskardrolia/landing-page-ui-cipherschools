/* ══════════════════════════════════════════════════════════════
   Content for the home page (src/home/Landing.jsx).
   Layout follows docs/landing-redesign-codeant-analysis.md.
   ══════════════════════════════════════════════════════════════ */

/* Trust: companies our students work at (logos in /public/logos/companies) */
export const COMPANY_LOGOS = [
  { name: 'Flipkart', src: '/logos/companies/flipkart.svg' },
  { name: 'D. E. Shaw', src: '/logos/companies/deshaw.svg' },
  { name: 'Dream11', src: '/logos/companies/dream11.svg' },
  { name: 'Myntra', src: '/logos/companies/myntra-mark.svg' },
  { name: 'Freshworks', src: '/logos/companies/freshworks-mark.svg' },
  { name: 'Ola', src: '/logos/companies/ola.svg' },
  { name: 'Cognizant', src: '/logos/companies/cognizant.svg' },
  { name: 'Capgemini', src: '/logos/companies/capgemini-mark.svg' }
];

/* Same figures as the rest of the site */
export const NUMBERS = [
  { value: '1,20,000+', label: 'Learners' },
  { value: '30k+', label: 'Certificates issued' },
  { value: '20k+', label: 'Campus tests conducted' },
  { value: '300+', label: 'Senior tech mentors' }
];

/* How it works: one card per part of the platform, one short line each.
   visual: a PlatformCanvas id, or 'development' (debugging + system design). */
export const FEATURES = [
  { id: 'dsa', eyebrow: 'Practice · DSA', title: 'DSA problems tagged by company', text: 'Problems for every unit, tagged with the companies that ask them.',
    points: ['1,200+ problems', 'Problem of the Day', 'Hints from Freddy A.I.'],
    cta: { label: 'Open DSA practice', to: '/practice' }, visual: 'practice' },
  { id: 'development', eyebrow: 'Practice · Development', title: 'Build features, fix bugs, design systems', text: 'Work like you will on the job: from a spec, on failing code, under load.',
    points: ['Feature tasks from a spec', 'Debug failing code', 'HLD and LLD practice'],
    cta: { label: 'Try a debugging problem' }, visual: 'development' },
  { id: 'tests', eyebrow: 'Proctored tests', title: 'Timed tests scored like a real OA', text: 'A proctored test after every subject. Average 70% to count toward your certificate.',
    points: ['Fullscreen lock-down', 'Webcam and mic checks', 'Score the moment you submit'],
    cta: { label: 'Take a sample test' }, visual: 'proctored' },
  { id: 'interview', eyebrow: 'Mock interviews', title: 'A.I. mock interviews with feedback', text: 'DSA, system design, full stack and HR, with marks on every answer.',
    points: ['Start anytime, no booking', 'Company-specific rounds', 'Score 70% to pass'],
    cta: { label: 'Start a mock interview' }, visual: 'interview' },
  { id: 'lectures', eyebrow: 'Lectures', title: 'Short lectures, when you need the why', text: 'Watch, then ask Freddy A.I. to quiz you or explain it again.',
    points: ['Hand-curated order', 'Notes with every lecture', 'Quick quizzes'],
    cta: { label: 'Watch a free lecture' }, visual: 'buddy' },
  { id: 'rewards', eyebrow: 'Rewards', title: 'Daily missions that earn CipherCoins', text: 'Missions, weekly targets and streaks earn coins. Referrals earn wallet cash.',
    points: ['Daily missions', 'Weekly practice targets', '₹250 wallet cash per referral'],
    cta: { label: 'See your missions' }, visual: 'coins' }
];

/* Takes less than a minute to start */
export const START_STEPS = [
  { title: 'Open the dashboard', text: 'Start as a guest in one click.' },
  { title: 'Pick a module', text: 'About 30% of every module is open to try.' },
  { title: 'Watch and practise', text: 'First lecture, then its problems right away.' }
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
