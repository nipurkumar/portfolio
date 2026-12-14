import raw from './skills.json';
import { projects, skillProjects } from './content';

const notes = [
  'Work with telemetry and incident evidence to move from detection to a documented response.',
  'Inspect endpoint, network or security event data and communicate what the evidence supports.',
  'Acquire, preserve and analyze digital evidence while maintaining an auditable record.',
  'Implement controls that limit access, preserve traceability and manage abuse.',
  'Express application logic and automate repeatable development or analysis tasks.',
  'Build usable interfaces that expose technical workflows to an operator or investigator.',
  'Implement service workflows and expose application data through APIs.',
  'Persist, retrieve and operate application data across deployed services.',
  'Model ownership, exchange and storage in decentralized workflows.',
  'Capture and analyze image inputs and integrate native application components.',
  'Understand how services communicate and how cloud infrastructure is monitored and secured.',
  'Build, debug and deploy software across local and hosted environments.'
];

const descriptions: Record<string,string> = {
 SIEM:'Collects and correlates security events so analysts can investigate across data sources.',
 Wireshark:'Inspects packet captures to understand network behavior and validate protocol observations.',
 'FTK Imager':'Acquires forensic disk images for examination while preserving the source evidence.',
 Autopsy:'Organizes filesystem artifacts, metadata and timeline evidence for digital investigation.',
 'Cryptographic hashing':'Produces a repeatable fingerprint for comparing evidence before and after handling.',
 'Chain of custody':'Documents who handled evidence, when responsibility changed and what was done.',
 'Evidence integrity verification':'Compares recorded hashes to detect changes in evidence across handling or transfer.',
 'Rate limiting':'Controls how quickly a client can consume resources at an API or proxy.',
 Solidity:'Defines state and business rules in smart contracts, including escrow and ownership.',
 IPFS:'Addresses distributed files by content so consumers can reference an exact artifact.',
 OpenCV:'Processes camera frames and image inputs for computer vision workflows.',
 FastAPI:'Exposes typed Python API endpoints for application workflows and data access.',
 PostgreSQL:'Stores structured application records with transactional consistency and relational constraints.',
 'Amazon CloudWatch':'Collects metrics and logs used to monitor a cloud workload.',
 'AWS EC2':'Runs cloud compute instances for workloads such as the research lab deployment.',
 'Log analysis':'Interprets event records and timestamps to support detection, investigation and reporting.'
};
export const domains = raw.map(([name, items], domain) => ({
  name:name as string,
  note:notes[domain],
  skills:(items as string[]).map((name,index)=>({name,id:`${domain}-${index}`,domain,description:descriptions[name]})),
  projects:skillProjects[domain]
}));
export type Skill = typeof domains[number]['skills'][number];
const normalized=(text:string)=>text.toLowerCase().replace(/\.js$/,'').replace(/[^a-z0-9]/g,'');
export function linksForSkill(skill:Skill) {
  return projects.filter(project=>project.stack.some(item=>normalized(item)===normalized(skill.name)));
}
