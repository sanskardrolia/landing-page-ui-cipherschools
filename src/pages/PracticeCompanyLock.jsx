import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Lock, X } from 'lucide-react';
import { COMPANY_PRICE, rupees } from '../data/companyUnlock';
import { CompanyCheckout, PlusCard } from './DashboardCompanyUnlock';

/* Plus offer pop-up: from a company lock (with the one-company option underneath),
   or from "Every company with Plus" in Top Companies (compares with the companies picked) */
export const PlusPopup = ({ ctx, onClose, compare = null }) => {
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  // rendered at the dashboard root (keeps its theme colours) so a sticky panel can't trap it underneath
  return createPortal(
    <div className="dx-dialog-backdrop" onClick={onClose}>
      <div className="dx-cu-pop" role="dialog" aria-modal="true" aria-label="Unlock every company with Plus" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="dx-icon-btn dx-cu-pop-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <PlusCard ctx={ctx} featured compare={compare} onLeave={onClose} />
        {!compare && <p className="dx-cu-alt"><Lock size={13} /> Need just one company? <Link to="/dashboard/practice?track=DSA" onClick={onClose}>Pick it in Top Companies</Link> for {rupees(COMPANY_PRICE)}/year</p>}
      </div>
    </div>,
    document.querySelector('.dx') || document.body
  );
};

/* Company basket pop-up from "Unlock …" in Top Companies */
export const CheckoutPopup = ({ ctx, companies, onPaid, onClose }) => {
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return createPortal(
    <div className="dx-dialog-backdrop" onClick={onClose}>
      <div className="dx-cu-pop" role="dialog" aria-modal="true" aria-label="Unlock company questions" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="dx-icon-btn dx-cu-pop-x" onClick={onClose} aria-label="Close"><X size={18} /></button>
        <CompanyCheckout ctx={ctx} initial={companies} onPaid={onPaid} onFinish={onClose} onLeave={onClose} />
      </div>
    </div>,
    document.querySelector('.dx') || document.body
  );
};

/* The lock shown for hidden company tags; tapping it opens the Plus pop-up */
export const CompanyLock = ({ ctx }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="dx-co-lock is-icon" onClick={() => setOpen(true)} title="Upgrade to Plus to see every company" aria-label="Companies locked. Upgrade to Plus to unlock">
        <Lock size={13} />
      </button>
      {open && <PlusPopup ctx={ctx} onClose={() => setOpen(false)} />}
    </>
  );
};

/* Company tags of one free Practice problem.
   open: every tag shows (Plus+, or one of the first 2 problems of a list).
   Otherwise only companies bought one by one show, and a lock stands for the rest. */
export const CompanyTags = ({ ctx, companies, open, unlocked }) => {
  const shown = open ? companies : companies.filter((c) => unlocked[c]);
  const hidden = shown.length < companies.length;
  return (
    <div className="dx-tags">
      {shown.map((c) => <span key={c} className="dx-tag">{c}</span>)}
      {hidden && <CompanyLock ctx={ctx} />}
    </div>
  );
};
