/* The set for MosaicScope Studio: builds the objects from setdata.js, puts whole worlds together, and lets you
   push things around on the floor. One unit is one metre, so people and furniture fit each other. */
window.StudioSet = function (api) {
  'use strict';
  const { state } = api, D = window.StudioSetData.D, $ = (id) => document.getElementById(id), RAD = Math.PI / 180, TAU = Math.PI * 2, FLOOR = -0.81;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 9.1) * 43758.5453; return s - Math.floor(s); }, three = () => window.ThreeKit.THREE;

  /* ---------------------------------------------------------------- FLOORS, WALLS AND SKIES */
  const sky = (stops, more) => (o) => { const H = 11, W = 34; o.back(W, H, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); stops.forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, h); if (more) more(x, w, h); }); };
  const puffs = (x, w, h, n, c, top) => { for (let i = 0; i < n; i++) { const X = hash(i, 1) * w, Y = h * (top + 0.4 * hash(i, 2)), s = 14 + 26 * hash(i, 3); for (let k = 0; k < 12; k++) { const r = s * (0.5 + hash(i, k + 5)), g = x.createRadialGradient(X + (k - 6) * s * 0.4, Y + s * 0.3 * (hash(k, i) - 0.5), 0, X + (k - 6) * s * 0.4, Y, r); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + '00'); x.fillStyle = g; x.fillRect(X - 400, Y - 100, 800, 200); } } };
  const hills = (x, w, h, list) => list.forEach(([y, c, a], k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 120; i++) x.lineTo(i / 120 * w, h * (y - a * (Math.sin(i * 0.09 + k * 2.1) + 0.5 * Math.sin(i * 0.23 + k)))); x.lineTo(w, h); x.fill(); });
  const starry = (x, w, h, n) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(255,${230 + Math.round(25 * hash(i, 4))},${200 + Math.round(55 * hash(i, 5))},${0.3 + 0.7 * hash(i, 3)})`; const r = 0.6 + 1.5 * hash(i, 6) ** 4; x.beginPath(); x.arc(hash(i, 1) * w, hash(i, 2) * h, r, 0, 7); x.fill(); } };
  const flat = (kind, more) => (o, c) => { o.B(0, -0.06, 0, 11, 0.06, 11, c, kind); if (more) more(o, c); };
  const wall = (o, c, k, w = 5.6, h = 3.6) => { o.B(0, 0, 0, w, h, 0.1, c, k); o.B(0, 0, 0.06, w, 0.11, 0.025, '#f2f0ea', 'g', 0.006); };
  D['Floors, walls and skies'] = {
    'Wooden floor': ['#b98a5a', (o, c) => { for (let i = 0; i < 40; i++) { const x = -4.9 + (i % 40) * 0.25; for (let k = 0; k < 4; k++) { const L = 2.5, z = -3.75 + k * L + (hash(i, 7) - 0.5) * 1.2; o.B(x, -0.05, z, 0.246, 0.05, L - 0.004, o.shade(c, 0.9 + 0.2 * hash(i, k)), 'w'); } } o.B(0, -0.08, 0, 10.2, 0.04, 11, '#3a2a1c', 'm'); }],
    Carpet: ['#8f8f96', flat('f')], 'Tiled floor': ['#dfe3e3', flat('t')], 'Stone floor': ['#9b968c', flat('b')], Tarmac: ['#46484c', flat('p')], Sand: ['#e3c792', flat('p')],
    Snow: ['#f3f7fb', flat('p')], 'Moon ground': ['#9d9a93', flat('p', (o, c) => { for (let i = 0; i < 26; i++) o.K(9 * (hash(i, 1) - 0.5), 0.01, 9 * (hash(i, 2) - 0.5), 0.05 + 0.12 * hash(i, 3) ** 3, c, i); })],
    Grass: ['#5c8f3c', flat('p', (o, c) => { o.G(5.4, 15000, 0.075, c, true); })],
    'Leafy ground': ['#5a4630', flat('p', (o) => { for (let i = 0; i < 1500; i++) o.A(10.6 * (hash(i, 1) - 0.5), 0.006, 10.6 * (hash(i, 2) - 0.5), 360 * hash(i, 3), () => o.V(0.06, 0.04, ['#a8642a', '#c98a35', '#7a4a24', '#6a7a35'][i % 4], hash(i, 4)), 1, -86 + 14 * hash(i, 5)); o.G(5.2, 2600, 0.12, '#5c7f3c', true); })],
    Sea: ['#2f86a0', (o, c) => o.Q(90, 60, (u, v) => { const x = (u - 0.5) * 24, z = (v - 0.5) * 9; return [x, 0.05 * Math.sin(x * 1.3 + z * 0.9) + 0.035 * Math.sin(z * 2.7 - x * 0.5) + 0.015 * Math.sin(x * 4.1 + z * 3.3), z]; }, c, 'u')],
    'Plain wall': ['#e9dfcc', (o, c) => wall(o, c, 'm')], 'Brick room wall': ['#a8553c', (o, c) => wall(o, c, 'b')], 'Panelled wall': ['#5f7f8c', (o, c) => { wall(o, c, 'm'); for (let i = 0; i < 7; i++) { const x = -2.4 + i * 0.8; o.B(x, 0.2, 0.055, 0.62, 0.7, 0.02, c, 'm', 0.006); } o.B(0, 1.02, 0.065, 5.6, 0.06, 0.04, c, 'g', 0.008); }], 'Tiled wall': ['#dcebea', (o, c) => wall(o, c, 't')], 'Metal wall': ['#7a8592', (o, c) => { for (let i = 0; i < 7; i++) { o.B(-2.4 + i * 0.8, 0, 0, 0.78, 3.6, 0.1, c, 's', 0.02); for (let k = 0; k < 8; k++) o.O(-2.4 + i * 0.8 + (k % 2 ? 0.34 : -0.34), 0.15 + Math.floor(k / 2) * 0.8, 0.052, 0.014, 0.014, 0.008, '#c9d0d8', 'M', 8); } o.B(0, 2.3, 0.06, 5.6, 0.05, 0.02, '#8adfff', 'L'); }],
    'Dark curtain': ['#17181c', (o, c) => o.Q(160, 4, (u, v) => [(u - 0.5) * 9, 3.6 * (1 - v), 0.08 * Math.sin(u * 150) + 0.05 * Math.sin(u * 47)], c, 'f')],
    'Blue sky': ['#8fc3ea', sky([[0, '#2f7fd0'], [0.55, '#8fc6ee'], [0.8, '#dceffa'], [1, '#dceffa']], (x, w, h) => { puffs(x, w, h, 9, '#ffffff55', 0.12); hills(x, w, h, [[0.84, '#9fbfb0', 0.02], [0.9, '#7fa884', 0.016]]); })],
    'Sunset sky': ['#f0a060', sky([[0, '#33406f'], [0.35, '#8a5a8a'], [0.62, '#ef8a5a'], [0.82, '#ffd28a'], [1, '#ffe0a8']], (x, w, h) => { puffs(x, w, h, 8, '#ffb08a44', 0.25); const g = x.createRadialGradient(w * 0.6, h * 0.78, 6, w * 0.6, h * 0.78, 150); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.16, '#fff0b0'); g.addColorStop(1, '#ffd28a00'); x.fillStyle = g; x.fillRect(0, 0, w, h); hills(x, w, h, [[0.87, '#a8607a', 0.02], [0.93, '#6a4060', 0.018]]); })],
    'Night sky': ['#1a2548', sky([[0, '#060a1c'], [0.6, '#16234a'], [1, '#34487a']], (x, w, h) => { starry(x, w, h * 0.85, 900); x.fillStyle = '#fbf6df'; x.beginPath(); x.arc(w * 0.66, h * 0.3, 28, 0, 7); x.fill(); x.fillStyle = '#0d1635'; x.beginPath(); x.arc(w * 0.66 + 12, h * 0.3 - 6, 25, 0, 7); x.fill(); hills(x, w, h, [[0.88, '#101a38', 0.025]]); })],
    'Space sky': ['#0a0a18', sky([[0, '#020208'], [1, '#0a0a1c']], (x, w, h) => { [['#5a2a9a55', 0.3, 0.4, 260], ['#1a6a9a55', 0.65, 0.5, 300], ['#9a2a5a44', 0.5, 0.25, 200]].forEach(([c, a, b, r]) => { const g = x.createRadialGradient(w * a, h * b, 0, w * a, h * b, r); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + '00'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); starry(x, w, h, 2200); })],
    'City skyline': ['#9fb4c8', sky([[0, '#5f9fd8'], [0.7, '#cfe4f2'], [1, '#e8eef0']], (x, w, h) => { ['#a8b8c8', '#8498ac', '#64788e'].forEach((c, k) => { let X = 0, i = 0; while (X < w) { const W = 26 + 44 * hash(i, k), H = h * (0.2 + 0.32 * hash(i, k + 9) - k * 0.05); x.fillStyle = c; x.fillRect(X, h - H, W, H); x.fillStyle = 'rgba(255,240,200,0.5)'; for (let a = 5; a < W - 6; a += 9) for (let b = 8; b < H - 6; b += 12) if (hash(a + i * 9, b + k) > 0.45) x.fillRect(X + a, h - H + b, 4, 6); X += W + 3; i++; } }); })],
    'Studio backdrop': ['#c9c4bb', (o, c) => o.Q(4, 40, (u, v) => { const t = v * 9; return [(u - 0.5) * 9, t < 3 ? 4.2 - t : t < 4.9 ? 1.2 - 1.2 * Math.sin((t - 3) / 1.9 * Math.PI / 2) : 0, t < 3 ? -2.6 : t < 4.9 ? -2.6 + 1.2 * (1 - Math.cos((t - 3) / 1.9 * Math.PI / 2)) : -1.4 + (t - 4.9)]; }, c, 'm')]
  };
  const LIST = Object.entries(D).flatMap(([g, l]) => Object.keys(l).map(n => [n, g])), WHERE = new Map(LIST), BIG = 'Floors, walls and skies';
  const back = (n) => WHERE.get(n) === BIG;

  /* ---------------------------------------------------------------- SURFACES: patterns drawn once, used by everything */
  let tex = null;
  function patterns() {
    if (tex) return tex;
    const T = three(), N = 256;
    // h: height of the surface, c: how light it is, both 0 to 1 and repeating
    const wrap = (i) => (i + N) % N, make = (h, c, deep, rough) => {
      const H = new Float32Array(N * N), a = new Uint8Array(N * N * 4), b = new Uint8Array(N * N * 4), r = new Uint8Array(N * N * 4);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = h(x / N, y / N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, k = i * 4, v = clamp(c(x / N, y / N, H[i]), 0, 1) * 255, dx = (H[y * N + wrap(x - 1)] - H[y * N + wrap(x + 1)]) * deep, dy = (H[wrap(y - 1) * N + x] - H[wrap(y + 1) * N + x]) * deep, l = Math.hypot(dx, dy, 1); a[k] = a[k + 1] = a[k + 2] = v; b[k] = (dx / l * 0.5 + 0.5) * 255; b[k + 1] = (dy / l * 0.5 + 0.5) * 255; b[k + 2] = (1 / l * 0.5 + 0.5) * 255; r[k] = r[k + 2] = 0; r[k + 1] = clamp(rough(H[i]), 0, 1) * 255; a[k + 3] = b[k + 3] = r[k + 3] = 255; }
      const mk = (d, srgb) => { const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
      return { map: mk(a, true), normalMap: mk(b), roughnessMap: mk(r) };
    };
    const cell = (x, y, n, s) => { const X = ((Math.floor(x) % n) + n) % n, Y = ((Math.floor(y) % n) + n) % n; return hash(X + s * 17, Y + s * 5); };
    const soft = (x, y, n, s) => { x *= n; y *= n; const u = x - Math.floor(x), v = y - Math.floor(y), a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (cell(x, y, n, s) * (1 - a) + cell(x + 1, y, n, s) * a) * (1 - b) + (cell(x, y + 1, n, s) * (1 - a) + cell(x + 1, y + 1, n, s) * a) * b; };
    const cloud = (x, y, n, s) => soft(x, y, n, s) * 0.5 + soft(x, y, n * 2, s + 1) * 0.27 + soft(x, y, n * 4, s + 2) * 0.15 + soft(x, y, n * 8, s + 3) * 0.08;
    const line = (x, y, a, s) => { const X = x * a, u = X - Math.floor(X), k = u * u * (3 - 2 * u); return cell(X, y, a, s) * (1 - k) + cell(X + 1, y, a, s) * k; };
    // Wood: long grain with rings that bend; bricks: 4 rows in one pattern
    const wood = (x, y) => { const b = cloud(x, y, 2, 3), g = 0.5 + 0.5 * Math.sin((x * 9 + b * 1.6) * TAU); return 0.55 * g + 0.3 * line(x + b * 0.02, 0, 90, 5) + 0.15 * soft(x, y, 4, 8); };
    const brick = (x, y) => { const Y = y * 4, r = Math.floor(Y), X = x * 2 + (r % 2) * 0.5, u = X - Math.floor(X), v = Y - r, e = Math.min(Math.min(u, 1 - u) * 2.6, Math.min(v, 1 - v)); return clamp((e - 0.045) / 0.045, 0, 1) * (0.8 + 0.2 * cloud(x, y, 8, 2)); }, bid = (x, y) => { const r = Math.floor(y * 4); return hash(Math.floor(((x * 2 + (r % 2) * 0.5) % 2)), r + 3); };
    tex = {
      w: make(wood, (x, y, h) => 0.82 + 0.2 * h, 0.8, h => 0.72 - 0.25 * h), b: make(brick, (x, y, h) => h < 0.4 ? 0.8 : 0.72 + 0.28 * bid(x, y) - 0.1 * cloud(x, y, 16, 4), 5, h => 0.95 - 0.1 * h),
      f: make((x, y) => { const a = x * 32, b = y * 32, o = (Math.floor(a) + Math.floor(b)) % 2; return (o ? Math.sin((a % 1) * Math.PI) : Math.sin((b % 1) * Math.PI)) * 0.9 + 0.1 * hash(x * 256, y * 256); }, (x, y, h) => 0.82 + 0.18 * h, 1.5, () => 0.95), c: make((x, y) => cloud(x, y, 8, 11), (x, y, h) => 0.75 + 0.4 * (h - 0.3), 3.5, h => 0.8 + 0.2 * h),
      p: make((x, y) => cloud(x, y, 16, 21) * 0.6 + hash(x * 256, y * 256 + 3) * 0.4, (x, y, h) => 0.78 + 0.34 * (h - 0.3), 2.2, () => 1), t: make((x, y) => { const u = x * 2 % 1, v = y * 2 % 1; return clamp((Math.min(u, 1 - u, v, 1 - v) - 0.015) / 0.025, 0, 1); }, (x, y, h) => h < 0.5 ? 0.62 : 0.94 + 0.06 * hash(Math.floor(x * 2), Math.floor(y * 2)), 3, h => h < 0.5 ? 0.9 : 0.16),
      k: make((x, y) => { let a = 9, b = 9; const n = 22; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const X = Math.floor(x * n) + i, Y = Math.floor(y * n) + j, d = Math.hypot(x * n - X - cell(X, Y, n, 1), y * n - Y - cell(X, Y, n, 2)); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return clamp((b - a) * 2.5, 0, 1); }, (x, y, h) => 0.86 + 0.14 * h, 1.4, h => 0.55 - 0.15 * h), s: make((x, y) => line(y, 0, 128, 7), (x, y, h) => 0.94 + 0.06 * h, 0.35, h => 0.28 + 0.16 * h)
    };
    return tex;
  }
  const TILE = { w: 0.6, b: 0.6, f: 0.16, c: 0.7, p: 0.8, t: 0.6, k: 0.25, s: 0.4 };
  const LOOK = { m: { roughness: 0.85 }, g: { roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.08 }, w: { roughness: 1, clearcoat: 0.25, clearcoatRoughness: 0.35 }, f: { roughness: 1, sheen: 0.5, sheenRoughness: 0.6 }, M: { metalness: 1, roughness: 0.14 }, s: { metalness: 0.9, roughness: 1 }, S: { metalness: 1, roughness: 0.01 }, G: { roughness: 0, transparent: true, opacity: 0.2, depthWrite: false }, b: { roughness: 1 }, c: { roughness: 1 }, l: { roughness: 0.55, side: 2 }, k: { roughness: 1, clearcoat: 0.25, clearcoatRoughness: 0.4 }, r: { roughness: 0.7 }, t: { roughness: 1, clearcoat: 0.4, clearcoatRoughness: 0.05 }, u: { roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.72, side: 2 }, p: { roughness: 1 }, h: { roughness: 0.82, sheen: 0.25, sheenRoughness: 0.6, specularIntensity: 0.3 }, j: { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.8, flatShading: true } };

  /* ---------------------------------------------------------------- BUILDER: many simple parts, joined per surface */
  function build(name, colour) {
    const T = three(), g = new T.Group(), bins = new Map(), [own, fn] = WHERE.has(name) ? D[WHERE.get(name)][name] : window.StudioCatalog.spec(name), c0 = colour || own, col = new T.Color(), cache = new Map(), M = [new T.Matrix4()], m = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3(), q = new T.Quaternion(), E = new T.Euler(); let count = 0;
    const bin = (k, c) => { const id = k === 'L' ? 'L' + c : k; if (!bins.has(id)) bins.set(id, { k, c, p: [], n: [], u: [], c3: [], i: [] }); return bins.get(id); };
    // Adds a finished mesh. uv is already in metres
    function add(P, N, U, I, local, c, k, each) {
      const b = bin(k, c), at = b.p.length / 3, t = 1 / (TILE[k] || 1), du = hash(++count, 1) * 7, dv = hash(count, 2) * 7, fix = 'btp'.includes(k); m.copy(M[M.length - 1]); if (local) m.multiply(local); nm.getNormalMatrix(m); col.set(c);
      const flip = m.determinant() < 0;
      for (let i = 0; i < P.length; i += 3) { v.set(P[i], P[i + 1], P[i + 2]); if (each) col.set(each([P[i], P[i + 1], P[i + 2]])); v.applyMatrix4(m); b.p.push(v.x, v.y, v.z); v.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(U[i / 3 * 2] * t + (fix ? 0 : du), U[i / 3 * 2 + 1] * t + (fix ? 0 : dv)); b.c3.push(col.r, col.g, col.b); }
      for (let i = 0; i < I.length; i += 3) flip ? b.i.push(at + I[i], at + I[i + 2], at + I[i + 1]) : b.i.push(at + I[i], at + I[i + 1], at + I[i + 2]);
    }
    const shift = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
    // A sheet of points nu by nv becomes a smooth skin; lu and lv are its size in metres
    function skin(nu, nv, at, lu, lv, local, c, k, each) {
      const P = [], N = [], U = [], I = [], W = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { P.push(...at(i / nu, j / nv)); U.push(i / nu * lu, j / nv * lv); }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
      normals(P, I, N, W, nu, nv); add(P, N, U, I, local, c, k, each);
    }
    function normals(P, I, N, W, nu, nv) {
      N.length = P.length; N.fill(0); for (let i = 0; i < I.length; i += 3) { const [a, b, d] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[d] - P[a], wy = P[d + 1] - P[a + 1], wz = P[d + 2] - P[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; [a, b, d].forEach(o => { N[o] += x; N[o + 1] += y; N[o + 2] += z; }); }
      // Where a sheet closes on itself the two edges share one direction
      if (W) for (let j = 0; j <= nv; j++) { const a = j * W * 3, b = a + nu * 3; if (Math.abs(P[a] - P[b]) + Math.abs(P[a + 1] - P[b + 1]) + Math.abs(P[a + 2] - P[b + 2]) < 1e-5) for (let o = 0; o < 3; o++) N[a + o] = N[b + o] = N[a + o] + N[b + o]; }
      for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; if (l === 1 && !N[i] && !N[i + 1] && !N[i + 2]) N[i + 1] = 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
    }
    const geo = (key, mk) => { if (!cache.has(key)) { const a = mk(), at = a.attributes, n = at.position.count; cache.set(key, [at.position.array, at.normal.array, at.uv ? at.uv.array : new Float32Array(n * 2), a.index ? a.index.array : Array.from({ length: n }, (_, i) => i)]); a.dispose(); } return cache.get(key); };
    /* One smooth body out of many round bones. parts: [[x,y,z,r],[x,y,z,r],wide], left and right alike. Gives back the
       distance to its skin, so eyes and ears can sit exactly on it. fur: hairs, each one its own blade */
    function flesh(parts, c, k, t = {}) {
      const { soft = 0.05, cells = 64, tint, fur = 0, hair = 0.03, flow = [0, -0.5, -1], one } = t;
      const f = (x, y, z) => { if (!one) x = Math.abs(x); let d = 1e3; for (const [a, b, w = 1, s = soft] of parts) { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], u = clamp(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0, 1), e = Math.hypot((x - a[0] - bx * u) / w, y - a[1] - by * u, z - a[2] - bz * u) - a[3] - (b[3] - a[3]) * u, h = Math.max(s - Math.abs(d - e), 0) / s; d = Math.min(d, e) - h * h * s * 0.25; } return d; };
      const lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3]; parts.forEach(([a, b, w = 1]) => [a, b].forEach(p => { for (let i = 0; i < 3; i++) { const r = p[3] * (i ? 1 : Math.max(1, w)) + soft * 0.3; lo[i] = Math.min(lo[i], p[i] - r); hi[i] = Math.max(hi[i], p[i] + r); } })); if (!one) { hi[0] = Math.max(hi[0], -lo[0]); lo[0] = -hi[0]; }
      const g = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / cells, N3 = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / g) + 3), [nx, ny, nz] = N3, F = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), at = (i, j, l) => i + nx * (j + ny * l), P = [], N = [], U = [], I = [];
      for (let l = 0; l < nz; l++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) F[at(i, j, l)] = f(lo[0] + (i - 1) * g, lo[1] + (j - 1) * g, lo[2] + (l - 1) * g);
      const slope = (x, y, z) => { const e = g * 0.5, a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), d = f(x, y, z + e) - f(x, y, z - e), n = Math.hypot(a, b, d) || 1; return [a / n, b / n, d / n]; };
      for (let l = 0; l < nz - 1; l++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        let sx = 0, sy = 0, sz = 0, n = 0; const v8 = []; for (let q = 0; q < 8; q++) v8.push(F[at(i + (q & 1), j + (q >> 1 & 1), l + (q >> 2))]);
        for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) { if (q & b) continue; const a = v8[q], d = v8[q | b]; if ((a < 0) === (d < 0)) continue; const u = a / (a - d); sx += (q & 1) + (b === 1 ? u : 0); sy += (q >> 1 & 1) + (b === 2 ? u : 0); sz += (q >> 2) + (b === 4 ? u : 0); n++; }
        if (!n) continue; let x = lo[0] + (i - 1 + sx / n) * g, y = lo[1] + (j - 1 + sy / n) * g, z = lo[2] + (l - 1 + sz / n) * g; const s = slope(x, y, z), d = f(x, y, z); x -= s[0] * d; y -= s[1] * d; z -= s[2] * d; id[at(i, j, l)] = P.length / 3; P.push(x, y, z); N.push(...s); U.push(z + x * 0.5, y + x * 0.5);
      }
      const quad = (a, b, d, e, flip) => flip ? I.push(a, d, b, a, e, d) : I.push(a, b, d, a, d, e);
      for (let l = 1; l < nz - 1; l++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = F[at(i, j, l)] < 0; if (a !== F[at(i + 1, j, l)] < 0) quad(id[at(i, j - 1, l - 1)], id[at(i, j, l - 1)], id[at(i, j, l)], id[at(i, j - 1, l)], !a); if (a !== F[at(i, j + 1, l)] < 0) quad(id[at(i - 1, j, l - 1)], id[at(i - 1, j, l)], id[at(i, j, l)], id[at(i, j, l - 1)], !a); if (a !== F[at(i, j, l + 1)] < 0) quad(id[at(i - 1, j - 1, l)], id[at(i, j - 1, l)], id[at(i, j, l)], id[at(i - 1, j, l)], !a); }
      add(P, N, U, I, null, c, k, tint ? (p) => tint(...p) : null);
      if (fur) { const p2 = [], n2 = [], i2 = [], cs = []; for (let i = 0; i < fur; i++) { const s = Math.floor(hash(i, 3) * I.length / 3) * 3, a = I[s] * 3, b = I[s + 1] * 3, d = I[s + 2] * 3; let u = hash(i, 5), w = hash(i, 7); if (u + w > 1) { u = 1 - u; w = 1 - w; } const p = [0, 1, 2].map(q => P[a + q] + (P[b + q] - P[a + q]) * u + (P[d + q] - P[a + q]) * w), m = [N[a], N[a + 1], N[a + 2]], L = (typeof hair === 'function' ? hair(...p) : hair) * (0.6 + 0.7 * hash(i, 9)); if (L < 0.001) continue; const dt = flow[0] * m[0] + flow[1] * m[1] + flow[2] * m[2]; let e = flow.map((q, z) => q - m[z] * dt + 0.35 * (hash(i, 11 + z) - 0.5)); const el = Math.hypot(...e) || 1; e = e.map((q, z) => q / el * 0.85 + m[z] * 0.38); const sd = [m[1] * e[2] - m[2] * e[1], m[2] * e[0] - m[0] * e[2], m[0] * e[1] - m[1] * e[0]], sl = (Math.hypot(...sd) || 1) / (L * 0.075), o0 = p2.length / 3; p2.push(...p.map((q, z) => q - sd[z] / sl - m[z] * 0.002), ...p.map((q, z) => q + sd[z] / sl - m[z] * 0.002), ...p.map((q, z) => q + e[z] * L)); for (let q = 0; q < 3; q++) n2.push(...m.map((z, y) => z + (q === 2 ? e[y] * 0.2 : 0))); i2.push(o0, o0 + 1, o0 + 2, o0, o0 + 2, o0 + 1); const bc = o.shade(tint ? tint(...p) : c, 0.78 + 0.5 * hash(i, 15)); cs.push(bc); } let vi = 0; add(p2, n2, new Float32Array(p2.length / 3 * 2), i2, null, c, 'h', () => cs[Math.floor(vi++ / 3)]); }
      return { f, on: (p, d) => { const l = Math.hypot(...d); let u = 0; for (let i = 0; i < 60; i++) { const e = f(p[0] + d[0] / l * u, p[1] + d[1] / l * u, p[2] + d[2] / l * u); if (e > -0.0004) break; u += Math.max(-e * 0.7, 0.0008); } return p.map((q, i) => q + d[i] / l * u); } };
    }
    const o = {
      J: (...a) => flesh(...a),
      shade: (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString(),
      A(x, y, z, turn, fn, size = 1, tilt = 0, roll = 0) { q.setFromEuler(E.set(tilt * RAD, turn * RAD, roll * RAD, 'YXZ')); M.push(M[M.length - 1].clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), q, new T.Vector3(size, size, size)))); fn(); M.pop(); },
      B(x, y, z, w, h, d, c, k, r = 0) {
        const S = [w / 2, h / 2, d / 2], R = Math.min(r, S[0] * 0.98, S[1] * 0.98, S[2] * 0.98), fine = R > 0.018, at = (a) => !R ? [-a, a] : fine ? [-a, -a + R * 0.3, -a + R, a - R, a - R * 0.3, a] : [-a, -a + R, a - R, a], P = [], N = [], U = [], I = [];
        [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(([n, a, b]) => [1, -1].forEach(s => {
          const A = at(S[a]), B = at(S[b]), o0 = P.length / 3; B.forEach(bv => A.forEach(av => {
            const p = [0, 0, 0]; p[n] = s * S[n]; p[a] = av; p[b] = bv; const f = [0, 0, 0]; f[n] = s;
            if (R) { const e = p.map((q, i) => clamp(q, -S[i] + R, S[i] - R)), l = Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) || 1; for (let i = 0; i < 3; i++) { f[i] = (p[i] - e[i]) / l; p[i] = e[i] + f[i] * R; } }
            // The grain runs along the longer side of each face, bricks always lie level
            const up = 'bt'.includes(k) ? (n === 1 ? b === 2 : b === 1) : S[b] >= S[a]; P.push(...p); N.push(...f); U.push(up ? p[a] : p[b], up ? p[b] : p[a]);
          }));
          const L = A.length; for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < L - 1; i++) { const t = o0 + j * L + i; s > 0 ? I.push(t, t + 1, t + L, t + 1, t + L + 1, t + L) : I.push(t, t + L, t + 1, t + 1, t + L, t + L + 1); }
        }));
        add(P, N, U, I, shift(x, y + h / 2, z), c, k);
      },
      C(x, y, z, r0, r1, h, c, k, seg) { const n = seg || clamp(Math.round((Math.max(r0, r1) < 0.012 ? 10 : 24) + Math.max(r0, r1) * 40), 10, 56), R = Math.max(r0, r1), key = 'c' + n + ',' + (r0 / R).toFixed(3) + ',' + (r1 / R).toFixed(3) + ',' + (h / R).toFixed(3), [P, N, U, I] = geo(key, () => new T.CylinderGeometry(r1 / R, r0 / R, h / R, n, 1)); add(P, N, Float32Array.from(U, (u, i) => i % 2 ? u * h : u * TAU * R), I, shift(x, y + h / 2, z).scale(new T.Vector3(R, R, R)), c, k); },
      O(x, y, z, rx, ry, rz, c, k, seg) { const R = Math.max(rx, ry, rz), n = seg || clamp(Math.round(22 + R * 50), 22, 48), [P, N, U, I] = geo('o' + n, () => new T.SphereGeometry(1, n, Math.max(4, Math.round(n * 0.65)))); add(P, N, Float32Array.from(U, (u, i) => i % 2 ? u * Math.PI * R : u * TAU * R), I, shift(x, y, z).scale(new T.Vector3(rx, ry, rz)), c, k); },
      H(x, y, z, prof, c, k, seg, s) {
        const R = Math.max(...prof.map(p => p[0])), n = seg || clamp(Math.round(30 + R * 40), 30, 72), sx = s ? s[0] : 1, sz = s ? s[1] : 1; let L = 0;
        // Sharp corners stay sharp: every piece of the outline is a band of its own unless it bends gently
        const P = [], N = [], U = [], I = [], seg2 = prof.slice(1).map((p, i) => { const a = prof[i], d = [p[0] - a[0], p[1] - a[1]], l = Math.hypot(...d) || 1e-6; return { a, b: p, l, n: [d[1] / l, -d[0] / l] }; });
        seg2.forEach((q, i) => { const j = (w) => { if (!w) return q.n; const d = q.n[0] * w.n[0] + q.n[1] * w.n[1]; if (d < 0.45 || q.l > 3 * w.l) return q.n; if (w.l > 3 * q.l) return w.n; const s = [q.n[0] + w.n[0], q.n[1] + w.n[1]], l = Math.hypot(...s); return [s[0] / l, s[1] / l]; }, n0 = j(seg2[i - 1]), n1 = j(seg2[i + 1]), at = P.length / 3; const rows = n0 === q.n && n1 === q.n ? [[q.a, n0, L], [q.b, n1, L + q.l]] : Array.from({ length: 6 }, (_, w) => { const t = w / 5, a = t * t * (3 - 2 * t), h0 = t * (1 - t) * (1 - t) * q.l, h1 = -t * t * (1 - t) * q.l, m = [n0[0] + (n1[0] - n0[0]) * t, n0[1] + (n1[1] - n0[1]) * t], l = Math.hypot(...m) || 1; return [[Math.max(0, q.a[0] + (q.b[0] - q.a[0]) * a - n0[1] * h0 - n1[1] * h1), q.a[1] + (q.b[1] - q.a[1]) * a + n0[0] * h0 + n1[0] * h1], [m[0] / l, m[1] / l], L + q.l * t]; }); rows.forEach(([p, nn, l]) => { for (let e = 0; e <= n; e++) { const a = e / n * TAU; P.push(Math.cos(a) * p[0] * sx, p[1], Math.sin(a) * p[0] * sz); N.push(Math.cos(a) * nn[0] / sx, nn[1], Math.sin(a) * nn[0] / sz); U.push(e / n * TAU * R, l); } }); L += q.l; for (let w = 0; w < rows.length - 1; w++) for (let e = w * (n + 1); e < w * (n + 1) + n; e++) I.push(at + e, at + e + n + 1, at + e + 1, at + e + 1, at + e + n + 1, at + e + n + 2); });
        add(P, N, U, I, shift(x, y, z), c, k);
      },
      T(pts, r, c, k, seg) {
        const curve = pts.length > 2 ? new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal') : new T.LineCurve3(new T.Vector3(...pts[0]), new T.Vector3(...pts[1])), n = seg || clamp(Math.round(6 + r * 160), 6, 16), len = pts.length > 2 ? Math.min(60, (pts.length - 1) * (pts.length > 6 ? 2 : 4)) : 1, a = new T.TubeGeometry(curve, len, r, n), L = curve.getLength(), u = a.attributes.uv.array;
        add(a.attributes.position.array, a.attributes.normal.array, Float32Array.from(u, (q, i) => i % 2 ? u[i] * TAU * r : 0).map((_, i) => i % 2 ? u[i - 1] * L : u[i + 1] * TAU * r), a.index.array, null, c, k);
        // Round ends, so thick pipes and limbs are closed
        if (r > 0.004) [pts[0], pts[pts.length - 1]].forEach(p => o.O(...p, r, r, r, c, k, n)); a.dispose();
      },
      R(x, y, z, R, r, c, k, axis = 'y', s) { const f = r / R, n = clamp(Math.round(20 + R * 60), 20, 72), [P, N, U, I] = geo('r' + n + ',' + f.toFixed(3), () => new T.TorusGeometry(1, f, clamp(Math.round(6 + r * 160), 6, 16), n)), a = s || [1, 1], L = shift(x, y, z); if (axis === 'y') L.multiply(new T.Matrix4().makeRotationX(Math.PI / 2)); if (axis === 'x') L.multiply(new T.Matrix4().makeRotationY(Math.PI / 2)); add(P, N, Float32Array.from(U, (u, i) => i % 2 ? u * TAU * r : u * TAU * R), I, L.scale(new T.Vector3(R * a[0], R * a[1], R)), c, k); },
      S(pts, depth, p, c, k, bevel = 0, tilt = 0, turn = 0) { const s = new T.Shape(pts.map(q => new T.Vector2(...q))), b = Math.min(bevel, depth * 0.4), a = new T.ExtrudeGeometry(s, { depth: depth - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 4 }); a.translate(0, 0, -(depth - b * 2) / 2); const L = shift(...p).multiply(new T.Matrix4().makeRotationY(turn * RAD)).multiply(new T.Matrix4().makeRotationX(tilt * RAD)), P = a.attributes.position.array; add(P, a.attributes.normal.array, a.attributes.uv.array, Array.from({ length: P.length / 3 }, (_, i) => i), L, c, k); a.dispose(); },
      Q(nu, nv, f, c, k, each) { const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let lu = 0, lv = 0; for (let i = 0; i < 8; i++) { lu += d(f(i / 8, 0.7), f((i + 1) / 8, 0.7)); lv += d(f(0.5, i / 8), f(0.5, (i + 1) / 8)); } both = true; skin(nu, nv, f, lu, lv, null, c, k, each); },
      V(w, h, c, r = 0.5) { const s = 0.78 + 0.44 * r, e = w / 2, b = h * 0.28; add([0, 0, 0, -e * 0.55, w * 0.45, b, 0, w, 0, e * 0.55, w * 0.45, b, 0, w * 0.45, 0], [0, 0, 1, -0.4, 0, 0.9, 0, 0, 1, 0.4, 0, 0.9, 0, 0, 1], [0, 0, 0, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5], [0, 4, 1, 1, 4, 2, 0, 3, 4, 4, 3, 2], null, o.shade(c, s), 'l'); },
      F(x, y, z, r, n, c, size, squash = 0.85) { for (let i = 0; i < n; i++) { const s = ++count, u = 1 - 2 * hash(s, 1), a = TAU * hash(s, 2), w = Math.sqrt(1 - u * u), d = r * (0.55 + 0.45 * Math.sqrt(hash(s, 3))), dark = 0.62 + 0.55 * (d / r) * (0.75 + 0.25 * u); o.A(x + Math.cos(a) * w * d, y + u * d * squash, z + Math.sin(a) * w * d, -a / RAD + 90 + 70 * (hash(s, 4) - 0.5), () => o.V(size * 1.75 * (0.75 + 0.5 * hash(s, 5)), size * 1.5, o.shade(c, dark), hash(s, 6)), 1, 40 + 90 * hash(s, 7)); } },
      G(r, n, h, c, square) { const b = bin('l', c); for (let i = 0; i < n; i++) { const a = hash(i, 1) * TAU, d = r * Math.sqrt(hash(i, 2)), x = square ? (hash(i, 1) * 2 - 1) * r : Math.cos(a) * d, z = square ? (hash(i, 2) * 2 - 1) * r : Math.sin(a) * d, t = hash(i, 3) * TAU, l = h * (0.5 + 0.6 * hash(i, 4)), w = 0.0045 + h * 0.012, e = l * (0.15 + 0.4 * hash(i, 5)), cx = Math.cos(t), sz = Math.sin(t), at = b.p.length / 3, y = square ? 0 : 0.02; b.p.push(x - cx * w, y, z - sz * w, x + cx * w, y, z + sz * w, x - sz * e * 0.35 - cx * w * 0.7, y + l * 0.6, z + cx * e * 0.35 - sz * w * 0.7, x - sz * e * 0.35 + cx * w * 0.7, y + l * 0.6, z + cx * e * 0.35 + sz * w * 0.7, x - sz * e, y + l, z + cx * e); for (let q = 0; q < 5; q++) { b.n.push(-sz * 0.4, 0.8, cx * 0.4); b.u.push(0, 0); col.set(c).multiplyScalar((q < 2 ? 0.7 : q < 4 ? 0.95 : 1.2) * (0.8 + 0.4 * hash(i, 6))); b.c3.push(col.r, col.g, col.b); } b.i.push(at, at + 1, at + 2, at + 1, at + 3, at + 2, at + 2, at + 3, at + 4); } },
      K(x, y, z, r, c, seed = 0) { const n = r > 0.25 ? 26 : 10, dirs = Array.from({ length: 11 }, (_, i) => { const u = 1 - 2 * hash(seed * 13 + i, 1), a = TAU * hash(seed * 13 + i, 2), w = Math.sqrt(1 - u * u); return [Math.cos(a) * w, u, Math.sin(a) * w, 0.6 + 0.3 * hash(seed + i, 3)]; }); skin(n, Math.round(n * 0.7), (u, v) => { const a = -u * TAU, e = v * Math.PI, s = Math.sin(e), p = [Math.cos(a) * s, Math.cos(e), Math.sin(a) * s]; let l = 1; dirs.forEach(d => { const t = p[0] * d[0] + p[1] * d[1] + p[2] * d[2]; if (t > d[3]) l = Math.min(l, d[3] / t); }); l *= r * (1 + 0.035 * Math.sin(p[0] * 9 + seed) * Math.sin(p[1] * 11) * Math.sin(p[2] * 8 + 1)); return [p[0] * l, Math.max(-y, p[1] * l * 0.8), p[2] * l]; }, TAU * r, Math.PI * r, shift(x, y, z), c, 'c'); },
      X(text, x, y, z, size, c, k, align) { if (!window.ThreeKit.font) return; const a = new window.ThreeKit.TextGeometry(text, { font: window.ThreeKit.font, size, depth: size * 0.12, curveSegments: 4, bevelEnabled: false }); a.computeBoundingBox(); const w = a.boundingBox.max.x, P = a.attributes.position.array; add(P, a.attributes.normal.array, a.attributes.uv.array, Array.from({ length: P.length / 3 }, (_, i) => i), shift(align === 'mid' ? x - w / 2 : x, y, z), c, k); a.dispose(); },
      P(x, y, z, w, h, draw, mode) { picture(new T.PlaneGeometry(w, h), 512, Math.max(16, Math.round(512 * h / w)), draw, mode === 'glow' ? 1 : 0, shift(x, y, z).multiply(new T.Matrix4().makeRotationX(mode === 'floor' ? -Math.PI / 2 : 0))); },
      // A sky: a wide picture bent around the back of the set, giving a little light of its own
      back(w, h, draw) { const a = new T.PlaneGeometry(1, 1, 48, 1), p = a.attributes.position, R = 13; for (let i = 0; i < p.count; i++) { const t = p.getX(i) * w / R; p.setXYZ(i, Math.sin(t) * R, (p.getY(i) + 0.5) * h - 1.2, R * 0.38 - Math.cos(t) * R); } a.computeVertexNormals(); picture(a, 2048, 660, draw, 0.95, null); }
    };
    let both = false;
    function picture(a, w, h, draw, glow, local) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const mt = new T.MeshPhysicalMaterial(glow ? { color: '#000', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: glow, roughness: 0.4 } : { map: t, roughness: 0.75 }); a.applyMatrix4(local ? M[M.length - 1].clone().multiply(local) : M[M.length - 1]); const me = new T.Mesh(a, mt); me.receiveShadow = !glow; me.userData.own = true; g.add(me); }
    fn(o, c0);
    const px = patterns();
    bins.forEach(b => {
      const a = new T.BufferGeometry(); a.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); a.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); a.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); a.setAttribute('color', new T.Float32BufferAttribute(b.c3, 3)); a.setIndex(b.i);
      const mt = b.k === 'L' ? new T.MeshPhysicalMaterial({ color: '#000', emissive: b.c, emissiveIntensity: 1.6, roughness: 0.5 }) : new T.MeshPhysicalMaterial(Object.assign({ vertexColors: true }, LOOK[b.k], px[b.k]));
      if (both && b.k !== 'L' && b.k !== 'h') mt.side = T.DoubleSide; if (mt.normalMap) mt.normalScale.setScalar(0.7);
      const me = new T.Mesh(a, mt); me.receiveShadow = true; me.userData.surface = b.k; g.add(me);
    });
    return g;
  }
  // Real glass and water for the ray tracer; the preview uses a quick see-through stand-in
  function trace(on) { window.StudioElements.trace(on, state.objs3D); state.objs3D.forEach(e => { if (!e.set) return; e.root.traverse(o => { const k = o.userData.surface; if (!o.isMesh || !'Guj'.includes(k || '-') || (e.look && e.look !== 'original') || e.fx) return; if (on) { const T = three(), w = o.material; o.userData.quick = w; o.material = k === 'G' ? new T.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: 0, ior: 1.5, side: w.side }) : new T.MeshPhysicalMaterial({ vertexColors: true, transmission: k === 'u' ? 0.75 : 0.85, roughness: 0.02, ior: k === 'u' ? 1.33 : 1.9, side: w.side }); } else if (o.userData.quick) { o.material.dispose(); o.material = o.userData.quick; delete o.userData.quick; } }); }); }

  /* ---------------------------------------------------------------- OBJECTS IN THE SCENE */
  const now = new Map(), aspect = () => state.imgWidth / state.imgHeight, HALF = api.HALF_H, X = (m) => +(m / HALF / aspect()).toFixed(4), Y = (m) => +(m / HALF).toFixed(4);
  function check(e) {
    if (!e.set) return;
    const EL_ = window.StudioElements;
    const key = e.set.name + '|' + (e.set.color || ''); if (now.get(e.id) === key) return;
    // Colour, undo and copies all end up here: the object is made again from its recipe
    e.root.children.slice().forEach(q => { e.root.remove(q); q.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); }); });
    e.root.add(EL_.has(e.set.name) ? EL_.build(e.set.name, e.set.color) : build(e.set.name, e.set.color)); now.set(e.id, key);
    if (e.look !== 'original' || e.fx) api.applyLook(e);
  }
  const numbered = (name) => { let n = 1, t = name; while (state.objs3D.some(e => e.name === t)) t = name + ' ' + (++n); return t; };
  function entry(name, o = {}) {
    const T = three(), e = api.make3DEntry(numbered(name), 'model', new T.Group(), { set: { name, color: o.color || '' }, s: o.size || 1, ry: o.turn || 0, px: X(o.x || 0), py: Y(FLOOR + (o.y || 0)), pz: Y(o.z || 0) });
    e.base = 1; e.root.clear(); return e;
  }
  const boxOf = (e) => { const T = three(); check(e); e.root.updateMatrixWorld(true); return new T.Box3().setFromObject(e.root); };
  const solid = (e) => !e.hide && e.kind !== 'light' && !(e.set && back(e.set.name));
  // The highest thing under a small object, so a cup lands on the table
  function surface(e, x, z, top = 1.35) {
    const T = three(), r = new T.Raycaster(new T.Vector3(x, FLOOR + top, z), new T.Vector3(0, -1, 0)), l = state.objs3D.filter(q => q !== e && q.set && solid(q)).map(q => q.root), hit = l.length ? r.intersectObjects(l, true).find(h => h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).y > 0.6) : null;
    return hit ? hit.point.y : FLOOR;
  }
  const big = (n) => window.StudioElements.has(n);
  const little = (b) => b.max.y - b.min.y < 0.62 && b.max.x - b.min.x < 0.7 && b.max.z - b.min.z < 0.7;
  const HANG = { Painting: 1.25, 'Wall clock': 1.7, 'Notice board': 1.2, Window: 0.95, 'Disco ball': 2, 'Magic portal': 0, Cloud: 2.6, Planet: 1.2, 'Ringed planet': 1.4, Moon: 1.6, Asteroid: 1, Satellite: 1.3, 'Flying saucer': 1.6, Butterflies: 0.7 };
  // Puts a thing at a chosen spot, as part of a scene
  function place(name, o = {}) {
    if (!api.threeReady()) return null;
    const e = entry(name, o), R = api.ensureRenderer3D(); if (o.world) e.world = o.world; R.scene.add(e.root); api.place3D(R, aspect()); check(e); api.addEntry3D(e); api.done(); return e;
  }
  function add(name) {
    if (!api.threeReady()) return null;
    const first = !state.objs3D.some(e => e.set || e.body), e = entry(name, { y: HANG[name] || 0 }), R = api.ensureRenderer3D(), T = three();
    R.scene.add(e.root); api.place3D(R, aspect()); const b = boxOf(e), size = b.getSize(new T.Vector3());
    if (!back(name)) {
      // Near the middle of what the camera sees, in the first free spot
      const c = R.camera, d = c.getWorldDirection(new T.Vector3()), want = c.position.clone().addScaledVector(d, clamp(3 / state.cam3.zoom, 1, 7));
      if (little(b) && !HANG[name] && !big(name)) {
        const tops = state.objs3D.filter(q => q.set && solid(q) && /table|desk|island|cupboard|cabinet|drawers|stall|bench|stump|unit/i.test(q.set.name) && !/lamp/i.test(q.set.name)), sel = tops.find(q => q.id === state.sel3D) || tops.sort((p, q) => p.root.position.distanceToSquared(want) - q.root.position.distanceToSquared(want))[0];
        if (sel) { const tb = boxOf(sel), used = state.objs3D.filter(q => q !== sel && q.set && solid(q)).map(boxOf); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 0.42 * Math.sqrt(i / 40), x = (tb.min.x + tb.max.x) / 2 + Math.cos(a) * r * (tb.max.x - tb.min.x), z = (tb.min.z + tb.max.z) / 2 + Math.sin(a) * r * (tb.max.z - tb.min.z), y = surface(e, x, z); if (y < FLOOR + 0.2) continue; if (used.some(q => x > q.min.x - size.x * 0.5 && x < q.max.x + size.x * 0.5 && z > q.min.z - size.z * 0.5 && z < q.max.z + size.z * 0.5 && q.min.y > FLOOR + 0.2)) continue; e.px = X(x); e.pz = Y(z); e.py = Y(y); break; } }
      }
      if (e.py === Y(FLOOR + (HANG[name] || 0))) {
        const others = state.objs3D.filter(q => solid(q) && !/rug|carpet|road|crossing|rink/i.test(q.set ? q.set.name : '')).map(q => { const p = q.set ? boxOf(q) : new T.Box3().setFromObject(q.root); return p; });
        for (let i = 0; i < 160; i++) { const a = i * 2.4, r = 0.33 * Math.sqrt(i), x = want.x + Math.cos(a) * r, z = want.z + Math.sin(a) * r; if (i < 159 && others.some(q => x + b.min.x < q.max.x + 0.05 && x + b.max.x > q.min.x - 0.05 && z + b.min.z < q.max.z + 0.05 && z + b.max.z > q.min.z - 0.05)) continue; e.px = X(x); e.pz = Y(z); break; }
      }
    } else if (/wall|curtain/i.test(name)) e.pz = Y(-2.4);
    api.addEntry3D(e);
    // Only pieces already in the list are placed, so the first one is measured again where it really stands
    if (first) { api.place3D(R, aspect()); const at = boxOf(e).getCenter(new T.Vector3()); view(back(name) ? { x: 0, y: FLOOR + 1.1, z: 0, d: 6, az: 0, tilt: 10 } : { x: at.x, y: at.y, z: at.z, d: Math.max(0.5, size.length() * 2.1), az: 22, tilt: 14 }); }
    api.done(); sync();
    return e;
  }
  const view = (v) => Object.assign(state.cam3, { x: v.x || 0, y: v.y, z: v.z || 0, zoom: 3 / v.d, az: v.az || 0, tilt: v.tilt || 0, roll: 0, flat: false, lens: v.lens || state.cam3.lens });

  /* ---------------------------------------------------------------- WORLDS: [name, x, z, turn, size, colour, height] */
  const W3 = (wall, l = 2.75, z = -2.5, c) => [[wall, 0, z, 0, 1, c], [wall, -l, z + 2.75, 90, 1, c], [wall, l, z + 2.75, -90, 1, c]], many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i, hash(i, 31), hash(i, 47)));
  const woods = (kinds, n) => many(n, (i, a, b) => { const t = Math.PI * (0.02 + 0.96 * (i + 0.5) / n), r = 3.1 + 1.7 * a; return [kinds[i % kinds.length], Math.cos(t) * r * 1.15, -Math.sin(t) * r + 0.6, 360 * b, 0.75 + 0.4 * b]; });
  const WORLDS = {
    'Living room': { cam: { d: 5.6, az: -8, tilt: 7, y: 0.05 }, sun: [-35, 42, 1.6, '#fff0dc'], env: 'studio', set: [['Wooden floor', 0, 0], ...W3('Plain wall', 2.75, -2.5, '#d9e0d3'), ['Rug', 0, 0.1], ['Sofa', 0, -1.75], ['Coffee table', 0, -0.75], ['Armchair', -1.85, -0.5, 60], ['Bookshelf', 2.0, -2.25], ['Floor lamp', -1.4, -2.0], ['House plant', 1.35, -2.05], ['Painting', 0, -2.42, 0, 1, '', 1.35], ['Side table', 1.35, -1.3], ['Table lamp', 1.35, -1.3, 0, 1, '', 0.53], ['Cat', 1.0, 0.2, -30], ['Curtains', -2.66, 0.2, 90]], lamp: [-1.4, 1.4, -1.7, '#ffcf8a', 3] },
    Kitchen: { cam: { d: 5.4, az: 10, tilt: 8, y: 0.05 }, sun: [-30, 45, 1.7, '#ffffff'], env: 'studio', set: [['Tiled floor', 0, 0], ...W3('Tiled wall', 2.75, -2.5), ['Fridge', -2.2, -2.1], ['Cupboard', -1.35, -2.12], ['Cooker', -0.55, -2.12], ['Sink unit', 0.4, -2.12], ['Cupboard', 1.5, -2.12], ['Window', 0.4, -2.42, 0, 1, '', 1.2], ['Kettle', -1.5, -2.1, 0, 1, '', 0.9], ['Toaster', 1.7, -2.1, 0, 1, '', 0.9], ['Blender', 1.25, -2.15, 0, 1, '', 0.9], ['Cooking pot', -0.68, -2.0, 0, 1, '', 0.93], ['Round table', -1.5, -0.2], ['Dining chair', -2.15, -0.2, 90], ['Dining chair', -0.85, -0.2, -90], ['Fruit bowl', -1.5, -0.2, 0, 1, '', 0.75]] },
    Bedroom: { cam: { d: 5.5, az: -12, tilt: 9, y: 0.05 }, sun: [40, 40, 1.4, '#ffe6cc'], env: 'studio', set: [['Carpet', 0, 0, 0, 1, '#c9bfb2'], ...W3('Plain wall', 2.75, -2.5, '#b9c9d9'), ['Bed', -0.8, -1.4], ['Bedside table', 0.35, -2.2], ['Table lamp', 0.35, -2.2, 0, 1, '', 0.55], ['Wardrobe', 1.9, -2.1], ['Teddy bear', -0.5, -1.65, 15, 1, '', 0.55], ['Toy box', -2.2, 0.3, 90], ['Round rug', 0.9, -0.5], ['Painting', -0.8, -2.42, 0, 0.8, '', 1.4]], lamp: [0.35, 0.95, -1.9, '#ffcf8a', 2] },
    Classroom: { cam: { d: 5.8, az: 0, tilt: 9, y: 0.05 }, sun: [-35, 48, 1.8, '#ffffff'], env: 'studio', set: [['Wooden floor', 0, 0], ...W3('Plain wall', 2.75, -2.5, '#efe3b8'), ['Blackboard', 0, -2.1], ['Desk', -1.75, -1.4, 15], ['Globe', -1.95, -1.4, 0, 1, '', 0.74], ['Stack of books', -1.45, -1.35, 0, 1, '', 0.74], ['School desk', -1.1, 0.9, 180], ['School desk', 1.2, 0.9, 180], ['Notice board', 1.9, -2.42, 0, 1, '', 1.2], ['Lockers', 2.45, -0.6, -90], ['Wall clock', 0, -2.42, 0, 1, '', 2.1]] },
    Office: { cam: { d: 5.3, az: 12, tilt: 8, y: 0.05 }, sun: [-40, 45, 1.7, '#ffffff'], env: 'studio', set: [['Carpet', 0, 0, 0, 1, '#6f7a86'], ...W3('Plain wall', 2.75, -2.5, '#dfe5ea'), ['Desk', -1.1, -1.5], ['Office chair', -1.1, -2.1], ['Computer', -1.2, -1.5, 0, 1, '', 0.74], ['Mug', -0.6, -1.35, 0, 1, '', 0.74], ['Filing cabinet', 0.5, -2.1], ['Printer', 0.5, -2.1, 0, 1, '', 1.3], ['Whiteboard', 1.8, -1.9, -15], ['Water cooler', -2.4, -0.4, 90], ['House plant', 2.35, -0.4]] },
    Park: { cam: { d: 6.4, az: 0, tilt: 5, y: 0.2 }, sun: [-35, 48, 2.4, '#fff4de'], env: 'sky', set: [['Grass', 0, 0], ['Blue sky', 0, 0], ['Oak tree', -2.6, -2.4], ['Birch tree', 2.8, -2.8], ['Cherry blossom', 3.6, -0.6], ['Park bench', -0.9, -1.1], ['Street lamp', 0.6, -1.5], ['Flower bed', 1.8, -0.9], ['Duck', -1.6, 0.7, 60], ['Dog', 1.25, 0.6, -40], ['Bush', -3.4, 0.1], ['Butterflies', 1.6, -0.4, 0, 1, '', 0.5]] },
    Forest: { cam: { d: 6.2, az: 0, tilt: 4, y: 0.25 }, sun: [30, 50, 2.1, '#ffeec4'], env: 'sky', set: [['Leafy ground', 0, 0], ['Blue sky', 0, 0, 0, 1], ...woods(['Pine tree', 'Oak tree', 'Birch tree'], 9), ['Fallen log', -1.4, -0.7, 20], ['Mushroom', -1.9, 0.5], ['Fern', 1.5, -0.8], ['Fern', -2.3, -1.2, 80], ['Tree stump', 1.3, 0.2], ['Rabbit', 0.9, 0.9, -40], ['Boulders', 2.4, -0.3, 0, 0.8]] },
    'City street': { cam: { d: 7, az: -6, tilt: 4, y: 0.35 }, sun: [-40, 45, 2.2, '#fff4e0'], env: 'sky', set: [['Tarmac', 0, 0, 0, 1, '#8b8a86'], ['City skyline', 0, 0], ['Road', 0, -0.9], ['Shop front', -1.9, -3.3], ['Block of flats', 1.8, -4.2], ['Skyscraper', -4.9, -4.8], ['Taxi', -1.9, -1.4], ['Street lamp', 0.4, -2.7], ['Traffic light', 2.6, 0.9, -20], ['Post box', -2.4, 0.95], ['Street bin', -1.7, 1.0], ['Hydrant', 1.7, 1.0]] },
    Beach: { cam: { d: 6, az: 4, tilt: 6, y: 0.1 }, sun: [-30, 52, 2.6, '#fff2d8'], env: 'sky', set: [['Sand', 0, 0], ['Sea', 0, -6.2, 0, 1, '', 0.02], ['Blue sky', 0, 0], ['Palm tree', -2.5, -1.4], ['Palm tree', 3.0, -2.0, 120, 0.85], ['Parasol', 1.5, -0.9], ['Deck chair', 1.6, -0.5, -20], ['Beach ball', -0.9, 0.7], ['Sandcastle', -1.7, 0.3], ['Bucket and spade', -1.1, 0.25], ['Surfboard', 2.4, -0.9, 20], ['Beach hut', -4.0, -2.2, 25]] },
    'Snowy village': { cam: { d: 6.6, az: 0, tilt: 5, y: 0.25 }, sun: [-35, 38, 1.9, '#e6f0ff'], env: 'sky', set: [['Snow', 0, 0], ['Night sky', 0, 0], ['House', -2.9, -3.2, 15, 0.85], ['House', 2.9, -3.5, -15, 0.85, '#d8b8a0'], ['Christmas tree', 0.3, -2.0], ['Snowman', -1.4, -0.5, 15], ['Street lamp', 1.5, -1.2], ['Sledge', 1.6, 0.4, 40], ['Snow pile', -2.6, -0.6], ['Pine tree', 4.2, -1.8, 0, 0.8]], lamp: [1.5, 2.6, -0.9, '#ffcf8a', 4] },
    'Theatre stage': { cam: { d: 6.2, az: 0, tilt: 6, y: 0.35 }, sun: [0, 55, 1.4, '#ffe9c8'], env: 'studio', up: 0.43, set: [['Stone floor', 0, 0, 0, 1, '#4a4038'], ['Dark curtain', 0, -2.2], ['Stage', 0, 0], ['Stage curtains', 0, -0.9, 0, 1, '', 0.43], ['Stage light', -2.7, 0.9, 40], ['Stage light', 2.7, 0.9, -40], ['Microphone stand', 0.42, 0.75, 0, 1, '', 0.43]], lamp: [0, 2.6, 1.6, '#ffe2b0', 6] },
    'Music video': { cam: { d: 6, az: 0, tilt: 5, y: 0.2 }, sun: [0, 60, 0.7, '#c8b0ff'], env: 'studio', set: [['Tarmac', 0, 0, 0, 1, '#22232a'], ['Dark curtain', 0, -2.6], ['Drum kit', -1.5, -1.5], ['DJ desk', 1.5, -1.6], ['Speaker', -2.7, -1.2, 20], ['Speaker', 2.9, -1.2, -20], ['Disco ball', 0, -0.9, 0, 1, '', 2.0], ['Guitar on a stand', 2.0, -0.4, -20]], lamp: [-1.8, 1.9, 0.8, '#ff4ab0', 9], lamp2: [1.9, 1.9, 0.6, '#3ab8ff', 9] },
    Castle: { cam: { d: 7, az: -6, tilt: 4, y: 0.4 }, sun: [-40, 32, 2.3, '#ffd9a8'], env: 'sunset', set: [['Grass', 0, 0], ['Sunset sky', 0, 0], ['Castle', 0.3, -3.6], ['Banner', -1.6, -0.9], ['Banner', 1.6, -0.9], ['Barrel', 2.4, -0.4], ['Crate', 2.9, -0.8, 20], ['Horse', -2.7, -0.7, 60], ['Sword in the stone', 1.6, 0.4], ['Pine tree', -4.6, -2.6], ['Pine tree', 4.6, -2.8]] },
    "Wizard's den": { cam: { d: 5.2, az: 8, tilt: 7, y: 0.1 }, sun: [-30, 45, 0.7, '#b8c8ff'], env: 'sunset', set: [['Stone floor', 0, 0], ...W3('Brick room wall', 2.75, -2.5, '#8a8478'), ['Cauldron', -1.15, -0.5], ['Potion shelf', 1.5, -2.25], ['Fireplace', -1.4, -2.2], ['Bookshelf', 0.35, -2.25], ['Candelabra', 1.45, -2.25, 0, 0.6, '', 1.2], ['Dragon egg', 1.9, -0.5], ['Crystals', 2.2, -1.2], ['Treasure chest', -2.2, 0.2, 60]], lamp: [-1.3, 0.7, -1.5, '#ff9a4a', 5], lamp2: [-1.1, 0.9, -0.2, '#5aff7a', 2] },
    'Space station': { cam: { d: 5.5, az: 0, tilt: 6, y: 0.1 }, sun: [-30, 50, 1.2, '#dfeaff'], env: 'studio', set: [['Tiled floor', 0, 0, 0, 1, '#8f99a5'], ...W3('Metal wall'), ['Space door', 0, -2.35], ['Control desk', -1.75, -1.35, 35], ['Energy core', 2.0, -1.8], ['Robot', 1.55, -0.3, -20], ['Sleeping pod', -2.2, 0.2, 60], ['Hologram', 0.95, -1.4]], lamp: [2.0, 1.2, -1.2, '#4ac8ff', 5] },
    'Moon base': { cam: { d: 7, az: 5, tilt: 5, y: 0.35 }, sun: [-45, 30, 2.8, '#ffffff'], env: 'studio', set: [['Moon ground', 0, 0], ['Space sky', 0, 0], ['Planet', -3.2, -5.4, 20, 1.3, '', 3.0], ['Rocket', 2.5, -2.9], ['Moon buggy', -1.9, -1.2, 40], ['Moon crater', 1.5, 0.3, 0, 0.6], ['Radar dish', -3.7, -3.2, 20], ['Flying saucer', 0.3, -4.4, 0, 0.8, '', 2.6], ['Boulders', 3.3, -0.6, 0, 0.7, '#9d9a93']] },
    Farm: { cam: { d: 6.6, az: -4, tilt: 5, y: 0.25 }, sun: [-35, 42, 2.4, '#fff0d0'], env: 'sky', set: [['Grass', 0, 0], ['Blue sky', 0, 0], ['Windmill', -3.0, -3.6], ['Tractor', 2.4, -1.9, -40], ['Cow', -1.9, -1.0, 40], ['Sheep', 0.9, -1.9, -30], ['Pig', 1.5, 0.3, -50], ['Chicken', -0.9, 0.8, 40], ['Picket fence', -0.6, -2.5], ['Picket fence', 1.4, -2.5], ['Oak tree', 4.2, -3.6, 0, 0.9], ['Pumpkin', -1.6, 0.6]] },
    'Birthday party': { cam: { d: 5.2, az: 0, tilt: 8, y: 0.05 }, sun: [-30, 45, 1.7, '#fff2e0'], env: 'studio', set: [['Wooden floor', 0, 0], ...W3('Plain wall', 2.75, -2.5, '#f5cdd6'), ['Dining table', -1.2, -1.4], ['Cake', -1.2, -1.4, 0, 1, '', 0.76], ['Cupcake', -0.75, -1.3, 0, 1, '', 0.76], ['Cupcake', -0.6, -1.5, 0, 1, '#f3c04c', 0.76], ['Popcorn', -1.75, -1.3, 0, 1, '', 0.76], ['Balloons', 1.5, -1.6], ['Balloons', -2.3, -1.9, 60], ['Present', 1.3, -0.6, 20], ['Present', 1.75, -0.8, -15, 0.8, '#d8392b'], ['Teddy bear', 2.1, -0.4, -25]] },
    'Film studio': { cam: { d: 5.8, az: 6, tilt: 6, y: 0.1 }, sun: [-35, 48, 1.8, '#ffffff'], env: 'studio', set: [['Tarmac', 0, 0, 0, 1, '#5a5c60'], ['Dark curtain', 0, -3.4], ['Green screen', 0, -1.7], ['Film camera', 2.0, 0.5, -130], ["Director's chair", -2.0, -0.1, 50], ['Stage light', -1.9, -1.2, 40], ['Stage light', 2.1, -1.2, -40], ['Clapperboard', -1.35, 0.6, 20]] },
    'Plain studio': { cam: { d: 4.4, az: 0, tilt: 4, y: 0.0 }, sun: [-35, 45, 1.9, '#ffffff'], env: 'studio', set: [['Studio backdrop', 0, 0]] }
  };
  const people = () => state.objs3D.filter(e => e.head);
  function clear(all) { const R = api.ensureRenderer3D(); state.objs3D.filter(e => e.set || (e.kind === 'light' && e.world)).forEach(e => { if (!all && !e.world) return; R.scene.remove(e.root); now.delete(e.id); Object.keys(state.anim.keys).forEach(k => { if (k.startsWith(e.id + '|')) delete state.anim.keys[k]; }); }); state.objs3D = state.objs3D.filter(e => !(e.set && (all || e.world)) && !(e.kind === 'light' && e.world)); if (!state.objs3D.some(e => e.id === state.sel3D)) state.sel3D = null; }
  function world(name, quiet) {
    if (!api.threeReady()) return;
    const w = WORLDS[name], R = api.ensureRenderer3D(); clear();
    w.set.forEach(([n, x, z, turn, size, color, y]) => { const e = entry(n, { x, z, turn, size: size || 1, color, y }); e.world = name; R.scene.add(e.root); state.objs3D.push(e); });
    [w.lamp, w.lamp2].forEach((l, i) => { if (!l) return; const e = api.lightEntry('point', { name: numbered('Set light'), px: X(l[0]), py: Y(FLOOR + l[1]), pz: Y(l[2]), color: l[3], power: l[4], world: name }); R.scene.add(e.root); state.objs3D.push(e); });
    // People come to the front and stand on the floor of the new world
    const p = people(); p.forEach((e, i) => { if (!e.body) return; e.px = X((i - (p.length - 1) / 2) * 0.8); e.pz = Y(0.35); e.py = Y(w.up || 0); });
    Object.assign(state.light3, { az: w.sun[0], el: w.sun[1], int: w.sun[2], color: w.sun[3] }); state.shadow3.on = 'off'; api.setEnv(w.env); view(w.cam);
    if (!quiet) { api.done(); sync(); }
  }

  /* ---------------------------------------------------------------- PUSHING THINGS AROUND: they stay on the floor */
  let held = null;
  const isBack = (e) => !!(e.set && back(e.set.name));
  const movable = (e) => e && !e.hide && ((e.set && !back(e.set.name)) || (e.body && state.objs3D.some(q => q.set)));
  function grab(p) {
    const e = api.pick(p); if (!movable(e)) return false;
    const T = three(), hit = api.rayAt(p).intersectObject(e.root, true)[0]; if (!hit) return false;
    const b = boxOf(e); held = { e, plane: new T.Plane(new T.Vector3(0, 1, 0), -hit.point.y), from: hit.point.clone(), at: [e.px, e.py, e.pz], small: !!e.set && little(b), p0: p, moved: false };
    // A small thing hangs from the pointer by its foot, so note how far away on the screen the foot is
    const C = api.ensureRenderer3D().camera, foot = new T.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2), q = foot.clone().project(C), s = api.uvToScreen((q.x + 1) / 2, (1 - q.y) / 2);
    held.off = [s.x - p.x, s.y - p.y]; held.foot = foot.y; held.mid = [foot.x - e.root.position.x, foot.z - e.root.position.z];
    return true;
  }
  function drag(p) {
    if (!held) return false;
    const T = three(), h = held, e = h.e; if (!h.moved && Math.hypot(p.x - h.p0.x, p.y - h.p0.y) < 5) return true; h.moved = true; state.sel3D = e.id;
    if (!(e.set && HANG[e.set.name])) {
      // It goes where the pointer is: small things onto the table, the shelf or the floor under it, large things along the floor
      const ray = api.rayAt({ x: p.x + h.off[0], y: p.y + h.off[1] }), rest = state.objs3D.filter(q => q !== e && !q.hide && q.set && !back(q.set.name)).map(q => q.root), nm = new T.Matrix3();
      const on = h.small && ray.intersectObjects(rest, true).find(q => q.object.visible && q.face && q.face.normal.clone().applyMatrix3(nm.getNormalMatrix(q.object.matrixWorld)).normalize().y > 0.7), at = on ? on.point : ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), h.small ? -FLOOR : -h.foot), new T.Vector3());
      if (at && Math.abs(at.x) < 12 && Math.abs(at.z) < 12) { e.px = X(at.x - h.mid[0]); e.pz = Y(at.z - h.mid[1]); if (h.small) e.py = Y(Math.max(FLOOR, at.y)); api.soon(); }
      return true;
    }
    const v = api.rayAt(p).ray.intersectPlane(h.plane, new T.Vector3()), d = v ? v.sub(h.from) : null; if (!d || d.length() > 12) return true;
    e.px = +(h.at[0] + X(d.x)).toFixed(4); e.pz = +(h.at[2] + Y(d.z)).toFixed(4);
    if (h.small && !HANG[e.set.name]) e.py = Y(surface(e, e.px * HALF * aspect(), e.pz * HALF));
    api.soon(); return true;
  }
  function drop() { if (!held) return false; const h = held; held = null; if (h.moved) api.done(); else { state.sel3D = h.e.id; api.done(); } sync(); return true; }

  /* ---------------------------------------------------------------- THE BOX OF THINGS */
  const dlg = $('setDialog'), CELL = 96, COLS = 20, EL = (t, c, s) => { const q = document.createElement(t); if (c) q.className = c; if (s) q.textContent = s; return q; };
  let show = 'Worlds', find = '';
  const pic = (i) => { const p = EL('i', 'set'); p.style.backgroundPosition = -(i % COLS) * CELL + 'px ' + -Math.floor(i / COLS) * CELL + 'px'; return p; };
  const NW = Object.keys(WORLDS).length;
  // Pieces newer than the preview sheet are photographed one at a time while their buttons are on screen
  const MORE = window.StudioSetData.extra || new Set(), shots = new Map();
  let studio = null, waiting = [], shooting = false;
  function photograph(name) {
    const T = three();
    if (!studio) {
      const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(192, 192, false);
      const s = new T.Scene(), l = new T.DirectionalLight(0xffffff, 2.2); l.position.set(-2, 3, 4); s.add(l, new T.HemisphereLight(0xffffff, 0x555560, 1.1));
      // A plain bright room to reflect, so metal and glass do not come out black
      const W = 16, H = 8, px = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) { const v = 60 + Math.floor(i / W) * 26 + (i % W === 4 || i % W === 11 ? 50 : 0); px.set([v, v, Math.min(255, v + 8), 255], i * 4); }
      const env = new T.DataTexture(px, W, H); env.mapping = T.EquirectangularReflectionMapping; env.colorSpace = T.SRGBColorSpace; env.needsUpdate = true; s.environment = env; s.environmentIntensity = 0.6;
      studio = { r, s, c: new T.PerspectiveCamera(28, 1, 0.01, 60) };
    }
    const g = build(name), box = new T.Box3().setFromObject(g), ball = box.getBoundingSphere(new T.Sphere()), d = ball.radius / Math.sin(14 * RAD) * 1.02;
    studio.s.add(g); studio.c.position.set(ball.center.x + d * 0.42, ball.center.y + d * 0.34, ball.center.z + d * 0.84); studio.c.lookAt(ball.center); studio.r.render(studio.s, studio.c); studio.s.remove(g);
    g.traverse(o => { if (o.isMesh) { if (!o.userData.surface && o.material.map) o.material.map.dispose(); o.geometry.dispose(); o.material.dispose(); } });
    return studio.r.domElement.toDataURL();
  }
  const paint = (p, url) => { p.style.backgroundImage = 'url(' + url + ')'; p.style.backgroundPosition = '0 0'; p.style.backgroundSize = 'contain'; };
  function develop() {
    if (!waiting.length || !dlg.open || window.ThreeKitError) { shooting = false; return; }
    if (!window.ThreeKit) { setTimeout(develop, 400); return; }
    const [p, name] = waiting.shift();
    // Long lists are shown as a dropdown of names, so only buttons actually on screen need a picture
    if (p.getClientRects().length) { try { if (!shots.has(name)) shots.set(name, photograph(name)); paint(p, shots.get(name)); } catch (err) { console.warn('No preview for ' + name, err); } }
    setTimeout(develop, 0);
  }
  function cell(name, i, fn) {
    const b = EL('button', 'face'), p = pic(i); b.type = 'button';
    if (MORE.has(name)) { p.style.backgroundImage = 'none'; if (shots.has(name)) paint(p, shots.get(name)); else waiting.push([p, name]); }
    b.append(p, EL('span', '', name)); b.addEventListener('click', fn); return b;
  }
  function fill() {
    const words = find.trim().toLowerCase(), kinds = ['Worlds', ...Object.keys(D)]; waiting = [];
    $('setKinds').replaceChildren(...kinds.map(k => { const b = EL('button', 'btn small', k); b.type = 'button'; b.setAttribute('aria-pressed', !words && k === show); b.addEventListener('click', () => { show = k; find = $('setFind').value = ''; fill(); }); return b; }));
    const out = []; if (words ? true : show === 'Worlds') Object.keys(WORLDS).forEach((n, i) => { if (!words || n.toLowerCase().includes(words)) out.push(cell(n, i, () => { dlg.close(); world(n); api.showToast('Welcome to: ' + n + '. Drag anything to move it.'); })); });
    LIST.forEach(([n, g], i) => { if (words ? (n + ' ' + g).toLowerCase().includes(words) : g === show) out.push(cell(n, NW + i, () => { const e = add(n); if (e) { if (!$('setStay').checked) dlg.close(); api.showToast(e.name + ' is in. Drag it where you want it.'); } })); });
    $('setGrid').replaceChildren(...out); if (!out.length) $('setGrid').append(EL('p', 'hint', 'Nothing with that name. Try another word.')); $('setGrid').scrollTop = 0; if (waiting.length && !shooting) { shooting = true; setTimeout(develop, 150); }
  }
  const open = (k) => { if (k) show = k; find = $('setFind').value = ''; fill(); dlg.showModal(); };
  $('btnWorlds').addEventListener('click', () => open('Worlds')); $('btnSetAdd').addEventListener('click', () => open(show === 'Worlds' ? 'Living room' : show)); $('setClose').addEventListener('click', () => dlg.close()); $('setFind').addEventListener('input', (ev) => { find = ev.target.value; fill(); });
  $('btnSetClear').addEventListener('click', () => { clear(true); api.done(); sync(); });
  const sel = () => { const e = state.objs3D.find(q => q.id === state.sel3D); return e && e.set ? e : null; }, act = (id, fn) => $(id).addEventListener('click', () => { const e = sel(); if (e) { fn(e); api.done(); sync(); } });
  act('setTurn', e => { e.ry = ((e.ry + 45 + 180) % 360) - 180; }); act('setBig', e => { e.s = +clamp(e.s * 1.2, 0.05, 20).toFixed(3); }); act('setSmall', e => { e.s = +clamp(e.s / 1.2, 0.05, 20).toFixed(3); }); $('setCopy').addEventListener('click', () => { if (sel()) { api.duplicate(); sync(); } }); $('setGone').addEventListener('click', () => { if (sel()) { api.remove(); api.done(); sync(); } });
  $('setColor').addEventListener('change', (ev) => { const e = sel(); if (e) { e.set = { ...e.set, color: ev.target.value }; api.done(); } });
  function sync() { const e = sel(); $('setBar').classList.toggle('hidden', !e); if (e) { $('setName').textContent = e.name; $('setColor').value = e.set.color || (window.StudioElements.has(e.set.name) ? window.StudioElements.KINDS[e.set.name].color : (WHERE.has(e.set.name) ? D[WHERE.get(e.set.name)][e.set.name] : window.StudioCatalog.spec(e.set.name))[0]); } $('btnSetClear').classList.toggle('hidden', !state.objs3D.some(q => q.set)); }
  return { worldPic: (n) => pic(Object.keys(WORLDS).indexOf(n)), D, LIST, WORLDS, count: LIST.length, build, check, add, place, world, clear, trace, grab, drag, drop, open, sync, entry, isBack, has: () => state.objs3D.some(e => e.set), get holding() { return !!held; } };
};
