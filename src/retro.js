// ------------------------------------------------------------
//  🎮  N64 MODE — the Ocarina-of-Time look, which is also the FAST look.
//
//  Ocarina of Time ran on a console weaker than a cheap phone, so its
//  style is a list of things it simply didn't do:
//    • flat, cartoony shading — each surface is one or two solid colors,
//      not a smooth light-to-dark gradient, so the world reads almost 2D
//    • no real-time shadow maps — just a dark round "blob" under characters
//    • thick colored fog that hides how short the draw distance is
//  The picture stays sharp (full window size). Press V for chunky low-res
//  pixels if you want them — they're drawn as crisp squares, never blurred.
//  Copying those choices makes WhiskerWood look the part AND run faster.
//
//  Add ?hd=1 to the URL to get the old high-detail look back for comparison.
//  Press V in the game to cycle the picture size.
// ------------------------------------------------------------
import { BY_ID, RESOLUTIONS, settingValue, frameCap } from "./settings.js";
import * as THREE from "three";

const params = new URLSearchParams(location.search);
export const RETRO = !params.has("hd") && settingValue("artStyle") !== "PBR";
/** ⚙️ 0 = none, 1 = the soft blob under Thistle, 2 and 3 = real shadows from the sun */
export function shadowLevel() {
  const n = BY_ID.shadows.options.indexOf(settingValue("shadows"));
  return params.has("hd") ? Math.max(n, 2) : n; // (?hd=1 always showed real ones)
}

// How many pixel rows we actually draw; the browser stretches (or shrinks) the
// picture to fill the window. 240 = the real N64. 0 = full window size.
let rows = 0;
const RETRO_ROWS = [480, 360, 240]; // (the chunky ones, for the V key)
const known = (n) => Object.values(RESOLUTIONS).includes(n);
const OLD_KEY = "ww.retroRes2"; // (where the V key used to remember it — now it's in settings.js)
try {
  const saved = parseInt(localStorage.getItem(OLD_KEY), 10);
  if (known(saved)) rows = saved;
  localStorage.removeItem(OLD_KEY);
} catch {}
if (params.get("res")) {
  const want = parseInt(params.get("res"), 10);
  if (known(want)) rows = want;
}

// Outdoors: fog this many times thicker than the HD look, and the camera
// stops drawing at this distance (everything past it is fully fogged anyway).
export const FOG_MULT = 1; // (was 2.2× thicker in the N64 look — it made everything a little way off look hazy)
export const DRAW_DISTANCE = RETRO ? 2600 : 6500;

// Every MeshStandardMaterial in the game (ours AND the ones inside loaded
// .glb models) is drawn with the cheap cartoon ("toon") shader instead of
// the physically-based one. Swapping the shader once, here, keeps every
// material object exactly as it was — code that animates .color or
// .emissiveIntensity keeps working, and the wind/snow shader patches find
// the same #include lines in the toon shader.
// 🔭 Textures seen at a slant or a little way off stay SHARP: anisotropic
// filtering on by default for every texture (ours and the models'). The GPU
// quietly caps it at whatever it supports.
THREE.Texture.DEFAULT_ANISOTROPY = 8;

if (RETRO) {
  THREE.ShaderLib.physical.vertexShader = THREE.ShaderLib.toon.vertexShader;
  THREE.ShaderLib.physical.fragmentShader = THREE.ShaderLib.toon.fragmentShader;

  // Two hard bands of light: lit side, and a gently darker shade side.
  // (three's default shade is 70% — a bit too 3D; 82% keeps it flat.)
  THREE.ShaderChunk.gradientmap_pars_fragment = /* glsl */ `
    vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
      float dotNL = dot( normal, lightDirection );
      vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
      vec2 fw = fwidth( coord ) * 0.5;
      return mix( vec3( 0.82 ), vec3( 1.0 ), smoothstep( 0.6 - fw.x, 0.6 + fw.x, coord.x ) );
    }`;

  // The sky/ground fill light normally shades round things top-to-bottom
  // in a smooth gradient — the most "3D" thing on screen. Make it an even
  // flat wash instead (a mix of sky and ground color, same everywhere).
  const hemi = "float hemiDiffuseWeight = 0.5 * dotNL + 0.5;";
  const lp = THREE.ShaderChunk.lights_pars_begin;
  if (lp.includes(hemi)) {
    THREE.ShaderChunk.lights_pars_begin = lp.replace(hemi, "float hemiDiffuseWeight = 0.7;");
  }
}

/** Renderer options for the WebGLRenderer constructor. */
export function rendererOptions(canvas) {
  // Smooth the jagged edges so the full-size picture looks crisp and clean.
  // (stencil: the stairwell down to Roothaven is drawn as a "portal" in the floor)
  return { canvas, antialias: settingValue("antialiasing") === "MSAA", stencil: true, powerPreference: "high-performance" };
}

/** Pick the drawing resolution for the current window size. */
export function applyResolution(renderer) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  // (full sharpness = the screen's own pixel density — on a Retina Mac that's
  //  2 pixels per point; anything less gets stretched and looks BLURRY)
  const ratio = rows ? (rows + 0.01) / h : autoRatio();
  renderer.setPixelRatio(ratio);
  renderer.setSize(w, h); // CSS size stays the full window
  // When a small picture is stretched up, show big square pixels instead of
  // letting the browser blur them together. (720p and up looks better smooth.)
  renderer.domElement.style.imageRendering = rows && rows <= 480 ? "pixelated" : "auto";
}

// ---- 🏎️ speed: full sharpness, but never more pixels than the computer can keep up with ----
// (a Retina screen at 2× draws FOUR times the pixels — we start at 1.5× and slide down to 1×
//  automatically whenever the game feels slow, then creep back up when it's smooth again)
let autoScale = Math.min(window.devicePixelRatio || 1, 1.5);
function autoRatio() {
  return Math.min(autoScale, window.devicePixelRatio || 1);
}
let perfLast = 0, perfAcc = 0, perfN = 0;
/** Call once per frame. Watches the real frame time and nudges the drawing resolution. */
export function autoResolution(renderer) {
  if (rows) return; // (a resolution you chose stays put)
  const now = performance.now();
  const ms = perfLast ? now - perfLast : 16;
  perfLast = now;
  if (ms > 250) return; // (a background tab or a loading hiccup — ignore)
  perfAcc += ms;
  perfN++;
  if (perfN < 90) return; // (judge ~1.5 seconds at a time)
  const avg = perfAcc / perfN;
  perfAcc = perfN = 0;
  const max = Math.min(window.devicePixelRatio || 1, 1.5);
  let next = autoScale;
  const slow = Math.max(24, 1350 / (frameCap() || 60)); // (a 30-frame limit isn't a slow computer)
  if (avg > slow) next = Math.max(0.75, autoScale - 0.25); // slower than ~40 fps → fewer pixels
  else if (avg < 15 && autoScale < max) next = Math.min(max, autoScale + 0.125); // smooth → a bit sharper
  if (next !== autoScale) {
    autoScale = next;
    renderer.setPixelRatio(autoRatio());
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

const nameOf = (n) => Object.keys(RESOLUTIONS).find((name) => RESOLUTIONS[name] === n);
/** the resolution's name in the settings menu */
export const resolutionName = () => nameOf(rows);
/** ⚙️ the settings menu picked one */
export function setResolution(renderer, name) {
  if (RESOLUTIONS[name] === rows) return;
  rows = RESOLUTIONS[name];
  applyResolution(renderer);
}

/** V key: yours → 480p → 360p → 240p → yours… Returns a label for the HUD. */
let yours = 0;
export function cycleResolution(renderer) {
  const at = RETRO_ROWS.indexOf(rows);
  if (at < 0) yours = rows;
  setResolution(renderer, nameOf(at === RETRO_ROWS.length - 1 ? yours : RETRO_ROWS[at + 1]));
  return `📺 Resolution: ${resolutionName()}${rows === 240 ? " (real N64!)" : ""}`;
}

/**
 * A soft dark disc that sits on the ground under the player, like Link's
 * shadow. It shrinks and fades as you jump higher.
 */
export function createBlobShadow() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(0,0,0,0.55)");
  grad.addColorStop(0.6, "rgba(0,0,0,0.4)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      polygonOffset: true, // never flicker into the ground
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  blob.renderOrder = 1;
  blob.visible = shadowLevel() === 1;
  blob.userData.size = 0; // measured from the player once it exists
  return blob;
}

const _box = new THREE.Box3();
const _size = new THREE.Vector3();

/** Put the blob under `body` (the player), resting on floorY. */
export function updateBlobShadow(blob, body, floorY) {
  if (!body) return;
  if (!blob.userData.size) {
    _box.setFromObject(body).getSize(_size);
    if (_size.x > 0) blob.userData.size = Math.max(_size.x, _size.z) * 1.1;
  }
  const lift = Math.max(0, body.position.y - floorY);
  const k = 1 / (1 + lift * 0.25); // higher jump = smaller, fainter shadow
  blob.position.set(body.position.x, floorY + 0.04, body.position.z);
  blob.scale.setScalar((blob.userData.size || 1) * (0.55 + 0.45 * k));
  blob.material.opacity = k;
}
