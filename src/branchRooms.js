import * as T from 'three';
import {shopDisplays} from './shopMiniatures.js';
import {signBoard} from './signs.js';

const names = {
  library:'Grand Library', school:'Leaf School', archive:'The Archives',
  studio:'Drawing Studio', observatory:'Observatory', inkwell:'Quill & Ink',
  acorn:"Baker Acorn’s Cottage", sorrel:"Sorrel’s Cottage", meridian:'Maps & Compasses',
  tumble:'Toy Workshop', glimmer:'Moonstone Jeweler', bramblewick:'Garden Shop',
  glowworth:'Lantern Shop'
};

export function branchDoors(group,H,api,stalls,registerRoom,buildThistle,openShop,stock){
  const doors=api.doors.map(({id,x,z,face})=>{
    const resident=id==='acorn'||id==='sorrel';
    const vendor=stalls.find(s=>s.display===id);
    const stall=resident?null:vendor;
    const name=names[id], key='room:branch-'+id;
    if(id!=="library"){
    const sign=signBoard(name,{w:4.6,h:.92,style:resident?'leaf':'wood'});
    sign.rotation.y=face;
    sign.position.set(x,H(x,z)+4.15,z);
    group.add(sign);
    }
    const rug=vendor?.tunic ?? (id==='observatory'?0x26365b:0x45674d);
    let displays;
    registerRoom(key,{
      name,radius:id==='bramblewick'?9.5:undefined,kind:stall?'shop':'study',rug,wall:id==='observatory'?0x435171:0xe1c493,
      keeper:stall,buildThistle,decorate(room,solid){
        if(stall){
          displays=shopDisplays(room,solid,stall,stock,(item,refresh)=>openShop(stall,api,item,refresh));
          return;
        }
        furnish(room,solid,id);
        if(resident){
          const mouse=buildThistle({tunicColor:rug,hoodColor:rug,pack:false});
          mouse.position.set(2.25,0,.5);mouse.rotation.y=-1;
          room.add(mouse);solid.push({x:2.25,z:.5,r:.64});
        }
      },
      onRefresh:()=>displays?.refresh(),
      inspect:p=>displays?.interact(p),
      useLabel:stall && 'shop with '+stall.vendor,onUse:stall && (()=>openShop(stall,api,null,displays.refresh))
    });
    api.visit(name,x,z,face+Math.PI);
    return {x,z,label:'enter '+name,act:()=>api.enterHome(key,{x,z,face})};
  });
  return p=>doors.find(d=>Math.hypot(p.x-d.x,p.z-d.z)<3.2);
}

function furnish(room,solid,id){
  const wood=0x784329,gold=0xe7ac4d,ink=0x254541;
  function piece(parent,geo,color,x,y,z){
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,flatShading:true}));
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const box=(parent,color,x,y,z,w,h,d)=>piece(parent,new T.BoxGeometry(w,h,d),color,x,y,z);
  const book=[ink,0xa84530,0x466689,gold,0x643550];
  if(id==='acorn'||id==='sorrel'){
    const baker=id==='acorn',cloth=baker?0xb35332:0x468365;
    // Bed, quilt and pillow beneath a round window.
    box(room,wood,-3,.37,-1.75,2.5,.68,3.85);
    box(room,wood,-3,1,-3.63,2.5,1.65,.19);
    box(room,0xffe6b8,-3,.81,-1.75,2.4,.32,3.68);
    box(room,cloth,-3,1,-1.16,2.46,.26,2.61);
    for(const z of [-.46,-.7])box(room,gold,-3,1.14,z,2.46,.04,.09);
    box(room,0xfff4d2,-3,1.13,-2.99,1.75,.35,.76);
    for(const z of [-2.7,-.85])solid.push({x:-3,z,r:1.53});
    const window=new T.Group();
    window.position.set(-3,2.95,-5.25);window.rotation.y=.52;room.add(window);
    piece(window,new T.TorusGeometry(1,.12,8,24),wood,0,0,0);
    piece(window,new T.CircleGeometry(1,24),0xaddce3,0,0,0);
    box(window,wood,0,0,.08,2,.095,.1);
    box(window,wood,0,0,.08,.095,2,.1);
    box(room,wood,2.12,.97,-2.46,3.4,.2,1.65);
    for(const x of [.73,3.51])for(const z of [-3.1,-1.8])box(room,wood,x,.5,z,.22,1,.22);
    for(let i=0;i<3;i++){
      const x=1.02+i*1.09;
      solid.push({x,z:-2.46,r:1.1});
      if(baker){
        piece(room,new T.SphereGeometry(.47,12,8),0xda8b3c,x,1.24,-2.45).scale.set(.91,.57,1.31);
        for(const z of [-2.75,-2.45,-2.15])box(room,0xffcc78,x,1.51-Math.abs(z+2.45)*.14,z,.45,.03,.07);
      }else{
        piece(room,new T.CylinderGeometry(.38,.25,.53,10),0xaa5636,x,1.34,-2.46);
        for(let j=-1;j<=1;j++){
          const leaf=piece(room,new T.OctahedronGeometry(.44),[0x599535,0x8db941,0x477536][i],x+j*.21,1.87,-2.46);
          leaf.scale.set(.37,1,.39);leaf.rotation.z=-j*.69;
        }
      }
    }
    return;
  }
  for(const side of [-1,1]){
    const shelf=new T.Group();
    shelf.position.set(side*3.85,0,-3.7);shelf.rotation.y=-side*.78;
    room.add(shelf);
    solid.push({x:shelf.position.x,z:-3.7,r:1.28});
    box(shelf,wood,0,1.6,0,2.85,3.2,.17);
    for(const s of [-1,1])box(shelf,wood,s*1.38,1.6,.24,.14,3.2,.68);
    for(let row=0;row<4;row++){
      const y=.28+row*.94;
      box(shelf,wood,0,y,.24,2.8,.13,.75);
      if(row===3)break;
      for(let j=0;j<12;j++){
        const h=.48+.08*((j+row)%4);
        box(shelf,book[(row+j)%5],-1.19+j*.215,y+.06+h/2,.29,.19,h,.35);
      }
    }
  }

  if(id==='observatory'){
    for(const a of [0,2.094,4.189]){
      const leg=piece(room,new T.CylinderGeometry(.055,.09,2.3,8),wood,Math.cos(a)*.5,1,-2+Math.sin(a)*.5);
      leg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-Math.cos(a),2,-Math.sin(a)).normalize());
    }
    for(let i=0;i<4;i++){
      const tube=piece(room,new T.CylinderGeometry(.19+i*.06,.17+i*.06,.71,16),i%2?gold:ink,(i-1)*.56,2+(i-1)*.39,-2);
      tube.rotation.z=-.96;
    }
    solid.push({x:0,z:-2,r:1.3});
    return;
  }
  if(id==='school'||id==='studio'){
    box(room,wood,0,2,-5.6,4.6,2.45,.17);
    box(room,id==='school'?ink:0xffe6b1,0,2,-5.48,4.35,2.2,.1);
    for(let i=0;i<5;i++)box(room,id==='school'?0xffe6b1:book[i],0,2.7-.35*i,-5.4,2.8-i*.35,.065,.03);
  }
  for(const x of [-1.5,1.5]){
    box(room,wood,x,.94,-1.8,2.25,.17,1.35);
    for(const a of [-.91,.91])for(const b of [-.47,.47])box(room,wood,x+a,.46,-1.8+b,.14,.92,.14);
    for(const a of [-1,1])box(room,0xffe6ba,x+.32*a,1.07,-1.8,.63,.09,.86).rotation.z=.1*a;
    solid.push({x,z:-1.8,r:1.23});
  }
}
