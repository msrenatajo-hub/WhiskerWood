import assert from 'node:assert/strict';
import {Group} from 'three';
import {buildHarbor,buoyGate,reedNeighborhood} from '../src/reedmere.js';

const group=new Group(),colliders=[],live=[];
const docks=[{ x0:-1.6,x1:1.6,z0:33,z1:52,y:.75 },{ x0:22,x1:47,z0:22,z1:25,y:.75 }];
const hash=(x,z)=>Math.abs(Math.sin(x*12.9898+z*78.233));
buildHarbor({group,H:()=>.3,docks,colliders,live,hash});
const homes=reedNeighborhood(group);
homes.cottage(70,.3,-20,3.6,6);
homes.finish();
assert.ok(group.userData.willows.length>=12);
const leaves=group.getObjectByName('Weeping willow fronds').geometry;
assert.ok(leaves.attributes.bend.count===leaves.attributes.position.count);
assert.ok(leaves.attributes.position.array.every(Number.isFinite));
assert.ok(leaves.index.array.every(index=>index<leaves.attributes.position.count));
for(const race of [false,true]){
  const gate=buoyGate(group,{x:14,z:30},{x:23.5,z:23.5},live,race);
  assert.equal(gate.root.visible,!race);
  gate.root.visible=true;
  assert.equal(gate.root.children.length,2);
  const lens=gate.root.children[0].children.at(-1);
  for(const [state,color] of [['next',0xffbe24],['done',0x54eb82],['idle',0x8bd9d7]]){
    gate.setState(state);
    live.forEach(update=>update(4));
    assert.equal(lens.material.color.getHex(),color);
    assert.ok(Math.abs(gate.root.children[0].position.y)<.08);
  }
}
for(const {x,z,r} of colliders){
  for(const [u,v] of [[0,70],[0,44],[23.5,23.5],[14,30],[-18,20],[-12,-6],[-46,82]])
    assert.ok(Math.hypot(x-u,z-v)>r+1);
}
console.log(group.userData.willows.length,'willows, harbor access, racing and navigation markers passed');
