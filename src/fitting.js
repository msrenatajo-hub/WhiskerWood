import * as T from 'three';
import {splitTint} from './restock.js';
export const WEAR = {
  reedhat: { slot: "head", icon: "👒", name: "Reed Hat" },
  strawhat: { slot: "head", icon: "👒", name: "Straw Hat" },
  sunbonnet: { slot: "head", icon: "🌻", name: "Sunflower Bonnet" },
  harvestcrown: { slot: "head", icon: "👑", name: "Harvest Crown" },
  earmuffs: { slot: "ears", icon: "🎧", name: "Woolly Earmuffs", warm: 0.4 },
  seaglassearring: { slot: "ears", icon: "💎", name: "Sea-Glass Earring" },
  scarf: { slot: "neck", icon: "🧣", name: "Wool Scarf", warm: 0.7 },
  shellnecklace: { slot: "neck", icon: "🐚", name: "Shell Necklace" },
  moonpendant: { slot: "neck", icon: "🌙", name: "Moonstone Pendant" },
  frostpendant: { slot: "neck", icon: "❄️", name: "Frostpine Snowflake Pendant" },
  glassnecklace: { slot: "neck", icon: "💎", name: "Sea-Glass Necklace" },
  acornpendant: { slot: "neck", icon: "🌰", name: "Amber Acorn Pendant" },
  pearlpendant: { slot: "neck", icon: "⚪", name: "Pearl Pendant" },
  snowsweater: { slot: "body", icon: "🧶", name: "Snowflake Sweater", warm: 0.6 },
  shellbracelet: { slot: "wrist", icon: "🐚", name: "Shell Bracelet" },
  boots: { slot: "feet", icon: "🥾", name: "Snow Boots", warm: 0.7 },
  fursocks: { slot: "feet", icon: "🧦", name: "Fur-Lined Socks", warm: 0.4 },
  scholarcape: { slot: "back", icon: "🧥", name: "Scholar's Cape" },
  explorercape: { slot: "back", icon: "🧥", name: "Explorer's Cape" },
  royalcape: { slot: "back", icon: "🧥", name: "Royal Cape" },
};

// Keep the shop catalog independent of legacy designs and registered tints.
export const shopKeys=Object.freeze(Object.keys(WEAR));

// Local distances are pixels in the turnaround, measured from each joint.
const unit=.9/668;
const undo=new WeakMap();
export function clearFittings(model){
  for(const reset of undo.get(model)||[]) reset();
  undo.delete(model);
}
export function fitClothes(model,outfit){
  const resets=[];
  undo.set(model,resets);
  const u=model.userData, head=u.head;
  function set(obj,key,value){
    const old=obj[key];
    resets.push(()=>obj[key]=old);
    obj[key]=value;
  }
  if(outfit.head){
    // Tuck the peak into the hat without shifting the opening around the face.
    const hood=head.getObjectByName('hood');
    for(const mesh of hood.children){
      if(!mesh.isMesh)continue;
      const geo=mesh.geometry.clone(),p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const y=p.getY(i)/unit;
        if(y>120)p.setY(i,(120+(y-120)*.47)*unit);
      }
      geo.computeVertexNormals();
      set(mesh,'geometry',geo);
      resets.push(()=>geo.dispose());
    }
  }
  const gold=0xeab454, ivory=0xffeed1;
  for(const id of Object.values(outfit)){
    if(!id)continue;
    const [k,tint]=splitTint(id);
    if(!WEAR[k]||WEAR[k].design)continue;
    function mat(color){
      const m=new T.MeshStandardMaterial({color,roughness:color===gold?.35:.82,metalness:color===gold?.34:0,side:T.DoubleSide});
      if(tint!=null)m.color.lerp(new T.Color(tint),.8);
      resets.push(()=>m.dispose());
      return m;
    }
    function group(parent){
      const g=new T.Group();
      g.scale.setScalar(unit);
      parent.add(g);
      resets.push(()=>parent.remove(g));
      return g;
    }
    function piece(g,geo,c,x,y,z){
      const m=new T.Mesh(geo,mat(c));
      m.userData.wardrobe=true;
      m.position.set(x,y,z);
      m.castShadow=m.receiveShadow=true;
      g.add(m);
      resets.push(()=>geo.dispose());
      return m;
    }
    const oval=(g,c,x,y,z,a,b,d)=>piece(g,new T.SphereGeometry(1,24,14).scale(a,b,d),c,x,y,z);
    const hoop=(g,c,x,y,z,r,w)=>piece(g,new T.TorusGeometry(r,w,8,40),c,x,y,z);
    const band=(g,c,y,r,h)=>piece(g,new T.CylinderGeometry(r-2,r,h,40),c,0,y,0);
    function cord(g,c,points,r){
      const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      piece(g,new T.TubeGeometry(path,36,r,8),c,0,0,0);
    }
    function fabric(parent,colors){
      for(const m of parent.children)if(m.isMesh&&Object.hasOwn(colors,m.name))set(m,'material',mat(colors[m.name]));
    }
    if(WEAR[k].slot==='head'){
      const g=group(head);
      const wheat=k==='harvestcrown';
      // Seat the rim around the tapered hood, above the brow.
      g.position.set(0,(wheat?-9:-5)*unit,-8*unit);
      if(wheat)g.scale.multiply(new T.Vector3(.83,1,1.04));
      const col={reedhat:0xb8a86a,strawhat:0xe8c878,sunbonnet:0xf0d890,harvestcrown:0xd8a83a}[k];
      const ribbon=k==='reedhat'?0x297b80:k==='sunbonnet'?0x88502c:0xab3a41;
      if(wheat){
        band(g,col,165,96,22);
        for(let i=0;i<18;i++){
          const a=i*Math.PI/9;
          const leaf=oval(g,i%2?gold:0xf7d573,94*Math.sin(a),181,94*Math.cos(a),10,24,6);
          leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.z=.5;
        }
        hoop(g,gold,0,158,0,96,4).rotation.x=Math.PI/2;
      }else{
        const r=k==='sunbonnet'?153:k==='reedhat'?130:144;
        oval(g,col,0,159,0,r,8,r);
        hoop(g,0xb98243,0,159,0,r-2,3).rotation.x=Math.PI/2;
        piece(g,new T.CylinderGeometry(73,91,60,32),col,0,191,0);
        oval(g,col,0,219,0,74,9,74);
        band(g,ribbon,175,92,18);
        if(k==='sunbonnet'){
          for(let i=0;i<12;i++){
            const a=i*Math.PI/6;
            oval(g,0xffbd24,46+17*Math.sin(a),188+17*Math.cos(a),86,6,13,5).rotation.z=-a;
          }
          oval(g,0x693622,46,188,92,13,13,8);
        }
      }
    }else if(k==='earmuffs'){
      const g=group(head);
      for(const part of head.children)if(['ear','earPaint'].includes(part.name))set(part,'visible',false);
      for(const s of [-1,1]){
        oval(g,ivory,s*118,146,-26,52,76,81).rotation.z=-s*.3;
        oval(g,0xd94465,s*123,146,-18,50,71,79).rotation.z=-s*.3;
      }
      cord(g,0x742d42,[[-147,152,-65],[-106,204,-65],[0,217,-65],[106,204,-65],[147,152,-65]],7);
    }else if(k==='seaglassearring'){
      const g=group(head);
      hoop(g,gold,131,87,-32,12,3);
      piece(g,new T.OctahedronGeometry(15),0x46cbb0,131,62,-32).scale.y=1.35;
    }else if(k==='shellbracelet'){
      const g=group(u.legR.userData.elbow);
      const ring=hoop(g,gold,20,-63,15,23,3);
      ring.rotation.set(Math.PI/2,.27,0);
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5;
        oval(g,i%2?ivory:0xffb995,20+23*Math.cos(a),-63+6*Math.cos(a),15+23*Math.sin(a),6,7,6);
      }
    }else if(k==='boots'||k==='fursocks'){
      const snow=k==='boots';
      for(const leg of [u.legL,u.legR]){
        const {knee,ankle}=leg.userData;
        const colors=snow?{boot:0x432820,toe:0x71452a,cuff:ivory,lace:0xdab279,welt:0x936338}:{boot:0xd9c5a0,toe:ivory,cuff:0x996446,lace:0xd9c5a0,welt:ivory,edge:ivory,leather:0xd9c5a0,sole:0x906949};
        fabric(knee,colors);fabric(ankle,colors);
        const g=group(knee);
        for(let i=0;i<2;i++)hoop(g,snow?ivory:0x974239,0,-14-i*13,0,42,snow?8:4).rotation.x=Math.PI/2;
      }
    }else if(k==='snowsweater'){
      const colors={coat:0xe3eeff,hem:0x4369a6,shade:0x253d70};
      for(const part of [model.getObjectByName('body'),u.armL,u.armR,u.legL.userData.elbow,u.legR.userData.elbow])fabric(part,colors);
      const g=group(u.torso??model);
      for(const s of [-1,1]){
        const patch=new T.Group();
        g.add(patch);
        patch.position.set(s*34,241,75);
        patch.rotation.set(.23,s*.32,0);
        for(let i=0;i<3;i++){
          const bar=piece(patch,new T.BoxGeometry(4,32,6),colors.hem,0,0,0);
          bar.rotation.z=i*Math.PI/3;
        }
      }
    }else if(k==='scarf'){
      const g=group(u.torso??model);
      for(let i=0;i<2;i++){
        const wrap=hoop(g,0xb52b35,0,397-i*14,0,83,20);
        wrap.rotation.set(Math.PI/2,.12*(i?1:-1),0);
      }
      const tail=piece(g,new T.BoxGeometry(43,109,12),0xb52b35,40,336,87);
      tail.rotation.z=.21;
      for(let i=0;i<3;i++)piece(g,new T.BoxGeometry(43,6,3),ivory,49-i*3,295+i*14,94).rotation.z=.21;
    }else if(WEAR[k].slot==='neck'){
      const g=group(u.torso??model);
      cord(g,k==='frostpendant'?0xe0efff:gold,[[-69,403,22],[-63,377,70],[0,341,94],[63,377,70],[69,403,22]],3);
      if(k==='moonpendant'){
        hoop(g,gold,0,337,96,6,2);
        hoop(g,gold,0,316,100,15,2.6);
        const moon=piece(g,new T.OctahedronGeometry(12),0x76e4ff,0,316,102);
        moon.scale.y=1.27;
        moon.material.emissive.setHex(0x155478);
        moon.material.roughness=.16;
        oval(g,ivory,-3,320,111,2.1,3,1.1);
        oval(g,gold,0,297,100,3,4,3);
      }else if(k==='frostpendant'){
        const silver=0xe0efff;
        hoop(g,silver,0,337,99,5,1.8);
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3,x=Math.sin(a),y=Math.cos(a);
          piece(g,new T.BoxGeometry(3,18,3),silver,9*x,315+9*y,100).rotation.z=-a;
          for(const side of [-1,1]){
            const b=a+side*.86;
            piece(g,new T.BoxGeometry(2.6,8,3),silver,10*x+4*Math.sin(b),315+10*y+4*Math.cos(b),100).rotation.z=-b;
          }
        }
        hoop(g,silver,0,315,102,7,1.8);
        piece(g,new T.OctahedronGeometry(7),0x32caff,0,315,104).material.roughness=.14;
      }else if(k==='glassnecklace'){
        for(const side of [-1,1])for(let i=1;i<=3;i++){
          const bead=oval(g,i%2?0x44cabc:ivory,side*16*i,339+4*i*i*.77,96-i*i*1.45,7,8,6);
          bead.material.roughness=.24;
        }
        hoop(g,gold,0,336,98,6,2);
        const drop=piece(g,new T.OctahedronGeometry(15),0x189d9d,0,319,98);
        drop.scale.set(.86,1.32,.65);
        drop.material.roughness=.16;
      }else if(k==='acornpendant'){
        hoop(g,gold,0,336,97,6,2);
        const nut=oval(g,0xec8c20,0,316,97,12,16,10);
        nut.material.roughness=.26;
        oval(g,0x79401d,0,326,97,15,7,12);
        hoop(g,gold,0,324,97,13,2).rotation.x=Math.PI/2;
        oval(g,0x718238,12,332,99,5,12,4).rotation.z=-.95;
      }else if(k==='pearlpendant'){
        hoop(g,gold,0,335,95,7,2);
        oval(g,0xfff4fb,0,320,96,13,15,13).material.roughness=.2;
      }else for(let i=-2;i<=2;i++)oval(g,i%2?ivory:0xffc2a6,i*20,335+4*i*i,95-2*i*i,9,13,6).rotation.z=i*.28;
    }else if(WEAR[k].slot==='back'){
      const pack=model.getObjectByName('pack');
      if(pack)set(pack,'visible',false);
      const g=group(u.torso??model),col={scholarcape:0x33457b,explorercape:0x46643c,royalcape:0x702a76}[k];
      const trim=k==='royalcape'?gold:k==='scholarcape'?0xa3bdd7:0xc6ac6a;
      const v=[],idx=[],hem=[];
      for(let j=0;j<=12;j++)for(let i=0;i<=32;i++){
        const t=j/12,a=(i-16)*.087,r=81+74*t+5*Math.sin(i*1.57)*t;
        const p=[r*Math.sin(a),409-t*(k==='royalcape'?266:224)+18*t*a*a,-18-r*Math.cos(a)];
        v.push(...p);
        if(j===12)hem.push(p);
        const n=j*33+i;
        if(i&&j)idx.push(n-34,n-33,n,n-34,n,n-1);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
      piece(g,geo,col,0,0,0);cord(g,trim,hem,4);
      for(const s of [-1,1])cord(g,col,[[s*80,407,-35],[s*83,394,17],[s*54,380,67],[0,368,85]],10);
      oval(g,trim,0,368,90,14,14,6);
    }
  }
}
