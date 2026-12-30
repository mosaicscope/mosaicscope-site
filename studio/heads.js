/* Built-in heads for MosaicScope Studio: a sculpted head with working lips, jaw, teeth and tongue, plus hair.

   The surface is found by shooting rays from the middle of the head at a smooth blend of simple forms, so
   every slider reshapes the whole head. Its rows of points run in loops around the mouth, like a hand-made
   character: loop 0 is the line between the lips, so the lips can part, stretch, round and press.
   Head units: the head is about 1.6 wide and 2.4 tall. +Z is the front. */
window.StudioHeads = function (api) {
  'use strict';
  const three = () => window.ThreeKit.THREE, MU = window.StudioMuscles;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const gs = (x, w) => Math.exp(-(x * x) / (w * w));
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

  const BASE = { width: 0, jaw: 0, chin: 0, cheeks: 0, brow: 0, noseLong: 0, noseWide: 0, noseUp: 0, lips: 0, mouthWide: 0, neck: 0, skull: 0, long: 0, uneven: 0, age: 0, skin: '#d9a184', lip: '#b5645c', freckles: 0, moles: 0, blush: 0.4, stubble: 0, fuzz: 0.35, teeth: 'Natural', seed: 0, toothSize: 0, toothGap: 0.1, crooked: 0.12, toothShade: 0.3, overbite: 0.1,
    foreTall: 0, foreOut: 0, eyeSize: 0, eyeWide: 0, eyeHigh: 0, eyeDeep: 0, eyeTilt: 0, browHigh: 0, bags: 0, noseBridge: 0, noseHump: 0, noseBall: 0, nostrils: 0, cheekHigh: 0, jawLow: 0, chinWide: 0, chinOut: 0, cleft: 0, mouthHigh: 0, mouthTilt: 0, lipTop: 0, lipLow: 0 };
  // Everything that is shape, and nothing that is colour or teeth
  const FORM = ['width', 'skull', 'long', 'foreTall', 'foreOut', 'eyeSize', 'eyeWide', 'eyeHigh', 'eyeDeep', 'eyeTilt', 'brow', 'browHigh', 'noseLong', 'noseWide', 'noseUp', 'noseBridge', 'noseHump', 'noseBall', 'nostrils', 'cheeks', 'cheekHigh', 'jaw', 'jawLow', 'chin', 'chinWide', 'chinOut', 'cleft', 'mouthWide', 'mouthHigh', 'mouthTilt', 'lips', 'lipTop', 'lipLow'];
  const TYPES = {
    Woman: { look: { teeth: 'Natural', seed: 3, toothShade: 0.1, jaw: -0.35, chin: -0.2, brow: -0.5, noseLong: -0.2, noseWide: -0.2, lips: 0.55, neck: -0.5, lip: '#b8505a', skin: '#e0ab8c' }, parts: [['eyes', 'Lashes', '#5a7d4c'], ['brows', 'Thin', '#4a2f1f'], ['ears', 'Natural'], ['hair', 'Long', '#4a2f1f']] },
    Man: { look: { teeth: 'Natural', seed: 8, toothSize: 0.4, crooked: 0.25, toothShade: 0.35, jaw: 0.35, chin: 0.3, brow: 0.45, noseLong: 0.15, neck: 0.4, stubble: 0.5, skin: '#c98f6e', lip: '#a4625a' }, parts: [['eyes', 'Natural', '#4a6f94'], ['brows', 'Natural', '#2b1d14'], ['ears', 'Natural'], ['hair', 'Short', '#2b1d14']] },
    Child: { look: { teeth: 'One missing', seed: 5.6, toothSize: -0.7, toothGap: 0.7, toothShade: 0, width: 0.25, jaw: -0.6, chin: -0.7, cheeks: 0.7, brow: -0.8, noseLong: -0.7, noseUp: 0.6, lips: 0.2, mouthWide: -0.3, neck: -0.9, skull: 0.5, freckles: 0.6, skin: '#eab99a' }, parts: [['eyes', 'Natural', '#6a4a2c', 1.2], ['brows', 'Thin', '#8a5a2b'], ['ears', 'Natural', '', 0.95], ['hair', 'Messy', '#9a6430']] },
    Elder: { look: { teeth: 'Worn', seed: 12, crooked: 0.55, toothShade: 0.9, toothGap: 0.3, jaw: -0.05, cheeks: -0.65, chin: 0.25, brow: 0.35, noseLong: 0.55, noseWide: 0.3, lips: -0.5, age: 1, skin: '#dcae93', lip: '#b07a70' }, parts: [['eyes', 'Natural', '#6f8796', 0.92], ['brows', 'Bushy', '#cfcac2'], ['ears', 'Natural', '', 1.15], ['hair', 'Balding', '#d8d4cc'], ['glasses', 'Round']] },
    Heavy: { look: { teeth: 'Gold tooth', seed: 21, toothSize: 0.3, crooked: 0.4, toothShade: 0.5, width: 0.7, jaw: 0.75, cheeks: 0.95, chin: -0.1, neck: 1, lips: 0.3, skin: '#b87a58', lip: '#8f4c48' }, parts: [['eyes', 'Natural', '#4b2f1c'], ['brows', 'Bushy', '#1c1310'], ['ears', 'Natural'], ['hair', 'Curly', '#1c1310'], ['beard', 'Full', '#1c1310']] },
    Hero: { look: { teeth: 'Natural', seed: 1, toothSize: 0.7, toothShade: 0, width: -0.05, jaw: 1, chin: 1.2, brow: 0.8, neck: 1.2, noseLong: 0.1, skull: -0.2, skin: '#7d4f36', lip: '#6d3c36' }, parts: [['eyes', 'Natural', '#3a2415', 0.95], ['brows', 'Natural', '#120c0a'], ['ears', 'Natural', '', 0.9], ['hair', 'Buzz', '#120c0a']] },
    Alien: { look: { teeth: 'Pointed', seed: 30, toothSize: -0.6, toothShade: 0.2, width: 0.35, skull: 1.6, jaw: -1.2, chin: -0.7, cheeks: -0.5, brow: -1, noseLong: -1, noseWide: -0.8, lips: -0.8, mouthWide: -0.6, neck: -1.2, skin: '#8fb58a', lip: '#5f8a66' }, parts: [['eyes', 'Dot', '#07090c', 2.4]] },
    Goofy: { look: { teeth: 'Big front', seed: 17, toothSize: 0.8, toothGap: 0.4, crooked: 0.5, toothShade: 0.4, width: -0.2, jaw: -0.3, chin: 1.5, cheeks: 0.4, noseLong: 1.7, noseWide: 1.2, noseUp: 0.4, mouthWide: 0.9, lips: 0.6, skull: 0.2, skin: '#e8a78a' }, parts: [['eyes', 'Big', '#3f7fd0', 1.05], ['brows', 'Bushy', '#c8602a'], ['ears', 'Natural', '', 1.6], ['hair', 'Mohawk', '#c8602a']] }
  };
  const GROUPS = { Head: ['width', 'skull', 'long', 'foreTall', 'foreOut', 'neck', 'uneven'], Eyes: ['eyeSize', 'eyeWide', 'eyeHigh', 'eyeTilt', 'eyeDeep', 'brow', 'browHigh', 'bags'], Nose: ['noseLong', 'noseWide', 'noseUp', 'noseBridge', 'noseHump', 'noseBall', 'nostrils'], Mouth: ['mouthWide', 'mouthHigh', 'mouthTilt', 'lips', 'lipTop', 'lipLow'], 'Cheeks, jaw and chin': ['cheeks', 'cheekHigh', 'jaw', 'jawLow', 'chin', 'chinWide', 'chinOut', 'cleft'], Skin: ['age', 'blush', 'freckles', 'moles', 'stubble', 'fuzz'], Teeth: ['toothSize', 'toothGap', 'crooked', 'toothShade', 'overbite'] };
  const SLIDERS = [['width', 'Head width'], ['skull', 'Skull size'], ['cheeks', 'Cheeks'], ['jaw', 'Jaw width'], ['chin', 'Chin length'], ['long', 'Face length'], ['brow', 'Brow bone'], ['noseLong', 'Nose length'], ['noseWide', 'Nose width'], ['noseUp', 'Tip up or down'], ['lips', 'Lip fullness'], ['mouthWide', 'Mouth width'], ['neck', 'Neck'],
    ['foreTall', 'Forehead height'], ['foreOut', 'Forehead slope'], ['eyeSize', 'Eye size'], ['eyeWide', 'Eyes apart'], ['eyeHigh', 'Eyes up or down'], ['eyeTilt', 'Eye slant'], ['eyeDeep', 'Eye depth'], ['browHigh', 'Eyebrow height'], ['bags', 'Bags under the eyes', 0, 1], ['noseBridge', 'Bridge width'], ['noseHump', 'Bump on the nose'], ['noseBall', 'Round tip'], ['nostrils', 'Nostrils'], ['mouthHigh', 'Mouth up or down'], ['mouthTilt', 'Mouth corners'], ['lipTop', 'Upper lip'], ['lipLow', 'Lower lip'], ['cheekHigh', 'Cheekbones'], ['jawLow', 'Jaw corners'], ['chinWide', 'Chin width'], ['chinOut', 'Chin forward'], ['cleft', 'Chin dimple', 0, 1],
    ['uneven', 'Unevenness', 0, 1], ['age', 'Age lines', 0, 1], ['blush', 'Blush', 0, 1], ['freckles', 'Freckles', 0, 1], ['moles', 'Moles', 0, 1], ['stubble', 'Stubble', 0, 1], ['fuzz', 'Fine face hair', 0, 1], ['toothSize', 'Tooth size'], ['toothGap', 'Gaps in the teeth', 0, 1], ['crooked', 'Crooked teeth', 0, 1], ['toothShade', 'Yellow teeth', 0, 1], ['overbite', 'Overbite', -1, 1]];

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
      let d = egg(x, y, z, 0, 0.36 + 0.08 * (sk - 1) + 0.03 * L.foreTall, -0.12, 0.79 * w * sk, 0.86 * sk + 0.05 * L.foreTall, 0.97 * sk);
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

  /* ---------------------------------------------------------------- SKULL
     The bones under the face. Their shape pushes the skin, places the jaw joint and sets how the jaw swings.
     A head that was not given a skull gets a slightly different one from its own seed. */
  const BONES = [['bZyg', 'Cheekbone flare'], ['bGon', 'Jaw corner, soft to square'], ['bRamus', 'Jaw joint height'], ['bPro', 'Jaw set back or forward'], ['bOrbit', 'Eye socket size'], ['bMax', 'Middle face depth'], ['bTemple', 'Temple hollow']];
  const SKULLS = {
    'Its own': {}, 'Balanced': { bZyg: 0, bGon: 0, bRamus: 0, bPro: 0, bOrbit: 0, bMax: 0, bTemple: 0 },
    'Long and narrow': { bZyg: -0.6, bGon: -0.4, bRamus: 0.9, bPro: 0, bOrbit: -0.2, bMax: 0.2, bTemple: 0.4 },
    'Broad and square': { bZyg: 0.6, bGon: 1, bRamus: 0.2, bPro: 0.15, bOrbit: -0.2, bMax: 0, bTemple: -0.3 },
    'Heart shaped': { bZyg: 0.7, bGon: -0.9, bRamus: -0.2, bPro: -0.1, bOrbit: 0.3, bMax: 0, bTemple: -0.2 },
    'Round': { bZyg: 0.2, bGon: -0.6, bRamus: -0.8, bPro: -0.1, bOrbit: 0.2, bMax: -0.4, bTemple: -0.8 },
    'High cheekbones': { bZyg: 1.2, bGon: 0.1, bRamus: 0.2, bPro: 0, bOrbit: 0.2, bMax: 0.1, bTemple: 0.7 },
    'Forward jaw': { bZyg: 0, bGon: 0.3, bRamus: 0.3, bPro: 1.1, bOrbit: 0, bMax: -0.5, bTemple: 0 },
    'Set-back jaw': { bZyg: -0.1, bGon: -0.3, bRamus: -0.4, bPro: -1.1, bOrbit: 0, bMax: 0.4, bTemple: 0 },
    'Deep eyes, thin temples': { bZyg: 0.4, bGon: 0.2, bRamus: 0.1, bPro: 0, bOrbit: 1.1, bMax: -0.2, bTemple: 1.1 },
    'Full middle face': { bZyg: -0.2, bGon: 0, bRamus: -0.2, bPro: -0.3, bOrbit: -0.4, bMax: 1.1, bTemple: -0.2 }
  };
  const skullOf = (L) => { const o = {}; BONES.forEach(([k], i) => { o[k] = L[k] === undefined ? (rnd((L.seed || 0) * 3.1 + i * 17 + 9) - 0.5) * 1.1 : L[k]; }); return o; };
  const joint = (B) => ({ y: HINGE[1] + 0.08 * B.bRamus, z: HINGE[2] - 0.04 * B.bGon, turn: 0.36 * (1 - 0.14 * B.bRamus), glide: 1 + 0.3 * B.bRamus, side: 0.012 * B.bPro });
  function onBone(pos, n, B) {
    for (let i = 0; i < n; i++) {
      const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2], X = Math.abs(x), s = Math.sign(x), front = sm(0.1, 0.5, z);
      let dx = 0, dy = 0, dz = 0, g;
      g = gs(X - 0.56, 0.18) * gs(y + 0.15, 0.17) * sm(-0.1, 0.3, z); dx += s * 0.07 * B.bZyg * g; dz += 0.04 * B.bZyg * g;
      // Under a flared cheekbone the cheek falls away
      dx -= s * 0.025 * Math.max(0, B.bZyg) * gs(X - 0.5, 0.14) * gs(y + 0.5, 0.14) * front;
      g = gs(X - 0.56, 0.2) * gs(y + 0.8, 0.2) * gs(z - 0.1, 0.45); dx += s * 0.075 * B.bGon * g; dy -= 0.05 * B.bGon * g; dy += 0.05 * B.bRamus * g;
      dz += 0.085 * B.bPro * gs(y + 1.02, 0.3) * sm(0, 0.5, z) + 0.02 * B.bPro * gs(y + 0.78, 0.09) * gs(X, 0.3) * front;
      dz -= 0.05 * B.bOrbit * gs(X - 0.31, 0.15) * gs(y - 0.05, 0.13) * front; dz += 0.025 * B.bOrbit * gs(X - 0.33, 0.2) * gs(y - 0.29, 0.07) * front;
      dz += 0.06 * B.bMax * gs(X, 0.36) * gs(y + 0.42, 0.24) * front;
      dx -= s * 0.06 * B.bTemple * gs(y - 0.33, 0.2) * gs(z - 0.3, 0.3) * sm(0.45, 0.7, X);
      pos[o] = x + dx; pos[o + 1] = y + dy; pos[o + 2] = z + dz;
    }
  }
  // The bones themselves, for looking through the skin
  function bones(L, B) {
    const T = three(), J = joint(B), w = 1 + L.width * 0.14, sk = 1 + L.skull * 0.13, jw = 1 + L.jaw * 0.2 + 0.11 * B.bGon, ch = L.chin * 0.09, g = new T.Group(), top = new T.Group(), jawG = new T.Group();
    const mat = new T.MeshStandardMaterial({ color: '#e9e0c9', roughness: 0.65, emissive: '#4a4434' }), hole = new T.MeshStandardMaterial({ color: '#2a2018', roughness: 1 });
    const drop = (y) => y - L.long * 0.09 * sm(0.05, -0.75, y), V = (p) => new T.Vector3(p[0], drop(p[1]), p[2]);
    const add = (to, geo, m, p) => { const q = new T.Mesh(geo, m || mat); if (p) q.position.copy(V(p)); to.add(q); return q; };
    const tube = (to, pts, r) => add(to, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)), 48, r, 10));
    const dome = add(top, new T.SphereGeometry(1, 40, 28), mat, [0, 0.42, -0.16]); dome.scale.set(0.68 * w * sk, 0.72 * sk, 0.84 * sk);
    [-1, 1].forEach(s => {
      const r = 0.15 + 0.02 * B.bOrbit;
      add(top, new T.CircleGeometry(r, 28), hole, [s * EYE.x * w, EYE.y, 0.7 - 0.03 * B.bOrbit]);
      add(top, new T.TorusGeometry(r, 0.022, 10, 32), mat, [s * EYE.x * w, EYE.y, 0.71 - 0.03 * B.bOrbit]);
      tube(top, [[s * 0.44 * w, -0.1, 0.66], [s * (0.62 + 0.06 * B.bZyg) * w, -0.18, 0.42 + 0.03 * B.bZyg], [s * (0.72 + 0.03 * B.bZyg) * w, J.y + 0.07, J.z + 0.1], [s * 0.66 * w, J.y + 0.08, J.z - 0.04]], 0.022);
      add(jawG, new T.SphereGeometry(0.062, 16, 12), mat, [s * 0.62 * w, J.y, J.z]);
    });
    add(top, new T.CircleGeometry(0.075, 3), hole, [0, -0.27, 0.86]).rotation.z = Math.PI / 2;
    const mz = 0.7 + 0.04 * B.bMax;
    tube(top, [[-0.36 * w, -0.25, 0.55], [-0.24, -0.52, mz - 0.04], [0, -0.55, mz + 0.03], [0.24, -0.52, mz - 0.04], [0.36 * w, -0.25, 0.55]], 0.032);
    const gx = 0.5 * w * jw, cz = 0.66 + ch * 0.8 + 0.07 * B.bPro, cy = -1.1 - ch * 0.8, gy = -0.82 - 0.04 * B.bGon + 0.04 * B.bRamus;
    tube(jawG, [[-0.62 * w, J.y, J.z], [-gx, gy, 0.08], [-0.3 * w, cy + 0.08, 0.5 + 0.05 * B.bPro], [0, cy, cz], [0.3 * w, cy + 0.08, 0.5 + 0.05 * B.bPro], [gx, gy, 0.08], [0.62 * w, J.y, J.z]], 0.038);
    tube(jawG, [[-0.26, -0.8, 0.55], [0, -0.83, mz - 0.03 + 0.05 * B.bPro], [0.26, -0.8, 0.55]], 0.026);
    g.add(top, jawG);
    g.traverse(o => { if (o.isMesh) o.userData = { decal: true, part: 'headInside' }; });
    return { g, jaw: jawG };
  }

  /* ---------------------------------------------------------------- SURFACE */
  // How finely a face is made. A fine one has about three times the points
  let N = 144, RINGS = 104; const BAG = 5;
  const use = (fine) => { N = fine ? 256 : 144; RINGS = fine ? 186 : 104; };
  function sculpt(L) {
    use(L.fine);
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
      for (let j = Math.round(6 * RINGS / 104); j < RINGS - 1; j++) for (let i = 0; i < N; i++) {
        const o = (j * N + i) * 3, y = from[o + 1], z = from[o + 2], k = 0.55 * gs(from[o], 0.3) * sm(-0.62, -0.5, y) * sm(0.02, -0.15, y) * sm(0.7, 0.8, z);
        if (k < 0.01) continue;
        const a = ((j - 1) * N + i) * 3, b = ((j + 1) * N + i) * 3, c = (j * N + (i + 1) % N) * 3, d = (j * N + (i + N - 1) % N) * 3;
        for (let q = 0; q < 3; q++) pos[o + q] = mix(from[o + q], (from[a + q] + from[b + q] + from[c + q] + from[d + q]) / 4, k);
      }
    }
    return { pos, info, W, rings: RINGS };
  }

  // Colour and lip relief, then everything the moving parts need per point
  // Pulls the skin so that chosen points land where they are wanted, and everything near them comes along softly
  function bend(pos, n, B) {
    const { at, w, r } = B, m = at.length / 3;
    for (let i = 0; i < n; i++) {
      const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2]; let a = 0, b = 0, c = 0;
      for (let j = 0; j < m; j++) { const q = j * 3, X = x - at[q], Y = y - at[q + 1], Z = z - at[q + 2], d = Math.sqrt(X * X + Y * Y + Z * Z) / r; if (d >= 1) continue; const e = 1 - d, f = e * e * e * e * (4 * d + 1); a += w[q] * f; b += w[q + 1] * f; c += w[q + 2] * f; }
      pos[o] += a; pos[o + 1] += b; pos[o + 2] += c;
    }
  }
  function dress(S, L) {
    use(L.fine);
    const { pos, info, W } = S, T = three(), n = info.length, col = new Float32Array((n + N * BAG) * 3), skin = new T.Color(L.skin), lip = new T.Color(L.lip), red = new T.Color('#c0392f'), dark = new T.Color('#3a120f'), fr = new T.Color(L.skin).multiplyScalar(0.55), beard = new T.Color('#3a322c'), c = new T.Color();
    const pale = Math.max(skin.r, skin.g, skin.b); red.multiplyScalar(0.35 + 0.65 * Math.min(1, pale * 1.3)); lip.lerp(skin, 0.18);
    const full = 1 + L.lips * 0.38, w = new Float32Array(n * 5);
    const y0 = pos[1 + 3 * Math.floor(N / 4)];
    for (let i = 0; i < n; i++) {
      const q = info[i], x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], up = q.v >= 0, ax = Math.abs(q.u) / W;
      // Height of each lip over the mouth line, with the dip in the middle of the top one
      const top = 0.07 * full * (1 + 0.38 * L.lipTop) * (1 - 0.2 * gs(ax, 0.16) + 0.1 * gs(ax - 0.33, 0.2)) * Math.pow(Math.max(0, 1 - Math.pow(ax / 1.03, 2.3)), 0.75), low = 0.09 * full * (1 + 0.38 * L.lipLow) * Math.pow(Math.max(0, 1 - Math.pow(ax / 1.0, 2.6)), 0.85), h = Math.max(1e-4, up ? top : low), d = Math.abs(q.v) / h;
      const on = (1 - sm(0.72, 1.16, d)) * sm(1.0, 0.93, ax), puff = ax < 1.03 ? Math.sqrt(Math.max(0, 1 - Math.pow(clamp(d, 0, 1.25) / 1.25 * 1.35 - 0.35, 2))) : 0;
      const edge = up ? 0.0035 * gs(d - 1.08, 0.3) * (ax < 1 ? 1 : 0) : 0, amount = (up ? 0.029 * (1 + 0.3 * L.lipTop) : 0.041 * (1 + 0.3 * L.lipLow)) * full * puff * Math.sqrt(Math.max(0, 1 - ax * ax * 0.9)) + edge - (q.v < 0 ? 0.03 * gs(d - 1.9, 0.6) * gs(ax, 0.8) : 0);
      pos[i * 3 + 2] += amount; if (d < 1.2) pos[i * 3 + 1] += (up ? -1 : 1) * 0.012 * full * puff * (ax < 1 ? 1 : 0);
      // Lines of age
      if (L.age && z > 0.1) {
        const X = Math.abs(x), fold = gs(X - (0.2 + (-0.36 - y) * 0.42), 0.028) * sm(-0.92, -0.75, y) * sm(-0.32, -0.42, y), fore = Math.max(0, Math.sin(y * 52 + Math.cos(x * 5) * 0.8)) * sm(0.38, 0.5, y) * sm(0.86, 0.72, y) * sm(0.6, 0.35, X), bag = gs(y + 0.12 + (X - 0.31) * (X - 0.31) * -1.2, 0.02) * gs(X - 0.31, 0.16);
        pos[i * 3 + 2] -= L.age * (0.05 * fold + 0.011 * fore + 0.02 * bag);
      }
      // Skin is never one flat colour
      c.copy(skin);
      const X = Math.abs(x), blush = 0.3 * gs(X - 0.42, 0.2) * gs(y + 0.28, 0.2) * sm(0.2, 0.5, z) + 0.3 * gs(X, 0.13) * gs(y + 0.32, 0.13) * sm(0.85, 1.02, z) + 0.12 * gs(X, 0.2) * gs(y + 1.05, 0.15) * sm(0.3, 0.6, z);
      c.lerp(red, blush * (0.18 + 0.55 * L.blush));
      c.multiplyScalar(1 - 0.16 * gs(X - 0.31, 0.17) * gs(y - 0.03, 0.12) * sm(0.4, 0.6, z) - 0.25 * L.age * gs(X - 0.31, 0.13) * gs(y + 0.1, 0.05));
      if (L.freckles) { const a = Math.sin(x * 61 + Math.sin(y * 47) * 2) * Math.sin(y * 67 + Math.sin(x * 53) * 2); c.lerp(fr, L.freckles * 0.55 * sm(0.62, 0.9, a) * gs(X - 0.22, 0.32) * gs(y + 0.2, 0.2) * sm(0.4, 0.6, z)); }
      if (L.moles && z > 0) for (let m = 0; m < 9; m++) { if (m / 9 >= L.moles) break; const mx = (rnd(m + 31) - 0.5) * 1.1, my = -0.9 + rnd(m + 57) * 1.6, r = 0.014 + 0.012 * rnd(m + 83), q2 = gs(Math.hypot(x - mx, y - my), r); if (q2 > 0.05 && Math.hypot(Math.abs(mx) - 0.31, my - 0.05) > 0.24) { c.lerp(fr, 0.8 * q2); pos[i * 3 + 2] += 0.006 * q2; } }
      const chinArea = sm(-0.42, -0.62, y + X * 0.25) * sm(-1.45, -1.2, y) * sm(-0.1, 0.25, z);
      if (L.stubble) c.lerp(beard, L.stubble * 0.42 * chinArea * (1 - on));
      c.lerp(lip, on * 0.8);
      if (d < 0.14 && ax < 0.93) c.lerp(dark, 0.55 * (1 - d / 0.14));
      // Blood under the skin is never even
      const patch = Math.sin(x * 9 + Math.sin(y * 7) * 1.6) * Math.sin(y * 11 + z * 6 + Math.sin(x * 5)); if (patch > 0) c.lerp(red, 0.05 * patch * (1 - on)); else c.multiplyScalar(1 + 0.05 * patch);
      const nz = 0.985 + 0.03 * rnd(i * 1.7);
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
    onBone(pos, n, skullOf(L));
    // Real faces are a little longer or shorter below the eyes, and never the same on both sides
    S.raw = pos.slice();
    const drop = (y) => -L.long * 0.09 * sm(0.05, -0.75, y);
    // Finer shaping of single features. Each one is a soft push on the skin around its place
    const ty = -0.31 - 0.028 * L.noseLong + L.noseUp * 0.07, any = FORM.slice(3).some(k => L[k]);
    if (any || L.bags) for (let i = 0; i < n; i++) {
      const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2], X = Math.abs(x), s = Math.sign(x), fr2 = sm(0.2, 0.55, z); let dx = 0, dy = 0, dz = 0, g;
      dz += 0.09 * L.foreOut * gs(y - 0.55, 0.32) * sm(0.05, 0.6, z);
      g = gs(y - 0.05, 0.15) * fr2; dx += s * 0.045 * L.eyeWide * gs(X - 0.32, 0.2) * g; dz -= 0.045 * L.eyeDeep * gs(X - 0.31, 0.17) * g; dy += 0.05 * L.eyeHigh * gs(X - 0.33, 0.28) * gs(y - 0.1, 0.2) * fr2;
      dz += 0.02 * L.browHigh * gs(X - 0.33, 0.2) * gs(y - 0.36, 0.09) * fr2; dz += 0.02 * L.bags * gs(X - 0.31, 0.13) * gs(y + 0.115, 0.032) * fr2;
      g = gs(y + 0.04, 0.17) * fr2; dx += x * 0.4 * L.noseBridge * gs(X, 0.17) * g; dz += 0.06 * L.noseHump * gs(X, 0.1) * gs(y + 0.07, 0.11) * fr2;
      g = gs(y - ty, 0.11) * gs(X, 0.16) * sm(0.86, 1, z); dx += x * 0.42 * L.noseBall * g; dy += (y - ty) * 0.35 * L.noseBall * g; dz += 0.03 * L.noseBall * g;
      g = gs(X - 0.14, 0.07) * gs(y - ty + 0.03, 0.08) * sm(0.7, 0.86, z); dx += s * 0.03 * L.nostrils * g; dy += 0.02 * L.nostrils * g; dz += 0.012 * L.nostrils * g;
      g = gs(X - 0.52, 0.18) * gs(y + 0.14, 0.15) * sm(-0.1, 0.4, z); dx += s * 0.05 * L.cheekHigh * g; dz += 0.045 * L.cheekHigh * g;
      dy -= 0.1 * L.jawLow * gs(X - 0.55, 0.24) * gs(y + 0.76, 0.24) * gs(z - 0.1, 0.45);
      g = gs(y + 1.1, 0.2) * sm(0.1, 0.5, z); dx += x * 0.42 * L.chinWide * g * gs(X, 0.4); dz += 0.11 * L.chinOut * gs(X, 0.32) * g; dz -= 0.035 * L.cleft * gs(x, 0.035) * gs(y + 1.07, 0.1) * fr2;
      dy += 0.06 * L.mouthHigh * gs(X, 0.45) * gs(y + 0.7, 0.2) * fr2; dy += 0.045 * L.mouthTilt * gs(X - W, 0.12) * gs(y + 0.7, 0.1) * fr2;
      pos[o] = x + dx; pos[o + 1] = y + dy; pos[o + 2] = z + dz;
    }
    for (let i = 0; i < n; i++) { const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2]; pos[o + 1] += drop(y) + L.uneven * (0.03 * x * gs(y + 0.1, 0.9) + 0.012 * Math.sin(x * 5 + 1) * sm(0, 0.5, z) * sm(-1.3, -0.9, y)); pos[o] += L.uneven * 0.035 * gs(y + 0.45, 0.5) * sm(0.2, 0.9, z); }
    if (L.bend) bend(pos, n, L.bend);
    S.col = col; S.w = w; S.lineY = pos[1 + 3 * Math.floor(N / 4)];
    return S;
  }

  /* Movement. The shared face tracks set the muscles to work (muscles.js); the jaw, the ring of the lips,
     air in the cheeks and contact between lips and teeth are worked out here. */
  function shape(h, v) {
    use(h.look.fine);
    const { S, geo, M } = h, { pos, info, w, W } = S, P = geo.attributes.position, A = P.array, n = info.length, pc = (k) => clamp(v[k] || 0, 0, 100) / 100;
    const jaw = clamp(v.mouth || 0, 0, 120) / 100, bite = pc('bite'), pr = pc('press') * (1 - bite), pf = pc('puff'), act = MU.drive({ ...v, press: pr * 100, bare: Math.max(pc('bare'), 0.3 * pc('wide') * (1 - pr)) * 100 }), round = Math.min(1, act.oris[0]), str = pc('wide');
    if (h.tune) MU.tune(act, h.tune, h.time || 0);
    const J = h.joint, glide = sm(0.2, 1, jaw), ang = jaw * J.turn, slideZ = (0.012 * jaw + 0.06 * glide) * J.glide, slideY = -(0.006 * jaw + 0.03 * glide) * J.glide, aside = J.side * jaw, cy = S.lineY, zU = h.lipZ - 0.04, zL = h.lipZ - 0.125, qr = Math.floor(N / 4), lo = Math.floor(N * 3 / 4);
    // No face is stronger on neither side: one corner always leads a little
    const lead = h.lead === undefined ? h.lead = 0.09 * (rnd(h.look.seed + 71) < 0.5 ? -1 : 1) * (0.5 + rnd(h.look.seed + 5)) : h.lead;
    Object.keys(act).forEach(k => { if (k !== 'oris' && act[k].length === 2) act[k] = [act[k][0] * (1 + lead), act[k][1] * (1 - lead)]; });
    A.set(pos);
    MU.pull(M, act, A, h.power === undefined ? 1 : h.power);
    for (let i = 0; i < n; i++) {
      const k = i * 5, wj = w[k], wm = w[k + 1], wl = w[k + 2], wc = w[k + 3], wp = w[k + 4];
      // In front of each ear the skin sinks as the joint moves out from under it
      if (jaw) { const o2 = i * 3, ex = Math.abs(pos[o2]), dip = gs(ex - 0.74, 0.12) * gs(pos[o2 + 1] - J.y, 0.1) * gs(pos[o2 + 2] - J.z - 0.1, 0.13); if (dip > 0.02) A[o2] -= Math.sign(pos[o2]) * 0.03 * glide * dip; }
      if (!wj && wm < 0.001 && wp < 0.001) continue;
      const o = i * 3, q = info[i], low = q.v < 0;
      let x = A[o], y = A[o + 1], z = A[o + 2];
      const sx = Math.sign(x);
      // Air in the cheeks
      if (pf) { z += wp * 0.13 * pf; x += sx * wp * 0.11 * pf; }
      // The ring muscle draws the lips in and pushes them forward; both lips flare
      x *= 1 + wm * (0.06 * str - 0.47 * round);
      z += wm * 0.13 * round + wl * 0.04 * round;
      if (wl && round) y += (low ? -1 : 1) * wl * 0.012 * round;
      // Pressed lips roll inward and get thin. For f and v the lower lip tucks under the upper teeth
      if (wl) { z -= wl * 0.042 * pr; y += (cy - y) * wl * 0.35 * pr; if (low && bite) { z -= wl * 0.05 * bite; y += wl * 0.045 * bite; } }
      // Lips lie on the teeth, never in them
      if (wm > 0.3) { const lim = (low ? zL + 0.035 : zU) - 1.75 * x * x; if (z < lim) z += (lim - z) * sm(0.3, 0.75, wm) * sm(0.36, 0.26, Math.abs(x)); }
      // The jaw turns around the joints by the ears, and past a small opening those slide forward and down
      if (wj && ang) { const a = ang * wj * (1 - 0.2 * round), c = Math.cos(a), s = Math.sin(a), dy = y - J.y, dz = z - J.z; y = J.y + dy * c - dz * s + slideY * wj; z = J.z + dz * c + dy * s + slideZ * wj; x += aside * wj; }
      // Open mouths pull the corners in
      if (jaw) { x -= sx * wc * 0.05 * jaw; y -= wc * 0.05 * jaw; }
      A[o] = x; A[o + 1] = y; A[o + 2] = z;
    }
    // Lips that should touch do touch, point against point, along the whole line
    const shut = Math.max(pr, 1 - sm(0, 0.05, jaw + pc('bare') + bite + 0.3 * str + act.llsan[0] + act.llsan[1] + act.dli[0]));
    if (shut > 0.01) for (let i = 1; i < N / 2; i++) {
      for (let c = 0; c < 3; c++) {
        const u = i * 3 + c, d = (N - i) * 3 + c; if (Math.abs(A[u] - A[d]) < 1e-5) continue;
        const mid = A[u] * 0.45 + A[d] * 0.55, gu = (mid - A[u]) * shut, gd = (mid - A[d]) * shut;
        const reach = Math.round(30 * RINGS / 104); for (let j = 0; j < reach; j++) { const f = 1 - sm(0, reach, j); A[(j * N + i) * 3 + c] += gu * f; A[(j * N + N - i) * 3 + c] += gd * f; }
      }
    }
    // Where the soft points would be if they had no weight
    M.nodes.forEach((q, j) => { for (let k = 0; k < 3; k++) M.at[j * 3 + k] = A[q.i * 3 + k]; });
    if (h.soft) h.soft(A);
    if (h.neck) h.neck(A, S);
    // Inside of the mouth hangs from the lip line
    const my = (A[qr * 3 + 1] + A[lo * 3 + 1]) / 2;
    for (let r = 0; r < BAG; r++) for (let i = 0; i < N; i++) {
      const o = (n + r * N + i) * 3, t = (r + 1) / BAG, e = i * 3, side = Math.sin(info[i].th), g = r === BAG - 1 ? 0 : 1 + 0.1 * Math.sin(t * Math.PI);
      A[o] = A[e] * g; A[o + 1] = mix(my, A[e + 1], g) + side * 0.02 * Math.sin(t * Math.PI) * (1 + jaw); A[o + 2] = A[e + 2] - 0.15 * Math.min(1, t * 5) - 0.42 * t * t;
    }
    P.needsUpdate = true;
    if (geo.attributes.tangent) geo.deleteAttribute('tangent'); // ray tracing makes fresh ones
    geo.computeVertexNormals();
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    h.upper.position.set(0, 0.02 + 0.02 * round, -0.02 - 0.05 * round); h.upper.scale.x = 1 - 0.12 * round; h.lower.scale.x = 1 - 0.12 * round;
    h.lower.rotation.x = ang;
    // Everything carried by the jawbone swings about the same joint
    const ca = Math.cos(ang), sa = Math.sin(ang), oy = HINGE[1] - J.y, oz = HINGE[2] - J.z;
    h.lower.position.set(aside, J.y + oy * ca - oz * sa + slideY, J.z + oz * ca + oy * sa + slideZ);
    if (h.bone) { const m = h.bone.jaw, y0 = J.y - 0, z0 = J.z; m.rotation.x = ang; m.position.set(aside, y0 - (y0 * ca - z0 * sa) + slideY, z0 - (z0 * ca + y0 * sa) + slideZ); }
    h.jawNow = { angle: ang * 180 / Math.PI, slide: Math.hypot(slideY, slideZ) };
    const gap = A[qr * 3 + 1] - A[lo * 3 + 1], open = gap > 0.006;
    h.gap = gap; h.upper.visible = h.lower.visible = h.tongue.visible = open;
    // The tongue rests on the floor of the mouth; its tip rises to the teeth for l, t, d, n and comes between them for th
    const side = clamp(v.tongueSide || 0, -100, 100) / 100, curl = clamp(v.tongueUp || 0, -100, 100) / 100, broad = clamp(v.tongueWide || 0, -100, 100) / 100;
    const tg = pc('tongue'), out = Math.max(0, tg - 0.82) / 0.18, tip = Math.sin(Math.min(1, tg / 0.82) * Math.PI / 2) * (1 - 0.6 * out), T0 = h.tongueRest, tp = h.tongue.geometry.attributes.position;
    if (open) { for (let i = 0; i < tp.count; i++) { const z = T0[i * 3 + 2], t = clamp((z + 0.05) / 0.32, 0, 1); tp.setXYZ(i, T0[i * 3] * (1 + 0.12 * str - 0.2 * round) * (1 + 0.35 * broad) + side * 0.15 * t * t, T0[i * 3 + 1] + t * t * 0.14 * curl + t * t * 0.13 * tip + 0.03 * str * (1 - t), z); } tp.needsUpdate = true; h.tongue.geometry.computeVertexNormals(); }
    h.tongue.position.set(side * 0.06 * (0.4 + out), S.lineY - 0.14 + tg * 0.03 - HINGE[1], h.lipZ - 0.42 + 0.1 * tip + 0.27 * out - HINGE[2]);
    if (h.view) h.view.userData.sync();
    geo.userData.moved = (geo.userData.moved || 0) + 1;
  }

  /* Skin up close: a net of fine lines with a pore where they meet, as a map of slopes, so light really bends
     over it in the preview and in ray tracing. The second map says where skin is oily: brow, nose and chin. */
  let skinMaps = null;
  function pores() {
    if (skinMaps) return skinMaps;
    const T = three(), S = 768, C = 84, H = new Float32Array(S * S), px = [], py = [], tex = (data, repeat) => { const c = document.createElement('canvas'); c.width = c.height = Math.sqrt(data.length / 4); c.getContext('2d').putImageData(new ImageData(data, c.width, c.height), 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (repeat) t.repeat.set(...repeat); t.anisotropy = 8; return t; };
    for (let i = 0; i < C * C; i++) { px.push(i % C + 0.15 + 0.7 * rnd(i)); py.push(Math.floor(i / C) + 0.15 + 0.7 * rnd(i + 7777)); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S * C, v = y / S * C, a = Math.floor(u), b = Math.floor(v); let f1 = 9, f2 = 9, id = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = ((b + j + C) % C) * C + (a + i + C) % C, dx = px[q] - q % C + a + i - u, dy = (py[q] - Math.floor(q / C) + b + j - v) * 1.25, d = Math.sqrt(dx * dx + dy * dy); if (d < f1) { f2 = f1; f1 = d; id = q; } else if (d < f2) f2 = d; }
      const pore = rnd(id + 0.5) > 0.62 ? 0.9 * gs(f1, 0.17) : 0;
      H[y * S + x] = 0.13 * Math.min(1, (f2 - f1) * 2.2) + 0.1 * rnd(id) + 0.09 * rnd(x * 7 + y * 1013) - pore * 0.55;
    }
    const N = new Uint8ClampedArray(S * S * 4), O = new Uint8ClampedArray(128 * 128 * 4);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S], dy = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x], l = Math.hypot(dx, dy, 1.1), o = (y * S + x) * 4; N[o] = 127.5 - dx / l * 127; N[o + 1] = 127.5 + dy / l * 127; N[o + 2] = 127.5 + 1.1 / l * 127; N[o + 3] = 255; }
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const az = Math.abs(0.5 - x / 127) * 2 * Math.PI, h = (0.5 - y / 127) * 2.6, oil = Math.max(gs(az, 0.3) * gs(h + 0.1, 0.5), gs(az, 0.75) * gs(h - 0.6, 0.22), 0.8 * gs(az, 0.4) * gs(h + 1.02, 0.14)), g = 255 * (1 - 0.3 * oil - 0.05 * rnd(x * 3 + y * 131)), o = (y * 128 + x) * 4; O[o] = O[o + 1] = O[o + 2] = g; O[o + 3] = 255; }
    return skinMaps = { slopes: tex(N, [7.3, 5.3]), oil: tex(O), body: null, tex: () => { if (!skinMaps.body) skinMaps.body = tex(N, [5.1, 5.1]); return skinMaps.body; } };
  }
  /* Light sinks into skin and comes out redder, so shadows on it have a soft warm edge. The preview works this out
     from the angle of the light. The ray tracer has no true version of this; there a warm sheen stands in for it. */
  function scatter(m) {
    m.onBeforeCompile = (sh) => {
      const T = three(), src = T.ShaderChunk.lights_physical_pars_fragment, was = 'vec3 irradiance = dotNL * directLight.color;';
      if (!src.includes(was)) return;
      sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', src.replace(was, 'float skinNL = dot( geometryNormal, directLight.direction ); vec3 irradiance = mix( vec3( dotNL ), max( vec3( 0.0 ), ( vec3( skinNL ) + vec3( 0.42, 0.16, 0.09 ) ) / vec3( 1.42, 1.16, 1.09 ) ), 0.8 ) * directLight.color;'));
    };
    m.customProgramCacheKey = () => 'skin';
    return m;
  }

  /* Teeth of one person: size, gaps, how crooked, how yellow, and what makes them theirs. No two sets are alike */
  const TEETH = ['Natural', 'Gap', 'Big front', 'Pointed', 'Fangs', 'Worn', 'One missing', 'Gold tooth', 'Braces'];
  function teethRow(lower, white, gum, z0, y0, L) {
    const T = three(), g = new T.Group(), arch = (x) => -1.75 * x * x, R = (i) => rnd(i * 3.7 + L.seed * 11.3 + (lower ? 50 : 0)) - 0.5, kind = L.teeth, size = 1 + 0.13 * L.toothSize, crook = L.crooked, metal = kind === 'Braces' ? new T.MeshPhysicalMaterial({ color: '#c9ced6', metalness: 1, roughness: 0.2 }) : null, gold = kind === 'Gold tooth' ? new T.MeshPhysicalMaterial({ color: '#f0b93a', metalness: 1, roughness: 0.16 }) : null, wire = [];
    const wide = (lower ? [0.05, 0.053, 0.06, 0.066, 0.08] : [0.078, 0.062, 0.066, 0.068, 0.085]).map((w, k) => w * size * (1 + 0.1 * R(k)) * (kind === 'Big front' && !lower ? (k ? 0.95 : 1.3) : 1));
    const square = 4.6 + 2.4 * R(40), lateral = 1 + 0.12 * R(41), canine = 1 + 0.16 * (R(42) + 0.2);
    [-1, 1].forEach(s => {
      let x = 0.002 + (kind === 'Gap' && !lower ? 0.02 : 0);
      wide.forEach((w, k) => {
        const j = k * 2 + (s > 0 ? 1 : 0) + 7, gap = 0.012 * L.toothGap * (0.6 + R(j)), front = !lower && k === 0;
        let h = (lower ? 0.095 : [0.125, 0.108 * lateral, 0.122 * canine, 0.1, 0.09][k]) * (0.55 + 0.45 * size) * (1 + 0.1 * R(j + 20) * (0.3 + crook));
        if (kind === 'Big front' && front) h *= 1.22;
        if (kind === 'Worn') h *= 0.72 + 0.16 * R(j + 60);
        if (kind === 'Fangs' && !lower && k === 2) h *= 1.75;
        const sharp = kind === 'Pointed' ? 1 : kind === 'Fangs' && k === 2 ? 1 : k === 2 ? 0.22 : 0, cx = x + w / 2 + gap;
        x += w + gap * 2;
        if (kind === 'One missing' && ((!lower && s > 0 && k === 1) || (lower && s < 0 && k === 0 && L.seed % 1 > 0.5))) return;
        const geo = new T.SphereGeometry(0.5, 20, 16), p = geo.attributes.position;
        // A rounded block, thinner at the biting edge
        for (let i = 0; i < p.count; i++) { let a = p.getX(i) * 2, b = p.getY(i) * 2, c = p.getZ(i) * 2; const m = Math.pow(Math.pow(Math.abs(a), square) + Math.pow(Math.abs(b), 4.2) + Math.pow(Math.abs(c), 2.4), 1 / 3.2) || 1; a /= m; b /= m; c /= m; const bite = lower ? (b + 1) / 2 : (1 - b) / 2; p.setXYZ(i, a * w * 0.503 * (0.9 + 0.1 * bite) * (1 - sharp * 0.8 * bite * bite), b * h * 0.5, c * (0.045 - 0.022 * bite)); }
        geo.computeVertexNormals();
        const m = new T.Mesh(geo, gold && !lower && k === 2 && s < 0 ? gold : white);
        m.position.set(s * cx, y0 + (lower ? 1 : -1) * h * 0.5 + 0.02 * crook * R(j + 80), z0 + arch(cx) + 0.022 * crook * R(j + 90));
        m.rotation.set(0.12 * crook * R(j + 110), s * Math.atan(3.5 * cx) + 0.75 * crook * R(j + 100), 0.34 * crook * R(j + 120));
        g.add(m);
        if (metal && k < 4) { const b = new T.Mesh(new T.BoxGeometry(0.026, 0.026, 0.014), metal); b.position.copy(m.position); b.position.z += 0.028; b.position.x += s * 0.028 * cx * 3; b.rotation.y = m.rotation.y; g.add(b); wire.push(b.position.clone().add(new T.Vector3(0, 0, 0.006))); }
      });
    });
    if (metal) { wire.sort((a, b) => a.x - b.x); g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(wire), 60, 0.0035, 8), metal)); }
    const pts = Array.from({ length: 13 }, (_, i) => { const x = (i / 6 - 1) * 0.35; return new T.Vector3(x, y0 + (lower ? -0.012 : 0.012), z0 + arch(x) - (lower ? 0.03 : 0.004)); });
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, lower ? 0.03 : 0.042, 12), gum));
    return g;
  }

  // Makes the whole head as one group. `make(look)` is called again whenever a slider changes the form.
  function make(look) {
    const T = three(), L = Object.assign({}, BASE, look), S = dress(sculpt(L), L), n = S.info.length, tot = n + N * BAG, g = new T.Group(), geo = new T.BufferGeometry();
    const A = new Float32Array(tot * 3), uv = new Float32Array(tot * 2), I = [];
    A.set(S.pos);
    for (let i = 0; i < n; i++) { uv[i * 2] = 0.5 - Math.abs(Math.atan2(S.pos[i * 3], S.pos[i * 3 + 2])) / Math.PI / 2; uv[i * 2 + 1] = S.pos[i * 3 + 1] / 2.6 + 0.5; }
    const quad = (a, b, c, d) => I.push(a, b, d, a, d, c);
    for (let j = 0; j < RINGS; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N; quad(j * N + i, (j + 1) * N + i, j * N + k, (j + 1) * N + k); }
    for (let r = 0; r < BAG; r++) for (let i = 0; i < N; i++) { const k = (i + 1) % N, out = r ? n + (r - 1) * N : 0, inn = n + r * N; quad(inn + i, out + i, inn + k, out + k); }
    geo.setAttribute('position', new T.BufferAttribute(A, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setAttribute('color', new T.BufferAttribute(S.col, 3));
    geo.setIndex(I);
    const mat = scatter(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, normalMap: pores().slopes, roughnessMap: pores().oil, sheen: 0.35, sheenRoughness: 0.55, sheenColor: new T.Color(L.skin).lerp(new T.Color('#ff9a80'), 0.5), specularIntensity: 0.55, clearcoat: 0.06, clearcoatRoughness: 0.45 }));
    const face = new T.Mesh(geo, mat);
    face.name = 'headSkin'; face.frustumCulled = false;
    let lipZ = 0;
    for (let i = 0; i < N; i++) lipZ = Math.max(lipZ, S.pos[i * 3 + 2]);
    const white = new T.MeshPhysicalMaterial({ color: new T.Color('#f3eee4').lerp(new T.Color('#c9a964'), 0.62 * L.toothShade), roughness: 0.18, clearcoat: 0.7 }), gum = new T.MeshPhysicalMaterial({ color: '#b3575a', roughness: 0.32, clearcoat: 0.5 }), tongueMat = new T.MeshPhysicalMaterial({ color: '#b9575c', roughness: 0.4, clearcoat: 0.45, normalMap: pores().slopes });
    const upper = teethRow(false, white, gum, lipZ - 0.075, S.lineY + 0.055, L), lower = new T.Group(), low = teethRow(true, white, gum, lipZ - 0.16 - 0.03 * L.overbite, S.lineY - 0.1, L);
    lower.position.set(...HINGE);
    low.position.set(-HINGE[0], -HINGE[1], -HINGE[2]);
    const tg = new T.SphereGeometry(1, 36, 24), tp = tg.attributes.position;
    for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i); tp.setXYZ(i, x * 0.2 * (1 - 0.18 * z), y * 0.055 - (y > 0 ? 0.03 * gs(x, 0.22) : 0) + 0.03 * z * z, z * 0.27); }
    tg.computeVertexNormals();
    const tongue = new T.Mesh(tg, tongueMat);
    lower.add(low, tongue);
    g.add(face, upper, lower);
    [upper, lower].forEach(q => q.traverse(o => { if (o.isMesh) o.userData = { decal: true, part: 'headInside' }; }));
    geo.computeVertexNormals();
    const M = MU.build({ pos: S.raw, info: S.info, W: S.W });
    M.at = new Float32Array(M.nodes.length * 3);
    const h = { S, geo, mat, upper, lower, tongue, tongueRest: tp.array.slice(), lipZ, M, group: g, look: L, joint: joint(skullOf(L)) };
    if (L.xray) { h.bone = bones(L, skullOf(L)); g.add(h.bone.g); Object.assign(mat, { transparent: true, opacity: 0.26, depthWrite: false }); }
    g.userData.head = true;
    shape(h, {});
    return h;
  }
  function dispose(h) { h.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); [].concat(o.material).forEach(m => m.dispose()); } }); }

  /* ---------------------------------------------------------------- HAIR
     Grows on any model: points are spread over the part of the surface that `where` accepts. */
  const HAIR = {
    Short: { n: 5200, len: 0.2, r: 0.016, lie: 0.9, down: 0.35, curl: 0.05 }, Buzz: { n: 9000, len: 0.045, r: 0.005, lie: 0.35, down: 0, curl: 0 }, Messy: { n: 5000, len: 0.3, r: 0.016, lie: 0.66, down: 0.4, curl: 0.35 },
    Long: { n: 5600, len: 1.55, r: 0.02, lie: 0.97, down: 1.5, curl: 0.1, part: true }, Waves: { n: 5400, len: 1.3, r: 0.02, lie: 0.92, down: 1.25, curl: 1.1, part: true }, Bob: { n: 5200, len: 0.95, r: 0.02, lie: 0.97, down: 1.35, curl: 0.05, part: true }, Curly: { n: 4600, len: 0.42, r: 0.015, lie: 0.4, down: 0.15, curl: 1.6 },
    Afro: { n: 7000, len: 0.5, r: 0.0085, lie: 0.05, down: 0, curl: 1.1 }, Mohawk: { n: 3000, len: 0.6, r: 0.0095, lie: 0, down: 0, curl: 0.06, strip: true }, Balding: { n: 2600, len: 0.18, r: 0.007, lie: 0.85, down: 0.5, curl: 0.1, sides: true }, Slick: { n: 5600, len: 0.5, r: 0.015, lie: 1, down: -0.1, curl: 0, back: true },
    Pixie: { n: 5600, len: 0.3, r: 0.015, lie: 0.97, down: 0.7, curl: 0.05, fwd: true }, Bowl: { n: 5600, len: 0.62, r: 0.017, lie: 1, down: 1.1, curl: 0, fwd: true }, Spiky: { n: 3000, len: 0.36, r: 0.02, lie: 0.12, down: -0.1, curl: 0 }, Pompadour: { n: 5600, len: 0.62, r: 0.015, lie: 0.62, down: 0.25, curl: 0, back: true }, Undercut: { n: 4200, len: 0.52, r: 0.015, lie: 0.85, down: 0.1, curl: 0, back: true, crown: true },
    Dreads: { n: 420, len: 1.25, r: 0.042, lie: 0.85, down: 1.3, curl: 0.5, part: true, rope: true }, Ponytail: { n: 5600, len: 0.42, r: 0.014, lie: 1, down: -0.1, curl: 0, back: true, tails: [{ at: [0, 0.42, -0.98], n: 1100, len: 1.7, wide: 0.17 }] }, Bun: { n: 5600, len: 0.42, r: 0.014, lie: 1, down: -0.25, curl: 0, back: true, tails: [{ at: [0, 0.72, -0.72], n: 1300, bun: 0.3 }] }, Pigtails: { n: 5400, len: 0.4, r: 0.014, lie: 1, down: 0, curl: 0, side: true, tails: [1, -1].map(s => ({ at: [s * 1.0, 0.16, -0.2], n: 700, len: 1.25, wide: 0.15, out: s })) },
    Braids: { n: 5400, len: 0.4, r: 0.014, lie: 1, down: 0.2, curl: 0, side: true, tails: [1, -1].map(s => ({ at: [s * 0.94, -0.2, -0.12], n: 720, len: 1.55, wide: 0.1, braid: true, out: s * 0.3 })) }, 'Space buns': { n: 5400, len: 0.4, r: 0.014, lie: 1, down: -0.2, curl: 0, side: true, tails: [1, -1].map(s => ({ at: [s * 0.62, 0.86, -0.15], n: 900, bun: 0.25 })) }, Puffs: { n: 6500, len: 0.12, r: 0.009, lie: 0.7, down: 0, curl: 0.8, side: true, tails: [1, -1].map(s => ({ at: [s * 0.72, 0.8, -0.1], n: 2600, puff: 0.5 })) }
  };
  const BEARD = { Stubble: { n: 6500, len: 0.035, r: 0.0045, lie: 0.5, down: 0.4, curl: 0 }, Full: { n: 5200, len: 0.3, r: 0.0085, lie: 0.5, down: 0.7, curl: 0.45 }, Goatee: { n: 1900, len: 0.24, r: 0.008, lie: 0.4, down: 0.8, curl: 0.15, small: true }, 'Short beard': { n: 6500, len: 0.12, r: 0.0065, lie: 0.55, down: 0.5, curl: 0.1 }, 'Van Dyke': { n: 2400, len: 0.42, r: 0.008, lie: 0.5, down: 1.1, curl: 0.1, small: true }, 'Mutton chops': { n: 3800, len: 0.26, r: 0.009, lie: 0.45, down: 0.5, curl: 0.5, chops: true }, Sideburns: { n: 1900, len: 0.1, r: 0.0065, lie: 0.7, down: 0.5, curl: 0.1, burns: true }, 'Chin curtain': { n: 4200, len: 0.3, r: 0.0085, lie: 0.5, down: 0.8, curl: 0.35, curtain: true }, 'Soul patch': { n: 420, len: 0.13, r: 0.007, lie: 0.6, down: 0.6, curl: 0.05, soul: true }, 'Braided beard': { n: 4400, len: 0.3, r: 0.0085, lie: 0.5, down: 0.7, curl: 0.3, tails: [{ at: [0, -0.98, 0.72], n: 620, len: 1.05, wide: 0.075, braid: true, out: 0 }] }, Wizard: { n: 4600, len: 1.35, r: 0.0095, lie: 0.7, down: 1.8, curl: 0.18 } };
  function grow(tris, half, kind, style, size, extra = {}) {
    const T = three(), O = kind === 'fuzz' ? { n: Math.round(9000 * size), len: 0.035, r: 0.0011, lie: 0.75, down: 0.6, curl: 0 } : { ...((kind === 'beard' ? BEARD : HAIR)[style] || HAIR.Short) }, strands = [], P = [], NR = [], I = [], C = [], TRI = [], U = Math.min(half.x, half.y);
    if (kind === 'fuzz') size = 1;
    if (kind === 'beard' && !BEARD[style] && window.StudioMaker) Object.assign(O, window.StudioMaker.BEARDS[style] || {});
    O.r *= extra.thick || 1; O.curl += extra.curl || 0;
    // Each lock can be split into finer hairs
    const fine = O.rope || O.r < 0.006 ? 1 : extra.fine || 1; O.n = Math.round(O.n * fine); O.r *= Math.pow(fine, -0.62);
    const where = (x, y, z) => {
      const X = Math.abs(x);
      if (kind === 'fuzz') return z > -0.1 && y > -1.05 && y < 0.62 && Math.hypot((X - 0.39) / 0.27, (y - 0.08) / 0.16) > 1 && !(X < 0.4 && y > -0.68 && y < -0.44 && z > 0.5);
      if (O.zone) return O.zone(X, y, z);
      if (O.chops) return X > 0.42 && y > -0.92 && y < mix(-0.36, -0.05, sm(0.55, 0.9, X)) && z > -0.05 && z < 0.72;
      if (O.burns) return X > 0.78 && y > -0.42 && y < 0.18 && z > -0.02 && z < 0.34;
      if (O.soul) return X < 0.1 && y < -0.645 && y > -0.77 && z > 0.5;
      if (O.curtain) return y > -1.05 && z > -0.05 && (X > 0.55 ? y < mix(-0.55, -0.1, sm(0.55, 0.88, X)) : y < -0.8);
      if (kind === 'beard') return O.small ? X < 0.3 && y < -0.62 && y > -1.1 && z > 0.45 : y > -1.05 && z > -0.05 && ((y < mix(mix(-0.72, -0.44, sm(0.36, 0.52, X)), -0.2, sm(0.5, 0.86, X))) || (X < 0.44 && z > 0.4 && y < -0.42 - 0.12 * X && y > -0.485 - 0.16 * X));
      const line = 0.56 + 0.12 * X - 0.55 * X * X, front = z > 0.12;
      if (O.crown) return y > 0.62 && (!front || y > line);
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
      if (kind === 'beard' && Math.abs(cx) < 0.4 && cy > -0.69 && cy < -0.475 && cz > 0.3) continue;
      const a = [tris[i + 3] - tris[i], tris[i + 4] - tris[i + 1], tris[i + 5] - tris[i + 2]], b = [tris[i + 6] - tris[i], tris[i + 7] - tris[i + 1], tris[i + 8] - tris[i + 2]], nx = a[1] * b[2] - a[2] * b[1], ny = a[2] * b[0] - a[0] * b[2], nz = a[0] * b[1] - a[1] * b[0], l = Math.hypot(nx, ny, nz);
      if (l < 1e-12) continue;
      sum += l; sums.push(sum); pick.push([i, nx / l, ny / l, nz / l]);
    }
    if (!pick.length) return null;
    // A thin cover in the hair colour, so no skin shows between the locks
    if (O.len > 0.1 && kind === 'hair') pick.forEach(([i, nx, ny, nz]) => { const b = P.length / 3; for (let k = 0; k < 3; k++) { P.push(tris[i + k * 3] + nx * 0.012 * U, tris[i + k * 3 + 1] + ny * 0.012 * U, tris[i + k * 3 + 2] + nz * 0.012 * U); NR.push(nx, ny, nz); C.push(0.5, 0.5, 0.5); } I.push(b, b + 1, b + 2); });
    const SEG = O.curl > 0.5 && O.n < 6000 * fine && kind === 'hair' ? 15 : O.len * size > 0.4 || O.curl > 0.5 ? 9 : O.len < 0.06 ? 1 : 5;
    for (let q = 0; q < O.n; q++) {
      const s = rnd(q * 1.13) * sum;
      let a = 0, b = sums.length - 1;
      while (a < b) { const m = (a + b) >> 1; if (sums[m] < s) a = m + 1; else b = m; }
      const [i, nx, ny, nz] = pick[a];
      let u = rnd(q + 0.31), v = rnd(q + 0.77);
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      let root = [0, 1, 2].map(k => tris[i + k] + (tris[i + 3 + k] - tris[i + k]) * u + (tris[i + 6 + k] - tris[i + k]) * v), X = root[0] / half.x, len = O.len * U * size * (0.75 + 0.5 * rnd(q + 0.5)) * (kind === 'beard' ? 1 - (O.chops ? 0.45 : 0.78) * sm(0.4, 0.8, Math.abs(X)) : 1), side = Math.sign(X + 0.18) || 1;
      const tash = kind === 'beard' && Math.abs(X) < 0.46 && root[1] / half.y > -0.5 && root[2] > 0.3 * half.z;
      if (tash) len = Math.min(len, 0.045 * U * size);
      // The way it is combed: along the skin, away from the parting, then down
      // Under a hat only hair long enough to come out below it is needed
      if (extra.cap !== undefined && root[1] > extra.cap && (O.len < 0.6 || O.strip)) continue;
      let cb = kind === 'beard' ? [X * 0.25, -1, 0.25] : O.strip ? [0, 1, -0.2] : O.side ? [Math.sign(X || 1) * 1, 0.05, -0.25] : O.fwd ? [side * 0.45, -0.1, root[2] > -0.2 * half.z ? 1 : -0.4] : O.back ? [X * 0.2, 0.1, -1] : O.part ? [side * 1.0, 0.15, -0.35] : [side * 0.35, 0.05, root[2] > 0 ? 0.75 : -0.8];
      cb = cb.map((c, k) => c + (rnd(q * 3.1 + k * 17) - 0.5) * (O.curl > 0.3 ? 1 : 0.35));
      const dot = cb[0] * nx + cb[1] * ny + cb[2] * nz, tn = [cb[0] - dot * nx, cb[1] - dot * ny, cb[2] - dot * nz], tl = Math.hypot(...tn) || 1;
      let d = [nx, ny, nz].map((k, j) => k * (1 - O.lie * 0.9) + tn[j] / tl * O.lie), p = root.slice();
      if (O.strip) d = [nx * 0.15, Math.max(0.4, ny), nz * 0.8];
      strands.push(P.length / 3);
      const base = P.length / 3, ph = rnd(q + 0.9) * 7, shade = 0.65 + 0.55 * rnd(q * 7.7), r = O.r * U * (0.8 + 0.4 * rnd(q + 0.2));
      for (let k = 0; k <= SEG; k++) {
        const t = k / SEG, dl = Math.hypot(...d) || 1, e = d.map(c => c / dl), sideV = [e[1] * nz - e[2] * ny, e[2] * nx - e[0] * nz, e[0] * ny - e[1] * nx], sl = Math.hypot(...sideV) || 1, wd = r * (1 - t * t * 0.85);
        const c1 = O.curl * U * 0.05 * t, turns = Math.min(9 * (1 + O.curl), SEG * 0.85), wob = [Math.cos(ph + t * turns) * c1, Math.sin(ph * 1.3 + t * turns * 0.89) * c1, Math.sin(ph + t * turns) * c1];
        for (const z of [-1, 0, 1]) { P.push(p[0] + wob[0] + sideV[0] / sl * wd * z + (z ? 0 : nx * wd * 0.8), p[1] + wob[1] + sideV[1] / sl * wd * z + (z ? 0 : ny * wd * 0.8), p[2] + wob[2] + sideV[2] / sl * wd * z + (z ? 0 : nz * wd * 0.8)); NR.push(nx + sideV[0] / sl * z * 0.8, ny + sideV[1] / sl * z * 0.8, nz + sideV[2] / sl * z * 0.8); const g = shade * (0.7 + 0.4 * t); C.push(g, g, g); TRI.push(i / 9); }
        if (k < SEG) for (const z of [0, 1]) { const w = base + k * 3 + z; I.push(w, w + 1, w + 4, w, w + 4, w + 3); }
        p = p.map((c, j) => c + e[j] * len / SEG);
        d = [e[0], e[1] - O.down * (O.len > 0.8 ? 4.5 : 1.6) / SEG, e[2]];
        // Keep long hair outside the head
        const hx = p[0] / half.x, hy = Math.max(-0.35, p[1] / half.y), hz = p[2] / half.z, rr = Math.hypot(hx, p[1] / half.y > -0.35 ? hy : 0.35, hz);
        if (kind === 'hair' && rr < 1.03) { const f = 1.03 / rr; p[0] *= mix(1, f, 0.8); p[2] *= mix(1, f, 0.8); if (p[1] / half.y > 0) p[1] *= mix(1, f, 0.6); }
        if (extra.cap !== undefined && p[1] > extra.cap - 0.03) { const r2 = Math.hypot(hx, p[1] / half.y, hz); if (r2 > 0.985) { const f = 0.985 / r2; p[0] *= f; p[1] *= f; p[2] *= f; } }
        if (O.part) {
          // Long hair hangs close to the head, and falls beside the face instead of over it
          if (rr > 1.13) { const f = mix(1, 1.13 / rr, 0.6); p[0] *= f; p[2] *= f; }
          const face = 0.8 * half.x; if (p[2] > 0.15 * half.z && p[1] < 0.52 * half.y && Math.abs(p[0]) < face) p[0] = mix(p[0], side * face, 0.75);
        }
      }
    }
    // Tails, braids, buns and puffs: bundles of hairs that start from one tied spot
    (O.tails || []).forEach((q, qi) => {
      const at = [q.at[0] * half.x, q.at[1] * half.y, q.at[2] * half.z], n = Math.round(q.n * fine), rr = 0.0125 * U * (extra.thick || 1) * Math.pow(fine, -0.62), size2 = q.bun || q.puff ? 1 + (size - 1) * 0.5 : size;
      for (let h = 0; h < n; h++) {
        const a = rnd(h * 1.7 + qi * 9) * 6.283, d = Math.sqrt(rnd(h * 2.3 + 5)), z1 = rnd(h * 3.1 + 2) * 2 - 1, L = (q.len || 1) * U * size2 * (0.82 + 0.25 * rnd(h + 0.4)), sh = 0.62 + 0.55 * rnd(h * 7.7), base = P.length / 3, ph = rnd(h + 0.9) * 7, pts = [], nrm = [];
        for (let k = 0; k <= SEG; k++) {
          const t = k / SEG; let p, m;
          if (q.bun) { const w = a + t * 3.6, y = z1 * Math.cos(t * 0.8), f = Math.sqrt(Math.max(0, 1 - y * y)), R = q.bun * U * size2 * (0.93 + 0.1 * rnd(h + 0.2)); m = [Math.cos(w) * f, y * 0.8, Math.sin(w) * f]; p = [at[0] + m[0] * R, at[1] + m[1] * R + 0.1 * U, at[2] + m[2] * R]; }
          else if (q.puff) { const f = Math.sqrt(1 - z1 * z1), R = q.puff * U * size2 * t * (0.8 + 0.25 * rnd(h + 0.2)), c = 0.05 * U * t; m = [Math.cos(a) * f, z1, Math.sin(a) * f]; p = [at[0] + m[0] * R + Math.cos(ph + t * 14) * c, at[1] + m[1] * R + 0.12 * U + Math.sin(ph + t * 14) * c, at[2] + m[2] * R + Math.sin(ph * 2 + t * 14) * c]; }
          else {
            // Out from the tie, then gravity takes it
            const s = L * t, side2 = q.out || 0, front = kind === 'beard' ? 0.12 : 0, bow = 1 - Math.exp(-s / (0.3 * U)), c = [at[0] + Math.sign(side2) * 0.2 * Math.min(1, Math.abs(side2)) * U * bow, at[1] + (kind === 'beard' || q.braid ? 0 : 0.1 * U * Math.sin(Math.min(1, t * 5) * Math.PI)) - s, at[2] - (side2 || kind === 'beard' ? -front * U * bow : 0.24 * U * bow * (1 - 0.35 * t))];
            let w = q.wide * U * size2;
            if (q.braid) { const b = h % 3, f = t * L / (0.34 * U) * 6.283 + b * 2.094, end = 1 - 0.55 * t, u = w * 0.62 * end; m = [Math.cos(a), 0.2, Math.sin(a)]; p = [c[0] + Math.sin(f) * w * 0.7 * end + m[0] * u * d, c[1], c[2] + Math.sin(f * 2) * w * 0.4 * end + m[2] * u * d]; }
            else { w *= (0.42 + 0.95 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.75))) * (1 - 0.55 * t * t); m = [Math.cos(a), 0.15, Math.sin(a)]; p = [c[0] + m[0] * w * d + Math.cos(ph + t * 5) * 0.012 * U, c[1], c[2] + m[2] * w * d]; }
          }
          pts.push(p); nrm.push(m);
        }
        strands.push(base);
        pts.forEach((p, k) => { const t = k / SEG, e = pts[Math.min(SEG, k + 1)].map((c, j) => c - pts[Math.max(0, k - 1)][j]), m = nrm[k], v = [e[1] * m[2] - e[2] * m[1], e[2] * m[0] - e[0] * m[2], e[0] * m[1] - e[1] * m[0]], l = Math.hypot(...v) || 1, wd = rr * (1 - t * t * 0.7), g = sh * (0.7 + 0.4 * t); for (const z of [-1, 0, 1]) { for (let j = 0; j < 3; j++) { P.push(p[j] + v[j] / l * wd * z + (z ? 0 : m[j] * wd * 0.8)); NR.push(m[j] + v[j] / l * z * 0.8); } C.push(g, g, g); TRI.push(-1); } if (k < SEG) for (const z of [0, 1]) { const w = base + k * 3 + z; I.push(w, w + 1, w + 4, w, w + 4, w + 3); } });
      }
      // The band that ties it
      if (q.len) { const m = kind === 'beard' ? 0.06 : 0.075, b = P.length / 3, A = 14, B = 8; for (let j = 0; j <= A; j++) for (let i = 0; i <= B; i++) { const a = j / A * 6.283, w = i / B * 6.283, r = (m + 0.022 * Math.cos(w)) * U; P.push(at[0] + Math.cos(a) * r, at[1] - 0.03 * U + Math.sin(w) * 0.03 * U, at[2] + Math.sin(a) * r); NR.push(Math.cos(a) * Math.cos(w), Math.sin(w), Math.sin(a) * Math.cos(w)); C.push(1.6, 0.35, 0.4); TRI.push(-1); if (j < A && i < B) { const o = b + j * (B + 1) + i; I.push(o, o + 1, o + B + 2, o, o + B + 2, o + B + 1); } } }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NR, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    Object.assign(g.userData, { tri: TRI, strands, seg: SEG, kind });
    return g;
  }
  // Ties a beard to the skin it grows from, so it follows the jaw
  function follow(h, mesh) {
    const tri = mesh.geometry.userData.tri, ix = h.geo.index.array, S = h.geo.attributes.position.array, A = mesh.geometry.attributes.position.array, v = new Uint32Array(tri.length), off = new Float32Array(A.length);
    let chin = 0, best = 1e9; for (let i = 0; i < S.length; i += 3) { const d = Math.hypot(S[i], S[i + 1] + 1.15, S[i + 2] - 0.75); if (d < best) { best = d; chin = i / 3; } }
    for (let i = 0; i < tri.length; i++) { v[i] = tri[i] < 0 ? chin : ix[tri[i] * 3]; for (let k = 0; k < 3; k++) off[i * 3 + k] = A[i * 3 + k] - S[v[i] * 3 + k]; }
    return () => { const s = h.geo.attributes.position.array, p = mesh.geometry.attributes.position; for (let i = 0; i < v.length; i++) { const a = i * 3, b = v[i] * 3; p.array[a] = s[b] + off[a]; p.array[a + 1] = s[b + 1] + off[a + 1]; p.array[a + 2] = s[b + 2] + off[a + 2]; } p.needsUpdate = true; };
  }
  const surface = (look) => { const L = Object.assign({}, BASE, look); return dress(sculpt(L), L).pos; };
  return { BONES, SKULLS, skullOf, FORM, GROUPS, surface, pores, scatter, TEETH, follow, TYPES, SLIDERS, BASE, EYE, HAIR: Object.keys(HAIR), BEARD: Object.keys(BEARD).concat(window.StudioMaker ? Object.keys(window.StudioMaker.BEARDS) : []), make, shape, dispose, grow };
};
