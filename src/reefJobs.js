// ------------------------------------------------------------
//  🪸  CORAL SPIRE CONTRACTS — the HARD versions. Nothing waits in plain
//  sight and nothing is "walk up, press E". (coralSpire.js hands every
//  job over to this file once you take it.)
//
//   🟢 Neri • Reef Watch
//     👜 the healer's satchel — follow a trail of spilled things deep into
//        the kelp forest (each only shows up close), then hack it free
//        before the kelp grows back round it
//     🔔 the missing bell — a clam swallowed it. Listen (louder = warmer)
//        to find the right one among the look-alikes, then catch it
//        mid-yawn (or bribe it with a pearl). Wrong clams snap!
//   🔴 Vex • Black Current
//     👑 the drowned crown — REAL stealing: the tomb's a decoy; the crown
//        is behind one loose stone in the crypt's back wall. Drowned
//        guards patrol with sight-cones (hide behind pillars). Seen → thrown
//        out, crown goes back. Grab it and the crypt WAKES — escape the trench.
//     🗿 the sealed idol — find your contact's crevice in the Maw by its
//        lantern colour and knock. Then smuggle it home: it's heavy (you
//        swim slower) and Reef Watch sentries patrol the open roads. Seen →
//        confiscated. Take the back ways through the towers.
// ------------------------------------------------------------
import * as T from "three";

const tau = Math.PI * 2;
const dist = (p, x, z) => Math.hypot(p.x - x, p.z - z);
const rnd = (seed, k) => {
  const s = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const COMPASS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
const toward = (p, q) => COMPASS[(Math.round(Math.atan2(q.x - p.x, p.z - q.z) * 4 / Math.PI) + 8) % 8]; // (north = -z, like the HUD)
const mat = (c, e = 0, op = 1) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, transparent: op < 1, opacity: op, roughness: 0.7 });
const basic = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide });

// little sounds (a bell, a scrape, a knock)
let actx = null;
function tone(freq, dur = 0.3, vol = 0.15, type = "sine") {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start();
    o.stop(actx.currentTime + dur);
  } catch {}
}

// the job kinds, in guild order (guilds[i].jobs[turn % 2])
export const JOB_KINDS = [["satchel", "bell"], ["crown", "idol"]];
const KELP = { x: -45, z: 18 }, NURSERY = { x: 43, z: -24 }, CRYPT = { x: -31, z: -64 }, MAW = { x: 31, z: -64 };
const VEX_DOOR = { x: 7, z: 24 };
const LANTERNS = [["violet", 0xb283ff], ["amber", 0xffb040], ["sea-green", 0x48ffe0], ["rose", 0xff778e], ["ice-blue", 0x9fd8ff], ["gold", 0xffe066]];

/**
 * → { interact(Z, s), update(Z, dt, s) → { target:[x,z]|null, hint } | null, ensure(s) }
 * s.job = { i, kind, found, seed, … } (saved). makeDrowned(parent) builds a guard model.
 */
export function reefJobs({ position, say, commit, move, makeDrowned }) {
  let built = null; // per-zone props, rebuilt if the zone is rebuilt
  let cool = 0, scrape = 0, ringT = 0, cutIdle = 0, seen = 0;

  // ------------------------------------------------ props, made once per zone
  function build(Z) {
    if (built && built.Z === Z) return built;
    const G = new T.Group();
    Z.group.add(G);
    const H = (x, z) => Z.height(x, z);
    const B = { Z, G, H, guards: [], cover: [] };
    // 🌿 the kelp forest round the Kelp Gardens: thick enough to hide in
    {
      const geo = new T.BoxGeometry(0.28, 1, 0.12);
      geo.translate(0, 0.5, 0);
      const n = 150, kelp = new T.InstancedMesh(geo, mat(0x2f7a52, 0.08), n);
      const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
      for (let k = 0; k < n; k++) {
        const x = -54 + rnd(7, k) * 26, z = -2 + rnd(9, k) * 44;
        e.set((rnd(3, k) - 0.5) * 0.25, rnd(5, k) * tau, (rnd(4, k) - 0.5) * 0.25);
        q.setFromEuler(e);
        m.compose(new T.Vector3(x, H(x, z) - 0.1, z), q, new T.Vector3(1 + rnd(2, k), 6 + rnd(1, k) * 8, 1));
        kelp.setMatrixAt(k, m);
      }
      G.add(kelp);
      B.kelp = kelp;
    }
    // 🏛️ crypt pillars — the cover you sneak between
    for (const [x, z] of [[-39, -56], [-23, -56], [-42, -62], [-20, -62], [-37, -67], [-25, -67], [-31, -57]]) {
      const p = new T.Mesh(new T.CylinderGeometry(0.9, 1.1, 9, 8), mat(0x1c1a38));
      p.position.set(x, H(x, z) + 4.5, z);
      G.add(p);
      B.cover.push({ x, z, r: 1.05 });
      Z.colliders.push({ x, z, r: 1.1 });
    }
    // the crypt's back wall + its five stones (one is loose)
    B.stones = [-40, -35.5, -31, -26.5, -22].map((x) => {
      const z = -70.4;
      const s = new T.Mesh(new T.BoxGeometry(2.6, 2.2, 0.8), mat(0x2a2848));
      s.position.set(x, H(x, z) + 1.3, z);
      G.add(s);
      return { x, z, s };
    });
    {
      const crown = new T.Group();
      const band = new T.Mesh(new T.CylinderGeometry(0.45, 0.4, 0.35, 12, 1, true), mat(0xe7ad5a, 0.6));
      band.material.side = T.DoubleSide;
      crown.add(band);
      for (let k = 0; k < 6; k++) {
        const tip = new T.Mesh(new T.ConeGeometry(0.09, 0.32, 5), mat(0xe7ad5a, 0.6));
        tip.position.set(Math.sin(k * tau / 6) * 0.42, 0.3, Math.cos(k * tau / 6) * 0.42);
        crown.add(tip);
      }
      const gem = new T.Mesh(new T.OctahedronGeometry(0.12), mat(0x48ffe0, 1));
      gem.position.set(0, 0.1, 0.43);
      crown.add(gem);
      crown.visible = false;
      G.add(crown);
      B.crown = crown;
    }
    // 🕳️ the Maw's crevices, each with a dim little lantern
    B.crevices = LANTERNS.map(([name, col], k) => {
      const a = (k / LANTERNS.length) * tau + 0.3;
      const x = MAW.x + Math.cos(a) * 11, z = MAW.z + Math.sin(a) * 5.5;
      const g = new T.Group();
      const hole = new T.Mesh(new T.CircleGeometry(0.9, 12), new T.MeshBasicMaterial({ color: 0x05040c }));
      hole.rotation.x = -Math.PI / 2;
      hole.position.y = 0.05;
      const lamp = new T.Mesh(new T.SphereGeometry(0.16, 8, 6), new T.MeshBasicMaterial({ color: col }));
      lamp.position.y = 0.9;
      g.add(hole, lamp);
      g.position.set(x, H(x, z), z);
      G.add(g);
      return { x, z, name, lamp, g };
    });
    {
      const idol = new T.Mesh(new T.CylinderGeometry(0.25, 0.32, 0.8, 6), mat(0x7a3a5a, 0.4));
      idol.visible = false;
      G.add(idol);
      B.idol = idol;
    }
    // 🔔 the nursery clams (look-alikes)
    B.clams = Array.from({ length: 8 }, (_, k) => {
      const a = k * 2.39996, r = 4 + (k % 4) * 2.2;
      const q = clear(Z, { x: NURSERY.x + Math.cos(a) * r, z: NURSERY.z + Math.sin(a) * r }), x = q.x, z = q.z;
      const g = new T.Group();
      const low = new T.Mesh(new T.SphereGeometry(0.85, 12, 6, 0, tau, Math.PI / 2, Math.PI / 2), mat(0xd8c8e8));
      const top = new T.Mesh(new T.SphereGeometry(0.85, 12, 6, 0, tau, 0, Math.PI / 2), mat(0xc8b0d8));
      const hinge = new T.Group();
      hinge.position.set(0, 0, -0.8);
      top.position.set(0, 0, 0.8);
      hinge.add(top);
      g.add(low, hinge);
      g.scale.set(1, 0.6, 1);
      g.position.set(x, H(x, z) + 0.45, z);
      g.rotation.y = rnd(11, k) * tau;
      G.add(g);
      return { x, z, hinge, phase: rnd(13, k) * 7 };
    });
    // the satchel's trail + the satchel (placed per contract)
    B.trail = ["🩹 a bandage", "🧪 a corked vial", "🌿 a herb pouch", "🪡 a needle case"].map((label, k) => {
      const m = new T.Mesh(k === 1 ? new T.CylinderGeometry(0.12, 0.12, 0.4, 8) : new T.BoxGeometry(0.4, 0.18, 0.3), mat([0xf0f0e8, 0x9fd8ff, 0x6aa84a, 0xc8a060][k], 0.5));
      const halo = new T.Mesh(new T.SphereGeometry(0.45, 10, 8), basic(0xffffcc, 0.18));
      m.add(halo);
      m.visible = false;
      G.add(m);
      return { label, m };
    });
    {
      const bag = new T.Mesh(new T.BoxGeometry(0.9, 0.6, 0.5), mat(0x8a5a3a, 0.15));
      const strap = new T.Mesh(new T.TorusGeometry(0.4, 0.05, 6, 12, Math.PI), mat(0x5a3a22));
      strap.position.y = 0.3;
      bag.add(strap);
      const wrap = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 1.6, 10, 1, true), basic(0x2f7a52, 0.55));
      bag.add(wrap);
      bag.visible = false;
      G.add(bag);
      B.bag = bag;
      B.bagWrap = wrap;
    }
    // ⚔️ guards: drowned in the trench (always on watch), Reef Watch sentries in town (only care about smugglers)
    const guard = (path, opt) => {
      const g = new T.Group();
      if (opt.watch) {
        const body = new T.Mesh(new T.CylinderGeometry(0.45, 0.6, 1.6, 10), mat(0x2f8f80, 0.2));
        body.position.y = 0.8;
        const head = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), mat(0xd8c8a8));
        head.position.y = 1.9;
        const helm = new T.Mesh(new T.ConeGeometry(0.48, 0.6, 10), mat(0x48ffe0, 0.5));
        helm.position.y = 2.35;
        const spear = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.8), mat(0xe7ad5a));
        spear.position.set(0.6, 1.4, 0);
        g.add(body, head, helm, spear);
      } else makeDrowned(g);
      const cone = new T.Mesh(new T.CircleGeometry(opt.range, 20, -Math.PI / 2 - opt.half, opt.half * 2), basic(opt.watch ? 0x48ffe0 : 0xff2a4a, 0.16));
      cone.rotation.x = -Math.PI / 2;
      const coneG = new T.Group();
      coneG.add(cone);
      G.add(g, coneG);
      const gd = { g, coneG, cone, path, leg: 0, t: 0, x: path[0][0], z: path[0][1], face: 0, alert: 0, stun: 0, ...opt };
      B.guards.push(gd);
      return gd;
    };
    const circle = (c, rx, rz, n = 10) => Array.from({ length: n }, (_, k) => [c.x + Math.cos(k * tau / n) * rx, c.z + Math.sin(k * tau / n) * rz]);
    const D = { range: 9, half: 0.6, speed: 2.4, zone: "crypt" };
    guard(circle(CRYPT, 8, 5.5), D);
    guard([[-45, -52], [-17, -52]], { ...D, speed: 2.8 });
    guard([[-43, -69], [-19, -69]], { ...D, speed: 1.9 }); // (walks the back wall — time your stone-testing)
    guard(circle(MAW, 7, 4, 8).reverse(), { ...D, zone: "maw" });
    guard([[17, -52], [45, -52]], { ...D, zone: "maw", speed: 3 });
    const W = { range: 11, half: 0.55, speed: 2.6, watch: true, zone: "town" };
    guard([[0, -42], [0, 2]], W); // the south road
    guard(circle({ x: 0, z: 0 }, 20, 20, 14), { ...W, speed: 3.2 }); // the ring road
    guard([[2, 0], [44, 0]], W); // the east road
    guard([[22, -40], [22, -6]], { ...W, speed: 2.2 });
    built = B;
    return B;
  }

  // can guard gd see point p? (sight-cone + nothing solid in between)
  function sees(B, gd, p, extra = 0) {
    const dx = p.x - gd.x, dz = p.z - gd.z, d = Math.hypot(dx, dz);
    if (d > gd.range + extra || Math.abs(p.y - B.H(p.x, p.z)) > 6) return false; // (swim high enough and they don't look up)
    let da = Math.atan2(dx, dz) - gd.face;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    if (d > 1.2 && Math.abs(da) > gd.half) return false;
    const blocks = [...B.cover, ...B.Z.colliders.filter((c) => c.r > 1.5 && c.r < 6)];
    for (const c of blocks) {
      const ux = c.x - gd.x, uz = c.z - gd.z, t = (ux * dx + uz * dz) / (d * d);
      if (t <= 0 || t >= 1) continue;
      if (Math.hypot(gd.x + dx * t - c.x, gd.z + dz * t - c.z) < c.r) return false;
    }
    return true;
  }

  function ensure(s) {
    const J = s.job;
    if (!J || J.kind) return;
    J.kind = JOB_KINDS[J.i][(s.turn[J.i] || 0) % 2];
    J.seed = Math.floor(Math.random() * 1e6);
    J.step = 0;
    if (J.kind === "crown") J.loose = Math.floor(rnd(J.seed, 1) * 5);
    if (J.kind === "idol") J.contact = Math.floor(rnd(J.seed, 2) * LANTERNS.length);
    if (J.kind === "bell") J.clam = Math.floor(rnd(J.seed, 3) * 8);
    commit();
  }
  const briefing = (s) => {
    const J = s.job;
    return {
      satchel: "Kelp Gardens. The healer dropped things as the current dragged her satchel away — find the trail in the kelp and follow it.",
      bell: "Pearl Nursery. A clam SWALLOWED the bell. Listen for it — louder means closer — and don't poke the wrong clams.",
      crown: "Blackwater Crypt. The tomb's a decoy — the real crown is walled up behind a loose stone at the back. The drowned keep watch: stay out of their sight.",
      get idol() {return `The Maw. My contact hides in the crevice with the ${LANTERNS[J.contact][0].toUpperCase()} lantern — knock and they'll pass you the idol. Then get it to my door unseen. Reef Watch searches anyone on the open roads.`},
    }[J.kind];
  };

  // spawn per-contract things (trail positions…)
  // (never inside a tower: nudge a spot out of any big collider)
  function clear(Z, q) {
    for (const c of Z.colliders) {
      if (c.r < 1.5) continue;
      const d = Math.hypot(q.x - c.x, q.z - c.z), need = c.r + 1.6;
      if (d < need) {
        const a = d > 0.01 ? Math.atan2(q.z - c.z, q.x - c.x) : 0;
        q.x = c.x + Math.cos(a) * need;
        q.z = c.z + Math.sin(a) * need;
      }
    }
    return q;
  }
  let trailCache = null;
  function trailSpots(J, Z) {
    if (trailCache && trailCache.seed === J.seed) return trailCache.pts;
    const pts = [];
    let p = { x: KELP.x + (rnd(J.seed, 5) - 0.5) * 6, z: KELP.z + (rnd(J.seed, 6) - 0.5) * 6 };
    for (let k = 0; k < 5; k++) {
      pts.push(clear(Z, p));
      const a = rnd(J.seed, 10 + k) * tau, r = 7 + rnd(J.seed, 20 + k) * 4;
      p = { x: T.MathUtils.clamp(p.x + Math.cos(a) * r, -53, -29), z: T.MathUtils.clamp(p.z + Math.sin(a) * r, 0, 40) };
    }
    trailCache = { seed: J.seed, pts };
    return pts; // 4 clues + the satchel
  }

  function caught(B, s, gd) {
    const J = s.job;
    if (s.wards > 0) {
      s.wards--;
      gd.stun = 5;
      commit();
      return say("✨ Your ward flares — the guard reels back, blinded. Get out of sight!");
    }
    seen = 2.5;
    if (gd.watch) {
      J.has = false;
      B.Z.heavy = false;
      move(31, -44, Math.PI);
      say("🚨 Reef Watch! “What's in the bag?” The idol is confiscated and sent back to the Maw. Knock for your contact again — and stay off the open roads.");
    } else {
      if (J?.kind === "crown" && J.has) {
        J.has = false;
        J.awake = false;
        say("💀 The drowned seize you — and drag the crown back to its niche! You're hurled out of the crypt.");
      } else say("💀 A drowned guard spotted you and hurled you out of the trench! Stay out of the red sight-cones — hide behind the pillars.");
      move(0, -40, 0);
    }
    commit();
  }

  // ------------------------------------------------ E
  function interact(Z, s) {
    const J = s.job;
    if (!J || J.found || cool > 0) return null;
    ensure(s);
    const B = build(Z), p = position();
    if (J.kind === "satchel") {
      const pts = trailSpots(J, Z);
      if (J.step < 4) {
        const q = pts[J.step];
        if (dist(p, q.x, q.z) > 1.8) return null;
        const clue = B.trail[J.step];
        return { label: `pick up ${clue.label}`, act: () => {
          J.step++;
          commit();
          const nx = pts[J.step];
          say(J.step < 4 ? `${clue.label} — it must have spilled out here. The current was dragging the satchel ${toward(q, nx)}…` : `${clue.label} — the last one. The satchel can't be far, ${toward(q, nx)} into the thickest kelp!`);
        } };
      }
      const q = pts[4];
      if (dist(p, q.x, q.z) > 2) return null;
      return { label: `hack at the kelp round the satchel ✂️ (${J.cut || 0}/8)`, act: () => {
        J.cut = (J.cut || 0) + 1;
        cutIdle = 0;
        tone(220 + J.cut * 30, 0.12, 0.1, "triangle");
        if (J.cut >= 8) {
          J.found = true;
          commit();
          say("👜 The last strand snaps — the healer's satchel is free! Back to Neri for payment.");
        } else if (J.cut === 1) say("✂️ The kelp is thick — keep cutting fast, or it grows back round the satchel!");
      } };
    }
    if (J.kind === "bell") {
      const k = B.clams.findIndex((c) => dist(p, c.x, c.z) < 1.9);
      if (k < 0) return null;
      const c = B.clams[k];
      if (k !== J.clam) return { label: "pry open this clam 🐚", act: () => {
        cool = 2;
        tone(120, 0.3, 0.2, "square");
        const a = Math.atan2(p.x - c.x, p.z - c.z);
        move(c.x + Math.sin(a) * 4, c.z + Math.cos(a) * 4, a + Math.PI);
        say("🐚 SNAP! Just an angry clam — no bell in this one. It nips you away. Listen harder…");
      } };
      if (c.open > 0.6) return { label: "snatch the bell from the yawning clam! 🔔", act: () => {
        J.found = true;
        commit();
        tone(880, 0.8, 0.2);
        say("🔔 Got it — mid-yawn! The missing bell is yours. Back to Neri for payment.");
      } };
      if ((s.pearls || 0) > 0) return { label: "offer the clam a pearl to let go of the bell (1 pearl)", act: () => {
        s.pearls--;
        J.found = true;
        commit();
        tone(880, 0.8, 0.2);
        say("🔔 The clam swaps the bell for your pearl. Back to Neri for payment.");
      } };
      return { label: "this one rings… wait for it to yawn open 🐚", act: () => say("🐚 It's clamped tight. Watch — every so often it YAWNS. Grab the bell while it's open (or bring a pearl to trade).") };
    }
    if (J.kind === "crown") {
      if (dist(p, CRYPT.x, CRYPT.z) < 3 && !J.decoy) return { label: "open the sarcophagus ⚰️", act: () => {
        J.decoy = true;
        commit();
        tone(90, 0.6, 0.2, "sawtooth");
        say("⚰️ Empty — just old bones and a scratched note: “The crown sleeps behind the stone that SOUNDS hollow.” The back wall…");
      } };
      if (!J.opened) {
        const k = B.stones.findIndex((st) => dist(p, st.x, st.z) < 2.2);
        if (k < 0) return null;
        return { label: "tap the wall stone 🪨", act: () => {
          if (k === J.loose) {
            J.opened = true;
            commit();
            tone(300, 0.4, 0.15, "triangle");
            say("🪨 Hollow! The stone slides out — behind it, in a little niche: the DROWNED CROWN, glowing.");
          } else {
            tone(70, 0.4, 0.25, "square");
            scrape = 4; // (the sound carries — every guard turns to look)
            say("🪨 Solid — and the scrape ECHOES through the crypt! The guards turn to look…");
          }
        } };
      }
      const st = B.stones[J.loose];
      if (!J.has && dist(p, st.x, st.z) < 2.2) return { label: "take the drowned crown 👑", act: () => {
        J.has = true;
        J.awake = true;
        commit();
        tone(140, 1.2, 0.25, "sawtooth");
        say("👑 You lift the crown — and every lantern in the crypt flares RED. The drowned are awake and angry. Get out of the trench!");
      } };
      return null;
    }
    if (J.kind === "idol" && !J.has) {
      const k = B.crevices.findIndex((c) => dist(p, c.x, c.z) < 2);
      if (k < 0) return null;
      return { label: "knock three times ✊", act: () => {
        [0, 180, 360].forEach((d) => setTimeout(() => tone(160, 0.12, 0.25, "square"), d));
        if (k !== J.contact) {
          cool = 2;
          scrape = 3;
          const c = B.crevices[k];
          const a = Math.atan2(p.x - c.x, p.z - c.z);
          move(c.x + Math.sin(a) * 4, c.z + Math.cos(a) * 4, a + Math.PI);
          return say(`🐍 A moray eel lunges out of the ${c.name} crevice! Wrong door — and the knocking carried…`);
        }
        J.has = true;
        Z.heavy = true;
        commit();
        say("🗿 Three knocks answer. A webbed hand passes you a heavy SEALED IDOL. It's slow to swim with — get it to Vex's door, and keep off the open roads!");
      } };
    }
    return null;
  }

  // ------------------------------------------------ every frame
  function update(Z, dt, s) {
    const J = s.job;
    const B = build(Z), p = position(), t = performance.now() / 1000;
    cool -= dt;
    scrape -= dt;
    seen -= dt;
    if (J) ensure(s);
    // guards walk their beats — and look
    const crownAwake = J?.kind === "crown" && J.has;
    const carrying = J?.kind === "idol" && J.has;
    Z.heavy = !!carrying;
    for (const gd of B.guards) {
      const active = !gd.watch || carrying;
      gd.cone.material.opacity = active ? (crownAwake && !gd.watch ? 0.26 : 0.16) : 0.05;
      gd.stun -= dt;
      if (gd.stun > 0) continue;
      const speed = gd.speed * (crownAwake && !gd.watch ? 1.7 : 1);
      if (scrape > 0 && !gd.watch && dist(p, gd.x, gd.z) < 22) {
        gd.face = Math.atan2(p.x - gd.x, p.z - gd.z); // (they heard that)
      } else {
        const [ax, az] = gd.path[gd.leg], [bx, bz] = gd.path[(gd.leg + 1) % gd.path.length];
        const L = Math.max(0.01, Math.hypot(bx - ax, bz - az));
        gd.t += (speed * dt) / L;
        if (gd.t >= 1) {
          gd.t = 0;
          gd.leg = (gd.leg + 1) % gd.path.length;
        }
        gd.x = ax + (bx - ax) * gd.t;
        gd.z = az + (bz - az) * gd.t;
        const want = Math.atan2(bx - ax, bz - az) + Math.sin(t * 0.9 + gd.speed) * 0.35; // (they glance about)
        let d = want - gd.face;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        gd.face += d * Math.min(1, dt * 4);
      }
      const y = B.H(gd.x, gd.z);
      gd.g.position.set(gd.x, y + (gd.watch ? 0 : 1.5) + Math.sin(t * 2 + gd.speed) * 0.15, gd.z);
      gd.g.rotation.y = gd.face;
      gd.coneG.position.set(gd.x, y + 0.08, gd.z);
      gd.coneG.rotation.y = gd.face;
      gd.cone.scale.setScalar(crownAwake && !gd.watch ? 1.3 : 1);
      if (active && seen <= 0 && Z.lounge == null && sees(B, gd, p, crownAwake && !gd.watch ? gd.range * 0.3 : 0)) caught(B, s, gd);
    }
    // per-job props
    const pts = J?.kind === "satchel" ? trailSpots(J, Z) : null;
    B.trail.forEach((c, k) => {
      const q = pts && pts[k];
      c.m.visible = !!q && !J.found && k === J.step && dist(p, q.x, q.z) < 7; // (only spotted up close, in the kelp)
      if (c.m.visible) c.m.position.set(q.x, B.H(q.x, q.z) + 0.25 + Math.sin(t * 2) * 0.05, q.z);
    });
    B.bag.visible = !!pts && !J.found && J.step >= 4 && dist(p, pts[4].x, pts[4].z) < 9;
    if (B.bag.visible) {
      B.bag.position.set(pts[4].x, B.H(pts[4].x, pts[4].z) + 0.4, pts[4].z);
      cutIdle += dt;
      if (J.cut > 0 && cutIdle > 1.2) { J.cut--; cutIdle = 0.6; } // (the kelp grows back if you stop)
      B.bagWrap.material.opacity = 0.15 + 0.5 * (1 - (J.cut || 0) / 8);
    }
    B.clams.forEach((c, k) => {
      const open = Math.max(0, Math.sin(((t + c.phase) / 7) * tau) - 0.75) * 4; // (a yawn every 7s)
      c.open = J?.kind === "bell" ? open : 0;
      c.hinge.rotation.x = -c.open * 0.6;
    });
    if (J?.kind === "bell" && !J.found) {
      const c = B.clams[J.clam], d = dist(p, c.x, c.z);
      ringT -= dt;
      if (ringT <= 0 && d < 26) {
        ringT = 2.2;
        tone(1320, 0.5, Math.max(0.01, 0.18 * (1 - d / 26))); // (a muffled ring: louder = closer)
      }
    }
    B.crown.visible = J?.kind === "crown" && J.opened && !J.has && !J.found;
    if (B.crown.visible) {
      const st = B.stones[J.loose];
      B.crown.position.set(st.x, B.H(st.x, st.z) + 1.4 + Math.sin(t * 2) * 0.05, st.z + 0.6);
      B.crown.rotation.y = t;
    }
    B.stones.forEach((st, k) => (st.s.position.z = st.z - (J?.kind === "crown" && J.opened && k === J.loose ? 0.9 : 0)));
    B.crevices.forEach((c) => (c.lamp.visible = dist(p, c.x, c.z) < 8)); // (dim — only seen up close)
    B.idol.visible = !!carrying;
    if (carrying) B.idol.position.set(p.x, p.y + 1.4, p.z);
    // milestones
    if (J?.kind === "crown" && J.has && p.z > -42) {
      J.has = false;
      J.found = true;
      commit();
      say("👑 Out of the trench with the drowned crown! Vex will want this. Collect your pay at the Black Current.");
    }
    if (carrying && dist(p, VEX_DOOR.x, VEX_DOOR.z) < 4.5) {
      J.has = false;
      J.found = true;
      Z.heavy = false;
      commit();
      say("🗿 The idol slips through Vex's door unseen. Smooth. Go in and collect.");
    }
    if (!J || J.found) return null;
    // where the gold diamond points (or nowhere, when you have to search)
    let target = null, hint = "";
    if (J.kind === "satchel") {
      if (J.step === 0) (target = [KELP.x, KELP.z]), (hint = "Search the kelp for the healer's spilled things");
      else hint = J.step < 4 ? `Follow the trail · ${J.step}/4 clues` : `The satchel · ${J.cut ? `cutting ${J.cut}/8 — keep going!` : "deep in the kelp"}`;
    } else if (J.kind === "bell") {
      target = [NURSERY.x, NURSERY.z];
      const d = dist(p, B.clams[J.clam].x, B.clams[J.clam].z);
      hint = "Listen for the bell 🔔 " + (d < 4 ? "LOUD — it's right here!" : d < 9 ? "clearer…" : d < 16 ? "faint…" : "…nothing yet");
    } else if (J.kind === "crown") {
      if (J.has) (target = [0, -40]), (hint = "👑 ESCAPE the trench — the crypt is awake!");
      else (target = [CRYPT.x, CRYPT.z]), (hint = J.opened ? "The crown is in the open niche — take it" : J.decoy ? "Find the hollow stone in the back wall · stay out of the red cones" : "Blackwater Crypt · stay out of the red sight-cones");
    } else if (J.kind === "idol") {
      if (J.has) (target = [VEX_DOOR.x, VEX_DOOR.z]), (hint = "🗿 Smuggle the idol to Vex's door · avoid Reef Watch (green cones)");
      else (target = [MAW.x, MAW.z]), (hint = `Find the ${LANTERNS[J.contact][0]} lantern in the Maw and knock`);
    }
    return { target, hint };
  }

  return { interact, update, ensure, briefing };
}
