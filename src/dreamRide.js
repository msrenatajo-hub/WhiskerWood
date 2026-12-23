// ======================================================================
//  🎠 THE FIELD OF IMAGINATION — climb on the old rocking horse in
//  Biscuit's attic, close your eyes… and it's a REAL horse, galloping
//  through a pastel dream-meadow.
//
//  Taffy (that's the horse) gallops on her own. You:
//    A / D  — hop between the three flower-lanes
//    Space  — jump the hedges and logs
//    🍄 bouncy mushrooms throw you sky-high, through the rainbow hoops
//    ⭐ catch the stars · 🌼 dandelion puffs are worth 3
//  Bump a hedge and Taffy stumbles (oopsie!) and drops a few stars.
//  Reach the rainbow at the end and you wake up back in the attic —
//  with a coin for every star. E (or Esc) wakes you up early.
//
//  Like the Harvest Wind, it's its own little scene: main.js hands it the
//  whole frame while it's on.
// ======================================================================
import * as THREE from "three";
import { buildThistle } from "./outside.js";

const M = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true, ...e });
const B = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
const LANES = [-2.6, 0, 2.6];
const SPEED = 15;
const END = 900; // (about a minute of galloping)
const PASTEL = [0xffb8d8, 0xb8e0ff, 0xfff0a0, 0xc8f0b8, 0xe0c8ff, 0xffd0a8];

// ---- 🐴 Taffy, the dream horse ----
function buildHorse() {
  const g = new THREE.Group();
  const coat = M(0xfff6f0), mane = M(0xff8ac0), hoof = M(0xb88ae0), dark = B(0x221a28);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), coat);
  body.scale.set(1.6, 0.95, 0.85);
  body.position.y = 1.15;
  g.add(body);
  // neck + head (big, round, cute)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.8, 10), coat);
  neck.position.set(0.72, 1.6, 0);
  neck.rotation.z = -0.55;
  const head = new THREE.Group();
  head.position.set(1.05, 1.98, 0);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), coat);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), M(0xffe0e8));
  snout.scale.set(1.2, 0.85, 0.95);
  snout.position.set(0.3, -0.12, 0);
  head.add(skull, snout);
  for (const sz of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), dark);
    eye.position.set(0.17, 0.08, sz * 0.24);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), B(0xffffff));
    shine.position.set(0.23, 0.12, sz * 0.27);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), B(0xff9ab8, 0.7));
    cheek.position.set(0.24, -0.06, sz * 0.27);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 6), coat);
    ear.position.set(-0.05, 0.36, sz * 0.15);
    ear.rotation.x = sz * 0.25;
    head.add(eye, shine, cheek, ear);
  }
  const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 4), dark);
  nostril.position.set(0.55, -0.1, 0.08);
  head.add(nostril, nostril.clone().translateZ(-0.16));
  // a little flower behind the ear
  const flower = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 5), M(0xfff070));
  flower.position.set(-0.08, 0.28, 0.3);
  head.add(flower);
  g.add(neck, head);
  // the pink mane, in bobbles down the neck, and a fluffy tail
  for (let k = 0; k < 6; k++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.14 - k * 0.008, 8, 6), mane);
    b.position.set(0.95 - k * 0.15, 2.25 - k * 0.15, 0);
    g.add(b);
  }
  const tail = new THREE.Group();
  tail.position.set(-0.85, 1.35, 0);
  for (let k = 0; k < 5; k++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.16 - k * 0.015, 8, 6), mane);
    b.position.set(-k * 0.12, -k * 0.14, 0);
    tail.add(b);
  }
  g.add(tail);
  // saddle + blanket
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 1.0), M(0x8ad0ff));
  blanket.position.set(0, 1.66, 0);
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.6), M(0xd84a7a));
  saddle.position.set(0, 1.72, 0);
  g.add(blanket, saddle);
  // four legs, pivoting at the hip so they can gallop
  const legs = [];
  for (const [lx, lz] of [[0.55, 0.28], [0.55, -0.28], [-0.55, 0.28], [-0.55, -0.28]]) {
    const hip = new THREE.Group();
    hip.position.set(lx, 1.0, lz);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.85, 8), coat);
    leg.position.y = -0.42;
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 8), hoof);
    h.position.y = -0.88;
    hip.add(leg, h);
    g.add(hip);
    legs.push(hip);
  }
  g.userData = { legs, head, tail };
  return g;
}

// ---- 🌸 the dream-meadow ----
let W = null;
function build() {
  const scene = new THREE.Scene();
  // a soft pastel sky: a big gradient dome
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(400, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {},
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 top = vec3(.72,.78,1.); vec3 mid = vec3(1.,.82,.9); vec3 low = vec3(1.,.93,.8); vec3 c = h > 0. ? mix(mid, top, smoothstep(0.,.5,h)) : low; gl_FragColor = vec4(c,1.); }",
    })
  );
  scene.add(sky);
  scene.fog = new THREE.Fog(0xffdcec, 60, 190);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffc8e0, 1.4));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.3);
  sun.position.set(30, 60, 20);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 600);

  // the meadow: rolling minty hills
  const gGeo = new THREE.PlaneGeometry(END + 260, 160, 220, 40);
  gGeo.rotateX(-Math.PI / 2);
  const pos = gGeo.attributes.position;
  const cols = [];
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const off = Math.max(0, Math.abs(z) - 6);
    pos.setY(i, off > 0 ? Math.sin(x * 0.05 + z * 0.08) * 2.2 * Math.min(1, off / 12) + off * 0.12 : 0);
    c.setHSL(0.33 + Math.sin(x * 0.03) * 0.04, 0.55, 0.72 + Math.sin(x * 0.11 + z * 0.2) * 0.04);
    cols.push(c.r, c.g, c.b);
  }
  gGeo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  gGeo.computeVertexNormals();
  const ground = new THREE.Mesh(gGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }));
  ground.position.x = END / 2;
  scene.add(ground);
  // the three flower-lanes: soft pastel paths
  LANES.forEach((z, i) => {
    const lane = new THREE.Mesh(new THREE.PlaneGeometry(END + 120, 1.8), M([0xffe0ec, 0xfff4d0, 0xe0f0ff][i]));
    lane.rotation.x = -Math.PI / 2;
    lane.position.set(END / 2, 0.02, z);
    scene.add(lane);
  });

  // scenery: giant flowers, lollipop trees, clouds, a far rainbow
  const R = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  for (let k = 0; k < 140; k++) {
    const x = -40 + R() * (END + 120);
    const side = R() < 0.5 ? -1 : 1;
    const z = side * (7 + R() * 40);
    if (R() < 0.55) {
      const f = new THREE.Group();
      const h = 2 + R() * 5;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, h, 6), M(0x7ac870));
      stem.position.y = h / 2;
      const col = PASTEL[k % PASTEL.length];
      for (let p = 0; p < 6; p++) {
        const pet = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), M(col));
        pet.scale.set(1, 0.35, 0.6);
        const a = (p / 6) * Math.PI * 2;
        pet.position.set(Math.cos(a) * 0.65, h, Math.sin(a) * 0.65);
        pet.rotation.y = -a;
        f.add(pet);
      }
      const mid = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 6), M(0xfff070));
      mid.position.y = h + 0.1;
      f.add(stem, mid);
      f.position.set(x, 0, z);
      f.rotation.z = (R() - 0.5) * 0.3;
      scene.add(f);
    } else {
      const t = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 3, 6), M(0xffffff));
      trunk.position.y = 1.5;
      const top = new THREE.Mesh(new THREE.SphereGeometry(1.6 + R(), 12, 10), M(PASTEL[(k + 2) % PASTEL.length]));
      top.position.y = 3.8;
      const swirl = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.12, 6, 16), M(0xffffff));
      swirl.position.set(0, 3.8, 0);
      swirl.rotation.y = Math.PI / 2;
      t.add(trunk, top, swirl);
      t.position.set(x, 0, z);
      scene.add(t);
    }
  }
  const clouds = [];
  for (let k = 0; k < 40; k++) {
    const cl = new THREE.Group();
    for (let p = 0; p < 5; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(2 + R() * 2, 10, 8), M(0xffffff, { emissive: 0xffe8f0, emissiveIntensity: 0.4 }));
      puff.position.set(p * 2.4 - 5, R() * 1.5, R() * 2);
      cl.add(puff);
    }
    cl.position.set(-40 + R() * (END + 160), 22 + R() * 20, (R() - 0.5) * 160);
    scene.add(cl);
    clouds.push(cl);
  }
  // 🌈 the big rainbow at the end
  const rainbow = new THREE.Group();
  [0xff6a8a, 0xffa860, 0xfff070, 0x8ae08a, 0x7ac0ff, 0xb08aff].forEach((col, i) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(14 - i * 0.9, 0.45, 8, 48, Math.PI), M(col, { emissive: col, emissiveIntensity: 0.35 }));
    rainbow.add(arc);
  });
  rainbow.position.set(END + 6, 0, 0);
  rainbow.rotation.y = Math.PI / 2;
  scene.add(rainbow);

  // the course: stars, puffs, hedges, logs, mushrooms, rainbow hoops
  const things = [];
  const add = (kind, x, lane, y = 0) => {
    let g;
    if (kind === "star") {
      g = new THREE.Mesh(new THREE.OctahedronGeometry(0.38), M(0xffe040, { emissive: 0xffc020, emissiveIntensity: 0.7 }));
      g.scale.set(1, 1.2, 0.45);
    } else if (kind === "puff") {
      g = new THREE.Group();
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), B(0xffffff, 0.85));
      g.add(core);
      for (let k = 0; k < 10; k++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 5, 4), B(0xfff8c0));
        s.position.setFromSphericalCoords(0.6, Math.acos(2 * R() - 1), R() * Math.PI * 2);
        g.add(s);
      }
    } else if (kind === "hedge") {
      g = new THREE.Group();
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 1.9), M(0x8ad87a));
      h.position.y = 0.42;
      g.add(h);
      for (let k = 0; k < 5; k++) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), M(PASTEL[k]));
        fl.position.set(0.36, 0.3 + (k % 2) * 0.35, -0.75 + k * 0.38);
        g.add(fl);
      }
    } else if (kind === "log") {
      g = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.9, 10), M(0xd8a878));
      g.rotation.x = Math.PI / 2;
      g.position.y = 0.35;
      const w = new THREE.Group();
      w.add(g);
      g = w;
    } else if (kind === "mushroom") {
      g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.6, 8), M(0xfff4e0));
      stem.position.y = 0.3;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0xff6a9a));
      cap.scale.y = 0.6;
      cap.position.y = 0.55;
      g.add(stem, cap);
      for (let k = 0; k < 5; k++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 4), M(0xffffff));
        const a = (k / 5) * Math.PI * 2;
        d.position.set(Math.cos(a) * 0.55, 0.95, Math.sin(a) * 0.55);
        g.add(d);
      }
    } else if (kind === "hoop") {
      g = new THREE.Group();
      [0xff6a8a, 0xfff070, 0x7ac0ff].forEach((col, i) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3 - i * 0.18, 0.08, 6, 24), M(col, { emissive: col, emissiveIntensity: 0.5 }));
        ring.rotation.y = Math.PI / 2;
        g.add(ring);
      });
    }
    g.position.x = x;
    g.position.z = LANES[lane];
    g.position.y += y;
    scene.add(g);
    things.push({ kind, x, lane, y, g, got: false, hit: false });
  };
  let x = 40;
  let pattern = 0;
  while (x < END - 30) {
    const lane = Math.floor(R() * 3);
    const p = pattern++ % 6;
    if (p === 0) for (let k = 0; k < 5; k++) add("star", x + k * 2.2, lane, 0.9); // (a line of stars)
    else if (p === 1) {
      add("hedge", x, lane);
      add("hedge", x, (lane + 1) % 3);
      for (let k = 0; k < 3; k++) add("star", x - 1.5 + k * 1.5, lane, 2.2 + Math.sin((k / 2) * Math.PI) * 0.6); // (stars over the jump)
    } else if (p === 2) {
      add("mushroom", x, lane);
      add("hoop", x + 11, lane, 5.2);
      for (let k = 0; k < 4; k++) add("star", x + 4 + k * 2.4, lane, 3 + Math.sin(((k + 1) / 5) * Math.PI) * 3);
    } else if (p === 3) {
      add("log", x, 0);
      add("log", x, 1);
      add("log", x, 2);
      add("puff", x + 6, (lane + 2) % 3, 1);
    } else if (p === 4) {
      for (let k = 0; k < 3; k++) add("star", x + k * 3, k, 0.9); // (a zig-zag across the lanes)
      add("hedge", x + 12, 1);
    } else {
      add("puff", x, lane, 1);
      add("hedge", x + 8, lane);
      add("star", x + 8, (lane + 1) % 3, 0.9);
    }
    x += 18 + R() * 8;
  }

  // 🐴 + 🐭
  const horse = buildHorse();
  const thistle = buildThistle();
  thistle.scale.setScalar(0.7);
  thistle.position.set(-0.05, 1.7, 0);
  thistle.rotation.y = Math.PI / 2;
  horse.add(thistle);
  scene.add(horse);
  // butterflies that flutter along beside you
  const flies = [];
  for (let k = 0; k < 4; k++) {
    const b = new THREE.Group();
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.CircleGeometry(0.22, 8), new THREE.MeshBasicMaterial({ color: PASTEL[k], side: THREE.DoubleSide }));
      wing.position.z = s * 0.2;
      wing.rotation.x = Math.PI / 2;
      b.add(wing);
    }
    scene.add(b);
    flies.push(b);
  }
  // sparkles (when you catch something)
  const sparks = [];
  for (let k = 0; k < 30; k++) {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), B(0xfff6a0));
    s.visible = false;
    scene.add(s);
    sparks.push({ m: s, v: new THREE.Vector3(), life: 0 });
  }
  return { scene, camera, things, horse, flies, clouds, sparks };
}

// ======================================================================
//  🎮 riding
// ======================================================================
let run = null;
export const dreamRideActive = () => !!run;

const CSS = `
body.dream-running > *:not(#dream):not(canvas):not(#cs-fade):not(#cs-caption):not(.cs-bar):not(script):not(style){visibility:hidden!important}
#dream{position:fixed;inset:0;pointer-events:none;z-index:9000;font-family:'Trebuchet MS',Georgia,sans-serif;color:#fff;text-shadow:0 2px 6px #b04a8aaa}
#dream .top{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;gap:16px;align-items:center;font-size:22px;font-weight:800;white-space:nowrap}
#dream .prog{width:min(300px,36vw);height:12px;border-radius:7px;background:#ffffff66;overflow:hidden;border:2px solid #fff}
#dream .prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff8ac0,#ffd86a,#8ae08a,#7ac0ff,#b08aff)}
#dream .msg{position:absolute;top:22%;left:50%;transform:translateX(-50%);font-size:26px;font-weight:800;text-align:center;opacity:0;transition:opacity .35s;max-width:80vw}
#dream .keys{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);font:14px system-ui,sans-serif;background:#c05a9a99;padding:7px 14px;border-radius:12px}
#dream .veil{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,#ffd0ec88);}
`;

/** start the dream. o = { chime(), onEnd(stars, finished) } */
export function startDreamRide(o) {
  if (run) return;
  W ||= build();
  if (document.pointerLockElement) document.exitPointerLock();
  if (!document.getElementById("dream-css")) {
    const st = document.createElement("style");
    st.id = "dream-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  const ov = document.createElement("div");
  ov.id = "dream";
  ov.innerHTML = `<div class="veil"></div><div class="top">⭐ <span class="stars">0</span><div class="prog"><i></i></div>🌈</div>
    <div class="msg"></div>
    <div class="keys">🐴 <b>A / D</b> change lanes · <b>Space</b> jump · bounce on the 🍄 · <b>E</b> wake up</div>`;
  document.body.appendChild(ov);
  document.body.classList.add("dream-running");
  for (const T of W.things) {
    T.got = T.hit = false;
    T.g.visible = true;
  }
  const r = { x: 0, lane: 1, z: 0, y: 0, vy: 0, stars: 0, stumble: 0, msgT: 0, end: 0, said: {} };
  const $ = (q) => ov.querySelector(q);
  const say = (t, secs = 2) => {
    $(".msg").innerHTML = t;
    $(".msg").style.opacity = 1;
    r.msgT = secs;
  };
  const onKey = (e) => {
    if (e.type !== "keydown") return e.stopImmediatePropagation();
    e.stopImmediatePropagation();
    if (["Space", "ArrowLeft", "ArrowRight", "ArrowUp"].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    if (r.end) return;
    if (e.code === "KeyA" || e.code === "ArrowLeft") r.lane = Math.max(0, r.lane - 1);
    if (e.code === "KeyD" || e.code === "ArrowRight") r.lane = Math.min(2, r.lane + 1);
    if ((e.code === "Space" || e.code === "KeyW" || e.code === "ArrowUp") && r.y <= 0.01) r.vy = 9;
    if (e.code === "KeyE" || e.code === "Escape") end(false);
  };
  addEventListener("keydown", onKey, true);
  addEventListener("keyup", onKey, true);
  function end(finished) {
    removeEventListener("keydown", onKey, true);
    removeEventListener("keyup", onKey, true);
    ov.remove();
    document.body.classList.remove("dream-running");
    run = null;
    o.onEnd && o.onEnd(r.stars, finished);
  }
  run = { o, r, say, end, $ };
  say("✨ You close your eyes… and the rocking horse is REAL! 🐴 Gallop, Taffy, gallop!", 3);
}

function burst(at, col) {
  let n = 0;
  for (const s of W.sparks) {
    if (s.life > 0) continue;
    s.life = 0.7;
    s.m.visible = true;
    s.m.material.color.set(col);
    s.m.position.copy(at);
    s.v.set((Math.random() - 0.5) * 6, Math.random() * 5, (Math.random() - 0.5) * 6);
    if (++n >= 8) break;
  }
}

/** one frame — main.js calls this instead of the game while you dream */
export function dreamRideFrame(dt, renderer) {
  if (!run) return;
  const { r, say, $, o } = run;
  const { scene, camera, things, horse } = W;
  const t = performance.now() / 1000;
  if (!r.end) {
    // 🐴 galloping on — slower for a moment after a stumble
    r.stumble = Math.max(0, r.stumble - dt);
    r.x += SPEED * (r.stumble > 0 ? 0.45 : 1) * dt;
    r.z += (LANES[r.lane] - r.z) * Math.min(1, dt * 10);
    r.vy -= 22 * dt;
    r.y = Math.max(0, r.y + r.vy * dt);
    if (r.y === 0) r.vy = Math.max(0, r.vy);
    // what's around us?
    for (const T of things) {
      if (T.got || T.hit || Math.abs(T.x - r.x) > 1.1 || Math.abs(LANES[T.lane] - r.z) > 1.1) continue;
      const fy = r.y + 1.2; // (where the rider is)
      if (T.kind === "star" && Math.abs(T.y - fy) < 1.4) {
        T.got = true;
        T.g.visible = false;
        r.stars++;
        burst(T.g.position, 0xfff070);
        o.chime && o.chime();
      } else if (T.kind === "puff" && Math.abs(T.y - fy) < 1.5) {
        T.got = true;
        T.g.visible = false;
        r.stars += 3;
        burst(T.g.position, 0xffffff);
        say("🌼 Pfffff! A dandelion puff — +3 ⭐", 1.2);
      } else if (T.kind === "hoop" && Math.abs(T.y - fy) < 1.6) {
        T.got = true;
        r.stars += 5;
        burst(T.g.position, 0xff8ac0);
        say("🌈 Through the rainbow hoop! +5 ⭐", 1.4);
      } else if (T.kind === "mushroom" && r.y < 0.9 && r.vy <= 0.5) {
        T.got = true; // (one bounce each)
        r.vy = 15;
        T.g.scale.set(1.3, 0.6, 1.3);
        setTimeout(() => T.g.scale.set(1, 1, 1), 160);
        if (!r.said.mush) {
          r.said.mush = true;
          say("🍄 BOING! Sky-high — through the rainbow hoop!", 1.6);
        }
      } else if ((T.kind === "hedge" || T.kind === "log") && r.y < (T.kind === "log" ? 0.55 : 0.8)) {
        T.hit = true;
        r.stumble = 1;
        const lost = Math.min(r.stars, 3);
        r.stars -= lost;
        say(`🐴 Oopsie! Taffy trips over the ${T.kind === "log" ? "log" : "flower hedge"}${lost ? ` and drops ${lost} ⭐` : ""} — jump with <b>Space</b>!`, 1.6);
      }
    }
    if (r.x >= END) {
      r.end = 0.001;
      say(`🌈 Under the rainbow you go… ⭐ ${r.stars} stars!`, 3);
    }
  } else {
    r.end += dt;
    r.x += SPEED * 0.4 * dt;
    r.y = Math.max(0, r.y - dt * 4);
    if (r.end > 3.2) return run.end(true);
  }
  // 🐴 the horse, galloping
  horse.position.set(r.x, r.y, r.z);
  const gal = t * (r.stumble > 0 ? 9 : 14);
  const air = r.y > 0.05;
  horse.userData.legs.forEach((l, i) => (l.rotation.z = air ? (i < 2 ? -0.7 : 0.7) : Math.sin(gal + (i < 2 ? 0 : Math.PI) + (i % 2) * 0.5) * 0.7));
  horse.rotation.z = air ? THREE.MathUtils.clamp(r.vy * 0.03, -0.25, 0.3) : Math.sin(gal * 2) * 0.04;
  horse.rotation.x = r.stumble > 0 ? Math.sin(t * 30) * 0.08 : 0;
  horse.rotation.y = (LANES[r.lane] - r.z) * -0.12;
  horse.userData.tail.rotation.z = Math.sin(t * 10) * 0.25 + 0.3;
  horse.userData.head.rotation.z = Math.sin(gal * 2) * 0.08;
  // the stars twirl, the puffs bob
  for (const T of things) {
    if (!T.g.visible || Math.abs(T.x - r.x) > 120) continue;
    if (T.kind === "star") T.g.rotation.y = t * 3 + T.x;
    if (T.kind === "puff") T.g.position.y = T.y + Math.sin(t * 2 + T.x) * 0.2;
    if (T.kind === "hoop") T.g.rotation.x = Math.sin(t + T.x) * 0.1;
  }
  W.flies.forEach((b, i) => {
    b.position.set(r.x + 1.5 + Math.sin(t * 1.3 + i * 2) * 2.5, 1.8 + Math.sin(t * 2.1 + i) * 0.8 + r.y * 0.5, r.z + (i % 2 ? 1.8 : -1.8) + Math.cos(t * 1.7 + i) * 0.6);
    b.children.forEach((w, j) => (w.rotation.x = Math.PI / 2 + (j ? 1 : -1) * Math.sin(t * 22 + i) * 0.9));
  });
  W.clouds.forEach((c, i) => (c.position.x += dt * (0.6 + (i % 3) * 0.3)));
  for (const s of W.sparks) {
    if (s.life <= 0) continue;
    s.life -= dt;
    s.v.y -= 8 * dt;
    s.m.position.addScaledVector(s.v, dt);
    s.m.rotation.y += dt * 8;
    if (s.life <= 0) s.m.visible = false;
  }
  // HUD
  $(".stars").textContent = r.stars;
  $(".prog i").style.width = Math.min(100, (r.x / END) * 100) + "%";
  if (r.msgT > 0 && (r.msgT -= dt) <= 0) $(".msg").style.opacity = 0;
  // 🎥 a cosy chase-camera, behind and above
  camera.position.set(r.x - 7.5, 4 + r.y * 0.5, r.z * 0.6);
  camera.lookAt(r.x + 6, 1.4 + r.y * 0.6, r.z * 0.8);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}

/** (for tests) */
export const dreamState = () => (run ? { x: run.r.x, y: run.r.y, lane: run.r.lane, stars: run.r.stars } : null);
