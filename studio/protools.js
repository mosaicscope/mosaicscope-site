/* Pro photo tools for MosaicScope Studio: auto fix, crop and straighten, spot heal, colour mixer and batch export.
   Everything runs on this computer. The picture changes are kept in their own undo list. */
window.StudioProTools = function (api) {
  const { state } = api;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const button = (text, fn, cls) => { const b = el('button', cls || 'btn small', text); b.type = 'button'; b.addEventListener('click', () => run(fn)); return b; };
  const row = (...kids) => { const r = el('div', 'row'); r.append(...kids); return r; };
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const copy = () => { const c = make(state.imgWidth, state.imgHeight); c.getContext('2d').drawImage(state.image, 0, 0, c.width, c.height); return c; };
  const ready = () => { if (state.image) return true; api.toast('Open a photo first'); return false; };

  // A tool that fails says so and leaves the picture as it was
  async function run(fn) { try { await fn(); } catch (err) { console.error(err); api.toast('That did not work: ' + (err && err.message || err)); } }

  /* ---------------------------------------------------------------- CHANGING THE PICTURE */
  const undo = [], KEEP = 4;
  let mixBase = null, showing = null;
  function put(canvas, name) {
    state.preAIImage = null;
    showing = canvas;
    api.load(canvas, name || state.imageName);
  }
  function change(canvas, keepMix) {
    undo.push({ image: state.image, name: state.imageName });
    if (undo.length > KEEP) undo.shift();
    if (!keepMix) dropMix();
    put(canvas);
  }
  function back() {
    const last = undo.pop();
    if (!last) { api.toast('Nothing to undo here'); return; }
    dropMix();
    put(last.image, last.name);
  }

  /* ---------------------------------------------------------------- AUTO FIX */
  function slide(key, value) {
    const s = $('param-' + key);
    if (!s) return;
    s.value = Math.round(clamp(value, +s.min, +s.max) / (+s.step || 1)) * (+s.step || 1);
    s.dispatchEvent(new Event('input', { bubbles: true }));
    s.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function autoFix() {
    if (!ready()) return;
    const k = Math.min(1, 256 / Math.max(state.imgWidth, state.imgHeight));
    const c = make(state.imgWidth * k, state.imgHeight * k), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(state.image, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data, hist = new Uint32Array(256);
    let r = 0, g = 0, b = 0, sat = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
      hist[Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])]++;
      const hi = Math.max(d[i], d[i + 1], d[i + 2]);
      sat += hi ? (hi - Math.min(d[i], d[i + 1], d[i + 2])) / hi : 0;
    }
    if (!n) return;
    const at = (q) => { let seen = 0; for (let v = 0; v < 256; v++) { seen += hist[v]; if (seen >= n * q) return v / 255; } return 1; };
    const lo = at(0.01), mid = at(0.5), hi = at(0.99);
    slide('exposure', clamp(Math.log2(0.46 / Math.max(0.05, mid)) * 0.5, -1.2, 1.2));
    slide('contrast', clamp((0.85 - (hi - lo)) * 60, -10, 30));
    slide('highlights', hi > 0.97 ? -25 : 0);
    slide('shadows', lo < 0.04 && mid < 0.45 ? 25 : lo < 0.1 && mid < 0.35 ? 15 : 0);
    slide('temperature', clamp((b - r) / n / 255 * 70, -20, 20));
    slide('tint', clamp((g - (r + b) / 2) / n / 255 * 90, -15, 15));
    slide('vibrance', clamp((0.38 - sat / n) * 70, 0, 25));
    api.toast('Fixed. Every change is on a slider, so turn any of them back.');
  }

  /* ---------------------------------------------------------------- CROP, TURN, FLIP, STRAIGHTEN */
  function cut(x, y, w, h) {
    const c = make(w, h);
    c.getContext('2d').drawImage(state.image, x, y, w, h, 0, 0, c.width, c.height);
    change(c);
  }
  function shape(ratio) {
    if (!ready()) return;
    const W = state.imgWidth, H = state.imgHeight;
    const w = Math.min(W, H * ratio), h = w / ratio;
    cut((W - w) / 2, (H - h) / 2, w, h);
  }
  function quarter(dir) {
    if (!ready()) return;
    const c = make(state.imgHeight, state.imgWidth), x = c.getContext('2d');
    x.translate(c.width / 2, c.height / 2); x.rotate(dir * Math.PI / 2);
    x.drawImage(state.image, -state.imgWidth / 2, -state.imgHeight / 2, state.imgWidth, state.imgHeight);
    change(c);
  }
  function flip(sx, sy) {
    if (!ready()) return;
    const c = make(state.imgWidth, state.imgHeight), x = c.getContext('2d');
    x.translate(sx < 0 ? c.width : 0, sy < 0 ? c.height : 0); x.scale(sx, sy);
    x.drawImage(state.image, 0, 0, c.width, c.height);
    change(c);
  }
  // Turns by a few degrees, then keeps the biggest rectangle of the same shape that has no empty corner
  function straighten(deg) {
    if (!ready() || !deg) return;
    const W = state.imgWidth, H = state.imgHeight, a = deg * Math.PI / 180, s = Math.abs(Math.sin(a)), co = Math.abs(Math.cos(a));
    const k = Math.min(W / (W * co + H * s), H / (W * s + H * co));
    const c = make(W * k, H * k), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.translate(c.width / 2, c.height / 2); x.rotate(a);
    x.drawImage(state.image, -W / 2, -H / 2, W, H);
    change(c);
  }

  /* ---------------------------------------------------------------- DRAWING ON THE PICTURE (crop box and heal) */
  let cover = null, mode = '', brush = 24;
  function stop() { if (cover) cover.remove(); cover = null; mode = ''; sync(); }
  function start(next) {
    if (!ready()) return;
    const was = mode; stop();
    if (was === next) return;
    mode = next;
    cover = el('div');
    Object.assign(cover.style, { position: 'fixed', zIndex: 5, cursor: 'crosshair', touchAction: 'none' });
    cover.setAttribute('aria-label', next === 'crop' ? 'Drag a box to crop' : 'Press a spot to remove it');
    const mark = el('div');
    Object.assign(mark.style, { position: 'absolute', border: '2px solid #fff', boxShadow: '0 0 0 1px #000', pointerEvents: 'none', display: 'none' });
    cover.append(mark);
    const place = () => { const r = api.canvas.getBoundingClientRect(); Object.assign(cover.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); return r; };
    const at = (ev) => { const r = place(); return { x: clamp((ev.clientX - r.left) / r.width, 0, 1) * state.imgWidth, y: clamp((ev.clientY - r.top) / r.height, 0, 1) * state.imgHeight, k: r.width / state.imgWidth, px: ev.clientX - r.left, py: ev.clientY - r.top }; };
    let from = null;
    cover.addEventListener('pointerdown', (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      const p = at(ev);
      if (mode === 'heal') { run(() => { heal(p.x, p.y, brush / p.k); }); requestAnimationFrame(() => cover && place()); return; }
      from = p; cover.setPointerCapture(ev.pointerId);
    });
    cover.addEventListener('pointermove', (ev) => {
      const p = at(ev);
      if (mode === 'heal') Object.assign(mark.style, { display: 'block', borderRadius: '50%', left: p.px - brush + 'px', top: p.py - brush + 'px', width: brush * 2 - 4 + 'px', height: brush * 2 - 4 + 'px' });
      else if (from) Object.assign(mark.style, { display: 'block', left: Math.min(from.px, p.px) + 'px', top: Math.min(from.py, p.py) + 'px', width: Math.abs(p.px - from.px) + 'px', height: Math.abs(p.py - from.py) + 'px' });
    });
    cover.addEventListener('pointerup', (ev) => {
      if (mode !== 'crop' || !from) return;
      const p = at(ev), x = Math.min(from.x, p.x), y = Math.min(from.y, p.y), w = Math.abs(p.x - from.x), h = Math.abs(p.y - from.y);
      from = null;
      if (w < 16 || h < 16) { mark.style.display = 'none'; return; }
      stop();
      run(() => cut(x, y, w, h));
    });
    document.body.append(cover);
    place();
    sync();
  }

  /* Spot heal: looks at the ring round the spot, finds the nearby patch whose ring matches it best,
     and lays that patch over the spot with a soft edge and the same overall colour. */
  function heal(cx, cy, r) {
    r = Math.max(3, Math.round(r)); cx = Math.round(cx); cy = Math.round(cy);
    const c = copy(), x = c.getContext('2d', { willReadFrequently: true });
    const R = Math.round(r * 1.35), size = R * 2 + 1;
    const grab = (px, py) => x.getImageData(px - R, py - R, size, size);
    const target = grab(cx, cy), t = target.data, ring = [];
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const d = Math.hypot(i, j);
      if (d > r && d <= R && cx + i >= 0 && cy + j >= 0 && cx + i < c.width && cy + j < c.height) ring.push(((j + R) * size + i + R) * 4);
    }
    if (!ring.length) return;
    const step = Math.max(1, Math.floor(ring.length / 300));
    let best = null, bestScore = Infinity;
    for (let a = 0; a < 16; a++) for (const far of [2.4, 3.4]) {
      const ox = cx + Math.round(Math.cos(a * Math.PI / 8) * R * far), oy = cy + Math.round(Math.sin(a * Math.PI / 8) * R * far);
      if (ox - R < 0 || oy - R < 0 || ox + R >= c.width || oy + R >= c.height) continue;
      const src = grab(ox, oy), s = src.data, shift = [0, 0, 0];
      let count = 0;
      for (let n = 0; n < ring.length; n += step) { const q = ring[n]; for (let ch = 0; ch < 3; ch++) shift[ch] += t[q + ch] - s[q + ch]; count++; }
      for (let ch = 0; ch < 3; ch++) shift[ch] /= count;
      let score = 0;
      for (let n = 0; n < ring.length; n += step) { const q = ring[n]; for (let ch = 0; ch < 3; ch++) { const e = t[q + ch] - s[q + ch] - shift[ch]; score += e * e; } }
      score /= count;
      if (score < bestScore) { bestScore = score; best = { s, shift }; }
    }
    if (!best) { api.toast('Too close to the edge for that brush. Make it smaller.'); return; }
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const d = Math.hypot(i, j);
      if (d > R) continue;
      const q = ((j + R) * size + i + R) * 4, w = d <= r ? 1 : (R - d) / (R - r);
      for (let ch = 0; ch < 3; ch++) t[q + ch] = t[q + ch] * (1 - w) + (best.s[q + ch] + best.shift[ch]) * w;
    }
    x.putImageData(target, cx - R, cy - R);
    change(c);
  }

  /* ---------------------------------------------------------------- COLOUR MIXER (hue, strength and lightness per colour) */
  const BANDS = [['Red', 0], ['Orange', 30], ['Yellow', 60], ['Green', 120], ['Aqua', 180], ['Blue', 230], ['Purple', 275], ['Magenta', 320]];
  const mix = BANDS.map(() => ({ h: 0, s: 0, l: 0 }));
  let band = 0;
  function dropMix() { mixBase = null; mix.forEach(m => { m.h = m.s = m.l = 0; }); showMix(); }
  function mixed(source) {
    const out = make(source.width, source.height), x = out.getContext('2d', { willReadFrequently: true });
    x.drawImage(source, 0, 0);
    const img = x.getImageData(0, 0, out.width, out.height), d = img.data;
    // What each degree of hue gets, blended between the two nearest colours
    const lut = new Float32Array(360 * 3);
    for (let h = 0; h < 360; h++) {
      let i = BANDS.length - 1;
      while (i > 0 && BANDS[i][1] > h) i--;
      const j = (i + 1) % BANDS.length, a = BANDS[i][1], b = j ? BANDS[j][1] : 360, t = (h - a) / (b - a);
      lut[h * 3] = mix[i].h * (1 - t) + mix[j].h * t;
      lut[h * 3 + 1] = mix[i].s * (1 - t) + mix[j].s * t;
      lut[h * 3 + 2] = mix[i].l * (1 - t) + mix[j].l * t;
    }
    for (let p = 0; p < d.length; p += 4) {
      const r = d[p] / 255, g = d[p + 1] / 255, b = d[p + 2] / 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b), c = hi - lo;
      if (c < 0.02) continue;
      let h = hi === r ? ((g - b) / c + 6) % 6 : hi === g ? (b - r) / c + 2 : (r - g) / c + 4;
      h *= 60;
      const k = (Math.floor(h) % 360) * 3, L = (hi + lo) / 2, S = c / (1 - Math.abs(2 * L - 1) || 1);
      if (!lut[k] && !lut[k + 1] && !lut[k + 2]) continue;
      const h2 = (h + lut[k] * 0.3 + 360) % 360, s2 = clamp(S * (1 + lut[k + 1] / 100), 0, 1), l2 = clamp(L + lut[k + 2] / 100 * 0.25 * Math.min(1, c * 2), 0, 1);
      const C = (1 - Math.abs(2 * l2 - 1)) * s2, X = C * (1 - Math.abs((h2 / 60) % 2 - 1)), m = l2 - C / 2, six = Math.floor(h2 / 60) % 6;
      d[p] = ([C, X, 0, 0, X, C][six] + m) * 255;
      d[p + 1] = ([X, C, C, X, 0, 0][six] + m) * 255;
      d[p + 2] = ([0, 0, X, C, C, X][six] + m) * 255;
    }
    x.putImageData(img, 0, 0);
    return out;
  }
  function applyMix() {
    if (!ready()) return;
    if (showing !== state.image) mixBase = null; // another photo has been opened since
    if (!mixBase) { mixBase = state.image; undo.push({ image: state.image, name: state.imageName }); if (undo.length > KEEP) undo.shift(); }
    put(mix.some(m => m.h || m.s || m.l) ? mixed(mixBase) : mixBase);
  }

  /* ---------------------------------------------------------------- BATCH */
  const toBlob = (type) => new Promise((ok, no) => api.canvas.toBlob(b => b ? ok(b) : no(new Error('the picture is too big to save')), type, 0.95));
  async function batch(files) {
    if (!files.length) return;
    const list = [...files], was = state.image ? { image: state.image, name: state.imageName, snap: api.core() && api.core().snapshot() } : null;
    const overlay = state.showMaskOverlay, split = state.splitCompare;
    let done = 0;
    const failed = [];
    stop();
    for (const f of list) {
      try {
        const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' });
        api.load(bmp, f.name);
        state.showMaskOverlay = false; state.splitCompare = false;
        api.canvas.width = state.imgWidth; api.canvas.height = state.imgHeight;
        api.render();
        api.download(await toBlob('image/jpeg'), f.name.replace(/\.[^/.]+$/, '') + '_edited.jpg');
        done++;
        api.toast('Saved ' + done + ' of ' + list.length);
        await new Promise(ok => setTimeout(ok, 350)); // browsers drop downloads that arrive all at once
      } catch (err) { console.error(err); failed.push(f.name); }
    }
    state.showMaskOverlay = overlay; state.splitCompare = split;
    if (was) { api.load(was.image, was.name); if (was.snap) api.core().restore(was.snap); }
    api.toast(failed.length ? 'Saved ' + done + '. Could not read: ' + failed.join(', ') : 'Saved all ' + done + ' photos with your changes.');
  }

  /* ---------------------------------------------------------------- THE PANEL */
  const section = (title, ...kids) => { const d = el('details', 'sec'), s = el('summary'), b = el('div', 'sec-body'); s.append(el('h3', '', title)); b.append(...kids); d.append(s, b); return d; };
  function slider(label, min, max, value, fn, live) {
    const d = el('div', 'ctl'), top = el('div', 'ctl-top'), l = el('label', '', label), v = el('span', 'val', String(value)), i = el('input', 'slider');
    i.type = 'range'; i.min = min; i.max = max; i.step = 1; i.value = value; i.id = 'pro-' + label.replace(/\W+/g, '-').toLowerCase(); l.htmlFor = i.id;
    i.addEventListener('input', () => { v.textContent = i.value; if (live) live(+i.value); });
    if (fn) i.addEventListener('change', () => run(() => fn(+i.value)));
    top.append(l, v); d.append(top, i);
    d.set = (n) => { i.value = n; v.textContent = String(n); };
    return d;
  }
  const hint = (text) => el('p', 'hint', text);
  const cropBtn = button('Drag a box', () => start('crop')), healBtn = button('Heal spots', () => start('heal'));
  const tilt = slider('Straighten', -15, 15, 0, (v) => { straighten(v); tilt.set(0); });
  const picker = el('select', 'field'); picker.setAttribute('aria-label', 'Colour to change');
  BANDS.forEach(([name], i) => { const o = el('option', '', name); o.value = i; picker.append(o); });
  const hueS = slider('Shift the colour', -100, 100, 0, (v) => { mix[band].h = v; applyMix(); });
  const satS = slider('Colour strength', -100, 100, 0, (v) => { mix[band].s = v; applyMix(); });
  const litS = slider('Colour lightness', -100, 100, 0, (v) => { mix[band].l = v; applyMix(); });
  function showMix() { if (!litS) return; hueS.set(mix[band].h); satS.set(mix[band].s); litS.set(mix[band].l); }
  picker.addEventListener('change', () => { band = +picker.value; showMix(); });
  const files = el('input', 'hidden'); files.type = 'file'; files.multiple = true; files.accept = 'image/*';
  files.addEventListener('change', () => run(async () => { await batch(files.files); files.value = ''; }));
  function sync() { cropBtn.setAttribute('aria-pressed', mode === 'crop'); healBtn.setAttribute('aria-pressed', mode === 'heal'); healBtn.textContent = mode === 'heal' ? 'Done healing' : 'Heal spots'; }

  const panel = el('div', 'pro-tools');
  panel.append(
    row(button('Auto fix', autoFix, 'btn primary'), button('Undo picture change', back)),
    section('Crop and straighten',
      row(cropBtn, button('Square', () => shape(1)), button('4:5', () => shape(4 / 5)), button('16:9', () => shape(16 / 9)), button('9:16', () => shape(9 / 16)), button('3:2', () => shape(3 / 2))),
      row(button('Turn left', () => quarter(-1)), button('Turn right', () => quarter(1)), button('Mirror', () => flip(-1, 1)), button('Upside down', () => flip(1, -1))),
      tilt),
    section('Remove spots',
      hint('Press Heal spots, then press a mark, a bit of litter or a blemish on the photo.'),
      row(healBtn),
      slider('Brush size', 6, 80, brush, null, (v) => { brush = v; })),
    section('Colour mixer', hint('Change one colour and leave the rest.'), picker, hueS, satS, litS),
    section('Batch', hint('Pick many photos. Each one gets the sliders and filter you have set now, and is saved as a JPEG.'), row(button('Pick photos', () => files.click())), files));

  // At the top of the Adjust tool, above the light sliders
  const first = $('param-temperature').closest('details').parentElement;
  first.prepend(panel);
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && mode) stop(); });
  addEventListener('resize', stop);
  document.querySelectorAll('[data-tool]').forEach(b => b.addEventListener('click', stop));

  return { autoFix, shape, quarter, flip, straighten, heal, cut, back, batch, stop, mixColour: (i, key, v) => { mix[i][key] = v; band = i; picker.value = i; showMix(); applyMix(); } };
};
