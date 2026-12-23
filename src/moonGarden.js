import * as T from 'three';
import {workshop} from './sceneryKit.js';

const silver=0xb2e4fe,indigo=0x242447,gold=0xd89e51,mint=0x78ffeb,amber=0xffd486;
export function moonGarden(g,H,brook,door,pool,time){
  const {put,beam,disc,box,finish}=workshop(g,'Moonwell');
  const tau=2*Math.PI,base=door.doorY;
  const inlay=new T.Group();
  inlay.position.y=base;
  g.add(inlay);door.parts.push(inlay);
  const trim=workshop(inlay,'Moon dial');
  trim.put('round',indigo,0,6.2,111.16,2.59,.21,2.59,0,Math.PI/2);
  trim.put('rim',gold,0,6.2,111,2.45,2.45,1.25);
  for(let i=0;i<32;i++){
    const a=i*tau/32;
    trim.put('window',i%4?silver:amber,2.15*Math.sin(a),6.2+2.15*Math.cos(a),110.91,.072,i%4?.16:.36,.09,0,0,-a);
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const u=s*(3.85+j*.85),h=9.5-j*1.52;
      disc(indigo,u,base+h/2,112,h*.081,h);
      for(const t of [.08,.81,.97])disc(gold,u,base+h*t,112,h*.089,.16);
      put('leaf',silver,u,base+h+.61,112,.52,1.16,.52);
      put('window',mint,u,base+h*.46,112-h*.083,.088,h*.61,.08);
    }
    for(let j=0;j<18;j++){
      const a=j/18*Math.PI/2;
      const u=s*4.6*Math.cos(a),y=base+6.8+4.47*Math.sin(a);
      box(j%2?0x414269:0x303658,u,y,111.98,1.16,.44,1.62,0,0,s*a);
      put('rock',gold,u,y,111.11,.16,.15,.13);
      if(j%3===1)put('lantern',mint,u,y,110.99,.08,.1,.08);
    }
    trim.beam(gold,[s*2.57,.2,110.94],[s*2.57,5.82,110.94],.075);
    trim.beam(gold,[s*2.57,1.2,110.94],[0,3.82,110.94],.075);
  }
  trim.finish();
  put('leaf',gold,0,base+11.23,111.6,.94,1.46,.84);
  put('lantern',silver,0,base+11.23,111,.34,.7,.34);
  // Lanterns along the aisle leave gaps at the journal and the stairs.
  for(let i=0;i<21;i++){
    const z=85+i;
    for(let j=-1;j<=1;j++){
      const x=j*1.05+.24*Math.sin(i*.44);
      put('round',[0x454962,0x353c56,0x4f5265][(i+j+3)%3],x,H(x,z)-.014,z,.62,.17,.56,i*.47);
    }
    if(i%3===1)put('window',silver,.24*Math.sin(i*.44),H(0,z)+.099,z,.145,.035,.145,.785);
  }
  for(const s of [-1,1])for(const z of [87,92,99,105]){
    const x=s*2.47,y=H(x,z),h=z===105?1.75:1;
    disc(indigo,x,y+h/2,z,.38,h,'skirt');
    disc(gold,x,y+h,z,.34,.12);
    put('lantern',amber,x,y+h+.31,z,.225,.37,.225);
    disc(gold,x,y+h+.69,z,.31,.28,'tip');
    for(const dx of [-.24,.24])disc(gold,x+dx,y+h+.32,z,.03,.63);
  }
  function bloom(x,y,z,a,size){
    for(let n=0;n<7;n++){
      const b=a+n*tau/7;
      put('leaf',n%2?0x93dafa:0xcfafff,x+.24*size*Math.sin(b),y,z+.24*size*Math.cos(b),.11*size,.26*size,.09*size,b,1.08);
    }
    put('lantern',mint,x,y+.085*size,z,.119*size,.135*size,.119*size);
  }
  for(let i=0;i<128;i++){
    const z=85+i%24+.53*Math.sin(i*14),x=(i%2?1:-1)*(3.5+4.5*Math.sin(i*2.74)**2);
    if(Math.abs(x-brook(z))<1||Math.hypot(x-4.2,z-96)<1.96||Math.hypot(x+6,z-110)<3.28)continue;
    const y=H(x,z);
    put('rock',i%2?0x234657:0x204d51,x,y,z,.95,.26,.74);
    for(let n=0;n<8;n++){
      const a=n*2.4+i;
      put('leaf',n%2?0x287471:0x38638a,x+.33*Math.sin(a),y+.32,z+.33*Math.cos(a),.13,.56,.075,a,.95);
    }
    if(i%3===0)bloom(x,y+.57,z,i,1);
  }
  for(const s of [-1,1])for(let n=0;n<20;n++){
    const z=86+n*1.36,x=s*(7+Math.sin(n)*1.12),y=H(x,z);
    const len=4+3*Math.sin(n*7+s)**2;
    let last=[x,y+18,z];
    for(let j=0;j<17;j++){
      const p=[x+.36*Math.sin(j*.56+n),y+18-(18-len)*j/16,z+.34*Math.cos(j*.53)];
      beam(0x254350,last,p,.036);last=p;
      put('leaf',j%2?0x287579:0x345384,p[0]+.13*(j%2?1:-1),p[1],p[2],.16,.42,.12,n,.41,j%2?.55:-.55);
      if(j>9&&j%3===1)put('lantern',n%2?mint:0xc89fff,...p,.095,.19,.095);
    }
  }
  for(let i=0;i<14;i++){
    const a=i*2.4,x=-6+2.59*Math.sin(a),z=110+2.59*Math.cos(a);
    disc(0x206867,x,pool.position.y+.03,z,.39,.05);
    if(i%2)bloom(x,pool.position.y+.12,z,a,.69);
  }
  const water=pool.material;
  water.side=T.DoubleSide;
  water.onBeforeCompile=shader=>{
    shader.uniforms.moonTime=time;
    shader.vertexShader='varying vec3 moonP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n moonP=position;');
    shader.fragmentShader='uniform float moonTime; varying vec3 moonP;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      float d=length(moonP.xz);
      float wave=sin(10.*d-2.*moonTime+sin(4.*moonP.x+moonTime)*.55);
      float ripple=sin(moonP.x*12.+sin(moonP.y*14.+moonP.z*7.+moonTime));
      totalEmissiveRadiance=mix(vec3(.012,.085,.23),vec3(.028,.48,.51),.5+.36*wave+.14*ripple)
        +vec3(.36,.64,.77)*pow(max(0.,wave*ripple),6.);
    `);
  };
  finish();
}
