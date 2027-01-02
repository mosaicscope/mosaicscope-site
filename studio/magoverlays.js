/* 400 overlays, shapes and frames for the magazine and the collage maker, drawn from plain curves.
   Twenty families of twenty. Each family is a generator; KEEP lists which of its drawings made the cut, chosen by
   tools/pick-overlays.mjs so that no two of the 400 (or the older shapes) look alike. Everything sits on a
   100 by 100 square, like the other clip art, so it moves, turns, stretches and takes any colour. */
window.StudioMagazineOverlays = (function () {
  'use strict';
  const T = Math.PI * 2, n = (v) => Math.round(v * 10) / 10;
  const P = (pts, shut = true) => 'M' + pts.map(([x, y]) => n(x) + ' ' + n(y)).join(' ') + (shut ? 'Z' : '');
  const R = (x, y, w, h) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
  const E = (x, y, a, b = a) => `M${n(x - a)} ${n(y)}a${n(a)} ${n(b)} 0 1 0 ${n(2 * a)} 0a${n(a)} ${n(b)} 0 1 0 ${n(-2 * a)} 0Z`;
  const rr = (x, y, w, h, r) => `M${n(x + r)} ${n(y)}H${n(x + w - r)}Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}V${n(y + h - r)}Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}H${n(x + r)}Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}V${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z`;
  const many = (k, fn) => Array.from({ length: k }, (_, i) => fn(i)).join('');
  const rnd = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const around = (k, fn, turn = -Math.PI / 2) => many(k, i => fn(turn + i * T / k, i));
  const at = (a, r, x = 50, y = 50) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  const star = (k, out, inner, x = 50, y = 50, turn = -Math.PI / 2) => P(Array.from({ length: k * 2 }, (_, i) => at(turn + i * Math.PI / k, i % 2 ? inner : out, x, y)));
  const poly = (k, r, x = 50, y = 50, turn = -Math.PI / 2) => P(Array.from({ length: k }, (_, i) => at(turn + i * T / k, r, x, y)));
  const petal = (x, y, a, len, wide) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => n(x + c * u - s * v) + ' ' + n(y + s * u + c * v); return `M${q(0, 0)}C${q(len * 0.3, -wide)} ${q(len * 0.8, -wide * 0.6)} ${q(len, 0)}C${q(len * 0.8, wide * 0.6)} ${q(len * 0.3, wide)} ${q(0, 0)}Z`; };
  // A wavy closed line round an ellipse or a rounded box
  const wob = (rx, ry, k, depth, x = 50, y = 50, sharp = false) => { let s = 'M' + n(x + rx) + ' ' + n(y); for (let i = 0; i < k; i++) { const a = i / k * T, b = (i + 1) / k * T, m = (a + b) / 2, f = 1 + depth; const end = [x + Math.cos(b) * rx, y + Math.sin(b) * ry], mid = [x + Math.cos(m) * rx * f, y + Math.sin(m) * ry * f]; s += sharp ? `L${n(mid[0])} ${n(mid[1])}L${n(end[0])} ${n(end[1])}` : `Q${n(mid[0])} ${n(mid[1])} ${n(end[0])} ${n(end[1])}`; } return s + 'Z'; };
  const wave = (y, amp, k, x0 = 0, x1 = 100, phase = 0) => P(Array.from({ length: 41 }, (_, i) => [x0 + (x1 - x0) * i / 40, y + Math.sin(i / 40 * T * k + phase) * amp]), false);
  const band = (y, h, amp, k, phase = 0) => { const top = Array.from({ length: 41 }, (_, i) => [i * 2.5, y + Math.sin(i / 40 * T * k + phase) * amp]); return P([...top, ...top.slice().reverse().map(([x, v]) => [x, v + h])]); };
  const fill = (d) => ({ fill: d }), line = (d, w) => ({ line: d, width: w });

  /* name, search words, maker(i). A maker may give back filled curves, lines, or a fade of the chosen colour */
  const FAMILIES = [
    ['Frames', 'border edge frame', (i) => {
      const t = 3 + (i * 7 % 11), m = 3 + (i % 4) * 3, k = i % 10;
      if (k === 0) return fill(R(0, 0, 100, 100) + R(t, t, 100 - 2 * t, 100 - 2 * t));
      if (k === 1) return line(R(m, m, 100 - 2 * m, 100 - 2 * m) + R(m + t, m + t, 100 - 2 * (m + t), 100 - 2 * (m + t)), 1 + i % 3);
      if (k === 2) return fill(R(0, 0, 100, 100) + wob(36 + m, 36 + m, 14 + i, 0.08));
      if (k === 3) return fill(R(0, 0, 100, 100) + E(50, 50, 46 - t, 49 - t / 2));
      if (k === 4) return fill(R(0, 0, 100, 100) + `M${t} 100V${40 + m}C${t} ${-6 + m} ${100 - t} ${-6 + m} ${100 - t} ${40 + m}V100Z`);
      if (k === 5) { const c = 8 + i % 5 * 4; return fill(R(0, 0, 100, 100) + P([[c, t], [100 - c, t], [100 - t, c], [100 - t, 100 - c], [100 - c, 100 - t], [c, 100 - t], [t, 100 - c], [t, c]])); }
      if (k === 6) return fill(R(0, 0, 100, 100) + R(t, t, 100 - 2 * t, 100 - t - 14 - m * 2));
      if (k === 7) return line(many(4 + i % 5, j => R(2 + j * 4.5, 2 + j * 4.5, 96 - j * 9, 96 - j * 9)), 0.8 + (i % 3) * 0.6);
      if (k === 8) return fill(R(0, 0, 100, 100) + R(12, 8, 76, 84) + many(6 + i % 5, j => R(3, 5 + j * 90 / (6 + i % 5), 6, 4) + R(91, 5 + j * 90 / (6 + i % 5), 6, 4)));
      return fill(R(0, 0, 100, 100) + rr(t + 2, t + 2, 96 - 2 * t, 96 - 2 * t, 4 + i * 2 % 30));
    }],
    ['Corners', 'corner mark crop', (i) => {
      const L = 16 + (i * 5 % 22), t = 2 + i % 6, k = i % 10, four = (one) => one(0, 0, 1, 1) + one(100, 0, -1, 1) + one(0, 100, 1, -1) + one(100, 100, -1, -1);
      const q = (x, y, sx, sy, pts) => P(pts.map(([u, v]) => [x + sx * u, y + sy * v]));
      if (k === 0) return fill(four((x, y, sx, sy) => q(x, y, sx, sy, [[0, 0], [L, 0], [L, t], [t, t], [t, L], [0, L]])));
      if (k === 1) return fill(four((x, y, sx, sy) => q(x, y, sx, sy, [[0, 0], [L, 0], [0, L]])));
      if (k === 2) return fill(four((x, y, sx, sy) => q(x, y, sx, sy, [[0, L], [L, 0], [L + t * 2, 0], [0, L + t * 2]])));
      if (k === 3) return fill(four((x, y, sx, sy) => E(x + sx * L / 2, y + sy * L / 2, L / 2.4)));
      if (k === 4) return line(four((x, y, sx, sy) => `M${x} ${y + sy * L}Q${x + sx * L} ${y + sy * L} ${x + sx * L} ${y}`), t / 1.4);
      if (k === 5) return fill(q(0, 0, 1, 1, [[0, 0], [L * 2, 0], [L * 2, t], [t, t], [t, L * 2], [0, L * 2]]) + q(100, 100, -1, -1, [[0, 0], [L * 2, 0], [L * 2, t], [t, t], [t, L * 2], [0, L * 2]]));
      if (k === 6) return fill(four((x, y, sx, sy) => many(3, j => q(x, y, sx, sy, [[j * (t + 2), j * (t + 2)], [L + 8, j * (t + 2)], [L + 8, j * (t + 2) + t / 2], [j * (t + 2) + t / 2, j * (t + 2) + t / 2], [j * (t + 2) + t / 2, L + 8], [j * (t + 2), L + 8]]))));
      if (k === 7) return fill(four((x, y, sx, sy) => petal(x, y, Math.atan2(sy, sx), L * 1.3, t * 2 + 2) + petal(x, y, Math.atan2(sy, sx) + 0.6, L * 0.8, t) + petal(x, y, Math.atan2(sy, sx) - 0.6, L * 0.8, t)));
      if (k === 8) return fill(four((x, y, sx, sy) => many(Math.min(5, 2 + i % 4), j => many(Math.min(5, 2 + i % 4) - j, m => E(x + sx * (4 + m * 8), y + sy * (4 + j * 8), 2.4)))));
      return fill(four((x, y, sx, sy) => `M${x} ${y}h${sx * L}A${L} ${L} 0 0 ${sx * sy > 0 ? 1 : 0} ${x} ${y + sy * L}Z`));
    }],
    ['Dividers', 'rule line separator', (i) => {
      const k = i % 10, t = 1 + i % 4 * 1.2, c = 3 + i % 6;
      if (k === 0) return fill(R(0, 50 - t, 100, t) + R(0, 50 + t * 2 + i % 3, 100, t / 2));
      if (k === 1) return fill(R(0, 49, 38 - c, t) + R(62 + c, 49, 38 - c, t) + star(4 + i % 5, 8 + c, 3));
      if (k === 2) return line(wave(50, 2 + c, 2 + i % 7), t);
      if (k === 3) return fill(many(5 + i, j => E(3 + j * 94 / (4 + i), 50, 1.2 + (j % 2) * (i % 3))));
      if (k === 4) return fill(many(3 + c, j => P([[j * 100 / (3 + c), 50], [(j + 0.5) * 100 / (3 + c), 50 - c], [(j + 1) * 100 / (3 + c), 50], [(j + 0.5) * 100 / (3 + c), 50 + c]])));
      if (k === 5) return fill(R(0, 49, 36, t) + R(64, 49, 36, t) + around(3 + i % 6, a => petal(50, 50, a, 12 + c, 3 + i % 3)));
      if (k === 6) return line(many(12 + i, j => `M${n(j * 100 / (12 + i))} ${50 + c}l${c} ${-2 * c}`), t);
      if (k === 7) return fill(P([[0, 50], [50, 50 - t * 2], [100, 50], [50, 50 + t * 2]]) + E(50, 50, c));
      if (k === 8) return line(`M0 50H${40 - c}C50 50 46 ${30 - c} 50 ${34}S54 70 ${60 + c} 50H100`, t);
      return fill(many(3, j => R(j * 8, 40 + j * 8, 100 - j * 16, t + (i % 3 === j ? 3 : 0))));
    }],
    ['Bursts and badges', 'sale sticker price seal new', (i) => {
      const k = i % 10, p = 7 + (i * 5 % 29);
      if (k === 0) return fill(star(p, 49, 40 - i % 12));
      if (k === 1) return fill(wob(42, 42, 8 + i, 0.16));
      if (k === 2) return fill(star(p, 49, 43) + E(50, 50, 34) + E(50, 50, 30 - i % 6));
      if (k === 3) return fill(poly(5 + i % 6, 49) + poly(5 + i % 6, 40 - i % 10));
      if (k === 4) return fill(E(50, 46, 34 + i % 8) + P([[30, 70], [22, 99], [38, 90], [46, 99], [50, 76]]) + P([[70, 70], [78, 99], [62, 90], [54, 99], [50, 76]]));
      if (k === 5) return fill(wob(36, 36, 16 + i, 0.3, 50, 50, true));
      if (k === 6) return fill(E(50, 50, 48) + E(50, 50, 40) + many(24, j => E(...at(j / 24 * T, 44), 1.5 + i % 2)));
      if (k === 7) return fill(`M50 2L${92 - i % 10} 16V52Q${88 - i} 84 50 98Q${12 + i} 84 ${8 + i % 10} 52V16Z`);
      if (k === 8) { const r = rnd(i * 97 + 3); return fill(P(Array.from({ length: 22 }, (_, j) => at(j / 22 * T, j % 2 ? 24 + r() * 10 : 38 + r() * 14)))); }
      return fill(P([[10, 24], [90, 24], [90, 76], [10, 76]]) + P([[0, 38], [10, 38], [10, 62], [0, 62], [6, 50]]) + P([[100, 38], [90, 38], [90, 62], [100, 62], [94, 50]]) + R(15, 30 + i % 6, 70, 40 - 2 * (i % 6)) + R(20, 35 + i % 6, 60, 30 - 2 * (i % 6)));
    }],
    ['Speech and labels', 'bubble tag caption talk', (i) => {
      const k = i % 10, x = 14 + i * 3 % 50, r = 4 + i % 8 * 5;
      if (k === 0) return fill(rr(2, 6, 96, 66, r) + P([[x, 70], [x + 18, 70], [x - 4, 96]]));
      if (k === 1) return fill(E(50, 42, 48, 38) + P([[x + 8, 72], [x + 24, 74], [x, 99]]));
      if (k === 2) return fill(wob(40, 30, 9 + i % 8, 0.22, 50, 42) + E(x + 4, 82, 7) + E(x - 6, 94, 4));
      if (k === 3) return fill(wob(36, 30, 11 + i % 9, 0.34, 50, 46, true) + P([[x, 68], [x + 12, 70], [x - 8, 98]]));
      if (k === 4) return fill(P([[2, 50], [24, 22 + i % 12], [98, 22 + i % 12], [98, 78 - i % 12], [24, 78 - i % 12]]) + E(22, 50, 4 + i % 3));
      if (k === 5) return line(rr(4, 8, 92, 62, r) + P([[x, 70], [x - 4, 94], [x + 18, 70]], false), 2 + i % 4);
      if (k === 6) return fill(P([[0, 24], [100, 24], [88 - i % 10, 50], [100, 76], [0, 76], [12 + i % 10, 50]]));
      if (k === 7) return fill(rr(2, 20, 96, 60, 30) + R(12 + i % 14, 32 + i % 8, 76 - 2 * (i % 14), 36 - 2 * (i % 8)));
      if (k === 8) return fill(P([[4, 10], [96 - i % 14, 4 + i % 10], [96, 80], [10 + i % 12, 74]]) + P([[x + 6, 74], [x + 20, 76], [x - 2, 98]]));
      return fill(R(6, 10 + i % 10, 88, 56) + R(10, 14 + i % 10, 80, 48) + R(13, 17 + i % 10, 74, 42) + P([[46, 66 + i % 10], [54, 66 + i % 10], [50, 96]]));
    }],
    ['Arrows', 'arrow point next direction', (i) => {
      const k = i % 10, t = 6 + i * 3 % 18, h = 18 + i * 7 % 24;
      if (k === 0) return fill(P([[2, 50 - t], [98 - h, 50 - t], [98 - h, 50 - h], [98, 50], [98 - h, 50 + h], [98 - h, 50 + t], [2, 50 + t]]));
      if (k === 1) return line(`M6 ${90 - i % 20}Q${20 + i} ${10} 90 ${20 + i % 30}M${74} ${8 + i % 30}L92 ${20 + i % 30}L${76} ${36 + i % 30}`, 3 + i % 6);
      if (k === 2) return fill(many(2 + i % 4, j => { const x = 4 + j * 92 / (2 + i % 4); return P([[x, 20], [x + t, 20], [x + t + h, 50], [x + t, 80], [x, 80], [x + h, 50]]); }));
      if (k === 3) return fill(P([[2, 50], [2 + h, 50 - h], [2 + h, 50 - t / 2], [98 - h, 50 - t / 2], [98 - h, 50 - h], [98, 50], [98 - h, 50 + h], [98 - h, 50 + t / 2], [2 + h, 50 + t / 2], [2 + h, 50 + h]]));
      if (k === 4) return fill(P([[10, 96], [10, 40], [10 + t, 10 + t], [64, 10 + t], [64, 2], [98, 10 + t * 1.5], [64, 20 + t * 2], [64, 12 + t * 2], [12 + t * 2, 14 + t * 2], [10 + t * 2, 42], [10 + t * 2, 96]]));
      if (k === 5) return line(`M4 50H90M${90 - h} ${50 - h / 1.5}L92 50L${90 - h} ${50 + h / 1.5}M4 ${50 - h / 2}L${4 + h / 2} 50L4 ${50 + h / 2}M14 ${50 - h / 2}L${14 + h / 2} 50L14 ${50 + h / 2}`, 2 + i % 4);
      if (k === 6) return line(P(Array.from({ length: 5 + i % 4 }, (_, j) => [4 + j * 80 / (4 + i % 4), 50 + (j % 2 ? -h / 1.5 : h / 1.5)]), false) + `M76 ${30}L94 ${44}L74 60`, 4);
      if (k === 7) return line(`M${50 - h} 60C${10} ${10 - i % 8} ${90} ${10 - i % 8} ${78} 62C70 90 ${30 + i} 86 34 60M22 66L34 56L46 68`, 3 + i % 5);
      if (k === 8) return fill(P([[50, 2], [50 + h * 1.4, 2 + h * 1.4], [50 + t, 2 + h * 1.4], [50 + t, 98 - i], [50 - t, 98 - i], [50 - t, 2 + h * 1.4], [50 - h * 1.4, 2 + h * 1.4]]));
      return fill(around(3 + i % 5, a => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [50 + c * u - s * v, 50 + s * u + c * v]; return P([q(10, -t / 3), q(34, -t / 3), q(34, -h / 2), q(49, 0), q(34, h / 2), q(34, t / 3), q(10, t / 3)]); }));
    }],
    ['Brush and scribble', 'paint stroke hand drawn mark', (i) => {
      const k = i % 10, r = rnd(i * 131 + 7), w = 2 + i * 3 % 11;
      if (k === 0) return line(wave(50, 4 + i % 8, 0.5 + (i % 3) * 0.5, 4, 96, i), 14 + w);
      if (k === 1) return line(P(Array.from({ length: 9 + i % 5 }, (_, j) => [4 + j * 92 / (8 + i % 5), (j % 2 ? 22 : 78) + r() * 14 - 7]), false), w);
      if (k === 2) { let s = 'M20 30'; for (let j = 0; j < 3 + i % 4; j++) s += `C${n(90 + r() * 10)} ${n(r() * 30)} ${n(100 - r() * 20)} ${n(80 + r() * 20)} 50 ${n(85 + r() * 8)}C${n(r() * 12)} ${n(90 - r() * 10)} ${n(r() * 16)} ${n(8 + r() * 20)} ${n(40 + r() * 30)} ${n(12 + r() * 10)}`; return line(s, 1 + i % 3); }
      if (k === 3) return fill(many(5 + i % 7, j => { const y = 14 + j * 72 / (5 + i % 7), a = r() * 14, b = r() * 14; return P([[a, y], [40, y - 3], [100 - b, y + 1], [60, y + 4 + w / 2], [a + 6, y + 5]]); }));
      if (k === 4) return line(many(3 + i % 4, j => `M${n(6 + r() * 10)} ${n(30 + j * 14)}Q50 ${n(20 + r() * 60)} ${n(86 + r() * 10)} ${n(28 + j * 14)}`), w);
      if (k === 5) return fill(many(30 + i * 3, () => E(50 + (r() - 0.5) * (r() + 0.2) * 76, 50 + (r() - 0.5) * (r() + 0.2) * 76, 0.6 + r() * r() * (3 + i % 6))));
      if (k === 6) return fill(wob(30 + i % 8, 30 + i % 8, 7 + i % 6, 0.18 + (i % 3) * 0.1) + many(4 + i % 6, () => E(r() * 92 + 4, r() * 92 + 4, 2 + r() * 5)));
      if (k === 7) return line(many(8 + i, j => { const x = j * 88 / (8 + i); return `M${n(x)} ${n(70 + r() * 16)}L${n(x + 12 + r() * 6)} ${n(14 + r() * 16)}`; }), 1.5 + i % 4);
      if (k === 8) return line(P(Array.from({ length: 80 }, (_, j) => { const a = j / 80 * T * (2 + i % 4); return [50 + Math.cos(a) * (6 + j * 0.5), 50 + Math.sin(a) * (6 + j * 0.5) * (0.7 + (i % 3) * 0.15)]; }), false), w / 2 + 1);
      return fill(P([[2, 42 + r() * 8], [22, 30 - w], [58, 36], [98, 26 + r() * 10], [92, 52], [99, 66 + w], [60, 60], [30, 74], [4, 66], [12, 54]]));
    }],
    ['Tape and paper', 'washi torn scrap sticky collage', (i) => {
      const k = i % 10, r = rnd(i * 71 + 11), teeth = (x0, x1, y, dir, k2, d) => Array.from({ length: k2 + 1 }, (_, j) => [x0 + (x1 - x0) * j / k2, y + dir * (j % 2 ? d : 0) + dir * r() * 2]);
      const h = 8 + i * 7 % 61;
      if (k === 0) return fill(P([...teeth(2, 98, 50 - h / 2, 1, 16 + i, 3), ...teeth(98, 2, 50 + h / 2, -1, 16 + i, 3)]));
      if (k === 1) return fill(P([[8, 50 - h / 2], [92, 50 - h / 2], [96, 50 - h / 4], [90, 50], [96, 50 + h / 4], [92, 50 + h / 2], [8, 50 + h / 2], [4, 50 + h / 4], [10, 50], [4, 50 - h / 4]]) + many(3 + i % 5, j => P([[14 + j * 70 / (3 + i % 5), 50 - h / 2 + 2], [19 + j * 70 / (3 + i % 5), 50 - h / 2 + 2], [12 + j * 70 / (3 + i % 5), 50 + h / 2 - 2], [7 + j * 70 / (3 + i % 5), 50 + h / 2 - 2]])));
      if (k === 2) return fill(P([...teeth(0, 100, 20 + i % 20, 1, 26 + i, 2 + i % 6), [100, 100], [0, 100]]));
      if (k === 3) return fill(P([[0, 0], [100, 0], ...teeth(100, 0, 40 + i * 2, 1, 14 + i % 12, 4 + i % 8)]));
      if (k === 4) return fill(P([...teeth(4, 96, 6, 1, 20, 3), [96 - r() * 4, 30], [98, 66], ...teeth(96, 4, 94 - i % 30, -1, 20, 3), [2, 50]]));
      if (k === 5) return fill(P([[6, 8], [94, 4 + i % 12], [94 - i % 8, 78], [78 - i % 20, 96], [4 + i % 6, 92]]) + P([[94 - i % 8, 78], [78 - i % 20, 96], [76 - i % 20, 76]]));
      if (k === 6) return fill(P([[2, 30], [30, 2], [30 + h / 2, 2], [2, 30 + h / 2]]) + P([[98, 70], [70, 98], [70 - h / 2, 98], [98, 70 - h / 2]]));
      if (k === 7) return fill(R(8, 12, 84, 76) + many(5 + i % 8, j => E(8, 18 + j * 64 / (4 + i % 8), 3.4)) + many(3 + i % 6, j => R(18, 24 + j * 10, 40 + r() * 28, 1.6)));
      if (k === 8) return fill(P([[10, 14], [90, 10 + i % 10], [86, 90], [14 - i % 8, 86]]) + E(50, 13 + i % 8, 4) + R(20, 30 + i % 14, 60, 3));
      return fill(P([...teeth(0, 100, 38 - h / 4, 1, 8 + i % 9, 9), ...teeth(100, 0, 62 + h / 4, -1, 12, 5)]));
    }],
    ['Dot screens', 'halftone dots print screen', (i) => {
      const k = i % 10, g = 5 + i % 7, dot = (x, y, s) => (s > 0.3 ? E(x, y, Math.min(s, g * 0.62)) : ''), each = (fn) => many(Math.floor(100 / g) ** 2, j => { const c = Math.floor(100 / g), x = (j % c + 0.5) * 100 / c, y = (Math.floor(j / c) + 0.5) * 100 / c; return fn(x, y, j % c, Math.floor(j / c)); });
      if (k === 0) return fill(each((x, y) => dot(x, y, (x / 100) * g * 0.6)));
      if (k === 1) return fill(each((x, y) => dot(x, y, (y / 100) * g * 0.62)));
      if (k === 2) return fill(each((x, y) => dot(x, y, g * 0.6 * (1 - Math.hypot(x - 50, y - 50) / 58))));
      if (k === 3) return fill(each((x, y) => dot(x, y, g * 0.6 * (Math.hypot(x - 50, y - 50) / 70 - 0.15))));
      if (k === 4) return fill(each((x, y) => dot(x, y, g * 0.55 * (1 - (x + y) / 190))));
      if (k === 5) return fill(each((x, y) => dot(x, y, g * 0.5 * Math.abs(Math.sin(x / 100 * Math.PI * (1 + i % 3)) * Math.sin(y / 100 * Math.PI * 2)))));
      if (k === 6) return fill(each((x, y, a, b) => dot(x + (b % 2) * g / 2, y, g * 0.22)) );
      if (k === 7) return fill(each((x, y) => (Math.hypot(x - 50, y - 50) < 30 + i ? dot(x, y, g * 0.3) : '')));
      if (k === 8) return fill(each((x, y) => dot(x, y, g * 0.55 * Math.abs(Math.sin(Math.hypot(x, y - 100) / (8 + i % 9))))));
      return fill(each((x, y, a, b) => ((a + b) % (2 + i % 3) ? '' : dot(x, y, g * 0.45))));
    }],
    ['Line textures', 'stripes hatch speed lines', (i) => {
      const k = i % 10, c = 5 + i * 3 % 17, w = 1 + i % 5;
      if (k === 0) return fill(many(c, j => R(0, j * 100 / c, 100, 100 / c * (j + 1) / (c + 1))));
      if (k === 1) return line(many(c * 2, j => `M${n(-100 + j * 200 / (c * 2))} 100l100 -100`), w);
      if (k === 2) return line(many(c, j => `M${n(j * 100 / c + 2)} 0v100`) + (i % 3 ? many(i % 7 + 2, j => `M0 ${n(j * 100 / (i % 7 + 2) + 4)}h100`) : ''), w);
      if (k === 3) return fill(around(12 + i * 2, a => P([at(a, 22 + i % 16), at(a - 0.035, 72), at(a + 0.035, 72)])));
      if (k === 4) { const r = rnd(i * 53 + 1); return fill(many(18 + i, j => { const y = 2 + j * 96 / (18 + i), x = r() * 50; return P([[x, y], [x + 30 + r() * 50, y - w / 3], [x + 30 + r() * 50, y + w / 3]]); })); }
      if (k === 5) return line(many(c, j => wave(4 + j * 92 / (c - 1), 1 + i % 5, 2 + i % 4)), w * 0.7);
      if (k === 6) return line(many(c, j => E(50, 50, 4 + j * 46 / c)), w * 0.8);
      if (k === 7) return line(many(c, j => E(0, 100, 10 + j * 130 / c)), w);
      if (k === 8) return line(many(c, j => P([[0, j * 100 / c], [50, j * 100 / c + 12 + i % 10], [100, j * 100 / c]], false)), w);
      return line(many(c, j => `M${n(j * 100 / c)} 0L50 100`), w * 0.6);
    }],
    ['Patterns', 'grid tile repeat background', (i) => {
      const k = i % 10, c = 2 + (k + 3 * Math.floor(i / 10)) % 9, s = 100 / c, tile = (fn) => many(c * c, j => fn((j % c) * s, Math.floor(j / c) * s, j % c, Math.floor(j / c)));
      if (k === 0) return fill(tile((x, y, a, b) => ((a + b) % 2 ? '' : R(x, y, s, s))));
      if (k === 1) return fill(tile((x, y) => P([[x, y + s], [x + s / 2, y], [x + s, y + s]])));
      if (k === 2) return fill(tile((x, y, a, b) => P((a + b) % 2 ? [[x, y], [x + s, y], [x, y + s]] : [[x + s, y], [x + s, y + s], [x, y]])));
      if (k === 3) return fill(tile((x, y) => R(x + s * 0.34, y + s * 0.08, s * 0.32, s * 0.84) + R(x + s * 0.08, y + s * 0.34, s * 0.26, s * 0.32) + R(x + s * 0.66, y + s * 0.34, s * 0.26, s * 0.32)));
      if (k === 4) return fill(tile((x, y, a, b) => `M${n(x)} ${n(y + ((a + b) % 2 ? 0 : s))}A${n(s)} ${n(s)} 0 0 ${(a + b) % 2 ? 0 : 0} ${n(x + s)} ${n(y + ((a + b) % 2 ? s : 0))}L${n(x)} ${n(y + ((a + b) % 2 ? s : 0))}Z`));
      if (k === 5) return line(tile((x, y) => poly(6, s * 0.55, x + s / 2, y + s / 2, 0)), 1 + i % 3);
      if (k === 6) return fill(tile((x, y) => star(4, s * 0.52, s * (0.1 + (i % 3) * 0.07), x + s / 2, y + s / 2)));
      if (k === 7) return fill(tile((x, y, a, b) => ((a + b) % 2 ? R(x, y + s * 0.1, s, s * 0.22) + R(x, y + s * 0.6, s, s * 0.22) : R(x + s * 0.1, y, s * 0.22, s) + R(x + s * 0.6, y, s * 0.22, s))));
      if (k === 8) return fill(tile((x, y) => E(x + s / 2, y + s / 2, s * 0.46) + E(x + s / 2, y + s / 2, s * (0.14 + (i % 3) * 0.1))));
      return line(tile((x, y, a, b) => ((a * 7 + b * 3 + i) % 2 ? `M${n(x)} ${n(y)}l${n(s)} ${n(s)}` : `M${n(x + s)} ${n(y)}l${n(-s)} ${n(s)}`)), 2 + i % 4);
    }],
    ['Blobs', 'organic shape splash pebble', (i) => {
      const r = rnd(i * 191 + 5), k = 5 + i % 7, pts = Array.from({ length: k }, (_, j) => at(j / k * T + r() * 0.4, (i % 3 === 0 ? 16 : 26) + r() * (i % 3 === 0 ? 34 : 24)));
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      let s = 'M' + mid(pts[k - 1], pts[0]).map(n).join(' ');
      for (let j = 0; j < k; j++) s += 'Q' + pts[j].map(n).join(' ') + ' ' + mid(pts[j], pts[(j + 1) % k]).map(n).join(' ');
      s += 'Z';
      if (i % 4 === 1) s += E(35 + r() * 30, 35 + r() * 30, 6 + r() * 12);
      if (i % 4 === 2) return line(s, 2 + i % 5);
      if (i % 4 === 3) s += many(3 + i % 4, () => E(8 + r() * 84, 8 + r() * 84, 3 + r() * 6));
      return fill(s);
    }],
    ['Waves and ribbons', 'wave ribbon banner flow', (i) => {
      const k = i % 10, h = 8 + i * 3 % 22, a = 3 + i % 9, f = 0.5 + (i % 4) * 0.5;
      if (k === 0) return fill(band(44 - h / 2, h, a, f, i));
      if (k === 1) return fill(many(2 + i % 3, j => band(16 + j * 66 / (1 + i % 3 || 1), 6 + i % 6, a, f + 0.5, j)));
      if (k === 2) return fill(P([...Array.from({ length: 41 }, (_, j) => [j * 2.5, 50 + Math.sin(j / 40 * T * f + i) * a * 2]), [100, 100], [0, 100]]));
      if (k === 3) return fill(P([[0, 30], [24, 30], [24, 44], [0, 44], [9, 37]]) + P([[100, 30], [76, 30], [76, 44], [100, 44], [91, 37]]) + rr(16, 38 + i % 5, 68, 20 + h / 2, i % 12));
      if (k === 4) return fill(`M0 ${40 + a}Q50 ${-10 + i * 2} 100 ${40 + a}V${40 + a + h}Q50 ${-10 + i * 2 + h} 0 ${40 + a + h}Z`);
      if (k === 5) return line(many(3 + i % 3, j => wave(28 + j * 16, a, f, 0, 100, j * (1 + i % 4))), 3 + i % 4);
      if (k === 6) return fill(P([[0, 70], [30, 70 - h], [46, 70 - h / 2], [70, 70 - h * 2], [100, 70 - h], [100, 70 - h + a + 6], [70, 70 - h * 2 + a + 6], [46, 70 - h / 2 + a + 6], [30, 70 - h + a + 6], [0, 70 + a + 6]]));
      if (k === 7) return fill(`M0 ${20 + a}C30 ${-a} 40 ${60 + a} 70 ${40}S100 ${20} 100 ${20}V${20 + h}C90 ${30 + h} 80 ${40 + h} 70 ${44 + h}C40 ${60 + h + a} 30 ${h} 0 ${24 + a + h}Z`);
      if (k === 8) return fill(many(4 + i % 5, j => { const w = 100 / (4 + i % 5); return `M${n(j * w)} ${50}Q${n(j * w + w / 2)} ${50 - h - a} ${n((j + 1) * w)} 50Q${n(j * w + w / 2)} ${50 - h + a} ${n(j * w)} 50Z`; }));
      return fill(P([[0, 0], [100, 0], ...Array.from({ length: 41 }, (_, j) => [100 - j * 2.5, h + 10 + Math.abs(Math.sin(j / 40 * Math.PI * (3 + i % 7))) * a * 2])]));
    }],
    ['Stars and sparkles', 'star spark twinkle shine', (i) => {
      const k = i % 10, p = 4 + i % 7, r = rnd(i * 37 + 9);
      if (k === 0) return fill(star(p, 49, 8 + i % 5 * 4));
      if (k === 1) return fill(around(p, a => petal(50, 50, a, 48, 3 + i % 6)));
      if (k === 2) return fill(star(5 + i % 3, 48, 22) + star(5 + i % 3, 30 - i % 8, 13));
      if (k === 3) return fill(many(3 + i % 6, () => star(4, 7 + r() * 20, 2 + r() * 3, 14 + r() * 72, 14 + r() * 72)));
      if (k === 4) return line(around(6 + i % 11, (a, j) => P([at(a, 8 + i % 10), at(a, j % 2 ? 28 : 47)], false)), 2 + i % 4);
      if (k === 5) return line(star(p + 1, 45, 18 + i % 14), 2 + i % 3);
      if (k === 6) return fill(star(4, 49, 9) + star(4, 28, 7, 50, 50, -Math.PI / 4) + E(50, 50, 4 + i % 9));
      if (k === 7) return fill(many(3, j => star(5, 20 - j * (i % 5), 9 - j * (i % 5) * 0.4, 18 + j * 32, 66 - j * (10 + i % 18))));
      if (k === 8) return fill(P([[0, 78 - i], [60, 44], [66, 58], [2, 88 - i]]) + star(5, 28 + i % 6, 13, 70, 38));
      return fill(around(p + 3, a => star(5, 8 + i % 4, 3.6, ...at(a, 39))));
    }],
    ['Flowers and leaves', 'flower leaf plant bloom botanical', (i) => {
      const k = i % 10, p = 5 + i % 9, w = 6 + i * 3 % 13;
      if (k === 0) return fill(around(p, a => petal(50, 50, a, 47, w)) + E(50, 50, 6 + i % 7));
      if (k === 1) return fill(around(p, a => E(...at(a, 27), 10 + w * 0.7)) + E(50, 50, 12 + i % 6));
      if (k === 2) return fill(around(p, a => petal(50, 50, a, 48, w)) + around(p, a => petal(50, 50, a + Math.PI / p, 30, w * 0.8)));
      if (k === 3) return fill(R(48.5, 20, 3, 78) + many(3 + i % 5, j => { const y = 84 - j * 62 / (3 + i % 5); return petal(50, y, -0.5 - (i % 3) * 0.3, 20 + w, w * 0.7) + petal(50, y - 5, Math.PI + 0.5 + (i % 3) * 0.3, 20 + w, w * 0.7); }));
      if (k === 4) return fill(petal(4, 96, -Math.PI / 4, 128, 16 + w * 1.4)) ;
      if (k === 5) return line(around(p, a => petal(50, 50, a, 46, w + 4)), 1.5 + i % 3);
      if (k === 6) return fill(many(5, j => petal(50, 98, -Math.PI / 2 + (j - 2) * (0.24 + (i % 4) * 0.08), 88 - Math.abs(j - 2) * (6 + i % 10), w * 0.8)));
      if (k === 7) return line(`M50 98C${30 + i} 70 ${70 - i} 40 50 4` + many(4 + i % 4, j => { const y = 82 - j * 66 / (4 + i % 4); return `M50 ${n(y)}q${-20 - w} ${-4} ${-24 - w} ${-18}M50 ${n(y - 6)}q${20 + w} -4 ${24 + w} -18`; }), 2.5 + i % 3);
      if (k === 8) return fill(many(3, j => { const x = 22 + j * 28, y = 34 + (j % 2) * (18 + i); return around(5 + i % 3, a => petal(x, y, a, 18, 6), j) + E(x, y, 4); }));
      return fill(around(2 + i % 4, a => petal(50, 50, a + 0.4, 48, 22 + w) ) + E(50, 50, 7));
    }],
    ['Kolam and folk', 'kolam rangoli folk mandala geometry', (i) => {
      const k = i % 10, p = 4 + i % 9;
      if (k === 0) { const g = 3 + i % 3, s = 80 / (g - 1); return { fill: many(g * g, j => E(10 + (j % g) * s, 10 + Math.floor(j / g) * s, 2.6)), line: many(g, j => wave(10 + j * s, s * 0.4, (g - 1) / 2) + wave(10 + j * s, s * 0.4, (g - 1) / 2, 0, 100, Math.PI)), width: 1.4 + i % 2 }; }
      if (k === 1) return line(around(p, a => petal(50, 50, a, 46, 14)) + E(50, 50, 20) + poly(p, 46), 1.4);
      if (k === 2) return fill(poly(p, 48) + poly(p, 38, 50, 50, -Math.PI / 2 + Math.PI / p) + poly(p, 22) + E(50, 50, 7));
      if (k === 3) return line(around(p, a => E(...at(a, 22), 23)), 1.2 + i % 3 * 0.6);
      if (k === 4) return fill(E(50, 50, 10) + around(p * 2, a => petal(...at(a, 14), a, 18, 4)) + around(p * 3, a => E(...at(a, 42), 3)));
      if (k === 5) return line(many(2 + i % 4, j => poly(4, 48 - j * 11, 50, 50, j % 2 ? 0 : -Math.PI / 2)), 2 + i % 2);
      if (k === 6) return fill(star(p * 2, 48, 36) + E(50, 50, 30) + star(p, 28, 14) + E(50, 50, 6));
      if (k === 7) { const g = 2 + i % 4, s = 100 / g; return line(many(g * g, j => { const x = (j % g + 0.5) * s, y = (Math.floor(j / g) + 0.5) * s; return E(x, y, s * 0.36) + P([[x - s / 2, y], [x, y - s / 2], [x + s / 2, y], [x, y + s / 2]]); }), 1.3); }
      if (k === 8) return fill(around(p, a => P([at(a - 0.18, 20), at(a, 49), at(a + 0.18, 20)])) + E(50, 50, 16) + E(50, 50, 10) + E(50, 50, 4));
      return line(P(Array.from({ length: 121 }, (_, j) => { const t = j / 120 * T, q = 30 + 16 * Math.cos(p * t); return [50 + Math.cos(t) * q, 50 + Math.sin(t) * q]; })) + E(50, 50, 8), 1.6 + i % 3 * 0.5);
    }],
    ['Photo and film', 'film camera polaroid slide viewfinder', (i) => {
      const k = i % 10, m = 3 + i % 7, c = 4 + i % 6;
      if (k === 0) return fill(R(0, 10, 100, 80) + R(5, 24 + m, 90, 52 - 2 * m) + many(c + 2, j => R(3 + j * 96 / (c + 2), 13, 5, 6) + R(3 + j * 96 / (c + 2), 81, 5, 6)));
      if (k === 1) return fill(R(6, 2, 88, 96) + R(6 + m, 2 + m, 88 - 2 * m, 72 - m) + R(22, 84 + m / 3, 56, 2));
      if (k === 2) return line(P([[4, 20 + m], [4, 4], [20 + m, 4]], false) + P([[80 - m, 4], [96, 4], [96, 20 + m]], false) + P([[96, 80 - m], [96, 96], [80 - m, 96]], false) + P([[20 + m, 96], [4, 96], [4, 80 - m]], false) + (i % 3 ? `M${44 - m} 50h${12 + 2 * m}M50 ${44 - m}v${12 + 2 * m}` : E(50, 50, 9 + m)), 2 + i % 3);
      if (k === 3) return fill(rr(4, 4, 92, 92, 6 + m) + rr(14 + m / 2, 18 + m, 72 - m, 60 - m, 3));
      if (k === 4) return fill(many(2 + i % 4, j => { const h = 96 / (2 + i % 4); return R(8, 2 + j * h, 84, h - 3) + R(16, 5 + j * h, 68, h - 9); }));
      if (k === 5) return fill(E(50, 50, 48) + around(5 + i % 5, a => P([at(a, 12 + m), at(a + 0.9, 40), at(a + 0.2, 40)])));
      if (k === 6) return line(many(c, j => `M${n(j * 100 / c)} 0v100M0 ${n(j * 100 / c)}h100`) + R(0, 0, 100, 100), 0.6 + (i % 3) * 0.3);
      if (k === 7) return fill(R(0, 0, 100, 6 + m * 2) + R(0, 94 - m * 2, 100, 6 + m * 2));
      if (k === 8) return fill(R(2, 30, 96, 40) + many(c, j => R(5 + j * 92 / c, 36 + m / 2, 92 / c - 4, 28 - m)));
      return fill(P([[6, 10], [94, 6], [96, 92], [4, 94]]) + P([[14 + m, 18], [86 - m / 2, 16 + m], [84, 82 - m], [16, 86 - m / 2]]) + E(50, 9, 3));
    }],
    ['Light and glow', 'light leak glow vignette gradient sun', (i) => {
      const k = i % 10, q = (i - k) / 10, a = 0.75 - q * 0.22;
      const rad = (x, y, r0, r1, a0, a1) => ({ fill: R(0, 0, 100, 100), grad: { at: [x, y, r0, r1], stops: [[0, a0], [1, a1]] } });
      const lin = (x0, y0, x1, y1, stops) => ({ fill: R(0, 0, 100, 100), grad: { line: [x0, y0, x1, y1], stops } });
      if (k === 0) return rad(50, 50, 20 + q * 14, 72, 0, a + 0.2);
      if (k === 1) return rad(q ? 85 : 15, q ? 15 : 20, 0, 60 + q * 30, a + 0.25, 0);
      if (k === 2) return lin(0, 0, q ? 100 : 55, q ? 55 : 0, [[0, a + 0.2], [0.6, 0]]);
      if (k === 3) return lin(0, 100, 0, q ? 30 : 55, [[0, a + 0.25], [1, 0]]);
      if (k === 4) return lin(0, q * 40, 100, 100 - q * 40, [[0, 0], [0.5, a], [1, 0]]);
      if (k === 5) return rad(50, q ? 100 : 0, 0, 74 + q * 22, a, 0);
      if (k === 6) return lin(0, 0, 100, 0, [[0, a], [q ? 0.18 : 0.34, 0], [q ? 0.82 : 0.66, 0], [1, a]]);
      if (k === 7) return { fill: around(8 + q * 8 + 1, t => P([[50, q ? 100 : 0], at(t - 0.08, 140, 50, q ? 100 : 0), at(t + 0.08, 140, 50, q ? 100 : 0)])), grad: { at: [50, q ? 100 : 0, 0, 100], stops: [[0, a + 0.2], [1, 0]] } };
      if (k === 8) { const r = rnd(i * 19 + 3); return { fill: many(9 + q * 9, () => E(8 + r() * 84, 8 + r() * 84, 4 + r() * 11)), grad: { at: [50, 50, 0, 75], stops: [[0, a], [1, a * 0.4]] } }; }
      return lin(q ? 100 : 0, 0, q ? 0 : 100, 100, [[0, a + 0.2], [0.3, 0], [0.55, a * 0.7], [0.68, 0], [1, a * 0.5]]);
    }],
    ['Comic and pulp', 'bang action impact pulp comic', (i) => {
      const k = i % 10, r = rnd(i * 29 + 13), c = 5 + i % 8;
      if (k === 0) return fill(P(Array.from({ length: c * 2 }, (_, j) => at(j / (c * 2) * T, j % 2 ? 16 + r() * 14 : 34 + r() * 18))) );
      if (k === 1) return fill(R(0, 0, 100, 100) + P(Array.from({ length: 30 + i }, (_, j) => at(j / (30 + i) * T, j % 2 ? 32 + r() * 6 : 46 + r() * 14))));
      if (k === 2) return fill(P([[58 + i % 12, 2], [20, 56 - i % 14], [44, 54], [30 - i % 8, 98], [82, 38 + i % 10], [56, 42]]));
      if (k === 3) return fill(wob(12 + i % 7, 12 + i % 7, 8, 0.4, 30, 66) + wob(16, 16, 9, 0.35, 56, 46) + wob(11 + i % 9, 11 + i % 9, 7, 0.4, 76, 24 + i % 8));
      if (k === 4) return line(many(c + 2, j => { const y = 12 + j * 76 / (c + 1); return `M${n(2 + r() * 30)} ${n(y)}H${n(70 + r() * 28)}`; }), 1.5 + i % 4);
      if (k === 5) return fill(many(3, j => P([[18 + j * 30, 4 + j * (i % 6)], [34 + j * 30, 4 + j * (i % 6)], [28 + j * 30 - i % 5, 66], [22 + j * 30 - i % 5, 66]]) + E(24 + j * 30 - i % 5, 82, 7)));
      if (k === 6) return line(around(3 + i % 4, a => P([at(a, 16), at(a + 0.18, 30), at(a - 0.18, 40), at(a, 49)], false)), 3 + i % 4);
      if (k === 7) return fill(E(50, 50, 46) + E(50, 50, 38 - i % 8) + P([[14, 22 + i % 10], [22 + i % 10, 14], [86, 78 - i % 10], [78 - i % 10, 86]]));
      if (k === 8) return fill(P([[0, 0], [100, 0], [100, 16 + i], [0, 34 - i % 20]]) + P([[0, 100], [100, 100], [100, 84 - i % 20], [0, 66 + i]]));
      return fill(`M50 4C${74 + i % 14} 36 82 52 82 66a32 32 0 0 1 -64 0C18 52 ${26 - i % 14} 36 50 4Z` + E(38 + i % 8, 66, 4 + i % 6));
    }],
    ['Doodles and symbols', 'doodle icon symbol heart eye', (i) => {
      const k = i % 10, w = 2 + i % 4, q = i % 7;
      if (k === 0) return fill(`M50 ${90 - q}C${10 - q} 60 2 30 ${22} 14C36 4 48 12 50 ${26 + q}C52 12 64 4 78 14C98 30 ${90 + q} 60 50 ${90 - q}Z` + (i % 3 ? E(28, 30, 4 + q) : ''));
      if (k === 1) return { line: `M2 50Q50 ${-q * 3} 98 50Q50 ${100 + q * 3} 2 50Z` + many(3 + i % 5, j => `M${20 + j * 60 / (2 + i % 5)} ${22 - q}v-12`), fill: E(50, 50, 10 + q * 1.6), width: w };
      if (k === 2) return line(E(50, 50, 40) + `M${30 + q} 38v6M${70 - q} 38v6M28 ${60 + q}Q50 ${92 - q * 6} 72 ${60 + q}`, w + 1);
      if (k === 3) return fill(`M${20 + q} 4H${80 - q}L${56 + q} 44H78L${30 + q} 98L${44} 56H${22 - q}Z`);
      if (k === 4) return line(P([[10, 90 - q], [10, 40], [50, 8 + q], [90, 40], [90, 90 - q]]) + R(40 - q, 58, 20 + 2 * q, 32 - q), w + 1);
      if (k === 5) return { line: around(8 + q, a => P([at(a, 24 + q), at(a, 38 + q)], false)), fill: E(50, 50, 14 + q), width: w + 1 };
      if (k === 6) return fill(`M${66 + q} 6A46 46 0 1 0 ${94 - q} 72A${36 - q} ${36 - q} 0 1 1 ${66 + q} 6Z` + star(4 + i % 2 * 2, 9, 3, 80, 28));
      if (k === 7) return line(many(3, j => `M${12 + j * 8} ${70 - q * 2}A${38 - j * 8} ${38 - j * 8} 0 0 1 ${88 - j * 8} ${70 - q * 2}`) + `M4 ${74 - q * 2}h92`, w + 1);
      if (k === 8) return fill(R(16, 30, 58, 50 + q) + `M74 40h8a14 14 0 0 1 0 28h-8v-8h8a6 6 0 0 0 0-12h-8Z` + many(1 + i % 3, j => P([[28 + j * 16, 24], [32 + j * 16, 24], [36 + j * 16, 6], [32 + j * 16, 6]])) + R(8, 86, 76, 6));
      return line(P([[50, 4], [94, 30 + q], [94, 70 - q], [50, 96], [6, 70 - q], [6, 30 + q]]) + `M50 4V96M6 ${30 + q}L94 ${70 - q}M94 ${30 + q}L6 ${70 - q}`, w * 0.8);
    }]
  ];

  // Which drawing numbers were kept, family by family (written by tools/pick-overlays.mjs)
  const KEEP = /*KEEP*/[[0,1,2,3,4,5,6,7,8,9,10,11,14,15,16,17,21,27,31,41],[1,2,3,4,5,6,7,10,11,12,13,14,15,16,17,18,20,21,22,23],[1,2,4,5,6,7,9,10,11,14,15,16,17,18,19,22,23,24,25,26],[0,2,3,4,6,8,9,10,13,17,20,30,70,80,90,107,130,147,190,200],[0,1,2,3,5,6,7,8,9,13,15,17,23,24,25,33,34,35,43,45],[1,2,3,4,5,6,7,8,9,10,11,12,14,15,16,17,18,19,21,22],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20],[0,1,2,3,6,7,9,11,18,19,20,21,26,30,31,35,36,41,46,49],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,17,18,19,20],[0,1,2,3,4,5,6,7,8,9,10,11,14,15,16,17,19,20,21,24],[0,1,2,3,4,5,6,7,8,9,10,12,13,14,15,17,18,19,20,21],[0,1,2,3,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,20],[0,1,2,3,4,5,6,7,8,9,10,11,12,14,16,17,18,20,22,26],[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19],[0,1,2,3,4,5,6,7,8,10,11,12,14,16,17,20,21,22,24,28],[1,2,3,4,5,6,7,8,9,11,12,14,15,17,19,21,24,25,27,31]]/*END*/;

  // Adds the overlays to the clip art drawer, where the shelf, dragging and colour already work
  function register(ART) {
    KEEP.forEach((list, f) => list.forEach((i, n) => {
      const [group, words, make] = FAMILIES[f], d = make(i);
      ART.CLIP[group.replace(/ and .*/, '') + ' ' + (n + 1)] = { group, words: words + ' overlay', fill: d.fill || '', line: d.line || '', width: d.width || 4, grad: d.grad, clip: group === 'Line textures' };
    }));
  }
  return { FAMILIES, KEEP, register };
})();
