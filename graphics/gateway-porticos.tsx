import { FixtureBatch,type Batch } from './fixture-batch';

const batches:Batch[]=[
 {color:'#293039',pieces:[]},{color:'#bd9b75',lit:true,pieces:[]},{color:'#667c91',lit:true,pieces:[]},
 {color:'#3d4954',pieces:[]},{color:'#53616e',pieces:[]},{color:'#8dabc0',lit:true,pieces:[]},
];
for(let i=0;i<7;i++){
 const z=1.7-i*3.7;
 for(const side of [-1,1]){
  const x=side*(5.4+i*.09);
  batches[0].pieces.push({position:[x,.75,z],size:[.66,7.1,.62],tilt:side*.14});
  batches[i%3===0?1:2].pieces.push({position:[x-side*.44,1.4,z+.32],size:[.038,5.4,.046],tilt:side*.14});
  batches[3].pieces.push({position:[x-side*1.13,-2.53,z],size:[1.4,.19,2.7]});
 }
 batches[4].pieces.push({position:[0,4.18,z],size:[11.2,.27,.56]});
 batches[5].pieces.push({position:[0,4.04,z+.28],size:[10.3,.025,.02]});
}
export function GatewayPorticos(){
 return <>{batches.map(batch=><FixtureBatch key={batch.color} {...batch}/>)}</>;
}
