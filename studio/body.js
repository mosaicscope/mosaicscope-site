/* A whole body for the built-in heads in MosaicScope Studio: arms, legs, hands and clothes on a skeleton.

   The surface is found around a smooth blend of simple forms (surface nets), so sliders reshape all of it.
   26 muscles swell as their joint bends, and 27 soft points on springs carry the belly, chest, seat, thighs,
   calves and arms, so the body gives and settles when it moves. Clothes are cut from the skin itself and move with it.
   It is a simplified model for animation. Same units as the head: it is 2.4 tall and its middle is at 0. */
window.StudioBody = (function () {
  'use strict';
  const three = () => window.ThreeKit.THREE, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, gs = (x, w) => Math.exp(-(x * x) / (w * w));
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const BASE = { tall: 0, build: 0, muscle: 0.2, belly: 0, chest: 0, shoulders: 0, hips: 0, hair: 0, top: 'T-shirt', bottom: 'Jeans', shoes: 'Trainers', topColor: '#3a5a8c', bottomColor: '#2b3850', shoeColor: '#e8e8ea', soft: 45 };
  const SLIDERS = [['tall', 'Height'], ['build', 'Weight'], ['muscle', 'Muscle', 0, 1.5], ['belly', 'Belly', 0, 1.5], ['chest', 'Chest'], ['shoulders', 'Shoulders'], ['hips', 'Hips'], ['hair', 'Arm and leg hair', 0, 1], ['waist', 'Waist'], ['glutes', 'Seat'], ['thighs', 'Thighs'], ['calves', 'Calves'], ['upperArm', 'Upper arms'], ['foreArm', 'Forearms'], ['legLen', 'Leg length'], ['armLen', 'Arm length'], ['neckWide', 'Neck thickness'], ['hands', 'Hand size'], ['feet', 'Foot size'], ['depth', 'Body depth']];
  // Ready shapes: only what differs from an ordinary body
  const SHAPES = {
    Ordinary: {}, Athletic: { muscle: 0.8, shoulders: 0.6, waist: -0.4, thighs: 0.3 }, Bodybuilder: { muscle: 1.5, shoulders: 1.4, waist: -0.5, upperArm: 1.4, foreArm: 1, thighs: 1.2, calves: 1, neckWide: 1 }, 'V shape': { shoulders: 1.5, waist: -1, hips: -0.6, muscle: 0.7 },
    Hourglass: { chest: 0.9, waist: -1.2, hips: 1, glutes: 0.8, thighs: 0.4 }, Pear: { hips: 1.4, glutes: 1.2, thighs: 1, shoulders: -0.8, upperArm: -0.4 }, Apple: { belly: 1.3, waist: 1.2, legLen: -0.2, calves: -0.4 }, Rectangle: { waist: 0.5, hips: -0.4, chest: -0.5 },
    'Upside-down triangle': { shoulders: 1.3, chest: 0.6, hips: -1, thighs: -0.5 }, Slim: { build: -0.8, waist: -0.4, thighs: -0.5, upperArm: -0.5 }, Stick: { build: -1.5, muscle: 0, neckWide: -0.8, thighs: -1, calves: -0.8, upperArm: -0.9, foreArm: -0.8, depth: -0.8 }, Lanky: { tall: 1.2, build: -0.8, legLen: 1, armLen: 1, hands: 0.3 },
    Towering: { tall: 1.5, shoulders: 0.8, hands: 0.5, feet: 0.6, muscle: 0.6 }, Petite: { tall: -1, build: -0.4, hands: -0.5, feet: -0.6 }, Stocky: { tall: -0.6, build: 0.8, muscle: 0.6, legLen: -0.8, neckWide: 0.8, calves: 0.8 }, Gentle: { build: 0.9, belly: 0.7, soft: 85, depth: 0.5 },
    'Big and soft': { build: 1.5, belly: 1.5, chest: 0.7, glutes: 1, thighs: 1, soft: 100 }, Strongman: { build: 1.3, muscle: 1.3, belly: 0.6, neckWide: 1.4, shoulders: 1.2, foreArm: 1.3, hands: 0.7 }, Runner: { build: -0.6, muscle: 0.5, thighs: 0.3, calves: 0.6, legLen: 0.6 }, Swimmer: { shoulders: 1.2, armLen: 0.8, waist: -0.6, muscle: 0.6, feet: 0.8, hands: 0.5 },
    Cyclist: { thighs: 1.3, calves: 1.2, upperArm: -0.5, build: -0.3 }, Dancer: { build: -0.6, muscle: 0.4, legLen: 0.8, waist: -0.6, neckWide: -0.5, glutes: 0.3 }, Climber: { foreArm: 1.3, upperArm: 0.6, muscle: 0.8, build: -0.5, hands: 0.4 }, Boxer: { muscle: 0.9, shoulders: 0.8, upperArm: 0.8, neckWide: 0.8, hands: 0.4 },
    'Long legs': { legLen: 1.5, tall: 0.3 }, 'Short legs': { legLen: -1.4, depth: 0.2 }, 'Long arms': { armLen: 1.5, hands: 0.8 }, Cartoon: { hands: 1.5, feet: 1.5, waist: -0.8, chest: 0.8, shoulders: 0.8, calves: -0.6 }, Barrel: { depth: 1.5, chest: 1, belly: 0.8, legLen: -0.6 }, Noodle: { build: -1.4, legLen: 1.5, armLen: 1.5, neckWide: -1, soft: 90 }, Gorilla: { armLen: 1.5, legLen: -1.2, shoulders: 1.5, muscle: 1.3, upperArm: 1.2, foreArm: 1.5, hands: 1.2, neckWide: 1.2 }, Giant: { tall: 1.8, build: 0.8, muscle: 1, hands: 1, feet: 1, neckWide: 0.8 }
  };
  // Fifty ready people: one press gives the build and the clothes
  const TYPES = {
    "Lean man": {"male":1,"build":-0.5,"muscle":0.6,"shoulders":0.4,"hips":-0.5},
    "Broad man": {"male":1,"shoulders":1.2,"muscle":0.8,"waist":0.3,"neckWide":0.6},
    "Dad bod": {"male":1,"belly":0.8,"build":0.5,"muscle":0.3,"waist":0.5},
    "Lumberjack": {"male":1,"build":0.7,"muscle":0.9,"shoulders":1.1,"neckWide":0.8,"hair":1.0,"top":"Jacket","bottom":"Jeans","shoes":"Boots","topColor":"#8a2f2a"},
    "Sprinter": {"male":1,"build":-0.3,"muscle":1.1,"thighs":0.9,"calves":0.8,"waist":-0.5},
    "Marathon runner": {"male":1,"build":-1.1,"muscle":0.3,"legLen":0.8,"calves":0.5,"top":"Vest","bottom":"Shorts","topColor":"#d8792a"},
    "Weightlifter": {"male":1,"build":1.0,"muscle":1.5,"shoulders":1.3,"neckWide":1.3,"upperArm":1.3,"foreArm":1.0,"thighs":1.2},
    "Old sailor": {"male":1,"build":0.2,"muscle":0.4,"belly":0.5,"foreArm":1.0,"top":"Long sleeves","topColor":"#2b3850"},
    "Office man": {"male":1,"build":0.0,"muscle":0.2,"top":"Long sleeves","bottom":"Jeans","topColor":"#dfe5ea"},
    "Basketball star": {"male":1,"tall":1.7,"legLen":1.0,"armLen":1.0,"build":-0.5,"muscle":0.6,"top":"Vest","bottom":"Shorts","topColor":"#c0392b"},
    "Jockey": {"male":1,"tall":-0.8,"build":-0.9,"muscle":0.6,"legLen":-0.5},
    "Sumo": {"male":1,"build":1.5,"belly":1.5,"muscle":0.8,"thighs":1.5,"glutes":1.0,"waist":1.2,"top":"Vest","bottom":"Shorts"},
    "Rock singer": {"male":1,"build":-0.9,"muscle":0.3,"legLen":0.5,"top":"Jacket","bottom":"Jeans","topColor":"#141416"},
    "Superhero": {"male":1,"tall":0.7,"shoulders":1.5,"muscle":1.5,"waist":-1.0,"top":"Bodysuit","bottom":"Joggers","shoes":"Boots","topColor":"#1d4fb0","bottomColor":"#1d4fb0"},
    "Villain": {"male":1,"tall":1.0,"shoulders":0.8,"build":-0.6,"neckWide":-0.3,"top":"Jacket","shoes":"Boots","topColor":"#2a0f33","bottomColor":"#141018"},
    "Farmer": {"male":1,"build":0.6,"muscle":0.6,"belly":0.4,"shoes":"Boots","topColor":"#5a7a3a"},
    "Surfer": {"male":1,"shoulders":1.0,"muscle":0.8,"waist":-0.6,"top":"Vest","bottom":"Shorts","topColor":"#2aa0b0"},
    "Bouncer": {"male":1,"tall":0.8,"build":1.2,"muscle":1.2,"neckWide":1.5,"shoulders":1.2,"top":"T-shirt","topColor":"#101012"},
    "Scarecrow": {"male":1,"build":-1.4,"muscle":0.0,"legLen":1.2,"armLen":1.2,"neckWide":-1.0,"top":"Hoodie","topColor":"#8a6a2a"},
    "Big boss": {"male":1,"tall":0.5,"build":1.0,"belly":0.9,"shoulders":0.9,"top":"Jacket","topColor":"#24262a","bottomColor":"#24262a"},
    "Willowy woman": {"male":0,"build":-0.8,"tall":0.6,"legLen":0.9,"waist":-0.6,"bottom":"Long skirt","topColor":"#6a5a9c"},
    "Curvy woman": {"male":0,"chest":1.0,"hips":1.1,"glutes":1.0,"waist":-0.8,"build":0.3,"bottom":"Jeans","topColor":"#b8465a"},
    "Athletic woman": {"male":0,"muscle":0.8,"shoulders":0.2,"thighs":0.6,"waist":-0.6,"top":"Vest","bottom":"Joggers","topColor":"#1fb88a"},
    "Ballet dancer": {"male":0,"build":-1.0,"legLen":0.8,"neckWide":-0.5,"waist":-0.7,"top":"Bodysuit","bottom":"Skirt","topColor":"#e8b4c8"},
    "Shot putter": {"male":0,"build":1.1,"muscle":1.1,"shoulders":0.9,"thighs":1.1,"top":"Vest","bottom":"Shorts"},
    "Gran": {"male":0,"tall":-0.6,"belly":0.5,"build":0.4,"chest":0.4,"top":"Long sleeves","bottom":"Long skirt","topColor":"#7a6a8a"},
    "Queen": {"male":0,"tall":0.6,"chest":0.5,"waist":-0.9,"hips":0.6,"top":"Long sleeves","bottom":"Long skirt","shoes":"Boots","topColor":"#6a1f4a","bottomColor":"#6a1f4a"},
    "Boxer woman": {"male":0,"muscle":1.0,"shoulders":0.6,"upperArm":0.7,"neckWide":0.5,"top":"Vest","bottom":"Shorts","topColor":"#c0392b"},
    "Yoga teacher": {"male":0,"build":-0.5,"muscle":0.5,"waist":-0.5,"thighs":0.2,"top":"Vest","bottom":"Joggers","shoes":"Barefoot"},
    "Model": {"male":0,"tall":1.2,"build":-1.0,"legLen":1.3,"waist":-0.8,"bottom":"Skirt","topColor":"#141416"},
    "Nurse": {"male":0,"chest":0.3,"hips":0.4,"top":"T-shirt","bottom":"Joggers","topColor":"#3aa0c8","bottomColor":"#3aa0c8"},
    "Biker": {"male":0,"muscle":0.4,"chest":0.4,"hips":0.4,"top":"Jacket","bottom":"Jeans","shoes":"Boots","topColor":"#141416"},
    "Plump and jolly": {"male":0,"build":1.3,"belly":1.0,"chest":0.8,"hips":1.0,"thighs":0.8,"bottom":"Skirt","topColor":"#e0a92e"},
    "Tiny dynamo": {"male":0,"tall":-0.9,"build":-0.4,"muscle":0.6,"top":"Hoodie","topColor":"#ff5a7a"},
    "Amazon": {"male":0,"tall":1.5,"muscle":1.0,"shoulders":0.9,"legLen":0.6,"shoes":"Boots","bottom":"Shorts","topColor":"#8a5a2b"},
    "Ogre": {"male":1,"tall":1.3,"build":1.5,"belly":1.2,"muscle":1.3,"shoulders":1.5,"hands":1.5,"feet":1.4,"armLen":0.8,"legLen":-0.8,"neckWide":1.5,"top":"Vest","bottom":"Shorts","topColor":"#4a5a2a"},
    "Goblin": {"male":1,"tall":-0.9,"build":-0.7,"armLen":1.2,"hands":1.4,"feet":1.3,"legLen":-1.0,"belly":0.3,"top":"Vest","bottom":"Shorts","shoes":"Barefoot"},
    "Troll": {"male":1,"build":1.4,"belly":1.0,"armLen":1.5,"legLen":-1.4,"hands":1.5,"neckWide":1.4,"shoes":"Barefoot","topColor":"#5a5048"},
    "Stick insect": {"male":1,"tall":1.8,"build":-1.5,"muscle":0.0,"legLen":1.5,"armLen":1.5,"depth":-1.2,"neckWide":-1.0},
    "Robot frame": {"male":1,"shoulders":1.5,"waist":-1.0,"hips":-1.0,"depth":0.3,"upperArm":-0.6,"foreArm":1.2,"calves":1.2,"top":"Bodysuit","bottom":"Joggers","shoes":"Boots","topColor":"#8d9298","bottomColor":"#70757c"},
    "Wrestler": {"male":1,"build":1.2,"muscle":1.4,"neckWide":1.5,"thighs":1.2,"upperArm":1.2,"top":"Bodysuit","bottom":"Shorts","topColor":"#b01c2c","bottomColor":"#b01c2c"},
    "Ninja": {"male":1,"build":-0.6,"muscle":0.8,"top":"Bodysuit","bottom":"Joggers","shoes":"Boots","topColor":"#101014","bottomColor":"#101014"},
    "Astronaut": {"male":1,"build":0.8,"depth":0.8,"muscle":0.3,"top":"Bodysuit","bottom":"Joggers","shoes":"Boots","topColor":"#e8e8ea","bottomColor":"#d8d8dc"},
    "Zombie": {"male":1,"build":-0.8,"muscle":0.0,"belly":-0.3,"neckWide":-0.5,"top":"T-shirt","topColor":"#5a6a4a","bottomColor":"#3a3a30","shoes":"Barefoot"},
    "Vampire": {"male":1,"tall":0.9,"build":-0.7,"shoulders":0.5,"top":"Jacket","topColor":"#141018","bottomColor":"#141018"},
    "Space captain": {"male":0,"muscle":0.5,"shoulders":0.3,"waist":-0.6,"top":"Bodysuit","bottom":"Joggers","shoes":"Boots","topColor":"#c9a35a","bottomColor":"#24262a"},
    "Witch": {"male":0,"build":-0.9,"tall":0.4,"armLen":0.6,"hands":0.5,"top":"Long sleeves","bottom":"Long skirt","shoes":"Boots","topColor":"#1c1426","bottomColor":"#1c1426"},
    "Warrior": {"male":0,"muscle":1.1,"shoulders":0.7,"thighs":0.7,"top":"Vest","bottom":"Skirt","shoes":"Boots","topColor":"#7a4a2a"},
    "Balloon": {"male":0,"build":1.5,"belly":1.5,"chest":1.2,"glutes":1.5,"thighs":1.4,"waist":1.3,"legLen":-0.8},
    "Pear perfect": {"male":0,"hips":1.4,"glutes":1.3,"thighs":1.1,"shoulders":-0.9,"chest":-0.2,"bottom":"Long skirt"}
  };
  const TOPS = ['T-shirt', 'Long sleeves', 'Vest', 'Hoodie', 'Jacket', 'Bodysuit'], BOTTOMS = ['Jeans', 'Shorts', 'Joggers', 'Skirt', 'Long skirt'], SHOES = ['Trainers', 'Boots', 'Barefoot'];
  // Who wears and weighs what
  const FOR = {
    Woman: { shoulders: -0.5, hips: 0.5, chest: 0.6, muscle: 0.1, topColor: '#b8465a' }, Man: { male: 1, shoulders: 0.5, muscle: 0.5 }, Child: { tall: -1.6, shoulders: -0.6, muscle: 0, belly: 0.2, top: 'T-shirt', bottom: 'Shorts', topColor: '#e0a92e' },
    Elder: { male: 1, tall: -0.3, belly: 0.4, muscle: 0, top: 'Long sleeves', topColor: '#6f7f63', bottomColor: '#5a5048' }, Heavy: { build: 1.1, belly: 1.2, chest: 0.4, soft: 75, topColor: '#38724f' }, Hero: { male: 1, tall: 0.6, muscle: 1.4, shoulders: 1.2, top: 'Bodysuit', bottom: 'Joggers', shoes: 'Boots', topColor: '#1d4fb0', bottomColor: '#1d4fb0', shoeColor: '#b01c2c' },
    Alien: { tall: 0.2, build: -0.9, shoulders: -0.7, muscle: 0, top: 'Bodysuit', bottom: 'Joggers', shoes: 'Boots', topColor: '#5a6470', bottomColor: '#5a6470', shoeColor: '#3a424c' }, Goofy: { male: 1, tall: 0.7, build: -0.5, belly: 0.5, top: 'Long sleeves', bottom: 'Shorts', topColor: '#d8792a', bottomColor: '#3a6ea5' }
  };

  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const egg = (x, y, z, cx, cy, cz, rx, ry, rz) => { const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k = Math.hypot(a, b, c), g = Math.hypot(a / rx, b / ry, c / rz); return g < 1e-6 ? -Math.min(rx, ry, rz) : k * (k - 1) / g; };
  const rod = (x, y, z, a, b, r0, r1) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - mix(r0, r1, t); };
  const add = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };

  /* ---------------------------------------------------------------- PLAN: where every joint is */
  function plan(B) {
    const tl = 1 + B.tall * 0.13, sh = 1.34 + 0.23 * B.shoulders + 0.05 * B.muscle, hp = 0.66 + 0.11 * B.hips;
    const a = unit([0.6, -0.8, 0.04]), n = unit([-0.8, -0.6, 0]), t = [0, 0, 1], T = (y) => -1.7 + (y + 1.7) * tl, ll = 1 + 0.18 * (B.legLen || 0), al = 1 + 0.16 * (B.armLen || 0);
    const J = { hips: [0, T(-6.2), -0.28], spine: [0, T(-5.2), -0.3], chest: [0, T(-3.9), -0.34], neck: [0, -1.85, -0.36], head: [0, -1.05, -0.22] };
    const S = [sh, T(-2.5), -0.34], E = add(S, a, 2.45 * tl * al), W = add(E, a, 2.2 * tl * al), hip = [hp, T(-6.75), -0.26], knee = [hp + 0.12, T(-6.75 - 3.35 * ll), -0.16], ank = [hp + 0.16, T(-6.75 - 6.5 * ll), -0.36];
    return { tl, a, n, t, S, E, W, hip, knee, ank, floor: ank[1] - 0.5, J, T };
  }
  function field(B, P, nk, gripL, gripR) {
    const { a, n, t, S, E, W, hip, knee, ank, T } = P, f = B.build, m = B.muscle, fat = 1 + 0.17 * f, be = B.belly + 0.4 * Math.max(0, f), male = B.male ? 1 : 0, ch = male ? Math.min(0, B.chest) : B.chest;
    const q = (k, s) => 1 + s * (B[k] || 0), wa = q('waist', 0.23), gl = q('glutes', 0.26), th = q('thighs', 0.27), cv = q('calves', 0.27), ua = q('upperArm', 0.33), fa = q('foreArm', 0.3), hs = q('hands', 0.3), ft = q('feet', 0.3), dp = q('depth', 0.23);
    nk *= q('neckWide', 0.16);
    const mid = (p, q, k) => [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)];
    // Hands: a palm, four fingers and a thumb, open or closed round something
    const hand = (g) => { const l = []; for (let k = 0; k < 4; k++) { let p = add(add(W, a, 0.74 - (k === 3 ? 0.07 : 0)), t, 0.255 - 0.17 * k), ang = 0; const L = [0.95, 1.06, 1, 0.8][k], bend = g ? [1.0, 1.55, 0.95] : [0.14 + 0.05 * k, 0.26 + 0.05 * k, 0.2]; [0.34, 0.25, 0.2].forEach((s, q) => { ang += bend[q]; const d = [0, 1, 2].map(i => a[i] * Math.cos(ang) + n[i] * Math.sin(ang)), e = add(p, d, s * L * hs); l.push([p, e, (0.095 - 0.008 * q - (k === 3 ? 0.012 : 0)) * hs, (0.088 - 0.012 * q - (k === 3 ? 0.012 : 0)) * hs]); p = e; }); }
      const b = add(add(add(W, a, 0.2), t, 0.2), n, 0.04), d1 = unit(g ? [a[0] * 0.7 + n[0] * 0.55, a[1] * 0.7 + n[1] * 0.55, 0.45] : [a[0] * 0.72 + n[0] * 0.2, a[1] * 0.72 + n[1] * 0.2, 0.62]), m1 = add(b, d1, 0.4), d2 = unit(g ? [a[0] * 0.45 + n[0] * 0.9, a[1] * 0.45 + n[1] * 0.9, -0.35] : [a[0] * 0.95 + n[0] * 0.25, a[1] * 0.95 + n[1] * 0.25, 0.25]); l.push([b, m1, 0.13, 0.1], [m1, add(m1, d2, 0.3), 0.1, 0.078]); return l; };
    const HL = hand(gripL), HR = hand(gripR), palm = add(W, a, 0.46);
    const mU = mid(S, E, 0.48), mF = mid(E, W, 0.25), q1 = mid(hip, knee, 0.42), cf = mid(knee, ank, 0.27);
    return (px, y, z) => {
      const x = Math.abs(px);
      let d = 1e3;
      if (x < 2.6 && y > hip[1] - 1.2) {
        d = rod(x, y, z, [0, -1.15, -0.25], [0, -1.95, -0.35], nk * 0.95, nk * 1.0);
        d = smin(d, rod(x, y, z, [0.12, T(-1.68), -0.5], [S[0] * 0.82, S[1] + 0.06, -0.4], 0.25 + 0.08 * m, 0.31 + 0.05 * m), 0.6);
        d = smin(d, egg(x, y, z, 0, T(-3.35), -0.32, 1.16 * fat + 0.1 * m, 1.42 * P.tl, (0.76 * fat + 0.06 * m) * dp), 0.35);
        d = smin(d, egg(x, y, z, 0.46, T(-3.12), (male ? -0.1 : 0.06) + 0.07 * m, male ? 0.72 : 0.64, male ? 0.42 : 0.46, (male ? 0.2 : 0.26) + 0.07 * m + 0.05 * Math.max(0, f)), male ? 0.7 : 0.55);
        if (ch > 0) d = smin(d, egg(x, y, z, 0.47, T(-3.55), 0.3, 0.42 + 0.06 * ch, 0.4 + 0.05 * ch, 0.26 + 0.17 * ch), 0.42);
        d = smin(d, egg(x, y, z, 0, T(-4.95), -0.24 + 0.05 * be, (male ? 1.08 : 0.93) * fat * wa, 1.2 * P.tl, 0.66 * fat * wa * dp), 0.55);
        if (be > 0) d = smin(d, egg(x, y, z, 0, T(-5.15), 0.12 + 0.12 * be, 0.72 + 0.25 * be, 0.85 + 0.12 * be, 0.4 + 0.42 * be), 0.6);
        d = smin(d, egg(x, y, z, 0, T(-6.2), -0.28, ((male ? 0.97 : 1.06) + 0.2 * B.hips) * fat, 0.88 * P.tl, 0.74 * fat), 0.5);
        d = smin(d, egg(x, y, z, 0.48, T(-6.65), -0.66, (0.54 + 0.05 * B.hips) * gl, 0.6 * gl, (0.46 + 0.1 * Math.max(0, f) + 0.05 * B.hips) * gl), 0.4);
      }
      if (y < hip[1] + 1.4) {
        let g = rod(x, y, z, hip, knee, (0.66 * fat + 0.05 * m) * th, (0.37 + 0.03 * f) * (1 + (th - 1) * 0.4));
        g = smin(g, egg(x, y, z, q1[0], q1[1], q1[2] + 0.14, (0.42 + 0.05 * m) * th, 1.35, (0.42 + 0.08 * m) * th), 0.3);
        g = smin(g, rod(x, y, z, knee, ank, (0.36 + 0.02 * f) * cv, 0.205 + 0.01 * f), 0.25);
        g = smin(g, egg(x, y, z, cf[0], cf[1], cf[2] - 0.15, (0.3 + 0.05 * m + 0.03 * f) * cv, 0.95 * P.tl, (0.31 + 0.07 * m) * cv), 0.25);
        g = smin(g, egg(x, y, z, knee[0], knee[1], knee[2] + 0.17, 0.23, 0.3, 0.2), 0.2);
        const F = P.floor;
        g = smin(g, egg(x, y, z, ank[0], F + 0.24, ank[2] - 0.16, 0.24, 0.27, 0.3), 0.25);
        g = smin(g, rod(x, y, z, [ank[0], F + 0.32, ank[2] + 0.1], [ank[0] + 0.08, F + 0.17, ank[2] + 1.15 * ft], 0.25 * ft, 0.155 * ft), 0.25);
        g = smin(g, egg(x, y, z, ank[0] + 0.07, F + 0.14, ank[2] + 1.1 * ft, 0.33 * ft, 0.15, 0.36 * ft), 0.2);
        d = smin(d, Math.max(g, F - y), 0.3);
      }
      if (x > S[0] * 0.55) {
        let g = rod(x, y, z, S, E, (0.36 * (1 + 0.12 * f) + 0.06 * m) * ua, (0.27 + 0.025 * f + 0.02 * m) * (1 + (ua - 1) * 0.4));
        g = smin(g, egg(x, y, z, S[0] + 0.03, S[1] - 0.12, S[2], 0.37 + 0.1 * m, 0.46 + 0.07 * m, 0.39 + 0.08 * m), 0.3);
        g = smin(g, rod(x, y, z, add(mU, a, -0.45), add(mU, a, 0.4), (0.3 + 0.1 * m) * ua, (0.27 + 0.08 * m) * ua), 0.22);
        g = smin(g, rod(x, y, z, E, W, (0.275 + 0.02 * f) * fa, 0.165 + 0.01 * f), 0.2);
        g = smin(g, rod(x, y, z, add(mF, a, -0.25), add(mF, a, 0.55), (0.255 + 0.05 * m) * fa, (0.2 + 0.03 * m) * fa), 0.2);
        // The palm is flat: thin along n, wide along t
        const rx = x - palm[0], ry = y - palm[1], rz = z - palm[2], u = rx * a[0] + ry * a[1] + rz * a[2], w = rx * n[0] + ry * n[1] + rz * n[2];
        if (u > -1.2) { g = smin(g, egg(u, w, rz, 0, 0, 0, 0.46 * hs, 0.155 * hs, 0.35 * hs), 0.16); let h = 1e3; for (const [p, q, r0, r1] of px > 0 ? HL : HR) h = Math.min(h, rod(x, y, z, p, q, r0, r1)); if (px > 0 ? gripL : gripR) g = smin(g, h, 0.07); }
        d = smin(d, g, 0.3);
      }
      return d;
    };
  }

  /* ---------------------------------------------------------------- SURFACE NETS, only near the surface */
  function skin(f, P) {
    const h = 0.078, X = P.W[0] + 1.6, x0 = -X, y0 = P.floor - 0.2, z0 = -1.75, nx = Math.ceil(2 * X / h), ny = Math.ceil((-1.12 - y0) / h), nz = Math.ceil(3.6 / h), K = 6, V = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)).fill(9), id = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k), near = [];
    for (let k = 0; k < nz; k += K) for (let j = 0; j < ny; j += K) for (let i = 0; i < nx; i += K) {
      const c = f(x0 + (i + K / 2) * h, y0 + (j + K / 2) * h, z0 + (k + K / 2) * h);
      if (Math.abs(c) > h * K * 0.87 * 1.5 + 0.1) { if (c < 0) for (let q = k; q <= Math.min(nz, k + K); q++) for (let r = j; r <= Math.min(ny, j + K); r++) for (let s = i; s <= Math.min(nx, i + K); s++) if (V[id(s, r, q)] === 9) V[id(s, r, q)] = -9; continue; }
      near.push([i, j, k]);
      for (let q = k; q <= Math.min(nz, k + K); q++) for (let r = j; r <= Math.min(ny, j + K); r++) for (let s = i; s <= Math.min(nx, i + K); s++) { const o = id(s, r, q); if (Math.abs(V[o]) === 9) V[o] = f(x0 + s * h, y0 + r * h, z0 + q * h); }
    }
    const at = new Map(), pos = [], idx = [];
    near.forEach(([I, J, Q]) => { for (let k = Q; k < Math.min(nz, Q + K); k++) for (let j = J; j < Math.min(ny, J + K); j++) for (let i = I; i < Math.min(nx, I + K); i++) {
      let mask = 0, n = 0, x = 0, y = 0, z = 0; const v = [];
      for (let c = 0; c < 8; c++) { const q = V[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; v.push(q); if (q < 0) mask |= 1 << c; }
      if (!mask || mask === 255) continue;
      for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) { const e = c | b; if (e === c || (v[c] < 0) === (v[e] < 0)) continue; const t = v[c] / (v[c] - v[e]); x += (c & 1) + (b === 1 ? t : 0); y += (c >> 1 & 1) + (b === 2 ? t : 0); z += (c >> 2) + (b === 4 ? t : 0); n++; }
      at.set(id(i, j, k), pos.length / 3); pos.push(x0 + (i + x / n) * h, y0 + (j + y / n) * h, z0 + (k + z / n) * h);
    } });
    const quad = (a, b, c, d, flip) => { const p = [a, b, c, d].map(q => at.get(q)); if (p.some(q => q === undefined)) return; flip ? idx.push(p[0], p[2], p[1], p[1], p[2], p[3]) : idx.push(p[0], p[1], p[2], p[1], p[3], p[2]); };
    near.forEach(([I, J, Q]) => { for (let k = Q; k < Math.min(nz, Q + K); k++) for (let j = J; j < Math.min(ny, J + K); j++) for (let i = I; i < Math.min(nx, I + K); i++) {
      const s = V[id(i, j, k)] < 0;
      if (j && k && s !== V[id(i + 1, j, k)] < 0) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j - 1, k), id(i, j, k), !s);
      if (i && k && s !== V[id(i, j + 1, k)] < 0) quad(id(i - 1, j, k - 1), id(i - 1, j, k), id(i, j, k - 1), id(i, j, k), !s);
      if (i && j && s !== V[id(i, j, k + 1)] < 0) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i - 1, j, k), id(i, j, k), !s);
    } });
    // Onto the exact surface, with exact normals
    const p = Float32Array.from(pos), nr = new Float32Array(p.length), e = 0.012;
    for (let i = 0; i < p.length; i += 3) for (let r = 0; r < 2; r++) { const x = p[i], y = p[i + 1], z = p[i + 2], d = f(x, y, z), g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...g) || 1; for (let q = 0; q < 3; q++) { nr[i + q] = g[q] / l; p[i + q] -= g[q] / l * clamp(d, -0.03, 0.03) * 0.8; } }
    return { pos: p, nor: nr, idx };
  }

  /* ---------------------------------------------------------------- MUSCLES AND SOFT POINTS
     Muscle: middle, size, how far it rises, and what drives it. Angles are how far each joint is from rest */
  const muscles = (P, B) => {
    const { S, E, W, hip, knee, ank, a, n, T } = P, at = (p, q, k, d, s) => add([mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)], d, s), F = [0, 0, 1], R = [0, 0, -1], up = 0.05 + 0.09 * B.muscle;
    return [
      ['Biceps', at(S, E, 0.56, F, 0.3), 0.42, up * 1.25, j => j.Fore], ['Triceps', at(S, E, 0.5, R, 0.3), 0.42, up * 0.8, j => 0.6 * (1 - j.Fore) * j.Arm], ['Deltoid', add(S, [0.8, 0.5, 0], 0.35), 0.42, up * 0.8, j => j.Arm], ['Forearm', at(E, W, 0.25, F, 0.2), 0.36, up * 0.7, j => Math.max(j.Fore * 0.5, j.Hand)],
      ['Pectoral', [0.55, T(-3.2), 0.45], 0.5, up * 0.7, j => j.Arm * 0.8], ['Latissimus', [0.95, T(-3.9), -0.75], 0.55, up * 0.5, j => j.Arm * 0.6], ['Trapezius', [0.6, T(-2.0), -0.5], 0.4, up * 0.6, j => j.Arm * j.Arm],
      ['Quadriceps', at(hip, knee, 0.45, F, 0.5), 0.62, up * 0.9, j => Math.max(j.Thigh * 0.7, j.Shin * 0.5)], ['Hamstrings', at(hip, knee, 0.55, R, 0.4), 0.55, up * 0.8, j => j.Shin], ['Calf', at(knee, ank, 0.27, R, 0.35), 0.45, up * 1.0, j => Math.max(j.Foot, j.Shin * 0.6)], ['Gluteus', [0.5, T(-6.6), -1.05], 0.5, up * 0.5, j => j.Thigh * 0.5], ['Shin', at(knee, ank, 0.35, F, 0.25), 0.35, up * 0.35, j => j.Foot], ['Oblique', [0.75, T(-5.0), 0.1], 0.5, up * 0.4, j => j.spine]
    ];
  };
  const softs = (P, B) => {
    const { S, E, hip, knee, ank, T } = P, m = (p, q, k, z) => [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k) + z];
    const L = [['Thigh', m(hip, knee, 0.25, 0.35), 0.62, 0.55], ['Thigh', m(hip, knee, 0.3, -0.4), 0.62, 0.75], ['Thigh', [hip[0] - 0.3, mix(hip[1], knee[1], 0.2), hip[2]], 0.5, 0.85], ['Shin', m(knee, ank, 0.27, -0.35), 0.45, 0.6], ['hips', [0.5, T(-6.65), -1.0], 0.62, 1], ['hips', [0.95, T(-5.7), -0.2], 0.55, 0.7], ['chest', [0.47, T(-3.5), 0.5], 0.52, 0.5 + 0.4 * Math.max(0, B.chest)], ['Arm', m(S, E, 0.5, -0.25), 0.42, 0.6], ['Arm', m(S, E, 0.5, 0.25), 0.4, 0.35], ['Fore', m(E, P.W, 0.2, 0), 0.36, 0.25], ['spine', [0.7, T(-4.7), 0.15], 0.6, 0.6]];
    return [...L.flatMap(([b, p, r, k]) => [1, -1].map(s => ({ b: 'ATFS'.includes(b[0]) ? (s > 0 ? 'L' : 'R') + b : b, p: [p[0] * s, p[1], p[2]], r, k }))), ...[[-4.6, 0.45, 0.7, 0.6], [-5.2, 0.55, 0.8, 1], [-5.8, 0.45, 0.65, 0.9], [-3.0, 0.45, 0.5, 0.2], [-5.0, -0.85, 0.6, 0.35]].map(([y, z, r, k]) => ({ b: y < -5.5 ? 'hips' : y < -4 ? 'spine' : 'chest', p: [0, T(y), z + (z > 0 ? 0.4 * B.belly : 0)], r, k }))];
  };

  /* ---------------------------------------------------------------- CLOTHES: how far a point is inside a garment, > 0 is covered */
  function garments(B, P) {
    const { T, S, W, E, knee, ank, floor } = P, aL = Math.hypot(W[0] - S[0], W[1] - S[1]);
    const along = (x, y) => ((Math.abs(x) - S[0]) * P.a[0] + (y - S[1]) * P.a[1]) / aL, isArm = (x, y) => Math.abs(x) > S[0] * 0.72 && y > S[1] - (Math.abs(x) - S[0]) * 1.333 - 1.25 && (y > S[1] - 1.8 || Math.abs((Math.abs(x) - S[0]) * P.a[1] - (y - S[1]) * P.a[0]) < 0.5) && y < 0 && Math.abs(x) > 1.0;
    const neckline = (x, z, dip) => -1.93 - (z > -0.35 ? dip * gs(x, 0.42) : 0) + 0.1 * gs(Math.abs(x) - 0.55, 0.3) - (Math.abs(x) > 0.7 ? 0 : 0);
    const top = (sleeve, dip, hem) => (x, y, z) => { const body = Math.min(neckline(x, z, dip) - y, y - T(hem)); return isArm(x, y) ? Math.min(sleeve - along(x, y), body > -9 ? 1 : 0) * aL : body; };
    const vest = (x, y, z) => Math.min(neckline(x, z, 0.45) - y - (Math.abs(x) < 0.5 ? 0.12 : 0), y - T(-6.15), (y > T(-3.3) ? S[0] * 0.72 - Math.abs(x) : 1), isArm(x, y) ? -0.05 - along(x, y) * aL : 1);
    const legs = (waist, end) => (x, y) => isArm(x, y) || (Math.abs(x) > 1.75 && y > P.knee[1]) ? -1 : Math.min(T(waist) - y, y - end), G = [], legUp = mix(P.hip[1], knee[1], 0.72);
    const fold = (x, y, z, k) => k * (0.6 * Math.sin(y * 7 + Math.sin(x * 4) * 2 + z * 3) + 0.4 * Math.sin(y * 13 - x * 5 + z * 4));
    const bend = (x, y) => gs(y - knee[1], 0.7) + 0.7 * gs(y - ank[1] - 0.3, 0.5) + 0.5 * gs(y - P.hip[1], 0.5) + (Math.abs(x) > S[0] ? gs(Math.abs(x) - E[0], 0.5) + 0.7 * gs(Math.abs(x) - W[0], 0.4) : 0);
    const cloth = (thick, crease, loose = () => 0) => (x, y, z) => thick + loose(x, y, z) + fold(x, y, z, crease) * (0.35 + bend(x, y));
    // Cloth is stretched from one side of the chest to the other, not sucked in between
    const span = (x, y, z) => z > 0 ? (0.06 + 0.1 * Math.max(0, B.chest)) * gs(x, 0.2) * gs(y - T(-3.45), 0.5) : 0;
    const tc = B.topColor, bc = B.bottomColor, leg = (x, y) => 0.1 * sm(knee[1] + 0.5, ank[1], y);
    const TOP = { 'T-shirt': [top(0.3, 0.16, -6.45), cloth(0.05, 0.012, (x, y) => (Math.abs(x) > 1.3 ? 0.07 * sm(0.1, 0.3, along(x, y)) : 0.05 * sm(T(-4.4), T(-6.4), y)))], 'Long sleeves': [top(1.0, 0.1, -6.4), cloth(0.05, 0.014)], Vest: [vest, cloth(0.035, 0.006)], Hoodie: [top(1.0, 0.02, -6.55), cloth(0.12, 0.026, (x, y) => 0.05 * gs(y - T(-6.2), 0.3) * 0)], Jacket: [top(0.985, 0.7, -6.95), cloth(0.12, 0.014, (x, y) => 0.05 * sm(T(-5.4), T(-6.9), y))], Bodysuit: [top(0.99, 0, -6.3), cloth(0.022, 0)] }[B.top];
    const BOT = { Jeans: [legs(-5.65, floor + 0.42), cloth(0.045, 0.014, leg)], Shorts: [legs(-5.65, legUp), cloth(0.06, 0.012, (x, y) => 0.08 * sm(P.hip[1], legUp, y))], Joggers: [legs(-5.6, ank[1] + 0.12), cloth(B.top === 'Bodysuit' ? 0.018 : 0.07, B.top === 'Bodysuit' ? 0 : 0.02)], Skirt: [legs(-5.6, P.hip[1] - 0.2), cloth(0.04, 0)], 'Long skirt': [legs(-5.6, P.hip[1] - 0.2), cloth(0.04, 0)] }[B.bottom];
    G.push({ name: 'top', color: tc, f: TOP[0], out: (x, y, z) => TOP[1](x, y, z) + span(x, y, z), shiny: B.top === 'Bodysuit' });
    if (B.top === 'Jacket') G.push({ name: 'shirt', color: '#f1f1ee', f: (x, y, z) => Math.min(neckline(x, z, 0.02) - y, y - T(-4.4), 0.75 - Math.abs(x), z + 0.2), out: () => 0.05 });
    G.push({ name: 'bottom', color: bc, f: BOT[0], out: BOT[1], shiny: B.top === 'Bodysuit' });
    if (B.shoes !== 'Barefoot') { const boot = B.shoes === 'Boots', t = floor + (boot ? 1.35 : 0.52); G.push({ name: 'shoes', color: B.shoeColor, f: (x, y) => t - y, out: (x, y) => (boot ? 0.075 : 0.06) + (y > t - 0.14 ? 0.025 : 0) , shoe: true }, { name: 'sole', color: boot ? '#1a1816' : '#f4f4f2', f: (x, y) => floor + 0.15 - y, out: () => 0.12, shoe: true }); }
    return G;
  }
  // Cuts a garment out of the skin along its hem, splitting the triangles there
  function cut(M, f) {
    const { pos, idx } = M, n = pos.length / 3, F = new Float32Array(n), of = new Map(), v = [], I = [];
    for (let i = 0; i < n; i++) F[i] = f(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    const take = (a, b, t) => { const k = b === a ? a : a < b ? a + '_' + b : b + '_' + a; let i = of.get(k); if (i === undefined) { i = v.length; of.set(k, i); v.push([a, b, t]); } return i; };
    for (let i = 0; i < idx.length; i += 3) {
      const t = [idx[i], idx[i + 1], idx[i + 2]], poly = [];
      for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3]; if (F[a] >= 0) poly.push(take(a, a, 0)); if ((F[a] >= 0) !== (F[b] >= 0)) poly.push(a < b ? take(a, b, F[a] / (F[a] - F[b])) : take(b, a, F[b] / (F[b] - F[a]))); }
      for (let k = 1; k + 1 < poly.length; k++) I.push(poly[0], poly[k], poly[k + 1]);
    }
    return { v, I, F };
  }

  /* ---------------------------------------------------------------- MAKE */
  function dressFingers(T3, fingers, at, mesh, mat, head, grip) {
    const flesh = mat.clone(); flesh.vertexColors = false; flesh.normalMap = null; flesh.color = new T3.Color(head.skin).lerp(new T3.Color('#b5432f'), 0.05);
    const nail = new T3.MeshPhysicalMaterial({ color: new T3.Color(head.skin).lerp(new T3.Color('#ffc9c2'), 0.45), roughness: 0.25, clearcoat: 0.6 });
    const ball = new T3.SphereGeometry(1, 16, 12), up = new T3.Vector3(0, 1, 0);
    fingers.forEach(f => {
      if (grip[f.side]) return;
      const d = new T3.Vector3(f.q[0] - f.p[0], f.q[1] - f.p[1], f.q[2] - f.p[2]), len = d.length(); d.normalize();
      const thumb = f.name === 'Thumb', r0 = f.r * (thumb ? [1, 0.88][f.k] : [1, 0.91, 0.82][f.k]), r1 = f.r * (thumb ? [0.88, 0.74][f.k] : [0.91, 0.82, 0.7][f.k]), turn = new T3.Quaternion().setFromUnitVectors(up, d);
      const add = (geo, m, x, y, z, sx, sy, sz, q, name) => { const o = new T3.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); if (q) o.quaternion.copy(q); o.castShadow = o.receiveShadow = true; o.name = name; o.userData = { decal: true, part: 'body' }; f.bone.add(o); return o; };
      add(new T3.CylinderGeometry(r1, r0, len, 16, 1, true), flesh, d.x * len / 2, d.y * len / 2, d.z * len / 2, 1, 1, 1, turn, 'finger');
      f.knuckle = add(ball, flesh, 0, 0, 0, r0, r0, r0, null, 'knuckle'); f.size = r0;
      if (f.last) {
        add(ball, flesh, d.x * len, d.y * len, d.z * len, r1, r1, r1, null, 'tip');
        const back = new T3.Vector3(...f.back); back.addScaledVector(d, -back.dot(d)).normalize();
        const face = new T3.Quaternion().setFromRotationMatrix(new T3.Matrix4().makeBasis(new T3.Vector3().crossVectors(d, back), d, back));
        add(ball, nail, d.x * len * 0.72 + back.x * r1 * 0.82, d.y * len * 0.72 + back.y * r1 * 0.82, d.z * len * 0.72 + back.z * r1 * 0.82, r1 * 0.68, len * 0.3, r1 * 0.3, face, 'nail');
      }
      // the pad of muscle at the base of the thumb
      if (thumb && !f.k) f.pad = add(ball, flesh, d.x * len * 0.3, d.y * len * 0.3, d.z * len * 0.3, r0 * 1.25, len * 0.46, r0 * 1.05, turn, 'thenar');
      if (f.pad) f.padSize = f.pad.scale.clone();
    });
  }
  // where each finger's joints are, the same sums the hand's shape is made from
  function fingerChains(P, B) {
    const { W, a, n, t } = P, hs = 1 + 0.3 * (B.hands || 0), unit3 = (v) => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); }, cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], out = [];
    for (let k = 0; k < 4; k++) { let p = add(add(W, a, 0.7 - (k === 3 ? 0.08 : 0)), t, 0.29 - 0.195 * k), ang = 0; const L = [0.96, 1.07, 1.0, 0.82][k], bend = [0.1 + 0.03 * k, 0.2 + 0.03 * k, 0.16], seg = [], fan = [0.085, 0.02, -0.04, -0.12][k];
      [0.34, 0.25, 0.2].forEach((s, q) => { ang += bend[q]; const d = unit3([0, 1, 2].map(i => a[i] * Math.cos(ang) + n[i] * Math.sin(ang) + t[i] * fan)), e = add(p, d, s * L * hs); seg.push([p, e]); p = e; });
      out.push({ name: ['Index', 'Middle', 'Ring', 'Pinky'][k], seg, r: (k === 3 ? 0.079 : 0.093) * hs, axis: cross(a, n), back: n.map(c => -c) }); }
    const b = add(add(add(W, a, 0.2), t, 0.2), n, 0.04), d1 = unit3([a[0] * 0.72 + n[0] * 0.2, a[1] * 0.72 + n[1] * 0.2, 0.62]), m1 = add(b, d1, 0.4), d2 = unit3([a[0] * 0.95 + n[0] * 0.25, a[1] * 0.95 + n[1] * 0.25, 0.25]);
    out.push({ name: 'Thumb', seg: [[b, m1], [m1, add(m1, d2, 0.3)]], r: 0.122 * hs, axis: cross(d1, n), back: n.map(c => -c) });
    return out;
  }
  // how far each finger is closed: thumb, index, middle, ring, little (0 open, 1 tight; below 0 straighter than rest)
  const HANDS = { 'Open': [-0.2, -0.25, -0.25, -0.25, -0.25], 'Relaxed': [0, 0, 0, 0, 0], 'Fist': [0.8, 1, 1, 1, 1], 'Point': [0.7, -0.2, 1, 1, 1], 'Peace': [0.8, -0.2, -0.2, 1, 1], 'Thumbs up': [-0.3, 1, 1, 1, 1], 'OK': [0.55, 0.6, -0.2, -0.15, -0.1], 'Rock on': [0.6, -0.2, 1, 1, -0.2], 'Pinch': [0.55, 0.55, 0.35, 0.4, 0.45], 'Claw': [0.35, 0.55, 0.55, 0.55, 0.55], 'Call me': [-0.3, 1, 1, 1, -0.2], 'Gun fingers': [-0.3, -0.2, -0.15, 1, 1] };
  const ORDER = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];

  // loose cloth is pushed by the wind and trails behind the body's own movement
  function blows(mat, cloth) {
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, cloth);
      shader.vertexShader = 'attribute float aFree;\nuniform float uClock;\nuniform vec3 uBlow;\nuniform vec3 uSway;\n' + shader.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>
        float gust = 0.65 + 0.35 * sin(uClock * 2.3 + position.x * 1.7) * sin(uClock * 1.1 + position.y);
        float ripple = sin(uClock * 9.0 + position.y * 6.0 + position.x * 4.0);
        transformed += aFree * (uSway + uBlow * (gust + 0.3 * ripple));
        transformed += normalize(position * vec3(1.0, 0.0, 1.0) + 0.001) * aFree * length(uBlow) * 0.3 * ripple;`);
    };
    mat.customProgramCacheKey = () => 'cloth';
  }

  function make(look, head, grip = {}) {
    const T3 = three(), B = Object.assign({}, BASE, look), P = plan(B), nk = 0.43 + (head.neck || 0) * 0.07, form = field(B, P, nk, grip.L, grip.R), M = skin(form, P), n = M.pos.length / 3, fig = new T3.Group();
    // Bones, all square to the body at rest
    const { J, S, E, W, hip, knee, ank } = P, neg = (p) => [-p[0], p[1], p[2]], at = { ...J, LArm: S, LFore: E, LHand: W, RArm: neg(S), RFore: neg(E), RHand: neg(W), LThigh: hip, LShin: knee, LFoot: ank, RThigh: neg(hip), RShin: neg(knee), RFoot: neg(ank) };
    const PAR = { spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', LArm: 'chest', LFore: 'LArm', LHand: 'LFore', RArm: 'chest', RFore: 'RArm', RHand: 'RFore', LThigh: 'hips', LShin: 'LThigh', LFoot: 'LShin', RThigh: 'hips', RShin: 'RThigh', RFoot: 'RShin' };
    const names = Object.keys(at), bones = names.map(r => { const b = new T3.Bone(); b.name = r; b.userData.role = r; return b; }), by = Object.fromEntries(names.map((r, i) => [r, bones[i]]));
    names.forEach((r, i) => { const p = PAR[r], o = p ? at[p] : [0, 0, 0]; bones[i].position.set(at[r][0] - o[0], at[r][1] - o[1], at[r][2] - o[2]); (p ? by[p] : fig).add(bones[i]); });
    const chains = fingerChains(P, B), fingers = [];
    ['L', 'R'].forEach((side) => { const s = side === 'L' ? 1 : -1, flip = (p) => [p[0] * s, p[1], p[2]];
      chains.forEach(ch => { let parent = by[side + 'Hand'], from = at[side + 'Hand']; ch.seg.forEach(([p, q], k) => { const bone = new T3.Bone(), here = flip(p); bone.name = side + 'Finger' + ch.name + (k + 1); bone.position.set(here[0] - from[0], here[1] - from[1], here[2] - from[2]); parent.add(bone); parent = bone; from = here;
        fingers.push({ bone, side, name: ch.name, k, p: here, q: flip(q), r: ch.r, back: [ch.back[0] * s, ch.back[1], ch.back[2]], last: k === ch.seg.length - 1, axis: new T3.Vector3(ch.axis[0], ch.axis[1] * s, ch.axis[2] * s).normalize(), at: names.length + fingers.length }); }); }); });
    fingers.forEach(f => bones.push(f.bone));
    // How much each bone moves each point: nearest bones win, and left never moves right
    const seg = { hips: [J.hips, add(J.hips, [0, 0.8, 0], 1), 1.05], spine: [add(J.spine, [0, 0.15, 0], 1), add(J.chest, [0, -0.35, 0], 1), 1], chest: [add(J.chest, [0, 0.3, 0], 1), [0, P.T(-2.6), -0.34], 1.12], neck: [[0, -1.75, -0.33], [0, -1.2, -0.26], 0.42], LArm: [add(S, P.a, 0.25), add(E, P.a, -0.18), 0.4], LFore: [add(E, P.a, 0.18), add(W, P.a, -0.12), 0.27], LHand: [add(W, P.a, 0.12), add(W, P.a, 1.4), 0.25], LThigh: [add(hip, [0, -0.45, 0], 1), add(knee, [0, 0.25, 0], 1), 0.55], LShin: [add(knee, [0, -0.25, 0], 1), add(ank, [0, 0.18, 0], 1), 0.33], LFoot: [add(ank, [0, -0.2, 0], 1), [ank[0], P.floor + 0.15, ank[2] + 1.2], 0.28] };
    const SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const x = M.pos[i * 3], y = M.pos[i * 3 + 1], z = M.pos[i * 3 + 2], c = [];
      for (const r in seg) for (const s of r[0] === 'L' ? [1, -1] : [0]) { const [p, q, rad] = seg[r], d = Math.max(0.02, rod(s ? x * s : x, y, z, p, q, 0, 0) / rad), w = Math.pow(d, -7) * (s ? sm(-0.12, 0.12, x * s) : 1); c.push([names.indexOf(s < 0 ? 'R' + r.slice(1) : r), w]); }
      c.sort((a, b) => b[1] - a[1]); const sum = c[0][1] + c[1][1] + c[2][1] + c[3][1];
      for (let k = 0; k < 4; k++) { SI[i * 4 + k] = c[k][0]; SW[i * 4 + k] = c[k][1] / sum; }
    }
    // Skin colour: redder at the knuckles, elbows and knees, never quite even
    const col = new Float32Array(n * 3), sk = new T3.Color(head.skin), red = new T3.Color('#b5432f'), c = new T3.Color();
    for (let i = 0; i < n; i++) { const x = Math.abs(M.pos[i * 3]), y = M.pos[i * 3 + 1], z = M.pos[i * 3 + 2], g = (p, r) => gs(Math.hypot(x - p[0], y - p[1], z - p[2]), r); c.copy(sk).lerp(red, 0.13 * (g(add(W, P.a, 1.15), 0.5) + g(E, 0.3) + g(add(knee, [0, 0, 0.35], 1), 0.35))); const k = 0.97 + 0.06 * rnd(i * 1.7); col[i * 3] = c.r * k; col[i * 3 + 1] = c.g * k; col[i * 3 + 2] = c.b * k; }
    const uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const o = i * 3, N = [Math.abs(M.nor[o]), Math.abs(M.nor[o + 1]), Math.abs(M.nor[o + 2])]; uv[i * 2] = (M.pos[o] * 0.8 + M.pos[o + 2]) * 0.34; uv[i * 2 + 1] = M.pos[o + 1] * 0.4 + (N[1] > 0.8 ? M.pos[o + 2] * 0.34 : 0); }
    const skeleton = new T3.Skeleton(bones), parts = [];
    fig.updateMatrixWorld(true);
    const wear = (geo, mat, name) => { const m = new T3.SkinnedMesh(geo, mat); m.name = name; m.frustumCulled = false; m.userData = { decal: true, part: 'body' }; fig.add(m); m.updateMatrixWorld(true); m.bind(skeleton); return m; };
    const list = garments(B, P), hide = new Uint8Array(n);
    const shade = new Float32Array(n);
    for (let i = 0; i < n; i++) { let shut = 0; const o = i * 3; [[0.1, 1], [0.22, 0.75], [0.42, 0.5]].forEach(([d, w]) => { shut += w * clamp((d - form(M.pos[o] + M.nor[o] * d, M.pos[o + 1] + M.nor[o + 1] * d, M.pos[o + 2] + M.nor[o + 2] * d)) / d, 0, 1); }); shade[i] = 1 - clamp(shut * 0.36, 0, 0.52); }
    const cloth = { uClock: { value: 0 }, uBlow: { value: new T3.Vector3() }, uSway: { value: new T3.Vector3() } };
    list.forEach(g => {
      const K = cut(M, g.f), m = K.v.length, pos = new Float32Array(m * 3), si = new Uint16Array(m * 4), sw = new Float32Array(m * 4), out = new Float32Array(m), u = new Float32Array(m * 2);
      K.v.forEach(([a, b, t], i) => { const p = [0, 1, 2].map(q => mix(M.pos[a * 3 + q], M.pos[b * 3 + q], t)), near = t < 0.5 ? a : b; out[i] = g.out(...p); for (let q = 0; q < 4; q++) { si[i * 4 + q] = SI[near * 4 + q]; sw[i * 4 + q] = SW[near * 4 + q]; } u[i * 2] = uv[near * 2]; u[i * 2 + 1] = uv[near * 2 + 1]; });
      for (let i = 0; i < n; i++) if (K.F[i] > 0.13) hide[i] = 1;
      if (!K.I.length) return;
      const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T3.BufferAttribute(new Float32Array(m * 3), 3)); geo.setAttribute('uv', new T3.BufferAttribute(u, 2)); geo.setAttribute('skinIndex', new T3.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T3.BufferAttribute(sw, 4)); geo.setIndex(K.I);
      const cc = new T3.Color(g.color), mat = new T3.MeshPhysicalMaterial({ color: g.color, side: T3.DoubleSide, roughness: g.shiny ? 0.68 : g.shoe ? 0.5 : 0.9, clearcoat: g.shoe ? 0.3 : 0, sheen: g.shoe ? 0 : 0.5, sheenRoughness: 0.6, sheenColor: cc.clone().lerp(new T3.Color('#ffffff'), 0.4) });
      const tone = new Float32Array(m * 3), free = new Float32Array(m);
      K.v.forEach(([a, b, t], i) => { const s = mix(shade[a], shade[b], t), x = Math.abs(pos[i * 3] = mix(M.pos[a * 3], M.pos[b * 3], t)), y = pos[i * 3 + 1] = mix(M.pos[a * 3 + 1], M.pos[b * 3 + 1], t); tone.set([s, s, s], i * 3);
        // cloth is held at the shoulders and the waist, and moves more the further it hangs from there
        free[i] = g.shoe ? 0 : x > P.S[0] * 0.9 && y > P.hip[1] - 1 ? clamp((x - P.S[0]) / (P.W[0] - P.S[0]), 0, 1) * 0.22 : y > P.hip[1] ? clamp((P.T(-3.3) - y) / (P.T(-3.3) - P.T(-6)), 0, 1) * 0.55 : clamp((P.hip[1] - y) / (P.hip[1] - P.ank[1]), 0, 1) * 0.45; });
      geo.setAttribute('color', new T3.BufferAttribute(tone, 3)); geo.setAttribute('aFree', new T3.BufferAttribute(free, 1)); mat.vertexColors = true; if (!g.shoe) blows(mat, cloth);
      parts.push({ mesh: wear(geo, mat, 'wear-' + g.name), v: K.v, out });
    });
    if (/skirt/i.test(B.bottom)) { const s = skirt(B, P, names, wear, form), p = s.mesh.geometry.attributes.position, free = new Float32Array(p.count); let hi = -1e9, lo = 1e9; for (let i = 0; i < p.count; i++) { hi = Math.max(hi, p.getY(i)); lo = Math.min(lo, p.getY(i)); } for (let i = 0; i < p.count; i++) free[i] = Math.pow((hi - p.getY(i)) / (hi - lo || 1), 1.4) * 1.5; s.mesh.geometry.setAttribute('aFree', new T3.BufferAttribute(free, 1)); blows(s.mesh.material, cloth); parts.push(s); }
    for (let i = 0; i < n; i++) { col[i * 3] *= shade[i]; col[i * 3 + 1] *= shade[i]; col[i * 3 + 2] *= shade[i]; }
    const geo = new T3.BufferGeometry(), I = []; for (let i = 0; i < M.idx.length; i += 3) if (!(hide[M.idx[i]] && hide[M.idx[i + 1]] && hide[M.idx[i + 2]])) I.push(M.idx[i], M.idx[i + 1], M.idx[i + 2]);
    geo.setAttribute('position', new T3.BufferAttribute(M.pos.slice(), 3)); geo.setAttribute('normal', new T3.BufferAttribute(M.nor.slice(), 3)); geo.setAttribute('uv', new T3.BufferAttribute(uv, 2)); geo.setAttribute('color', new T3.BufferAttribute(col, 3)); geo.setAttribute('skinIndex', new T3.BufferAttribute(SI, 4)); geo.setAttribute('skinWeight', new T3.BufferAttribute(SW, 4)); geo.setIndex(I);
    const mat = (head.scatter || (m => m))(new T3.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, normalMap: head.slopes || null, normalScale: new T3.Vector2(0.32, 0.32), sheen: 0.3, sheenRoughness: 0.55, sheenColor: sk.clone().lerp(new T3.Color('#ff9a80'), 0.5), specularIntensity: 0.5 })), mesh = wear(geo, mat, 'bodySkin');
    if (fingers.length) dressFingers(T3, fingers, at, mesh, mat, head, grip);
    // Fields of muscles and soft points
    const reach = (p, r) => { const id = [], w = []; for (let i = 0; i < n; i++) { const d = Math.hypot(M.pos[i * 3] - p[0], M.pos[i * 3 + 1] - p[1], M.pos[i * 3 + 2] - p[2]) / r; if (d < 1.9) { id.push(i); w.push(Math.exp(-d * d)); } } return { id, w }; };
    const mus = muscles(P, B).flatMap(([name, p, r, rise, drive]) => [1, -1].map(s => ({ name, s: s > 0 ? 'L' : 'R', drive, rise, on: 0, ...reach([p[0] * s, p[1], p[2]], r) }))), soft = softs(P, B).map(q => ({ ...q, bone: by[q.b], rest: at[q.b], ...reach(q.p, q.r), d: [0, 0, 0], x: null, v: null }));
    const R = { cloth, B, P, fingers, form, fig, by, bones, names, at, skeleton, mesh, mat, parts, M, mus, soft, tall: 1.24 - P.floor, breath: [reach([0, P.T(-3.4), 0.3], 1.1), reach([0, P.T(-5.0), 0.5], 0.8)], last: '' };
    // Fine hair on the arms and legs, one by one
    if (B.hair > 0) R.fuzz = fuzz(R, SI, SW, hide, wear, head);
    update(R, true);
    return R;
  }
  function skirt(B, P, names, wear, form) {
    const T3 = three(), long = B.bottom === 'Long skirt', U = 96, V = 30, y0 = P.T(-5.62), y1 = long ? P.ank[1] + 0.5 : P.knee[1] + 0.5, pos = [], si = [], sw = [], I = [], ix = (r) => names.indexOf(r), f = 1 + 0.17 * B.build;
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = i / U * Math.PI * 2, t = j / V, s = Math.sin(a), c = Math.cos(a), pl = 1 + 0.07 * t * Math.sin(a * 13), rx = (1.0 + 0.1 * B.hips) * f * (1 + (long ? 0.75 : 0.85) * Math.pow(t, 0.75)) * pl, rz = (0.86 + 0.25 * B.belly * (c > 0 ? 1 : 0)) * f * (1 + (long ? 0.9 : 0.8) * Math.pow(t, 0.6)) * pl, y = mix(y0, y1, t); let o = 1;
      // The cloth lies over the hips and the shirt, never through them
      while (o < 1.6 && Math.abs(s * rx * o) < 1.7 && form(s * rx * o, y, -0.26 + c * rz * o) < 0.13) o += 0.02;
      pos.push(s * rx * o, y, -0.26 + c * rz * o); const k = 0.62 * sm(0.05, 0.7, t), l = sm(-0.7, 0.7, s); si.push(ix('hips'), ix('LThigh'), ix('RThigh'), 0); sw.push(1 - k, k * l, k * (1 - l), 0); }
    for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i; I.push(a, a + U + 1, a + 1, a + 1, a + U + 1, a + U + 2); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('skinIndex', new T3.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T3.Float32BufferAttribute(sw, 4)); g.setIndex(I); g.computeVertexNormals();
    return { mesh: wear(g, new T3.MeshPhysicalMaterial({ color: B.bottomColor, side: T3.DoubleSide, roughness: 0.85, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new T3.Color(B.bottomColor).lerp(new T3.Color('#ffffff'), 0.4) }), 'wear-skirt'), v: null };
  }
  function fuzz(R, SI, SW, hide, wear, head) {
    const T3 = three(), { M, P } = R, n = M.pos.length / 3, N = Math.round(5200 * R.B.hair), of = [], P3 = [], si = [], sw = [], list = [];
    for (let i = 0; i < n; i++) { const x = Math.abs(M.pos[i * 3]), y = M.pos[i * 3 + 1]; if (!hide[i] && ((x > P.S[0] + 0.5 && x < P.W[0] + 0.05) || (y < P.hip[1] - 0.8 && y > P.floor + 0.5))) list.push(i); }
    if (!list.length) return null;
    for (let h = 0; h < N; h++) { const i = list[Math.floor(rnd(h * 1.3) * list.length)], o = i * 3, j = [0, 1, 2].map(k => (rnd(h + k * 9.1) - 0.5) * 0.075), nr = [M.nor[o], M.nor[o + 1], M.nor[o + 2]], d = unit([nr[0] * 0.45 + (rnd(h + 3) - 0.5) * 0.5, nr[1] * 0.45 - 0.75, nr[2] * 0.45 + (rnd(h + 5) - 0.5) * 0.5]), dn = j[0] * nr[0] + j[1] * nr[1] + j[2] * nr[2], p = [0, 1, 2].map(k => j[k] - nr[k] * dn), l = 0.07 + 0.07 * rnd(h + 7), s = unit([d[1] * nr[2] - d[2] * nr[1], d[2] * nr[0] - d[0] * nr[2], d[0] * nr[1] - d[1] * nr[0]]); [[p, s, -0.0026], [p, s, 0.0026]].forEach(([q, e, w]) => P3.push(q[0] + e[0] * w, q[1] + e[1] * w, q[2] + e[2] * w)); P3.push(p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l); for (let k = 0; k < 3; k++) { of.push(i); for (let q = 0; q < 4; q++) { si.push(SI[i * 4 + q]); sw.push(SW[i * 4 + q]); } } }
    const off = Float32Array.from(P3), g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(P3.length), 3)); g.setAttribute('normal', new T3.BufferAttribute(new Float32Array(P3.length), 3)); g.setAttribute('skinIndex', new T3.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T3.Float32BufferAttribute(sw, 4));
    return { mesh: wear(g, new T3.MeshPhysicalMaterial({ color: head.hairColor || '#3b2a20', side: T3.DoubleSide, roughness: 0.6 }), 'bodyHair'), of, off };
  }

  /* ---------------------------------------------------------------- EACH FRAME */
  const angle = (b) => { const r = b.userData.rest, q = b.quaternion; return 2 * Math.acos(clamp(Math.abs(r ? q.x * r.x + q.y * r.y + q.z * r.z + q.w * r.w : q.w), 0, 1)); };
  function update(R, force, breath = 0) {
    // Muscles follow the joints
    const J = (s) => { const g = (r, full) => clamp(angle(R.by[r]) / full, 0, 1.1); return { Arm: g(s + 'Arm', 2), Fore: g(s + 'Fore', 2.1), Hand: g(s + 'Hand', 1), Thigh: g(s + 'Thigh', 1.6), Shin: g(s + 'Shin', 2), Foot: g(s + 'Foot', 0.7), spine: g('spine', 0.8) }; }, j = { L: J('L'), R: J('R') };
    // effort: a limb that is moving fast is working harder than one at rest
    const was = R.was || {}; R.effort = R.effort || { L: {}, R: {} };
    ['L', 'R'].forEach(s => Object.keys(j[s]).forEach(k => { const d = was[s] ? Math.abs(j[s][k] - was[s][k]) : 0; R.effort[s][k] = Math.max((R.effort[s][k] || 0) * 0.86, Math.min(0.55, d * 7)); }));
    R.was = j;
    R.mus.forEach(m => { const e = R.effort[m.s], load = {}; Object.keys(j[m.s]).forEach(k => { load[k] = clamp(j[m.s][k] + e[k], 0, 1.25); }); m.on = m.drive(load); });
    let hands = '';
    const gripped = { L: 0, R: 0 };
    (R.fingers || []).forEach(f => {
      if (f.bone.userData.fk && Object.values(f.bone.userData.fk).some(v => Math.abs(v) > 0.01)) return; // posed by hand
      const want = R.B['hand' + f.side], set = HANDS[want], i = ORDER.indexOf(f.name);
      const curl = set ? set[i] : clamp(0.55 * Math.max(0, j[f.side].Fore - 0.15) + R.effort[f.side].Arm * 0.5 + R.effort[f.side].Fore * 0.5, 0, 0.75) * (i ? 0.75 + 0.1 * i : 0.5);
      f.now = f.now === undefined || set ? curl : f.now + (curl - f.now) * 0.25;
      const turn = f.now * (f.name === 'Thumb' ? 0.55 : [1.05, 1.5, 1.0][f.k]), rest = f.bone.userData.rest;
      f.bone.quaternion.setFromAxisAngle(f.axis, turn); if (rest) f.bone.quaternion.premultiply(rest);
      hands += turn.toFixed(2);
      const squeeze = Math.max(0, f.now);
      if (f.knuckle) f.knuckle.scale.setScalar(f.size * (1 + (f.k ? 0 : 0.06) * squeeze));
      if (f.pad) f.pad.scale.set(f.padSize.x * (1 + 0.28 * squeeze), f.padSize.y, f.padSize.z * (1 + 0.28 * squeeze));
      gripped[f.side] = Math.max(gripped[f.side], squeeze);
    });
    R.mus.forEach(m => { if (m.name === 'Forearm') m.on = Math.max(m.on, gripped[m.s] * 0.85); });
    const key = hands + R.mus.map(m => m.on.toFixed(3)).join() + R.soft.map(s => s.d.map(c => c.toFixed(4)).join()).join() + breath.toFixed(3);
    if (!force && key === R.last) return false;
    R.last = key;
    const at = R.mesh.geometry.attributes, A = at.position.array, { pos, nor } = R.M;
    A.set(pos);
    R.mus.forEach(({ id, w, on, rise }) => { if (on < 0.01) return; for (let i = 0; i < id.length; i++) { const o = id[i] * 3, k = w[i] * on * rise; A[o] += nor[o] * k; A[o + 1] += nor[o + 1] * k; A[o + 2] += nor[o + 2] * k; } });
    R.soft.forEach(({ id, w, d }) => { if (Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) < 1e-4) return; for (let i = 0; i < id.length; i++) { const o = id[i] * 3; A[o] += d[0] * w[i]; A[o + 1] += d[1] * w[i]; A[o + 2] += d[2] * w[i]; } });
    if (breath) R.breath.forEach(({ id, w }, q) => { const k = breath * (q ? 0.03 : 0.045); for (let i = 0; i < id.length; i++) { const o = id[i] * 3; A[o] += nor[o] * k * w[i]; A[o + 1] += nor[o + 1] * k * w[i]; A[o + 2] += nor[o + 2] * k * w[i]; } });
    at.position.needsUpdate = true;
    if (at.tangent) R.mesh.geometry.deleteAttribute('tangent');
    R.parts.forEach(({ mesh, v, out }) => { if (!v) return; const g = mesh.geometry, p = g.attributes.position.array; for (let i = 0; i < v.length; i++) { const [a, b, t] = v[i], x = a * 3, y = b * 3, o = i * 3; for (let q = 0; q < 3; q++) p[o + q] = A[x + q] + (A[y + q] - A[x + q]) * t + (nor[x + q] + (nor[y + q] - nor[x + q]) * t) * out[i]; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); });
    if (R.fuzz) { const { mesh, of, off } = R.fuzz, p = mesh.geometry.attributes.position, N = mesh.geometry.attributes.normal; for (let i = 0; i < of.length; i++) for (let q = 0; q < 3; q++) { p.array[i * 3 + q] = A[of[i] * 3 + q] + off[i * 3 + q]; N.array[i * 3 + q] = nor[of[i] * 3 + q]; } p.needsUpdate = N.needsUpdate = true; }
    return true;
  }
  const calm = (R) => R.soft.forEach(s => { s.x = null; s.d = [0, 0, 0]; });
  // Springs in the room: the soft part stays where it was for a moment, and the bone pulls it along
  function step(R, dt, t, amount) {
    const T3 = three(), v = new T3.Vector3(), inv = new T3.Matrix4(), k = (amount === undefined ? R.B.soft : amount) / 100;
    let energy = 0;
    if (R.cloth) {
      R.cloth.uClock.value = t;
      R.fig.updateMatrixWorld(true);
      const back = new T3.Matrix3().setFromMatrix4(inv.copy(R.fig.matrixWorld).invert()), size = R.fig.matrixWorld.getMaxScaleOnAxis() || 1;
      R.cloth.uBlow.value.set(1, 0.08, 0.25).applyMatrix3(back).normalize().multiplyScalar((window.StudioWind || 0) * 0.55);
      // the cloth follows the hips a moment late, so walking and turning swing it
      const hip = R.by.hips.getWorldPosition(new T3.Vector3());
      if (!R.lag || R.lag.distanceTo(hip) > size * 6) { R.lag = hip.clone(); R.lagV = new T3.Vector3(); }
      if (dt) { const N2 = Math.max(1, Math.ceil(dt * 60)), h2 = dt / N2; for (let i = 0; i < N2; i++) { R.lagV.addScaledVector(hip.clone().sub(R.lag), 60 * h2).multiplyScalar(Math.max(0, 1 - 7 * h2)); R.lag.addScaledVector(R.lagV, h2); } }
      const trail = R.lag.clone().sub(hip).applyMatrix3(back);
      R.cloth.uSway.value.copy(trail.clampLength(0, 0.4));
      energy = Math.max(energy, R.cloth.uSway.value.length() * size * 0.2);
    }
    R.soft.forEach(s => {
      v.set(s.p[0] - s.rest[0], s.p[1] - s.rest[1], s.p[2] - s.rest[2]).applyMatrix4(s.bone.matrixWorld);
      const go = [v.x, v.y, v.z], size = s.bone.matrixWorld.getMaxScaleOnAxis();
      if (!s.x || Math.hypot(go[0] - s.x[0], go[1] - s.x[1], go[2] - s.x[2]) > size * 6) { s.x = go; s.v = [0, 0, 0]; s.was = go; s.d = [0, 0, 0]; return; }
      if (!dt) return;
      const N = Math.max(1, Math.ceil(dt * 120)), h = dt / N, loose = s.k * k, K = 420 - 300 * Math.min(1, loose), D = 2 * Math.sqrt(K) * mix(0.75, 0.24, Math.min(1, loose));
      for (let i = 1; i <= N; i++) for (let a = 0; a < 3; a++) { const g = mix(s.was[a], go[a], i / N), gv = (go[a] - s.was[a]) / dt; s.v[a] += (K * (g - s.x[a]) + D * (gv * 0.55 - s.v[a])) * h; s.x[a] += s.v[a] * h; }
      s.was = go;
      const lim = s.r * 0.3 * Math.min(1, loose * 1.6), d = v.set(s.x[0] - go[0], s.x[1] - go[1], s.x[2] - go[2]).applyMatrix3(new T3.Matrix3().setFromMatrix4(inv.copy(s.bone.matrixWorld).invert())), l = d.length(), q = l > 1e-7 ? lim * Math.tanh(l / Math.max(1e-6, lim)) / l : 0;
      s.d = [d.x * q, d.y * q, d.z * q]; energy = Math.max(energy, l);
    });
    return energy;
  }
  // The bottom of the head's neck stays on the shoulders while the head turns
  function neck(R, h) {
    const T3 = three(), M = new T3.Matrix4(), I = new T3.Matrix4(), rest = (r) => new T3.Matrix4().makeTranslation(-R.at[r][0], -R.at[r][1], -R.at[r][2]);
    const toChest = rest('chest'), offH = rest('head').invert(); let last = '';
    const read = () => { M.copy(offH).multiply(I.copy(R.by.head.matrixWorld).invert()).multiply(R.by.chest.matrixWorld).multiply(toChest); return M.elements.map(c => c.toFixed(4)).join(); };
    h.neck = (A, S) => { const m = M.elements; for (let i = 0; i < S.info.length; i++) { const o = i * 3, y = S.raw[o + 1]; if (y > -0.95) continue; const w = sm(-0.95, -1.6, y) * sm(0.95, 0.35, S.raw[o + 2] + (y + 1.5) * 0.9), x = A[o], b = A[o + 1], z = A[o + 2]; if (!w) continue; A[o] += (m[0] * x + m[4] * b + m[8] * z + m[12] - x) * w; A[o + 1] += (m[1] * x + m[5] * b + m[9] * z + m[13] - b) * w; A[o + 2] += (m[2] * x + m[6] * b + m[10] * z + m[14] - z) * w; } };
    h.neckMoved = () => { const k = read(); if (k === last) return false; last = k; return true; };
    h.neckMoved();
  }
  // Where a hand holds things: origin in the fist, +Y through it, +Z away from the palm
  function grip(R, side) { const T3 = three(), { P } = R, s = side === 'L' ? 1 : -1, c = add(add(P.W, P.a, 0.86), P.n, 0.2), y = new T3.Vector3(0, 0, 1), z = new T3.Vector3(P.n[0] * s, P.n[1], P.n[2]), x = y.clone().cross(z); return new T3.Matrix4().makeBasis(x, y, z).setPosition(c[0] * s, c[1], c[2]); }
  // Where the front (or back) of the body is at a height, clothes included
  function front(R, y, s = 1) { let z = 2.4; for (let i = 0; i < 40; i++) { const d = R.form(0, y, z * s); z -= d * 0.8; if (Math.abs(d) < 0.002) break; } return s * (z + (y < -1.9 ? 0.07 : 0)); }
  const dispose = (R) => { R.fig.traverse(o => { if (o.isSkinnedMesh) { o.geometry.dispose(); o.material.dispose(); } }); R.skeleton.dispose(); };
  return { HANDS, TYPES, BASE, SLIDERS, SHAPES, TOPS, BOTTOMS, SHOES, FOR, make, update, step, calm, neck, grip, front, dispose };
})();
