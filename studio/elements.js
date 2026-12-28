/* Water, fire, smoke and gas for MosaicScope Studio.

   Water: about a thousand particles solved as position based fluid (Macklin and Muller, 2013), so it keeps its
   volume, sloshes, pours and splashes. Its surface is rebuilt every step and ray traces as clear water.
   Fire and gas: air on a 3D grid (stable fluids): it carries heat, smoke and fuel, rises or sinks, swirls, and
   stays free of gaps and pile-ups through a pressure solve. Flames are fuel burning, not a picture.
   Both are simplified for animation; they are not engineering tools. One unit is about one metre.
   They are set objects, so they can be dragged, copied, undone and saved like anything else. */
window.StudioElements = (function () {
  'use strict';
  const three = () => window.ThreeKit.THREE, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

  const KINDS = {
    'Water tank': { water: 'slosh', color: '#8ec9ff' }, 'Water tap': { water: 'tap', color: '#8ec9ff' }, 'Water splash': { water: 'splash', color: '#8ec9ff' },
    'Rain on a pool': { drops: 'rain', color: '#9fd2ff' }, 'Dripping water': { drops: 'drip', color: '#9fd2ff' }, 'Droplet burst': { drops: 'burst', color: '#9fd2ff' },
    'Campfire': { gas: { fuel: 1, smoke: 0, heat: 1, buoy: 1, weight: 0.12, soot: 0.3, fade: 0.55, cool: 1.9, radius: 0.19, swirl: 1 }, color: '#77736f' },
    'Torch flame': { gas: { fuel: 1, smoke: 0, heat: 1, buoy: 1.15, weight: 0.08, soot: 0.12, fade: 0.9, cool: 2.6, radius: 0.09, swirl: 1 }, color: '#6d6a67' },
    'Smoke plume': { gas: { fuel: 0, smoke: 1, heat: 0.6, buoy: 1.5, weight: 0.08, soot: 0, fade: 0.16, cool: 0.3, radius: 0.075, swirl: 0.8 }, color: '#8b8f96' },
    'Steam': { gas: { fuel: 0, smoke: 0.7, heat: 0.7, buoy: 1.6, weight: 0.03, soot: 0, fade: 0.7, cool: 0.6, radius: 0.07, swirl: 1.0 }, color: '#f2f4f8' },
    'Coloured smoke': { gas: { fuel: 0, smoke: 1, heat: 0.55, buoy: 1.3, weight: 0.1, soot: 0, fade: 0.14, cool: 0.3, radius: 0.06, swirl: 0.85 }, color: '#e0479e' },
    'Heavy gas': { gas: { fuel: 0, smoke: 1, heat: 0, buoy: 0, weight: 1, soot: 0, fade: 0.12, cool: 0.5, radius: 0.16, swirl: 0.6, high: 0.5 }, color: '#7fd34a' },
    'Low fog': { gas: { fuel: 0, smoke: 0.7, heat: 0, buoy: 0, weight: 0.55, soot: 0, fade: 0.1, cool: 0.5, radius: 0.34, swirl: 0.5, high: 0.16 }, color: '#dfe6f0' }
  };
  const OPTIONS = {
    water: [['amount', 'Amount of water', 20, 100, 70], ['thick', 'Thickness (water to honey)', 0, 100, 5], ['gravity', 'Gravity', 0, 200, 100], ['waves', 'Wave maker', 0, 100, 0]],
    drops: [['rate', 'How many drops', 10, 250, 100], ['size', 'Drop size', 50, 200, 100], ['gravity', 'Gravity', 10, 200, 100], ['wind', 'Wind', -100, 100, 0]],
    gas: [['amount', 'Flow from the source', 0, 200, 100], ['lift', 'Lift', 0, 200, 100], ['swirl', 'Swirl', 0, 250, 100], ['wind', 'Wind', -100, 100, 0]]
  };
  const typeOf = (K) => K.water ? 'water' : K.drops ? 'drops' : 'gas';
  const opt = (e, k) => { const list = OPTIONS[typeOf(KINDS[e.set.name])], v = e.set.opt && e.set.opt[k]; return v === undefined ? list.find(o => o[0] === k)[4] : v; };

  /* ---------------------------------------------------------------- WATER */
  const D = 0.042, H = 2 * D, H2 = H * H, MAXP = 1500, TW = 0.72, TD = 0.46, TH = 0.46, OUT = 0.66;
  const POLY = 315 / (64 * Math.PI * H ** 9), SPIKY = -45 / (Math.PI * H ** 6);
  const REST = (() => { let s = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const q = (i * i + j * j + k * k) * D * D; if (q < H2) s += POLY * (H2 - q) ** 3; } return s; })();
  const GX = Math.ceil(2 * OUT / H) + 2, GY = 22, GZ = GX;

  function water(mode) {
    const w = { mode, n: 0, x: new Float32Array(MAXP * 3), v: new Float32Array(MAXP * 3), p: new Float32Array(MAXP * 3), lam: new Float32Array(MAXP), dp: new Float32Array(MAXP * 3), in: new Uint8Array(MAXP), nb: new Int32Array(MAXP * 40), nn: new Uint8Array(MAXP), head: new Int32Array(GX * GY * GZ), next: new Int32Array(MAXP), t: 0, shake: 0 };
    return w;
  }
  function drop(w, x, y, z, vx = 0, vy = 0, vz = 0) {
    if (w.n >= MAXP) return;
    const i = w.n++, o = i * 3;
    w.x[o] = x + (rnd(i) - 0.5) * 0.004; w.x[o + 1] = y; w.x[o + 2] = z + (rnd(i + 7) - 0.5) * 0.004; w.v[o] = vx; w.v[o + 1] = vy; w.v[o + 2] = vz;
    w.in[i] = Math.abs(x) < TW / 2 && Math.abs(z) < TD / 2 ? 1 : 0;
  }
  const count = (amount) => Math.round(MAXP * 0.95 * amount / 100);
  function fillWater(w, amount) {
    w.n = 0; w.t = 0;
    if (w.mode === 'tap') return;
    // A tank starts with the water heaped to one side, so it rolls across; a splash has a ball of it held high
    const want = count(amount), ball = w.mode === 'splash' ? Math.round(want * 0.22) : 0, wide = w.mode === 'slosh' ? TW * 0.55 : TW;
    for (let y = D / 2; w.n < want - ball && y < 1; y += D) for (let x = -TW / 2 + D / 2; x < -TW / 2 + wide && w.n < want - ball; x += D) for (let z = -TD / 2 + D / 2; z < TD / 2 && w.n < want - ball; z += D) drop(w, x, y, z);
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (ball && x * x + y * y + z * z <= (Math.cbrt(ball * 0.24)) ** 2) drop(w, x * D, 0.75 + y * D, z * D);
  }
  const cell = (x, y, z) => clamp((x + OUT) / H | 0, 0, GX - 1) + GX * (clamp(y / H | 0, 0, GY - 1) + GY * clamp((z + OUT) / H | 0, 0, GZ - 1));
  function walls(w, i, a) {
    const o = i * 3, m = D * 0.4;
    let x = a[o], y = a[o + 1], z = a[o + 2];
    if (y < m) y = m;
    if (y > 1.6) y = 1.6;
    const inside = Math.abs(x) < TW / 2 && Math.abs(z) < TD / 2;
    // Glass holds water in (or out) below the rim; above the rim it is free to go over
    if (y < TH) {
      if (w.in[i]) { x = clamp(x, -TW / 2 + m, TW / 2 - m); z = clamp(z, -TD / 2 + m, TD / 2 - m); } else if (inside) { const gx = TW / 2 - Math.abs(x), gz = TD / 2 - Math.abs(z); if (gx < gz) x = Math.sign(x || 1) * (TW / 2 + m); else z = Math.sign(z || 1) * (TD / 2 + m); }
    } else w.in[i] = inside ? 1 : 0;
    a[o] = clamp(x, -OUT + m, OUT - m); a[o + 1] = y; a[o + 2] = clamp(z, -OUT + m, OUT - m);
  }
  function neighbours(w) {
    const { p, head, next, nb, nn, n } = w;
    head.fill(-1);
    for (let i = 0; i < n; i++) { const c = cell(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); next[i] = head[c]; head[c] = i; }
    for (let i = 0; i < n; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], cx = clamp((x + OUT) / H | 0, 0, GX - 1), cy = clamp(y / H | 0, 0, GY - 1), cz = clamp((z + OUT) / H | 0, 0, GZ - 1);
      let k = 0;
      for (let c = Math.max(0, cz - 1); c <= Math.min(GZ - 1, cz + 1); c++) for (let b = Math.max(0, cy - 1); b <= Math.min(GY - 1, cy + 1); b++) for (let a = Math.max(0, cx - 1); a <= Math.min(GX - 1, cx + 1); a++)
        for (let j = head[a + GX * (b + GY * c)]; j >= 0; j = next[j]) { if (j === i || k >= 40) continue; const dx = x - p[j * 3], dy = y - p[j * 3 + 1], dz = z - p[j * 3 + 2]; if (dx * dx + dy * dy + dz * dz < H2) nb[i * 40 + k++] = j; }
      nn[i] = k;
    }
  }
  function waterStep(w, dt, o, push) {
    w.t += dt;
    if (w.mode === 'tap' && w.n < count(o.amount)) { w.due = (w.due || 0) + dt * 230; for (let k = 0; w.due >= 1; w.due--, k++) drop(w, -0.16 + ((w.n % 3) - 1) * D * 0.8, 0.82, ((w.n / 3 | 0) % 2 - 0.5) * D * 0.8, 0.25, -1.1, 0); }
    const { x, v, p, lam, dp, nb, nn, n } = w, g = 9.81 * o.gravity / 100, wave = o.waves / 100 * 3.2 * Math.sin(w.t * 5.2), shake = w.shake > 0 ? Math.sin(w.shake * 17) * 9 * w.shake : 0;
    w.shake = Math.max(0, w.shake - dt);
    for (let i = 0; i < n; i++) {
      const j = i * 3;
      v[j] += (wave + shake + push[0]) * dt; v[j + 1] += (push[1] - g) * dt; v[j + 2] += push[2] * dt;
      for (let a = 0; a < 3; a++) p[j + a] = x[j + a] + v[j + a] * dt;
      walls(w, i, p);
    }
    neighbours(w);
    const sc = POLY * (H2 - (0.2 * H) ** 2) ** 3;
    for (let it = 0; it < 3; it++) {
      for (let i = 0; i < n; i++) {
        const a = i * 3; let rho = POLY * H2 ** 3, sx = 0, sy = 0, sz = 0, sum = 0;
        for (let k = 0; k < nn[i]; k++) {
          const b = nb[i * 40 + k] * 3, dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], r2 = dx * dx + dy * dy + dz * dz;
          if (r2 >= H2) continue;
          const r = Math.sqrt(r2) || 1e-6, q = H2 - r2, gr = SPIKY * (H - r) ** 2 / r / REST;
          rho += POLY * q * q * q; sx += gr * dx; sy += gr * dy; sz += gr * dz; sum += gr * gr * r2;
        }
        lam[i] = -Math.max(rho / REST - 1, -0.03) / (sum + sx * sx + sy * sy + sz * sz + 90);
      }
      for (let i = 0; i < n; i++) {
        const a = i * 3; let X = 0, Y = 0, Z = 0;
        for (let k = 0; k < nn[i]; k++) {
          const jj = nb[i * 40 + k], b = jj * 3, dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], r2 = dx * dx + dy * dy + dz * dz;
          if (r2 >= H2) continue;
          const r = Math.sqrt(r2) || 1e-6, c = POLY * (H2 - r2) ** 3 / sc, f = (lam[i] + lam[jj] - 0.00002 * c * c * c * c) * SPIKY * (H - r) ** 2 / r / REST;
          X += f * dx; Y += f * dy; Z += f * dz;
        }
        const m = Math.hypot(X, Y, Z), lim = m > D * 0.25 ? D * 0.25 / m : 1;
        dp[a] = X * lim; dp[a + 1] = Y * lim; dp[a + 2] = Z * lim;
      }
      for (let i = 0; i < n; i++) { p[i * 3] += dp[i * 3]; p[i * 3 + 1] += dp[i * 3 + 1]; p[i * 3 + 2] += dp[i * 3 + 2]; walls(w, i, p); }
    }
    for (let j = 0; j < n * 3; j++) v[j] = (p[j] - x[j]) / dt * 0.999;
    // Neighbours share a little of their speed: more of it makes the liquid thick
    const visc = 0.015 + o.thick / 100 * 0.45;
    for (let i = 0; i < n; i++) {
      const a = i * 3; let X = 0, Y = 0, Z = 0, c = 0;
      for (let k = 0; k < nn[i]; k++) { const b = nb[i * 40 + k] * 3; X += v[b] - v[a]; Y += v[b + 1] - v[a + 1]; Z += v[b + 2] - v[a + 2]; c++; }
      if (c) { dp[a] = v[a] + X / c * visc; dp[a + 1] = v[a + 1] + Y / c * visc; dp[a + 2] = v[a + 2] + Z / c * visc; } else { dp[a] = v[a]; dp[a + 1] = v[a + 1]; dp[a + 2] = v[a + 2]; }
    }
    for (let j = 0; j < n * 3; j++) v[j] = clamp(dp[j], -5, 5);
    x.set(p.subarray(0, n * 3));
  }

  // The skin of the water: a field round the particles, then surface nets
  const C = 0.03, SX = Math.ceil(2 * OUT / C) + 3, SY = 36, SZ = SX, FIELD = new Float32Array(SX * SY * SZ), VERT = new Int32Array(SX * SY * SZ);
  function surface(w) {
    FIELD.fill(0);
    const R = 0.066, R2 = R * R, x = w.x;
    let top = 0, lox = SX, hix = 0, loy = SY, hiy = 0, loz = SZ, hiz = 0;
    for (let i = 0; i < w.n; i++) {
      const px = (x[i * 3] + OUT) / C + 1, py = x[i * 3 + 1] / C + 1, pz = (x[i * 3 + 2] + OUT) / C + 1, r = R / C;
      const a = Math.max(1, Math.ceil(px - r)), b = Math.min(SX - 2, px + r | 0), c = Math.max(1, Math.ceil(py - r)), d = Math.min(SY - 2, py + r | 0), e = Math.max(1, Math.ceil(pz - r)), f = Math.min(SZ - 2, pz + r | 0);
      if (a > b || c > d || e > f) continue;
      lox = Math.min(lox, a); hix = Math.max(hix, b); loy = Math.min(loy, c); hiy = Math.max(hiy, d); loz = Math.min(loz, e); hiz = Math.max(hiz, f);
      top = Math.max(top, x[i * 3 + 1]);
      for (let k = e; k <= f; k++) for (let j = c; j <= d; j++) for (let q = a; q <= b; q++) { const s = ((q - px) ** 2 + (j - py) ** 2 + (k - pz) ** 2) * C * C / R2; if (s < 1) FIELD[q + SX * (j + SY * k)] += (1 - s) ** 3; }
    }
    const pos = [], idx = [], ISO = 0.42, id = (i, j, k) => i + SX * (j + SY * k), corner = [0, 1, SX, SX + 1, SX * SY, SX * SY + 1, SX * SY + SX, SX * SY + SX + 1], v = new Float32Array(8);
    for (let k = loz - 1; k <= hiz; k++) for (let j = loy - 1; j <= hiy; j++) for (let i = lox - 1; i <= hix; i++) {
      const at = id(i, j, k); let mask = 0;
      for (let c = 0; c < 8; c++) { v[c] = FIELD[at + corner[c]] - ISO; if (v[c] > 0) mask |= 1 << c; }
      if (!mask || mask === 255) continue;
      let X = 0, Y = 0, Z = 0, m = 0;
      for (let c = 0; c < 8; c++) for (let b = 1; b <= 4; b <<= 1) { const e = c | b; if (e === c || (v[c] > 0) === (v[e] > 0)) continue; const t = v[c] / (v[c] - v[e]); X += (c & 1) + (b === 1 ? t : 0); Y += (c >> 1 & 1) + (b === 2 ? t : 0); Z += (c >> 2) + (b === 4 ? t : 0); m++; }
      VERT[at] = pos.length / 3;
      pos.push((i + X / m - 1) * C - OUT, Math.max(0.002, (j + Y / m - 1) * C), (k + Z / m - 1) * C - OUT);
    }
    const quad = (a, b, c, d, flip) => flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
    for (let k = loz; k <= hiz; k++) for (let j = loy; j <= hiy; j++) for (let i = lox; i <= hix; i++) {
      const s = FIELD[id(i, j, k)] > ISO;
      if (s !== FIELD[id(i + 1, j, k)] > ISO) quad(VERT[id(i, j - 1, k - 1)], VERT[id(i, j, k - 1)], VERT[id(i, j - 1, k)], VERT[id(i, j, k)], !s);
      if (s !== FIELD[id(i, j + 1, k)] > ISO) quad(VERT[id(i - 1, j, k - 1)], VERT[id(i - 1, j, k)], VERT[id(i, j, k - 1)], VERT[id(i, j, k)], !s);
      if (s !== FIELD[id(i, j, k + 1)] > ISO) quad(VERT[id(i - 1, j - 1, k)], VERT[id(i, j - 1, k)], VERT[id(i - 1, j, k)], VERT[id(i, j, k)], !s);
    }
    // Two gentle passes take the bumps of single particles out of the surface
    for (let pass = 0; pass < 2; pass++) {
      const sum = new Float32Array(pos.length), n = new Uint16Array(pos.length / 3);
      for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) { const a = idx[t + e], b = idx[t + (e + 1) % 3]; for (let c = 0; c < 3; c++) { sum[a * 3 + c] += pos[b * 3 + c]; sum[b * 3 + c] += pos[a * 3 + c]; } n[a]++; n[b]++; }
      for (let i = 0; i < n.length; i++) if (n[i]) for (let c = 0; c < 3; c++) pos[i * 3 + c] += (sum[i * 3 + c] / n[i] - pos[i * 3 + c]) * 0.55;
    }
    w.top = top;
    return { pos, idx };
  }
  function drawWater(s) {
    const T = three(), { pos, idx } = surface(s.sim), g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    s.mesh.geometry.dispose(); s.mesh.geometry = g; s.mesh.visible = idx.length > 0;
  }

  /* ---------------------------------------------------------------- DROPLETS
     Each drop falls with gravity against air drag, so small ones drift and big ones fall fast. A falling drop is
     squashed from below, not tear shaped. A hard hit throws up smaller drops and a central jet, and the pool is a
     sheet of heights obeying the wave equation, so rings spread, cross each other and bounce off the sides. */
  const PW = 0.9, PD = 0.62, RX = 90, RZ = 62, LEVEL = 0.07, MAXD = 700;
  function rain(mode) { return { mode, d: [], h: new Float32Array(RX * RZ), vel: new Float32Array(RX * RZ), jets: [], due: 0, t: 0, n: 0, hits: 0, splashes: 0 }; }
  const hat = (w, x, z, push, r) => {
    const cx = Math.round((x / PW + 0.5) * (RX - 1)), cz = Math.round((z / PD + 0.5) * (RZ - 1)), R = Math.max(1, Math.round(r / PW * RX * 1.8));
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const a = cx + i, b = cz + j, q = (i * i + j * j) / (R * R); if (a > 0 && b > 0 && a < RX - 1 && b < RZ - 1 && q <= 1) w.vel[b * RX + a] -= push * (1 - q); }
  };
  const emit = (w, x, y, z, vx, vy, vz, r, child) => { if (w.d.length < MAXD) w.d.push({ x, y, z, vx, vy, vz, r, child }); };
  function dropStep(w, dt, o, push) {
    w.t += dt;
    const g = 9.81 * o.gravity / 100, size = o.size / 100, wind = o.wind / 100 * 3;
    const rate = (w.mode === 'drip' ? 1.6 : w.mode === 'burst' ? 0.55 : 90) * o.rate / 100;
    for (w.due += rate * dt; w.due >= 1; w.due--) {
      const n = w.n++, a = rnd(n * 3 + 1), b = rnd(n * 3 + 2), c = rnd(n * 3 + 3);
      if (w.mode === 'drip') emit(w, 0, 0.92, 0, 0, 0, 0, 0.017 * size, false);
      else if (w.mode === 'burst') for (let i = 0; i < 60; i++) { const u = i * 2.39996, s = Math.sqrt((i + 0.5) / 60); emit(w, Math.cos(u) * s * 0.07, 0.82 + (rnd(n + i) - 0.5) * 0.09, Math.sin(u) * s * 0.07, Math.cos(u) * s * 0.5, -0.3, Math.sin(u) * s * 0.5, (0.006 + 0.008 * rnd(i * 5 + n)) * size, false); }
      else emit(w, (a - 0.5) * PW * 0.94 - wind * 0.18, 1.0 + c * 0.15, (b - 0.5) * PD * 0.94, wind, -1.5, 0, (0.0035 + 0.0055 * c * c) * size, false);
    }
    const next = [];
    for (const d of w.d) {
      // Terminal speed grows with the square root of the radius
      const vt = 64 * Math.sqrt(d.r), rx = d.vx - wind, sp = Math.hypot(rx, d.vy, d.vz), k = g / (vt * vt) * sp;
      d.vx += (push[0] - k * rx) * dt; d.vy += (push[1] - g - k * d.vy) * dt; d.vz += (push[2] - k * d.vz) * dt;
      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      const i = Math.round((d.x / PW + 0.5) * (RX - 1)), j = Math.round((d.z / PD + 0.5) * (RZ - 1)), inside = i >= 0 && j >= 0 && i < RX && j < RZ, floor = inside ? LEVEL + w.h[j * RX + i] : 0;
      if (d.y - d.r * 0.5 > floor || d.vy > 0) { if (d.y < 3) next.push(d); continue; }
      if (!inside) continue;
      const speed = -d.vy, weber = 1000 * speed * speed * d.r * 2 / 0.072;
      w.hits++; hat(w, d.x, d.z, speed * d.r * (d.child ? 2.2 : 4.5), d.r);
      if (!d.child && weber > 80 && d.r > 0.0035) {
        w.splashes++;
        const n = Math.min(14, 4 + (weber / 90 | 0)), base = rnd(w.hits) * 6.283;
        for (let q = 0; q < n; q++) { const u = base + q / n * 6.283 + rnd(q + w.hits) * 0.5, out = speed * (0.12 + 0.13 * rnd(q * 7 + w.hits)); next.push({ x: d.x + Math.cos(u) * d.r, y: floor + d.r, z: d.z + Math.sin(u) * d.r, vx: Math.cos(u) * out, vy: speed * (0.18 + 0.22 * rnd(q * 11 + w.hits)), vz: Math.sin(u) * out, r: d.r * (0.22 + 0.2 * rnd(q * 3 + w.hits)), child: true }); }
        // The hole fills back in and shoots a bead straight up
        if (d.r > 0.008) w.jets.push({ t: 0.09, x: d.x, z: d.z, v: speed * 0.34, r: d.r * 0.55 });
      }
    }
    w.d = next.slice(0, MAXD);
    w.jets = w.jets.filter(q => { q.t -= dt; if (q.t > 0) return true; emit(w, q.x, LEVEL + q.r, q.z, 0, q.v, 0, q.r, true); return false; });
    // The wave equation on the pool, in small steps to stay calm
    const steps = Math.max(1, Math.ceil(dt * 240)), h = dt / steps, sx = PW / (RX - 1), c2 = 0.34 * 0.34 / (sx * sx);
    for (let s = 0; s < steps; s++) {
      for (let j = 1; j < RZ - 1; j++) for (let i = 1; i < RX - 1; i++) { const q = j * RX + i; w.vel[q] = (w.vel[q] + (w.h[q - 1] + w.h[q + 1] + w.h[q - RX] + w.h[q + RX] - 4 * w.h[q]) * c2 * h) * (1 - 0.9 * h); }
      for (let j = 1; j < RZ - 1; j++) for (let i = 1; i < RX - 1; i++) { const q = j * RX + i; w.h[q] = clamp(w.h[q] + w.vel[q] * h, -0.045, 0.045); }
      for (let i = 0; i < RX; i++) { w.h[i] = w.h[RX + i]; w.h[(RZ - 1) * RX + i] = w.h[(RZ - 2) * RX + i]; }
      for (let j = 0; j < RZ; j++) { w.h[j * RX] = w.h[j * RX + 1]; w.h[j * RX + RX - 1] = w.h[j * RX + RX - 2]; }
    }
  }
  function drawDrops(s) {
    const T = three(), w = s.sim, m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), k = new T.Vector3(), up = new T.Vector3(0, 1, 0), v = new T.Vector3();
    w.d.forEach((d, i) => {
      v.set(d.vx, d.vy, d.vz); const sp = v.length(), streak = 1 + Math.min(2.6, Math.max(0, sp - 1.2) * 0.6), flat = 1 - Math.min(0.3, d.r * sp * 7);
      if (sp > 1.2) { q.setFromUnitVectors(up, v.normalize()); k.set(d.r, d.r * streak, d.r); } else { q.identity(); k.set(d.r / Math.sqrt(flat), d.r * flat, d.r / Math.sqrt(flat)); }
      s.beads.setMatrixAt(i, m.compose(p.set(d.x, d.y, d.z), q, k));
    });
    s.beads.count = w.d.length; s.beads.instanceMatrix.needsUpdate = true;
    const pos = s.mesh.geometry.attributes.position;
    for (let i = 0; i < RX * RZ; i++) pos.setY(i, LEVEL + w.h[i]);
    pos.needsUpdate = true; s.mesh.geometry.computeVertexNormals();
  }

  /* ---------------------------------------------------------------- FIRE, SMOKE AND GAS */
  const NX = 32, NY = 58, NZ = 32, N = NX * NY * NZ, CELL = 0.029, SL = NX * NY;
  function gas() {
    const f = () => new Float32Array(N);
    return { u: f(), v: f(), w: f(), T: f(), s: f(), f: f(), a: f(), b: f(), c: f(), d: f(), e: f(), g: f(), p: f(), div: f(), cx: f(), cy: f(), cz: f(), m: f(), lo: f(), hi: f(), lo2: f(), hi2: f(), n: 0, t: 0 };
  }
  function gasStep(G, dt, K, o, push) {
    const { u, v, w, T, s, f, p, div, cx, cy, cz, m } = G;
    G.n++; G.t += dt;
    // The source: a disc that flickers. Heavy gas pours from higher up, fire from the floor
    const flow = o.amount / 100, r = K.radius / CELL, high = Math.round((K.high || 0.05) * NY), flick = G.n * 0.37;
    for (let k = 1; k < NZ - 1; k++) for (let j = high; j < high + 2; j++) for (let i = 1; i < NX - 1; i++) {
      const q = Math.hypot(i - NX / 2 + 0.5, k - NZ / 2 + 0.5) / r;
      if (q >= 1 || flow <= 0) continue;
      const x = i + NX * j + SL * k, puff = 0.45 + 1.1 * rnd((i >> 2) * 31 + (k >> 2) * 17 + Math.floor(flick) * 7), a = (1 - q * q) * flow * puff;
      if (K.fuel) { f[x] = Math.min(1.5, f[x] + a * dt * 9); T[x] = Math.max(T[x], 0.45 * a); }
      if (K.smoke) s[x] = Math.min(1.2, s[x] + a * K.smoke * dt * 6);
      if (K.heat) T[x] = Math.max(T[x], K.heat * 0.9 * a);
      // What comes out of the source is already on its way up
      if (K.heat && !K.fuel) v[x] = Math.max(v[x], 16 * a * K.buoy * o.lift / 100);
      const stir = K.heat ? 22 : 6;
      u[x] += (rnd(G.n * 13 + x) - 0.5) * stir * a * dt; w[x] += (rnd(G.n * 17 + x) - 0.5) * stir * a * dt;
    }
    // Burning, buoyancy, weight and wind (speeds are in cells a second)
    const lift = o.lift / 100, wind = o.wind / 100 * 30, cool = Math.exp(-K.cool * dt), fade = Math.exp(-K.fade * dt);
    for (let x = 0; x < N; x++) {
      if (f[x] > 0.001 && T[x] > 0.15) { const burn = Math.min(f[x], f[x] * dt * 5.5 + dt * 0.08); f[x] -= burn; T[x] = Math.min(1.4, T[x] + burn * 2.3); s[x] = Math.min(1.2, s[x] + burn * K.soot); }
      v[x] += (K.buoy * lift * T[x] * 105 - K.weight * s[x] * 34) * dt;
      if (wind || push[0]) { const hold = Math.min(1, s[x] * 3 + T[x] * 2); u[x] += (wind + push[0]) * hold * dt; w[x] += push[2] * hold * dt; }
      T[x] *= cool; s[x] *= fade; f[x] *= 0.995;
    }
    // Give back the small eddies the grid smooths away
    const swirl = K.swirl * o.swirl / 100 * 9;
    for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1, x = i + NX * j + SL * k; i < NX - 1; i++, x++) {
      cx[x] = (w[x + NX] - w[x - NX] - v[x + SL] + v[x - SL]) * 0.5; cy[x] = (u[x + SL] - u[x - SL] - w[x + 1] + w[x - 1]) * 0.5; cz[x] = (v[x + 1] - v[x - 1] - u[x + NX] + u[x - NX]) * 0.5; m[x] = Math.hypot(cx[x], cy[x], cz[x]);
    }
    for (let k = 2; k < NZ - 2; k++) for (let j = 2; j < NY - 2; j++) for (let i = 2, x = i + NX * j + SL * k; i < NX - 2; i++, x++) {
      const a = m[x + 1] - m[x - 1], b = m[x + NX] - m[x - NX], c = m[x + SL] - m[x - SL], l = Math.hypot(a, b, c) + 1e-5, q = swirl * dt / l;
      u[x] += (b * cz[x] - c * cy[x]) * q; v[x] += (c * cx[x] - a * cz[x]) * q; w[x] += (a * cy[x] - b * cx[x]) * q;
    }
    // Pressure keeps the air from piling up
    for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1, x = i + NX * j + SL * k; i < NX - 1; i++, x++) div[x] = (u[x + 1] - u[x - 1] + v[x + NX] - (j === 1 ? 0 : v[x - NX]) + w[x + SL] - w[x - SL]) * 0.5;
    for (let it = 0; it < 24; it++) for (let c = 0; c < 2; c++) for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1 + ((j + k + c) & 1), x = i + NX * j + SL * k; i < NX - 1; i += 2, x += 2) {
      const q = (p[x - 1] + p[x + 1] + (j === 1 ? p[x] : p[x - NX]) + p[x + NX] + p[x - SL] + p[x + SL] - div[x]) / 6;
      p[x] += 1.6 * (q - p[x]);
    }
    for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1, x = i + NX * j + SL * k; i < NX - 1; i++, x++) {
      u[x] -= (p[x + 1] - p[x - 1]) * 0.5; v[x] -= (p[x + NX] - (j === 1 ? p[x] : p[x - NX])) * 0.5; w[x] -= (p[x + SL] - p[x - SL]) * 0.5;
    }
    // Everything is carried along with the air
    const from = [u, v, w, T, s, f], to = [G.a, G.b, G.c, G.d, G.e, G.g];
    let fastest = 0;
    for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1, x = i + NX * j + SL * k; i < NX - 1; i++, x++) {
      const sp = u[x] * u[x] + v[x] * v[x] + w[x] * w[x]; if (sp > fastest) fastest = sp;
      const X = clamp(i - u[x] * dt, 0.5, NX - 1.5), Y = clamp(j - v[x] * dt, 0.5, NY - 1.5), Z = clamp(k - w[x] * dt, 0.5, NZ - 1.5), a = X | 0, b = Y | 0, c = Z | 0, fx = X - a, fy = Y - b, fz = Z - c, y = a + NX * b + SL * c;
      const w0 = (1 - fx) * (1 - fy) * (1 - fz), w1 = fx * (1 - fy) * (1 - fz), w2 = (1 - fx) * fy * (1 - fz), w3 = fx * fy * (1 - fz), w4 = (1 - fx) * (1 - fy) * fz, w5 = fx * (1 - fy) * fz, w6 = (1 - fx) * fy * fz, w7 = fx * fy * fz;
      { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (let c = 0; c < 8; c++) { const z = y + (c & 1) + (c & 2 ? NX : 0) + (c & 4 ? SL : 0), S = s[z], H_ = T[z]; if (S < a0) a0 = S; if (S > a1) a1 = S; if (H_ < b0) b0 = H_; if (H_ > b1) b1 = H_; } G.lo[x] = a0; G.hi[x] = a1; G.lo2[x] = b0; G.hi2[x] = b1; }
      for (let q = 0; q < 6; q++) { const A = from[q]; to[q][x] = A[y] * w0 + A[y + 1] * w1 + A[y + NX] * w2 + A[y + NX + 1] * w3 + A[y + SL] * w4 + A[y + SL + 1] * w5 + A[y + SL + NX] * w6 + A[y + SL + NX + 1] * w7; }
    }
    for (const [A, hat, lo, hi] of [[s, G.e, G.lo, G.hi], [T, G.d, G.lo2, G.hi2]]) {
      for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1, x = i + NX * j + SL * k; i < NX - 1; i++, x++) {
        if (hat[x] < 0.002 && A[x] < 0.002) { div[x] = hat[x]; continue; }
        const X = clamp(i + u[x] * dt, 0.5, NX - 1.5), Y = clamp(j + v[x] * dt, 0.5, NY - 1.5), Z = clamp(k + w[x] * dt, 0.5, NZ - 1.5), a = X | 0, b = Y | 0, c = Z | 0, fx = X - a, fy = Y - b, fz = Z - c, y = a + NX * b + SL * c;
        const back = ((hat[y] * (1 - fx) + hat[y + 1] * fx) * (1 - fy) + (hat[y + NX] * (1 - fx) + hat[y + NX + 1] * fx) * fy) * (1 - fz) + ((hat[y + SL] * (1 - fx) + hat[y + SL + 1] * fx) * (1 - fy) + (hat[y + SL + NX] * (1 - fx) + hat[y + SL + NX + 1] * fx) * fy) * fz;
        div[x] = clamp(hat[x] + 0.5 * (A[x] - back), lo[x], hi[x]);
      }
      for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1, x = i + NX * j + SL * k; i < NX - 1; i++, x++) hat[x] = div[x];
    }
    for (let q = 0; q < 6; q++) from[q].set(to[q]);
    G.fastest = Math.sqrt(fastest) * CELL;
  }
  function drawGas(s) {
    const G = s.sim, D8 = s.data, lit = new Float32Array(NX * NZ);
    let smoke = 0, hot = 0, burn = 0;
    for (let k = 0; k < NZ; k++) for (let j = NY - 1; j >= 0; j--) for (let i = 0; i < NX; i++) {
      const x = i + NX * j + SL * k, o = x * 4, c = i + NX * k, edge = clamp(Math.min(i, NX - 1 - i, k, NZ - 1 - k) / 5, 0, 1) * clamp((NY - 2 - j) / 18, 0, 1), d = G.s[x] * edge;
      D8[o] = Math.min(255, d * 255); D8[o + 1] = Math.min(255, G.T[x] * edge * 200); D8[o + 2] = 255 * Math.exp(-lit[c] * 0.55); D8[o + 3] = 255;
      lit[c] += d;
      if (d > 0.04 || G.T[x] > 0.2) smoke++;
      if (G.T[x] > hot) hot = G.T[x];
      burn += G.f[x];
    }
    s.tex.needsUpdate = true;
    G.volume = smoke * CELL ** 3 * 1000; G.hot = hot; G.burn = burn * CELL ** 3 * 1000;
    if (s.light) { s.light.intensity = Math.min(3.5, burn * 0.035) * (0.85 + 0.3 * rnd(G.n)); }
  }
  const VERT_SH = 'varying vec3 vPos; varying vec3 vEye; void main(){ vPos = position; vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const FRAG_SH = `precision highp float; precision highp sampler3D;
    uniform sampler3D vol; uniform vec3 size; uniform vec3 tint; uniform float thick; uniform float fire; varying vec3 vPos; varying vec3 vEye;
    void main(){
      vec3 ro = vEye, rd = normalize(vPos - vEye), lo = vec3(-size.x * 0.5, 0.0, -size.z * 0.5), hi = vec3(size.x * 0.5, size.y, size.z * 0.5);
      vec3 a = (lo - ro) / rd, b = (hi - ro) / rd, mn = min(a, b), mx = max(a, b);
      float t = max(max(mn.x, mn.y), max(mn.z, 0.0)), end = min(mx.x, min(mx.y, mx.z)), dt = length(size) / 90.0;
      t += dt * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      vec3 col = vec3(0.0); float A = 0.0;
      for (int i = 0; i < 100; i++) {
        if (t > end || A > 0.98) break;
        vec4 q = texture(vol, (ro + rd * t - lo) / size);
        float d = q.r * thick, h = q.g * 1.275;
        float sa = 1.0 - exp(-d * dt * 30.0);
        col += (1.0 - A) * sa * tint * (0.12 + 1.05 * q.b);
        A += (1.0 - A) * sa;
        if (fire > 0.5 && h > 0.22) {
          vec3 flame = mix(vec3(0.55, 0.04, 0.0), vec3(1.0, 0.36, 0.02), smoothstep(0.22, 0.55, h));
          flame = mix(flame, vec3(1.0, 0.82, 0.32), smoothstep(0.55, 0.85, h));
          flame = mix(flame, vec3(1.0, 0.97, 0.86), smoothstep(0.88, 1.2, h));
          float glow = smoothstep(0.22, 0.75, h) * dt * 17.0;
          col += (1.0 - A * 0.55) * flame * glow;
          A += (1.0 - A) * glow * 0.45;
        }
        t += dt;
      }
      if (A < 0.004 && max(col.r, col.g) < 0.004) discard;
      gl_FragColor = vec4(min(col, vec3(1.0)), min(A, 1.0));
      #include <colorspace_fragment>
    }`;

  /* ---------------------------------------------------------------- THE OBJECT IN THE SCENE */
  const MADE = new WeakMap();
  function build(name, color) {
    const T = three(), K = KINDS[name], tint = new T.Color(color || K.color), g = new T.Group();
    const solid = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    let s;
    if (K.drops) {
      const wet = new T.MeshPhysicalMaterial({ color: tint, transparent: true, opacity: 0.72, roughness: 0.02, ior: 1.333, clearcoat: 1, specularIntensity: 1, envMapIntensity: 2 });
      const geo = new T.PlaneGeometry(PW, PD, RX - 1, RZ - 1).rotateX(-Math.PI / 2).translate(0, LEVEL, 0);
      const mesh = solid(geo, new T.MeshPhysicalMaterial({ color: '#3f7ea8', transparent: true, opacity: 0.86, roughness: 0.04, metalness: 0.25, clearcoat: 1, envMapIntensity: 1.8 }), 0, 0, 0);
      const tile = new T.MeshPhysicalMaterial({ color: '#2b3440', roughness: 0.4 });
      solid(new T.BoxGeometry(PW + 0.05, 0.02, PD + 0.05), tile, 0, 0, 0);
      [[0, PD / 2 + 0.012, PW + 0.05, 0.025], [0, -PD / 2 - 0.012, PW + 0.05, 0.025], [PW / 2 + 0.012, 0, 0.025, PD], [-PW / 2 - 0.012, 0, 0.025, PD]].forEach(([x, z, w, d]) => solid(new T.BoxGeometry(w, 0.13, d), tile, x, 0.065, z));
      if (K.drops === 'drip') solid(new T.CylinderGeometry(0.02, 0.026, 0.12, 20), new T.MeshPhysicalMaterial({ color: '#d9dee4', metalness: 1, roughness: 0.16 }), 0, 1.0, 0);
      const beads = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), wet, MAXD); beads.count = 0; beads.frustumCulled = false; beads.userData.volume = true; g.add(beads);
      s = { water: false, drops: true, mesh, beads, sim: null, mode: K.drops };
    } else if (K.water) {
      const glass = new T.MeshPhysicalMaterial({ color: '#dceaf2', transparent: true, opacity: 0.1, roughness: 0.03, clearcoat: 1, depthWrite: false, side: T.DoubleSide }), rim = new T.MeshPhysicalMaterial({ color: '#c7d3dc', roughness: 0.15, metalness: 0.4 }), base = new T.MeshPhysicalMaterial({ color: '#39414c', roughness: 0.5 });
      solid(new T.BoxGeometry(TW + 0.03, 0.02, TD + 0.03), base, 0, -0.01, 0);
      [[0, TD / 2 + 0.006, TW, 0.008], [0, -TD / 2 - 0.006, TW, 0.008], [TW / 2 + 0.006, 0, 0.008, TD], [-TW / 2 - 0.006, 0, 0.008, TD]].forEach(([x, z, w, d]) => { solid(new T.BoxGeometry(w, TH, d), glass, x, TH / 2, z).userData.pane = true; solid(new T.BoxGeometry(w + 0.012, 0.012, d + 0.012), rim, x, TH, z); });
      if (K.water === 'tap') { const chrome = new T.MeshPhysicalMaterial({ color: '#d9dee4', metalness: 1, roughness: 0.16 }); solid(new T.CylinderGeometry(0.025, 0.025, 0.9, 20), chrome, -0.44, 0.45, 0); solid(new T.CylinderGeometry(0.03, 0.03, 0.32, 20), chrome, -0.31, 0.9, 0).rotation.z = Math.PI / 2; solid(new T.CylinderGeometry(0.034, 0.03, 0.07, 20), chrome, -0.16, 0.87, 0); }
      const water = new T.MeshPhysicalMaterial({ color: tint, transparent: true, opacity: 0.58, roughness: 0.03, ior: 1.333, clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, side: T.DoubleSide, envMapIntensity: 1.6 });
      const mesh = solid(new T.BufferGeometry(), water, 0, 0, 0);
      mesh.userData.water = true;
      s = { water: true, mesh, sim: null, mode: K.water };
    } else {
      const data = new Uint8Array(N * 4), tex = new T.Data3DTexture(data, NX, NY, NZ);
      tex.format = T.RGBAFormat; tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
      const size = new T.Vector3(NX * CELL, NY * CELL, NZ * CELL);
      const mat = new T.ShaderMaterial({ vertexShader: VERT_SH, fragmentShader: FRAG_SH, uniforms: { vol: { value: tex }, size: { value: size }, tint: { value: tint }, fire: { value: KINDS[name].gas.fuel }, thick: { value: name === 'Steam' ? 0.55 : name === 'Low fog' ? 0.6 : 1 } }, transparent: true, depthWrite: false, premultipliedAlpha: true });
      const box = solid(new T.BoxGeometry(size.x, size.y, size.z).translate(0, size.y / 2, 0), mat, 0, 0, 0);
      box.userData.volume = true; box.receiveShadow = false; box.renderOrder = 5;
      const stone = new T.MeshPhysicalMaterial({ color: '#4a4440', roughness: 0.85 }), wood = new T.MeshPhysicalMaterial({ color: '#4a2e1b', roughness: 0.8 });
      if (name === 'Campfire') { for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; solid(new T.DodecahedronGeometry(0.055 + 0.02 * rnd(i)), stone, Math.cos(a) * 0.25, 0.035, Math.sin(a) * 0.25); } for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, l = solid(new T.CylinderGeometry(0.028, 0.034, 0.34, 10), wood, Math.cos(a) * 0.08, 0.06, Math.sin(a) * 0.08); l.rotation.set(0, -a, Math.PI / 2 - 0.35); } }
      else if (name === 'Torch flame') solid(new T.CylinderGeometry(0.045, 0.028, 0.09, 16), wood, 0, 0.03, 0);
      else solid(new T.CylinderGeometry(K.radius * 0.9, K.radius, 0.035, 28), new T.MeshPhysicalMaterial({ color: '#2c3036', roughness: 0.45, metalness: 0.6 }), 0, K.high ? K.high * size.y - 0.03 : 0.015, 0);
      let light = null;
      if (K.fuel) { light = new T.PointLight('#ff8a30', 0, 4, 1.6); light.position.set(0, 0.28, 0); g.add(light); }
      s = { water: false, data, tex, sim: null, light, box };
    }
    MADE.set(g, s);
    return g;
  }

  /* ---------------------------------------------------------------- TIME */
  const at = new WeakMap(), elementOf = (e) => (e.set && KINDS[e.set.name] && MADE.get(e.root.children[0])) || null;
  function reset(s, e) {
    if (s.water) { s.sim = water(s.mode); fillWater(s.sim, opt(e, 'amount')); s.amount = opt(e, 'amount'); }
    else s.sim = s.drops ? rain(s.mode) : gas();
  }
  function advance(s, e, seconds, push) {
    const K = KINDS[e.set.name], o = Object.fromEntries(OPTIONS[typeOf(K)].map(([k]) => [k, opt(e, k)])), t0 = performance.now();
    if (s.water) {
      if (s.amount !== o.amount && s.mode !== 'tap') { fillWater(s.sim, o.amount); s.amount = o.amount; }
      const n = clamp(Math.round(seconds * 75), 1, 6);
      for (let i = 0; i < n; i++) waterStep(s.sim, seconds / n, o, push);
      drawWater(s);
    } else if (s.drops) {
      const n = clamp(Math.round(seconds * 60), 1, 6);
      for (let i = 0; i < n; i++) dropStep(s.sim, seconds / n, o, push);
      drawDrops(s);
    } else {
      const n = clamp(Math.round(seconds * 30), 1, 3);
      for (let i = 0; i < n; i++) gasStep(s.sim, seconds / n, K.gas, o, push.map(c => c / CELL));
      drawGas(s);
    }
    s.ms = performance.now() - t0;
  }
  // Called for every object each time the scene is placed
  let api = null, raf = 0, last = 0, paused = false;
  function frame(e) {
    const s = elementOf(e); if (!s) return;
    const T = three(), an = api.state.anim;
    let m = at.get(s);
    e.root.updateMatrixWorld(true);
    const where = new T.Vector3().setFromMatrixPosition(e.root.matrixWorld);
    if (!m) {
      m = { frame: an.frame, due: 0, p: where.clone(), v: new T.Vector3() };
      at.set(s, m); reset(s, e);
      // It is already going when it appears
      for (let i = 0; i < (s.water ? (s.mode === 'slosh' ? 14 : 2) : s.drops ? 24 : 45); i++) advance(s, e, 1 / 30, [0, 0, 0]);
    }
    let dt = 0;
    if (an.frame !== m.frame) {
      const n = an.frame - m.frame; m.frame = an.frame;
      if (n < 0) { reset(s, e); dt = 1 / an.fps; } else dt = Math.min(4, n) / an.fps;
      m.due = 0;
    } else if (m.due) { dt = m.due; m.due = 0; }
    if (dt) {
      // Moving the tank or the fire is felt inside it
      const vel = where.clone().sub(m.p).divideScalar(dt), acc = vel.clone().sub(m.v).divideScalar(dt);
      m.p.copy(where); m.v.copy(vel);
      const inv = e.root.getWorldQuaternion(new T.Quaternion()).invert();
      const push = (s.water || s.drops ? acc.clone().multiplyScalar(-1).clampLength(0, 14) : vel.clone().multiplyScalar(-6).clampLength(0, 5)).applyQuaternion(inv);
      advance(s, e, dt, push.toArray());
    }
    wake();
  }
  function wake() { if (!raf && !paused) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(ts) {
    raf = 0;
    const an = api.state.anim, list = api.state.objs3D.filter(e => !e.hide && elementOf(e));
    if (!list.length || paused) return;
    raf = requestAnimationFrame(tick);
    if (an.playing || an.exporting || api.tracing() || !api.showing()) { last = 0; return; }
    if (last && ts - last < 33) return;
    const dt = last ? Math.min(1 / 24, (ts - last) / 1000) : 1 / 30;
    last = ts;
    list.forEach(e => { const m = at.get(elementOf(e)); if (m) m.due = dt; });
    api.state.obj3DDirty = true; api.render(); api.readout();
  }
  // Ray tracing draws the water as clear water. Flames and gas are drawn by the preview only, so they are left out
  function trace(on, list) {
    list.forEach(e => {
      const s = elementOf(e); if (!s) return;
      const gone = s.water ? (s.mesh.visible ? null : s.mesh) : s.drops ? s.beads : s.box;
      if (gone && on) { s.from = gone.parent; if (s.from) s.from.remove(gone); }
      else if (!on && s.from) { s.from.add(s.water ? s.mesh : s.drops ? s.beads : s.box); s.from = null; }
      if (s.water) { const m = s.mesh; if (on) { const T = three(); m.userData.quick = m.material; m.material = new T.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: 0, ior: 1.333, attenuationColor: m.material.color.clone(), attenuationDistance: 0.6, thickness: 0.3, side: T.DoubleSide }); } else if (m.userData.quick) { m.material.dispose(); m.material = m.userData.quick; delete m.userData.quick; } }
    });
  }
  function telemetry(e) {
    const s = elementOf(e); if (!s || !s.sim) return [];
    const w = s.sim;
    if (s.drops) return [['Drops in the air', String(w.d.length)], ['Hits on the pool', String(w.hits)], ['Splashes', String(w.splashes)], ['Fastest drop', w.d.reduce((m, d) => Math.max(m, Math.hypot(d.vx, d.vy, d.vz)), 0).toFixed(2) + ' m/s'], ['Time to compute', Math.round(s.ms || 0) + ' ms']];
    if (s.water) {
      let inTank = 0, sp = 0, fast = 0;
      for (let i = 0; i < w.n; i++) { const q = Math.hypot(w.v[i * 3], w.v[i * 3 + 1], w.v[i * 3 + 2]); sp += q; fast = Math.max(fast, q); if (Math.abs(w.x[i * 3]) < TW / 2 && Math.abs(w.x[i * 3 + 2]) < TD / 2) inTank++; }
      const L = D ** 3 * 1000; let E = 0; for (let j = 0; j < w.n * 3; j++) E += w.v[j] ** 2; E *= 0.5 * L;
      return [['Volume', (w.n * L).toFixed(1) + ' L'], ['In the tank', (inTank * L).toFixed(1) + ' L'], ['Spilled or in the air', ((w.n - inTank) * L).toFixed(1) + ' L'], ['Mass', (w.n * L).toFixed(1) + ' kg'], ['Highest point', ((w.top || 0) * 100).toFixed(0) + ' cm'], ['Average speed', (w.n ? sp / w.n : 0).toFixed(2) + ' m/s'], ['Fastest drop', fast.toFixed(2) + ' m/s'], ['Energy of motion', E.toFixed(1) + ' J'], ['Particles', String(w.n)], ['Time to compute', Math.round(s.ms || 0) + ' ms']];
    }
    const out = [['Cloud volume', (w.volume || 0).toFixed(0) + ' L'], ['Fastest flow', (w.fastest || 0).toFixed(2) + ' m/s']];
    if (KINDS[e.set.name].gas.fuel) out.push(['Unburnt fuel', (w.burn || 0).toFixed(2) + ' L'], ['Hottest point', 'about ' + Math.round(20 + (w.hot || 0) * 950) + ' °C']);
    return out.concat([['Grid', NX + ' × ' + NY + ' × ' + NZ], ['Time to compute', Math.round(s.ms || 0) + ' ms']]);
  }

  /* ---------------------------------------------------------------- PANEL */
  function panel(a) {
    api = a;
    const $ = (id) => document.getElementById(id), el = (t, c, x) => { const q = document.createElement(t); if (c) q.className = c; if (x) q.textContent = x; return q; };
    const sec = el('details', 'sec'), sum = el('summary'), body = el('div', 'sec-body stack');
    sec.id = 'elementSec'; sum.append(el('h3', '', 'Water, fire, smoke and gas')); sec.append(sum, body);
    $('faceSec').before(sec);
    const add = el('div', 'chips add'); add.setAttribute('role', 'group'); add.setAttribute('aria-label', 'Add an element');
    Object.keys(KINDS).forEach(n => { const b = el('button', 'btn small', n); b.type = 'button'; b.addEventListener('click', () => { api.add(n); sync(); }); add.append(b); });
    const tools = el('div', 'hidden stack'), name = el('h4'), row = el('div', 'row'), sliders = el('div', 'grid2'), out = el('dl', 'elreadout');
    const button = (text, fn) => { const b = el('button', 'btn small', text); b.type = 'button'; b.addEventListener('click', fn); row.append(b); return b; };
    const selected = () => api.state.objs3D.find(e => e.id === api.state.sel3D && elementOf(e));
    const redo = () => { api.state.obj3DDirty = true; api.render(); api.readout(); };
    button('Shake it', () => { const e = selected(); if (!e) return; const s = elementOf(e); if (s.water) s.sim.shake = 1.4; else if (s.drops) { for (let i = 0; i < s.sim.vel.length; i += 7) s.sim.vel[i] += (rnd(i) - 0.5) * 0.5; } else { for (let i = 0; i < s.sim.u.length; i++) if (s.sim.s[i] + s.sim.T[i] > 0.05) s.sim.u[i] += 25; } wake(); });
    button('Start again', () => { const e = selected(); if (!e) return; reset(elementOf(e), e); redo(); });
    const hold = button('Pause', () => { paused = !paused; hold.textContent = paused ? 'Carry on' : 'Pause'; hold.setAttribute('aria-pressed', paused); wake(); });
    tools.append(name, row, sliders, out);
    body.append(add, el('p', 'hint', 'Pick one to add it. Drag it to move it: what is inside feels the push.'), tools);
    let shown = '';
    function sync() {
      const e = selected();
      tools.classList.toggle('hidden', !e);
      if (!e) { shown = ''; return; }
      const type = typeOf(KINDS[e.set.name]);
      name.textContent = e.name;
      if (shown !== e.id) {
        shown = e.id; sliders.textContent = '';
        OPTIONS[type].forEach(([k, label, lo, hi]) => { const d = el('div'), l = el('label', '', label), s = el('input', 'slider'); l.htmlFor = s.id = 'param-el-' + k; s.type = 'range'; s.min = lo; s.max = hi; s.step = 1; s.value = opt(e, k); s.addEventListener('input', () => { const q = selected(); if (!q) return; q.set = { ...q.set, opt: { ...q.set.opt, [k]: +s.value } }; redo(); wake(); }); s.addEventListener('change', () => api.commit()); d.append(l, s); sliders.append(d); });
      }
      read();
    }
    function read() {
      const e = selected();
      if (!e || !sec.open) return;
      const rows = telemetry(e);
      if (out.children.length !== rows.length * 2) { out.textContent = ''; rows.forEach(() => out.append(el('dt'), el('dd'))); }
      rows.forEach(([k, v], i) => { out.children[i * 2].textContent = k; out.children[i * 2 + 1].textContent = v; });
    }
    sec.addEventListener('toggle', sync);
    return { sync, read, open: () => { sec.open = true; } };
  }
  return { KINDS, OPTIONS, build, frame, trace, telemetry, panel, has: (n) => !!KINDS[n], paused: () => paused };
})();
