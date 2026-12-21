import {MathUtils} from 'three';

const circle=2*Math.PI, unit=.9/668;
const {smoothstep}=MathUtils;

// One full cycle per foot, starting at heel contact. Angles in radians.
// Phase, hip, knee, boot pitch, opposite swing of same-side arm, elbow.
const walk=[
  [0,   -.38,.08,-.13, .31,-.20],
  [.12, -.30,.22, 0,   .24,-.14],
  [.32, -.03,.06, 0,  -.05,-.17],
  [.51,  .28,.08, .015,-.30,-.28],
  [.62,  .24,.39, .105,-.31,-.34],
  [.75, -.45,.86, .075,-.09,-.38],
  [.90, -.57,.36,-.04, .21,-.28],
];
const jog=[
  [0,   -.48,.22,-.06, .57,-.78],
  [.11, -.45,.69, 0,   .34,-.62],
  [.26,  .06,.41, .04,-.19,-.82],
  [.40,  .48,.18, .34,-.55,-1.02],
  [.53,  .17,1.02,.46,-.48,-1.17],
  [.68, -.84,1.44,.18, .02,-1.08],
  [.81,-1.01,.96, .04, .46,-.96],
  [.94, -.65,.32,-.08, .62,-.84],
];
const run=[
  [0,   -.63,.31, .08, .90,-.67],
  [.08, -.45,.84, .01, .46,-.49],
  [.19,  .23,.43, .14,-.24,-.81],
  [.29,  .78,.13, .75,-.74,-1.11],
  [.44,  .51,1.07,1.1,-.83,-1.35],
  [.56, -.39,1.86,.82,-.51,-1.41],
  [.70,-1.45,1.76,.28, .14,-1.21],
  [.80,-1.48,1.14,.04, .68,-.87],
  [.92, -.97,.32,-.09,1.01,-.79],
];

// Half-cycle tracks: belt shift, shoulder turn, torso pitch, bank, pelvis turn.
// Side-to-side channels reverse when the next foot takes the load.
const stroll=[
  [0,   .004,-.060,-.025, .004,.047],
  [.12,-.003,-.050,-.006,-.008,.036],
  [.27,-.009,-.006,-.036,-.019,.003],
  [.41,-.007, .042,-.042,-.012,-.034],
];
const spring=[
  [0,   -.004,-.13,.105,-.021,.05],
  [.10, -.014,-.06,.164,-.043,.014],
  [.21, -.011, .04,.113,-.019,-.034],
  [.35, -.002, .15,.061, .008,-.071],
  [.44,  .002, .16,.074, .015,-.066],
];
const dash=[
  [0,   -.003,-.19,.36,-.068,.097],
  [.075,-.009,-.07,.43,-.074,.048],
  [.17, -.006, .10,.39,-.038,-.065],
  [.29,  .001, .26,.31, .058,-.136],
  [.405, .003, .25,.28, .084,-.125],
];
function mirror(keys){
  return keys.concat(keys.map(([t,x,y,p,b,h])=>[t+.5,-x,-y,p,-b,-h]));
}
const walkBody=mirror(stroll), jogBody=mirror(spring), runBody=mirror(dash);

// Cyclic Hermite interpolation with flat tangents at joint extremes.
function tangent(a,b,c){
  return (b-a)*(c-b)<=0 ? 0 : 2*(b-a)*(c-b)/(c-a);
}
function sample(keys,t,out,weight){
  if(!weight)return;
  const n=keys.length;
  let i=0;
  while(i+1<n && keys[i+1][0]<=t)i++;
  const a=keys[(i+n-1)%n], b=keys[i], c=keys[(i+1)%n], d=keys[(i+2)%n];
  const f=(t-b[0])/((c[0]||1)-b[0]), g=1-f;
  for(let k=1;k<=5;k++){
    out[k]+=weight*(b[k]+(c[k]-b[k])*f*f*(3-2*f)
      +f*g*(g*tangent(a[k],b[k],c[k])-f*tangent(b[k],c[k],d[k])));
  }
}

// Round fast reversals once at load time. Sample across the
// loop boundary too so the shoulders and wrists flow through foot strike.
function soften(keys){
  const count=96;
  return Array.from({length:count},(_,i)=>{
    const frame=[i/count,0,0,0,0,0];
    let total=0;
    for(let offset=-10;offset<=10;offset++){
      const weight=Math.exp(-.5*(offset/4)**2);
      sample(keys,((i+offset+count)%count)/count,frame,weight);
      total+=weight;
    }
    for(let k=1;k<=5;k++)frame[k]/=total;
    return frame;
  });
}
const walkLegs=soften(walk), jogLegs=soften(jog), sprintLegs=soften(run);
const strollTorso=soften(walkBody), springTorso=soften(jogBody), sprintBody=soften(runBody);

export function stepPhase(distance,pace){
  return distance*circle/(.42+.14*smoothstep(pace,.5,1)+.68*smoothstep(pace,1,3));
}

export function stride(mouse,phase,base=0,pace=1,landing=0){
  const u=mouse.userData, t=phase/circle-Math.floor(phase/circle);
  const moving=smoothstep(pace,0,.45);
  const w=moving*(1-smoothstep(pace,.55,.98)), r=moving*smoothstep(pace,1.1,2.6);
  const j=moving-w-r;
  const body=[0,0,0,0,0,0];
  sample(strollTorso,t,body,w);
  sample(springTorso,t,body,j);
  sample(sprintBody,t,body,r);
  const [,shift,turn,lean,bank,twist]=body;
  u.waist.position.x=u.pelvis.position.x=shift;
  u.waist.rotation.set(lean,turn,bank,'YXZ');
  u.pelvis.rotation.y=twist;
  // Keep his gaze down the trail while the shoulders drive across it.
  u.head.rotation.x+=-.81*lean+.028*w*Math.sin(phase*2);
  u.head.rotation.y=-.86*turn;
  u.head.rotation.z=-.78*bank;
  u.pack.rotation.x=(.012*w+.072*j+.06*r)*Math.sin(2*phase-1.2);
  u.tail.rotation.x=.02*w+.25*j+.87*r+(.095*j+.065*r)*Math.sin(2*phase-1);

  let support=0;
  for(const side of [0,1]){
    const hip=side?u.legR:u.legL, arm=side?u.armR:u.armL;
    const {knee,ankle,elbow}=hip.userData;
    const local=(t+.5*side)%1, pose=[0,0,0,0,0,0];
    sample(walkLegs,local,pose,w);
    sample(jogLegs,local,pose,j);
    sample(sprintLegs,local,pose,r);
    const thigh=pose[1]-.36*landing;
    hip.rotation.x=thigh;
    knee.rotation.x=pose[2]+.68*landing;
    const shin=thigh+knee.rotation.x;
    ankle.rotation.x=pose[3]-shin;
    support=Math.max(support,80*Math.cos(thigh)+93*Math.cos(shin));
    if(!arm.userData.carry){
      // Loose low hands on a walk, tucked forearms on a jog, wide rear
      // sweep and inward drive across the chest at full sprint.
      const sign=side?1:-1;
      const drive=Math.cos(phase)*sign;
      arm.rotation.x=pose[4]-.22*landing-.7*lean;
      arm.rotation.z=sign*(.038*w+.13*j+r*(.29-.16*drive));
      arm.rotation.y=sign*(.05*w-.16*j-r*(.24+.32*drive));
      elbow.rotation.x=pose[5];
    }
  }

  // Follow one continuous arc per step instead of swapping support legs
  // in midair. Lowest just after contact, highest just after push-off.
  const grounded=(support-173)*unit;
  const sprintHeight=.008-.018*Math.cos(2*phase-1.08);
  const jogHeight=.004-.015*Math.cos(2*phase-1.38);
  const walkHeight=-.003-.004*Math.cos(2*phase-.25)+.0016*Math.sin(4*phase);
  const height=w*walkHeight+j*jogHeight+r*sprintHeight;
  mouse.position.y=base+height+(grounded-height)*landing;
  mouse.rotation.x+=.09*landing;
  mouse.rotation.z=0;
  u.tail.rotation.y=.16*w*Math.sin(phase-.8)+.20*j*Math.sin(phase-.25)+.10*r*Math.cos(phase);
}
