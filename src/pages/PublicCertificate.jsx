import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CirclePlay, ClipboardCheck, ListChecks, Mic, X } from 'lucide-react';
import CertificateArt from '../components/CertificateArt';

/* ══════════════════════════════════════════════════════════════
   Certificate pop-up on the public profile: view only (no share,
   print or save), with an invitation to earn the same one.
   A native modal dialog, so focus stays inside, Escape closes it and
   focus returns to the row that opened it.
   ══════════════════════════════════════════════════════════════ */

/* What earning it takes, in a word each; a module shows only the steps it has */
const STEPS = {
  lectures: ['Watch', CirclePlay], practice: ['Practise', ListChecks],
  tests: ['Take tests', ClipboardCheck], interview: ['Mock interview', Mic]
};

const PublicCertificate = ({ cert, name, onClose }) => {
  const { mod, date, serial, req, sample } = cert;
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    const before = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    // No close() here: it would fire onClose and shut the pop-up on a development remount
    return () => { document.body.style.overflow = before; };
  }, []);

  return (
    <dialog ref={ref} className="dx-pcert" aria-labelledby="dx-pcert-h" onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="dx-pcert-in">
        <header>
          <h2 id="dx-pcert-h">{mod.title}{sample && <span className="dx-cert-sample">Sample</span>}</h2>
          <button type="button" className="dx-icon-btn" onClick={() => ref.current.close()} aria-label="Close"><X size={18} /></button>
        </header>
        <CertificateArt mod={mod} name={name} date={date} serial={serial} />
        <section className="dx-pcert-join">
          <div>
            <h3>Want the same certificate?</h3>
            <ul aria-label="How to earn it">
              {req.list.map(({ key }) => {
                const [label, Icon] = STEPS[key];
                return <li key={key}><Icon size={15} aria-hidden="true" /> {label}</li>;
              })}
            </ul>
          </div>
          <Link to="/premium" className="dx-btn dx-btn-primary">Join CipherSchools <ArrowRight size={16} /></Link>
        </section>
      </div>
    </dialog>
  );
};

export default PublicCertificate;
