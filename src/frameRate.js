// ============================================================
//  WhiskerWood — ⏱️ THE FRAME RATE LIMIT
//  The browser calls us once for every refresh of your screen. With a limit
//  on, we let some refreshes go by. This sits underneath EVERYTHING that asks
//  for a frame: the game, the mini-games, and the frame counter too (so the
//  number it shows is what the game really draws).
// ============================================================

import { frameCap } from "./settings.js";

const nextRefresh = window.requestAnimationFrame.bind(window);
let waiting = new Map(); // id → who wants the next frame
let lastId = 0;
let running = null; // (the ones being called right now)
let asked = false;
let due = 0; // when the next frame may be drawn

function onRefresh(now) {
  const cap = frameCap();
  if (cap && now < due - 1) return void nextRefresh(onRefresh); // (too soon: let this one go by)
  // (count on from when it SHOULD have come, so the average is right on any screen)
  due = cap ? Math.max(now, due + 1000 / cap) : 0;
  asked = false;
  const turn = (running = waiting);
  waiting = new Map();
  for (const [id, fn] of turn) {
    if (!turn.has(id)) continue; // (cancelled a moment ago)
    try {
      fn(now);
    } catch (e) {
      reportError(e); // (one going wrong must never stop the others)
    }
  }
}
window.requestAnimationFrame = (fn) => {
  waiting.set(++lastId, fn);
  if (!asked) {
    asked = true;
    nextRefresh(onRefresh);
  }
  return lastId;
};
window.cancelAnimationFrame = (id) => {
  waiting.delete(id);
  running?.delete(id);
};
