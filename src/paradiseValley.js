import * as T from 'three';
import {workshop} from './sceneryKit.js';
import {signTexture} from './signs.js';

const tau=Math.PI*2, sides=[-1,1], gold=0xf5b64e, ivory=0xffefc9, teak=0x613329;
const foliage=[0x146151,0x228556,0x58a440,0x98bd49];
const bloom=[0xf64961,0xff8853,0xffca50,0xf06799];
const rand=i=>T.MathUtils.euclideanModulo(Math.sin(i*78.233+1)*43758.5453,1);
const smooth=T.MathUtils.smoothstep;

// Folded, tapering leaves with serrated sides and a drooping tip.
function frond(){
  const vertices=[];
  const point=(k,s)=>{
    const t=k/20;
    return [s*Math.sin(Math.PI*t)**.64*(k%2?.128:.082),.38*t-.69*t*t-Math.abs(s)*.056*Math.sin(t*Math.PI),t];
  };
  for(let i=0;i<20;i++)for(const s of sides){
    const a=point(i,0),b=point(i,s),c=point(i+1,0),d=point(i+1,s);
    vertices.push(...(s>0?[...a,...c,...b,...b,...c,...d]:[...a,...b,...c,...b,...d,...c]));
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.computeVertexNormals();
  return g;
}

function terrain(Z,K,clock){
  const L=K.lagoon;
  function coast(x,z){
    const a=Math.atan2(z-L.z,x);
    return Math.hypot(x,z-L.z)-L.r-1.35*Math.sin(3*a)-.67*Math.sin(7*a+.4);
  }
  Z.height=(x,z)=>{
    const d=coast(x,z);
    const beach=.49+.16*Math.sin(x*.19)*Math.cos(z*.173);
    const hill=smooth(Math.hypot(x,z),49,65)*3.6;
    return T.MathUtils.lerp(-2.6,beach,smooth(d,-5,2.4))+hill;
  };
  Z.waterAt=(x,z)=>coast(x,z)<-.03&&Z.height(x,z)<-.03?0:null;
  const ground=new T.PlaneGeometry(152,152,210,210).rotateX(-Math.PI/2);
  const p=ground.attributes.position,colors=[];
  const lawns=K.shops.map(sh=>[sh.x,sh.z]);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),d=coast(x,z);
    p.setY(i,Z.height(x,z));
    const path=Math.min(Math.abs(r-35),Math.abs(d-7),z>4?Math.abs(x):100,
      ...lawns.map(([a,b])=>Math.hypot(x-a,z-b)));
    const lush=smooth(path+Math.sin(.6*x)+Math.cos(.5*z),3,9)*smooth(d,3,7);
    const c=new T.Color(0xe2aa80).lerp(new T.Color(0xffdfa1),smooth(d,-2,4))
      .lerp(new T.Color(0x73ab52),lush).lerp(new T.Color(0x236044),smooth(r,44,62))
      .multiplyScalar(.94+.06*Math.sin(x*.6+z*.41));
    colors.push(c.r,c.g,c.b);
  }
  ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals();
  Z.group.add(new T.Mesh(ground,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
  const water=new T.PlaneGeometry(39,39,96,96).rotateX(-Math.PI/2).translate(0,0,L.z);
  const w=water.attributes.position,tones=[];
  for(let i=0;i<w.count;i++){
    const x=w.getX(i),z=w.getZ(i),d=coast(x,z);
    const c=new T.Color(0x055380).lerp(new T.Color(0x13c5c3),smooth(d,-14,-4))
      .lerp(new T.Color(0x91f7d7),smooth(d,-5,0));
    tones.push(c.r,c.g,c.b);
  }
  water.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,transparent:true,opacity:.87,depthWrite:false});
  mat.onBeforeCompile=s=>{
    s.uniforms.tide=clock;
    s.vertexShader='uniform float tide; varying vec2 pool;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      pool=position.xz;
      transformed.y+=.038*sin(tide*1.6+pool.x*1.5)+.031*cos(tide+pool.y*1.9);`);
    s.fragmentShader='uniform float tide; varying vec2 pool;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float line=sin(pool.y*7.+sin(pool.x*3.+tide)+tide*2.)*cos(pool.x*1.7-tide*.6+sin(pool.y*2.));
      outgoingLight+=vec3(.65,.96,1.)*smoothstep(.84,1.,line)*.58;
      #include <opaque_fragment>`);
  };
  Z.group.add(new T.Mesh(water,mat));
  return coast;
}

function falls(group,kit,clock,glow){
  const {put,beam}=kit;
  const foam=[];
  for(let j=-3;j<=3;j++){
    const x=j*3.96,h=19+8*Math.cos(j*1.5)+j*.8;
    for(let i=0;i<4;i++){
      const z=-38+i*1.54,y=h-i*3.4;
      put('rock',i%2?0x62726b:0x495d60,x,y*.36,z,5.3,y*.69,5.3,j*.6);
      put('rock',foliage[(i+3+j)%4],x,y*.93,z,4.12,2.34,4.05,j);
      for(let k=-1;k<=1;k++)beam(0x3b863b,[x+k,y*.93,z+3],[x+k+.23,y*.93-3-rand(k+j)*5,z+3.46],.111);
    }
  }
  for(let j=0;j<80;j++){
    const x=rand(j+18)*32-16,z=-27+rand(j+32)*4;
    if(Math.abs(x)<3.4||Math.abs(Math.abs(x)-8)<2.18)continue;
    const h=rand(j+8)*2.64;
    put('rock',j%2?0x546b64:0x405768,x,.28,z,1.56,h+.53,1.34,j);
    put('rock',foliage[j%4],x,h+.34,z,1.32,.67,1.19,j);
    for(let k=0;k<3;k++)put('frond',foliage[k],x,h+.68,z,2,2,2,j+k*2,-.35);
  }
  for(const [x,h,width] of [[-8,13,4.2],[0,23,6.2],[8,15,3.8]]){
    for(const side of sides)for(let j=0;j<7;j++){
      const edge=x+side*(width*.55+rand(j)*1.14);
      put('rock',foliage[j%4],edge,h-.6-rand(j)*2,-32,2.28,2.27,2.18,j);
      beam(0x407447,[edge,h,-30.8],[edge+side*.4,h-4-rand(j)*4,-30.3],.093);
    }
    const g=new T.PlaneGeometry(1,1,24,40),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=.5-p.getY(i);
      p.setXYZ(i,x+width*u*(1+.32*v),h*(1-v)-.24,-32.5+8.7*Math.sqrt(v)+Math.sin(u*27)*.13);
    }
    const mat=new T.ShaderMaterial({uniforms:{time:clock},side:T.DoubleSide,transparent:true,depthWrite:false,
      vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float time; varying vec2 st;
      void main(){
        float v=sqrt(1.-st.y),u=st.x;
        float streak=.5+.5*sin(u*91.+sin(u*67.)*3.+v*9.);
        float foam=smoothstep(.36,.99,sin(v*28.-time*5.+sin(u*49.)*2.));
        vec3 c=mix(vec3(.08,.51,.69),vec3(.88,1.,1.),.26+.31*streak+.22*foam+.21*pow(v,6.));
        gl_FragColor=vec4(c,.84*smoothstep(0.,.07,min(u,1.-u)));
        #include <colorspace_fragment>
      }`});
    group.add(new T.Mesh(g,mat));
    for(let j=0;j<13;j++){
      const sp=glow(0xd8ffff,2+rand(j)*3,.53);
      sp.position.set(x+(rand(j+3)-.5)*width*1.28,.4,-24+rand(j)*1.8);
      group.add(sp);foam.push(sp);
    }
    for(let i=0;i<34;i++)put('rock',i%2?0xbefaff:0x7adee9,x+(rand(i)-.5)*width*1.36,.05,-24+rand(i+8)*1.4,.51,.15+rand(i)*.43,.49);
  }
  return t=>foam.forEach((sp,i)=>{
    const v=(t*.53+i*.618)%1;
    sp.position.y=.21+v*2.35;sp.material.opacity=.105*(1-v);
  });
}

function greenery(Z,K,kit,coast){
  const {put,beam}=kit;
  const safe=(x,z)=>coast(x,z)>3.3&&Math.abs(x)>4.8&&K.shops.every(sh=>Math.hypot(x-sh.x,z-sh.z)>8.5);
  for(let i=0;i<92;i++){
    const a=i*2.4,r=62+rand(i)*8,x=Math.sin(a)*r,z=Math.cos(a)*r,h=9+rand(i+7)*19;
    put('rock',i%2?0x4a6663:0x627671,x,h*.36,z,8,h*.76,9,a);
    for(let j=0;j<4;j++)put('rock',foliage[j],x+Math.sin(j*2)*4,h*.91+j,z+Math.cos(j*2)*4,6.7,4.6,6.5,a);
  }
  for(let i=0;i<115;i++){
    const a=i*2.4,r=20+rand(i)*39,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(!safe(x,z)||Math.abs(r-35)<2.6||Math.abs(coast(x,z)-7)<2.2)continue;
    const y=Z.height(x,z),h=6+rand(i+4)*6;
    let last=[x,y-.25,z];
    for(let j=1;j<=9;j++){
      const v=j/9,next=[x+Math.cos(i)*1.89*v*v,y+h*v,z+Math.sin(i)*v*v];
      beam(j%2?0x946541:0x815338,last,next,.4-.19*v);
      last=next;
    }
    for(let j=0;j<12;j++){
      const size=3.4+rand(i+j)*2.25;
      put('frond',foliage[j%4],...last,size,size,size,j*2.4+i,.42-j*.079);
    }
    for(const s of sides)put('rock',0x8c571e,last[0]+s*.28,last[1]-.27,last[2],.3,.35,.32);
    Z.colliders.push({x,z,r:.46});
  }
  for(let i=0;i<820;i++){
    const a=i*2.4,r=15+rand(i*3)*45,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(!safe(x,z)||Math.abs(r-35)<2.35||Math.abs(coast(x,z)-7)<1.86)continue;
    const y=Z.height(x,z),size=.47+rand(i+52)*.72;
    if(Math.sin(x*.48)+Math.cos(z*.41)<.05)continue;
    kit.frame(x,y,z,i*1.71,size);
    for(let j=0;j<6;j++)put('leaf',foliage[j%4],0,.42,0,.28,.77+rand(i)*.48,.21,j*1.05,-.88);
    for(let j=0;j<4;j++)put('frond',foliage[j],0,.48,0,1.59,1.59,1.59,j*1.67,-.45);
    for(let j=0;j<5;j++){
      const b=j*tau/5;
      put('rock',bloom[i%4],.22*Math.cos(b),1+.22*Math.sin(b),0,.19,.19,.14,b);
    }
    put('rock',gold,0,1,.13,.14,.14,.15);
    kit.frame();
  }
}

function bazaar(Z,kit,sh,face){
  const {put,box,disc,beam}=kit;
  const c=sh.roof;
  for(const s of sides){
    for(const z of [-2,2.49]){
      const x=s*3.17;
      disc(teak,x,2.22,z,.154,4.86);
      for(const y of [.34,3.52,4.18])disc(gold,x,y,z,.21,.16);
      disc(gold,x,4.82,z,.28,.61,'tip');
    }
    for(let j=0;j<4;j++)box(j%2?gold:c,s*2.91,2.17,-1.92,.57,3.78,.16,0,0,s*.063);
    disc(teak,s*2.66,3.48,2.83,.037,.81);
    put('lantern',0xffc85e,s*2.66,3.03,2.83,.31,.48,.31);
    for(const y of [2.67,3.41])disc(gold,s*2.66,y,2.83,.23,.125);
  }
  // Concave canvas slopes with a striped valance and brass tassels.
  for(const s of sides)for(let i=0;i<6;i++){
    const x=s*(i+.5)*.62,paint=i%3===2?ivory:c;
    const y=u=>4.02+2.26*(1-u)**2+.23*u;
    const a=y(i/6),b=y((i+1)/6);
    box(paint,x,(a+b)/2,.25,Math.hypot(.62,b-a)+.03,.093,6.24,0,0,s*Math.atan2(b-a,.62));
    beam(gold,[s*i*.62,a,3.4],[s*(i+1)*.62,b,3.4],.046);
    put('leaf',paint,x,(a+b)/2-.18,3.35,.42,.51,.084);
    put('rock',gold,x,(a+b)/2-.63,3.35,.061,.095,.061);
  }
  for(let i=-2;i<=2;i++){
    disc(pineColor(i),i*1.07,.55,2.54,.565,1.14);
    for(const y of [.19,.89])disc(teak,i*1.07,y,2.54,.59,.085);
  }
  box(teak,0,1.13,2.55,5.67,.178,1.35);
  box(c,0,1.25,2.58,5.48,.086,1.24);
  box(c,0,.76,3.19,4.93,1.01,.08);
  for(let i=-4;i<=4;i++)box(gold,i*.53,.75,3.25,.256,.256,.06,0,0,Math.PI/4);
  for(let k=-2;k<=2;k++){
    const x=k*1.04,z=2.59,y=1.32;
    const tint=[0x80dbfe,0x9570d6,0xf9ae44,0xec6353,0x56e6bd][k+2];
    if(sh.key==="weather"){
      disc(gold,x,y+.046,z,.34,.088);
      put('lantern',tint,x,y+.38,z,.305,.346,.305);
      disc(0x9ac7c8,x,y+.688,z,.129,.28);
      disc(teak,x,y+.85,z,.142,.113);
      put('rock',ivory,x+.16,y+.46,z+.21,.062,.09,.055);
    }else if(sh.key==="rocks"){
      put('rock',0x473952,x,y+.122,z,.44,.183,.417);
      for(let j=-1;j<=1;j++)put('leaf',tint,x+j*.194,y+.42,z,.177,j?.373:.61,.19,0,0,-j*.41);
    }else if(sh.key==="sweets"){
      disc(0xb27036,x,y+.083,z,.44,.21,'skirt');
      for(let j=0;j<7;j++)put('rock',[0x7bbe31,0xff4627,0x7656c9,0xed4780,0xa8de44][k+2],x+Math.sin(j*2.4)*.255,y+.26+j*.038,z+Math.cos(j*2.4)*.25,.183,.22,.183);
    }else if(sh.key==="hats"){
      disc(oakColor(k),x,y+.08,z,.467,.116);
      disc(oakColor(k),x,y+.255,z,.324,.329,'skirt');
      disc(tint,x,y+.169,z,.328,.097);
    }else if(sh.key==="camel"){
      for(let j=0;j<3;j++){
        box(j%2?c:tint,x,y+.097+j*.162,z,.94,.16,.89);
        for(const s of sides)box(ivory,x+s*.29,y+.097+j*.162,z+.455,.088,.14,.035);
      }
    }else{
      disc(gold,x,y+.27,z,.303,.475,'skirt');
      put('rim',gold,x,y+.58,z,.15,.15,.15);
      disc(teak,x,y+.125,z,.294,.053);
    }
  }
  const sign=new T.Mesh(new T.PlaneGeometry(5.18,.85),new T.MeshBasicMaterial({
    map:signTexture(sh.name,'wood',5.18/.85),toneMapped:false}));
  sign.position.set(sh.x+Math.sin(face)*3.51,Z.height(sh.x,sh.z)+3.89,sh.z+Math.cos(face)*3.51);
  sign.rotation.y=face;Z.group.add(sign);
  for(let j=-1;j<=1;j++)Z.colliders.push({x:sh.x+Math.sin(face)*2.4+Math.cos(face)*j*1.93,z:sh.z+Math.cos(face)*2.4-Math.sin(face)*j*1.93,r:1.01});
}
function pineColor(i){return i%2?0xa2572e:0x884428}
function oakColor(i){return i%2?0xb78039:0xe4b65c}

function sanctuary(Z,K,kit,glow){
  const {frame,put,box,beam,disc}=kit;
  const D=K.door;
  frame(D.x,Z.height(D.x,D.z),D.z,Math.PI);
  for(const s of sides){
    disc(0x956447,s*1.72,1.76,0,.421,3.73);
    for(const y of [.28,3.36])disc(gold,s*1.72,y,0,.59,.33);
    for(let i=0;i<6;i++)put('rock',foliage[i%4],s*(2.5+i*.63),1.1,0,1.82,3.3-i*.26,1.44,i);
  }
  for(let i=0;i<=16;i++){
    const a=i*Math.PI/16;
    box(i%2?0xc38d5b:0xf2c081,1.74*Math.cos(a),3.37+1.74*Math.sin(a),0,.81,.39,.91,0,0,a);
  }
  box(0x203946,0,1.68,-.1,3.12,3.44,.31);
  put('round',0x203946,0,3.21,-.1,1.52,.32,1.52,0,Math.PI/2);
  put('rim',gold,0,2.55,.129,1,1,1);
  put('lantern',0x59ffeb,0,2.55,.26,.31,.82,.21);
  Z.colliders.push({x:D.x,z:D.z+.54,r:1.07});
  Z.shopAt={};
  for(const sh of K.shops){
    const {x,z,key}=sh,face=Math.atan2(-x,-z),fx=Math.sin(face),fz=Math.cos(face),y=Z.height(x,z);
    const d=key==='wish'?3.71:4.76;
    Z.shopAt[key]={x:x+fx*d,z:z+fz*d,keeperAt:{x:x+fx*1.31,z:z+fz*1.31},face};
    frame(x,y,z,face);
    if(key!=='wish'){bazaar(Z,kit,sh,face);continue}
    // An open lotus basin, fluted columns and hanging chains of blossom.
    disc(0x816046,0,.17,0,2.75,.52);
    disc(0x317774,0,.63,0,2.31,.79);
    for(const h of [.42,1.03])disc(gold,0,h,0,2.44,.125);
    disc(0x39dbea,0,1.125,0,2.12,.076,'pane');
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      put('leaf',i%2?0xff7087:0xffac86,.51*Math.sin(a),1.43,.51*Math.cos(a),.36,.76,.25,a,.93);
      put('rock',ivory,2.24*Math.sin(a),1.17,2.24*Math.cos(a),.36,.174,.35);
    }
    put('lantern',0xffef91,0,1.92,0,.41,.72,.41);
    const halo=glow(0xffba48,4,.8);halo.position.set(x,y+2,z);Z.group.add(halo);
    Z.colliders.push({x,z,r:2.65});
    for(const s of sides){
      disc(0xe4b87b,s*3.61,2.72,0,.43,5.62);
      for(const h of [.42,4.95,5.4])disc(gold,s*3.61,h,0,.68,.31);
      disc(0x257578,s*3.61,6.06,0,.84,1.31,'tip');
      Z.colliders.push({x:x+s*3.61,z,r:.59});
    }
    for(let i=0;i<24;i++){
      const q=k=>[(k-12)*.3,4.12+1.21*((k-12)/12)**2,0];
      beam(teak,q(i),q(i+1),.045);
      put('rock',bloom[i%4],...q(i),.207,.22,.182);
      if(i%4===0)put('lantern',0xffbe56,(i-12)*.3,q(i)[1]-.47,0,.186,.313,.186);
    }
  }
}

export function buildValley(Z,K,glow){
  const clock={value:0},kit=workshop(Z.group,'Paradise',{frond:frond()});
  Z.spots.arrive={x:0,z:49};
  const coast=terrain(Z,K,clock);
  const mist=falls(Z.group,kit,clock,glow);
  greenery(Z,K,kit,coast);
  for(let i=0;i<94;i++){
    const a=i*2.4,r=15+1.35*Math.sin(3*a)+.67*Math.sin(7*a+.4);
    const x=r*Math.cos(a),z=K.lagoon.z+r*Math.sin(a);
    if(Math.abs(x)<7||Math.sin(a*5)<-.2)continue;
    const size=.23+rand(i)*.764;
    kit.put('rock',i%2?0x638681:0x907862,x,.11,z,size,size*.71,size*.91,a);
    if(i%2)kit.put('frond',foliage[i%4],x,.25,z,1.65,1.65,1.65,a,-.54);
  }
  // Inlaid waystones from the portal to the well and around the lagoon.
  for(let i=0;i<128;i++){
    const a=i*tau/128,r=22+1.35*Math.sin(3*a)+.67*Math.sin(7*a+.4);
    const x=r*Math.cos(a),z=K.lagoon.z+r*Math.sin(a);
    if(z<-27&&Math.abs(x)<15)continue;
    kit.put('rock',i%2?0xf6d399:0xeaba84,x,Z.height(x,z)-.021,z,.79,.094,1.44,-a);
  }
  for(let i=0;i<22;i++){
    const z=26+i*1.1;
    kit.put('rock',i%2?0xf1b576:0xfce0ad,0,Z.height(0,z)-.017,z,1.86,.119,.77);
    if(i%5===2)for(const s of sides){
      const x=s*3.61,y=Z.height(x,z);
      kit.disc(teak,x,y+.84,z,.118,1.84);
      kit.put('lantern',0xffc266,x,y+1.96,z,.28,.4,.28);
      kit.disc(0x327776,x,y+2.36,z,.421,.4,'tip');
    }
  }
  sanctuary(Z,K,kit,glow);
  kit.finish();
  Z.group.children.filter(o=>o.name==='Paradise frond').forEach(o=>{
    o.material=o.material.clone();o.material.side=T.DoubleSide;
  });
  for(let i=-2;i<=2;i++)Z.colliders.push({x:i*5.81,z:-35,r:4.64});
  Z.update=t=>{clock.value=t;mist(t)};
  return Z;
}
