import * as T from 'three';
import {signBoard} from './signs.js';
import {miniature} from './shopMiniatures.js';

export const wings=[
  {id:'clover-library',name:'Fireside Library',price:45,icon:'📚',description:'Oak bookshelves, a reading chair and a glowing stone hearth.',rug:0x873b36,wall:0xca956b},
  {id:'clover-sunroom',name:'Garden Sunroom',price:60,icon:'🌿',description:'Tall windows, hanging greenery and a door straight into the garden.',rug:0x418278,wall:0xf1d498}
];
const wood=0x66381f,oak=0xae6030,brass=0xf6b74c,cream=0xffe3af,green=0x266259;
function mesh(g,geo,c,x,y,z){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,flatShading:true}));
  m.position.set(x,y,z);g.add(m);return m;
}
const box=(g,c,x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z);
const pot=(g,c,x,y,z,r,h)=>mesh(g,new T.CylinderGeometry(r,r*.86,h,12),c,x,y,z);
function windowBay(room,a,r){
  const g=new T.Group();
  g.position.set(Math.sin(a)*r,0,Math.cos(a)*r);g.rotation.y=Math.PI+a;
  room.add(g);return g;
}
function lamp(g,x,y,z,power){
  const l=new T.PointLight(0xffc377,power,6,1.5);l.position.set(x,y,z);g.add(l);
}
function plaque(g,text,w,y){
  const tag=signBoard(text,{w,h:.48,style:'leaf'});tag.position.set(0,y,.32);g.add(tag);
}
function door(g,name){
  box(g,wood,0,1.59,0,2.55,3.18,.28);
  for(let j=-3;j<=3;j++)box(g,green,j*.31,1.48,.16,.295,2.96,.12);
  for(const y of [.38,2.46])box(g,oak,0,y,.26,2.2,.16,.12);
  mesh(g,new T.SphereGeometry(.112,8,6),brass,.73,1.35,.36);
  plaque(g,name,2.86,3.34);
}
export function addKitchen(room,solid,R){
  const k=windowBay(room,-Math.PI/4,R-.57);
  plaque(k,'Thistle’s Kitchen',3.36,3.45);
  box(k,green,0,.6,.48,4.68,1.2,1.08);
  box(k,oak,0,1.26,.5,4.91,.18,1.33);
  for(const s of [-1,1]){
    box(k,wood,s*1.57,.64,1.05,1.19,.94,.09);
    box(k,oak,s*1.57,.64,1.11,1.02,.78,.047);
    mesh(k,new T.SphereGeometry(.075,8,6),brass,s*1.3,.76,1.18);
    box(k,wood,s*1.49,2.15,.19,1.78,.13,.6);
    for(let i=0;i<3;i++){
      const x=s*(.94+i*.52);
      pot(k,[cream,0xab4932,0x6ca982][i],x,2.44,.23,.185,.46);
      pot(k,brass,x,2.7,.23,.19,.07);
    }
    solid.push({x:k.position.x+s*1.1+.34,z:k.position.z+s*1.1-.34,r:1.22});
  }
  box(k,wood,0,.62,1.06,1.55,1.16,.22);
  box(k,0x341b17,0,.61,1.2,1.25,.79,.07);
  for(let i=-2;i<=2;i++){
    const h=.53-.07*Math.abs(i);
    const flame=mesh(k,new T.ConeGeometry(.136,h,6),0xffab33,i*.2,.34+h/2,1.26);
    flame.material.emissive.setHex(0xff5717);
  }
  box(k,brass,0,1.11,1.29,1.28,.09,.11);
  pot(k,0x302530,0,1.61,.55,.503,.57);
  pot(k,brass,0,1.92,.55,.54,.08);
  pot(k,0xbc5527,0,1.975,.55,.431,.04);
  box(k,oak,.27,2.19,.61,.073,.87,.072).rotation.z=-.52;
  for(const s of [-1,1])box(k,cream,1.53+s*.241,1.451,.61,.49,.1,.78).rotation.z=s*.21;
  pot(k,cream,-1.52,1.42,.55,.45,.14);
  for(const s of [-1,0,1])mesh(k,new T.SphereGeometry(.165,9,7),0xd33b21,-1.52+s*.224,1.64,.55+s*s*.16);
  lamp(k,0,1.6,1.64,6);
  const plans=windowBay(room,Math.PI*.75,R-.52);
  box(plans,wood,0,1.91,0,2.44,1.96,.18);
  box(plans,cream,0,1.92,.11,2.22,1.75,.06);
  for(const i of [-1,0,1]){
    mesh(plans,new T.TorusGeometry(i?.285:.4,.028,6,24),green,i*.73,1.9,.16);
  }
  plaque(plans,'Cottage additions',2.74,3.13);
}
export function furnishWing(room,solid,id){
  const sun=id==='clover-sunroom';
  for(let i=-2;i<=2;i++){
    const a=Math.PI+i*Math.PI/4;
    const g=windowBay(room,a,6.96);
    for(const s of [-1,1])box(g,wood,2.03*s,2.33,0,.23,4.66,.25);
    if(!i){
      if(sun)door(g,'Garden');
      else {
        box(g,0x987968,0,1.54,0,3.1,3.08,.85);
        box(g,0x341d23,0,.93,.46,2.09,1.86,.15);
        box(g,oak,0,2.12,.43,3.6,.23,.84);
        for(let j=-2;j<=2;j++){
          const flame=mesh(g,new T.ConeGeometry(.265,1.48-.23*Math.abs(j),7),0xff9d20,j*.32,.83,.62);
          flame.material.emissive.setHex(0xff6319);
        }
        lamp(g,0,1.33,1.34,14);
        solid.push({x:0,z:-6.34,r:1.45});
      }
      continue;
    }
    if(sun){
      const glass=box(g,0x97d4db,0,2.46,0,4,3.63,.14);
      glass.material.emissive.setHex(0x526860);
      for(const x of [-.68,.68])box(g,cream,x,2.46,.13,.102,3.69,.13);
      for(const y of [1,2.65,4.18])box(g,cream,0,y,.16,4.12,.12,.22);
      box(g,oak,0,.92,.36,4.16,.14,.86);
      const plant=miniature(['garden_tulip','garden_lemon',null,'garden_lavender','garden_rose'][i+2]);
      plant.position.set(1.24,1,.51);g.add(plant);
      for(const s of [-1,1]){
        box(g,wood,-1.19+s*.2,4,.58,.026,1.46,.026);
        for(let j=0;j<5;j++)mesh(g,new T.DodecahedronGeometry(.19),j%2?0x679845:0x387548,-1.19+s*(.24+.09*Math.sin(j)),3.57-j*.19,.62);
      }
      pot(g,0xb85f38,-1.19,3.36,.58,.38,.49);
    }else{
      box(g,wood,0,2,0,4,4,.28);
      for(let row=0;row<5;row++){
        const y=.34+row*.78;
        box(g,oak,0,y,.31,4,.1,.68);
        for(let j=-7;j<=7;j++){
          const h=.47+((row+j+9)%4)*.055;
          box(g,[green,0x9c3424,0xd59b45,0x573d56,0x336680][(j+10+row)%5],j*.25,y+.05+h/2,.31,.224,h,.48);
        }
      }
    }
    solid.push({x:Math.sin(a)*6.7,z:Math.cos(a)*6.7,r:1.11});
  }
  if(!sun){
    const chair=windowBay(room,2.27,4);
    box(chair,wood,0,.36,0,1.65,.65,1.42);
    box(chair,green,0,.79,0,1.64,.34,1.42);
    box(chair,green,0,1.27,-.68,1.69,1.86,.29);
    for(const s of [-1,1])box(chair,oak,s*.83,.87,0,.18,.69,1.47);
    solid.push({x:chair.position.x,z:chair.position.z,r:1.26});
  }
  lamp(room,0,3.5,-3,10);
}
