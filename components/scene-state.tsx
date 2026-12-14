'use client';

import { Component, startTransition, useCallback, useEffect, useState, type ReactNode, type RefObject } from 'react';

type Phase='waiting'|'loading'|'ready'|'unavailable'|'lost';
let webglAvailable:boolean|undefined;
function supportsWebGL(){
 if(webglAvailable===undefined){
  try{
   const context=document.createElement('canvas').getContext('webgl2');
   webglAvailable=!!context;
   context?.getExtension('WEBGL_lose_context')?.loseContext();
  }catch{webglAvailable=false;}
 }
 return webglAvailable;
}

export function useScene(host:RefObject<HTMLDivElement|null>){
 const [phase,setPhase]=useState<Phase>('waiting');
 const [active,setActive]=useState(false);
 const [reduced,setReduced]=useState(false);
 const [attempt,setAttempt]=useState(0);
 const ready=useCallback(()=>setPhase('ready'),[]);
 const lost=useCallback(()=>setPhase('lost'),[]);
 const retry=useCallback(()=>{
  webglAvailable=undefined;
  setPhase('waiting');
  setAttempt(value=>value+1);
 },[]);

 useEffect(()=>{
  const node=host.current;
  if(!node)return;
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  const motion=()=>setReduced(preference.matches);
  let visible=false;
  let checked=false;
  const sync=()=>{
   const draw=visible&&!document.hidden;
   setActive(draw);
   if(draw&&!checked){
    checked=true;
    setPhase(supportsWebGL()?'loading':'unavailable');
   }
  };
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   sync();
  });
  observer.observe(node);
  document.addEventListener('visibilitychange',sync);
  preference.addEventListener('change',motion);
  startTransition(motion);
  return ()=>{
   observer.disconnect();
   document.removeEventListener('visibilitychange',sync);
   preference.removeEventListener('change',motion);
  };
 },[attempt,host]);

 const mounted=phase==='loading'||phase==='ready'||phase==='lost';
 const failed=phase==='lost'||phase==='unavailable';
 return {
  attempt,mounted,failed,ready,lost,retry,reduced,active:active&&!failed,
  attributes:{'data-ready':phase==='ready','data-active':active&&!failed,'data-motion':reduced?'reduced':'ambient','data-graphics':phase},
 };
}

export class SceneBoundary extends Component<{children:ReactNode;onFailure:()=>void},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){this.props.onFailure();}
 render(){return this.state.failed?null:this.props.children;}
}

export function SceneFallback({retry,children}:{retry:()=>void;children:string}){
 return <aside className="scene-recovery">
  <p role="status"><strong>3D preview unavailable.</strong> {children}</p>
  <button type="button" onClick={retry}>Retry 3D preview</button>
 </aside>;
}
