import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {acceptOrder,dailyOrders,fulfillOrder,neighbors,orderDetails} from '../src/villagePost.js';
import {DISHES} from '../src/cottageRecipes.js';
import {varieties} from '../src/gardenCrops.js';

const folk=readFileSync(new URL('../src/everFolk.js',import.meta.url),'utf8');
const names=Array.from(folk.matchAll(/name: "([^"]+)", job:/g),m=>m[1]);
assert.deepEqual(Object.keys(neighbors).sort(),names.sort());
const s={friends:{},coins:2,letters:[{id:1,from:'Keeper Hollis',gift:{coins:2}}]};
let id=1;
const next=()=>++id,seen=new Set();
for(let day=0;day<14;day++){
  const [garden,bake]=dailyOrders(s,day,next);
  assert.equal(dailyOrders(s,day,next).length,0);
  assert.ok(varieties.some(v=>v.name.toLowerCase()===garden.order.key));
  assert.ok(DISHES.some(d=>d.key===bake.order.key));
  for(const l of [garden,bake]){
    assert.ok(orderDetails(l.order.key).icon);
    assert.ok(Number.isFinite(l.order.reward));
    seen.add(l.from);
  }
}
assert.equal(seen.size,14);
const pair=dailyOrders(s,14,next);
assert.ok(acceptOrder(s,pair[0]));
assert.ok(!acceptOrder(s,pair[0]));
const save=JSON.parse(JSON.stringify(s));
for(let day=15;day<=21;day++)dailyOrders(save,day,next);
const letter=save.letters.find(l=>l.id===pair[0].id);
assert.ok(letter);
assert.equal(save.letters.filter(l=>l.from===letter.from).length,1);
assert.ok(!save.letters.some(l=>l.id===pair[1].id));
assert.ok(save.letters.some(l=>l.id===1));
let amount=1;
const pack={packCount:()=>amount,packTake:(key,n)=>{assert.equal(key,letter.order.key);amount-=n}};
assert.equal(fulfillOrder(save,letter,pack,letter.from),false);
amount=3;
assert.equal(fulfillOrder(save,letter,pack,'Wrong resident'),false);
assert.equal(fulfillOrder(save,letter,pack,letter.from),true);
assert.equal(fulfillOrder(save,letter,pack,letter.from),false);
assert.equal(amount,1);
assert.equal(save.coins,2+letter.order.reward);
assert.equal(save.friends[letter.from].hearts,1);
console.log('14 residents, two request types, daily rotation, gift preservation, save/load, acceptance and single-payment checks passed');
