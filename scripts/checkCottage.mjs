import assert from 'node:assert/strict';
import {Vector3,Raycaster} from 'three';
const ctx=new Proxy({measureText:()=>({width:100})},{get:(o,k)=>o[k]||(()=>{})});
globalThis.fetch=async()=>{throw new Error("offline geometry test")};
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {buildHomeInterior}=await import('../src/homes.js');
const h=buildHomeInterior('everbough');
for(const [id,s] of [['clover-library',-1],['clover-sunroom',1]]){
  const p=new Vector3(0,0,0);
  for(let i=0;i<110;i++){p.x+=s*.1;h.constrain(p)}
  assert(Math.abs(p.x)<9);
  h.plan.attach(id);h.plan.attach(id);
  h.group.updateMatrixWorld(true);
  for(const z of [-.95,0,.95]){
    const ray=new Raycaster(new Vector3(7*s,1.2,z),new Vector3(s,0,0),0,7);
    const hits=ray.intersectObject(h.group,true).filter(hit=>{
      for(let o=hit.object;o&&o!==h.group;o=o.parent)if(!o.visible)return false;
      return true;
    });
    assert.equal(hits.length,0,'doorway obstructed');
  }
  p.x=0;
  for(const d of [s,-s])for(let i=0;i<190;i++){
    const old=p.x;p.x+=d*.1;h.constrain(p);
    assert(Math.abs(p.x-old-d*.1)<.001);
    const cam=new Vector3(p.x-d*3,1.8,0);
    h.constrainCamera(cam,p);
    assert(Math.abs(cam.x-p.x+d*3)<.001);
  }
}
assert.equal(h.plan.rooms.length,2);
console.log('Cottage doorways, camera and return route passed');
process.exit(0);
