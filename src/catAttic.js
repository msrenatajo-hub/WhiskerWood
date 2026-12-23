// ======================================================================
//  🐈 BISCUIT'S ATTIC — the forgotten attic above Golden Hollow's General
//  Store. Once you've followed Biscuit up the ladder it's YOURS to come back
//  to, and there's always something new waiting:
//    🐈 Biscuit + her three kittens — pet her once a day and she brings you
//       a little present (the kittens tumble and chase a ball of yarn)
//    🧳 the rummage trunks — dig through one a day for an Attic Curio;
//       find all 10 and the Curio Shelf is complete (a big reward!)
//    🎶 the music box — wind it up: a tune, a twirling dancer, the fairy
//       lights dance along
//    🗺️ the old map on the wall — a pencilled note points to a secret
//       you haven't found yet (a new one each day)
//    🎠 the rocking horse — hop on and rock
// ======================================================================
import * as THREE from "three";
import { companion } from "./fauna.js";
import { startDreamRide } from "./dreamRide.js";
import { fadeThrough } from "./cutscene.js";

const M = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true, ...e });
const glowMat = (c, o = 0.9) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false });

// the ten Attic Curios (icon, name, what it looks like on the shelf)
export const CURIOS = [
  ["🧸", "a patched teddy with one button eye", 0xb8865a],
  ["🪀", "a wooden yo-yo, still spinning", 0xd84a3a],
  ["🎩", "a tiny top hat for a very small magician", 0x2a2a34],
  ["🕰️", "a pocket watch that ticks backwards", 0xe0b048],
  ["🔮", "a marble with a whole galaxy inside", 0x8a6ae8],
  ["🪶", "a quill that writes in gold ink", 0xf0e0c0],
  ["🗝️", "a key to nobody-knows-what", 0xc8a040],
  ["🐚", "a seashell that hums the sea", 0xf8c8b0],
  ["📯", "a little brass horn", 0xd8a040],
  ["🌟", "a fallen star in a jam jar", 0xfff080],
];
// Biscuit's presents (one a day, when you pet her)
const GIFTS = [
  ["🐭 a (very surprised) toy mouse… and 🪙 15 coins she was sitting on", 15],
  ["🧶 a ball of golden yarn… with 🪙 20 coins tangled in it", 20],
  ["🪶 a bright feather and 🪙 12 coins", 12],
  ["🍪 half a biscuit (her namesake!) and 🪙 25 coins", 25],
  ["✨ a shiny button and 🪙 30 coins", 30],
  ["🌼 a squashed daisy… and 🪙 18 coins", 18],
];
const KITTENS = [
  ["Crumb", 0xe0904a, 0xb8642a, "Orange Tabby"],
  ["Pebble", 0x8a8a90, 0x5a5a62, "Grey Tabby"],
  ["Inky", 0x2a2a30, 0x2a2a30, "Black Cat"],
];

/**
 * Z: the attic zone (from questZones); api: { S, save, say, chime, day, me, hint() }
 * returns { interact(p), update(dt, t) }
 */
export function buildAttic(Z, api) {
  const G = Z.group;
  const live = [];
  const A = () => (api.S().attic ||= { curios: {}, petDay: -1, rummageDay: -1, mapDay: -1, mapNote: "" });

  // ---- ✨ fairy lights strung between the beams ----
  const bulbs = [];
  const BULB_COLS = [0xffd070, 0xff8aa0, 0x8ad8ff, 0xa8f088, 0xffb050];
  for (let s = 0; s < 4; s++) {
    const z0 = -5 + s * 3.2;
    for (let k = 0; k <= 14; k++) {
      const x = -6.6 + (k / 14) * 13.2;
      const sag = Math.sin((k / 14) * Math.PI) * 0.9;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), glowMat(BULB_COLS[(k + s) % 5]));
      b.position.set(x, 5 - sag, z0);
      G.add(b);
      bulbs.push(b);
    }
  }
  let dance = 0; // (seconds left of the music box's light show)
  live.push((dt, t) => {
    dance = Math.max(0, dance - dt);
    bulbs.forEach((b, i) => {
      const on = dance > 0 ? Math.sin(t * 8 + i * 0.7) > 0 : true;
      b.material.opacity = on ? 0.95 : 0.15;
      b.scale.setScalar(dance > 0 && on ? 1.5 : 1 + Math.sin(t * 2 + i) * 0.08);
    });
  });

  // ---- 🪟 the round window, sunbeam slanting through ----
  {
    const win = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.14, 8, 24), M(0x5a3e24));
    const pane = new THREE.Mesh(new THREE.CircleGeometry(1.05, 24), glowMat(0xffe8b0, 0.85));
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.08), M(0x5a3e24));
    const bar2 = bar1.clone();
    bar2.rotation.z = Math.PI / 2;
    win.add(pane, frame, bar1, bar2);
    win.position.set(0, 3.6, -7.95);
    G.add(win);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.6, 7, 16, 1, true), glowMat(0xffe8b0, 0.1));
    beam.material.side = THREE.DoubleSide;
    beam.position.set(0, 2, -5);
    beam.rotation.x = 0.75;
    G.add(beam);
  }

  // ---- 🐈 Biscuit's basket, and her three kittens ----
  const NEST = { x: -4.6, z: -2.6 };
  const basket = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1, 0.55, 16, 1, true), M(0xb8864a, { side: THREE.DoubleSide }));
  bowl.position.y = 0.28;
  const cushion = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 16), M(0xd86a7a));
  cushion.position.y = 0.15;
  basket.add(bowl, cushion);
  basket.position.set(NEST.x, 0, NEST.z);
  G.add(basket);
  Z.colliders.push({ x: NEST.x, z: NEST.z, r: 1.3 });
  const biscuit = companion("cat", 0xe0904a, 0xb8642a, "Orange Tabby");
  biscuit.scale.setScalar(1.25);
  biscuit.position.set(NEST.x, 0.25, NEST.z);
  biscuit.rotation.y = 0.9;
  G.add(biscuit);
  live.push((dt, t) => {
    const u = biscuit.userData;
    if (u.tail) u.tail.rotation.z = Math.sin(t * 1.4) * 0.35;
    if (u.head) u.head.rotation.y = purr > 0 ? Math.sin(t * 6) * 0.15 : Math.sin(t * 0.5) * 0.3;
    biscuit.position.y = 0.25 + (purr > 0 ? Math.abs(Math.sin(t * 10)) * 0.03 : 0);
    purr = Math.max(0, purr - dt);
  });
  let purr = 0;
  // 🧶 the yarn ball, and three kittens chasing it round the attic
  const yarn = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), M(0xe8c040));
  G.add(yarn);
  const kittens = KITTENS.map(([name, coat, belly, look], i) => {
    const k = companion("cat", coat, belly, look);
    k.scale.setScalar(0.6);
    G.add(k);
    return { g: k, name, lag: 0.8 + i * 0.55, hop: i * 1.3 };
  });
  const yarnAt = (t) => {
    const a = t * 0.45;
    return { x: -1.8 + Math.cos(a) * 2.6 + Math.sin(a * 2.3) * 0.8, z: 1.6 + Math.sin(a) * 1.6 };
  };
  live.push((dt, t) => {
    const Y = yarnAt(t);
    yarn.position.set(Y.x, 0.22, Y.z);
    yarn.rotation.x += dt * 4;
    for (const K of kittens) {
      const P = yarnAt(t - K.lag);
      const P2 = yarnAt(t - K.lag + 0.05);
      K.g.position.set(P.x, Math.max(0, Math.sin(t * 5 + K.hop)) * 0.25, P.z);
      K.g.rotation.y = Math.atan2(P2.x - P.x, P2.z - P.z);
      const u = K.g.userData;
      const sw = Math.sin(t * 16 + K.hop);
      u.legs.forEach((l, j) => (l.rotation.x = (j % 3 === 0 ? 1 : -1) * sw * 0.6));
      if (u.tail) u.tail.rotation.z = Math.sin(t * 8 + K.hop) * 0.4;
    }
  });

  // ---- 🗄️ the Curio Shelf: each curio you find sits on it ----
  const SHELF = { x: 4.8, z: -5.4 };
  const shelf = new THREE.Group();
  for (let r = 0; r < 2; r++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 0.7), M(0x6a4428));
    plank.position.set(0, 1.1 + r * 1.2, 0);
    shelf.add(plank);
  }
  for (const sx of [-1.8, 1.8]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.6, 0.7), M(0x5a3820));
    side.position.set(sx, 1.3, 0);
    shelf.add(side);
  }
  const curioMeshes = CURIOS.map(([, , col], i) => {
    const r = Math.floor(i / 5), c = i % 5;
    const geo = [new THREE.SphereGeometry(0.2, 8, 6), new THREE.TorusGeometry(0.15, 0.07, 6, 12), new THREE.CylinderGeometry(0.14, 0.18, 0.34, 8), new THREE.OctahedronGeometry(0.2), new THREE.ConeGeometry(0.16, 0.38, 6)][i % 5];
    const m = new THREE.Mesh(geo, i === 9 ? glowMat(col) : i === 4 ? M(col, { emissive: col, emissiveIntensity: 0.6 }) : M(col));
    m.position.set(-1.35 + c * 0.68, 1.38 + r * 1.2, 0);
    shelf.add(m);
    return m;
  });
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 0.05), M(0xc8a040));
  plaque.position.set(0, 0.6, 0.36);
  shelf.add(plaque);
  shelf.position.set(SHELF.x, 0, SHELF.z);
  shelf.rotation.y = Math.atan2(-SHELF.x, -SHELF.z);
  G.add(shelf);
  Z.colliders.push({ x: SHELF.x, z: SHELF.z, r: 1.4 });
  const showShelf = () => curioMeshes.forEach((m, i) => (m.visible = !!A().curios[i]));
  showShelf();
  live.push((dt, t) => curioMeshes.forEach((m, i) => m.visible && (m.rotation.y = t * 0.6 + i)));

  // ---- 🎶 the music box, with its little twirling dancer ----
  const MBOX = { x: 4.2, z: -0.6 };
  const mbox = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 1, 8), M(0x5a3e24));
  stand.position.y = 0.5;
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.4, 0.6), M(0x7a2a4a));
  box.position.y = 1.2;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.6), M(0xc8a040));
  lid.position.set(0, 1.43, 0);
  const dancer = new THREE.Group();
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 10), M(0xf8b8d0));
  skirt.position.y = 0.12;
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M(0xd8d0c8));
  top.position.y = 0.3;
  const ears = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), M(0xd8d0c8));
  ears.position.set(0.05, 0.37, 0);
  const ears2 = ears.clone();
  ears2.position.x = -0.05;
  dancer.add(skirt, top, ears, ears2);
  dancer.position.y = 1.46;
  mbox.add(stand, box, lid, dancer);
  mbox.position.set(MBOX.x, 0, MBOX.z);
  G.add(mbox);
  Z.colliders.push({ x: MBOX.x, z: MBOX.z, r: 0.8 });
  let spin = 0;
  live.push((dt) => {
    spin = Math.max(0, spin - dt);
    dancer.rotation.y += dt * (spin > 0 ? 6 : 0);
    dancer.position.y = 1.46 + (spin > 0 ? 0.12 : 0);
  });
  // (a little tinkly tune, made right here with Web Audio)
  let actx = null;
  function playTune() {
    try {
      actx ||= new (window.AudioContext || window.webkitAudioContext)();
      const notes = [76, 79, 84, 83, 79, 76, 77, 79, 81, 79, 76, 72, 74, 76, 74, 72];
      const t0 = actx.currentTime + 0.05;
      notes.forEach((n, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = "triangle";
        o.frequency.value = 440 * Math.pow(2, (n - 69) / 12);
        const at = t0 + i * 0.32;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.12, at + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, at + 0.6);
        o.connect(g).connect(actx.destination);
        o.start(at);
        o.stop(at + 0.65);
      });
    } catch {}
  }

  // ---- 🗺️ the old map on the wall ----
  const MAP = { x: -0.92, z: 0.38 }; // (a direction: the map hangs on the wall that way)
  {
    const map = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), M(0xe8d4a0, { side: THREE.DoubleSide }));
    map.position.set(MAP.x * 8.15, 2.4, MAP.z * 8.15);
    map.lookAt(0, 2.4, 0);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), M(0xd83a3a));
    pin.position.copy(map.position).multiplyScalar(0.99);
    pin.position.y = 2.6;
    const xMark = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), glowMat(0xd83a3a, 0.8));
    xMark.position.copy(map.position).multiplyScalar(0.985);
    xMark.position.y = 2.25;
    xMark.lookAt(0, 2.25, 0);
    G.add(map, pin, xMark);
  }

  // ---- 🎠 the rocking horse ----
  const HORSE = { x: 2.6, z: 4.4 };
  const horse = new THREE.Group();
  {
    const rocker = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 6, 20, Math.PI * 0.6), M(0x8a5a30));
    rocker.rotation.z = Math.PI + Math.PI * 0.2;
    rocker.position.y = 1.1;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 1.2), M(0xf0e8e0));
    body.position.y = 0.75;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.6, 0.4), M(0xf0e8e0));
    head.position.set(0, 1.15, 0.55);
    head.rotation.x = 0.3;
    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, 0.5), M(0xd84a5a));
    mane.position.set(0, 1.25, 0.4);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.4), M(0x3a6ad8));
    saddle.position.y = 1.02;
    const rock = new THREE.Group();
    rocker.rotation.y = Math.PI / 2;
    rock.add(rocker, body, head, mane, saddle);
    horse.add(rock);
    horse.userData.rock = rock;
  }
  horse.position.set(HORSE.x, 0, HORSE.z);
  horse.rotation.y = -0.8;
  G.add(horse);
  Z.colliders.push({ x: HORSE.x, z: HORSE.z, r: 0.8 });
  let rocking = 0;
  live.push((dt, t) => {
    rocking = Math.max(0, rocking - dt);
    horse.userData.rock.rotation.x = rocking > 0 ? Math.sin(t * 5) * 0.25 * Math.min(1, rocking) : Math.sin(t * 0.8) * 0.02;
  });

  // ---- 🧳 the rummage trunks glow when there's something new to find today ----
  const trunks = Z.atticTrunks || [];
  const trunkGlows = trunks.map((T) => {
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), glowMat(0xffe090, 0.18));
    gl.position.set(T.x, 0.6, T.z);
    G.add(gl);
    return gl;
  });
  live.push((dt, t) => {
    const ready = A().rummageDay !== api.day() && Object.keys(A().curios).length < CURIOS.length;
    trunkGlows.forEach((g, i) => {
      g.visible = ready;
      g.material.opacity = 0.12 + 0.08 * Math.sin(t * 2.5 + i);
    });
  });

  // ---- E ----
  const near = (P, r) => Math.hypot(api.me().x - P.x, api.me().z - P.z) < r;
  function interact() {
    const a = A();
    if (near(NEST, 2.3)) return { label: a.petDay === api.day() ? "pet Biscuit 🐈 (purr…)" : "pet Biscuit 🐈 — she's got something for you!", act: () => {
      purr = 3;
      if (a.petDay === api.day()) return api.say("🐈 Prrrrrrr… Biscuit kneads the cushion and blinks slowly at you. (Come back tomorrow — she'll have found something new!)");
      a.petDay = api.day();
      const [what, coins] = GIFTS[(api.day() + Object.keys(a.curios).length) % GIFTS.length];
      api.S().coins = (api.S().coins || 0) + coins;
      api.save();
      api.chime();
      api.say(`🐈 Prrrrr… Biscuit pads off behind a trunk and comes back with ${what}!`);
    } };
    if (near(MBOX, 2)) return { label: "wind up the music box 🎶", act: () => {
      spin = 5.2;
      dance = 5.2;
      playTune();
      kittens.forEach((K) => (K.hop += 0.5));
    } };
    if (near(HORSE, 1.9)) return { label: "climb on the rocking horse 🎠 — close your eyes…", act: () => {
      rocking = 2;
      // ✨ creak… creak… and off into the Field of Imagination (dreamRide.js)
      setTimeout(() => fadeThrough(() => startDreamRide({
        chime: api.chime,
        onEnd: (stars, finished) => {
          rocking = 3;
          const a = A();
          const best = a.dreamBest || 0;
          if (stars > best) a.dreamBest = stars;
          api.S().coins = (api.S().coins || 0) + stars;
          api.save();
          api.say(finished
            ? `🎠 …creak… creak… You open your eyes. Just the old rocking horse — but your pockets jingle: 🪙 +${stars}!${stars > best ? ` ⭐ NEW BEST: ${stars}!` : ` (best: ⭐ ${best})`}`
            : `🎠 You blink awake on the rocking horse.${stars ? ` 🪙 +${stars}` : ""} (Taffy will be waiting in the Field of Imagination!)`);
        },
      }), 0.8), 900);
    } };
    if (near({ x: MAP.x * 6.6, z: MAP.z * 6.6 }, 2.2)) return { label: "read the old map on the wall 🗺️", act: () => {
      if (a.mapDay !== api.day()) {
        a.mapDay = api.day();
        a.mapNote = api.hint() || "";
        api.save();
      }
      api.say(a.mapNote ? `🗺️ Someone's pencilled a note in the corner of the old map: <i>${a.mapNote}</i> <small>(a new note every day)</small>` : "🗺️ The old map is covered in little ticks… every secret on it has been found. By YOU!");
    } };
    if (near(SHELF, 2.4)) {
      const n = Object.keys(a.curios).length;
      return { label: `look at the Curio Shelf 🗄️ (${n}/${CURIOS.length})`, act: () => {
        const list = CURIOS.map(([ic, nm], i) => (a.curios[i] ? `${ic} ${nm}` : "❔ ???")).join("<br>");
        api.say(`🗄️ <b>The Curio Shelf</b> — ${n}/${CURIOS.length} found${n < CURIOS.length ? " (rummage in a trunk once a day!)" : " — COMPLETE! ✨"}<br><small>${list}</small>`);
      } };
    }
    const T = trunks.find((T) => near(T, 1.9));
    if (T) return { label: "rummage in the old trunk 🧳", act: () => {
      const left = CURIOS.map((_, i) => i).filter((i) => !a.curios[i]);
      if (!left.length) return api.say("🧳 Just old lace and mothballs now — you've found every curio. (Biscuit is VERY impressed.)");
      if (a.rummageDay === api.day()) return api.say("🧳 You've had your rummage for today — the trunks need time to… um… settle. Come back tomorrow! (Something new always turns up.)");
      a.rummageDay = api.day();
      const i = left[(api.day() * 7) % left.length];
      a.curios[i] = true;
      api.save();
      showShelf();
      api.chime();
      const n = Object.keys(a.curios).length;
      api.say(`🧳 You dig under the old blankets and find… ${CURIOS[i][0]} <b>${CURIOS[i][1]}</b>! It goes on the Curio Shelf. (${n}/${CURIOS.length})`);
      if (n === CURIOS.length) {
        api.S().coins = (api.S().coins || 0) + 300;
        api.save();
        setTimeout(() => api.say("✨ The Curio Shelf is COMPLETE! Every curio glows at once — and behind the last one you find a purse of 🪙 300 coins and a note: <i>“For whoever loves this attic as much as Biscuit does.”</i>"), 3600);
      }
    } };
    return null;
  }
  function update(dt, t) {
    for (const f of live) f(dt, t);
  }
  return { interact, update };
}
