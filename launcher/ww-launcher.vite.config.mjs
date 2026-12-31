// 🚀 Used by the WhiskerWood launcher (see launcher/README.md): the game's own
// Vite config, plus the FPS readout, plus "stop when the game window closes".
import base from "../vite.config.js";
import fs from "fs";

const fpsScript = fs.readFileSync(new URL("./ww-fps.js", import.meta.url), "utf8");
const cfg = typeof base === "function" ? await base({ command: "serve", mode: "development" }) : base;

// On a Mac, closing the window leaves the browser running, so the launcher can't
// watch for it to quit. Every open game page keeps a line open to this server
// though — when the last one hangs up, the game is closed.
const CLOSED_FOR = 15; // seconds (long enough to survive a page reload)
const NEVER_OPENED = 300; // seconds (the browser never came up at all)
function stopWhenClosed(server) {
  let opened = false, quiet = 0;
  setInterval(() => {
    if (server.ws.clients.size) {
      opened = true;
      quiet = 0;
    } else if (++quiet >= (opened ? CLOSED_FOR : NEVER_OPENED)) process.exit(0);
  }, 1000);
}

export default {
  ...cfg,
  plugins: [
    ...(cfg.plugins || []),
    {
      name: "whiskerwood-launcher",
      configureServer(server) {
        if (process.env.WHISKERWOOD_AUTOSTOP) stopWhenClosed(server);
      },
      transformIndexHtml(html, ctx) {
        if (!ctx || !ctx.path || !/^\/(index\.html)?$/.test(ctx.path)) return html;
        return { html, tags: [{ tag: "script", children: fpsScript, injectTo: "body" }] };
      },
    },
  ],
};
