/** Deterministic sample layout; the portrait pixels are read on the GPU. */
export const portraitWidth=2.76;
export const portraitHeight=4.14;
export type IdentityQuality='Auto'|'Low'|'Medium'|'High'|'Ultra';
export function identitySamples(quality:IdentityQuality){
 const columns={Low:48,Medium:72,Auto:72,High:96,Ultra:112}[quality];
 const rows=Math.round(columns*portraitHeight/portraitWidth);
 const edgeCount=columns*12;
 const count=columns*rows+edgeCount;
 const positions=new Float32Array(count*3);
 const uv=new Float32Array(count*2);
 const seed=new Float32Array(count);
 const edge=new Float32Array(count);
 const hash=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x);};
 for(let i=0;i<count;i++){
  const outer=i>=columns*rows;
  const j=outer?i-columns*rows:i;
  const t=hash(i+17);
  const side=j%2;
  const u=outer?(side===0?.025+t*.095:.975-t*.095):(j%columns+.5)/columns;
  const v=outer?(.08+.84*hash(i+89)):(Math.floor(j/columns)+.5)/rows;
  uv[i*2]=u;uv[i*2+1]=v;
  positions[i*3]=(u-.5)*portraitWidth;
  positions[i*3+1]=(v-.5)*portraitHeight;
  positions[i*3+2]=0;
  seed[i]=hash(i+703);
  edge[i]=outer?1:0;
 }
 return {positions,uv,seed,edge,count,columns,rows};
}
