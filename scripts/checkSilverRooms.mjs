import assert from 'node:assert/strict';
import * as T from 'three';
import {build} from 'esbuild';
import {silverDoors} from '../src/silverRooms.js';
import {silverShops} from '../src/silverMarket.js';
// Stub the avatar and unrelated quest zones for a browser-free geometry check.
const {outputFiles}=await build({entryPoints:['src/cities.js'],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'city',setup(b){
  b.onLoad({filter:/cities\.js$/},async a=>({contents:(await (await import('node:fs/promises')).readFile(a.path,'utf8')).replace('import { buildThistle } from "./outside.js";','const buildThistle=()=>new THREE.Group();').replace('import { ZONE_INFO, isZone, buildZone } from "./questZones.js";','const ZONE_INFO={},isZone=()=>false;')}));
}}]});
const source=outputFiles[0].text;
const {buildCity}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const c=buildCity('silverveil'),rooms=new Map();
let entered,used;
const visit=silverDoors(c,{register:(k,o)=>rooms.set(k,o),enter:(key,back)=>entered={key,back},shop:v=>used=v,telescope:()=>used='scope',mouse:()=>new T.Group()});
for(let i=0;i<3;i++)c.colliders.push({x:12+6*i,z:-44,r:2});
assert.equal(rooms.size,16);
for(const d of c.props.silverBuildings){
  const p={x:d.x+Math.sin(d.face)*(d.r+1.1),z:d.z+Math.cos(d.face)*(d.r+1.1),y:0};
  c.constrain(p);
  visit(p).act();
  assert.equal(entered.key,'room:silver-'+d.id);
  assert(Math.hypot(p.x-entered.back.x,p.z-entered.back.z)<.01,d.id);
  const h=rooms.get(entered.key).build();h.update(1);
  const q={...h.spawn};
  for(;q.z>0;q.z-=.1)h.constrain(q);
  if(silverShops[d.id]||d.id==='observatory'){
    h.interact(q).act();assert.equal(used,silverShops[d.id]||'scope');
  }
  for(let i=0;i<100;i++){q.z+=.1;h.constrain(q)}
  assert(Math.hypot(q.x,q.z-h.door.z)<1.6);
}
console.log('Verified',rooms.size,'entrances and returns, all shop actions and the telescope');
