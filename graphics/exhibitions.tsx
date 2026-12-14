'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import { Color, Group, MathUtils, Vector3 } from 'three';
import { relatedEvents, type SocState } from '../src/demos/soc';
import type { EvidenceState } from '../src/demos/evidence';
import { participants, type Draft, type ScanState } from '../src/demos/scan';
import type { Quality, Theme } from '../components/navigation';
import { RenderBudget, pixelRatio } from './render-budget';

import { Sign, type Point } from './exhibit-primitives';
import { ArtParticles, Filament, Fold } from './procedural-art';
import { BiometricRoom, CloudRoom, EscrowRoom, ForensicRoom, fieldCamera, type FieldScene } from './field-scenes';
export type Exhibition =
 | {type:'soc';state:SocState;selected:string;select:(id:string)=>void}
 | {type:'evidence';state:EvidenceState;select:(version:number)=>void}
 | {type:'scan';state:ScanState;draft:Draft;record:number;select:(id:number)=>void}
 | FieldScene;
interface SceneProps {exhibition:Exhibition; quality:Quality; theme:Theme; active:boolean; reduced:boolean; onReady:()=>void; onLost:()=>void;}

const pale='#a5cdda', amber='#d7ac7e', violet='#baa9dd', green='#a9ddc7';
const roomLight={
 soc: {background:'#0e232d',key:'#d3ebf6',rim:'#6baebf',fill:'#d2bb9b',keyAt:[-3,6,5] as Point},
 evidence: {background:'#252136',key:'#e7dff3',rim:'#a49abb',fill:'#e1c4ae',keyAt:[-2,7,2] as Point},
 scan: {background:'#102620',key:'#d8f1e8',rim:'#81b7a2',fill:'#ccad93',keyAt:[-4,4,5] as Point},
 escrow: {background:'#201d26',key:'#f2e2c7',rim:'#9d9dbb',fill:'#d1a972',keyAt:[-4,5,4] as Point},
 biometric: {background:'#0e2429',key:'#d6f3f5',rim:'#7fcecd',fill:'#b1c1b4',keyAt:[-2,5,4] as Point},
 cloud: {background:'#172428',key:'#e4edf1',rim:'#a7b3a6',fill:'#d9bf93',keyAt:[-3,7,3] as Point},
 forensic: {background:'#2a2027',key:'#f3e7dc',rim:'#aaa7be',fill:'#d6ac98',keyAt:[-1,8,2] as Point},
};

const center=new Vector3();
const regionPoints:Point[]=[[-1.9,.65,2.2],[.3,1.27,2.5],[1.49,-.38,2.03]];
const nodes:Point[]=[[-4.3,.2,.3],[-3.5,1.9,-2.4],[-3.8,-1.5,-1.6],[0,.25,0],[3.7,.08,1.3],[3.75,-1.42,-1.5]];

function Arc({from,to,color}:{from:Point;to:Point;color:string}){
 const points:Point[]=Array.from({length:20},(_,i)=>{
  const t=i/19;
  return [MathUtils.lerp(from[0],to[0],t),MathUtils.lerp(from[1],to[1],t)+Math.sin(t*Math.PI)*.55,MathUtils.lerp(from[2],to[2],t)];
 });
 return <Line points={points} color={color} lineWidth={1.35}/>;
}
function SocRoom({scene,reduced}:{scene:Extract<Exhibition,{type:'soc'}>;reduced:boolean}){
 const {state,selected,select}=scene;
 const incident=state.incident;
 const count=relatedEvents(state).length;
 const alarm=state.alerts.length>0;
 return <>
  <group position={[-1.1,.18,-.35]}>
   <Filament form="threat" color="#739bb0" scale={2.25} detail={26} reduced={reduced} energy={alarm?.6:0}/>
   <ArtParticles form="threat" color={alarm?'#e7b38a':'#c4e5ed'} scale={2.19} count={1300} energy={alarm?.65:.1} reduced={reduced}/>
   <Fold color="#537f90" scale={1.45} reduced={reduced}/>
   <Sign text="SYNTHETIC TELEMETRY" at={[0,-2.35,.4]} width={2.35}/>
  </group>
  {state.events.map((event,i)=>{
   const base=regionPoints[event.region];
   const point:Point=[base[0]+.24*Math.cos(i*2.4),base[1]+.32*Math.sin(i*2.4),base[2]+.1];
   const alert=state.alerts.some(item=>item.event.id===event.id);
   return <group key={event.id} onClick={e=>{e.stopPropagation();select(event.id);}}>
    <Arc from={[-1.1,.18,.8]} to={point} color={alert?amber:pale}/>
    <group position={point}>
     <mesh rotation={[.3,i,.45]}><icosahedronGeometry args={[selected===event.id?.26:.16,1]}/><meshStandardMaterial color={alert?amber:pale} emissive={alert?'#864522':'#244c60'} roughness={.27} metalness={.35}/></mesh>
     {selected===event.id&&<Filament form="threat" color={amber} scale={.43} detail={9} reduced={reduced}/>}
    </group>
   </group>;
  })}
  {incident&&<group position={[2.5,.1,.3]}>
   <Filament form="crystal" color={incident.response==='approved'?green:incident.response==='rejected'?'#e69885':amber} scale={1.13} detail={18} reduced={reduced}/>
   <mesh rotation={[.4,.3,.6]}><octahedronGeometry args={[.43,0]}/><meshStandardMaterial color={amber} metalness={.55} roughness={.25}/></mesh>
   {Array.from({length:Math.min(3,count+1)},(_,i)=>{const point:Point=[Math.cos(i*2.1)*1.05,Math.sin(i*2.1)*1.1,.45];return <group key={i}><Arc from={[0,0,.15]} to={point} color={pale}/><mesh position={point}><octahedronGeometry args={[.13,0]}/><meshBasicMaterial color={pale}/></mesh></group>;})}
   {incident.evidence&&<mesh position={[0,-1.25,.25]}><icosahedronGeometry args={[.21,1]}/><meshStandardMaterial color={violet} metalness={.4}/></mesh>}
   <Sign text="INCIDENT / RESPONSE" at={[0,-1.65,.4]} width={1.8}/>
  </group>}
 </>;
}
function EvidenceRoom({scene,reduced}:{scene:Extract<Exhibition,{type:'evidence'}>;reduced:boolean}){
 const {state,select}=scene;
 const mismatch=!!state.comparison&&state.comparison.expected!==state.comparison.observed;
 const verified=!!state.comparison&&!mismatch;
 const color=mismatch?'#ed9b86':verified?green:violet;
 const custody=state.custodian==='Review examiner'?.65:-.65;
 return <>
  <group position={[custody,.18,-.6]}>
   <Filament form="crystal" color={color} scale={1.86} detail={28} energy={mismatch?1:0} reduced={reduced}/>
   <ArtParticles form="crystal" color={color} scale={1.91} energy={mismatch?1:0} count={1100} reduced={reduced}/>
   {state.digest&&<mesh rotation={[.2,.3,.45]}><octahedronGeometry args={[.78,0]}/><meshStandardMaterial color={color} metalness={.45} roughness={.21} transparent opacity={.56} depthWrite={false}/></mesh>}
   {state.versions.slice(0,8).map((version,i)=><mesh key={version.id} position={[0,(i-(state.versions.length-1)/2)*.24,0]} rotation={[Math.PI/2,i*.15,0]}><torusGeometry args={[.74+i*.045,.018,6,42]}/><meshBasicMaterial color={version.id===state.active?amber:violet}/></mesh>)}
   <Sign text={mismatch?'INTEGRITY MISMATCH':verified?'HASH MATCH':'SHA-256'} at={[0,-1.86,.4]} width={2.1}/>
  </group>
  {state.versions.map((version,i)=>{
   const point:Point=[(i-(state.versions.length-1)/2)*.83,-2.02,1.45];
   const prior=state.versions.findIndex(parent=>parent.id===version.parent);
   return <group key={version.id} onClick={e=>{e.stopPropagation();select(version.id);}}>
    {prior>=0&&<Arc from={[(prior-(state.versions.length-1)/2)*.83,-2.02,1.45]} to={point} color={violet}/>}
    <mesh position={point} rotation={[.3,.4,.5]}><octahedronGeometry args={[version.id===state.active?.31:.23,0]}/><meshStandardMaterial color={version.id===state.active?amber:violet} roughness={.21} metalness={.55}/></mesh>
    <Sign text={`V${version.id}`} at={[point[0],point[1]-.36,point[2]+.1]} width={.41}/>
   </group>;
  })}
 </>;
}
function ScanNetwork({scene,reduced}:{scene:Extract<Exhibition,{type:'scan'}>;reduced:boolean}){
 const signal=useRef<Group>(null);
 const record=scene.state.records.find(item=>item.id===scene.record);
 const sender=participants.indexOf(record?.sender??scene.draft.sender);
 const recipient=participants.indexOf(record?.recipient??scene.draft.recipient);
 const blocked=record?.status==='blocked';
 const points=[nodes[sender],nodes[3],blocked?nodes[5]:nodes[recipient]];
 useFrame(({clock})=>{
  if(!signal.current)return;
  const t=reduced?.54:(clock.elapsedTime*.49)%1,segment=t<.5?0:1;
  signal.current.position.set(...points[segment]).lerp(center.set(...points[segment+1]),t*2-segment);
 });
 return <>
  <Filament form="cipher" color={blocked?'#e99d8b':'#8ac8b0'} position={[0,.1,-.3]} scale={1.65} detail={25} energy={blocked?.7:.1} reduced={reduced}/>
  <ArtParticles form="cipher" color={blocked?'#ffb397':'#d0eee0'} position={[0,.1,-.3]} scale={1.5} count={900} energy={blocked?.7:.1} reduced={reduced}/>
  {nodes.map((p,i)=><group key={i} position={p}>
   <Fold color={i===5?'#b47a71':i===3?'#c7b388':'#7aab9c'} scale={i===3?.6:.41} phase={i} reduced={reduced}/>
   <Sign text={i<3?participants[i]:i===3?'INSPECTION':i===4?'RECORD':'ISOLATION'} at={[0,-.7,.35]} width={i===3?1.28:1.06}/>
  </group>)}
  {[0,1,2,4,5].map(i=><Arc key={i} from={nodes[3]} to={nodes[i]} color="#4d796d"/>)}
  {record&&<><Line points={points} color={blocked?'#f0a698':green} lineWidth={2}/><group ref={signal}><mesh rotation={[0,0,.8]}><octahedronGeometry args={[.16,0]}/><meshBasicMaterial color={blocked?'#ffc0a4':'#e5fbd6'}/></mesh></group></>}
  {scene.state.records.slice(-6).map((entry,i)=><group key={entry.id} position={[2.15+i*.44,1.31,-2.7]} onClick={event=>{event.stopPropagation();scene.select(entry.id);}}>
   <mesh rotation={[.25,.3,.5]}><octahedronGeometry args={[scene.record===entry.id?.24:.17,0]}/><meshStandardMaterial color={entry.status==='blocked'?'#dc9d8b':green} roughness={.28} metalness={.6}/></mesh>
  </group>)}
 </>;
}

function World({exhibition,theme,reduced,active,onReady,onLost}:SceneProps){
 const gl=useThree(state=>state.gl);
 const viewport=useThree(state=>state.size);
 const invalidate=useThree(state=>state.invalidate);
 const type=exhibition.type;
 const light=roomLight[type];
 const background=useMemo(()=>new Color(light.background).lerp(new Color('#797f83'),theme==='light'?.28:0),[light,theme]);
 const mobile=viewport.width<490;
 const framing=useMemo(()=>fieldCamera(exhibition,mobile),[exhibition,mobile]);
 const aim=useRef(new Vector3());
 const goal=useRef(new Vector3());
 const focus=useRef(new Vector3());
 useEffect(()=>{
  const canvas=gl.domElement;
  const lose=(event:Event)=>{event.preventDefault();onLost();};
  canvas.addEventListener('webglcontextlost',lose);
  canvas.addEventListener('webglcontextrestored',onReady);
  onReady();
  return ()=>{canvas.removeEventListener('webglcontextlost',lose);canvas.removeEventListener('webglcontextrestored',onReady);};
 },[gl,onLost,onReady]);
 useEffect(()=>{invalidate();},[exhibition,active,reduced,invalidate]);
 useFrame(({camera,pointer,clock})=>{
   const time=reduced?0:clock.elapsedTime;
   const ease=reduced?1:.062;
   let x=0;
   const distance=mobile?13:9.3;
   if(type==='soc'&&exhibition.state.incident)x=.85;
   else if(type==='evidence'&&exhibition.state.versions.length)x=Math.min(1.7,(exhibition.state.active-1)*.3);
   else if(type==='scan'&&exhibition.record>0)x=.45;
   if(framing){
    focus.current.set(...framing.target);
    goal.current.set(...framing.position);
    if(!reduced){goal.current.x+=pointer.x*.42+Math.sin(time*.32)*.23;goal.current.y+=pointer.y*.32;}
   }else{
    focus.current.set(x,.03,-.45);
    goal.current.set(x+(reduced?0:pointer.x*.64)+Math.sin(time*.34)*.25,1.42+(reduced?0:pointer.y*.36),distance);
   }
   aim.current.lerp(focus.current,ease);
   camera.position.lerp(goal.current,ease);
   camera.lookAt(aim.current);
 });
 return <>
  <color attach="background" args={[background]}/><fog attach="fog" args={[background,15,48]}/>
  <hemisphereLight args={['#d7e3ea','#52515b',theme==='light'?1.42:1.16]}/>
  <directionalLight position={light.keyAt} color={light.key} intensity={2.75}/>
  <pointLight position={[4,1,-1]} intensity={38} color={light.rim}/>
  <pointLight position={[-4,3,3]} intensity={31} color={light.fill}/>
  {type==='soc'?<SocRoom scene={exhibition} reduced={reduced}/>:type==='evidence'?<EvidenceRoom scene={exhibition} reduced={reduced}/> :type==='scan'?<ScanNetwork scene={exhibition} reduced={reduced}/>:type==='escrow'?<EscrowRoom scene={exhibition} reduced={reduced}/>:type==='biometric'?<BiometricRoom scene={exhibition} reduced={reduced}/>:type==='cloud'?<CloudRoom scene={exhibition} reduced={reduced}/>:<ForensicRoom scene={exhibition} reduced={reduced}/>}
 </>;
}
export default function ExhibitionCanvas(props:SceneProps){
 return <Canvas dpr={pixelRatio(props.quality)} frameloop={props.active&&!props.reduced?'always':'demand'} camera={{position:[0,2,13],fov:46,near:.1,far:75}} gl={{antialias:props.quality!=='Low',powerPreference:'low-power'}}>
  <RenderBudget {...props}/>
  <World {...props}/>
 </Canvas>;
}
