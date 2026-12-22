/* ══════════════════════════════════════════════════════════════
   Learner feedback about the platform. Separate from support tickets:
   no number, no status, no reply.
   DEMO: kept in localStorage. Swap saveFeedback for a real API later.
   ══════════════════════════════════════════════════════════════ */

const KEY = 'cs_dash_feedback';
export const SCALE = ['Poor', 'Okay', 'Good', 'Great', 'Excellent']; // 1 to 5

/* The survey, in order. `skip`: learners may not have used it yet.
   `module`: ask only when the learner's plan includes that module. */
export const QUESTIONS = [
  { id: 'overall', text: 'How is your overall experience on the platform?', required: true },
  { id: 'interface', text: 'How easy is the interface to use?' },
  { id: 'lectures', text: 'How are the lectures?', skip: true },
  { id: 'practice', text: 'How are the practice problems?', skip: true },
  { id: 'tests', text: 'How are the proctored tests?', skip: true },
  { id: 'systemDesign', text: 'How are the System Design tests?', skip: true, module: 'beyond-development' },
  { id: 'mock', text: 'How are the mock interviews?', skip: true },
  { id: 'kobi', text: 'How helpful is Kobi?', skip: true }
];
export const IMPROVE = ['Interface', 'Lectures', 'Practice', 'Tests', 'Mock interviews', 'Kobi', 'Nothing right now'];

const readAll = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

/* Entries: { id, at, plan, rating, answers, improve, message }. rating is the overall score;
   answers holds 1 to 5 per question id, or 'unused'. An id already saved is skipped. */
export const saveFeedback = (...entries) => {
  const all = readAll();
  const fresh = entries.filter((e) => !all.some((x) => x.id === e.id));
  if (!fresh.length) return;
  try { localStorage.setItem(KEY, JSON.stringify([...fresh, ...all].slice(0, 50))); } catch { /* storage blocked */ }
};
