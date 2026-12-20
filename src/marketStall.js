import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {fitClothes} from './fitting.js';
import sheet from './mosswhisker.json';

// Nacre's lagoon bazaar. Local +Z faces the customer.
export function buildNacreStall(){
  const root=new T.Group();
  const ink=0x342039,wood=0x783925,cedar=0xae5f32,gold=0xe9a540,
    jade=0x127779,deep=0x134650,cream=0xffdf9b,red=0xb72e43,rose=0xe46147;
  function mesh(geo,c,x,y,z,parent=root){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}));
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(c,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
  const cyl=(c,x,y,z,r,h,b=r,n=16)=>mesh(new T.CylinderGeometry(r,b,h,n),c,x,y,z);
  const bead=(c,x,y,z,w,h=w,d=w)=>mesh(new T.SphereGeometry(1,10,7).scale(w,h,d),c,x,y,z);
  const ring=(c,x,y,z,r,t)=>mesh(new T.TorusGeometry(r,t,6,24),c,x,y,z).rotateX(Math.PI/2);
  const line=(c,points,r)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,r,6),c,0,0,0);
  function jewel(c,x,y,z,size){
    mesh(new T.OctahedronGeometry(size),c,x,y,z).scale.y=1.4;
  }
  // Curved cloth panels share their boundary vertices.
  function cloth(c,nu,nv,point){
    const v=[],idx=[];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      v.push(...point(i/nu,j/nv));
      const k=j*(nu+1)+i;
      if(i&&j)idx.push(k-nu-2,k-nu-1,k,k-nu-2,k,k-1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setIndex(idx);g.computeVertexNormals();mesh(g,c,0,0,0);
  }
  // Carved counter and woven runner
  box(wood,0,.47,0,3.96,.94,1.38);
  for(let j=-8;j<=8;j++)box(j%2?cedar:0x984629,j*.23,.47,.696,.217,.86,.04);
  for(const y of [.1,.85])box(wood,0,y,0,4.1,.12,1.51);
  box(cedar,0,.98,0,4.2,.12,1.58);
  box(gold,0,.937,.798,4.15,.028,.02);
  box(deep,0,1.048,0,2.02,.025,1.62);
  box(jade,0,.62,.815,2.02,.88,.035);
  for(const y of [.23,.30,.93,1])box(cream,0,y,.838,2,.022,.012);
  for(let i=-3;i<=3;i++){
    const x=i*.277;
    for(const [r,c,z] of [[.19,cream,.842],[.15,red,.85],[.085,gold,.86]])
      box(c,x,.62,z,r,r,.01).rotateZ(Math.PI/4);
    for(let j=-1;j<=1;j++)cyl(cream,x+j*.085,.134,.816,.012,.115);
  }
  for(const s of [-1,1]){
    for(const z of [-.96,.84]){
      const x=1.99*s,h=z<0?3.72:3.23;
      cyl(wood,x,h/2,z,.066,h,.092,10);
      for(const y of [.2,.93,1.07,h-.18,h-.09,h])cyl(gold,x,y,z,.094,.052);
      jewel(gold,x,h+.115,z,.088);
    }
    box(cedar,1.99*s,3.39,-.06,.09,.11,2.06).rotateX(.24);
    // Brass lanterns
    const x=1.76*s;
    cyl(ink,x,2.83,1.02,.012,.55);
    cyl(0xffbc48,x,2.43,1.02,.118,.25,.106,8);
    for(const y of [2.29,2.56])cyl(wood,x,y,1.02,.14,.044);
    cyl(gold,x,2.64,1.02,.025,.13,.15,8);
    for(let i=0;i<6;i++)cyl(wood,x+.115*Math.sin(i*Math.PI/3),2.43,1.02+.115*Math.cos(i*Math.PI/3),.009,.27);
    jewel(gold,x,2.19,1.02,.048);
  }
  for(const [z,y] of [[-.96,3.38],[.84,2.95]])box(wood,0,y,z,4.49,.09,.09);
  const roof=(x,v)=>[x,3.86-.61*v-.23*Math.sin(v*Math.PI)-.115*(1-(x/2.34)**2)+.022*Math.cos(24*x),-1.31+2.6*v];
  for(let i=0;i<13;i++){
    const color=[jade,cream,red,rose,red,cream][i%6],X=u=>-2.34+.36*(i+u);
    cloth(color,8,16,(u,v)=>roof(X(u),v));
    const edge=(u,v)=>{
      const [x,y,z]=roof(X(u),1);
      return [x,y-v*(.13+.135*Math.sin(u*Math.PI)),z+.028*v];
    };
    cloth(color,12,2,edge);
    line(gold,Array.from({length:13},(_,j)=>edge(j/12,1)),.015);
    const [x,y,z]=edge(.5,1);
    jewel(gold,x,y-.046,z,.034);
    cyl(i%2?red:jade,x,y-.124,z,.012,.1,.035);
  }
  for(const v of [.06,.91,.935])cloth(gold,104,1,(u,t)=>{
    const p=roof(-2.34+4.68*u,v+.012*t);p[1]+=.018;return p;
  });
  // Back rail and neat piles of folded silks
  box(wood,0,1.26,-.64,1.38,.09,.53);
  for(const s of [-1,1]){
    box(wood,s*.59,.68,-.78,.09,1.24,.12);
    for(let i=0;i<4;i++){
      const x=s*(.32+.018*i);
      box([red,gold,deep,rose][i],x,1.36+i*.09,-.62,.56,.087,.39);
      box(cream,x+.13,1.36+i*.09,-.42,.028,.077,.016);
    }
  }
  // Use Thistle's actual sweater geometry and the same accessory fittings as the game.
  function dummy(x,y,z,size,turn){
    const m=new T.Group();m.position.set(x,y,z);m.scale.setScalar(size);m.rotation.y=turn;
    const head=new T.Group(),hood=new T.Group();hood.name='hood';head.add(hood);
    m.userData.head=head;m.add(head);root.add(m);return m;
  }
  for(const s of [-1,1]){
    const x=1.22*s;
    cyl(wood,x,1.36,-.38,.28,.12,.32);
    cyl(gold,x,1.77,-.38,.045,.84);
    bead(wood,x,2.18,-.38,.13,.135,.13);
    const m=dummy(x,.28,-.38,3.15,-s*.19);
    function garment(name){
      const group=new T.Group();group.name=name;m.add(group);
      for(const [key,[a,index]] of Object.entries(sheet.parts[name])){
        if(['pants','palm'].includes(key))continue;
        const g=new T.BufferGeometry();
        const pos=a.map((n,i)=>(i%3===1?774-n:n)*.9/668);
        g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();
        mesh(g,parseInt(sheet.palette[key],16),0,0,0,group).name=key;
      }
      return group;
    }
    garment('body');
    for(const [side,d] of [['L',-1],['R',1]]){
      m.userData['arm'+side]=garment('arm'+d);
      m.userData['leg'+side]={userData:{elbow:garment('elbow'+d)}};
    }
    fitClothes(m,s<0?{body:'snowsweater'}:{back:'royalcape'});
    const hat=dummy(x,1.92,-.38,1.95,-s*.19);
    fitClothes(hat,{head:s<0?'sunbonnet':'reedhat'});
  }
  // Velvet necklace forms
  for(const s of [-1,1]){
    const x=s*.315;
    cyl(gold,x,1.09,.37,.205,.055);
    cyl(ink,x,1.29,.37,.196,.37,.16);
    bead(ink,x,1.46,.37,.204,.08,.201);
    fitClothes(dummy(x,.34,.37,2.15,0),{neck:s<0?'glassnecklace':'acornpendant'});
  }
  // A brass rail above the silks holds the rest of the jewelry.
  for(const s of [-1,1]){
    cyl(wood,.61*s,1.94,-.74,.024,1.34);
    jewel(gold,.61*s,2.63,-.74,.045);
    bead(ink,.29*s,2.2,-.67,.214,.303,.2);
    fitClothes(dummy(.29*s,.96,-.67,2.8,0),{neck:s<0?'pearlpendant':'shellnecklace'});
    cyl(gold,.29*s,2.5,-.67,.018,.16);
  }
  box(gold,0,2.56,-.7,1.36,.045,.09);
  line(gold,[[0,2.57,-.65],[0,2.44,-.59],[0,2.37,-.56]],.012);
  jewel(0x25c4ad,0,2.31,-.56,.065);
  ring(gold,0,2.09,-.55,.103,.014).rotateX(-Math.PI/2);
  cyl(gold,0,1.89,-.55,.015,.39);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    bead(i%2?cream:rose,.103*Math.cos(a),2.09+.103*Math.sin(a),-.55,.024);
  }
  // Glazed bowls, fruit and spice mounds
  for(const s of [-1,1])for(let i=0;i<2;i++){
    const x=s*(.95+i*.54),z=.41;
    cyl(wood,x,1.08,z,.14,.075);
    cyl(i?jade:rose,x,1.18,z,.245,.16,.132);
    ring(gold,x,1.26,z,.237,.018);
    if(s>0){
      cyl(i?0xd44922:0xf2ad28,x,1.34,z,.025,.165,.219,24);
    }else{
      for(let j=0;j<10;j++){
        const a=j*2.4,r=j<7?.155:.064;
        bead(i?0xa51b38:0xf19d26,x+Math.sin(a)*r,j<7?1.29:1.39,z+Math.cos(a)*r,.076);
      }
    }
  }
  // Batch the static display into one vertex-colored mesh.
  root.updateMatrixWorld(true);
  const parts=[];
  root.traverse(m=>{
    if(!m.isMesh)return;
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);g.deleteAttribute('uv');
    const colors=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
  });
  const stall=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8}));
  stall.name='Nacre’s Lagoon Bazaar';stall.castShadow=stall.receiveShadow=true;
  return stall;
}
