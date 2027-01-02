/* Magazine maker for MosaicScope Studio: pages, layouts, words, pictures, smart arranging and PDF export.

   state.mag is plain data, so undo can store it:
     { size, pal, colors: [paper, ink, accent, accent2], head, body, words: { masthead, issue, price, strap },
       topic, cur, pages: [{ id, layout, words: {}, pics: {}, items: [] }] }
   Positions are in units of 1/100 of the page width. Pictures live in `pics`, outside the undo data. */
window.StudioMagazine = function (api) {
  'use strict';
  const { state, host } = api, $ = (id) => document.getElementById(id), D = window.StudioMagazineData();
  window.StudioMagazineFormats(D);
  window.StudioMagazineWorlds(D);
  window.StudioMagazineLayouts.register(D);
  window.StudioCouture.register(D);
  const ART = window.StudioMagazineArt;
  window.StudioMagazineOverlays.register(ART);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), copy = (o) => JSON.parse(JSON.stringify(o));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const btn = (text, fn, cls = 'btn small', label) => { const b = el('button', cls, text); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.addEventListener('click', fn); return b; };
  const pics = new Map();       // id -> { name, img }
  let on = false, sel = null, drag = null, live = null, editing = null, fontsReady = null, snapLines = [], over = new Set(), queued = 0, tocAt = [], zine = null, looks = null, guide = null, moreOpen = false, shape = 0;
  const mag = () => state.mag, page = () => mag().pages[mag().cur], ratio = () => shape || D.SIZES[mag().size][1], H = () => 100 * ratio();
  const item = () => page() && page().items.find(i => i.id === sel) || null;

  /* ---------------------------------------------------------------- FONTS */
  function loadFont(name) {
    if (!fontsReady) fontsReady = new Map();
    if (!fontsReady.has(name) && D.FONTS[name]) {
      const f = D.FONTS[name], slug = name.toLowerCase().replace(/ /g, '-'), url = (w, st) => `url(https://cdn.jsdelivr.net/npm/@fontsource/${slug}@5.3/files/${slug}-latin-${w}-${st}.woff2)`;
      fontsReady.set(name, Promise.all([...f.w.map(w => new FontFace(name, url(w, 'normal'), { weight: f.w.length > 1 ? String(w) : '100 900' })), ...(f.it ? [new FontFace(name, url(f.it, 'italic'), { style: 'italic', weight: '100 900' })] : [])]
        .map(face => face.load().then(x => document.fonts.add(x)).catch(() => {}))));
    }
    return fontsReady.get(name);
  }
  // The named fonts, or everything the magazine on screen uses, waiting at most six seconds
  function loadFonts(names) {
    const want = names || [...D.PAIRS.flatMap(p => [p[1], p[2]]), ...(mag() ? [mag().head, mag().body, ...mag().pages.flatMap(p => p.items.map(i => i.wa ? (ART.get(i.wa) || {}).font : i.font).filter(Boolean))] : [])];
    return Promise.race([new Promise(r => setTimeout(r, 6000)), Promise.all(want.map(loadFont))]);
  }

  /* ---------------------------------------------------------------- TEXT */
  const pen = document.createElement('canvas').getContext('2d');
  const famOf = (it, sub) => sub || it.font === 'body' ? mag().body : it.font === 'head' ? mag().head : it.font;
  function setFont(c, it, px, o = {}) {
    const name = o.head ? mag().head : famOf(it, o.sub), f = D.FONTS[name] || { css: 'sans-serif' };
    loadFont(name);
    c.font = `${it.italic ? 'italic ' : ''}${o.weight || it.weight || (f.w && f.w.length > 1 ? (it.font === 'head' && !o.sub || o.head ? 700 : 400) : 400)} ${px}px "${name}", ${f.css}`;
    if ('letterSpacing' in c) c.letterSpacing = ((o.sub || o.head ? it.track || 0 : looks.track(it)) * px).toFixed(3) + 'px';
  }
  function wordsOf(it, pg) {
    const m = mag(), g = m.words, p = pg || page();
    let s = it.text !== undefined ? it.text : it.key === 'folio' ? String(m.pages.indexOf(p) + 1) : it.key in g ? g[it.key] : (p && p.words[it.key]) || '';
    s = s.replace(/\{page\}/g, m.pages.indexOf(p) + 1).replace(/\{masthead\}/g, g.masthead);
    // {m2} is the second letter of the magazine's name, {h2} the second word of the headline, {m} and {h} all of it
    if (s.includes('{')) s = s.replace(/\{([mh])(\d*)\}/g, (_, k, n) => { const from = k === 'm' ? g.masthead || '' : (p && p.words.headline || '').replace(/\n/g, ' '); if (!n) return from; const bits = k === 'm' ? [...from.replace(/[^\p{L}\p{N}]/gu, '')] : from.split(/\s+/); return bits.length ? bits[(n - 1) % bits.length] : ''; });
    if (it.stack) s = s.replace(/ /g, '\n');
    return it.caps || looks.caps(it) ? s.toUpperCase() : s;
  }
  // Breaks words into lines, then into columns. Sizes are page units; the pen works at 10 px per unit.
  function layoutText(it, pg) {
    // Far more than a page can hold is left out of the layout, so a huge paste cannot freeze it
    const K = 10; let text = wordsOf(it, pg).slice(0, 14000); const cols = it.cols || 1, gap = it.gap || 4, cw = (it.w - gap * (cols - 1)) / cols, lead = looks.lead(it);
    let size = looks.size(it);
    if (it.fit) {
      setFont(pen, it, 100);
      const widest = Math.max(1, ...text.split('\n').map(l => pen.measureText(l).width - (it.track || 0) * 100));
      size = Math.min(size, it.w / widest * 100);
    } else if (it.font === 'head') {
      // A headline shrinks rather than break a word in two
      setFont(pen, it, 100);
      const widest = Math.max(1, ...(it.sub ? text.split('\n')[0] : text).split(/\s+/).map(q => pen.measureText(q).width));
      size = Math.min(size, cw * 0.98 / widest * 100);
    }
    const run = (z) => {
      const out = [];
      let y = 0, col = 0, dropLeft = 0, dropW = 0, first = true, full = false;
      const push = (t, font, zz, dx, gapBefore = 0) => {
        const lh = zz * lead;
        y += gapBefore;
        if (it.h && y + zz > it.h + 0.01) { if (col < cols - 1) { col++; y = 0; } else full = true; }
        out.push({ t, font, size: zz, x: col * (cw + gap) + dx, y: y + zz * 0.8 + (lh - zz) * 0.18, w: cw - dx, cut: full });
        y += lh;
      };
      text.split('\n').forEach((para, pi) => {
        const sub = it.sub && pi > 0, h2 = !it.sub && para.startsWith('# '), zz = sub ? z * it.sub : h2 ? z * 1.22 : z, font = { sub, head: h2 };
        let t = h2 ? para.slice(2) : para;
        setFont(pen, it, zz * K, font);
        if (it.drop && first && t.length > 12 && !h2) {
          first = false;
          setFont(pen, it, zz * lead * 3 * K * 0.98, { head: true });
          const c = t.match(/^[“"‘']?./u)[0];
          dropW = pen.measureText(c).width / K + z * 0.45; dropLeft = 3;
          out.push({ t: c, font: { head: true }, size: zz * lead * 3 * 0.98, x: 0, y: zz * lead * 2 + zz * 0.82, w: cw, big: true });
          t = t.slice(c.length);
          setFont(pen, it, zz * K, font);
        }
        // A heading stays with the words under it
        if (h2 && it.h && col < cols - 1 && y + z * 0.7 + (Math.ceil(pen.measureText(t).width / K / cw) * zz + 2 * z) * lead > it.h) { col++; y = 0; }
        const space = pi === 0 || (y === 0) ? 0 : sub ? z * 0.12 : it.snug ? 0 : h2 ? z * 0.7 : it.h ? z * 0.45 : 0;
        let ln = '', lead0 = space;
        const room = () => (cw - (dropLeft > 0 ? dropW : 0)) * K + 0.5;
        const flush = () => { push(ln, font, zz, dropLeft > 0 ? dropW : 0, lead0); lead0 = 0; ln = ''; if (dropLeft > 0) dropLeft--; };
        if (it.fit) { ln = t; flush(); return; }
        t.split(/ +/).forEach(w => {
          if (full) return;
          const tryOne = ln ? ln + ' ' + w : w;
          if (pen.measureText(tryOne).width <= room() || !ln && pen.measureText(w).width <= room()) { ln = tryOne; return; }
          if (ln) flush();
          // A word wider than the box is split
          while (w.length > 1 && pen.measureText(w.slice(0, 400)).width > room()) { let lo = 1, hi = Math.min(w.length - 1, 400); while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (pen.measureText(w.slice(0, mid)).width > room()) hi = mid - 1; else lo = mid; } ln = w.slice(0, lo); w = w.slice(lo); flush(); if (full) return; }
          ln = w;
        });
        flush();
      });
      return { lines: out, h: it.h || Math.max(z, y - z * (lead - 1) * 0.6), size: z, full };
    };
    let r = run(size);
    // Words that do not fit get a little smaller, but never too small to read
    for (let k = 0; r.full && it.h && k < (it.squeeze ? 24 : 9); k++) r = run(size *= 0.95);
    // A stacked headline in a shallow box runs on along the line instead of shrinking to nothing
    if (it.squeeze && it.key === 'headline' && text.includes('\n') && r.size < looks.size(it) * 0.7) {
      const stacked = r; let z = Math.min(looks.size(it), cw * 0.98 / Math.max(1, ...text.split(/\s+/).map(q => { setFont(pen, it, 100); return pen.measureText(q).width; })) * 100);
      text = text.replace(/\s*\n\s*/g, ' ');
      r = run(z);
      for (let k = 0; r.full && k < 24; k++) r = run(z *= 0.95);
      if (r.size <= stacked.size) r = stacked;
    }
    return r;
  }
  const heightOf = (it, pg) => it.type === 'text' ? layoutText(it, pg).h : it.h;

  /* ---------------------------------------------------------------- DRAWING */
  const tiny = document.createElement('canvas');
  tiny.width = tiny.height = 8;
  const tinyC = tiny.getContext('2d', { willReadFrequently: true });
  const lum = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const lumHex = (h) => lum(parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16));
  const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const color = (c) => { const m = looks.colors(), i = ['paper', 'ink', 'accent', 'accent2'].indexOf(c); return i >= 0 ? m[i] : c === 'white' ? (lumHex(m[0]) > 0.5 ? m[0] : m[1]) : c === 'dark' ? (lumHex(m[0]) > 0.5 ? m[1] : m[0]) : c; };
  // Looks at what is already drawn behind the words and picks the page colour that reads best on it
  function behind(c, x, y, w, h) {
    const W = c.canvas.width, Hh = c.canvas.height, x0 = clamp(x, 0, W - 2), y0 = clamp(y, 0, Hh - 2);
    tinyC.clearRect(0, 0, 8, 8);
    tinyC.drawImage(c.canvas, x0, y0, clamp(w, 1, W - x0), clamp(h, 1, Hh - y0), 0, 0, 8, 8);
    const d = tinyC.getImageData(0, 0, 8, 8).data;
    let s = 0;
    for (let i = 0; i < 256; i += 4) s += lum(d[i], d[i + 1], d[i + 2]);
    return s / 64;
  }
  // The same for an item's own words: words that are turned stand on a turned piece of the page
  function under(c, it, k, h) {
    const a = (it.rot || 0) * Math.PI / 180, co = Math.abs(Math.cos(a)), si = Math.abs(Math.sin(a)), w = it.w * co + h * si, hh = it.w * si + h * co;
    return behind(c, (it.x + (it.w - w) / 2) * k, (it.y + (h - hh) / 2) * k, w * k, hh * k);
  }
  function readable(c, it, k, h) {
    const b = under(c, it, k, h), cs = [color('white'), color('dark')], r = cs.map(q => contrast(lumHex(q), b)), i = r[0] >= r[1] ? 0 : 1;
    return { fill: cs[i], halo: r[i] < 7 ? cs[1 - i] : null };
  }
  const picFor = (it, pg) => {
    const m = mag(), pool = ['edit', ...(m.pool || []).filter(id => pics.has(id))], own = pg.pics[it.key] || {};
    let id = own.pic, n = 0;
    if (!id || (id !== 'edit' && !pics.has(id))) {
      // Pieces of a page that share a key show the same picture, so a layout can cut one photo into parts
      outer: for (const q of m.pages) { const met = new Set(); for (const i of q.items) { if (i.type !== 'photo' && !i.photo) continue; if (i === it || i.id === it.id || q === pg && i.key === it.key) break outer; if (!met.has(i.key)) n++; met.add(i.key); } }
      id = pool[n % pool.length];
    }
    // One picture used many times is cropped differently each time
    const again = Math.floor(n / pool.length), near = [[1, 0, 0], [1.7, -0.3, -0.2], [1.35, 0.6, 0.1], [2.1, -0.45, 0], [1.5, 0.2, 0.5], [2.4, 0.5, -0.4]][own.pic || it.zoom ? 0 : again % 6];
    return { id, img: id === 'edit' ? live : pics.get(id).img, zoom: own.zoom || it.zoom || near[0], px: own.px ?? it.px ?? near[1], py: own.py ?? it.py ?? near[2], fx: own.fx || it.fx || 'none' };
  };
  // Plain shapes are traced on the pen; drawn ones come back as a path of their own
  const fillShape = (c, p) => { if (p) c.fill(p, 'evenodd'); else c.fill(); };
  function shapePath(c, kind, x, y, w, h, round) {
    if (ART.SHAPES[kind]) return ART.placed(ART.SHAPES[kind], x, y, w, h);
    if (ART.isPath(kind)) return ART.placed(kind, x, y, w, h);
    c.beginPath();
    if (kind === 'circle') c.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2);
    else if (kind === 'round') c.roundRect(x, y, w, h, Math.min(w, h) * 0.12);
    else if (kind === 'rect' && round) c.roundRect(x, y, w, h, Math.min(w, h) * round / 200);
    else if (kind === 'arch') { const r = Math.min(w / 2, h); c.moveTo(x, y + h); c.lineTo(x, y + r); c.arc(x + w / 2, y + r, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); }
    else if (kind === 'burst') { for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, r = i % 2 ? 0.43 : 0.5; c[i ? 'lineTo' : 'moveTo'](x + w / 2 + Math.cos(a) * w * r, y + h / 2 + Math.sin(a) * h * r); } c.closePath(); }
    else if (kind === 'rays') { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = a + Math.PI / 24, X = x + w / 2, Y = y + h / 2; c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * w / 2, Y + Math.sin(a) * h / 2); c.lineTo(X + Math.cos(b) * w / 2, Y + Math.sin(b) * h / 2); c.closePath(); } }
    else if (kind === 'ring') { const X = x + w / 2, Y = y + h / 2, b = Math.min(w, h) * 0.014; c.ellipse(X, Y, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2); c.moveTo(X + w / 2 - b, Y); c.ellipse(X, Y, Math.abs(w / 2 - b), Math.abs(h / 2 - b), 0, 0, Math.PI * 2, true); }
    else if (kind === 'hill') { c.moveTo(x, y + h); c.lineTo(x, y + h * 0.22); c.quadraticCurveTo(x + w / 2, y - h * 0.22, x + w, y + h * 0.22); c.lineTo(x + w, y + h); c.closePath(); }
    else if (kind === 'star') { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.21 : 0.5; c[i ? 'lineTo' : 'moveTo'](x + w / 2 + Math.cos(a) * w * r, y + h / 2 + Math.sin(a) * h * r); } c.closePath(); }
    else c.rect(x, y, w, h);
    return null;
  }
  const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

  // A picture with the page effect on it is drawn apart, treated, and kept until something about it changes
  const FX = window.StudioMagazineEffects, fxKept = new Map();
  let noFx = false;
  const fxNow = (where) => { const l = looks.L(); return !noFx && FX && l.fx && l.fxAmt > 0 && l.fxOn === where ? l : null; };
  function drawPhoto(c, it, pg, k) {
    drawPlainPhoto(c, it, pg, k);
    const l = fxNow('pictures'), w = Math.round(it.w * k), h = Math.round(it.h * k);
    if (!l || w < 2 || h < 2) return;
    const p = picFor(it, pg), key = JSON.stringify([l, mag().colors, it.shape, it.fx, it.radius, it.w, it.h, it.flip, it.lay, p.id, p.img && p.img.stamp, p.zoom, p.px, p.py, p.fx, w, h]);
    let off = fxKept.get(key);
    if (!off) {
      off = el('canvas'); off.width = w; off.height = h;
      const o = off.getContext('2d', { willReadFrequently: true });
      o.scale(w / (it.w * k), h / (it.h * k)); o.translate(-it.x * k, -it.y * k);
      drawPlainPhoto(o, it, pg, k);
      FX.apply(off, l.fx, l.fxAmt / 100, 100 * k);
      fxKept.set(key, off);
      if (fxKept.size > 60) fxKept.delete(fxKept.keys().next().value);
    }
    c.drawImage(off, it.x * k, it.y * k, it.w * k, it.h * k);
  }
  function drawPlainPhoto(c, it, pg, k) {
    const p = picFor(it, pg), x = it.x * k, y = it.y * k, w = it.w * k, h = it.h * k;
    const round = it.radius ?? (it.w < 95 ? looks.L().round : 0), edge = (it.border || 0) * k;
    if (edge) { c.fillStyle = '#ffffff'; fillShape(c, shapePath(c, it.shape || 'rect', x - edge, y - edge, w + 2 * edge, h + 2 * edge, round)); }
    c.save();
    const cutTo = shapePath(c, it.shape || 'rect', x, y, w, h, round);
    if (it.cast) { c.save(); castShadow(c, it, k); c.fillStyle = color('accent2'); fillShape(c, cutTo); c.restore(); }
    if (cutTo) c.clip(cutTo, 'evenodd'); else c.clip();
    c.fillStyle = color('accent2'); c.fillRect(x, y, w, h);
    if (p.img) {
      const iw = p.img.width, ih = p.img.height, s = Math.max(w / iw, h / ih) * p.zoom, dw = iw * s, dh = ih * s;
      const g = looks.looksFor(it), again = () => looks.picture(c, p.img, x + (w - dw) / 2 - p.px * (dw - w) / 2, y + (h - dh) / 2 - p.py * (dh - h) / 2, dw, dh, g.blur);
      // Turned over left to right, top to bottom, or both, for mirrored pages
      if (it.flip) { c.save(); c.translate(x + w / 2, y + h / 2); c.scale(it.flip.includes('x') ? -1 : 1, it.flip.includes('y') ? -1 : 1); c.translate(-x - w / 2, -y - h / 2); again(); c.restore(); } else again();
      const wash = (op, fill) => { c.globalCompositeOperation = op; c.fillStyle = fill; c.fillRect(x, y, w, h); };
      if (p.fx === 'mono' || p.fx === 'duo') wash('saturation', '#808080');
      if (p.fx === 'duo') { wash('multiply', color('accent')); wash('lighten', rgba(color('dark'), 1)); }
      if (p.fx === 'warm') wash('soft-light', 'rgba(255,170,80,.45)');
      if (p.fx === 'faded') wash('lighten', '#3b3844');
      if (p.fx === 'dark') wash('source-over', 'rgba(0,0,0,.4)');
      if (p.fx === 'light') wash('source-over', rgba(color('white'), 0.55));
      looks.grade(c, g, x, y, w, h, again, color('accent'));
    }
    c.restore();
  }
  // Cut paper lifted off the page: how far it stands up, in page units
  function castShadow(c, it, k) { c.shadowColor = 'rgba(0,0,0,.42)'; c.shadowBlur = it.cast * k * 1.3; c.shadowOffsetX = it.cast * k * 0.35; c.shadowOffsetY = it.cast * k * 0.6; }
  function drawShape(c, it, pg, k) {
    const x = it.x * k, y = it.y * k, w = it.w * k, h = it.h * k, col = color(it.color);
    const was = c.globalAlpha;
    c.globalAlpha = was * (it.kind === 'fade' ? 1 : (it.alpha ?? 100) / 100);
    if (it.kind === 'fade') {
      const g = c.createLinearGradient(0, it.dir === 'up' ? y + h : y, 0, it.dir === 'up' ? y : y + h), base = color('dark');
      g.addColorStop(0, rgba(base, (it.alpha ?? 70) / 100)); g.addColorStop(1, rgba(base, 0));
      c.fillStyle = g; c.fillRect(x, y, w, h);
    } else if (it.kind === 'barcode') {
      c.fillStyle = '#fff'; c.fillRect(x, y, w, h);
      c.fillStyle = '#000';
      let q = x + w * 0.08, seed = 7;
      while (q < x + w * 0.92) { seed = (seed * 73 + 41) % 997; const b = (1 + seed % 3) * w * 0.0085; c.fillRect(q, y + h * 0.1, Math.min(b, x + w * 0.92 - q), h * 0.64); q += b + (1 + (seed >> 3) % 3) * w * 0.0085; }
      c.font = `${h * 0.17}px Inter, sans-serif`; c.textAlign = 'center'; c.fillText('0 00000 00000 0', x + w / 2, y + h * 0.93);
    } else if (it.kind === 'clip') {
      const mode = c.globalCompositeOperation;
      if (it.blend) c.globalCompositeOperation = it.blend;
      ART.drawClip(c, it.art, x, y, w, h, col);
      c.globalCompositeOperation = mode;
    }
    else if (it.line) {
      // A drawn line keeps an even thickness however it is stretched; dash is [ink, gap] in page units
      c.save();
      c.strokeStyle = col; c.lineWidth = it.line * k; c.lineJoin = 'round'; c.lineCap = it.dash || it.butt ? 'butt' : 'round';
      if (it.dash) c.setLineDash(it.dash.map(v => v * k));
      const p = shapePath(c, it.kind, x, y, w, h);
      if (p) c.stroke(p); else c.stroke();
      c.restore();
    } else {
      c.save();
      if (it.cast) castShadow(c, it, k);
      if (it.to) { const a = (it.angle || 0) * Math.PI / 180, dx = Math.sin(a) * w / 2, dy = Math.cos(a) * h / 2, g = c.createLinearGradient(x + w / 2 - dx, y + h / 2 - dy, x + w / 2 + dx, y + h / 2 + dy); g.addColorStop(0, col); g.addColorStop(1, color(it.to)); c.fillStyle = g; } else c.fillStyle = col;
      fillShape(c, shapePath(c, it.kind, x, y, w, h));
      c.restore();
    }
    c.globalAlpha = was;
    if (it.text) {
      const t = { ...it, type: 'text', font: 'head', size: it.w, fit: true, lead: 1, align: 'center', h: undefined, w: it.w * 0.62 }, r = layoutText({ ...t, size: it.h * 0.3 }, pg);
      drawWords(c, { ...t, size: it.h * 0.3, x: it.x + it.w * 0.19, y: it.y + (it.h - r.h) / 2, color: it.textColor || 'paper' }, pg, k, r);
    }
  }
  // Word art paints itself. Its font is fetched the first time it is seen
  const seen = new Set();
  function drawArtWords(c, it, k, r) {
    const s = ART.get(it.wa) || ART.WORDART[0];
    if (!seen.has(s.font)) { seen.add(s.font); loadFont(s.font).then(() => { if (on) { paint(); strip(); } }); }
    ART.drawWordArt(c, it.wa, it, r.lines.filter(l => !l.cut && !l.big), k, color);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    c.textAlign = 'left';
  }
  // Words set round the edge of their box: `ring` is how much of the circle they fill, in degrees (minus runs along the inside of the foot), `from` is where the middle of the line sits, clockwise from the top
  function drawRing(c, it, pg, k) {
    const s = wordsOf(it, pg).replace(/\n/g, ' '), rx = it.w / 2 * k, ry = it.h / 2 * k, span = Math.abs(it.ring) * Math.PI / 180, inner = it.ring < 0 ? -1 : 1;
    let z = looks.size(it) * k;
    setFont(c, it, z);
    const wide = c.measureText(s).width, room = span * Math.min(rx, ry);
    if (wide > room) { z *= room / wide; setFont(c, it, z); }
    const sizes = [...s].map(q => c.measureText(q).width), all = sizes.reduce((a, b) => a + b, 0), spread = it.fit && sizes.length > 1 ? (room - all) / (span > 6 ? sizes.length : sizes.length - 1) : 0;
    c.fillStyle = it.color === 'auto' ? readable(c, it, k, it.h).fill : color(it.color || 'ink');
    c.textBaseline = 'alphabetic'; c.textAlign = 'center';
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    let at = -(all + spread * (sizes.length - 1)) / 2;
    [...s].forEach((q, i) => {
      const a = (it.from || 0) * Math.PI / 180 + inner * (at + sizes[i] / 2) / Math.min(rx, ry);
      c.save(); c.translate((it.x + it.w / 2) * k + Math.sin(a) * rx, (it.y + it.h / 2) * k - Math.cos(a) * ry); c.rotate(inner > 0 ? a : a + Math.PI); c.fillText(q, 0, inner > 0 ? 0 : z * 0.72); c.restore();
      at += sizes[i] + spread;
    });
    c.textAlign = 'left';
  }
  // Letters cut out of a picture: the words are drawn apart, then the photo is laid only where there is ink
  function drawPhotoWords(c, it, pg, k, r) {
    const h = r.h, w = Math.max(2, Math.ceil(it.w * k)), hh = Math.max(2, Math.ceil(h * k)), off = el('canvas');
    off.width = w; off.height = hh;
    const o = off.getContext('2d');
    drawWords(o, { ...it, photo: false, x: 0, y: 0, color: '#000000', shadow: false }, pg, k, r);
    const p = picFor(it, pg);
    o.globalCompositeOperation = 'source-in';
    if (p.img) { const s = Math.max(w / p.img.width, hh / p.img.height) * p.zoom, dw = p.img.width * s, dh = p.img.height * s; if (p.fx === 'mono') o.filter = 'grayscale(1)'; o.drawImage(p.img, (w - dw) / 2 - p.px * (dw - w) / 2, (hh - dh) / 2 - p.py * (dh - hh) / 2, dw, dh); }
    c.drawImage(off, it.x * k, it.y * k);
  }
  function drawWords(c, it, pg, k, r = layoutText(it, pg)) {
    if (it.wa) { drawArtWords(c, it, k, r); if (r.full) over.add(it.id); return; }
    if (it.ring) { drawRing(c, it, pg, k); return; }
    if (it.photo) { drawPhotoWords(c, it, pg, k, r); if (r.full) over.add(it.id); return; }
    let auto = it.color === 'auto' ? readable(c, it, k, r.h) : null, fill = auto ? auto.fill : color(it.color || 'ink');
    // A chosen colour that would vanish into what is behind it gives way to one that can be read
    if (!auto && (!it.box || it.box === 'none') && contrast(lumHex(fill), under(c, it, k, r.h)) < 2.4) { auto = readable(c, it, k, r.h); fill = auto.fill; }
    c.textBaseline = 'alphabetic';
    const side = looks.align(it), fx = looks.effect(it);
    const place = (l) => {
      setFont(c, it, l.size * k, { ...l.font });
      if (l.big || !side || side === 'left') { c.textAlign = 'left'; return (it.x + l.x) * k; }
      const w = c.measureText(l.t).width - (it.track || 0) * l.size * k;
      c.textAlign = 'left';
      return (it.x + l.x + l.w * (side === 'right' ? 1 : 0.5)) * k - w * (side === 'right' ? 1 : 0.5);
    };
    if (it.box && it.box !== 'none') {
      // A coloured strip behind every line, cut to its length
      c.fillStyle = color(it.box);
      r.lines.forEach(l => { if (!l.t) return; const x = place(l), p = l.size * 0.22 * k; c.fillRect(x - p, (it.y + l.y - l.size * 0.86) * k, c.measureText(l.t).width + 2 * p, l.size * 1.14 * k); });
    }
    if (it.shadow || auto && auto.halo) { c.shadowColor = auto && auto.halo ? rgba(auto.halo, 0.75) : 'rgba(0,0,0,.45)'; c.shadowBlur = r.size * k * (auto ? 0.4 : 0.25); }
    // Effects from the theme, then this item's own outline and shadow
    const em = r.size * k;
    if (fx === 'shadow' && !it.shadow) { c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = em * 0.22; c.shadowOffsetY = em * 0.05; }
    if (it.glow || it.lift) { c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = em * (it.glow || 0) / 200; c.shadowOffsetX = c.shadowOffsetY = em * (it.lift || 0) / 600; }
    r.lines.forEach(l => {
      if (l.cut || !l.t) return;
      const paint = l.big || l.font.head && it.key !== 'headline' ? (it.color === 'ink' || !it.color ? color('accent') : fill) : fill, x = place(l), y = (it.y + l.y) * k, one = l.size * k;
      if (fx === 'strip') { const pad = one * 0.2; c.fillStyle = color('paper'); c.fillRect(x - pad, y - one * 0.86, c.measureText(l.t).width + 2 * pad, one * 1.14); }
      if (fx === 'offset') { c.fillStyle = color('accent2'); c.fillText(l.t, x + one * 0.055, y + one * 0.055); }
      const lines = it.stroke ? it.stroke / 100 : fx === 'outline' ? 0.05 : 0;
      if (lines) { c.lineJoin = 'round'; c.lineWidth = one * lines * 2; c.strokeStyle = it.stroke ? (lumHex(color(it.color && it.color !== 'auto' ? it.color : 'ink')) > 0.4 ? '#111111' : '#ffffff') : color('accent2'); c.strokeText(l.t, x, y); }
      if (it.hollow) { c.lineJoin = 'round'; c.lineWidth = it.hollow * k; c.strokeStyle = paint; c.strokeText(l.t, x, y); return; }
      c.fillStyle = fx === 'strip' ? color('ink') : paint;
      c.fillText(l.t, x, y);
    });
    c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetX = c.shadowOffsetY = 0;
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    c.textAlign = 'left';
    if (r.full) over.add(it.id);
  }
  // The contents list is written from the pages themselves
  function tocRows(pg) { const l = []; mag().pages.forEach((q, i) => { if (q === pg || D.COVERS[q.layout] || ['back', 'blank'].includes(q.layout) || !q.words.headline) return; l.push([String(i + 1), q.words.headline.replace(/\n/g, ' '), q.words.deck || '']); }); return l; }
  function drawToc(c, it, pg, k) {
    if (!tocRows(pg).length) { drawWords(c, { ...it, h: undefined, font: 'body', size: 2.6, lead: 1.4, text: 'Pages you add are listed here.' }, pg, k); return; }
    const rows = tocRows(pg), high = (q) => rows.reduce((s, [, t, d]) => s + q * 1.05 + layoutText({ font: 'head', w: it.w - 9, size: q, lead: 1.1, text: t }, pg).h + (d ? layoutText({ font: 'body', w: it.w - 9, size: q * 0.52, lead: 1.3, text: d }, pg).h : 0), 0);
    let y = it.y, z = Math.min(it.size, it.h / Math.max(1, rows.length) / 2.9);
    for (let i = 0; i < 20 && high(z) > it.h; i++) z *= 0.95;
    rows.forEach(([n, t, d]) => {
      const base = { font: 'head', color: 'accent', x: it.x, y, w: 9, size: z * 1.25, lead: 1, text: n }, a = { font: 'head', color: 'ink', x: it.x + 9, y: y + z * 0.1, w: it.w - 9, size: z, lead: 1.1, text: t }, ha = layoutText(a, pg), b = { font: 'body', color: 'ink', x: it.x + 9, y: y + ha.h + z * 0.35, w: it.w - 9, size: z * 0.52, lead: 1.3, text: d }, hb = d ? layoutText(b, pg).h : 0;
      drawWords(c, base, pg, k); drawWords(c, a, pg, k, ha); if (d) drawWords(c, b, pg, k);
      tocAt.push([+n - 1, y, ha.h + hb + z * 0.6]);
      y += ha.h + hb + z * 1.05;
    });
  }
  function drawItem(c, it, pg, k) {
    if (it.type === 'photo') drawPhoto(c, it, pg, k);
    else if (it.type === 'shape') drawShape(c, it, pg, k);
    else if (it.type === 'toc') drawToc(c, it, pg, k);
    else drawWords(c, it, pg, k);
  }
  function draw(c, pg, W, upTo) {
    const k = W / 100;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = color(pg.bg || 'paper');
    c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    for (const it of pg.items) {
      if (it === upTo) break;
      c.save();
      // The thing being dragged turns see-through on the page you are editing, so you can see where it is going
      c.globalAlpha = (it.opacity ?? 100) / 100 * (c === cx && drag && drag.moved && it.id === drag.id ? 0.45 : 1);
      if (it.rot) { const h = heightOf(it, pg), cx = (it.x + it.w / 2) * k, cy = (it.y + h / 2) * k; c.translate(cx, cy); c.rotate(it.rot * Math.PI / 180); c.translate(-cx, -cy); }
      drawItem(c, it, pg, k);
      c.restore();
    }
    if (!upTo && !pg.plain) looks.finish(c, lumHex(color(pg.bg || 'paper')) > 0.3);
    // The whole-page effect waits while something is being dragged, so dragging stays smooth
    const l = !upTo && !pg.plain && fxNow('page');
    if (l && !(c === cx && drag && drag.moved)) FX.apply(c.canvas, l.fx, l.fxAmt / 100, W);
  }

  /* ---------------------------------------------------------------- PAGES */
  const uid = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const nameOf = (k) => (D.COVERS[k] || D.INSIDE[k])[0];
  // A layout that was taken out as a repeat is stood in for by the one that stayed
  const stays = window.StudioMagazineRetired.live;
  function build(pg, layout) {
    layout = stays(layout);
    pg.layout = layout;
    delete pg.edited;
    const own = pg.items.filter(i => i.own), L = D.make((it) => heightOf(it, pg), H(), (it) => wholeWords(it, pg));
    Object.entries(D.words(mag().topic, layout, pg.n || 0)).forEach(([k, v]) => { if (pg.words[k] === undefined) pg.words[k] = v; });
    pg.items = [...(D.COVERS[layout] || D.INSIDE[layout])[1](L).map(i => { Object.keys(i).forEach(k => { if (i[k] === undefined) delete i[k]; }); return i; }), ...own];
    // Word art chosen by the maker stays on through a change of look
    if (pg.art) pg.items.forEach(i => { if (pg.art[i.key]) i.wa = pg.art[i.key]; });
    // A long headline must not push the summary off the page: the headline gets smaller until both fit
    const top = pg.items.find(i => i.key === 'headline' && i.type === 'text'), under = pg.items.find(i => i.key === 'deck' && i.type === 'text');
    const space = top && under ? under.y - top.y - heightOf(top, pg) : 99;
    if (!D.LIBRARY[layout] && space < 6 && under.y > top.y && under.x < top.x + top.w && under.x + under.w > top.x) {
      const gap = Math.max(1, space);
      for (let n = 0; n < 20 && top.size > 5 && under.y + heightOf(under, pg) > H() - 6; n++) { top.size *= 0.94; under.y = top.y + heightOf(top, pg) + gap; }
    }
    // Short page shapes: slide anything below the edge back on
    pg.items.forEach(i => { if (i.type === 'text') { const h = heightOf(i, pg); if (i.y + h > H() - 1.5) i.y = Math.max(1, H() - 1.5 - h); } else if (i.h < 4 && i.type === 'photo') i.h = 4; });
    return pg;
  }
  // Big words get smaller until the longest one fits on a line, so wide letters never split a word
  function wholeWords(it, pg) {
    if (it.font !== 'head' || it.fit) return it;
    setFont(pen, it, 100);
    const widest = Math.max(1, ...wordsOf(it, pg).split('\n').slice(0, it.sub ? 1 : undefined).join(' ').split(/\s+/).map(q => pen.measureText(q).width));
    it.size = Math.min(it.size, it.w * 0.98 / widest * 100);
    return it;
  }
  const newPage = (layout, n) => build({ id: uid(), layout, n, words: {}, pics: {}, items: [] }, layout);
  function start(topic, layouts, keepLook) {
    const t = D.TOPICS[topic], old = mag(), pick = (l) => l[Math.floor(Math.random() * l.length)], pal = D.PALETTES[t.pal], pr = D.PAIRS[t.pair];
    state.mag = { size: old ? old.size : 0, topic, colors: keepLook && old ? old.colors : pal.slice(1), head: keepLook && old ? old.head : pr[1], body: keepLook && old ? old.body : pr[2], pool: old ? old.pool : [], cur: 0, look: keepLook && old ? old.look : undefined, theme: keepLook && old ? old.theme : undefined, format: keepLook && old ? old.format : undefined,
      words: { masthead: old && old.named ? old.words.masthead : pick(t.mast), issue: 'Issue 1  ·  ' + new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), price: old && old.named ? old.words.price : 'Free, take one', strap: t.strap }, named: !!(old && old.named), pages: [] };
    layouts.forEach((l, i) => { if (!i && mag().format) l = mag().format; mag().pages.push(newPage(l, Math.max(0, i - 2))); if (l === 'classic') arrange(mag().pages[i]); });
    sel = null;
  }
  const ISSUE = (t) => D.TOPICS[t].pages ? [D.TOPICS[t].cover, ...D.TOPICS[t].pages] : [D.TOPICS[t].cover, 'contents', 'letter', 'opener', 'side', 'grid', 'talk', 'columns', 'quote', 'steps', 'full', 'back'];
  const done = () => { paint(); panel(); strip(); api.commitSoon(); };
  // Rebuilding every page keeps words, pictures and anything added by hand
  const rebuildAll = () => mag().pages.forEach(p => build(p, p.layout));

  /* ---------------------------------------------------------------- SMART ARRANGE
     Finds the calm parts of the picture and moves the words there, without overlaps, lined up with the margins. */
  function busyMap(pg) {
    const w = 50, h = Math.round(50 * ratio()), c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    draw(x, { ...pg, plain: true, items: pg.items.filter(i => i.type === 'photo') }, w);
    const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h), out = new Float32Array(w * h);
    const at = (a, b) => { const i = (clamp(b, 0, h - 1) * w + clamp(a, 0, w - 1)) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const p = at(a + 1, b), q = at(a - 1, b), r = at(a, b + 1), s = at(a, b - 1); let v = 0; for (let k = 0; k < 3; k++) v += Math.abs(p[k] - q[k]) + Math.abs(r[k] - s[k]); g[b * w + a] = v; }
    // Spread the detail a little, so words also keep clear of edges around a face or an object
    for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { let v = 0, n = 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (a + i >= 0 && a + i < w && b + j >= 0 && b + j < h) { v += g[(b + j) * w + a + i]; n++; } const mx = (a - w / 2) / w, my = (b - h * 0.42) / h; out[b * w + a] = v / n + 34 * Math.exp(-(mx * mx + my * my) * 14); }
    return (r) => { let v = 0, n = 0; for (let b = Math.floor(r.y / 2); b < (r.y + r.h) / 2; b++) for (let a = Math.floor(r.x / 2); a < (r.x + r.w) / 2; a++) if (a >= 0 && a < w && b >= 0 && b < h) { v += out[b * w + a]; n++; } return n ? v / n : 999; };
  }
  const clash = (a, b, pad = 0) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) + pad - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) + pad - Math.max(a.y, b.y));
  const boxOf = (it, pg) => ({ x: it.x, y: it.y, w: it.w, h: heightOf(it, pg) });
  function arrange(pg) {
    const back = pg.items.find(i => i.type === 'photo' && i.w > 95 && i.h > H() * 0.75), top = H() - 4, words = pg.items.filter(i => i.type === 'text' && !['folio', 'issue', 'price', 'masthead'].includes(i.key));
    const fixed = pg.items.filter(i => !words.includes(i) && i !== back && (i.type === 'text' || i.kind === 'barcode' || i.kind === 'burst' || i.kind === 'star' || !back && i.type !== 'shape')).map(i => boxOf(i, pg));
    if (back) {
      const busy = busyMap(pg), order = words.slice().sort((a, b) => (b.key === 'headline') - (a.key === 'headline') || b.size - a.size), put = [];
      order.forEach(it => {
        const auto = (i) => { if (i.color !== 'auto' && !i.box) i.color = 'auto'; };
        it.rot = 0;
        let best = null;
        const h = heightOf(it, pg);
        [[5, 'left'], [95 - it.w, 'right'], [50 - it.w / 2, 'center']].forEach(([x, align]) => {
          if (align === 'center' && it.w < 70) return;
          for (let y = 5; y + h < top; y += 2) {
            const r = { x, y, w: it.w, h }, hit = [...fixed, ...put].reduce((s, q) => s + clash(r, q, 3), 0), near = put.length ? Math.min(...put.map(q => Math.abs(q.x - x) + Math.min(40, Math.abs(q.y + q.h + 4 - y)))) : 0;
            const cost = busy(r) + hit * 60 + (it.key === 'headline' ? Math.abs(y + h - H() * 0.86) * 0.35 : 0) + (it.key === 'deck' || it.key === 'kicker' ? near * 1.6 : 0);
            if (!best || cost < best.cost) best = { cost, x, y, align, h };
          }
        });
        if (!best) return;
        it.x = +best.x.toFixed(2); it.y = +best.y.toFixed(2); it.align = best.align; auto(it);
        put.push({ x: it.x, y: it.y, w: it.w, h: best.h });
      });
      return;
    }
    // Pages of words: snap to a six column grid, then push overlapping items down until they are clear
    const colW = 88 / 6, snap = (v) => 6 + Math.round((v - 6) / colW) * colW, placed = [];
    pg.items.filter(i => (i.type === 'text' || i.type === 'photo' || i.type === 'toc') && !['folio', 'masthead'].includes(i.key) && !(i.x <= 0 || i.x + i.w >= 100)).sort((a, b) => a.y - b.y || a.x - b.x).forEach(it => {
      const onBox = pg.items.some(s => s.type === 'shape' && s.kind !== 'fade' && s.w < 95 && it.x >= s.x && it.x + it.w <= s.x + s.w && it.y >= s.y && it.y <= s.y + s.h);
      if (!onBox) { const right = snap(it.x + it.w); it.x = Math.max(6, snap(it.x)); it.w = Math.max(colW - 2, Math.min(94, right) - it.x); it.rot = 0; }
      let r = boxOf(it, pg);
      for (let k = 0; k < 40; k++) { const hit = placed.find(q => clash(r, q) > 0.5); if (!hit) break; it.y = hit.y + hit.h + 2.5; r = boxOf(it, pg); }
      if (r.y + r.h > H() - 8) { if (it.h) it.h = Math.max(10, H() - 9 - it.y); else it.y = Math.max(5, H() - 9 - r.h); r = boxOf(it, pg); }
      placed.push(r);
    });
  }

  /* ---------------------------------------------------------------- PAGE ON SCREEN */
  const wrap = el('div', 'mag hidden'), cv = el('canvas', 'mag-page'), top = el('canvas', 'mag-top'), sheet = el('div', 'mag-sheet'), stripEl = el('div', 'mag-strip');
  cv.tabIndex = 0;
  cv.setAttribute('role', 'img');
  stripEl.setAttribute('role', 'group'); stripEl.setAttribute('aria-label', 'Pages');
  sheet.append(cv, top);
  const area = el('div', 'mag-area');
  area.append(sheet);
  wrap.append(area, stripEl);
  host.append(wrap);
  const cx = cv.getContext('2d', { willReadFrequently: true }), tx = top.getContext('2d');
  let cssW = 300;
  function paint() { if (on && !queued) queued = requestAnimationFrame(() => { queued = 0; paintNow(); }); }
  function paintNow() {
    if (!on || !mag()) return;
    const aw = area.clientWidth - 24, ah = area.clientHeight - 24, dpr = Math.min(2, window.devicePixelRatio || 1);
    cssW = Math.max(60, Math.floor(Math.min(aw, ah / ratio())));
    const W = Math.round(cssW * dpr), Hh = Math.round(W * ratio());
    [cv, top].forEach(c => { if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; } c.style.width = cssW + 'px'; c.style.height = Math.round(cssW * ratio()) + 'px'; });
    over.clear();
    draw(cx, page(), W);
    cv.setAttribute('aria-label', 'Page ' + (mag().cur + 1) + ', ' + nameOf(page().layout) + '. Pick items in the panel; arrow keys move the picked one.');
    marks();
    const n = [...over].filter(id => page().items.some(i => i.id === id)).length;
    $('magOver').classList.toggle('hidden', !n);
    thumb(mag().cur);
  }
  function marks() {
    const k = top.width / 100, it = item();
    tx.clearRect(0, 0, top.width, top.height);
    if ($('magGuides').checked) { tx.strokeStyle = 'rgba(60,150,255,.7)'; tx.lineWidth = 1; tx.strokeRect(5 * k, 5 * k, 90 * k, top.height - 10 * k); for (let i = 1; i < 6; i++) { const x = (6 + 88 / 6 * i) * k; tx.beginPath(); tx.moveTo(x, 5 * k); tx.lineTo(x, top.height - 5 * k); tx.globalAlpha = 0.45; tx.stroke(); tx.globalAlpha = 1; } }
    snapLines.forEach(([v, a]) => { tx.strokeStyle = '#ff3d8b'; tx.lineWidth = Math.max(1, k * 0.2); tx.beginPath(); if (a === 'x') { tx.moveTo(v * k, 0); tx.lineTo(v * k, top.height); } else { tx.moveTo(0, v * k); tx.lineTo(top.width, v * k); } tx.stroke(); });
    if (zine) zine.mark(tx, top.width, top.height);
    if (!it) return;
    const b = boxOf(it, page());
    tx.save();
    tx.translate((b.x + b.w / 2) * k, (b.y + b.h / 2) * k); tx.rotate((it.rot || 0) * Math.PI / 180);
    const w = b.w * k, h = b.h * k, u = top.width / cssW;
    [['#fff', 4], ['#1467d8', 2]].forEach(([c, l]) => { tx.strokeStyle = c; tx.lineWidth = l * u; tx.strokeRect(-w / 2, -h / 2, w, h); });
    // The round knob above turns it
    tx.beginPath(); tx.moveTo(0, -h / 2); tx.lineTo(0, -h / 2 - 22 * u); tx.stroke();
    [...handles(it).map(([, hx, hy]) => [hx * w / 2, hy * h / 2]), [0, -h / 2 - 22 * u]].forEach(([px, py]) => { tx.beginPath(); tx.arc(px, py, 6 * u, 0, 7); tx.fillStyle = '#fff'; tx.fill(); tx.lineWidth = 2 * u; tx.stroke(); });
    tx.restore();
  }
  const handles = (it) => it.type === 'text' && !it.h ? [['size', 1, 1], ['w', 1, 0]] : it.type === 'text' ? [['wh', 1, 1], ['w', 1, 0], ['h', 0, 1]] : [['wh', 1, 1], ['w', 1, 0], ['h', 0, 1], ['nw', -1, -1]];
  const toPage = (ev) => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * 100, y: (ev.clientY - r.top) / r.width * 100 }; };
  const unturn = (it, b, p) => { const a = -(it.rot || 0) * Math.PI / 180, x = p.x - b.x - b.w / 2, y = p.y - b.y - b.h / 2; return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) }; };
  function hit(p) {
    const list = page().items.slice().reverse(), inside = (it) => { const b = boxOf(it, page()), q = unturn(it, b, p), pad = 1; return Math.abs(q.x) < b.w / 2 + pad && Math.abs(q.y) < b.h / 2 + pad; };
    // The see-through parts of a shape let the press through to what is behind
    const solid = (it) => { if (!inside(it)) return false; if (it.type !== 'shape' || it.text !== undefined) return true; const b = boxOf(it, page()), q = unturn(it, b, p); return ART.hits(it.kind, it.art, q.x + b.w / 2, q.y + b.h / 2, b.w, b.h, it.line); };
    return list.find(i => i.kind !== 'fade' && !(i.w > 95 && i.h > 60) && solid(i)) || list.find(i => i.kind !== 'fade' && solid(i)) || list.find(i => i.kind !== 'fade' && inside(i)) || null;
  }
  wrap.addEventListener('pointerdown', (ev) => ev.stopPropagation());
  ['wheel', 'dblclick', 'pointermove'].forEach(t => wrap.addEventListener(t, (ev) => ev.stopPropagation()));
  // Fingers on the page: with two, the picked thing is resized and turned
  const fingers = new Map();
  let pinch = null;
  const spread = () => { const [a, b] = [...fingers.values()]; return { d: Math.hypot(b.x - a.x, b.y - a.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }; };
  const lift = (ev) => { fingers.delete(ev.pointerId); if (fingers.size < 2) pinch = null; };
  top.addEventListener('pointerup', lift);
  top.addEventListener('pointercancel', lift);
  const straight = (a) => { a = ((a + 180) % 360 + 360) % 360 - 180; const to = Math.round(a / 45) * 45; return Math.abs(a - to) < 3 ? to : +a.toFixed(1); };
  top.addEventListener('pointerdown', (ev) => {
    if (ev.button) return;
    fingers.set(ev.pointerId, toPage(ev));
    if (fingers.size === 2 && item()) {
      const it = item(), s = spread();
      pinch = { o: copy(it), h: boxOf(it, page()).h, d: s.d, a: s.a };
      drag = { mode: 'pinch', id: it.id, moved: false };
      top.setPointerCapture(ev.pointerId);
      return;
    }
    closeEditor();
    cv.focus({ preventScroll: true });
    const p = toPage(ev), cur = item(), slack = (ev.pointerType === 'touch' ? 18 : 10) / cssW * 100;
    let mode = 'move';
    if (cur) { const b = boxOf(cur, page()), q = unturn(cur, b, p), h = handles(cur).find(([, x, y]) => Math.hypot(q.x - x * b.w / 2, q.y - y * b.h / 2) < slack); if (h) mode = h[0]; else if (Math.hypot(q.x, q.y + b.h / 2 + 22 / cssW * 100) < slack) mode = 'turn'; }
    const it = mode !== 'move' ? cur : hit(p);
    if ((it && it.id) !== sel) { sel = it ? it.id : null; panel(); }
    marks();
    if (!it) return;
    drag = { mode, id: it.id, p, o: copy(it), h: boxOf(it, page()).h, moved: false };
    top.setPointerCapture(ev.pointerId);
  });
  top.addEventListener('pointermove', (ev) => {
    const it = item();
    if (fingers.has(ev.pointerId)) fingers.set(ev.pointerId, toPage(ev));
    if (!drag || !it) return;
    if (pinch) {
      const s = spread(), o = pinch.o, f = clamp(s.d / pinch.d, 0.1, 8), h = o.h || pinch.h, cx = o.x + o.w / 2, cy = o.y + h / 2;
      it.w = +(o.w * f).toFixed(2); if (o.h !== undefined) it.h = +(o.h * f).toFixed(2); if (o.size !== undefined) it.size = +(o.size * f).toFixed(2);
      it.x = +(cx - it.w / 2).toFixed(2); it.y = +(cy - h * f / 2).toFixed(2);
      it.rot = straight((o.rot || 0) + s.a - pinch.a);
      drag.moved = true; paint(); return;
    }
    if (drag.mode === 'pinch') return;
    const p = toPage(ev), o = drag.o, dx = p.x - drag.p.x, dy = p.y - drag.p.y;
    if (!drag.moved && Math.hypot(dx, dy) * cssW / 100 < 3) return;
    drag.moved = true;
    if (drag.mode === 'move') { it.x = o.x + dx; it.y = o.y + dy; snapMove(it, ev.altKey); }
    else if (drag.mode === 'turn') { const cx = o.x + o.w / 2, cy = o.y + (o.h || drag.h) / 2; it.rot = straight(Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI + 90); }
    // A drawing keeps its shape when its corner is pulled; the side knobs stretch it
    else if (drag.mode === 'wh' && it.kind === 'clip') { const f = clamp(Math.max((o.w + dx) / o.w, (o.h + dy) / o.h), 0.1, 8); it.w = o.w * f; it.h = o.h * f; }
    else if (drag.mode === 'size') { const s = clamp((o.w + dx) / o.w, 0.15, 6); it.w = o.w * s; it.size = o.size * s; }
    else if (drag.mode === 'nw') { it.x = Math.min(o.x + dx, o.x + o.w - 2); it.y = Math.min(o.y + dy, o.y + o.h - 2); it.w = o.x + o.w - it.x; it.h = o.y + o.h - it.y; }
    else { if (drag.mode !== 'h') it.w = Math.max(2, o.w + dx); if (drag.mode !== 'w') it.h = Math.max(0.3, (o.h || drag.h) + dy); }
    ['x', 'y', 'w', 'h', 'size'].forEach(k => { if (it[k] !== undefined) it[k] = +(+it[k]).toFixed(2); });
    paint();
  });
  const drop = () => { if (!drag) return; const m = drag.moved; drag = null; snapLines = []; if (m) { page().edited = true; done(); } else marks(); };
  top.addEventListener('pointerup', drop);
  top.addEventListener('pointercancel', drop);
  top.addEventListener('dblclick', () => { const it = item(); if (it && it.type === 'text') openEditor(it); });
  function snapMove(it, off) {
    snapLines = [];
    if (off) return;
    const b = boxOf(it, page()), near = 6 / cssW * 100, xs = [0, 5, 50, 95, 100], ys = [0, 5, H() / 2, H() - 5, H()];
    page().items.forEach(q => { if (q === it) return; const r = boxOf(q, page()); xs.push(r.x, r.x + r.w); ys.push(r.y, r.y + r.h); });
    [['x', xs, b.w], ['y', ys, b.h]].forEach(([a, list, size]) => { let best = null; list.forEach(v => [0, size / 2, size].forEach(o => { const d = v - (it[a] + o); if (Math.abs(d) < near && (!best || Math.abs(d) < Math.abs(best[0]))) best = [d, v]; })); if (best) { it[a] += best[0]; snapLines.push([best[1], a]); } });
  }
  cv.addEventListener('keydown', (ev) => {
    const it = item(), n = ev.shiftKey ? 5 : 0.5, m = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] }[ev.key];
    if (ev.ctrlKey || ev.metaKey) return;
    if (m && it) { it.x = +(it.x + m[0]).toFixed(2); it.y = +(it.y + m[1]).toFixed(2); page().edited = true; done(); }
    else if ((ev.key === 'Delete' || ev.key === 'Backspace') && it) removeItem(it);
    else if (ev.key === 'Enter' && it && it.type === 'text') openEditor(it);
    else if (ev.key === 'Escape') { sel = null; panel(); marks(); }
    else if (ev.key === 'PageDown' || ev.key === 'PageUp') go(mag().cur + (ev.key === 'PageDown' ? 1 : -1));
    else return;
    ev.preventDefault(); ev.stopPropagation();
  });
  function setWords(it, v) {
    if (it.own || it.text !== undefined || !it.key) it.text = v;
    else if (it.key in mag().words) { mag().words[it.key] = v; if (it.key === 'masthead') mag().named = true; }
    else page().words[it.key] = v;
  }
  const rawWords = (it) => it.text !== undefined ? it.text : it.key === 'folio' ? '' : it.key in mag().words ? mag().words[it.key] : page().words[it.key] || '';
  function openEditor(it) {
    if (it.key === 'folio') { api.showToast('Page numbers are filled in for you'); return; }
    closeEditor();
    const b = boxOf(it, page()), k = cssW / 100, ta = el('textarea', 'mag-edit');
    ta.value = rawWords(it);
    ta.setAttribute('aria-label', 'Edit ' + label(it).toLowerCase());
    // Under the words (or above when there is no room), so you can still see where they sit
    const wide = Math.max(180, b.w * k), tall = clamp(b.h * k + 16, 60, 140), below = (b.y + b.h) * k + 8, above = b.y * k - tall - 8;
    ta.style.cssText = `left:${clamp(b.x * k, 0, Math.max(0, cssW - wide))}px;top:${below + tall <= H() * k ? below : above >= 0 ? above : H() * k - tall}px;width:${wide}px;height:${tall}px`;
    sheet.append(ta);
    editing = ta;
    ta.addEventListener('input', () => { setWords(it, ta.value); paint(); });
    ta.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') { closeEditor(); cv.focus(); } });
    ta.addEventListener('blur', closeEditor);
    ta.focus();
  }
  function closeEditor() { if (!editing) return; const e = editing; editing = null; e.remove(); done(); }

  /* ---------------------------------------------------------------- PAGE STRIP */
  const thumbs = [];
  function thumb(i) { const c = thumbs[i]; if (c && mag().pages[i]) { const keep = new Set(over); draw(c.getContext('2d', { willReadFrequently: true }), mag().pages[i], c.width); over = keep; } }
  let stripT = 0;
  function strip() {
    if (!on) return;
    stripEl.textContent = '';
    thumbs.length = 0;
    mag().pages.forEach((p, i) => {
      const b = btn('', () => go(i), 'mag-thumb', 'Page ' + (i + 1) + ', ' + nameOf(p.layout)), c = el('canvas');
      c.width = 104; c.height = Math.round(104 * ratio());
      b.setAttribute('aria-pressed', i === mag().cur);
      b.append(c, el('span', '', String(i + 1)));
      thumbs.push(c);
      stripEl.append(b);
    });
    stripEl.append(btn('+ Page', () => { const n = mag().cur + 1; mag().pages.splice(n, 0, newPage('opener', n)); go(n); done(); }, 'btn small', 'Add a page after this one'));
    const cur = stripEl.children[mag().cur];
    if (cur) stripEl.scrollLeft = cur.offsetLeft - stripEl.clientWidth / 2;
    clearTimeout(stripT);
    stripT = setTimeout(() => thumbs.forEach((c, i) => thumb(i)), 30);
  }
  function go(i) { if (i < 0 || i >= mag().pages.length) return; closeEditor(); mag().cur = i; sel = null; paint(); panel(); strip(); }

  /* ---------------------------------------------------------------- PANEL */
  const LABEL = { masthead: 'Magazine name', issue: 'Issue and date', price: 'Price', strap: 'Slogan', headline: 'Headline', deck: 'Summary', kicker: 'Small heading', l0: 'Cover line 1', l1: 'Cover line 2', l2: 'Cover line 3', l3: 'Cover line 4', body: 'Story', quote: 'Quote', byline: 'Credit', caption: 'Caption', steps: 'Steps', folio: 'Page number', mark: 'Mark', mark2: 'Mark', declare: 'Big statement', now: 'Now', then: 'Soon', pledge: 'Pledge' };
  ['time', 'vow', 'goal', 'voice', 'who', 'mark'].forEach((k, n) => { for (let i = 0; i < 5; i++) LABEL[k + i] = ['Date', 'Promise', 'Demand', 'Voice', 'Name', 'Number'][n] + ' ' + (i + 1); });
  const KIND = { rect: 'Box', round: 'Rounded box', circle: 'Circle', burst: 'Sticker', star: 'Star', fade: 'Dark fade', rays: 'Sun rays', ring: 'Ring', hill: 'Hill', arch: 'Arch', barcode: 'Barcode' };
  Object.keys(ART.SHAPES).forEach(k => { if (!KIND[k]) KIND[k] = k[0].toUpperCase() + k.slice(1); });
  const label = (it) => it.type === 'photo' ? 'Picture' + (/^p[1-9]$/.test(it.key) ? ' ' + (+it.key[1] + 1) : '') : it.type === 'toc' ? 'Contents list' : it.type === 'shape' ? (it.kind === 'clip' ? it.art : it.name || KIND[it.kind] || (ART.isPath(it.kind) ? 'Drawing' : 'Shape')) : it.wa && !LABEL[it.key] ? 'Word art' : LABEL[it.key] || 'Text';
  function removeItem(it) { page().edited = true; page().items = page().items.filter(i => i !== it); sel = null; done(); }
  function addItem(o) { const it = Object.assign({ id: uid(), own: true, key: 'x' + uid(), x: 25, y: H() * 0.35, w: 50 }, o); page().items.push(it); page().edited = true; sel = it.id; done(); return it; }
  const slider = (text, a, b, step, get, set) => {
    const id = 'mag-' + text.toLowerCase().replace(/[^a-z]+/g, '-'), d = el('div', 'ctl'), t = el('div', 'ctl-top'), l = el('label', '', text), v = el('span', 'val', String(+(+get()).toFixed(2))), i = el('input', 'slider');
    l.htmlFor = i.id = id; i.type = 'range'; i.min = a; i.max = b; i.step = step; i.value = get();
    i.addEventListener('input', () => { set(+i.value); v.textContent = String(+(+i.value).toFixed(2)); paint(); });
    i.addEventListener('change', () => { strip(); api.commitSoon(); });
    t.append(l, v); d.append(t, i);
    return d;
  };
  const select = (text, opts, get, set) => { const l = el('label', 'fld', text), s = el('select', 'field'); opts.forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.append(o); }); s.value = get(); s.addEventListener('change', () => { set(s.value); done(); }); l.append(s); return l; };
  const COLORS = [['auto', 'Best to read'], ['ink', 'Text colour'], ['paper', 'Paper colour'], ['accent', 'Main colour'], ['accent2', 'Second colour'], ['custom', 'Pick one']];
  function colorPick(text, it, k, extra = []) {
    const d = el('div', 'pair'), list = [...extra, ...COLORS.filter(c => c[0] !== 'auto' || k === 'color' && it.type === 'text')], cur = it[k] || extra[0] && extra[0][0] || 'ink', named = list.some(c => c[0] === cur);
    d.append(select(text, cur === 'white' ? [['white', 'Light'], ...list] : list, () => named || cur === 'white' ? cur : 'custom', v => { it[k] = v === 'custom' ? color(cur === 'auto' || cur === 'none' ? 'accent' : cur) : v; }));
    if (!named && cur !== 'white') { const l = el('label', 'fld', 'Colour'), i = el('input'); i.type = 'color'; i.value = cur; i.addEventListener('input', () => { it[k] = i.value; paint(); }); i.addEventListener('change', done); l.append(i); d.append(l); }
    return d;
  }
  function selPanel(it) {
    const box = $('magSel');
    box.textContent = '';
    $('magSelSec').classList.toggle('hidden', !it);
    if (!it) return;
    $('magSelName').textContent = label(it);
    const row = (...c) => { const r = el('div', 'row'); r.append(...c); return r; };
    if (it.type === 'text' || it.text !== undefined) {
      if (it.key !== 'folio') { const l = el('label', 'fld', 'Words'), ta = el('textarea', 'field'); ta.rows = it.h ? 7 : 2; ta.value = rawWords(it); ta.addEventListener('input', () => { setWords(it, ta.value); paint(); }); ta.addEventListener('change', () => { strip(); api.commitSoon(); }); l.append(ta); box.append(l); }
      if (it.sub) box.append(el('p', 'hint', 'The first line is big. Lines after it are small.'));
      if (it.key === 'body' || it.key === 'steps') box.append(el('p', 'hint', 'Start a line with # to make it a heading.'));
    }
    if (it.type === 'text') {
      box.append(select('Word art', [['', 'Plain words'], ...ART.names().map(n => [n, n])], () => it.wa || '', v => { if (v) it.wa = v; else delete it.wa; }));
      box.append(select('Font', [['head', 'Headline font'], ['body', 'Reading font'], ...Object.keys(D.FONTS).map(f => [f, f])], () => it.font, v => { it.font = v; }));
      const more = document.createElement('button'); more.type = 'button'; more.className = 'btn block'; more.textContent = 'More fonts (public library)';
      more.addEventListener('click', () => window.fonts.pick((f) => { if (!D.FONTS[f]) D.FONTS[f] = { css: 'sans-serif', w: [400, 700] }; it.font = f; rebuildAll(); done(); }));
      box.append(more);
      const al = el('div', 'chips'); al.setAttribute('role', 'group'); al.setAttribute('aria-label', 'Line up');
      [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']].forEach(([v, t]) => { const b = btn(t, () => { it.align = v; done(); }); b.setAttribute('aria-pressed', (it.align || 'left') === v); al.append(b); });
      [['caps', 'Capitals'], ['italic', 'Italic'], ['fit', 'Fill the width'], ['drop', 'Big first letter']].forEach(([k, t]) => { if (k === 'drop' && !it.h) return; const b = btn(t, () => { it[k] = !it[k]; done(); }); b.setAttribute('aria-pressed', !!it[k]); al.append(b); });
      box.append(al, slider('Size', 1, 60, 0.1, () => it.size, v => { it.size = v; }), slider('Line spacing', 0.7, 2.2, 0.01, () => it.lead || 1.2, v => { it.lead = v; }), slider('Letter spacing', -0.08, 0.5, 0.01, () => it.track || 0, v => { it.track = v; }));
      if (it.h) box.append(slider('Columns', 1, 4, 1, () => it.cols || 1, v => { it.cols = v; }));
      box.append(colorPick('Words', it, 'color'), colorPick('Strip behind', it, 'box', [['none', 'None']]));
    }
    if (it.type === 'photo') {
      const own = page().pics[it.key] || {}, set = (k, v) => { const p = picFor(it, page()); page().pics[it.key] = { pic: own.pic, zoom: p.zoom, px: p.px, py: p.py, ...page().pics[it.key], [k]: v }; }, cur = picFor(it, page());
      box.append(select('Picture', [['', 'Choose for me'], ['edit', 'The photo you are editing'], ...[...pics].map(([id, p]) => [id, p.name])], () => own.pic || '', v => { page().pics[it.key] = v ? { fx: own.fx, pic: v } : { fx: own.fx }; }), btn('Add a picture from this device', () => { $('magFile').dataset.slot = it.key; $('magFile').click(); }),
        slider('Zoom', 1, 5, 0.01, () => cur.zoom, v => set('zoom', v)), slider('Slide across', -1, 1, 0.01, () => cur.px, v => set('px', v)), slider('Slide up or down', -1, 1, 0.01, () => cur.py, v => set('py', v)),
        select('Look', [['none', 'As it is'], ['mono', 'Black and white'], ['duo', 'Two colours'], ['warm', 'Warm'], ['faded', 'Faded print'], ['dark', 'Darker'], ['light', 'Lighter']], () => cur.fx, v => set('fx', v)),
        select('Shape', [...(ART.isPath(it.shape) ? [['cut', 'Cut-out (drawn for this cover)']] : []), ['rect', 'Rectangle'], ['round', 'Rounded'], ['circle', 'Circle'], ['arch', 'Arch'], ['burst', 'Sticker'], ['star', 'Star'], ...['cusp', 'half', 'diamond', 'hex', 'octagon', 'heart', 'blob', 'stamp', 'cloud', 'shield', 'paisley', 'torn', 'scallop', 'seal', 'pill', 'speech'].map(k => [k, KIND[k] || k[0].toUpperCase() + k.slice(1)])], () => ART.isPath(it.shape) ? 'cut' : it.shape || 'rect', v => { if (v !== 'cut') it.shape = v; }));
    }
    if (it.type === 'shape' && it.kind !== 'barcode') { if (it.kind !== 'fade') box.append(colorPick('Colour', it, 'color')); box.append(slider('Strength', 0, 100, 1, () => it.alpha ?? 100, v => { it.alpha = v; }));
      if (it.kind === 'clip') box.append(select('Mix with what is under it', [['', 'Cover it'], ['multiply', 'Multiply (darken)'], ['screen', 'Screen (lighten)'], ['overlay', 'Overlay'], ['soft-light', 'Soft light'], ['color', 'Tint its colour'], ['difference', 'Difference']], () => it.blend || '', v => { if (v) it.blend = v; else delete it.blend; })); }
    if (it.type === 'shape' && it.kind === 'barcode') box.append(el('p', 'hint', 'This barcode is only a drawing. It will not scan.'));
    box.append(slider('Turn', -180, 180, 0.5, () => it.rot || 0, v => { it.rot = v; }));
    const extra = el('details', 'mag-group'), more = el('div', 'stack'), own = (text, k, a, b, step, usual = 0) => slider(text, a, b, step, () => it[k] ?? usual, v => { it[k] = v; });
    extra.open = moreOpen; extra.addEventListener('toggle', () => { moreOpen = extra.open; });
    extra.append(el('summary', '', 'More sliders'), more);
    if (it.type !== 'shape') more.append(own('Opacity', 'opacity', 0, 100, 1, 100));
    more.append(own('Move across', 'x', -20, 100, 0.2), own('Move up or down', 'y', -10, Math.round(H()), 0.2), own('Width', 'w', 2, 130, 0.2));
    if (it.h) more.append(own('Height', 'h', 0.4, Math.round(H() * 1.2), 0.2));
    if (it.type === 'text') more.append(own('Outline', 'stroke', 0, 12, 0.2), own('Shadow softness', 'glow', 0, 100, 1), own('Shadow distance', 'lift', 0, 100, 1));
    if (it.type === 'photo') more.append(own('Brightness', 'bright', -100, 100, 1), own('Contrast', 'contrast', -100, 100, 1), own('Colour strength', 'colour', -100, 100, 1), own('Warmth', 'warm', -100, 100, 1), own('Faded print', 'fade', 0, 100, 1), own('Black and white', 'mono', 0, 100, 1), own('Tint', 'tint', 0, 100, 1), own('Soft focus', 'blur', 0, 100, 1), own('Rounded corners', 'radius', 0, 100, 1, looks.L().round), own('White edge', 'border', 0, 6, 0.1));
    box.append(extra);
    const mv = (d) => { const l = page().items, i = l.indexOf(it), j = clamp(i + d, 0, l.length - 1); l.splice(i, 1); l.splice(j, 0, it); done(); };
    box.append(row(btn('Forward', () => mv(1), 'btn small', 'Bring forward'), btn('Back', () => mv(-1), 'btn small', 'Send back'), btn('Copy', () => { const c = copy(it); if (c.type === 'text') c.text = rawWords(it); if (page().pics[it.key]) { c.key = 'x' + uid(); page().pics[c.key] = copy(page().pics[it.key]); } addItem({ ...c, id: uid(), own: true, key: c.type === 'photo' ? c.key : undefined, x: c.x + 3, y: c.y + 3 }); }), btn('Delete', () => removeItem(it)), btn('Done', () => { sel = null; panel(); marks(); })));
  }
  let shown = '';
  function panel() {
    if (!on) return;
    const m = mag(), pg = page();
    selPanel(item());
    if (zine) zine.panel();
    const list = $('magItems');
    list.textContent = '';
    pg.items.slice().reverse().forEach(it => { if (it.kind === 'fade') return; const li = el('li', 'item' + (it.id === sel ? ' on' : '')), words = it.type === 'text' ? wordsOf(it, pg).replace(/\n/g, ' ').slice(0, 30) : '', b = btn(label(it) + (words ? ': ' + words : ''), () => { sel = it.id === sel ? null : it.id; panel(); marks(); if (sel) $('magSelSec').scrollIntoView({ block: 'nearest' }); }, 'pick'); b.setAttribute('aria-pressed', it.id === sel); li.append(b, btn('Delete', () => removeItem(it), 'btn small', 'Delete ' + label(it).toLowerCase())); list.append(li); });
    document.querySelectorAll('[data-mag-pal]').forEach(b => b.setAttribute('aria-pressed', D.PALETTES[b.dataset.magPal].slice(1).join() === m.colors.join()));
    document.querySelectorAll('[data-mag-pair]').forEach(b => b.setAttribute('aria-pressed', D.PAIRS[b.dataset.magPair][1] === m.head && D.PAIRS[b.dataset.magPair][2] === m.body));
    document.querySelectorAll('[data-mag-topic]').forEach(b => b.setAttribute('aria-pressed', b.dataset.magTopic === m.topic));
    ['Paper', 'Ink', 'Accent', 'Accent2'].forEach((k, i) => { $('mag' + k).value = m.colors[i]; });
    $('magSize').value = m.size;
    $('magPos').textContent = 'Page ' + (m.cur + 1) + ' of ' + m.pages.length;
    $('magDelPage').disabled = m.pages.length < 2; $('magUp').disabled = m.cur === 0; $('magDown').disabled = m.cur === m.pages.length - 1;
    looks.panel([m.cur, m.words.masthead, m.size, m.topic, pg.layout, live && live.stamp].join());
    const fresh = browse.panel();
    const key = [m.colors, m.head, m.body, m.size, m.topic, m.words.masthead, m.cur, live && live.stamp, JSON.stringify({ ...m.look, fx: 0, fxAmt: 0, fxOn: 0 })].join();
    if (fresh || key !== shown) { shown = key; layoutThumbs(); }
    document.querySelectorAll('[data-mag-layout]').forEach(b => b.setAttribute('aria-pressed', b.dataset.magLayout === pg.layout));
  }
  // Small previews of every layout, drawn with your own words, colours and photo
  let lt = 0;
  function layoutThumbs() {
    clearTimeout(lt);
    lt = setTimeout(() => {
      const todo = [...document.querySelectorAll('[data-mag-layout]')].filter(b => !b.closest('details:not([open])')), at = mag().cur;
      const next = () => {
        const b = todo.shift();
        if (!b || !on || mag().cur !== at) return;
        const c = b.querySelector('canvas'), base = page(), keep = new Set(over);
        c.width = 150; c.height = Math.round(150 * ratio());
        const p = build({ ...base, words: { ...base.words }, items: [] }, b.dataset.magLayout);
        noFx = true; draw(c.getContext('2d', { willReadFrequently: true }), p, 150); noFx = false;
        over = keep;
        setTimeout(next, 0);
      };
      next();
    }, 120);
  }

  /* One-time controls */
  const chip = (box, text, fn, data) => { const b = btn(text, fn); if (data) b.dataset[data[0]] = data[1]; $(box).append(b); return b; };
  Object.keys(D.TOPICS).forEach(t => chip(D.TOPICS[t].big ? 'magBig' : 'magTopics', t, async () => { await loadFonts(); start(t, ISSUE(t).slice(0, Math.max(1, mag().pages.length))); go(0); done(); api.showToast(t + ' idea ready'); }, ['magTopic', t]));
  $('magIssue').addEventListener('click', async () => { await loadFonts(); start(mag().topic, ISSUE(mag().topic), true); go(0); done(); api.showToast('A 12 page magazine is ready. Change any words you like.'); });
  $('magSurprise').addEventListener('click', async () => {
    await loadFonts();
    const r = (l) => l[Math.floor(Math.random() * l.length)], n = mag().pages.length, t = r(Object.keys(D.TOPICS).filter(k => k !== mag().topic)), pal = r(D.PALETTES), pr = r(D.PAIRS);
    start(t, [r(Object.keys(D.COVERS)), ...ISSUE(t).slice(1, n)]);
    mag().colors = pal.slice(1); mag().head = pr[1]; mag().body = pr[2];
    rebuildAll(); go(0); done();
  });
  $('magArrange').addEventListener('click', () => { arrange(page()); page().edited = true; done(); api.showToast('Arranged. Undo if you liked it better before.'); });
  $('magReset').addEventListener('click', () => { page().items = page().items.filter(i => i.own); build(page(), page().layout); done(); });
  const browse = window.StudioMagazineBrowse({ D, FX, el, btn, $, mag, page, ratio, shot, loadFonts, picture: () => { const id = (mag().pool || []).find(q => pics.has(q)); return id ? pics.get(id).img : live; },
    use: async (key, own) => {
      if (own) { await loadFonts([own.head, own.body]); mag().colors = own.pal.slice(); mag().head = own.head; mag().body = own.body; }
      build(page(), key); sel = null;
      if (own) mag().pages.forEach(p => { if (p !== page() && !p.edited) build(p, p.layout); });
      done();
    },
    // Moving the strength slider only repaints; letting go records it
    setFx: (change, moving) => { mag().look = Object.assign({}, mag().look, change); if (moving) paint(); else done(); } });
  D.PALETTES.forEach((p, i) => { const b = chip('magPals', '', () => { mag().colors = p.slice(1); done(); }, ['magPal', i]); b.classList.add('mag-pal'); b.setAttribute('aria-label', p[0] + ' colours'); b.title = p[0]; p.slice(1).forEach(c => { const s = el('i'); s.style.background = c; b.append(s); }); });
  D.PAIRS.forEach((p, i) => { const b = chip('magPairs', p[0], () => { mag().head = p[1]; mag().body = p[2]; rebuildAll(); done(); }, ['magPair', i]); b.style.fontFamily = `"${p[1]}", ${D.FONTS[p[1]].css}`; });
  ['Paper', 'Ink', 'Accent', 'Accent2'].forEach((k, i) => { $('mag' + k).addEventListener('input', (e) => { mag().colors[i] = e.target.value; paint(); }); $('mag' + k).addEventListener('change', done); });
  D.SIZES.forEach(([n], i) => { const o = el('option', '', n); o.value = i; $('magSize').append(o); });
  $('magSize').addEventListener('change', (e) => { mag().size = +e.target.value; rebuildAll(); done(); });
  $('magGuides').addEventListener('change', marks);
  $('magUp').addEventListener('click', () => { const p = mag().pages, i = mag().cur; [p[i - 1], p[i]] = [p[i], p[i - 1]]; mag().cur--; done(); });
  $('magDown').addEventListener('click', () => { const p = mag().pages, i = mag().cur; [p[i + 1], p[i]] = [p[i], p[i + 1]]; mag().cur++; done(); });
  $('magDup').addEventListener('click', () => { const c = copy(page()); c.id = uid(); c.items.forEach(i => { i.id = uid(); }); mag().pages.splice(++mag().cur, 0, c); sel = null; done(); });
  $('magDelPage').addEventListener('click', () => { mag().pages.splice(mag().cur, 1); mag().cur = Math.min(mag().cur, mag().pages.length - 1); sel = null; done(); });
  const ADD = {
    Headline: () => addItem({ type: 'text', text: 'New headline', font: 'head', size: 9, lead: 1, color: 'auto' }), Text: () => addItem({ type: 'text', text: 'Write something here.', font: 'body', size: 3, lead: 1.4, color: 'auto' }),
    Columns: () => addItem({ type: 'text', text: page().words.body || D.words(mag().topic, 'opener').body, font: 'body', size: 2.4, lead: 1.45, cols: 2, gap: 5, drop: true, x: 10, w: 80, h: 50 }), Quote: () => addItem({ type: 'text', text: '“' + (page().words.quote || D.TOPICS[mag().topic].quote) + '”', font: 'head', size: 6, lead: 1.12, color: 'accent' }),
    Label: () => addItem({ type: 'text', text: 'Look inside', font: 'head', size: 5, lead: 1.1, color: 'paper', box: 'accent', w: 40, rot: -4 }), Picture: () => addItem({ type: 'photo', h: 40 }), Sticker: () => addItem({ type: 'shape', kind: 'burst', w: 26, h: 26, color: 'accent', text: 'New', textColor: 'paper', rot: -10 }),
    Box: () => addItem({ type: 'shape', kind: 'rect', h: 25, color: 'accent2' }), Circle: () => addItem({ type: 'shape', kind: 'circle', w: 30, h: 30, color: 'accent' }), Star: () => addItem({ type: 'shape', kind: 'star', w: 24, h: 24, color: 'accent2' }), Line: () => addItem({ type: 'shape', kind: 'rect', h: 0.5, color: 'ink' }), Barcode: () => addItem({ type: 'shape', kind: 'barcode', x: 78, y: H() - 16, w: 17, h: 10.5, color: 'ink' }), 'Dark fade': () => { addItem({ type: 'shape', kind: 'fade', dir: 'up', x: 0, y: H() * 0.6, w: 100, h: H() * 0.4, color: 'ink', alpha: 70 }); const l = page().items, f = l.pop(), i = l.findIndex(q => q.type === 'text'); l.splice(i < 0 ? l.length : i, 0, f); done(); }
  };
  Object.keys(ADD).forEach(k => chip('magAdd', k, ADD[k]));
  if (window.StudioMagazineShelves) window.StudioMagazineShelves({ ART, el, btn, $, mag, color, loadFont, item, addItem, done, H, page, toast: api.showToast, on: () => on });

  async function addPictures(files, slot) {
    let n = 0;
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      try {
        const bmp = await createImageBitmap(f), k = Math.min(1, 3000 / Math.max(bmp.width, bmp.height)), c = el('canvas'), id = uid();
        c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
        c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
        pics.set(id, { name: f.name, img: c });
        mag().pool.push(id);
        if (slot && !n) page().pics[slot] = { pic: id };
        n++;
      } catch (err) { api.showToast(f.name + ' could not be opened'); }
    }
    if (n) { shown = ''; done(); api.showToast(n === 1 ? 'Picture added' : n + ' pictures added and shared out over the pages'); }
  }
  $('magPictures').addEventListener('click', () => { delete $('magFile').dataset.slot; $('magFile').click(); });
  $('magFile').addEventListener('change', (e) => { addPictures([...e.target.files], e.target.dataset.slot); e.target.value = ''; });
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(t => wrap.addEventListener(t, (ev) => {
    ev.preventDefault(); ev.stopPropagation();
    if (t !== 'drop') return;
    const it = hit(toPage(ev));
    addPictures([...ev.dataTransfer.files], it && it.type === 'photo' ? it.key : null);
  }));

  /* ---------------------------------------------------------------- OTHER SHAPES (magsocial.js) */
  // Runs fn as though the page were h / w tall
  function atShape(r, fn) { const keep = shape, was = over; shape = r; over = new Set(); try { return fn(); } finally { shape = keep; over = was; } }
  // Which boxes of words overlap, and whether any leaves the page or overflows
  function wordFaults(p) {
    const boxes = p.items.filter(i => i.type === 'text' || i.type === 'toc').map(i => { let { x, y, w } = i, h = i.type === 'toc' ? i.h : heightOf(i, p); if (Math.abs(i.rot || 0) === 90) { const cx = x + w / 2, cy = y + h / 2; [w, h] = [h, w]; x = cx - w / 2; y = cy - h / 2; } return { key: i.key, x, y, w, h }; });
    const out = p.items.filter(i => over.has(i.id)).map(i => 'full ' + i.key);
    boxes.forEach((a, i) => {
      if (a.y < -1.5 || a.y + a.h > H() + 1) out.push('off ' + a.key);
      boxes.slice(i + 1).forEach(b => { if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1) out.push(a.key + '+' + b.key); });
    });
    return out;
  }
  // The page shown whole, centred on its own paper colour
  function fitted(c, pg) {
    const x = c.getContext('2d', { willReadFrequently: true }), r = ratio(), h = Math.min(c.height * 0.94, c.width * 0.94 * r), one = el('canvas');
    one.height = Math.max(1, Math.round(h)); one.width = Math.max(1, Math.round(h / r));
    draw(one.getContext('2d', { willReadFrequently: true }), pg, one.width);
    x.fillStyle = color(pg.bg || 'paper'); x.fillRect(0, 0, c.width, c.height);
    // A soft edge so the page reads as a sheet even when the two colours match
    x.save(); x.shadowColor = 'rgba(0,0,0,.32)'; x.shadowBlur = c.width * 0.025; x.shadowOffsetY = c.width * 0.008;
    x.drawImage(one, Math.round((c.width - one.width) / 2), Math.round((c.height - one.height) / 2));
    x.restore();
    return 'Shown whole';
  }
  // Wide shapes: the page's picture on the left, its words set again on the right
  function wide(c, pg) {
    return atShape(c.height / c.width, () => {
      const tall = H(), photo = pg.items.find(i => i.type === 'photo'), pw = photo ? Math.min(52, Math.max(38, tall * 1.1)) : 0, x = pw + 4, w = 100 - pw - 8;
      const p = { id: 'wide', layout: pg.layout, n: pg.n, bg: pg.bg, words: { ...pg.words }, pics: { ...pg.pics }, plain: pg.plain, items: [] };
      if (photo) p.items.push({ ...photo, x: 0, y: 0, w: pw, h: tall, rot: 0, id: photo.id });
      const has = (k) => String(wordsOf({ type: 'text', key: k }, p) || '').trim();
      const parts = [['masthead', 0.075, 'head'], ['headline', 0.17, 'head'], ['deck', 0.062, 'body']].filter(([k]) => has(k));
      let k = 1;
      for (let n = 0; n < 40; n++) {
        const texts = parts.map(([key, s, font]) => wholeWords({ id: 'w-' + key, type: 'text', key, x, y: 0, w, font, size: Math.min(s * tall, w * 0.2) * k, lead: font === 'body' ? 1.32 : 1.04, color: 'auto' }, p));
        const high = texts.map(t => heightOf(t, p)), gap = tall * 0.045, all = high.reduce((a, b) => a + b, 0) + gap * Math.max(0, texts.length - 1);
        if (all > tall * 0.86) { k *= 0.94; continue; }
        let y = (tall - all) / 2;
        texts.forEach((t, i) => { t.y = y; y += high[i] + gap; });
        p.items.push(...texts);
        break;
      }
      draw(c.getContext('2d', { willReadFrequently: true }), p, c.width);
      return 'Set side by side';
    });
  }
  function renderShape(c, pg, mode, sharp) {
    const keep = live, r = c.height / c.width;
    if (sharp) live = api.grabPhoto(Math.min(4096, Math.max(c.width, c.height)));
    try {
      if (mode === 'fit') return fitted(c, pg);
      if (r < 0.95) return wide(c, pg);
      if (Math.abs(r - ratio()) < 0.01) { draw(c.getContext('2d', { willReadFrequently: true }), pg, c.width); return 'Your page as it is'; }
      if (!pg.edited && !pg.items.some(i => i.own)) {
        // Boxes that already overlap on your page (a date beside a price) may go on doing so
        const scratch = el('canvas'); scratch.width = 120; scratch.height = Math.round(120 * ratio());
        draw(scratch.getContext('2d', { willReadFrequently: true }), pg, 120);
        const usual = new Set(wordFaults(pg)), done = atShape(r, () => {
          const p = build({ ...pg, words: { ...pg.words }, items: [] }, pg.layout);
          if (pg.layout === 'classic') arrange(p);
          draw(c.getContext('2d', { willReadFrequently: true }), p, c.width);
          return wordFaults(p).every(f => usual.has(f));
        });
        if (done) return 'Laid out again for this shape';
      }
      return fitted(c, pg);
    } finally { live = keep; }
  }

  /* ---------------------------------------------------------------- SAVING */
  const fileName = () => (mag().words.masthead || 'magazine').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'magazine';
  // Encoded straight away: the browser's background encoder can leave each page waiting several seconds
  const bytes = async (c, type, q) => {
    const url = c.toDataURL(type, q);
    if (url.length < 100) throw new Error('The page is too large for this device');
    const bin = atob(url.slice(url.indexOf(',') + 1)), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };
  async function renderPages(list, type, each, wide) {
    const W = wide || +$('magQuality').value, keep = live, c = el('canvas');
    await loadFonts();
    live = api.grabPhoto(Math.min(4096, Math.round(W * ratio())));
    c.width = W; c.height = Math.round(W * ratio());
    const x = c.getContext('2d', { willReadFrequently: true });
    try {
      for (let i = 0; i < list.length; i++) {
        $(wide ? 'zineStatus' : 'magStatus').textContent = 'Saving page ' + (i + 1) + ' of ' + list.length + '…';
        await new Promise(r => setTimeout(r, 0));
        tocAt = [];
        draw(x, list[i], W);
        const links = tocAt;
        await each(await bytes(c, type, wide ? 0.86 : 0.92), i, c, links);
      }
    } finally { live = keep; }
  }
  // A PDF with one full-page picture per page
  function pdf(imgs, w, h, paper) {
    const enc = new TextEncoder(), parts = [], at = [], [name, r, mm] = D.SIZES[mag().size], pw = (paper ? paper[0] : mm / 25.4 * 72).toFixed(2), ph = (paper ? paper[1] : mm * r / 25.4 * 72).toFixed(2);
    let n = 0;
    const put = (d) => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); n += b.length; }, obj = (i, d) => { at[i] = n; put(i + ' 0 obj\n'); [].concat(d).forEach(put); put('\nendobj\n'); };
    put('%PDF-1.4\n%\u00e2\u00e3\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, `<< /Type /Pages /Count ${imgs.length} /Kids [${imgs.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}] >>`);
    imgs.forEach((im, i) => {
      const o = 3 + i * 3, s = `q ${pw} 0 0 ${ph} 0 0 cm /I Do Q`;
      obj(o, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /I ${o + 2} 0 R >> >> /Contents ${o + 1} 0 R >>`);
      obj(o + 1, `<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
      obj(o + 2, [`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.length} >>\nstream\n`, im, '\nendstream']);
    });
    const start = n, count = 3 + imgs.length * 3;
    put(`xref\n0 ${count}\n0000000000 65535 f \n` + Array.from({ length: count - 1 }, (_, i) => String(at[i + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  async function save(kind) {
    const bs = ['magPDF', 'magPNG', 'magZIP'].map($);
    closeEditor();
    bs.forEach(b => { b.disabled = true; });
    try {
      const all = mag().pages, imgs = [];
      let w = 0, h = 0;
      await renderPages(kind === 'png' ? [page()] : all, kind === 'pdf' ? 'image/jpeg' : 'image/png', (b, i, c) => { imgs.push(b); w = c.width; h = c.height; });
      if (kind === 'pdf') api.downloadBlob(pdf(imgs, w, h), fileName() + '.pdf');
      else if (kind === 'png') api.downloadBlob(new Blob([imgs[0]], { type: 'image/png' }), fileName() + '-page-' + (mag().cur + 1) + '.png');
      else api.downloadBlob(api.buildZip(imgs.map((data, i) => ({ name: fileName() + '-page-' + String(i + 1).padStart(2, '0') + '.png', data }))), fileName() + '.zip');
      $('magStatus').textContent = 'Saved.';
    } catch (err) { $('magStatus').textContent = 'Could not save: ' + ((err && err.message) || err); }
    bs.forEach(b => { b.disabled = false; });
  }
  $('magPDF').addEventListener('click', () => save('pdf'));
  $('magPNG').addEventListener('click', () => save('png'));
  $('magZIP').addEventListener('click', () => save('zip'));
  const collage = window.StudioCollage.maker({ el, btn, ART, loadFonts, bytes, downloadBlob: api.downloadBlob,
    current: () => api.grabPhoto(2600), pictures: () => (mag().pool || []).filter(id => pics.has(id)).map(id => [id, pics.get(id).img]),
    // The finished collage goes onto the page as one picture, at its own shape
    addToPage: (canvas, aspect) => {
      const id = uid(), key = 'x' + uid(), w = Math.min(88, (H() - 12) / aspect);
      pics.set(id, { name: 'Collage', img: canvas });
      page().pics[key] = { pic: id };
      addItem({ type: 'photo', key, x: (100 - w) / 2, y: (H() - w * aspect) / 2, w, h: w * aspect });
    } });
  $('magCollageBtn').addEventListener('click', () => collage.open());
  window.StudioMagazineSocial({ el, btn, $, mag, page, loadFonts, render: renderShape, bytes, fileName, downloadBlob: api.downloadBlob, buildZip: api.buildZip });

  /* ---------------------------------------------------------------- THEMES AND SLIDERS (maglooks.js) */
  $('magSel').addEventListener('input', () => { page().edited = true; });
  $('magSel').addEventListener('change', () => { page().edited = true; });
  // Draws the page you are on as it would look in a theme, without changing anything
  const coverAt = () => mag().pages.findIndex(p => D.COVERS[p.layout]);
  function preview(canvas, theme, format) {
    const m = mag(), keep = { colors: m.colors, head: m.head, body: m.body, look: m.look }, was = over, pg = format && m.pages[coverAt()] || page();
    over = new Set();
    Object.assign(m, theme);
    try { draw(canvas.getContext('2d', { willReadFrequently: true }), build({ ...pg, words: { ...pg.words }, items: [] }, format || pg.layout), canvas.width); }
    finally { Object.assign(m, keep); over = was; }
  }
  // One layout drawn with this magazine's words and pictures. `style` may carry other colours and type.
  function shot(canvas, key, style, words, then) {
    const m = mag(), keep = { colors: m.colors, head: m.head, body: m.body, topic: m.topic, look: m.look }, was = over, cover = !!D.COVERS[key];
    const from = m.pages.find(p => !!D.COVERS[p.layout] === cover) || page();
    over = new Set();
    Object.assign(m, style);
    try {
      const pg = build({ ...from, layout: key, words: words ? {} : { ...from.words }, items: [], art: null }, key);
      noFx = !(style && style.look && style.look.fx);
      draw(canvas.getContext('2d', { willReadFrequently: true }), pg, canvas.width);
      noFx = false;
      if (then) then(pg);
      pg.items.forEach(i => { if (i.type === 'text' && !i.h) i.tall = heightOf(i, pg); });
      return { items: pg.items, empty: pg.items.filter(i => i.type === 'text' && !String(wordsOf(i, pg) || '').trim()).map(i => i.key), lost: pg.items.filter(i => over.has(i.id)), sizes: pg.items.filter(i => i.type === 'text').map(i => [i.key, layoutText(i, pg).size]) };
    } finally { Object.assign(m, keep); over = was; }
  }
  // Gives the cover a theme's layout, unless you have moved things on it yourself
  function cover(format) {
    const i = coverAt();
    if (i < 0) return true;
    const pg = mag().pages[i];
    if (format && pg.edited) return false;
    if (format) build(pg, format);
    if (i !== mag().cur) go(i);
    return true;
  }
  // What is wrong on any page, in words
  function check() {
    const found = mag().pages.map((p, i) => overflows(p) ? i + 1 : 0).filter(Boolean);
    return found.length ? 'Some words do not fit on page ' + found.join(', ') + '. Make the box bigger or the text shorter.' : 'All ' + mag().pages.length + (mag().pages.length === 1 ? ' page' : ' pages') + ': every word fits its box.';
  }
  guide = window.StudioMagazineGuide({ el, btn, $, mag, paint, done, box: $('magGuide'), check,
    cover: () => cover(), find: (layout) => { const i = mag().pages.findIndex(p => p.layout === layout); if (i >= 0) go(i); else { build(page(), layout); done(); } },
    save: () => { const s = $('magSaveSec'); s.open = true; s.scrollIntoView({ block: 'nearest' }); $('magPDF').focus(); } });
  looks = window.StudioMagazineLooks({ D, mag, el, btn, $, loadFonts, preview, paint, done, ratio, on: () => on, cover, toast: api.showToast,
    // Pages you have not moved anything on are laid out again, so bigger words still fit
    reflow: () => mag().pages.forEach(p => { if (!p.edited) build(p, p.layout); }) });

  /* ---------------------------------------------------------------- WEB ZINE (zine.js) */
  // The words of a page in reading order, for reading aloud and for people who cannot see the picture
  const pageWords = (pg) => pg.items.filter(i => i.type === 'toc' || i.type === 'text' && !['folio', 'mark', 'price'].includes(i.key) || i.text && i.type === 'shape').sort((a, b) => (a.key === 'body') - (b.key === 'body') || a.y - b.y || a.x - b.x)
    .flatMap(i => i.type === 'toc' ? tocRows(pg).map(([n, t, d]) => ({ t: n + '. ' + t + (d ? '. ' + d : '') })) : wordsOf(i.type === 'shape' ? { text: i.text } : { ...i, caps: false, stack: false }, pg).split(i.key === 'body' || i.key === 'steps' ? '\n' : '\u0000').map(t => ({ h: i.key === 'headline' || t.startsWith('# '), t: t.replace(/^# /, '').replace(/\s*\n\s*/g, i.key === 'headline' ? ' ' : '. ').replace(/([.!?,])\. /g, '$1 ').trim() }))).filter(q => q.t);
  function overflows(pg) {
    const c = el('canvas'), keep = over;
    c.width = 200; c.height = Math.round(200 * ratio()); over = new Set();
    draw(c.getContext('2d', { willReadFrequently: true }), pg, 200);
    const bad = pg.items.some(i => over.has(i.id)); over = keep;
    return bad;
  }
  zine = window.StudioZine({ D, mag, page, el, btn, select, slider, done, api, renderPages, nameOf, readable: pageWords, overflows, pdf, bytes, fileName, loadFonts, rebuildAll, go, closeEditor, height: H, contrast: (a, b) => contrast(lumHex(a), lumHex(b)), start: (t, n) => { const l = ISSUE(t); start(t, n < l.length ? [...l.slice(0, n - 1), l[l.length - 1]] : l); } });

  if (window.StudioMagazineAutoUI) window.StudioMagazineAutoUI({ $, el, btn, D, mag, T: window.StudioMagazineThemes, apply: looks.apply, ART, loadFonts, overflows, start: (t, l) => start(t, l), build, go, done, H, boxOf, playful: () => zine.playful() });

  /* ---------------------------------------------------------------- OPEN AND CLOSE */
  function refreshPhoto() { live = api.grabPhoto(1600); live.stamp = Date.now(); shown = ''; }
  async function toolChanged(name) {
    const was = on;
    on = name === 'magazine';
    wrap.classList.toggle('hidden', !on);
    document.body.classList.toggle('mag-on', on);
    if (was && !on) closeEditor();
    if (!on || was) return;
    refreshPhoto();
    if (!mag()) { start('Fashion', [D.TOPICS.Fashion.cover]); await loadFonts(); if (!on) return; rebuildAll(); }
    paint(); panel(); strip(); guide.show();
    if (!was) { await loadFonts(); if (on) { shown = ''; done(); } }
  }
  // For the layout browser and the design checks (tools/check-magazine.mjs)
  window.StudioMagazineLab = { D, shot, loadFonts, drawItem, heightOf };
  new ResizeObserver(() => paint()).observe(area);
  document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => paint());
  return {
    toolChanged, get on() { return on; }, get busy() { return !!drag || !!editing; }, showSave: () => { const s = $('magSaveSec'); s.open = true; s.scrollIntoView({ block: 'nearest' }); $('magPDF').focus(); },
    data: () => mag() ? { ...mag(), cur: 0 } : null,
    restore: (d) => { const cur = mag() ? mag().cur : 0; state.mag = d ? copy(d) : null; if (d) { mag().pages.forEach(p => { p.layout = stays(p.layout); }); if (mag().format) mag().format = stays(mag().format); } if (!d) { if (on) { start('Fashion', ['classic']); } else return; } mag().cur = clamp(cur, 0, mag().pages.length - 1); if (!item()) sel = null; if (on) { refreshPhoto(); paint(); panel(); strip(); } }
  };
};
