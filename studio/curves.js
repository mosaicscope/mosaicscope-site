/* Point curve for MosaicScope Studio: free points you can add, drag and remove, one curve for all colours and
   one each for red, green and blue. Curves are plain lists of [in, out] pairs from 0 to 1, so undo and saved
   projects keep them like any other setting. */
window.StudioCurves = (() => {
  'use strict';
  const CHANNELS = [['rgb', 'All', '#f2f2f2'], ['r', 'Red', '#ff6b6b'], ['g', 'Green', '#5fd38a'], ['b', 'Blue', '#6ea8ff']];
  const MOST = 16, GAP = 0.015;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const line = () => [[0, 0], [1, 1]];
  const fresh = () => ({ rgb: line(), r: line(), g: line(), b: line() });
  // Older projects kept eleven heights evenly spaced across the graph
  function ensure(g) {
    if (!g.curves) g.curves = fresh();
    if (g.curvePoints) {
      const old = g.curvePoints;
      if (old.some((v, i) => Math.abs(v - i / (old.length - 1)) > 0.001)) g.curves.rgb = old.map((v, i) => [i / (old.length - 1), v]);
      delete g.curvePoints;
    }
    return g.curves;
  }
  // A smooth cubic through the points that never swings past them (Fritsch and Carlson)
  function spline(p) {
    const n = p.length, d = [], m = new Array(n);
    for (let i = 0; i < n - 1; i++) d[i] = (p[i + 1][1] - p[i][1]) / Math.max(1e-6, p[i + 1][0] - p[i][0]);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (!d[i]) { m[i] = m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
      if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    return (x) => {
      if (x <= p[0][0]) return p[0][1];
      if (x >= p[n - 1][0]) return p[n - 1][1];
      let i = 0; while (x > p[i + 1][0]) i++;
      const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
      return clamp(p[i][1] * (2 * t3 - 3 * t2 + 1) + m[i] * h * (t3 - 2 * t2 + t) + p[i + 1][1] * (-2 * t3 + 3 * t2) + m[i + 1] * h * (t3 - t2));
    };
  }
  // One colour goes through its own curve first, then through the curve for all colours
  function table(curves, size) {
    const all = spline(curves.rgb), per = ['r', 'g', 'b'].map(k => spline(curves[k])), data = new Uint8Array(size * 4);
    for (let i = 0; i < size; i++) {
      const x = i / (size - 1);
      for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.round(all(per[c](x)) * 255);
      data[i * 4 + 3] = 255;
    }
    return data;
  }
  const SHAPES = {
    'Straight': [[0, 0], [1, 1]],
    'Gentle contrast': [[0, 0], [0.25, 0.21], [0.75, 0.79], [1, 1]],
    'Strong contrast': [[0, 0], [0.25, 0.14], [0.5, 0.5], [0.75, 0.86], [1, 1]],
    'Hard hit': [[0, 0], [0.18, 0.02], [0.35, 0.2], [0.65, 0.82], [0.82, 0.98], [1, 1]],
    'Matte fade': [[0, 0.11], [0.25, 0.25], [0.75, 0.76], [1, 0.94]],
    'Lift shadows': [[0, 0], [0.22, 0.33], [0.6, 0.66], [1, 1]],
    'Hold highlights': [[0, 0], [0.4, 0.4], [0.75, 0.68], [1, 0.9]],
    'Negative': [[0, 1], [1, 0]]
  };

  function editor(canvas, api) {
    const ctx = canvas.getContext('2d');
    let chan = 'rgb', at = -1, drag = null, queued = 0, hover = -1;
    const pts = () => api.curves()[chan];
    const bar = document.createElement('div'), tabs = document.createElement('div'), shapes = document.createElement('select'), out = document.createElement('span');
    bar.className = 'curve-bar'; tabs.className = 'curve-tabs'; tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Curve colour');
    shapes.className = 'field'; shapes.setAttribute('aria-label', 'Ready curve shapes');
    shapes.append(new Option('Shapes…', ''), ...Object.keys(SHAPES).map(n => new Option(n, n)));
    CHANNELS.forEach(([k, name, col]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'curve-tab'; b.textContent = name; b.style.setProperty('--c', col); b.dataset.chan = k;
      b.addEventListener('click', () => { chan = k; at = -1; draw(); });
      tabs.append(b);
    });
    out.className = 'curve-io'; out.setAttribute('role', 'status');
    bar.append(tabs, shapes);
    canvas.before(bar); canvas.after(out);
    shapes.addEventListener('change', () => { if (!SHAPES[shapes.value]) return; api.curves()[chan] = SHAPES[shapes.value].map(q => q.slice()); shapes.value = ''; at = -1; changed(); api.done(); });

    function fit() {
      const w = canvas.clientWidth || 256, k = Math.min(3, window.devicePixelRatio || 1), px = Math.round(w * k);
      if (canvas.width !== px) canvas.width = canvas.height = px;
      return px / w;
    }
    function draw() {
      const k = fit(), W = canvas.width / k;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, W, W);
      const X = (v) => 8 + v * (W - 16), Y = (v) => W - 8 - v * (W - 16);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.08)';
      for (let i = 0; i <= 4; i++) { const v = i / 4; ctx.beginPath(); ctx.moveTo(X(v), Y(0)); ctx.lineTo(X(v), Y(1)); ctx.moveTo(X(0), Y(v)); ctx.lineTo(X(1), Y(v)); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(1), Y(1)); ctx.stroke(); ctx.setLineDash([]);
      const path = (p, col, width) => {
        const f = spline(p);
        ctx.strokeStyle = col; ctx.lineWidth = width; ctx.beginPath();
        for (let i = 0; i <= W * 2; i++) { const x = i / (W * 2); ctx[i ? 'lineTo' : 'moveTo'](X(x), Y(f(x))); }
        ctx.stroke();
      };
      // Curves you have changed stay faintly in view while you work on another
      CHANNELS.forEach(([c, , col]) => { const p = api.curves()[c]; if (c !== chan && p.some(q => Math.abs(q[0] - q[1]) > 0.001)) { ctx.globalAlpha = 0.35; path(p, col, 1.2); ctx.globalAlpha = 1; } });
      const col = CHANNELS.find(c => c[0] === chan)[2];
      ctx.lineJoin = 'round';
      path(pts(), col, 2);
      pts().forEach(([x, y], i) => {
        ctx.beginPath(); ctx.arc(X(x), Y(y), i === at || i === hover ? 6.5 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = i === at ? col : '#15151a'; ctx.fill();
        ctx.lineWidth = 1.75; ctx.strokeStyle = col; ctx.stroke();
      });
      const p = pts()[at];
      out.textContent = p ? 'In ' + Math.round(p[0] * 255) + '  →  Out ' + Math.round(p[1] * 255) : 'Press to add a point';
      tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.chan === chan));
      canvas.setAttribute('aria-valuenow', p ? Math.round(p[1] * 100) : 0);
      canvas.setAttribute('aria-valuetext', p ? chan + ' point ' + (at + 1) + ' of ' + pts().length + ', in ' + Math.round(p[0] * 100) + ', out ' + Math.round(p[1] * 100) : 'No point picked');
    }
    // The graph redraws at once; the photo is redrawn at most once a frame, so dragging stays even
    function changed() {
      draw();
      if (!queued) queued = requestAnimationFrame(() => { queued = 0; api.change(); });
    }
    const where = (e) => { const r = canvas.getBoundingClientRect(), s = r.width - 16; return { x: (e.clientX - r.left - 8) / s, y: 1 - (e.clientY - r.top - 8) / s, s, r }; };
    const near = (q) => { let best = -1, d = 13 / q.s; pts().forEach(([x, y], i) => { const h = Math.hypot(x - q.x, y - q.y); if (h < d) { d = h; best = i; } }); return best; };
    function add(x, y) {
      const p = pts();
      if (p.length >= MOST) return -1;
      let i = p.findIndex(q => q[0] > x); if (i < 0) i = p.length;
      if (p[i - 1] && x - p[i - 1][0] < GAP) return i - 1;
      if (p[i] && p[i][0] - x < GAP) return i;
      p.splice(i, 0, [x, y]);
      return i;
    }
    function remove(i) { const p = pts(); if (p.length <= 2 || i < 0) return; p.splice(i, 1); at = -1; changed(); api.done(); }
    function move(i, x, y) {
      const p = pts(), lo = i ? p[i - 1][0] + GAP : 0, hi = i < p.length - 1 ? p[i + 1][0] - GAP : 1;
      p[i] = [clamp(x, lo, hi), clamp(y)];
    }
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      canvas.focus({ preventScroll: true });
      const q = where(e);
      let i = near(q);
      if (i < 0) i = add(clamp(q.x), clamp(q.y));
      if (i < 0) return;
      at = i;
      drag = { last: q, at: pts()[i].slice(), out: null };
      canvas.setPointerCapture(e.pointerId);
      changed();
    });
    canvas.addEventListener('pointermove', (e) => {
      const q = where(e);
      if (!drag) { const h = near(q); canvas.style.cursor = h < 0 ? 'crosshair' : 'grab'; if (h !== hover) { hover = h; draw(); } return; }
      canvas.style.cursor = 'grabbing';
      // Shift moves a quarter as far, for fine work
      const k = e.shiftKey ? 0.25 : 1;
      drag.at[0] += (q.x - drag.last.x) * k; drag.at[1] += (q.y - drag.last.y) * k; drag.last = q;
      const r = q.r, far = e.clientX < r.left - 34 || e.clientX > r.right + 34 || e.clientY < r.top - 34 || e.clientY > r.bottom + 34, p = pts();
      // Dragging a middle point well off the graph takes it away; coming back puts it where it was
      if (far && !drag.out && at > 0 && at < p.length - 1) { drag.out = at; p.splice(at, 1); at = -1; }
      else if (!far && drag.out !== null) { at = add(clamp(drag.at[0]), clamp(drag.at[1])); drag.out = null; }
      else if (at >= 0) move(at, drag.at[0], drag.at[1]);
      changed();
    });
    const up = () => { if (!drag) return; drag = null; draw(); api.done(); };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('pointerleave', () => { if (!drag && hover >= 0) { hover = -1; draw(); } });
    canvas.addEventListener('dblclick', (e) => remove(near(where(e))));
    canvas.addEventListener('keydown', (e) => {
      const p = pts(), step = e.shiftKey ? 0.05 : 1 / 255, side = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0, rise = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
      if (at < 0) at = 0;
      if (side && e.altKey) move(at, p[at][0] + side * step, p[at][1]);
      else if (side) at = clamp(at + side, 0, p.length - 1);
      else if (rise) move(at, p[at][0], p[at][1] + rise * step);
      else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); remove(at); return; }
      else if (e.key === 'Enter') { const a = p[at], b = p[at + 1] || p[at - 1], x = (a[0] + b[0]) / 2; at = add(x, spline(p)(x)); }
      else return;
      e.preventDefault(); e.stopPropagation();
      changed(); api.done();
    });
    new ResizeObserver(() => draw()).observe(canvas);
    return { draw, reset: () => { Object.assign(api.curves(), fresh()); at = -1; changed(); api.done(); } };
  }
  return { fresh, ensure, spline, table, editor, SHAPES };
})();
