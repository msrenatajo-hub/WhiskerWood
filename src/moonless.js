import * as T from 'three';
import {workshop} from './sceneryKit.js';

export function moonless(Z,glow){
  const G=Z.group,I=Z.isle,H=I.top.y;
  const {put,frame,box,disc,beam,finish}=workshop(G,'Silver tide');
  const brass=0xca9253,ink=0x212642,wood=0x69484a,blue=0x38718a,light=0x88e9ec;
  let seed=174;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const tau=2*Math.PI;
  function halo(x,y,z,c,size){
    const h=glow(c,size,.48);h.position.set(x,y,z);G.add(h);
  }
  function lamp(x,z){
    disc(wood,x,1.4,z,.11,2.2);
    disc(brass,x,2.45,z,.26,.12);
    put('lantern',light,x,2.78,z,.24,.36,.24);
    disc(ink,x,3.18,z,.39,.36,'tip');
    halo(x,2.78,z,light,3);
  }
  // Plank pier, mooring lines and a winding shell-stone walk.
  for(let i=0;i<30;i++)box(i%2?wood:0x84594d,0,.51,36.2+i*.4,4,.18,.385);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const z=36+i*2.9;
      disc(wood,1.94*s,.52,z,.17,2.4);
      disc(brass,1.94*s,1.6,z,.19,.13);
      if(i)for(const d of [-1,1])beam(brass,[1.94*s,1.2,z-1.45],[1.94*s,1.56,z-1.45+d*1.45],.04);
    }
    lamp(s*2.3,35);
  }
  for(let i=0;i<42;i++){
    const z=35-i*1.04,x=1.65*Math.sin(i*.154);
    for(let j=-1;j<=1;j++)put('rock',rand()<.5?0x70748c:0x606981,x+j*1.22,.293,z+rand()*.14,.78,.065,.68,rand());
    if(i%7===5)for(const s of [-1,1])lamp(x+s*2.6,z);
  }
  // Tidal shelves, distant sea stacks and luminous surf.
  for(let i=0;i<190;i++){
    const a=i*tau/190;
    frame(0,0,0,a);
    if(i%5===0){
      const r=74+rand()*40,h=3+rand()**3*22;
      put('rock',0x283151,0,0,r,5+rand()*6,h,6);
      put('rock',0x414669,5,0,r,6,h*.55,5);
    }
    if(Math.cos(a)>.94)continue;
    const r=45.7+rand()*1.7;
    put('rock',i%2?0x41445f:0x333850,0,.15,r,1.6,rand()**3*2+.4,1.6);
    put('lantern',0x478fa6,0,.29,r+1.64,1.24,.044,.15);
    for(let j=0;j<4;j++){
      const x=rand()*2,z=39+rand()*5;
      put('leaf',0x356478,x,.7,z,.17,.75,.16,0,rand()-.5,rand()-.5);
      put('lantern',j%2?0x957cea:0x53cecf,x,.77,z,.086,.12,.086);
    }
  }
  Z.islanders=[];
  for(let k=0;k<10;k++){
    const a=k*tau/10;
    // Offset both rows by half a sector to leave the quay open.
    const yaw=a+Math.PI/10,px=28*Math.sin(yaw),pz=28*Math.cos(yaw);
    frame(px,.3,pz,yaw+Math.PI);
    const roof=[blue,0x554883,0x327573,0x703f62][k%4];
    disc(ink,0,.22,0,2.72,.44);
    disc(0xb9b7bf,0,1.64,0,2.52,2.65);
    for(let j=0;j<4;j++){
      const r=3.22-j*.65;
      disc(brass,0,2.96+j*.66,0,r,.105);
      disc(roof,0,3.37+j*.66,0,r,.78,'skirt');
    }
    disc(ink,0,5.96,0,.72,1.12,'tip');
    put('lantern',light,0,6.54,0,.13,.24,.13);
    box(ink,1.52,4,-.55,.62,2.6,.69);
    box(brass,1.52,5.3,-.55,.81,.19,.85);
    box(wood,0,1.03,2.48,1.37,2.05,.24);
    put('round',wood,0,2,2.48,.69,.24,.69,0,Math.PI/2);
    for(const s of [-1,1]){
      box(brass,s*.68,1.02,2.62,.08,2.04,.09);
      put('rock',0x335460,s*2.16,.49,1.8,.93,.68,.76);
      for(let j=0;j<8;j++)put('lantern',j%2?light:0xc69df5,s*(1.66+rand()),.8+rand()*.35,2+rand()*.38,.09,.105,.09);
    }
    put('rim',brass,0,1.89,2.63,.34,.34,.34);
    put('lantern',light,0,1.89,2.63,.29,.29,.04);
    put('rock',brass,.41,1,2.68,.09,.09,.09);
    const windows=new T.Group();windows.position.set(px,.3,pz);windows.rotation.y=yaw+Math.PI;G.add(windows);
    const glass=new T.MeshBasicMaterial({color:0x263554});
    for(const b of [-.71,.71,1.86,-1.86,Math.PI]){
      const sn=Math.sin(b),cs=Math.cos(b);
      const win=new T.Mesh(new T.CircleGeometry(.49,20),glass);
      win.position.set(sn*2.56,1.64,cs*2.56);win.rotation.y=b;windows.add(win);
      put('rim',brass,sn*2.56,1.64,cs*2.56,.53,.53,.53,b);
      for(const [w,h] of [[.07,1],[1,.07]])put('box',ink,sn*2.59,1.64,cs*2.59,w,h,.07,b);
      if(b===.71)Z.islanders.push({win});
    }
    Z.colliders.push({x:px,z:pz,r:2.8});
  }
  frame();
  // Brass gallery and lantern cage. Leave the south side open at the landing.
  for(let j=0;j<6;j++)disc(brass,0,.55+j*22/6,-14,3.33-j*.12,.16);
  for(let i=0;i<20;i++){
    const a=tau*i/20,x=Math.sin(a),z=Math.cos(a);
    if(i>1&&i<19){
      disc(brass,x*3.72,H+.5,-14+z*3.72,.07,1);
      beam(brass,[x*3.72,H+1,-14+z*3.72],[Math.sin(a+tau/20)*3.72,H+1,-14+Math.cos(a+tau/20)*3.72],.08);
    }
    if(i%5===2)disc(brass,x*1.65,H+1.42,-14+z*1.65,.094,2.84);
  }
  for(const y of [.22,2.86])disc(brass,0,H+y,-14,2.12,.21);
  disc(brass,0,H+4.94,-14,.13,1.44);
  put('rim',brass,0,H+5.94,-14,.75,.75,.75);
  put('lantern',light,0,H+5.94,-14,.27,.52,.27);
  let last;
  I.steps.forEach(({x,y,z},i)=>{
    const a=Math.atan2(z+14,x);
    frame(x,y,z,-a);
    box(i%2?0x927165:0x785657,-.19,-.17,0,3.04,.34,1.04);
    box(brass,1.28,-.12,0,.12,.26,1.05);
    if(i%2===0){
      beam(ink,[-1.86,-1.5,0],[1,-.24,0],.105);
      disc(ink,1.24,.46,0,.07,1.08);
      const tip=[x+1.24*Math.cos(a),y+1,z+1.24*Math.sin(a)];
      put('lantern',light,1.24,1,0,.094,.13,.094);
      frame();
      if(last)beam(brass,last,tip,.055);
      last=tip;
    }
  });
  frame();finish();
  const ocean=new T.Mesh(new T.PlaneGeometry(440,440,176,176),new T.MeshStandardMaterial({color:0x125372,emissive:0x05182b,roughness:.32,flatShading:true}));
  ocean.rotation.x=-Math.PI/2;ocean.position.y=.2;G.add(ocean);
  const p=ocean.geometry.attributes.position;
  const waves=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getY(i),r=Math.hypot(x,z);
    if(r>46&&r<120)waves.push([i,x,z,Math.min(1,(r-46)/10)]);
  }
  const stars=[];
  for(let i=0;i<950;i++){
    const a=rand()*tau,r=rand()*85;
    stars.push(Math.cos(a)*r,Math.sqrt(90**2-r*r),Math.sin(a)*r);
  }
  const sky=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({color:0xdcedff,size:.27,fog:false}));
  G.add(sky);
  const lightHouse=new T.PointLight(0xffc986,38,16);
  lightHouse.position.set(0,H+1.7,-14);G.add(lightHouse);
  return t=>{
    lightHouse.visible=Z.beam.visible;
    sky.rotation.y=t*.003;
    for(const [i,x,z,k] of waves)p.setZ(i,k*(.31*Math.sin(x*.38+t*1.3+z*.13)+.16*Math.cos(z*.64-t)));
    p.needsUpdate=true;
  };
}
