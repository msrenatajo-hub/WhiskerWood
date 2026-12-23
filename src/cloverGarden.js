import * as T from 'three';
import {varieties,byKind,cropModel} from './gardenCrops.js';
import {gardenPlots} from './everboughWalk.js';

const crops={
  oak:{produce:'Acorn Cap',seconds:65,count:3,name:'Bonsai oak',icon:'🌳',source:'Tiny Bonsai Oak',available:s=>s.owned?.eb_bonsai},
  blooms:{produce:'Wildflower',seconds:35,count:3,name:'Wonder flowers',icon:'🌷',source:'Packet of Wonder Seeds',available:s=>s.owned?.eb_seeds},
  berries:{produce:'Berry',seconds:40,count:3,name:'Blueberry bush',icon:'🫐',source:'Basket of Berries',available:s=>s.tried?.eb_berries}
};

for(const v of varieties)crops[v.kind]={...v,produce:v.name,available:s=>s.owned?.[v.key]};

// Share geometry between the six beds, including when a plant is replaced.
const sphere=new T.DodecahedronGeometry(1),stem=new T.CylinderGeometry(.7,1,1,8);
const materials=new Map();
function plant(kind,index){
  const group=new T.Group();
  function part(shape,c,x,y,z,w,h,d){
    if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true}));
    const m=new T.Mesh(shape,materials.get(c));
    m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m;
  }
  function branch(a,b,r,c=0x714127){
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const mid=start.clone().lerp(end,.5);
    const m=part(stem,c,mid.x,mid.y,mid.z,r,start.distanceTo(end),r);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
  }
  if(kind==='oak'){
    const bend=[-.32,1.19,0],crown=[.2,2.47,.12];
    branch([0,0,0],bend,.33);branch(bend,crown,.25);
    for(let i=0;i<6;i++){
      const x=1.15*Math.sin(i*2.4),z=.86*Math.cos(i*2.4);
      branch([0,.26,0],[x*.69,0,z*.69],.14);
      const y=1.57+i*.23;
      branch(i<3?bend:crown,[x,y,z],.129);
      part(sphere,[0x448038,0x73972d,0x52843a][i%3],x,y,z,.94,.59,.83);
    }
    part(sphere,0x96b744,.15,3.16,0,1.18,.77,1);
  }else for(let i=0;i<11;i++){
    const a=i*2.4,r=Math.sqrt(i/10),x=Math.cos(a)*r*1.86,z=Math.sin(a)*r*1.39;
    const h=1.01+.65*(1-r)+.26*Math.sin(7*i+index);
    branch([x*.67,0,z*.65],[x,h,z],.06,0x456925);
    if(kind==='berries'){
      part(sphere,i%2?0x547d29:0x80a442,x,h*.68,z,.71,.68,.66);
      for(let j=0;j<5;j++)part(sphere,j%2?0x334794:0x594690,x+.21*Math.cos(j*2.4),h*.68+.56,z+.21*Math.sin(j*2.4),.16,.16,.16);
    }else{
      for(const s of [-1,1])part(sphere,0x689732,x+s*.16,h*.58,z,.14,.36,.09).rotation.z=-s*.85;
      const color=[0xf07168,0xffcc62,0xc48ceb,0xffeee0][(index+i)%4];
      for(let j=0;j<6;j++){
        const t=j*Math.PI/3;
        part(sphere,color,x+.245*Math.cos(t),h+.15*Math.sin(t),z+.18*Math.sin(t),.19,.16,.19);
      }
      part(sphere,0xe89321,x,h+.092,z-.073,.161,.161,.161);
    }
  }
  return group;
}

export function cloverGarden(state,city,{openCard,closeCard,save,chime,say,harvest,now=Date.now}){
  const beds=(state.homes.everbough||={}).garden||=Array(gardenPlots.length).fill(null);
  const planted=Array(gardenPlots.length);
  const remaining=crop=>Math.max(0,Math.ceil(((crop.readyAt||0)-now())/1000));
  const ripe=crop=>crop.watered&&remaining(crop)===0;
  function draw(i){
    const old=planted[i];
    old?.removeFromParent();
    old?.traverse(m=>{if(m.isInstancedMesh)m.dispose()});
    planted[i]=null;
    const crop=beds[i];
    if(!crop||!crops[crop.kind])return;
    const {x,y,z}=gardenPlots[i],v=byKind[crop.kind];
    const g=v?cropModel(v,false,ripe(crop)):plant(crop.kind,i);
    g.position.set(x,y,z);
    g.userData.ripe=ripe(crop);
    g.scale.setScalar(ripe(crop)?1:.38);
    city.add(g);planted[i]=g;
  }
  gardenPlots.forEach((_,i)=>draw(i));
  function update(){
    beds.forEach((crop,i)=>{
      if(!planted[i]||!crop?.watered||planted[i].userData.ripe)return;
      const left=remaining(crop);
      if(!left)draw(i);
      else planted[i].scale.setScalar(.38+.54*(1-left/crops[crop.kind].seconds));
    });
  }
  function tend(i,action){
    if(!state.homes.everbough.owned)return;
    const bed=beds[i],c=bed&&crops[bed.kind];
    let msg;
    if(action==='water'&&bed&&!bed.watered){
      bed.watered=true;
      bed.readyAt=now()+c.seconds*1000;
      msg=`💧 ${c.name} will be ready in ${c.seconds}s.`;
    }else if(action==='harvest'&&bed&&ripe(bed)){
      if(!harvest(c.produce,c.count)){
        closeCard();say(`🎒 Make room for ${c.count} × ${c.produce}. Your crop will wait here.`,true);return;
      }
      msg=`${c.icon} +${c.count} × ${c.produce} in your pack. Water again for another harvest.`;
      beds[i]={kind:bed.kind,watered:false};
    }else if(action==='clear'&&bed){
      beds[i]=null;msg='Ready to replant. Your seeds are back in your paws, so you can plant them in any bed.';
    }else if(!bed&&crops[action]&&inBed(action)>=0){
      // (one seed, one bed: take it out of the other bed before planting it here)
      closeCard();say(`🌱 Your ${crops[action].name} is already planted in bed ${inBed(action)+1}. Clear that bed first to plant it here.`,true);return;
    }else if(!bed&&crops[action]?.available(state)){
      beds[i]={kind:action,watered:false};
      msg='🌱 Planted! Press E again to water it.';
    }else return;
    draw(i);save();closeCard();chime();say(msg,true);
  }
  const inBed=kind=>beds.findIndex(b=>b&&b.kind===kind);
  function menu(i){
    if(!state.homes.everbough.owned){
      say('This garden comes with the cottage on Clover Rise. Visit its front door to buy it.',true);
      return;
    }
    const crop=beds[i],c=crop&&crops[crop.kind];
    const choices=Object.entries(crops).sort(([,a],[,b])=>Number(!!b.available(state))-Number(!!a.available(state)));
    const options=crop?
      `<div class="item"><span class="ic">${c.icon}</span><span class="nm">${c.name}<small>${c.produce} ×${c.count} · ${crop.watered?ripe(crop)?'Ready to harvest':'Growing':'Needs water'}</small></span>
      ${!crop.watered?'<button data-garden="water">Water</button>':'<button data-garden="harvest">Harvest</button>'}
      <button data-garden="clear">Clear bed</button></div>`:
      choices.map(([key,v])=>{
        const ready=v.available(state),used=inBed(key);
        const can=ready&&used<0;
        return `<div class="item"><span class="ic">${v.icon}</span><span class="nm">${v.name}<small>${!ready?'Buy '+v.source:used>=0?'Already planted in bed '+(used+1)+'. Clear it to move it here':'From '+v.source} · ${v.seconds}s · ×${v.count}</small></span>
          <button data-garden="${key}" ${can?'':'disabled'}>${!ready?'Locked':used>=0?'In bed '+(used+1):'Plant'}</button></div>`;
      }).join('');
    openCard(`<div class="card"><h3>Clover Rise Garden · Bed ${i+1}</h3>
      <div class="coins">Buy once at the Garden Shop in Hollowbrook Docks. Water after each harvest to grow another crop.</div>
      ${options}<div class="close">E — back to the garden</div></div>`,el=>{
        el.querySelectorAll('[data-garden]').forEach(b=>{
          b.onclick=()=>tend(i,b.dataset.garden);
          if(b.dataset.garden==='harvest'&&!ripe(crop)){
            function tick(){
              if(!b.isConnected||beds[i]!==crop)return;
              b.disabled=!ripe(crop);
              b.textContent=b.disabled?`Ready in ${remaining(crop)}s`:'Harvest';
              if(b.disabled)setTimeout(tick,500);
              else b.parentElement.querySelector('small').textContent=`${c.produce} ×${c.count} · Ready to harvest`;
            }
            tick();
          }
        });
      });
  }
  function interact(p){
    let best=-1,nearest=2.12;
    gardenPlots.forEach(({x,z},i)=>{
      const d=Math.hypot(Math.max(0,Math.abs(p.x-x)-3.07),Math.max(0,Math.abs(p.z-z)-2.36));
      if(d<nearest){best=i;nearest=d}
    });
    if(best<0)return null;
    const bed=beds[best];
    const label=!bed?'plant in garden bed '+(best+1):
      (ripe(bed)?'harvest ':bed.watered?'check ':'water ')+crops[bed.kind].name+
      (bed.watered&&!ripe(bed)?' · '+remaining(bed)+'s':'');
    return {label,act:()=>menu(best)};
  }
  interact.update=update;
  return interact;
}
