// ============================================================
//  📚 THE GRAND LIBRARY — inside the Great Heartwood of Everbough.
//  A tall round hall carved out of the living tree: bookcases right up
//  the walls, three galleries you climb by curving stairs, a reading
//  table and a giant globe in the middle, lanterns, a great round
//  window at the top — and books you can actually read (E at a lectern).
//
//  It's a room like any shop room (homes.js registerRoom), plus a
//  floorAt(x, z, y) so the galleries and stairs are real floors.
//
//  Angles: a = atan2(x, z), so a = 0 is the door (+z).
// ============================================================

import * as THREE from "three";

const R = 13; // the hall's radius
const RI = 8.2; // where the galleries end (the open middle)
const LV = 4.2; // height of one floor
const LEVELS = 3; // galleries above the ground floor
const STAIR = 1.05; // how far round (radians) each stair curves
const STAIR_AT = [0.75, 2.85, 4.95]; // where stair k starts (it climbs from floor k to k+1)
const TOP = LV * LEVELS + 6.5; // the dome

const norm = (a) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
const inSector = (a, a0, len) => norm(a - a0) <= len;

const BOOKS = [
  ["📗 The Founding of the Great Canopy", "Long ago the cities of the Great Forest each kept to themselves. Then a hard winter came, and the first Moonkeeper carried a lantern from city to city — and they found they were stronger together. That was the first Alliance."],
  ["📘 A Field Guide to Owls (Friendly and Otherwise)", "Rule one: an owl that bows is a friend. Rule two: an owl that doesn't bow is ALSO probably a friend, but be polite and leave quickly."],
  ["📙 Moonstones, and Why They Glow", "A moonstone drinks moonlight like a sponge drinks water. Kept in the dark, it remembers every full moon it ever saw, and hums them back very softly."],
  ["📕 The Snow King's Frozen Crown", "High in the north the Snow King keeps a crown of ice that never melts. They say it was carved from the first snowflake that ever fell on the Great Forest."],
  ["📔 Storm Dragons: A Gentle Introduction", "Baby storm dragons are small, sparky and very curious. Never startle one — she may sneeze lightning. Offer a warm stone and she'll be your friend for life."],
  ["📓 Recipes of Everbough", "Acorn soup: one acorn, one splash of dew, one pinch of thyme, and one grandmother to tell you you're doing it wrong."],
  ["📒 The Roots Beneath", "Under Everbough the roots run for miles — down to Roothaven and the old Moonkeeper tunnels. Listen at the Root Entrance on a quiet night and you can hear the Foundry wheel turning."],
  ["📗 The Book of Small Kindnesses", "Every page of this book is blank. Mice write in it when someone does them a kindness. It is nearly full."],
  ["📘 Stars of the Great Forest", "The Acorn has a little cap of three stars. The Lantern points north. And the Sleeping Mouse curls up by the moon every autumn."],
];
const LIBRARIAN_LINES = [
  "Welcome to the Grand Library, dearie. Shoes wiped? Whiskers tidy? Lovely.",
  "The stairs curve up round the walls — three whole galleries of books. The good ones are at the top. They always are.",
  "Read anything on a lectern you like. Just press E. And no dog-earing!",
  "Every city sent us a book when the Alliance began. We've been rather busy since.",
  "Shh… the Heartwood is listening. It likes a good story too.",
];

export function buildGrandLibrary({ buildThistle, say }) {
  const group = new THREE.Group();
  group.visible = false;
  const M = (c, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...e });
  const wood = M(0x6a4128), darkWood = M(0x4a2c1a), gold = M(0xe0a848, { metalness: 0.3, roughness: 0.5 }), floorWood = M(0x8a5a34);
  const solid = [];

  // ---- the hall: floor, the round wall, the dome ----
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 0.3, 64).rotateX(-Math.PI / 2), floorWood);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(5.6, 48).rotateX(-Math.PI / 2), M(0x7a2e3a));
  rug.position.y = 0.02;
  const rug2 = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.0, 48).rotateX(-Math.PI / 2), M(0xe0b060));
  rug2.position.y = 0.03;
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, TOP, 64, 1, true), M(0x5a3a22, { side: THREE.BackSide }));
  wall.position.y = TOP / 2;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), M(0x3a2a40, { side: THREE.BackSide }));
  dome.scale.y = 0.45;
  dome.position.y = TOP;
  group.add(floor, rug, rug2, wall, dome);
  // a skylight of leaves and light at the very top
  const sky = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe9a8 }));
  sky.position.y = TOP + R * 0.45 - 0.2;
  group.add(sky);
  // painted stars on the dome
  {
    const g = new THREE.BufferGeometry();
    const pts = [];
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * Math.PI * 2, e = 0.25 + Math.random() * 1.1;
      pts.push(Math.cos(a) * Math.cos(e) * (R - 0.3), TOP + Math.sin(e) * (R - 0.3) * 0.45, Math.sin(a) * Math.cos(e) * (R - 0.3));
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    group.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff0b0, size: 0.18 })));
  }

  // ---- bookcases right up the walls (every floor), as one instanced mesh of books ----
  const BAYS = 40;
  const bayW = ((Math.PI * 2 * (R - 0.45)) / BAYS) * 0.94;
  const caseGeo = new THREE.BoxGeometry(bayW, LV - 0.5, 0.5);
  const shelfGeo = new THREE.BoxGeometry(bayW, 0.08, 0.55);
  const bookGeo = new THREE.BoxGeometry(1, 1, 0.38);
  const cases = new THREE.InstancedMesh(caseGeo, darkWood, BAYS * (LEVELS + 1));
  const shelves = new THREE.InstancedMesh(shelfGeo, wood, BAYS * (LEVELS + 1) * 5);
  const maxBooks = BAYS * (LEVELS + 1) * 4 * 9;
  const books = new THREE.InstancedMesh(bookGeo, M(0xffffff), maxBooks);
  const BOOK_COLS = [0x8a2e22, 0xb07b31, 0x40574e, 0x654635, 0x914531, 0x2e4a7a, 0x6a3a6a, 0x3a6a3a, 0xc8a050];
  const o = new THREE.Object3D();
  const col = new THREE.Color();
  let nc = 0, ns = 0, nb = 0;
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let lv = 0; lv <= LEVELS; lv++) {
    const y0 = lv * LV;
    for (let i = 0; i < BAYS; i++) {
      const a = (i + 0.5) * ((Math.PI * 2) / BAYS);
      if (lv === 0 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.22) continue; // (the door)
      if (lv === LEVELS && Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.32) continue; // (the great window)
      const rr = R - 0.3;
      o.position.set(Math.sin(a) * rr, y0 + (LV - 0.5) / 2 + 0.05, Math.cos(a) * rr);
      o.rotation.set(0, a, 0);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      cases.setMatrixAt(nc++, o.matrix);
      for (let s = 0; s < 5; s++) {
        const sy = y0 + 0.15 + s * 0.85;
        o.position.set(Math.sin(a) * (rr - 0.2), sy, Math.cos(a) * (rr - 0.2));
        o.updateMatrix();
        shelves.setMatrixAt(ns++, o.matrix);
        if (s === 4) continue;
        // a row of books, leaning a little now and then
        let x = -bayW / 2 + 0.05;
        while (x < bayW / 2 - 0.12 && nb < maxBooks) {
          const w = 0.1 + rand() * 0.09, h = 0.48 + rand() * 0.24;
          const tx = Math.cos(a) * x, tz = -Math.sin(a) * x;
          o.position.set(Math.sin(a) * (rr - 0.28) + tx, sy + 0.04 + h / 2, Math.cos(a) * (rr - 0.28) + tz);
          o.rotation.set(0, a, rand() < 0.08 ? 0.18 : 0);
          o.scale.set(w, h, 1);
          o.updateMatrix();
          books.setMatrixAt(nb, o.matrix);
          books.setColorAt(nb++, col.setHex(BOOK_COLS[Math.floor(rand() * BOOK_COLS.length)]));
          x += w + 0.012;
        }
        o.rotation.set(0, a, 0);
        o.scale.set(1, 1, 1);
      }
    }
  }
  cases.count = nc;
  shelves.count = ns;
  books.count = nb;
  group.add(cases, shelves, books);

  // ---- the galleries (each a ring with a gap where the stair comes up) ----
  for (let lv = 1; lv <= LEVELS; lv++) {
    const y = lv * LV;
    const hole = STAIR_AT[lv - 1];
    // the floor: everything round the ring except the stairwell below it
    const start = hole + STAIR + 0.04, len = Math.PI * 2 - STAIR - 0.08;
    const ring = new THREE.Mesh(new THREE.RingGeometry(RI, R - 0.05, 72, 1, start - Math.PI / 2, len).rotateX(-Math.PI / 2), M(0x7a4a2a, { side: THREE.DoubleSide }));
    ring.position.y = y;
    group.add(ring);
    // the gallery's edge (a carved fascia) and its railing
    const fascia = new THREE.Mesh(new THREE.CylinderGeometry(RI, RI, 0.45, 72, 1, true, start, len), M(0x5a341e, { side: THREE.DoubleSide }));
    fascia.position.y = y - 0.22;
    const railPts = Array.from({ length: 48 }, (_, i) => {
      const ra = start + (i / 47) * len;
      return new THREE.Vector3(Math.sin(ra) * (RI + 0.08), y + 1.0, Math.cos(ra) * (RI + 0.08));
    });
    const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 96, 0.06, 5), gold);
    group.add(fascia, rail);
    // little posts along the railing
    const n = 54;
    const posts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 5), darkWood, n);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const a = start + (i / (n - 1)) * len;
      o.position.set(Math.sin(a) * (RI + 0.08), y + 0.5, Math.cos(a) * (RI + 0.08));
      o.rotation.set(0, 0, 0);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      posts.setMatrixAt(k++, o.matrix);
    }
    group.add(posts);
    // a few great pillars holding the galleries up
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5;
      if (STAIR_AT.some((s) => inSector(a, s - 0.15, STAIR + 0.3))) continue;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, LV, 8), M(0x5a3a22));
      p.position.set(Math.sin(a) * (RI + 0.4), y - LV / 2, Math.cos(a) * (RI + 0.4));
      group.add(p);
    }
  }

  // ---- the curving stairs ----
  const stairOuter = R - 1.15, stairInner = RI + 0.25, stairMid = (stairOuter + stairInner) / 2;
  for (let k = 0; k < LEVELS; k++) {
    const N = 22;
    for (let i = 0; i < N; i++) {
      const f = (i + 0.5) / N;
      const a = STAIR_AT[k] + f * STAIR;
      const y = k * LV + f * LV;
      const step = new THREE.Mesh(new THREE.BoxGeometry(((STAIR * stairMid) / N) * 1.08, 0.22, stairOuter - stairInner), i % 2 ? wood : M(0x7e4c2c));
      step.position.set(Math.sin(a) * stairMid, y - 0.11, Math.cos(a) * stairMid);
      step.rotation.y = a;
      group.add(step);
      // the stair's own little rail on the open side
      if (i % 3 === 0) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 5), darkWood);
        post.position.set(Math.sin(a) * stairInner, y + 0.5, Math.cos(a) * stairInner);
        group.add(post);
      }
    }
    const curve = new THREE.CatmullRomCurve3(
      Array.from({ length: 12 }, (_, i) => {
        const f = i / 11, a = STAIR_AT[k] + f * STAIR;
        return new THREE.Vector3(Math.sin(a) * stairInner, k * LV + f * LV + 1, Math.cos(a) * stairInner);
      })
    );
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.05, 5), gold));
  }

  // ---- the middle of the hall ----
  // a great round reading table with chairs and candles
  const table = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.16, 32), wood);
  table.position.y = 1.0;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 1.0, 10), darkWood);
  leg.position.y = 0.5;
  group.add(table, leg);
  solid.push({ x: 0, z: 0, r: 2.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), M(0x7a2e3a));
    chair.position.set(Math.sin(a) * 2.6, 0.35, Math.cos(a) * 2.6);
    chair.rotation.y = a;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.8, 0.1), darkWood);
    back.position.set(Math.sin(a) * 2.9, 0.8, Math.cos(a) * 2.9);
    back.rotation.y = a;
    group.add(chair, back);
    // open books and candles on the table
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.36), M(0xf4e8c8));
    b.position.set(Math.sin(a) * 1.4, 1.1, Math.cos(a) * 1.4);
    b.rotation.y = a;
    group.add(b);
    if (i % 2 === 0) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6), M(0xfff4d8));
      c.position.set(Math.sin(a + 0.5) * 0.9, 1.25, Math.cos(a + 0.5) * 0.9);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffc860 }));
      fl.position.set(c.position.x, 1.45, c.position.z);
      group.add(c, fl);
    }
  }
  // the giant globe of the Great Forest
  const globe = new THREE.Group();
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 2), M(0x3a7a6a));
  const land = new THREE.Mesh(new THREE.IcosahedronGeometry(0.97, 1), M(0x8aa850, { transparent: true, opacity: 0.85 }));
  const ringG = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 6, 40), gold);
  ringG.rotation.x = 1.2;
  globe.add(ball, land, ringG);
  globe.position.set(-4.6, 1.9, -3.2);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.4, 1.0, 8), gold);
  stand.position.set(-4.6, 0.5, -3.2);
  group.add(globe, stand);
  solid.push({ x: -4.6, z: -3.2, r: 1.1 });

  // hanging lanterns on long chains, through the open middle
  const lanterns = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2, r = i === 0 ? 0 : 5.2;
    const y = 6 + (i % 3) * 3.2;
    const l = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), new THREE.MeshBasicMaterial({ color: 0xffd27a }));
    l.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, TOP - y + 3, 4), darkWood);
    chain.position.set(l.position.x, y + (TOP - y + 3) / 2, l.position.z);
    group.add(l, chain);
    lanterns.push(l);
  }
  // warm light (it's a deep room, inside a tree)
  const warm = new THREE.PointLight(0xffc880, 2.2, 40, 1.2);
  warm.position.set(0, 7, 0);
  const warm2 = new THREE.PointLight(0xffd8a0, 1.6, 30, 1.2);
  warm2.position.set(0, 14, 0);
  const fill = new THREE.HemisphereLight(0xffe8c8, 0x4a3020, 0.8);
  group.add(warm, warm2, fill);

  // the great round window at the top gallery (sky and leaves beyond)
  {
    const a = Math.PI, y = LEVELS * LV + 2.6;
    const win = new THREE.Group();
    win.position.set(Math.sin(a) * (R - 0.08), y, Math.cos(a) * (R - 0.08));
    win.rotation.y = a;
    const glass = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshBasicMaterial({ color: 0xbfe4f0 }));
    glass.rotation.y = Math.PI;
    const frame = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.16, 8, 40), gold);
    win.add(glass, frame);
    for (let i = 0; i < 4; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 0.08), darkWood);
      bar.rotation.z = (i / 4) * Math.PI;
      win.add(bar);
    }
    // leaves in the window
    for (let i = 0; i < 9; i++) {
      const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.35 + Math.random() * 0.3, 6), new THREE.MeshBasicMaterial({ color: [0x6a9a3a, 0x8ab84a, 0x4a7a2a][i % 3] }));
      leaf.position.set((Math.random() - 0.5) * 3.4, (Math.random() - 0.5) * 3.4, 0.05);
      if (leaf.position.length() < 2.2) win.add(leaf);
    }
    group.add(win);
    // a reading nook under it: a cushioned window seat
    const seat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 1.0), M(0x7a2e3a));
    seat.position.set(Math.sin(a) * (R - 1.0), LEVELS * LV + 0.25, Math.cos(a) * (R - 1.0));
    seat.rotation.y = a;
    group.add(seat);
  }

  // ---- lecterns with books you can read (one or more on every floor) ----
  const LECTERNS = [
    { a: -0.55, lv: 0, r: 7.6 }, { a: 2.0, lv: 0, r: 7.6 }, { a: 3.9, lv: 0, r: 7.0 },
    { a: 1.8, lv: 1, r: 10.6 }, { a: 4.3, lv: 1, r: 10.6 },
    { a: 0.2, lv: 2, r: 10.6 }, { a: 3.6, lv: 2, r: 10.6 },
    { a: 2.2, lv: 3, r: 10.6 }, { a: 5.6, lv: 3, r: 10.6 },
  ].map((L, i) => {
    const x = Math.sin(L.a) * L.r, z = Math.cos(L.a) * L.r, y = L.lv * LV;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = L.a + Math.PI;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.25, 1.1, 8), darkWood);
    post.position.y = 0.55;
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.5), wood);
    top.position.y = 1.15;
    top.rotation.x = -0.4;
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.42), M([0x8a2e22, 0x2e4a7a, 0x3a6a3a][i % 3]));
    book.position.y = 1.2;
    book.rotation.x = -0.4;
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: 0xfff0a0 }));
    glow.position.set(0, 1.45, 0);
    g.add(post, top, book, glow);
    group.add(g);
    solid.push({ x, z, r: 0.45, lv: L.lv });
    return { x, z, y, book: BOOKS[i % BOOKS.length], glow };
  });

  // ---- the librarian, at her desk by the door ----
  const deskAt = { x: 3.4, z: R - 3.6 };
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 0.9), wood);
  desk.position.set(deskAt.x, 0.5, deskAt.z);
  desk.rotation.y = -0.4;
  const stack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.3), M(0x914531));
  stack.position.set(deskAt.x - 0.7, 1.25, deskAt.z - 0.1);
  group.add(desk, stack);
  solid.push({ x: deskAt.x, z: deskAt.z, r: 1.2 });
  const librarian = buildThistle({ tunicColor: 0x5a3a7a, hoodColor: 0x5a3a7a, pack: false });
  librarian.position.set(deskAt.x + 0.5, 0, deskAt.z - 1.1);
  librarian.rotation.y = Math.PI - 0.4;
  librarian.scale.setScalar(0.95);
  group.add(librarian);
  // (a pair of little round spectacles)
  if (librarian.userData.head) {
    for (const s of [-1, 1]) {
      const sp = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.01, 4, 12), gold);
      sp.position.set(s * 0.07, 0.05, 0.2);
      librarian.userData.head.add(sp);
    }
  }
  let libLine = 0;

  // the door you came in by (+z)
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.8), new THREE.MeshBasicMaterial({ color: 0x120a06 }));
  door.position.set(0, 1.4, R - 0.06);
  door.rotation.y = Math.PI;
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.14, 6, 20, Math.PI), gold);
  arch.position.set(0, 2.8, R - 0.1);
  group.add(door, arch);

  // ---------------------------------------------------------------- floors
  /** every floor under (x, z): the ground, the galleries, the stairs */
  function floorAt(x, z, y = 0) {
    const r = Math.hypot(x, z);
    const a = Math.atan2(x, z);
    let best = 0;
    const consider = (h) => {
      if (h <= y + 1.25 && h > best) best = h;
    };
    if (r >= RI - 0.05 && r <= R) {
      for (let lv = 1; lv <= LEVELS; lv++) if (!inSector(a, STAIR_AT[lv - 1], STAIR)) consider(lv * LV);
      if (r >= stairInner - 0.2 && r <= stairOuter + 0.4)
        for (let k = 0; k < LEVELS; k++) {
          const f = norm(a - STAIR_AT[k]) / STAIR;
          if (f <= 1) consider(k * LV + f * LV);
        }
    }
    return best;
  }

  return {
    id: "room:branch-library",
    name: "Grand Library",
    group,
    slots: [],
    door: { x: 0, z: R - 1.2 },
    spawn: { x: 0, z: R - 3.4, face: Math.PI },
    floorAt,
    refresh() {},
    update(t) {
      globe.rotation.y = t * 0.15;
      lanterns.forEach((l, i) => (l.rotation.y = t * 0.4 + i));
      for (const L of LECTERNS) L.glow.scale.setScalar(1 + Math.sin(t * 2 + L.x) * 0.25);
    },
    interact(p) {
      for (const L of LECTERNS) {
        if (Math.abs(p.y - L.y) < 1.5 && Math.hypot(p.x - L.x, p.z - L.z) < 1.6)
          return { label: `read “${L.book[0].slice(3)}”`, act: () => say(`${L.book[0]} — ${L.book[1]}`, true) };
      }
      if (p.y < 1.5 && Math.hypot(p.x - librarian.position.x, p.z - librarian.position.z) < 2.4)
        return {
          label: "talk to Librarian Parchment",
          act: () => say(`🐭 Librarian Parchment: “${LIBRARIAN_LINES[libLine++ % LIBRARIAN_LINES.length]}”`),
        };
      return null;
    },
    constrain(p) {
      const r = Math.hypot(p.x, p.z);
      // the bookcases round the wall
      if (r > R - 1.15) {
        p.x *= (R - 1.15) / r;
        p.z *= (R - 1.15) / r;
      }
      // up on a gallery or a stair: the railing keeps you from tumbling into the middle
      const fl = floorAt(p.x, p.z, p.y);
      if (fl > 1 && Math.hypot(p.x, p.z) < RI + 0.3) {
        const r2 = Math.hypot(p.x, p.z) || 1;
        p.x *= (RI + 0.3) / r2;
        p.z *= (RI + 0.3) / r2;
      }
      // furniture on your own floor
      for (const s of solid) {
        if ((s.lv || 0) * LV > p.y + 1 || (s.lv || 0) * LV < p.y - 2) continue;
        const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz);
        if (d < s.r + 0.3 && d > 0) {
          p.x = s.x + (dx / d) * (s.r + 0.3);
          p.z = s.z + (dz / d) * (s.r + 0.3);
        }
      }
    },
    constrainCamera(p) {
      const d = Math.hypot(p.x, p.z);
      if (d > R - 0.5) {
        p.x *= (R - 0.5) / d;
        p.z *= (R - 0.5) / d;
      }
      p.y = Math.min(p.y, TOP + 4);
    },
  };
}
