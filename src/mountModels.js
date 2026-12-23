import { buildStag } from "./silverStag.js";
export { buildStag };
import * as T from "three";
import { joint, oval, taper, eye, finish, shade, ink, cream, gold, companion, plumage } from "./fauna.js";

function saddle(g,y,c,width=.34){
  oval(g,c,0,y-.085,0,width,.103,.32);
  oval(g,0x693521,0,y-.034,0,width*.78,.076,.25);
  for(const s of [-1,1]){
    oval(g,0x8c4a27,0,y+.014,s*.201,width*.7,.069,.064);
    oval(g,c,s*width*.87,y-.18,0,.063,.186,.273);
    oval(g,gold,s*width*.92,y-.18,0,.064,.19,.046);
    oval(g,0x794429,s*width*.94,y-.18,0,.064,.19,.029);
    oval(g,gold,s*(width+.034),y-.225,0,.029);
  }
}

function hoofed(kind,coat,mane,size=1,rearing=false){
  const g=new T.Group(), legs=[];
  const goat=kind==="goat", cow=kind==="cow", bull=kind==="bison", horse=kind==="horse";
  const heavy=bull||cow;
  const [y,w,h,d,hy,hz]=heavy?[1,.392,.358,.748,bull?1.096:1.35,.88]:
    goat?[.825,.277,.27,.513,1.274,.574]:[.9,.283,.279,.629,1.551,.818];
  const skin=(x,b,z)=>{
    if(cow&&Math.sin(9*z+2*x)+Math.cos(6*b-2*z)>.41) return mane;
    return b<-.58?shade(coat,1.27):coat;
  };
  oval(g,skin,0,y,0,w,h,d);
  for(const f of [-1,1]) oval(g,skin,0,y,f*d*.585,w*.95,h*.99,d*.47);
  const r=heavy?.297:goat?.17:.184;
  taper(g,bull?mane:coat,[0,y,d*.55],[0,hy,hz],w*.94,r*.78);
  if(bull) oval(g,mane,0,1.15,.51,.445,.487,.42);
  const head=joint(g,0,hy,hz);
  oval(head,bull?mane:coat,0,0,0,r,r*1.1,r*1.22);
  const snout=horse?.303:r*1.26;
  oval(head,coat,0,-.083,snout*.48,r*.78,r*.8,snout*.89).rotation.x=.44;
  oval(head,cow?0xde998a:horse?0x604338:goat?0xb9a79b:bull?0x51322a:cream,0,-.153,snout,r*.77,r*.56,r*.64);
  if(!bull) oval(head,cream,0,.023,r*1.05,r*.217,r*.81,.048).rotation.x=-.34;
  if(goat||bull) taper(head,mane,[0,-.177,.117],[0,-.464,.101],.098);
  if(horse){
    for(let i=0;i<9;i++){
      const t=i/8;
      oval(g,mane,0,1.614-.46*t,.71-.49*t,.093,.149,.084).rotation.x=.36;
    }
    oval(head,mane,.029,.162,.096,.097,.09,.155).rotation.z=.41;
  }
  for(const s of [-1,1]){
    eye(head,s*r*.78,.006,r*.697,r*.215,0xb16629);
    oval(head,ink,s*r*.339,-.133,snout+r*.553,.022,.016,.014);
    const ear=oval(head,coat,s*r*.9,r*.86,0,.068,.141,.052);
    ear.rotation.z=-s*(horse?.32:1.02);
    oval(head,0xc8816a,s*r*.92,r*.86,.029,.043,.108,.033).rotation.z=ear.rotation.z;
    if(heavy||goat){
      const path=goat?[[.076,.122,0],[.122,.317,-.041],[.139,.391,-.271],[.151,.349,-.363]]:
        [[.211,.154,0],[.404,.193,.019],[.486,.339,.041]];
      const pts=path.map(([x,y,z])=>[s*x,y,z]);
      const horn=goat?0x564137:cream;
      for(let i=1;i<pts.length;i++){
        const a=pts[i-1],b=pts[i],thick=.028;
        taper(head,horn,a,b,thick*(pts.length-i),thick*(pts.length-i-1)+.004);
      }
    }
    if(bull) for(let i=0;i<6;i++) taper(g,mane,[s*.31,1.22,.27+i*.083],[s*.363,.644+.08*Math.sin(i*4),.343+i*.084],.126);
    for(const f of [-1,1]){
      const top=y-.043;
      const leg=joint(g,s*w*.61,top,f*d*.649);
      legs.push(leg);
      if(rearing&&f===1){
        const knee=[0,-.38,.18+s*.089],ankle=[0,-.529,-.117+s*.072];
        oval(leg,coat,0,-.084,.03,.123,.213,.119);
        taper(leg,coat,[0,-.08,0],knee,.113,.067);
        oval(leg,coat,...knee,.078);
        taper(leg,cream,knee,ankle,.061,.048);
        taper(leg,0x452122,ankle,[0,-.624,ankle[2]-.047],.061,.084);
        continue;
      }
      const bend=f===1?.024:-.103, a=heavy?.117:.082;
      oval(leg,coat,0,-.093,0,a*1.32,.244,a*1.43);
      taper(leg,coat,[0,-.08,0],[0,-top*.58,bend],a*1.2,a*.68);
      oval(leg,shade(coat,.81),0,-top*.58,bend,a*.736);
      taper(leg,horse||cow?cream:shade(coat,.75),[0,-top*.58,bend],[0,-top+.075,0],a*.62,a*.54);
      taper(leg,0x37272a,[0,-top,.017],[0,-top+.114,0],a*1.04,a*.732);
    }
  }
  const tail=joint(g,0,y+.118,-d*.96);
  oval(tail,horse||heavy?mane:cream,0,horse||heavy?-.25:.012,-.086,.08,horse||heavy?.34:.136,.103).rotation.x=horse||heavy?.29:-.68;
  if(cow){
    oval(g,0x893824,0,1.168,.642,.359,.061,.328);
    taper(g,gold,[0,.868,1.065],[0,1.029,1.024],.11,.046);
  }else if(!rearing) saddle(g,bull?1.38:goat?1.12:1.2,bull?0x953833:goat?0x277468:0x904425,w*1.18);
  g.userData={legs,tail};
  return finish(g,size);
}

export const buildGoat=()=>hoofed("goat",0xe7dbbf,0xa28663);
export const buildMustang=(coat=0x8a5a3a,mane=0x2a1a10,size=1)=>hoofed("horse",coat,mane,size);
export const buildBison=()=>hoofed("bison",0x875033,0x472920);
export const buildCow=(calf=false)=>hoofed("cow",calf?0xeec497:0xfff6dd,calf?0x8b4529:0x35272a,calf?1.07:1.79);

export function buildTurtle(){
  const g=new T.Group(), legs=[], sea=0x388c79;
  oval(g,cream,0,.427,0,.85,.268,1.083);
  oval(g,(x,y,z)=>{
    const row=Math.floor(z*4+.5),u=x*3.4+(row%2)*.5;
    const edge=Math.max(Math.abs(u-Math.round(u)),Math.abs(z*4-row)*.82+Math.abs(u-Math.round(u))*.38);
    return edge>.422?0x93bc84:(row+Math.round(u))%2?0x126261:0x247975;
  },0,.553,0,.917,.498,1.14);
  oval(g,sea,0,.637,1.189,.303,.248,.397);
  oval(g,cream,0,.528,1.301,.275,.138,.317);
  for(const s of [-1,1]){
    eye(g,s*.229,.684,1.394,.071);
    for(const f of [-1,1]){
      const l=joint(g,s*.591,.394,f*.558);
      legs.push(l);
      oval(l,sea,s*.369,-.078,-.118,f>0?.619:.434,.089,.212).rotation.y=s*.44;
      for(let i=0;i<3;i++) oval(l,0x80bea0,s*(.309+i*.119),.006,-.109-i*.047,.038,.014,.054);
    }
  }
  const tail=joint(g,0,.484,-1);
  taper(tail,sea,[0,0,0],[0,0,-.42],.102);
  saddle(g,1.07,0x993e28,.49);
  g.userData={legs,tail,swims:true};
  return finish(g);
}

export function buildEagle(){
  const g=new T.Group(),legs=[],wings=[];
  oval(g,0x64412d,0,.95,0,.49,.437,.83);
  oval(g,cream,0,1.274,.694,.34,.388,.372);
  oval(g,gold,0,1.236,1.073,.161,.119,.186);
  taper(g,gold,[0,1.26,1.18],[0,1.065,1.224],.099);
  const tail=joint(g,0,.904,-.591);
  for(let i=-3;i<=3;i++) oval(tail,cream,i*.085,0,-.421,.113,.049,.481).rotation.y=-i*.087;
  for(const sx of [-1,1]){
    eye(g,sx*.191,1.352,.977,.069,gold);
    const w=plumage(g,sx,0x734932,.432);
    w.position.set(sx*.328,1.092,.24);
    w.scale.set(4.62,3,3.5);
    wings.push({w,sx});
    const l=joint(g,sx*.22,.732,.113);
    legs.push(l);
    oval(l,0x593323,0,-.13,0,.157,.239,.157);
    taper(l,gold,[0,-.242,0],[0,-.651,.012],.068,.046);
    for(let i=-1;i<=1;i++) taper(l,gold,[0,-.653,0],[i*.119,-.69,.241],.059,.012);
  }
  saddle(g,1.346,0x9b3626,.44);
  g.userData={legs,wings,tail};
  return finish(g);
}

export function buildLeopardMount(){
  const g=new T.Group();
  const cat=companion("leopard",0xdddfe8,0xffffff);
  cat.scale.setScalar(1.45);
  g.add(cat);
  const tack=new T.Group();
  saddle(tack,1.26,0x32568b,.41);
  g.add(finish(tack));
  g.userData={legs:cat.userData.legs,tail:cat.userData.tail};
  return g;
}
export const MOUNT_BUILDERS = { leopard: buildLeopardMount, stag: buildStag, eagle: buildEagle, mustang: () => buildMustang(0x9a5a2a), goat: buildGoat, turtle: buildTurtle, bison: buildBison };

// The bronze turntable rotates around the hind hooves, not the torso.
export function stableWeatherVane(){
  const base=new T.Group(), rotor=new T.Group();
  const horse=hoofed("horse",0xb75b29,0xffce67,1,true);
  const lift=.93;
  horse.rotation.x=-lift;
  for(const leg of horse.userData.legs)if(leg.position.z<0)leg.rotation.x=lift;
  horse.userData.tail.rotation.x=lift+.31;
  const hip=horse.userData.legs[0].position.clone().applyQuaternion(horse.quaternion);
  horse.position.set(0,.857-hip.y,-hip.z);
  rotor.add(horse);
  rotor.scale.setScalar(2.05);
  const brass=new T.MeshStandardMaterial({color:0xffba44,metalness:.24,roughness:.35,emissive:0x713907});
  const wood=new T.MeshStandardMaterial({color:0x533220});
  for(const [y,r,h,m] of [[-.66,.41,1.21,wood],[-.48,.53,.18,brass],[-.24,.94,.29,wood],[-.07,1.01,.14,brass]]){
    const disc=new T.Mesh(new T.CylinderGeometry(r,r,h,24),m);
    disc.position.y=y;
    base.add(disc);
  }
  base.add(rotor);
  return {base,rotor};
}
