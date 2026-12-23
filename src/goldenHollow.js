import {workshop} from './sceneryKit.js';

const oak=0x603923, pine=0x975330, honey=0xe59d35, flax=0xffe3ae, sage=0x416e54;
const roofs=[0xd89935,0xe5b04a,0xd09439,0xe4a841,0xc58b36,0xeabb62];
const shutters=[sage,0x7c4140,0x43646d,0xa25926,0x4e6651,0x894373];
const sides=[-1,1];
const lanes=[[0,78,0,-40],[0,66,-52,77],[0,66,56,62],[0,4,-42,-9],[-42,-9,-67,28],[0,4,68,8],[0,-9,18,-20],[-42,-9,-56,-48],[0,32,-40,46],[0,-28,56,-28],[-68,30,-67,61]];
export function goldenLane(x,z,distance){
  const r=Math.hypot(x,z);
  let d=Math.min(Math.abs(r-76),Math.abs(r-92));
  for(const line of lanes)d=Math.min(d,distance(x,z,...line));
  return d;
}

function sunflower(kit,x,y,z,h,angle){
  const {put,beam}=kit;
  beam(0x547030,[x,y,z],[x,y+h,z],.035);
  for(const s of sides)put('leaf',0x819535,x+s*.13,y+h*.58,z,.12,.27,.065,0,0,-s*.83);
  for(let k=0;k<13;k++){
    const a=k*Math.PI*2/13,u=Math.cos(a)*.204;
    put('leaf',k%2?honey:0xffd638,x+u*Math.cos(angle),y+h+.204*Math.sin(a),z-u*Math.sin(angle),.145,.087,.054,angle,0,a);
  }
  put('rock',0x643518,x,y+h,z,.166,.166,.1,angle);
}

// Build the roof in overlapping courses, with the gable facing local +Z.
function roof(kit,y,w,d,rise,color){
  const {box,beam}=kit;
  const pitch=Math.atan2(rise,w),length=Math.hypot(w,rise);
  for(let i=0;i<10;i++)box(flax,0,y+rise*(i+.5)/10,0,2*w*(1-i/10)*.91,rise*.103,d*1.74);
  const {put}=kit;
  const straw=[0xf9ca64,0xde9d36,0xffdd83,0xe9b046,0xd38e2b];
  const courses=Math.ceil(length/1.11),tufts=Math.ceil(d*2/.34);
  for(const s of sides){
    const angle=-s*pitch;
    box(0x85501e,s*w/2,y+rise/2+.055,0,length+.22,.38,d*2,0,0,angle);
    for(let k=0;k<courses;k++){
      const t=(k+.5)/courses;
      const x=s*w*t,h=y+rise*(1-t);
      box(color,x,h+.21,0,length/courses+.22,.46,d*2+.11,0,0,angle);
      for(let j=0;j<tufts;j++){
        const z=d*((2*j+1)/tufts-1),n=(j*31+k*17+j*k+7*j*j)%37;
        const off=(n/37-.5)*.19, last=k===courses-1;
        const tint=straw[n%5];
        const end=last?.31:.16;
        // Individual overlapping bundles with a darker cut edge below.
        put('pole',tint,x+s*(off+end*.36),h+.421-off*Math.tan(pitch),z,.226,length/courses+end+.21,.23,0,0,angle-Math.PI/2+s*.115);
        const along=length/courses*.48,dx=s*along*Math.cos(pitch),dy=along*Math.sin(pitch);
        beam(straw[(n+2)%5],[x-dx,h+dy+.58,z+.067],[x+dx+s*.22,h-dy+.55+off,z+.081],.038);
        if(last){
          const ex=s*(w+.11+off),ey=y+.19-off;
          put('rock',n%2?0xcd882d:0xe7a83d,ex,ey,z,.32,.29,d/tufts+.097,0,0,angle);
          beam(tint,[ex-s*.28,ey+.31,z],[ex+s*.27,ey-.19,z+.03],.045);
        }
      }
    }
    for(const end of sides)beam(oak,[0,y+rise+.2,end*d],[s*w,y+.12,end*d],.14);
    box(oak,s*(w-.29),y-.028,0,.24,.25,d*2);
  }
  put('round',0xf2c15a,0,y+rise+.448,0,.45,2*d+.52,.45,0,Math.PI/2);
  for(let j=-Math.floor(d);j<=d;j++)put('rim',0x996122,0,y+rise+.448,j,.456,.456,.456);

}

function windowBox(kit,x,y,z,paint){
  const {box,put}=kit;
  box(oak,x,y,z,1.42,1.64,.15);
  put('window',0xffcc71,x,y,z+.086,1.19,1.39,.046);
  box(oak,x,y,z+.124,.088,1.5,.09);
  box(oak,x,y+.2,z+.124,1.29,.09,.09);
  for(const s of sides)box(paint,x+s*.84,y,z+.077,.26,1.6,.135);
  box(pine,x,y-.84,z+.217,1.68,.26,.45);
  for(let i=-3;i<=3;i++){
    put('rock',0x517836,x+i*.22,y-.64,z+.26,.205,.14,.17);
    put('rock',i%2?0xffbd28:0xd54945,x+i*.22,y-.5+.06*Math.sin(i*3),z+.29,.096,.11,.11);
  }
}

function entry(kit,z,paint){
  const {box,disc,put}=kit;
  box(oak,0,1.22,z,1.92,2.73,.16);
  put('round',oak,0,2.43,z,.96,.17,.96,0,Math.PI/2);
  put('pane',0xffc05c,0,2.43,z+.1,.733,.06,.733,0,Math.PI/2);
  for(let i=-3;i<=3;i++)box(paint,i*.219,1.12,z+.13,.207,2.49,.14);
  for(const h of [.32,2.21,2.48])box(oak,0,h,z+.202,1.58,.098,.095);
  box(oak,0,2.8,z+.17,.084,.73,.09);
  put('rock',honey,.51,1.11,z+.26,.101,.101,.101);
  for(const s of sides){
    const x=s*1.19;
    box(oak,x,2.79,z+.26,.11,.12,.68);
    put('lantern',0xffbc54,x,2.42,z+.49,.17,.298,.17);
    disc(oak,x,2.67,z+.49,.196,.1,'tip');
    disc(oak,x,2.17,z+.49,.143,.085);
  }
}

export function farmhouses(group){
  const kit=workshop(group,'Golden Hollow farmhouses');
  const {frame,box,put,beam,finish}=kit;
  function cottage(x,y,z,r,i,face=Math.atan2(-x,-z)){
    const color=roofs[i%6],paint=shutters[i%6], barn=i===24;
    frame(x,y,z,face,r/3.5);
    box(barn?0xa8432c:i%2?flax:0xf0cf92,0,1.85,0,7,4.5,5.8);
    box(0x977361,0,-.16,0,7.18,1.44,5.96);
    for(const s of sides){
      for(const j of [-3.42,-1.44,1.44,3.42])box(oak,j,2,s*2.93,.196,4.24,.17);
      for(const h of [.58,3.96])box(oak,0,h,s*2.94,7.12,.19,.19);
      for(const j of [-1.46,1.46]){
        box(oak,s*3.51,2.19,j,.17,1.72,1.32);
        put('window',0xffc96a,s*3.61,2.19,j,.06,1.48,1.13);
        box(oak,s*3.66,2.19,j,.1,1.53,.097);
      }
      windowBox(kit,2.37*s,2.14,2.96,paint);
      beam(oak,[s*3.36,4.07,3.11],[0,6.6,3.11],.109);
      sunflower(kit,s*3.37,.1,3.53,1.19+.12*s,-s*.4);
    }
    entry(kit,3,paint);
    roof(kit,4.1,4.12,3.54,2.94,color);
    put('rim',oak,0,5.27,3.17,.63,.63,.63);
    put('pane',0xffc572,0,5.27,3.15,.56,.1,.56,0,Math.PI/2);
    box(oak,0,5.27,3.25,.09,1.16,.1);
    box(oak,0,5.27,3.25,1.16,.09,.1);
    const chimney=i%2?2:-2;
    box(0x955038,chimney,5.86,-1.22,.81,2.94,.85);
    box(oak,chimney,7.36,-1.22,1,.22,1);
    if(i===23||i===25||i===20){
      for(let j=-4;j<=4;j++){
        const fabric=i===23?[0xcf4251,0xe69c30,0x519587,0x90559b][(j+4)%4]:j%2?flax:paint;
        box(fabric,j*.69,3.48,3.69,.696,.111,1.56,0,.29);
        box(fabric,j*.69,3.1,4.39,.69,.34,.12);
      }
    }
  }
  return {cottage,finish,harvest:true};
}

export function harvestHall(group,H){
  const kit=workshop(group,'Great Harvest Hall');
  const {box,frame,put,beam,disc,finish}=kit;
  const y=H(0,-48);
  frame(0,y,-48);
  box(0xecc687,0,4.62,0,25.9,10.64,15.8);
  box(0x916d50,0,.14,0,26.04,2.06,16);
  roof(kit,9.88,14.4,9,7.8,0xe7a633);
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=s*(4.6+i*3.17);
      for(const h of [3.02,7.09])windowBox(kit,x,h,7.94,sage);
      box(oak,x+s*1.48,5,8,.38,10,.37);
      beam(oak,[x+s*1.48,9.48,8.2],[x,8.16,8.2],.159);
      for(const h of [2.8,6.82]){
        box(oak,s*13,h,(i-1)*4,.24,2.78,2.02);
        put('window',0xffce73,s*13.14,h,(i-1)*4,.06,2.52,1.8);
        box(oak,s*13.2,h,(i-1)*4,.13,2.6,.126);
      }
    }
    box(oak,s*2.47,5,8,.416,10,.46);
    beam(oak,[s*12.79,9.99,8.03],[0,17.28,8.03],.29);
    for(let j=0;j<6;j++)box(j%2?honey:sage,s*2.45,8.31-j*.54,8.4,.94,.54,.084);
  }
  for(const h of [1.2,5.02,9.88])box(oak,0,h,7.98,26,.32,.33);
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    put('leaf',j%2?0xffce4a:0xdf8129,Math.sin(a)*1.89,12.57+Math.cos(a)*1.89,8.15,.38,1.075,.28,0,0,-a);
  }
  put('rim',oak,0,12.57,8.27,1.24,1.24,1.24);
  put('pane',0xffbf48,0,12.57,8.22,1.17,.17,1.17,0,Math.PI/2);
  disc(oak,0,17.8,0,1.71,2.96);
  disc(0xffc56a,0,18.83,0,1.77,1.58,'pane');
  for(let i=0;i<8;i++)disc(oak,1.77*Math.sin(i*Math.PI/4),18.83,1.77*Math.cos(i*Math.PI/4),.133,1.79);
  for(let k=0;k<4;k++)disc(k%2?0xefbb4b:0xd29030,0,19.87+k*.81,0,2.69-k*.633,1.22,k===3?'tip':'skirt');
  disc(honey,0,22.85,0,.19,1.56);
  frame(0,y,-39.95,0,1.93);
  entry(kit,0,sage);
  finish();
}

export function countryside(group,H,hash,lane){
  const kit=workshop(group,'Harvest meadows');
  const {put,beam,finish}=kit;
  function tree(x,z,size,i,fruit){
    const palette=[[0x496629,0x759439,0xb0ba49],[0x975024,0xe58923,0xffbf38],[0x706c24,0xc19c29,0xffdb56]][fruit?0:i%3];
    kit.frame(x,H(x,z),z,i*2.4,size);
    kit.disc(oak,0,.89,0,.37,2.24,'skirt');
    beam(oak,[0,1.45,0],[.29,3.77,.19],.22);
    for(let k=0;k<6;k++){
      const a=k*2.4,c=Math.cos(a),d=Math.sin(a),h=2.98+k*.315,r=1.56-k*.18;
      beam(oak,[0,.51,0],[c*.97,-.05,d*.97],.154);
      beam(pine,[.09,1.52+k*.26,0],[c*r,h,d*r],.129);
      put('rock',palette[0],c*r,h,d*r,1.26,.97,1.24,a);
      for(let n=-1;n<=1;n++){
        const u=c*r+.68*Math.cos(a+n*1.47),v=d*r+.68*Math.sin(a+n*1.47);
        put('rock',palette[n===0?2:1],u,h+.59-.26*n,v,.91,.81,.94,a+n);
        if(fruit){
          put('rock',k%2?0xd9371a:0xffaa20,u,h-.653,v,.174,.192,.18);
          put('leaf',0x94b32c,u+.08,h-.466,v,.127,.052,.063,a,0,.46);
        }
      }
    }
    kit.frame();
  }
  for(let i=0;i<70;i++){
    const a=i*Math.PI/35,r=128*(.92+hash(i,3)*.12);
    tree(r*Math.cos(a),r*Math.sin(a),2.65+hash(i,6)*1.41,i,false);
  }
  for(const x of [-16,-10,-4]){
    kit.frame(x,H(x,-20),-20);
    for(const s of sides){
      kit.box(pine,0,.18,s*1.69,4.72,.37,.13);
      kit.box(oak,s*2.29,.18,0,.14,.37,3.4);
      for(const u of sides)kit.box(oak,2.29*s,.24,1.66*u,.21,.49,.21);
    }
    for(let i=-1;i<=1;i++)put('rock',0x73452a,1.29*i,.245,0,.58,.096,1.61);
  }
  kit.frame();
  for(const [cx,cz] of [[-50,10],[-30,36],[40,15],[52,40],[-18,49],[29,52],[-35,-39],[32,-49]]){
    for(let i=0;i<560;i++){
      const x=cx+22*(hash(i,cx)-.5),z=cz+16*(hash(i,cz)-.5);
      if(lane(x,z)<2.48||Math.abs(Math.hypot(x,z)-62)<2.5)continue;
      const y=H(x,z),h=1.03+.61*hash(x,z)+.13*Math.sin(.67*x+z);
      const tilt=.17*Math.sin(z*.74)+.1;
      beam(0xb79236,[x,y-.13,z],[x+tilt,y+h,z],.026);
      put('leaf',i%2?0xffcc4a:0xe9a936,x+tilt,y+h,z,.102,.332,.093,0,0,-tilt);
      for(let n=0;n<4;n++){
        const s=n%2?1:-1;
        put('leaf',n%2?0xffda68:0xf6b837,x+tilt+s*.084,y+h-.18+n*.095,z,.055,.126,.057,0,0,-s*.62);
      }
      put('leaf',0xa39c39,x-.116,y+h*.52,z,.066,.37,.069,0,0,.51);
    }
  }
  for(const [cx,cz] of [[9,54],[-11,22],[19,26],[-53,-6],[39,-14],[-25,65]]){
    for(let j=0;j<64;j++){
      const x=cx+14*(hash(j,cx)-.5),z=cz+11*(hash(j,cz)-.5);
      if(lane(x,z)>2.71&&Math.abs(Math.hypot(x,z)-62)>2.4)
        sunflower(kit,x,H(x,z)-.1,z,1.28+hash(x,z)*.91,hash(z,x)*2-1);
    }
  }
  for(const [cx,cz] of [[-21,8],[20,40],[39,-34],[-55,44]]){
    for(let i=0;i<12;i++){
      const x=cx+(i%4-1.5)*5.7,z=cz+(Math.floor(i/4)-1)*6;
      if(lane(x,z)<3||Math.abs(Math.hypot(x,z)-62)<3||Math.hypot(x+46,z-44)<9)continue;
      tree(x,z,.83+.28*hash(x,z),i,true);
    }
  }
  for(let i=0;i<1700;i++){
    const a=i*2.4,r=7+95*hash(i,7),x=r*Math.sin(a),z=r*Math.cos(a);
    if((Math.abs(x+10)<9&&Math.abs(z+20)<2)||lane(x,z)<2.12||Math.hypot(x+8,z-31)<5)continue;
    const y=H(x,z);
    put('leaf',0x769439,x,y+.17,z,.12,.32,.092,a,0,.33);
    if(i%3===0){
      beam(sage,[x,y,z],[x,y+.48,z],.017);
      for(let j=0;j<6;j++){
        const b=j*Math.PI/3;
        put('rock',[0xffedb2,0xd65234,0xaf83da][i%7%3],x+.123*Math.cos(b),y+.48,z+.123*Math.sin(b),.071,.058,.116,-b+Math.PI/2);
      }
      put('rock',honey,x,y+.5,z,.084,.068,.084);
    }
  }
  finish();
}

export function address(x,z,depth,name,face=Math.atan2(-x,-z)){
  const at=d=>({x:x+Math.sin(face)*d,z:z+Math.cos(face)*d,face});
  return {...at(depth+.74),name,key:"room:"+name,back:at(depth+2.1)};
}

export function harvestRoom(name,index=0){
  const hall=name==="Great Harvest Hall",mill=name==="First Windmill",barn=name==="Clover Dairy";
  const accent=shutters[index%6];
  return {name,kind:"study",wall:flax,rug:accent,floor:0x99623d,radius:hall?11:6.5,
    decorate(group,solid){
      const kit=workshop(group,name);
      const {box,put,disc,finish}=kit;
      const block=(x,z,r)=>solid.push({x,z,r});
      function table(x,z){
        disc(oak,x,.51,z,.24,.98);
        disc(pine,x,1,z,1.17,.15);
        disc(flax,x,1.1,z,.62,.09);
        for(let i=0;i<6;i++)put('rock',i%2?0xb43723:0xf7b835,x+.34*Math.sin(i),1.28,z+.34*Math.cos(i),.19,.2,.19);
        block(x,z,1.29);
      }
      if(hall){
        for(const s of sides){
          box(oak,s*4.39,.88,0,2.18,.29,12);
          box(0xab3932,s*4.39,1.04,0,.75,.05,12.1);
          for(const z of [-5,-3,-1,1,3,5]){
            block(s*4.39,z,1.37);
            box(pine,s*4.39,.42,z,1.72,.83,.22);
            disc(flax,s*3.66,1.075,z,.29,.07);
            put('rock',honey,s*4.45,1.24,z,.41,.21,.32);
            disc(oak,s*7,2.36,z,.21,4.72);
            put('lantern',0xffc466,s*6.71,2.42,z,.21,.4,.21);
            block(s*7,z,.44);
          }
        }
        table(0,-7.5);
      }else if(name==="Time Trials Lodge"){
        for(const s of sides){
          table(3.68*s,.46);
          box(sage,s*2.29,2.52,-5.11,1.38,3.04,.12);
          for(const y of [1.38,3.61])box(honey,s*2.29,y,-5.02,1.4,.22,.08);
        }
        for(let j=-1;j<=1;j++){
          const h=1.68-Math.abs(j)*.59;
          box(oak,j*1.39,h*.5,-3.65,1.35,h,1.17);
          block(j*1.39,-3.65,.82);
          disc(honey,j*1.39,h+.13,-3.65,.31,.26);
          put('skirt',honey,j*1.39,h+.58,-3.65,.46,.66,.46,0,Math.PI);
        }
      }else if(mill||barn){
        for(const s of sides)for(let k=0;k<4;k++){
          const x=3.98*s,z=k*1.59-2.61;
          block(x,z,.99);
          if(mill){
            put('rock',flax,x,.72,z,.84,1.08,.78);
            disc(oak,x,1.49,z,.29,.12);
          }else{
            box(honey,x,.49,z,1.72,.98,1.46);
            disc(0x8a9996,x,1.42,z,.39,.84);
            disc(flax,x,1.84,z,.42,.09);
          }
        }
        if(mill)for(const r of [1.92,1.49,.44])put('rim',oak,0,2.18,-5.63,r,r,r);
        else table(0,-3.86);
      }else{
        const s=index%2?1:-1;
        box(oak,3.89*s,.34,-.82,2.02,.68,3.82);
        box(flax,3.89*s,.78,-.82,2,.34,3.78);
        box(accent,3.89*s,1,-.28,2.06,.22,2.74);
        for(const z of [-1.91,.16])block(3.89*s,z,1.2);
        for(const z of [.4,.68])box(honey,3.89*s,1.123,z,2.09,.03,.13);
        put('rock',0xfff5d4,3.89*s,1.1,-2.11,.88,.24,.45);
        table(-3.49*s,-.46);
        box(0x805343,0,1.18,-5.37,2.88,2.39,1.09);
        box(0x3d241c,0,.94,-4.78,2.15,1.79,.13);
        box(oak,0,2.4,-5.29,3.29,.21,1.51);
        block(0,-5.17,1.45);
        for(let j=-2;j<=2;j++)put('lantern',j%2?0xfe7c23:0xffcd59,j*.31,.59,-4.57,.291,.81-.16*Math.abs(j),.19);
        for(const side of sides)disc(accent,side*.99,2.82,-4.92,.23,.65,'skirt');
        sunflower(kit,.99,2.98,-4.92,.69,0);
      }
      finish();
    }};
}

export function wares(name){
  return (group,solid)=>{
    const {box,put,disc,finish}=workshop(group,name);
    for(const s of sides){
      const x=s*3.93;
      solid.push({x,z:-2.93,r:1.1});
      for(const u of [-.98,.98])box(oak,x+u,1.44,-3.05,.12,2.89,.72);
      for(let j=0;j<3;j++){
        const y=j*.83+.51;
        box(pine,x,y,-3.05,2.12,.11,.79);
        for(let k=-1;k<=1;k++){
          const u=x+k*.56;
          if(name.includes("Dye"))disc(shutters[(j*3+k+1)%6],u,y+.39,-3,.231,.65);
          else if(name.includes("Stable"))box(honey,u,y+.33,-3,.54,.51,.59);
          else if(name.includes("Bakery"))put('rock',0xd58133,u,y+.23,-3,.264,.195,.34);
          else{
            disc([0xa13b27,honey,sage][(k+1+j)%3],u,y+.32,-3,.226,.51);
            disc(flax,u,y+.59,-3,.241,.087);
          }
        }
      }
    }
    finish();
  };
}
