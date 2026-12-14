import assert from 'node:assert/strict';
import {test} from 'node:test';
import {initialEscrow,escrowTransition} from '../../src/demos/escrow.ts';
import {sha256} from '../../src/demos/crypto.ts';
import {cosine,compareFeatures,featureSample,recordAttendance} from '../../src/demos/biometrics.ts';
import {measurements,modelRequestEvents,replayMeasurement,rejectionPercent,totalRequests} from '../../src/demos/traffic.ts';
import {segmentCount,segmentSample} from '../../src/demos/forensic.ts';

test('escrow conserves credits, validates workflow and records only successful transitions',async()=>{
 let state=initialEscrow;
 const apply=action=>{state=escrowTransition(state,action).state;};
 apply({type:'release'});
 assert.equal(state,initialEscrow);
 apply({type:'create',title:'  '});
 assert.equal(state,initialEscrow);
 for(const action of [{type:'create',title:'Archive audit'},{type:'apply'},{type:'select'},{type:'fund'}])apply(action);
 assert.deepEqual([state.client,state.escrow,state.freelancer],[60,40,0]);
 const funded=state;
 apply({type:'fund'});
 apply({type:'release'});
 apply({type:'submit',hash:'invalid'});
 assert.equal(state,funded);
 const hash=await sha256('initial submission');
 apply({type:'submit',hash});
 apply({type:'reject'});
 const rejected=state;
 apply({type:'release'});
 apply({type:'submit',hash});
 assert.equal(state,rejected);
 apply({type:'submit',hash:await sha256('revised submission')});
 apply({type:'approve'});
 apply({type:'release'});
 assert.equal(state.stage,'Settled');
 assert.deepEqual([state.client,state.escrow,state.freelancer],[60,0,40]);
 assert.equal(state.history.length,9);
 for(const event of state.history)assert.equal(event.client+event.escrow+event.freelancer,100);
 const settled=state;
 apply({type:'release'});
 assert.equal(state,settled);
 assert.equal(initialEscrow.history.length,0);
});

test('cosine is computed, thresholds change decisions and session policy blocks duplicates',()=>{
 assert.equal(cosine([1,0],[1,1]),1/Math.sqrt(2));
 assert.equal(cosine([1,0],[-5,0]),-1);
 assert.throws(()=>cosine([0,0],[1,1]),RangeError);
 assert.throws(()=>cosine([1],[1,0]),RangeError);
 const accepted=compareFeatures(featureSample(2,0),.75);
 assert.equal(accepted.best.name,'Cato');
 assert.equal(accepted.outcome,'Accepted');
 assert.equal(compareFeatures(featureSample(2,0),1).outcome,'Rejected');
 const ambiguous=compareFeatures(featureSample(1,1),.75);
 assert.equal(ambiguous.outcome,'Ambiguous');
 assert.equal(compareFeatures(featureSample(0,2),.75).outcome,'Rejected');
 const empty=[];
 assert.equal(recordAttendance(empty,accepted,'Morning lab',false).records,empty);
 assert.equal(recordAttendance(empty,ambiguous,'Morning lab',true).records,empty);
 const first=recordAttendance(empty,accepted,'Morning lab',true).records;
 assert.equal(first.length,1);
 assert.equal(recordAttendance(first,accepted,'Morning lab',true).records,first);
 assert.equal(recordAttendance(first,accepted,'Afternoon lab',true).records.length,2);
});

test('local experiment counts, replay proportions and illustrative request model stay independent',()=>{
 assert.equal(totalRequests,1724);
 assert.deepEqual(measurements.map(row=>[row.accepted,row.rejected]),[[190,0],[742,0],[300,432],[48,12]]);
 assert.equal(rejectionPercent(300,432).toFixed(2),'59.02');
 assert.equal(rejectionPercent(48,12),20);
 assert.equal(replayMeasurement(0).filter(event=>!event.accepted).length,0);
 assert.equal(replayMeasurement(2).filter(event=>!event.accepted).length,14);
 assert.deepEqual([...new Set(replayMeasurement(3).map(event=>event.source))],[0,1,2]);
 const events=modelRequestEvents(3,4);
 assert.equal(events.length,72);
 assert.equal(events.filter(event=>!event.accepted).length,24);
 for(let tick=0;tick<4;tick++){
  for(let source=0;source<3;source++){
   const window=events.filter(event=>event.tick===tick&&event.source===source);
   assert.equal(window.length,6);
   assert.equal(window.filter(event=>event.accepted).length,4);
  }
 }
 assert.equal(modelRequestEvents(1,6).filter(event=>!event.accepted).length,0);
});

test('representative forensic segments generate distinct verifiable synthetic digests',async()=>{
 assert.equal(segmentCount,18);
 const clean=segmentSample(0,17,false);
 const changed=segmentSample(0,17,true);
 const other=segmentSample(1,17,false);
 assert.equal(await sha256(clean.expected),await sha256(clean.observed));
 assert.equal(clean.expected,changed.expected);
 assert.notEqual(await sha256(changed.expected),await sha256(changed.observed));
 assert.notEqual(await sha256(other.expected),await sha256(clean.expected));
 assert.notEqual(await sha256(segmentSample(0,0,false).expected),await sha256(clean.expected));
});
