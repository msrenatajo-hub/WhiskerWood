import assert from 'node:assert/strict';
import {Group,Vector3} from 'three';
import {sanctuary,secretShelf} from '../src/moonSanctuary.js';
const state={};
let saved,room,html;
function save(){saved=JSON.stringify(state)}
const shelf=secretShelf(new Group(),state,save,id=>room=id,()=>{});
const entrance=new Vector3(0,0,-9);
shelf.update(1);shelf.interact(entrance).act();shelf.update(3);shelf.interact(entrance).act();
assert.equal(room,'room:moon-sanctuary');
const buttons=Array.from({length:7},(_,star)=>({dataset:{star},style:{}}));
function openCard(body,init){
  html=body;
  init({querySelector:()=>({setAttribute(){}}),querySelectorAll:()=>buttons});
}
const hall=sanctuary({state,save,openCard,closeCard(){}});
const p=new Vector3(0,5,9);
function step(x,z){
  p.x=x;p.z=z;hall.constrain(p);
  const y=hall.floorAt(p.x,p.z,p.y);
  assert.ok(Math.abs(p.y-y)<.2);p.y=y;
}
for(let i=0;i<=150;i++)step(9*Math.sin(i*Math.PI/150),9*Math.cos(i*Math.PI/150));
assert.equal(p.y,0);
for(let z=-9;z<=-2;z+=.2)step(0,z);
hall.interact(p).act();
buttons[3].onclick();assert.ok(!state.moonTrace);
for(const n of [0,1,2,3,4,0,5,6])buttons[n].onclick();
assert.ok(JSON.parse(saved).moonTrace);assert.match(html,/First Lantern/);
hall.update(4);
for(let i=150;i>=0;i--)step(9*Math.sin(i*Math.PI/150),9*Math.cos(i*Math.PI/150));
step(-3.5,9);assert.equal(p.y,5);
console.log('Shelf, descent, puzzle, saved story and return passed');
