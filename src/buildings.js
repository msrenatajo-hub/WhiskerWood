// ------------------------------------------------------------
//  🏠  little BUILDINGS for the game's activities — instead of signposts.
//
//  smallBuilding({ label, wall, roof, style }) → a THREE.Group with its
//  doorway facing +z (local), a painted name-board over the door, lit
//  windows, and a roof in one of a few styles:
//    "peak"    — a pitched roof (a house)
//    "checker" — a black-and-white checkered roof (races!)
//    "tower"   — a tall round tower with a pointed cap and a flag
//    "barn"    — a big red barn, OPEN at the front (animals inside)
// ------------------------------------------------------------
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { signTexture } from "./signs.js";

const M = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true, ...e });

function nameBoard(text, w) {
  // 🪧 crisp, high-res, unlit painted letters (see signs.js)
  const h = w * 0.24;
  const tex = signTexture(text, { bg: "#4a2e18", frame: "#e8c070", ink: "#ffe8b0" }, w / h);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
}
function checkerTex() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d");
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    g.fillStyle = (i + j) % 2 ? "#151515" : "#f4f4f4";
    g.fillRect(i * 8, j * 8, 8, 8);
  }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter;
  return t;
}

// ------------------------------------------------------------
//  🏡  THE ROUND COTTAGE — every round mouse-house in the game (shops,
//  houses for sale, village homes) is built here, so they all match.
//  Stone footing, a plank wall with a timber belt, an overhanging cone
//  roof with a chimney, and doors/windows that are REALLY on the wall:
//  each one is a thick slab sunk into the curve (a flat thing on a
//  round wall floats at its edges otherwise).
//
//  roundCottage({ r, h, wall, roof, door: angle, doorW, doorH,
//                 windows: [{ a, y, w, h }], chimney })
//  → a THREE.Group, door at angle `door` (0 = facing +z, local).
// ------------------------------------------------------------
const WOOD = 0x6a4428;
const DOOR_WOOD = 0x8a5a32;
const STONE = 0x8a8478;
const GLASS = new THREE.MeshBasicMaterial({ color: 0xffd890 }); // (lit from inside — always warm)
/** how far a straight thing of half-width hw dips away from a circle of radius r */
const sag = (r, hw) => r - Math.sqrt(Math.max(0.01, r * r - hw * hw));
/** a slab of width w/height h that sits flush ON the round wall at angle a */
function onWall(r, a, y, w, h, proud, mat) {
  const s = sag(r, w / 2);
  const depth = s + proud + 0.08; // (from just inside the wall to `proud` in front of it)
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, depth), mat);
  const c = r + proud - depth / 2;
  m.position.set(Math.sin(a) * c, y, Math.cos(a) * c);
  m.rotation.y = a;
  return m;
}
export function roundCottage({ r = 3.5, h = 4, wall = 0xe8d0a8, roof = 0x8a3a3a, door = 0, doorW = null, doorH = null, windows = null, chimney = true, footing = true, glass = null } = {}) {
  const g = new THREE.Group();
  const seg = 24;
  const GL = glass || GLASS; // (pass your own glass to light/dim one house's windows)
  g.userData.glass = GL;
  // stone footing (slightly wider, so the house sits ON the ground)
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.12, r + 0.22, h * 0.14, seg), M(STONE));
  foot.position.y = h * 0.07;
  foot.visible = footing;
  // the wall: straight up (so doors and windows fit the curve exactly)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), M(wall));
  body.position.y = h / 2;
  // a timber belt and a timber rim under the roof
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.05, r + 0.05, h * 0.05, seg), M(WOOD));
  belt.position.y = h * 0.66;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.08, r + 0.08, h * 0.07, seg), M(WOOD));
  rim.position.y = h - h * 0.035;
  g.add(foot, body, belt, rim);
  // the roof: a wide cone that overhangs, a little cap and a knob on top
  const rh = h * 0.85;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 1.3, rh, seg), M(roof));
  cone.position.y = h + rh / 2 - 0.05;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, rh * 0.3, seg), M(new THREE.Color(roof).multiplyScalar(0.7).getHex()));
  cap.position.y = h + rh * 0.86;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(r * 0.07, 8, 6), M(0xd8a83a, { metalness: 0.3 }));
  knob.position.y = h + rh * 1.02;
  g.add(cone, cap, knob);
  g.userData.eave = { y: h, r: r * 1.3 }; // (for things that hang from the roof)
  // a stone chimney poking out of the roof at the back
  if (chimney) {
    const ca = door + Math.PI * 0.8;
    const cr = r * 0.55;
    const chim = new THREE.Mesh(new THREE.BoxGeometry(r * 0.26, rh * 0.75, r * 0.26), M(STONE));
    chim.position.set(Math.sin(ca) * cr, h + rh * 0.5, Math.cos(ca) * cr); // (its foot is hidden inside the roof)
    const top = new THREE.Mesh(new THREE.BoxGeometry(r * 0.32, rh * 0.06, r * 0.32), M(0x5a5650));
    top.position.set(chim.position.x, h + rh * 0.875, chim.position.z);
    g.add(chim, top);
  }
  // the door: a frame, a rounded-top plank door, a brass knob, a step
  const dw = doorW || r * 0.52;
  const dh = doorH || Math.min(h * 0.62, dw * 1.75);
  const frameMat = M(WOOD);
  const doorMat = M(DOOR_WOOD);
  const sq = dh - dw / 2; // (the square part, under the round top)
  g.add(onWall(r, door, sq / 2 + 0.02, dw + 0.24, sq + 0.04, 0.06, frameMat));
  g.add(onWall(r, door, sq / 2 + 0.02, dw, sq, 0.1, doorMat));
  const arch = (rad, proud, mat) => {
    const depth = sag(r, rad) + proud + 0.08;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, depth, 14, 1, false, -Math.PI / 2, Math.PI), mat);
    m.rotation.set(-Math.PI / 2, 0, 0, "YXZ"); // (the round half points UP)
    m.rotation.y = door;
    const c = r + proud - depth / 2;
    m.position.set(Math.sin(door) * c, sq + 0.02, Math.cos(door) * c);
    return m;
  };
  g.add(arch(dw / 2 + 0.12, 0.06, frameMat), arch(dw / 2, 0.1, doorMat));
  // planks: two dark grooves down the door
  for (const k of [-1, 1]) g.add(onWall(r, door + (k * dw * 0.2) / r, sq / 2, 0.04, sq * 0.95, 0.11, M(0x5a3a1e)));
  const knobM = new THREE.Mesh(new THREE.SphereGeometry(dw * 0.06, 8, 6), M(0xe8c060, { metalness: 0.4 }));
  const ka = door + (dw * 0.3) / r;
  knobM.position.set(Math.sin(ka) * (r + 0.14), sq * 0.55, Math.cos(ka) * (r + 0.14));
  g.add(knobM);
  const step = new THREE.Mesh(new THREE.CylinderGeometry(dw * 0.75, dw * 0.8, h * 0.06, 12, 1, false, -Math.PI / 2, Math.PI), M(STONE));
  step.rotation.y = door;
  step.position.set(Math.sin(door) * (r + 0.02), h * 0.03, Math.cos(door) * (r + 0.02));
  g.add(step);
  // windows: a timber frame, warm glass, a cross of glazing bars, a sill
  const wins = windows || [{ a: door + 1.1 }, { a: door - 1.1 }];
  for (const W of wins) {
    const ww = W.w || r * 0.36;
    const wh = W.h || ww * 0.95;
    const wy = W.y || h * 0.5;
    g.add(onWall(r, W.a, wy, ww + 0.2, wh + 0.2, 0.05, frameMat));
    g.add(onWall(r, W.a, wy, ww, wh, 0.07, GL));
    g.add(onWall(r, W.a, wy, 0.05, wh, 0.09, frameMat));
    g.add(onWall(r, W.a, wy, ww, 0.05, 0.09, frameMat));
    g.add(onWall(r, W.a, wy - wh / 2 - 0.12, ww + 0.36, 0.1, 0.16, frameMat));
  }
  return g;
}
// ------------------------------------------------------------
//  🍄  THE BURROW HOME — Roothaven's underground houses. Stacked stone
//  walls, a low dome of earth and moss for a roof (roots trailing over
//  its edge, glow-mushrooms sprouting from it), a ROUND door in a stone
//  ring, round porthole windows, and a clay chimney pipe. Doors and
//  windows sit right on the wall, like the round cottage's.
//
//  burrowHome({ r, h, stone, roof, door: angle }) → a THREE.Group
// ------------------------------------------------------------
const GLOWCAP = new THREE.MeshBasicMaterial({ color: 0x9fe8d8 }); // (glow-mushroom caps: they light themselves)
/** a disc (round thing) of radius rad sitting flush on the round wall at angle a */
function discOnWall(r, a, y, rad, proud, mat, segs = 14) {
  const depth = sag(r, rad) + proud + 0.08;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, depth, segs), mat);
  m.rotation.set(Math.PI / 2, 0, 0, "YXZ"); // (its face looks straight out of the wall)
  m.rotation.y = a;
  const c = r + proud - depth / 2;
  m.position.set(Math.sin(a) * c, y, Math.cos(a) * c);
  return m;
}
export function burrowHome({ r = 3.4, h = 3.6, stone = 0x8a8070, roof = 0x4e7a3a, door = 0, windows = null } = {}) {
  const g = new THREE.Group();
  const seg = 14;
  // stacked-stone walls: rings of stone, each a little different
  const rows = 4;
  const stoneB = new THREE.Color(stone).multiplyScalar(0.82).getHex();
  for (let i = 0; i < rows; i++) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r + (i % 2) * 0.06, r + 0.08 + (i % 2) * 0.06, h / rows, seg), M(i % 2 ? stone : stoneB));
    ring.position.y = (i + 0.5) * (h / rows);
    ring.rotation.y = i * 0.22; // (the stones don't line up row to row)
    g.add(ring);
  }
  // the roof: a low dome of packed earth with moss on top
  const earth = new THREE.Mesh(new THREE.SphereGeometry(r * 1.18, seg, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0x5a4430));
  earth.scale.y = 0.5;
  earth.position.y = h - 0.15;
  const moss = new THREE.Mesh(new THREE.SphereGeometry(r * 1.0, seg, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(roof));
  moss.scale.y = 0.52;
  moss.position.y = h + 0.12;
  g.add(earth, moss);
  // roots trailing down over the dome's edge (avoiding the door)
  const rootMat = M(0x4a3424);
  for (let i = 0; i < 6; i++) {
    const a = door + 0.7 + (i / 6) * (Math.PI * 2 - 1.4);
    const len = 0.9 + ((i * 37) % 5) * 0.18;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, len, 5), rootMat);
    root.position.set(Math.sin(a) * (r + 0.1), h - len / 2 + 0.1, Math.cos(a) * (r + 0.1));
    root.rotation.set(0.12 * Math.cos(a), 0, -0.12 * Math.sin(a));
    g.add(root);
  }
  // glow-mushrooms sprouting from the roof and by the door
  const shroom = (x, y, z, s) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.08 * s, 0.4 * s, 6), M(0xe8e0d0));
    stem.position.set(x, y + 0.2 * s, z);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), GLOWCAP);
    cap.position.set(x, y + 0.38 * s, z);
    g.add(stem, cap);
  };
  for (const [a, k, s] of [[door + 2.2, 0.55, 1.3], [door + 2.6, 0.4, 0.9], [door - 2.4, 0.6, 1.1]]) {
    const rr = r * k;
    shroom(Math.sin(a) * rr, h + 0.12 + r * 0.52 * Math.sqrt(Math.max(0, 1 - k * k)), Math.cos(a) * rr, s);
  }
  for (const k of [-1, 1]) {
    const a = door + k * 0.5;
    shroom(Math.sin(a) * (r + 0.45), 0, Math.cos(a) * (r + 0.45), 1.4);
  }
  // a clay chimney pipe out of the dome
  const ca = door + Math.PI * 0.85;
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.09, r * 0.11, r * 0.75, 8), M(0xa8784a));
  pipe.position.set(Math.sin(ca) * r * 0.45, h + r * 0.45, Math.cos(ca) * r * 0.45);
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.13, 0.12, 8), M(0x8a5a32));
  lip.position.set(pipe.position.x, h + r * 0.83, pipe.position.z);
  g.add(pipe, lip);
  // the ROUND door: a stone ring, a plank door, a brass knob, a flat step
  const dr = Math.min(r * 0.34, h * 0.36);
  const dy = dr + 0.08;
  g.add(discOnWall(r, door, dy, dr + 0.2, 0.06, M(0x6a6458), 16));
  g.add(discOnWall(r, door, dy, dr, 0.11, M(0x7a4e2a), 16));
  for (const k of [-1, 1]) g.add(onWall(r, door + (k * dr * 0.38) / r, dy, 0.04, dr * 1.7, 0.12, M(0x5a3a1e)));
  const ka = door + (dr * 0.5) / r;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(dr * 0.09, 8, 6), M(0xe8c060, { metalness: 0.4 }));
  knob.position.set(Math.sin(ka) * (r + 0.16), dy, Math.cos(ka) * (r + 0.16));
  g.add(knob);
  const step = new THREE.Mesh(new THREE.CylinderGeometry(dr * 0.95, dr * 1.05, 0.12, 12, 1, false, -Math.PI / 2, Math.PI), M(0x6a6458));
  step.rotation.y = door;
  step.position.set(Math.sin(door) * (r + 0.02), 0.06, Math.cos(door) * (r + 0.02));
  g.add(step);
  // round porthole windows, glowing warm
  for (const a of windows || [door + 1.15, door - 1.15]) {
    const wr = r * 0.16;
    const wy = h * 0.55;
    g.add(discOnWall(r, a, wy, wr + 0.12, 0.05, M(0x6a6458), 12));
    g.add(discOnWall(r, a, wy, wr, 0.08, GLASS, 12));
    g.add(onWall(r, a, wy, 0.05, wr * 2, 0.1, M(WOOD)));
    g.add(onWall(r, a, wy, wr * 2, 0.05, 0.1, M(WOOD)));
  }
  return g;
}
/** Bake a group of many static meshes (e.g. a street of cottages) into one
 *  mesh per material — hundreds of little parts, a handful of draw calls. */
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(); // material key → { mat, geos }
  root.traverse((o) => {
    if (!o.isMesh || !o.visible) return;
    const m = o.material;
    const key = m.isMeshBasicMaterial ? `b${m.color.getHex()}` : `s${m.color.getHex()}-${m.emissive ? m.emissive.getHex() : 0}-${m.metalness || 0}`;
    let b = buckets.get(key);
    if (!b) buckets.set(key, (b = { mat: m, geos: [] }));
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(geo.attributes)) if (k !== "position" && k !== "normal" && k !== "uv") geo.deleteAttribute(k);
    b.geos.push(geo);
  });
  const out = new THREE.Group();
  for (const b of buckets.values()) {
    const merged = mergeGeometries(b.geos, false);
    for (const g of b.geos) g.dispose();
    if (merged) out.add(new THREE.Mesh(merged, b.mat));
  }
  return out;
}
/** a sign board hung from the cottage's eave on two little ropes (so it's attached, not floating) */
export function hangFromEave(house, sign, { a = 0, y, w }) {
  const e = house.userData.eave;
  const d = e.r * 0.9;
  const holder = new THREE.Group();
  holder.rotation.y = a;
  sign.position.set(0, y, d);
  holder.add(sign);
  for (const k of [-1, 1]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 4), M(0x4a3424));
    const top = e.y + 0.15;
    const bot = y + 0.2;
    rope.scale.y = Math.max(0.05, top - bot);
    rope.position.set(k * w * 0.4, (top + bot) / 2, d);
    holder.add(rope);
  }
  house.add(holder);
  return holder;
}

export function smallBuilding({ label = "", wall = 0xe8d4b0, roof = 0x8a3a3a, style = "peak", w = 4.4, d = 3.8, h = 2.8 } = {}) {
  const g = new THREE.Group();
  const timber = M(0x6a4428);
  if (style === "round") {
    // the game's own round cottage (like the village homes and houses for sale)
    const r = w / 2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.15, h, 12), M(wall));
    body.position.y = h / 2;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 1.35, h * 0.8, 12), M(roof));
    cap.position.y = h + h * 0.4;
    const door = new THREE.Mesh(new THREE.CircleGeometry(r * 0.32, 14), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    door.position.set(0, r * 0.32, r + 0.1);
    const win = new THREE.Mesh(new THREE.CircleGeometry(r * 0.15, 10), new THREE.MeshBasicMaterial({ color: 0xffd8a0 }));
    win.position.set(r * 0.5, h * 0.62, r * 0.87);
    win.rotation.y = 0.5;
    const board = nameBoard(label, Math.min(w * 0.8, 3.6));
    board.position.set(0, r * 0.64 + 0.55, r + 0.16);
    g.add(body, cap, door, win, board);
    return g;
  }
  if (style === "barn") {
    // a big barn: three walls and a roof — open at the front so you can see in
    const W = w, D = d, Hh = h;
    const red = M(roof);
    const back = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, 0.3), red);
    back.position.set(0, Hh / 2, -D / 2);
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.3, Hh, D), red);
    left.position.set(-W / 2, Hh / 2, 0);
    const right = left.clone();
    right.position.x = W / 2;
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(W / 2 + 0.9, 0.25, D + 0.8), M(0x5a3a2a));
    roofL.position.set(-W / 4, Hh + W / 8, 0);
    roofL.rotation.z = 0.5;
    const roofR = roofL.clone();
    roofR.position.x = W / 4;
    roofR.rotation.z = -0.5;
    // the gable end over the open front, with the name on it
    const shape = new THREE.Shape();
    shape.moveTo(-W / 2, 0);
    shape.lineTo(W / 2, 0);
    shape.lineTo(0, W / 4 + 0.3);
    shape.lineTo(-W / 2, 0);
    const gable = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color: roof, side: THREE.DoubleSide, flatShading: true }));
    gable.position.set(0, Hh, D / 2);
    const backGable = gable.clone();
    backGable.position.z = -D / 2;
    // white trim, like a real barn
    for (const x of [-W / 2, W / 2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, Hh, 0.35), M(0xf4f0e8));
      post.position.set(x, Hh / 2, D / 2);
      g.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(W + 0.35, 0.3, 0.35), M(0xf4f0e8));
    beam.position.set(0, Hh, D / 2);
    const hay = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 1), M(0xe8c860));
    hay.position.set(-W / 2 + 1.2, 0.45, -D / 2 + 0.8);
    const hay2 = hay.clone();
    hay2.position.set(W / 2 - 1.1, 0.45, -D / 2 + 0.8);
    const straw = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, D - 0.4), M(0xe0c070));
    straw.rotation.x = -Math.PI / 2;
    straw.position.y = 0.03;
    const board = nameBoard(label, Math.min(W * 0.7, 4));
    board.position.set(0, Hh + 0.75, D / 2 + 0.05);
    g.add(back, left, right, roofL, roofR, gable, backGable, beam, hay, hay2, straw, board);
    return g;
  }
  // walls, with timber corners
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(wall));
  body.position.y = h / 2;
  g.add(body);
  for (const [x, z] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, h, 0.22), timber);
    post.position.set(x, h / 2, z);
    g.add(post);
  }
  // the doorway and two lit windows
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.8), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  door.position.set(0, 0.9, d / 2 + 0.02);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.12), timber);
  frame.position.set(0, 1.85, d / 2 + 0.04);
  g.add(door, frame);
  for (const sx of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), new THREE.MeshBasicMaterial({ color: 0xffd890 }));
    win.position.set(sx * (w / 2 - 0.85), 1.5, d / 2 + 0.02);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.14), timber);
    sill.position.set(sx * (w / 2 - 0.85), 1.18, d / 2 + 0.06);
    g.add(win, sill);
  }
  // the name board over the door
  const board = nameBoard(label, Math.min(w * 0.85, 4));
  board.position.set(0, h + 0.05, d / 2 + 0.06);
  g.add(board);
  // the roof
  if (style === "tower") {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.32, w * 0.36, h * 2.2, 10), M(wall));
    tower.position.set(0, h + h * 1.1, -d * 0.1);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(w * 0.42, 1.8, 10), new THREE.MeshStandardMaterial({ map: checkerTex(), flatShading: true }));
    cap.position.set(0, h + h * 2.2 + 0.9, -d * 0.1);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), M(0xe8e8e8));
    pole.position.set(0, h + h * 2.2 + 2.4, -d * 0.1);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.75, 6, 1), new THREE.MeshBasicMaterial({ map: checkerTex(), side: THREE.DoubleSide }));
    flag.position.set(0.6, h + h * 2.2 + 2.85, -d * 0.1);
    g.add(tower, cap, pole, flag);
    g.userData.flag = flag;
    const flat = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.3, d + 0.4), M(roof));
    flat.position.y = h + 0.15;
    g.add(flat);
  } else {
    const roofMat = style === "checker" ? new THREE.MeshStandardMaterial({ map: checkerTex(), flatShading: true }) : M(roof);
    const r = new THREE.Mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.4, 1.8, 4), roofMat);
    r.rotation.y = Math.PI / 4;
    r.scale.set(1, 1, d / w);
    r.position.y = h + 0.9;
    g.add(r);
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1, 0.4), M(0x8a6a5a));
    chimney.position.set(w * 0.25, h + 1.3, -d * 0.15);
    g.add(chimney);
  }
  return g;
}
