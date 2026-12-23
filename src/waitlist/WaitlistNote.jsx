import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import CipherWord from './CipherWord';
import WaitlistJoinForm from './WaitlistJoinForm';

/* The waitlist's join screen as a founder's note: a serif title, the letter on a paper
   card with stickers on its edges (Anurag's photo and the logo up top, pixel fire and
   pixel code at the bottom), and an "Experience now" button under the signature and under the video.
   On wide screens the title and Anurag's video sit in a sticky left column while the note scrolls on the right.
   Both buttons open the new CipherSchools homepage. */

const ExperienceCta = ({ className = '' }) => (
  <Link to="/" className={`wl-cta ${className}`}>Experience now <ArrowRight size={17} aria-hidden="true" /></Link>
);

// pixel art: one string per row, '.' is empty, every other letter is a colour in its FILL
const FIRE = {
  fill: { R: '#E8590C', O: '#F3912E', Y: '#FFD08A' },
  rows: [
    '.....R......',
    '.....RR.....',
    '....RRR.....',
    '....RROR....',
    '..R.ROOR....',
    '..RRROORR.R.',
    '.RRROOOORRR.',
    '.RROOYOOORR.',
    'RROOYYYOOORR',
    'RROOYYYYOORR',
    'RROOYYYYOORR',
    '.RROOYYOORR.',
    '..RROOOORR..',
    '...RRRRRR...',
  ],
};
const CODE = {
  fill: { K: '#1F1B2E', O: '#F3912E' },
  rows: [
    '..........OO......',
    '....K.....OO.K....',
    '...KK....OO..KK...',
    '..KK.....OO...KK..',
    '.KK.....OO.....KK.',
    'KK......OO......KK',
    '.KK....OO......KK.',
    '..KK...OO.....KK..',
    '...KK.OO.....KK...',
    '....K.OO.....K....',
    '.....OO...........',
  ],
};

// one rect per run of same-coloured pixels, under it the same run grown in white,
// so the art reads as a die-cut sticker
const runsOf = (rows) => rows.flatMap((row, y) => {
  const out = [];
  for (let x = 0; x < row.length;) {
    let w = 1;
    while (row[x + w] === row[x]) w += 1;
    if (row[x] !== '.') out.push({ x, y, w, c: row[x] });
    x += w;
  }
  return out;
});

const PixelSticker = ({ art, className }) => {
  const runs = runsOf(art.rows);
  const w = art.rows[0].length;
  const h = art.rows.length;
  return (
    <svg className={`wl-note-sticker ${className}`} viewBox={`-2 -2 ${w + 4} ${h + 4}`} aria-hidden="true">
      {runs.map((r) => <rect key={`w${r.x}-${r.y}`} x={r.x - 1.2} y={r.y - 1.2} width={r.w + 2.4} height="3.4" rx="0.8" fill="#fff" />)}
      {runs.map((r) => <rect key={`c${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w + 0.02} height="1.02" fill={art.fill[r.c]} />)}
    </svg>
  );
};

const VIDEO_ID = 'xS-MENVaxyE';

// YouTube loads only on click: a poster and a play button until then (no YouTube scripts or cookies up front)
const NoteVideo = () => {
  const [playing, setPlaying] = useState(false);
  const [poster, setPoster] = useState(`https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`);
  return (
    <div className="wl-video-frame">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0&modestbranding=1`}
          title="A note from Anurag, Founder, CipherSchools"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button type="button" className="wl-video-poster" onClick={() => setPlaying(true)} aria-label="Play the video: A note from Anurag">
          {/* maxres isn't made for every video: fall back to the always-there hq poster */}
          <img src={poster} alt="" onError={() => setPoster(`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`)} />
          <span className="wl-video-play"><Play size={26} fill="currentColor" /></span>
        </button>
      )}
    </div>
  );
};

const WaitlistNote = ({ invite, referral }) => (
  <main className="wl-letter">
    <div className="wl-letter-grid">
    {/* wide screens: title above the note on the right, video in place on the left; phones: title and join form, video, note */}
    <header className="wl-letter-head">
      <p className="wl-letter-kicker">A note from Anurag, Founder, CipherSchools</p>
      <h1 className="wl-letter-title">We owe you an apology. <span>We&rsquo;ve kept something from you for far too long.</span></h1>
      <WaitlistJoinForm referral={referral} />
    </header>

    <aside className="wl-video">
      <NoteVideo />
      <div className="wl-video-actions">
        <ExperienceCta />
      </div>
    </aside>

    <article className="wl-paper">
      <img className="wl-note-sticker is-face" src="/anurag-sticker.webp" alt="Anurag, Founder of CipherSchools" width="312" height="323" />
      <span className="wl-note-sticker is-logo" aria-hidden="true"><img src="/cipherschools-logo.png" alt="" /></span>
      <PixelSticker art={FIRE} className="is-fire" />
      <PixelSticker art={CODE} className="is-code" />

      {invite}

      <p>And we probably should have talked about this sooner.</p>
      <p><b><CipherWord text="H&*K" /> The Rank. <CipherWord text="K%^tCode" delay={14} />. And 300+ coding problems might not be enough to crack your next technical interview.</b></p>
      <p>7 years ago, we started CipherSchools to make quality tech education accessible and help students build careers in technology.</p>
      <p>Since then, we&rsquo;ve seen thousands of students learn programming, grind DSA, build projects and prepare for placements.</p>
      <p>But the industry didn&rsquo;t stand still.</p>
      <p>We&rsquo;ve moved from Stack Overflow to ChatGPT. Developers are now building with AI assistants, reviewing generated code, debugging applications and making architectural decisions.</p>
      <p>Hiring expectations are changing too.</p>

      <blockquote className="wl-paper-pull">The problem isn&rsquo;t DSA. The problem is treating DSA as the entire preparation strategy.</blockquote>

      <p>Can you build real-world applications? Understand System Design? Evaluate AI-generated code? Make technical decisions and explain why you made them?</p>
      <p>That&rsquo;s what being a developer increasingly demands.</p>
      <p><b>And that&rsquo;s why we&rsquo;re rethinking CipherSchools.</b></p>
      <p>We&rsquo;re bringing three important parts of technical preparation together:</p>

      <ul className="wl-paper-shifts">
        <li><b>Learn:</b> Programming, CS fundamentals, System Design and modern engineering concepts.</li>
        <li><b>Build:</b> Real-world project experience, feature development practice, debugging practice, System Design practice and more.</li>
        <li><b>Practise:</b> Coding assessments, technical evaluations and mock interviews.</li>
      </ul>

      <p>7 years of building, learning and understanding student challenges have brought us here.</p>
      <p>Do DSA and fundamentals still matter? Absolutely. But preparation needs to go beyond solving questions.</p>

      <blockquote className="wl-paper-pull">We&rsquo;re sorry we kept this conversation waiting for so long. Now it&rsquo;s time to prepare differently.</blockquote>

      <p><b>CipherSchools is entering its next chapter.</b></p>

      <footer className="wl-paper-sign">
        <span>Anurag</span>
        <small>Founder, CipherSchools</small>
      </footer>

      <section className="wl-paper-join" aria-label="Experience the new CipherSchools">
        <h2 className="wl-join-h">Prepare for what&apos;s next with us</h2>
        <ExperienceCta className="is-lg" />
      </section>
    </article>
    </div>
  </main>
);

export default WaitlistNote;
