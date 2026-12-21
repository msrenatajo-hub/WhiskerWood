// Shared by the storefronts, the walk-in rooms and the model viewer.
export const trades={
 velvet:{name:'Fur Dye Salon',title:'Velvet’s Dye Salon',subtitle:'Fur dyes',coat:0xc87ab0,accent:0x973468,wall:0xffdcb8,rug:0x743772,
  tiles:[0x783257,0x943064,0xb14167,0xc45676,0xa33978]},
 bobbin:{name:"Tailor Bobbin's",title:'Tailor Bobbin’s',subtitle:'Capes',coat:0x5a6aa8,accent:0x284576,wall:0xffe2b0,rug:0x244466,
  tiles:[0x223a64,0x244c78,0x356292,0x355985,0x396e8c]},
 tuft:{name:'Hearth & Home Furnishings',title:'Hearth & Home',subtitle:'Furnishings',coat:0x8a6a4a,accent:0x43634a,wall:0xffda99,rug:0x9b3e29,
  tiles:[0x913923,0xac4529,0xc2562e,0xb26035,0xcb7036]}
};
const dyes=[0xee436e,0xff8c32,0xf8cd47,0x4bb991,0x4a87de,0x9952c7];
const capes=[0x3554a6,0x318155,0x813aad];
export function atelier(id,t){
 const {box,ball,cyl,put,beam,rod,loop,pot,leaf,plaque,lantern,blossoms,wood,honey,gold,cream,teal,bark,light}=t;
 const dye=id==='velvet',tailor=id==='bobbin',home=id==='tuft';
 const palette=dye?dyes:tailor?capes:[0xbe5835,0x618146,0xf5ae52];
 function drop(x,y,z,r,c){
   ball(c,x,y,z,r,r,r*.58);
   put(t.tip,c,x,y+r*.83,z,r*.88,r*1.74,r*.55);
   ball(cream,x-r*.39,y+.2*r,z+.54*r,r*.11,r*.24,.022,0,0,-.32);
 }
 function spool(x,y,z,r,c){
   cyl(c,x,y,z,r,r*1.72);
   for(const s of [-1,1])cyl(honey,x,y+s*r*.91,z,r*1.22,r*.21);
   for(let i=-2;i<=2;i++)cyl(c,x,y+i*.3*r,z,r*1.034,r*.09);
 }
 function jar(x,y,z,c){
   ball(c,x,y+.18,z,.168,.19,.168);cyl(cream,x,y+.18,z,.172,.096);
   cyl(c,x,y+.375,z,.078,.121);cyl(gold,x,y+.406,z,.093,.037);cyl(wood,x,y+.477,z,.061,.093);
 }
 function chair(x,y,z,c){
   for(const d of [-1,1]){
     for(const a of [-1,1])cyl(wood,x+d*.39,y+.16,z+a*.32,.065,.32);
     box(c,x+d*.46,y+.57,z,.19,.55,.93);
     ball(c,x+d*.46,y+.84,z,.108,.097,.475);
   }
   box(c,x,y+.39,z,.93,.34,.86);box(c,x,y+.89,z-.36,1.05,1.09,.26,-.11);
   ball(c,x,y+1.41,z-.418,.53,.17,.14);
   box(cream,x,y+.62,z+.052,.74,.143,.654);
   box(gold,x,y+.904,z-.067,.41,.41,.151,-.2,0,.23);
 }
 function lamp(x,y,z){
   cyl(wood,x,y+.07,z,.28,.14);cyl(gold,x,y+.79,z,.043,1.5);
   put(pot,light,x,y+1.48,z,.4,.53,.4,Math.PI);
   cyl(honey,x,y+1.21,z,.414,.048);cyl(gold,x,y+1.76,z,.321,.058);
 }
 function cape(x,y,z,c){
   cyl(wood,x,y+.04,z,.34,.08);cyl(honey,x,y+.61,z,.047,1.14);
   ball(cream,x,y+1.53,z,.181,.212,.181);
   put(pot,c,x,y+.81,z,.56,1.11,.323,Math.PI);
   ball(c,x,y+1.32,z,.459,.227,.293);
   for(const d of [-1,1])beam(gold,[x,y+1.26,z+.307],[x+d*.22,y+.27,z+.307],.035);
   ball(gold,x,y+1.26,z+.31,.085,.085,.046);
   put(pot,gold,x,y+.288,z,.565,.06,.329,Math.PI);
 }
 function sign(s){
   const z=3.39*s;
   if(dye){
     drop(0,4.65,z,.31,0x64eced);
     for(const d of [-1,1])drop(d*.405,4.92,z,.148,d===1?gold:0xff90ae);
   }else if(tailor){
     spool(0,4.77,z,.365,0xbddfff);
     beam(gold,[-.48,4.42,z+s*.41],[.46,5.16,z+s*.41],.052);
     put(loop,cream,.459,5.17,z+s*.41,.112,.088,.112);
   }else{
     box(cream,0,4.91,z,.672,.671,.15);
     for(const d of [-1,1]){
       box(gold,.355*d,4.714,z,.176,.397,.31);
       box(gold,.266*d,4.419,z,.08,.195,.09);
     }
     box(honey,0,4.611,z+.147*s,.552,.174,.268);
   }
 }
 function facade(){
   for(const d of [-1,1]){
     for(let i=0;i<5;i++){
       const x=d*(1.67+i*.431),c=palette[(i+(d>0?1:0))%palette.length];
       box(c,x,3.08,3.55,.43,.073,.68,.45);
       box(c,x,2.841,3.85,.43,.219,.064);
       ball(c,x,2.756,3.85,.215,.107,.033);
       box(gold,x,2.833,3.89,.077,.077,.018,0,0,.785);
     }
     if(dye)for(let i=0;i<3;i++)jar(d*(2.07+i*.45),1.077,3.45,palette[i+(d>0?3:0)]);
     if(tailor)for(let i=0;i<3;i++)spool(d*(2.07+i*.45),1.26,3.45,.165,capes[i]);
     if(home)lamp(d*3.42,-.26,3.65);
   }
 }
 function interior(){
   plaque(trades[id].subtitle,0,2.73,-2.78,1.84,.45);
   for(const s of [-1,1]){
     const x=s*2.31;
     for(const a of [-1,1])box(wood,x+.13*a*10,1.56,-2.63,.118,3.16,.56);
     for(let j=0;j<4;j++){
       const y=.24+.79*j;
       box(honey,x,y,-2.58,2.64,.099,.66);
       for(let i=0;i<6;i++){
         const X=x+(i-2.5)*.396,c=palette[(i+j)%palette.length];
         if(dye)jar(X,y+.054,-2.48,c);
         if(tailor)spool(X,y+.319,-2.49,.148+(i%2)*.053,c);
         if(home){
           if(j%2===0)box(c,X,y+.289,-2.5,.358,.48,.387);
           else if(i%2===0)blossoms(X+.16,y+.054,-2.5,.258);
         }
       }
     }
     lantern(s*1.78,2.98,-.21);
     box(wood,s*1.78,3.66,0,.185,.18,6);
     if(home){
       chair(s*2.67,0,.68,s>0?0xae4e32:teal);
       lamp(s*3.47,0,.46);
       blossoms(s*3.14,0,1.95,.47);
       cyl(wood,s*2.65,.58,1.91,.46,.09);cyl(honey,s*2.65,.29,1.91,.095,.58);
       cyl(wood,s*2.65,.08,1.91,.343,.129);
       cyl(cream,s*2.65,.72,1.91,.128,.2,pot);
       blossoms(s*1.86,.94,-.83,.261);
     }else{
       // Cloth suspended over rails, with a folded hem and brass tie pins.
       box(honey,s*3.54,2.91,0,.101,.102,4.43);
       for(let i=0;i<6;i++){
         const z=(i-2.5)*.695,c=palette[i%palette.length],h=1.44+.21*(i%3);
         for(let k=-2;k<=2;k++)box(c,s*(3.495+.039*Math.cos(k*3)),2.92-h/2,z+k*.126,.092,h,.135);
         box(gold,s*3.383,3.033-h,z,.034,.063,.639);
         for(const a of [-1,1])ball(gold,s*3.4,2.866,z+a*.209,.05,.052,.05);
       }
       if(dye){
         for(let i=0;i<3;i++){
           const c=dyes[i+(s>0?3:0)],z=i*1.26-1.24;
           cyl(wood,s*2.94,.36,z,.526,.72,pot);
           for(const y of [.195,.634])cyl(gold,s*2.94,y,z,.413+y*.161,.053);
           cyl(c,s*2.94,.739,z,.479,.043);
           box(honey,s*3.13,.945,z,.059,.71,.073,0,0,-.41*s);
           jar(s*(1.02+i*.439),.948,-.73,c);
           box(c,s*(1.02+i*.439),.675,-.302,.41,.573,.032);
           box(gold,s*(1.02+i*.439),.456,-.28,.406,.043,.026);
         }
       }else{
         for(let i=0;i<3;i++)cape(s*2.895,0,i*1.37-1.31,capes[i]);
         for(let i=0;i<3;i++)box(capes[i],s*1.71,1.014+i*.146,-.81,1.03,.137,.62);
         spool(s*.926,1.152,-.766,.194,gold);
       }
     }
   }
   if(dye)drop(0,1.91,-2.68,.283,teal);
   if(home){
     cyl(teal,0,.051,1.3,1.22,.019);
     cyl(gold,0,.064,1.3,1.074,.015);
     cyl(0xad4e32,0,.074,1.3,1.01,.01);
   }
 }
 return {sign,facade,interior};
}
