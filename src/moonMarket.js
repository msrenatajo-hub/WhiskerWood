import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const tau=Math.PI*2, gold=0xe6a745, oak=0x71391e, dark=0x40202a, jade=0x236059;
const ring=(a,r)=>({x:r*Math.cos(a),z:r*Math.sin(a)});
export const lampSites=Array.from({length:5},(_,i)=>ring(i*tau/5+(i===1?.18:.3),19));
export const stalls=['moonlantern','starmap','fireflyjar','dreamtea','mystery','owlfigure'].map((key,i)=>{
  const a=2.30+i*.34;
  return {key,...ring(a,15),face:Math.atan2(-Math.cos(a),-Math.sin(a)),front:ring(a,13.15)};
});

// Batch the small carved details into one lit and one luminous mesh per prop.
function workshop(){
  const group=new T.Group(), batches=[[],[]];
  function put(geo,c,x,y,z,shine=false,rx=0,ry=0,rz=0){
    const g=geo.index?geo.toNonIndexed():geo;
    g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    const color=new T.Color(c),rgb=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    g.deleteAttribute('uv');
    batches[+shine].push(g);
  }
  const box=(c,x,y,z,w,h,d,...args)=>put(new T.BoxGeometry(w,h,d),c,x,y,z,...args);
  const pot=(c,x,y,z,r,b,h,shine=false)=>put(new T.CylinderGeometry(r,b,h,12),c,x,y,z,shine);
  const gem=(c,x,y,z,w,h,d,shine=false,tilt=0)=>put(new T.OctahedronGeometry(1).scale(w,h,d),c,x,y,z,shine,0,0,tilt);
  const ball=(c,x,y,z,r,shine=false)=>put(new T.SphereGeometry(r,10,7),c,x,y,z,shine);
  function cord(c,points,r){
    put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),16,r,6),c,0,0,0);
  }
  function finish(){
    batches.forEach((parts,i)=>{
      if(!parts.length)return;
      const mat=i?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({vertexColors:true,roughness:.8});
      const mesh=new T.Mesh(mergeGeometries(parts),mat);
      mesh.castShadow=mesh.receiveShadow=!i;
      group.add(mesh);
    });
    return group;
  }
  return {box,pot,gem,ball,cord,finish};
}

let haze;
function glow(parent,x,y,z,size){
  if(!haze){
    const pixels=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const r=Math.hypot(i%64-31.5,(i>>6)-31.5)/32;
      pixels.set([255,255,255,Math.round(255*Math.max(0,1-r)**3)],4*i);
    }
    haze=new T.DataTexture(pixels,64,64);
    haze.magFilter=T.LinearFilter;haze.needsUpdate=true;
  }
  const halo=new T.Sprite(new T.SpriteMaterial({map:haze,color:0xffbc54,blending:T.AdditiveBlending,depthWrite:false}));
  halo.position.set(x,y,z);halo.scale.setScalar(size);parent.add(halo);
  return halo;
}

export function plazaLamp(site,height){
  const {pot,gem,ball,cord,finish}=workshop();
  for(const [y,r,b,h,c] of [
    [.12,.33,.43,.24,0x70565a],[.31,.21,.32,.17,gold],[1.48,.095,.18,2.22,oak],
    [.66,.18,.19,.09,gold],[2.35,.15,.15,.12,gold],[2.7,.46,.13,.27,jade],
    [2.87,.47,.47,.09,gold],[3.77,.51,.5,.08,gold],[3.99,.15,.62,.38,jade],
    [4.2,.06,.19,.19,gold]
  ])pot(c,0,y,0,r,b,h);
  ball(gold,0,4.33,0,.09);
  for(let i=0;i<6;i++){
    const a=i*tau/6, x=Math.cos(a),z=Math.sin(a);
    cord(gold,[[.34,2.88,0],[.46,3.33,0],[.34,3.78,0]].map(([r,y])=>[r*x,y,r*z]),.029);
    gem(i%2?0x599555:0x8fa843,.24*x,2.59,.24*z,.1,.32,.1);
    gem(gold,.49*x,3.78,.49*z,.058,.14,.058);
  }
  for(const s of [-1,1]){
    cord(gold,[[0,1.95,0],[s*.53,2.24,0],[s*.63,2.61,0],[s*.45,2.61,0],[s*.49,2.5,0]],.038);
    gem(jade,s*.4,2.09,0,.12,.3,.08,false,-s*.88);
  }
  const g=finish();
  g.position.set(site.x,height,site.z);g.rotation.y=Math.atan2(-site.x,-site.z);
  const glass=new T.Mesh(new T.LatheGeometry([[.29,-.45],[.419,-.18],[.43,.12],[.3,.45]].map(p=>new T.Vector2(...p)),12),
    new T.MeshStandardMaterial({color:0x8ccac3,flatShading:true}));
  glass.position.y=3.33;
  const light=new T.PointLight(0xffb060,0,14,1.6);
  light.position.y=3.33;g.add(glass,light);
  const halo=glow(g,0,3.33,0,3.9);
  g.userData.lightLamp=lit=>{
    glass.material.emissive.setHex(lit?0xffb435:0x122329);
    glass.material.color.setHex(lit?0xffed9b:0x8ccac3);
    halo.visible=lit;light.intensity=lit?14:0;
  };
  g.userData.lightLamp(false);
  return g;
}

function display(w,key,x,y,z,s,c){
  const pot=(color,h,r,b,d,lit)=>w.pot(color,x,y+h*s,z,r*s,b*s,d*s,lit);
  const ball=(color,a,h,b,r,lit)=>w.ball(color,x+a*s,y+h*s,z+b*s,r*s,lit);
  const box=(color,a,h,b,l,t,d)=>w.box(color,x+a*s,y+h*s,z+b*s,l*s,t*s,d*s);
  pot(gold,.036,.37,.39,.072);
  if(key==='moonlantern'||key==='fireflyjar'){
    const jar=key==='fireflyjar';
    pot(jar?0x57a99a:0xffda76,.4,.22,.25,.56,true);
    pot(gold,.12,.28,.28,.09);
    pot(jar?oak:jade,.73,jar?.2:.06,.3,.17);
    if(jar){
      for(let i=0;i<10;i++)ball(0xfff894,.24*Math.cos(i*2),.2+i*.047,.24*Math.sin(i*2),.045,true);
    }else{
      ball(gold,0,.85,0,.07);
      for(const d of [-1,1])box(gold,d*.17,.41,.15,.035,.55,.035);
    }
  }else if(key==='starmap'){
    box(0x283769,0,.41,0,.78,.57,.06);
    for(const h of [.11,.72])box(gold,0,h,0,.9,.06,.09);
    for(let i=0;i<5;i++)ball(0xffefad,i*.13-.26,.4+.13*Math.sin(i*2),.04,i===2?.062:.034,true);
  }else if(key==='dreamtea'){
    pot(0xffefbc,.25,.34,.19,.34);
    pot(0xcf6041,.425,.30,.3,.015);
    pot(gold,.4,.35,.34,.045);
    for(const d of [-1,1])w.cord(0xc5b4dc,[[x+d*.09*s,y+.46*s,z],[x+d*.17*s,y+.61*s,z],[x+d*.09*s,y+.8*s,z]],.016*s);
  }else if(key==='mystery'){
    box(c,0,.33,0,.59,.53,.54);box(gold,0,.34,0,.084,.56,.56);box(gold,0,.58,0,.62,.08,.56);
    for(const d of [-1,1])w.gem(gold,x+d*.1*s,y+.69*s,z,.08*s,.16*s,.07*s,false,-d*.94);
  }else{
    ball(0x9eaaca,0,.36,0,.29);ball(0xe2dcef,0,.65,0,.31);
    for(const d of [-1,1]){
      ball(dark,d*.125,.68,.246,.097);ball(0xffd385,d*.125,.69,.32,.042,true);
      w.gem(0x9eaaca,x+d*.22*s,y+.88*s,z,.09*s,.16*s,.09*s,false,-d*.32);
    }
    w.gem(gold,x,y+.56*s,z+.32*s,.056*s,.094*s,.06*s);
  }
}

function booth(key,i){
  const w=workshop(),{box,pot,gem,ball,cord}=w;
  const [cloth,trim]=[[0x512880,0x9965bb],[0x22367c,0x5368aa],[0x115c61,0x329c92],[0x992f58,0xc66a76],[0x63308a,0xb26399],[0x233665,0x547cac]][i];
  box(oak,0,.46,.48,3.65,.91,.99);
  box(dark,0,.91,.48,3.96,.15,1.18);
  box(gold,0,.86,1.08,3.96,.044,.05);
  box(cloth,0,.5,.99,3.45,.63,.05);
  for(let j=-3;j<=3;j++){
    gem(gold,j*.48,.51,1.03,.11,.21,.035);
    gem(trim,j*.48,.51,1.068,.055,.119,.015);
  }
  for(const d of [-1,1]){
    for(const z of [-.93,.74]){
      pot(oak,d*1.78,1.43,z,.077,.11,2.86);
      for(const y of [.2,1.05,2.51])pot(gold,d*1.78,y,z,.135,.135,.103);
    }
    box(oak,d*1.06,1.08,.48,1.02,.19,.8);
    display(w,key,d*1.06,1.18,.48,.78,trim);
    cord(gold,[[d*1.68,2.78,.84],[d*1.68,2.41,.84],[d*1.68,2.24,.84]],.025);
    pot(0xffcd72,d*1.68,2.15,.84,.125,.15,.29,true);
    for(const y of [1.98,2.32])pot(gold,d*1.68,y,.84,.16,.16,.074);
  }
  display(w,key,0,.99,.54,1.09,cloth);
  // Segmented draped silk, scalloped hem and a gilded ridge.
  for(let j=-4;j<=4;j++){
    const x=j*.48, color=j%2?trim:cloth;
    for(const d of [-1,1]){
      for(const [z,y,len,tilt] of [[.34,3.32,.86,.59],[1.06,2.98,.79,.24]])
        box(color,x,y,z*d,.484,.082,len,false,d*tilt);
      box(color,x,2.81,d*1.43,.48,.22,.088);
      gem(color,x,2.69,d*1.43,.24,.18,.047);
      gem(gold,x,2.65,d*1.481,.053,.094,.02,true);
    }
  }
  box(gold,0,3.57,0,4.46,.092,.117);
  for(const d of [-1,1]){
    box(gold,0,2.9,d*1.47,4.37,.068,.075);
    gem(gold,d*2.12,3.66,0,.114,.24,.114);
  }
  for(let n=0;n<9;n++)ball(0xffe895,(n-4)*.34,2.44+.23*((n-4)/4)**2,1.35,.046,true);
  cord(dark,[[-1.36,2.67,1.35],[0,2.44,1.35],[1.36,2.67,1.35]],.019);
  const g=w.finish();
  // Bake warm lantern bounce into the fabric and wares without adding
  // a pair of real-time lights to every stall.
  const material=g.children[0].material;
  material.emissive.setHex(0xffbd85);
  material.emissiveIntensity=.49;
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      'totalEmissiveRadiance *= vColor.rgb;');
  };
  for(const d of [-1,1])glow(g,d*1.68,2.15,.84,1.65);
  return g;
}

export function buildNightMarket(height){
  const g=new T.Group();
  stalls.forEach(({x,z,face,key},i)=>{
    const stand=booth(key,i);
    stand.name=key;stand.position.set(x,height(x,z),z);stand.rotation.y=face;
    g.add(stand);
  });
  return g;
}

// Split the counter into short sections so the player can walk up to the wares.
export const nightCounters=stalls.flatMap(({x,z,face})=>[-1.32,0,1.32].map(d=>({
  x:x+d*Math.cos(face)+.46*Math.sin(face),z:z-d*Math.sin(face)+.46*Math.cos(face),r:.67
})));
export const marketOpen=t=>t>.76||t<.22;
export const nightBlend=t=>T.MathUtils.smoothstep(Math.abs(t-.5),.188,.289);
