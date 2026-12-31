// ------------------------------------------------------------
//  ☀️  SUN-SHARD TRIALS — every sun-shard in the Sunrise Lands is sealed,
//  and each city seals its shards its OWN way. You break the seal right
//  there in the world, around the shard itself (phase18.js starts them):
//    🪸 Coral Spire   — a glowing shard-fish swallowed it: chase it, catch it 3×
//    ☀️ Sunstone Mesa — turn the sun-mirrors until every beam hits the shard
//                       (each mirror nudges its neighbour too!)
//    🎋 Whisperwood   — the bamboo chimes play a tune: ring it back in order
//    🍄 Glimmerfen    — light every mushroom round the shard (each one flips
//                       its neighbours)
//    🏰 Skyhold       — the shard is cold: race the wind to gather its
//                       scattered sun-sparks before time runs out
//  Later shards in a city are harder (faster fish, longer tunes…).
// ------------------------------------------------------------
import * as THREE from "three";
import { glowTexture } from "./phase2.js";

const glow = (c, s, op = 0.85) => {
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
  h.scale.setScalar(s);
  return h;
};
const mat = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.6 });

// a little tone for the chimes (and the seals breaking)
let actx = null;
function tone(freq, dur = 0.35, vol = 0.18) {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start();
    o.stop(actx.currentTime + dur);
  } catch {}
}

// the trial's little progress card (top of the screen)
let hud = null;
function hudSet(html) {
  if (!html) {
    if (hud) hud.remove();
    hud = null;
    return;
  }
  if (!hud) {
    hud = document.createElement("div");
    hud.style.cssText = "position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:40;background:rgba(40,24,8,.88);color:#ffe9b0;border:2px solid #ffb84a;border-radius:12px;padding:7px 16px;font:600 15px system-ui;text-align:center;pointer-events:none;box-shadow:0 0 14px rgba(255,170,60,.5)";
    document.body.appendChild(hud);
  }
  hud.innerHTML = html;
}

export const TRIAL_INFO = {
  coral: { icon: "🐟", name: "the Shard-Fish", how: "A glowing fish swallowed the shard! Chase it and press E when you're close — catch it 3 times." },
  mesa: { icon: "🪞", name: "the Sun-Mirrors", how: "Turn the mirrors (E) until every beam shines on the shard. Careful — each mirror turns its neighbour too!" },
  bamboo: { icon: "🎐", name: "the Bamboo Chimes", how: "Listen as the chimes play a tune, then ring them back in the same order (E)." },
  fen: { icon: "🍄", name: "the Glimmer-Mushrooms", how: "Light EVERY mushroom round the shard (E). Each one you touch flips its neighbours too." },
  sky: { icon: "✨", name: "the Sun-Sparks", how: "The shard has gone cold! Run through all its scattered sun-sparks before time runs out." },
};

/**
 * Start a trial. → { update(dt, me), interactable(me), cancel() }
 *   Z: the Sunrise zone · city: SUNRISE city · shard: {x,z} · level: 0–2
 *   onWin(): the seal is broken · say(msg): a message line
 */
export function startTrial({ Z, city, shard, level, onWin, say }) {
  const G = new THREE.Group();
  Z.group.add(G);
  const H = (x, z) => Z.height(x, z);
  const ring = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => {
    const a = a0 + (i / n) * Math.PI * 2;
    const x = shard.x + Math.cos(a) * r, z = shard.z + Math.sin(a) * r;
    return { x, z, y: H(x, z), a };
  });
  const dist = (me, p) => Math.hypot(me.x - p.x, me.z - p.z);
  let over = false;
  const info = TRIAL_INFO[city.key];
  function finish() {
    over = true;
    hudSet(null);
    G.parent && G.parent.remove(G);
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.4), i * 110));
    onWin();
  }
  function cancel() {
    over = true;
    hudSet(null);
    G.parent && G.parent.remove(G);
  }
  say(`${info.icon} ${city.name} sealed this shard with ${info.name}. ${info.how}`);

  // ---------------------------------------------------------------- 🪸 the shard-fish
  if (city.key === "coral") {
    const fish = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), mat(0xff8a9a, 0.6));
    body.scale.set(1.5, 0.8, 0.8);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.6, 6), mat(0xff6a7a, 0.6));
    tail.rotation.z = Math.PI / 2;
    tail.position.x = -0.85;
    fish.add(body, tail, glow(0xffd84a, 2.2));
    G.add(fish);
    let caught = 0, a = 0, cool = 0;
    const speed = [0.55, 0.7, 0.85][level]; // (radians a second — later shards swim faster)
    const R = () => 6 + Math.sin(a * 0.7) * 2.5; // (it weaves in and out)
    const pos = () => ({ x: shard.x + Math.cos(a) * R(), z: shard.z + Math.sin(a) * R() });
    const show = () => hudSet(`🐟 Catch the Shard-Fish — ${caught}/3`);
    show();
    return {
      update(dt) {
        if (over) return;
        cool -= dt;
        a += dt * speed * (1 + caught * 0.25);
        const p = pos();
        fish.position.set(p.x, H(p.x, p.z) + 0.6 + Math.abs(Math.sin(a * 4)) * 0.4, p.z);
        fish.rotation.y = -Math.atan2(Math.cos(a), -Math.sin(a)); // (nose along the way it swims)
        tail.rotation.y = Math.sin(a * 20) * 0.5;
      },
      interactable(me) {
        if (over || cool > 0) return null;
        const p = pos();
        if (dist(me, p) > 1.9) return null;
        return { label: "grab the Shard-Fish! 🐟", act: () => {
          caught++;
          cool = 0.6;
          tone(500 + caught * 120);
          if (caught >= 3) return finish();
          a += Math.PI * 0.8; // (it wriggles free and darts off)
          say(caught === 1 ? "🐟 Got it — it wriggled free! Again!" : "🐟 Nearly! Once more!");
          show();
        } };
      },
      cancel,
    };
  }

  // ---------------------------------------------------------------- ☀️ the sun-mirrors
  if (city.key === "mesa") {
    const N = 3 + level; // 3, 4, 5 mirrors
    const spots = ring(N, 5.5, 0.4);
    // start solved, then scramble with real moves (so it can always be solved)
    const turn = spots.map(() => 0);
    const press = (i, d = 1) => { turn[i] = (turn[i] + d) % 4; turn[(i + 1) % N] = (turn[(i + 1) % N] + d) % 4; };
    do { for (let k = 0; k < 4 + level * 2; k++) press(Math.floor(Math.random() * N)); } while (turn.every((t) => t === 0));
    const mirrors = spots.map((p) => {
      const g = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.2, 6), mat(0x8a5a3a));
      post.position.y = 0.6;
      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.12), mat(0xffd27a, 0.25));
      pane.position.y = 1.5;
      g.add(post, pane);
      g.position.set(p.x, p.y, p.z);
      const len = Math.hypot(shard.x - p.x, shard.z - p.z);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len, 6), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
      beam.rotation.z = Math.PI / 2;
      const bg = new THREE.Group();
      bg.add(beam);
      beam.position.x = len / 2;
      bg.position.set(p.x, p.y + 1.5, p.z);
      bg.rotation.y = -Math.atan2(shard.z - p.z, shard.x - p.x);
      G.add(g, bg);
      return { g, pane, bg, face: Math.atan2(shard.x - p.x, shard.z - p.z) };
    });
    const show = () => hudSet(`🪞 Sun-Mirrors — ${turn.filter((t) => t === 0).length}/${N} shining on the shard`);
    show();
    return {
      update(dt) {
        if (over) return;
        mirrors.forEach((m, i) => {
          const want = m.face + turn[i] * (Math.PI / 2);
          m.g.rotation.y += (want - m.g.rotation.y) * Math.min(1, dt * 8);
          m.bg.visible = turn[i] === 0;
          m.pane.material.emissiveIntensity = turn[i] === 0 ? 0.9 : 0.15;
        });
      },
      interactable(me) {
        if (over) return null;
        const i = spots.findIndex((p) => dist(me, p) < 1.8);
        if (i < 0) return null;
        return { label: "turn the sun-mirror 🪞", act: () => {
          press(i);
          tone(330 + i * 60, 0.2);
          if (turn.every((t) => t === 0)) return finish();
          show();
        } };
      },
      cancel,
    };
  }

  // ---------------------------------------------------------------- 🎋 the bamboo chimes
  if (city.key === "bamboo") {
    const NOTES = [392, 494, 587, 698];
    const spots = ring(4, 5, Math.PI / 4);
    const chimes = spots.map((p, i) => {
      const g = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3, 6), mat(0x6a9a4a));
      pole.position.y = 1.5;
      const tubes = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1 - i * 0.12, 8), mat(0xc8e8a0, 0.1));
      tubes.position.set(0.35, 2.2, 0);
      const halo = glow(0xaaff7a, 2.4, 0);
      halo.position.set(0.35, 2.2, 0);
      g.add(pole, tubes, halo);
      g.position.set(p.x, p.y, p.z);
      G.add(g);
      return { tubes, halo, lit: 0 };
    });
    const len = 4 + level; // 4, 5, 6 notes
    let tune = [], at = 0, playing = 0, playT = 0;
    const ring1 = (i) => { chimes[i].lit = 0.5; tone(NOTES[i], 0.5); };
    function newTune() {
      tune = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
      at = 0;
      playing = 1;
      playT = 1.2; // (a breath before it starts)
      hudSet(`🎐 Listen to the chimes…`);
    }
    newTune();
    return {
      update(dt) {
        if (over) return;
        for (const c of chimes) {
          c.lit = Math.max(0, c.lit - dt);
          c.halo.material.opacity = c.lit * 1.6;
          c.tubes.rotation.z = Math.sin(performance.now() / 90) * c.lit * 0.6;
        }
        if (playing) {
          playT -= dt;
          if (playT <= 0) {
            if (playing > tune.length) {
              playing = 0;
              hudSet(`🎐 Your turn! Ring the tune back — 0/${len}`);
              return;
            }
            ring1(tune[playing - 1]);
            playing++;
            playT = 0.75;
          }
        }
      },
      interactable(me) {
        if (over || playing) return null;
        const i = spots.findIndex((p) => dist(me, p) < 1.8);
        if (i < 0) return null;
        return { label: "ring the bamboo chime 🎐", act: () => {
          ring1(i);
          if (tune[at] !== i) {
            say("🎐 Wrong chime — the tune slips away. Listen again!");
            tone(150, 0.5);
            return newTune();
          }
          at++;
          if (at >= tune.length) return finish();
          hudSet(`🎐 Your turn! Ring the tune back — ${at}/${len}`);
        } };
      },
      cancel,
    };
  }

  // ---------------------------------------------------------------- 🍄 the glimmer-mushrooms
  if (city.key === "fen") {
    const N = 5 + level; // 5, 6, 7 mushrooms
    const spots = ring(N, 5.2, 0.2);
    const on = spots.map(() => true);
    const flip = (i) => [i - 1, i, i + 1].forEach((k) => { k = (k + N) % N; on[k] = !on[k]; });
    do { for (let k = 0; k < 3 + level; k++) flip(Math.floor(Math.random() * N)); } while (on.every(Boolean));
    const shrooms = spots.map((p) => {
      const g = new THREE.Group();
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.9, 8), mat(0xe8e0d0));
      stem.position.y = 0.45;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x8affd8, 0));
      cap.position.y = 0.85;
      const halo = glow(0x8affd8, 2.6, 0);
      halo.position.y = 1.1;
      g.add(stem, cap, halo);
      g.position.set(p.x, p.y, p.z);
      G.add(g);
      return { cap, halo };
    });
    const show = () => hudSet(`🍄 Glimmer-Mushrooms — ${on.filter(Boolean).length}/${N} glowing`);
    show();
    return {
      update() {
        if (over) return;
        shrooms.forEach((m, i) => {
          m.cap.material.emissiveIntensity = on[i] ? 1.2 : 0;
          m.cap.material.color.setHex(on[i] ? 0x8affd8 : 0x3a5a52);
          m.halo.material.opacity = on[i] ? 0.6 : 0;
        });
      },
      interactable(me) {
        if (over) return null;
        const i = spots.findIndex((p) => dist(me, p) < 1.6);
        if (i < 0) return null;
        return { label: "tap the glimmer-mushroom 🍄", act: () => {
          flip(i);
          tone(on[i] ? 660 : 440, 0.25);
          if (on.every(Boolean)) return finish();
          show();
        } };
      },
      cancel,
    };
  }

  // ---------------------------------------------------------------- 🏰 the sun-sparks
  {
    const N = 6 + level * 2; // 6, 8, 10 sparks
    const TIME = 40;
    const sparks = Array.from({ length: N }, (_, i) => {
      const a = i * 2.39996 + Math.random();
      const r = 4 + ((i * 37) % 9) + Math.random() * 3;
      let x = shard.x + Math.cos(a) * r, z = shard.z + Math.sin(a) * r;
      // (on Skyhold's plateau: keep them on the top, never out over the drop)
      const dc = Math.hypot(x - city.x, z - city.z);
      if (dc > city.r - 2) { const k = (city.r - 2) / dc; x = city.x + (x - city.x) * k; z = city.z + (z - city.z) * k; }
      const s = glow(0xffd84a, 1.6);
      s.position.set(x, H(x, z) + 0.8, z);
      G.add(s);
      return { s, x, z, got: false };
    });
    let left = TIME, n = 0, started = false;
    const reset = () => { left = TIME; n = 0; sparks.forEach((p) => { p.got = false; p.s.visible = true; }); };
    return {
      update(dt, me) {
        if (over) return;
        const t = performance.now() / 1000;
        sparks.forEach((p, i) => p.got || (p.s.position.y = H(p.x, p.z) + 0.8 + Math.sin(t * 3 + i) * 0.25));
        for (const p of sparks) {
          if (p.got || dist(me, p) > 1.3) continue;
          p.got = true;
          p.s.visible = false;
          n++;
          started = true;
          tone(600 + n * 50, 0.18);
          if (n >= N) return finish();
        }
        if (started) left -= dt;
        if (left <= 0) {
          say("🌬️ The wind scattered the sparks again — try once more!");
          tone(150, 0.5);
          reset();
          started = false;
        }
        hudSet(`✨ Sun-Sparks — ${n}/${N}${started ? ` · ⏱ ${Math.ceil(left)}s` : " · the clock starts at the first spark"}`);
      },
      interactable() { return null; },
      cancel,
    };
  }
}
