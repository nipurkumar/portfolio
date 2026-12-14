'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AdditiveBlending, DoubleSide, Group, InstancedMesh, Mesh, Object3D, ShaderMaterial, Vector3 } from 'three';
import { emblemGeometry, vaneGeometry } from './geometry';
import { animatedChrome, atmosphere, chromeMaterial } from './materials';
import type { Quality, Theme } from '../components/navigation';
import { RenderBudget, pixelRatio } from './render-budget';
import { GatewayPorticos } from './gateway-porticos';

interface GatewayProps {
  quality: Quality;
  theme: Theme;
  reduced: boolean;
  active: boolean;
  onReady:()=>void;
  onFailure:()=>void;
  intro: { current:{progress:number} };
}

const particleBudget={Low:130,Medium:225,High:340,Ultra:480};
const forms=Array.from({length:8},(_,i)=>i);
const random=(i:number)=>Math.sin(i*232.89)*43758.5453%1;
const view=new Vector3();

function Chamber({intro,reduced,count,onReady,onFailure,theme,refract}:Omit<GatewayProps,'quality'|'active'> & {count:number;refract:boolean}) {
  const mark=useRef<Mesh>(null);
  const core=useRef<Group>(null);
  const particles=useRef<InstancedMesh>(null);
  const haze=useRef<ShaderMaterial>(null);
  const camera=useThree(state=>state.camera);
  const gl=useThree(state=>state.gl);
  const invalidate=useThree(state=>state.invalidate);
  const viewport=useThree(state=>state.size);
  const scroll=useRef({progress:0});
  const light=theme==='light';
  const [selected,setSelected]=useState(false);
  const markShape=useMemo(()=>emblemGeometry(),[]);
  const vaneShape=useMemo(()=>vaneGeometry(),[]);
  const chrome=useMemo(()=>chromeMaterial({side:DoubleSide},refract),[refract]);
  const {liquid,alternate,updateDeformation}=useMemo(()=>{
    const clock={value:0};
    return {
      liquid:animatedChrome(clock,{side:DoubleSide},refract),
      alternate:animatedChrome(clock,{color:'#718491',roughness:.37,side:DoubleSide},refract),
      updateDeformation:(time:number)=>{clock.value=time;}
    };
  },[refract]);
  const fogShader=useMemo(()=>atmosphere(),[]);
  const sample=useMemo(()=>Array.from({length:count},(_,i)=>({
    x:random(i+1),y:random(i+count+1),z:random(i+count*2+1),size:.022+Math.abs(random(i+700))*.05
  })),[count]);
  const matrix=useMemo(()=>new Object3D(),[]);
  useEffect(()=>{
    const canvas=gl.domElement;
    const lost=(event:Event)=>{event.preventDefault();onFailure();};
    const restored=()=>onReady();
    canvas.addEventListener('webglcontextlost',lost);
    canvas.addEventListener('webglcontextrestored',restored);
    onReady();
    invalidate();
    return ()=>{
      canvas.removeEventListener('webglcontextlost',lost);
      canvas.removeEventListener('webglcontextrestored',restored);
    };
  },[gl,invalidate,onReady,onFailure]);
  useEffect(()=>()=>{markShape.dispose();vaneShape.dispose();chrome.dispose();liquid.dispose();alternate.dispose();},[markShape,vaneShape,chrome,liquid,alternate]);
  useEffect(()=>{
    if(reduced)return;
    gsap.registerPlugin(ScrollTrigger);
    const animation=gsap.to(scroll.current,{progress:1,ease:'none',scrollTrigger:{trigger:'#gateway',start:'top top',end:'bottom top',scrub:.5}});
    return ()=>{animation.scrollTrigger?.kill();animation.kill();};
  },[reduced]);
  useFrame(({pointer,clock})=>{
    const p=intro.current.progress;
    const t=reduced?0:clock.elapsedTime;
    updateDeformation(t);
    const completion=Math.min(1,Math.max(0,(p-.45)/.55));
    const reveal=completion*completion*(3-2*completion);
    const narrow=viewport.width<700;
    const aim=narrow?.08:-1.55;
    const finalZ=narrow?13:13.5;
    camera.position.set((reduced?0:pointer.x*.48)+reveal*aim,1.05+(reduced?0:pointer.y*.32)-scroll.current.progress*.35,finalZ+(1-reveal)*10-scroll.current.progress*2.4);
    view.set(reveal*aim, narrow?-.78:.3,-3.2);
    camera.lookAt(view);
    if(core.current) {
      core.current.rotation.y=t*.16;
      core.current.rotation.z=Math.sin(t*.38)*.1;
      core.current.position.y=.32+Math.sin(t*.65)*.13+(narrow?1.75:0);
      const scale=(narrow?.85:1)*(.80+reveal*.20)*(selected?1.12:1);
      core.current.scale.setScalar(scale);
      core.current.visible=p>.44;
    }
    if(mark.current) {
      mark.current.visible=p<.78;
      mark.current.scale.setScalar(Math.max(.08,Math.min(1.42,(p-.12)*5.4))*(1-Math.min(1,Math.max(0,(p-.61)*6))));
      mark.current.rotation.y=(1-p)*1.5;
    }
    if(haze.current)haze.current.uniforms.t.value=t;
    if(particles.current) {
      const resolved=p>=.78;
      const spread=resolved?1:Math.max(.04,Math.abs(p-.43)*2.4);
      const center=resolved&&!narrow?2.35:0;
      for(const [i,point] of sample.entries()) {
        matrix.position.set(center+point.x*9*spread, .6+point.y*5*spread+Math.sin(t*.75+i)*.12, -5+point.z*12*spread);
        matrix.rotation.set(t*.32+i,t*.25+i,point.x);
        matrix.scale.setScalar(point.size*(resolved?.65:1));
        matrix.updateMatrix();
        particles.current.setMatrixAt(i,matrix.matrix);
      }
      particles.current.instanceMatrix.needsUpdate=true;
    }

  });
  const compact=viewport.width<700;
  return <>
    <color attach="background" args={[light?'#282b31':'#080a0d']}/>
    <fogExp2 attach="fog" args={[light?'#464957':'#141b24',.034]}/>
    <ambientLight intensity={light?.78:.52}/>
    <directionalLight position={[-4,6,7]} intensity={2.1} color="#dce8fb"/>
    <pointLight position={[7,3,-3]} intensity={115} distance={28} color="#c7e5ff"/>
    <pointLight position={[3,-1,1]} intensity={45} distance={13} color="#f4ceac"/>
    <Environment resolution={refract?128:64} frames={1}>
      <Lightformer intensity={5} color="#d8e8ff" position={[0,5,-2]} rotation={[Math.PI/2,0,0]} scale={[9,2]}/>
      <Lightformer intensity={3} color="#f3d3b4" position={[5,1,3]} rotation={[0,Math.PI/2,0]} scale={[2,7]}/>
      <Lightformer intensity={4} position={[-5,0,1]} rotation={[0,-Math.PI/2,0]} scale={[3,8]}/>
      <Lightformer intensity={2.5} position={[0,0,-6]} scale={[6,3]}/>
    </Environment>
    <mesh position={[0,-2.6,-14]} rotation={[-Math.PI/2,0,0]}>
      <planeGeometry args={[55,64]}/><meshStandardMaterial color="#22262b" roughness={.47} metalness={.58}/>
    </mesh>
    <GatewayPorticos/>
    <mesh position={[compact?0:2.5,-2.47,-3.5]}><cylinderGeometry args={[2.12,2.36,.26,72]}/><meshStandardMaterial color="#515965" metalness={.86} roughness={.34}/></mesh>
    <mesh position={[compact?0:2.5,-2.31,-3.5]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[1.92,.029,6,72]}/><meshBasicMaterial color="#c3b09c"/></mesh>
    <mesh position={[compact?0:2.5,1,-16]}><planeGeometry args={[18,11]}/><shaderMaterial ref={haze} {...fogShader} blending={AdditiveBlending}/></mesh>
    <group ref={core} position={[compact?0:2.5,.35,-3.5]} visible={false}>
      {forms.map((i)=><group key={i} rotation={[0,i*Math.PI/4,0]}>
        <mesh geometry={vaneShape} material={i%2?liquid:alternate} onClick={(e)=>{e.stopPropagation();setSelected(value=>!value);}}/>
        <mesh position={[.96,1.51,.38]}><boxGeometry args={[.055,.24,.055]}/><meshBasicMaterial color="#d5e8f5"/></mesh>
      </group>)}
      <mesh>
        <icosahedronGeometry args={[.69,2]}/>
        {refract
         ? <meshPhysicalMaterial color="#abcce1" metalness={.1} roughness={.16} transmission={.83} thickness={.8} ior={1.37} reflectivity={.75} clearcoat={1}/>
         : <meshStandardMaterial color="#abcce1" metalness={.12} roughness={.19} transparent opacity={.61}/>}
      </mesh>
      <mesh rotation={[.2,.3,.8]}><torusKnotGeometry args={[.35,.062,84,10,2,3]}/><meshStandardMaterial color="#dbb28c" emissive="#b96931" emissiveIntensity={1.13} metalness={.83} roughness={.25}/></mesh>
    </group>
    <mesh ref={mark} position={[0,1,-2]} geometry={markShape} material={chrome} visible={false}/>
    <instancedMesh ref={particles} args={[undefined,undefined,count]} frustumCulled={false}>
      <octahedronGeometry args={[1,0]}/><meshStandardMaterial color="#9faebb" metalness={.9} roughness={.27} emissive="#30343d"/>
    </instancedMesh>
  </>;
}

export default function Gateway(props:GatewayProps) {
  const [slow,setSlow]=useState(false);
  const requested=props.quality==='Auto'?(props.reduced||matchMedia('(pointer: coarse)').matches||(navigator.hardwareConcurrency||4)<6||slow?'Low':'Medium'):props.quality;
  const particles=particleBudget[requested];
  return <Canvas dpr={pixelRatio(props.quality)} frameloop={props.active&&!props.reduced?'always':'demand'} camera={{fov:40,near:.1,far:100,position:[0,1,15]}} gl={{antialias:props.quality!=='Low',powerPreference:'low-power'}}>
    <RenderBudget {...props} onSlow={()=>setSlow(true)}/>
    <Suspense fallback={null}><Chamber {...props} count={particles} refract={requested==='High'||requested==='Ultra'}/></Suspense>
  </Canvas>;
}
