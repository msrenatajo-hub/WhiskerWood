import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const tau=Math.PI*2, cache=new Map();
const surface=new T.MeshStandardMaterial({vertexColors:true,flatShading:true});
const ball=new T.SphereGeometry(1,10,7), blade=new T.SphereGeometry(1,6,4), cone=new T.ConeGeometry(1,2,9);
function model(key,build){
  if(!cache.has(key)){
    const parts=[];
    function part(color,x,y,z,w,h,d,ry=0,rx=0,rz=0,shape=ball){
      const g=shape.clone();
      g.scale(w,h,d).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))).translate(x,y,z);
      const colors=new Float32Array(g.attributes.position.count*3),c=new T.Color(color);
      for(let i=0;i<colors.length;i+=3)c.toArray(colors,i);
      g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g);
    }
    build(part);
    cache.set(key,mergeGeometries(parts));
  }
  return new T.Mesh(cache.get(key),surface);
}
function foliage(type){
  return model(type+' greens',p=>{
    for(let i=0;i<7;i++){
      const a=i*2.4,x=Math.sin(a),z=Math.cos(a),h=.52+.4*(i%3)/2;
      const green=[0x387033,0x62982f,0x91b63a][i%3];
      if(type==='carrot'){
        p(green,x*.18,h*.6,z*.18,.024,h*.55,.024,a,.4);
        for(let j=0;j<4;j++)for(const s of [-1,1]){
          const r=(.14+j*.052)*(1+.36*Math.sin(i*8));
          p(green,x*r+s*.073*z,h*(.57+j*.16),z*r-s*.073*x,.039,.123,.025,a,.42,-s*(.49+.14*j),blade);
        }
      }else if(type==='beet'){
        p(green,x*.28,h*.67,z*.28,.18,h*.48,.066,a,.68,0,blade);
        p(0xb33152,x*.19,h*.45,z*.19,.026,h*.48,.026,a,.61);
      }else if(type==='sunflower'){
        if(!i)p(0x538330,0,.94,0,.05,.97,.05);
        p(green,x*.19,.42+i*.17,z*.19,.146,.33,.06,a,1.08,0,blade);
      }else{
        p(green,x*.475,.28+.075*(i%3),z*.475,.215,.32,.066,a,1.07,0,blade);
        p(0xb7c44c,x*.28,.19+.04*(i%3),z*.28,.02,.35,.02,a,.81);
      }
    }
  });
}
function produce(type){
  return model(type+' harvest',p=>{
    if(type==='carrot'){
      p(0xf67216,0,.01,0,.235,.33,.235,0,Math.PI,0,cone);
      p(0xff9225,0,.265,0,.227,.13,.227);
      for(let i=0;i<3;i++)p(0xd95813,(i-1)*.046,.11+i*.07,.145+.026*i,.072,.012,.018);
    }else if(type==='beet'){
      p(0xae2045,0,.145,0,.32,.28,.32);
      p(0xe54e69,0,.365,0,.178,.07,.18);
    }else if(type==='sunflower'){
      for(let i=0;i<18;i++){
        const a=i*tau/18;
        p(i%2?0xffcc24:0xf59215,.285*Math.sin(a),1.87+.285*Math.cos(a),0,.084,.175,.045,0,0,-a,blade);
      }
      p(0x62311c,0,1.87,.03,.224,.224,.11);
    }else if(type==='strawberry'){
      for(let i=-1;i<2;i++){
        p(0xe72b36,i*.265,.26,.32-.09*i*i,.134,.17,.136);
        p(0x579332,i*.265,.42,.32-.09*i*i,.146,.04,.146);
        for(let j=-1;j<=1;j++)p(0xffdf87,i*.265+j*.066,.25+.025*j,.451-.09*i*i-.016*j*j,.012,.022,.012);
      }
    }else{
      for(let j=0;j<10;j++){
        const a=j*tau/10;
        p(type==='pumpkin'?0xf5760d:0xffbb26,.235*Math.sin(a),.338,.235*Math.cos(a),.148,.336,.213,a);
      }
      p(0x67742e,.035,.697,0,.062,.14,.063,0,0,-.36);
    }
  });
}
export function plantRows(parent,type,spacing=1.29){
  const plants=[];
  for(let i=0;i<6;i++){
    const root=new T.Group(),fruit=produce(type);
    root.position.set((i%3-1)*spacing,0,(Math.floor(i/3)-.5)*spacing);
    root.rotation.y=type==='sunflower'?.23*Math.sin(i):i*2.4;
    root.add(foliage(type),fruit);parent.add(root);
    plants.push({root,fruit});
  }
  return (progress,ripe)=>{
    plants.forEach(({root,fruit},i)=>{
      root.scale.setScalar((.22+.78*progress)*spacing*.76*(.95+.05*Math.sin(i*4)));
      fruit.visible=ripe||progress>.58;
      fruit.scale.setScalar(ripe?1:Math.max(.01,(progress-.58)*1.88));
    });
  };
}

export function hen(index){
  const g=new T.Group(),k=index%3;
  const [body,wing,neck,tail]=[[0xfff4d9,0xeacda5,0xffe6ae,0x805e46],[0xb95221,0x89351e,0xf79a35,0x352831],[0x35404c,0x223041,0xc89960,0x182635]][k];
  const plumage=model('hen'+k,p=>{
    p(body,0,.635,0,.48,.43,.646);
    p(neck,0,.897,.37,.326,.45,.31,0,.29);
    for(let i=-2;i<=2;i++)p(tail,.09*i,.935,-.588,.106,.391-.026*Math.abs(i),.134,0,-.63,-i*.21);
    for(const s of [-1,1]){
      p(wing,s*.371,.68,-.069,.156,.272,.46,0,.19);
      for(let j=0;j<4;j++)p(j%2?body:neck,s*.491,.579+.052*j,.095-.11*j,.044,.08,.19,0,-.37);
    }
  });
  const head=model('hen head'+k,p=>{
    p(neck,0,.29,.124,.273,.29,.275);
    for(let j=0;j<3;j++)p(0xd62c21,0,.568+.052*Math.sin(j*1.8),.25-.13*j,.055,.115,.09);
    p(0xf5a42c,0,.267,.443,.113,.143,.085,0,Math.PI/2,0,cone);
    for(const s of [-1,1]){
      p(0xbf2922,s*.047,.114,.324,.056,.116,.058);
      p(0x251617,s*.19,.345,.303,.057,.062,.053);
      p(0xfff4e8,s*.212,.369,.339,.016,.016,.016);
    }
  });
  head.position.set(0,.88,.386);
  g.add(plumage,head);
  const legs=[-1,1].map(s=>{
    const leg=model('hen leg',p=>{
      p(0xe89525,0,-.17,0,.041,.205,.041);
      for(let j=-1;j<=1;j++)p(0xffb536,j*.054,-.35,.079,.026,.029,.135,j*.58);
    });
    leg.position.set(s*.154,.38,0);g.add(leg);return leg;
  });
  function stride(t,speed){
    const a=t*speed*6+index;
    legs.forEach((leg,i)=>{leg.rotation.x=.51*Math.sin(a+i*Math.PI)});
    plumage.position.y=.036*Math.abs(Math.cos(a));
    head.rotation.x=.13*Math.cos(a)+.91*Math.max(0,Math.sin(t*2.37+index))**10;
    head.rotation.y=.24*Math.sin(t*2+index);
  }
  return {g,stride};
}
