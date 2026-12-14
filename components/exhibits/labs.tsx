'use client';
import { useReducer,useRef,useState,type ReactNode } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { detectionRule,initialSoc,relatedEvents,socTransition,telemetry } from '../../src/demos/soc';
import { evidenceItems,evidenceTransition,initialEvidence,type Custodian,type EvidenceAction } from '../../src/demos/evidence';
import { initialScan,inspectMessage,participants,threatMarker,type Draft,type Participant } from '../../src/demos/scan';
import { ExhibitViewport } from './viewport';

const time=()=>new Date().toISOString();
function Status({children}:{children:ReactNode}){
 return <p className="lab-status" role="status">{children}</p>;
}
function Reset({reset,disabled=false}:{reset:()=>void;disabled?:boolean}){
 return <button type="button" className="lab-reset" onClick={reset} disabled={disabled}><RotateCcw size={15}/> Reset demonstration</button>;
}
function Data({rows}:{rows:[string,ReactNode][]}){
 return <dl className="lab-data">{rows.map(([title,value])=><div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl>;
}
function useLabTask(){
 const lock=useRef(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 async function run(task:()=>Promise<void>){
  if(lock.current)return;
  lock.current=true;
  setBusy(true);
  setError('');
  try{await task();}
  catch{setError('Browser cryptography is unavailable. Open the portfolio on HTTPS or localhost and retry.');}
  finally{lock.current=false;setBusy(false);}
 }
 return {run,busy,error};
}

export function SocLab(){
 const [state,send]=useReducer(socTransition,null,initialSoc);
 const [id,select]=useState<typeof telemetry[number]['id']>('login');
 const [role,setRole]=useState<'analyst'|'supervisor'>('analyst');
 const chosen=telemetry.find(event=>event.id===id)!;
 const selectedAlert=state.alerts.find(alert=>alert.event.id===id);
 const incident=state.incident;
 const relations=relatedEvents(state);
 return <section className="exhibit-lab soc-lab" aria-labelledby="soc-lab">
  <header className="lab-header"><div><p className="eyebrow">Synthetic SOC exercise</p><h2 id="soc-lab" tabIndex={-1}>Run an investigation</h2></div><Reset reset={()=>{send({type:'reset'});select('login');setRole('analyst');}}/></header>
  <ExhibitViewport exhibition={{type:'soc',state,selected:id,select:id=>{const event=telemetry.find(item=>item.id===id);if(event)select(event.id);}}} caption="Abstract geography. Three fictional telemetry regions are plotted on the globe. Illuminated markers and incident links are driven by the local investigation."/>
  <div className="soc-counts" aria-label="Investigation counts"><div><strong>{state.events.length}</strong> Telemetry events</div><div><strong>{state.alerts.length}</strong> Alerts</div><div><strong>{incident?1:0}</strong> Incidents</div><div><strong>{incident?.evidence?1:0}</strong> Evidence records</div></div>
  <Status>{state.notice}</Status>
  <div className="soc-layout">
   <section className="lab-panel">
    <h3>Detection and triage</h3>
    <label>Telemetry sample<select value={id} onChange={e=>{const event=telemetry.find(item=>item.id===e.target.value);if(event)select(event.id);}}>{telemetry.map(event=><option key={event.id} value={event.id}>{event.label}</option>)}</select></label>
    <Data rows={[[ 'Host',chosen.host],['Account',chosen.account],['Abstract region',`Zone ${chosen.region+1}`],['Failed authentications',chosen.failures],['Evaluation',state.evaluated.includes(id)?'Evaluated':'Awaiting evaluation'],['Alert state',selectedAlert?.status??'No alert']]}/>
    <p className="lab-note">{detectionRule}</p>
    <div className="lab-actions"><button type="button" onClick={()=>send({type:'ingest',id})}>Ingest event</button><button type="button" onClick={()=>send({type:'evaluate',id})}>Evaluate rule</button>{selectedAlert&&<><button type="button" onClick={()=>send({type:'triage',id})}>Triage alert</button><button type="button" onClick={()=>send({type:'escalate',id})}>Escalate alert</button><button type="button" onClick={()=>send({type:'incident',id})}>Open incident</button></>}</div>
   </section>
   <section className="lab-panel"><h3>Incident relationships</h3>
    {incident?<><Data rows={[[ 'Incident','INC-001'],['Origin alert',incident.origin.label],['Host',incident.origin.host],['Account',incident.origin.account],['Evidence',incident.evidence?.id??'None'],['Response',incident.response]]}/>
    <h4>Correlated on the incident host</h4><ul className="incident-links">{relations.map(event=><li key={event.id}><button type="button" onClick={()=>select(event.id)}>{event.label} <ArrowRight size={13}/></button></li>)}</ul>
    {incident.evidence&&<p>{incident.evidence.id} · {incident.evidence.description} · Source event {incident.evidence.source}</p>}
    <div className="lab-actions"><button type="button" onClick={()=>send({type:'evidence'})}>Attach evidence</button><button type="button" onClick={()=>send({type:'request'})}>Request simulated response</button></div>
    <label>Demonstration role<select value={role} onChange={e=>setRole(e.target.value==='supervisor'?'supervisor':'analyst')}><option value="analyst">Requesting analyst</option><option value="supervisor">Independent supervisor</option></select></label>
    <div className="lab-actions"><button type="button" onClick={()=>send({type:'decide',role,approved:true})}>Approve request</button><button type="button" onClick={()=>send({type:'decide',role,approved:false})}>Reject request</button></div>
    </>:<p>Escalate a matching alert and open an incident to connect the event, host, account and evidence.</p>}
   </section>
  </div>
  <details className="lab-history" open={state.timeline.length>0}><summary>Investigation timeline ({state.timeline.length})</summary><ol>{state.timeline.map((event,index)=><li key={index}>{event}</li>)}</ol></details>
 </section>;
}

export function EvidenceLab(){
 const [state,store]=useState(initialEvidence);
 const {run,busy,error}=useLabTask();
 const [actor,setActor]=useState<Custodian>('Collection analyst');
 const [recipient,setRecipient]=useState<Custodian>('Review examiner');
 const dispatch=(action:EvidenceAction)=>void run(async()=>store(await evidenceTransition(state,action)));
 const active=state.versions.find(version=>version.id===state.active);
 const match=state.comparison?state.comparison.expected===state.comparison.observed:null;
 return <section className="exhibit-lab evidence-lab" aria-labelledby="evidence-lab">
  <header className="lab-header"><div><p className="eyebrow">Synthetic forensic exercise</p><h2 id="evidence-lab" tabIndex={-1}>Examine the evidence</h2></div><Reset disabled={busy} reset={()=>{dispatch({type:'reset'});setActor('Collection analyst');setRecipient('Review examiner');}}/></header>
  <div className="evidence-workbench">
   <ExhibitViewport exhibition={{type:'evidence',state,select:id=>dispatch({type:'versionSelect',id})}} caption="Illustrative examination table. The overhead chain shows registered versions and their parent links. Green bars record custody transfers."/>
   <section className="lab-panel">
    <h3>Evidence metadata</h3>
    <label>Evidence item<select value={state.item.id} disabled={busy} onChange={e=>{const item=evidenceItems.find(item=>item.id===e.target.value);if(item)dispatch({type:'select',item});}}>{evidenceItems.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <Data rows={[[ 'Item ID',state.item.id],['Source',state.item.source],['Format',state.item.format],['Current custodian',state.custodian],['Registered versions',state.versions.length],['Selected version',active?.id??'None']]}/>
    <details><summary>Original contents</summary><pre>{state.item.contents}</pre></details>
    <div className="lab-actions"><button disabled={busy} type="button" onClick={()=>dispatch({type:'digest',at:time()})}>Calculate SHA-256</button><button disabled={busy} type="button" onClick={()=>dispatch({type:'register',at:time()})}>Register evidence</button></div>
    {state.digest&&<p className="digest"><strong>Original SHA-256</strong><code>{state.digest}</code></p>}
   </section>
  </div>
  <Status>{error||state.notice}</Status>
  <div className="evidence-controls">
   <section className="lab-panel"><h3>Custody</h3><label>Transfer as<select value={actor} onChange={e=>setActor(e.target.value as Custodian)}><option>Collection analyst</option><option>Review examiner</option></select></label><label>Transfer to<select value={recipient} onChange={e=>setRecipient(e.target.value as Custodian)}><option>Review examiner</option><option>Collection analyst</option></select></label><button disabled={busy} type="button" onClick={()=>dispatch({type:'transfer',actor,recipient,at:time()})}>Transfer custody</button></section>
   <section className="lab-panel"><h3>Versions and integrity</h3><label>Registered version<select value={active?.id??''} disabled={busy||!active} onChange={e=>dispatch({type:'versionSelect',id:Number(e.target.value)})}>{active?state.versions.map(v=><option key={v.id} value={v.id}>Version {v.id}{v.parent?` · derived from ${v.parent}`:' · original'}</option>):<option value="">No registered version</option>}</select></label>
    <div className="lab-actions"><button disabled={busy} type="button" onClick={()=>dispatch({type:'version',at:time()})}>Create new version</button><button disabled={busy} type="button" onClick={()=>dispatch({type:'modify',at:time()})}>Modify separate copy</button><button disabled={busy} type="button" onClick={()=>dispatch({type:'compare',at:time()})}>Compare hashes</button></div>
    {active&&<p className="digest"><strong>Registered {active.at}</strong><code>{active.digest}</code></p>}
    {state.comparison&&<div className="hash-compare" data-match={match}><h4>{match?'Hashes match':'Hash mismatch'}</h4><p className="digest"><strong>Registered</strong><code>{state.comparison.expected}</code></p><p className="digest"><strong>Observed</strong><code>{state.comparison.observed}</code></p></div>}
   </section>
  </div>
  <details className="lab-history" open={state.history.length>0}><summary>Custody and verification history ({state.history.length})</summary><ol>{state.history.map((entry,index)=><li key={index}><time dateTime={entry.at}>{entry.at}</time> · <strong>{entry.actor}</strong> · {entry.action}</li>)}</ol></details>
 </section>;
}

const initialDraft:Draft={sender:'ALPHA',recipient:'BRAVO',message:'Hello from the training network.',attachment:'none'};
export function ScanLab(){
 const [state,store]=useState(initialScan);
 const [draft,setDraft]=useState<Draft>(initialDraft);
 const [recordId,selectRecord]=useState(0);
 const {run,busy,error}=useLabTask();
 const record=state.records.find(item=>item.id===recordId);
 const submit=()=>void run(async()=>{
  const next=await inspectMessage(state,draft,time());
  if(next.records.length>state.records.length)selectRecord(next.records.at(-1)!.id);
  store(next);
 });
 return <section className="exhibit-lab scan-lab" aria-labelledby="scan-lab">
  <header className="lab-header"><div><p className="eyebrow">Local communication exercise</p><h2 id="scan-lab" tabIndex={-1}>Trace a message</h2></div><Reset disabled={busy} reset={()=>{store(initialScan());setDraft(initialDraft);selectRecord(0);}}/></header>
  <div className="scan-layout">
   <div>
    <ExhibitViewport exhibition={{type:'scan',state,draft,record:recordId,select:selectRecord}} caption="Illustrative packet routes. The bright path follows the selected envelope through inspection to its recipient or to isolation. Ledger blocks represent local records."/>
    <ul className="trust-list" aria-label="Synthetic sender trust">{participants.map(person=><li key={person}><span>{person}</span><meter min={0} max={100} value={state.trust[person]} aria-label={person+' trust score'}/><strong>{state.trust[person]}</strong></li>)}</ul>
   </div>
   <form className="lab-panel compose-panel" onSubmit={event=>{event.preventDefault();submit();}}>
    <h3>Compose</h3>
    <div className="participants"><div><label htmlFor="scan-sender">Sender</label><select id="scan-sender" value={draft.sender} onChange={e=>setDraft({...draft,sender:e.target.value as Participant})}>{participants.map(p=><option key={p}>{p}</option>)}</select></div><div><label htmlFor="scan-recipient">Recipient</label><select id="scan-recipient" value={draft.recipient} onChange={e=>setDraft({...draft,recipient:e.target.value as Participant})}>{participants.map(p=><option key={p}>{p}</option>)}</select></div></div>
    <label>Harmless message<textarea maxLength={240} rows={3} value={draft.message} onChange={e=>setDraft({...draft,message:e.target.value})}/></label>
    <label>Synthetic attachment<select value={draft.attachment} onChange={e=>setDraft({...draft,attachment:e.target.value as Draft['attachment']})}><option value="none">None</option><option value="notes">Harmless note label</option><option value="marker">Synthetic block marker</option></select></label>
    <p className="lab-note">Policy blocks the harmless marker <code>{threatMarker}</code> or the matching attachment label. Scores start at 50 and change by +1 for acceptance or −10 for blocking, within 0–100.</p>
    <button disabled={busy} type="submit">Encrypt, inspect and record</button>
   </form>
  </div>
  <Status>{error||state.notice}</Status>
  <section className="scan-ledger"><h3>Simulated security records</h3>
   {state.records.length>0?<><label>Inspect record<select value={recordId} onChange={e=>selectRecord(Number(e.target.value))}>{state.records.map(entry=><option key={entry.id} value={entry.id}>Record {entry.id} · {entry.sender} → {entry.recipient} · {entry.status}</option>)}</select></label>
   {record&&<div className="record-grid"><div><Data rows={[[ 'Recorded at',record.at],['Status',record.status],['Attachment label',record.attachment],['Sender trust after inspection',record.score]]}/><ol>{record.steps.map(step=><li key={step}>{step}</li>)}</ol></div><div>
    <p className="digest"><strong>Envelope SHA-256</strong><code>{record.hash}</code></p><details><summary>Browser cryptography output</summary><p className="digest"><strong>AES-GCM IV</strong><code>{record.iv}</code></p><p className="digest"><strong>Authenticated ciphertext</strong><code>{record.ciphertext}</code></p><p>Local decryption verified: <strong>{record.plaintext}</strong></p></details>
   </div></div>}</>:<p>Submit a draft to create the first local record.</p>}
   <p className="lab-note">AES-GCM and SHA-256 run in your browser using Web Crypto. Inspection matches a fixed marker. Delivery and blockchain records are simulations.</p>
  </section>
 </section>;
}
