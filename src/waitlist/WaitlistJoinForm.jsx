import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { isEmail, joinWaitlist } from './waitlistUtils';

/* Email field and "Join waitlist" button under the note's title. Joining swaps the form for a
   short confirmation in the same place.
   DEMO: joinWaitlist keeps the email in this browser only; see waitlistUtils.js. */
const WaitlistJoinForm = ({ referral = null }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [joined, setJoined] = useState('');
  const input = useRef(null);
  const done = useRef(null);

  // the button they pressed is gone, so move focus to the confirmation
  useEffect(() => { if (joined) done.current?.focus({ preventScroll: true }); }, [joined]);

  const submit = (e) => {
    e.preventDefault();
    if (!isEmail(email)) {
      setError(email.trim() ? 'Check your email address. It should look like you@email.com.' : 'Enter your email to join.');
      input.current?.focus();
      return;
    }
    setJoined(joinWaitlist(email, referral).email);
  };

  if (joined) {
    return (
      <p className="wl-head-joined" ref={done} tabIndex={-1} role="status">
        <span className="wl-head-tick" aria-hidden="true"><Check size={16} strokeWidth={3} /></span>
        <span><b>You&rsquo;re on the waitlist.</b> We&rsquo;ll write to {joined}.</span>
      </p>
    );
  }

  return (
    <div className="wl-head-join">
      <form className={`wl-form ${error ? 'is-shake' : ''}`} onSubmit={submit} noValidate>
        <input
          ref={input} type="email" name="email" autoComplete="email" inputMode="email" placeholder="Enter your email"
          aria-label="Your email" aria-invalid={error ? true : undefined} aria-describedby={error ? 'wl-head-err' : undefined}
          value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }}
        />
        <button type="submit">Join waitlist <ArrowRight size={16} aria-hidden="true" /></button>
      </form>
      {error && <p id="wl-head-err" className="wl-note is-err" role="alert">{error}</p>}
    </div>
  );
};

export default WaitlistJoinForm;
