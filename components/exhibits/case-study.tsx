import Link from 'next/link';
import { ArrowLeft,ArrowRight } from 'lucide-react';
import { projects,type Project } from '../../src/content';
import { EvidenceLab,ScanLab,SocLab } from './labs';
import { ProjectActions, ProjectBrief } from './project-summary';

type Kind='noctyrax'|'evinexus'|'scanchain';
const caseData={
 noctyrax:{room:'SOC Command Centre',nav:['Event intake','Rule evaluation','Alert triage','Incident and review'],layers:[['Next.js analyst workspace','Telemetry, alerts, investigation and evidence views'],['FastAPI control plane','Rule evaluation, correlation, tenancy and review operations'],['PostgreSQL and Redis','Investigation state, audit records and operational coordination']],Lab:SocLab},
 evinexus:{room:'Forensic Laboratory',nav:['Evidence acquisition','Hash verification','Versioned storage','Custody history'],layers:[['Evidence workspace','Acquisition metadata, evidence inventory and custody views'],['FastAPI and PostgreSQL','Custody, access control, object references and audit records'],['MinIO versioned objects','Evidence bytes and SHA-256 verification']],Lab:EvidenceLab},
 scanchain:{room:'Communication Network',nav:['Compose','Inspect','Deliver or isolate','Record'],layers:[['React client','Compose and review message status'],['Node.js inspection service','Evaluate submitted message and attachment policy'],['Solidity contracts','Record security status and track trust updates']],Lab:ScanLab}
} as const;
export function isExhibit(slug:string):slug is Kind{return Object.hasOwn(caseData,slug);}

function Architecture({kind}:{kind:Kind}){
 const data=caseData[kind];
 return <section className="case-architecture" aria-labelledby="architecture-title">
  <h2 id="architecture-title">Technical architecture</h2>
  <ol className="architecture-layers">{data.layers.map(([label,description])=><li key={label}><strong>{label}</strong><span>{description}</span></li>)}</ol>
 </section>;
}
function Notes({project}:{project:Project}){
 return <section className="case-notes"><h2>Engineering notes</h2><dl>{[['Security considerations',project.security],['Implementation challenge',project.challenge]].map(([title,text])=><div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl></section>;
}
function Workflow({project,kind}:{project:Project;kind:Kind}){
 return <section className="case-workflow"><h2>Project workflow</h2><ol>{project.flow.map(([label,description],index)=><li key={label}><strong>{caseData[kind].nav[index]??label}</strong><p>{description}</p></li>)}</ol></section>;
}
export function CaseStudy({kind,project,index}:{kind:Kind;project:Project;index:number}){
 const {room,Lab}=caseData[kind];
 const next=projects[(index+1)%projects.length];
 const previous=projects[(index-1+projects.length)%projects.length];
 return <article className={'container case-study case-'+kind+' project-palette-'+project.slug}>
  <header className="case-intro">
   <div><Link className="case-back" href="/projects"><ArrowLeft size={16}/> Project museum</Link><p className="eyebrow">{room}</p><h1>{project.name}</h1><p className="case-title">{project.title}</p></div>
   <div className="case-intro-copy"><p>{project.overview}</p><ProjectActions project={project} inline/></div>
  </header>
  <ProjectBrief project={project}/>
  <Lab/>
  {kind==='scanchain'&&<Workflow project={project} kind={kind}/>}
  <Architecture kind={kind}/>
  {kind!=='scanchain'&&<Workflow project={project} kind={kind}/>}
  <Notes project={project}/>
  <nav className="case-neighbors" aria-label="Other exhibitions"><Link href={'/projects/'+previous.slug}><ArrowLeft size={17}/> {previous.name}</Link><Link href="/projects">Project museum</Link><Link href={'/projects/'+next.slug}>{next.name} <ArrowRight size={17}/></Link></nav>
 </article>;
}
