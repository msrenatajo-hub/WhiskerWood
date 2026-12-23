// ============================================================
//  🔭 THE GREAT TELESCOPE of the Highcanopy (Everbough)
//  Press E by its tower on the Highcanopy deck and you LOOK THROUGH it:
//  the view zooms right out over the whole city of branches.
//
//    🖱 drag (or WASD / arrows) to aim · wheel to zoom · E / Esc to step back
//
//  🔎 LOST THINGS — the townsfolk (everFolk.js) are always losing things
//     somewhere in Everbough: Mabel's yarn, Nib's pet beetle, Tobias's
//     spectacles… They're far too small to find on foot. Hold the cross-
//     hairs on one and you SPOT it — a sparkling beacon marks the place.
//     Go and fetch it (E), then give it back to its owner for coins.
//     Every new day, new things go missing (three at a time).
//  🌠 SHOOTING STARS — at night, catch one in the crosshairs to make a
//     wish (a few coins each, five a night).
// ============================================================

import * as THREE from "three";
import { cityState, saveCity } from "./cityLife.js";

const LOST = [
  { id: "yarn", owner: "Mabel Crumbsworth", name: "ball of yarn", icon: "🧶", color: 0xe87aa8, reward: 35, thanks: "My yarn! Scarf number two hundred and seven is saved. Here, dearie — for your trouble." },
  { id: "book", owner: "Wren Dapplecoat", name: "library book", icon: "📘", color: 0x3a6ab8, reward: 40, thanks: "My book! I was on page 812. Librarian Parchment would have NEVER let me forget it." },
  { id: "beetle", owner: "Nib", name: "pet beetle, Sir Clicks", icon: "🪲", color: 0x2a2a3a, reward: 30, thanks: "SIR CLICKS! You came back! …He says thank you. He clicked twice. That means thank you." },
  { id: "kite", owner: "Pod", name: "paper kite", icon: "🪁", color: 0xe8c84a, reward: 30, thanks: "My kite! It flew away all by itself. I think it wanted an adventure." },
  { id: "specs", owner: "Old Tobias Burr", name: "reading spectacles", icon: "👓", color: 0xd8b060, reward: 45, thanks: "Ah, my spectacles! Now I can see who I'm thanking. Oh — it's you! Thank you, young Thistle." },
  { id: "pin", owner: "Hazel Quickpaw", name: "rolling pin", icon: "🪵", color: 0xc89a5a, reward: 35, thanks: "My rolling pin! The buns were going to be very flat today. You saved breakfast!" },
  { id: "float", owner: "Pell Rushwick", name: "lucky fishing float", icon: "🎣", color: 0xe84a3a, reward: 40, thanks: "My lucky float! No wonder the fish were laughing at me all week." },
  { id: "trowel", owner: "Clementine Fuzz", name: "garden trowel", icon: "🪴", color: 0x8a9aa8, reward: 35, thanks: "My trowel! I've been digging with a spoon. The radishes were NOT impressed." },
  { id: "chalk", owner: "Juniper Ashwhisk", name: "box of chalk", icon: "🖍️", color: 0xf4f0e8, reward: 35, thanks: "My chalk! Now I can finally teach the lesson on owls. Thank you, Thistle!" },
  { id: "thimble", owner: "Barnaby Thimble", name: "silver thimble", icon: "🪡", color: 0xd8dce8, reward: 40, thanks: "My thimble! You know, I'm named after it. Or it's named after me. We've never agreed." },
  { id: "chart", owner: "Marigold Pennyroyal", name: "star chart", icon: "🗺️", color: 0x2a3a7a, reward: 45, thanks: "My star chart! I've been navigating the sky from memory. Badly. Thank you!" },
  { id: "hammer", owner: "Cobble Ironclaw", name: "favourite hammer", icon: "🔨", color: 0x7a7a82, reward: 40, thanks: "My hammer! I've been banging nails in with a very confused turnip." },
  { id: "lantern", owner: "Tansy Moss", name: "warden's lantern", icon: "🏮", color: 0xffc860, reward: 40, thanks: "My lantern! The Root Entrance was SO dark. Nothing got past me, mind. I just couldn't see it." },
  { id: "lid", owner: "Sorrel Brambleton", name: "dye-pot lid", icon: "🫕", color: 0x9a3a6a, reward: 30, thanks: "My lid! The whole pot of Dusk Plum nearly boiled over onto my tail. Well — more onto my tail." },
];
const AT_ONCE = 3; // (how many things are lost at a time)
const STARS_A_NIGHT = 5;

export function initGreatTelescope({ group, bough, folk, camera, floor, dayTime, say, chime, forestPeek, forestY }) {
  const S = cityState();
  const T = (S.telescope ||= { day: -1, lost: [], spotted: {}, carrying: null, returned: 0, starNight: -1, stars: 0 });
  // where the telescope is (model units → world, see everboughWalk.js X/Y/Z)
  const X = (x) => (x - 3) * 3.4, Z = (z) => (z - 9) * 3.4, Y = (y) => y * 2.35;
  const BASE = { x: X(19), z: Z(-18) }; // (the tower it stands on)
  const EYE = new THREE.Vector3(X(20.6), Y(24.6) + 1.2, Z(-16.8));
  const deckY = bough.heights.canopy;

  // ---- spots where a thing can be lost: anywhere you can stand, all over the city ----
  const spots = [];
  {
    let seed = 99;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 4000 && spots.length < 80; i++) {
      const a = rnd() * Math.PI * 2, r = 20 + rnd() * 150;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const y = floor(x, z);
      if (y == null) continue;
      if (Math.hypot(x - BASE.x, z - BASE.z) < 20) continue;
      if (spots.some((s) => Math.hypot(s.x - x, s.z - z) < 12)) continue;
      spots.push({ x, z, y });
    }
  }

  // ---- the lost things themselves, in the world ----
  const meshes = {};
  function buildThing(L) {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: L.color, roughness: 0.7, flatShading: true });
    const body = new THREE.Mesh(L.id === "kite" ? new THREE.OctahedronGeometry(0.45, 0) : L.id === "book" || L.id === "chart" ? new THREE.BoxGeometry(0.6, 0.12, 0.45) : new THREE.IcosahedronGeometry(0.28, 1), m);
    body.position.y = 0.3;
    if (L.id === "kite") body.scale.set(1, 1.3, 0.15);
    g.add(body);
    // a soft twinkle so it CAN be spotted
    const tw = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), new THREE.MeshBasicMaterial({ color: 0xfff4b0 }));
    tw.position.y = 0.75;
    g.add(tw);
    // the beacon (shown once you've spotted it)
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 40, 10, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe68a, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })
    );
    beam.position.y = 20;
    beam.visible = false;
    g.add(beam);
    g.userData = { tw, beam, body };
    group.add(g);
    return g;
  }
  const lostDef = (id) => LOST.find((l) => l.id === id);
  function showLost() {
    for (const k of Object.keys(meshes)) {
      if (!T.lost.some((l) => l.id === k)) {
        group.remove(meshes[k]);
        delete meshes[k];
      }
    }
    for (const l of T.lost) {
      if (T.carrying === l.id) continue;
      const L = lostDef(l.id);
      const g = (meshes[l.id] ||= buildThing(L));
      const s = spots[l.spot % spots.length];
      g.position.set(s.x, s.y, s.z);
      g.userData.beam.visible = !!T.spotted[l.id];
    }
    if (T.carrying && meshes[T.carrying]) meshes[T.carrying].visible = false;
  }
  /** a new day: new things go missing (topped up to three) */
  function newDay() {
    const day = S.days || 0;
    if (T.day === day) return;
    T.day = day;
    let n = (day * 7 + 3) % LOST.length;
    while (T.lost.length < AT_ONCE) {
      const L = LOST[n++ % LOST.length];
      if (T.lost.some((l) => l.id === L.id) || T.carrying === L.id) continue;
      T.lost.push({ id: L.id, spot: (day * 13 + n * 5) % spots.length });
    }
    saveCity();
    showLost();
  }
  newDay();
  showLost();

  // ---------------------------------------------------------------- looking through it
  let on = false;
  let yaw = 0, pitch = -0.35, fov = 24;
  let overlay = null, hud = null;
  let lock = null; // { id, t } the thing in the crosshairs
  let forest = false; // 🌲 F: looking out over the real Great Forest instead of the city
  const FOREST_EYE = new THREE.Vector3();
  const stars = [];
  const held = {};
  const dir = new THREE.Vector3(), to = new THREE.Vector3();
  const night = () => {
    const t = dayTime();
    return t < 0.23 || t > 0.79;
  };

  function enter() {
    on = true;
    if (document.pointerLockElement) document.exitPointerLock();
    // start looking out over the city, toward its middle
    yaw = Math.atan2(-EYE.x, -EYE.z);
    pitch = -0.3;
    fov = 24;
    overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:60;cursor:grab;background:radial-gradient(circle at 50% 50%, transparent 0 36vmin, rgba(0,0,0,.92) 37vmin)";
    overlay.innerHTML = `<div style="position:absolute;left:50%;top:50%;width:6vmin;height:6vmin;transform:translate(-50%,-50%);border:2px solid rgba(255,240,180,.7);border-radius:50%"></div>
      <div style="position:absolute;left:50%;top:50%;width:30vmin;height:1px;transform:translate(-50%,-50%);background:rgba(255,240,180,.35)"></div>
      <div style="position:absolute;left:50%;top:50%;height:30vmin;width:1px;transform:translate(-50%,-50%);background:rgba(255,240,180,.35)"></div>
      <svg id="tele-ring" style="position:absolute;left:50%;top:50%;width:9vmin;height:9vmin;transform:translate(-50%,-50%) rotate(-90deg)" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="#ffe68a" stroke-width="3" stroke-dasharray="0 200"/></svg>`;
    hud = document.createElement("div");
    hud.style.cssText = "position:fixed;left:50%;bottom:4vh;transform:translateX(-50%);z-index:61;color:#ffeec0;font:600 15px system-ui;text-align:center;text-shadow:0 2px 4px #000;pointer-events:none;max-width:90vw";
    document.body.append(overlay, hud);
    let drag = null;
    overlay.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY };
      overlay.setPointerCapture(e.pointerId);
      overlay.style.cursor = "grabbing";
    });
    overlay.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const k = (fov / 60) * 0.006;
      yaw += (e.clientX - drag.x) * k;
      pitch = THREE.MathUtils.clamp(pitch + (e.clientY - drag.y) * k, -1.3, 1.35);
      drag = { x: e.clientX, y: e.clientY };
    });
    overlay.addEventListener("pointerup", () => {
      drag = null;
      overlay.style.cursor = "grab";
    });
    overlay.addEventListener("wheel", (e) => {
      fov = THREE.MathUtils.clamp(fov * (e.deltaY > 0 ? 1.15 : 0.87), 4, 60);
    });
    hint();
  }
  function exit() {
    on = false;
    if (forest && forestPeek) forestPeek(false);
    forest = false;
    overlay && overlay.remove();
    hud && hud.remove();
    overlay = hud = null;
    lock = null;
    camera.fov = savedFov;
    camera.updateProjectionMatrix();
    for (const s of stars) group.remove(s.m);
    stars.length = 0;
  }
  let savedFov = camera.fov;
  function hint(msg) {
    if (!hud) return;
    const left = T.lost.filter((l) => !T.spotted[l.id]).length;
    hud.innerHTML =
      (msg ? `<div style="font-size:18px;color:#fff3a0;margin-bottom:4px">${msg}</div>` : "") +
      `🔭 drag to aim · wheel to zoom · <b>F</b> ${forest ? "back to the city" : "look out at the Great Forest 🌲"} · E to step back<br>` +
      (left ? `🔎 ${left} lost thing${left > 1 ? "s" : ""} hiding somewhere in Everbough — look for a tiny twinkle` : `✨ You've spotted everything that's lost today — go and fetch them!`) +
      (night() ? ` · 🌠 shooting stars: ${Math.max(0, STARS_A_NIGHT - (T.starNight === T.day ? T.stars : 0))} wishes left tonight` : "");
  }

  window.addEventListener(
    "keydown",
    (e) => {
      if (!on) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (!e.repeat && (e.code === "KeyE" || e.code === "Escape")) return exit();
      if (!e.repeat && e.code === "KeyF" && forestPeek) {
        forest = !forest;
        forestPeek(forest);
        if (forest) {
          // (high above Everbough's great tree, out in the forest — looking toward home)
          FOREST_EYE.set(-140, forestY(-140, -560) + 140, -560);
          yaw = Math.atan2(0 - FOREST_EYE.x, 0 - FOREST_EYE.z);
          pitch = -0.12;
        } else {
          yaw = Math.atan2(-EYE.x, -EYE.z);
          pitch = -0.3;
        }
        hint(forest ? "🌲 The Great Forest — the Falls, the meadows, the Hollow, the School…" : "🏙️ Back to Everbough");
      }
      held[e.code] = true;
    },
    true
  );
  window.addEventListener("keyup", (e) => on && ((held[e.code] = false), e.stopImmediatePropagation()), true);

  function update(dt, t) {
    newDay();
    // twinkles (so they can be found), beacons sway
    for (const [id, g] of Object.entries(meshes)) {
      const u = g.userData;
      u.tw.scale.setScalar(0.8 + Math.max(0, Math.sin(t * 3 + id.length)) * 1.6);
      u.body.rotation.y = t * 0.6;
      u.beam.material.opacity = 0.25 + Math.sin(t * 2) * 0.1;
    }
    if (!on) return;
    // aim with the keys too
    const k = (fov / 60) * 1.4 * dt;
    if (held.KeyA || held.ArrowLeft) yaw += k;
    if (held.KeyD || held.ArrowRight) yaw -= k;
    if (held.KeyW || held.ArrowUp) pitch = Math.min(1.35, pitch + k);
    if (held.KeyS || held.ArrowDown) pitch = Math.max(-1.3, pitch - k);
    // the view through the eyepiece
    dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const eye = forest ? FOREST_EYE : EYE;
    camera.position.copy(eye);
    camera.lookAt(to.copy(eye).add(dir));
    camera.fov = fov;
    camera.updateProjectionMatrix();
    if (forest) return; // (nothing lost out there — just the view)

    // what's in the crosshairs?
    const aim = THREE.MathUtils.degToRad(fov) * 0.07;
    let target = null;
    for (const l of T.lost) {
      if (T.spotted[l.id] || !meshes[l.id]) continue;
      to.copy(meshes[l.id].position).sub(EYE).normalize();
      if (to.angleTo(dir) < aim + 0.004) target = { kind: "lost", id: l.id };
    }
    // 🌠 at night, shooting stars streak across the sky
    if (night()) {
      if (T.starNight !== T.day) {
        T.starNight = T.day;
        T.stars = 0;
      }
      if (T.stars < STARS_A_NIGHT && stars.length < 2 && Math.random() < dt * 0.35) {
        const a = yaw + (Math.random() - 0.5) * 1.2, e = 0.25 + Math.random() * 0.6;
        const p = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(600).add(EYE);
        const m = new THREE.Mesh(new THREE.SphereGeometry(2.6, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff8d0 }));
        m.position.copy(p);
        group.add(m);
        stars.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 2, -0.6, (Math.random() - 0.5) * 2).normalize().multiplyScalar(160), life: 2.6 });
      }
    }
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.m.position.addScaledVector(s.v, dt);
      s.life -= dt;
      to.copy(s.m.position).sub(EYE).normalize();
      if (to.angleTo(dir) < aim * 1.6 + 0.01) target = { kind: "star", s };
      if (s.life <= 0) {
        group.remove(s.m);
        stars.splice(i, 1);
      }
    }
    // hold it in the crosshairs to spot it
    if (target && (!lock || lock.key !== (target.id || target.s))) lock = { key: target.id || target.s, t: 0 };
    if (!target) lock = null;
    if (lock) lock.t += dt;
    const need = target && target.kind === "star" ? 0.35 : 1.1;
    const ring = overlay && overlay.querySelector("#tele-ring circle");
    if (ring) ring.setAttribute("stroke-dasharray", `${lock ? Math.min(1, lock.t / need) * 107 : 0} 200`);
    if (lock && lock.t >= need) {
      if (target.kind === "lost") {
        const L = lostDef(target.id);
        T.spotted[target.id] = true;
        meshes[target.id].userData.beam.visible = true;
        saveCity();
        chime && chime();
        hint(`✨ Spotted! ${L.icon} ${L.owner.split(" ")[0]}'s ${L.name} — a beacon marks the spot`);
      } else {
        T.stars++;
        S.coins += 12;
        saveCity();
        chime && chime();
        group.remove(target.s.m);
        stars.splice(stars.indexOf(target.s), 1);
        hint(`🌠 You caught a shooting star and made a wish! +🪙 12`);
      }
      lock = null;
    }
  }

  return {
    update,
    active: () => on,
    interactable(p) {
      if (on) return null;
      // 🔭 the telescope, from the Highcanopy deck by its tower
      if (p.y > deckY - 1.5 && Math.hypot(p.x - BASE.x, p.z - BASE.z) < 9)
        return {
          label: "look through the Great Telescope 🔭",
          act: () => {
            savedFov = camera.fov;
            enter();
          },
        };
      // pick up a spotted lost thing
      for (const l of T.lost) {
        const g = meshes[l.id];
        if (!g || !g.visible || T.carrying) continue;
        if (Math.hypot(p.x - g.position.x, p.z - g.position.z) < 2.2 && Math.abs(p.y - g.position.y) < 3) {
          const L = lostDef(l.id);
          return {
            label: `pick up ${L.owner.split(" ")[0]}'s ${L.name} ${L.icon}`,
            act: () => {
              T.carrying = l.id;
              T.spotted[l.id] = true;
              g.visible = false;
              saveCity();
              chime && chime();
              say(`${L.icon} You found ${L.owner}'s ${L.name}! Take it back to them — they'll be somewhere about their day.`, true);
            },
          };
        }
      }
      // give it back to its owner
      if (T.carrying) {
        const L = lostDef(T.carrying);
        const o = folk.find((f) => f.name === L.owner);
        if (o && o.m.visible && Math.hypot(p.x - o.x, p.z - o.z) < 2.6)
          return {
            label: `give ${L.owner.split(" ")[0]} back their ${L.name} ${L.icon}`,
            act: () => {
              T.lost = T.lost.filter((x) => x.id !== T.carrying);
              delete T.spotted[T.carrying];
              T.carrying = null;
              T.returned++;
              S.coins += L.reward;
              saveCity();
              showLost();
              o.talkT = 5;
              chime && chime();
              say(`🐭 ${L.owner}: “${L.thanks}” (+🪙 ${L.reward})`, true);
            },
          };
      }
      return null;
    },
    /** what you're carrying (for the HUD / tests) */
    state: () => ({ lost: T.lost.map((l) => l.id), spotted: Object.keys(T.spotted), carrying: T.carrying, returned: T.returned }),
  };
}
