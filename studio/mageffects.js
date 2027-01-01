/* 200 page effects for the magazine maker, ten families of twenty. Each is a short recipe of pixel steps, run in order.
   Sizes in a recipe are thousandths of the page width, so a small preview and the saved page look the same.
   Colours are fixed inks chosen for the effect. Nothing here is a copy of another product's filter. */
window.StudioMagazineEffects = (function () {
  'use strict';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  const Y = (r, g, b) => r * 0.299 + g * 0.587 + b * 0.114;
  // The same speckle every time for the same spot, so a page never shimmers between draws
  const noise = (x, y, s) => { let n = (x * 374761393 + y * 668265263 + s * 982451653) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const smooth = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (noise(i, j, s) * (1 - u) + noise(i + 1, j, s) * u) * (1 - v) + (noise(i, j + 1, s) * (1 - u) + noise(i + 1, j + 1, s) * u) * v; };

  // Every pixel through a function of its own colour
  const each = (im, f) => { const d = im.data; for (let i = 0; i < d.length; i += 4) { const o = f(d[i], d[i + 1], d[i + 2]); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; } };
  // Every pixel with its place
  const at = (im, f) => { const { data: d, width: W, height: H } = im; for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) f(d, i, x, y); };
  const lut = (f) => { const t = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) t[v] = f(v / 255) * 255; return t; };
  const ramp = (stops) => { const c = stops.map(rgb), t = []; for (let v = 0; v < 256; v++) { const p = v / 255 * (c.length - 1), i = Math.min(c.length - 2, Math.floor(p)), a = p - i; t.push([0, 1, 2].map(k => c[i][k] + (c[i + 1][k] - c[i][k]) * a)); } return t; };
  const screen = (a, b) => 255 - (255 - a) * (255 - b) / 255, mul = (a, b) => a * b / 255, soft = (a, b) => { const x = a / 255, y = b / 255; return 255 * ((1 - 2 * y) * x * x + 2 * y * x); }, over = (a, b) => a < 128 ? 2 * a * b / 255 : 255 - 2 * (255 - a) * (255 - b) / 255;
  const MODES = { screen, mul, soft, over, add: (a, b) => a + b, normal: (a, b) => b };

  // A quick blur of a copy: two passes along and down
  function blurred(im, r) {
    const { width: W, height: H } = im, a = new Uint8ClampedArray(im.data), b = new Uint8ClampedArray(a.length);
    r = Math.max(1, Math.round(r));
    const pass = (src, out, n, m, step, jump) => {
      for (let j = 0; j < m; j++) for (let c = 0; c < 4; c++) {
        const base = j * jump + c;
        let sum = 0;
        for (let i = -r; i <= r; i++) sum += src[base + clamp(i, 0, n - 1) * step];
        for (let i = 0; i < n; i++) { out[base + i * step] = sum / (2 * r + 1); sum += src[base + Math.min(n - 1, i + r + 1) * step] - src[base + Math.max(0, i - r) * step]; }
      }
    };
    for (let k = 0; k < 2; k++) { pass(a, b, W, H, 4, W * 4); pass(b, a, H, W, W * 4, 4); }
    return a;
  }
  // The colour at a place, held inside the picture
  const get = (d, W, H, x, y) => (clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1)) * 4;
  // How far inside a screen cell a point is, for each shape of mark: 0 at the middle, 1 at the edge
  const MARKS = {
    dot: (a, b) => Math.hypot(a, b) / 0.707, line: (a, b) => Math.abs(b) * 2, square: (a, b) => Math.max(Math.abs(a), Math.abs(b)) * 2,
    diamond: (a, b) => Math.abs(a) + Math.abs(b), cross: (a, b) => Math.min(Math.abs(a), Math.abs(b)) * 2.6, ring: (a, b) => Math.abs(Math.hypot(a, b) - 0.34) * 3.4,
    wave: (a, b) => Math.abs(b - Math.sin(a * Math.PI * 2) * 0.22) * 2.4, brick: (a, b) => Math.max(Math.abs(a) * 1.4, Math.abs(b) * 2.6)
  };
  // The cell a pixel falls in on a turned screen, as offsets from its middle, and where that middle is
  const cell = (x, y, size, cos, sin) => { const u = (x * cos + y * sin) / size, v = (-x * sin + y * cos) / size, cu = Math.floor(u) + 0.5, cv = Math.floor(v) + 0.5; return [u - cu, v - cv, (cu * cos - cv * sin) * size, (cu * sin + cv * cos) * size]; };
  const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];

  /* ---------------------------------------------------------------- THE STEPS. u is one thousandth of the page width in pixels */
  const OPS = {
    // lift of the blacks, middle brightness, top of the whites, contrast S (-1 to 1)
    tone(im, u, lift, gamma, gain, s) { const t = lut(v => { let q = Math.pow(v, 1 / gamma); q += s * (q * q * (3 - 2 * q) - q) * 1.6; return lift + clamp(q, 0, 1) * (gain - lift); }); each(im, (r, g, b) => [t[r], t[g], t[b]]); },
    // one channel bent on its own: 0 red, 1 green, 2 blue
    chan(im, u, k, lift, gamma, gain) { const t = lut(v => lift + Math.pow(v, 1 / gamma) * (gain - lift)), d = im.data; for (let i = k; i < d.length; i += 4) d[i] = t[d[i]]; },
    sat(im, u, s) { each(im, (r, g, b) => { const l = Y(r, g, b); return [l + (r - l) * s, l + (g - l) * s, l + (b - l) * s]; }); },
    // black and white through a colour filter
    bw(im, u, wr, wg, wb) { const n = wr + wg + wb; each(im, (r, g, b) => { const l = (r * wr + g * wg + b * wb) / n; return [l, l, l]; }); },
    mix(im, u, a, b, c, d, e, f, g, h, i) { each(im, (r, q, s) => [r * a + q * b + s * c, r * d + q * e + s * f, r * g + q * h + s * i]); },
    hue(im, u, deg) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = (1 - c) / 3, q = Math.sqrt(1 / 3) * s; OPS.mix(im, u, c + k, k - q, k + q, k + q, c + k, k - q, k - q, k + q, c + k); },
    map(im, u, ...stops) { const t = ramp(stops); each(im, (r, g, b) => t[Y(r, g, b) | 0]); },
    // colour in the shadows and in the highlights
    split(im, u, low, high, amt) { const a = rgb(low), b = rgb(high); each(im, (r, g, bl) => { const l = Y(r, g, bl) / 255, p = (1 - l) * (1 - l) * amt, q = l * l * amt; return [r + (a[0] - r) * p + (b[0] - r) * q, g + (a[1] - g) * p + (b[1] - g) * q, bl + (a[2] - bl) * p + (b[2] - bl) * q]; }); },
    wash(im, u, mode, col, amt) { const c = rgb(col), f = MODES[mode]; each(im, (r, g, b) => [r + (f(r, c[0]) - r) * amt, g + (f(g, c[1]) - g) * amt, b + (f(b, c[2]) - b) * amt]); },
    // colour running across the page: 0 down, 90 across
    sweep(im, u, mode, deg, from, to, amt) { const t = ramp([from, to]), f = MODES[mode], a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), { width: W, height: H } = im; at(im, (d, i, x, y) => { const p = t[clamp((((x / W - 0.5) * s + (y / H - 0.5) * c) + 0.5) * 255, 0, 255) | 0]; for (let k = 0; k < 3; k++) d[i + k] += (f(d[i + k], p[k]) - d[i + k]) * amt; }); },
    // a pool of coloured light; place in parts of the picture, reach in parts of its longer side
    leak(im, u, col, px, py, reach, amt) { const c = rgb(col), { width: W, height: H } = im, R = Math.max(W, H) * reach; at(im, (d, i, x, y) => { const q = 1 - Math.hypot(x - px * W, y - py * H) / R; if (q <= 0) return; const a = q * q * amt; for (let k = 0; k < 3; k++) d[i + k] += (screen(d[i + k], c[k]) - d[i + k]) * a; }); },
    edge(im, u, col, amt, start) { const c = rgb(col), { width: W, height: H } = im; at(im, (d, i, x, y) => { const q = clamp((Math.hypot(x / W - 0.5, y / H - 0.5) * 1.414 - start) / (1 - start), 0, 1), a = q * q * amt; for (let k = 0; k < 3; k++) d[i + k] += (c[k] - d[i + k]) * a; }); },
    grain(im, u, amt, size, colour) { const z = Math.max(1, size * u); at(im, (d, i, x, y) => { const a = smooth(x / z, y / z, 1) - 0.5; for (let k = 0; k < 3; k++) d[i + k] += (colour ? smooth(x / z, y / z, 2 + k) - 0.5 : a) * amt * 255; }); },
    blur(im, u, r) { im.data.set(blurred(im, r * u)); },
    // light spilling from the bright parts
    bloom(im, u, from, r, amt, col) { const c = rgb(col || 'ffffff'), t = { width: im.width, height: im.height, data: new Uint8ClampedArray(im.data) }; each(t, (R, G, B) => { const q = clamp((Y(R, G, B) / 255 - from) / (1 - from), 0, 1); return [c[0] * q, c[1] * q, c[2] * q]; }); const b = blurred(t, r * u), d = im.data; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] += (screen(d[i + k], b[i + k]) - d[i + k]) * amt; },
    // a dreamy copy laid back over the sharp one
    haze(im, u, mode, r, amt) { const b = blurred(im, r * u), d = im.data, f = MODES[mode]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] += (f(d[i + k], b[i + k]) - d[i + k]) * amt; },
    sharp(im, u, r, amt) { const b = blurred(im, r * u), d = im.data; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] += (d[i + k] - b[i + k]) * amt; },
    post(im, u, n) { const t = lut(v => Math.round(v * (n - 1)) / (n - 1)); each(im, (r, g, b) => [t[r], t[g], t[b]]); },
    cut(im, u, level, dark, light) { const a = rgb(dark), b = rgb(light); each(im, (r, g, bl) => Y(r, g, bl) < level * 255 ? a : b); },
    solar(im, u, from) { const t = lut(v => v > from ? 1 - v : v); each(im, (r, g, b) => [t[r], t[g], t[b]]); },
    neg(im) { each(im, (r, g, b) => [255 - r, 255 - g, 255 - b]); },
    // one screen of marks: darker places get bigger ones
    screen(im, u, size, deg, mark, ink, paper) {
      const s = Math.max(2.5, size * u), a = deg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), f = MARKS[mark], I = rgb(ink), P = rgb(paper), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im;
      at(im, (d, i, x, y) => {
        const [a1, b1, mx, my] = cell(x, y, s, cos, sin), j = get(src, W, H, mx, my), dark = 1 - Y(src[j], src[j + 1], src[j + 2]) / 255;
        const q = clamp((Math.sqrt(dark) * 1.08 - f(a1, b1)) * s * 0.5 + 0.5, 0, 1);
        for (let k = 0; k < 3; k++) d[i + k] = P[k] + (I[k] - P[k]) * q;
      });
    },
    // the four-colour press, each ink on its own angle
    cmyk(im, u, size, turn, shift) {
      const s = Math.max(3, size * u), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im;
      const inks = [[15, 0, [0, 174, 239]], [75, 1, [236, 0, 140]], [0, 2, [255, 236, 0]], [45, 3, [26, 22, 24]]].map(([deg, k, c]) => [Math.cos((deg + turn) * Math.PI / 180), Math.sin((deg + turn) * Math.PI / 180), k, c]);
      at(im, (d, i, x, y) => {
        let r = 250, g = 248, b = 242;
        for (const [cos, sin, n, c] of inks) {
          const [a1, b1, mx, my] = cell(x + (n - 1.5) * shift * u, y, s, cos, sin), j = get(src, W, H, mx, my), black = 1 - Math.max(src[j], src[j + 1], src[j + 2]) / 255;
          const v = n === 3 ? black : (1 - src[j + n] / 255 - black) / Math.max(0.001, 1 - black), q = clamp((Math.sqrt(Math.max(0, v)) * 0.72 - Math.hypot(a1, b1)) * s + 0.5, 0, 1);
          r += (r * c[0] / 255 - r) * q; g += (g * c[1] / 255 - g) * q; b += (b * c[2] / 255 - b) * q;
        }
        d[i] = r; d[i + 1] = g; d[i + 2] = b;
      });
    },
    // flat inks pulled one after another, each a little out of register
    riso(im, u, paper, size, ...plates) {
      const P = rgb(paper), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im, z = Math.max(1, size * u);
      const list = plates.map(p => { const [col, ch, dx, dy] = p.split(','); return [rgb(col), +ch, +dx * u, +dy * u]; });
      at(im, (d, i, x, y) => {
        const o = [P[0], P[1], P[2]];
        list.forEach(([c, ch, dx, dy], n) => {
          const j = get(src, W, H, x - dx, y - dy), v = ch === 3 ? 1 - Y(src[j], src[j + 1], src[j + 2]) / 255 : 1 - src[j + ch] / 255, q = clamp((v - smooth(x / z, y / z, 7 + n)) * 2.2 + v * 0.35, 0, 1);
          for (let k = 0; k < 3; k++) o[k] += (o[k] * c[k] / 255 - o[k]) * q;
        });
        d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2];
      });
    },
    // ordered dots of two or more colours
    dither(im, u, size, ...cols) {
      const c = cols.map(rgb), n = c.length, z = Math.max(1, Math.round(size * u)), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im;
      at(im, (d, i, x, y) => {
        const cx = Math.floor(x / z), cy = Math.floor(y / z), j = get(src, W, H, cx * z + z / 2, cy * z + z / 2), l = Y(src[j], src[j + 1], src[j + 2]) / 255 * (n - 1);
        const k = Math.min(n - 2, Math.floor(l)), pick = c[l - k > (BAYER[(cy & 7) * 8 + (cx & 7)] + 0.5) / 64 ? k + 1 : k];
        d[i] = pick[0]; d[i + 1] = pick[1]; d[i + 2] = pick[2];
      });
    },
    // blocks, optionally brick-laid, with a dark join between them
    blocks(im, u, size, join, brick) {
      const z = Math.max(2, Math.round(size * u)), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im;
      at(im, (d, i, x, y) => {
        const row = Math.floor(y / z), off = brick && row & 1 ? z / 2 : 0, col = Math.floor((x + off) / z), j = get(src, W, H, col * z - off + z / 2, row * z + z / 2), g = join && ((x + off) % z < z * join || y % z < z * join) ? 0.45 : 1;
        for (let k = 0; k < 3; k++) d[i + k] = src[j + k] * g;
      });
    },
    // scattered glass: each point takes a neighbour's colour
    scatter(im, u, reach, size) { const z = Math.max(1, size * u), r = reach * u, src = new Uint8ClampedArray(im.data), { width: W, height: H } = im; at(im, (d, i, x, y) => { const j = get(src, W, H, x + (smooth(x / z, y / z, 11) - 0.5) * r * 2, y + (smooth(x / z, y / z, 12) - 0.5) * r * 2); for (let k = 0; k < 3; k++) d[i + k] = src[j + k]; }); },
    // red and blue pulled apart
    shift(im, u, rx, ry, bx, by) { const src = new Uint8ClampedArray(im.data), { width: W, height: H } = im; at(im, (d, i, x, y) => { d[i] = src[get(src, W, H, x + rx * u, y + ry * u)]; d[i + 2] = src[get(src, W, H, x + bx * u, y + by * u) + 2]; }); },
    // rows pushed sideways in bands
    tear(im, u, band, reach, seed) { const z = Math.max(1, band * u), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im; at(im, (d, i, x, y) => { const row = Math.floor(y / z), push = noise(row, 1, seed) > 0.62 ? (noise(row, 2, seed) - 0.5) * reach * u * 2 : 0, j = get(src, W, H, x + push, y); for (let k = 0; k < 3; k++) d[i + k] = src[j + k]; }); },
    ripple(im, u, amp, length, deg) { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im; at(im, (d, i, x, y) => { const w = Math.sin((x * c + y * s) / (length * u) * Math.PI * 2) * amp * u, j = get(src, W, H, x - s * w, y + c * w); for (let k = 0; k < 3; k++) d[i + k] = src[j + k]; }); },
    // ribbed glass standing in strips
    ribs(im, u, width, pull) { const z = Math.max(3, width * u), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im; at(im, (d, i, x, y) => { const p = (x % z) / z - 0.5, j = get(src, W, H, x + p * z * pull, y), light = 1 + p * 0.22; for (let k = 0; k < 3; k++) d[i + k] = src[j + k] * light; }); },
    // a smear towards one side, or out from the middle
    smear(im, u, len, deg) { const a = deg * Math.PI / 180, src = new Uint8ClampedArray(im.data), { width: W, height: H } = im, sx = Math.cos(a) * len * u / 8, sy = Math.sin(a) * len * u / 8; at(im, (d, i, x, y) => { let r = 0, g = 0, b = 0; for (let n = -4; n <= 4; n++) { const j = get(src, W, H, x + sx * n, y + sy * n); r += src[j]; g += src[j + 1]; b += src[j + 2]; } d[i] = r / 9; d[i + 1] = g / 9; d[i + 2] = b / 9; }); },
    rush(im, u, pull) { const src = new Uint8ClampedArray(im.data), { width: W, height: H } = im; at(im, (d, i, x, y) => { let r = 0, g = 0, b = 0; for (let n = 0; n < 10; n++) { const q = 1 - n * pull / 10, j = get(src, W, H, W / 2 + (x - W / 2) * q, H / 2 + (y - H / 2) * q); r += src[j]; g += src[j + 1]; b += src[j + 2]; } d[i] = r / 10; d[i + 1] = g / 10; d[i + 2] = b / 10; }); },
    // four-way or two-way mirror
    mirror(im, u, ways) { const src = new Uint8ClampedArray(im.data), { width: W, height: H } = im; at(im, (d, i, x, y) => { const j = get(src, W, H, x < W / 2 ? x : W - 1 - x, ways === 4 ? (y < H / 2 ? y : H - 1 - y) : y); for (let k = 0; k < 3; k++) d[i + k] = src[j + k]; }); },
    lines(im, u, period, strength, deg, col) { const z = Math.max(2, period * u), a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), C = rgb(col); at(im, (d, i, x, y) => { const q = (0.5 - 0.5 * Math.cos((x * s + y * c) / z * Math.PI * 2)) * strength; for (let k = 0; k < 3; k++) d[i + k] += (C[k] - d[i + k]) * q; }); },
    // the outlines, drawn in one ink on one paper, or glowing over black
    trace(im, u, ink, paper, boost, r) {
      const I = rgb(ink), P = rgb(paper), src = blurred(im, Math.max(1, r * u)), { width: W, height: H } = im, l = new Float32Array(W * H), step = Math.max(1, Math.round(u * 1.4));
      for (let i = 0; i < l.length; i++) l[i] = Y(src[i * 4], src[i * 4 + 1], src[i * 4 + 2]);
      const v = (x, y) => l[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)];
      at(im, (d, i, x, y) => { const gx = v(x + step, y) - v(x - step, y), gy = v(x, y + step) - v(x, y - step), q = clamp(Math.hypot(gx, gy) / 255 * boost, 0, 1); for (let k = 0; k < 3; k++) d[i + k] = P[k] + (I[k] - P[k]) * q; });
    },
    // outlines laid over the picture in ink
    outline(im, u, ink, boost) { const t = { width: im.width, height: im.height, data: new Uint8ClampedArray(im.data) }; OPS.trace(t, u, '000000', 'ffffff', boost, 1); const d = im.data, I = rgb(ink); for (let i = 0; i < d.length; i += 4) { const q = 1 - t.data[i] / 255; for (let k = 0; k < 3; k++) d[i + k] += (I[k] - d[i + k]) * q; } },
    // pen strokes that build up as places get darker
    hatch(im, u, gap, ink, paper, angle, layers) {
      const I = rgb(ink), P = rgb(paper), z = Math.max(3, gap * u), src = new Uint8ClampedArray(im.data), set = [0, 90, 45, -45].slice(0, layers).map(a => (a + angle) * Math.PI / 180).map(a => [Math.cos(a), Math.sin(a)]);
      at(im, (d, i, x, y) => {
        const dark = 1 - Y(src[i], src[i + 1], src[i + 2]) / 255, wob = (smooth(x / z / 3, y / z / 3, 21) - 0.5) * z * 0.5;
        let q = 0;
        set.forEach(([c, s], n) => { if (dark > (n + 0.6) / (layers + 1)) { const p = Math.abs(((x * s + y * c + wob) / z % 1 + 1) % 1 - 0.5) * 2; q = Math.max(q, clamp((p - 0.55) * 3, 0, 1)); } });
        for (let k = 0; k < 3; k++) d[i + k] = P[k] + (I[k] - P[k]) * q;
      });
    },
    // dots scattered by hand, thicker in the shadows
    stipple(im, u, size, ink, paper) { const I = rgb(ink), P = rgb(paper), z = Math.max(1, size * u); at(im, (d, i, x, y) => { const q = smooth(x / z, y / z, 31) * 0.72 + 0.14 > Y(d[i], d[i + 1], d[i + 2]) / 255 ? 1 : 0; for (let k = 0; k < 3; k++) d[i + k] = P[k] + (I[k] - P[k]) * q; }); },
    // short strokes of paint: each dab keeps one colour
    daub(im, u, size) { const z = Math.max(2, size * u), src = new Uint8ClampedArray(im.data), { width: W, height: H } = im; at(im, (d, i, x, y) => { const ox = (smooth(x / z, y / z, 41) - 0.5) * z * 2.4, oy = (smooth(x / z, y / z, 42) - 0.5) * z * 2.4, j = get(src, W, H, (Math.floor((x + ox) / z) + 0.5) * z, (Math.floor((y + oy) / z) + 0.5) * z), light = 0.94 + smooth(x / z * 3, y / z * 0.6, 43) * 0.12; for (let k = 0; k < 3; k++) d[i + k] = src[j + k] * light; }); },
    emboss(im, u, depth, flat) { const src = new Uint8ClampedArray(im.data), { width: W, height: H } = im, o = Math.max(1, Math.round(depth * u)), F = rgb(flat); at(im, (d, i, x, y) => { const a = get(src, W, H, x - o, y - o), b = get(src, W, H, x + o, y + o), q = (Y(src[b], src[b + 1], src[b + 2]) - Y(src[a], src[a + 1], src[a + 2])) * 1.3; for (let k = 0; k < 3; k++) d[i + k] = F[k] + q; }); },
    // paper: fibres, then brown age spots, folds, dust, scratches
    fibre(im, u, amt) { const z = Math.max(1, u); at(im, (d, i, x, y) => { const q = (smooth(x / z / 7, y / z, 51) + smooth(x / z, y / z / 7, 52) + smooth(x / z / 30, y / z / 30, 53) - 1.5) * amt * 70; d[i] += q; d[i + 1] += q; d[i + 2] += q; }); },
    foxing(im, u, amt, size) { const z = Math.max(2, size * u), c = [120, 78, 36]; at(im, (d, i, x, y) => { const q = clamp((smooth(x / z, y / z, 61) * 0.7 + smooth(x / z * 3.1, y / z * 3.1, 62) * 0.3 - 0.66) * 5, 0, 1) * amt; for (let k = 0; k < 3; k++) d[i + k] += (mul(d[i + k], c[k]) - d[i + k]) * q; }); },
    crease(im, u, across, down, amt) { const { width: W, height: H } = im, z = Math.max(1, u * 5); at(im, (d, i, x, y) => { let q = 0; for (const [n, p, len] of [[across, y, H], [down, x, W]]) for (let k = 1; k <= n; k++) { const e = (p - len * k / (n + 1)) / z; if (Math.abs(e) < 3) q += e * Math.exp(-e * e) * 150 * amt; } d[i] += q; d[i + 1] += q; d[i + 2] += q; }); },
    dust(im, u, amt, col) { const z = Math.max(1, u * 2.4), C = rgb(col); at(im, (d, i, x, y) => { if (smooth(x / z, y / z, 71) * smooth(x / z / 2.3, y / z / 2.3, 72) > 1 - amt) { d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; } }); },
    scratch(im, u, n, col) { const C = rgb(col), { width: W, height: H } = im, w = Math.max(1, u * 0.8), marks = Array.from({ length: n }, (_, k) => [noise(k, 1, 81) * W, (noise(k, 2, 81) - 0.5) * 0.12, noise(k, 3, 81) * H, (0.15 + noise(k, 4, 81) * 0.7) * H]); at(im, (d, i, x, y) => { for (const [px, lean, top, len] of marks) if (y > top && y < top + len && Math.abs(x - px - (y - top) * lean) < w) { for (let k = 0; k < 3; k++) d[i + k] += (C[k] - d[i + k]) * 0.75; return; } }); },
    // a plain band round the picture, uneven like a printed edge
    rim(im, u, width, col, rough) { const C = rgb(col), { width: W, height: H } = im, z = Math.max(2, u * 14); at(im, (d, i, x, y) => { if (Math.min(x, y, W - 1 - x, H - 1 - y) < width * u + (smooth(x / z, y / z, 91) - 0.5) * rough * u * 2) { d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; } }); }
  };

  /* ---------------------------------------------------------------- THE EFFECTS  "Name|step a b;step c" */
  const FAMILIES = [];
  const family = (id, name, note, list) => FAMILIES.push({ id, name, note, list: list.trim().split('\n') });

  family('dark', 'Darkroom', 'Black and white prints, each with its own filter, paper tone and grain.', `
Silver print|bw .3 .59 .11;tone .02 1 .98 .35;grain .08 2 0
Red filter sky|bw .9 .1 0;tone 0 .9 1 .7
Green filter skin|bw .1 .8 .1;tone .05 1.15 .97 .15
Blue plate|bw 0 .15 .85;tone .03 1.1 1 .45;grain .06 1.5 0
Pushed reportage|bw .33 .5 .17;tone 0 1.05 1 .9;grain .34 3 0
Coarse street|bw .4 .4 .2;tone .04 .82 1 .6;grain .5 6 0
Selenium|bw .3 .59 .11;tone 0 .95 .97 .4;split 2a1a33 e9e4ea .75
Gold tone|bw .3 .59 .11;split 2e1d0a ffe3ac .8;tone .05 1.05 .98 .15
Cyanotype|bw .3 .59 .11;map 0b2445 1f5d8f b9d6e0 f4f1e6;fibre .6
Platinum|bw .3 .59 .11;tone .16 1.1 .9 -.2;split 3a332a f2ecdc .6
Lith print|bw .5 .4 .1;map 0d0906 5a2c12 d99a62 fbe9cf;grain .2 3 0;tone 0 .85 1 .5
Glowing portrait|bw .5 .4 .1;haze screen 14 .5;tone .02 .9 .98 .4
Deep noir|bw .35 .5 .15;tone 0 .62 .94 .8;edge 000000 .85 .25
Bleach pale|bw .2 .7 .1;tone .2 1.7 1 .1;grain .1 2 0
Infrared foliage|bw -.2 1.6 -.4;tone .02 1.1 1 .3;bloom .6 12 .7
Solar print|bw .3 .59 .11;solar .55;tone 0 1.2 1 .6;tone 0 1.5 1 .2
Paper negative|bw .3 .59 .11;neg;tone .08 1.1 .94 .25;fibre .8
Soft lead|bw .25 .6 .15;haze normal 5 .7;tone .18 1.15 .86 0;grain .14 2 0
Warm fibre|bw .3 .59 .11;wash mul f3e3c3 .9;fibre .5;tone .04 1 1 .2
Cold steel|bw .2 .3 .5;split 08131f e4f1ff .85;sharp 3 .9
`);
  family('colour', 'Colour film', 'Colour handling from slide to faded negative, each a different balance.', `
Rich slide|tone 0 .92 1 .55;sat 1.45
Soft negative|tone .08 1.12 .96 -.15;sat .82;split 2b4a48 ffe6c4 .35
Cross process|chan 0 0 .8 1;chan 2 .22 1.1 .8;chan 1 0 1.15 1;tone 0 1 1 .4
Teal and amber|split 0a5b66 ffb45e .7;tone 0 1 1 .3
Rose morning|split 5c3a63 ffd3d0 .65;tone .1 1.15 .98 -.1
Forest stock|mix .85 .1 .05 .05 1 -.05 .1 .15 .75;split 14291c e6efc9 .5;tone .03 .95 .97 .25
Desert heat|mix 1.1 .15 -.15 .05 .95 0 0 .05 .8;tone .02 .95 1 .35;wash soft ff9a3c .45
Winter clear|chan 0 0 .85 .96;chan 2 .04 1.18 1;tone .02 1.05 1 .2;sat .9
Faded album|tone .2 1.1 .88 -.2;sat .55;wash mul fde6c8 .7
Tungsten night|mix .9 0 .1 0 .95 .05 .1 .1 1.1;chan 2 .08 1.25 1;chan 0 0 .82 1;tone 0 .9 1 .35
Green shift|chan 1 .1 1.2 .96;chan 0 0 .88 .95;sat .75;grain .12 2 1
Magenta cast|chan 1 0 .74 .95;chan 2 .06 1.08 1;sat 1.15
Bleach bypass|haze over 1 .75;sat .35;tone .03 .95 1 .3;grain .14 2 0
Technicolour three|mix 1.4 -.3 -.1 -.15 1.3 -.15 -.1 -.35 1.45;tone 0 1 1 .35
Two strip|mix 1 0 0 0 .6 .4 0 .6 .4;sat 1.25;tone .05 1.05 .95 .2
Pastel day|tone .24 1.35 1 -.25;sat .9;haze screen 6 .25
Punch magazine|sharp 6 .8;sat 1.7;tone 0 1 1 .45
Muted editorial|sat .45;tone .07 1 .93 .15;split 223344 f5efe2 .45
Expired roll|split 3b1d52 fff0a8 .75;grain .22 4 1;leak ff5a2a 0 .15 .7 .8
Orange fade|sweep screen 0 000000 ff7b00 .45;tone .06 1 .95 0;sat .8
`);
  family('press', 'Press and print', 'Screens, plates and newsprint: round dot, line, cross and four-colour.', `
Newsprint dot|tone 0 1.1 1 .3;screen 9 45 dot 1d1b19 d9d3c3;fibre .4
Fine magazine screen|screen 4.5 45 dot 14120f faf7ef
Giant dot poster|screen 26 15 dot 101010 f6f2e8
Line screen level|screen 9 0 line 17130f f1ead9
Line screen steep|screen 11 -62 line 102a4c eee8da
Square dot|screen 11 30 square 201a14 efe6d2
Diamond dot|screen 12 0 diamond 301320 f7e9e2
Cross screen|screen 13 45 cross 111418 ecebe4
Ring screen|screen 16 20 ring 0f2f2a f0ecd9
Wave engraving|screen 12 12 wave 20140c f3e7cc
Brick screen|screen 14 0 brick 3a150c f2dfc4
Four colour press|cmyk 8 0 0
Coarse four colour|cmyk 18 0 0
Misprinted press|cmyk 9 8 5
Comic page|post 4;sat 1.5;cmyk 12 30 0;outline 15100c 3.5
Red top daily|screen 8 45 dot b4141e f4eee2
Blue pencil proof|screen 6 75 line 1f4fa0 fbfbf7
Yellow pages|screen 7 45 dot 1a1610 f3d54e;fibre .5
Pink financial|bw .3 .59 .11;tone .06 1.15 .95 .1;screen 5 45 dot 2b211c f7d9c4
Green sheet|screen 10 -30 dot 07351f cfe8c4
`);
  family('riso', 'Riso and silkscreen', 'Flat spot inks pulled one at a time, slightly out of register.', `
Fluoro pink and blue|riso f4efe2 2 0078bf,0,-3,0 ff48b0,1,3,2
Red and black pull|riso f2ead8 2.5 e3342f,1,2,-2 111111,3,-2,1
Teal and orange|riso f6f0e0 2 00838a,0,0,3 ff6c2f,2,-4,0
Yellow and violet|riso f7f3ea 2 ffd800,2,3,3 5b3a96,1,-2,-1
Three drum|riso f5f0e1 1.8 0078bf,0,-4,0 ff48b0,1,0,3 ffe800,2,4,-2
Green and gold|riso efe6cf 2 1f6b4a,0,0,0 c99a1e,2,5,4
Solo blue|riso f3efe4 3 1d3fae,3,0,0
Solo fluoro orange|riso f6f1e6 4.5 ff5a1f,3,0,0
Burgundy on sand|riso e8d9b8 2 7a1f2b,3,0,0;fibre .7
Wide register|riso f4eee0 2 00a0c6,0,-12,-4 ef3e5b,1,12,4
Mint and brick|riso e9f3e8 3 b5482f,1,2,0 2f9e7e,0,-2,0
Sun and sea|riso fdf6e3 2.2 1b6ca8,0,2,2 f7b32b,2,-2,-2 d7263d,1,0,6
Night print|riso 1c1830 2 ff4fa3,0,-3,0 58e6d9,1,3,0;neg
Cut stencil|post 3;riso f1e7d0 1 c8321e,1,0,0 16130f,3,3,3
Poster four ink|post 4;riso f8f1dc 1.4 1a8fb5,0,-2,0 e0457b,1,2,0 f4c20d,2,0,-2 231f20,3,0,0
Screen print grain|post 3;map 211a3a d1495b f2e8c9;grain .3 3 0
Flat three tone|cut .38 241915 f3d9a4;grain .1 2 0;sharp 4 .5
Silk on black|cut .52 101010 e7b43c;fibre .9
Posterised flats|post 3;sat 1.9;blur 2;post 4
Hand pulled|post 5;map 0e3b43 357266 e0a458 f5eedc;shift 2 2 -2 -1;grain .18 5 0
`);
  family('duo', 'Duotone and colour maps', 'The picture redrawn in two to five chosen colours.', `
Indigo cream|map 1b1f4d f3ead2
Oxblood rose|map 3d0b12 f6c9c4
Pine and lime|map 0b2b26 d6f26a
Navy coral|map 0a1a33 ff7a6b
Plum butter|map 3a0f45 ffe79a
Cocoa sky|map 35180c 9fd3f2
Black lime|map 050505 c6ff2e
Violet peach|map 2a1466 ffbd8a
Electric blue|map 0015ff f7f7ff
Signal red|map 14080a e4191f ffffff
Sunset bands|map 1a0b3b 8c1c6b e84a4a ffb13b fff3c4
Deep sea|map 010b18 03455c 08a08a d8fff1
Saffron court|map 2b0d05 b3340f ff9d00 fff0c2
Orchid field|map 13061f 6b2a8c e56bb0 ffe3ef
Moss and stone|map 141a10 4f5d2f a8a67a eeeadb
Steel rose|map 111827 6b7a90 e8a0a8 fff5f0
Reverse indigo|map f3ead2 1b1f4d
Split vermilion|split 002a8f ff4d00 1;tone 0 1 1 .4
Across the page|bw .3 .59 .11;sweep mul 90 ff2d75 ffd400 .9
Top to tide|bw .3 .59 .11;sweep screen 0 5a00b5 00564f .85;tone 0 .9 1 .3
`);
  family('paper', 'Archive and paper', 'Age, folds, spots and dust, as if lifted from an old bound volume.', `
Old album sepia|bw .3 .59 .11;map 24160b 8a6a47 f0e2c4;edge 2a1b0c .6 .4
Foxed pages|sat .6;wash mul f0e0b8 .85;foxing .85 22
Heavy foxing|bw .3 .59 .11;wash mul e9d5a4 1;foxing 1 44;fibre .8
Folded once|tone .07 1 .95 0;crease 1 0 1;fibre .6
Folded in four|sat .6;wash mul dcc796 .9;crease 1 1 2.2;edge 5a4020 .5 .35
Pocket copy|crease 3 2 .9;edge 8a6a3a .55 .5;grain .12 3 0;sat .7
Library dust|tone .1 1.05 .92 0;dust .28 f5f0e0;sat .65
Ink spots|dust .3 1a120a;wash mul f7ecd2 .7;sat .8
Scratched print|bw .3 .59 .11;scratch 26 f2efe6;grain .18 2 0;tone .06 1 .94 .2
Projector damage|sat .4;scratch 60 140f0a;dust .22 ffffff;edge 000000 .6 .35;wash soft c8902e .5
Brittle newsprint|bw .3 .59 .11;tone .18 1 .82 .1;wash mul e8d39b .9;fibre 1.4
Water stained|leak 7a5a24 .1 .9 .7 0;wash mul f4e7c6 .6;sweep mul 0 ffffff b98d4a .6;fibre .5
Sun bleached shelf|sweep screen 90 000000 fff1cf .8;sat .6;tone .1 1.2 1 -.2
Deckle edge|rim 30 f3ecdc 12;wash mul f8f0dc .8;tone .08 1 .96 .1
Black mount|rim 44 14100d 3;bw .3 .59 .11;split 1c1208 fff0d0 .5
Tinted postcard|bw .3 .59 .11;sweep soft 0 4a90c8 c8873a .9;rim 22 f6efe0 2
Hand tinted|bw .3 .59 .11;wash soft e0788a .5;leak 6fbf73 .2 .85 .6 .7;leak 6fa8e0 .7 .1 .7 .7;fibre .4
Carbon copy|bw .3 .59 .11;map 1b2a5c c9d3ee f4f2ea;blur 1.4;grain .3 2 0
Photocopy of a copy|bw .3 .59 .11;sharp 4 2.5;tone 0 1 1 1;grain .45 2 0;cut .5 161616 eeeeea;dust .2 161616
Fax arrival|bw .3 .59 .11;blur 1;dither 3 222222 e9e6da;tear 5 8 3;lines 7 .18 0 ffffff
`);
  family('light', 'Light and glow', 'Bloom, leaks, mist and flare, from a soft morning to a burnt frame.', `
Window bloom|bloom .55 22 .85;tone .02 1.05 1 .1
Wide halo|bloom .3 90 1 ffb070;haze screen 40 .35
Red halation|bloom .68 14 1 ff3a1e;tone .02 1 .99 .25
Blue moonlight bloom|bw .3 .45 .25;map 050d24 3a5b8f dfeaff;bloom .5 30 .9 9fc2ff
Dream focus|haze screen 24 .75;tone 0 .82 1 .25
Soft shadows|haze mul 16 .7;tone .06 1.35 1 0
Morning mist|tone .22 1.15 .97 -.3;sweep screen 0 ffffff 000000 .6;haze normal 4 .35
Leak from left|leak ff3b00 0 .45 .8 1;leak ffb000 .08 .2 .5 .8
Leak from above|leak ffd24a .7 0 .8 1;sat 1.15
Twin leaks|leak ff2d6f 1 .1 .65 1;leak 2de0ff 0 .95 .65 .9
Burnt frame|leak fff2c0 1 .5 .75 1;leak ff5500 .92 .6 .95 .9;edge 2a0800 .7 .45
Spot from above|leak fff6df .5 .18 .65 .75;edge 000000 .92 .1;tone 0 .9 1 .3
White vignette|edge fffaf0 .95 .3;tone .05 1.1 1 0
Colour vignette|edge 2b0a4a .95 .2;split 1a0630 ffe9d6 .4
Golden rim light|edge ffb347 .75 .45;bloom .6 18 .6 ffcc80;split 3a1c05 ffe8b0 .5
Neon wash|sat 1.6;sweep over 55 ff007a 00e5ff .75;bloom .65 25 .6
Aurora|sweep screen 100 00ffa8 6a00ff .6;tone 0 .8 1 .35
Dusk sweep|sweep mul 0 6b5bd6 ff9a52 .85;tone .03 1.25 1 .15
Flash at night|leak ffffff .5 .45 .45 .65;edge 000000 .95 .18;sharp 3 .6;sat 1.2
Overexposed summer|tone .12 1.9 1 -.1;bloom .7 30 .7 fff3d0;sat 1.25
`);
  family('graphic', 'Graphic and poster', 'Flat shapes, hard tones, outlines and blocks for loud pages.', `
Hard two tone|cut .5 111111 f7f4ec
Red cut|cut .46 c1121f fdf0d5
Blue cut|cut .58 10307a e9eefb
Three step grey|bw .3 .59 .11;post 3;sharp 5 .4
Flat colour steps|post 4;sat 1.35
Paint by number|haze normal 6 1;post 5;outline 2a2320 5
Bold outlines|sat 1.3;post 6;outline 0b0b0b 7
White line over colour|sat 1.5;tone 0 .8 .9 .2;outline ffffff 6
Ink drawing|trace 131110 f6f1e4 5 1
Blueprint lines|trace e8f3ff 14406e 5.5 1.5
Neon outlines|trace 3dffb8 0a0614 6 1;bloom .3 10 1 3dffb8
Gold line on black|trace e9b949 0d0b08 4.5 2
Negative poster|neg;post 4;sat 1.6
Solar pop|solar .5;sat 2;tone 0 1.1 1 .6
Hue turned|hue 140;sat 1.4;post 5
Acid flip|hue -95;sat 1.8;solar .72
Pop quarters|mirror 4;post 4;sat 1.8
Book matched|mirror 2;tone 0 1 1 .3
Tile mosaic|blocks 30 .09 0
Brick wall print|blocks 42 .07 1;sat 1.25
`);
  family('signal', 'Screen and signal', 'Looks that come from tubes, tapes, pixels and broken files.', `
Tube scanlines|lines 7 .5 0 000000;bloom .5 8 .6;sat 1.2
Coarse raster|lines 18 .65 0 05070a;sharp 3 .5
Vertical shutter|lines 24 .6 90 0a0a0a
Diagonal blinds|lines 46 .5 45 ffffff
Colour fringe|shift 11 4 -11 -4;sharp 3 1.2;sat 1.5
Heavy split|shift 20 -6 -20 6;tone 0 1 1 .35
Worn tape|tear 14 26 5;shift 4 0 -4 0;grain .16 3 1;sat .8
Lost packets|tear 38 110 9;blocks 12 0 0
Big pixels|blocks 22 0 0
Eight bit|blocks 9 0 0;post 5;sat 1.3
Handheld green|dither 7 0f380f 306230 8bac0f 9bbc0f
One bit desk|dither 4 101010 f0f0e8
Amber terminal|dither 5 120800 ff9d00;lines 9 .35 0 000000
Four colour computer|dither 6 000000 ff55ff 55ffff ffffff
Night vision|bw .2 .7 .1;map 001000 16a016 d8ffc0;grain .3 2 0;edge 000000 .9 .35
Thermal camera|map 08005c 7a00c8 ff2a00 ffd000 ffffe0;blur 2.5
Security monitor|bw .3 .59 .11;tone .08 1.1 .9 .2;lines 11 .4 0 000000;tear 22 12 13;wash mul cfe8d4 1
Static channel|grain .75 5 1;tear 6 14 17;sat .6
Rolling wave|ripple 14 130 90;shift 3 0 -3 0
Projected slide|lines 5 .22 90 000000;lines 5 .22 0 000000;edge 000000 .55 .4;bloom .55 10 .7
`);
  family('studio', 'Artist’s studio', 'Pen, paint, glass and hand-made textures.', `
Cross hatch pen|hatch 10 141210 f5efe0 45 4
Fine pencil|bw .3 .59 .11;hatch 6 3c3c44 fbfaf6 30 3;fibre .5
Red chalk|hatch 13 9a3324 efe2c6 20 2;grain .2 4 0
Engraved banknote|hatch 7 16402f e4eedb 70 3;outline 16402f 3
Stipple ink|stipple 2.6 151311 f3ecdc
Coarse stipple|stipple 7 2a1b4d f2e6ee
Oil dabs|daub 14;sat 1.25;sharp 4 .6
Broad palette knife|daub 34;sat 1.4;tone 0 1 1 .25
Watercolour bleed|scatter 9 11;haze screen 7 .45;sat 1.15;fibre .7
Frosted glass|scatter 16 3
Ripple glass|ripple 11 58 0;ripple 11 58 90
Ribbed glass|ribs 34 .9
Fluted wide|ribs 92 1.5;tone .03 1.05 1 .2
Motion pan|smear 60 0;sharp 2 .3
Falling motion|smear 80 90;tone 0 1 1 .3
Speed zoom|rush .14;sat 1.2
Pressed relief|emboss 3 808080
Blind emboss paper|emboss 4 e9e3d4;fibre .8
Gouache flats|daub 9;post 5;sat 1.2;wash mul fbf3e0 .8
Charcoal|bw .3 .59 .11;smear 14 55;grain .5 5 0;tone 0 .9 .96 .7;fibre 1
`);

  const ALL = [];
  FAMILIES.forEach(f => f.list.forEach((line, n) => {
    const [name, recipe] = line.split('|');
    ALL.push({ id: f.id + n, name, family: f.id, steps: recipe.split(';').map(s => s.trim().split(/\s+/)) });
  }));
  const byId = new Map(ALL.map(e => [e.id, e]));
  const colourLike = /^[0-9a-f]{6}$|,|^[a-z]+$/i;

  // Runs an effect over a whole canvas. `pageWidth` is the page's width in the canvas's pixels; amount is 0 to 1.
  function apply(canvas, id, amount, pageWidth) {
    const fx = byId.get(id);
    if (!fx || !(amount > 0) || !canvas.width || !canvas.height) return false;
    const c = canvas.getContext('2d', { willReadFrequently: true }), W = canvas.width, H = canvas.height;
    const was = c.getImageData(0, 0, W, H), im = new ImageData(new Uint8ClampedArray(was.data), W, H), u = (pageWidth || W) / 1000;
    for (const [op, ...a] of fx.steps) OPS[op](im, u, ...a.map(v => colourLike.test(v) ? v : +v));
    const out = im.data, src = was.data, k = Math.min(1, amount);
    // Blend by the amount, and keep whatever was see-through that way
    for (let i = 0; i < out.length; i += 4) { if (k < 1) for (let n = 0; n < 3; n++) out[i + n] = src[i + n] + (out[i + n] - src[i + n]) * k; out[i + 3] = src[i + 3]; }
    c.putImageData(im, 0, 0);
    return true;
  }
  return { FAMILIES, ALL, byId, apply };
})();
