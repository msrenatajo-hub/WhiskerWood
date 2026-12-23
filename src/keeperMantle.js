import * as T from 'three';

// Work in Thistle's turnaround coordinates, measured up from the soles.
// The pack ends at 248, the tail begins at 233. Split the hem over the tail.
export function keeperMantle(model){
  const g=new T.Group(),u=model.userData;
  g.name='Moonkeeper mantle';
  g.scale.setScalar(.9/668);
  u.torso.add(g);
  const moon=new T.MeshStandardMaterial({color:0xc5edff,metalness:.34,roughness:.36,emissive:0x204c6c});
  const brocade=new T.MeshStandardMaterial({color:0xd9af64,metalness:.45,roughness:.46});
  const line=(pts,r,m)=>g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),48,r,6),m));
  const at=(s,t)=>{
    const a=s*1.14, edge=Math.abs(s);
    const width=83+43*t,fold=t*t*(4*Math.cos(s*19)-3);
    return new T.Vector3(width*Math.sin(a),
      405-22*edge-(211-8*edge)*t+58*Math.exp(-s*s*22)*t**4+fold,
      -(72+40*t+fold)*Math.cos(a)-8-12*t);
  };
  const points=[],indices=[],hem=[],stitch=[],neck=[];
  for(let i=0;i<=18;i++)for(let j=0;j<=48;j++){
    const s=j/24-1,t=i/18,n=points.length;
    points.push(at(s,t));
    if(i&&j)indices.push(n-50,n-49,n,n-50,n,n-1);
    if(!i)neck.push(at(s,0));
    if(i===18){hem.push(at(s,1));stitch.push(at(s,.95))}
  }
  const geometry=new T.BufferGeometry().setFromPoints(points);
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const cloth=new T.Mesh(geometry,new T.MeshStandardMaterial({
    color:0x234c88,emissive:0x06142b,roughness:.74,side:T.DoubleSide
  }));
  cloth.castShadow=true;g.add(cloth);
  line(hem,3.3,moon);line(stitch,1.6,brocade);line(neck,3,moon);
  for(const side of [-1,1]){
    line(Array.from({length:19},(_,i)=>at(side,i/18)),2.6,moon);
    for(let j=0;j<5;j++){
      const s=side*(.36+j*.127);
      const star=new T.Mesh(new T.OctahedronGeometry(4),j%2?brocade:moon);
      star.scale.y=j%2?1.3:1.96;
      star.position.copy(at(s,.87)).z-=2;g.add(star);
    }
  }
  return g;
}
