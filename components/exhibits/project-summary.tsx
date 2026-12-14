import Link from 'next/link';
import { ArrowDown,ArrowUpRight } from 'lucide-react';
import { projects,type Project } from '../../src/content';
import { ProjectIllustration } from './project-illustration';
import { demonstrationPath,labAnchors } from '../../src/project-navigation';

export function ProjectActions({project,inline=false}:{project:Project;inline?:boolean}){
 const lab=inline?'#'+labAnchors[project.slug]:demonstrationPath(project.slug);
 return <div className={inline?'case-links':'catalog-actions'}>
  {inline
   ? <a className="pill solid" href={lab}>Open demonstration <ArrowDown size={15}/></a>
   : <a href={lab} aria-label={`Open ${project.name} demonstration`}>Try demo <ArrowUpRight size={14}/></a>}
  {project.repo&&<a className={inline?'pill':undefined} href={'https://github.com/nipurkumar/'+project.repo} aria-label={inline?undefined:`${project.name} GitHub repository`}>GitHub <ArrowUpRight size={14}/></a>}
  {project.demo&&<a className={inline?'pill':undefined} href={project.demo} aria-label={inline?undefined:`${project.name} live application`}>Live site <ArrowUpRight size={14}/></a>}
 </div>;
}

export function ProjectBrief({project}:{project:Project}){
 return <section className="project-brief" aria-labelledby="project-brief-title">
  <h2 id="project-brief-title">Engineering summary</h2>
  <dl>
   <div><dt>Outcome</dt><dd>{project.outcome}</dd></div>
   <div><dt>Limitations</dt><dd>{project.limits}</dd></div>
   <div><dt>Problem</dt><dd>{project.problem}</dd></div>
   <div><dt>Approach</dt><dd>{project.solution}</dd></div>
  </dl>
  <ul className="case-stack" aria-label="Technology stack">{project.stack.map(item=><li key={item}>{item}</li>)}</ul>
 </section>;
}

export function ProjectCatalog(){
 return <ul className="project-catalog">
  {projects.map(project=><li className={'catalog-entry project-palette-'+project.slug} key={project.slug}>
   <ProjectIllustration slug={project.slug}/>
   <div className="catalog-identity">
    <p className="eyebrow">{project.field}</p>
    <h3><Link href={'/projects/'+project.slug} prefetch={false}>{project.name} <ArrowUpRight size={19}/></Link></h3>
    <p className="catalog-stack">{project.stack.slice(0,3).join(' · ')}</p>
   </div>
   <div className="catalog-result"><p>{project.overview}</p><ProjectActions project={project}/></div>
  </li>)}
 </ul>;
}
