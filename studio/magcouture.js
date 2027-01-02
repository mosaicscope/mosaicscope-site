/* The couture kit: what the 500 "one idea each" fashion covers are drawn with.
   Covers are written in magcouture-1.js to -5.js on a page 100 wide and 141.4 tall, each one by hand round its own idea.
   Paths use only M L C Q Z with absolute numbers, so a drawing can be moved, turned, mirrored and trimmed to its own size.

   B c                     page colour (p paper, i ink, a main, b second, w light, k dark, u whichever reads, or #hex)
   P where 'flags'         picture, cut to a path or to [x, y, w, h]:  m mono  d duo  f faded  l light  k dark  w warm  z1.6 zoom
                           u.3 v-.2 slide  n1 another picture  Fx Fy flip  c2 lifted like paper  @12 turn  b1 white edge
   S path c 'flags'        drawing:  a60 strength  c2 lifted  >b:90 shade into b at an angle  @12 turn
   Ln path c width 'flags' drawn line:  -2,1 dashes  a60  @12
   M x y w h c             the magazine's name, as wide as its box
   Hd x y w h size c       headline;  D K Q summary, small heading, quote;  N n … cover line n;  I x y w h c issue;  T words … fixed words
   Text flags: c r line up, U capitals, i italic, v up, V down, @12 turn, h.5 outline only, t.2 spacing, l.9 lines, w700 weight,
               x filled with the picture, O330,0 round an ellipse, |p strip behind, f=name another font, F as wide as the box */
window.StudioCouture = (function () {
  'use strict';
  const T2 = Math.PI * 2, rad = Math.PI / 180, n = (v) => Math.round(v * 100) / 100;
  let L = null, v = 1;

  /* ---------------------------------------------------------------- PATHS */
  const map = (d, fn) => d.replace(/(-?[\d.]+(?:e-?\d+)?)[ ,]+(-?[\d.]+(?:e-?\d+)?)/g, (_, a, b) => { const q = fn(+a, +b); return n(q[0]) + ' ' + n(q[1]); });
  const mv = (d, dx, dy) => map(d, (x, y) => [x + dx, y + dy]);
  const turn = (d, a, x = 50, y = 70.7) => { const c = Math.cos(a * rad), s = Math.sin(a * rad); return map(d, (p, q) => [x + (p - x) * c - (q - y) * s, y + (p - x) * s + (q - y) * c]); };
  // A drawing made in a 100 square, put into a box, turned round the middle of it; flip = -1 mirrors it
  const at = (d, x, y, w, h = w, a = 0, flip = 1) => { const o = map(d, (p, q) => [x + (flip < 0 ? 100 - p : p) * w / 100, y + q * h / 100]); return a ? turn(o, a, x + w / 2, y + h / 2) : o; };
  const poly = (...p) => 'M' + (Array.isArray(p[0]) ? p : p.reduce((l, q, i) => (i % 2 ? l[l.length - 1].push(q) : l.push([q]), l), [])).map(q => n(q[0]) + ' ' + n(q[1])).join('L') + 'Z';
  const line = (...p) => poly(...p).slice(0, -1);
  const R = (x, y, w, h) => `M${n(x)} ${n(y)}L${n(x + w)} ${n(y)}L${n(x + w)} ${n(y + h)}L${n(x)} ${n(y + h)}Z`;
  const C = (x, y, r, q = r) => { const k = 0.5523; return `M${n(x - r)} ${n(y)}C${n(x - r)} ${n(y - q * k)} ${n(x - r * k)} ${n(y - q)} ${n(x)} ${n(y - q)}C${n(x + r * k)} ${n(y - q)} ${n(x + r)} ${n(y - q * k)} ${n(x + r)} ${n(y)}C${n(x + r)} ${n(y + q * k)} ${n(x + r * k)} ${n(y + q)} ${n(x)} ${n(y + q)}C${n(x - r * k)} ${n(y + q)} ${n(x - r)} ${n(y + q * k)} ${n(x - r)} ${n(y)}Z`; };
  const rep = (k, fn) => Array.from({ length: k }, (_, i) => fn(i, k > 1 ? i / (k - 1) : 0)).join('');
  const arc = (x, y, r, a, b, q = r, steps = 0) => { const m = steps || Math.max(3, Math.ceil(Math.abs(b - a) / 8)); return Array.from({ length: m + 1 }, (_, i) => { const t = (a + (b - a) * i / m - 90) * rad; return [x + Math.cos(t) * r, y + Math.sin(t) * q]; }); };
  const pie = (x, y, r, a, b, r0 = 0, q = r, q0 = r0) => poly(...arc(x, y, r, a, b, q), ...(r0 ? arc(x, y, r0, b, a, q0) : [[x, y]]));
  const arch = (x, y, w, h) => `M${n(x)} ${n(y + h)}L${n(x)} ${n(y + w / 2)}C${n(x)} ${n(y + w * 0.224)} ${n(x + w * 0.224)} ${n(y)} ${n(x + w / 2)} ${n(y)}C${n(x + w * 0.776)} ${n(y)} ${n(x + w)} ${n(y + w * 0.224)} ${n(x + w)} ${n(y + w / 2)}L${n(x + w)} ${n(y + h)}Z`;
  const star = (x, y, k, r, r2, a = 0) => poly(...Array.from({ length: k * 2 }, (_, i) => { const t = (a - 90) * rad + i * Math.PI / k, q = i % 2 ? r2 : r; return [x + Math.cos(t) * q, y + Math.sin(t) * q]; }));
  const reg = (x, y, k, r, a = 0) => poly(...Array.from({ length: k }, (_, i) => { const t = (a - 90) * rad + i * T2 / k; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; }));
  const noise = (s) => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
  // A closed soft curve through points, and an open one
  const soft = (p, open) => { const k = p.length, g = (i) => p[open ? Math.max(0, Math.min(k - 1, i)) : (i + k) % k]; let s = 'M' + n(p[0][0]) + ' ' + n(p[0][1]); for (let i = 0; i < (open ? k - 1 : k); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); s += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; } return s + (open ? '' : 'Z'); };
  const run = (...p) => soft(p.reduce((l, q, i) => (i % 2 ? l[l.length - 1].push(q) : l.push([q]), l), []), true);
  const blob = (x, y, r, seed = 1, rough = 0.25, k = 8, q = r) => { const f = noise(seed * 7919); return soft(Array.from({ length: k }, (_, i) => { const t = i / k * T2, m = 1 - rough / 2 + f() * rough; return [x + Math.cos(t) * r * m, y + Math.sin(t) * q * m]; })); };
  const fnl = (fn, a, b, k = 40) => 'M' + Array.from({ length: k + 1 }, (_, i) => { const q = fn(a + (b - a) * i / k); return n(q[0]) + ' ' + n(q[1]); }).join('L');
  const spiral = (x, y, r0, r1, turns, k = turns * 24, q = 1) => fnl(t => { const a = t * turns * T2, r = r0 + (r1 - r0) * t; return [x + Math.cos(a) * r, y + Math.sin(a) * r * q]; }, 0, 1, Math.round(k));
  // A ribbon between two edges: each edge is a function of t (0 to 1) giving a point
  const strip = (f, g, k = 30) => poly(...Array.from({ length: k + 1 }, (_, i) => f(i / k)), ...Array.from({ length: k + 1 }, (_, i) => g(1 - i / k)));
  const bar = (x1, y1, x2, y2, w, w2 = w) => { const l = Math.hypot(x2 - x1, y2 - y1) || 1, a = -(y2 - y1) / l / 2, b = (x2 - x1) / l / 2; return poly([x1 + a * w, y1 + b * w], [x2 + a * w2, y2 + b * w2], [x2 - a * w2, y2 - b * w2], [x1 - a * w, y1 - b * w]); };
  // A torn edge from side to side; down = the paper below it, up = the paper above it
  const tear = (y, rough, seed, to, k = 34, slope = 0) => { const f = noise(seed * 977); return poly([-2, to], ...Array.from({ length: k + 1 }, (_, i) => [-2 + 104 * i / k, y + slope * (i / k - 0.5) + (f() - 0.5) * rough]), [102, to]); };
  const petal = (x, y, a, len, wide) => turn(`M${n(x)} ${n(y)}C${n(x - wide)} ${n(y - len * 0.3)} ${n(x - wide * 0.7)} ${n(y - len * 0.8)} ${n(x)} ${n(y - len)}C${n(x + wide * 0.7)} ${n(y - len * 0.8)} ${n(x + wide)} ${n(y - len * 0.3)} ${n(x)} ${n(y)}Z`, a, x, y);
  // Right half of a drawing, from the middle of the top to the middle of the foot; the left half is its mirror image
  function sym(d) {
    const seg = d.match(/[MLC][^MLC]+/g).map(s => [s[0], s.slice(1).trim().split(/[ ,]+/).map(Number)]), pts = [[seg[0][1][0], seg[0][1][1]]], back = [];
    for (let i = 1; i < seg.length; i++) { const [k, a] = seg[i], from = pts[pts.length - 1], m = (x) => n(100 - x); back.unshift(k === 'L' ? `L${m(from[0])} ${from[1]}` : `C${m(a[2])} ${a[3]} ${m(a[0])} ${a[1]} ${m(from[0])} ${from[1]}`); pts.push(a.slice(-2)); }
    return d + `L${n(100 - pts[pts.length - 1][0])} ${pts[pts.length - 1][1]}` + back.join('') + 'Z';
  }

  /* ---------------------------------------------------------------- DRAWINGS, each in a 100 square */
  const G = {
    gown: sym('M50 9C54 9 57 4 62 3C67 8 64 18 59 29C66 38 68 48 65 58C62 72 74 88 94 97C78 101 64 100 50 100'),
    ball: sym('M50 9C54 9 57 4 61 3C65 10 61 20 57 29C80 38 96 66 99 95C84 101 66 100 50 99'),
    slip: sym('M50 20L58 12L59 1L61 1L62 14C66 22 60 32 62 42C66 56 69 78 70 99L50 99'),
    shift: sym('M50 9C55 9 58 5 60 2L72 6L75 24L67 26C66 40 70 70 72 98L50 98'),
    coat: sym('M50 20L58 2L73 7C80 11 82 20 83 28L92 64L81 67L72 34L78 99L50 99'),
    cape: sym('M50 8C55 7 58 4 60 3C78 12 92 58 98 92C82 98 66 99 50 98'),
    jacket: sym('M50 46L60 2L75 9C83 14 85 24 86 34L93 82L80 84L74 40L77 92C68 97 58 96 50 90'),
    pants: sym('M50 2L68 2L72 28L84 99L60 99L51 38L50 38'),
    skirt: sym('M50 2L62 2L64 8C72 30 86 64 96 94C80 100 66 100 50 99'),
    corset: sym('M50 20C56 4 70 0 77 12C77 32 66 42 66 54C66 68 74 78 77 90C68 91 58 95 50 100'),
    form: sym('M50 1L56 1L57 12C74 15 81 22 78 34C74 46 66 50 67 60C69 70 74 74 72 82L53 84L53 94L68 99L50 99'),
    shirt: sym('M50 12L60 2L76 8L97 32L86 44L76 34L77 98L50 98'),
    bow: sym('M50 38C56 34 58 38 58 42C70 26 88 16 97 20C100 34 100 50 96 64C84 66 68 62 58 54C60 64 72 82 82 92L70 98C60 88 54 72 50 60'),
    bowtie: sym('M50 40L56 40L96 20L96 80L56 60L50 60'),
    tie: sym('M50 2L62 4L58 16L68 80L50 100'),
    hanger: 'M50 6C60 4 66 18 54 26L54 32L97 58C102 64 98 70 92 69L8 69C2 70 -2 64 3 58L46 32L46 22C56 20 57 12 50 12C46 12 44 15 44 19L38 19C38 10 43 6 50 6ZM50 39L14 62L86 62Z',
    heel: 'M4 20C8 10 20 6 27 14C40 34 60 58 90 66C98 69 99 78 94 81L62 81C44 76 30 62 20 48L14 97L9 97L8 46C4 38 2 30 4 20Z',
    boot: 'M26 2L66 2C64 22 62 38 64 54C74 66 96 66 97 82L97 88L56 88L46 78L44 97L33 97L30 68C26 46 28 24 26 2Z',
    platform: 'M6 20C14 10 26 14 32 22C44 42 66 52 92 58C98 62 98 70 96 92L58 92L50 74L30 60L26 92L10 92L8 50C4 40 4 30 6 20Z',
    ballet: 'M4 40C18 30 30 46 44 48C62 50 78 42 92 44C100 48 98 60 88 62C66 70 36 72 14 64C4 60 0 48 4 40ZM16 46C26 52 40 56 54 54C42 50 26 42 16 46Z',
    glove: 'M30 99C32 78 30 62 26 48C20 42 14 34 12 26C14 22 18 22 21 26L32 38L30 10C30 5 37 5 38 10L42 34L44 4C45 -1 52 -1 52 4L53 34L58 8C60 3 66 4 65 9L62 38L70 20C73 16 78 18 77 23L70 50C66 62 64 78 68 99Z',
    hand: 'M34 99C36 84 34 74 24 62L6 44C4 38 10 35 15 39L30 50L24 14C24 8 31 7 33 13L42 44L42 6C43 0 50 0 51 6L54 43L62 10C64 5 71 7 70 13L64 48L78 26C82 22 87 26 85 31L72 60C66 72 64 84 66 99Z',
    lips: 'M2 46C14 36 28 18 38 20C44 21 47 26 50 28C53 26 56 21 62 20C72 18 86 36 98 46C86 66 70 82 50 82C30 82 14 66 2 46ZM12 47C28 50 38 46 50 49C62 46 72 50 88 47C72 42 62 44 50 43C38 44 28 42 12 47Z',
    mouth: 'M2 46C14 36 28 18 38 20C44 21 47 26 50 28C53 26 56 21 62 20C72 18 86 36 98 46C86 66 70 82 50 82C30 82 14 66 2 46Z',
    eye: 'M2 50C20 20 40 12 54 14C74 16 90 34 98 50C82 70 66 80 50 80C32 80 14 68 2 50Z',
    brow: 'M2 70C24 40 52 24 98 44C64 38 36 50 8 78Z',
    face: 'M98 2C60 -4 34 10 30 34C30 42 26 46 18 56C16 59 20 61 24 62C22 66 22 68 25 70C22 72 23 75 26 76C24 84 30 88 42 86C50 85 54 90 54 99L98 99Z',
    scissors: 'M44 50L18 4C14 2 13 6 14 9L40 60C34 62 28 62 22 66C12 72 10 88 20 95C32 100 44 90 46 72L50 64L54 72C56 90 68 100 80 95C90 88 88 72 78 66C72 62 66 62 60 60L86 9C87 6 86 2 82 4L56 50L50 60ZM26 74C32 70 38 72 38 78C37 86 30 90 25 88C20 84 21 78 26 74ZM74 74C79 78 80 84 75 88C70 90 63 86 62 78C62 72 68 70 74 74Z',
    needle: 'M46 2C49 -1 53 -1 54 4L51 99L49 99L45 6ZM48.5 5L49 16L51 16L51.5 5Z',
    spool: 'M16 4L84 4L84 16L74 20L74 80L84 84L84 96L16 96L16 84L26 80L26 20L16 16Z',
    thimble: sym('M50 4C66 4 72 12 74 24L82 88L84 97L50 97'),
    pin: C(50, 10, 10) + 'M47 18L53 18L51 99L49 99Z',
    safety: 'M8 50C8 30 30 30 30 46L82 46C88 32 100 38 98 54C96 68 84 68 82 58L26 58C18 72 8 64 8 50ZM16 50C16 58 22 56 23 51L82 51L23 49C22 43 16 43 16 50Z',
    iron: 'M4 88C6 54 30 40 66 40L62 24L34 24L34 14L72 14L96 88Z',
    bag: 'M6 40L94 40L99 97L1 97ZM28 40C28 2 72 2 72 40L65 40C65 12 35 12 35 40Z',
    clutch: 'M2 20L98 20L98 84L2 84ZM2 20L50 58L98 20L98 26L54 62C52 66 48 66 46 62L2 26Z',
    hat: 'M2 66C18 54 26 56 30 52C30 28 36 18 50 18C64 18 70 28 70 52C74 56 82 54 98 66C84 80 66 82 50 82C34 82 16 80 2 66Z',
    cloche: 'M10 74C10 30 26 8 52 8C78 8 90 32 90 62C96 68 98 76 94 84C70 70 34 74 8 92C4 86 6 78 10 74Z',
    top: 'M22 4L78 4L74 72C88 72 98 76 98 82C98 92 72 96 50 96C28 96 2 92 2 82C2 76 12 72 26 72Z',
    veil: 'M50 2C78 2 88 26 90 50C92 72 98 86 100 99L0 99C2 86 8 72 10 50C12 26 22 2 50 2Z',
    crown: 'M4 92L0 30L24 58L34 12L50 50L66 12L76 58L100 30L96 92Z',
    bottle: 'M38 2L62 2L62 20L56 20L56 28C78 30 90 40 90 56L90 90C90 96 86 99 80 99L20 99C14 99 10 96 10 90L10 56C10 40 22 30 44 28L44 20L38 20Z',
    flacon: 'M36 2L64 2L68 18L58 22L58 32L92 32L92 99L8 99L8 32L42 32L42 22L32 18Z',
    lipstick: 'M36 46L36 18C44 6 56 2 64 4L64 46ZM30 46L70 46L70 64L30 64ZM24 64L76 64L76 99L24 99Z',
    brush: 'M50 2C60 14 62 26 60 38L40 38C38 26 40 14 50 2ZM40 40L60 40L58 54L42 54ZM43 55L57 55L53 99L47 99Z',
    gem: 'M22 12L78 12L99 40L50 96L1 40Z',
    facets: 'M22 12L36 40L50 12L64 40L78 12M1 40L99 40M36 40L50 96L64 40',
    drop: 'M50 2C62 34 84 50 84 70C84 88 68 99 50 99C32 99 16 88 16 70C16 50 38 34 50 2Z',
    glasses: 'M2 34C20 28 38 30 46 38C48 36 52 36 54 38C62 30 80 28 98 34L97 42C96 62 88 70 74 70C60 70 54 60 53 46C51 44 49 44 47 46C46 60 40 70 26 70C12 70 4 62 3 42Z',
    mask: 'M2 34C24 26 38 32 50 40C62 32 76 26 98 34C98 60 84 74 70 70C60 66 56 58 50 58C44 58 40 66 30 70C16 74 2 60 2 34ZM16 46C22 38 34 42 40 50C32 56 20 56 16 46ZM84 46C80 56 68 56 60 50C66 42 78 38 84 46Z',
    fan: pie(50, 76, 52, -72, 72, 12),
    feather: 'M50 99C48 80 30 76 22 56C14 32 30 10 60 1C82 16 84 42 70 62C64 72 54 80 52 99ZM51 78C50 56 54 32 60 12C52 32 47 56 48 76Z',
    swan: 'M62 20C62 6 42 2 36 14C32 24 44 34 44 46C42 56 24 54 14 72C18 90 40 97 62 95C86 93 98 80 99 58C86 68 70 64 58 56C52 46 54 34 48 24C48 18 54 18 56 22L70 26Z',
    horse: 'M20 99C18 70 30 54 34 42C36 30 44 20 54 14L54 2L64 12C80 20 90 38 96 54C92 64 84 64 76 58C68 54 62 56 58 58C66 70 72 84 74 99Z',
    moth: sym('M50 24C56 14 58 20 56 30C70 14 92 10 99 22C97 40 84 52 66 54C80 58 86 72 78 88C68 90 58 78 54 62L50 82'),
    fish: 'M2 50C20 20 54 16 76 44L98 24C94 42 94 58 98 76L76 56C54 84 20 80 2 50Z',
    shell: sym('M50 6C80 8 99 32 97 56C94 62 84 70 64 84L70 96L50 96'),
    tulip: sym('M50 4C60 14 64 20 66 26C72 18 80 12 86 8C92 40 84 62 54 66L54 99L50 99'),
    leaf: 'M50 1C82 26 86 64 52 92L52 99L48 99L48 92C14 64 18 26 50 1Z',
    vase: sym('M50 2L66 2L62 20C80 32 88 46 84 64C80 82 70 90 66 99L50 99'),
    column: sym('M50 2L84 2L84 10L72 16L70 84L82 90L86 98L50 98'),
    chair: 'M22 2L32 2L34 50L82 50L82 60L80 98L72 98L72 62L34 62L30 98L20 98Z',
    key: 'M50 2C66 2 74 12 74 24C74 36 66 44 55 46L55 78L70 78L70 86L55 86L55 90L66 90L66 98L45 98L45 46C34 44 26 36 26 24C26 12 34 2 50 2ZM50 12C42 12 37 17 37 24C37 31 42 36 50 36C58 36 63 31 63 24C63 17 58 12 50 12Z',
    bell: sym('M50 4C66 6 70 24 72 46C74 64 82 72 92 82L50 84'),
    bird: 'M2 40C20 30 30 42 44 44C56 30 76 8 99 2C94 22 82 38 72 50C84 58 92 70 96 82C76 78 58 74 44 64C28 62 12 56 2 40Z',
    snake: 'M14 92C36 98 60 96 64 80C68 62 24 66 26 44C28 26 66 34 72 18C74 10 64 4 56 8L44 12L54 18C60 18 60 22 54 24C40 28 14 24 12 46C12 70 52 64 50 78C48 86 30 84 14 92Z',
    stocking: 'M34 1L66 1C68 30 62 50 62 66C64 78 82 82 90 92C88 99 70 99 54 97C42 94 40 84 42 70C42 50 32 30 34 1Z',
    lamp: 'M34 2L66 2L92 46L8 46ZM48 46L52 46L52 92L72 98L28 98L48 92Z',
    figure: 'M50 1C55 1 57 5 57 9C57 13 55 16 53 17L53 20C60 21 64 24 65 30L72 50L68 52L61 36C60 42 58 46 60 52C64 66 74 84 80 97L22 97C34 82 40 66 41 52C43 46 40 42 39 36L33 52L29 50L35 30C36 24 40 21 47 20L47 17C45 16 43 13 43 9C43 5 45 1 50 1Z',
    walker: 'M52 1C57 1 59 5 58 9C57 13 55 15 53 16L54 20C60 22 63 28 64 36L74 50L71 53L60 42C60 48 62 54 62 60L74 78L86 92L82 96L66 82L54 64L46 80L32 99L26 96L38 76L42 56C40 46 40 40 41 34L32 48L26 62L22 60L28 44L38 26C41 21 45 20 48 20L48 16C45 14 44 11 45 7C46 3 48 1 52 1Z',
    crane: 'M2 30L30 34C40 20 60 20 66 36C70 46 84 50 98 44C88 60 74 66 60 62L56 97L53 97L54 64L44 62L40 97L37 97L40 60C30 54 30 44 28 38Z',
    braid: 'M50 2C70 12 70 24 50 32C30 40 30 52 50 60C70 68 70 80 50 90L48 99L44 90C64 80 62 72 44 64C24 54 26 36 46 28C62 20 60 14 50 2Z'
  };

  /* ---------------------------------------------------------------- PAGE PARTS */
  const COL = { p: 'paper', i: 'ink', a: 'accent', b: 'accent2', w: 'white', k: 'dark', u: 'auto' }, col = (c) => COL[c] || c;
  // A path in page units becomes an item no bigger than the path
  function fitted(d) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    map(d, (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); return [0, 0]; });
    if (x1 - x0 < 0.6) { x0 -= 0.3; x1 += 0.3; } if (y1 - y0 < 0.6) { y0 -= 0.3; y1 += 0.3; }
    const w = x1 - x0, h = y1 - y0;
    return { kind: map(d, (x, y) => [(x - x0) / w * 100, (y - y0) / h * 100]), x: x0, y: y0 * v, w, h: h * v };
  }
  const FX = { m: 'mono', d: 'duo', f: 'faded', l: 'light', k: 'dark', w: 'warm' };
  const B = (c) => L.s('rect', 0, 0, 100, L.H, col(c));
  function P(where, flags = '') {
    const o = {}; let key = 'p0';
    flags.split(' ').forEach(f => { if (!f) return; const r = f.slice(1); if (FX[f]) o.fx = FX[f]; else if (f[0] === 'z') o.zoom = +r; else if (f[0] === 'u') o.px = +r; else if (f[0] === 'v') o.py = +r; else if (f[0] === 'n') key = 'p' + r; else if (f[0] === 'F') o.flip = r; else if (f[0] === 'c') o.cast = +r; else if (f[0] === '@') o.rot = +r; else if (f[0] === 'b') o.border = +r; else throw new Error('picture flag ' + f); });
    if (Array.isArray(where)) return L.p(key, where[0], where[1] * v, where[2], where[3] * v, { shape: o.cast ? R(0, 0, 100, 100) : undefined, ...o });
    const f = fitted(where);
    return L.p(key, f.x, f.y, f.w, f.h, { shape: f.kind, ...o });
  }
  const full = (flags) => P([0, 0, 100, 141.42], flags);
  function S(d, c, flags = '') {
    const o = {}, f = fitted(d);
    flags.split(' ').forEach(q => { if (!q) return; if (q[0] === 'a') o.alpha = +q.slice(1); else if (q[0] === 'c') o.cast = +q.slice(1); else if (q[0] === '>') { const [to, g] = q.slice(1).split(':'); o.to = col(to); o.angle = +g || 0; } else if (q[0] === '@') o.rot = +q.slice(1); else throw new Error('drawing flag ' + q); });
    return L.s(f.kind, f.x, f.y, f.w, f.h, col(c), o);
  }
  function Ln(d, c, w = 0.4, flags = '') {
    const o = { line: w }, f = fitted(d);
    flags.split(' ').forEach(q => { if (!q) return; if (q[0] === 'a') o.alpha = +q.slice(1); else if (q[0] === '@') o.rot = +q.slice(1); else if (q[0] === '-') o.dash = q.slice(1).split(',').map(Number); else throw new Error('line flag ' + q); });
    return L.s(f.kind, f.x, f.y, f.w, f.h, col(c), o);
  }
  const FONT = { did: 'Bodoni Moda', pla: 'Playfair Display', abr: 'Abril Fatface', ita: 'Italiana', cor: 'Cormorant Garamond', dms: 'DM Serif Display', ant: 'Anton', beb: 'Bebas Neue', osw: 'Oswald', arc: 'Archivo Black', spa: 'Space Grotesk', poi: 'Poiret One', lim: 'Limelight', jos: 'Josefin Sans', pra: 'Prata', mar: 'Marcellus', ten: 'Tenor Sans', syn: 'Syne', syc: 'Syncopate', maj: 'Major Mono Display', big: 'Big Shoulders Display', glo: 'Gloock', ins: 'Instrument Serif', yes: 'Yeseva One', jul: 'Julius Sans One', rub: 'Rubik Mono One', uni: 'Unica One', six: 'Six Caps', cin: 'Cinzel', unb: 'Unbounded', fra: 'Fraunces', mon: 'Space Mono', lor: 'Lora', int: 'Inter', ora: 'Oranienbaum', bri: 'Bricolage Grotesque', fat: 'UnifrakturMaguntia', cav: 'Caveat', wor: 'Work Sans', man: 'Manrope', dm: 'DM Sans', car: 'Cardo', tek: 'Teko', mat: 'Monoton' };
  function words(key, x, y, w, h, o, flags = '') {
    const it = { squeeze: true, snug: true, ...o };
    let turned = 0;
    flags.split(' ').forEach(f => {
      if (!f) return;
      const r = f.slice(1);
      if (f === 'c') it.align = 'center'; else if (f === 'r') it.align = 'right'; else if (f === 'U') it.caps = true; else if (f === 'n') it.caps = false; else if (f === 'i') it.italic = true; else if (f === 'F') it.fit = true; else if (f === 'x') it.photo = true; else if (f === 'v') turned = -90; else if (f === 'V') turned = 90; else if (f === 'k') it.stack = true;
      else if (f.startsWith('f=')) it.font = FONT[f.slice(2)]; else if (f[0] === '@') it.rot = +r; else if (f[0] === 'h') it.hollow = +r; else if (f[0] === 't') it.track = +r; else if (f[0] === 'l') it.lead = +r; else if (f[0] === 'w') it.weight = +r; else if (f[0] === 'O') { const [a, b] = r.split(','); it.ring = +a; it.from = +b || 0; } else if (f[0] === '|') it.box = col(r); else if (f[0] === 's') it.sub = +r;
      else throw new Error('word flag ' + f);
    });
    let Y = y * v, Hh = h * v;
    if (turned) { const cx = x + w / 2, cy = Y + Hh / 2, W = Hh; Hh = w; w = W; x = cx - w / 2; Y = cy - Hh / 2; it.rot = (it.rot || 0) + turned; }
    if (it.fit && !it.ring) it.size = Math.min(it.size || 99, Hh * 0.96);
    const t = L.t(key, x, Y, w, it);
    t.h = Hh;
    if (t.fit && !t.ring) t.size = Math.min(t.size, Hh * 0.96);
    return t;
  }
  const M = (x, y, w, h, c, f) => words('masthead', x, y, w, h, { font: 'head', fit: true, size: 90, caps: true, lead: 0.95, color: col(c) }, f);
  // The name without stretching to its box: for small, quiet or curved names
  const m = (x, y, w, h, size, c, f) => words('masthead', x, y, w, h, { font: 'head', size, lead: 1, color: col(c) }, f);
  const Hd = (x, y, w, h, size, c, f) => words('headline', x, y, w, h, { font: 'head', size, lead: 0.98, color: col(c) }, f);
  const D = (x, y, w, h, size, c, f) => words('deck', x, y, w, h, { size, lead: 1.32, color: col(c) }, f);
  const K = (x, y, w, h, size, c, f) => words('kicker', x, y, w, h, { size, lead: 1.15, caps: true, track: 0.16, weight: 700, color: col(c) }, f);
  const N = (k, x, y, w, h, size, c, f) => words('l' + k, x, y, w, h, { font: 'head', size, sub: 0.6, lead: 1.06, color: col(c) }, f);
  const I = (x, y, w, h, c, f) => words('issue', x, y, w, h, { size: 1.9, caps: true, track: 0.14, lead: 1.2, color: col(c) }, f);
  // Words that belong to the idea. {m} the name, {m1} its first letter, {h} the headline, {h1} its first word
  const T = (s, x, y, w, h, size, c, f) => words('mark', x, y, w, h, { text: s, font: 'head', size, lead: 1, color: col(c) }, f);

  /* ---------------------------------------------------------------- COLOURS AND TYPE, by name */
  const PAL = {
    bone: 'f3eee4 191715 9c3b26 cdbfa6', noir: '0e0e10 f3efe7 c9a25a 5b2026', rouge: 'c4161c fff3ea 1a0c0c f2b8a0', blush: 'f6dcd6 3a1420 b5294e fbf3ee', klein: '1a2fc4 f6f4ee ffd23f 0a0f3c', butter: 'f7e7a6 2a2012 c2472a 7e93b8',
    jade: '0f4a3c f2ead6 e0a63a 8fc0a4', lilac: 'd9cdec 221438 6a3fa8 f4e26a', rust: 'b5482a fbeedd 2a120b f0b47a', fog: 'dfe3e4 20272b 4f7385 b8a89a', ink: '12182b efe9dc e2553d 7fa0c4', chalk: 'fbfaf6 111111 111111 d9d6cd',
    acid: 'dcf23c 141414 3a22c9 ffffff', coral: 'ff7a5c 2a0f16 fff1e4 7a1f3d', cocoa: '3b221a f5e6d3 d98a5b 8e5a44', sky: 'bcd7ea 14233a e2502f f8f4ea', olive: '5d6038 f4eed8 20210f d3b45c', plum: '3d1230 f7e4ea ee8aa0 8a3b6e',
    sand: 'd8c3a0 2c2014 7a2e1d f6ecd9', mint: 'c9e8d6 12332a e4572e f7f7ef', steel: '8d99a3 101418 f4f4f0 d4482d', lemon: 'fff04a 161616 e0218a ffffff', wine: '5a0f22 f8ead9 e7b07c 24070f', pearl: 'ece8e6 2b2530 a07f8f c9c3cb',
    flame: 'f2461d fff4df 1b1030 ffc04a', moss: '27382a eef0dc c9d36a 6f8a5c', peach: 'ffd3b0 3b1730 d9443f 5d8a88', navy: '0d1f45 f7f1e1 ef8a3c 9fb6dd', clay: 'c98a68 23130d f8ede0 6b2f20', hot: 'ee2a7b fff2f6 210a1b ffd84d',
    teal: '0f6b75 fbf3e2 f6a21b 083a42', stone: 'b9b3a6 1d1b18 f5f2ea 75332a', snow: 'ffffff 161616 d0202a 9fb7c9', gold: 'c99b34 1c1407 fff6dc 5c1a1a', violet: '4a22a8 f5eeff ffb03a 1d0b4d', tea: 'efe2cb 33241a 5d7a4a d08c4c',
    ice: 'e4f1f5 0e2a38 1d7fa6 f29c9c', night: '090d1f e8ecf7 8f7cf0 e9c46a', brick: '8c2f1f fbeadb f4c95d 2f0f0a', cream: 'f8f0dc 2b1a10 d2691e 3c5a6b'
  };
  const pals = {};
  Object.entries(PAL).forEach(([k, s]) => { pals[k] = s.split(' ').map(c => '#' + c); });
  // "bone did int" = colours, headline font, reading font
  const look = (s) => { const [p, h, b] = s.split(' '); if (!pals[p] || !FONT[h] || b && !FONT[b]) throw new Error('unknown look ' + s); return { pal: pals[p], head: FONT[h], body: FONT[b || 'dm'] }; };

  /* ---------------------------------------------------------------- CHAPTERS */
  const chapters = [];
  const kit = { B, P, full, S, Ln, M, m, Hd, D, K, N, I, T, G, R, C, at, mv, turn, poly, line, rep, arc, pie, arch, star, reg, soft, run, blob, fnl, spiral, strip, bar, tear, petal, sym, noise, map, v: () => v };
  const chapter = (id, name, note, make) => chapters.push({ id, name, note, covers: make(kit) });
  function register(D) {
    chapters.forEach(ch => {
      const first = look(ch.covers[0][1]), fam = { id: 'hc_' + ch.id, name: ch.name, region: 'High fashion', note: ch.note, look: { ...first, shelf: 'couture' } };
      D.FAMILIES.push(fam);
      ch.covers.forEach(([name, l, make], i) => {
        const key = `h_${ch.id}${i}`;
        D.COVERS[key] = [name, (maker) => { L = maker; v = L.H / 141.42; return make().flat(3); }];
        D.LIBRARY[key] = { key, name, family: fam.id, cover: true, look: look(l) };
      });
    });
  }
  return { chapter, chapters, register, G };
})();
