import {
  SiAccenture, SiAirbnb, SiApple, SiAtlassian, SiCisco, SiGoldmansachs, SiGoogle, SiHcl, SiInfosys, SiIntuit, SiMeta, SiNvidia,
  SiPaypal, SiPaytm, SiPhonepe, SiRazorpay, SiSamsung, SiSwiggy, SiTcs, SiUber, SiWipro, SiZerodha, SiZoho, SiZomato
} from 'react-icons/si';
import { FaAmazon, FaLinkedin, FaMicrosoft, FaSalesforce } from 'react-icons/fa6';
import { BiLogoAdobe } from 'react-icons/bi';
import { GrOracle } from 'react-icons/gr';
import { TbBrandWalmart } from 'react-icons/tb';

/* ══════════════════════════════════════════════════════════════
   A company's mark in a small square tile, for lists like Top Companies.
   Every mark is one neutral colour (the tile's text colour), so the list
   reads calm and no brand shouts louder than another.
   Marks come from react-icons (Simple Icons, Font Awesome, BoxIcons,
   Grommet, Tabler). Companies with no mark in those sets show their
   initials until real SVGs are added here.
   ══════════════════════════════════════════════════════════════ */

const MARKS = {
  Google: SiGoogle, Meta: SiMeta, Apple: SiApple, Uber: SiUber, Atlassian: SiAtlassian, Intuit: SiIntuit,
  'Goldman Sachs': SiGoldmansachs, PayPal: SiPaypal, Cisco: SiCisco, Nvidia: SiNvidia, Samsung: SiSamsung, Airbnb: SiAirbnb,
  Accenture: SiAccenture, Razorpay: SiRazorpay, Paytm: SiPaytm, Zoho: SiZoho, TCS: SiTcs, Infosys: SiInfosys, Swiggy: SiSwiggy,
  PhonePe: SiPhonepe, Zomato: SiZomato, Zerodha: SiZerodha, Wipro: SiWipro, HCL: SiHcl,
  Amazon: FaAmazon, Microsoft: FaMicrosoft, LinkedIn: FaLinkedin, Salesforce: FaSalesforce,
  Adobe: BiLogoAdobe, Oracle: GrOracle, Walmart: TbBrandWalmart
};

/* official logos saved in public/logos/companies (Flipkart and Cognizant from
   Simple Icons, CC0; the rest from Wikimedia Commons; the "-mark" files are
   crops down to the symbol). One-colour logos are drawn as a mask, so they
   take the same grey as the icons; multi-colour symbols are shown in
   greyscale so their detail survives. */
const FILES = {
  Flipkart: { file: 'flipkart' }, Cognizant: { file: 'cognizant', wide: true }, Ola: { file: 'ola', wide: true },
  Dream11: { file: 'dream11', wide: true }, 'D. E. Shaw': { file: 'deshaw', wide: true },
  Myntra: { file: 'myntra-mark', img: true }, Freshworks: { file: 'freshworks-mark', img: true }, Capgemini: { file: 'capgemini-mark', img: true }
};

/* wide wordmarks need a little more room than square marks */
const WIDE = new Set(['Uber', 'Paytm', 'TCS', 'Infosys', 'HCL', 'Samsung', 'Cisco', 'Oracle', 'Accenture', 'Wipro', 'Zoho']);

/* "D. E. Shaw" → "DE", "Dream11" → "D", "CRED" → "C" */
const initials = (name) => {
  const words = name.split(/[\s.]+/).filter(Boolean);
  return (words.length > 1 && words.every((w) => w.length <= 2) ? words.map((w) => w[0]).join('') : name[0]).toUpperCase();
};

const CompanyMark = ({ name }) => {
  const f = FILES[name];
  if (f) {
    const src = `/logos/companies/${f.file}.svg`;
    return (
      <span className="dx-co-mark" aria-hidden="true">
        {f.img
          ? <img className="dx-co-img" src={src} alt="" loading="lazy" />
          : <i className={`dx-co-file ${f.wide ? 'is-wide' : ''}`} style={{ '--logo': `url(${src})` }} />}
      </span>
    );
  }
  const Mark = MARKS[name];
  if (Mark) {
    return (
      <span className="dx-co-mark" aria-hidden="true">
        <Mark size={WIDE.has(name) ? 30 : 18} />
      </span>
    );
  }
  return <span className="dx-co-mark is-initial" aria-hidden="true">{initials(name)}</span>;
};

export default CompanyMark;
