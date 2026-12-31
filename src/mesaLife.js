// ------------------------------------------------------------
//  ☀️  SUNSTONE MESA — everything you DO there (mesa.js builds the place).
//  Phase 18 hands every frame and every E-press through here.
//
//   🔥 heat & water   — the sun cooks you on the Flats; shade, sips, a scarf
//   🦊 the fox        — leave her prickly pears 3×; she leads you to the crack
//   🧗 the climb      — crumbling ledges up inside the cliff
//   ☀️ the Sun Gate   — the old gatekeeper opens it for whoever made the climb
//   🪂 gliding        — thermals (each at its own hour) up to the butte ledges
//   ⛏️ the mines      — a lantern that runs out, cave-ins, a runaway cart
//   🛍️ the Sun Market — noon only; trade chain; a cheat with fake sunstones
//   🏜️ skimmer races  — three cups in a row for the golden skimmer
//   🏛️ the Vault      — mine map + ledge key + sun lens
// ------------------------------------------------------------
import * as THREE from "three";
import { playStoryCutscene as playCutscene, fadeThrough } from "./cutscene.js";
import { registerKeepsake } from "./cityLife.js";
import { buildThistle } from "./outside.js";
import {
  MESA, A_ROAD, SPOTS, FOX_PATH, BUTTES, THERMALS, GLIDE_PAD, RACE, MINE,
  mesaDist, inDesert, inSlot, packedSand, fromUV, at,
} from "./mesa.js";

registerKeepsake("leafglider", "🪂", "A leaf-glider (Saffi's finest)");
registerKeepsake("sandscarf", "🧣", "A sand-silk scarf (the sun can't touch you)");
registerKeepsake("goldskimmer", "🏆", "The Golden Sand-Skimmer (three cups in a row!)");
registerKeepsake("mesaheart", "☀️", "The Heart of the Mesa (from the Sunstone Vault)");

const { TOP, RC, RW } = MESA;
const TAU = Math.PI * 2;
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
let actx = null;
function tone(freq, dur = 0.25, vol = 0.14, type = "sine") {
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

let wantGate = new URLSearchParams(location.search).has("mesagate"); // (?mesagate=1 → teleport to the Sun Gate once the game is up)

export function mesaLife({ ctx, state, save, chime, redraw, C, saveCity }) {
  const me = () => ctx.mouseRig.position;
  const say = (t) => ctx.say(t, true);
  const flat = (x, z, r) => Math.hypot(me().x - x, me().z - z) < r;
  const onTop = () => me().y > TOP - 1 && mesaDist(me().x, me().z) < RC + 0.5;
  const day = () => (ctx.dayTime ? ctx.dayTime() : 0.5);
  const sunUp = () => day() > 0.26 && day() < 0.74;
  const sunK = () => Math.max(0, Math.sin((day() - 0.25) * TAU));
  const coins = () => C().coins || 0;
  const pay = (n) => {
    const c = C();
    c.coins = (c.coins || 0) + n;
    saveCity();
  };
  const own = (k) => {
    (C().owned ||= {})[k] = true;
    saveCity();
  };
  const S = () => {
    const p = state();
    const s = (p.mesa ||= { sips: 3, fed: 0, stones: 0, candy: 0, scarf: 0, beads: 0, streak: 0, prize: {}, day: 0 });
    // (a save that already got into the Mesa the old easy way keeps its way in)
    if (!s.gate && (p.done || p.woke?.mesa || Object.keys(p.shards?.mesa || {}).length)) (s.gate = s.climbed = s.foxLed = true), (s.fed = 3);
    return s;
  };
  const commit = () => {
    save();
    redraw();
  };
  const awake = () => !!state().woke?.mesa;

  // ---------------------------------------------------------------- the HUD (heat, water, lantern…)
  let hud = null;
  function hudSet(html) {
    if (!html) {
      if (hud) hud.hidden = true;
      return;
    }
    if (!hud) {
      hud = document.createElement("div");
      hud.style.cssText = "position:fixed;left:12px;bottom:46px;z-index:30;background:rgba(48,20,8,.82);color:#ffe9c0;border:2px solid #e08a3a;border-radius:12px;padding:7px 11px;font:600 13px system-ui;pointer-events:none;min-width:170px;line-height:1.5";
      document.body.appendChild(hud);
    }
    hud.hidden = false;
    hud.innerHTML = html;
  }
  const bar = (k, col) => `<span style="display:inline-block;width:96px;height:9px;border-radius:5px;background:#3a1a0a;vertical-align:middle;overflow:hidden"><span style="display:block;height:100%;width:${Math.round(Math.max(0, Math.min(1, k)) * 100)}%;background:${col}"></span></span>`;
  let prompt = null;
  function bigPrompt(text) {
    if (!text) {
      if (prompt) prompt.hidden = true;
      return;
    }
    if (!prompt) {
      prompt = document.createElement("div");
      prompt.style.cssText = "position:fixed;left:50%;top:38%;transform:translateX(-50%);z-index:41;color:#fff3c0;font:900 40px system-ui;text-shadow:0 0 12px #000,0 0 4px #000;pointer-events:none";
      document.body.appendChild(prompt);
    }
    prompt.hidden = false;
    prompt.textContent = text;
  }

  // ---------------------------------------------------------------- 🔥 heat & water
  let heat = 0, fainting = false;
  function shaded(Z) {
    const p = me();
    const M = Z.mesa;
    for (const s of SPOTS.shade) if (Math.hypot(p.x - s.x, p.z - s.z) < s.r + 2.2 && p.y < Z.height(s.x, s.z) + 1.5) return true;
    if (M.mid && Math.hypot(p.x - M.mid.x, p.z - M.mid.z) < 1.7 && Math.abs(p.y - M.mid.y) < 0.6) return true; // (the overhang)
    if (onTop()) {
      if (flat(SPOTS.keeper.x, SPOTS.keeper.z, 2)) return true;
      if (awake() && SPOTS.stalls.some((q) => flat(q.x, q.z, 2.4))) return true;
    }
    return false;
  }
  function updateHeat(Z, dt) {
    const p = me();
    const s = S();
    const hot = inDesert(p.x, p.z) || mesaDist(p.x, p.z) < RC + 2 || BUTTES.some((b) => Math.hypot(p.x - b.x, p.z - b.z) < 12);
    if (!hot) {
      heat = Math.max(0, heat - 8 * dt);
      return false;
    }
    if (!s.toldFlats) {
      s.toldFlats = true;
      commit();
      say("☀️ THE SCORCH FLATS. The sun is FIERCE out here — watch your HEAT bar. Cool off in the shade (the dark patches beside big rocks), and press E to sip water when it's high (your flask holds 3 sips). If the heat fills up, you faint!");
    }
    let rate;
    if (!sunUp()) rate = -4;
    else if (shaded(Z)) rate = -6;
    else {
      rate = 2.7 * Math.pow(sunK(), 0.8); // (noon is the hottest)
      if (s.scarf > 0) rate *= 0.55; // 🧣
      if (onTop() && mesaDist(p.x, p.z) < RW - 0.5) rate *= 0.5; // (narrow shady streets in town)
    }
    heat = Math.max(0, Math.min(100, heat + rate * dt));
    if (heat >= 100 && !fainting && !ctx.playing()) faint();
    return true;
  }
  function faint() {
    fainting = true;
    endGlide(false);
    endRace(null);
    const s = S();
    s.fruit = 0;
    fadeThrough(() => {
      const f = SPOTS.flatsStart;
      ctx.placePlayer(f.x, f.z, Math.atan2(MESA.x - f.x, MESA.z - f.z));
      heat = 0;
      fainting = false;
      say("😵 The world spins… you FAINTED from the heat. You wake up back at the edge of the Scorch Flats, where a kind caravan-mouse dragged you into the shade. (Rest in shade! Sip water! Noon is the worst.)");
    }, 1.2);
  }
  function drink() {
    const s = S();
    if (heat < 30 || !(s.sips > 0)) return null;
    return { label: `💧 sip water (${s.sips} left in your flask)`, act: () => {
      s.sips--;
      heat = Math.max(0, heat - 45);
      commit();
      tone(500, 0.2);
      say(`💧 Ahh, cool water. (${s.sips} sip${s.sips === 1 ? "" : "s"} left — refill at a spring)`);
    } };
  }

  // ---------------------------------------------------------------- 🦊 the fox
  const fox = { mode: "perch", pi: 0, t: 0, idx: 1, stoneFruit: false, walk: 0 };
  function foxMove(Z, x, z, speed, dt) {
    const F = Z.mesa.fox;
    const dx = x - F.position.x, dz = z - F.position.z, d = Math.hypot(dx, dz);
    if (d < 0.3) return true;
    const step = Math.min(d, speed * dt);
    F.position.x += (dx / d) * step;
    F.position.z += (dz / d) * step;
    F.rotation.y = Math.atan2(dx, dz);
    fox.walk += step * 3;
    return false;
  }
  function updateFox(Z, dt) {
    const s = S(), M = Z.mesa, F = M.fox, p = me();
    const dP = Math.hypot(p.x - F.position.x, p.z - F.position.z);
    fox.walk *= 0.9;
    const perch = (i) => SPOTS.perches[i];
    const farthest = () => {
      let best = 0, bd = -1;
      SPOTS.perches.forEach((q, i) => {
        const d = Math.hypot(q.x - p.x, q.z - p.z);
        if (d > bd) (bd = d), (best = i);
      });
      return best;
    };
    let ground = Z.height(F.position.x, F.position.z);
    if (s.fed < 3) {
      if (fox.mode !== "flee" && fox.mode !== "eat" && dP < 9) {
        fox.mode = "flee";
        fox.pi = farthest();
      }
      if (fox.mode === "flee" || fox.mode === "perch") {
        const q = perch(fox.pi);
        if (foxMove(Z, q.x, q.z, fox.mode === "flee" ? 11 : 4, dt)) {
          fox.mode = "perch";
          ground += 1; // (up on her rock)
          F.rotation.y = Math.atan2(p.x - F.position.x, p.z - F.position.z); // (watching you)
          if (fox.stoneFruit && Math.hypot(p.x - SPOTS.foxStone.x, p.z - SPOTS.foxStone.z) > 12 && dP > 10) fox.mode = "toStone";
        }
      } else if (fox.mode === "toStone") {
        if (foxMove(Z, SPOTS.foxStone.x, SPOTS.foxStone.z, 5.5, dt)) (fox.mode = "eat"), (fox.t = 0);
      } else if (fox.mode === "eat") {
        fox.t += dt;
        F.userData.head.rotation.x = 0.5 + Math.sin(fox.t * 10) * 0.15;
        if (fox.t > 2.5) {
          F.userData.head.rotation.x = 0;
          fox.stoneFruit = false;
          M.fruitOnStone.visible = false;
          s.fed++;
          commit();
          chime();
          if (s.fed >= 3) {
            fox.mode = "wait";
            say("🦊 She finishes the third prickly pear… and this time she DOESN'T run. She sits up, looks right at you, then at the cliff — and trots a few steps away, and waits. She wants you to FOLLOW her!");
          } else {
            fox.mode = "flee";
            fox.pi = farthest();
            say(`🦊 The fox crept down and gobbled the prickly pear! (${s.fed}/3) She's still shy… bring her another.`);
          }
        }
      }
    } else if (!s.foxLed) {
      if (fox.mode !== "lead") {
        foxMove(Z, FOX_PATH[0].x, FOX_PATH[0].z, 6, dt);
        if (dP < 6) {
          fox.mode = "lead";
          fox.idx = 1;
        }
      } else {
        const q = FOX_PATH[fox.idx];
        if (dP > 15) {
          F.rotation.y = Math.atan2(p.x - F.position.x, p.z - F.position.z); // (sits and waits for you)
        } else if (foxMove(Z, q.x, q.z, 12.5, dt)) {
          fox.idx++;
          if (fox.idx >= FOX_PATH.length) {
            s.foxLed = true;
            commit();
            chime();
            say("🦊 At the foot of the cliff she noses into a clump of dry thornbrush… and paws it aside. Behind it: a narrow CRACK running all the way up the cliff! The ledges inside look crumbly. Climb it — jump from ledge to ledge, and don't stand still too long.");
          }
        }
      }
    } else {
      const q = s.gate ? at(A_ROAD + 0.28, 37) : fromUV(RC + 3.4, 2.6);
      if (foxMove(Z, q.x, q.z, 6, dt)) F.rotation.y = Math.atan2(p.x - F.position.x, p.z - F.position.z);
    }
    F.position.y = Z.height(F.position.x, F.position.z) + (fox.mode === "perch" && s.fed < 3 ? 1 : 0);
    void ground;
    const legs = F.userData.legs;
    legs.forEach((l, i) => (l.rotation.x = Math.sin(fox.walk + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * Math.min(0.8, fox.walk)));
    F.userData.tail.rotation.y = Math.sin(performance.now() / 300) * 0.3;
    M.brush.visible = !s.foxLed;
    for (const c of M.brushCols) c.r = s.foxLed ? 0 : 1.0;
    M.fruitOnStone.visible = fox.stoneFruit;
  }

  // ---------------------------------------------------------------- 🧗 the climb
  let lastSafe = null, crumbleTold = false;
  function updateClimb(Z, dt) {
    const s = S(), p = me(), M = Z.mesa;
    for (const L of M.ledges) {
      if (L.solid) {
        if (Math.abs(p.y - L.y) < 0.12 && Math.hypot(p.x - L.x, p.z - L.z) < L.r + 0.1) lastSafe = L;
        continue;
      }
      if (L.down > 0) {
        L.down -= dt;
        L.mesh.position.y -= dt * 9;
        if (L.down <= 0) {
          L.mesh.position.copy(L.home);
          L.pl.r = L.r;
          L.t = 0;
        }
        continue;
      }
      const standing = Math.abs(p.y - L.y) < 0.12 && Math.hypot(p.x - L.x, p.z - L.z) < L.r + 0.1;
      if (standing) {
        L.t += dt;
        if (L.t > 0.9) L.mesh.position.set(L.home.x + (Math.random() - 0.5) * 0.08, L.home.y, L.home.z + (Math.random() - 0.5) * 0.08);
        if (L.t > 1.6) {
          L.down = 6;
          L.pl.r = 0;
          tone(90, 0.4, 0.2, "sawtooth");
          if (!crumbleTold) {
            crumbleTold = true;
            say("💥 The ledge CRUMBLES under your paws! The pale sandstone ones won't hold you for long — keep moving. (The dark red ones are solid rock.)");
          }
        }
      } else L.t = Math.max(0, L.t - dt);
    }
    // a fall to the bottom of the crack puts you back on the last solid ledge you stood on
    if (lastSafe && inSlot(p.x, p.z) && p.y < M.ledges[0].y - 0.6 && !ctx.playing()) {
      const L = lastSafe;
      fadeThrough(() => {
        ctx.placePlayer(L.x, L.z, ctx.mouseRig.rotation.y);
        me().y = L.y + 0.02;
        say("Oof! You slip — but you catch yourself on the last solid ledge.");
      }, 0.3);
      lastSafe = null;
      setTimeout(() => (lastSafe = L), 400);
    }
    if (!inSlot(p.x, p.z) && mesaDist(p.x, p.z) > RC + 6) lastSafe = null;
    // made it to the top?
    if (onTop()) {
      if (!s.climbed && !s.gate) {
        if (inSlot(p.x, p.z)) {
          s.climbed = true;
          commit();
          chime();
          say("🧗 You haul yourself over the edge — the top of SUNSTONE MESA! A stone wall rings the sleeping city. Follow the rim walk round to its gate — an old mouse sits beside it…");
        } else {
          // (no flying, flapping or feathering your way up before you've earned it)
          const b = SPOTS.roadEnd;
          ctx.placePlayer(b.x, b.z, A_ROAD + Math.PI);
          say("The cliff edge crumbles under your paws — there are no shortcuts up the Mesa! (Someone round here knows the way…)");
        }
      }
    }
  }

  // ---------------------------------------------------------------- ☀️ the Sun Gate
  function updateGate(Z) {
    const s = S(), M = Z.mesa;
    M.lift.visible = !!s.gate;
    if (s.gate) {
      if (!gateAnim) M.gate.position.set(M.gateHome.x + Math.cos(A_ROAD) * 5.4, M.gateHome.y, M.gateHome.z - Math.sin(A_ROAD) * 5.4);
      for (const c of M.gateCols) c.r = 0;
    }
  }
  let gateAnim = false;
  function openGate(Z) {
    const s = S(), M = Z.mesa;
    s.gate = true;
    commit();
    chime();
    gateAnim = true;
    const gp = SPOTS.gate, out = { x: Math.sin(A_ROAD), z: Math.cos(A_ROAD) };
    const cam = [gp.x + out.x * 11 + Math.cos(A_ROAD) * 3, TOP + 5, gp.z + out.z * 11 - Math.sin(A_ROAD) * 3];
    const look = [gp.x, TOP + 2.5, gp.z];
    const h = M.gateHome;
    playCutscene([
      { dur: 4, from: cam, look, who: "The old gatekeeper", text: "“You… you CLIMBED the crack? Nobody's done that in fifty years!” He hauls on an old lever — and with a deep, grinding RUMBLE, the great stone sun-gate rolls aside…",
        update: (k) => {
          const m = Math.min(1, k * 1.2);
          M.gate.position.set(h.x + Math.cos(A_ROAD) * 5.4 * m, h.y, h.z - Math.sin(A_ROAD) * 5.4 * m);
          M.gate.rotation.z = -m * 2.2;
        } },
      { dur: 4.2, from: cam, look, who: "The old gatekeeper", text: "“Fifty years I've sat by this gate waiting for someone brave enough. Welcome to Sunstone Mesa, little one!”" },
      { dur: 4.4, from: cam, look, who: "The old gatekeeper", text: "“It's all dark and asleep in there, mind — the city's three sun-shards are sealed. And I'll have a ROPE LIFT dropped down to the road for you. No more climbing!”",
        end: () => {
          gateAnim = false;
          say("☀️ The Sun Gate is OPEN! A rope lift now runs from the road up to the gate. Inside: three sealed sun-shards… and a whole sleeping city.");
        } },
    ]);
  }

  // ---------------------------------------------------------------- 🪂 gliding
  let glide = null;
  const camPos = new THREE.Vector3();
  let leafMesh = null;
  function startGlide(Z) {
    const p = me();
    glide = { Z, speed: 9 };
    p.y += 0.6;
    if (!leafMesh) {
      leafMesh = new THREE.Mesh(new THREE.ConeGeometry(1.3, 0.08, 4), new THREE.MeshStandardMaterial({ color: 0x7ab84a, flatShading: true, side: THREE.DoubleSide }));
      leafMesh.scale.z = 1.9;
    }
    Z.group.add(leafMesh);
    camPos.set(0, 0, 0);
    ctx.setFlight(glideStep);
    ctx.setFlightCam(chaseCam);
    say("🪂 Off you go! A/D to steer · S to slow down (you sink further) · ride the shimmering THERMALS up — hold A or D to circle inside one.");
  }
  function endGlide(landed) {
    if (!glide) return;
    const Z = glide.Z;
    glide = null;
    ctx.setFlight(null);
    ctx.setFlightCam(null);
    if (leafMesh) leafMesh.parent?.remove(leafMesh);
    if (landed) {
      const p = me();
      const b = BUTTES.find((q) => Math.hypot(p.x - q.x, p.z - q.z) < q.rad && p.y > q.top - 0.3);
      if (b) say("🪂 You land on top of a sandstone tower! There's a chest up here…");
      void Z;
    }
  }
  function thermalOn(t) {
    const d = day();
    return sunUp() && d >= t.win[0] && d <= t.win[1];
  }
  function glideStep(dt, keys) {
    const G = glide;
    if (!G) return;
    const p = me(), rig = ctx.mouseRig, Z = G.Z;
    const turn = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
    rig.rotation.y += turn * 2.2 * dt;
    const speed = keys.KeyS || keys.ArrowDown ? 6 : 9;
    p.x += Math.sin(rig.rotation.y) * speed * dt;
    p.z += Math.cos(rig.rotation.y) * speed * dt;
    let vy = -2.2;
    for (const t of THERMALS) if (thermalOn(t) && Math.hypot(p.x - t.x, p.z - t.z) < t.rad && p.y < t.top) vy = 4.5;
    p.y += vy * dt;
    Z.constrain(p);
    const g = Z.height(p.x, p.z, p.y);
    leafMesh.position.set(p.x, p.y + 1.5, p.z);
    leafMesh.rotation.set(0, rig.rotation.y, -turn * 0.3);
    if (p.y <= g + 0.05) {
      p.y = g;
      endGlide(true);
    }
  }
  function chaseCam(dt) {
    const p = me(), yaw = ctx.mouseRig.rotation.y;
    const want = new THREE.Vector3(p.x - Math.sin(yaw) * 8, p.y + 3.5, p.z - Math.cos(yaw) * 8);
    if (camPos.lengthSq() === 0) camPos.copy(want);
    camPos.lerp(want, Math.min(1, dt * 3));
    ctx.camera.position.copy(camPos);
    ctx.camera.lookAt(p.x + Math.sin(yaw) * 5, p.y + 0.6, p.z + Math.cos(yaw) * 5);
    return true;
  }
  function updateThermals(Z) {
    for (const th of Z.mesa.thermals) th.g.visible = thermalOn(th.t);
    for (const g of Z.mesa.butteGifts) g.chest.visible = !S().prize[g.b.prize];
  }

  // ---------------------------------------------------------------- ⛏️ the mines
  let trip = null, cart = null;
  function startTrip(Z, quiet = false) {
    trip = { Z, oil: 100, haul: 0, map: false };
    Z.blocked.clear();
    for (const k in Z.rubble) Z.rubble[k].visible = false;
    for (const v of Z.veins) {
      v.done = false;
      v.taps = 0;
      v.g.visible = true;
    }
    Z.cart.position.set(MINE.cart[0][0], MINE.cart[0][2], MINE.cart[0][1]);
    if (!quiet) say("⛏️ THE SUNSTONE MINES. Your lantern has oil for about a minute — deeper rooms have richer veins, but you need oil to get back to the ladder! (Refill at the lantern hook. The mine cart is quicker… if you can ride it.)");
  }
  function lightsOut() {
    const Z = trip.Z;
    endCart(false);
    trip.haul = 0;
    trip.map = false;
    trip.leaving = true;
    fadeThrough(() => {
      startTrip(Z, true);
      const e = MINE.rooms.E0;
      ctx.placePlayer(e.x, e.z - 2, Math.PI);
      say("🕯️ Your lantern gutters out. In the pitch dark you drop EVERYTHING you mined and feel your way back to the ladder…");
    }, 1);
  }
  function updateMine(Z, dt) {
    if (!trip || trip.Z !== Z) startTrip(Z);
    if (trip.leaving) return;
    const p = me();
    if (!ctx.playing()) trip.oil = Math.max(0, trip.oil - 1.6 * dt);
    const k = trip.oil / 100;
    Z.lamp.position.set(p.x, p.y + 1.8, p.z);
    Z.lamp.intensity = trip.oil <= 0 ? 0 : (0.5 + 3 * k) * (k < 0.25 ? 0.75 + Math.random() * 0.25 : 1);
    Z.lamp.distance = 6 + 14 * k;
    if (trip.oil <= 0 && !ctx.playing()) lightsOut();
    hudSet(`🏮 lantern ${bar(k, k < 0.25 ? "#ff5a3a" : "#ffb347")}<br>⛏️ haul: ${trip.haul} sunstone${trip.haul === 1 ? "" : "s"}${trip.map ? " · 🗺️ map" : ""}${Z.blocked.size ? "<br>🪨 cave-in! find another way" : ""}`);
  }
  function mineInteract(Z) {
    const s = S(), p = me(), R = MINE.rooms;
    if (!trip || trip.leaving) return null;
    if (cart) return null;
    const near3 = (x, z, y, r) => Math.hypot(p.x - x, p.z - z) < r && Math.abs(p.y - y) < 1.6;
    if (near3(R.E0.x, R.E0.z + R.E0.r - 0.8, R.E0.y, 2.4)) return { label: `🪜 climb out with your haul (${trip.haul} sunstone${trip.haul === 1 ? "" : "s"}${trip.map ? " + the mine map" : ""})`, act: () => {
      s.stones += trip.haul;
      if (trip.map) s.mineMap = true;
      const got = trip.haul, map = trip.map;
      trip.leaving = true;
      commit();
      if (got || map) chime();
      fadeThrough(() => {
        trip = null;
        ctx.goCity("sunrise");
        ctx.placePlayer(SPOTS.mine.x + 1.6, SPOTS.mine.z, A_ROAD);
        say(got || map ? `⛏️ Out into the blinding sun with ${got} sunstone${got === 1 ? "" : "s"}${map ? " and the OLD MINE MAP (the Sunstone Vault needs it!)" : ""}! (You have ${s.stones} sunstones.)` : "You climb back up into the sunshine, empty-pawed.");
      }, 0.8);
    } };
    if (near3(R.E0.x + 3, R.E0.z + 2, R.E0.y, 2) && trip.oil < 99) return { label: "🏮 refill your lantern", act: () => {
      trip.oil = 100;
      tone(300, 0.2);
      say("🏮 Lantern full.");
    } };
    const c0 = MINE.cart[0];
    if (near3(c0[0], c0[1], c0[2], 2.4)) return { label: "🛒 ride the mine cart down to level 2", act: () => startCart(Z) };
    for (const v of Z.veins) {
      if (v.done || !near3(v.x, v.z, v.y, 2)) continue;
      return { label: `⛏️ chip at the sunstone vein (${v.taps}/3)${v.lvl === 3 ? " · a RICH one" : ""}`, act: () => {
        v.taps++;
        tone(1400 + v.lvl * 200, 0.12, 0.12, "triangle");
        if (v.taps < 3) return;
        v.done = true;
        v.g.visible = false;
        const got = v.lvl === 1 ? 1 : v.lvl === 2 ? 2 : 4;
        trip.haul += got;
        say(`💎 +${got} sunstone${got === 1 ? "" : "s"}! (haul: ${trip.haul})`);
        // deep veins shake the old tunnels…
        if (v.lvl >= 2 && Math.random() < 0.4) {
          const opts = (v.room === "C3" ? ["C", "B"] : ["B"]).filter((k) => !Z.blocked.has(k));
          if (opts.length) {
            const k = opts[Math.floor(Math.random() * opts.length)];
            Z.blocked.add(k);
            Z.rubble[k].visible = true;
            tone(60, 1.2, 0.25, "sawtooth");
            setTimeout(() => say("💥 RUMBLE! A CAVE-IN somewhere behind you — a tunnel back is blocked! You'll have to find another way round… and watch your oil."), 300);
          }
        }
      } };
    }
    const mc = Z.mapChest;
    if (!s.mineMap && !trip.map && near3(mc.x, mc.z, mc.y, 2.2)) return { label: "🧰 open the old miner's chest", act: () => {
      trip.map = true;
      chime();
      say("🗺️ An OLD MINE MAP — it shows a secret vault under the Mesa! Now get it out of here alive…");
    } };
    return null;
  }
  // 🛒 the cart ride (lean into the bends, jump the broken rails)
  function startCart(Z) {
    const P = MINE.cart.map(([x, z, y]) => new THREE.Vector3(x, y, z));
    const cum = [0];
    for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
    const ev = [];
    for (let i = 1; i < P.length - 1; i++) {
      const a0 = Math.atan2(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z), a1 = Math.atan2(P[i + 1].x - P[i].x, P[i + 1].z - P[i].z);
      const left = wrapA(a1 - a0) > 0;
      ev.push({ at: cum[i], key: left ? "KeyA" : "KeyD", alt: left ? "ArrowLeft" : "ArrowRight", text: left ? "⬅ LEAN LEFT (A)" : "LEAN RIGHT (D) ➡" });
    }
    for (const [gi, gk] of MINE.gaps) ev.push({ at: cum[gi] + (cum[gi + 1] - cum[gi]) * gk, key: "Space", alt: "Space", text: "⬆ JUMP! (Space)", gap: true });
    ev.sort((a, b) => a.at - b.at);
    cart = { Z, P, cum, ev, s: 0, total: cum[cum.length - 1], hop: 0 };
    camPos.set(0, 0, 0);
    ctx.setFlight(cartStep);
    ctx.setFlightCam(chaseCam);
    say("🛒 The cart lurches forward! LEAN (A/D) into every bend just before it, and JUMP (Space) the broken rails — or off you go!");
  }
  function endCart(arrived) {
    if (!cart) return;
    cart = null;
    bigPrompt(null);
    ctx.setFlight(null);
    ctx.setFlightCam(null);
    if (arrived) {
      const r = MINE.rooms.C2;
      ctx.placePlayer(r.x - 3, r.z + 3, Math.PI);
      say("🛒 You clatter into LEVEL TWO in a shower of sparks!");
    }
  }
  function cartStep(dt, keys) {
    const K = cart;
    if (!K) return;
    K.s += 15 * dt;
    let shown = null;
    for (const e of K.ev) {
      const ahead = e.at - K.s;
      if (e.ok || ahead > 10) continue;
      if (ahead > 0) {
        shown ||= e.text;
        if (keys[e.key] || keys[e.alt]) {
          e.ok = true;
          if (e.gap) K.hop = 0.9;
          tone(e.gap ? 700 : 520, 0.1);
        }
      } else {
        // missed it!
        const Z = K.Z;
        endCart(false);
        trip.oil = Math.max(1, trip.oil - 15);
        fadeThrough(() => {
          Z.cart.position.set(MINE.cart[0][0], MINE.cart[0][2], MINE.cart[0][1]);
          const e0 = MINE.rooms.E0;
          ctx.placePlayer(e0.x, e0.z - 2, Math.PI);
          say(e.gap ? "💥 The cart hits the broken rails and FLIPS! You limp back to the top (and your lantern spilled some oil)." : "💥 You didn't lean — the cart jumps the rails on the bend! You limp back to the top (and your lantern spilled some oil).");
        }, 0.6);
        return;
      }
    }
    bigPrompt(shown);
    if (K.s >= K.total) return endCart(true);
    let i = 1;
    while (i < K.cum.length - 1 && K.cum[i] < K.s) i++;
    const k = (K.s - K.cum[i - 1]) / (K.cum[i] - K.cum[i - 1]);
    const a = K.P[i - 1], b = K.P[i];
    K.hop = Math.max(0, K.hop - dt);
    const hop = Math.sin(Math.max(0, K.hop) / 0.9 * Math.PI) * 1.4;
    const p = me();
    p.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k + 0.55 + hop, a.z + (b.z - a.z) * k);
    ctx.mouseRig.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    K.Z.cart.position.set(p.x, p.y - 0.55, p.z);
    K.Z.cart.rotation.y = ctx.mouseRig.rotation.y;
  }

  // ---------------------------------------------------------------- 🛍️ the Sun Market
  const marketOpen = () => day() > 0.44 && day() < 0.58;
  let lastDay = null;
  function market() {
    const s = S();
    const d = day();
    if (lastDay != null && d < lastDay - 0.5) s.day = (s.day || 0) + 1; // (a new day dawns)
    lastDay = d;
    if (!s.mk || s.mk.day !== s.day) s.mk = { day: s.day, candy: 4, scarf: 2, real: Math.floor(Math.random() * 3), rasp: true };
    return s.mk;
  }
  function updateMarket(Z, t) {
    const M = Z.mesa, mk = market();
    const show = awake() && marketOpen();
    for (const st of M.stalls) st.npc.visible = show && (st.i !== 3 || mk.rasp);
    M.rasp.forEach((st, k) => {
      st.visible = show && mk.rasp;
      const real = k === mk.real;
      st.material.color.setHex(real ? 0xffa030 : 0xff7a2a); // (the fakes are just a shade redder…)
      st.material.emissiveIntensity = real ? 0.7 + Math.sin(t * 9 + k) * 0.5 : 0.6; // (…and a real sunstone FLICKERS inside)
      st.rotation.y = t * (real ? 1.3 : 1);
    });
    M.npcs.dusty.visible = awake();
  }
  function marketInteract(Z) {
    const s = S(), M = Z.mesa, p = me();
    const st = M.stalls.find((q) => flat(q.x, q.z, 2.6));
    if (!st || !onTop()) return null;
    if (!awake()) return { label: "an empty market stall", act: () => say("The stalls are bare and dusty — the city's still asleep. (Wake Sunstone Mesa by breaking its three sun-shard seals and relighting the beacon.)") };
    if (!marketOpen()) return { label: "the Sun Market (closed)", act: () => say("☀️ The Sun Market only opens at NOON, when the sun is highest (and hottest!). Come back then — and be quick, it doesn't stay open long.") };
    const mk = market();
    if (st.i === 0) return { label: `🍬 buy cactus candy from Pricklepaw · 15 coins (${mk.candy} left today)`, act: () => {
      if (mk.candy <= 0) return say("“All sold out today, dearie! Come back tomorrow — EARLY.”");
      if (coins() < 15) return say("You need 15 coins.");
      pay(-15);
      mk.candy--;
      s.candy++;
      commit();
      say(`🍬 Cactus candy! (you have ${s.candy}) Tamsin the weaver goes wild for it…`);
    } };
    if (st.i === 1) return { label: `🧣 trade 2 cactus candy for a sand-silk scarf (Tamsin · ${mk.scarf} left today)`, act: () => {
      if (mk.scarf <= 0) return say("“No more scarves today — my loom needs a rest!”");
      if (s.candy < 2) return say("“TWO cactus candies, sweetheart. Pricklepaw sells them.”");
      s.candy -= 2;
      mk.scarf--;
      s.scarf++;
      own("sandscarf");
      commit();
      chime();
      say(`🧣 A sand-silk scarf! While you have one, the sun heats you up much more slowly. (you have ${s.scarf})`);
    } };
    if (st.i === 2) {
      if (s.beads >= 3 && s.stones >= 1 && !s.lens) return { label: "🔍 have Zahra grind a SUN LENS · 3 sun-glass beads + 1 sunstone", act: () => {
        s.beads -= 3;
        s.stones -= 1;
        s.lens = true;
        commit();
        chime();
        say("🔍 Zahra melts the beads around your sunstone and polishes it into a SUN LENS. “The old vault under the Mesa had a lock shaped just like this,” she says.");
      } };
      if (s.scarf > 0) return { label: `🔮 trade a sand-silk scarf for 3 sun-glass beads (Zahra)${s.scarf === 1 ? " — your ONLY scarf!" : ""}`, act: () => {
        s.scarf--;
        s.beads += 3;
        commit();
        say(`🔮 “For my daughter — she's been begging for one!” Zahra gives you 3 sun-glass beads. (${s.beads} beads)`);
      } };
      if (s.stones > 0) return { label: `💎 sell a sunstone to Zahra · 25 coins (${s.stones})`, act: () => {
        s.stones--;
        pay(25);
        commit();
        say("💎 Sold! +25 coins.");
      } };
      return { label: "talk to Zahra (glass-maker)", act: () => say("“Sun-glass beads? Only for TRADE, love — bring me a sand-silk scarf. And with three beads and a real sunstone I can grind you a Sun Lens.”") };
    }
    // Rasp's table — choose the stone nearest you
    if (!mk.rasp) return { label: "Rasp's empty table", act: () => say("Rasp packed up and scarpered. (Serves you right for trusting him!)") };
    let k = 0, bd = 1e9;
    M.rasp.forEach((q, i) => {
      const d = Math.hypot(p.x - q.position.x, p.z - q.position.z);
      if (d < bd) (bd = d), (k = i);
    });
    const names = ["left", "middle", "right"];
    return { label: `💎 buy the ${names[k]} sunstone from Rasp · 40 coins (look CLOSELY…)`, act: () => {
      if (coins() < 40) return say("You need 40 coins.");
      pay(-40);
      mk.rasp = false;
      if (k === mk.real) {
        s.stones++;
        commit();
        chime();
        say(`💎 It flickers warm in your paw — a REAL sunstone! Rasp scowls and packs up early. (you have ${s.stones})`);
      } else {
        commit();
        tone(150, 0.5, 0.2, "square");
        say("😾 You hold it up to the light… it's PAINTED GLASS! And Rasp is already gone. (Real sunstones flicker inside. Fakes are a little redder and just… sit there.)");
      }
    } };
  }

  // ---------------------------------------------------------------- 🏜️ sand-skimmer races
  let race = null;
  const CUPS = [{ name: "Bronze", speed: 13.5, prize: 30 }, { name: "Silver", speed: 15.5, prize: 60 }, { name: "Gold", speed: 17.5, prize: 100 }];
  const LOOP = (() => {
    const F = RACE.fast, cum = [0];
    for (let i = 1; i <= F.length; i++) cum.push(cum[i - 1] + Math.hypot(F[i % F.length].x - F[i - 1].x, F[i % F.length].z - F[i - 1].z));
    return { F, cum, L: cum[F.length] };
  })();
  function loopAt(d) {
    const L = LOOP;
    d = ((d % L.L) + L.L) % L.L;
    let i = 1;
    while (i < L.cum.length - 1 && L.cum[i] < d) i++;
    const k = (d - L.cum[i - 1]) / (L.cum[i] - L.cum[i - 1]);
    const a = L.F[i - 1], b = L.F[i % L.F.length];
    return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: Math.atan2(b.x - a.x, b.z - a.z) };
  }
  function boardMesh(col) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 2.2), new THREE.MeshStandardMaterial({ color: col, flatShading: true }));
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 3), new THREE.MeshStandardMaterial({ color: 0xfff0d0, flatShading: true, side: THREE.DoubleSide }));
    sail.scale.z = 0.1;
    sail.position.set(0, 1.4, -0.3);
    g.add(b, sail);
    return g;
  }
  function startRace(Z) {
    const s = S();
    const cup = CUPS[s.streak % 3];
    const start = RACE.cps[0], nxt = RACE.cps[1];
    ctx.placePlayer(start.x, start.z, Math.atan2(nxt.x - start.x, nxt.z - start.z));
    const rivals = [0xe85a4a, 0x3aa0b8, 0x8a4ab8].map((c, i) => {
      const g = new THREE.Group();
      const m = buildThistle({ tunicColor: c, hoodColor: 0xf6e4c8, pack: false });
      m.position.y = 0.1;
      g.add(boardMesh(c), m);
      Z.group.add(g);
      return { g, d: -2 - i * 2.5, v: cup.speed * (0.95 + i * 0.04), done: false };
    });
    const board = boardMesh(0xd9a441);
    Z.group.add(board);
    const n = 300, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([(Math.random() - 0.5) * 30, Math.random() * 8, (Math.random() - 0.5) * 30], i * 3);
    const storm = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(arr, 3)), new THREE.PointsMaterial({ color: 0xd9a46a, size: 0.5, transparent: true, opacity: 0.85, depthWrite: false }));
    storm.visible = false;
    Z.group.add(storm);
    race = { Z, cup, rivals, board, storm, speed: 0, lap: 0, next: 1, bump: 0, t: 0, go: 3 };
    camPos.set(0, 0, 0);
    ctx.setFlight(raceStep);
    ctx.setFlightCam(chaseCam);
    say(`🏜️ The ${cup.name} Cup! 3 laps round the flags. W to go · A/D to steer. The darker PACKED sand is fast — soft sand is slow. Watch out, they bump! And on the last lap… a sandstorm.`);
  }
  function endRace(win) {
    if (!race) return;
    const R = race, s = S();
    race = null;
    ctx.setFlight(null);
    ctx.setFlightCam(null);
    bigPrompt(null);
    for (const r of R.rivals) R.Z.group.remove(r.g);
    R.Z.group.remove(R.board, R.storm);
    for (const f of R.Z.mesa.flags) f.visible = false;
    if (win === null) return; // (fainted / left)
    if (win) {
      pay(R.cup.prize);
      s.streak++;
      chime();
      if (s.streak >= 3) {
        s.streak = 0;
        s.goldSkimmer = true;
        own("goldskimmer");
        pay(200);
        say(`🏆 YOU WIN THE GOLD CUP! Three cups in a ROW! Dusty hands you the GOLDEN SAND-SKIMMER and 200 coins more! (+${R.cup.prize + 200})`);
      } else say(`🏆 You win the ${R.cup.name} Cup! +${R.cup.prize} coins. Next: the ${CUPS[s.streak].name} Cup — win three in a row for the golden skimmer!`);
    } else {
      s.streak = 0;
      say(`💨 Beaten! That's the end of your streak — it's back to the Bronze Cup. (Learn the packed-sand line… and don't get bumped!)`);
    }
    commit();
  }
  function progress(lap, next, x, z) {
    const N = RACE.cps.length;
    const prev = RACE.cps[(next + N - 1) % N], to = RACE.cps[next];
    const seg = Math.hypot(to.x - prev.x, to.z - prev.z) || 1;
    const k = 1 - Math.min(1, Math.hypot(to.x - x, to.z - z) / seg);
    return lap * N + ((next + N - 1) % N || (next === 1 ? 0 : N)) + k;
  }
  function raceStep(dt, keys) {
    const R = race;
    if (!R) return;
    const Z = R.Z, p = me(), rig = ctx.mouseRig, N = RACE.cps.length;
    R.t += dt;
    if (R.go > 0) {
      R.go -= dt;
      bigPrompt(R.go > 0 ? String(Math.ceil(R.go)) : "GO!");
      p.y = Z.height(p.x, p.z) + 0.35;
    } else {
      if (R.go > -1) R.go -= dt;
      else bigPrompt(R.lap === 2 ? "🌪️ SANDSTORM — last lap!" : null);
      const turn = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0);
      rig.rotation.y += turn * 2.0 * dt;
      const fast = packedSand(p.x, p.z);
      const vmax = fast ? 24 : 13;
      if (keys.KeyW || keys.ArrowUp) R.speed = Math.min(vmax + 3, R.speed + 14 * dt);
      else R.speed = Math.max(0, R.speed - 6 * dt);
      if (keys.KeyS || keys.ArrowDown) R.speed = Math.max(0, R.speed - 18 * dt);
      if (R.speed > vmax) R.speed = Math.max(vmax, R.speed - 16 * dt); // (soft sand drags you down)
      p.x += Math.sin(rig.rotation.y) * R.speed * dt;
      p.z += Math.cos(rig.rotation.y) * R.speed * dt;
      p.y = Z.height(p.x, p.z) + 0.35;
      Z.constrain(p);
      // rivals (they know the fast line, and they cut the corners)
      R.bump -= dt;
      for (const r of R.rivals) {
        r.d += r.v * dt * (1 + Math.sin(R.t * 0.7 + r.v) * 0.05);
        const q = loopAt(r.d);
        r.g.position.set(q.x, Z.height(q.x, q.z) + 0.35, q.z);
        r.g.rotation.y = q.yaw;
        if (r.d >= LOOP.L * 3) r.done ||= R.t;
        const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz);
        if (d < 1.8 && R.bump <= 0) {
          R.bump = 0.8;
          p.x += (dx / (d || 1)) * 1.3;
          p.z += (dz / (d || 1)) * 1.3;
          R.speed *= 0.55;
          tone(120, 0.2, 0.2, "square");
          bigPrompt("BUMP!");
        }
      }
      // the flags, in order
      const to = RACE.cps[R.next];
      if (Math.hypot(p.x - to.x, p.z - to.z) < 6.5) {
        tone(880, 0.1);
        if (R.next === 0) {
          R.lap++;
          if (R.lap >= 3) {
            const beaten = R.rivals.some((r) => r.done);
            return endRace(!beaten);
          }
        }
        R.next = (R.next + 1) % N;
      }
    }
    R.board.position.set(p.x, p.y - 0.3, p.z);
    R.board.rotation.y = rig.rotation.y;
    R.storm.visible = R.lap === 2;
    if (R.storm.visible) {
      R.storm.position.set(p.x, p.y - 1, p.z);
      R.storm.rotation.y += dt * 2;
    }
    Z.mesa.flags.forEach((f, i) => {
      const d = Math.hypot(p.x - RACE.cps[i].x, p.z - RACE.cps[i].z);
      f.visible = R.lap < 2 || d < 15;
      f.scale.setScalar(i === R.next ? 1.5 : 1);
    });
    const mine = progress(R.lap, R.next, p.x, p.z);
    const place = 1 + R.rivals.filter((r) => r.d / LOOP.L * N > mine).length;
    hudSet(`🏜️ ${R.cup.name} Cup · lap ${Math.min(3, R.lap + 1)}/3<br>🏁 place: ${place}/4 · ${packedSand(p.x, p.z) ? "⚡ packed sand" : "soft sand"}<br>🔥 heat ${bar(heat / 100, "#ff7a3a")}`);
  }

  // ---------------------------------------------------------------- E (everything up on and around the Mesa)
  function interact(Z) {
    if (!Z) return null;
    if (Z.id === "sunmine") return mineInteract(Z);
    if (Z.id !== "sunrise" || !Z.mesa) return null;
    const s = S(), M = Z.mesa, p = me();
    if (race) return { label: "give up the race", act: () => endRace(false) };
    if (glide) return null;
    const top = onTop();
    const ground = (x, z, r) => flat(x, z, r) && !top && p.y < Z.height(x, z) + 1.5;
    // 🧺 the rope lift
    if (s.gate && ground(SPOTS.liftBase.x, SPOTS.liftBase.z, 2.6)) return { label: "🧺 ride the rope lift up to the Sun Gate", act: () => fadeThrough(() => ctx.placePlayer(SPOTS.liftTop.x, SPOTS.liftTop.z, A_ROAD + Math.PI), 0.8) };
    if (s.gate && top && flat(SPOTS.liftTop.x, SPOTS.liftTop.z, 2.2)) return { label: "🧺 ride the rope lift down to the road", act: () => fadeThrough(() => ctx.placePlayer(SPOTS.liftBase.x, SPOTS.liftBase.z, A_ROAD), 0.8) };
    // ☀️ the gatekeeper opens the gate for whoever made the climb
    if (top && !s.gate && flat(SPOTS.keeper.x, SPOTS.keeper.z, 2.4)) return { label: "talk to the old gatekeeper", act: () => openGate(Z) };
    // 🦊 feeding the fox
    if (s.fed < 3 && ground(SPOTS.foxStone.x, SPOTS.foxStone.z, 2.4)) {
      if (fox.stoneFruit) return { label: "(a prickly pear is waiting on the stone)", act: () => say("Back right off — she won't come down while you're close.") };
      if (s.fruit > 0) return { label: "🌵 leave the prickly pear on the flat stone for the fox", act: () => {
        s.fruit = 0;
        fox.stoneFruit = true;
        commit();
        say("You set the prickly pear on the flat stone. Now back WELL away and let her come…");
      } };
      return { label: "a flat stone (the fox watches it…)", act: () => say("The fox watches you from her rock. She looks hungry — and there are prickly pears on the cacti out on the Flats…") };
    }
    // 🌵 picking prickly pears
    for (const c of M.cacti) {
      if (!ground(c.x, c.z, 2.3) || c.regrow > 0) continue;
      return { label: "🌵 pick a prickly pear", act: () => {
        if (s.fruit > 0) return say("Ow! They're SPIKY — you can only carry one at a time.");
        s.fruit = 1;
        c.regrow = 90;
        c.fruit.visible = false;
        commit();
        say(s.fed < 3 ? "🌵 A ripe prickly pear! The fox would love this…" : "🌵 A ripe prickly pear. (Juicy!)");
      } };
    }
    // 💧 refill the flask
    if ((ground(SPOTS.spring.x + 1.2, SPOTS.spring.z + 0.4, 2.6) || (top && flat(SPOTS.well.x, SPOTS.well.z, 2.6))) && s.sips < 3) return { label: "💧 refill your water flask", act: () => {
      s.sips = 3;
      commit();
      tone(600, 0.3);
      say("💧 Flask full — 3 sips.");
    } };
    // 🪂 Saffi, the pad and the ledges
    if (top && flat(SPOTS.saffi.x, SPOTS.saffi.z, 2.2)) {
      if (!s.glider) return { label: "🪂 buy a leaf-glider from Saffi · 80 coins", act: () => {
        if (coins() < 80) return say("“Eighty coins, little one. Best leaves in the desert!”");
        pay(-80);
        s.glider = true;
        own("leafglider");
        commit();
        chime();
        say("🪂 A LEAF-GLIDER! “Jump from my launch pad. The thermals — those shimmering columns — lift you, but each one only rises at its own hour, when the sun bakes its rock. Chain them to reach the high ledges. Circle INSIDE them!”");
      } };
      return { label: "talk to Saffi", act: () => say(s.gmap ? "“You found the old glider map! So you know: the thermals only line up around NOON. That's when the highest ledge can be reached.”" : "“The best ledges need three or four thermals in a row. There's an old glider map on one of the towers that tells you WHEN each thermal blows…”") };
    }
    if (s.glider && ((top && flat(GLIDE_PAD.x, GLIDE_PAD.z, 2.4)) || BUTTES.some((b) => flat(b.x, b.z, b.rad) && p.y > b.top - 0.3))) {
      const b = BUTTES.find((q) => flat(q.x, q.z, 1.6) && p.y > q.top - 0.3 && !s.prize[q.prize]);
      if (b) return { label: "🧰 open the chest on the ledge", act: () => butteGift(b) };
      return { label: "🪂 launch the leaf-glider", act: () => startGlide(Z) };
    }
    {
      const b = BUTTES.find((q) => flat(q.x, q.z, 1.6) && p.y > q.top - 0.3 && !s.prize[q.prize]);
      if (b) return { label: "🧰 open the chest on the ledge", act: () => butteGift(b) };
    }
    // ⛏️ the mine head
    if (top && s.gate && flat(SPOTS.mine.x, SPOTS.mine.z, 2.4)) return { label: "⛏️ climb down into the Sunstone Mines", act: () => fadeThrough(() => {
      ctx.goCity("sunmine");
      const e = MINE.rooms.E0;
      ctx.placePlayer(e.x, e.z - 2, Math.PI);
    }, 0.8) };
    // 🛍️ the market
    const mk = marketInteract(Z);
    if (mk) return mk;
    // 🏜️ Dusty
    if (awake() && ground(SPOTS.dusty.x, SPOTS.dusty.z, 2.6)) return { label: `🏜️ race the sand-skimmers · the ${CUPS[s.streak % 3].name} Cup${s.goldSkimmer ? " (🏆 golden skimmer won!)" : ""}`, act: () => startRace(Z) };
    // 🏛️ the vault
    if (ground(SPOTS.vault.x, SPOTS.vault.z, 3.4)) {
      if (s.vault) return { label: "the Sunstone Vault (empty now)", act: () => say("The vault stands open and empty — its treasure is yours.") };
      const ok = s.mineMap && s.ledgeKey && s.lens;
      if (ok) return { label: "🏛️ open the Sunstone Vault (🗺️ map · 🗝️ key · 🔍 lens)", act: () => openVault(Z) };
      return { label: "🏛️ the Sunstone Vault (sealed)", act: () => say(`A great sealed door in the cliff, with three strange locks: a map-shaped slot ${s.mineMap ? "✔" : "✖"}, a keyhole ${s.ledgeKey ? "✔" : "✖"} and a round glass socket ${s.lens ? "✔" : "✖"}. (Maps hide in deep mines… keys on high ledges… and lenses are ground at the Sun Market.)`) };
    }
    return null;
  }
  function butteGift(b) {
    const s = S();
    s.prize[b.prize] = true;
    if (b.prize === "stones2") (s.stones += 2), say(`💎 Two sunstones! (you have ${s.stones})`);
    if (b.prize === "stones3") (s.stones += 3), say(`💎 Three sunstones! (you have ${s.stones})`);
    if (b.prize === "map") (s.gmap = true), say("📜 An OLD GLIDER MAP! It shows when each thermal blows: 1️⃣ morning to just past noon · 2️⃣ late morning to afternoon · 3️⃣ noon to late afternoon · 4️⃣ morning to just past noon. They ALL blow together only around NOON.");
    if (b.prize === "key") (s.ledgeKey = true), say("🗝️ The LEDGE KEY — heavy, golden, shaped like a sunbeam. It belongs to the Sunstone Vault in the foot of the cliff!");
    commit();
    chime();
  }
  function openVault(Z) {
    const s = S(), M = Z.mesa, v = SPOTS.vault;
    const out = { x: Math.sin(A_ROAD - 0.42), z: Math.cos(A_ROAD - 0.42) };
    const y = Z.height(v.x + out.x * 3, v.z + out.z * 3);
    const cam = [v.x + out.x * 9, y + 3, v.z + out.z * 9], look = [v.x, y + 2, v.z];
    s.vault = true;
    commit();
    playCutscene([
      { dur: 3.6, from: cam, look, text: "You lay the old mine map in its slot. You turn the ledge key. You set the sun lens in its socket… and sunlight pours through the lens, straight into the door.",
        run: () => M.sockets.forEach((q) => q.material.emissive?.setHex(0xffaa00)) },
      { dur: 4, from: cam, look, text: "With a long, deep GROAN, the stone slab sinks into the sand — and golden light spills out of the dark.",
        update: (k) => {
          M.vaultDoor.position.y = 2.1 - 4.4 * Math.min(1, k * 1.3);
          M.vaultGlow.material.opacity = Math.min(0.9, k);
        } },
      { dur: 4.6, from: cam, look, who: "☀️ THE SUNSTONE VAULT", text: "Inside, on a pedestal, sits a sunstone as big as your head — glowing like a little sun. The HEART OF THE MESA.\n🪙 500 · ☀️ The Heart of the Mesa",
        end: () => {
          pay(500);
          own("mesaheart");
          chime();
          say("☀️ The HEART OF THE MESA is yours — and 500 coins! (You've mastered the mines, the thermals AND the market. Not many mice ever do.)");
        } },
    ]);
  }

  // ---------------------------------------------------------------- each frame
  let wasHere = false, toldCliff = false;
  function update(dt, Z) {
    if (wantGate && !ctx.playing()) {
      wantGate = false;
      setTimeout(() => window.__wwMesa.toGate(), 1200);
    }
    const here = Z?.id;
    if (here !== "sunrise" && here !== "sunmine") {
      if (wasHere) {
        endGlide(false);
        endRace(null);
        endCart(false);
        trip = null;
        hudSet(null);
        bigPrompt(null);
      }
      wasHere = false;
      return;
    }
    wasHere = true;
    const s = S();
    if (here === "sunmine") {
      updateMine(Z, dt);
      heat = 0;
      return;
    }
    if (trip) trip = null;
    if (!Z.mesa) return;
    const t = performance.now() / 1000;
    const p = me();
    for (const c of Z.mesa.cacti) {
      if (c.regrow > 0 && (c.regrow -= dt) <= 0) c.fruit.visible = true;
    }
    {
      // 👀 climbing the crack: the rock around it turns see-through
      const k = inSlot(p.x, p.z) || (mesaDist(p.x, p.z) < RC + 3 && p.y < TOP - 0.25 && p.y > Z.mesa.ledges[0].y - 0.3) ? 0.28 : 1;
      for (const m of Z.mesa.see) {
        if (m.userData.seeK === k) continue;
        m.userData.seeK = k;
        if (!m.userData.own) (m.material = m.material.clone()), (m.userData.own = true);
        m.material.transparent = k < 1;
        m.material.opacity = k;
        m.material.depthWrite = k === 1;
        m.material.needsUpdate = true;
      }
    }
    updateGate(Z);
    updateThermals(Z);
    updateMarket(Z, t);
    if (ctx.playing()) return;
    updateFox(Z, dt);
    updateClimb(Z, dt);
    if (!toldCliff && !s.climbed && flat(SPOTS.roadEnd.x, SPOTS.roadEnd.z, 9) && !onTop()) {
      toldCliff = true;
      say(s.fed < 3 ? "The road ends at a SHEER red cliff — no stairs, no rope, nothing. Way up top, the dark Sunstone Mesa sleeps. On the rocks nearby, a little desert fox watches you… she looks hungry." : "The road ends at the cliff. Your fox friend knows the way up…");
    }
    const hot = updateHeat(Z, dt);
    if (race) return; // (the race has its own card)
    if (hot) {
      const extra = [];
      if (s.fruit) extra.push("🌵 prickly pear");
      if (s.scarf) extra.push("🧣");
      if (s.gmap && glide) extra.push(`🌬️ ${THERMALS.map((q, i) => (thermalOn(q) ? i + 1 : null)).filter(Boolean).join(" ") || "none"} blowing`);
      hudSet(`🔥 heat ${bar(heat / 100, heat > 75 ? "#ff3a2a" : "#ff9a3a")}<br>💧 water: ${"💧".repeat(s.sips) || "empty!"}${extra.length ? "<br>" + extra.join(" · ") : ""}`);
    } else hudSet(null);
    void p;
  }
  function panel() {
    const s = S();
    if (s.gate) return "";
    const step = s.climbed ? "☀️ Talk to the old gatekeeper by the Sun Gate" : s.foxLed ? "🧗 Climb the crack in the cliff" : s.fed > 0 ? `🦊 Feed the shy fox prickly pears (${s.fed}/3)` : "🏜️ Cross the Scorch Flats to the Mesa's cliffs";
    return `<div class="kit">☀️ Sunstone Mesa: ${step}</div>`;
  }
  // (dev) __wwMesa.toGate() → stand in front of the Sun Gate, as if you'd just made the climb
  window.__wwMesa = {
    toGate() {
      const s = S();
      s.climbed = s.foxLed = true;
      s.fed = Math.max(3, s.fed || 0);
      commit();
      const go = () => {
        const q = at(A_ROAD + 0.12, 31.6);
        ctx.placePlayer(q.x, q.z, Math.atan2(SPOTS.gate.x - q.x, SPOTS.gate.z - q.z)); // (facing the gate)
      };
      if (ctx.city()?.id !== "sunrise") {
        ctx.goCity("sunrise");
        setTimeout(go, 300);
      } else go();
      return "☀️ at the Sun Gate";
    },
    state: () => S(),
  };
  return { interact, drink, update, panel };
}
