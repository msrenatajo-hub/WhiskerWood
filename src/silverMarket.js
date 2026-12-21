import * as T from 'three';

function item(id,icon,name,price,desc,heal){
  return {key:'sv_'+id,icon,name,price,desc,...(heal?{heal}:{keep:true})};
}
export const silverShops={
  selene:{label:'Moonstones',title:'Selene’s Moonstones',vendor:'Selene',tunic:0x8471c2,items:[
    item('moon','🌙','Crescent Charm',18,'A silver crescent with a tiny blue stone.'),
    item('cluster','💎','Moonstone Cluster',24,'Three luminous points from the moon-pool.'),
    item('vial','⚗️','Stardust Vial',16,'A stoppered bottle of violet stardust.')
  ]},
  oriel:{label:'Observatory',title:'Oriel’s Observatory',vendor:'Oriel',tunic:0x374d91,items:[
    item('scope','🔭','Pocket Telescope',26,'A miniature of the Keeper’s silver telescope.'),
    item('orb','🪐','Celestial Globe',30,'Silver orbits around a twilight globe.'),
    item('book','📘','Star Atlas',19,'A pocket atlas bound in midnight blue.')
  ]},
  lune:{label:'Treats',title:'Lune’s Mooncakes',vendor:'Lune',tunic:0xb675af,items:[
    item('cake','🥮','Mooncake',6,'Golden pastry with plum filling.',25),
    item('tea','🍵','Lavender Tea',4,'A fragrant cup of lavender tea.',18),
    item('pop','🍭','Star Candy',3,'A sugar star flavored with berries.',12)
  ]}
};
const silver=0xd0deff,white=0xfff6da,blue=0x22265d,ice=0x82faff,lilac=0xbc94ff;
export function motif(mesh,x,y,z,r,moon=false,color=white){
  const s=new T.Shape();
  if(moon){
    s.moveTo(.55,.835);
    s.bezierCurveTo(-1.46,1.8,-1.46,-1.8,.55,-.835);
    s.bezierCurveTo(-.59,-.66,-.59,.66,.55,.835);
  }else for(let i=0;i<10;i++){
    const a=i*Math.PI/5,k=i%2?.46:1;
    s[i?'lineTo':'moveTo'](k*Math.sin(a),k*Math.cos(a));
  }
  s.closePath();
  mesh(new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:false,curveSegments:12}).scale(r,r,r),color,x,y,z);
}
export function silverDisplay(id,{mesh,box,cyl,bead,ring,jewel}){
  box(blue,0,1.23,-.36,3.66,.38,.72);
  box(silver,0,1.435,-.36,3.7,.045,.74);
  silverShops[id].items.forEach(({key},i)=>{
    const x=(i-1)*1.12;
    for(const k of [1,.56]){
      const z=k===1?-.34:.44, base=k===1?1.46:1.065;
      const y=h=>base+k*h;
      cyl(silver,x,y(.03),z,.44*k,.06*k);
      cyl(blue,x,y(.075),z,.405*k,.04*k);
      switch(key){
        case 'sv_moon':
          ring(silver,x,y(.47),z,.36*k,.021*k).rotateX(-Math.PI/2);
          motif(mesh,x,y(.47),z,.31*k,true);
          jewel(ice,x+.095*k,y(.47),z,.086*k);break;
        case 'sv_cluster':
          for(const d of [-1,0,1])jewel(d?lilac:ice,x+d*.21*k,y(d?.31:.51),z,.16*k*(d?1:1.85)).rotateZ(-d*.39);
          break;
        case 'sv_vial':
          bead(lilac,x,y(.37),z,.283*k);
          cyl(silver,x,y(.68),z,.125*k,.19*k);
          cyl(0xb07651,x,y(.82),z,.089*k,.1*k);
          motif(mesh,x,y(.37),z+.28*k,.13*k);break;
        case 'sv_scope':
          for(const d of [-1,1])cyl(silver,x+d*.12*k,y(.36),z,.03*k,.57*k).rotateZ(d*.45);
          cyl(blue,x,y(.62),z,.12*k,.79*k,.07*k).rotateZ(-1.16);
          for(const d of [-1,1])cyl(silver,x+d*.33*k,y(.62+d*.144),z,.131*k,.071*k).rotateZ(-1.16);
          break;
        case 'sv_orb':
          bead(0x5352bc,x,y(.53),z,.29*k);
          for(const a of [.46,-.46])ring(silver,x,y(.53),z,.41*k,.022*k).rotateX(a);
          ring(silver,x,y(.53),z,.424*k,.023*k).rotateX(-Math.PI/2);
          motif(mesh,x,y(.54),z+.29*k,.102*k);break;
        case 'sv_book':
          box(white,x,y(.48),z,.53*k,.71*k,.14*k);
          for(const d of [-1,1])box(blue,x,y(.48),z+d*.085*k,.57*k,.76*k,.036*k);
          box(lilac,x-.25*k,y(.48),z,.065*k,.77*k,.23*k);
          motif(mesh,x,y(.49),z+.11*k,.18*k);break;
        case 'sv_cake':
          for(let j=0;j<(k===1?3:1);j++){
            cyl(0xc87039,x,y(.2+j*.2),z,.32*k,.19*k,.32*k,12);
            cyl(0xffc367,x,y(.277+j*.2),z,.33*k,.053*k,.33*k,12);
            motif(mesh,x,y(.187+j*.2),z+.32*k,.07*k,true);
          }break;
        case 'sv_tea':
          cyl(lilac,x,y(.31),z,.31*k,.43*k,.184*k);
          cyl(0x692e46,x,y(.53),z,.288*k,.01*k);
          ring(white,x+.293*k,y(.34),z,.119*k,.028*k).rotateX(-Math.PI/2);
          motif(mesh,x,y(.34),z+.27*k,.084*k);break;
        case 'sv_pop':
          for(const d of [-1,0,1]){
            cyl(white,x+d*.21*k,y(.37),z,.02*k,.56*k);
            motif(mesh,x+d*.21*k,y(d?.57:.77),z,.178*k,false,[ice,0xffb4d2,white][d+1]);
          }break;
        default:throw Error('Missing Silverveil display '+key);
      }
    }
  });
}
