import * as T from 'three';
import {signBoard,setSignText} from './signs.js';
import {varieties,cropModel} from './gardenCrops.js';

export const pitch={x:-12,z:21};
const colors=[0x46665a,0xb05533,0x805198,0x37658b];
const shoppers=['Maple','Pip','Dew','Hazel'];
const slotX=i=>(i-1)*1.43;
const label=k=>k.replace(/\b\w/g,c=>c.toUpperCase());
const goods=new Map(varieties.map(v=>[v.name.toLowerCase(),v]));
export function marketLedger(state,api){
  const stall=state.thistleStall||={slots:[null,null,null],sales:0,earned:0};
  function list(i,key,price){
    if(i<0||i>2||!Number.isInteger(i)||!api.count(key)||!Number.isInteger(price)||price<1||price>2*api.value(key))return false;
    if(stall.slots.some((s,j)=>j!==i&&s?.key===key))return false;
    stall.slots[i]={key,price};api.save();return true;
  }
  function sell(i){
    const s=stall.slots[i];
    if(!s||api.count(s.key)<1)return false;
    api.take(s.key);
    state.coins+=s.price;
    stall.sales++;stall.earned+=s.price;
    if(!api.count(s.key))stall.slots[i]=null;
    api.save();return true;
  }
  return {stall,list,sell};
}
const oak=0x97522b,wood=0x522e21,gold=0xe8ab4e,leaf=0x216454,cream=0xffe1a0;
function part(g,shape,color,x,y,z){
  const m=new T.Mesh(shape,new T.MeshStandardMaterial({color,flatShading:true}));
  m.position.set(x,y,z);g.add(m);return m;
}
const box=(g,c,x,y,z,w,h,d)=>part(g,new T.BoxGeometry(w,h,d),c,x,y,z);
const disk=(g,c,y,r,h)=>part(g,new T.CylinderGeometry(r,r*.88,h,16),c,0,y,0);
function ware(key){
  const g=new T.Group();
  if(key==='garden bouquet'){
    for(let i=-2;i<=2;i++){
      const h=.91-.092*Math.abs(i);
      box(g,leaf,i*.074,h/2,0,.038,h,.035).rotation.z=-i*.2;
      part(g,new T.DodecahedronGeometry(.181),[0xe46794,0xa16bce,0xca3143,0xfcadcf,0x875bba][i+2],i*.162,h,0);
    }
    disk(g,cream,.27,.155,.26);
  }else if(goods.has(key)){
    const crop=cropModel(goods.get(key),true);
    crop.scale.setScalar(.8);g.add(crop);
  }else if(key==='lemonade'||key==='berry juice'){
    disk(g,cream,.05,.26,.09);disk(g,key==='lemonade'?0xffc82c:0xb63653,.34,.23,.56);
    disk(g,cream,.63,.24,.054);
    box(g,leaf,.1,.76,0,.038,.48,.038).rotation.z=-.29;
    part(g,new T.CylinderGeometry(.115,.115,.049,10),0xffeb56,-.17,.67,.05).rotation.x=Math.PI/2;
  }else if(/pie|crumble|pasty/.test(key)){
    disk(g,oak,.11,.47,.22);disk(g,0xc9363d,.235,.424,.05);
    for(const a of [-1,1])for(let i=-2;i<=2;i++)
      box(g,cream,i*.112,.28,i*.112*a,.065,.048,.866-.148*Math.abs(i)).rotation.y=-a*.785;
  }else if(/soup|salad|stew/.test(key)){
    disk(g,0x3b8186,.16,.442,.32);disk(g,key==='garden salad'?0x90ab34:0xf48021,.329,.402,.04);
    for(let i=0;i<5;i++)box(g,i%2?leaf:cream,.24*Math.cos(i*2.4),.37,.24*Math.sin(i*2.4),.12,.059,.1);
  }else if(/cake|biscuit|bread/.test(key)){
    for(let j=0;j<4;j++)disk(g,j%2?cream:0xc88238,.062+j*.116,.346,.116);
    for(let i=0;i<4;i++)part(g,new T.DodecahedronGeometry(.076),0xb42449,.22*Math.cos(i*1.57),.52,.22*Math.sin(i*1.57));
  }else{
    box(g,oak,0,.25,0,.69,.5,.59);
    box(g,gold,0,.25,0,.103,.52,.61);box(g,gold,0,.25,0,.71,.52,.098);
    const tag=signBoard(label(key),{w:1.16,h:.34});tag.position.set(0,.18,.34);g.add(tag);
  }
  return g;
}

export function playerMarket(group,y,state,api){
  const {stall,list,sell}=marketLedger(state,api);
  const g=new T.Group();
  g.position.set(pitch.x,y,pitch.z);g.rotation.y=Math.atan2(-pitch.x,-pitch.z);
  group.add(g);
  box(g,wood,0,.52,0,4.6,1.04,1.43);
  for(let i=-5;i<=5;i++)box(g,i%2?oak:0xb46837,i*.402,.55,.729,.38,.95,.062);
  box(g,gold,0,1.045,0,4.94,.1,1.74);box(g,leaf,0,1.13,0,4.83,.092,1.71);
  for(const s of [-1,1]){
    box(g,wood,s*2.26,1.97,0,.15,3.95,.16);
    for(const h of [1.42,3.28])box(g,gold,s*2.26,h,0,.22,.18,.23);
    const light=part(g,new T.DodecahedronGeometry(.174),cream,s*2.26,2.92,.18);
    light.material.emissive.setHex(0xf79521);
  }
  for(let i=-5;i<=5;i++){
    const c=i%2?leaf:cream;
    for(const side of [-1,1])box(g,c,i*.494,3.81,.78*side,.498,.095,1.74).rotation.x=.42*side;
    box(g,c,i*.494,3.31,1.55,.49,.37,.065);
    part(g,new T.CylinderGeometry(.243,.243,.066,12),c,i*.494,3.13,1.55).rotation.x=Math.PI/2;
  }
  const sign=signBoard("Thistle’s Stall",{w:3.51,h:.69,style:'leaf'});
  sign.position.set(0,3.37,1.65);g.add(sign);
  const stands=stall.slots.map((_,i)=>{
    const tray=new T.Group();tray.position.set(slotX(i),1.18,0);g.add(tray);
    disk(tray,gold,.036,.586,.07);disk(tray,oak,.087,.54,.046);
    return tray;
  });
  const cache=new Map();
  let running=false,visitor=null,time=0,buyer=0,target=0;
  function refresh(){
    stands.forEach((tray,i)=>{
      tray.userData.item?.removeFromParent();
      const s=stall.slots[i];
      if(!s||!api.count(s.key))return;
      if(!cache.has(s.key))cache.set(s.key,ware(s.key));
      const m=cache.get(s.key);m.position.y=.11;tray.add(m);tray.userData.item=m;
    });
    setSignText(sign,running?'Thistle’s Stall · OPEN':'Thistle’s Stall','leaf');
  }
  refresh();
  const stocked=()=>stall.slots.map((s,i)=>s&&api.count(s.key)>0?i:-1).filter(i=>i>=0);
  function stop(){
    running=false;time=0;
    if(visitor)visitor.visible=false;
    refresh();
  }
  function menu(selected=-1){
    const entries=api.pack().filter(([k,n])=>n>0&&api.allowed(k)&&!stall.slots.some((s,j)=>j!==selected&&s?.key===k));
    const rows=stall.slots.map((s,i)=>{
      const k=s?.key,n=k?api.count(k):0;
      return `<div class="item"><span class="ic">${k?api.icon(k):'🧺'}</span><span class="nm">${['Left','Center','Right'][i]} · ${k?label(k):'Empty'}<small>${k?n+' in pack · usual price 🪙 '+api.value(k):'Choose something to display'}</small></span>
        ${n?`<button data-down="${i}" ${s.price<=1?'disabled':''}>−</button> 🪙 ${s.price} <button data-up="${i}" ${s.price>=2*api.value(k)?'disabled':''}>+</button>`:''}
        <button data-slot="${i}">${s?'Swap':'Add'}</button>${s?'<button data-clear="'+i+'">×</button>':''}</div>`;
    }).join('');
    const choices=entries.map(([k,n],i)=>`<button class="cell" data-pick="${i}"><span class="ic">${api.icon(k)}</span><b>${n}</b><span class="nm">${label(k)}</span><span class="pr">🪙 ${api.value(k)}</span></button>`).join('');
    api.openCard(`<div class="card"><h3>Thistle’s Market Stall</h3><div class="coins">🪙 ${state.coins} · ${stall.sales} sold · 🪙 ${stall.earned} earned</div>
      ${rows}
      ${selected>=0?`<h4>Stock the ${['left','center','right'][selected]} tray</h4><div class="sell">${choices||'<div class="empty">Bring crops, dishes or supplies from your pack.</div>'}</div>`:''}
      <div class="msg">Customers buy one at a time from your pack while you stay nearby. Higher prices can send them away.</div>
      <div class="coins"><button data-run ${!running&&!stocked().length?'disabled':''}>${running?'Close stall':'Open for business'}</button></div>
      <div class="close">Esc — leave the counter</div></div>`,el=>{
      const bind=(key,fn)=>el.querySelectorAll('[data-'+key+']').forEach(b=>b.onclick=()=>fn(+b.dataset[key]));
      bind('slot',menu);
      bind('clear',i=>{stall.slots[i]=null;api.save();refresh();menu()});
      bind('pick',i=>{const k=entries[i][0];list(selected,k,api.value(k));refresh();menu()});
      for(const [key,d] of [['up',1],['down',-1]])bind(key,i=>{
        const s=stall.slots[i];list(i,s.key,s.price+d);menu();
      });
      bind('run',()=>{
        api.closeCard();
        if(running){stop();return}
        running=true;time=0;refresh();
        api.say('Your stall is open! Stay nearby to serve customers.');
      });
    });
  }
  const distance=p=>Math.hypot(p.x-pitch.x,p.z-pitch.z);
  const mice=[];
  return {
    interact(p){
      if(distance(p)>4.25)return null;
      return {label:running?'manage your open stall':'set up Thistle’s stall',act:()=>{refresh();menu()}};
    },
    update(dt,p){
      if(!running)return;
      if(distance(p)>12){stop();api.say('Your stall closed while you were away.');return}
      if(api.paused())return;
      if(time===0){
        const available=stocked();
        if(!available.length){stop();api.say('Sold out! Bring more goods to reopen.');return}
        buyer=(buyer+1)%4;
        target=available[stall.sales%available.length];
        visitor=mice[buyer]??=api.mouse({tunicColor:colors[buyer],hoodColor:colors[buyer],pack:false});
        if(!visitor.parent)g.add(visitor);
        visitor.visible=true;
      }
      time+=dt;
      const progress=T.MathUtils.clamp((time-.3)/2.45,0,1)-T.MathUtils.clamp((time-4)/2.45,0,1);
      const start=buyer%2?4.2:-4.2;
      visitor.position.set(T.MathUtils.lerp(start,slotX(target),progress),0,6.5-4.35*progress);
      visitor.rotation.y=Math.atan2((slotX(target)-start)*(time<4?1:-1),time<4?-4.35:4.35);
      const {legL,legR}=visitor.userData;
      if(legL&&legR){legL.rotation.x=progress<1?.47*Math.sin(time*11):0;legR.rotation.x=-legL.rotation.x}
      if(time>=3.25&&time-dt<3.25){
        const s=stall.slots[target];
        if(s&&api.count(s.key)){
          const limit=api.value(s.key)*(1+Math.random()*1.1);
          if(s.price<=limit&&sell(target)){
            api.say(shoppers[buyer]+' bought '+label(s.key)+' for 🪙 '+s.price+'!');
            api.chime();refresh();
          }else api.say(shoppers[buyer]+' is waiting for a lower price.');
        }
      }
      if(time>=6.5){visitor.visible=false;time=0}
    },
    stop
  };
}
