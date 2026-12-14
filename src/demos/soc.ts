export const telemetry = [
 {id:'login',label:'After-hours authentication failures',kind:'login',host:'LAB-07',account:'demo-analyst',region:0,failures:6},
 {id:'process',label:'Unusual process inventory event',kind:'process',host:'LAB-07',account:'demo-analyst',region:1,failures:0},
 {id:'routine',label:'Routine workstation sign-in',kind:'login',host:'LAB-12',account:'demo-reader',region:2,failures:1}
] as const;
export const detectionRule='Authentication events with at least 5 failures generate a review alert.';
type Event = typeof telemetry[number];
type Alert={event:Event;status:'new'|'triaged'|'escalated'};
type Incident={origin:Event; evidence:{id:string;source:string;description:string}|null; response:'none'|'pending'|'approved'|'rejected'};
export type SocState={events:Event[];evaluated:Event['id'][];alerts:Alert[];incident:Incident|null;timeline:string[];notice:string};
export type SocAction=
 | {type:'ingest'|'evaluate'|'triage'|'escalate'|'incident';id:Event['id']}
 | {type:'evidence'|'request'|'reset'}
 | {type:'decide';role:'analyst'|'supervisor';approved:boolean};

export function initialSoc():SocState {return {events:[],evaluated:[],alerts:[],incident:null,timeline:[],notice:'Select a synthetic event to begin.'};}
export const relatedEvents=(state:SocState)=>state.events.filter(event=>event.host===state.incident?.origin.host);

export function socTransition(state:SocState,action:SocAction):SocState {
 const invalid=(notice:string)=>({...state,notice});
 const update=(patch:Partial<SocState>,notice:string)=>({...state,...patch,notice,timeline:[...state.timeline,notice]});
 if(action.type==='reset')return initialSoc();
 if(action.type==='ingest'){
  if(state.events.some(event=>event.id===action.id))return invalid('This event is already in the queue.');
  const event=telemetry.find(event=>event.id===action.id)!;
  return update({events:[...state.events,event]},'Ingested '+event.label+'.');
 }
 if(action.type==='evaluate'){
  const event=state.events.find(event=>event.id===action.id);
  if(!event||state.evaluated.includes(action.id))return invalid('Choose an ingested event that has not been evaluated.');
  const matched=event.kind==='login'&&event.failures>=5;
  return update({evaluated:[...state.evaluated,event.id],alerts:matched?[...state.alerts,{event,status:'new'}]:state.alerts},matched?'Rule matched. A review alert was created.':'Rule did not match. No alert was created.');
 }
 if(action.type==='triage'||action.type==='escalate'||action.type==='incident'){
  const alert=state.alerts.find(alert=>alert.event.id===action.id);
  if(!alert)return invalid('Evaluate a matching event to create an alert first.');
  if(action.type==='triage'&&alert.status==='new')return update({alerts:state.alerts.map(item=>item===alert?{...item,status:'triaged'}:item)},'Analyst triaged the alert.');
  if(action.type==='escalate'&&alert.status==='triaged')return update({alerts:state.alerts.map(item=>item===alert?{...item,status:'escalated'}:item)},'Analyst escalated the alert.');
  if(action.type==='incident'&&alert.status==='escalated'&&!state.incident)return update({incident:{origin:alert.event,evidence:null,response:'none'}},'Opened incident INC-001 and linked its host and account.');
  return invalid('This action is unavailable in the alert’s current state.');
 }
 const incident=state.incident;
 if(!incident)return invalid('Open an incident first.');
 if(action.type==='evidence'&&!incident.evidence)return update({incident:{...incident,evidence:{id:'EV-SOC-01',source:incident.origin.id,description:'Synthetic authentication log excerpt'}}},'Attached synthetic evidence EV-SOC-01.');
 if(action.type==='request'&&incident.evidence&&incident.response==='none')return update({incident:{...incident,response:'pending'}},'Analyst requested simulated host isolation. Supervisor review is pending.');
 if(action.type==='decide'){
  if(incident.response!=='pending')return invalid('There is no pending request.');
  if(action.role!=='supervisor')return invalid('An independent supervisor must decide this request.');
  const response=action.approved?'approved':'rejected';
  return update({incident:{...incident,response}},'Supervisor '+response+' the simulated request. No action was executed.');
 }
 return invalid('This incident action is unavailable in the current state.');
}
