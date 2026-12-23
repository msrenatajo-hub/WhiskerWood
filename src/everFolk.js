// ============================================================
//  🐭 THE FOLK OF EVERBOUGH — mice with lives of their own.
//  Every one has a home, a job, a best friend and a day that follows the
//  game clock (a full day is 15 real minutes):
//
//    🌙 night     asleep at home (you won't find them out)
//    🌅 morning   wake up, stretch, potter about at home
//    🔨 work      walk the bridges to their job and get on with it
//    🥪 lunch     everyone drifts to the Market Circle to eat and chat
//    🔨 afternoon back to work, or an errand somewhere else
//    🌇 evening   a stroll — the docks for the sunset, a chat with a friend
//    🏡 home      walk home, and in they go
//
//  A few keep odd hours (the stargazer works at night, the ferry mouse is
//  up before dawn). They walk the real decks and bridges (a little path
//  graph built from the city itself), stop to chat with friends they
//  meet, and when you press E they'll tell you what they're up to —
//  in their own little chittering voice.
//
//  It also gives life to everyone who stays put (shopkeepers, story
//  folk): they breathe, look about, gesture, and glance at you as you pass.
// ============================================================

import * as THREE from "three";
import { buildThistle } from "./outside.js";

// the places (from everboughWalk.js `visits`: spots you can stand on)
const SPOT = {
  market: [6, 18], library: [-34, -55], highcanopy: [43, -74], leaves: [-103, -38], mill: [-119, 17],
  green: [-6, 79], docks: [68, 109], roots: [-69, 103], dye: [-50, -13], tailor: [53, -40], furnish: [60, -14],
};
const PLACE_NAME = {
  market: "the Market Circle", library: "the Grand Library", highcanopy: "Highcanopy", leaves: "the Learning Leaves", mill: "the Millroot",
  green: "Greenhollow", docks: "Hollowbrook Docks", roots: "the Root Entrance", dye: "the Dye Salon", tailor: "the Tailor's", furnish: "Hearth & Home",
};

// ---- the folk ----
// job: what they DO at work (sets their little work animation)
// day: [wake, work, lunch, back, evening, home] as fractions of the day (0 = midnight)
const NORMAL = [0.26, 0.31, 0.47, 0.54, 0.69, 0.8];
const FOLK = [
  { name: "Hazel Quickpaw", job: "baker's apprentice", act: "sweep", tunic: 0xd8a05a, home: "green", work: "market", errand: "mill", evening: "docks", friend: "Pell Rushwick", day: [0.24, 0.27, 0.47, 0.53, 0.7, 0.8],
    lines: { work: ["Flour everywhere! The morning buns sold out in a blink.", "Shh — the bread's rising. Don't let it hear you."], errand: ["Off to the Millroot for more flour. Tobias always gives me extra."] } },
  { name: "Old Tobias Burr", job: "retired miller", act: "rest", tunic: 0x8a7a5a, home: "mill", work: "mill", errand: "market", evening: "market", friend: "Mabel Crumbsworth", day: [0.27, 0.33, 0.46, 0.55, 0.66, 0.77],
    lines: { work: ["Forty years I turned that wheel. Now I just listen to it.", "Hear that creak? Third spoke. Always the third spoke."], evening: ["Mabel saves me the bench by the fountain. Don't tell her I know."] } },
  { name: "Wren Dapplecoat", job: "scholar", act: "read", tunic: 0x4a6a9a, home: "highcanopy", work: "library", errand: "leaves", evening: "market", friend: "Juniper Ashwhisk", day: NORMAL,
    lines: { work: ["I'm reading every book in the Library. In order. I'm on the B's.", "Did you know the Great Canopy has 4,112 bridges? Probably. I'm still counting."] } },
  { name: "Juniper Ashwhisk", job: "teacher", act: "teach", tunic: 0x9a5aa8, home: "green", work: "leaves", errand: "library", evening: "green", friend: "Wren Dapplecoat", day: [0.25, 0.29, 0.47, 0.53, 0.68, 0.79],
    lines: { work: ["Today's lesson: how to tell a friendly owl from a hungry one. Very important.", "Nib and Pod were late AGAIN. Something about a beetle."] } },
  { name: "Barnaby Thimble", job: "tailor's helper", act: "sew", tunic: 0x5a8a7a, home: "roots", work: "tailor", errand: "dye", evening: "market", friend: "Sorrel Brambleton", day: NORMAL,
    lines: { work: ["Bobbin says a good stitch is invisible. So I'm VERY good. You can't see any of them.", "Measure twice, cut once, lose the thimble three times."] } },
  { name: "Marigold Pennyroyal", job: "stargazer", act: "gaze", tunic: 0x2a2a5a, home: "highcanopy", work: "highcanopy", errand: "library", evening: "highcanopy", friend: "Wren Dapplecoat",
    day: [0.55, 0.62, 0.68, 0.72, 0.78, 0.2], night: true,
    lines: { work: ["The stars come out for whoever's patient. I'm VERY patient.", "There — the Acorn constellation. See its little cap?"], morning: ["*yawn* Is it evening already? Lovely."] } },
  { name: "Pell Rushwick", job: "ferry mouse", act: "row", tunic: 0x3a7a8a, home: "docks", work: "docks", errand: "market", evening: "docks", friend: "Hazel Quickpaw", day: [0.21, 0.24, 0.46, 0.52, 0.66, 0.76],
    lines: { work: ["Up before the sun. The fish are, so I must be.", "The brook's high today. Good for ferrying, bad for hats."] } },
  { name: "Clementine Fuzz", job: "gardener", act: "dig", tunic: 0x6a9a3a, home: "green", work: "green", errand: "furnish", evening: "docks", friend: "Tansy Moss", day: [0.25, 0.28, 0.48, 0.54, 0.7, 0.8],
    lines: { work: ["These radishes are going to be ENORMOUS. Mouse-sized. Maybe bigger.", "Talk to your plants. Mine like gossip best."] } },
  { name: "Sorrel Brambleton", job: "dye mixer", act: "stir", tunic: 0xb84a6a, home: "green", work: "dye", errand: "tailor", evening: "market", friend: "Barnaby Thimble", day: NORMAL,
    lines: { work: ["Elderberry, onion skin, a pinch of moss… that's 'Dusk Plum'.", "My paws have been purple since spring. I've decided it's a look."] } },
  { name: "Cobble Ironclaw", job: "carpenter", act: "hammer", tunic: 0x7a4a2a, home: "mill", work: "furnish", errand: "green", evening: "market", friend: "Old Tobias Burr", day: [0.26, 0.3, 0.47, 0.53, 0.7, 0.81],
    lines: { work: ["Every chair in Everbough, I made. Except the wobbly one. That's Tuft's.", "Measure, saw, sand, sit. That's the whole secret."] } },
  { name: "Tansy Moss", job: "root warden", act: "watch", tunic: 0x4a5a3a, home: "roots", work: "roots", errand: "green", evening: "green", friend: "Clementine Fuzz", day: NORMAL,
    lines: { work: ["I keep an eye on the Root Entrance. Nothing gets past Tansy Moss. Except moths.", "The roots hum when it's about to rain. Listen."] } },
  { name: "Nib", job: "schoolmouse", act: "play", tunic: 0xe86a4a, home: "green", work: "leaves", errand: "market", evening: "market", friend: "Pod", kid: true, day: [0.27, 0.3, 0.46, 0.52, 0.62, 0.74],
    lines: { work: ["School is fine. Recess is BETTER.", "I found a beetle! Don't tell Miss Ashwhisk."], evening: ["Tag! You're it! …no? Okay."] } },
  { name: "Pod", job: "schoolmouse", act: "play", tunic: 0x4ab8e8, home: "green", work: "leaves", errand: "market", evening: "market", friend: "Nib", kid: true, day: [0.27, 0.3, 0.46, 0.52, 0.62, 0.74],
    lines: { work: ["Nib says beetles can't read. I'm teaching one.", "Did you know you're THE Thistle Mosswhisker?! …you probably knew."] } },
  { name: "Mabel Crumbsworth", job: "grandmother", act: "knit", tunic: 0xc8a8d8, home: "green", work: "market", errand: "green", evening: "market", friend: "Old Tobias Burr", day: [0.25, 0.32, 0.47, 0.52, 0.66, 0.76],
    lines: { work: ["I'm knitting a scarf for every mouse in Everbough. I'm on number two hundred and six.", "Sit, dearie. Have you eaten? You look thin."] } },
];
// ---- 💕 sweethearts: who's with whom (every evening they meet at Hollowbrook Docks for the sunset) ----
const LOVE = [
  ["Hazel Quickpaw", "Pell Rushwick", "first date"],
  ["Clementine Fuzz", "Cobble Ironclaw", "going steady"],
  ["Wren Dapplecoat", "Juniper Ashwhisk", "sweethearts"], // (Wren is a he)
  ["Barnaby Thimble", "Sorrel Brambleton", "engaged"],
  ["Old Tobias Burr", "Mabel Crumbsworth", "married"],
];
const LOVE_LINES = {
  "first date": ["It's our FIRST date. Is my fur okay? Don't answer that.", "{love} held my paw. HELD. MY. PAW. 💕", "We've been watching the boats for an hour and I can't think of a single thing to say. It's perfect."],
  "going steady": ["{love} and I come here every evening. It's our spot. 💕", "We traded presents today: a flower from the garden and a little wooden heart. I'm keeping mine forever.", "Shh, the sunset's just starting!"],
  sweethearts: ["{love} is reading me poems about the river. Even the bad ones are good.", "We're sweethearts. Everybody knows. Everybody ALWAYS knew.", "Don't tell anyone, but I'm going to ask {love} to the Lantern Dance."],
  engaged: ["We're getting MARRIED! Look at the ring! 💍", "{love} asked me right here on this dock. I said yes before the question was over.", "The wedding will be under the Heartwood. You're invited, Thistle!"],
  married: ["Fifty years married, and {love} still holds my paw at sunset.", "We had our first date on this very dock. The boards were newer then. So were we.", "The secret to a long marriage? Share your cheese. Always share your cheese."],
};
const COMMON = {
  sleep: ["Zzz…"],
  morning: ["Morning! Best part of the day, before anyone needs anything.", "Just stretching the whiskers. Big day!"],
  commute: ["Can't stop — off to {work}!", "On my way to {work}. Walk with me?"],
  work: ["Busy busy!"],
  lunch: ["Lunch at the Market Circle — everyone comes. Even {friend}, who's ALWAYS late.", "The acorn soup today is perfect. Go on, try some."],
  errand: ["Popping over to {errand} — errands, errands.", "Just a quick errand at {errand}!"],
  evening: ["What a day. I'm meeting {friend} at {evening}.", "Evenings are for slow walks and long chats."],
  home: ["Home to bed. Night night!", "Time to put the kettle on and the paws up."],
  chat: ["Oh, {friend} and I were just catching up. You know how it is!"],
};

// ---- 🗺️ a little path graph over the decks and bridges ----
function buildGraph(bough) {
  const nodes = [];
  for (const d of bough.decks) nodes.push({ x: d.x, z: d.z, deck: d, links: [] });
  const link = (a, b) => {
    if (a === b || a.links.includes(b)) return;
    a.links.push(b);
    b.links.push(a);
  };
  for (let i = 0; i < bough.decks.length; i++)
    for (let j = i + 1; j < bough.decks.length; j++) {
      const a = bough.decks[i], b = bough.decks[j];
      if (Math.hypot(a.x - b.x, a.z - b.z) < a.r + b.r - 0.5 && Math.abs(a.y - b.y) < 1.5) link(nodes[i], nodes[j]);
    }
  for (const br of bough.bridges) {
    const pts = br.points.map((p) => {
      const n = { x: p.x, z: p.z, links: [] };
      nodes.push(n);
      return n;
    });
    for (let k = 1; k < pts.length; k++) link(pts[k - 1], pts[k]);
    for (const end of [pts[0], pts[pts.length - 1]]) {
      let best = null, bd = Infinity;
      for (let i = 0; i < bough.decks.length; i++) {
        const d = bough.decks[i];
        const dist = Math.hypot(end.x - d.x, end.z - d.z) - d.r;
        if (dist < bd) (bd = dist), (best = nodes[i]);
      }
      if (best && bd < 3.5) link(end, best);
    }
  }
  return nodes;
}
function nearestNode(nodes, x, z) {
  let best = null, bd = Infinity;
  for (const n of nodes) {
    const d = n.deck ? Math.max(0, Math.hypot(x - n.x, z - n.z) - n.deck.r) : Math.hypot(x - n.x, z - n.z);
    if (d < bd) (bd = d), (best = n);
  }
  return best;
}
/** A* from one node to another → list of nodes */
function route(a, b) {
  const open = new Set([a]);
  const came = new Map();
  const g = new Map([[a, 0]]);
  const h = (n) => Math.hypot(n.x - b.x, n.z - b.z);
  const f = new Map([[a, h(a)]]);
  while (open.size) {
    let cur = null;
    for (const n of open) if (!cur || f.get(n) < f.get(cur)) cur = n;
    if (cur === b) {
      const out = [cur];
      while (came.has(out[0])) out.unshift(came.get(out[0]));
      return out;
    }
    open.delete(cur);
    for (const nb of cur.links) {
      const t = g.get(cur) + Math.hypot(nb.x - cur.x, nb.z - cur.z);
      if (t < (g.get(nb) ?? Infinity)) {
        came.set(nb, cur);
        g.set(nb, t);
        f.set(nb, t + h(nb));
        open.add(nb);
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------- the folk come to life
export function initEverFolk(group, bough, api) {
  const nodes = buildGraph(bough);
  const cols = bough.solids;
  const floor = (x, z) => bough.floor(x, z);
  const rnd = (n) => {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
  };
  /** a spot to stand near a place (a little apart from everyone else) */
  const standAt = (place, seed) => {
    const [x, z] = SPOT[place];
    for (let k = 0; k < 12; k++) {
      const a = rnd(seed + k) * Math.PI * 2;
      const r = 1.5 + rnd(seed * 3 + k) * 3.5;
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (floor(px, pz) != null) return { x: px, z: pz };
    }
    return { x, z };
  };

  const folk = FOLK.map((f, i) => {
    const m = buildThistle({ tunicColor: f.tunic, hoodColor: f.tunic, pack: !f.kid && i % 3 === 0 });
    m.scale.setScalar(f.kid ? 0.72 : 0.92 + (i % 3) * 0.05);
    m.userData.everFolk = true;
    group.add(m);
    const home = standAt(f.home, i * 7 + 1);
    const p = { ...f, i, m, x: home.x, z: home.z, homeAt: home, path: [], plan: null, place: f.home, pause: 0, talkT: 0, phase: rnd(i) * 10, chatWith: null, stuck: 0, lastD: 0 };
    m.position.set(p.x, floor(p.x, p.z) ?? 0, p.z);
    return p;
  });
  const byName = Object.fromEntries(folk.map((p) => [p.name, p]));
  // 💕 pair up the sweethearts (their evening is always a date at the docks)
  const couples = [];
  for (const [a, b, kind] of LOVE) {
    const A = byName[a], B = byName[b];
    if (!A || !B) continue;
    const c = { a: A, b: B, kind, k: couples.length, spot: null, heart: null, heartT: Math.random() * 3 };
    A.love = B.love = c;
    A.evening = B.evening = "docks";
    couples.push(c);
  }
  /** each couple's own little place at the dock edge, side by side, facing the water */
  function dateSpot(c) {
    if (c.spot) return c.spot;
    const [x0, z0] = SPOT.docks;
    const face = Math.atan2(x0, z0); // (looking out, away from the city — toward the sunset on the water)
    const px = Math.cos(face), pz = -Math.sin(face); // (sideways)
    for (let j = 0; j < 40; j++) {
      const a = c.k * 1.26 + j * 0.53, r = 2.2 + (j % 5) * 1.4 + c.k * 0.4;
      const x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      if (folk.some((o) => o.love && o.love !== c && o.love.spot && Math.hypot(o.love.spot.x - x, o.love.spot.z - z) < 2.2)) continue;
      const A = { x: x + px * 0.21, z: z + pz * 0.21 }, B = { x: x - px * 0.21, z: z - pz * 0.21 };
      if (floor(A.x, A.z) != null && floor(B.x, B.z) != null) return (c.spot = { x, z, face, A, B });
    }
    return (c.spot = { x: x0, z: z0, face, A: { x: x0 + px * 0.21, z: z0 + pz * 0.21 }, B: { x: x0 - px * 0.21, z: z0 - pz * 0.21 } });
  }
  const mySpot = (p) => { const s = dateSpot(p.love); return p.love.a === p ? s.A : s.B; };
  // 💗 a floating heart (or a ring, for the engaged pair) — one per couple, reused
  const heartTex = {};
  function heartSprite(icon) {
    if (!heartTex[icon]) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 64;
      const g = cv.getContext("2d");
      g.font = "48px serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(icon, 32, 36);
      heartTex[icon] = new THREE.CanvasTexture(cv);
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex[icon], transparent: true, depthWrite: false }));
    sp.scale.setScalar(0.45);
    sp.visible = false;
    group.add(sp);
    return sp;
  }

  /** where should they be, and doing what, at this time of day? */
  function planFor(p, dt) {
    const [wake, work, lunch, back, evening, home] = p.day;
    const t = dt;
    const inside = p.night ? t >= home && t < wake : t < wake || t >= home;
    if (inside) return { what: "sleep", place: p.home, hide: true };
    const span = (a, b) => (a <= b ? t >= a && t < b : t >= a || t < b);
    if (span(wake, work)) return { what: "morning", place: p.home };
    if (span(work, lunch)) return { what: "work", place: p.work };
    if (span(lunch, back)) return { what: "lunch", place: "market" };
    if (span(back, evening)) {
      // (the afternoon: back to work, or an errand on some days)
      const day = dayNo;
      return rnd(day * 13 + p.i) < 0.4 ? { what: "errand", place: p.errand } : { what: "work", place: p.work };
    }
    if (span(evening, home)) return { what: "evening", place: p.evening };
    return { what: "home", place: p.home };
  }
  function goTo(p, place, seed, to) {
    const dest = to || (place === p.home ? p.homeAt : standAt(place, seed));
    const a = nearestNode(nodes, p.x, p.z);
    const b = nearestNode(nodes, dest.x, dest.z);
    const r = a && b ? route(a, b) : null;
    // (walk the bridges; across a deck just head straight for the next bridge)
    p.path = (r || []).filter((n, k, arr) => !n.deck || k === 0 || k === arr.length - 1).map((n) => (n.deck ? null : { x: n.x, z: n.z })).filter(Boolean);
    p.path.push(dest);
    p.place = place;
  }

  const tmp = new THREE.Vector3();
  let idleList = [];
  let idleScan = 0;
  let dayNo = Math.floor(Math.random() * 7); // (which days are errand days)
  let lastDT = null;
  function update(dt, dayTime, t, me) {
    if (lastDT != null && dayTime < lastDT - 0.5) dayNo++;
    lastDT = dayTime;
    // 🐭 the folk with lives
    for (const p of folk) {
      const plan = planFor(p, dayTime);
      if (!p.plan) {
        // (the first time you see Everbough, everyone's already where their day has them)
        p.plan = plan;
        const at = plan.what === "evening" && p.love ? mySpot(p) : plan.place === p.home ? p.homeAt : standAt(plan.place, p.i * 31);
        p.x = at.x;
        p.z = at.z;
        p.place = plan.place;
        p.m.position.set(p.x, floor(p.x, p.z) ?? 0, p.z);
      } else if (p.plan.what !== plan.what || p.plan.place !== plan.place) {
        p.plan = plan;
        if (plan.what === "evening" && p.love) goTo(p, plan.place, 0, mySpot(p)); // 💕 off to meet their sweetheart
        else if (plan.place !== p.place || (plan.what === "home" && p.path.length === 0)) goTo(p, plan.place, p.i * 31 + Math.floor(dayTime * 40));
      }
      const u = p.m.userData;
      // asleep at home → tucked away indoors
      const atHome = p.path.length === 0 && p.place === p.home;
      p.m.visible = !(plan.hide && atHome);
      if (!p.m.visible) continue;

      // talking to you: stop, turn, listen
      if (p.talkT > 0) {
        p.talkT -= dt;
        p.m.rotation.y = Math.atan2(me.x - p.x, me.z - p.z);
        pose(p, "talk", t);
        continue;
      }
      // a chat with a friend you've bumped into
      if (p.pause > 0) {
        p.pause -= dt;
        if (p.chatWith) p.m.rotation.y = Math.atan2(p.chatWith.x - p.x, p.chatWith.z - p.z);
        pose(p, "chat", t);
        continue;
      }
      p.chatWith = null;

      if (p.path.length) {
        const w = p.path[0];
        const dx = w.x - p.x, dz = w.z - p.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.5) {
          p.path.shift();
          continue;
        }
        const speed = (p.kid ? 2.6 : 2.0) * (plan.what === "work" && p.place !== p.work ? 1 : 1) * (p.name.startsWith("Old") || p.name.startsWith("Mabel") ? 0.7 : 1);
        const step = Math.min(d, speed * dt);
        tmp.set(p.x + (dx / d) * step, 0, p.z + (dz / d) * step);
        bough.move(tmp, p.x, p.z, cols);
        const moved = Math.hypot(tmp.x - p.x, tmp.z - p.z);
        p.x = tmp.x;
        p.z = tmp.z;
        // (stuck on a railing or a trunk? hop on to the next bit of the path)
        p.stuck = moved < step * 0.3 ? p.stuck + dt : 0;
        if (p.stuck > 1.5) {
          p.x = w.x;
          p.z = w.z;
          p.path.shift();
          p.stuck = 0;
        }
        p.m.rotation.y = Math.atan2(dx, dz);
        p.phase += step * 6.5;
        const y = floor(p.x, p.z) ?? p.m.position.y;
        p.m.position.set(p.x, y, p.z);
        walkPose(p, y);
        // bump into your best friend? stop for a natter
        const fr = byName[p.friend];
        p.chatCool = Math.max(0, (p.chatCool || 0) - dt);
        if (fr && fr.m.visible && !p.chatCool && fr.talkT <= 0 && fr.pause <= 0 && Math.hypot(fr.x - p.x, fr.z - p.z) < 2.6) {
          p.pause = fr.pause = 4 + Math.random() * 4;
          p.chatCool = fr.chatCool = 40; // (one natter per meeting)
          p.chatWith = fr;
          fr.chatWith = p;
        }
      } else {
        // arrived: do the thing
        p.m.position.y = floor(p.x, p.z) ?? p.m.position.y;
        // 💕 on a date: both here → stand side by side, hold paws, watch the sunset
        const L = p.love;
        if (L && plan.what === "evening") {
          const o = L.a === p ? L.b : L.a;
          const together = o.m.visible && !o.path.length && o.plan && o.plan.what === "evening" && Math.hypot(o.x - p.x, o.z - p.z) < 1.2;
          const s = dateSpot(L);
          p.m.rotation.y += (s.face - p.m.rotation.y) * Math.min(1, dt * 3);
          if (together) {
            datePose(p, L, t);
            continue;
          }
          pose(p, "watch", t); // (waiting for them… looking about)
          continue;
        }
        const what = plan.what === "work" ? p.act : plan.what === "lunch" ? "eat" : plan.what === "evening" ? "chat" : plan.what === "morning" ? "stretch" : "look";
        // (at lunch and in the evening, turn to whoever's nearby)
        if (what === "eat" || what === "chat") {
          let near = null, nd = 5;
          for (const o of folk) {
            if (o === p || !o.m.visible) continue;
            const d = Math.hypot(o.x - p.x, o.z - p.z);
            if (d < nd) (nd = d), (near = o);
          }
          if (near) p.m.rotation.y += (Math.atan2(near.x - p.x, near.z - p.z) - p.m.rotation.y) * Math.min(1, dt * 2);
        }
        // (and now and then, a little wander round the spot)
        if (Math.random() < dt * 0.03 && plan.what !== "sleep") {
          const s = standAt(p.place === p.home && plan.what !== "lunch" ? p.home : p.place, p.i * 97 + Math.floor(t));
          p.path = [s];
        }
        pose(p, what, t);
      }
    }

    // 💗 hearts float up over couples holding paws
    for (const c of couples) {
      if (!c.heart) c.heart = heartSprite(c.kind === "engaged" ? "💍" : c.kind === "first date" ? "💗" : "💕");
      const on = c.a.dating && c.b.dating && c.a.m.visible;
      c.a.dating = c.b.dating = false;
      c.heartT += dt;
      if (!on) {
        c.heart.visible = false;
        continue;
      }
      const T = c.heartT % 3.2; // (a heart every few seconds)
      const x = (c.a.x + c.b.x) / 2, z = (c.a.z + c.b.z) / 2, y = c.a.m.position.y + 1.25;
      c.heart.visible = T < 2;
      c.heart.position.set(x + Math.sin(T * 3) * 0.12, y + T * 0.55, z);
      c.heart.material.opacity = T < 0.3 ? T / 0.3 : Math.max(0, 1 - (T - 0.3) / 1.7);
    }

    // 🫧 everyone else in Everbough who stays put: a little life
    idleScan -= dt;
    if (idleScan <= 0) {
      idleScan = 3;
      idleList = [];
      group.traverse((o) => {
        const u = o.userData;
        if (u && u.legL && u.armL && u.head && !u.everFolk && !u.statue && o.visible) idleList.push({ o, seed: idleList.length * 1.7, rest: o.rotation.y });
      });
    }
    for (const s of idleList) idleLife(s, t, me);
  }

  // ---- 💕 holding paws (a stands on the right, b on the left — the inner paws reach across) ----
  function datePose(p, L, t) {
    const u = p.m.userData;
    legsStill(u);
    p.dating = true;
    const right = L.a === p;
    const inner = right ? u.armL : u.armR, outer = right ? u.armR : u.armL;
    if (inner) inner.rotation.set(-0.15, 0, right ? -0.5 : 0.5);
    if (outer) outer.rotation.set(0, 0, right ? 0.12 : -0.12);
    const k = t + L.k * 2.1;
    if (u.head) {
      // (the first-daters keep sneaking shy looks, then looking away; everyone else leans in)
      const peek = L.kind === "first date" ? (Math.sin(k * 0.9 + (right ? 0 : 1.6)) > 0.55 ? 0.7 : -0.15) : 0.35;
      u.head.rotation.set(0.05, right ? -peek : peek, right ? -0.12 : 0.12);
    }
    // (a happy little sway together)
    p.m.position.y += Math.max(0, Math.sin(k * 1.2)) * 0.015;
  }

  // ---- 🎭 poses (work out what each paw is doing) ----
  function legsStill(u) {
    if (u.legL) u.legL.rotation.x = u.legR.rotation.x = 0;
  }
  function walkPose(p, y) {
    const u = p.m.userData;
    const sw = Math.sin(p.phase);
    if (u.legL) {
      u.legL.rotation.x = sw * 0.6;
      u.legR.rotation.x = -sw * 0.6;
    }
    if (u.armL) {
      u.armL.rotation.x = -sw * 0.45;
      u.armR.rotation.x = sw * 0.45;
      u.armL.rotation.z = u.armR.rotation.z = 0;
    }
    if (u.head) u.head.rotation.set(0, 0, 0);
    p.m.position.y = y + Math.abs(Math.sin(p.phase)) * 0.03;
  }
  function pose(p, what, t) {
    const u = p.m.userData;
    legsStill(u);
    const k = t + p.i * 1.3;
    const A = u.armL, B = u.armR, H = u.head;
    if (!A || !B) return;
    A.rotation.set(0, 0, 0);
    B.rotation.set(0, 0, 0);
    if (H) H.rotation.set(0, Math.sin(k * 0.4) * 0.25, 0);
    switch (what) {
      case "sweep": B.rotation.x = -0.6 + Math.sin(k * 3) * 0.5; A.rotation.x = -0.5 + Math.sin(k * 3) * 0.5; if (H) H.rotation.x = 0.25; break;
      case "read": A.rotation.x = B.rotation.x = -1.1; if (H) H.rotation.set(0.45, Math.sin(k * 0.7) * 0.15, 0); break;
      case "teach": B.rotation.x = -1.6 + Math.sin(k * 1.5) * 0.35; if (H) H.rotation.y = Math.sin(k * 0.6) * 0.6; break;
      case "sew": case "knit": A.rotation.x = B.rotation.x = -1 + Math.sin(k * 8) * 0.08; A.rotation.z = 0.3; B.rotation.z = -0.3; if (H) H.rotation.x = 0.35; break;
      case "gaze": if (H) H.rotation.x = -0.7; A.rotation.x = -0.4; break;
      case "row": A.rotation.x = B.rotation.x = -0.9 + Math.sin(k * 2) * 0.6; break;
      case "dig": A.rotation.x = B.rotation.x = -0.4 + Math.sin(k * 4) * 0.6; if (H) H.rotation.x = 0.4; break;
      case "stir": B.rotation.x = -1; B.rotation.z = Math.sin(k * 3) * 0.4; if (H) H.rotation.x = 0.3; break;
      case "hammer": B.rotation.x = -1.5 + Math.abs(Math.sin(k * 5)) * 1.1; if (H) H.rotation.x = 0.3; break;
      case "watch": A.rotation.x = -0.3; if (H) H.rotation.y = Math.sin(k * 0.3) * 0.9; break;
      case "play": p.m.position.y += Math.max(0, Math.sin(k * 6)) * 0.12; A.rotation.x = B.rotation.x = -2.6 * Math.max(0, Math.sin(k * 6)); break;
      case "eat": B.rotation.x = -1.4 + Math.max(0, Math.sin(k * 1.6)) * 0.6; break;
      case "chat": case "talk": B.rotation.x = -0.6 + Math.sin(k * 2.3) * 0.35; A.rotation.x = -0.2 + Math.sin(k * 1.7 + 1) * 0.2; if (H) H.rotation.z = Math.sin(k * 1.1) * 0.12; break;
      case "stretch": A.rotation.x = B.rotation.x = -2.9 * Math.max(0, Math.sin(k * 0.5)); break;
      case "rest": if (H) H.rotation.x = 0.15 + Math.sin(k * 0.5) * 0.08; break;
      default: break;
    }
  }
  /** someone standing at their post: breathe, look about, glance at Thistle */
  const rest = new WeakMap();
  const look = new THREE.Vector3();
  function idleLife(s, t, me) {
    const o = s.o;
    const u = o.userData;
    let r = rest.get(o);
    if (!r) rest.set(o, (r = { hy: u.head.rotation.y, hx: u.head.rotation.x, a: u.armL.rotation.x, b: u.armR.rotation.x }));
    const k = t + s.seed;
    let yaw = Math.sin(k * 0.35) * 0.3 + Math.sin(k * 0.13) * 0.15;
    o.getWorldPosition(tmp);
    if (Math.hypot(me.x - tmp.x, me.z - tmp.z) < 6) {
      // (turn the head to watch you go by — but never right round)
      o.worldToLocal(look.set(me.x, tmp.y, me.z));
      yaw = THREE.MathUtils.clamp(Math.atan2(look.x, look.z), -0.9, 0.9);
    }
    u.head.rotation.y += (r.hy + yaw - u.head.rotation.y) * 0.05;
    u.head.rotation.x = r.hx + Math.sin(k * 0.5) * 0.05;
    // now and then a little gesture
    u.armR.rotation.x = r.b - Math.max(0, Math.sin(k * 0.45)) ** 6 * 1.0;
    u.armL.rotation.x = r.a - Math.max(0, Math.sin(k * 0.31 + 2)) ** 8 * 0.5;
  }

  function line(p) {
    let plan = p.plan || { what: "morning" };
    if (plan.what === "sleep") plan = { what: "home" }; // (still walking home to bed)
    else if (p.path.length && plan.what !== "lunch") plan = { what: plan.place === p.work ? "commute" : plan.what };
    if (p.love && plan.what === "evening" && !p.path.length) {
      const o = p.love.a === p ? p.love.b : p.love.a;
      const ls = LOVE_LINES[p.love.kind];
      return ls[Math.floor(Math.random() * ls.length)].replace("{love}", o.name.startsWith("Old ") ? o.name.split(" ")[1] : o.name.split(" ")[0]);
    }
    const pool = (p.lines && p.lines[plan.what]) || [];
    const all = [...pool, ...(COMMON[plan.what] || [])];
    const text = all[Math.floor(Math.random() * all.length)] || "Hello, Thistle!";
    return text
      .replace("{work}", PLACE_NAME[p.work])
      .replace("{errand}", PLACE_NAME[p.errand])
      .replace("{evening}", PLACE_NAME[p.evening])
      .replace("{friend}", p.friend);
  }

  return {
    update,
    folk,
    locate(name) {
      const p=folk.find(f=>f.name===name);
      if(!p)return "Everbough";
      if(!p.m.visible)return "Asleep at home";
      return (p.path.length?"Walking to ":"At ")+(PLACE_NAME[p.place]||"Everbough");
    },
    /** E: talk to whoever's right there */
    interactable(me) {
      let best = null, bd = 2.3;
      for (const p of folk) {
        if (!p.m.visible) continue;
        const d = Math.hypot(me.x - p.x, me.z - p.z);
        if (d < bd) (bd = d), (best = p);
      }
      if (!best) return null;
      return {
        label: `talk to ${best.name} (${best.job})`,
        act: () => {
          best.talkT = 5;
          best.pause = 0;
          const text = line(best);
          api.visit(best.name,text);
        },
      };
    },
  };
}
