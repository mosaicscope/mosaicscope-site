/* Eyes for MosaicScope Studio: a ball with a sunken iris behind a clear cornea, lids with a real edge and fold,
   and lashes grown one by one. The lashes hang on springs (headphysics.js), so they trail a blink or a turn of
   the head. Gaze, blinking, darting and lid twitches follow the clip's clock, so an export always looks the same.
   Units: 1 is half the width of the head. +Z points out of the face. */
window.StudioEyes = (function () {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, gs = (x, w) => Math.exp(-(x * x) / (w * w));
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const GROUPS = 5;

  /* key, label, lowest, highest, usual. Kept on the eyes (or brows) part, so they save with the character */
  const CONTROLS = {
    eyes: [['lashLen', 'Lash length', 0, 2.5, 1], ['lashThick', 'Lash thickness', 0.4, 2.5, 1], ['lashCount', 'Lash amount', 0.2, 2, 1], ['lashCurl', 'Lash curl', -0.5, 2, 1], ['lashLow', 'Lower lashes', 0, 2.5, 1], ['lashClump', 'Lash clumping', 0, 1, 0.3],
      ['lashSwing', 'Lash movement', 0, 2, 1], ['lashStiff', 'Lash stiffness', 0, 1, 0.5], ['lidOpen', 'Upper lid open', -1, 1, 0], ['lidLow', 'Lower lid up', -1, 1, 0], ['lidFold', 'Lid fold depth', 0, 2, 1], ['lidTilt', 'Eye corner tilt', -1, 1, 0],
      ['irisSize', 'Iris size', 0.6, 1.5, 1], ['pupil', 'Pupil size', 0.4, 2.2, 1], ['irisDepth', 'Iris depth', 0, 2, 1], ['wet', 'Wet shine', 0, 1, 0.7], ['veins', 'Redness', 0, 1, 0.15], ['ring', 'Dark iris ring', 0, 1, 0.6],
      ['gazeX', 'Look left or right', -1, 1, 0], ['gazeY', 'Look down or up', -1, 1, 0], ['cross', 'Eyes crossed or apart', -1, 1, 0], ['roll', 'Eye roll twist', -1, 1, 0], ['dart', 'Darting glances', 0, 1, 0.25], ['lidTwitch', 'Lid twitch', 0, 1, 0], ['blinks', 'Extra blinking', 0, 1, 0]],
    brows: [['browThick', 'Brow thickness', 0.3, 2.5, 1], ['browDense', 'Brow amount', 0.3, 2.5, 1], ['browHair', 'Brow hair length', 0.4, 2.5, 1], ['browArch', 'Brow arch', -1, 2.5, 1], ['browLong', 'Brow width', 0.6, 1.5, 1], ['browSlope', 'Brow slope', -1, 1, 0]]
  };
  const read = (it, type) => Object.fromEntries(CONTROLS[type].map(([k, , , , d]) => [k, it[k] === undefined ? d : it[k]]));

  // Tapered strands with a triangle cross-section, and what the springs need to know about them
  function strands(T, list, span) {
    const S = 6, P = [], I = [], U = [], G = [];
    const roots = Array.from({ length: GROUPS }, () => [0, 0, 0, 0]);
    list.forEach(q => {
      const base = P.length / 3, g = clamp(q.a / Math.PI, 0, 1) * (GROUPS - 1), at = Math.round(g);
      for (let k = 0; k < 3; k++) roots[at][k] += q.path(1)[k];
      roots[at][3]++;
      for (let s = 0; s <= S; s++) {
        const t = s / S, c = q.path(t), w = q.r * (1 - t * 0.9), side = [-Math.sin(q.a), 0, Math.cos(q.a)];
        P.push(c[0] + side[0] * w, c[1], c[2] + side[2] * w, c[0], c[1] + w, c[2], c[0] - side[0] * w, c[1], c[2] - side[2] * w);
        for (let k = 0; k < 3; k++) { U.push(t); G.push(g); }
        if (s < S) for (let k = 0; k < 3; k++) { const a = base + s * 3 + k, b = base + s * 3 + (k + 1) % 3; I.push(a, b, b + 3, a, b + 3, a + 3); }
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    g.userData.lash = { rest: new Float32Array(P), t: Float32Array.from(U), g: Float32Array.from(G), roots: roots.map((r, i) => r[3] ? [r[0] / r[3], r[1] / r[3], r[2] / r[3]] : [Math.cos(i / (GROUPS - 1) * Math.PI) * span, 0, span]), span };
    return g;
  }
  function lashes(T, R, r, o, up) {
    const len = (up ? 1 : 0.5 * o.lashLow) * o.lashLen * r * 0.36, list = [], rows = up ? 3 : 2, n = Math.round((up ? 46 : 30) * o.lashCount);
    if (len <= 0) return null;
    for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) {
      const id = row * 977 + i * 3 + (up ? 0 : 5000), a = mix(0.38, Math.PI - 0.38, (i + rnd(id) * 0.8) / n), dx = Math.cos(a), dz = Math.sin(a);
      // Longest just past the middle; neighbours lean together when they clump
      const mid = 0.55 + 0.45 * Math.sin(clamp(a * 0.92, 0, Math.PI)), L = len * mid * (0.7 + 0.55 * rnd(id + 1)) * (1 - row * 0.12);
      const lean = mix((rnd(id + 2) - 0.5) * 0.45 + dx * 0.25, Math.sin(a * 17) * 0.3, o.lashClump), y0 = (up ? 1 : -1) * (row * 0.018 * r), Ro = R * (1.012 - row * 0.006);
      const curl = o.lashCurl * (0.8 + 0.4 * rnd(id + 4)), dir = up ? 1 : -1;
      list.push({ a, r: r * 0.0085 * o.lashThick * (0.75 + 0.5 * rnd(id + 3)), path: t => { const out = L * (t - 0.18 * t * t * Math.max(0, curl)); return [dx * (Ro + out) - dz * lean * L * t, y0 + dir * L * (-0.28 * t + 0.85 * curl * t * t), dz * (Ro + out) + dx * lean * L * t]; } });
    }
    return strands(T, list, R);
  }

  function irisMap(T, color, o) {
    const S = 512, c = document.createElement('canvas'), x = c.getContext('2d'), h = new T.Color(color), calm = o.calm ? 0.12 : 1, shade = k => '#' + h.clone().multiplyScalar(k).getHexString(), R = 256;
    c.width = c.height = S;
    const g = x.createRadialGradient(R, R, R * 0.2, R, R, R);
    g.addColorStop(0, shade(0.7)); g.addColorStop(0.3, shade(1.7)); g.addColorStop(0.6, color); g.addColorStop(0.88, shade(0.55)); g.addColorStop(1, shade(1 - 0.92 * o.ring));
    x.fillStyle = g; x.beginPath(); x.arc(R, R, R, 0, 7); x.fill();
    // Fibres, then the pale zigzag ring round the pupil, then dark pits
    for (let i = 0; i < 620; i++) { const a = i / 620 * Math.PI * 2 + rnd(i) * 0.04, r0 = R * (0.2 + rnd(i + 11) * 0.3), r1 = r0 + R * (0.15 + rnd(i + 40) * 0.45); x.beginPath(); x.moveTo(R + Math.cos(a) * r0, R + Math.sin(a) * r0); x.quadraticCurveTo(R + Math.cos(a + 0.09 * (rnd(i + 5) - 0.5)) * (r0 + r1) / 2, R + Math.sin(a + 0.09 * (rnd(i + 5) - 0.5)) * (r0 + r1) / 2, R + Math.cos(a) * Math.min(R * 0.93, r1), R + Math.sin(a) * Math.min(R * 0.93, r1)); x.strokeStyle = rnd(i + 7) > 0.5 ? `rgba(255,240,205,${0.2 * calm})` : 'rgba(0,0,0,0.24)'; x.lineWidth = 0.7 + rnd(i + 3) * 2.2; x.stroke(); }
    x.strokeStyle = `rgba(255,214,150,${0.45 * calm})`; x.lineWidth = 5; x.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, r = R * (0.45 + 0.05 * rnd(i % 90 + 3)); x[i ? 'lineTo' : 'moveTo'](R + Math.cos(a) * r, R + Math.sin(a) * r); } x.stroke();
    for (let i = 0; i < 70; i++) { const a = rnd(i + 900) * 7, r = R * (0.5 + 0.35 * rnd(i + 950)); x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.ellipse(R + Math.cos(a) * r, R + Math.sin(a) * r, 4 + rnd(i) * 9, 2 + rnd(i + 1) * 3, a, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }
  function whiteMap(T, o) {
    const S = 512, c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = c.height = S;
    const g = x.createRadialGradient(256, 256, 90, 256, 256, 270);
    g.addColorStop(0, '#f6f1ea'); g.addColorStop(0.6, '#efe6de'); g.addColorStop(1, '#d9b6ab');
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.lineCap = 'round';
    for (let i = 0; i < 30 + o.veins * 110; i++) {
      let a = rnd(i) * 7, r = 260, px = 256 + Math.cos(a) * r, py = 256 + Math.sin(a) * r;
      x.strokeStyle = `rgba(184,52,50,${0.08 + o.veins * 0.4 * (0.4 + rnd(i + 2))})`; x.lineWidth = 0.6 + rnd(i + 4) * (1 + o.veins * 1.6); x.beginPath(); x.moveTo(px, py);
      for (let k = 0; k < 6; k++) { r -= 10 + rnd(i * 7 + k) * 14; a += (rnd(i * 13 + k) - 0.5) * 0.2; x.lineTo(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); }
      x.stroke();
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }

  /* Crazy eyes: pupils of other shapes and patterns painted over the iris */
  const poly = (T, pts) => new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))), ring = (T, k, f) => poly(T, Array.from({ length: k }, (_, i) => { const a = i / k * Math.PI * 2; return f(a, i); }));
  const SHAPES = {
    Slit: T => ring(T, 32, a => [Math.cos(a) * 0.28, Math.sin(a) * 1.35]), Goat: T => ring(T, 32, a => [Math.cos(a) * 1.3, Math.sin(a) * 0.38]),
    Star: T => ring(T, 10, (a, i) => { const r = i % 2 ? 0.55 : 1.35; return [Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r]; }),
    Heart: T => ring(T, 40, a => [16 * Math.sin(a) ** 3 / 14, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 14]),
    Cross: T => poly(T, [[-0.35, 1.3], [0.35, 1.3], [0.35, 0.35], [1.3, 0.35], [1.3, -0.35], [0.35, -0.35], [0.35, -1.3], [-0.35, -1.3], [-0.35, -0.35], [-1.3, -0.35], [-1.3, 0.35], [-0.35, 0.35]]),
    Diamond: T => poly(T, [[0, 1.4], [0.75, 0], [0, -1.4], [-0.75, 0]]), Hexagon: T => ring(T, 6, a => [Math.cos(a) * 1.15, Math.sin(a) * 1.15]),
    Triangle: T => ring(T, 3, a => [Math.cos(a + Math.PI / 2) * 1.35, Math.sin(a + Math.PI / 2) * 1.35]),
    Bolt: T => poly(T, [[0.25, 1.4], [-0.6, -0.1], [-0.05, -0.05], [-0.35, -1.4], [0.65, 0.2], [0.08, 0.15]]),
    Moon: T => poly(T, [...Array.from({ length: 17 }, (_, i) => { const a = Math.PI / 2 + i / 16 * Math.PI; return [Math.cos(a) * 1.2, Math.sin(a) * 1.2]; }), ...Array.from({ length: 15 }, (_, i) => { const a = -Math.PI / 2 - (i + 1) / 16 * Math.PI; return [Math.cos(a) * 0.55 - 0, Math.sin(a) * 1.2]; })]),
    Flower: T => ring(T, 60, a => { const r = 0.85 + 0.45 * Math.abs(Math.cos(a * 3)); return [Math.cos(a) * r, Math.sin(a) * r]; }),
    Square: T => poly(T, [[-0.95, -0.95], [0.95, -0.95], [0.95, 0.95], [-0.95, 0.95]]), Tiny: T => ring(T, 24, a => [Math.cos(a) * 0.35, Math.sin(a) * 0.35])
  };
  const PATTERNS = ['Spiral', 'Rings', 'Rays', 'Galaxy', 'Flames', 'Checks', 'Split', 'Hypno'];
  function pattern(c, name, col) {
    const x = c.getContext('2d'), R = c.width / 2;
    x.save(); x.translate(R, R); x.beginPath(); x.arc(0, 0, R * 0.92, 0, 7); x.clip(); x.strokeStyle = x.fillStyle = col; x.lineWidth = R * 0.075; x.globalAlpha = 0.85;
    if (name === 'Spiral') for (let k = 0; k < 3; k++) { x.beginPath(); for (let i = 0; i < 90; i++) { const a = i / 14 + k * 2.09, r = i / 90 * R; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); }
    if (name === 'Rings' || name === 'Hypno') for (let r = R * 0.3; r < R; r += R * (name === 'Hypno' ? 0.16 : 0.24)) { x.lineWidth = R * (name === 'Hypno' ? 0.08 : 0.045); x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
    if (name === 'Rays') for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, i * 0.449, i * 0.449 + 0.17); x.fill(); }
    if (name === 'Galaxy') for (let i = 0; i < 260; i++) { const t = rnd(i), a = t * 9 + (i % 2) * Math.PI, r = t * R; x.globalAlpha = 0.4 + 0.6 * rnd(i + 2); x.beginPath(); x.arc(Math.cos(a) * r + (rnd(i + 3) - 0.5) * 40, Math.sin(a) * r + (rnd(i + 4) - 0.5) * 40, 1 + 5 * rnd(i + 5) ** 3, 0, 7); x.fill(); }
    if (name === 'Flames') for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; x.beginPath(); x.moveTo(Math.cos(a - 0.2) * R, Math.sin(a - 0.2) * R); x.quadraticCurveTo(Math.cos(a + 0.25) * R * 0.65, Math.sin(a + 0.25) * R * 0.65, Math.cos(a) * R * (0.3 + 0.2 * rnd(i)), Math.sin(a) * R * (0.3 + 0.2 * rnd(i))); x.quadraticCurveTo(Math.cos(a + 0.05) * R * 0.75, Math.sin(a + 0.05) * R * 0.75, Math.cos(a + 0.2) * R, Math.sin(a + 0.2) * R); x.fill(); }
    if (name === 'Checks') for (let i = 0; i < 12; i++) for (let k = 1; k < 5; k++) if ((i + k) % 2) { x.beginPath(); x.arc(0, 0, R * (k + 1) / 5, i * 0.524, (i + 1) * 0.524); x.arc(0, 0, R * k / 5, (i + 1) * 0.524, i * 0.524, true); x.fill(); }
    if (name === 'Split') x.fillRect(0, -R, R, R * 2);
    x.restore();
  }
  // Gives a character a random wild pair; the same seed always gives the same pair
  const HUES = ['#ff1f3d', '#ff8a00', '#ffd400', '#3cff6a', '#00e5ff', '#2a62ff', '#9b30ff', '#ff2bb0', '#f4f4f4', '#10c8a0', '#c8ff00', '#ff5a5a'];
  function crazyLook(seed) {
    const r = (k) => rnd(seed % 99991 * 13 + k), pick = (l, k) => l[Math.floor(r(k) * l.length)];
    return { color: pick(HUES, 1), color2: pick(HUES, 2), pupilShape: pick(['', ...Object.keys(SHAPES)], 3), pattern: r(4) < 0.65 ? pick(PATTERNS, 5) : '', sclera: r(6) < 0.3 ? pick(['#141016', '#ffdf4a', '#ff5a5a', '#3a2a6a', '#bfffd0', '#ff9ad8'], 7) : '', glow: r(8) < 0.3, odd: r(9) < 0.3, pupilColor: r(10) < 0.2 ? pick(HUES, 11) : '', irisSize: 0.9 + r(12) * 0.55, pupil: 0.7 + r(13) * 1.0 };
  }
  function wearEyes(e, look, style) {
    if (!e || !e.parts) return false;
    const it = e.parts.items.find(i => i.type === 'eyes'); if (!it) return false;
    ['color2', 'pupilShape', 'pattern', 'sclera', 'glow', 'odd', 'pupilColor', 'irisSize', 'pupil'].forEach(k => delete it[k]);
    Object.entries(look).forEach(([k, v]) => { if (v !== '' && v !== false) it[k] = v; });
    if (style) it.style = style; else if (it.style === 'Dot' || it.style === 'Glowing') it.style = 'Lashes';
    e.partsFor = null;
    return true;
  }
  const crazy = (e, seed) => wearEyes(e, crazyLook(seed), ['Big', 'Lashes', 'Cat', 'Natural', 'Big'][seed % 5]);

  /* it: the eyes part. kit: { T, mat, mesh, sheet, shade }, c: what the head gives (skin) */
  function make(it, c, kit, state) {
    const { T, mat, mesh, sheet, shade } = kit, o = Object.assign(read(it, 'eyes'), { calm: it.calm }), st = it.style, g = new T.Group();
    const r = { Big: 0.33, Cat: 0.25 }[st] || 0.225, R = r * 1.09;
    const iris = Math.min(0.78, (st === 'Big' ? 0.6 : st === 'Cat' ? 0.66 : 0.52) * o.irisSize) * r, cap = Math.asin(iris / r), rim = Math.cos(cap) * r;

    // The ball: a white with a hole in front, the iris sunk behind it, and the clear dome over both
    // a calm eye keeps the colours it is given, whatever the room reflects
    const plain = (m) => { if (!it.calm) return m; const q = new T.MeshBasicMaterial({ color: m.color, map: m.map || null, side: T.DoubleSide }); m.dispose(); return q; };
    const ball = new T.Group();
    const whiteG = new T.SphereGeometry(r, 64, 48, 0, Math.PI * 2, cap, Math.PI - cap).rotateX(Math.PI / 2), p = whiteG.attributes.position, uv = whiteG.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / r * 0.5, 0.5 + p.getY(i) / r * 0.5);
    ball.add(mesh(whiteG, plain(mat(it.sclera || '#ffffff', 0.22, { map: it.calm ? null : whiteMap(T, o), clearcoat: o.wet, clearcoatRoughness: 0.04 }))));
    const deep = 0.16 * o.irisDepth * r, dish = k => rim - deep * (1 - k * k) - 0.002;
    const irisG = sheet(72, 14, (u, v) => { const a = u * Math.PI * 2; return [Math.cos(a) * iris * v, Math.sin(a) * iris * v, dish(v)]; }), iuv = irisG.attributes.uv || new T.Float32BufferAttribute(new Float32Array(irisG.attributes.position.count * 2), 2), ip = irisG.attributes.position;
    for (let i = 0; i < ip.count; i++) iuv.setXY(i, 0.5 + ip.getX(i) / iris * 0.5, 0.5 + ip.getY(i) / iris * 0.5);
    irisG.setAttribute('uv', iuv);
    const paint = (c) => { const t = irisMap(T, c, o); if (it.pattern) pattern(t.image, it.pattern, it.color2 || '#ffffff'); return t; }, irisMat = mat('#ffffff', 0.45, { map: paint(it.color), side: T.DoubleSide });
    if (it.glow) { irisMat.emissive.set('#ffffff'); irisMat.emissiveMap = irisMat.map; irisMat.emissiveIntensity = 0.9; }
    ball.add(mesh(irisG, plain(irisMat)));
    let odd = null;
    const pr = Math.min(0.85, 0.36 * o.pupil) * iris, shape = it.pupilShape && SHAPES[it.pupilShape], pupil = mesh(shape ? new T.ShapeGeometry(shape(T), 24).scale(pr * 1.25, pr * 1.25, 1) : st === 'Cat' ? new T.CircleGeometry(pr, 40).scale(0.4, 1.9, 1) : new T.CircleGeometry(pr, 48), mat(it.pupilColor || '#040305', 0.5, { specularIntensity: 0.1, side: T.DoubleSide, ...(it.glow ? { emissive: it.pupilColor || '#000000' } : {}) }));
    pupil.position.z = dish(0) + deep * 0.22 + 0.003;
    ball.add(pupil);
    const bulge = iris * 1.3, half = Math.asin(iris / bulge), dome = mesh(new T.SphereGeometry(bulge, 56, 20, 0, Math.PI * 2, 0, half).rotateX(Math.PI / 2), mat('#ffffff', 0.015, { transparent: true, opacity: (0.07 + 0.08 * o.wet) * (o.calm ? 0.2 : 1), clearcoat: 1, clearcoatRoughness: 0.01, specularIntensity: 1, depthWrite: false }));
    dome.position.z = rim - Math.cos(half) * bulge;
    if (!it.calm) ball.add(dome);
    else { const glint = mesh(new T.CircleGeometry(r * 0.05, 20), new T.MeshBasicMaterial({ color: '#d8d8d8' })); glint.position.set(-iris * 0.3, iris * 0.42, r * 0.99); g.add(glint); }
    g.add(ball);

    const skin = plain(mat(c.skin, 0.55, { side: T.DoubleSide })), rimSkin = plain(mat(shade(c.skin, o.calm ? 0.72 : 0.92), 0.4, { clearcoat: 0.3 * o.wet })), line = mat(shade(c.skin, 0.28), 0.6), hair = mat('#17100d', 0.5, { side: T.DoubleSide, specularIntensity: 0.3 }), wet = plain(mat(o.calm ? shade(c.skin, 0.8) : '#c97f78', 0.12, { clearcoat: 1 }));
    const lid = (up) => {
      const l = new T.Group(), s = up ? 1 : -1, fold = o.lidFold * (up ? 1 : 0.4);
      // Thicker at the edge, a groove where the lid folds, and a soft roll of skin above it
      l.add(mesh(sheet(64, 28, (u, v) => { const a = mix(-0.45, Math.PI + 0.45, u), e = v * Math.PI / 2, k = 1 + 0.012 * gs(v, 0.08) - 0.028 * fold * gs(v - 0.55 - 0.06 * Math.sin(a), 0.045); return [R * k * Math.cos(e) * Math.cos(a), s * R * k * Math.sin(e), R * k * Math.cos(e) * Math.sin(a)]; }), skin)); l.children[0].name = 'lidSkin';
      const edge = (rad, thick, m, y = 0) => { const q = mesh(new T.TorusGeometry(rad, thick, 10, 72, Math.PI + 0.5), m); q.rotation.x = Math.PI / 2; q.rotation.z = -0.25; q.position.y = y; l.add(q); };
      edge(R * 1.006, r * 0.034, rimSkin);
      edge(R * 1.035, r * (up ? 0.016 : 0.007), line, s * r * 0.012);
      if (!up) edge(R * 0.985, r * 0.03, wet, r * 0.03);
      const hg = lashes(T, R, r, o, up);
      if (hg) l.add(mesh(hg, hair));
      return l;
    };
    const a = lid(true), b = lid(false); let rest = (st === 'Sleepy' ? -0.24 : st === 'Big' ? -0.85 : -0.56) - o.lidOpen * 0.3, low = (st === 'Big' ? 0.75 : 0.5) - o.lidLow * 0.3;
    if (it.lids) { rest = -it.lids[0]; low = it.lids[1]; }
    a.rotation.x = rest; b.rotation.x = low;
    g.add(a, b);
    // The pink corner by the nose
    const corner = mesh(new T.SphereGeometry(r * 0.11, 20, 14), wet);
    corner.scale.set(1, 0.6, 0.6); corner.position.set(-r * 0.93, -r * 0.05, r * 0.5);
    g.add(corner);
    const tilt = (st === 'Cat' ? 0.16 : 0) + o.lidTilt * 0.25;
    a.rotation.z = tilt; b.rotation.z = tilt;
    g.children.forEach(k => { k.position.z -= r * (it.calm ? 0.06 : 0.42); });

    return { node: g, pose: (v, flip) => {
      const an = state.anim, t = an.frame / (an.fps || 24);
      // Glances jump and then hold; a twitch is a short fast flutter; extra blinks come at uneven times
      const slot = Math.floor(t * 1.7), jump = clamp((t * 1.7 - slot) * 9, 0, 1), dart = k => mix(rnd(slot - 1 + k) - 0.5, rnd(slot + k) - 0.5, jump) * o.dart * (an.frame ? 1 : 0);
      const ts = Math.floor(t * 1.3), tf = t * 1.3 - ts, twitch = rnd(ts + 71) < o.lidTwitch * 0.8 && tf < 0.45 ? Math.sin(tf / 0.45 * Math.PI) * Math.sin(t * 55) * 0.16 * o.lidTwitch : 0;
      const every = 3.4 - 2.4 * o.blinks, bt = ((t + rnd(Math.floor(t / every) + 5) * 0.6) % every), auto = o.blinks && an.frame && bt < 0.2 ? Math.sin(bt / 0.2 * Math.PI) : 0;
      const k = Math.max(clamp(v.blink, 0, 100) / 100, auto), s = clamp(v.smile, 0, 100) / 100, sq = clamp(v.sneer || 0, 0, 100) / 100, wide = clamp(v.brow, 0, 100) / 100;
      const lx = clamp((v.lookx || 0) / 100 + o.gazeX + dart(3) * 0.5, -1, 1), ly = clamp((v.looky || 0) / 100 + o.gazeY + dart(41) * 0.3, -1, 1);
      if (it.odd && flip < 0 && !odd) { odd = paint(it.color2 || '#35c4e8'); irisMat.map = odd; if (it.glow) irisMat.emissiveMap = odd; }
      // Side to side mirrors with the eye; crossing turns each one toward the nose
      ball.rotation.set(-ly * 0.42, lx * 0.55 * flip - o.cross * 0.35, o.roll * 0.6 + lx * ly * 0.1);
      pupil.scale.setScalar(Math.max(0.3, (1 + 0.06 * Math.sin(t * 1.9) - 0.12 * Math.max(0, ly)) * (1 + clamp(v.pupil || 0, -100, 100) / 100 * 0.8)));
      const sqz = clamp(v.squint || 0, 0, 100) / 100, opn = clamp(v.open || 0, 0, 100) / 100;
      // A shut eye lies flatter than an open one
      g.scale.z = 1 - 0.55 * k * k;
      if (v.lids) { a.rotation.x = -v.lids[0]; b.rotation.x = v.lids[1]; return; }
      if (it.lids) { a.rotation.x = mix(rest, 0.2, k); b.rotation.x = mix(low, -0.12, k); return; }
      a.rotation.x = mix(rest - ly * 0.24 - wide * 0.1 + sq * 0.15 + twitch - opn * 0.18 + sqz * 0.22, 0.2, k);
      b.rotation.x = mix(low - ly * 0.1 - twitch * 0.4 + opn * 0.06, -0.12, Math.max(k, s * 0.28, sq * 0.4, sqz * 0.75));
    } };
  }
  return { CONTROLS, read, make, GROUPS, SHAPES: Object.keys(SHAPES), PATTERNS, crazy, crazyLook, wearEyes };
})();
