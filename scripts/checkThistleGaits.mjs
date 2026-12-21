import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Group} from 'three';
import {stride,stepPhase} from '../src/thistleGaits.js';

const mouse=new Group(), u=mouse.userData;
for(const part of ['tail','head','pack','waist','pelvis'])u[part]=new Group();
for(const side of ['L','R']){
  const leg=u['leg'+side]=new Group();
  u['arm'+side]=new Group();
  leg.userData={knee:new Group(),ankle:new Group(),elbow:new Group()};
}
function frame(t,speed,landing=0){
  mouse.rotation.x=u.head.rotation.x=0;
  stride(mouse,t*2*Math.PI,0,speed,landing);
  return [u.legL.rotation.x,u.legL.userData.knee.rotation.x,u.legL.userData.ankle.rotation.x,
    u.armL.rotation.x,u.legL.userData.elbow.rotation.x,mouse.position.y,mouse.rotation.x,u.waist.rotation.x,u.waist.rotation.y,u.pelvis.position.x,u.tail.rotation.x,u.waist.rotation.z];
}
const sole=JSON.parse(readFileSync(new URL('../src/mosswhisker.json',import.meta.url))).parts['ankle-1'].sole[0];
function clearance(){
  let reach=0;
  for(const leg of [u.legL,u.legR]){
    const hip=leg.rotation.x, shin=hip+leg.userData.knee.rotation.x;
    const pitch=shin+leg.userData.ankle.rotation.x;
    const ankle=80*Math.cos(hip)+93*Math.cos(shin);
    for(let n=0;n<sole.length;n+=3){
      reach=Math.max(reach,ankle+(sole[n+1]-714)*Math.cos(pitch)+sole[n+2]*Math.sin(pitch));
    }
  }
  return mouse.position.y-(reach-233)*.9/668;
}
const peaks=[];
for(const speed of [.5,1,3]){
  const poses=Array.from({length:201},(_,i)=>frame(i/200,speed));
  assert.ok(poses[0].every((v,k)=>Math.abs(v-poses[200][k])<1e-10));
  const pitch=poses.map(p=>p[7]);
  if(speed===.5){
    const sway=Math.max(...poses.map(p=>Math.abs(p[9])));
    assert.ok(Math.max(...pitch)<0 && sway>.006 && sway<.01);
    assert.ok(poses.every(p=>Math.abs(p[11])<.02 && Math.abs(p[8])<.065));
  }
  if(speed===1)assert.ok(Math.min(...pitch)>.05 && Math.max(...pitch)<.18);
  if(speed===3)assert.ok(Math.min(...pitch)>.27 && poses[58][8]>.22);
  poses.forEach((p,i)=>{
    assert.ok(p.every(Number.isFinite));
    if(i)assert.ok(p.every((x,k)=>Math.abs(x-poses[i-1][k])<.2));
    if(i>1)assert.ok(Math.abs(p[5]-2*poses[i-1][5]+poses[i-2][5])<.0001);
    frame(i/200-.5,speed);
    assert.ok(clearance()>-.003);
    if(speed===.5)assert.ok(clearance()<.004);
    assert.ok(Math.abs(u.legR.rotation.x-p[0])<1e-8);
  });
  assert.equal(stepPhase(-1,speed),-stepPhase(1,speed));
  peaks.push(poses.findIndex(p=>p[1]===Math.max(...poses.map(v=>v[1]))));
}
assert.ok(peaks[0]>peaks[1]+10 && peaks[1]>peaks[2]+10);
u.armL.userData.carry=true;
u.armL.rotation.x=-.32;
u.legL.userData.elbow.rotation.x=-.76;
for(let i=0;i<=300;i++){
  const pose=frame(-i/100,i/100,.7);
  assert.equal(pose[3],-.32);
  assert.equal(pose[4],-.76);
  assert.ok(pose.every(Number.isFinite));
}
console.log('Gaits passed cycle, symmetry, knee timing, blending and carrying checks');
