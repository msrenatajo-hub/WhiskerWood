// ============================================================
//  WhiskerWood — BACKGROUND MUSIC 🎼
//  Real little songs, SYNTHESIZED live (no files): every place has
//  its own key, tempo, chord progression, instruments and groove.
//  A melody is composed per place from a seed — a motif, repeated
//  and answered in 4-bar phrases (A A B A form) — so each place has
//  a tune you'll come to recognise. Night slows it down and drops
//  the drums. Walking somewhere new crossfades to that place's song.
//
//  Plays through ambient.js's output, so the Sound button mutes it.
// ============================================================

import { audioOut, ambientMuted } from "./ambient.js";

// ---- 🎹 scales (semitones from the key note) ----
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const MIXO = [0, 2, 4, 5, 7, 9, 10];
const LYDIAN = [0, 2, 4, 6, 7, 9, 11];
const PHRYG_DOM = [0, 1, 4, 5, 7, 8, 10]; // (the desert sound)

// ---- 🎶 the songs ----
// key: MIDI note of the key · prog: chord on each scale degree (0 = I) ·
// barsPer: bars each chord lasts · lead/arp: instrument names ·
// bass: [step, chordTone (0 root · 1 third · 2 fifth · 3 octave), lengthInSteps] ·
// drums: 16-step strings per drum ("x" loud, "o" soft) · density: how busy the tune is
const SONGS = {
  undertow: {
    bpm:124,key:50,scale:DORIAN,prog:[0,3,6,2,5,1,3,0],barsPer:1,swing:.29,
    lead:"reed",leadOct:1,arp:"marimba",arpEvery:2,pad:.12,density:.72,
    bass:[[0,0,3],[4,1,3],[8,2,3],[12,3,2],[15,2,1]],
    drums:{kick:"x.......o.......",brush:"....x.......x...",hat:"o.o.o.ooo.o.o.oo"},
  },
  lagoon: {
    bpm:70,key:55,scale:LYDIAN,prog:[0,1,5,3],barsPer:2,swing:.07,
    lead:"flute",leadOct:1,arp:"harp",arpEvery:4,pad:.57,density:.28,
    bass:[[0,0,9],[12,2,3]],drums:{},
  },
  cozy: {
    bpm: 84, key: 53, scale: MAJOR, prog: [0, 5, 3, 4], barsPer: 1, swing: 0.12,
    lead: "pluck", leadOct: 1, arp: "harp", arpEvery: 4, pad: 0.5,
    bass: [[0, 0, 6], [8, 2, 6]], density: 0.45,
    drums: { brush: "....o.......o..." },
  },
  meadow: {
    bpm: 96, key: 55, scale: MAJOR, prog: [0, 4, 5, 3], barsPer: 1, swing: 0.18,
    lead: "flute", leadOct: 1, arp: "harp", arpEvery: 2, pad: 0.35,
    bass: [[0, 0, 4], [6, 2, 2], [8, 0, 4], [12, 2, 4]], density: 0.55,
    drums: { kick: "o.......o.......", brush: "....o.......o...", shaker: "..o...o...o...o." },
  },
  grand: {
    bpm: 88, key: 50, scale: MAJOR, prog: [0, 3, 5, 4], barsPer: 1, swing: 0,
    lead: "bell", leadOct: 1, arp: "harp", arpEvery: 2, pad: 0.7,
    bass: [[0, 0, 8], [8, 2, 8]], density: 0.4,
    drums: { kick: "x.......o.......", brush: "........o......." },
  },
  waterside: {
    bpm: 80, key: 58, scale: LYDIAN, prog: [0, 1, 0, 4], barsPer: 1, swing: 0.1,
    lead: "pluck", leadOct: 1, arp: "marimba", arpEvery: 2, pad: 0.5,
    bass: [[0, 0, 6], [6, 2, 2], [10, 3, 6]], density: 0.45,
    drums: { shaker: "..o...o...o...o." },
  },
  town: {
    bpm: 112, key: 57, scale: MAJOR, prog: [0, 3, 4, 3], barsPer: 1, swing: 0.15,
    lead: "reed", leadOct: 1, arp: "pluck", arpEvery: 2, pad: 0.25,
    bass: [[0, 0, 2], [4, 2, 2], [8, 0, 2], [12, 2, 2]], density: 0.6,
    drums: { kick: "x.......x.......", brush: "....x.......x...", hat: "..o...o...o...o." },
  },
  winter: {
    bpm: 74, key: 52, scale: MINOR, prog: [0, 5, 2, 6], barsPer: 1, swing: 0,
    lead: "bell", leadOct: 1, arp: "sparkle", arpEvery: 2, pad: 0.6,
    bass: [[0, 0, 16]], density: 0.35,
    drums: {},
  },
  dreamy: {
    bpm: 68, key: 48, scale: LYDIAN, prog: [0, 1, 4, 1], barsPer: 2, swing: 0,
    lead: "bell", leadOct: 2, arp: "sparkle", arpEvery: 4, pad: 0.8,
    bass: [[0, 0, 16]], density: 0.3,
    drums: {},
  },
  underground: {
    bpm: 72, key: 50, scale: DORIAN, prog: [0, 3, 0, 6], barsPer: 1, swing: 0.1,
    lead: "marimba", leadOct: 0, arp: "pluck", arpEvery: 4, pad: 0.6,
    bass: [[0, 0, 6], [10, 2, 6]], density: 0.35,
    drums: { kick: "o.........o.....", shaker: "......o.......o." },
  },
  sky: {
    bpm: 92, key: 51, scale: MAJOR, prog: [0, 3, 5, 4], barsPer: 1, swing: 0,
    lead: "flute", leadOct: 2, arp: "sparkle", arpEvery: 2, pad: 0.6,
    bass: [[0, 0, 8], [8, 2, 8]], density: 0.45,
    drums: { brush: "........o......." },
  },
  sea: {
    bpm: 90, key: 53, scale: MIXO, prog: [0, 6, 3, 0], barsPer: 1, swing: 0.2,
    lead: "pluck", leadOct: 1, arp: "marimba", arpEvery: 2, pad: 0.35,
    bass: [[0, 0, 4], [6, 2, 2], [8, 3, 4], [14, 2, 2]], density: 0.55,
    drums: { kick: "x.....o.x.......", shaker: "..o...o...o...o." },
  },
  desert: {
    bpm: 100, key: 50, scale: PHRYG_DOM, prog: [0, 1, 0, 6], barsPer: 1, swing: 0,
    lead: "reed", leadOct: 1, arp: "pluck", arpEvery: 4, pad: 0.3,
    bass: [[0, 0, 3], [3, 0, 3], [6, 2, 2], [8, 0, 4], [12, 1, 4]], density: 0.55,
    drums: { kick: "x..x..x.........", brush: "........x.....o.", shaker: "o.o.o.o.o.o.o.o." },
  },
  jungle: {
    bpm: 104, key: 57, scale: DORIAN, prog: [0, 3, 0, 4], barsPer: 1, swing: 0.15,
    lead: "marimba", leadOct: 1, arp: "pluck", arpEvery: 2, pad: 0.3,
    bass: [[0, 0, 3], [3, 2, 3], [6, 3, 2], [10, 0, 2], [12, 2, 4]], density: 0.6,
    drums: { kick: "x.....x...x.....", brush: "....o.......o..o", shaker: "oooooooooooooooo" },
  },
  mystery: {
    bpm: 76, key: 48, scale: MINOR, prog: [0, 5, 2, 4], barsPer: 1, swing: 0,
    lead: "bell", leadOct: 1, arp: "pluck", arpEvery: 2, pad: 0.6,
    bass: [[0, 0, 8], [8, 0, 8]], density: 0.35,
    drums: { kick: "o...............", hat: "......o.......o." },
  },
  fun: {
    bpm: 120, key: 60, scale: MAJOR, prog: [0, 5, 1, 4], barsPer: 1, swing: 0.2,
    lead: "reed", leadOct: 0, arp: "marimba", arpEvery: 2, pad: 0.2,
    bass: [[0, 0, 2], [4, 2, 2], [8, 3, 2], [12, 2, 2]], density: 0.65,
    drums: { kick: "x.......x.......", brush: "....x.......x...", hat: "o.o.o.o.o.o.o.o." },
  },
};

// ---- 🗺️ which song plays where ----
const PLACE_SONG = {
  spire:"sea", blackCurrent:"undertow", pearlGarden:"lagoon",
  den: "cozy", home: "cozy", readingroom: "cozy", attic: "cozy",
  forest: "meadow", outside: "meadow", amberwood: "meadow", giantgarden: "meadow", sunrise: "meadow",
  everbough: "grand", castlehall: "grand",
  reedmere: "waterside", falls: "waterside", wispglade: "dreamy",
  golden: "town",
  frostpine: "winter", peaks: "winter", icecave: "winter", frozensea: "winter", rink: "winter", aurora: "winter", pass: "winter",
  silverveil: "dreamy", starway: "dreamy", crystal: "dreamy", crystalgrotto: "dreamy",
  roothaven: "underground", tunnels: "underground", cave: "underground", deep: "underground", underglow: "underground",
  basement: "underground", rootchamber: "underground", glowcap: "underground", smugglers: "underground",
  sky: "sky", cloud: "sky", skycup: "sky", roost: "sky", cliffs: "sky", storm: "mystery",
  sea: "sea", coral: "sea", isle: "sea",
  dunes: "desert", pyramid: "desert", cinder: "desert",
  jungle: "jungle",
  shadowmere: "mystery", lostvillage: "mystery", vault: "mystery", clockwork: "mystery",
  circus: "fun", paradise: "fun", trophies: "fun",
};

// ---- 🎲 a tiny seeded random, so each place's tune is always the same tune ----
function rng(seed) {
  let s = 0;
  for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  s ||= 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ---- 🎼 composing ----
// a 1-bar rhythm: [startStep, lengthInSteps] pairs (16 steps to a bar)
const RHYTHMS = {
  calm: [
    [[0, 6], [6, 2], [8, 8]],
    [[0, 4], [4, 4], [8, 6], [14, 2]],
    [[0, 8], [8, 4], [12, 4]],
    [[2, 2], [4, 4], [8, 8]],
  ],
  busy: [
    [[0, 2], [2, 2], [4, 4], [8, 2], [10, 2], [12, 4]],
    [[0, 3], [3, 3], [6, 2], [8, 4], [12, 2], [14, 2]],
    [[0, 4], [4, 2], [6, 2], [8, 6], [14, 2]],
    [[0, 2], [2, 4], [6, 2], [8, 2], [10, 6]],
  ],
};
/** a motif: a rhythm plus a melodic shape, in scale steps above the chord's root */
function makeMotif(r, density) {
  const pool = r() < density ? RHYTHMS.busy : RHYTHMS.calm;
  const rhythm = pool[Math.floor(r() * pool.length)];
  let deg = [0, 2, 4][Math.floor(r() * 3)];
  const notes = rhythm.map(([at, len]) => {
    const n = { at, len, deg };
    deg += [-2, -1, -1, 1, 1, 2, 0][Math.floor(r() * 7)]; // mostly little steps
    deg = Math.max(-3, Math.min(8, deg));
    return n;
  });
  return notes;
}
/** a song's melody: an A theme and a B theme (each a motif + its answer) */
function compose(placeKey, song) {
  const r = rng("whiskerwood:" + placeKey);
  return { A: makeMotif(r, song.density), A2: makeMotif(r, song.density), B: makeMotif(r, song.density), B2: makeMotif(r, song.density) };
}

// ---- 🔊 the engine ----
let bus = null; // music volume (crossfades live here)
let wet = null; // into the reverb
let noise = null;
let cur = null; // { key, song, tune }
let pending = null; // the place we're fading to
let fade = 1; // 1 = full volume
let step = 0;
let nextT = 0;
const MUSIC_VOL = 0.3;

function setup(ac, out) {
  bus = ac.createGain();
  bus.gain.value = 0;
  bus.connect(out);
  // 🏛️ a soft hall reverb from a generated impulse (decaying stereo noise)
  const conv = ac.createConvolver();
  const len = Math.floor(ac.sampleRate * 2.4);
  const ir = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  conv.buffer = ir;
  wet = ac.createGain();
  wet.gain.value = 0.5;
  wet.connect(conv).connect(bus);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
}

/** route a voice: dry to the bus, a little into the reverb */
function out(ac, node, send = 0.35) {
  node.connect(bus);
  if (send > 0) {
    const s = ac.createGain();
    s.gain.value = send;
    node.connect(s).connect(wet);
  }
}
function env(ac, t, a, peak, d, end = 0.0001) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(end, t + a + d);
  return g;
}
function osc(ac, type, f, t, stop) {
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.value = f;
  o.start(t);
  o.stop(stop);
  return o;
}

// ---- 🎻 instruments ----
const VOICES = {
  // a soft plucked string (harp / guitar-ish)
  pluck(ac, f, t, d, v) {
    const g = env(ac, t, 0.005, v, Math.max(0.35, d * 1.6));
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(Math.min(9000, f * 8), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.5), t + 0.4);
    osc(ac, "triangle", f, t, t + d * 1.6 + 0.4).connect(lp);
    osc(ac, "sawtooth", f * 1.003, t, t + d * 1.6 + 0.4).connect(env(ac, t, 0.003, 0.25, 0.15)).connect(lp);
    lp.connect(g);
    out(ac, g, 0.4);
  },
  harp(ac, f, t, d, v) { VOICES.pluck(ac, f, t, d * 1.5, v * 0.8); },
  // a breathy wooden flute, with a gentle vibrato
  flute(ac, f, t, d, v) {
    const dur = Math.max(0.15, d);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.07);
    g.gain.setValueAtTime(v * 0.85, t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.18);
    const o = osc(ac, "sine", f, t, t + dur + 0.25);
    const o2 = osc(ac, "triangle", f * 2, t, t + dur + 0.25);
    const g2 = ac.createGain();
    g2.gain.value = 0.12;
    if (dur > 0.3) {
      const lfo = osc(ac, "sine", 5.2, t, t + dur + 0.25);
      const depth = ac.createGain();
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(f * 0.006, t + 0.35);
      lfo.connect(depth).connect(o.frequency);
    }
    o.connect(g);
    o2.connect(g2).connect(g);
    out(ac, g, 0.45);
  },
  // a little glockenspiel / music-box bell (FM)
  bell(ac, f, t, d, v) {
    const len = Math.max(1.2, d * 2);
    const car = osc(ac, "sine", f, t, t + len);
    const mod = osc(ac, "sine", f * 3.5, t, t + len);
    const idx = ac.createGain();
    idx.gain.setValueAtTime(f * 1.4, t);
    idx.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.6);
    mod.connect(idx).connect(car.frequency);
    const g = env(ac, t, 0.003, v * 0.8, len);
    car.connect(g);
    out(ac, g, 0.55);
  },
  sparkle(ac, f, t, d, v) { VOICES.bell(ac, f * 2, t, 0.4, v * 0.45); },
  // a reedy little shawm / accordion
  reed(ac, f, t, d, v) {
    const dur = Math.max(0.12, d);
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = Math.min(2600, f * 4);
    lp.Q.value = 1.2;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v * 0.55, t + 0.03);
    g.gain.setValueAtTime(v * 0.45, t + dur * 0.85);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
    osc(ac, "square", f, t, t + dur + 0.15).connect(lp);
    osc(ac, "sawtooth", f * 1.004, t, t + dur + 0.15).connect(lp);
    lp.connect(g);
    out(ac, g, 0.35);
  },
  // wooden mallets
  marimba(ac, f, t, d, v) {
    const g = env(ac, t, 0.003, v, 0.55);
    osc(ac, "sine", f, t, t + 0.7).connect(g);
    const g2 = env(ac, t, 0.002, v * 0.35, 0.07);
    osc(ac, "sine", f * 4, t, t + 0.15).connect(g2).connect(g);
    out(ac, g, 0.4);
  },
  // the warm chord bed underneath everything
  pad(ac, freqs, t, d, v) {
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(1.2, d * 0.35));
    g.gain.setValueAtTime(v, t + d * 0.75);
    g.gain.linearRampToValueAtTime(0.0001, t + d + 0.6);
    for (const f of freqs) {
      for (const det of [-7, 7]) {
        const o = osc(ac, "sawtooth", f, t, t + d + 0.7);
        o.detune.value = det;
        o.connect(lp);
      }
    }
    lp.connect(g);
    out(ac, g, 0.6);
  },
  bass(ac, f, t, d, v) {
    const lp = ac.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 500;
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(v * 0.4, t + Math.max(0.1, d * 0.7));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.12);
    osc(ac, "triangle", f, t, t + d + 0.15).connect(lp);
    osc(ac, "sine", f / 2, t, t + d + 0.15).connect(lp);
    lp.connect(g);
    out(ac, g, 0.1);
  },
};

// ---- 🥁 drums ----
function noiseHit(ac, t, type, freq, q, v, dec, send = 0.2) {
  const src = ac.createBufferSource();
  src.buffer = noise;
  const fl = ac.createBiquadFilter();
  fl.type = type;
  fl.frequency.value = freq;
  fl.Q.value = q;
  const g = env(ac, t, 0.002, v, dec);
  src.connect(fl).connect(g);
  out(ac, g, send);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dec + 0.05);
}
const DRUMS = {
  kick(ac, t, v) {
    const o = osc(ac, "sine", 110, t, t + 0.35);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    const g = env(ac, t, 0.003, v * 0.9, 0.3);
    o.connect(g);
    out(ac, g, 0.05);
  },
  brush: (ac, t, v) => noiseHit(ac, t, "bandpass", 2200, 0.6, v * 0.35, 0.18),
  hat: (ac, t, v) => noiseHit(ac, t, "highpass", 7500, 0.7, v * 0.18, 0.04, 0.1),
  shaker: (ac, t, v) => noiseHit(ac, t, "bandpass", 5200, 1.5, v * 0.14, 0.06, 0.1),
};

// ---- ⏱️ the sequencer: one 16th-note step at a time ----
function chordAt(song, bar) {
  const i = Math.floor(bar / song.barsPer) % song.prog.length;
  return song.prog[i];
}
/** MIDI note of scale degree `deg` (any integer) in the song's key, octave `oct` */
function degNote(song, deg, oct) {
  const s = song.scale;
  const o = Math.floor(deg / 7);
  const i = ((deg % 7) + 7) % 7;
  return song.key + s[i] + 12 * (o + oct);
}
function chordTones(song, root) {
  return [root, root + 2, root + 4, root + 7];
}

function playStep(ac, t, sd, night) {
  const { song, tune } = cur;
  const bar = Math.floor(step / 16);
  const s = step % 16;
  const root = chordAt(song, bar);
  const tones = chordTones(song, root);
  const vol = night ? 0.75 : 1;

  // the chord bed and the bass line
  if (s === 0 && song.pad && bar % song.barsPer === 0) {
    VOICES.pad(ac, tones.slice(0, 3).map((d) => mtof(degNote(song, d, 0))), t, sd * 16 * song.barsPer, 0.035 * song.pad * vol);
  }
  for (const [at, ti, len] of song.bass) {
    if (at === s) VOICES.bass(ac, mtof(degNote(song, tones[ti], -1)), t, sd * len, 0.22 * vol);
  }
  // a rippling arpeggio (on every second bar at night)
  if (song.arp && s % song.arpEvery === 0 && (!night || bar % 2 === 0)) {
    const k = (s / song.arpEvery) % 6;
    const ti = [0, 1, 2, 3, 2, 1][k];
    VOICES[song.arp](ac, mtof(degNote(song, tones[ti], 0)), t, sd * song.arpEvery, 0.05 * vol);
  }
  // the drums (by day)
  if (!night) {
    for (const [name, pat] of Object.entries(song.drums)) {
      const c = pat[s];
      if (c === "x") DRUMS[name](ac, t, 0.6);
      else if (c === "o") DRUMS[name](ac, t, 0.35);
    }
  }
  // 🎵 the melody — 32-bar song form: A A B A, round and round (it never stops)
  const form = Math.floor(bar / 8) % 4; // 0 A · 1 A · 2 B · 3 A
  const phraseBar = bar % 4; // 4-bar phrases: motif · answer · motif · cadence
  const isB = form === 2;
  const motif = phraseBar === 1 ? (isB ? tune.B2 : tune.A2) : isB ? tune.B : tune.A;
  for (let ni = 0; ni < motif.length; ni++) {
    const n = motif[ni];
    if (n.at !== s) continue;
    let deg = root + n.deg;
    let len = n.len;
    if (phraseBar === 3) {
      // the cadence: a couple of notes, then rest on a long chord note
      if (ni > 1) return;
      if (ni === 1 || motif.length === 1) { deg = root + (bar % 8 === 7 ? 0 : 2); len = 16 - n.at; }
    }
    // land on a chord note on the strong beats, so the tune fits the harmony
    if (s % 4 === 0) {
      const opts = [root - 7, root - 5, root - 3, root, root + 2, root + 4, root + 7, root + 9, root + 11];
      deg = opts.reduce((a, b) => (Math.abs(b - deg) < Math.abs(a - deg) ? b : a));
    }
    const oct = song.leadOct - (night ? 1 : 0);
    VOICES[song.lead](ac, mtof(degNote(song, deg, oct)), t, sd * len * 0.95, 0.11 * vol);
  }
}

// ---- 🎲 VARIETY: a place's music is a never-ending SUITE, not one loop.
// Its own theme first (so you still know where you are), then new
// variations — a fresh tune, another instrument, a new key, a different
// pace, sometimes no drums — with quiet breathers in between (just a soft
// chord bed, like the pauses in Minecraft's music). Every variation is new.
const PLAN = ["theme", "var", "rest", "var", "var", "rest", "theme", "var", "rest", "var", "rest"];
const LEADS = ["pluck", "flute", "bell", "reed", "marimba", "harp"];
const ARPS = ["harp", "marimba", "sparkle", "pluck", null];
function section(key, base, n) {
  if(key==="blackCurrent"||key==="pearlGarden")return {song:base,tune:compose(key+n,base),len:32};
  const kind = PLAN[n % PLAN.length];
  if (kind === "theme") return { song: base, tune: compose(key, base), len: 32 };
  const r = rng(`${key}:section:${n}`);
  if (kind === "rest") return { song: base, tune: null, len: 6 + Math.floor(r() * 7), rest: true };
  const pick = (a) => a[Math.floor(r() * a.length)];
  const song = {
    ...base,
    lead: pick(LEADS),
    arp: r() < 0.25 ? base.arp : pick(ARPS),
    arpEvery: pick([2, 4, 4]),
    key: base.key + pick([0, 0, 2, -2, 5, -5, 3, -3]),
    bpm: Math.round(base.bpm * (0.88 + r() * 0.22)),
    density: Math.max(0.2, Math.min(0.75, base.density + (r() - 0.5) * 0.35)),
    leadOct: Math.max(0, Math.min(2, base.leadOct + pick([0, 0, 1, -1]))),
    swing: r() < 0.3 ? 0.15 : base.swing,
    drums: r() < 0.3 ? {} : base.drums, // (sometimes just the melody, no beat)
    pad: r() < 0.3 ? Math.min(1, (base.pad || 0.4) + 0.3) : base.pad,
    prog: r() < 0.5 ? base.prog : [...base.prog.slice(2), ...base.prog.slice(0, 2)],
  };
  if (!song.arp) delete song.arp;
  return { song, tune: compose(`${key}:${n}`, song), len: pick([16, 24, 32]) };
}
function startSection(key, n) {
  const base = SONGS[songFor(key)];
  cur = { key, n, ...section(key, base, n) };
  step = 0;
}
/** a breather: only a soft chord now and then */
function playRest(ac, t, sd) {
  const bar = Math.floor(step / 16);
  if (step % 16 === 0 && bar % 2 === 0 && cur.song.pad) {
    const tones = chordTones(cur.song, chordAt(cur.song, bar / 2));
    VOICES.pad(ac, tones.slice(0, 3).map((d) => mtof(degNote(cur.song, d, 0))), t, sd * 32, 0.02 * cur.song.pad);
  }
}

/** Which song belongs to a place key (a world, a city id or a zone id). */
export function songFor(place) {
  return PLACE_SONG[place] || (place && place.length ? "town" : "meadow");
}

// (the music keeps its OWN steady clock — so it never stops for a slow frame, a
// hiccup somewhere else in the game, a cutscene or a menu. main.js just says where you are.)
let where = { place: "forest", night: false };
/** main.js calls this every frame: info = { place: "den" | "forest" | <city/zone id> …, night } */
export function updateMusic(dt, info) {
  where = info;
}
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = Math.min(0.25, (now - lastTick) / 1000);
  lastTick = now;
  try {
    musicTick(dt, where);
  } catch (e) {
    console.error(e);
  }
}, 40);
function musicTick(dt, info) {
  const o = audioOut();
  if (!o) return;
  if (o.ctx.state === "suspended") o.ctx.resume().catch(() => {}); // (wakes up again after the tab sleeps)
  if (o.ctx.state !== "running") return;
  const ac = o.ctx;
  if (!bus) setup(ac, o.master);
  const now = ac.currentTime;

  const key = info.place || "forest";
  if (!cur) {
    startSection(key, 0);
    nextT = now + 0.1;
    fade = 0;
  } else if (key !== cur.key && (!pending || pending !== key)) {
    pending = key; // (fade out, then start the new place's song)
  }
  // crossfade: out when a new place is pending, back in once it's playing
  if (pending) {
    fade = Math.max(0, fade - dt / 1.6);
    if (fade === 0) {
      startSection(pending, 0);
      pending = null;
      nextT = now + 0.15;
    }
  } else fade = Math.min(1, fade + dt / 2.5);
  bus.gain.setTargetAtTime(ambientMuted() ? 0 : fade * MUSIC_VOL, now, 0.08);
  if (ambientMuted() || pending) return;

  // schedule a little ahead (and catch up if the tab was asleep)
  const night = !!info.night && key!=="blackCurrent";
  const sd = 60 / (cur.song.bpm * (night ? 0.82 : 1)) / 4;
  if (nextT < now - 0.25) nextT = now + 0.05;
  while (nextT < now + 0.3) {
    // 🎲 end of a section → on to the next part of the suite
    if (step % 16 === 0 && step / 16 >= cur.len) startSection(cur.key, cur.n + 1);
    const s = step % 16;
    const swing = s % 4 === 2 ? (cur.song.swing || 0) * sd * 2 : 0;
    if (cur.rest) playRest(ac, nextT, sd);
    else playStep(ac, nextT + swing, sd, night);
    nextT += sd;
    step++;
  }
}
