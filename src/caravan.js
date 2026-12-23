import * as T from 'three';
import {joint,oval,taper,eye,shade,finish,cream,gold,ink} from './fauna.js';

// Continuous neck sections, from the brisket to the back of the skull.
function neck(parent,coat,rows){
  const path=new T.CatmullRomCurve3(rows.map(([y,z,r])=>new T.Vector3(r,y,z)));
  const m=oval(parent,coat,0,0,0,1);
  const geo=m.geometry=new T.SphereGeometry(1,20,24);
  const {position:p,uv}=geo.attributes,colors=[];
  for(let i=0;i<p.count;i++){
    const {x:r,y,z}=path.getPoint(uv.getY(i));
    const a=uv.getX(i)*Math.PI*2;
    p.setXYZ(i,-r*Math.cos(a),y,z+1.17*r*Math.sin(a));
    const c=new T.Color(coat).lerp(new T.Color(cream),.29*Math.max(0,Math.sin(a)));
    colors.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
}

// A curved blanket follows the ribs. Diamonds and borders are part of the weave.
function blanket(g,y,camel){
  const base=camel?0x9c3034:0x146778, accent=camel?0x229c99:0xec5160;
  const w=camel?.392:.378, h=camel?.341:.329;
  const m=oval(g,base,0,y,0,1);
  const geo=m.geometry=new T.PlaneGeometry(1,1,48,56);
  const {position:p,uv}=geo.attributes,colors=[];
  for(let i=0;i<p.count;i++){
    const u=uv.getX(i)-.5,v=uv.getY(i)-.5,a=v*4.42;
    p.setXYZ(i,w*Math.sin(a),h*Math.cos(a),u*.616);
    const edge=Math.max(Math.abs(u),Math.abs(v));
    const diamond=Math.abs(u)*1.05+Math.abs(Math.abs(v)-.318)*2.34;
    const c=edge>.479?gold:edge>.436?accent:Math.abs(Math.abs(u)-.391)<.023?cream:
      diamond<.078?gold:diamond<.195?accent:diamond<.261?cream:base;
    colors.push(...new T.Color(c).toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  for(const side of [-1,1])for(let j=-3;j<=3;j++){
    const x=side*w*.806,z=j*.089;
    oval(g,gold,x,y-h*.599,z,.022);
    taper(g,j%2?accent:gold,[x,y-h*.59,z],[x*1.06,y-h*.59-.099,z],.012,.031);
  }
}

function caravan(camel,coat){
  const g=new T.Group(),legs=[], y=camel?1.02:.91, d=camel?.78:.644;
  const mane=camel?0x915027:shade(coat,.81), muzzle=camel?0xe7b97f:0xe3c7ad;
  oval(g,(x,b,z)=>b<-.48?muzzle:coat,0,y,0,.35,.302,d);
  for(const f of [-1,1]){
    oval(g,coat,0,y,f*d*.59,.328,.295,d*.48);
    if(camel){
      oval(g,coat,0,1.227,f*.382,.241,.289,.222).rotation.x=f*.16;
      oval(g,mane,0,1.434,f*.407,.149,.092,.133);
    }else{
      for(let j=0;j<11;j++){
        const a=j*2*Math.PI/11;
        oval(g,j%3?coat:shade(coat,.96),.223*Math.cos(a),y+.185*Math.sin(a),f*.406,.132,.136,.179);
      }
    }
  }
  blanket(g,y,camel);
  neck(g,coat,camel?[[.79,.412,.01],[.89,.55,.182],[1.03,.693,.201],[1.24,.855,.154],[1.53,.945,.127],[1.724,1.036,.133],[1.815,1.054,.01]]:
    [[.694,.32,.01],[.928,.398,.231],[1.21,.445,.198],[1.63,.485,.148],[1.953,.531,.14],[2.12,.568,.01]]);
  const head=joint(g,0,camel?1.724:2.034,camel?1.091:.586);
  oval(head,coat,0,0,0,.177,.171,.215);
  if(camel){
    oval(head,coat,0,-.026,.161,.149,.123,.223).rotation.x=.19;
    oval(head,muzzle,0,-.119,.26,.136,.078,.155);
    for(let i=0;i<7;i++)oval(g,mane,0,1.127+i*.092,.422+Math.sqrt(i)*.172,.079,.114,.067);
  }else{
    for(let i=-2;i<=2;i++)oval(head,coat,i*.061,.134-.013*Math.abs(i),.057,.077,.079,.101);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      oval(g,coat,.138*Math.cos(a),1.256+.04*Math.sin(3*a),.446+.16*Math.sin(a),.086,.144,.088);
    }
    oval(head,muzzle,0,-.063,.166,.116,.091,.116);
  }
  for(const s of [-1,1]){
    const ear=joint(head,s*.117,.109,-.068);
    ear.rotation.z=-s*(camel?.75:.27);
    ear.rotation.x=camel?-.49:-.16;
    const length=camel?.084:.153;
    oval(ear,coat,0,length*.66,0,.058,length,.046);
    oval(ear,camel?mane:0xc98f80,0,length*.72,.028,.036,length*.77,.022);
    if(!camel)oval(ear,s<0?0xfa5864:0x18aaa6,0,.019,.046,.041);
    eye(head,s*.142,.029,.119,camel?.027:.032,0x864525);
    oval(head,mane,s*.142,.066,.114,.041,.012,.046).rotation.z=-s*.22;
    const reach=camel?.347:.229;
    oval(head,muzzle,s*.052,-.064,reach,.076,.064,.082);
    oval(head,ink,s*.039,-.034,reach+.071,.022,.012,.011).rotation.z=s*.39;
    taper(head,0x68423a,[0,-.101,reach+.067],[s*.067,-.101,reach+.064],.005,.002);
    for(const f of [1,-1]){
      const top=y-.086, bend=f===1?.022:-.078;
      const leg=joint(g,s*.197,top,f*d*.627);
      legs.push(leg);
      oval(leg,coat,0,-.033,0,.136,.236,.169);
      taper(leg,coat,[0,-.09,0],[0,-top*.57,bend],camel?.101:.116,.059);
      oval(leg,camel?mane:coat,0,-top*.57,bend,.069,.086,.068);
      taper(leg,camel?coat:muzzle,[0,-top*.57,bend],[0,-top+.081,0],.057,.043);
      for(const toe of [-1,1])oval(leg,camel?0x67442a:0x403336,toe*.034,-top+.056,.032,.048,.056,camel?.122:.091);
    }
  }
  const cy=camel?1.388:1.563,cz=camel?.902:.474;
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    oval(g,[gold,0x168a92,0xce3843][i%3],.158*Math.cos(a),cy-.046*Math.sin(a),cz+.177*Math.sin(a),.026);
  }
  taper(g,gold,[0,cy-.074,cz+.192],[0,cy-.159,cz+.21],.035,.064);
  oval(g,ink,0,cy-.163,cz+.21,.018);
  const tail=joint(g,0,y+.121,-d*.94);
  if(camel){
    taper(tail,coat,[0,0,0],[0,-.441,-.051],.042,.019);
    oval(tail,mane,0,-.467,-.057,.049,.113,.058);
  }else oval(tail,coat,0,.036,-.063,.091,.144,.089).rotation.x=-.72;
  g.userData={legs,tail};
  return finish(g);
}

export const buildLlama=(coat=0xf5e6cf)=>caravan(false,coat);
export const buildCamel=(coat=0xcf8944)=>caravan(true,coat);
