import { MENTOR_CREDITS_INCLUDED } from './learnerModules';

/* Kobi A.I. credits included with each plan (Core's internal id is 'starter') */
export const KOBI_CREDITS = { starter: 10000, plus: 20000, compete: 40000 };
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

/* Flat list of the same rows (older callers) */
export const PLAN_ROWS = PLAN_COMPARE.flatMap(({ rows }) => rows.map(([label, note, v]) => ({ label, note: note || undefined, v })));

/* Column of each plan id in PLAN_ROWS[].v (Core's internal id is 'starter') */
export const PLAN_COL = { starter: 0, plus: 1, compete: 2 };

/* Every subject, in every plan, is taught through these four pillars */
export const PILLARS = ['Lectures', 'Practice', 'Tests', 'A.I. Mock interviews'];
