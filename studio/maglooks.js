/* Themes and sliders for the magazine maker. magazine.js asks this how to colour, size and finish a page.
   The look lives in state.mag.look as plain numbers, so undo keeps it. Blend modes only, so every browser draws it the same. */
window.StudioMagazineLooks = function (api) {
  'use strict';
  const { D, el, btn, mag, $ } = api, T = window.StudioMagazineThemes || { CATS: [], list: [] };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DEF = { mix: 100, hue: 0, sat: 0, light: 0, scale: 1, body: 1, track: 0, lead: 0, caps: 0, align: 'as', effect: 'none', texture: 'none', fx: '', fxAmt: 100, fxOn: 'pictures', texAmt: 50, frame: 'none', frameAmt: 50, vignette: 0, bright: 0, contrast: 0, colour: 0, warm: 0, fade: 0, mono: 0, tint: 0, blur: 0, round: 0 };
  const PHOTO = { clean: {}, mono: { mono: 100, contrast: 18 }, soft: { contrast: -22, bright: 8 }, crisp: { contrast: 32, colour: 10 }, warm: { warm: 48, bright: 4 }, cool: { warm: -48 }, faded: { fade: 55, colour: -28 }, sepia: { mono: 100, warm: 55, contrast: 6 }, duo: { mono: 100, tint: 62, contrast: 12 }, vivid: { colour: 55, contrast: 18 }, bright: { bright: 18, colour: 12 } };
  const L = () => Object.assign({}, DEF, mag() && mag().look);

  /* Fonts the themes use, on top of the magazine's own */
  const HEAD_FONTS = { 'Cormorant Garamond': 600, 'Libre Baskerville': 700, Marcellus: 400, Italiana: 400, 'Josefin Sans': 700, Prata: 400, 'Yeseva One': 400, Limelight: 400, 'Poiret One': 400, 'Rubik Mono One': 400, 'Major Mono Display': 400, Pacifico: 400, Lobster: 400, Shrikhand: 400, 'Alfa Slab One': 400, Staatliches: 400, Teko: 600, 'Big Shoulders Display': 800, 'Fjalla One': 400, Oranienbaum: 400, 'Permanent Marker': 400, 'Amatic SC': 700, 'Fascinate Inline': 400, Audiowide: 400, Orbitron: 800, 'Chakra Petch': 700, Arvo: 700, UnifrakturMaguntia: 400, Gloock: 400, 'Unica One': 400, 'Julius Sans One': 400, Syncopate: 700, 'Bricolage Grotesque': 800, 'Instrument Serif': 400, 'Young Serif': 400, 'Rozha One': 400, Ultra: 400, 'Six Caps': 400, 'Bowlby One': 400 };
  const BODY_FONTS = ['IBM Plex Serif', 'Work Sans', 'Special Elite', 'Tenor Sans', 'Cardo', 'EB Garamond', 'Crimson Pro', 'Merriweather', 'DM Sans', 'Manrope', 'Karla', 'Nunito', 'Quicksand', 'Zilla Slab', 'Libre Franklin', 'Source Serif 4'];
  Object.entries(HEAD_FONTS).forEach(([n, w]) => { if (!D.FONTS[n]) D.FONTS[n] = { w: [w], css: 'Georgia, serif' }; });
  BODY_FONTS.forEach(n => { if (!D.FONTS[n]) D.FONTS[n] = { w: ['Tenor Sans', 'Special Elite'].includes(n) ? [400] : [400, 700], css: 'Georgia, serif' }; });

  /* ---------------------------------------------------------------- COLOUR */
  const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = (a) => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const toHsl = (h) => { const [r, g, b] = rgb(h).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; let hh = 0; if (d) hh = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [hh * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const fromHsl = (h, s, l) => { h = ((h % 360) + 360) % 360; const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return hex([f(0), f(8), f(4)]); };
  let key = '', cache = null;
  function colors() {
    const m = mag(), l = L(), k = m.colors.join() + [l.hue, l.sat, l.light].join();
    if (k !== key) {
      key = k;
      cache = !l.hue && !l.sat && !l.light ? m.colors : m.colors.map((c, i) => { const [h, s, v] = toHsl(c); return fromHsl(h + l.hue, clamp(s * (1 + l.sat / 100), 0, 1), i === 0 ? clamp(v + l.light / 100, 0, 1) : v); });
    }
    return cache;
  }

  /* ---------------------------------------------------------------- WORDS */
  const head = (it) => it.font === 'head';
  const size = (it) => it.size * (head(it) ? L().scale : it.font === 'body' ? L().body : 1);
  const caps = (it) => head(it) && L().caps === 1;
  const track = (it) => (it.track || 0) + (head(it) ? L().track : 0);
  const lead = (it) => Math.max(0.7, (it.lead || 1.2) + L().lead);
  const align = (it) => { const a = L().align; return a !== 'as' && head(it) && !it.fit && it.w >= 40 && it.key !== 'quote' ? a : it.align; };
  // A strip behind the magazine's name would cover the date beside it, so the name gets a shadow instead
  const effect = (it) => !head(it) || it.box && it.box !== 'none' || L().mix <= 0 ? 'none' : L().effect === 'strip' && it.key === 'masthead' ? 'shadow' : L().effect;

  /* ---------------------------------------------------------------- PHOTOS */
  const small = document.createElement('canvas');
  // A soft picture is drawn small and stretched back up
  function picture(c, img, x, y, w, h, blur) {
    if (!blur) { c.drawImage(img, x, y, w, h); return; }
    const sw = Math.max(8, Math.round(420 / (1 + blur / 5))), sh = Math.max(8, Math.round(sw * h / w));
    small.width = sw; small.height = sh;
    small.getContext('2d').drawImage(img, 0, 0, sw, sh);
    c.imageSmoothingQuality = 'high';
    c.drawImage(small, x, y, w, h);
  }
  // The finish of a photo: the theme's sliders (at the chosen strength) plus this picture's own
  function looksFor(it) {
    const l = L(), s = l.mix / 100, v = (k, a, b) => clamp(l[k] * s + (it[k] || 0), a, b);
    return { bright: v('bright', -100, 100), contrast: v('contrast', -100, 100), colour: v('colour', -100, 100), warm: v('warm', -100, 100), fade: v('fade', 0, 100), mono: v('mono', 0, 100), tint: v('tint', 0, 100), blur: v('blur', 0, 100) };
  }
  function grade(c, g, x, y, w, h, again, main) {
    const base = c.globalAlpha;
    const wash = (op, fill, a) => { if (a <= 0) return; c.globalCompositeOperation = op; c.globalAlpha = base * Math.min(1, a); c.fillStyle = fill; c.fillRect(x, y, w, h); };
    wash('saturation', '#808080', g.mono / 100);
    if (g.colour < 0) wash('saturation', '#808080', -g.colour / 100); else wash('saturation', 'hsl(0,100%,50%)', g.colour / 200);
    if (g.contrast > 0) { c.globalCompositeOperation = 'overlay'; c.globalAlpha = base * g.contrast / 125; again(); } else wash('source-over', '#808080', -g.contrast / 140);
    wash('soft-light', g.warm > 0 ? '#ff9628' : '#2882ff', Math.abs(g.warm) / 100);
    wash('lighten', '#45414f', g.fade / 100);
    wash('color', main, g.tint / 100);
    wash('source-over', g.bright > 0 ? '#ffffff' : '#000000', Math.abs(g.bright) / 160);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = base;
  }

  /* ---------------------------------------------------------------- PAPER, FRAME AND EDGES */
  const tiles = {};
  function tile(kind, light) {
    const id = kind + light;
    if (tiles[id]) return tiles[id];
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = c.height = 240;
    let seed = 7 + kind.length * 991;
    const r = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    const ink = light ? '255,255,255' : '0,0,0';
    const dot = (px, py, rad, a) => { x.fillStyle = `rgba(${ink},${a})`; x.beginPath(); x.arc(px, py, rad, 0, 7); x.fill(); };
    const line = (x0, y0, x1, y1, a, w = 1) => { x.strokeStyle = `rgba(${ink},${a})`; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
    if (kind === 'grain') { const d = x.createImageData(240, 240); for (let i = 0; i < d.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 70; } x.putImageData(d, 0, 0); }
    else if (kind === 'paper') for (let i = 0; i < 420; i++) { const px = r() * 240, py = r() * 240, a = r() * 6.3, n = 3 + r() * 9; line(px, py, px + Math.cos(a) * n, py + Math.sin(a) * n, 0.12 + r() * 0.14); }
    else if (kind === 'speckle') for (let i = 0; i < 260; i++) dot(r() * 240, r() * 240, 0.4 + r() * 1.7, 0.18 + r() * 0.32);
    else if (kind === 'linen') for (let i = 0; i < 240; i += 3) { line(i + 0.5, 0, i + 0.5, 240, 0.05 + r() * 0.12); line(0, i + 0.5, 240, i + 0.5, 0.05 + r() * 0.12); }
    else if (kind === 'halftone') for (let j = 0; j < 24; j++) for (let i = 0; i < 24; i++) dot(i * 10 + (j % 2) * 5 + 2, j * 10 + 3, 1.9, 0.22);
    else if (kind === 'scanlines') for (let i = 0; i < 240; i += 5) line(0, i + 1, 240, i + 1, 0.2, 1.6);
    else if (kind === 'grid') for (let i = 0; i < 240; i += 30) { line(i + 0.5, 0, i + 0.5, 240, 0.22); line(0, i + 0.5, 240, i + 0.5, 0.22); }
    else if (kind === 'dots') for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) dot(i * 20 + 10, j * 20 + 10, 1.4, 0.4);
    else if (kind === 'waves') for (let j = 0; j < 8; j++) { x.strokeStyle = `rgba(${ink},.2)`; x.lineWidth = 1.4; x.beginPath(); for (let i = 0; i <= 240; i += 4) x.lineTo(i, j * 30 + 15 + Math.sin(i / 240 * Math.PI * 4) * 6); x.stroke(); }
    else if (kind === 'stars') for (let i = 0; i < 70; i++) dot(r() * 240, r() * 240, 0.5 + r() * r() * 2.2, 0.3 + r() * 0.6);
    else if (kind === 'snow') for (let i = 0; i < 90; i++) dot(r() * 240, r() * 240, 1 + r() * 2.6, 0.12 + r() * 0.3);
    else if (kind === 'bokeh') for (let i = 0; i < 14; i++) dot(30 + r() * 180, 30 + r() * 180, 7 + r() * 22, 0.05 + r() * 0.1);
    else if (kind === 'speed') for (let i = 0; i < 40; i++) { const px = r() * 200, py = 40 + r() * 200, n = 14 + r() * 38; line(px, py, px + n, py - n, 0.08 + r() * 0.18, 1.5); }
    else if (kind === 'concrete') for (let i = 0; i < 1100; i++) dot(r() * 240, r() * 240, 0.5 + r() * r() * 5, 0.04 + r() * 0.08);
    else if (kind === 'marble') for (let i = 0; i < 9; i++) { let px = r() * 240, py = r() * 240; x.strokeStyle = `rgba(${ink},${0.1 + r() * 0.18})`; x.lineWidth = 0.6 + r() * 1.6; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += 6 + r() * 16; py += (r() - 0.5) * 30; x.lineTo(px, py); } x.stroke(); }
    else if (kind === 'scratches') for (let i = 0; i < 26; i++) { const px = r() * 240, py = r() * 180; line(px, py, px + (r() - 0.5) * 4, py + 12 + r() * 60, 0.15 + r() * 0.3, 0.8); }
    return (tiles[id] = c);
  }
  function finish(c, pageLight) {
    const l = L(), s = l.mix / 100, W = c.canvas.width, H = c.canvas.height, k = W / 100, col = colors();
    if (l.texture !== 'none' && l.texAmt && s) {
      c.save();
      c.globalAlpha = l.texAmt / 100 * 1.2 > 1 ? 1 : l.texAmt / 100 * 1.2;
      c.globalAlpha *= s;
      const z = W / 960;
      c.scale(z, z);
      c.fillStyle = c.createPattern(tile(l.texture, !pageLight), 'repeat');
      c.fillRect(0, 0, W / z, H / z);
      c.restore();
    }
    if (l.vignette * s > 0) {
      const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.34, W / 2, H / 2, Math.hypot(W, H) / 2);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${l.vignette * s / 100 * 0.85})`);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    const f = l.frameAmt / 50 * s, hu = H / k;
    if (l.frame === 'none' || f <= 0) return;
    c.save();
    c.scale(k, k);
    c.strokeStyle = col[2]; c.fillStyle = col[2];
    const rect = (i, w, col2) => { c.lineWidth = w; if (col2) c.strokeStyle = col2; c.strokeRect(i, i, 100 - 2 * i, hu - 2 * i); };
    if (l.frame === 'thin') rect(2.6, 0.35 * f);
    else if (l.frame === 'double') { rect(2.2, 0.55 * f); rect(3.6, 0.2 * f); }
    else if (l.frame === 'thick') rect(1.2 * f, 2.4 * f);
    else if (l.frame === 'corners') { c.lineWidth = 0.7 * f; [[3, 3, 1, 1], [97, 3, -1, 1], [3, hu - 3, 1, -1], [97, hu - 3, -1, -1]].forEach(([px, py, a, b]) => { c.beginPath(); c.moveTo(px, py + 8 * b); c.lineTo(px, py); c.lineTo(px + 8 * a, py); c.stroke(); }); }
    else if (l.frame === 'sidebar') c.fillRect(0, 0, 2 * f, hu);
    else if (l.frame === 'topband') { c.fillRect(0, 0, 100, 1.6 * f); c.fillStyle = col[3]; c.fillRect(0, hu - 0.9 * f, 100, 0.9 * f); }
    else if (l.frame === 'offsetbox') { c.lineWidth = 0.4 * f; c.strokeRect(2.4, 2.4, 93, hu - 6); c.strokeStyle = col[3]; c.strokeRect(4.6, 4.6, 93, hu - 6.6); }
    else if (l.frame === 'arch') { c.lineWidth = 0.45 * f; c.beginPath(); c.moveTo(3, hu - 3); c.lineTo(3, 22); c.arc(50, 50, 47, Math.PI + 0.64, -0.64); c.lineTo(97, hu - 3); c.closePath(); c.stroke(); }
    else if (l.frame === 'letterbox') { c.fillStyle = '#000'; c.fillRect(0, 0, 100, 2.2 * f); c.fillRect(0, hu - 2.2 * f, 100, 2.2 * f); }
    c.restore();
  }

  /* ---------------------------------------------------------------- THEMES */
  const lookOf = (t) => Object.assign({}, DEF, PHOTO[t.photo], { scale: t.scale, track: t.track, caps: t.caps, align: t.align, effect: t.effect, texture: t.texture, frame: t.frame });
  const current = () => T.list.find(t => t.name === (mag() && mag().theme));
  // A theme change keeps the page effect you chose
  const keepFx = (look) => { const { fx, fxAmt, fxOn } = L(); return Object.assign(look, { fx, fxAmt, fxOn }); };
  async function apply(t) {
    await api.loadFonts([t.head, t.body]);
    const m = mag();
    m.colors = t.colors.slice(); m.head = t.head; m.body = t.body; m.theme = t.name; m.look = keepFx(lookOf(t));
    mag().format = t.format || undefined;
    api.reflow();
    const moved = t.format && !api.cover(t.format);
    api.done();
    mark();
    if (moved) api.toast('Colours and fonts changed. Your cover keeps its layout because you moved things on it.');
  }

  /* ---------------------------------------------------------------- PANEL: the theme shelf */
  const box = $('magThemes'), fine = $('magFine');
  const find = el('input', 'field'), cat = el('select', 'field'), grid = el('div', 'thumbs mag-thumbs'), count = el('p', 'hint');
  find.type = 'search'; find.placeholder = 'Search ' + T.list.length + ' themes'; find.setAttribute('aria-label', 'Search themes');
  cat.setAttribute('aria-label', 'Kind of theme');
  const all = el('option', '', 'Every kind'); all.value = ''; cat.append(all);
  [...new Set(T.GROUPS)].forEach(g => { const set = el('optgroup'); set.label = g; T.CATS.forEach((c, i) => { if (T.GROUPS[i] !== g) return; const o = el('option', '', c); o.value = c; set.append(o); }); cat.append(set); });
  // How the chosen kind of design works
  const note = el('p', 'hint');
  count.setAttribute('role', 'status');
  // With every kind showing, take one from each in turn so the first screen is varied
  // A few of every category first, whatever size each one is
  const nth = {};
  const mixed = T.list.map((t, i) => [nth[t.cat] = (nth[t.cat] || 0) + 1, i, t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(a => a[2]);
  const matches = () => { const q = find.value.trim().toLowerCase(); return (cat.value || q ? T.list : mixed).filter(t => (!cat.value || t.cat === cat.value) && (!q || (t.name + ' ' + t.cat + ' ' + T.GROUPS[T.CATS.indexOf(t.cat)] + ' ' + t.head + ' ' + t.texture).toLowerCase().includes(q))); };
  let many = 12, drawing = 0;
  const more = btn('Show 12 more', () => { many += 12; shelf(); }, 'btn small');
  const row = el('div', 'row');
  row.append(btn('Surprise me with a theme', () => { const l = matches().filter(t => t.name !== mag().theme); if (l.length) apply(l[Math.floor(Math.random() * l.length)]); }, 'btn small'), more);
  function shelf() {
    const list = matches(), run = ++drawing;
    grid.textContent = '';
    note.textContent = T.NOTES[T.CATS.indexOf(cat.value)] || '';
    note.classList.toggle('hidden', !note.textContent);
    count.textContent = list.length ? Math.min(many, list.length) + ' of ' + list.length + (list.length === 1 ? ' theme' : ' themes') : 'No theme has that word. Try a colour, a place or a season.';
    more.classList.toggle('hidden', list.length <= many);
    const todo = list.slice(0, many).map(t => {
      const b = btn('', () => apply(t), 'mag-layout', t.name + ', ' + t.cat + ' theme'), c = el('canvas');
      b.dataset.magTheme = t.name;
      c.width = 150; c.height = Math.round(150 * api.ratio());
      b.append(c, el('span', '', t.name));
      grid.append(b);
      return [t, c];
    });
    mark();
    const next = async () => {
      const job = todo.shift();
      if (!job || run !== drawing || !api.on()) return;
      const [t, c] = job;
      await api.loadFonts([t.head, t.body]);
      if (run !== drawing || !api.on()) return;
      api.preview(c, { colors: t.colors, head: t.head, body: t.body, look: lookOf(t) }, t.format);
      setTimeout(next, 0);
    };
    next();
  }
  const mark = () => grid.querySelectorAll('[data-mag-theme]').forEach(b => b.setAttribute('aria-pressed', !!mag() && b.dataset.magTheme === mag().theme));
  find.addEventListener('input', () => { many = 12; shelf(); });
  cat.addEventListener('change', () => { many = 12; shelf(); });

  /* ---------------------------------------------------------------- PANEL: the sliders */
  const refresh = [];
  const set = (k, v) => { mag().look = Object.assign(L(), { [k]: v }); };
  const REFLOW = ['scale', 'body', 'track', 'lead', 'caps'];
  const settle = (k) => { if (REFLOW.includes(k)) api.reflow(); api.done(); };
  const usual = (k) => { const t = current(); return t ? lookOf(t)[k] : DEF[k]; };
  function slide(to, label, k, a, b, step, unit = 1) {
    const d = el('div', 'ctl'), top = el('div', 'ctl-top'), lab = el('label', '', label), val = el('span', 'val'), i = el('input', 'slider');
    lab.htmlFor = i.id = 'maglook-' + k; i.type = 'range'; i.min = a; i.max = b; i.step = step; i.title = 'Double-click to put it back';
    const show = () => { const v = L()[k]; i.value = v * unit; val.textContent = String(Math.round(v * unit * 100) / 100); };
    i.addEventListener('input', () => { set(k, +i.value / unit); val.textContent = i.value; api.paint(); });
    i.addEventListener('change', () => settle(k));
    i.addEventListener('dblclick', () => { set(k, usual(k)); show(); settle(k); });
    top.append(lab, val); d.append(top, i); to.append(d);
    refresh.push(show);
  }
  function choose(to, label, k, opts, num) {
    const w = el('label', 'fld', label), s = el('select', 'field');
    opts.forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.append(o); });
    s.addEventListener('change', () => { set(k, num ? +s.value : s.value); settle(k); });
    w.append(s); to.append(w);
    refresh.push(() => { s.value = L()[k]; });
  }
  const group = (title, open) => { const d = el('details', 'mag-group'), s = el('summary', '', title), body = el('div', 'stack'); d.open = !!open; d.append(s, body); fine.append(d); return body; };
  box.append(find, cat, note, row, count, grid);
  const strength = el('div', 'stack');
  slide(strength, 'Theme finish strength', 'mix', 0, 100, 1);
  box.insertBefore(strength, find);
  let g = group('Colours', true);
  slide(g, 'Shift every colour', 'hue', -180, 180, 1); slide(g, 'Colour strength', 'sat', -100, 100, 1); slide(g, 'Paper lightness', 'light', -40, 40, 1);
  g = group('Words');
  slide(g, 'Headline size %', 'scale', 60, 140, 1, 100); slide(g, 'Reading text size %', 'body', 75, 135, 1, 100); slide(g, 'Headline letter spacing', 'track', -0.06, 0.25, 0.005); slide(g, 'Line spacing', 'lead', -0.25, 0.6, 0.01);
  choose(g, 'Headline capitals', 'caps', [['0', 'As the layout has it'], ['1', 'All capitals']], true);
  choose(g, 'Headline line up', 'align', [['as', 'As the layout has it'], ['left', 'Left'], ['center', 'Centre'], ['right', 'Right']]);
  choose(g, 'Headline effect', 'effect', [['none', 'None'], ['shadow', 'Soft shadow'], ['offset', 'Second colour behind'], ['outline', 'Outline'], ['strip', 'Paper strip']]);
  g = group('Photos');
  slide(g, 'Brightness', 'bright', -100, 100, 1); slide(g, 'Contrast', 'contrast', -100, 100, 1); slide(g, 'Colour', 'colour', -100, 100, 1); slide(g, 'Warmth', 'warm', -100, 100, 1); slide(g, 'Faded print', 'fade', 0, 100, 1); slide(g, 'Black and white', 'mono', 0, 100, 1); slide(g, 'Tint with main colour', 'tint', 0, 100, 1); slide(g, 'Soft focus', 'blur', 0, 100, 1); slide(g, 'Rounded corners', 'round', 0, 100, 1);
  g = group('Paper and frame');
  choose(g, 'Paper texture', 'texture', ['none', 'grain', 'paper', 'speckle', 'linen', 'halftone', 'scanlines', 'grid', 'dots', 'waves', 'stars', 'snow', 'bokeh', 'speed', 'concrete', 'marble', 'scratches'].map(v => [v, v === 'none' ? 'None' : v[0].toUpperCase() + v.slice(1)]));
  slide(g, 'Texture amount', 'texAmt', 0, 100, 1);
  choose(g, 'Frame', 'frame', [['none', 'None'], ['thin', 'Thin line'], ['double', 'Double line'], ['thick', 'Thick border'], ['corners', 'Corner marks'], ['sidebar', 'Side bar'], ['topband', 'Top and bottom bands'], ['offsetbox', 'Offset boxes'], ['arch', 'Arch'], ['letterbox', 'Cinema bars']]);
  slide(g, 'Frame thickness', 'frameAmt', 10, 150, 1); slide(g, 'Darkened edges', 'vignette', 0, 100, 1);
  fine.append(btn('Put the sliders back', () => { const t = current(); mag().look = t ? lookOf(t) : Object.assign({}, DEF); api.reflow(); api.done(); }, 'btn small'));

  let shown = '', wait = 0;
  // Called whenever the panel is drawn again; previews are only remade when what they show has changed
  function panel(state) {
    refresh.forEach(f => f());
    mark();
    if (state === shown || !$('magThemeSec').open) return;
    shown = state;
    clearTimeout(wait);
    wait = setTimeout(shelf, 150);
  }
  $('magThemeSec').addEventListener('toggle', () => { if ($('magThemeSec').open && api.on()) shelf(); });

  return { L, colors, size, caps, track, lead, align, effect, picture, looksFor, grade, finish, apply, panel, themes: T.list };
};
