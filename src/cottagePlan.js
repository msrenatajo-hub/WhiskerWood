import * as T from 'three';
import {wings} from './cottageRooms.js';

const span=19, half=1.8, radius=7.5;
function cutWall(wall,r,h,angles){
  const gap=Math.asin(half/r),positions=[];
  const point=(a,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
  function panel(a,b,y){
    const n=Math.ceil((b-a)*r/1.4);
    for(let i=0;i<n;i++){
      const l=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;
      positions.push(...point(l,y),...point(u,y),...point(l,h),...point(l,h),...point(u,y),...point(u,h));
    }
  }
  angles.sort((a,b)=>a-b);
  angles.forEach((a,i)=>{
    panel(a-gap,a+gap,3.48);
    panel(a+gap,(angles[i+1]??angles[0]+2*Math.PI)-gap,0);
  });
  wall.geometry.dispose();
  wall.geometry=new T.BufferGeometry();
  wall.geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  wall.geometry.computeVertexNormals();wall.position.y=0;
}

export function cottagePlan(group,wall,R,solid,build){
  const rooms=[];
  function attach(id){
    if(rooms.some(r=>r.id===id))return;
    const side=id===wings[0].id?-1:1;
    const wing=build(id);
    const angle=-side*Math.PI/2;
    const world=p=>({...p,x:side*(span-p.z),z:side*p.x,rot:(p.rot||0)+angle});
    rooms.push({id,side,world,wing});
    group.children.filter(o=>o.userData.bay===side).forEach(o=>o.visible=false);
    cutWall(wall,R,4.6,rooms.map(r=>r.side*Math.PI/2));
    cutWall(wing.wall,radius,5,[0]);
    wing.group.position.x=side*span;
    wing.group.rotation.y=angle;
    wing.group.visible=true;group.add(wing.group);
    solid.push(...wing.solid.map(world));
    const start=Math.sqrt(R*R-half*half),end=span-Math.sqrt(radius*radius-half*half);
    const len=end-start,mid=(end+start)/2;
    const timber=0x623922,oak=0xa46033;
    function box(c,x,y,z,w,h,d){
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));
      m.position.set(side*x,y,z);group.add(m);
    }
    box(timber,mid,-.09,0,len+.12,.18,3.65);
    box(timber,mid,3.61,0,len+.12,.26,3.84);
    for(let j=-4;j<=4;j++)box(j%2?oak:0x91502c,mid,.005,j*.4,len,.018,.39);
    box(id===wings[0].id?0x883c33:0x246859,mid,.022,0,len,.018,2.04);
    for(const s of [-1,1]){
      box(0xe4b761,mid,.034,s*.91,len,.01,.052);
      box(0xbd895d,mid,1.75,s*1.87,len,3.5,.16);
      for(const y of [.17,3.23])box(timber,mid,y,s*1.76,len,.3,.13);
      for(const x of [start,end]){
        box(timber,x,1.76,s*half,.28,3.52,.32);
        for(const y of [.2,2.95,3.29])box(oak,x,y,s*half,.4,.18,.45);
        box(oak,x,3.14,s*1.46,.25,.21,.95);
      }
    }
    group.updateMatrixWorld(true);
  }
  function inside(x,z){
    if(Math.hypot(x,z)<=R-.5)return true;
    return rooms.some(({side})=>Math.hypot(x-side*span,z)<=radius-.5||
      (side*x>=R-1&&side*x<=span-radius+1&&Math.abs(z)<1.4));
  }
  function limit(p){
    if(inside(p.x,p.z))return;
    let best=Infinity,x,z;
    function candidate(a,b){
      const d=(a-p.x)**2+(b-p.z)**2;
      if(d<best){best=d;x=a;z=b}
    }
    function circle(center,r){
      const k=(r-.51)/Math.hypot(p.x-center,p.z);
      candidate(center+(p.x-center)*k,p.z*k);
    }
    circle(0,R);
    for(const {side} of rooms){
      circle(side*span,radius);
      candidate(side*T.MathUtils.clamp(p.x*side,R-1,span-radius+1),T.MathUtils.clamp(p.z,-1.39,1.39));
    }
    p.x=x;p.z=z;
  }
  return {rooms,attach,limit,
    constrainCamera(p,player){
      p.y=Math.min(4.03,p.y);
      if(!player){limit(p);return}
      const dx=p.x-player.x,dz=p.z-player.z;
      for(let i=1;i<=36;i++){
        if(inside(player.x+dx*i/36,player.z+dz*i/36))continue;
        p.x=player.x+dx*(i-1)/36;p.z=player.z+dz*(i-1)/36;break;
      }
    }};
}
