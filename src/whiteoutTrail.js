// ------------------------------------------------------------
//  ❄️  THE WHITEOUT TRAIL — how you FIND Frostpine
//
//  At the north edge of the Pine Forest there's an old sled shed, and a
//  husky team that's been waiting for a musher. Mush north into a howling
//  whiteout: follow the old stone cairns (you only see the next one when
//  you're close), light their frozen lanterns to warm up, cross the long
//  ice bridge over the crevasse on foot… and then the storm breaks, the
//  aurora ripples over the sky, and there below is Frostpine.
//
//  Kept GENTLE on purpose: lots of warmth, lanterns refill it, a lost
//  musher gets a nudge from the huskies, and a slip on the bridge just
//  puts you back at its head.
//
//  Its own little world (own scene + camera), like riverRun.js: main.js
//  hands it the frame while it's on.
//
//  Sled:   A/D steer · W mush faster · S brake
//  Bridge: W/S walk · A/D step sideways · Space jump the gaps
// ------------------------------------------------------------
import * as THREE from "three";

// ---- 🗺️ the trail ----
const N = 23; // trail points
const PATH = Array.from({ length: N }, (_, i) => ({ x: Math.sin(i * 0.5) * 22 + Math.sin(i * 0.17) * 34, z: -i * 30 }));
const CAIRNS = [3, 6, 9, 12, 15, 18, 21];
const END = PATH[N - 1];
const BRIDGE_LEN = 50;
const BRIDGE_W = 3.4;
const HOLES = new Set([12, 13, 27, 28, 40]); // (missing planks — jump!)
const CRACKED = new Set([8, 20, 33, 45]); // (they give way if you stop on them)

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** how far (x, z) is from the trail, and which segment is nearest */
function trailDist(x, z) {
  let best = Infinity;
  let seg = 0;
  for (let i = 0; i < N - 1; i++) {
    const a = PATH[i], b = PATH[i + 1];
    const dx = b.x - a.x, dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - (a.x + dx * t), z - (a.z + dz * t));
    if (d < best) {
      best = d;
      seg = i;
    }
  }
  return { d: best, seg };
}
const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true, ...extra });
function glowTex() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.5)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** a little low-poly husky */
function husky(R) {
  const g = new THREE.Group();
  const coat = mat(R() < 0.5 ? 0x8a8f98 : 0x5a5e66), belly = mat(0xeef0f2);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.95), coat);
  body.position.y = 0.55;
  const under = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.8), belly);
  under.position.y = 0.36;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.36), coat);
  head.position.set(0, 0.82, -0.55);
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), belly);
  snout.position.set(0, 0.76, -0.8);
  g.add(body, under, head, snout);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 4), coat);
    ear.position.set(s * 0.1, 1.04, -0.5);
    g.add(ear);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 5), belly);
  tail.position.set(0, 0.8, 0.5);
  tail.rotation.x = -0.9;
  g.add(tail);
  const legs = [];
  for (const [lx, lz] of [[-0.14, -0.32], [0.14, -0.32], [-0.14, 0.32], [0.14, 0.32]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.1), coat);
    leg.position.set(lx, 0.18, lz);
    g.add(leg);
    legs.push(leg);
  }
  g.userData.legs = legs;
  return g;
}

// ======================================================================
//  🏗️ building it (once)
// ======================================================================
let W = null;
function build(buildThistle) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 1500);
  const R = rng(2024);
  const glow = glowTex();
  scene.background = new THREE.Color(0xdfe6ee);
  scene.fog = new THREE.FogExp2(0xdfe6ee, 0.055);
  const hemi = new THREE.HemisphereLight(0xeef4ff, 0x9aa8b8, 1.3);
  const sun = new THREE.DirectionalLight(0xffffff, 0.7);
  sun.position.set(-20, 60, 30);
  scene.add(hemi, sun);

  // the snowfield (this side of the crevasse) and the far side
  const snowM = mat(0xf4f7fb);
  const near = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), snowM);
  near.position.set(END.x, 0, END.z + 450 - 1);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(900, 140).rotateX(-Math.PI / 2), snowM);
  far.position.set(END.x, 0, END.z - BRIDGE_LEN - 1 - 70);
  scene.add(near, far);
  // the crevasse: deep blue ice walls going down into nothing
  const iceM = mat(0x7fa6c8, { emissive: 0x0a1a2a });
  for (const side of [0, 1]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(900, 120, 2), iceM);
    wall.position.set(END.x, -60, side ? END.z - BRIDGE_LEN - 1 : END.z - 1);
    scene.add(wall);
  }
  const deep = new THREE.Mesh(new THREE.PlaneGeometry(900, BRIDGE_LEN).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x0a1424 }));
  deep.position.set(END.x, -110, END.z - 1 - BRIDGE_LEN / 2);
  scene.add(deep);

  // 🌲 snowy pines, 🪨 boulders, ❄️ drifts
  const pineM = mat(0x2f4a3c), snowCap = mat(0xffffff), trunkM = mat(0x4a3424), rockM = mat(0x6a7078);
  const solids = []; // { x, z, r }
  const drifts = []; // { x, z, r }
  const pineG = new THREE.ConeGeometry(1.8, 5, 7), capG = new THREE.ConeGeometry(1.1, 2, 7);
  for (let i = 0; i < 520; i++) {
    const x = END.x + (R() - 0.5) * 260, z = 20 - R() * (-END.z + 40);
    const t = trailDist(x, z);
    if (t.d < 9) continue;
    const g = new THREE.Group();
    const s = 0.8 + R() * 0.9;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.4, 5), trunkM);
    tr.position.y = 0.7;
    const cone = new THREE.Mesh(pineG, pineM);
    cone.position.y = 3.6;
    const cap = new THREE.Mesh(capG, snowCap);
    cap.position.y = 5.4;
    g.add(tr, cone, cap);
    g.scale.setScalar(s);
    g.position.set(x, 0, z);
    scene.add(g);
    solids.push({ x, z, r: 1.1 * s });
  }
  for (let s = 40; s < -END.z - 20; s += 34 + R() * 20) {
    // a boulder right on the trail (steer round it) — and a drift (slows you)
    const i = Math.min(N - 2, Math.floor(s / 30));
    const a = PATH[i], b = PATH[i + 1], k = (s - i * 30) / 30;
    const x = a.x + (b.x - a.x) * k + (R() - 0.5) * 5, z = a.z + (b.z - a.z) * k;
    if (R() < 0.6) {
      const rr = 1 + R() * 0.7;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), rockM);
      rock.position.set(x, rr * 0.5, z);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(rr * 0.8, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), snowCap);
      cap.position.set(x, rr * 0.75, z);
      scene.add(rock, cap);
      solids.push({ x, z, r: rr });
    } else {
      const dr = 3 + R() * 1.5;
      const drift = new THREE.Mesh(new THREE.SphereGeometry(dr, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), snowM);
      drift.scale.y = 0.35;
      drift.position.set(x, 0, z);
      scene.add(drift);
      drifts.push({ x, z, r: dr });
    }
  }

  // 🏮 the cairns: stacked stones, a post, a frozen lantern
  const stoneM = mat(0x8a8f96);
  const cairns = CAIRNS.map((pi) => {
    const p = PATH[pi];
    const x = p.x + 3, z = p.z;
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75 - k * 0.12, 0), stoneM);
      st.position.y = 0.45 + k * 0.6;
      st.rotation.y = k;
      g.add(st);
    }
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 5), trunkM);
    post.position.y = 3;
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.42), new THREE.MeshBasicMaterial({ color: 0x9fc4e0 }));
    lamp.position.y = 3.95;
    // (unlit: a faint blue glimmer — you can make it out a little way into the storm)
    const glim = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xbfe4ff, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    glim.scale.setScalar(5);
    glim.position.y = 3.95;
    const warm = new THREE.PointLight(0xffb060, 0, 26, 1.4);
    warm.position.y = 4.2;
    g.add(post, lamp, glim, warm);
    g.position.set(x, 0, z);
    scene.add(g);
    solids.push({ x, z, r: 0.8 });
    return { x, z, g, lamp, glim, warm, lit: false };
  });

  // 🌉 the ice bridge: planks on two ropes, over the crevasse
  const plankM = mat(0x8a6a48), crackM = mat(0x6a5a4a), ropeM = mat(0xc8b48a);
  const planks = [];
  for (let i = 0; i < BRIDGE_LEN; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_W, 0.18, 0.86), CRACKED.has(i) ? crackM : plankM);
    m.position.set(END.x, -0.1, END.z - 1 - i - 0.5);
    m.rotation.z = (R() - 0.5) * 0.04;
    m.visible = !HOLES.has(i);
    scene.add(m);
    if (CRACKED.has(i)) {
      const crack = new THREE.Mesh(new THREE.BoxGeometry(BRIDGE_W * 0.7, 0.03, 0.05), new THREE.MeshBasicMaterial({ color: 0x2a2018 }));
      crack.position.y = 0.1;
      crack.rotation.y = 0.3;
      m.add(crack);
    }
    planks.push({ m, i, t: 0, gone: HOLES.has(i) });
  }
  for (const s of [-1, 1]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, BRIDGE_LEN + 2, 5).rotateX(Math.PI / 2), ropeM);
    rope.position.set(END.x + s * (BRIDGE_W / 2 + 0.1), 0.9, END.z - 1 - BRIDGE_LEN / 2);
    scene.add(rope);
    for (let i = 0; i <= BRIDGE_LEN; i += 5) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 4), trunkM);
      post.position.set(END.x + s * (BRIDGE_W / 2 + 0.1), 0.4, END.z - 1 - i);
      scene.add(post);
    }
  }

  // ❄️ blowing snow (follows the camera)
  const SN = 1600;
  const sp = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) sp.set([(R() - 0.5) * 60, R() * 22, (R() - 0.5) * 60], i * 3);
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false }));
  snow.frustumCulled = false;
  scene.add(snow);

  // 🏔️ beyond: Frostpine in its valley, under the aurora (hidden till the storm breaks)
  const beyond = new THREE.Group();
  const V = { x: END.x, y: -38, z: END.z - BRIDGE_LEN - 230 };
  const valley = new THREE.Mesh(new THREE.CircleGeometry(170, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xcfdcea, roughness: 1, fog: false }));
  valley.position.set(V.x, V.y, V.z);
  beyond.add(valley);
  // the slope down into it
  const slope = new THREE.Mesh(new THREE.PlaneGeometry(500, 140).rotateX(-Math.PI / 2 + 0.28), new THREE.MeshStandardMaterial({ color: 0xe2eaf2, roughness: 1, fog: false }));
  slope.position.set(END.x, -19, END.z - BRIDGE_LEN - 1 - 135);
  beyond.add(slope);
  const iceTower = new THREE.MeshStandardMaterial({ color: 0xbcd8f0, roughness: 0.35, metalness: 0.1, emissive: 0x1a3a5a, emissiveIntensity: 0.8, flatShading: true, fog: false });
  const goldTop = new THREE.MeshStandardMaterial({ color: 0xf0c860, emissive: 0x6a4a10, flatShading: true, fog: false });
  for (let i = 0; i < 26; i++) {
    const a = R() * Math.PI * 2, d = 20 + R() * 95;
    const h = 10 + R() * 26;
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.6 + R(), 2.6 + R() * 1.5, h, 6), iceTower);
    tw.position.set(V.x + Math.cos(a) * d, V.y + h / 2, V.z + Math.sin(a) * d * 0.6);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3 + R(), 6 + R() * 4, 6), R() < 0.3 ? goldTop : iceTower);
    roof.position.set(tw.position.x, V.y + h + 3, tw.position.z);
    beyond.add(tw, roof);
  }
  // the Snow King's palace, at the top of the town
  const palace = new THREE.Group();
  const keep = new THREE.Mesh(new THREE.CylinderGeometry(9, 13, 46, 8), iceTower);
  keep.position.y = 23;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(10, 26, 8), iceTower);
  spire.position.y = 59;
  const crown = new THREE.Mesh(new THREE.TorusGeometry(4, 0.8, 6, 12), goldTop);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 72;
  palace.add(keep, spire, crown);
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.CylinderGeometry(4, 5.5, 34, 7), iceTower);
    side.position.set(s * 15, 17, 3);
    const top = new THREE.Mesh(new THREE.ConeGeometry(5.5, 16, 7), iceTower);
    top.position.set(s * 15, 42, 3);
    palace.add(side, top);
  }
  palace.position.set(V.x, V.y, V.z - 70);
  beyond.add(palace);
  // windows + chimney smoke glow — warm gold dots all over town
  for (let i = 0; i < 160; i++) {
    const a = R() * Math.PI * 2, d = R() * 120;
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: R() < 0.8 ? 0xffc870 : 0x9fe0ff, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    g.scale.setScalar(1.5 + R() * 2.5);
    g.position.set(V.x + Math.cos(a) * d, V.y + 2 + R() * 30, V.z + Math.sin(a) * d * 0.6 - 10);
    beyond.add(g);
  }
  // 🌌 the aurora: great rippling curtains of green and violet
  const auroraM = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uA: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    fog: false,
    vertexShader: `uniform float uTime; varying vec2 vUv;
      void main(){ vUv = uv; vec3 p = position; p.z += sin(p.x*0.012 + uTime*0.4)*30.0 + sin(p.x*0.03 + uTime*0.7)*10.0;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0); }`,
    fragmentShader: `uniform float uTime; uniform float uA; varying vec2 vUv;
      void main(){ float rays = 0.55 + 0.45*sin(vUv.x*90.0 + uTime*1.3 + sin(vUv.x*20.0+uTime)*2.0);
        float fade = smoothstep(0.0,0.25,vUv.y) * (1.0 - smoothstep(0.55,1.0,vUv.y)) * smoothstep(0.0,0.1,vUv.x) * (1.0-smoothstep(0.9,1.0,vUv.x));
        vec3 col = mix(vec3(0.2,1.0,0.55), vec3(0.65,0.35,1.0), smoothstep(0.35,0.95,vUv.y));
        gl_FragColor = vec4(col*rays*fade*uA*0.85, 1.0); }`,
  });
  for (let k = 0; k < 3; k++) {
    const cur = new THREE.Mesh(new THREE.PlaneGeometry(700, 120, 80, 1), auroraM);
    cur.position.set(END.x + (k - 1) * 80, 95 + k * 18, END.z - 420 - k * 70);
    cur.rotation.y = (k - 1) * 0.12;
    beyond.add(cur);
  }
  // ✨ stars
  const ST = 900, stp = new Float32Array(ST * 3);
  for (let i = 0; i < ST; i++) {
    const a = R() * Math.PI * 2, e = 0.08 + R() * 1.3;
    stp.set([END.x + Math.cos(a) * Math.cos(e) * 900, Math.sin(e) * 900, END.z + Math.sin(a) * Math.cos(e) * 900], i * 3);
  }
  const stg = new THREE.BufferGeometry();
  stg.setAttribute("position", new THREE.BufferAttribute(stp, 3));
  const stars = new THREE.Points(stg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  beyond.add(stars);
  beyond.visible = false;
  scene.add(beyond);

  // 🛷 the sled, the team, and Thistle
  const sled = new THREE.Group();
  const runnerM = mat(0x5a3a22), deckM = mat(0x9a6a3a), blanketM = mat(0xb83a3a);
  for (const s of [-1, 1]) {
    const run = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.4), runnerM);
    run.position.set(s * 0.45, 0.05, 0);
    const tip = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 4, 8, Math.PI), runnerM);
    tip.rotation.y = Math.PI / 2;
    tip.position.set(s * 0.45, 0.3, -1.2);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 4), runnerM);
    handle.position.set(s * 0.4, 0.75, 1.1);
    sled.add(run, tip, handle);
  }
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1, 0.1, 2), deckM);
  deck.position.y = 0.28;
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.8), blanketM);
  blanket.position.set(0, 0.36, -0.4);
  sled.add(deck, blanket);
  const thistle = buildThistle();
  thistle.position.set(0, 0.32, 0.5);
  thistle.rotation.y = Math.PI;
  sled.add(thistle);
  const dogs = [];
  for (let k = 0; k < 4; k++) {
    const d = husky(R);
    d.position.set(k % 2 ? 0.45 : -0.45, 0, -2.4 - Math.floor(k / 2) * 1.35);
    sled.add(d);
    dogs.push(d);
  }
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.4, 3).rotateX(Math.PI / 2), ropeM);
  line.position.set(0, 0.5, -2.6);
  sled.add(line);
  const lantern = new THREE.PointLight(0xffd8a0, 1.2, 14, 1.5);
  lantern.position.set(0, 1.6, 0.6);
  sled.add(lantern);
  scene.add(sled);

  return { scene, camera, hemi, sun, solids, drifts, cairns, planks, snow, sp, beyond, stars, auroraM, sled, thistle, dogs };
}

// ======================================================================
//  🎮 playing it
// ======================================================================
let run = null;
export const whiteoutActive = () => !!run;

const CSS = `
body.whiteout-running > *:not(#whiteout):not(canvas):not(#cs-fade):not(#cs-caption):not(.cs-bar):not(script):not(style){visibility:hidden!important}
#whiteout{position:fixed;inset:0;pointer-events:none;z-index:9000;font-family:Georgia,serif;color:#fff;text-shadow:0 2px 6px #000b}
#whiteout .top{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;font-size:20px;white-space:nowrap}
#whiteout .warm{width:min(300px,40vw);height:14px;border-radius:8px;background:#0005;overflow:hidden;border:1px solid #fff8}
#whiteout .warm i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#7fc8ff,#ffb060,#ff7040)}
#whiteout .nose{position:absolute;top:60px;left:50%;transform:translateX(-50%);font-size:18px;opacity:0;transition:opacity .4s;text-align:center}
#whiteout .nose b{display:inline-block;font-size:30px}
#whiteout .msg{position:absolute;top:26%;left:50%;transform:translateX(-50%);font-size:22px;text-align:center;opacity:0;transition:opacity .4s;max-width:80vw}
#whiteout .keys{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);font:13px system-ui,sans-serif;background:#0007;padding:6px 12px;border-radius:10px}
#whiteout .flash{position:absolute;inset:0;opacity:0;transition:opacity .5s}
`;

/** start the Whiteout Trail. o = { buildThistle, warmth(): extra warmth from clothes, onWin(), onQuit(), chime() } */
export function startWhiteout(o) {
  if (run) return;
  W ||= build(o.buildThistle);
  if (document.pointerLockElement) document.exitPointerLock();
  if (!document.getElementById("whiteout-css")) {
    const st = document.createElement("style");
    st.id = "whiteout-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const ov = document.createElement("div");
  ov.id = "whiteout";
  ov.innerHTML = `<div class="top">❄️<div class="warm"><i></i></div>🔥 <span class="cn"></span></div>
    <div class="nose">🐕 the huskies sniff the wind…<br><b>⬆</b></div><div class="msg"></div><div class="flash"></div>
    <div class="keys"></div>`;
  document.body.appendChild(ov);
  document.body.classList.add("whiteout-running");
  const keys = {};
  const r = {
    mode: "sled", x: PATH[0].x, z: PATH[0].z + 6, h: 0, v: 0, warm: 100, lastLit: -1, msgT: 0,
    // bridge (on foot)
    bx: 0, bs: 0, y: 0, vy: 0, gust: 0, falling: 0, reveal: 0, said: {}, offT: 0,
  };
  r.h = Math.atan2(-(PATH[1].x - PATH[0].x), -(PATH[1].z - PATH[0].z));
  const onKey = (e) => {
    const down = e.type === "keydown";
    e.stopImmediatePropagation(); // (the trail has the keys)
    if (["Space", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
    keys[e.code] = down;
    if (down && !e.repeat && e.code === "Space" && r.mode === "bridge" && r.y === 0 && !r.falling) r.vy = 5;
    if (down && !e.repeat && (e.code === "Escape" || e.code === "KeyE") && !r.reveal) end(false);
  };
  addEventListener("keydown", onKey, true);
  addEventListener("keyup", onKey, true);
  const $ = (q) => ov.querySelector(q);
  const say = (t, secs = 2.6) => {
    $(".msg").innerHTML = t;
    $(".msg").style.opacity = 1;
    r.msgT = secs;
  };
  const setKeys = () => ($(".keys").innerHTML = r.mode === "sled"
    ? "🛷 <b>A / D</b> steer · <b>W</b> mush! · <b>S</b> brake · follow the cairns 🏮 · <b>E</b> turn back"
    : "🌉 <b>W / S</b> walk · <b>A / D</b> step sideways (lean into the wind!) · <b>Space</b> jump the gaps · <b>E</b> turn back");
  setKeys();
  function end(won) {
    removeEventListener("keydown", onKey, true);
    removeEventListener("keyup", onKey, true);
    ov.remove();
    document.body.classList.remove("whiteout-running");
    run = null;
    if (won) o.onWin && o.onWin();
    else o.onQuit && o.onQuit();
  }
  // reset the world's state (a second run starts fresh)
  for (const c of W.cairns) {
    c.lit = false;
    c.lamp.material.color.set(0x9fc4e0);
    c.warm.intensity = 0;
  }
  resetBridge();
  W.sled.add(W.thistle);
  W.thistle.position.set(0, 0.32, 0.5);
  W.thistle.rotation.set(0, Math.PI, 0);
  W.beyond.visible = false;
  run = { o, ov, r, keys, onKey, say, setKeys, end, $ };
  say("🐕 Mush! The huskies leap forward — north, into the storm…<br><small>Follow the old stone cairns. Light their lanterns to warm up.</small>", 4);
}
function resetBridge() {
  for (const p of W.planks) {
    p.gone = HOLES.has(p.i);
    p.t = 0;
    p.m.visible = !p.gone;
    p.m.position.y = -0.1;
  }
}

/** one frame — main.js calls this INSTEAD of the game while it's on */
export function whiteoutFrame(dt, renderer) {
  if (!run) return;
  const { r, keys, say, $ } = run;
  const { scene, camera, sled, thistle, dogs } = W;
  const t = performance.now() / 1000;
  const bonus = Math.max(0, run.o.warmth ? run.o.warmth() : 0);
  const drain = 100 / (60 * (1 + bonus)); // (60s of warmth bare-furred — more with winter clothes)

  if (r.mode === "sled") {
    // ---- 🛷 mushing ----
    const want = keys.KeyW || keys.ArrowUp ? 11 : keys.KeyS || keys.ArrowDown ? 2.5 : 7.5;
    let inDrift = false;
    for (const d of W.drifts) if (Math.hypot(r.x - d.x, r.z - d.z) < d.r) inDrift = true;
    r.v += ((inDrift ? want * 0.45 : want) - r.v) * Math.min(1, dt * 2.2);
    const steer = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
    r.h += steer * 1.7 * dt;
    const fx = -Math.sin(r.h), fz = -Math.cos(r.h);
    r.x += fx * r.v * dt;
    r.z += fz * r.v * dt;
    // bumps (trees, rocks): bounce back, a little chill
    for (const s of W.solids) {
      const dx = r.x - s.x, dz = r.z - s.z, d = Math.hypot(dx, dz);
      if (d < s.r + 1.2) {
        r.x = s.x + (dx / d) * (s.r + 1.2);
        r.z = s.z + (dz / d) * (s.r + 1.2);
        if (r.v > 4) {
          r.warm -= 4;
          say("💥 Bump! The sled slews sideways.", 1.2);
        }
        r.v *= 0.3;
      }
    }
    // keep inside the world (and away from the crevasse except at the bridge)
    if (r.z < END.z + 1 && Math.abs(r.x - END.x) > 2.5) {
      r.z = END.z + 1;
      r.v = 0;
    }
    // 🏮 lighting cairns
    W.cairns.forEach((c, i) => {
      const d = Math.hypot(r.x - c.x, r.z - c.z);
      c.glim.material.opacity = c.lit ? 0 : Math.max(0, 1 - d / 55) * 0.85;
      if (!c.lit && d < 6) {
        c.lit = true;
        c.lamp.material.color.set(0xffc860);
        c.warm.intensity = 30;
        r.warm = Math.min(100, r.warm + 50);
        r.lastLit = i;
        run.o.chime && run.o.chime();
        say(i === W.cairns.length - 1 ? "🏮 The last cairn! And ahead… the roar of wind over a great crack in the ice." : `🏮 You light the cairn's lantern — warmth floods back! (${i + 1}/${W.cairns.length})`, 2.4);
      }
    });
    // lost? the huskies nudge you
    const td = trailDist(r.x, r.z);
    r.offT = td.d > 16 ? r.offT + dt : 0;
    const next = W.cairns.find((c) => !c.lit) || { x: END.x, z: END.z };
    if (r.offT > 3) {
      const ang = Math.atan2(next.x - r.x, next.z - r.z) - Math.atan2(fx, fz);
      $(".nose b").style.transform = `rotate(${-ang}rad)`;
      $(".nose").style.opacity = 1;
    } else $(".nose").style.opacity = 0;
    // 🥶 warmth
    r.warm -= drain * (td.d > 16 ? 1.8 : 1) * dt;
    // the huskies run
    sled.position.set(r.x, 0, r.z);
    sled.rotation.y = r.h;
    sled.rotation.z = -steer * 0.06;
    dogs.forEach((d, k) => {
      const ph = t * (6 + r.v * 0.6) + k * 1.3;
      d.position.y = Math.abs(Math.sin(ph)) * 0.12 * Math.min(1, r.v / 4);
      d.userData.legs.forEach((l, j) => (l.rotation.x = Math.sin(ph + j * Math.PI) * 0.6 * Math.min(1, r.v / 3)));
    });
    // 🌉 at the bridge: off the sled, on foot
    if (Math.abs(r.x - END.x) < 3 && r.z < END.z + 3 && W.cairns[W.cairns.length - 1].lit) {
      r.mode = "bridge";
      r.bx = 0;
      r.bs = 0;
      run.setKeys();
      sled.remove(thistle);
      scene.add(thistle);
      thistle.rotation.set(0, Math.PI, 0);
      say("🌉 The ice bridge. The huskies whine and won't step on it — they'll find the long way round.<br><small>You'll cross on foot. Watch for missing planks, cracked ones, and the wind!</small>", 4.5);
    }
  } else if (r.mode === "bridge" && !r.reveal) {
    // ---- 🌉 crossing on foot ----
    const fwd = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const side = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    if (!r.falling) {
      r.bs = Math.max(-1, r.bs + fwd * 4 * dt);
      r.bx += side * 2.6 * dt;
      // 🌬️ gusts: every 6s, a 1.5s warning, then 1s of shove (alternating sides)
      r.gust += dt;
      const cyc = r.gust % 6, dir = Math.floor(r.gust / 6) % 2 ? 1 : -1;
      if (cyc > 3.5 && cyc < 5 && !r.said["g" + Math.floor(r.gust / 6)]) {
        r.said["g" + Math.floor(r.gust / 6)] = true;
        say(`🌬️ A gust is coming from the ${dir > 0 ? "LEFT" : "RIGHT"} — lean into it!`, 1.4);
      }
      if (cyc >= 5) r.bx += dir * 1.7 * dt;
      // jumping
      if (r.y > 0 || r.vy > 0) {
        r.vy -= 11 * dt;
        r.y = Math.max(0, r.y + r.vy * dt);
        if (r.y === 0) r.vy = 0;
      }
      // the plank underfoot
      const pi = Math.floor(r.bs);
      const pl = W.planks[pi];
      if (pl && r.y === 0) {
        if (pl.gone) r.falling = 0.001;
        else if (CRACKED.has(pi)) {
          pl.t += dt;
          pl.m.position.y = -0.1 - (pl.t > 0.4 ? 0.05 : 0);
          if (pl.t > 1.1) {
            pl.gone = true;
            pl.m.visible = false;
            say("💥 Crack! The plank gives way—", 1);
            r.falling = 0.001;
          }
        }
      }
      if (Math.abs(r.bx) > BRIDGE_W / 2 + 0.15) r.falling = 0.001;
      if (r.bs > BRIDGE_LEN + 0.5) {
        r.reveal = 0.001;
        say("…", 1);
      }
    } else {
      // 😮 a slip — down into a snowdrift on a ledge, and back up to the bridge's head
      r.falling += dt;
      r.y -= dt * 9 * r.falling * 3;
      if (r.falling > 0.9) {
        r.falling = 0;
        r.y = 0;
        r.vy = 0;
        r.bs = 0;
        r.bx = 0;
        resetBridge();
        say("😮 Whoa! You land in a soft snowdrift on a ledge, and scramble back up to the start of the bridge. Try again!", 3);
      }
    }
    r.warm -= drain * 0.5 * dt;
    thistle.position.set(END.x + r.bx, r.y, END.z - 1 - r.bs + 0.5);
    thistle.rotation.z = -side * 0.1;
  }

  // ---- 🥶 too cold: the huskies drag you back to the last lantern ----
  if (r.warm <= 0 && !r.reveal) {
    const f = $(".flash");
    f.style.background = "#eaf2ff";
    f.style.opacity = 1;
    setTimeout(() => (f.style.opacity = 0), 600);
    r.warm = 75;
    if (r.mode === "sled") {
      const c = W.cairns[r.lastLit];
      const back = c ? { x: c.x - 3, z: c.z + 4 } : { x: PATH[0].x, z: PATH[0].z + 6 };
      r.x = back.x;
      r.z = back.z;
      r.v = 0;
      say(c ? "🥶 Too cold! The huskies drag you back to the last lantern, and you warm your paws by it." : "🥶 Too cold! The huskies haul you back to the start. Try following the cairns more closely!", 3.4);
    } else {
      r.bs = 0;
      r.bx = 0;
      say("🥶 Too cold to go on — you huddle at the bridge's head and warm up. Try again!", 3);
    }
  }
  r.warm = Math.min(100, r.warm);
  $(".warm i").style.width = `${Math.max(0, r.warm)}%`;
  $(".cn").textContent = `🏮 ${W.cairns.filter((c) => c.lit).length}/${W.cairns.length}`;
  if (r.msgT > 0 && (r.msgT -= dt) <= 0) $(".msg").style.opacity = 0;

  // ---- ❄️ the storm (and the reveal, when it breaks) ----
  let storm = 1;
  if (r.reveal) {
    r.reveal += dt;
    storm = Math.max(0, 1 - r.reveal / 3);
    W.beyond.visible = true;
    W.auroraM.uniforms.uA.value = Math.min(1, r.reveal / 4);
    W.stars.material.opacity = Math.min(1, r.reveal / 3);
    if (!r.said.r1 && r.reveal > 0.6) {
      r.said.r1 = true;
      say("The wind… stops.", 2);
    }
    if (!r.said.r2 && r.reveal > 3) {
      r.said.r2 = true;
      say("The storm breaks — and there, under the rippling aurora…", 3);
    }
    if (!r.said.r3 && r.reveal > 6.2) {
      r.said.r3 = true;
      say("✨ <b>FROSTPINE</b> — the Northern City ✨", 4);
    }
    if (r.reveal > 10 && !r.said.white) {
      r.said.white = true;
      const f = $(".flash");
      f.style.transition = "opacity 1.2s";
      f.style.background = "#fff";
      f.style.opacity = 1;
    }
    if (r.reveal > 11.4) {
      run.end(true);
      return;
    }
  }
  W.auroraM.uniforms.uTime.value = t;
  const night = 1 - storm;
  const col = new THREE.Color(0xdfe6ee).lerp(new THREE.Color(0x081226), night);
  scene.background.copy(col);
  scene.fog.color.copy(col);
  scene.fog.density = 0.055 * storm + 0.0012;
  W.hemi.color.set(0xeef4ff).lerp(new THREE.Color(0x8aa8e0), night);
  W.hemi.intensity = 1.3 - night * 0.6;
  W.snow.material.opacity = 0.9 * storm;
  // the blowing snow streams past the camera
  const sp = W.sp;
  const base = r.mode === "sled" ? { x: r.x, z: r.z } : { x: END.x + r.bx, z: END.z - r.bs };
  for (let i = 0; i < sp.length; i += 3) {
    sp[i] += dt * 9;
    sp[i + 1] -= dt * 3;
    if (sp[i] > 30) sp[i] -= 60;
    if (sp[i + 1] < 0) sp[i + 1] += 22;
  }
  W.snow.geometry.attributes.position.needsUpdate = true;
  W.snow.position.set(base.x, 0, base.z);

  // ---- 🎥 the camera ----
  if (r.mode === "sled") {
    const fx = -Math.sin(r.h), fz = -Math.cos(r.h);
    camera.position.set(r.x - fx * 6.5, 3.2, r.z - fz * 6.5);
    camera.lookAt(r.x + fx * 8, 1, r.z + fz * 8);
  } else if (!r.reveal) {
    camera.position.set(END.x + r.bx * 0.5, 2.6 + Math.max(r.y, 0) * 0.3, END.z - 1 - r.bs + 5);
    camera.lookAt(END.x + r.bx * 0.7, 0.4, END.z - 1 - r.bs - 8);
  } else {
    // (rising up over Thistle's shoulder to see the whole valley)
    const k = THREE.MathUtils.smoothstep(r.reveal, 0, 6);
    const from = new THREE.Vector3(END.x, 2.6, END.z - BRIDGE_LEN + 4);
    const to = new THREE.Vector3(END.x + 6, 9, END.z - BRIDGE_LEN - 2);
    camera.position.lerpVectors(from, to, k);
    camera.lookAt(END.x, THREE.MathUtils.lerp(0.5, -10, k), END.z - BRIDGE_LEN - 1 - THREE.MathUtils.lerp(12, 220, k));
  }
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

/** (for tests) */
export const whiteoutState = () => (run ? { mode: run.r.mode, x: run.r.x, z: run.r.z, warm: run.r.warm, bs: run.r.bs, reveal: run.r.reveal, lit: W.cairns.filter((c) => c.lit).length } : null);
export const whiteoutCheat = (what) => {
  if (!run) return;
  const { r } = run;
  if (what === "cairns") {
    for (const c of W.cairns) c.lit = true;
    r.x = END.x;
    r.z = END.z + 2;
  }
  if (what === "bridge") r.bs = BRIDGE_LEN + 1;
};
