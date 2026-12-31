import * as T from 'three';
import {workshop} from './sceneryKit.js';

export const lounges=[
  {name:'Pearl Garden',x:-300,song:'pearlGarden',drinks:['Lotus tea','Honeydew cooler']},
  {name:'The Black Current',x:300,song:'blackCurrent',drinks:['Ember fizz','Midnight citrus']}
];

export function buildLounges(Z,guilds,mouse,glow){
  const musicians=[];
  const rooms=lounges.map(({x},i)=>{
    const g=guilds[i],dark=i===1,accent=g.color,metal=dark?0xbb7043:0xe9ba6b,
      wall=dark?0x442a38:0x78bcb2,trim=dark?0x19162b:0x306f78,light=dark?0xff9949:0xfff1bf;
    const outside=workshop(Z.group,'Reef doorway');
    outside.frame(g.x,0,g.z);
    outside.disc(wall,0,2.7,-2.6,3.2,5.4);
    outside.disc(trim,0,5.5,-2.6,3.7,.62);
    outside.put('rock',metal,0,5.8,-2.6,3.4,1.8,3.4);
    outside.box(trim,0,1.67,.57,3.45,3.34,.31);
    for(const s of [-1,1]){
      outside.box(metal,s*.77,1.58,.79,1.46,3.16,.18);
      outside.put('window',accent,s*1.68,1.8,.76,.13,3.6,.15);
      outside.put('lantern',light,s*.24,1.43,.92,.11,.11,.11);
    }
    outside.put('rim',metal,0,4.36,.67,.95,.95,.95);
    for(let j=-1;j<=1;j++)outside.put('lantern',accent,j*.32,4.34,.77,.16,.58,.17,0,0,dark?0:-j*.57);
    outside.finish();
    Z.colliders.push({x:g.x,z:g.z-2.6,r:3.25});
    const room=new T.Group();room.position.x=x;room.visible=false;Z.group.add(room);
    const {put,disc,box,beam,finish}=workshop(room,'Reef lounge');
    const guest=(u,v,c,angle=0,y=0)=>{
      const m=mouse({tunicColor:c,hoodColor:c,pack:false});
      m.position.set(u,y,v);m.rotation.y=angle;room.add(m);return m;
    };
    const lamp=(u,y,v,c)=>{
      put('lantern',c,u,y,v,.32,.54,.32);
      const h=glow(c,3,.6);h.position.set(u,y,v);room.add(h);
    };
    disc(trim,0,-.2,0,17,.39);
    disc(dark?0x613545:0xe8d4ac,0,-.04,0,14,.1);
    for(const r of [4,4.45,10,13])put('rim',metal,0,.028,0,r,r,.23,0,Math.PI/2);
    // The open side of the horseshoe faces the entry and chase camera.
    for(let j=-9;j<=9;j++){
      const a=j*Math.PI/12,s=Math.sin(a),d=-Math.cos(a);
      put('box',wall,14*s,4,14*d,3.85,8,.55,-a);
      put('box',trim,13.6*s,3.7,13.6*d,3.23,5,.35,-a);
      put('rim',metal,13.3*s,4,13.3*d,1.33,1.33,.85,-a);
      put('window',dark?0x92354c:0x6cddd7,13.41*s,4,13.41*d,1.78,1.76,.09,-a);
      if(j%2===0){
        disc(metal,s*12.6,4,d*12.6,.23,8);
        lamp(s*12,5.5,d*12,light);
      }
    }
    for(const s of [-1,1]){
      disc(metal,2*s,2.4,11,.21,4.8);
      lamp(2*s,4.9,11,accent);
    }
    beam(metal,[-2,4.5,11],[2,4.5,11],.16);
    guest(-6,-3,trim,.64);
    lamp(-6,3,-3,accent);
    // Counter, illuminated drinks, bottle racks and bartender.
    box(trim,7,.8,0,1.8,1.6,8);
    box(metal,7,1.63,0,2.13,.17,8.2);
    put('window',accent,6.06,1.39,0,.08,.09,8);
    guest(9,0,metal,-1.57);
    for(let row=0;row<3;row++){
      box(trim,11.4,1+row*1.35,0,.98,.13,7.5);
      for(let j=-5;j<=5;j++){
        const c=[accent,light,0x72b4ff][(j+row+6)%3];
        disc(c,11.35,1.44+row*1.35,j*.65,.2,.68,'pane');
        disc(metal,11.35,1.89+row*1.35,j*.65,.09,.29);
      }
    }
    for(const v of [-2,2]){
      disc(v>0?light:accent,6.6,1.98,v,.25,.56,'pane');
      beam(metal,[6.6,2,v],[6.87,2.65,v],.04);
    }
    for(const [a,b] of [[-8,4],[-9,-7],[7,7]]){
      disc(trim,a,.62,b,.33,1.2);disc(metal,a,1.25,b,1.45,.15);
      lamp(a,1.65,b,light);
      for(const s of [-1,1]){
        disc(trim,a+s*1.8,.45,b,.69,.9);
        disc(wall,a+s*1.8,.95,b,.71,.19);
      }
      guest(a,b-1.8,dark?0x683452:0x669676);
    }
    if(dark){
      disc(trim,0,.32,-9,4.7,.64);
      disc(metal,0,.65,-9,4.65,.08);
      for(let j=-1;j<=1;j++){
        const m=guest(j*2.55,-8.7,[0xb44247,0x345479,0x8e5da7][j+1],0,.7);
        const w=workshop(m,'Undertow trio');
        if(j===-1){
          w.beam(metal,[0,1.28,.35],[0,1.15,1.32],.105);
          w.put('skirt',metal,0,1.17,1.51,.39,.71,.39,0,-Math.PI/2);
        }else if(j===0){
          for(let n=-3;n<=3;n++)w.box(n%2?light:metal,n*.23,.87,.76,.19,.12,.69+n*.065);
          for(const s of [-1,1])w.beam(trim,[s*.45,.95,.76],[s*.45,0,.76],.06);
        }else{
          for(const s of [-1,1]){
            w.disc(trim,s*.42,.49,.68,.41,.92);w.disc(light,s*.42,.97,.68,.42,.07);
            w.beam(metal,[s*.2,1.35,.33],[s*.42,1.04,.68],.044);
          }
        }
        w.finish();musicians.push(m);
      }
      for(let j=-5;j<=5;j++){
        disc(metal,j*.78,3.3,-11.7,.19,5+Math.cos(j));
        lamp(j*.78,6.1+.5*Math.cos(j),-11.7,j%2?accent:light);
      }
    }else{
      disc(metal,0,.35,-8,3.8,.7);disc(0x58c6cf,0,.73,-8,3.53,.09,'pane');
      for(let j=0;j<22;j++){
        const a=j*2.4,u=2.8*Math.sin(a),v=-8+2.8*Math.cos(a);
        put('leaf',0x408e72,u,1.3,v,.36,1.2,.35,a,.44);
        put('rock',j%2?0xffadc2:light,u,2.25,v,.37,.3,.37);
      }
      lamp(0,2,-8,accent);
    }
    if(dark){
      for(let n=0;n<9;n++){
        const mist=glow(0xc37698,7,.08);
        mist.position.set(Math.sin(n*4)*8,2.6+n*.34,-6+Math.cos(n)*3);
        room.add(mist);
      }
    }
    finish();return room;
  });
  Z.setLounge=i=>{
    Z.lounge=i;Z.roomCenter=lounges[i]?.x;Z.musicPlace=lounges[i]?.song;
    rooms.forEach((room,k)=>room.visible=k===i);
  };
  return t=>{
    if(Z.lounge!==1)return;
    musicians.forEach((m,j)=>{
      const beat=t*2*Math.PI*124/60+j*.53;
      m.position.y=.71+.08*Math.sin(beat);
      m.rotation.z=.09*Math.sin(beat*.5);
    });
  };
}
