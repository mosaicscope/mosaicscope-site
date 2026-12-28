/* Built-in heads for MosaicScope Studio: a sculpted head with working lips, jaw, teeth and tongue, plus hair.

   The surface is found by shooting rays from the middle of the head at a smooth blend of simple forms, so
   every slider reshapes the whole head. Its rows of points run in loops around the mouth, like a hand-made
   character: loop 0 is the line between the lips, so the lips can part, stretch, round and press.
   Head units: the head is about 1.6 wide and 2.4 tall. +Z is the front. */
window.StudioHeads = function (api) {
  'use strict';
  const three = () => window.ThreeKit.THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const gs = (x, w) => Math.exp(-(x * x) / (w * w));
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

  const BASE = { width: 0, jaw: 0, chin: 0, cheeks: 0, brow: 0, noseLong: 0, noseWide: 0, noseUp: 0, lips: 0, mouthWide: 0, neck: 0, skull: 0, age: 0, skin: '#d9a184', lip: '#b5645c', freckles: 0, stubble: 0 };
  const TYPES = {
    Woman: { look: { jaw: -0.35, chin: -0.2, brow: -0.5, noseLong: -0.2, noseWide: -0.2, lips: 0.55, neck: -0.5, lip: '#b8505a', skin: '#e0ab8c' }, parts: [['eyes', 'Lashes', '#5a7d4c'], ['brows', 'Thin', '#4a2f1f'], ['ears', 'Natural'], ['hair', 'Long', '#4a2f1f']] },
    Man: { look: { jaw: 0.35, chin: 0.3, brow: 0.45, noseLong: 0.15, neck: 0.4, stubble: 0.5, skin: '#c98f6e', lip: '#a4625a' }, parts: [['eyes', 'Natural', '#4a6f94'], ['brows', 'Natural', '#2b1d14'], ['ears', 'Natural'], ['hair', 'Short', '#2b1d14']] },
    Child: { look: { width: 0.25, jaw: -0.6, chin: -0.7, cheeks: 0.7, brow: -0.8, noseLong: -0.7, noseUp: 0.6, lips: 0.2, mouthWide: -0.3, neck: -0.9, skull: 0.5, freckles: 0.6, skin: '#eab99a' }, parts: [['eyes', 'Natural', '#6a4a2c', 1.2], ['brows', 'Thin', '#8a5a2b'], ['ears', 'Natural', '', 0.95], ['hair', 'Messy', '#9a6430']] },
    Elder: { look: { jaw: -0.05, cheeks: -0.65, chin: 0.25, brow: 0.35, noseLong: 0.55, noseWide: 0.3, lips: -0.5, age: 1, skin: '#dcae93', lip: '#b07a70' }, parts: [['eyes', 'Natural', '#6f8796', 0.92], ['brows', 'Bushy', '#cfcac2'], ['ears', 'Natural', '', 1.15], ['hair', 'Balding', '#d8d4cc'], ['glasses', 'Round']] },
    Heavy: { look: { width: 0.7, jaw: 0.75, cheeks: 0.95, chin: -0.1, neck: 1, lips: 0.3, skin: '#b87a58', lip: '#8f4c48' }, parts: [['eyes', 'Natural', '#4b2f1c'], ['brows', 'Bushy', '#1c1310'], ['ears', 'Natural'], ['hair', 'Curly', '#1c1310'], ['beard', 'Full', '#1c1310']] },
    Hero: { look: { width: -0.05, jaw: 1, chin: 1.2, brow: 0.8, neck: 1.2, noseLong: 0.1, skull: -0.2, skin: '#7d4f36', lip: '#6d3c36' }, parts: [['eyes', 'Natural', '#3a2415', 0.95], ['brows', 'Natural', '#120c0a'], ['ears', 'Natural', '', 0.9], ['hair', 'Buzz', '#120c0a']] },
    Alien: { look: { width: 0.35, skull: 1.6, jaw: -1.2, chin: -0.7, cheeks: -0.5, brow: -1, noseLong: -1, noseWide: -0.8, lips: -0.8, mouthWide: -0.6, neck: -1.2, skin: '#8fb58a', lip: '#5f8a66' }, parts: [['eyes', 'Dot', '#07090c', 2.4]] },
    Goofy: { look: { width: -0.2, jaw: -0.3, chin: 1.5, cheeks: 0.4, noseLong: 1.7, noseWide: 1.2, noseUp: 0.4, mouthWide: 0.9, lips: 0.6, skull: 0.2, skin: '#e8a78a' }, parts: [['eyes', 'Big', '#3f7fd0', 1.05], ['brows', 'Bushy', '#c8602a'], ['ears', 'Natural', '', 1.6], ['hair', 'Mohawk', '#c8602a']] }
  };
  const SLIDERS = [['width', 'Head width'], ['skull', 'Skull size'], ['cheeks', 'Cheeks'], ['jaw', 'Jaw'], ['chin', 'Chin'], ['brow', 'Brow bone'], ['noseLong', 'Nose length'], ['noseWide', 'Nose width'], ['noseUp', 'Nose tip'], ['lips', 'Lip fullness'], ['mouthWide', 'Mouth width'], ['neck', 'Neck'], ['age', 'Age lines', 0, 1], ['freckles', 'Freckles', 0, 1], ['stubble', 'Stubble', 0, 1]];

  /* ---------------------------------------------------------------- FORM */
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const ball = (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r;
  const egg = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = Math.hypot(a, b, c), g = Math.hypot(a / rx, b / ry, c / rz); return g < 1e-6 ? -Math.min(rx, ry, rz) : k * (k - 1) / g; };
  const rod = (x, y, z, ax, ay, az, bx, by, bz, r0, r1) => { const dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); return Math.hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - mix(r0, r1, t); };
  const MY = -0.7, HINGE = [0, -0.28, -0.12], EYE = { x: 0.31, y: 0.05 };
  function field(L) {
    const w = 1 + L.width * 0.14, sk = 1 + L.skull * 0.13, jw = 1 + L.jaw * 0.2, ch = L.chin * 0.09, ck = L.cheeks, nl = 1 + L.noseLong * 0.28, nw = 1 + L.noseWide * 0.3, nu = L.noseUp * 0.07, br = L.brow, nk = 0.43 + L.neck * 0.07;
    const tipZ = 0.98 + 0.13 * nl, tipY = -0.31 - 0.05 * (nl - 1) * 2 + nu;
    return (px, y, z) => {
      const x = Math.abs(px);
      let d = egg(x, y, z, 0, 0.36 + 0.08 * (sk - 1), -0.12, 0.79 * w * sk, 0.86 * sk, 0.97 * sk);
      d = smin(d, egg(x, y, z, 0, -0.32, 0.2, 0.61 * w, 0.8, 0.68), 0.3);
      d = smin(d, ball(x, y, z, 0.43 * w * jw, -0.72, 0.1, 0.22 + 0.04 * L.jaw), 0.42);                       // jaw corner
      d = smin(d, egg(x, y, z, 0, -1.08 - ch * 0.8, 0.56 + ch * 0.8, 0.27 + 0.05 * L.jaw, 0.19, 0.24), 0.34);   // chin
      d = smin(d, egg(x, y, z, 0.42 * w, -0.16, 0.5, 0.24, 0.2, 0.22), 0.34);                                 // cheekbone
      d = smin(d, ball(x, y, z, 0.36 * w, -0.52, 0.46, 0.24 + 0.08 * Math.max(0, ck)), 0.34);
      if (ck > 0) d = smin(d, ball(x, y, z, 0.42 * w, -0.5, 0.47, 0.2 + 0.11 * ck), 0.3); else if (ck < 0) d = smax(d, -ball(x, y, z, 0.66 * w, -0.52, 0.78, 0.2 * Math.min(1, -ck * 1.4)), 0.3);
      d = smin(d, rod(x, y, z, 0.1, 0.24, 0.8, 0.46 * w, 0.27, 0.62, 0.075 + 0.028 * br, 0.06 + 0.02 * br), 0.16);      // brow
      d = smax(d, -egg(x, y, z, EYE.x * w, EYE.y + 0.01, 0.98, 0.19, 0.125, 0.19), 0.2);                        // eye socket
      d = smin(d, egg(x, y, z, 0, MY, 0.62, 0.4, 0.27, 0.215), 0.3);                                            // muzzle
      d = smin(d, rod(x, y, z, 0, 0.16, 0.8, 0, tipY + 0.05, tipZ - 0.05, 0.055, 0.085 * nw), 0.12);           // nose bridge
      d = smin(d, egg(x, y, z, 0, tipY, tipZ, 0.105 * nw, 0.09, 0.1), 0.07);                                   // tip
      d = smin(d, egg(x, y, z, 0.125 * nw, tipY - 0.03, tipZ - 0.13, 0.068 * nw, 0.066, 0.095), 0.055);        // wing
      d = smax(d, -egg(x, y, z, 0.066 * nw, tipY - 0.1, tipZ - 0.09, 0.034 * nw, 0.06, 0.055), 0.035);         // nostril
      d = smax(d, -rod(x, y, z, 0, tipY - 0.14, 0.99, 0, MY + 0.13, 0.99, 0.03, 0.04), 0.06);                  // groove under the nose
      d = smin(d, rod(x, y, z, 0, -0.75, -0.2, 0, -2.1, -0.34, nk, nk * 1.08), 0.22);                          // neck
      return smax(d, -1.85 - y, 0.22);
    };
  }

  /* ---------------------------------------------------------------- SURFACE */
  const N = 144, RINGS = 104, BAG = 5;
  function sculpt(L) {
    const f = field(L), W = 0.285 * (1 + 0.24 * L.mouthWide), MU = Math.acosh(Math.PI / W), O = [0, -0.42, 0.02];
    const tot = N * (RINGS + 1), pos = new Float32Array(tot * 3), info = [];
    // The mouth sits here on the bare surface
    const cast = (dx, dy, dz) => { let t = 2.6; for (let k = 0; k < 60; k++) { const d = f(O[0] + dx * t, O[1] + dy * t, O[2] + dz * t); t -= d * 0.8; if (Math.abs(d) < 0.0008 || t < 0.1) break; } return t; };
    const el = Math.atan2(MY - O[1], 0.86 - O[2]), ce = Math.cos(el), se = Math.sin(el);
    for (let j = 0; j <= RINGS; j++) {
      const mu = MU * Math.pow(j / RINGS, 1.12);
      for (let i = 0; i < N; i++) {
        const th = i / N * Math.PI * 2, u = W * Math.cosh(mu) * Math.cos(th), v = W * Math.sinh(mu) * Math.sin(th), ph = Math.min(Math.PI, Math.hypot(u, v)), s = ph > 1e-5 ? Math.sin(ph) / Math.hypot(u, v) : 1;
        // Swing the direction so the mouth is the pole
        const a = u * s, b = v * s, c = Math.cos(ph), dy = b * ce + c * se, dz = c * ce - b * se, t = cast(a, dy, dz), o = (j * N + i) * 3;
        pos[o] = O[0] + a * t; pos[o + 1] = O[1] + dy * t; pos[o + 2] = O[2] + dz * t;
        info.push({ th, mu, u, v, ph });
      }
    }
    // Even out the points where rays graze past the nose
    for (let pass = 0; pass < 6; pass++) {
      const from = pos.slice();
      for (let j = 6; j < RINGS - 1; j++) for (let i = 0; i < N; i++) {
        const o = (j * N + i) * 3, y = from[o + 1], z = from[o + 2], k = 0.55 * gs(from[o], 0.3) * sm(-0.62, -0.5, y) * sm(0.02, -0.15, y) * sm(0.7, 0.8, z);
        if (k < 0.01) continue;
        const a = ((j - 1) * N + i) * 3, b = ((j + 1) * N + i) * 3, c = (j * N + (i + 1) % N) * 3, d = (j * N + (i + N - 1) % N) * 3;
        for (let q = 0; q < 3; q++) pos[o + q] = mix(from[o + q], (from[a + q] + from[b + q] + from[c + q] + from[d + q]) / 4, k);
      }
    }
    return { pos, info, W };
  }

  // Colour and lip relief, then everything the moving parts need per point
  function dress(S, L) {
    const { pos, info, W } = S, T = three(), n = info.length, col = new Float32Array((n + N * BAG) * 3), skin = new T.Color(L.skin), lip = new T.Color(L.lip), red = new T.Color('#c0392f'), dark = new T.Color('#3a120f'), fr = new T.Color(L.skin).multiplyScalar(0.55), beard = new T.Color('#3a322c'), c = new T.Color();
    const full = 1 + L.lips * 0.45, w = new Float32Array(n * 5);
    const y0 = pos[1 + 3 * Math.floor(N / 4)];
    for (let i = 0; i < n; i++) {
      const q = info[i], x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], up = q.v >= 0, ax = Math.abs(q.u) / W;
      // Height of each lip over the mouth line, with the dip in the middle of the top one
      const top = 0.088 * full * (1 - 0.2 * gs(ax, 0.16) + 0.1 * gs(ax - 0.33, 0.2)) * Math.pow(Math.max(0, 1 - Math.pow(ax / 1.03, 2.3)), 0.75), low = 0.112 * full * Math.pow(Math.max(0, 1 - Math.pow(ax / 1.0, 2.6)), 0.85), h = Math.max(1e-4, up ? top : low), d = Math.abs(q.v) / h;
      const on = (1 - sm(0.86, 1.1, d)) * sm(1.0, 0.93, ax), puff = ax < 1.03 ? Math.sqrt(Math.max(0, 1 - Math.pow(clamp(d, 0, 1.25) / 1.25 * 1.35 - 0.35, 2))) : 0;
      const edge = up ? 0.012 * gs(d - 1.08, 0.16) * (ax < 1 ? 1 : 0) : 0, amount = (up ? 0.042 : 0.056) * full * puff * Math.sqrt(Math.max(0, 1 - ax * ax * 0.9)) + edge - (q.v < 0 ? 0.03 * gs(d - 1.9, 0.6) * gs(ax, 0.8) : 0);
      pos[i * 3 + 2] += amount; if (d < 1.2) pos[i * 3 + 1] += (up ? -1 : 1) * 0.012 * full * puff * (ax < 1 ? 1 : 0);
      // Lines of age
      if (L.age && z > 0.1) {
        const X = Math.abs(x), fold = gs(X - (0.2 + (-0.36 - y) * 0.42), 0.028) * sm(-0.92, -0.75, y) * sm(-0.32, -0.42, y), fore = Math.max(0, Math.sin(y * 52 + Math.cos(x * 5) * 0.8)) * sm(0.38, 0.5, y) * sm(0.86, 0.72, y) * sm(0.6, 0.35, X), bag = gs(y + 0.12 + (X - 0.31) * (X - 0.31) * -1.2, 0.02) * gs(X - 0.31, 0.16);
        pos[i * 3 + 2] -= L.age * (0.05 * fold + 0.011 * fore + 0.02 * bag);
      }
      // Skin is never one flat colour
      c.copy(skin);
      const X = Math.abs(x), blush = 0.3 * gs(X - 0.42, 0.2) * gs(y + 0.28, 0.2) * sm(0.2, 0.5, z) + 0.3 * gs(X, 0.13) * gs(y + 0.32, 0.13) * sm(0.85, 1.02, z) + 0.12 * gs(X, 0.2) * gs(y + 1.05, 0.15) * sm(0.3, 0.6, z);
      c.lerp(red, blush * 0.5);
      c.multiplyScalar(1 - 0.16 * gs(X - 0.31, 0.17) * gs(y - 0.03, 0.12) * sm(0.4, 0.6, z) - 0.25 * L.age * gs(X - 0.31, 0.13) * gs(y + 0.1, 0.05));
      if (L.freckles) { const a = Math.sin(x * 61 + Math.sin(y * 47) * 2) * Math.sin(y * 67 + Math.sin(x * 53) * 2); c.lerp(fr, L.freckles * 0.55 * sm(0.62, 0.9, a) * gs(X - 0.22, 0.32) * gs(y + 0.2, 0.2) * sm(0.4, 0.6, z)); }
      const chinArea = sm(-0.42, -0.62, y + X * 0.25) * sm(-1.45, -1.2, y) * sm(-0.1, 0.25, z);
      if (L.stubble) c.lerp(beard, L.stubble * 0.42 * chinArea * (1 - on));
      c.lerp(lip, on * 0.88);
      if (d < 0.14 && ax < 0.93) c.lerp(dark, 0.55 * (1 - d / 0.14));
      const nz = 0.97 + 0.06 * rnd(i * 1.7);
      col[i * 3] = c.r * nz; col[i * 3 + 1] = c.g * nz; col[i * 3 + 2] = c.b * nz;
      // Weights: jaw, around the mouth, lips, corner, cheek
      const b = -Math.sin(q.th), near = sm(2.1, 0.5, q.ph);
      const low1 = mix(sm(-0.12, 0.62, b), Math.max(0, b), near);
      w[i * 5] = clamp(low1 * sm(-0.25, 0.3, z) * sm(-1.62, -1.12, y), 0, 1) * mix(0.55, 1, near);
      w[i * 5 + 1] = gs(Math.hypot(q.u, q.v * 1.2), 0.4);
      w[i * 5 + 2] = on;
      w[i * 5 + 3] = gs(X - W * 0.97, 0.15) * gs(y - y0, 0.17) * sm(0, 0.3, z);
      w[i * 5 + 4] = gs(X - 0.4, 0.2) * gs(y + 0.36, 0.2) * sm(0.1, 0.4, z);
    }
    for (let i = n * 3; i < col.length; i += 3) { const k = (i / 3 - n) / N / BAG; col[i] = mix(0.33, 0.05, k); col[i + 1] = mix(0.08, 0.01, k); col[i + 2] = mix(0.08, 0.012, k); }
    S.col = col; S.w = w; S.lineY = y0;
    return S;
  }

  /* Movement. Values come from the shared face tracks:
     mouth 0..100 jaw, wide -100 round .. 100 stretched, press 0..100 lips together, smile, puff, sneer, brow, blink */
  function shape(h, v) {
    const { S, geo } = h, { pos, info, w, W } = S, P = geo.attributes.position, A = P.array, n = info.length;
    const jaw = clamp(v.mouth || 0, 0, 120) / 100, wd = clamp(v.wide || 0, -100, 100) / 100, pr = clamp(v.press || 0, 0, 100) / 100, sl = clamp(v.smile || 0, -100, 100) / 100, pf = clamp(v.puff || 0, 0, 100) / 100, sn = clamp(v.sneer || 0, 0, 100) / 100, bw = clamp(v.brow || 0, -100, 100) / 100, bl = clamp(v.blink || 0, 0, 100) / 100;
    const ang = jaw * 0.36, round = Math.max(0, -wd), cy = S.lineY;
    for (let i = 0; i < n; i++) {
      const o = i * 3, k = i * 5, wj = w[k], wm = w[k + 1], wl = w[k + 2], wc = w[k + 3], wp = w[k + 4], q = info[i];
      let x = pos[o], y = pos[o + 1], z = pos[o + 2];
      const sx = Math.sign(x), up = q.v >= 0 ? 1 : -1;
      // Corners
      x += sx * wc * (0.055 * sl + 0.03 * Math.max(0, wd)); y += wc * (sl > 0 ? 0.11 * sl : 0.09 * sl); z -= wc * 0.045 * Math.abs(sl);
      // Cheeks lift in a smile and fill with air
      y += wp * 0.045 * Math.max(0, sl); z += wp * (0.03 * Math.max(0, sl) + 0.13 * pf); x += sx * wp * (0.02 * Math.max(0, sl) + 0.11 * pf);
      // Stretch or round
      x *= 1 + wm * (0.2 * Math.max(0, wd) - 0.45 * round);
      z += wm * (0.13 * round - 0.03 * Math.max(0, wd)) + wl * 0.035 * round;
      // Pressed lips roll inward and get thin
      if (wl) { z -= wl * 0.045 * pr; y += (cy - y) * wl * 0.35 * pr; }
      // Show the upper teeth
      const lift = (0.045 * jaw + 0.055 * sn + 0.03 * Math.max(0, sl) * jaw) * (up > 0 ? gs(Math.hypot(q.u * 0.8, q.v), 0.26) * mix(1, Math.max(0, Math.sin(q.th)), Math.exp(-q.mu * 2)) : 0);
      y += lift * (1 - pr); z += lift * 0.15;
      // Jaw turns around the hinge by the ears
      if (wj && ang) { const a = ang * wj * (1 - 0.25 * round), c = Math.cos(a), s = Math.sin(a), dy = y - HINGE[1], dz = z - HINGE[2]; y = HINGE[1] + dy * c - dz * s; z = HINGE[2] + dz * c + dy * s; }
      // Open mouths pull the corners in
      if (jaw) { x -= sx * wc * 0.045 * jaw; y -= wc * 0.05 * jaw; }
      // Forehead and skin under the brow
      const f = gs(Math.abs(x) - 0.3, 0.24) * gs(y - 0.32, 0.13) * sm(0.3, 0.6, z);
      y += f * 0.055 * bw; if (bw < 0) x -= sx * f * 0.03 * -bw;
      z += gs(Math.abs(x) - 0.3, 0.17) * gs(y + 0.09, 0.07) * 0.012 * (bl + Math.max(0, sl));
      A[o] = x; A[o + 1] = y; A[o + 2] = z;
    }
    if (h.soft) h.soft(A);
    // Inside of the mouth hangs from the lip line
    for (let r = 0; r < BAG; r++) for (let i = 0; i < N; i++) {
      const o = (n + r * N + i) * 3, t = (r + 1) / BAG, e = i * 3, side = Math.sin(info[i].th), mx = 0, my = (A[Math.floor(N / 4) * 3 + 1] + A[Math.floor(N * 3 / 4) * 3 + 1]) / 2;
      const g = r === BAG - 1 ? 0 : 1 + 0.1 * Math.sin(t * Math.PI);
      A[o] = mix(mx, A[e], g); A[o + 1] = mix(my, A[e + 1], g) + side * 0.02 * Math.sin(t * Math.PI) * (1 + jaw); A[o + 2] = A[e + 2] - 0.15 * Math.min(1, t * 5) - 0.42 * t * t;
    }
    P.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    h.lower.rotation.x = ang;
    const gap = A[Math.floor(N / 4) * 3 + 1] - A[Math.floor(N * 3 / 4) * 3 + 1], open = gap > 0.012;
    h.upper.visible = h.lower.visible = open;
    const tg = clamp(v.tongue || 0, 0, 100) / 100;
    h.tongue.visible = open; h.tongue.position.set(0, S.lineY - 0.13 + tg * 0.075 - HINGE[1], h.lipZ - 0.42 + tg * 0.28 + 0.2 * Math.max(0, tg - 0.6) - HINGE[2]); h.tongue.rotation.x = -tg * 0.45;
    geo.userData.moved = (geo.userData.moved || 0) + 1;
  }

  let skinMaps = null;
  function pores() {
    if (skinMaps) return skinMaps;
    const T = three(), S = 512, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = c.height = S;
    const im = x.createImageData(S, S), h = new Float32Array(S * S).fill(0.62);
    const dab = (px, py, r, v) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const q = Math.hypot(a, b) / r; if (q < 1) h[((py + b + S) % S) * S + (px + a + S) % S] += v * (1 - q * q); } };
    for (let i = 0; i < 9000; i++) dab(Math.floor(rnd(i) * S), Math.floor(rnd(i + 9999) * S), 2 + Math.floor(rnd(i + 77) * 3), rnd(i + 5) > 0.35 ? -0.2 : 0.12);
    for (let i = 0; i < S * S; i++) { const g = clamp(h[i] * 255, 0, 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = g; im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0);
    skinMaps = new T.CanvasTexture(c);
    skinMaps.wrapS = skinMaps.wrapT = T.RepeatWrapping;
    skinMaps.repeat.set(9, 6);
    skinMaps.anisotropy = 4;
    return skinMaps;
  }

  function teethRow(lower, white, gum, z0, y0) {
    const T = three(), g = new T.Group(), arch = (x) => -1.75 * x * x;
    const wide = lower ? [0.05, 0.053, 0.06, 0.066, 0.08] : [0.078, 0.062, 0.066, 0.068, 0.085];
    [-1, 1].forEach(s => {
      let x = 0.002;
      wide.forEach((w, k) => {
        const h = (lower ? 0.095 : [0.125, 0.108, 0.122, 0.1, 0.09][k]), cx = x + w / 2, geo = new T.SphereGeometry(0.5, 18, 14), p = geo.attributes.position;
        // A rounded block, thinner at the biting edge
        for (let i = 0; i < p.count; i++) { let a = p.getX(i) * 2, b = p.getY(i) * 2, c = p.getZ(i) * 2; const m = Math.pow(Math.pow(Math.abs(a), 3.4) + Math.pow(Math.abs(b), 3.4) + Math.pow(Math.abs(c), 2.4), 1 / 3.2) || 1; a /= m; b /= m; c /= m; const bite = lower ? (b + 1) / 2 : (1 - b) / 2; p.setXYZ(i, a * w * 0.49 * (0.86 + 0.14 * bite), b * h * 0.5 - (k === 2 && !lower ? 0.012 * bite * (1 - Math.abs(a)) : 0), c * (0.045 - 0.022 * bite)); }
        geo.computeVertexNormals();
        const m = new T.Mesh(geo, white);
        m.position.set(s * cx, y0 + (lower ? 1 : -1) * h * 0.5, z0 + arch(cx));
        m.rotation.y = s * Math.atan(3.5 * cx);
        g.add(m);
        x += w;
      });
    });
    const pts = Array.from({ length: 13 }, (_, i) => { const x = (i / 6 - 1) * 0.35; return new T.Vector3(x, y0 + (lower ? -0.012 : 0.012), z0 + arch(x) - (lower ? 0.03 : 0.004)); });
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, lower ? 0.03 : 0.042, 12), gum));
    return g;
  }

  // Makes the whole head as one group. `make(look)` is called again whenever a slider changes the form.
  function make(look) {
    const T = three(), L = Object.assign({}, BASE, look), S = dress(sculpt(L), L), n = S.info.length, tot = n + N * BAG, g = new T.Group(), geo = new T.BufferGeometry();
    const A = new Float32Array(tot * 3), uv = new Float32Array(tot * 2), I = [];
    A.set(S.pos);
    for (let i = 0; i < n; i++) { uv[i * 2] = Math.atan2(S.pos[i * 3], S.pos[i * 3 + 2]) / Math.PI / 2 + 0.5; uv[i * 2 + 1] = S.pos[i * 3 + 1] / 2.6 + 0.5; }
    const quad = (a, b, c, d) => I.push(a, b, d, a, d, c);
    for (let j = 0; j < RINGS; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N; quad(j * N + i, (j + 1) * N + i, j * N + k, (j + 1) * N + k); }
    for (let r = 0; r < BAG; r++) for (let i = 0; i < N; i++) { const k = (i + 1) % N, out = r ? n + (r - 1) * N : 0, inn = n + r * N; quad(inn + i, out + i, inn + k, out + k); }
    geo.setAttribute('position', new T.BufferAttribute(A, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setAttribute('color', new T.BufferAttribute(S.col, 3));
    geo.setIndex(I);
    const mat = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, bumpMap: pores(), bumpScale: 0.55, sheen: 0.35, sheenRoughness: 0.55, sheenColor: new T.Color(L.skin).lerp(new T.Color('#ff9a80'), 0.5), specularIntensity: 0.55, clearcoat: 0.06, clearcoatRoughness: 0.45 });
    const face = new T.Mesh(geo, mat);
    face.name = 'headSkin'; face.frustumCulled = false;
    let lipZ = 0;
    for (let i = 0; i < N; i++) lipZ = Math.max(lipZ, S.pos[i * 3 + 2]);
    const white = new T.MeshPhysicalMaterial({ color: '#efe7d6', roughness: 0.16, clearcoat: 0.8 }), gum = new T.MeshPhysicalMaterial({ color: '#b3575a', roughness: 0.32, clearcoat: 0.5 }), tongueMat = new T.MeshPhysicalMaterial({ color: '#b9575c', roughness: 0.4, clearcoat: 0.45, bumpMap: pores(), bumpScale: 1.5 });
    const upper = teethRow(false, white, gum, lipZ - 0.075, S.lineY + 0.055), lower = new T.Group(), low = teethRow(true, white, gum, lipZ - 0.16, S.lineY - 0.1);
    lower.position.set(...HINGE);
    low.position.set(-HINGE[0], -HINGE[1], -HINGE[2]);
    const tg = new T.SphereGeometry(1, 36, 24), tp = tg.attributes.position;
    for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i); tp.setXYZ(i, x * 0.2 * (1 - 0.18 * z), y * 0.055 - (y > 0 ? 0.03 * gs(x, 0.22) : 0) + 0.03 * z * z, z * 0.27); }
    tg.computeVertexNormals();
    const tongue = new T.Mesh(tg, tongueMat);
    lower.add(low, tongue);
    g.add(face, upper, lower);
    [upper, lower].forEach(q => q.traverse(o => { if (o.isMesh) o.userData = { decal: true, part: 'headInside' }; }));
    const h = { S, geo, mat, upper, lower, tongue, lipZ, group: g, look: L };
    g.userData.head = true;
    shape(h, {});
    return h;
  }
  function dispose(h) { h.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => m.dispose()); } }); }

  /* ---------------------------------------------------------------- HAIR
     Grows on any model: points are spread over the part of the surface that `where` accepts. */
  const HAIR = {
    Short: { n: 5200, len: 0.2, r: 0.016, lie: 0.9, down: 0.35, curl: 0.05 }, Buzz: { n: 9000, len: 0.045, r: 0.005, lie: 0.35, down: 0, curl: 0 }, Messy: { n: 5000, len: 0.3, r: 0.016, lie: 0.66, down: 0.4, curl: 0.35 },
    Long: { n: 5600, len: 1.55, r: 0.02, lie: 0.97, down: 1.5, curl: 0.1, part: true }, Bob: { n: 5200, len: 0.95, r: 0.02, lie: 0.97, down: 1.35, curl: 0.05, part: true }, Curly: { n: 4600, len: 0.42, r: 0.015, lie: 0.4, down: 0.15, curl: 1.6 },
    Afro: { n: 7000, len: 0.5, r: 0.0085, lie: 0.05, down: 0, curl: 1.1 }, Mohawk: { n: 3000, len: 0.6, r: 0.0095, lie: 0, down: 0, curl: 0.06, strip: true }, Balding: { n: 2600, len: 0.18, r: 0.007, lie: 0.85, down: 0.5, curl: 0.1, sides: true }, Slick: { n: 5600, len: 0.5, r: 0.015, lie: 1, down: -0.1, curl: 0, back: true }
  };
  const BEARD = { Stubble: { n: 6500, len: 0.035, r: 0.0045, lie: 0.5, down: 0.4, curl: 0 }, Full: { n: 5200, len: 0.3, r: 0.0085, lie: 0.5, down: 0.7, curl: 0.45 }, Goatee: { n: 1900, len: 0.24, r: 0.008, lie: 0.4, down: 0.8, curl: 0.15, small: true }, Wizard: { n: 4600, len: 1.35, r: 0.0095, lie: 0.7, down: 1.8, curl: 0.18 } };
  function grow(tris, half, kind, style, size, extra = {}) {
    const T = three(), O = { ...(kind === 'beard' ? BEARD : HAIR)[style] }, strands = [], P = [], NR = [], I = [], C = [], TRI = [], U = Math.min(half.x, half.y);
    O.r *= extra.thick || 1; O.curl += extra.curl || 0;
    const where = (x, y, z) => {
      const X = Math.abs(x);
      if (kind === 'beard') return O.small ? X < 0.3 && y < -0.62 && y > -1.1 && z > 0.45 : y > -1.05 && z > -0.05 && ((y < mix(mix(-0.72, -0.44, sm(0.36, 0.52, X)), -0.2, sm(0.5, 0.86, X))) || (X < 0.44 && z > 0.4 && y < -0.42 - 0.12 * X && y > -0.485 - 0.16 * X));
      const line = 0.56 + 0.12 * X - 0.55 * X * X, front = z > 0.12;
      if (O.strip) return X < 0.13 && y > (z > 0 ? 0.55 : -0.15);
      if (O.sides) return y < 0.62 && y > -0.12 && z < 0.12 && !front;
      return front ? y > line + (X > 0.72 ? -0.18 : 0) : z > -0.12 ? y > 0.12 : y > -0.32;
    };
    // Spread the roots evenly by area
    const pick = [], sums = [];
    let sum = 0;
    for (let i = 0; i < tris.length; i += 9) {
      const cx = (tris[i] + tris[i + 3] + tris[i + 6]) / 3 / half.x, cy = (tris[i + 1] + tris[i + 4] + tris[i + 7]) / 3 / half.y, cz = (tris[i + 2] + tris[i + 5] + tris[i + 8]) / 3 / half.z;
      if (!where(cx, cy, cz)) continue;
      const a = [tris[i + 3] - tris[i], tris[i + 4] - tris[i + 1], tris[i + 5] - tris[i + 2]], b = [tris[i + 6] - tris[i], tris[i + 7] - tris[i + 1], tris[i + 8] - tris[i + 2]], nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0], l = Math.hypot(nx, ny, nz);
      if (l < 1e-12) continue;
      sum += l; sums.push(sum); pick.push([i, nx / l, ny / l, nz / l]);
    }
    if (!pick.length) return null;
    // A thin cover in the hair colour, so no skin shows between the locks
    if (O.len > 0.1 && kind === 'hair') pick.forEach(([i, nx, ny, nz]) => { const b = P.length / 3; for (let k = 0; k < 3; k++) { P.push(tris[i + k * 3] + nx * 0.012 * U, tris[i + k * 3 + 1] + ny * 0.012 * U, tris[i + k * 3 + 2] + nz * 0.012 * U); NR.push(nx, ny, nz); C.push(0.5, 0.5, 0.5); } I.push(b, b + 1, b + 2); });
    const SEG = O.len * size > 0.4 || O.curl > 0.5 ? 9 : O.len < 0.06 ? 1 : 5;
    for (let q = 0; q < O.n; q++) {
      const s = rnd(q * 1.13) * sum;
      let a = 0, b = sums.length - 1;
      while (a < b) { const m = (a + b) >> 1; if (sums[m] < s) a = m + 1; else b = m; }
      const [i, nx, ny, nz] = pick[a];
      let u = rnd(q + 0.31), v = rnd(q + 0.77);
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const root = [0, 1, 2].map(k => tris[i + k] + (tris[i + 3 + k] - tris[i + k]) * u + (tris[i + 6 + k] - tris[i + k]) * v), X = root[0] / half.x, len = O.len * U * size * (0.75 + 0.5 * rnd(q + 0.5)), side = Math.sign(X + 0.18) || 1;
      // The way it is combed: along the skin, away from the parting, then down
      let cb = kind === 'beard' ? [X * 0.25, -1, 0.25] : O.strip ? [0, 1, -0.2] : O.back ? [X * 0.2, 0.1, -1] : O.part ? [side * 1.0, 0.15, -0.35] : [side * 0.35, 0.05, root[2] > 0 ? 0.75 : -0.8];
      cb = cb.map((c, k) => c + (rnd(q * 3.1 + k * 17) - 0.5) * (O.curl > 0.3 ? 1 : 0.35));
      const dot = cb[0] * nx + cb[1] * ny + cb[2] * nz, tn = [cb[0] - dot * nx, cb[1] - dot * ny, cb[2] - dot * nz], tl = Math.hypot(...tn) || 1;
      let d = [nx, ny, nz].map((k, j) => k * (1 - O.lie * 0.9) + tn[j] / tl * O.lie), p = root.slice();
      if (O.strip) d = [nx * 0.15, Math.max(0.4, ny), nz * 0.8];
      strands.push(P.length / 3);
      const base = P.length / 3, ph = rnd(q + 0.9) * 7, shade = 0.65 + 0.55 * rnd(q * 7.7), r = O.r * U * (0.8 + 0.4 * rnd(q + 0.2));
      for (let k = 0; k <= SEG; k++) {
        const t = k / SEG, dl = Math.hypot(...d) || 1, e = d.map(c => c / dl), sideV = [e[1] * nz - e[2] * ny, e[2] * nx - e[0] * nz, e[0] * ny - e[1] * nx], sl = Math.hypot(...sideV) || 1, wd = r * (1 - t * t * 0.85);
        const c1 = O.curl * U * 0.05 * t, wob = [Math.cos(ph + t * 9 * (1 + O.curl)) * c1, Math.sin(ph * 1.3 + t * 8 * (1 + O.curl)) * c1, Math.sin(ph + t * 9 * (1 + O.curl)) * c1];
        for (const z of [-1, 0, 1]) { P.push(p[0] + wob[0] + sideV[0] / sl * wd * z + (z ? 0 : nx * wd * 0.8), p[1] + wob[1] + sideV[1] / sl * wd * z + (z ? 0 : ny * wd * 0.8), p[2] + wob[2] + sideV[2] / sl * wd * z + (z ? 0 : nz * wd * 0.8)); NR.push(nx + sideV[0] / sl * z * 0.8, ny + sideV[1] / sl * z * 0.8, nz + sideV[2] / sl * z * 0.8); const g = shade * (0.7 + 0.4 * t); C.push(g, g, g); TRI.push(i / 9); }
        if (k < SEG) for (const z of [0, 1]) { const w = base + k * 3 + z; I.push(w, w + 1, w + 4, w, w + 4, w + 3); }
        p = p.map((c, j) => c + e[j] * len / SEG);
        d = [e[0], e[1] - O.down * (O.len > 0.8 ? 4.5 : 1.6) / SEG, e[2]];
        // Keep long hair outside the head
        const hx = p[0] / half.x, hy = Math.max(-0.35, p[1] / half.y), hz = p[2] / half.z, rr = Math.hypot(hx, p[1] / half.y > -0.35 ? hy : 0.35, hz);
        if (kind === 'hair' && rr < 1.03) { const f = 1.03 / rr; p[0] *= mix(1, f, 0.8); p[2] *= mix(1, f, 0.8); if (p[1] / half.y > 0) p[1] *= mix(1, f, 0.6); }
        if (O.part) {
          // Long hair hangs close to the head, and falls beside the face instead of over it
          if (rr > 1.13) { const f = mix(1, 1.13 / rr, 0.6); p[0] *= f; p[2] *= f; }
          const face = 0.8 * half.x; if (p[2] > 0.15 * half.z && p[1] < 0.52 * half.y && Math.abs(p[0]) < face) p[0] = mix(p[0], side * face, 0.75);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NR, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    Object.assign(g.userData, { tri: TRI, strands, seg: SEG, kind });
    return g;
  }
  // Ties a beard to the skin it grows from, so it follows the jaw
  function follow(h, mesh) {
    const tri = mesh.geometry.userData.tri, ix = h.geo.index.array, S = h.geo.attributes.position.array, A = mesh.geometry.attributes.position.array, v = new Uint32Array(tri.length), off = new Float32Array(A.length);
    for (let i = 0; i < tri.length; i++) { v[i] = ix[tri[i] * 3]; for (let k = 0; k < 3; k++) off[i * 3 + k] = A[i * 3 + k] - S[v[i] * 3 + k]; }
    return () => { const s = h.geo.attributes.position.array, p = mesh.geometry.attributes.position; for (let i = 0; i < v.length; i++) { const a = i * 3, b = v[i] * 3; p.array[a] = s[b] + off[a]; p.array[a + 1] = s[b + 1] + off[a + 1]; p.array[a + 2] = s[b + 2] + off[a + 2]; } p.needsUpdate = true; };
  }
  return { follow, TYPES, SLIDERS, BASE, EYE, HAIR: Object.keys(HAIR), BEARD: Object.keys(BEARD), make, shape, dispose, grow };
};
