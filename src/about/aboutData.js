/* Content for /about-us, taken on 2026-12-03 from cipherschools.com/about-us
   (stats, vision, mission, contributors). The trending-courses block is
   left out on purpose. Typos in the source are fixed; links are kept.

   Contributor roles: the live page cuts long roles short ("Engineering Man..").
   Endings marked CONFIRM below were completed by guess; check them before launch.
   Photos exist only for the first eight; the rest show initials. */

const IMG = (file) => `https://www.cipherschools.com/_next/image?url=${encodeURIComponent(`/_next/static/media/${file}`)}&w=1200&q=75`;

// Team photos are served from the live site's build; move them into /public before launch.
export const TEAM_PHOTOS = [
  { src: IMG('team1.05fv1yi.ywwko.webp'), alt: 'The CipherSchools team at work' },
  { src: IMG('team2.14ghi3gkk35x4.webp'), alt: 'The CipherSchools team together' }
];

export const STATS = [
  { value: '27K+', label: 'Students' },
  { value: '22K+', label: 'Certificates delivered' },
  { value: '403K+', label: 'Minutes streamed' },
  { value: '45K+', label: 'Creators' }
];

export const VISION = 'A world where high-quality online learning reaches everyone, wherever they live, and CipherSchools is the place people turn to for it.';
export const MISSION = 'Close the gap between passionate students and seasoned industry experts, so every student can turn what they learn into the career they want.';

const ik = (path) => `https://ik.imagekit.io/cipherschools/${path}`;

export const CONTRIBUTORS = [
  { name: 'Anurag Mishra', role: 'Founder', photo: ik('Anurag_Mishra_tFt53KUoRwS.jpg?updatedAt=1633176857607') },
  { name: 'Kanav Bansal', role: 'Consultant', photo: ik('Kanav_Bansal_-_Machine_Learning_ipPfcs_yhtc.jpg?updatedAt=1633176867497') },
  { name: 'Palash Tripathi', role: 'Consultant', photo: ik('Palash_Tripathi_-_MERN_Stack_T-EPtgzfB-i.jpg?updatedAt=1633176874652') },
  { name: 'Arun Kudiyal', role: 'Consultant', photo: ik('Arun_Kudiyal_S65JljRBl.jpg?updatedAt=1633176860079') },
  { name: 'Rajan Chettri', role: 'Consultant', photo: ik('Rajan_Chettri_PPOvLkVdz.jpg?updatedAt=1633176877099') },
  { name: 'Mohit Sharma', role: 'SWE @ Microsoft', photo: ik('Mohit_Sharma_5oErOYn7xuJ.jpg?updatedAt=1633176872351') },
  { name: 'Adhiraj Chauhan', role: 'Game Developer', photo: ik('CipherMentors/Adhiraj_QoxgRGksA.jpg?updatedAt=1685017826117') },
  { name: 'Aman Garg', role: 'SDE @ Amazon', photo: ik('Aman_Garg_Nh2uCX11l.jpg?updatedAt=1633176854437') },
  { name: 'Jatin Katyal', role: 'Product Engineer' },
  { name: 'Shreyas Raghavan', role: 'Data Scientist' },
  { name: 'Pankaj Lohani', role: 'SDE @ LinkedIn' },
  { name: 'Fateh Singh Aurora', role: 'SDE @ Amazon' },
  { name: 'Aanchal Dogra', role: 'Data Scientist' },
  { name: 'Anubhav Mishra', role: 'Consultant' },
  { name: 'Sumit Tyagi', role: 'Consultant' },
  { name: 'Satyam Bhalla', role: 'Product @ Phenom' }, // CONFIRM: "Product @ Pheno.."
  { name: 'Sehajpreet Singh', role: 'SDE @ TCS iON' },
  { name: 'Rajat Vijay', role: 'Engineering Manager' },
  { name: 'Anubhav Chaturvedi', role: 'Engineer @ Hitachi' }, // CONFIRM: "Engineer @ Hita.."
  { name: 'Shivani Kapania', role: 'Research @ Google' }, // CONFIRM: "Research @ Goog.."
  { name: 'Shantanu Shubham', role: 'SDE @ Schlumberger' },
  { name: 'Sachin Singla', role: 'SDE @ Intuit' },
  { name: 'Kartavya Kothari', role: 'SWE @ Dream11' },
  { name: 'Chin Win', role: 'SWE @ JPMorgan' },
  { name: 'Parth Sharma', role: 'Scientist @ ISRO' }, // CONFIRM: "Scientist @ ISR.."
  { name: 'Subrat Kumar Swain', role: 'A.M. @ LetsUpgrade' }, // CONFIRM: "A.M. @ LetsUpgr.."
  { name: 'Arpit', role: 'Full Stack Developer' },
  { name: 'Pawan Jain', role: 'Full Stack Developer' },
  { name: 'Vani Middha', role: 'Operations Manager' },
  { name: 'Nitesh Kumar', role: 'Head of Product' }
];
