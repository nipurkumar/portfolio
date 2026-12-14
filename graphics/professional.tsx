'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef, type ComponentRef } from 'react';
import { CanvasTexture, DoubleSide, Group, MathUtils, Vector3 } from 'three';
import { useTexture } from '@react-three/drei';
import { domains } from '../src/professional';
import { certificateSizes, credentials } from '../src/content';
import type { Quality, Theme } from '../components/navigation';
import { RenderBudget, pixelRatio } from './render-budget';
import type { ThreeEvent } from '@react-three/fiber';
import { ArtParticles, Filament, Fold } from './procedural-art';
import { IdentityPortrait } from './identity-portrait';

export type Exhibit = 'about'|'education'|'experience'|'skills'|'certifications'|'achievements'|'resume'|'contact';
type Position = [number,number,number];
interface SceneProps {
 kind:Exhibit; selected:number; skill:string; filter:number; visibleSkills:string[];
 reduced:boolean; active:boolean; quality:Quality; theme:Theme; onReady:()=>void; onLost:()=>void;
 onSelect:(index:number)=>void; onSkill:(id:string)=>void;
}
const colors:Record<Exhibit,string>={about:'#c0a180',education:'#9dbdc9',experience:'#aa9abb',skills:'#94cad4',certifications:'#d3bb94',achievements:'#d2bc90',resume:'#aabcc7',contact:'#9bb7ca'};
const gold='#d6b58e';
const positions:Position[]=[[-4,0,1],[-1.4,.3,-1],[1.3,.6,-2.5],[4,1,-4]];
const domainPositions:Position[]=domains.map((_,i)=>{
 const a=i*Math.PI*2/6;
 return [Math.cos(a)*(i<6?2.75:2.4),i<6?-.85:.9,Math.sin(a)*(i<6?2.75:2.4)];
});
function Label({label,position,size=1.15,color='#efe8db'}:{label:string;position:Position;size?:number;color?:string}) {
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas'); canvas.width=512;canvas.height=160;
  const context=canvas.getContext('2d');
  if(context){
   context.fillStyle=color;context.font='700 100px Arial';context.textAlign='center';context.textBaseline='middle';
   context.fillText(label,256,82,500);
  }
  return new CanvasTexture(canvas);
 },[label,color]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <sprite position={position} scale={[size*3.2,size,1]}><spriteMaterial map={texture} transparent depthWrite={false} toneMapped={false}/></sprite>;
}

function Education({selected,onSelect,reduced}:{selected:number;onSelect:(index:number)=>void;reduced:boolean}) {
 const path=useMemo(()=>Array.from({length:76},(_,i)=>{const t=i/75;return [-4+8*t,-.62+1.35*t+.22*Math.sin(t*Math.PI*3),1-5*t] as Position;}),[]);
 return <>
  {[-.24,0,.24].map((offset,i)=><Line key={i} points={path.map(([x,y,z])=>[x,y+offset,z] as Position)} color={i===1?'#e5c8a1':'#75a7bb'} lineWidth={i===1?3:1}/>)}
  {positions.map((p,i)=><group key={i} position={p} onClick={event=>{event.stopPropagation();onSelect(i);}}>
   <Fold color={selected===i?'#d6b58e':'#658d9e'} scale={selected===i?.87:.66} phase={i*.7} reduced={reduced}/>
   <mesh><sphereGeometry args={[.85,12,8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
   <Label label={['2026','2022–26','2022','2019'][i]} position={[0,.07,.75]} size={.41}/>
   {selected===i&&<ArtParticles form="wave" color="#edcba3" position={[0,-.54,.05]} scale={.88} count={360} reduced={reduced}/>}
  </group>)}
 </>;
}
function Experience({selected,onSelect,reduced}:{selected:number;onSelect:(index:number)=>void;reduced:boolean}){
 return <>
  <Line points={[[-2.4,0,0],[-.9,.55,-.5],[.9,-.55,-.5],[2.4,0,0]]} color="#8096ad" lineWidth={1.5}/>
  {[0,1].map(i=><group key={i} position={[(i*2-1)*2.4,0,0]} onClick={e=>{e.stopPropagation();onSelect(i);}}>
    <Filament form={i?'wave':'branch'} color={i?'#c1a8e3':'#85bccc'} scale={selected===i?1.42:1.08} detail={20} energy={selected===i?1:0} reduced={reduced}/>
    <ArtParticles form={i?'cipher':'crystal'} color={i?'#e1c7f1':'#d6e8ec'} scale={1.13} count={600} energy={selected===i?.6:0} reduced={reduced}/>
    <Fold kind={i?'wave':'ribbon'} color={i?'#9786b0':'#567c8c'} scale={.86} phase={i*2} reduced={reduced}/>
    <mesh><sphereGeometry args={[1.5,12,8]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
    <Label label={i?'PUBLISHING':'IT OPERATIONS'} position={[0,-1.55,.85]} size={.35}/>
  </group>)}
 </>;
}
function SkillsGraph({selected,filter,skill,visibleSkills,onSelect,onSkill,reduced}:Pick<SceneProps,'selected'|'filter'|'skill'|'visibleSkills'|'onSelect'|'onSkill'|'reduced'>) {
 const visible=new Set(visibleSkills);
 return <>{domains.map((domain,index)=>{
   if(filter>=0&&filter!==index)return null;
   const nodes=domain.skills.filter(s=>visible.has(s.id));
   if(!nodes.length)return null;
   const [x,y,z]=domainPositions[index];
   const center:Position=[x,y,z];
   return <group key={domain.name}>
    <Line points={[[0,0,0],[x*.36,y*.18+.3,z*.35],[x*.72,y*.72-.17,z*.8],center]} color={selected===index?'#b4dae4':'#455d69'} lineWidth={selected===index?1.5:.65}/>
    <mesh position={center} onClick={(e)=>{e.stopPropagation();onSelect(index);}}><dodecahedronGeometry args={[selected===index?.18:.13,0]}/><meshStandardMaterial color={selected===index?gold:'#629da9'} emissive="#172d39" metalness={.65}/></mesh>
    {selected===index&&<Filament form="branch" color="#7fbac9" position={center} scale={.83} reduced={reduced} detail={13} opacity={.48}/>}
    {selected===index&&<Label label={domain.name.toUpperCase()} position={[x,y+.39,z]} size={.38}/>}
    {nodes.map((node,i)=>{
      const angle=i*Math.PI*2/nodes.length;
      const point:Position=[x+Math.cos(angle)*.69,y+Math.sin(angle)*.54,z+Math.cos(angle*2)*.48];
      return <group key={node.id}>
       <Line points={[center,[x+(point[0]-x)*.38,y+(point[1]-y)*.8,z+(point[2]-z)*.43+.15],point]} color={node.id===skill?'#ffd49e':'#547384'} lineWidth={node.id===skill?2:.7}/>
       <mesh position={point} onClick={(e)=>{e.stopPropagation();onSkill(node.id);}}><sphereGeometry args={[node.id===skill?.105:.064,8,6]}/><meshStandardMaterial color={node.id===skill?gold:'#a3cee0'} emissive={node.id===skill?'#6e4422':'#26434e'} roughness={.23}/></mesh>
       {node.id===skill&&<Label label={node.name} position={[point[0],point[1]+.22,point[2]]} size={.29}/>}
      </group>;
    })}
   </group>;
 })}</>;
}
function credentialPosition(index:number,selected:number):Position {
 const offset=index-selected;
 return [offset*1.78,-Math.abs(offset)*.12,-Math.abs(offset)*.68];
}
function Certificate({index,selected,onClick,asset}:{index:number;selected:number;onClick:(event:ThreeEvent<MouseEvent>)=>void;asset?:string}) {
 const active=index===selected;
 const angle=MathUtils.clamp((selected-index)*.21,-.4,.4);
 return <group position={credentialPosition(index,selected)} rotation={[0,angle,0]} scale={active?1.27:1} onClick={onClick}>
  <Fold color={active?'#c8a984':'#647e91'} scale={.88} position={[0,0,-.26]} phase={index} reduced/>
  <mesh position={[0,0,-.065]}><planeGeometry args={[1.56,1.19]}/><meshStandardMaterial color={active?'#b9a385':'#65737d'} metalness={.65} roughness={.3}/></mesh>
  {active&&[-.18,-.35,-.52].map((z,i)=><mesh key={i} position={[.13*i,-.07*i,z]} rotation={[0,.15*i,.08*i]}><planeGeometry args={[1.67,1.25]}/><meshStandardMaterial color="#a5c4ce" transparent opacity={.16} depthWrite={false} side={DoubleSide}/></mesh>)}
  {active&&<mesh position={[0,.617,.08]}><boxGeometry args={[1.64,.033,.045]}/><meshBasicMaterial color="#e5c899"/></mesh>}
  {asset?<CertificateTexture asset={asset}/>:<Label label={credentials[index][1].split(' · ')[0]} position={[0,.05,.075]} size={.29}/>}

 </group>;
}
function CertificateTexture({asset}:{asset:string}) {
 const map=useTexture(asset);
 const [width,height]=certificateSizes[asset]??[1,.71];
 return <mesh position={[0,0,.067]}><planeGeometry args={[1.34,1.34*height/width]}/><meshBasicMaterial map={map} toneMapped={false}/></mesh>;
}
function ResumeDocument({reduced}:{reduced:boolean}){
 const preview=useTexture('/assets/resume-preview.webp');
 return <group position={[0,.05,.15]} rotation={[.06,-.14,.05]}>
  <Fold kind="paper" color="#c7d4de" scale={1.13} position={[0,0,-.48]} reduced={reduced}/>
  <Fold kind="wave" color="#788fa4" scale={.9} position={[0,-.65,-.78]} phase={1.5} reduced={reduced}/>
  <mesh position={[0,0,.038]}><planeGeometry args={[1.71,2.42]}/><meshBasicMaterial map={preview} toneMapped={false}/></mesh>
  <Label label="PUBLIC RÉSUMÉ" position={[0,-1.55,.17]} size={.25}/>
 </group>;
}
function ContactStation({reduced}:{reduced:boolean}){
 return <group position={[0,.12,0]}>
  <Filament form="wave" color="#9bcddd" scale={2.05} detail={25} reduced={reduced}/>
  <ArtParticles form="wave" color="#f0d8a9" scale={2.18} count={900} reduced={reduced}/>
  {['EMAIL','GITHUB','LINKEDIN'].map((label,i)=><group key={label} position={[(i-1)*1.53,.34*Math.sin(i*2),.52]}>
   <Fold color={['#bba080','#62899c','#7c9fae'][i]} scale={.48} phase={i*1.3} reduced={reduced}/>
   <Label label={label} position={[0,-.83,.25]} size={.28}/>
  </group>)}
 </group>;
}
function Objects(props:SceneProps) {
 const {kind,selected,onSelect}=props;
 if(kind==='about')return <IdentityPortrait reduced={props.reduced} active={props.active} quality={props.quality} theme={props.theme}/>;
 if(kind==='education')return <Education selected={selected} onSelect={onSelect} reduced={props.reduced}/>;
 if(kind==='experience')return <Experience selected={selected} onSelect={onSelect} reduced={props.reduced}/>;
 if(kind==='skills')return <SkillsGraph {...props}/>;
 if(kind==='certifications')return <>{credentials.map(([, , ,asset],i)=><Certificate key={i} index={i} selected={selected} asset={asset} onClick={(event)=>{event.stopPropagation();onSelect(i);}}/>)}</>;
 if(kind==='achievements')return <group>
  <Filament form="strata" color="#bda383" scale={2.7} detail={22} reduced={props.reduced} opacity={.48}/>
  {[326,27.98,36035].map((value,i)=><group key={value} position={[(i-1)*1.95,i===0?.42:-.26,.35+i*.13]}>
   <Fold color="#ac8c61" scale={.78} position={[0,-.22,-.45]} phase={i} reduced={props.reduced}/>
   <ArtParticles form="crystal" color="#dec49c" scale={.8} count={300} position={[0,-.12,-.19]} reduced={props.reduced}/>
   <Label label={String(value).replace('36035','36,035')} position={[0,.12,0]} size={i===0?.75:.6}/>
   <Label label={['GATE SCORE','MARKS / 100','ALL INDIA RANK'][i]} position={[0,-.32,.12]} size={.29}/>
  </group>)}
 </group>;
 if(kind==='resume')return <ResumeDocument reduced={props.reduced}/>;
 return <ContactStation reduced={props.reduced}/>;
}

function ExhibitStage(props:SceneProps) {
 const {kind,selected,reduced,onReady,onLost}=props;
 const gl=useThree(state=>state.gl);
 const camera=useThree(state=>state.camera);
 const invalidate=useThree(state=>state.invalidate);
 const light=props.theme==='light';
 const background=kind==='about'?(light?'#c9bfb0':'#191513'):(light?'#52636b':'#111922');
 const size=useThree(state=>state.size);
 const ambient=useRef<Group>(null);
 const orbitTarget=useRef(new Vector3());
 const controls=useRef<ComponentRef<typeof OrbitControls>>(null);
 const target=useRef(new Vector3());
 const cameraGoal=useRef(new Vector3());
 const orbitMoved=useRef(false);
 const focus=useMemo(()=>{
  if(kind==='education'){
   const [x,y,z]=positions[selected]||positions[0];
   return [x*.81,y,z] as Position;
  }
  if(kind==='experience')return [selected===0?-1.85:1.85,0,0] as Position;
  if(kind==='skills'&&selected>=0)return domainPositions[selected].map(value=>value*.78) as Position;
  return [0,0,0] as Position;
 },[kind,selected]);
 useEffect(()=>{
  const contextLost=(e:Event)=>{e.preventDefault();onLost();};
  const canvas=gl.domElement;
  canvas.addEventListener('webglcontextlost',contextLost);
  canvas.addEventListener('webglcontextrestored',onReady);
  onReady();
  return ()=>{canvas.removeEventListener('webglcontextlost',contextLost);canvas.removeEventListener('webglcontextrestored',onReady);};
 },[gl,onReady,onLost]);
 useEffect(()=>{
  orbitMoved.current=false;
  invalidate();
 },[focus,invalidate]);
 useFrame(({clock,pointer})=>{
   const time=reduced?0:clock.elapsedTime;
   const distance=kind==='about'?Math.max(6.9,5.65/Math.max(.45,size.width/Math.max(1,size.height))):kind==='education'?8.4:kind==='skills'?8.9:kind==='contact'?7.3:kind==='certifications'?5.8:kind==='resume'?6.25:7.7;
   target.current.set(...focus);
   const pace=reduced?1:.072;
   if(kind==='skills') {
    if(!orbitMoved.current) {
      cameraGoal.current.set(focus[0]+.45,focus[1]+1.7,focus[2]+distance);
      camera.position.lerp(cameraGoal.current,pace);
      orbitTarget.current.lerp(target.current,pace);
      controls.current?.target.copy(orbitTarget.current);
      camera.lookAt(orbitTarget.current);
    }
   } else if(kind==='about'){
    cameraGoal.current.set(0,0,distance);
    camera.position.lerp(cameraGoal.current,pace);
    orbitTarget.current.set(0,0,0);
    camera.lookAt(orbitTarget.current);
   } else {
    cameraGoal.current.set(focus[0]+(reduced?0:pointer.x*.37)+Math.sin(time*.22)*.18,focus[1]+.43+(reduced?0:pointer.y*.28),focus[2]+distance);
    camera.position.lerp(cameraGoal.current,pace);
    orbitTarget.current.lerp(target.current,pace);
    camera.lookAt(orbitTarget.current);
   }
   if(ambient.current){ambient.current.position.y=kind==='about'?0:Math.sin(time*.65)*.085;if(kind==='contact')ambient.current.rotation.z=Math.sin(time*.48)*.045;}
 });
 return <>
  <color attach="background" args={[background]}/>
  <fog attach="fog" args={[background,8,27]}/>
  <ambientLight intensity={light?1.3:1}/>
  <directionalLight position={[4,5,7]} color="#e8efff" intensity={3}/>
  <pointLight position={[-4,1,2]} intensity={68} color={colors[kind]}/>
  <group ref={ambient}><Objects {...props}/></group>
  {kind==='skills'&&<OrbitControls ref={controls} makeDefault enablePan={false} enableDamping={!reduced} minDistance={2.5} maxDistance={18} onStart={()=>{orbitMoved.current=true;}}/>}
 </>;
}
export default function Scene(props:SceneProps) {
 return <Canvas dpr={pixelRatio(props.quality)} frameloop={props.active&&!props.reduced?'always':'demand'} camera={{position:[0,.55,9],fov:44,near:.1,far:70}} gl={{antialias:props.quality!=='Low',powerPreference:'low-power'}}>
  <RenderBudget {...props}/>
  <Suspense fallback={null}><ExhibitStage {...props}/></Suspense>
 </Canvas>;
}
