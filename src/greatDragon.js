import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V=T.Vector3;
export function greatDragon(age=3){
  const root=new T.Group(),wings=[],tail=[];
  function group(parent,x,y,z){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function material(color,emissive=0,metalness=.12){
    return new T.MeshStandardMaterial({color,emissive,metalness,roughness:.54,flatShading:true,side:T.DoubleSide});
  }
  const hide=material(0xa12632,0x180207),scale=material(0x64192b),iron=material(0x261829),
    edge=material(0xd34932),horn=material(0x422133),gold=material(0xe39337,0x361000,.48),
    ivory=material(0xffdaa0),fire=material(0xff6321,0xff3904),eye=material(0xeaa54b,0x732704),
    web=material(0x94162e,0x260009),leather=material(0x45252a);
  for(const m of [hide,scale,edge,web,fire])m.userData.dragonTint=true;
  function mesh(p,m,geo){
    const o=new T.Mesh(geo,m);p.add(o);return o;
  }
  function oval(p,m,x,y,z,a,b,c){
    const o=mesh(p,m,new T.SphereGeometry(1,12,8));o.position.set(x,y,z);o.scale.set(a,b,c);return o;
  }
  // Each cross section carries its own width and depth along the curved spine.
  function sweep(p,m,rows,n=9){
    const pts=rows.map(([x,y,z])=>new V(x,y,z)),pos=[],idx=[];
    let axis=new V(1,0,0);
    rows.forEach(([, , ,a,b=a],i)=>{
      const t=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
      if(Math.abs(axis.dot(t))>.985)axis=new V(0,1,0);
      axis.addScaledVector(t,-axis.dot(t)).normalize();
      const up=new V().crossVectors(t,axis);
      for(let j=0;j<n;j++){
        const angle=j*2*Math.PI/n;
        pos.push(...pts[i].clone().addScaledVector(axis,a*Math.cos(angle)).addScaledVector(up,b*Math.sin(angle)).toArray());
        const k=i*n+j,l=i*n+(j+1)%n;
        if(i)idx.push(k-n,l-n,k,l-n,l,k);
      }
    });
    const end=(rows.length-1)*n;
    for(let j=1;j<n-1;j++)idx.push(0,j+1,j,end,end+j,end+j+1);
    surface(p,m,pos,idx);
  }
  function surface(p,m,pos,idx){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(p,m,geo);
  }
  sweep(root,hide,[[0,0,-1.55,.34],[0,.04,-.93,.72,.62],[0,.06,0,.8,.77],[0,.06,.72,.91,.81],[0,.22,1.18,.67],[0,.79,1.48,.51],[0,1.37,1.75,.38],[0,1.68,2.17,.35]],14);
  for(const [y,z,r,tilt] of [[-.51,-.55,.47,0],[-.59,-.2,.54,0],[-.62,.17,.57,0],[-.61,.55,.59,.1],[-.51,.94,.56,.38],[-.29,1.31,.45,.8],[.04,1.54,.4,1],[.36,1.73,.35,1],[.67,1.89,.31,1],[.95,2.03,.27,1.1],[1.22,2.17,.24,.9]])
    oval(root,gold,0,y,z,r,.15,.31).rotation.x=-tilt;
  function crest(p,y,z,r){
    sweep(p,iron,[[0,y,z,.13,r*.46],[0,y+r*.63,z-r*.34,.08,r*.24],[0,y+r,z-r*.94,.004]],6);
    sweep(p,fire,[[0,y,z+r*.38,.055],[0,y+r*.64,z-r*.16,.037],[0,y+r*.99,z-r*.92,.001]],5);
  }
  for(const [y,z,r] of [[.43,-1.12,.39],[.59,-.81,.45],[.72,-.48,.36],[.87,1,.48],[1.14,1.22,.57],[1.48,1.43,.61]])crest(root,y,z,r);
  const shine=new T.MeshBasicMaterial({color:0xfff9ed});
  const head=group(root,0,1.65,2.12),jaw=group(head,0,-.17,.19);
  sweep(head,hide,[[0,0,-.48,.23],[0,.04,-.22,.51,.46],[0,.035,.17,.55,.42],[0,0,.47,.4,.26],[0,-.045,.82,.32,.18],[0,-.043,1.05,.29,.19],[0,-.08,1.15,.19,.12]],12);
  sweep(jaw,scale,[[0,0,-.21,.37,.19],[0,-.06,.19,.42,.17],[0,-.075,.75,.27,.1],[0,-.04,.94,.18,.075]]);
  oval(jaw,iron,0,.015,.44,.33,.065,.47);
  oval(jaw,fire,0,.073,.37,.19,.037,.33);
  for(const s of [-1,1]){
    const ridge=(p,m,...rows)=>sweep(p,m,rows.map(([x,...rest])=>[s*x,...rest]),7);
    ridge(head,horn,[.28,.27,-.09,.22],[.44,.49,-.37,.18],[.6,.61,-.8,.12],[.66,.77,-1.1,.071],[.61,1.04,-1.32,.002]);
    ridge(head,gold,[.44,.49,-.37,.187],[.48,.52,-.47,.17]);
    ridge(head,ivory,[.66,.77,-1.1,.074],[.61,1.04,-1.32,.002]);
    for(let i=0;i<3;i++)ridge(head,i===1?edge:scale,[.37,.15-i*.14,.12,.18],[.58,.2-i*.19,-.19,.14],[.8-i*.045,.38-i*.33,-.7+i*.12,.002]);
    const lid=(m,x,y,z,a,b,c)=>{
      const o=oval(head,m,s*x,y,z,a,b,c);o.rotation.set(0,s*.79,s*.10,'YXZ');
    };
    lid(iron,.411,.096,.386,.164,.093,.064);
    lid(eye,.439,.096,.414,.141,.075,.048);
    lid(iron,.459,.104,.438,.058,.073,.033);
    lid(shine,.466,.13,.469,.015,.015,.009);
    ridge(head,scale,[.19,.19,.59,.024],[.36,.241,.43,.066],[.48,.31,.17,.089],[.62,.39,-.22,.009]);
    ridge(head,gold,[.19,.206,.59,.013],[.36,.289,.43,.024],[.51,.384,.13,.005]);
    // A fan of small gilded scales below each eye.
    for(let j=0;j<3;j++)lid(gold,.43+j*.044,-.081+j*.021,.362-j*.059,.023,.016,.019);
    lid(iron,.204,.045,1.054,.075,.043,.042);
    lid(fire,.222,.054,1.077,.038,.019,.021);
    for(const i of [1,3,4]){
      const z=.43+i*.12,x=.326-i*.023;
      ridge(head,ivory,[x,-.154,z,.036],[x,-(i===3?.302:.23),z-.04,.001]);

    }
    ridge(root,hide,[.53,.35,.56,.36],[1.03,.65,.48,.26],[1.25,.66,.37,.14]);
    for(const z of [-.79,.72]){
      const rear=z<0;
      oval(root,scale,s*.62,-.15,z,.36,.48,.44);
      ridge(root,hide,[.62,-.12,z,.34],[.8,-.52,z+(rear?.16:-.26),.24],[.76,-.78,z-.41,.15],[.72,-.91,z-.6,.14]);
      for(let j=-1;j<=1;j++){
        const x=.72+j*.115;
        ridge(root,ivory,[x,-.87,z-.57,.075],[x+j*.026,-1,z-.72,.054],[x+j*.04,-1.07,z-.68,.001]);
      }
    }
    // Ribbed wing with tensioned, scalloped trailing edges.
    const w=group(root,s*.68,.48,.39),fan=group(w,s*1.68,.65,.45);
    wings.push({w,sx:s,fan});
    ridge(w,scale,[0,0,0,.235],[.9,.31,-.39,.16],[1.68,.65,.45,.133]);
    ridge(fan,ivory,[0,0,0,.119],[.09,.13,.18,.074],[.24,.16,.24,.001]);
    const tips=[[2.77,-.39,-1.1],[2.22,-.63,-2.12],[1.23,-.77,-2.82],[.08,-.85,-2.95],[-.94,-.93,-2.56],[-1.6,-.69,-1.51],[-1.68,-.65,-.45],[-.78,-.34,-.84]];
    const point=(i,t)=>new V(...tips[i]).multiplyScalar(t).add(new V(.16*Math.sin(Math.PI*t),.19*Math.sin(Math.PI*t),0));
    for(let i=0;i<tips.length-1;i++){
      ridge(fan,iron,...[0,.33,.66,1,1.055].map(t=>[...point(i,t).toArray(),(.088-.082*t)*(i===0?1.45:1)]));
      const pos=[],idx=[];
      for(let j=0;j<=8;j++)for(let k=0;k<=8;k++){
        const f=k/8,bow=Math.sin(Math.PI*f),u=j/8,t=u-(i<5?.14:0)*bow*u**3;
        const v=point(i,t).lerp(point(i+1,t),f);
        pos.push(s*v.x,v.y+.12*bow*t,v.z);
        const a=j*9+k;
        if(j&&k)idx.push(a-10,a-9,a,a-10,a,a-1);
      }
      surface(fan,i%2?web:hide,pos,idx);
    }
  }
  oval(root,leather,0,.819,.16,.46,.158,.58);
  oval(root,gold,0,.873,-.21,.43,.19,.112);
  let parent=root;
  for(let i=0;i<11;i++){
    const p=i?group(parent,0,0,-.323):group(root,0,.02,-1.12);
    const r=.45*(1-i/12);
    sweep(p,hide,[[0,0,.07,r],[0,0,-.34,r-.032]]);
    crest(p,r*.8,-.07,.105+.48*r);
    tail.push(p);parent=p;
  }
  sweep(parent,iron,[[0,0,-.16,.07],[0,0,-.46,.35,.105],[0,0,-1.1,.001]]);
  sweep(parent,fire,[[0,0,-.22,.043],[0,0,-.5,.127,.132],[0,0,-1.12,.001]]);
  // Batch fixed details per joint so the horns, teeth and scales share draws.
  root.traverse(p=>{
    if(!p.isGroup)return;
    const batches=new Map();
    for(const o of [...p.children])if(o.isMesh){
      o.updateMatrix();o.geometry.applyMatrix4(o.matrix);p.remove(o);
      if(!batches.has(o.material))batches.set(o.material,[]);
      batches.get(o.material).push(o.geometry);
    }
    for(const [m,list] of batches)mesh(p,m,mergeGeometries(list.map(g=>{g.deleteAttribute('uv');return g})));
  });
  root.userData={head,jaw,tail,wings};
  root.scale.setScalar([0,.4,.75,1.8][age]);
  return root;
}

export function soar({head,jaw,tail,wings},t){
  const beat=t*3.35;
  // Ease out of each series of strokes into a long glide.
  const stroke=.12+.88*T.MathUtils.smoothstep(Math.sin(t*.86),-.72,.45);
  for(const {w,fan,sx} of wings){
    w.rotation.z=sx*(.16+.44*stroke*Math.sin(beat));
    fan.rotation.z=sx*.25*stroke*Math.sin(beat-.94);
  }
  head.rotation.y=.12*Math.sin(t*.93);
  head.rotation.x=.052*Math.sin(t*2);
  head.rotation.z=.14*Math.sin(t*.93)*Math.max(0,Math.cos(t*.86));
  jaw.rotation.x=.022+.018*Math.sin(t*1.6)+.18*Math.max(0,Math.sin(t*.85))**8;
  tail.forEach((p,i)=>{
    p.rotation.y=.054*Math.sin(1.38*t-i*.41);
    p.rotation.x=.029*Math.sin(beat*.5-i*.38)+(i===0?-.15:.017);
  });
}

// Each dragon owns its materials, shared across joints. Keep the eyes, teeth,
// horns and saddle untouched even on the pale frost variant.
export function tintScales(g,hue,pale=false){
  if(hue==null)return g;
  const seen=new Set();
  g.traverse(({material:m})=>{
    if(!m?.userData.dragonTint||seen.has(m))return;
    seen.add(m);
    for(const color of [m.color,m.emissive]){
      const {s,l}=color.getHSL({});
      color.setHSL(hue,pale?.35:Math.min(1,s+.1),pale&&color===m.color?Math.min(.85,l+.35):l);
    }
  });
  return g;
}
