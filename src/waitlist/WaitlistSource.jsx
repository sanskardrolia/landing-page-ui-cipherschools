import { useEffect, useRef } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';
import { trackWaitlistHearAboutViewed } from './waitlistTracking';

/* ══════════════════════════════════════════════════════════════
   "Where did you hear about us?" — a dropdown on the price guess card.
   Required: the guess card won't lock or skip without it. "Other" opens a
   short text field that must be filled. The page saves the answer when the
   guess is locked or skipped (WaitlistPage → saveSource).
   value: { id, text? } | null
   ══════════════════════════════════════════════════════════════ */

const SOURCE_OPTIONS = [
  { id: 'instagram', label: 'Instagram' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'whatsapp', label: 'WhatsApp group' },
  { id: 'friend', label: 'A friend or classmate' },
  { id: 'college', label: 'College or placement cell' },
  { id: 'google', label: 'Google search' },
  { id: 'other', label: 'Other' },
];

const WaitlistSource = ({ value, error = false, onChange }) => {
  const otherInput = useRef(null);
  const isOther = value?.id === 'other';

  useEffect(() => { trackWaitlistHearAboutViewed(); }, []);

  return (
    <div className={`wl-src ${error ? 'is-error' : ''}`}>
      <label htmlFor="wl-src-select" className="wl-src-label">Where did you hear about us? <span className="wl-src-req" aria-hidden="true">*</span></label>
      <span className={`wl-src-select ${value ? 'has-value' : ''}`}>
        <select id="wl-src-select" value={value?.id || ''} required aria-required="true"
          aria-invalid={error && !value ? true : undefined} aria-describedby={error ? 'wl-src-err' : undefined}
          onChange={(e) => {
            const id = e.target.value;
            onChange(id ? { id, ...(id === 'other' ? { text: '' } : {}) } : null);
            if (id === 'other') setTimeout(() => otherInput.current?.focus(), 0);
          }}>
          <option value="" disabled>Choose one</option>
          {SOURCE_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </span>
      {isOther && (
        <input ref={otherInput} id="wl-src-other" className="wl-src-other" value={value.text || ''} maxLength={80} required
          aria-invalid={error && !value.text?.trim() ? true : undefined} aria-describedby={error ? 'wl-src-err' : undefined}
          onChange={(e) => onChange({ id: 'other', text: e.target.value })}
          placeholder="Tell us where, e.g. a poster on campus" aria-label="Where did you hear about us? (other)" />
      )}
      {error && (
        <p id="wl-src-err" className="wl-src-err" role="alert">
          <AlertCircle size={13} aria-hidden="true" /> {isOther ? 'Tell us where you heard about us.' : 'Choose where you heard about us to continue.'}
        </p>
      )}
    </div>
  );
};

export default WaitlistSource;
