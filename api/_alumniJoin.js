/* Shared logic for POST /api/alumni-join: the "Add yourself to the directory"
   form on /alumni. Checks the entry, then appends it as a row to the alumni
   Google Sheet through an Apps Script web app (see docs/alumni-join-sheet.gs).
   Used by api/alumni-join.js on Vercel and by the dev server in vite.config.js.
   Files starting with "_" in /api are not routes on Vercel.

   Env vars (Vercel → Settings → Environment Variables):
     ALUMNI_SHEET_WEBHOOK  the Apps Script web app URL (…/exec)
     ALUMNI_SHEET_SECRET   any long random string; the same value goes in the script */

export const PROGRAMS = ['Competitive Programming', 'Java Full Stack', 'Machine Learning & Data Science', 'Advance Java', 'Programming using Python', 'React JS', 'IoT and Robotics', 'Deep Learning', 'Other'];

const LINKEDIN = /^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^/?#\s]{2,100}\/?(\?[^\s]*)?$/i;

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
// a cell starting with = + - @ would run as a formula in Sheets
const cell = (v) => (/^[=+\-@]/.test(v) ? `'${v}` : v);

export const checkEntry = (body) => {
  const entry = {
    name: clean(body?.name, 80),
    linkedin: clean(body?.linkedin, 200),
    company: clean(body?.company, 80),
    role: clean(body?.role, 80),
    program: clean(body?.program, 60)
  };
  const errors = {};
  if (entry.name.length < 2) errors.name = 'Enter your full name.';
  if (!/^https?:\/\//i.test(entry.linkedin) && entry.linkedin) entry.linkedin = `https://${entry.linkedin}`;
  if (!LINKEDIN.test(entry.linkedin)) errors.linkedin = 'Use your LinkedIn profile link, like linkedin.com/in/your-name.';
  if (!entry.company) errors.company = 'Enter where you work.';
  if (entry.program && !PROGRAMS.includes(entry.program)) entry.program = 'Other';
  return { entry, errors };
};

/* → { status, body } */
export const handleAlumniJoin = async (body, env, { dev = false } = {}) => {
  // bots fill the hidden "website" field; pretend it worked
  if (body?.website) return { status: 200, body: { ok: true } };

  const { entry, errors } = checkEntry(body);
  if (Object.keys(errors).length) return { status: 400, body: { ok: false, errors } };

  const { ALUMNI_SHEET_WEBHOOK: url, ALUMNI_SHEET_SECRET: secret } = env;
  if (!url || !secret) {
    if (dev) {
      console.log('[alumni-join] no ALUMNI_SHEET_WEBHOOK set, entry not saved:', entry);
      return { status: 200, body: { ok: true, dev: true } };
    }
    return { status: 503, body: { ok: false, error: 'Sign-ups are closed for a moment. Please try again later.' } };
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret,
        row: [new Date().toISOString(), ...[entry.name, entry.linkedin, entry.company, entry.role, entry.program].map(cell), 'Pending']
      }),
      signal: AbortSignal.timeout(10000)
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.ok) throw new Error(out.error || `sheet answered ${res.status}`);
    return { status: 200, body: { ok: true } };
  } catch (err) {
    console.error('[alumni-join] could not save entry:', err.message);
    return { status: 502, body: { ok: false, error: "We couldn't send that just now. Please try again." } };
  }
};
