// One entry drives the shop card, 3D merchandise and preview inventory.
function item(id,icon,name,price,desc,heal){
  return {key:'rh_'+id,icon,name,price,desc,...(heal?{heal}:{keep:true})};
}
export const rootShops={
  rivet:{label:'Tools',vendor:'Smith Rivet',title:'Rivet’s Copperworks',tunic:0x984429,items:[
    item('mallet','🔨','Copper Mallet',14,'A miniature smith’s hammer with an ash handle.'),
    item('gear','⚙️','Foundry Gear',17,'A keepsake cast at the great water wheel.'),
    item('wrench','🔧','Tunnel Wrench',12,'A polished steel wrench with a leather grip.')
  ]},
  stitch:{label:'Leather',vendor:'Leatherworker Stitch',title:'Stitch’s Leatherworks',tunic:0x7e4c31,items:[
    item('journal','📕','Embossed Journal',16,'Root patterns pressed into chestnut leather.'),
    item('satchel','💼','Miniature Satchel',20,'A tiny souvenir with a working brass clasp.'),
    item('roll','🧰','Leather Tool Roll',13,'Waxed hide bound with two brass buckles.')
  ]},
  mica:{label:'Lamps',vendor:'Lamplighter Mica',title:'Mica’s Crystal Lamps',tunic:0x247c78,items:[
    item('cage','🏮','Copper Cage Lantern',19,'A glowing teal stone behind copper bars.'),
    item('spire','💎','Violet Spire Lamp',24,'A crystal cut in the Crystal Quarter.'),
    item('jar','🫙','Glowcap Nightlight',15,'A little luminous mushroom under glass.')
  ]},
  ember:{label:'Food',vendor:'Cook Ember',title:'Ember’s Hearth',tunic:0xa65327,items:[
    item('bun','🥖','Root Loaf',4,'A crusty little loaf baked on hot stones.',20),
    item('stew','🥣','Mushroom Stew',7,'A rich broth with sliced cave mushrooms.',40),
    item('brew','☕','Spiced Cider',5,'Hot apple cider with a cinnamon stick.',25)
  ]}
};

const brass=0xffbb53,copper=0xc36632,steel=0x9fadb6,dark=0x30212a,
  hide=0x894129,tan=0xc4793e,teal=0x226568,light=0x63fff2,cream=0xffdea1;
export function cog({ring,box,bead},x,y,z,r,c=brass){
  ring(c,x,y,z,.77*r,.126*r).rotateX(-Math.PI/2);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(c,x+.92*r*Math.sin(a),y+.92*r*Math.cos(a),z,.24*r,.31*r,.21*r).rotateZ(-a);
    if(i<3)box(c,x,y,z,.133*r,1.5*r,.118*r).rotateZ(a*2);
  }
  bead(c,x,y,z,.245*r,.245*r,.16*r);
}
export function rootDisplay(id,tools){
  const {box,bead,cyl,line,ring,jewel,glass}=tools;
  box(dark,0,1.206,-.378,3.64,.303,.736);
  box(copper,0,1.388,-.378,3.68,.067,.763);
  box(hide,0,1.436,-.378,3.61,.041,.742);
  for(const s of [-1,1]){
    // Pipe uprights, couplings, turbine wheels and riveted leather corners.
    const x=1.784*s;
    cyl(copper,x,1.363,-.665,.065,2.716);
    for(const y of [1.55,2.475,2.68])cyl(brass,x,y,-.665,.091,.051);
    cog(tools,x,1.853,-.583,.182);
    box(hide,x,.492,.734,.231,.798,.058);
    for(let j=0;j<4;j++)bead(brass,x,.202+.185*j,.773,.037);
  }
  cyl(copper,0,2.682,-.668,.047,3.566).rotateZ(Math.PI/2);
  function buckle(x,y,z,w){
    box(brass,x,y,z,w,w*.85,.035);
    box(dark,x,y,z+.021,w*.64,w*.49,.011);
    box(brass,x,y,z+.032,w*.114,w*.52,.014);
  }
  function plinth(x){
    cyl(dark,x,1.505,-.341,.384,.097);
    cyl(brass,x,1.56,-.341,.357,.019);
  }
  function mushroom(x,y,z,r){
    cyl(cream,x,y+r*.47,z,r*.28,r*.94,r*.41);
    bead(id==='mica'?light:0xb77043,x,y+r,z,r,.545*r,r);
    for(const s of [-1,1])bead(cream,x+s*r*.341,y+r*1.32,z+r*.621,r*.145);
  }
  function book(x,y,z,c){
    box(cream,x,y,z,.48,.687,.161);
    for(const s of [-1,1])box(c,x,y,z+.094*s,.522,.728,.032);
    cyl(hide,x-.243,y,z,.078,.733);
    cog(tools,x+.023,y,z+.123,.139);
    for(const s of [-1,1])box(brass,x,y+.295*s,z+.12,.476,.018,.018);
  }
  function lantern(x,y,z,r){
    for(const d of [-1,1])cyl(copper,x,y+d*r,z,r,.081,r*1.07);
    cyl(light,x,y,z,r*.726,r*2);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      cyl(dark,x+.914*r*Math.cos(a),y,z+.914*r*Math.sin(a),.015,r*2);
    }
    cyl(brass,x,y+r+.095,z,r*.23,.143,r);
    ring(brass,x,y+r+.229,z,.083,.014).rotateX(-Math.PI/2);
  }
  function display(key,x){
    const z=-.332;
    switch(key){
      case 'rh_mallet':
        for(const d of [-1,1]){
          cyl(hide,x+d*.173,1.884,z,.054,.84);
          for(let k=0;k<3;k++)cyl(brass,x+d*.173,1.511+.069*k,z,.059,.024);
          cyl(copper,x+d*.173,2.239,z,.112,.29).rotateZ(Math.PI/2);
          for(const e of [-1,1])cyl(brass,x+d*.173+e*.127,2.239,z,.117,.035).rotateZ(Math.PI/2);
        }
        box(hide,x,1.159,.35,.722,.089,.416);
        cyl(tan,x,1.253,.38,.043,.65).rotateZ(Math.PI/2);
        cyl(copper,x-.222,1.266,.38,.095,.368).rotateX(Math.PI/2);
        break;
      case 'rh_gear':
        cyl(dark,x,1.75,z,.054,.58);
        cog(tools,x,2.033,z,.436,copper);
        cog(tools,x,2.033,z+.06,.254);
        for(let j=0;j<4;j++)cog(tools,x,1.137+.09*j,.34,.243,j%2?copper:brass);
        break;
      case 'rh_wrench':
        for(const d of [-1,1]){
          const wx=x+.194*d;
          box(steel,wx,1.871,z,.081,.729,.078);
          cyl(teal,wx,1.636,z,.071,.35);
          line(steel,[[wx-.122,2.347,z],[wx-.111,2.206,z],[wx,2.151,z],[wx+.111,2.206,z],[wx+.122,2.347,z]],.044);
          ring(steel,wx,1.323,.384,.081,.032).rotateX(-Math.PI/2);
          box(steel,wx,1.185,.384,.056,.142,.056);
          cyl(teal,wx,1.14,.384,.048,.156);
        }
        break;
      case 'rh_journal':
        book(x,1.822,z,hide);
        for(let j=0;j<3;j++){
          box(j%2?teal:tan,x,1.148+.104*j,.365,.586,.102,.395);
          box(cream,x+.021,1.148+.104*j,.566,.527,.056,.015);
        }
        break;
      case 'rh_satchel':
        line(hide,[[x-.295,2,z],[x-.254,2.393,z],[x+.254,2.393,z],[x+.295,2,z]],.044);
        box(hide,x,1.803,z,.919,.666,.379);
        box(tan,x,1.984,z+.167,.949,.325,.138);
        for(const d of [-1,1]){
          box(dark,x+d*.282,1.817,z+.25,.097,.592,.041);
          buckle(x+d*.282,1.792,z+.286,.146);
        }
        break;
      case 'rh_roll':
        for(let j=0;j<3;j++){
          const y=1.612+.3*j;
          cyl(j%2?tan:hide,x,y,z,.151,.726).rotateZ(Math.PI/2);
          for(const d of [-1,1]){
            cyl(dark,x+d*.214,y,z,.16,.067).rotateZ(Math.PI/2);
            buckle(x+d*.214,y,z+.17,.087);
          }
        }
        for(const d of [-1,1])cyl(tan,x+d*.144,1.179,.381,.124,.423).rotateX(Math.PI/2);
        break;
      case 'rh_cage':
        plinth(x);lantern(x,1.878,z,.262);lantern(x,1.263,.371,.164);break;
      case 'rh_spire':
        plinth(x);jewel(0xc09bff,x,1.999,z,.323);
        for(const d of [-1,1])jewel(light,x+d*.247,1.767,z+.128,.155);
        for(let j=-1;j<=1;j++){
          cyl(copper,x+j*.244,1.126,.393,.124,.121);
          jewel(j?0xb490ff:light,x+j*.244,1.337,.393,.114);
        }
        break;
      case 'rh_jar':
        plinth(x);mushroom(x,1.576,z,.28);glass.push([x,1.828,z]);
        for(const d of [-1,1]){
          cyl(copper,x+d*.185,1.103,.33,.166,.101);
          mushroom(x+d*.185,1.151,.33,.151);
        }
        break;
      case 'rh_bun':
        for(let j=0;j<3;j++){
          bead(tan,x,1.584+.228*j,z,.389,.144,.221);
          for(let n=-1;n<=1;n++)bead(cream,x+n*.153,1.647+.228*j,z+.195,.024,.071,.012).rotateZ(-.49);
        }
        for(const d of [-1,1])bead(tan,x+d*.17,1.207,.38,.166,.139,.179);
        break;
      case 'rh_stew':
        bead(dark,x,1.77,z,.471,.351,.358);
        ring(copper,x,1.986,z,.34,.041);
        cyl(0xcf7630,x,1.989,z,.323,.024);
        for(let n=-1;n<=1;n++)mushroom(x+n*.162,1.986,z,.104);
        cyl(teal,x,1.226,.357,.324,.318,.184);
        cyl(0xd48548,x,1.39,.357,.299,.016);
        mushroom(x,1.388,.36,.096);
        break;
      case 'rh_brew':
        for(const n of [-1,0,1]){
          const bx=x+n*.202,y=n?1.462:1.065,bz=n?z:.313;
          cyl(copper,bx,y+.213,bz,.173,.423,.197);
          ring(brass,bx,y+.417,bz,.171,.019);
          cyl(hide,bx,y+.423,bz,.152,.012);
          ring(brass,bx+(n||1)*.185,y+.223,bz,.102,.023).rotateX(-Math.PI/2);
          cyl(tan,bx+.051,y+.495,bz,.021,.231).rotateZ(-.28);
        }
        break;
      default: throw new Error('Missing Roothaven merchandise: '+key);
    }
  }
  rootShops[id].items.forEach((it,i)=>display(it.key,(i-1)*1.125));
}
