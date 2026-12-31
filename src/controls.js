// ============================================================
//  WhiskerWood — CONTROLS YOU EARN 🔓
//  You start with just the basics (walk, jump, look, use, backpack…).
//  Every other key is LOCKED until the game gives it to you — the flute
//  when you own a flute, the dragon when you have a dragon, K when you
//  become the Moonkeeper. A locked key does nothing at all, and it isn't
//  on the list at the top left. The moment it unlocks, it's added to the
//  list with a little 🔓 NEW! and a message.
//
//  Imported straight after boot.js so its key gate runs before any
//  other part of the game hears the key.
// ============================================================

import { isChanged, onSetting, ALL as SETTINGS } from "./settings.js";
import { keysText } from "./settingsKeys.js";
import { minigameOpen } from "./minigames.js";
import { released } from "./unlocks.js";

// each control: [id, keys it owns, the line on the list, unlocked?(story, city, src)]
// (null = always yours)
const CONTROLS = [
  ["walkF", [], "W / ↑ &nbsp;— walk forward", null],
  ["walkB", [], "S / ↓ &nbsp;— walk backward", null],
  ["turnL", [], "A / ← &nbsp;— turn left", null],
  ["turnR", [], "D / → &nbsp;— turn right", null],
  ["jump", [], "Space — jump (again in mid-air: double jump!)", null],
  ["sprint", [], "Shift — sprint (15s, then rests)", null],
  ["slow", [], "G — 🐾 walk slowly (press again for normal speed)", null],
  ["use", [], "E — talk, gather, use (craft at the stump)", null],
  ["look", [], "F — look at the sky · by something odd: look closely 🔍", null],
  ["pack", [], "B — look in your backpack", null],
  ["grab", [], "9 — grab / drop with teeth", null],
  ["nest", [], "X — get in / out of the nest", null],
  ["help", [], "<b>Z — ❓ the Help Book (EVERYTHING explained)</b>", null],
  ["settings", [], "Esc — ⚙️ settings", null],
  // ---- 🔓 earned along the way ----
  ["map", ["KeyM", "Slash"], "M — 🗺️ the map", (st) => st.phase > 1 || !!(st.done && st.done.seat)], // (Teacher Willow's map lesson)
  ["gear", ["KeyT"], "T — ✨ take crafted gear as an ability (stand by it)", (st) => !!(st.abilities && Object.keys(st.abilities).length) || !!(st.p4 && st.p4.made && Object.keys(st.p4.made).length)],
  ["journal", ["KeyJ"], "J — Thistle's journal (the story so far)", (st) => st.phase >= 2],
  ["story", ["KeyI"], "I — 📜 your storybook (the tale of your adventure)", (st) => st.phase >= 2],
  ["photo", ["KeyP"], "P — 📸 photo mode", (st) => st.phase >= 2],
  ["village", ["KeyO"], "O — 🏘️ your village board (in the forest)", (st) => st.phase >= 3 && released("village")],
  ["quests", ["KeyQ"], "Q — ⚔️ Quest Log (choose a quest!)", (st) => st.phase >= 6],
  ["book", ["KeyN"], "N — 📖 Collection Book (bugs, fish, fossils, secrets)", (st, C) => {
    const b = C.book || {};
    return ["bugs", "fish", "fossils"].some((k) => b[k] && Object.keys(b[k]).length) || Object.keys(C.secrets || {}).length > 0;
  }],
  ["mail", ["KeyL"], "L — 📬 your mailbox (orders and letters from friends)", (st, C) => (C.letters || []).length > 0],
  ["titles", ["KeyY"], "Y — 🏆 your titles & badges", (st, C) => Object.keys(C.badges || {}).length > 0],
  ["flute", ["KeyU"], "U — 🪈 play your reed flute (keys 1–8, Esc to stop)", (st, C) => !!(C.owned || {}).reedflute],
  ["caps", ["CapsLock"], "Caps Lock — belly-sled on snow · ride your pony 🐴", (st) => st.phase >= 9],
  ["sprig", ["KeyH"], "H — 🧑‍🎓 talk to Sprig, your apprentice (Life Goal tips)", (st) => !!(st.p12 && st.p12.apprentice)],
  ["goals", ["KeyC"], "C — 🏡 your Life Goals (optional)", (st) => st.phase >= 12],
  ["dragon", ["Digit1", "Numpad1"], "1 — 🐉 call your dragon (fly · 🏁 race · choose who to ride)", (st, C) => !!C.dragon],
  ["roads", ["KeyK"], "K — 🛤️ travel the old roads", (st, C, src) => !!(src.moonkeeper && src.moonkeeper())],
];
// ⌨️ the control on this list → its key setting (settings.js)
const SETTING = {
  walkF: "keyForward", walkB: "keyBack", turnL: "keyLeft", turnR: "keyRight", jump: "keyJump", sprint: "keySprint", slow: "keySlow",
  use: "keyUse", look: "keyLook", pack: "keyPack", grab: "keyGrab", nest: "keyNest", help: "keyHelp", map: "keyMap", gear: "keyGear",
  journal: "keyJournal", story: "keyStory", photo: "keyPhoto", village: "keyVillage", quests: "keyQuests", book: "keyBook", mail: "keyMail",
  titles: "keyTitles", flute: "keyFlute", caps: "keySled", sprig: "keySprig", goals: "keyGoals", dragon: "keyDragon", roads: "keyRoads",
};
/** its line on the list — with the key YOU chose, if you changed it */
function lineFor(c) {
  const s = SETTING[c[0]];
  if (!s || !isChanged(s)) return c[2];
  return c[2].replace(/^(<b>)?.*?—/, (_, b) => `${b || ""}${keysText(s)} —`);
}
const BY_KEY = {};
for (const c of CONTROLS) for (const k of c[1]) BY_KEY[k] = c;

let src = null; // { story(), city(), moonkeeper(), say(msg) } — handed over by main.js
const q = new URLSearchParams(location.search);
const ALL = q.has("designer") || q.has("give") || q.has("allkeys"); // (cheats/tests: every key)
let known = null; // ids unlocked last time we looked (null until the first look)
const fresh = {}; // id → time it unlocked (for the 🔓 NEW! tag)

/** Is this control yours yet? */
export function controlUnlocked(id) {
  const c = CONTROLS.find((x) => x[0] === id);
  if (!c || !c[3] || ALL) return true;
  if (!src) return false;
  try {
    return !!c[3](src.story() || { phase: 1, done: {} }, src.city() || {}, src);
  } catch {
    return false;
  }
}
window.__wwControls = { ok: controlUnlocked, list: () => CONTROLS.filter((c) => controlUnlocked(c[0])).map((c) => c[0]) }; // (tests)

// ---- 🚫 the gate: a locked key never reaches the rest of the game ----
function typing(e) {
  const t = e.target;
  return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
}
function busyWithDigits() {
  // (the flute, contests, shops and mini-games use number keys for their own things)
  const fl = document.getElementById("ww-flute");
  return (fl && fl.style.display === "flex") || document.querySelector("#shop.open");
}
window.addEventListener(
  "keydown",
  (e) => {
    const c = BY_KEY[e.code];
    if (!c || typing(e) || minigameOpen()) return;
    if ((e.code === "Digit1" || e.code === "Numpad1") && busyWithDigits()) return;
    if (e.code === "Slash" && document.querySelector("#shop.open")) return;
    if (controlUnlocked(c[0])) return;
    e.stopImmediatePropagation(); // (locked: nobody else hears it)
  },
  true
);

// ---- 📋 the list at the top left ----
function draw() {
  const hud = document.getElementById("hud");
  if (!hud) return;
  const now = performance.now();
  const rows = CONTROLS.filter((c) => controlUnlocked(c[0])).map((c) => {
    const isNew = fresh[c[0]] && now - fresh[c[0]] < 60000;
    return `<div${isNew ? ' class="ctl-new"' : ""}>${lineFor(c)}${isNew ? ' <span class="ctl-tag">🔓 NEW!</span>' : ""}</div>`;
  });
  hud.innerHTML = `<strong>🐭 WhiskerWood</strong>${rows.join("")}<div>🚪 Walk into the wall hole → go outside!</div>`;
}
function check() {
  const ids = CONTROLS.filter((c) => controlUnlocked(c[0])).map((c) => c[0]);
  const sig = ids.join(",");
  if (known === null) {
    known = ids;
    draw();
    return;
  }
  const added = ids.filter((id) => !known.includes(id));
  const anyStale = Object.values(fresh).some((t) => performance.now() - t > 60000 && performance.now() - t < 61500);
  if (added.length) {
    for (const id of added) fresh[id] = performance.now();
    const c = CONTROLS.find((x) => x[0] === added[0]);
    const label = lineFor(c).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ");
    // (a moment later — so it doesn't talk over whatever just unlocked it)
    if (src && src.say) setTimeout(() => src.say(`🔓 NEW CONTROL! ${label}${added.length > 1 ? ` (+${added.length - 1} more — see the list)` : ""}`, true), 4500);
  }
  if (added.length || anyStale || sig !== known.join(",")) {
    known = ids;
    draw();
  }
}

draw(); // (just the basics until the save is loaded)
onSetting(SETTINGS.filter((s) => s.type === "key").map((s) => s.id), draw);

/** main.js hands over where to look (story save, city save, Moonkeeper?) and how to talk. */
export function initControls(sources) {
  src = sources;
  check();
  setInterval(check, 1000);
}

// a little style for the 🔓 NEW! tag
const css = document.createElement("style");
css.textContent = `#hud .ctl-new{color:#ffe28a;text-shadow:0 0 6px rgba(255,210,90,.7)}#hud .ctl-tag{font-size:10px;background:#c8902a;color:#fff;border-radius:6px;padding:0 4px;margin-left:3px}`;
document.head.appendChild(css);
