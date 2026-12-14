import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape } from 'three';

export function emblemGeometry() {
  const outlines = [
    [[0,0],[0,2.2],[.4,2.2],[1.56,.61],[1.56,2.2],[1.96,2.2],[1.96,0],[1.56,0],[.4,1.59],[.4,0]],
    [[2.42,0],[2.42,2.2],[2.82,2.2],[2.82,1.29],[3.7,2.2],[4.28,2.2],[3.26,1.13],[4.3,0],[3.73,0],[2.82,.99],[2.82,0]]
  ];
  const shapes=outlines.map(points=>{
    const shape=new Shape();
    points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));
    shape.closePath();
    return shape;
  });
  return new ExtrudeGeometry(shapes,{depth:.22,bevelEnabled:true,bevelSize:.054,bevelThickness:.055,bevelSegments:3,steps:1}).center();
}

export function vaneGeometry() {
  const vertices:number[]=[];
  const indices:number[]=[];
  for(let row=0;row<=48;row++) {
    const t=row/48;
    const angle=t*2.7;
    for(let col=0;col<=6;col++) {
      const v=col/6-.5;
      const r=1.03+.27*Math.sin(t*Math.PI)+v*(.13+.63*Math.sin(t*Math.PI));
      const twist=angle+v*.4*Math.sin(t*Math.PI);
      vertices.push(Math.cos(twist)*r,(t-.5)*3.1+v*.12,Math.sin(twist)*r);
      if(row===48 || col===6)continue;
      const i=row*7+col;
      indices.push(i,i+7,i+1,i+1,i+7,i+8);
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
