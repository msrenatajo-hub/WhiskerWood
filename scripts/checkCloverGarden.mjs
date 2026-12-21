import assert from 'node:assert/strict';
import {Group} from 'three';
import {gardenPlots} from '../src/everboughWalk.js';
import {varieties} from '../src/gardenCrops.js';
import {cloverGarden} from '../src/cloverGarden.js';

const state={homes:{everbough:{owned:false}},owned:{},tried:{}};
let saved,menu,buttons;
let time=1000,full=false;
const picked=[];
const api={
  now:()=>time,
  harvest(name,n){if(full)return false;picked.push([name,n]);return true},
  openCard(html,bind){
    menu=html;
    buttons=Array.from(html.matchAll(/data-garden="(\w+)"/g),m=>({dataset:{garden:m[1]}}));
    bind({querySelectorAll:()=>buttons});
  },
  closeCard(){menu=null},save(){saved=JSON.stringify(state)},chime(){},say(){}
};
const group=new Group(),interact=cloverGarden(state,group,api);
function use(i,operation,handler=interact){
  const {x,z}=gardenPlots[i];
  handler({x,z:z+(i<3?3.8:-3.8)}).act();
  if(operation)buttons.find(b=>b.dataset.garden===operation).onclick();
}
use(0);assert.equal(menu,undefined);
state.homes.everbough.owned=true;
use(0,'oak');assert.equal(group.children.length,0);
assert.match(menu,/Locked/);
state.owned.eb_bonsai=state.owned.eb_seeds=state.tried.eb_berries=true;
const types=['oak','blooms','berries'];
for(let i=0;i<6;i++){
  use(i,types[i%3]);
  assert.equal(group.children.length,i+1);
  use(i,'water');
  assert.ok(state.homes.everbough.garden[i].watered);
}
time+=90000;
const next=new Group(),reload=cloverGarden(JSON.parse(saved),next,api);
assert.equal(next.children.length,6);
assert.ok(next.children.every(m=>m.scale.x===1));
use(3,'clear',reload);
assert.equal(next.children.length,5);
assert.equal(JSON.parse(saved).owned.eb_bonsai,true);
use(3,'berries',reload);
assert.equal(next.children.length,6);
console.log('All six beds passed purchase, planting, watering, save/load and replanting checks');
for(let i=0;i<3;i++)use(i,'harvest',reload);
assert.deepEqual(picked,[['Acorn Cap',3],['Wildflower',3],['Berry',3]]);
for(const v of varieties){
  use(0,'clear');
  state.owned[v.key]=true;
  use(0,v.kind);
  use(0,'water');
  const n=picked.length;
  use(0,'harvest');
  assert.equal(picked.length,n);
  time+=v.seconds*1000;
  interact.update();
  full=true;
  use(0,'harvest');
  assert.equal(picked.length,n);
  assert.ok(state.homes.everbough.garden[0].watered);
  full=false;
  use(0,'harvest');
  assert.deepEqual(picked.at(-1),[v.name,v.count]);
  assert.equal(picked.length,n+1);
  assert.equal(state.homes.everbough.garden[0].watered,false);
  assert.equal(state.homes.everbough.garden[0].kind,v.kind);
}
console.log('15 harvest types including early harvest and full pack checks passed');
