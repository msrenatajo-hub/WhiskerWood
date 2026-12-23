import * as T from 'three';

// The shop, home decorations, garden and harvest menu share this catalog.
export const varieties=[
  // kind, crop, icon, planting stock, cost, seconds, yield, palette, form
  ['sunflower','Sunflower','🌻','Seeds',9,55,2,0xffbf18,'flower'],
  ['tulip','Tulip','🌷','Bulbs',7,35,2,0xff6396,'flower'],
  ['lavender','Lavender Flower','🪻','Seeds',6,30,3,0xb287ef,'flower'],
  ['rose','Rose','🌹','Cutting',12,65,2,0xd82551,'flower'],
  ['strawberry','Strawberry','🍓','Starts',8,40,3,0xef3042,'fruit'],
  ['apple','Apple','🍎','Sapling',14,70,3,0xe53624,'tree'],
  ['pear','Pear','🍐','Sapling',12,65,3,0xc1d331,'tree'],
  ['lemon','Lemon','🍋','Sapling',11,60,3,0xffdd28,'tree'],
  ['carrot','Carrot','🥕','Seeds',5,25,3,0xff7c16,'root'],
  ['radish','Radish','🔴','Seeds',5,20,3,0xe22458,'root'],
  ['pumpkin','Pumpkin','🎃','Seeds',10,75,2,0xf08016,'vine'],
  ['tomato','Tomato','🍅','Starts',7,35,3,0xf03720,'fruit']
].map(([kind,name,icon,type,price,seconds,count,color,form])=>({
  kind,name,icon,source:name+' '+type,price,seconds,count,color,form,key:'garden_'+kind
}));
export const gardenStock=varieties.map(v=>({
  key:v.key,name:v.source,icon:v.icon,keep:true,price:v.price,
  desc:`Grows in one Clover Rise bed at a time, again and again. Water and harvest ×${v.count} in ${v.seconds}s.`
}));
export const byKind=Object.fromEntries(varieties.map(v=>[v.kind,v]));
const shapes=[new T.DodecahedronGeometry(1),new T.CylinderGeometry(.79,1,1,9),new T.ConeGeometry(1,1,9)];
const materials=new Map();
// Batch repeated petals and leaves so a full garden stays inexpensive.
export function cropModel(v,small=false,ripe=true){
  const root=new T.Group(), batches=new Map(), t=new T.Object3D();
  function part(color,x,y,z,w,h,d,rz=0,shape=0){
    const id=color*4+shape;
    if(!batches.has(id))batches.set(id,{color,shape,matrices:[]});
    t.position.set(x,y,z);t.scale.set(w,h,d);t.rotation.set(0,0,rz);t.updateMatrix();
    batches.get(id).matrices.push(t.matrix.clone());
  }
  const {kind,color,form}=v, green=0x397739,light=0x78af35,wood=0x874123;
  const leaf=(x,y,z,s)=>part(s===1?light:green,x+.21*s,y,z,.14,.37,.11,-s*.87);
  if(small){
    part(0xad5231,0,.17,0,.33,.34,.33,Math.PI,1);
    part(0xffbf65,0,.32,0,.37,.068,.37,0,1);
    part(0x532e22,0,.36,0,.31,.04,.31,0,1);
  }
  const base=small?.37:0;
  if(form==='tree'){
    part(wood,0,base+.98,0,.165,1.96,.165,0,1);
    for(const s of [-1,1])part(wood,.48*s,base+1.45,0,.093,1.38,.093,-s*.84,1);
    for(let j=0;j<6;j++){
      const a=j*2.4;
      part(j%2?light:green,Math.cos(a)*.81,base+1.85+j*.16,Math.sin(a)*.67,.95,.84,.84);
    }
    if(ripe)for(let i=0;i<13;i++){
      const a=i*2.4,x=Math.cos(a)*1.48,y=base+1.53+i%4*.37,z=Math.sin(a)*1.33;
      part(color,x,y,z,.254,kind==='lemon'?.33:.26,.26);
      if(kind==='pear')part(color,x,y+.19,z,.17,.25,.17);
      part(wood,x,y+.32,z,.025,.22,.025,.25,1);
      part(green,x+.1,y+.37,z,.16,.07,.09,.41);
    }
  }else{
    const n=small?1:form==='vine'?3:form==='flower'?9:6;
    for(let i=0;i<n;i++){
      const x=small?0:(i%3-1)*1.32,z=small||n===3?0:(Math.floor(i/3)-(n/3-1)/2)*1.08;
      const h=base+(kind==='sunflower'?2.1:1.28)+.21*Math.sin(i*8);
      if(form==='root'){
        if(ripe){
          if(kind==='carrot')part(color,x,base+.41,z,.293,.91,.293,Math.PI,2);
          else{
            part(color,x,base+.34,z,.39,.37,.39);
            part(0xffedd3,x,base+.08,z,.16,.23,.16,Math.PI,2);
          }
        }
        const y=base+(ripe?(kind==='carrot'?.96:.78):.21);
        for(const s of [-1,1])leaf(x,y,z,s);
        part(green,x,y+.14,z,.12,.34,.12);continue;
      }
      if(form==='vine'){
        for(const s of [-1,1])for(const k of [-1,1])part(green,x+s*.39,base+.16,z+k*.54,.41,.16,.54);
        if(ripe){
          for(let j=0;j<8;j++)part(color,x+.35*Math.cos(j*.785),base+.5,z+.35*Math.sin(j*.785),.33,.51,.33);
          part(wood,x,base+1,z,.095,.39,.095,-.3,1);
        }
        continue;
      }
      part(green,x,(base+h)/2,z,.042,h-base,.042,0,1);
      for(const s of [-1,1])leaf(x,base+(h-base)*.52,z,s);
      if(form==='fruit'){
        for(let j=0;j<4;j++){
          const a=j*2.4,fx=x+.31*Math.cos(a),fz=z+.32*Math.sin(a),y=h-.21*j;
          part(light,fx,y+.1,fz,.35,.12,.25);
          if(!ripe)continue;
          part(color,fx,y-.14,fz,.253,kind==='tomato'?.24:.35,.25,kind==='tomato'?0:Math.PI,kind==='tomato'?0:2);
          if(kind==='strawberry')for(const s of [-1,1])part(0xffdf88,fx+s*.069,y-.05,fz+.15,.024,.034,.025);
        }
        continue;
      }
      if(!ripe){part(light,x,h,z,.15,.21,.15);continue}
      if(kind==='lavender'){
        for(let j=0;j<11;j++)part(color,x+.082*Math.sin(j*2.4),h-.35+j*.092,z+.08*Math.cos(j*2.4),.12,.136,.12);
      }else if(kind==='sunflower'){
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6;
          part(color,x+.36*Math.cos(a),h+.36*Math.sin(a),z,.238,.104,.115,a);
        }
        part(0x61301d,x,h,z,.299,.299,.177);
      }else{
        const tulip=kind==='tulip';
        for(let j=0;j<8;j++){
          const a=j*2.4,r=tulip?.163:.07+j*.038;
          part(j%2?color:tulip?0xff98ae:0xf54a60,x+r*Math.cos(a),h+(tulip?.12:.22-j*.035),z+r*Math.sin(a),.184,tulip?.33:.21,.18,.28*Math.cos(a));
        }
      }
    }
  }
  const scale=!small?1:form==='tree'?.31:kind==='sunflower'?.4:.56;
  for(const {color,shape,matrices} of batches.values()){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,flatShading:true,roughness:.93}));
    const mesh=new T.InstancedMesh(shapes[shape],materials.get(color),matrices.length);
    matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));root.add(mesh);
    if(small&&![0xad5231,0xffbf65,0x532e22].includes(color)){
      mesh.scale.setScalar(scale);mesh.position.y=base*(1-scale);
    }
  }
  return root;
}
