import {buildBridge} from './boughBridge.js';
import * as T from 'three';
export const fairground={x:12,y:7.1,z:37.5,r:4.1};
export const cottage={x:1,y:7.85,z:48,r:5.6,step:7.5};
export const garden={x:10.45,z:cottage.z,y:cottage.y,r:4.9};
export const beds=[-1,1].flatMap(side=>[-1,0,1].map(i=>({
  x:garden.x+i*2.36,z:garden.z+side*1.77
})));
export const districts=[
 ['Great Heartwood',-7,13,-15,11],['Highcanopy',15,17,-17,7],
 ['Learning Leaves',-28,11,-7,7.5],['Millroot',-34,6,11,6.4],
 ['Market Circle',3,8,9,10],['Greenhollow',1,5,28,8.2],
 ['Hollowbrook Docks',20,.55,41,4],['Root Entrance',-16,1,34,3]
];
export function buildEverbough(game=null){
 const railsLater=[];
 const city=new T.Group();city.name='Everbough';
 let seed=21;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const pick=a=>a[Math.floor(rand()*a.length)],tau=2*Math.PI,V=(...a)=>new T.Vector3(...a);
 const bark=0x533523,dark=0x352420,timber=0x81492a,oak=0xb47742,plank=0xc99053,brass=0xe3a247,
 cream=0xffdf9e,stone=0xa99877,slate=0x575455,glow=0xffd677,teal=0x346964,blue=0x3b6178,violet=0x674678,
 greens=[0x516434,0x70833c,0x354c2a,0x889344,0x506831],woods=[0x644129,0x805533,0x593822,0x72472e],stones=[0x958362,0xad9a74,0x80775f,0x655f4d],roofColors=[0x9a4931,0x984323,0xc36637];
 const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1),gem=new T.IcosahedronGeometry(1),tip=new T.ConeGeometry(1,1,8),disc=new T.CylinderGeometry(1,1,1,32),pole=new T.CylinderGeometry(1,1,1,7),taper=new T.CylinderGeometry(.64,1,1,8),rim=new T.TorusGeometry(1,.058,5,32);
 const mat=new T.MeshStandardMaterial({flatShading:true,roughness:.94}),lit=new T.MeshBasicMaterial();
 const batches=new Map(),tmp=new T.Object3D(),up=V(0,1,0);
 let section;
 function district(name){section=new T.Group();section.name=name;city.add(section)}
 function put(g,c,x,y,z,w,h,d,a=0,b=0,e=0,q=null){
   const key=section.id+'-'+g.id+'-'+(c===glow);
   if(!batches.has(key))batches.set(key,{section,g,items:[],material:c===glow?lit:mat});
   tmp.position.set(x,y,z);tmp.scale.set(w,h,d);if(q)tmp.quaternion.copy(q);else tmp.rotation.set(a,b,e);
   tmp.updateMatrix();batches.get(key).items.push([tmp.matrix.clone(),new T.Color(c)]);
 }
 const box=(...a)=>put(cube,...a),lump=(...a)=>put(rock,...a);
 function cylinder(c,x,y,z,r,h,g=pole){put(g,c,x,y,z,r,h,r)}
 function beam(c,start,end,r,g=pole){
   const a=V(...start),b=V(...end),p=a.clone().lerp(b,.5),v=b.sub(a);
   if(v.length()<.001)return;
   put(g,c,p.x,p.y,p.z,r,v.length(),r,0,0,0,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
 }
 function path(c,pts,r,g=pole){for(let i=1;i<pts.length;i++)beam(c,pts[i-1],pts[i],r,g)}
 function lamp(x,y,z){
   cylinder(dark,x,y+.65,z,.065,1.35);cylinder(glow,x,y+1.47,z,.145,.38);
   cylinder(brass,x,y+1.74,z,.238,.21,tip);cylinder(dark,x,y+1.22,z,.186,.09);
 }
 function bush(x,y,z,r=1){
   lump(pick(greens),x,y,z,r,r*.83,r*.91,.15,rand()*4,.18);
   if(r<1.2)for(let j=0;j<3;j++)put(gem,pick([cream,brass,0xef6940,0xd38bc1]),x+(rand()-.5)*r,y+r*.73,z+(rand()-.5)*r,.109,.13,.11);
 }
 function pine(x,y,z,h){
   cylinder(bark,x,y+h*.34,z,h*.045,h*.69,taper);
   for(let i=0;i<3;i++)cylinder([0x233d31,0x385535,0x597137][i],x,y+h*(.42+i*.21),z,h*(.23-i*.042),h*.53,tip);
 }
 function roots(x,y,z,r){
   cylinder(bark,x,y/2-.76,z,r*.72,y+.42,taper);
   for(let i=0;i<11;i++){
     const a=tau*i/11,dx=Math.sin(a),dz=Math.cos(a),q=(d,h)=>[x+dx*d*r,h,z+dz*d*r],c=pick(woods);
     const k=q(.61,.21*y),m=q(.73,Math.min(y*.64,y-r*.21-.52));
     beam(c,q(1.15,-.65),k,r*.25,taper);beam(c,k,m,r*.19,taper);
     beam(c,m,q(.9,y-r*.155-.46),r*.19,taper);beam(dark,q(.39,.54*y),q(.88,y-r*.115-.42),r*.14,taper);
     beam(c,k,q(.34,y-r*.18-.45),r*.21,taper);
     lump(pick(greens),...q(.97,.34),r*.19,r*.12,r*.165);
   }
 }
 function deck(x,y,z,r,gaps=[],garden=true){
   game?.deck(x,y,z,r);
   roots(x,y,z,r);
   cylinder(dark,x,y-.58,z,r*.98,.99,disc);
   cylinder(oak,x,y-.19,z,r,.34,disc);
   cylinder(garden?0x92884a:0xb4a483,x,y-.012,z,r*.93,.06,disc);
   const n=44;
   for(let i=0;i<n;i++){
     const a=i*tau/n,X=x+Math.sin(a)*r*.97,Z=z+Math.cos(a)*r*.97;
     box(pick([oak,plank,0xad7241]),X,y,Z,r*.136,.134,r*.101,0,a);
     if(!game&&gaps.some(t=>Math.cos(a-t)>.951))continue;
     const deckSection=section;
     railsLater.push(()=>{
     if(game?.opening(X,Z))return;
     // Leave an opening along the shared edge of adjoining level decks.
     if(game?.joinsDeck(x,y,z,X,Z))return;
     section=deckSection;
     cylinder(woodAt(i),X,y+.31,Z,.084,1.01);
     box(oak,X,y+.75,Z,r*.15,.078,.092,0,a);
     if(i%6===0)lamp(X,y,Z);
     if(i%6===0&&garden)bush(x+(X-x)*.994,y+.12,z+(Z-z)*.994,.28);
     if(i%3===0)box(timber,X,y-.59,Z,.19,1.45,.17,0,a);
     });
   }
 }
 function woodAt(i){return woods[i%4]}
 function bridge(points,w=2.16){
   buildBridge(points,w,{section,game,beam,cylinder,lamp,oak,brass,bark});
 }
 function hut(x,y,z,s,c,angle=0,id){
   if(id)game?.door(id,x,z,s*1.85,angle);
   game?.solid(x,z,s*1.85);
   const p=(u,v,w)=>[x+s*(u*Math.cos(angle)+w*Math.sin(angle)),y+s*v,z+s*(w*Math.cos(angle)-u*Math.sin(angle))];
   function block(col,u,v,w,b,h,d,rz=0){box(col,...p(u,v,w),b*s,h*s,d*s,0,angle,rz)}
   block(cream,0,1.24,0,3.36,2.47,2.85);
   block(timber,0,.23,0,3.61,.45,3.08);
   for(const d of [-1,1]){
     for(const k of [-1,1])block(bark,d*1.66,1.24,k*1.42,.2,2.61,.2);
     block(woodAt(3),d*1.71,1.55,0,.09,1.06,1.13);
     block(glow,d*1.77,1.55,0,.06,.79,.93);
     block(woodAt(1),d*1.81,1.55,0,.045,.89,.08);
     block(bark,d*1.04,1.45,1.46,.76,1.12,.11);
     block(glow,d*1.04,1.45,1.55,.58,.86,.088);
     block(timber,d*1.04,1.45,1.62,.082,.9,.066);
     block(timber,d*1.04,1.45,1.62,.64,.08,.07);
     for(let i=0;i<5;i++)block(c,d*1.023,3.34,(i-2)*.81,2.94,.196,.798,-d*.779);
     block(oak,d*1.03,3.32,2.058,2.94,.149,.135,-d*.779);
     block(timber,d*1.02,2.38,0,2.12,.23,3.4);
     for(let k=0;k<8;k++)block(honey,d*(k+.5)*.217,2.36+(8-k)*.116,0,.222,(8-k)*.232,3);
   }
   block(bark,0,1.03,1.48,1,2.06,.154);
   block(teal,0,.87,1.583,.81,1.72,.09);
   block(brass,.23,1,1.65,.117,.117,.12);
   block(woodAt(2),0,4.38,0,.19,.17,4.38);
   block(stone,1.12,3.61,-.86,.51,1.69,.56);block(slate,1.12,4.49,-.86,.64,.18,.68);
   cylinder(glow,...p(0,3.02,1.54),s*.274,s*.45);
   for(let k=0;k<2;k++)block(oak,0,.17-k*.11,1.79+k*.34,1.42,.21,.47);
   bush(...p(-1.52,.24,1.86),.48*s);lamp(...p(1.65,0,2));
 }
 const honey=0xad6734;
 function tower(x,y,z,r,h,c){
   game?.solid(x,z,r*1.12);
   cylinder(cream,x,y+h/2,z,r,h);
   for(const dy of [.24,h*.58,h-.1])cylinder(woodAt(1),x,y+dy,z,r*1.12,.26);
   for(let i=0;i<7;i++){
     const a=i*tau/7;
     for(const Y of [h*.35,h*.79])box(dark,x+r*.949*Math.sin(a),y+Y,z+r*.949*Math.cos(a),r*.46,h*.234,.09,0,a);
     for(const Y of [h*.35,h*.79])box(glow,x+r*.99*Math.sin(a),y+Y,z+r*.99*Math.cos(a),r*.278,h*.18,.1,0,a);
   }
   cylinder(c,x,y+h+r*.68,z,r*1.53,1.42*r,taper);
   cylinder(c,x,y+h+2.34*r,z,r,2.38*r,tip);
   cylinder(brass,x,y+h+3.6*r,z,.068,.89);lump(brass,x,y+h+4.03*r,z,.18,.25,.18);
 }
 district('Forest floor');
 cylinder(0x597039,-3,-2.79,4,57,4.88,disc);
 for(let i=0;i<570;i++){
   const a=rand()*tau,r=Math.sqrt(rand())*54,x=-3+Math.sin(a)*r,z=4+Math.cos(a)*r;
   if(r>43&&z<16){pine(x,-.6,z,5+rand()*13);continue}
   if(r>40&&z>31)continue;
   if(r<39&&z>17)continue;
   lump(pick(greens),x,-.54,z,1+rand()*3,.6+rand()*2,1+rand()*3);
 }
 for(let i=0;i<125;i++){
   const a=i*2.4,r=43+rand()*10,x=-3+Math.sin(a)*r,z=4+Math.cos(a)*r;
   if(z>15)continue;
   const h=5+rand()*(z<0?14:6);
   cylinder(bark,x,h/2-1,z,.69,h,taper);
   for(let j=0;j<3;j++)bush(x+rand()*4-2,h-1+rand()*2,z+rand()*4-2,2+rand()*2.8);
 }
 district('Hollowbrook river');
 function stream(points,w){
   const curve=new T.CatmullRomCurve3(points.map(a=>V(...a))),count=Math.ceil(curve.getLength());
   for(let i=0;i<count;i++){
     const p=curve.getPointAt(i/count),v=curve.getTangentAt(i/count),a=Math.atan2(v.x,v.z);
     box(pick([0x377587,0x377887,0x397887]),p.x,p.y,p.z,w,.22,1.45,0,a);
     for(const d of [-1,1]){
       const b=d*(w/2+rand()*.6),x=p.x+Math.cos(a)*b,z=p.z-Math.sin(a)*b;
       lump(pick(stones),x,p.y+.09,z,.6+rand()*.6,.34+rand()*.55,.81);
       if(rand()<.48)bush(x,p.y+.55,z,.51+rand()*.49);
     }
     box(0x82b5b2,p.x+(rand()-.5)*w*.65,p.y+.124,p.z,.085,.018,.47+rand(),0,a);
   }
 }
 stream([[-29,0,-10],[-26,0,13],[-21,0,22],[-5,0,24],[10,0,33],[17,0,41],[13,0,49],[3,0,56]],6);
 stream([[-46,0,23],[-38,0,24],[-32,0,20],[-22,0,22]],4);
 function falls(x,z,y,h,w){
   for(let i=0;i<12;i++){
     const X=x+(i/12-.46)*w;
     box(pick([0x47899b,0x6fa8b7,0xa1ced2]),X,y-h/2,z+rand()*.22,w/11,h,.34);
     lump(0xc8e5d8,X,y-h+.12,z+.29,.37,.14+rand()*.27,.52);
   }
 }
 district(districts[0][0]);
 deck(-7,13,-15,11,[0,.41,1.55,-1.22]);
 // Hollow split trunk with radial roots and a fan of branches.
 for(let i=0;i<15;i++){
   const a=1.02+i*(tau-2.04)/14,dx=Math.sin(a),dz=Math.cos(a);
   const p=(r,h)=>[-7+r*dx,h,-17+r*dz];
   game?.solid(p(6,12)[0],p(6,12)[2],2.14);
   beam(pick(woods),p(6,12),p(5,22),2.34,taper);
   beam(pick(woods),p(5,20),p(10,29),1.53,taper);
   beam(bark,p(5,21),p(14,29.6),.77,taper);
 }
 for(let i=0;i<58;i++){
   const a=i*2.4,r=Math.sqrt(rand())*14;
   bush(-7+Math.sin(a)*r,31-r*.095+rand()*1.9,-17+Math.cos(a)*r,2.86+rand()*2.69);
 }
 for(let j=-4;j<=4;j++)game?.solid(-7+j*1.08,-13.03,.93);
 game?.solid(19,-18,1.57);
 if(game){
   game.door('library',-7,-12.26,0,0);
   function portal(id,x,y,z,r,a){
     game.door(id,x,z,r,a);
     const panel=(color,d,w,h)=>box(color,x+Math.sin(a)*d,y+h/2,z+Math.cos(a)*d,w,h,.14,0,a);
     panel(brass,r,1.12,1.74);
     panel(bark,r+.06,.98,1.66);
     panel(oak,r+.12,.8,1.55);
     box(brass,x+Math.sin(a)*(r+.24)+.28*Math.cos(a),y+.68,z+Math.cos(a)*(r+.24)-.28*Math.sin(a),.12,.12,.12);
   }
   portal('glimmer',11.84,17,-18.7,1.41*1.12,-1.2);
   portal('observatory',19,17,-18,1.57,0);
   portal('archive',-30.8,11,-9.3,1.69*1.12,-1.8);
   portal('studio',-24.83,11,-8,1.28*1.12,1.5);
 }
 box(dark,-7,18,-14.56,10.1,10,.98);
 for(let i=0;i<7;i++){
   box(oak,-7,13.59+i*1.19,-13.74,10,.15,1.08);
   for(let j=0;j<29;j++){
     const h=rand()*.44+.53;
     box(pick([0x862e22,0xb07b31,0x40574e,0x654635,0x914531]),-11.65+j*.33,13.68+i*1.19+h/2,-13.69,.288,h,.65);
   }
 }
 const arch=[];
 for(let i=0;i<=18;i++)arch.push([-7+5.36*Math.cos(i*Math.PI/18),13+9.89*Math.sin(i*Math.PI/18),-12.7]);
 path(woodAt(1),arch,.59);path(brass,arch.map(([x,y,z])=>[x,y,z+.54]),.074);
 for(const s of [-1,1]){
   for(let i=0;i<4;i++)lamp(-7+s*4.14,13+i*1.78,-13.31);
   hut(-7+s*7.45,13,-13,.7,teal,-s*.5,s<0?'inkwell':'glowworth');
   for(let i=0;i<5;i++)bush(-7+s*(4+rand()*3),13.31,-9+rand()*2,1.03);
 }
 // Keep the seeded placements in the other districts unchanged.
 for(let i=0;i<36;i++)rand();
 // Paired panel doors under a fanlight at the centre of the book arch.
 const walnut=0x57271f,verdigris=0x174544;
 box(walnut,-7,14.59,-13.04,3.84,3.16,.56);
 put(disc,verdigris,-7,16.13,-13.03,1.92,.46,1.92,Math.PI/2);
 for(let i=0;i<=16;i++){
   const a=Math.PI*i/16;
   const x=-7+1.91*Math.cos(a),y=16.13+1.91*Math.sin(a);
   box(i%2?timber:oak,x,y,-12.72,.38,.42,.46,0,0,a);
   if(i%2===0)beam(brass,[-7,16.13,-12.73],[x,y,-12.73],.036);
   lump(glow,x,y,-12.47,.049,.049,.049);
 }
 for(const r of [.52,1.61,1.74,2.12]){
   const arc=Array.from({length:33},(_,i)=>[-7+r*Math.cos(i*Math.PI/32),16.13+r*Math.sin(i*Math.PI/32),-12.47]);
   path(brass,arc,.043);
 }
 for(const s of [-1,1]){
   const x=-7+s*.88;
   box(verdigris,x,14.65,-12.67,1.69,2.99,.17);
   for(const y of [13.82,15.31]){
     box(walnut,x,y,-12.54,1.36,1.23,.13);
     box(0x773c29,x,y,-12.46,1.21,1.06,.09);
     for(const d of [-1,1]){
       box(brass,x+d*.63,y,-12.39,.041,1.14,.04);
       box(brass,x,y+d*.57,-12.39,1.3,.041,.04);
     }
     box(brass,x,y,-12.38,.49,.49,.046,0,0,Math.PI/4);
     box(verdigris,x,y,-12.34,.39,.39,.057,0,0,Math.PI/4);
     lump(glow,x,y,-12.3,.083,.129,.065);
   }
   cylinder(walnut,-7+s*1.94,14.61,-12.73,.221,3.2);
   for(const y of [13.21,13.38,15.97,16.12])cylinder(brass,-7+s*1.94,y,-12.73,.28,.1);
   put(rim,brass,-7+s*.254,14.43,-12.26,.137,.184,.21);
   lump(brass,-7+s*.254,14.59,-12.29,.087,.095,.095);
   lamp(-7+s*2.72,13,-12.6);
 }
 box(brass,-7,14.65,-12.5,.057,3.04,.14);
 box(brass,-7,16.13,-12.49,3.76,.098,.12);
 box(0x772033,-7,13.086,-10.42,3.64,.021,4.26);
 for(const s of [-1,1])box(brass,-7+s*1.65,13.102,-10.42,.048,.014,4.26);

 district(districts[1][0]);
 deck(15,17,-17,7,[-1.57,0]);
 tower(11.84,17,-18.7,1.41,5.24,teal);hut(14,17,-15,.91,teal,0,'meridian');
 cylinder(woodAt(2),19,19.6,-18,1.57,5.2,taper);
 cylinder(oak,19,22.3,-18,3.16,.45,disc);tower(18.2,22.45,-18,1.19,2.73,teal);
 for(let j=0;j<13;j++){
   const a=tau*j/13;cylinder(bark,19+2.93*Math.cos(a),22.76,-18+2.93*Math.sin(a),.072,1);
 }
 const scope=[20.6,24.6,-16.8];
 for(let i=0;i<3;i++)beam(timber,[20.6+Math.cos(i*2.1),22.52,-16.8+Math.sin(i*2.1)],scope,.106);
 for(let i=0;i<4;i++){
   const pt=d=>[20.6+d*.81,24.6+d*.68,-16.8+d*.18];
   beam(i%2?slate:timber,pt(i-1),pt(i),.24+.071*i);
   beam(brass,pt(i-.13),pt(i),.29+.071*i);
   if(i===3)beam(blue,pt(i),pt(i+.08),.45);
 }
 district(districts[2][0]);
 deck(-28,11,-7,7.5,[1.97,-.39]);
 tower(-30.8,11,-9.3,1.69,6.02,violet);tower(-24.83,11,-8,1.28,4.9,violet);
 hut(-28,11,-5.95,1.38,violet,0,'school');if(!game)hut(-32.47,11,-5,.82,violet,.43);
 for(const d of [-1,1]){
   box(violet,-28+d*2.1,12.73,-3.42,.54,2.01,.085);
   box(brass,-28+d*2.1,12.46,-3.35,.26,.26,.066,0,0,.785);
 }
 falls(-26,.39,11,10.97,2.66);
 district(districts[3][0]);
 deck(-34,6,11,6.4,[2.87,1.5,.43]);
 hut(-35.6,6,9.63,1.22,teal,.21,'tumble');
 for(let i=0;i<7;i++)box(woodAt(i),-32+i%3,6.53+Math.floor(i/3),9,.93,.94,.89);
 falls(-37.5,16.1,6,5.97,2.57);
 if(game)district("Mill wheel");
 for(const dz of [0,1.43]){
   put(rim,timber,-37.68,3.23,16.5+dz,2.96,2.96,2.96);
   for(let i=0;i<12;i++){
     const a=i*tau/12,X=-37.68+Math.cos(a)*2.9,Y=3.23+Math.sin(a)*2.9;
     beam(oak,[-37.68,3.23,16.5+dz],[X,Y,16.5+dz],.121);
     if(!dz)box(plank,X,Y,17.21,.7,.17,1.85,0,0,a);
   }
 }
 put(pole,dark,-37.68,3.23,17,.37,4,.37,Math.PI/2);
 if(game)game.wheel=section;
 district(districts[4][0]);
 game?.solid(3,9,2.91);
 deck(3,8,9,10,[0,.97,2.5,-2.74,-1.47,-.94],false);
 for(const r of [3.69,6.01,8.41]){
   for(let j=0;j<48;j++){
     const a=j*tau/48;
     box(pick([0xc6ae83,0xd1bb94,0xbea787]),3+r*Math.sin(a),8.067,9+r*Math.cos(a),r*.126,.091,.61,0,a);
   }
 }
 const plazaSection=section;
 if(!game)district("Fountain preview");
 for(const [r,h,y,c] of [[2.91,.26,8.16,slate],[2.64,.39,8.44,stone],[2.41,.1,8.66,0x5dacb2],[.74,1.24,9.2,slate],[1.29,.26,9.86,stone],[1.12,.11,10.04,0x66bbbd],[.41,1.15,10.54,slate]])cylinder(c,3,y,9,r,h,disc);
 put(gem,0x96e3ee,3,11.43,9,.5,.93,.5);
 for(let j=0;j<6;j++){
   const a=j*tau/6;
   path(0x9bdae2,Array.from({length:8},(_,i)=>[3+Math.cos(a)*(1+i*.17),10.04+.113*i-.043*i*i,9+Math.sin(a)*(1+i*.17)]),.055);
 }
 if(!game)district("Day stalls preview");
 const colors=[0xc5832b,violet,teal,0x993734,0x435589,0xab4834,0xd59b2c,0x895f97];
 if(!game)for(const [i,a] of [.41,1.37,2.06,2.94,3.98,4.38,5.79,5.02].entries()){
   const X=3+8*Math.sin(a),Z=9+8*Math.cos(a),c=colors[i];
   const local=(x,y,z)=>[X+x*Math.cos(a)+z*Math.sin(a),8.13+y,Z+z*Math.cos(a)-x*Math.sin(a)];
   for(const d of [-1,1])for(const e of [-1,1])cylinder(bark,...local(d*1.14,1,e*.76),.074,2.06);
   box(woodAt(i),...local(0,.42,-.51),2.5,.89,.89,0,a);
   box(oak,...local(0,.932,-.51),2.61,.147,.98,0,a);
   for(let j=-3;j<=3;j++)lump(pick([0xc5492b,brass,cream,0x69883c]),...local(j*.32,1.18,-.57),.19,.2,.2);
   for(const d of [-1,1])box(c,...local(.736*d,2.38,0),1.85,.142,2.556,0,a,-d*.57);
   box(brass,...local(0,2.91,0),.11,.114,2.75,0,a);
   lamp(...local(1.27,0,-.92));
 }
 section=plazaSection;
 // Small merchant balconies outside the trading ring.
 for(const [x,y,z,c] of [[22,10,5,0xb7572f],[-14,9,6,0xb04a5a],[19,13,-4,blue]]){
   deck(x,y,z,4.1,[0,1.57,-1.57]);if(!game)hut(x,y,z-.6,1.04,c,-Math.sign(x)*.47);
 }
 district(districts[5][0]);
 const villageY=game?7.1:5;
 deck(1,villageY,28,8.2,[1.55,-2.74,2.88]);
 hut(.1,villageY,27,1.34,blue,0,'acorn');
 if(!game)hut(-4.34,5,28,.86,blue,.49);
 hut(4.41,villageY,25,.96,teal,-.26,'sorrel');
 if(game){
   // Separate garden balcony with an open central aisle and two planters.
   deck(-8.4,villageY,28,2.05,[],false);
   for(const side of [-1,1]){
     const z=28+side*1.13;
     box(oak,-8.55,villageY+.23,z,1.76,.39,.62);
     box(bark,-8.55,villageY+.44,z,1.62,.055,.49);
     for(let i=0;i<4;i++){
       const x=-9.15+i*.4;
       bush(x,villageY+.58,z,.23);
       game.solid(x,z,.29);
     }
   }
 }else{
   for(let i=0;i<4;i++){
     box(bark,5.1,5.16,28+i*.93,3.19,.29,.86);
     for(let j=0;j<6;j++)bush(3.77+j*.51,5.46,28+i*.93,.31);
   }
   for(let j=0;j<7;j++)bush(3.8+j*.31,5.16,32,.22);
 }
 district(districts[6][0]);
 for(let i=0;i<21;i++)box(pick([plank,oak]),15.72+i*.48,.61,41,.454,.24,3.23);
 for(const s of [-1,1])for(let i=0;i<6;i++){
   cylinder(timber,15.63+i*1.94,.32,41+1.51*s,.166,2.13);
   if(i%3===0)lamp(15.63+i*1.94,.87,41+1.51*s);
 }
 for(const x of [16.5,21]){
   lump(bark,x,.24,43.86,1.94,.48,.71);lump(oak,x,.48,43.86,1.8,.22,.61);
   for(let j=-1;j<=1;j++)box(timber,x+j*.86,.71,43.86,.23,.1,1.04);
 }
 deck(23,3.54,29,4.63,[-1.61,.09]);hut(23,3.54,28,.89,violet,-.42,'bramblewick');
 district(districts[7][0]);
 lump(0x657c3c,-16,.31,32,4.08,3.38,4.13);
 box(dark,-16,1.57,36,3.15,3.67,.76);
 for(let j=0;j<13;j++){
   const a=j*Math.PI/12;
   box(pick(stones),-16+2.04*Math.cos(a),.23+3.81*Math.sin(a),36.52,.89,.84,1.239,0,0,a);
 }
 box(timber,-16,1.47,36.46,2.3,2.86,.074);box(glow,-16,1.15,36.535,1.14,2.23,.094);
 for(const d of [-1,1])lamp(-16+d*1.56,.26,37.1);
 for(let i=0;i<30;i++)box(pick(stones),-16-i*.56,.014,37+i*.45,2.91,.27,.59,0,-.79);
 district('Branch walks');
 bridge([[-17.39,13,-12.17],[-19.47,12,-11.53],[-21.68,11,-10.22]]);
 bridge([[3.45,13,-16],[6.05,14.04,-16],[8.12,17,-17]]);
 bridge([[-5,13,-4.73],[-4,11.32,-1.91],[-1,8,.12]],2.62);
 bridge([[-30.32,11,-.15],[-31.1,8.5,2.35],[-32.11,6,5.21]]);
 bridge([[-27.7,6,11],[-23,6.71,9.21],[-17.91,9,6]]);
 bridge([[-10.14,9,6],[-8.83,8.37,6.16],[-6.56,8,7.2]]);
 bridge([[16.96,17,-10.52],[17.42,15,-9.08],[17.88,13,-7.66]]);
 bridge([[16,13,-1.6],[13.34,10.5,.42],[10.57,8,2.81]]);
 bridge([[12.24,8,7.2],[15.33,8.29,6.13],[18.02,10,5.3]]);
 if(game)bridge([[-.47,8,18.12],[-1.88,6.64,19.82],[-2.94,villageY,21.09]]);
 else bridge([[3,8,18.64],[2,6.62,19.46],[1,5,20.13]]);
 bridge([[9,villageY,28],[12.88,3.93,29.68],[18.57,3.54,29]]);
 bridge([[23,3.54,33.49],[24.74,2.58,36.23],[23,.73,39.69]]);
 bridge([[-4.77,8,15],[-10.4,7,19],[-13.71,5.38,26],[-16.7,4.18,32]],2.6);
 if(game){
   bridge([[-16.7,4.18,32],[-21.27,3.31,34.75],[-21.24,1.47,39.41],[-18.1,.62,40.58],[-16,.21,38.31]],1.74);
   game.deck(-16,.21,37.66,1.53);
   game.deck(-16.7,4.18,32,1.16);
   cylinder(oak,-16.7,4.1,32,1.16,.18,disc);
   cylinder(stone,-16,.104,37.66,1.53,.21,disc);
 }
 bridge([[-16.7,4.18,32],[-22,3.61,29.45],[-29,3.39,25.3],[-31,6,16.54]]);
 for(const [x,z] of [[-22,33],[-11,38],[-6,35],[4,40],[9,39],[28,34],[31,19],[-34,30],[-39,26]]){
   for(let j=0;j<15;j++){
     const bx=x+rand()*7-3,bz=z+rand()*6-3;
     if(!game?.opening(bx,bz,5))bush(bx,.26,bz,.76+rand()*1.39);
   }
 }
 district('Forest understory');
 for(let i=0;i<510;i++){
   const a=rand()*tau,r=Math.sqrt(rand())*54,x=-3+Math.sin(a)*r,z=4+Math.cos(a)*r;
   if(game&&game.opening(x,z,8))continue;
   if(z<13||Math.abs(x+16+(z-37)*1.24)<3&&z>31||x>9&&x<28&&z>30||x< -30&&z<26||z<28&&x<7)continue;
   const h=rand()*2.2+.38;
   bush(x,.04,z,h);
   if(i%4===0)pine(x,0,z,2+rand()*4);
 }
 for(let i=0;i<90;i++){
   const a=i*tau/90;
   lump(pick(stones),-3+Math.sin(a)*55.53,-1.85,4+Math.cos(a)*55.53,2.65,1.84,2.67);
 }
 for(const [x,y,z,r] of [[-7,13,-15,11],[15,17,-17,7],[-28,11,-7,7.5],[-34,6,11,6.4],[3,8,9,10],[1,villageY,28,8.2]]){
   for(let j=0;j<23;j++){
     const a=rand()*tau;
     bush(x+Math.sin(a)*r*.96,y-1.75-rand()*.88,z+Math.cos(a)*r*.96,.35+rand()*.81);
   }
 }
 if(!game)district("Plaza crowd preview");
 if(!game)for(let j=0;j<50;j++){
   const x=-6+rand()*8,z=7+rand()*7;
   if(Math.hypot(x-3,z-9)<3.3||Math.hypot(x-3,z-9)>6.9||j%3)continue;
   cylinder(pick([teal,violet,honey]),x,8.42,z,.19,.6,taper);
   lump(cream,x,8.84,z,.194,.196,.216);
   for(const d of [-1,1])lump(oak,x+.16*d,8.98,z,.093,.101,.08);
 }
 if(game){
   // A separate landing southeast of Greenhollow, clear of the docks and garden.
   district('Fairground');
   const f=fairground;
   deck(f.x,f.y,f.z,f.r,[],false);
   bridge([[6.74,villageY,32.96],[8.12,f.y,34.15],[9.25,f.y,35.13]],2.2);
   for(const side of [-1,1]){
     lamp(f.x+side*3.22,f.y,f.z);
     lamp(f.x,f.y,f.z+side*3.22);
   }
 }
 if(game){
   district('Clover Rise');
   const {x,y,z,r}=cottage;
   deck(x,y,z,r);
   hut(x,y,z,1.04,blue,Math.PI);
   bridge([[1,villageY,35.87],[.66,6,39.2],[x,y,z-r+.32]],2.04);
   // A lantern path from the landing to the front step.
   for(let i=0;i<6;i++){
     cylinder(i%2?stone:cream,x+(i%2?.09:-.09),y+.048,z-r+.66+i*.51,.36,.064,disc);
   }
   for(const side of [-1,1]){
     lamp(x+side*1.4,y,z-4.12);

     for(let i=0;i<9;i++){
       const a=-.87+i*.23;
       if(side===1&&Math.abs(a)<.55)continue;
       bush(x+side*4.53*Math.cos(a),y+.19,z+4.53*Math.sin(a),.38+i%3*.09);
     }
     pine(x+side*2.45,y,z+3.2,3.55);
   }
 }
 if(game){
   district('Clover Rise Garden');
   const {x,y,z,r}=garden;
   deck(x,y,z,r,[],false);
   cylinder(0x849841,x,y+.026,z,r*.909,.048,disc);
   for(const p of beds){
     box(bark,p.x,y+.17,p.z,1.81,.26,1.39);
     box(0x4e3024,p.x,y+.33,p.z,1.64,.09,1.21);
     for(const s of [-1,1]){
       box(oak,p.x,y+.37,p.z+s*.65,1.83,.19,.105);
       box(oak,p.x+s*.86,y+.37,p.z,.105,.19,1.29);
       game.solid(p.x+s*.43,p.z,.68);
     }
     for(let j=0;j<3;j++)box(0x68402c,p.x,y+.38,p.z+(j-1)*.34,1.42,.056,.17);
   }
   // A flat walk from the cottage, with a flowering arch at the threshold.
   for(let i=0;i<17;i++){
     const px=x-6.84+i*.62;
     cylinder(i%2?0xc4ae86:0xaa957b,px,y+.063,z+(i%2?.07:-.07),.326,.035,disc);
   }
   for(const s of [-1,1]){
     const az=z+s*.98;
     box(bark,x-4.47,y+1.42,az,.19,2.81,.19);
     for(let i=0;i<8;i++)bush(x-4.47+Math.cos(i)*.14,y+.32+i*.34,az,.19);
     lamp(x-4.01,y,az+s*.26);
     for(let j=-4;j<=4;j++){
       const a=j*.221,px=x+Math.sin(a)*4.09,pz=z+s*Math.cos(a)*4.09;
       bush(px,y+.21,pz,.38);
       for(let k=-1;k<=1;k++){
         const h=.51+.15*Math.cos(j*4+k),fx=px+.19*k;
         cylinder(0x50742f,fx,y+h/2,pz,.019,h);
         for(let t=0;t<5;t++)put(gem,[0xffb234,0xff8291,0xd5acff][(j+6)%3],fx+.074*Math.sin(t*tau/5),y+h,pz+.074*Math.cos(t*tau/5),.073,.06,.073);
         put(gem,cream,fx,y+h+.041,pz,.064,.06,.064);
       }
     }
   }
   for(let i=-2;i<=2;i++)box(timber,x-4.47+i*.17,y+2.88,z,.122,.16,2.78);
   for(let i=-5;i<=5;i++)bush(x-4.47,y+3.02,z+i*.219,.266);
   // Shallow stone birdbath at the far end of the path.
   const bx=x+3.89;
   cylinder(slate,bx,y+.13,z,.54,.24,disc);
   cylinder(stone,bx,y+.55,z,.24,.83,taper);
   cylinder(stone,bx,y+.98,z,.69,.23,disc);
   cylinder(0x65c7cd,bx,y+1.104,z,.598,.021,disc);
   put(rim,cream,bx,y+1.13,z,.64,.64,.64,Math.PI/2);
   game.solid(bx,z,.63);
 }
 for(const draw of railsLater)draw();
 for(const {section,g,items,material} of batches.values()){
   const m=new T.InstancedMesh(g,material,items.length);
   items.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});
   m.castShadow=material===mat;m.receiveShadow=true;section.add(m);
 }
 return city;
}
