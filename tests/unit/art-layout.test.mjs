import test from 'node:test';
import assert from 'node:assert/strict';
import {artPosition} from '../../graphics/art-layout.ts';
const forms=['threat','crystal','cipher','mechanism','face','flow','strata','branch','wave'];
test('procedural forms are deterministic, distinct, finite and bounded',()=>{
 const signatures=new Set();
 for(const form of forms){
  const sample=[];
  for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){
   const p=artPosition(form,i/40,j/40);
   assert.equal(p.length,3);
   assert.ok(p.every(x=>Number.isFinite(x)&&Math.abs(x)<=1.25));
   assert.deepEqual(p,artPosition(form,i/40,j/40));
   if(i%20===0&&j%20===0)sample.push(p);
  }
  signatures.add(JSON.stringify(sample));
 }
 assert.equal(signatures.size,forms.length);
});
