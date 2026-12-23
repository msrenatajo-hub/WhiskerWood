import {workshop} from './sceneryKit.js';
const copper=0xc46a39,gold=0xf8bc58,wood=0x542f22,green=0x296459;
const colors=[green,0x954132,0x57466d,0x395574];
export function trimBurrow(kit,x,y,z,face,r,h,index,shop=false){
  const {box,disc,put,frame,beam}=kit;
  const accent=colors[index%4];
  frame(x,y,z,face);
  for(const dy of [.26,h-.13,h+.12])disc(dy===h-.13?gold:copper,0,dy,0,r+(.26<dy?.22:.14),.09);
  for(let j=0;j<28;j++){
    const a=j*Math.PI/14,u=Math.sin(a),v=Math.cos(a);
    put('rock',j%2?0x39634a:0x638546,u*r*.92,h+.29,v*r*.92,.58,.36+.2*Math.sin(j*7)**2,.57,a);
    if(j%3===0)put('lantern',[0xffc869,0x7efce7,0xd2a6ff][index%3],u*r*1.07,h+.39,v*r*1.07,.15,.18,.15);
    if(j%4===1)put('leaf',0x60873e,u*r*1.12,h-.12,v*r*1.12,.17,.58,.1,a,.32);
  }
  const roof=h+r*.53;
  disc(wood,0,roof,0,.83,.59);
  disc(0xffce74,0,roof+.55,0,.69,.64,'pane');
  for(let j=0;j<8;j++)disc(copper,Math.cos(j*.785)*.68,roof+.54,Math.sin(j*.785)*.68,.066,.7);
  disc(accent,0,roof+1.17,0,1.09,.76,'tip');
  put('rock',gold,0,roof+1.6,0,.15,.21,.15);
  const y0=shop?2.57:h-.25;
  for(let j=-4;j<=4;j++){
    box(j%2?accent:wood,j*.4,y0,r+.22,.41,.14,1.51,0,.32);
    put('rock',j%2?accent:copper,j*.4,y0-.28,r+.94,.228,.24,.11);
    box(gold,j*.4,y0-.18,r+.94,.413,.06,.095);
  }
  for(const s of [-1,1]){
    beam(copper,[s*1.57,y0-1,r-.48],[s*1.57,y0-.21,r+.91],.074);
    const a=s*1.15;
    put('rim',copper,Math.sin(a)*(r+.15),h*.55,Math.cos(a)*(r+.15),r*.19,r*.19,1,a);
  }
  frame();
}
export function workshopDisplay(id){
  return (group,solid)=>{
    const {box,disc,put,frame,finish}=workshop(group,'Guild cabinets');
    for(const side of [-1,1]){
      frame(side*4.64,0,0,-side*Math.PI/2);
      solid.push({x:side*4.64,z:0,r:1.77});
      for(const s of [-1,1])box(copper,s*1.69,1.64,0,.14,3.28,.78);
      for(let row=0;row<3;row++){
        const y=.53+row*1.07;
        box(wood,0,y-.1,0,3.5,.2,.95);
        for(let j=-1;j<=1;j++){
          const x=j*1.04,c=colors[(row+j+1)%4];
          if(id==='rivet'){
            put('rim',gold,x,y+.44,0,.34,.34,1);
            for(let k=0;k<4;k++)box(copper,x,y+.44,0,.074,.83,.11,0,0,k*.785);
          }else if(id==='stitch'){
            box(c,x,y+.28,0,.78,.56,.46);box(wood,x,y+.46,.24,.81,.23,.08);box(gold,x,y+.34,.3,.13,.16,.04);
          }else if(id==='mica'){
            disc(copper,x,y+.08,0,.31,.16);
            put('lantern',[0xffbc61,0x60f0e1,0xcf97ff][(row+j+1)%3],x,y+.46,0,.26,.43,.26);
          }else{
            disc(c,x,y+.12,0,.39,.24);
            for(let k=-1;k<=1;k++)put('rock',k?0xe19535:0xfaca64,x+k*.19,y+.33,0,.14,.14,.28);
          }
        }
      }
    }
    finish();
  };
}
