import { useEffect, useRef } from 'react';
import { ArrowRight, FilePlus2, History, X } from 'lucide-react';
import { ScaledPage, BeginnerResume, ExperiencedResume, ModernResume } from '../components/ResumeTemplates';
import { TEMPLATE_NAMES } from '../utils/resumeData';

/* Shown on the template picker right after "Use this template" when the builder still holds
   a draft from an earlier visit: continue that draft, or start a new resume. */

const PREVIEWS = { beginner: BeginnerResume, experienced: ExperiencedResume, modern: ModernResume };

const editedAgo = (ts) => {
  if (!ts) return null;
  const min = Math.round((Date.now() - ts) / 60000);
  if (min < 1) return 'Edited just now';
  if (min < 60) return `Edited ${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `Edited ${h} hour${h === 1 ? '' : 's'} ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `Edited ${d} day${d === 1 ? '' : 's'} ago`;
  return `Edited on ${new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;
};

const ResumeDraftDialog = ({ draft, picked, onContinue, onStartNew, onClose }) => {
  const continueRef = useRef(null);
  const Preview = PREVIEWS[draft.template] || BeginnerResume;
  const draftName = TEMPLATE_NAMES[draft.template] || 'Beginner';
  const pickedName = TEMPLATE_NAMES[picked] || 'Beginner';
  const same = draft.template === picked;
  const person = [draft.resume.personal?.firstName, draft.resume.personal?.lastName].filter(Boolean).join(' ');
  const meta = [`${draftName} template`, editedAgo(draft.updatedAt)].filter(Boolean).join(' · ');

  useEffect(() => {
    continueRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div className="rs-draft" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="rs-draft-box" role="dialog" aria-modal="true" aria-labelledby="rs-draft-title">
        <button type="button" className="rs-draft-x" onClick={onClose} aria-label="Close and go back to the templates"><X size={18} /></button>

        <h2 id="rs-draft-title" className="rs-draft-title">Continue your draft?</h2>
        <p className="rs-draft-sub">You started a resume earlier and left before finishing it. Pick up where you left off, or start a new one.</p>

        <div className="rs-draft-card">
          <div className="rs-draft-thumb" aria-hidden="true">
            <ScaledPage><Preview data={draft.resume} /></ScaledPage>
          </div>
          <div className="rs-draft-info">
            <span className="rs-draft-tag"><History size={13} /> Your draft</span>
            <strong className="rs-draft-name">{draft.title}</strong>
            {person && <span className="rs-draft-person">{person}</span>}
            <span className="rs-draft-meta">{meta}</span>
            <p className="rs-draft-note">
              {same
                ? <>You&apos;ve already worked on the <b>{pickedName}</b> template before. This is the draft you started with it.</>
                : <>You started this draft with the <b>{draftName}</b> template. It will open in the <b>{pickedName}</b> template you just picked, with everything you&apos;ve filled in.</>}
            </p>
          </div>
        </div>

        <div className="rs-draft-actions">
          <button ref={continueRef} type="button" className="rs-btn rs-btn--primary" onClick={onContinue}>
            <span>Continue my draft</span><ArrowRight size={16} />
          </button>
          <button type="button" className="rs-btn rs-btn--outline" onClick={onStartNew}>
            <FilePlus2 size={16} /><span>Start a new resume</span>
          </button>
        </div>
        <p className="rs-draft-fine">
          {draft.inLibrary
            ? 'Starting a new resume keeps this draft in My Saved Resumes.'
            : 'Starting a new resume discards this draft, since it hasn’t been saved yet.'}
        </p>
      </div>
    </div>
  );
};

export default ResumeDraftDialog;
