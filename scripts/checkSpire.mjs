import assert from 'node:assert/strict';
import {build} from 'esbuild';
const isolated=await build({entryPoints:['src/coralSpire.js'],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'cinema',setup(b){
  b.onLoad({filter:/cutscene\.js$/},()=>({contents:'export function playStoryCutscene(){}'}));
}}]});
const {spireLife,spire}=await import('data:text/javascript;base64,'+Buffer.from(isolated.outputFiles[0].text).toString('base64'));
const {outputFiles}=await build({entryPoints:['src/questZones.js'],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'isolate',setup(b){
  b.onLoad({filter:/\/(outside|phase2|secretPlaces|wisp|signs|paradiseValley|frostpine|cutscene)\.js$/},()=>({contents:`import * as T from 'three'; export const playStoryCutscene=()=>{},buildThistle=()=>new T.Group(),glowTexture=()=>null,PLACES=[],signTexture=null,signPost=()=>new T.Group(),makeWisp=null,decorPlace=null,buildValley=null,glimmerhold=null;`}));
}}]});
const {buildZone}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
const Z=buildZone('spire'),sun=buildZone('sunrise');
Z.update(1);sun.update(1);
assert(!sun.cityObjs.coral&&sun.diveMark);
assert.equal(Z.cityObjs.coral.shardObjs.length,3);
let p={x:0,z:111},coins=0,s={},left=false;
globalThis.document={createElement:()=>({style:{}}),body:{append(){}}};
const life=spireLife({rig:()=>Z.group,state:()=>s,position:()=>p,move:(x,z)=>at(x,z),commit:(n=0)=>coins+=n,say:()=>{},leave:()=>left=true});
function at(x,z){
  p={x,z,y:Z.height(x,z)+1};Z.constrain(p);
  assert(Math.hypot(x-p.x,z-p.z)<.01,'blocked '+[x,z]);
}
for(let z=111;z>=3;z-=.25)at(0,z);
for(const q of spire.shards)at(q.x,q.z);
function act(x,z){at(x,z);const a=life.interact(Z);assert(a,'No action at '+[x,z]);a.act();return a}
life.update(Z,.1);
act(-3,101);assert(Z.undead.some(e=>e.stun>0));
at(0,111);
for(let i=0;i<30;i++)life.update(Z,.1);
assert(Z.undead.every(e=>e.stun<=0));
at(-3,101);assert.equal(life.interact(Z),null);
at(0,111);for(let i=0;i<12;i++)life.update(Z,.1);
s.spire.met=true; // Skip the introduction cutscene.
for(const [home,x,z,pay] of [[-7,-48,17,65],[-7,43,-24,65],[7,-31,-64,165]]){
  const old=coins,cx=Math.sign(home)*300;
  act(home,26);Z.update(2);assert.equal(Z.musicPlace,home>0?'blackCurrent':'pearlGarden');
  act(cx-6,-2);life.update(Z,.05);
  const marker=()=>[Z.target.position.x,Z.target.position.z];
  assert.deepEqual(marker(),[cx,11]);
  act(cx,10);life.update(Z,.05);
  at(x,z);
  s.spire.job.found=true; // Simulate clearing the challenge to test hand-in.
  life.update(Z,.05);
  assert.deepEqual(marker(),[home,25]);
  act(home,26);life.update(Z,.05);
  assert.deepEqual(marker(),[cx-6,-3]);
  const turnIn=act(cx-6,-2);turnIn.act();act(cx,10);assert.equal(coins,old+pay);
}
act(-17,26);act(17,26);act(5,34);
assert(s.spire.fins&&s.spire.wards===1&&s.spire.pearls===5&&coins===307);
at(7,26);assert.match(life.interact(Z)?.label||"",/barred/);
for(const home of [-7]){
  const cx=Math.sign(home)*300;
  act(home,26);act(cx+5,-2);act(cx+5,2);act(cx,10);
}
assert.equal(s.spire.wards,2);assert.equal(s.spire.pearls,3);
act(0,43);assert(left);
console.log('Passed: dive well, trench, shards, three simulated hand-ins, duplicate claim protection, purchases, exchange and return.');
// Simulate winning each trial and advancing the cutscenes to check the chapter handoff.
const bundled=await build({entryPoints:['src/phase18.js'],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'chapter',setup(b){
  b.onLoad({filter:/\/(outside|phase2|secretPlaces|wisp|signs|paradiseValley|frostpine|cutscene|cityLife|minigames|sunTrials|mesaLife)\.js$/},()=>({contents:`import * as T from 'three'; export const buildThistle=()=>new T.Group(),glowTexture=()=>null,PLACES=[],signTexture=null,signPost=()=>new T.Group(),makeWisp=null,decorPlace=null,buildValley=null,glimmerhold=null,
  mesaLife=()=>({interact(){},update(){},drink(){}}),TRIAL_INFO={coral:{icon:"",name:"trial"}},startTrial=({onWin})=>({update:onWin,cancel(){}}),fadeThrough=f=>f(),playStoryCutscene=parts=>parts.forEach(p=>{p.run?.();p.end?.()}),
  cityState=()=>({}),saveCity=()=>{},registerKeepsake=()=>{},MINIGAMES=new Proxy({},{get:()=>({name:'trial'})}),playMinigame=(k,o)=>o.onWin();`}));
}}]});
const {initPhase18}=await import('data:text/javascript;base64,'+Buffer.from(bundled.outputFiles[0].text).toString('base64'));
let zone=sun;
const st={phase:18,p18:{started:true,sailed:true,woke:{mesa:true,bamboo:true,fen:true,sky:true},shards:{}}};
const rig={position:{x:-110,z:90,y:5}};
const chapter=initPhase18({st,save(){},redraw(){},chime(){},ctx:{mouseRig:rig,say(){},playing:()=>false,world:()=>'city',city:()=>zone,goCity:id=>zone=id==='spire'?Z:sun,placePlayer:(x,z)=>rig.position={x,z,y:zone.height(x,z)}}});
chapter.interactable().act();assert.equal(zone.id,'spire');
for(const {x,z} of [...spire.shards,{x:0,z:3}]){
  rig.position={x,z,y:1};chapter.update(.04);chapter.interactable().act();
}
assert(st.p18.woke.coral&&!chapter.done());
rig.position={x:0,z:43,y:1};chapter.interactable().act();
assert.equal(zone.id,'sunrise');chapter.update(1);assert(chapter.done());
console.log('Passed: surface dive, simulated shard wins, beacon, return and finale.');
// A swimmer sticking to the outer reef can time pulses to pass without gear.
const trench=buildZone('spire'),rookie={};
let swimmer={x:0,z:111,y:1};
const run=spireLife({state:()=>rookie,position:()=>swimmer,commit(){},say(){},leave(){}});
let pulses=0;
for(let i=0;i<380&&swimmer.z>47;i++){
  if(swimmer.z<60){swimmer.x=Math.max(0,swimmer.x-.15);swimmer.z-=.16;}
  else if(swimmer.x<8.5)swimmer.x+=.22;
  else swimmer.z-=.22;
  trench.constrain(swimmer);
  swimmer.y=trench.height(swimmer.x,swimmer.z)+4.3;
  run.update(trench,1/60);
  if(trench.undead.some(e=>e.stun<=0&&Math.abs(swimmer.y-e.g.position.y)<1.9&&Math.hypot(swimmer.x-e.g.position.x,swimmer.z-e.g.position.z)<3.7)){
    const a=run.interact(trench);
    if(a?.label.includes('repel')){a.act();pulses++}
  }
}
assert(swimmer.z<=47,JSON.stringify(swimmer));
console.log('Trench crossed without gear, pulses:',pulses);
