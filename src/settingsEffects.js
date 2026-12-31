// ============================================================
//  WhiskerWood — ⚙️ WHAT THE SETTINGS DO TO THE PICTURE
//  Graphics, interface and accessibility settings that aren't a one-liner
//  somewhere else. main.js hands over the camera, sun, sky… once.
// ============================================================

import * as THREE from "three";
import { MARKER_LAYER, settingValue, setSetting, onSetting, withSetting, wasRemembered } from "./settings.js";
import { showKeys } from "./settingsKeys.js";
import { DRAW_DISTANCE, setResolution, resolutionName, shadowLevel } from "./retro.js";

const root = document.documentElement;
const cssNumber = (name, v) => root.style.setProperty(name, v);

// ---------------------------------------------------------------- 🖼️ the 3D picture
export function initSettingsEffects({ scene, camera, renderer, sunLight, skyDome }) {
  // 👁️ (right away, so you see it move behind the menu)
  withSetting("fov", (v) => {
    camera.fov = v;
    camera.updateProjectionMatrix();
  });

  // 📺 resolution (the V key changes it too; ?res= in the address wins)
  if (!wasRemembered("resolution") || new URLSearchParams(location.search).get("res")) setSetting("resolution", resolutionName());
  withSetting("resolution", (v) => setResolution(renderer, v));

  // 🔭 how far you see (drawScene in main.js thickens the fog to match, so nothing pops)
  withSetting("drawDistance", (v) => {
    camera.far = (DRAW_DISTANCE * v) / 100;
    camera.updateProjectionMatrix();
    skyDome.scale.setScalar(Math.min(1, (camera.far * 0.9) / 5200));
  });

  // 🌘 shadows: Medium and High draw real ones from the sun
  withSetting("shadows", () => {
    const n = shadowLevel();
    const size = n > 2 ? 2048 : 1024;
    renderer.shadowMap.enabled = sunLight.castShadow = n > 1;
    renderer.shadowMap.needsUpdate = true;
    if (sunLight.shadow.mapSize.x !== size) {
      sunLight.shadow.mapSize.set(size, size);
      if (sunLight.shadow.map) sunLight.shadow.map.dispose();
      sunLight.shadow.map = null;
    }
    // (every material has to learn whether it's in a world with shadows)
    scene.traverse((o) => {
      if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true;
    });
  });

  // ✨ fewer snowflakes, fireflies, raindrops: draw only the first part of each cloud of dots
  // (and our own dots are sized in pixels — with 1440p or 4K on a smaller window,
  //  make them bigger to match, or they'd shrink to specks)
  const dotSize = { value: 1 };
  THREE.Points.prototype.onBeforeRender = function (r, s, c, g, material) {
    dotSize.value = Math.max(1, r.getPixelRatio() / Math.min(window.devicePixelRatio || 1, 1.5));
    if (material.isShaderMaterial && !material.uniforms.uDotSize) {
      material.uniforms.uDotSize = dotSize;
      const end = material.vertexShader.lastIndexOf("}");
      material.vertexShader = `uniform float uDotSize;\n${material.vertexShader.slice(0, end)}\n gl_PointSize *= uDotSize;\n}`;
      material.needsUpdate = true;
    }
    const part = { Low: 0.3, Medium: 0.6, High: 1 }[settingValue("particles")];
    const geo = this.geometry;
    if (part === 1 && !geo.userData.wwThinned) return;
    geo.userData.wwThinned = true;
    geo.setDrawRange(0, part === 1 ? Infinity : Math.ceil(geo.attributes.position.count * part));
  };

  // ⭐ quest beams
  withSetting("questMarkers", (v) => (v ? camera.layers.enable(MARKER_LAYER) : camera.layers.disable(MARKER_LAYER)));
}

/** Draw the world. With a short draw distance the fog comes closer too, so things fade out instead of popping. */
export function drawScene(renderer, scene, camera) {
  const near = settingValue("drawDistance") / 100;
  const fog = scene.fog;
  if (near >= 1 || !fog || !fog.isFogExp2) return renderer.render(scene, camera);
  const was = fog.density;
  fog.density = was / near;
  renderer.render(scene, camera);
  fog.density = was;
}

// ---------------------------------------------------------------- 🌈 brightness and color
// Colorblind help: work out what an eye WOULDN'T see in each color, and move that
// difference into colors it does see. (simulation: Machado, Oliveira & Fernandes 2009)
const SEES = {
  Protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  Deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  Tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const RED_GREEN = [[0, 0, 0], [0.7, 1, 0], [0.7, 0, 1]];
const BLUE_YELLOW = [[1, 0, 0.7], [0, 1, 0.7], [0, 0, 0]];
function helpMatrix(kind) {
  const move = kind === "Tritanopia" ? BLUE_YELLOW : RED_GREEN;
  const rows = [0, 1, 2].map((r) =>
    [0, 1, 2].map((c) => (r === c ? 1 : 0) + [0, 1, 2].reduce((sum, k) => sum + move[r][k] * ((k === c ? 1 : 0) - SEES[kind][k][c]), 0))
  );
  return [...rows.map((r) => [...r, 0, 0].join(" ")), "0 0 0 1 0"].join(" ");
}
document.body.insertAdjacentHTML(
  "beforeend",
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.keys(SEES)
    .map((k) => `<filter id="ww-see-${k}" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="${helpMatrix(k)}"/></filter>`)
    .join("")}</svg>`
);
function paintFilter() {
  const list = [];
  const b = settingValue("brightness");
  if (settingValue("colorblind") !== "Off") list.push(`url(#ww-see-${settingValue("colorblind")})`);
  if (b !== 100) list.push(`brightness(${b / 100})`);
  if (settingValue("highContrast")) list.push("contrast(1.2) saturate(1.15)");
  document.getElementById("game").style.filter = list.join(" ");
}
onSetting(["brightness", "colorblind", "highContrast"], paintFilter);
paintFilter();

// ---------------------------------------------------------------- 🧩 the interface
for (const [id, name] of [["showKeys", "keys"], ["showMinimap", "map"], ["showHealth", "health"], ["showPrompts", "prompts"], ["showFps", "fps"]])
  withSetting(id, (v) => root.classList.toggle("ww-no-" + name, !v));
withSetting("uiScale", (v) => cssNumber("--ww-ui", v / 100));
withSetting("hudOpacity", (v) => {
  cssNumber("--ww-fade", v / 100);
  root.classList.toggle("ww-faded", v < 100);
});
withSetting("textSize", (v) => {
  cssNumber("--ww-text", { Small: 0.85, Medium: 1, Large: 1.2, "Extra large": 1.4 }[v]);
  root.classList.toggle("ww-resized-text", v !== "Medium");
});
withSetting("textBackground", (v) => root.classList.toggle("ww-solid-text", v));
withSetting("highContrast", (v) => root.classList.toggle("ww-contrast", v));
withSetting("reduceMotion", (v) => root.classList.toggle("ww-still", v));

// the prompts written straight into index.html ("Press E to craft")
const fixedPrompts = ["craft-prompt", "nest-prompt", "hollow-prompt", "craft-close"].map((id) => document.getElementById(id)).filter(Boolean);
for (const el of fixedPrompts) el.dataset.asWritten = el.innerHTML;
onSetting(["keyUse", "keyNest", "keyGrab"], labelPrompts);
function labelPrompts() {
  for (const el of fixedPrompts) el.innerHTML = showKeys(el.dataset.asWritten);
}
labelPrompts();

// 🎞️ the launcher brings a frame counter; without it (npm run dev) we make a small one
withSetting("showFps", (v) => {
  if (!v || document.getElementById("ww-fps")) return;
  const el = document.createElement("div");
  el.id = "ww-fps";
  el.style.cssText = "position:fixed;top:0;left:0;z-index:9700;pointer-events:none;font:11px/1.2 Consolas,ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.6);padding:1px 5px;border-radius:0 0 4px 0";
  document.body.appendChild(el);
  let frames = 0;
  let since = performance.now();
  const tick = (now) => {
    frames++;
    if (now - since > 500) {
      el.textContent = `FPS ${Math.round((frames * 1000) / (now - since))}`;
      frames = 0;
      since = now;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

const CORNERS = "#hud,#minimap,#compass,#sprint,#health-bar,#mouse-look-btn,#credits-btn,#sound-btn,#help-btn,#season-label,#city-coins,.birthday-notice";
const WORDS = "#owl-prompt,#act-prompt,#craft-prompt,#nest-prompt,#hollow-prompt,#lessons,#roads-bubble,#quest-tracker";
const CARDS = "#shop .card,#tut .card,#backpack>*,#collection-book>*,.qlog>*,#travel>*,.school-book>*";
const style = document.createElement("style");
style.textContent = `
:is(${CORNERS}){zoom:var(--ww-ui,1)}
:is(${WORDS}){zoom:calc(var(--ww-ui,1)*var(--ww-text,1))}
.ww-faded :is(${CORNERS},${WORDS}){filter:opacity(var(--ww-fade))}
.ww-no-keys #hud,.ww-no-map :is(#minimap,#compass),.ww-no-health #health-bar,.ww-no-fps #ww-fps,
.ww-no-prompts :is(#act-prompt,#craft-prompt,#nest-prompt,#hollow-prompt){display:none!important}
.ww-resized-text #cs-caption:not(.big){font-size:calc(21px*var(--ww-text))}
.ww-resized-text :is(${CARDS}){zoom:var(--ww-text);max-width:calc(94vw/var(--ww-text))!important;max-height:calc(90vh/var(--ww-text))!important;overflow:auto}
.ww-resized-text #ww-settings .panel{zoom:var(--ww-text)}
.ww-solid-text #cs-caption.show:not(.big){background:#17100a;padding:14px 20px;border-radius:12px}
.ww-solid-text :is(${WORDS}){background:#17100a!important;color:#fff6e0!important}
.ww-solid-text #hud{background:#17100a}
.ww-contrast :is(#hud,#lessons,#owl-prompt,#act-prompt,#craft-prompt,#nest-prompt,#hollow-prompt,#roads-bubble,#season-label,#mouse-look-btn,#sound-btn,#credits-btn,#help-btn){background:#000!important;color:#fff!important;border:2px solid #fff!important;text-shadow:none!important}
.ww-contrast #cs-caption{color:#fff}
.ww-contrast #ww-settings .panel,.ww-contrast #ww-settings .tabs{background:#000}
.ww-contrast #ww-settings :is(.panel,button,.stepper){border-color:#fff;color:#fff}
.ww-contrast #ww-settings small,.ww-contrast #ww-settings .hint{color:#fff}
.ww-contrast #ww-settings :is(.tabs button[aria-selected=true],.save){color:#000}
.ww-contrast #ww-settings .ask>div{background:#000;border-color:#fff}
.ww-still *,.ww-still *::before,.ww-still *::after{animation-duration:.001s!important;animation-iteration-count:1!important}
`;
document.head.appendChild(style);
