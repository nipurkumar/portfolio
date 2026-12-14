'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';
import { useQuality, useTheme } from './navigation';
import type { Exhibit } from '../graphics/professional';
import { SceneBoundary, SceneFallback, useScene } from './scene-state';

const Scene=dynamic(()=>import('../graphics/professional'),{ssr:false});
const noop=()=>{};
const empty:string[]=[];
interface Props {
 kind:Exhibit;selected?:number;skill?:string;filter?:number;visibleSkills?:string[];
 onSelect?:(index:number)=>void;onSkill?:(id:string)=>void;
}

export function ProfessionalScene({kind,selected=0,skill='',filter=-1,visibleSkills=empty,onSelect=noop,onSkill=noop}:Props){
 const quality=useQuality();
 const theme=useTheme();
 const host=useRef<HTMLDivElement>(null);
 const scene=useScene(host);
 return <>
  <div className={'pro-scene scene-'+kind} ref={host} {...scene.attributes} aria-hidden="true">
   {scene.mounted&&<SceneBoundary key={scene.attempt} onFailure={scene.lost}><Scene kind={kind} selected={selected} skill={skill} filter={filter} visibleSkills={visibleSkills} quality={quality} theme={theme} active={scene.active} reduced={scene.reduced} onReady={scene.ready} onLost={scene.lost} onSelect={onSelect} onSkill={onSkill}/></SceneBoundary>}
  </div>
  {scene.failed&&<SceneFallback retry={scene.retry}>{kind==='about'?'The portrait and biography are still available.':'The content and controls on this page are still available.'}</SceneFallback>}
 </>;
}
