import assert from 'node:assert/strict';
import {Group} from 'three';
import {peak,mountainside as height,winterQuarter} from '../src/frostpine.js';
import {localBounds,stopAtWall,porch,lodgings} from '../src/frostDoors.js';
const city={group:new Group(),height,H:height,colliders:[],platforms:[],spots:{},props:{},hash:(x,z)=>Math.abs(Math.sin(3*x+z))};
peak(city);
winterQuarter(city.group,height,city.colliders,city.hash);
const doors=lodgings.map(args=>porch(city,...args));
const check=(p)=>{
  for(const c of city.colliders){
    if(c.sn!=null){
      const before={...p};
      stopAtWall(p,c);
      assert.ok(Math.hypot(p.x-before.x,p.z-before.z)<.001,'wall '+JSON.stringify(before));
    }else if(p.y<=(c.top??Infinity))assert.ok(Math.hypot(p.x-c.x,p.z-c.z)>=c.r+.25,'solid '+JSON.stringify({p,c}));
  }
  let floor=height(p.x,p.z);
  for(const q of city.platforms){
    if((q.sn!=null?localBounds(p,q):Math.hypot(p.x-q.x,p.z-q.z)<q.r)&&p.y>q.y-(q.reach??3))floor=Math.max(floor,q.y);
  }
  assert.ok(Math.abs(floor-p.y)<.59,'step '+JSON.stringify({p,floor}));
  p.y=floor;
};
for(const entry of doors){
  const p={...entry.back,y:height(entry.back.x,entry.back.z)};
  for(let k=0;k<=30;k++){
    p.x=entry.x+(1.15-.05*k)*Math.sin(entry.face);
    p.z=entry.z+(1.15-.05*k)*Math.cos(entry.face);
    check(p);
  }
}
const steps=[{x:0,z:-33,y:height(0,-33)},...city.props.ledges,city.spots.summit];
for(const route of [steps,[...steps].reverse()]){
  const p={...route[0]};
  for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i];
    for(let j=1;j<=50;j++){
      p.x=a.x+(b.x-a.x)*j/50;p.z=a.z+(b.z-a.z)*j/50;
      check(p);
    }
    assert.ok(Math.abs(p.y-b.y)<.4,JSON.stringify({p,b}));
  }
}
console.log('Seven public doorways and all twenty summit landings passed.');
