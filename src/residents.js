import {makeResidentHead} from './residentHeads.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {dressPlayer} from './thistle.js';

import {guideFor} from './guide.js';
import {equip} from './residentProps.js';
const gold=0xe4a43c, ink=0x38201a, hide=0x714126, ivory=0xffedcb;
const shapes=new Map();
// Accessories use the turnaround's pixel units, with their origin at the head joint.
function millinery(style,dye){
  const key=style+':'+dye;
  if(shapes.has(key))return shapes.get(key);
  const parts=[];
  function add(geo,c,x,y,z,angle=0){
    geo.rotateZ(angle).translate(x,323-y,z);
    const color=new T.Color(c);
    const colors=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)color.toArray(colors,i);
    geo.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.push(geo);
  }
  const oval=(c,x,y,z,w,h,d,a=0)=>add(new T.SphereGeometry(1,14,9).scale(w,h,d),c,x,y,z,a);
  const band=(c,y,r,h,z=0)=>add(new T.CylinderGeometry(r*.96,r,h,22),c,0,y,z);
  const ring=(c,x,y,z,r,w)=>add(new T.TorusGeometry(r,w,6,28),c,x,y,z);
  function flower(x,y,z,c){
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      oval(c,x+12*Math.cos(a),y-12*Math.sin(a),z,11,7,5,a);
    }
    oval(gold,x,y,z+5,8,8,6);
  }
  if(style==='reader'||style==='elder'){
    for(const s of [-1,1]){
      ring(ink,45*s,259,118,32,3.1);
      oval(gold,76*s,259,118,6,5,6);
      oval(ink,79*s,259,80,3,3,42);

    }
    oval(ink,0,255,120,16,4,4);
  }
  if(style==='goggles'){
    oval(hide,0,180,83,94,16,18);
    for(const s of [-1,1]){
      oval(ink,s*36,180,98,33,32,17);
      oval(0x285272,s*36,180,116,26,25,9);
      ring(gold,s*36,180,120,27,5);
      oval(ivory,s*36-9,170,125,7,4,2,.55);
    }
  }
  if(style==='chef'){
    band(ivory,144,85,56);
    for(let i=-2;i<=2;i++)oval(ivory,i*33,96+i*i*5,0,45,46,78,-i*.23);
    band(0xd9c6ac,165,87,7);
  }
  if(style==='straw'||style==='leaves'||style==='stars'){
    const c=style==='straw'?0xdb9e45:dye;
    oval(c,0,167,0,style==='straw'?165:138,11,145);
    if(style==='stars'){
      add(new T.ConeGeometry(95,168,18),c,0,85,0);
      for(const [x,y,z] of [[0,55,32],[35,121,61],[-27,106,56]]){
        oval(gold,x,y,z,4,15,4);oval(gold,x,y,z,12,4,4);
      }
    }else add(new T.SphereGeometry(1,26,12,0,Math.PI*2,0,Math.PI/2).scale(103,76,106),c,0,166,0);
    const radius=style==='stars'?94:104;
    band(hide,148,radius,20);
    band(gold,155,radius+1,3);
    if(style==='leaves'){
      for(let i=-2;i<=2;i++)oval(0x76943a,20+i*16,141,94,10,23,6,-i*.6);
      flower(31,146,107,0xe68630);
      flower(1,151,110,0xffd785);
    }
  }
  if(style==='flower')flower(-65,184,96,0xf4839d);
  if(style==='cap'||style==='beret'){
    oval(dye,style==='beret'?-20:0,139,0,103,49,100,.15);
    band(ink,166,100,14);
    if(style==='cap')oval(dye,0,176,99,92,11,58);
    oval(gold,0,143,100,10,11,4);
  }
  if(style==='winter'){
    oval(dye,0,146,0,102,62,104);
    oval(ivory,0,85,0,22,22,22);
    for(let i=0;i<22;i++){
      const a=i*Math.PI/11;
      oval(ivory,92*Math.cos(a),167,100*Math.sin(a),19,17,19);
    }
  }
  const geo=mergeGeometries(parts);
  geo.scale(.9/668,.9/668,.9/668);
  shapes.set(key,geo);
  return geo;
}

// Curved garment panels sit above the belt and follow the flared tunic.
function clothing(root,style,dye){
  const pieces=[];
  const key='cloth:'+style+':'+dye;
  if(!shapes.has(key)){
    function piece(geo,c){
      if(geo.index)geo=geo.toNonIndexed();
      geo.deleteAttribute('uv');
      const color=new T.Color(c), values=new Float32Array(geo.attributes.position.count*3);
      for(let i=0;i<values.length;i+=3)color.toArray(values,i);
      geo.setAttribute('color',new T.BufferAttribute(values,3));
      pieces.push(geo);
    }
    function panel(rows,c){
      const points=[],indices=[];
      rows.forEach(([y,w,z,bow],j)=>{
        for(let i=0;i<=12;i++){
          const t=i/6-1, n=points.length/3;
          points.push(w*t,774-y-bow*(1-t*t),z-18*t*t);
          if(i&&j)indices.push(n-14,n-13,n,n-14,n,n-1);
        }
      });
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setIndex(indices);g.computeVertexNormals();piece(g,c);
    }
    function gem(x,y,z,r,c){
      piece(new T.SphereGeometry(r,10,7).scale(1,1,.5).translate(x,774-y,z),c);
    }
    if(style==='chef'||style==='straw'||style==='beret'){
      const c=style==='chef'?0x704227:style==='straw'?0xb4773e:0x55382b;
      panel([[389,37,89,5],[475,62,92,0],[554,79,104,10]],c);
      panel([[473,62,94,0],[487,65,97,0]],hide);
      panel([[493,34,102,0],[533,33,107,8]],style==='chef'?0x995a32:hide);
      for(const x of [-29,29])gem(x,400,81,5,gold);
    }else if(['bare','winter','cap','elder','reader','stars','flower'].includes(style)){
      const c=style==='winter'?0x9c3223:dye;
      const trim=style==='winter'?0xcf5b36:style==='flower'?0xf1a296:gold;
      panel([[348,59,74,14],[368,83,83,25],[379,76,88,31]],c);
      panel([[378,76,89,31],[382,76,89,31]],trim);
      if(style==='winter'||style==='cap'){
        piece(new T.CapsuleGeometry(12,58,4,8).scale(1,1,.36).rotateZ(-.28).translate(-40,351,90),c);
      }
      gem(0,401,93,12,gold);gem(0,401,99,7,style==='stars'?0x91eaff:c);
      if(style==='stars')for(const x of [-52,0,52])gem(x,530,97-Math.abs(x)*.24,6,gold);
    }else if(style==='goggles'||style==='leaves'){
      for(const side of [-1,1]){
        piece(new T.BoxGeometry(33,40,24).translate(58*side,279,64),hide);
        piece(new T.BoxGeometry(35,18,26).translate(58*side,291,65),0x985d33);
        gem(58*side,488,79,4,gold);
      }
    }
    if(!pieces.length)return;
    const geometry=mergeGeometries(pieces);
    geometry.scale(.9/668,.9/668,.9/668);
    shapes.set(key,geometry);
  }
  root.add(new T.Mesh(shapes.get(key),new T.MeshStandardMaterial({
    vertexColors:true,roughness:.9,side:T.DoubleSide
  })));
}

export function dressResident(root,head,legs,arms,tunic,hood,pack,role){
  const materials=dressPlayer(root,head,legs,arms,tunic,hood,pack,true);
  const ref=guideFor(role);
  const style=ref?.style;
  const profile=makeResidentHead(root,head,ref,role,materials);
  if(ref?.prop)equip(root,arms,ref.prop);
  if(style && style!=='hood'){
    if(style!=='bare'){
      const hat=new T.Mesh(millinery(style,hood.color.getHex()),
        new T.MeshStandardMaterial({vertexColors:true,roughness:.74}));
      hat.userData.headwear=true;
      hat.name=style;
      if(['leaves','straw','stars','cap','chef','beret','winter'].includes(style)){
        hat.position.y=.018;
        hat.rotation.z=style==='stars'?-.105:.055;
      }
      head.add(hat);
    }
    clothing(root,style,hood.color.getHex());
  }
  // Reintroduce the short shoulder cape worn by villagers without travel packs.
  if(!pack){
    const cape=new T.Mesh(new T.CylinderGeometry(.069,.149,.241,18,1,true,Math.PI*.55,Math.PI*.9),
      new T.MeshStandardMaterial({color:hood.color,side:T.DoubleSide,roughness:.94}));
    cape.position.set(0,.428,-.02);
    root.add(cape);
  }
  // Preserve ground contact, head pivot and the attachment points for quest hats.
  {
    const {child}=profile;
    const drop=legs[0].position.y*(1-profile.legs);
    const width=profile.width;
    for(const part of root.children){
      if(part===head)continue;
      part.scale.x*=width;
      part.position.x*=width;
    }
    for(const leg of legs)leg.scale.y=1-drop/leg.position.y;
    for(const part of root.children)part.position.y-=drop;
    if(child){
      for(const [index,hip] of legs.entries()){
        const shin=hip.userData.knee;
        const foot=hip.userData.ankle;
        for(const surface of shin.children)if(surface.isMesh&&surface.name!=='pants')surface.visible=false;
        for(const surface of foot.children)surface.visible=false;
        const ankle=new T.Mesh(new T.CylinderGeometry(.042,.037,.103,12),
          new T.MeshStandardMaterial({color:tunic.color.clone().multiplyScalar(.45)}));
        ankle.position.y=-.079;
        shin.add(ankle);
        const skin=new T.MeshStandardMaterial({color:0xe69b61,roughness:.9});
        const paw=new T.Mesh(new T.SphereGeometry(1,12,8),skin);
        paw.scale.set(.046,.037,.069);
        paw.position.set(0,-.043,.016);foot.add(paw);
        for(let k=-1;k<=1;k++){
          const toe=new T.Mesh(paw.geometry,skin);
          toe.scale.set(.016,.018,.029);
          toe.position.set(k*.026,-.06,.075-.009*Math.abs(k));foot.add(toe);
        }
        foot.rotation.y=index?.2:-.2;
      }
    }
    // Keep the waist and carried objects together as the upper body shortens.
    const torso=child?.81:profile.width>1.05?.86:.93;
    const hipY=legs[0].position.y;
    for(const part of root.children){
      if(legs.includes(part))continue;
      part.position.y=hipY+(part.position.y-hipY)*torso;
      if(part!==head)part.scale.y*=torso;
    }
    head.scale.set(profile.scale*(profile.broad?1.06:1),profile.scale,profile.scale);
    for(const leg of legs){
      leg.userData.ankle.scale.z=.88;
    }
    head.position.y-=.027;
  }
}
