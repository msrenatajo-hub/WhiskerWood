import assert from 'node:assert/strict';
import * as T from 'three';
import {riverVolume,poolVolume,cascade} from '../src/livingWater.js';
import {woodlandHabitat,wayside,ridgeHeight,silverFir,distantPeaks} from '../src/forestArt.js';
const habitat=woodlandHabitat();
habitat.add(-11,22,3,14);
assert(!habitat.sheltered(-11,22)&&habitat.sheltered(-6,22)&&!habitat.sheltered(13,22));
const group=new T.Group();
cascade(group,new T.MeshBasicMaterial(),{value:1},[0,27,40],[0,2,22],12);
assert.equal(group.children.length,8);
const creek=riverVolume([-3,0,0,3,0,0,-4,0,5,4,0,5]);
const pool=poolVolume(30,4);
for(const g of [creek,pool,...group.children.slice(0,7).map(m=>m.geometry)]){
  g.computeBoundingBox();
  const size=g.boundingBox.getSize(new T.Vector3());
  assert(size.x>.1&&size.y>1&&size.z>1);
  assert(g.index.array.every(i=>i<g.attributes.position.count));
}
distantPeaks(group,()=>.45);
for(const g of [group.children.at(-1).geometry,silverFir(true),silverFir(false),...['fern','moss','leaf','sun','bell','cap'].map(wayside)]){
  for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
}
for(let i=-1049;i<1050;i++)assert.equal(ridgeHeight(i,0,13),13);
console.log('3D water, shelter, terrain boundary and vegetation checks passed');
