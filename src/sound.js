// ============================================================
//  WhiskerWood — 🎚️ THE MIXING DESK
//  The volumes in the settings menu. All over the game, little sounds play
//  themselves straight into the speakers (`….connect(ac.destination)`).
//  This file steps in between: those all count as "sound effects", and
//  everything goes through one master volume on the way out.
//  Music, wildlife and voices ask for their own channel with channel().
// ============================================================

import { settingValue, onSetting } from "./settings.js";

const knobs = []; // { gain: WeakRef, kind } — every volume knob we've made
let away = !document.hasFocus();
function level(kind) {
  if (kind === "volMaster" && away && settingValue("muteUnfocused")) return 0;
  const v = settingValue(kind) / 100;
  return v * v; // (ears hear in curves: half way down the slider SOUNDS half as loud)
}
function turnKnobs() {
  for (let i = knobs.length - 1; i >= 0; i--) {
    const g = knobs[i].gain.deref();
    if (!g) knobs.splice(i, 1);
    else g.gain.setTargetAtTime(level(knobs[i].kind), g.context.currentTime, 0.02); // (a tiny glide, so it never clicks)
  }
}

const plug = AudioNode.prototype.connect;
/** A volume knob for one kind of sound, plugged into `to`. */
export function channel(ac, kind, to) {
  const g = ac.createGain();
  g.gain.value = level(kind);
  plug.call(g, to);
  knobs.push({ gain: new WeakRef(g), kind });
  return g;
}

const desks = new WeakMap(); // AudioContext → { out, effects }
function desk(ac) {
  let d = desks.get(ac);
  if (!d) {
    const out = channel(ac, "volMaster", ac.destination);
    setMono(out);
    desks.set(ac, (d = { out, effects: channel(ac, "volEffects", out) }));
    outs.push(new WeakRef(out));
  }
  return d;
}
/** the way out for things that already have their own channels */
export const speakers = (ac) => desk(ac).out;

AudioNode.prototype.connect = function (to, ...rest) {
  if (to instanceof AudioDestinationNode && to.context instanceof AudioContext) {
    plug.call(this, desk(to.context).effects, ...rest);
    return to;
  }
  return plug.call(this, to, ...rest);
};

// ---------------------------------------------------------------- 👂 both ears the same
const outs = [];
function setMono(out) {
  const mono = settingValue("mono");
  out.channelCount = mono ? 1 : 2;
  out.channelCountMode = mono ? "explicit" : "max";
}
onSetting("mono", () => outs.forEach((r) => r.deref() && setMono(r.deref())));

onSetting(["volMaster", "volMusic", "volEffects", "volAmbient", "volVoices", "volMenus", "muteUnfocused"], turnKnobs);
for (const ev of ["blur", "focus"])
  window.addEventListener(ev, () => {
    away = ev === "blur";
    turnKnobs();
  });

// ---------------------------------------------------------------- 🖱 the settings menu's little click
let menuAc = null;
let menuOut = null;
export function menuClick(pitch = 620) {
  try {
    if (!menuAc) {
      menuAc = new AudioContext();
      menuOut = channel(menuAc, "volMenus", speakers(menuAc));
    }
    if (menuAc.state === "suspended") menuAc.resume();
    const t = menuAc.currentTime;
    const o = menuAc.createOscillator();
    const g = menuAc.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(pitch, t);
    o.frequency.exponentialRampToValueAtTime(pitch * 0.7, t + 0.05);
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o.connect(g).connect(menuOut);
    o.start(t);
    o.stop(t + 0.07);
  } catch {}
}
window.__wwSound = { knobs: () => knobs.map((k) => ({ kind: k.kind, v: k.gain.deref()?.gain.value })), mono: () => outs.map((r) => r.deref()?.channelCount) }; // (tests)
