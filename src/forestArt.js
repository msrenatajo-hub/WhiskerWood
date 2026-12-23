import * as T from 'three';

const tau=Math.PI*2;
// Beyond the walking boundary, carve distinct ridgelines and buttresses.
export function ridgeHeight(x,z,h,noise){
  const r=Math.hypot(x,z);
  if(r<1060)return h;
  const a=Math.atan2(x,z);
  const crest=1385+60*Math.sin(7*a)+39*Math.sin(13*a);
  const tooth=1-Math.abs(Math.sin(10*a+.6*Math.sin(5*a)+.0018*(r-crest)));
  const spire=1-Math.abs(Math.sin(19*a+1.6*Math.cos(a*8)));
  const peak=125+tooth**2*(214+98*Math.cos(7*a))+spire*69;
  // Saddle behind the gorge leaves a window of sky between two summits.
  const notch=Math.abs(Math.atan2(Math.sin(a+3.08),Math.cos(a+3.08)));
  const pass=1-T.MathUtils.smoothstep(notch,.02,.67);
  const rib=1-Math.abs(noise(x/61,z/61)*2-1);
  const face=peak*(1-.55*pass)*Math.max(.14,1-Math.abs(crest-r)/397)+rib**3*37;
  return T.MathUtils.lerp(h,face,T.MathUtils.smoothstep(r,1060,1230));
}

// Build faceted foliage in one vertex-coloured buffer per species.
function sculpture(){
  const vertices=[],colors=[],color=new T.Color();
  function tri(a,b,c,hex,k=1){
    vertices.push(...a,...b,...c);
    color.setHex(hex).multiplyScalar(k);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  }
  function oval(x,y,z,w,h,d,c,segments=5){
    const top=[x,y+h,z],bottom=[x,y-h,z];
    const at=i=>[x+w*Math.sin(i*tau/segments),y,z+d*Math.cos(i*tau/segments)];
    for(let i=0;i<segments;i++){
      tri(top,at(i),at(i+1),c);
      tri(bottom,at(i+1),at(i),c,.69);
    }
  }
  function geo(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();return g;
  }
  return {tri,oval,geo};
}

export function silverFir(variant){
  const {tri,geo}=sculpture();
  const at=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
  for(let i=0;i<9;i++){
    const a=i*tau/9,b=(i+1)*tau/9;
    const c=i%2?0x614331:0x744d33;
    tri(at(a,2.94,-1),at(b,2.94,-1),at(b,.66,36),c);
    tri(at(a,2.94,-1),at(b,.66,36),at(a,.66,36),c);
  }
  for(let i=0;i<10;i++){
    const t=i/10,y=9+i*3.54,r=(variant?9.2:10.6)*(1-t*.86);
    const c=(variant?[0x21504a,0x346247,0x537840,0x87a447]:[0x193f42,0x265749,0x426b4c,0x6f934c])[Math.floor(t*4)];
    for(let j=0;j<10;j++){
      const a=i*2.4+j*tau/10+.051*Math.cos(i*8+j*3);
      const tip=at(a,r*(.97+.21*Math.sin(j*23+i)),y+1.17*Math.cos(j*9+i));
      const base=at(a,.25,Math.min(45,y+6.7));
      const l=at(a-.32,r*.69,y+.8),u=at(a+.32,r*.69,y+.8);
      const mid=at(a,r*.66,y+2.24);
      tri(base,l,mid,c,.88);tri(base,mid,u,c,1.1);
      tri(mid,l,tip,c,1.15);tri(mid,tip,u,c,1.33);
      tri(l,u,tip,c,.57);
    }
  }
  return geo();
}

// A small, layered rosette in each patch. Keep all three species below eye level.
export function wayside(kind){
  const {tri,oval,geo}=sculpture();
  if(kind==='moss'){
    for(let i=0;i<4;i++){
      const x=.31*Math.cos(4*i),z=.25*Math.sin(4*i),r=.36-i*.048;
      oval(x,.01,z,r,r*.74,r*.87,i%2?0x736d60:0x878479,7);
      oval(x,r*.59,z,r*.62,r*.19,r*.56,i%2?0x708639:0x819340,7);
    }
    return geo();
  }
  if(kind==='fern'){
    for(let j=0;j<6;j++){
      const a=j*2.4,len=.58+.17*Math.sin(j*9);
      const p=(t,side)=>[Math.sin(a)*t*len+Math.cos(a)*side,Math.sin(t*2)*len*.72-.04,Math.cos(a)*t*len-Math.sin(a)*side];
      for(let k=0;k<7;k++){
        const t=k/7,w=.135*Math.sin((t+.08)*Math.PI);
        tri(p(t,-.012),p(t,.012),p(t+.21,0),0x98b540);
        for(const side of [-1,1]){
          const tip=p(t+.21,w*side);
          tri(p(t,0),tip,p(t+.15,0),k<2?0x377448:k<5?0x52943f:0x9dbb41);
        }
      }
    }
    return geo();
  }
  for(let j=0;j<11;j++){
    const a=j*2.4,r=.21+.15*Math.sin(j*5)**2,h=.22+.21*Math.cos(j*3.7)**2;
    const p=(d,y,b=0)=>[Math.sin(a+b)*d,y,Math.cos(a+b)*d];
    const left=p(r*.68,h*.72,-.34),right=p(r*.68,h*.72,.34),tip=p(r,h);
    const mid=p(r*.49,h*.81),base=[0,-.05,0];
    const c=[0x639135,0x85a832,0x416f34][j%3];
    tri(base,left,mid,c,.65);tri(base,mid,right,c,.8);
    tri(mid,left,tip,c);tri(mid,tip,right,c,1.23);
  }
  if(kind==='bell'){
    oval(0,.47,0,.025,.58,.025,0x6e9638);
    for(let i=0;i<16;i++){
      const r=.094-.003*i;
      oval(Math.sin(i*2.4)*r,.45+i*.041,Math.cos(i*2.4)*r,r,.088,r,i<6?0x7952bb:i<12?0xaa70dc:0xd4a6ef);
    }
  }else if(kind==='sun'){
    oval(0,.285,0,.027,.37,.027,0x557724);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      const p=(r,y,b)=>[Math.sin(a+b)*r,y,Math.cos(a+b)*r];
      const start=[0,.61,0],tip=p(.23,.64+.05*Math.sin(i*4),0);
      const l=p(.155,.63,-.31),r=p(.155,.63,.31);
      tri(start,r,tip,0xfff4cf);tri(start,tip,l,0xfffdf3);
    }
    oval(0,.645,0,.09,.064,.09,0xffad1a,9);
  }else if(kind==='cap'){
    oval(0,.21,0,.133,.32,.133,0xffdeb1,8);
    for(let j=0;j<12;j++){
      const a=j*tau/12,b=(j+1)*tau/12;
      const p=(u,r,y)=>[Math.sin(u)*r,y,Math.cos(u)*r];
      const l=p(a,.34,.38),r=p(b,.34,.38),m=p(a,.205,.56),n=p(b,.205,.56);
      tri([0,.62,0],m,n,0xf76524);tri(l,r,n,0xc53516);tri(l,n,m,0xe64a1d);
      tri([0,.32,0],r,l,0xffdaa2);
      if(j%2===0)oval(...p(a,.222,.548),.046,.035,.046,0xffefd1);
    }
    oval(.05,.611,.02,.057,.029,.057,0xffedcc);
  }
  return geo();
}

// Soft painted shade under trees, usable without a second shadow render.
export function canopyMap(size){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,2048,2048);
  ctx.translate(1024,1024);ctx.scale(2048/size,2048/size);
  function shade(x,z,r){
    const g=ctx.createRadialGradient(x,z,0,x,z,r);
    g.addColorStop(0,'rgba(12,32,70,.79)');g.addColorStop(.47,'rgba(32,54,98,.43)');g.addColorStop(1,'rgba(32,54,98,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,z-r,2*r,2*r);
  }
  return {shade,texture:new T.CanvasTexture(canvas)};
}

// Only on sheltered ground at a woodland edge, or near decaying timber.
export function woodlandHabitat(){
  const bins=new Map();
  const key=(i,j)=>i*4096+j;
  function add(x,z,trunk,reach){
    for(let i=Math.floor((x-reach)/16);i<=Math.floor((x+reach)/16);i++)
      for(let j=Math.floor((z-reach)/16);j<=Math.floor((z+reach)/16);j++){
        const k=key(i,j);
        if(!bins.has(k))bins.set(k,[]);
        bins.get(k).push({x,z,min:trunk**2,max:reach**2});
      }
  }
  function sheltered(x,z){
    const list=bins.get(key(Math.floor(x/16),Math.floor(z/16)));
    if(!list)return false;
    let near=false;
    for(const p of list){
      const d=(x-p.x)**2+(z-p.z)**2;
      if(d<p.min)return false;
      if(d<p.max)near=true;
    }
    return near;
  }
  return {add,sheltered};
}

// A second range behind the pass. Radial ribs converge on asymmetric
// summits. Snow accumulates in gullies, leaving dark rock on steep faces.
export function distantPeaks(parent,hash){
  const {tri,geo}=sculpture();
  for(const [x,z,h,r] of [[-650,-1530,271,310],[-444,-1550,187,213],[-253,-1570,315,258],[-126,-1570,228,182],[95,-1610,263,323],[240,-1540,191,191],[483,-1440,276,212]]){
    const point=(i,j)=>{
      const f=j/22,a=(i%56)*Math.PI/28;
      const rib=.74+.36*hash(i%56,x)+.085*Math.cos(a*9+f*3);
      const width=r*f**1.22*(rib+.12*hash(i%56,j));
      return [x+width*Math.sin(a)+r*f*.17,h*(1-f+.075*f*(hash(i%56,j)-.5)),z+width*Math.cos(a)];
    };
    function face(a,b,c){
      const n=new T.Vector3().crossVectors(new T.Vector3(...b).sub(new T.Vector3(...a)),new T.Vector3(...c).sub(new T.Vector3(...a))).normalize();
      const snow=(a[1]+b[1]+c[1])/3>h*(.91-.46*n.y+.06*Math.sin(a[0]*.1));
      tri(a,b,c,snow?0xeaf4ff:a[1]<h*.37?0x506885:0x788ba8,.8+.29*n.x+.19*n.y);
    }
    for(let j=0;j<22;j++)for(let i=0;i<56;i++){
      const a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j);
      face(a,b,c);if(j)face(a,c,d);
    }
  }
  const mountains=new T.Mesh(geo(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mountains.name='High peaks beyond the north pass';parent.add(mountains);
}
