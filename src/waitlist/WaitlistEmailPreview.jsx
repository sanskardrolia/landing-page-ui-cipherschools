import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Mail, Monitor, Smartphone, X } from 'lucide-react';
import { WAITLIST_EMAIL_SUBJECT, waitlistEmailHtml } from './waitlistEmail';
import { shareUrl } from './waitlistUtils';

/* ══════════════════════════════════════════════════════════════
   DEV TOOL (see showDevTools: local, *.vercel.app or ?dev=1): a button on the pass
   page that opens the confirmation email this person would receive,
   in an inbox-style frame, at desktop or phone width, with Copy HTML.
   ══════════════════════════════════════════════════════════════ */

const WaitlistEmailPreview = ({ pass }) => {
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState('desktop');
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => waitlistEmailHtml({
    email: pass.email,
    number: pass.number,
    joined: pass.joined,
    guess: pass.guess,
    inviteUrl: shareUrl(pass.code),
    logoUrl: `${window.location.origin}/cipherschools-logo.png`
  }), [pass]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const copy = () => navigator.clipboard?.writeText(html).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {});

  return (
    <>
      <button type="button" className="wl-em-open" onClick={() => setOpen(true)}>
        <Mail size={14} /> Email template <em>dev</em>
      </button>

      {open && (
        <div className="wl-em" role="dialog" aria-modal="true" aria-label="Confirmation email preview" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="wl-em-panel">
            <div className="wl-em-bar">
              <div className="wl-em-meta">
                <b>{WAITLIST_EMAIL_SUBJECT(pass.number)}</b>
                <span>From CipherSchools · To {pass.email} · sent right after joining</span>
              </div>
              <div className="wl-em-tools">
                <span className="wl-em-seg" role="group" aria-label="Preview width">
                  <button type="button" className={width === 'desktop' ? 'is-on' : ''} onClick={() => setWidth('desktop')} aria-pressed={width === 'desktop'}><Monitor size={14} /> Desktop</button>
                  <button type="button" className={width === 'mobile' ? 'is-on' : ''} onClick={() => setWidth('mobile')} aria-pressed={width === 'mobile'}><Smartphone size={14} /> Phone</button>
                </span>
                <button type="button" className="wl-em-btn" onClick={copy}>{copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy HTML</>}</button>
                <button type="button" className="wl-em-x" onClick={() => setOpen(false)} aria-label="Close preview"><X size={16} /></button>
              </div>
            </div>
            <div className="wl-em-stage">
              <iframe title="Confirmation email" srcDoc={html} className={`wl-em-frame is-${width}`} />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default WaitlistEmailPreview;
