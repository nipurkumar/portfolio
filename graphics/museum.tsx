'use client';

import { Canvas,useFrame,useThree } from '@react-three/fiber';
import { useEffect,useRef } from 'react';
import { Group,Vector3 } from 'three';
import { projects } from '../src/content';
import type { Quality,Theme } from '../components/navigation';
import { Sign,type Point } from './exhibit-primitives';
import { ArtParticles, Filament, Fold, type ArtForm } from './procedural-art';
import { pixelRatio,RenderBudget } from './render-budget';

export interface MuseumScene {type:'museum';selected:number;select:(index:number)=>void}
interface Props {exhibition:MuseumScene;quality:Quality;theme:Theme;active:boolean;reduced:boolean;onReady:()=>void;onLost:()=>void}

const forms:ArtForm[]=['threat','crystal','cipher','mechanism','face','flow','strata'];
const entrances:Point[]=projects.map((_,index)=>{
 const offset=index-3;
 return [offset*3.12,.28*Math.cos(index*1.6),-Math.abs(offset)*.68];
});
function EntranceArtifact({color,index,reduced,selected}:{color:string;index:number;reduced:boolean;selected:boolean}){
 return <>
  <Filament form={forms[index]} color={color} scale={.94} detail={selected?22:10} energy={selected?.6:0} reduced={reduced}/>
  {selected&&<ArtParticles form={forms[index]} color={color} count={500} scale={1.02} energy={.4} reduced={reduced}/>}
  {index===3?<mesh rotation={[.23,.2,.15]}><torusGeometry args={[.56,.07,8,36]}/><meshStandardMaterial color={color} roughness={.25} metalness={.68}/></mesh>:
   index===1?<mesh rotation={[.23,.4,.15]}><octahedronGeometry args={[.49,0]}/><meshStandardMaterial color={color} roughness={.18} metalness={.56} transparent opacity={.75}/></mesh>:
   <Fold color={color} scale={.57} phase={index*.7} reduced={reduced} kind={index===5?'wave':'ribbon'}/>}
 </>;
}

function Gallery({exhibition,theme,reduced,active,onReady,onLost}:Props){
 const objects=useRef<Group>(null);
 const aim=useRef(new Vector3());
 const focus=useRef(new Vector3());
 const goal=useRef(new Vector3());
 const goalScale=useRef(new Vector3(1,1,1));
 const gl=useThree(state=>state.gl);
 const viewport=useThree(state=>state.size);
 const invalidate=useThree(state=>state.invalidate);
 const selected=exhibition.selected;
 const background=theme==='light'?'#57656a':'#10181e';

 useEffect(()=>{
  const canvas=gl.domElement;
  const lost=(event:Event)=>{event.preventDefault();onLost();};
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextrestored',onReady);
  onReady();
  return ()=>{
   canvas.removeEventListener('webglcontextlost',lost);
   canvas.removeEventListener('webglcontextrestored',onReady);
  };
 },[gl,onReady,onLost]);
 useEffect(()=>{invalidate();},[selected,active,reduced,theme,invalidate]);

 useFrame(({camera,clock,pointer},delta)=>{
  const compact=viewport.width<490;
  const time=reduced?0:clock.elapsedTime;
  const ease=reduced?1:1-Math.exp(-Math.min(delta,.06)*5.8);
  if(selected<0){
   focus.current.set(.08,-.13,-1.04);
   goal.current.set(compact?1.7:2.15,compact?4.2:4.72,compact?23.9:17.9);
  }else{
   const [x,y,z]=entrances[selected];
   focus.current.set(x,y+.05,z);
   goal.current.set(x+(compact?.25:.48),y+.52,z+(compact?5.65:5.25));
  }
  if(!reduced){
   goal.current.x+=pointer.x*.44+Math.sin(time*.31)*.11;
   goal.current.y+=pointer.y*.22;
  }
  aim.current.lerp(focus.current,ease);
  camera.position.lerp(goal.current,ease);
  camera.lookAt(aim.current);

  objects.current?.children.forEach((object,index)=>{
   const lifted=index===selected;
   object.position.y=entrances[index][1]+.40+(lifted?.04:0)+(reduced?0:Math.sin(time*.74+index)*.045);
   const scale=lifted?1.20:1.04;
   object.scale.lerp(goalScale.current.setScalar(scale),ease);
   object.rotation.y=reduced?-.12:Math.sin(time*.36+index)*.12;
  });
 });

 return <>
  <color attach="background" args={[background]}/>
  <fog attach="fog" args={[background,21,43]}/>
  <hemisphereLight args={['#d8e6ec','#39424a',theme==='light'?1.72:1.32]}/>
  <directionalLight position={[-7,7,8]} color="#eee5db" intensity={2.55}/>
  <directionalLight position={[6,2,-5]} color="#9bbac5" intensity={1.65}/>
  <Filament form="wave" color="#6b8b97" position={[0,-1.8,-1.1]} scale={10.2} detail={12} reduced={reduced} opacity={.24}/>
  {entrances.map(([x,y,z],index)=>{
   const project=projects[index],focused=selected===index;
   return <group key={project.slug} position={[x,y,z]}>
    <group position={[0,.4,-.67]}>
     <Fold color={focused?project.color:'#697d86'} scale={1.06} phase={index*.5} reduced={reduced}/>
     <mesh rotation={[.18,.08,index*.12]}><torusGeometry args={[1.18,.014,5,64]}/><meshBasicMaterial color={project.color} transparent opacity={focused?.88:.34}/></mesh>
    </group>
    <Sign text={project.name} at={[0,-1.07,.45]} width={2.41} pixels={384}/>
    <mesh position={[0,.22,.8]} onClick={e=>{e.stopPropagation();exhibition.select(index);}}>
     <boxGeometry args={[2.85,3.1,1.2]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/>
    </mesh>
   </group>;
  })}
  <group ref={objects}>{entrances.map(([x,y,z],index)=><group key={index} position={[x,y+.45,z+.25]}><EntranceArtifact color={projects[index].color} index={index} reduced={reduced} selected={selected===index}/></group>)}</group>
 </>;
}

export default function MuseumCanvas(props:Props){
 return <Canvas dpr={pixelRatio(props.quality)} frameloop={props.active&&!props.reduced?'always':'demand'} camera={{position:[2.15,4.72,17.9],fov:46,near:.1,far:65}} gl={{antialias:props.quality!=='Low',powerPreference:'low-power'}}>
  <RenderBudget {...props}/>
  <Gallery {...props}/>
 </Canvas>;
}
