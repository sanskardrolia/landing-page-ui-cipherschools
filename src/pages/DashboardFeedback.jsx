import { useState } from 'react';
import { Heart } from 'lucide-react';
import { moduleUnlocked } from '../data/learnerModules';
import './DashboardTroubleshoot.css'; // shared panel and form styles
import './DashboardFeedback.css';
import { IMPROVE, QUESTIONS, SCALE, saveFeedback } from '../utils/feedback';

/* Share feedback, /dashboard/feedback: a short multiple-choice survey, 1 to 5
   per question, with one optional text box at the end. Only the first question is
   required. Problems that need a reply belong in a ticket, so a low score points there. */

const Question = ({ q, value, onPick }) => (
  <fieldset className="dx-fb-q">
    <legend>{q.text}</legend>
    <div className="dx-fb-scale">
      {SCALE.map((word, i) => (
        <label key={word} className={value === i + 1 ? 'is-on' : ''} title={word}>
          <input type="radio" name={`fb-${q.id}`} checked={value === i + 1} onChange={() => onPick(i + 1)} aria-label={`${i + 1}, ${word}`} />
          {i + 1}
        </label>
      ))}
      {q.skip && (
        <label className={`is-skip ${value === 'unused' ? 'is-on' : ''}`}>
          <input type="radio" name={`fb-${q.id}`} checked={value === 'unused'} onChange={() => onPick('unused')} />
          Not used
        </label>
      )}
    </div>
  </fieldset>
);

const DashboardFeedback = ({ ctx }) => {
  const [answers, setAnswers] = useState({});
  const [improve, setImprove] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const has = (id) => ctx.modules.some((m) => m.id === id && (ctx.preview || moduleUnlocked(m, ctx.planId, ctx.devTrack)));
  const questions = QUESTIONS.filter((q) => !q.module || has(q.module));
  const canSend = questions.every((q) => !q.required || answers[q.id]);
  const low = Object.values(answers).some((v) => v <= 2);

  const submit = (e) => {
    e.preventDefault();
    if (!canSend) return;
    saveFeedback({ id: `fb-${Date.now()}`, at: new Date().toISOString(), plan: ctx.planId, rating: answers.overall, answers, improve, message: message.trim() });
    setSent(true);
    window.scrollTo(0, 0);
  };
  const again = () => { setAnswers({}); setImprove(''); setMessage(''); setSent(false); };

  if (sent) {
    return (
      <div className="dx-ts"><section className="dx-ts-panel dx-support-done dx-fb" role="status">
        <Heart size={30} />
        <p>Thanks for the feedback</p>
        <span>It helps us decide what to build next.</span>
        <button type="button" className="dx-btn dx-btn-ghost dx-btn-sm" onClick={again}>Share more</button>
      </section></div>
    );
  }

  return (
    <div className="dx-ts"><form onSubmit={submit} className="dx-ts-panel dx-support-form dx-fb">
      <header className="dx-fb-head">
        <h2>How are we doing?</h2>
        <p>Rate each from 1 (poor) to 5 (excellent).</p>
      </header>

      <div className="dx-fb-list">
        {questions.map((q) => (
          <Question key={q.id} q={q} value={answers[q.id]} onPick={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
        ))}
      </div>

      <div className="dx-support-field">
        <span>What should we improve first?</span>
        <div className="dx-support-chips">
          {IMPROVE.map((p) => (
            <button key={p} type="button" className={improve === p ? 'is-on' : ''} aria-pressed={improve === p} onClick={() => setImprove(improve === p ? '' : p)}>{p}</button>
          ))}
        </div>
      </div>

      <label className="dx-support-field">
        <span>Additional feedback (optional)</span>
        <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Anything you love, or want us to change" />
      </label>

      {low && (
        <p className="dx-fb-issue">Something not working? <button type="button" onClick={() => ctx.openSupport('?view=ticket')}>Raise a ticket</button> to get a reply.</p>
      )}
      <div className="dx-support-actions dx-fb-send">
        {!canSend && <span>Answer the first question to send</span>}
        <button type="submit" className="dx-btn dx-btn-primary" disabled={!canSend}>Send feedback</button>
      </div>
    </form></div>
  );
};

export default DashboardFeedback;
