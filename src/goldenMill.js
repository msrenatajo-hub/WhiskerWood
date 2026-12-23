import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function goldenMill(){
  const mill=new T.Group(), sails=new T.Group();
  const timber=0x643821, oak=0xa25b2c, straw=0xf0cd86, moss=0x496453, gold=0xf5ac32;
  const wood=new T.MeshStandardMaterial({vertexColors:true,flatShading:true});
  function batch(parent){
    const parts=[];
    function add(geo,color,x,y,z,angle=0,tilt=0){
      geo.rotateZ(tilt).rotateY(angle).translate(x,y,z);
      const c=new T.Color(color), colors=[];
      for(let i=0;i<geo.attributes.position.count;i++) colors.push(c.r,c.g,c.b);
      geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      parts.push(geo);
    }
    function box(c,x,y,z,w,h,d,a,t){add(new T.BoxGeometry(w,h,d),c,x,y,z,a,t)}
    function band(c,y,r,b,h){add(new T.CylinderGeometry(r,b,h,16),c,0,y,0)}
    function finish(){
      const mesh=new T.Mesh(mergeGeometries(parts),wood);
      mesh.castShadow=mesh.receiveShadow=true;
      parent.add(mesh);
    }
    return {add,box,band,finish};
  }
  const {box,band,add,finish}=batch(mill);
  band(straw,6.3,2.37,3.26,13.4);
  for(let layer=0;layer<4;layer++)for(let i=0;i<20;i++){
    const a=(i+layer*.5)*Math.PI/10;
    box([0xa48262,0xbe9e78,0xd0ad81][(i+layer)%3],3.14*Math.sin(a),layer*.51+.09,3.14*Math.cos(a),1,.49,.42,a);
  }
  for(const [y,r] of [[1.93,3.27],[6.1,3.04],[9,2.85],[12.8,2.68]]) band(timber,y,r,r+.03,.25);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const post=(c,y,r,w,h,d,t=0)=>box(c,r*Math.sin(a),y,r*Math.cos(a),w,h,d,a,t);
    post(timber,7.4,2.79,.17,10.9,.24);
    if(i%3===0){
      post(timber,4.12,3.033,1.22,1.88,.22);
      post(0xffb844,4.12,3.16,.94,1.58,.09);
      post(timber,4.12,3.23,.092,1.63,.08);
      post(timber,4.12,3.23,1.05,.096,.08);
      post(moss,3.16,3.22,1.52,.24,.45);
    }
    post(oak,7.56,2.85,.14,3.12,.17,i%2?.43:-.43);
    post(timber,9.48,3.38,.117,1.09,.117);
    post(timber,8.56,3.03,.13,1.22,.16);
    post(moss,11.04,2.59,1.1,1.84,.16);
    post(oak,11.04,2.7,.116,2.05,.12,.47);
  }
  band(oak,8.97,3.58,3.53,.21);
  add(new T.TorusGeometry(3.38,.084,6,36).rotateX(Math.PI/2),timber,0,10,0);
  for(let i=0;i<5;i++){
    const r=3.52-i*.62;
    band(i%2?0xf1bf50:0xd99532,13.34+i*.78,r-.8,r,.99);
    for(let j=0;j<36;j++){
      const a=j*Math.PI/18;
      add(new T.CylinderGeometry(.09,.16,.99+.19*Math.cos(13*a),5).rotateX(-.68),
        [0xe7a535,0xffcf6b,0xd5902e][j%3],(r-.32)*Math.sin(a),13.28+i*.78,(r-.32)*Math.cos(a),a);
    }
    band(0x945d28,12.88+i*.78,r,r,.11);
  }
  band(gold,17.25,.04,.47,1.18);
  box(timber,0,1.28,3.33,1.88,2.59,.27);
  for(let i=-3;i<=3;i++)box(i%2?moss:0x58735c,i*.23,1.21,3.49,.218,2.41,.13);
  for(const y of [.46,1.98])box(timber,0,y,3.57,1.69,.13,.12);
  add(new T.SphereGeometry(.105,8,6),gold,.54,1.23,3.66);
  add(new T.CylinderGeometry(.32,.32,1.61,12).rotateX(Math.PI/2),timber,0,12,3.12);
  finish();
  const rotor=batch(sails);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    function plank(c,x,y,z,w,h,d){
      rotor.box(c,x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z,w,h,d,0,a);
    }
    plank(timber,0,4.15,0,.24,8.3,.24);
    plank(0xffedc1,.79,5.05,0,1.42,6.22,.07);
    plank(oak,1.53,5.05,.02,.101,6.4,.101);
    for(let j=0;j<9;j++)plank(oak,.79,1.94+j*.78,.078,1.7,.074,.092);
    for(const y of [2.31,7.77])plank(0xe09520,.8,y,.055,1.34,.57,.03);
  }
  rotor.add(new T.SphereGeometry(.59,12,8),timber,0,0,0);
  rotor.add(new T.SphereGeometry(.34,12,8),gold,0,0,.38);
  rotor.finish();
  sails.position.set(0,12,3.92);
  mill.add(sails);
  return {mill,sails};
}
