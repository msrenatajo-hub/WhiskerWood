import {settingValue} from './settings.js';
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {workshop} from './sceneryKit.js';

// Only the mountain scenery participates in the second, low resolution pass.
const mirrorLayer=29;
export function iceMirror(group,surface,level){
  const mirror=new Reflector(surface,{textureWidth:512,textureHeight:384,multisample:0});
  mirror.camera.layers.set(mirrorLayer);
  mirror.rotation.x=-Math.PI/2;
  mirror.position.set(36,level+.088,-24);
  mirror.material.transparent=true;
  mirror.material.depthWrite=false;
  mirror.renderOrder=-2;
  const shader=mirror.material;
  shader.vertexShader='varying vec2 icePos;\n'+shader.vertexShader.replace('vUv =','icePos = position.xy; vUv =');
  shader.fragmentShader='varying vec2 icePos;\n'+shader.fragmentShader.replace(
    'vec4( blendOverlay( base.rgb, color ), 1.0 )',
    'vec4(base.rgb * vec3(.75,.94,1.),color.r * .57 * (1.0-smoothstep(10.,14.4,length(icePos))))');
  const reflect=mirror.onBeforeRender;
  const lights=[];
  mirror.onBeforeRender=function(renderer,scene,camera,...args){
    // ⚙️ (no reflection with Water on Low: it draws the mountains a second time)
    const d=settingValue('water')==='High'?camera.position.distanceTo(this.position):1e9;
    shader.uniforms.color.value.setScalar(1-T.MathUtils.smoothstep(d,45,65));
    if(d>=65)return;
    scene.traverseVisible(o=>{
      if((o.isDirectionalLight||o.isHemisphereLight||o.isAmbientLight)&&!o.layers.isEnabled(mirrorLayer)){
        lights.push(o);o.layers.enable(mirrorLayer);
      }
    });
    const background=scene.background;
    if(!background&&scene.fog)scene.background=scene.fog.color;
    try{reflect.call(this,renderer,scene,camera,...args)}
    finally{scene.background=background;for(const o of lights)o.layers.disable(mirrorLayer);lights.length=0}
  };
  group.add(mirror);
}

export function skyFalls(group,H,hash,live){
  const sky=new T.Group();
  group.add(sky);
  const {frame,put,beam,finish}=workshop(sky,'Icefall');
  // Fluted columns splay as they descend the north escarpment.
  for(let i=-16;i<=16;i++){
    const u=i/16,s=hash(i,4),w=.46+s*.49;
    const x=40+u*10,z=-111-3*u*u+s*2;
    const top=56.3+1.2*s;
    const bend=[x,47+s*3,z+1.45];
    const toe=[x+u*4,29+s*4,z+6+s*3];
    const color=[0x6bcbe8,0x8cdef9,0xb3f5ff,0x529bce][Math.abs(i)%4];
    beam(color,[x,top,z-5],bend,w);
    beam(color,bend,toe,w*1.14);
    beam(0xd9ffff,[x,47+s*3,z+2.17],[toe[0],toe[1]+2,toe[2]+.72],w*.19);
    put('rock',0xf0fbff,x,top,z-4,1.74,.85,1.94);
    put('rock',0xd9f6ff,toe[0],toe[1]-1,toe[2],2.1,3.56,2.25);
  }
  for(const s of [-1,1]){
    for(let j=0;j<9;j++){
      const x=40+s*(13+j*1.43),z=-106+hash(s,j)*5,h=8+hash(j,s)*14;
      put('rock',0x51678a,x,28,z,5.8,h,6.4);
      put('rock',0xeefaff,x,28+h*.8,z,5.28,h*.3,5.1);
      put('leaf',0x93deed,x,32+h*.35,z+4,1.29,h*.6,1.4,0,0,-s*.22);
    }
  }
  // Wind-shaped, frost-covered branches on opposite banks.
  for(const [x,z,size,side] of [[22,-16,.93,1],[49,-32,1.13,-1],[23,-34,.66,1]]){
    frame(x,H(x,z)-.26,z,0,size);
    const b=[side*.54,3.38,0],c=[side*.25,5.54,-.36];
    beam(0x473f54,[0,0,0],b,.44);
    beam(0x62566a,b,c,.31);
    for(let j=0;j<10;j++){
      const a=j*2.4,r=3.5-j*.19;
      const start=j<4?b:c;
      const mid=[r*.6*Math.sin(a)+.48*side,4.95+j*.36,r*.55*Math.cos(a)];
      const end=[r*Math.sin(a)+side,5.47+j*.37,r*Math.cos(a)];
      beam(0x685f76,start,mid,.17);
      beam(0x807c92,mid,end,.104);
      for(let k=0;k<5;k++){
        const t=k*.2,px=T.MathUtils.lerp(mid[0],end[0],t),pz=T.MathUtils.lerp(mid[2],end[2],t);
        const py=mid[1]+t*.52,dx=Math.sin(a+k*2)*.94,dz=Math.cos(a+k*2)*.91;
        beam(0xa5bdd9,[px,py,pz],[px+dx,py+.68,pz+dz],.058);
        put('rock',k%2?0xe0f3ff:0xf4fbff,px+dx,py+.74,pz+dz,.87,.38,.79,a);
        if(k%2)put('tip',0x9cdff7,px+dx,py+.14,pz+dz,.078,.78+hash(k,j),.078,0,Math.PI);
      }
    }
  }
  finish();
  const stars=[];
  for(let i=0;i<1500;i++){
    const a=i*2.4,h=.06+hash(i,43)*.93,r=258*Math.sqrt(1-h*h);
    stars.push(Math.sin(a)*r,258*h,Math.cos(a)*r);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  const dust=new T.Points(geo,new T.PointsMaterial({color:0xd9faff,size:.51,transparent:true,fog:false,depthWrite:false}));
  sky.add(dust);
  const moon=new T.Mesh(new T.CircleGeometry(10,64),new T.MeshBasicMaterial({color:0xfff5dd,fog:false,transparent:true,depthWrite:false}));
  moon.position.set(-30,112,-203);
  sky.add(moon);
  const haloCanvas=document.createElement('canvas');
  haloCanvas.width=haloCanvas.height=128;
  const ctx=haloCanvas.getContext('2d');
  const radial=ctx.createRadialGradient(64,64,0,64,64,64);
  radial.addColorStop(0,'#ffffffff');radial.addColorStop(.25,'#cef8ffa0');radial.addColorStop(1,'#90bbff00');
  ctx.fillStyle=radial;ctx.fillRect(0,0,128,128);
  const glowMap=new T.CanvasTexture(haloCanvas);
  const halos=[];
  function haze(x,y,z,w,h,color,strength){
    const light=new T.Sprite(new T.SpriteMaterial({map:glowMap,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
    light.position.set(x,y,z);light.scale.set(w,h,1);sky.add(light);halos.push([light,strength]);
  }
  haze(-30,112,-203,78,78,0xa7ddff,.69);
  haze(40,39,-99,28,39,0x33dfff,.31);
  haze(40,33,-98,45,10,0x8ddfff,.29);
  haze(48,121,-147,19,19,0xffdb89,.65);
  // Sunlit cloud bands and a warm horizon, also visible in the lake.
  const time={value:0},night={value:0};
  const daylight=new T.Mesh(new T.SphereGeometry(315,48,24),new T.ShaderMaterial({
    uniforms:{time,night},side:T.BackSide,depthWrite:false,transparent:true,
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
      uniform float night,time;
      float hash2(vec2 p){return fract(sin(dot(p,vec2(21.5,47.1)))*7123.4);}
      float noise(vec2 p){
        vec2 a=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash2(a),hash2(a+vec2(1,0)),f.x),
                   mix(hash2(a+vec2(0,1)),hash2(a+1.),f.x),f.y);
      }
      void main(){
        vec3 v=normalize(dir);
        float y=max(0.,v.y);
        vec3 c=mix(vec3(1.,.84,.66),vec3(.10,.39,.82),smoothstep(.04,.65,y));
        vec2 p=v.xz/(.11+y)*3.8+vec2(time*.017,0.);
        float n=noise(p)*.64+.26*noise(p*2.7)+.1*noise(p*6.1);
        c=mix(c,vec3(1.,.94,.86),.76*smoothstep(.52,.78,n)*smoothstep(.05,.27,y));
        float d=length(v-normalize(vec3(-.34,.44,-1.)));
        c+=vec3(1.,.74,.37)*(.68*exp(-7.*d)+1.6*(1.-smoothstep(.046,.052,d)));
        gl_FragColor=vec4(c,1.-night);
        #include <colorspace_fragment>
      }`
  }));
  daylight.renderOrder=-10;
  sky.add(daylight);
  let veil;

  for(let i=0;i<2;i++){
    const curtain=new T.Mesh(new T.PlaneGeometry(590,146),new T.ShaderMaterial({
      uniforms:{time,night,phase:{value:i*3.2}},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 v;
      uniform float time,night,phase;
      void main(){
        float x=v.x*19.+phase,t=time*.19;
        float fold=sin(x*1.8+t)*.095+sin(x*.71-t)*.15+.045*cos(x*3.1+t);
        float y=v.y-.32-fold;
        float ray=.68+.22*sin(83.*x+8.*fold+t)+.1*sin(191.*x+t*2.);
        float a=smoothstep(-.05,.02,y)*exp(-max(y,0.)*6.)*ray;
        vec3 hue=mix(vec3(.035,.95,.61),vec3(.39,.12,.98),smoothstep(.01,.32,y+.09*sin(x+t)));
        gl_FragColor=vec4(hue,night*a*.84);
      }`
    }));
    curtain.position.set(0,114+i*17,-227+i*24);
    sky.add(curtain);
    if(i===0){veil=curtain;veil.material.opacity=0}
  }
  group.traverse(o=>{
    if(o.isInstancedMesh||o.name==="Town terrain")o.layers.enable(mirrorLayer);
  });
  sky.traverse(o=>o.layers.enable(mirrorLayer));
  live.push(t=>{
    night.value=veil.material.opacity;time.value=t;
    daylight.visible=night.value<.999;
    moon.material.opacity=night.value;
    for(const [o,strength] of halos)o.material.opacity=night.value*strength;
    dust.material.opacity=night.value*(.82+.12*Math.sin(t));
  });
  return veil;
}
