import { CirclePlay, ClipboardCheck, Code2, Mic } from 'lucide-react';
import { TEST_UNLOCK_AT } from './learnerModules';
import { INTERVIEW_PASS_PCT } from './testBank';

/* ══════════════════════════════════════════════════════════════
   Troubleshoot page content: four areas, each with its common issues.
   Steps are plain strings, or { text, to, link } to add a link after
   the text. `device: true` offers the camera / mic check. `words` are
   extra search terms learners may type.
   Keep these in step with how the dashboard really behaves.
   ══════════════════════════════════════════════════════════════ */

const unlockPct = Math.round(TEST_UNLOCK_AT * 100);

const CAMERA_STEPS = [
  'Click the icon left of the web address and set Camera and Microphone to Allow.',
  'Close Zoom, Meet, Teams or anything else using the camera.',
  'On a laptop, check the camera shutter and any mic mute key.',
  'Reload the page, then check your device again.'
];

export const AREAS = [
  {
    id: 'lectures', label: 'Lectures', note: 'Video, sound, progress', Icon: CirclePlay,
    issues: [
      {
        id: 'video-wont-play', title: "The video won't play", words: 'loading stuck black screen blank buffering spinner',
        steps: [
          'Open another website to check your internet.',
          'Reload the page. Lectures you finished stay marked.',
          'Turn off your ad blocker or VPN for CipherSchools.',
          'Try the latest version of Chrome.'
        ]
      },
      {
        id: 'video-buffers', title: 'The video keeps buffering', words: 'slow lag stops pause internet quality',
        steps: [
          'Pause for a minute so the video can load ahead.',
          'Stop downloads and close other tabs playing video.',
          'Move closer to your Wi-Fi, or switch to mobile data.'
        ]
      },
      {
        id: 'no-sound', title: "There's no sound", words: 'audio volume mute hear headphones',
        steps: [
          'Check the volume button on the video itself.',
          'Right-click the browser tab and choose Unmute site if you see it.',
          'Check that your computer is using the right speaker or headphones.'
        ]
      },
      {
        id: 'not-marked-complete', title: "A lecture isn't marked complete", words: 'progress watched missing percentage lost',
        steps: [
          'A lecture completes itself only when it plays to the very end.',
          'Skipped the ending? Press Mark complete below the video.',
          'Progress is saved in your browser, so use the same browser and device.'
        ]
      }
    ]
  },
  {
    id: 'practice', label: 'Practice', note: 'Editor, workspace, submissions', Icon: Code2,
    issues: [
      {
        id: 'workspace-stuck', title: 'The workspace is stuck on setup', words: 'installing packages container loading development mern slow',
        steps: [
          'Setup usually takes 1 to 2 minutes. Refreshing starts it again, so give it that long first.',
          'Past 5 minutes? Press Back, then open the problem again.',
          'Turn off your ad blocker or VPN for CipherSchools.'
        ]
      },
      {
        id: 'code-wont-run', title: "My code won't run", words: 'output error console compile language',
        steps: [
          'Check that the language above the editor matches your code.',
          'Open the console below the editor to see the result.',
          'Reload the page. Your code is saved as you type.'
        ]
      },
      {
        id: 'code-missing', title: 'My code disappeared', words: 'lost deleted reset saved gone',
        steps: [
          'Code is saved separately for each language. Switch back to the one you used.',
          'It stays in the browser you wrote it in, and private windows forget it.',
          'Reset swaps your code for the starter code and cannot be undone.'
        ]
      },
      {
        id: 'not-solved', title: "A problem isn't marked solved", words: 'submission submit run count progress',
        steps: [
          'Run only checks the sample cases. Press Submit to count it.',
          'Open Submissions beside the problem to see if yours is listed.',
          'Go back to the problem list and look for Solved in the last column.'
        ]
      }
    ]
  },
  {
    id: 'mock', label: 'Mock interviews', note: 'Booking, camera, score', Icon: Mic,
    issues: [
      {
        id: 'cant-book', title: "I can't book an interview", words: 'locked slot unlock schedule',
        steps: [
          'Interviews open once every lecture they cover is watched.',
          'The interview card shows how many lectures are left.',
          { text: 'Finish those, then press Book a slot.', to: '/dashboard/content', link: 'Go to Content' }
        ]
      },
      { id: 'mock-camera', title: "My camera or mic isn't working", words: 'microphone video permission blocked allow webcam', device: true, steps: CAMERA_STEPS },
      {
        id: 'change-slot', title: 'I need a different time', words: 'reschedule cancel booking slot missed',
        steps: [
          'Open the Mock Interview tab in that module.',
          'Press Cancel booking on the interview card.',
          'Book a slot again and pick a new time.'
        ]
      },
      {
        id: 'mock-dropped', title: 'I got disconnected mid-interview', words: 'dropped internet network left call ended',
        steps: [
          'Check your internet, then reload the page.',
          'Go back to the Mock Interview tab and join from the same card.',
          "Can't get back in? Raise a ticket with the time it dropped."
        ]
      },
      {
        id: 'mock-score', title: 'My score is missing or low', words: 'result marks retake feedback pass certificate',
        steps: [
          'Your score shows on the interview card after the round.',
          `Under ${INTERVIEW_PASS_PCT}%? Press Book a retake on the same card.`,
          'If you attended and see no score, raise a ticket.'
        ]
      }
    ]
  },
  {
    id: 'tests', label: 'Proctored tests', note: 'Unlocking, camera, full screen', Icon: ClipboardCheck,
    issues: [
      {
        id: 'test-locked', title: 'My test is locked', words: 'unlock open stage launch',
        steps: [
          `Watch at least ${unlockPct}% of the lectures the test covers.`,
          'For module tests, attempt the previous stage first.',
          { text: 'The reason is written under the name of each locked test.', to: '/dashboard/content', link: 'Go to Content' }
        ]
      },
      { id: 'test-camera', title: "My camera or mic isn't detected", words: 'microphone webcam permission blocked allow', device: true, steps: CAMERA_STEPS },
      {
        id: 'fullscreen', title: 'It says I left full screen', words: 'fullscreen flagged tab switch warning proctoring',
        steps: [
          'Return to full screen straight away and carry on.',
          'Before a test, turn off notifications and close other apps.',
          'Tab switches and copy-paste are also monitored.',
          'If your computer caused it, raise a ticket with the time.'
        ]
      },
      {
        id: 'test-froze', title: 'The test froze or disconnected', words: 'crash hang internet power timer lost attempt submit',
        steps: [
          'Check your internet first. The timer keeps running.',
          'Still frozen? Note the time and take a photo of the screen.',
          "Raise a ticket with both. Don't use another attempt until we reply."
        ]
      },
      {
        id: 'test-score', title: 'My score is missing', words: 'result marks pending attempt retake',
        steps: [
          'Scores show in the Test tab, on the same row as the test.',
          'Reload the page if it still says Pending.',
          'No score after that? Raise a ticket with the test name.'
        ]
      }
    ]
  }
];

/* Ticket topics: the four areas above, plus what has no guide */
export const TICKET_TOPICS = [
  ...AREAS.map((a) => ({ id: a.id, label: a.label })),
  { id: 'billing', label: 'Payment or billing' },
  { id: 'account', label: 'Account or login' },
  { id: 'other', label: 'Something else' }
];

export const ALL_ISSUES = AREAS.flatMap((a) => a.issues.map((issue) => ({ ...issue, area: a })));
export const findArea = (id) => AREAS.find((a) => a.id === id) || null;
export const findIssue = (id) => ALL_ISSUES.find((i) => i.id === id) || null;

const words = (s) => s.toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
const SKIP = new Set(['the', 'my', 'is', 'a', 'an', 'i', 'it', 'to', 'not', 'in', 'on', 'of', 'and', 'or', 'for', 'isnt', 'cant', 'wont', 'dont', 'am', 'was', 'with', 'working', 'problem', 'issue']);

/* Best matches first. A longer sentence still matches on the words that count. */
export const searchIssues = (query) => {
  const typed = words(query);
  const useful = typed.filter((w) => !SKIP.has(w));
  const terms = useful.length ? useful : typed;
  if (!terms.length) return [];
  const ranked = ALL_ISSUES
    .map((issue) => {
      const title = words(issue.title);
      const rest = words(`${issue.words} ${issue.area.label}`);
      const hit = (list, t) => list.some((w) => w === t || (t.length > 2 && w.startsWith(t)) || (w.length > 3 && t.startsWith(w)));
      const score = terms.reduce((n, t) => n + (hit(title, t) ? 3 : hit(rest, t) ? 1 : 0), 0);
      return { issue, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  // Leave out weak matches when something fits much better
  return ranked.filter((x) => x.score * 2 >= ranked[0].score).map((x) => x.issue);
};
