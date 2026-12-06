import { track } from '../utils/analytics';

/**
 * Waitlist page — analytics.
 *
 * Product: CipherSchools /waitlist (pre-launch sign-up).
 * Sections: hear_about (dropdown on the price guess card, right after joining).
 *
 * Tracking philosophy: learn which channels bring sign-ups, so launch spend
 * goes where students already are. The view fires once per session; the answer
 * carries the channel id and, for "Other", the learner's own words.
 */

const PAGE = 'waitlist';

/* ===== HEAR ABOUT ===== */
export const trackWaitlistHearAboutViewed = () => {
  track('cipherschools_waitlist_hear_about_viewed', { page: PAGE, section: 'hear_about', session_scope: true });
};
export const trackWaitlistHearAboutSubmitted = ({ source, otherText, referred }) => {
  track('cipherschools_waitlist_hear_about_submitted', {
    page: PAGE, section: 'hear_about', source, other_text: otherText || undefined, referred: !!referred
  });
};
