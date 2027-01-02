/* The collage maker: templates on the left, the collage in the middle, its settings on the right and your
   photos along the bottom. Drag a photo to move it inside its space, drop it on another to swap, scroll to zoom.
   Places are kept as fractions of the collage, so any shape and any export size comes out the same. */
window.StudioCollage = (function () {
  'use strict';

  /* ---------------------------------------------------------------- TEMPLATES */
  const R = (x, y, w, h, rot) => (rot ? { x, y, w, h, rot } : { x, y, w, h });
  const strip = (k, x, y, w, h, across) => Array.from({ length: k }, (_, i) => (across ? R(x + i * w / k, y, w / k, h) : R(x, y + i * h / k, w, h / k)));
  const cache = new Map();
  // Every arrangement for n photos: rows and columns, a lead picture with others round it, cut-up shapes and loose piles
  function templates(n) {
    if (cache.has(n)) return cache.get(n);
    const list = [], seen = new Set();
    const add = (group, cells) => {
      if (cells.length !== n) return;
      const key = cells.map(c => [c.x, c.y, c.w, c.h, c.rot || 0].map(v => Math.round(v * 25)).join(',')).sort().join(';');
      if (!seen.has(key)) { seen.add(key); list.push({ group, cells }); }
    };
    // Rows, each holding some of the photos, and the same turned on its side
    const splits = (left, most) => (!left ? [[]] : Array.from({ length: Math.min(left, most) }, (_, i) => i + 1).flatMap(k => splits(left - k, most).map(r => [k, ...r])));
    splits(n, 5).filter(s => s.length <= 5 && Math.max(...s) - Math.min(...s) <= 2).slice(0, 40).forEach(s => {
      add('Rows', s.flatMap((k, r) => strip(k, 0, r / s.length, 1, 1 / s.length, true)));
      add('Columns', s.flatMap((k, c) => strip(k, c / s.length, 0, 1 / s.length, 1, false)));
    });
    // One picture leads
    if (n > 1) [0.66, 0.5, 0.76].forEach(b => {
      const r = n - 1, s = 1 - b;
      add('Lead', [R(0, 0, b, 1), ...strip(r, b, 0, s, 1, false)]);
      add('Lead', [...strip(r, 0, 0, s, 1, false), R(s, 0, b, 1)]);
      add('Lead', [R(0, 0, 1, b), ...strip(r, 0, b, 1, s, true)]);
      add('Lead', [...strip(r, 0, 0, 1, s, true), R(0, s, 1, b)]);
      if (r > 1) {
        const a = Math.ceil(r / 2);
        add('Lead', [...strip(a, 0, 0, s / 2, 1, false), R(s / 2, 0, b, 1), ...strip(r - a, b + s / 2, 0, s / 2, 1, false)]);
        add('Lead', [...strip(a, 0, 0, 1, s / 2, true), R(0, s / 2, 1, b), ...strip(r - a, 0, b + s / 2, 1, s / 2, true)]);
        add('Lead', [R(0, 0, b, b), ...strip(a, b, 0, s, b, false), ...strip(r - a, 0, b, 1, s, true)]);
        add('Lead', [R(s, s, b, b), ...strip(a, 0, 0, s, 1, false), ...strip(r - a, s, 0, b, s, true)]);
      }
    });
    // Cut-up shapes: split the largest piece again and again
    let seed = 7 + n * 131;
    const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let t = 0; t < 400 && list.filter(l => l.group === 'Mosaic').length < 16 && n > 2; t++) {
      const cells = [R(0, 0, 1, 1)];
      while (cells.length < n) {
        cells.sort((a, b) => b.w * b.h - a.w * a.h);
        const c = cells.splice(rnd() < 0.8 ? 0 : 1 % cells.length, 1)[0], f = [0.5, 0.38, 0.62, 0.333, 0.667][Math.floor(rnd() * 5)];
        if (c.w > c.h * (0.6 + rnd() * 0.8)) cells.push(R(c.x, c.y, c.w * f, c.h), R(c.x + c.w * f, c.y, c.w * (1 - f), c.h));
        else cells.push(R(c.x, c.y, c.w, c.h * f), R(c.x, c.y + c.h * f, c.w, c.h * (1 - f)));
      }
      if (cells.every(c => c.w > 0.14 && c.h > 0.14 || n > 9 && c.w > 0.09 && c.h > 0.09)) add('Mosaic', cells);
    }
    // Loose layouts, with pictures turned like prints on a table
    const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), spot = (i) => { const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols; return [(i % cols + (cols - inRow) / 2) / cols, r / rows]; };
    for (let v = 0; v < 4; v++) add('Loose', Array.from({ length: n }, (_, i) => { const [x, y] = spot(i), w = 1 / cols * (v < 2 ? 1.08 : 0.9), h = 1 / rows * (v < 2 ? 1.08 : 0.9); return R(x + (rnd() - 0.5) * 0.06 + (1 / cols - w) / 2, y + (rnd() - 0.5) * 0.06 + (1 / rows - h) / 2, w, h, Math.round((rnd() - 0.5) * (v % 2 ? 26 : 12)) || 3); }));
    if (n > 1 && n < 9) {
      add('Loose', Array.from({ length: n }, (_, i) => R(0.04 + i * 0.92 / n * 0.9, 0.06 + i * 0.88 / n * 0.9, 0.92 / n * 1.6, 0.88 / n * 1.6)));
      add('Loose', Array.from({ length: n }, (_, i) => R(i / n, i % 2 ? 0.16 : 0.02, 1 / n, 0.82)));
      add('Loose', Array.from({ length: n }, (_, i) => R(0.5 - 0.22 + (i - (n - 1) / 2) * 0.5 / n * 1.2, 0.18 + Math.abs(i - (n - 1) / 2) * 0.04, 0.44, 0.62, Math.round((i - (n - 1) / 2) * 11) || 2)));
    }
    cache.set(n, list);
    return list;
  }

  const ASPECTS = [['1:1 square', 1], ['4:5 Instagram', 1.25], ['9:16 story', 1.7778], ['2:3 tall', 1.5], ['3:4 tall', 1.3333], ['3:2 photo', 0.6667], ['4:3', 0.75], ['16:9 wide', 0.5625], ['3:1 header', 0.3333], ['A4 page', 1.4142]];
  const LOOKS = [['', 'As shot', 'none'], ['mono', 'Black and white', 'grayscale(1) contrast(1.08)'], ['warm', 'Warm', 'sepia(.28) saturate(1.15)'], ['cool', 'Cool', 'saturate(.9) hue-rotate(-8deg) brightness(1.03)'], ['fade', 'Faded film', 'contrast(.86) brightness(1.08) saturate(.8)'], ['punch', 'Punchy', 'contrast(1.18) saturate(1.25)']];

  function maker(api) {
    const { el, btn, ART } = api, dialog = window.StudioPresets.dialog;
    const D = dialog('collageDialog', 'Collage maker');
    D.d.dataset.keep = '';
    D.d.classList.add('col');

    /* ------------------------------------------------------------ STATE */
    const pics = new Map();     // id -> canvas
    let tray = [], n = 4, sel = -1, drag = null, past = [], future = [], filling = 0;
    const s = { aspect: 1.25, tpl: 0, gap: 1.5, edge: 2.5, round: 0, shape: 'rect', bg: '#f4f1ea', line: 0, lineColor: '#ffffff', shadow: 0, look: '', text: '', textAt: 'bottom', textColor: '#16140f', font: 'Playfair Display', over: '', overColor: '#ffffff', overMix: '', overAlpha: 100 };
    let cells = [];
    const blank = () => ({ pic: '', zoom: 1, px: 0, py: 0, flip: false, turn: 0 });
    const snapshot = () => JSON.stringify({ s, n, cells });
    let last = '';
    const record = () => { const now = snapshot(); if (now === last) return; if (last) past.push(last); if (past.length > 60) past.shift(); future = []; last = now; history(); };
    const restore = (state) => { const o = JSON.parse(state); Object.assign(s, o.s); n = o.n; cells = o.cells; last = state; sel = Math.min(sel, n - 1); controls(); shelf(); paint(); history(); };
    const undo = () => { if (!past.length) return; future.push(last); restore(past.pop()); };
    const redo = () => { if (!future.length) return; past.push(last); restore(future.pop()); };

    /* ------------------------------------------------------------ DRAWING */
    const template = () => { const l = templates(n); return l[Math.min(s.tpl, l.length - 1)]; };
    // Where each space falls in pixels, with the margin and the gaps taken off
    function boxes(W, H, t = template(), gap = s.gap, edge = s.edge, foot = s.text.trim() && s.textAt !== 'over') {
      const m = edge / 100 * W, g = gap / 100 * W, band = foot ? Math.min(H * 0.14, W * 0.16) : 0;
      const x0 = m, y0 = m + (s.textAt === 'top' ? band : 0), w = W - 2 * m, h = H - 2 * m - band;
      return t.cells.map(c => {
        const L = c.x < 0.001 ? 0 : g / 2, T = c.y < 0.001 ? 0 : g / 2, Rr = c.x + c.w > 0.999 ? 0 : g / 2, B = c.y + c.h > 0.999 ? 0 : g / 2;
        return { x: x0 + c.x * w + L, y: y0 + c.y * h + T, w: Math.max(2, c.w * w - L - Rr), h: Math.max(2, c.h * h - T - B), rot: c.rot || 0 };
      });
    }
    function outline(x, b, W) {
      const r = s.round / 100 * Math.min(b.w, b.h);
      x.beginPath();
      if (s.shape === 'circle') x.ellipse(b.x + b.w / 2, b.y + b.h / 2, Math.min(b.w, b.h) / 2, Math.min(b.w, b.h) / 2, 0, 0, Math.PI * 2);
      else if (s.shape === 'oval') x.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, Math.PI * 2);
      else if (s.shape === 'arch') { const a = Math.min(b.w / 2, b.h / 2); x.moveTo(b.x, b.y + b.h); x.lineTo(b.x, b.y + a); x.ellipse(b.x + b.w / 2, b.y + a, b.w / 2, a, 0, Math.PI, 0); x.lineTo(b.x + b.w, b.y + b.h); x.closePath(); }
      else if (s.shape === 'hex') { const p = [[0.25, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0.25, 1], [0, 0.5]]; p.forEach(([u, v], i) => x[i ? 'lineTo' : 'moveTo'](b.x + u * b.w, b.y + v * b.h)); x.closePath(); }
      else x.roundRect(b.x, b.y, b.w, b.h, r);
    }
    // How far a photo can be slid inside its space before an edge shows
    function cover(img, b, c) {
      const turned = c.turn % 180 !== 0, iw = turned ? img.height : img.width, ih = turned ? img.width : img.height;
      const k = Math.max(b.w / iw, b.h / ih) * c.zoom;
      return { k, slackX: Math.max(0, iw * k - b.w) / 2, slackY: Math.max(0, ih * k - b.h) / 2 };
    }
    function render(canvas, opts = {}) {
      const W = canvas.width, H = canvas.height, x = canvas.getContext('2d'), list = boxes(W, H);
      x.clearRect(0, 0, W, H);
      x.fillStyle = s.bg; x.fillRect(0, 0, W, H);
      const filter = (LOOKS.find(l => l[0] === s.look) || LOOKS[0])[2];
      list.forEach((b, i) => {
        const c = cells[i] || blank(), img = pics.get(c.pic);
        x.save();
        if (b.rot) { x.translate(b.x + b.w / 2, b.y + b.h / 2); x.rotate(b.rot * Math.PI / 180); x.translate(-b.x - b.w / 2, -b.y - b.h / 2); }
        if (s.shadow || b.rot) { x.save(); x.shadowColor = `rgba(0,0,0,${b.rot ? Math.max(0.3, s.shadow / 100) : s.shadow / 100})`; x.shadowBlur = W * 0.022; x.shadowOffsetY = W * 0.007; outline(x, b, W); x.fillStyle = img ? '#fff' : '#c9c5bc'; x.fill(); x.restore(); }
        x.save();
        outline(x, b, W); x.clip();
        if (img) {
          const f = cover(img, b, c);
          x.filter = filter;
          x.translate(b.x + b.w / 2 + c.px * f.slackX, b.y + b.h / 2 + c.py * f.slackY);
          if (c.flip) x.scale(-1, 1);
          x.rotate(c.turn * Math.PI / 180);
          x.drawImage(img, -img.width * f.k / 2, -img.height * f.k / 2, img.width * f.k, img.height * f.k);
        } else {
          x.fillStyle = '#c9c5bc'; x.fillRect(b.x, b.y, b.w, b.h);
          if (opts.guides) { x.fillStyle = '#55524b'; x.font = `500 ${Math.max(11, Math.min(b.w, b.h) * 0.1)}px Inter, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Drop a photo', b.x + b.w / 2, b.y + b.h / 2); }
        }
        x.restore();
        // Prints on a table keep a white border even when no line is asked for
        const line = s.line || (b.rot ? 0.9 : 0);
        if (line) { outline(x, b, W); x.lineWidth = line / 100 * W; x.strokeStyle = s.lineColor; x.stroke(); }
        if (opts.guides && (i === sel || i === opts.drop)) { outline(x, b, W); x.lineWidth = Math.max(2, W * 0.006); x.strokeStyle = '#111'; x.stroke(); x.lineWidth = Math.max(1, W * 0.003); x.strokeStyle = '#fff'; x.stroke(); }
        x.restore();
      });
      if (s.over && ART.CLIP[s.over]) {
        x.save(); x.globalAlpha = s.overAlpha / 100; if (s.overMix) x.globalCompositeOperation = s.overMix;
        ART.drawClip(x, s.over, 0, 0, W, H, s.overColor);
        x.restore();
      }
      const words = s.text.trim();
      if (words) {
        const band = Math.min(H * 0.14, W * 0.16), y = s.textAt === 'top' ? s.edge / 100 * W + band / 2 : s.textAt === 'bottom' ? H - s.edge / 100 * W - band / 2 : H / 2;
        let size = band * 0.52;
        const set = () => { x.font = `600 ${size}px "${s.font}", Georgia, serif`; };
        set();
        const wide = x.measureText(words).width;
        if (wide > W * 0.9) { size *= W * 0.9 / wide; set(); }
        x.textAlign = 'center'; x.textBaseline = 'middle';
        if (s.textAt === 'over') { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = size * 0.4; }
        x.fillStyle = s.textColor; x.fillText(words, W / 2, y);
        x.shadowBlur = 0; x.shadowColor = 'transparent';
      }
    }

    /* ------------------------------------------------------------ THE SCREEN */
    const layout = el('div', 'col-layout'), left = el('div', 'col-left'), mid = el('div', 'col-mid'), right = el('div', 'col-right'), foot = el('div', 'col-tray'), stage = el('canvas', 'col-stage'), status = el('p', 'hint col-status');
    status.setAttribute('role', 'status');
    stage.tabIndex = 0;
    stage.setAttribute('aria-label', 'Your collage. Tab to it, then use [ and ] to choose a space, arrow keys to slide the photo, plus and minus to zoom, Delete to empty it.');
    const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.multiple = true; file.className = 'hidden'; file.setAttribute('aria-label', 'Photos for the collage');
    let fileInto = -1;
    mid.append(stage, status);
    layout.append(left, mid, right);
    D.body.append(layout, foot, file);

    let queued = 0;
    function size() {
      const box = mid.getBoundingClientRect(), maxW = Math.max(200, box.width - 16), maxH = Math.max(240, box.height - 40), w = Math.min(maxW, maxH / s.aspect), dpr = Math.min(2, devicePixelRatio || 1);
      stage.style.width = w + 'px'; stage.style.height = w * s.aspect + 'px';
      stage.width = Math.round(w * dpr); stage.height = Math.round(w * s.aspect * dpr);
    }
    const paint = (opts) => { cancelAnimationFrame(queued); queued = requestAnimationFrame(() => { size(); render(stage, { guides: true, ...opts }); }); };

    // Templates as small drawings
    const nSel = el('select', 'field'), tplGrid = el('div', 'col-tpls');
    for (let i = 1; i <= 20; i++) { const o = el('option', '', i === 1 ? '1 photo' : i + ' photos'); o.value = i; nSel.append(o); }
    nSel.setAttribute('aria-label', 'How many photos');
    left.append(el('h4', 'col-head', 'Templates'), nSel, tplGrid);
    function shelf() {
      const list = templates(n);
      nSel.value = n;
      tplGrid.textContent = '';
      let group = '';
      list.forEach((t, i) => {
        if (t.group !== group) { group = t.group; tplGrid.append(el('h5', 'col-group', group)); }
        const b = btn('', () => { s.tpl = i; record(); shelf(); paint(); }, 'col-tpl'), c = el('canvas');
        c.width = 72; c.height = Math.round(Math.min(2, Math.max(0.5, s.aspect)) * 72);
        const x = c.getContext('2d');
        boxes(c.width, c.height, t, 4, 4, false).forEach((q, j) => { x.save(); if (q.rot) { x.translate(q.x + q.w / 2, q.y + q.h / 2); x.rotate(q.rot * Math.PI / 180); x.translate(-q.x - q.w / 2, -q.y - q.h / 2); } x.fillStyle = ['#d8d5ce', '#a9a69f', '#c2bfb8'][j % 3]; x.fillRect(q.x, q.y, q.w, q.h); if (q.rot) { x.strokeStyle = '#17181c'; x.strokeRect(q.x, q.y, q.w, q.h); } x.restore(); });
        b.append(c);
        b.setAttribute('aria-label', group + ' template ' + (i + 1) + ' of ' + list.length);
        b.setAttribute('aria-pressed', i === s.tpl);
        tplGrid.append(b);
      });
    }
    function setCount(k) {
      n = Math.max(1, Math.min(20, k));
      while (cells.length < n) cells.push(blank());
      cells.length = n;
      s.tpl = 0; sel = -1; fill();
    }
    // Put photos not yet used into empty spaces
    function fill() {
      const taken = new Set(cells.map(c => c.pic));
      const spare = tray.filter(id => !taken.has(id));
      cells.forEach(c => { if (!c.pic && spare.length) c.pic = spare.shift(); });
    }
    nSel.addEventListener('change', () => { setCount(+nSel.value); record(); shelf(); controls(); paint(); });

    /* ------------------------------------------------------------ CONTROLS */
    const sync = [];
    const section = (title, open) => { const d = el('details', 'sec'), h = el('summary'); h.append(el('h3', '', title)); const body = el('div', 'sec-body stack'); d.append(h, body); d.open = open; right.append(d); return body; };
    const slider = (into, label, key, min, max, step, get, set) => {
      const id = 'col-' + key, d = el('div', 'ctl'), t = el('div', 'ctl-top'), l = el('label', '', label), v = el('span', 'val'), i = el('input', 'slider');
      l.htmlFor = i.id = id; i.type = 'range'; i.min = min; i.max = max; i.step = step;
      get = get || (() => s[key]); set = set || ((val) => { s[key] = val; });
      const show = () => { i.value = get(); v.textContent = String(+(+get()).toFixed(2)); };
      i.addEventListener('input', () => { set(+i.value); v.textContent = String(+(+i.value).toFixed(2)); paint(); });
      i.addEventListener('change', record);
      t.append(l, v); d.append(t, i); into.append(d); sync.push(show);
    };
    const select = (into, label, opts, get, set) => {
      const l = el('label', 'fld', label), q = el('select', 'field');
      opts.forEach(([v, name]) => { const o = el('option', '', name); o.value = v; q.append(o); });
      l.append(q); into.append(l);
      q.addEventListener('change', () => { set(q.value); record(); controls(); paint(); });
      sync.push(() => { q.value = get(); });
      return q;
    };
    const colour = (into, label, key) => { const l = el('label', 'fld inline'), i = el('input'); i.type = 'color'; l.append(i, document.createTextNode(' ' + label)); into.append(l); i.addEventListener('input', () => { s[key] = i.value; paint(); }); i.addEventListener('change', record); sync.push(() => { i.value = s[key]; }); };

    const shapeBox = section('Shape and spacing', true);
    select(shapeBox, 'Collage shape', ASPECTS.map(([name, v]) => [v, name]), () => s.aspect, (v) => { s.aspect = +v; shelf(); });
    slider(shapeBox, 'Space between', 'gap', 0, 8, 0.1);
    slider(shapeBox, 'Outer margin', 'edge', 0, 12, 0.1);
    slider(shapeBox, 'Rounded corners', 'round', 0, 50, 1);
    select(shapeBox, 'Photo shape', [['rect', 'Rectangle'], ['circle', 'Circle'], ['oval', 'Oval'], ['arch', 'Arch'], ['hex', 'Hexagon']], () => s.shape, (v) => { s.shape = v; });

    const oneBox = section('The chosen photo', true), oneHint = el('p', 'hint', 'Tap a photo in the collage to zoom, turn or mirror it.'), oneTools = el('div', 'stack');
    oneBox.append(oneHint, oneTools);
    slider(oneTools, 'Zoom', 'zoom', 1, 4, 0.01, () => (cells[sel] || blank()).zoom, (v) => { if (cells[sel]) cells[sel].zoom = v; });
    const act = (fn) => () => { if (!cells[sel]) return; fn(cells[sel]); record(); controls(); paint(); };
    const oneRow = el('div', 'row');
    oneRow.append(btn('Turn', act(c => { c.turn = (c.turn + 90) % 360; c.px = c.py = 0; }), 'btn small'), btn('Mirror', act(c => { c.flip = !c.flip; }), 'btn small'), btn('Centre', act(c => { c.zoom = 1; c.px = c.py = 0; }), 'btn small'), btn('Replace', () => { if (sel < 0) return; fileInto = sel; file.click(); }, 'btn small'), btn('Empty', act(c => Object.assign(c, blank())), 'btn small'));
    oneTools.append(oneRow);

    const styleBox = section('Background, borders and look', false);
    colour(styleBox, 'Background', 'bg');
    slider(styleBox, 'Photo border', 'line', 0, 4, 0.1);
    colour(styleBox, 'Border colour', 'lineColor');
    slider(styleBox, 'Shadow', 'shadow', 0, 70, 1);
    select(styleBox, 'Look for every photo', LOOKS.map(l => [l[0], l[1]]), () => s.look, (v) => { s.look = v; });

    const overBox = section('Overlay', false);
    const groups = [...new Set(Object.values(ART.CLIP).map(c => c.group))];
    let overGroup = groups[0];
    const groupSel = select(overBox, 'Kind of overlay', [['', 'None'], ...groups.map(g => [g, g])], () => (s.over ? ART.CLIP[s.over].group : ''), (v) => { s.over = v ? Object.keys(ART.CLIP).find(k => ART.CLIP[k].group === v) : ''; overGroup = v; });
    const itemSel = select(overBox, 'Which one', [], () => s.over, (v) => { s.over = v; });
    sync.push(() => {
      const g = s.over ? ART.CLIP[s.over].group : '';
      if (itemSel.dataset.group !== g) { itemSel.dataset.group = g; itemSel.textContent = ''; Object.keys(ART.CLIP).filter(k => ART.CLIP[k].group === g).forEach(k => { const o = el('option', '', k); o.value = k; itemSel.append(o); }); }
      itemSel.value = s.over; itemSel.disabled = !s.over; groupSel.value = g;
    });
    colour(overBox, 'Overlay colour', 'overColor');
    select(overBox, 'Mix', [['', 'Cover'], ['multiply', 'Multiply'], ['screen', 'Screen'], ['overlay', 'Overlay'], ['soft-light', 'Soft light'], ['difference', 'Difference']], () => s.overMix, (v) => { s.overMix = v; });
    slider(overBox, 'Overlay strength', 'overAlpha', 0, 100, 1);

    const textBox = section('Title', false);
    const words = el('input', 'field'); words.placeholder = 'Add a title (optional)'; words.setAttribute('aria-label', 'Title'); words.maxLength = 80;
    words.addEventListener('input', () => { s.text = words.value; paint(); }); words.addEventListener('change', record); sync.push(() => { words.value = s.text; });
    textBox.append(words);
    select(textBox, 'Where', [['bottom', 'Under the photos'], ['top', 'Above the photos'], ['over', 'Across the middle']], () => s.textAt, (v) => { s.textAt = v; });
    select(textBox, 'Type', ['Playfair Display', 'Anton', 'Bebas Neue', 'Inter', 'Caveat', 'Pacifico', 'Cormorant Garamond', 'Special Elite'].map(f => [f, f]), () => s.font, (v) => { s.font = v; api.loadFonts([v]).then(() => paint()); });
    colour(textBox, 'Title colour', 'textColor');

    const saveBox = section('Save', true), sizeSel = el('select', 'field'), typeSel = el('select', 'field');
    [[2048, 'Screen: 2048 pixels'], [3000, 'Large: 3000 pixels'], [4096, 'Print: 4096 pixels']].forEach(([v, name]) => { const o = el('option', '', name); o.value = v; sizeSel.append(o); });
    [['jpeg', 'JPG'], ['png', 'PNG']].forEach(([v, name]) => { const o = el('option', '', name); o.value = v; typeSel.append(o); });
    sizeSel.setAttribute('aria-label', 'Picture size'); typeSel.setAttribute('aria-label', 'File type');
    async function finished(long) {
      await api.loadFonts([s.font]);
      const c = el('canvas'), W = Math.round(s.aspect > 1 ? long / s.aspect : long);
      c.width = W; c.height = Math.round(W * s.aspect);
      render(c);
      return c;
    }
    const saveBtn = btn('Save collage', async () => {
      saveBtn.disabled = true; status.textContent = 'Saving…';
      try {
        const c = await finished(+sizeSel.value), type = typeSel.value;
        api.downloadBlob(new Blob([await api.bytes(c, 'image/' + type, 0.93)], { type: 'image/' + type }), `collage-${c.width}x${c.height}.${type === 'png' ? 'png' : 'jpg'}`);
        status.textContent = 'Saved ' + c.width + ' × ' + c.height + '.';
      } catch (err) { status.textContent = 'Could not save: ' + ((err && err.message) || err); }
      saveBtn.disabled = false;
    }, 'btn primary block');
    const toPage = btn('Put it on my magazine page', async () => { const c = await finished(2600); D.d.close(); api.addToPage(c, s.aspect); }, 'btn small block');
    saveBox.append(sizeSel, typeSel, saveBtn, toPage);

    function controls() {
      sync.forEach(fn => fn());
      oneTools.classList.toggle('hidden', sel < 0);
      oneHint.classList.toggle('hidden', sel >= 0);
    }

    /* ------------------------------------------------------------ THE BOTTOM STRIP */
    const strip_ = el('div', 'col-pics'), histRow = el('div', 'row col-hist');
    const undoBtn = btn('Undo', undo, 'btn small'), redoBtn = btn('Redo', redo, 'btn small');
    const history = () => { undoBtn.disabled = !past.length; redoBtn.disabled = !future.length; };
    // Gives each photo the space whose shape is closest to its own
    function match() {
      const list = boxes(1000, 1000 * s.aspect), ids = cells.map(c => c.pic).filter(Boolean), out = cells.map(blank);
      const order = list.map((b, i) => i).sort((a, b) => list[b].w * list[b].h - list[a].w * list[a].h);
      order.forEach(i => {
        if (!ids.length) return;
        const r = list[i].w / list[i].h;
        let best = 0;
        ids.forEach((id, k) => { const p = pics.get(id), q = pics.get(ids[best]); if (Math.abs(Math.log(p.width / p.height / r)) < Math.abs(Math.log(q.width / q.height / r))) best = k; });
        out[i].pic = ids.splice(best, 1)[0];
      });
      cells = out;
    }
    histRow.append(
      btn('Add photos', () => { fileInto = -1; file.click(); }, 'btn small'),
      btn('Best fit', () => { match(); record(); paint(); }, 'btn small', 'Give each photo the space that suits its shape'),
      btn('Shuffle', () => { const l = templates(n); s.tpl = Math.floor(Math.random() * l.length); const p = cells.map(c => c.pic).sort(() => Math.random() - 0.5); cells.forEach((c, i) => Object.assign(c, blank(), { pic: p[i] })); record(); shelf(); controls(); paint(); }, 'btn small', 'Another template and order'),
      undoBtn, redoBtn);
    foot.append(histRow, strip_);
    function trayShow() {
      strip_.textContent = '';
      tray.forEach((id, k) => {
        const img = pics.get(id), c = el('canvas'), b = btn('', () => { const at = sel >= 0 ? sel : cells.findIndex(q => !q.pic); if (at < 0) { status.textContent = 'Tap a space first, then the photo to put in it.'; return; } Object.assign(cells[at], blank(), { pic: id }); record(); controls(); paint(); }, 'col-pic');
        c.height = 64; c.width = Math.max(24, Math.min(128, Math.round(64 * img.width / img.height)));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        b.append(c); b.draggable = true; b.setAttribute('aria-label', 'Use photo ' + (k + 1));
        b.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/collage', id));
        strip_.append(b);
      });
      if (!tray.length) strip_.append(el('p', 'hint', 'No photos yet. Add some, or drop them onto the collage.'));
    }
    const keepImage = (source, id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)) => {
      const k = Math.min(1, 2600 / Math.max(source.width, source.height)), c = el('canvas');
      c.width = Math.max(1, Math.round(source.width * k)); c.height = Math.max(1, Math.round(source.height * k));
      c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
      pics.set(id, c);
      if (!tray.includes(id)) tray.push(id);
      return id;
    };
    async function take(files, into = -1) {
      const got = [];
      for (const f of files) {
        if (!f.type.startsWith('image/')) continue;
        try { got.push(keepImage(await createImageBitmap(f))); } catch (e) { status.textContent = f.name + ' could not be opened.'; }
      }
      if (!got.length) return;
      if (into >= 0 && cells[into]) Object.assign(cells[into], blank(), { pic: got.shift() });
      fill();
      // More new photos than spaces: make room for them all
      if (into < 0 && got.some(id => !cells.some(c => c.pic === id)) && n < 20) { setCount(Math.min(20, tray.length)); }
      trayShow(); record(); shelf(); controls(); paint();
    }
    file.addEventListener('change', () => { take([...file.files], fileInto); file.value = ''; });

    /* ------------------------------------------------------------ HANDS ON */
    const at = (e) => { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) * stage.width / r.width, y: (e.clientY - r.top) * stage.height / r.height }; };
    function hit(p) {
      const list = boxes(stage.width, stage.height);
      for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i], a = -b.rot * Math.PI / 180, dx = p.x - b.x - b.w / 2, dy = p.y - b.y - b.h / 2, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
        if (Math.abs(u) <= b.w / 2 && Math.abs(v) <= b.h / 2) return i;
      }
      return -1;
    }
    const clamp = (v) => Math.max(-1, Math.min(1, v));
    // Slides the photo by a distance on screen, whatever way its space is turned
    function slide(i, dx, dy, from) {
      const b = boxes(stage.width, stage.height)[i], c = cells[i], img = pics.get(c.pic);
      if (!img) return;
      const a = -b.rot * Math.PI / 180, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a), f = cover(img, b, c);
      c.px = f.slackX ? clamp(from.px + u / f.slackX) : 0; c.py = f.slackY ? clamp(from.py + v / f.slackY) : 0;
    }
    stage.addEventListener('pointerdown', (e) => {
      const p = at(e), i = hit(p);
      sel = i; controls(); paint();
      if (i < 0) return;
      stage.setPointerCapture(e.pointerId);
      drag = { i, p, from: { px: cells[i].px, py: cells[i].py }, over: i };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const p = at(e), over = hit(p);
      drag.over = over;
      if (over === drag.i || over < 0) { slide(drag.i, p.x - drag.p.x, p.y - drag.p.y, drag.from); status.textContent = ''; }
      else { Object.assign(cells[drag.i], drag.from); status.textContent = 'Let go to swap these two.'; }
      paint({ drop: over === drag.i ? undefined : over });
    });
    const drop = () => {
      if (!drag) return;
      if (drag.over >= 0 && drag.over !== drag.i) { [cells[drag.i], cells[drag.over]] = [cells[drag.over], cells[drag.i]]; cells[drag.over].px = cells[drag.over].py = 0; sel = drag.over; status.textContent = 'Swapped.'; }
      drag = null; record(); controls(); paint();
    };
    stage.addEventListener('pointerup', drop);
    stage.addEventListener('pointercancel', drop);
    stage.addEventListener('dblclick', (e) => { const i = hit(at(e)); if (i < 0) return; fileInto = i; file.click(); });
    let wheelWait = 0;
    stage.addEventListener('wheel', (e) => {
      const i = hit(at(e));
      if (i < 0 || !cells[i].pic) return;
      e.preventDefault();
      sel = i; cells[i].zoom = Math.max(1, Math.min(4, cells[i].zoom * Math.exp(-e.deltaY * 0.0015)));
      controls(); paint();
      clearTimeout(wheelWait); wheelWait = setTimeout(record, 300);
    }, { passive: false });
    mid.addEventListener('dragover', (e) => e.preventDefault());
    mid.addEventListener('drop', (e) => {
      e.preventDefault(); e.stopPropagation();
      const i = hit(at(e)), id = e.dataTransfer.getData('text/collage');
      if (id && i >= 0) { Object.assign(cells[i], blank(), { pic: id }); sel = i; record(); controls(); paint(); }
      else if (e.dataTransfer.files.length) take([...e.dataTransfer.files], i);
    });
    stage.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
      if (e.key === '[' || e.key === ']') sel = (sel + (e.key === ']' ? 1 : n - 1) + n) % n;
      else if (sel < 0) return;
      else if (step) { cells[sel].px = clamp(cells[sel].px + step[0]); cells[sel].py = clamp(cells[sel].py + step[1]); }
      else if (e.key === '+' || e.key === '=') cells[sel].zoom = Math.min(4, cells[sel].zoom * 1.08);
      else if (e.key === '-') cells[sel].zoom = Math.max(1, cells[sel].zoom / 1.08);
      else if (e.key === 'Delete' || e.key === 'Backspace') Object.assign(cells[sel], blank());
      else return;
      e.preventDefault(); record(); controls(); paint();
    });
    // Keys stay inside the collage, so Undo here does not undo the photo behind it
    D.d.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && e.target.type !== 'text') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    });
    addEventListener('resize', () => { if (D.d.open) paint(); });

    async function open() {
      // The photo in the editor and the magazine's pictures are offered straight away
      const now = api.current();
      if (now) keepImage(now, 'editor');
      api.pictures().forEach(([id, img]) => { if (!pics.has(id)) keepImage(img, id); });
      if (!filling) { filling = 1; n = Math.max(2, Math.min(9, tray.length || 4)); setCount(n); } else fill();
      D.d.showModal();
      await api.loadFonts([s.font]);
      trayShow(); shelf(); controls(); last = last || snapshot(); history(); paint();
    }
    return { open };
  }
  return { maker, templates, ASPECTS };
})();
