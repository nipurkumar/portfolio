export const measurements=[
 {name:'Baseline',accepted:190,rejected:0,sources:1,note:'Five simulated users.'},
 {name:'Increased load',accepted:742,rejected:0,sources:1,note:'Twenty simulated users.'},
 {name:'Rate limiting',accepted:300,rejected:432,sources:1,note:'Excess requests returned HTTP 429.'},
 {name:'Controlled multi-source',accepted:48,rejected:12,sources:3,note:'Three namespace identities shared one host.'},
] as const;
export const totalRequests=measurements.reduce((sum,row)=>sum+row.accepted+row.rejected,0);
export function rejectionPercent(accepted:number,rejected:number){
 return accepted+rejected===0?0:rejected/(accepted+rejected)*100;
}
interface RequestEvent {source:number;tick:number;accepted:boolean}
export function modelRequestEvents(sources:number,limit:number):RequestEvent[]{
 const events:RequestEvent[]=[];
 // A fixed-window teaching model. Each source has six scheduled events in each window.
 for(let tick=0;tick<4;tick++){
  for(let event=0;event<6;event++){
   for(let source=0;source<sources;source++)events.push({tick,source,accepted:event<limit});
  }
 }
 return events;
}
export function replayMeasurement(index:number){
 const {accepted,rejected,sources}=measurements[index];
 const total=accepted+rejected;
 const tokens=24;
 return Array.from({length:tokens},(_,i)=>({
  source:i%sources,tick:i,
  accepted:Math.round((i+1)*rejected/total)===Math.round(i*rejected/total),
 }));
}
