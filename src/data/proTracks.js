/* Practice › Pro: each entry is one subject area's practice, shown on its own page (see ProView) */
export const PRO_TRACKS = {
  programming: { label: 'Programming Pro', path: '/dashboard/practice/programming-pro', moduleId: 'computer-fundamentals', subjects: ['oops-programming-language'],
    blurb: 'Unit-wise programming & OOPs practice', pitch: 'Unit-wise MCQ sets on OOPs and language internals, with progress tracked unit by unit.' },
  dsa: { label: 'DSA Pro', path: '/dashboard/practice/dsa-pro', moduleId: 'dsa', subjects: null,
    blurb: 'Module-wise DSA problems, unit by unit', pitch: 'Unit-wise DSA problems with company tags, Problem of the Day and the coding workspace.' },
  sql: { label: 'SQL Pro', path: '/dashboard/practice/sql-pro', moduleId: 'computer-fundamentals', subjects: ['database-management-system'],
    blurb: 'SQL queries and DBMS practice, unit by unit', pitch: 'Unit-wise SQL query problems with company tags and the SQL workspace, plus DBMS MCQ sets.' }
};
export const PRO_ORDER = ['programming', 'dsa', 'sql'];
