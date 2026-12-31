// ------------------------------------------------------------
//  ☀️  SUNSTONE MESA — the red-rock city high on sheer cliffs. Getting IN
//  is the hard part (mesaLife.js runs it all):
//    🔥 the Scorch Flats  — a desert crossing; heat builds in the sun
//    🦊 the desert fox    — feed her three times, and she shows you the way
//    🧗 the Crack Climb   — a narrow crack up inside the cliff; ledges crumble
//    ☀️ the Sun Gate      — its old keeper lets in whoever made the climb
//  …and once you're in: canyon gliding on thermals, the Sunstone Mines,
//  the noon-only Sun Market, sand-skimmer races and the Sunstone Vault.
//  This file BUILDS the place (scenery, heights, colliders, the mine zone).
// ------------------------------------------------------------
import * as T from "three";
import { glowTexture } from "./phase2.js";
import { workshop } from "./sceneryKit.js";
import { signPost } from "./signs.js";

export const MESA = { x: 110, z: 80, RC: 33, TOP: 24, RW: 28.8, DESERT: 80 };
const { x: MX, z: MZ, RC, TOP, RW } = MESA;
export const A_ROAD = Math.atan2(-110, 30); // (the road from the dock comes in from here — the gate faces it)
export const A_CRACK = A_ROAD - 1.9; // (the hidden crack, round the far side)
export const at = (a, r) => ({ x: MX + Math.sin(a) * r, z: MZ + Math.cos(a) * r });
export const mesaDist = (x, z) => Math.hypot(x - MX, z - MZ);
const NX = Math.sin(A_CRACK), NZ = Math.cos(A_CRACK), TX = Math.cos(A_CRACK), TZ = -Math.sin(A_CRACK);
/** the crack's own frame: u = out from the mesa's middle, v = sideways */
export function slotUV(x, z) {
  const dx = x - MX, dz = z - MZ;
  return [dx * NX + dz * NZ, dx * TX + dz * TZ];
}
export const fromUV = (u, v) => ({ x: MX + NX * u + TX * v, z: MZ + NZ * u + TZ * v });
export const SLOT = { W: 3.2, back: RC - 3.2, mouth: RC + 1.6 }; // (wide enough to see where you're jumping)
export const inSlot = (x, z) => {
  const [u, v] = slotUV(x, z);
  return Math.abs(v) < SLOT.W && u > SLOT.back && u < SLOT.mouth;
};

// ---- 🪂 canyon gliding: sandstone buttes (the hidden ledges) and the thermals between them
export const BUTTES = [
  { a: -1.75, r: 50, rad: 2.6, top: 18.8, prize: "stones2" },
  { a: -2.3, r: 53, rad: 2.4, top: 27.5, prize: "map" },
  { a: -2.9, r: 55, rad: 2.3, top: 33, prize: "stones3" },
  { a: -3.85, r: 58, rad: 2.2, top: 45, prize: "key" },
].map((b) => ({ ...b, ...at(b.a, b.r) }));
// (thermals only rise off sun-baked rock — so each one only blows at its own time of day)
export const THERMALS = [
  { a: -2.05, r: 42, top: 32, win: [0.28, 0.56] },
  { a: -2.6, r: 45, top: 38, win: [0.4, 0.66] },
  { a: -3.25, r: 49, top: 43, win: [0.44, 0.72] },
  { a: -3.6, r: 52, top: 49, win: [0.3, 0.58] },
].map((t) => ({ ...t, ...at(t.a, t.r), rad: 5 }));
export const GLIDE_PAD = at(-1.75, 31.4);

// ---- the places everything sits
export const SPOTS = {
  flatsStart: { x: MX - (110 / 114) * 84, z: MZ + (30 / 114) * 84 }, // (where the road enters the desert — fainting wakes you here)
  roadEnd: at(A_ROAD, 36.5),
  foxStone: at(A_ROAD - 0.15, 38.5),
  perches: [at(A_ROAD - 0.27, 44), at(A_ROAD - 0.45, 41), at(A_ROAD + 0.22, 45)],
  crackMouth: fromUV(RC + 2.6, 0),
  gate: at(A_ROAD, RW),
  keeper: at(A_ROAD - 0.06, 31.6),
  liftBase: at(A_ROAD + 0.2, 36),
  liftTop: at(A_ROAD + 0.2, 31.6),
  vault: at(A_ROAD - 0.42, RC + 1.4),
  saffi: at(-1.62, 31.6),
  mine: at(A_ROAD + 0.95, 24),
  well: at(1.0, 21),
  stalls: [1.25, 1.55, 1.85, 2.15].map((a) => at(a, 23)),
  spring: at(-2.5, 70),
  cacti: [at(-1.0, 70), at(-2.05, 66), at(-3.0, 72), at(-3.6, 68), at(-1.45, 60), at(-2.65, 41)],
  shade: [[-1.6, 46], [-1.05, 53], [-1.2, 65], [-1.88, 60], [-2.32, 63], [-2.55, 48], [-2.78, 71], [-3.15, 60], [-3.5, 61], [-2.2, 44], [-3.4, 42], [-0.95, 44]].map(([a, r], i) => ({ ...at(a, r), r: 1.5 + (i % 3) * 0.4 })),
  dusty: at(-0.72, 43),
};
// the fox's secret way round the foot of the cliff to the crack
export const FOX_PATH = (() => {
  const out = [];
  const a0 = A_ROAD - 0.15, a1 = A_CRACK;
  for (let i = 0; i <= 16; i++) {
    const k = i / 16, a = a0 + (a1 - a0) * k;
    out.push(at(a, 37.2 + Math.sin(k * 9) * 1.6));
  }
  out.push(fromUV(RC + 2.2, 0));
  return out;
})();

// ---- 🏜️ sand-skimmer race course (west of the road, on the open dunes)
const RC_C = at(-0.65, 60);
export const RACE = (() => {
  const cps = [], fast = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2, r = 13 + 3 * Math.sin(3 * a);
    cps.push({ x: RC_C.x + Math.sin(a) * r * 1.2, z: RC_C.z + Math.cos(a) * r });
    fast.push({ x: RC_C.x + Math.sin(a + 0.1) * (r - 3.2) * 1.2, z: RC_C.z + Math.cos(a + 0.1) * (r - 3.2) }); // (the packed-sand racing line — tighter than the flags)
  }
  return { c: RC_C, cps, fast, start: cps[0] };
})();
function segDist(px, pz, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / L));
  return Math.hypot(px - a.x - t * dx, pz - a.z - t * dz);
}
export function packedSand(x, z) {
  if (Math.hypot(x - RC_C.x, z - RC_C.z) > 26) return false;
  const F = RACE.fast;
  for (let i = 0; i < F.length; i++) if (segDist(x, z, F[i], F[(i + 1) % F.length]) < 2.3) return true;
  return false;
}
export const inDesert = (x, z) => mesaDist(x, z) < MESA.DESERT;

/** the mesa's land: a flat red top inside the cliff, and the crack's narrow floor */
export function mesaTerrain(base) {
  return (x, z, y) => {
    const d = mesaDist(x, z);
    if (d < SLOT.mouth + 0.5) {
      if (inSlot(x, z)) return y != null && y >= TOP - 1.25 ? TOP : base(x, z);
      if (d < RC) return TOP;
    }
    return base(x, z);
  };
}
/** …plus the tops of the buttes (only once you're up on one) */
export function mesaHeight(terrain) {
  return (x, z, y) => {
    for (const b of BUTTES) if (Math.hypot(x - b.x, z - b.z) < b.rad && (y == null || y >= b.top - 1.6)) return b.top;
    return terrain(x, z, y);
  };
}
/** desert colours for the ground mesh */
const SAND = new T.Color(0xdcae6c), PACKED = new T.Color(0x9c6a3a), REDTOP = new T.Color(0xb65a3a);
export function mesaTint(x, z, c) {
  const d = mesaDist(x, z);
  if (d < RC) return c.copy(REDTOP);
  const k = 1 - T.MathUtils.smoothstep(d, MESA.DESERT - 12, MESA.DESERT);
  if (k > 0) c.lerp(SAND, k);
  if (packedSand(x, z)) c.copy(PACKED);
  return c;
}

const glowS = (c, s, op = 0.85) => {
  const h = new T.Sprite(new T.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending }));
  h.scale.setScalar(s);
  return h;
};
const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.92, flatShading: true, ...o });

// ---- 🦊 the desert fox (she/her)
export function buildFox() {
  const g = new T.Group();
  const fur = std(0xd9742c), cream = std(0xf6e4c8), dark = std(0x2a1a12);
  const body = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), fur);
  body.scale.set(0.8, 0.75, 1.45);
  body.position.y = 0.62;
  const chest = new T.Mesh(new T.SphereGeometry(0.28, 8, 6), cream);
  chest.position.set(0, 0.6, 0.42);
  const head = new T.Group();
  head.position.set(0, 0.98, 0.62);
  const skull = new T.Mesh(new T.SphereGeometry(0.27, 10, 8), fur);
  const snout = new T.Mesh(new T.ConeGeometry(0.13, 0.36, 8), cream);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.05, 0.3);
  const nose = new T.Mesh(new T.SphereGeometry(0.045, 6, 5), dark);
  nose.position.set(0, -0.05, 0.48);
  head.add(skull, snout, nose);
  for (const s of [-1, 1]) {
    const ear = new T.Mesh(new T.ConeGeometry(0.11, 0.34, 6), fur); // (big desert-fox ears)
    ear.position.set(s * 0.15, 0.3, -0.02);
    ear.rotation.z = -s * 0.25;
    const eye = new T.Mesh(new T.SphereGeometry(0.04, 6, 5), dark);
    eye.position.set(s * 0.11, 0.05, 0.22);
    head.add(ear, eye);
  }
  const tail = new T.Group();
  tail.position.set(0, 0.7, -0.6);
  const brush = new T.Mesh(new T.ConeGeometry(0.2, 0.9, 8), fur);
  brush.rotation.x = -Math.PI / 2 - 0.5;
  brush.position.z = -0.4;
  const tip = new T.Mesh(new T.SphereGeometry(0.12, 6, 5), cream);
  tip.position.set(0, -0.38, -0.78);
  tail.add(brush, tip);
  const legs = [];
  for (const [x, z] of [[-0.18, 0.38], [0.18, 0.38], [-0.18, -0.38], [0.18, -0.38]]) {
    const leg = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.5, 6), dark);
    leg.position.set(x, 0.25, z);
    g.add(leg);
    legs.push(leg);
  }
  g.add(body, chest, head, tail);
  g.userData = { legs, tail, head, body };
  g.scale.setScalar(1.15);
  return g;
}

// ====================================================================
//  🏗️  build it all into the Sunrise Lands zone
// ====================================================================
export function buildMesa(Z, { road, hash, mouse }) {
  const G = Z.group;
  const H = (x, z) => Z.height(x, z);
  const live = [];
  const W = workshop(G, "Sunstone Mesa");
  const { put, disc, box, beam } = W;
  const M = (Z.mesa = { ledges: [], cacti: [], butteGifts: [], thermals: [], npcs: {} });

  // ---- 🧱 the great red cliff (a ring of rock with one narrow gap: the crack)
  {
    const gap = (2 * SLOT.W * 1.25) / RC;
    const h = TOP - 1;
    const geo = new T.CylinderGeometry(RC + 0.3, RC + 1.2, h, 120, 10, true, A_CRACK + gap / 2, Math.PI * 2 - gap);
    const pos = geo.attributes.position, col = [];
    const bands = [0xb4502f, 0xc8683a, 0xa04428, 0xd88a4e, 0x8e3c24];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const a = Math.atan2(x, z);
      const k = Math.max((RC + .15) / Math.hypot(x,z), 1 + Math.sin(a * 23 + y * .4) * .012 + Math.sin(a * 61) * .008);
      pos.setX(i, x * k);
      pos.setZ(i, z * k);
      const c = new T.Color(bands[Math.floor((y + h / 2) / 2.3 + Math.sin(a * 5) * 0.6 + 50) % bands.length]);
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const wall = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
    wall.position.set(MX, 1 + h / 2, MZ);
    G.add(wall);
    M.see = [wall]; // (these fade to glass while you're climbing, so the camera can always see you)
    // Match the cliff rim exactly and leave the climbing slot open.
    const outline=new T.Shape();
    for(let j=0;j<=120;j++){
      const x=pos.getX(j),z=-pos.getZ(j);
      if(j===0)outline.moveTo(x,z);else outline.lineTo(x,z);
    }
    for(const side of [-1,1]){
      const p=fromUV(SLOT.back,side*SLOT.W);
      outline.lineTo(p.x-MX,MZ-p.z);
    }
    outline.closePath();
    const cap=new T.Mesh(new T.ShapeGeometry(outline),std(0xbc643e));
    cap.rotation.x=-Math.PI/2;
    cap.position.set(MX,TOP,MZ);
    G.add(cap);
    W.frame(MX,TOP,MZ,A_ROAD);
    box(0xe6b16e,0,.008,17,4.2,.014,24);
    for(const s of [-1,1])box(0x91432d,2.22*s,.012,17,.14,.018,24);
    for(const r of [6.1,6.5,8.3]){
      put('rim',0xf3bc6e,0,.022,0,r,r,.12,0,Math.PI/2);
    }
    disc(0xd99155,0,.012,0,8.6,.016);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      put('box',j%2?0xa7472b:0xffd580,Math.sin(a)*5,.028,Math.cos(a)*5,.74,.014,1.43,a,0,0);
    }
    W.frame();
  }
  // ---- 🧗 the crack: two rock walls, a back wall, and the ledges up inside it
  const floorAt = fromUV(RC - 1.5, 0), mouthY = H(floorAt.x, floorAt.z); // (the crack's own floor — the ledges count up from there)
  {
    const rock = std(0xa8492c);
    const len = SLOT.mouth - SLOT.back + 0.2, hgt = TOP - mouthY + 2;
    for (const s of [-1, 1]) {
      const m = new T.Mesh(new T.BoxGeometry(0.6, hgt, len), rock);
      const c = fromUV((SLOT.mouth + SLOT.back) / 2 - 0.3, s * (SLOT.W + 0.3));
      m.position.set(c.x, mouthY - 1 + hgt / 2, c.z);
      m.rotation.y = A_CRACK;
      G.add(m);
      M.see.push(m);
    }
    const back = new T.Mesh(new T.BoxGeometry(2 * SLOT.W + 1.2, hgt, 0.6), rock);
    const bc = fromUV(SLOT.back - 0.3, 0);
    back.position.set(bc.x, mouthY - 1 + hgt / 2, bc.z);
    back.rotation.y = A_CRACK;
    G.add(back);
    M.see.push(back);
    // the ledges: up and up in a zig-zag, most of them crumbly sandstone
    const spots = [[-1.3, 0.7], [1.3, 0.7], [1.3, 2.35], [-1.3, 2.35]];
    const RISE = 0.8; // (an easy hop each — the hard part is that they crumble)
    const n = Math.floor((TOP - 1.3 - mouthY) / RISE);
    const mid = Math.floor(n / 2);
    for (let i = 0; i < n; i++) {
      const [v, dep] = i === mid ? [0, 1.8] : spots[i % 4];
      const p = fromUV(RC - dep, v);
      const y = mouthY + RISE * (i + 1);
      const solid = i === mid || i % 6 === 5 || i === n - 1;
      const r = i === mid ? 1.25 : 1.0;
      const mesh = new T.Mesh(new T.CylinderGeometry(r, r * 0.8, 0.35, 9), std(solid ? 0x8c3a22 : 0xd99a5c));
      mesh.position.set(p.x, y - 0.17, p.z);
      G.add(mesh);
      const pl = { x: p.x, z: p.z, y, r, reach: 0.45 }; // (a little hop — not a step)
      Z.platforms.push(pl);
      M.ledges.push({ i, x: p.x, z: p.z, y, r, mesh, pl, solid, t: 0, down: 0, home: mesh.position.clone() });
    }
    M.mid = M.ledges[mid];
    // 🪨 the overhang halfway up (shade!)
    const roof = new T.Mesh(new T.BoxGeometry(2.2, 0.45, 1.1), rock);
    const rp = fromUV(SLOT.back + 0.4, 0);
    roof.position.set(rp.x, M.mid.y + 1.9, rp.z);
    roof.rotation.y = A_CRACK;
    G.add(roof);
    M.see.push(roof);
    // 🌵 dry thornbrush hides the crack (until the fox shows you)
    M.brush = new T.Group();
    M.brushCols = [];
    for (let k = -2; k <= 2; k++) {
      const p = fromUV(RC + 1.4 + Math.abs(k) * 0.2, k * 1.35);
      const b = new T.Mesh(new T.IcosahedronGeometry(0.9, 0), std(0x8a7a4a));
      b.position.set(p.x, H(p.x, p.z) + 0.6, p.z);
      b.scale.set(1, 0.8, 1);
      M.brush.add(b);
    }
    G.add(M.brush);
    for (const k of [-2, -1, 0, 1, 2]) {
      const p = fromUV(RC + 1.5, k * 1.3);
      const c = { x: p.x, z: p.z, r: 1.0 };
      Z.colliders.push(c);
      M.brushCols.push(c);
    }
  }
  // ---- 🧱 the city wall up top, and the Sun Gate
  {
    const gapA = 0.2;
    const n = Math.round((2 * Math.PI * RW) / 1.5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      let da = Math.atan2(Math.sin(a - A_ROAD), Math.cos(a - A_ROAD));
      if (Math.abs(da) < gapA / 2) continue;
      const p = at(a, RW);
      Z.colliders.push({ x: p.x, z: p.z, r: 0.95 });
      W.frame(p.x, TOP, p.z, a);
      box(i % 2 ? 0xb8613a : 0xa95634, 0, 1.6, 0, 1.75, 3.2, 1.2);
      if (i % 3 === 0) box(0xd9874e, 0, 3.45, 0, 0.8, 0.55, 1.3);
    }
    // the gate: a great stone sun-disc that rolls aside
    const gate = new T.Group();
    const stone = new T.Mesh(new T.CylinderGeometry(2.7, 2.7, 0.8, 24), std(0xc98a52));
    stone.rotation.x = Math.PI / 2;
    const sun = new T.Mesh(new T.CircleGeometry(0.9, 16), std(0x7a4a1a, { emissive: 0x000000 }));
    sun.position.z = 0.42;
    gate.add(stone, sun);
    for (let k = 0; k < 12; k++) {
      const ray = new T.Mesh(new T.BoxGeometry(0.16, 0.9, 0.05), std(0x7a4a1a));
      const a = (k / 12) * Math.PI * 2;
      ray.position.set(Math.sin(a) * 1.55, Math.cos(a) * 1.55, 0.42);
      ray.rotation.z = -a;
      gate.add(ray);
    }
    const gp = SPOTS.gate;
    gate.position.set(gp.x, TOP + 2.7, gp.z);
    gate.rotation.y = A_ROAD;
    G.add(gate);
    M.gate = gate;
    M.gateEye = sun;
    M.gateHome = gate.position.clone();
    M.gateCols = [-1.4, 0, 1.4].map((k) => {
      const p = { x: gp.x + Math.cos(A_ROAD) * k, z: gp.z - Math.sin(A_ROAD) * k, r: 1.0 };
      Z.colliders.push(p);
      return p;
    });
  }
  // ---- the gatekeeper (an old mouse who's sat by the gate for years)
  {
    const k = mouse({ tunicColor: 0xb8662e, hoodColor: 0x7a3a1a, pack: false });
    k.position.set(SPOTS.keeper.x, TOP, SPOTS.keeper.z);
    k.rotation.y = A_ROAD;
    G.add(k);
    M.npcs.keeper = k;
    const awn = new T.Mesh(new T.BoxGeometry(3, 0.12, 2.4), std(0xe8c27a));
    awn.position.set(SPOTS.keeper.x, TOP + 2.4, SPOTS.keeper.z);
    awn.rotation.y = A_ROAD;
    G.add(awn);
  }
  // ---- 🧺 the rope lift (only once the gate is open)
  {
    const lift = new T.Group();
    const wood = std(0x6a4426);
    for (const [p, y] of [[SPOTS.liftBase, H(SPOTS.liftBase.x, SPOTS.liftBase.z)], [SPOTS.liftTop, TOP]]) {
      for (const s of [-1, 1]) {
        const post = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 3.4, 6), wood);
        post.position.set(p.x + Math.cos(A_ROAD + 0.2) * s * 1.1, y + 1.7, p.z - Math.sin(A_ROAD + 0.2) * s * 1.1);
        lift.add(post);
      }
    }
    const b = SPOTS.liftBase, t = SPOTS.liftTop;
    const rope = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 5), std(0xc8a86a));
    const ra = new T.Vector3(b.x, H(b.x, b.z) + 3.3, b.z), rb = new T.Vector3(t.x, TOP + 3.3, t.z);
    rope.position.copy(ra).add(rb).multiplyScalar(0.5);
    rope.scale.y = ra.distanceTo(rb);
    rope.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), rb.clone().sub(ra).normalize());
    const basket = new T.Mesh(new T.CylinderGeometry(0.9, 0.7, 0.8, 10), std(0xa07a42));
    basket.position.set(b.x, H(b.x, b.z) + 0.4, b.z);
    lift.add(rope, basket);
    lift.visible = false;
    G.add(lift);
    M.lift = lift;
  }
  // ---- 🏛️ the Sunstone Vault door, set in the foot of the cliff
  {
    const v = SPOTS.vault;
    const door = new T.Group();
    const slab = new T.Mesh(new T.BoxGeometry(3.2, 4.2, 0.6), std(0x7a3a22));
    slab.position.y = 2.1;
    door.add(slab);
    M.sockets = [];
    for (let k = 0; k < 3; k++) {
      const s = new T.Mesh(new T.CircleGeometry(0.28, 12), std(0x2a1408));
      s.position.set((k - 1) * 0.9, 2.6, 0.31);
      door.add(s);
      M.sockets.push(s);
    }
    const glow = glowS(0xffb347, 5, 0);
    glow.position.y = 2;
    door.add(glow);
    M.vaultGlow = glow;
    door.position.set(v.x, H(v.x, v.z), v.z);
    door.rotation.y = A_ROAD - 0.42;
    G.add(door);
    M.vaultDoor = slab;
    Z.colliders.push({ x: v.x, z: v.z, r: 1.4 });
  }
  // ---- 🪨 shade rocks out on the Scorch Flats
  for (const s of SPOTS.shade) {
    const y = H(s.x, s.z);
    W.frame(s.x, y, s.z, s.x);
    put("rock", 0xa0583a, 0, s.r * 0.7, 0, s.r * 1.25, s.r * 1.4, s.r * 1.1);
    put("rock", 0x8a4a30, s.r * 0.6, s.r * 1.6, 0.2, s.r * 0.7, s.r * 0.6, s.r * 0.7);
    Z.colliders.push({ x: s.x, z: s.z, r: s.r });
    const sh = new T.Mesh(new T.CircleGeometry(s.r + 2.2, 18), new T.MeshBasicMaterial({ color: 0x3a1a0a, transparent: true, opacity: 0.28, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(s.x, y + 0.06, s.z);
    G.add(sh);
  }
  // ---- 🦊 the fox's rocks + her feeding stone
  for (const p of SPOTS.perches) {
    W.frame(p.x, H(p.x, p.z), p.z, p.x);
    put("rock", 0xb2643c, 0, 0.5, 0, 1.4, 1, 1.2);
  }
  {
    const p = SPOTS.foxStone;
    W.frame(p.x, H(p.x, p.z), p.z);
    disc(0xc8905a, 0, 0.15, 0, 0.9, 0.3);
    M.fruitOnStone = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), std(0xe0306a, { emissive: 0x400010 }));
    M.fruitOnStone.position.set(p.x, H(p.x, p.z) + 0.45, p.z);
    M.fruitOnStone.visible = false;
    G.add(M.fruitOnStone);
  }
  M.fox = buildFox();
  M.fox.position.set(SPOTS.perches[0].x, H(SPOTS.perches[0].x, SPOTS.perches[0].z) + 1, SPOTS.perches[0].z);
  G.add(M.fox);
  // ---- 🌵 fruiting cacti (prickly pears — the fox LOVES them)
  for (const c of SPOTS.cacti) {
    const y = H(c.x, c.z);
    W.frame(c.x, y, c.z, c.x * 3);
    disc(0x4f8a3a, 0, 1.2, 0, 0.45, 2.4);
    put("round", 0x4f8a3a, 0.6, 1.5, 0, 0.3, 1.1, 0.3, 0, 0, -0.5);
    put("round", 0x4f8a3a, -0.55, 1.8, 0, 0.28, 0.9, 0.28, 0, 0, 0.5);
    Z.colliders.push({ x: c.x, z: c.z, r: 0.7 });
    const fruit = new T.Mesh(new T.SphereGeometry(0.2, 8, 6), std(0xe0306a, { emissive: 0x400010 }));
    fruit.position.set(c.x + 0.1, y + 2.55, c.z);
    G.add(fruit);
    M.cacti.push({ ...c, fruit, regrow: 0 });
  }
  // ---- 💧 the hidden spring by the lone green cactus
  {
    const s = SPOTS.spring, y = H(s.x, s.z);
    W.frame(s.x, y, s.z);
    disc(0x2e9a3a, 0, 2, 0, 0.5, 4);
    put("round", 0x2e9a3a, 0.7, 2.6, 0, 0.3, 1.3, 0.3, 0, 0, -0.6);
    for (let k = 0; k < 5; k++) put("rock", 0x9a5a3a, Math.sin(k * 1.4) * 2.4, 0.4, Math.cos(k * 1.4) * 2.4, 0.9, 0.7, 0.9);
    const pool = new T.Mesh(new T.CircleGeometry(1.1, 16), new T.MeshStandardMaterial({ color: 0x4ab8d8, roughness: 0.1, emissive: 0x0a3a4a }));
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(s.x + 1.2, y + 0.07, s.z + 0.4);
    G.add(pool);
    Z.colliders.push({ x: s.x, z: s.z, r: 0.6 });
  }
  // ---- 🪂 the buttes (sandstone towers) and their hidden ledges
  for (const b of BUTTES) {
    const y0 = Z.height(b.x, b.z, -99) - 1; // (the sand at its foot, not its own top)
    const h = b.top - y0;
    const geo = new T.CylinderGeometry(b.rad, b.rad * 1.5, h, 9, 6);
    const pos = geo.attributes.position, col = [];
    for (let i = 0; i < pos.count; i++) {
      const c = new T.Color([0xb4502f, 0xd07a44, 0x9a4026][Math.floor((pos.getY(i) + h / 2) / 2.6) % 3]);
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    const m = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
    m.position.set(b.x, y0 + h / 2, b.z);
    G.add(m);
    Z.colliders.push({ x: b.x, z: b.z, r: b.rad + 0.3, top: b.top - 0.4 });
    const chest = new T.Group();
    const box0 = new T.Mesh(new T.BoxGeometry(0.9, 0.55, 0.6), std(b.prize === "key" ? 0xd9a441 : 0x7a4a22));
    box0.position.y = 0.28;
    chest.add(box0, glowS(0xffd27a, 1.8, 0.6));
    chest.position.set(b.x, b.top, b.z);
    G.add(chest);
    M.butteGifts.push({ b, chest });
  }
  // ---- 🌬️ the thermals (shimmering columns of rising air + dust)
  for (const t of THERMALS) {
    const g = new T.Group();
    const col = new T.Mesh(new T.CylinderGeometry(t.rad, t.rad * 0.8, t.top - 4, 16, 1, true), new T.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
    col.position.y = 4 + (t.top - 4) / 2;
    g.add(col);
    const n = 70, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, r = (i % 7) / 7 * t.rad;
      arr.set([Math.sin(a) * r, 4 + ((i * 7.3) % (t.top - 4)), Math.cos(a) * r], i * 3);
    }
    const dust = new T.Points(new T.BufferGeometry().setAttribute("position", new T.BufferAttribute(arr, 3)), new T.PointsMaterial({ color: 0xffd8a0, size: 0.35, transparent: true, opacity: 0.7, depthWrite: false }));
    g.add(dust);
    g.position.set(t.x, 0, t.z);
    G.add(g);
    M.thermals.push({ t, g, dust, h: t.top - 4 });
  }
  // ---- the glider pad on the rim + Saffi the wing-maker
  {
    const p = GLIDE_PAD;
    W.frame(p.x, TOP, p.z, -1.75);
    box(0x8a5a30, 0, 0.1, 0.6, 2.4, 0.2, 3.4);
    for (const s of [-1, 1]) disc(0x6a4426, s * 1.1, -2, 2.1, 0.12, 4.2);
    const saffi = mouse({ tunicColor: 0x3aa0b8, hoodColor: 0xf2c14e, pack: false });
    saffi.position.set(SPOTS.saffi.x, TOP, SPOTS.saffi.z);
    saffi.rotation.y = -1.62 + Math.PI;
    G.add(saffi);
    M.npcs.saffi = saffi;
    const leaf = new T.Mesh(new T.ConeGeometry(1.2, 0.08, 4), std(0x7ab84a));
    leaf.scale.z = 2;
    leaf.position.set(SPOTS.saffi.x + 0.9, TOP + 1.4, SPOTS.saffi.z);
    leaf.rotation.x = 0.4;
    G.add(leaf);
  }
  // ---- ⛏️ the mine head in town
  {
    const p = SPOTS.mine;
    W.frame(p.x, TOP, p.z, A_ROAD + 0.95);
    disc(0x2a1408, 0, 0.02, 0, 1.6, 0.04);
    for (const s of [-1, 1]) beam(0x6a4426, [s * 1.6, 0, 0], [s * 1.1, 3.2, 0], 0.14);
    beam(0x6a4426, [-1.3, 3.1, 0], [1.3, 3.1, 0], 0.14);
    put("lantern", 0xffb347, 0, 2.8, 0.3, 0.2, 0.3, 0.2);
    put("round", 0xc8a86a, 0, 1.6, 0, 0.04, 2.8, 0.04);
  }
  // ---- 🛍️ the Sun Market stalls + the Sun Well
  M.stalls = [];
  const STALL_COL = [0xe85a4a, 0x3aa0b8, 0xf2c14e, 0x8a4ab8];
  SPOTS.stalls.forEach((p, i) => {
    const face = Math.atan2(MX - p.x, MZ - p.z);
    W.frame(p.x, TOP, p.z, face);
    box(0x8a5a30, 0, 0.5, 0.6, 2.4, 1, 0.8);
    for (const s of [-1, 1]) for (const z of [-0.6, 1]) disc(0x6a4426, s * 1.2, 1.25, z, 0.08, 2.5);
    put("box", STALL_COL[i], 0, 2.55, 0.2, 2.8, 0.12, 2.2, 0, 0.2);
    Z.colliders.push({ x: p.x, z: p.z, r: 1.3 });
    const npc = mouse({ tunicColor: STALL_COL[i], hoodColor: 0xf6e4c8, pack: false });
    npc.position.set(p.x - Math.sin(face) * 0.6, TOP, p.z - Math.cos(face) * 0.6);
    npc.rotation.y = face;
    npc.visible = false;
    G.add(npc);
    M.stalls.push({ i, x: p.x, z: p.z, face, npc });
  });
  // Rasp's table: three "sunstones" (only ever one real one)
  {
    const s = M.stalls[3];
    M.rasp = [];
    for (let k = 0; k < 3; k++) {
      const st = new T.Mesh(new T.OctahedronGeometry(0.2, 0), std(0xff9a2a, { emissive: 0x6a2a00 }));
      st.position.set(s.x + Math.cos(s.face) * (k - 1) * 0.6 + Math.sin(s.face) * 0.6, TOP + 1.15, s.z - Math.sin(s.face) * (k - 1) * 0.6 + Math.cos(s.face) * 0.6);
      st.visible = false;
      G.add(st);
      M.rasp.push(st);
    }
  }
  {
    const p = SPOTS.well;
    W.frame(p.x, TOP, p.z);
    disc(0xc8784a, 0, 0.5, 0, 1.4, 1);
    disc(0x3a9ac8, 0, 1.02, 0, 1.1, 0.05);
    for (const s of [-1, 1]) disc(0x6a4426, s * 1.2, 1.8, 0, 0.1, 2);
    beam(0x6a4426, [-1.2, 2.8, 0], [1.2, 2.8, 0], 0.1);
    Z.colliders.push({ x: p.x, z: p.z, r: 1.5 });
  }
  // ---- 🏜️ the race: Dusty's start line + flags (shown while racing)
  {
    const d = SPOTS.dusty;
    const dusty = mouse({ tunicColor: 0xd9a441, hoodColor: 0x8a4a22, pack: false });
    dusty.position.set(d.x, H(d.x, d.z), d.z);
    dusty.rotation.y = Math.atan2(RACE.start.x - d.x, RACE.start.z - d.z);
    dusty.visible = false;
    G.add(dusty);
    M.npcs.dusty = dusty;
    M.flags = RACE.cps.map((c, i) => {
      const g = new T.Group();
      const pole = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 4, 5), std(0x6a4426));
      pole.position.y = 2;
      const flag = new T.Mesh(new T.BoxGeometry(0.05, 0.8, 1.2), std(i === 0 ? 0xffffff : 0xe85a4a, { emissive: i === 0 ? 0x444444 : 0x401010 }));
      flag.position.set(0, 3.5, 0.6);
      g.add(pole, flag, glowS(0xffd27a, 3, 0.5));
      g.position.set(c.x, H(c.x, c.z), c.z);
      g.visible = false;
      G.add(g);
      return g;
    });
    const sg = signPost("🏜️ SAND-SKIMMER RACES\nask Dusty", { w: 3.2, h: 1.2 });
    sg.position.set(d.x + 2, H(d.x + 2, d.z), d.z + 1.2);
    G.add(sg);
  }
  // ---- a sign where the road ends
  {
    const p = at(A_ROAD, 40);
    const sg = signPost("☀️ SUNSTONE MESA\n(no road up…)", { w: 3.4, h: 1.2 });
    sg.position.set(p.x + 2.2, H(p.x + 2.2, p.z), p.z + 1);
    sg.rotation.y = A_ROAD;
    G.add(sg);
  }
  // ---- little desert things (rocks, dry grass) — not on the fox's path
  for (let i = 0; i < 160; i++) {
    const a = -0.4 - hash(i, 71) * 3.5, r = RC + 3 + hash(i, 72) * (MESA.DESERT - RC - 5);
    const p = at(a, r);
    if (road(p.x, p.z) < 4 || Math.hypot(p.x, p.z) > 165 || FOX_PATH.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 4)) continue;
    W.frame(p.x, H(p.x, p.z), p.z, i);
    if (i % 3) put("leaf", 0xb8a05a, 0, 0.3, 0, 0.12, 0.6, 0.12, 0, 0.3);
    else put("rock", 0xb06a44, 0, 0.2, 0, 0.6, 0.4, 0.5);
  }
  W.finish();

  // the zone's own pushes: the cliff (only the crack lets you in), and the buttes
  const baseConstrain = Z.constrain.bind(Z);
  Z.constrain = (p) => {
    baseConstrain(p);
    if (p.y >= TOP - 0.25) return; // (up on top: the city wall's colliders do the work — anywhere lower, the rock is SOLID)
    const d = mesaDist(p.x, p.z);
    if (d > RC + 1.3) return;
    const [u, v] = slotUV(p.x, p.z);
    if (Math.abs(v) < SLOT.W + 0.4 && u > SLOT.back - 0.4 && u < SLOT.mouth) {
      // inside the crack: keep between its walls
      const vv = Math.max(-SLOT.W + 0.3, Math.min(SLOT.W - 0.3, v)), uu = Math.max(SLOT.back + 0.3, u);
      const q = fromUV(uu, vv);
      p.x = q.x;
      p.z = q.z;
      return;
    }
    const k = (RC + 1.3) / (d || 1);
    p.x = MX + (p.x - MX) * k;
    p.z = MZ + (p.z - MZ) * k;
  };
  // walking pace: soft sand slows you (the road and the packed racing line don't)
  let crawl = false;
  Z.paceAt = (x, z, y) => {
    crawl = inSlot(x, z) && (y == null || y < TOP - 0.25); // (inside the crack you edge along, carefully)
    if (crawl) return 0.4;
    if (y != null && y > TOP - 1.5) return 1;
    if (!inDesert(x, z) || road(x, z) < 3 || packedSand(x, z)) return 1;
    return 0.62;
  };

  Object.defineProperty(Z, "paceMax", { get: () => (crawl ? 6 : undefined) }); // (no sprinting up a crumbling crack)
  live.push((t) => {
    for (const th of M.thermals) {
      if (!th.g.visible) continue;
      const a = th.dust.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) {
        let y = a.getY(i) + 0.08;
        if (y > 4 + th.h) y = 4;
        a.setY(i, y);
      }
      a.needsUpdate = true;
      th.g.rotation.y = t * 0.3;
    }
    for (const g of M.butteGifts) g.chest.rotation.y = t * 0.5;
  });
  return (t) => live.forEach((f) => f(t));
}

// ====================================================================
//  ⛏️  THE SUNSTONE MINES — its own zone ("sunmine"): chambers joined by
//  tunnels, deeper = richer. A lantern that runs out. Cave-ins.
// ====================================================================
export const MINE = {
  rooms: {
    E0: { x: 0, z: 60, y: 0, r: 6 },
    C1: { x: 0, z: 20, y: -8, r: 7, lvl: 1 },
    C2: { x: 35, z: -15, y: -18, r: 8, lvl: 2 },
    C3: { x: 0, z: -60, y: -30, r: 9, lvl: 3 },
    S1: { x: -35, z: 0, y: -14, r: 5 },
    S2: { x: -40, z: -45, y: -24, r: 5 },
  },
  // tunnels (main = A,B,C · the long way round = D,E,F)
  tunnels: {
    A: ["E0", [14, 45, -3], [12, 30, -6], "C1"],
    B: ["C1", [18, 15, -11], [20, 0, -14], "C2"],
    C: ["C2", [30, -40, -23], [15, -50, -27], "C3"],
    D: ["C1", [-15, 25, -10], [-30, 15, -12], "S1"],
    E: ["S1", [-60, -5, -15], [-62, -30, -19], [-50, -48, -22], "S2"],
    F: ["S2", [-25, -60, -27], "C3"],
  },
  // the cart line: from the top straight down to level 2 (lean into the bends, jump the broken rails)
  cart: [[-6, 62, 0], [-14, 44, -3], [-4, 30, -6], [-18, 14, -9], [-2, 2, -12], [14, -2, -15], [28, -8, -17], [33, -13, -18]],
  gaps: [[2, 0.5], [4, 0.5]], // (segment index, how far along)
  W: 3.4,
};
export function buildSunMine(baseZone) {
  const Z = baseZone("sunmine", 120);
  const G = Z.group;
  const R = MINE.rooms;
  Z.spots.arrive = { x: R.E0.x, z: R.E0.z };
  Z.wardrobe = null;
  // every walkable piece: rooms (circles) and tunnel legs (capsules)
  const parts = [];
  for (const [k, r] of Object.entries(R)) parts.push({ kind: "room", key: k, ...r });
  for (const [k, list] of Object.entries(MINE.tunnels)) {
    const pts = list.map((p) => (typeof p === "string" ? [R[p].x, R[p].z, R[p].y] : p));
    for (let i = 0; i < pts.length - 1; i++) parts.push({ kind: "leg", key: k, a: pts[i], b: pts[i + 1], w: MINE.W });
  }
  Z.mineParts = parts;
  Z.blocked = new Set(); // (tunnels shut by a cave-in, this trip)
  const legInfo = (L, x, z) => {
    const [ax, az, ay] = L.a, [bx, bz, by] = L.b;
    const dx = bx - ax, dz = bz - az, len2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / len2));
    return { t, d: Math.hypot(x - ax - t * dx, z - az - t * dz), y: ay + (by - ay) * t, px: ax + t * dx, pz: az + t * dz };
  };
  const look = (x, z) => parts.map((P) => {
    if (P.kind === "room") return { P, d: Math.hypot(x - P.x, z - P.z) - P.r, y: P.y };
    const I = legInfo(P, x, z);
    return { P, d: I.d - P.w / 2, y: I.y, I };
  });
  const open = (P) => !(P.kind === "leg" && Z.blocked.has(P.key));
  Z.height = (x, z, y) => {
    let best = null;
    for (const c of look(x, z)) {
      if (c.d > 0.6) continue;
      if (!best || Math.abs(c.y - (y ?? c.y)) < Math.abs(best.y - (y ?? best.y))) best = c;
    }
    if (best) return best.y;
    let near = null;
    for (const c of look(x, z)) if (!near || c.d < near.d) near = c;
    return near.y;
  };
  Z.constrain = (p) => {
    const L = look(p.x, p.z).filter((c) => open(c.P) && Math.abs(c.y - p.y) < 3.5);
    if (L.some((c) => c.d <= -0.25)) return;
    let n = null;
    for (const c of L) if (!n || c.d < n.d) n = c;
    if (!n) return;
    if (n.P.kind === "room") {
      const dx = p.x - n.P.x, dz = p.z - n.P.z, d = Math.hypot(dx, dz) || 1, r = n.P.r - 0.25;
      p.x = n.P.x + (dx / d) * r;
      p.z = n.P.z + (dz / d) * r;
    } else {
      const I = n.I, dx = p.x - I.px, dz = p.z - I.pz, d = Math.hypot(dx, dz) || 1, r = n.P.w / 2 - 0.25;
      p.x = I.px + (dx / d) * r;
      p.z = I.pz + (dz / d) * r;
    }
  };
  Z.paceAt = () => 0.45; // (stooping through low tunnels with a lantern)
  Z.paceMax = 9;
  // ---- the look: rock tubes, floors, domes
  const rock = new T.MeshStandardMaterial({ color: 0x5a2e1c, roughness: 1, flatShading: true, side: T.BackSide });
  const floorM = std(0x6a3a22);
  const up = new T.Vector3(0, 1, 0);
  const tube = (a, b, rad, mat = rock) => {
    const A = new T.Vector3(a[0], a[2] + 1.8, a[1]), B = new T.Vector3(b[0], b[2] + 1.8, b[1]);
    const m = new T.Mesh(new T.CylinderGeometry(rad, rad, A.distanceTo(B) + rad, 8, 1, true), mat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(up, B.clone().sub(A).normalize());
    G.add(m);
  };
  for (const P of parts) {
    if (P.kind === "room") {
      const dome = new T.Mesh(new T.SphereGeometry(P.r + 1.6, 14, 10), rock);
      dome.scale.y = 0.6;
      dome.position.set(P.x, P.y + 1.5, P.z);
      const fl = new T.Mesh(new T.CircleGeometry(P.r + 0.4, 18), floorM);
      fl.rotation.x = -Math.PI / 2;
      fl.position.set(P.x, P.y + 0.01, P.z);
      G.add(dome, fl);
    } else {
      tube(P.a, P.b, P.w / 2 + 1.2);
      const A = new T.Vector3(P.a[0], P.a[2], P.a[1]), B = new T.Vector3(P.b[0], P.b[2], P.b[1]);
      const len = A.distanceTo(B);
      const fl = new T.Mesh(new T.BoxGeometry(P.w + 0.3, 0.2, len + 1), floorM);
      fl.position.copy(A).add(B).multiplyScalar(0.5);
      fl.position.y -= 0.1;
      fl.rotation.set(-Math.atan2(B.y - A.y, Math.hypot(B.x - A.x, B.z - A.z)), Math.atan2(B.x - A.x, B.z - A.z), 0, "YXZ"); // (along the tunnel, tilted down its slope)
      G.add(fl);
      // little timber props along every tunnel
      for (let s = 4; s < len - 2; s += 7) {
        const k = s / len, x = A.x + (B.x - A.x) * k, z = A.z + (B.z - A.z) * k, y = A.y + (B.y - A.y) * k;
        const nx = -(B.z - A.z) / len, nz = (B.x - A.x) / len;
        for (const sd of [-1, 1]) {
          const post = new T.Mesh(new T.BoxGeometry(0.25, 2.6, 0.25), std(0x5a3a1e));
          post.position.set(x + nx * sd * (P.w / 2 + 0.1), y + 1.3, z + nz * sd * (P.w / 2 + 0.1));
          G.add(post);
        }
      }
    }
  }
  // the cart line (its own rail tunnel)
  const C = MINE.cart;
  for (let i = 0; i < C.length - 1; i++) {
    tube(C[i], C[i + 1], 2.2);
    const A = new T.Vector3(C[i][0], C[i][2], C[i][1]), B = new T.Vector3(C[i + 1][0], C[i + 1][2], C[i + 1][1]);
    const len = A.distanceTo(B);
    for (let s = 0; s < len; s += 1.2) {
      const k = s / len;
      const gap = MINE.gaps.some(([gi, gk]) => gi === i && Math.abs(k - gk) < 0.12);
      if (gap) continue;
      const tie = new T.Mesh(new T.BoxGeometry(1.6, 0.12, 0.3), std(0x4a2a14));
      tie.position.set(A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k + 0.05, A.z + (B.z - A.z) * k);
      tie.rotation.y = Math.atan2(B.x - A.x, B.z - A.z);
      G.add(tie);
    }
  }
  // the entrance: ladder up, lantern hook, the cart
  {
    const e = R.E0;
    const lad = new T.Mesh(new T.BoxGeometry(1, 8, 0.2), std(0x6a4426));
    lad.position.set(e.x, e.y + 4, e.z + e.r - 0.3);
    G.add(lad);
    const hook = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4, 5), std(0x3a2a1a));
    hook.position.set(e.x + 3, e.y + 1.2, e.z + 2);
    const hg = glowS(0xffb347, 2.4, 0.8);
    hg.position.set(e.x + 3, e.y + 2.4, e.z + 2);
    G.add(hook, hg);
    const cart = new T.Group();
    const tub = new T.Mesh(new T.BoxGeometry(1.4, 0.8, 2), std(0x6a6a72, { metalness: 0.5 }));
    tub.position.y = 0.6;
    cart.add(tub);
    for (const [x, z] of [[-0.7, 0.7], [0.7, 0.7], [-0.7, -0.7], [0.7, -0.7]]) {
      const wh = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 0.12, 10), std(0x2a2a2a));
      wh.rotation.z = Math.PI / 2;
      wh.position.set(x, 0.25, z);
      cart.add(wh);
    }
    cart.position.set(C[0][0], C[0][2], C[0][1]);
    G.add(cart);
    Z.cart = cart;
  }
  // 💎 sunstone veins (deeper = richer) + the old mine map in the deepest room
  Z.veins = [];
  for (const [k, r] of Object.entries(R)) {
    if (!r.lvl) continue;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + r.lvl, x = r.x + Math.sin(a) * (r.r - 1), z = r.z + Math.cos(a) * (r.r - 1);
      const g = new T.Group();
      for (let j = 0; j < 3 + r.lvl * 2; j++) {
        const c = new T.Mesh(new T.OctahedronGeometry(0.18 + r.lvl * 0.08, 0), std(0xffa030, { emissive: 0xff7a10, emissiveIntensity: 0.6 }));
        c.position.set(Math.sin(j * 2.4) * 0.5, 0.3 + (j % 3) * 0.35, Math.cos(j * 2.4) * 0.5);
        c.rotation.set(j, j * 2, 0);
        g.add(c);
      }
      g.add(glowS(0xffa040, 2 + r.lvl, 0.5));
      g.position.set(x, r.y, z);
      G.add(g);
      Z.veins.push({ key: k + i, room: k, lvl: r.lvl, x, z, y: r.y, g, taps: 0, done: false });
    }
  }
  {
    const r = R.C3;
    const chest = new T.Mesh(new T.BoxGeometry(1, 0.6, 0.7), std(0x7a4a22));
    chest.position.set(r.x, r.y + 0.3, r.z - r.r + 1.5);
    G.add(chest);
    Z.mapChest = { x: chest.position.x, z: chest.position.z, y: r.y, mesh: chest };
  }
  // the cave-in rubble (one pile per main tunnel; shown when it falls)
  Z.rubble = {};
  for (const k of ["B", "C"]) {
    const mid = MINE.tunnels[k][2];
    const g = new T.Group();
    for (let i = 0; i < 9; i++) {
      const r = new T.Mesh(new T.IcosahedronGeometry(0.8 + (i % 3) * 0.3, 0), std(0x6a3a22));
      r.position.set(Math.sin(i * 2.4) * 1.2, 0.5 + (i % 3) * 0.7, Math.cos(i * 2.4) * 1.2);
      g.add(r);
    }
    g.position.set(mid[0], mid[2], mid[1]);
    g.visible = false;
    G.add(g);
    Z.rubble[k] = g;
  }
  // your lantern (mesaLife turns it up and down with the oil)
  Z.lamp = new T.PointLight(0xffb060, 3, 16, 1.4);
  G.add(Z.lamp);
  Z.update = () => {};
  return Z;
}
