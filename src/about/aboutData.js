/* Content for /about-us, taken on 2026-12-03 from cipherschools.com/about-us
   (stats, vision, mission, contributors, FAQs). The trending-courses block is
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

const COMMUNITY = 'https://bit.ly/G2-cipherschools-community';

/* answers: plain strings; [text](url) becomes a link */
export const FAQS = [
  { topic: 'General', items: [
    { q: 'How can I contact CipherSchools?', a: 'Use our [contact page](https://www.cipherschools.com/contact) or email [support@cipherschools.com](mailto:support@cipherschools.com). We are happy to answer any question.' },
    { q: 'How do I report a problem?', a: 'Open the Feedback form from the side navigation bar and tell us what went wrong.' },
    { q: 'How can I become a content creator for CipherSchools?', a: 'We are always looking for passionate instructors. Send your resume and a short introduction to [support@cipherschools.com](mailto:support@cipherschools.com).' },
    { q: 'Is there a mobile app?', a: 'Yes, on Android. [Get the CipherSchools app](https://play.google.com/store/apps/dev?id=6109068113970377181) and learn anywhere.' },
    { q: 'Do you host events, live coding sessions or workshops?', a: `We regularly run live sessions and workshops with industry experts, where you can ask the mentor questions in real time. [Join our WhatsApp community](${COMMUNITY}) to hear about the next one.` },
    { q: 'Can I request a course topic or share feedback?', a: 'Please do. Email [support@cipherschools.com](mailto:support@cipherschools.com) or use the Feedback form. Student requests shape what we build next.' }
  ] },
  { topic: 'Courses & learning', items: [
    { q: 'Is CipherSchools free?', a: 'We offer a mix of free and paid courses. There is a wide range of free courses so anyone can get started.' },
    { q: 'Do I get a certificate when I finish a course?', a: 'Free courses earn an Appreciation Badge. Premium courses come with a certificate you can add to your resume and LinkedIn.' },
    { q: 'How long does a course take?', a: 'It depends on the course and your pace. Each course shows an estimated time in its description.' },
    { q: 'Do the instructors have industry experience?', a: 'Yes. Our instructors work in the fields they teach, so you learn practical, current skills.' },
    { q: 'How do I track my progress?', a: 'Quizzes, assignments and projects show how well you know the material, and [your profile](https://www.cipherschools.com/profile/me) tracks course completion. You can share the profile link with anyone.' }
  ] },
  { topic: 'Account', items: [
    { q: 'How do I create an account?', a: 'Select Sign up in the top bar, enter your email and a strong password, then select Create account.' },
    { q: 'How do I update my details or password?', a: 'Select your profile picture in the top bar, change your email, password or other details, then select Save changes.' }
  ] },
  { topic: 'Community', items: [
    { q: 'Does CipherSchools help with resumes?', a: 'Yes. Our free [resume builder](/resume) creates a professional resume in minutes, with templates for every stage.' },
    { q: 'How do I join the community?', a: `[Join our WhatsApp community](${COMMUNITY}) to meet other learners and mentors, ask questions and find people to build projects with.` }
  ] },
  { topic: 'Careers', items: [
    { q: 'Do you offer career counselling or placement help?', a: 'We don’t offer one-to-one career counselling yet. Our courses, practice and mock interviews build the skills employers look for, and our community connects you with working professionals.' }
  ] }
];
