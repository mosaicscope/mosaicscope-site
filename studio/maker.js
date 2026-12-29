/* The maker: gun-themed props and other props built from designs crossed with editions, beard shapes
   crossed with textures, and tattoo motifs crossed with ink styles. Props are display models for
   scenes. Every item has a name, and the name is all that is needed to build it again. */
window.StudioMaker = (function () {
  'use strict';
  const TAU = Math.PI * 2, S = Math.sin, C = Math.cos;
  const n = (k, fn) => { for (let i = 0; i < k; i++) fn(i, k > 1 ? i / (k - 1) : 0); };
  /* ---------------- PROPS. Primitives are setkit's: B box, C cylinder, O ball, T tube, R ring, A group */
  // A barrel or rod lying along x, from x to x+L
  const rod = (o, x, y, z, L, r, m, seg = 16) => o.T([[x, y, z], [x + L, y, z]], r, ...m, seg);
  const feet = (o, w, m, h) => { o.B(0, 0, 0, w * 2 + 0.07, 0.022, 0.13, ...m, 0.008); [-1, 1].forEach(s => o.B(s * w, 0.018, 0, 0.018, h - 0.018, 0.018, ...m)); };
  const grip = (o, x, y, m, h = 0.12) => o.T([[x - 0.035, y - h, 0], [x, y, 0]], 0.024, ...m);
  const guard = (o, x, y, m) => o.R(x, y, 0, 0.026, 0.005, ...m, 'z');
  const GUNS = {
    'Display pistol': (o, p, q, e) => { feet(o, 0.07, q, 0.2); o.B(0.02, 0.19, 0, 0.26 * e.len, 0.055, 0.035, ...p, 0.008); rod(o, 0.14 * e.len, 0.215, 0, 0.04, 0.012, q); grip(o, -0.06, 0.2, q); guard(o, -0.02, 0.17, p); },
    'Revolver prop': (o, p, q, e) => { feet(o, 0.08, q, 0.2); rod(o, 0.03, 0.22, 0, 0.19 * e.len, 0.014, p); rod(o, -0.045, 0.2, 0, 0.08, 0.036, p, 6); o.B(-0.06, 0.2, 0, 0.11, 0.045, 0.026, ...p); grip(o, -0.09, 0.19, q, 0.11); guard(o, -0.035, 0.158, p); },
    'Flintlock prop': (o, p, q, e) => { feet(o, 0.09, p, 0.19); o.T([[-0.14, 0.11, 0], [-0.07, 0.19, 0], [0.14 * e.len, 0.2, 0]], 0.022, ...q); rod(o, -0.04, 0.227, 0, 0.26 * e.len, 0.013, p); o.B(-0.05, 0.23, 0, 0.022, 0.05, 0.012, ...p); o.O(-0.145, 0.11, 0, 0.028, 0.028, 0.028, ...p); guard(o, -0.03, 0.165, p); },
    'Stage rifle': (o, p, q, e) => { feet(o, 0.22, q, 0.185); o.T([[-0.44, 0.15, 0], [-0.26, 0.19, 0]], 0.034, ...q); o.B(-0.14, 0.17, 0, 0.26, 0.06, 0.038, ...p, 0.008); rod(o, -0.02, 0.215, 0, 0.45 * e.len, 0.012, p); o.B(0.08, 0.175, 0, 0.18, 0.035, 0.032, ...q, 0.01); grip(o, -0.2, 0.19, q, 0.1); o.T([[-0.09, 0.19, 0], [-0.07, 0.08, 0]], 0.02, ...p); guard(o, -0.15, 0.15, p); },
    'Pump prop': (o, p, q, e) => { feet(o, 0.2, q, 0.19); o.T([[-0.43, 0.13, 0], [-0.22, 0.2, 0]], 0.032, ...q); o.B(-0.14, 0.18, 0, 0.17, 0.065, 0.042, ...p, 0.01); rod(o, -0.06, 0.228, 0, 0.45 * e.len, 0.015, p); rod(o, -0.06, 0.19, 0, 0.34 * e.len, 0.012, p); rod(o, 0.07, 0.19, 0, 0.12, 0.023, q); guard(o, -0.18, 0.16, p); },
    'Scout rifle': (o, p, q, e) => { [-1, 1].forEach(s => o.T([[0.2, 0.19, 0], [0.25, 0.008, s * 0.09]], 0.007, ...q)); o.T([[-0.34, 0.008, 0], [-0.34, 0.16, 0]], 0.009, ...q); o.T([[-0.44, 0.17, 0], [-0.24, 0.2, 0]], 0.03, ...q); o.B(-0.12, 0.18, 0, 0.27, 0.05, 0.034, ...p, 0.008); rod(o, 0, 0.21, 0, 0.5 * e.len, 0.01, p); rod(o, -0.18, 0.272, 0, 0.2, 0.022, q); [-0.14, -0.02].forEach(x => o.B(x, 0.23, 0, 0.014, 0.025, 0.014, ...p)); grip(o, -0.19, 0.19, q, 0.09); },
    'Ray gun': (o, p, q, e) => { feet(o, 0.07, q, 0.2); o.O(-0.03, 0.21, 0, 0.085, 0.052, 0.052, ...p); rod(o, 0.03, 0.21, 0, 0.14 * e.len, 0.014, q); n(3, i => o.R(0.075 + i * 0.034 * e.len, 0.21, 0, 0.033 - i * 0.006, 0.006, ...p, 'x')); o.O(0.18 * e.len, 0.21, 0, 0.022, 0.022, 0.022, ...e.glow); o.O(-0.05, 0.27, 0, 0.022, 0.022, 0.022, ...e.glow); grip(o, -0.05, 0.19, q, 0.11); },
    'Plasma carbine': (o, p, q, e) => { feet(o, 0.14, q, 0.175); o.B(-0.05, 0.16, 0, 0.3, 0.09, 0.06, ...p, 0.025); rod(o, 0.09, 0.22, 0, 0.2 * e.len, 0.028, q); n(4, i => o.R(0.13 + i * 0.045 * e.len, 0.22, 0, 0.033, 0.006, ...e.glow, 'x')); n(3, i => o.B(-0.14 + i * 0.07, 0.25, 0, 0.035, 0.018, 0.05, ...e.glow)); grip(o, -0.1, 0.17, q, 0.08); o.T([[-0.19, 0.2, 0], [-0.3, 0.18, 0]], 0.03, ...p); },
    'Water blaster': (o, p, q, e) => { feet(o, 0.09, q, 0.18); o.B(0, 0.17, 0, 0.26, 0.075, 0.055, ...p, 0.03); rod(o, 0.12, 0.21, 0, 0.1 * e.len, 0.019, q); o.C(-0.03, 0.24, 0, 0.05, 0.05, 0.11, ...e.glow); o.C(-0.03, 0.35, 0, 0.022, 0.022, 0.025, ...q); grip(o, -0.07, 0.18, q, 0.1); guard(o, -0.02, 0.145, q); },
    'Foam dart blaster': (o, p, q, e) => { feet(o, 0.1, q, 0.18); o.B(-0.02, 0.17, 0, 0.27, 0.085, 0.06, ...p, 0.02); o.B(0.13, 0.19, 0, 0.07, 0.05, 0.05, ...q, 0.012); rod(o, 0.15, 0.215, 0, 0.09 * e.len, 0.014, q); o.B(0.02, 0.085, 0, 0.055, 0.09, 0.038, ...q, 0.01); grip(o, -0.1, 0.18, q, 0.1); n(3, i => o.O(-0.09 + i * 0.05, 0.215, 0.033, 0.012, 0.012, 0.006, ...e.glow)); },
    'Deck cannon': (o, p, q, e) => { [-1, 1].forEach(s => { o.R(0.05, 0.11, s * 0.13, 0.095, 0.015, ...q, 'z'); n(6, i => o.T([[0.05, 0.11, s * 0.13], [0.05 + C(i / 6 * TAU) * 0.09, 0.11 + S(i / 6 * TAU) * 0.09, s * 0.13]], 0.008, ...q)); }); o.B(-0.08, 0.08, 0, 0.34, 0.07, 0.19, ...q, 0.01); o.T([[-0.2, 0.19, 0], [0.34 * e.len, 0.24, 0]], 0.065, ...p); o.O(-0.22, 0.188, 0, 0.05, 0.05, 0.05, ...p); o.R(0.33 * e.len, 0.239, 0, 0.065, 0.012, ...p, 'x'); },
    'Blunderbuss prop': (o, p, q, e) => { feet(o, 0.14, p, 0.19); o.T([[-0.33, 0.11, 0], [-0.17, 0.19, 0], [0.04, 0.2, 0]], 0.03, ...q); rod(o, -0.08, 0.228, 0, 0.27 * e.len, 0.018, p); n(4, i => o.R(0.19 * e.len + i * 0.016 - 0.02, 0.228, 0, 0.024 + i * 0.009, 0.007, ...p, 'x')); guard(o, -0.12, 0.165, p); },
    'Ammo can': (o, p, q, e) => { const w = 0.24 * e.len; o.B(0, 0, 0, w, 0.16, 0.12, ...p, 0.01); o.B(0, 0.16, 0, w + 0.012, 0.035, 0.132, ...p, 0.008); o.T([[-0.05, 0.19, 0], [-0.04, 0.23, 0], [0.04, 0.23, 0], [0.05, 0.19, 0]], 0.008, ...q); o.B(w / 2 + 0.004, 0.11, 0, 0.012, 0.07, 0.04, ...q); o.B(0, 0.06, 0.062, w * 0.7, 0.045, 0.004, ...e.glow); },
    'Shell stand': (o, p, q, e) => { const k = 3 + Math.round(e.len * 3); o.B(0, 0, 0, k * 0.065 + 0.03, 0.05, 0.11, ...q, 0.01); n(k, i => { const x = (i - (k - 1) / 2) * 0.065, h = 0.07 + 0.035 * S(i / (k - 1) * Math.PI); o.C(x, 0.05, 0, 0.022, 0.022, h, ...p); o.C(x, 0.05 + h, 0, 0.022, 0.002, 0.05, ...e.glow); }); },
    'Holster stand': (o, p, q, e) => { o.C(0, 0, 0, 0.12, 0.11, 0.025, ...q); o.C(0, 0.02, 0, 0.014, 0.014, 0.22 * e.len, ...q); const h = 0.22 * e.len; o.B(0, h, 0, 0.09, 0.16, 0.05, ...p, 0.02); o.B(0.01, h + 0.15, 0, 0.05, 0.07, 0.03, ...q, 0.01); o.B(0, h + 0.1, 0.028, 0.094, 0.022, 0.006, ...e.glow); },
    'Gun-rack display': (o, p, q, e) => { const k = 3 + Math.round(e.len * 2), w = k * 0.14; [-1, 1].forEach(s => o.B(s * w / 2, 0, 0, 0.05, 0.75, 0.16, ...q, 0.008)); [0.08, 0.5].forEach(y => o.B(0, y, 0, w, 0.04, 0.05, ...q)); n(k, i => { const x = (i - (k - 1) / 2) * 0.13; o.B(x, 0.11, 0.05, 0.05, 0.22, 0.04, ...e.wood, 0.012); o.B(x, 0.32, 0.05, 0.036, 0.13, 0.03, ...p); o.C(x, 0.44, 0.05, 0.011, 0.011, 0.28, ...p); }); },
    'Range target': (o, p, q, e) => { const r = 0.16 + 0.08 * e.len; [-1, 1].forEach(s => o.T([[s * 0.16, 0.008, 0.14], [0, 0.45, 0]], 0.014, ...q)); o.T([[0, 0.008, -0.2], [0, 0.45, 0]], 0.014, ...q); o.A(0, 0.45 + r * 0.6, 0.02, 0, () => n(4, i => o.R(0, 0, i * 0.003, r * (1 - i * 0.26), r * 0.075, ...(i % 2 ? e.glow : p), 'z'))); o.O(0, 0.45 + r * 0.6, 0.03, r * 0.1, r * 0.1, 0.012, ...e.glow); },
    'Muzzle-brake trophy': (o, p, q, e) => { o.B(0, 0, 0, 0.18, 0.05, 0.14, ...e.wood, 0.01); o.C(0, 0.05, 0, 0.018, 0.018, 0.08, ...q); rod(o, -0.1, 0.16, 0, 0.2 * e.len, 0.032, p); n(3, i => o.R(-0.06 + i * 0.055 * e.len, 0.16, 0, 0.036, 0.007, ...q, 'x')); o.O(0.1 * e.len, 0.16, 0, 0.012, 0.02, 0.02, ...e.glow); },
    'Harpoon launcher': (o, p, q, e) => { feet(o, 0.14, q, 0.175); rod(o, -0.2, 0.19, 0, 0.34, 0.033, p); rod(o, 0.1, 0.19, 0, 0.3 * e.len, 0.007, q); o.T([[0.1 + 0.3 * e.len, 0.19, 0], [0.16 + 0.3 * e.len, 0.19, 0]], 0.02, ...e.glow, 4); o.R(-0.02, 0.19, 0, 0.042, 0.009, ...q, 'x'); grip(o, -0.12, 0.17, q, 0.1); },
    'Confetti cannon': (o, p, q, e) => { o.B(0, 0, 0, 0.22, 0.05, 0.18, ...q, 0.012); o.T([[-0.04, 0.06, 0], [0.06 * e.len, 0.32 * e.len, 0]], 0.055, ...p); o.R(0.06 * e.len, 0.32 * e.len, 0, 0.058, 0.012, ...e.glow, 'y'); n(9, i => o.B(0.06 + S(i * 2.4) * 0.09, 0.34 * e.len + 0.04 + (i % 3) * 0.045, C(i * 2.4) * 0.09, 0.022, 0.006, 0.014, ['#e8477d', '#2bd0c0', '#ffd060'][i % 3], 'g')); }
  };
  const OTHER = {
    'Arcade cabinet': (o, p, q, e) => { o.B(0, 0, 0, 0.34 * e.len, 0.55, 0.3, ...p, 0.02); o.B(0, 0.55, -0.04, 0.34 * e.len, 0.32, 0.22, ...p, 0.02); o.B(0, 0.6, 0.075, 0.27 * e.len, 0.22, 0.012, ...e.glow); o.B(0, 0.87, -0.02, 0.36 * e.len, 0.1, 0.26, ...q, 0.02); o.B(0, 0.52, 0.13, 0.32 * e.len, 0.035, 0.13, ...q, 0.01); [-0.06, 0.04, 0.09].forEach(x => o.O(x, 0.565, 0.15, 0.018, 0.012, 0.018, ...e.glow)); },
    Jukebox: (o, p, q, e) => { const w = 0.5 * e.len; o.B(0, 0, 0, w, 0.65, 0.3, ...p, 0.04); o.O(0, 0.645, 0, w / 2 - 0.012, 0.2, 0.148, ...p); o.A(0, 0.65, 0, 0, () => o.T([[-w / 2 + 0.03, 0, 0], [-w / 3, 0.16, 0], [0, 0.22, 0], [w / 3, 0.16, 0], [w / 2 - 0.03, 0, 0]], 0.035, ...q)); o.B(0, 0.1, 0.152, w * 0.7, 0.25, 0.01, ...q); o.B(0, 0.44, 0.152, w * 0.7, 0.17, 0.01, ...e.glow); },
    'Vending machine': (o, p, q, e) => { const w = 0.5 * e.len; o.B(0, 0, 0, w, 1.1, 0.34, ...p, 0.02); o.B(-w * 0.12, 0.32, 0.172, w * 0.62, 0.7, 0.008, '#1c2430', 'g'); n(12, i => o.C(-w * 0.32 + (i % 3) * w * 0.2, 0.4 + (i / 3 | 0) * 0.16, 0.19, 0.022, 0.022, 0.08, ...(i % 2 ? e.glow : q))); o.B(w * 0.34, 0.55, 0.172, w * 0.18, 0.25, 0.012, ...q); o.B(-w * 0.12, 0.1, 0.172, w * 0.55, 0.1, 0.012, '#101216', 'm'); },
    Beehive: (o, p, q, e) => { n(3, i => o.B((i - 1) * 0.17, 0, 0, 0.035, 0.12, 0.035, ...e.wood)); o.B(0, 0.12, 0, 0.42, 0.03, 0.3, ...e.wood); n(3 + Math.round(e.len), i => o.C(0, 0.15 + i * 0.09, 0, 0.17 - i * 0.022, 0.16 - i * 0.022, 0.092, ...(i % 2 ? q : p), 24)); o.O(0, 0.2, 0.17, 0.035, 0.025, 0.012, '#1a1208', 'm'); },
    Easel: (o, p, q, e) => { [-1, 1].forEach(s => o.T([[s * 0.28, 0.01, 0.1], [0, 1.1 * e.len, 0]], 0.018, ...e.wood)); o.T([[0, 0.01, -0.35], [0, 1.1 * e.len, 0]], 0.018, ...e.wood); o.B(0, 0.36, 0.1, 0.5, 0.025, 0.05, ...e.wood); o.B(0, 0.39, 0.09, 0.44, 0.34, 0.022, '#f2ede0', 'm'); o.O(-0.08, 0.6, 0.104, 0.07, 0.07, 0.004, ...p); o.B(0.06, 0.42, 0.102, 0.2, 0.11, 0.004, ...q); o.O(0.12, 0.64, 0.104, 0.03, 0.03, 0.004, ...e.glow); },
    'Lava lamp': (o, p, q, e) => { const h = 0.3 * e.len; o.C(0, 0, 0, 0.11, 0.065, 0.13, ...p); o.C(0, 0.13, 0, 0.065, 0.04, h, '#cfe8ff', 'g'); n(4, i => o.O(S(i * 2) * 0.015, 0.17 + i * h / 5, C(i * 2) * 0.012 + 0.05 - i * 0.006, 0.026 - i * 0.003, 0.034, 0.022, ...e.glow)); o.C(0, 0.13 + h, 0, 0.042, 0.02, 0.07, ...p); },
    Gramophone: (o, p, q, e) => { o.B(0, 0, 0, 0.3, 0.12, 0.3, ...e.wood, 0.015); o.C(0, 0.12, 0, 0.12, 0.12, 0.015, '#14151a', 'g', 32); o.C(0, 0.135, 0, 0.03, 0.03, 0.006, ...e.glow); o.T([[0.12, 0.13, -0.11], [0.14, 0.3, -0.11], [0.04, 0.38, -0.05]], 0.016, ...p); n(5, i => o.R(0.04 - i * 0.03 * e.len, 0.38 + i * 0.026, -0.05 + i * 0.02, 0.025 + i * i * 0.007, 0.012, ...(i < 4 ? p : q), 'z')); },
    Snowman: (o, p, q, e) => { o.O(0, 0.2, 0, 0.21, 0.2, 0.21, '#eef4ff', 'm'); o.O(0, 0.48, 0, 0.14, 0.14, 0.14, '#eef4ff', 'm'); o.O(0, 0.69, 0, 0.1, 0.1, 0.1, '#eef4ff', 'm'); [-0.035, 0.035].forEach(x => o.O(x, 0.72, 0.09, 0.012, 0.012, 0.012, '#111111', 'm')); o.T([[0, 0.69, 0.09], [0, 0.68, 0.17]], 0.012, '#e8862c', 'm'); o.R(0, 0.6, 0, 0.09, 0.022, ...p, 'y'); o.C(0, 0.77, 0, 0.11, 0.11, 0.012, ...q); o.C(0, 0.78, 0, 0.065, 0.065, 0.11 * e.len, ...q); },
    Pinata: (o, p, q, e) => { o.C(0, 0, 0, 0.16, 0.15, 0.03, ...q); o.T([[0, 0.02, -0.12], [0, 0.66, -0.12], [0, 0.66, 0], [0, 0.55, 0]], 0.012, ...q); o.O(0, 0.38, 0, 0.13, 0.13, 0.13, ...p); n(6, i => { const a = i / 6 * TAU; o.T([[C(a) * 0.11, 0.38 + S(a) * 0.11, 0], [C(a) * 0.23 * e.len, 0.38 + S(a) * 0.23 * e.len, 0]], 0.028, ...(i % 2 ? e.glow : p), 6); }); },
    'Fortune wheel': (o, p, q, e) => { [-1, 1].forEach(s => o.T([[s * 0.24, 0.01, 0], [0, 0.55, -0.04]], 0.022, ...e.wood)); o.A(0, 0.55, 0, 0, () => { const r = 0.24 * e.len; o.R(0, 0, 0, r, 0.02, ...p, 'z'); n(10, i => { const a = i / 10 * TAU; o.T([[0, 0, 0], [C(a) * r, S(a) * r, 0]], 0.008, ...(i % 2 ? e.glow : q)); o.O(C(a) * r, S(a) * r, 0.025, 0.012, 0.012, 0.012, ...q); }); o.O(0, 0, 0.02, 0.045, 0.045, 0.03, ...q); o.B(0, r + 0.015, 0.03, 0.03, 0.06, 0.012, ...e.glow); }); },
    'Cake stand': (o, p, q, e) => { o.C(0, 0, 0, 0.1, 0.03, 0.04, ...p); o.C(0, 0.03, 0, 0.02, 0.02, 0.08, ...p); o.C(0, 0.11, 0, 0.2, 0.2, 0.015, ...p, 32); let y = 0.125; n(1 + Math.round(e.len * 2), i => { const r = 0.16 - i * 0.042; o.C(0, y, 0, r, r, 0.08, ...(i % 2 ? e.glow : q), 32); o.R(0, y + 0.08, 0, r - 0.008, 0.01, '#fff4e8', 'm', 'y'); y += 0.085; }); o.C(0, y, 0, 0.008, 0.008, 0.06, '#f6e7c8', 'm'); o.O(0, y + 0.075, 0, 0.011, 0.018, 0.011, '#ffb030', 'L'); },
    Aquarium: (o, p, q, e) => { const w = 0.55 * e.len; o.B(0, 0, 0, w + 0.04, 0.06, 0.24, ...q, 0.01); o.B(0, 0.06, -0.095, w, 0.28, 0.008, '#3a86b8', 'g'); [-1, 1].forEach(s => [-1, 1].forEach(t => o.B(s * w / 2, 0.06, t * 0.1, 0.014, 0.29, 0.014, ...p))); [-1, 1].forEach(t => o.B(0, 0.34, t * 0.1, w, 0.018, 0.018, ...p)); o.B(0, 0.06, 0, w - 0.02, 0.025, 0.18, '#d8b878', 'c'); n(4, i => { const x = -w * 0.32 + i * w * 0.21, y = 0.14 + (i % 2) * 0.09; o.O(x, y, 0.01, 0.035, 0.022, 0.012, ...(i % 2 ? e.glow : p)); o.B(x - 0.042, y - 0.015, 0.01, 0.022, 0.03, 0.004, ...e.glow); }); n(3, i => o.T([[w * (i - 1) * 0.3, 0.08, -0.05], [w * (i - 1) * 0.3 + 0.02, 0.17, -0.04], [w * (i - 1) * 0.3 - 0.01, 0.26, -0.05]], 0.008, '#3f8a4a', 'm')); },
    'Ship wheel': (o, p, q, e) => { o.B(0, 0, 0, 0.22, 0.05, 0.18, ...e.wood, 0.01); o.C(0, 0.04, 0, 0.04, 0.03, 0.4, ...e.wood); o.A(0, 0.46, 0.04, 0, () => { const r = 0.17 * e.len; o.R(0, 0, 0, r, 0.024, ...p, 'z'); n(8, i => { const a = i / 8 * TAU; o.T([[0, 0, 0], [C(a) * r * 1.35, S(a) * r * 1.35, 0]], 0.011, ...e.wood); o.O(C(a) * r * 1.4, S(a) * r * 1.4, 0, 0.018, 0.018, 0.018, ...q); }); o.O(0, 0, 0.01, 0.04, 0.04, 0.035, ...q); }); },
    Hourglass: (o, p, q, e) => { const h = 0.32 * e.len; [0, h].forEach(y => o.C(0, y, 0, 0.11, 0.11, 0.028, ...p, 24)); n(3, i => { const a = i / 3 * TAU; o.C(C(a) * 0.085, 0.02, S(a) * 0.085, 0.009, 0.009, h, ...p); }); o.C(0, 0.028, 0, 0.065, 0.008, h / 2 - 0.02, '#d8ecff', 'g'); o.C(0, h / 2, 0, 0.008, 0.065, h / 2 - 0.005, '#d8ecff', 'g'); o.C(0, 0.03, 0, 0.055, 0.012, h * 0.16, ...e.glow); o.O(0, h / 2, 0, 0.014, 0.014, 0.014, ...q); },
    'Rocket model': (o, p, q, e) => { o.C(0, 0, 0, 0.13, 0.13, 0.02, ...q); n(3, i => { const a = i / 3 * TAU; o.T([[C(a) * 0.12, 0.025, S(a) * 0.12], [C(a) * 0.05, 0.19, S(a) * 0.05]], 0.018, ...q); }); const h = 0.32 * e.len; o.C(0, 0.09, 0, 0.065, 0.065, h, ...p); o.C(0, 0.09 + h, 0, 0.065, 0.004, 0.14, ...q); o.R(0, 0.09 + h * 0.65, 0.064, 0.022, 0.006, ...q, 'z'); o.O(0, 0.09 + h * 0.65, 0.055, 0.02, 0.02, 0.012, ...e.glow); },
    Scarecrow: (o, p, q, e) => { o.C(0, 0, 0, 0.022, 0.022, 0.75, ...e.wood); o.T([[-0.3 * e.len, 0.55, 0], [0.3 * e.len, 0.55, 0]], 0.02, ...e.wood); o.B(0, 0.33, 0, 0.19, 0.27, 0.09, ...p, 0.03); [-1, 1].forEach(s => o.T([[s * 0.09, 0.55, 0], [s * 0.26 * e.len, 0.55, 0]], 0.038, ...p)); o.O(0, 0.7, 0, 0.085, 0.095, 0.085, '#d8b878', 'f'); o.C(0, 0.77, 0, 0.14, 0.14, 0.012, ...q); o.C(0, 0.78, 0, 0.075, 0.04, 0.09, ...q); [-0.03, 0.03].forEach(x => o.O(x, 0.71, 0.078, 0.012, 0.012, 0.012, '#111111', 'm')); },
    Lighthouse: (o, p, q, e) => { o.K(0, 0.04, 0, 0.17, '#7a746a', 3); const h = 0.45 * e.len; n(5, i => o.C(0, 0.09 + i * h / 5, 0, 0.1 - i * 0.009, 0.091 - i * 0.009, h / 5, ...(i % 2 ? q : p), 24)); o.C(0, 0.09 + h, 0, 0.085, 0.085, 0.018, ...q); o.C(0, 0.105 + h, 0, 0.043, 0.043, 0.075, '#ffe27a', 'L'); o.C(0, 0.18 + h, 0, 0.065, 0.004, 0.07, ...p); },
    'Bird house': (o, p, q, e) => { o.C(0, 0, 0, 0.09, 0.08, 0.025, ...e.wood); o.C(0, 0.02, 0, 0.018, 0.018, 0.55 * e.len, ...e.wood); const y = 0.55 * e.len; o.B(0, y, 0, 0.19, 0.19, 0.17, ...p, 0.01); [-1, 1].forEach(s => o.T([[0, y + 0.29, 0], [s * 0.14, y + 0.18, 0]], 0.022, ...q)); o.B(0, y + 0.19, 0, 0.1, 0.06, 0.168, ...p); o.O(0, y + 0.12, 0.087, 0.032, 0.032, 0.006, '#140e08', 'm'); o.T([[0, y + 0.06, 0.08], [0, y + 0.06, 0.13]], 0.007, ...q); },
    'Camp stove': (o, p, q, e) => { [-1, 1].forEach(s => [-1, 1].forEach(t => o.T([[s * 0.15, 0.008, t * 0.1], [s * 0.11, 0.2, t * 0.07]], 0.011, ...q))); o.B(0, 0.2, 0, 0.32, 0.08, 0.21, ...p, 0.015); [-0.075, 0.075].forEach(x => o.R(x, 0.29, 0, 0.048, 0.007, ...q, 'y')); o.C(-0.075, 0.29, 0, 0.065, 0.065, 0.075 * e.len, ...e.glow); o.T([[-0.075, 0.33, 0.06], [-0.075, 0.33, 0.14]], 0.009, ...q); [-0.06, 0.06].forEach(x => o.O(x, 0.24, 0.11, 0.018, 0.018, 0.01, ...q)); }
  };
  // [name, main colour, second colour, main material, second material, glow colour]
  const COLOURS = [['Gunmetal', '#4a4f58', '#2a2c31', 's', 'm', '#ff7a30'], ['Gilded', '#e0b04a', '#5a3820', 'M', 'w', '#8c1f2c'], ['Chrome', '#cfd6e0', '#1f2228', 'M', 'm', '#30c8ff'], ['Walnut', '#7a4a2a', '#c8a04a', 'w', 'M', '#f2e2c0'], ['Desert', '#c2a878', '#6b5a3e', 'm', 'm', '#8a3a1a'],
    ['Forest', '#4f6a42', '#2c3326', 'm', 'm', '#d8c060'], ['Arctic', '#e8eef4', '#7a8a9a', 'm', 's', '#2b9ad0'], ['Midnight', '#1c2440', '#8a94b0', 'g', 's', '#7a5cff'], ['Candy', '#e8477d', '#f6e7c8', 'g', 'g', '#35d0c0'], ['Neon', '#20242e', '#2bf0d0', 'g', 'g', '#ff3cac'],
    ['Copper', '#b8703a', '#3a2a22', 'M', 'm', '#40e0a0'], ['Scarlet', '#a8252c', '#1a1416', 'g', 'm', '#ffd060'], ['Ivory', '#ece2cc', '#8a6a3a', 'g', 'M', '#2f6a9a'], ['Toxic', '#8ac820', '#23261a', 'g', 'm', '#f8ff40'], ['Royal', '#4a2a7a', '#d8b04a', 'g', 'M', '#ff5a7a'], ['Rusted', '#8a4a28', '#4a3a30', 'c', 'c', '#b8c0a0'],
    ['Ocean', '#1f7a8a', '#e8e0d0', 'g', 'm', '#ff8a50'], ['Onyx', '#14151a', '#b8bcc8', 'g', 'M', '#ff2a2a'], ['Sunburst', '#f08a20', '#2a1a40', 'g', 'm', '#40b0ff'], ['Mint', '#9ae0c0', '#3a5a50', 'm', 's', '#e8477d']];
  const SIZES = [1, 0.8, 1.22], EDITION = (k) => ({ c: COLOURS[k % COLOURS.length], len: SIZES[Math.floor(k / COLOURS.length) % SIZES.length], tag: COLOURS[k % COLOURS.length][0] + ['', ' compact', ' long'][Math.floor(k / COLOURS.length) % SIZES.length] });
  const SETS = { gun: { map: GUNS, total: 400 }, prop: { map: OTHER, total: 299 } };
  // The i-th item of a set: designs take turns, so neighbours are never the same design
  const propName = (set, i) => { const keys = Object.keys(SETS[set].map), e = EDITION(Math.floor(i / keys.length)); return keys[i % keys.length] + ' · ' + e.tag; };
  const props = (set) => Array.from({ length: SETS[set].total }, (_, i) => propName(set, i));
  function spec(name) {
    const m = /^(.+) · (\S+)( compact| long)?$/.exec(name); if (!m) return null;
    const fn = GUNS[m[1]] || OTHER[m[1]], c = COLOURS.find(q => q[0] === m[2]); if (!fn || !c) return null;
    const e = { len: SIZES[m[3] === ' compact' ? 1 : m[3] === ' long' ? 2 : 0], glow: [c[5], 'g'], wood: ['#6b4426', 'w'] };
    return [c[1], (o) => fn(o, [c[1], c[3]], [c[2], c[4]], e)];
  }
  if (window.StudioCatalog) { const was = window.StudioCatalog.spec; window.StudioCatalog.spec = (name) => spec(name) || was(name); }

  /* ---------------- FACIAL HAIR: where it grows × how it grows */
  const inside = (v, a, b) => v > a && v < b;
  // Each shape says whether a point of the face (X across, y up, z forward) has hair
  const jaw = (X, y, z) => y > -1.05 && z > -0.05 && y < (X < 0.52 ? -0.72 + 0.56 * Math.max(0, X - 0.36) : -0.55 + (X - 0.52));
  const chin = (X, y, z, w, top = -0.66, low = -1.1) => X < w && inside(y, low, top) && z > 0.45;
  const lipline = (X, y, z) => X < 0.44 && z > 0.4 && y < -0.42 - 0.12 * X && y > -0.485 - 0.16 * X;
  const ZONES = {
    'Full': (X, y, z) => jaw(X, y, z) || lipline(X, y, z), 'No-moustache': jaw, 'High cheek': (X, y, z) => y > -1.05 && z > -0.05 && y < (X < 0.4 ? -0.7 : -0.24) || lipline(X, y, z), 'Chinstrap': (X, y, z) => jaw(X, y, z) && (y < -0.86 || X > 0.68),
    'Goatee': (X, y, z) => chin(X, y, z, 0.3) || lipline(X, y, z), 'Chin only': (X, y, z) => chin(X, y, z, 0.27, -0.74), 'Soul patch': (X, y, z) => X < 0.1 && inside(y, -0.77, -0.645) && z > 0.5, 'Anchor': (X, y, z) => chin(X, y, z, 0.34, -0.88) || chin(X, y, z, 0.07) || lipline(X, y, z),
    'Circle': (X, y, z) => chin(X, y, z, 0.3, -0.7) || (inside(X, 0.24, 0.38) && inside(y, -0.78, -0.45) && z > 0.4) || lipline(X, y, z), 'Balbo': (X, y, z) => chin(X, y, z, 0.42, -0.74) || chin(X, y, z, 0.08) || lipline(X, y, z), 'Mutton chops': (X, y, z) => X > 0.42 && inside(y, -0.92, X > 0.7 ? -0.1 : -0.36) && inside(z, -0.05, 0.72),
    'Sideburns': (X, y, z) => X > 0.78 && inside(y, -0.42, 0.18) && inside(z, -0.02, 0.34), 'Long sideburns': (X, y, z) => X > 0.7 && inside(y, -0.85, 0.18) && inside(z, -0.02, 0.45), 'Jawline band': (X, y, z) => jaw(X, y, z) && y < -0.8 && y > -0.98, 'Neck beard': (X, y, z) => y > -1.15 && y < -0.9 && z > -0.05
  };
  // [name, hairs, length, thickness, lie flat, hang, curl]
  const GROWS = [['shadow', 5200, 0.018, 0.0038, 0.55, 0.3, 0], ['stubble', 6500, 0.035, 0.0045, 0.5, 0.4, 0], ['heavy stubble', 7000, 0.06, 0.005, 0.5, 0.45, 0], ['boxed', 6500, 0.09, 0.006, 0.6, 0.5, 0.05], ['short', 6200, 0.13, 0.0065, 0.55, 0.55, 0.1], ['tidy', 6000, 0.17, 0.0065, 0.75, 0.7, 0], ['natural', 5400, 0.22, 0.0075, 0.45, 0.6, 0.25], ['bushy', 5600, 0.27, 0.009, 0.25, 0.4, 0.55], ['curly', 5000, 0.25, 0.008, 0.35, 0.5, 1.1], ['coiled', 5600, 0.13, 0.007, 0.2, 0.2, 1.6],
    ['wavy', 4800, 0.34, 0.0075, 0.45, 0.8, 0.7], ['wiry', 2600, 0.2, 0.0045, 0.15, 0.25, 0.4], ['silky', 6400, 0.36, 0.0055, 0.7, 1, 0], ['long', 4600, 0.52, 0.0085, 0.5, 1.1, 0.15], ['wizard', 4600, 0.85, 0.008, 0.55, 1.3, 0.35], ['pointed', 3600, 0.46, 0.008, 0.65, 1.2, 0], ['spiked', 3000, 0.2, 0.009, 0.05, 0, 0], ['swept', 5200, 0.24, 0.007, 0.9, 0.35, 0.1], ['patchy', 1100, 0.07, 0.0055, 0.4, 0.4, 0.2], ['thick', 6800, 0.19, 0.0105, 0.45, 0.6, 0.2]];
  const beardName = (z, g) => z + ', ' + g[0];
  const BEARDS = {}; Object.keys(ZONES).forEach(z => GROWS.forEach(g => { BEARDS[beardName(z, g)] = { zone: ZONES[z], n: Math.round(g[1] * (/Soul|Sideburns$|Chin only/.test(z) ? 0.3 : /Anchor|Goatee|Jawline|Neck|Circle/.test(z) ? 0.55 : 1)), len: g[2], r: g[3], lie: g[4], down: g[5], curl: g[6] }; }));

  /* ---------------- TATTOOS: motifs drawn on a canvas × ink styles */
  const poly = (x, pts, close = true) => { x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); if (close) x.closePath(); };
  const star = (x, k, r, r2, rot = -Math.PI / 2) => poly(x, Array.from({ length: k * 2 }, (_, i) => { const a = rot + i * Math.PI / k, q = i % 2 ? r2 : r; return [C(a) * q, S(a) * q]; }));
  const ring = (x, r, a = 0, b = TAU) => { x.beginPath(); x.arc(0, 0, r, a, b); };
  const around = (x, k, fn) => n(k, i => { x.save(); x.rotate(i / k * TAU); fn(i); x.restore(); });
  const petal = (x, r, w) => { x.beginPath(); x.moveTo(0, -12); x.quadraticCurveTo(w, -r * 0.6, 0, -r); x.quadraticCurveTo(-w, -r * 0.6, 0, -12); };
  const curve = (x, d) => x.stroke(new Path2D(d));
  // Each draws inside -100…100; paint() strokes, and fills when the style is solid
  const MOTIFS = {
    Rose: (x, paint) => { n(5, i => { ring(x, 62 - i * 12, i * 1.9, i * 1.9 + 4.6); x.stroke(); }); around(x, 5, () => { petal(x, 82, 46); paint(); }); curve(x, 'M10 70 Q30 90 62 92 M28 82 q6 -22 30 -16 q-8 22 -30 16'); },
    Mandala: (x, paint) => { [20, 46, 74].forEach(r => { ring(x, r); x.stroke(); }); around(x, 12, () => { petal(x, 74, 15); paint(); x.beginPath(); x.arc(0, -86, 6, 0, TAU); paint(); }); },
    Star: (x, paint) => { star(x, 5, 92, 40); paint(); star(x, 5, 56, 25, Math.PI / 2); x.stroke(); },
    Compass: (x, paint) => { [58, 66].forEach(r => { ring(x, r); x.stroke(); }); star(x, 4, 96, 14); paint(); star(x, 4, 50, 12, -Math.PI / 4); x.stroke(); curve(x, 'M-8 -100 L-8 -116 L8 -100 L8 -116'); },
    Anchor: (x) => { x.beginPath(); x.arc(0, -66, 16, 0, TAU); x.stroke(); curve(x, 'M0 -50 L0 76 M-38 -30 L38 -30 M-66 24 Q-52 80 0 78 Q52 80 66 24 M-66 24 l-12 20 M-66 24 l22 10 M66 24 l12 20 M66 24 l-22 10'); },
    Serpent: (x, paint) => { curve(x, 'M-40 92 C60 80 70 40 0 26 C-70 12 -66 -34 0 -40 C50 -44 52 -74 20 -82'); curve(x, 'M-52 78 C40 66 46 48 -4 38 C-86 22 -84 -48 -2 -54 C30 -57 30 -66 14 -70'); x.beginPath(); x.ellipse(2, -82, 22, 13, -0.3, 0, TAU); paint(); curve(x, 'M-20 -88 l-22 -8 m22 8 l-22 6'); },
    Dagger: (x, paint) => { poly(x, [[0, 98], [-17, 58], [-15, -30], [15, -30], [17, 58]]); paint(); curve(x, 'M0 92 L0 -28'); poly(x, [[-48, -30], [48, -30], [40, -44], [-40, -44]]); paint(); x.strokeRect(-8, -78, 16, 34); x.beginPath(); x.arc(0, -88, 11, 0, TAU); paint(); },
    Heart: (x, paint) => { const p = new Path2D('M0 70 C-100 4 -74 -74 -30 -66 C-12 -62 -2 -48 0 -36 C2 -48 12 -62 30 -66 C74 -74 100 4 0 70 Z'); x.stroke(p); x.save(); x.scale(0.62, 0.62); x.stroke(p); x.restore(); curve(x, 'M-92 8 Q-40 -12 0 4 Q40 20 92 -4 M-92 8 l8 22 M92 -4 l-8 22'); },
    Wave: (x) => { n(4, i => curve(x, 'M-96 ' + (-20 + i * 30) + ' q24 -30 48 0 t48 0 t48 0 t48 0')); curve(x, 'M-20 -30 C-30 -96 56 -100 50 -54 C48 -38 24 -40 28 -56'); },
    Sun: (x, paint) => { ring(x, 40); paint(); around(x, 16, i => { poly(x, [[-6, -50], [0, i % 2 ? -76 : -96], [6, -50]]); paint(); }); curve(x, 'M-18 -8 q6 -6 12 0 M6 -8 q6 -6 12 0 M-14 14 q14 12 28 0'); },
    Moon: (x, paint) => { x.beginPath(); x.arc(0, 0, 80, 0.5, TAU - 0.5, false); x.bezierCurveTo(-20, -40, -20, 40, 70.2, 38.4); paint(); [[52, -16, 16], [78, 10, 9], [40, 18, 7]].forEach(([a, b, r]) => { x.save(); x.translate(a, b); star(x, 4, r, r * 0.3); paint(); x.restore(); }); },
    Butterfly: (x, paint) => { [-1, 1].forEach(s => { x.save(); x.scale(s, 1); const u = new Path2D('M4 -10 C30 -86 104 -76 88 -30 C80 -4 40 -2 4 -6 Z'), l = new Path2D('M4 0 C50 -2 84 24 62 58 C44 84 14 52 4 8 Z'); x.stroke(u); x.stroke(l); x.beginPath(); x.arc(58, -38, 12, 0, TAU); paint(); x.beginPath(); x.arc(40, 30, 9, 0, TAU); paint(); curve(x, 'M3 -34 Q14 -70 34 -84'); x.restore(); }); x.beginPath(); x.ellipse(0, 0, 6, 42, 0, 0, TAU); paint(); },
    Mountain: (x, paint) => { ring(x, 92); x.stroke(); poly(x, [[-86, 34], [-28, -44], [-6, -12], [24, -58], [86, 34]], false); x.stroke(); poly(x, [[10, -37], [24, -58], [40, -35], [30, -40], [22, -30]]); paint(); curve(x, 'M-70 34 L70 34 M-52 50 L52 50 M-30 66 L30 66'); },
    Lightning: (x, paint) => { poly(x, [[14, -98], [-44, 8], [-6, 8], [-24, 98], [48, -22], [8, -22], [40, -98]]); paint(); curve(x, 'M-70 -50 l24 12 M-78 10 h26 M62 40 l20 14 M66 -60 l22 -10'); },
    Tribal: (x, paint) => { [-1, 1].forEach(s => { x.save(); x.scale(s, 1); const p = new Path2D('M2 -96 C56 -70 20 -34 70 -30 C92 -28 98 -52 82 -60 C112 -50 104 -6 66 -6 C30 -6 24 -30 14 -20 C34 4 72 10 84 46 C54 26 30 36 22 30 C40 56 30 82 2 96 C16 56 -4 34 2 0 Z'); x.stroke(p); x.fill(p); x.restore(); }); },
    'Koi fish': (x, paint) => { const p = new Path2D('M0 -88 C44 -70 46 6 8 52 C4 60 -4 60 -8 52 C-46 6 -44 -70 0 -88 Z'); x.stroke(p); curve(x, 'M0 56 C-10 76 -40 82 -46 98 C-16 92 -4 80 0 68 C4 80 16 92 46 98 C40 82 10 76 0 56'); n(4, i => n(3 - i % 2, j => { ring(x, 0); x.beginPath(); x.arc((j - (2 - i % 2) / 2) * 20, -34 + i * 18, 11, 0.2, Math.PI - 0.2); x.stroke(); })); [-14, 14].forEach(a => { x.beginPath(); x.arc(a, -62, 5, 0, TAU); paint(); }); curve(x, 'M-34 -20 q-34 6 -38 34 q26 -4 36 -16 M34 -20 q34 6 38 34 q-26 -4 -36 -16'); },
    Lotus: (x, paint) => { [-1.25, -0.65, 0.65, 1.25, -0.3, 0.3, 0].forEach(a => { x.save(); x.translate(0, 46); x.rotate(a); petal(x, 118 - Math.abs(a) * 22, 34); paint(); x.restore(); }); curve(x, 'M-82 62 Q0 92 82 62 M-52 80 Q0 98 52 80'); },
    Eye: (x, paint) => { curve(x, 'M-92 0 Q0 -74 92 0 Q0 74 -92 0 Z'); ring(x, 30); x.stroke(); ring(x, 13); paint(); around(x, 14, i => { if (i > 2 && i < 12) return; x.beginPath(); x.moveTo(0, -54); x.lineTo(0, -92); x.stroke(); }); },
    Paw: (x, paint) => { x.beginPath(); x.ellipse(0, 34, 46, 40, 0, 0, TAU); paint(); [[-60, -22, -0.5], [-24, -58, -0.15], [24, -58, 0.15], [60, -22, 0.5]].forEach(([a, b, r]) => { x.beginPath(); x.ellipse(a, b, 17, 24, r, 0, TAU); paint(); }); },
    Infinity: (x) => { curve(x, 'M0 0 C28 -52 94 -44 92 0 C94 44 28 52 0 0 C-28 -52 -94 -44 -92 0 C-94 44 -28 52 0 0 Z'); curve(x, 'M0 0 C24 -34 70 -28 70 0 C70 28 24 34 0 0 C-24 -34 -70 -28 -70 0 C-70 28 -24 34 0 0'); }
  };
  // [name, ink, line width, solid, frame]
  const INKS = []; [['black', '#14120f'], ['blue-black', '#1c2b45'], ['red', '#8e1b1b'], ['green', '#1f4a2c'], ['violet', '#3d2060']].forEach(([c, hex]) => [['fine line', 3, false, 0], ['bold', 9, false, 0], ['solid', 5, true, 0], ['ringed', 5, false, 1]].forEach(([s, w, fill, frame]) => INKS.push([c + ' ' + s, hex, w, fill, frame])));
  const TATTOOS = []; INKS.forEach(k => Object.keys(MOTIFS).forEach(m => TATTOOS.push(m + ', ' + k[0])));
  function drawTattoo(name, size = 256) {
    const [m, k] = String(name).split(', '), ink = INKS.find(q => q[0] === k), fn = MOTIFS[m]; if (!ink || !fn) return null;
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
    x.translate(size / 2, size / 2); x.scale(size / 250, size / 250); x.strokeStyle = x.fillStyle = ink[1]; x.lineWidth = ink[2]; x.lineCap = x.lineJoin = 'round';
    if (ink[4]) { ring(x, 120); x.stroke(); n(24, i => { x.beginPath(); x.arc(C(i / 24 * TAU) * 110, S(i / 24 * TAU) * 110, 2.5, 0, TAU); x.fill(); }); x.scale(0.82, 0.82); }
    fn(x, () => { if (ink[3]) x.fill(); x.stroke(); });
    return c;
  }
  // Where a tattoo can go: between which joints, which way it faces, and how big (body units)
  const SPOTS = { 'Left forearm': ['LFore', 'LHand', [0, 0, 1], 0.55], 'Right forearm': ['RFore', 'RHand', [0, 0, 1], 0.55], 'Left upper arm': ['LArm', 'LFore', [1, 0, 0.3], 0.65], 'Right upper arm': ['RArm', 'RFore', [-1, 0, 0.3], 0.65], 'Left calf': ['LShin', 'LFoot', [0, 0, -1], 0.7], 'Right calf': ['RShin', 'RFoot', [0, 0, -1], 0.7], 'Left thigh': ['LThigh', 'LShin', [0, 0, 1], 0.8], 'Right thigh': ['RThigh', 'RShin', [0, 0, 1], 0.8] };
  // The ink is part of the skin's own colour, so it cannot stick out and it moves with the body
  function ink(R, list) {
    const T = window.ThreeKit.THREE, want = (list || []).filter(t => SPOTS[t.spot]).slice(0, 4), mat = R.mat || R.mesh.material;
    if (!R.ink) {
      const U = { uInk: { value: [] }, uAt: { value: [] }, uSide: { value: [] }, uUp: { value: [] }, uFace: { value: [] } }, blank = new T.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
      for (let i = 0; i < 4; i++) { U.uInk.value.push(blank); ['uAt', 'uSide', 'uUp', 'uFace'].forEach(k => U[k].value.push(new T.Vector3())); }
      R.ink = { U, blank };
      const before = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
      mat.onBeforeCompile = (s, r) => {
        if (before) before.call(mat, s, r); Object.assign(s.uniforms, U);
        s.vertexShader = 'varying vec3 vSkinAt;\nvarying vec3 vSkinOut;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSkinAt = position; vSkinOut = normal;');
        const one = (i) => `{ vec3 d = vSkinAt - uAt[${i}]; vec2 q = vec2(dot(d, uSide[${i}]), dot(d, uUp[${i}])); float front = dot(normalize(vSkinOut), uFace[${i}]);
          if (abs(q.x) < 0.5 && abs(q.y) < 0.5 && front > 0.1 && abs(dot(d, uFace[${i}])) < 0.75) { vec4 t = texture2D(uInk[${i}], q + 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, t.rgb * 0.85, t.a * 0.9 * smoothstep(0.1, 0.45, front)); } }\n`;
        s.fragmentShader = 'uniform sampler2D uInk[4];\nuniform vec3 uAt[4];\nuniform vec3 uSide[4];\nuniform vec3 uUp[4];\nuniform vec3 uFace[4];\nvarying vec3 vSkinAt;\nvarying vec3 vSkinOut;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + [0, 1, 2, 3].map(one).join(''));
      };
      mat.customProgramCacheKey = () => key + 'ink';
      mat.needsUpdate = true;
    }
    const U = R.ink.U;
    for (let i = 0; i < 4; i++) {
      if (U.uInk.value[i] !== R.ink.blank) U.uInk.value[i].dispose();
      const t = want[i], cv = t && drawTattoo(t.name, 512);
      if (!cv) { U.uInk.value[i] = R.ink.blank; U.uAt.value[i].set(0, 1e4, 0); continue; }
      const [a, b, face, wide] = SPOTS[t.spot], A = new T.Vector3(...R.at[a]), B = new T.Vector3(...R.at[b]), up = A.clone().sub(B).normalize();
      if (up.y < 0) up.negate();
      const out = new T.Vector3(...face).normalize(); out.addScaledVector(up, -out.dot(up)).normalize();
      const at = A.clone().lerp(B, 0.5).addScaledVector(out, 0.2);
      U.uAt.value[i].copy(at); U.uUp.value[i].copy(up).divideScalar(wide); U.uSide.value[i].crossVectors(up, out).normalize().divideScalar(wide); U.uFace.value[i].copy(out);
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; U.uInk.value[i] = tex;
    }
  }

  /* ---------------- the window */
  let shot = null;
  function picture(build, name, el) {
    const T = window.ThreeKit.THREE;
    if (!shot) { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(112, 112, false); const s = new T.Scene(), l = new T.DirectionalLight(0xffffff, 2.2); l.position.set(2, 3, 4); s.add(l, new T.AmbientLight(0xffffff, 1.1)); shot = { r, s, c: new T.PerspectiveCamera(28, 1, 0.01, 100) }; }
    const g = build(name), ball = new T.Box3().setFromObject(g).getBoundingSphere(new T.Sphere()), d = ball.radius / Math.sin(14 * Math.PI / 180) * 1.02;
    shot.s.add(g); shot.c.position.set(ball.center.x + d * 0.3, ball.center.y + d * 0.28, ball.center.z + d * 0.92); shot.c.lookAt(ball.center); shot.r.render(shot.s, shot.c); shot.s.remove(g);
    g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    const out = el('canvas'); out.width = out.height = 112; out.getContext('2d').drawImage(shot.r.domElement, 0, 0); return out;
  }
  function panel(api) {
    const { el, button, dialog } = window.StudioPresets, box = dialog('makerDialog', 'The maker');
    const TABS = { gun: 'Gun props', prop: 'More props', beard: 'Facial hair', tattoo: 'Tattoos' };
    let tab = 'gun', page = 0, find = '';
    const search = el('input', 'field'), where = el('select', 'field'), say = el('p', 'hint'), grid = el('div', 'bigbox-grid thumbs'), pager = el('div', 'row'), tabs = el('div', 'row');
    search.placeholder = 'Search, for example gilded or rose'; search.setAttribute('aria-label', 'Search'); say.setAttribute('role', 'status'); where.setAttribute('aria-label', 'Where the tattoo goes');
    Object.keys(SPOTS).forEach(s => { const o = el('option', '', s); o.value = s; where.append(o); });
    search.addEventListener('input', () => { find = search.value.toLowerCase().trim(); page = 0; fill(); });
    const items = () => (tab === 'beard' ? Object.keys(BEARDS) : tab === 'tattoo' ? TATTOOS : props(tab)).filter(q => !find || find.split(/\s+/).every(w => q.toLowerCase().includes(w)));
    function choose(name) {
      if (tab === 'gun' || tab === 'prop') { const e = api.addProp(name); if (e) { box.d.close(); api.toast(e.name + ' added.'); } return; }
      say.textContent = tab === 'beard' ? api.beard(name) : api.tattoo(where.value, name);
    }
    function fill() {
      const list = items(), per = tab === 'beard' ? 30 : 20, pages = Math.max(1, Math.ceil(list.length / per)); page = Math.min(page, pages - 1);
      where.hidden = tab !== 'tattoo';
      grid.replaceChildren(...list.slice(page * per, page * per + per).map(name => {
        const b = button('', () => choose(name), 'btn'); b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;white-space:normal;min-width:0;height:auto'; b.append(el('span', '', name));
        if (tab === 'tattoo') { const c = drawTattoo(name, 96); c.style.background = '#d9a882'; c.style.borderRadius = '8px'; b.prepend(c); } else if (tab !== 'beard') setTimeout(() => { if (box.d.open && b.isConnected) b.prepend(picture(api.build, name, el)); }, 0);
        return b;
      }));
      pager.replaceChildren(button('Back', () => { page = (page + pages - 1) % pages; fill(); }), el('span', 'hint', list.length + ' choices, page ' + (page + 1) + ' of ' + pages), button('More', () => { page = (page + 1) % pages; fill(); }), button('Surprise me', () => choose(list[Math.random() * list.length | 0])));
    }
    Object.entries(TABS).forEach(([k, label]) => tabs.append(button(label, () => { tab = k; page = 0; say.textContent = k === 'tattoo' ? 'Pick where, then a design. It shows on bare skin. Up to four.' : k === 'beard' ? 'Goes on the selected character.' : ''; fill(); })));
    if (tab === 'gun') say.textContent = 'Display models for your scenes.';
    const row = el('div', 'row'); row.append(search, where, button('Remove tattoos', () => { say.textContent = api.clearTattoos(); }));
    box.body.append(tabs, row, say, grid, pager);
    document.getElementById('btnSetAdd').after(button('Gun props, beards, tattoos', () => { if (api.ready()) { box.d.showModal(); fill(); } }, 'btn block'));
    return { build: api.build, open: (t) => { if (t) tab = t; page = 0; box.d.showModal(); fill(); } };
  }
  return { GUNS, OTHER, props, spec, BEARDS, ZONES, GROWS, TATTOOS, MOTIFS, SPOTS, drawTattoo, ink, picture, panel };
})();
