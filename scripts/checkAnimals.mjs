import {buildCamel,buildLlama} from "../src/caravan.js";
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {SPECIES} from '../src/petSpecies.js';
import {companion,marshCroc,pondFrog} from '../src/fauna.js';
import {MOUNT_BUILDERS,buildCow} from '../src/mountModels.js';
import {coats,ANIMAL_YAW,applyCoat} from '../src/wildCoats.js';

function check(g){
  const box=new T.Box3().setFromObject(g);
  assert(!box.isEmpty() && Number.isFinite(box.getSize(new T.Vector3()).length()));
  g.traverse(m=>{
    if(!m.isMesh)return;
    const {position,color}=m.geometry.attributes;
    assert(position.array.every(Number.isFinite));
    if(!m.material.vertexColors){
      assert(m.material.color.toArray().every(Number.isFinite));
      return;
    }
    assert.equal(position.count,color.count);
    assert(color.array.every(Number.isFinite));
  });
}
for(const [key,sp] of Object.entries(SPECIES)){
  for(const [label,c,b] of sp.variants){
    const g=companion(key,c,b,label),u=g.userData;
    assert(u.head && u.body.geometry && u.neck.r>0);
    assert.equal(sp.fly?u.wings.length:u.legs.length,sp.fly?2:4);
    u.head.rotation.y=.4;
    u.wings.forEach(({m,sx})=>m.rotation.z=.7*sx);
    check(g);
  }
}
for(const make of [...Object.values(MOUNT_BUILDERS),buildCamel,buildLlama,buildCow,()=>buildCow(true)]){
  const g=make(),u=g.userData;
  u.tail.rotation.z=.3;
  u.legs.forEach((m,i)=>m.rotation.x=i%3?.6:-.6);
  u.wings?.forEach(({w,sx})=>w.rotation.z=.5*sx);
  check(g);
}
check(pondFrog());check(marshCroc());
assert.deepEqual(fs.readdirSync('public/models/animals').filter(k=>k.endsWith('.glb')).sort(),Object.keys(coats).map(k=>k+'.glb').sort());
for(const key of Object.keys(coats)){
  const m=new T.Mesh(new T.SphereGeometry(),new T.MeshStandardMaterial());
  applyCoat(m,key,ANIMAL_YAW[key]);
  assert(m.geometry.attributes.coatPos.array.every(Number.isFinite));
}
console.log('Companion variants, mount rigs, cattle, frog, crocodile and wildlife registry passed');
