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
  const HEADS = window.StudioHeads();
  let selPart = null, building = false;

  /* type: label, styles, default colour, colour label, start position, pair (mirrored), from (side dropped from) */
  const TYPES = {
    eyes: { label: 'Eyes', styles: ['Natural', 'Big', 'Lashes', 'Cat', 'Sleepy', 'Dot', 'Glowing'], color: '#4a7fb0', tint: 'Iris colour', x: 0.36, y: 0.1, pair: true },
    brows: { label: 'Eyebrows', styles: ['Natural', 'Thin', 'Bushy'], color: '#3b2a20', tint: 'Hair colour', x: 0.37, y: 0.4, pair: true },
    nose: { label: 'Nose', styles: ['Soft', 'Button', 'Long', 'Wide', 'Pointed', 'Clown', 'Snout', 'Cat'], color: '', tint: 'Colour', x: 0, y: -0.14 },
    mouth: { label: 'Mouth', styles: ['Lips', 'Thin', 'Grin', 'Fangs', 'Beak'], color: '#b8575c', tint: 'Lip colour', x: 0, y: -0.52 },
    ears: { label: 'Ears', styles: ['Natural', 'Elf', 'Round', 'Cat', 'Rabbit'], color: '', tint: 'Colour', x: 0, y: 0, pair: true },
    glasses: { label: 'Glasses', styles: ['Round', 'Square', 'Sunglasses'], color: '#20242b', tint: 'Frame colour', x: 0, y: 0.1 },
    hair: { label: 'Hair', styles: HEADS.HAIR, color: '#4a2f1f', tint: 'Hair colour', x: 0, y: 0, grows: 'hair' },
    beard: { label: 'Beard', styles: HEADS.BEARD, color: '#4a2f1f', tint: 'Hair colour', x: 0, y: 0, grows: 'beard' },
    tash: { label: 'Moustache', styles: ['Classic', 'Handlebar'], color: '#3b2a20', tint: 'Hair colour', x: 0, y: -0.36 }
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

  function irisTexture(color, style) {
    const S = 512, c = document.createElement('canvas'), x = c.getContext('2d'), T = three();
    c.width = c.height = S;
    x.fillStyle = '#f4efe9'; x.fillRect(0, 0, S, S);
    // Faint veins toward the edge of the white
    x.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const a = rnd(i) * 7, r0 = 250, r1 = 175 + rnd(i + 90) * 50; x.beginPath(); x.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0); x.quadraticCurveTo(256 + Math.cos(a + 0.08) * 215, 256 + Math.sin(a + 0.08) * 215, 256 + Math.cos(a - 0.05) * r1, 256 + Math.sin(a - 0.05) * r1); x.strokeStyle = 'rgba(190,60,55,0.16)'; x.lineWidth = 1.5; x.stroke(); }
    const R = style === 'Big' ? 150 : style === 'Cat' ? 165 : 122, g = x.createRadialGradient(256, 256, R * 0.25, 256, 256, R);
    g.addColorStop(0, shade(color, 1.5)); g.addColorStop(0.55, color); g.addColorStop(0.86, shade(color, 0.45)); g.addColorStop(1, shade(color, 0.12));
    x.beginPath(); x.arc(256, 256, R, 0, 7); x.fillStyle = g; x.fill();
    x.save(); x.clip();
    for (let i = 0; i < 260; i++) { const a = i / 260 * Math.PI * 2 + rnd(i) * 0.03, r1 = R * (0.62 + rnd(i + 40) * 0.36); x.beginPath(); x.moveTo(256 + Math.cos(a) * R * 0.3, 256 + Math.sin(a) * R * 0.3); x.lineTo(256 + Math.cos(a + 0.04) * r1, 256 + Math.sin(a + 0.04) * r1); x.strokeStyle = rnd(i + 7) > 0.5 ? 'rgba(255,245,220,0.22)' : 'rgba(0,0,0,0.25)'; x.lineWidth = 1 + rnd(i + 3) * 1.6; x.stroke(); }
    x.restore();
    x.beginPath();
    if (style === 'Cat') x.ellipse(256, 256, R * 0.16, R * 0.82, 0, 0, 7); else x.arc(256, 256, R * (style === 'Big' ? 0.55 : 0.4), 0, 7);
    x.fillStyle = '#060507'; x.fill();
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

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
      // The ball's texture is mapped straight on from the front
      const ballG = new T.SphereGeometry(r, 56, 40), p = ballG.attributes.position, uv = ballG.attributes.uv;
      for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z > 0 ? 1 : 0.02 + 1 / Math.max(0.3, Math.hypot(p.getX(i), p.getY(i)) / r); uv.setXY(i, clamp(0.5 + p.getX(i) / r * 0.5 * k, 0, 1), clamp(0.5 + p.getY(i) / r * 0.5 * k, 0, 1)); }
      const tex = irisTexture(it.color, st), ball = mesh(ballG, mat('#ffffff', 0.12, { map: tex, clearcoat: 1, clearcoatRoughness: 0.03 }));
      const skin = mat(c.skin, 0.6), dark = mat('#1d1412', 0.6), R = r * 1.09;
      const lid = (up) => {
        const l = new T.Group(), dome = mesh(new T.SphereGeometry(R, 48, 20, 0, Math.PI * 2, up ? 0 : Math.PI / 2, Math.PI / 2), skin);
        skin.side = T.DoubleSide;
        const edge = mesh(new T.TorusGeometry(R * 1.005, r * 0.055, 14, 48, Math.PI), up ? dark : skin);
        edge.rotation.x = Math.PI / 2;
        l.add(dome, edge);
        if (up) {
          const crease = mesh(new T.TorusGeometry(R * 0.93, r * 0.05, 12, 48, Math.PI), skin);
          crease.rotation.x = Math.PI / 2; crease.position.y = R * 0.42; crease.scale.setScalar(1.02);
          l.add(crease);
        }
        if (st === 'Lashes' || (up && st === 'Natural')) {
          const n = up ? 24 : 14, list = [];
          for (let i = 0; i < n; i++) { const a = mix(0.35, Math.PI - 0.35, i / (n - 1)), dx = Math.cos(a), dz = Math.sin(a), L = (st === 'Lashes' ? 0.42 : 0.2) * (up ? 1 : 0.5) * r * (0.75 + 0.5 * Math.abs(dx)); list.push({ p: [dx * R, 0, dz * R], d: [dx * 0.7, up ? 0.1 : -0.1, dz * 0.9], l: L, r: r * 0.022, bend: [0, up ? 0.75 : -0.5, 0] }); }
          const h = mesh(hairs(list), dark); h.material.side = T.DoubleSide; l.add(h);
        }
        return l;
      };
      const a = lid(true), b = lid(false), rest = st === 'Sleepy' ? 0.02 : st === 'Big' ? -0.85 : -0.56;
      g.add(ball, a, b);
      if (st === 'Cat') { a.rotation.z = 0.16; b.rotation.z = 0.16; }
      g.children.forEach(k => { k.position.z = -r * 0.42; });
      return { node: g, pose: (v, flip) => {
        const k = clamp(v.blink, 0, 100) / 100, s = clamp(v.smile, 0, 100) / 100, lx = clamp(v.lookx || 0, -100, 100) / 100, ly = clamp(v.looky || 0, -100, 100) / 100, sq = clamp(v.sneer || 0, 0, 100) / 100, wide = clamp(v.brow, 0, 100) / 100;
        ball.rotation.set(-ly * 0.42, lx * 0.55 * flip, 0);
        // Lids follow the eye up and down
        a.rotation.x = mix(rest - ly * 0.24 - wide * 0.1 + sq * 0.15, 0.2, k); b.rotation.x = mix((st === 'Big' ? 0.75 : 0.5) - ly * 0.1, -0.12, Math.max(k, s * 0.28, sq * 0.4));
      } };
    },
    brows(it) {
      const T = three(), g = new T.Group(), st = it.style, list = [], n = { Thin: 90, Natural: 170, Bushy: 280 }[st], th = { Thin: 0.022, Natural: 0.045, Bushy: 0.08 }[st];
      for (let i = 0; i < n; i++) {
        const t = rnd(i), x = mix(-0.25, 0.3, t), arch = 0.09 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.72) - 0.1 * Math.max(0, t - 0.7), taper = 1 - 0.65 * Math.pow(t, 2.2), y = arch + (rnd(i + 500) - 0.5) * 2 * th * taper, a = mix(1.05, -0.12, Math.pow(t, 0.55)) + (rnd(i + 900) - 0.5) * 0.5;
        list.push({ p: [x, y, 0.012 + rnd(i + 300) * 0.02 - x * x * 0.35], d: [Math.cos(a), Math.sin(a), 0.22], l: 0.1 + rnd(i + 70) * 0.06 + (st === 'Bushy' ? 0.05 : 0), r: st === 'Thin' ? 0.005 : 0.0075, bend: [0.2, -0.15, -0.25] });
      }
      const h = mesh(hairs(list), mat(it.color, 0.7, { side: T.DoubleSide }));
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
      const T = three(), g = new T.Group(), st = it.style, sun = st === 'Sunglasses', fr = mat(it.color, 0.22, { clearcoat: 1, metalness: st === 'Round' ? 0.8 : 0 }), R = 0.29, sq = st === 'Round' ? 2 : 4.5, th = st === 'Round' ? 0.02 : 0.038;
      const pane = mat(sun ? '#14171c' : '#ffffff', 0.04, sun ? { transparent: true, opacity: 0.88, clearcoat: 1 } : { transparent: true, opacity: 0.14, clearcoat: 1 });
      const at = (a, k = 1) => { const x = Math.cos(a), y = Math.sin(a), r = R * k / Math.pow(Math.pow(Math.abs(x), sq) + Math.pow(Math.abs(y), sq), 1 / sq); return [x * r, y * r * (st === 'Round' ? 1 : 0.78)]; };
      [-1, 1].forEach(s => {
        const e = new T.Group(), curve = new T.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => new T.Vector3(...at(i / 48 * Math.PI * 2), 0)), true);
        e.add(mesh(new T.TubeGeometry(curve, 120, th, 12, true), fr), mesh(sheet(48, 8, (u, v) => [...at(u * Math.PI * 2, v), 0.03 * (1 - v * v)]), pane));
        e.position.x = s * 0.37; e.rotation.y = s * 0.1;
        pane.side = T.DoubleSide; // seen from the front and from behind
        g.add(e);
        const arm = new T.CatmullRomCurve3([new T.Vector3(s * 0.66, 0.06, -0.02), new T.Vector3(s * Math.max(0.8, c.wide + 0.05), 0.07, -0.16), new T.Vector3(s * (c.wide + 0.05), 0.06, -c.deep * 0.55), new T.Vector3(s * (c.wide + 0.02), -0.1, -c.deep * 0.9)]);
        g.add(mesh(new T.TubeGeometry(arm, 48, th * 0.8, 10), fr));
      });
      g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-0.09, 0.02, 0], [0, 0.07, 0.03], [0.09, 0.02, 0]].map(p => new T.Vector3(...p))), 24, th * 0.9, 10), fr));
      g.children.forEach(k => { k.position.z += 0.17; });
      return { node: g, pose: () => {} };
    },
    tash(it, c) {
      const T = three(), g = new T.Group(), list = [], bar = it.style === 'Handlebar';
      for (let i = 0; i < 620; i++) {
        const s = i % 2 ? 1 : -1, t = Math.pow(rnd(i), 0.8), x = 0.02 + t * 0.34, th = 0.085 * Math.pow(1 - t, 0.5), y = 0.02 - 0.05 * t + (rnd(i + 400) - 0.5) * 2 * th, a = mix(-1.0, bar ? 0.15 : -0.45, t) + (rnd(i + 800) - 0.5) * 0.35;
        list.push({ p: [s * x, y, 0.03 + 0.05 * (1 - t) * rnd(i + 200) - c.bend * x * x], d: [s * Math.cos(a), Math.sin(a), 0.2], l: 0.13 + rnd(i + 60) * 0.06, r: 0.0085, bend: [0, bar ? 0.9 * t * t : -0.1, -0.2] });
      }
      const h = mesh(hairs(list), mat(it.color, 0.65, { side: T.DoubleSide }));
      g.add(h);
      return { node: g, pose: v => { h.position.y = clamp(v.mouth, 0, 100) / 100 * 0.04; } };
    }
  };

  /* ---------------------------------------------------------------- PLACING */
  const solids = (e) => { const l = []; e.root.traverse(o => { if (o.isMesh && !o.userData.decal && o.visible) l.push(o); }); return l; };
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
    e.partHost = null; e.partPose = [];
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
      e.parts.items.forEach(it => {
        const ty = TYPES[it.type], sides = ty.pair ? [1, -1] : [0];
        if (ty.grows) {
          const geo = HEADS.grow(skinTris(e, F), half, ty.grows, it.style, it.size, it);
          if (!geo) return;
          const m = mesh(geo, mat(it.color, 0.42, { side: T.DoubleSide, vertexColors: true, sheen: 0.35, sheenRoughness: 0.4, sheenColor: new T.Color(it.color).lerp(new T.Color('#ffffff'), 0.08), specularIntensity: 0.45 }));
          m.userData = { decal: true, part: it.id }; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
          host.add(m);
          if (e.head && it.type === 'beard') e.partPose.push(HEADS.follow(e.headRig, m));
          return;
        }
        sides.forEach(s => {
          const ear = it.type === 'ears', top = ear && TOP.has(it.style), x = ty.pair ? s * it.x * it.gap : it.x;
          let d, n = new T.Vector3(0, 0, 1);
          if (top) { d = drop(e, F, [s * half.x * 0.5 * it.gap, half.y * 4, it.x * half.z], [0, -1, 0]); n = new T.Vector3(s * 0.12, 0, 1); }
          else if (ear) { d = drop(e, F, [s * half.x * 4, it.y * half.y, (it.x - 0.05) * half.z], [-s, 0, 0]); n = new T.Vector3(s, 0, 0.42); }
          else {
            d = drop(e, F, [x * half.x, it.y * half.y, half.z * 4], [0, 0, -1]);
            if (d) { const nn = d.hit.face.normal.clone().transformDirection(d.hit.object.matrixWorld).transformDirection(F.clone().invert()); if (nn.z > 0.15) n.lerp(nn, it.type === 'glasses' ? 0 : it.type === 'eyes' ? 0.35 : 0.6); n.y *= 0.5; }
          }
          if (e.head && it.type === 'eyes' && d) { const r = 0.225 * U * it.size; d.at.z -= r * (it.style === 'Dot' ? -0.05 : 0.16); n = new T.Vector3(s * 0.1, 0, 1); }
          const at = d ? d.at : new T.Vector3(top ? s * half.x * 0.5 * it.gap : ear ? s * half.x : x * half.x, top ? half.y : it.y * half.y, ear ? 0 : frontZ * 0.9);
          if (it.type === 'glasses') at.z = Math.max(at.z, frontZ * 0.96);
          if (top) at.y += it.y * half.y * 0.4;
          // How far the head curves away beside a wide part
          let bend = 0;
          if (it.type === 'mouth' || it.type === 'tash') { const o = 0.36 * U * it.size, q = drop(e, F, [at.x + o, at.y, half.z * 4], [0, 0, -1]); if (q) bend = clamp((at.z - q.at.z) / U / Math.pow(o / U, 2), 0, 3); }
          const made = MAKE[it.type](it, { skin, bend: bend * it.size, wide: half.x / U / it.size, deep: half.z / U / it.size }), hold = new T.Group();
          hold.position.copy(at);
          n.normalize();
          const up = new T.Vector3(0, 1, 0), sideways = up.clone().cross(n).normalize();
          hold.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(sideways, n.clone().cross(sideways), n));
          hold.rotateZ((s < 0 ? -1 : 1) * it.turn * Math.PI / 180 - (top ? s * 0.22 : 0));
          hold.scale.setScalar(U * it.size);
          // The left one is a mirror image
          const flip = made.side ? s > 0 : s < 0;
          if (flip) { made.node.scale.x *= -1; }
          hold.add(made.node);
          hold.traverse(o => { if (o.isMesh) { o.userData = { decal: true, part: it.id }; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
          host.add(hold);
          e.partPose.push(v => made.pose(e.head && it.type === 'eyes' ? { ...v, blink: 20 + 0.8 * clamp(v.blink, 0, 100) - 14 * clamp(v.brow, 0, 100) / 100 } : v, flip ? -1 : 1));
        });
      });
      pose(e);
  }
  function pose(e) { if (e.headRig) HEADS.shape(e.headRig, values(e)); if (e.partPose) { const v = values(e); e.partPose.forEach(p => p(v)); } }
  const stamp = (e) => (e.rig ? 'r' + (e.bones || []).length + e.rig.H : 'n') + JSON.stringify(e.parts || null);
  // Called whenever the scene is placed: builds parts that changed, or whose skeleton did
  function check(e) {
    if (e.head && e.headFor !== JSON.stringify(e.head)) reshape(e);
    if (!building && (e.parts || e.partHost) && e.partsFor !== stamp(e)) build(e);
  }
  // Sculpts the head again after a slider moves, or after undo
  function reshape(e) {
    const old = e.headRig, h = HEADS.make(e.head);
    e.headFor = JSON.stringify(e.head);
    h.group.position.copy(old ? old.group.position : e.root.children[0].position);
    if (old) { e.root.remove(old.group); HEADS.dispose(old); }
    e.root.add(h.group);
    e.headRig = h;
    if (e.look !== 'original') api.applyLook(e);
    HEADS.shape(h, values(e));
    e.partsFor = null;
  }
  function addHead(name) {
    if (!api.threeReady()) return;
    const t = HEADS.TYPES[name], look = Object.assign({}, HEADS.BASE, t.look), h = HEADS.make(look), e = api.make3DEntry(name, 'model', h.group, { s: 1, rough: 0.52 });
    Object.assign(e, { head: look, headFor: JSON.stringify(look), headRig: h, parts: { items: t.parts.map(a => fresh(...a)) } });
    placeEyes(e);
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
  function placeEyes(e) { e.parts.items.forEach(i => { if (i.type === 'eyes') { i.x = +(HEADS.EYE.x * (1 + e.head.width * 0.14) / 0.8).toFixed(3); i.y = 0.083; i.size *= i.style === 'Dot' ? 1 : i.style === 'Big' ? 0.72 : 0.8; } if (i.type === 'brows') { i.x = 0.4; i.y = 0.255; i.size *= 0.82; } if (i.type === 'ears') { i.x = -0.1; i.y = -0.02; i.size *= 0.92; } if (i.type === 'glasses') { i.y = 0.09; i.size = 0.95; } if (i.type === 'tash') { i.y = -0.4; i.size = 0.8; } }); }

  /* ---------------------------------------------------------------- PANEL */
  const target = () => { const e = sel3D(); return e && e.kind !== 'light' ? e : null; };
  const item = () => { const e = target(); return e && e.parts ? e.parts.items.find(i => i.id === selPart) || null : null; };
  const done = () => { state.obj3DDirty = true; render(); syncPanel(); api.refreshFaceTab(); api.commitSoon(); };
  function fresh(type, style, color, size) {
    const t = TYPES[type], id = 'p' + Math.random().toString(36).slice(2, 8);
    return { id, type, style: style || t.styles[0], color: color || t.color, x: t.x, y: type === 'ears' && !TOP.has(style || '') ? 0.02 : t.y, size: size || 1, gap: 1, turn: 0 };
  }
  function add(type) {
    const e = target();
    if (!e) { api.showToast('Pick a 3D object first'); return; }
    e.parts = e.parts || { items: [] };
    const was = e.parts.items.find(i => i.type === type);
    if (was) { selPart = was.id; syncPanel(); return; }
    const it = fresh(type);
    if (e.head) placeEyes({ head: e.head, parts: { items: [it] } });
    e.parts.items.push(it);
    selPart = it.id;
    done();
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
    if (e && e.head) { $('headSkinColor').value = e.head.skin; $('headLipColor').value = e.head.lip; HEADS.SLIDERS.forEach(([k]) => { const s = $('param-head-' + k); if (document.activeElement !== s) s.value = e.head[k]; }); }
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
    t.styles.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = s; b.setAttribute('aria-pressed', it.style === s); b.addEventListener('click', () => { it.style = s; done(); }); st.append(b); });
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
  HEADS.SLIDERS.forEach(([k, label, a = -1.5, b = 1.5]) => {
    const d = document.createElement('div'), l = document.createElement('label'), s = document.createElement('input');
    l.textContent = label; l.htmlFor = s.id = 'param-head-' + k; s.type = 'range'; s.className = 'slider'; s.min = a; s.max = b; s.step = 0.05;
    // Sculpting takes a moment, so it follows the slider at a gentle pace
    let t = 0;
    s.addEventListener('input', () => { const e = target(); if (!e || !e.head) return; e.head[k] = +s.value; clearTimeout(t); t = setTimeout(done, 60); });
    d.append(l, s);
    $('headSliders').append(d);
  });
  [['headSkinColor', 'skin'], ['headLipColor', 'lip']].forEach(([id, k]) => $(id).addEventListener('change', (ev) => { const e = target(); if (e && e.head) { e.head[k] = ev.target.value; done(); } }));
  chips('facePresets', Object.keys(PRESETS).map(n => [n, n]), preset);
  chips('facePresets', [['', 'Surprise me']], surprise);
  chips('partAdd', Object.keys(TYPES).map(k => [k, TYPES[k].label]), add);

  /* Dragging a part on the picture: it slides over the surface, and a pair stays mirrored */
  function grab(hit) { const id = hit && hit.object.userData.part, e = target(); if (!id || !e || !e.parts || !e.parts.items.some(i => i.id === id)) return false; selPart = id; syncPanel(); return true; }
  function dragTo(ray) {
    const e = target(), it = item();
    if (!e || !it || !e.partHost) return;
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
  return { addHead, recast, swap, shuffle, stylesOf, editing, stop, check, pose, values, syncPanel, grab, dragTo, preset };
};
