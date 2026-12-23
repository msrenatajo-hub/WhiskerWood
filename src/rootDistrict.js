import {trimBurrow} from './burrowCraft.js';
import * as T from 'three';
import {workshop} from './sceneryKit.js';
import {registerRoom} from './homes.js';
import {buildThistle} from './outside.js';
import {signBoard} from './signs.js';

const pi=Math.PI, tau=2*pi, brass=0xf2b254, copper=0xbd6237, oak=0x613824,
  iron=0x302932, jade=0x246564, light=0xffdb87, glow=[0x69ffec,0xd49aff,0xffb347];
const names=['Briar','Clove','Saffron','Juniper','Truffle','Clover','Sorrel','Penny','Chestnut','Thyme','Myrtle','Morel','Chanterelle','Willow','Flint','Onyx','Quartz'];
function interior(name,index,kind){
  const quilt=[jade,0x973b3e,0x715283,0xb86937][index%4];
  registerRoom('room:root-'+index,{name,kind:'study',rug:quilt,wall:0xa07a59,floor:oak,
    decorate(group,solid){
      const {box,disc,put,finish}=workshop(group,name);
      const side=index%2?1:-1;
      for(const s of [-1,1]){
        const x=s*3.4;
        for(let i=0;i<4;i++){
          box(oak,x,.32+i*.68,-3.1,2,.12,.7);
          for(let j=0;j<8;j++){
            const h=.34+.2*Math.sin(i+j)**2;
            box([jade,brass,0x994631,0xb8a475][(j+i+index)%4],x-.82+j*.23,.38+i*.68+h/2,-3.1,.2,h,.46);
          }
        }
        for(const u of [-1,1])box(iron,x+u,1.3,-3.1,.12,2.6,.75);
        solid.push({x,z:-3.1,r:1.27});
      }
      if(!kind){
        const x=side*4;
        box(oak,x,.36,1,2,.66,3.6);
        box(quilt,x,.78,1.4,2.1,.32,2.9);
        put('rock',0xffe5bc,x,.9,-.34,.85,.3,.45);
        for(let i=0;i<3;i++)box(brass,x,.95,2-i*.18,2,.03,.06);
        solid.push({x,z:0,r:1.28},{x,z:1.8,r:1.28});
        box(iron,0,1,-4.7,3,2,1);
        box(oak,0,2,-4.7,3.4,.2,1.3);
        for(let i=-3;i<=3;i++)put('lantern',i%2?light:0xff7830,i*.29,.55,-4.15,.27,.54+.4*Math.cos(i),.24);
        solid.push({x:0,z:-4.7,r:1.9});
      }else{
        put('rim',brass,0,1.6,-5,1.2,1.2,1);
        for(let i=0;i<8;i++)box(copper,0,1.6,-5,.1,2.35,.15,0,0,i*pi/8);
        disc(oak,0,.48,-2,1.6,.95);
        if(kind==='forge')box(0x353239,0,1.26,-2,1.5,.62,.72);
        else if(kind==='clock')put('rim',brass,0,1.7,-2,.72,.72,.95);
        else for(let i=-2;i<=2;i++)box(i%2?quilt:0xffdc99,i*.45,1,-2,.41,.1,.7,i*.12);
        solid.push({x:0,z:-2,r:1.86});
      }
      const x=-side*3.65;
      disc(oak,x,.55,.8,1,.17);disc(iron,x,.28,.8,.2,.55);
      disc(brass,x,.76,.8,.25,.28);put('lantern',light,x,1.12,.8,.22,.32,.22);
      for(const z of [-.65,2.25])disc(quilt,x,.25,z,.5,.5);
      solid.push({x,z:.8,r:1.2});
      finish();
    }});
}

export function buildRootDistrict(group,colliders,homes,H,riverZ){
  const kit=workshop(group,'Rootwork');
  const {frame,put,box,disc,beam,finish}=kit;
  const doors=[],motions=[];
  const gear=new T.Group(),g=workshop(gear,'Clockwork');
  g.put('rim',brass,0,0,0,.86,.86,1.4);
  for(let j=0;j<20;j++){
    const a=j*tau/20;
    g.box(copper,Math.sin(a),Math.cos(a),0,.17,.26,.24,0,0,-a);
    if(j%5===0)g.box(brass,0,0,0,.12,1.8,.14,0,0,-a/2);
  }
  g.put('round',copper,0,0,0,.25,.5,.25,0,pi/2);g.finish();
  function cog(x,y,z,r,speed,face=0){
    const m=gear.clone();m.position.set(x,y,z);m.scale.setScalar(r);
    m.rotation.set(0,face,0,'YXZ');group.add(m);
    motions.push(t=>m.rotation.z=t*speed);
    return m;
  }
  function door(x,z,face,d,name,kind,width){
    const i=doors.length;
    const at=k=>({x:x+Math.sin(face)*k,z:z+Math.cos(face)*k,face});
    const front=at(d);
    if(width)colliders.push({x,z,width,depth:d,sn:Math.sin(face),cs:Math.cos(face),r:Math.hypot(width,d)});
    doors.push({...at(d+.95),name,key:'room:root-'+i,back:at(d+2.5)});
    interior(name,i,kind);
    frame(front.x,H(x,z),front.z,face,kind?1.52:1);
    if(kind){
      put('round',oak,0,1.37,.12,1.34,.25,1.34,0,pi/2);
      for(let j=-3;j<=3;j++)box(0x382021,j*.33,1.37,.25,.025,2*Math.sqrt(1.6-(j*.33)**2),.04);
      for(const s of [-1,1])put('rock',brass,s*.22,1.18,.33,.11,.11,.12);
    }
    put('rim',brass,0,1.36,.25,1.32,1.32,1);
    for(const s of [-1,1]){
      box(oak,1.66*s,1.62,0,.16,3.24,.45);
      put('lantern',light,s*1.66,2.2,.37,.24,.42,.24);
      disc(copper,s*1.66,2.62,.37,.32,.22,'tip');
    }
    frame();
  }
  homes.forEach(({x,z,r,h,face},i)=>{
    trimBurrow(kit,x,H(x,z),z,face,r,h,i);
    door(x,z,face,r,names[i]+' Burrow');
  });
  door(36,-80,0,9,'Root Hall','hall',14);
  door(-62,-52,Math.atan2(62,47),6,'Archive Hall','archive',8);
  door(80,-12,-pi/2,8,'The Foundry','forge',6);
  door(0,-34,pi,4,'The Brass Belfry','clock',4);

  // A lantern tower with two enamel faces and a visible escapement.
  frame(0,0,-34);
  box(iron,0,10,0,8,20,8);
  for(const s of [-1,1])for(const u of [-1,1]){
    disc(copper,s*3.85,10,u*3.85,.55,20);
    disc(brass,s*3.85,21,u*3.85,.68,3,'tip');
  }
  for(const y of [.35,5,12,20]){box(oak,0,y,0,9.5,.65,9.5);box(brass,0,y+.34,0,9.7,.13,9.7)}
  for(let j=0;j<4;j++){
    const a=j*pi/2;
    frame(0,0,-34,a);
    for(let k=-2;k<=2;k++)put('window',0xff9e49,k*1.4,8.5,4.02,.73,5,.1);
    put('pane',0xffdf94,0,16,4.13,3.3,.18,3.3,0,pi/2);
    put('rim',copper,0,16,4.21,3.35,3.35,2);
    for(let k=0;k<12;k++){
      const b=k*pi/6;
      box(iron,2.76*Math.sin(b),16+2.76*Math.cos(b),4.26,.18,k%3?.4:.8,.1,0,0,-b);
    }
    for(const [len,speed] of [[2.5,1],[1.7,1/12]]){
      const hand=new T.Group(),h=workshop(hand);
      h.box(iron,0,len*.45,0,.2,len,.12);h.finish();
      hand.position.set(4.39*Math.sin(a),16,-34+4.39*Math.cos(a));
      hand.rotation.order='YXZ';hand.rotation.y=a;group.add(hand);
      motions.push(t=>hand.rotation.z=-(t*.07+14)*speed);
    }
    cog(4.6*Math.sin(a),8.5,-34+4.6*Math.cos(a),2.75,j%2?.28:-.28,a);
  }
  frame(0,0,-34);
  disc(jade,0,22,0,6.6,4,'skirt');disc(copper,0,24,0,4.3,.38);
  disc(light,0,25.6,0,2,3,'pane');
  for(let i=0;i<8;i++)disc(oak,2*Math.cos(i*pi/4),25.6,2*Math.sin(i*pi/4),.19,3.3);
  disc(jade,0,30,0,4,6,'tip');disc(brass,0,33,0,.2,4);
  put('lantern',light,0,35,0,.59,.96,.59);
  frame();

  function fungi(x,y,z,size,i){
    frame(x,y,z,0,size);
    for(let k=-1;k<=1;k++){
      const h=k===0?1.65:k===1?.91:.66;
      disc(0xffddae,k*.76,h*.5,k*.37,h*.105,h);
      disc(glow[i%3],k*.76,h,k*.37,h*.57,h*.13,'pane');
      disc([0x299f9e,0x9456be,0xc46626][i%3],k*.76,h*1.21,k*.37,h*.59,h*.38,'skirt');
      put('lantern',light,k*.76,h*1.41,k*.37,h*.13,.08,h*.13);
    }
    frame();
  }
  function arch(x,z,w,h,r){
    for(let strand=0;strand<3;strand++){
      let prev;
      for(let i=0;i<=32;i++){
        const a=i*pi/32,b=a*5+strand*tau/3;
        const p=[x+(w+r*.52*Math.cos(b))*Math.cos(a)+r*.48*Math.sin(3*a),h*Math.sin(a)-.4+r*.34*Math.cos(b),z+r*(.64*Math.sin(b)+.52*Math.sin(4*a))];
        if(prev)beam([oak,0x7d4f32,0x442a24][strand],prev,p,r*(.57+.42*Math.cos(a)**4));
        if(i===2||i===30){
          const side=i===2?1:-1;
          const fork=[p[0]+side*r*1.12,p[1]*.4,p[2]+(strand-1)*r];
          beam(oak,p,fork,r*.46);
          beam(oak,fork,[fork[0]+side*r,-.27,fork[2]+r*(strand-1)],r*.29);
        }
        prev=p;
        if(!strand&&i%3===1){
          put('rock',0x356455,p[0],p[1]+r*.78,p[2],r*1.5,r*.87,r);
          for(let k=0;k<6;k++){
            const d=k*.49*r;
            put('leaf',k%2?0x618947:0x397457,p[0]+Math.sin(k)*r*.29,p[1]+r*.7-d,p[2]-r,.19*r,.52*r,.14*r,0,.2,k%2?.57:-.57);
          }
          if(i>5&&i<27){
            beam(oak,p,[p[0],p[1]-1.6,p[2]],.048);
            put('lantern',light,p[0],p[1]-1.7,p[2],.26,.46,.26);
          }
        }
      }
    }
  }
  for(const x of [-50,8,56]){
    const z=riverZ(x);
    arch(x,z,3.4,9,.68);
    for(const s of [-1,1]){
      const rail=i=>[x+s*2.22,2.45-1.6*(i/9)**2,z+i];
      for(let i=-9;i<9;i++)beam(oak,rail(i),rail(i+1),.21);
      fungi(x+s*3.6,.1,z-8,1.2,s+1);
    }
  }
  // Staggered flagstones with moss and warm pools of light along the verge.
  for(let i=0;i<56;i++){
    const z=-100+i;
    for(let j=-3;j<=3;j++){
      const x=j*1.18+.22*Math.sin(i+j);
      put('round',[0x8f6851,0xa27d61,0x765947,0x906f5c][(i*i+j+7)%4],
        x,H(x,z)-.04,z+.08*Math.cos(j*5),.58,.15,.49,i*.27);
    }
    for(const s of [-1,1]){
      const x=(5.6+.56*Math.sin(i*2))*s;
      put('rock',i%2?0x324e48:0x455438,x,.06,z,1,.26,.87);
      for(let n=-1;n<2;n++)put('leaf',0x618265,x+n*.3,.38,z,.18,.4+.23*Math.sin(i+n),.2,i,.4,n*.64);
      if(i%5===0)fungi(x,.18,z,.48+.24*Math.cos(i),i+1+s);
    }
  }
  for(const [x,z,color] of [[-5,-69,glow[0]],[5,-63,glow[1]],[0,-44,light]]){
    const lamp=new T.PointLight(color,64,19,1.65);
    lamp.position.set(x,3,z);group.add(lamp);
  }
  for(const z of [-89,-66,-49]){
    arch(0,z,10,16,2.1);
    for(const s of [-1,1])for(let i=0;i<5;i++)fungi(s*(7+i*.91),0,z+Math.cos(i)*3,.75+i*.35,i+(s+1));
  }
  for(let i=0;i<54;i++){
    const a=i*tau/54;
    fungi(109*Math.cos(a),0,109*Math.sin(a),1.1+2*Math.sin(i)**2,i);
  }
  for(const x of [-114,114]){
    const z=riverZ(x);
    disc(0x41b8be,x,-.49,z,8.8,.16,'pane');
    for(let i=0;i<32;i++){
      const a=i*tau/32;
      if(Math.abs(Math.sin(a))>.54){
        const u=x+8.4*Math.cos(a),v=z+8.4*Math.sin(a);
        put('rock',0x435564,u,.1,v,1.6,1.3,1.3);
        put('leaf',0x65cccf,u,1.4,v,.63,1.6+Math.sin(i),.73,0,.3,a);
      }
      put('lantern',0xadf7ff,x+3*Math.sin(a),-.35,z+3.5*Math.cos(a),.65,.16+.23*Math.sin(i)**2,.53);
    }
  }
  // Twin smithies on the dry bank.
  for(const x of [73,85]){
    const z=23;
    frame(x,0,z);
    box(iron,0,1.5,-2,6,3,2);box(copper,0,3.1,-2,6.5,.32,2.4);
    disc(iron,0,5,-2,1,4,'skirt');
    box(0x582617,0,.67,1,1,.98,1);box(iron,0,1.24,1,1.9,.32,.78);
    put('window',0xff8033,0,1.25,-.96,3,1.9,.15);
    box(brass,0,1.45,1,1,.16,.25);
    colliders.push({x,z:z-2,r:3},{x,z:z+1,r:1});
    cog(x+1.88,3.85,z-1.6,1.4,1.2);
    const smith=buildThistle({tunicColor:oak,hoodColor:iron,pack:false});
    smith.position.set(x-1.38,0,z+1);smith.rotation.y=pi/2;group.add(smith);
    const hammer=new T.Group(),tool=workshop(hammer);
    hammer.position.set(x-1,1.62,z+1);
    tool.box(oak,.55,0,0,1.1,.09,.09);tool.box(iron,1,0,0,.35,.42,.32);tool.finish();group.add(hammer);
    motions.push(t=>{const k=Math.abs(Math.sin(t*2+x));hammer.rotation.z=k*1.12+.06;smith.rotation.x=.23*(1-k)});
  }
  frame();
  const line=railway(group,{box,frame,disc,put,beam},cog);
  finish();
  return {doors,stations:line.stations,update(t){motions.forEach(fn=>fn(t))},
    interact(p,api){
      const d=doors.find(d=>Math.hypot(p.x-d.x,p.z-d.z)<1.55);
      if(d)return {label:'enter '+d.name,act:()=>api.enterHome(d.key,d.back)};
      return line.interact(p,api);
    }};
}

// The cage itself doubles as a mine car. Rails leave an opening for each lift.
function railway(group,{box,frame,disc,put,beam},cog){
  const radius=96, height=22;
  const point=(a,r=radius,y=height)=>[r*Math.sin(a),y,-r*Math.cos(a)];
  const stations=['Belfry Road','Foundry','South Bank','Hearth'].map((name,i)=>{
    const a=i*pi/2-.34,[x,,z]=point(a),face=-a;
    frame(x,0,z,face);
    for(const s of [-1,1]){
      const u=s*2.74;
      disc(iron,u,13,-2.34,.42,26);
      disc(copper,u,2,2.48,.34,4.5);
      for(const v of [-2.34,2.48]){
        disc(oak,u,.36,v,.69,.78,'skirt');
        disc(brass,u,.71,v,.58,.14);
        disc(brass,u,3.7,v,.47,.24);
      }
      for(let k=0;k<7;k++){
        disc(copper,u,k*3.5+1,-2.34,.49,.32);
        beam(brass,[u-.31,k*3.5+1,-2],[u+.31,k*3.5+4.5,-2],.085);
      }
      beam(oak,[u,2.58,2.48],[s*1.45,4.19,2.48],.18);
      put('lantern',glow[i%3],u,2.46,2.95,.28,.51,.28);
      disc(brass,u,2.99,2.95,.37,.2,'tip');
      box(jade,s*1.69,4.91,2.61,3.79,.3,1.69,0,0,-s*.31);
      box(brass,s*1.69,4.94,3.46,3.83,.12,.1,0,0,-s*.31);
      beam(iron,[u,25.87,-2.34],[u,26,0],.29);
    }
    box(oak,0,4.12,2.5,6.25,.43,.49);
    box(oak,0,26,0,6.44,.6,2);box(jade,0,26.6,0,6.93,.62,2.5);
    for(let k=0;k<5;k++)box(k%2?oak:0x98613b,0,.02,1.72+k*.43,4.6,.14,.415);
    const sign=signBoard('Deep Line · '+name,{w:4.4,h:.88});
    sign.position.set(...point(a,radius-2.86,4.02));sign.rotation.y=face;group.add(sign);
    const pulley=cog(...point(a,radius-.72,25.8),1.24,0,face);
    const car=new T.Group(),b=workshop(car,'Deep Line');
    b.box(iron,0,-.16,0,3.8,.37,3);
    for(let k=-4;k<=4;k++)b.box(k%2?oak:0x96542d,k*.41,.038,0,.4,.08,2.96);
    for(const s of [-1,1]){
      b.box(jade,s*1.78,.53,0,.17,1,2.95);
      b.box(brass,s*1.78,1.05,0,.24,.14,3);
      b.box(copper,0,-.12,s*1.47,3.83,.22,.13);
      for(const u of [-1,1]){
        b.put('rim',iron,s*1.22,-.29,u*.93,.42,.42,.95);
        b.put('round',brass,s*1.22,-.29,u*.93,.19,.25,.19,0,pi/2);
        b.disc(copper,s*1.76,1.26,u*1.36,.094,2.49);
        b.put('lantern',light,s*1.76,1.94,u*1.36,.15,.25,.15);
        b.beam(brass,[s*1.76,1.91,u*1.36],[s*1.18,2.48,u*1.36],.055);
      }
      for(let n=-2;n<=2;n++)b.put('rock',brass,s*1.89,.51,n*.54,.071,.083,.083);
      b.box(jade,0,2.66,s*.78,3.92,.18,1.65,0,s*.18);
      b.box(brass,0,2.51,s*1.56,4,.13,.11);
    }
    b.box(copper,0,2.84,0,4,.14,.19);
    b.box(oak,0,.53,-1.39,3.5,.2,.16);
    b.box(brass,0,.87,-1.39,3.5,.083,.11);
    b.put('rim',brass,0,.56,-1.46,.39,.39,.62);
    b.finish();group.add(car);car.position.set(x,0,z);car.rotation.y=face;
    const chain=new T.Group(),links=workshop(chain,'Hoist');
    for(let k=0;k<61;k++)for(const s of [-1,1])
      links.put('rim',brass,s*1.78,k*.4+2.84,0,.14,.26,.34,k%2*pi/2);
    links.finish();chain.position.set(x,0,z);chain.rotation.y=face;group.add(chain);
    // Reel individual links behind the lintel instead of stretching the chain.
    function lift(y){
      car.position.y=y;pulley.rotation.z=y;
      chain.position.y=y;
      chain.children[0].count=Math.max(0,Math.floor((23.6-y)/.4)*2);
      chain.children[0].count=Math.min(122,chain.children[0].count);
    }
    lift(0);
    return {x,z,a,name,car,lift,chain};
  });
  for(let i=0;i<320;i++){
    const a=stations[0].a+i*tau/320;
    if(i%80===0)continue;
    frame(...point(a),-a);
    box(oak,0,-.92,0,.46,.37,3.1);
    for(const s of [-1,1])box(copper,0,-.68,s*.93,1.93,.22,.24);
    if(i%8===0){
      box(iron,0,12,-1.55,.25,26,.25);box(iron,0,-1.22,0,.42,.38,3.6);
      put('lantern',light,0,-1.8,0,.24,.33,.24);
    }
  }
  const ease=k=>k*k*(3-2*k);
  return {stations,interact(p,{mouseRig,camera,playCutscene,placePlayer,pets}){
    const i=stations.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<2.3);
    if(i<0)return null;
    const start=stations[i],end=stations[(i+1)%4];
    return {label:'ride the Deep Line to '+end.name,act(){
      pets.setRiding(false);
      playCutscene([{dur:11,update(k){
        const a=start.a+pi/2*ease(T.MathUtils.clamp((k-.2)/.6,0,1));
        const y=height*ease(Math.min(k,1-k,.2)*5);
        if(k<=.2)start.lift(y);
        else if(k>=.8)end.lift(y);
        start.chain.visible=k<=.2;
        end.car.visible=end.chain.visible=k>=.8;
        start.car.visible=k<.8;
        start.car.position.set(...point(a,radius,y));start.car.rotation.y=-a;
        mouseRig.position.set(...point(a,radius,y+.09));mouseRig.rotation.y=pi/2-a;
        camera.position.set(...point(a-.031,radius+7,y+2.35));
        camera.lookAt(...point(a,radius-2,y+1));
      },end(){
        start.car.position.set(start.x,0,start.z);start.car.rotation.y=-start.a;
        start.car.visible=start.chain.visible=end.car.visible=end.chain.visible=true;
        start.lift(0);end.lift(0);
        const [x,,z]=point(end.a,radius-3);
        placePlayer(x,z,-end.a);
      }}]);
    }};
  }};
}
