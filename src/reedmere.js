import * as T from 'three';

const tau=Math.PI*2, wood=0x78432a, bark=0x492c22, oak=0xb57942, gold=0xedb742,
  jade=0x246456, spruce=0x173e39, cream=0xffe0a0, light=0xffc55b;
const roofs=[0xc8872c,0x497e4b,0x317b72,0xd4aa49,0x99552b];
const leaves=[0x587931,0x96aa39,0x377047,0x97b95c,0x769547];

import {workshop as sceneryKit} from './sceneryKit.js';
function workshop(parent){
  const {frame,put,box,beam,disc,finish}=sceneryKit(parent);
  function lamp(x,y,z){
    disc(bark,x,y+.05,z,.26,.12);
    disc(light,x,y+.38,z,.205,.55,'pane');
    for(const s of [-1,1])box(wood,x+s*.19,y+.37,z+.06,.042,.6,.04);
    disc(jade,x,y+.76,z,.34,.31,'tip');
    disc(gold,x,y+.96,z,.056,.15);
  }
  function porthole(x,y,z,r,a=0){
    put('pane',light,x,y,z,r,.105,r,a,Math.PI/2);
    const X=x+.07*Math.sin(a),Z=z+.07*Math.cos(a);
    put('rim',gold,X,y,Z,r,r,r,a);
    box(bark,X,y,Z,r*1.91,.07,.09,a);
    box(bark,X,y,Z,.071,r*1.91,.09,a);
  }
  function cottage(x,y,z,r,i,angle=Math.atan2(-x,-z)){
    frame(x,y,z,angle,r/3);
    const roof=roofs[i%5], paint=[jade,0xab542e,0x316580,spruce,0x697331][i%5];
    disc(wood,0,.64,0,3.54,.31);
    disc(paint,0,.87,0,3.09,.32);
    disc([0xeec686,0xf4d99e,0xe3aa67][i%3],0,2.39,0,3,2.75);
    for(let j=0;j<12;j++){
      const a=(j+.5)*tau/12,X=Math.sin(a),Z=Math.cos(a);
      disc(bark,X*2.98,2.09,Z*2.98,.115,3.95,'pole');
      if(j%2)disc(wood,X*3.24,.19,Z*3.24,.16,1.12,'pole');
    }
    for(const h of [1.18,3.46,3.76])disc(wood,0,h,0,3.09,.14);
    for(let j=0;j<3;j++){
      const rad=4.05-j*1.09,Y=4.21+j*.97;
      disc(j===1?roof:wood,0,Y-.56,0,rad,.13);
      disc(roof,0,Y,0,rad,1.12,'skirt');
      for(let k=0;k<18;k++){
        const a=k*tau/18+j*.15;
        put('leaf',k%3?roof:oak,Math.sin(a)*(rad-.09),Y-.5,Math.cos(a)*(rad-.09),.29,.43,.12,a,-.78);
      }
    }
    disc(paint,0,7.05,0,1.23,.99,'tip');
    disc(gold,0,7.63,0,.118,.37);
    box(wood,-1.85,5.66,-.57,.62,2.61,.63);
    box(bark,-1.85,6.96,-.57,.8,.22,.8);
    for(const side of [-1,1]){
      for(const angle of [.52,1.57,2.62]){
        const a=angle*side;
        porthole(3.03*Math.sin(a),2.39,3.03*Math.cos(a),.53,a);
      }
      box(wood,side*.81,1.76,3,.14,2.04,.22);
      box(oak,side*1.61,1.58,2.75,1.06,.27,.47,side*.52);
      for(let j=-1;j<=1;j++)put('rock',j?0xe98649:gold,side*1.61+j*.32,1.81,2.79-side*j*.18,.21,.21,.2);
    }
    box(paint,0,1.66,3,1.49,1.81,.14);
    put('round',paint,0,2.51,3,.75,.14,.75,0,Math.PI/2);
    porthole(0,2.48,3.12,.32);
    put('rock',gold,.45,1.6,3.12,.09,.09,.09);
    box(paint,0,3.32,3.39,2.44,.16,1.28,0,.21);
    for(let j=0;j<4;j++)box(j%2?oak:wood,0,.66-j*.192,3.49+j*.375,1.93,.25,.48);
    if(i%2)lamp(-1.35,.79,3.22);
    // Woven reed bindings and a little wind pennant.
    for(const h of [.73,1.19,3.57])disc(gold,0,h,0,h<1?3.56:3.11,.054);
    if(i%3===0){
      disc(bark,0,8,0,.05,1.19);
      box(paint,.44,8.34,0,.91,.46,.04);
      box(gold,.22,8.34,.028,.08,.46,.022);
    }
  }
  return {put,box,disc,beam,lamp,porthole,frame,cottage,finish};
}

export function reedNeighborhood(group){
  const {cottage,finish}=workshop(group);
  return {cottage,finish};
}

export function buildHarbor({group,H,docks,colliders,hash,live}){
  const {put,box,disc,beam,frame,cottage,lamp,porthole,finish}=workshop(group);
  const circle=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];
  // Stone breakwater and tall, ribbed lighthouse with two gallery decks.
  disc(0x857767,0,.35,0,7.35,.66);
  disc(0x899948,0,.63,0,6.96,.14);
  for(let i=0;i<46;i++){
    const [x,z]=circle(i*tau/46,6.93);
    if(z>0&&Math.abs(x)<3.3)continue;
    put('rock',i%3?0x7b7c71:0xb0a184,x,.43,z,.68+hash(i,13),.38+hash(i,12)*.5,1.16,i);
  }
  disc(wood,0,1.02,0,3,.67);
  for(let j=0;j<6;j++){
    const h=1.3+j*2.44,r=2.51-.18*j;
    disc(j%2?0xf2d398:0xead29d,0,h+1.22,0,r,2.48);
    disc(j%2?jade:wood,0,h,0,r+.14,.24);
    for(let k=0;k<8;k++){
      const a=k*tau/8, [x,z]=circle(a,r);
      disc(wood,x,h+1.22,z,.105,2.54,'pole');
      if(j&&k%2===0){
        const angle=a+.38,[u,v]=circle(angle,r+.03);
        porthole(u,h+1.17,v,.42,angle);
      }
    }
  }
  box(jade,0,2.2,2.52,1.8,2.26,.16);
  porthole(0,2.81,2.65,.49);
  for(const s of [-1,1])lamp(s*1.49,1.36,2.08);
  for(const [y,r] of [[7.4,3.23],[16.3,2.93]]){
    disc(spruce,0,y-.31,0,r,.5);
    disc(gold,0,y,0,r+.05,.13);
    for(let i=0;i<16;i++){
      const a=tau*i/16,[x,z]=circle(a,r-.1),[u,v]=circle(a+tau/16,r-.1);
      disc(wood,x,y+.49,z,.069,1,'pole');
      beam(gold,[x,y+.98,z],[u,y+.98,v],.069);
      if(i%2===0)beam(wood,[x*.56,y-1.45,z*.56],[x,y-.29,z],.115);
    }
  }
  for(let i=0;i<8;i++){
    const [x,z]=circle(i*tau/8,1.63);
    disc(wood,x,18,z,.115,3.31);
  }
  disc(jade,0,19.63,0,2.64,.29);
  disc(gold,0,19.83,0,2.72,.14);
  disc(jade,0,20.62,0,2.66,1.55,'skirt');
  disc(spruce,0,22,0,1.89,1.8,'tip');
  disc(gold,0,23,0,.08,1.95);
  box(0xf9bd37,.83,23.58,0,1.72,.69,.079);
  box(jade,1.13,23.58,.047,.24,.69,.023);

  // Replace exposed corners and floating planks with timber bearers,
  // rope rails, capped pilings and warm marker lamps.
  for(const d of docks){
    const along=d.z1-d.z0>d.x1-d.x0;
    const len=along?d.z1-d.z0:d.x1-d.x0,width=along?d.x1-d.x0:d.z1-d.z0;
    frame((d.x0+d.x1)/2,d.y,(d.z0+d.z1)/2,along?0:Math.PI/2);
    const count=Math.ceil(len/.66);
    for(let i=0;i<count;i++){
      const z=-len/2+(i+.5)*len/count;
      box([oak,0xb17b50,0xc18c54,0x996139][i%4],0,-.105,z,width,.21,len/count-.026);
      for(const s of [-1,1])disc(bark,s*(width/2-.34),.003,z,.045,.015,'pole');
    }
    const n=Math.ceil(len/4.6);
    for(const s of [-1,1]){
      const x=s*(width/2-.08);
      box(bark,x,-.27,0,.26,.27,len);
      for(let j=0;j<=n;j++){
        const z=(j/n-.5)*(len-.3);
        disc(wood,x,-.25,z,.18,2.78);
        disc(gold,x,1.02,z,.196,.09);
        disc(jade,x,1.18,z,.215,.19);
        if(j===0||j===n||j%3===0)lamp(x,1.29,z);
        if(!j||n<2)continue;
        const step=(len-.3)/n;
        for(let k=0;k<5;k++){
          const knot=t=>[x,.84-.34*Math.sin(t*Math.PI),z-step+t*step];
          beam(0xd1a56a,knot(k/5),knot((k+1)/5),.045);
        }
      }
    }
  }
  frame();
  // Lantern arch framing the approach, with a clear central sightline.
  for(const s of [-1,1]){
    disc(wood,s*2.9,2.78,52,.24,5.66);
    disc(jade,s*2.9,5.85,52,.49,.81,'tip');
    lamp(s*2.9,6.23,52);
    beam(wood,[s*2.9,3.58,52],[s*1.55,5,52],.16);
    beam(wood,[s*2.9,5.2,52],[s*5,5.2,52],.13);
    disc(wood,s*4.51,4.72,52,.044,.94);
    lamp(s*4.51,3.39,52);
    for(let i=0;i<4;i++)disc(gold,s*2.9,1.1+i*.13,52,.25,.064);
  }
  box(jade,0,5.16,52,6.4,.32,.48);
  box(gold,0,5.38,52,6.85,.115,.58);
  for(let i=-4;i<=4;i++){
    const h=4.54+.03*i*i;
    beam(bark,[i*.62,h,52.3],[(i+1)*.62,4.54+.03*(i+1)**2,52.3],.035);
    put('tip',i%2?gold:jade,i*.62,h-.32,52.3,.24,.64,.049,0,Math.PI);
  }

  for(let i=0;i<10;i++){
    const a=i*tau/10+.3;
    if(Math.abs(Math.cos(a))<.25&&Math.sin(a)>0)continue;
    const x=Math.cos(a)*58,z=Math.sin(a)*58;
    cottage(x,H(x,z),z,3,i);
    colliders.push({x,z,r:3.51});
  }

  const curtains=willowCurtains(group);
  const groves=group.userData.willows=[];
  const sites=[[-13,50],[14,49],[44,17],[-40,-31],[33,-39],[-51,7]];
  for(let i=0;i<30;i++)sites.push(circle(i*2.4,i<15?63:105));
  for(const [i,[x,z]] of sites.entries()){
    if((z>0&&Math.abs(x)<12)||Math.hypot(x+46,z-82)<16||
      groves.some(o=>Math.hypot(x-o.x,z-o.z)<10)||
      colliders.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+3.4))continue;
    const y=H(x,z),scale=.93+hash(i,47)*.52;
    groves.push({x,y,z,scale});
    frame(x,y,z,0,scale);
    for(let j=0;j<6;j++){
      const [u,v]=circle(j*tau/6,1.52);
      beam(wood,[u,0,v],[0,1.45,0],.24);
    }
    beam(bark,[0,-.27,0],[.31,2.74,-.18],.61);
    beam(wood,[.31,2.49,-.18],[-.25,5.12,0],.46);
    for(let b=0;b<8;b++){
      const a=b*tau/8+hash(i,b)*.27,dx=Math.cos(a),dz=Math.sin(a);
      const r=3.7+hash(i+11,b)*1.5,h=6.3+hash(i,b)*2;
      const limb=(d,H)=>[dx*d,H,dz*d];
      beam(wood,[0,3.14,0],limb(1.87,h-1.25),.26);
      beam(wood,limb(1.87,h-1.25),limb(r,h-.4),.16);
      put('rock',leaves[(i+b)%5],...limb(r*.6,h),2.6,1.42,2.55,a);
      for(let j=0;j<11;j++){
        const seed=i*107+b*11+j,angle=a+(j-5)*.078;
        const reach=r+(hash(seed,12)-.5)*1.51;
        const start=h+.3+hash(seed,21)*.6;
        const length=start-(.64+hash(seed,31)*2.98);
        curtains.strand([x,y,z],scale,angle,reach,start,length,seed);
      }
    }
    put('rock',0x83a63e,0,8.05,0,3.35,1.74,3.25);
    colliders.push({x,z,r:.63});
  }
  live.push(curtains.finish());
  frame();
  // Small groups leave wide launch lanes between reed beds.
  for(let i=0;i<128;i++){
    const a=hash(i,77)*tau,r=43+hash(i,82)*7,[x,z]=circle(a,r);
    if((Math.abs(x)<6&&z>0)||(x>0&&Math.abs(z-23.5)<4))continue;
    frame(x,Math.max(.12,H(x,z)),z,a);
    for(let j=0;j<7;j++){
      const u=hash(i,j)*2-1,h=.6+hash(j,i)*2.32;
      put('leaf',leaves[(i+j)%5],u,h*.44,.24*Math.sin(j),.15,h*.58,.105,j,0,-u*.48);
      if(j%4===0){
        disc(0x67782d,u,h*.5,0,.037,h,'pole');
        disc(0x8d4523,u,h,0,.106,.54,'pole');
      }
    }
    if(i%3===0)put('rock',0x828671,0,0,.45,1.3,.57,.94,a);
  }
  for(let i=0;i<86;i++){
    const [x,z]=circle(i*2.4,12+hash(i,71)*32);
    if((Math.abs(x)<5&&z>30)||(x>14&&Math.abs(z-23.5)<3))continue;
    frame(x,.239,z,i,.59+hash(i,80)*.63);
    disc(0x42834f,0,0,0,.71,.036);
    disc(0x73a444,.68,0,.55,.48,.03);
    if(i%2)continue;
    for(let j=0;j<7;j++){
      const [u,v]=circle(j*tau/7,.23);
      put('leaf',j%2?0xffc3ba:0xffebe0,u,.168,v,.16,.29,.14,j*tau/7,.95);
    }
    put('rock',gold,0,.2,0,.15,.18,.15);
  }

  // Small stepped clinker hulls and triangular linen sails.
  for(const [x,z,a] of [[-4.4,40,-.15],[5.2,39,.21],[32,27,.97],[-30,-29,-1.2]]){
    frame(x,.18,z,a);
    for(let j=-3;j<=3;j++){
      const w=1.14-.085*j*j,h=.075*Math.abs(j);
      box(wood,0,h,j*.82,w*2,.31,.88);
      for(const side of [-1,1]){
        box(jade,w*side,h+.31,j*.82,.21,.59,.92,side*j*-.18);
        box(gold,w*side,h+.63,j*.82,.22,.08,.96,side*j*-.18);
      }
      if(j%2===0)box(oak,0,h+.43,j*.82,w*2,.17,.38);
    }
    disc(wood,0,2.77,-.34,.085,5.6,'pole');
    beam(wood,[0,1.25,-.34],[0,1.25,2.32],.08);
    put('sail',cream,0,1.3,-.34,1,3.75,2.55);
    beam(gold,[0,5.05,-.34],[0,1.3,2.21],.042);
    box(gold,0,5.36,.21,.085,.44,1.08);
    colliders.push({x,z,r:1.23});
  }
  frame();
  for(let i=0;i<210;i++){
    const [x,z]=circle(i*2.4,9+hash(i,45)*36);
    box(0x95d7c1,x,.218,z,.28+hash(i,4)*1.6,.009,.055,i*.001);
  }
  // Short highlights drift just above the lagoon without changing swim height.
  finish();
  const glints=new T.InstancedMesh(new T.BoxGeometry(1,.01,.055),new T.MeshBasicMaterial({color:0xb8ffec,transparent:true,opacity:.63}),90);
  const transform=new T.Object3D();
  const glintSites=Array.from({length:90},(_,i)=>circle(i*2.4,9+hash(i,33)*36));
  glints.frustumCulled=false;
  group.add(glints);
  live.push(t=>{
    glintSites.forEach(([x,z],i)=>{
      transform.position.set(x+.56*Math.sin(t+i),.228,z);
      transform.scale.x=.05+Math.sin(t*1.31+i)**4*1.5;
      transform.updateMatrix();glints.setMatrixAt(i,transform.matrix);
    });
    glints.instanceMatrix.needsUpdate=true;
  });
}

// Long, uneven sprays of narrow leaves hang from outward-curving limbs.
// One double-sided mesh carries the crown edges, with wind strongest at the tips.
function willowCurtains(parent){
  const positions=[],colors=[],bend=[],indices=[];
  function strand(origin,scale,angle,reach,top,len,seed){
    const cos=Math.cos(angle),sin=Math.sin(angle);
    const color=new T.Color([0x60902f,0x96b83e,0xabc952,0x769e37,0x4b832c][seed%5]);
    const [x,y,z]=origin;
    const radial=reach-1.35;
    const steps=12;
    let prior;
    for(let j=0;j<=steps;j++){
      const t=j/steps;
      const radius=radial+1.6*(1-Math.exp(-6*t))-.32*t+.115*Math.sin(seed+t*5);
      const offset=.18*Math.sin(t*5+seed);
      const h=top+.34*Math.sin(t*Math.PI*1.6)-len*t;
      const width=(.024+.125*(1-t))*(1+.31*Math.sin(seed+3*j))*(j===steps?.015:1);
      const shade=.74+.15*Math.cos(seed+t*5)+.24*(1-t);
      const start=positions.length/3;
      for(const side of [-1,0,1]){
        const w=offset+width*side,r=radius+(side===0?.066:0);
        positions.push(x+scale*(cos*r-sin*w),y+scale*(h-(side===0?0:.085)),z+scale*(sin*r+cos*w));
        const c=shade*(side===1?.79:1);
        colors.push(color.r*c,color.g*c,color.b*c);
        bend.push(scale*t*t);
      }
      if(j)for(let k=0;k<2;k++)indices.push(prior+k,start+k,start+k+1,prior+k,start+k+1,prior+k+1);
      prior=start;
      if(j===0||j===steps)continue;
      // Alternate long pointed blades along the stem, with a lifted center fold.
      const sign=(j+seed)%2?1:-1;
      const span=sign*(.21+.13*Math.sin(seed+j*2)+width);
      const end=.36+.24*(1-t);
      const base=positions.length/3;
      for(const [side,drop,ridge] of [[0,0,0],[.26,.42,.07],[1,1,.12],[.86,.39,.045]]){
        const w=offset+span*side,r=radius+ridge+.056;
        positions.push(x+scale*(cos*r-sin*w),y+scale*(h-drop*end),z+scale*(sin*r+cos*w));
        const bright=shade*(side<.5?1.16:1.41);
        colors.push(color.r*bright,color.g*bright,color.b*bright);
        bend.push(scale*t*t);
      }
      indices.push(base,base+1,base+2,base,base+2,base+3);
    }
  }
  function finish(){
    const geo=new T.BufferGeometry();
    for(const [key,data,size] of [['position',positions,3],['color',colors,3],['bend',bend,1]])
      geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
    geo.setIndex(indices);geo.computeVertexNormals();
    const wind={value:0};
    const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.wind=wind;
      shader.vertexShader='uniform float wind; attribute float bend;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',
        'vec3 transformed=position; transformed.xz+=bend*vec2(.24*sin(wind+position.z*.41),.13*cos(wind*.72+position.x*.55));');
    };
    const mesh=new T.Mesh(geo,mat);
    mesh.name='Weeping willow fronds';parent.add(mesh);
    return t=>{wind.value=t*1.14};
  }
  return {strand,finish};
}

// Floating markers share a hull. Only the lantern glass changes with progress.
let buoyBody;
function makeBuoy(){
  const g=new T.Group();
  const {disc,box,put,finish}=workshop(g);
  for(const [y,r,h,c] of [[.05,.57,.36,jade],[.25,.58,.08,gold],[.36,.49,.17,oak],
    [.5,.37,.12,cream],[.79,.15,.59,wood],[1.1,.33,.1,bark],[1.19,.32,.07,gold],
    [1.85,.36,.09,gold],[2.24,.048,.82,wood]])
    disc(c,0,y,0,r,h);
  disc(spruce,0,2,0,.42,.31,'tip');
  for(const s of [-1,1]){
    for(const d of [-1,1])disc(wood,s*.18,1.51,d*.18,.032,.66,'pole');
    box(cream,s*.32,.36,.32,.11,.18,.12);
  }
  put('tip',gold,.42,2.46,0,.24,.85,.05,0,0,-Math.PI/2);
  disc(gold,0,2.76,0,.07,.11);
  finish();
  return g;
}
export function buoyGate(parent,at,previous,live,race=false){
  const root=new T.Group();
  root.name=race?'Raft race markers':'Lagoon passage';
  root.position.set(at.x,.2,at.z);
  root.rotation.y=Math.atan2(previous.x-at.x,previous.z-at.z);
  root.visible=!race;
  parent.add(root);
  const lens=new T.MeshBasicMaterial({color:0x9ee6db});
  const lamps=[];
  buoyBody??=makeBuoy();
  for(const s of [-1,1]){
    const marker=buoyBody.clone();
    marker.position.x=s*(race?3.4:3);
    marker.rotation.y=s>0?Math.PI:0;
    const glass=new T.Mesh(new T.CylinderGeometry(.246,.207,.64,8),lens);
    glass.position.y=1.51;marker.add(glass);
    lamps.push(glass);
    root.add(marker);
  }
  let state;
  const phase=at.x*.71+at.z;
  live.push(t=>{
    if(!root.visible)return;
    root.children.forEach((m,i)=>{
      m.position.y=.067*Math.sin(1.58*t+phase+i*2);
      m.rotation.z=.046*Math.cos(1.39*t+phase+i);
    });
    if(state==='next')for(const glass of lamps)glass.scale.setScalar(1.07+.09*Math.sin(4*t));
  });
  return {...at,root,setState(next){
    if(state===next)return;
    state=next;
    lens.color.setHex(next==='next'?0xffbe24:next==='done'?0x54eb82:0x8bd9d7);
    for(const glass of lamps)glass.scale.setScalar(1);
  }};
}
