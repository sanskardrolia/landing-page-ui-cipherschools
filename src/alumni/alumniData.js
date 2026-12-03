/* Snapshot of the alumni directory and alumni reviews, taken on 2026-12-03 from
   the live site's public endpoints (cipherschools.com/api/v1/others/alumni and
   /alumni-reviews), which feed the "Connect and Network with Our Alumni" section.
   Company names are tidied (case, entries like "infosys -> intel") and people
   listed twice in the source are kept once.
   Replace with a live fetch of the same source when this ships. */

export const ALUMNI = [
  {
    "name": "Amrit Raj",
    "role": "Advanced Application Engineering Associate",
    "company": "Accenture",
    "linkedin": "https://www.linkedin.com/in/amrit-raj-866102172/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Amrit%20Raj_F8kTzh0GOY.jpg?updatedAt=1706350966976"
  },
  {
    "name": "Sahibajeet Singh",
    "role": "Associate Software Engineer",
    "company": "Accenture",
    "linkedin": "",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Sahibajeet%20singh_YNLsOJT4H.jpg?updatedAt=1706350982645"
  },
  {
    "name": "Avnish Kumar",
    "role": "Software Engineer - I",
    "company": "Acko",
    "linkedin": "https://www.linkedin.com/in/avnishaks/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Avnish%20Kumar_bdJZOp4Lh.jpg?updatedAt=1706350969548"
  },
  {
    "name": "Nayanika Deb",
    "role": "Technical Consultant",
    "company": "Adobe",
    "linkedin": "https://www.linkedin.com/in/nayanika-deb-a00507144",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Nayanika%20Deb_LEq2DwPvpV.jpg?updatedAt=1706350978700"
  },
  {
    "name": "Vikram Sharma",
    "role": "",
    "company": "Amazon",
    "linkedin": "https://www.linkedin.com/in/vikramsharma20/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/vikram_sharma_SNqiJKLvG.jpg"
  },
  {
    "name": "Eva Mathur",
    "role": "People Executive- Acquisition & Management",
    "company": "Auriga IT",
    "linkedin": "https://www.linkedin.com/in/eva-mathur-1b047716b/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Eva%20Mathur_5--ttwo5B4.jpg?updatedAt=1706350969984"
  },
  {
    "name": "Abhishek Bora",
    "role": "Analyst/Software engineer",
    "company": "Capgemini",
    "linkedin": "https://www.linkedin.com/in/abhishek-bora-8712271a8",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Abhishek%20Bora_vzYU5IUhL5.jpg?updatedAt=1706350966938"
  },
  {
    "name": "Anupam Mishra",
    "role": "Junior Associate",
    "company": "Celebal Technologies",
    "linkedin": "https://www.linkedin.com/in/anupam--mishra/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Anupam%20Mishra__CAmIoF0N.jpeg?updatedAt=1706351748732"
  },
  {
    "name": "Arpita Sharma",
    "role": "Data Engineer",
    "company": "Celebal Technologies",
    "linkedin": "https://www.linkedin.com/in/arpita-sharma-9a175b1a9/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Arpita%20Sharma_ji8_PaV9XA.jpg?updatedAt=1706350969409"
  },
  {
    "name": "Akshat Srivastava",
    "role": "Programmer Analyst Trainee",
    "company": "Cognizant",
    "linkedin": "https://www.linkedin.com/in/akshat-srivastava-bb8a78184/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Akshat%20Srivastava_jC0xpsdiZQ.jpg?updatedAt=1706350967015"
  },
  {
    "name": "Anubhav Ranjan",
    "role": "Full Stack Engineer",
    "company": "Cognizant",
    "linkedin": "https://www.linkedin.com/in/anubhav-ranjan007",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/ANUBHAV%20RANJAN_agWbiKzYnl.jpg?updatedAt=1706350966972"
  },
  {
    "name": "Atharva Nagare",
    "role": "Junior Software Engineer",
    "company": "Cognizant",
    "linkedin": "https://www.linkedin.com/in/atharva-nagare/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Atharva%20Nagare_a7Xo5GuO49.jpg?updatedAt=1706350969455"
  },
  {
    "name": "Subhadip Mondal",
    "role": "Software Engineer",
    "company": "Flipkart",
    "linkedin": "https://www.linkedin.com/in/subhadipml/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Subhadip%20Mondal_Ri8bDXqq3A.jpg?updatedAt=1706350986820"
  },
  {
    "name": "Shivang Verma",
    "role": "Software Engineer",
    "company": "HCL",
    "linkedin": "https://www.linkedin.com/in/i-shivang/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Shivang%20Verma_RBiTAfUQOm.jpg?updatedAt=1706350983049"
  },
  {
    "name": "Bhawesh Gehlot",
    "role": "Junior Software Engineer",
    "company": "In Time Tec",
    "linkedin": "https://www.linkedin.com/in/bhawesh-gehlot/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/BHAWESH%20GEHLOT_jzii5zT7iY.jpg?updatedAt=1706350970141"
  },
  {
    "name": "Himanshu Mishra",
    "role": "System Engineer",
    "company": "Infosys",
    "linkedin": "https://www.linkedin.com/in/himanshu-mishra-303b391b7",
    "photo": "-"
  },
  {
    "name": "Shubham Kumar Singh",
    "role": "Application Developer",
    "company": "Intel",
    "linkedin": "https://www.linkedin.com/in/shubham-kumar-singh-77155a173/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Shubham%20Kumar%20Singh_7u8ZLzqVJ5.jpg?updatedAt=1706350982637"
  },
  {
    "name": "Mahboob Alam",
    "role": "Technical Research Analyst",
    "company": "Intellipaat",
    "linkedin": "https://www.linkedin.com/in/mahboob-alam-b494511b7/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Mahboob%20Alam_6RNMciWNr.jpeg?updatedAt=1706350978624"
  },
  {
    "name": "Sourav Kumar",
    "role": "Software Engineer-I",
    "company": "JPMorgan Chase",
    "linkedin": "",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Sourav%20Kumar_Ud_M52NVo.jpeg?updatedAt=1706350982543"
  },
  {
    "name": "Subhash Chandra",
    "role": "Front End Engineer -II",
    "company": "Juspay",
    "linkedin": "https://www.linkedin.com/in/subhashchandralpu/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Subhash%20Chandra_ParC5ThGUd.jpeg?updatedAt=1706350986840"
  },
  {
    "name": "Akash Chauhan",
    "role": "Software Engineer",
    "company": "LeadSquared",
    "linkedin": "https://www.linkedin.com/in/akash-chauhan-000/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Akash%20Chauhan_dNZmEQdF26.jpeg?updatedAt=1706350967012"
  },
  {
    "name": "Harshit Singh",
    "role": "Associate Software Engineer",
    "company": "MAQ Software",
    "linkedin": "https://www.linkedin.com/in/harshitsingh45/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Harshit%20Singh_7Js-omyG_.jpeg?updatedAt=1706350969667"
  },
  {
    "name": "Nishant Raj",
    "role": "Associate Software Engineer",
    "company": "MAQ Software",
    "linkedin": "https://www.linkedin.com/in/nishant-raj-689205201/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Nishant%20Raj_P0lue-lIiD.jpeg?updatedAt=1706350978654"
  },
  {
    "name": "Sagar Sharma",
    "role": "Engineer II - Software Development",
    "company": "Accelya",
    "linkedin": "http://www.linkedin.com/in/sagarsharma122000/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Sagar%20Sharma_Amlv4cAfmc.jpeg?updatedAt=1706350982656"
  },
  {
    "name": "Ayush Dwivedi",
    "role": "Software Engineer",
    "company": "Amazon",
    "linkedin": "https://www.linkedin.com/in/ayush-dwivedi-070a23172/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Ayush%20Dwivedi_CnEhFTkcuv.jpeg?updatedAt=1706350970067"
  },
  {
    "name": "Nishant Lodha",
    "role": "Consultant I (HCM)",
    "company": "Mastek",
    "linkedin": "https://www.linkedin.com/in/nishant-lodha-988878208/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Nishant%20Lodha_2V-GDDVgOL.jpeg?updatedAt=1706350978686"
  },
  {
    "name": "Ayush Mathur",
    "role": "Associate Engineer",
    "company": "Nagarro",
    "linkedin": "https://www.linkedin.com/in/ayush-mathur-811a6320b/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Ayush%20Mathur_CrVLQ4fktl.jpeg?updatedAt=1706350969914"
  },
  {
    "name": "Karicharla GNV Swamy Naidu",
    "role": "Software Engineer",
    "company": "Palo Alto Networks",
    "linkedin": "https://www.linkedin.com/in/ganeshkaricharla/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Karicharla%20GNV%20Swamy%20Naidu_HlHXzlPjg.jpeg?updatedAt=1706350978579"
  },
  {
    "name": "Shivam Pansy",
    "role": "Site Reliability Engineer -I",
    "company": "PhonePe",
    "linkedin": "https://www.linkedin.com/in/shivam-pansy-b447b3165",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/SHIVAM%20PANSY_I-aJlyrMCa.jpeg?updatedAt=1706350982674"
  },
  {
    "name": "Wani Aijaz",
    "role": "Campus Business Manager",
    "company": "PrepBytes",
    "linkedin": "https://www.linkedin.com/in/wani-aijaz-3389b7184/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Wani%20Aijaz_qW7PEorSRu.jpeg?updatedAt=1706350986817"
  },
  {
    "name": "Ansh Bargoti",
    "role": "Associate Software Engineer",
    "company": "Solera",
    "linkedin": "https://www.linkedin.com/in/ansh-bargoti-990680170/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Ansh%20Bargoti_dMrN4Ckaj0.jpeg?updatedAt=1706350967007"
  },
  {
    "name": "Prateek Singh Parmar",
    "role": "Associate Software Engineer",
    "company": "SpanIdea Systems",
    "linkedin": "https://www.linkedin.com/in/prateek-singh-parmar-5ab3491a1/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/PRATEEK%20SINGH%20PARMAR_J8iisfugLb.jpeg?updatedAt=1706350978658"
  },
  {
    "name": "DivyaChoudhary",
    "role": "Software Developer",
    "company": "TCS",
    "linkedin": "https://www.linkedin.com/in/divya-choudhary-1541b4182",
    "photo": "-"
  },
  {
    "name": "Gopal Dubey",
    "role": "Assistant System Engineer",
    "company": "TCS",
    "linkedin": "https://www.linkedin.com/in/gopal-dubey-1b21601aa/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/gopal_dubey_LSpJzQMSb.jpg"
  },
  {
    "name": "Govind Bajaj",
    "role": "Assistant System Engineer",
    "company": "TCS",
    "linkedin": "https://www.linkedin.com/in/govind-bajaj-7531b5182/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Govind%20Bajaj_7-hl0S65O.jpeg?updatedAt=1706350969501"
  },
  {
    "name": "Surya Dev Singh",
    "role": "Associate System Engineer",
    "company": "TCS",
    "linkedin": "https://www.linkedin.com/in/surya-dev-singh-b1423016b",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Surya%20dev%20Singh_bWtXcOjA3.jpeg?updatedAt=1706350986836"
  },
  {
    "name": "Ankit Dubey",
    "role": "Trailblazer Trainee",
    "company": "Unilever",
    "linkedin": "https://www.linkedin.com/in/ankit-dubey-8b333a175",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Ankit%20Dubey_vpD_VjRJNN.jpeg?updatedAt=1706350967021"
  },
  {
    "name": "Aman Kumar",
    "role": "Solutions Engineer",
    "company": "Whatfix",
    "linkedin": "https://www.linkedin.com/in/aman-kumar-766890180/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Aman%20Kumar_IW9fP76GE_.jpeg?updatedAt=1706350967027"
  },
  {
    "name": "Stuti Srivastava",
    "role": "Project Engineer",
    "company": "Wipro",
    "linkedin": "https://www.linkedin.com/in/stuti-srivastava-b921a51ab/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Stuti%20Srivastava_pEvEmoZK5P.jpeg?updatedAt=1706350982640"
  },
  {
    "name": "Ankit Giri",
    "role": "Software Engineer - L2",
    "company": "Shipsy",
    "linkedin": "https://www.linkedin.com/in/ankitgiri949/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Ankit%20Giri_zeNOTixrmi.jpeg?updatedAt=1706350966969"
  },
  {
    "name": "Pratyay Guchhait",
    "role": "Specialist Software & Firmare",
    "company": "Infineon Technologies",
    "linkedin": "https://www.linkedin.com/in/pratyay-guchhait/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Pratyay%20Guchhait_AUaqpu1sA.jpeg?updatedAt=1706350982678"
  },
  {
    "name": "Himanshu Sagar",
    "role": "SDE-I",
    "company": "Board Infinity",
    "linkedin": "https://www.linkedin.com/in/himanshu-sagar-542029184/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Himanshu%20sagar_NOsY8CPlhq.jpeg?updatedAt=1706350978358"
  },
  {
    "name": "Mukesh Ghosh",
    "role": "Software Engineer",
    "company": "Odessa",
    "linkedin": "https://www.linkedin.com/in/mukeshghosh2000/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Mukesh%20Ghosh_M58gDC-XjM.jpeg?updatedAt=1706350978704"
  },
  {
    "name": "Amit Singh",
    "role": "Specialist",
    "company": "Infineon Technologies",
    "linkedin": "https://www.linkedin.com/in/28amitsingh/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Amit%20Singh_-zK4m3c5C.jpeg?updatedAt=1706350967019"
  },
  {
    "name": "Chandan Krishnani",
    "role": "Associate Software Developer",
    "company": "ChicMic",
    "linkedin": "https://www.linkedin.com/in/chandan-krishnani-7774451a1/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Chandan%20Krishnani_p8EIJPV-kn.jpeg?updatedAt=1706350970118"
  },
  {
    "name": "Krishanpal Singh Rajput",
    "role": "SDE",
    "company": "AlgoSec",
    "linkedin": "https://www.linkedin.com/in/krishan1999/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Krishanpal%20Singh%20Rajput_cIde8RLnh.jpeg?updatedAt=1706350978664"
  },
  {
    "name": "Jeshwanth Ashadapu",
    "role": "SDE",
    "company": "ZS",
    "linkedin": "https://www.linkedin.com/in/jeshwanth-ashadapu-66a5a8198/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/jeshwanth%20ashadapu_P4qTxFBF2a.jpeg?updatedAt=1706350978369"
  },
  {
    "name": "Srikrishna Sakunia",
    "role": "Software Engineer",
    "company": "Airtel Africa Digital Labs",
    "linkedin": "https://www.linkedin.com/in/srikrishna-sakunia-34220516a/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Srikrishna%20Sakunia_bugTQuD6Yz.jpeg?updatedAt=1706350982682"
  },
  {
    "name": "Srivastav Nayanraj",
    "role": "Associate Technical Consultant",
    "company": "HighRadius",
    "linkedin": "https://www.linkedin.com/in/srivastav-nayanraj-683854192/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Srivastav%20Nayanraj_I5zZ3EBzJG.jpeg?updatedAt=1706350982652"
  },
  {
    "name": "Pallavi",
    "role": "Software Engineer",
    "company": "Palo Alto Networks",
    "linkedin": "https://www.linkedin.com/in/pallavi-58b85a18a/",
    "photo": "-"
  },
  {
    "name": "Arijit Roy",
    "role": "Engineer 1",
    "company": "Powerschool",
    "linkedin": "https://in.linkedin.com/in/realarijitroy",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/ARIJIT%20ROY_cm-gQT6ti.jpeg?updatedAt=1716270791103"
  },
  {
    "name": "Aman Rajpoot",
    "role": "Software Engineer",
    "company": "Odessa",
    "linkedin": "http://linkedin.com/in/aman-rajpoot-45329218b",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Aman%20Rajpoot_AmuD3itKA.jpeg?updatedAt=1716270786902"
  },
  {
    "name": "Jadhav Jayesh Narendra",
    "role": "SDET",
    "company": "Opentext",
    "linkedin": "https://www.linkedin.com/in/jayesh-jadhav-4a1a0316b",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Jayesh%20Jadhav_gTnkQ5RFa.jpeg?updatedAt=1716270785083"
  },
  {
    "name": "Nupur Bisht",
    "role": "Software Development Engineer",
    "company": "LeadSquared",
    "linkedin": "https://www.linkedin.com/in/nupur-bisht-07963916b/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Nupur%20Bisht_i8e6_tcAj.jpeg?updatedAt=1716270778778"
  },
  {
    "name": "Santhosh Medarametla",
    "role": "DevOps Engineer",
    "company": "DP World",
    "linkedin": "https://www.linkedin.com/in/santhosh-medarametla-773528165",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Santhosh%20Medarametla_zNKgMzV5LA.jpeg?updatedAt=1716270778011"
  },
  {
    "name": "S Nandhini",
    "role": "Cyber Security - Project Management Consultant I",
    "company": "FICO",
    "linkedin": "https://www.linkedin.com/in/nandhini-s-951764197/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Nandhini%20S_bRJl3LN8Z.jpeg?updatedAt=1716270777851"
  },
  {
    "name": "Karanveer Singh Multani",
    "role": "Software Developer",
    "company": "LeadSquared",
    "linkedin": "https://www.linkedin.com/in/karanveermultani/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Karanveer%20Multani_59Jf8LY2JC.jpeg?updatedAt=1716270778138"
  },
  {
    "name": "Abhishek Singh",
    "role": "Data Engineer",
    "company": "Eli Lilly",
    "linkedin": "https://www.linkedin.com/in/abhisheksingh1180",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Abhishek%20Singh_mni11b-gP3.jpeg?updatedAt=1716270779707"
  },
  {
    "name": "Pranav Kutty",
    "role": "Software Engineer",
    "company": "Lowe's",
    "linkedin": "",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Pranav%20Kutty_CAoYQnSt8_.jpeg?updatedAt=1716270778202"
  },
  {
    "name": "Yadav Rupeshkumar",
    "role": "Data Engineer",
    "company": "Atlan",
    "linkedin": "https://www.linkedin.com/in/rupeshkumar-yadav-89a40616a/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Rupeshkumar%20Yadav_oDmOcawhJ.jpeg?updatedAt=1716270779859"
  },
  {
    "name": "Aman Sharma",
    "role": "Software Engineer II",
    "company": "Rocket Software",
    "linkedin": "https://www.linkedin.com/in/aman-sharma-a46093174",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Aman%20Sharma_W1uDq31Mbx.jpeg?updatedAt=1716270775475"
  },
  {
    "name": "Sumit Paul",
    "role": "Full Stack Engineer",
    "company": "Wysa",
    "linkedin": "https://www.linkedin.com/in/sumit-paul189/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Sumit%20Paul_HLOIwI-sa.jpeg?updatedAt=1716270773956"
  },
  {
    "name": "Akshay Kapil",
    "role": "Software Engineer I",
    "company": "JLL Technologies",
    "linkedin": "",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Akshay%20Kapil_oasqV4aE4p.jpeg?updatedAt=1716270772689"
  },
  {
    "name": "Lattupalli Sai Sumanth",
    "role": "Software Engineer",
    "company": "uTrade Solutions",
    "linkedin": "https://www.linkedin.com/in/sai-sumanth-lattupalli-a51358170/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Akshay%20Kapil_oasqV4aE4p.jpeg?updatedAt=1716270772689"
  },
  {
    "name": "Bhupesh Parakh",
    "role": "Software Engineer",
    "company": "Thomson Reuters",
    "linkedin": "https://www.linkedin.com/in/bhupesh-parakh-a86b64124/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Bhupesh%20Parakh_2Ksyo2m26.jpeg?updatedAt=1716270772707"
  },
  {
    "name": "Mayank Srivastava",
    "role": "Associate Software Engineer",
    "company": "RafterOne",
    "linkedin": "https://www.linkedin.com/in/rsmayank",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Mayank%20S._aRCdFO6bjd.jpeg?updatedAt=1716270772710"
  },
  {
    "name": "Rimon Sarmah",
    "role": "Software Engineer",
    "company": "Purchasing Power",
    "linkedin": "",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Rimon%20Sarmah_258E97AEHZ.jpeg?updatedAt=1716270772746"
  },
  {
    "name": "Rahul Ray",
    "role": "Member of Technical Staff 2",
    "company": "Aquera",
    "linkedin": "https://www.linkedin.com/in/rahul-ray-821b4416b/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Rahul%20Ray_pp2V6-Iadj.jpeg?updatedAt=1716270772693"
  },
  {
    "name": "Akash Singh",
    "role": "Software Engineer",
    "company": "Exotel",
    "linkedin": "https://www.linkedin.com/in/akash-singh-495333157/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Akash%20Singh_YBsvwIwCA.jpeg?updatedAt=1716270772513"
  },
  {
    "name": "Sarvesh Pandey",
    "role": "Software Developer",
    "company": "Venturepact",
    "linkedin": "https://www.linkedin.com/in/sarvesh-pandey-430589135/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Sarvesh%20Pandey_bgtEHOP-k.jpeg?updatedAt=1716270772750"
  },
  {
    "name": "Parakram Singh",
    "role": "SDE-I (Android)",
    "company": "Chalo",
    "linkedin": "https://www.linkedin.com/in/parakram10/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Parakram%20Singh_G6QTEV709.jpeg?updatedAt=1716270770459"
  },
  {
    "name": "Jahnavi Prasad Srirampurapu",
    "role": "Solutions Consultant",
    "company": "WATI",
    "linkedin": "https://www.linkedin.com/in/jahnaviprasad/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Jahnavi%20Prasad_diqvWoAhd.jpeg?updatedAt=1716270769931"
  },
  {
    "name": "Ankit Shukla",
    "role": "SDE-I",
    "company": "InsuranceDekho",
    "linkedin": "https://www.linkedin.com/in/ankit-shukla1",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Ankit%20Shukla_ymyMz_xPrB.jpeg?updatedAt=1716270767873"
  },
  {
    "name": "Prerit Chaudhary",
    "role": "Software Engineer",
    "company": "InsuranceDekho",
    "linkedin": "https://www.linkedin.com/in/prerit-chaudhary-3857b416a/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Prerit%20Chaudhary_dJbDiYO5b.jpeg?updatedAt=1716270767882"
  },
  {
    "name": "Vaishnavi Jaiswal",
    "role": "SDE - I",
    "company": "HT Digital Streams",
    "linkedin": "https://www.linkedin.com/in/vaishnavijaiswal",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Vaishnavi%20Jaiswal_u85IkDk4d.jpeg?updatedAt=1716270767945"
  },
  {
    "name": "Himanshu Raj",
    "role": "Senior Software Engineer",
    "company": "Wednesday Solutions",
    "linkedin": "",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Himanshu%20Raj_o8w_8hutQj.jpeg?updatedAt=1716270767950"
  },
  {
    "name": "Abhi Kumar",
    "role": "Software Engineer",
    "company": "Quizizz",
    "linkedin": "https://www.linkedin.com/in/ahrefabhi/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Abhi%20Kumar_DZKtPx0dMH.jpeg?updatedAt=1716270767877"
  },
  {
    "name": "Kshitij Pandey",
    "role": "Software Developer II",
    "company": "MastersUnion",
    "linkedin": "https://www.linkedin.com/in/kshitij-pande/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Kshitij%20Pandey_nZ2iUdV8s.jpeg?updatedAt=1716270767862"
  },
  {
    "name": "Ankit Yadav- Done",
    "role": "Software Engineer",
    "company": "Findoc",
    "linkedin": "https://www.linkedin.com/in/ankit-yadav-b9a27a16b/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Ankit%20Yadav_oSidIKgDbF.jpeg?updatedAt=1716270767880"
  },
  {
    "name": "Saumy Srivastava",
    "role": "Site Reliability Engineer",
    "company": "LeadSquared",
    "linkedin": "https://www.linkedin.com/in/saumy-srivastava/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Saumy%20Srivastava_mvnNlVixo9.jpeg?updatedAt=1716270767948"
  },
  {
    "name": "Mohammad Amir Idreesi",
    "role": "Software Development Engineer",
    "company": "BUDDI AI",
    "linkedin": "http://linkedin.com/in/amir23feb",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Mohammad%20Amir%20Idreesi_2zZ0WyerKH.jpeg?updatedAt=1716270767166"
  },
  {
    "name": "Rajat Kumar Sharma",
    "role": "Software Development Engineer",
    "company": "BUDDI AI",
    "linkedin": "https://www.linkedin.com/in/rajat-sharma-b2437316a/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Rajat%20Sharma_stgHSB4DB.jpeg?updatedAt=1716270767163"
  },
  {
    "name": "Vinit Khollam",
    "role": "Software Engineer",
    "company": "Rtcamp",
    "linkedin": "https://www.linkedin.com/in/vinit-khollam-03716b1bb/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/vinit_khollam_0dRJkqRDYB.jpg"
  },
  {
    "name": "T Sujith Reddy",
    "role": "Full-stack Developer",
    "company": "HighRadius",
    "linkedin": "https://www.linkedin.com/in/thatiparthi-sujith-reddy-22a132193/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Thatiparthi%20sujith%20Reddy_qulve8rYl6.jpeg?updatedAt=1719638180949"
  },
  {
    "name": "Abhinav Rana",
    "role": "Software Engineer",
    "company": "KreditBee",
    "linkedin": "https://www.linkedin.com/in/abhinav-jrana/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Abhinav%20Rana_k8ecFJyFHr.jpeg?updatedAt=1719638180801"
  },
  {
    "name": "Altaf Siddique",
    "role": "Associate Software Engineer I",
    "company": "Carelon",
    "linkedin": "https://www.linkedin.com/in/altaf-s-7b3428136/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Altaf%20S._wFfhrwiVWo.jpeg?updatedAt=1719638180860"
  },
  {
    "name": "Sajan Kumar Singh",
    "role": "Software Development Engineer",
    "company": "Valuefy",
    "linkedin": "https://www.linkedin.com/in/sajanlpu/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Sajan%20Kumar%20Singh_TaRwpgzHrX.jpeg?updatedAt=1719638180861"
  },
  {
    "name": "Tamana Sharma",
    "role": "Associate Frontend Developer",
    "company": "VenturePact",
    "linkedin": "https://www.linkedin.com/in/tamana-sharma-872211192/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Tamana%20Sharma_jJFtTgMEu3.jpeg?updatedAt=1719638180796"
  },
  {
    "name": "Akula Tejesh",
    "role": "Software Engineer",
    "company": "GAVS Technologies",
    "linkedin": "https://www.linkedin.com/in/akula-t-27075b192/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Akula%20T._L1nTBW0n9F.jpeg?updatedAt=1719638180855"
  },
  {
    "name": "Sakshi Sai Kiran",
    "role": "Associate Engineer",
    "company": "RAH Infotech",
    "linkedin": "https://www.linkedin.com/in/sakshi-sai-kiran-608390193/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Sakshi%20Sai%20Kiran_VEgZGk3AD.jpeg?updatedAt=1722573323141"
  },
  {
    "name": "Shruti Sanjana",
    "role": "Software Engineer",
    "company": "SunLife",
    "linkedin": "https://www.linkedin.com/in/shruti-sanjana-707855192/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Shruti%20Sanjana_HQfkDEjmdt.jpeg?updatedAt=1719638180943"
  },
  {
    "name": "Naga Sai Surya Kartheek B",
    "role": "Data Analyst Intern",
    "company": "Capgemini",
    "linkedin": "https://www.linkedin.com/in/surya-kartheek/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Surya%20Kartheek%20Birudukota_L1491mmpCB.jpeg?updatedAt=1719638180804"
  },
  {
    "name": "Shivam Saurabh",
    "role": "Associate Software Engineer",
    "company": "Tech Mahindra",
    "linkedin": "https://www.linkedin.com/in/shivamsaurabh",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Shivam%20Saurabh_rEw8ev-7T.jpeg?updatedAt=1720021929994"
  },
  {
    "name": "Gaurish Sharma",
    "role": "Senior Analyst",
    "company": "EY",
    "linkedin": "https://www.linkedin.com/in/gaurish-sharma-bbbb75192",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Gaurish%20Sharma_wiPOyQ-YkK.jpeg?updatedAt=1720021930169"
  },
  {
    "name": "Shubham Petwal",
    "role": "Software Engineer",
    "company": "GeekyAnts",
    "linkedin": "https://www.linkedin.com/in/shubham-petwal-534238193/",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Shubham%20Petwal_tUGZtWGXx.jpeg?updatedAt=1720021930316"
  },
  {
    "name": "Surabhi Kumari",
    "role": "Software development Engineer",
    "company": "Capgemini",
    "linkedin": "https://www.linkedin.com/in/surabhi-kumari-72a19b193",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Surabhi%20Kumari_KLj69XjgC.jpeg?updatedAt=1720021930285"
  },
  {
    "name": "Rupinder Pal Singh",
    "role": "Senior Software Engineer",
    "company": "ValueLabs",
    "linkedin": "https://www.linkedin.com/in/rupinder-pal-singh-738240193",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Rupinder%20Pal%20Singh_88_pkDUqNv.jpeg?updatedAt=1722573036000"
  },
  {
    "name": "Gourav Malik",
    "role": "Software Developer",
    "company": "Accolite",
    "linkedin": "https://www.linkedin.com/in/gourav-malik-5a7896192",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/GOURAV%20MALIK__Olk0mGxf.jpeg?updatedAt=1722573035572"
  },
  {
    "name": "Molly Singh",
    "role": "Software Engineer",
    "company": "JPMorgan Chase & Co.",
    "linkedin": "https://www.linkedin.com/in/molly-singh-0728/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Molly%20Singh_P5lAkOZ_j.jpeg?updatedAt=1722573032945"
  },
  {
    "name": "Vegi Deepak",
    "role": "Associate Software Engineer",
    "company": "Carelon",
    "linkedin": "https://www.linkedin.com/in/vegi-deepak-416858192",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Vegi%20Deepak_ZTyEnBEqg.jpeg?updatedAt=1722573032801"
  },
  {
    "name": "Aditya Raj Singh",
    "role": "Member Technical",
    "company": "Broadridge",
    "linkedin": "https://www.linkedin.com/in/aditya-raj-singh-191b6b192",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Aditya%20Raj%20Singh_TpDcFrreEI.jpeg?updatedAt=1722573033028"
  },
  {
    "name": "Sajan Kumar Singh",
    "role": "Software Development Engineer",
    "company": "Valuefy Solutions",
    "linkedin": "https://www.linkedin.com/in/sajanlpu//",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Sajan%20Kumar%20Singh_jMOI3kNlYQ.jpeg?updatedAt=1722573033171"
  },
  {
    "name": "Akshay Kumar",
    "role": "Project Trainee",
    "company": "Bosch Global Software Technologies",
    "linkedin": "https://www.linkedin.com/in/akshay-kumar-26b394193",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Akshay%20Kumar_rN6Sll7379.jpeg?updatedAt=1722573033047"
  },
  {
    "name": "Pawan Chandra",
    "role": "Software Engineer",
    "company": "Acko",
    "linkedin": "",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Pawan%20Chandra_WxRuEvC2xi.jpeg?updatedAt=1723043933135"
  },
  {
    "name": "Rupeshkumar Yadav",
    "role": "Data Engineer",
    "company": "Atlan",
    "linkedin": "https://www.linkedin.com/in/rupeshkumar-yadav-89a40616a/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Rupeshkumar%20Yadav_QUDB2yVgL.jpeg?updatedAt=1723043933037"
  },
  {
    "name": "Aayush Kumar",
    "role": "SDET",
    "company": "ACKO",
    "linkedin": "https://www.linkedin.com/in/aayushkumar774/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Aayush%20Kumar_ECz_RXgC2A.jpeg?updatedAt=1723043933015"
  },
  {
    "name": "Ankit Kumar Giri",
    "role": "Software Engineer",
    "company": "Shipsy",
    "linkedin": "https://www.linkedin.com/in/ankitgiri949//",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Ankit%20Giri_WGvh01vCc2.jpeg?updatedAt=1723043934542"
  },
  {
    "name": "Abhay Kumar Singh",
    "role": "Digital Technology Analyst",
    "company": "Protium",
    "linkedin": "https://www.linkedin.com/in/a8hay",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/ABHAY%20KUMAR%20SINGH_jVJNvTz-JK.jpeg?updatedAt=1723043933011"
  },
  {
    "name": "Harsh Dubey",
    "role": "",
    "company": "NTT Data",
    "linkedin": "https://www.linkedin.com/in/harsh-dubey-7b97b4169",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Harsh%20Dubey_NQIE_4OON4.jpeg?updatedAt=1723043933007"
  },
  {
    "name": "Ashadapu Jeshwanth",
    "role": "Software Development Engineer In Test",
    "company": "ZS",
    "linkedin": "https://www.linkedin.com/in/jeshwanth-ashadapu-66a5a8198//",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/jeshwanth%20ashadapu_HzPMAj3Oof.jpeg?updatedAt=1723043933180"
  },
  {
    "name": "Abhishek Mishra",
    "role": "SDET",
    "company": "Deutsche Telekom",
    "linkedin": "https://www.linkedin.com/in/abhishek-mishra-53a742169/",
    "photo": "https://ik.imagekit.io/cipherschools/alumni_images/Abhishek%20Mishra_MaFIUE4C2.jpeg?updatedAt=1723043932781"
  }
];

export const ALUMNI_REVIEWS = [
  {
    "name": "Abhishek Bora",
    "company": "Capgemini",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Abhishek%20Bora_vzYU5IUhL5.jpg?updatedAt=1706350966938",
    "quote": "During my tenure of trainings with CypherSchools, regardless of being in a lockdown situation I found the trainings to be very engaging and resourcefull. I'll take that knowledge throughout my career especially Data Science."
  },
  {
    "name": "Shivam Pansy",
    "company": "PhonePe",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/SHIVAM%20PANSY_I-aJlyrMCa.jpeg?updatedAt=1706350982674",
    "quote": "I got into cipher school's program during the end of my second semester. It was a part of university collaboration and we were selected to get into this 15-day training solely on competitive programming. In those 15 days, i got so immersed in this field and decided to work hard and was able to crack coding rounds of some of the good companies. It was really exhilarating and interesting program. Thanks Cipher and ofcourse my university(LPU) for this wonderful experience."
  },
  {
    "name": "Ayush Mathur",
    "company": "Nagarro",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Ayush%20Mathur_CrVLQ4fktl.jpeg?updatedAt=1706350969914",
    "quote": "I had a fantastic experience with Cipherschools. Their machine learning and deep learning training were comprehensive and practical. The knowledge I gained from them not only enhanced my skills but also played a pivotal role in securing a position in an MNC."
  },
  {
    "name": "Anupam Mishra",
    "company": "Celebal Technologies",
    "photo": "https://ik.imagekit.io/cipherschools/Profile%20Photo%20-%20alumni/Anupam%20Mishra__CAmIoF0N.jpeg?updatedAt=1706351748732",
    "quote": "Cipher School's curriculum was outstanding. Instructors were competent and encouraging. Concepts were well understood due to excellent organization. I highly recommend it for skill enhancement."
  },
  {
    "name": "Shashank Kumar Pandey",
    "company": "Lovely Professional University",
    "photo": "",
    "quote": "Learned C++ Programming and DSA from Rohit Sir and Nandani Ma'am, which have helped me to solve coding questions on online platform like Leet Code, enhancing my proficiency and readiness for real-world applications. Grateful for the invaluable support and quality education provided by CipherSchools."
  },
  {
    "name": "Shivam Raj",
    "company": "Lovely Professional University",
    "photo": "",
    "quote": "Shruti Ma'am's Web Development course proved to be my ultimate solution. Through her expert guidance, I've not only mastered HTML, CSS, and JS but also gained proficiency in creating responsive websites"
  },
  {
    "name": "Akshat Sharma",
    "company": "Lovely Professional University",
    "photo": "",
    "quote": "Learning Python from Harshit Sir was super easy and fun. His teaching style made everything clear, and now I can handle Python projects like a pro. Big thanks to him and CipherSchools for making coding so enjoyable and accessible!"
  },
  {
    "name": "Niraj Kumar",
    "company": "Lovely Professional University",
    "photo": "",
    "quote": "In cipherSchools learning platform i like most their videos and easy to understand which is helpful for beginner students from zero to advance level & full support by mentors. from my side Thank you soo much to CipherSchools."
  },
  {
    "name": "Sumit Kumar",
    "company": "Lovely Professional University",
    "photo": "",
    "quote": "Thank you for a great course. Great presentation style with lots of opportunities."
  },
  {
    "name": "Suraj Kumar",
    "company": "Lovely Professional University",
    "photo": "",
    "quote": "The Course has been designed with industry level requirement and the explanation was really good ."
  },
  {
    "name": "Amrit Pal",
    "company": "Lovely Professional University",
    "photo": "",
    "quote": "This was probably one of the best course of MERN stack. Thank you for the experience."
  },
  {
    "name": "Mahammad Rafi Shaik",
    "company": "Lovely Professional University",
    "photo": "",
    "quote": "It was a great journey with cipherschools too sir...many new things we learned special thanks to @Harshit sir and @Prantosh Verma sir for giving thier time and great sessions for all of us ... ❤"
  }
];
