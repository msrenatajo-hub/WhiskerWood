// ============================================================
//  WhiskerWood — ⌨️ CHANGED KEYS
//  Every part of the game listens for the ORIGINAL keys (KeyE, Space…).
//  So when you change "Talk" to R, this file hears R first and passes the
//  game an E instead — nothing else has to know. Keys you haven't touched
//  go straight through.
//
//  settingsMenu.js (main.js's very first import) brings this in, so it hears
//  each key before the game does.
// ============================================================

import { ALL, settingValue, isChanged, onSetting } from "./settings.js";

const KEYS = ALL.filter((s) => s.type === "key");
const OWNER = {}; // original key → the setting it belongs to
for (const s of KEYS) for (const c of s.value) if (c) OWNER[c] = s;

// ---------------------------------------------------------------- 🏷️ friendly key names
const KEY_NAMES = {
  ShiftLeft: "Left Shift", ShiftRight: "Right Shift", CapsLock: "Caps Lock",
  ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", PageUp: "Page Up", PageDown: "Page Down",
  Slash: "/", Backslash: "\\", Period: ".", Comma: ",", Semicolon: ";", Quote: "'", Backquote: "`",
  BracketLeft: "[", BracketRight: "]", Minus: "-", Equal: "=",
};
export function keyName(code) {
  if (!code) return "—";
  return KEY_NAMES[code] || code.replace(/^Key|^Digit/, "").replace(/^Numpad/, "Num ");
}
/** Keys the browser or the game needs for itself (Ctrl+W would close the window mid-sprint!) */
export const reservedKey = (code) => !code || /^(Control|Alt|Meta|F\d|Escape|Enter|ContextMenu|PrintScreen|OS)/.test(code);

// ---------------------------------------------------------------- 🔀 which key does what now
let map = {}; // the key you press → the original key(s) the game should hear
function rebuild() {
  releaseAll();
  map = {};
  for (const c of Object.keys(OWNER)) map[c] = []; // (an original key nobody uses any more does nothing)
  for (const s of KEYS) {
    settingValue(s.id).forEach((c, slot) => {
      if (!c) return;
      const target = s.value.includes(c) ? c : s.value[slot] || s.value[0];
      (map[c] ||= []).push(target);
    });
  }
  // 🛷 sledding follows the Caps Lock LIGHT — with another key, we keep our own on/off
  const sled = settingValue("keySled").filter(Boolean);
  const own = !(sled.length === 1 && sled[0] === "CapsLock");
  if (own !== ownSled) {
    ownSled = own;
    window.__wwForceCaps = own ? false : undefined;
  }
}
let ownSled = false;

// ---------------------------------------------------------------- 👂 hearing and passing on
const mine = new WeakSet(); // the key events we made ourselves
const held = new Map(); // original key → the real keys holding it down
const toggled = new Set(); // sprint / look, while they're switched on

function send(type, code, from) {
  const e = new KeyboardEvent(type, {
    code, key: code === "Space" ? " " : /^(Key|Digit)/.test(code) ? code.slice(-1).toLowerCase() : code,
    bubbles: true, cancelable: true, repeat: !!(from && from.repeat),
    shiftKey: !!(from && from.shiftKey), modifierCapsLock: !!(from && from.getModifierState && from.getModifierState("CapsLock")),
  });
  mine.add(e);
  ((from && from.target) || window).dispatchEvent(e);
  return e.defaultPrevented;
}
function releaseAll() {
  for (const code of new Set([...held.keys(), ...toggled])) send("keyup", code);
  held.clear();
  toggled.clear();
}
const photoMode = () => document.getElementById("hud")?.style.visibility === "hidden";
/** Shift and F can switch on and off instead of being held (Accessibility) */
function toggleKey(code) {
  if (photoMode()) return null; // (F tilts the camera there)
  if (/^Shift/.test(code) && settingValue("sprintMode") === "Toggle") return "ShiftLeft";
  if (code === "KeyF" && settingValue("lookMode") === "Toggle") return "KeyF";
  return null;
}
/** Typing, editing the world, or a game that counts with the number keys? Then keys are just keys. */
function leaveAlone(e) {
  if (!e.isTrusted || mine.has(e)) return true;
  if (e.type === "keydown" && document.querySelector("#ww-settings[open]")) return true; // (the menu wants the real keys)
  const t = e.target;
  if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return true;
  if (document.getElementById("ged-overlay")) return true; // (🛠️ the F2 editor has its own keys)
  if (/^(Digit|Numpad)/.test(e.code)) {
    const flute = document.getElementById("ww-flute");
    if (flute && flute.style.display === "flex") return true;
    const middle = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    if (middle && middle.id !== "game" && middle !== document.body && middle !== document.documentElement) return true;
  }
  return false;
}
function onKey(e) {
  if (leaveAlone(e)) return;
  const down = e.type === "keydown";
  const targets = map[e.code];
  if (!targets) return; // (a key we know nothing about)
  if (targets.length === 1 && targets[0] === e.code && !toggleKey(e.code) && !(ownSled && e.code === "CapsLock")) return;
  e.stopImmediatePropagation();
  let stop = e.code === "Space" || e.code === "Tab"; // (…or it would press whatever button you clicked last)
  for (const code of targets) {
    const tog = toggleKey(code);
    if (tog) {
      if (!down || e.repeat) continue;
      if (toggled.delete(tog)) send("keyup", tog, e);
      else {
        toggled.add(tog);
        send("keydown", tog, e);
      }
      continue;
    }
    if (down) {
      if (code === "CapsLock" && ownSled && !e.repeat) window.__wwForceCaps = !window.__wwForceCaps;
      if (!held.has(code)) held.set(code, new Set());
      held.get(code).add(e.code);
      stop = send("keydown", code, e) || stop;
    } else {
      const by = held.get(code);
      if (by) by.delete(e.code);
      if (by && by.size) continue; // (its other key is still down)
      held.delete(code);
      send("keyup", code, e);
    }
  }
  if (stop) e.preventDefault();
}
window.addEventListener("keydown", onKey, true);
window.addEventListener("keyup", onKey, true);
window.addEventListener("blur", releaseAll); // (we won't hear the key come up)
onSetting([...KEYS.map((s) => s.id), "sprintMode", "lookMode"], rebuild);
rebuild();

// ---------------------------------------------------------------- 💬 the right key names in what you read
const codeOf = (c) => (/\d/.test(c) ? "Digit" : "Key") + c;
/** the key(s) for a setting, to read: "R" or "R / ↑" */
export const keysText = (id) => settingValue(id).filter(Boolean).map(keyName).join(" / ") || "(no key)";
function nameNow(letter) {
  const s = OWNER[codeOf(letter)];
  if (!s || !isChanged(s.id)) return letter;
  return keyName(settingValue(s.id).find(Boolean)).replace("—", "(no key)");
}
/** "Press E to talk" → "Press R to talk", if you changed it. Works on plain text and on HTML. */
export function showKeys(text) {
  return String(text)
    .replace(/(<(?:b|kbd)>)([A-Z0-9])(?=<\/(?:b|kbd)>)/g, (_, tag, k) => tag + nameNow(k))
    .replace(/\b([Pp]ress|[Hh]old|[Tt]ap|[Uu]se) ([A-Z0-9])\b(?!['’])/g, (_, verb, k) => `${verb} ${nameNow(k)}`)
    .replace(/\(([A-Z]) (?=to |again)/g, (_, k) => `(${nameNow(k)} `);
}
/** one key from the Help Book ("Z", "Space", "Shift") → what it is now; anything else stays as it is */
export function keyNow(text) {
  const code = { Space: "Space", Shift: "ShiftLeft", "Caps Lock": "CapsLock" }[text] || (/^[A-Z0-9]$/.test(text) ? codeOf(text) : null);
  const s = code && OWNER[code];
  return s && isChanged(s.id) ? keysText(s.id) : text;
}
