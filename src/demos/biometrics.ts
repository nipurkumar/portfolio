export const identities=[
 {name:'Ari',vector:[.8,.25,.36,.12,.24,.17,.13,.37]},
 {name:'Bell',vector:[.21,.84,.24,.36,.06,.28,.41,.13]},
 {name:'Cato',vector:[.11,.13,.79,.27,.42,.19,.33,.23]},
] as const;
export const samples=['Close sample','Between two identities','Unrelated sample'] as const;
export function featureSample(identity:number,variant:number):number[]{
 const reference=identities[identity].vector;
 if(variant===2)return reference.map(value=>-value);
 if(variant===1){
  const neighbor=identities[(identity+1)%identities.length].vector;
  const normalize=(vector:readonly number[])=>Math.hypot(...vector);
  return reference.map((value,index)=>value/normalize(reference)+neighbor[index]/normalize(neighbor));
 }
 return reference.map((value,index)=>value+[.026,-.045,.016,.038,-.01,.033,-.023,-.016][index]);
}
export function cosine(vector:readonly number[],reference:readonly number[]){
 const norm=Math.hypot(...vector)*Math.hypot(...reference);
 if(vector.length!==reference.length||!Number.isFinite(norm)||norm===0)throw new RangeError('Expected equal-length, finite, nonzero vectors.');
 return Math.max(-1,Math.min(1,vector.reduce((sum,value,index)=>sum+value*reference[index],0)/norm));
}
export function compareFeatures(vector:readonly number[],threshold:number){
 const ranking=identities.map(({name,vector:reference},index)=>({name,index,score:cosine(vector,reference)})).sort((a,b)=>b.score-a.score);
 const [best,second]=ranking;
 const outcome=best.score<threshold?'Rejected':best.score-second.score<.055?'Ambiguous':'Accepted';
 return {ranking,best,outcome} as const;
}
export type Match=ReturnType<typeof compareFeatures>;
export const sessions=['Morning lab','Afternoon lab'] as const;
export interface Attendance {identity:string;session:typeof sessions[number]}
export function recordAttendance(records:Attendance[],match:Match|null,session:typeof sessions[number],open:boolean){
 if(!open)return {records,message:'Attendance session is closed.'};
 if(match?.outcome!=='Accepted')return {records,message:'Attendance requires an accepted match.'};
 const identity=match.best.name;
 if(records.some(entry=>entry.identity===identity&&entry.session===session))return {records,message:'Duplicate rejected. Attendance is already recorded for this session.'};
 return {records:[...records,{identity,session}],message:`Attendance recorded for ${identity} in ${session}.`};
}
