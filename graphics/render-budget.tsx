import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { Quality } from '../components/navigation';

const presets={Low:.68,Medium:.94,High:1.18,Ultra:1.5};
const maxPixels=2_350_000;
export function pixelRatio(quality:Quality){
 if(quality!=='Auto')return presets[quality];
 return matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency||4)<6 ? .75 : .94;
}

export function RenderBudget({quality,active,reduced,onSlow}:{quality:Quality;active:boolean;reduced:boolean;onSlow?:()=>void}){
 const {width,height}=useThree(state=>state.size);
 const setDpr=useThree(state=>state.setDpr);
 const canvas=useThree(state=>state.gl.domElement);
 const sample=useRef({count:0,sum:0,skip:12,ratio:0});
 const requested=pixelRatio(quality);
 const maximum=Math.min(requested,Math.sqrt(maxPixels/Math.max(width*height,1)));

 useEffect(()=>{
  sample.current={count:0,sum:0,skip:12,ratio:maximum};
  setDpr(maximum);
  canvas.setAttribute('data-render-scale',maximum.toFixed(2));
 },[canvas,maximum,quality,setDpr]);

 useFrame((_,delta)=>{
  const frames=sample.current;
  if(quality!=='Auto'||!active||reduced||frames.ratio<=.6)return;
  if(delta>.25){frames.skip=8;return;}
  if(frames.skip>0){frames.skip--;return;}
  frames.count++;
  frames.sum+=delta;
  if(frames.count<48)return;
  if(frames.sum/frames.count>.034){
   frames.ratio=Math.max(.6,Math.round(frames.ratio*.83*100)/100);
   setDpr(frames.ratio);
   canvas.setAttribute('data-render-scale',frames.ratio.toFixed(2));
   onSlow?.();
   frames.skip=20;
  }
  frames.count=0;
  frames.sum=0;
 });
 return null;
}
