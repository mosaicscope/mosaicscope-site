/* Hair and skin that move, for MosaicScope Studio.

   Hair: a few hundred guide locks are simulated (inertia, gravity, wind, stiffness, no stretching, no going
   through the head) and every other lock follows its three nearest guides.
   Skin: 64 soft points (muscles.js) hang on springs and hold on to their neighbours, so the soft parts trail
   behind the muscles and the jaw. A poke or pull adds a new point wherever the pointer lands.
   Settings live in e.soft, so they undo, duplicate and save like everything else. On the timeline the motion
   advances one step per frame from the start of the clip, so an export always looks the same. */
window.StudioHeadPhysics = function (api) {
  'use strict';
  const { state } = api;
  const $ = (id) => document.getElementById(id);
  const three = () => window.ThreeKit.THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DEF = { sway: 60, stiff: 35, weight: 45, wind: 0, windTurn: 90, wobble: 35, firm: 55, power: 100, shine: 45, pores: 50, sweat: 0 };
  const PRESETS = {
    Natural: {}, Still: { sway: 0, weight: 0, wobble: 0 }, Silky: { sway: 85, stiff: 10, weight: 70 }, Bouncy: { sway: 100, stiff: 55, weight: 20, wobble: 65, firm: 40 },
    Jelly: { sway: 90, stiff: 20, wobble: 100, firm: 5 }, Windy: { sway: 80, stiff: 12, weight: 50, wind: 55 }, Storm: { sway: 100, stiff: 4, weight: 45, wind: 100, wobble: 60, sweat: 80 },
    'Zero gravity': { sway: 55, stiff: 3, weight: -45, wind: 6 }, Underwater: { sway: 100, stiff: 3, weight: -15, wind: 16, wobble: 45, firm: 15, sweat: 100 }
  };
  const SLIDERS = [['sway', 'Hair swing', 0, 100], ['stiff', 'Hair stiffness', 0, 100], ['weight', 'Hair weight', -100, 100], ['wind', 'Wind', 0, 100], ['windTurn', 'Wind direction', 0, 360], ['power', 'Muscle strength', 0, 150], ['wobble', 'Skin wobble', 0, 100], ['firm', 'Skin firmness', 0, 100], ['shine', 'Skin shine', 0, 100], ['pores', 'Skin texture', 0, 100], ['sweat', 'Wet look', 0, 100]];
  const HAIR = [['size', 'Hair length', 0.3, 2.5, 1], ['thick', 'Hair thickness', 0.4, 2.5, 1], ['curl', 'Extra curl', 0, 3, 0], ['fine', 'Individual hairs', 1, 4, 1]];
  const soft = (e) => Object.assign({}, DEF, e.soft);
  const store = new WeakMap(), BODY = window.StudioBody;
  const hash = (n) => { const s = Math.sin(n * 78.233 + 1.3) * 43758.5453; return s - Math.floor(s); };

  /* ---------------------------------------------------------------- HAIR */
  function hairSim(mesh, half) {
    const g = mesh.geometry, st = g.userData.strands, seg = g.userData.seg;
    if (!st || !st.length || seg < 4) return null;
    const rest = g.attributes.position.array.slice(), n = seg + 1, G = Math.min(260, st.length), step = st.length / G, R = new Float32Array(G * n * 3), len = new Float32Array(G * n);
    for (let i = 0; i < G; i++) {
      const b = st[Math.floor(i * step)];
      for (let k = 0; k < n; k++) for (let a = 0; a < 3; a++) R[(i * n + k) * 3 + a] = rest[(b + k * 3 + 1) * 3 + a];
      for (let k = 1; k < n; k++) { const o = (i * n + k) * 3; len[i * n + k] = Math.hypot(R[o] - R[o - 3], R[o + 1] - R[o - 2], R[o + 2] - R[o - 1]); }
    }
    // The three nearest guides of every lock, nearest counting most
    const near = new Uint16Array(st.length * 3), w = new Float32Array(st.length * 3);
    for (let s = 0; s < st.length; s++) {
      const o = (st[s] + 1) * 3, best = [[1e9, 0], [1e9, 0], [1e9, 0]];
      for (let i = 0; i < G; i++) { const r = i * n * 3, d = (rest[o] - R[r]) ** 2 + (rest[o + 1] - R[r + 1]) ** 2 + (rest[o + 2] - R[r + 2]) ** 2; if (d < best[2][0]) { best[2] = [d, i]; best.sort((a, b) => a[0] - b[0]); } }
      const inv = best.map(b => 1 / (b[0] + 1e-5)), sum = inv[0] + inv[1] + inv[2];
      for (let k = 0; k < 3; k++) { near[s * 3 + k] = best[k][1]; w[s * 3 + k] = inv[k] / sum; }
    }
    return { mesh, rest, st, n, G, R, len, near, w, p: R.slice(), q: R.slice(), half };
  }
  function hairStep(H, rel, down, wind, o, dt, t) {
    const { p, q, R, len, n, G, half } = H, m = rel, sway = o.sway / 100, stiff = o.stiff / 100, pull = o.weight / 100 * 9 * half.y * dt * dt, damp = Math.pow(0.12, dt), hold = 1 - Math.pow(1 - (0.0025 + stiff * stiff * 0.5), dt * 60);
    let moved = 0;
    for (let i = 0; i < G; i++) for (let k = 1; k < n; k++) {
      const j = (i * n + k) * 3, f = k / (n - 1);
      let x = p[j], y = p[j + 1], z = p[j + 2], u = q[j], v = q[j + 1], w = q[j + 2];
      if (m) {
        // What stayed still in the room has moved as seen from the head
        const X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Z = m[2] * x + m[6] * y + m[10] * z + m[14], U = m[0] * u + m[4] * v + m[8] * w + m[12], V = m[1] * u + m[5] * v + m[9] * w + m[13], W = m[2] * u + m[6] * v + m[10] * w + m[14];
        x += (X - x) * sway; y += (Y - y) * sway; z += (Z - z) * sway; u += (U - u) * sway; v += (V - v) * sway; w += (W - w) * sway;
      }
      const gust = wind[3] ? wind[3] * dt * dt * half.y * (0.55 + 0.45 * Math.sin(t * 2.1 + R[j] * 2.5 + i * 0.05) + 0.35 * Math.sin(t * 7.3 + R[j + 1] * 5 + hash(i) * 4)) * f : 0;
      let a = x + (x - u) * damp + down[0] * pull + wind[0] * gust, b = y + (y - v) * damp + down[1] * pull + wind[1] * gust, c = z + (z - w) * damp + down[2] * pull + wind[2] * gust;
      const h = hold * (1 - 0.7 * f);
      a += (R[j] - a) * h; b += (R[j + 1] - b) * h; c += (R[j + 2] - c) * h;
      // Stay outside the head
      const hy = Math.max(-0.4, b / half.y), rr = Math.hypot(a / half.x, hy, c / half.z);
      if (rr < 1.02 && b / half.y > -0.95) { const s = 1.02 / (rr || 1); a *= s; c *= s; if (b > 0) b *= s; }
      // A lock bends in one soft curve and never folds: each piece is carried along by the piece above it
      if (k > 1) { const e = j - 3, B = 0.1 + 0.3 * stiff; a += (R[j] + p[e] - R[e] - a) * B; b += (R[j + 1] + p[e + 1] - R[e + 1] - b) * B; c += (R[j + 2] + p[e + 2] - R[e + 2] - c) * B; }
      // Never stretch
      const dx = a - p[j - 3], dy = b - p[j - 2], dz = c - p[j - 1], s = len[i * n + k] / (Math.hypot(dx, dy, dz) || 1);
      a = p[j - 3] + dx * s; b = p[j - 2] + dy * s; c = p[j - 1] + dz * s;
      moved = Math.max(moved, Math.abs(a - p[j]) + Math.abs(b - p[j + 1]) + Math.abs(c - p[j + 2]));
      q[j] = x; q[j + 1] = y; q[j + 2] = z; p[j] = a; p[j + 1] = b; p[j + 2] = c;
    }
    return moved / half.y / dt;
  }
  function hairApply(H) {
    const { p, R, n, st, near, w, rest } = H, at = H.mesh.geometry.attributes.position, A = at.array;
    for (let s = 0; s < st.length; s++) {
      const a = near[s * 3] * n, b = near[s * 3 + 1] * n, c = near[s * 3 + 2] * n, x = w[s * 3], y = w[s * 3 + 1], z = w[s * 3 + 2];
      for (let k = 1; k < n; k++) for (let q = 0; q < 3; q++) {
        const i = (a + k) * 3 + q, j = (b + k) * 3 + q, l = (c + k) * 3 + q, d = (p[i] - R[i]) * x + (p[j] - R[j]) * y + (p[l] - R[l]) * z, o = (st[s] + k * 3) * 3 + q;
        A[o] = rest[o] + d; A[o + 3] = rest[o + 3] + d; A[o + 6] = rest[o + 6] + d;
      }
    }
    at.needsUpdate = true;
  }

  /* ---------------------------------------------------------------- SKIN */
  function spot(h, x, y, z, r, k) {
    const P = h.S.pos, id = [], w = [];
    for (let i = 0; i < P.length / 3; i++) {
      const a = P[i * 3], b = P[i * 3 + 1], c = P[i * 3 + 2], d = Math.hypot(a - x, b - y, c - z) / r;
      if (d > 2) continue;
      // Full in the middle, and the skin around a dent rises a little. The eye sockets stay put
      const eye = Math.exp(-((Math.abs(a) - 0.31) ** 2 + (b - 0.05) ** 2) / 0.028) * (c > 0 ? 1 : 0), v = (Math.exp(-d * d * 1.7) - 0.12 * Math.exp(-((d - 1.4) ** 2) * 9)) * (1 - eye);
      if (Math.abs(v) > 0.004) { id.push(i); w.push(v); }
    }
    return { x, y, z, r, k, id, w, d: [0, 0, 0], q: [0, 0, 0], age: 0, held: null };
  }
  function skinStep(S, m, o, dt, push) {
    const wob = o.wobble / 100, K = 60 + 900 * (o.firm / 100) ** 2, damp = Math.pow(0.02 + 0.12 * (1 - o.firm / 100), dt);
    let moved = 0;
    const was = S.spots.map(s => s.d.slice()), most = 0.035 + 0.25 * Math.max(0, wob - 0.5);
    S.spots.forEach((s, si) => {
      if (s.held) { for (let a = 0; a < 3; a++) { s.q[a] = s.d[a]; s.d[a] += (s.held[a] - s.d[a]) * Math.min(1, dt * 22); } moved = 1; return; }
      const loose = s.poke ? 1 : s.k * wob, l = [s.x + s.d[0], s.y + s.d[1], s.z + s.d[2]];
      for (let a = 0; a < 3; a++) {
        const carry = m ? clamp((m[a] * l[0] + m[a + 4] * l[1] + m[a + 8] * l[2] + m[a + 12] - l[a]) * loose, -0.15, 0.15) : 0, d = s.d[a] + carry, v = (s.d[a] - s.q[a]) * damp;
        let n = d + v - Math.min(0.9, K / (0.4 + s.k) * dt * dt) * d;
        if (s.node !== undefined) {
          // The skin has already moved with its muscle; the weight under it follows late
          if (push) n -= clamp(push[s.node * 3 + a], -0.12, 0.12) * loose * 0.75;
          let near = 0; for (const j of s.near) near += was[j][a];
          n += (near / (s.near.length || 1) - d) * Math.min(0.4, dt * 9);
        }
        { const top = s.node !== undefined ? Math.min(most, s.r * 0.9) : s.r * 0.9; n = clamp(n, -top, top); }
        s.q[a] = d; s.d[a] = n;
        moved = Math.max(moved, Math.abs(n - d) / dt, Math.abs(n));
      }
      s.age += dt;
    });
    S.spots = S.spots.filter(s => !s.poke || s.held || s.age < 0.4 || Math.max(...s.d.map(Math.abs), ...s.d.map((d, a) => Math.abs(d - s.q[a]) * 30)) > 0.0015);
    return moved;
  }

  /* ---------------------------------------------------------------- ONE STEP */
  const hairItem = (e) => e.parts && e.parts.items.find(i => i.type === 'hair');
  const has = (e) => !!(e.head || hairItem(e) || (e.parts && e.parts.items.some(i => i.type === 'eyes')));
  function setup(e) {
    const s = { host: e.partHost, rig: e.headRig, hairs: [], lashes: [], tune: '', spots: [], M: null, frame: state.anim.frame, due: 0, t: 0, jaw: null, shake: 0, energy: 0 };
    if (e.partHost) e.partHost.children.forEach(m => { if (m.geometry && m.geometry.userData.strands && m.geometry.userData.kind === 'hair') { const h = hairSim(m, e.partHalf); if (h) s.hairs.push(h); } });
    if (e.partHost) e.partHost.traverse(m => { if (m.isMesh && m.geometry.userData.lash) s.lashes.push({ m, d: m.geometry.userData.lash, g: Array.from({ length: window.StudioEyes.GROUPS }, () => ({ off: [0, 0, 0], vel: [0, 0, 0], prev: null })) }); });
    if (e.headRig) {
      const nodes = e.headRig.M.nodes, sum = new Float32Array(e.headRig.S.info.length);
      s.spots = nodes.map((q, i) => Object.assign(spot(e.headRig, q.x, q.y, q.z, q.r * 0.95, q.k), { node: i, near: nodes.map((b, j) => [j, Math.hypot(b.x - q.x, b.y - q.y, b.z - q.z)]).filter(b => b[0] !== i && b[1] < 0.42).sort((a, b) => a[1] - b[1]).slice(0, 5).map(b => b[0]) }));
      // Together the points never move the skin further than one of them would
      s.spots.forEach(q => q.id.forEach((v, i) => { sum[v] += Math.max(0, q.w[i]); }));
      s.spots.forEach(q => { q.w = q.w.map((w, i) => w / Math.max(1, sum[q.id[i]])); });
      e.headRig.soft = (A) => s.spots.forEach(({ id, w, d }) => { if (Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) < 1e-5) return; for (let i = 0; i < id.length; i++) { const o = id[i] * 3; A[o] += d[0] * w[i]; A[o + 1] += d[1] * w[i]; A[o + 2] += d[2] * w[i]; } });
    }
    store.set(e, s);
    return s;
  }
  /* Each lash bunch is a small spring: it is left behind when the lid or the head moves, then swings back */
  function lashStep(e, s, dt) {
    if (!s.lashes.length) return 0;
    const T = three(), it = e.parts.items.find(i => i.type === 'eyes') || {}, o = window.StudioEyes.read(it, 'eyes'), w = Math.PI * 2 * (4 + 9 * o.lashStiff), zeta = 0.14 + 0.35 * o.lashStiff, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, P = new T.Vector3(), inv = new T.Matrix3();
    let en = 0;
    e.root.updateMatrixWorld(true);
    s.lashes.forEach(L => {
      const { m, d, g } = L;
      inv.setFromMatrix4(m.matrixWorld).invert();
      g.forEach((q, i) => {
        P.fromArray(d.roots[i]).applyMatrix4(m.matrixWorld);
        const move = q.prev ? q.prev.clone().sub(P).applyMatrix3(inv) : new T.Vector3();
        q.prev = P.clone();
        [move.x, move.y, move.z].forEach((c, k) => {
          const reach = d.brow ? 2.4 : 1, want = clamp(c / dt * 0.035 * reach, -d.span * 0.22, d.span * 0.22) * o.lashSwing;
          for (let j = 0; j < n; j++) { q.vel[k] += (w * w * (want - q.off[k]) - 2 * zeta * w * q.vel[k]) * h; q.off[k] = clamp(q.off[k] + q.vel[k] * h, -d.span * (d.brow ? 0.24 : 0.13), d.span * (d.brow ? 0.24 : 0.13)); }
          en = Math.max(en, Math.abs(q.vel[k]) * 3);
        });
      });
      const at = m.geometry.attributes.position, A = at.array;
      for (let i = 0; i < d.t.length; i++) { const a = Math.floor(d.g[i]), b = Math.min(g.length - 1, a + 1), f = d.g[i] - a, k = d.t[i] * d.t[i]; for (let c = 0; c < 3; c++) A[i * 3 + c] = d.rest[i * 3 + c] + (g[a].off[c] * (1 - f) + g[b].off[c] * f) * k; }
      at.needsUpdate = true;
    });
    return en;
  }
  function calm(s) { s.lashes.forEach(L => { L.g.forEach(q => { q.off = [0, 0, 0]; q.vel = [0, 0, 0]; q.prev = null; }); L.m.geometry.attributes.position.array.set(L.d.rest); L.m.geometry.attributes.position.needsUpdate = true; }); if (s.body) BODY.calm(s.body); s.hairs.forEach(H => { H.p.set(H.R); H.q.set(H.R); }); s.spots = s.spots.filter(q => !q.poke); s.spots.forEach(q => { q.d = [0, 0, 0]; q.q = [0, 0, 0]; }); }
  // Called for every object each time the scene is drawn
  function frame(e) {
    const s0 = store.get(e), t0 = s0 ? s0.t : 0, R = e.bodyRig;
    frameHead(e);
    const s = store.get(e);
    if (!R || !s) return;
    if (s.body !== R) { s.body = R; BODY.calm(R); }
    // The body gives and settles; its chest breathes while the clip runs
    const dt = s === s0 ? Math.max(0, Math.min(0.35, s.t - t0)) : 0;
    e.root.updateMatrixWorld(true);
    s.energy = Math.max(s.energy, BODY.step(R, dt, s.t, e.body.soft) * 0.4);
    const inks = window.StudioMaker && JSON.stringify(e.body.tattoos || []);
    if (inks && (R.inked || '[]') !== inks) { window.StudioMaker.ink(R, e.body.tattoos); R.inked = inks; }
    if (e.handTrack) { let k = null; for (const q of e.handTrack) { if (q.f > state.anim.frame) break; k = q; } if (k) { R.B.handL = k.L; R.B.handR = k.R; } }
    BODY.update(R, false, state.anim.frame ? 0.5 - 0.5 * Math.cos(s.t * Math.PI * 2 / 3.8) : 0);
    if (e.headRig.neckMoved && e.headRig.neckMoved()) api.pose(e);
  }
  function frameHead(e) {
    if (!has(e) || !e.partHost && !e.headRig) return;
    let s = store.get(e);
    if (!s || s.host !== e.partHost || s.rig !== e.headRig) s = setup(e);
    const o = soft(e), T = three(), an = state.anim, host = e.partHost || e.headRig.group;
    if (e.headRig) { const m = e.headRig.mat; if (e.headRig.power !== o.power / 100) { e.headRig.power = o.power / 100; api.pose(e); } m.roughness = clamp(0.88 - o.shine * 0.0078 - o.sweat * 0.002, 0.08, 1); m.normalScale.setScalar(o.pores * 0.0065); m.clearcoat = 0.06 + o.sweat * 0.0094; m.clearcoatRoughness = 0.45 - o.sweat * 0.0037; }
    if (e.headRig) { const key = JSON.stringify(Object.entries(o).filter(([k]) => /^(m[gh]_|twitch)/.test(k))), h = e.headRig; h.tune = o; h.time = an.frame !== s.frame ? an.frame / an.fps : s.t; if (key !== s.tune) { s.tune = key; api.pose(e); } }
    e.root.updateMatrixWorld(true);
    const M = host.matrixWorld.clone();
    if (!s.M) s.M = M.clone();
    let dt = 0;
    if (an.frame !== s.frame) {
      const n = an.frame - s.frame;
      s.frame = an.frame;
      if (n < 0 || n > 8) { calm(s); s.M = M; s.t = an.frame / an.fps; s.jaw = null; show(e, s); return; }
      dt = n / an.fps; s.t = an.frame / an.fps; s.due = 0;
    } else if (s.due) { dt = Math.min(0.05, s.due); s.due = 0; s.t += dt; }
    if (!dt) { if (!an.playing && !an.exporting && differs(M, s.M)) wake(); return; }
    const rel = M.clone().invert().multiply(s.M);
    s.M = M;
    if (s.shake > 0) { s.shake = Math.max(0, s.shake - dt); const a = Math.cos((1.1 - s.shake) * 15) * s.shake * 6 * dt; rel.premultiply(new T.Matrix4().makeRotationY(a)).premultiply(new T.Matrix4().makeRotationZ(a * 0.5)); }
    const el = rel.elements, jump = Math.hypot(el[12], el[13], el[14]);
    if (jump > 2.5) { calm(s); show(e, s); return; }
    const still = !differs(rel, null), inv = new T.Matrix3().setFromMatrix4(M.clone().invert()), dir = (x, y, z) => { const v = new T.Vector3(x, y, z).applyMatrix3(inv).normalize(); return [v.x, v.y, v.z]; };
    // Styled hair already hangs, so only the change from upright pulls on it. Negative weight floats
    const g = dir(0, -1, 0), down = o.weight >= 0 ? [g[0], g[1] + 1, g[2]] : g, a = o.windTurn * Math.PI / 180, wd = dir(Math.sin(a), 0.12, Math.cos(a)), wind = [...wd, (o.wind / 100) ** 1.4 * 42];
    let push = null;
    if (e.headRig) e.headRig.time = s.t;
    if (e.headRig) { const at = e.headRig.M.at; if (s.jaw) push = at.map((c, i) => c - s.jaw[i]); s.jaw = at.slice(); }
    const N = Math.max(1, Math.round(dt * 60)), h = dt / N;
    let en = 0;
    for (let i = 0; i < N; i++) {
      const m = i || still ? null : el;
      if (o.sway || o.weight || o.wind) s.hairs.forEach(H => { en = Math.max(en, hairStep(H, m, down, wind, o, h, s.t - dt + (i + 1) * h)); });
      if (s.spots.length) en = Math.max(en, skinStep(s, m, o, h, i ? null : push) * 0.5);
    }
    show(e, s);
    s.energy = Math.max(en, s.shake, lashStep(e, s, dt));
  }
  function show(e, s) { if (e.headRig) api.pose(e); s.hairs.forEach(hairApply); }
  function differs(A, B) { const a = A.elements; for (let i = 0; i < 16; i++) if (Math.abs(a[i] - (B ? B.elements[i] : i % 5 === 0 ? 1 : 0)) > 1e-5) return true; return false; }

  /* ---------------------------------------------------------------- LIVE
     Runs only while something is still moving, and never under ray tracing, which would start over each time. */
  let raf = 0, last = 0, quiet = 0;
  const list = () => state.objs3D.filter(e => !e.hide && has(e));
  function wake() { quiet = 0; if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(ts) {
    raf = 0;
    const l = list();
    if (!l.length || state.anim.playing || state.anim.exporting || api.tracing()) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 1 / 60;
    last = ts;
    let busy = false;
    l.forEach(e => { const s = store.get(e); if (!s) return; s.due += dt; if (s.energy > 0.02 || s.spots.some(q => q.held) || soft(e).wind > 0 || soft(e).twitch > 0) busy = true; });
    quiet = busy ? 0 : quiet + 1;
    state.obj3DDirty = true;
    api.render();
    if (quiet < 20) raf = requestAnimationFrame(tick); else l.forEach(e => { store.get(e).due = 0; });
  }
  function shake(e) { const s = store.get(e); if (s) { s.shake = 1.1; wake(); } }

  /* ---------------------------------------------------------------- POKE AND PULL */
  let poking = false, hold = null;
  function setPoke(on) { poking = on; $('btnPoke').setAttribute('aria-pressed', on); if (on) api.showToast('Press the skin to dent it, or drag to pull it'); }
  function pokeDown(hit, camera) {
    const e = target();
    if (!poking || !e || !e.headRig || !hit || hit.object.name !== 'headSkin') return false;
    const T = three(), s = store.get(e), inv = e.headRig.group.matrixWorld.clone().invert(), p = hit.point.clone().applyMatrix4(inv), n = hit.face.normal, q = spot(e.headRig, p.x, p.y, p.z, 0.26, 1);
    q.poke = true; q.held = [-n.x * 0.09, -n.y * 0.09, -n.z * 0.09];
    s.spots.push(q);
    hold = { q, inv, start: q.held.slice(), plane: new T.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new T.Vector3()), hit.point), from: p };
    wake();
    return true;
  }
  function pokeMove(ray) {
    if (!hold) return false;
    const at = ray.intersectPlane(hold.plane, new (three().Vector3)());
    if (at) { at.applyMatrix4(hold.inv).sub(hold.from); const l = at.length(), k = l ? Math.min(l, 0.42) / l : 0, f = Math.min(1, l * 8); hold.q.held = [at.x, at.y, at.z].map((c, i) => c * k + hold.start[i] * (1 - f)); }
    return true;
  }
  function pokeUp() { if (!hold) return false; hold.q.held = null; hold.q.age = 0; hold = null; wake(); return true; }

  /* ---------------------------------------------------------------- PANEL */
  const target = () => { const e = api.sel3D(); return e && has(e) ? e : null; };
  let timer = 0;
  const changed = () => { state.obj3DDirty = true; api.render(); wake(); clearTimeout(timer); timer = setTimeout(() => api.commitSoon(), 200); };
  function syncPanel() {
    const e = target();
    $('softSec').classList.toggle('hidden', !e);
    if (!e) { if (poking) setPoke(false); return; }
    const o = soft(e), it = hairItem(e);
    SLIDERS.forEach(([k]) => { const s = $('param-soft-' + k); if (document.activeElement !== s) s.value = o[k]; });
    $('hairRow').classList.toggle('hidden', !it);
    if (it) HAIR.forEach(([k, , , , d]) => { const s = $('param-hair-' + k); if (document.activeElement !== s) s.value = it[k] === undefined ? d : it[k]; });
    $('btnPoke').classList.toggle('hidden', !e.head);
    $('softPresets').querySelectorAll('button').forEach(b => { const q = Object.assign({}, DEF, PRESETS[b.textContent]); b.setAttribute('aria-pressed', SLIDERS.every(([k]) => q[k] === o[k])); });
  }
  function slider(box, id, label, a, b, step, fn) {
    const d = document.createElement('div'), l = document.createElement('label'), s = document.createElement('input');
    l.textContent = label; l.htmlFor = s.id = id; s.type = 'range'; s.className = 'slider'; s.min = a; s.max = b; s.step = step;
    s.addEventListener('input', () => fn(+s.value));
    d.append(l, s); $(box).append(d);
  }
  SLIDERS.forEach(([k, label, a, b]) => slider('softSliders', 'param-soft-' + k, label, a, b, 1, v => { const e = target(); if (!e) return; e.soft = Object.assign({}, e.soft, { [k]: v }); changed(); syncPanel(); }));
  HAIR.forEach(([k, label, a, b]) => { let t = 0; slider('hairRow', 'param-hair-' + k, label, a, b, 0.05, v => { const e = target(), it = e && hairItem(e); if (!it) return; it[k] = v; clearTimeout(t); t = setTimeout(changed, 80); }); });
  Object.keys(PRESETS).forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = n; b.addEventListener('click', () => { const e = target(); if (!e) return; e.soft = Object.assign({}, DEF, PRESETS[n]); changed(); shake(e); syncPanel(); }); $('softPresets').append(b); });
  $('btnShake').addEventListener('click', () => { const e = target(); if (e) shake(e); });
  $('btnPoke').addEventListener('click', () => setPoke(!poking));
  return { frame, syncPanel, pokeDown, pokeMove, pokeUp, wake, active: () => list().length > 0, get poking() { return poking; } };
};
