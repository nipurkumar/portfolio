import { Line, RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BufferGeometry, Float32BufferAttribute, Group, Mesh, Vector3, MathUtils, DoubleSide, Color } from 'three';
import type { EscrowState } from '../src/demos/escrow';
import { segmentCount } from '../src/demos/forensic';
import { Block, Sign, type Point } from './exhibit-primitives';
import { ArtParticles, Filament, Fold } from './procedural-art';

type EscrowScene={type:'escrow';state:EscrowState;room:number;select:(index:number)=>void};
type BiometricScene={type:'biometric';region:number;select:(index:number)=>void;vector:number[]|null;outcome:'Idle'|'Accepted'|'Rejected'|'Ambiguous'|'Recorded'};
type CloudScene={type:'cloud';mode:'local'|'aws';station:number;select:(index:number)=>void;run:number;sourceCount:number;events:{accepted:boolean;source:number;tick:number}[]};
type ForensicScene={type:'forensic';source:number;mode:number;segment:number;file:number;match:boolean|null;selectSegment:(index:number)=>void;selectFile:(index:number)=>void;selectMode:(index:number)=>void};
export type FieldScene=EscrowScene|BiometricScene|CloudScene|ForensicScene;

const gold='#f9bb78',violet='#c5adff',cyan='#92eee1',chalk='#dbf5fa',coral='#ff9586';
const escrowSpots:Point[]=[[-4.4,-.8,.1],[0,-.7,.15],[4.45,-.8,.1],[0,.45,-3.8]];
const labSpots:Point[]=[[-4.25,-.55,.2],[-1.2,-.36,.2],[2.35,-.34,.24],[4.68,.27,-2.45]];
const awsSpots:Point[]=[[-4.05,-.38,.1],[-1.45,-.4,-.1],[.85,-.4,-.35],[4.04,-.18,-.95]];
const forensicCenters:Point[]=[[-2.1,.04,.65],[2.4,.76,-1.6],[3.35,-.33,1.47]];

export function fieldCamera(scene:{type:string}|FieldScene,mobile:boolean):{position:Point;target:Point}|undefined{
 if(scene.type==='escrow'&&'room' in scene){
  const x=escrowSpots[scene.room][0]*.33;
  return {position:[x+(scene.room===3?1.4:.75),4.0,mobile?15.4:10.6],target:[x,-.24,scene.room===3?-1.55:-.72]};
 }
 if(scene.type==='biometric'&&'region' in scene){
  const y=[0,.47,.04,-.66][scene.region];
  return {position:[.15,y+.2,mobile?8.7:8.05],target:[0,y*.42,.18]};
 }
 if(scene.type==='cloud'&&'station' in scene){
  const locations=scene.mode==='aws'?awsSpots:labSpots;
  const x=locations[scene.station][0]*.32;
  return {position:[x+(scene.mode==='aws'?-2.1:1.5),scene.mode==='aws'?4.8:5.2,mobile?15.2:11.6],target:[x,-.35,-.55]};
 }
 if(scene.type==='forensic'&&'mode' in scene){
  const focus=forensicCenters[scene.mode];
  return {position:[focus[0]*.4-.95,scene.mode===2?4.8:3.7,mobile?14:10.1],target:[focus[0]*.33,-.25,focus[2]*.24]};
 }
}

function Rail({points,color,width=1.4}:{points:Point[];color:string;width?:number}){
 return <Line points={points} color={color} lineWidth={width}/>;
}
function Signal({points,color,phase=0,reduced}:{points:Point[];color:string;phase?:number;reduced:boolean}){
 const item=useRef<Mesh>(null);
 const other=useMemo(()=>new Vector3(),[]);
 useFrame(({clock})=>{
  if(!item.current)return;
  const part=(reduced?phase%1:(clock.elapsedTime*.36+phase)%1)*(points.length-1);
  const index=Math.min(Math.floor(part),points.length-2);
  item.current.position.set(...points[index]).lerp(other.set(...points[index+1]),part-index);
 });
 return <mesh ref={item} rotation={[.45,.5,.68]}><octahedronGeometry args={[.095,0]}/><meshBasicMaterial color={color} toneMapped={false}/></mesh>;
}
function Marker({at,color,selected}:{at:Point;color:string;selected:boolean}){
 return <mesh position={at} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.7,selected?.76:.725,40]}/><meshBasicMaterial color={color} transparent opacity={selected?.9:.3} side={DoubleSide}/></mesh>;
}

function ParticipantTower({accent,client,engaged}:{accent:string;client:boolean;engaged:boolean}){
 return <>
  <Block at={[0,-.55,0]} size={[2.38,.23,1.85]} color="#4d4f61"/>
  <RoundedBox args={[1.37,1.9,.95]} radius={.12} position={[0,.44,0]}><meshStandardMaterial color="#353d51" metalness={.53} roughness={.3}/></RoundedBox>
  {[-.82,.82].map(x=><Block key={x} at={[x,.35,-.28]} size={[.19,1.7,.37]} color={accent}/>)}
  <Block at={[0,.38,.5]} size={[1.02,1.17,.055]} color="#161d31"/>
  {Array.from({length:5},(_,i)=><Block key={i} at={[-.13+i*.035,.72-i*.16,.54]} size={[.65-i*.072,.027,.025]} color={engaged?accent:'#738096'} light/>)}
  <Block at={[0,1.43,.03]} size={[1.86,.14,1.16]} color="#697080"/>
  <Sign text={client?'CLIENT':'FREELANCER'} at={[0,1.69,.27]} width={1.45}/>
 </>;
}
export function EscrowRoom({scene,reduced}:{scene:EscrowScene;reduced:boolean}){
 const rotor=useRef<Group>(null);
 const {room,state,select}=scene;
 const locked=state.escrow>0;
 const settlement=state.freelancer>0;
 const stored=!!state.hash;
 const clientRoute:Point[]=[[-4.4,-.67,.6],[-3,-.7,1.45],[-1.4,-.7,1.45],[0,-.54,.5]];
 const freelancerRoute:Point[]=[[0,-.54,.5],[1.4,-.7,1.45],[3,-.7,1.45],[4.45,-.67,.6]];
 const storageRoute:Point[]=[[4.45,-.52,-.5],[2.6,.32,-2.3],[1.7,.65,-3.3],[0,.74,-3.65]];
 useFrame(({clock})=>{if(rotor.current)rotor.current.rotation.z=reduced?.15:clock.elapsedTime*(locked?.56:0)+(settlement?Math.PI/6:0);});
 return <>
  <Filament form="wave" color="#8b7492" position={[0,-1.8,-1.7]} scale={6.1} detail={13} reduced={reduced} opacity={.25}/>
  {escrowSpots.map((at,index)=><group key={index} position={at} onClick={event=>{event.stopPropagation();select(index);}}>
   {index===0||index===2?<ParticipantTower client={index===0} accent={index===0?gold:violet} engaged={index===0?!!state.job:!!state.applicant}/>:
   index===1?<group>
    <Filament form="mechanism" color={settlement?cyan:gold} position={[0,.58,-.15]} scale={1.55} detail={28} reduced={reduced} energy={locked?.75:.12}/><ArtParticles form="mechanism" color={settlement?cyan:gold} position={[0,.58,.45]} scale={1.27} count={620} energy={locked?.6:0} reduced={reduced}/>
    <mesh position={[0,.58,-.14]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.07,1.07,.55,12]}/><meshStandardMaterial color="#4c445c" metalness={.67} roughness={.3}/></mesh>
    <mesh position={[0,.58,.18]}><torusGeometry args={[.91,.095,10,48]}/><meshStandardMaterial color={settlement?cyan:gold} metalness={.65} roughness={.28}/></mesh>
    <mesh position={[0,.58,.19]}><circleGeometry args={[.84,36]}/><meshBasicMaterial color="#232033"/></mesh>
    <group ref={rotor} position={[0,.58,.23]}>
     {Array.from({length:24},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/12]}><Block at={[0,.69,0]} size={[.055,i%3===0?.25:.13,.06]} color={locked?gold:'#73637f'} light/></group>)}
    </group>
    <mesh position={[0,.58,.31]} rotation={[.1,.12,.4]}><icosahedronGeometry args={[locked?.4:.24,1]}/><meshStandardMaterial color={locked?gold:settlement?cyan:'#8b7ca5'} emissive={locked?'#97602c':'#261f3c'} metalness={.3}/></mesh>
    <Sign text="SMART CONTRACT ESCROW" at={[0,1.86,.28]} width={2.35}/>
   </group>:<group>
    {[-1,0,1].map((x,i)=><group key={x} position={[x*1.29,.15,-Math.abs(x)*.3]}>
     <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.51,.51,.83,24]}/><meshStandardMaterial color="#51466a" metalness={.55} roughness={.4}/></mesh>
     {[0,1,2].map(row=><mesh key={row} position={[row*.24-.24,0,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.52,.029,6,20]}/><meshBasicMaterial color={stored?violet:'#746486'}/></mesh>)}
     {i<2&&<Rail points={[[.45,0,0],[.95,0,.2]]} color={violet}/>}
    </group>)}
    <Sign text="DISTRIBUTED STORAGE" at={[0,.95,.4]} width={2.12}/>
   </group>}
   <Marker at={[0,-.64,.7]} color={index===1?gold:violet} selected={index===room}/>
  </group>)}
  <Rail points={clientRoute} color={locked?gold:'#776f91'}/><Rail points={freelancerRoute} color={settlement?cyan:'#776f91'}/><Rail points={storageRoute} color={stored?violet:'#5b576b'}/>
  <Signal points={clientRoute} color={locked?gold:violet} reduced={reduced} phase={.18}/>
  {state.applicant&&<Signal points={settlement?freelancerRoute:[...freelancerRoute].reverse()} color={settlement?cyan:violet} reduced={reduced} phase={.57}/>}
  {stored&&<Signal points={storageRoute} color={violet} reduced={reduced} phase={.33}/>}
  <group position={[0,-1.31,3.02]}>
   {Array.from({length:9},(_,i)=><group key={i}>
    <Block at={[(i-4)*.68,0,0]} size={[.56,.25,.55]} color={i<state.history.length?'#737098':'#353c54'}/>
    <Block at={[(i-4)*.68,.14,0]} size={[.37,.025,.27]} color={i<state.history.length?(settlement&&i===state.history.length-1?cyan:gold):'#555673'} light/>
   </group>)}
   <Sign text="SETTLEMENT LEDGER" at={[0,-.12,.37]} width={1.8}/>
  </group>
 </>;
}

const gauss=(x:number,y:number,cx:number,cy:number,sx:number,sy:number)=>Math.exp(-((x-cx)**2/sx**2+(y-cy)**2/sy**2));
function faceDepth(x:number,y:number,base:number){
 const eyes=gauss(Math.abs(x),y,.49,.34,.29,.23);
 const brows=gauss(Math.abs(x),y,.47,.66,.4,.16);
 const cheeks=gauss(Math.abs(x),y,.79,-.06,.36,.42);
 const bridge=gauss(x,y,0,.20,.19,.61);
 const tip=gauss(x,y,0,-.27,.24,.23);
 const wings=gauss(Math.abs(x),y,.19,-.39,.13,.125);
 const mouth=gauss(x,y,0,-.73,.59,.15);
 const crease=gauss(x,y,0,-.76,.54,.03);
 const chin=gauss(x,y,0,-1.22,.47,.24);
 return base-.32*eyes+.17*brows+.21*cheeks+.28*bridge+.49*tip+.2*wings+.14*mouth-.06*crease+.11*chin;
}
function makeHead(){
 const width=80, height=70;
 const coords:number[]=[],indices:number[]=[];
 for(let row=0;row<=height;row++){
  const theta=.008+(Math.PI-.016)*row/height;
  const y=Math.cos(theta)*1.95;
  const jaw=1-.22*gauss(0,y,0,-1.32,1,.52);
  for(let col=0;col<=width;col++){
   const phi=col/width*Math.PI*2-Math.PI;
   const x=1.37*Math.sin(theta)*Math.sin(phi)*jaw;
   const z=Math.sin(theta)*Math.cos(phi)*.96-.12;
   const front=Math.max(0,Math.cos(phi))**1.55;
   coords.push(x,y,z+(faceDepth(x,y,z)-z)*front);
   if(row&&col){
    const vertex=row*(width+1)+col;
    const above=vertex-width-1;
    indices.push(vertex,above,above-1,vertex,above-1,vertex-1);
   }
  }
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(coords,3));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 return geometry;
}
const eyeLandmarks:Point[]=[[-.79,.38,.63],[-.49,.56,.81],[-.23,.35,.84],[.24,.35,.84],[.49,.56,.81],[.79,.38,.63],[-.77,.69,.77],[.77,.69,.77]];
const noseLandmarks:Point[]=[[0,.48,1.05],[0,.15,1.13],[0,-.22,1.55],[-.22,-.39,1.09],[.22,-.39,1.09],[0,-.51,1.05]];
const jawLandmarks:Point[]=[[-.89,-.84,.64],[-.55,-.75,.85],[-.18,-.66,.96],[.18,-.66,.96],[.55,-.75,.85],[.89,-.84,.64],[0,-.87,.96],[0,-1.36,.73]];
export function BiometricRoom({scene,reduced}:{scene:BiometricScene;reduced:boolean}){
 const geometry=useMemo(()=>makeHead(),[]);
 const face=useRef<Group>(null), scan=useRef<Group>(null), marks=useRef<Group>(null);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 const color=scene.outcome==='Recorded'?'#b7f49c':scene.outcome==='Rejected'?coral:scene.outcome==='Ambiguous'?gold:cyan;
 useFrame(({clock,pointer})=>{
  const time=reduced?0:clock.elapsedTime;
  if(face.current){
   const desired=reduced?0:Math.sin(time*.68)*.19+pointer.x*.31;
   face.current.rotation.y=MathUtils.lerp(face.current.rotation.y,desired,reduced?1:.065);
   face.current.rotation.x=MathUtils.lerp(face.current.rotation.x,reduced?0:-pointer.y*.11,.07);
  }
  if(scan.current)scan.current.position.y=reduced?0:Math.sin(time*1.14)*1.73;
  if(marks.current)marks.current.children.forEach((mark,i)=>mark.scale.setScalar(reduced?1:1+Math.sin(time*3+i*.4)*.24));
 });
 return <>
  <Filament form="face" color={color} position={[0,.15,-.76]} scale={2.3} detail={19} reduced={reduced} opacity={.3}/>
  <mesh position={[0,-2.11,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[1.43,.026,6,56]}/><meshBasicMaterial color={color}/></mesh>
  <group ref={face} position={[0,.15,0]}>
   <mesh geometry={geometry}><meshStandardMaterial color="#589299" roughness={.44} metalness={.28} side={DoubleSide}/></mesh>
   <mesh geometry={geometry} scale={1.003}><meshBasicMaterial color="#b2f4ea" wireframe transparent opacity={.19}/></mesh>
   <points geometry={geometry} scale={1.025}><pointsMaterial color={color} size={.021} transparent opacity={scene.region===0?.38:.65} depthWrite={false}/></points>
   {[-1,1].map(side=><group key={side}>
    <mesh position={[side*1.29,-.04,-.08]} scale={[.17,.36,.13]} rotation={[0,0,-side*.18]}><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color="#527e82" roughness={.65}/></mesh>
    <mesh position={[side*.48,.34,.657]} scale={[.256,.104,.125]}><sphereGeometry args={[1,22,13]}/><meshStandardMaterial color="#cfe8dd" roughness={.34}/></mesh>
    <mesh position={[side*.48,.34,.773]}><sphereGeometry args={[.065,14,10]}/><meshStandardMaterial color="#245a61" roughness={.35}/></mesh>
    <Rail points={[[side*.25,.36,.768],[side*.40,.43,.79],[side*.56,.425,.765],[side*.72,.36,.69]]} color="#29494e" width={1.2}/>
    <Rail points={[[side*.27,.57,.974],[side*.48,.62,.963],[side*.71,.57,.82]]} color="#618e92" width={1.4}/>
    <mesh position={[side*.127,-.42,1.153]} scale={[.07,.035,.022]}><sphereGeometry args={[1,12,8]}/><meshBasicMaterial color="#26474b"/></mesh>
   </group>)}
   <Rail points={[[-.48,-.75,.865],[-.25,-.77,1.00],[0,-.765,1.012],[.25,-.77,1.00],[.48,-.75,.865]]} color="#294b4e" width={2.2}/>
   <group ref={marks}>{[eyeLandmarks,noseLandmarks,jawLandmarks].flatMap((points,index)=>points.map((point,i)=><mesh key={index+'-'+i} position={point} onClick={event=>{event.stopPropagation();scene.select(index+1);}}>
    <sphereGeometry args={[scene.region===index+1?.062:.027,9,8]}/><meshBasicMaterial color={scene.region===index+1?gold:color}/>
   </mesh>))}</group>
   {scene.region>0&&<Rail points={[[eyeLandmarks[0],eyeLandmarks[1],eyeLandmarks[3],eyeLandmarks[5]],noseLandmarks,[...jawLandmarks.slice(0,6),jawLandmarks[7],jawLandmarks[0]]][scene.region-1]} color={gold} width={1.8}/>}
   <group ref={scan}>
    <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[1.43,.016,5,48]}/><meshBasicMaterial color={color} transparent opacity={.75}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.41,48]}/><meshBasicMaterial color={color} transparent opacity={.09} side={DoubleSide} depthWrite={false}/></mesh>
   </group>
  </group>
  {[-2.2,2.2].map(x=><group key={x} position={[x,0,-.36]}>
   <Block at={[0,0,0]} size={[.055,3.28,.1]} color="#528b90"/>
   {Array.from({length:13},(_,i)=><Block key={i} at={[x<0?.14:-.14,(i-6)*.25,.04]} size={[i%3===0?.19:.09,.019,.022]} color="#669da4" light/>)}
  </group>)}
  {scene.vector?.map((value,i)=><Block key={i} at={[2.67,(i-3.5)*.28,-.18]} size={[Math.max(.04,Math.abs(value)*.63),.084,.12]} color={value>=0?color:coral} light/>)}
  <Sign text={scene.outcome==='Recorded'?'ATTENDANCE CONFIRMED':scene.outcome==='Idle'?'SYNTHETIC LANDMARK ARRAY':scene.outcome.toUpperCase()} at={[0,-1.97,1.13]} width={2.09}/>
 </>;
}

function Cabinet({color,rows=4}:{color:string;rows?:number}){
 return <>
  <RoundedBox args={[1.35,1.75,.88]} radius={.09} position={[0,.1,0]}><meshStandardMaterial color="#2d454a" roughness={.38} metalness={.55}/></RoundedBox>
  {Array.from({length:rows},(_,i)=><group key={i} position={[0,.65-i*.31,.46]}>
   <Block at={[0,0,0]} size={[1.15,.23,.06]} color="#4b686b"/>
   <Block at={[.41,0,.048]} size={[.09,.06,.025]} color={color} light/>
   <Block at={[-.18,0,.048]} size={[.48,.02,.025]} color="#1f343b"/>
  </group>)}
 </>;
}
function Scope({color}:{color:string}){
 return <>
  <Block at={[0,0,0]} size={[2.48,1.62,.18]} color="#526570"/>
  <Block at={[0,0,.1]} size={[2.25,1.39,.06]} color="#122f38" light/>
  {[-.35,0,.35].map(y=><Rail key={y} points={[[-1,y,.15],[1,y,.15]]} color="#436570"/>)}
  <Rail points={[[-1,-.3,.15],[-.62,-.27,.15],[-.33,.21,.15],[-.13,-.18,.15],[.09,-.19,.15],[.33,.36,.15],[.51,-.03,.15],[.78,.15,.15],[1,.15,.15]]} color={color} width={2.1}/>
  <Block at={[0,-.98,0]} size={[.19,.37,.32]} color="#526570"/>
 </>;
}
const exit:Point=[-.96,-1.05,2.45];
function routeSource(positions:Point[],source:number,count:number):Point{
 return [positions[0][0],positions[0][1]+.28,positions[0][2]+(source-(count-1)/2)*1.02];
}
function ReplayPackets({scene,reduced}:{scene:CloudScene;reduced:boolean}){
 const replay=useRef({time:0,id:-1});
 const capacity=128;
 const geometry=useMemo(()=>{
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(new Float32Array(capacity*3),3));g.setAttribute('color',new Float32BufferAttribute(new Float32Array(capacity*3),3));g.setDrawRange(0,0);return g;
 },[]);
 const palette=useMemo(()=>({ok:new Color(cyan),no:new Color(coral)}),[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame((_,delta)=>{
  if(replay.current.id!==scene.run)replay.current={time:0,id:scene.run};
  replay.current.time+=Math.min(delta,.06);
  const pos=geometry.getAttribute('position'),colors=geometry.getAttribute('color');
  const spacing=.024,duration=2.2,events=scene.events;
  const end=reduced?Math.min(capacity,events.length):Math.min(events.length,Math.floor(replay.current.time/spacing)+1);
  const start=reduced?0:Math.max(0,end-capacity,Math.floor((replay.current.time-duration)/spacing));
  const gateway:Point=[labSpots[1][0],-.1,.52],app:Point=[labSpots[2][0],-.1,.52];
  let count=0;
  if(scene.run>0)for(let index=start;index<end;index++){
   const event=events[index],progress=reduced?(index+.5)/Math.max(1,end):(replay.current.time-index*spacing)/duration;
   if(progress<0||progress>1)continue;
   const source=routeSource(labSpots,event.source,scene.sourceCount),path=[source,gateway,event.accepted?app:exit];
   const part=progress<.5?0:1,t=progress*2-part;
   const from=path[part],to=path[part+1];
   // Interpolate scalar coordinates without mutating memoized vectors.
   const curve=Math.sin(t*Math.PI);
   const x=MathUtils.lerp(from[0],to[0],t);
   const y=MathUtils.lerp(from[1],to[1],t)+curve*(.12+.2*((index*.618)%1));
   const z=MathUtils.lerp(from[2],to[2],t)+curve*.13*Math.cos(index*2.4);
   pos.setXYZ(count,x,y,z);
   const c=event.accepted?palette.ok:palette.no;colors.setXYZ(count,c.r,c.g,c.b);count++;
  }
  geometry.setDrawRange(0,count);pos.needsUpdate=true;colors.needsUpdate=true;
 });
 return <points geometry={geometry} frustumCulled={false}><pointsMaterial vertexColors size={.095} sizeAttenuation transparent opacity={.9} depthWrite={false}/></points>;
}
export function CloudRoom({scene,reduced}:{scene:CloudScene;reduced:boolean}){
 const local=scene.mode==='local';
 const positions=local?labSpots:awsSpots;
 const browserRoute:Point[]=[[awsSpots[0][0],-.1,.33],[-2.1,-.1,.33],[awsSpots[2][0],-.1,.33]];
 const monitoring:Point[]=[[positions[2][0],.1,.33],[2.95,.54,-.67],[positions[3][0],.55,positions[3][2]]];
 return <>
  <Filament form={local?"flow":"wave"} color={local?cyan:violet} position={[0,-1.35,-1.2]} scale={5.2} detail={18} reduced={reduced} opacity={.22}/>
  <Block at={[0,1.82,-3.6]} size={[9,.07,.37]} color={local?'#739893':'#8675ba'}/>
  <Sign text={local?'CONTROLLED LOCAL LABORATORY':'AWS DEPLOYMENT AND MONITORING'} at={[0,2.18,-3.47]} width={3.65}/>
  {positions.map((p,i)=><group key={i} onClick={event=>{event.stopPropagation();scene.select(i);}}>
   <Marker at={[p[0],-1.52,p[2]]} color={local?cyan:violet} selected={i===scene.station}/>
   {i===0&&Array.from({length:local?scene.sourceCount:1},(_,source)=>{
    const at=routeSource(positions,source,local?scene.sourceCount:1);
    return <group key={source} position={at}>
     <Block at={[0,0,0]} size={[.91,.73,.25]} color={local?'#577b76':'#545581'}/>
     <Block at={[0,.03,.143]} size={[.76,.51,.03]} color={local?'#174d50':'#343861'} light/>
     <Rail points={[[-.26,.11,.17],[-.12,0,.17],[-.26,-.11,.17]]} color={local?cyan:violet} width={2}/>
     <Block at={[0,-.43,0]} size={[.7,.085,.46]} color="#62727b"/>
     {local&&<Rail points={[[.47,0,0],[-1.2-at[0],0,.32-at[2]]]} color="#76a9a4"/>}
    </group>;
   })}
   {i===1&&<group position={p}>
    <Block at={[0,-.78,0]} size={[1.86,.2,1.53]} color={local?'#52736f':'#555478'}/>
    <Block at={[0,.89,0]} size={[1.83,.17,1.45]} color={local?'#8baca1':'#8880a8'}/>
    {[-.75,-.53,.53,.75].map(x=><Block key={x} at={[x,.04,.12]} size={[.11,1.64,.96]} color={local?'#62928a':'#7771a6'}/>)}
    <Block at={[0,.03,.12]} size={[.865,.07,.9]} color={local?cyan:violet} light/>
    <Sign text={local?'NGINX LIMITER':'SECURITY GROUP'} at={[0,1.15,.39]} width={1.56}/>
   </group>}
   {i===2&&<group position={p}>
    <Cabinet color={local?cyan:violet}/>
    {[-.89,.89].map(x=><Block key={x} at={[x,.03,0]} size={[.048,1.86,1.2]} color={local?'#7c9895':'#8a79a9'}/>)}
    <Block at={[0,1.01,0]} size={[1.83,.085,1.22]} color={local?'#779d97':'#7764a1'}/>
    <Sign text={local?'FLASK / GUNICORN':'EC2 + NGINX'} at={[0,1.3,.42]} width={1.62}/>
   </group>}
   {i===3&&<group position={p} rotation={[0,-.19,0]}><Scope color={local?cyan:violet}/><Sign text={local?'LOCAL COUNTS':'CLOUDWATCH'} at={[0,1,.19]} width={1.57}/></group>}
  </group>)}
  {local?<><Rail points={[[-1.2,-.1,.52],[2.35,-.1,.52]]} color={cyan} width={2.3}/><Rail points={[[-1.2,-.1,.52],exit]} color={coral} width={2.2}/><Sign text="429 BRANCH" at={[-.96,-.79,2.45]} width={1.14}/><ReplayPackets scene={scene} reduced={reduced}/></>:
  <><Rail points={browserRoute} color={violet} width={2.2}/><Signal points={browserRoute} color={chalk} reduced={reduced} phase={.44}/></>}
  <Rail points={monitoring} color={local?'#567b75':'#a087c9'}/>
  <Signal points={monitoring} color={local?cyan:violet} reduced={reduced} phase={.21}/>
 </>;
}

function UsbEvidence({variant,reduced}:{variant:number;reduced:boolean}){
 const drive=useRef<Group>(null);
 useFrame(({clock})=>{
  if(drive.current){drive.current.position.y=reduced?.2:.2+Math.sin(clock.elapsedTime*.81)*.13;drive.current.rotation.y=reduced?.35:.32+Math.sin(clock.elapsedTime*.62)*.38;}
 });
 return <group ref={drive} rotation={[.26,.35,-.3]}>
  <RoundedBox args={[2.72,.52,1.18]} radius={.16}><meshStandardMaterial color={variant?'#b16f69':'#633d4e'} roughness={.36} metalness={.54}/></RoundedBox>
  <RoundedBox args={[1.83,.032,.77]} radius={.013} position={[-.32,.274,0]}><meshStandardMaterial color="#ba9b91" roughness={.38} metalness={.62}/></RoundedBox>
  {Array.from({length:11},(_,i)=><Block key={i} at={[-1.17+i*.07,.29,.28]} size={[.027,.025,.18]} color="#89646a"/>)}
  <group position={[1.69,0,0]}>
   {[-.34,.34].map(z=><Block key={z} at={[0,0,z]} size={[.78,.29,.055]} color="#d1beb8"/>)}
   <Block at={[0,-.146,0]} size={[.78,.056,.71]} color="#d6c5bb"/>
   <Block at={[-.39,0,0]} size={[.035,.27,.65]} color="#4b414b"/>
   <Block at={[0,-.09,0]} size={[.72,.082,.56]} color="#372933"/>
   {[-.216,-.071,.071,.216].map(z=><Block key={z} at={[.19,-.042,z]} size={[.33,.025,.056]} color={gold}/>)}
   <Block at={[-.235,.132,0]} size={[.29,.043,.71]} color="#dfd0c7"/>
   <Block at={[.235,.132,0]} size={[.31,.043,.71]} color="#dfd0c7"/>
   {[-.284,0,.284].map(z=><Block key={z} at={[.0,.132,z]} size={[.3,.043,z===0?.18:.144]} color="#dfd0c7"/>)}
  </group>
  <Block at={[-1.34,.025,0]} size={[.13,.13,.26]} color={variant?violet:gold} light/>
 </group>;
}
const forensicRail:Point[]=[[-2.1,-.43,1.38],[-.67,-.45,1.38],[.23,-.31,-.27],[1.49,.64,-1.25]];
export function ForensicRoom({scene,reduced}:{scene:ForensicScene;reduced:boolean}){
 const indicator=scene.match===null?gold:scene.match?cyan:coral;
 return <>
  <Filament form="strata" color="#b79b93" position={[0,-1.68,-1.7]} scale={5.2} detail={17} reduced={reduced} opacity={.3}/>
  <group position={[-2.25,.08,.25]} onClick={event=>{event.stopPropagation();scene.selectMode(0);}}>
   <Block at={[0,-.69,.31]} size={[4.95,.28,2.91]} color="#80626c"/>
   <Block at={[0,-.53,.31]} size={[4.7,.025,2.67]} color="#493944"/>
   {[-1.8,1.8].map(x=><Block key={x} at={[x,-1.14,.34]} size={[.33,.82,1.95]} color="#6c525a"/>)}
   <UsbEvidence variant={scene.source} reduced={reduced}/>
   {scene.mode===0&&<Filament form="strata" color={indicator} position={[0,.35,-.55]} scale={1.7} detail={18} reduced={reduced} opacity={.46}/>}
   <Sign text="REMOVABLE EVIDENCE" at={[0,-.68,1.79]} width={2.12}/>
  </group>
  <group position={[-3.78,.74,-2.2]} rotation={[0,.16,0]} onClick={event=>{event.stopPropagation();scene.selectMode(0);}}>
   <Scope color={indicator}/><Sign text="ACQUISITION WORKSTATION" at={[0,1.02,.2]} width={2.4}/>
   <Block at={[0,-1.11,1.05]} size={[1.48,.13,.65]} color="#9c807c"/>
   {Array.from({length:7},(_,i)=><Block key={i} at={[(i-3)*.174,-1.035,1.06]} size={[.12,.026,.47]} color="#4a404d"/>)}
  </group>
  <group position={[2.18,.47,-1.62]}>
   <Fold kind="wave" color="#8b6c7c" scale={1.42} position={[0,.26,-.56]} phase={1.2} reduced={reduced}/>
   <Sign text="E01 SEGMENT ARCHIVE" at={[0,1.57,-.13]} width={2.83}/>
   {Array.from({length:segmentCount},(_,index)=><group key={index} position={[(index%6-2.5)*.75,.91-Math.floor(index/6)*.53,0]} onClick={event=>{event.stopPropagation();scene.selectSegment(index);}}>
    <mesh rotation={[.12,.3,.42]}><octahedronGeometry args={[scene.segment===index?.29:.23,0]}/><meshStandardMaterial color={scene.segment===index?'#d4ad91':'#987a8a'} roughness={.27} metalness={.52}/></mesh>
    <Block at={[.14,.09,.28]} size={[.19,.045,.025]} color={scene.segment===index?indicator:'#aa8c8a'} light/>
    <Block at={[-.13,-.065,.28]} size={[.18,.025,.025]} color="#472f3b"/>
   </group>)}
  </group>
  <Rail points={forensicRail} color={indicator}/><Signal points={forensicRail} color={indicator} reduced={reduced} phase={.2}/>
  <group position={[3.2,-.52,1.61]}>
   <Block at={[0,-.17,0]} size={[3.45,.18,2]} color="#775a64"/>
   {Array.from({length:5},(_,index)=><group key={index} position={[(index%3-1)*.91,index===scene.file?.22:.05,Math.floor(index/3)*.84-.33]} rotation={[-.77,0,.04*(index-2)]} onClick={event=>{event.stopPropagation();scene.selectFile(index);}}>
    <Block at={[0,0,0]} size={[.72,.49,.055]} color={scene.file===index?'#e3c1a0':index<3?'#ae968e':'#7e6c78'}/>
    {[0,1,2].map(row=><Block key={row} at={[-.045,.09-row*.095,.035]} size={[.48-row*.095,.023,.014]} color="#68525b"/>)}
   </group>)}
   <Sign text="FAT32 FILESYSTEM" at={[0,-.27,1]} width={1.9}/>
  </group>
 </>;
}
