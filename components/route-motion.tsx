'use client';

import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { useEffect,useRef } from 'react';

const fragments=Array.from({length:28},(_,i)=>{
 const angle=i*2.39996;
 return {x:50+Math.cos(angle)*(9+i*.66),y:50+Math.sin(angle)*(8+i*.67),angle:angle*180/Math.PI};
});

export function RouteMotion(){
 const path=usePathname();
 const previous=useRef(path);
 const stage=useRef<HTMLDivElement>(null);
 const progress=useRef<gsap.core.Timeline|null>(null);
 const clickedPath=useRef('');
 const timeout=useRef<ReturnType<typeof setTimeout>|null>(null);
 function reset(){
  progress.current?.kill();
  if(timeout.current)clearTimeout(timeout.current);
  const node=stage.current;
  if(node)gsap.set([node,...node.querySelectorAll('*')],{clearProps:'all'});
 }
 useEffect(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const prepare=()=>{
   const node=stage.current;
   if(!node||motion.matches)return;
   reset();
   const wings=node.querySelectorAll('.route-wing');
   const debris=node.querySelectorAll('polygon');
   gsap.set(node,{visibility:'visible'});
   progress.current=gsap.timeline()
    .fromTo(wings,{scaleX:0,rotateY:52},{scaleX:.83,rotateY:12,duration:.31,stagger:.04,ease:'power3.out'})
    .fromTo(debris,{scale:.12,x:index=>(index%2?-1:1)*125,y:index=>index%2?-72:42,opacity:0},{scale:1,x:0,y:0,opacity:1,duration:.27,stagger:{amount:.08}},0);
   timeout.current=setTimeout(reset,850);
  };
  const click=(event:MouseEvent)=>{
   if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!(event.target instanceof Element))return;
   const anchor=event.target.closest<HTMLAnchorElement>('a[href]');
   if(!anchor||anchor.download||anchor.hasAttribute('download')||anchor.target)return;
   const url=new URL(anchor.href,location.href);
   if(url.origin===location.origin&&url.pathname!==location.pathname&&!url.pathname.startsWith('/assets/')){
    clickedPath.current=url.pathname;
    prepare();
   }
  };
  const change=()=>{if(motion.matches)reset();};
  document.addEventListener('click',click,true);
  const pop=()=>{if(location.pathname!==previous.current){clickedPath.current=location.pathname;prepare();}};
  window.addEventListener('popstate',pop);
  motion.addEventListener('change',change);
  return ()=>{document.removeEventListener('click',click,true);window.removeEventListener('popstate',pop);motion.removeEventListener('change',change);reset();};
 },[]);
 useEffect(()=>{
  if(previous.current===path)return;
  previous.current=path;
  const node=stage.current;
  if(!node||matchMedia('(prefers-reduced-motion: reduce)').matches){reset();return;}
  const prepared=clickedPath.current===path&&node.style.visibility==='visible';
  clickedPath.current='';
  const heading=document.querySelector<HTMLElement>('#main h1');
  let text:gsap.core.Tween|undefined;
  if(heading&&path!=='/')text=gsap.fromTo(heading,{clipPath:'inset(0 0 65% 0)',y:13},{clipPath:'inset(0 0 0% 0)',y:0,duration:.38,delay:.12,clearProps:'clipPath,transform'});
  progress.current?.kill();
  if(timeout.current)clearTimeout(timeout.current);
  const wings=node.querySelectorAll('.route-wing');
  const debris=node.querySelectorAll('polygon');
  gsap.set(node,{visibility:'visible'});
  progress.current=gsap.timeline({onComplete:reset})
   .fromTo(wings,{scaleX:prepared?.84:.52,rotateY:14},{scaleX:0,rotateY:68,duration:.34,ease:'power3.inOut'})
   .fromTo(debris,{opacity:.75,scale:1},{opacity:0,scale:.13,x:index=>(index%2?-1:1)*180,y:index=>index%2?-58:65,duration:.29,stagger:{amount:.12}},0);
  return ()=>{text?.revert();};
 },[path]);
 return <div ref={stage} className="route-motion" aria-hidden="true"><i className="route-wing"/><i className="route-wing"/><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">{fragments.map(({x,y,angle},i)=><polygon key={i} points={`${x-1},${y} ${x},${y-1.2} ${x+1.1},${y+.4} ${x},${y+1}`} transform={`rotate(${angle} ${x} ${y})`}/>)}</svg></div>;
}
