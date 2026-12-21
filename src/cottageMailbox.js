import * as T from 'three';
import {addresses} from './everboughWalk.js';

export const postAt={x:addresses.home.x-4.4,z:addresses.home.z-9.4};
export function cottageMailbox(group,y){
  const g=new T.Group();
  g.name='Clover Rise mailbox';
  g.position.set(postAt.x,y,postAt.z);g.rotation.y=Math.PI-.28;group.add(g);
  const wood=0x784322,green=0x176257,gold=0xf3b556,ivory=0xffebc5;
  function box(parent,c,x,y,z,w,h,d){
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));
    m.position.set(x,y,z);parent.add(m);return m;
  }
  box(g,wood,0,.69,0,.21,1.38,.24);
  box(g,wood,0,1.19,0,1.21,.13,1.02);
  box(g,green,0,1.66,0,1.08,.84,.92);
  for(const d of [-1,1]){
    box(g,0x9d392c,d*.323,2.16,0,.84,.12,1.27).rotation.z=-d*.51;
    box(g,gold,d*.46,1.59,.479,.05,.62,.038);
    box(g,wood,d*.19,1.75,.517,.45,.035,.024).rotation.z=d*.47;
  }
  box(g,ivory,0,1.66,.48,.79,.51,.05);
  box(g,0xaf3332,0,1.63,.534,.126,.126,.032).rotation.z=.785;
  const flag=new T.Group();flag.position.set(.61,1.68,.09);g.add(flag);
  box(flag,gold,0,.54,0,.072,1.08,.07);
  box(flag,0xea4232,.24,.95,0,.5,.32,.085);
  const letter=box(g,ivory,0,2.69,0,.77,.47,.062);
  for(const s of [-1,1])box(letter,wood,.18*s,.087,.04,.406,.034,.025).rotation.z=s*.46;
  return (unread,t)=>{
    flag.rotation.x=unread?0:-Math.PI/2;
    letter.visible=unread;
    if(unread)letter.position.y=2.87+Math.sin(t*2.4)*.076;
  };
}
