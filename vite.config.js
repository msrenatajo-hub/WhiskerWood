import { defineConfig } from "vite";
import fs from "fs";
import path from "path";

// Read the whole POST body into a Buffer.
function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
  });
}

// Small dev-server add-ons so our editors can save things into the project.
export default defineConfig({
  resolve: {dedupe: ["three"]},
  build: { rollupOptions: { input: ["index.html", "thistle.html", "stall.html", "shop.html", "everbough.html", "reedmere.html", "frostpine.html", "animals.html", "everbough-plan.html"] } },
  // 🌸 the Idea Book saves into catalog.html — don't reload the page when it does
  server: { watch: { ignored: ["**/catalog.html", "**/src/itemBook.json", "**/public/game-edits.json"] } }, // (saving notes/edits must not reload the game)
  plugins: [
    {
      name: "whiskerwood-save",
      // 🌸 when the Idea Book saves itself, don't reload the page out from under you
      handleHotUpdate({ file }) {
        if (file.endsWith("/catalog.html")) return [];
      },
      configureServer(server) {
        // The crafting cell editor saves here.
        server.middlewares.use("/api/save-cells", async (req, res, next) => {
          if (req.method !== "POST") return next();
          const body = (await readBody(req)).toString();
          try {
            JSON.parse(body);
            fs.writeFileSync(path.resolve("public/craft-cells.json"), body);
            res.statusCode = 200;
            res.end('{"ok":true}');
          } catch {
            res.statusCode = 400;
            res.end('{"ok":false}');
          }
        });

        // 🌸 The Enchanted Idea Book (catalog.html) saves its pages here: the
        // book's insides go back into the file, between its BOOK markers.
        server.middlewares.use("/api/save-catalog", async (req, res, next) => {
          if (req.method !== "POST") return next();
          try {
            const { book, base } = JSON.parse((await readBody(req)).toString());
            const file = path.resolve("catalog.html");
            const html = fs.readFileSync(file, "utf8");
            const a = html.indexOf("<!--BOOK-START-->");
            const b = html.indexOf("<!--BOOK-END-->");
            if (typeof book !== "string" || a < 0 || b < a) throw new Error("no book");
            // (an old tab must never save over a newer book — it reloads first)
            const now = html.slice(a + "<!--BOOK-START-->".length, b);
            const stamp = (t) => { let h = 0; for (const c of t.replace(/\s+/g, "")) h = (h * 31 + c.codePointAt(0)) | 0; return String(h); };
            if (base && stamp(now) !== base) {
              res.statusCode = 409;
              res.end('{"ok":false,"stale":true}');
              return;
            }
            fs.writeFileSync(file, html.slice(0, a + "<!--BOOK-START-->".length) + "\n" + book.trim() + "\n" + html.slice(b));
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, stamp: stamp("\n" + book.trim() + "\n") }));
          } catch {
            res.statusCode = 400;
            res.end('{"ok":false}');
          }
        });

        // 🔒 The Unlock Later list (unlocks.html): read it, and flip one thing on/off.
        // (src/unlocks.json is imported by the game, so saving it reloads the game.)
        server.middlewares.use("/api/unlocks", async (req, res, next) => {
          const file = path.resolve("src/unlocks.json");
          try {
            if (req.method === "GET") {
              res.setHeader("Content-Type", "application/json");
              res.end(fs.readFileSync(file, "utf8"));
              return;
            }
            if (req.method !== "POST") return next();
            const { id, released } = JSON.parse((await readBody(req)).toString());
            const data = JSON.parse(fs.readFileSync(file, "utf8"));
            const it = data.items.find((x) => x.id === id);
            if (!it) throw new Error("no such thing");
            it.released = !!released;
            if (released) it.releasedOn = new Date().toISOString().slice(0, 10);
            else delete it.releasedOn;
            fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, item: it }));
          } catch {
            res.statusCode = 400;
            res.end('{"ok":false}');
          }
        });

        // 📖 The Item Book (items-book.html): every special item the stalls
        // sell, read straight from the game's own files, plus what the
        // designer has written that each one DOES (saved in src/itemBook.json).
        server.middlewares.use("/api/itembook", async (req, res, next) => {
          const notesFile = path.resolve("src/itemBook.json");
          const readNotes = () => {
            try {
              return JSON.parse(fs.readFileSync(notesFile, "utf8"));
            } catch {
              return { notes: {} };
            }
          };
          try {
            if (req.method === "GET") {
              const items = [];
              const seen = new Set();
              const add = (it) => {
                if (seen.has(it.key)) return;
                seen.add(it.key);
                items.push(it);
              };
              // "{ key: "x", icon: "🪵", name: "…", price: 12, keep: true, desc: "…" }" under a vendor
              for (const [file, place] of [["src/cityLife.js", null], ["src/paradise.js", "Paradise"]]) {
                const src = fs.readFileSync(path.resolve(file), "utf8");
                const vendors = [...src.matchAll(/vendor: "([^"]+)"/g)].map((m) => ({ at: m.index, name: m[1] }));
                // (other groupings: the shopkeepers' secret back rooms, and Paradise's shops)
                const back = src.indexOf("const BACKROOM = {");
                if (back >= 0) vendors.push({ at: back, name: "🗝️ The Back Rooms (secret treasures)" });
                const PARADISE = { llama: "the Llama Trader", camel: "the Camel Trader", weather: "Weather in a Bottle", rocks: "Rocks & Fossils", sweets: "Strange Fruits & Sweets", under: "the Under-Market" };
                if (place) for (const m of src.matchAll(/^ {2}([a-z]+): \[/gm)) vendors.push({ at: m.index, name: PARADISE[m[1]] || m[1] });
                vendors.sort((a, b) => a.at - b.at);
                for (const m of src.matchAll(/\{ ?key: ?"([a-z0-9_]+)", ?icon: ?"([^"]+)", ?name: ?"([^"]+)", ?price: ?(\d+)([^{}]*)\}/g)) {
                  const v = vendors.filter((x) => x.at < m.index).pop();
                  const rest = m[5];
                  const desc = (rest.match(/desc: ?"([^"]*)"/) || [])[1] || "";
                  add({ key: m[1], icon: m[2], name: m[3], price: +m[4], vendor: place ? `${place} · ${v ? v.name : ""}` : v ? v.name : "a shop", food: !/keep: ?true|mount: ?true/.test(rest) && /heal|food/.test(rest), desc });
                }
              }
              // item('id','🌙','Crescent Charm',18,'desc'[,heal]) in the newer markets
              for (const [file, prefix] of [["src/silverMarket.js", "sv_"], ["src/rootMarket.js", "rh_"]]) {
                const src = fs.readFileSync(path.resolve(file), "utf8");
                const vendors = [...src.matchAll(/vendor:'([^']+)'/g)].map((m) => ({ at: m.index, name: m[1] }));
                for (const m of src.matchAll(/item\('([^']+)','([^']+)','([^']+)',(\d+),'([^']*)'(?:,(\d+))?\)/g)) {
                  const v = vendors.filter((x) => x.at < m.index).pop();
                  add({ key: prefix + m[1], icon: m[2], name: m[3], price: +m[4], vendor: v ? v.name : "a stall", food: !!m[6], desc: m[5] });
                }
              }
              // 🐾 the other shops: pets, pet clothes, furniture, houses
              {
                const pets = fs.readFileSync(path.resolve("src/pets.js"), "utf8");
                for (const m of pets.matchAll(/^ {2}([a-z]+): \{ icon: "([^"]+)", name: "([^"]+)", price: (\d+)(.*)$/gm)) {
                  const rest = m[5];
                  if (/found: true/.test(rest)) continue;
                  const colours = [...rest.matchAll(/\["([^"]+)", 0x/g)].map((x) => x[1]);
                  const isWear = /slot:/.test(rest);
                  add({ key: (isWear ? "petwear:" : "pet:") + m[1], icon: m[2], name: m[3], price: +m[4], vendor: isWear ? "🎀 The Lagoon Pet Boutique" : "🐾 Frostbrush's Pet Shop", food: false, desc: colours.length ? `comes in: ${colours.join(", ")}` : "" });
                }
                const ex = fs.readFileSync(path.resolve("src/extras.js"), "utf8");
                const furn = ex.slice(ex.indexOf("const FURNITURE = ["), ex.indexOf("];", ex.indexOf("const FURNITURE = [")));
                for (const m of furn.matchAll(/\{ key: "([a-z]+)", icon: "([^"]+)", name: "([^"]+)", price: (\d+) \}/g))
                  add({ key: "furn:" + m[1], icon: m[2], name: m[3], price: +m[4], vendor: "🛋️ Hearth & Home Furnishings", food: false, desc: "" });
                for (const [id, nm] of [["reedmere", "Reedmere"], ["golden", "Golden Hollow"], ["frostpine", "Frostpine"], ["everbough", "Everbough"], ["roothaven", "Roothaven"]])
                  add({ key: "house:" + id, icon: "🏡", name: `The House in ${nm}`, price: 100, vendor: "🏡 Houses for Sale", food: false, desc: "" });
              }
              // ✨ what an item already does when you use it from the backpack (items.js USES)
              const usesSrc = fs.readFileSync(path.resolve("src/items.js"), "utf8");
              const uses = {};
              for (const m of usesSrc.matchAll(/^ {4}([a-z_]+): \{ label: "([^"]+)"/gm)) uses[m[1]] = m[2];
              const book = readNotes();
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ items: items.map((it) => ({ ...it, was: (book.was || {})[it.key] || "", uses: uses[it.key] || "" })), notes: book.notes || {} }));
              return;
            }
            if (req.method !== "POST") return next();
            const { key, does } = JSON.parse((await readBody(req)).toString());
            if (!key || typeof does !== "string") throw new Error("bad");
            const data = readNotes();
            data.notes ||= {};
            if (does.trim()) data.notes[key] = does;
            else delete data.notes[key];
            fs.writeFileSync(notesFile, JSON.stringify(data, null, 2) + "\n");
            res.statusCode = 200;
            res.end('{"ok":true}');
          } catch {
            res.statusCode = 400;
            res.end('{"ok":false}');
          }
        });

        // 🛠️ The built-in game editor (F2 in the game) saves every edit here.
        server.middlewares.use("/api/game-edits", async (req, res, next) => {
          if (req.method !== "POST") return next();
          try {
            const data = JSON.parse((await readBody(req)).toString());
            if (!data || typeof data.places !== "object") throw new Error("bad");
            fs.writeFileSync(path.resolve("public/game-edits.json"), JSON.stringify(data, null, 1) + "\n");
            res.statusCode = 200;
            res.end('{"ok":true}');
          } catch {
            res.statusCode = 400;
            res.end('{"ok":false}');
          }
        });

        // The world editor saves the outdoor layout here.
        server.middlewares.use("/api/save-world", async (req, res, next) => {
          if (req.method !== "POST") return next();
          const body = (await readBody(req)).toString();
          try {
            JSON.parse(body);
            fs.writeFileSync(path.resolve("public/world-layout.json"), body);
            res.statusCode = 200;
            res.end('{"ok":true}');
          } catch {
            res.statusCode = 400;
            res.end('{"ok":false}');
          }
        });

        // 🤝 The Claude bridge: the world editor posts whatever you have
        // selected or pinned, so Claude can see what you're pointing at and
        // act on it (editor-state.json in the project root, git-ignored).
        server.middlewares.use("/api/editor-state", async (req, res, next) => {
          if (req.method !== "POST") return next();
          const body = (await readBody(req)).toString();
          try {
            JSON.parse(body);
            fs.writeFileSync(path.resolve("editor-state.json"), body);
            res.statusCode = 200;
            res.end('{"ok":true}');
          } catch {
            res.statusCode = 400;
            res.end('{"ok":false}');
          }
        });

        // The world editor uploads .glb models here -> public/models/<name>.
        server.middlewares.use("/api/upload-model", async (req, res, next) => {
          if (req.method !== "POST") return next();
          const url = new URL(req.url, "http://x");
          let name = url.searchParams.get("name") || "model.glb";
          name = name.replace(/[^A-Za-z0-9._-]/g, "_"); // keep it safe
          const dir = path.resolve("public/models");
          fs.mkdirSync(dir, { recursive: true });
          const body = await readBody(req);
          fs.writeFileSync(path.join(dir, name), body);
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ ok: true, url: "/models/" + name }));
        });
      },
    },
  ],
});
