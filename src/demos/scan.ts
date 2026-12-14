import {encryptRoundTrip,sha256} from './crypto.ts';

export const participants=['ALPHA','BRAVO','CHARLIE'] as const;
export type Participant=typeof participants[number];
export const threatMarker='DEMO_BLOCK';
export type Draft={sender:Participant;recipient:Participant;message:string;attachment:'none'|'notes'|'marker'};
export type ScanRecord={id:number;sender:Participant;recipient:Participant;status:'blocked'|'delivered';hash:string;ciphertext:string;iv:string;plaintext:string;attachment:Draft['attachment'];score:number;at:string;steps:string[]};
export type ScanState={trust:Record<Participant,number>;records:ScanRecord[];notice:string};
export function initialScan():ScanState{return {trust:{ALPHA:50,BRAVO:50,CHARLIE:50},records:[],notice:'Compose harmless sample content for local inspection.'};}
export async function inspectMessage(state:ScanState,draft:Draft,at:string):Promise<ScanState>{
 const message=draft.message.trim();
 if(draft.sender===draft.recipient||message.length<1||message.length>240)return {...state,notice:'Choose different participants and enter 1–240 characters.'};
 if(state.records.length>=20)return {...state,notice:'Reset the demonstration before submitting more records.'};
 const envelope=JSON.stringify({sender:draft.sender,recipient:draft.recipient,message,attachment:draft.attachment});
 const [encrypted,hash]=await Promise.all([encryptRoundTrip(message),sha256(envelope)]);
 const blocked=draft.attachment==='marker'||message.toUpperCase().includes(threatMarker);
 const id=state.records.length+1;
 const score=Math.max(0,Math.min(100,state.trust[draft.sender]+(blocked?-10:1)));
 const status=blocked?'blocked':'delivered';
 const steps=['Composed local envelope','Calculated SHA-256','Verified AES-GCM round trip locally',blocked?'Marker matched and delivery was blocked':'No marker matched and simulated delivery was accepted','Recorded simulated policy result and updated sender trust'];
 const record:ScanRecord={id,sender:draft.sender,recipient:draft.recipient,hash,...encrypted,attachment:draft.attachment,status,score,at,steps};
 return {trust:{...state.trust,[draft.sender]:score},records:[...state.records,record],notice:blocked?'Synthetic marker blocked and recorded.':'Message accepted in the local simulation.'};
}
