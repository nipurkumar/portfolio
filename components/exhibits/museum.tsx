'use client';
import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Map } from 'lucide-react';
import { projects } from '../../src/content';
import { ExhibitViewport } from './viewport';
import { demonstrationPath } from '../../src/project-navigation';

const objects=['Telemetry globe','Evidence archive','Message inspection network','Smart contract escrow vault','Procedural facial mesh','Local request laboratory','USB acquisition workstation'];
export function Museum(){
 const [selected,select]=useState(-1);
 const project=projects[selected];
 const next=(offset:number)=>select(current=>current<0?(offset>0?0:projects.length-1):(current+offset+projects.length)%projects.length);
 return <>
  <section className="museum-floor" aria-label="Museum navigation" onKeyDown={event=>{
   if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
   if(['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();next(event.key==='ArrowRight'?1:-1);}
   if(event.key==='Home'){event.preventDefault();select(-1);}
  }}>
   <ExhibitViewport exhibition={{type:'museum',selected,select}} caption="Illustrative 3D museum. Select an entrance in the scene or use the exhibit controls."/>
   <div className="museum-controls">
    <button type="button" aria-label="Previous exhibition" onClick={()=>next(-1)}><ArrowLeft size={19}/></button>
    <button type="button" aria-pressed={selected<0} onClick={()=>select(-1)}><Map size={17}/> Overview</button>
    <button type="button" aria-label="Next exhibition" onClick={()=>next(1)}><ArrowRight size={19}/></button>
    <span className="museum-count">{selected<0?'7 entrances':`${selected+1} / 7`}</span>
   </div>
   <div className="museum-preview" aria-live="polite">
    {project?<><div><p className="eyebrow">{project.field} · {objects[selected]}</p><h2>{project.name}</h2></div><p>{project.overview}</p><div className="museum-preview-actions"><Link className="pill solid" href={'/projects/'+project.slug}>Enter exhibition <ArrowUpRight size={16}/></Link><a className="pill" href={demonstrationPath(project.slug)}>Open demonstration <ArrowUpRight size={16}/></a></div></>:<><h2>Explore the exhibitions</h2><p>Use the arrows, select an entrance, or choose a project from the list below.</p></>}
   </div>
   <nav className="museum-tabs" aria-label="Choose an exhibition">{projects.map((item,i)=><button key={item.slug} type="button" aria-pressed={selected===i} onClick={()=>select(i)}>{item.name}</button>)}</nav>
  </section>

 </>;
}
