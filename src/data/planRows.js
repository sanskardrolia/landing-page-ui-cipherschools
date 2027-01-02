/* Kobi A.I. credits included with each plan (Core's internal id is 'starter') */
export const KOBI_CREDITS = { starter: 8000, plus: 12000, compete: 40000 };

/* Free Starter plan (pricing page only): its Kobi credits */
export const FREE_KOBI_CREDITS = 1000;
const credits = (id) => KOBI_CREDITS[id].toLocaleString('en-IN');

/* Part of a subject is open to try; shown as a tag */
const LIMITED_ACCESS = 'Limited access';

/* Plan comparison, shared by the pricing page table and the dashboard plans pop-up.
   Columns: Core, Plus, Ultra. Each row: [label, note, values, ai?]
   true = included, false = not, a string = included with that detail. */
export const PLAN_COMPARE = [
  { group: 'Courses', rows: [
    ['Computer Fundamentals', 'OS, Networks, OOPs', [true, true, true]],
    ['DBMS', null, [true, true, true]],
    ['Data Structures & Algorithms', null, ['Core', 'Core + Advanced', 'Core + Advanced']],
    ['Full Stack Development', null, [LIMITED_ACCESS, 'MERN or JFS', 'MERN + JFS']],
    ['System Design', null, [LIMITED_ACCESS, true, true]],
    ['DevOps & Cloud Computing', null, [false, true, true]],
    ['Generative A.I.', null, [false, true, true]],
    ['Communication & Behavioural', null, [false, true, true]]
  ] },
  { group: 'Practice', rows: [
    ['Programming questions', null, ['120', '120', true]],
    ['SQL questions', null, ['200', '400', true]],
    ['DSA questions', 'Plus adds new questions every month', ['600', '1,200 + 20/mo', '2,000 + 30/mo']],
    ['Company tags on problems', null, [false, true, true]],
    ['HLD system design practice', null, [LIMITED_ACCESS, true, true]],
    ['Debugging practice', null, [LIMITED_ACCESS, true, true]],
    ['Feature development practice', null, [LIMITED_ACCESS, true, true]]
  ] },
  { group: 'Tests & interviews', rows: [
    ['Proctored tests', null, ['Generic', '+ Company', '+ Company']],
    ['A.I. mock interviews', null, ['Generic', '+ Company', '+ Company']]
  ] },
  { group: 'Kobi, your A.I. companion', rows: [
    ['Kobi A.I. credits', 'Ask Kobi in lectures and practice', [credits('starter'), credits('plus'), credits('compete')], true]
  ] }
];

/* What "Generic" and "+ Company" mean, behind the i button in the pricing table (by row label, then value) */
export const VALUE_INFO = {
  'Proctored tests': {
    Generic: {
      title: 'Generic tests',
      text: 'The questions are for general placement preparation and are not tied to any one company. They check your core concepts, problem solving and speed. Start here to build a strong base and find your weak topics.'
    },
    '+ Company': {
      title: 'Company-specific tests',
      text: 'The questions are curated around what top companies ask in their hiring tests. Topics and difficulty are chosen to match, so the real test feels familiar. You get all the generic tests as well.'
    }
  },
  'A.I. mock interviews': {
    Generic: {
      title: 'Generic mock interviews',
      text: 'The questions are for general interview preparation and are not tied to any one company. You practise explaining your approach, covering the core concepts and communicating clearly.'
    },
    '+ Company': {
      title: 'Company-specific mock interviews',
      text: 'The questions are curated around what top companies ask in their interviews. Use these rounds when you are preparing for a particular company. You get the generic interviews as well.'
    }
  }
};

/* The free Starter column on the pricing page, by row label (missing = not included).
   Core shows the same tag wherever it would otherwise be a dash. */
export const FREE_COMPARE = {
  DBMS: LIMITED_ACCESS,
  'Data Structures & Algorithms': LIMITED_ACCESS,
  'Full Stack Development': LIMITED_ACCESS,
  'System Design': LIMITED_ACCESS,
  'Programming questions': '120',
  'SQL questions': '100',
  'DSA questions': '300',
  'HLD system design practice': LIMITED_ACCESS,
  'Debugging practice': LIMITED_ACCESS,
  'Feature development practice': LIMITED_ACCESS,
  'Kobi A.I. credits': FREE_KOBI_CREDITS.toLocaleString('en-IN')
};

/* Flat list of the same rows (older callers) */
export const PLAN_ROWS = PLAN_COMPARE.flatMap(({ rows }) => rows.map(([label, note, v]) => ({ label, note: note || undefined, v })));

/* Column of each plan id in PLAN_ROWS[].v (Core's internal id is 'starter') */
export const PLAN_COL = { starter: 0, plus: 1, compete: 2 };

/* Every subject, in every plan, is taught through these four pillars */
export const PILLARS = ['Lectures', 'Practice', 'Tests', 'A.I. Mock interviews'];
