import * as T from 'three';
import {workshop} from './sceneryKit.js';

const brass=0xe4b16b, blue=0x263764, jade=0x287d8e, ice=0x98faff, cream=0xffdfa0;
const tau=Math.PI*2;
const polar=(a,r,h)=>[r*Math.sin(a),h,r*Math.cos(a)];
export const lostPage=['🌙 The First Lantern','The first Moonkeeper carried no flame. She carried a bowl of water. When the moon rose, she set the bowl beside a fork in the trail. One by one, the lost mice saw a little moon shining among the roots and found their way home.\n\nTo this day, we leave a shallow dish outside the Heartwood on the longest night. We say it is for the birds.'];

export function secretShelf(parent,state,save,enter,say){
  const hinge=new T.Group();
  hinge.position.set(-1.96,0,-12.18);
  parent.add(hinge);
  const {box,put,finish}=workshop(hinge,'False shelf');
  box(0x382019,1.96,1.95,-.28,3.92,3.9,.32);
  for(const x of [.06,1.96,3.86])box(0x965735,x,1.95,0,.12,3.9,.45);
  for(let i=0;i<5;i++){
    box(0x925332,1.96,.15+i*.85,0,3.92,.09,.5);
    for(let j=0;j<18;j++){
      const x=.225+j*.2+(j>=9?.08:0),h=.5+.21*Math.abs(Math.sin(i+j*4));
      if(i===1&&j===8)continue;
      box([0x923927,blue,0x376355,0x856239,0x732d43][(i*3+j*7)%5],x,.2+i*.85+h/2,0,.186,h,.4);
      box(brass,x,.29+i*.85,.204,.17,.021,.01);
    }
  }
  box(blue,1.825,1.42,.12,.2,.74,.49);
  for(const y of [1.12,1.7])put('window',cream,1.825,y,.37,.19,.025,.012);
  put('lantern',ice,1.825,1.43,.39,.078,.14,.035);
  finish();
  const back=workshop(parent,'Moon stair');
  back.put('window',0x091531,0,1.97,-12.76,4,3.94,.12);
  for(let i=0;i<7;i++)back.put('window',i%2?jade:ice,0,.1+i*.14,-12.66,3.7-i*.38,.033,.04);
  back.finish();
  const glow=new T.PointLight(ice,2,4);
  glow.position.set(-.135,1.5,-11.54);parent.add(glow);
  let now=0,start=0;
  const initial=state.moonShelf?-1.51:0;
  hinge.rotation.y=initial;
  return {
    update(t){
      if(state.moonShelf)hinge.rotation.y=T.MathUtils.lerp(initial,-1.51,T.MathUtils.smoothstep(t-start,0,1.25));
      glow.intensity=(state.moonShelf?5:2)+Math.sin(t*3);
      now=t;
    },
    interact(p){
      if(p.y>1.4||Math.hypot(p.x,p.z+12)>3.25)return;
      if(!state.moonShelf)return {label:'pull the silver-spined book',act:()=>{
        state.moonShelf=true;start=now;save();say('A cold breeze lifts the pages. Stone steps wind down beneath the roots…');
      }};
      if(hinge.rotation.y<-1.49)return {label:'descend to the Moonkeeper’s Sanctuary',act:()=>enter('room:moon-sanctuary')};
    }
  };
}

export function sanctuary({state,save,openCard,closeCard}){
  const group=new T.Group();
  const w=workshop(group,'Lunar vault',{stone:new T.CylinderGeometry(1,1,1,96)});
  const {put,box,disc,beam}=w;
  const ring=(r,y,c,h=.025)=>disc(c,0,y,0,r,h,'stone');
  const gem=(p,size,c=ice)=>put('lantern',c,...p,size,size*1.7,size);
  const light=new T.PointLight(0x82dcff,32,17);
  light.position.set(0,4,0);
  group.add(light,new T.HemisphereLight(0x9acaff,0x7050ad,1.22));
  const sky=new T.Mesh(new T.SphereGeometry(16,48,24),new T.MeshBasicMaterial({side:T.BackSide,color:0x080e28}));
  group.add(sky);
  ring(12.6,-.12,0x101a37,.23);
  for(const [i,r] of [10.95,10.89,7.44,7.35,5.44,5.4,3.3,3.22,2,1.91].entries())
    ring(r,.002+i*.002,i%2?i<5?blue:0x162340:brass);
  // Gilded lancets with a star field beyond the colonnade.
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    w.frame(...polar(a,11.94,0),a);
    disc(blue,0,4.4,0,.28,9);
    for(const y of [.32,.66,5.94,6.19,8.5])disc(brass,0,y,0,.4,.12);
    for(const s of [-1,1]){
      beam(jade,[0,6,0],[s*.46,7.17,0],.14);
      beam(brass,[s*.46,7.17,0],[s*1.54,8.19,-.21],.094);
    }
    beam(brass,[1.54,8,-.21],[1.54,6.67,-.21],.02);
    gem([1.54,6.6,-.21],.14,cream);
    w.frame();
    for(let j=0;j<5;j++){
      const h=.55+1.35*Math.sin(i*8+j)**2;
      put('leaf',j%2?jade:0x6688c2,...polar(a+j*.045,11.7,h*.45),.32,h,.31,a,.18,j*.16-.3);
      gem(polar(a+j*.045,11.7,h*1.39),.058);
    }
    beam(brass,polar(a,5.33,.039),polar(a+.13,3.3,.039),.014);
    beam(brass,polar(a,5.33,.039),polar(a-.13,3.3,.039),.014);
    gem(polar(a,5.33,.044),.066,cream);
  }
  // Each tread overlaps the next at the outside edge.
  const steps=54,angle=Math.PI/steps;
  for(let i=0;i<=steps;i++){
    const a=i*angle,y=5*(1-i/steps);
    w.frame(...polar(a,9, y),a);
    box(i%2?0x435781:0x384974,0,-.17,0,.63,.34,3.22);
    put('window',i%6?brass:ice,.284,.006,0,.028,.012,3.18);
    if(i%3===0)for(const s of [-1,1]){
      disc(brass,0,.35,s*1.57,.044,.74);
      gem([0,.75,s*1.57],.076,i%9?cream:ice);
    }
    w.frame();
    if(i%3===0&&i<steps)for(const r of [7.43,10.57])
      beam(brass,polar(a,r,y+.69),polar(a+3*angle,r,y+.69-15/steps),.034);
  }
  box(blue,-2,4.82,9,4,.36,3.22);
  box(blue,-3.93,5.12,9,.2,.26,3.22);
  for(const z of [7.65,10.35])disc(brass,-3.87,6.44,z,.094,3);
  for(let i=0;i<9;i++)gem([-3.87,7+.86*Math.sin(i*Math.PI/8),9+1.32*Math.cos(i*Math.PI/8)],.095);
  // The orrery and its suspended moon.
  for(const [r,y,h,c] of [[1.43,.12,.2,blue],[1.3,.24,.06,brass],[1.14,.49,.5,jade],[1.22,.8,.15,brass],[1.17,.9,.08,0x122344]])ring(r,y,c,h);
  for(let i=0;i<12;i++)gem(polar(i*tau/12,1.12,.99),.073,cream);
  w.finish();
  const moon=new T.Mesh(new T.IcosahedronGeometry(.59,2),new T.MeshStandardMaterial({color:ice,emissive:0x48a3ca,flatShading:true}));
  group.add(moon);
  // Soft halos share a radial falloff texture. No postprocessing pass.
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32;
    pixels.set([255,255,255,Math.round(255*Math.max(0,1-r)**3)],i*4);
  }
  const map=new T.DataTexture(pixels,64,64);map.needsUpdate=true;
  function halo(x,y,z,size,color){
    const sprite=new T.Sprite(new T.SpriteMaterial({map,color,depthWrite:false,blending:T.AdditiveBlending}));
    sprite.position.set(x,y,z);sprite.scale.setScalar(size);group.add(sprite);
    return sprite;
  }
  const aura=halo(0,2,0,6,ice);
  // The same seven stars as the engraving, over the west arcade.
  const lantern=[[0,7],[-2.5,4.6],[-1.7,.2],[1.7,.2],[2.5,4.6],[0,4.6],[0,2.2]]
    .map(([x,y])=>[-10.6,2+y*.84,x*.85]);
  const outline=[0,1,2,3,4,0,5,6];
  const constellation=new T.Line(new T.BufferGeometry().setFromPoints(outline.map(i=>new T.Vector3(...lantern[i]))),
    new T.LineBasicMaterial({color:0x77bbdd,transparent:true,opacity:.65}));
  group.add(constellation);
  for(const p of lantern){
    const star=new T.Mesh(new T.OctahedronGeometry(.135),new T.MeshBasicMaterial({color:cream}));
    star.position.set(...p);star.scale.y=1.9;group.add(star);halo(...p,1.7,cream);
  }
  const hoops=[0,1,2].map(i=>{
    const o=new T.Mesh(new T.TorusGeometry(.91+i*.24,.024,6,80),new T.MeshBasicMaterial({color:i===1?ice:brass}));
    o.rotation.x=.46+i*.84;group.add(o);return o;
  });
  const books=Array.from({length:7},(_,i)=>{
    const b=new T.Group(),kit=workshop(b,'Whispering pages');
    for(const s of [-1,1]){
      kit.box(i%2?jade:0x692f51,s*.24,0,0,.49,.06,.65,0,0,s*.23);
      kit.box(cream,s*.24,.06,0,.44,.07,.6,0,0,s*.23);
      for(let j=0;j<5;j++)kit.box(0x895942,s*.24,.105,j*.08-.17,.31,.01,.015,0,0,s*.23);
    }
    kit.finish();group.add(b);return b;
  });
  const stars=[];
  for(let i=1;i<1100;i++){
    const h=i*7.31%14;
    stars.push(...polar(i*2.4,Math.sqrt(246-h*h),h));
  }
  const field=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({color:0xdafaff,size:.076,fog:false}));
  group.add(field);
  const floorAt=(x,z)=>{
    if(Math.abs(z)>10.8||Math.hypot(x,z)<7.3||Math.hypot(x,z)>10.75)return 0;
    if(x<0)return x>=-4&&z>=7.38&&z<=10.62?5:0;
    return 5*(1-Math.atan2(x,z)/Math.PI);
  };
  return {group,id:'room:moon-sanctuary',name:'Moonkeeper’s Sanctuary',slots:[],spawn:{x:-.2,z:9,y:5,face:2.68},door:{x:-3.8,z:9},
    floorAt(x,z,y=0){const h=floorAt(x,z);return h<=y+.45?h:0},refresh(){},
    constrain(p){
      if(p.y>3.9&&p.x<0&&p.z>6){
        p.x=Math.max(-3.55,p.x);p.z=T.MathUtils.clamp(p.z,7.72,10.28);return;
      }
      const r=Math.hypot(p.x,p.z)||1;
      const height=floorAt(p.x,p.z);
      const stairs=p.x>=0&&height>.24&&p.y>=height-.35;
      const d=T.MathUtils.clamp(r,stairs?7.72:1.7,stairs?10.28:11.1);
      p.x*=d/r;p.z*=d/r;
    },
    constrainCamera(p){
      const r=Math.hypot(p.x,p.z);
      if(r>11.24){p.x*=11.24/r;p.z*=11.24/r}
    },
    update(t){
      field.rotation.y=t*.009;
      moon.position.y=2.16+.13*Math.sin(t*1.4);
      aura.position.y=moon.position.y;aura.material.color.setHex(state.moonTrace?cream:ice);
      moon.material.emissive.setHex(state.moonTrace?0xffbf64:0x48a3ca);
      light.color.setHex(state.moonTrace?0xffd39a:0x82dcff);
      hoops.forEach((o,i)=>{o.position.y=moon.position.y;o.rotation.y=t*(i+1)*.18});
      books.forEach((b,i)=>{
        const a=i*tau/7+t*.083;
        b.position.set(...polar(a,4.4,2.32+.42*Math.sin(t+i)));
        b.rotation.set(.33,a,.14*Math.sin(t+i));
      });
    },
    interact(p){
      if(Math.hypot(p.x,p.z)<3.25)return {label:state.moonTrace?'read The First Lantern':'trace the Lantern constellation',act:()=>trace(state,save,openCard,closeCard)};
    }};
}

function trace(state,save,openCard,closeCard){
  const read=()=>openCard(`<div class="card"><h3>☾ The First Lantern</h3>
    <p style="white-space:pre-line;font:18px/1.6 Georgia">${lostPage[1]}</p>
    <p>Filed in Tales of Everbough at the Grand Library.</p>
    <button>Close the book</button></div>`,el=>el.querySelector('button').onclick=closeCard);
  if(state.moonTrace)return read();
  const stars=[[50,10],[25,34],[33,78],[67,78],[75,34],[50,34],[50,58]];
  const route=[0,1,2,3,4,0,5,6];
  const line=path=>path.map(i=>stars[i].join(',')).join(' ');
  openCard(`<div class="card" style="background:radial-gradient(ellipse at center,#193665,#091126);color:#fff0c9;border:4px double #d7ad61;text-align:center">
    <h3 style="color:#ffe09a">✧ The Keeper’s Lantern ✧</h3>
    <p>Start at the crown. Follow the engraving down the left edge, around the lantern and back to the crown. Then light the wick.</p>
    <div style="position:relative;width:min(95%,43vh);aspect-ratio:1;margin:auto">
    <svg viewBox="0 0 100 100" style="width:100%;height:100%" fill="none" stroke="#97764b" stroke-width=".55">
      <circle cx="50" cy="50" r="48"/><circle cx="50" cy="50" r="46"/>
      <polyline points="${line(route)}" stroke-dasharray="2 1"/>
      <polyline id="litPath" stroke="#aaffff" stroke-width="1.2"/>
    </svg>
    ${stars.map(([x,y],i)=>`<button data-star="${i}" aria-label="${['Crown','Upper left','Lower left','Lower right','Upper right','Middle','Wick'][i]}" style="position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);background:#142754;border-radius:50%;padding:0;font-size:24px;width:34px;height:34px;color:#ffe0a0">✦</button>`).join('')}</div>
    <p aria-live="polite">Touch the top star to begin.</p>
    <button data-close>Step away</button></div>`,el=>{
    el.querySelector('[data-close]').onclick=closeCard;
    let n=0;
    const msg=el.querySelector('[aria-live]');
    for(const b of el.querySelectorAll('[data-star]'))b.onclick=()=>{
      if(+b.dataset.star!==route[n]){msg.textContent='Follow the dotted line. Your last star is still lit.';return}
      b.style.background='#79ffff';b.style.color='#123251';b.style.boxShadow='0 0 24px #8efaff';
      el.querySelector('#litPath').setAttribute('points',line(route.slice(0,++n)));
      msg.textContent=['','Down the left side…','To the foot of the lantern…','Across the base…','Up the right side…','Back to the crown…','Through the middle…','Light the wick!'][n];
      if(n===route.length){state.moonTrace=true;save();read()}
    };
  });
}
