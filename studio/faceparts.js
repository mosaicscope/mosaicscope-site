/* Face kit for MosaicScope Studio: 3D eyes, ears, noses, mouths, eyebrows, glasses and moustaches.

   e.parts = { items: [{ id, type, style, color, x, y, size, gap, turn }] }
   x and y run from -1 to 1 across the front of the head. A part is dropped onto the surface from the
   front (or side, or top, for ears), so it lands on any model. It hangs from the head bone when there
   is one, so it follows every pose. Blink, mouth, smile and brow use the same tracks as photo faces. */
window.StudioFaceParts = function (api) {
  'use strict';
  const { state, render, sel3D } = api, $ = (id) => document.getElementById(id);
  const three = () => window.ThreeKit.THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const bump = (x, w) => Math.exp(-(x * x) / (w * w));
  const HEADS = window.StudioHeads(), BODY = window.StudioBody;
  let selPart = null, building = false;

  /* type: label, styles, default colour, colour label, start position, pair (mirrored), from (side dropped from) */
  const TYPES = {
    eyes: { label: 'Eyes', styles: ['Natural', 'Big', 'Lashes', 'Cat', 'Sleepy', 'Dot', 'Glowing'], color: '#4a7fb0', tint: 'Iris colour', x: 0.36, y: 0.1, pair: true },
    brows: { label: 'Eyebrows', styles: ['Natural', 'Thin', 'Bushy'], color: '#3b2a20', tint: 'Hair colour', x: 0.37, y: 0.4, pair: true },
    nose: { label: 'Nose', styles: ['Soft', 'Button', 'Long', 'Wide', 'Pointed', 'Clown', 'Snout', 'Cat'], color: '', tint: 'Colour', x: 0, y: -0.14 },
    mouth: { label: 'Mouth', styles: ['Lips', 'Thin', 'Grin', 'Fangs', 'Beak'], color: '#b8575c', tint: 'Lip colour', x: 0, y: -0.52 },
    ears: { label: 'Ears', styles: ['Natural', 'Elf', 'Round', 'Cat', 'Rabbit'], color: '', tint: 'Colour', x: 0, y: 0, pair: true },
    glasses: { label: 'Glasses', styles: ['Round', 'Square', 'Sunglasses', 'Aviator', 'Cat eye', 'Heart', 'Star', 'Monocle', 'Goggles', '3D glasses'], color: '#20242b', tint: 'Frame colour', x: 0, y: 0.1 },
    hair: { label: 'Hair', styles: HEADS.HAIR, color: '#4a2f1f', tint: 'Hair colour', x: 0, y: 0, grows: 'hair' },
    beard: { label: 'Beard', styles: HEADS.BEARD, color: '#4a2f1f', tint: 'Hair colour', x: 0, y: 0, grows: 'beard' },
    tash: { label: 'Moustache', styles: ['Classic', 'Handlebar', 'Walrus', 'Pencil'], color: '#3b2a20', tint: 'Hair colour', x: 0, y: -0.36 }
  };
  const TOP = new Set(['Cat', 'Rabbit', 'Round']);
  const PRESETS = {
    Friendly: [['eyes', 'Natural'], ['brows', 'Natural'], ['nose', 'Soft'], ['mouth', 'Lips'], ['ears', 'Natural']],
    Glamour: [['eyes', 'Lashes', '#4f7a4a'], ['brows', 'Thin'], ['nose', 'Pointed', '', 0.85], ['mouth', 'Lips', '#c0243c', 1.1], ['ears', 'Natural']],
    Cute: [['eyes', 'Big', '#5b3a24'], ['brows', 'Thin'], ['nose', 'Button', '', 0.7], ['mouth', 'Thin', '#a5484c', 0.7], ['ears', 'Round']],
    Elf: [['eyes', 'Natural', '#3f9a68', 1.1], ['brows', 'Thin'], ['nose', 'Pointed'], ['mouth', 'Lips'], ['ears', 'Elf']],
    Cat: [['eyes', 'Cat', '#c9a227', 1.15], ['nose', 'Cat', '#d98a92'], ['mouth', 'Thin', '#5a3a3a', 0.7], ['ears', 'Cat']],
    Clown: [['eyes', 'Big', '#3f7fd0'], ['brows', 'Bushy', '#d0522a'], ['nose', 'Clown', '#d8202a'], ['mouth', 'Grin', '#d8202a', 1.2], ['ears', 'Natural']],
    Gent: [['eyes', 'Sleepy', '#6b5236'], ['brows', 'Bushy'], ['nose', 'Long'], ['tash', 'Handlebar'], ['mouth', 'Thin'], ['ears', 'Natural'], ['glasses', 'Round']],
    Robot: [['eyes', 'Glowing', '#3fe0ff'], ['mouth', 'Grin', '#5b6470', 0.9]],
    Vampire: [['eyes', 'Natural', '#b01c1c'], ['brows', 'Natural', '#15110f'], ['nose', 'Long'], ['mouth', 'Fangs', '#7d1420'], ['ears', 'Elf', '', 0.8]]
  };

  /* ---------------------------------------------------------------- SCULPTING */
  // A surface from a function of (u, v) in 0..1, with smooth normals
  function sheet(nu, nv, fn) {
    const T = three(), P = [], I = [], v = [0, 0, 0];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv) || v; P.push(p[0], p[1], p[2]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; I.push(a, b, d, a, d, c); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  }
  // A tube along fn(t) -> [x, y, z, radius up, radius out]
  const tube = (n, m, fn) => sheet(m, n, (a, t) => { const [x, y, z, ru, ro] = fn(t), w = -a * Math.PI * 2; return [x, y + Math.sin(w) * ru, z + Math.cos(w) * ro]; });
  // Many tapered hairs in one mesh: root, direction, length, thickness
  function hairs(list) {
    const P = [], N = [], I = [];
    list.forEach(({ p, d, l, r, bend = [0, 0, 0] }) => {
      const b = P.length / 3, ax = Math.hypot(d[1], d[0]) < 1e-3 ? [1, 0, 0] : [-d[1], d[0], 0], n = Math.hypot(...ax), S = 4;
      for (let s = 0; s <= S; s++) {
        const t = s / S, w = r * (1 - t * 0.95), c = [0, 1, 2].map(k => p[k] + d[k] * l * t + bend[k] * l * t * t);
        for (const q of [[-1, 0], [0, 1], [1, 0]]) { P.push(c[0] + ax[0] / n * w * q[0], c[1] + ax[1] / n * w * q[0], c[2] + w * q[1]); N.push(ax[0] / n * q[0] * 0.7, ax[1] / n * q[0] * 0.7, 0.7); }
        if (s < S) for (const k of [0, 1]) { const a = b + s * 3 + k; I.push(a, a + 1, a + 4, a, a + 4, a + 3); }
      }
    });
    const T = three(), g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setIndex(I);
    return g;
  }
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const mat = (color, rough = 0.55, more = {}) => new (three().MeshPhysicalMaterial)(Object.assign({ color, roughness: rough, metalness: 0 }, more));
  const mesh = (g, m) => new (three().Mesh)(g, m);
  const shade = (hex, k) => '#' + new (three().Color)(hex).multiplyScalar(k).getHexString();

  const PROPS = window.StudioProps({ sheet, mat, mesh, shade, mix, bump, rnd, hairs });
  Object.assign(TYPES, PROPS.TYPES);

  /* Each maker returns { node, pose(v) }. Units: 1 is half the width of the head. +Z points out of the face. */
  const MAKE = {
    eyes(it, c) {
      const T = three(), g = new T.Group(), st = it.style, r = { Big: 0.33, Dot: 0.12, Cat: 0.25 }[st] || 0.225;
      if (st === 'Dot') { const m = mesh(new T.SphereGeometry(r, 40, 28), mat(it.color === TYPES.eyes.color ? '#15120f' : it.color, 0.12, { clearcoat: 1 })); m.scale.z = 0.6; g.add(m); return { node: g, pose: v => { m.scale.y = mix(1, 0.08, clamp(v.blink, 0, 100) / 100); } }; }
      if (st === 'Glowing') {
        const rim = mesh(new T.TorusGeometry(r, r * 0.2, 20, 60), mat('#5b6470', 0.3, { metalness: 0.9 })), l = mesh(new T.SphereGeometry(r * 0.92, 40, 24), mat('#101318', 0.2, { emissive: it.color, emissiveIntensity: 1.6 }));
        l.scale.z = 0.45; g.add(rim, l);
        return { node: g, pose: v => { l.scale.y = mix(1, 0.06, clamp(v.blink, 0, 100) / 100); } };
      }
      return window.StudioEyes.make(it, c, { T, mat, mesh, sheet, shade }, state);
    },
    brows(it) {
      const T = three(), g = new T.Group(), st = it.style, o = window.StudioEyes.read(it, 'brows'), list = [], n = Math.round({ Thin: 170, Natural: 320, Bushy: 500 }[st] * o.browDense), th = { Thin: 0.022, Natural: 0.045, Bushy: 0.08 }[st] * o.browThick;
      for (let i = 0; i < n; i++) {
        const t = rnd(i), x = mix(-0.25, 0.3, t) * o.browLong, arch = 0.09 * o.browArch * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.72) - 0.1 * Math.max(0, t - 0.7) + o.browSlope * 0.14 * (t - 0.5), taper = 1 - 0.65 * Math.pow(t, 2.2), y = arch + (rnd(i + 500) - 0.5) * 2 * th * taper, a = mix(1.05, -0.12, Math.pow(t, 0.55)) + (rnd(i + 900) - 0.5) * 0.5;
        list.push({ p: [x, y, 0.012 + rnd(i + 300) * 0.02 - x * x * 0.35], d: [Math.cos(a), Math.sin(a), 0.22], l: (0.085 + rnd(i + 70) * 0.06 + (st === 'Bushy' ? 0.05 : 0)) * o.browHair, r: (st === 'Thin' ? 0.0038 : 0.0054) * (0.7 + 0.6 * rnd(i + 33)), bend: [0.2, -0.15, -0.25] });
      }
      const h = mesh(hairs(list), mat(it.color, 0.9, { side: T.DoubleSide, specularIntensity: 0.15, sheen: 0 }));
      g.add(h);
      return { node: g, pose: v => { const b = clamp(v.brow, -100, 100) / 100; h.position.y = b * 0.12; h.rotation.z = b < 0 ? -b * 0.35 : b * 0.06; } };
    },
    nose(it, c) {
      const T = three(), g = new T.Group(), st = it.style, color = it.color || c.skin, none = () => {};
      if (st === 'Clown') { const m = mesh(new T.SphereGeometry(0.26, 56, 40), mat(color, 0.18, { clearcoat: 1 })); m.position.z = 0.14; g.add(m); return { node: g, pose: none }; }
      if (st === 'Snout' || st === 'Cat') {
        const cat = st === 'Cat', w = cat ? 0.17 : 0.3, d = cat ? 0.12 : 0.3;
        const m = mesh(sheet(64, 28, (u, v) => { const a = u * Math.PI * 2, y = Math.sin(a), k = v < 0.55 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.55) / 0.45, 2) * 0.999)), tri = cat ? 1 + 0.35 * y : 1, X = Math.cos(a) * w * k * tri, Y = y * w * (cat ? 0.68 : 0.82) * k; let z = v < 0.55 ? d * v / 0.55 : d + 0.045 * (1 - k); if (v > 0.55) [-1, 1].forEach(s => { z -= (cat ? 0.03 : 0.09) * bump(Math.hypot((X - s * w * 0.4) * 1.3, (Y + (cat ? 0.03 : 0)) * 0.85), w * 0.2); }); return [X, Y, z - 0.03]; }), mat(color, cat ? 0.3 : 0.5));
        g.add(m); return { node: g, pose: none };
      }
      const S = { Soft: [1, 1, 0.7, 1], Button: [0.6, 0.95, 0.68, 0.35], Long: [1.35, 0.9, 1, 1.35], Wide: [0.95, 1.5, 0.72, 0.9], Pointed: [1.1, 0.75, 0.88, 1.1] }[st] || [1, 1, 1, 1], [L, W, D, B] = S;
      // A height map: bridge, tip and wings, with hollows for the nostrils underneath
      const m = mesh(sheet(72, 96, (u, v) => {
        const x = (u * 2 - 1) * 0.36 * W, y = mix(-0.2, 0.62 * L, v), up = clamp(y / (0.6 * L), 0, 1);
        const bridge = 0.2 * D * B * bump(x, 0.075 * W + 0.045 * (1 - up)) * Math.pow(1 - up, 0.9) * clamp((y + 0.16) / 0.12, 0, 1);
        const tip = 0.3 * D * bump(Math.hypot(x / W, (y - 0.01) * 0.95), 0.125) + (st === 'Pointed' ? 0.07 * bump(Math.hypot(x, y - 0.02), 0.06) : 0);
        const wings = 0.17 * D * (bump(Math.hypot((x - 0.135 * W) / W, (y + 0.035) * 0.9), 0.082) + bump(Math.hypot((x + 0.135 * W) / W, (y + 0.035) * 0.9), 0.082));
        const holes = 0.17 * D * (bump(Math.hypot((x - 0.068 * W) / W, (y + 0.1) * 1.35), 0.042) + bump(Math.hypot((x + 0.068 * W) / W, (y + 0.1) * 1.35), 0.042));
        const h = bridge + tip + wings - holes, under = y < -0.04 ? clamp(1 - (-0.04 - y) / 0.13, 0, 1) : 1;
        // Lean the underside forward so the nostrils face down, as on a real nose
        const z = h * Math.pow(under, 0.55); // the thin edge dives into the head, so only the nose itself shows
        return [x, y + (y < 0 ? 0.03 * bump(x, 0.2) : 0), z - 0.02 - 0.55 * Math.pow(clamp(1 - z / 0.055, 0, 1), 1.5)];
      }), mat(color, 0.52));
      g.add(m);
      return { node: g, pose: none };
    },
    mouth(it, c) {
      const T = three(), g = new T.Group(), st = it.style, w = 0.4;
      if (st === 'Beak') {
        const col = it.color === TYPES.mouth.color ? '#e8a020' : it.color, half = (s) => mesh(sheet(40, 24, (u, v) => { const a = u * Math.PI, k = Math.pow(1 - v, 0.75); return [Math.cos(a) * 0.3 * k * s, Math.sin(a) * 0.17 * k * s - (s > 0 ? 0.08 * v * v : 0), v * 0.42 * (s > 0 ? 1 : 0.82) - 0.04]; }), mat(col, 0.35, { clearcoat: 0.4, side: T.DoubleSide })), up = half(1), lo = half(-1);
        g.add(up, lo);
        return { node: g, pose: v => { lo.rotation.x = clamp(v.mouth, 0, 100) / 100 * 0.6; up.rotation.x = -clamp(v.mouth, 0, 100) / 100 * 0.12; } };
      }
      const thin = st === 'Thin' ? 0.3 : st === 'Grin' ? 0.75 : 1, lips = mat(it.color, 0.32, { clearcoat: 0.35, clearcoatRoughness: 0.4 });
      const white = mat('#f3eee2', 0.18, { clearcoat: 0.8 }), dark = mat('#2a0b0e', 0.8, { side: T.DoubleSide }), tongue = mat('#b4525a', 0.35, { clearcoat: 0.5 });
      const up = mesh(new T.BufferGeometry(), lips), lo = mesh(new T.BufferGeometry(), lips), hole = mesh(new T.BufferGeometry(), dark), tng = mesh(new T.SphereGeometry(0.17, 32, 20), tongue), teeth = [new T.Group(), new T.Group()];

      // Separate rounded teeth, wider in the middle
      teeth.forEach((row, j) => { for (let i = -4; i <= 4; i++) { if (!j && i === 0) continue; const x = j ? i * 0.062 : (i - Math.sign(i) * 0.5) * 0.076, fang = st === 'Fangs' && !j && Math.abs(i) === 3, t = mesh(new T.CapsuleGeometry(0.03, 0.035, 8, 14), white); t.scale.set(j ? 0.95 : 1.2, fang ? 2.1 : j ? 0.85 : 1.1, 0.55); t.position.set(x, fang ? -0.045 : 0, -x * x * 0.8); row.add(t); } });
      g.add(up, lo, hole, tng, ...teeth);
      const swap = (m, geo) => { m.geometry.dispose(); m.geometry = geo; };
      return { node: g, pose: v => {
        const wd = clamp(v.wide || 0, -100, 100) / 100, pr = clamp(v.press || 0, 0, 100) / 100, open = clamp(v.mouth, 0, 100) / 100 * 0.85 * (1 - pr * 0.8) + (st === 'Grin' ? 0.32 : st === 'Fangs' ? 0.14 : 0), smile = clamp(clamp(v.smile, -100, 100) / 100 + (st === 'Grin' ? 0.75 : 0.14), -1, 1.15), W = w * (1 + 0.16 * smile - 0.12 * open + (wd > 0 ? 0.18 : 0.45) * wd);
        const line = (u) => smile * 0.15 * (u * u - 0.35), gap = (u) => open * 0.42 * Math.sqrt(Math.max(0, 1 - u * u)), z = (u) => 0.035 * (1 - u * u) * (1 + 2.4 * Math.max(0, -wd)) - c.bend * u * u * W * W;
        const lip = (s) => tube(56, 18, (t) => { const u = t * 2 - 1, e = Math.pow(Math.max(0, 1 - u * u), 0.6), bow = s > 0 ? 1 - 0.32 * bump(u, 0.13) + 0.12 * bump(Math.abs(u) - 0.26, 0.14) : 1.18, r = (0.075 * e * bow * thin * (1 - pr * 0.55) * (1 + 0.25 * Math.max(0, -wd)) + 0.006); return [u * W, line(u) + s * r * 0.82 + (s > 0 ? gap(u) * 0.25 : -gap(u) * 0.75), z(u), r, r * 1.05 + 0.012]; });
        swap(up, lip(1)); swap(lo, lip(-1));
        swap(hole, sheet(40, 10, (a, b) => { const u = a * 2 - 1; return [u * W * 0.97, line(u) + mix(gap(u) * 0.25, -gap(u) * 0.75, b), z(u) - 0.02 - 0.09 * Math.sin(b * Math.PI) * (1 - u * u)]; }));
        const show = open > 0.06;
        teeth.forEach((r, j) => { r.visible = show; r.scale.x = W / w; r.position.set(0, line(0) + (j ? -gap(0) * 0.75 + 0.045 : gap(0) * 0.25 - 0.045), z(0) - 0.012); });
        teeth[1].visible = open > 0.3;
        tng.visible = open > 0.2; tng.scale.set(1, 0.32, 0.45); tng.position.set(0, line(0) - gap(0) * 0.6, z(0) - 0.05);
      } };
    },
    ears(it, c) {
      const T = three(), g = new T.Group(), st = it.style, color = it.color || c.skin, skin = mat(color, 0.55, { side: T.DoubleSide });
      if (TOP.has(st)) {
        const h = { Cat: 0.62, Rabbit: 1.25, Round: 0.4 }[st], w = { Cat: 0.34, Rabbit: 0.2, Round: 0.32 }[st];
        const prof = (v) => st === 'Cat' ? 1 - Math.pow(v, 1.15) : st === 'Rabbit' ? Math.sin(Math.PI * Math.pow(mix(0.16, 1, v), 0.8)) * 1.05 : Math.sqrt(Math.max(0, 1 - Math.pow(v * 1.45 - 0.45, 2)));
        const shell = (k, z, m) => mesh(sheet(40, 40, (u, v) => { const x = u * 2 - 1, p = prof(v) * w * k; return [x * p, v * h * mix(1, k, 0.4) - 0.07, z - 0.14 * (1 - x * x) * Math.sin(Math.PI * Math.min(1, v * 1.1 + 0.15)) * (st === 'Round' ? 0.6 : 1)]; }), m);
        const rim = mesh(tube(80, 10, (t) => { const s = t * 2 - 1, v = 1 - Math.abs(s), p = prof(v) * w; return [Math.sign(s || 1) * -p, v * h - 0.07, 0, 0.028, 0.028]; }), skin);
        const back = mesh(sheet(40, 40, (u, v) => { const x = u * 2 - 1, p = prof(v) * w; return [-x * p, v * h - 0.07, -0.05 - 0.15 * (1 - x * x) * Math.sin(Math.PI * Math.min(1, v + 0.12))]; }), skin);
        g.add(shell(0.94, 0.012, mat(it.color ? shade(it.color, 1.25) : '#d99a98', 0.7, { side: T.DoubleSide })), rim, back);
        return { node: g, pose: () => {} };
      }
      // Seen from the side: a rolled outer rim, an inner fold, a bowl by the ear canal and a soft lobe
      const outline = (a) => { const s = Math.sin(a), k = Math.cos(a); let r = 0.3 * (1 + 0.26 * s + 0.06 * k) * (s < -0.5 ? 1 - 0.18 * (-s - 0.5) : 1); if (st === 'Elf') r += 0.42 * bump(a - 1.9, 0.26); return r; };
      const front = (f) => sheet(110, 40, f), H = (a, q) => 0.07 * bump(q - 0.93, 0.085) + 0.048 * bump(q - 0.6, 0.1) * clamp(0.65 + 0.6 * Math.sin(a - 0.5), 0.05, 1) - 0.09 * bump(q - 0.08, 0.3) + 0.045 * bump(q - 0.42, 0.13) * bump(((a + 0.25 + Math.PI) % (2 * Math.PI)) - Math.PI, 0.5) + 0.03 * bump(q - 0.7, 0.3) * bump(a - 4.71, 0.5);
      const surf = front((u, v) => { const a = u * Math.PI * 2, r = outline(a) * v; return [Math.cos(a) * r * 0.74, Math.sin(a) * r, H(a, v) + 0.02]; });
      const back = sheet(110, 14, (u, v) => { const a = u * Math.PI * 2, r = outline(a) * (1 - v); return [Math.cos(a) * r * 0.74, Math.sin(a) * r, H(a, 1) + 0.02 - 0.075 * Math.sin(v * Math.PI / 2)]; });
      g.add(mesh(surf, skin), mesh(back, skin));
      return { node: g, pose: () => {}, side: true };
    },
    glasses(it, c) {
      const T = three(), g = new T.Group(), st = it.style, thin = ['Round', 'Aviator', 'Monocle'].includes(st), sun = ['Sunglasses', 'Aviator', 'Heart', 'Star'].includes(st), fr = mat(it.color, 0.22, { clearcoat: 1, metalness: thin ? 0.8 : 0 }), R = 0.29, sq = thin || st === 'Goggles' ? 2 : 4.5, th = thin ? 0.018 : st === 'Goggles' ? 0.06 : 0.036, form = { Heart: PROPS.heartPts(0.31), Star: PROPS.starPts(0.36, 0.55) }[st];
      const lens = (s) => mat(st === '3D glasses' ? (s > 0 ? '#1fb6e8' : '#e8283c') : form ? shade(it.color, 0.6) : sun ? '#14171c' : '#ffffff', 0.04, { transparent: true, opacity: st === '3D glasses' ? 0.6 : form ? 0.72 : sun ? 0.88 : 0.14, clearcoat: 1, side: T.DoubleSide });
      const lenses = [], arms = [];
      const at = (a, k = 1, s = 1) => { if (form) { const q = a / Math.PI / 2 * form.length, i = Math.floor(q) % form.length, b = form[(i + 1) % form.length], t = q - Math.floor(q); return [mix(form[i][0], b[0], t) * k, (mix(form[i][1], b[1], t) - (st === 'Heart' ? 0 : 0.02)) * k]; } const x = Math.cos(a), y = Math.sin(a), r = R * k / Math.pow(Math.pow(Math.abs(x), sq) + Math.pow(Math.abs(y), sq), 1 / sq); let X = x * r, Y = y * r * (sq === 2 ? 1 : 0.78); if (st === 'Aviator') { Y = Y * 0.92 - 0.02; X += -s * 0.05 * Math.max(0, Y / R) * -1 - s * 0.06 * Math.max(0, -Y / R); } if (st === 'Cat eye' && s * X > 0 && Y > 0) { Y += 0.95 * (s * X) * (Y / R); X *= 1.1; } return [X, Y]; };
      (st === 'Monocle' ? [1] : [-1, 1]).forEach(s => {
        const pane = lens(s), e = new T.Group(), curve = new T.CatmullRomCurve3(Array.from({ length: form ? 40 : 48 }, (_, i, l) => new T.Vector3(...at(i / (form ? 40 : 48) * Math.PI * 2, 1, s), 0)), true, 'catmullrom', st === 'Star' ? 0.02 : 0.5);
        e.add(mesh(new T.TubeGeometry(curve, 120, th, 12, true), fr), mesh(sheet(48, 8, (u, v) => [...at(u * Math.PI * 2, v, s), 0.03 * (1 - v * v)]), pane));
        e.position.x = s * 0.37; e.rotation.y = s * 0.1;
        g.add(e); lenses.push(e);
        if (st === 'Monocle') { g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0.64, -0.1, 0], [0.72, -0.5, -0.12], [0.62, -1.0, -0.25], [0.5, -1.5, -0.35]].map(p => new T.Vector3(...p))), 40, 0.008, 8), mat('#e0b04a', 0.2, { metalness: 1 }))); return; }
        if (st === 'Goggles') { const cup = mesh(sheet(48, 6, (u, v) => { const [x, y] = at(u * Math.PI * 2, 1 + 0.06 * v, s); return [x, y, -0.16 * v]; }), mat(shade(it.color, 0.6), 0.6, { side: T.DoubleSide })); e.add(cup); }
        const arm = new T.CatmullRomCurve3([new T.Vector3(s * 0.66, 0.06, -0.02), new T.Vector3(s * Math.max(0.8, c.wide + 0.05), 0.07, -0.16), new T.Vector3(s * (c.wide + 0.05), 0.06, -c.deep * 0.55), new T.Vector3(s * (c.wide + 0.02), -0.1, -c.deep * 0.9)]);
        const am = mesh(new T.TubeGeometry(arm, 48, th * 0.8, 10), fr); g.add(am); arms.push([am, s]);
      });
      const bridge = st !== 'Monocle' ? mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-0.09, 0.02, 0], [0, 0.07, 0.03], [0.09, 0.02, 0]].map(p => new T.Vector3(...p))), 24, th * 0.9, 10), fr) : null;
      if (bridge) g.add(bridge);
      g.children.forEach(k => { k.position.z += 0.17; });
      const tube3 = (pts, r, n = 64) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal'), n, r, 10);
      // Once on a head: lenses clear the eyes, pads rest on the nose, arms run along the head and hook behind the ears
      const fit = (S) => {
        const f = (x, y) => { const v = S.front(x, y); return v === null ? -1 : v; };
        const zl = Math.max(f(-0.37, 0) + 0.15, f(0.37, 0) + 0.15, f(-0.37, 0.16) + 0.05, f(0.37, 0.16) + 0.05, f(-0.18, 0) + 0.06, f(0.18, 0) + 0.06, f(0, 0.05) + 0.03);
        lenses.forEach(l => { l.position.z = zl; });
        if (bridge) {
          bridge.geometry.dispose(); bridge.position.z = 0;
          bridge.geometry = tube3([[-0.1, 0.02, zl], [0, 0.07, Math.min(zl, f(0, 0.07) + th + 0.01)], [0.1, 0.02, zl]], th * 0.8, 32);
          [-1, 1].forEach(s => { const pz = f(s * 0.1, -0.06) + 0.012; g.add(mesh(tube3([[s * 0.1, 0.02, zl], [s * 0.115, -0.03, (zl + pz) / 2], [s * 0.1, -0.06, pz]], 0.006, 16), fr)); const pad = mesh(new T.SphereGeometry(0.022, 16, 12), mat('#d8dde2', 0.15, { transparent: true, opacity: 0.7 })); pad.scale.set(0.6, 1.3, 0.5); pad.position.set(s * 0.1, -0.06, pz); g.add(pad); });
        }
        arms.forEach(([m, s]) => {
          const hinge = [s * 0.66, 0.06, zl], pts = [hinge];
          let x = 0.7;
          [0.25, 0.5, 0.75, 1].forEach(k => { const z = zl + (S.earZ - zl) * k, w = S.side(s, 0.07, z); x = w === null ? x : w + 0.045; pts.push([s * Math.max(x, k < 0.5 ? 0.72 : 0), 0.07, z]); });
          pts.push([s * (x - 0.01), -0.02, S.earZ - 0.16], [s * (x - 0.05), -0.22, S.earZ - 0.27]);
          m.geometry.dispose(); m.position.z = 0; m.geometry = tube3(pts, th * 0.62);
        });
      };
      return { node: g, pose: () => {}, fit };
    },
    tash(it, c) {
      const T = three(), g = new T.Group(), list = [], bar = it.style === 'Handlebar', W = it.style === 'Walrus', pen = it.style === 'Pencil';
      for (let i = 0; i < (W ? 1300 : pen ? 420 : 760); i++) {
        const s = i % 2 ? 1 : -1, t = Math.pow(rnd(i), 0.8), x = 0.02 + t * 0.34, th = (pen ? 0.018 : W ? 0.1 : 0.085) * Math.pow(1 - t, 0.5), y = (pen ? -0.02 : 0.02) - 0.05 * t + (rnd(i + 400) - 0.5) * 2 * th, a = mix(-1.0, bar ? 0.15 : -0.45, t) + (rnd(i + 800) - 0.5) * 0.35;
        list.push({ p: [s * x, y, 0.03 + 0.05 * (1 - t) * rnd(i + 200) - c.bend * x * x], d: [s * Math.cos(a), Math.sin(a), 0.2], l: (pen ? 0.05 : W ? 0.24 : 0.13) + rnd(i + 60) * (pen ? 0.02 : 0.06), r: pen ? 0.005 : 0.0065, bend: [0, bar ? 0.9 * t * t : -0.1, -0.2] });
      }
      const h = mesh(hairs(list), mat(it.color, 0.9, { side: T.DoubleSide, specularIntensity: 0.15 }));
      g.add(h);
      return { node: g, pose: v => { h.position.y = clamp(v.mouth, 0, 100) / 100 * 0.04; } };
    }
  };

  const MAKERS = Object.assign({}, MAKE, PROPS.MAKE);

  /* ---------------------------------------------------------------- PLACING */
  // How far forward the face comes at each place, from one look at all the triangles
  function relief(tris, U) {
    const N = 96, R = 1.6, z = new Float32Array(N * N).fill(-9), g = (c) => (c / U / R * 0.5 + 0.5) * (N - 1);
    for (let i = 0; i < tris.length; i += 9) {
      const X = [0, 3, 6].map(k => g(tris[i + k])), Y = [1, 4, 7].map(k => g(tris[i + k])), Z = [2, 5, 8].map(k => tris[i + k] / U), d = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
      if (Math.abs(d) < 1e-9) continue;
      for (let y = Math.max(0, Math.ceil(Math.min(...Y))); y <= Math.min(N - 1, Math.max(...Y)); y++) for (let x = Math.max(0, Math.ceil(Math.min(...X))); x <= Math.min(N - 1, Math.max(...X)); x++) {
        const b = ((x - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (y - Y[0])) / d, c = ((X[1] - X[0]) * (y - Y[0]) - (x - X[0]) * (Y[1] - Y[0])) / d;
        if (b >= -1e-6 && c >= -1e-6 && b + c <= 1.000001) { const q = Z[0] + (Z[1] - Z[0]) * b + (Z[2] - Z[0]) * c; if (q > z[y * N + x]) z[y * N + x] = q; }
      }
    }
    // Beside the head it keeps curving away
    for (let pass = 0; pass < 24; pass++) { const f = z.slice(); for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const o = y * N + x; if (f[o] > -9) continue; const m = Math.max(f[o - 1], f[o + 1], f[o - N], f[o + N]); if (m > -9) z[o] = m - 0.11; } }
    return (x, y) => { const a = clamp(g(x * U), 0, N - 1.001), b = clamp(g(y * U), 0, N - 1.001), i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j, o = j * N + i; return Math.max(-1, mix(mix(z[o], z[o + 1], s), mix(z[o + N], z[o + N + 1], s), t)); };
  }
  // What an accessory needs to know about the head, in units of half its width
  function fit(e, F, half, U) {
    const L = e.head, b = e.bodyRig, front = relief(skinTris(e, F), U);
    let skull = { rx: half.x / U, ry: half.y / U * 0.72, rz: half.z / U, cy: half.y / U * 0.28, cz: 0 };
    if (L) { const sk = 1 + L.skull * 0.13, w = 1 + L.width * 0.14; skull = { rx: 0.79 * w * sk / 0.8, ry: (0.86 * sk + 0.05 * (L.foreTall || 0)) / 0.8, rz: 0.97 * sk / 0.8, cy: (0.36 + 0.08 * (sk - 1) + 0.05 + 0.03 * (L.foreTall || 0)) / 0.8, cz: -0.15 }; }
    const r = L ? (0.43 + 0.07 * L.neck) * 1.04 / 0.8 : 0.5, y = L ? -1.75 : -half.y / U * 1.02, z = L ? -0.34 : -0.1;
    // On a body a necklace lies on the chest
    const lean = (d) => { if (!b) return 0; const q = BODY.front(b, (y - d) * 0.8 - 0.05) / 0.8; return Math.max(0, q - z - r); };
    return { skull, front, wide: half.x / U, eyeY: L ? 0.125 : 0.1, mouthY: L ? -0.81 : -0.6, neck: { r, y, z, lean } };
  }
  // Ties loose hairs or a small thing to the skin under it, so the muscles carry it along
  function near(S, x, y, z) { let b = 0, best = 1e9; for (let i = 0; i < S.info.length; i++) { const o = i * 3, dx = S.pos[o] - x, dy = S.pos[o + 1] - y, dz = S.pos[o + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < best) { best = d; b = i; } } return b; }
  function stickHairs(e, m, hold) {
    const T = three(), S = e.headRig.S, p = m.geometry.attributes.position, rest = p.array.slice(), n = 15, v = new T.Vector3(), of = new Uint32Array(p.count / n);
    e.partHost.updateMatrixWorld(true);
    const L = e.partHost.matrixWorld.clone().invert().multiply(m.matrixWorld), inv = new T.Matrix3().setFromMatrix4(L.clone().invert());
    for (let i = 0; i < of.length; i++) { v.set(rest[i * n * 3 + 3], rest[i * n * 3 + 4], rest[i * n * 3 + 5]).applyMatrix4(L); of[i] = near(S, v.x, v.y - 0.05, v.z); }
    // Brows also hang on small springs (headphysics.js): tips trail when the brow or the head moves
    let d = null;
    if (m.userData.type !== 'tash') {
      const G = window.StudioEyes.GROUPS, t = new Float32Array(p.count), g = new Float32Array(p.count), roots = Array.from({ length: G }, () => [0, 0, 0, 0]), first = new Int32Array(G);
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i < of.length; i++) { const x = rest[i * n * 3]; lo = Math.min(lo, x); hi = Math.max(hi, x); }
      for (let i = 0; i < of.length; i++) { const at = (rest[i * n * 3] - lo) / (hi - lo || 1) * (G - 1), r = roots[Math.round(at)]; for (let c = 0; c < 3; c++) r[c] += rest[i * n * 3 + 12 * 3 + c]; r[3]++; first[Math.round(at)] = i; for (let k = 0; k < n; k++) { t[i * n + k] = Math.floor(k / 3) / 4; g[i * n + k] = at; } }
      const home = roots.map(r => r[3] ? [r[0] / r[3], r[1] / r[3], r[2] / r[3]] : [0, 0, 0]);
      d = m.geometry.userData.lash = { rest: rest.slice(), t, g, roots: home.map(r => r.slice()), home, first, span: 0.34, brow: true };
    }
    return () => { const A = e.headRig.geo.attributes.position.array; for (let i = 0; i < of.length; i++) { const o = of[i] * 3; v.set(A[o] - S.pos[o], A[o + 1] - S.pos[o + 1], A[o + 2] - S.pos[o + 2]).applyMatrix3(inv); for (let k = 0; k < n; k++) { const q = (i * n + k) * 3; p.array[q] = rest[q] + v.x; p.array[q + 1] = rest[q + 1] + v.y; p.array[q + 2] = rest[q + 2] + v.z; } } p.needsUpdate = true; if (d) { d.rest.set(p.array); d.home.forEach((h, j) => { const o = of[d.first[j]] * 3; v.set(A[o] - S.pos[o], A[o + 1] - S.pos[o + 1], A[o + 2] - S.pos[o + 2]).applyMatrix3(inv); d.roots[j][0] = h[0] + v.x; d.roots[j][1] = h[1] + v.y; d.roots[j][2] = h[2] + v.z; }); } };
  }
  function stickThing(e, hold) { const S = e.headRig.S, at = hold.position.clone(), o = near(S, at.x, at.y - 0.05, at.z) * 3; return () => { const A = e.headRig.geo.attributes.position.array; hold.position.set(at.x + A[o] - S.pos[o], at.y + A[o + 1] - S.pos[o + 1], at.z + A[o + 2] - S.pos[o + 2]); }; }
  const solids = (e) => { if (e.head && e.headRig) return [e.headRig.group.children[0]]; const l = []; e.root.traverse(o => { if (o.isMesh && !o.userData.decal && o.visible) l.push(o); }); return l; };
  function drop(e, F, from, dir) {
    const T = three(), rc = new T.Raycaster(), o = new T.Vector3(...from).applyMatrix4(F), t = new T.Vector3(...from).add(new T.Vector3(...dir)).applyMatrix4(F), list = solids(e);
    list.forEach(m => { if (m.isSkinnedMesh) { m.computeBoundingSphere(); m.computeBoundingBox(); } });
    rc.set(o, t.sub(o).normalize());
    const hit = rc.intersectObjects(list, false)[0];
    if (!hit) return null;
    const inv = F.clone().invert(), at = hit.point.clone().applyMatrix4(inv);
    return { at, hit };
  }
  // The model's surface as loose triangles in head space, for growing hair on
  function skinTris(e, F) {
    const T = three(), inv = F.clone().invert(), out = [], v = new T.Vector3();
    solids(e).forEach(o => {
      const ix = o.geometry.index, n = ix ? ix.count : o.geometry.attributes.position.count, M = inv.clone().multiply(o.matrixWorld);
      for (let i = 0; i < n - n % 3; i++) { o.getVertexPosition(ix ? ix.getX(i) : i, v); v.applyMatrix4(M); out.push(v.x, v.y, v.z); }
    });
    return out;
  }
  // The model's own colour where the nose goes, so lids, nose and ears match it
  function skinColour(e, hit) {
    const T = three();
    if (!hit) return '#d9a184';
    const m = [].concat(hit.object.material)[hit.face.materialIndex || 0] || [].concat(hit.object.material)[0], c = m.color ? m.color.clone() : new T.Color('#d9a184');
    if (m.map && m.map.image && hit.uv) try {
      const k = document.createElement('canvas'), x = k.getContext('2d'), im = m.map.image, uv = hit.uv.clone();
      m.map.transformUv(uv);
      k.width = k.height = 1;
      x.drawImage(im, clamp(uv.x, 0, 0.999) * im.width, clamp(uv.y, 0, 0.999) * im.height, 1, 1, 0, 0, 1, 1);
      const d = x.getImageData(0, 0, 1, 1).data;
      c.multiply(new T.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, T.SRGBColorSpace));
    } catch (err) { /* a picture the browser will not let us read keeps the plain colour */ }
    return '#' + c.getHexString();
  }

  const values = (e) => (e.face && e.face.v) || e.partV || (e.partV = { mouth: 0, blink: 0, smile: 0, brow: 0, expr: 0, wide: 0, press: 0, tongue: 0, puff: 0, sneer: 0, lookx: 0, looky: 0 });
  function clear(e) {
    if (!e.partHost) return;
    e.partHost.parent && e.partHost.parent.remove(e.partHost);
    e.partHost.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
    (e.partMore || []).forEach(g => { g.removeFromParent(); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => m.dispose()); } }); });
    e.partHost = null; e.partPose = []; e.partMore = [];
  }
  function build(e) {
    if (building) return;
    building = true;
    try {
      clear(e);
      if (e.parts && e.parts.items.length) api.atRest(e, () => make(e)); else delete e.parts;
      e.partsFor = stamp(e);
    } finally { building = false; }
  }
  function make(e) {
    e.root.updateMatrixWorld(true);
      const T = three(), fr = api.headFrame(e);
      if (!fr) return;
      e.partHalf = fr.half;
      const host = new T.Group(), { half } = fr, U = Math.min(half.x, half.y);
      host.name = 'faceParts';
      host.matrixAutoUpdate = false;
      host.matrix.copy(fr.matrix);
      fr.attach.add(host);
      host.updateMatrixWorld(true);
      e.partHost = host; e.partPose = [];
      const F = host.matrixWorld, mid = drop(e, F, [0, -half.y * 0.1, half.z * 4], [0, 0, -1]), skin = e.head ? e.head.skin : skinColour(e, mid && mid.hit), frontZ = mid ? mid.at.z : half.z;
      const hat = e.parts.items.find(i => i.type === 'hat'), cap = hat && PROPS.COVER[hat.style] || (e.parts.items.some(i => i.type === 'mask' && i.style === 'Ninja') ? 0.5 : undefined); let FIT = null;
      e.parts.items.forEach(it => {
        const ty = TYPES[it.type]; if (ty.on && ty.on !== 'ear') { wearProp(e, it, ty, host, F, half, U, FIT = FIT || fit(e, F, half, U)); return; }
        const sides = ty.pair ? [1, -1] : [0];
        if (ty.grows) {
          const geo = HEADS.grow(skinTris(e, F), half, ty.grows, it.style, it.size, { ...it, cap: it.type === 'hair' && cap !== undefined ? cap * U : undefined });
          if (!geo) return;
          const m = mesh(geo, mat(it.color, 0.42, { side: T.DoubleSide, vertexColors: true, sheen: 0.3, sheenRoughness: 0.4, sheenColor: new T.Color(it.color), specularIntensity: 0.12 + 0.4 * new T.Color(it.color).getHSL({}).l }));
          m.userData = { decal: true, part: it.id }; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
          host.add(m);
          if (e.head && it.type === 'beard') e.partPose.push(HEADS.follow(e.headRig, m));
          return;
        }
        sides.forEach(s => {
          const ring = it.type === 'earring', lobe = ring ? e.parts.items.find(i => i.type === 'ears') : null, ear = it.type === 'ears' || ring, top = ear && TOP.has(it.style), off = shift(e, it.type), x = (ty.pair ? s * it.x * it.gap : it.x) * off.w + (ty.pair ? s : 0) * off.x / half.x, seen = it.type === 'eyes' && e.head && e.head.eyeAt ? e.head.eyeAt[s > 0 ? 0 : 1] : null, own = seen ? seen[2] / U : it.size * off.size;
          let d, n = new T.Vector3(0, 0, 1);
          if (top) { d = drop(e, F, [s * half.x * 0.5 * it.gap, half.y * 4, it.x * half.z], [0, -1, 0]); n = new T.Vector3(s * 0.12, 0, 1); }
          else if (ear) { const q = lobe && !TOP.has(lobe.style) ? lobe : it; d = drop(e, F, [s * half.x * 4, q.y * half.y, (q.x - 0.05) * half.z], [-s, 0, 0]); n = new T.Vector3(s, 0, 0.42); }
          else {
            const eye = it.type === 'eyes' && e.head && e.head.eyeAt && e.head.eyeAt[s > 0 ? 0 : 1], q = eye && new T.Vector3(eye[0], eye[1], 0).applyMatrix4(e.headRig.group.matrixWorld).applyMatrix4(F.clone().invert());
            d = drop(e, F, [q ? q.x : x * half.x, q ? q.y : it.y * half.y + off.y, half.z * 4], [0, 0, -1]);
            if (d) { const nn = d.hit.face.normal.clone().transformDirection(d.hit.object.matrixWorld).transformDirection(F.clone().invert()); if (nn.z > 0.15) n.lerp(nn, it.type === 'glasses' ? 0 : it.type === 'eyes' ? 0.35 : 0.6); n.y *= 0.5; }
          }
          if (e.head && it.type === 'eyes' && d) { const r = 0.225 * U * own; d.at.z -= r * (it.style === 'Dot' ? -0.05 : 0.16); n = new T.Vector3(s * 0.1, 0, 1); }
          const at = d ? d.at : new T.Vector3(top ? s * half.x * 0.5 * it.gap : ear ? s * half.x : x * half.x, top ? half.y : it.y * half.y, ear ? 0 : frontZ * 0.9);
          if (it.type === 'glasses') at.z = Math.max(at.z, frontZ * 0.96);
          if (top) at.y += it.y * half.y * 0.4;
          // How far the head curves away beside a wide part
          let bend = 0;
          if (it.type === 'mouth' || it.type === 'tash') { const o = 0.36 * U * it.size, q = drop(e, F, [at.x + o, at.y, half.z * 4], [0, 0, -1]); if (q) bend = clamp((at.z - q.at.z) / U / Math.pow(o / U, 2), 0, 3); }
          const made = MAKERS[it.type](it, { skin, bend: bend * it.size, wide: half.x / U / it.size, deep: half.z / U / it.size }), hold = new T.Group();
          hold.position.copy(at);
          n.normalize();
          const up = new T.Vector3(0, 1, 0), sideways = up.clone().cross(n).normalize();
          hold.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(sideways, n.clone().cross(sideways), n));
          hold.userData = { type: it.type, s }; hold.rotateZ((s < 0 ? -1 : 1) * (seen ? seen[3] : it.turn + off.turn) * Math.PI / 180 - (top ? s * 0.22 : 0));
          hold.scale.setScalar(U * own * (lobe ? lobe.size : 1));
          // The left one is a mirror image
          const flip = made.side ? s > 0 : s < 0;
          if (flip) { made.node.scale.x *= -1; }
          hold.add(made.node);
          if (made.fit) {
            const k = hold.scale.x, ears = e.parts.items.find(i => i.type === 'ears'), ez = ((ears ? ears.x : -0.1) - 0.05) * half.z;
            made.fit({ front: (x, y) => { const q = drop(e, F, [at.x + x * k, at.y + y * k, half.z * 4], [0, 0, -1]); return q ? (q.at.z - at.z) / k : null; }, side: (s, y, z) => { const q = drop(e, F, [s * half.x * 4, at.y + y * k, at.z + z * k], [-s, 0, 0]); return q ? Math.abs(q.at.x - at.x) / k : null; }, earZ: (ez - at.z) / k });
          }
          hold.traverse(o => { if (o.isMesh) { o.userData = { decal: true, part: it.id }; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
          host.add(hold);
          const stuck = e.head && (it.type === 'brows' || it.type === 'tash');
          if (stuck) { hold.updateMatrixWorld(true); hold.traverse(o => { if (o.isMesh) { o.userData.type = it.type; e.partPose.push(stickHairs(e, o, hold)); } }); return; }
          e.partPose.push(all => { const L = s > 0 ? 'L' : 'R', v = it.type !== 'eyes' ? all : { ...all, lookx: clamp((all.lookx || 0) + (all['lookx' + L] || 0), -100, 100), looky: clamp((all.looky || 0) + (all['looky' + L] || 0), -100, 100), blink: clamp((all.blink || 0) + (all['blink' + L] || 0), 0, 100), squint: all['squint' + L] || 0, open: all['open' + L] || 0, lids: all.lids ? all.lids[L] : null }; made.pose(e.head && it.type === 'eyes' ? e.head.eyeAt ? { ...v, blink: clamp(v.blink, 0, 100), brow: 0 } : { ...v, blink: 20 + 0.8 * clamp(v.blink, 0, 100) - 14 * clamp(v.brow, 0, 100) / 100 } : v, flip ? -1 : 1); });
        });
      });
      if (e.head && e.head.fuzz > 0) { const g = HEADS.grow(skinTris(e, F), half, 'fuzz', '', e.head.fuzz); if (g) { const m = mesh(g, mat(new T.Color(skin).lerp(new T.Color('#ffe9d0'), 0.12), 1, { side: T.DoubleSide, specularIntensity: 0, transparent: true, opacity: 0.3, depthWrite: false })); m.userData = { decal: true, part: 'fuzz' }; m.frustumCulled = false; host.add(m); e.partPose.push(HEADS.follow(e.headRig, m)); } }
      pose(e);
  }
  // The shape of the face also decides where eyes, eyebrows and glasses sit
  function shift(e, type, look) {
    const L = look || e.head, o = { x: 0, y: 0, w: 1, size: 1, turn: 0 }; if (!L) return o;
    if (type === 'eyes' || type === 'brows') { o.w = 1 + L.width * 0.14; o.x = 0.045 * (L.eyeWide || 0); o.y = 0.05 * (L.eyeHigh || 0) + (type === 'brows' ? 0.05 * (L.browHigh || 0) : 0); o.size = type === 'eyes' ? 1 + 0.24 * (L.eyeSize || 0) : 1 + 0.08 * (L.eyeSize || 0); o.turn = 7 * (L.eyeTilt || 0); if (type === 'brows') o.y += 0.03 * Math.max(0, L.eyeSize || 0); }
    if (type === 'glasses') o.y = 0.05 * (L.eyeHigh || 0);
    if (type === 'tash') o.y = 0.06 * (L.mouthHigh || 0);
    return o;
  }
  // While the face is pulled, its eyes come along until the new ones are made
  function slide(e, look) {
    if (!e.partHost) return;
    e.partHost.children.forEach(h => { const u = h.userData; if (u.type !== 'eyes') return; if (!u.home) u.home = { p: h.position.clone(), z: h.rotation.z, s: h.scale.x, was: shift(e, 'eyes') }; const a = u.home.was, b = shift(e, 'eyes', look), s = u.s; h.position.set(u.home.p.x * b.w / a.w + s * (b.x - a.x), u.home.p.y + b.y - a.y, u.home.p.z - 0.045 * ((look.eyeDeep || 0) - (e.head.eyeDeep || 0))); h.scale.setScalar(u.home.s * b.size / a.size); h.rotation.z = u.home.z + s * (b.turn - a.turn) * Math.PI / 180; });
  }
  function wearProp(e, it, ty, host, F, half, U, c) {
    if (it.hem) { const up = (y) => new (three().Vector3)(0, y, 0).applyMatrix4(e.headRig.group.matrixWorld).applyMatrix4(F.clone().invert()).y / U / it.size; c = { ...c, hem: it.hem.map(up), hemX: up(it.hemX) - up(0), hemW: up(it.hemW || 0) - up(0) }; }
    const T = three(), made = MAKERS[it.type](it, c), hold = new T.Group(), R = e.bodyRig, M = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z), side = ty.on === 'R' || ty.on === 'L';
    const tie = (role, at) => { const g = new T.Group(), p = R.at[role]; g.matrixAutoUpdate = false; g.matrix.copy(M(-p[0], -p[1], -p[2]).multiply(at)); R.by[role].add(g); g.add(hold); e.partMore.push(g); };
    hold.add(made.node);
    hold.scale.setScalar(U * it.size);
    if (side) { if (!R) return; tie(ty.on + 'Hand', BODY.grip(R, ty.on)); hold.rotation.y = it.turn * Math.PI / 180; }
    else if (ty.on === 'back') { if (!R) return; const y = R.P.T(-3.05); tie('chest', M(0, y, BODY.front(R, y, -1) - 0.06).multiply(new T.Matrix4().makeRotationY(Math.PI))); hold.position.y = it.y * 0.8; }
    else if (ty.on === 'neck' && R) { tie('chest', M(0, -0.05, 0)); hold.position.y = it.y * 0.4; }
    else if (ty.on === 'face') {
      const d = drop(e, F, [it.x * half.x, it.y * half.y, half.z * 4], [0, 0, -1]);
      hold.position.copy(d ? d.at : new T.Vector3(it.x * half.x, it.y * half.y, half.z));
      if (d) { const n = d.hit.face.normal.clone().transformDirection(d.hit.object.matrixWorld).transformDirection(F.clone().invert()); n.y *= 0.4; n.z = Math.max(n.z, 0.3); n.normalize(); const s = new T.Vector3(0, 1, 0).cross(n).normalize(); if (!['Nose ring', 'Lip ring', 'Septum ring', 'Lollipop', 'Pipe', 'Rose in the teeth', 'Clown nose'].includes(it.style)) hold.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(s, n.clone().cross(s), n)); }
      hold.rotateZ(it.turn * Math.PI / 180);
      host.add(hold);
      if (e.head) e.partPose.push(stickThing(e, hold));
    } else { hold.position.set(it.x * half.x * 0.6, it.y * half.y * 0.6, 0); hold.rotation.z = it.turn * Math.PI / 180; host.add(hold); }
    hold.traverse(o => { if (o.isMesh) { o.userData = { decal: true, part: it.id }; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
    if (made.pose) e.partPose.push(v => made.pose(v, 1, state.anim.frame));
  }
  function pose(e) { if (e.headRig) HEADS.shape(e.headRig, values(e)); if (e.partPose) { const v = values(e); e.partPose.forEach(p => p(v)); } }
  const stamp = (e) => (e.bodyFor || '') + (e.rig ? 'r' + (e.bones || []).length + e.rig.H : 'n') + JSON.stringify(e.parts || null);
  // Called whenever the scene is placed: builds parts that changed, or whose skeleton did
  function check(e) {
    if (e.head && !e.body && e.parts && e.parts.items.some(i => TYPES[i.type].body)) e.body = bodyFor(e);
    if (e.head && e.headFor !== JSON.stringify(e.head)) reshape(e);
    if (e.head && (e.body || e.bodyRig) && e.bodyFor !== bodyKey(e)) rebody(e);
    if (!building && (e.parts || e.partHost) && e.partsFor !== stamp(e)) build(e);
  }
  // Sculpts the head again after a slider moves, or after undo
  function reshape(e) {
    const old = e.headRig, h = HEADS.make(e.head);
    e.headFor = JSON.stringify(e.head);
    if (!e.home) e.home = { base: e.base, at: e.root.children[0].position.toArray() };
    if (old) { old.group.removeFromParent(); HEADS.dispose(old); }
    e.headRig = h;
    seat(e);
    if (e.look !== 'original') api.applyLook(e);
    HEADS.shape(h, values(e));
    if (e.muscles) showMuscles(e, true);
    e.partsFor = null;
  }
  // The head sits on its own, or on the head bone of its body
  function seat(e) {
    const g = e.headRig.group, R = e.bodyRig;
    if (R) { const p = R.at.head; g.position.set(-p[0], -p[1], -p[2]); R.by.head.add(g); BODY.neck(R, e.headRig); } else { g.position.fromArray(e.home.at); e.root.add(g); }
  }
  const holds = (e, t) => !!(e.parts && e.parts.items.some(i => i.type === t));
  const hairOf = (e) => ((e.parts && e.parts.items.find(i => i.type === 'hair' || i.type === 'brows')) || {}).color;
  const bodyKey = (e) => e.body ? JSON.stringify([e.body, e.head.neck, e.head.skin, hairOf(e), holds(e, 'held'), holds(e, 'held2')]) : '';
  // Gives someone a body, or changes it: a ready shape starts from an ordinary one
  function dressBody(e, changes, reshape) {
    setBody(e, true);
    if (reshape) { const who = (e.name || '').replace(/ \d+$/, ''), d = Object.assign({ chest: who === 'Woman' ? 0.4 : -0.8 }, BODY.FOR[who]); BODY.SLIDERS.forEach(([k]) => { e.body[k] = d[k] !== undefined ? d[k] : BODY.BASE[k] || 0; }); e.body.soft = 45; }
    Object.assign(e.body, changes); if (changes.male === undefined) { const n = (e.name || '').replace(/ \d+$/, ''); if (BODY.FOR[n]) e.body.male = BODY.FOR[n].male || 0; } done();
  }
  const bodyFor = (e) => Object.assign({}, BODY.BASE, e.dress || BODY.FOR[(e.name || '').replace(/ \d+$/, '')] || {});
  // Builds the body, or takes it away. The pose stays, because the bones are always the same ones
  function rebody(e) {
    const old = e.bodyRig, first = !old;
    clear(e);
    e.bodyFor = bodyKey(e);
    api.rebone(e, () => {
      e.headRig.group.removeFromParent();
      if (old) { old.fig.removeFromParent(); BODY.dispose(old); }
      e.bodyRig = null; e.headRig.neck = null; e.headRig.neckMoved = null;
      if (e.body) {
        const R = e.bodyRig = BODY.make(e.body, { neck: e.head.neck, skin: e.head.skin, hairColor: hairOf(e), scatter: HEADS.scatter, slopes: HEADS.pores().tex() }, { L: holds(e, 'held2'), R: holds(e, 'held') });
        R.fig.position.set(0, R.tall / 2 - 1.24, 0.25);
        e.base = 1 / R.tall;
        e.root.add(R.fig);
      } else e.base = e.home.base;
      seat(e);
    });
    if (first && e.body) api.standing(e);
    e.partsFor = null;
  }
  // Puts a body on or takes it off, keeping the figure a sensible size in the picture
  function setBody(e, on) {
    if (!!e.body === !!on) return;
    if (on) { e.body = bodyFor(e); Object.assign(e, { s: 1.62, py: 0, rx: 0, rz: 0 }); }
    else { delete e.body; e.parts.items = e.parts.items.filter(i => !TYPES[i.type].body); Object.assign(e, { s: 1, py: -0.05 }); }
    e.partsFor = null; state.obj3DDirty = true;
  }
  function showMuscles(e, on) { e.muscles = on; const h = e.headRig; if (!h) return; if (h.view) { h.view.removeFromParent(); h.view = null; } if (on) { h.view = window.StudioMuscles.show(three(), h); h.group.add(h.view); h.view.userData.sync(); } }
  function addHead(name, change) {
    if (!api.threeReady()) return;
    const t = HEADS.TYPES[name] || HEADS.TYPES.Woman, look = Object.assign({}, HEADS.BASE, t.look), h = HEADS.make(look), e = api.make3DEntry(name, 'model', h.group, { s: 1, rough: 0.52 });
    Object.assign(e, { head: look, headFor: JSON.stringify(look), headRig: h, parts: { items: t.parts.map(a => fresh(...a)) } });
    e.home = { base: e.base, at: h.group.position.toArray() };
    placeEyes(e);
    if (change) change(e);
    let n = 1;
    while (state.objs3D.some(q => q.name === e.name)) e.name = name + ' ' + (++n);
    api.addEntry3D(e);
    api.commitSoon();
    return e;
  }
  // Turns one built-in head into another, keeping its place and its animation
  function recast(e, name) {
    const t = HEADS.TYPES[name];
    e.head = Object.assign({}, HEADS.BASE, t.look);
    e.parts = { items: t.parts.map(a => fresh(...a)) };
    e.name = name; e.partsFor = null;
    placeEyes(e);
    state.obj3DDirty = true;
  }
  // One part swapped for another, for the easy steps. No style takes the part away
  function swap(e, type, style) {
    const l = e.parts.items, i = l.findIndex(p => p.type === type), old = l[i];
    if (!style) { if (old) l.splice(i, 1); } else {
      const it = fresh(type, style, old && old.color);
      placeEyes({ head: e.head, parts: { items: [it] } });
      if (old) l[i] = it; else l.push(it);
    }
    e.partsFor = null; state.obj3DDirty = true;
  }
  const stylesOf = (type) => TYPES[type].styles;
  // A new person every time: other proportions, skin, hair and eyes
  function shuffle(e) {
    const r = (l) => l[Math.floor(Math.random() * l.length)], hair = r(['#120c0a', '#4a2f1f', '#8a5a2b', '#c8602a', '#d8b36a', '#d8d4cc', '#c2185b', '#2a7de1']);
    HEADS.SLIDERS.forEach(([k]) => { if (typeof e.head[k] === 'number' && !['age', 'freckles', 'stubble', 'neck'].includes(k)) e.head[k] = +((Math.random() + Math.random() - 1) * 1.1).toFixed(2); });
    e.head.skin = r(['#eab99a', '#d9a184', '#c98f6e', '#a86f4d', '#7d4f36', '#5a3725', '#8fb58a', '#8aa7d8']);
    swap(e, 'hair', r(stylesOf('hair'))); swap(e, 'eyes', r(stylesOf('eyes'))); swap(e, 'ears', r(stylesOf('ears')));
    e.parts.items.forEach(i => { if (['hair', 'brows', 'beard', 'tash'].includes(i.type)) i.color = hair; });
    e.partsFor = null; state.obj3DDirty = true;
  }
  // On a built-in head the eyes belong in the sockets
  function placeEyes(e) { e.parts.items.forEach(i => { if (i.type === 'eyes') { i.x = +(HEADS.EYE.x / 0.8).toFixed(3); i.y = 0.083; i.size *= i.style === 'Dot' ? 1 : i.style === 'Big' ? 0.72 : 0.8; } if (i.type === 'brows') { i.x = 0.4; i.y = 0.255; i.size *= 0.82; } if (i.type === 'ears') { i.x = -0.1; i.y = -0.02; i.size *= 0.92; } if (i.type === 'glasses') { i.y = 0.09; i.size = 0.95; } if (i.type === 'tash') { i.y = -0.4; i.size = 0.8; } }); }

  /* ---------------------------------------------------------------- PANEL */
  const target = () => { const e = sel3D(); return e && e.kind !== 'light' ? e : null; };
  const item = () => { const e = target(); return e && e.parts ? e.parts.items.find(i => i.id === selPart) || null : null; };
  const done = () => { state.obj3DDirty = true; render(); syncPanel(); api.refreshFaceTab(); api.commitSoon(); };
  function fresh(type, style, color, size) {
    const t = TYPES[type], id = 'p' + Math.random().toString(36).slice(2, 8);
    const at = t.at && t.at[style || t.styles[0]];
    if (at) return { id, type, style: style || t.styles[0], color: color || t.color, x: at[0], y: +(at[1] * 0.667).toFixed(3), size: size || 1, gap: 1, turn: 0 };
    return { id, type, style: style || t.styles[0], color: color || PROPS.TINT[style || t.styles[0]] || t.color, x: t.x, y: type === 'ears' && !TOP.has(style || '') ? 0.02 : t.y, size: size || 1, gap: 1, turn: 0 };
  }
  function add(type) {
    const e = target();
    if (!e) { api.showToast('Pick a 3D object first'); return; }
    e.parts = e.parts || { items: [] };
    const was = e.parts.items.find(i => i.type === type);
    if (was) { selPart = was.id; syncPanel(); return; }
    const it = fresh(type);
    if (e.head) placeEyes({ head: e.head, parts: { items: [it] } });
    if (TYPES[type].body && !e.head) { api.showToast('Only the built-in people have hands and a back'); return; }
    e.parts.items.push(it);
    selPart = it.id;
    if (TYPES[type].body && !e.body) setBody(e, true);
    done();
    if (type === 'held' || type === 'held2') { api.holdPose(e, type === 'held' ? 'R' : 'L'); render(); }
  }
  // Puts a named thing in the right hand of whoever is chosen
  function beard(style) {
    const e = target(); if (!e || !e.head) return false;
    e.parts.items = e.parts.items.filter(i => i.type !== 'beard');
    const hair = e.parts.items.find(i => i.type === 'hair' || i.type === 'brows');
    e.parts.items.push(fresh('beard', style, hair && hair.color));
    done(); return true;
  }
  function give(style) {
    const e = target(); if (!e || !e.head || !TYPES.held.styles.includes(style)) return false;
    e.parts.items = e.parts.items.filter(i => i.type !== 'held');
    e.parts.items.push(fresh('held', style));
    if (!e.body) setBody(e, true);
    done(); api.holdPose(e, 'R'); render();
    return true;
  }
  function preset(name) {
    const e = target();
    if (!e) { api.showToast('Pick a 3D object first'); return; }
    e.parts = { frame: e.parts && e.parts.frame, items: PRESETS[name].filter(a => !e.head || !['nose', 'mouth'].includes(a[0])).map(a => fresh(...a)) };
    if (e.head) placeEyes(e);
    selPart = null;
    done();
  }
  function surprise() {
    const e = target(), r = (l) => l[Math.floor(Math.random() * l.length)];
    if (!e) return;
    const hair = r(['#3b2a20', '#15110f', '#8a5a2b', '#c9a35a', '#a33d1e', '#8d8d8d']);
    e.parts = { frame: e.parts && e.parts.frame, items: ['eyes', 'brows', ...(e.head ? ['hair'] : ['nose', 'mouth']), 'ears', ...(Math.random() < 0.35 ? ['glasses'] : []), ...(Math.random() < 0.25 ? ['tash'] : [])].map(t => fresh(t, r(TYPES[t].styles), t === 'eyes' ? r(['#4a7fb0', '#5b3a24', '#3f8a58', '#8a6a2a', '#7a7f8a']) : t === 'brows' || t === 'tash' || t === 'hair' ? hair : t === 'mouth' ? r(['#b8575c', '#c0243c', '#8d3b48', '#c9766a']) : '', 0.8 + Math.random() * 0.5)) };
    if (e.head) { placeEyes(e); HEADS.SLIDERS.forEach(([k, , a]) => { e.head[k] = +(a === 0 ? Math.max(0, Math.random() * 1.6 - 1) : Math.random() * 1.8 - 0.9).toFixed(2); }); e.head.skin = r(['#d9a184', '#e8bd9f', '#c98f6e', '#a86f4c', '#7d4f36', '#5a3726']); }
    selPart = null;
    done();
  }
  function syncPanel() {
    const e = target(), it = item(), list = $('partList');
    $('faceSec').classList.toggle('hidden', !e);
    $('headShape').classList.toggle('hidden', !e || !e.head);
    syncBody(e); syncExtra(e); api.facesSync();
    if (e && e.head) { $('headSkinColor').value = e.head.skin; $('headLipColor').value = e.head.lip; $('headTeeth').value = e.head.teeth || 'Natural'; HEADS.SLIDERS.forEach(([k]) => { const s = $('param-head-' + k); if (document.activeElement !== s) s.value = e.head[k] === undefined ? HEADS.BASE[k] : e.head[k]; }); }
    list.textContent = '';
    if (!e) return;
    ((e.parts && e.parts.items) || []).forEach(p => {
      const li = document.createElement('li'), b = document.createElement('button'), x = document.createElement('button');
      li.className = 'item' + (p === it ? ' on' : '');
      b.type = x.type = 'button';
      b.className = 'pick'; b.textContent = TYPES[p.type].label + ': ' + p.style.toLowerCase(); b.setAttribute('aria-pressed', p === it);
      b.addEventListener('click', () => { selPart = p === it ? null : p.id; syncPanel(); });
      x.className = 'btn small'; x.textContent = 'Remove'; x.setAttribute('aria-label', 'Remove ' + TYPES[p.type].label.toLowerCase());
      x.addEventListener('click', () => { e.parts.items = e.parts.items.filter(q => q !== p); done(); });
      li.append(b, x);
      list.append(li);
    });
    $('partEdit').classList.toggle('hidden', !it);
    if (!it) return;
    const t = TYPES[it.type], st = $('partStyles');
    st.textContent = '';
    t.styles.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = s; b.setAttribute('aria-pressed', it.style === s); b.addEventListener('click', () => { it.style = s; if (PROPS.TINT[s] && t.on) it.color = PROPS.TINT[s]; if (t.at) { it.x = t.at[s][0]; it.y = +(t.at[s][1] * 0.667).toFixed(3); } done(); }); st.append(b); });
    $('partTint').textContent = t.tint;
    $('partColor').value = it.color || (e.partHost ? '#d9a184' : '#d9a184');
    [['partSize', it.size], ['partGap', it.gap], ['partX', it.x], ['partY', it.y], ['partTurn', it.turn]].forEach(([k, v]) => { const s = $('param-' + k); if (document.activeElement !== s) s.value = v; $('val-' + k).textContent = +(+v).toFixed(2); });
    $('partEdit').querySelectorAll('#partGapRow, #partXRow').forEach(q => q.classList.remove('hidden'));
    ['partX', 'partY', 'partTurn'].forEach(k => $('param-' + k).closest('.ctl').classList.toggle('hidden', !!t.grows));
    $('partGapRow').classList.toggle('hidden', !t.pair);
    $('partXRow').classList.toggle('hidden', !!t.pair && it.type !== 'ears');
    $('partXRow').querySelector('label').textContent = it.type === 'ears' ? 'Back / forward' : 'Left / right';
  }
  [['partSize', 'size'], ['partGap', 'gap'], ['partX', 'x'], ['partY', 'y'], ['partTurn', 'turn']].forEach(([k, f]) => $('param-' + k).addEventListener('input', (ev) => { const it = item(); if (it) { it[f] = parseFloat(ev.target.value); done(); } }));
  $('partColor').addEventListener('input', (ev) => { const it = item(); if (it) { it.color = ev.target.value; done(); } });
  const chips = (host, names, fn) => names.forEach(([v, t]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = t; b.addEventListener('click', () => fn(v)); $(host).append(b); });
  chips('addHeads', Object.keys(HEADS.TYPES).map(n => [n, n]), addHead);
  const folds = Object.entries(HEADS.GROUPS).map(([name, keys]) => { const d = document.createElement('details'), s = document.createElement('summary'), h = document.createElement('h4'), b = document.createElement('div'); d.className = 'sec'; b.className = 'sec-body grid2'; h.textContent = name; s.append(h); d.append(s, b); $('headSliders').append(d); return [keys, b]; });
  HEADS.SLIDERS.forEach(([k, label, a = -1.5, b = 1.5]) => {
    const d = document.createElement('div'), l = document.createElement('label'), s = document.createElement('input');
    l.textContent = label; l.htmlFor = s.id = 'param-head-' + k; s.type = 'range'; s.className = 'slider'; s.min = a; s.max = b; s.step = 0.05;
    // Sculpting takes a moment, so it follows the slider at a gentle pace
    let t = 0;
    s.addEventListener('input', () => { const e = target(); if (!e || !e.head) return; e.head[k] = +s.value; clearTimeout(t); t = setTimeout(done, 60); });
    d.append(l, s);
    folds.find(([l]) => l.includes(k))[1].append(d);
  });
  [['headSkinColor', 'skin'], ['headLipColor', 'lip']].forEach(([id, k]) => $(id).addEventListener('change', (ev) => { const e = target(); if (e && e.head) { e.head[k] = ev.target.value; done(); } }));
  HEADS.TEETH.forEach(n => { const o = document.createElement('option'); o.value = o.textContent = n; $('headTeeth').append(o); });
  $('headTeeth').addEventListener('change', (ev) => { const e = target(); if (e && e.head) { e.head.teeth = ev.target.value; done(); } });
  chips('facePresets', Object.keys(PRESETS).map(n => [n, n]), preset);
  chips('facePresets', [['', 'Surprise me']], surprise);
  chips('partAdd', Object.keys(TYPES).filter(k => !TYPES[k].on).map(k => [k, TYPES[k].label]), add);
  chips('propAdd', Object.keys(TYPES).filter(k => TYPES[k].on).map(k => [k, TYPES[k].label]), add);

  /* Sections of their own for props, eyes and face muscles */
  const section = (id, title, open) => { const d = document.createElement('details'), s = document.createElement('summary'), h = document.createElement('h3'), b = document.createElement('div'); d.className = 'sec hidden'; d.id = id; d.open = open; h.textContent = title; s.append(h); b.className = 'sec-body'; d.append(s, b); $('faceSec').before(d); return b; };
  const fold = (host, title, grid) => { const d = document.createElement('details'), s = document.createElement('summary'), h = document.createElement('h4'), b = document.createElement('div'); d.className = 'sec'; h.textContent = title; s.append(h); b.className = 'sec-body ' + (grid ? 'grid2' : 'chips'); d.append(s, b); host.append(d); return b; };
  const button = (host, text, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = text; b.addEventListener('click', fn); host.append(b); return b; };
  const range = (host, id, label, a, b, step, fn) => { const d = document.createElement('div'), l = document.createElement('label'), s = document.createElement('input'); let t = 0; l.textContent = label; l.htmlFor = s.id = id; s.type = 'range'; s.className = 'slider'; s.min = a; s.max = b; s.step = step; s.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => fn(+s.value), 70); }); d.append(l, s); host.append(d); return s; };
  const propBody = section('propSec', 'Props and accessories', true);
  const propNote = document.createElement('p'); propNote.className = 'hint'; propNote.textContent = 'Open a group and tap a prop to put it on. Tap it again to take it off.'; propBody.append(propNote);
  function putProp(type, style) {
    const e = target(); if (!e) return;
    if (TYPES[type].body && !e.head) { api.showToast('Only the built-in people have hands and a back'); return; }
    e.parts = e.parts || { items: [] };
    const was = e.parts.items.find(i => i.type === type);
    if (was && was.style === style) { e.parts.items = e.parts.items.filter(q => q !== was); selPart = null; done(); return; }
    const it = fresh(type, style);
    if (e.head) placeEyes({ head: e.head, parts: { items: [it] } });
    if (was) e.parts.items[e.parts.items.indexOf(was)] = it; else e.parts.items.push(it);
    selPart = it.id;
    if (TYPES[type].body && !e.body) setBody(e, true);
    done();
    if (type === 'held' || type === 'held2') { api.holdPose(e, type === 'held' ? 'R' : 'L'); render(); }
  }
  const propChips = [];
  ['glasses', ...Object.keys(TYPES).filter(k => TYPES[k].on)].forEach(k => { const box = fold(propBody, TYPES[k].label + ' (' + TYPES[k].styles.length + ')'); TYPES[k].styles.forEach(st => propChips.push([button(box, st, () => putProp(k, st)), k, st])); });

  const E = window.StudioEyes, eyeBody = section('eyeSec', 'Eyes, lashes and brows', false), eyeSliders = [];
  const EYE_LOOKS = { Natural: {}, Doll: { lashLen: 1.8, lashCurl: 1.6, irisSize: 1.3, pupil: 1.3, lidOpen: 0.3, wet: 1 }, Glamour: { lashLen: 2.1, lashThick: 1.5, lashCount: 1.5, lashCurl: 1.4, lashClump: 0.6 }, Feathery: { lashLen: 2.4, lashThick: 0.6, lashCount: 1.7, lashSwing: 1.6, lashStiff: 0.15 }, Sparse: { lashLen: 0.7, lashCount: 0.4, lashLow: 0.4 }, Spiky: { lashClump: 1, lashCurl: 0.2, lashThick: 1.7 }, Sleepy: { lidOpen: -0.6, lidLow: 0.2, blinks: 0.5 }, Startled: { lidOpen: 0.8, lidLow: -0.5, pupil: 0.6, dart: 0.8 }, Tired: { lidOpen: -0.4, veins: 0.8, lidTwitch: 0.5, lidFold: 1.6 }, Dreamy: { pupil: 1.8, lidOpen: -0.25, dart: 0.1, wet: 1 }, Fierce: { lidTilt: 0.6, lidOpen: -0.2, pupil: 0.7, ring: 1 }, Kind: { lidTilt: -0.35, lidLow: 0.35, pupil: 1.2 }, Deep: { irisDepth: 2, ring: 1, wet: 1 }, 'Cross-eyed': { cross: 0.8 }, Jittery: { dart: 1, lidTwitch: 1, blinks: 0.8 } };
  const eyeItem = (type) => { const e = target(); if (!e) return null; e.parts = e.parts || { items: [] }; let it = e.parts.items.find(i => i.type === type); if (!it) { it = fresh(type); if (e.head) placeEyes({ head: e.head, parts: { items: [it] } }); e.parts.items.push(it); } return it; };
  const looks = document.createElement('div'); looks.className = 'chips'; eyeBody.append(looks);
  Object.entries(EYE_LOOKS).forEach(([n, o]) => button(looks, n, () => { const it = eyeItem('eyes'); if (!it) return; E.CONTROLS.eyes.forEach(([k]) => delete it[k]); Object.assign(it, o); if (it.style === 'Dot' || it.style === 'Glowing') it.style = 'Lashes'; done(); }));
  // Wild eyes: pupil shapes, painted irises, colours, and a random pair
  const wild = fold(eyeBody, 'Crazy eyes');
  const paintEyes = (more) => { const it = eyeItem('eyes'); if (!it) return; Object.assign(it, more); if (it.style === 'Dot' || it.style === 'Glowing') it.style = 'Lashes'; target().partsFor = null; done(); };
  button(wild, 'Surprise me', () => { const e = target(); if (e && eyeItem('eyes')) { E.crazy(e, Math.floor(Math.random() * 1e6)); done(); } });
  button(wild, 'Back to normal', () => { paintEyes({ pupilShape: '', pattern: '', sclera: '', glow: false, odd: false, pupilColor: '', color: '#5b7f9a' }); });
  E.SHAPES.forEach(n => button(wild, n + ' pupil', () => paintEyes({ pupilShape: n })));
  E.PATTERNS.forEach(n => button(wild, n + ' iris', () => paintEyes({ pattern: n })));
  [['Red', '#ff1f3d'], ['Orange', '#ff8a00'], ['Gold', '#ffd400'], ['Green', '#3cff6a'], ['Cyan', '#00e5ff'], ['Blue', '#2a62ff'], ['Violet', '#9b30ff'], ['Pink', '#ff2bb0'], ['White', '#f4f4f4']].forEach(([n, c]) => button(wild, n + ' eyes', () => paintEyes({ color: c })));
  [['Black whites', '#141016'], ['Yellow whites', '#ffdf4a'], ['Red whites', '#ff5a5a']].forEach(([n, c]) => button(wild, n, () => paintEyes({ sclera: c })));
  button(wild, 'Glowing', () => paintEyes({ glow: true }));
  button(wild, 'Odd pair', () => paintEyes({ odd: true, color2: '#ffd400' }));
  [['Lashes', 'eyes', 0, 8], ['Lids', 'eyes', 8, 12], ['Iris and white', 'eyes', 12, 18], ['Eye muscles and gaze', 'eyes', 18, 25], ['Eyebrows', 'brows', 0, 6]].forEach(([title, type, a, b]) => { const box = fold(eyeBody, title, true); E.CONTROLS[type].slice(a, b).forEach(([k, label, lo, hi, d]) => eyeSliders.push([range(box, 'param-eye-' + k, label, lo, hi, 0.05, v => { const it = eyeItem(type); if (it) { it[k] = v; done(); } }), type, k, d])); });

  const MU = window.StudioMuscles, muBody = section('muscleSec', 'Face muscles and twitching', false), muSliders = [];
  const setSoft = (k, v) => { const e = target(); if (!e || !e.head) return; e.soft = Object.assign({}, e.soft, { [k]: v }); state.obj3DDirty = true; render(); api.wake(); api.commitSoon(); };
  const twitchBox = document.createElement('div'); twitchBox.className = 'grid2'; muBody.append(twitchBox);
  muSliders.push([range(twitchBox, 'param-mu-twitch', 'Twitching', 0, 100, 1, v => setSoft('twitch', v)), 'twitch', 0]);
  muSliders.push([range(twitchBox, 'param-mu-twitchSpeed', 'Twitch speed', 20, 250, 5, v => setSoft('twitchSpeed', v)), 'twitchSpeed', 100]);
  MU.GROUPS.forEach(g => { const box = fold(muBody, g + ' muscles', true); [['mg_', 'Strength', 0, 200, 100], ['mh_', 'Hold tight', 0, 100, 0]].forEach(([p, label, lo, hi, d]) => muSliders.push([range(box, 'param-mu-' + p + g.replace(/ /g, ''), label, lo, hi, 1, v => setSoft(p + g, v)), p + g, d])); });

  const shapes = document.createElement('div'); shapes.className = 'chips'; shapes.setAttribute('role', 'group'); shapes.setAttribute('aria-label', 'Body shapes');
  $('bodyEdit').prepend(shapes);
  Object.entries(BODY.SHAPES).forEach(([n, o]) => button(shapes, n, () => { const e = target(); if (!e || !e.body) return; BODY.SLIDERS.forEach(([k]) => { e.body[k] = BODY.BASE[k] || 0; }); Object.assign(e.body, { soft: 45 }, o); done(); api.refresh3D(); }));

  function syncExtra(e) {
    $('propSec').classList.toggle('hidden', !e);
    $('eyeSec').classList.toggle('hidden', !e);
    $('muscleSec').classList.toggle('hidden', !e || !e.head);
    if (!e) return;
    const items = (e.parts && e.parts.items) || [];
    propChips.forEach(([b, k, st]) => b.setAttribute('aria-pressed', items.some(i => i.type === k && i.style === st)));
    eyeSliders.forEach(([s, type, k, d]) => { const it = items.find(i => i.type === type); if (document.activeElement !== s) s.value = it && it[k] !== undefined ? it[k] : d; });
    muSliders.forEach(([s, k, d]) => { if (document.activeElement !== s) s.value = e.soft && e.soft[k] !== undefined ? e.soft[k] : d; });
  }

  /* The body: a button to put it on, then its shape and its clothes */
  const bodySet = (k, v) => { const e = target(); if (!e || !e.body) return; e.body[k] = v; done(); };
  BODY.SLIDERS.concat([['soft', 'Softness', 0, 100]]).forEach(([k, label, a = -1.5, b = 1.5]) => {
    const d = document.createElement('div'), l = document.createElement('label'), s = document.createElement('input'); let t = 0;
    l.textContent = label; l.htmlFor = s.id = 'param-body-' + k; s.type = 'range'; s.className = 'slider'; s.min = a; s.max = b; s.step = k === 'soft' ? 1 : 0.05;
    s.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => bodySet(k, +s.value), 90); });
    d.append(l, s); $('bodySliders').append(d);
  });
  [['top', BODY.TOPS], ['bottom', BODY.BOTTOMS], ['shoes', BODY.SHOES]].forEach(([k, l]) => { l.forEach(n => { const o = document.createElement('option'); o.textContent = o.value = n; $('body-' + k).append(o); }); $('body-' + k).addEventListener('change', (ev) => bodySet(k, ev.target.value)); });
  ['topColor', 'bottomColor', 'shoeColor'].forEach(k => $('body-' + k).addEventListener('change', (ev) => bodySet(k, ev.target.value)));
  $('btnBody').addEventListener('click', () => { const e = target(); if (e && e.head) { setBody(e, !e.body); done(); api.refresh3D(); } });
  function syncBody(e) {
    const on = !!(e && e.head && e.body);
    $('bodySec').classList.toggle('hidden', !e || !e.head);
    $('btnBody').textContent = on ? 'Take the body away' : 'Give this head a body';
    $('bodyEdit').classList.toggle('hidden', !on);
    if (!on) return;
    BODY.SLIDERS.concat([['soft']]).forEach(([k]) => { const s = $('param-body-' + k); if (document.activeElement !== s) s.value = e.body[k]; });
    ['top', 'bottom', 'shoes', 'topColor', 'bottomColor', 'shoeColor'].forEach(k => { $('body-' + k).value = e.body[k]; });
  }

  /* Dragging a part on the picture: it slides over the surface, and a pair stays mirrored */
  function grab(hit) { const id = hit && hit.object.userData.part, e = target(); if (!id || !e || !e.parts || !e.parts.items.some(i => i.id === id)) return false; selPart = id; syncPanel(); return true; }
  function dragTo(ray) {
    const e = target(), it = item();
    if (!e || !it || !e.partHost || (TYPES[it.type].on && TYPES[it.type].on !== 'face')) return;
    const T = three(), rc = new T.Raycaster();
    rc.ray.copy(ray);
    const hit = rc.intersectObjects(solids(e), false)[0], fr = e.partHost;
    if (!hit) return;
    const p = hit.point.clone().applyMatrix4(fr.matrixWorld.clone().invert()), half = e.partHalf, ear = it.type === 'ears';
    if (ear) { it.y = TOP.has(it.style) ? it.y : clamp(p.y / half.y, -1, 1); it.x = clamp(p.z / half.z, -0.9, 0.9); }
    else { it.y = clamp(p.y / half.y, -1, 1); it.x = clamp(p.x / half.x, -0.95, 0.95); if (TYPES[it.type].pair) { it.x = Math.max(0.05, Math.abs(it.x)) / it.gap; } }
    it.x = +it.x.toFixed(3); it.y = +it.y.toFixed(3);
    state.obj3DDirty = true;
    render(); syncPanel();
  }
  const editing = () => !!item() && !$('faceSec').classList.contains('hidden');
  function stop() { if (selPart) { selPart = null; syncPanel(); render(); } }
  $('btnPartDone').addEventListener('click', stop);
  $('btnFaceFront').addEventListener('click', () => {
    const e = target();
    if (!e || !e.parts) { api.showToast('Add a face part first'); return; }
    if (e.rig) { api.showToast('A character with a skeleton already knows where its face is'); return; }
    const T = three(), q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -api.lookFrom().az * Math.PI / 180);
    e.parts.frame = q.multiply(e.root.getWorldQuaternion(new T.Quaternion())).toArray();
    done();
  });
  $('btnFaceView').addEventListener('click', () => {
    const e = target();
    if (!e || !e.partHost) { api.showToast('Add a face part first'); return; }
    const T = three(), m = e.partHost.matrixWorld, c = new T.Vector3().setFromMatrixPosition(m), z = new T.Vector3().setFromMatrixColumn(m, 2), k = z.length();
    z.normalize();
    api.lookAt(c, Math.max(e.partHalf.x, e.partHalf.y) * k, Math.atan2(z.x, z.z) * 180 / Math.PI, Math.asin(clamp(z.y, -1, 1)) * 180 / Math.PI * 0.6);
  });
  return { regrow: (e, style) => HEADS.grow(skinTris(e, e.partHost.matrixWorld), e.partHalf, 'hair', style, 1, {}), dressBody, slide, HEADS, BODY, PROPS, TYPES, fresh, placeEyes, setBody, bodyFor, target, done, showMuscles, addHead, recast, swap, shuffle, stylesOf, editing, stop, check, pose, values, syncPanel, grab, dragTo, preset, give, beard };
};
