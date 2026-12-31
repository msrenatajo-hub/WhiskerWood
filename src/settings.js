// ============================================================
//  WhiskerWood — ⚙️ SETTINGS: what each one is, and what it's set to
//  This file only KNOWS the settings (and remembers them in this browser).
//    settingsMenu.js     the menu you see (Esc)
//    settingsKeys.js     changed keys, hold/toggle, key names in prompts
//    settingsEffects.js  the picture, the interface, reading and seeing
//    sound.js            the volumes
//  Anything else just asks: settingValue("cameraShake")
//  or listens: onSetting("fov", (v) => …)
//  It imports nothing, so every other file can use it.
// ============================================================

// slider: { min, max, step, value, unit }   toggle: { value }
// choice: { options, value }                (value = how the game starts out)
//         (more.top: what the far right end is called, if it isn't a number)
const slider = (id, name, value, min, max, step, unit = "", note = "", more = {}) => ({ type: "slider", id, name, value, min, max, step, unit, note, ...more });
const toggle = (id, name, value, note = "") => ({ type: "toggle", id, name, value, note });
const choice = (id, name, value, options, note = "", more = {}) => ({ type: "choice", id, name, value, options, note, ...more });
// key: up to two keys each; `unlock` = its id in controls.js, if it's earned along the way
const key = (id, name, keys, unlock = null) => ({ type: "key", id, name, value: [keys[0] || null, keys[1] || null], unlock });
// (restart: only a reload can change it · live: it follows the window, so it isn't remembered)
const restart = { restart: true };

// 📺 the resolutions → how many rows of pixels we draw (0 = as sharp as the window, see retro.js)
export const RESOLUTIONS = { "240p": 240, "360p": 360, "480p": 480, "540p": 540, "720p": 720, "900p": 900, "1080p": 1080, "1440p": 1440, "1800p": 1800, "4K (2160p)": 2160, Auto: 0 };

// [id, icon, name, [[section title, [settings], a line under the title?]]]
export const TABS = [
  ["gameplay", "🐭", "Gameplay", [
    ["Camera", [
      slider("fov", "Field of view (FOV)", 55, 40, 100, 1, "°", "How much of the world you see at once"),
      toggle("cameraShake", "Camera shake", true, "Thunder and big moments"),
    ], "Scroll the mouse wheel while you play to move the camera closer or farther."],
    ["Help along the way", [
      toggle("tutorials", "Tutorial cards", true, "Explain new things the first time you meet them"),
      toggle("questMarkers", "Quest markers", true, "Golden beams, and the star and trail on your map"),
    ]],
  ]],
  ["controls", "⌨️", "Controls", [
    ["Mouse", [
      slider("mouseSensitivity", "Mouse sensitivity", 100, 10, 300, 5, "%"),
      toggle("invertY", "Invert up and down", false),
      toggle("mouseSmoothing", "Mouse smoothing", false),
    ], "For mouse look and dragon riding."],
    ["Movement", [
      key("keyForward", "Walk forward", ["KeyW", "ArrowUp"]),
      key("keyBack", "Walk backward", ["KeyS", "ArrowDown"]),
      key("keyLeft", "Turn left", ["KeyA", "ArrowLeft"]),
      key("keyRight", "Turn right", ["KeyD", "ArrowRight"]),
      key("keyJump", "Jump", ["Space"]),
      key("keySprint", "Sprint", ["ShiftLeft", "ShiftRight"]),
      key("keySlow", "Walk slowly", ["KeyG"]),
      key("keySled", "Belly-sled / ride pony", ["CapsLock"], "caps"),
    ]],
    ["Actions", [
      key("keyUse", "Talk, gather, use", ["KeyE"]),
      key("keyLook", "Look closely / look up", ["KeyF"]),
      key("keyGrab", "Grab or drop", ["Digit9", "Numpad9"]),
      key("keyNest", "Get in or out of the nest", ["KeyX"]),
      key("keyGear", "Use crafted gear", ["KeyT"], "gear"),
      key("keyFlute", "Reed flute", ["KeyU"], "flute"),
      key("keyDragon", "Call your dragon", ["Digit1", "Numpad1"], "dragon"),
      key("keyRoads", "Travel the old roads", ["KeyK"], "roads"),
      key("keyWeather", "Change the weather", ["KeyR"]),
      key("keyPicture", "Change the resolution", ["KeyV"]),
    ]],
    ["Books and menus", [
      key("keyPack", "Backpack", ["KeyB"]),
      key("keyMap", "Map", ["KeyM", "Slash"], "map"),
      key("keyQuests", "Quest Log", ["KeyQ"], "quests"),
      key("keyJournal", "Journal", ["KeyJ"], "journal"),
      key("keyStory", "Storybook", ["KeyI"], "story"),
      key("keyBook", "Collection Book", ["KeyN"], "book"),
      key("keyMail", "Mailbox", ["KeyL"], "mail"),
      key("keyTitles", "Titles and badges", ["KeyY"], "titles"),
      key("keyVillage", "Village board", ["KeyO"], "village"),
      key("keyGoals", "Life Goals", ["KeyC"], "goals"),
      key("keySprig", "Talk to Sprig", ["KeyH"], "sprig"),
      key("keyPhoto", "Photo mode", ["KeyP"], "photo"),
      key("keyHelp", "Help Book", ["KeyZ"]),
    ]],
  ]],
  ["graphics", "🖥️", "Graphics", [
    ["Display", [
      choice("displayMode", "Display mode", "Windowed", ["Windowed", "Fullscreen"], "", { live: true }),
      choice("resolution", "Resolution", "Auto", Object.keys(RESOLUTIONS), "Render resolution. Lower gives more FPS"),
      slider("frameLimit", "Frame rate limit", 240, 20, 240, 1, " FPS", "Can't go above your monitor's refresh rate", { top: "Unlimited" }),
      slider("brightness", "Brightness", 100, 50, 150, 5, "%"),
    ]],
    ["Quality", [
      choice("quality", "Graphics preset", "High", ["Low", "Medium", "High", "Ultra"], "Sets everything below except shading"),
      choice("artStyle", "Shading", "Toon", ["Toon", "PBR"], "Cel-shaded or physically based. Needs a reload", restart),
      choice("shadows", "Shadow quality", "Low", ["Off", "Low", "Medium", "High"], "Low is a blob shadow. Medium and High are shadow maps"),
      choice("antialiasing", "Anti-aliasing", "MSAA", ["Off", "MSAA"], "Needs a reload", restart),
      slider("drawDistance", "Render distance", 100, 25, 200, 5, "%"),
      slider("grass", "Foliage density", 100, 0, 100, 5, "%", "Grass and flowers in the Great Forest"),
      choice("water", "Water quality", "High", ["Low", "High"], "Ripples, sparkles and reflections in the ice"),
      choice("particles", "Particle density", "High", ["Low", "Medium", "High"], "Fireflies, leaves, rain and snow"),
    ]],
  ]],
  ["audio", "🔊", "Audio", [
    ["Volume", [
      slider("volMaster", "Master", 100, 0, 100, 1, "%"),
      slider("volMusic", "Music", 100, 0, 100, 1, "%"),
      slider("volEffects", "Sound effects", 100, 0, 100, 1, "%"),
      slider("volAmbient", "Water and wildlife", 100, 0, 100, 1, "%"),
      slider("volVoices", "Voices", 100, 0, 100, 1, "%", "The chitter when mice talk"),
      slider("volMenus", "Menus", 100, 0, 100, 1, "%", "The clicks in this menu"),
    ]],
    ["Sound options", [
      toggle("muteUnfocused", "Mute when in the background", false),
      toggle("mono", "Mono sound", false, "The same sound in both ears"),
    ]],
  ]],
  ["interface", "🗺️", "Interface", [
    ["On screen", [
      toggle("showKeys", "Key list", true, "The list at the top left"),
      toggle("showMinimap", "Minimap and compass", true),
      toggle("showHealth", "Health bar", true),
      toggle("showPrompts", "Button prompts", true),
      // (the launcher brings its own counter, so with the launcher it starts out on)
      toggle("showFps", "FPS counter", !!document.getElementById("ww-fps")),
    ]],
    ["Size", [
      slider("uiScale", "Interface size", 100, 75, 150, 5, "%"),
      slider("hudOpacity", "Interface opacity", 100, 20, 100, 5, "%"),
    ]],
  ]],
  ["accessibility", "✨", "Accessibility", [
    ["Reading", [
      choice("textSize", "Text size", "Medium", ["Small", "Medium", "Large", "Extra large"]),
      choice("textSpeed", "Dialogue speed", "Normal", ["Slow", "Normal", "Fast", "Instant"]),
      toggle("textBackground", "Solid background behind text", false),
    ]],
    ["Seeing", [
      choice("colorblind", "Colorblind mode", "Off", ["Off", "Protanopia", "Deuteranopia", "Tritanopia"]),
      toggle("highContrast", "High contrast", false),
      toggle("reduceMotion", "Reduce motion", false, "No camera shake, flashes or pulsing"),
    ]],
    ["Playing", [
      choice("sprintMode", "Sprint", "Hold", ["Hold", "Toggle"]),
      choice("lookMode", "Look closely", "Hold", ["Hold", "Toggle"]),
    ]],
  ]],
];

export const settingsOn = (tab) => TABS.find((t) => t[0] === tab)[3].flatMap((s) => s[1]);
export const ALL = TABS.flatMap((t) => settingsOn(t[0]));
// 🖱 (not in the menu: the scroll wheel sets it, 100 = the usual distance)
const ZOOM = slider("cameraZoom", "Camera distance", 100, 50, 250, 1);
export const BY_ID = Object.fromEntries([...ALL, ZOOM].map((s) => [s.id, s]));

export const MARKER_LAYER = 5; // ⭐ (quest beams are drawn on this layer, so the camera can stop seeing them)

// ---------------------------------------------------------------- 🎚️ the quality presets
const PRESETS = {
  Low: { shadows: "Off", antialiasing: "Off", drawDistance: 60, grass: 30, water: "Low", particles: "Low" },
  Medium: { shadows: "Low", antialiasing: "MSAA", drawDistance: 80, grass: 65, water: "High", particles: "Medium" },
  High: { shadows: "Low", antialiasing: "MSAA", drawDistance: 100, grass: 100, water: "High", particles: "High" },
  Ultra: { shadows: "High", antialiasing: "MSAA", drawDistance: 200, grass: 100, water: "High", particles: "High" },
};

// ---------------------------------------------------------------- 💾 the values
// (the name doesn't start with "ww." on purpose: a new game wipes those, and
//  nobody wants to set their keys and volume all over again)
const STORE = "whiskerwood.settings.v1";
const copy = (v) => (Array.isArray(v) ? [...v] : v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const values = Object.fromEntries(Object.values(BY_ID).map((s) => [s.id, copy(s.value)]));

/** is this a value the setting can really have? (an old or damaged save must never break the game) */
function fits(s, v) {
  if (s.type === "slider") return typeof v === "number" && v >= s.min && v <= s.max;
  if (s.type === "toggle") return typeof v === "boolean";
  if (s.type === "choice") return s.options.includes(v);
  return Array.isArray(v) && v.length === 2 && v.every((c) => c === null || typeof c === "string");
}
const remembered = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(STORE) || "{}");
  // (some used to have other names)
  const renamed = { resolution: { "240 rows": "240p", "360 rows": "360p", "480 rows": "480p", Full: "Auto" }, artStyle: { Storybook: "Toon", "High detail": "PBR" }, antialiasing: { On: "MSAA" } };
  for (const [id, names] of Object.entries(renamed)) if (names[saved[id]]) saved[id] = names[saved[id]];
  if (typeof saved.frameLimit === "string") saved.frameLimit = +saved.frameLimit || 240; // (it used to be a list)
  for (const s of Object.values(BY_ID))
    if (s.id in saved && s.id !== "quality" && !s.live && fits(s, saved[s.id])) {
      values[s.id] = saved[s.id];
      remembered.add(s.id);
    }
} catch {}
let saveT = null;
let before = null; // while the menu is open: everything as it was when you last saved
function saveNow() {
  clearTimeout(saveT);
  saveT = null;
  const out = {};
  // (only what you changed — so if the game's own numbers change one day, you get the new ones)
  for (const s of Object.values(BY_ID)) if (s.id !== "quality" && !s.live && !same(values[s.id], s.value)) out[s.id] = values[s.id];
  try {
    localStorage.setItem(STORE, JSON.stringify(out));
    if (before) before = snapshot();
    return true;
  } catch {
    return false;
  }
}
addEventListener("pagehide", () => saveT && saveNow());

// ✏️ While the menu is open you're only trying things out: you see every change
// straight away, but it's not kept until you press Save. (Outside the menu, the
// scroll wheel and the V key save by themselves.)
const kept = Object.values(BY_ID).filter((s) => s.id !== "quality" && !s.live);
const snapshot = () => Object.fromEntries(kept.map((s) => [s.id, copy(values[s.id])]));
export function startTrying() {
  if (saveT) saveNow();
  before = snapshot();
}
export const unsaved = () => !!before && kept.some((s) => !same(values[s.id], before[s.id]));
/** put back everything you haven't saved */
export function undoUnsaved() {
  for (const [id, v] of Object.entries(before || {})) setSetting(id, v);
}
export function stopTrying() {
  before = null;
}

const listeners = {}; // id → [fn]
/** tell me when this changes */
export function onSetting(ids, fn) {
  for (const id of [].concat(ids)) (listeners[id] ||= []).push(fn);
}
/** …and tell me what it is right now, too */
export function withSetting(id, fn) {
  onSetting(id, fn);
  fn(settingValue(id));
}

/** what a setting is set to */
export function settingValue(id) {
  if (id === "quality") return Object.keys(PRESETS).find((p) => Object.entries(PRESETS[p]).every(([k, v]) => values[k] === v)) || "Custom";
  return copy(values[id]);
}
/** the most frames a second you want, or 0 for no limit */
export const frameCap = () => (values.frameLimit >= BY_ID.frameLimit.max ? 0 : values.frameLimit);
export const isChanged = (id) => !same(values[id], BY_ID[id].value);
export const wasRemembered = (id) => remembered.has(id);

export function setSetting(id, v) {
  if (id === "quality") {
    for (const [k, x] of Object.entries(PRESETS[v] || {})) setSetting(k, x);
    return;
  }
  if (!fits(BY_ID[id], v) || same(values[id], v)) return;
  values[id] = copy(v);
  for (const fn of listeners[id] || []) {
    try {
      fn(settingValue(id));
    } catch (e) {
      console.error(e); // (one setting's trouble must never stop the rest)
    }
  }
  if (before) return; // (the menu is open: only Save keeps it)
  clearTimeout(saveT);
  saveT = setTimeout(saveNow, 200);
}

/** back to how the game starts out: a list of settings, or (with none) every last one */
export function resetSettings(list = Object.values(BY_ID)) {
  for (const s of list) if (s.id !== "quality" && !s.live) setSetting(s.id, s.value);
}

// ---------------------------------------------------------------- 🔄 the ones that need a reload
const atStart = Object.fromEntries(ALL.filter((s) => s.restart).map((s) => [s.id, values[s.id]]));
export const reloadNeeded = () => Object.keys(atStart).some((id) => values[id] !== atStart[id]);
export { saveNow as saveSettings };

// ---------------------------------------------------------------- 💬 what everything does (shown when you point at it)
const KEY_HOW = " To change it, click a box and press the new key. Backspace clears it.";
export const ABOUT = {
  // the tabs
  "tab-gameplay": "The camera, tutorial cards and quest markers.",
  "tab-controls": "The mouse, and which key does what.",
  "tab-graphics": "How the game looks, and how fast it runs.",
  "tab-audio": "How loud everything is.",
  "tab-interface": "What's on your screen while you play, and how big it is.",
  "tab-accessibility": "Easier reading, seeing and playing.",
  // the buttons round the edge
  close: "Closes the settings and goes back to the game. Esc does the same. If you changed something, it asks if you want to save it.",
  reload: "Shading and Anti-aliasing can only change while the game is starting up. This saves your settings and your game and starts it again, so your new choice shows. It takes a few seconds.",
  "reset-page": "Puts only the page you're looking at back to how the game started out.",
  reset: "Puts every page back to how the game started out, your keys too. It asks once more before it does it.",
  save: "Keeps the changes you made here, and saves your game too.",
  "ask-save": "Keeps your changes, saves your game and goes back to playing.",
  "ask-undo": "Puts your settings back to how they were before, and goes back to playing.",
  "ask-stay": "Goes back to the settings. Nothing is saved or lost yet.",
  // gameplay
  fov: "How many degrees the camera sees from top to bottom. Higher shows more of the world, but things look smaller.",
  cameraShake: "Shakes the camera for thunder and big story moments. Turn it off to keep the picture steady.",
  tutorials: "Shows a card that explains something the first time you meet it. If you turn it off, you haven't missed any: they come when you turn it back on.",
  questMarkers: "Shows golden beams in the world, and a star and trail on your map, where your quest wants you to go. Turn it off to find your own way.",
  // controls
  mouseSensitivity: "How far the view turns when you move the mouse. Higher turns faster.",
  invertY: "Swaps up and down: pushing the mouse forward looks down, and pulling it back looks up.",
  mouseSmoothing: "Evens out small shaky mouse movements. The view follows your hand a tiny bit later.",
  keyForward: "Walks forward. Keep walking into a tree to climb it.",
  keyBack: "Walks backward.",
  keyLeft: "Turns Thistle to the left.",
  keyRight: "Turns Thistle to the right.",
  keyJump: "Jumps. Press it again in the air for a double jump.",
  keySprint: "Runs faster for about 15 seconds, then Thistle needs a rest.",
  keySlow: "Walks slowly. Press it again for normal speed.",
  keySled: "Slides on your belly on snow, or rides your pony. Press it again to stop.",
  keyUse: "Talks, gathers, buys and uses things: whatever the prompt on the screen says.",
  keyLook: "Looks up at the sky. Next to something odd, it looks closely at it.",
  keyGrab: "Picks something up with your teeth, or drops it.",
  keyNest: "Gets into your nest at home, or out of it.",
  keyGear: "Next to gear you made, learns what it can do. In the forest it can also skip time forward.",
  keyFlute: "Takes out your reed flute. Play it with 1 to 8, and stop with Esc.",
  keyDragon: "Calls your dragon, to fly or race.",
  keyRoads: "Travels the Moonkeepers' roads to a city you've already found.",
  keyWeather: "Changes the weather in the forest.",
  keyPicture: "Switches between your own resolution and the retro ones: 480p, 360p and 240p.",
  keyPack: "Opens your backpack, to eat food, wear clothes and choose your pet.",
  keyMap: "Opens the big map. Click on it to drop a marker.",
  keyQuests: "Opens the Quest Log, to start quests and choose which one to follow.",
  keyJournal: "Opens Thistle's journal: the story so far.",
  keyStory: "Opens your storybook: the tale of your own adventure.",
  keyBook: "Opens the book of bugs, fish, fossils and secrets you've found.",
  keyMail: "Opens your mailbox, for orders and letters from friends.",
  keyTitles: "Shows the titles and badges you've earned.",
  keyVillage: "Opens your village board, in the forest.",
  keyGoals: "Shows your Life Goals. They're optional.",
  keySprig: "Talks to Sprig, your apprentice, who has tips for your Life Goals.",
  keyPhoto: "Hides everything on the screen so you can take pictures.",
  keyHelp: "Opens the Help Book, which explains everything in the game.",
  // graphics
  displayMode: "Windowed plays in a window. Fullscreen fills your whole screen. If the game started in fullscreen by itself, press F11 to leave it.",
  resolution: "How many pixels the game renders: 1080p is 1080 rows of them. Higher is sharper but costs FPS, and 1440p or 4K needs a strong graphics card. Above your monitor's own resolution it works like supersampling (SSAA). Auto matches your window and drops a little if the game gets slow.",
  frameLimit: "The most frames per second (FPS) the game renders. Lower keeps your computer cooler and quieter, higher looks smoother. All the way to the right is no limit.",
  brightness: "Makes the world lighter or darker. The menus stay the same.",
  quality: "Sets shadows, anti-aliasing, render distance, foliage, water and particles all at once. Pick a lower one for more FPS. It says Custom when you've changed one yourself.",
  artStyle: "Toon is cel shading: flat, cartoon-like colors. PBR (physically based rendering) has softer, more realistic light and costs more FPS. Needs a reload.",
  shadows: "Low is a simple blob shadow under Thistle. Medium uses a 1024px shadow map from the sun, and High a sharper 2048px one. Higher costs more FPS.",
  antialiasing: "Smooths jagged edges with multisampling (MSAA). Turn it off for more FPS. Needs a reload.",
  drawDistance: "How far away the world is rendered. Lower hides far-off things in the fog and gives more FPS.",
  grass: "How much grass and how many flowers are rendered in the Great Forest. Lower gives more FPS.",
  water: "High has ripples, sparkles and real-time reflections in the ice. Low is a plain water shader and gives more FPS.",
  particles: "How many fireflies, leaves, raindrops and snowflakes are rendered. Lower gives more FPS.",
  // audio
  volMaster: "Turns everything up or down together.",
  volMusic: "How loud the music is.",
  volEffects: "How loud footsteps, chimes, thunder and other sounds are.",
  volAmbient: "How loud the water, birds and crickets are.",
  volVoices: "How loud the little chitter is when mice talk.",
  volMenus: "How loud the clicks in this menu are.",
  muteUnfocused: "Goes quiet when you switch to another window, and comes back when you return.",
  mono: "Plays the same sound in both ears. Good if you use one earbud or hear better on one side.",
  // interface
  showKeys: "Shows the list of keys at the top left.",
  showMinimap: "Shows the small map and the compass at the top right.",
  showHealth: "Shows Thistle's health at the bottom left.",
  showPrompts: "Shows messages like “Press E to talk” when you can do something. The keys still work when they're hidden.",
  showFps: "Shows how many frames per second (FPS) the game renders, at the top left.",
  uiScale: "Makes the map, the key list, the prompts and the buttons bigger or smaller.",
  hudOpacity: "How see-through the map, the key list and the buttons are. Lower shows more of the world behind them.",
  // accessibility
  textSize: "Makes the words bigger or smaller in talking, prompts, books and this menu.",
  textSpeed: "How fast the words appear when someone talks. Instant shows them all at once.",
  textBackground: "Puts a dark box behind words, so they're easier to read over the world.",
  colorblind: "Changes colors that are hard to tell apart. Protanopia and Deuteranopia are for red and green, Tritanopia is for blue and yellow.",
  highContrast: "Black boxes, white words and stronger colors.",
  reduceMotion: "Turns off camera shake, screen flashes and pulsing. Good if moving pictures make you feel sick.",
  sprintMode: "Hold: sprint while you keep the key down. Toggle: press once to start and again to stop.",
  lookMode: "Hold: look while you keep the key down. Toggle: press once to start and again to stop.",
};
for (const s of ALL) if (s.type === "key") ABOUT[s.id] += KEY_HOW;
