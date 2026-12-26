const Graph = {
  span: 10, f: x => x * x,
  plot() {
    if (UI.run('gmsg', () => { Graph.f = Calc.compile($('fn').value); return ''; })) {
      Graph.draw(); Store.add('graph', ['fn'], `Graph: y = ${$('fn').value}`);
    }
  },
  zoom(factor) { Graph.span = Math.min(1000, Math.max(0.5, Graph.span * factor)); Graph.draw(); },
  draw() {
    const c = $('canvas'), w = c.clientWidth, h = c.clientHeight;
    if (!w) return;
    const ratio = window.devicePixelRatio || 1, g = c.getContext('2d');
    c.width = w * ratio; c.height = h * ratio; g.scale(ratio, ratio);
    const scale = w / (2 * Graph.span), px = x => w / 2 + x * scale, py = y => h / 2 - y * scale;
    const style = getComputedStyle(document.documentElement), color = n => style.getPropertyValue(n);
    const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const raw = Graph.span / 5, mag = 10 ** Math.floor(Math.log10(raw));
    const step = mag * [1, 2, 5, 10].find(m => m * mag >= raw);
    g.font = '12px system-ui'; g.fillStyle = color('--ink');
    const grid = (limit, vertical) => {
      for (let n = Math.ceil(-limit / step); n * step <= limit; n++) {
        const v = Number((n * step).toPrecision(6));
        g.strokeStyle = color(n ? '--line' : '--ink');
        if (vertical) { line(px(v), 0, px(v), h); g.fillText(v, px(v) + 2, h / 2 + 14); }
        else { line(0, py(v), w, py(v)); if (n) g.fillText(v, w / 2 + 4, py(v) - 3); }
      }
    };
    grid(Graph.span, true); grid(h / 2 / scale, false);
    g.fillText('x', w - 12, h / 2 - 6); g.fillText('y', w / 2 - 12, 12);
    g.strokeStyle = color('--accent'); g.lineWidth = 2.5; g.beginPath();
    let last = null;
    for (let i = 0; i <= w; i++) {
      const y = Graph.f((i - w / 2) / scale), sy = py(y);
      if (!Number.isFinite(y)) { last = null; continue; }
      if (last === null || Math.abs(sy - last) > h) g.moveTo(i, sy); else g.lineTo(i, sy);
      last = sy;
    }
    g.stroke();
  },
  init() {
    $('plot').onclick = Graph.plot;
    $('fn').onkeydown = ev => { if (ev.key === 'Enter') Graph.plot(); };
    $('zin').onclick = () => Graph.zoom(0.5);
    $('zout').onclick = () => Graph.zoom(2);
    $('greset').onclick = () => { Graph.span = 10; Graph.draw(); };
    $('canvas').onwheel = ev => { ev.preventDefault(); Graph.zoom(ev.deltaY > 0 ? 1.2 : 1 / 1.2); };
    window.addEventListener('resize', Graph.draw);
  }
};
