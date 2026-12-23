// ------------------------------------------------------------
//  🗼  CLIMBING THE LIGHTHOUSE OF REEDS (Phase 9, Reedmere)
//
//  The tower's inside stair rotted away long ago, so you go up the OUTSIDE:
//  the old keepers' wooden footholds, spiralling round the tower. Jump from
//  one to the next. Lightkeeper Wick shouts you through it from below.
//
//    🪵 the first stretch   — steady jumps up to the first balcony (7.4)
//    💥 cracked footholds   — they CRUMBLE if you stand on them a while
//    🌬️ the high wind       — gusts off the lagoon blow you off: lean INTO the tower
//    ⤴️ the last gaps       — a little farther apart: a good big jump
//    🏮 the lamp gallery    — 16.3 up. Strike the flint.
//
//  The footholds are real platforms (city.platforms) with a short reach, so
//  you can only land on them from above — no stepping up for free.
// ------------------------------------------------------------
import * as THREE from "three";

const R_LEDGE = 3.55; // (ledge centres — just outside the tower's collider)
const BAL1 = 7.4, BAL2 = 16.3; // the two gallery balconies
const REACH = 0.7; // (land from above — with a little forgiveness)

/** the footholds: { a, y, r, kind: "step" | "crumble" | "perch" | "leap" } */
function plan() {
  const L = [];
  let a = 0.15; // (start round the back from Wick, facing the lagoon)
  // 🪵 stretch 1: ground → first balcony, ten steady hops
  for (let i = 0; i < 10; i++) {
    L.push({ a, y: 1.4 + i * 0.6, r: 1.05, kind: "step" });
    a += 0.55;
  }
  // stretch 2: first balcony → the lamp gallery
  a += 0.9; // (round a bit on the balcony first)
  const kinds = ["step", "crumble", "step", "crumble", "step", "perch", "step", "crumble", "step", "crumble", "leap", "step", "leap"];
  const rises = [0.6, 0.65, 0.6, 0.7, 0.6, 0.7, 0.65, 0.7, 0.75, 0.7, 0.85, 0.75, 0.85];
  const k = (BAL2 - 0.8 - BAL1) / rises.reduce((s, r) => s + r, 0); // (fit so the last hop is onto the gallery)
  let y = BAL1;
  kinds.forEach((kind, i) => {
    y += rises[i] * k;
    a += kind === "leap" ? 0.68 : 0.55;
    L.push({ a, y, r: kind === "perch" ? 1.4 : kind === "leap" ? 0.95 : 1.0, kind });
  });
  return L;
}

const WICK = (t) => `🐭 Lightkeeper Wick: “${t}”`;

export function initLighthouseClimb({ city, say, me }) {
  const G = new THREE.Group();
  city.group.add(G);
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: 0.9, flatShading: true });
  const cracked = new THREE.MeshStandardMaterial({ color: 0x8a7a68, roughness: 0.95, flatShading: true });
  const perchM = new THREE.MeshStandardMaterial({ color: 0x5f8a6a, roughness: 0.9, flatShading: true });
  const ledges = plan().map((l) => {
    const x = Math.sin(l.a) * R_LEDGE, z = Math.cos(l.a) * R_LEDGE;
    const g = new THREE.Group();
    const plank = new THREE.Mesh(new THREE.CylinderGeometry(l.r, l.r * 0.9, 0.22, 8), l.kind === "crumble" ? cracked : l.kind === "perch" ? perchM : wood);
    plank.position.y = -0.11;
    g.add(plank);
    // a peg back into the tower wall
    const peg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.8), wood);
    peg.position.set(-Math.sin(l.a) * 1.1, -0.3, -Math.cos(l.a) * 1.1);
    peg.rotation.y = l.a;
    g.add(peg);
    if (l.kind === "crumble") {
      // (cracks you can see — a dark split across the top)
      const crack = new THREE.Mesh(new THREE.BoxGeometry(l.r * 1.7, 0.04, 0.07), new THREE.MeshBasicMaterial({ color: 0x2a2018 }));
      crack.position.y = 0.01;
      crack.rotation.y = l.a + 0.6;
      g.add(crack);
    }
    g.position.set(x, l.y, z);
    G.add(g);
    const pl = { x, z, r: l.r, y: l.y, reach: REACH };
    city.platforms.push(pl);
    return { ...l, x, z, g, pl, t: 0, gone: 0 };
  });
  // the two balconies: wider wooden decks round the galleries
  for (const by of [BAL1, BAL2]) {
    const deck = new THREE.Mesh(new THREE.RingGeometry(2.6, 4.4, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x6a4a2c, roughness: 0.9, flatShading: true, side: THREE.DoubleSide }));
    deck.position.y = by + 0.02;
    G.add(deck);
    city.platforms.push({ x: 0, z: 0, r: 4.4, y: by, reach: REACH });
  }
  // 🌬️ wind streaks (they show where the gusts are)
  const streaks = [];
  for (let i = 0; i < 14; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    s.userData.a = Math.random() * Math.PI * 2;
    s.userData.y = 12 + Math.random() * 6;
    G.add(s);
    streaks.push(s);
  }

  const S = { on: false, said: {}, maxY: 0, gust: 0, crumbled: 0 };
  const once = (k, text) => {
    if (S.said[k]) return;
    S.said[k] = true;
    say(WICK(text), true);
  };

  /** start the climb (after Wick's talk) */
  function start() {
    S.on = true;
    S.said = {};
    S.maxY = 0;
  }

  function update(dt, t) {
    const p = me();
    const onLedge = (l) => Math.hypot(p.x - l.x, p.z - l.z) < l.r && Math.abs(p.y - l.pl.y) < 0.09;
    // 💥 crumbling footholds (always — they're old wood)
    for (const l of ledges) {
      if (l.kind !== "crumble") continue;
      if (l.gone > 0) {
        l.gone -= dt;
        l.g.position.y -= dt * 9;
        if (l.gone <= 0) {
          // (the keepers' magic: it grows back)
          l.pl.y = l.y;
          l.g.position.y = l.y;
          l.g.visible = true;
          l.t = 0;
        }
        continue;
      }
      if (onLedge(l)) l.t += dt;
      else l.t = Math.max(0, l.t - dt * 0.5);
      l.g.position.x = l.x + (l.t > 0.9 ? Math.sin(t * 60) * 0.05 : 0); // (shaking — MOVE!)
      if (l.t > 1.8) {
        l.pl.y = -999;
        l.gone = 4.5;
        S.crumbled++;
        if (S.on) once("crumbled", "Keep MOVING on the cracked ones — they won't hold you long!");
      }
    }
    if (!S.on) return;
    const r = Math.hypot(p.x, p.z);
    const near = r < 6;
    if (!near) return;
    S.maxY = Math.max(S.maxY, p.y);
    // 🐭 Wick talks you up
    if (p.y > 3.4) once("up", "That's it! Hop, hop… and don't look down!");
    if (Math.abs(p.y - BAL1) < 0.1 && r < 4.5) {
      if (S.maxY > BAL1 + 1.2 && !S.said.fell1) {
        S.said.fell1 = true;
        say(WICK("Oof! You're all right — the balcony caught you. Up you go again!"), true);
        S.maxY = BAL1;
      }
      once("bal1", "The first balcony! Catch your breath. Now — see the grey, cracked footholds? They CRUMBLE. Don't stand about on them!");
    }
    if (p.y > 11.5) once("wind", "Up here the wind comes off the lagoon. When it HOWLS, push in against the tower and HOLD ON!");
    if (p.y > 13.4) once("leap", "The last few are a little farther apart — a good big jump (and a second one in the air, if you need it)!");
    if (p.y < 1.2 && S.maxY > 3) {
      S.maxY = 0;
      say(WICK("Whoops-a-daisy! Everyone falls the first time. From the bottom, love!"), true);
    }
    if (Math.abs(p.y - BAL2) < 0.1 && r < 4.5) once("top", "YOU MADE IT! The flint's on the lamp's ledge — press E and strike it!");
    // 🌬️ the gusts: every 9 seconds up high — 2s of warning, then a gentle shove outward
    S.gust = (S.gust + dt) % 9;
    const warning = S.gust > 5.4 && S.gust < 7.4;
    const blowing = S.gust >= 7.4 && S.gust < 8.2;
    for (const s of streaks) {
      s.userData.a += dt * (blowing ? 3 : 0.8);
      s.position.set(Math.sin(s.userData.a) * 6, s.userData.y, Math.cos(s.userData.a) * 6);
      s.rotation.y = s.userData.a + Math.PI / 2;
      s.material.opacity = blowing ? 0.55 : warning ? 0.2 : 0;
    }
    if (p.y > 11 && p.y < BAL2 - 0.2) {
      if (warning && !S.warned) {
        S.warned = true;
        say("🌬️ The wind's rising… press in against the tower!");
      }
      if (blowing) {
        S.warned = false;
        // (pushed outward — walking INTO the tower keeps you on)
        const k = (1.1 * dt) / Math.max(0.5, r);
        p.x += p.x * k;
        p.z += p.z * k;
      }
    }
  }
  return {
    start,
    update,
    climbing: () => S.on,
    /** up on the lamp gallery? */
    atTop: () => {
      const p = me();
      return p.y > BAL2 - 0.4 && Math.hypot(p.x, p.z) < 5;
    },
    finish: () => (S.on = false),
  };
}
