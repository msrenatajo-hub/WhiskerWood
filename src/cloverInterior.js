import * as T from 'three';

// Leave the middle open for the player's furniture and keep the six hook
// positions clear. The built-ins occupy the spaces between pairs of hooks.
export function furnishClover(room, radius, solid, bed, rug) {
  const walnut=0x512d21, oak=0x955635, gold=0xe3af57, linen=0xffe2b0, moss=0x52684a;
  const materials=new Map();
  function piece(g,shape,color,x,y,z){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.93,flatShading:true}));
    const m=new T.Mesh(shape,materials.get(color));
    m.position.set(x,y,z);g.add(m);return m;
  }
  const box=(g,c,x,y,z,w,h,d)=>piece(g,new T.BoxGeometry(w,h,d),c,x,y,z);
  const ball=(g,c,x,y,z,r)=>piece(g,new T.SphereGeometry(r,12,8),c,x,y,z);
  function light(g,x,y,z,power){
    const l=new T.PointLight(0xffb25c,power,8,1.5);
    l.position.set(x,y,z);g.add(l);
  }
  function nook(angle){
    const g=new T.Group();
    g.position.set(Math.sin(angle)*(radius-.38),0,Math.cos(angle)*(radius-.38));
    g.rotation.y=angle+Math.PI;
    if(Math.abs(Math.cos(angle))<.001)g.userData.bay=Math.sign(Math.sin(angle));
    room.add(g);return g;
  }
  for(let i=-18;i<=18;i++){
    const z=i*.5, span=2*Math.sqrt(radius**2-z**2);
    box(room,[0x985d3b,0x8a5033,0x905738,0x995d3c][(i+20)%4],0,-.046,z,span,.11,.49);
  }
  for(let i=0;i<16;i++){
    const g=nook(i*Math.PI/8);
    box(g,walnut,0,.17,-.18,3.66,.34,.18);
    box(g,oak,0,4.1,-.18,3.66,.28,.2);
    if(i%2===0)box(g,walnut,0,2.2,-.14,.25,4.4,.27);
  }
  rug.scale.setScalar(1.38);
  for(const r of [3.02,3.17,3.26]){
    piece(room,new T.RingGeometry(r,r+.045,64),gold,0,.028,0).rotation.x=-Math.PI/2;
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    box(room,linen,Math.sin(a)*2.76,.032,Math.cos(a)*2.76,.15,.008,.15).rotation.y=a+.785;
  }
  // Stone hearth, glowing logs and a mantel clock.
  const hearth=nook(Math.PI);
  box(hearth,0x776257,0,2,0,3.65,4,.53);
  box(hearth,0x2b1714,0,1.1,.32,2.6,1.9,.18);
  for(const side of [-1,1])for(let i=0;i<5;i++){
    box(hearth,[0x997e6a,0xb39b81,0x876f61][i%3],side*1.51,.24+i*.46,.47,.66,.43,.76);
  }
  box(hearth,oak,0,2.39,.52,4.12,.24,1.02);
  box(hearth,0x917866,0,.13,.89,3.96,.25,1.61);
  for(const s of [-1,1])box(hearth,walnut,0,.45,1.01,2.16,.28,.31).rotation.z=.16*s;
  for(let j=-3;j<=3;j++){
    const h=1.37-.2*Math.abs(j);
    const flame=piece(hearth,new T.ConeGeometry(.29,h,7),0xff8021,j*.28,.44+h/2,.86);
    flame.material.emissive.setHex(0xff550c);
    flame.rotation.z=j*.11;
    ball(hearth,0xffda62,j*.24,.66,1.08,.19).material.emissive.setHex(0xffb12b);
  }
  light(hearth,1.35,1.32,1.84,12);
  piece(hearth,new T.TorusGeometry(.48,.08,8,24),gold,0,3.18,.41);
  piece(hearth,new T.CircleGeometry(.47,24),linen,0,3.18,.4);
  box(hearth,walnut,0,3.35,.44,.045,.34,.04);
  box(hearth,walnut,.1,3.12,.44,.24,.05,.04).rotation.z=-.55;
  for(const x of [-1.38,0,1.38])solid.push({x,z:-radius+1.25,r:1.06});
  // Cushioned fireside chairs.
  for(const s of [-1,1]){
    const g=new T.Group();room.add(g);
    g.position.set(s*2.27,0,-5.48);g.rotation.y=-s*2.28;
    box(g,walnut,0,.34,0,1.54,.53,1.41);
    box(g,moss,0,1.03,-.63,1.64,1.68,.31).rotation.x=-.13;
    box(g,0x788755,0,.7,.04,1.42,.32,1.34);
    for(const d of [-1,1])box(g,moss,d*.77,.84,0,.28,.56,1.46);
    box(g,0xc87844,0,1.15,-.36,.83,.66,.27).rotation.z=.17*s;
    solid.push({x:g.position.x,z:g.position.z,r:1.18});
  }
  for(const side of [-1,1]){
    const g=nook(side*Math.PI/2);
    box(g,oak,0,1.1,.21,3.4,.16,.72);
    for(const d of [-1,1]){
      box(g,0x83afaa,d*.63,2.42,.03,1.15,2.31,.16);
      box(g,walnut,d*.63,2.42,.16,1.18,.09,.07);
      for(let i=0;i<3;i++)box(g,i%2?0x90442e:0xb25838,d*(1.13+i*.21),2.55,.36,.24,2.68,.18);
    }
    box(g,walnut,0,2.42,.17,.14,2.48,.11);
    box(g,oak,0,3.88,.28,3.6,.16,.23);
    light(g,0,2.5,1,6);
  }
  for(let i=0;i<5;i++)box(bed,linen,0,.634,-.49+i*.38,1.48,.012,.043);
  box(bed,walnut,0,.58,-1.28,1.74,1.15,.14);
  for(const s of [-1,1])ball(bed,gold,.79*s,1.18,-1.28,.083);
  const books=nook(Math.PI/4);
  for(let j=0;j<4;j++){
    box(books,oak,0,.34+.83*j,.18,2.84,.12,.63);
    for(let k=0;k<11;k++){
      const h=.48+.075*((j+k)%4);
      box(books,[moss,0x933f2c,0x3d5872,gold,0x663542][(k+j)%5],(k-5)*.226,.4+.83*j+h/2,.22,.208,h,.45);
    }
  }
  for(const d of [-1,1])box(books,walnut,d*1.42,1.87,.18,.14,3.74,.67);
  box(books,oak,0,3.67,.18,3,.17,.74);
  for(const x of [-.86,.86]){
    const p=books.localToWorld(new T.Vector3(x,0,.41));
    solid.push({x:p.x,z:p.z,r:.89});
  }
  const entry=nook(0);
  for(const s of [-1,1])box(entry,oak,s*.91,1.42,.06,.2,2.84,.29);
  box(entry,oak,0,2.78,.06,2.17,.21,.29);
  box(entry,0x29554c,0,1.34,.02,1.65,2.68,.13);
  ball(entry,gold,.53,1.24,.17,.085);
  light(entry,0,3,1.6,7);
}
