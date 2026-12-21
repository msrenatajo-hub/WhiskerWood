import {byKind,cropModel} from './gardenCrops.js';
import * as T from 'three';

// Small freestanding wares. Local +Z faces the aisle.
export function miniature(key){
  if(key.startsWith('garden_'))return cropModel(byKind[key.slice(7)],true);
  const root=new T.Group();
  root.name=key;
  const gold=0xf7bd50, cream=0xffe6ad, leather=0x8c412c, dark=0x372636,
    teal=0x16766a, red=0xc73c38, leaf=0x86bb41, blue=0x68dcff;
  const materials=new Map();
  function add(shape,c,x,y,z){
    if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({
      color:c,flatShading:true,roughness:c===gold?.32:.72,metalness:c===gold?.34:0
    }));
    const m=new T.Mesh(shape,materials.get(c));
    m.position.set(x,y,z);root.add(m);return m;
  }
  const box=(c,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),c,x,y,z);
  const cyl=(c,x,y,z,r,h,b=r)=>add(new T.CylinderGeometry(r,b,h,16),c,x,y,z);
  function oval(c,x,y,z,a,b=a,d=a){
    const m=add(new T.SphereGeometry(1,12,8),c,x,y,z);m.scale.set(a,b,d);return m;
  }
  const ring=(c,x,y,z,r,w)=>add(new T.TorusGeometry(r,w,7,28),c,x,y,z);
  const gem=(c,x,y,z,r)=>add(new T.OctahedronGeometry(r),c,x,y,z);
  function sprout(x,y,z){
    for(const s of [-1,1])oval(s<0?teal:leaf,x+s*.093,y,z,.075,.16,.035).rotation.z=-s*.76;
  }
  switch(key){
    case 'eb_quill':
      cyl(0x26335c,0,.17,0,.19,.34,.29);cyl(gold,0,.36,0,.18,.065);
      cyl(dark,0,.4,0,.14,.02);
      box(gold,.19,.92,0,.032,1.22,.032).rotation.z=-.36;
      for(let i=0;i<10;i++)for(const s of [-1,1]){
        const w=.12*Math.sin((i+1)*Math.PI/11);
        oval(s<0?cream:0xfffaf0,.12+i*.032+s*w,.74+i*.087,0,w*.62,.19,.032).rotation.z=-s*.69;
      }
      break;
    case 'eb_journal':
      box(cream,0,.53,0,.73,.99,.28);
      for(const s of [-1,1])box(leather,0,.54,s*.16,.84,1.08,.064);
      cyl(leather,-.39,.54,0,.19,1.08);
      for(const y of [.14,.94])box(gold,0,y,.2,.75,.035,.02);
      box(gold,0,.54,.21,.33,.33,.04).rotation.z=.785;
      gem(teal,0,.54,.25,.135);box(gold,.36,.54,.19,.18,.16,.09);
      break;
    case 'eb_candle':
      cyl(gold,0,.055,0,.41,.11);ring(gold,.32,.21,0,.15,.035);
      cyl(cream,0,.53,0,.23,.85);
      for(let i=-1;i<=1;i++)oval(cream,i*.14,.86,.19,.046,i===0?.19:.12,.05);
      cyl(dark,0,1,0,.02,.14);
      oval(0xff9d18,0,1.19,0,.107,.22,.1).material.emissive.setHex(0xff7400);
      break;
    case 'eb_seeds':
      box(cream,0,.5,0,.76,1,.26);
      box(leather,0,.87,.15,.79,.18,.055);
      oval(0xc7904d,0,.28,.14,.115,.15,.05).rotation.z=.56;
      box(teal,0,.43,.15,.025,.28,.03);sprout(0,.58,.18);
      break;
    case 'eb_bonsai':
      cyl(leather,0,.17,0,.43,.34,.31);cyl(gold,0,.32,0,.46,.07);cyl(dark,0,.36,0,.405,.04);
      cyl(leather,-.06,.67,0,.064,.68,.117).rotation.z=.23;
      for(let i=-2;i<=2;i++){
        const y=1.23-Math.abs(i)*.18;
        box(leather,i*.106,y-.24,0,.075,.57,.08).rotation.z=-i*.55;
        oval(i%2?leaf:0x418139,i*.22,y,0,.29,.23,.31);
      }
      break;
    case 'eb_berries':
      cyl(0xb86c32,0,.23,0,.51,.46,.37);
      for(let i=0;i<4;i++)ring(0xe49a42,0,.1+i*.12,0,.4+i*.036,.036).rotation.x=Math.PI/2;
      ring(leather,0,.46,0,.46,.045);
      for(let i=0;i<15;i++){
        const r=i<10?.35:.16;
        oval(i%2?0x623ba2:0x43489e,r*Math.cos(i*.628),i<10?.49:.65,r*Math.sin(i*.628),.129);
      }
      sprout(0,.74,0);break;
    case 'eb_map':
      box(cream,0,.47,0,1.1,.86,.07);
      for(const s of [-1,1])cyl(0xe5bd79,s*.55,.47,0,.099,.94);
      for(let i=0;i<9;i++)oval(teal,(i-4)*.093,.45+Math.sin(i*.74)*.19,.048,.037);
      for(const s of [-1,1])box(red,.36,.41,.06,.04,.22,.03).rotation.z=s*.78;
      break;
    case 'eb_compass':
      ring(gold,0,.49,0,.46,.07);ring(gold,0,1.06,0,.098,.03);
      cyl(cream,0,.49,0,.45,.13).rotation.x=Math.PI/2;
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;box(dark,Math.sin(a)*.37,.49+Math.cos(a)*.37,.08,.025,.08,.02).rotation.z=-a;
      }
      for(const s of [-1,1])cyl(s>0?red:teal,s*.07,.49+s*.135,.117,0,.34,.079).rotation.z=-.47+(s<0?Math.PI:0);
      oval(gold,0,.49,.15,.059);break;
    case 'eb_stargazer':
      for(const s of [-1,1])box(leather,s*.25,.24,0,.085,.65,.09).rotation.z=s*.88;
      for(let i=-2;i<=2;i++)cyl(i%2?dark:gold,i*.224,.58+i*.09,0,.187+.025*i,.255).rotation.z=-1.19;
      cyl(blue,.58,.813,0,.205,.035).rotation.z=-1.19;break;
    case 'eb_top':
      cyl(teal,0,.39,0,.44,.75,.026);cyl(gold,0,.78,0,.46,.085);
      cyl(red,0,.92,0,.13,.23,.443);cyl(leather,0,1.15,0,.086,.29);break;
    case 'eb_kite':
      box(teal,0,.93,0,.7,.7,.07).rotation.z=.785;
      box(gold,0,.93,.055,.038,1,.035);box(gold,0,.93,.055,1,.038,.035);
      box(cream,0,.24,0,.025,.48,.03);
      for(const y of [.1,.34])for(const s of [-1,1])box(red,s*.068,y,0,.14,.092,.06).rotation.z=s*.41;
      break;
    case 'eb_doll':
      oval(teal,0,.42,0,.32,.39,.26);oval(0xe0a063,0,.91,0,.39,.35,.32);
      for(const s of [-1,1]){
        oval(leather,s*.29,1.18,0,.195,.195,.09);oval(0xffaf88,s*.29,1.18,.07,.135,.135,.04);
        oval(dark,s*.148,.94,.295,.046,.072,.031);
        oval(cream,s*.18,.105,.13,.16,.105,.18);oval(cream,s*.31,.49,.12,.108,.18,.1);
      }
      oval(cream,0,.8,.32,.206,.13,.139);oval(dark,0,.84,.46,.061);break;
    case 'moonpendant':
    case 'eb_beads':
    case 'eb_moonring':
    case 'eb_brooch': {
      const necklace=key==='moonpendant'||key==='eb_beads';
      oval(0x472751,0,.53,0,.53,.67,.21);
      if(necklace){
        for(let i=-8;i<=8;i++){
          const a=i*.171;
          oval(key==='eb_beads'&&i%2?leather:gold,.421*Math.sin(a),.99-.54*Math.cos(a),.22,key==='eb_beads'?.064:.035);
        }
      }
      if(key!=='eb_beads'){
        const y=necklace?.31:.58, band=key==='eb_moonring';
        ring(gold,0,y,.25,band?.254:.19,.04);
        gem(blue,0,band?.86:y,.287,band?.127:.186);
      }
      break;
    }
    case 'eb_paperlantern':
      oval(0xf75328,0,.58,0,.43,.52,.42).material.emissive.setHex(0x9a2505);
      for(let i=-2;i<=2;i++)ring(gold,0,.58+i*.17,0,.43*Math.sqrt(1-(i*.17/.52)**2),.018).rotation.x=Math.PI/2;
      for(const y of [.065,1.08])cyl(dark,0,y,0,.24,.13);
      ring(gold,0,1.22,0,.145,.025);break;
    case 'eb_fireflylamp':
    case 'eb_glowjar': {
      const lamp=key==='eb_fireflylamp';
      const glass=cyl(0xbdefff,0,.53,0,.34,.85);
      Object.assign(glass.material,{transparent:true,opacity:.27,depthWrite:false});
      for(const y of [.07,.99])cyl(lamp?gold:leather,0,y,0,.39,.136);
      if(lamp){
        ring(gold,0,1.19,0,.17,.029);
        for(const s of [-1,1])cyl(gold,s*.345,.53,0,.028,.88);
      }
      for(let i=0;i<10;i++)oval(lamp?0xffdd54:0x68fcca,.207*Math.sin(i*4),.22+i*(lamp?.073:.035),.2*Math.cos(i*4),lamp?.049:.137).material.emissive.setHex(lamp?0xff9c18:0x1eca81);
      break;
    }
    default:throw new Error('Missing shop miniature '+key);
  }
  const bounds=new T.Box3().setFromObject(root);
  root.position.y=-bounds.min.y;
  return root;
}

export function shopDisplays(room,solid,stall,stock,browse){
  // Two arcs leave the entry and the path to Bramblewick open.
  const spots=stall.items.length>4 ? stall.items.map((_,i)=>{
    const half=Math.ceil(stall.items.length/2),left=i<half;
    const angle=.38+2.29*(left?i:i-half)/((left?half:stall.items.length-half)-1);
    return [(left?-1:1)*7.65*Math.sin(angle),7.65*Math.cos(angle)];
  }) : stall.items.length===4
    ? [[-3.64,-2.76],[-4.18,.96],[3.64,-2.76],[4.18,.96]]
    : [[-3.64,-2.76],[-4.18,.96],[3.94,-1.65]];
  const stands=stall.items.map(({key,name},i)=>{
    const [x,z]=spots[i], stand=new T.Group();
    stand.position.set(x,0,z);
    stand.rotation.y=Math.atan2(-x,1.8-z);
    room.add(stand);
    solid.push({x,z,r:1.04});
    function tier(radius,height,y,color){
      const mesh=new T.Mesh(new T.CylinderGeometry(radius,radius,height,12),
        new T.MeshStandardMaterial({color,flatShading:true}));
      mesh.position.y=y;stand.add(mesh);
    }
    tier(.86,.15,.075,0x573224);
    tier(.73,.84,.57,0x864526);
    tier(.78,.048,.22,0xd39c45);
    tier(.91,.13,1,0x63331d);
    tier(.93,.045,1.0875,0xf6c259);
    tier(.86,.05,1.135,stall.tunic);
    const model=miniature(key);
    model.name=name;
    model.position.y+=1.16;
    stand.add(model);
    return {key,x,z,model};
  });
  function refresh(){
    const items=stock(stall).items;
    for(const s of stands)s.model.visible=items.some(it=>it.key===s.key);
  }
  function interact(p){
    let stand,nearest=1.98;
    for(const s of stands){
      const distance=Math.hypot(p.x-s.x,p.z-s.z);
      if(s.model.visible&&distance<nearest){nearest=distance;stand=s}
    }
    if(!stand)return null;
    const it=stock(stall).items.find(i=>i.key===stand.key);
    if(!it)return null;
    return {label:'inspect '+it.name+' · 🪙 '+it.price,act:()=>browse(it.key,refresh)};
  }
  return {refresh,interact};
}
