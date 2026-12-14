import test from 'node:test';
import assert from 'node:assert/strict';
import { identitySamples, portraitHeight, portraitWidth } from '../../graphics/identity-layout.ts';

test('identity reconstruction sample layout is bounded and deterministic',()=>{
 for(const quality of ['Low','Medium','Auto','High','Ultra']){
  const a=identitySamples(quality),b=identitySamples(quality);
  assert.equal(a.positions.length,a.count*3);
  assert.equal(a.uv.length,a.count*2);
  assert.equal(a.seed.length,a.count);
  assert.equal(a.edge.length,a.count);
  assert.deepEqual(a.positions,b.positions);
  assert.deepEqual(a.seed,b.seed);
  assert.ok(a.count<21000);
  assert.equal(a.edge.reduce((sum,value)=>sum+value,0),a.columns*12);
  for(let i=0;i<a.count;i++){
   assert.ok(a.uv[i*2]>=0&&a.uv[i*2]<=1&&a.uv[i*2+1]>=0&&a.uv[i*2+1]<=1);
   assert.ok(Math.abs(a.positions[i*3])<=portraitWidth/2);
   assert.ok(Math.abs(a.positions[i*3+1])<=portraitHeight/2);
   assert.ok(a.seed[i]>=0&&a.seed[i]<1);
  }
 }
 assert.ok(identitySamples('Low').count<identitySamples('Auto').count);
 assert.ok(identitySamples('High').count<identitySamples('Ultra').count);
});
