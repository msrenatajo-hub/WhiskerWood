import * as T from 'three';
// The same small set of shapes serves the entire shoreline, including the
// individual reeds and timbers. Group by geometry, not by cottage or color.
export function workshop(parent,name='Reedmere',additional={}){
  const sail=new T.BufferGeometry();
  const canvas=[];
  const point=(u,v)=>[.13*Math.sin(u*Math.PI)*(1-v),v,u*(1-v)];
  for(let j=0;j<6;j++){
    const a=j/6,b=(j+1)/6;
    canvas.push(...point(a,0),...point(a,1),...point(b,0),...point(b,0),...point(a,1),...point(a,0));
  }
  sail.setAttribute("position",new T.Float32BufferAttribute(canvas,3));sail.computeVertexNormals();
  const shapes={...additional,sail,window:new T.BoxGeometry(),
    box:new T.BoxGeometry(),round:new T.CylinderGeometry(1,1,1,12),
    skirt:new T.CylinderGeometry(.62,1,1,12),tip:new T.ConeGeometry(1,1,12),
    rock:new T.IcosahedronGeometry(1),leaf:new T.OctahedronGeometry(1),
    rim:new T.TorusGeometry(1,.115,5,16),pane:new T.CylinderGeometry(1,1,1,12),
    lantern:new T.IcosahedronGeometry(1),pole:new T.CylinderGeometry(1,1,1,5)
  };
  const batches=new Map(),tmp=new T.Object3D(),up=new T.Vector3(0,1,0);
  let base=new T.Matrix4();
  function frame(x=0,y=0,z=0,angle=0,scale=1){
    base.makeRotationY(angle).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z);
  }
  function put(key,c,x,y,z,w,h,d,ry=0,rx=0,rz=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
    if(ry.isQuaternion)tmp.quaternion.copy(ry);
    else tmp.rotation.set(rx,ry,rz,'YXZ');
    tmp.updateMatrix();
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push([tmp.matrix.clone().premultiply(base),new T.Color(c)]);
  }
  const box=(...a)=>put('box',...a);
  const disc=(c,x,y,z,r,h,key='round')=>put(key,c,x,y,z,r,h,r);
  function beam(c,a,b,r){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a)),len=v.length();
    put('pole',c,...a.map((p,i)=>(p+b[i])/2),r,len,r,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function finish(){
    const mat=new T.MeshStandardMaterial({flatShading:true,roughness:.91}),lit=new T.MeshBasicMaterial();
    for(const [key,list] of batches){
      const m=new T.InstancedMesh(shapes[key],['pane','lantern','window'].includes(key)?lit:mat,list.length);
      list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)});
      m.name=name+' '+key;m.receiveShadow=true;parent.add(m);
    }
  }
  return {frame,put,box,beam,disc,finish};
}
