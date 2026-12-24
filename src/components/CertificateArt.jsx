import { useId, useMemo } from 'react';
import QRCode from 'qrcode';
import './CertificateArt.css';

/* The CipherSchools certificate, used by the Certificates page (card previews, full view, print)
   and the public profile. One SVG, so it stays sharp at any size.
   Fixed background: /certificate-bg.svg. Signature: /certificate-signature.webp.
   Not earned yet (no date): the date, QR code and ID are left out. */

const SANS = "'Noto Sans', 'Open Sans', sans-serif";
const BODY = 'Roboto, Arial, sans-serif';
const TIMES = "'Times New Roman', Tinos, Times, serif";

const verifyUrl = (serial) => `https://cipherschools.com/certificate/preview?id=${encodeURIComponent(serial)}`;
const monthYear = (d) => `${d.toLocaleDateString('en-US', { month: 'long' })}-${d.getFullYear()}`;
// largest size that keeps a line inside the border: `per` is the average letter width at size 1
const fit = (text, size, width, per) => Math.min(size, width / (text.length * per));

// the QR code as one path, `side` wide with its corner at (left, top); a run of dark squares is one rectangle
const qrPath = (text, left, top, side) => {
  const { data, size } = QRCode.create(text, { errorCorrectionLevel: 'M' }).modules;
  const u = side / size;
  const n = (v) => +v.toFixed(2);
  let d = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!data[y * size + x]) continue;
      const from = x;
      while (x + 1 < size && data[y * size + x + 1]) x++;
      d += `M${n(left + from * u)} ${n(top + y * u)}H${n(left + (x + 1) * u)}V${n(top + (y + 1) * u)}H${n(left + from * u)}Z`;
    }
  }
  return d;
};

const CertificateArt = ({ mod, name, date, serial }) => {
  const arc = useId();
  const qr = useMemo(() => (date ? qrPath(verifyUrl(serial), 143, 800, 81) : null), [date, serial]);
  const nameSize = fit(name, 35, 440, 0.48);
  const line = Math.min(230, name.length * nameSize * 0.24 + 10); // half the underline
  return (
    <svg className="dx-cert-art" viewBox="10 3 702 994" role="img" aria-label={`Certificate of Completion: ${name}, ${mod.title}${date ? `, ${monthYear(date)}, certificate ID ${serial}` : ''}`}>
      <image href="/certificate-bg.svg" x="10" y="3" width="702" height="994" />

      <image href="/cipherschools-logo.png" x="313" y="103.6" width="47.4" height="47.4" />
      <g fill="#232932" fontFamily="Inter, sans-serif">
        <rect x="356" y="126.2" width="59.5" height="2.6" rx="1.3" />
        <text x="361" y="124.4" fontSize="15.4" fontWeight="600" textLength="49.5">Cipher</text>
        <text x="362.5" y="140" fontSize="11" textLength="46">Schools</text>
      </g>

      <path id={arc} d="M178 291A281 281 0 0 1 552 291" fill="none" />
      <g fill="#000" textAnchor="middle">
        <text fontFamily="'Noto Serif', Georgia, serif" fontWeight="700" fontSize="25.5"><textPath href={`#${arc}`} startOffset="50%">CERTIFICATE OF COMPLETION</textPath></text>
        <text x="365" y="361" fontFamily={SANS} fontSize="16.5">This is to certify that</text>
        <text x="365" y="423" fontFamily={TIMES} fontWeight="700" fontStyle="italic" fontSize={nameSize}>{name}</text>
        <rect x={365 - line} y="425" width={line * 2} height="1.6" />
        <text x="361" y="475" fontFamily={BODY} fontSize="18.4">has successfully completed training in</text>
        <text x="361" y="528" fontFamily={TIMES} fontWeight="700" fontSize={fit(mod.title, 27, 500, 0.5)}>{mod.title}</text>
        <text x="361" y="580" fontFamily={BODY} fontSize="18.4">organized by <tspan fontWeight="700" fontStyle="italic">CipherSchools</tspan></text>
        {date && <text x="361" y="620" fontFamily={BODY} fontWeight="700" fontSize="12.9">Program Completion Date: {monthYear(date)}</text>}
        <g fontFamily={SANS} fontSize="11.3">
          <text x="364" y="691">This certificate acknowledges the recipient&apos;s dedication,</text>
          <text x="364" y="704">commitment, and successful completion of the learning program</text>
          <text x="364" y="717">at CipherSchools.</text>
        </g>
      </g>

      {qr && (
        <>
          <path d={qr} fill="#000" />
          <text x="183.5" y="895" fontFamily={SANS} fontSize="10.6" textAnchor="middle">Scan to Verify</text>
        </>
      )}

      <image href="/certificate-signature.webp" x="480" y="774" width="89" height="60" />
      <g fill="#000" fontFamily={SANS}>
        <text x="460.5" y="857" fontSize="14.6" fontWeight="700">ANURAG MISHRA</text>
        <text x="460.5" y="874" fontSize="11.6" fill="#222">Founder CipherSchools</text>
        {date && <text x="460.5" y="895" fontSize="10" fill="#222">Certificate ID: <tspan fontFamily={BODY} fill="#000">{serial}</tspan></text>}
      </g>
    </svg>
  );
};

export default CertificateArt;
