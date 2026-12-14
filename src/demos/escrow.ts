export const stages=['Draft','Job open','Applied','Selected','Funded','Submitted','Rejected','Approved','Settled'] as const;
export type Stage=typeof stages[number];
type Operation='create'|'apply'|'select'|'fund'|'submit'|'reject'|'approve'|'release';
interface Entry { sequence:number; action:string; stage:Stage; client:number; escrow:number; freelancer:number }
export interface EscrowState {
 stage:Stage; job:string; applicant:string; hash:string; history:Entry[];
 client:number; escrow:number; freelancer:number;
}
export type EscrowAction={type:Exclude<Operation,'create'|'submit'>}|{type:'create';title:string}|{type:'submit';hash:string};
export const initialEscrow:EscrowState={stage:'Draft',job:'',applicant:'',hash:'',client:100,escrow:0,freelancer:0,history:[]};
export const jobValue=40;
const transitions:Record<Operation,{from:Stage[];to:Stage;label:string}>={
 create:{from:['Draft'],to:'Job open',label:'Job created'},
 apply:{from:['Job open'],to:'Applied',label:'Application submitted'},
 select:{from:['Applied'],to:'Selected',label:'Freelancer selected'},
 fund:{from:['Selected'],to:'Funded',label:'Client funded escrow'},
 submit:{from:['Funded','Rejected'],to:'Submitted',label:'Work fingerprint recorded'},
 reject:{from:['Submitted'],to:'Rejected',label:'Client requested revision'},
 approve:{from:['Submitted'],to:'Approved',label:'Client approved work'},
 release:{from:['Approved'],to:'Settled',label:'Escrow paid freelancer'},
};
export function escrowTransition(state:EscrowState,action:EscrowAction){
 const transition=transitions[action.type];
 if(!transition.from.includes(state.stage)){
  return {state,message:`Requires ${transition.from.join(' or ')}. Current stage is ${state.stage}.`};
 }
 const updated={...state,stage:transition.to};
 switch(action.type){
  case 'create':
   if(!action.title.trim())return {state,message:'Enter a job title.'};
   updated.job=action.title.trim();
   break;
  case 'apply':
   updated.applicant='Rhea (synthetic freelancer)';
   break;
  case 'submit':
   if(!/^[a-f0-9]{64}$/.test(action.hash))return {state,message:'A valid SHA-256 digest is required.'};
   if(state.stage==='Rejected'&&action.hash===state.hash)return {state,message:'Change the synthetic work before submitting a revision.'};
   updated.hash=action.hash;
   break;
  case 'fund':
   if(state.client<jobValue||state.escrow!==0)return {state,message:'Escrow cannot be funded with the current balances.'};
   updated.client-=jobValue;
   updated.escrow=jobValue;
   break;
  case 'release':
   if(state.escrow!==jobValue||!state.hash)return {state,message:'A funded escrow and approved work are required.'};
   updated.freelancer+=state.escrow;
   updated.escrow=0;
   break;
 }
 const {stage,client,escrow,freelancer}=updated;
 const entry={sequence:state.history.length+1,action:transition.label,stage,client,escrow,freelancer};
 return {state:{...updated,history:[...state.history,entry]},message:transition.label+'.'};
}
