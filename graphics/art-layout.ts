export type ArtPoint=[number,number,number];
export type ArtForm='threat'|'crystal'|'cipher'|'mechanism'|'face'|'flow'|'strata'|'branch'|'wave';
const TAU=Math.PI*2;
export function artPosition(form:ArtForm,u:number,v:number):ArtPoint{
 const a=u*TAU,b=v*TAU;
 switch(form){
  case 'threat': {const y=2*v-1,r=Math.sqrt(Math.max(0,1-y*y))*(1+.12*Math.sin(7*a+5*b));return [r*Math.cos(a),y,r*Math.sin(a)];}
  case 'crystal': {const r=(1-Math.abs(2*v-1)*.75)*(.8+.2*Math.cos(6*a));return [r*Math.cos(a),2*v-1,r*Math.sin(a)];}
  case 'cipher': {const r=.73+.24*Math.cos(3*a+b);return [r*Math.cos(2*a),r*Math.sin(2*a),.31*Math.sin(3*a+b)];}
  case 'mechanism': {const r=.4+.57*v+.045*Math.cos(a*24);return [r*Math.cos(a),r*Math.sin(a),.23*Math.sin(b*2)+.13*Math.sin(a*12)];}
  case 'face': {const y=2*v-1,r=Math.sqrt(Math.max(0,1-y*y));return [.72*r*Math.sin(a),y,.53*r*Math.cos(a)+.14*Math.exp(-20*y*y)*Math.max(0,Math.cos(a))**12];}
  case 'flow': return [2*u-1,.37*Math.sin(a*1.5+b)*(1-.55*Math.exp(-20*(u-.5)**2)),.65*Math.cos(b)*(1-.55*Math.exp(-20*(u-.5)**2))];
  case 'strata': return [(2*u-1)*(.9-.23*Math.abs(Math.sin(b))),.16*Math.sin(a*3+b)+.8*(v-.5),.57*Math.cos(b)];
  case 'branch': {const r=v*(.72+.26*Math.sin(5*a));return [r*Math.cos(a+.8*v),2*v-1,r*Math.sin(a+.8*v)];}
  case 'wave': return [2*u-1,.5*Math.sin(a*2+b)*Math.sin(Math.PI*u),.65*(2*v-1)];
 }
}
