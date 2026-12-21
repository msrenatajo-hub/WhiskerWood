import {fitClothes} from './fitting.js';

export const everShops={
  bobbin:['Capes','Bobbin’s Cape Atelier'],inkwell:['Books','Inkwell’s Scriptorium'],
  acorn:['Baker','Acorn’s Bakery'],sorrel:['Herbs','Sorrel’s Apothecary'],
  meridian:['Maps','Meridian’s Maps'],tumble:['Toys','Tumble’s Toys'],
  glimmer:['Jewels','Glimmer’s Moonstones'],bramblewick:['Garden','Bramblewick’s Garden'],
  glowworth:['Lights','Glowworth’s Lanterns']
};

export function everDisplay(vendor,{box,bead,cyl,line,ring,jewel,dummy,cloth}){
  const gold=0xeeb752,ivory=0xffe6b3,oak=0x703d29,plum=0x592775,green=0x096150,
    ink=0x241831,ice=0x7deafa,leaf=0x709331,ruby=0xb0324d;
  box(oak,0,1.202,-.36,3.55,.3,.74);
  box(gold,0,1.372,-.36,3.62,.044,.759);
  box(green,0,1.414,-.36,3.62,.055,.76);
  for(const s of [-1,1]){
    const points=[];
    for(let j=0;j<23;j++){
      const x=s*(1.948+.079*Math.sin(j*.7)),y=.36+j*.118;
      points.push([x,y,.919]);
      bead(j%3?green:leaf,x+(j%2?.063:-.063),y,.949,.069,.12,.024).rotateZ(j%2?-.68:.68);
      if(j%5===0)jewel(gold,x,y,.992,.043);
    }
    line(leaf,points,.018);
  }
  const disk=(x,y,z,r,c=plum)=>{
    cyl(gold,x,y+.032,z,r,.064);
    cyl(c,x,y+.081,z,r*.95,.054);
  };
  function scroll(x,y,z){
    cyl(ivory,x,y,z,.083,.724).rotateZ(Math.PI/2);
    cyl(ruby,x,y,z,.087,.091).rotateZ(Math.PI/2);
    for(const d of [-1,1])bead(gold,x+.372*d,y,z,.047);
  }
  function bowl(x,c){
    cyl(c,x,1.213,.38,.258,.289,.16);
    ring(gold,x,1.36,.38,.25,.022);
  }
  if(vendor==='bobbin'){
    for(const [i,id] of ['scholarcape','royalcape','explorercape'].entries()){
      const x=(i-1)*1.124,y=i===1?1.358:1.243;
      disk(x,1.45,-.32,.314);
      cyl(oak,x,1.919,-.32,.054,.75);
      bead(oak,x,y+1.079,-.32,.14,.17,.14);
      fitClothes(dummy(x,y-.341,-.32,2.55,Math.PI+(i-1)*.29),{back:id});
      for(let j=0;j<3;j++){
        box([0x33457b,0x702a76,0x46643c][i],x,1.126+j*.12,.318,.812,.115,.486);
        box(gold,x+.18,1.127+j*.12,.57,.042,.113,.021);
      }
    }
  }else if(vendor==='glimmer'){
    cyl(ink,0,1.829,-.333,.404,.772,.31);
    bead(ink,0,2.206,-.333,.403,.175,.401);
    fitClothes(dummy(0,.105,-.333,4.36,0),{neck:'moonpendant'});
    for(const s of [-1,1]){
      line(gold,[[s*.405,2.47,-.204],[s*.327,2.453,-.363],[0,2.337,-.635]],.017);
      const x=1.098*s;
      disk(x,1.45,-.34,.357);
      cyl(gold,x,1.695,-.34,.023,.316);
      ring(gold,x,1.995,-.34,.217,.034).rotateX(-Math.PI/2);
      jewel(ice,x,2.236,-.34,.122);
      disk(x,1.05,.374,.287);
      jewel(ice,x,1.259,.375,.108);
    }
    box(plum,0,1.136,.39,1.22,.139,.541);
    for(let j=0;j<23;j++)bead(j%2?oak:gold,.504*Math.cos(j*.273),1.244,.39+.192*Math.sin(j*.273),.046);
  }else if(vendor==='inkwell'){
    for(const s of [-1,1]){
      for(let j=0;j<6;j++){
        const x=s*(.474+j*.189),h=.658+.104*Math.sin(j*2);
        box([plum,oak,green,ruby][j%4],x,1.447+h/2,-.339,.176,h,.42);
        for(const t of [.075,h-.078])box(gold,x,1.447+t,-.12,.167,.023,.016);
        jewel(gold,x,1.447+h/2,-.115,.045);
      }
      disk(s*1.247,1.044,.34,.217);
      cyl(ivory,s*1.247,1.369,.34,.103,.441);
      jewel(0xffaa2c,s*1.247,1.67,.34,.072);
      scroll(s*.681,1.148,.404);
    }
    cyl(ink,0,1.225,.35,.146,.321,.218);
    ring(gold,0,1.38,.35,.142,.023);
    line(gold,[[0,1.375,.35],[.112,1.84,.35],[.43,2.478,.35]],.016);
    for(let j=0;j<12;j++){
      const x=.115+j*.025,y=1.81+j*.054;
      for(const d of [-1,1]){
        const w=.045+.066*Math.sin(j*.279);
        bead(j%3?ivory:0xefcc88,x+d*w*.67,y+.036,.34,.03,w,.02).rotateZ(-.46-d*.91);
      }
    }
    line(oak,[[.115,1.78,.364],[.263,2.13,.364],[.403,2.452,.364]],.009);
  }else if(vendor==='meridian'){
    box(ivory,0,1.99,-.5,1.72,1.046,.05);
    for(const y of [1.476,2.51])cyl(oak,0,y,-.49,.048,1.927).rotateZ(Math.PI/2);
    const path=[[-.652,2.262,-.448],[-.39,1.762,-.448],[.02,2.093,-.448],[.464,1.793,-.448],[.645,2.35,-.448]];
    line(0x4597b2,[[-.25,2.466,-.47],[-.223,2.212,-.47],[.192,1.951,-.47],[.116,1.53,-.47]],.019);
    for(const d of [-1,1])for(let j=0;j<4;j++){
      cyl(leaf,.407*d+j*.085,2.202+.039*(j%2),-.463,.002,.119,.066,4);
    }
    line(ruby,path,.017);
    for(const [x,y,z] of path)jewel(green,x,y,z,.065);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++)scroll(s*1.284,1.534+j*.159,-.36);
      const x=s*1.093;
      cyl(oak,x,1.23,.383,.12,.976).rotateZ(Math.PI/2);
      for(let j=-1;j<2;j++)cyl(gold,x+j*.425,1.23,.383,.152,.083).rotateZ(Math.PI/2);
    }
    bead(gold,0,1.395,.39,.32,.32,.074);
    bead(ink,0,1.395,.447,.276,.276,.04);
    for(const d of [-1,1])cyl(d===1?ruby:ivory,d*.05,1.395+d*.097,.5,.002,.227,.048).rotateZ(d===1?-.46:Math.PI-.46);
  }else if(vendor==='acorn'){
    for(let j=0;j<3;j++){
      const r=.457-j*.091;
      cyl(0xbe6021,0,1.6+.263*j,-.351,r,.269);
      cyl(ivory,0,1.605+.263*j,-.351,r+.003,.032);
      cyl(gold,0,1.719+.263*j,-.351,r+.014,.061);
    }
    jewel(gold,0,2.342,-.352,.091);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*1.127;
        bead(0xd28337,x,1.579+j*.188,-.339,.398,.149,.247);
        for(const d of [-1,0,1])bead(ivory,x+d*.153,1.63+j*.188,-.114,.023,.077,.018).rotateZ(-.47);
      }
    }
    for(let i=-3;i<=3;i++){
      cyl(0xad5c2e,i*.456,1.179,.374,.169,.231,.114);
      bead(leaf,i*.456,1.318,.374,.183,.122,.183);
      bead(ruby,i*.456,1.447,.374,.04);
    }
  }else if(vendor==='tumble'){
    for(const s of [-1,1]){
      const x=s*1.091;
      bead(s<0?green:plum,x,1.706,-.34,.24,.297,.205);
      bead(0xd99e65,x,2.089,-.34,.32,.28,.26);
      bead(ivory,x,2.032,-.106,.167,.105,.066);
      bead(ruby,x,2.073,-.037,.047);
      for(const d of [-1,1]){
        bead(0xe9987e,x+d*.241,2.303,-.35,.155,.164,.087);
        bead(ink,x+d*.115,2.147,-.103,.039);
        bead(ivory,x+d*.222,1.755,-.28,.078,.093,.093);
        bead(ivory,x+d*.144,1.513,-.183,.101,.089,.141);
      }
    }
    for(const d of [-1,1])cloth(d===1?leaf:green,2,8,(u,v)=>[d*u*.455*Math.sin(Math.PI*v),2.568-v*1.053,-.36]);
    line(gold,[[0,2.573,-.337],[0,1.497,-.337],[.17,1.22,.12]],.017);
    for(let j=-2;j<=2;j++){
      const x=j*.609;
      cyl(j%2?plum:ruby,x,1.203,.359,.206,.282,.009);
      cyl(gold,x,1.349,.359,.21,.038);
      cyl(oak,x,1.422,.359,.042,.139);
    }
  }else if(vendor==='sorrel'){
    for(let i=-2;i<=2;i++){
      const x=.606*i;
      cyl(green,x,1.604,-.389,.168,.314,.146);
      for(let j=-2;j<=2;j++){
        const dx=x+j*.076,h=2.202-.049*Math.abs(j);
        line(leaf,[[x,1.728,-.388],[dx,h,-.388]],.013);
        for(let a=0;a<4;a++)bead(a%2?0x9560ce:plum,dx,h+a*.06,-.388,.055-a*.006);
      }
      if(i%2){
        bowl(x,green);
        cyl(leaf,x,1.35,.38,.225,.019);
        ring(gold,x+.236,1.236,.38,.109,.024).rotateX(-Math.PI/2);
      }else{
        cyl(plum,x,1.196,.359,.192,.249);
        cyl(gold,x,1.333,.359,.201,.058);
        box(ivory,x,1.209,.548,.176,.043,.016);
        box(ivory,x,1.209,.548,.043,.176,.016);
      }
    }
  }else if(vendor==='bramblewick'){
    cyl(ruby,0,1.577,-.366,.405,.27,.311);
    line(oak,[[0,1.688,-.35],[-.13,1.99,-.35],[.16,2.225,-.35]],.084);
    for(let j=-2;j<=2;j++){
      const h=2.426-Math.abs(j)*.179;
      line(oak,[[0,1.79,-.35],[.169*j,1.942,-.35],[.287*j,h,-.35]],.04);
      bead(j%2?leaf:green,.287*j,h,-.35,.322,.184,.241);
    }
    for(const s of [-1,1]){
      for(let i=-1;i<=1;i++){
        const x=1.223*s+.211*i;
        box(ivory,x,1.693,-.331,.195,.49,.085);
        bead(leaf,x,1.72,-.276,.051,.091,.009).rotateZ(-.45);
      }
      const x=s*.883;
      bowl(x,oak);
      for(let i=0;i<24;i++)bead(i%2?0x3a387a:plum,x+.041*Math.sqrt(i)*Math.sin(i*2.4),1.504-.006*i,.38+.041*Math.sqrt(i)*Math.cos(i*2.4),.059);
    }
  }else if(vendor==='glowworth'){
    box(oak,0,2.591,-.352,3.93,.064,.066);
    for(let i=-2;i<=2;i++){
      const x=.642*i,y=i%2?1.86:2.091;
      cyl(gold,x,(2.591+y)/2,-.35,.013,2.591-y);
      bead(i%2?0xff9c35:0xffdf82,x,y,-.35,.237,.301,.237);
      for(let j=-2;j<=2;j++)ring(oak,x,y+j*.118,-.35,.235-.021*j*j,.014);
      jewel(gold,x,y-.339,-.35,.056);
      cyl(i%2?0x6fd184:0x46a7ac,x,1.27,.371,.155,.404);
      for(const h of [1.088,1.461])cyl(oak,x,h,.371,.167,.056);
      for(let j=0;j<7;j++)bead(ivory,x+.147*Math.sin(j),1.143+.041*j,.37+.147*Math.cos(j),.023);
    }
  }
}
