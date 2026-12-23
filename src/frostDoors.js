import {workshop} from './sceneryKit.js';

// Match the local +Z entrances of the alpine buildings. Offsets are measured
// from the building centre, so the wall, treads and prompt share one frame.
export const lodgings=[
  [-14,58,4.2,"Warden’s Post",.9*Math.PI],
  [30,24,4.2,"Alder’s Workshop",.7*Math.PI],
  [-50,70,4,"The Cocoa Den"],
  [82,22,3.84,"The Woodsmoke Tavern"],
  [-80,40,3.84,"The Snowberry Bakehouse"],
  [-30,-40,3.46,"Frostbrush's Pet Shop"],
  [-45,6,0,"Hall of Everfrost",Math.PI/2]
];

export function porch(city,x,z,r,name,face=Math.atan2(-x,-z)){
  const hall=r===0,s=r/3.5,depth=hall?8.54:3.04*s;
  const sn=Math.sin(face),cs=Math.cos(face);
  const at=d=>({x:x+d*sn,z:z+d*cs,face});
  const width=hall?6:3*s;
  city.colliders.push({x,z,r:Math.hypot(width,depth),width,depth,sn,cs});
  const y=city.height(x,z);
  for(let j=0;j<3;j++){
    const d=hall?8.89+j*.52:(3.16+j*.39)*s;
    city.platforms.push({...at(d),sn,cs,width:hall?2.5+j*.31:1.1*s,
      depth:hall?.345:.255*s,y:y+(hall?.375-j*.12:(.305-j*.09)*s)});
  }
  return {...at(depth+.69),name,back:at(depth+1.84)};
}

export function localBounds(p,c,pad=0){
  const x=p.x-c.x,z=p.z-c.z;
  return Math.abs(x*c.cs-z*c.sn)<c.width+pad && Math.abs(x*c.sn+z*c.cs)<c.depth+pad;
}

export function stopAtWall(p,c){
  if(!localBounds(p,c,.25))return;
  const x=p.x-c.x,z=p.z-c.z;
  const u=x*c.cs-z*c.sn,v=x*c.sn+z*c.cs;
  const du=c.width+.25-Math.abs(u),dv=c.depth+.25-Math.abs(v);
  const a=du<dv?Math.sign(u||1)*du:0,b=du<dv?0:Math.sign(v||1)*dv;
  p.x+=a*c.cs+b*c.sn;p.z+=b*c.cs-a*c.sn;
}

export function frostRoom(name,index){
  const hall=name==="Hall of Everfrost";
  const rug=[0x326075,0x995a3b,0x48598a,0x286358][index%4];
  return {name,kind:'study',radius:hall?10:6.5,wall:0xb2d5ed,rug,floor:hall?0x6b99bd:0x936345,
    decorate(group,solid){
      const {box,disc,put,finish}=workshop(group,'Frostpine room');
      if(hall){
        for(const side of [-1,1])for(const z of [-5,0,5]){
          const x=side*5.4;
          disc(0x94ceec,x,2.5,z,.58,5);
          for(const y of [.28,4.72])disc(0xd8af62,x,y,z,.86,.42);
          put('lantern',0xbffaff,x-side*.58,2.6,z,.29,.72,.29);
          solid.push({x,z,r:.83});
        }
        for(let i=-4;i<=4;i++)put('leaf',0x71bbde,i*.72,1,-7.2,.72,3.7-.51*Math.abs(i),.74);
        box(0x24456b,0,.45,-6.3,3,.9,1.7);
        solid.push({x:0,z:-6.4,r:1.9});
      }else{
        const side=index%2?1:-1;
        box(0x613c29,side*3.92,.33,-.6,2,.65,3.84);
        box(0xffebcc,side*3.92,.8,-.6,2,.37,3.8);
        box(rug,side*3.92,1,-.08,2.04,.22,2.71);
        put('rock',0xfff6e4,side*3.92,1.14,-1.94,.85,.25,.47);
        for(const z of [-1.58,.36])solid.push({x:side*3.92,z,r:1.21});
        disc(0x633d2d,-side*3.3,.61,-.8,.25,1.2);
        disc(0xb47c52,-side*3.3,1.2,-.8,1.3,.18);
        disc(0xffdb9e,-side*3.3,1.52,-.8,.17,.46,'pane');
        solid.push({x:-side*3.3,z:-.8,r:1.32});
        box(0x545061,0,1,-5.39,2.71,2,1.15);
        box(0x251e23,0,.74,-4.77,1.86,1.4,.11);
        for(let i=-2;i<=2;i++)put('lantern',0xffad43,i*.28,.54,-4.58,.25,.78-Math.abs(i)*.16,.18);
        solid.push({x:0,z:-5.1,r:1.18});
      }
      finish();
    }};
}
