import {gardenStock} from "../src/gardenCrops.js";
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Box3,Group} from 'three';
import {shopDisplays} from '../src/shopMiniatures.js';

const source=readFileSync(new URL('../src/cityLife.js',import.meta.url),'utf8');
const catalog=source.split('const EVER_STALLS = [')[1].split('\n];')[0];
let checked=0;
for(const [,shop,body] of catalog.matchAll(/display: "(\w+)",[^\n]+items: \[([\s\S]*?)\n  \]/g)){
  if(['acorn','sorrel'].includes(shop))continue;
  const items=Array.from(body.matchAll(/key: "(\w+)"/g),([,key])=>({key,name:key,price:7}));
  if(shop==="bramblewick")items.push(...gardenStock);
  const group=new Group(),solid=[];
  let chosen, stock=items;
  const displays=shopDisplays(group,solid,{items,tunic:0x445544},()=>({items:stock}),key=>chosen=key);
  displays.refresh();
  for(const [i,item] of items.entries()){
    const m=group.getObjectByName(item.name);
    const bounds=new Box3().setFromObject(m);
    assert.ok(!bounds.isEmpty()&&Math.abs(bounds.min.y-1.16)<.001,item.key);
    const {x,z}=solid[i], d=Math.hypot(x,z);
    const p={x:x*(1-1.42/d),z:z*(1-1.42/d)};
    displays.interact(p).act();
    assert.equal(chosen,item.key);
    stock=items.filter(it=>it!==item);
    displays.refresh();
    assert.equal(m.visible,false);
    assert.equal(displays.interact(p),null);
    stock=items;
    displays.refresh();
    assert.equal(m.visible,true);
    checked++;
  }
}
assert.equal(checked,31);
console.log(checked,'miniatures, stand interactions and stock updates passed');
