// ============================================================
//  WhiskerWood — ⚙️ THE SETTINGS MENU (Esc)
//  Tabs down the side, settings on the right, the game paused behind it.
//  This is only the menu: the list of settings (and their values) is in
//  settings.js, and what they DO is in settingsKeys.js, settingsEffects.js,
//  sound.js, or right where they matter — search for settingValue("…").
//
//  main.js imports this first, so while the menu is open its key gate runs
//  before any other part of the game hears the key.
// ============================================================

import { TABS, ALL, ABOUT, BY_ID, settingsOn, settingValue, setSetting, resetSettings, reloadNeeded, saveSettings, startTrying, unsaved, undoUnsaved, stopTrying, onSetting } from "./settings.js";
import { keyName, reservedKey } from "./settingsKeys.js";
import { menuClick } from "./sound.js";
import "./frameRate.js";

// ---------------------------------------------------------------- 🧱 building it
let game = { busy: () => false, unlocked: () => true, save: () => {} }; // (handed over by main.js)
let dialog = null;
let tab = TABS[0][0];
let listening = null; // { id, slot, button } while a key box waits for its new key
let relock = null; // the canvas that had the mouse before we opened
let sure = false; // "Reset" was pressed once — the next press really does it

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function controlHTML(s) {
  if (s.type === "slider")
    return `<input type="range" id="set-${s.id}" data-id="${s.id}" min="${s.min}" max="${s.max}" step="${s.step}"><output for="set-${s.id}"></output>`;
  if (s.type === "toggle")
    return `<button type="button" class="switch" role="switch" id="set-${s.id}" data-id="${s.id}" aria-labelledby="lab-${s.id}"></button>`;
  if (s.type === "choice")
    return `<div class="stepper" role="group" aria-labelledby="lab-${s.id}">
      <button type="button" data-id="${s.id}" data-step="-1" aria-label="Previous">‹</button>
      <output aria-live="polite"></output>
      <button type="button" data-id="${s.id}" data-step="1" aria-label="Next">›</button></div>`;
  return [0, 1].map((slot) => `<button type="button" class="keybox" data-id="${s.id}" data-slot="${slot}"></button>`).join("");
}
function rowHTML(s) {
  const label = s.type === "slider" ? `<label id="lab-${s.id}" for="set-${s.id}">${esc(s.name)}</label>` : `<span id="lab-${s.id}">${esc(s.name)}</span>`;
  return `<div class="row ${s.type}${s.top ? " wide" : ""}" data-row="${s.id}" data-about="${s.id}"><div class="label">${label}${s.note ? `<small>${esc(s.note)}</small>` : ""}</div><div class="control">${controlHTML(s)}</div></div>`;
}
function build() {
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  dialog = document.createElement("dialog");
  dialog.id = "ww-settings";
  dialog.setAttribute("aria-labelledby", "ww-settings-title");
  dialog.innerHTML = `<div class="panel">
    <header><h2 id="ww-settings-title">Settings</h2><button type="button" class="resume" data-act="close" data-about="close">Back to game <kbd>Esc</kbd></button></header>
    <div class="tabs" role="tablist" aria-label="Settings" aria-orientation="vertical">
      ${TABS.map(([id, icon, name]) => `<button type="button" role="tab" id="tab-${id}" data-tab="${id}" data-about="tab-${id}" aria-controls="ww-settings-page"><span aria-hidden="true">${icon}</span>${name}</button>`).join("")}
    </div>
    <div class="page" id="ww-settings-page" role="tabpanel" tabindex="-1"></div>
    <footer><p class="status" role="status"></p>
      <button type="button" data-act="reload" data-about="reload" hidden>Reload to apply</button>
      <button type="button" data-act="reset-page" data-about="reset-page">Reset this page</button>
      <button type="button" data-act="reset" data-about="reset">Reset</button>
      <button type="button" class="save" data-act="save" data-about="save">Save</button></footer>
  </div>
  <div class="ask" role="alertdialog" aria-labelledby="ww-ask-title" aria-describedby="ww-ask-text" hidden>
    <div><h3 id="ww-ask-title">Save your changes?</h3>
      <p id="ww-ask-text">You changed your settings but didn't save them.</p>
      <p class="trouble" role="status"></p>
      <div class="answers">
        <button type="button" data-act="ask-stay" data-about="ask-stay">Keep editing</button>
        <button type="button" data-act="ask-undo" data-about="ask-undo">Don't save</button>
        <button type="button" class="save" data-act="ask-save" data-about="ask-save">Save</button></div></div>
  </div>
  <div class="tip" id="ww-settings-tip" role="tooltip" hidden></div>`;
  document.body.appendChild(dialog);
  initTips();

  dialog.addEventListener("click", onClick);
  dialog.addEventListener("input", (e) => {
    const s = BY_ID[e.target.dataset.id];
    if (!s || s.type !== "slider") return;
    calm();
    setSetting(s.id, +e.target.value); // (it's redrawn by onSetting below)
  });
  dialog.addEventListener("change", (e) => /^vol/.test(e.target.dataset.id) && menuClick()); // (let go of a volume: hear it)
  dialog.addEventListener("cancel", (e) => e.preventDefault()); // (Esc is handled below)
  dialog.addEventListener("close", onClosed);
  dialog.addEventListener("focusout", (e) => listening && e.target === listening.button && stopListening());
  // whatever changes a setting — this menu, a preset, the V key — the menu shows it
  for (const s of ALL)
    onSetting(s.id, () => {
      refresh(s);
      refresh(BY_ID.quality);
      dialog.querySelector("[data-act=reload]").hidden = !reloadNeeded();
    });
}
// ---------------------------------------------------------------- 💬 what does this do?
// Point at anything (or Tab to it) and a little note explains it.
let tipFor = null; // what we're pointing at
let tipTimer = null;
function initTips() {
  const about = (e) => (e.target.closest ? e.target.closest("[data-about]") : null);
  dialog.addEventListener("pointerover", (e) => {
    const el = about(e);
    if (el !== tipFor) pointAt(el, 350); // (a short wait, so it doesn't flicker as you cross the menu)
  });
  dialog.addEventListener("pointerleave", () => pointAt(null));
  dialog.addEventListener("pointerdown", () => showTip(false)); // (out of the way while you drag or click)
  dialog.querySelector(".page").addEventListener("scroll", () => showTip(false));
  dialog.addEventListener("keyup", (e) => /^(Tab|Arrow)/.test(e.code) && e.target.matches(":focus-visible") && about(e) !== tipFor && pointAt(about(e), 350));
}
function pointAt(el, wait = 0) {
  showTip(false);
  tipFor = el;
  if (el) tipTimer = setTimeout(() => showTip(true), wait);
}
function showTip(on) {
  clearTimeout(tipTimer);
  const tip = dialog.querySelector(".tip");
  tip.hidden = !on;
  if (!on || !tipFor || !tipFor.isConnected || listening) return void (tip.hidden = true);
  tip.textContent = ABOUT[tipFor.dataset.about];
  // just under it, or just above if there's no room
  const at = tipFor.getBoundingClientRect();
  const { width, height } = tip.getBoundingClientRect();
  const under = at.bottom + 6 + height < innerHeight;
  tip.style.left = Math.max(8, Math.min(at.left, innerWidth - width - 8)) + "px";
  tip.style.top = (under ? at.bottom + 6 : Math.max(8, at.top - height - 6)) + "px";
}
/** "Reset" only stays armed until you do something else */
function calm() {
  if (!sure) return;
  sure = false;
  dialog.querySelector("[data-act=reset]").textContent = "Reset";
  say("");
}

/** draw one tab from scratch (switching tabs, or after a reset) */
function drawTab(id) {
  if (tipFor && !tipFor.dataset.tab) pointAt(null);
  stopListening();
  calm();
  tab = id;
  const sections = TABS.find((t) => t[0] === id)[3];
  for (const b of dialog.querySelectorAll("[role=tab]")) {
    const on = b.dataset.tab === id;
    b.setAttribute("aria-selected", on);
    b.tabIndex = on ? 0 : -1;
    if (on) b.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  const page = dialog.querySelector(".page");
  page.setAttribute("aria-labelledby", "tab-" + id);
  let hidden = false;
  page.innerHTML = sections
    .map(([title, rows, hint]) => {
      // (keys you haven't earned yet stay a surprise — same as the list at the top left)
      const mine = rows.filter((s) => !s.unlock || game.unlocked(s.unlock));
      if (mine.length < rows.length) hidden = true;
      return mine.length ? `<section><h3>${title}</h3>${hint ? `<p class="hint">${hint}</p>` : ""}${mine.map(rowHTML).join("")}</section>` : "";
    })
    .join("");
  if (hidden) page.insertAdjacentHTML("beforeend", `<p class="more">More keys appear here as you unlock them.</p>`);
  page.scrollTop = 0;
  dialog.querySelector("[data-act=reload]").hidden = !reloadNeeded();
  say("");
  for (const s of settingsOn(id)) refresh(s);
}

/** show a setting's value on its control */
function refresh(s) {
  const row = dialog.querySelector(`[data-row="${s.id}"]`);
  if (!row) return;
  const v = settingValue(s.id);
  if (s.type === "slider") {
    const input = row.querySelector("input");
    input.value = v;
    input.style.setProperty("--fill", ((v - s.min) / (s.max - s.min)) * 100 + "%");
    const words = s.top && v === s.max ? s.top : v + s.unit;
    input.setAttribute("aria-valuetext", words);
    row.querySelector("output").textContent = words;
  } else if (s.type === "toggle") {
    const b = row.querySelector(".switch");
    b.setAttribute("aria-checked", v);
    b.textContent = v ? "On" : "Off";
  } else if (s.type === "choice") {
    const i = s.options.indexOf(v);
    row.querySelector("output").textContent = v;
    const [prev, next] = row.querySelectorAll("button");
    // (aria-disabled, not disabled: a disabled button would drop the keyboard focus)
    prev.setAttribute("aria-disabled", i <= 0);
    next.setAttribute("aria-disabled", i >= s.options.length - 1);
  } else {
    row.querySelectorAll(".keybox").forEach((b, slot) => {
      const waiting = listening && listening.id === s.id && listening.slot === slot;
      b.textContent = waiting ? "Press a key" : keyName(v[slot]);
      b.classList.toggle("waiting", !!waiting);
      b.classList.toggle("clash", !waiting && !!v[slot] && usersOf(v[slot]).length > 1);
      b.setAttribute("aria-label", `${s.name}, ${slot ? "second" : "first"} key: ${waiting ? "press a key" : v[slot] ? keyName(v[slot]) : "not set"}`);
    });
  }
}
const visibleKeys = () => ALL.filter((s) => s.type === "key" && (!s.unlock || game.unlocked(s.unlock)));
const usersOf = (code) => visibleKeys().filter((s) => settingValue(s.id).includes(code));
function say(text) {
  dialog.querySelector(".status").textContent = text;
}

// ---------------------------------------------------------------- 👆 clicking
function onClick(e) {
  if (e.target === dialog) return; // (a stray click on the dark edge doesn't lose your place)
  const b = e.target.closest("button");
  if (!b) return;
  if (b.getAttribute("aria-disabled") !== "true") menuClick(b.dataset.tab ? 760 : 620);
  if (b.dataset.act === "reset") {
    if (!sure) {
      sure = true;
      b.textContent = "Reset everything?";
      return say("This resets every page, keys too. Press again to do it.");
    }
    resetSettings();
    drawTab(tab);
    return say("Every setting is back to how the game starts out.");
  }
  calm();
  if (b.dataset.tab) return drawTab(b.dataset.tab);
  if (b.dataset.act === "close") return leave();
  if (b.dataset.act === "ask-stay") return ask(false);
  if (b.dataset.act === "ask-undo") {
    undoUnsaved();
    return closeSettings();
  }
  if (b.dataset.act === "ask-save") {
    if (!saveSettings()) return void (dialog.querySelector(".ask .trouble").textContent = "Couldn't save. Your browser's storage may be full.");
    game.save();
    return closeSettings();
  }
  if (b.dataset.act === "save") {
    const settings = saveSettings();
    const all = game.save() && settings;
    return say(all ? "Saved! Your settings and your game are safe." : settings ? "Your settings are saved, but the game can't be saved right now." : "Couldn't save. Your browser's storage may be full.");
  }
  if (b.dataset.act === "reset-page") {
    resetSettings(settingsOn(tab));
    drawTab(tab);
    return say(`${TABS.find((t) => t[0] === tab)[2]} is back to how the game starts out.`);
  }
  if (b.dataset.act === "reload") {
    saveSettings();
    game.save();
    return location.reload();
  }
  const s = BY_ID[b.dataset.id];
  if (!s) return;
  if (s.type === "toggle") setSetting(s.id, !settingValue(s.id));
  if (s.type === "choice") {
    const next = s.options[s.options.indexOf(settingValue(s.id)) + +b.dataset.step];
    if (next === undefined) return;
    if (s.id === "displayMode") return changeScreen(next);
    setSetting(s.id, next);
  }
  if (s.type === "key") return listen(s, +b.dataset.slot, b);
}

// ---------------------------------------------------------------- 🖥️ fullscreen
const wholeScreen = matchMedia("(display-mode: fullscreen)"); // (F11, or the launcher)
function changeScreen(want) {
  if (want === "Fullscreen") {
    document.documentElement
      .requestFullscreen()
      .then(() => navigator.keyboard?.lock?.(["Escape"])) // (or the browser would use Esc to leave fullscreen)
      .catch(() => say("Your browser didn't allow fullscreen. Try F11."));
  } else if (document.fullscreenElement) document.exitFullscreen();
  else say("Press F11 to leave this fullscreen."); // (a page can't undo a fullscreen it didn't start)
}
function checkScreen() {
  setSetting("displayMode", document.fullscreenElement || wholeScreen.matches ? "Fullscreen" : "Windowed");
}
document.addEventListener("fullscreenchange", () => {
  checkScreen();
  // (going fullscreen puts the page on top of the menu — so put the menu back on top)
  if (settingsOpen()) {
    const at = document.activeElement;
    reopening = true;
    dialog.close();
    dialog.showModal();
    if (at && dialog.contains(at)) at.focus();
  }
});
wholeScreen.addEventListener("change", checkScreen);
let reopening = false;
checkScreen();

// ---------------------------------------------------------------- 🎹 changing a key
function listen(s, slot, button) {
  stopListening();
  listening = { id: s.id, slot, button };
  refresh(s);
  say(`Press a key for “${s.name}”. Esc cancels, Backspace clears.`);
}
function stopListening() {
  if (!listening) return;
  const s = BY_ID[listening.id];
  listening = null;
  refresh(s);
  say("");
}
function hearKey(code) {
  const { id, slot } = listening;
  const s = BY_ID[id];
  if (code === "Escape") return stopListening();
  const pair = settingValue(id);
  if (code === "Backspace" || code === "Delete") pair[slot] = null;
  else if (reservedKey(code)) return say("The browser needs that key for itself. Try another one.");
  else {
    pair[slot] = code;
    if (pair[1 - slot] === code) pair[1 - slot] = null; // (the same key twice is just one key)
  }
  stopListening();
  setSetting(id, pair);
  for (const k of visibleKeys()) refresh(k); // (a clash shows on both rows)
  const others = pair[slot] ? usersOf(code).filter((k) => k !== s) : [];
  if (others.length) say(`${keyName(code)} is also used for “${others.map((k) => k.name).join("”, “")}”.`);
}

// ---------------------------------------------------------------- 🚪 opening and closing
export const settingsOpen = () => !!dialog && dialog.open;

export function openSettings() {
  if (settingsOpen()) return;
  if (!dialog) build();
  if (document.pointerLockElement) {
    // (in fullscreen, Esc reaches us with the mouse still caught)
    relock = document.pointerLockElement;
    document.exitPointerLock();
  }
  startTrying();
  drawTab(tab);
  ask(false);
  dialog.showModal();
  dialog.querySelector(`#tab-${tab}`).focus();
}
/** Esc, or "Back to game": out you go — but if something isn't saved, ask first */
function leave() {
  if (unsaved()) ask(true);
  else closeSettings();
}
let askedFrom = null; // (where you were, for "Keep editing")
function ask(on) {
  const box = dialog.querySelector(".ask");
  if (box.hidden === !on) return;
  pointAt(null);
  box.hidden = !on;
  box.querySelector(".trouble").textContent = "";
  dialog.querySelector(".panel").inert = on;
  if (on) {
    calm();
    askedFrom = dialog.contains(document.activeElement) ? document.activeElement : null;
    box.querySelector(".save").focus();
  } else if (dialog.open) (askedFrom && askedFrom.isConnected ? askedFrom : dialog.querySelector(`#tab-${tab}`)).focus();
}
export function closeSettings() {
  if (settingsOpen()) dialog.close();
}
function onClosed() {
  // (the "close" news comes a moment late: by then a re-opened menu is open again)
  if (reopening) return void (reopening = false);
  pointAt(null);
  stopListening();
  calm();
  stopTrying();
  closedAt = performance.now();
  if (!escDown) giveMouseBack();
}
// Give mouse look back (the browser may say "too soon" — then a click on the world does it).
// Never while Esc is still down: to the browser Esc means "free the mouse", so it would
// be lost again at once, and losing it opens this menu — you'd press Esc again and again.
let escDown = false;
let closedAt = -1e9;
function giveMouseBack() {
  const canvas = relock;
  relock = null;
  if (!canvas || settingsOpen() || somethingElseOpen()) return;
  try {
    canvas.requestPointerLock()?.catch?.(() => {});
  } catch {}
}
window.addEventListener("keyup", (e) => {
  if (e.code !== "Escape") return;
  escDown = false;
  if (relock && !settingsOpen()) setTimeout(() => !escDown && !settingsOpen() && giveMouseBack(), 150);
}, true);
window.addEventListener("blur", () => (escDown = false));

/** Is some other screen up? Then Esc belongs to it. */
function somethingElseOpen() {
  const a = document.activeElement;
  if (a && (/^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName) || a.isContentEditable)) return true;
  const flute = document.getElementById("ww-flute"); // (sits at the bottom, not the middle)
  if (flute && flute.style.display === "flex") return true;
  // every shop, book, map and mini-game covers the middle of the screen
  const middle = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  if (middle && middle.id !== "game" && middle !== document.body && middle !== document.documentElement) return true;
  return game.busy();
}

let escWasFree = false; // was nothing else open when Esc went down?
window.addEventListener(
  "keydown",
  (e) => {
    if (e.code === "Escape") escDown = true;
    if (!settingsOpen()) {
      // (look now — by the time the key reaches the end, a shop may have closed itself)
      escWasFree = e.code === "Escape" && !e.repeat && !somethingElseOpen();
      return;
    }
    e.stopImmediatePropagation(); // the game doesn't hear keys while the menu is open
    if (listening) {
      e.preventDefault();
      if (!e.repeat) hearKey(e.code);
      return;
    }
    if (e.code === "Escape") {
      e.preventDefault();
      // (at the question, Esc means "not yet": back to the settings)
      if (!e.repeat) dialog.querySelector(".ask").hidden ? leave() : ask(false);
      return;
    }
    const at = e.target.closest && e.target.closest("[role=tab]");
    if (!at) return;
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code];
    const last = TABS.length - 1;
    let i = TABS.findIndex((t) => t[0] === tab);
    if (move) i = (i + move + TABS.length) % TABS.length;
    else if (e.code === "Home") i = 0;
    else if (e.code === "End") i = last;
    else return;
    e.preventDefault();
    drawTab(TABS[i][0]);
    dialog.querySelector(`#tab-${tab}`).focus();
  },
  true
);

// 🖱 with mouse look on, the browser keeps Esc for itself (it frees the mouse and
// never tells us about the key) — so losing the mouse that way opens the menu too.
let gameLetGo = false; // (the game gave the mouse back on purpose: a shop, a mini-game…)
let lockedOn = null;
const letGo = document.exitPointerLock.bind(document);
document.exitPointerLock = () => {
  gameLetGo = true;
  letGo();
};
document.addEventListener("pointerlockchange", () => {
  const had = lockedOn;
  lockedOn = document.pointerLockElement;
  const onPurpose = gameLetGo;
  gameLetGo = false;
  if (lockedOn || !had || onPurpose || settingsOpen()) return;
  if (!document.hasFocus() || somethingElseOpen()) return; // (alt-tabbed away)
  if (performance.now() - closedAt < 200) return; // (you just closed it: stay closed)
  relock = had;
  openSettings();
});

/** main.js hands over: busy() = Esc is taken right now, unlocked(id) = is this control yours yet?, save() = save the game (true if it worked) */
export function initSettingsMenu(g) {
  game = { ...game, ...g };
  // (last in line: anything that wanted this Esc has already had it)
  window.addEventListener("keydown", (e) => {
    if (e.code !== "Escape" || !escWasFree || e.defaultPrevented) return;
    escWasFree = false;
    e.preventDefault();
    openSettings();
  });
}

// ---------------------------------------------------------------- 🎨 how it looks
const CSS = `
#ww-settings{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:24px;background:rgba(12,9,6,.62);color:#f3e9d2;font:16px/1.4 "Segoe UI",system-ui,sans-serif;overflow:hidden}
#ww-settings[open]{display:flex;align-items:center;justify-content:center}
#ww-settings::backdrop{background:none}
#ww-settings .panel{display:grid;grid-template:auto minmax(0,1fr) auto/210px minmax(0,1fr);width:min(960px,100%);height:min(680px,100%);background:#241a12;border:1px solid #5c4630;border-radius:14px;box-shadow:0 18px 60px rgba(0,0,0,.55);overflow:hidden}
#ww-settings header{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 24px;border-bottom:1px solid #45331f}
#ww-settings h2{font:bold 26px Georgia,serif;color:#ffe3a3}
#ww-settings button{font:inherit;color:inherit;background:#3a2b1d;border:1px solid #65503a;border-radius:8px;padding:7px 14px;cursor:pointer}
#ww-settings button:hover{background:#4b3826}
#ww-settings :focus-visible{outline:2px solid #ffd36a;outline-offset:2px}
#ww-settings kbd{font:600 13px/1 "Segoe UI",system-ui,sans-serif;margin-left:6px;padding:2px 6px;border-radius:5px;background:#1a120b;color:#e2cfa9}
#ww-settings .tabs{display:flex;flex-direction:column;gap:4px;padding:16px 12px;background:#1d150e;border-right:1px solid #45331f;overflow:auto;scrollbar-width:thin;scrollbar-color:#65503a transparent}
#ww-settings .tabs button{display:flex;align-items:center;gap:10px;padding:10px 12px;border-color:transparent;background:none;text-align:left;white-space:nowrap;color:#d6c6a6}
#ww-settings .tabs button:hover{background:#2e2217}
#ww-settings .tabs button[aria-selected=true]{background:#e9b949;color:#2a1c0c;font-weight:600}
#ww-settings .page{padding:4px 24px 24px;overflow-y:auto;scrollbar-color:#65503a transparent}
#ww-settings .page:focus{outline:none}
#ww-settings h3{font:bold 18px Georgia,serif;color:#ffe3a3;margin:20px 0 4px}
#ww-settings .row{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:52px;padding:7px 0;border-bottom:1px solid #38291b}
#ww-settings .row:last-child{border-bottom:0}
#ww-settings .label{min-width:0}
#ww-settings small{display:block;font-size:13.5px;color:#b9a684}
#ww-settings .control{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex:0 0 280px}
#ww-settings output{font-variant-numeric:tabular-nums}
#ww-settings .slider output{width:52px;text-align:right}
#ww-settings input[type=range]{flex:1;min-width:0;height:24px;appearance:none;background:none;cursor:pointer;border-radius:6px}
#ww-settings input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#e9b949 var(--fill),#4a3826 var(--fill))}
#ww-settings input[type=range]::-webkit-slider-thumb{appearance:none;width:18px;height:18px;margin-top:-6px;border-radius:50%;background:#fff0cc;border:2px solid #7a5a22}
#ww-settings input[type=range]::-moz-range-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#e9b949 var(--fill),#4a3826 var(--fill))}
#ww-settings .switch{position:relative;width:84px;padding-left:40px;text-align:left}
#ww-settings .switch::before{content:"";position:absolute;left:9px;top:50%;width:26px;height:14px;margin-top:-7px;border-radius:7px;background:#1a120b}
#ww-settings .switch::after{content:"";position:absolute;left:11px;top:50%;width:10px;height:10px;margin-top:-5px;border-radius:50%;background:#b9a684;transition:transform .12s}
#ww-settings .switch[aria-checked=true]::before{background:#e9b949}
#ww-settings .switch[aria-checked=true]::after{background:#2a1c0c;transform:translateX(12px)}
#ww-settings .stepper{display:flex;align-items:center;width:100%;border:1px solid #65503a;border-radius:8px;background:#1d150e}
#ww-settings .stepper output{flex:1;text-align:center}
#ww-settings .stepper button{width:40px;padding:4px 0 7px;border:0;font-size:20px;line-height:1.2}
#ww-settings .stepper button[aria-disabled=true]{opacity:.35;cursor:default;background:#3a2b1d}
#ww-settings .keybox{flex:1;min-width:0;padding:7px 4px;background:#1d150e;white-space:nowrap}
#ww-settings .keybox.waiting{background:#e9b949;color:#2a1c0c;border-color:#e9b949}
#ww-settings .keybox.clash{border-color:#f08a6a;color:#ffb59c}
#ww-settings .ask{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(12,9,6,.6)}
#ww-settings .ask>div{width:min(460px,100%);padding:22px 24px;border-radius:14px;background:#2e2217;border:1px solid #7a5e3e;box-shadow:0 18px 60px rgba(0,0,0,.6);font-size:calc(16px*var(--ww-text,1))}
#ww-settings .ask h3{margin:0 0 6px;font-size:1.35em}
#ww-settings .ask .trouble{color:#ffb59c}
#ww-settings .ask .answers{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:18px}
#ww-settings .wide output{width:76px}
#ww-settings .tip{position:fixed;left:0;top:0;z-index:1;width:max-content;max-width:min(380px,calc(100vw - 16px));padding:9px 13px;border-radius:8px;background:#fff3d6;color:#2a1c0c;font-size:calc(14.5px*var(--ww-text,1));line-height:1.4;box-shadow:0 6px 22px rgba(0,0,0,.5);pointer-events:none}
#ww-settings .hint{margin-bottom:6px;font-size:14px;color:#b9a684}
#ww-settings [hidden]{display:none!important}
#ww-settings .status{flex:1}
#ww-settings .more{margin-top:18px;color:#b9a684}
#ww-settings footer{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 24px;border-top:1px solid #45331f}
#ww-settings footer button{flex:none}
#ww-settings .save{background:#e9b949;border-color:#e9b949;color:#241808;font-weight:600}
@media (max-width:720px){
  #ww-settings{padding:8px}
  #ww-settings .panel{grid-template:auto auto minmax(0,1fr) auto/minmax(0,1fr)}
  #ww-settings header,#ww-settings footer{padding:10px 14px}
  #ww-settings .tabs{flex-direction:row;padding:8px;border-right:0;border-bottom:1px solid #45331f}
  #ww-settings .page{padding:0 14px 14px}
  #ww-settings .row{flex-wrap:wrap;gap:6px 16px}
  #ww-settings .control{flex:1 1 200px}
}
@media (prefers-reduced-motion:reduce){#ww-settings .switch::after{transition:none}}
`;
