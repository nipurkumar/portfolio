import { useEffect, useMemo } from 'react';
import { CanvasTexture } from 'three';

export type Point=[number,number,number];
export function Block({at,size,color='#3a4654',light=false}:{at:Point;size:Point;color?:string;light?:boolean}){
 return <mesh position={at}><boxGeometry args={size}/>{light?<meshBasicMaterial color={color}/>:<meshStandardMaterial color={color} metalness={.53} roughness={.36}/>}</mesh>;
}
export function Sign({text,at,width=2.3,pixels=640}:{text:string;at:Point;width?:number;pixels?:number}){
 const texture=useMemo(()=>{
  const canvas=document.createElement('canvas');
  canvas.width=pixels;canvas.height=Math.round(pixels*.175);
  const context=canvas.getContext('2d');
  if(context){
   context.fillStyle='#1d2b37';context.fillRect(0,0,canvas.width,canvas.height);
   context.fillStyle='#dce5e8';context.font=`700 ${Math.round(pixels*.081)}px Arial`;
   context.textAlign='center';context.textBaseline='middle';
   context.fillText(text,canvas.width/2,canvas.height/2,canvas.width*.92);
  }
  return new CanvasTexture(canvas);
 },[text,pixels]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <mesh position={at}><planeGeometry args={[width,width*112/640]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>;
}
