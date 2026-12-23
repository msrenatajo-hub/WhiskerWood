import * as T from "three";
import data from "./stagMesh.js";

// Adapted from Deer by madtrollstudio (CC BY). scripts/bakeStag.py keeps
// the original silhouette and UV shading without loading a second texture.
export function buildStag(){
  const g=new T.Group(), geo=new T.BufferGeometry();
  const pos=[], colors=[], indices=[], weights=[];
  const smooth=T.MathUtils.smoothstep;
  for(const [px,py,pz,tone] of data.vertices){
    const x=px/1000, y=py/1000-.01, z=pz/1000;
    const crown=smooth(y,1.99,2.42);
    // Fit the back to the rider while leaving the raised neck and crown tall.
    const back=1-smooth(z,.12,.75);
    pos.push(x*(1.14+crown*.58),y*(1-.17*back*(1-crown)),z+.09);
    const light=tone/255;
    const c=new T.Color(0x162d47).lerp(new T.Color(0xe2f8ff),smooth(light,.045,.59));
    c.lerp(new T.Color(0x91e5ff),smooth(y,1.98,2.14));
    colors.push(c.r,c.g,c.b);
    const tail=z<-.69 && y>1.09;
    const part=tail?5:1+(x>0?2:0)+(z<0?1:0);
    const weight=tail?smooth(-z,.71,.827):1-smooth(y,.68,1.19);
    indices.push(0,part,0,0);
    weights.push(1-weight,weight,0,0);
  }
  geo.setAttribute("position",new T.Float32BufferAttribute(pos,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geo.setAttribute("skinIndex",new T.Uint16BufferAttribute(indices,4));
  geo.setAttribute("skinWeight",new T.Float32BufferAttribute(weights,4));
  geo.setIndex(data.indices);
  geo.computeVertexNormals();
  // Bind-space light currents stay on the coat as the legs move.
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.72});
  const phase={value:0};
  mat.onBeforeRender=()=>{phase.value=performance.now()*.001;};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.stagTime=phase;
    shader.vertexShader="varying vec3 coatPoint;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ncoatPoint=position;");
    shader.fragmentShader="uniform float stagTime; varying vec3 coatPoint;\n"+shader.fragmentShader.replace("#include <opaque_fragment>",`
      float rim=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),1.7);
      float crown=smoothstep(1.99,2.18,coatPoint.y);
      float wave=coatPoint.y*11.+sin(coatPoint.z*4.+stagTime)*1.6+coatPoint.x*4.-stagTime*1.4;
      float silk=pow(.5+.5*sin(wave),6.);
      float pulse=.97+.03*sin(stagTime*1.8);
      vec3 moon=mix(vec3(.044,.31,.68),vec3(.42,.84,1.),vColor.r);
      outgoingLight=outgoingLight*.22+pulse*(moon+vec3(.5,.86,1.)*(rim*.96+silk*.092+crown*.4));
      #include <opaque_fragment>`);
  };
  const mesh=new T.SkinnedMesh(geo,mat);
  mesh.castShadow=mesh.receiveShadow=true;
  const root=new T.Bone(), legs=[], tail=new T.Bone();
  for(const s of [-1,1]) for(const front of [true,false]){
    const bone=new T.Bone();
    bone.position.set(s*.148,.84,front?.51:-.52);
    legs.push(bone);
    root.add(bone);
  }
  tail.position.set(0,1.13,-.622);
  root.add(tail);
  mesh.add(root);
  mesh.bind(new T.Skeleton([root,...legs,tail]));
  g.add(mesh);
  // Soft spill outside the silhouette, attached to the same bones as the coat.
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    pixels.set([255,255,255,Math.round(255*Math.max(0,1-r*r)**3)],4*i);
  }
  const halo=new T.DataTexture(pixels,64,64);
  halo.magFilter=halo.minFilter=T.LinearFilter;
  halo.needsUpdate=true;
  const glow=new T.SpriteMaterial({map:halo,color:0x58caff,opacity:.31,
    blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  function aura(parent,x,y,z,size){
    const sprite=new T.Sprite(glow);
    sprite.position.set(x,y,z);
    sprite.scale.setScalar(size);
    parent.add(sprite);
  }
  aura(root,0,.965,-.36,1.66);
  aura(root,0,1.12,.51,1.72);
  aura(root,0,1.56,.87,1.16);
  aura(root,0,1.83,1.18,.84);
  for(const leg of legs){
    aura(leg,0,-.27,0,.69);
    aura(leg,0,-.67,0,.51);
  }
  for(const s of [-1,1]){
    aura(root,s*.31,2.23,.92,.9);
    aura(root,s*.76,2.51,.59,.96);
  }
  for(const s of [-1,1]){
    const eye=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({color:0x102138,roughness:.2}));
    eye.position.set(s*.117,1.825,1.157);
    eye.scale.set(.016,.018,.034);
    eye.rotation.y=-s*.35;
    eye.rotation.x=.21;
    const glint=new T.Mesh(new T.SphereGeometry(.006,8,6),new T.MeshBasicMaterial({color:0xbaffff}));
    glint.position.set(s*.129,1.832,1.166);
    g.add(eye,glint);
  }
  g.userData={legs,tail};
  return g;
}
