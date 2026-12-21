import assert from 'node:assert/strict';
import * as T from 'three';
import {playerMarket,pitch,marketLedger} from '../src/thistleMarket.js';
import {wings} from '../src/cottageRooms.js';

const canvas=new Proxy({measureText:()=>({width:170})},{get:(o,k)=>o[k]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>canvas})};
const state={coins:5},pack={lemonade:2,'strawberry pie':1};
let saves=0,buttons={},opened=false;
const api={
  pack:()=>Object.entries(pack),count:k=>pack[k],take:k=>pack[k]--,
  value:k=>k==='lemonade'?8:12,allowed:()=>true,icon:()=>'',
  mouse:()=>new T.Group(),save:()=>saves++,paused:()=>opened,say(){},chime(){},
  closeCard(){opened=false},
  openCard(html,bind){
    opened=true;buttons={};
    for(const [,key,value] of html.matchAll(/data-(\w+)(?:="(\d+)")?/g)){
      (buttons[key]||=[]).push({dataset:{[key]:value}});
    }
    bind({querySelectorAll:s=>buttons[s.slice(6,-1)]||[]});
  }
};
const scene=new T.Group();
const stall=playerMarket(scene,18,state,api);
const {list}=marketLedger(state,api);
assert.equal(stall.interact({x:0,z:0}),null);
stall.interact(pitch).act();
buttons.slot[0].onclick();buttons.pick[0].onclick();
assert.equal(state.thistleStall.slots[0].key,'lemonade');
assert.equal(list(1,'lemonade',5),false);
assert.equal(list(1,'strawberry pie',25),false);
buttons.down[0].onclick();
assert.equal(state.thistleStall.slots[0].price,7);
buttons.slot[1].onclick();buttons.pick[0].onclick();
buttons.run[0].onclick();
for(let i=0;i<500;i++)stall.update(.05,pitch);
assert.equal(state.coins,31);
assert.equal(state.thistleStall.sales,3);
assert.equal(state.thistleStall.earned,26);
assert.deepEqual(pack,{lemonade:0,'strawberry pie':0});
assert.ok(saves>=6);
console.log('Market passed price controls, stock, customer sales, coins and sellout');
globalThis.fetch=async()=>({json:async()=>({})});
const {buildHomeInterior}=await import('../src/homes.js');
for(const id of ['everbough',...wings.map(w=>w.id)]){
  const room=buildHomeInterior(id);
  assert.equal(room.slots.length,id==='everbough'?6:4);
  const targets=[...room.slots,room.spawn,room.door,{x:2.2,z:room.door.z-.6}];
  if(id==='everbough')targets.push({x:-5.35,z:5.35},{x:5.75,z:-5.75});
  if(id==='clover-sunroom')targets.push({x:0,z:-6.55});
  for(const {x,z} of targets){
    const p=new T.Vector3(x,0,z);
    room.constrain(p);
    assert.ok(Math.hypot(p.x-x,p.z-z)<1.15,id+' blocked at '+x+','+z);
  }
}
console.log('Cottage, library and sunroom entrances, chests and hooks passed');
import {DISHES,bouquet,makeRecipe} from '../src/cottageRecipes.js';
import {keyOf} from '../src/ingredients.js';
for(const recipe of [...DISHES,bouquet]){
  assert.equal(keyOf(recipe.name),recipe.key);
  const pantry={...recipe.needs};
  let full=true;
  const ctx={packCount:k=>pantry[k]||0,addToPack(name){if(full)return false;pantry[keyOf(name)]=1},packTake(k,n){pantry[k]-=n},savePack(){}};
  assert.equal(makeRecipe(recipe,ctx),'full');
  assert.deepEqual(pantry,recipe.needs);
  full=false;
  assert.equal(makeRecipe(recipe,ctx),'made');
  assert.equal(pantry[recipe.key],1);
  assert.equal(makeRecipe(recipe,ctx),'missing');
  assert.ok(Object.keys(recipe.needs).every(k=>pantry[k]===0));
}
console.log('Every dish and the bouquet passed pack-capacity and ingredient checks');
process.exit(0);
