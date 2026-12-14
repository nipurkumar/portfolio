import {sha256} from './crypto.ts';

export const evidenceItems=[
 {id:'E-101',name:'Access log excerpt',source:'Synthetic training workstation',format:'Text',contents:'2026-11-14T09:30:00Z LAB-07 demo login record\n'},
 {id:'E-102',name:'Collection manifest',source:'Fictional acquisition handoff',format:'JSON text',contents:'{"case":"TRAINING-01","source":"simulated USB","items":1}\n'}
] as const;
type Item=typeof evidenceItems[number];
type Version={id:number;parent:number|null;contents:string;digest:string;at:string};
type Entry={action:string;actor:string;at:string};
export type Custodian='Collection analyst'|'Review examiner';
export type EvidenceState={item:Item;digest:string;versions:Version[];active:number;custodian:Custodian;history:Entry[];copy:string|null;comparison:{expected:string;observed:string}|null;notice:string};
export type EvidenceAction=
 | {type:'digest'|'register'|'version'|'compare'|'modify';at:string}
 | {type:'transfer';at:string;actor:Custodian;recipient:Custodian}
 | {type:'select';item:Item}
 | {type:'versionSelect';id:number}
 | {type:'reset'};
export function initialEvidence(item:Item=evidenceItems[0]):EvidenceState {return {item,digest:'',versions:[],active:1,custodian:'Collection analyst',history:[],copy:null,comparison:null,notice:'Select a synthetic item and calculate its SHA-256 digest.'};}
export async function evidenceTransition(state:EvidenceState,action:EvidenceAction):Promise<EvidenceState> {
 const invalid=(notice:string)=>({...state,notice});
 if(action.type==='reset')return initialEvidence();
 if(action.type==='select')return state.versions.length?invalid('Reset before selecting a new registered item.'):initialEvidence(action.item);
 if(action.type==='versionSelect')return state.versions.some(version=>version.id===action.id)?{...state,active:action.id,copy:null,comparison:null,notice:'Selected version '+action.id+'.'}:invalid('That version is unavailable.');
 const record=(patch:Partial<EvidenceState>,notice:string)=>({...state,...patch,notice,history:[...state.history,{action:notice,actor:state.custodian,at:action.at}]});
 if(action.type==='digest')return {...state,digest:await sha256(state.item.contents),notice:'Calculated the original SHA-256 digest.'};
 if(action.type==='register'){
  if(!state.digest||state.versions.length)return invalid('Calculate a digest before registering an unregistered item.');
  return record({versions:[{id:1,parent:null,contents:state.item.contents,digest:state.digest,at:action.at}]},'Registered immutable version 1.');
 }
 const version=state.versions.find(version=>version.id===state.active);
 if(!version)return invalid('Register the evidence first.');
 if(action.type==='transfer'){
  if(action.actor!==state.custodian||action.actor===action.recipient)return invalid('Only the current custodian can transfer to the other authorized custodian.');
  return record({custodian:action.recipient},'Transferred custody to '+action.recipient+'.');
 }
 if(action.type==='version'){
  if(state.versions.length>=8)return invalid('This local demonstration supports up to eight versions.');
  const contents=version.contents+'[Illustrative examination note]\n';
  const id=state.versions.length+1;
  return record({versions:[...state.versions,{id,parent:version.id,contents,digest:await sha256(contents),at:action.at}],active:id,copy:null,comparison:null},'Registered version '+id+' derived from version '+version.id+'.');
 }
 if(action.type==='modify')return {...state,copy:version.contents+'[Separate copy edited]\n',comparison:null,notice:'Edited a separate copy. The registered version was preserved.'};
 const observed=await sha256(state.copy??version.contents);
 const expected=version.digest;
 return record({comparison:{expected,observed}},expected===observed?'Integrity verified. The two SHA-256 hashes match.':'Integrity mismatch. The edited copy differs from the registered version.');
}
