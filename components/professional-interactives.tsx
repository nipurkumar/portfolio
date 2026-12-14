'use client';

import { ArrowDownToLine, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect,useRef,useState } from 'react';
import { certificateSizes, credentials, education, experience, projects } from '../src/content';
import { domains, linksForSkill } from '../src/professional';
import { ProfessionalScene } from './professional-scene';

export function EducationJourney() {
 const [selected,select]=useState(0);
 const steps=useRef<(HTMLElement|null)[]>([]);
 const destination=useRef<number|null>(null);
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>{
    const visible=entries.find(entry=>entry.isIntersecting);
    if(!visible)return;
    const index=Number((visible.target as HTMLElement).dataset.milestone);
    if(destination.current!==null&&destination.current!==index)return;
    if(destination.current===index)destination.current=null;
    select(index);
  },{rootMargin:'-34% 0px -51% 0px'});
  const release=()=>{destination.current=null;};
  const keyboard=(event:KeyboardEvent)=>{
    if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key))release();
  };
  window.addEventListener('wheel',release,{passive:true});
  window.addEventListener('touchstart',release,{passive:true});
  window.addEventListener('keydown',keyboard);
  steps.current.forEach(node=>{if(node)observer.observe(node);});
  return ()=>{observer.disconnect();window.removeEventListener('wheel',release);window.removeEventListener('touchstart',release);window.removeEventListener('keydown',keyboard);};
 },[]);
 function travel(index:number) {
  destination.current=index;
  select(index);
  steps.current[index]?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 return <div className="education-journey">
  <div className="education-deck">
   <ProfessionalScene kind="education" selected={selected} onSelect={travel}/>
   <nav className="milestone-nav" aria-label="Academic milestones">{education.map(([year],i)=><button key={year} aria-pressed={selected===i} onClick={()=>travel(i)}>{i===1?'2022–26':year}</button>)}</nav>
  </div>
  <ol className="academic-timeline">{education.map(([year,title,place,detail],i)=><li key={title} data-milestone={i} ref={node=>{steps.current[i]=node;}}><p className="eyebrow">{year}{i===2?' · Class XII':i===3?' · Class X':''}</p><h2>{title}</h2><p>{place}</p><strong>{detail}</strong></li>)}</ol>
 </div>;
}
const chamberDetails=[
 ['Operations','Daily IT support and system-related tasks','Documentation','Organizational IT records and internal coordination'],
 ['Publishing','Decentralized music platform on Lens Protocol','Ownership','NFT publishing, verified downloads and peer-to-peer ownership transfer']
];
export function ExperienceChambers() {
 const [selected,select]=useState(0);
 const [period,title,company,description]=experience[selected];
 const [area,operation,area2,operation2]=chamberDetails[selected];
 return <div className="experience-layout">
  <ProfessionalScene kind="experience" selected={selected} onSelect={select}/>
  <div className="experience-controls" aria-label="Internship selection">{experience.map((record,i)=><button key={record[2]} onClick={()=>select(i)} aria-pressed={selected===i}><span>{record[0]}</span>{record[2]}</button>)}</div>
  <article className="chamber-record" aria-live="polite">
   <div><p className="eyebrow">{period}</p><h2>{company}</h2><p className="chamber-role">{title}</p></div>
   <div><p>{description}</p><dl><div><dt>{area}</dt><dd>{operation}</dd></div><div><dt>{area2}</dt><dd>{operation2}</dd></div></dl></div>
  </article>
 </div>;
}

const allSkills=domains.flatMap(domain=>domain.skills);
export function SkillExplorer() {
 const [query,search]=useState('');
 const [category,filter]=useState(-1);
 const [focused,focus]=useState(-1);
 const [skillId,setSkill]=useState('');
 const term=query.trim().toLowerCase();
 const matches=allSkills.filter(skill=>(category<0||skill.domain===category)&&(!term||skill.name.toLowerCase().includes(term)||domains[skill.domain].name.toLowerCase().includes(term)));
 const activeSkill=matches.find(skill=>skill.id===skillId);
 const activeDomain=activeSkill?.domain??focused;
 const domain=domains[activeDomain];
 const exact=activeSkill?linksForSkill(activeSkill):[];
 function selectSkill(id:string) {
  const skill=allSkills.find(item=>item.id===id);
  if(skill){setSkill(id);focus(skill.domain);}
 }
 return <div className="skills-layout">
  <div className="skill-stage"><ProfessionalScene kind="skills" selected={activeDomain} skill={activeSkill?.id} filter={category} visibleSkills={matches.map(skill=>skill.id)} onSelect={index=>{focus(index);setSkill('');}} onSkill={selectSkill}/><p>Drag to orbit. Select a node or use the searchable list.</p></div>
  <aside className="skill-inspector" aria-live="polite">
   <p className="eyebrow">{domain?.name||'Technical domains'}</p>
   <h2>{activeSkill?.name||domain?.name||'Explore by skill'}</h2>
   <p>{activeSkill?.description||domain?.note||'Select a domain to focus the graph, or choose an individual skill to see its context and related work.'}</p>
   {activeSkill&&!activeSkill.description&&<p>{activeSkill.name} is grouped under {domain.name.toLowerCase()} in the portfolio’s skills index.</p>}
   {domain&&<div className="skill-projects"><h3>{exact.length?'Projects using this skill':'Related domain projects'}</h3>{(exact.length?exact:domain.projects.map(i=>projects[i])).map(project=><Link key={project.slug} href={'/projects/'+project.slug}>{project.name} <ArrowUpRight size={15}/></Link>)}</div>}
  </aside>
  <div className="skill-browser">
   <div className="skill-filters"><label>Search skills<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="e.g. evidence integrity"/></label><label>Technical domain<select value={category} onChange={e=>{const index=Number(e.target.value);filter(index);focus(index);setSkill('');}}><option value={-1}>All domains</option>{domains.map((item,i)=><option key={item.name} value={i}>{item.name}</option>)}</select></label></div>
   <p role="status">{matches.length} matching {matches.length===1?'skill':'skills'}</p>
   <div className="skill-groups">{domains.map((item,i)=>{
    const list=matches.filter(skill=>skill.domain===i);
    if(!list.length)return null;
    return <section key={item.name}><h3><button type="button" onClick={()=>{focus(i);setSkill('');}}>{item.name}</button></h3><div>{list.map(skill=><button type="button" key={skill.id} aria-pressed={activeSkill?.id===skill.id} onClick={()=>selectSkill(skill.id)}>{skill.name}</button>)}</div></section>;
   })}</div>
  </div>
 </div>;
}
export function CredentialGallery() {
 const [selected,select]=useState(0);
 const dialog=useRef<HTMLDialogElement>(null);
 const [title,issuer,date,asset,url]=credentials[selected];
 const [width,height]=certificateSizes[asset]||[1,1];
 const open=()=>dialog.current?.showModal();
 const move=(step:number)=>select((selected+step+credentials.length)%credentials.length);
 return <div className="credential-gallery" onKeyDown={event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}
 }}>
  <ProfessionalScene kind="certifications" selected={selected} onSelect={select}/>
  <div className="credential-strip" aria-label="Choose a credential">{credentials.map(([name,issuer],i)=><button key={name} onClick={()=>select(i)} aria-pressed={selected===i}><span>{issuer}</span>{name}</button>)}</div>
  <div className="credential-caption">
   <div><p className="eyebrow">{issuer}</p><h2>{title}</h2><p>{date}</p>{asset&&<p>AWS training course completion credential.</p>}</div>
   <div className="credential-actions">
    {asset&&<><button type="button" className="pill" onClick={open}>Enlarge certificate</button><a href={asset} download className="pill">Download image <ArrowDownToLine size={16}/></a></>}
    {url&&<a className="pill" href={url}>Open credential <ArrowUpRight size={16}/></a>}
    <button type="button" aria-label="Previous credential" onClick={()=>move(-1)}><ChevronLeft size={21}/></button><button type="button" aria-label="Next credential" onClick={()=>move(1)}><ChevronRight size={21}/></button>
   </div>
  </div>
  <dialog ref={dialog} className="credential-dialog" aria-label="Certificate preview" onClick={event=>{if(event.target===event.currentTarget)dialog.current?.close();}}>
   <div><button type="button" onClick={()=>dialog.current?.close()}><X size={16}/> Close preview</button><h2>{title}</h2>
   {asset?<Image alt={title+' course completion certificate'} src={asset} width={width} height={height} unoptimized/>:<p>A public certificate image was not supplied for this entry.</p>}</div>
  </dialog>
 </div>;
}
