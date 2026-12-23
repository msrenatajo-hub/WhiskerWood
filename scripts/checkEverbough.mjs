import {lampSites,stalls,nightCounters,marketOpen,nightBlend,buildNightMarket} from '../src/moonMarket.js';
// Approximate the outdoor shop footprints without loading browser assets.
import {postAt} from '../src/cottageMailbox.js';
import {pitch} from '../src/thistleMarket.js';
import assert from 'node:assert/strict'
import {createBough,addresses,gardenPlots,circusLanding} from '../src/everboughWalk.js'
import {Vector3} from 'three'
const b=createBough(),cols=[...b.solids]
for(const k of ['velvet','tuft','bobbin']){
 const {x,z}=addresses[k],f=Math.atan2(-x,-z);
 for(const side of [-1,1])cols.push({x:x+side*Math.cos(f)*1.51,z:z-side*Math.sin(f)*1.51,r:2.65});
}
cols.push({...postAt,r:.56},{...pitch,r:2.23},{...addresses.museum,r:7.6},{x:59,z:-37,r:2})
for(const a of [.28,.82,1.52,2.78,3.68,4.58,5.09,5.79]){
 cols.push({x:24*Math.cos(a),z:24*Math.sin(a),r:2.05})
}
assert.ok(marketOpen(0)&&!marketOpen(.5)&&nightBlend(0)===1&&nightBlend(.5)===0);
const market=buildNightMarket(b.floor);
assert.equal(market.children.length,6);
cols.push(...nightCounters,...lampSites.map(site=>({...site,r:.4})));
const tent=checkCircusLanding();
function checkCircusLanding(){
 const {x,z,face}=circusLanding;
 assert.ok(b.decks.some(d=>d.x===x&&d.z===z&&d.r>10));
 assert.ok(cols.every(c=>Math.hypot(c.x-x,c.z-z)>c.r+5.4));
 cols.push({x,z,r:4.8});
 for(const distance of [6.35,7.85])assert.ok(b.floor(x+distance*Math.sin(face),z+distance*Math.cos(face))!==null);
 return {id:"Circus",x:x+6.35*Math.sin(face),z:z+6.35*Math.cos(face)};
}
const queue=[[0,19]],key=(x,z)=>x*1000+z,seen=new Set([key(0,19)]);
for(const [x,z] of queue){
 for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const u=x+i,v=z+j
 if(seen.has(key(u,v))||b.floor(u,v)==null)continue
 const p=new Vector3(u,0,v);b.move(p,x,z,cols)
 if(Math.hypot(p.x-u,p.z-v)<.01){queue.push([u,v]);seen.add(key(u,v))}
 }
}
console.log('reachable units',queue.length)
const home=addresses.home, face=Math.PI;
const frontStep={id:'Clover Rise',x:home.x+home.step*Math.sin(face),z:home.z+home.step*Math.cos(face)};
assert.ok(b.decks.some(d=>d.x===home.x&&d.z===home.z),'House needs its own platform');
const village=b.decks.find(d=>d.y===b.heights.green && d.z>50);
const balcony=b.decks.find(d=>d!==village && d.y===village.y && d.z===village.z);
assert.ok(balcony && balcony.x<village.x-village.r);
for(const [i,plot] of gardenPlots.entries()){
 const reachable=queue.some(([x,z])=>Math.abs(x-plot.x)<2.6 && Math.abs(z-plot.z)<4.4);
 assert.ok(reachable,'Garden bed '+(i+1)+' is unreachable');
}
for(const {id,x,z} of [...stalls.map(s=>({id:s.key,...s.front})),...lampSites.map(p=>({id:"lamp",...p})),...b.doors,tent,frontStep,{id:"mailbox",...postAt},{id:'garden aisle',x:balcony.x,z:balcony.z}]){
 const gap=Math.min(...queue.map(([a,c])=>Math.hypot(a-x,c-z)))
 assert.ok(gap<1.5, id+' entrance unreachable')
}
for(const [i,{points}] of b.bridges.entries()){
 if(points.some(p=>Math.hypot(p.x-village.x,p.z-village.z)<village.r)){
   for(let j=1;j<points.length;j++){
     const a=points[j-1],c=points[j];
     const grade=Math.abs(c.y-a.y)/Math.hypot(c.x-a.x,c.z-a.z);
     assert.ok(grade<.32,'Steep village bridge '+i);
   }
 }
 for(const route of [points,[...points].reverse()]){
 let p=new Vector3(route[0].x,0,route[0].z)
 for(const point of route.slice(1)){
 const {x,z}=p;p.set(point.x,0,point.z);b.move(p,x,z,cols)
 assert.ok(Math.hypot(p.x-point.x,p.z-point.z)<.01,'Blocked bridge '+i)
 }
 }
}
console.log('bridges tested both ways',b.bridges.length)
