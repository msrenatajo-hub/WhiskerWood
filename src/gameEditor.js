// ============================================================
//  WhiskerWood — 🛠️ THE BUILT-IN GAME EDITOR (F2, on the dev server)
//  Edit the world from INSIDE the game, wherever you are — the forest,
//  any city or zone, Roothaven, the tunnels, a house, the den:
//
//   • fly the camera:  hold RIGHT mouse + WASD (Q/E down/up, Shift = fast)
//   • click anything to select it  (Alt-click = just that one piece;
//     [ = select its bigger parent, ] = back down)
//   • W move · E rotate · R scale — drag the coloured arrows / rings
//   • Ctrl+D clone · Delete remove · Ctrl+Z undo · F look at it
//   • ➕ Add: pick a tree, rock, plant… then click where it goes
//   • everything saves itself into public/game-edits.json and is put
//     back every time the game builds that place (for players too)
//
//  How edits find their object again: each place's root group has a
//  userData.editKey (set in main.js); an object is remembered by its
//  child-index path from that root plus a fingerprint (kind + original
//  spot), so a model that loads in a different order is still found.
// ============================================================

import * as THREE from "three";
import { TransformControls } from "three/addons/controls/TransformControls.js";
import { buildObject } from "./outside.js";

const EDITS_URL = "/game-edits.json";
let edits = { places: {} }; // { places: { [editKey]: { moved: { [path]: rec }, added: [rec] } } }
let loaded = false;
fetch(EDITS_URL, { cache: "no-store" })
  .then((r) => (r.ok ? r.json() : null))
  .then((j) => {
    if (j && j.places) edits = j;
  })
  .catch(() => {})
  .finally(() => (loaded = true));

const R3 = (v) => Math.round(v * 1000) / 1000;
const arr = (v) => v.toArray().map(R3);

// ---------------------------------------------------------------- 🔎 finding things again
function rootOf(obj) {
  for (let o = obj; o; o = o.parent) if (o.userData && o.userData.editKey) return o;
  return null;
}
function pathOf(obj, root) {
  const p = [];
  for (let o = obj; o && o !== root; o = o.parent) p.unshift(o.parent.children.indexOf(o));
  return p.join(".");
}
function byPath(root, path) {
  let o = root;
  for (const i of path.split(".")) {
    o = o && o.children[+i];
    if (!o) return null;
  }
  return o;
}
/** what an object IS: its kind + where it was first built (before any edit) */
function fingerprint(o) {
  const orig = o.userData.__edOrig ? new THREE.Vector3().fromArray(o.userData.__edOrig.p) : o.position;
  return `${o.type}|${(o.geometry && o.geometry.type) || ""}|${o.name || ""}|${orig.toArray().map((v) => Math.round(v * 10) / 10).join(",")}`;
}
function remember(o) {
  if (!o.userData.__edOrig) o.userData.__edOrig = { p: arr(o.position), q: arr(o.quaternion), s: arr(o.scale), v: o.visible };
}
function findByFingerprint(root, fp) {
  let hit = null;
  root.traverse((o) => {
    if (!hit && o !== root && fingerprint(o) === fp) hit = o;
  });
  return hit;
}
function placeEdits(key) {
  return (edits.places[key] ||= { moved: {}, added: [] });
}

// ---------------------------------------------------------------- 🧱 putting edits back
const applied = new WeakMap(); // root → { done:Set(path), since, holder }
const hiddenObjs = new Set(); // (kept hidden even if the game shows them again)
function setT(o, rec) {
  if (rec.p) o.position.fromArray(rec.p);
  if (rec.q) o.quaternion.fromArray(rec.q);
  if (rec.s) o.scale.fromArray(rec.s);
  o.visible = !rec.hidden;
  if (rec.hidden) hiddenObjs.add(o);
  else hiddenObjs.delete(o);
}
/** the added things for a place live in their own group that follows the place's root */
function holderFor(root, scene) {
  const st = applied.get(root);
  if (st.holder) return st.holder;
  const h = new THREE.Group();
  h.userData.editHolder = root;
  h.matrixAutoUpdate = false;
  scene.add(h);
  st.holder = h;
  return h;
}
function buildAdded(rec, root, scene) {
  let o = null;
  if (rec.model) {
    o = buildObject({ modelUrl: rec.model, x: 0, z: 0 });
    o.position.set(0, 0, 0);
  } else if (rec.clone) {
    const src = byPath(root, rec.clone) || findByFingerprint(root, rec.cloneFp);
    if (!src) return null;
    o = src.clone(true);
  } else if (rec.cloneAdded) {
    const st = applied.get(root);
    const src = st.holder && st.holder.children.find((c) => c.userData.__edAdded && c.userData.__edAdded.id === rec.cloneAdded);
    if (!src) return null;
    o = src.clone(true);
  }
  if (!o) return null;
  o.userData = { ...o.userData, __edAdded: rec };
  delete o.userData.__edOrig;
  setT(o, rec);
  holderFor(root, scene).add(o);
  return o;
}
function applyPass(scene) {
  if (!loaded) return;
  for (const root of scene.children) {
    const key = root.userData && root.userData.editKey;
    if (!key) continue;
    let st = applied.get(root);
    if (!st) applied.set(root, (st = { done: new Set(), added: new Set(), since: performance.now(), holder: null }));
    const pe = edits.places[key];
    if (pe && performance.now() - st.since < 90000) {
      for (const [path, rec] of Object.entries(pe.moved || {})) {
        if (st.done.has(path)) continue;
        let o = byPath(root, path);
        if (!o || fingerprint(o) !== rec.fp) o = findByFingerprint(root, rec.fp);
        if (!o) continue; // (maybe its model hasn't loaded yet — try again soon)
        remember(o);
        setT(o, rec);
        st.done.add(path);
      }
      for (const rec of pe.added || []) {
        if (st.added.has(rec.id)) continue;
        if (buildAdded(rec, root, scene)) st.added.add(rec.id);
      }
    }
  }
}
function followRoots() {
  for (const h of holders()) {
    const root = h.userData.editHolder;
    root.updateMatrixWorld();
    h.matrix.copy(root.matrixWorld);
    h.matrixWorldNeedsUpdate = true;
    h.visible = root.visible && !!root.parent;
  }
  for (const o of hiddenObjs) o.visible = false;
}
let _scene = null;
const holders = () => (_scene ? _scene.children.filter((c) => c.userData.editHolder) : []);

// ---------------------------------------------------------------- 💾 saving (by itself)
let saveT = null;
let saveState = "saved";
function saveSoon() {
  saveState = "saving…";
  drawPanel();
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    try {
      const r = await fetch("/api/game-edits", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(edits) });
      saveState = (await r.json()).ok ? "saved ✓" : "⚠️ didn't save";
    } catch {
      saveState = "⚠️ didn't save (is npm run dev running?)";
    }
    drawPanel();
  }, 500);
}
/** write one object's current state into the edits */
function record(o) {
  const added = o.userData.__edAdded;
  if (added) {
    added.p = arr(o.position);
    added.q = arr(o.quaternion);
    added.s = arr(o.scale);
    added.hidden = !o.visible || undefined;
    if (added.hidden) {
      // (deleting something you added just takes it out of the list)
      const root = o.parent.userData.editHolder;
      const pe = placeEdits(root.userData.editKey);
      pe.added = pe.added.filter((r) => r !== added);
    }
  } else {
    const root = rootOf(o);
    if (!root) return;
    remember(o);
    const pe = placeEdits(root.userData.editKey);
    const path = pathOf(o, root);
    const og = o.userData.__edOrig;
    const same = arr(o.position).join() === og.p.join() && arr(o.quaternion).join() === og.q.join() && arr(o.scale).join() === og.s.join() && o.visible === og.v;
    if (same) delete pe.moved[path];
    else pe.moved[path] = { fp: fingerprint(o), p: arr(o.position), q: arr(o.quaternion), s: arr(o.scale), ...(o.visible ? {} : { hidden: true }) };
    if (!o.visible) hiddenObjs.add(o);
    else hiddenObjs.delete(o);
  }
  saveSoon();
}

// ---------------------------------------------------------------- 🛠️ the editor itself
const LIBRARY = [
  ["🌳 Trees", ["CommonTree_1", "CommonTree_2", "CommonTree_3", "CommonTree_4", "Pine_2", "Pine_4", "Pine_5", "TwistedTree_1"].map((n) => [n.replace(/_/g, " "), `/models/nature/${n}.gltf`])],
  ["🌿 Plants", [["Bush", "/models/nature/Bush_Common.gltf"], ["Flowering bush", "/models/nature/Bush_Common_Flowers.gltf"], ["Tall grass", "/models/nature/Grass_Wispy_Tall.gltf"], ["Short grass", "/models/nature/Grass_Common_Short.gltf"], ["Clover", "/models/nature/Clover_1.gltf"], ["Plant", "/models/nature/Plant_1.gltf"], ["Big plant", "/models/nature/Plant_7_Big.gltf"]]],
  ["🌸 Flowers", [["Flower", "/models/flowers/flower_single.glb"], ["Rayden bloom", "/models/flowers/flower_rayden.glb"], ["Bell flower", "/models/flowers/bell_flower.glb"]]],
  ["🪨 Rocks & props", [["Pebble", "/models/nature/Pebble_Round_3.gltf"], ["Big rock A", "/models/kenney/rock_largeA.glb"], ["Big rock B", "/models/kenney/rock_largeB.glb"], ["Big rock C", "/models/kenney/rock_largeC.glb"], ["Moonstone crystal", "/models/props/crystal.glb"]]],
];

let ctx = null; // { scene, camera, renderer, place(), teleport(x,z), say() }
let on = false;
let overlay = null;
let panel = null;
let tc = null;
let selected = null;
let selBox = null;
let hoverBox = null;
let placing = null; // model url being placed
const undo = [];
const look = { yaw: 0, pitch: 0, pos: new THREE.Vector3() };
const held = {};
let rmb = false;
let speed = 12;
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();

export function initGameEditor(c) {
  ctx = c;
  _scene = c.scene;
  setInterval(() => applyPass(c.scene), 500);
}
export const editorOn = () => on;

export function toggleEditor() {
  on ? exit() : enter();
}
function enter() {
  if (!ctx) return;
  on = true;
  if (document.pointerLockElement) document.exitPointerLock();
  const cam = ctx.camera;
  look.pos.copy(cam.position);
  const e = new THREE.Euler().setFromQuaternion(cam.quaternion, "YXZ");
  look.yaw = e.y;
  look.pitch = e.x;
  buildUI();
  ctx.say && ctx.say("🛠️ Editor on — F2 to go back to the game");
}
function exit() {
  on = false;
  select(null);
  setPlacing(null);
  if (tc) {
    tc.detach();
    const arrows = tc.getHelper();
    ctx.scene.remove(arrows);
    // (not tc.dispose(): in this version of three.js it crashes, which left the editor stuck on screen)
    tc.disconnect();
    arrows.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    tc = null;
  }
  if (hoverBox) ctx.scene.remove(hoverBox), (hoverBox = null);
  overlay && overlay.remove();
  panel && panel.remove();
  overlay = panel = null;
  for (const k in held) held[k] = false;
}

/** every frame (from main.js, just before drawing): the editor's camera */
export function updateEditor(dt) {
  followRoots();
  if (!on) return;
  const cam = ctx.camera;
  const fwd = new THREE.Vector3(-Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(look.yaw) * Math.cos(look.pitch));
  const right = new THREE.Vector3(Math.cos(look.yaw), 0, -Math.sin(look.yaw));
  if (rmb) {
    const sp = speed * (held.ShiftLeft || held.ShiftRight ? 4 : 1) * dt;
    if (held.KeyW) look.pos.addScaledVector(fwd, sp);
    if (held.KeyS) look.pos.addScaledVector(fwd, -sp);
    if (held.KeyD) look.pos.addScaledVector(right, sp);
    if (held.KeyA) look.pos.addScaledVector(right, -sp);
    if (held.KeyE) look.pos.y += sp;
    if (held.KeyQ) look.pos.y -= sp;
  }
  cam.position.copy(look.pos);
  cam.quaternion.setFromEuler(new THREE.Euler(look.pitch, look.yaw, 0, "YXZ"));
  cam.updateMatrixWorld();
  if (selBox) selBox.update();
}

// ---------------------------------------------------------------- picking
function pickAt(ev) {
  const r = overlay.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, ctx.camera);
  const targets = [];
  for (const c of ctx.scene.children) if ((c.userData.editKey || c.userData.editHolder) && c.visible) targets.push(c);
  const hits = ray.intersectObjects(targets, true).filter((h) => {
    for (let o = h.object; o; o = o.parent) if (!o.visible) return false;
    return h.object.isMesh || h.object.isInstancedMesh;
  });
  return hits[0] || null;
}
/** a sensible "thing" for a click: the biggest ancestor that's still a single thing */
function thingFor(mesh, exact) {
  if (exact) return mesh;
  let best = mesh;
  const size = new THREE.Vector3();
  for (let o = mesh.parent; o && !o.userData.editKey && !o.userData.editHolder; o = o.parent) {
    new THREE.Box3().setFromObject(o).getSize(size);
    if (size.length() > 45) break;
    best = o;
  }
  return best;
}
function select(o) {
  selected = o;
  if (selBox) ctx.scene.remove(selBox), selBox.geometry.dispose(), (selBox = null);
  if (tc) o ? tc.attach(o) : tc.detach();
  if (o) {
    remember(o);
    selBox = new THREE.BoxHelper(o, 0xffd84a);
    selBox.userData.editorBit = true;
    ctx.scene.add(selBox);
  }
  drawPanel();
}
function pushUndo(o) {
  undo.push({ o, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: o.visible, added: o.userData.__edAdded, parent: o.parent });
  if (undo.length > 100) undo.shift();
}
function doUndo() {
  const u = undo.pop();
  if (!u) return;
  const o = u.o;
  if (u.removeAdded) {
    // (undo an add/clone: take it away again)
    const root = o.parent.userData.editHolder;
    const pe = placeEdits(root.userData.editKey);
    pe.added = pe.added.filter((r) => r !== o.userData.__edAdded);
    o.parent.remove(o);
    if (selected === o) select(null);
    saveSoon();
    return;
  }
  if (u.added) {
    // (bring back something you'd added and then deleted)
    const pe = placeEdits(u.parent.userData.editHolder.userData.editKey);
    if (!pe.added.includes(u.added)) pe.added.push(u.added);
  }
  o.position.copy(u.p);
  o.quaternion.copy(u.q);
  o.scale.copy(u.s);
  o.visible = u.v;
  if (u.added) u.added.hidden = undefined;
  record(o);
  select(o.visible ? o : null);
}

// ---------------------------------------------------------------- actions
function del() {
  if (!selected) return;
  pushUndo(selected);
  selected.visible = false;
  record(selected);
  select(null);
}
function clone() {
  if (!selected) return;
  const o = selected;
  const added = o.userData.__edAdded;
  const root = added ? o.parent.userData.editHolder : rootOf(o);
  if (!root) return;
  const rec = { id: "a" + Date.now().toString(36) };
  if (added) {
    if (added.model) rec.model = added.model;
    else if (added.clone) Object.assign(rec, { clone: added.clone, cloneFp: added.cloneFp });
    else rec.cloneAdded = added.cloneAdded;
  } else Object.assign(rec, { clone: pathOf(o, root), cloneFp: fingerprint(o) });
  // the copy sits a little to the side, in the place's own space
  const wp = new THREE.Vector3();
  o.getWorldPosition(wp);
  const right = new THREE.Vector3(Math.cos(look.yaw), 0, -Math.sin(look.yaw));
  const sz = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
  wp.addScaledVector(right, Math.max(1, sz.x * 1.1));
  root.updateMatrixWorld();
  const lp = root.worldToLocal(wp.clone());
  const wq = o.getWorldQuaternion(new THREE.Quaternion());
  const rq = root.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(wq);
  const ws = o.getWorldScale(new THREE.Vector3());
  Object.assign(rec, { p: arr(lp), q: arr(rq), s: arr(ws) });
  placeEdits(root.userData.editKey).added.push(rec);
  applied.get(root) || applied.set(root, { done: new Set(), added: new Set(), since: performance.now(), holder: null });
  const n = buildAdded(rec, root, ctx.scene);
  if (!n) return;
  applied.get(root).added.add(rec.id);
  undo.push({ o: n, removeAdded: true });
  saveSoon();
  select(n);
}
function placeModel(hit) {
  const root = rootOf(hit.object) || (hit.object.parent && rootOf(hit.object.parent));
  let r = root;
  for (let o = hit.object; o && !r; o = o.parent) if (o.userData.editHolder) r = o.userData.editHolder;
  if (!r) return;
  r.updateMatrixWorld();
  const lp = r.worldToLocal(hit.point.clone());
  const rec = { id: "a" + Date.now().toString(36), model: placing, p: arr(lp), q: [0, 0, 0, 1], s: [1, 1, 1] };
  placeEdits(r.userData.editKey).added.push(rec);
  applied.get(r) || applied.set(r, { done: new Set(), added: new Set(), since: performance.now(), holder: null });
  const n = buildAdded(rec, r, ctx.scene);
  applied.get(r).added.add(rec.id);
  undo.push({ o: n, removeAdded: true });
  saveSoon();
  select(n);
}
function resetSel() {
  const o = selected;
  if (!o || o.userData.__edAdded || !o.userData.__edOrig) return;
  pushUndo(o);
  const og = o.userData.__edOrig;
  o.position.fromArray(og.p);
  o.quaternion.fromArray(og.q);
  o.scale.fromArray(og.s);
  o.visible = og.v;
  record(o);
  drawPanel();
}
function focusSel() {
  if (!selected) return;
  const b = new THREE.Box3().setFromObject(selected);
  const c = b.getCenter(new THREE.Vector3());
  const r = Math.max(1.5, b.getSize(new THREE.Vector3()).length() * 0.8);
  const fwd = new THREE.Vector3(-Math.sin(look.yaw) * Math.cos(look.pitch), Math.sin(look.pitch), -Math.cos(look.yaw) * Math.cos(look.pitch));
  look.pos.copy(c).addScaledVector(fwd, -r);
}
function setPlacing(url) {
  placing = url;
  if (overlay) overlay.style.cursor = url ? "copy" : "default";
  drawPanel();
}

// ---------------------------------------------------------------- UI
const CSS = `
#ged-panel{position:fixed;top:10px;right:10px;bottom:10px;width:290px;z-index:9001;background:rgba(32,24,38,.92);color:#f6ecff;
  font:13px/1.35 system-ui,sans-serif;border-radius:16px;padding:12px 12px 10px;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.4)}
#ged-panel h3{margin:0 0 2px;font-size:16px;color:#ffd6e8}
#ged-panel .place{color:#c9b6dc;font-size:12px;margin-bottom:8px}
#ged-panel .row{display:flex;gap:5px;flex-wrap:wrap;margin:5px 0}
#ged-panel button{font:600 12px system-ui;border:0;border-radius:8px;padding:5px 8px;background:#4a3a58;color:#fff;cursor:pointer}
#ged-panel button:hover{background:#5e4a70}
#ged-panel button.on{background:#ff8fbf;color:#2a1a30}
#ged-panel button:disabled{opacity:.4;cursor:default}
#ged-panel .sec{margin-top:10px;padding-top:8px;border-top:1px solid #4a3a58}
#ged-panel .sec b{color:#ffd6e8}
#ged-panel .xyz{display:grid;grid-template-columns:18px repeat(3,1fr);gap:3px;align-items:center;margin:3px 0}
#ged-panel input{width:100%;min-width:0;background:#241a2c;color:#fff;border:1px solid #5e4a70;border-radius:6px;padding:3px 4px;font:12px ui-monospace,monospace}
#ged-panel .lib button{font-weight:500;background:#3a2e46;margin:2px 2px 0 0}
#ged-panel .lib button.on{background:#ff8fbf}
#ged-panel .help{color:#bba8cc;font-size:11.5px;margin-top:10px;line-height:1.5}
#ged-panel .save{float:right;font-size:11px;color:#9fe3b8}
#ged-overlay{position:fixed;inset:0;z-index:9000}
`;
function buildUI() {
  if (!document.getElementById("ged-css")) {
    const s = document.createElement("style");
    s.id = "ged-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  overlay = document.createElement("div");
  overlay.id = "ged-overlay";
  document.body.appendChild(overlay);
  panel = document.createElement("div");
  panel.id = "ged-panel";
  document.body.appendChild(panel);
  tc = new TransformControls(ctx.camera, overlay);
  tc.setSize(0.9);
  tc.getHelper().userData.editorBit = true;
  ctx.scene.add(tc.getHelper());
  tc.addEventListener("mouseDown", () => selected && pushUndo(selected));
  tc.addEventListener("mouseUp", () => selected && record(selected));
  tc.addEventListener("objectChange", () => {
    if (selBox) selBox.update();
    drawFields();
  });
  let downAt = null;
  let lastHover = 0;
  overlay.addEventListener("contextmenu", (e) => e.preventDefault());
  overlay.addEventListener("pointerdown", (e) => {
    if (e.button === 2) {
      rmb = true;
      overlay.setPointerCapture(e.pointerId);
      return;
    }
    if (e.button === 0) downAt = { x: e.clientX, y: e.clientY };
  });
  overlay.addEventListener("pointermove", (e) => {
    if (rmb) {
      look.yaw -= e.movementX * 0.004;
      look.pitch = Math.max(-1.5, Math.min(1.5, look.pitch - e.movementY * 0.004));
      return;
    }
    if (tc.dragging) return;
    if (performance.now() - lastHover < 70) return; // (big cities have lots to test)
    lastHover = performance.now();
    // a soft highlight on whatever you're pointing at
    const h = pickAt(e);
    const o = h && thingFor(h.object, e.altKey);
    if (hoverBox) ctx.scene.remove(hoverBox), hoverBox.geometry.dispose(), (hoverBox = null);
    if (o && o !== selected && !placing) {
      hoverBox = new THREE.BoxHelper(o, 0x8fd8ff);
      hoverBox.userData.editorBit = true;
      ctx.scene.add(hoverBox);
    }
  });
  overlay.addEventListener("pointerup", (e) => {
    if (e.button === 2) {
      rmb = false;
      return;
    }
    if (e.button !== 0 || !downAt || tc.dragging) return;
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    downAt = null;
    if (moved > 5) return;
    if (tc.axis) return; // (that was a click on the gizmo)
    const h = pickAt(e);
    if (placing) {
      if (h) placeModel(h);
      return;
    }
    select(h ? thingFor(h.object, e.altKey) : null);
  });
  overlay.addEventListener("wheel", (e) => {
    speed = Math.max(2, Math.min(200, speed * (e.deltaY > 0 ? 0.85 : 1.18)));
    drawPanel();
  });
  panel.addEventListener("click", onPanelClick);
  panel.addEventListener("change", onFieldChange);
  drawPanel();
}
const deg = (r) => Math.round(THREE.MathUtils.radToDeg(r) * 10) / 10;
function drawPanel() {
  if (!panel) return;
  const o = selected;
  const mode = tc ? tc.getMode() : "translate";
  const what = o ? (o.userData.__edAdded ? "➕ something you added" : `${o.name || o.type}${o.geometry ? " · " + o.geometry.type.replace("Geometry", "") : ""} · ${o.children.length} part${o.children.length === 1 ? "" : "s"}`) : "";
  panel.innerHTML = `
    <h3>🛠️ WhiskerWood Editor <span class="save">${saveState}</span></h3>
    <div class="place">📍 ${ctx.place ? ctx.place() : ""} · fly speed ${Math.round(speed)}</div>
    <div class="row">
      <button data-a="translate" class="${mode === "translate" ? "on" : ""}">✥ Move (W)</button>
      <button data-a="rotate" class="${mode === "rotate" ? "on" : ""}">⟳ Rotate (E)</button>
      <button data-a="scale" class="${mode === "scale" ? "on" : ""}">⤢ Scale (R)</button>
    </div>
    <div class="row">
      <button data-a="space">${tc && tc.space === "local" ? "🧭 local" : "🌍 world"} axes</button>
      <button data-a="snap" class="${tc && tc.translationSnap ? "on" : ""}">🧲 snap</button>
      <button data-a="undo" ${undo.length ? "" : "disabled"}>↶ Undo</button>
    </div>
    <div class="sec">${o ? `<b>Selected:</b> ${what}
      <div id="ged-fields"></div>
      <div class="row">
        <button data-a="parent">⬆ bigger [</button><button data-a="child" ${o.children.length ? "" : "disabled"}>⬇ smaller ]</button>
        <button data-a="focus">🎯 Look (F)</button>
      </div>
      <div class="row">
        <button data-a="clone">⧉ Clone (Ctrl+D)</button><button data-a="del">🗑 Delete</button>
        <button data-a="reset" ${o.userData.__edAdded ? "disabled" : ""}>↺ Reset</button>
      </div>` : `<b>Nothing selected</b> — click something in the world`}
    </div>
    <div class="sec lib"><b>➕ Add</b> ${placing ? `— click where it goes <button data-a="noplace">✕ stop</button>` : "— pick one, then click the world"}
      ${LIBRARY.map(([cat, items]) => `<div style="margin-top:5px;color:#c9b6dc">${cat}</div>${items.map(([n, url]) => `<button data-place="${url}" class="${placing === url ? "on" : ""}">${n}</button>`).join("")}`).join("")}
    </div>
    <div class="sec row">
      <button data-a="thistle">🐭 Put Thistle here</button>
      <button data-a="book">📖 Item Book</button>
      <button data-a="exit">▶ Back to game (F2)</button>
    </div>
    <div class="help">🖱 hold <b>right mouse</b> + WASD to fly · Q/E down/up · Shift fast · wheel = fly speed<br>
      click = select · Alt-click = one piece · drag the arrows/rings<br>
      Del delete · Ctrl+D clone · Ctrl+Z undo · Esc deselect<br>
      Saves by itself into <i>public/game-edits.json</i>.<br>
      ⚠️ moving or deleting a building doesn't move its invisible walls (yet).</div>`;
  drawFields();
}
function drawFields() {
  const f = panel && panel.querySelector("#ged-fields");
  if (!f || !selected) return;
  const o = selected;
  const row = (lbl, k, vals) => `<div class="xyz"><span>${lbl}</span>${vals.map((v, i) => `<input data-f="${k}${i}" value="${v}">`).join("")}</div>`;
  const e = new THREE.Euler().setFromQuaternion(o.quaternion, "YXZ");
  f.innerHTML =
    row("📍", "p", o.position.toArray().map((v) => Math.round(v * 100) / 100)) +
    row("⟳", "r", [deg(e.x), deg(e.y), deg(e.z)]) +
    row("⤢", "s", o.scale.toArray().map((v) => Math.round(v * 1000) / 1000));
}
function onFieldChange(e) {
  const k = e.target.dataset.f;
  if (!k || !selected) return;
  const o = selected;
  const v = parseFloat(e.target.value);
  if (!isFinite(v)) return drawFields();
  pushUndo(o);
  const i = +k[1];
  if (k[0] === "p") o.position.setComponent(i, v);
  if (k[0] === "s") o.scale.setComponent(i, v);
  if (k[0] === "r") {
    const eu = new THREE.Euler().setFromQuaternion(o.quaternion, "YXZ");
    eu[["x", "y", "z"][i]] = THREE.MathUtils.degToRad(v);
    o.quaternion.setFromEuler(eu);
  }
  record(o);
  if (selBox) selBox.update();
}
function onPanelClick(e) {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.place) return setPlacing(placing === b.dataset.place ? null : b.dataset.place);
  const a = b.dataset.a;
  if (a === "translate" || a === "rotate" || a === "scale") tc.setMode(a);
  if (a === "space") tc.setSpace(tc.space === "local" ? "world" : "local");
  if (a === "snap") {
    const s = !tc.translationSnap;
    tc.setTranslationSnap(s ? 0.5 : null);
    tc.setRotationSnap(s ? THREE.MathUtils.degToRad(15) : null);
    tc.setScaleSnap(s ? 0.1 : null);
  }
  if (a === "undo") doUndo();
  if (a === "parent") climb(1);
  if (a === "child") climb(-1);
  if (a === "focus") focusSel();
  if (a === "clone") clone();
  if (a === "del") del();
  if (a === "reset") resetSel();
  if (a === "noplace") setPlacing(null);
  if (a === "exit") return exit();
  if (a === "book") window.dispatchEvent(new Event("ww-open-itembook"));
  if (a === "thistle") {
    // (drop Thistle wherever the middle of the screen is looking)
    ray.setFromCamera(new THREE.Vector2(0, 0), ctx.camera);
    const roots = ctx.scene.children.filter((c) => c.userData.editKey && c.visible);
    const h = ray.intersectObjects(roots, true)[0];
    const p = h ? h.point : look.pos;
    exit();
    ctx.teleport(p.x, p.z);
    return;
  }
  drawPanel();
}
function climb(dir) {
  if (!selected) return;
  if (dir > 0) {
    const p = selected.parent;
    if (p && !p.userData.editKey && !p.userData.editHolder) select(p);
  } else if (selected.children.length) select(selected.children.find((c) => c.isMesh || c.children.length) || selected.children[0]);
}

// ---------------------------------------------------------------- keys (the game doesn't see them while editing)
function typing(e) {
  return e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA");
}
window.addEventListener(
  "keydown",
  (e) => {
    if (!on || e.code === "F2") return;
    if (typing(e)) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    held[e.code] = true;
    if (rmb) return; // (flying: WASDQE move the camera)
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.code === "KeyZ") return doUndo();
    if (ctrl && e.code === "KeyD") return clone();
    if (e.code === "KeyW") tc.setMode("translate");
    if (e.code === "KeyE") tc.setMode("rotate");
    if (e.code === "KeyR") tc.setMode("scale");
    if (e.code === "KeyF") focusSel();
    if (e.code === "Delete" || e.code === "Backspace") del();
    if (e.code === "BracketLeft") climb(1);
    if (e.code === "BracketRight") climb(-1);
    if (e.code === "Escape") placing ? setPlacing(null) : select(null);
    drawPanel();
  },
  true
);
window.addEventListener(
  "keyup",
  (e) => {
    if (!on) return;
    held[e.code] = false;
    if (!typing(e)) e.stopImmediatePropagation();
  },
  true
);
