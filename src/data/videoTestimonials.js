/* ──────────────────────────────────────────────────────────────
   Video testimonials: the vertical (9:16) row under the written
   ones on the landing page. One entry per student video.
     video  · an .mp4 path (e.g. /media/testimonials/devesh.mp4)
              or a YouTube Shorts / video id or link
     poster · a still for the card (optional; a YouTube video uses
              its own thumbnail when this is empty)
   An entry with no video yet shows its written quote and a
   "Video soon" tag instead of a play button.
   ────────────────────────────────────────────────────────────── */

export const VIDEO_TESTIMONIALS = [
  { name: 'Devesh Kumar Tripathi', meta: 'Selected at Accenture · 6.5 LPA', video: '', poster: '' },
  { name: 'Priyanka Patel', meta: 'Prepared for Accenture', video: '', poster: '' },
  { name: 'Aniket Pandey', meta: 'SQL practice', video: '', poster: '' },
  { name: 'Rohit Pandit', meta: 'Mock tests', video: '', poster: '' },
  { name: 'Shivansh Maurya', meta: 'Mock interviews', video: '', poster: '' }
];

// "abc123", "https://youtube.com/shorts/abc123", "https://youtu.be/abc123" → "abc123"; an .mp4 path → null
export const youtubeId = (v = '') => {
  if (!v || /\.(mp4|webm|mov)(\?|$)/i.test(v)) return null;
  const m = v.match(/(?:shorts\/|youtu\.be\/|[?&]v=|embed\/)([\w-]{6,})/);
  if (m) return m[1];
  return /^[\w-]{6,}$/.test(v) ? v : null;
};
