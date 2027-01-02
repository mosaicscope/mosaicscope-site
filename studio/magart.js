/* The art drawer for the magazine maker: page shapes, clip art and word art.
   Every drawing here is made for MosaicScope from plain curves; nothing is copied. Art sits on a
   100 by 100 square and is see-through wherever there is no ink. */
window.StudioMagazineArt = (function () {
  'use strict';
  const n = (v) => Math.round(v * 10) / 10;
  const C = (x, y, r) => `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`;
  const E = (x, y, a, b) => `M${n(x - a)} ${n(y)}a${a} ${b} 0 1 0 ${n(2 * a)} 0a${a} ${b} 0 1 0 ${n(-2 * a)} 0Z`;
  const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;
  const P = (s) => 'M' + s + 'Z';
  // Around the middle: `count` copies of a point at a radius
  const ring = (count, r, fn, turn = 0, x = 50, y = 50) => Array.from({ length: count }, (_, i) => { const a = i / count * Math.PI * 2 + turn; return fn(n(x + Math.cos(a) * r), n(y + Math.sin(a) * r), a, i); }).join('');
  const star = (points, out, inner, x = 50, y = 50, turn = -Math.PI / 2) => P(Array.from({ length: points * 2 }, (_, i) => { const a = turn + i * Math.PI / points, r = i % 2 ? inner : out; return n(x + Math.cos(a) * r) + ' ' + n(y + Math.sin(a) * r); }).join(' '));
  const petal = (x, y, a, len, wide) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => n(x + c * u - s * v) + ' ' + n(y + s * u + c * v); return `M${q(0, 0)}C${q(len * 0.3, -wide)} ${q(len * 0.8, -wide * 0.6)} ${q(len, 0)}C${q(len * 0.8, wide * 0.6)} ${q(len * 0.3, wide)} ${q(0, 0)}Z`; };
  const flower = (count, len, wide, x = 50, y = 50, turn = 0) => Array.from({ length: count }, (_, i) => petal(x, y, turn + i / count * Math.PI * 2, len, wide)).join('');
  const zig = (y, h, teeth) => { let s = `M0 ${y}`; for (let i = 0; i < teeth; i++) s += `L${n((i + 0.5) * 100 / teeth)} ${y - h}L${n((i + 1) * 100 / teeth)} ${y}`; return s; };
  const scallop = (y, h, count) => { let s = `M0 0H100V${y}`; for (let i = count - 1; i >= 0; i--) s += `Q${n((i + 0.5) * 100 / count)} ${y + h * 2} ${n(i * 100 / count)} ${y}`; return s + 'Z'; };
  const grid = (cols, rows, fn) => Array.from({ length: cols * rows }, (_, i) => fn((i % cols + 0.5) * 100 / cols, (Math.floor(i / cols) + 0.5) * 100 / rows, i % cols, Math.floor(i / cols))).join('');

  /* ---------------------------------------------------------------- SHAPES THE PAGE LAYOUTS ALSO USE */
  const SHAPES = {
    cusp: 'M0 100V40C0 31 5 27 12 27C11 19 19 14 27 16C29 9 37 6 44 9C45 5 48 2 50 0C52 2 55 5 56 9C63 6 71 9 73 16C81 14 89 19 88 27C95 27 100 31 100 40V100Z',
    scallop: scallop(84, 8, 9), scallopfine: scallop(90, 5, 16),
    toran: R(0, 0, 100, 12) + Array.from({ length: 12 }, (_, i) => petal((i + 0.5) * 100 / 12, 12, Math.PI / 2, i % 2 ? 60 : 88, 4.4)).join(''),
    bunting: R(0, 0, 100, 5) + Array.from({ length: 9 }, (_, i) => P(`${n(i * 100 / 9 + 1)} 5 ${n((i + 1) * 100 / 9 - 1)} 5 ${n((i + 0.5) * 100 / 9)} 96`)).join(''),
    diamond: P('50 0 100 50 50 100 0 50'), tri: P('50 0 100 100 0 100'), wedge: P('0 14 100 50 0 86'), slash: P('28 0 100 0 72 100 0 100'),
    half: 'M0 100A50 100 0 0 1 100 100Z', quarter: 'M0 100V0C55 0 100 45 100 100Z', hex: P('25 3 75 3 100 50 75 97 25 97 0 50'), octagon: P('29 0 71 0 100 29 100 71 71 100 29 100 0 71 0 29'),
    lotus: petal(50, 98, -Math.PI / 2, 96, 26) + petal(50, 98, -Math.PI / 2 - 0.55, 82, 18) + petal(50, 98, -Math.PI / 2 + 0.55, 82, 18) + petal(50, 98, -Math.PI / 2 - 1.12, 56, 13) + petal(50, 98, -Math.PI / 2 + 1.12, 56, 13),
    paisley: 'M38 98C12 92 2 70 8 48C14 24 40 8 66 6C84 5 96 12 94 2C102 14 96 26 82 27C74 28 70 34 74 42C86 66 72 100 38 98ZM40 82C54 84 62 72 58 60C54 48 38 48 30 58C24 68 28 80 40 82Z',
    wave: 'M0 35C12 10 26 10 38 35S64 60 76 35S94 14 100 28V72C94 58 88 50 76 75S50 100 38 75S12 50 0 75Z', zigzag: zig(62, 34, 8) + 'L100 72' + Array.from({ length: 8 }, (_, i) => `L${n(100 - (i + 0.5) * 12.5)} 38L${n(100 - (i + 1) * 12.5)} 72`).join('') + 'Z',
    stamp: (() => { let s = 'M4 4'; const k = 9, step = 92 / k, side = (dx, dy, ox, oy) => { for (let i = 0; i < k; i++) { const ex = n(ox + dx * step * (i + 1)), ey = n(oy + dy * step * (i + 1)); s += `L${n(ox + dx * step * (i + 0.28))} ${n(oy + dy * step * (i + 0.28))}A${n(step * 0.24)} ${n(step * 0.24)} 0 0 0 ${n(ox + dx * step * (i + 0.72))} ${n(oy + dy * step * (i + 0.72))}L${ex} ${ey}`; } }; side(1, 0, 4, 4); side(0, 1, 96, 4); side(-1, 0, 96, 96); side(0, -1, 4, 96); return s + 'Z'; })(),
    jali: grid(6, 6, (x, y) => P(`${n(x)} ${n(y - 8)} ${n(x + 8)} ${n(y)} ${n(x)} ${n(y + 8)} ${n(x - 8)} ${n(y)}`) + C(n(x), n(y), 3)),
    dotgrid: grid(8, 8, (x, y) => C(n(x), n(y), 2.6)), checker: grid(8, 8, (x, y, i, j) => (i + j) % 2 ? '' : R(n(x - 6.25), n(y - 6.25), 12.5, 12.5)), stripes: Array.from({ length: 7 }, (_, i) => R(n(i * 14.6), 0, 7.3, 100)).join(''),
    bars: Array.from({ length: 6 }, (_, i) => R(0, n(i * 17), 100, n(9 - i))).join(''),
    frame: R(0, 0, 100, 100) + R(6, 5, 88, 90), frame2: R(0, 0, 100, 100) + R(3, 2.5, 94, 95) + R(5.5, 4.5, 89, 91) + R(7, 5.5, 86, 89),
    blob: 'M52 3C75 1 98 18 96 42C94 62 104 78 80 92C58 104 36 90 22 84C2 75-4 56 8 36C20 16 30 5 52 3Z',
    sunrise: Array.from({ length: 13 }, (_, i) => { const a = Math.PI + i * Math.PI / 13, b = a + Math.PI / 24; return P(`50 100 ${n(50 + Math.cos(a) * 75)} ${n(100 + Math.sin(a) * 100)} ${n(50 + Math.cos(b) * 75)} ${n(100 + Math.sin(b) * 100)}`); }).join('') + 'M28 100A22 30 0 0 1 72 100Z',
    mandala: flower(16, 49, 6) + flower(8, 30, 9, 50, 50, Math.PI / 8) + C(50, 50, 12) + ring(8, 7, (x, y) => C(x, y, 2)),
    ribbon: P('0 22 100 22 88 50 100 78 0 78 12 50'), pennant: P('0 8 100 50 0 92 14 50'), ticket: 'M0 8H100V36C90 36 90 64 100 64V92H0V64C10 64 10 36 0 36Z', torn: P('0 6 8 2 17 7 26 1 38 8 47 3 58 9 70 2 81 7 91 1 100 6 100 94 92 99 83 93 71 98 60 92 49 99 38 93 27 98 16 91 7 97 0 93'),
    pill: 'M28 0H72A28 50 0 0 1 72 100H28A28 50 0 0 1 28 0Z', shield: 'M50 0L100 14V48C100 74 78 92 50 100C22 92 0 74 0 48V14Z', badge: star(18, 50, 43), seal: star(32, 50, 46), cloud: 'M22 84C8 84 0 74 0 63C0 52 9 45 19 46C18 28 33 16 48 20C55 8 76 9 81 27C93 26 100 37 100 52C100 72 90 84 76 84Z',
    speech: 'M8 6H92C97 6 100 10 100 16V64C100 70 97 74 92 74H42L18 98L24 74H8C3 74 0 70 0 64V16C0 10 3 6 8 6Z', thought: E(54, 40, 46, 36) + C(22, 80, 9) + C(9, 94, 5),
    heart: 'M50 96C20 74 2 54 2 32C2 16 14 4 28 4C38 4 46 10 50 19C54 10 62 4 72 4C86 4 98 16 98 32C98 54 80 74 50 96Z', plus: P('36 0 64 0 64 36 100 36 100 64 64 64 64 100 36 100 36 64 0 64 0 36 36 36'), spark: 'M50 0C54 30 70 46 100 50C70 54 54 70 50 100C46 70 30 54 0 50C30 46 46 30 50 0Z'
  };

  /* ---------------------------------------------------------------- CLIP ART
     name: [group, other words to find it by, filled curves, drawn lines, line width] */
  const CLIP = {};
  const add = (group, name, words, fill, line, width) => { CLIP[name] = { group, words, fill: fill || '', line: line || '', width: width || 4 }; };

  let g = 'Nature';
  add(g, 'Sun', 'summer day light hot', C(50, 50, 21) + ring(12, 36, (x, y, a) => petal(x, y, a, 14, 4)));
  add(g, 'Crescent moon', 'night eid sleep', 'M62 6C30 8 10 30 10 54C10 78 30 96 56 94C72 93 84 84 90 74C66 80 42 66 40 44C38 28 48 12 62 6Z');
  add(g, 'Rain cloud', 'monsoon weather wet storm', 'M24 56C13 56 8 49 8 42C8 33 16 29 23 30C24 16 38 10 49 15C56 6 74 9 76 22C87 21 93 30 92 40C91 50 84 56 74 56Z' + petal(28, 66, 1.9, 22, 5) + petal(50, 70, 1.9, 24, 5) + petal(72, 66, 1.9, 22, 5));
  add(g, 'Mountains', 'hills peak trek himalaya snow', P('0 86 32 24 46 50 62 16 100 86') , 'M22 44L30 52L34 44L40 48M52 36L60 44L66 36L72 40', 4);
  add(g, 'Palm tree', 'beach coast coconut kerala island', 'M46 40C50 60 48 80 42 96H56C60 78 58 58 52 40Z' + petal(50, 36, -2.9, 40, 9) + petal(50, 36, -0.25, 40, 9) + petal(50, 36, -2.1, 34, 8) + petal(50, 36, -1.05, 34, 8) + petal(50, 36, 2.55, 30, 7) + petal(50, 36, 0.6, 30, 7) + C(46, 42, 5) + C(56, 42, 5));
  add(g, 'Banyan', 'tree shade village old', 'M50 6C66 6 74 16 74 24C86 22 96 32 92 44C90 54 80 58 70 55C64 62 36 62 30 55C20 58 10 54 8 44C4 32 14 22 26 24C26 16 34 6 50 6ZM43 62H57L63 94H37Z', 'M22 58V92M31 60V92M69 60V92M78 58V92', 2.5);
  add(g, 'Leaf', 'green plant eco garden', 'M16 86C10 46 36 14 90 10C92 62 60 92 16 86Z', 'M20 82C40 60 60 40 78 24', 3);
  add(g, 'Fern', 'frond forest', '', 'M50 96V8M50 24L28 12M50 24L72 12M50 40L22 28M50 40L78 28M50 56L20 46M50 56L80 46M50 72L26 64M50 72L74 64', 5);
  add(g, 'Cactus', 'desert dry rajasthan plant', 'M42 96V20C42 8 58 8 58 20V50H66V34C66 26 78 26 78 34V54C78 60 74 62 68 62H58V96ZM42 70H32C24 70 22 66 22 60V44C22 36 34 36 34 44V58H42Z' + R(30, 92, 40, 6));
  add(g, 'Daisy', 'flower spring bloom', flower(14, 46, 7) + C(50, 50, 14));
  add(g, 'Marigold', 'genda flower festival garland', ring(14, 32, (x, y) => C(x, y, 11)) + ring(9, 18, (x, y) => C(x, y, 10)) + C(50, 50, 10));
  add(g, 'Tulip', 'flower holland spring', 'M26 18C34 30 42 24 50 8C58 24 66 30 74 18C82 48 70 66 50 66C30 66 18 48 26 18ZM47 66H53V96H47Z' + petal(50, 94, -2.3, 34, 9));
  add(g, 'Lotus flower', 'kamal pond india bloom', SHAPES.lotus);
  add(g, 'Water drop', 'rain river clean', 'M50 4C66 30 82 46 82 66C82 84 68 96 50 96C32 96 18 84 18 66C18 46 34 30 50 4Z');
  add(g, 'Flame', 'fire heat spicy', 'M50 4C60 24 82 36 82 64C82 84 68 96 50 96C32 96 18 84 18 66C18 52 26 44 34 34C36 46 40 50 46 52C42 36 44 20 50 4ZM50 56C44 66 36 70 36 80C36 88 42 92 50 92C58 92 64 88 64 80C64 70 56 66 50 56Z');
  add(g, 'Snowflake', 'winter cold ice', '', ring(6, 44, (x, y) => `M50 50L${x} ${y}`) + ring(6, 28, (x, y, a) => `M${n(x + Math.cos(a + 0.9) * 13)} ${n(y + Math.sin(a + 0.9) * 13)}L${x} ${y}L${n(x + Math.cos(a - 0.9) * 13)} ${n(y + Math.sin(a - 0.9) * 13)}`), 5);
  add(g, 'Waves', 'sea ocean water river', '', 'M4 30Q16 16 28 30T52 30T76 30T100 30M4 54Q16 40 28 54T52 54T76 54T100 54M4 78Q16 64 28 78T52 78T76 78T100 78', 6);

  g = 'Food and drink';
  add(g, 'Chai glass', 'tea cutting masala cafe drink', 'M24 34H76L68 94H32ZM30 42L36 86H44L40 42Z', 'M40 24C32 16 48 12 40 4M58 24C50 16 66 12 58 4', 4);
  add(g, 'Coffee cup', 'espresso cafe filter morning', 'M16 40H74V66C74 82 62 92 45 92C28 92 16 82 16 66ZM74 48H82C96 48 96 72 76 74L74 66C84 66 84 56 74 56Z', 'M34 30C28 22 40 18 34 8M52 30C46 22 58 18 52 8', 4);
  add(g, 'Teapot', 'kettle brew pot', 'M28 36H66C78 44 82 60 76 74C70 88 58 92 46 92C32 92 20 84 18 68C16 54 20 44 28 36ZM18 58C8 56 8 40 2 34L12 32C16 40 16 48 22 48ZM76 48C94 40 98 70 76 76V68C88 64 86 52 78 56Z' + C(47, 24, 6) + R(36, 29, 22, 5));
  add(g, 'Mango', 'aam fruit summer', 'M58 16C86 20 96 48 80 72C66 94 36 98 20 82C6 68 10 50 26 42C38 36 40 14 58 16Z' + petal(60, 17, -0.6, 30, 9) + R(56, 6, 4, 12));
  add(g, 'Chilli', 'mirchi spice hot', 'M66 24C76 30 78 46 70 60C58 82 34 94 8 92C28 84 40 70 46 52C50 36 52 24 66 24Z' + 'M62 24C62 14 68 6 80 4L84 10C74 12 72 18 72 26Z');
  add(g, 'Lemon', 'nimbu citrus sour fresh', 'M8 50C14 44 22 24 50 24C78 24 86 44 92 50C86 56 78 76 50 76C22 76 14 56 8 50Z', 'M34 40C40 34 50 33 56 35', 3);
  add(g, 'Watermelon', 'fruit slice summer', 'M4 38H96C92 68 74 86 50 86C26 86 8 68 4 38Z' + C(30, 52, 3) + C(50, 62, 3) + C(70, 52, 3) + C(42, 46, 3) + C(60, 46, 3));
  add(g, 'Ice cream', 'kulfi gelato dessert sweet', C(36, 34, 18) + C(64, 34, 18) + C(50, 20, 17) + P('26 48 74 48 50 98'), 'M34 56L62 72M66 56L40 72', 2.5);
  add(g, 'Cupcake', 'cake bakery sweet birthday', 'M22 52C10 50 14 32 28 34C26 18 44 12 52 20C62 8 82 18 76 34C90 34 90 52 78 52ZM24 58H76L68 94H32Z' + C(52, 10, 6));
  add(g, 'Bread loaf', 'bakery toast baking', 'M14 46C4 40 6 18 28 18H72C94 18 96 40 86 46V82H14Z', 'M32 30L40 42M50 28L58 40M68 30L74 40', 4);
  add(g, 'Noodle bowl', 'ramen soup dinner', 'M6 52H94C92 76 74 92 50 92C26 92 8 76 6 52Z', 'M28 48C22 34 34 30 28 16M44 48C38 34 50 30 44 16M60 48C54 34 66 30 60 16M70 34L96 8M76 42L99 20', 4);
  add(g, 'Plate and cutlery', 'dinner restaurant meal food', C(50, 52, 28) + C(50, 52, 19) + R(6, 20, 4, 68) + 'M2 16H4V34H6V16H10V34H12V16H14V36C14 42 2 42 2 36Z' + 'M92 16C100 24 100 46 92 50V88H86V16Z');
  add(g, 'Bottle', 'juice drink soda glass', 'M42 4H58V22C58 32 70 36 70 50V90C70 94 68 96 64 96H36C32 96 30 94 30 90V50C30 36 42 32 42 22Z' + R(36, 58, 28, 20));
  add(g, 'Jalebi', 'sweet mithai spiral', '', 'M50 50C50 44 58 44 58 50C58 60 42 62 40 50C38 36 56 30 66 40C78 54 66 74 48 72C28 70 20 46 34 32C50 16 80 22 86 46C92 74 66 92 40 86C18 80 6 58 14 38', 8);
  add(g, 'Samosa', 'snack street food fried', 'M50 8L94 82C74 94 26 94 6 82Z', 'M50 22L30 70M50 22L70 70M16 80C34 86 66 86 84 80', 3);
  add(g, 'Pizza slice', 'italian cheese', 'M50 96L10 22C34 8 66 8 90 22Z' + C(40, 36, 7) + C(62, 42, 7) + C(50, 62, 6), 'M10 22C34 8 66 8 90 22', 9);

  g = 'Animals';
  add(g, 'Cat', 'kitten pet billi', 'M22 12L36 30C45 27 55 27 64 30L78 12L82 44C86 52 86 62 82 70C74 84 62 90 50 90C38 90 26 84 18 70C14 62 14 52 18 44Z' + C(38, 52, 5) + C(62, 52, 5) + P('45 64 55 64 50 70'), 'M30 66L6 62M30 72L8 76M70 66L94 62M70 72L92 76', 2);
  add(g, 'Dog', 'puppy pet kutta', 'M28 22C42 14 58 14 72 22C84 30 84 58 74 76C66 90 34 90 26 76C16 58 16 30 28 22ZM28 24C10 14 0 40 12 58C20 52 24 40 28 24ZM72 24C90 14 100 40 88 58C80 52 76 40 72 24Z' + C(38, 46, 5) + C(62, 46, 5) + E(50, 64, 10, 7));
  add(g, 'Elephant', 'haathi jungle big', 'M14 40C16 18 36 10 56 14C78 18 92 34 92 56V88H78V70H62V88H48V66C40 66 34 62 30 56C28 68 30 82 40 82V92C22 94 14 80 16 62C10 58 12 48 14 40Z' + C(32, 34, 4), 'M46 24C62 26 62 50 46 52', 3.5);
  add(g, 'Peacock', 'mor bird india feather', Array.from({ length: 7 }, (_, i) => { const a = Math.PI + i * Math.PI / 6, x = n(50 + Math.cos(a) * 40), y = n(64 + Math.sin(a) * 40); return C(x, y, 9) + C(x, y, 3.2); }).join('') + C(50, 42, 5.5) + 'M50 48C53 52 55 58 55 66C62 70 62 80 56 86H44C38 80 38 70 45 66C45 58 47 52 50 48Z', Array.from({ length: 7 }, (_, i) => { const a = Math.PI + i * Math.PI / 6; return `M${n(50 + Math.cos(a) * 17)} ${n(64 + Math.sin(a) * 17)}L${n(50 + Math.cos(a) * 30)} ${n(64 + Math.sin(a) * 30)}`; }).filter((_, i) => i !== 3).join('') + 'M46 86V96M54 86V96', 2.5);
  add(g, 'Fish', 'sea river bengal seafood', 'M6 50C24 22 56 18 74 46L96 24V76L74 54C56 82 24 78 6 50Z' + C(26, 44, 5), 'M42 36C50 46 50 54 42 64', 3);
  add(g, 'Bird', 'sparrow sing fly', 'M8 44L24 38C28 24 48 22 56 34C62 44 74 46 96 40C86 66 68 80 46 78C26 76 18 62 20 48Z' + C(32, 38, 3.5), 'M42 78L38 94M56 78L58 94', 3.5);
  add(g, 'Butterfly', 'wings spring', 'M48 48C40 20 8 6 6 26C4 46 26 56 46 54C22 56 12 70 22 84C34 98 46 76 48 58ZM52 48C60 20 92 6 94 26C96 46 74 56 54 54C78 56 88 70 78 84C66 98 54 76 52 58Z' + E(50, 54, 4, 24), 'M48 32L38 14M52 32L62 14', 3);
  add(g, 'Owl', 'night wise study', 'M20 14L36 24C45 20 55 20 64 24L80 14V58C80 80 66 94 50 94C34 94 20 80 20 58Z' + C(36, 42, 13) + C(64, 42, 13) + C(36, 42, 5) + C(64, 42, 5) + P('44 54 56 54 50 66'), 'M36 76Q43 82 50 76Q57 82 64 76', 3);
  add(g, 'Tortoise', 'slow turtle', 'M16 66C18 40 34 26 52 26C70 26 84 40 86 62H92C100 60 100 76 90 76H82L80 88H68L66 76H38L36 88H24L22 76L8 74Z', 'M36 42L52 34L68 42L70 60L52 66L34 60ZM52 34V26M34 60L22 66M70 60L82 66', 2.5);
  add(g, 'Rabbit', 'bunny easter', 'M36 50C24 36 18 6 30 4C40 2 46 28 48 46C52 28 58 2 68 4C80 6 74 36 62 50C74 56 78 68 74 78C70 90 60 94 49 94C38 94 28 90 24 78C20 68 24 56 36 50Z' + C(39, 68, 3.5) + C(59, 68, 3.5) + P('45 76 53 76 49 81'));
  add(g, 'Paw print', 'pet dog cat track', E(50, 70, 24, 20) + E(18, 46, 10, 13) + E(38, 24, 10, 14) + E(62, 24, 10, 14) + E(82, 46, 10, 13));
  add(g, 'Bee', 'honey garden', E(50, 60, 24, 28) + E(24, 36, 20, 13) + E(76, 36, 20, 13) + C(50, 26, 10) + R(28, 54, 44, 6) + R(29, 68, 42, 6), 'M46 18L38 6M54 18L62 6', 3);

  g = 'India';
  add(g, 'Diya lamp', 'diwali light festival deepak', 'M8 58H92C88 80 70 90 50 90C30 90 12 80 8 58ZM50 8C62 24 66 34 62 42C58 52 42 52 38 42C34 34 40 22 50 8Z' + R(34, 90, 32, 6), 'M14 66C36 76 64 76 86 66', 2.5);
  add(g, 'Auto rickshaw', 'tuk tuk ride street taxi', 'M14 70V34C14 18 30 12 50 12C70 12 82 22 84 40L94 56V70H84C82 60 70 60 68 70H36C34 60 22 60 20 70ZM24 24H48V46H24ZM56 24C70 24 76 34 76 46H56Z' + C(28, 76, 9) + C(76, 76, 9));
  add(g, 'Kite', 'patang sankranti sky fly', P('50 4 86 40 50 76 14 40') , 'M50 4V76M14 40Q50 26 86 40M50 76C40 82 62 86 50 92C44 95 48 98 52 98', 3);
  add(g, 'Temple', 'mandir gopuram heritage', P('50 8 58 22 42 22') + P('36 24 64 24 68 38 32 38') + P('28 40 72 40 78 58 22 58') + 'M14 60H86V92H60V74C60 62 40 62 40 74V92H14Z' + C(50, 6, 4));
  add(g, 'Domed tomb', 'monument agra mughal heritage travel', 'M36 44C28 34 34 22 50 12C66 22 72 34 64 44Z' + R(30, 46, 40, 40) + R(8, 40, 8, 46) + R(84, 40, 8, 46) + C(12, 36, 5) + C(88, 36, 5) + R(4, 86, 92, 8), 'M50 12V3', 3);
  add(g, 'Sitar', 'music classical instrument raga', E(32, 72, 22, 22) + P('42 54 82 8 92 16 50 64') + C(84, 22, 4) + C(70, 34, 4), 'M30 74L86 14M20 66L44 90', 2);
  add(g, 'Tabla', 'drum music beat percussion', 'M10 40H42C46 58 46 78 40 92H12C6 78 6 58 10 40ZM56 34H92C98 54 96 76 88 90H60C52 76 50 54 56 34Z' + E(26, 40, 16, 6) + E(74, 34, 18, 7), 'M10 50L24 90L38 50M58 46L74 88L90 46', 2);
  add(g, 'Rangoli', 'kolam pattern floor festival', flower(8, 30, 11) + ring(8, 40, (x, y) => C(x, y, 5), Math.PI / 8) + ring(16, 47, (x, y) => C(x, y, 2)) + C(50, 50, 7));
  add(g, 'Kalash', 'pot wedding puja coconut', 'M32 44H68C82 52 84 70 72 84C62 94 38 94 28 84C16 70 18 52 32 44Z' + R(36, 34, 28, 10) + 'M42 34C38 22 46 10 50 6C54 10 62 22 58 34Z' + petal(42, 34, -2.5, 28, 7) + petal(58, 34, -0.64, 28, 7));
  add(g, 'Umbrella', 'monsoon rain shade parasol', 'M6 50C10 24 28 10 50 10C72 10 90 24 94 50C86 42 76 42 72 50C66 42 56 42 50 50C44 42 34 42 28 50C24 42 14 42 6 50Z', 'M50 50V82C50 94 34 94 34 82M50 10V4', 5);
  add(g, 'Bangles', 'chudi jewellery wedding', C(42, 46, 32) + C(42, 46, 25) + C(58, 56, 32) + C(58, 56, 25), ring(10, 28, (x, y) => `M${x} ${y}h0.1`, 0, 58, 56), 5);
  add(g, 'Truck', 'lorry highway horn road', 'M4 26H60V68H4ZM62 38H82L96 54V68H62ZM68 44V54H86L78 44Z' + C(20, 76, 10) + C(46, 76, 10) + C(80, 76, 10), 'M10 34H54M10 60H54M20 47L32 38L44 47L32 56Z', 2.5);
  add(g, 'Cricket bat and ball', 'sport match game gully', P('58 8 74 20 40 70 22 82 18 78 30 58') + P('68 4 84 14 76 24 62 14') + C(74, 72, 14), 'M64 66C72 70 80 74 84 80', 2.5);
  add(g, 'Henna hand', 'mehndi wedding pattern', 'M30 96L26 66L10 46C6 40 14 34 20 40L30 52V16C30 8 40 8 40 16V42H43V8C43 0 53 0 53 8V42H56V12C56 4 66 4 66 12V46H69V24C69 16 79 16 79 24V66C79 76 74 82 72 96ZM51 56C62 60 62 76 51 80C40 76 40 60 51 56Z' + C(51, 68, 4));
  add(g, 'Mask', 'kathakali theatre dance drama', 'M50 8C74 8 88 24 86 48C84 74 66 94 50 94C34 94 16 74 14 48C12 24 26 8 50 8ZM26 40C32 32 42 32 46 42C38 48 30 46 26 40ZM74 40C68 32 58 32 54 42C62 48 70 46 74 40ZM34 68C44 62 56 62 66 68C58 80 42 80 34 68Z', 'M50 16V30M22 24L34 30M78 24L66 30', 4);

  g = 'Around the world';
  add(g, 'Torii gate', 'japan shrine tokyo', 'M2 14Q50 26 98 14L96 26Q50 36 4 26ZM16 38H84V46H16Z' + R(24, 28, 8, 68) + R(68, 28, 8, 68));
  add(g, 'Paper lantern', 'china festival red new year', E(50, 50, 32, 30) + R(36, 16, 28, 6) + R(36, 78, 28, 6), 'M50 4V16M50 84V98M38 23C26 40 26 60 38 77M62 23C74 40 74 60 62 77M50 20V80', 2.5);
  add(g, 'Folding fan', 'japan spain dance breeze', 'M50 88L4 42C28 8 72 8 96 42Z' + C(50, 88, 5), 'M50 88L22 24M50 88L38 16M50 88V14M50 88L62 16M50 88L78 24', 2);
  add(g, 'Pyramids', 'egypt desert cairo', P('4 84 36 30 68 84') + P('50 84 70 50 96 84') + C(80, 22, 10), 'M36 30L46 84', 2.5);
  add(g, 'Iron tower', 'paris france', 'M46 4H54L58 36L66 62L82 96H66C62 80 38 80 34 96H18L34 62L42 36Z' + P('46 42 54 42 57 58 43 58'), 'M30 64H70M40 38H60', 4);
  add(g, 'Clock tower', 'london britain time', 'M36 30H64V96H36ZM34 24H66V30H34ZM40 24L50 2L60 24Z' + C(50, 46, 10) + R(42, 66, 6, 16) + R(52, 66, 6, 16), 'M50 40V46L55 49', 2);
  add(g, 'Windmill', 'holland netherlands wind', P('36 46 64 46 72 96 28 96') + P('34 46 50 30 66 46'), 'M50 40L14 10M50 40L86 10M50 40L14 70M50 40L86 70', 8);
  add(g, 'Liberty torch', 'america new york freedom', 'M40 52H60L54 96H46ZM32 42H68V52H32ZM50 4C64 16 66 30 58 40H42C34 30 36 16 50 4Z');
  add(g, 'Sombrero', 'mexico fiesta hat', E(50, 70, 48, 16) + 'M30 66C32 34 40 20 50 20C60 20 68 34 70 66C58 72 42 72 30 66Z', 'M31 56C44 62 56 62 69 56', 5);
  add(g, 'African drum', 'djembe ghana senegal rhythm', 'M20 18H80C80 40 66 50 58 54V74L70 94H30L42 74V54C34 50 20 40 20 18Z' + E(50, 18, 30, 8), 'M24 30L38 48L50 30L62 48L76 30', 3);
  add(g, 'Matryoshka', 'russia doll nesting', 'M50 4C66 4 72 18 68 32C80 44 84 62 80 78C76 92 66 96 50 96C34 96 24 92 20 78C16 62 20 44 32 32C28 18 34 4 50 4Z' + C(50, 24, 13) + E(50, 68, 17, 19), '', 3);
  add(g, 'Gondola', 'italy venice boat', 'M2 62C20 70 76 72 98 36C96 66 84 82 62 84H34C18 84 6 74 2 62Z' + C(62, 34, 7) + P('56 42 68 42 66 64 58 64'), 'M74 18L44 80M4 92Q16 86 28 92T52 92T76 92T98 92', 3);
  add(g, 'Kangaroo sign', 'australia outback road', P('50 2 98 50 50 98 2 50') + 'M62 30L70 34L66 40L62 40C62 52 56 60 46 62L52 74H44L38 64C32 66 26 72 22 78L20 72C26 62 32 56 40 52C44 42 52 36 58 36Z');
  add(g, 'Maple leaf', 'canada autumn', 'M50 4L58 22L68 17L64 42L78 32L82 40L96 37L88 58L94 64L68 80L72 88L53 85V98H47V85L28 88L32 80L6 64L12 58L4 37L18 40L22 32L36 42L32 17L42 22Z');
  add(g, 'Carnival feather', 'brazil rio samba', 'M20 96C24 56 44 16 82 4C92 34 78 70 36 82Z', 'M20 96C36 68 56 40 78 12M40 64L62 66M48 50L74 48M56 36L78 30M34 72L46 76M46 52L38 46', 2.5);

  g = 'Music and film';
  add(g, 'Music note', 'song melody', E(28, 80, 17, 13) + E(76, 68, 17, 13) + P('40 80 40 20 93 8 93 68 86 68 86 26 47 35 47 80'));
  add(g, 'Headphones', 'listen dj audio podcast', 'M8 60C8 28 26 8 50 8C74 8 92 28 92 60H82C82 34 68 18 50 18C32 18 18 34 18 60Z' + 'M6 58H26V92H14C8 92 6 88 6 82ZM74 58H94V82C94 88 92 92 86 92H74Z');
  add(g, 'Vinyl record', 'lp dj retro', C(50, 50, 47) + C(50, 50, 17) + C(50, 50, 4), '', 1);
  add(g, 'Cassette', 'tape mixtape nineties', 'M4 20H96V80H4ZM16 30V60H84V30ZM24 80L32 68H68L76 80Z' + C(34, 45, 8) + C(66, 45, 8) + R(44, 40, 12, 10));
  add(g, 'Microphone', 'sing interview podcast mic', 'M36 10C36 0 64 0 64 10V46C64 58 36 58 36 46Z', 'M24 40C24 74 76 74 76 40M50 66V92M32 94H68', 6);
  add(g, 'Guitar', 'band rock music', 'M38 44C28 40 20 48 24 58C10 66 12 86 28 92C44 98 58 88 58 76C68 78 76 68 70 60L60 56L92 24L96 14L86 4L80 10L48 44ZM40 62C50 60 54 72 46 76C36 80 30 66 40 62Z');
  add(g, 'Film reel', 'movie cinema bollywood', C(50, 50, 47) + ring(5, 26, (x, y) => C(x, y, 11), -Math.PI / 2) + C(50, 50, 5));
  add(g, 'Clapperboard', 'movie action shoot director', 'M8 38H92V92H8ZM8 36L6 20L88 6L90 22Z' + P('20 18 30 16 36 31 26 33') + P('44 14 54 12 60 27 50 29') + P('68 10 78 8 84 23 74 25'), 'M18 56H82M18 72H60', 4);
  add(g, 'Camera', 'photo shoot picture', 'M6 28H28L36 16H64L72 28H94V86H6Z' + C(50, 56, 22) + C(50, 56, 13) + R(76, 36, 12, 7));
  add(g, 'Old radio', 'fm broadcast akashvani', 'M6 34H94V92H6ZM14 42V62H86V42Z' + C(30, 77, 9) + C(70, 77, 9), 'M22 34L76 6M20 52H80M62 44V60', 3);
  add(g, 'Television', 'tv show series screen', 'M6 24H94V86H6ZM14 32V78H68V32Z' + C(81, 42, 5) + C(81, 58, 5) + R(18, 86, 8, 9) + R(74, 86, 8, 9), 'M34 6L50 24L68 4', 4);
  add(g, 'Ticket stub', 'show concert entry', SHAPES.ticket, 'M30 14V86', 2.5);

  g = 'Travel';
  add(g, 'Aeroplane', 'flight travel fly holiday', 'M50 2C56 2 58 10 58 20V38L96 60V70L58 58V78L70 88V96L50 90L30 96V88L42 78V58L4 70V60L42 38V20C42 10 44 2 50 2Z');
  add(g, 'Suitcase', 'luggage trip bag', 'M8 30H92V90H8ZM34 30V14H66V30H58V22H42V30Z' + R(22, 30, 6, 60) + R(72, 30, 6, 60), '', 3);
  add(g, 'Map pin', 'location place here', 'M50 4C70 4 84 18 84 38C84 60 50 96 50 96C50 96 16 60 16 38C16 18 30 4 50 4Z' + C(50, 36, 13));
  add(g, 'Compass', 'direction explore north', C(50, 50, 47) + C(50, 50, 39) + P('50 16 60 50 50 84 40 50') + C(50, 50, 4));
  add(g, 'Train', 'railway journey station', 'M20 12C20 4 80 4 80 12V70C80 76 76 78 70 78H30C24 78 20 76 20 70ZM28 18V42H72V18Z' + C(34, 60, 6) + C(66, 60, 6), 'M34 80L20 96M66 80L80 96M28 90H72', 5);
  add(g, 'Bicycle', 'cycle ride bike', '', C(24, 66, 20) + C(76, 66, 20) + 'M24 66L40 36H68L76 66M40 36L52 66H24M52 66L68 36M34 30H46M68 36L64 24H74', 4.5);
  add(g, 'Sail boat', 'ship sea voyage', 'M10 70H90L76 90H24ZM52 6C74 22 82 46 82 62H52ZM46 18V62H18C20 44 30 28 46 18Z', 'M48 8V70', 4);
  add(g, 'Tent', 'camp outdoors night', 'M50 14L96 88H62L50 60L38 88H4Z', 'M42 6L54 22M58 6L46 22M2 92H98', 4);
  add(g, 'Globe', 'world earth international', '', C(50, 50, 45) + 'M50 5C28 26 28 74 50 95C72 74 72 26 50 5M5 50H95M12 26H88M12 74H88', 3.5);
  add(g, 'Signpost', 'road way choose', R(46, 8, 8, 88) + P('20 14 72 14 86 25 72 36 20 36') + P('80 44 28 44 14 55 28 66 80 66'));

  g = 'Home and craft';
  add(g, 'House', 'home family', 'M50 6L96 44H84V94H60V66H40V94H16V44H4Z' + R(68, 12, 10, 18));
  add(g, 'Armchair', 'sofa sit cosy', 'M22 14C22 8 78 8 78 14V46C78 36 96 36 96 50V78H86V90H78V78H22V90H14V78H4V50C4 36 22 36 22 46Z', 'M24 60H76', 3);
  add(g, 'Potted plant', 'indoor garden green', P('28 62 72 62 64 96 36 96') + R(24, 56, 52, 8) + petal(50, 56, -1.57, 52, 14) + petal(50, 56, -2.4, 44, 12) + petal(50, 56, -0.74, 44, 12));
  add(g, 'Desk lamp', 'study light reading', 'M50 10L84 24L68 52L42 26Z' + R(14, 86, 48, 10) + C(36, 56, 5), 'M38 86L36 56L58 32', 5);
  add(g, 'Scissors', 'cut craft tailor', C(20, 76, 14) + C(20, 76, 7) + C(56, 82, 14) + C(56, 82, 7) + P('28 64 90 6 94 14 40 70') + P('48 70 74 4 82 8 60 74'));
  add(g, 'Thread spool', 'sewing stitch tailor', R(22, 6, 56, 12) + R(22, 82, 56, 12) + R(32, 18, 36, 64), 'M32 30L68 40M32 46L68 56M32 62L68 72M68 68C92 66 86 94 96 96', 2.5);
  add(g, 'Paintbrush', 'art paint design', 'M92 4C98 10 70 44 52 62L40 50C58 32 86 -2 92 4ZM36 54L48 66C48 86 24 98 4 94C18 86 10 62 36 54Z');
  add(g, 'Pencil', 'write draw edit', 'M70 6L94 30L38 86L8 94L16 62ZM22 66L18 82L34 78Z', 'M62 14L86 38M24 62L66 20', 2.5);
  add(g, 'Books', 'read library story', R(10, 74, 80, 16) + R(18, 54, 70, 16) + R(8, 34, 66, 16) + P('30 8 78 18 74 32 26 22'), 'M22 74V90M74 54V70M22 34V50', 2);
  add(g, 'Open book', 'read learn chapter', 'M4 20C22 12 40 14 50 24C60 14 78 12 96 20V84C78 76 60 78 50 88C40 78 22 76 4 84Z', 'M50 24V88', 4);
  add(g, 'Envelope', 'letter mail write post', 'M4 22H96V80H4ZM10 28L50 58L90 28Z', 'M4 80L38 50M96 80L62 50', 2.5);
  add(g, 'Postbox', 'mail india post letter', 'M22 34C22 4 78 4 78 34V88H22Z' + R(16, 88, 68, 9) + R(32, 40, 36, 8) + R(34, 60, 32, 18));

  g = 'Fashion';
  add(g, 'Dress', 'frock style outfit', 'M36 6L42 4C44 14 56 14 58 4L64 6L60 34C66 50 80 72 84 92C62 100 38 100 16 92C20 72 34 50 40 34Z', 'M39 36H61', 3);
  add(g, 'Kurta', 'ethnic wear indian shirt', 'M36 6H42C44 14 56 14 58 6H64L92 28L82 46L72 38V94H28V38L18 46L8 28Z', 'M50 14V46M46 22H54M46 32H54M28 84H72', 2.5);
  add(g, 'Sunglasses', 'shades summer cool', 'M4 36H44V46C48 42 52 42 56 46V36H96L92 58C88 72 64 72 60 58L56 48C52 46 48 46 44 48L40 58C36 72 12 72 8 58Z');
  add(g, 'High heel', 'shoe glamour', 'M8 30C24 46 40 56 62 58C80 60 94 66 96 80H62C50 80 40 66 30 62L24 92H18L12 56C6 48 4 36 8 30Z');
  add(g, 'Handbag', 'purse accessory shop', 'M16 40H84L92 92H8Z', 'M32 50V30C32 8 68 8 68 30V50', 6);
  add(g, 'Crown', 'queen king royal best', 'M8 82L4 24L28 48L50 10L72 48L96 24L92 82Z' + R(8, 86, 84, 9) + C(4, 20, 5) + C(50, 8, 5) + C(96, 20, 5));
  add(g, 'Diamond gem', 'jewel luxury precious', P('22 14 78 14 96 38 50 94 4 38'), 'M4 38H96M34 14L28 38L50 94L72 38L66 14M28 38L50 14L72 38', 2);
  add(g, 'Lipstick', 'beauty makeup red', R(32, 52, 36, 44) + R(36, 40, 28, 12) + 'M39 40V14C50 4 61 10 61 22V40Z');
  add(g, 'Perfume', 'scent attar fragrance', 'M28 42H72C84 54 84 80 72 94H28C16 80 16 54 28 42Z' + R(40, 28, 20, 14) + R(34, 14, 32, 12), 'M80 14L94 8M82 24H98M80 34L94 40', 3);
  add(g, 'Watch', 'time clock wrist', C(50, 50, 27) + C(50, 50, 21) + 'M36 4H64L68 26C58 20 42 20 32 26ZM32 74C42 80 58 80 68 74L64 96H36Z', 'M50 36V50L60 56', 4);

  g = 'Celebration';
  add(g, 'Balloons', 'party birthday', E(32, 30, 22, 26) + E(68, 36, 20, 24) + P('28 56 36 56 32 62') + P('64 60 72 60 68 66'), 'M32 62C24 74 40 82 34 96M68 66C76 76 58 84 64 96', 2.5);
  add(g, 'Gift box', 'present surprise offer', R(8, 30, 84, 18) + R(14, 52, 72, 44) + 'M50 30C30 4 12 18 26 30ZM50 30C70 4 88 18 74 30Z', 'M50 30V96', 9);
  add(g, 'Firework', 'diwali new year burst', ring(12, 40, (x, y) => C(x, y, 4)) + C(50, 50, 6), ring(12, 31, (x, y) => `M${n(50 + (x - 50) * 0.45)} ${n(50 + (y - 50) * 0.45)}L${x} ${y}`), 4);
  add(g, 'Party popper', 'confetti celebrate', P('6 94 30 36 64 70'), 'M44 30C40 16 54 18 52 6M58 40C66 30 72 40 80 26M68 56C78 50 84 60 96 52', 4);
  add(g, 'Trophy', 'winner award prize first', 'M26 8H74V30C74 50 64 60 50 60C36 60 26 50 26 30ZM44 60H56V76H44ZM30 76H70V84H30ZM24 84H76V94H24Z', 'M26 16H10C10 36 18 44 30 44M74 16H90C90 36 82 44 70 44', 5);
  add(g, 'Medal', 'award first prize rank', C(50, 66, 28) + star(5, 18, 8, 50, 66) + P('26 4 42 4 56 36 42 42') + P('74 4 58 4 50 22 58 36'));
  add(g, 'Star burst', 'new sale offer wow', star(14, 49, 30));
  add(g, 'Sparkles', 'shine magic new', 'M38 6C41 34 50 45 76 50C50 55 41 66 38 94C35 66 26 55 0 50C26 45 35 34 38 6Z' + 'M80 4C81 16 85 20 97 22C85 24 81 28 80 40C79 28 75 24 63 22C75 20 79 16 80 4ZM78 66C79 76 82 79 92 81C82 83 79 86 78 96C77 86 74 83 64 81C74 79 77 76 78 66Z');

  g = 'Arrows and marks';
  add(g, 'Arrow', 'point next go right', P('2 38 56 38 56 14 98 50 56 86 56 62 2 62'));
  add(g, 'Curvy arrow', 'look here point hand drawn', '', 'M6 24C40 4 82 20 80 72M64 58L80 76L94 56', 7);
  add(g, 'Loop arrow', 'again twist swirl', '', 'M4 70C30 78 66 62 60 38C54 16 26 26 36 48C48 70 74 58 92 36M76 36L94 34L94 52', 6);
  add(g, 'Scribble underline', 'highlight emphasis stroke', '', 'M4 56C30 44 66 40 96 46C70 50 40 58 22 66C44 62 62 62 76 64', 5);
  add(g, 'Scribble circle', 'highlight ring around', '', 'M58 8C24 4 4 28 6 52C10 80 40 96 66 90C92 82 102 46 86 24C74 8 40 6 22 22', 4.5);
  add(g, 'Tick', 'yes check done correct', 'M4 54L20 40L38 58L82 10L97 24L39 88Z');
  add(g, 'Cross mark', 'no wrong stop', P('18 4 50 36 82 4 96 18 64 50 96 82 82 96 50 64 18 96 4 82 36 50 4 18'));
  add(g, 'Asterisk', 'note footnote', ring(8, 4, (x, y, a) => petal(50, 50, a, 46, 8)));
  add(g, 'Quote marks', 'say speech opening', 'M4 62C4 38 16 22 40 14L44 24C32 30 26 36 26 44C36 42 44 50 44 62C44 74 36 82 24 82C12 82 4 74 4 62ZM54 62C54 38 66 22 90 14L94 24C82 30 76 36 76 44C86 42 94 50 94 62C94 74 86 82 74 82C62 82 54 74 54 62Z');
  add(g, 'Brackets', 'corner marks frame', '', 'M4 28V4H28M72 4H96V28M96 72V96H72M28 96H4V72', 6);
  add(g, 'Washi tape', 'stick scrapbook zine', 'M2 34L8 30L4 26H96L92 31L98 36L93 42L98 48L93 55L98 62L92 67L96 74H4L9 69L2 64L8 58L2 52L8 46L2 40Z');
  add(g, 'Paper clip', 'attach note zine', '', 'M70 26V72C70 100 30 100 30 72V20C30 2 58 2 58 20V68C58 78 42 78 42 68V30', 6);
  add(g, 'Push pin', 'pin board note', 'M34 4H66L62 14V40C74 44 78 52 78 58H22C22 52 26 44 38 40V14Z', 'M50 58V96', 4);

  g = 'Study, work and tech';
  add(g, 'Light bulb', 'idea think tip', 'M50 4C70 4 84 18 84 36C84 50 74 56 68 68H32C26 56 16 50 16 36C16 18 30 4 50 4Z' + R(34, 72, 32, 8) + R(36, 83, 28, 7) + 'M42 93H58L54 98H46Z', 'M38 32C40 22 48 18 56 20', 3);
  add(g, 'Laptop', 'computer work code', 'M16 16H84V66H16ZM22 22V60H78V22ZM2 72H98L92 84H8Z');
  add(g, 'Phone', 'mobile call app', 'M28 2H72C76 2 78 4 78 8V92C78 96 76 98 72 98H28C24 98 22 96 22 92V8C22 4 24 2 28 2ZM28 14V82H72V14Z' + C(50, 90, 4));
  add(g, 'Rocket', 'start launch space', 'M50 2C68 16 72 40 66 68H34C28 40 32 16 50 2ZM34 48L16 70V84L34 74ZM66 48L84 70V84L66 74ZM40 72H60L50 98Z' + C(50, 32, 9));
  add(g, 'Graduation cap', 'school college exam', P('50 12 98 34 50 56 2 34') + 'M24 50V72C36 86 64 86 76 72V50L50 62Z', 'M86 40V74', 4);
  add(g, 'Calendar', 'date plan event', 'M6 16H94V94H6ZM12 36V88H88V36Z' + grid(4, 3, (x, y) => R(n(x * 0.66 + 17), n(y * 0.44 + 39), 8, 7)), 'M28 6V24M72 6V24', 6);
  add(g, 'Magnifier', 'search find look', C(40, 40, 32) + C(40, 40, 23) + P('58 68 68 58 96 86 86 96'));
  add(g, 'Megaphone', 'announce news shout', 'M10 38H30L84 10V82L30 58H10ZM18 62H30L38 90H26Z', 'M90 32C98 40 98 52 90 60', 5);
  add(g, 'Atom', 'science physics lab', C(50, 50, 8), E(50, 50, 46, 17) + 'M27 10C38 4 60 28 70 50C82 76 82 94 73 90C62 96 40 72 30 50C18 24 18 6 27 10ZM73 10C82 6 82 24 70 50C60 72 38 96 27 90C18 94 18 76 30 50C40 28 62 4 73 10Z', 2.5);
  add(g, 'Gear', 'settings machine make', star(10, 47, 36) + C(50, 50, 15));

  g = 'Sport';
  add(g, 'Football', 'soccer match goal', C(50, 50, 46) + P('50 34 65 45 59 63 41 63 35 45'), 'M50 34V5M65 45L93 35M59 63L76 88M41 63L24 88M35 45L7 35', 3);
  add(g, 'Basketball', 'hoop court', '', C(50, 50, 45) + 'M5 50H95M50 5V95M18 18C40 36 40 64 18 82M82 18C60 36 60 64 82 82', 4);
  add(g, 'Racket', 'badminton tennis', E(62, 34, 28, 32) + E(62, 34, 21, 25) + P('36 56 46 66 16 96 6 86'), 'M48 20L76 20M42 34H82M48 48H76M52 14V54M68 10V58', 1.6);
  add(g, 'Running shoe', 'run jog fitness', 'M4 56C14 60 22 56 26 44L40 50L52 36C62 50 76 58 92 62C98 64 98 74 92 76H6Z' + 'M6 82H94V90H8Z', 'M44 48L54 56M50 42L60 50', 3.5);
  add(g, 'Dumbbell', 'gym strength weight', R(6, 34, 12, 32) + R(20, 22, 14, 56) + R(34, 44, 32, 12) + R(66, 22, 14, 56) + R(82, 34, 12, 32));
  add(g, 'Chess knight', 'chess strategy game', 'M30 80C30 60 44 56 46 44L28 52L14 44C18 30 30 22 42 16L46 4L56 16C76 20 84 40 80 80Z' + R(22, 84, 66, 10) + C(40, 30, 3.5));

  const paths = new Map();
  const path = (d) => { let p = paths.get(d); if (!p) { p = new Path2D(d); paths.set(d, p); } return p; };
  // A layout can carry a drawing of its own: the curve itself stands where a shape's name would
  const isPath = (kind) => typeof kind === 'string' && /^M-?[\d.]/.test(kind);
  // A curve on the 100 square, stretched to where it goes on the page
  function placed(d, x, y, w, h) {
    const out = new Path2D();
    out.addPath(path(d), new DOMMatrix([w / 100, 0, 0, h / 100, x, y]));
    return out;
  }
  function fade(c, g, x, y, w, h, colour) {
    const X = (v) => x + v * w / 100, Y = (v) => y + v * h / 100, rgb = /^#[0-9a-f]{6}$/i.test(colour) ? [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16)) : [255, 255, 255];
    const out = g.at ? c.createRadialGradient(X(g.at[0]), Y(g.at[1]), g.at[2] / 100 * Math.max(w, h), X(g.at[0]), Y(g.at[1]), g.at[3] / 100 * Math.max(w, h)) : c.createLinearGradient(X(g.line[0]), Y(g.line[1]), X(g.line[2]), Y(g.line[3]));
    g.stops.forEach(([at, a]) => out.addColorStop(at, `rgba(${rgb},${Math.min(1, Math.max(0, a))})`));
    return out;
  }
  function drawClip(c, name, x, y, w, h, colour) {
    const a = CLIP[name];
    if (!a) return;
    c.save();
    // Textures that run past their box are trimmed to it
    if (a.clip) { c.beginPath(); c.rect(x, y, w, h); c.clip(); }
    // Light overlays fade the chosen colour across their box
    const paint = a.grad ? fade(c, a.grad, x, y, w, h, colour) : colour;
    if (a.fill) { c.fillStyle = paint; c.fill(placed(a.fill, x, y, w, h), a.grad ? 'nonzero' : 'evenodd'); }
    if (a.line) {
      c.save();
      // Lines keep an even thickness however the drawing is stretched
      c.strokeStyle = colour; c.lineWidth = a.width / 100 * Math.min(w, h); c.lineCap = 'round'; c.lineJoin = 'round';
      c.stroke(placed(a.line, x, y, w, h));
      c.restore();
    }
    c.restore();
  }
  // Whether a press at (px, py), in a drawing w by h, lands on ink (with a finger's slack)
  const probe = () => probe.c || (probe.c = document.createElement('canvas').getContext('2d'));
  function hits(kind, art, px, py, w, h, line) {
    const c = probe(), a = kind === 'clip' ? CLIP[art] : SHAPES[kind] ? { fill: SHAPES[kind] } : isPath(kind) ? { fill: line ? '' : kind, line: line ? kind : '', width: line ? line / Math.min(w, h) * 100 : 4 } : null;
    if (!a) return true;
    if (a.fill && c.isPointInPath(placed(a.fill, 0, 0, w, h), px, py, 'evenodd')) return true;
    c.lineWidth = Math.max(3, (a.width || 4) / 100 * Math.min(w, h));
    return c.isPointInStroke(placed(a.line || a.fill, 0, 0, w, h), px, py);
  }

  /* ---------------------------------------------------------------- WORD ART
     Each style: [name, font, how it is painted, how it is bent, colours, other words to find it by]
     Colours: 'main', 'second', 'ink', 'paper' follow the page; anything else is itself. */
  const WA = [];
  const wa = (name, font, paint, bend, colors, words) => WA.push({ name, font, paint, bend, colors, words });
  wa('Temple arch', 'Rozha One', 'extrude', 'arch', ['main', 'ink'], 'curved festival');
  wa('Highway horn', 'Alfa Slab One', 'truck', 'rise', ['#d7261e', '#ffd23f', '#0b5fa5'], 'truck painted indian');
  wa('Matinee poster', 'Shrikhand', 'split', 'tilt', ['#ffb703', '#d62828', '#1d1d1d'], 'film retro bollywood');
  wa('Bazaar sign', 'Bungee', 'double', 'flat', ['main', 'paper', 'second'], 'shop board market');
  wa('Monsoon ripple', 'Lobster', 'grad', 'wave', ['#2ec4b6', '#14456e'], 'water rain flowing');
  wa('Neon night', 'Pacifico', 'neon', 'flat', ['#ff4fd8'], 'glow club light');
  wa('Electric blue', 'Audiowide', 'neon', 'arch', ['#35d0ff'], 'glow tech future');
  wa('Chrome drive', 'Orbitron', 'chrome', 'slant', ['#dfe9f3', '#5b6b7c', '#1c2430'], 'metal eighties car');
  wa('Gold leaf', 'Cormorant Garamond', 'gold', 'flat', ['#f9e7a1', '#a9751b'], 'luxury wedding royal');
  wa('Fire talk', 'Anton', 'grad', 'bulge', ['#ffd000', '#d00000'], 'hot spicy flame');
  wa('Frost bite', 'Big Shoulders Display', 'grad', 'pinch', ['#ffffff', '#4fa3d9'], 'ice cold winter');
  wa('Ransom note', 'Special Elite', 'ransom', 'jumble', ['paper', 'ink', 'main', 'second'], 'zine cut out punk collage');
  wa('Letter blocks', 'Archivo Black', 'tiles', 'flat', ['main', 'paper', 'second'], 'toy cubes kids');
  wa('Bead string', 'Righteous', 'beads', 'wave', ['main', 'second', 'paper'], 'circles round fun');
  wa('Sticker pop', 'Bowlby One', 'sticker', 'bounce', ['main'], 'cute label kids');
  wa('Comic bang', 'Bebas Neue', 'comic', 'circle', ['#ffe600', '#111111', '#ff3b30'], 'action pow comics');
  wa('Halftone hero', 'Bowlby One', 'dots', 'flat', ['main', 'ink'], 'print pop art dots');
  wa('Candy stripe', 'Shrikhand', 'stripes', 'arch', ['main', 'paper', 'ink'], 'lines sweet fair');
  wa('Outline only', 'Unica One', 'hollow', 'flat', ['ink'], 'line thin empty');
  wa('Triple echo', 'Syncopate', 'echo', 'stair', ['ink', 'main', 'second'], 'repeat steps');
  wa('Riso print', 'Bricolage Grotesque', 'riso', 'flat', ['#ff48b0', '#0078bf'], 'two colour zine offset');
  wa('Glitch feed', 'Major Mono Display', 'glitch', 'flat', ['ink', '#00e5ff', '#ff2a6d'], 'digital error cyber');
  wa('Long shadow', 'Oswald', 'long', 'flat', ['paper', 'main'], 'flat design diagonal');
  wa('Stamped', 'Staatliches', 'stamp', 'tilt', ['main'], 'rubber approved official');
  wa('Marker pen', 'Permanent Marker', 'marker', 'flat', ['ink', 'second'], 'highlight hand notes');
  wa('Swoosh script', 'Pacifico', 'swoosh', 'rise', ['ink', 'main'], 'underline signature');
  wa('Chalk board', 'Amatic SC', 'chalk', 'flat', ['#f4f1ea', '#2b3a2f'], 'school teacher hand');
  wa('Stitched', 'Alfa Slab One', 'stitch', 'arch', ['main', 'paper'], 'embroidery craft patch sewn');
  wa('Carved stone', 'Oranienbaum', 'engrave', 'flat', ['#b9b2a3', '#4a453b', '#f4f0e6'], 'monument classic heritage');
  wa('Balloon letters', 'Fascinate Inline', 'gloss', 'bounce', ['main'], 'shiny party');
  wa('Sunset fade', 'Limelight', 'grad', 'flat', ['#ff6b6b', '#6a4c93'], 'evening theatre');
  wa('Rainbow parade', 'Righteous', 'rainbow', 'arch', ['#e63946', '#f4a261', '#e9c46a', '#2a9d8f', '#457b9d', '#8d5a97'], 'colourful many pride');
  wa('Festival confetti', 'Lobster', 'confetti', 'flat', ['main', 'second', 'ink'], 'celebration sprinkle');
  wa('Deep block', 'Ultra', 'extrude', 'flat', ['second', 'ink'], 'three d heavy');
  wa('Rising tower', 'Six Caps', 'extrude', 'stair', ['paper', 'main'], 'tall skyline');
  wa('Round the dial', 'Fjalla One', 'solid', 'circle', ['ink'], 'circular badge ring');
  wa('Smile curve', 'Young Serif', 'solid', 'smile', ['main'], 'curve down happy');
  wa('Flag wave', 'Teko', 'double', 'wave', ['ink', 'paper', 'main'], 'banner moving');
  wa('Jumble fun', 'Bungee', 'rainbow', 'jumble', ['#ef476f', '#118ab2', '#06d6a0', '#ff9f1c'], 'messy kids playful');
  wa('Ghost print', 'Abril Fatface', 'ghost', 'flat', ['ink'], 'faded soft repeat behind');
  wa('Knock out bar', 'Archivo Black', 'bar', 'tilt', ['paper', 'main'], 'headline band tape');
  wa('Newsprint', 'UnifrakturMaguntia', 'press', 'flat', ['ink'], 'old newspaper gothic');
  wa('Mirror lake', 'Prata', 'mirror', 'flat', ['ink', 'main'], 'reflection elegant');
  wa('Speed lines', 'Chakra Petch', 'speed', 'slant', ['main', 'ink'], 'fast race sport');
  wa('Pixel arcade', 'Rubik Mono One', 'pixel', 'flat', ['#7CFC00', '#111111'], 'game retro eight bit');
  wa('Soft cloud', 'Poiret One', 'cloud', 'smile', ['paper', 'main'], 'dreamy light airy');

  const FIXED = ['main', 'second', 'ink', 'paper'];
  const names = () => WA.map(w => w.name);
  const get = (name) => WA.find(w => w.name === name);

  // Where each letter sits and how it turns, for a line `w` wide with letters `z` tall
  function bend(kind, u, i, w, z) {
    const s = u - 0.5;
    switch (kind) {
      case 'arch': return { dy: s * s * w * 0.42 - w * 0.06, rot: Math.atan(2 * s * 0.42) };
      case 'smile': return { dy: -s * s * w * 0.42 + w * 0.06, rot: -Math.atan(2 * s * 0.42) };
      case 'circle': { const a = s * 2.2, r = w / 2.2; return { dx: Math.sin(a) * r - s * w, dy: (1 - Math.cos(a)) * r - w * 0.12, rot: a }; }
      case 'wave': return { dy: Math.sin(u * Math.PI * 2.4) * z * 0.2, rot: Math.cos(u * Math.PI * 2.4) * 0.22 };
      case 'rise': return { dy: -s * w * 0.14, rot: -0.14 };
      case 'slant': return { skew: -0.24 };
      case 'tilt': return { dy: -s * w * 0.09, rot: -0.09 };
      case 'bulge': return { sy: 1 + 0.55 * (1 - 4 * s * s) };
      case 'pinch': return { sy: 0.85 + 1.5 * s * s };
      case 'bounce': return { dy: (i % 2 ? -1 : 1) * z * 0.09, rot: (i % 2 ? 1 : -1) * 0.07 };
      case 'stair': return { dy: z * (0.26 - u * 0.52) };
      case 'jumble': return { dy: ((i * 37) % 11 - 5) * z * 0.02, rot: ((i * 53) % 13 - 6) * 0.028, sy: 0.9 + ((i * 29) % 7) * 0.035 };
      default: return {};
    }
  }
  function drawWordArt(c, style, it, lines, k, col, font) {
    const s = get(style) || WA[0];
    const pick = (i) => { const v = s.colors[Math.min(i, s.colors.length - 1)]; return FIXED.includes(v) ? col(v === 'main' ? 'accent' : v === 'second' ? 'accent2' : v) : v; };
    // A colour chosen for this item takes the place of the style's first one
    const main = it.color && it.color !== 'auto' ? col(it.color) : pick(0);
    lines.forEach((l) => {
      if (!l.t) return;
      const z = l.size * k;
      c.font = `${s.font === 'Cormorant Garamond' ? 600 : s.font === 'Orbitron' || s.font === 'Big Shoulders Display' || s.font === 'Bricolage Grotesque' ? 800 : s.font === 'Amatic SC' || s.font === 'Chakra Petch' || s.font === 'Syncopate' ? 700 : s.font === 'Teko' || s.font === 'Oswald' ? 600 : 400} ${z}px "${s.font}", sans-serif`;
      if ('letterSpacing' in c) c.letterSpacing = '0px';
      const letters = [...l.t], gap = (it.track || 0) * z, widths = letters.map(q => c.measureText(q).width);
      const total = widths.reduce((a, b) => a + b, 0) + gap * (letters.length - 1), room = it.w * k;
      const fit = Math.min(1, room / Math.max(1, total)), baseY = (it.y + l.y) * k, startX = it.x * k + (room - total * fit) / 2;
      const spots = [];
      let x = 0;
      letters.forEach((ch, i) => {
        const w = widths[i] * fit, u = total ? (x + w / 2) / (total * fit) : 0.5, b = bend(s.bend, letters.length > 1 ? u : 0.5, i, total * fit, z * fit);
        spots.push({ ch, i, w: widths[i], x: startX + x + w / 2 + (b.dx || 0), y: baseY + (b.dy || 0), rot: b.rot || 0, sy: b.sy || 1, skew: b.skew || 0, size: z * fit });
        x += w + gap * fit;
      });
      const each = (fn) => spots.forEach(p => { if (p.ch === ' ') return; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); if (p.skew) c.transform(1, 0, p.skew, 1, 0, 0); c.scale(fit, fit * p.sy); fn(p); c.restore(); });
      paintArt(c, s, { each, spots, z, fit, main, pick, startX, width: total * fit, baseY });
    });
  }
  function paintArt(c, s, q) {
    const { each, z, main, pick, startX, width, baseY } = q, F = q.fit;
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    const U = z, fill = (style, dx = 0, dy = 0) => each(p => { c.fillStyle = typeof style === 'function' ? style(p) : style; c.fillText(p.ch, dx / F, dy / F); });
    const stroke = (style, width2, dx = 0, dy = 0) => each(p => { c.strokeStyle = style; c.lineWidth = width2 / F; c.strokeText(p.ch, dx / F, dy / F); });
    const grad = (stops) => () => { const g = c.createLinearGradient(0, -U * 0.75, 0, U * 0.05); stops.forEach((v, i) => g.addColorStop(i / Math.max(1, stops.length - 1), v)); return g; };
    const P2 = s.paint;
    if (P2 === 'solid') fill(main);
    else if (P2 === 'extrude') { for (let i = 9; i > 0; i--) fill(pick(1), i * U * 0.011, i * U * 0.011); fill(main); }
    else if (P2 === 'truck') { fill(pick(2), U * 0.09, U * 0.09); stroke(pick(2), U * 0.17); stroke(pick(1), U * 0.09); fill(main); }
    else if (P2 === 'split') { stroke(pick(2), U * 0.08); fill(main); each(p => { c.save(); c.beginPath(); c.rect(-p.w, -U * 0.36, p.w * 2, U); c.clip(); c.fillStyle = pick(1); c.fillText(p.ch, 0, 0); c.restore(); }); }
    else if (P2 === 'double') { stroke(pick(2), U * 0.17); stroke(pick(1), U * 0.09); fill(main); }
    else if (P2 === 'grad') { stroke('rgba(0,0,0,.35)', U * 0.03); fill(grad([main, pick(1)])); }
    else if (P2 === 'neon') { c.save(); c.shadowColor = main; [0.5, 0.25, 0.12].forEach(b => { c.shadowBlur = U * b; stroke(main, U * 0.05); }); c.shadowBlur = U * 0.08; fill('#ffffff'); c.restore(); }
    else if (P2 === 'chrome') { stroke(pick(2), U * 0.11); fill(grad(['#ffffff', main, pick(1), '#f4f8fc', pick(1)])); }
    else if (P2 === 'gold') { fill('rgba(60,30,0,.55)', U * 0.025, U * 0.03); stroke('#7a5210', U * 0.035); fill(grad([main, pick(1), main, pick(1)])); }
    else if (P2 === 'ransom') each(p => { const bg = pick(p.i % 4), dark = [1, 2].includes(p.i % 4); c.fillStyle = bg; c.fillRect(-p.w * 0.56, -U * 0.82, p.w * 1.12, U * 1.02); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.strokeRect(-p.w * 0.56, -U * 0.82, p.w * 1.12, U * 1.02); c.fillStyle = dark ? pick(0) : pick(1); c.fillText(p.ch, 0, 0); });
    else if (P2 === 'tiles') each(p => { const side = Math.max(p.w * 1.04, U * 0.82); c.fillStyle = p.i % 2 ? pick(2) : main; c.fillRect(-side / 2, -U * 0.84, side, U * 1.06); c.fillStyle = pick(1); c.save(); c.scale(0.82, 0.82); c.fillText(p.ch, 0, -U * 0.02); c.restore(); });
    else if (P2 === 'beads') each(p => { c.fillStyle = p.i % 2 ? pick(1) : main; c.beginPath(); c.arc(0, -U * 0.33, Math.max(p.w, U * 0.56) * 0.62, 0, 7); c.fill(); c.fillStyle = pick(2); c.save(); c.scale(0.72, 0.72); c.fillText(p.ch, 0, -U * 0.14); c.restore(); });
    else if (P2 === 'sticker') { c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = U * 0.1; c.shadowOffsetY = U * 0.06; stroke('#ffffff', U * 0.22); c.restore(); stroke('#ffffff', U * 0.2); fill(main); }
    else if (P2 === 'comic') { c.fillStyle = pick(2); c.beginPath(); const cx = startX + width / 2, cy = baseY - U * 0.34; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 0.55 : 0.68; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * (width + U) * r, cy + Math.sin(a) * U * (i % 2 ? 0.9 : 1.3)); } c.closePath(); c.fill(); stroke(pick(1), U * 0.16); fill(main); }
    else if (P2 === 'dots') { stroke(pick(1), U * 0.07); fill(main); each(p => { c.save(); c.globalCompositeOperation = 'source-atop'; c.restore(); c.fillStyle = pattern(c, 'dot', pick(1), U * 0.085); c.fillText(p.ch, 0, 0); }); }
    else if (P2 === 'stripes') { stroke(pick(2), U * 0.09); fill(main); each(p => { c.fillStyle = pattern(c, 'stripe', pick(1), U * 0.12); c.fillText(p.ch, 0, 0); }); }
    else if (P2 === 'hollow') stroke(main, U * 0.025);
    else if (P2 === 'echo') { stroke(pick(2), U * 0.02, U * 0.14, -U * 0.14); stroke(pick(1), U * 0.022, U * 0.07, -U * 0.07); fill(main); }
    else if (P2 === 'riso') { c.save(); c.globalCompositeOperation = 'multiply'; fill(pick(1), U * 0.045, U * 0.03); fill(main, -U * 0.02, 0); c.restore(); }
    else if (P2 === 'glitch') { fill(pick(1), -U * 0.05, 0); fill(pick(2), U * 0.05, 0); fill(main); each(p => { c.save(); c.beginPath(); c.rect(-p.w, -U * (0.5 - (p.i % 3) * 0.12), p.w * 2, U * 0.09); c.clip(); c.fillStyle = pick(1); c.fillText(p.ch, U * 0.09 * (p.i % 2 ? 1 : -1), 0); c.restore(); }); }
    else if (P2 === 'long') { for (let i = 26; i > 0; i--) fill(pick(1), i * U * 0.014, i * U * 0.014); fill(main); }
    else if (P2 === 'stamp') { c.save(); c.strokeStyle = main; c.lineWidth = U * 0.07; c.strokeRect(startX - U * 0.25, baseY - U * 0.95, width + U * 0.5, U * 1.25); c.lineWidth = U * 0.02; c.strokeRect(startX - U * 0.16, baseY - U * 0.86, width + U * 0.32, U * 1.07); c.restore(); fill(main); each(p => { c.fillStyle = pattern(c, 'fleck', '#ffffff', U * 0.16); c.fillText(p.ch, 0, 0); }); }
    else if (P2 === 'marker') { c.save(); c.globalAlpha *= 0.75; c.fillStyle = pick(1); c.beginPath(); c.moveTo(startX - U * 0.15, baseY - U * 0.46); c.lineTo(startX + width + U * 0.2, baseY - U * 0.56); c.lineTo(startX + width + U * 0.12, baseY + U * 0.06); c.lineTo(startX - U * 0.08, baseY + U * 0.12); c.closePath(); c.fill(); c.restore(); fill(main); }
    else if (P2 === 'swoosh') { fill(main); c.save(); c.strokeStyle = pick(1); c.lineCap = 'round'; c.lineWidth = U * 0.09; c.beginPath(); c.moveTo(startX, baseY + U * 0.34); c.quadraticCurveTo(startX + width * 0.55, baseY + U * 0.14, startX + width + U * 0.2, baseY + U * 0.22); c.stroke(); c.restore(); }
    else if (P2 === 'chalk') { c.fillStyle = pick(1); c.fillRect(startX - U * 0.3, baseY - U * 0.95, width + U * 0.6, U * 1.3); fill(main); each(p => { c.fillStyle = pattern(c, 'fleck', pick(1), U * 0.12); c.fillText(p.ch, 0, 0); }); }
    else if (P2 === 'stitch') { stroke(main, U * 0.16); fill(main); c.save(); c.setLineDash([U * 0.05, U * 0.04]); stroke(pick(1), U * 0.022); c.restore(); }
    else if (P2 === 'engrave') { fill(pick(1), -U * 0.02, -U * 0.025); fill(pick(2), U * 0.02, U * 0.025); fill(main); }
    else if (P2 === 'gloss') { stroke('rgba(0,0,0,.45)', U * 0.1, 0, U * 0.04); fill(main); fill(grad(['rgba(255,255,255,.85)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)'])); }
    else if (P2 === 'rainbow') { stroke('rgba(0,0,0,.45)', U * 0.07); fill((p) => s.colors[p.i % s.colors.length]); }
    else if (P2 === 'confetti') { fill(main); c.save(); for (let i = 0; i < 40; i++) { c.fillStyle = pick(i % 3); const x = startX + ((i * 137) % 101) / 100 * width, y = baseY - U * 0.95 + ((i * 61) % 97) / 96 * U * 1.25; c.fillRect(x, y, U * (i % 3 ? 0.05 : 0.09), U * 0.04); } c.restore(); }
    else if (P2 === 'ghost') { c.save(); c.globalAlpha *= 0.16; fill(main, -U * 0.16, -U * 0.34); fill(main, U * 0.16, U * 0.34); c.restore(); fill(main); }
    else if (P2 === 'bar') { c.fillStyle = pick(1); c.fillRect(startX - U * 0.35, baseY - U * 0.92, width + U * 0.7, U * 1.2); fill(main); }
    else if (P2 === 'press') { c.save(); c.shadowColor = main; c.shadowBlur = U * 0.03; fill(main); c.restore(); c.save(); c.fillStyle = main; c.fillRect(startX, baseY + U * 0.28, width, U * 0.045); c.fillRect(startX, baseY + U * 0.37, width, U * 0.015); c.restore(); }
    else if (P2 === 'mirror') { fill(main); c.save(); c.translate(0, baseY * 2 + U * 0.16); c.scale(1, -1); c.globalAlpha *= 0.28; fill(pick(1)); c.restore(); }
    else if (P2 === 'speed') { c.save(); c.strokeStyle = pick(1); c.lineWidth = U * 0.035; [0.18, 0.36, 0.54].forEach((v, i) => { c.beginPath(); c.moveTo(startX - U * (0.9 - i * 0.2), baseY - U * v); c.lineTo(startX - U * 0.1, baseY - U * v); c.stroke(); }); c.restore(); stroke(pick(1), U * 0.06); fill(main); }
    else if (P2 === 'pixel') { stroke(pick(1), U * 0.14); c.save(); c.setLineDash([U * 0.08, U * 0.08]); stroke(main, U * 0.14); c.restore(); stroke(pick(1), U * 0.07); fill(main); }
    else if (P2 === 'cloud') { c.save(); c.shadowColor = pick(1); c.shadowBlur = U * 0.45; stroke(pick(1), U * 0.06); stroke(pick(1), U * 0.06); c.restore(); fill(main); }
    else fill(main);
  }
  const tiles = new Map();
  function pattern(c, kind, colour, size) {
    const s = Math.max(4, Math.round(size)), key = kind + colour + s;
    let t = tiles.get(key);
    if (!t) {
      t = document.createElement('canvas');
      t.width = t.height = kind === 'fleck' ? s * 6 : s;
      const x = t.getContext('2d');
      x.fillStyle = x.strokeStyle = colour;
      if (kind === 'dot') { x.beginPath(); x.arc(s / 2, s / 2, s * 0.3, 0, 7); x.fill(); }
      else if (kind === 'stripe') { x.fillRect(0, 0, s, s * 0.42); }
      else for (let i = 0; i < 46; i++) x.fillRect((i * 89) % (s * 6), (i * 47 + i * i * 3) % (s * 6), 1.5 + i % 3, 1.2);
      tiles.set(key, t);
      if (tiles.size > 80) tiles.delete(tiles.keys().next().value);
    }
    return c.createPattern(t, 'repeat');
  }

  return { SHAPES, CLIP, WORDART: WA, names, get, path, isPath, placed, drawClip, hits, drawWordArt, groups: () => [...new Set(Object.values(CLIP).map(a => a.group))] };
})();
