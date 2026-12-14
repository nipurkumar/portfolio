'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { initialEscrow, escrowTransition, jobValue, type EscrowAction } from '../../src/demos/escrow';
import { compareFeatures, featureSample, identities, recordAttendance, samples, sessions, type Attendance } from '../../src/demos/biometrics';
import { measurements, modelRequestEvents, rejectionPercent, replayMeasurement, totalRequests } from '../../src/demos/traffic';
import { custody, sampleFiles, segmentCount, segmentSample, sources, timeline } from '../../src/demos/forensic';
import { sha256 } from '../../src/demos/crypto';
import { ExhibitViewport } from './viewport';

function Reset({onClick}:{onClick:()=>void}){
 return <button className="lab-reset" type="button" onClick={onClick}><RotateCcw size={15}/> Reset demonstration</button>;
}
function Status({children}:{children:string}){
 return <p className="lab-status" role="status">{children}</p>;
}
function Digest({label,value}:{label:string;value:string}){
 return <div className="digest"><strong>{label}</strong><code>{value}</code></div>;
}

const escrowRooms=['Client tower','Contract vault','Freelancer tower','Distributed storage'] as const;
const escrowMap=[
 'The client opens a job, selects an applicant and locks the fictional job amount.',
 'The vault tracks the locked balance and settles only after approval.',
 'The selected freelancer submits work and is credited when escrow settles.',
 'The submission is represented by a content fingerprint. The browser does not upload these bytes.',
];
const initialJob='Audit the training ledger';
const initialWork='WorkSync example deliverable v1';
export function WorkSyncLab(){
 const [state,setState]=useState(initialEscrow);
 const [job,setJob]=useState(initialJob);
 const [work,setWork]=useState(initialWork);
 const [room,setRoom]=useState(1);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('Create a job to begin. The synthetic job value is 40 credits.');
 function apply(action:EscrowAction){
  const result=escrowTransition(state,action);
  setState(result.state);
  setMessage(result.message);
 }
 function reset(){
  setState(initialEscrow);setJob(initialJob);setWork(initialWork);setRoom(1);
  setMessage('Create a job to begin. The synthetic job value is 40 credits.');
 }
 async function submit(){
  if(state.stage!=='Funded'&&state.stage!=='Rejected'){setMessage('Fund escrow before submitting work.');return;}
  if(!work.trim()){setMessage('Enter synthetic work content.');return;}
  setBusy(true);
  try{apply({type:'submit',hash:await sha256(work)});}
  catch{setMessage('SHA-256 is unavailable in this browser context.');}
  finally{setBusy(false);}
 }
 const balance=[state.client,state.escrow,state.freelancer];
 return <section className="exhibit-lab work-lab" id="worksync-lab" tabIndex={-1} aria-labelledby="worksync-title" aria-busy={busy}>
  <header className="lab-header"><div><p className="eyebrow">Interactive escrow</p><h2 id="worksync-title">Follow the funds</h2></div>
   <fieldset disabled={busy}><Reset onClick={reset}/></fieldset>
  </header>
  <ExhibitViewport exhibition={{type:'escrow',state,room,select:setRoom}} caption="Original architecture illustration. Select a station in the scene or from the station directory."/>
  <div className="station-strip" aria-label="WorkSync stations">{escrowRooms.map((label,index)=><button key={label} aria-pressed={room===index} onClick={()=>setRoom(index)}>{label}</button>)}</div>
  <p className="lab-note">{escrowMap[room]}</p>
  <div className="balance-tape" aria-label="Simulated balances">{['Client','Locked in escrow','Freelancer'].map((label,index)=><div key={label}><span>{label}</span><strong>{balance[index]}</strong><small>simulated credits</small></div>)}<div><span>Workflow stage</span><strong className="stage-word">{state.stage}</strong><small>{jobValue} credits per job</small></div></div>
  <Status>{message}</Status>
  <div className="work-order">
   <fieldset className="lab-panel" disabled={busy}>
    <legend>Client and freelancer</legend>
    <label>Job title<input value={job} onChange={event=>setJob(event.target.value)} maxLength={90}/></label>
    <div className="lab-actions"><button onClick={()=>apply({type:'create',title:job})}>Create job</button><button onClick={()=>apply({type:'apply'})}>Submit application</button><button onClick={()=>apply({type:'select'})}>Select freelancer</button><button onClick={()=>apply({type:'fund'})}>Fund escrow</button></div>
    <p>{state.job||'No job yet'}{state.applicant&&' · '+state.applicant}</p>
   </fieldset>
   <fieldset className="lab-panel" disabled={busy}>
    <legend>Deliver and settle</legend>
    <label>Synthetic work<textarea value={work} onChange={event=>setWork(event.target.value)} maxLength={1000} rows={2}/></label>
    <div className="lab-actions"><button onClick={submit}>Submit work and hash</button><button onClick={()=>apply({type:'reject'})}>Reject work</button><button onClick={()=>apply({type:'approve'})}>Approve work</button><button onClick={()=>apply({type:'release'})}>Release payment</button></div>
    {state.hash&&<Digest label="Work SHA-256" value={state.hash}/>}
   </fieldset>
  </div>
  <div className="lab-history"><h3>Simulated transaction history</h3>{state.history.length?<div className="table-scroll" tabIndex={0} role="region" aria-label="Simulated transaction history"><table><thead><tr><th scope="col">Entry</th><th scope="col">Action</th><th scope="col">Stage</th><th scope="col">Client</th><th scope="col">Escrow</th><th scope="col">Freelancer</th></tr></thead><tbody>{state.history.map(entry=><tr key={entry.sequence}><td>{entry.sequence}</td><td>{entry.action}</td><td>{entry.stage}</td><td>{entry.client}</td><td>{entry.escrow}</td><td>{entry.freelancer}</td></tr>)}</tbody></table></div>:<p>No transactions recorded.</p>}</div>
 </section>;
}

const regions=['Full scan','Brow and eyes','Nose bridge','Mouth and jaw'] as const;
export function FrasLab(){
 const [identity,setIdentity]=useState(0);
 const [sample,setSample]=useState(0);
 const [threshold,setThreshold]=useState(.75);
 const [vector,setVector]=useState<number[]|null>(null);
 const [region,setRegion]=useState(0);
 const [session,setSession]=useState<(typeof sessions)[number]>(sessions[0]);
 const [open,setOpen]=useState(true);
 const [records,setRecords]=useState<Attendance[]>([]);
 const [message,setMessage]=useState('Generate a synthetic vector to compare enrolled references.');
 const match=vector?compareFeatures(vector,threshold):null;
 const attendanceConfirmed=records.some(record=>record.identity===match?.best.name&&record.session===session)&&match?.outcome==='Accepted';
 function reset(){
  setIdentity(0);setSample(0);setThreshold(.75);setVector(null);setRegion(0);setSession(sessions[0]);setOpen(true);setRecords([]);
  setMessage('Generate a synthetic vector to compare enrolled references.');
 }
 return <section className="exhibit-lab fras-lab" id="fras-lab" tabIndex={-1} aria-labelledby="fras-title">
  <header className="lab-header"><div><p className="eyebrow">Synthetic biometric lab</p><h2 id="fras-title">From landmarks to a match</h2></div><Reset onClick={reset}/></header>
  <p className="field-context">This educational simulation compares synthetic feature vectors. The facial mesh is procedural and no camera is accessed. It performs no real facial recognition or biometric collection.</p>
  <div className="fras-bench">
   <div>
    <ExhibitViewport exhibition={{type:'biometric',region,select:setRegion,vector,outcome:attendanceConfirmed?'Recorded':match?.outcome??'Idle'}} caption="Procedural face with brows, eyes, nose, lips and jaw landmarks. Move the pointer to examine the mesh."/>
    <div className="station-strip" aria-label="Face regions">{regions.map((label,index)=><button key={label} aria-pressed={index===region} onClick={()=>setRegion(index)}>{label}</button>)}</div>
    {vector&&<div className="feature-vector"><h3>Synthetic embedding · {vector.length} components</h3><ol>{vector.map((value,index)=><li key={index}><meter min={-1.5} max={1.5} value={value} aria-label={`Feature ${index+1}`}/><span>{value.toFixed(3)}</span></li>)}</ol></div>}
   </div>
   <div className="lab-panel">
    <h3>Compare synthetic features</h3>
    <label>Synthetic identity<select value={identity} onChange={event=>{setIdentity(Number(event.target.value));setVector(null);setMessage('Generate a vector for the selected identity.');}}>{identities.map((item,index)=><option key={item.name} value={index}>{item.name}</option>)}</select></label>
    <label>Sample profile<select value={sample} onChange={event=>{setSample(Number(event.target.value));setVector(null);setMessage('Generate a vector for the selected sample profile.');}}>{samples.map((item,index)=><option key={item} value={index}>{item}</option>)}</select></label>
    <button onClick={()=>{setVector(featureSample(identity,sample));setMessage('Synthetic sample compared with all three references.');}}>Generate and compare</button>
    <label>Similarity threshold <output>{threshold.toFixed(2)}</output><input type="range" aria-label="Similarity threshold" min=".50" max="1" step=".01" value={threshold} onChange={event=>setThreshold(Number(event.target.value))}/></label>
    <p className="lab-note">Cosine similarity compares vector direction. The two highest scores must differ by at least 0.055 for an unambiguous match above the threshold.</p>
    {match&&<div className="match-output" aria-live="polite"><strong>{match.outcome}</strong><dl className="lab-data">{match.ranking.map(row=><div key={row.name}><dt>{row.name}</dt><dd>{row.score.toFixed(4)}</dd></div>)}</dl></div>}
   </div>
  </div>
  <div className="attendance-line">
   <div><h3>Attendance session</h3><label>Session<select aria-label="Attendance session" value={session} onChange={event=>setSession(sessions[event.target.selectedIndex])}>{sessions.map(name=><option key={name}>{name}</option>)}</select></label></div>
   <label><input type="checkbox" checked={open} onChange={event=>setOpen(event.target.checked)}/> Session open</label>
   <button onClick={()=>{const result=recordAttendance(records,match,session,open);setRecords(result.records);setMessage(result.message);}}>Record attendance</button>
  </div>
  <Status>{message}</Status>
  <ul className="attendance-records" aria-label="Synthetic attendance records">{records.map(record=><li key={record.identity+record.session}>{record.identity} · {record.session} · Present</li>)}</ul>
 </section>;
}

const cloudStations=['Sources','Nginx proxy and limiter','Application container','Monitoring'] as const;
const cloudDetails=[
 'Synthetic request identities enter on a single lab host. The multi-source experiment used three Linux namespaces.',
 'In the documented local limiting experiment, Nginx allowed five requests per second per client with a burst allowance of ten and returned HTTP 429 for excess requests.',
 'Accepted requests reached the local Flask application served by Gunicorn in Docker.',
 'Local results are reported as counts. The separate AWS deployment used CloudWatch for infrastructure monitoring.',
];
const awsStations=['Browser client','EC2 security group and Nginx','EC2 application','CloudWatch'] as const;
const awsDetails=[
 'The browser was used to verify normal deployment availability.',
 'The security group restricted SSH and HTTP to the configured client network. Nginx was checked for normal operation.',
 'The deployment ran on a small demonstration EC2 instance and served a simple landing page.',
 'CPU, network traffic and status-check metrics provided operational visibility. The dashboard neither measured nor established an attack.',
];
export function CloudLab(){
 const [experiment,setExperiment]=useState(0);
 const [station,setStation]=useState(1);
 const [mode,setMode]=useState<'local'|'aws'>('local');
 const [run,setRun]=useState(0);
 const [model,setModel]=useState(false);
 const [sourcesCount,setSourcesCount]=useState(3);
 const [limit,setLimit]=useState(4);
 const [message,setMessage]=useState('Select a documented experiment or explore the illustrative model.');
 const selected=measurements[experiment];
 const modeledEvents=modelRequestEvents(sourcesCount,limit);
 const accepted=modeledEvents.filter(event=>event.accepted).length;
 const rejected=modeledEvents.length-accepted;
 function reset(){
  setExperiment(0);setStation(1);setMode('local');setRun(0);setModel(false);setSourcesCount(3);setLimit(4);
  setMessage('Select a documented experiment or explore the illustrative model.');
 }
 return <section className="exhibit-lab cloud-lab" id="cloud-lab" tabIndex={-1} aria-labelledby="cloud-title">
  <header className="lab-header"><div><p className="eyebrow">Controlled research</p><h2 id="cloud-title">Where requests go</h2></div><Reset onClick={reset}/></header>
  <nav className="lab-jumps" aria-label="Cloud demonstration sections">
   <a href="#cloud-results">Measured results</a><a href="#cloud-model">Illustrative model</a>
  </nav>
  <div className="cloud-mode station-strip" aria-label="Research environment">
   <button aria-pressed={mode==='local'} onClick={()=>{setMode('local');setMessage('Local experiment architecture selected.');}}>Controlled local laboratory</button>
   <button aria-pressed={mode==='aws'} onClick={()=>{setMode('aws');setMessage('Separate AWS deployment selected. No local load replay is shown here.');}}>Separate AWS deployment</button>
  </div>
  <div className="cloud-bench">
   <ExhibitViewport exhibition={{type:'cloud',mode,station,select:setStation,run,sourceCount:model?sourcesCount:selected.sources,events:model?modeledEvents:replayMeasurement(experiment)}} caption={mode==='aws'?'AWS EC2 deployment and CloudWatch monitoring only. Local test results apply solely to the controlled lab.':'Original local architecture illustration. Teal flows continue to the application. Amber flows end at the limiter.'}/>
   <div className="lab-panel">
    <h3>{mode==='aws'?'AWS deployment':'Local infrastructure'}</h3>
    <div className="station-strip vertical" aria-label="Infrastructure stations">{(mode==='aws'?awsStations:cloudStations).map((name,index)=><button key={name} aria-pressed={index===station} onClick={()=>setStation(index)}>{name}</button>)}</div>
    <p className="lab-note">{(mode==='aws'?awsDetails:cloudDetails)[station]}</p>
   </div>
  </div>
  <div className="lab-panel cloud-results" id="cloud-results" tabIndex={-1}>
   <h3>Documented local measurements</h3><p><strong>{totalRequests.toLocaleString('en-US')}</strong> requests across four controlled local experiments.</p>
   <label>Documented experiment<select value={experiment} onChange={event=>{const index=event.target.selectedIndex;setExperiment(index);setMode('local');setModel(false);setRun(0);setMessage(measurements[index].note);}}>{measurements.map((row,index)=><option key={row.name} value={index}>{row.name}</option>)}</select></label>
   <button onClick={()=>{setModel(false);setMode('local');setRun(run+1);setMessage(`Representative replay of ${selected.name}: ${selected.accepted} successful and ${selected.rejected} rejected in the documented run.`);}}>Replay documented flows</button>
   <dl className="experiment-highlight"><div><dt>Successful</dt><dd>{selected.accepted}</dd></div><div><dt>Rejected</dt><dd>{selected.rejected}</dd></div><div><dt>Rejection</dt><dd>{rejectionPercent(selected.accepted,selected.rejected).toFixed(2)}%</dd></div></dl>
   <div className="table-scroll" tabIndex={0} role="region" aria-label="Documented local measurement comparison"><table><thead><tr><th scope="col">Experiment</th><th scope="col">Requests</th><th scope="col">Successful</th><th scope="col">Rejected</th><th scope="col">Rejection</th></tr></thead><tbody>{measurements.map((row,index)=><tr data-current={index===experiment} key={row.name}><th scope="row">{row.name}</th><td>{row.accepted+row.rejected}</td><td>{row.accepted}</td><td>{row.rejected}</td><td>{rejectionPercent(row.accepted,row.rejected).toFixed(2)}%</td></tr>)}</tbody></table></div>
  </div>
  <div className="cloud-model" id="cloud-model" tabIndex={-1}>
   <div><h3>Illustrative fixed-window model</h3><p>Each synthetic source submits six events in each of four windows. The allowance resets per source and window. Model outputs are calculated locally and send no network traffic.</p></div>
   <label>Source identities <output>{sourcesCount}</output><input type="range" aria-label="Source identities" min="1" max="3" step="1" value={sourcesCount} onChange={event=>setSourcesCount(Number(event.target.value))}/></label>
   <label>Events allowed per source <output>{limit}</output><input type="range" aria-label="Events allowed per source" min="1" max="6" step="1" value={limit} onChange={event=>setLimit(Number(event.target.value))}/></label>
   <p className="model-counts" aria-live="polite">{modeledEvents.length} synthetic events · {accepted} accepted · {rejected} rejected ({rejectionPercent(accepted,rejected).toFixed(2)}%)</p>
   <button onClick={()=>{setModel(true);setMode('local');setRun(run+1);setMessage('Replaying locally generated teaching-model events.');}}>Replay model flows</button>
  </div>
  <Status>{message}</Status>
 </section>;
}

const forensicModes=['Acquisition','Segment archive','Filesystem'] as const;
const folders=['Documents','Finance','Unallocated'] as const;
const categories=['All events','Custody','Integrity','Examination'] as const;
interface HashVerification {expected:string;observed:string}
export function ForensicLab(){
 const [source,setSource]=useState(0);
 const [mode,setMode]=useState(0);
 const [segment,setSegment]=useState(0);
 const [file,setFile]=useState(0);
 const [altered,setAltered]=useState(false);
 const [filter,setFilter]=useState<(typeof categories)[number]>(categories[0]);
 const [verification,setVerification]=useState<HashVerification|null>(null);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('Select a segment and verify its synthetic sample bytes.');
 const selected=sources[source];
 const inspected=sampleFiles[file];
 const events=timeline.filter(item=>filter==='All events'||filter===item.phase);
 function reset(){
  setSource(0);setMode(0);setSegment(0);setFile(0);setAltered(false);setFilter(categories[0]);setVerification(null);
  setMessage('Select a segment and verify its synthetic sample bytes.');
 }
 function chooseSegment(index:number){
  if(busy)return;
  setSegment(index);setMode(1);setVerification(null);setMessage(`Training segment ${index+1} selected.`);
 }
 function chooseFile(index:number){
  setFile(index);setMode(2);
 }
 async function verify(){
  setBusy(true);setMode(1);
  const sample=segmentSample(source,segment,altered);
  try{
   const [expected,observed]=await Promise.all([sha256(sample.expected),sha256(sample.observed)]);
   setVerification({expected,observed});
   setMessage(expected===observed?'Training sample hash matched.':'Training sample hash mismatch. The modified bytes failed verification.');
  }catch{setMessage('SHA-256 is unavailable in this browser context.');}
  finally{setBusy(false);}
 }
 return <section className="exhibit-lab forensic-lab" id="forensic-lab" tabIndex={-1} aria-labelledby="forensic-title">
  <header className="lab-header"><div><p className="eyebrow">INS-2026-001 · Academic simulation</p><h2 id="forensic-title">Examine the acquisition</h2></div><fieldset disabled={busy}><Reset onClick={reset}/></fieldset></header>
  <nav className="lab-jumps" aria-label="Forensic demonstration sections">
   <a href="#forensic-acquisition">Verify a segment</a><a href="#forensic-files">Inspect files</a><a href="#forensic-records">Review the timeline</a>
  </nav>
  <div className="forensic-stage">
   <div className="station-strip" aria-label="Examination workstations">{forensicModes.map((label,index)=><button key={label} aria-pressed={index===mode} onClick={()=>setMode(index)}>{label}</button>)}</div>
   <ExhibitViewport exhibition={{type:'forensic',source,mode,segment,file,match:verification?verification.expected===verification.observed:null,selectSegment:chooseSegment,selectFile:chooseFile,selectMode:setMode}} caption="Original reconstruction. The 18 displayed segments are representative. Digest checks use small synthetic strings and have no access to the original image."/>
  </div>
  <div className="forensic-workbench">
   <fieldset className="lab-panel" id="forensic-acquisition" tabIndex={-1} disabled={busy}>
    <legend>Acquisition and integrity</legend>
    <label>Synthetic evidence source<select value={source} onChange={event=>{setSource(event.target.selectedIndex);setMode(0);setSegment(0);setVerification(null);setMessage('Synthetic acquisition source selected.');}}>{sources.map((item,index)=><option key={item.id} value={index}>{item.label}</option>)}</select></label>
    <dl className="lab-data"><div><dt>Training identifier</dt><dd>{selected.id}</dd></div><div><dt>Source capacity</dt><dd>{selected.capacity}</dd></div><div><dt>Format</dt><dd>E01 · {selected.format}</dd></div></dl>
    <div className="segment-strip" aria-label="Training acquisition segments">{Array.from({length:segmentCount},(_,index)=><button key={index} aria-pressed={index===segment} aria-label={`Segment ${String(index+1).padStart(2,'0')}`} onClick={()=>chooseSegment(index)}>{String(index+1).padStart(2,'0')}</button>)}</div>
    <label className="check-line"><input type="checkbox" checked={altered} onChange={event=>{setAltered(event.target.checked);setVerification(null);}}/> Modify sample before verifying</label>
    <button onClick={verify}>Verify sample SHA-256</button>
    <Status>{message}</Status>
    {verification&&<div className="hash-compare" data-match={verification.expected===verification.observed}><Digest label="Expected synthetic hash" value={verification.expected}/><Digest label="Observed synthetic hash" value={verification.observed}/></div>}
   </fieldset>
   <div className="lab-panel" id="forensic-files" tabIndex={-1}>
    <h3>Representative FAT32 tree</h3>
    <ul className="file-tree">{folders.map(folder=><li key={folder}><strong>{folder}</strong><ul>{sampleFiles.map((item,index)=>item.folder===folder&&<li key={item.name}><button aria-pressed={file===index} onClick={()=>chooseFile(index)}>{item.name}</button></li>)}</ul></li>)}</ul>
    <dl className="lab-data"><div><dt>Selected entry</dt><dd>{inspected.name}</dd></div><div><dt>Entry status</dt><dd>{inspected.status}</dd></div><div><dt>Modified (training time)</dt><dd>{inspected.modified}</dd></div><div><dt>Sample size</dt><dd>{inspected.body?`${new TextEncoder().encode(inspected.body).length} bytes`:'Unavailable'}</dd></div></dl>
    {inspected.body&&<pre>{inspected.body}</pre>}
   </div>
  </div>
  <div className="forensic-records" id="forensic-records" tabIndex={-1}>
   <div><h3>Investigation timeline</h3><label>Timeline filter<select value={filter} onChange={event=>setFilter(categories[event.target.selectedIndex])}>{categories.map(category=><option key={category}>{category}</option>)}</select></label>
    <ol className="case-timeline">{events.map(item=><li key={item.event}><span>{item.when} · {item.phase}</span><p>{item.event}</p></li>)}</ol>
   </div>
   <div><h3>Chain of custody</h3><ol className="case-timeline">{custody.map(([label,description])=><li key={label}><span>{label}</span><p>{description}</p></li>)}</ol></div>
  </div>
 </section>;
}
