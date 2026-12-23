import {residentFurShader} from './thistle.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Guide crop -> fur, hair, head scale, shoulder width, leg length, portrait yaw.
const profiles={
10:[0xdac5a6,0xfff0d2,1.28,1.02,.61,.48],
175:[0xc9985f,0x916a3e,1.36,.98,.57,.57],
328:[0xd59b60,0x724327,1.35,1,.59,.52],
478:[0xb98251,0x583425,1.24,.93,.61,.65],
628:[0xe6c49a,0xa57751,1.32,1.13,.55,.45],
779:[0xc6995c,0x795329,1.27,.97,.54,.42],
927:[0xbd8751,0x8c542a,1.29,1.1,.65,.7],
1074:[0xe2b482,0xb48053,1.34,.94,.56,.43],
1276:[0xab927c,0x716154,1.31,1,.68,.23],
1404:[0xe8a654,0xb37327,1.3,1,.56,-.46],
12:[0xc58747,0x603519,1.35,.96,.6,.51],
157:[0xe2a962,0x8b5421,1.37,.94,.54,.48],
304:[0xdca66b,0xb8783c,1.39,.91,.55,.68],
455:[0xba8860,0x6d402e,1.32,.96,.58,.49],
586:[0xd49a58,0x884721,1.29,1,.57,.45],
736:[0xd9a365,0x8a5832,1.3,1.07,.58,.24],
880:[0xe1ad6f,0x97612c,1.43,.87,.49,.37],
1003:[0xe1b581,0xcfa373,1.51,.91,.41,-.46],
1137:[0x9c673c,0x4c3122,1.36,1.16,.55,-.38],
1331:[0xb67736,0x683514,1.38,1.13,.53,-.44],
harbor:[0xc28f58,0x573820,1.26,1.13,.56,.5],
176:[0xcd9153,0x804d29,1.31,.96,.63,.56],
540:[0xc28b4e,0x70421f,1.26,1.06,.58,-.62],
718:[0xb88a5b,0xe6c597,1.3,1.08,.55,.33],
882:[0xac7543,0x52301c,1.35,1.11,.54,-.54],
1065:[0xedd0a8,0xffdfae,1.47,.83,.42,.48],
1178:[0xe0aa6c,0x99613b,1.43,.89,.48,-.55],
1295:[0xd3974c,0x643714,1.42,.91,.52,-.41],
1419:[0xd8a071,0x92603d,1.44,.92,.46,-.53],
652:[0xc48f53,0x694121,1.3,.95,.6,.59]
};
const cache=new Map();

const unit=.9/668;
const C=c=>new T.Color(c);
function hairGeometry(p,id){
 const [coat,crest]=p;
 const pieces=[],cream=C(0xffe5bd).lerp(C(coat),.12);
 const white=id===10, dark=[12,1137,1331,882,652].includes(id);
 function add(g,c){
   if(g.index)g=g.toNonIndexed();
   g.deleteAttribute('uv');
   if(!g.attributes.normal)g.computeVertexNormals();
   if(!g.attributes.color){
     const a=new Float32Array(g.attributes.position.count*3);
     for(let i=0;i<a.length;i+=3)C(c).toArray(a,i);
     g.setAttribute('color',new T.BufferAttribute(a,3));
   }
   pieces.push(g);
 }
 function ball(x,y,z,a,b,d,c,angle=0){
   add(new T.SphereGeometry(1,12,8).scale(a,b,d).rotateZ(angle).translate(x,y,z),c);
 }
 // Soft, overlapping locks follow a quadratic spine. Their roots sit inside
 // the skull and the ends taper along the forehead instead of sticking out.
 const sweep=p[5]<0?-1:1;
 function curl(a,b,c,r,color){
   const path=new T.QuadraticBezierCurve3(...[a,b,c].map(([x,y,z])=>new T.Vector3(sweep*x,y,z)));
   const v=[],idx=[],N=10;
   for(let k=0;k<=10;k++){
     const t=k/10, center=path.getPoint(t), tangent=path.getTangent(t);
     const side=new T.Vector3(-tangent.y,tangent.x,0).normalize();
     const out=new T.Vector3().crossVectors(tangent,side);
     const radius=r*(.025+Math.sin(Math.PI*(.12+.88*t))**.73)*(1-.49*t);
     for(let i=0;i<N;i++){
       const theta=i*2*Math.PI/N;
       const point=center.clone().addScaledVector(side,radius*Math.cos(theta))
         .addScaledVector(out,.68*radius*Math.sin(theta));
       v.push(...point.toArray());
       const n=k*N+i,m=k*N+(i+1)%N;
       if(k)idx.push(n-N,m-N,n,m-N,m,n);
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
   geo.setIndex(idx);geo.computeVertexNormals();add(geo,color);
 }
 const base=C(crest).lerp(C(coat),dark?.19:.32);
 const glint=base.clone().lerp(cream,white?.28:.11);
 if(id===628||id===880||id===1295)return null;
 if(white){
   ball(0,145,43,67,30,43,base);
   for(const side of [-1,1]){
     curl([0,158,42],[side*44,165,90],[side*83,100,54],30,base);
     curl([side*30,137,49],[side*80,124,63],[side*85,75,47],21,glint);
   }
   curl([-32,153,23],[-31,188,89],[33,116,99],32,glint);
   curl([24,164,9],[-19,202,29],[-44,184,56],24,base);
 }else if(dark){
   for(const side of [-1,1]){
     curl([side*35,154,39],[side*73,122,82],[side*86,71,46],27,base);
     curl([0,154,53],[side*32,135,94],[side*53,106,88],25,base);
   }
   curl([-32,145,61],[-10,136,99],[9,106,102],21,glint);
 }else if([175,927,1074,1065,1178,1419,304,1276,1404].includes(id)){
   const high=[1065,175,304].includes(id);
   ball(0,146,45,57,30,38,base);
   curl([-39,147,39],[-18,high?201:179,90],[47,114,91],34,base);
   curl([-9,165,19],[15,171,82],[66,103,74],24,glint);
   curl([-27,158,35],[-53,154,82],[-67,97,74],20,base);
   curl([-28,144,56],[-28,153,99],[12,111,102],22,glint);
   if(high)curl([22,159,22],[6,206,47],[-40,196,44],23,base);
 }else{
   curl([-40,143,49],[0,151,93],[45,111,92],28,base);
   curl([-38,143,48],[-28,135,87],[-9,114,99],19,glint);
 }
 return pieces.length?mergeGeometries(pieces).scale(unit,unit,unit):null;
}

export function makeResidentHead(root,head,ref,role,materials){
 const id=ref?.x===10&&ref.y===605?'harbor':ref?.x;
 const seed=Array.from(String(role||root.getObjectByName('coat').material.color.getHex())).reduce((n,c)=>(31*n+c.charCodeAt(0))>>>0,0);
 const key=id??[175,927,1178,304,1276,1404,1003,328][seed%8];
 const p=profiles[key];

 const [coat,,scale,width,legs,yaw]=p;
 const hood=head.getObjectByName('hood');
 hood.visible=!ref || ['hood','reader'].includes(ref.style);
 const tint=C(coat);
 const child=/^(clover|hazel|juniper|sorrel|wren|tansy)$/i.test(role);
 const broad=[1137,1331,882].includes(key);
 const earScale=child?.91:broad?.82:.78;
 for(const part of head.children){
   if(part.name==='ear'||part.name==='earPaint'){
     part.scale.set(earScale,earScale,earScale);
     part.position.y=unit*(143*(1-earScale)-4);
     part.position.z=-unit*6;
   }
   if(part.name==='whisker'){
     part.scale.x=.88;
     part.scale.z=.95;
     part.position.z=unit*6;
   }
 }
 for(const eye of root.userData.faceRig.eyes){
   eye.scale.x=child?1.12:broad?1.07:1;
 }
 materials.whisker.transparent=true;
 materials.whisker.opacity=.62;
 materials.whisker.depthWrite=false;
 for(const name of ['facePaint','muzzlePaint']){
   const material=materials[name];
   material.userData.coatTint=tint;
   material.userData.hoodRaised=hood.visible;
   material.customProgramCacheKey=()=> 'resident-thistle-fur-'+hood.visible;
 }
 materials.fur.color.copy(tint);
 // Use the same local gradient on both sides of the portrait boundary.
 const skull=new T.MeshBasicMaterial({color:coat});
 skull.onBeforeCompile=residentFurShader;
 head.getObjectByName('fur').material=skull;
 materials.ear.color.copy(tint).lerp(C(0xf5af76),.5);
 if(!hood.visible){
   // Close the crown under the hair where Thistle normally wears his hood.
   const crown=new T.Mesh(crownShape,skull);


   head.add(crown);
 }
 if(!cache.has(key))cache.set(key,hairGeometry(p,key));
 const hair=cache.get(key);
 if(hair)head.add(new T.Mesh(hair,new T.MeshStandardMaterial({vertexColors:true,roughness:.96})));
 root.userData.portraitYaw=yaw;
 return {scale:scale*.96,width,legs,broad,child};
}
const crownShape=new T.SphereGeometry(1,40,28).scale(91*unit,101*unit,94*unit).translate(0,80*unit,-10*unit);
