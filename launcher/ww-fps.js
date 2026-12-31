// WhiskerWood launcher: tiny FPS readout (current / average / 1% low), top-left.
(() => {
  const el = document.createElement('div');
  el.id = 'ww-fps';
  el.style.cssText = 'position:fixed;top:0;left:0;z-index:2147483647;pointer-events:none;' +
    'font:11px/1.2 Consolas,ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.45);' +
    'padding:1px 5px;border-radius:0 0 4px 0;white-space:pre;text-shadow:0 1px 1px #000';
  el.textContent = 'FPS --';
  const add = () => document.body ? document.body.appendChild(el) : setTimeout(add, 50);
  add();

  const WINDOW_MS = 30000;          // average and 1% low cover the last 30 seconds
  const frames = [];                // [time, frameMs]
  let last = 0, shown = 0;
  function tick(now) {
    if (last) {
      const dt = now - last;
      if (dt > 0 && dt < 1000) frames.push([now, dt]);   // skip pauses (tab hidden etc.)
    }
    last = now;
    while (frames.length && frames[0][0] < now - WINDOW_MS) frames.shift();
    if (now - shown > 500 && frames.length > 10) {
      shown = now;
      let sum = 0, recentSum = 0, recentN = 0;
      for (const [t, d] of frames) { sum += d; if (t > now - 1000) { recentSum += d; recentN++; } }
      const fps = recentN ? 1000 / (recentSum / recentN) : 0;
      const avg = 1000 / (sum / frames.length);
      const sorted = frames.map(f => f[1]).sort((a, b) => b - a);
      const n = Math.max(1, Math.floor(sorted.length / 100));
      let worst = 0; for (let i = 0; i < n; i++) worst += sorted[i];
      const low = 1000 / (worst / n);
      el.textContent = `FPS ${fps.toFixed(0)}  AVG ${avg.toFixed(0)}  1% ${low.toFixed(0)}`;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
