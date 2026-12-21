import * as T from 'three';
import reduced from './residentMeshes.json';
const crowdGeometry=new Map();
import sheet from './mosswhisker.json';
import turnaround from '../thistle-turnaround.png';

const portrait=new T.TextureLoader().load(turnaround);
portrait.colorSpace=T.SRGBColorSpace;
portrait.anisotropy=4;
const portraitParts=new Set(['facePaint','muzzlePaint','nosePaint']);

// Project the front drawing in local mesh coordinates, so the paint follows
// head rotation. Leave the eyelid area clear for the moving eye meshes.
// Head-local coordinates keep the fur continuous across separate meshes.
export function residentFurShader(shader,portraitFace=false){
  shader.vertexShader='varying vec3 headPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    headPoint=position/${unit};
  `);
  shader.fragmentShader=`
    varying vec3 headPoint;
    float coatLight(vec3 q){
      vec3 n=normalize((q-vec3(0.,80.,-10.))/vec3(91.,101.,94.));
      return .78+.36*n.y+.13*n.x+.09*n.z;
    }
  `+shader.fragmentShader;
  if(portraitFace!==true)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
    'diffuseColor.rgb*=coatLight(headPoint);');
}
function portraitShader(shader){
  const tint=this.userData.coatTint;
  if(tint){
    residentFurShader(shader,true);
    shader.uniforms.coatTint={value:tint};
    shader.fragmentShader='uniform vec3 coatTint;\n'+shader.fragmentShader;
  }
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
    vec2 p=vMapUv;
    float ax=abs(p.x);
    float socket=length(vec2((ax-44.0)/17.0,(p.y-261.0)/24.0));
    float lid=(1.0-smoothstep(.94,1.10,socket));
    if(p.y>261.0 && p.y<283.0 && ax>29.0 && ax<58.0)lid=1.0;
    vec2 texcoord=vec2((237.0+p.x)/1774.0,1.0-p.y/887.0);
    vec3 paint=texture2D(map,texcoord).rgb;
    // Remove the pale lines printed on the fur where real whiskers emerge.
    if(ax>34.0 && p.y>275.0 && p.y<329.0 && paint.b>.30){
      vec2 dy=vec2(0.0,2.0/887.0);
      vec3 above=texture2D(map,texcoord+dy).rgb;
      vec3 below=texture2D(map,texcoord-dy).rgb;
      if(above.b<paint.b)paint=above;
      if(below.b<paint.b)paint=below;
    }
    float edge=smoothstep(78.0,94.0,ax);
    vec3 fur=mix(paint,vColor.rgb,max(edge,lid));
    ${tint ? `
      // Preserve the original brow, smile, highlights and pale muzzle.
      float lightness=dot(fur,vec3(.299,.587,.114));
      float mask=1.-smoothstep(.46,.78,lightness);
      fur=mix(fur,coatTint*lightness/.407,mask);
      // Blend the cheek into the coat and tint the muzzle in warm ivory.
      float cheek=smoothstep(274.,308.,p.y+ax*.17);
      float bib=cheek*(1.-smoothstep(43.,97.,ax));
      vec3 cream=vec3(1.,.79,.53)*clamp(lightness*1.47,.12,1.);
      fur=mix(fur,cream,bib*.52);
      float blush=length(vec2((ax-66.)/23.,(p.y-284.)/13.));
      fur=mix(fur,vec3(.93,.34,.20),.19*(1.-smoothstep(0.,1.,blush)));
      ${this.userData.hoodRaised?'':`
        float temple=smoothstep(65.,94.,ax)*(1.-smoothstep(268.,288.,p.y));
        float brow=smoothstep(182.,218.,p.y);
        fur=mix(coatTint*(.85+.11*p.x/95.),fur,brow*(1.-temple));
      `}
      float forward=smoothstep(27.,84.,headPoint.z);
      float side=smoothstep(60.,91.,ax);
      vec3 undercoat=coatTint*coatLight(headPoint);
      // Keep shadows from the frontal illustration off the side whisker pads.
      float pad=1.-smoothstep(38.,76.,abs(p.x));
      side=max(side,(1.-pad)*smoothstep(276.,288.,p.y));
      vec3 softCheek=mix(undercoat,vec3(.96,.74,.49)*coatLight(headPoint),.53*cheek);
      fur=mix(undercoat,mix(fur,softCheek,side),forward);
    ` : ''}
    diffuseColor.rgb*=fur;
  `).replace('#include <color_fragment>','');
}


// Preserve the original in-game height. Source coordinates match the turnaround.
const unit=.9/668;
const origin=[0,774,0];
const point=([x,y,z],[a,b,c]=origin)=>new T.Vector3(x-a,b-y,z-c).multiplyScalar(unit);

export function dressPlayer(root,head,legs,arms,tunic,hood,withPack,resident=false) {
  const materials={};
  const dyes={coat:tunic,hood,fur:{color:new T.Color(0xeae2d0)},cream:{color:new T.Color(0xf6f1e6)},cheek:{color:new T.Color(0xeae2d0)},chin:{color:new T.Color(0xf6f1e6)}};
  for(const [key,hex] of Object.entries(sheet.palette)){
    const leather=['boot','leather','flap','toe','cuff'].includes(key);
    const mat=new T.MeshStandardMaterial({
      color:'#'+hex,side:T.DoubleSide,flatShading:['gold','edge','welt','sole'].includes(key),
      roughness:key==='gold' ? .36 : leather ? .59 : .89,
      metalness:key==='gold' ? .48 : 0
    });
    // Use the colors transferred from the turnaround on the painted surfaces.
    if(key.endsWith('Paint')){
      materials[key]=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
      if(portraitParts.has(key)){
        materials[key].map=portrait;
        materials[key].onBeforeCompile=portraitShader;
      }
      if(key==='facePaint'||key==='muzzlePaint'){
        materials[key].userData.orig=key==='facePaint'?0xeae2d0:0xf6f1e6;
        materials[key].userData.natural=0xffffff;
      }
      continue;
    }
    if(['rose','inside'].includes(key))mat.emissive.copy(mat.color).multiplyScalar(.31);
    if(key==='chin')mat.emissive.copy(mat.color).multiplyScalar(.25);
    if(dyes[key]){
      mat.userData.orig=dyes[key].color.getHex();
      mat.userData.natural=mat.color.getHex();
    }
    materials[key]=mat;
  }
  if(resident){
    for(const [key,factor] of Object.entries({coat:1,hem:1.32,shade:.68,pants:.38}))
      materials[key].color.copy(tunic.color).multiplyScalar(factor);
    for(const [key,factor] of Object.entries({hood:1,rim:1.35,lining:.48}))
      materials[key].color.copy(hood.color).multiplyScalar(factor);
  }
  const pivots=new Map([[root,origin]]);
  function attach(name,parent,pivot,group=new T.Group()){
    group.name=name;
    pivots.set(group,pivot);
    group.position.copy(point(pivot,pivots.get(parent)));
    parent.add(group);
    for(const [key,[coords,idx,colors]] of Object.entries(resident && !name.startsWith('eye') ? {...sheet.parts[name],...reduced[name]} : sheet.parts[name])){
      const id=name+'/'+key;
      if(resident && crowdGeometry.has(id)){
        group.add(Object.assign(new T.Mesh(crowdGeometry.get(id),materials[key]),{name:key}));
        continue;
      }
      const positions=new Float32Array(coords.length);
      for(let i=0;i<coords.length;i+=3){
        positions[i]=(coords[i]-pivot[0])*unit;
        positions[i+1]=(pivot[1]-coords[i+1])*unit;
        positions[i+2]=(coords[i+2]-pivot[2])*unit;
      }
      if(resident && (key==='facePaint'||key==='muzzlePaint')){
        // Roll the lateral edges beneath the skull and soften the fur tips.
        for(let i=0;i<positions.length;i+=3){
          const x=Math.abs(coords[i]),z=coords[i+2];
          const wrap=T.MathUtils.smoothstep(z,0,65);
          const tip=Math.max(0,x-78);
          positions[i]=Math.sign(coords[i])*(x-.67*tip)*(.78+.22*wrap)*unit;
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(positions,3));
      if(portraitParts.has(key)){
        const uv=new Float32Array(coords.length/3*2);
        for(let i=0,j=0;i<coords.length;i+=3){
          uv[j++]=coords[i];uv[j++]=coords[i+1];
        }
        geo.setAttribute('uv',new T.BufferAttribute(uv,2));
      }
      if(colors)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      if(key==='fur' && name==='head'){
        // Soft falloff from the overhanging brim to the eye line.
        const shades=[];
        for(let i=1;i<coords.length;i+=3){
          const x=Math.abs(coords[i-1]);
          const depth=coords[i]-182-.54*x;
          const value=.39+.61*T.MathUtils.smoothstep(depth,2,53);
          shades.push(value,value,value);
        }
        geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
        materials[key].vertexColors=true;
      }
      geo.setIndex(idx);
      geo.computeVertexNormals();
      if(resident)crowdGeometry.set(id,geo);
      group.add(Object.assign(new T.Mesh(geo,materials[key]),{name:key}));
    }
    return group;
  }
  attach('body',root,origin);
  attach('head',root,[0,323,0],head);
  attach('hood',head,[0,323,0]).userData.isHood=true;
  if(withPack || !resident)attach('pack',root,[0,370,-70]).visible=withPack;
  root.userData.tail=attach('tail',root,[0,534,-68]);
  const nose=attach('nose',head,[7,300,132]);
  const eyes=[];
  for(const s of [-1,1]){
    eyes.push(attach('eye'+s,head,[45*s,261,90]));
    const arm=attach('arm'+s,root,[68*s,383,0]);
    const elbow=attach('elbow'+s,arm,[86*s,435,4]);
    const hip=attach('leg'+s,root,[42*s,541,0]);
    const knee=attach('knee'+s,hip,[48*s,621,0]);
    const ankle=attach('ankle'+s,knee,[50*s,714,0]);
    Object.assign(hip.userData,{knee,ankle,elbow});
    legs.push(hip); arms.push(arm);
  }
  root.userData.faceRig={eyes,nose,rest:nose.position.y};
  return materials;
}

export function breathe(u,time){
  const {eyes,nose,rest}=u.faceRig;
  const blink=Math.max(0,1-Math.abs(time%4.3-3.6)/.105);
  for(const eye of eyes)eye.scale.y=1-.95*blink;
  if(nose)nose.position.y=rest+.0016*Math.sin(time*17)*Math.max(0,Math.sin(time*2));
  for(const hip of [u.legL,u.legR]){
    const {knee,ankle,elbow}=hip.userData;
    knee.rotation.x=ankle.rotation.x=0;
    const carrying=elbow.parent.userData.carry;
    if(carrying)elbow.parent.rotation.x=-.32;
    elbow.rotation.x=carrying ? -.76 : 0;
  }
}

// Distance in normal-walk seconds. Longer running strides keep the leg
// motion readable at 3x speed, even on slower displays.
export function stepPhase(distance,pace){
  const walk=T.MathUtils.smoothstep(pace,.5,1);
  const run=T.MathUtils.smoothstep(pace,1,3);
  return distance*2*Math.PI/(.42+.14*walk+.44*run);
}

export function stride(mouse,phase,base=0,pace=1,landing=0){
  const u=mouse.userData;
  const walk=T.MathUtils.smoothstep(pace,.5,1);
  const run=T.MathUtils.smoothstep(pace,1,3);
  const weight=T.MathUtils.smoothstep(pace,0,.45);
  const reach=weight*(.29+.22*walk+.29*run);
  let support=0;
  for(const s of [1,-1]){
    const hip=s===1?u.legL:u.legR;
    const arm=s===1?u.armL:u.armR;
    const {knee,ankle,elbow}=hip.userData;
    const lift=Math.max(0,-s*Math.cos(phase));
    const swing=s*Math.sin(phase);
    knee.rotation.x=weight*(.1+(.54+.52*walk+.53*run)*lift*lift)+.68*landing;
    hip.rotation.x=reach*swing-knee.rotation.x*.54;
    ankle.rotation.x=-hip.rotation.x-knee.rotation.x+.28*weight*lift;
    support=Math.max(support,80*Math.cos(hip.rotation.x)+93*Math.cos(hip.rotation.x+knee.rotation.x));
    if(arm.userData.carry)continue;
    arm.rotation.x=-s*reach*Math.sin(phase-.13)+.25*run-.22*landing;
    elbow.rotation.x=-weight*(.13+.14*walk+.62*run+.18*swing);
  }
  mouse.position.y=base+(support-173)*unit+.069*run*Math.sin(phase)**2;
  mouse.rotation.x+=.14*run+.09*landing;
  mouse.rotation.z=weight*(.018+.01*walk+.016*run)*Math.cos(phase);
  u.tail.rotation.y=weight*(.13+.09*walk+.12*run)*Math.sin(phase-.4);
}

// Vertical velocity is positive at launch, zero at the apex and negative
// on descent. Extend the legs again before contact, even after a boosted hop.
export function hopPose(mouse,velocity,base=0){
  const u=mouse.userData;
  const v=T.MathUtils.clamp(velocity,-1,1);
  const tuck=1-v*v;
  mouse.position.y=base;
  mouse.rotation.x=.12*v+.055*tuck;
  mouse.rotation.z=0;
  u.tail.rotation.y=.14*tuck;
  for(const s of [1,-1]){
    const hip=s===1?u.legL:u.legR;
    const arm=s===1?u.armL:u.armR;
    const {knee,ankle,elbow}=hip.userData;
    knee.rotation.x=.12+1.19*tuck;
    hip.rotation.x=-.06-(.81+s*.21)*tuck;
    ankle.rotation.x=-hip.rotation.x-knee.rotation.x+.39*tuck;
    if(arm.userData.carry)continue;
    arm.rotation.x=-.19-.79*tuck-.29*v;
    elbow.rotation.x=-.18-.42*tuck;
  }
}
