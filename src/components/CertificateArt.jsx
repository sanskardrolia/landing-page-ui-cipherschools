import { Award } from 'lucide-react';

const fmt = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

/* The certificate itself, used by the Certificates page and the public profile (styles: .dx-cert-art) */
const CertificateArt = ({ mod, name, date, serial }) => (
  <div className="dx-cert-art">
    <div className="dx-cert-art-top">
      <img src="/cipherschools-logo.png" alt="" />
      <span>CipherSchools</span>
    </div>
    <p className="dx-cert-kicker">Certificate of Completion</p>
    <p className="dx-cert-presented">This is presented to</p>
    <p className="dx-cert-name">{name}</p>
    <p className="dx-cert-for">for completing the <strong>{mod.title}</strong> module</p>
    <div className="dx-cert-foot">
      <span>{date ? fmt(date) : '—'}</span>
      <span className="dx-cert-seal"><Award size={20} /></span>
      <span>{serial}</span>
    </div>
  </div>
);

export default CertificateArt;
