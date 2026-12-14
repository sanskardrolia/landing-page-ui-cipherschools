import { Check, Code2, Mic, ShieldCheck } from 'lucide-react';

/* The hiring path on the resume and ATS landing pages: the free step done here,
   then the three rounds Plus covers. Each step shows a small picture of itself
   instead of a line of text. Styles: .rs-plus-* in ResumePage.css. */

const ScoreRing = ({ value }) => (
  <span className="rs-pv-ring" aria-hidden="true">
    <svg viewBox="0 0 36 36" width="30" height="30">
      <circle cx="18" cy="18" r="15" className="rs-pv-ring-bg" />
      <circle cx="18" cy="18" r="15" className="rs-pv-ring-fg" pathLength="100" strokeDasharray={`${value} 100`} />
    </svg>
    <b>{value}</b>
  </span>
);

const FREE_STEP = {
  resume: {
    title: 'Resume',
    sr: 'Resume built here, ATS-ready.',
    visual: (
      <>
        <span className="rs-pv-doc" aria-hidden="true"><i /><i /><i /><i /></span>
        <span className="rs-pv-chip is-ok"><Check size={11} /> ATS-ready</span>
        <span className="rs-pv-chip">PDF</span>
      </>
    ),
  },
  ats: {
    title: 'ATS check',
    sr: 'ATS check here: score, keywords and fixes.',
    visual: (
      <>
        <ScoreRing value={82} />
        <span className="rs-pv-chip is-dashed">React</span>
        <span className="rs-pv-chip is-dashed">Git</span>
      </>
    ),
  },
};

const ROUNDS = [
  {
    Icon: ShieldCheck,
    title: 'Online assessment',
    sr: 'Timed, webcam-on proctored tests.',
    visual: (
      <>
        <span className="rs-pv-chip is-mono">⏱ 44:12</span>
        <span className="rs-pv-chip is-rec"><i /> Webcam on</span>
      </>
    ),
  },
  {
    Icon: Code2,
    title: 'Coding round',
    sr: '1,200+ company-tagged DSA problems.',
    visual: (
      <>
        <span className="rs-pv-chip is-ok"><Check size={11} /> Accepted · 3/3</span>
        <span className="rs-pv-chip">Amazon</span>
        <span className="rs-pv-chip">Google</span>
      </>
    ),
  },
  {
    Icon: Mic,
    title: 'Interview',
    sr: 'Mock interviews with feedback.',
    visual: (
      <>
        <span className="rs-pv-wave" aria-hidden="true">{[5, 9, 13, 7, 11, 15, 8, 12, 6, 10].map((h, i) => <i key={i} style={{ '--h': `${h}px`, '--d': `${i * 90}ms` }} />)}</span>
        <span className="rs-pv-chip">Feedback ready</span>
      </>
    ),
  },
];

const PlusRoundsPath = ({ first = 'resume' }) => {
  const free = FREE_STEP[first] || FREE_STEP.resume;
  return (
    <ol className="rs-plus-path">
      <li className="is-done">
        <span className="rs-plus-ic"><Check size={16} /></span>
        <span className="rs-plus-copy">
          <b>{free.title}</b>
          <span className="rs-pv" aria-hidden="true">{free.visual}</span>
          <span className="rs-sr-only">{free.sr}</span>
        </span>
        <span className="rs-plus-tag is-free">Free</span>
      </li>
      {ROUNDS.map(({ Icon, title, sr, visual }) => (
        <li key={title}>
          <span className="rs-plus-ic"><Icon size={16} /></span>
          <span className="rs-plus-copy">
            <b>{title}</b>
            <span className="rs-pv" aria-hidden="true">{visual}</span>
            <span className="rs-sr-only">{sr}</span>
          </span>
          <span className="rs-plus-tag">Plus</span>
        </li>
      ))}
    </ol>
  );
};

export default PlusRoundsPath;
