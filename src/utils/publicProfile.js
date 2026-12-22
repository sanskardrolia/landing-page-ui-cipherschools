import { getEnrollment } from './enrollment';

/* ──────────────────────────────────────────────────────────────
   Public learner profile: /u/:username
   DEMO: saved in this browser only, one record per account email, so a
   public link opens only on this device. Replace load/save/find with the
   real profile API; the server must check username uniqueness and, for a
   private profile, return only the privateCard fields to anyone but its owner.
   A record never holds the learner's phone. The email is only the storage
   key and is never handed to the public page.
   ────────────────────────────────────────────────────────────── */

const KEY = 'cs_public_profiles';
const EMPTY = { isPublic: false, username: '', headline: '', location: '', skills: '', github: '', website: '' };

const readAll = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const writeAll = (all) => { try { localStorage.setItem(KEY, JSON.stringify(all)); return true; } catch { return false; } };
const keyOf = (enrollment) => (enrollment?.learner?.email || 'me').trim().toLowerCase();

export const slugify = (s = '') => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24).replace(/-+$/, '');
const usernameFree = (username, key, all = readAll()) => !Object.entries(all).some(([k, r]) => k !== key && r.username === username);

/* Username to start with: the learner's name, numbered if another account here has it */
const suggestUsername = (enrollment) => {
  const slug = slugify(enrollment?.learner?.name);
  const base = slug.length >= 3 ? slug : 'learner';
  const key = keyOf(enrollment);
  let name = base;
  for (let i = 2; !usernameFree(name, key); i++) name = `${base}-${i}`;
  return name;
};

/* What the public page needs from the account: never the email or phone */
const accountFields = ({ learner = {}, planId, devTrack, paidAt }) => ({
  name: learner.name?.trim() || 'Learner', college: learner.college || '', passoutYear: learner.passoutYear || '',
  linkedin: learner.linkedin || '', planId, devTrack, paidAt
});

export const loadProfile = (enrollment) => {
  const saved = readAll()[keyOf(enrollment)] || {};
  return { ...EMPTY, username: saved.username || suggestUsername(enrollment), ...saved, ...accountFields(enrollment) };
};

/* Returns the saved record, or null when the browser blocks storage */
export const saveProfile = (enrollment, patch) => {
  const next = { ...loadProfile(enrollment), ...patch };
  return writeAll({ ...readAll(), [keyOf(enrollment)]: next }) ? next : null;
};

/* Account edits and plan changes flow into an existing profile */
export const syncProfile = (enrollment) => {
  if (readAll()[keyOf(enrollment)]) saveProfile(enrollment, {});
};

/* All that a private profile shows to visitors */
export const privateCard = ({ name, username, headline, paidAt }) => ({ name, username, headline, paidAt });

/* { profile, isOwner } for a username, or null when nobody has it */
export const findProfile = (username = '') => {
  const wanted = username.toLowerCase();
  const mine = getEnrollment();
  const hit = Object.entries(readAll()).find(([, r]) => r.username === wanted);
  if (!hit) {
    // The owner's profile before they have saved anything on it
    const own = mine && loadProfile(mine);
    return own?.username === wanted ? { profile: own, isOwner: true } : null;
  }
  return { profile: hit[1], isOwner: !!mine && keyOf(mine) === hit[0] };
};

/* Links people type ("github.com/me") as a safe web address, or '' */
export const safeUrl = (value = '') => {
  const v = value.trim();
  if (!v) return '';
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`);
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') ? url.href : '';
  } catch { return ''; }
};
export const githubUrl = (value = '') => {
  const v = value.trim().replace(/^@/, '');
  return /^[a-z\d-]+$/i.test(v) ? `https://github.com/${v}` : safeUrl(v);
};

export const skillList = (skills = '') => [...new Set(skills.split(',').map((s) => s.trim()).filter(Boolean))].slice(0, 10);

export const validateProfile = (f, enrollment) => {
  const e = {};
  if (!/^[a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])$/.test(f.username)) e.username = 'Use 3 to 24 small letters, numbers or hyphens';
  else if (!usernameFree(f.username, keyOf(enrollment))) e.username = 'This username is taken';
  if (f.github.trim() && !githubUrl(f.github)) e.github = 'Enter a GitHub username or link';
  if (f.website.trim() && !safeUrl(f.website)) e.website = 'Enter a valid link';
  return e;
};
