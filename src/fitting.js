import {iceSkate} from './iceSkate.js';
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

// Accessories are also sold by non-clothing vendors. Keep their existing stock.
export const accessories={
  rh_satchel:['bag','💼','Miniature Satchel'],
  seedpouch:['bag','👝','Embroidered Seed Pouch'],
  pipsatchel:['bag','🎒',"Pip’s Satchel"],
  rh_roll:['bag','🧰','Leather Tool Roll'],
  anchorcharm:['neck','⚓','Little Anchor Charm'],
  sv_moon:['neck','🌙','Crescent Charm'],
  whispercharm:['neck','❄️','Frozen-Whisper Charm'],
  eb_beads:['neck','📿','Acorn-Bead Necklace'],
  eb_brooch:['pin','💎','Dewdrop Brooch'],
  eb_moonring:['ring','💍','Moonstone Ring'],
  wovenscarf:['neck','🧣',"Thimble’s Woven Scarf"],
  owlcloak:['back','🪶','Owl-Feather Cloak'],
  coralcomb:['ears','🪸','Coral Comb'],
  br_mermaidcomb:['ears','🪮',"The Mermaid’s Comb"],
  skates:['feet','⛸️','Ice Skates']
};
// Crafted keepsakes retain their recipe keys, so old saves unlock the same fits.
const recipes={
  'Travel Backpack':['travelPack',0xb76e37,'back','🎒'],
  'Waterproof Leaf Pack':['travelPack',0x397a42,'back','🎒'],
  'Leaf Rain Cloak':['explorercape',0x508d40],
  'Dew Water Pouch':['seedpouch',0x5296ae],
  'Scent Mask Pouch':['seedpouch',0x597a32],
  'Glow Dust Satchel':['rh_satchel',0x8964a6],
  'Snack Pouch':['seedpouch',0xbb5f33],
  'Moonstone Necklace':['moonpendant',null],
  'Braided Grass Bracelet':['shellbracelet',0x85a642],
  'Feather Charm':['feather',null,'neck','🪶'],
  'Button Backpack Pin':['button',null,'pin','🧷'],
  'Berry Seed Charm':['berry',null,'neck','🍓'],
  'Flower Crown':['flower',null,'head','🌼'],
  'Acorn Pendant':['acornpendant',null],
  'Lavender Anklet':['anklet',null,'ankle','🪻'],
  'Crystal Ear Charm':['seaglassearring',0xb986ff],
  'Moonstone Crown':['crown',null,'head','👑'],
  'Climbing Spikes':['spikes',null,'feet','🥾']
};
for(const [name,[base,,slot,icon]] of Object.entries(recipes)){
  const source=WEAR[base]||{};
  accessories['craft:'+name]=[slot||source.slot||accessories[base][0],icon||source.icon||accessories[base][1],name];
}
for(const [key,[slot,icon,name]] of Object.entries(accessories))WEAR[key]={slot,icon,name};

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
    const [key,color]=splitTint(id);
    if(!WEAR[key]||WEAR[key].design)continue;
    const [k,tint]=recipes[key.slice(6)]??[key,color];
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
    if(k==='travelPack'){
      const pack=model.getObjectByName('pack');
      if(pack)set(pack,'visible',false);
      const g=group(u.torso??model);
      piece(g,new T.BoxGeometry(154,158,82),tint,0,323,-112);
      for(const s of [-1,1]){
        piece(g,new T.BoxGeometry(16,165,89),0x513523,s*48,323,-112);
        hoop(g,gold,s*48,321,-159,12,3);
      }
      piece(g,new T.CylinderGeometry(27,27,179,18),0xd9a667,0,413,-122).rotation.z=Math.PI/2;
    }else if(k==='anklet'||k==='spikes'){
      for(const leg of [u.legL,u.legR]){
        const g=group(leg.userData.ankle);
        if(k==='anklet'){
          hoop(g,0xb593e6,0,27,0,39,5).rotation.x=Math.PI/2;
          oval(g,0x814cba,0,26,42,9,11,6);
        }else for(let i=-1;i<=1;i++)
          piece(g,new T.ConeGeometry(8,23,6),0xa9c6cd,i*19,-34,78).rotation.x=Math.PI/2;
      }
    }else if(k==='flower'||k==='crown'){
      const g=group(head);
      hoop(g,k==='flower'?0x4f8239:gold,0,151,0,98,7).rotation.x=Math.PI/2;
      for(let i=0;i<14;i++){
        const a=i*Math.PI/7,x=98*Math.sin(a),z=98*Math.cos(a);
        if(k==='flower'){
          for(let j=0;j<5;j++)oval(g,i%2?ivory:0xff81a8,x+11*Math.cos(j*1.257)*Math.cos(a),154+11*Math.sin(j*1.257),z-11*Math.cos(j*1.257)*Math.sin(a),8,8,8);
          oval(g,gold,x*1.08,154,z*1.08,7,7,7);
        }else{
          piece(g,new T.ConeGeometry(17,43,5),gold,x,171,z);
          piece(g,new T.OctahedronGeometry(10),0x69d5ff,x,195,z);
        }
      }
    }else if(k==='button'){
      const g=group(u.torso??model);
      oval(g,gold,-53,355,85,15,15,5);
      for(const x of [-58,-48])for(const y of [350,360])oval(g,0x583124,x,y,90,2,2,2);
    }else if(k==='berry'||k==='feather'){
      const g=group(u.torso??model);
      cord(g,gold,[[-69,403,22],[-63,377,70],[0,341,94],[63,377,70],[69,403,22]],3);
      if(k==='berry')for(let i=-1;i<=1;i++)oval(g,0xc82336,i*10,316+12*Math.abs(i),104,9,11,9);
      else{
        oval(g,ivory,0,321,105,10,23,5).rotation.z=-.38;
        cord(g,gold,[[-9,299,110],[8,341,110]],1.4);
      }
    }else if(WEAR[k].slot==='bag'){
      const g=group(u.torso??model),seed=k==='seedpouch',roll=k==='rh_roll';
      const leather=seed?0x8e5625:k==='pipsatchel'?0x285969:0x74351d;
      cord(g,leather,[[-66,414,10],[-62,394,59],[-11,350,92],[52,303,90],[81,281,64]],6);
      const bag=new T.Group();g.add(bag);bag.position.set(72,257,83);bag.rotation.y=.49;
      if(roll){
        piece(bag,new T.CylinderGeometry(22,22,77,18),leather,0,0,0).rotation.z=Math.PI/2;
        for(const x of [-21,21])hoop(bag,gold,x,0,0,23,4).rotation.y=Math.PI/2;
      }else if(seed){
        oval(bag,0xd99a4c,0,-4,0,33,33,20);
        oval(bag,leather,0,25,0,24,9,12);
        cord(bag,ivory,[[0,-24,17],[0,-5,21],[0,14,18]],1.6);
        for(let j=0;j<3;j++)for(const side of [-1,1])oval(bag,ivory,side*6,j*8-10,21,3,6,2).rotation.z=-side*.78;
      }else{
        piece(bag,new T.BoxGeometry(70,54,28),leather,0,0,0);
        piece(bag,new T.BoxGeometry(73,28,33),k==='pipsatchel'?0x42848a:0xb2602e,0,15,1);
        for(let i=-5;i<=5;i++)oval(bag,0xf3bf76,i*6,5,18,1.9,.88,1);
        piece(bag,new T.BoxGeometry(14,27,5),leather,0,-2,20);
        hoop(bag,gold,0,-6,24,7,2.3);
        oval(bag,gold,0,-5,25,2,3,2);
      }
    }else if(k==='eb_brooch'){
      const g=group(u.torso??model);
      hoop(g,gold,-52,349,86,15,3);
      piece(g,new T.OctahedronGeometry(13),0x5ce2f7,-52,349,89).scale.y=1.26;
    }else if(k==='eb_moonring'){
      const g=group(u.legR.userData.elbow);
      hoop(g,gold,25,-94,19,17,3).rotation.x=Math.PI/2;
      piece(g,new T.OctahedronGeometry(8),0x9bdaff,25,-94,37).material.emissive.setHex(0x287aaa);
    }else if(k==='coralcomb'||k==='br_mermaidcomb'){
      const g=group(head),col=k==='coralcomb'?0xff805e:0x4acdb6;
      cord(g,gold,[[104,113,37],[128,107,37],[147,113,34]],4);
      for(let i=-2;i<=2;i++)oval(g,col,126+i*10,122,38,6,22-3*Math.abs(i),5).rotation.z=-i*.2;
    }else if(k==='skates'){
      for(const leg of [u.legL,u.legR]){
        const knee=leg.userData.knee;
        for(const child of knee.children)if(child.name!=='pants'&&!child.userData.skating)set(child,'visible',false);
        const skate=iceSkate();skate.position.y=-153*unit;knee.add(skate);
        resets.push(()=>{knee.remove(skate);skate.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})});
      }
    }else if(WEAR[k].slot==='head'){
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
    }else if(k==='scarf'||k==='wovenscarf'){
      const wool=k==='scarf'?0xb52b35:0x237c78;
      const g=group(u.torso??model);
      for(let i=0;i<2;i++){
        const wrap=hoop(g,wool,0,397-i*14,0,83,20);
        wrap.rotation.set(Math.PI/2,.12*(i?1:-1),0);
      }
      const tail=piece(g,new T.BoxGeometry(43,109,12),wool,40,336,87);
      tail.rotation.z=.21;
      for(let i=0;i<3;i++)piece(g,new T.BoxGeometry(43,6,3),ivory,49-i*3,295+i*14,94).rotation.z=.21;
    }else if(WEAR[k].slot==='neck'){
      const g=group(u.torso??model);
      cord(g,k==='frostpendant'?0xe0efff:gold,[[-69,403,22],[-63,377,70],[0,341,94],[63,377,70],[69,403,22]],3);
      if(k==='anchorcharm'){
        hoop(g,gold,0,336,105,7,2.8);
        cord(g,gold,[[0,330,105],[0,313,106],[0,297,105]],3);
        cord(g,gold,[[-19,313,105],[0,297,105],[19,313,105]],3.5);
        piece(g,new T.BoxGeometry(28,5,6),gold,0,325,105);
        for(const sign of [-1,1])piece(g,new T.ConeGeometry(6,11,5),gold,sign*19,315,105);
      }else if(k==='sv_moon'){
        cord(g,0xc5e5ff,[[8,339,103],[-9,335,103],[-16,319,103],[-5,303,103],[13,304,103]],5);
        piece(g,new T.OctahedronGeometry(7),0x539bff,9,320,103);
      }else if(k==='eb_beads'){
        for(let i=-4;i<=4;i++){
          oval(g,0xb46023,i*15,337+2.2*i*i,99-i*i*1.55,8,12,8);
          oval(g,gold,i*15,345+2.2*i*i,99-i*i*1.55,9,5,9);
        }
      }else if(k==='moonpendant'){
        hoop(g,gold,0,337,96,6,2);
        hoop(g,gold,0,316,100,15,2.6);
        const moon=piece(g,new T.OctahedronGeometry(12),0x76e4ff,0,316,102);
        moon.scale.y=1.27;
        moon.material.emissive.setHex(0x155478);
        moon.material.roughness=.16;
        oval(g,ivory,-3,320,111,2.1,3,1.1);
        oval(g,gold,0,297,100,3,4,3);
      }else if(k==='frostpendant'||k==='whispercharm'){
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
      const g=group(u.torso??model),col={owlcloak:0x694433,scholarcape:0x33457b,explorercape:0x46643c,royalcape:0x702a76}[k];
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
      if(k==='owlcloak')for(let i=-7;i<=7;i++){
        const a=i*.17;
        oval(g,i%2?0x9f7653:0xdcb88e,154*Math.sin(a),203+17*a*a,-19-154*Math.cos(a),16,49,6).rotation.y=-a;
      }
      piece(g,geo,col,0,0,0);cord(g,trim,hem,4);
      for(const s of [-1,1])cord(g,col,[[s*80,407,-35],[s*83,394,17],[s*54,380,67],[0,368,85]],10);
      oval(g,trim,0,368,90,14,14,6);
    }
  }
}
