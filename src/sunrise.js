import * as T from 'three';
import {workshop} from './sceneryKit.js';

const tau=Math.PI*2, smooth=T.MathUtils.smoothstep, gold=0xe7a548,cream=0xffe4ae,wood=0x704044;
const roads=[[0,165,0,-140], [0,110,-110,90],[0,110,110,80],[0,-40,-120,-60],[0,-40,100,-80]];
export function road(x,z){
  let d=Infinity;
  for(const [a,b,c,e] of roads){
    const dx=c-a,dz=e-b,t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz),0,1);
    d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz));
  }
  return d;
}
export function dawnTerrain(S){
  const sky=S.cities[4];
  return (x,z)=>{
    const r=Math.hypot(x,z);
    let h=5.8+Math.sin(x*.03)*2+Math.cos(z*.025)*2+Math.sin((x+z)*.017)*1.5;
    for(const c of S.cities){
      const d=Math.hypot(x-c.x,z-c.z);
      const flat=c===sky?4.2+c.high:5;
      const blend=1-smooth(d,c.r+1,c.r+(c===sky?14:16));
      h+=(flat-h)*blend;
    }
    // Keep the road crown and the walkable surface at the same elevation.
    if(z>sky.z){
      const slope=smooth(-z,44,115)*(1-smooth(Math.abs(x),5,18));
      h+=(4.2+sky.high-h)*slope;
    }
    h=-1+(h+1)*(1-smooth(r,170,184));
    return h+(4.8-h)*(1-smooth(Math.abs(x),3,9))*smooth(z,152,162)*(1-smooth(z,165,180));
  };
}
export function dawnCity(Z,c,stone,flame){
  const {put,disc,box,beam,frame,finish}=workshop(Z.group,c.name);
  const lights=new T.Group();Z.group.add(lights);
  const lit=workshop(lights,c.name+' awake');
  const key=c.key;
  const roof={coral:0xba536b,mesa:0x9c432d,bamboo:0x21655c,fen:0x664082,sky:0x385695}[key];
  function local(x,z,a){
    const args=[x,Z.height(x,z),z,a];frame(...args);lit.frame(...args);
  }
  local(c.x,c.z,0);
  for(let i=0;i<3;i++)disc(i===1?gold:roof,0,.075+i*.11,0,2.55-i*.38,.15);
  for(const h of [.6,1.1,6.9,7.7,8.95])disc(gold,0,h,0,h>8?1.7:1.56,.19);
  for(let i=0;i<12;i++){
    const a=i*tau/12,s=Math.sin(a),d=Math.cos(a);
    beam(gold,[s*1.49,.6,d*1.49],[s*1.08,7.8,d*1.08],.073);
    lit.put('lantern',c.color,s*1.38,4,d*1.38,.14,2,.14);
    lit.put('lantern',c.color,s*1.73,9.3,d*1.73,.16,.62,.16,a, .4);
  }
  // Leave openings facing the approach and the opposite side of each plaza.
  const entry={sky:0,coral:0,mesa:Math.atan2(-110,30),bamboo:Math.atan2(120,20),fen:Math.atan2(-100,40)}[key];
  for(let i=0;i<10;i++){
    const a=entry+(i+.5)*tau/10,x=c.x+Math.sin(a)*c.r*.54,z=c.z+Math.cos(a)*c.r*.54;
    local(x,z,a+Math.PI);
    Z.colliders.push({x,z,r:2.55});
    const h=key==='sky'?7+i%3*2:key==='coral'?5+i%3:key==='mesa'?[4,6.4,8.8,4,6.4,4,8.8,6.4,4,6.4][i]:3.7+i%2;
    disc(roof,0,.31,0,2.56,.62);
    disc(key==='mesa'?[0xe3a064,0xc4653d,0xf3c788,0xcd774b][i%4]:key==='fen'?0xd6b990:stone,0,h/2,0,2.31,h);
    disc(gold,0,h,0,2.54,.24);
    box(wood,0,1.05,2.29,1.32,2.1,.18);
    put('round',wood,0,2.04,2.29,.66,.18,.66,0,Math.PI/2);
    put('rock',gold,.4,1,2.43,.1,.1,.1);
    for(let k=0;k<8;k++){
      const b=k*tau/8,s=Math.sin(b),d=Math.cos(b);
      beam(roof,[s*2.3,0,d*2.3],[s*2.3,h,d*2.3],.095);
      for(let j=1.9;j<h-.45;j+=2.35){
        if(!k&&j<3)continue;
        put('box',wood,s*2.31,j,d*2.31,.83,1.24,.13,b);
        if(key==='mesa'){
          put('box',0x254454,s*2.387,j,d*2.387,.6,1,.03,b);
          put('box',cream,s*2.43,j-.66,d*2.43,1.13,.14,.37,b);
          put('box',gold,s*2.435,j,d*2.435,.065,1.1,.04,b);
          put('box',gold,s*2.435,j+.27,d*2.435,.81,.065,.04,b);
        }
        lit.put('window',0xffdf96,s*2.39,j,d*2.39,.58,1,.06,b);
      }
    }
    if(key==='sky'||key==='coral'){
      disc(roof,0,h+2.6,0,2.96,5.2,'tip');
      disc(gold,0,h+5.26,0,.075,1.62);
      if(key==='sky')put('sail',i%2?gold:roof,0,h+5.5,0,1,1,2,1.2);
      else for(let k=0;k<7;k++){
        const b=k*tau/7;
        put('leaf',k%2?0xf78389:0xffb08f,Math.sin(b)*2,h+1.25,Math.cos(b)*2,.89,2.17,.58,b,-.37);
      }
    }else if(key==='mesa'){
      disc(roof,0,h+.3,0,2.8,.58);
      const cloth=[0x167d83,0xd67a24,0x286785,0xb13941][i%4];
      if(i%3===1||i===2){
        put('rock',cloth,0,h+.58,0,2.27,1.97,2.27);
        disc(gold,0,h+2.67,0,.1,1.18);
        put('leaf',gold,0,h+3.34,0,.26,.51,.26);
      }else{
        for(let k=0;k<10;k++)box(stone,Math.sin(k*tau/10)*2.28,h+.92,Math.cos(k*tau/10)*2.28,.76,.86,.78);
      }
      for(let j=-3;j<=3;j++){
        put('box',j%2?cloth:cream,j*.42,2.85,3,.43,.14,1.96,0,.28);
        box(j%2?cloth:cream,j*.42,2.48,3.92,.42,.26,.09);
      }
      for(const side of [-1,1]){
        disc(0xad502f,side*1.66,.39,2.05,.38,.78,'skirt');
        for(let k=-1;k<=1;k++)put('leaf',0x438063,side*1.66+k*.18,.97,2.05,.15,.49,.14,0,0,-k*.55);
      }
      for(const s of [-1,1])disc(wood,s*1.36,1.32,3.8,.072,2.64);
    }else if(key==='bamboo'){
      for(let k=0;k<3;k++){
        disc(roof,0,h+.55+k*1.15,0,3.64-k*.87,1.28,'skirt');
        disc(gold,0,h+k*1.15,0,3.65-k*.87,.1);
      }
      for(const s of [-1,1])put('lantern',0xff7743,s*1.32,h-.74,2.37,.37,.54,.37);
    }else{
      put('rock',roof,0,h+.35,0,3.68,1.95,3.68);
      for(let k=0;k<10;k++)lit.put('lantern',c.color,Math.sin(k)*2.68,h+1.52,Math.cos(k)*2.68,.31,.19,.32);
    }
  }
  for(let i=0;i<52;i++){
    const a=i*2.4,r=c.r+4+i%9,x=c.x+r*Math.sin(a),z=c.z+r*Math.cos(a);
    if((key==="coral"&&(Math.abs(x)<5||Math.abs(z)<5||Math.abs(z-24)<5||c.shards.some(q=>Math.hypot(x-q.x,z-q.z)<4)))||road(x,z)<6||Math.hypot(x,z)>171||key==='sky'||key==='mesa')continue; // (☀️ the mesa's cliffs get their own desert things — mesa.js)
    local(x,z,a);
    const h=2+i%5;
    if(key==='bamboo'){
      disc(0x477b42,0,h,0,.21,2*h);
      for(let j=1;j<=h;j++){
        disc(0xadbd56,0,j*2,0,.24,.12);
        put('leaf',0x529343,j%2?-.74:.74,j*2,0,.35,1.44,.23,j,j%2?.2:-.2,j%2?1:-1);
      }
    }else if(key==='fen'){
      disc(cream,0,h*.22,0,.24,h*.44);
      put('rock',roof,0,h*.44,0,1.24,.64,1.24);
      lit.put('lantern',i%2?c.color:0xffb347,0,h*.44-.11,0,1.28,.28,1.28);
    }else if(key==='coral'){
      const col=i%2?0xff7281:0xfb9c66;
      beam(col,[0,-.3,0],[0,h,0],.21);
      for(const s of [-1,1]){
        beam(col,[0,h*.35,0],[s*1.2,h*.6,0],.18);
        beam(col,[s*1.2,h*.6,0],[s*1.3,h*.89,0],.16);
        lit.put('lantern',c.color,s*1.3,h*.89,0,.24,.33,.24);
      }
    }else if(i%3===0){
      for(let j=0;j<h;j++)disc(j%2?stone:roof,0,j*2,0,3.6-j*.31,2.12,'skirt');
      lit.disc(c.color,0,h*2-1,0,2,.21,'pane');
      Z.colliders.push({x,z,r:3.4});
    }
  }
  finish();lit.finish();lights.visible=false;
  return ()=>{lights.visible=flame.visible};
}

export function dawnFields(Z,hash){
  const {frame,put,disc,box,beam,finish}=workshop(Z.group,'Dawn coast');
  for(let i=0;i<46;i++)box(i%2?wood:0x986451,0,4.66,164.25+i*.5,5,.29,.487);
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const z=164+i*3.68;
    disc(wood,s*2.4,3,z,.19,6.33);
    disc(gold,s*2.4,6.1,z,.26,.23);
    put('lantern',cream,s*2.4,6.53,z,.3,.44,.3);
    if(i)beam(wood,[s*2.4,5.58,z],[s*2.4,5.58,z-3.68],.074);
  }
  for(let i=0;i<2500;i++){
    const x=hash(i,125)*344-172,z=hash(i,141)*344-172;
    if(Math.hypot(x,z)>171||road(x,z)<5||Math.hypot(x-110,z-80)<84||Z.sunrise.cities.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+14))continue; // (no trees on the Scorch Flats)
    frame(x,Z.height(x,z),z,i);
    if(i%6===0){
      const h=3+hash(i,109)*6;
      disc(wood,0,h*.47,0,.46,h);
      for(let j=0;j<5;j++){
        const a=j*2.4,u=Math.sin(a)*2,v=Math.cos(a)*2;
        beam(wood,[0,h*.45,0],[u,h-j*.42,v],.23);
        put('rock',[0xe88a42,0xeeb447,0x889a44,0xbc5736][(Math.floor(i/6)+Math.floor(j/3))%4],u,h-j*.42,v,2.63,1.82,2.54);
      }
      Z.colliders.push({x,z,r:.55});
    }else for(let j=0;j<5;j++){
      put('leaf',0x798940,j*.31,.36,0,.13,.57,.12,0,j*.2,.25);
      put('rock',i%2?0xffcb58:cream,j*.31,.71,-.2,.18,.14,.18);
    }
  }
  for(let i=0;i<11;i++){
    const z=-47-i*6;
    for(const s of [-1,1]){
      frame(s*3.9,Z.height(s*3.9,z),z);
      disc(0xc1b6a5,0,.84,0,.45,2.1);
      disc(gold,0,1.85,0,.52,.21);
      put('lantern',cream,0,2.42,0,.39,.64,.39);
    }
  }
  for(let i=0;i<62;i++){
    frame(0,0,0,i*2.4);
    put('rock',0x947990,0,-6,245+i%7*6,32,18+hash(i,204)*47,31);
    for(let j=0;j<4;j++)put('rock',0xffe3ce,j*7,65+i%8*6+j%2*3,240,15,5+j,9);
  }
  finish();
  const sun=new T.Mesh(new T.SphereGeometry(24,32,20),new T.MeshBasicMaterial({color:0xfff2bc,fog:false}));
  sun.position.set(200,64,-240);Z.group.add(sun);
}
