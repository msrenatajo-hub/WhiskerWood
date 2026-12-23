import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const library=new Map();
const brass=0xe5a33d,leather=0x64351c,paper=0xffdfa2,steel=0x879497;
function make(kind){
  if(library.has(kind))return library.get(kind);
  const pieces=[];
  function add(g,c,x,y,z,angle=0){
    g.rotateZ(angle).translate(x,y,z);
    const color=new T.Color(c);
    const colors=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)color.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    pieces.push(g);
  }
  const box=(c,x,y,z,w,h,d,a)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,a);
  const ball=(c,x,y,z,r,h=r,d=r)=>add(new T.SphereGeometry(1,10,7).scale(r,h,d),c,x,y,z);
  const pot=(c,y,t,b,h)=>add(new T.CylinderGeometry(t,b,h,16),c,0,y,0);
  if(kind==='book'||kind==='map'){
    for(const s of [-1,1]){
      const a=s*.32;
      if(kind==='book')box(leather,s*41,0,0,86,99,13,a);
      box(paper,s*41,6,8,81,92,7,a);
      for(let j=0;j<6;j++)box(kind==='book'?0x815126:0xb98348,s*(33+j*3),32-j*10,12,48-j%3*6,2,1,a);
    }
    box(leather,0,-11,1,7,95,12);
    if(kind==='book'){
      for(const s of [-1,1]){
        box(brass,s*41,0,-7,70,81,2,s*.32);
        box(0x50321b,s*41,0,-9,64,75,3,s*.32);
        box(brass,s*41,0,-11,15,15,2,.78);
      }
    }
  }else if(['flowers','berries','fruit','pie'].includes(kind)){
    const pie=kind==='pie';
    pot(pie?0xb46a2d:0x935429,-13,78,59,pie?14:49);
    for(let j=0;j<4;j++)pot(j%2?0xc0823a:leather,-18+j*8,71+j*3,71+j*3,4);
    if(pie)ball(0xe8a550,0,12,0,74,17,74);
    for(let j=0;j<19;j++){
      const a=j*2.4,r=14*Math.sqrt(j),x=Math.cos(a)*r,z=Math.sin(a)*r;
      const y=kind==='flowers'?55+24*Math.sin(j*5):pie?28-r*.11:40-r*.31;
      if(kind==='flowers'){
        add(new T.CylinderGeometry(2,2,y,5),0x648033,x,y/2,z);
        for(let k=0;k<5;k++)ball([paper,0xab7cc4,0xffc644][j%3],x+10*Math.cos(k*1.257),y+10*Math.sin(k*1.257),z,7);
        ball(brass,x,y,z+6,6);
      }else ball(pie?0x974626:kind==='berries'?[0xb52c28,0x4b3962,0xc94136][j%3]:[brass,0x819334][j%2],x,y,z,pie?7:17,pie?3:16,pie?7:16);
    }
  }else if(kind==='wrench'||kind==='hammer'){
    box(kind==='hammer'?leather:steel,0,32,0,16,149,14);
    box(leather,0,-6,0,22,73,20);
    if(kind==='wrench'){
      add(new T.TorusGeometry(27,11,6,14,4.8),steel,0,119,0,2.3);
      box(steel,0,82,0,26,22,18);
    }else box(steel,0,104,0,89,32,29);
  }else if(kind==='scope'){
    for(let i=0;i<3;i++){
      add(new T.CylinderGeometry(18+i*5,18+i*5,69,16),0x22314b,0,i*64,0);
      add(new T.CylinderGeometry(21+i*5,21+i*5,10,16),brass,0,i*64+31,0);
    }
    ball(0x4c96b2,0,165,0,23,5,23);
  }else if(kind==='butterfly'){
    for(const s of [-1,1]){
      ball(0xe36122,s*23,26,0,25,30,6);ball(0xbc3820,s*18,-7,0,18,17,6);
      ball(brass,s*30,34,5,7);
    }
    box(leather,0,8,0,7,48,9);
  }else if(kind==='rod'){
    box(leather,0,82,0,7,299,7);
    box(paper,24,140,0,1,184,1);box(paper,12,232,0,25,1,1);
    ball(steel,24,20,0,15,33,13);
  }else if(kind==='lute'){
    ball(0xb06027,0,0,0,63,80,31);box(leather,0,90,0,25,151,12);
    ball(0x332018,0,22,30,19,19,4);
    for(let i=-1;i<=1;i++)box(paper,6*i,50,35,2,191,1);
  }else if(kind==='crystal'){
    add(new T.OctahedronGeometry(52).scale(.75,1.5,.75),0x77deff,0,32,0);
  }else if(kind==='cloth'){
    box(0x264473,0,0,0,161,83,10);
    for(let j=-2;j<3;j++)box(brass,j*29,j%2*15,6,13,13,2,.78);
  }else if(kind==='mushroom'){
    pot(paper,10,10,16,68);ball(0xc93222,0,46,0,44,29,44);
    for(let j=-1;j<=1;j++)ball(paper,j*23,52,40-Math.abs(j)*8,6);
  }else if(kind==='palette'){
    ball(0xb16a37,0,0,0,80,44,9);
    for(let j=0;j<5;j++)ball([brass,0xd24429,0x34529a,0x35743a,paper][j],j*26-52,12*Math.sin(j),8,10);
  }else if(kind==='honey'){
    pot(brass,0,38,40,82);pot(leather,45,32,32,12);
  }else if(kind==='wood'){
    box(0xc28245,0,0,0,156,72,16);
    for(let j=-1;j<=1;j++)add(new T.TorusGeometry(15,3,5,10),leather,j*40,0,9);
  }else if(kind==='cheese'){
    add(new T.CylinderGeometry(55,55,47,5,1,false,0,1.7),brass,-21,0,-22);
  }
  const geometry=mergeGeometries(pieces);
  geometry.scale(.9/668,.9/668,.9/668);
  library.set(kind,geometry);
  return geometry;
}
export function equip(root,arms,kind){
  const tool=['hammer','rod','wrench','mushroom','scope'].includes(kind);
  const item=new T.Mesh(make(kind),new T.MeshStandardMaterial({vertexColors:true,roughness:.72}));
  item.name=kind;
  if(tool){
    const forearm=arms[0].getObjectByName('elbow-1');
    item.position.set(-.035,-.116,.04);
    item.rotation.set(.95,0,kind==='scope'?.72:.28);
    forearm.add(item);
  }else{
    item.position.set(0,.393,.177);
    item.rotation.x=['flowers','berries','fruit','pie'].includes(kind)?.35:-.45;
    if(kind==='book'){
      item.rotation.y=Math.PI;
      item.rotation.x=.48;
      item.position.y+=.019;
    }
    root.add(item);
  }
  arms.forEach((arm,i)=>{
    if(tool&&i)return;
    arm.userData.carry=true;
    arm.rotation.x=-.32;
    arm.rotation.z=i?-.24:.24;
  });
}
