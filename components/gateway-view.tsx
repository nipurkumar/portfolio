'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useQuality, useTheme } from './navigation';
import { SceneBoundary, useScene } from './scene-state';

const Gateway=dynamic(()=>import('../graphics/gateway'),{ssr:false});

export default function GatewayView(){
 const quality=useQuality();
 const theme=useTheme();
 const host=useRef<HTMLDivElement>(null);
 const scene=useScene(host);
 const {active,reduced,failed,lost}=scene;
 const intro=useRef({progress:1});
 const timeline=useRef<gsap.core.Timeline|null>(null);
 const introLimit=useRef<ReturnType<typeof setTimeout>|null>(null);
 const firstVisit=useRef(true);
 const [playing,setPlaying]=useState(false);
 const ready=scene.attributes['data-ready'];

 const finish=useCallback(()=>{
  if(introLimit.current!==null){clearTimeout(introLimit.current);introLimit.current=null;}
  timeline.current?.kill();
  timeline.current=null;
  intro.current.progress=1;
  setPlaying(false);
  const hero=host.current?.parentElement;
  if(hero)gsap.set(hero.querySelectorAll('[data-reveal]'),{clearProps:'transform,clipPath'});
 },[host]);
 const onFailure=useCallback(()=>{lost();finish();},[lost,finish]);

 useEffect(()=>{
  try{firstVisit.current=!sessionStorage.getItem('nk-intro-v2');}catch{}
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const change=()=>{if(motion.matches)finish();};
  motion.addEventListener('change',change);
  return ()=>{
   motion.removeEventListener('change',change);
   timeline.current?.kill();
   if(introLimit.current!==null)clearTimeout(introLimit.current);
  };
 },[finish]);
 useEffect(()=>{
  if(!ready||!active||reduced||!firstVisit.current)return;
  const hero=host.current?.parentElement;
  if(!hero)return;
  firstVisit.current=false;
  try{sessionStorage.setItem('nk-intro-v2','done');}catch{}
  intro.current.progress=0;
  setPlaying(true);
  const tween=gsap.timeline({onComplete:finish});
  timeline.current=tween;
  // Finish the opening even when the animation ticker falls far behind wall time.
  introLimit.current=setTimeout(finish,7000);
  tween.to(intro.current,{progress:.46,duration:1.72,ease:'power2.out'})
   .to(intro.current,{progress:1,duration:1.92,ease:'power3.inOut'})
   .fromTo(hero.querySelectorAll('[data-reveal]'),{y:18,clipPath:'inset(0 0 20% 0)'},{y:0,clipPath:'inset(0 0 0% 0)',duration:.65,stagger:.08,ease:'power3.out'},2.65);
 },[active,ready,reduced,host,finish]);

 useEffect(()=>{
  if(active)timeline.current?.resume();
  else timeline.current?.pause();
 },[active]);

 return <>
  <div ref={host} className="gateway-stage" {...scene.attributes} data-intro={playing} aria-hidden="true">
   {scene.mounted&&<SceneBoundary key={scene.attempt} onFailure={onFailure}><Gateway quality={quality} theme={theme} active={active} reduced={reduced} intro={intro} onReady={scene.ready} onFailure={onFailure}/></SceneBoundary>}
  </div>
  {playing&&<button type="button" className="skip-intro" onClick={finish}>Skip introduction</button>}
  {failed&&<button type="button" className="skip-intro" onClick={scene.retry}>Retry 3D preview</button>}
 </>;
}
