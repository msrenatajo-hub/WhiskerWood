import * as T from 'three';
import {workshop} from './sceneryKit.js';
import {motif,silverDisplay,silverShops} from './silverMarket.js';

const moon=0xffedbf,brass=0xd49548,midnight=0x202050,stone=0x7971af,ice=0x84f4ff,wood=0x693e49;
const names=['Starling House','Lilac Lantern','Cloudberry House','The Quiet Star','Pearl Cottage','Moonfern House','Bluebell Cottage','The Gilded Nest','Violet House','Dewdrop Cottage','Evening Rose','The Silver Leaf'];
const palette=[0x6b50be,0x267789,0xa44983,0x485eae];
const tau=2*Math.PI;
function glowing(parent){
  return (geo,c,x,y,z)=>{
    const obj=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));
    obj.position.set(x,y,z);parent.add(obj);return obj;
  };
}
function portal(parent,x,y,z,angle,color,style){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;parent.add(g);
  const w=workshop(g,'Moon door'),{box,disc,put}=w;
  box(midnight,0,1.45,0,2.68,3,.4);
  for(let j=-4;j<=4;j++)box(color,j*.267,1.39,.22,.25,2.78,.12);
  for(const s of [-1,1]){
    disc(brass,s*1.33,1.45,.18,.13,2.9);
    box(brass,s*.62,.39,.3,1.16,.11,.08);
    put('lantern',moon,s*.21,1.17,.37,.09,.09,.09);
    put('window',ice,s*1.18,1.4,.3,.031,2.68,.04);
  }
  const lit=glowing(g);
  lit(new T.CircleGeometry(1.33,32,0,Math.PI),midnight,0,2.82,.25);
  lit(new T.TorusGeometry(1.33,.09,6,36,Math.PI),moon,0,2.82,.3);
  motif(lit,0,3.26,.35,.48,style%2===0,style%2?ice:moon);
  w.finish();
}

export function silverDoors(city,{register,enter,shop,telescope,mouse}){
  const doors=[];
  for(const d of city.props.silverBuildings){
    const {x,z,face,r,id,index}=d;
    const name=d.name||names[index];
    const key='room:silver-'+id;
    const at=dist=>({x:x+Math.sin(face)*dist,z:z+Math.cos(face)*dist,face});
    const sill=at(r),back=at(r+1.1);
    // Face the facade on return so the follow camera stays outside.
    back.face+=Math.PI;
    if(id==='observatory'){
      const porch=workshop(city.group,'Observatory threshold');
      porch.box(midnight,0,1.89,-49.22,3.18,3.78,1.65);
      for(const s of [-1,1])porch.disc(brass,s*1.54,1.94,-48.46,.14,3.88);
      porch.finish();
    }
    portal(city.group,sill.x,city.height(sill.x,sill.z)-.04,sill.z,face,palette[index%4],index);
    register(key,{name,build:()=>silverRoom({...d,name,key},mouse,shop,telescope)});
    doors.push({key,name,back});
  }
  return p=>{
    const d=doors.find(d=>Math.hypot(p.x-d.back.x,p.z-d.back.z)<1.88);
    return d?{label:'enter '+d.name,act:()=>enter(d.key,d.back)}:null;
  };
}

function wares(group,id,z){
  const mesh=(geo,c,x,y,d)=>{
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.23}));
    m.position.set(x,y,d+z);group.add(m);return m;
  };
  silverDisplay(id,{mesh,
    box:(c,x,y,d,w,h,b)=>mesh(new T.BoxGeometry(w,h,b),c,x,y,d),
    cyl:(c,x,y,d,r,h,b=r,n=16)=>mesh(new T.CylinderGeometry(r,b,h,n),c,x,y,d),
    bead:(c,x,y,d,r)=>mesh(new T.SphereGeometry(r,12,8),c,x,y,d),
    ring:(c,x,y,d,r,t)=>mesh(new T.TorusGeometry(r,t,6,24),c,x,y,d).rotateX(Math.PI/2),
    jewel:(c,x,y,d,r)=>mesh(new T.OctahedronGeometry(r).scale(1,1.6,1),c,x,y,d)
  });
}

export function silverRoom(d,mouse,shop,telescope){
  const group=new T.Group(),solid=[],lit=glowing(group);
  group.visible=false;
  const obs=d.id==='observatory',vendor=silverShops[d.id],R=obs?10:7;
  const color=vendor?.tunic||palette[d.index%4],high=obs?8:5;
  const w=workshop(group,d.name,{circle:new T.CylinderGeometry(1,1,1,64)});
  const {box,put,disc,beam,frame}=w;
  const block=(x,z,r)=>solid.push({x,z,r});
  const mat=c=>new T.MeshStandardMaterial({color:c,side:T.DoubleSide});
  const wall=new T.Mesh(new T.CylinderGeometry(R,R,high,64,1,true),mat(0x393668));
  wall.position.y=high/2;group.add(wall);
  const dome=lit(new T.SphereGeometry(R,48,20,0,tau,0,Math.PI/2),0x101336,0,high,0);
  dome.scale.y=.66;
  disc(midnight,0,-.1,0,R,.2,'circle');
  disc(color,0,.012,0,R*.61,.024,'circle');
  for(const r of [.32,.57,.6,.92])lit(new T.RingGeometry(R*r,R*r+.045,96),r===.57?ice:brass,0,.03,0).rotateX(-Math.PI/2);
  portal(group,0,0,R-.19,Math.PI,color,d.index);
  for(let j=0;j<16;j++){
    const a=j*tau/16;
    frame(Math.sin(a)*(R-.27),0,Math.cos(a)*(R-.27),a+Math.PI);
    if(j){
      disc(stone,0,high/2,0,.125,high);
      for(const y of [.3,high-.38])disc(brass,0,y,0,.22,.21);
      if(j%2===0){
        box(brass,0,3,.12,2.24,3.14,.19);
        put('window',0x303b86,0,3,.24,2.08,2.96,.09);
        for(let i=0;i<24;i++)put('lantern',i%3?ice:moon,.93*Math.sin(87*i+j),3+1.37*Math.sin(i*12+j),.32,.024,.055,.024);
        for(const s of [-1,1])box(color,s*1.04,3.08,.36,.28,3.66,.32);
        box(brass,0,1.47,.37,2.58,.14,.68);
      }
    }
    beam(brass,[0,high,0],[0,high+R*.45,R*.32],.055);
    beam(brass,[0,high+R*.45,R*.32],[0,high+R*.65,R-.27],.055);
    if(j%2){
      const y=3.58+.49*Math.sin(j);
      beam(brass,[0,high+1,1.3],[0,y,1.3],.021);
      put('lantern',j%4===1?ice:moon,0,y,1.3,.17,.4,.17);
    }
    put('lantern',moon,0,.05,R*.55,.055,.017,.23);
  }
  frame();
  const particles=[];
  for(let j=0;j<550;j++){
    const a=j*2.4,b=Math.abs(Math.sin(j*17.13)),r=(R-.18)*Math.cos(b*1.55);
    particles.push(Math.sin(a)*r,high+.64*R*Math.sin(b*1.55),Math.cos(a)*r);
  }
  const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(particles,3)),new T.PointsMaterial({color:0xaeeaff,size:.075}));
  group.add(stars);
  const mobile=new T.Group();group.add(mobile);
  mobile.position.y=obs?6.3:3.96;
  const glow=glowing(mobile);
  glow(new T.SphereGeometry(obs?.68:.34,24,16),moon,0,0,0);
  for(let i=0;i<3;i++){
    const r=(obs?2.3:.73)+i*.44;
    glow(new T.TorusGeometry(r,.022,6,72),i%2?ice:brass,0,0,0).rotateX(1.25+i*.32);
    glow(new T.IcosahedronGeometry(.11+i*.046,1),[ice,0xff93d4,0xb99eff][i],i%2?-r:r,0,0);
  }
  function light(x,y,z,c,power){
    const l=new T.PointLight(c,power,R*2,1.6);l.position.set(x,y,z);group.add(l);
  }
  light(0,mobile.position.y,0,0x93ccff,obs?88:43);
  light(0,2,-4,0xffba82,19);
  function scope(x,z,k){
    frame(x,0,z,-.55,k);
    for(let i=-1;i<=1;i++)beam(brass,[0,1.55,0],[i*.73,0,i===0?-.85:.5],.062);
    for(const [u,r,len,c] of [[0,.29,2.55,midnight],[.76,.37,1.12,stone],[1.31,.42,.14,brass],[1.4,.359,.06,ice],[-1.24,.16,.48,brass]]){
      put(c===ice?'pane':'round',c,0,1.82+u*.555,-u*.832,r,len,r,0,-.982);
    }
    frame();block(x,z,k);
  }
  if(obs)scope(0,-2,1.7);
  if(vendor){
    box(wood,0,.51,-2.9,4.48,1.02,1.54);
    box(brass,0,1.024,-2.9,4.6,.08,1.62);
    wares(group,d.id,-2.9);
    for(const x of [-1.53,0,1.53])block(x,-2.9,1.12);
    const keeper=mouse({tunicColor:color,hoodColor:color,pack:false});
    keeper.position.set(0,.86,-4.13);group.add(keeper);
    box(wood,0,.43,-4.13,1.53,.86,1.1);
    if(d.id==='oriel')scope(4,1,1);
  }else if(!obs){
    const s=d.index%2?1:-1;
    box(wood,3.48*s,.38,-2.48,2.58,.76,3.74);
    box(color,3.48*s,.86,-2.13,2.54,.32,2.88);
    box(0xffdfcd,3.48*s,.94,-3.91,1.94,.38,.72);
    for(const x of [2.26,4.7])for(const z of [-4.22,-.74]){
      disc(brass,x*s,1.84,z,.062,3.68);put('lantern',moon,x*s,3.73,z,.12,.22,.12);
    }
    box(color,3.48*s,3.56,-2.48,2.7,.2,3.86);
    for(const z of [-3.45,-1.5])block(3.48*s,z,1.58);
    box(wood,0,1,-5.98,3,2,.74);
    box(midnight,0,.78,-5.56,2,1.47,.18);
    for(let j=-3;j<=3;j++)put('lantern',j%2?ice:0xff9ac3,j*.22,.55,-5.39,.21,.42+.28*Math.cos(j),.17);
    block(0,-5.82,1.38);
    disc(wood,-s*2.7,.78,.35,1.24,.14);disc(brass,-s*2.7,.4,.35,.25,.8);
    block(-s*2.7,.35,1.46);
    for(const z of [-1.33,2]){
      disc(color,-s*2.7,.34,z,.57,.66);block(-s*2.7,z,.65);
    }
    motif(lit,-s*2.7,1.31,.35,.36,d.index%3===0);
  }
  for(const s of [-1,1]){
    const x=s*(R-1.28);
    frame(x,0,0,-s*Math.PI/2);
    block(x,0,1.02);
    if(d.id==='selene'||(!vendor&&!obs&&d.index%3===0)){
      for(let i=-3;i<=3;i++)put('leaf',i%2?ice:0xe48cff,i*.31,1.03,0,.33,1.06+.44*Math.cos(i),.34,0,0,-i*.13);
    }else if(d.id==='lune'||(!vendor&&!obs&&d.index%3===1)){
      disc(wood,0,.67,0,.87,1.3);
      for(let j=0;j<4;j++)disc(j%2?0xffbf67:0xc26a39,0,1.39+j*.17,0,.61,.158);
    }else for(let j=0;j<5;j++){
      box(wood,0,.36+j*.62,0,2.9,.12,.73);
      for(let i=-6;i<=6;i++)box([color,stone,brass,midnight][(i+j+8)%4],i*.202,.67+j*.62,0,.18,.45,.46);
    }
  }
  w.finish();
  return {id:d.key,name:d.name,group,slots:[],door:{x:0,z:R-.95},spawn:{x:0,z:R-3.35,face:Math.PI},
    update(t){stars.rotation.y=t*.028;mobile.rotation.y=t*.32;mobile.position.y=(obs?6.3:3.96)+.12*Math.sin(t)},
    interact(p){
      if(obs&&Math.hypot(p.x,p.z+2)<3.35)return {label:'use the Moonkeepers’ telescope',act:telescope};
      if(vendor&&Math.hypot(p.x,p.z+2.9)<3.4)return {label:'trade with '+vendor.vendor,act:()=>shop(vendor)};
    },
    constrain(p){
      for(const q of solid){
        const dx=p.x-q.x,dz=p.z-q.z,k=Math.hypot(dx,dz);
        if(k<q.r&&k>0){p.x=q.x+dx*q.r/k;p.z=q.z+dz*q.r/k}
      }
      const len=Math.hypot(p.x,p.z);
      if(len>R-.6){p.x*=(R-.6)/len;p.z*=(R-.6)/len}
    },
    constrainCamera(p){
      const len=Math.hypot(p.x,p.z);
      if(len>R-.83){p.x*=(R-.83)/len;p.z*=(R-.83)/len}
    }};
}
