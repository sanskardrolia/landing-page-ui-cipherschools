import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';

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

const WaitlistNote = ({ invite }) => (
  <main className="wl-letter">
    <div className="wl-letter-grid">
    {/* title and video share the left column, which stays in place on wide screens */}
    <aside className="wl-video">
      <p className="wl-letter-kicker">A note from Anurag, Founder, CipherSchools</p>
      <h1 className="wl-letter-title">Are We Cooked? <span>Or Are We Preparing for What&rsquo;s Next?</span></h1>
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

      <p>7 years ago, we started CipherSchools with a simple thought: make quality tech education accessible and help students build careers in technology.</p>
      <p>Since then, we&rsquo;ve been part of thousands of learning journeys.</p>
      <p>We&rsquo;ve seen students start with their first lines of code, struggle with DSA, build their first projects, prepare for technical interviews, face rejections, learn from them and eventually land opportunities they&rsquo;ve worked hard for.</p>
      <p>But while students were learning, the industry was changing too.</p>

      <ul className="wl-paper-shifts">
        <li>We&rsquo;ve witnessed the transition from the Stack Overflow era to the ChatGPT era.</li>
        <li>From searching for solutions on the internet to building with AI assistants.</li>
        <li>From DSA-focused preparation to System Design, real-world engineering and AI-assisted coding.</li>
      </ul>

      <p>We&rsquo;ve seen companies rethink their hiring processes. We&rsquo;ve seen technical interviews evolve. We&rsquo;ve seen AI become part of everyday development workflows, and we&rsquo;ve seen its impact on how companies evaluate talent.</p>
      <p>And somewhere along this journey, a question started becoming increasingly relevant:</p>

      <blockquote className="wl-paper-pull">Are we preparing students for the industry that exists today, or the industry that existed yesterday?</blockquote>

      <p>Because let&rsquo;s be honest.</p>
      <p>Knowing how to solve a set of DSA problems is important. Understanding computer science fundamentals is important. Building projects is important.</p>
      <p><b>But is that enough anymore?</b></p>

      <ul className="wl-paper-asks">
        <li>Can you work with AI tools?</li>
        <li>Can you evaluate AI-generated code?</li>
        <li>Can you understand system architecture?</li>
        <li>Can you explain your approach, make technical decisions and solve problems beyond what you&rsquo;ve practised?</li>
      </ul>

      <p>The expectations are changing, and we believe preparation needs to change with them.</p>
      <p><b>This is why we&rsquo;re rethinking CipherSchools.</b></p>
      <p>We didn&rsquo;t want to simply add a few more courses or introduce another set of practice questions.</p>
      <p>We wanted to rethink the entire learning and career preparation journey.</p>
      <p>A place where students can learn technical concepts, build real projects, strengthen their fundamentals, practise coding, experience AI-assisted development, prepare for interviews and understand what the evolving hiring landscape expects from them.</p>

      <ul className="wl-paper-shifts">
        <li>From learning your first programming language to preparing for technical interviews.</li>
        <li>From solving coding problems to understanding System Design.</li>
        <li>From traditional development to building with AI.</li>
        <li>From knowing the answer to understanding why that answer works.</li>
      </ul>

      <p>We want to help you prepare for more than just your next interview. We want to help you prepare for the next version of the tech industry.</p>
      <p>The journey is far from over.</p>
      <p>We know that no platform can guarantee a job or make you industry-ready overnight.</p>
      <p>Learning takes time. Building takes consistency. And staying relevant requires continuous effort.</p>
      <p>But we can make that journey more structured, practical and aligned with what&rsquo;s actually happening in the industry.</p>
      <p>That&rsquo;s the responsibility we&rsquo;re taking forward.</p>
      <p>CipherSchools has evolved, and so has our vision.</p>
      <p>To every student who&rsquo;s confused about what to learn next, worried about changing hiring expectations, preparing for placements or simply trying to figure out their place in this industry:</p>

      <blockquote className="wl-paper-pull">You&rsquo;re not late. You&rsquo;re not behind. But it&rsquo;s time to prepare differently.</blockquote>

      <p>And we&rsquo;re here to be part of that journey.</p>
      <p>Let&rsquo;s learn, build, practise and grow together.</p>

      <footer className="wl-paper-sign">
        <span className="wl-paper-hand" aria-hidden="true">Anurag</span>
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
