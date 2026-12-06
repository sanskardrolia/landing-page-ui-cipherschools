import { useEffect, useRef } from 'react';
import { AlertCircle, ChevronDown, Mail, MoreHorizontal } from 'lucide-react';
import { SiInstagram, SiWhatsapp } from 'react-icons/si';
import { trackWaitlistHearAboutViewed } from './waitlistTracking';

/* ══════════════════════════════════════════════════════════════
   "Where did you hear about us?" — inside the pop-up that opens right after
   Join, before the price guess (WaitlistPage → WaitlistHeardPopup).
   Five buttons: Instagram, LinkedIn, WhatsApp, Email, Other.
   Other opens a dropdown of the less common places (no free text).
   Required: the pop-up won't continue without an answer, and Other needs
   a pick from its dropdown. The page saves it with the spot.
   hideLabel: the pop-up shows the question as its own heading.
   value: { id } | { id: 'other', detail } | null
   ══════════════════════════════════════════════════════════════ */

const LinkedInMark = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}><path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>
);

const BUTTONS = [
  { id: 'instagram', label: 'Instagram', Icon: SiInstagram, color: '#E4405F' },
  { id: 'linkedin', label: 'LinkedIn', Icon: LinkedInMark, color: '#0A66C2' },
  { id: 'whatsapp', label: 'WhatsApp', Icon: SiWhatsapp, color: '#25D366' },
  { id: 'email', label: 'Email', Icon: Mail, color: '#EA580C' },
  { id: 'other', label: 'Other', Icon: MoreHorizontal },
];

// what "Other" opens
const OTHER_PLACES = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'friend', label: 'A friend or classmate' },
  { id: 'college', label: 'College or placement cell' },
  { id: 'google', label: 'Google search' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'x', label: 'X (Twitter)' },
  { id: 'event', label: 'A workshop or event' },
  { id: 'else', label: 'Somewhere else' },
];

const WaitlistSource = ({ value, error = false, hideLabel = false, onChange }) => {
  const otherSelect = useRef(null);
  const isOther = value?.id === 'other';
  const missing = error && (!value || (isOther && !value.detail));

  useEffect(() => { trackWaitlistHearAboutViewed(); }, []);

  return (
    <div className={`wl-src ${missing ? 'is-error' : ''}`}>
      <p id="wl-src-label" className={hideLabel ? 'wl-sr' : 'wl-src-label'}>Where did you hear about us? <span className="wl-src-req" aria-hidden="true">*</span></p>
      <div className="wl-src-opts" role="radiogroup" aria-labelledby="wl-src-label" aria-required="true"
        aria-invalid={missing && !value ? true : undefined} aria-describedby={missing ? 'wl-src-err' : undefined}>
        {BUTTONS.map((b, i) => {
          const on = value?.id === b.id;
          return (
            <button key={b.id} id={i === 0 ? 'wl-src-first' : undefined}
              type="button" role="radio" aria-checked={on} className={`wl-src-opt ${on ? 'is-on' : ''}`}
              onClick={() => {
                if (b.id === 'other') {
                  onChange(isOther ? value : { id: 'other' });
                  setTimeout(() => otherSelect.current?.focus(), 0);
                } else onChange({ id: b.id });
              }}>
              <b.Icon className="wl-src-ic" aria-hidden="true" style={b.color ? { color: b.color } : undefined} />
              <span>{b.label}</span>
            </button>
          );
        })}
      </div>
      {isOther && (
        <span className={`wl-src-select ${value.detail ? 'has-value' : ''}`}>
          <select ref={otherSelect} id="wl-src-other" value={value.detail || ''} required aria-label="Where else did you hear about us?"
            aria-invalid={missing ? true : undefined} aria-describedby={missing ? 'wl-src-err' : undefined}
            onChange={(e) => onChange({ id: 'other', detail: e.target.value })}>
            <option value="" disabled>Where else? Choose one</option>
            {OTHER_PLACES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </span>
      )}
      {missing && (
        <p id="wl-src-err" className="wl-src-err" role="alert">
          <AlertCircle size={13} aria-hidden="true" /> {isOther ? 'Choose where from the list.' : 'Choose where you heard about us to continue.'}
        </p>
      )}
    </div>
  );
};

export default WaitlistSource;
