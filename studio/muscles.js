/* The muscles of the face, for MosaicScope Studio.

   Every muscle is anchored on bone at one end and in the skin at the other, as in anatomy, and pulls the skin
   from its insertion toward its origin (the muscle model of Keith Waters, 1987). The skin slides over the skull
   instead of sinking into it, and the belly of the muscle thickens as it shortens. Which muscles work together
   for a smile, a frown or a speech sound follows the Facial Action Coding System.
   It is a simplified model for animation, not a medical simulation.

   64 soft points of mass on springs sit in the fatty parts of the face. They trail behind the muscles and
   the jaw and pull on their neighbours (moved in headphysics.js).
   Head units: +X is the character's left, +Y up, +Z out of the face. */
window.StudioMuscles = (function () {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, gs = (x, w) => Math.exp(-(x * x) / (w * w));

  /* key: name, what it does, origin (bone), insertion (skin), width, travel, thickening, lip it moves (1 upper, -1 lower, 0 both), group */
  const LIST = {
    frontM: ['Frontalis, inner', 'Lifts the inner brow', [0.12, 0.76, 0.72], [0.14, 0.27, 0.88], 0.17, 0.085, 0.004, 0, 'Brow'],
    frontL: ['Frontalis, outer', 'Lifts the outer brow', [0.42, 0.7, 0.56], [0.42, 0.29, 0.7], 0.16, 0.08, 0.004, 0, 'Brow'],
    corr: ['Corrugator', 'Pulls the brows together', [0.03, 0.17, 0.95], [0.26, 0.29, 0.84], 0.11, 0.06, 0.016, 0, 'Brow'],
    proc: ['Procerus', 'Pulls the brows down', [0, 0, 1], [0, 0.3, 0.9], 0.13, 0.055, 0.012, 0, 'Brow', true],
    oculi: ['Orbicularis oculi', 'Squeezes the eye, lifts the cheek', [0.31, 0.05, 0.8], [0.31, 0.05, 0.8], 0.24, 0.05, 0.012, 0, 'Eyes'],
    palp: ['Levator palpebrae', 'Opens the upper lid wide', [0.31, 0.1, 0.6], [0.31, 0.1, 0.8], 0, 0, 0, 0, 'Eyes'],
    naso: ['Nasalis', 'Narrows and wrinkles the nose', [0.02, -0.1, 1.05], [0.12, -0.2, 0.93], 0.09, 0.03, 0.01, 0, 'Nose'],
    flare: ['Dilator naris', 'Flares the nostrils', [0.3, -0.44, 0.78], [0.13, -0.35, 0.97], 0.075, 0.034, 0, 0, 'Nose'],
    llsan: ['Levator labii alaeque nasi', 'Snarls: lifts lip and nostril', [0.11, 0, 0.92], [0.14, -0.5, 0.9], 0.1, 0.085, 0.022, 1, 'Upper lip'],
    lls: ['Levator labii superioris', 'Lifts the upper lip', [0.27, -0.1, 0.78], [0.13, -0.64, 0.9], 0.15, 0.085, 0.018, 1, 'Upper lip'],
    zygMin: ['Zygomaticus minor', 'Lifts the upper lip outward', [0.43, -0.13, 0.62], [0.2, -0.64, 0.87], 0.16, 0.07, 0.02, 1, 'Upper lip'],
    zygMaj: ['Zygomaticus major', 'Smiles: pulls the corner up and out', [0.57, -0.13, 0.42], [0.285, -0.7, 0.8], 0.24, 0.135, 0.045, 0, 'Corners'],
    lao: ['Levator anguli oris', 'Lifts the corner straight up', [0.28, -0.24, 0.8], [0.27, -0.7, 0.81], 0.2, 0.09, 0.014, 0, 'Corners'],
    riso: ['Risorius', 'Stretches the corner sideways', [0.64, -0.62, 0.15], [0.285, -0.7, 0.8], 0.22, 0.095, 0.006, 0, 'Corners'],
    bucc: ['Buccinator', 'Presses the cheek on the teeth', [0.56, -0.52, 0.25], [0.32, -0.68, 0.72], 0.18, 0.05, -0.04, 0, 'Corners'],
    dao: ['Depressor anguli oris', 'Pulls the corner down', [0.3, -1.1, 0.55], [0.285, -0.71, 0.8], 0.2, 0.11, 0.014, 0, 'Corners'],
    dli: ['Depressor labii inferioris', 'Pulls the lower lip down', [0.2, -1.14, 0.66], [0.12, -0.79, 0.87], 0.16, 0.085, 0.01, -1, 'Lower lip'],
    ment: ['Mentalis', 'Pushes the chin and lower lip up', [0.05, -0.84, 0.86], [0.08, -1.05, 0.8], 0.15, 0.06, 0.022, -1, 'Lower lip'],
    oris: ['Orbicularis oris', 'Purses and rounds the lips', [0, -0.7, 0.9], [0, -0.7, 0.9], 0, 0, 0, 0, 'Lower lip', true],
    plat: ['Platysma', 'Tightens the neck and jawline', [0.36, -1.7, 0.05], [0.33, -0.98, 0.42], 0.22, 0.06, 0.008, 0, 'Jaw and neck'],
    mass: ['Masseter', 'Clenches the jaw', [0.55, -0.2, 0.3], [0.5, -0.72, 0.12], 0.15, 0, 0.05, 0, 'Jaw and neck'],
    temp: ['Temporalis', 'Bites, at the temple', [0.68, 0.45, 0.2], [0.6, 0.02, 0.32], 0.17, 0, 0.022, 0, 'Jaw and neck'],
    diga: ['Digastric and pterygoid', 'Open the jaw', [0.1, -1.3, 0.35], [0.12, -1.15, 0.5], 0.17, 0, -0.022, 0, 'Jaw and neck']
  };
  const KEYS = Object.keys(LIST), GROUPS = [...new Set(KEYS.map(k => LIST[k][8]))], single = (k) => !!LIST[k][9];
  // Tracks: one for each side, or one for a muscle in the middle
  const TRACKS = KEYS.flatMap(k => single(k) ? ['m_' + k] : ['m_' + k + 'L', 'm_' + k + 'R']);
  const COUNT = TRACKS.length;
  const LABELS = Object.fromEntries(TRACKS.map(t => { const k = KEYS.find(q => t === 'm_' + q || t === 'm_' + q + 'L' || t === 'm_' + q + 'R'); return [t, LIST[k][0] + (single(k) ? '' : t.endsWith('L') ? ', left' : ', right')]; }));

  /* Soft points: place, reach, looseness (0 firm like a lip .. 1 loose like a cheek). x > 0 is mirrored. */
  const POINTS = [
    [0.42, -0.16, 0.7, 0.2, 0.45], [0.3, -0.24, 0.82, 0.17, 0.5], [0.44, -0.36, 0.62, 0.2, 0.85], [0.33, -0.46, 0.76, 0.17, 0.85], [0.52, -0.52, 0.42, 0.2, 0.95], [0.42, -0.62, 0.6, 0.18, 0.95], [0.54, -0.72, 0.25, 0.2, 0.9], [0.46, -0.84, 0.4, 0.19, 1], [0.34, -0.92, 0.55, 0.17, 0.9],
    [0.6, -0.3, 0.25, 0.19, 0.5], [0.2, -0.16, 0.87, 0.13, 0.25], [0.31, -0.08, 0.8, 0.13, 0.4], [0.2, -0.38, 0.87, 0.12, 0.5], [0.22, -0.52, 0.87, 0.12, 0.45], [0.13, -0.6, 0.94, 0.1, 0.18], [0.28, -0.7, 0.82, 0.11, 0.28], [0.13, -0.8, 0.92, 0.1, 0.18], [0.22, -0.88, 0.8, 0.14, 0.6], [0.14, -1.02, 0.8, 0.15, 0.6],
    [0.12, -0.33, 0.98, 0.08, 0.12], [0.16, 0.28, 0.88, 0.13, 0.15], [0.38, 0.28, 0.74, 0.14, 0.18], [0.2, 0.5, 0.84, 0.17, 0.1], [0.46, 0.46, 0.6, 0.17, 0.1], [0.22, -1.2, 0.5, 0.2, 1], [0.3, -1.3, 0.2, 0.22, 0.85], [0.55, -0.92, 0, 0.2, 0.7], [0.2, -1.5, 0.15, 0.22, 0.5],
    [0, -0.33, 1.1, 0.11, 0.2], [0, -0.58, 0.95, 0.1, 0.15], [0, -0.82, 0.93, 0.1, 0.16], [0, -0.94, 0.84, 0.13, 0.35], [0, -1.12, 0.78, 0.16, 0.65], [0, -1.24, 0.5, 0.19, 1], [0, 0.32, 0.9, 0.13, 0.1], [0, -1.42, 0.25, 0.2, 0.7]
  ].flatMap(p => p[0] ? [p, [-p[0], ...p.slice(1)]] : [p]);

  /* ---------------------------------------------------------------- FIBRES TO SKIN
     Works out once how far each point of skin moves when a muscle pulls with all its strength. */
  function build(S) {
    const { pos, info } = S, n = info.length, nor = new Float32Array(n * 3), fields = [], k0 = S.W / 0.285;
    // The direction out of the skull. The skin's own normals jump at the edge of the lips and would tear it
    for (let i = 0; i < n; i++) { const o = i * 3, x = pos[o] * 1.5, y = (pos[o + 1] - clamp(pos[o + 1], -0.9, 0.35)) * 1.2, z = pos[o + 2] + 0.15, l = Math.hypot(x, y, z) || 1; nor[o] = x / l; nor[o + 1] = y / l; nor[o + 2] = z / l; }
    // Upper lip and lower lip part along the mouth line, and share the skin beyond its corners
    const upper = (q) => { const f = sm(0, 0.15, S.W - Math.abs(q.u)), t = sm(-0.11, 0.11, q.v); return t + ((q.v >= 0 && q.th < Math.PI + 1e-6 ? 1 : 0) - t) * f; };
    const wrap = (key, side) => {
      const M = LIST[key], [, , O0, I0, r, travel, thick, lip] = M;
      if (!travel && !thick) return;
      const lipEnd = ['zygMaj', 'lao', 'riso', 'dao', 'zygMin', 'lls', 'dli'].includes(key) ? k0 : 1;
      const O = [O0[0] * side, O0[1], O0[2]], I = [I0[0] * side * lipEnd, I0[1], I0[2]], A = [I[0] - O[0], I[1] - O[1], I[2] - O[2]], len = Math.hypot(...A) || 1, id = [], d = [], ring = key === 'oculi';
      for (let i = 0; i < n; i++) {
        const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2];
        if (z < -0.35) continue;
        let dx = 0, dy = 0, dz = 0, w, bulge = 0;
        if (ring) {
          // A ring muscle: everything around the eye closes in on it, the cheek most
          const a = x - O[0], b = y - O[1], q = Math.hypot(a / 0.3, b / 0.26);
          if (z < 0.2 || q > 2.4) continue;
          w = gs(q - 0.95, 0.55) * sm(0.45, 0.8, q); const l = Math.hypot(a, b) || 1, up = b < 0 ? 1.25 : 0.5;
          dx = -a / l * w * travel * 0.6; dy = -b / l * w * travel * up; bulge = thick * w * (b < 0 ? 1 : 0.2);
        } else {
          const px = x - O[0], py = y - O[1], pz = z - O[2], t = (px * A[0] + py * A[1] + pz * A[2]) / (len * len), qx = px - A[0] * t, qy = py - A[1] * t, qz = pz - A[2] * t, off = Math.hypot(qx, qy, qz * 0.6) / r;
          if (off > 2.6 || t < -0.8 || t > 3) continue;
          const over = t > 1 ? gs((t - 1) * len, r * 0.95) : 1, side1 = gs(off, 1);
          w = side1 * over * sm(0.02, 0.8, t);
          if (lip) w *= lip > 0 ? upper(info[i]) : 1 - upper(info[i]);
          const l = Math.hypot(px, py, pz) || 1;
          dx = -px / l * w * travel; dy = -py / l * w * travel; dz = -pz / l * w * travel;
          bulge = thick * side1 * gs(t - 0.42, 0.4);
        }
        // Slide along the skull, not into it
        const N = [nor[o], nor[o + 1], nor[o + 2]], into = (dx * N[0] + dy * N[1] + dz * N[2]) * 0.8;
        dx += N[0] * (bulge - into); dy += N[1] * (bulge - into); dz += N[2] * (bulge - into);
        if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) < 0.0004) continue;
        id.push(i); d.push(dx, dy, dz);
      }
      fields.push({ key, side, id: Uint32Array.from(id), d: Float32Array.from(d) });
    };
    KEYS.forEach(k => { if (single(k)) wrap(k, 1); else { wrap(k, 1); wrap(k, -1); } });

    // Folds that appear where skin is pushed together: beside the mouth, forehead, between the brows, beside the eyes
    const folds = [];
    const fold = (keys, side, f) => { const id = [], h = []; for (let i = 0; i < n; i++) { const o = i * 3, x = pos[o] * side, y = pos[o + 1], z = pos[o + 2]; if (z < 0.1) continue; const v = f(x, y, z); if (Math.abs(v) > 0.0006) { id.push(i); h.push(v); } } folds.push({ keys, side, id: Uint32Array.from(id), h: Float32Array.from(h) }); };
    [1, -1].forEach(s => {
      fold({ zygMaj: 1, zygMin: 0.4, lls: 0.4, llsan: 0.45, riso: 0.25 }, s, (x, y) => { const line = 0.19 * k0 + (-0.36 - y) * 0.46, in1 = sm(-0.86, -0.7, y) * sm(-0.3, -0.42, y); return x > 0 ? (-0.034 * gs(x - line, 0.026) + 0.02 * gs(x - line - 0.07, 0.05)) * in1 : 0; });
      fold({ frontM: 0.55, frontL: 0.55 }, s, (x, y) => x > -0.04 ? -0.013 * Math.pow(Math.max(0, Math.sin(y * 46 + Math.cos(x * 5) * 0.9)), 2) * sm(0.36, 0.44, y) * sm(0.84, 0.72, y) * sm(0.56, 0.36, x) * sm(-0.04, 0.02, x) : 0);
      fold({ corr: 1 }, s, (x, y) => -0.022 * gs(x - 0.055 - (y - 0.2) * 0.1, 0.018) * gs(y - 0.24, 0.1));
      fold({ oculi: 1 }, s, (x, y, z) => { const a = Math.atan2(y - 0.02, x - 0.45); return x > 0.44 && z > 0.2 ? -0.011 * Math.pow(Math.max(0, Math.cos(a * 11)), 3) * sm(0.46, 0.52, x) * sm(0.68, 0.58, x) * gs(y - 0.02, 0.13) : 0; });
      fold({ llsan: 0.7, naso: 0.7 }, s, (x, y, z) => x > 0 ? -0.01 * Math.pow(Math.max(0, Math.sin((y + x * 0.7) * 58)), 2) * gs(x - 0.07, 0.06) * gs(y + 0.08, 0.1) * sm(0.8, 0.9, z) : 0);
    });
    fold({ proc: 1 }, 1, (x, y) => -0.016 * gs(y - 0.1, 0.018) * gs(x, 0.09));

    // Each soft point holds on to the nearest skin
    const nodes = POINTS.map(([x, y, z, r, k]) => { let b = 0, bd = 1e9; for (let i = 0; i < n; i++) { const o = i * 3, q = (pos[o] - x) ** 2 + (pos[o + 1] - y) ** 2 + (pos[o + 2] - z) ** 2; if (q < bd) { bd = q; b = i; } } return { i: b, x: pos[b * 3], y: pos[b * 3 + 1], z: pos[b * 3 + 2], r, k }; });
    return { fields, folds, nodes, on: {}, nor, base: new Float32Array(nodes.length * 3) };
  }

  /* ---------------------------------------------------------------- WHO WORKS WHEN
     From the shared face tracks to the work of each muscle, 0..1 (left, right) */
  function drive(v) {
    const c = (k, a = 0) => clamp(v[k] || 0, a, 100) / 100, jaw = clamp(v.mouth || 0, 0, 120) / 100, wide = c('wide', -100), press = c('press'), smile = c('smile', -100), puff = c('puff'), sneer = c('sneer'), brow = c('brow', -100), blink = c('blink'), bare = c('bare'), bite = c('bite');
    const happy = Math.max(0, smile), sad = Math.max(0, -smile), str = Math.max(0, wide), rnd = Math.max(0, -wide), up = Math.max(0, brow), down = Math.max(0, -brow);
    const a = {
      frontM: up + 0.4 * sad * (1 - down), frontL: up, corr: down + 0.35 * sad, proc: 0.7 * down + 0.45 * sneer,
      oculi: 0.5 * happy + 0.3 * blink + 0.25 * sneer + 0.15 * down, palp: 0.8 * up, naso: 0.8 * sneer, flare: 0.35 * sneer + 0.25 * down + 0.15 * jaw,
      llsan: sneer + 0.12 * bare, lls: 0.6 * sneer + 0.24 * jaw * (1 - press) + 0.5 * bare + 0.3 * bite, zygMin: 0.3 * happy + 0.25 * bare + 0.2 * sneer,
      zygMaj: happy + 0.16 * str, lao: 0.18 * happy, riso: 0.75 * str + 0.15 * happy, bucc: 0.45 * str + 0.3 * press - 0.6 * puff,
      dao: 0.95 * sad + 0.12 * press, dli: 0.4 * jaw * (1 - press) + 0.85 * bare + 0.15 * str, ment: 0.45 * press + 0.45 * sad + 0.3 * rnd + 0.4 * bite,
      oris: rnd, plat: 0.35 * sad + 0.3 * Math.max(0, jaw - 0.8) + 0.25 * sneer * jaw, mass: 0.35 * press + 0.4 * bare * (1 - jaw) + 0.6 * down * (1 - Math.min(1, jaw * 3)), temp: 0.3 * press + 0.4 * down * (1 - Math.min(1, jaw * 3)), diga: jaw
    }, out = {};
    KEYS.forEach(k => { const b = Math.max(0, a[k]), one = single(k); out[k] = [1, -1].map(s => clamp(b + clamp(v['m_' + k + (one ? '' : s > 0 ? 'L' : 'R')] || 0, -100, 100) / 100, 0, 1.25)); });
    return out;
  }
  /* How strong each group is, how tight it is held, and small twitches that come and go on their own */
  function tune(act, o, t) {
    KEYS.forEach(k => { const g = LIST[k][8], s = o['mg_' + g] === undefined ? 1 : o['mg_' + g] / 100, h = (o['mh_' + g] || 0) / 100 * 0.6; act[k] = act[k].map(a => clamp(a * s + h, 0, 1.25)); });
    const tw = (o.twitch || 0) / 100; if (!tw) return;
    const noise = (i) => { const q = Math.sin(i * 91.7 + 2.3) * 43758.5453; return q - Math.floor(q); }, list = KEYS.filter(k => LIST[k][5] || LIST[k][6]);
    for (let n = 0; n < 3; n++) {
      const r = t * (o.twitchSpeed || 100) / 100 * (1.6 + n * 0.55) + n * 0.37, slot = Math.floor(r), f = r - slot;
      if (noise(slot + n * 500) > tw * 0.85 || f > 0.55) continue;
      const k = list[Math.floor(noise(slot * 3 + n) * list.length)], side = noise(slot * 7 + n) > 0.5 ? 1 : 0;
      act[k][side] = clamp(act[k][side] + Math.sin(f / 0.55 * Math.PI) * (0.45 + 0.4 * Math.sin(t * 58)) * (0.4 + 0.6 * tw), 0, 1.25);
    }
  }
  // Adds the pull of every working muscle to the points in A
  function pull(M, act, A, power = 1) {
    M.on = act;
    for (const f of M.fields) { const a = act[f.key][f.side > 0 ? 0 : 1] * power; if (a < 0.002) continue; const { id, d } = f; for (let j = 0; j < id.length; j++) { const o = id[j] * 3, q = j * 3; A[o] += d[q] * a; A[o + 1] += d[q + 1] * a; A[o + 2] += d[q + 2] * a; } }
    const N = M.nor;
    for (const f of M.folds) { let a = 0; for (const k in f.keys) a += f.keys[k] * act[k][f.side > 0 ? 0 : 1]; a = Math.min(1.2, a) * power; if (a < 0.02) continue; const { id, h } = f; for (let j = 0; j < id.length; j++) { const o = id[j] * 3; A[o] += N[o] * h[j] * a; A[o + 1] += N[o + 1] * h[j] * a; A[o + 2] += N[o + 2] * h[j] * a; } }
  }

  /* ---------------------------------------------------------------- SEEING THEM
     Red fibres over the skin, brighter while they work, and a dot on every soft point */
  function show(T, h) {
    const { info } = h.S, pos = h.S.raw, n = info.length, P = [], C = [], tie = [], g = new T.Group();
    const near = (x, y, z) => { let b = 0, bd = 1e9; for (let i = 0; i < n; i++) { const o = i * 3, q = (pos[o] - x) ** 2 + (pos[o + 1] - y) ** 2 + (pos[o + 2] - z) ** 2; if (q < bd) { bd = q; b = i; } } return b; };
    KEYS.forEach(k => (single(k) ? [1] : [1, -1]).forEach(s => {
      const [, , O, I, r] = LIST[k], ringed = k === 'oculi' || k === 'oris', lines = [];
      if (ringed) [1, 1.25, 1.5].forEach(q => { const l = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; l.push(near((k === 'oris' ? 0 : 0.31 * s) + Math.cos(a) * (k === 'oris' ? 0.3 : 0.2) * q, (k === 'oris' ? -0.7 : 0.05) + Math.sin(a) * (k === 'oris' ? 0.13 : 0.15) * q, 0.85)); } lines.push(l); });
      else if (r) for (let f = -2; f <= 2; f++) { const dx = I[0] - O[0], dy = I[1] - O[1], q = Math.hypot(dx, dy) || 1, l = []; for (let i = 0; i <= 9; i++) { const t = i / 9, wd = f * r * 0.2 * (0.5 + 0.8 * Math.sin(Math.PI * (0.15 + 0.7 * t))); l.push(near((O[0] + dx * t - dy / q * wd) * s, O[1] + dy * t + dx / q * wd, O[2] + (I[2] - O[2]) * t)); } lines.push(l); }
      lines.forEach(l => { for (let i = 0; i + 1 < l.length; i++) { if (l[i] === l[i + 1]) continue; tie.push([l[i], k, s], [l[i + 1], k, s]); P.push(0, 0, 0, 0, 0, 0); C.push(1, 0, 0, 1, 0, 0); } });
    }));
    const geo = new T.BufferGeometry(), dots = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    dots.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(h.M.nodes.length * 3), 3));
    const li = new T.LineSegments(geo, new T.LineBasicMaterial({ vertexColors: true, toneMapped: false })), pt = new T.Points(dots, new T.PointsMaterial({ color: '#ffe066', size: 6, sizeAttenuation: false, toneMapped: false }));
    li.frustumCulled = pt.frustumCulled = false; g.add(li, pt); g.name = 'muscleView';
    g.userData.sync = () => {
      const S = h.geo.attributes.position.array, N = h.geo.attributes.normal.array, p = geo.attributes.position.array, c = geo.attributes.color.array, d = dots.attributes.position.array;
      tie.forEach(([i, k, s], j) => { const o = i * 3, q = j * 3, a = clamp(h.M.on[k] ? h.M.on[k][s > 0 ? 0 : 1] : 0, 0, 1); for (let x = 0; x < 3; x++) p[q + x] = S[o + x] + N[o + x] * 0.012; c[q] = 0.35 + 0.65 * a; c[q + 1] = 0.03 + 0.42 * a * a; c[q + 2] = 0.04; });
      h.M.nodes.forEach((q, j) => { const o = q.i * 3; for (let x = 0; x < 3; x++) d[j * 3 + x] = S[o + x] + N[o + x] * 0.016; });
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = dots.attributes.position.needsUpdate = true;
    };
    return g;
  }
  return { LIST, KEYS, GROUPS, TRACKS, LABELS, COUNT, POINTS, single, build, drive, tune, pull, show };
})();
