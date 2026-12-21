// ============================================================
//  🐭 CHITTER — the little mouse voices. When someone talks, you hear a
//  quick burst of squeaky "speaking mouse" syllables (like animal-crossing
//  babble, but squeakier). Every speaker has their own pitch and pace, so
//  you come to know them by voice. Synthesized live, no sound files.
//  Plays through ambient.js's output, so the Sound button mutes it too.
// ============================================================

import { audioOut, ambientMuted } from "./ambient.js";

const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
};

/** a speaker's voice: base pitch, how fast they chatter, how bouncy */
function voiceOf(who = "") {
  const h = hash(who.toLowerCase());
  // (big creatures get deeper voices; mice get squeaky ones)
  if (/owl/i.test(who)) return { base: 420, rate: 0.13, wobble: 0.25, kind: "sine" };
  if (/dragon|pip\b|storm/i.test(who)) return { base: 900, rate: 0.08, wobble: 0.6, kind: "triangle" };
  if (/elder|grand|old|keeper|king|queen/i.test(who)) return { base: 820 + (h % 160), rate: 0.1, wobble: 0.3, kind: "triangle" };
  return { base: 1150 + (h % 700), rate: 0.065 + ((h >> 8) % 30) / 1000, wobble: 0.35 + ((h >> 4) % 30) / 100, kind: (h >> 12) % 2 ? "triangle" : "sine" };
}

let busyUntil = 0;
/**
 * Chitter a line. `who` picks the voice; `text` sets how long it goes on
 * (a short burst — never the whole sentence, so it stays cute, not noisy).
 */
export function chitter(text = "", who = "") {
  const o = audioOut();
  if (!o || ambientMuted() || o.ctx.state !== "running") return;
  const ac = o.ctx;
  const now = ac.currentTime;
  if (now < busyUntil - 0.2) return; // (one voice at a time)
  const v = voiceOf(who);
  const words = String(text).replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/).filter(Boolean).length;
  const n = Math.max(3, Math.min(14, Math.round(words * 1.3)));
  const g = ac.createGain();
  g.gain.value = 0.11;
  g.connect(o.master);
  let t = now + 0.02;
  let seed = hash(text + who);
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) {
    const last = i === n - 1;
    const len = v.rate * (0.7 + rnd() * 0.6) * (last ? 1.6 : 1);
    // each syllable: a squeak that slides — up for a question, down at the end
    const f0 = v.base * (1 + (rnd() - 0.5) * v.wobble);
    const f1 = f0 * (last ? (/\?\s*$/.test(text) ? 1.35 : 0.78) : 0.85 + rnd() * 0.35);
    const osc = ac.createOscillator();
    osc.type = v.kind;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + len);
    // (a tiny fast vibrato = the "chitter")
    const lfo = ac.createOscillator();
    const lg = ac.createGain();
    lfo.frequency.value = 28 + rnd() * 14;
    lg.gain.value = f0 * 0.04;
    lfo.connect(lg).connect(osc.frequency);
    const e = ac.createGain();
    e.gain.setValueAtTime(0.0001, t);
    e.gain.exponentialRampToValueAtTime(1, t + 0.012);
    e.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(e).connect(g);
    osc.start(t);
    lfo.start(t);
    osc.stop(t + len + 0.02);
    lfo.stop(t + len + 0.02);
    t += len + v.rate * (rnd() < 0.18 ? 1.4 : 0.35); // (little pauses between "words")
  }
  busyUntil = t;
  setTimeout(() => g.disconnect(), (t - now + 0.3) * 1000);
}

/** does this message look like someone talking (a quote, or "Name: …")? */
export function speakerOf(text) {
  const s = String(text);
  const m = s.match(/^(?:\S+\s)?([A-Z][\w'’.-]*(?: [A-Z][\w'’.-]*){0,3})\s*(?:says|whispers|calls|squeaks|laughs)?\s*[:—-]\s*[“"]/);
  if (m) return m[1];
  if (/[“"][^”"]{3,}[”"]/.test(s)) return "someone";
  return null;
}
