import {Matrix4,Box3,Raycaster,Mesh,Vector3} from 'three';
import {buildEverbough,cottage,garden,beds,fairground} from './everboughModel.js';

// Keep the existing Market Circle quest origin. All walks and placements
// use the same conversion from the miniature to player-sized world units.
const X=x=>(x-3)*3.4,Z=z=>(z-9)*3.4,Y=y=>y*2.35;
export const circusLanding={x:X(fairground.x),z:Z(fairground.z),face:Math.atan2(1-fairground.x,28-fairground.z)};
export const gardenPlots=beds.map(({x,z})=>({x:X(x),y:Y(garden.y+.405),z:Z(z)}));
export const addresses={
 velvet:{x:-58,z:-16},bobbin:{x:60,z:-46},tuft:{x:68,z:-16},
 museum:{x:-119,z:-49},home:{x:X(cottage.x),z:Z(cottage.z),step:cottage.step},
 quill:{x:-34,z:-58},joist:{x:-119,z:15},canopy:{x:X(15),z:Z(-17)},
 gate:{x:X(-16),z:Z(37.28)}
};
export const visits=[
 ['Market Circle',6,18,Math.PI+.32],['Heartwood Plaza',-34,-55,Math.PI],
 ['Highcanopy',43,-74,Math.PI],['Learning Leaves',-103,-38,Math.PI],
 ['Millroot',-119,17,Math.PI],['Greenhollow',-6,79,Math.PI],
 ['Clover Rise · House',addresses.home.x,addresses.home.z-11,0],
 ['Clover Rise · Garden',X(garden.x-3.8),Z(garden.z),Math.PI/2],
 ['Hollowbrook Docks',68,109,-Math.PI/2],['Root Entrance',-69,103,2.73],
 ['Thistle’s Market Stall',-10,17.8,-.56],
 ['Dye Salon',-50,-13,-1.9],['Tailor',53,-40,2.28],['Furnishings',60,-14,1.82]
];
export function createBough(){
 const decks=[],bridges=[],solids=[],doors=[];
 const game={
  deck(x,y,z,r){decks.push({x:X(x),z:Z(z),y:Y(y+.073),r:r*3.4})},
  joinsDeck(x,y,z,px,pz){
    return decks.some(d=>d.y===Y(y+.073)&&(d.x!==X(x)||d.z!==Z(z))&&
      Math.hypot(X(px)-d.x,Z(pz)-d.z)<d.r+.3);
  },
  door(id,x,z,r,face=0){
    doors.push({id,x:X(x)+Math.sin(face)*(r*3.4+.84),z:Z(z)+Math.cos(face)*(r*3.4+.84),face});
  },
  solid(x,z,r){solids.push({x:X(x),z:Z(z),r:r*3.4})},
  bridge(rows,w){
    const edges=rows.map(row=>row.map(p=>({x:X(p.x),z:Z(p.z),y:Y(p.y)})));
    const points=edges.map(([a,b])=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2,y:a.y}));
    const xs=points.map(p=>p.x),zs=points.map(p=>p.z),r=w*1.7;
    bridges.push({edges,points,r,left:Math.min(...xs)-r,right:Math.max(...xs)+r,near:Math.min(...zs)-r,far:Math.max(...zs)+r});
  },
  opening(x,z,pad=2.35){return bridges.some(b=>b.points.some(p=>Math.hypot(p.x-X(x),p.z-Z(z))<b.r+pad))}
 };
 const model=buildEverbough(game);
 model.scale.set(3.4,2.35,3.4);model.position.set(X(0),0,Z(0));
 // Keep the wheel's pivot local, including its axle.
 const wheel=game.wheel;
 wheel.position.set(-37.68,3.23,17);
 for(const m of wheel.children)m.position.sub(wheel.position);
 const heights=Object.fromEntries(['heart','canopy','leaves','mill','market'].map((k,i)=>[k,decks[i].y]));
 heights.green=decks.find(d=>d.z===Z(28)).y;
 function floor(x,z){
   if(x>=X(15.54)&&x<=X(25.45)&&Math.abs(z-Z(41))<4.98)return Y(.73);
   // Use the same triangle split as the plank mesh. Project onto the
   // triangle in XZ, then interpolate the exact height under the feet.
   for(const b of bridges){
     if(x<b.left||x>b.right||z<b.near||z>b.far)continue;
     for(let i=1;i<b.edges.length;i++){
       const [a,c]=b.edges[i-1],[d,e]=b.edges[i];
       if(Math.abs(b.points[i].x-x)>b.r+1.2||Math.abs(b.points[i].z-z)>b.r+1.2)continue;
       const h=triangle(x,z,a,d,e)??triangle(x,z,a,e,c);
       if(h!=null)return h;
     }
   }
   for(const d of decks)if((x-d.x)**2+(z-d.z)**2<=(d.r-.23)**2)return d.y;
   return null;
 }
 function triangle(x,z,a,b,c){
   const u=b.x-a.x,v=b.z-a.z,w=c.x-a.x,t=c.z-a.z,det=u*t-v*w;
   if(Math.abs(det)<1e-8)return null;
   const f=((x-a.x)*t-(z-a.z)*w)/det,g=((z-a.z)*u-(x-a.x)*v)/det;
   return f>=-1e-6&&g>=-1e-6&&f+g<=1.000001?a.y+(b.y-a.y)*f+(c.y-a.y)*g:null;
 }
 // Sweep even sprint steps so a frame cannot cross a railing or building.
 function move(p,x,z,cols){
   if(floor(x,z)==null){p.set(6,floor(6,18),18);return}
   const n=Math.max(1,Math.ceil(Math.hypot(p.x-x,p.z-z)/.32));
   const dx=(p.x-x)/n,dz=(p.z-z)/n;
   function tryStep(u,v){
     let a=x+u,b=z+v;
     for(const c of cols){
       const ex=a-c.x,ez=b-c.z,d=Math.hypot(ex,ez),r=c.r+.31;
       if(d<r){a=c.x+(d?ex/d:1)*r;b=c.z+(d?ez/d:0)*r}
     }
     const h=floor(a,b);
     if(h===null||Math.abs(h-floor(x,z))>1.9)return false;
     x=a;z=b;return true;
   }
   for(let i=0;i<n;i++)if(!tryStep(dx,dz)&&(!dx||!tryStep(dx,0)))tryStep(0,dz);
   p.x=x;p.z=z;
 }
 let guard;
 return {model,heights,floor,move,doors,solids,bridges,decks,wheel,
   guardCamera(eye,p){guard ||= cameraGuard(model);guard(eye,p)}
 };
}

// Index the static instances once. A short camera ray then checks only the
// handful of nearby pieces, rather than every plank in the city.
function cameraGuard(root){
 const bins=new Map(),matrix=new Matrix4(),bounds=new Box3(),ray=new Raycaster();
 const proxy=new Mesh(),hits=[],target=new Vector3(),cell=x=>Math.floor(x/10);
 root.updateMatrixWorld(true);
 root.traverse(m=>{
   if(!m.isInstancedMesh||m.parent.name==='Mill wheel')return;
   const g=m.geometry;
   if(!g.boundingBox)g.computeBoundingBox();
   for(let i=0;i<m.count;i++){
     m.getMatrixAt(i,matrix);matrix.premultiply(m.matrixWorld);
     bounds.copy(g.boundingBox).applyMatrix4(matrix);
     if(bounds.max.y<0||bounds.max.y-bounds.min.y<.28)continue;
     const part={g,mat:m.material,transform:matrix.clone(),box:bounds.clone()};
     for(let x=cell(bounds.min.x);x<=cell(bounds.max.x);x++)
       for(let z=cell(bounds.min.z);z<=cell(bounds.max.z);z++){
         const k=x*1000+z;
         if(!bins.has(k))bins.set(k,[]);
         bins.get(k).push(part);
       }
   }
 });
 return (eye,p)=>{
   target.copy(p);target.y+=.68;
   ray.ray.origin.copy(target);ray.ray.direction.subVectors(eye,target).normalize();
   ray.near=.12;ray.far=eye.distanceTo(target);
   for(let x=cell(Math.min(p.x,eye.x));x<=cell(Math.max(p.x,eye.x));x++)
     for(let z=cell(Math.min(p.z,eye.z));z<=cell(Math.max(p.z,eye.z));z++)
       for(const part of bins.get(x*1000+z)||[]){
         if(!ray.ray.intersectsBox(part.box))continue;
         proxy.geometry=part.g;proxy.material=part.mat;proxy.matrixWorld.copy(part.transform);
         proxy.raycast(ray,hits);
       }
   if(hits.length){
     for(const h of hits)ray.far=Math.min(ray.far,h.distance);
     ray.ray.at(Math.max(.54,ray.far-.19),eye);
     hits.length=0;
   }
 };
}
