import {silverShops,silverDisplay,motif} from './silverMarket.js';
import {rootShops,rootDisplay,cog} from './rootMarket.js';
import {everShops,everDisplay} from './everboughDisplays.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {fitClothes} from './fitting.js';
import {iceSkate} from './iceSkate.js';
import sheet from './mosswhisker.json';

// Local +Z faces the customer.
export const buildTreacleStall=()=>buildStall('treacle');
export const buildSpruceStall=()=>buildStall('spruce');
export const goldenBuilders={crumb:()=>buildStall('crumb'),curd:()=>buildStall('curd'),thatch:()=>buildStall('thatch'),barleycorn:()=>buildStall('barleycorn')};
export const reedmereBuilders={brill:()=>buildStall('brill'),coral:()=>buildStall('coral'),rigg:()=>buildStall('rigg'),finn:()=>buildStall('finn')};
export const buildNacreStall=()=>buildStall('nacre');
export const buildPurlStall=()=>buildStall('purl');
export const buildWeltStall=()=>buildStall('welt');
export function buildStall(vendor){
  const lunar=Object.hasOwn(silverShops,vendor);
  const underground=Object.hasOwn(rootShops,vendor);
  const ever=Object.hasOwn(everShops,vendor);
  const harvest=Object.hasOwn(goldenBuilders,vendor);
  const winter=['treacle','spruce','purl','welt'].includes(vendor);
  const root=new T.Group(),glass=[];
  const [ink,wood,cedar,gold,jade,deep,cream,red,rose]=winter
    ? [0x172539,0x354358,0x738599,0xb9dcf2,0x265498,0x102e55,0xf4faff,0x578dc9,0x8e9aa9]
    : lunar ? [0x111436,0x292551,0x645592,0xc4cdff,0x252560,0x17173c,0xfff4db,0x453a94,0x9476cc]
    : underground ? [0x1d1620,0x392329,0x854022,0xf49b51,0x74402c,0x2d1e23,0xeaa960,0x452124,0x9e522a]
    : ever ? [0x251632,0x49253b,0x834339,0xf0b44b,0x08644c,0x321743,0xf9dda1,0x55227c,0x874697]
    : harvest ? [0x362317,0x67301e,0xa75728,0xffb327,0xad3821,0x3d291f,0xffedbd,0xf2a413,0xe17119]
    : [0x251f14,0x604322,0xa87836,0xffbd32,0x38622c,0x203d23,0xffe592,0xe6a820,0x839338];
  function mesh(geo,c,x,y,z,parent=root){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(c,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
  const cyl=(c,x,y,z,r,h,b=r,n=16)=>mesh(new T.CylinderGeometry(r,b,h,n),c,x,y,z);
  const bead=(c,x,y,z,w,h=w,d=w)=>mesh(new T.SphereGeometry(1,10,7).scale(w,h,d),c,x,y,z);
  const ring=(c,x,y,z,r,t)=>mesh(new T.TorusGeometry(r,t,6,24),c,x,y,z).rotateX(Math.PI/2);
  const line=(c,points,r)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,r,6),c,0,0,0);
  function jewel(c,x,y,z,size){
    const gem=mesh(new T.OctahedronGeometry(size),c,x,y,z);
    gem.scale.y=1.4;
    return gem;
  }
  // Curved cloth panels share their boundary vertices.
  function cloth(c,nu,nv,point){
    const v=[],idx=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      v.push(...point(i/nu,j/nv));
      const k=j*(nu+1)+i;
      if(i&&j)idx.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setIndex(idx);g.computeVertexNormals();mesh(g,c,0,0,0);
  }
  function flake(x,y,z,r,c){
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,dx=Math.sin(a),dy=Math.cos(a);
      box(c,x+r*.5*dx,y+r*.5*dy,z,r*.105,r,.014).rotateZ(-a);
      for(const sign of [-1,1]){
        const b=a+sign*.82;
        box(c,x+r*(.58*dx+.17*Math.sin(b)),y+r*(.58*dy+.17*Math.cos(b)),z,r*.09,r*.34,.014).rotateZ(-b);
      }
    }
  }
  function sunflower(x,y,z,r){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      bead(i%2?gold:0xffdb45,x+.69*r*Math.sin(a),y+.69*r*Math.cos(a),z,.178*r,.373*r,.098*r).rotateZ(-a);
    }
    bead(deep,x,y,z+.06*r,.495*r,.495*r,.18*r);
  }
  // Carved counter and woven runner
  box(wood,0,.47,0,3.96,.94,1.38);
  for(let j=-8;j<=8;j++)box(j%2?cedar:winter?0x617389:0x875d29,j*.23,.47,.696,.217,.86,.04);
  for(const y of [.1,.85])box(wood,0,y,0,4.1,.12,1.51);
  box(cedar,0,.98,0,4.2,.12,1.58);
  box(gold,0,.937,.798,4.15,.028,.02);
  box(deep,0,1.048,0,2.02,.025,1.62);
  box(jade,0,.62,.815,2.02,.88,.035);
  for(const y of [.23,.30,.93,1])box(cream,0,y,.838,2,.022,.012);
  for(let i=-3;i<=3;i++){
    const x=i*.277;
    if(winter){
      if(i%2===0)flake(x,.62,.852,i===0?.263:.17,cream);
      else box(gold,x,.62,.852,.067,.067,.02).rotateZ(Math.PI/4);
    }else if(lunar){
      motif(mesh,x,.62,.86,i===0?.239:i%2?.064:.125,i===0);
    }else if(underground){
      if(i===0)cog({ring,box,bead},0,.612,.885,.247);
      else if(Math.abs(i)===2)cog({ring,box,bead},x,.614,.887,.158,cream);
      else bead(gold,x,.614,.874,.032);
    }else if(ever){
      if(i===0){
        ring(gold,0,.623,.853,.222,.022).rotateX(-Math.PI/2);
        jewel(0x90efff,0,.623,.879,.109);
      }else jewel(i%2?gold:cream,x,.62,.853,i%2?.047:.087);
    }else if(harvest){
      if(i%2===0)sunflower(x,.62,.858,i===0?.243:.164);
      else for(const d of [-1,1])for(let j=0;j<4;j++)bead(cream,x+d*.038,.495+j*.079,.86,.023,.056,.012).rotateZ(-d*.55);
    }else for(const [r,c,z] of [[.19,cream,.842],[.15,red,.85],[.085,gold,.86]])
      box(c,x,.62,z,r,r,.01).rotateZ(Math.PI/4);
    for(let j=-1;j<=1;j++)cyl(cream,x+j*.085,.134,.816,.012,.115);
  }
  for(const s of [-1,1]){
    for(const z of [-.96,.84]){
      const x=1.99*s,h=z<0?3.72:3.23;
      cyl(wood,x,h/2,z,.066,h,.092,10);
      for(const y of [.2,.93,1.07,h-.18,h-.09,h])cyl(gold,x,y,z,.094,.052);
      jewel(gold,x,h+.115,z,.088);
    }
    box(cedar,1.99*s,3.39,-.06,.09,.11,2.06).rotateX(.24);
    // Brass lanterns
    const x=1.76*s;
    cyl(ink,x,2.83,1.02,.012,.55);
    cyl(lunar?0x92faff:0xffbc48,x,2.43,1.02,.118,.25,.106,8);
    for(const y of [2.29,2.56])cyl(wood,x,y,1.02,.14,.044);
    cyl(gold,x,2.64,1.02,.025,.13,.15,8);
    for(let i=0;i<6;i++)cyl(wood,x+.115*Math.sin(i*Math.PI/3),2.43,1.02+.115*Math.cos(i*Math.PI/3),.009,.27);
    jewel(gold,x,2.19,1.02,.048);
  }
  for(const [z,y] of [[-.96,3.38],[.84,2.95]])box(wood,0,y,z,4.49,.09,.09);
  const roof=(x,v)=>[x,3.86-.61*v-.23*Math.sin(v*Math.PI)-.115*(1-(x/2.34)**2)+.022*Math.cos(24*x),-1.31+2.6*v];
  for(let i=0;i<13;i++){
    const color=(lunar?[jade,red,rose,red,jade,deep]:[jade,cream,red,rose,red,cream])[i%6],X=u=>-2.34+.36*(i+u);
    cloth(color,8,16,(u,v)=>roof(X(u),v));
    const edge=(u,v)=>{
      const [x,y,z]=roof(X(u),1);
      return [x,y-v*(.13+.135*Math.sin(u*Math.PI)),z+.028*v];
    };
    cloth(color,12,2,edge);
    line(gold,Array.from({length:13},(_,j)=>edge(j/12,1)),.015);
    const [x,y,z]=edge(.5,1);
    if(winter){
      flake(x,y+.135,z+.02,.083,color===cream?jade:cream);
      const len=.085+.11*Math.abs(Math.sin(i*4));
      cyl(0xbce7ff,x,y-len*.5,z,.034,len,.002,6);
      for(const v of [0,.985]){
        const [sx,sy,sz]=roof(x,v);
        bead(cream,sx,sy+.02,sz,.225,.045+.026*Math.cos(i*3),.105);
      }
      continue;
    }
    if(lunar){
      motif(mesh,x,y+.135,z+.022,.085,i%3===0);
      const drop=i%2?.08:.164;
      cyl(gold,x,y-drop/2,z,.009,drop);
      jewel(0x95faff,x,y-drop,z,.044);
      for(let j=0;j<4;j++){
        const [sx,sy,sz]=roof(x+.082*Math.sin(i*13+j*7),.16+.19*j+.05*Math.cos(i+j));
        bead(cream,sx,sy+.008,sz,.021,.019,.022);
      }
      continue;
    }
    if(underground){
      if(i%2===0)cog({ring,box,bead},x,y+.128,z+.026,.075,deep);
      else bead(gold,x,y+.126,z+.026,.038);
      cyl(gold,x,y-.064,z,.021,.134);
      jewel(0x6cffdd,x,y-.145,z,.043);
      continue;
    }
    if(harvest)sunflower(x,y+.124,z+.017,.091);
    else for(const d of [-1,1])bead(color===jade?cream:deep,x+d*.035,y+.114,z+.015,.026,.078,.011).rotateZ(-d*.52);
    jewel(gold,x,y-.046,z,.034);
    cyl(i%2?red:jade,x,y-.124,z,.012,.1,.035);
  }
  for(const v of [.06,.91,.935])cloth(gold,104,1,(u,t)=>{
    const p=roof(-2.34+4.68*u,v+.012*t);p[1]+=.018;return p;
  });
  // Use Thistle's actual sweater geometry and the same accessory fittings as the game.
  function dummy(x,y,z,size,turn){
    const m=new T.Group();m.position.set(x,y,z);m.scale.setScalar(size);m.rotation.y=turn;
    const head=new T.Group(),hood=new T.Group();hood.name='hood';head.add(hood);
    m.userData.head=head;m.add(head);root.add(m);return m;
  }
  function garment(m,name,origin=[0,774,0]){
    const group=new T.Group();group.name=name;m.add(group);
    for(const [key,[a,index]] of Object.entries(sheet.parts[name])){
      if(['pants','palm'].includes(key))continue;
      const g=new T.BufferGeometry();
      const pos=a.map((n,i)=>(n-origin[i%3])*(i%3===1?-1:1)*.9/668);
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();
      mesh(g,parseInt(sheet.palette[key],16),0,0,0,group).name=key;
    }
    return group;
  }
  function torso(m){
    garment(m,'body');
    for(const [side,d] of [['L',-1],['R',1]]){
      m.userData['arm'+side]=garment(m,'arm'+d);
      m.userData['leg'+side]={userData:{elbow:garment(m,'elbow'+d)}};
    }
  }
  if(lunar){
    silverDisplay(vendor,{mesh,box,cyl,bead,ring,jewel});
  }else if(underground){
    rootDisplay(vendor,{box,bead,cyl,line,ring,jewel,glass});
  }else if(ever){
    everDisplay(vendor,{box,bead,cyl,line,ring,jewel,dummy,cloth});
  }else if(harvest){
    const honey=0xffab27,crust=0xc36628,berry=0x99223e,leaf=0x687833;
    box(wood,0,1.197,-.361,3.59,.306,.714);
    box(cedar,0,1.375,-.361,3.72,.069,.743);
    function plate(x,y,z,r){
      cyl(wood,x,y+.045,z,r,.079,r*.87);
      ring(gold,x,y+.087,z,r*.97,.011);
    }
    function pumpkin(x,y,z,r,lit){
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5;
        bead(i%2?0xf48018:0xe76510,x+r*.55*Math.sin(a),y+.8*r,z+r*.55*Math.cos(a),.46*r,.8*r,.46*r);
      }
      cyl(leaf,x,y+1.68*r,z,.096*r,.39*r,.185*r).rotateZ(-.28);
      if(lit){
        for(const d of [-1,1])cyl(cream,x+d*r*.357,y+r*.99,z+r*.94,.003,r*.39,.21*r,3);
        line(cream,[-1,-.5,0,.5,1].map((n,i)=>[x+n*.55*r,y+r*(i%2?.465:.611),z+r*(1.02-.16*n*n)]),r*.063);
      }
    }
    for(const s of [-1,1]){
      const x=1.655*s;
      cyl(0xa94525,x,1.62,-.49,.156,.42,.127);
      ring(gold,x,1.804,-.49,.151,.019);
      for(let i=-1;i<=1;i++){
        const h=2.436-.29*Math.abs(i);
        line(leaf,[[x,1.724,-.49],[x+i*.067,1.91,-.49],[x+i*.134,h,-.49]],.015);
        sunflower(x+i*.134,h,-.49,i===0?.185:.121);
      }
    }
    if(vendor==='crumb'){
      // Tiered honey cake with a scalloped glaze.
      plate(0,1.41,-.34,.495);
      for(let j=0;j<3;j++){
        const r=.44-.094*j,y=1.61+.229*j;
        cyl(crust,0,y,-.34,r,.225);
        cyl(cream,0,y,-.34,r+.004,.031);
        cyl(honey,0,y+.101,-.34,r+.009,.061);
        for(let i=0;i<16;i++)bead(honey,r*Math.sin(i*Math.PI/8),y+.063,-.34+r*Math.cos(i*Math.PI/8),.032,.045+.021*Math.cos(i*4),.031);
      }
      sunflower(0,2.304,-.34,.138);
      for(const s of [-1,1]){
        const x=1.023*s;
        plate(x,1.41,-.364,.395);
        for(let j=0;j<6;j++){
          const a=j*2*Math.PI/5,bx=x+(j===5?0:.234*Math.sin(a)),bz=-.364+(j===5?0:.233*Math.cos(a)),y=j===5?1.81:1.604;
          bead(0xec9a46,bx,y,bz,.159,.13,.164);
          for(const d of [-1,1])bead(cream,bx+.045*d,y+.116,bz,.017,.012,.08).rotateY(.33);
        }
        const tx=s*1.31;
        plate(tx,1.05,.362,.324);
        cyl(crust,tx,1.19,.362,.298,.126,.24);
        ring(cream,tx,1.253,.362,.267,.028);
        for(let j=0;j<19;j++){
          const r=.047*Math.sqrt(j);
          bead(j%3?berry:0x493056,tx+r*Math.sin(j*2.4),1.32-r*.21,.362+r*Math.cos(j*2.4),.063);
        }
      }
      cyl(wood,0,1.203,.37,.057,1.59).rotateZ(Math.PI/2);
      cyl(0xe5a868,0,1.203,.37,.15,1.057).rotateZ(Math.PI/2);
    }else if(vendor==='curd'){
      for(const s of [-1,1]){
        const x=.99*s;
        plate(x,1.41,-.36,.413);
        for(let j=0;j<3;j++){
          const y=1.601+j*.209;
          cyl(s<0?honey:cream,x,y,-.36,.351,.2);
          for(const d of [-1,1])cyl(s<0?crust:0x487b77,x,y+.08*d,-.36,.356,.032);
          for(let i=-2;i<=2;i++){
            const a=.38*i+.14*j;
            bead(s<0?0xc47321:0x568689,x+.35*Math.sin(a),y+.024*Math.cos(i*4),-.36+.35*Math.cos(a),.031,.026,.021);
          }
        }
      }
      box(wood,0,1.457,-.38,.66,.09,.39);
      line(cream,[[-.289,1.51,-.38],[-.318,2.22,-.38],[0,2.31,-.38],[.318,2.22,-.38],[.289,1.51,-.38]],.033);
      for(let i=-2;i<=2;i++)cyl(gold,.1*i,1.883,-.38,.008,.771);
      cyl(wood,0,1.566,-.38,.061,.663).rotateZ(Math.PI/2);
      for(const s of [-1,1]){
        const x=.767*s;
        plate(x,1.05,.349,.427);
        const cheese=mesh(new T.CylinderGeometry(.417,.417,.254,20,1,false,-.92,1.84),s<0?honey:cream,x,1.27,.169);
        cheese.rotation.y=-.27*s;
        for(let i=-2;i<=2;i++)bead(s<0?crust:0x447878,x+i*.086,1.398,.368+.06*Math.cos(i*4),.035,.008,.035);
      }
    }else if(vendor==='thatch'){
      for(const [i,k] of ['strawhat','sunbonnet','harvestcrown'].entries()){
        const x=(i-1)*1.015,h=i===1?2.331:2.064;
        plate(x,1.41,-.355,.276);
        cyl(wood,x,(h+1.48)/2,-.355,.047,h-1.48);
        bead(cedar,x,h-.063,-.355,.183,.156,.183);
        fitClothes(dummy(x,h-.45,-.355,2.2,0),{head:k});
      }
      for(const i of [-2,-1,0,1,2])pumpkin(i*.652,1.06,.341,i%2?.219:.334,true);
    }else{
      // Embroidered drawstring pouches and a velvet pendant form.
      for(const s of [-1,1]){
        const x=1.037*s;
        bead(s<0?leaf:jade,x,1.748,-.38,.307,.359,.276);
        cyl(s<0?leaf:jade,x,2.08,-.38,.206,.211,.104);
        ring(gold,x,2.003,-.38,.145,.025);
        sunflower(x,1.738,-.11,.142);
        const bx=s*.765;
        cyl(cedar,bx,1.23,.367,.341,.353,.267);
        for(let i=0;i<5;i++)ring(0xd6a462,bx,1.089+i*.071,.367,.277+i*.015,.019);
        for(let i=0;i<50;i++){
          const r=.043*Math.sqrt(i);
          bead(s<0?honey:cream,bx+r*Math.sin(i*2.4),1.542-r*.45,.367+r*Math.cos(i*2.4),.03,.031,.062).rotateY(i*2.4);
        }
        pumpkin(s*1.425,1.046,.363,.259,false);
      }
      cyl(wood,0,1.573,-.381,.382,.322);
      cyl(gold,0,1.751,-.381,.398,.057);
      cyl(deep,0,1.98,-.381,.39,.413,.278);
      bead(deep,0,2.18,-.381,.39,.154,.39);
      fitClothes(dummy(0,.183,-.381,4.04,0),{neck:'acornpendant'});
    }
  }else if(!winter){
    // Willow shelves and bunches of marsh reeds.
    box(wood,0,1.22,-.43,3.61,.35,.62);
    box(0xbc8a41,0,1.417,-.43,3.7,.055,.69);
    const pearl=0xfff3d6,sea=0x479f80;
    for(const s of [-1,1]){
      const x=1.67*s;
      cyl(0xb1823b,x,1.65,-.55,.152,.41,.11);
      for(let j=0;j<5;j++)ring(cream,x,1.49+j*.076,-.55,.121+j*.008,.012);
      for(let j=-2;j<=2;j++){
        const y=2.62-.17*Math.abs(j),dx=.095*j;
        line(jade,[[x,1.71,-.55],[x+dx*.3,2,-.55],[x+dx,y,-.55]],.012);
        if(j%2===0)bead(0x774121,x+dx,y,-.55,.044,.139,.044).rotateZ(-dx);
        bead(j%2?0x648330:0x94a733,x+dx,2.04,-.545,.044,.305,.018).rotateZ(-dx*2.7);
      }
    }
    function tray(x,z,r){
      cyl(wood,x,1.106,z,r,.115,r*.89);
      ring(gold,x,1.16,z,r,.019);
    }
    function bust(x,y,z,k,size=3.2){
      const r=.093*size;
      cyl(gold,x,y+.033,z,r*1.06,.065);
      cyl(deep,x,y+.22,z,r,.38,r*.72);
      bead(deep,x,y+.408,z,r,.115,r);
      const mount=dummy(x,y+.4-size*.495,z,size,0);
      fitClothes(mount,{neck:k});
      for(const side of [-1,1]){
        line(gold,[[x+side*r,y+.4+size*.048,z+size*.03],[x+side*r*.81,y+.489,z-.044],[x,y+.456,z-r*.68]],.012);
      }
    }
    function coil(x,y,z){
      for(let j=0;j<5;j++)ring(j%2?cream:0xcd9446,x,y+j*.04,z,.213,.024);
    }
    function rail(){
      for(const s of [-1,1]){
        cyl(wood,s*1.33,1.965,-.49,.034,1.04);
        jewel(gold,s*1.33,2.51,-.49,.069);
      }
      box(wood,0,2.45,-.49,2.82,.063,.073);
    }
    if(vendor==='nacre'){
      for(const [i,k] of ['glassnecklace','pearlpendant'].entries()){
        const x=(i-.5)*1.32;
        const y=1.73;
        cyl(jade,x,(1.44+y)/2,-.38,.367,y-1.44);
        bust(x,y,-.38,k,3.7);
      }
      for(const s of [-1,1]){
        const x=s*1.12;
        tray(x,.38,.307);
        cyl(gold,x,1.44,.38,.018,.56);
        box(gold,x,1.72,.38,.526,.039,.043);
        for(const d of [-1,1]){
          const a=x+d*.163;
          ring(gold,a,1.658,.408,.073,.012).rotateX(-Math.PI/2);
          jewel(0x27d2ad,a,1.509,.414,.082);
        }
      }
      box(wood,0,1.13,.395,1.196,.15,.534);
      box(deep,0,1.215,.395,1.127,.044,.49);
      for(const x of [-.274,.274]){
        ring(gold,x,1.265,.395,.17,.019);
        for(let j=0;j<14;j++)bead(j%2?pearl:0xffb784,x+.17*Math.cos(j*Math.PI/7),1.269,.395+.17*Math.sin(j*Math.PI/7),.041);
      }
    }else if(vendor==='coral'){
      for(const s of [-1,1]){
        const x=.963*s;
        bead(0xe78764,x,1.54,-.384,.404,.108,.322);
        for(let j=-4;j<=4;j++){
          const a=j*.233;
          bead(j%2?0xf0a073:0xffc7a3,x+.237*Math.sin(a),1.556+.237*Math.cos(a),-.55,.093,.33,.064).rotateZ(-a);
        }
        bead(s<0?pearl:0x292537,x,1.711,-.218,.193);
        bead(0xfffdea,x-.061,1.808,-.065,.034);
      }
      cyl(jade,0,1.62,-.38,.391,.36);
      bust(0,1.8,-.38,'shellnecklace',4.1);
      for(const s of [-1,1]){
        const x=s*1.31;
        tray(x,.36,.314);
        for(let j=0;j<17;j++){
          const a=j*2.4,r=.05*Math.sqrt(j);
          bead(s<0?pearl:0x332d47,x+r*Math.cos(a),1.34-r*.74,.36+r*Math.sin(a),.066);
        }
      }
      for(let j=-5;j<=5;j++)cyl(0xd95e47,j*.091,1.25,.405,.028,.365,.014);
      box(0xe67759,0,1.427,.405,1.095,.102,.076);
      for(let j=-2;j<=2;j++)bead(0xff9b72,j*.192,1.505,.405,.093,.089,.038);
    }else if(vendor==='rigg'){
      // Lagoon raft with a billowing sail and a forked pennant.
      for(let i=-2;i<=2;i++)cyl(cedar,-.361,1.534,-.39+i*.129,.082,1.89).rotateZ(Math.PI/2);
      cyl(wood,-.49,2.126,-.408,.035,1.181);
      cloth(cream,14,10,(u,v)=>[-.45+u*(.094+.837*v),2.48-.823*v,-.395+.19*Math.sin(Math.PI*u)*v]);
      cloth(jade,10,6,(u,v)=>[-.53-u*(.035+.533*v),2.448-.788*v,-.39+.1*Math.sin(Math.PI*u)*v]);
      cloth(red,10,5,(u,v)=>[-.49+u*(.51-.17*Math.sin(Math.PI*v)),2.741-.213*v,-.417+.051*Math.sin(5*u)]);
      cyl(wood,1.036,1.798,-.347,.045,.694);
      bead(cedar,1.036,2.073,-.347,.19,.157,.19);
      fitClothes(dummy(1.036,1.642,-.347,2.42,-.28),{head:'reedhat'});
      for(const s of [-1,1]){
        coil(s*1.4,1.09,.33);
        coil(s*.85,1.09,.33);
        cyl(s<0?cream:jade,s*.276,1.193,.375,.139,.54).rotateZ(Math.PI/2);
        for(const d of [-1,1])ring(wood,s*.276+d*.167,1.193,.375,.139,.015).rotateY(Math.PI/2);
      }
    }else if(vendor==='brill'){
      rail();
      for(let i=-3;i<=3;i++){
        const x=i*.37;
        cyl(cream,x,2.361,-.49,.01,.184);
        cyl(0xb55527,x,2.196,-.49,.128,.179,.023,5);
        bead(i%2?0xce7436:0xb15425,x,1.892,-.49,.131,.292,.094);
        for(let j=-1;j<=1;j++)box(cream,x,1.94+j*.071,-.397,.151,.016,.011).rotateZ(.29);
        bead(ink,x+.043,1.731,-.42,.022);
      }
      for(const s of [-1,1]){
        const x=1.406*s;
        cyl(sea,x,1.207,.352,.241,.286,.141);
        ring(gold,x,1.35,.352,.24,.018);
        cyl(0x758535,x,1.348,.352,.218,.008);
        for(let i=0;i<5;i++)bead(pearl,x+.07*Math.sin(i*1.257),1.373,.352+.07*Math.cos(i*1.257),.043,.019,.077).rotateY(i*1.257);
        for(let j=0;j<3;j++)cyl(sea,s*.839,1.152+.101*j,.23,.232,.159,.134);
        ring(gold,s*.839,1.432,.23,.232,.013);
      }
      tray(0,.308,.464);
      cyl(0xc47630,0,1.226,.308,.397,.149,.354);
      bead(cream,0,1.291,.308,.412,.066,.412);
      for(let i=-1;i<=1;i++)bead(0x8a4723,i*.124,1.354,.308,.021,.009,.084).rotateY(.34);
      for(const x of [-1.31,1.31]){
        cyl(wood,x,1.42,.74,.017,.704);
        ring(gold,x,1.737,.8,.064,.015).rotateX(-Math.PI/2);
        cyl(gold,x,1.598,.8,.016,.2);
        box(gold,x,1.633,.8,.206,.025,.025);
        line(gold,[[x-.13,1.575,.8],[x,1.487,.8],[x+.13,1.575,.8]],.019);
      }
    }else if(vendor==='finn'){
      rail();
      for(let i=-3;i<=3;i++){
        const x=i*.362;
        cyl(cream,x,2.351,-.49,.009,.196);
        ring(gold,x,2.219,-.49,.049,.012).rotateX(-Math.PI/2);
        bead(i%2?gold:0xc65131,x,2.041,-.49,.087,.158,.066);
        line(gold,[[x,1.933,-.49],[x,1.739,-.49],[x+.116,1.761,-.49],[x+.114,1.839,-.49]],.015);
        for(const d of [-1,1])bead(i%2?cream:sea,x+d*.068,2.062,-.497,.043,.169,.028).rotateZ(-d*.53);
      }
      for(const s of [-1,1]){
        const x=1.287*s;
        cyl(wood,x,1.211,.321,.202,.325,.176);
        for(let j=-2;j<=2;j++){
          line(gold,[[x,1.314,.321],[x+j*.11,1.607,.321]],.011);
          bead([red,cream,sea,cream,red][j+2],x+j*.111,1.643,.321,.049,.172,.026).rotateZ(-j*.282);
        }
      }
      box(jade,0,1.239,.284,1.385,.375,.626);
      box(wood,0,1.461,.284,1.409,.122,.665);
      for(const s of [-1,1])box(gold,s*.431,1.398,.627,.097,.152,.047);
      line(gold,[[-.246,1.5,.284],[-.196,1.668,.284],[.196,1.668,.284],[.246,1.5,.284]],.031);
    }
  }else{
    // Two tiers leave the winter goods visible above the counter.
    box(deep,0,1.15,-.35,3.58,.22,.75);
    box(gold,0,1.28,-.35,3.64,.05,.78);
    for(const x of [-1.24,0,1.24]){
      cyl(wood,x,1.335,-.34,.352,.065);
      cyl(cedar,x,1.38,-.34,.32,.04);
    }
    if(vendor==='treacle'){
      // Painted tins, cocoa mugs, twisted pine toffees and maple candy on sticks.
      const caramel=0xe49738,chocolate=0x552616,cranberry=0xb22643;
      function tin(x,y,z,c){
        cyl(c,x,y+.236,z,.227,.47);
        for(const h of [.026,.42,.49])cyl(cream,x,y+h,z,.24,.028);
        cyl(c,x,y+.47,z,.246,.058);
        flake(x,y+.223,z+.229,.157,cream);
      }
      for(const s of [-1,1]){
        tin(s*1.24,1.4,-.34,s<0?cranberry:jade);
        tin(s*1.24,1.91,-.34,s<0?red:cranberry);
        const x=s*.62;
        cyl(cedar,x,1.35,-.31,.279,.092);
        cyl(s<0?jade:cranberry,x,1.61,-.31,.222,.43,.18);
        ring(cream,x,1.83,-.31,.22,.019);
        cyl(chocolate,x,1.822,-.31,.21,.01);
        ring(s<0?jade:cranberry,x+s*.224,1.63,-.31,.11,.032).rotateX(-Math.PI/2);
        flake(x,1.62,-.1,.116,cream);
        for(let i=0;i<4;i++)box(cream,x+.081*Math.sin(i*1.6),1.858,-.31+.08*Math.cos(i*1.6),.085,.074,.085).rotateY(i);
        line(gold,[[x,1.94,-.31],[x-.05,2.05,-.31],[x+.043,2.16,-.31],[x,2.25,-.31]],.012);
        const bx=s*1.26;
        cyl(0x994b31,bx,1.18,.395,.305,.26,.216);
        ring(caramel,bx,1.31,.395,.299,.024);
        for(let i=0;i<9;i++){
          const a=i*2.4,r=i<6?.179:.079;
          const tx=bx+r*Math.cos(a),tz=.395+r*Math.sin(a),ty=i<6?1.35:1.48;
          bead(i%2?caramel:cranberry,tx,ty,tz,.097,.065,.066);
          for(const d of [-1,1])cyl(cream,tx+d*.115,ty,tz,.048,.067,.014,6).rotateZ(-d*Math.PI/2);
        }
      }
      cyl(wood,0,1.47,-.34,.28,.14);
      cyl(0x9e5034,0,1.77,-.34,.32,.49,.24);
      ring(caramel,0,2.01,-.34,.315,.029);
      for(let i=-2;i<=2;i++){
        const x=i*.197,h=2.48-i*i*.066;
        line(0xcc9157,[[x*.25,1.91,-.34],[x*.65,2.15,-.34],[x,h,-.34]],.016);
        for(let j=-1;j<=1;j++)bead(caramel,x+j*.056,h-Math.abs(j)*.026,-.34,.049,.113,.037).rotateZ(-j*.77);
      }
      box(cedar,0,1.102,.405,1.42,.109,.595);
      box(cream,0,1.164,.405,1.38,.075,.56);
      for(let i=-2;i<=2;i++){
        box(caramel,i*.254,1.244,.38,.172,.079,.31).rotateY(.1*i);
        box(0xcb905b,i*.254,1.226,.593,.042,.026,.185);
      }
    }else if(vendor==='spruce'){
      // Carved owls flank the miniature racing sled.
      for(const s of [-1,1]){
        const x=s*1.24;
        bead(0xad6032,x,1.763,-.34,.278,.37,.25);
        bead(0xe3a958,x,1.72,-.193,.204,.255,.13);
        bead(0x98512c,x,2.11,-.34,.342,.272,.27);
        for(const d of [-1,1]){
          cyl(0x98512c,x+d*.216,2.341,-.36,.005,.249,.115,5).rotateZ(-d*.37);
          bead(0x7a3925,x+d*.242,1.79,-.305,.093,.251,.19).rotateZ(d*.23);
          bead(cream,x+d*.133,2.12,-.116,.136,.143,.064);
          bead(0xf5a525,x+d*.133,2.12,-.063,.092,.094,.034);
          bead(ink,x+d*.133,2.12,-.034,.051);
          bead(cream,x+d*.146,2.143,.008,.018);
          bead(0x7a3925,x+d*.103,1.44,-.25,.097,.052,.14);
        }
        jewel(0xf29a29,x,2.025,-.029,.069);
        for(let i=-1;i<=1;i++)jewel(0x9e512b,x+i*.083,1.765,-.06,.03);
      }
      // A red slatted deck with swept steel runners and tow rope.
      for(const z of [-.57,-.12]){
        line(gold,[[-.79,1.44,z],[-.58,1.405,z],[.58,1.405,z],[.799,1.53,z],[.75,1.683,z]],.036);
        for(const x of [-.48,.48])box(0x913922,x,1.558,z,.082,.28,.066).rotateZ(-x*.48);
      }
      for(let i=-2;i<=2;i++)box(i%2?0xb92332:0xd04a37,0,1.708,-.34+i*.123,1.46,.069,.111);
      for(const x of [-.48,.48])box(0x843d25,x,1.642,-.34,.089,.075,.619);
      line(0xd99a48,[[.74,1.67,-.57],[.832,1.95,-.32],[.74,1.67,-.12]],.018);
      for(const s of [-1,1]){
        const x=s*1.175;
        cyl(wood,x,1.114,.415,.291,.132,.324);
        ring(gold,x,1.165,.415,.293,.021);
        bead(cream,x,1.205,.415,.271,.073,.271);
        for(let i=0;i<3;i++)cyl(i%2?jade:deep,x,1.34+i*.081,.417,.003,.265,.167-i*.035,9);
        for(let i=0;i<10;i++)bead(cream,x+.211*Math.cos(i*2.4),1.285+.036*i,.415+.141*Math.sin(i*2.4),.018);
        glass.push([x,1.436,.415]);
      }
      cyl(deep,-.419,1.117,.412,.381,.107,.406);
      cyl(gold,.415,1.09,.41,.267,.06);
      cyl(deep,.415,1.315,.41,.244,.4,.217);
      bead(deep,.415,1.51,.41,.244,.093,.244);
      fitClothes(dummy(.415,.173,.41,2.72,0),{neck:'frostpendant'});
      for(let i=-2;i<=2;i++){
        const h=.42-.092*Math.abs(i);
        jewel(i%2?0x259ad0:0x8aeaff,-.419+i*.134,1.17+h*.59,.42+.063*(i%2),h*.52).rotation.z=-i*.27;
      }
    }else if(vendor==='purl'){
      // The sweater hangs on a turned wood dress form.
      cyl(wood,0,1.94,-.34,.057,1.09);
      bead(cedar,0,2.51,-.34,.12,.11,.12);
      const sweater=dummy(0,.41,-.34,3.62,0);
      torso(sweater);
      fitClothes(sweater,{body:'snowsweater'});
      for(const side of [-1,1]){
        const x=1.24*side;
        cyl(cedar,x,1.78,-.34,.048,.8);
        bead(wood,x,2.14,-.34,side<0?.226:.159,.22,.16);
        if(side<0){
          fitClothes(dummy(x,1.79,-.31,1.9,.15),{ears:'earmuffs'});
        }else{
          fitClothes(dummy(x,.72,-.34,2.65,-.22),{neck:'scarf'});
        }
        // Knitting baskets with wound wool and crossed needles.
        const bx=side*1.23;
        cyl(0x935731,bx,1.21,.39,.308,.31,.235);
        for(let i=0;i<5;i++)ring(i%2?0xc88c59:0xe1ac6c,bx,1.09+i*.063,.39,.25+i*.014,.023);
        for(let i=0;i<3;i++){
          const wx=bx+(i-1)*.156,wy=i===1?1.51:1.4;
          bead([cream,red,0xad3652][i],wx,wy,.4,.135);
          for(let j=-1;j<=1;j++)ring([gold,jade,0xd85066][i],wx,wy+j*.031,.4,.132,.007).rotateY(.65);
        }
        for(const d of [-1,1]){
          cyl(0xe2ae77,bx+d*.062,1.58,.31,.013,.55).rotateZ(-d*.35);
          bead(cedar,bx+d*.156,1.84,.31,.033);
        }
      }
      for(let i=0;i<3;i++){
        box([jade,red,cream][i],0,1.13+i*.119,.39,.83,.117,.53);
        box(i===2?jade:cream,0,1.13+i*.119,.66,.79,.019,.012);
      }
    }else{
      function footwear(x,y,z,size,turn,key){
        const m=dummy(x,y,z,size,turn);
        for(const [side,d] of [['L',-1],['R',1]]){
          const leg=new T.Group(),pivot=[48*d,621,0];
          const knee=garment(m,'knee'+d,pivot),ankle=garment(m,'ankle'+d);
          knee.position.set(48*d*.9/668,153*.9/668,0);
          leg.userData={knee,ankle};
          m.userData['leg'+side]=leg;

        }
        fitClothes(m,{feet:key});
      }
      footwear(-1.24,1.4,-.32,3.17,.35,'boots');
      // Soft display forms show the rolled fleece and knitted ribs.
      for(const d of [-1,1]){
        const x=1.24+.177*d;
        const wool=0xe9d3ac;
        bead(wool,x-.05,1.51,-.244,.146,.116,.255).rotateY(-.33);
        bead(cream,x-.111,1.506,-.083,.143,.105,.122);
        cyl(wool,x,1.717,-.36,.136,.408,.126);
        for(let j=0;j<16;j++){
          const a=j*Math.PI/8;
          cyl(wool,x+.128*Math.sin(a),1.75,-.36+.128*Math.cos(a),.012,.249);
        }
        for(const y of [1.785,1.845])ring(0x973640,x,y,-.36,.139,.015);
        ring(cream,x,1.922,-.36,.126,.042);
        cyl(0x986c52,x,1.926,-.36,.094,.012);
      }
      for(const side of [-1,1]){
        const skate=iceSkate();
        skate.scale.setScalar(3.12);
        skate.position.set(side*.21,1.4,-.39+side*.047);
        skate.rotation.y=-.67;
        root.add(skate);
      }
      // Hide samples, wax tins and the cobbler's tools.
      box(wood,0,2.32,-.83,3.88,.067,.065);
      for(let i=-4;i<=4;i++){
        const x=i*.38;
        ring(gold,x,2.27,-.81,.052,.009).rotateX(-Math.PI/2);
        box([0x884027,cream,0xc48655,red][(i+4)%4],x,2.135,-.81,.24,.23,.042);
        box(gold,x,2.185,-.783,.058,.018,.012);
      }
      for(const side of [-1,1]){
        const x=1.26*side;
        for(let i=0;i<3;i++){
          box([jade,cedar,deep][i],x,1.12+i*.145,.38,.69,.14,.46);
          box(i%2?gold:cream,x,1.175+i*.145,.38,.714,.044,.48);
          box(cream,x,1.1+i*.145,.618,.165,.055,.014);
        }
      }
      for(const x of [-.55,-.29]){
        cyl(wood,x,1.12,.46,.115,.12);
        cyl(gold,x,1.2,.46,.123,.04);
      }
      cyl(0xb57038,.29,1.125,.46,.036,.69).rotateZ(Math.PI/2);
      cyl(ink,.54,1.145,.46,.084,.355).rotateX(Math.PI/2);
    }
  }
  // Batch the static display into one vertex-colored mesh.
  root.updateMatrixWorld(true);
  const parts=[];
  root.traverse(m=>{
    if(!m.isMesh)return;
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);g.deleteAttribute('uv');
    const colors=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
  });
  const stall=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8}));
  stall.name=lunar?silverShops[vendor].title:underground?rootShops[vendor].title:ever?everShops[vendor][1]:{crumb:'Crumb’s Bakery',curd:'Curd’s Cheese Shop',thatch:'Thatch’s Harvest Hats',barleycorn:'Barleycorn’s Seeds',brill:'Brill’s Fish Market',coral:'Coral’s Pearl Stand',rigg:'Rigg’s Sail Loft',finn:'Finn’s Tackle Shop',purl:'Purl’s Winter Knits',welt:'Welt’s Boot Shop',nacre:'Nacre’s Lagoon Bazaar',
    treacle:'Treacle’s Sweet Shop',spruce:'Spruce’s Woodcraft'}[vendor];
  stall.castShadow=stall.receiveShadow=true;
  for(const center of glass){
    const globe=new T.Mesh(new T.SphereGeometry(.327,28,20),
      new T.MeshStandardMaterial({color:0x8cdafa,transparent:true,opacity:.22,roughness:.16,depthWrite:false}));
    globe.position.set(...center);stall.add(globe);
  }
  if(lunar){
    const glow=new T.MeshStandardMaterial({color:0xafffff,emissive:0x56dfff,emissiveIntensity:1.3});
    for(const d of [-1,1]){
      const lamp=new T.Mesh(new T.CylinderGeometry(.119,.107,.25,8),glow);
      lamp.position.set(d*1.76,2.43,1.02);stall.add(lamp);
    }
  }
  return stall;
}
