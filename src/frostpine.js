import {iceMirror,skyFalls} from './frostLight.js';
import * as T from 'three';
import {workshop} from './sceneryKit.js';

const snow=0xf5fbff,ice=0x98d7ee,slate=0x455a79,blue=0x245093,
  gold=0xe6ad54,light=0xffcf72,wood=0x502f2a,cedar=0xab633c;
const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);

// Level shelves for the market, skating pond, and spiral climbing route.
function slope(x,z){
  const r=Math.hypot(x,z);
  const rise=5*ease(-44,-10,-z)+9*ease(-12,13,-z)+7*ease(20,48,-z)+10*ease(76,121,-z);
  const bank=4*ease(53,92,Math.abs(x))*(1-ease(34,70,z));
  const pond=ease(16,31,Math.hypot(x-36,z+24));
  const hall=ease(13,26,Math.hypot(x+45,z-6));
  return T.MathUtils.lerp(6,T.MathUtils.lerp(14,rise+bank,pond),hall)+
    ease(108,146,r)*(4+14*ease(-20,80,-z)+3*Math.sin(x*.23));
}

export function chalets(group){
  const {frame,put,box,beam,disc,finish}=workshop(group,'Frostpine');
  function cottage(x,y,z,r,k,angle=Math.atan2(-x,-z)){
    frame(x,y,z,angle,r/3.5);
    const trade=x===-50?'cocoa':x===-80?'bread':x===82?'tavern':x===-30?'paw':null;
    const trim=[0x23616a,0x755143,0x37517e,0x37624f][k%4];
    box(slate,0,-1,0,6.2,3,5.5);
    const plaster=[0xb78660,0xe2cdb2,0x997254,0xb2bfc0,0xdec191][k%5];
    box(plaster,0,1.88,0,6,3.1,5.3);
    if(k%3===0)for(let j=0;j<9;j++){
      const y=.54+j*.33;
      for(const t of [-1,1]){
        beam(j%2?0x9d694a:0xa77452,[-3.18,y,2.61*t],[3.18,y,2.61*t],.18);
        beam(0x976647,[2.96*t,y,-2.86],[2.96*t,y,2.86],.18);
      }
    }
    // Low masonry sill, overlapping courses with dressed corner stones.
    for(const t of [-1,1])for(let j=0;j<7;j++){
      const x=(j-3)*.89;
      box(j%2?0x738092:0x647082,x,.26,t*2.72,.86,.52,.29);
      box(j%2?0x657281:0x798696,t*3.08,.26,x*.86,.31,.53,.73);
    }
    for(let j=0;j<11;j++)box(cedar,0,3.49+j*.29,0,6-j*.55,.31,5.3);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        box(wood,2.91*s,1.91,t*2.62,.31,3.52,.31);
        beam(wood,[2.9*s,2,t*2.7],[3.55*s,3,t*2.7],.12);
      }
      // Hand-hewn roof edge and uneven drifts along the eaves.
      for(let j=0;j<8;j++){
        const z=j*.87-3;
        put('rock',snow,s*3.56,3.28,z,.54,.32+.11*Math.sin(k+j),.76,0,0,-s*.53);
      }
      box(trim,s*1.86,4.64,0,5.56,.32,6.94,0,0,-s*.79);
      box(wood,s*1.86,4.58,0,5.45,.32,6.75,0,0,-s*.79);
      box(snow,s*1.86,4.91,0,5.62,.43,6.95,0,0,-s*.79);
      for(let j=0;j<9;j++)put('tip',ice,s*3.82,2.76,j*.78-3.1,.086,.36+.48*Math.sin(j*4+k)**2,.086,0,Math.PI);
      box(wood,0,3.31,s*2.72,6.3,.28,.23);
      box(wood,0,5,s*2.7,.22,3.36,.2);
      for(const t of [-1,1]){
        const u=t*1.94,v=s*2.8;
        box(trim,u,1.95,v,1.51,1.78,.17);
        put('window',light,u,1.95,v+s*.11,1.24,1.44,.1);
        box(wood,u,1.95,v+s*.19,.09,1.5,.1);
        box(wood,u,1.95,v+s*.19,1.3,.09,.1);
        box(snow,u,1.17,v+s*.12,1.63,.15,.5);
        box(wood,3*s,1.95,t*1.28,.19,1.68,1.64);
        put('window',light,3.11*s,1.95,t*1.28,.07,1.4,1.33);
        box(wood,3.17*s,1.95,t*1.28,.1,.08,1.49);
        box(wood,3.17*s,1.95,t*1.28,.1,1.44,.08);
        box(snow,3.18*s,1.14,t*1.28,.44,.14,1.74);
      }
    }
    for(const side of [-1,1]){
      beam(wood,[0,6.29,2.77],[side*3.37,2.99,2.77],.13);
      beam(wood,[side*.8,3.34,2.74],[side*2.28,4.22,2.74],.115);
      box(wood,side*1.28,1.65,2.76,.13,3.28,.17);
      if(k%2===0){
        box(cedar,side*1.91,.95,3.04,1.61,.41,.46);
        for(let j=0;j<6;j++)put('rock',j%2?0x215248:0x398067,side*1.91-.64+.25*j,1.19,3.19,.24,.23,.25);
        for(let j=0;j<4;j++)put('rock',0x9ebecd,side*1.91-.59+.35*j,1.26,3.36,.095,.095,.095);
      }
    }
    if(k%3!==1){
      box(wood,0,3.18,3.42,6.27,.22,1.62);
      box(snow,0,3.32,3.42,6.41,.12,1.63);
      for(const side of [-1,1]){
        box(wood,side*2.88,1.39,4,.18,3.52,.18);
        beam(wood,[side*2.88,2.23,4],[side*2.16,3.16,4],.097);
        disc(light,side*2.26,2.61,4,.155,.48,'pane');
        disc(trim,side*2.26,2.9,4,.23,.19,'tip');
      }
    }
    box(wood,0,1.36,2.79,1.78,2.88,.26);
    box(trim,0,1.31,2.96,1.44,2.62,.16);
    put('window',light,0,1.94,3.05,.72,.67,.05);
    box(wood,0,1.94,3.09,.066,.72,.06);
    box(wood,0,1.94,3.09,.76,.066,.06);
    put('lantern',gold,.52,1.15,3.08,.1,.1,.1);
    if(k%3===1){
      for(const s of [-1,1]){
        box(wood,s*.48,4.52,2.89,.85,1.43,.14);
        put('window',light,s*.48,4.52,2.98,.66,1.2,.07);
        box(wood,s*.48,4.57,3.03,.71,.08,.08);
      }
      box(cedar,0,3.64,3.21,3.25,.21,1.02);
      for(let j=-4;j<=4;j++)box(wood,j*.36,4.07,3.67,.09,.95,.1);
      box(snow,0,4.57,3.67,3.21,.14,.21);
    }else{
      put('lantern',light,0,4.57,2.88,.72,.72,.1);
      put('rim',wood,0,4.57,2.91,.66,.66,.8);
      for(const s of [-1,1])box(wood,0,4.57,3,.09,1.32,.09,0,0,s*.785);
    }
    // Some lofts have a cross-gable overlooking the adjacent houses.
    if(k%2===0){
      box(cedar,-1.98,4.87,-.26,2.66,1.71,2.15);
      for(let j=0;j<5;j++)box(trim,-1.98,5.8+j*.19,-.26,2.72,.23,2.08-j*.41);
      for(const t of [-1,1]){
        box(snow,-2,6.14,-.26+t*.65,3.19,.23,1.88,0,t*.74);
        put('window',light,-3.33,4.98,-.26+t*.37,.09,.94,.59);
      }
      box(wood,-3.39,5,-.26,.09,.08,1.58);
    }
    if(trade){
      const dye={cocoa:0x865036,bread:0xad6734,tavern:0x245565,paw:0x477780}[trade];
      for(let j=-4;j<=4;j++){
        const c=j%2===0?dye:0xf2e1bd;
        box(c,j*.7,3.35,3.69,.705,.13,1.89,0,.24);
        box(c,j*.7,3.02,4.59,.7,.34,.11);
      }
      beam(wood,[-3,3.76,3.01],[-4.48,3.76,3.01],.11);
      disc(gold,-4,3.41,3,.04,.76);
      put('round',dye,-4,2.65,3,.74,.16,.74,0,Math.PI/2);
      put('rim',gold,-4,2.65,3.1,.72,.72,.82);
      if(trade==='paw'){
        put('rock',snow,-4,2.48,3.12,.32,.26,.11);
        for(let j=-1;j<=1;j++)put('rock',snow,-4+j*.28,2.93-.12*Math.abs(j),3.12,.125,.17,.11);
      }else if(trade==='bread'){
        put('rock',0xffcb74,-4,2.65,3.14,.56,.28,.17);
        for(let j=-1;j<=1;j++)box(cedar,-4+j*.2,2.72,3.3,.047,.25,.04,0,0,-.42);
      }else{
        disc(trade==='cocoa'?snow:gold,-4.07,2.6,3.18,.28,.52);
        put('rim',snow,-3.76,2.62,3.19,.175,.17,.78);
        disc(trade==='cocoa'?wood:snow,-4.07,2.88,3.18,.28,.08);
      }
    }
    const cx=k%3===1?-1.8:1.98;
    box(slate,cx,5.32,-1,.83,3,.89);
    box(wood,cx,6.66,-1,1.06,.24,1.12);
    box(snow,cx,6.83,-1,1.06,.17,1.12);
    for(let i=0;i<3;i++)box(cedar,0,.22-i*.09,3.16+i*.39,2.2,.17,.51);
  }
  return {cottage,finish};
}

// Local +Z faces the village or, in Phase 39, the royal courtyard.
export function glimmerhold(group,x,y,z,angle=0,scale=1){
  const {frame,put,box,beam,disc,finish}=workshop(group,'Glimmerhold');
  frame(x,y,z,angle,scale);
  function tower(u,v,h,r){
    disc(0xddefff,u,h/2,v,r,h);
    for(const [level,width,c] of [[.15,1.13,slate],[.42,1.08,ice],[.49,1.1,snow],[.89,1.06,gold],[.96,1.18,blue],[1,1.23,snow]]){
      disc(c,u,h*level,v,r*width,r*.18);
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,dx=r*Math.sin(a),dz=r*Math.cos(a);
      box(ice,u+dx,h*.45,v+dz,r*.14,h*.9,r*.16,a);
      for(const f of [.67,.33]){
        put('pane',i%3===1?0xa6faff:light,u+dx,h*f,v+dz,r*.17,h*.22,r*.17);
        put('leaf',gold,u+dx,h*(f+.11),v+dz,r*.18,h*.047,r*.18);
      }
      if(i%2===0)disc(ice,u+dx,h+r*.43,v+dz,r*.17,r*1.4,'tip');
    }
    const peak=h+r*3.35;
    disc(blue,u,h+1.65*r,v,r*1.23,3.35*r,'tip');
    disc(0x4497bf,u,h+1.94*r,v,r*1.05,2.93*r,'tip');
    disc(snow,u,h+2.63*r,v,r*.57,1.62*r,'tip');
    disc(gold,u,peak,v,r*.09,r*1.5);
    put('lantern',light,u,peak+r*.69,v,r*.19,r*.29,r*.19);
  }
  box(0xb5daf7,0,5,-5,43,10,10);
  box(snow,0,10,-5,44,.62,11);
  for(let i=-10;i<=10;i++){
    box(ice,i*2,5,.12,.48,10,.67);
    if(Math.abs(i)>1)put('pane',light,i*2,7,.43,.32,3,.32);
    disc(snow,i*2,11,0,.59,2,'tip');
  }
  tower(0,-12,30,5.6);
  for(const s of [-1,1]){
    tower(s*10,-8,22,3.8);
    tower(s*16,-13,16,2.7);
    tower(s*21,-2,15,2.95);
    tower(s*5,-1,14,2.1);
    beam(gold,[0,15,.55],[s*4,10,.55],.23);
  }
  box(blue,0,6,.1,6,12,.55);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    beam(light,[0,10,.67],[2.1*Math.sin(a),10+2.1*Math.cos(a),.67],.108);
    put('lantern',light,1.92*Math.sin(a),10+1.92*Math.cos(a),.67,.23,.23,.23);
  }
  finish();
}

export function highlands(group,H,hash,live){
  const {frame,put,disc,finish}=workshop(group,'Northern range');
  for(let i=0;i<62;i++){
    const a=i*2.4,r=171+hash(i,8)*54,u=Math.sin(a)*r,v=Math.cos(a)*r;
    const h=31+hash(i,3)*72,w=31+hash(i,1)*42;
    if(v<0&&Math.abs(u+v*.35)<65)continue;
    frame(u,-16,v,a);
    disc(i%2?0x738db2:0x586e94,0,h*.5,0,w,h,'tip');
    disc(0xd5ebff,0,h*.79,0,w*.46,h*.45,'tip');
    for(let j=0;j<6;j++){
      const dx=(hash(i,j)-.5)*w;
      put('rock',0xabc7dd,dx,h*.43,w*.23,w*.23,h*.36,w*.22,0,0,dx/w);
    }
  }
  // A sheer glacial shelf outside the city's playable radius.
  frame(48,0,-147,-.26);
  disc(slate,0,20,0,54,71,'skirt');
  disc(snow,0,55,0,34,2.5);
  for(let i=0;i<38;i++){
    const a=i*2.4,u=Math.sin(a)*32,v=Math.cos(a)*32,h=43+hash(i,6)*12;
    disc(i%2?0x7191b3:slate,u,h/2,v,8,h,'skirt');
    disc(snow,u,h,v,5.4,1.2);
    put('leaf',ice,u*1.15,h-9,v*1.15,2,10,2);
  }
  glimmerhold(group,48,56,-147,-.26,1.25);
  for(let i=0;i<215;i++){
    const a=i*2.4,r=115+hash(i,2)*26,x=Math.sin(a)*r,z=Math.cos(a)*r;
    // Keep the two mountain cracks and the south sled canyon unobstructed.
    if((z< -100&&Math.abs(x-40)<17)||Math.hypot(x+105,z+9)<16||Math.hypot(x-102,z+54)<15||(z>100&&Math.abs(x)<34))continue;
    frame(x,H(x,z)-1.1,z,a,.55+hash(i,7)*.96);
    for(let j=0;j<3;j++)put('rock',j===2?snow:0x7089a3,0,j===2?1.2:-1,0,4-j*.42,j===2?.97:3.24,3.78-j*.41);
    disc(wood,0,2,0,.34,5);
    for(let j=0;j<4;j++){
      disc(0x204757,0,4+j*2,0,3-j*.48,5,'tip');
      disc(snow,0,4.64+j*2,0,2.86-j*.48,4.62,'tip');
      for(let b=0;b<4;b++){
        const t=b*1.57+j,w=2.4-j*.36;
        put('rock',snow,w*.61*Math.cos(t),3+j*2,w*.61*Math.sin(t),w*.59,.74,w*.44,-t,0,-.5);
      }
    }
  }
  finish();
  return skyFalls(group,H,hash,live);
}

// Level the original residential rings, keeping the sled track between them.
const pads=[[-39,56,0,6],[-14,58],[30,24],[-30,-40],[56,-8],[-50,70],[82,22],[-80,40],[22,80],[-72,-30,0,9],[78,-42,0,10]]
  .map(([x,z,,r=5])=>({x,z,r,h:slope(x,z)}));
export function mountainside(x,z){
  const r=Math.hypot(x,z);
  let y=slope(x,z);
  for(const [count,radius,offset] of [[16,78,0],[20,102,.21]]){
    if(Math.abs(r-radius)>9)continue;
    const step=2*Math.PI/count;
    const a=Math.round((Math.atan2(z,x)-offset)/step)*step+offset;
    const u=radius*Math.cos(a),v=radius*Math.sin(a);
    const d=Math.hypot(x-u,z-v);
    y=T.MathUtils.lerp(slope(u,v),y,ease(4.3,9,d));
  }
  for(const p of pads){
    if(Math.abs(x-p.x)>p.r+5||Math.abs(z-p.z)>p.r+5)continue;
    const d=Math.hypot(x-p.x,z-p.z);
    if(d<p.r+5)return T.MathUtils.lerp(p.h,y,ease(p.r,p.r+5,d));
  }
  return y;
}
export function snowShade(x,z){
  let shade=1;
  for(const p of pads){
    if(p.r>5||Math.abs(x-p.x)>10||Math.abs(z-p.z)>10)continue;
    shade=Math.min(shade,.45+.55*ease(2,8,Math.hypot(x-p.x+1,z-p.z+1)));
  }
  return shade;
}

export function peak({group,H,colliders,platforms,spots,props,hash}){
  const {frame,put,disc,box,finish}=workshop(group,'Beacon ridge');
  const base=H(0,-58);
  frame(0,base,-58);
  const radius=h=>13.4-.33*h;
  // Fractured ribs of blue schist taper into the snow crown.
  const pos=[],colors=[];
  const point=(i,j)=>{
    i%=40;
    const a=i*Math.PI/20,h=j*3;
    const r=radius(h)+(.4+hash(i,22)*.65)*Math.sin(i*2.2)+hash(i,j)*.54;
    return [r*Math.cos(a),h+(j===8?0:hash(i,j)*1.9-1.7),r*Math.sin(a)];
  };
  for(let i=0;i<40;i++)for(let j=0;j<8;j++){
    const a=point(i,j),b=point(i+1,j),c=point(i,j+1),d=point(i+1,j+1);
    pos.push(...a,...c,...b,...c,...d,...b);
    const tone=new T.Color(0x394d6c).lerp(new T.Color(0x9bb8d9),.25*hash(i,j)+.42*hash(i,12));
    if(j>5-hash(i,34)*2)tone.lerp(new T.Color(snow),.83);
    for(let k=0;k<6;k++)colors.push(tone.r,tone.g,tone.b);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const crag=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));
  crag.position.set(0,base,-58);group.add(crag);
  for(let h=0;h<24;h++)colliders.push({x:0,z:-58,r:radius(h),top:base+h+.6});
  const ledges=props.ledges=[];
  let a=Math.PI/2;
  for(let k=0;k<20;k++){
    const h=1.1+1.18*k,r=radius(h)+1.91;
    if(k)a+=4.35/(r+.3);
    const x=r*Math.cos(a),z=r*Math.sin(a);
    frame(x,base+h,z-58,Math.PI/2-a);
    put('rock',slate,0,-2.39,-1.88,2.72,2.75,3.16,0,-.38);
    put('rock',ice,0,-.88,-.58,2.58,.94,2.82);
    put('round',snow,0,-.17,-.27,2.26,.34,2.42);
    for(let j=0;j<4;j++)put('tip',ice,j*.49-.84,-.83,1.8,.17,1+hash(j,k),.17,0,Math.PI);
    if(k%3===0){
      disc(wood,0,.61,1.76,.096,1.39);
      disc(light,0,1.41,1.76,.21,.42,'pane');
      disc(blue,0,1.73,1.76,.31,.24,'tip');
    }
    const step={x,z:z-58,y:base+h,r:2.17};
    // Three broad treads join each pair of landings. Their surfaces and
    // collision rectangles use the same orientation and dimensions.
    const count=k?3:10;
    const prev=ledges.at(-1)??{x:0,z:-34.15,y:H(0,-34.15)};
    const angle=Math.atan2(step.x-prev.x,step.z-prev.z);
    const sn=Math.sin(angle),cs=Math.cos(angle);
    for(let j=0;j<count;j++){
      const distance=2.43+(count-1-j)*.67,top=prev.y+(step.y-prev.y)*(j+1)/(count+1);
      const px=step.x-sn*distance,pz=step.z-cs*distance;
      frame(px,top,pz,angle);
      box(ice,0,-.26,0,2.78,.48,.69);
      box(snow,0,-.051,0,2.84,.102,.69);
      platforms.push({x:px,z:pz,y:top,width:1.42,depth:.345,sn,cs,reach:1.6});
    }
    platforms.push(step);ledges.push(step);
  }
  frame(0,base,-58);
  disc(snow,0,24,0,6.6,.9);
  disc(ice,0,24.42,0,4.25,.15);
  disc(blue,0,24.5,0,3.56,.08);
  put('rim',gold,0,24.54,0,3.15,3.15,.42,0,Math.PI/2);
  // Crescent of natural ice behind the flame leaves the landing clear.
  for(let j=-4;j<=4;j++){
    const t=j*.34,h=5.95-Math.abs(j)*.87;
    frame(4.57*Math.sin(t),base+24.45,-58-4.57*Math.cos(t),-t);
    put('leaf',j%2?ice:0xb2efff,0,h*.37,0,.91,.65*h,.83,0,-.19);
    put('leaf',0x649cc8,.26,h*.19,.4,.49,.46*h,.46,0,-.23);
    put('rock',snow,0,.09,.1,1.17,.49,1.13);
  }
  spots.summit={x:0,z:-58,y:base+24.45};
  const last=ledges.at(-1);
  const exitAngle=Math.atan2(last.x,last.z+58);
  const sn=Math.sin(exitAngle),cs=Math.cos(exitAngle);
  frame(6.94*sn,base+24,-58+6.94*cs,exitAngle);
  box(snow,0,-.18,0,3,.36,1.1);
  platforms.push({x:6.94*sn,z:-58+6.94*cs,y:base+24,width:1.5,depth:.55,sn,cs});
  platforms.push({...spots.summit,r:6.6});
  spots.summitFoot={x:0,z:-41};
  finish();
}

export function winterQuarter(group,H,colliders,hash){
  const {frame,put,disc,box,beam,finish}=workshop(group,'Snowberry lane');
  // The Hall of Everfrost. The main portal looks east towards Keeper Hollis.
  frame(-45,H(-45,6),6,Math.PI/2);
  const pearl=0xd6f4ff,azure=0x418bb3,midnight=0x203d74;
  function pinnacle(x,z,h,r){
    disc(pearl,x,h/2,z,r,h);
    for(const a of [0,1,2,3,4,5,6,7]){
      const t=a*Math.PI/4,u=x+r*Math.sin(t),v=z+r*Math.cos(t);
      put('window',a%2?0x8feaff:0xffd998,u,.69*h,v,.34*r,.26*h,.12*r,t);
      put('leaf',azure,u,.84*h,v,.22*r,.07*h,.17*r,t);
      box(azure,u,.31*h,v,.13*r,.56*h,.15*r,t);
    }
    for(const [f,c,w] of [[.1,azure,1.13],[.51,gold,1.04],[.54,ice,1.12],[.91,azure,1.16],[.95,gold,1.18],[1,snow,1.29]]){
      disc(c,x,h*f,z,r*w,r*.17);
    }
    disc(midnight,x,h+r*.65,z,r*1.29,1.4*r,'tip');
    disc(azure,x,h+1.73*r,z,r,3.69*r,'tip');
    disc(ice,x,h+2.58*r,z,r*.61,2.32*r,'tip');
    disc(snow,x,h+3.12*r,z,r*.35,1.56*r,'tip');
    disc(gold,x,h+3.91*r,z,.07*r,1.12*r);
    put('leaf',light,x,h+4.54*r,z,.18*r,.36*r,.18*r);
  }
  box(azure,0,.19,0,12.7,.86,17.6);
  box(ice,0,4,0,11,7.6,16);
  box(pearl,0,7.89,0,11.76,.56,16.55);
  box(midnight,0,8.46,0,9.88,.91,14);
  box(snow,0,9,0,10.26,.33,14.32);
  pinnacle(0,-2,15,2.75);
  pinnacle(0,5,11.75,2.21);
  for(const s of [-1,1]){
    pinnacle(4.25*s,-6,10,1.83);
    pinnacle(4.59*s,1,8.5,1.42);
    pinnacle(4.56*s,7,7.9,1.48);
    for(let j=-6;j<=6;j+=3){
      box(pearl,5.53*s,4,j,.61,8,.42);
      if(j===6)continue;
      put('window',0x8cf7ff,5.54*s,4.25,j+1.5,.1,4.72,1.66);
      box(azure,5.64*s,4.25,j+1.5,.16,4.94,.12);
      box(gold,5.64*s,5.42,j+1.5,.16,.11,1.85);
    }
    box(pearl,2.53*s,3.2,8.13,.86,6.4,1.15);
    box(azure,2.53*s,3.2,8.75,.31,6.3,.13);
    disc(gold,2.53*s,6.25,8.12,.69,.24);
    disc(ice,2.53*s,7.82,8.12,.71,3.02,'tip');
    put('lantern',light,2.53*s,3.15,8.99,.21,.43,.19);
    box(midnight,s*.99,2.3,8.22,1.95,4.6,.51);
    box(azure,s*.99,2.31,8.5,1.51,4.27,.1);
    put('leaf',ice,s*.99,2.91,8.57,.51,1.25,.09);
    put('lantern',gold,s*.33,1.96,8.65,.15,.15,.15);
    beam(pearl,[0,10.76,8.22],[s*3.48,6.18,8.22],.32);
    beam(gold,[0,10.21,8.56],[s*3.12,6.14,8.56],.092);
    for(let j=0;j<6;j++)box(ice,s*(1.41-j*.22),6.64+j*.59,8.04,2.92-j*.44,.65,.48);
  }
  put('round',midnight,0,4.68,8.18,2.09,.64,2.09,0,Math.PI/2);
  for(let j=-6;j<=6;j++){
    const t=j*Math.PI/13;
    box(j%2?pearl:ice,2.19*Math.sin(t),4.51+2.19*Math.cos(t),8.55,.51,.39,.4,0,0,-t);
  }
  put('rim',gold,0,7.91,8.73,1.03,1.03,1.34);
  put('lantern',0xbfffff,0,7.91,8.67,1.05,1.05,.11);
  for(let j=0;j<6;j++)beam(azure,[0,7.91,8.84],[.89*Math.cos(j*Math.PI/3),7.91+.89*Math.sin(j*Math.PI/3),8.84],.061);
  for(let j=0;j<3;j++)box(j===1?ice:pearl,0,.23-j*.12,8.89+j*.52,5+j*.62,.29,.69);
  // Snow-laden boughs.
  function fir(x,z,size){
    frame(x,H(x,z)-.35,z,x,size);
    disc(wood,0,2,0,.39,5);
    for(let j=0;j<6;j++){
      const w=2.68-j*.37,h=2.18+j*1.24;
      disc(0x15494e,0,h+.5,0,w,3.12,'tip');
      disc(snow,0,h+.91,0,w*.94,2.74,'tip');
      for(let k=0;k<7;k++){
        const a=k*.898+j*.67,u=w*Math.cos(a),v=w*Math.sin(a);
        put('rock',snow,u*.63,h+.03,v*.63,w*.43,.46,w*.26,-a,0,-.37);
      }
    }
    colliders.push({x,z,r:.52*size});
  }
  fir(-7,33,.85);
  for(const [x,z] of [[-21,48],[-32,31],[-22,16],[22,37],[22,20],[8,4],[-6,-6],[-29,-15],[-24,-33],[-19,-43],[11,-40],[45,-43],[52,-35],[54,-16],[63,2],[-56,28],[-56,-24],[-43,-43],[26,-60],[19,-60],[-22,-62],[-34,-54],[-43,-70],[46,-65],[55,-65],[-64,36],[-37,75],[65,31],[61,55],[56,72]]){
    fir(x,z,.56+hash(x,z)*.73);
  }
  // A split wall of glacial stone, open towards the lake and the race route.
  frame(78,H(78,-42),-42,-1.07);
  for(let j=0;j<15;j++){
    const a=.96+j*.38;
    if(a>5.36)break;
    const x=10*Math.sin(a),z=10*Math.cos(a),h=6+hash(j,5)*4;
    put('rock',slate,x,h*.33,z,3.26,h*.83,3.4,a);
    put('rock',snow,x,h*1.08,z,3.37,1.74,3.49,a);
    put('leaf',ice,.79*x,3,.79*z,1.42,h*.73,1.49,a);
  }
  put('rock',0x749cb6,0,9,-1,12,3.18,12);
  put('rock',snow,0,11,-1,12.4,3,12.2);
  for(let j=-5;j<=5;j++)put('tip',ice,j,7,8-Math.abs(j)*.29,.41,1.8+hash(j,2)*3,.41,0,Math.PI);
  // Drifts tucked against the lower outcrops of the beacon.
  for(let j=0;j<53;j++){
    const a=j*2.4,r=13.31+hash(j,2)*1.5;
    if(Math.cos(a)>.54||Math.cos(a)<-.82)continue;
    const x=r*Math.sin(a),z=-58+r*Math.cos(a);
    frame(x,H(x,z),z,a);
    const h=1+hash(j,8)*3.8;
    put('rock',slate,0,0,0,2.7,h,2.23);
    put('rock',snow,0,h*.67,0,2.74,h*.42,2.24);
  }
  finish();
}

// Individual voussoirs follow the dome profile. The darker inner shell shows
// only in the recessed joints, with no transparent faces to sort at night.
export function iceHomes(group){
  const shapes={};
  const profile=[[-.45,3.46],[.58,3.54],[1.27,3.5],[1.96,3.41],[2.63,3.26],[3.28,3.01],[3.89,2.63],[4.42,2.11],[4.83,1.45],[5.05,.69],[5.13,.02]];
  const rings=profile.map(([y,r],i)=>new T.Vector2(r*.957,y));
  shapes.shell=new T.LatheGeometry(rings,32);
  const rows=profile.slice(1).map(([y,r],j)=>{
    const [bottom,b]=profile[j],n=Math.max(5,Math.round(4.48*b));
    const a=2*Math.PI/n,gap=.028/b;
    const corners=[[b-.28,bottom],[b,bottom+.018],[r,y-.018],[r-.28,y],[b-.28,bottom]];
    shapes['block'+j]=new T.LatheGeometry(corners.map(v=>new T.Vector2(...v)),3,gap/2,a-gap);
    return {n,a};
  });
  const {frame,put,disc,box,beam,finish}=workshop(group,'Ice cottages',shapes);
  const blocks=[0x81bddc,0x9fd6ef,0xa1cce6,0xafdff3,0xbfe8f6,0x9bcbe4];
  function cottage(x,y,z,r,k,face=Math.atan2(-x,-z)){
    const scale=r/3.5;
    frame(x,y,z,face,scale);
    put('shell',0x46789c,0,0,0,1,1,1);
    rows.forEach(({a,n},j)=>{
      for(let i=0;i<n;i++){
        const tone=blocks[(i*7+j*3+k)%blocks.length];
        put('block'+j,j>=8?snow:tone,0,0,0,1,1,1,a*(i+.5*(j%2)));
      }
    });
    const trim=[0x32617d,0x226967,0x344979,0x536695][k%4];
    // Arched, recessed entry under a short vaulted snow porch.
    box(trim,0,1.03,3.68,1.88,2.12,.92);
    put('round',trim,0,2.07,3.68,.94,.92,.94,0,Math.PI/2);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)box(j%2?snow:0xc5e6f2,s*1.15,.25+j*.52,3.59,.48,.5,1.27);
      box(gold,s*.8,1.09,4.16,.05,1.98,.045);
      put('lantern',gold,s*.15,1,4.18,.093,.093,.084);
      box(0x294258,s*.024,1.43,4.16,.04,2.85,.028);
    }
    for(let j=-4;j<=4;j++){
      const a=j*Math.PI/9;
      box(j%2?snow:0xb2dbef,1.15*Math.sin(a),2.07+1.15*Math.cos(a),3.59,.378,.49,1.31,0,0,-a);
    }
    put('lantern',light,0,2.05,4.18,.42,.42,.06);
    put('rim',gold,0,2.05,4.22,.41,.41,.53);
    put('leaf',gold,0,3.21,4.27,.19,.32,.08);
    for(const a of [-2.26,-.84,.84,2.26]){
      const t=face+a;
      frame(x+3.37*scale*Math.sin(t),y,z+3.37*scale*Math.cos(t),t,scale);
      put('round',trim,0,1.99,0,.75,.53,.75,0,Math.PI/2);
      put('lantern',0xffcc7a,0,1.99,.29,.67,.67,.08);
      put('rim',snow,0,1.99,.31,.69,.69,1.15);
      box(trim,0,1.99,.38,.074,1.29,.061);
      box(trim,0,1.99,.38,1.29,.074,.061);
      box(snow,0,1.26,.19,1.38,.14,.6);
    }
    frame(x,y,z,face,scale);
    const sx=k%2?1.6:-1.6;
    disc(slate,sx,4.93,-.9,.36,1.93);
    disc(trim,sx,5.83,-.9,.48,.26);
    disc(snow,sx,6,-.9,.49,.13);
    for(let j=0;j<14;j++){
      const a=.61+j*.39;
      put('rock',snow,3.32*Math.sin(a),.1,3.32*Math.cos(a),.88,.28+.21*Math.sin(j)**2,.71,a);
    }
  }
  return {cottage,finish};
}

// Ice veins, tiny air bubbles and overlapping skate cuts are baked once.
function lakeMap(hash){
  const c=document.createElement('canvas');
  c.width=c.height=1024;
  const g=c.getContext('2d');
  g.translate(512,512);
  const wash=g.createRadialGradient(50,23,28,0,0,512);
  for(const [stop,color] of [[0,'#28678e'],[.46,'#439bb9'],[.72,'#7bcadd'],[.91,'#a4dfeb'],[1,'#e9fcff']])wash.addColorStop(stop,color);
  g.fillStyle=wash;g.fillRect(-512,-512,1024,1024);
  for(let i=0;i<68;i++){
    const x=hash(i,3)*960-480,y=hash(i,5)*960-480;
    const halo=g.createRadialGradient(x,y,1,x,y,94+hash(i,8)*128);
    halo.addColorStop(0,i%2?'#77fff445':'#3c539535');halo.addColorStop(1,'#64ecff00');
    g.fillStyle=halo;g.fillRect(-512,-512,1024,1024);
  }
  for(let i=0;i<35;i++){
    g.save();g.rotate(i*2.4);
    g.strokeStyle='#ecffff91';g.lineWidth=1.7;
    let x=510,y=0;
    g.beginPath();g.moveTo(x,y);
    for(let j=0;j<3+i%7;j++){
      x-=11+hash(i,j)*31;y+=(hash(j,i+1)-.5)*54;
      g.lineTo(x,y);
      if(j%3===1){g.lineTo(x-13,y+22);g.lineTo(x-48,y+31);g.moveTo(x,y)}
    }
    g.stroke();g.restore();
  }
  for(let i=0;i<72;i++){
    g.strokeStyle='#defdff47';g.lineWidth=.92;
    g.beginPath();g.ellipse(hash(i,3)*400-200,hash(i,7)*400-200,130+hash(i,9)*161,59+i*1.34,i*.61,0,1+hash(i,13)*3);
    g.stroke();
  }
  for(let j=0;j<1200;j++){
    g.fillStyle='#e2ffff92';g.beginPath();
    g.arc(990*hash(j,31)-495,990*hash(j,33)-495,.38+hash(j,37)**6*2,0,Math.PI*2);g.fill();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function frozenLake(group,H,hash,live){
  const {frame,put,disc,finish}=workshop(group,'Lake shore');
  const level=H(36,-24);
  const surface=new T.CircleGeometry(14.55,120);
  const p=surface.attributes.position;
  for(let i=1;i<p.count;i++){
    const a=Math.atan2(p.getY(i),p.getX(i));
    const f=1+.043*Math.sin(5*a)+.021*Math.sin(9*a);
    p.setXY(i,p.getX(i)*f,p.getY(i)*f);
  }
  const lake=new T.Mesh(surface,new T.MeshStandardMaterial({map:lakeMap(hash),roughness:.27,metalness:.09,emissive:0x0a2d4b,emissiveIntensity:.55}));
  lake.rotation.x=-Math.PI/2;
  lake.position.set(36,level+.08,-24);
  group.add(lake);
  iceMirror(group,surface,level);
  for(let i=0;i<100;i++){
    const a=i*Math.PI/50,r=15.23-.63*Math.sin(5*a)-.31*Math.sin(9*a);
    const x=36+r*Math.cos(a),z=-24+r*Math.sin(a);
    frame(x,H(x,z),z,-a);
    const height=.15+hash(i,17)*.62;
    put('rock',snow,0,0,0,.89+hash(i,8)*.48,height,1.49);
    if((i>47&&i<73)||(i>82&&i<94)||(i>10&&i<17)){
      const h=.65+hash(i,9)*1.71;
      put('rock',slate,1.15,.12,0,1.75,h,1.56);
      put('rock',snow,1.15,h*.76,0,1.63,h*.39,1.43);
      if(i%4===0)for(let j=0;j<3;j++){
        put('leaf',j===1?0x76d9eb:ice,-.22,.93,0,.33,1.1+hash(i,j)*1.26,.38,0,(j-1)*.42,-.21);
      }
    }
  }
  // Warm stone lamps mark the two open approaches.
  for(const i of [20,33,43,97]){
    const t=i*Math.PI/50,x=36+16.15*Math.cos(t),z=-24+16.15*Math.sin(t);
    frame(x,H(x,z),z,t);
    disc(slate,0,.38,0,.49,.85,'skirt');
    disc(blue,0,.89,0,.5,.19);
    disc(light,0,1.32,0,.29,.74,'pane');
    disc(slate,0,1.79,0,.64,.46,'tip');
    disc(snow,0,1.92,0,.54,.41,'tip');
  }
  frame(36,level,-24);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    put('rock',ice,1.1*Math.cos(a),.105,1.1*Math.sin(a),.16,.07+hash(i,2)*.09,.26,-a);
  }
  finish();
  const glints=new T.BufferGeometry(),xyz=[];
  for(let j=0;j<66;j++){
    const a=j*2.4,r=2+hash(j,7)*11.44;
    xyz.push(36+r*Math.cos(a),level+.112,-24+r*Math.sin(a));
  }
  glints.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  const gleam=new T.Points(glints,new T.PointsMaterial({color:0xc7ffff,size:.09,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  group.add(gleam);
  live.push(t=>{gleam.material.opacity=.48+.31*Math.sin(t*1.6)});
}

export function underIce(group,R){
  const {put,box,disc,beam,finish}=workshop(group,'Ice Crown');
  for(const r of [3,3.29,8,8.32]){
    put('rim',r%1?gold:ice,0,.032,0,r,r,.23,0,Math.PI/2);
  }
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    beam(0x67abc9,[3.32*Math.sin(a),.026,3.32*Math.cos(a)],[8*Math.sin(a),.026,8*Math.cos(a)],.048);
    put('leaf',blue,5.51*Math.sin(a),.032,5.51*Math.cos(a),.4,.034,1.76,a);
  }
  const z=3-R;
  for(let j=-4;j<=4;j++){
    const h=6.4-Math.abs(j)*.83;
    put('leaf',j%2?ice:0x509aca,.52*j,h*.34,z-1.16,.55,h*.64,.51,0,0,-j*.093);
  }
  for(let j=0;j<3;j++)box(j===1?gold:ice,0,.12+.18*j,z,4.82-j*.65,.24,3.45-j*.52);
  box(blue,0,1,z,2.47,.66,1.88);
  box(blue,0,2.08,z-.78,2.47,2.21,.46);
  for(const s of [-1,1]){
    box(gold,s*1.24,1.21,z,.31,.81,2);
    put('leaf',light,s*1.24,1.8,z+.84,.21,.41,.21);
  }
  put('rim',gold,0,3.79,z-.63,.82,.82,.93);
  put('leaf',light,0,3.79,z-.55,.32,.65,.32);
  finish();
}
