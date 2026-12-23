// ------------------------------------------------------------
//  🎈  THE HARVEST WIND — how you FIND Golden Hollow
//
//  At the sunny east edge of the Great Forest an old patched balloon is tied
//  to a stump, with a farmer's note: "Ride the warm wind east, and it'll
//  bring you home to the Hollow." A balloon can't steer — it can only go UP
//  and DOWN. Every height has its own wind (low · middle · high), and they
//  change as you go: read the ribbons, climb or sink into the wind that's
//  blowing EAST. Dodge the grumpy thunderclouds, ring the bell at the hawk,
//  catch floating seed-pods for burner fuel… and at sunset the windmills
//  rise over the hill, and there's Golden Hollow.
//
//  Gentle on purpose: run out of fuel and you just bump down in a field, a
//  farmer-mouse tops you up, and up you go again.
//
//  Its own little world (own scene + camera), like riverRun.js.
//  Controls: W / Space burner (up) · S let air out (down) · E ring the bell
// ------------------------------------------------------------
import * as THREE from "three";

// ---- 🌬️ the winds: seven stretches of sky, each with its own three winds ----
const SEG = 120;
const WINDS = [
  { low: 3, mid: 7, high: -3 }, // (1) the middle wind goes east
  { low: 7, mid: -4, high: 3 }, // (2) low
  { low: -3, mid: 2, high: 8 }, // (3) high
  { low: 7, mid: -4, high: -4 }, // (4) low
  { low: -4, mid: 8, high: 2 }, // (5) middle
  { low: 2, mid: -3, high: 8 }, // (6) high
  { low: 3, mid: 7, high: 3 }, // (7) the last stretch, home on the middle wind
];
const END = SEG * WINDS.length; // (840 — then the Hollow)
const PACE = 4; // (the winds really whoosh you along — a good wind is ~30 a second)
const LOW_TOP = 18, MID_TOP = 34, SKY_TOP = 52;
const layerOf = (y) => (y < LOW_TOP ? "low" : y < MID_TOP ? "mid" : "high");
function windAt(x, y) {
  const i = Math.max(0, Math.min(WINDS.length - 1, Math.floor(x / SEG)));
  const f = THREE.MathUtils.smoothstep(x - i * SEG, SEG - 20, SEG); // (blending into the next stretch)
  const W1 = WINDS[i], W2 = WINDS[Math.min(WINDS.length - 1, i + 1)];
  const at = (Wd) => {
    // blend between layers a little at their edges
    const lm = THREE.MathUtils.smoothstep(y, LOW_TOP - 2, LOW_TOP + 2), mh = THREE.MathUtils.smoothstep(y, MID_TOP - 2, MID_TOP + 2);
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(Wd.low, Wd.mid, lm), Wd.high, mh);
  };
  return THREE.MathUtils.lerp(at(W1), at(W2), f);
}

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
const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, flatShading: true, ...extra });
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
/** patchwork balloon cloth */
function clothTex() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const x = c.getContext("2d");
  const cols = ["#e8a23a", "#c8452e", "#f2d27a", "#6a8a3a", "#e8a23a", "#c8452e", "#f2d27a", "#8a5a9a"];
  for (let i = 0; i < 16; i++) {
    x.fillStyle = cols[i % cols.length];
    x.fillRect(i * 16, 0, 16, 128);
  }
  // patches
  const R = rng(5);
  for (let i = 0; i < 14; i++) {
    x.fillStyle = ["#d8c49a", "#9a6a3a", "#f0e0b0"][i % 3];
    const px = R() * 240, py = R() * 110;
    x.fillRect(px, py, 10 + R() * 10, 8 + R() * 10);
    x.strokeStyle = "#5a3a1a";
    x.setLineDash([2, 2]);
    x.strokeRect(px, py, 10, 8);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ======================================================================
//  🏗️ building it (once)
// ======================================================================
let W = null;
function build(buildThistle) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 2500);
  const R = rng(919);
  const glow = glowTex();
  scene.background = new THREE.Color(0x9fd0f0);
  scene.fog = new THREE.Fog(0xcfe4f0, 120, 520);
  const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x8a7a3a, 1.1);
  const sun = new THREE.DirectionalLight(0xfff0c8, 1.7);
  sun.position.set(200, 160, 100);
  scene.add(hemi, sun);

  // 🌾 the ground: forest at the start, then the golden plains
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(END + 900, 900).rotateX(-Math.PI / 2), mat(0x9ab04a));
  ground.position.set((END + 900) / 2 - 200, 0, 0);
  scene.add(ground);
  const fieldCols = [0xe8c454, 0xd8b040, 0xc8a83a, 0xb0b84a, 0xe0c870, 0x9aa840, 0xd89a3a];
  for (let x = 90; x < END + 500; x += 34) {
    for (let z = -300; z < 300; z += 30) {
      if (R() < 0.12) continue;
      const f = new THREE.Mesh(new THREE.PlaneGeometry(30 + R() * 8, 26 + R() * 8).rotateX(-Math.PI / 2), mat(fieldCols[Math.floor(R() * fieldCols.length)]));
      f.position.set(x + R() * 6, 0.05 + R() * 0.05, z + R() * 6);
      f.rotation.y = (R() - 0.5) * 0.2;
      scene.add(f);
    }
  }
  // forest trees at the start
  const pineM = mat(0x3f6a3a), leafM = mat(0x5a8a3a), trunkM = mat(0x5a3a22);
  for (let i = 0; i < 220; i++) {
    const x = -200 + R() * 290, z = (R() - 0.5) * 500;
    if (Math.abs(z) < 12 && x > -20 && x < 10) continue;
    const g = new THREE.Group();
    const h = 6 + R() * 8;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, h, 5), trunkM);
    tr.position.y = h / 2;
    const top = R() < 0.5 ? new THREE.Mesh(new THREE.ConeGeometry(3.5, 9, 6), pineM) : new THREE.Mesh(new THREE.IcosahedronGeometry(4, 0), leafM);
    top.position.y = h + 3;
    g.add(tr, top);
    g.position.set(x, 0, z);
    scene.add(g);
  }
  // hay bales, sunflowers, little windmills over the plains
  const hayM = mat(0xe0b850), sunM = mat(0xf2c020), sunC = mat(0x5a3a1a), stemM = mat(0x4a7a2a), millM = mat(0xe8dcc0), roofM = mat(0xa83a2a), bladeM = mat(0xd8c8a0);
  const mills = [];
  const windmill = (x, z, s) => {
    const g = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 9, 7), millM);
    tower.position.y = 4.5;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 3, 7), roofM);
    roof.position.y = 10.5;
    const hub = new THREE.Group();
    hub.position.set(2, 8.6, 0);
    for (let k = 0; k < 4; k++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 6, 1.2), bladeM);
      b.position.y = 3;
      const arm = new THREE.Group();
      arm.rotation.x = (k * Math.PI) / 2;
      arm.add(b);
      hub.add(arm);
    }
    g.add(tower, roof, hub);
    g.position.set(x, 0, z);
    g.scale.setScalar(s);
    scene.add(g);
    mills.push(hub);
    return g;
  };
  for (let x = 110; x < END + 400; x += 8 + R() * 14) {
    const z = (R() - 0.5) * 300;
    const r = R();
    if (r < 0.45) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 10).rotateZ(Math.PI / 2), hayM);
      b.position.set(x, 1.2, z);
      scene.add(b);
    } else if (r < 0.8) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3, 4), stemM);
      st.position.set(x, 1.5, z);
      const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.15, 10).rotateX(Math.PI / 2), sunM);
      fl.position.set(x, 3.1, z + 0.1);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 8).rotateX(Math.PI / 2), sunC);
      c.position.set(x, 3.1, z + 0.2);
      scene.add(st, fl, c);
    } else if (r < 0.88) windmill(x, z, 0.9 + R() * 0.5);
  }

  // ☁️ fair-weather clouds (scenery) and ⛈️ thunderclouds (dodge them!)
  const cloudM = mat(0xffffff, { emissive: 0x555555 }), stormM = mat(0x5a5f6a, { emissive: 0x111318 });
  const puff = (x, y, z, s, m) => {
    const g = new THREE.Group();
    for (let k = 0; k < 6; k++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(s * (0.6 + R() * 0.5), 1), m);
      b.position.set((R() - 0.5) * s * 2.2, (R() - 0.3) * s * 0.7, (R() - 0.5) * s * 1.2);
      g.add(b);
    }
    g.position.set(x, y, z);
    scene.add(g);
    return g;
  };
  for (let i = 0; i < 60; i++) puff(-100 + R() * (END + 500), 30 + R() * 40, (R() < 0.5 ? -1 : 1) * (40 + R() * 200), 6 + R() * 8, cloudM);
  const storms = [];
  for (let s = 1; s < WINDS.length; s++) {
    // one or two in each stretch — often in the very wind you want (go over or under)
    const good = Object.entries(WINDS[s]).sort((a, b) => b[1] - a[1])[0][0];
    for (let k = 0; k < (s > 2 ? 2 : 1); k++) {
      const y = { low: 10, mid: 26, high: 43 }[R() < 0.65 ? good : ["low", "mid", "high"][Math.floor(R() * 3)]] + (R() - 0.5) * 4;
      const x = s * SEG + 25 + k * 50 + R() * 20;
      const g = puff(x, y, 0, 4.2, stormM);
      const bolt = new THREE.PointLight(0xbfd8ff, 0, 30, 1.5);
      g.add(bolt);
      storms.push({ x, y, r: 5.2, g, bolt });
    }
  }
  // 🌼 seed-pods: floating golden puffs — burner fuel
  const podM = new THREE.MeshBasicMaterial({ color: 0xfff0a0 });
  const pods = [];
  for (let x = 60; x < END - 20; x += 32 + R() * 30) {
    const y = 6 + R() * 42;
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), podM));
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffe070, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.scale.setScalar(3.2);
    g.add(sp);
    g.position.set(x, y, 0);
    scene.add(g);
    pods.push({ x, y, g, got: false });
  }

  // 🎐 wind ribbons — they stream with each layer's wind, so you can SEE which way it blows
  const ribbonCols = { low: 0x9ae07a, mid: 0xffd86a, high: 0x8ad0ff };
  const ribbons = [];
  for (const layer of ["low", "mid", "high"]) {
    const yc = { low: 9, mid: 26, high: 43 }[layer];
    for (let k = 0; k < 18; k++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.18), new THREE.MeshBasicMaterial({ color: ribbonCols[layer], transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }));
      m.userData = { layer, off: R() * 80 - 40, y: yc + (R() - 0.5) * 12, z: (R() - 0.5) * 14 - 3 };
      scene.add(m);
      ribbons.push(m);
    }
  }

  // 🦅 the hawk
  const hawk = new THREE.Group();
  const hb = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.2, 5).rotateZ(-Math.PI / 2), mat(0x6a4a2a));
  const wingM = mat(0x5a3a20);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 2.6), wingM);
  wl.position.z = 1.3;
  const wr = wl.clone();
  wr.position.z = -1.3;
  const hh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6, 5), mat(0xeeeeee));
  hh.position.x = 1.1;
  hawk.add(hb, wl, wr, hh);
  hawk.userData = { wl, wr };
  hawk.visible = false;
  scene.add(hawk);

  // 🏡 beyond the last stretch: GOLDEN HOLLOW, glowing at sunset
  const hollow = new THREE.Group();
  const HX = END + 140;
  const hill = new THREE.Mesh(new THREE.SphereGeometry(60, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xc8b048));
  hill.scale.y = 0.35;
  hill.position.set(HX + 70, 0, -10);
  hollow.add(hill);
  windmill(HX + 70, -10, 3.2).position.y = 19; // the great windmill, up on the hill
  const barnM = mat(0xb03a2a), barnRoof = mat(0x5a3a2a), houseM = mat(0xe8d4a8), thatch = mat(0xd8b050);
  const lights = [];
  for (let i = 0; i < 26; i++) {
    const a = R() * Math.PI * 2, d = 12 + R() * 55;
    const x = HX + Math.cos(a) * d, z = Math.sin(a) * d * 0.7;
    const barn = R() < 0.35;
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(barn ? 6 : 4, barn ? 4.5 : 3, barn ? 8 : 4), barn ? barnM : houseM);
    body.position.y = barn ? 2.25 : 1.5;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(barn ? 5.6 : 3.4, barn ? 3 : 2.4, 4), barn ? barnRoof : thatch);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = barn ? 6 : 4.2;
    g.add(body, roof);
    g.position.set(x, 0, z);
    g.rotation.y = R() * 3;
    hollow.add(g);
  }
  // the great Hearth with its smoke, and lanterns strung between the barns
  const hearth = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, 10, 8), mat(0x8a6a4a));
  hearth.position.set(HX, 5, 0);
  hollow.add(hearth);
  const smoke = [];
  for (let k = 0; k < 8; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xd8d0c8, transparent: true, opacity: 0.5, depthWrite: false }));
    s.scale.setScalar(4 + k);
    hollow.add(s);
    smoke.push(s);
  }
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2 * 3, d = 10 + (i / 90) * 45;
    const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: [0xffc060, 0xff8a50, 0xfff0a0][i % 3], transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
    l.scale.setScalar(1.6);
    l.position.set(HX + Math.cos(a) * d, 4 + Math.sin(i * 1.7) * 0.6, Math.sin(a) * d * 0.7);
    hollow.add(l);
    lights.push(l);
  }
  // the haystack you land in
  const stack = new THREE.Mesh(new THREE.SphereGeometry(4, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), hayM);
  stack.scale.y = 0.8;
  stack.position.set(HX - 40, 0, 0);
  hollow.add(stack);
  scene.add(hollow);

  // 🎈 the balloon, the basket, Thistle, the burner
  const balloon = new THREE.Group();
  const env = new THREE.Mesh(new THREE.SphereGeometry(3.4, 16, 12), new THREE.MeshStandardMaterial({ map: clothTex(), roughness: 0.8, flatShading: true }));
  env.scale.y = 1.2;
  env.position.y = 7.2;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.8, 1.6, 12, 1, true), mat(0xc8452e, { side: THREE.DoubleSide }));
  skirt.position.y = 3.4;
  const basket = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.6), mat(0x9a6a3a));
  basket.position.y = 0.55;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.09, 4, 4), mat(0x6a4a2a));
  rim.rotation.set(Math.PI / 2, 0, Math.PI / 4);
  rim.position.y = 1.12;
  balloon.add(env, skirt, basket, rim);
  for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 3), mat(0xc8b48a));
    rope.position.set(x * 0.9, 2.3, z * 0.9);
    rope.rotation.set(z * 0.25, 0, -x * 0.25);
    balloon.add(rope);
  }
  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.3, 8, 1, true), mat(0xf0c040, { side: THREE.DoubleSide }));
  bell.position.set(0.85, 1.5, 0.85);
  balloon.add(bell);
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffa040, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  flame.scale.set(1.2, 2.2, 1);
  flame.position.y = 2.8;
  balloon.add(flame);
  const thistle = buildThistle();
  thistle.scale.setScalar(0.8);
  thistle.position.set(0, 0.5, 0);
  thistle.rotation.y = Math.PI / 2; // (looking east, where you're going)
  balloon.add(thistle);
  scene.add(balloon);

  return { scene, camera, hemi, sun, storms, pods, ribbons, hawk, balloon, flame, bell, mills, smoke, hollow, HX, lights };
}

// ======================================================================
//  🎮 flying it
// ======================================================================
let run = null;
export const harvestWindActive = () => !!run;

const CSS = `
body.harvest-running > *:not(#harvest):not(canvas):not(#cs-fade):not(#cs-caption):not(.cs-bar):not(script):not(style){visibility:hidden!important}
#harvest{position:fixed;inset:0;pointer-events:none;z-index:9000;font-family:Georgia,serif;color:#fff;text-shadow:0 2px 6px #000b}
#harvest .top{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:14px;align-items:center;font-size:20px;white-space:nowrap}
#harvest .bar{width:min(220px,30vw);height:12px;border-radius:7px;background:#0005;overflow:hidden;border:1px solid #fff8}
#harvest .bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff7040,#ffc040)}
#harvest .prog{width:min(260px,30vw);height:8px;border-radius:5px;background:#0005;overflow:hidden;border:1px solid #fff6}
#harvest .prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#9ae07a,#ffd86a)}
#harvest .winds{position:absolute;right:18px;top:50%;transform:translateY(-50%);background:#0006;border-radius:14px;padding:10px 12px;font:15px system-ui,sans-serif;line-height:1.9}
#harvest .winds div{display:flex;gap:8px;align-items:center;padding:0 6px;border-radius:8px}
#harvest .winds div.here{background:#fff3;outline:2px solid #fff8}
#harvest .winds b{display:inline-block;width:46px;text-align:center;font-size:22px}
#harvest .msg{position:absolute;top:24%;left:50%;transform:translateX(-50%);font-size:22px;text-align:center;opacity:0;transition:opacity .4s;max-width:80vw}
#harvest .keys{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);font:13px system-ui,sans-serif;background:#0007;padding:6px 12px;border-radius:10px}
#harvest .flash{position:absolute;inset:0;opacity:0;transition:opacity .5s}
`;

/** start the Harvest Wind. o = { buildThistle, onWin(), onQuit(), chime() } */
export function startHarvestWind(o) {
  if (run) return;
  W ||= build(o.buildThistle);
  if (document.pointerLockElement) document.exitPointerLock();
  if (!document.getElementById("harvest-css")) {
    const st = document.createElement("style");
    st.id = "harvest-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const ov = document.createElement("div");
  ov.id = "harvest";
  ov.innerHTML = `<div class="top">🔥<div class="bar"><i></i></div>🌲<div class="prog"><i></i></div>🏡</div>
    <div class="winds"><div class="high">☁️ high <b></b></div><div class="mid">🌤️ middle <b></b></div><div class="low">🌾 low <b></b></div></div>
    <div class="msg"></div><div class="flash"></div>
    <div class="keys">🎈 <b>W</b> / <b>Space</b> burner (up) · <b>S</b> let air out (down) · <b>E</b> ring the bell · find the wind blowing <b>EAST ➡️</b> · <b>Esc</b> land</div>`;
  document.body.appendChild(ov);
  document.body.classList.add("harvest-running");
  const keys = {};
  const r = { x: 0, y: 4, vy: 0, fuel: 100, msgT: 0, said: {}, landed: 0, hawk: null, hawkDone: {}, reveal: 0, zap: 0 };
  const $ = (q) => ov.querySelector(q);
  const say = (t, secs = 2.6) => {
    $(".msg").innerHTML = t;
    $(".msg").style.opacity = 1;
    r.msgT = secs;
  };
  const onKey = (e) => {
    const down = e.type === "keydown";
    e.stopImmediatePropagation(); // (the sky has the keys)
    if (["Space", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
    keys[e.code] = down;
    if (down && !e.repeat && e.code === "KeyE" && !r.reveal) {
      // 🔔 ding-a-ling!
      W.bell.rotation.z = 0.6;
      if (r.hawk && r.hawk.mode === "circle") {
        r.hawk.mode = "flee";
        say("🔔 Ding-a-ling! The hawk shrieks and flaps away.", 1.8);
        o.chime && o.chime();
      }
    }
    if (down && !e.repeat && e.code === "Escape" && !r.reveal) end(false);
  };
  addEventListener("keydown", onKey, true);
  addEventListener("keyup", onKey, true);
  function end(won) {
    removeEventListener("keydown", onKey, true);
    removeEventListener("keyup", onKey, true);
    ov.remove();
    document.body.classList.remove("harvest-running");
    run = null;
    if (won) o.onWin && o.onWin();
    else o.onQuit && o.onQuit();
  }
  for (const p of W.pods) {
    p.got = false;
    p.g.visible = true;
  }
  W.hawk.visible = false;
  run = { o, r, keys, say, end, $ };
  say("🎈 You untie the rope… and the balloon lifts! <br><small>Balloons can't steer — only go UP and DOWN. Find the wind that blows <b>EAST ➡️</b>.</small>", 4.5);
}

/** one frame — main.js calls this INSTEAD of the game while it's on */
export function harvestWindFrame(dt, renderer) {
  if (!run) return;
  const { r, keys, say, $ } = run;
  const { scene, camera, balloon, flame } = W;
  const t = performance.now() / 1000;

  if (!r.reveal) {
    // ---- 🔥 up and down ----
    const burn = (keys.KeyW || keys.Space || keys.ArrowUp) && r.fuel > 0 && !r.landed;
    const vent = keys.KeyS || keys.ArrowDown;
    if (burn) r.fuel = Math.max(0, r.fuel - 7 * dt);
    const lift = burn ? 7 : vent ? -6 : r.fuel > 0 ? -1.2 : -2.4; // (no fuel: a slow, gentle sink)
    r.vy += (lift - r.vy) * Math.min(1, dt * 1.6);
    r.y += r.vy * dt;
    if (r.y > SKY_TOP) {
      r.y = SKY_TOP;
      r.vy = Math.min(0, r.vy);
    }
    // landing in a field (out of fuel) — a farmer-mouse tops you up
    if (r.y < 3) {
      r.y = 3;
      r.vy = 0;
      if (r.fuel <= 0 && !r.landed) {
        r.landed = 2.5;
        say("🌾 Bump! You land softly in a wheat field. A farmer-mouse waves and tops up your burner fuel. Up you go!", 3);
      }
    }
    if (r.landed) {
      r.landed -= dt;
      if (r.landed <= 0) {
        r.landed = 0;
        r.fuel = 65;
      }
    }
    // ---- 🌬️ the wind carries you ----
    // (a wrong-way wind never pushes you back or stalls you — it just slows you to a drift,
    //  so the balloon always keeps going east; the right wind makes it WHOOSH)
    const w = r.landed ? 0 : windAt(r.x, r.y);
    const go = r.landed ? 0 : Math.max(1.5, w);
    r.x += go * PACE * dt;
    flame.material.opacity = burn ? 0.8 + Math.random() * 0.2 : 0;
    // ---- 🌼 seed-pods ----
    for (const p of W.pods) {
      if (p.got) continue;
      p.g.position.y = p.y + Math.sin(t * 1.5 + p.x) * 0.6;
      if (Math.abs(p.x - r.x) < 3 && Math.abs(p.g.position.y - (r.y + 4)) < 5) {
        p.got = true;
        p.g.visible = false;
        r.fuel = Math.min(100, r.fuel + 25);
        say("🌼 A seed-pod! Burner fuel +25", 1.4);
      }
    }
    // ---- ⛈️ thunderclouds ----
    r.zap = Math.max(0, r.zap - dt);
    for (const s of W.storms) {
      s.bolt.intensity = Math.random() < 0.02 ? 80 : s.bolt.intensity * 0.85;
      const d = Math.hypot(s.x - r.x, s.y - (r.y + 6));
      if (d < s.r + 2.5 && !r.zap) {
        r.zap = 2;
        r.fuel = Math.max(0, r.fuel - 15);
        r.vy = -6;
        s.bolt.intensity = 120;
        const f = $(".flash");
        f.style.background = "#fff";
        f.style.opacity = 0.6;
        setTimeout(() => (f.style.opacity = 0), 150);
        say("⚡ ZAP! A grumpy thundercloud — you lose some fuel. Go over or under them!", 2.2);
      }
    }
    // ---- 🦅 the hawk (three times along the way) ----
    for (const at of [200, 430, 640]) {
      if (!r.hawkDone[at] && r.x > at) {
        r.hawkDone[at] = true;
        r.hawk = { mode: "circle", a: 0, d: 26 };
        W.hawk.visible = true;
        say("🦅 A hawk's circling in! Ring the bell — press <b>E</b>!", 2.6);
      }
    }
    const H = r.hawk;
    if (H) {
      const c = new THREE.Vector3(r.x, r.y + 4, 0);
      if (H.mode === "circle") {
        H.a += dt * 1.2;
        H.d -= dt * 3.4;
        if (H.d < 2.5) {
          H.mode = "flee";
          r.fuel = Math.max(0, r.fuel - 15);
          say("🦅 Peck! The hawk nips a hole in the cloth — some hot air leaks out. (Ring the bell next time — E!)", 2.6);
        }
      } else {
        H.d += dt * 22;
        if (H.d > 90) {
          r.hawk = null;
          W.hawk.visible = false;
        }
      }
      if (r.hawk) {
        W.hawk.position.set(c.x + Math.cos(H.a) * H.d, c.y + 2 + Math.sin(H.a * 2) * 2, Math.sin(H.a) * H.d);
        W.hawk.rotation.y = -H.a + (H.mode === "flee" ? 0 : Math.PI / 2);
        const flap = Math.sin(t * 12) * 0.5;
        W.hawk.userData.wl.rotation.x = flap;
        W.hawk.userData.wr.rotation.x = -flap;
      }
    }
    // tips from the old farmer's note, the first time each thing happens
    if (!r.said.back && w < -0.5) {
      r.said.back = true;
      say("🐌 This wind's blowing the wrong way — you're only drifting! Look at the ribbons: climb or sink into one going EAST ➡️ to zoom", 3.2);
    }
    if (!r.said.fuel && r.fuel < 25) {
      r.said.fuel = true;
      say("🔥 Burner fuel's getting low — catch the glowing seed-pods!", 2.4);
    }
    if (r.x > END) {
      r.reveal = 0.001;
      W.hawk.visible = false;
      r.hawk = null;
    }
  } else {
    // ---- 🌅 the reveal: over the last hill at sunset — and down into the haystack ----
    r.reveal += dt;
    const k = Math.min(1, r.reveal / 8);
    r.x = THREE.MathUtils.lerp(END, W.HX - 40, THREE.MathUtils.smoothstep(r.reveal, 0, 8));
    r.y = THREE.MathUtils.lerp(r.y, 2.2, dt * 0.5 * (r.reveal > 3 ? 1 : 0.2));
    flame.material.opacity = 0;
    if (!r.said.r1 && r.reveal > 0.3) {
      r.said.r1 = true;
      say("The warm wind sweeps you over one last hill…", 2.6);
    }
    if (!r.said.r2 && r.reveal > 3.2) {
      r.said.r2 = true;
      say("…and the windmills rise up in the sunset — dozens of them, turning, turning…", 3);
    }
    if (!r.said.r3 && r.reveal > 6.6) {
      r.said.r3 = true;
      say("✨ <b>GOLDEN HOLLOW</b> — the City of the Plains ✨", 4);
    }
    if (r.reveal > 10 && !r.said.white) {
      r.said.white = true;
      const f = $(".flash");
      f.style.transition = "opacity 1.2s";
      f.style.background = "#fff4d8";
      f.style.opacity = 1;
    }
    if (r.reveal > 11.4) {
      run.end(true);
      return;
    }
    void k;
  }

  // ---- the HUD ----
  $(".bar i").style.width = `${r.fuel}%`;
  $(".prog i").style.width = `${Math.min(100, (r.x / END) * 100)}%`;
  const arrow = (v) => (v > 4 ? "➡️➡️" : v > 0.5 ? "➡️" : v < -4 ? "⬅️⬅️" : v < -0.5 ? "⬅️" : "·");
  const i = Math.max(0, Math.min(WINDS.length - 1, Math.floor(r.x / SEG)));
  const here = layerOf(r.y + 4);
  for (const L of ["low", "mid", "high"]) {
    $(`.winds .${L} b`).textContent = arrow(WINDS[i][L]);
    $(`.winds .${L}`).classList.toggle("here", L === here);
  }
  if (r.msgT > 0 && (r.msgT -= dt) <= 0) $(".msg").style.opacity = 0;

  // ---- the world moves ----
  balloon.position.set(r.x, r.y, 0);
  balloon.rotation.z = Math.sin(t * 0.8) * 0.03;
  W.bell.rotation.z *= 0.9;
  for (const m of W.mills) m.rotation.x = t * 0.8;
  W.smoke.forEach((s, k) => {
    const f = (t * 0.15 + k / W.smoke.length) % 1;
    s.position.set(W.HX + f * 6, 10 + f * 30, 0);
    s.material.opacity = 0.5 * (1 - f);
  });
  for (const rb of W.ribbons) {
    const u = rb.userData;
    const wv = windAt(r.x + u.off, u.y);
    u.off += wv * dt * 1.6;
    if (u.off > 40) u.off -= 80;
    if (u.off < -40) u.off += 80;
    rb.position.set(r.x + u.off, u.y + Math.sin(t * 2 + u.off) * 0.4, u.z);
    rb.scale.x = 0.6 + Math.min(1.6, Math.abs(wv) / 4);
    rb.material.opacity = Math.abs(wv) < 0.5 ? 0.2 : 0.75;
  }
  // 🌅 the day turns golden as you go, sunset over the Hollow
  const sunset = THREE.MathUtils.smoothstep(r.x, END * 0.45, END + 120);
  scene.background.set(0x9fd0f0).lerp(new THREE.Color(0xf0a070), sunset);
  scene.fog.color.set(0xcfe4f0).lerp(new THREE.Color(0xf4c08a), sunset);
  W.sun.color.set(0xfff0c8).lerp(new THREE.Color(0xffa860), sunset);
  W.sun.position.set(r.x + 200, 160 - sunset * 120, 100);
  W.hemi.intensity = 1.1 - sunset * 0.3;

  // ---- 🎥 the camera: off to the side, so you see the layers of wind ----
  const cy = r.reveal ? THREE.MathUtils.lerp(r.y + 6, 14, Math.min(1, r.reveal / 6)) : r.y + 5;
  camera.position.set(r.x - 10, cy, 26 + (r.reveal ? Math.min(1, r.reveal / 6) * 20 : 0));
  camera.lookAt(r.x + 10 + (r.reveal ? Math.min(1, r.reveal / 6) * 60 : 0), r.reveal ? 4 : r.y + 3, 0);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

/** (for tests) */
export const harvestState = () => (run ? { x: run.r.x, y: run.r.y, fuel: run.r.fuel, reveal: run.r.reveal } : null);
export const harvestSkip = (x) => run && (run.r.x = x);
