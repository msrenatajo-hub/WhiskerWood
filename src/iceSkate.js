import * as T from 'three';

// The runner rests at y=0. The boot faces +Z.
export function iceSkate(color=0x8ac8f0,ribbon=false){
  const g=new T.Group(), trim=0x244576, snow=0xfff8ed, steel=0xc8e2fc;
  function part(geo,c,x,y,z){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.43,metalness:c===steel?.38:0}));
    m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;
  }
  const oval=(c,y,z,w,h,d)=>part(new T.SphereGeometry(1,20,12).scale(w,h,d),c,0,y,z);
  const band=(c,y,r,h,b)=>part(new T.CylinderGeometry(r,b,h,20),c,0,y,0);
  band(color,.124,.051,.126,.043);
  band(trim,.171,.052,.014,.052);
  band(snow,.186,.055,.017,.054);
  oval(trim,.051,.04,.052,.019,.103);
  oval(color,.077,.038,.05,.04,.098);
  oval(snow,.073,.103,.044,.029,.036);
  for(let i=0;i<4;i++)for(const d of [-1,1]){
    part(new T.BoxGeometry(.059,.005,.006),snow,0,.105+i*.016,.048).rotation.z=d*.34;
  }
  for(const d of [-1,1]){
    part(new T.OctahedronGeometry(.016),snow,d*.049,.14,0).scale.set(.4,1.34,1);
    if(ribbon)part(new T.SphereGeometry(.019,10,8),0xff5796,d*.017,.165,.058).scale.set(1,.64,.43);
  }
  for(const z of [-.026,.088])part(new T.BoxGeometry(.016,.032,.023),steel,0,.025,z);
  const blade=new T.Shape();
  blade.moveTo(-.076,0);blade.lineTo(.109,0);
  blade.quadraticCurveTo(.155,0,.157,.042);blade.lineTo(.145,.042);
  blade.quadraticCurveTo(.137,.014,.105,.014);blade.lineTo(-.076,.014);blade.closePath();
  part(new T.ExtrudeGeometry(blade,{depth:.009,bevelEnabled:false}),steel,.0045,0,0).rotation.y=-Math.PI/2;
  return g;
}
