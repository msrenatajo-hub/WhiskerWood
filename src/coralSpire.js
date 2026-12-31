import {lounges,buildLounges} from './reefLounges.js';
import * as T from 'three';
import {workshop} from './sceneryKit.js';
import {reefJobs} from './reefJobs.js';
import {playStoryCutscene} from './cutscene.js';

const tau=Math.PI*2, gold=0xe7ad5a,night=0x152345,jade=0x48ffe0,rose=0xff778e,pearl=0xffedcc;
export const spire={key:'coral',name:'Coral Spire',x:0,z:0,r:26,color:rose,
  shards:[{x:-37,z:0},{x:37,z:0},{x:0,z:-39}]};
const guilds=[
  {name:'Neri • Reef Watch',x:-7,z:24,color:jade,pay:65,pearls:3,jobs:[
    ['Recover a healer’s lost satchel','Kelp Gardens',-48,17],
    ['Retrieve the missing bell','Pearl Nursery',43,-24]]},
  {name:'Vex • Black Current',x:7,z:24,color:0xff607e,pay:165,pearls:6,jobs:[
    ['Steal the drowned crown','Blackwater Crypt',-31,-64],
    ['Smuggle a sealed idol','The Maw',31,-64]]}
];
const stalls=[[-17,24,'current fins',4],[17,24,'a single-use zombie ward',2],[5,32,'exchange']];
const dist=(p,x,z)=>Math.hypot(p.x-x,p.z-z);
const waterFloor=(x,z)=>z>48?1.7*(1-Math.cos((z-48)*.1)):z< -46?-T.MathUtils.smoothstep(-z,46,60)*5:0;

export function diveWell(Z,c,glow){
  const {frame,put,disc,finish}=workshop(Z.group,'Tidewell');
  frame(c.x,5,c.z);
  disc(0x235583,0,.085,0,9,.16);
  for(let i=0;i<36;i++){
    const a=tau*i/36,s=Math.sin(a),d=Math.cos(a);
    put('box',i%2?pearl:gold,s*9,.19,d*9,1.55,.38,.84,a);
    if(i%9===0){
      disc(0xe68579,s*9,2,d*9,.67,4,'skirt');
      put('lantern',jade,s*9,4.4,d*9,.36,.85,.36);
    }
  }
  finish();
  const ring=new T.Mesh(new T.TorusGeometry(6,.085,6,64),new T.MeshBasicMaterial({color:jade}));
  ring.rotation.x=Math.PI/2;ring.position.set(c.x,5.22,c.z);
  const mark=glow(jade,18,.85);mark.position.set(c.x,8,c.z);Z.group.add(mark,ring);
  Z.diveMark=mark;
  return t=>ring.scale.setScalar(.77+.19*Math.sin(t*1.4));
}

// Drowned sailors with kelp-green skin, torn tabards and glowing eye sockets.
export function makeDrowned(g){
  const w=workshop(g,'Drowned sailor');
  w.disc(0x49314f,0,0,0,.66,1.38,'skirt');
  w.put('rock',0x599378,0,1,0,.7,.74,.63);
  w.disc(night,0,1.5,0,.78,.24);
  w.disc(0x723c53,0,1.73,0,.58,.29,'skirt');
  for(const s of [-1,1]){
    w.put('rock',night,s*.26,1.08,.5,.24,.23,.17);
    w.put('lantern',0xff353e,s*.26,1.08,.67,.11,.12,.07);
    w.beam(0x599378,[s*.44,.38,0],[s*.76,.46,1.22],.17);
    w.put('rock',0x87ae82,s*.76,.46,1.22,.24,.24,.24);
    w.put('leaf',0x382846,s*.31,-.81,0,.23,.68,.31);
  }
  w.finish();
  return g;
}

export function reef(Z,mouse,glow){
  const G=Z.group;
  Z.spots.arrive={x:0,z:111};
  Z.height=waterFloor;
  Z.submerged=true;
  const clamp=Z.constrain.bind(Z);
  Z.constrain=p=>{
    if(Z.lounge!=null){
      const cx=lounges[Z.lounge].x;
      const d=Math.hypot(p.x-cx,p.z);
      if(d>11.8){p.x=cx+(p.x-cx)*11.8/d;p.z*=11.8/d}
      if(p.x>cx+5.45&&Math.abs(p.z)<4.65)p.x=cx+5.45;
      for(const [u,v,r] of [[0,-9,4.6],[-8,4,1.8],[-9,-7,1.8],[7,7,1.8]]){
        const dx=p.x-cx-u,dz=p.z-v,l=Math.hypot(dx,dz);
        if(l<r&&l>0){p.x=cx+u+dx*r/l;p.z=v+dz*r/l}
      }
      return;
    }
    p.z=T.MathUtils.clamp(p.z,-71,116);
    // Slide along the city walls instead of snapping sideways into the trench.
    if(Math.abs(p.x)>9 && p.z>48 && p.z<49)p.z=48;
    const width=p.z>48?9:p.z< -47?46:55;
    p.x=T.MathUtils.clamp(p.x,-width,width);
    clamp(p);
  };
  const floor=new T.PlaneGeometry(166,220,64,146);
  floor.rotateX(-Math.PI/2);floor.translate(0,0,22);
  const pos=floor.attributes.position,colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),road=Math.abs(x)<3||Math.abs(z)<3||Math.abs(z-24)<2||Math.abs(Math.hypot(x,z)-20)<2;
    pos.setY(i,waterFloor(x,z)-.06);
    colors.push(...new T.Color(z< -47?0x151431:z>48?0x285366:road?0xc1bb99:0x577e86).multiplyScalar(.9+.1*Math.sin(x+z)).toArray());
  }
  floor.setAttribute('color',new T.Float32BufferAttribute(colors,3));floor.computeVertexNormals();
  G.add(new T.Mesh(floor,new T.MeshStandardMaterial({vertexColors:true})));
  const {put,frame,box,disc,beam,finish}=workshop(G,'Coral Spire');
  function glowAt(x,y,z,color,size){
    const h=glow(color,size,.52);h.position.set(x,y,z);G.add(h);return h;
  }
  function place(x,z,a=0){frame(x,waterFloor(x,z),z,a)}
  function coral(x,z,color,h){
    place(x,z,x);
    beam(color,[0,-.3,0],[0,h,0],.19);
    for(const s of [-1,1]){
      beam(color,[0,h*.32,0],[s,h*.55,0],.15);
      beam(color,[s,h*.55,0],[s*1.2,h*.98,0],.12);
      put('lantern',pearl,s*1.2,h*.98,0,.15,.18,.15);
    }
  }
  // Fringing reef walls separate the approach from the distant skyline.
  for(const s of [-1,1]){
    for(let i=0;i<24;i++){
      const z=49+3*i;
      place(s*14,z);put('rock',i%2?0x19344f:0x235063,0,3,0,5.3,8+i%7,5);
      coral(s*8.8,z,i%2?rose:jade,1+i%4);
    }
    for(let i=0;i<17;i++){
      const z=-70+7*i;
      place(s*61,z);put('rock',night,0,1,0,6,9+i%8,7);
      place(s*(12+3*i),51);put('rock',0x234256,0,2,0,4,8+i%6,5);
    }
    for(let i=0;i<12;i++){
      place(s*(i*4+1),-76);
      put('rock',night,0,1,0,6,14+i%9,7);
    }
  }
  // The floodgate, palace district and two outer rings of occupied towers.
  function tower(x,z,h,r,k){
    place(x,z,Math.atan2(-x,-z));
    const wall=[0xdf8d89,0xd4bb99,0x568fa0,0x96689d][k%4];
    disc(night,0,.45,0,r+.38,1);
    disc(wall,0,h*.5,0,r,h);
    for(let j=0;j<h-1;j+=3.2){
      disc(gold,0,j+.4,0,r+.17,.17);
      for(let i=0;i<8;i++){
        const a=tau*i/8,s=Math.sin(a),d=Math.cos(a);
        put('box',night,s*r,j+1.8,d*r,.97,1.65,.16,a);
        put('window',(i+k)%3?0xffcd89:jade,s*(r+.1),j+1.8,d*(r+.1),.52,1.12,.08,a);
      }
    }
    disc(gold,0,h,0,r+.5,.38);
    put('rock',night,0,h,0,r+.43,r*.87,r+.43);
    for(let j=0;j<7;j++){
      const a=tau*j/7;
      put('leaf',j%2?wall:rose,r*.77*Math.sin(a),h+r*.52,r*.77*Math.cos(a),r*.46,r*1.08,r*.34,a,-.42);
    }
    put('lantern',jade,0,h+r*1.45,0,.38,1.42,.38);
    Z.colliders.push({x,z,r:r+.32});
  }
  for(let i=0;i<2;i++)for(let k=0;k<24;k++){
    const a=tau*(k+.5)/24,r=i?45:32,x=r*Math.sin(a),z=r*Math.cos(a);
    if(Math.abs(x)<6||Math.abs(z)<5||Math.abs(z-24)<5||guilds.some(g=>g.jobs.some(([, ,u,v])=>Math.hypot(x-u,z-v)<6)))continue;
    tower(x,z,8+(k*7%5)*3+i*6,i?3.65:2.75,k);
  }
  for(const s of [-1,1]){
    tower(s*8,47,19,3.3,2);
    tower(s*9,-37,27,3.6,1);
    frame();
    beam(gold,[s*7,8,47],[0,12,47],.47);
    beam(gold,[s*8,14,-37],[0,18,-37],.5);
    for(let j=0;j<5;j++){
      place(s*4,4+j*8);
      disc(night,0,1.2,0,.22,2.4);
      disc(gold,0,2.44,0,.41,.2);
      put('lantern',jade,0,3,0,.34,.72,.34);
    }
  }
  for(let i=0;i<74;i++)coral((i%2?1:-1)*(51+i%3),-44+i*1.21,[rose,jade,0xb283ff][i%3],2+i%5);
  for(const [i,g] of guilds.entries()){
    glowAt(g.x,4.36,g.z+.9,g.color,4);
    for(const [, ,x,z] of g.jobs){
      place(x,z);
      for(const s of [-1,1]){
        disc(i?night:0x459387,s*3,3,0,.71,6,'skirt');
        beam(gold,[s*3,6,0],[0,8,0],.24);
        put('lantern',g.color,s*3,6,0,.4,.86,.4);
      }
      if(i){
        // A tomb with a sealed sarcophagus to the west, a toothed chasm east.
        if(x<0){
          box(night,0,.52,0,3.8,1.14,1.95);
          box(0x793450,0,1.19,0,4.15,.28,2.14);
          for(const u of [-1.45,0,1.45])box(gold,u,1.35,0,.13,.09,2.13);
        }else{
          disc(0x100d25,0,.05,0,4,.14);
          for(let n=0;n<18;n++){
            const a=n*tau/18;
            put('tip',0xb584a0,3.7*Math.sin(a),.8,3.7*Math.cos(a),.38,1.9,.38,a,-.44);
          }
        }
        glowAt(x,-2,z,0xff1651,9);
        for(let j=0;j<10;j++){
          place(x+Math.sin(j*2.4)*8,z+Math.cos(j*2.4)*6);
          put('rock',night,0,0,0,1.25,3+j%7,1.4);
        }
      }else{
        for(let j=0;j<14;j++){
          const a=j*tau/14;
          if(x<0)put('leaf',j%2?0x409d71:0x207366,4*Math.sin(a),1,4*Math.cos(a),.3,1.4+j%4,.29,a,.38);
          else put('lantern',pearl,3*Math.sin(a),.4,3*Math.cos(a),.38,.4,.38);
        }
      }
    }
  }
  for(const [x,z] of stalls){
    place(x,z);
    box(night,0,.53,0,4.6,1.06,1.42);
    for(const s of [-1,1])disc(gold,s*2,1.9,0,.09,3.8);
    for(let j=-3;j<=3;j++){
      put('box',j%2?rose:pearl,j*.69,3.66,0,.71,.21,2.91,0,.19);
      put('lantern',x<0?jade:x>0?rose:pearl,j*.49,1.32,0,.23,.23,.23);
    }
    Z.colliders.push({x,z,r:1.64});
  }
  for(const [x,z] of [[0,112],[0,43]]){
    place(x,z);put('rim',gold,0,2.3,0,2.4,2.4,2.4);
    glowAt(x,waterFloor(x,z)+2,z,jade,6);
  }
  finish();
  const target=new T.Mesh(new T.OctahedronGeometry(.83),new T.MeshBasicMaterial({color:gold}));
  target.add(glow(gold,6,.77));target.visible=false;G.add(target);Z.target=target;
  // Drowned sailors with kelp-green skin, torn tabards and glowing eye sockets.
  const animateRooms=buildLounges(Z,guilds,mouse,glow);
  // (the trench's drowned are sight-cone guards now — see reefJobs.js)
  Z.undead=[[5,95],[-5,82],[4,71],[-4,60],[-3,101],[3,89],[-2,77],[2,64],[0,54]].map(([x,z])=>{
    const g=new T.Group();
    makeDrowned(g);
    g.position.set(x,waterFloor(x,z)+1.5,z);G.add(g);return {g,x,z,stun:0};
  });
  const particles=[];
  for(let i=0;i<2100;i++)particles.push(Math.sin(i*7)*58,(i*1.618)%31,Math.cos(i*3.33)*96+23);
  const bubbles=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(particles,3)),new T.PointsMaterial({size:.095,color:0x90ffff,transparent:true,opacity:.59,depthWrite:false}));
  G.add(bubbles);
  const fish=new T.Group(),school=workshop(fish,'Reef fish');
  for(let i=0;i<100;i++){
    const x=Math.sin(i*31)*40,z=Math.cos(i*2.43)*76+21,y=6+i%11;
    school.put('rock',i%2?gold:jade,x,y,z,.69,.3,.14);
    school.put('leaf',rose,x-.69,y,z,.28,.37,.11);
  }
  school.finish();G.add(fish);
  const rayMat=new T.MeshBasicMaterial({color:0x80efff,transparent:true,opacity:.055,blending:T.AdditiveBlending,depthWrite:false});
  for(let i=0;i<16;i++){
    const ray=new T.Mesh(new T.CylinderGeometry(1.5,6,52,10,1,true),rayMat);
    ray.position.set(Math.sin(i*17)*40,23,Math.cos(i*3)*75+24);ray.rotation.z=-.29;G.add(ray);
  }
  return t=>{
    animateRooms(t);
    bubbles.position.y=(t*.52)%5;fish.position.x=Math.sin(t*.34)*10;fish.rotation.y=Math.sin(t*.1)*.19;
    target.rotation.y=t;
  };
}

// Only the wallet, equipment and current commission belong in the save.
export function spireLife({state,position,commit,say,leave,move,rig,mouse}){
  let time=0,cool=0,grace=0,boost=0,hud;
  const wallet=()=>state().spire??={pearls:0,wards:0,turn:[0,0]};
  const jobFor=(s,i)=>guilds[i].jobs[s.turn[i]%guilds[i].jobs.length];
  function deal(text){commit();say(text)}
  const jobs=reefJobs({position,say,move,makeDrowned,commit:()=>commit()}); // (the hard versions of every contract)

  // ---- 🏮 Coralie, the old lamplighter: as soon as you take a Black Current job she
  // swims up, introduces you to the town properly — and warns you about Vex.
  // (She never mentions the vision. That's a surprise.)
  let coralie=null;
  function meetCoralie(Z){
    const s=wallet(),p=position();
    s.met=true;commit();
    coralie=mouse({tunicColor:0x48ffe0,hoodColor:0x2f8f80,pack:false});
    const lamp=new T.Mesh(new T.SphereGeometry(.14,8,6),new T.MeshBasicMaterial({color:0xffcd89}));
    lamp.position.set(.32,.5,.2);coralie.add(lamp);
    const a=rig().rotation.y;
    coralie.position.set(p.x+Math.sin(a)*1.6,p.y,p.z+Math.cos(a)*1.6);
    coralie.rotation.y=a+Math.PI;
    Z.group.add(coralie);
    const door=[7,3,24],at=()=>[p.x,p.y+.6,p.z];
    playStoryCutscene([
      {dur:3,gameCam:true,who:'???',text:'“Psst! Hello there, little traveller!”'},
      {dur:4,from:()=>[p.x+2.6,p.y+1.4,p.z+2.6],look:at,who:'Coralie, the old lamplighter',text:'“I’m Coralie — I light the lanterns of Coral Spire, every night for sixty years. Hasn’t anybody properly introduced you to our town? No? Tsk tsk.”'},
      {dur:4,from:[-2,7,40],look:[0,3,0],who:'Coralie',text:'“That tall spire in the middle is the old palace. West, the Pearl Garden — Neri and the Reef Watch keep folk safe. South, the Pearl Exchange.”'},
      {dur:4.4,from:[1,5,34],look:door,who:'Coralie',text:'“And THAT red-lit door… is the Black Current. Vex’s lot.” She lowers her voice. “I’ve seen you going in and out, dear.”'},
      {dur:4.6,from:[1,5,34],look:door,who:'Coralie',text:'“Every job they give you hurts someone. Grave-gifts. Sealed idols. Things the sea was keeping safe for a REASON.”'},
      {dur:4.6,from:[-3,4,-36],look:[0,1,-58],who:'Coralie',text:'“Long ago, greedy folk like Vex robbed the sea-graves. The drowned you see in the trench? Thieves, every one. Greed is what sank this city.”'},
      {dur:4,from:()=>[p.x+2.6,p.y+1.4,p.z+2.6],look:at,who:'Coralie',text:'“You seem a kind sort. Neri always needs honest paws. Just… think about who you work for, dear.” And off she swims, her little lantern bobbing away.',
        end:()=>{coralie&&coralie.parent&&coralie.parent.remove(coralie);coralie=null}},
    ]);
  }

  // ---- 😈 the FIRST Black Current payout: a vision of who you're becoming —
  // and afterwards the Black Current's door is shut to you for good.
  function evilVision(Z){
    const R=rig(),saved=[];
    const darken=()=>R.traverse(o=>{
      if(!o.isMesh||!o.material||Array.isArray(o.material))return;
      saved.push([o,o.material]);
      const c=o.material.color||new T.Color(1,1,1),lum=c.r*.3+c.g*.59+c.b*.11;
      const m=o.material.clone();
      m.color=new T.Color(lum>.42?0x9a0c1c:0x120e14);
      if(m.emissive)m.emissive=new T.Color(lum>.42?0x3a0006:0x000000);
      o.material=m;
    });
    const restore=()=>{for(const [o,m] of saved)o.material=m;saved.length=0};
    const at=()=>{const p=position();return [p.x,p.y+.7,p.z]};
    const near=()=>{const p=position();return [p.x+2.2,p.y+1.2,p.z+2.4]};
    playStoryCutscene([
      {dur:3.4,from:near,look:at,text:'Vex drops the coins into your paw. They’re cold. Colder than the sea…'},
      {dur:4,from:near,look:at,run:darken,text:'Something is WRONG. Your fur is turning black. Your coat bleeds RED. Your eyes burn like the drowned’s lanterns.'},
      {dur:4.4,black:true,gameCam:true,text:'…and you see it. Years from now. Coral Spire is dark. Every lantern Coralie ever lit — snuffed out.'},
      {dur:4.4,black:true,gameCam:true,text:'The drowned bow to you. Your pockets are full of crowns and idols and grave-gifts. Nobody says your name kindly any more. Not even Sprig.'},
      {dur:4,black:true,gameCam:true,who:'A voice, like the moon',text:'“THIS is your future, Thistle Mosswhisker… if you keep doing such evil.”'},
      {dur:1.4,fadeIn:true,gameCam:true,run:restore,end:()=>{restore();if(Z.lounge===1){Z.setLounge(null);move(guilds[1].x,guilds[1].z+4.4,0)}say('You blink. You’re outside, your own fur, your own coat. Behind you the Black Current’s door slams and bolts. Vex won’t have you back, and you don’t want to go back. Neri and the Reef Watch could use honest paws.')}},
    ]);
  }
  function interact(Z){
    const s=wallet(),p=position();
    if(Z.lounge==null){
      for(const [i,g] of guilds.entries()){
        if(dist(p,g.x,g.z)<4&&i===1&&s.vision)return {label:'The Black Current door · barred',act:()=>say('The door is bolted shut. After that vision, you’re never going back in there.')};
        if(dist(p,g.x,g.z)<4)return {label:'Enter '+lounges[i].name+' · '+g.name,act:()=>{
          Z.setLounge(i);move(lounges[i].x,7,Math.PI);
        }};
      }
    }else{
      const i=Z.lounge,room=lounges[i],g=guilds[i],dx=p.x-room.x;
      if(dist(p,room.x,11)<3.4)return {label:'Return to Coral Spire',act:()=>{
        Z.setLounge(null);move(g.x,g.z+4.4,0);
      }};
      if(dx>3.3&&Math.abs(p.z)<4.6){
        const ward=p.z>=0,name=room.drinks[Number(ward)];
        return {label:name+' · alcohol-free · 1 pearl · '+(ward?'one ward':'quick pulse for 90s'),act:()=>{
          if(s.pearls<1)return say('Finish a contract to earn reef pearls.');
          s.pearls--;
          if(ward)s.wards++;else {boost=90;cool=0}
          deal(name+(ward?' grants one protective ward.':' halves your pulse cooldown for 90 seconds.'));
        }};
      }
    }
    if(dist(p,0,112)<2.8)return {label:'rise to the Sunrise Lands',act:leave};
    if(s.job&&!s.job.found&&Z.lounge==null){
      const a=jobs.interact(Z,s);
      if(a)return a;
    }
    const danger=Z.undead.filter(e=>e.stun<=0&&dist(p,e.g.position.x,e.g.position.z)<7);
    if(danger.length&&cool<=0)return {label:'repel sea zombies · pearl pulse',act:()=>{
      cool=boost>0?2:4;
      for(const e of danger){e.stun=2.6;e.g.visible=false}
      say('The drowned are stunned briefly. Swim!');
    }};
    for(const [i,g] of guilds.entries()){
      if(Z.lounge!==i||dist(p,lounges[i].x-6,-3)>3.2)continue;
      const [title,place]=jobFor(s,i);
      if(i===1&&s.vision)return null; // (no more Black Current work after the vision)
      if(!s.job)return {label:g.name+' · '+title+' at '+place+' · '+g.pay+' coins + '+g.pearls+' pearls',act:()=>{
        s.job={i,found:false};jobs.ensure(s);deal(g.name.split(' •')[0]+': “'+title+'. '+jobs.briefing(s)+'” Leave through the south arch first.');
      }};
      if(s.job.i!==i)return {label:'Already working for '+guilds[s.job.i].name,act:()=>say('Finish your job or cancel with your employer.')};
      if(!s.job.found)return {label:'Cancel contract · '+title,act:()=>{delete s.job;deal('Contract cancelled. No payment taken.')}};
      return {label:'Collect '+g.pay+' coins + '+g.pearls+' pearls from '+g.name,act:()=>{
        if(!s.job?.found||s.job.i!==i)return;
        delete s.job;s.turn[i]++;s.pearls+=g.pearls;commit(g.pay);say('Paid in full! +'+g.pay+' coins and +'+g.pearls+' reef pearls.');
        if(i===1&&s.turn[1]>=1&&!s.vision){s.vision=true;commit();evilVision(Z)} // (the vision comes the moment Vex pays you for your FIRST job)
      }};
    }
    if(Z.lounge!=null)return null;
    for(const [x,z,item,price] of stalls){
      if(dist(p,x,z)>3.4)continue;
      if(item==='exchange')return {label:'Pearl exchange · sell 1 pearl for 12 coins',act:()=>{
        if(s.pearls<1)return say('Earn pearls from Neri or Vex.');
        s.pearls--;commit(12);say('Sold a reef pearl for 12 coins.');
      }};
      if(x<0&&s.fins)continue;
      return {label:'Buy '+item+' · '+price+' reef pearls',act:()=>{
        if(s.pearls<price)return say('Earn more pearls by completing contracts.');
        s.pearls-=price;
        if(x<0)s.fins=true;else s.wards++;
        deal(x<0?'Current fins equipped. Swim faster throughout Coral Spire.':'Ward ready. It will repel the next attack.');
      }};
    }
    if(dist(p,0,43)<3)return {label:'Ride the return current to the surface',act:leave};
    return null;
  }
  function update(Z,dt){
    if(!Z){if(hud)hud.hidden=true;return}
    const p=position(),s=wallet();
    time+=dt;grace-=dt;cool-=dt;
    if(!s.met&&!coralie&&((s.turn[1]||0)>=1||s.job?.i===1)&&Z.lounge==null&&p.z>-30&&p.z<46)meetCoralie(Z); // (out in town right after you TAKE your first Black Current job)
    if(!s.vision&&(s.turn[1]||0)>=1&&Z.lounge===1&&!s.job?.found){s.vision=true;if(s.job?.i===1)delete s.job;commit();evilVision(Z)} // (saves already past job 2 get it on their next visit to Vex)
    if(Z.lounge==null)boost-=dt;
    Z.fins=s.fins;
    for(const [i,e] of Z.undead.entries()){
      e.stun-=dt;
      const m=e.g,loc=m.position;
      if(e.stun>0){m.visible=false;loc.set(e.x,1,e.z);continue}
      m.visible=true;
      const chase=grace<=0&&dist(p,e.x,e.z)<15&&
        (e.z>0?p.z<109&&p.z>48:p.z< -45);
      const x=chase?p.x:e.x+Math.sin(time+i)*3,z=chase?p.z:e.z;
      const f=Math.min(1,dt*(chase?6.4:3.5)/Math.max(.01,dist(loc,x,z)));
      loc.x+=(x-loc.x)*f;loc.z+=(z-loc.z)*f;loc.y=waterFloor(loc.x,loc.z)+(i<4?4.4:1.48)+.24*Math.sin(time*3+i);
      m.rotation.y=Math.atan2(p.x-loc.x,p.z-loc.z);
      if(chase&&Math.abs(p.y-loc.y)<1.9&&dist(p,loc.x,loc.z)<1.95){
        grace=3;
        if(s.wards>0){s.wards--;e.stun=6;deal('Your ward broke the curse.')}
        else{
          p.x=0;p.z=e.z>0?111:-40;p.y=waterFloor(p.x,p.z)+1;
          say('A sea zombie caught you! Press E within seven metres to repel it, or swim around it.');
        }
      }
    }
    if(!hud){
      hud=document.createElement('div');
      hud.style.cssText='position:fixed;pointer-events:none;bottom:17%;left:50%;transform:translateX(-50%);padding:8px 16px;background:#041e34de;border:1px solid #56c8c5;border-radius:15px;text-align:center;font:600 13px system-ui;color:#e2fffc;z-index:12;max-width:86vw;width:max-content';
      document.body.append(hud);
    }
    hud.hidden=false;
    const J=Z.lounge==null?jobs.update(Z,dt,s):null; // (guards patrol · props · where the diamond points)
    Z.target.visible=!!s.job&&(s.job.found||Z.lounge!=null||!!J?.target);
    let hint=p.z>48?'Dodge high and low · hold Space to rise · E repels zombies':'Pearl Garden west · Black Current east · Pearl Exchange south · return ring at the south gate';
    if(s.job){
      const g=guilds[s.job.i], [,place,x,z]=jobFor(s,s.job.i);
      const inside=Z.lounge!=null;
      const paying=inside&&s.job.found&&Z.lounge===s.job.i;
      const [u,v]=inside?(paying?[Z.roomCenter-6,-3]:[Z.roomCenter,11]):s.job.found?[g.x,g.z+1]:(J?.target||[p.x,p.z]);
      Z.target.position.set(u,waterFloor(u,v)+4+Math.sin(time)*.3,v);
      const bearing=Math.atan2(u-p.x,p.z-v);
      hint=(inside&&!paying?'◆ Exit south for '+(s.job.found?g.name:place):s.job.found?'◆ Claim pay · '+g.name:J?.hint||place)+(inside||s.job.found||J?.target?' · '+['N','NE','E','SE','S','SW','W','NW'][(Math.round(bearing*4/Math.PI)+8)%8]+' '+Math.ceil(dist(p,u,v))+' m':'');
    }
    if(Z.lounge!=null&&!s.job){
      const room=lounges[Z.lounge];
      hint=room.name+' · '+guilds[Z.lounge].name.split(' •')[0]+' left · alcohol-free drinks right · exit south';
    }
    hud.textContent=(boost>0?'Quick pulse '+Math.ceil(boost)+'s · ':'')+'◈ '+s.pearls+' pearls · '+s.wards+' wards · Pulse '+(cool>0?Math.ceil(cool)+'s':'ready')+'  |  '+hint;
  }
  return {update,interact};
}
