import type { ProjectSlug } from './project-navigation';

export interface Project {
  slug: ProjectSlug;
  name: string;
  title: string;
  field: string;
  color: string;
  repo?: string;
  demo?: string;
  stack: string[];
  overview: string;
  problem: string;
  solution: string;
  security: string;
  challenge: string;
  outcome: string;
  limits: string;
  flow: [string, string][];
}

export const name = 'Nipur Kumar';
export const email = 'nipurkumar84@gmail.com';
export const phone = '+91 84333 25953';
export const location = 'Srinagar, Jammu and Kashmir, India';
export const profiles = {
  GitHub: 'https://github.com/nipurkumar',
  LinkedIn: 'https://www.linkedin.com/in/nipur-kumar-44621825a',
  LeetCode: 'https://leetcode.com/u/Nipur/',
  HackerRank: 'https://www.hackerrank.com/profile/CYS1B_1720067'
};
export const bio = 'I’m pursuing an M.Tech in Cyber Forensics at NIELIT Srinagar after completing my B.Tech in Computer Science and Engineering (Cyber Security) at PSIT Kanpur. I’m interested in security operations, incident response and digital evidence. I work on software projects and forensic investigations to put what I learn into practice.';
export const education = [
  ['2026–Present','M.Tech · Cyber Forensics','National Institute of Electronics and Information Technology (NIELIT), Srinagar','Currently pursuing · Expected graduation 2028'],
  ['2022–2026','B.Tech · Computer Science and Engineering (Cyber Security)','Pranveer Singh Institute of Technology (PSIT), Kanpur','CGPA 7.12/10'],
  ['2022','Senior Secondary Education','Sky Valley International School','CBSE · 72.4%'],
  ['2019','Secondary Education','Oxford Model Senior Secondary School, Kanpur','CBSE · 85.83%']
];
export const experience = [
  ['Feb–Jun 2026 · Kanpur · On-site','IT Management Intern','JS Exports International','Helped with daily IT operations, system-related tasks, IT documentation, operational records and internal coordination.'],
  ['Jun–Jul 2024 · Remote','Full Stack Developer Intern','SubLabs','Contributed to a decentralized music platform on Lens Protocol, working on NFT-based music publishing, verified downloads and peer-to-peer ownership transfer with Solidity, React, IPFS, Polygon and smart contracts.']
];
export const certificateSizes:Record<string,readonly [number,number]>={
  '/assets/aws-cloud.jpg':[1102,570],
  '/assets/aws-blockchain.jpg':[160,86],
};
export const credentials = [
  ['AWS Cloud Practitioner Essentials','AWS Training & Certification','4 October 2025 · Course completion','/assets/aws-cloud.jpg'],
  ['Designing Blockchain Solutions using Amazon Managed Blockchain','AWS Training & Certification','4 October 2025 · Course completion','/assets/aws-blockchain.jpg'],
  ['Ethereum Developer Bootcamp with Solidity','Udemy','24 February 2025 · Course completion','','https://www.udemy.com/certificate/UC-b2494301-a241-4e58-b1a6-a8b2f0eec5fe/'],
  ['SOC Analyst Level 1 & 2 Masterclass','Udemy · Selfcode Academy','Completed'],
  ['Cybersecurity Job Simulation','Mastercard · Forage','Completed']
];
export const roles = ['SOC Analyst L1/L2','Cybersecurity Analyst','Digital Forensics Analyst','Incident Response Analyst','Security Operations Analyst','Threat Intelligence Analyst','Junior Security Engineer','Cybersecurity Research Intern','Full Stack Developer','Blockchain Developer'];
export const skillProjects = [
  [0,5],[0,6],[1,6],[0,1,5],[0,2,3,4],[0,1,2,3,4],[0,1,2,4,5],[0,1,4,5],[2,3],[4],[5],[0,5,6]
];
export const projects: Project[] = [
 { slug:'noctyrax', name:'NocTyraX', title:'SOC Alert Triage & Investigation Platform', field:'Security operations', color:'#a4c3d3', repo:'NocTyraX', demo:'https://noctyrax.vercel.app',
   stack:['Next.js','React','TypeScript','FastAPI','PostgreSQL','Redis','Docker','WebGL'],
   overview:'A SOC workspace for alert triage, incident investigation and response approval.',
   problem:'Analysts need to correlate incoming alerts, preserve context and document decisions across a shared queue.',
   solution:'A triage workflow connects detection, IOC matching, ATT&CK assessments, investigation timelines, evidence and approval-based defensive response.',
   security:'The design uses role-based access, tenant isolation, audit logging, session controls, MFA and passkeys.',
   challenge:'Carrying tenant and identity context consistently through pooled database connections, background work and analyst actions.',
   outcome:'I built a demonstration of alert triage, investigation and response approval using synthetic security events.',
   limits:'Enterprise SIEM integrations, external response execution and production readiness have not been independently verified.',
   flow:[['Ingest','Receive three synthetic security events.'],['Classify','Group a suspicious login and unusual process activity into one analyst review.'],['Investigate','Link the host, account and evidence to a timeline.'],['Approve','Record a proposed containment action for supervisor review.']] },
 { slug:'evinexus', name:'EviNexus', title:'Digital Evidence Management and Forensic Investigation Platform', field:'Digital evidence', color:'#c0c1d6', repo:'EviNexus', demo:'https://evinexus.vercel.app',
   stack:['Next.js','React','TypeScript','FastAPI','PostgreSQL','Redis','MinIO','Docker','SHA-256'],
   overview:'A tool for managing digital evidence, verifying file integrity and tracking chain of custody.',
   problem:'Investigators need to establish which evidence was examined and how it moved between custodians.',
   solution:'Object storage holds evidence versions while a relational record carries access controls, integrity metadata and audit history.',
   security:'SHA-256 checks bytes against the recorded digest. Roles, custody records and audit events capture separate controls.',
   challenge:'Coordinating restoration of evidence versions and database metadata while preserving their references.',
   outcome:'In my storage-only recovery test, both synthetic evidence versions retained their original hashes.',
   limits:'Coordinated database and object-store recovery remains unverified. The exhibit makes no legal admissibility or accreditation claim.',
   flow:[['Acquire','Register a synthetic evidence item and record its source.'],['Fingerprint','Calculate a SHA-256 fingerprint for the acquired bytes.'],['Store','Record the object version and log the custody event.'],['Verify','Compare the current digest with the recorded fingerprint.']] },
 { slug:'scanchain',name:'ScanChain',title:'Blockchain-Secured Communication Platform',field:'Secure messaging',color:'#afcfc0',repo:'ScanChain',demo:'https://scanchain.vercel.app',
   stack:['Solidity','React','Node.js','Hardhat','Smart contracts'],
   overview:'A secure messaging prototype with threat screening, encrypted communication and smart contracts.',
   problem:'File and message exchanges need a consistent path for threat inspection and recording the decision.',
   solution:'A scan service classifies submissions, blocks flagged content and records security status through smart contracts.',
   security:'The exhibit uses synthetic labels. Encryption-related workflows and trust scoring require separate review before production use.',
   challenge:'Keeping a scan decision and an asynchronous on-chain record consistent.',
   outcome:'The prototype checks messages and attachments, blocks flagged content and updates trust scores.',
   limits:'Independent cryptographic and smart-contract audits have not been established.',
   flow:[['Compose','Create a synthetic message with a file label.'],['Inspect','The example policy identifies the label as unsafe.'],['Isolate','Block delivery and report the decision.'],['Record','Represent the security event in a simulated blockchain confirmation.']] },
 { slug:'worksync',name:'WorkSync',title:'Decentralized Freelancing Platform',field:'Smart contracts',color:'#c5b9a7',repo:'WorkSync',demo:'https://worksync-zeta.vercel.app',
   stack:['Ethereum','Solidity','React','Ethers.js','IPFS','Hardhat'],
   overview:'A freelancing platform with smart-contract escrow and IPFS-based work submissions.',
   problem:'A client and freelancer need predictable funding, submission and payment milestones.',
   solution:'A smart contract models jobs and escrow while IPFS references and SHA-256 support work submission and integrity checks.',
   security:'Funding and settlement are exercised in simulated or test-network workflows. Successful submission alone is insufficient to establish acceptance.',
   challenge:'Handling wallet state, contract address configuration and integer units consistently across frontend calls.',
   outcome:'I tested the workflow from job application and freelancer selection to work delivery, escrow release and reviews in simulated or test-network conditions.',
   limits:'The portfolio demonstration uses a fictional balance and requires no wallet or real cryptocurrency.',
   flow:[['Post','A client opens a fictional 1 ETH job.'],['Fund','Lock the fictional amount in escrow.'],['Submit','Attach a synthetic IPFS work reference.'],['Release','Client approval releases the simulated escrow.']] },
 { slug:'fras',name:'FRAS',title:'Face Recognition Attendance System',field:'Computer vision',color:'#b6c4b3',repo:'FaceAttendanceRecognitionSystem',demo:'https://fras-v2.vercel.app',
   stack:['Python','OpenCV','dlib','FastAPI','MongoDB','React'],
   overview:'An attendance system with face enrollment, recognition and attendance reports.',
   problem:'Manual roll call takes class time and requires subsequent record entry.',
   solution:'Capture a frame, find a face, compare its encoding with an enrolled record and record attendance when accepted.',
   security:'Facial templates require consent, limited retention and access controls. The exhibit uses fictional inputs and does not access the camera.',
   challenge:'Lighting, pose and dependency compatibility affect recognition and deployment.',
   outcome:'I implemented face enrollment, attendance recording and report downloads.',
   limits:'Recognition accuracy across different populations and real-world conditions has not been independently evaluated.',
   flow:[['Enroll','Associate a fictional identifier with a template.'],['Detect','Locate a face in a synthetic frame.'],['Compare','Compare sample and enrollment templates.'],['Record','Store an attendance event after a satisfactory match.']] },
 { slug:'aws-investigation',name:'Cloud DDoS Research',title:'Simulation and Analysis of DDoS Attack Against Cloud Infrastructure',field:'Controlled research',color:'#d6bc97',
   stack:['AWS EC2','CloudWatch','Nginx','Docker','Flask','Gunicorn','Locust','Kali Linux','Linux network namespaces'],
   overview:'My study of HTTP traffic and Nginx rate limiting in a local lab, with a separate AWS monitoring exercise.',
   problem:'Evaluate whether a reverse proxy can limit excess requests while preserving service for requests within policy.',
   solution:'Compare local Nginx, Flask and Gunicorn request results across four experiments. Observe CPU, network and status metrics on a separate AWS EC2 deployment.',
   security:'Nginx supplied HTTP 429 responses in the rate-limiting test. The AWS deployment used an EC2 security group and CloudWatch monitoring.',
   challenge:'Interpreting multiple namespace source identities while accounting for their shared physical host.',
   outcome:'I recorded 1,724 requests across four local experiments. The rate-limiting test rejected 59.02% of requests; the controlled multi-source test rejected 20%.',
   limits:'The request experiments ran locally. No DDoS traffic was directed at AWS. This exhibit replays recorded counts and sends no test traffic.',
   flow:[['Baseline','190 of 190 requests succeeded.'],['Increased load','742 of 742 requests succeeded.'],['Rate limiting','300 requests succeeded and 432 received HTTP 429.'],['Multi-source','48 of 60 requests succeeded across three namespace source identities.']] },
 { slug:'insider-threat',name:'Insider Threat Investigation',title:'Digital Investigation of Insider Threats in an Organizational Environment',field:'Academic forensics',color:'#d2afa0',
   stack:['FTK Imager','Autopsy','The Sleuth Kit','EWF Tools','PowerShell','Kali Linux','Windows','SHA-256','MD5','SHA-1','E01','FAT32'],
   overview:'My academic USB forensic investigation, covering acquisition, hash verification and FAT32 analysis using synthetic evidence.',
   problem:'Determine what is on the acquired USB image and separate findings from assumptions about who copied the files.',
   solution:'Acquire the USB image in segmented E01 format, verify its integrity, examine FAT32 and reconstruct observations from extracted records and metadata.',
   security:'Acquisition verification, per-segment SHA-256 comparison and custody documentation support reproducibility.',
   challenge:'The loss of the original Windows event-log export prevents independent re-examination of earlier Windows observations.',
   outcome:'For case INS-2026-001 (14–15 November 2026), I acquired an approximately 31 GB USB into 18 E01 segments. All 18 SHA-256 hashes matched across Windows and Kali. I extracted three synthetic documents and examined deleted and orphaned entries.',
   limits:'The image establishes document presence. It cannot independently identify the person who copied the files or establish the exact transfer.',
   flow:[['Acquire','Image the source USB into 18 E01 segments.'],['Verify','Compare recorded segment fingerprints on Windows and Kali.'],['Examine','Inspect the FAT32 partition and review file and directory entries.'],['Reconstruct','Extract three synthetic documents and review metadata for the timeline.']] }
];
