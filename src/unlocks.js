// ------------------------------------------------------------
//  🔒 UNLOCK LATER — things that are built but not in the game yet.
//  The list lives in src/unlocks.json and the designer switches each
//  one on from unlocks.html ("✨ Add it to the game!"). Saving that
//  file reloads the game with the change.
//
//    import { released } from "./unlocks.js";
//    if (!released("village")) return;
//
//  Dev: ?unlockall=1 shows everything (for testing).
// ------------------------------------------------------------
import DATA from "./unlocks.json";

const ALL = new URLSearchParams(location.search).has("unlockall");
const BY_ID = Object.fromEntries(DATA.items.map((it) => [it.id, it]));

/** Is this thing in the game yet? (ids that aren't on the list are always in) */
export function released(id) {
  if (ALL) return true;
  const it = BY_ID[id];
  return !it || !!it.released;
}
window.__wwUnlocks = { released, list: () => DATA.items.map((it) => `${it.released ? "✅" : "🔒"} ${it.id}`) }; // (tests)
