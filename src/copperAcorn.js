import {atelier,trades} from './everboughShops.js';
import * as T from 'three';
import {buildThistle} from './outside.js';

// +Z is the street. The floor is at y=0.
export function copperAcorn(id,room=false){
 const trade=trades[id];
 const shop=new T.Group(), roof=new T.Group();
 shop.name='The Copper Acorn';shop.add(roof);
 const wood=0x633826,bark=0x39212a,honey=0xad6037,gold=0xffbb54,cream=trade?.wall??0xffdf9a,teal=trade?.accent??0x17585b,red=trade?.rug??0xbd4231,light=0xffdf79;
 const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,9,6),pot=new T.CylinderGeometry(1,.76,1,12),rod=new T.CylinderGeometry(1,1,1,12),leaf=new T.IcosahedronGeometry(1),loop=new T.TorusGeometry(1,.095,6,32);
 const batches=new Map(),lit=new T.MeshStandardMaterial({roughness:.85,flatShading:true}),shine=new T.MeshBasicMaterial();
 let parent=shop,seed=72;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function put(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const key=parent.id+'-'+g.id+'-'+(c===light);
   if(!batches.has(key))batches.set(key,{parent,g,items:[],mat:c===light?shine:lit});
   const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();
   batches.get(key).items.push([o.matrix,new T.Color(c)]);
 }
 const box=(...a)=>put(cube,...a),ball=(...a)=>put(orb,...a);
 function cyl(c,x,y,z,r,h,g=rod){put(g,c,x,y,z,r,h,r)}
 function beam(c,a,b,w,d=w){
   const [x,y,z]=a,[X,Y,Z]=b;
   box(c,(x+X)/2,(y+Y)/2,(z+Z)/2,Math.hypot(X-x,Y-y),w,d,0,0,Math.atan2(Y-y,X-x));
 }
 function plaque(text,x,y,z,w,h){
   const cv=document.createElement('canvas');cv.width=1024;cv.height=200;
   const ctx=cv.getContext('2d');ctx.fillStyle='#163942';ctx.fillRect(0,0,1024,200);
   ctx.strokeStyle='#f5b75b';ctx.lineWidth=7;ctx.strokeRect(13,13,998,174);
   ctx.textAlign='center';ctx.font='bold 108px Georgia';ctx.fillStyle='#fff2bb';ctx.fillText(text,512,136,920);
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));m.position.set(x,y,z);shop.add(m);
   box(wood,x,y,z-.089,w+.12,h+.12,.16);
 }
 function lantern(x,y,z){
   cyl(bark,x,y+.42,z,.021,.5);cyl(light,x,y,z,.17,.4);
   for(const k of [-1,1]){
     cyl(gold,x,y+k*.205,z,.2,.05);box(wood,x+k*.143,y,z+.087,.025,.4,.025);
   }
   cyl(wood,x,y+.303,z,.236,.15,new T.CylinderGeometry(.28,1,1,8));
   ball(gold,x,y-.28,z,.06,.1,.06);
 }
 function blossoms(x,y,z,r){
   cyl(0xb45532,x,y+r*.53,z,r,1.06*r,pot);cyl(honey,x,y+r,z,r*1.08,.15*r);
   for(let i=0;i<17;i++){
     const a=i*2.4,b=rand(),X=x+r*b*Math.cos(a),Z=z+r*b*Math.sin(a),Y=y+r*(1.25+rand()*.65);
     put(leaf,i%2?0x719339:0x386547,X,Y-.23*r,Z,r*.28,r*.64,r*.28,.3,0,Math.cos(a));
     ball([0xffb123,0xff7050,0xffecc0][i%3],X,Y,Z,r*.21,r*.18,r*.21);
   }
 }
 const design=trade&&atelier(id,{box,ball,cyl,put,beam,rod,loop,pot,leaf,plaque,lantern,blossoms,wood,honey,gold,cream,teal,bark,light,tip:new T.ConeGeometry(1,1,12)});
 shop.name=trade?.name??shop.name;
 // Stone footing, plank floor and half-timbered walls.
 box(0x797064,0,-.34,0,8.55,.6,6.52);
 for(let i=0;i<24;i++)box([honey,0x99502d,0xb96a3a][i%3],(i-11.5)*.35,-.063,0,.345,.125,6.32);
 box(cream,0,1.87,-3,8,3.74,.18);
 for(const s of [-1,1]){
   box(cream,s*4,1.87,0,.2,3.74,6);
   box(cream,s*2.54,1.87,3,2.92,3.74,.19);
   for(let i=-3;i<=3;i+=2)box(wood,s*4,1.87,i,.29,3.8,.28);
   for(const y of [.25,1,3.56])box(wood,s*4,y,0,.32,.16,6.3);
   for(const x of [1.09,3.94]){
     box(wood,s*x,1.84,3,.29,3.7,.4);
     for(const y of [.18,2.7,3.5])box(honey,s*x,y,3,.37,.19,.46);
   }
   const x=s*2.53;
   // Bay windows with arched tops, leaded panes and flower boxes.
   box(bark,x,1.81,3.13,2.16,1.61,.32);
   put(rod,wood,x,2.48,3.17,1.08,.26,.78,Math.PI/2);
   put(rod,light,x,2.48,3.31,.94,.025,.64,Math.PI/2);
   box(light,x,1.84,3.31,1.87,1.36,.03);
   for(let i=-2;i<=2;i++)box(wood,x+i*.46,1.84,3.36,.064,1.43,.09);
   for(const y of [1.15,1.87,2.5])box(wood,x,y,3.36,2,.082,.09);
   for(let i=-1;i<=1;i++)beam(wood,[x,2.5,3.35],[x+i*.69,3.13-.19*Math.abs(i),3.35],.059);
   box(honey,x,1,3.32,2.34,.15,.75);
   if(!trade||id==="tuft")for(let i=-2;i<=2;i++)blossoms(x+i*.427,1.07,3.49,.183);
   for(let i=0;i<6;i++)box(i%2?0x82746a:0x998b76,s*(1.37+i*.47),.28,3.14,.455,.54,.28);
   // Open inward doors with brass studs.
   box(teal,s*1.065,1.35,2.42,.11,2.7,1.06);
   for(const y of [.26,2.41])box(honey,s*1.065,y,2.42,.15,.14,1.06);
   lantern(s*1.22,2.29,3.64);
   box(wood,s*1.22,2.94,3.38,.09,.09,.77);
   blossoms(s*3.94,-.33,3.94,.53);
 }
 box(cream,0,3.26,3,2.16,.92,.19);
 for(const s of [-1,1])box(wood,0,3.62,3*s,8.72,.28,.42);
 design?.facade();
 plaque(trade?.title??'The Copper Acorn',0,3.29,3.54,3.52,.68);
 for(let i=0;i<3;i++)box(0xb6a085,0,-.11-.13*i,3.45+i*.4,2.66+i*.42,.2,.73);
 // Gable infill and carved sunburst braces.
 for(const s of [-1,1]){
   for(let i=-19;i<=19;i++){
     const h=2.86*(1-Math.abs(i)/20);
     box(cream,i*.2,3.72+h/2,3*s,.202,h,.16);
   }
   for(const d of [-1,1]){
     beam(wood,[0,6.63,s*3.13],[d*4,3.68,s*3.13],.21,.2);
     beam(wood,[d*.87,3.75,s*3.13],[d*2,4.99,s*3.13],.145,.2);
     box(wood,d*.9,4.79,s*3.12,.13,2.21,.19);
   }
   put(rod,teal,0,4.79,s*3.19,.854,.2,.854,Math.PI/2);
   put(loop,gold,0,4.79,s*3.3,.772,.772,.772);
   if(design){design.sign(s);continue}
   ball(gold,0,4.68,s*3.31,.37,.44,.13);
   ball(honey,0,4.99,s*3.32,.477,.215,.17);
   beam(gold,[0,5.14,s*3.32],[.09,5.34,s*3.32],.085);
   put(leaf,0x9ebc52,-.19,5.26,s*3.34,.22,.09,.08,0,0,-.45);
 }
 parent=roof;
 const profile=x=>6.84-.92*x+.051*x*x;
 for(const s of [-1,1])for(let j=0;j<10;j++){
   const x=(j+.5)*.49,y=profile(x),a=s*Math.atan(-.92+.102*x);
   box(wood,s*x,y-.1,0,.7,.21,7.73,0,0,a);
   for(const d of [-1,1])box(honey,s*x,y+.055,3.88*d,.72,.32,.19,0,0,a);
   for(let i=0;i<17;i++){
     const z=(i-8)*.45+(j%2?.1:-.1);
     const color=(trade?.tiles??[0x164a51,0x226062,0x297370,0x245761,0x32827a])[Math.floor(rand()*5)];
     box(color,s*x,y+.08,z,.71,.116,.439,0,0,a-s*.088);
   }
 }
 box(wood,0,6.88,0,.4,.27,8.25);box(gold,0,7.03,0,.24,.07,8.32);
 for(const d of [-1,1]){
   ball(gold,0,7.09,d*4,.166,.31,.166);
   box(wood,4.86*d,3.53,0,.22,.31,7.82);
 }
 for(let i=0;i<10;i++)box(i%3?0x915143:0xb76d4c,-2.62,4.77+i*.212,-1.21,.85,.204,.9);
 box(wood,-2.62,6.91,-1.21,1.05,.22,1.1);box(bark,-2.62,7.04,-1.21,.71,.08,.74);
 parent=shop;
 if(design)design.interior();
 else {
 // Pantry and apothecary shelves.
 function bottle(x,y,z,i){
   const c=[0x3fac8c,0xdb6338,0x7795cf,0x995288,0xe3a530][i%5],r=.11+rand()*.05;
   ball(c,x,y+.17,z,r,.19,r);cyl(c,x,y+.36,z,.063,.15);
   cyl(honey,x,y+.45,z,.052,.065);cyl(cream,x,y+.17,z,r+.004,.094);
 }
 for(const s of [-1,1]){
   for(const x of [1.02,3.56])box(wood,x*s,1.53,-2.56,.14,3.06,.58);
   for(let j=0;j<4;j++){
     const y=.36+j*.8;
     box(honey,2.29*s,y,-2.56,2.58,.105,.65);
     if((j===1&&s<0)||(j===3&&s>0)){
       for(let k=0;k<3;k++){
         const x=s*(1.51+k*.78);
         ball(0xd58737,x,y+.24,-2.5,.37,.205,.238);
         for(let n=-1;n<=1;n++)box(cream,x+n*.15,y+.355,-2.317,.04,.124,.02,-.53,0,-.42);
       }
     }else if(j===2&&s>0){
       for(let k=0;k<9;k++){
         const x=1.24+k*.268,h=.4+.23*rand();
         box([red,teal,wood,0x596732][k%4],x,y+.05+h/2,-2.5,.25,h,.38);
         for(const v of [.14,h-.04])box(gold,x,y+v,-2.3,.245,.032,.023);
       }
     }else if((j===2&&s<0)||(j===1&&s>0)){
       for(let i=0;i<4;i++){
         const x=s*(1.44+i*.557);
         cyl(i%2?teal:0xb84e2a,x,y+.276,-2.5,.239,.44,pot);
         cyl(wood,x,y+.528,-2.5,.246,.064);
         box(cream,x,y+.3,-2.28,.176,.142,.026);
         ball(gold,x,y+.59,-2.5,.06,.046,.06);
       }
     }else for(let i=0;i<6;i++)bottle(s*(1.31+i*.39),y+.05,-2.49,i+j);
     box(wood,3.6*s,y,0,.71,.12,4);
     for(let i=0;i<9;i++){
       const z=(i-4)*.43;
       if(j%2)bottle(s*3.55,y+.06,z,i);
       else {cyl(i%2?teal:0xb75a35,s*3.53,y+.26,z,.19,.4,pot);cyl(gold,s*3.53,y+.46,z,.194,.047)}
     }
   }
   for(const z of [-2,2])box(wood,s*3.59,1.48,z,.68,2.96,.13);
   lantern(s*1.9,2.99,-.27);
   box(wood,s*1.9,3.67,0,.2,.2,6);
 }
 box(wood,0,3.67,-.27,8,.24,.23);
 plaque('Provisions',0,2.44,-2.77,1.87,.38);
 }
 box(wood,0,.42,-.86,4.7,.84,.88);
 for(let i=-7;i<=7;i++)box(honey,i*.302,.43,-.406,.29,.71,.053);
 box(wood,0,.87,-.86,4.95,.13,1.05);
 box(teal,0,.63,-.341,1.16,.64,.04);
 box(gold,0,.61,-.311,.28,.28,.034,0,0,.785);
 if(!trade)for(const s of [-1,1]){
   const x=s*1.58;
   cyl(honey,x,1.064,-.8,.45,.28,pot);
   for(let i=0;i<12;i++)ball(s<0?red:0xffb828,x+.28*Math.sin(i*2.4),1.21+rand()*.136,-.8+.24*Math.cos(i*2.4),.135,.146,.135);
 }
 // Bundles hung to dry, a ledger, and an ink pot with a feather.
 if(!trade)for(const d of [-1,1])for(let i=0;i<3;i++){
   const x=d*(.48+i*.23),y=3.1+.09*Math.sin(i*4);
   cyl(wood,x,(3.72+y)/2,-2.43,.012,3.72-y);
   for(let k=-2;k<=2;k++)put(leaf,k%2?0x6b873b:0x3e6438,x+.055*k,y-.153,-2.43+.04*Math.sin(k),.067,.218,.071,0,0,k*.21);
   cyl(gold,x,y,-2.43,.057,.06);
 }
 for(const d of [-1,1]){
   box(bark,d*.18,.971,-.78,.39,.064,.47,0,0,d*.09);
   box(cream,d*.18,1.019,-.78,.37,.048,.43,0,0,d*.09);
   for(let i=0;i<5;i++)box(wood,d*.18,1.047,-.93+i*.069,.226,.006,.012,0,0,d*.09);
 }
 ball(teal,.632,1.043,-.86,.119,.119,.119);
 beam(wood,[.632,1.13,-.86],[.83,1.64,-.86],.022);
 put(leaf,cream,.818,1.571,-.86,.074,.263,.041,0,0,-.39);
 const keeper=buildThistle({tunicColor:trade?.coat??teal,hoodColor:red,pack:false});
 keeper.position.set(0,0,-1.91);keeper.scale.setScalar(1.89);shop.add(keeper);
 for(const [c,w,d,y] of [[red,3.72,2.9,.01],[gold,3.55,2.74,.018],[red,3.42,2.61,.026]])box(c,0,y,1.26,w,.01,d);
 for(let i=-3;i<=3;i++)box(cream,i*.446,.038,1.26,.269,.012,.269,0,.785);
 for(const {parent,g,items,mat} of batches.values()){
   const m=new T.InstancedMesh(g,mat,items.length);
   items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
   m.castShadow=mat===lit;m.receiveShadow=true;parent.add(m);
 }
 if(room){
   shop.scale.set(1.55,1.22,1.85);
   keeper.scale.set(1.49,1.89,1.245);
   const door=new T.Mesh(new T.BoxGeometry(2.13,2.8,.1),new T.MeshStandardMaterial({color:teal}));
   door.position.set(0,1.4,3);shop.add(door);
   const handle=new T.Mesh(new T.SphereGeometry(.088),new T.MeshStandardMaterial({color:gold}));
   handle.position.set(.72,.86,2.91);shop.add(handle);
   const fill=new T.PointLight(0xffddaa,32,12,1.6);
   fill.position.set(0,2.95,.43);shop.add(fill);
 }
 return {shop,roof};
}
