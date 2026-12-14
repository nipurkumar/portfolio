import { useLayoutEffect, useMemo, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';

import type { Point } from './exhibit-primitives';

export type Piece={position:Point;size:Point;tilt?:number};
export type Batch={color:string;lit?:boolean;pieces:Piece[];metalness?:number;roughness?:number};

export function FixtureBatch({color,lit,pieces,metalness=.78,roughness=.34}:Batch){
 const assembly=useRef<InstancedMesh>(null);
 const transform=useMemo(()=>new Object3D(),[]);
 useLayoutEffect(()=>{
  const mesh=assembly.current;
  if(!mesh)return;
  pieces.forEach(({position,size,tilt},index)=>{
   transform.position.set(...position);
   transform.scale.set(...size);
   transform.rotation.z=tilt??0;
   transform.updateMatrix();
   mesh.setMatrixAt(index,transform.matrix);
  });
  mesh.instanceMatrix.needsUpdate=true;
  mesh.computeBoundingSphere();
 },[pieces,transform]);
 return <instancedMesh ref={assembly} args={[undefined,undefined,pieces.length]}>
  <boxGeometry/>
  {lit?<meshBasicMaterial color={color}/>:<meshStandardMaterial color={color} metalness={metalness} roughness={roughness}/>}
 </instancedMesh>;
}
