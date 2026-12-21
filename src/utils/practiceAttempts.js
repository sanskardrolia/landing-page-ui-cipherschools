/* Practice attempts per item (MCQ sets and coding problems), for the "Last attempted" column.
   Stored as { [itemId]: { n, last } } — n attempts, last = ISO time of the latest one.
   Coding submissions saved before this log existed are read from the submissions store. */
const KEY = 'cs_practice_attempts';
const SUBS_KEY = 'cs_demo_submissions';
const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };

export const recordAttempt = (itemId) => {
  try {
    const all = readJSON(KEY);
    const prev = all[itemId] || { n: 0 };
    all[itemId] = { n: prev.n + 1, last: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch { /* storage off */ }
};

/* Every item's attempts, read once per render of a list */
export const readAttempts = () => {
  const log = readJSON(KEY);
  const subs = readJSON(SUBS_KEY);
  const out = { ...log };
  Object.entries(subs).forEach(([id, list]) => {
    if (!out[id] && Array.isArray(list) && list.length) out[id] = { n: list.length, last: list[0].at };
  });
  return out;
};

/* "Today", "Yesterday", "3 days ago", "12 Dec" */
export const whenLabel = (iso, now = new Date()) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((day(now) - day(d)) / 86400000);
  if (days <= 0) {
    const mins = Math.round((now - d) / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins} min ago`;
    return `${Math.round(mins / 60)}h ago`;
  }
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(d.getFullYear() !== now.getFullYear() ? { year: 'numeric' } : {}) });
};

/* Practice items logged in the dashboard activity (one entry per solve / mark as done), as
   { [itemId]: { n, last } } with last = noon of the latest day. Fills in items solved before
   the attempts log existed, so every solved row can say how often and when. */
export const attemptsFromActivity = (activity = {}) => {
  const out = {};
  Object.entries(activity).forEach(([day, d]) => {
    (d?.items || []).forEach(({ k, id }) => {
      if (k !== 'practice' || !id) return;
      const at = `${day}T12:00:00`;
      const prev = out[id];
      out[id] = { n: (prev?.n || 0) + 1, last: !prev || at > prev.last ? at : prev.last };
    });
  });
  return out;
};

/* The attempts log, topped up from activity: the larger count and the later time win */
export const mergeAttempts = (log, fromActivity) => {
  const out = { ...fromActivity };
  Object.entries(log).forEach(([id, a]) => {
    const b = out[id];
    out[id] = !b ? a : { n: Math.max(a.n, b.n), last: new Date(a.last) > new Date(b.last) ? a.last : b.last };
  });
  return out;
};
