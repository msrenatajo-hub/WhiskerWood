import * as T from 'three';
import {workshop} from './sceneryKit.js';
import {motif} from './silverMarket.js';
import {poolVolume} from './livingWater.js';

export function silverveil(group,H,live,hash){
  const w=workshop(group,'Silverveil',{dome:new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2)});
  const {put,box,disc,beam,frame}=w;
  const gold=0xeab578,pearl=0xd6dcff,ink=0x272357,iris=0x7165ab,ice=0x7efaff,rose=0xff98dd;
  const tau=2*Math.PI,time={value:0};
  const pos=(a,r,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
  const mesh=(geo,color,x,y,z)=>{
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    m.position.set(x,y,z);group.add(m);return m;
  };
  // One additive atlas for crystal bloom, fireflies and drifting stars.
  const bytes=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const d=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    bytes.set([255,255,255,255*Math.max(0,1-d)**3],4*i);
  }
  const map=new T.DataTexture(bytes,64,64);map.needsUpdate=true;
  function glow(x,y,z,size,color){
    const s=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    s.position.set(x,y,z);s.scale.setScalar(size);group.add(s);return s;
  }
  const sky=new T.Mesh(new T.SphereGeometry(700,48,32),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{time},
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader:`varying vec3 dir;uniform float time;
    void main(){
      vec3 d=normalize(dir);
      float a=atan(d.x,d.z),h=d.y;
      vec3 c=mix(vec3(.155,.066,.37),vec3(.004,.006,.052),smoothstep(-.04,.56,h));
      for(int j=0;j<3;j++){
        float i=float(j),t=time*.13+i*2.;
        float ridge=.29+i*.075+.072*sin(4.*a+t)+.04*sin(9.*a-t);
        float v=h-ridge;
        float folds=.6+.22*sin(43.*a+t)+.18*sin(111.*a+2.*t);
        c+=mix(vec3(.015,.64,.6),vec3(.48,.064,.58),.5+.5*sin(a*3.+t))
          *folds*exp(-abs(v)*(v<0.?65.:12.));
      }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }));
  sky.frustumCulled=false;sky.renderOrder=-5;group.add(sky);
  const stars=[],dust=[];
  for(let i=0;i<4300;i++){
    const a=i*2.4,h=hash(i,31);
    stars.push(...pos(a,330*Math.sqrt(1-h*h),330*h));
    if(i<1550){
      const [x,,z]=pos(a,106*hash(i,23),0);
      dust.push(x,H(x,z)+.55+hash(i,5)**2*13,z);
    }
  }
  function points(coords,size,color){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    const p=new T.Points(g,new T.PointsMaterial({map,color,size,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
    group.add(p);return p;
  }
  const heavens=points(stars,2.8,0xffedff),flies=points(dust,.46,ice);
  const pool=new T.Mesh(poolVolume(15.85,1.4),new T.ShaderMaterial({
    uniforms:{time},side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`uniform float time;varying vec3 p;
      void main(){p=position;p.y+=.046*sin(length(p.xz)*3.-time*2.)+.024*sin(p.z*5.+time);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float time;varying vec3 p;
      void main(){
        float r=length(p.xz),a=atan(p.x,p.z);
        float wave=.5+.5*sin(r*3.7-time*2.+.48*sin(p.x*2.+time)+.37*sin(p.z*4.));
        vec3 c=mix(vec3(.008,.04,.23),vec3(.12,.018,.32),.5+.5*cos(4.*a+r*.4+time*.4));
        c+=vec3(.02,.55,.74)*(pow(wave,8.)*.48+smoothstep(13.,16.,r)+exp(-r*.44));
        c+=vec3(.77,.65,1.)*pow(max(0.,sin(8.*p.z+time)*cos(p.x*3.+time)),14.);
        gl_FragColor=vec4(c,.81);
        #include <colorspace_fragment>
      }`
  }));
  pool.position.y=-.09;group.add(pool);
  // Inlaid paths lead between the waystone, mirrors and northern dome.
  for(let i=0;i<176;i++){
    const a=tau*i/176;
    frame(...pos(a,16.73,.026),a);
    box(i%2?iris:ink,0,0,0,.584,.07,1.58);
    for(const s of [-1,1])put('window',s<0?ice:gold,0,.046,s*.71,.61,.012,.045);
    if(!(i%4))put('lantern',pearl,0,.072,0,.13,.04,.29);
  }
  for(const s of [-1,1])for(let i=18;i<71;i++){
    const y=H(0,s*i);
    frame(0,y+.028,s*i);
    box(i%2?0x514e84:0x444376,0,0,0,5,.06,.98);
    for(const d of [-1,1]){
      put('window',gold,d*2.31,.04,0,.045,.012,1);
      if(i%4===0)put('lantern',ice,d*2,.06,0,.12,.05,.28);
    }
  }
  frame();
  let crescent;
  motif((...args)=>crescent=mesh(...args),0,7.6,0,3.75,true,0xffedbc);
  motif(mesh,1.4,7.9,0,1,false,ice);
  const aura=glow(0,7.8,0,21,0x8b80ff);
  const rings=[0,1].map(i=>{
    const m=mesh(new T.TorusGeometry(5.2+i*.67,.033,6,100),i?ice:gold,0,7.6,0);
    m.rotation.x=.7+i;return m;
  });
  function tower(x,y,z,r,h){
    frame(x,y,z);
    disc(ink,0,h*.5,0,r,h);
    for(const f of [.07,.66,.95])disc(gold,0,h*f,0,r*1.08,.19);
    put('dome',iris,0,h,0,r*1.14,r*1.28,r*1.14);
    put('tip',gold,0,h+r*1.65,0,r*.23,r*1.33,r*.23);
    put('lantern',ice,0,h+r*2.34,0,.19,.49,.19);
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      put('window',j%3?0xb4edff:0xffce95,...pos(a,r,.46*h),r*.23,h*.34,.06,a);
      beam(gold,pos(a,r*1.14,h),pos(a,r*.78,h+.93*r),.064);
      beam(gold,pos(a,r*.78,h+.93*r),[0,h+1.29*r,0],.064);
    }
    frame();
  }
  tower(0,0,-58,8.5,10);
  for(const x of [-6,6])tower(x,0,-54,2.55,13);
  for(const x of [-3.1,3.1])tower(x,0,-51,1.23,8);
  motif(mesh,0,23,-58,2.3,true,0xffe2ad);
  glow(0,23,-58,17,0xaf8aff);
  // Tall lancet arches spring between existing column footprints.
  for(let i=0;i<16;i++){
    const a=(i+.5)*tau/16,x=30*Math.cos(a),z=30*Math.sin(a);
    frame(x,0,z);
    for(const y of [.26,.68,7.76,8.16])disc(y<1?iris:gold,0,y,0,1.32,.32);
    put('tip',ink,0,9.8,0,1.43,3.16,1.43);
    put('lantern',i%2?ice:rose,0,11.64,0,.27,.72,.27);
    frame();
    for(let j=0;j<14;j++){
      const at=k=>{const f=k/14,b=a+f*tau/16;return [30*Math.cos(b),7.8+4*Math.sin(Math.PI*f)**.68,30*Math.sin(b)]};
      const p=at(j),q=at(j+1);
      beam(iris,p,q,.39);
      p[1]-=.36;q[1]-=.36;beam(i%2?0xa0cdec:0xc99fe7,p,q,.071);
    }
    const b=a+tau/32,u=30*Math.cos(b),v=30*Math.sin(b);
    beam(gold,[u,11.6,v],[u,9,v],.033);
    put('lantern',0xffdd98,u,8.66,v,.31,.62,.31);
    glow(u,8.66,v,5,0xffac55);
  }
  // Fluted star crystals light the path without adding point lights.
  for(const side of [-1,1])for(const z of [-40,-24,24,38,52,64]){
    const x=side*3.75,y=H(x,z);
    frame(x,y,z);
    disc(ink,0,.13,0,.55,.28);
    disc(gold,0,.29,0,.49,.064);
    for(let j=-1;j<=1;j++){
      const h=j===0?1.17:.52;
      put('leaf',j?iris:0x4e94b6,j*.26,.29+h/2,0,.245,h*.59,.245,0,0,-j*.44);
      put('lantern',j?rose:ice,j*.31,.32+h*.79,0,.116,.21,.116);
    }
    glow(x,y+1.22,z,3.2,ice);
  }
  frame();
  // Cascading silver willows on the outer terraces.
  for(let i=0;i<40;i++){
    const a=i*2.4,r=112+hash(i,12)*4;
    const [x,,z]=pos(a,r,0);
    frame(x,H(x,z),z,a,.7+.5*hash(i,7));
    disc(iris,0,5,0,.43,10);
    for(let j=0;j<8;j++){
      const b=j*tau/8,h=8+hash(i,j)*5;
      beam(iris,[0,5,0],pos(b,3.6,h),.24);
      put('rock',j%2?0x758bdd:0xb688dc,...pos(b,3.6,h),3,1.78,2.6);
      const drop=2+hash(j,i)*5;
      beam(0x879dff,pos(b,5,h),pos(b,5,h-drop),.044);
      put('lantern',j%2?rose:ice,...pos(b,5,h-drop),.11,.29,.11);
    }
  }
  for(let i=0;i<420;i++){
    const a=i*2.4,r=17.9+hash(i,12)**2*63;
    const [x,,z]=pos(a,r,0);
    if(Math.abs(x)<4||Math.abs(z)<3||Math.abs(r-40)<2||Math.abs(r-30)<2)continue;
    frame(x,H(x,z),z,a);
    for(let j=-2;j<=2;j++){
      const h=.18+hash(i,j)*.44;
      put('leaf',0x438986,j*.23,h*.34,0,.13,h*.64,.12,0,0,-j*.36);
      put('lantern',i%3?0x90e9ff:rose,j*.28,h,0,.078,.14,.078);
    }
  }
  frame();
  live.push(t=>{
    time.value=t;heavens.rotation.y=t*.002;
    flies.rotation.y=.009*Math.sin(t*.31);flies.position.y=.39*Math.sin(t*.8);
    flies.material.opacity=.72+.24*Math.sin(t*1.7);
    crescent.position.y=7.6+.28*Math.sin(t*.82);aura.scale.setScalar(21+2*Math.sin(t*.82));
    rings.forEach((m,i)=>m.rotation.y=t*(i?-.18:.13));
  });
  return {tower,finish:w.finish};
}
