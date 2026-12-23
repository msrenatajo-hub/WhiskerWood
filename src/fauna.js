import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const surface = new T.MeshStandardMaterial({vertexColors:true, roughness:.78});
export const ink=0x211923, cream=0xffedd0, gold=0xf5ae46;
export const shade=(c,k)=>new T.Color(c).multiplyScalar(k).getHex();
export function joint(parent,x,y,z){
  const p=new T.Group();
  p.position.set(x,y,z);
  parent.add(p);
  return p;
}

// Paint in local coordinates before stretching the surface. Patterns follow the
// skin around both flanks, even when a limb or head turns independently.
function paint(p,geo,c,x,y,z){
  const pos=geo.attributes.position, colors=[], col=new T.Color();
  for(let i=0;i<pos.count;i++){
    const a=pos.getX(i), b=pos.getY(i), d=pos.getZ(i);
    col.set(typeof c==="function"?c(a,b,d):c).multiplyScalar(.89+.11*b);
    colors.push(col.r,col.g,col.b);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  const m=new T.Mesh(geo,surface);
  m.position.set(x,y,z);
  p.add(m);
  return m;
}
export function oval(p,c,x,y,z,a,b=a,d=a){
  const n=typeof c==="function"?48:12;
  const m=paint(p,new T.SphereGeometry(1,n,n*2/3),c,x,y,z);
  m.scale.set(a,b,d);
  return m;
}
export function taper(p,c,a,b,r,s=.001){
  const start=new T.Vector3(...a), end=new T.Vector3(...b), axis=end.clone().sub(start);
  const m=paint(p,new T.CylinderGeometry(s,r,1,9),c,...start.lerp(end,.5).toArray());
  m.scale.y=axis.length();
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
  return m;
}
export function eye(p,x,y,z,r,iris=0xb67029){
  const side=Math.sign(x);
  oval(p,ink,x,y,z,r,r*1.14,r*.85);
  oval(p,iris,x+side*r*.18,y-r*.12,z+r*.23,r*.85,r*.94,r*.73);
  oval(p,0x100f18,x+side*r*.25,y+r*.08,z+r*.45,r*.68,r*.86,r*.61);
  oval(p,0xffffff,x+side*r*.32-r*.19,y+r*.49,z+r*.96,r*.21);
}
// Batch decorations by moving part. Keep the torso separate for clothing.
export function finish(g,size=1,body=null){
  function bake(p){
    const pieces=[];
    for(const m of [...p.children]){
      m.position.multiplyScalar(size);
      if(m.isGroup){bake(m);continue;}
      m.scale.multiplyScalar(size);
      if(m===body){m.castShadow=m.receiveShadow=true;continue;}
      m.updateMatrix();
      pieces.push(m.geometry.applyMatrix4(m.matrix));
      p.remove(m);
    }
    if(pieces.length){
      const mesh=new T.Mesh(mergeGeometries(pieces),surface);
      mesh.castShadow=mesh.receiveShadow=true;
      p.add(mesh);
    }
  }
  bake(g);
  return g;
}
export function plumage(p,side,coat,span,dragon=false){
  const wing=joint(p,side*.095,.045,-.015);
  const dark=shade(coat,.48);
  for(let i=0;i<8;i++){
    const t=i/7, length=span*(1-.48*t*t);
    const feather=oval(wing,i<4?dark:shade(coat,.65),side*length*.54,-.024,-t*span*.55,length*.54,.019,span*.135);
    feather.rotation.y=side*(t*.35-.08);
  }
  oval(wing,coat,side*span*.37,0,-.045,span*.49,.042,.111);
  for(let i=0;i<5;i++){
    oval(wing,shade(coat,1.22),side*span*(.18+i*.126),.016,-.115+i*.01,span*.082,.019,.069);
  }
  if(dragon) for(let i=0;i<4;i++) taper(wing,dark,[0,.038,0],[side*span*(1-i*.14),0,-span*i*.2],.019,.005);
  return wing;
}
export function companion(kind,coat,light,name=""){
  const g=new T.Group(), legs=[], wings=[];
  const size={cat:.9,hedgehog:1,fox:1.05,wolf:1.25,badger:1.1,leopard:1.6,owl:1.3,wren:.6,hummingbird:.55,babydragon:1.2}[kind];
  const owl=kind==="owl", hum=kind==="hummingbird", dragon=kind==="babydragon";
  const fly=owl||hum||dragon||kind==="wren";
  const cat=kind==="cat", snow=kind==="leopard", hedge=kind==="hedgehog", badger=kind==="badger", fox=kind==="fox";
  const dark=shade(coat,.39), tabby=name.includes("Tabby"), bib=cat?cream:light;
  const low=hedge||badger, y=low?.21:.38;
  let body,head,tail;
  if(fly){
    body=oval(g,(x,y,z)=>z>.49&&y<.6?(hum&&y<-.12?cream:light):coat,0,0,0,.14,.175,.19);
    head=joint(g,0,.161,dragon?.155:.078);
    const r=owl?.159:.126;
    oval(head,coat,0,0,0,r,r*.94,r*.98);
    tail=joint(g,0,-.04,-.12);
    for(const s of [-1,1]){
      wings.push({sx:s,m:plumage(g,s,coat,hum?.46:.39,dragon)});
      oval(tail,dark,s*.035,0,-.095,.05,.023,.145).rotation.x=kind==="wren"?.68:-.32;
      if(owl) oval(head,light,s*.054,-.009,.094,.093,.119,.069).rotation.z=-s*.31;
      if(dragon){
        taper(head,cream,[s*.072,.079,0],[s*.114,.193,-.058],.037);
        oval(head,light,0,-.047,.113,.084,.052,.071);
        oval(head,dark,s*.034,-.029,.174,.009);
      }
      eye(head,s*(owl?.066:.067),.009,owl?.157:.093,owl?.028:.031,dragon?0x58c5a3:gold);
      for(let i=0;i<3;i++) oval(g,gold,s*(.05+.015*i),-.155,.045,.01,.014,.038);
    }
    if(!dragon) taper(head,hum?ink:gold,[0,-.019,owl?.145:.103],[0,hum?-.014:-.069,hum?.351:.202],hum?.013:.034);
  }else{
    function pattern(x,b,z){
      if(b<-.57) return bib;
      if(tabby&&b>-.22+.22*Math.sin(19*z)&&Math.cos(19*z+2*b)>.22) return light;
      if(snow){
        const ring=Math.hypot(Math.sin(13*z+2*b),Math.cos(7*b+3*z));
        if(ring>.32&&ring<.79) return 0x504c56;
      }
      return b>.45?shade(coat,.79):coat;
    }
    body=oval(g,pattern,0,y,0,low?.215:.162,low?.181:.157,.312);
    head=joint(g,0,hedge?.181:badger?.27:.571,low?.26:.35);
    if(!low) oval(g,(x,b,z)=>z>.26?bib:coat,0,.445,.229,.153,.202,.153);
    if(hedge){
      for(let i=0;i<112;i++){
        const b=(i+.5)/112, a=i*2.39996, x=Math.cos(a)*Math.sqrt(1-b*b), z=Math.sin(a)*Math.sqrt(1-b*b);
        taper(g,i%4?coat:light,[x*.19,y+b*.15,z*.264],[x*.254,y+b*.246,z*.329-.048],.044);
      }
    }
    const round=hedge||snow||badger, feline=cat||snow;
    oval(head,(x,b,z)=>{
      if(badger) return Math.abs(Math.abs(x)-.46+b*.13)<.23?ink:light;
      if(hedge) return light;
      if(tabby&&b>.42&&Math.cos(x*19)>.15) return dark;
      if(snow&&b>.42&&Math.sin(x*22)*Math.cos(b*13)>.38) return 0x4c4853;
      return b<-.22+.35*Math.abs(x)?bib:coat;
    },0,0,0,.181,.164,.162);
    for(const s of [-1,1]){
      if(round){
        oval(head,dark,s*.134,.116,-.026,.061,.063,.041);
        oval(head,hedge?0xd6937c:light,s*.137,.12,.003,.039,.043,.017);
      }else{
        taper(head,fox?ink:coat,[s*.102,.087,-.017],[s*.157,.255,-.034],.084);
        taper(head,0xd78c79,[s*.106,.119,.026],[s*.152,.221,-.008],.041);
      }
      if(fox||kind==="wolf") taper(head,bib,[s*.101,-.035,.034],[s*.215,-.073,-.019],.077);
      eye(head,s*.081,.012,.133,hedge?.024:feline?.039:.032,snow||name==="Husky"?0x63bcda:cat?0x92bb55:0xbd722b);
      const reach=feline?.151:.178;
      oval(head,bib,s*.033,-.05,reach,.052,.045,feline?.043:.076);
      if(feline) for(let i=0;i<2;i++) taper(head,cream,[s*.062,-.049,.186],[s*.21,-.04-i*.044,.177],.0024);
      for(const f of [-1,1]){
        const l=joint(g,s*(low?.13:.098),y-.024,f*.193);
        legs.push(l);
        const h=l.position.y;
        oval(l,coat,0,-h*.18,0,.072,h*.46,.089);
        taper(l,fox?ink:coat,[0,-h*.33,0],[0,-h+.044,0],.061,.042);
        oval(l,fox?ink:low?dark:bib,0,-h+.043,.026,.057,.044,.076);
      }
    }
    oval(head,feline?0xa75b54:ink,0,-.026,feline?.191:.246,.034,.023,.022);
    tail=joint(g,0,y+.05,-.248);
    if(!hedge){
      // Parallel rings on a spline give the plume a smooth silhouette in profile.
      const samples=40, sides=12;
      const path=new T.CatmullRomCurve3(Array.from({length:9},(_,i)=>{
        const t=i/8;
        return new T.Vector3(cat?.092*Math.sin(t*4):.079*t,cat?.43*t:.17*t-.111*Math.sin(t*4),-(badger?.12:cat?.23:.49)*t);
      }));
      const tube=new T.TubeGeometry(path,samples,1,sides,false);
      const pos=tube.attributes.position;
      const tones=[], color=new T.Color();
      for(let i=0;i<=samples;i++){
        const t=i/samples, center=path.getPointAt(t);
        const width=cat?.031:snow?.055:badger?.042:.041+.058*Math.sin(t*Math.PI);
        const radius=width*Math.sqrt(Math.min(1,(1-t)*(fox?4:11)));
        const stripe=(snow||tabby)&&Math.floor(t*11)%3===1;
        color.set(fox&&t>.69?bib:stripe?snow?0x514750:dark:coat);
        for(let j=0;j<=sides;j++){
          const k=i*(sides+1)+j;
          const normal=new T.Vector3().fromBufferAttribute(tube.attributes.normal,k);
          const v=center.clone().addScaledVector(normal,radius);
          pos.setXYZ(k,v.x,v.y,v.z);
          tones.push(color.r,color.g,color.b);
        }
      }
      tube.setAttribute("color",new T.Float32BufferAttribute(tones,3));
      tube.computeVertexNormals();
      tail.add(new T.Mesh(tube,surface));
    }
  }
  const neck=fly?[.088,dragon?.12:.069,.11]:low?[.21,.22,.14]:[.529,.304,.145];
  g.userData={legs,wings,body,head,tail,fly,neck:{y:neck[0]*size,z:neck[1]*size,r:neck[2]*size},headTop:(fly&&!owl?.12:.16)*size};
  return finish(g,size,body);
}

export function pondFrog(){
  const g=new T.Group();
  oval(g,(x,y,z)=>y<-.09?cream:Math.cos(x*14)*Math.sin(z*13)>.57?0x427038:0x81ad45,0,.093,0,.143,.089,.166);
  for(const s of [-1,1]){
    oval(g,0x74a342,s*.076,.167,.083,.057);
    eye(g,s*.077,.179,.133,.021,gold);
    oval(g,0x558734,s*.136,.063,-.063,.053,.059,.098);
    taper(g,0x83af4b,[s*.098,.087,.054],[s*.12,.019,.139],.026,.017);
    for(let i=-1;i<=1;i++) oval(g,0xe6ab45,s*.12+i*.019,.015,.158,.009,.009,.031).rotation.y=i*.39;
  }
  return finish(g);
}

export function marshCroc(){
  const g=new T.Group(), jaw=joint(g,0,.175,1.56);
  oval(g,(x,y,z)=>y<-.25?0xd7bb79:Math.sin(26*z)*Math.cos(12*x)>.45?0x334833:0x587144,0,.158,0,.56,.34,1.94);
  taper(g,0x546e40,[0,.15,-1.04],[0,.17,-3.96],.412);
  oval(g,0xb8975e,0,.049,2.257,.37,.106,.819);
  oval(jaw,0x658349,0,.086,.669,.391,.151,.843);
  for(const s of [-1,1]){
    oval(jaw,0x577142,s*.218,.251,.174,.155);
    eye(jaw,s*.225,.285,.286,.082,gold);
    oval(jaw,ink,s*.116,.183,1.34,.038);
    for(let i=0;i<7;i++){
      const x=s*.354*Math.sqrt(1-((i-2)/6)**2);
      taper(jaw,cream,[x,.063,.387+i*.147],[x,-.052,.387+i*.147],.036);
    }
    for(let i=0;i<10;i++) taper(g,0x344936,[s*.149,.369,1.18-i*.29],[s*.153,.612-i*.012,1.073-i*.29],.103);
    for(const f of [-1,1]) oval(g,0x445b35,s*.479,.085,f*.902,.236,.152,.284);
  }
  g.userData={jaw};
  return finish(g);
}
