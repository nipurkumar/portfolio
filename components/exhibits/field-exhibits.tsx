import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { projects, type Project } from '../../src/content';
import { CloudLab, ForensicLab, FrasLab, WorkSyncLab } from './field-labs';
import { ProjectActions, ProjectBrief } from './project-summary';

const exhibits={
 worksync:{category:'Smart contract exhibition',subtitle:'An agreement, held in escrow.',Lab:WorkSyncLab},
 fras:{category:'Computer vision exhibition',subtitle:'How a face becomes a comparison.',Lab:FrasLab},
 'aws-investigation':{category:'Cloud security laboratory',subtitle:'Four local experiments. One separate deployment.',Lab:CloudLab},
 'insider-threat':{category:'Forensic examination chamber',subtitle:'INS-2026-001',Lab:ForensicLab},
} as const;
export type FieldExhibit=keyof typeof exhibits;
export function isFieldExhibit(slug:string):slug is FieldExhibit{return Object.hasOwn(exhibits,slug);}

const assetPath='/assets/exhibitions/';
function Figure({image,alt,caption,width,height}:{image:string;alt:string;caption:string;width:number;height:number}){
 return <figure className="report-figure"><a href={assetPath+image}><Image src={assetPath+image} alt={alt} width={width} height={height} sizes="(max-width: 700px) 93vw, 560px"/></a><figcaption>{caption}</figcaption></figure>;
}
function SourceEvidence({kind}:{kind:FieldExhibit}){
 if(kind==='fras')return <section className="report-section" aria-labelledby="fras-source">
  <h2 id="fras-source">FRAS attendance workspace</h2>
  <Figure image="fras-dashboard.webp" alt="FRAS source application showing an empty training workspace with attendance, sessions, enrollment and reporting navigation" caption="Captured from the supplied local FRAS build in a fresh SQLite-backed training workspace. The supplied build uses supervised one-to-one verification. The portfolio lab compares fictional vectors across three references to illustrate ambiguity." width={1120} height={744}/>
 </section>;
 if(kind==='aws-investigation')return <section className="report-section" id="report-evidence" aria-labelledby="research-evidence" tabIndex={-1}>
  <h2 id="research-evidence">Figures from the research report</h2>
  <div className="report-grid">
   <Figure image="local-counts.webp" alt="Bar chart of successful and rejected requests in the three documented single-source experiments" caption="Local Locust runs. The two unthrottled runs recorded zero rejections." width={1080} height={579}/>
   <Figure image="namespace-counts.webp" alt="Three namespace sources each recorded 16 successful requests and four rejections" caption="Local multi-source experiment. Source addresses replaced with labels." width={1080} height={540}/>
  </div>
  <h3>Separate AWS deployment</h3>
  <Figure image="aws-deployment.webp" alt="Actual deployed research page identifying AWS EC2 and Nginx" caption="AWS reachability screenshot. Cropped to remove browser chrome and the instance address." width={900} height={180}/>
 </section>;
 if(kind==='insider-threat')return <section className="report-section" id="report-evidence" aria-labelledby="forensic-evidence" tabIndex={-1}>
  <h2 id="forensic-evidence">Figures from the case report</h2>
  <Figure image="forensic-workflow.webp" alt="Investigation diagram linking the scenario, earlier endpoint observations, physical acquisition, integrity verification and filesystem analysis" caption="Controlled investigation workflow from the report." width={1080} height={327}/>
  <div className="report-grid forensic-figures">
   <Figure image="acquisition-settings.webp" alt="FTK Imager acquisition settings with the output path redacted" caption="Acquisition settings captured in FTK Imager. Output path redacted." width={500} height={386}/>
   <Figure image="forensic-counts.webp" alt="Report chart showing three extracted documents, 18 image segments and categories of orphaned entries" caption="Selected examination counts from the academic case." width={920} height={381}/>
  </div>
 </section>;
 return null;
}
function CaseLimits({kind}:{kind:FieldExhibit}){
 if(kind==='insider-threat')return <aside className="case-limits" aria-labelledby="evidential-limitations">
  <h2 id="evidential-limitations">Evidential limitations</h2>
  <p><strong>The original Windows event-log export was lost and could not be independently re-examined. The USB establishes file presence at acquisition and cannot independently identify who copied the documents or establish the exact transfer.</strong></p>
  <details><summary>Examination caveats</summary><ul>
   <li>No file-access event 4663 was found in the exported set. Observed process-creation events had blank command lines. The user-created transfer record is not an independent audit source.</li>
   <li>FAT32 last-write timestamps can survive copying and do not establish copy time.</li>
   <li>Sleuth Kit identified a deleted entry absent from Autopsy’s All Deleted Files view. Orphaned data can be incomplete or overwritten. File type and entropy do not establish intent.</li>
  </ul></details>
 </aside>;
 if(kind==='aws-investigation')return <aside className="case-limits" aria-labelledby="research-limitations">
  <h2 id="research-limitations">Experimental scope and limitations</h2>
  <p><strong>All four measured experiments ran in a controlled local lab. The AWS exercise demonstrated deployment, defensive configuration and monitoring. No load tests or DDoS traffic targeted AWS.</strong></p>
  <details><summary>Experimental caveats</summary><ul>
   <li>Locust used one local environment. The three network namespace identities also shared one physical host.</li>
   <li>The increased-load run did not exhaust the service. Results apply to the tested profiles and depend on client identification, request policy and burst allowance.</li>
   <li>Fast HTTP 429 responses affect aggregate latency. CloudWatch metrics use different units and do not establish an attack or an AWS response to one.</li>
   <li>The AWS deployment used a small demonstration instance serving a simple landing page. Reachability depended on the restricted source network.</li>
  </ul></details>
 </aside>;
 return null;
}
export function FieldExhibitionPage({kind,project,index}:{kind:FieldExhibit;project:Project;index:number}){
 const {category,subtitle,Lab}=exhibits[kind];
 const previous=projects[(index+projects.length-1)%projects.length];
 const next=projects[(index+1)%projects.length];
 return <article className={'container case-study field-exhibit field-'+kind+' project-palette-'+project.slug}>
  <header className="field-heading">
   <Link className="case-back" href="/projects"><ArrowLeft size={16}/> Project museum</Link>
   <div className="field-title"><p className="eyebrow">{category}</p><h1>{project.name}</h1><p className="case-title">{project.title}</p></div>
   <div className="field-entry"><p className="field-subtitle">{subtitle}</p><p>{project.overview}</p>
    <ProjectActions project={project} inline/>
   </div>
  </header>
  <ProjectBrief project={project}/>
  {(kind==='aws-investigation'||kind==='insider-threat')&&<nav className="research-index" aria-label="Research sections">
   <a href={kind==='aws-investigation'?'#research-limitations':'#evidential-limitations'}>Research limitations <ArrowRight size={14}/></a>
   <a href={kind==='aws-investigation'?'#cloud-lab':'#forensic-lab'}>Demonstration <ArrowRight size={14}/></a>
   <a href="#report-evidence">Report figures <ArrowRight size={14}/></a>
  </nav>}
  {(kind==='aws-investigation'||kind==='insider-threat')&&<CaseLimits kind={kind}/>}
  <Lab/>
  <SourceEvidence kind={kind}/>
  <section className="case-notes" aria-labelledby="engineering-notes">
   <h2 id="engineering-notes">Engineering notes</h2>
   <dl>{[['Security',project.security],['Implementation challenge',project.challenge]].map(([label,description])=><div key={label}><dt>{label}</dt><dd>{description}</dd></div>)}</dl>
  </section>
  <nav className="case-neighbors" aria-label="Other exhibitions"><Link href={'/projects/'+previous.slug}><ArrowLeft size={17}/> {previous.name}</Link><Link href="/projects">Project museum</Link><Link href={'/projects/'+next.slug}>{next.name} <ArrowRight size={17}/></Link></nav>
 </article>;
}
