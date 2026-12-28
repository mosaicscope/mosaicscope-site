/* Falling, bouncing and colliding objects for MosaicScope Studio.

   Uses the Rapier physics engine (Apache 2.0), loaded the first time it is needed. A run is worked out for the
   whole clip and written as ordinary keys, so it can be scrubbed, edited, undone and exported. */
window.StudioPhysics = function (api) {
  'use strict';
  const { state } = api, anim = state.anim;
  const $ = (id) => document.getElementById(id);
  const URL_ = 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.19.3/rapier.mjs';
  const RAD = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DEF = { role: 'fall', bounce: 40, grip: 50, weight: 1 };
  const world3 = { gravity: 100, wind: 0, spin: 0, squash: 35, walls: false, floor: true };
  let R = null, busy = false;
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const phys = (e) => Object.assign({}, DEF, e.phys);
  const things = () => state.objs3D.filter(e => e.kind !== 'light' && !e.hide);
  // [title, hint, settings, starting push for each object]
  const RUNS = {
    Drop: {}, 'Bouncy castle': { bounce: 92, squash: 80 }, 'Tumble': { push: (i) => ({ v: [(hash(i) - 0.5) * 2, 1, (hash(i + 9) - 0.5)], w: [6 * (hash(i + 3) - 0.5), 9 * (hash(i + 4) - 0.5), 12 * (hash(i + 5) - 0.5)] }) },
    Explode: { walls: true, push: (i, p, c) => { const d = [p.x - c.x + (hash(i) - 0.5) * 0.1, Math.abs(p.y - c.y) + 0.25, p.z - c.z + (hash(i + 2) - 0.5) * 0.1], l = Math.hypot(...d); return { v: d.map(q => q / l * 3.2), w: [0, 1, 2].map(k => (hash(i * 3 + k) - 0.5) * 22) }; } },
    'Float in space': { gravity: 0, walls: true, push: (i) => ({ v: [0, 1, 2].map(k => (hash(i * 5 + k) - 0.5) * 0.7), w: [0, 1, 2].map(k => (hash(i * 7 + k) - 0.5) * 2.5) }) },
    'Fall up': { gravity: -45, walls: true }, 'Moon': { gravity: 16, push: () => ({ v: [0.3, 1.1, 0], w: [0, 0, -1.5] }) },
    'Knock over': { push: (i, p, c, list) => (list.length < 2 || i === leftmost(list) ? { v: [3.4, 0.5, 0], w: [0, 0, -6] } : null) },
    Tornado: { gravity: 25, tornado: true }, Earthquake: { quake: true, floor: true }
  };
  const leftmost = (l) => { let b = 0; l.forEach((q, i) => { if (q.p.x < l[b].p.x) b = i; }); return b; };

  async function engine() {
    if (R) return R;
    api.say('Loading the physics engine, once…');
    const m = await import(URL_), r = m.default && m.default.init ? m.default : m;
    await r.init();
    R = r;
    return R;
  }
  // Up to 600 points of the object's surface, in its own scale and turned to face front
  function hull(e) {
    const T = window.ThreeKit.THREE, inv = new T.Matrix4().compose(e.root.position, e.root.quaternion, new T.Vector3(1, 1, 1)).invert(), pts = [], v = new T.Vector3();
    let total = 0;
    e.root.updateMatrixWorld(true);
    const l = [];
    e.root.traverse(o => { if (o.isMesh && !o.userData.decal && o.visible) { l.push(o); total += o.geometry.attributes.position.count; } });
    const step = Math.max(1, Math.floor(total / 600));
    l.forEach(o => { const n = o.geometry.attributes.position.count; for (let i = 0; i < n; i += step) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); pts.push(v.x, v.y, v.z); } });
    return new Float32Array(pts);
  }

  async function run(name) {
    if (busy || !api.threeReady()) return;
    const list = things();
    if (!list.length) { api.say('Add a 3D object first.'); return; }
    if (list.every(e => phys(e).role === 'still')) { api.say('Every object is set to stay put. Set one to fall.'); return; }
    busy = true;
    $('physRuns').querySelectorAll('button').forEach(b => { b.disabled = true; });
    try {
      const r = await engine(), O = RUNS[name] || {}, T = window.ThreeKit.THREE;
      api.mark();
      // Physics starts from where things stand at the first frame
      api.toStart();
      await new Promise(q => setTimeout(q, 80));
      const f0 = 0, G = O.gravity === undefined ? world3.gravity : O.gravity, W = new r.World({ x: 0, y: -9.81 * G / 100 * 0.55, z: 0 }), H = api.HALF_H, aspect = api.aspect(), Wd = H * aspect;
      W.timestep = 1 / 120;
      const lows = list.map(e => { const b = new T.Box3().setFromObject(e.root); return b.min.y; }), floorY = state.shadow3.on === 'floor' ? state.shadow3.pos : Math.min(-H * 0.92, ...lows), walls = O.walls || world3.walls;
      const slab = (x, y, z, a, b, c, body) => W.createCollider(r.ColliderDesc.cuboid(a, b, c).setTranslation(x, y, z).setRestitution(0.5).setFriction(0.8), body);
      const ground = W.createRigidBody(O.quake ? r.RigidBodyDesc.kinematicPositionBased() : r.RigidBodyDesc.fixed());
      if (O.floor || world3.floor) slab(0, floorY - 0.5, 0, 20, 0.5, 20, ground);
      if (walls) { slab(0, H + 0.5, 0, 20, 0.5, 20); slab(0, -H - 0.5, 0, 20, 0.5, 20); slab(-Wd - 0.5, 0, 0, 0.5, 20, 20); slab(Wd + 0.5, 0, 0, 0.5, 20, 20); slab(0, 0, -1.6, 20, 20, 0.5); slab(0, 0, 1.4, 20, 20, 0.5); }
      const mid = new T.Vector3(); list.forEach(e => mid.addScaledVector(e.root.position, 1 / list.length));
      const items = list.map((e, i) => {
        const p = phys(e), q = e.root.quaternion, at = e.root.position, still = p.role === 'still', desc = (still ? r.RigidBodyDesc.fixed() : r.RigidBodyDesc.dynamic()).setTranslation(at.x, at.y, at.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setCcdEnabled(true).setAngularDamping(0.25).setLinearDamping(0.03), body = W.createRigidBody(desc), P = hull(e);
        let c = still && P.length > 12 ? null : null;
        c = r.ColliderDesc.convexHull(P) || r.ColliderDesc.ball(0.1);
        const sq = Math.max(O.bounce === undefined ? p.bounce : O.bounce, 0) / 100;
        W.createCollider(c.setRestitution(sq).setRestitutionCombineRule(r.CoefficientCombineRule.Max).setFriction(p.grip / 50).setDensity(p.weight), body);
        return { e, body, p: at.clone(), still, sq: 0, sv: 0, vy: 0, e0: { rx: e.rx, ry: e.ry, rz: e.rz, sx: e.sx, sy: e.sy, sz: e.sz } };
      });
      items.forEach((it, i) => {
        if (it.still) return;
        const k = O.push && O.push(i, it.p, mid, items);
        if (k) { it.body.setLinvel({ x: k.v[0], y: k.v[1], z: k.v[2] }, true); it.body.setAngvel({ x: k.w[0], y: k.w[1], z: k.w[2] }, true); }
        else if (world3.spin) it.body.setAngvel({ x: (hash(i) - 0.5) * world3.spin / 6, y: (hash(i + 1) - 0.5) * world3.spin / 6, z: (hash(i + 2) - 0.5) * world3.spin / 6 }, true);
      });
      const squash = (O.squash === undefined ? world3.squash : O.squash) / 100, keys = items.map(() => []), eu = new T.Euler(), qu = new T.Quaternion(), sub = Math.max(2, Math.round(120 / anim.fps));
      W.timestep = 1 / anim.fps / sub;
      for (let f = 0; f < anim.frames; f++) {
        items.forEach((it, i) => {
          if (it.still) return;
          const t = it.body.translation(), q = it.body.rotation();
          eu.setFromQuaternion(qu.set(q.x, q.y, q.z, q.w), 'XYZ');
          const deg = [eu.x / RAD, eu.y / RAD, eu.z / RAD], last = keys[i][keys[i].length - 1] || { rx: it.e0.rx, ry: it.e0.ry, rz: it.e0.rz };
          // The same turn can be written two ways; take the one that is closest to the frame before
          const near = (a, b) => a + Math.round((b - a) / 360) * 360, A = deg.map((d, k) => near(d, [last.rx, last.ry, last.rz][k])), B = [deg[0] + 180, 180 - deg[1], deg[2] + 180].map((d, k) => near(d, [last.rx, last.ry, last.rz][k])), far = (l) => Math.abs(l[0] - last.rx) + Math.abs(l[1] - last.ry) + Math.abs(l[2] - last.rz), rot = far(B) < far(A) ? B : A;
          keys[i].push({ px: t.x / (H * aspect), py: t.y / H, pz: t.z / H, rx: rot[0], ry: rot[1], rz: rot[2], sq: it.sq });
        });
        for (let k = 0; k < sub; k++) {
          const time = (f + k / sub) / anim.fps;
          if (O.quake) { const a = time < 0.3 ? time / 0.3 : Math.max(0, 1 - Math.max(0, time - 2) / 1.2); ground.setNextKinematicTranslation({ x: Math.sin(time * 38) * 0.035 * a, y: Math.abs(Math.sin(time * 47)) * 0.03 * a, z: Math.cos(time * 33) * 0.02 * a }); }
          items.forEach((it, i) => {
            if (it.still) return;
            const m = it.body.mass();
            if (world3.wind) it.body.applyImpulse({ x: world3.wind / 100 * m * W.timestep * 5 * (1 + 0.5 * Math.sin(time * 3 + i)), y: 0, z: 0 }, true);
            if (O.tornado) { const p = it.body.translation(), v = it.body.linvel(), d = Math.hypot(p.x, p.z) || 0.01, u = m * W.timestep * 9; it.body.applyImpulse({ x: (-p.z / d * 1.3 - p.x * 2.2 - v.x * 0.25) * u, y: (p.y < 0 ? 0.45 : -0.05 - p.y * 0.8 - v.y * 0.25) * u, z: (p.x / d * 1.3 - p.z * 2.2 - v.z * 0.25) * u }, true); it.body.applyTorqueImpulse({ x: 0, y: m * 0.0006, z: m * 0.0002 }, true); }
          });
          W.step();
          // A sudden stop squashes the object, and a spring brings it back
          items.forEach(it => { if (it.still) return; const vy = it.body.linvel().y, hit = Math.max(0, vy - it.vy - 0.25); it.vy = vy; it.sv += Math.min(hit, 5) * squash * 1.6; it.sv += (-it.sq * 420 - it.sv * 13) * W.timestep; it.sq = clamp(it.sq + it.sv * W.timestep, -0.3, 0.45 * Math.max(0.2, squash) + 0.08); });
        }
      }
      items.forEach((it, i) => {
        if (it.still) return;
        const id = it.e.id + '|', e0 = it.e0, put = (k, fn) => { const l = keys[i].map((q, f) => ({ f: f + f0, v: +fn(q).toFixed(4), ease: 'linear' })), out = thin(l); anim.keys[id + k] = out; };
        ['px', 'py', 'pz', 'rx', 'ry', 'rz'].forEach(k => put(k, q => q[k]));
        if (squash > 0) { put('sy', q => e0.sy * (1 - q.sq)); put('sx', q => e0.sx * (1 + q.sq * 0.45)); put('sz', q => e0.sz * (1 + q.sq * 0.45)); } else ['sx', 'sy', 'sz'].forEach(k => { delete anim.keys[id + k]; });
      });
      W.free();
      api.done(name + ' is on the timeline.');
    } catch (err) { api.say('Physics stopped: ' + ((err && err.message) || err)); console.error(err); }
    busy = false;
    $('physRuns').querySelectorAll('button').forEach(b => { b.disabled = false; });
  }
  // Leaves out keys that a straight line between their neighbours already gives
  function thin(l) {
    const span = Math.max(...l.map(k => k.v)) - Math.min(...l.map(k => k.v)), tol = Math.max(0.0008, span * 0.0025), out = [l[0]];
    let a = 0;
    for (let b = 2; b < l.length; b++) { let ok = true; for (let i = a + 1; i < b && ok; i++) if (Math.abs(l[a].v + (l[b].v - l[a].v) * (i - a) / (b - a) - l[i].v) > tol) ok = false; if (!ok) { out.push(l[b - 1]); a = b - 1; } }
    if (l.length > 1) out.push(l[l.length - 1]);
    return out;
  }
  function clear() { api.mark(); things().forEach(e => ['px', 'py', 'pz', 'rx', 'ry', 'rz', 'sx', 'sy', 'sz'].forEach(k => { delete anim.keys[e.id + '|' + k]; })); api.done('Movement removed.'); }
  // Twelve copies above the picture, ready to fall
  function pile() { const e = api.sel3D(); if (!e || e.kind === 'light') { api.say('Select an object to copy.'); return; } if (e.head) { api.say('A head is too detailed to copy twelve times. Pick a shape.'); return; } const n = api.copies(e, 12, (i) => ({ px: +((hash(i) - 0.5) * 0.9).toFixed(3), py: +(0.35 + i * 0.2).toFixed(3), pz: +((hash(i + 40) - 0.5) * 0.5).toFixed(3), rx: hash(i + 1) * 360, ry: hash(i + 2) * 360, rz: 0, s: +(e.s * (0.35 + hash(i + 3) * 0.25)).toFixed(3) })); if (n) run('Drop'); }

  /* ---------------------------------------------------------------- PANEL */
  function syncPanel() {
    const e = api.sel3D(), on = !!e && e.kind !== 'light';
    $('physSec').classList.toggle('hidden', !things().length);
    $('physObj').classList.toggle('hidden', !on);
    if (on) { const p = phys(e); $('selPhysRole').value = p.role; ['bounce', 'grip', 'weight'].forEach(k => { const s = $('param-phys-' + k); if (document.activeElement !== s) s.value = p[k]; }); }
  }
  const slider = (box, id, label, a, b, step, v, fn) => { const d = document.createElement('div'), l = document.createElement('label'), s = document.createElement('input'); l.textContent = label; l.htmlFor = s.id = id; s.type = 'range'; s.className = 'slider'; s.min = a; s.max = b; s.step = step; s.value = v; s.addEventListener('input', () => fn(+s.value)); d.append(l, s); $(box).append(d); };
  const set = (k, v) => { const e = api.sel3D(); if (!e) return; e.phys = Object.assign({}, e.phys, { [k]: v }); api.commitSoon(); };
  [['bounce', 'Bounce', 0, 100, 1], ['grip', 'Grip', 0, 100, 1], ['weight', 'Weight', 0.1, 10, 0.1]].forEach(([k, l, a, b, s]) => slider('physObjSliders', 'param-phys-' + k, l, a, b, s, DEF[k], v => set(k, v)));
  $('selPhysRole').addEventListener('change', (ev) => set('role', ev.target.value));
  [['gravity', 'Gravity', -100, 250, 5], ['wind', 'Side wind', -100, 100, 5], ['spin', 'Starting spin', 0, 100, 5], ['squash', 'Squash on landing', 0, 100, 5]].forEach(([k, l, a, b, s]) => slider('physWorld', 'param-world-' + k, l, a, b, s, world3[k], v => { world3[k] = v; }));
  $('chkPhysWalls').addEventListener('change', (ev) => { world3.walls = ev.target.checked; });
  Object.keys(RUNS).forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = n; b.addEventListener('click', () => run(n)); $('physRuns').append(b); });
  $('btnPile').addEventListener('click', pile);
  $('btnPhysClear').addEventListener('click', clear);
  return { run, syncPanel };
};
