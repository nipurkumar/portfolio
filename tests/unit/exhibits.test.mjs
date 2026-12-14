import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectionRule, initialSoc, relatedEvents, socTransition } from '../../src/demos/soc.ts';
import { evidenceItems, evidenceTransition, initialEvidence } from '../../src/demos/evidence.ts';
import { encryptRoundTrip, sha256 } from '../../src/demos/crypto.ts';
import { initialScan, inspectMessage } from '../../src/demos/scan.ts';

const at='2026-11-14T09:30:00.000Z';

test('SOC detection is idempotent, filters benign events, and correlates only the incident host',()=>{
 let state=initialSoc();
 assert.match(detectionRule,/at least 5/);
 assert.match(socTransition(state,{type:'evaluate',id:'login'}).notice,/ingested/);
 for(const id of ['login','process','routine']){
  state=socTransition(state,{type:'ingest',id});
  state=socTransition(state,{type:'evaluate',id});
 }
 assert.equal(state.alerts.length,1);
 assert.equal(socTransition(state,{type:'ingest',id:'login'}).events.length,3);
 assert.equal(socTransition(state,{type:'evaluate',id:'login'}).alerts.length,1);
 assert.equal(socTransition(state,{type:'incident',id:'login'}).incident,null);
 for(const type of ['triage','escalate','incident'])state=socTransition(state,{type,id:'login'});
 assert.deepEqual(relatedEvents(state).map(event=>event.id),['login','process']);
});

test('SOC response requires evidence and an independent decision',()=>{
 let state=initialSoc();
 for(const type of ['ingest','evaluate','triage','escalate','incident'])state=socTransition(state,{type,id:'login'});
 assert.equal(socTransition(state,{type:'request'}).incident.response,'none');
 state=socTransition(state,{type:'evidence'});
 state=socTransition(state,{type:'request'});
 const denied=socTransition(state,{type:'decide',role:'analyst',approved:true});
 assert.equal(denied.incident.response,'pending');
 assert.equal(denied.timeline.length,state.timeline.length);
 for(const approved of [true,false]){
  const result=socTransition(state,{type:'decide',role:'supervisor',approved});
  assert.equal(result.incident.response,approved?'approved':'rejected');
  assert.equal(socTransition(result,{type:'decide',role:'supervisor',approved:!approved}).incident.response,result.incident.response);
 }
 assert.deepEqual(socTransition(state,{type:'reset'}),initialSoc());
});

test('custody authorization, version parents, actual digests and copy mismatch',async()=>{
 let state=initialEvidence(evidenceItems[1]);
 assert.match((await evidenceTransition(state,{type:'register',at})).notice,/Calculate/);
 for(const type of ['digest','register'])state=await evidenceTransition(state,{type,at});
 const original=state.versions[0];
 assert.equal(original.digest,await sha256(evidenceItems[1].contents));
 const denied=await evidenceTransition(state,{type:'transfer',actor:'Review examiner',recipient:'Collection analyst',at});
 assert.equal(denied.history.length,1);
 state=await evidenceTransition(state,{type:'transfer',actor:'Collection analyst',recipient:'Review examiner',at});
 assert.equal(state.custodian,'Review examiner');
 assert.equal(state.history[1].actor,'Collection analyst');
 assert.equal(state.history[1].at,at);
 state=await evidenceTransition(state,{type:'version',at});
 assert.equal(state.versions[1].parent,1);
 assert.notEqual(state.versions[1].digest,original.digest);
 state=await evidenceTransition(state,{type:'compare',at});
 assert.equal(state.comparison.expected,state.comparison.observed);
 state=await evidenceTransition(state,{type:'modify',at});
 state=await evidenceTransition(state,{type:'compare',at});
 assert.notEqual(state.comparison.expected,state.comparison.observed);
 assert.deepEqual(state.versions[0],original);
 const selected=await evidenceTransition(state,{type:'versionSelect',id:1});
 assert.equal(selected.copy,null);
 assert.equal(selected.active,1);
 assert.deepEqual(await evidenceTransition(state,{type:'reset'}),initialEvidence());
});

test('Web Crypto hashes known input and uses fresh IVs for AES-GCM round trips',async()=>{
 assert.equal(await sha256('abc'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
 const [first,second]=await Promise.all([encryptRoundTrip('hello'),encryptRoundTrip('hello')]);
 assert.equal(first.plaintext,'hello');
 assert.equal(first.iv.length,24);
 assert.notEqual(first.iv,second.iv);
 assert.notEqual(first.ciphertext,second.ciphertext);
});

test('ScanChain validates recipients, blocks harmless markers, and adjusts sender trust',async()=>{
 const draft={sender:'ALPHA',recipient:'BRAVO',message:'Hello',attachment:'none'};
 let state=initialScan();
 assert.equal((await inspectMessage(state,{...draft,recipient:'ALPHA'},at)).records.length,0);
 state=await inspectMessage(state,draft,at);
 assert.equal(state.records[0].status,'delivered');
 assert.equal(state.trust.ALPHA,51);
 assert.equal(state.records[0].hash,await sha256(JSON.stringify(draft)));
 assert.equal(state.records[0].plaintext,'Hello');
 state=await inspectMessage(state,{...draft,message:'test demo_block'},at);
 state=await inspectMessage(state,{...draft,attachment:'marker'},at);
 assert.deepEqual(state.records.map(record=>record.status),['delivered','blocked','blocked']);
 assert.deepEqual(state.trust,{ALPHA:31,BRAVO:50,CHARLIE:50});
 assert.equal(initialScan().records.length,0);
});
