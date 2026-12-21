import { MENTOR_CREDITS_INCLUDED } from './learnerModules';

/* Kobi A.I. credits included with each plan (Core's internal id is 'starter') */
export const KOBI_CREDITS = { starter: 10000, plus: 20000, compete: 40000 };

/* Free Starter plan (pricing page only): its Kobi credits */
export const FREE_KOBI_CREDITS = 1500;
const credits = (id) => KOBI_CREDITS[id].toLocaleString('en-IN');

/* Plan comparison, shared by the pricing page table and the dashboard plans pop-up.
   Columns: Core, Plus, Ultra. Each row: [label, note, values, ai?]
   true = included, false = not, a string = included with that detail. */
export const PLAN_COMPARE = [
  { group: 'Courses', rows: [
    ['Computer Fundamentals', 'OS, Networks, OOPs', [true, true, true]],
    ['DBMS', null, [true, true, true]],
    ['Data Structures & Algorithms', null, ['Core', 'Core + Advanced', 'Core + Advanced']],
    ['Full Stack Development', null, [false, 'MERN or JFS', 'MERN + JFS']],
    ['System Design', null, [false, true, true]],
    ['DevOps & Cloud Computing', null, [false, true, true]],
    ['Generative A.I.', null, [false, true, true]],
    ['Communication & Behavioural', null, [false, true, true]]
  ] },
  { group: 'Practice', rows: [
    ['Programming questions', null, ['120', '120', true]],
    ['SQL questions', null, ['200', '400', true]],
    ['DSA questions', 'Plus and Ultra add new questions every month', ['600', '1,200 + 20/mo', '2,000 + 30/mo']],
    ['Company tags on problems', null, [false, true, true]],
    ['HLD system design practice', null, [false, true, true]],
    ['Debugging practice', null, [false, true, true]],
    ['Feature development practice', null, [false, true, true]]
  ] },
  { group: 'Tests & interviews', rows: [
    ['Proctored tests', null, ['Generic', '+ Company', '+ Company']],
    ['A.I. mock interviews', null, ['Generic', '+ Company', '+ Company']],
    ['1:1 Mentorship', null, [false, false, `${MENTOR_CREDITS_INCLUDED} credits`]]
  ] },
  { group: 'Kobi, your A.I. companion', rows: [
    ['Kobi A.I. credits', 'Ask Kobi in lectures and practice', [credits('starter'), credits('plus'), credits('compete')], true]
  ] }
];

/* The free Starter column on the pricing page, by row label (missing = not included).
   'Limited access' / 'Limited' show as a tag. */
const LIMITED_ACCESS = 'Limited access';
export const FREE_COMPARE = {
  DBMS: LIMITED_ACCESS,
  'Data Structures & Algorithms': LIMITED_ACCESS,
  'Full Stack Development': LIMITED_ACCESS,
  'System Design': LIMITED_ACCESS,
  'Programming questions': '120',
  'SQL questions': '100',
  'DSA questions': '300',
  'HLD system design practice': 'Limited',
  'Debugging practice': 'Limited',
  'Feature development practice': 'Limited',
  'Kobi A.I. credits': FREE_KOBI_CREDITS.toLocaleString('en-IN')
};

/* Flat list of the same rows (older callers) */
export const PLAN_ROWS = PLAN_COMPARE.flatMap(({ rows }) => rows.map(([label, note, v]) => ({ label, note: note || undefined, v })));

/* Column of each plan id in PLAN_ROWS[].v (Core's internal id is 'starter') */
export const PLAN_COL = { starter: 0, plus: 1, compete: 2 };

/* Every subject, in every plan, is taught through these four pillars */
export const PILLARS = ['Lectures', 'Practice', 'Tests', 'A.I. Mock interviews'];
