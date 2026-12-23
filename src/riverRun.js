// ------------------------------------------------------------
//  🛶  THE HOLLOWBROOK RUN — how you FIND Reedmere
//
//  The Great Cities aren't on any road you can just pick from a list: you
//  have to find them first. Reedmere is found like this — take the little
//  raft at Everbough's Hollowbrook Docks, ride the stream down out of the
//  city, into the big dank tunnel under the hills (rocks, log jams, low
//  roofs, whirlpools — it's HARD), and out over a waterfall into the
//  Marsh City itself, all fireflies and lantern light.
//
//  The run is its own little world (its own scene + camera): main.js hands
//  it the frame while it's on (riverRunActive / riverRunFrame).
//
//  Controls: A/D or ←/→ steer · Space jump · S/↓ duck · E paddle home
// ------------------------------------------------------------
import * as THREE from "three";

// ---- 🗺️ which Great Cities you've FOUND (they're not on the roads until you have) ----
const FOUND_KEY = "ww.found.v1";
function foundAll() {
  try {
    return JSON.parse(localStorage.getItem(FOUND_KEY) || "{}") || {};
  } catch {
    return {};
  }
}
export const cityFound = (id) => !!foundAll()[id];
export function markFound(id) {
  const f = foundAll();
  if (f[id]) return;
  f[id] = true;
  localStorage.setItem(FOUND_KEY, JSON.stringify(f));
  window.dispatchEvent(new CustomEvent("ww-found", { detail: { id } })); // (the quest list on the side updates)
}

// ---- 🌊 the course (distances along the river) ----
const TUNNEL_IN = 140; // the tunnel mouth
const CHECK = [TUNNEL_IN + 8, 470]; // where you wash back to
const TUNNEL_OUT = 760; // light at the end
const EDGE = 800; // the waterfall's lip
const width = (s) => {
  if (s < TUNNEL_IN - 10) return 17;
  if (s < TUNNEL_IN + 10) return 17 - ((s - (TUNNEL_IN - 10)) / 20) * 5; // (squeezing into the mouth)
  if (s > 560 && s < 640) return 8.2; // ⚠️ the Narrows
  if (s > TUNNEL_OUT) return 14;
  return 12 - Math.sin(s * 0.03) * 1.2;
};
const speedAt = (s) => (s < TUNNEL_IN ? 9.5 : s < 470 ? 12 : s < TUNNEL_OUT ? 14 : 17);

// a seeded random, so the river is the same every run (you can LEARN it)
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

/** every obstacle on the river: { kind, s, x, r | gx, gw } */
function makeCourse() {
  const R = rng(4471);
  const list = [];
  const lane = (w) => (R() - 0.5) * (w - 3.4);
  // the stream out of Everbough: gentle — a few rocks to learn steering
  for (let s = 40; s < TUNNEL_IN - 15; s += 18 + R() * 8) list.push({ kind: "rock", s, x: lane(width(s)), r: 0.9 + R() * 0.5 });
  // the tunnel: closer and closer together, and every kind mixed up
  let s = TUNNEL_IN + 24;
  let n = 0;
  while (s < TUNNEL_OUT - 12) {
    const w = width(s);
    const k = n < 3 ? ["rock", "low", "jump"][n] : ["rock", "rocks", "log", "low", "jump", "whirl", "log", "rocks"][Math.floor(R() * 8)];
    if (k === "rock") list.push({ kind: "rock", s, x: lane(w), r: 1 + R() * 0.6 });
    if (k === "rocks") {
      // (two rocks — the gap between them, or the edges)
      const gap = lane(w);
      list.push({ kind: "rock", s, x: gap - 2.6, r: 1.1 }, { kind: "rock", s: s + 1.5, x: gap + 2.6, r: 1.1 });
    }
    if (k === "log") list.push({ kind: "log", s, gx: lane(w), gw: 3.1 });
    if (k === "low") list.push({ kind: "low", s });
    if (k === "jump") list.push({ kind: "jump", s });
    if (k === "whirl") list.push({ kind: "whirl", s, x: lane(w) * 0.6, r: 3.4 });
    // after the first half, a rock follows hard on the heels of a duck or a jump
    if (s > 360 && (k === "low" || k === "jump") && R() < 0.6) list.push({ kind: "rock", s: s + 7, x: lane(w), r: 1 });
    const gapS = Math.max(11, 24 - (s - TUNNEL_IN) / 40);
    s += gapS + R() * 5;
    n++;
  }
  return list.sort((a, b) => a.s - b.s);
}

// ---- 🎨 little helpers ----
const mat = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, flatShading: true, ...extra });
function glowTex() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function waterTex() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const x = c.getContext("2d");
  x.fillStyle = "#3d6f6a";
  x.fillRect(0, 0, 128, 256);
  const R = rng(9);
  for (let i = 0; i < 70; i++) {
    x.strokeStyle = `rgba(220,245,240,${0.12 + R() * 0.25})`;
    x.lineWidth = 1 + R() * 2;
    const px = R() * 128, py = R() * 256;
    x.beginPath();
    x.moveTo(px, py);
    x.lineTo(px + (R() - 0.5) * 6, py + 10 + R() * 26);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ======================================================================
//  🏗️ building the river (once)
// ======================================================================
let W = null; // the built world
function build(buildThistle) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 900);
  const course = makeCourse();
  const G = new THREE.Group();
  scene.add(G);
  const glow = glowTex();
  // light
  const hemi = new THREE.HemisphereLight(0xdde8ff, 0x4a5a3a, 1.1);
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.8);
  sun.position.set(30, 80, 20);
  const amb = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(hemi, sun, amb);
  scene.fog = new THREE.Fog(0xbfd8e8, 30, 220);
  scene.background = new THREE.Color(0xbfd8e8);

  // the water: one long ribbon, its streaks flowing past
  const wt = waterTex();
  wt.repeat.set(4, (EDGE + 60) / 8);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(40, EDGE + 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: wt, roughness: 0.35, metalness: 0.1, color: 0xbfe0da }));
  water.position.set(0, 0, -(EDGE + 60) / 2 + 30);
  G.add(water);

  // 🌾 the stream out of Everbough: grassy banks, reeds, trees, the city behind
  const bankM = mat(0x6f8e48);
  for (const side of [-1, 1]) {
    const bank = new THREE.Mesh(new THREE.BoxGeometry(60, 1.2, TUNNEL_IN + 40), bankM);
    bank.position.set(side * (8.5 + 30), 0.3, -(TUNNEL_IN + 40) / 2 + 30);
    G.add(bank);
  }
  const R = rng(77);
  const reedM = mat(0x8a9a4a), trunkM = mat(0x5a3a22), leafMs = [mat(0x4f7a3a), mat(0x5f8a3a), mat(0x6a8a44)];
  for (let s = -20; s < TUNNEL_IN - 8; s += 1.4) {
    for (const side of [-1, 1]) {
      if (R() < 0.7) {
        const reed = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.6 + R(), 4), reedM);
        reed.position.set(side * (8.4 + R() * 1.4), 0.8, -s);
        reed.rotation.z = (R() - 0.5) * 0.3;
        G.add(reed);
      }
      if (R() < 0.16) {
        const t = new THREE.Group();
        const h = 5 + R() * 6;
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, h, 6), trunkM);
        tr.position.y = h / 2;
        const top = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 + R() * 1.6, 0), leafMs[Math.floor(R() * 3)]);
        top.position.y = h + 1;
        t.add(tr, top);
        t.position.set(side * (12 + R() * 14), 0.9, -s);
        G.add(t);
      }
    }
  }
  // Everbough's great tree, far behind you
  const ever = new THREE.Group();
  const et = new THREE.Mesh(new THREE.CylinderGeometry(7, 11, 90, 9), trunkM);
  et.position.y = 45;
  const ec = new THREE.Mesh(new THREE.IcosahedronGeometry(36, 1), leafMs[0]);
  ec.position.y = 98;
  ever.add(et, ec);
  ever.position.set(-10, 0, 120);
  G.add(ever);
  // the hills the tunnel runs under
  const hill = new THREE.Mesh(new THREE.IcosahedronGeometry(70, 1), mat(0x5d7444));
  hill.scale.set(2.2, 0.75, 1.2);
  hill.position.set(0, -8, -TUNNEL_IN - 70);
  G.add(hill);

  // 🕳️ the dank tunnel: rough rock walls and roof, dripping, mossy, dark
  const rockM = mat(0x4a4640), rockM2 = mat(0x3a3833), mossM = mat(0x3f5a32);
  const rockG = new THREE.DodecahedronGeometry(1, 0);
  const wallRocks = [];
  for (let s = TUNNEL_IN - 4; s < TUNNEL_OUT + 6; s += 1.6) {
    const w = width(s) / 2;
    for (const side of [-1, 1]) {
      wallRocks.push({ x: side * (w + 1.2 + R() * 0.6), y: 0.6 + R() * 1.2, z: -s, sc: 1.4 + R() * 1.2, m: R() < 0.2 ? 2 : R() < 0.5 ? 1 : 0 });
      wallRocks.push({ x: side * (w + 1.6 + R() * 0.8), y: 3 + R() * 2, z: -s - 0.8, sc: 1.6 + R() * 1.2, m: R() < 0.5 ? 1 : 0 });
    }
    // the roof
    for (let k = -2; k <= 2; k++) wallRocks.push({ x: k * (w / 2.3) + (R() - 0.5), y: 6.4 + R() * 1.2 - Math.abs(k) * 0.4, z: -s - R(), sc: 2 + R() * 1.4, m: R() < 0.5 ? 1 : 0 });
  }
  for (const [mi, m] of [rockM, rockM2, mossM].entries()) {
    const mine = wallRocks.filter((r) => r.m === mi);
    const im = new THREE.InstancedMesh(rockG, m, mine.length);
    const o = new THREE.Object3D();
    mine.forEach((r, i) => {
      o.position.set(r.x, r.y, r.z);
      o.scale.setScalar(r.sc);
      o.rotation.set(R() * 3, R() * 3, R() * 3);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
    });
    G.add(im);
  }
  // the mouth: a big dark arch
  const arch = new THREE.Mesh(new THREE.TorusGeometry(8.5, 2.6, 6, 12, Math.PI), mat(0x3c3a35));
  arch.position.set(0, 0, -TUNNEL_IN);
  G.add(arch);
  const black = new THREE.Mesh(new THREE.CircleGeometry(8, 16, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x050605 }));
  black.position.set(0, 0, -TUNNEL_IN - 3);
  G.add(black);
  // glowing cave mushrooms + moss lamps along the walls (the only light but yours)
  const shroomM = new THREE.MeshBasicMaterial({ color: 0x7ff0d8 });
  const glows = [];
  for (let s = TUNNEL_IN + 6; s < TUNNEL_OUT; s += 7 + R() * 9) {
    const side = R() < 0.5 ? -1 : 1;
    const x = side * (width(s) / 2 + 0.4);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.22 + R() * 0.15, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2), shroomM);
    sh.position.set(x, 1 + R() * 2, -s);
    G.add(sh);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0x6fe8d0, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.scale.setScalar(2.4);
    sp.position.copy(sh.position);
    G.add(sp);
    glows.push(sp);
  }
  // checkpoint lamps (a warm moss lantern where you'll wash back to)
  for (const c of CHECK.slice(1)) {
    const l = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffc86a, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
    l.scale.setScalar(4);
    l.position.set(-width(c) / 2 + 0.4, 2.4, -c);
    G.add(l);
  }
  // the light at the end of the tunnel
  const endLight = new THREE.Mesh(new THREE.CircleGeometry(7, 20), new THREE.MeshBasicMaterial({ color: 0xfff2d0, fog: false }));
  endLight.position.set(0, 3, -TUNNEL_OUT - 2);
  G.add(endLight);

  // 🌅 past the tunnel: the lip of the falls, golden evening, mist below
  for (const side of [-1, 1]) {
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(30, 14, EDGE - TUNNEL_OUT + 6), mat(0x5a5a4a));
    cliff.position.set(side * (7 + 15), -5, -(TUNNEL_OUT + EDGE) / 2);
    G.add(cliff);
  }
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(16, 60), new THREE.MeshBasicMaterial({ color: 0xd8f0f0, transparent: true, opacity: 0.85, fog: false }));
  fall.position.set(0, -30, -EDGE - 0.2);
  G.add(fall);
  const mist = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
  mist.scale.set(80, 30, 1);
  mist.position.set(0, -58, -EDGE - 20);
  G.add(mist);
  // Reedmere glimmering far below: lantern lights + fireflies
  const below = new THREE.Group();
  for (let i = 0; i < 90; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: R() < 0.5 ? 0xffd27a : 0xd8ff8a, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    sp.scale.setScalar(1.5 + R() * 2.5);
    sp.position.set((R() - 0.5) * 140, -60 + R() * 8, -EDGE - 30 - R() * 120);
    below.add(sp);
  }
  const lagoon = new THREE.Mesh(new THREE.CircleGeometry(110, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2f5a6a, fog: false }));
  lagoon.position.set(0, -64, -EDGE - 90);
  below.add(lagoon);
  G.add(below);

  // 🪨 the obstacles
  const logM = mat(0x6a4a2e), barkM = mat(0x4a3220), whirlM = new THREE.MeshBasicMaterial({ color: 0xcfeee8, transparent: true, opacity: 0.55 });
  for (const o of course) {
    const g = new THREE.Group();
    if (o.kind === "rock") {
      const m = new THREE.Mesh(rockG, rockM);
      m.scale.set(o.r * 1.15, o.r * 1.5, o.r * 1.15);
      m.position.y = o.r * 0.4;
      m.rotation.set(R() * 3, R() * 3, 0);
      const foam = new THREE.Mesh(new THREE.RingGeometry(o.r * 0.9, o.r * 1.5, 10).rotateX(-Math.PI / 2), whirlM);
      foam.position.y = 0.05;
      g.add(m, foam);
      g.position.set(o.x, 0, -o.s);
    }
    if (o.kind === "log") {
      // a jam of logs across the river — one gap to squeeze through
      const w = width(o.s);
      const L = (from, to) => {
        const len = to - from;
        if (len < 0.3) return;
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, len, 7).rotateZ(Math.PI / 2), logM);
        lg.position.set((from + to) / 2, 0.45, 0);
        g.add(lg);
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.1, 4), barkM);
        spike.position.set((from + to) / 2, 1.1, 0);
        spike.rotation.z = 0.4;
        g.add(spike);
      };
      L(-w / 2 - 1, o.gx - o.gw / 2);
      L(o.gx + o.gw / 2, w / 2 + 1);
      g.position.set(0, 0, -o.s);
    }
    if (o.kind === "low") {
      // a low stone beam hung with roots — DUCK
      const w = width(o.s);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(w + 3, 0.9, 1.1), rockM2);
      beam.position.y = 1.55;
      g.add(beam);
      for (let k = 0; k < 9; k++) {
        const root = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.9, 4), barkM);
        root.rotation.x = Math.PI;
        root.position.set((k / 8 - 0.5) * w, 0.85, (R() - 0.5) * 0.6);
        g.add(root);
      }
      g.position.set(0, 0, -o.s);
    }
    if (o.kind === "jump") {
      // a sunken log just under the surface — JUMP it
      const w = width(o.s);
      const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, w + 2, 7).rotateZ(Math.PI / 2), logM);
      lg.position.y = 0.15;
      const foam = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.9).rotateX(-Math.PI / 2), whirlM);
      foam.position.set(0, 0.06, -0.5);
      g.add(lg, foam);
      g.position.set(0, 0, -o.s);
    }
    if (o.kind === "whirl") {
      for (let k = 0; k < 3; k++) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(o.r * (0.3 + k * 0.28), o.r * (0.38 + k * 0.28), 14, 1, 0, Math.PI * 1.5).rotateX(-Math.PI / 2), whirlM);
        ring.position.y = 0.05 + k * 0.01;
        g.add(ring);
      }
      g.position.set(o.x, 0, -o.s);
      o.mesh = g;
    }
    G.add(g);
  }

  // 🛶 the raft, and Thistle on it, and her lantern
  const raft = new THREE.Group();
  for (let k = -2; k <= 2; k++) {
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 6).rotateX(Math.PI / 2), mat(k % 2 ? 0x8a6038 : 0x7a5230));
    lg.position.set(k * 0.4, 0.15, 0);
    raft.add(lg);
  }
  const lash = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.14), mat(0xc8b080));
  lash.position.set(0, 0.36, 0.6);
  const lash2 = lash.clone();
  lash2.position.z = -0.6;
  raft.add(lash, lash2);
  const thistle = buildThistle();
  thistle.scale.setScalar(0.95);
  thistle.position.set(0, 0.36, 0.1);
  thistle.rotation.y = Math.PI; // (facing downstream)
  raft.add(thistle);
  const lanternPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 4), mat(0x5a3a22));
  lanternPole.position.set(0.75, 1.05, 0.75);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
  lantern.position.set(0.75, 1.85, 0.75);
  const lanternGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffc860, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  lanternGlow.scale.setScalar(1.6);
  lanternGlow.position.copy(lantern.position);
  const light = new THREE.PointLight(0xffc880, 0, 22, 1.4);
  light.position.set(0.75, 2.2, 0.75);
  raft.add(lanternPole, lantern, lanternGlow, light);
  scene.add(raft);

  return { scene, camera, course, raft, thistle, light, water: wt, glows, hemi, sun, amb, ever, below };
}

// ======================================================================
//  🎮 playing it
// ======================================================================
let run = null; // the run that's on (or null)
export const riverRunActive = () => !!run;

const OVERLAY_CSS = `
body.river-running > *:not(#riverrun):not(canvas):not(#cs-fade):not(#cs-caption):not(.cs-bar):not(script):not(style){visibility:hidden!important}
#riverrun{position:fixed;inset:0;pointer-events:none;z-index:9000;font-family:Georgia,serif;color:#fff;text-shadow:0 2px 6px #000a}
#riverrun .top{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:16px;align-items:center;font-size:22px;white-space:nowrap}
#riverrun .bar{width:min(380px,50vw);height:10px;border-radius:6px;background:#0006;overflow:hidden;border:1px solid #fff5}
#riverrun .bar i{display:block;height:100%;background:linear-gradient(90deg,#7fd0ff,#ffd27a);width:0}
#riverrun .warn{position:absolute;top:17%;white-space:nowrap;left:50%;transform:translateX(-50%);font-size:34px;font-weight:900;letter-spacing:1px;opacity:0;transition:opacity .15s}
#riverrun .msg{position:absolute;top:30%;left:50%;transform:translateX(-50%);font-size:22px;text-align:center;opacity:0;transition:opacity .4s;max-width:80vw}
#riverrun .keys{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);font:13px system-ui,sans-serif;background:#0007;padding:6px 12px;border-radius:10px}
#riverrun .flash{position:absolute;inset:0;opacity:0;transition:opacity .25s}
`;

/**
 * Start the Hollowbrook Run.
 * @param {object} o  { buildThistle, onWin(), onQuit(), chime() }
 */
export function startRiverRun(o) {
  if (run) return;
  W ||= build(o.buildThistle);
  if (document.pointerLockElement) document.exitPointerLock();
  // the overlay (hearts, progress, warnings)
  if (!document.getElementById("riverrun-css")) {
    const st = document.createElement("style");
    st.id = "riverrun-css";
    st.textContent = OVERLAY_CSS;
    document.head.appendChild(st);
  }
  const ov = document.createElement("div");
  ov.id = "riverrun";
  ov.innerHTML = `<div class="top"><span class="hearts"></span><div class="bar"><i></i></div><span>🌊</span></div>
    <div class="warn"></div><div class="msg"></div><div class="flash"></div>
    <div class="keys">🛶 <b>A / D</b> or <b>← →</b> steer · <b>Space</b> jump the sunken logs · <b>S</b> / <b>↓</b> duck the low roofs · <b>E</b> paddle back</div>`;
  document.body.appendChild(ov);
  document.body.classList.add("river-running"); // (the game's own HUD steps aside)
  const $ = (q) => ov.querySelector(q);

  const keys = {};
  const onKey = (e) => {
    const down = e.type === "keydown";
    e.stopImmediatePropagation(); // (the river has the keys — nothing else moves)
    if (["Space", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code)) e.preventDefault();
    keys[e.code] = down;
    if (down && !e.repeat && e.code === "Space" && r.y <= 0.001 && !r.over) r.vy = 6.2;
    if (down && !e.repeat && (e.code === "Escape" || e.code === "KeyE") && !r.over) end(false);
  };
  addEventListener("keydown", onKey, true);
  addEventListener("keyup", onKey, true);

  const r = {
    s: 0, x: 0, vx: 0, y: 0, vy: 0, hearts: 3, hurt: 0, check: 0, over: 0, msgT: 0, said: {},
    passed: new Set(), wallCool: 0, shake: 0, slow: 0,
  };
  run = { o, ov, r, onKey, keys };
  const say = (t, secs = 2.2) => {
    $(".msg").innerHTML = t;
    $(".msg").style.opacity = 1;
    r.msgT = secs;
  };
  run.say = say;
  const drawHearts = () => ($(".hearts").textContent = "❤️".repeat(r.hearts) + "🖤".repeat(3 - r.hearts));
  run.drawHearts = drawHearts;
  drawHearts();
  say("🛶 Down the Hollowbrook, out of Everbough…<br><small>(the old tales say the stream goes all the way to Reedmere)</small>", 3.4);

  function end(won) {
    removeEventListener("keydown", onKey, true);
    removeEventListener("keyup", onKey, true);
    ov.remove();
    document.body.classList.remove("river-running");
    run = null;
    if (won) o.onWin && o.onWin();
    else o.onQuit && o.onQuit();
  }
  run.end = end;
}

/** a hit: lose a heart (or wash back to the last checkpoint) */
function hit(why) {
  const { r } = run;
  if (r.hurt > 0 || r.over) return;
  r.hearts--;
  r.hurt = 1.4;
  r.shake = 0.45;
  r.slow = 0.8;
  run.drawHearts();
  const f = run.ov.querySelector(".flash");
  f.style.background = "#c0302a";
  f.style.opacity = 0.45;
  setTimeout(() => (f.style.opacity = 0), 160);
  if (r.hearts > 0) {
    run.say(why, 1.3);
    return;
  }
  // 💦 washed back
  const back = CHECK[r.check];
  f.style.background = "#0a1a1a";
  f.style.opacity = 1;
  setTimeout(() => {
    r.s = back;
    r.x = 0;
    r.vx = 0;
    r.y = r.vy = 0;
    r.hearts = 3;
    r.hurt = 1.6;
    r.passed.clear();
    run.drawHearts();
    run.say(r.check ? "💦 Washed back to the moss lantern! Try again…" : "💦 Washed back to the tunnel mouth! Try again…", 2.4);
    f.style.opacity = 0;
  }, 450);
}

/** one frame of the run — main.js calls this INSTEAD of the game while it's on */
export function riverRunFrame(dt, renderer) {
  if (!run) return;
  const { r, keys, ov } = run;
  const $ = (q) => ov.querySelector(q);
  const { scene, camera, raft, thistle, light, course } = W;
  const t = performance.now() / 1000;

  if (!r.over) {
    // ---- moving down the river ----
    const sp = speedAt(r.s) * (r.slow > 0 ? 0.55 : 1);
    r.slow -= dt;
    r.s += sp * dt;
    const steer = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    r.vx += (steer * 9 - r.vx) * Math.min(1, dt * 7);
    // 🌀 whirlpools pull you in
    for (const o of course) {
      if (o.kind !== "whirl" || Math.abs(o.s - r.s) > o.r) continue;
      const dx = o.x - r.x;
      const d = Math.hypot(dx, o.s - r.s);
      if (d < o.r) r.vx += Math.sign(dx) * (1 - d / o.r) * 26 * dt;
      if (d < 1.1) hit("🌀 Sucked into the whirlpool!");
    }
    r.x += r.vx * dt;
    // the walls
    const half = width(r.s) / 2 - 0.85;
    if (Math.abs(r.x) > half) {
      r.x = Math.sign(r.x) * half;
      r.vx = -r.vx * 0.4;
      if (r.s > TUNNEL_IN) {
        if (r.wallCool <= 0) hit("💥 Scraped the tunnel wall!");
        r.wallCool = 0.3;
      }
    }
    r.wallCool -= dt;
    // jump
    if (r.y > 0 || r.vy > 0) {
      r.vy -= 15 * dt;
      r.y = Math.max(0, r.y + r.vy * dt);
      if (r.y === 0) r.vy = 0;
    }
    const ducking = !!(keys.KeyS || keys.ArrowDown) && r.y === 0;
    // ---- obstacles ----
    let warn = "";
    for (const o of course) {
      const ds = o.s - r.s;
      if (ds > 22) break;
      if (ds < -2) continue;
      if (ds > 0 && ds < 16) {
        if (o.kind === "low") warn = "⬇️ LOW ROOF — DUCK! (S)";
        if (o.kind === "jump" && !warn) warn = "⤴️ SUNKEN LOG — JUMP! (Space)";
      }
      if (Math.abs(ds) > 0.9 || r.passed.has(o)) continue;
      let bad = "";
      if (o.kind === "rock" && Math.abs(o.x - r.x) < o.r + 0.75 && r.y < o.r * 1.2) bad = "💥 Crashed into a rock!";
      if (o.kind === "log" && Math.abs(r.x - o.gx) > o.gw / 2 - 0.75) bad = "💥 Smashed into the log jam!";
      if (o.kind === "low" && !ducking) bad = "💥 Bonk! Should've ducked!";
      if (o.kind === "jump" && r.y < 0.4) bad = "💥 Snagged on the sunken log!";
      if (bad) {
        r.passed.add(o);
        hit(bad);
      }
    }
    $(".warn").textContent = warn;
    $(".warn").style.opacity = warn ? 1 : 0;
    // checkpoint
    if (r.check === 0 && r.s > CHECK[1]) {
      r.check = 1;
      run.say("🏮 A moss lantern — if you wash out now, you'll start from here.", 2.2);
      run.o.chime && run.o.chime();
    }
    if (!r.said.tunnel && r.s > TUNNEL_IN - 6) {
      r.said.tunnel = true;
      run.say("🕳️ The Dank Tunnel… it's dark in here. Stay sharp!", 2.4);
    }
    if (!r.said.narrows && r.s > 548) {
      r.said.narrows = true;
      run.say("⚠️ The Narrows!", 1.4);
    }
    if (!r.said.light && r.s > TUNNEL_OUT - 30) {
      r.said.light = true;
      run.say("✨ Light — at the end of the tunnel!", 1.8);
    }
    // 🌊 over the edge!
    if (r.s > EDGE) {
      r.over = 0.001;
      $(".warn").style.opacity = 0;
      run.say("😱 A WATERFALL—!", 2);
    }
    // the raft and Thistle
    raft.position.set(r.x, r.y + Math.sin(t * 3) * 0.04, -r.s);
    raft.rotation.z = -r.vx * 0.03;
    raft.rotation.x = Math.sin(t * 2.2) * 0.03;
    thistle.scale.y = 0.95 * (ducking ? 0.55 : 1);
    raft.visible = !(r.hurt > 0 && Math.floor(t * 12) % 2);
    r.hurt -= dt;
  } else {
    // ---- falling, down the falls, into Reedmere ----
    r.over += dt;
    const k = r.over;
    r.s += 14 * dt;
    raft.position.set(r.x, -0.5 * 22 * k * k, -r.s);
    raft.rotation.x = -Math.min(1.2, k * 0.9);
    raft.visible = true;
    if (k > 1.6 && !r.white) {
      r.white = true;
      const f = $(".flash");
      f.style.transition = "opacity .9s";
      f.style.background = "#fff";
      f.style.opacity = 1;
    }
    if (k > 2.6) {
      run.end(true);
      return;
    }
  }
  if (r.msgT > 0 && (r.msgT -= dt) <= 0) $(".msg").style.opacity = 0;
  $(".bar i").style.width = `${Math.min(100, (r.s / EDGE) * 100)}%`;

  // ---- the light: day on the stream → black tunnel → golden evening ----
  const inT = THREE.MathUtils.smoothstep(r.s, TUNNEL_IN - 12, TUNNEL_IN + 10) * (1 - THREE.MathUtils.smoothstep(r.s, TUNNEL_OUT - 25, TUNNEL_OUT + 4));
  const outside = r.s > TUNNEL_OUT ? new THREE.Color(0xf0c890) : new THREE.Color(0xbfd8e8);
  const col = outside.clone().lerp(new THREE.Color(0x070a09), inT);
  scene.background.copy(col);
  scene.fog.color.copy(col);
  scene.fog.near = THREE.MathUtils.lerp(30, 4, inT);
  scene.fog.far = THREE.MathUtils.lerp(r.s > TUNNEL_OUT ? 400 : 220, 46, inT);
  W.hemi.intensity = THREE.MathUtils.lerp(1.1, 0.06, inT);
  W.sun.intensity = THREE.MathUtils.lerp(r.s > TUNNEL_OUT ? 1.2 : 1.8, 0, inT);
  W.sun.color.set(r.s > TUNNEL_OUT ? 0xffc890 : 0xfff0d0);
  W.amb.intensity = THREE.MathUtils.lerp(0.3, 0.05, inT);
  light.intensity = 3.2 * inT + 0.3;
  W.water.offset.y = (W.water.offset.y + dt * speedAt(r.s) * 0.18) % 1;
  for (const g of W.glows) g.material.opacity = 0.4 + 0.2 * Math.sin(t * 2 + g.position.z);
  for (const o of course) if (o.mesh) o.mesh.rotation.y = t * 2.4;
  W.below.visible = r.s > TUNNEL_OUT - 4;

  // ---- the camera: behind and above the raft ----
  const sh = r.shake > 0 ? (r.shake -= dt) * 0.6 : 0;
  if (!r.over) {
    camera.position.set(r.x * 0.55 + (Math.random() - 0.5) * sh, 2.7 + r.y * 0.5 + (Math.random() - 0.5) * sh, -r.s + 5.8);
    camera.lookAt(r.x * 0.8, 0.6, -r.s - 9);
  } else {
    // (the camera stays at the lip and watches you go — then down into the light)
    camera.position.set(r.x * 0.55, 3.2, -EDGE + 4);
    camera.lookAt(raft.position.x, raft.position.y, raft.position.z - 4);
  }
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

// ======================================================================
//  ✨ Reedmere's fireflies (it's a beautiful city — all glowing evenings)
// ======================================================================
let reedGlow = null;
export function reedmereFireflies(city, t, darkness=1) {
  if (!reedGlow || reedGlow.city !== city) {
    const N = 1260;
    const willows=city.group.userData.willows||[];
    const pos = new Float32Array(N * 3), ph = new Float32Array(N);
    const R = rng(31);
    const Rad = (city.R || 60) * 0.85;
    for (let i = 0; i < N; i++) {
      const a = R() * Math.PI * 2, d = Math.sqrt(R()) * Rad;
      let x=Math.cos(a)*d,z=Math.sin(a)*d;
      if(i>=340 && i<800 && willows.length){
        const tree=willows[i%willows.length],radius=(2.5+R()*3.3)*tree.scale;
        x=tree.x+Math.sin(a)*radius;z=tree.z+Math.cos(a)*radius;
      }else if(i>=800){
        const radius=41+R()*12;
        x=Math.sin(a)*radius;z=Math.cos(a)*radius;
      }
      const h=Math.max(.2,city.height(x,z));
      pos.set([x,h+.62+R()*(i>=800?1.92:4.5),z],i*3);
      ph[i] = R() * 100;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("phase", new THREE.BufferAttribute(ph, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: { dusk:{value:darkness}, uTime: { value: 0 }, uTex: { value: glowTex() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute float phase; uniform float uTime; varying float vB;
        void main(){ vec3 p = position;
          p.x += sin(uTime*0.6+phase)*0.9; p.z += cos(uTime*0.5+phase*1.3)*0.9; p.y += sin(uTime*0.9+phase*0.7)*0.45;
          vB = 0.35 + 0.65*pow(max(0.0, sin(uTime*1.7+phase*3.1)), 3.0);
          vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv;
          gl_PointSize=clamp((24.0*vB+5.0)*10.0/max(.1,-mv.z),2.0,32.0); }`,
      fragmentShader: `uniform float dusk; uniform sampler2D uTex; varying float vB;
        void main(){ vec4 c = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vec3(1.0,.95,.34)*vB*1.85,c.a*vB*mix(.21,1.0,dusk)); }`,
    });
    const pts = new THREE.Points(g, m);
    pts.frustumCulled = false;
    city.group.add(pts);
    reedGlow = { city, m };
  }
  reedGlow.m.uniforms.uTime.value = t;
  reedGlow.m.uniforms.dusk.value=darkness;
}

/** (for tests) the run's state — distance, hearts, checkpoint */
export const riverRunState = () => (run ? { s: run.r.s, x: run.r.x, hearts: run.r.hearts, check: run.r.check, over: run.r.over } : null);
export const riverRunSkip = (s) => run && (run.r.s = s);
