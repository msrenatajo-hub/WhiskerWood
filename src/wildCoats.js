import * as T from "three";

// Midtone, highlight and marking family. Preserve the original painted eyes,
// facial masks and dark outlines under a second layer of coat detail.
export const coats={
  rabbit:[0xb38c78,0xffead4,0], hedgehog:[0x995934,0xffdca1,1],
  raccoon:[0x817978,0xfff1d9,2], porcupine:[0x694239,0xfbe1bc,1],
  squirrel:[0xc15a28,0xffcd81,0], deer:[0xc47642,0xffe3ab,3],
  mule_deer:[0x956750,0xffedd6,3], fox:[0xe26425,0xffe1a7,0],
  wolf:[0x787888,0xf0e8d9,0], black_bear:[0x463436,0xb37b50,0],
  river_otter:[0x784531,0xffca87,0], bobcat:[0xd58a49,0xffe6ba,4],
  great_horned_owl:[0x985d36,0xffd899,5], turtle:[0x397963,0xe6cd7e,6],
  bluebird:[0x2b7ace,0x9ce6ff,5], hummingbird:[0x119873,0x5bf2cf,5],
  trout:[0x37777d,0xff8a81,7], badger:[0x69616a,0xf9e7d6,0],
  coyote:[0xbb8048,0xffda9f,0], beaver:[0x894829,0xffb676,0],
  moose:[0x673828,0xe69e66,0], turkey:[0x603d4c,0xf5ad61,5],
  bison:[0x542b23,0xd99054,0], muskrat:[0x784d36,0xf1b087,0],
  woodpecker:[0x483644,0xffead2,5], snake:[0x698343,0xf7de75,8]
};
const fragment=`
  vec3 p=coatCoord;
  float lum=dot(diffuseColor.rgb,vec3(.26,.64,.10));
  float mask=smoothstep(.008,.09,lum)*(1.-smoothstep(.54,.9,lum));
  vec3 dye=coatBase*(lum+.04)/max(.1,dot(coatBase,vec3(.26,.64,.10)));
  vec3 fur=mix(diffuseColor.rgb,dye,.39*mask);
  fur*=.72+.34*smoothstep(.03,.54,p.y);
  vec2 uv=p.zy;
  vec2 grid=uv*vec2(13.,9.);
  grid.x+=.5*mod(floor(grid.y),2.);
  vec2 cell=fract(grid)-.5;
  float radius=length(cell);
  float flank=smoothstep(.14,.31,abs(p.x-.5))*(1.-smoothstep(.65,.79,p.z));
  float mark=0.;
  if(coatKind==1.) mark=.42*smoothstep(.36,.49,fract((p.z+p.y*.28)*32.+sin(p.x*56.)))*p.y;
  if(coatKind==2.) fur*=1.-.53*step(p.z,.34)*smoothstep(-.35,.35,sin(p.z*64.));
  if(coatKind==3.) mark=.84*flank*(1.-smoothstep(.12,.24,radius))*smoothstep(.27,.48,p.y);
  if(coatKind==4.) fur*=1.-.77*flank*(1.-smoothstep(.13,.31,radius));
  if(coatKind==5.) mark=.36*flank*smoothstep(.28,.43,cell.y+cell.x*cell.x);
  if(coatKind==6.){
    vec2 tile=p.xz*vec2(5.,7.);
    tile.x+=.5*mod(floor(tile.y),2.);
    vec2 q=abs(fract(tile)-.5);
    mark=.55*smoothstep(.39,.48,max(q.x,q.y*.83+q.x*.36))*smoothstep(.35,.67,p.y);
  }
  if(coatKind==7.){
    mark=.63*(1.-smoothstep(.02,.145,abs(p.y-.5+.04*sin(p.z*7.))));
    fur*=1.-.79*step(.55,p.y)*(1.-smoothstep(.07,.17,radius));
  }
  if(coatKind==8.) mark=.44*smoothstep(.6,.92,cos(p.x*39.)*cos(p.z*61.));
  diffuseColor.rgb=mix(fur,coatLight,mark*mask);
`;
export function applyCoat(root,key,yaw=0){
  if(!coats[key]) return;
  const [base,light,kind]=coats[key];
  const turn=new T.Matrix4().makeRotationY(yaw);
  root.updateMatrixWorld(true);
  const bounds=new T.Box3(),v=new T.Vector3();
  root.traverse(m=>{
    if(!m.isMesh) return;
    const a=m.geometry.attributes.position;
    for(let i=0;i<a.count;i++) bounds.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).applyMatrix4(turn));
  });
  const span=bounds.getSize(new T.Vector3()).max(new T.Vector3(.00001,.00001,.00001));
  root.traverse(m=>{
    if(!m.isMesh) return;
    const a=m.geometry.attributes.position;
    const coords=new T.BufferAttribute(new Float32Array(a.count*3),3);
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).applyMatrix4(turn).sub(bounds.min).divide(span);
      coords.setXYZ(i,v.x,v.y,v.z);
    }
    m.geometry.setAttribute("coatPos",coords);
    if(!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
    for(const mat of [m.material].flat()){
      mat.roughness=kind>=6?.42:.81;
      mat.metalness=0;
      mat.onBeforeCompile=shader=>{
        shader.uniforms.coatBase={value:new T.Color(base)};
        shader.uniforms.coatLight={value:new T.Color(light)};
        shader.uniforms.coatKind={value:kind};
        shader.vertexShader="attribute vec3 coatPos; varying vec3 coatCoord;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ncoatCoord=coatPos;");
        shader.fragmentShader="uniform vec3 coatBase,coatLight; uniform float coatKind; varying vec3 coatCoord;\n"+shader.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n{"+fragment+"}");
      };
      mat.customProgramCacheKey=()=>"whiskerwood-coat-v1";
      mat.needsUpdate=true;
    }
  });
}
// Per-model facing fix, measured from lineup renders: most Poly-by-Google
// quadrupeds face -X (turn them +90°), the raccoon faces -Z (turn 180°),
// and the fox/wolf/bear/bobcat/owl already face +Z.
const QT = Math.PI / 2;
export const ANIMAL_YAW = {
  rabbit: QT,
  hedgehog: QT,
  raccoon: Math.PI,
  porcupine: QT,
  squirrel: QT,
  deer: 0,
  mule_deer: QT,
  river_otter: QT,
  turtle: QT,
  bluebird: QT,
  hummingbird: QT,
  trout: QT,
  badger: QT,
  coyote: QT,
  beaver: QT,
  moose: QT,
  turkey: QT,
  bison: QT,
  muskrat: QT,
  woodpecker: QT,
  snake: QT,
};
