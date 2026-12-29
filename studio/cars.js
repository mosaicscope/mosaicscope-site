/* Cars and crashes for MosaicScope Studio. 400 made-up cars and 20 silly ones, each with its own proportions, paint and fittings.
   A crash is worked out once, frame by frame, when you ask for it: the car drives in, its panels crumple where it
   hits, and whatever is in the way is thrown. It is a game-style simulation, not a full soft-body one.
   Cars always brake before they reach a child. One unit is one metre. */
window.StudioCars = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets, state = api.state, T = () => window.ThreeKit.THREE, FLOOR = -0.81;
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  // style: [name, length, height, width, cab start, cab end, cab height, wheel radius, mass kg]
  const STYLES = [['Sedan', 4.5, 0.72, 1.8, 0.3, 0.74, 0.55, 0.33, 1400], ['Hatchback', 3.9, 0.74, 1.75, 0.3, 0.97, 0.56, 0.31, 1150], ['Coupe', 4.3, 0.66, 1.82, 0.38, 0.75, 0.45, 0.33, 1300], ['Wagon', 4.7, 0.72, 1.8, 0.28, 0.98, 0.55, 0.33, 1550], ['SUV', 4.6, 0.95, 1.92, 0.27, 0.97, 0.68, 0.4, 2100], ['Pickup', 5.3, 0.9, 1.95, 0.24, 0.55, 0.68, 0.41, 2200], ['Van', 4.9, 1.05, 1.95, 0.16, 0.99, 0.85, 0.34, 2000], ['Bus', 8.5, 1.3, 2.4, 0.03, 0.99, 1.2, 0.48, 9000], ['Box truck', 6.6, 1.2, 2.3, 0.06, 0.34, 0.9, 0.46, 5500], ['Muscle car', 4.8, 0.7, 1.95, 0.42, 0.76, 0.46, 0.36, 1650], ['Supercar', 4.4, 0.55, 2.0, 0.34, 0.68, 0.38, 0.34, 1350], ['Go-kart', 2.0, 0.35, 1.3, 0.45, 0.62, 0.3, 0.17, 180], ['Dune buggy', 3.3, 0.55, 1.75, 0.38, 0.66, 0.55, 0.44, 800], ['Limousine', 7.2, 0.72, 1.85, 0.2, 0.86, 0.55, 0.34, 2600], ['Cab', 4.6, 0.76, 1.82, 0.3, 0.76, 0.57, 0.33, 1500], ['Ambulance', 5.6, 1.15, 2.1, 0.14, 0.99, 1.0, 0.4, 3400], ['Monster truck', 5.0, 0.95, 2.4, 0.28, 0.66, 0.65, 0.85, 4500], ['Bubble car', 2.6, 0.7, 1.45, 0.18, 0.92, 0.62, 0.24, 500], ['Hot rod', 3.9, 0.6, 1.8, 0.52, 0.82, 0.48, 0.4, 1100], ['Camper', 6.0, 1.35, 2.2, 0.08, 0.99, 1.15, 0.38, 3200]];
  const PAINT = [['Crimson', '#b0182c'], ['Cobalt', '#1f4fd0'], ['Lime', '#7ac81f'], ['Tangerine', '#f07a14'], ['Ivory', '#ece4cc'], ['Graphite', '#3c4047'], ['Teal', '#0f8f8a'], ['Plum', '#6c2a80'], ['Canary', '#f2cc1a'], ['Rose', '#e0668c'], ['Forest', '#1f5c38'], ['Sky', '#62b4e8'], ['Copper', '#b0683a'], ['Silver', '#b9bfc8'], ['Midnight', '#14182c'], ['Sand', '#c8ac78'], ['Maroon', '#5c1420'], ['Mint', '#8fe0c0'], ['Violet', '#8066e0'], ['Snow', '#f6f8fa']];
  // twenty silly ones: a name and the shape that sits where the body would be
  const GOOFY = ['Banana', 'Hot dog', 'Toaster', 'Rubber duck', 'Cheese wedge', 'Teapot', 'Bathtub', 'Cupcake', 'Shark', 'Hedgehog', 'Pineapple', 'Ice cream', 'Sofa', 'Wellington boot', 'Piano', 'Snail', 'Flying saucer', 'Watermelon', 'Frog', 'Monster wheels'];
  const BASE = STYLES.length * PAINT.length, COUNT = BASE + GOOFY.length;
  // each silly body gets its own chassis: wheel size, height off the axles, where the axles sit (fraction of its
  // length), how hard the springs are (bounces a second), how soon it stops bouncing (0-1), how much it leans, and why
  const RIDE = {
    'Banana': [0.34, 0.14, [0.27, -0.27], 1.9, 0.18, 1.6, 'rocks on its curve'], 'Hot dog': [0.3, 0.12, [0.34, 0, -0.34], 2.4, 0.3, 1, 'six wheels hold the long sausage'],
    'Toaster': [0.32, 0.18, [0.33, -0.33], 3.2, 0.35, 0.8, 'short and stiff, it hops'], 'Rubber duck': [0.33, 0.2, [0.22, -0.24], 1.3, 0.12, 2, 'floats about like it is on water'],
    'Cheese wedge': [0.3, 0.08, [0.33, -0.31], 3.4, 0.55, 0.5, 'low and flat like a racer'], 'Teapot': [0.34, 0.2, [0.24, -0.24], 1.5, 0.16, 2.2, 'round and top heavy, it sloshes'],
    'Bathtub': [0.36, 0.18, [0.34, -0.34], 1.4, 0.2, 1.8, 'sways like the water in it'], 'Cupcake': [0.34, 0.16, [0.28, -0.28], 1.6, 0.1, 2.4, 'tall icing wobbles for ages'],
    'Shark': [0.32, 0.12, [0.3, -0.24], 2.6, 0.4, 1, 'glides low and smooth'], 'Hedgehog': [0.24, 0.07, [0.3, 0, -0.3], 4, 0.45, 0.7, 'six little feet patter'],
    'Pineapple': [0.36, 0.22, [0.25, -0.25], 1.8, 0.2, 2, 'tall, so it tips in corners'], 'Ice cream': [0.3, 0.16, [0.3, -0.28], 1.7, 0.14, 2.2, 'the scoops nod about'],
    'Sofa': [0.2, 0.08, [0.36, -0.36], 3.8, 0.7, 0.6, 'on tiny casters, it barely moves'], 'Wellington boot': [0.38, 0.16, [0.32, -0.3], 1.5, 0.25, 1.9, 'soft rubber, squashes and leans'],
    'Piano': [0.3, 0.2, [0.34, -0.02, -0.34], 2.8, 0.75, 0.5, 'very heavy, three axles, no bounce'], 'Snail': [0.22, 0.06, [0.36, 0.08, -0.2], 1.1, 0.8, 0.6, 'oozes along, never hurried'],
    'Flying saucer': [0.22, 0.55, [0.3, -0.3], 0.8, 0.06, 0.4, 'hovers on long soft struts'], 'Watermelon': [0.34, 0.14, [0.26, -0.26], 2, 0.2, 2.6, 'round, so it rolls side to side'],
    'Frog': [0.36, 0.26, [0.28, -0.3], 1.6, 0.08, 1.4, 'long legs that keep jumping'], 'Monster wheels': [0.78, 0.55, [0.36, -0.36], 1.2, 0.18, 2, 'huge wheels and long travel'] };
  const nameOf = (i) => i >= BASE ? GOOFY[i - BASE] + ' car' : PAINT[(i + Math.floor(i / 20) * 7) % 20][0] + ' ' + STYLES[Math.floor(i / 20)][0] + ' ' + (i % 20 + 1);
  function spec(i) {
    i = ((i % COUNT) + COUNT) % COUNT;
    if (i >= BASE) { const k = i - BASE, b = spec(1 * PAINT.length + k); const [wr, lift, axles, hz, damp, lean, note] = RIDE[GOOFY[k]]; return { ...b, i, style: 'Goofy', name: nameOf(i), goofy: GOOFY[k], wr, L: 4.2, H: 0.75, W: 1.8, axles, ride: { lift, hz, damp, lean, note } }; }
    const [style, L, H, W, c0, c1, ch, wr, mass] = STYLES[Math.floor(i / 20)], v = (k, a) => 1 + (rnd(i * 13 + k) - 0.5) * a;
    return { i, style, name: nameOf(i), L: L * v(1, 0.3), H: H * v(2, 0.3), W: W * v(3, 0.16), c0: Math.max(0.02, c0 + (rnd(i + 4) - 0.5) * 0.1), c1: Math.min(0.99, c1 + (rnd(i + 5) - 0.5) * 0.1), ch: ch * v(6, 0.35), wr: wr * v(7, 0.3), mass: mass * v(8, 0.2), paint: PAINT[(i + Math.floor(i / 20) * 7) % 20][1], i20: i % 20 };
  }
  // A skin stretched over cross-sections taken from tail to nose. at(u) gives each slice's floor, roof and half widths
  function loft(at, x0, x1, slices, K, pick) {
    const t = T(), pos = [], idx = [[], []];
    for (let j = 0; j <= slices; j++) {
      const u = j / slices, x = x0 + (x1 - x0) * u, s = at(u, x), mid = (s.y0 + s.y1) / 2, hy = Math.max(0.01, (s.y1 - s.y0) / 2);
      for (let k = 0; k < K; k++) {
        const a = k / K * Math.PI * 2, cy = Math.sin(a), cz = Math.cos(a), sy = Math.sign(cy) * Math.abs(cy) ** 0.42, sz = Math.sign(cz) * Math.abs(cz) ** 0.32;
        const up = (sy + 1) / 2, w = s.wb + (s.wt - s.wb) * up + (s.bulge || 0) * Math.sin(up * Math.PI);
        pos.push(x + (s.lean || 0) * up, mid + hy * sy, sz * w);
      }
    }
    for (let j = 0; j < slices; j++) for (let k = 0; k < K; k++) { const a = j * K + k, b = j * K + (k + 1) % K, c = a + K, d = b + K; idx[pick ? pick((j + 0.5) / slices, (k + 0.5) / K) : 0].push(a, c, b, b, c, d); }
    // Both ends are closed
    [[0, 1], [slices, -1]].forEach(([j, dir]) => { const s = at(j / slices, j ? x1 : x0), n = pos.length / 3; pos.push(j ? x1 : x0, (s.y0 + s.y1) / 2, 0); for (let k = 0; k < K; k++) { const a = j * K + k, b = j * K + (k + 1) % K; idx[0].push(...(dir > 0 ? [n, a, b] : [n, b, a])); } });
    const geo = new t.BufferGeometry(); geo.setAttribute('position', new t.Float32BufferAttribute(pos, 3)); geo.setIndex(idx[0].concat(idx[1])); geo.addGroup(0, idx[0].length, 0); if (idx[1].length) geo.addGroup(idx[0].length, idx[1].length, 1); geo.computeVertexNormals();
    return geo;
  }
  // the silly bodies, made of simple shapes. The main colour counts as paint, so textures go on it too
  function goofy(s, shell, paint, sill) {
    const t = T(), { L, W, goofy: kind } = s, y = sill + 0.45;
    // the ordinary body and its fittings all go: each silly car brings its own
    shell.children.slice().forEach(q => { q.visible = false; });
    const mat = (color) => { const mt = new t.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.8 }); return mt; };
    const put = (geo, color, x, yy, z, sx, sy, sz, rx, ry, rz) => { const main = color === null, mt = main ? paint : mat(color); const q = new t.Mesh(geo, mt); q.position.set(x, yy, z); q.scale.set(sx || 1, sy || 1, sz || 1); q.rotation.set(rx || 0, ry || 0, rz || 0); q.userData.soft = true; shell.add(q); return q; };
    const ball = (r) => new t.SphereGeometry(r, 36, 24), tube = (a, b, h) => new t.CylinderGeometry(a, b, h, 36, 12), cube = (a, b, c) => new t.BoxGeometry(a, b, c, 8, 6, 6), cone = (r, h) => new t.ConeGeometry(r, h, 36, 10), ring = (r, w, arc) => new t.TorusGeometry(r, w, 14, 48, arc || Math.PI * 2);
    const tint = (hex) => paint.color.set(hex);
    const eyes = (x, yy, gap, r) => [-1, 1].forEach(k => { put(ball(r), '#ffffff', x, yy, k * gap); put(ball(r * 0.5), '#101014', x + r * 0.75, yy - r * 0.1, k * gap); });
    if (kind === 'Banana') { tint('#f5d423'); put(ring(2.4, 0.5, 1.9), null, 0, y + 2.35, 0, 1, 1, 1.3, 0, 0, -Math.PI / 2 - 0.95); [-1, 1].forEach(k => put(ball(0.16), '#5a3a14', k * 1.98, y + 1.0, 0)); eyes(1.35, y + 0.75, 0.3, 0.2); }
    else if (kind === 'Hot dog') { tint('#b8452e'); put(tube(0.42, 0.42, L), null, 0, y + 0.35, 0, 1, 1, 1, 0, 0, Math.PI / 2); [-1, 1].forEach(k => { put(tube(0.48, 0.48, L * 0.82), '#e2a85a', 0, y + 0.08, k * 0.5, 1, 1, 1, 0, 0, Math.PI / 2); put(ball(0.42), null, k * L / 2, y + 0.35, 0); }); for (let i = 0; i < 13; i++) put(ball(0.11), '#f4c400', -1.8 + i * 0.3, y + 0.76, i % 2 ? 0.12 : -0.12); eyes(L / 2, y + 0.75, 0.22, 0.17); }
    else if (kind === 'Toaster') { tint('#d8dde2'); put(cube(3, 1.3, 1.7), null, 0, y + 0.55, 0); [-0.4, 0.4].forEach(z => { put(cube(2.2, 0.06, 0.3), '#222222', 0, y + 1.22, z); put(cube(1.9, 0.7, 0.22), '#c98a3c', 0, y + 1.5, z); }); put(cube(0.18, 0.14, 0.5), '#222222', -1.62, y + 0.8, 0); eyes(1.52, y + 0.8, 0.4, 0.26); }
    else if (kind === 'Rubber duck') { tint('#ffd92e'); put(ball(1), null, -0.3, y + 0.4, 0, 1.8, 0.8, 0.95); put(ball(0.65), null, 1.1, y + 1.35, 0); put(cone(0.28, 0.6), '#ff8a1e', 1.9, y + 1.25, 0, 1, 1, 1.6, 0, 0, -Math.PI / 2); put(cone(0.5, 0.9), null, -2.1, y + 0.85, 0, 1, 1, 1, 0, 0, 0.9); eyes(1.55, y + 1.6, 0.34, 0.16); }
    else if (kind === 'Cheese wedge') { tint('#f6c531'); const g2 = new t.CylinderGeometry(1, 1, 1.5, 3, 8); put(g2, null, 0, y + 0.55, 0, 2.3, 1, 0.95, Math.PI / 2, 0, 0).rotation.set(Math.PI / 2, -Math.PI / 6, 0); [[0.2, 0.5], [-0.8, 0.2], [0.7, 0.05], [-0.2, 1.0]].forEach(([a, b]) => [-1, 1].forEach(k => put(ball(0.18), '#c9941a', a, y + b, k * 0.73, 1, 1, 0.3))); eyes(1.1, y + 0.9, 0.3, 0.2); }
    else if (kind === 'Teapot') { tint('#e86a8a'); put(ball(1), null, 0, y + 0.75, 0, 1.3, 1, 0.95); put(tube(0.12, 0.24, 1.2), null, 1.6, y + 1.05, 0, 1, 1, 1, 0, 0, -0.9); put(ring(0.55, 0.12), null, -1.45, y + 0.8, 0); put(tube(0.5, 0.6, 0.2), '#ffffff', 0, y + 1.75, 0); put(ball(0.18), '#ffffff', 0, y + 1.98, 0); eyes(1.2, y + 1.0, 0.35, 0.2); }
    else if (kind === 'Bathtub') { tint('#f4f7fa'); put(cube(3.4, 0.8, 1.75), null, 0, y + 0.3, 0); put(cube(3.1, 0.1, 1.5), '#7fd0e8', 0, y + 0.72, 0); for (let i = 0; i < 16; i++) put(ball(0.14 + rnd(i) * 0.18), '#ffffff', -1.3 + rnd(i + 3) * 2.6, y + 0.85 + rnd(i + 7) * 0.2, (rnd(i + 5) - 0.5) * 1.2); put(tube(0.07, 0.07, 1.1), '#c8ced4', -1.65, y + 1.1, 0); put(cone(0.3, 0.2), '#c8ced4', -1.45, y + 1.65, 0); eyes(1.75, y + 0.45, 0.4, 0.22); }
    else if (kind === 'Cupcake') { tint('#f28ac0'); put(tube(1.1, 0.8, 1.0), '#c98a4a', 0, y + 0.3, 0); [1.15, 0.85, 0.55].forEach((r, i) => put(ball(r), null, 0, y + 0.95 + i * 0.45, 0, 1, 0.55, 1)); put(ball(0.22), '#d0182c', 0, y + 2.35, 0); for (let i = 0; i < 24; i++) { const a = i * 2.4; put(cube(0.14, 0.05, 0.05), ['#ffe14a', '#4ac0ff', '#7ae05a'][i % 3], Math.cos(a) * 0.95, y + 1.15 + (i % 4) * 0.13, Math.sin(a) * 0.95, 1, 1, 1, rnd(i), a); } eyes(1.0, y + 0.45, 0.33, 0.22); }
    else if (kind === 'Shark') { tint('#6d8494'); put(ball(1), null, 0, y + 0.55, 0, 2.3, 0.75, 0.85); put(cone(0.5, 1), null, -0.2, y + 1.5, 0, 1, 1, 0.25, 0, 0, 0.3); put(cone(0.55, 1.2), null, -2.45, y + 1.0, 0, 1, 1, 0.2, 0, 0, 0.6); put(ball(0.85), '#ffffff', 0.9, y + 0.25, 0, 1.4, 0.45, 0.82); for (let i = 0; i < 7; i++) put(cone(0.09, 0.24), '#ffffff', 2.05, y + 0.32, -0.45 + i * 0.15, 1, 1, 1, Math.PI); eyes(1.65, y + 0.85, 0.5, 0.18); }
    else if (kind === 'Hedgehog') { tint('#7a5a3c'); put(ball(1), null, -0.2, y + 0.55, 0, 1.6, 0.95, 0.95); for (let i = 0; i < 150; i++) { const a = rnd(i) * Math.PI * 2, b = rnd(i + 99) * 1.35, d = new t.Vector3(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)), q = put(cone(0.05, 0.45), '#3c2a18', -0.2 + d.x * 1.65, y + 0.55 + d.y, d.z * 0.99); q.quaternion.setFromUnitVectors(new t.Vector3(0, 1, 0), d); } put(ball(0.55), '#d8b890', 1.35, y + 0.35, 0, 1.3, 0.9, 1); put(ball(0.13), '#101010', 2.05, y + 0.4, 0); eyes(1.65, y + 0.7, 0.25, 0.14); }
    else if (kind === 'Pineapple') { tint('#e8a81e'); put(ball(1), null, 0, y + 0.65, 0, 1.55, 1.05, 0.95); for (let i = 0; i < 70; i++) { const a = i * 2.39, v = -0.8 + (i / 70) * 1.6, r = Math.sqrt(1 - v * v); put(cone(0.09, 0.14), '#a86e10', Math.cos(a) * r * 1.55, y + 0.65 + v * 1.05, Math.sin(a) * r * 0.95); } for (let i = 0; i < 9; i++) put(cone(0.16, 1.1), '#3c9a3a', -0.4 + Math.cos(i * 0.7) * 0.3, y + 2.0, Math.sin(i * 0.7) * 0.3, 1, 1, 1, Math.sin(i * 0.7) * 0.6, 0, -Math.cos(i * 0.7) * 0.6); eyes(1.45, y + 0.8, 0.32, 0.2); }
    else if (kind === 'Ice cream') { tint('#f6b8d0'); put(cone(0.8, 2.6), '#d9a35a', -0.7, y + 0.5, 0, 1, 1, 1, 0, 0, Math.PI / 2); put(ball(0.85), null, 0.85, y + 0.55, 0); put(ball(0.65), '#8a5a3a', 1.55, y + 0.95, 0); put(ball(0.45), '#f4f0d0', 1.95, y + 1.35, 0); eyes(2.2, y + 1.5, 0.2, 0.14); }
    else if (kind === 'Sofa') { tint('#5a7ac8'); put(cube(2.8, 0.45, 1.7), null, 0, y + 0.2, 0); put(cube(0.45, 1.25, 1.7), null, -1.35, y + 0.75, 0); [-1, 1].forEach(k => put(tube(0.3, 0.3, 2.8), null, 0.1, y + 0.6, k * 0.85, 1, 1, 1, 0, 0, Math.PI / 2)); [-0.4, 0.4].forEach(z => put(ball(0.4), '#f2d04a', -0.9, y + 0.75, z, 0.6, 1, 1)); put(tube(0.05, 0.05, 1.3), '#6a4a2a', 1.45, y + 1.05, 0.55); put(cone(0.35, 0.35), '#f4e8c0', 1.45, y + 1.8, 0.55); }
    else if (kind === 'Wellington boot') { tint('#2f8a4a'); put(tube(0.62, 0.7, 1.7), null, -0.9, y + 1.0, 0); put(ball(0.72), null, 0.5, y + 0.3, 0, 1.9, 0.85, 1); put(cube(3, 0.18, 1.3), '#20242a', 0.05, y - 0.15, 0); put(ring(0.64, 0.09), '#f2cc1a', -0.9, y + 1.85, 0, 1, 1, 1, Math.PI / 2); eyes(1.65, y + 0.65, 0.3, 0.18); }
    else if (kind === 'Piano') { tint('#141418'); put(cube(2.9, 0.7, 1.75), null, -0.2, y + 0.45, 0); put(cube(2.5, 0.08, 1.7), null, -0.45, y + 1.35, 0, 1, 1, 1, 0, 0, 0.4); put(cube(0.5, 0.1, 1.6), '#f6f4ee', 1.45, y + 0.6, 0); for (let i = 0; i < 11; i++) if (i % 7 !== 2 && i % 7 !== 6) put(cube(0.3, 0.08, 0.07), '#101010', 1.35, y + 0.68, -0.72 + i * 0.14); }
    else if (kind === 'Snail') { tint('#c8743a'); put(ball(0.5), '#b8d86a', 0.2, y + 0.1, 0, 3.6, 0.6, 1); put(ball(1), null, -0.55, y + 1.05, 0, 1.05, 1.05, 0.7); [0.75, 0.45, 0.18].forEach(r => [-1, 1].forEach(k => put(ring(r, 0.07), '#7a3c14', -0.55, y + 1.05, k * 0.7))); put(ball(0.45), '#b8d86a', 1.75, y + 0.55, 0); [-1, 1].forEach(k => put(tube(0.05, 0.05, 0.8), '#b8d86a', 1.9, y + 1.15, k * 0.22, 1, 1, 1, k * 0.2, 0, -0.25)); eyes(2.0, y + 1.6, 0.3, 0.17); }
    else if (kind === 'Flying saucer') { tint('#aab4c0'); put(ball(1), null, 0, y + 0.3, 0, 2.3, 0.35, 1.2); put(ball(0.75), '#6ae0c8', 0, y + 0.55, 0, 1.1, 0.9, 1); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; put(ball(0.1), i % 2 ? '#ff4a6a' : '#ffe14a', Math.cos(a) * 2.1, y + 0.3, Math.sin(a) * 1.1); } put(tube(0.03, 0.03, 0.7), '#555555', 0, y + 1.4, 0); put(ball(0.12), '#ff4a6a', 0, y + 1.78, 0); eyes(0.75, y + 0.75, 0.22, 0.16); }
    else if (kind === 'Watermelon') { tint('#2f8a3a'); put(ball(1), null, 0, y + 0.7, 0, 2, 1.05, 0.95); for (let i = -3; i <= 3; i++) put(ring(1, 0.03), '#14501e', i * 0.45, y + 0.7, 0, 0.96 * Math.sqrt(1 - (i * 0.225) ** 2), 1.06 * Math.sqrt(1 - (i * 0.225) ** 2), 1, 0, Math.PI / 2); eyes(1.85, y + 0.95, 0.35, 0.22); }
    else if (kind === 'Frog') { tint('#5ab83a'); put(ball(1), null, 0, y + 0.5, 0, 1.7, 0.75, 0.95); [-1, 1].forEach(k => { put(ball(0.45), null, 1.0, y + 1.2, k * 0.5); put(ball(0.3), '#ffffff', 1.25, y + 1.3, k * 0.5); put(ball(0.15), '#101014', 1.5, y + 1.3, k * 0.5); }); put(ring(0.55, 0.05, Math.PI), '#b0203a', 1.68, y + 0.55, 0, 1, 1, 1, 0, Math.PI / 2, Math.PI); }
    else if (kind === 'Monster wheels') { tint('#8a2ac8'); put(cube(2.6, 0.6, 1.6), null, 0, y + 0.7, 0); put(ball(0.8), null, -0.2, y + 1.15, 0, 1.2, 0.85, 0.95); for (let i = 0; i < 5; i++) put(cone(0.16, 0.5), '#f2cc1a', -0.9 + i * 0.42, y + 1.9 - Math.abs(i - 2) * 0.14, 0); eyes(1.35, y + 0.95, 0.45, 0.3); }
  }
  function build(i) {
    const t = T(), s = spec(i), g = new t.Group(); let { L, H, W, wr, style } = s; const m = (o) => new t.MeshPhysicalMaterial(o);
    const paint = m({ color: s.paint, roughness: 0.18 + rnd(i) * 0.2, metalness: 0.45, clearcoat: 1, clearcoatRoughness: 0.08 }), glass = m({ color: '#1b2a3c', roughness: 0.02, metalness: 0.85, clearcoat: 1 }), black = m({ color: '#141518', roughness: 0.75 }), rubber = m({ color: '#1b1c1e', roughness: 0.92 }), chrome = m({ color: '#dfe3e8', roughness: 0.14, metalness: 1 });
    paint.userData.part = 'paint';
    const lamp = m({ color: '#fffbe8', emissive: '#fff2c0', emissiveIntensity: 0.9, roughness: 0.05 }), tail = m({ color: '#b3101c', emissive: '#7a060e', roughness: 0.1, clearcoat: 1 }), amber = m({ color: '#e08a10', emissive: '#5a3000' }), amberL = amber.clone(), amberR = amber.clone(), reverse = m({ color: '#e8eef4', emissive: '#000000', roughness: 0.1 }), under = m({ color: '#101010', emissive: '#000000' });
    const add = (geo, mat, x, y, z, soft) => { const q = new t.Mesh(geo, mat); q.position.set(x || 0, y || 0, z || 0); if (soft) q.userData.soft = true; g.add(q); return q; };
    const box = (lx, ly, lz, mat, x, y, z, r) => { const geo = new t.BoxGeometry(lx, ly, lz, 4, 4, 8), P = geo.attributes.position, v = new t.Vector3(), R = Math.min(r === undefined ? 0.03 : r, lx / 2, ly / 2, lz / 2); for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k); const c = new t.Vector3(Math.max(-lx / 2 + R, Math.min(lx / 2 - R, v.x)), Math.max(-ly / 2 + R, Math.min(ly / 2 - R, v.y)), Math.max(-lz / 2 + R, Math.min(lz / 2 - R, v.z))), d = v.clone().sub(c); if (d.lengthSq() > 1e-9) v.copy(c).add(d.setLength(R)); P.setXYZ(k, v.x, v.y, v.z); } geo.computeVertexNormals(); geo.translate(x, y, z); return add(geo, mat, 0, 0, 0, true); };
    const clear = Math.max(wr * 0.62, 0.14), sill = clear, belt = clear + H, cx = (a) => L / 2 - a * L;
    let axles = L > 6 ? [0.31, -0.22, -0.36] : L < 2.7 ? [0.32, -0.32] : [0.31 + rnd(i + 2) * 0.03, -0.31 - rnd(i + 3) * 0.02], arch = wr * 1.16, flat = /Bus|Van|Box|Ambulance|Camper/.test(style);
    const nose = flat ? 0.04 : style === 'Supercar' ? 0.55 : 0.18 + rnd(i + 9) * 0.22, tailDrop = flat ? 0.02 : /Coupe|Muscle|Supercar/.test(style) ? 0.08 : 0.12 + rnd(i + 10) * 0.12, hips = rnd(i + 14) * 0.05;
    const taper = (u) => { const e = Math.max(0, Math.abs(u - 0.5) * 2 - (flat ? 0.86 : 0.6)) / (flat ? 0.14 : 0.4); return 1 - (flat ? 0.1 : 0.22) * e * e; };
    const bodyAt = (u, x) => {
      let y0 = sill; axles.forEach(a => { const d = Math.abs(x - a * L); if (d < arch) y0 = Math.max(y0, wr + Math.sqrt(arch * arch - d * d) * 0.98); });
      const front = Math.max(0, (u - 0.66) / 0.34), back = Math.max(0, (0.16 - u) / 0.16), end = Math.max(0, Math.abs(u - 0.5) * 2 - 0.9) / 0.1;
      let y1 = belt - H * (nose * front * front + tailDrop * back * back) - H * 0.16 * end * end + H * hips * Math.sin(u * Math.PI * 2) ** 2;
      y0 += H * 0.1 * end * end; y1 = Math.max(y1, y0 + 0.08);
      const half = W / 2 * taper(u);
      return { y0, y1, wb: half * 0.94, wt: half * 0.9, bulge: half * 0.07 };
    };
    add(loft(bodyAt, -L / 2, L / 2, 96, 40), paint, 0, 0, 0, true);
    // The dark inside of each wheel arch
    axles.forEach(a => add(new t.CylinderGeometry(arch * 0.95, arch * 0.95, W * 0.6, 32, 1, false, Math.PI / 2, Math.PI), black, a * L, wr, 0).rotation.x = Math.PI / 2);
    const open = /kart|buggy|Hot rod/i.test(style);
    const cabL = (s.c1 - s.c0) * L, xf = cx(s.c0), xr = cx(s.c1), ch = s.ch;
    if (!open) {
      const rakeF = flat ? 0.08 : 0.55 + rnd(i + 11) * 0.5, rakeR = flat || /SUV|Wagon|Hatch/.test(style) ? 0.18 : /Pickup|Box/.test(style) ? 0.05 : 0.6 + rnd(i + 13) * 0.6;
      const fLen = Math.min(cabL * 0.42, ch * rakeF * 1.5 + 0.05), rLen = Math.min(cabL * 0.42, ch * rakeR * 1.5 + 0.05);
      const bars = cabL > 2.6 ? Math.floor(cabL / 1.15) : 2;
      const cabAt = (u) => {
        const d = u * cabL, ramp = Math.min(1, Math.min(d / rLen, (cabL - d) / fLen)), rise = Math.sin(Math.max(0, ramp) * Math.PI / 2) ** 0.8, half = W / 2 * taper((xr + d + L / 2) / L);
        return { y0: belt - 0.08, y1: belt + 0.02 + ch * rise * (1 + 0.04 * Math.sin(u * Math.PI)), wb: half * 0.9, wt: half * (flat ? 0.88 : 0.7 + rnd(i + 15) * 0.08), bulge: half * 0.03 };
      };
      // Roof and pillars are painted; everything else up here is glass
      const roofFrom = rLen / cabL, roofTo = 1 - fLen / cabL;
      add(loft(cabAt, xr, xf, 72, 40, (u, k) => { const top = k > 0.14 && k < 0.36, side = !top && !(k > 0.62 && k < 0.88); if (top) return u > roofFrom && u < roofTo ? 0 : 1; const p = (u - roofFrom) / (roofTo - roofFrom) * bars; if (side && p > -0.06 && p < bars + 0.06 && Math.abs(p - Math.round(p)) < 0.07) return 0; return (k > 0.12 && k < 0.16) || (k > 0.34 && k < 0.38) ? 0 : 1; }), [paint, glass], 0, 0, 0, true);
    } else {
      box(L * 0.22, 0.1, W * 0.5, black, -L * 0.04, belt, 0); box(0.14, ch * 1.1, W * 0.45, black, -L * 0.16, belt + ch * 0.5, 0, 0.06);
      add(new t.TubeGeometry(new t.CatmullRomCurve3([[-L * 0.2, belt, -W * 0.4], [-L * 0.2, belt + ch * 1.5, -W * 0.34], [-L * 0.2, belt + ch * 1.65, 0], [-L * 0.2, belt + ch * 1.5, W * 0.34], [-L * 0.2, belt, W * 0.4]].map(p => new t.Vector3(...p))), 40, 0.045, 10), chrome, 0, 0, 0, true);
      add(new t.TorusGeometry(0.17, 0.025, 8, 28), black, L * 0.08, belt + 0.2, -W * 0.14).rotation.set(0, Math.PI / 2, 0.4);
    }
    const noseEnd = bodyAt(1, L / 2), tailEnd = bodyAt(0, -L / 2), ny = noseEnd.y0 + (noseEnd.y1 - noseEnd.y0) * 0.68, ty = tailEnd.y0 + (tailEnd.y1 - tailEnd.y0) * 0.68, nw = noseEnd.wt, tw = tailEnd.wt, round = rnd(i + 20) < 0.35;
    [1, -1].forEach(side => {
      if (round) add(new t.SphereGeometry(Math.min(0.11, H * 0.16), 20, 14), lamp, L / 2 - 0.02, ny, side * nw * 0.66, true).scale.x = 0.45;
      else box(0.07, H * 0.17, nw * 0.42, lamp, L / 2, ny, side * nw * 0.64, 0.03);
      box(0.06, H * 0.08, nw * 0.16, side < 0 ? amberL : amberR, L / 2, ny - H * 0.16, side * nw * 0.78); box(0.05, H * 0.07, tw * 0.14, side < 0 ? amberL : amberR, -L / 2, ty - H * 0.13, side * tw * 0.74); box(0.05, H * 0.07, tw * 0.14, reverse, -L / 2, ty - H * 0.13, side * tw * 0.52);
      box(L * 0.42, 0.03, 0.05, under, 0, sill - 0.01, side * W * 0.34);
      const beam = new t.SpotLight('#fff0cc', 0, 22, 0.5, 0.6, 1.4); beam.position.set(L / 2 + 0.05, ny, side * nw * 0.64); beam.target.position.set(L / 2 + 6, ny - 1.1, side * nw * 0.64); beam.visible = false; g.add(beam, beam.target); (g.userData.beams || (g.userData.beams = [])).push(beam);
      box(0.06, H * 0.16, tw * 0.36, tail, -L / 2, ty, side * tw * 0.66);
      if (!open) { const mx = xf - 0.18; box(0.06, 0.04, 0.16, black, mx, belt + 0.03, side * (W / 2 + 0.02)); box(0.16, 0.12, 0.14, paint, mx, belt + 0.09, side * (W / 2 + 0.13), 0.05);
        [xf - cabL * 0.3, xf - cabL * 0.68].forEach(x => { box(0.17, 0.035, 0.035, chrome, x - 0.1, belt - H * 0.17, side * (W / 2 * taper((x + L / 2) / L) + 0.01)); box(0.015, H * 0.62, 0.012, black, x + 0.16, sill + H * 0.56, side * (W / 2 * taper((x + L / 2) / L) + 0.012)); }); }
      box(Math.max(0.3, (axles[0] - axles[axles.length - 1]) * L - arch * 2.1), 0.1, 0.07, black, (axles[0] + axles[axles.length - 1]) * L / 2, sill + 0.04, side * W * 0.48);
      add(new t.CylinderGeometry(0.045, 0.045, 0.22, 16), chrome, -L / 2 + 0.05, sill + 0.06, side * W * 0.28).rotation.z = Math.PI / 2;
    });
    const bumper = rnd(i + 21) < 0.6 ? black : chrome;
    box(0.2, H * 0.2, nw * 1.75, bumper, L / 2 - 0.05, noseEnd.y0 + H * 0.08, 0, 0.09); box(0.2, H * 0.2, tw * 1.75, bumper, -L / 2 + 0.05, tailEnd.y0 + H * 0.08, 0, 0.09);
    const gw = nw * (0.4 + rnd(i + 12) * 0.45), gh = H * (0.14 + rnd(i + 16) * 0.14);
    box(0.04, gh, gw, black, L / 2 + 0.005, ny - H * 0.08, 0, 0.02); for (let k = 0; k < 4; k++) box(0.02, 0.012, gw * 0.96, chrome, L / 2 + 0.03, ny - H * 0.08 - gh / 2 + (k + 0.5) * gh / 4, 0, 0.004);
    box(0.02, 0.13, 0.42, chrome, -L / 2 - 0.02, ty - H * 0.22, 0, 0.005);
    // Fittings differ from one car to the next
    const top = belt + ch;
    if (s.i20 % 5 === 1 && !open && !flat) { box(0.34, 0.035, W * 0.82, paint, -L / 2 + 0.2, belt + 0.14, 0, 0.015); [1, -1].forEach(k => box(0.1, 0.16, 0.04, black, -L / 2 + 0.2, belt + 0.05, k * W * 0.3)); }
    if (s.i20 % 5 === 3 && !open) [1, -1].forEach(k => box(cabL * 0.55, 0.04, 0.045, chrome, (xf + xr) / 2 - cabL * 0.06, top + 0.09, k * W * 0.26));
    if (s.i20 % 5 === 4) [1, -1].forEach(k => box(L * 0.55, 0.035, 0.012, chrome, 0, sill + H * 0.55, k * (W / 2 + 0.012), 0.004));
    if (style === 'Cab') { box(0.34, 0.15, 0.66, lamp, (xf + xr) / 2, top + 0.11, 0, 0.05); [1, -1].forEach(k => { for (let c = 0; c < 14; c++) box(0.13, 0.1, 0.012, c % 2 ? black : lamp, -L * 0.22 + c * 0.13, sill + H * 0.62, k * (W / 2 + 0.012), 0.002); }); }
    if (style === 'Ambulance') { box(0.24, 0.13, 0.36, tail, xf - cabL * 0.12, top + 0.09, 0.22); box(0.24, 0.13, 0.36, m({ color: '#2060ff', emissive: '#103a99' }), xf - cabL * 0.12, top + 0.09, -0.22); [1, -1].forEach(k => { box(0.6, 0.18, 0.02, tail, -L * 0.14, belt - H * 0.34, k * (W / 2 + 0.015), 0.004); box(0.18, 0.6, 0.02, tail, -L * 0.14, belt - H * 0.34, k * (W / 2 + 0.015), 0.004); }); }
    if (style === 'Box truck') box(L * 0.6, H * 1.55, W * 1.02, m({ color: '#e9e9e6', roughness: 0.5 }), -L * 0.19, belt + H * 0.72, 0, 0.06);
    if (style === 'Hot rod') { box(L * 0.2, H * 0.4, W * 0.34, chrome, L * 0.2, belt + 0.05, 0, 0.05); [1, -1].forEach(k => { for (let c = 0; c < 4; c++) add(new t.CylinderGeometry(0.035, 0.035, 0.3, 12), chrome, L * 0.13 + c * 0.11, belt, k * W * 0.26, true).rotation.x = k * 0.9; }); }
    // Everything so far rides on the springs
    const shell = new t.Group(); g.children.slice().forEach(q => { if (q.isMesh) shell.add(q); }); g.add(shell);
    let track = null; const springs = [];
    if (s.goofy) {
      // build the body, measure it, then hang it at its own height over its own axles
      const before = new Set(shell.children); goofy(s, shell, paint, sill);
      const body = shell.children.filter(q => !before.has(q)), bb = new t.Box3(); body.forEach(q => bb.expandByObject(q, true));
      const up = wr + s.ride.lift - bb.min.y, mid = (bb.min.x + bb.max.x) / 2;
      body.forEach(q => { q.position.y += up; q.position.x -= mid; });
      L = s.L = bb.max.x - bb.min.x; axles = s.axles;
      const half = Math.max(0.5, (bb.max.z - bb.min.z) / 2), wz = Math.min(1.15, half * 0.92 + wr * 0.3); W = s.W = wz * 2; track = wz - wr * 0.2;
      // its own lamps, on the ends of this body
      // each lamp is set where the body's surface actually is, found by looking in from in front or behind
      shell.updateMatrixWorld(true);
      const ray = new t.Raycaster(), low = wr + s.ride.lift + 0.22, dot = (mt, x, z, r) => { let at = null; for (const h of [low, low + 0.25, low + 0.5, low - 0.1]) { ray.set(new t.Vector3(Math.sign(x) * 6, h, z), new t.Vector3(-Math.sign(x), 0, 0)); const hit = ray.intersectObjects(body, false)[0]; if (hit) { at = hit.point; break; } } const q = new t.Mesh(new t.SphereGeometry(r || 0.09, 16, 12), mt); q.position.set(at ? at.x : x * 0.6, at ? at.y : low, at ? at.z : z * 0.5); shell.add(q); };
      [1, -1].forEach(k => { dot(lamp, L * 0.42, k * half * 0.55, 0.11); dot(tail, -L * 0.45, k * half * 0.5); dot(k > 0 ? amberR : amberL, L * 0.4, k * half * 0.8, 0.07); dot(reverse, -L * 0.46, k * half * 0.25, 0.06); });
      const glow = new t.Mesh(new t.BoxGeometry(L * 0.6, 0.04, half), under); glow.position.y = wr + s.ride.lift * 0.5; shell.add(glow);
      // coil springs from each axle up into the body
      const tall = s.ride.lift + 0.12, coil = new t.TubeGeometry(new t.CatmullRomCurve3([...Array(73)].map((_, k) => new t.Vector3(Math.cos(k / 12 * Math.PI * 2) * 0.09, k / 72 * tall, Math.sin(k / 12 * Math.PI * 2) * 0.09))), 140, 0.022, 6);
      const red = m({ color: '#d8262f', metalness: 0.6, roughness: 0.3 });
      axles.forEach(a => [1, -1].forEach(k => { const q = add(coil, red, a * L, wr, k * Math.min(half * 0.7, wz * 0.6)); q.userData.ax = a * L; q.userData.tall = tall; springs.push(q); }));
    }
    axles.forEach(a => { const rod = add(new t.CylinderGeometry(wr * 0.09, wr * 0.09, W * 0.86, 16), black, a * L, wr, 0); rod.rotation.x = Math.PI / 2; add(new t.SphereGeometry(wr * 0.22, 16, 12), black, a * L, wr, 0); });
    add(new t.CylinderGeometry(wr * 0.07, wr * 0.07, (axles[0] - axles[axles.length - 1]) * L, 12), chrome, (axles[0] + axles[axles.length - 1]) * L / 2, wr, 0).rotation.z = Math.PI / 2;
    const wheels = [], tw2 = wr * 0.62, spokes = 5 + (i % 6), rimMat = rnd(i + 22) < 0.25 ? black : chrome;
    const tyre = new t.LatheGeometry([[wr * 0.64, -tw2 / 2], [wr * 0.9, -tw2 / 2], [wr, -tw2 * 0.3], [wr, tw2 * 0.3], [wr * 0.9, tw2 / 2], [wr * 0.64, tw2 / 2]].map(p => new t.Vector2(...p)), 40);
    axles.forEach(a => [1, -1].forEach(side => {
      const w = new t.Group(), part = (geo, mat, z) => { const q = new t.Mesh(geo, mat); q.position.z = z || 0; w.add(q); return q; };
      part(tyre, rubber).rotation.x = Math.PI / 2;
      part(new t.CylinderGeometry(wr * 0.64, wr * 0.64, tw2 * 0.55, 32), black).rotation.x = Math.PI / 2;
      part(new t.TorusGeometry(wr * 0.6, wr * 0.045, 10, 40), rimMat, side * tw2 * 0.42);
      for (let k = 0; k < spokes; k++) { const an = k / spokes * Math.PI * 2, q = part(new t.BoxGeometry(wr * 0.55, wr * (spokes > 7 ? 0.08 : 0.13), 0.03), rimMat, side * tw2 * 0.36); q.position.x = Math.cos(an) * wr * 0.33; q.position.y = Math.sin(an) * wr * 0.33; q.rotation.z = an; }
      part(new t.CylinderGeometry(wr * 0.15, wr * 0.15, 0.06, 20), rimMat, side * tw2 * 0.45).rotation.x = Math.PI / 2;
      w.position.set(a * L, wr, side * (track !== null ? track : W / 2 * taper(a + 0.5) - tw2 * 0.34)); g.add(w); w.userData = { front: a > 0, side }; wheels.push(w);
    }));
    g.userData.springs = springs; g.userData.wheels = wheels; g.userData.shell = shell; g.userData.lamps = { head: [lamp], tail: [tail], left: [amberL], right: [amberR], reverse: [reverse], under: [under] };
    return { group: g, spec: s };
  }
  // The nearest spot, stepping back from the middle, where a new car touches nothing
  function freeDepth(size) {
    const used = state.objs3D.filter(q => !q.hide && !q.set && q.kind !== 'light').map(q => { q.root.updateMatrixWorld(true); return new (T().Box3)().setFromObject(q.root); });
    for (let z = 0; z > -60; z -= 0.5) if (!used.some(b => b.max.x > -size.x / 2 - 0.2 && b.min.x < size.x / 2 + 0.2 && b.max.z > z - size.z / 2 - 0.2 && b.min.z < z + size.z / 2 + 0.2)) return z;
    return 0;
  }
  function add(i, x, ry) {
    const { group, spec: s } = build(i), size = new (T().Box3)().setFromObject(group).getSize(new (T().Vector3)()), u = api.unit();
    const e = api.make(s.name, 'model', group, { s: Math.max(size.x, size.y, size.z) });
    e.car = s; e.wheels = group.userData.wheels; e.shell = group.userData.shell; e.springs = group.userData.springs; e.lamps = group.userData.lamps; e.beams = group.userData.beams; e.lights = { head: false, left: false, right: false, hazard: false, under: false, colour: '#00d0ff' }; e.ry = ry || 0; e.px = (x || 0) / u.x; if (x === undefined) e.pz = freeDepth(size) / u.z; e.py = (FLOOR + size.y / 2) / u.y;
    api.add(e); api.changed();
    return e;
  }

  /* ---------------------------------------------------------------- LIGHTS */
  // braking and reversing come from the driving; the rest are the switches
  function lamps(e, f, braking, backing) {
    if (!e.lamps) return;
    const l = e.lights, blink = Math.floor(f / Math.max(1, state.anim.fps / 3)) % 2 === 0, set = (list, colour, on, power) => list.forEach(mt => { mt.emissive.set(on ? colour : '#000000'); mt.emissiveIntensity = on ? power : 0; });
    set(e.lamps.head, '#fff2c0', l.head, 2.4); set(e.lamps.tail, '#ff0818', l.head || braking, braking ? 3 : 0.9);
    set(e.lamps.left, '#ff9a10', (l.left || l.hazard) && blink, 2.6); set(e.lamps.right, '#ff9a10', (l.right || l.hazard) && blink, 2.6);
    set(e.lamps.reverse, '#ffffff', backing, 2); set(e.lamps.under, l.colour, l.under, 2.5);
    e.beams.forEach(b => { b.visible = l.head; b.intensity = l.head ? 40 : 0; });
  }
  const cars = () => state.objs3D.filter(e => e.car && !e.hide);
  function light(e, change) { Object.assign(e.lights, change); lamps(e, state.anim.frame); api.render(); }

  /* ---------------------------------------------------------------- DRIVING */
  // grip, rolling drag, how much it throws up, colour
  const GROUND = { Asphalt: [1, 0.015, 0.05, '#46474b'], Dirt: [0.62, 0.05, 1, '#7a5a3a'], Sand: [0.45, 0.16, 1.6, '#d9bd82'], Mud: [0.35, 0.12, 1.2, '#4a3526'], Snow: [0.28, 0.04, 1.3, '#eef2f7'] };
  const DRIVES = { 'Rear wheels': [0, 1], 'Front wheels': [1, 0], 'All four (4WD)': [0.5, 0.5] };
  function drive(o) {
    if (!api.ready()) return null;
    api.play(false); clear(true); api.tool('animate');
    state.objs3D.filter(q => q.car && q.crashCar).forEach(q => { q.hide = true; });
    const t = T(), fps = state.anim.fps, frames = Math.max(state.anim.frames, Math.round(fps * 6)); state.anim.frames = frames;
    const [grip, drag, dust, colour] = GROUND[o.ground] || GROUND.Dirt, share = DRIVES[o.wheels] || DRIVES['Rear wheels'];
    const car = add(o.model, -8, 0); car.crashCar = true; car.lights.head = !!o.lights; api.render();
    const C = bodyOf(car), others = state.objs3D.filter(e => e !== car && !e.hide && !e.set && e.kind !== 'light').map(bodyOf);
    const S = others.map(b => ({ b, x: b.c.x, y: b.c.y, z: b.c.z, vx: 0, vy: 0, vz: 0, w: 0, rz: 0, spin: 0, hit: false, heavy: b.mass > 700 }));
    const L = car.car.L, W = car.car.W, wr = car.car.wr, base = L * 0.64, track = [], dirt = [], tele = { ground: o.ground, wheels: o.wheels, top: 0, slip: 0, hit: null, thrown: 0, braked: false };
    let x = C.c.x, z = C.c.z, yaw = 0, v = 0, spin = 0, pitch = 0, roll = 0, seed = 1;
    const ride = car.car.ride, sus = { h: ride ? -0.08 : 0, hv: 0, p: 0, pv: 0, r: 0, rv: 0 };
    if (ride) tele.ride = ride.note;
    for (let f = 0; f < frames; f++) {
      let braking = false, slipNow = 0;
      for (let k = 0; k < 4; k++) {
        const dt = 1 / fps / 4, time = f / fps + k * dt, brakeNow = o.brake && time > frames / fps * 0.62;
        // How hard each end pushes against how hard it can grip
        const want = brakeNow ? 0 : o.throttle / 100 * 9, loadRear = 0.5 + Math.max(-0.15, Math.min(0.15, want * 0.012)), limit = [grip * 9.81 * (1 - loadRear), grip * 9.81 * loadRear];
        let push = 0, slip = 0; [0, 1].forEach(a => { const ask = want * share[a]; push += Math.min(ask, limit[a]); slip += Math.max(0, ask - limit[a]); });
        let accel = push - (v > 0 ? drag * 9.81 + v * v * 0.0025 : 0) - (brakeNow ? grip * 9.81 : 0);
        // Never into a child
        const fx = Math.cos(yaw), fz = -Math.sin(yaw);
        const kid = others.find(b => child(b.e) && (() => { const dx = b.c.x - x, dz = b.c.z - z, ahead = dx * fx + dz * fz, side = Math.abs(dz * fx - dx * fz); return ahead > 0 && side < W / 2 + 0.6 && ahead - L / 2 - 0.8 < v * v / (2 * grip * 9.81) + 0.5; })());
        if (kid) { accel = -Math.max(grip * 9.81, v * v); tele.braked = true; slip = 0; }
        braking = braking || brakeNow || !!kid;
        const was = v; v = Math.max(0, v + accel * dt);
        // Sliding: a turn asking for more than the ground gives runs wide
        const steer = o.steer / 100 * 0.55, turn = v / base * Math.tan(steer), most = grip * 9.81 / Math.max(1, v), yawRate = Math.max(-most, Math.min(most, turn)) + (share[1] === 1 ? Math.sign(steer) * slip * 0.06 : 0);
        yaw += yawRate * dt; x += Math.cos(yaw) * v * dt; z -= Math.sin(yaw) * v * dt;
        spin += (v + slip * 1.6) * dt / wr; slipNow = Math.max(slipNow, slip + Math.max(0, Math.abs(turn) - most) * v * 0.3 + (brakeNow && v > 1 ? 2 : 0));
        if (ride) {
          // the body is a weight on springs: it overshoots, and settles as fast as its dampers allow
          const k = (2 * Math.PI * ride.hz) ** 2, d = 2 * ride.damp * 2 * Math.PI * ride.hz, rough = (o.ground === 'Asphalt' ? 0.25 : 1) * Math.min(1, v / 5) * 2.2, bump = (Math.sin(time * 21.7) + Math.sin(time * 34.3 + 1)) * rough;
          sus.hv += (bump - k * sus.h - d * sus.hv) * dt; sus.h += sus.hv * dt;
          const wantP = Math.max(-0.12, Math.min(0.12, (v - was) / dt * 0.008 * ride.lean)), wantR = Math.max(-0.16, Math.min(0.16, yawRate * v * 0.009 * ride.lean + Math.sin(time * 13) * rough * 0.008 * ride.lean));
          sus.pv += (k * (wantP - sus.p) - d * sus.pv) * dt; sus.p += sus.pv * dt; sus.rv += (k * (wantR - sus.r) - d * sus.rv) * dt; sus.r += sus.rv * dt;
          pitch = Math.max(-0.14, Math.min(0.14, sus.p)); roll = Math.max(-0.2, Math.min(0.2, sus.r));
        } else {
  pitch += (Math.max(-0.07, Math.min(0.07, (v - was) / dt * 0.007)) - pitch) * 0.12; roll += (Math.max(-0.09, Math.min(0.09, yawRate * v * 0.008)) - roll) * 0.1;
        }
        S.forEach(q => {
          const b = q.b; if (child(b.e)) return;
          const dx = q.x - x, dz = q.z - z, c = Math.cos(yaw), s2 = Math.sin(yaw), ahead = dx * c - dz * s2, side = dx * s2 + dz * c;
          if (v > 0.5 && Math.abs(ahead) < L / 2 + b.size.x / 2 && Math.abs(side) < W / 2 + b.size.z / 2 && (!q.hit || Math.hypot(q.vx, q.vz) < v * 0.8)) {
            const C2 = C.mass, m = b.mass; if (!q.hit) { q.hit = true; tele.thrown++; if (tele.hit === null) tele.hit = f; }
            const give = C2 / (C2 + m); q.vx = c * v * 1.2 * give - s2 * Math.sign(side) * v * 0.2; q.vz = -s2 * v * 1.2 * give - c * Math.sign(side) * v * 0.2; q.vy = q.heavy ? 0 : v * 0.14; q.w = q.heavy ? 0 : -(1 + v * 0.2); v *= Math.max(0.3, 1 - m / (C2 + m));
          }
          if (q.hit) {
            q.vy -= 9.81 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rz += q.w * dt;
            const lie = Math.abs(Math.sin(q.rz)), floor = FLOOR + (b.size.y * (1 - lie) + Math.min(b.size.x, b.size.z) * lie) / 2;
            if (q.y < floor) { q.y = floor; q.vy = 0; const k2 = Math.max(0, 1 - dt * (3 + drag * 20)); q.vx *= k2; q.vz *= k2; q.w *= 0.9; }
          }
        });
      }
      // Grit thrown from the wheels that drive
      const n = Math.min(26, Math.round(dust * (v * 0.5 + slipNow * 5)));
      for (let i = 0; i < n && dirt.length < 2600; i++) {
        const end = share[1] && (!share[0] || i % 2) ? -1 : 1, side = i % 4 < 2 ? -1 : 1, r = (k) => rnd(seed++ * 1.37 + k), c = Math.cos(yaw), s2 = Math.sin(yaw), ax = end * base / 2 - 0.2, az = side * W * 0.45, back = v * 0.25 + slipNow * 0.9;
        dirt.push({ f, p: [x + c * ax + s2 * az, FLOOR + 0.05, z - s2 * ax + c * az], v: [-c * back * (0.4 + r(1)) + (r(2) - 0.5) * 1.6, 0.6 + r(3) * (1 + back * 0.4), s2 * back * (0.4 + r(4)) + (r(5) - 0.5) * 1.6] });
      }
      tele.top = Math.max(tele.top, v * 3.6); tele.slip = Math.max(tele.slip, slipNow);
      track.push({ car: { x, z, yaw, pitch, roll, spin, steer: o.steer / 100 * 0.55, braking, bounce: ride ? Math.max(-ride.lift * 0.7, Math.min(0.25, sus.h)) : Math.sin(f * 1.9) * 0.012 * Math.min(1, v / 6) * (o.ground === 'Asphalt' ? 0.2 : 1) }, rest: S.map(q => q.hit ? { x: q.x, y: q.y, z: q.z, rz: q.rz } : null) });
    }
    // Each grain is followed once: it falls, and stops against anyone and anything in the way
    const boxes = others.map(b => new t.Box3().setFromObject(b.e.root));
    dirt.forEach(d => {
      const path = [], p = d.p.slice(), u = d.v.slice(), pt = new t.Vector3();
      for (let i = 0; i < Math.round(fps * 1.6); i++) {
        u[1] -= 9.81 / fps; const next = [p[0] + u[0] / fps, p[1] + u[1] / fps, p[2] + u[2] / fps];
        if (boxes.some(bx => bx.containsPoint(pt.fromArray(next)))) { u[0] *= -0.25; u[2] *= -0.25; u[1] = Math.min(0, u[1]); } else { p[0] = next[0]; p[1] = next[1]; p[2] = next[2]; }
        if (p[1] <= FLOOR + 0.015) { p[1] = FLOOR + 0.015; path.push(...p); break; }
        path.push(...p);
      }
      d.path = path;
    });
    sim = { car: C, bodies: others, track, tele, drive: true, dirt, meshes: [], crush: [] };
    // The ground, the two ruts and the grit
    const fx = new t.Group(), plane = new t.Mesh(new t.PlaneGeometry(80, 50), new t.MeshStandardMaterial({ color: colour, roughness: 1 })); plane.rotation.x = -Math.PI / 2; plane.position.y = FLOOR + 0.004; plane.receiveShadow = true; plane.userData = { decal: true }; fx.add(plane);
    const ruts = [-1, 1].map(side => { const pos = []; track.forEach((q, i) => { if (!i) return; const a = track[i - 1].car, b = q.car, at = (c, w) => [c.x + Math.sin(c.yaw) * side * (W * 0.45 + w) - Math.cos(c.yaw) * base / 2, FLOOR + 0.008, c.z + Math.cos(c.yaw) * side * (W * 0.45 + w) + Math.sin(c.yaw) * base / 2]; pos.push(...at(a, -0.12), ...at(b, -0.12), ...at(a, 0.12), ...at(a, 0.12), ...at(b, -0.12), ...at(b, 0.12)); });
      const geo = new t.BufferGeometry(); geo.setAttribute('position', new t.Float32BufferAttribute(pos, 3)); const m = new t.Mesh(geo, new t.MeshBasicMaterial({ color: new t.Color(colour).multiplyScalar(0.45), side: t.DoubleSide })); m.userData = { decal: true }; m.frustumCulled = false; fx.add(m); return m; });
    const pgeo = new t.BufferGeometry(); pgeo.setAttribute('position', new t.BufferAttribute(new Float32Array(dirt.length * 3), 3));
    const grains = new t.Points(pgeo, new t.PointsMaterial({ color: new t.Color(colour).multiplyScalar(o.ground === 'Snow' ? 1 : 0.62), size: 0.11 })); grains.frustumCulled = false; fx.add(grains);
    fx.userData = { ruts, grains }; api.scene().add(fx); sim.fx = fx;
    api.render(); api.changed(); api.play(true);
    api.toast(tele.braked ? 'The car brakes. Cars never hit children.' : 'Driving on ' + o.ground.toLowerCase() + '.');
    return tele;
  }
  function seekDrive(f) {
    const u = api.unit(), now = sim.track[f], C = sim.car, c = now.car, t = T(), e = C.e;
    e.px = c.x / u.x; e.pz = c.z / u.z; e.ry = c.yaw * 180 / Math.PI;
    if (e.shell) { e.shell.rotation.set(c.roll, 0, c.pitch); e.shell.position.y = c.bounce; }
    (e.springs || []).forEach(q => { q.scale.y = Math.max(0.25, (q.userData.tall + c.bounce + q.userData.ax * c.pitch) / q.userData.tall); });
    (e.wheels || []).forEach(w => { w.rotation.set(0, w.userData.front ? c.steer : 0, -c.spin); });
    lamps(e, f, c.braking);
    sim.bodies.forEach((b, i) => {
      const q = now.rest[i]; if (!q) { Object.assign(b.e, b.start); return; }
      const off = b.off.clone().applyAxisAngle(new t.Vector3(0, 0, 1), q.rz);
      b.e.px = (q.x - off.x) / u.x; b.e.py = (q.y - off.y) / u.y; b.e.pz = (q.z - off.z) / u.z; b.e.rz = b.start.rz + q.rz * 180 / Math.PI;
    });
    const P = sim.fx.userData.grains.geometry.attributes.position;
    sim.dirt.forEach((d, i) => { const age = f - d.f, n = d.path.length / 3; if (age < 0) { P.setXYZ(i, 0, -50, 0); return; } const k = Math.min(n - 1, age) * 3; P.setXYZ(i, d.path[k], d.path[k + 1], d.path[k + 2]); });
    P.needsUpdate = true;
    sim.fx.userData.ruts.forEach(m => m.geometry.setDrawRange(0, f * 6));
    state.obj3DDirty = true;
  }

  /* ---------------------------------------------------------------- THE CRASH */
  let sim = null;
  const child = (e) => !e.creature && (e.kid || (e.head && e.head.seed === 5.6) || (e.body && e.body.tall <= -0.9) || /^(child|kid|baby)/i.test(e.name || ''));
  const MOVES = ['px', 'py', 'pz', 'rz', 'ry'];
  function bodyOf(e) {
    const t = T(); e.root.updateMatrixWorld(true);
    const b = new t.Box3().setFromObject(e.root), c = b.getCenter(new t.Vector3()), s = b.getSize(new t.Vector3()), p = e.root.position;
    const marks = {}; MOVES.forEach(k => { const t2 = state.anim.keys[e.id + '|' + k]; if (t2) marks[k] = t2.map(x => ({ ...x })); });
    return { e, c, marks, size: s, off: c.clone().sub(p), start: { px: e.px, py: e.py, pz: e.pz, rz: e.rz, ry: e.ry }, mass: e.car ? e.car.mass : e.head ? 75 : Math.max(2, Math.min(400, s.x * s.y * s.z * 120)) };
  }
  function clear(keep) {
    if (!sim) return;
    sim.bodies.concat(sim.car).forEach(b => { Object.assign(b.e, b.start); MOVES.forEach(k => { const id = b.e.id + '|' + k; if (b.marks[k]) state.anim.keys[id] = b.marks[k]; else delete state.anim.keys[id]; }); });
    sim.meshes.forEach(([m, rest]) => { m.geometry.attributes.position.array.set(rest); m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); });
    if (sim.debris) { sim.debris.removeFromParent(); sim.debris.children.forEach(m => m.geometry.dispose()); }
    if (sim.fx) { sim.fx.removeFromParent(); sim.fx.children.forEach(m => m.geometry.dispose()); const e = sim.car.e; if (e.shell) { e.shell.rotation.set(0, 0, 0); e.shell.position.y = 0; } }
    sim = null; if (!keep) { api.render(); api.changed(); }
  }
  // o: speed in km/h; into: 'all', 'car' or 'wall'; model: which car
  function crash(o) {
    if (!api.ready()) return null;
    api.play(false); clear(true); api.tool('animate');
    state.objs3D.filter(q => q.car && q.crashCar).forEach(q => { q.hide = true; });
    const fps = state.anim.fps, frames = Math.max(state.anim.frames, Math.round(fps * 5)); state.anim.frames = frames;
    const car = add(o.model, -7, 0); car.crashCar = true;
    if (o.into !== 'all') { const other = o.into === 'car' ? add((o.model + 137) % COUNT, 2.6, 180) : wall(2.6); other.crashCar = true; }
    api.render();
    const C = bodyOf(car), others = state.objs3D.filter(e => e !== car && !e.hide && !e.set && e.kind !== 'light').map(bodyOf);
    const v0 = o.speed / 3.6, front = C.c.x + C.size.x / 2, lane = C.size.z / 2, inLane = (b) => Math.abs(b.c.z - C.c.z) < lane + b.size.z / 2;
    // A child in the lane: the car stops half a metre short, whatever speed was asked for
    const kids = others.filter(b => child(b.e) && inLane(b) && b.c.x > C.c.x), stopAt = kids.length ? Math.min(...kids.map(b => b.c.x - b.size.x / 2)) - 0.5 - front : Infinity, brake = stopAt < Infinity ? v0 * v0 / (2 * Math.max(0.3, stopAt)) : 0;
    const M = { x: C.c.x, y: 0, z: C.c.z, vx: v0, vy: 0, w: 0, rz: 0, ry: 0 }, S = others.map(b => ({ b, x: b.c.x, y: b.c.y, z: b.c.z, vx: 0, vy: 0, vz: 0, w: 0, rz: 0, spin: 0, hit: false, heavy: b.mass > 700 || b.e.wall }));
    const track = [], crush = [], tele = { speed: o.speed, hit: null, peakG: 0, energy: 0, crush: 0, thrown: 0, braked: kids.length > 0 };
    let damage = 0, t0 = 0.4;
    for (let f = 0; f < frames; f++) {
      for (let k = 0; k < 6; k++) {
        const dt = 1 / fps / 6, time = f / fps + k * dt;
        if (time < t0) continue;
        const was = M.vx;
        M.vx = Math.max(0, M.vx - (brake || (damage ? 9 : 0)) * dt);
        M.x += M.vx * dt;
        S.forEach(q => {
          const b = q.b;
          if (child(b.e)) return;
          if (!q.hit && M.vx > 0.3 && inLane(b) && b.c.x > C.c.x && M.x + C.size.x / 2 >= q.x - b.size.x / 2) {
            q.hit = true; const solid = b.e.wall, m = solid ? 1e9 : b.mass, v = M.vx;
            M.vx = solid ? 0 : v * (C.mass - 0.15 * m) / (C.mass + m); M.vx = Math.max(0, M.vx);
            if (!solid) { q.vx = v * 1.25 * C.mass / (C.mass + m); q.vy = q.heavy ? v * 0.04 : v * (0.12 + 0.18 * rnd(q.x * 7)); q.vz = (q.z - M.z) * v * 0.18; q.w = q.heavy ? 0 : -(1.5 + v * 0.22); q.spin = (rnd(q.x * 3 + 1) - 0.5) * v * 0.3; tele.thrown++; }
            const lost = v - M.vx, g = lost / 0.09 / 9.81; damage = Math.min(1, damage + (lost / 18) * (solid ? 1.2 : Math.min(1, m / 900 + 0.12)));
            tele.peakG = Math.max(tele.peakG, g); tele.energy += 0.5 * C.mass * Math.max(0, v * v - M.vx * M.vx) / 1000;
            if (tele.hit === null) tele.hit = f;
            if (solid) M.x = q.x - b.size.x / 2 - C.size.x / 2;
          }
          if (q.hit && !b.e.wall) {
            q.vy -= 9.81 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rz += q.w * dt; q.spin *= 0.995;
            // Lying flat, a thing rests on its thinner side
            const lie = Math.abs(Math.sin(q.rz)), floor = FLOOR + (b.size.y * (1 - lie) + Math.min(b.size.x, b.size.z) * lie) / 2;
            if (q.y < floor) { q.y = floor; q.vy = Math.abs(q.vy) > 1.2 ? -q.vy * 0.3 : 0; const k2 = Math.max(0, 1 - dt * (q.heavy ? 3 : 5)); q.vx *= k2; q.vz *= k2; if (!q.vy) { q.w *= 0.85; if (!q.heavy) q.rz += (Math.round(q.rz / (Math.PI / 2)) * (Math.PI / 2) - q.rz) * 0.12; } }
          }
        });
        // Thrown things push each other apart and never settle one inside another
        for (let a = 0; a < S.length; a++) for (let c = a + 1; c < S.length; c++) {
          const p = S[a], q = S[c]; if (!(p.hit || q.hit) || p.b.e.wall || q.b.e.wall || child(p.b.e) || child(q.b.e)) continue;
          const need = (Math.min(p.b.size.x, p.b.size.z) + Math.min(q.b.size.x, q.b.size.z)) * 0.45, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
          if (d >= need || Math.abs(p.y - q.y) > (p.b.size.y + q.b.size.y) / 2) continue;
          const nx = d > 1e-3 ? dx / d : 1, nz = d > 1e-3 ? dz / d : 0, push = (need - d) * 0.5;
          [[p, -1], [q, 1]].forEach(([o2, k]) => { if (o2.hit) { o2.x += nx * push * k; o2.z += nz * push * k; } });
        }
      }
      track.push({ car: { x: M.x, vx: M.vx }, rest: S.map(q => q.hit && !q.b.e.wall ? { x: q.x, y: q.y, z: q.z, rz: q.rz, spin: q.spin } : null) });
      crush.push(damage);
    }
    tele.crush = Math.round(damage * C.size.x * 0.22 * 100);
    sim = { car: C, bodies: S.map(q => q.b), track, crush, tele, meshes: [], shown: -1, hurt: [] };
    // The points that can bend, remembered as they were
    [car, ...state.objs3D.filter(e => e.car && e !== car && e.crashCar && !e.hide)].forEach(e => e.root.traverse(m => { if (m.isMesh && m.userData.soft) sim.meshes.push([m, m.geometry.attributes.position.array.slice(), e]); }));
    if (tele.hit !== null) sim.debris = shards(C, v0);
    api.render(); api.changed();
    if (tele.hit !== null && api.shake) api.shake({ f: tele.hit, power: Math.min(1, v0 / 25) });
    api.play(true);
    api.toast(tele.braked ? 'The car brakes and stops. Cars never hit children.' : tele.hit === null ? 'Nothing was in the way.' : 'Impact at ' + o.speed + ' km/h.');
    return tele;
  }
  function wall(x) {
    const t = T(), g = new t.Group(), m = new t.MeshStandardMaterial({ color: '#a7a29a', roughness: 0.95 });
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { const b = new t.Mesh(new t.BoxGeometry(0.6, 0.27, 0.48), m); b.position.set(0, 0.14 + r * 0.29, (c - 3) * 0.5 + (r % 2) * 0.25); g.add(b); }
    const size = new t.Box3().setFromObject(g).getSize(new t.Vector3()), u = api.unit(), e = api.make('Brick wall', 'model', g, { s: Math.max(size.x, size.y, size.z) });
    e.wall = true; e.px = x / u.x; e.py = (FLOOR + size.y / 2) / u.y; api.add(e); return e;
  }
  function shards(C, v) {
    const t = T(), g = new t.Group(), mats = ['#bfe4ff', '#d6dae0', '#222326'].map((c, i) => new t.MeshStandardMaterial({ color: c, roughness: 0.2, metalness: i ? 0.8 : 0.2 }));
    for (let i = 0; i < 160; i++) { const m = new t.Mesh(new t.TetrahedronGeometry(0.015 + rnd(i) * 0.05), mats[i % 3]); m.userData = { decal: true, v: [(rnd(i + 1) - 0.25) * v * 0.45, rnd(i + 2) * v * 0.22 + 0.5, (rnd(i + 3) - 0.5) * v * 0.3], z: (rnd(i + 4) - 0.5) * C.size.z, y: rnd(i + 5) * C.size.y * 0.7 }; m.visible = false; g.add(m); }
    api.scene().add(g); return g;
  }
  // Puts everything where it is at frame f
  function seek(f) {
    cars().forEach(e => { if (!sim || e !== sim.car.e) lamps(e, Math.round(f)); });
    if (!sim) return;
    f = Math.max(0, Math.min(sim.track.length - 1, Math.round(f)));
    if (sim.drive) { seekDrive(f); return; }
    lamps(sim.car.e, f, sim.tele.hit !== null && f >= sim.tele.hit);
    const u = api.unit(), now = sim.track[f], C = sim.car, hit = sim.tele.hit, t = T();
    C.e.px = (now.car.x - C.off.x) / u.x;
    const roll = (now.car.x - C.c.x) / C.e.car.wr; (C.e.wheels || []).forEach(w => { w.rotation.z = -roll; });
    sim.bodies.forEach((b, i) => {
      const q = now.rest[i];
      if (!q) { Object.assign(b.e, b.start); return; }
      // Turned about its own middle, not the point it is placed by
      const off = b.off.clone().applyAxisAngle(new t.Vector3(0, 0, 1), q.rz);
      b.e.px = (q.x - off.x) / u.x; b.e.py = (q.y - off.y) / u.y; b.e.pz = (q.z - off.z) / u.z; b.e.rz = b.start.rz + q.rz * 180 / Math.PI; b.e.ry = b.start.ry + q.spin * 57 * Math.min(1, (f - hit) / 20);
    });
    const d = sim.crush[f], grow = hit === null ? 0 : Math.min(1, Math.max(0, (f - hit) / 4));
    if (sim.shown !== Math.round(d * grow * 100)) {
      sim.shown = Math.round(d * grow * 100);
      sim.meshes.forEach(([m, rest, e]) => {
        const P = m.geometry.attributes.position, A = P.array, L = e.car.L, reach = L * 0.34, amount = d * grow;
        for (let k = 0; k < A.length; k += 3) {
          const x = rest[k] + m.position.x, y = rest[k + 1], z = rest[k + 2], near = Math.max(0, 1 - (L / 2 - x) / reach), n = Math.sin(x * 17 + y * 23) * Math.sin(z * 19 + x * 11);
          A[k] = rest[k] - amount * near * near * L * 0.22 * (1 + 0.5 * n);
          A[k + 1] = y + amount * near * (0.14 * n + 0.1 * Math.sin((L / 2 - x) * 9) * near);
          A[k + 2] = z * (1 + amount * near * 0.14) + amount * near * 0.09 * Math.sin(x * 29 + y * 31);
        }
        P.needsUpdate = true; m.geometry.computeVertexNormals();
      });
    }
    if (sim.debris) {
      const age = (f - hit) / state.anim.fps, x0 = sim.track[hit].car.x + C.size.x / 2;
      sim.debris.children.forEach(m => {
        m.visible = f >= hit; if (!m.visible) return;
        const { v, z, y } = m.userData, land = (v[1] + Math.sqrt(v[1] * v[1] + 2 * 9.81 * (y + 0.1))) / 9.81, s = Math.min(age, land);
        m.position.set(x0 + v[0] * s, Math.max(FLOOR + 0.02, FLOOR + 0.1 + y + v[1] * s - 4.9 * s * s), C.c.z + z + v[2] * s); m.rotation.set(s * v[0] * 3, s * v[2] * 4, s * v[1] * 2);
      });
    }
    state.obj3DDirty = true;
  }

  /* ---------------------------------------------------------------- THE BOX */
  const box = dialog('carsDialog', COUNT + ' cars and crashes'), out = el('dl', 'elreadout');
  const select = (label, list) => { const l = el('label', 'fld', label), s = el('select', 'field'); list.forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.append(o); }); l.append(s); return [l, s]; };
  const [sl, style] = select('Kind of car', STYLES.map((s, i) => [i, s[0]]).concat([[STYLES.length, 'Goofy']])), [ml, model] = select('Which one', []), [il, into] = select('Crash into', [['all', 'Whatever is in the scene'], ['wall', 'A brick wall'], ['car', 'Another car']]);
  const fill = () => { model.replaceChildren(...[...Array(20)].map((_, k) => { const o = el('option', '', nameOf(+style.value * 20 + k)); o.value = +style.value * 20 + k; return o; })); };
  style.addEventListener('change', fill); fill();
  const speed = el('input'), spl = el('label', 'fld', 'Speed: 60 km/h'); speed.type = 'range'; speed.min = 10; speed.max = 160; speed.value = 60; speed.setAttribute('aria-label', 'Speed'); speed.addEventListener('input', () => { spl.firstChild.textContent = 'Speed: ' + speed.value + ' km/h'; }); spl.append(speed);
  const report = (r) => { out.textContent = ''; if (!r) return; [['Speed', r.speed + ' km/h'], ['Impact', r.hit === null ? 'none' : (r.hit / state.anim.fps).toFixed(2) + ' s'], ['Peak force', r.peakG.toFixed(1) + ' g'], ['Energy lost', Math.round(r.energy) + ' kJ'], ['Front crushed', r.crush + ' cm'], ['Things thrown', String(r.thrown)]].forEach(([k, v]) => out.append(el('dt', '', k), el('dd', '', v))); };
  const grid = el('div', 'grid2'); grid.append(sl, ml, il, spl);
  const section = (title, ...kids) => { const d = el('details', 'sec'), sum = el('summary'), b = el('div', 'sec-body stack'); sum.append(el('h3', '', title)); b.append(...kids); d.append(sum, b); return d; };
  const slider = (label, min, max, value) => { const l = el('label', 'fld', label), r = el('input'); r.type = 'range'; r.min = min; r.max = max; r.value = value; r.setAttribute('aria-label', label); l.append(r); return [l, r]; };
  const [gl, ground] = select('Ground', Object.keys(GROUND).map(k => [k, k])), [wl2, driven] = select('Driven wheels', Object.keys(DRIVES).map(k => [k, k])), [thl, throttle] = slider('Throttle', 0, 100, 70), [stl, steering] = slider('Steering, left or right', -100, 100, 0);
  ground.value = 'Dirt';
  const check = (label) => { const l = el('label', 'row'), c = el('input'); c.type = 'checkbox'; l.append(c, el('span', '', label)); return [l, c]; };
  const [bl, brake] = check('Brake near the end'), [hl, night] = check('Headlights on');
  const driveGrid = el('div', 'grid2'); driveGrid.append(gl, wl2, thl, stl);
  // Switches act on the car picked in the list, or else the newest one
  const target = () => { const list = cars(), e = list.find(q => q.id === state.sel3D) || list[list.length - 1]; if (!e) api.toast('Add a car first.'); return e; };
  const switches = el('div', 'grid2');
  [['head', 'Headlights'], ['left', 'Left signal'], ['right', 'Right signal'], ['hazard', 'Hazards'], ['under', 'Underglow']].forEach(([k, name]) => switches.append(button(name, () => { const e = target(); if (e) { light(e, { [k]: !e.lights[k] }); api.toast(name + (e.lights[k] ? ' on' : ' off')); } }, 'btn block')));
  const tint = el('input'); tint.type = 'color'; tint.value = '#00d0ff'; tint.setAttribute('aria-label', 'Underglow colour'); tint.addEventListener('input', () => { const e = target(); if (e) light(e, { colour: tint.value, under: true }); });
  switches.append(tint);
  box.body.append(grid, button('Crash it', () => { const r = crash({ model: +model.value, speed: +speed.value, into: into.value }); report(r); box.d.close(); }, 'btn primary block'),
    button('Just add this car', () => { if (api.ready()) { add(+model.value); box.d.close(); } }, 'btn block'),
    button('Surprise me', () => { style.value = Math.floor(Math.random() * (STYLES.length + 1)); fill(); model.value = +style.value * 20 + Math.floor(Math.random() * 20); }, 'btn block'),
    button('Undo', () => { clear(); out.textContent = ''; }, 'btn block'),
    section('Drive it', driveGrid, bl, hl, button('Drive', () => { const r = drive({ model: +model.value, ground: ground.value, wheels: driven.value, throttle: +throttle.value, steer: -steering.value, brake: brake.checked, lights: night.checked }); if (r) { out.textContent = ''; [['Top speed', Math.round(r.top) + ' km/h'], ['Wheel slip', r.slip.toFixed(1)], ['Things thrown', String(r.thrown)]].forEach(([k, v]) => out.append(el('dt', '', k), el('dd', '', v))); box.d.close(); } }, 'btn primary block')),
    section('Lights', switches), out, el('p', 'hint', 'Cars are made up, with no real brands. Crashes are a game-style simulation. A car always stops short of a child.'));
  const open = () => { if (!box.d.open) box.d.showModal(); };
  document.getElementById('panel3D').prepend(button('Cars and crashes', open, 'btn primary block'));
  return { open, add, crash, drive, light, GROUND, DRIVES, STYLES: STYLES.map(s => s[0]).concat('Goofy'), GOOFY, RIDE, BASE, seek, clear, build, spec, nameOf, COUNT, get last() { return sim && sim.tele; } };
};
