'use client';
import {useFrame} from '@react-three/fiber';
import {useEffect,useMemo,useRef} from 'react';
import {BufferGeometry,Float32BufferAttribute,Color,DoubleSide,Group,ShaderMaterial} from 'three';
import {artPosition,type ArtPoint,type ArtForm} from './art-layout';
export type {ArtForm} from './art-layout';
const TAU=Math.PI*2;
/** A bounded, one-draw-call set of continuous mathematical curves. */
export function Filament({form,color,position=[0,0,0],scale=1,reduced=false,detail=16,energy=0,opacity=.85}:{form:ArtForm;color:string;position?:ArtPoint;scale?:number;reduced?:boolean;detail?:number;energy?:number;opacity?:number}){
 const group=useRef<Group>(null);
 const geometry=useMemo(()=>{
  const data:number[]=[];
  const strands=Math.min(32,Math.max(4,Math.floor(detail)));
  for(let i=0;i<strands;i++)for(let j=0;j<72;j++){
   const v=i/Math.max(1,strands-1);
   data.push(...artPosition(form,j/72,v),...artPosition(form,(j+1)/72,v));
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(data,3));g.computeBoundingSphere();return g;
 },[form,detail]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(({clock})=>{if(group.current){const t=reduced?0:clock.elapsedTime;group.current.rotation.y=.18+Math.sin(t*.39)*(.18+energy*.08);group.current.rotation.z=Math.sin(t*.27)*.07;}});
 return <group position={position} scale={scale} ref={group}><lineSegments geometry={geometry}><lineBasicMaterial color={color} transparent opacity={opacity} depthWrite={false}/></lineSegments></group>;
}
/** Continuous folded surface with a procedural metallic sheen, no external texture. */
export function Fold({color,position=[0,0,0],scale=1,phase=0,reduced=false,kind='ribbon'}:{color:string;position?:ArtPoint;scale?:number;phase?:number;reduced?:boolean;kind?:'ribbon'|'wave'|'paper'}){
 const group=useRef<Group>(null);
 const geometry=useMemo(()=>{
  const p:number[]=[],indices:number[]=[];
  for(let i=0;i<=88;i++){
   const u=i/88,a=u*TAU;
   for(let j=0;j<=8;j++){
    const v=j/8-.5;
    if(kind==='ribbon')p.push((1.13+v*.48*Math.cos(a*1.5))*Math.cos(a),(1.13+v*.48*Math.cos(a*1.5))*Math.sin(a),v*.8*Math.sin(a*1.5)+.19*Math.sin(a*3));
    else if(kind==='wave')p.push((u-.5)*3.4,.64*Math.sin(a*2+v*2)*Math.sin(Math.PI*u)+v*.34,v*1.24+.24*Math.cos(a*2));
    else p.push((u-.5)*2.5,v*2.2,.47*Math.sin(a*2)*Math.cos(v*Math.PI));
    if(i&&j){const n=i*9+j;indices.push(n,n-9,n-10,n,n-10,n-1);}
   }
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();return g;
 },[kind]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(({clock})=>{if(group.current){const t=reduced?0:clock.elapsedTime;group.current.rotation.set(.15+.16*Math.sin(t*.45+phase),phase*.24+.25*Math.sin(t*.32+phase),.05*Math.cos(t*.41+phase));}});
 return <group ref={group} position={position} scale={scale}><mesh geometry={geometry}><meshStandardMaterial color={color} roughness={.29} metalness={.64} side={DoubleSide}/></mesh></group>;
}
/** Point field with bounded shader deformation; no per-particle meshes. */
export function ArtParticles({form,color,position=[0,0,0],scale=1,reduced=false,energy=0,count=800}:{form:ArtForm;color:string;position?:ArtPoint;scale?:number;reduced?:boolean;energy?:number;count?:number}){
 const material=useRef<ShaderMaterial>(null);
 const geometry=useMemo(()=>{
  const p:number[]=[],seeds:number[]=[];
  for(let i=0;i<Math.min(2400,Math.max(1,count));i++){
   const u=(i*.61803398875)%1,v=(i*.754877666)%1;
   p.push(...artPosition(form,u,v));seeds.push((i*.41421356237)%1);
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('seed',new Float32BufferAttribute(seeds,1));g.computeBoundingSphere();return g;
 },[form,count]);
 const uniforms=useMemo(()=>({uTime:{value:0},uEnergy:{value:0},uColor:{value:new Color(color)}}),[color]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 useFrame(({clock})=>{if(material.current){material.current.uniforms.uTime.value=reduced?0:clock.elapsedTime;material.current.uniforms.uEnergy.value=Math.min(1,Math.max(0,energy));}});
 return <points geometry={geometry} position={position} scale={scale} frustumCulled={false}>
  <shaderMaterial ref={material} uniforms={uniforms} transparent depthWrite={false}
  vertexShader={`attribute float seed; uniform float uTime,uEnergy; varying float vShade; void main(){vec3 p=position; float w=sin(seed*31.0+uTime*.8); p+=normalize(position+vec3(.001)) * w*(.025+uEnergy*.11); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp(24.0/max(1.,-mv.z)*(1.+seed),1.,6.); vShade=.45+.55*seed;}`}
  fragmentShader={`uniform vec3 uColor; varying float vShade; void main(){float r=length(gl_PointCoord-.5); if(r>.5)discard; gl_FragColor=vec4(uColor*(.65+vShade*.35),(1.-smoothstep(.16,.5,r))*vShade);
#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}/>
 </points>;
}
