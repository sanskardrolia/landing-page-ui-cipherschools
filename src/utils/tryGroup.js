import { findModule, moduleUnlocked } from '../data/learnerModules';
import { getEnrollment } from './enrollment';
import { isPreviewOn } from './preview';

/* "Give it a try" on a public profile: where this visitor goes to practise a topic group.
   DSA and SQL open the free Practice lists. Development and System Design open their module:
   any plan that includes it, or the free preview (which has some of its questions open).
   Someone not logged in goes through login and lands on that page.
   Returns { to, locked }: a group the visitor's plan leaves out leads to the plans page. */
const TARGETS = {
  dsa: { to: '/dashboard/practice?track=DSA' },
  sql: { to: '/dashboard/practice?track=SQL' },
  dev: { to: '/dashboard/m/development?tab=practice', modId: 'development' },
  sd: { to: '/dashboard/m/beyond-development?tab=practice', modId: 'beyond-development' }
};

export const tryGroup = (groupId) => {
  const { to, modId } = TARGETS[groupId];
  const mine = getEnrollment();
  if (mine && modId && !moduleUnlocked(findModule(modId), mine.planId)) return { to: '/premium', locked: true };
  return { to: mine || isPreviewOn() ? to : `/login?next=${encodeURIComponent(to)}`, locked: false };
};
