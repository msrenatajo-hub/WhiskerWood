import assert from 'node:assert/strict';
import * as T from 'three';
import {homeMiniatures} from '../src/homeMiniatures.js';

const catalog=[
  {key:'eb_quill',name:'Quill',keep:true},
  {key:'eb_bonsai',name:'Oak',keep:true},
  {key:'eb_berries',name:'Berries'}
];
const rig=new T.Group();
const state={homes:{everbough:{owned:true},reedmere:{owned:true}},owned:{eb_quill:true},tried:{eb_berries:true}};
let saved;
const decor=homeMiniatures(state,catalog,rig,()=>{saved=JSON.stringify(state)},()=>{});
function room(id){
  const group=new T.Group();
  const table=new T.Mesh(new T.BoxGeometry(2,.2,2),new T.MeshBasicMaterial());
  table.position.set(0,.9,1.35);
  group.add(table);
  return {id,group,door:{z:8.25}};
}
const home=room('everbough'),other=room('reedmere');
decor.sync(home);
assert.match(decor.chest(),/Quill/);
assert.match(decor.chest(),/Berries/);
assert.doesNotMatch(decor.chest(),/Oak/);
decor.begin('eb_bonsai');
assert.equal(decor.placement(),null);
decor.begin('eb_quill');
decor.keydown('KeyR');
decor.placement().act();
const pos=JSON.parse(saved).miniaturePositions.eb_quill;
assert.ok(Math.abs(pos.y-1)<.01);
assert.ok(pos.rot>Math.PI);
const reload=homeMiniatures(JSON.parse(saved),catalog,rig,()=>{},()=>{});
const restored=room('everbough');
reload.sync(restored);
const piece=restored.group.children.find(m=>m.userData.homeMiniature);
assert.equal(piece.position.y,pos.y);
assert.equal(piece.rotation.y,pos.rot);
decor.sync(other);
decor.begin('eb_quill');
decor.keydown('Escape');
decor.sync(home);
assert.equal(home.group.children.length,2);
decor.sync(other);
decor.begin('eb_quill');
decor.keydown('BracketRight');
decor.keydown('Equal');
decor.placement().act();
assert.ok(state.miniaturePositions.eb_quill.y>1.1);
assert.equal(state.miniaturePositions.eb_quill.home,'reedmere');
rig.position.z=.4;
decor.pickup().act();
assert.equal(state.miniaturePositions.eb_quill,undefined);
assert.equal(state.owned.eb_quill,true);
decor.begin('eb_berries');
decor.sync(null);
assert.equal(decor.placement(),null);
console.log('Ownership, surface snapping, rotation, height, save/load, move, cancel and pickup passed');
