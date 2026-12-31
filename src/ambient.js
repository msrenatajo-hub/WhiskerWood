// ============================================================
//  WhiskerWood — AMBIENT SOUND 🎶
//  Everything here is SYNTHESIZED live with WebAudio — no files:
//   • (the background music is music.js — it plays through this output)
//   • birdsong by day, cricket-chirp by night (outside only)
//   • water babbling that swells as you near the creek/pond/brooks
//  Browsers only allow audio after a user gesture, so we arm the
//  engine on the first key press / click.
// ============================================================

import { channel, speakers } from "./sound.js";

let ctx = null;
let master = null;
let nature = null; // 🎚️ water, birds and crickets (their own volume in the settings)
let out = null; // what music.js and chitter.js get: their own channels
let waterGain = null;
let muted = false;
let birdTimer = 2;
let cricketTimer = 1;
let waterLevel = 0; // smoothed 0..1

function ensureContext() {
  if (ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(speakers(ctx));
  nature = channel(ctx, "volAmbient", master);
  out = { ctx, master: channel(ctx, "volMusic", master), voices: channel(ctx, "volVoices", master), effects: channel(ctx, "volEffects", master) };

  // --- WATER, in layers (all from noise — no sound files) ---
  //   body:  deep brown noise, low-passed — the weight of moving water
  //   rush:  bright white noise, band-limited — the hiss of a running stream
  //   roar:  both, much louder and fuller — a waterfall pounding the pool
  //   + little rising "plip" bubbles (see bubble()) so streams babble
  const noiseBuf = (brown) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + w * 0.04) * 0.99;
        d[i] = last * 5;
      } else d[i] = w * 0.5;
    }
    return b;
  };
  const loop = (buf) => {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.start(0, Math.random() * 3);
    return src;
  };
  const filter = (type, f, q = 0.7) => {
    const fl = ctx.createBiquadFilter();
    fl.type = type;
    fl.frequency.value = f;
    fl.Q.value = q;
    return fl;
  };
  const brown = noiseBuf(true);
  const white = noiseBuf(false);

  // the stream: body + rush, with a slow wobble so it never sounds static
  waterGain = ctx.createGain();
  waterGain.gain.value = 0;
  waterGain.connect(nature);
  const body = loop(brown);
  const bodyLp = filter("lowpass", 520);
  body.connect(bodyLp).connect(waterGain);
  const rush = loop(white);
  const rushHp = filter("highpass", 700);
  const rushLp = filter("lowpass", 3800);
  const rushGain = ctx.createGain();
  rushGain.gain.value = 0.35;
  rush.connect(rushHp).connect(rushLp).connect(rushGain).connect(waterGain);
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.31;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 600;
  lfo.connect(lfoGain).connect(rushLp.frequency);
  lfo.start();

  // the BABBLE of a little brook: a real recording, looped
  // ("Babbling Brook Sounds", Orange Free Sounds, CC BY 4.0 — see
  // public/audio/CREDITS.txt)
  babbleGain = ctx.createGain();
  babbleGain.gain.value = 0;
  babbleGain.connect(nature);
  fetch("/audio/babbling-brook.mp3")
    .then((r) => r.arrayBuffer())
    .then((data) => ctx.decodeAudioData(data))
    .then((buf) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(babbleGain);
      src.start(0, Math.random() * buf.duration); // start somewhere in the middle
    })
    .catch(() => {}); // no recording? the rushing water still plays

  // the waterfall roar
  fallsGain = ctx.createGain();
  fallsGain.gain.value = 0;
  fallsGain.connect(nature);
  const thunder = loop(brown);
  thunder.connect(filter("lowpass", 900)).connect(fallsGain);
  const spray = loop(white);
  const sprayGain = ctx.createGain();
  sprayGain.gain.value = 0.55;
  spray.connect(filter("bandpass", 1500, 0.35)).connect(sprayGain).connect(fallsGain);
}

let fallsGain = null;
let babbleGain = null;
let babbleLevel = 0;
let fallsLevel = 0;
let bubbleTimer = 0;
/** One water bubble: a tiny rising "plip". */
function bubble(level) {
  const t0 = ctx.currentTime + 0.01;
  const f = 380 + Math.random() * 700;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(f, t0);
  osc.frequency.exponentialRampToValueAtTime(f * (1.6 + Math.random() * 0.8), t0 + 0.06);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(0.02 * level, t0 + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
  osc.connect(env).connect(nature);
  osc.start(t0);
  osc.stop(t0 + 0.1);
}

/** One soft blip with an envelope — the building block of everything. */
function blip(freq, when, dur, peak, type = "sine", glideTo = null) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, when + dur);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, when);
  env.gain.exponentialRampToValueAtTime(peak, when + Math.min(0.03, dur * 0.3));
  env.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(env);
  env.connect(nature);
  osc.start(when);
  osc.stop(when + dur + 0.05);
}

/** A little birdsong phrase: two to four bright falling whistles. */
function birdsong() {
  const t0 = ctx.currentTime + 0.02;
  const base = 2300 + Math.random() * 900;
  const notes = 2 + (Math.random() * 3) | 0;
  for (let i = 0; i < notes; i++) {
    const f = base * (0.9 + Math.random() * 0.25);
    blip(f, t0 + i * (0.13 + Math.random() * 0.06), 0.11, 0.03, "sine", f * 0.75);
  }
}

/** A cricket: three quick pulses, high and dry. */
function cricketChirp() {
  const t0 = ctx.currentTime + 0.02;
  for (let i = 0; i < 3; i++) blip(4300 + Math.random() * 250, t0 + i * 0.07, 0.03, 0.012, "triangle");
}

/** Arm the engine on the first gesture (browsers require it). */
export function initAmbientAudio() {
  const arm = () => {
    ensureContext();
    if (ctx && ctx.state === "suspended") ctx.resume();
  };
  window.addEventListener("keydown", arm, { once: false });
  window.addEventListener("pointerdown", arm, { once: false });
}

export function setAmbientMuted(m) {
  muted = m;
  if (master) master.gain.value = muted ? 0 : 0.55;
}

export function ambientMuted() {
  return muted;
}

/**
 * Tick the soundscape. env = { outside, dayF (0..1), nightF (0..1),
 * water (0..1: how close running water is), falls (0..1: how close a
 * waterfall is) }. Call every frame with dt in seconds.
 */
export function updateAmbient(dt, env) {
  if (!ctx || muted) return;

  // running water swells smoothly as you get closer (env.water: 0..1)
  const want = env.water !== undefined ? env.water : env.outside && env.nearWater ? 1 : 0;
  waterLevel += (want - waterLevel) * Math.min(1, dt * 2);
  if (waterGain) waterGain.gain.value = waterLevel * 0.16;
  // …and babbles: little bubbles, quicker the closer you are
  bubbleTimer -= dt;
  if (bubbleTimer <= 0 && waterLevel > 0.15 && (env.brook || 0) < 0.3) {
    bubble(waterLevel);
    bubbleTimer = 0.05 + Math.random() * (0.5 / waterLevel);
  }
  // a brook BABBLES (env.brook: 0..1) — the recording swells as you near it
  babbleLevel += ((env.brook || 0) - babbleLevel) * Math.min(1, dt * 2);
  if (babbleGain) babbleGain.gain.value = babbleLevel * 0.85;
  // the waterfalls ROAR when you're near (env.falls: 0..1)
  fallsLevel += ((env.falls || 0) - fallsLevel) * Math.min(1, dt * 2);
  if (fallsGain) fallsGain.gain.value = fallsLevel * 0.42;

  // birdsong in the daylight
  birdTimer -= dt;
  if (birdTimer <= 0 && env.outside && env.dayF > 0.35) {
    birdsong();
    birdTimer = 2.5 + Math.random() * 7;
  }
  // crickets after dark
  cricketTimer -= dt;
  if (cricketTimer <= 0 && env.outside && env.nightF > 0.45) {
    cricketChirp();
    cricketTimer = 0.4 + Math.random() * 0.7;
  }
  // (the music lives in music.js now — real songs, one per place)
}

/** The audio output, for music.js (.master) and chitter.js (.voices) — null until the first key/click. */
export function audioOut() {
  return out;
}

/**
 * 🔔 A real bronze bell: the inharmonic partials of a cast bell (hum,
 * prime, minor-third tierce, quint, nominal…), each fading at its own
 * rate, plus the clank of the clapper. `pitch` = the bell's note in Hz.
 */
export function playBell(pitch = 587) {
  ensureContext();
  if (!ctx || muted) return;
  if (ctx.state === "suspended") ctx.resume();
  const t0 = ctx.currentTime + 0.01;
  const PARTIALS = [
    // [ratio, loudness, seconds to fade]
    [0.5, 0.35, 4.2], // hum
    [1.0, 0.5, 3.2], // prime
    [1.183, 0.32, 2.6], // tierce (the minor third that makes a bell a bell)
    [1.506, 0.2, 2.0], // quint
    [2.0, 0.42, 1.8], // nominal
    [2.514, 0.16, 1.2],
    [2.662, 0.14, 1.0],
    [3.011, 0.12, 0.8],
    [4.166, 0.08, 0.5],
    [5.433, 0.05, 0.35],
  ];
  const bell = ctx.createGain();
  bell.gain.value = 0.32;
  bell.connect(out.effects);
  for (const [ratio, amp, dec] of PARTIALS) {
    for (const det of ratio === 0.5 ? [-0.6, 0.6] : [0]) {
      // (two hum tones a hair apart give that slow "wah-wah" beat)
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = pitch * ratio + det;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dec);
      o.connect(g).connect(bell);
      o.start(t0);
      o.stop(t0 + dec + 0.05);
    }
  }
  // the clapper striking bronze: a short bright clank
  const len = Math.floor(ctx.sampleRate * 0.05);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const n = ctx.createBufferSource();
  n.buffer = buf;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = pitch * 4;
  bp.Q.value = 2;
  const ng = ctx.createGain();
  ng.gain.value = 0.5;
  n.connect(bp).connect(ng).connect(bell);
  n.start(t0);
}
