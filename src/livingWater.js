import * as T from 'three';

// Stitch closed cross sections and seal the ends. The bank pairs come from
// the same path used by terrain carving and bridge placement.
function swept(rows,n,section){
  const pos=[],side=[],uv=[],faces=[];
  for(let i=0;i<rows;i++){
    const ring=section(i);
    for(let j=0;j<n;j++){
      const [x,y,z,s,u,v]=ring[j];
      pos.push(x,y,z);side.push(s);uv.push(u,v);
      if(i){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
        faces.push(a,b,a+n,b,b+n,a+n);
      }
    }
  }
  const end=(rows-1)*n;
  for(let j=1;j<n-1;j++)faces.push(0,j+1,j,end,end+j,end+j+1);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('aSide',new T.Float32BufferAttribute(side,1));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();
  return g;
}
export function riverVolume(banks,depth=2.6){
  const rows=banks.length/6;
  return swept(rows,15,i=>{
    const ring=[],k=i*6;
    for(let j=0;j<15;j++){
      const u=j<13?j/12:j===13?1:0;
      const at=d=>T.MathUtils.lerp(banks[k+d],banks[k+3+d],u);
      const y=at(1)-(j>12?depth:.095*(2*u-1)**4);
      ring.push([at(0),y,at(2),2*u-1,u,i/(rows-1)]);
    }
    return ring;
  });
}

export function poolVolume(radius,depth){
  // Concentric surface rings give swells and impact ripples real vertices.
  const g=new T.CylinderGeometry(radius,radius*.93,depth,radius>10?96:32,1,true).translate(0,-depth/2,0);
  const lid=new T.CircleGeometry(radius, radius>10?96:32);
  const floor=lid.clone().scale(.93,.93,1).rotateX(Math.PI/2).translate(0,-depth,0);
  const surface=new T.RingGeometry(0,radius,radius>10?96:32,radius>10?40:8).rotateX(-Math.PI/2);
  const positions=[],indices=[],sides=[];
  for(const part of [surface,g,floor]){
    const offset=positions.length/3,p=part.attributes.position;
    for(let i=0;i<p.count;i++){
      positions.push(p.getX(i),p.getY(i),p.getZ(i));
      sides.push(Math.min(1,Math.hypot(p.getX(i),p.getZ(i))/radius));
    }
    for(const i of part.index.array)indices.push(offset+i);
  }
  const result=new T.BufferGeometry();
  result.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  result.setAttribute('aSide',new T.Float32BufferAttribute(sides,1));
  result.setIndex(indices);result.computeVertexNormals();
  return result;
}

// Unequal streams overlap, crest over a rock lip, narrow as they accelerate
// and splay at impact. The YZ normal rotates with the arc of the water.
export function cascade(group,material,time,top,bottom,width){
  const [x,y,z]=top,[bx,by,bz]=bottom;
  const depth=width*.075;
  const path=new T.CatmullRomCurve3([
    new T.Vector3(x,y,z+width*.48),new T.Vector3(x,y,z),
    new T.Vector3(x,y-.74,z-width*.15),new T.Vector3(x,y-(y-by)*.24,z-width*.25),
    new T.Vector3(bx,by+.6,bz),new T.Vector3(bx,by-depth*1.6,bz-.54)
  ]);
  const jets=[[-.42,.097],[-.25,.123],[-.047,.14],[.122,.088],[.257,.078],[.405,.047],[.49,.021]];
  jets.forEach(([offset,span],k)=>{
    const geometry=swept(48,14,i=>{
      const t=i/47,p=path.getPointAt(t),v=path.getTangentAt(t);
      const ring=[],r=width*span*(1-.25*Math.sin(t*Math.PI)+.27*t**6);
      for(let j=0;j<14;j++){
        const a=j*Math.PI/7,q=Math.sin(a),d=Math.cos(a)*depth*(.43+span*3.7);
        const u=offset*(.8+.39*t)+.016*Math.sin(t*7+k*3);
        ring.push([p.x+u*width+r*q,p.y-v.z*d,p.z+v.y*d+.28*Math.cos(k*5),0,.5+u+span*q,1-t]);
      }
      return ring;
    });
    const water=new T.Mesh(geometry,material);water.renderOrder=2;group.add(water);
  });
  const foam=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({
    color:0xc9f6ff,flatShading:true,transparent:true,opacity:.78,depthWrite:false
  }),110);
  foam.position.set(bx,by,bz);foam.renderOrder=3;
  foam.boundingSphere=new T.Sphere(new T.Vector3(),width+4);
  const obj=new T.Object3D();
  foam.onBeforeRender=()=>{
    for(let i=0;i<foam.count;i++){
      const t=(time.value*(.64+.38*Math.sin(i)**2)+i*.618)%1;
      const spray=i%3===0,r=width*(spray?.014:.089)*(.52+.42*Math.sin(i*33)**2)*(1-t*t);
      obj.position.set(width*(.49*Math.sin(i*12.9)+.12*t*Math.cos(i)),spray?width*.24*4*t*(1-t):r*.67+.12,-width*t*(.12+.24*Math.sin(i*3)**2));
      obj.scale.set(r*1.55,r*(spray?1:.64),r);
      obj.updateMatrix();foam.setMatrixAt(i,obj.matrix);
    }
    foam.instanceMatrix.needsUpdate=true;
  };
  group.add(foam);
}
