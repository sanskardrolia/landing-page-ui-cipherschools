import { track } from '../utils/analytics';

/**
 * Waitlist page — analytics.
 *
 * Product: CipherSchools /waitlist (pre-launch sign-up).
 * Sections: hear_about (pop-up right after Join, before the price guess; required).
 *
 * Tracking philosophy: learn which channels bring sign-ups, so launch spend
 * goes where students already are. The view fires once per session; the answer
 * carries the channel id (instagram · linkedin · whatsapp · email · other) and,
 * for "other", the place picked from its dropdown (detail).
 */

const PAGE = 'waitlist';

/* ===== HEAR ABOUT ===== */
export const trackWaitlistHearAboutViewed = () => {
  track('cipherschools_waitlist_hear_about_viewed', { page: PAGE, section: 'hear_about', session_scope: true });
};
export const trackWaitlistHearAboutSubmitted = ({ source, detail, referred }) => {
  track('cipherschools_waitlist_hear_about_submitted', {
    page: PAGE, section: 'hear_about', source, detail: detail || undefined, referred: !!referred
  });
};
