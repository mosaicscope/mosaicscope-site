/* Moving points and sculpting, for MosaicScope Studio.

   Works on any 3D object: shapes, imported models, 3D text and the built-in heads. Points that share a place
   move together, so surfaces never split. Each finished stroke is kept as a numbered version (e.shape), which
   is all that undo has to remember. */
window.StudioSculpt = function (api) {
  'use strict';
  const { state } = api;
  const $ = (id) => document.getElementById(id);
  const three = () => window.ThreeKit.THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TOOLS = { points: 'Move points', grab: 'Grab', inflate: 'Inflate', dent: 'Push in', smooth: 'Smooth', flatten: 'Flatten', pinch: 'Pinch', twist: 'Twist' };
  const LIMIT = 400000;
  let tool = null, size = 0.3, power = 50, mirror = true, stroke = null, hover = null, seen = null, chosen = null, count = 0;
  const versions = new Map(), applied = new WeakMap(), nets = new WeakMap(), firsts = new WeakMap();

  const target = () => { const e = api.sel3D(); return e && e.kind !== 'light' ? e : null; };
  const meshes = (e) => { if (e.headRig) return [e.headRig.group.children[0]]; const l = []; e.root.traverse(o => { if (o.isMesh && !o.userData.decal) l.push(o); }); return l; };

  /* The points of one mesh, joined where they touch, with their neighbours */
  function net(m, e) {
    const g = m.geometry, head = e.headRig && m.name === 'headSkin', key = head ? e.headRig.S : g, had = nets.get(key);
    if (had) return had;
    const A = head ? e.headRig.S.pos : g.attributes.position.array, n = A.length / 3, of = new Uint32Array(n), map = new Map(), first = [];
    if (!g.boundingBox) g.computeBoundingBox();
    const q = 1e5 / (g.boundingBox.getSize(new (three().Vector3)()).length() || 1);
    for (let i = 0; i < n; i++) { const k = Math.round(A[i * 3] * q) + ',' + Math.round(A[i * 3 + 1] * q) + ',' + Math.round(A[i * 3 + 2] * q); let w = head ? undefined : map.get(k); if (w === undefined) { w = first.length; map.set(k, w); first.push(i); } of[i] = w; }
    const ix = g.index ? g.index.array : null, N = ix ? ix.length : n, near = first.map(() => new Set());
    for (let i = 0; i + 2 < N; i += 3) { const v = [0, 1, 2].map(k => ix ? ix[i + k] : i + k); if (v.some(k => k >= n)) continue; const [a, b, c] = v.map(k => of[k]); near[a].add(b).add(c); near[b].add(a).add(c); near[c].add(a).add(b); }
    const P = new Float32Array(first.length * 3);
    first.forEach((i, w) => { P[w * 3] = A[i * 3]; P[w * 3 + 1] = A[i * 3 + 1]; P[w * 3 + 2] = A[i * 3 + 2]; });
    const N0 = { P, of, near: near.map(s => [...s]), A, head, n };
    nets.set(key, N0);
    return N0;
  }
  function write(m, e, N) {
    const { A, P, of, n } = N;
    for (let i = 0; i < n; i++) { const w = of[i] * 3; A[i * 3] = P[w]; A[i * 3 + 1] = P[w + 1]; A[i * 3 + 2] = P[w + 2]; }
    if (N.head) { api.pose(e); return; }
    m.geometry.attributes.position.needsUpdate = true;
    normals(m.geometry, N);
    m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere();
  }
  // Smooth across seams, but keep edges that were made sharp on purpose
  function normals(g, N) {
    const old = N.sharp;
    g.computeVertexNormals();
    const at = g.attributes.normal, a = at.array;
    if (old === undefined) {
      // A shape is sharp-edged when points in one place face clearly different ways
      const s = new Float32Array(N.P.length), c = new Uint16Array(N.P.length / 3);
      for (let i = 0; i < N.n; i++) { const w = N.of[i]; c[w]++; for (let k = 0; k < 3; k++) s[w * 3 + k] += a[i * 3 + k]; }
      let hard = 0, many = 0;
      for (let w = 0; w < c.length; w++) if (c[w] > 1) { many++; if (Math.hypot(s[w * 3], s[w * 3 + 1], s[w * 3 + 2]) / c[w] < 0.9) hard++; }
      N.sharp = many ? hard / many > 0.4 : false;
    }
    if (N.sharp) return;
    const s = new Float32Array(N.P.length);
    for (let i = 0; i < N.n; i++) for (let k = 0; k < 3; k++) s[N.of[i] * 3 + k] += a[i * 3 + k];
    for (let i = 0; i < N.n; i++) { const w = N.of[i] * 3, l = Math.hypot(s[w], s[w + 1], s[w + 2]) || 1; for (let k = 0; k < 3; k++) a[i * 3 + k] = s[w + k] / l; }
    at.needsUpdate = true;
  }
  // Copies made with Duplicate share their points until one of them is changed
  function own(e) { if (e.headRig || applied.has(e)) return; meshes(e).forEach(m => { m.geometry = m.geometry.clone(); }); applied.set(e, { v: e.shape || 0, rig: null }); firsts.set(e, { geo: meshes(e).map(m => m.geometry.clone()) }); }
  function keep(e) {
    const v = ++count;
    versions.set(v, e.headRig ? { head: Float32Array.from(e.headRig.S.pos, (p, i) => p - e.headRig.S.base[i]) } : { geo: meshes(e).map(m => m.geometry.clone()) });
    if (versions.size > 160) versions.delete(versions.keys().next().value);
    return v;
  }
  function store(e) { const v = keep(e); e.shape = v; applied.set(e, { v, rig: e.headRig || null }); }
  // Called when the scene is drawn: puts back the version the object should have, after undo or a new head
  function check(e) {
    const v = e.shape || 0, a = applied.get(e), rig = e.headRig || null;
    if (rig && !rig.S.base) rig.S.base = rig.S.pos.slice();
    if (a ? a.v === v && a.rig === rig : !v && !rig) return;
    if (!a && !v) return;
    const s = v ? versions.get(v) : firsts.get(e);
    if (rig) { const S = rig.S; for (let i = 0; i < S.pos.length; i++) S.pos[i] = S.base[i] + (s && s.head ? s.head[i] : 0); nets.delete(S); api.pose(e); if (a) api.refit(e); }
    else if (s && s.geo) meshes(e).forEach((m, i) => { if (s.geo[i]) m.geometry = s.geo[i].clone(); });
    applied.set(e, { v, rig });
    chosen = null;
  }

  /* ---------------------------------------------------------------- STROKES */
  const ray = (p) => api.rayAt(p);
  function hitAt(p) { const e = target(); if (!e) return null; const l = meshes(e), h = ray(p).intersectObjects(l, false)[0]; return h ? { e, m: h.object, h } : null; }
  // Where the hit is on the resting surface, so posed characters and moving faces work too
  function spotOf(t) {
    const N = net(t.m, t.e), f = t.h.face, T = three(), v = [f.a, f.b, f.c], w = new T.Vector3(), at = new T.Vector3(), best = { d: 1e9, w: 0 };
    const inv = t.m.matrixWorld.clone().invert(), loc = t.h.point.clone().applyMatrix4(inv), p = v.map(i => t.m.getVertexPosition(i, new T.Vector3())), bc = new T.Vector3();
    T.Triangle.getBarycoord(loc, p[0], p[1], p[2], bc);
    v.forEach((i, k) => { if (i >= N.n) return; const q = N.of[i] * 3; w.set(N.P[q], N.P[q + 1], N.P[q + 2]); at.addScaledVector(w, [bc.x, bc.y, bc.z][k]); const d = p[k].distanceTo(loc); if (d < best.d) { best.d = d; best.w = N.of[i]; } });
    const s = new T.Vector3().setFromMatrixScale(t.m.matrixWorld), box = new T.Box3().setFromObject(t.e.root).getSize(new T.Vector3());
    return { N, at, w: best.w, n: f.normal.clone(), r: size * Math.max(box.x, box.y, box.z) * 0.5 / ((s.x + s.y + s.z) / 3) };
  }
  const fall = (d) => { const t = 1 - d * d; return t > 0 ? t * t : 0; };
  function around(N, at, r) { const id = [], w = [], P = N.P; for (let i = 0; i < P.length; i += 3) { const d = Math.hypot(P[i] - at.x, P[i + 1] - at.y, P[i + 2] - at.z) / r; if (d < 1) { id.push(i / 3); w.push(fall(d)); } } return { id, w }; }
  function pointNormals(N, id) { const n = new Map(), P = N.P; id.forEach(i => { let x = 0, y = 0, z = 0; const l = N.near[i], o = i * 3; let cx = 0, cy = 0, cz = 0; l.forEach(j => { cx += P[j * 3]; cy += P[j * 3 + 1]; cz += P[j * 3 + 2]; }); const k = l.length || 1; x = P[o] - cx / k; y = P[o + 1] - cy / k; z = P[o + 2] - cz / k; n.set(i, [x, y, z]); }); return n; }
  const flip = (v) => v.clone().setX(-v.x);

  function down(p, ev) {
    if (!tool) return false;
    let t = hitAt(p);
    if (tool === 'points') {
      const e = target(); if (!e) return false;
      const near = nearest(p, ev.pointerType === 'touch' ? 26 : 14);
      if (!near && !t) { chosen = null; api.redraw(); return false; }
      own(e);
      if (!near && t) t = hitAt(p);
      const m = near ? near.m : t.m, N = net(m, e), w = near ? near.w : spotOf(t).w;
      if (!chosen || chosen.m !== m) chosen = { m, set: new Set() };
      if (ev.shiftKey) { if (chosen.set.has(w)) chosen.set.delete(w); else chosen.set.add(w); api.redraw(); sync(); return true; }
      if (!chosen.set.has(w)) chosen.set = new Set([w]);
      const at = new (three().Vector3)(...N.P.subarray(w * 3, w * 3 + 3));
      begin(e, m, N, at, p, near ? near.world : t.h.point);
      sync();
      return true;
    }
    if (!t) return false;
    own(t.e);
    t = hitAt(p);
    const s = spotOf(t);
    begin(t.e, t.m, s.N, s.at, p, t.h.point, s);
    if (tool !== 'grab' && tool !== 'twist') dab(p);
    return true;
  }
  function begin(e, m, N, at, p, world, s) {
    const T = three(), box = new T.Box3().setFromObject(e.root).getSize(new T.Vector3()), sc = new T.Vector3().setFromMatrixScale(m.matrixWorld), r = s ? s.r : size * Math.max(box.x, box.y, box.z) * 0.5 / ((sc.x + sc.y + sc.z) / 3);
    const list = [];
    if (tool === 'points') {
      // Every chosen point moves fully, and the skin near them follows by distance
      const id = [], w = [], C = [...chosen.set].map(i => N.P.slice(i * 3, i * 3 + 3));
      for (let i = 0; i < N.P.length / 3; i++) { let d = chosen.set.has(i) ? 0 : 9; if (d && size > 0.055) for (const c of C) d = Math.min(d, Math.hypot(N.P[i * 3] - c[0], N.P[i * 3 + 1] - c[1], N.P[i * 3 + 2] - c[2]) / r); if (d < 1) { id.push(i); w.push(fall(d)); } }
      list.push({ id, w, f: 1 });
      if (mirror) { const M = C.map(c => [-c[0], c[1], c[2]]), a = [], b = []; for (let i = 0; i < N.P.length / 3; i++) { if (id.includes && list[0].w.length < 4000 && list[0].id.includes(i)) continue; let d = 9; for (const c of M) d = Math.min(d, Math.hypot(N.P[i * 3] - c[0], N.P[i * 3 + 1] - c[1], N.P[i * 3 + 2] - c[2]) / (size > 0.055 ? r : r * 0.04 + 1e-4)); if (d < 1) { a.push(i); b.push(size > 0.055 ? fall(d) : 1); } } if (a.length) list.push({ id: a, w: b, f: -1 }); }
    } else {
      list.push({ ...around(N, at, r), f: 1 });
      if (mirror && Math.abs(at.x) > r * 0.12) list.push({ ...around(N, flip(at), r), f: -1 });
    }
    stroke = { e, m, N, at, p0: p, r, list, start: N.P.slice(), inv: m.matrixWorld.clone().invert(), plane: new T.Plane().setFromNormalAndCoplanarPoint(api.camera().getWorldDirection(new T.Vector3()), world), moved: false };
  }
  function move(p) {
    if (!stroke) { if (tool) { hover = p; api.redraw(); } return false; }
    hover = p;
    if (tool === 'grab' || tool === 'points' || tool === 'twist') {
      const s = stroke, T = three(), to = ray(p).ray.intersectPlane(s.plane, new T.Vector3());
      if (!to) return true;
      const a = to.applyMatrix4(s.inv), P = s.N.P, S = s.start;
      if (!s.from) s.from = ray(s.p0).ray.intersectPlane(s.plane, new T.Vector3()).applyMatrix4(s.inv);
      const d = a.sub(s.from), turn = (p.x - s.p0.x) * 0.012 * (0.3 + power / 70);
      P.set(S);
      s.list.forEach(l => l.id.forEach((i, k) => {
        const o = i * 3, w = l.w[k];
        if (tool === 'twist') { const axis = s.plane.normal.clone().transformDirection(s.inv), c = l.f < 0 ? flip(s.at) : s.at, v = new T.Vector3(S[o], S[o + 1], S[o + 2]).sub(c).applyAxisAngle(axis, turn * w * l.f); P[o] = c.x + v.x; P[o + 1] = c.y + v.y; P[o + 2] = c.z + v.z; }
        else { P[o] += d.x * w * l.f; P[o + 1] += d.y * w; P[o + 2] += d.z * w; }
      }));
      s.moved = true;
      write(s.m, s.e, s.N);
      show();
    } else dab(p);
    return true;
  }
  function dab(p) {
    const s = stroke, t = hitAt(p);
    if (!t || t.m !== s.m) return;
    const c = spotOf(t), P = s.N.P, k = power / 100;
    [[c.at, 1], ...(mirror && Math.abs(c.at.x) > c.r * 0.12 ? [[flip(c.at), -1]] : [])].forEach(([at, f]) => {
      const { id, w } = around(s.N, at, c.r), nx = c.n.x * f, ny = c.n.y, nz = c.n.z;
      if (tool === 'smooth') {
        for (let pass = 0; pass < 2; pass++) { const from = id.map(i => { const l = s.N.near[i]; let x = 0, y = 0, z = 0; l.forEach(j => { x += P[j * 3]; y += P[j * 3 + 1]; z += P[j * 3 + 2]; }); return l.length ? [x / l.length, y / l.length, z / l.length] : null; }); id.forEach((i, j) => { const q = from[j]; if (!q) return; for (let a = 0; a < 3; a++) P[i * 3 + a] += (q[a] - P[i * 3 + a]) * w[j] * k; }); }
        return;
      }
      let cx = 0, sum = 0;
      if (tool === 'flatten') { id.forEach((i, j) => { cx += (P[i * 3] * nx + P[i * 3 + 1] * ny + P[i * 3 + 2] * nz) * w[j]; sum += w[j]; }); cx /= sum || 1; }
      id.forEach((i, j) => {
        const o = i * 3, h = w[j] * k;
        if (tool === 'flatten') { const d = (P[o] * nx + P[o + 1] * ny + P[o + 2] * nz - cx) * h * 0.5; P[o] -= nx * d; P[o + 1] -= ny * d; P[o + 2] -= nz * d; }
        else if (tool === 'pinch') { const x = at.x - P[o], y = at.y - P[o + 1], z = at.z - P[o + 2], q = x * nx + y * ny + z * nz; P[o] += (x - nx * q) * h * 0.25; P[o + 1] += (y - ny * q) * h * 0.25; P[o + 2] += (z - nz * q) * h * 0.25; }
        else { const d = (tool === 'dent' ? -1 : 1) * h * c.r * 0.12; P[o] += nx * d; P[o + 1] += ny * d; P[o + 2] += nz * d; }
      });
    });
    s.moved = true;
    write(s.m, s.e, s.N);
    show();
  }
  function up() {
    if (!stroke) return false;
    const s = stroke;
    stroke = null;
    if (s.moved) { store(s.e); if (s.e.headRig) api.refit(s.e); show(); api.commitSoon(); }
    return true;
  }
  function show() { state.obj3DDirty = true; api.render(); }

  /* ---------------------------------------------------------------- WHOLE OBJECT */
  // Splits every triangle in four and rounds the result a little, so there is more to sculpt
  function detail() {
    const e = target(); if (!e) return;
    if (e.headRig) { api.showToast('Heads already have full detail'); return; }
    if (meshes(e).some(m => m.isSkinnedMesh || Object.keys(m.geometry.morphAttributes).length)) { api.showToast('Detail cannot be added to a model with a skeleton'); return; }
    const total = meshes(e).reduce((s, m) => s + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count), 0);
    if (total * 4 > LIMIT * 3) { api.showToast('This object already has as much detail as it can take'); return; }
    own(e);
    const T = three();
    meshes(e).forEach(m => {
      const g = m.geometry, names = Object.keys(g.attributes), ix = g.index ? g.index.array : null, N = ix ? ix.length : g.attributes.position.count, out = {}, I = [], mid = new Map(), groups = g.groups.map(q => ({ ...q, start: q.start * 4, count: q.count * 4 }));
      names.forEach(k => { out[k] = Array.from(g.attributes[k].array); });
      let n = g.attributes.position.count;
      const half = (a, b) => { const key = a < b ? a * 1e7 + b : b * 1e7 + a; let v = mid.get(key); if (v === undefined) { v = n++; names.forEach(k => { const z = g.attributes[k].itemSize; for (let q = 0; q < z; q++) out[k].push((out[k][a * z + q] + out[k][b * z + q]) / 2); }); mid.set(key, v); } return v; };
      for (let i = 0; i + 2 < N; i += 3) { const [a, b, c] = [0, 1, 2].map(k => ix ? ix[i + k] : i + k), x = half(a, b), y = half(b, c), z = half(c, a); I.push(a, x, z, x, b, y, z, y, c, x, y, z); }
      const h = new T.BufferGeometry();
      names.forEach(k => h.setAttribute(k, new T.Float32BufferAttribute(out[k], g.attributes[k].itemSize, g.attributes[k].normalized && !(g.attributes[k].array instanceof Float32Array))));
      h.setIndex(I); groups.forEach(q => h.addGroup(q.start, q.count, q.materialIndex));
      m.geometry = h;
      net(m, e);
    });
    store(e); chosen = null; show(); sync(); api.commitSoon();
  }
  function smoothAll() {
    const e = target(); if (!e) return;
    own(e);
    meshes(e).forEach(m => { const N = net(m, e), P = N.P; for (let k = 0; k < 4; k++) { const Q = P.slice(), f = k % 2 ? -0.35 : 0.5; N.near.forEach((l, i) => { if (!l.length) return; for (let a = 0; a < 3; a++) { let s = 0; l.forEach(j => { s += Q[j * 3 + a]; }); P[i * 3 + a] = Q[i * 3 + a] + (s / l.length - Q[i * 3 + a]) * f; } }); } N.sharp = false; write(m, e, N); });
    store(e); if (e.headRig) api.refit(e); show(); api.commitSoon();
  }
  const BENDS = {
    Bend: (x, y, z) => { const a = y * 1.2, r = 1 / 1.2; return [r - (r - x) * Math.cos(a), (r - x) * Math.sin(a), z]; },
    'Twist it': (x, y, z) => { const a = y * 2.2, c = Math.cos(a), s = Math.sin(a); return [x * c - z * s, y, x * s + z * c]; },
    Taper: (x, y, z) => { const k = 1 - y * 0.8; return [x * k, y, z * k]; },
    Bulge: (x, y, z) => { const k = 1 + 0.6 * Math.exp(-y * y * 14); return [x * k, y, z * k]; },
    Wavy: (x, y, z) => [x + 0.09 * Math.sin(y * 14), y, z + 0.09 * Math.cos(y * 14)],
    Rocky: (x, y, z) => { const n = Math.sin(x * 9.1 + Math.sin(y * 7.3) * 2) * Math.sin(y * 8.3 + Math.sin(z * 9.7) * 2) * Math.sin(z * 8.9 + Math.sin(x * 6.1) * 2), k = 1 + 0.28 * n; return [x * k, y * k, z * k]; }
  };
  function bend(name) {
    const e = target(); if (!e) return;
    if (!e.headRig && meshes(e).length > 1) { api.showToast('This works on objects made of one piece'); return; }
    own(e);
    const m = meshes(e)[0], N = net(m, e), P = N.P, T = three(), b = new T.Box3().setFromArray(P), c = b.getCenter(new T.Vector3()), s = Math.max(...b.getSize(new T.Vector3()).toArray()) || 1;
    for (let i = 0; i < P.length; i += 3) { const q = BENDS[name]((P[i] - c.x) / s, (P[i + 1] - c.y) / s, (P[i + 2] - c.z) / s); P[i] = q[0] * s + c.x; P[i + 1] = q[1] * s + c.y; P[i + 2] = q[2] * s + c.z; }
    write(m, e, N); store(e); if (e.headRig) api.refit(e); show(); api.commitSoon();
  }
  function reset() { const e = target(); if (!e || !e.shape) return; delete e.shape; show(); sync(); api.commitSoon(); }

  /* ---------------------------------------------------------------- DRAWING OVER THE PICTURE */
  let screen = null;
  function points(e) {
    // Only the points on the near side, and never more than can be told apart
    const T = three(), out = [], v = new T.Vector3(), nrm = new T.Vector3(), eye = api.camera().position;
    meshes(e).forEach(m => { const N = net(m, e), at = m.geometry.attributes.normal, seen = new Uint8Array(N.P.length / 3), R = new T.Matrix3().getNormalMatrix(m.matrixWorld); for (let i = 0; i < N.n; i++) { const w = N.of[i]; if (seen[w]) continue; seen[w] = 1; m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); nrm.fromBufferAttribute(at, i).applyMatrix3(R); if (nrm.dot(eye.clone().sub(v)) < 0 && !(chosen && chosen.m === m && chosen.set.has(w))) continue; const s = api.toScreen(v); out.push({ m, w, x: s.x, y: s.y, world: v.clone() }); } });
    return out;
  }
  function nearest(p, reach) { let b = null, d = reach; (screen || []).forEach(q => { const k = Math.hypot(q.x - p.x, q.y - p.y); if (k < d) { d = k; b = q; } }); return b; }
  function draw(x) {
    const e = target();
    screen = null;
    if (!tool || !e) return;
    if (tool === 'points') {
      screen = points(e);
      const cell = new Set(), big = screen.length > 1500;
      screen.forEach(q => { const on = chosen && chosen.m === q.m && chosen.set.has(q.w); if (big && !on) { const k = Math.round(q.x / 9) + ',' + Math.round(q.y / 9); if (cell.has(k)) return; cell.add(k); } x.beginPath(); x.arc(q.x, q.y, on ? 6 : 2.6, 0, 7); x.fillStyle = on ? '#fff' : 'rgba(255,255,255,0.85)'; x.fill(); x.lineWidth = on ? 3 : 1; x.strokeStyle = on ? '#1463e0' : 'rgba(0,0,0,0.75)'; x.stroke(); });
      if (size <= 0.055) return;
    }
    if (hover) { const b = new (three().Box3)().setFromObject(e.root).getSize(new (three().Vector3)()), r = size * Math.max(b.x, b.y, b.z) * 0.5 / api.worldPerPixel(e.root.position); x.beginPath(); x.arc(hover.x, hover.y, r, 0, 7); x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,0.5)'; x.stroke(); x.lineWidth = 1.5; x.strokeStyle = '#fff'; x.stroke(); }
  }

  /* ---------------------------------------------------------------- PANEL */
  function setTool(t) { tool = tool === t ? null : t; if (tool) api.pullOff(); chosen = null; hover = null; if (tool && target()) api.stopParts(); sync(); api.redraw(); }
  function sync() {
    const e = target();
    $('sculptSec').classList.toggle('hidden', !e);
    if (!e && tool) { tool = null; }
    // Faces start out even on both sides; other things are free
    if (e && e.id !== seen) { seen = e.id; mirror = $('chkMirror').checked = !!e.head; }
    $('sculptTools').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === tool));
    $('sculptHint').textContent = !tool ? 'Pick a tool, then drag on the object.' : tool === 'points' ? (chosen && chosen.set.size ? chosen.set.size + (chosen.set.size === 1 ? ' point' : ' points') + ' chosen. Drag to move. Shift adds more.' : 'Click a point, then drag it. Shift adds more.') : 'Drag on the object. Dragging beside it turns the view.';
  }
  Object.keys(TOOLS).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.dataset.tool = k; b.textContent = TOOLS[k]; b.setAttribute('aria-pressed', false); b.addEventListener('click', () => setTool(k)); $('sculptTools').append(b); });
  Object.keys(BENDS).forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = k; b.addEventListener('click', () => bend(k)); $('sculptBends').append(b); });
  const link = (id, fn) => { const s = $('param-' + id), f = () => { $('val-' + id).textContent = s.value; fn(+s.value); }; s.addEventListener('input', f); f(); };
  link('sculptSize', v => { size = v / 100; if (tool) api.redraw(); });
  link('sculptPower', v => { power = v; });
  $('chkMirror').addEventListener('change', (ev) => { mirror = ev.target.checked; });
  $('btnDetail').addEventListener('click', detail);
  $('btnSmoothAll').addEventListener('click', smoothAll);
  $('btnShapeReset').addEventListener('click', reset);
  // A hand-made shape as text, and back: thousandths are fine enough
  function shapeOf(e) { const s = e.shape && versions.get(e.shape); if (!s || !s.head) return undefined; const a = new Int16Array(s.head.length); s.head.forEach((v, i) => { a[i] = clamp(Math.round(v * 8000), -32767, 32767); }); const b = new Uint8Array(a.buffer); let t = ''; for (let i = 0; i < b.length; i += 8192) t += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(t); }
  function shapeFrom(t) { try { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const v = ++count; versions.set(v, { head: Float32Array.from(new Int16Array(b.buffer), q => q / 8000) }); return v; } catch (err) { return undefined; } }
  return { shapeOf, shapeFrom, down, move, up, draw, check, syncPanel: sync, stop: () => { if (tool) setTool(tool); }, get on() { return !!tool; } };
};
