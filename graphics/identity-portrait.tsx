'use client';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Group, MathUtils, ShaderMaterial, SRGBColorSpace, Vector2 } from 'three';
import type { Quality, Theme } from '../components/navigation';
import { identitySamples, portraitWidth, portraitHeight } from './identity-layout';

const portraitVertex=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`;
const portraitFragment=`
 uniform sampler2D uImage;
 uniform float uProgress,uHover;
 uniform vec2 uPointer,uGrid;
 varying vec2 vUv;
 float random(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){
  vec2 cell=floor(vUv*uGrid);
  vec2 center=(cell+.5)/uGrid;
  float noise=random(cell);
  float d=length((center-uPointer)*vec2(1.,1.5));
  float lens=(1.-smoothstep(.035,.205,d))*uHover;
  float threshold=.22+.48*noise+.15*(1.-center.y)+.10*center.x;
  float assembled=smoothstep(threshold-.12,threshold+.12,uProgress);
  float cut=smoothstep(.17,.8,lens)*smoothstep(.16,.86,noise);
  float edge=smoothstep(0.,.014,min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)));
  float alpha=assembled*(1.-cut)*edge;
  if(alpha<.012)discard;
  gl_FragColor=vec4(texture2D(uImage,vUv).rgb,alpha);
  #include <colorspace_fragment>
 }
`;
const cloudVertex=`
 attribute vec2 aImageUv;
 attribute float aSeed,aEdge;
 uniform sampler2D uImage;
 uniform float uProgress,uHover,uTime,uPixelRatio,uPointSize;
 uniform vec2 uPointer,uGrid;
 uniform vec3 uMetal;
 varying vec3 vColor;
 varying float vOpacity;
 float random(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){
  vec2 cell=floor(aImageUv*uGrid);
  float noise=random(cell);
  float threshold=.22+.48*noise+.15*(1.-aImageUv.y)+.10*aImageUv.x;
  float assembled=smoothstep(threshold-.12,threshold+.12,uProgress);
  float d=length((aImageUv-uPointer)*vec2(1.,1.5));
  float lens=(1.-smoothstep(.035,.205,d))*uHover;
  float cut=smoothstep(.17,.8,lens)*smoothstep(.16,.86,noise);
  vec3 sampleColor=texture2D(uImage,aImageUv).rgb;
  float brightness=dot(sampleColor,vec3(.2126,.7152,.0722));
  float side=aImageUv.x<.5?-1.:1.;
  float t=aSeed*6.2831853;
  float drift=(1.-assembled);
  vec3 p=position;
  // Each fragment travels along an independent curved trajectory; no CPU animation.
  p.x+=side*drift*(.10+aSeed*.57)+sin(t+uTime*.45)*drift*.18;
  p.y+=cos(t+uTime*.35)*drift*.28;
  p.z+=drift*(.22+.8*aSeed)+lens*(.12+.75*aSeed);
  p.xy+=vec2(sin(t),cos(t))*lens*.11;
  // A persistent perimeter, sampled from the actual portrait, bends into depth.
  p.x+=aEdge*side*(.12+.32*aSeed+.05*sin(aImageUv.y*12.+uTime*.48));
  p.y+=aEdge*.16*sin(t+aImageUv.y*7.);
  p.z+=aEdge*(.25*sin(t)-.21)+brightness*.035;
  vColor=mix(sampleColor,uMetal,aEdge*(.18+.32*aSeed));
  vOpacity=mix(max(drift,cut)*(.62+.38*aSeed),(.17+.60*aSeed),aEdge);
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(uPointSize*uPixelRatio*6.6/max(1.,-mv.z)*(1.+aEdge*.18),1.,6.5);
 }
`;
const cloudFragment=`
 varying vec3 vColor;
 varying float vOpacity;
 void main(){
  vec2 p=abs(gl_PointCoord-.5);
  float mask=1.-smoothstep(.37,.5,max(p.x,p.y));
  float alpha=mask*vOpacity;
  if(alpha<.025)discard;
  gl_FragColor=vec4(vColor*(.88+.12*(1.-p.y*2.)),alpha);
  #include <colorspace_fragment>
 }
`;

/** Thin twisted metal strips, with real normals and geometry rather than image overlays. */
function ribbonGeometry(side:number,layer:number){
 const positions:number[]=[];
 const indices:number[]=[];
 const steps=80;
 for(let i=0;i<=steps;i++){
  const t=i/steps;
  const y=(t-.5)*4.42;
  const envelope=Math.pow(Math.sin(t*Math.PI),.65);
  const center=side*(1.46+layer*.15+.18*Math.sin(t*Math.PI*2+layer*.65));
  const twist=t*Math.PI*1.8+layer*.9;
  const width=(.026+envelope*(layer===0?.14:.047));
  for(const w of [-1,1])positions.push(center+w*width*Math.cos(twist),y+w*width*.25*Math.sin(twist),-.24+layer*.12+.24*Math.sin(t*Math.PI*2+layer)+w*width*Math.sin(twist));
  if(i<steps){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const geometry=new BufferGeometry();
 geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
function Ribbons({theme}:{theme:Theme}){
 const geometries=useMemo(()=>[-1,1].flatMap(side=>[0,1].map(layer=>ribbonGeometry(side,layer))),[]);
 useEffect(()=>()=>geometries.forEach(g=>g.dispose()),[geometries]);
 return <group>{geometries.map((geometry,index)=><mesh key={index} geometry={geometry}>
  <meshStandardMaterial color={theme==='light'?'#987553':'#bf956a'} metalness={.52} roughness={index%2===0?.31:.48} side={DoubleSide}/>
 </mesh>)}</group>;
}

export function IdentityPortrait({reduced,active,quality,theme}:{reduced:boolean;active:boolean;quality:Quality;theme:Theme}){
 const source=useTexture('/assets/portrait.webp');
 // Own the color-space configuration rather than changing Drei's cached texture.
 const image=useMemo(()=>{
  const texture=source.clone();
  texture.colorSpace=SRGBColorSpace;
  texture.needsUpdate=true;
  return texture;
 },[source]);
 useEffect(()=>()=>image.dispose(),[image]);
 const samples=useMemo(()=>identitySamples(quality),[quality]);
 const group=useRef<Group>(null);
 const planeMaterial=useRef<ShaderMaterial>(null);
 const pointMaterial=useRef<ShaderMaterial>(null);
 const target=useRef(new Vector2(.5,.5));
 const interaction=useRef(false);
 const elapsed=useRef(0);
 const motion=useRef({hover:0,pointer:new Vector2(.5,.5)});
 const size=useThree(state=>state.size);
 const gl=useThree(state=>state.gl);
 const invalidate=useThree(state=>state.invalidate);
 const uniforms=useMemo(()=>({
  uImage:{value:image},uProgress:{value:reduced?1:0},uTime:{value:0},uHover:{value:0},
  uPointer:{value:new Vector2(.5,.5)},uGrid:{value:new Vector2(samples.columns,samples.rows)},
  uPixelRatio:{value:1},uPointSize:{value:2.6},uMetal:{value:new Color('#d4ad79')},
 }),[image,samples,reduced]);
 useEffect(()=>{
  invalidate();
 },[image,invalidate]);
 useEffect(()=>{
  const clear=()=>{interaction.current=false;};
  const canvas=gl.domElement;
  canvas.addEventListener('pointerleave',clear);canvas.addEventListener('pointercancel',clear);
  return ()=>{canvas.removeEventListener('pointerleave',clear);canvas.removeEventListener('pointercancel',clear);};
 },[gl]);
 useFrame((_,delta)=>{
  const dt=Math.min(delta,.05);
  if(active&&!reduced)elapsed.current+=dt;
  const t=elapsed.current;
  const frame=motion.current;
  const ease=1-Math.exp(-dt*12);
  frame.hover=reduced||!active?0:MathUtils.lerp(frame.hover,interaction.current?1:0,ease);
  frame.pointer.lerp(target.current,ease);
  const progress=reduced?1:Math.min(1,t/1.9+.06);
  const ratio=gl.getPixelRatio();
  const pointSize=MathUtils.clamp(size.height/(samples.rows*1.4),1.8,4.8);
  // Update the mounted Three.js materials through their refs, not the memoized props.
  for(const material of [planeMaterial.current,pointMaterial.current]){
   if(!material)continue;
   const live=material.uniforms;
   live.uTime.value=reduced?0:t;
   live.uProgress.value=progress;
   live.uHover.value=frame.hover;
   live.uPointer.value.copy(frame.pointer);
   live.uPixelRatio.value=ratio;
   live.uPointSize.value=pointSize;
   live.uGrid.value.set(samples.columns,samples.rows);
   live.uImage.value=image;
  }
  if(group.current){
   group.current.rotation.y=reduced?0:MathUtils.lerp(group.current.rotation.y,(target.current.x-.5)*.16*frame.hover,ease);
   group.current.rotation.x=reduced?0:MathUtils.lerp(group.current.rotation.x,-(target.current.y-.5)*.10*frame.hover,ease);
  }
 });
 return <group ref={group}>
  <Ribbons theme={theme}/>
  <mesh renderOrder={1} onPointerMove={event=>{
   if(reduced||event.pointerType==='touch'||!event.uv)return;
   target.current.copy(event.uv);interaction.current=true;
  }} onPointerOut={()=>{interaction.current=false;}}>
   <planeGeometry args={[portraitWidth,portraitHeight]}/>
   <shaderMaterial ref={planeMaterial} uniforms={uniforms} vertexShader={portraitVertex} fragmentShader={portraitFragment} transparent depthWrite={false} toneMapped={false}/>
  </mesh>
  <points frustumCulled={false} renderOrder={2}>
   <bufferGeometry>
    <bufferAttribute attach="attributes-position" args={[samples.positions,3]}/>
    <bufferAttribute attach="attributes-aImageUv" args={[samples.uv,2]}/>
    <bufferAttribute attach="attributes-aSeed" args={[samples.seed,1]}/>
    <bufferAttribute attach="attributes-aEdge" args={[samples.edge,1]}/>
   </bufferGeometry>
   <shaderMaterial ref={pointMaterial} uniforms={uniforms} vertexShader={cloudVertex} fragmentShader={cloudFragment} transparent depthWrite={false} toneMapped={false}/>
  </points>
 </group>;
}
