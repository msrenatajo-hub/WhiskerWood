import * as T from 'three';

// Cross sections are shared by the timber mesh, the ropes and the walking
// surface. Elevation changes by horizontal distance, with level landings.
export function buildBridge(points,w,tools){
 const {section,game,beam,cylinder,lamp,oak,brass,bark}=tools;
 const line=new T.CatmullRomCurve3(points.map(([x,,z])=>new T.Vector3(x,0,z)));
 const length=line.getLength(),n=Math.max(10,Math.ceil(length/.29));
 const verts=[],colors=[],rows=[],rails=[[],[]],bases=[[],[]];
 const start=points[0][1],end=points.at(-1)[1];
 const smooth=t=>{
   const k=.15;
   if(t<k)return t*t/(2*k*(1-k));
   if(t>1-k)return 1-(1-t)**2/(2*k*(1-k));
   return (t-k/2)/(1-k);
 };
 function quad(a,b,c,d,color){
   const tint=new T.Color(color);
   for(const v of [a,b,c,a,c,d]){
     verts.push(v.x,v.y,v.z);colors.push(tint.r,tint.g,tint.b);
   }
 }
 for(let i=0;i<=n;i++){
   const t=i/n,p=line.getPointAt(t),v=line.getTangentAt(t);
   p.y=T.MathUtils.lerp(start,end,smooth(t))+.073;
   const row=[-1,1].map(s=>new T.Vector3(p.x+s*v.z*w/2,p.y,p.z-s*v.x*w/2));
   rows.push(row);
   if(i){
     const [a,b]=rows[i-1],[d,c]=row,down=q=>q.clone().add(new T.Vector3(0,-.14,0));
     const col=[0xb97842,0xc38952,0xb47946,0xcd935b,0xb7804a][i%5];
     quad(a,d,c,b,col);
     quad(a,b,down(b),down(a),bark);
     quad(d,a,down(a),down(d),oak);quad(b,c,down(c),down(b),oak);
     quad(down(a),down(b),down(c),down(d),bark);
   }
   for(let j=0;j<2;j++){
     const {x,y,z}=row[j];
     rails[j].push([x,y+.57,z]);bases[j].push([x,y-.135,z]);
     if(!i||i===n||i%4)continue;
     cylinder(bark,x,y+.2,z,.052,.91);
     cylinder(brass,x,y+.575,z,.071,.075);
     if(i%20===0)lamp(x,y,z);
   }
 }
 for(const side of [...rails,...bases])for(let i=1;i<side.length;i++){
   const base=side===bases[0]||side===bases[1];
   beam(base?bark:0xe4b96c,side[i-1],side[i],base?.082:.035);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95}));
 mesh.name='Plank walk';mesh.receiveShadow=mesh.castShadow=true;section.add(mesh);
 game?.bridge(rows,w);
}
