/* 3D scene tools for MosaicScope Studio: camera (orbit, pan, lens, views, saved shots), move / turn /
   size handles, ready-made shapes, lights, duplicate, and undo for all of it.

   Camera state (state.cam3): az, tilt, roll in degrees; x, y, z is the point it looks at; zoom is
   CAM_Z / distance; lens is a focal length in mm on a 24 mm high sensor; flat hides perspective.
   Handles are drawn on their own canvas above the photo, so they never end up in a saved picture. */
window.StudioScene3D = function (api) {
  'use strict';
  const { state, render, sel3D, viewportContainer, glCanvas } = api;
  const cam = state.cam3, $ = (id) => document.getElementById(id);
  const RAD = Math.PI / 180, HALF_H = api.CAM_HALF_H;
  const three = () => window.ThreeKit.THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const aspect = () => state.imgWidth / state.imgHeight;
  const active = () => api.tool() === 'three' && window.ThreeKit && !state.anim.playing && !state.anim.exporting && !api.painting();
  const HOME = { az: 0, tilt: 0, zoom: 1, x: 0, y: 0, z: 0, roll: 0, lens: api.LENS };
  const AXES = ['x', 'y', 'z'], TINT = { x: '#ff6b6b', y: '#6bdc7a', z: '#6aa8ff' };
  const FIELDS = ['rx', 'ry', 'rz', 's', 'sx', 'sy', 'sz', 'px', 'py', 'pz'];
  let mode = 'move', space = 'world', grid = true, thirds = false, keepSize = true, op = null, hover = null, queued = 0;

  const camera = () => api.ensureRenderer3D().camera;
  const dist = () => api.camDistance();
  const redraw = () => { state.obj3DDirty = true; render(); };
  // Many pointer moves can arrive per frame; one drawing per frame is enough
  function soon() { if (!queued) queued = requestAnimationFrame(() => { queued = 0; redraw(); syncPanel(); }); }
  const done = () => { redraw(); api.refresh3DPanel(); api.commitSoon(); };

  /* ---------------------------------------------------------------- CAMERA */
  function orbit(dx, dy) { cam.az -= dx * 0.4; cam.tilt = clamp(cam.tilt + dy * 0.4, -89, 89); soon(); }
  function pan(dx, dy) {
    const T = three(), c = camera(), per = worldPerPixel(new T.Vector3(cam.x, cam.y, cam.z));
    const r = new T.Vector3(1, 0, 0).applyQuaternion(c.quaternion), u = new T.Vector3(0, 1, 0).applyQuaternion(c.quaternion);
    AXES.forEach(k => { cam[k] += (-r[k] * dx + u[k] * dy) * per; });
    soon();
  }
  const dolly = (k) => { cam.zoom = clamp(cam.zoom * k, 0.03, 40); soon(); };
  function setLens(mm) {
    if (keepSize) cam.zoom = clamp(cam.zoom * cam.lens / mm, 0.03, 40);
    cam.lens = mm;
  }
  const VIEWS = { front: [0, 0], back: [180, 0], right: [90, 0], left: [-90, 0], top: [0, 89], bottom: [0, -89], angle: [35, 22] };
  function view(name) { [cam.az, cam.tilt] = VIEWS[name]; cam.roll = 0; done(); }
  // Moves the camera so the selected object, or everything, fills the picture
  function frame() {
    const T = three(), list = sel3D() ? [sel3D()] : state.objs3D.filter(e => !e.hide), box = new T.Box3();
    if (!list.length) { api.showToast('Add a 3D object first'); return; }
    api.place3D(api.ensureRenderer3D(), aspect());
    list.forEach(e => { e.root.updateMatrixWorld(true); if (e.kind === 'light') box.expandByPoint(e.root.position); else box.expandByObject(e.root, true); });
    const s = box.getBoundingSphere(new T.Sphere()), half = Math.atan(12 / cam.lens) , side = Math.atan(Math.tan(half) * Math.min(1, aspect()));
    cam.x = s.center.x; cam.y = s.center.y; cam.z = s.center.z;
    cam.zoom = clamp(api.CAM_Z / (Math.max(0.15, s.radius) / Math.sin(side) * 1.08), 0.03, 40);
    done();
  }
  function resetCamera() { Object.assign(cam, HOME, { flat: false }); done(); }

  // Saved views
  const SHOT = Object.keys(HOME);
  const shots = () => state.shots3D;
  const grab = () => Object.fromEntries(SHOT.map(k => [k, cam[k]]));
  function drawShots() {
    const list = $('shotList');
    list.textContent = '';
    shots().forEach((s, i) => {
      const li = document.createElement('li'), go = document.createElement('button'), up = document.createElement('button'), del = document.createElement('button');
      li.className = 'item';
      [go, up, del].forEach(b => { b.type = 'button'; });
      go.className = 'pick'; go.textContent = s.name;
      go.addEventListener('click', () => { Object.assign(cam, s.v, { flat: !!s.flat }); state.shotOn = i; done(); drawShots(); });
      go.setAttribute('aria-pressed', state.shotOn === i);
      up.className = del.className = 'btn small';
      up.textContent = 'Update'; up.setAttribute('aria-label', 'Update ' + s.name + ' to the view on screen');
      up.addEventListener('click', () => { s.v = grab(); s.flat = cam.flat; api.showToast(s.name + ' updated'); api.commitSoon(); });
      del.textContent = 'Delete'; del.setAttribute('aria-label', 'Delete ' + s.name);
      del.addEventListener('click', () => { shots().splice(i, 1); state.shotOn = -1; drawShots(); api.commitSoon(); });
      li.append(go, up, del);
      list.append(li);
    });
  }

  /* ---------------------------------------------------------------- PROJECTION */
  const toScreen = (v) => { const c = v.clone().project(camera()); return api.uvToScreen((c.x + 1) / 2, (1 - c.y) / 2); };
  const inFront = (v) => v.clone().applyMatrix4(camera().matrixWorldInverse).z < -0.02;
  function worldPerPixel(at) {
    const c = camera(), d = Math.max(0.05, -at.clone().applyMatrix4(c.matrixWorldInverse).z);
    return 2 * d * Math.tan(c.fov * RAD / 2) / glCanvas.getBoundingClientRect().height;
  }
  const local = (ev) => { const r = viewportContainer.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  function rayAt(p) {
    const T = three(), g = glCanvas.getBoundingClientRect(), r = viewportContainer.getBoundingClientRect(), rc = new T.Raycaster();
    rc.setFromCamera(new T.Vector2((p.x + r.left - g.left) / g.width * 2 - 1, 1 - (p.y + r.top - g.top) / g.height * 2), camera());
    return rc;
  }
  function pick(p) {
    let best = null, near = 18;
    state.objs3D.forEach(e => {
      if (e.kind !== 'light' || e.hide) return;
      const s = toScreen(e.root.position), d = Math.hypot(s.x - p.x, s.y - p.y);
      if (d < near && inFront(e.root.position)) { near = d; best = e; }
    });
    if (best) return best;
    const shown = state.objs3D.filter(e => !e.hide && e.kind !== 'light');
    const hit = rayAt(p).intersectObjects(shown.map(e => e.root), true)[0];
    return hit ? shown.find(e => { let o = hit.object; while (o) { if (o === e.root) return true; o = o.parent; } return false; }) : null;
  }

  /* ---------------------------------------------------------------- HANDLES */
  const axisVec = (e, k) => {
    const v = new (three().Vector3)(k === 'x' ? 1 : 0, k === 'y' ? 1 : 0, k === 'z' ? 1 : 0);
    return mode === 'size' || (op ? op.space : space) === 'local' ? v.applyQuaternion(op ? op.q0 : e.root.quaternion) : v;
  };
  // Where each handle sits on screen. Turning uses rings, the others use a stick with an end.
  function gizmo(e) {
    const o = e.root.position.clone();
    if (!inFront(o) || api.faceParts().editing() || api.sculpt().on) return null;
    const T = three(), len = worldPerPixel(o) * 84, c = toScreen(o), parts = [];
    AXES.forEach(k => {
      const v = axisVec(e, k);
      if (mode === 'turn') {
        const a = new T.Vector3(Math.abs(v.x) < 0.9 ? 1 : 0, Math.abs(v.x) < 0.9 ? 0 : 1, 0).cross(v).normalize(), b = v.clone().cross(a), pts = [];
        const look = camera().position.clone().sub(o).normalize();
        for (let i = 0; i <= 64; i++) {
          const t = i / 64 * Math.PI * 2, r = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t));
          pts.push(Object.assign(toScreen(o.clone().addScaledVector(r, len)), { front: r.dot(look) > -0.05 }));
        }
        parts.push({ k, pts, edge: Math.abs(v.dot(look)) < 0.15 });
      } else parts.push({ k, end: toScreen(o.clone().addScaledVector(v, len)) });
    });
    return { c, parts };
  }
  const toSeg = (p, a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
  };
  function hitGizmo(p, touch) {
    const e = sel3D(), g = e && !e.hide && !e.lock && mode !== 'pose' && !(e.kind === 'light' && mode === 'size') ? gizmo(e) : null;
    if (!g) return null;
    const reach = touch ? 22 : 9;
    if (mode !== 'turn' && Math.hypot(p.x - g.c.x, p.y - g.c.y) < reach + 3) return 'free';
    let best = null, near = reach;
    g.parts.forEach(q => {
      let d = 1e9;
      // A ring seen edge-on lies straight across the thing itself; dragging there should carry the thing instead
      if (q.edge && !touch) return;
      if (q.pts) q.pts.forEach((s, i) => { if (i && s.front) d = Math.min(d, toSeg(p, q.pts[i - 1], s)); });
      // Only the outer part of a stick grabs, so pressing on the thing itself carries it
      else { const dx = q.end.x - g.c.x, dy = q.end.y - g.c.y, l = Math.hypot(dx, dy); if (l > 12) d = toSeg(p, { x: g.c.x + dx * 0.62, y: g.c.y + dy * 0.62 }, { x: q.end.x + dx / l * 16, y: q.end.y + dy / l * 16 }); }
      if (d < near) { near = d; best = q.k; }
    });
    return best;
  }

  /* One change in progress: a handle being dragged, or a key command (G, R, S) following the pointer.
     Everything is worked out from the starting values, so nothing drifts and Escape can put it back. */
  function begin(kind, axis, p, modal) {
    const e = sel3D();
    if (!e) return;
    if (e.lock) { api.showToast(e.name + ' is locked. Press Unlock to change it.'); return; }
    const T = three();
    mode = kind;
    api.place3D(api.ensureRenderer3D(), aspect());
    op = { e, axis, modal, typed: '', p0: p, p, from: Object.fromEntries(FIELDS.map(k => [k, e[k]])), o: e.root.position.clone(), q0: e.root.quaternion.clone(), space, last: 0, turned: 0 };
    op.c = toScreen(op.o);
    op.a0 = Math.atan2(p.y - op.c.y, p.x - op.c.x);
    op.look = camera().getWorldDirection(new T.Vector3());
    syncModes();
    if (modal) help();
  }
  const help = () => tip(({ move: 'Move', turn: 'Turn', size: 'Size' })[mode] + (op.axis && op.axis !== 'free' ? ' ' + op.axis.toUpperCase() : '') + (op.typed ? ': ' + op.typed : '') + '. X, Y or Z locks a direction, type a number, Enter keeps it, Esc cancels.');
  // How far along a line the pointer's ray passes
  function alongAxis(p, o, v) {
    const r = rayAt(p).ray, b = r.direction.dot(v), w = o.clone().sub(r.origin), den = 1 - b * b;
    return den < 1e-3 ? null : (r.direction.dot(w) * b - v.dot(w)) / den;
  }
  function onView(p, o) {
    const T = three(), hit = rayAt(p).ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(op.look, o), new T.Vector3());
    return hit || o.clone();
  }
  const near360 = (v, was) => v + Math.round((was - v) / 360) * 360;
  function apply(snap) {
    const T = three(), e = op.e, f = op.from, ax = op.axis && op.axis !== 'free' ? op.axis : null, num = op.typed && isFinite(parseFloat(op.typed)) ? parseFloat(op.typed) : null;
    const round = (v, s) => snap && num === null ? Math.round(v / s) * s : v;
    FIELDS.forEach(k => { e[k] = f[k]; });
    if (mode === 'move') {
      const d = new T.Vector3();
      if (ax) {
        const v = axisVec(e, ax), a = alongAxis(op.p0, op.o, v), b = alongAxis(op.p, op.o, v);
        d.copy(v).multiplyScalar(num !== null ? num : round(a === null || b === null ? 0 : b - a, 0.1));
      } else if (num !== null) d.x = num;
      else { d.copy(onView(op.p, op.o)).sub(onView(op.p0, op.o)).addScaledVector(op.look, op.depth || 0); AXES.forEach(k => { d[k] = round(d[k], 0.1); }); }
      e.px += d.x / (HALF_H * aspect()); e.py += d.y / HALF_H; e.pz += d.z / HALF_H;
    } else if (mode === 'turn' && op.direct) {
      // Dragged by the body: sideways spins it, up and down tips it
      const right = new T.Vector3(1, 0, 0).applyQuaternion(camera().quaternion), spin = round((op.p.x - op.p0.x) * 0.6, 15), tipBy = round((op.p.y - op.p0.y) * 0.6, 15);
      const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), spin * RAD).premultiply(new T.Quaternion().setFromAxisAngle(right, tipBy * RAD)).multiply(op.q0), r = new T.Euler().setFromQuaternion(q, 'XYZ');
      e.rx = near360(r.x / RAD, f.rx); e.ry = near360(r.y / RAD, f.ry); e.rz = near360(r.z / RAD, f.rz);
    } else if (mode === 'turn') {
      const v = ax ? axisVec(e, ax) : op.look.clone().negate(), a = Math.atan2(op.p.y - op.c.y, op.p.x - op.c.x);
      let step = a - op.a0 - op.last;
      step -= Math.round(step / (2 * Math.PI)) * 2 * Math.PI;
      op.last += step;
      const facing = v.dot(op.look) < 0 ? -1 : 1; // the screen's y runs down
      const deg = num !== null ? num : round(op.last / RAD * facing, 15);
      const q = new T.Quaternion().setFromAxisAngle(v, deg * RAD).multiply(op.q0), r = new T.Euler().setFromQuaternion(q, 'XYZ');
      e.rx = near360(r.x / RAD, f.rx); e.ry = near360(r.y / RAD, f.ry); e.rz = near360(r.z / RAD, f.rz);
    } else {
      const d0 = Math.max(12, Math.hypot(op.p0.x - op.c.x, op.p0.y - op.c.y));
      // From the middle dot or the thing itself, up makes it bigger and down smaller, at a steady rate
      let k = op.direct || (op.axis === 'free' && !op.modal) ? Math.exp((op.p0.y - op.p.y) / 160) : Math.hypot(op.p.x - op.c.x, op.p.y - op.c.y) / d0;
      if (ax && !op.modal) { const v = axisVec(e, ax), a = alongAxis(op.p0, op.o, v), b = alongAxis(op.p, op.o, v); if (a !== null && b !== null && Math.abs(a) > 1e-4) k = Math.max(0.15, b / a); }
      k = clamp(num !== null ? num : round(k, 0.1), 0.01, 100);
      if (ax) e['s' + ax] = clamp(f['s' + ax] * k, 0.01, 100); else e.s = clamp(f.s * k, 0.01, 100);
    }
    FIELDS.forEach(k => { e[k] = +e[k].toFixed(4); });
    soon();
  }
  function finish(keep) {
    if (!op) return;
    if (!keep) FIELDS.forEach(k => { op.e[k] = op.from[k]; });
    if (op.back) { mode = op.back; syncModes(); }
    op = null;
    tip('');
    done();
  }
  let tipTimer = 0;
  function tip(t) { clearTimeout(tipTimer); $('tip3D').textContent = t; $('tip3D').classList.toggle('hidden', !t); }

  /* ---------------------------------------------------------------- OVERLAY */
  const cv = document.createElement('canvas');
  cv.className = 'layer';
  viewportContainer.appendChild(cv);
  const compass = () => ({ x: viewportContainer.clientWidth - 48, y: 50, r: 28 });
  function compassDots() {
    const c = compass(), q = camera().quaternion.clone().invert(), T = three(), out = [];
    AXES.forEach(k => [1, -1].forEach(s => {
      const v = new T.Vector3(k === 'x' ? s : 0, k === 'y' ? s : 0, k === 'z' ? s : 0).applyQuaternion(q);
      out.push({ k, s, x: c.x + v.x * c.r, y: c.y - v.y * c.r, z: v.z, view: { x1: 'right', 'x-1': 'left', y1: 'top', 'y-1': 'bottom', z1: 'front', 'z-1': 'back' }[k + s] });
    }));
    return out.sort((a, b) => a.z - b.z);
  }
  function line(x, a, b) {
    const m = camera().matrixWorldInverse, A = a.clone().applyMatrix4(m), B = b.clone().applyMatrix4(m), cut = -0.05;
    if (A.z > cut && B.z > cut) return;
    let p = a, q = b;
    if (A.z > cut) p = a.clone().lerp(b, (A.z - cut) / (A.z - B.z)); else if (B.z > cut) q = b.clone().lerp(a, (B.z - cut) / (B.z - A.z));
    const s = toScreen(p), e = toScreen(q);
    x.moveTo(s.x, s.y); x.lineTo(e.x, e.y);
  }
  function drawOverlay() {
    const w = viewportContainer.clientWidth, h = viewportContainer.clientHeight, dpr = window.Guard && window.Guard.light() ? 1 : window.devicePixelRatio || 1, on = active();
    $('bar3D').classList.toggle('hidden', !on || !state.objs3D.length);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    if (!on || !state.objs3D.length || state.holdOriginal) return;
    const T = three(), a = api.uvToScreen(0, 0), b = api.uvToScreen(1, 1);
    x.save();
    x.beginPath(); x.rect(a.x, a.y, b.x - a.x, b.y - a.y); x.clip();
    if (grid) {
      const y = state.shadow3.on === 'floor' ? state.shadow3.pos : -0.5, n = 8, s = 0.25;
      const net = (major) => { x.beginPath(); for (let i = -n; i <= n; i++) if ((i % 4 === 0) === major) { line(x, new T.Vector3(i * s, y, -n * s), new T.Vector3(i * s, y, n * s)); line(x, new T.Vector3(-n * s, y, i * s), new T.Vector3(n * s, y, i * s)); } };
      [[false, 0.16], [true, 0.4]].forEach(([m, o]) => { net(m); x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,' + o * 0.6 + ')'; x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,' + o + ')'; x.stroke(); });
    }
    if (thirds) {
      x.beginPath();
      [1 / 3, 2 / 3].forEach(t => { const px = a.x + (b.x - a.x) * t, py = a.y + (b.y - a.y) * t; x.moveTo(px, a.y); x.lineTo(px, b.y); x.moveTo(a.x, py); x.lineTo(b.x, py); });
      x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,0.4)'; x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,0.8)'; x.stroke();
    }
    x.restore();
    const stroke = (c, lw) => { x.strokeStyle = 'rgba(0,0,0,0.65)'; x.lineWidth = lw + 3; x.stroke(); x.strokeStyle = c; x.lineWidth = lw; x.stroke(); };
    x.lineCap = x.lineJoin = 'round';
    state.objs3D.forEach(e => {
      if (e.kind !== 'light' || e.hide || !inFront(e.root.position)) return;
      const s = toScreen(e.root.position);
      x.beginPath();
      for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; x.moveTo(s.x + Math.cos(t) * 11, s.y + Math.sin(t) * 11); x.lineTo(s.x + Math.cos(t) * 15, s.y + Math.sin(t) * 15); }
      if (e.light === 'spot') { const d = toScreen(e.root.position.clone().add(new T.Vector3(0, -0.4, 0).applyQuaternion(e.root.quaternion))); x.moveTo(s.x, s.y); x.lineTo(d.x, d.y); }
      stroke(e.color, 2);
      x.beginPath(); x.arc(s.x, s.y, 7, 0, 7); x.fillStyle = e.color; x.fill(); stroke(e.id === state.sel3D ? '#fff' : '#ddd', 1.5);
    });
    drawJoints(x);
    const e = sel3D(), g = e && !e.hide && !e.lock && mode !== 'pose' && !(e.kind === 'light' && mode === 'size') ? gizmo(e) : null;
    if (g) {
      const lit = op ? op.axis : hover;
      g.parts.forEach(q => {
        if (op && op.axis && op.axis !== 'free' && op.axis !== q.k) return;
        const c = lit === q.k ? '#fff36b' : TINT[q.k];
        x.beginPath();
        if (q.pts) { let pen = false; q.pts.forEach(s => { if (s.front) { if (pen) x.lineTo(s.x, s.y); else x.moveTo(s.x, s.y); } pen = s.front; }); stroke(c, 3); return; }
        const dx = q.end.x - g.c.x, dy = q.end.y - g.c.y, l = Math.hypot(dx, dy);
        if (l < 12) return;
        x.moveTo(g.c.x, g.c.y); x.lineTo(q.end.x, q.end.y); stroke(c, 3);
        x.beginPath();
        if (mode === 'move') { const ux = dx / l, uy = dy / l; x.moveTo(q.end.x + ux * 12, q.end.y + uy * 12); x.lineTo(q.end.x - uy * 6, q.end.y + ux * 6); x.lineTo(q.end.x + uy * 6, q.end.y - ux * 6); x.closePath(); }
        else x.rect(q.end.x - 6, q.end.y - 6, 12, 12);
        stroke(c, 1); x.fillStyle = c; x.fill();
        x.font = '600 12px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        const lx = q.end.x + dx / l * 23, ly = q.end.y + dy / l * 23;
        x.strokeStyle = 'rgba(0,0,0,0.8)'; x.lineWidth = 3; x.strokeText(q.k.toUpperCase(), lx, ly); x.fillStyle = '#fff'; x.fillText(q.k.toUpperCase(), lx, ly);
      });
      if (mode !== 'turn') { x.beginPath(); x.arc(g.c.x, g.c.y, 7, 0, 7); x.fillStyle = lit === 'free' ? '#fff36b' : '#fff'; x.fill(); stroke('#fff', 1); }
    }
    api.sculpt().draw(x);
    const c = compass();
    x.beginPath(); x.arc(c.x, c.y, c.r + 12, 0, 7); x.fillStyle = 'rgba(20,20,20,0.6)'; x.fill();
    compassDots().forEach(d => {
      if (d.s > 0) { x.beginPath(); x.moveTo(c.x, c.y); x.lineTo(d.x, d.y); x.strokeStyle = TINT[d.k]; x.lineWidth = 2; x.stroke(); }
      x.beginPath(); x.arc(d.x, d.y, d.s > 0 ? 9 : 6, 0, 7); x.fillStyle = d.s > 0 ? TINT[d.k] : '#2c2c2c'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = TINT[d.k]; x.stroke();
      if (d.s > 0) { x.fillStyle = '#111'; x.font = '700 11px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d.k.toUpperCase(), d.x, d.y + 0.5); }
    });
  }

  /* ---------------------------------------------------------------- DRAGGING THINGS AND POSING THEM */
  // How many bones bend when a joint is pulled
  const BEND = { LHand: 2, RHand: 2, LFoot: 2, RFoot: 2, LFore: 1, RFore: 1, LShin: 1, RShin: 1, head: 1, neck: 1, chest: 1 };
  let limb = null;
  const scenery = (e) => !!(e.set && api.set().isBack && api.set().isBack(e));
  const v3 = (b) => new (three().Vector3)().setFromMatrixPosition(b.matrixWorld);
  function joints(e) {
    const bones = e && e.kind === 'model' && !e.hide && !e.lock ? api.pose.bones(e) : [];
    if (!bones.length) return [];
    e.root.updateMatrixWorld(true);
    const named = bones.filter(b => BEND[b.userData.role]);
    return (named.length >= 4 ? named : bones.filter(b => b.parent && b.parent.isBone).slice(0, 80)).map(b => ({ b, at: v3(b) })).filter(j => inFront(j.at)).map(j => ({ ...j, s: toScreen(j.at) }));
  }
  function drawJoints(x) {
    if (mode !== 'pose') return;
    joints(sel3D()).forEach(j => {
      x.beginPath(); x.arc(j.s.x, j.s.y, 7, 0, 7); x.fillStyle = limb && limb.b === j.b ? '#fff36b' : '#ffffff'; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(0,0,0,0.7)'; x.stroke();
    });
  }
  function grabJoint(p, touch) {
    let best = null, near = touch ? 24 : 13;
    joints(sel3D()).forEach(j => { const d = Math.hypot(j.s.x - p.x, j.s.y - p.y); if (d < near) { near = d; best = j; } });
    if (!best) return false;
    const look = camera().getWorldDirection(new (three().Vector3)());
    limb = { e: sel3D(), b: best.b, look, at: best.at.clone(), from: onPlane(p, best.at, look), moved: false };
    drawOverlay();
    return true;
  }
  const onPlane = (p, o, look) => { const T = three(); return rayAt(p).ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(look, o), new T.Vector3()) || o.clone(); };
  function pullJoint(p) {
    const to = onPlane(p, limb.at, limb.look).sub(limb.from).add(limb.at);
    limb.moved = true;
    api.pose.pull(limb.e, limb.b, to, BEND[limb.b.userData.role] || 2);
    soon();
  }
  // Grabbing something by its body
  function carry(e, p) {
    const was = mode;
    state.sel3D = e.id;
    api.refresh3DPanel();
    begin(was === 'pose' ? 'move' : e.kind === 'light' ? 'move' : was, 'free', p, false);
    if (!op) return;
    op.direct = true; op.depth = 0;
    if (was !== op.back) op.back = was;
  }

  /* What you can do to the thing you have picked */
  function floorIt() {
    const e = sel3D();
    if (!e || e.lock) return;
    const T = three();
    api.place3D(api.ensureRenderer3D(), aspect());
    e.root.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(e.root, true);
    if (box.isEmpty()) return;
    // the floor is the one the grid shows
    e.py = +(e.py + ((state.shadow3.on === 'floor' ? state.shadow3.pos : -0.5) - box.min.y) / HALF_H).toFixed(4);
    done();
  }
  function faceMe() {
    const e = sel3D();
    if (!e || e.lock) return;
    const c = camera().position, o = e.root.position;
    e.ry = +(Math.atan2(c.x - o.x, c.z - o.z) / RAD).toFixed(2); e.rx = 0; e.rz = 0;
    done();
  }
  function lock() {
    const e = sel3D();
    if (!e) return;
    if (e.lock) delete e.lock; else e.lock = true;
    done(); syncTools();
  }
  function syncTools() {
    const e = sel3D(), box = $('bar3DSel');
    box.classList.toggle('hidden', !e);
    if (e) { $('btnLock3D').textContent = e.lock ? 'Unlock' : 'Lock'; $('btnLock3D').setAttribute('aria-pressed', !!e.lock); }
  }
  $('btnFloor3D').addEventListener('click', floorIt);
  $('btnFace3D').addEventListener('click', faceMe);
  $('btnLock3D').addEventListener('click', lock);
  $('btnCopy3D').addEventListener('click', () => duplicate());
  $('btnBin3D').addEventListener('click', () => { const e = sel3D(); if (e && !e.lock) { api.remove3D(); api.commitSoon(); } });

  /* ---------------------------------------------------------------- POINTER */
  let nav = null, partDrag = false;
  const partAt = (p) => { const e = sel3D(); return e && (e.parts || e.head) ? rayAt(p).intersectObject(e.root, true)[0] : null; };
  const fingers = new Set();
  viewportContainer.addEventListener('pointerdown', (ev) => {
    fingers.add(ev.pointerId);
    if (!active() || !state.objs3D.length || state.spacePressed || ev.target.closest('button, .zoom, .bar3d')) return;
    if (op && op.modal) { ev.preventDefault(); ev.stopImmediatePropagation(); finish(ev.button === 0); return; }
    // A second finger pinches the photo, so let go of whatever the first one started
    if (ev.pointerType === 'touch' && fingers.size > 1) { if (op) finish(false); nav = null; return; }
    if (state.splitCompare && ev.button === 0) { const s = api.uvToScreen(state.splitPosition, 0); if (Math.abs(local(ev).x - s.x) < 16) return; }
    ev.preventDefault();
    ev.stopImmediatePropagation();
    viewportContainer.focus({ preventScroll: true });
    const p = local(ev), dot = ev.button === 0 && compassDots().reverse().find(d => Math.hypot(d.x - p.x, d.y - p.y) < 11);
    if (dot) { view(dot.view); return; }
    if (ev.button === 0 && api.sculpt().on && api.sculpt().down(p, ev)) return;
    if (ev.button === 0 && api.physics().poking && api.physics().pokeDown(partAt(p), api.ensureRenderer3D().camera)) return;
    if (ev.button === 0 && !ev.shiftKey && api.faceParts().editing() && api.faceParts().grab(partAt(p))) { partDrag = true; return; }
    const plain = ev.button === 0 && !ev.shiftKey && !ev.altKey, touch = ev.pointerType === 'touch';
    const h = plain ? hitGizmo(p, touch) : null;
    if (h) { begin(mode, h, p, false); return; }
    const free = plain && !api.sculpt().on && !api.faceParts().editing();
    if (free && mode === 'pose' && grabJoint(p, touch)) return;
    const under = free ? pick(p) : null;
    if (under && mode === 'move' && !under.lock && api.set().grab(p)) return;
    // Pressing on a thing and dragging moves it; dragging empty space looks around (Alt does that from anywhere)
    nav = { x: p.x, y: p.y, p0: p, id: ev.pointerId, moved: false, pan: ev.shiftKey || ev.button === 2, click: ev.button === 0, grab: under && !under.lock && !scenery(under) ? under : null };
  }, true);
  window.addEventListener('pointermove', (ev) => {
    if (active() && api.sculpt().on && api.sculpt().move(local(ev))) return;
    if (!window.ThreeKit) return;
    if (api.physics().pokeMove(rayAt(local(ev)).ray)) return;
    if (partDrag) { api.faceParts().dragTo(rayAt(local(ev)).ray); return; }
    if (limb) { pullJoint(local(ev)); return; }
    if (!op && !nav && !api.set().holding) {
      if (active() && ev.pointerType === 'mouse' && viewportContainer.contains(ev.target)) { const h = hitGizmo(local(ev)); if (h !== hover) { hover = h; drawOverlay(); viewportContainer.style.cursor = h ? 'pointer' : 'default'; } }
      return;
    }
    const p = local(ev);
    if (api.set().drag(p)) return;
    if (op) { op.p = p; apply(ev.ctrlKey || $('chkSnap3D').checked); return; }
    if (ev.pointerId !== nav.id) return;
    if (!nav.moved && Math.hypot(p.x - nav.p0.x, p.y - nav.p0.y) < 4) return;
    nav.moved = true;
    if (nav.grab) { const g = nav; nav = null; carry(g.grab, g.p0); if (op) { op.p = p; apply(ev.ctrlKey || $('chkSnap3D').checked); } return; }
    if (nav.pan) pan(p.x - nav.x, p.y - nav.y); else orbit(p.x - nav.x, p.y - nav.y);
    nav.x = p.x; nav.y = p.y;
  }, true);
  const lift = (ev) => {
    fingers.delete(ev.pointerId);
    if (api.set().drop()) return;
    if (api.sculpt().up()) return;
    if (api.physics().pokeUp()) return;
    if (partDrag) { partDrag = false; api.commitSoon(); return; }
    if (limb) { const l = limb; limb = null; if (l.moved) api.pose.done(); drawOverlay(); return; }
    if (op && !op.modal) { finish(ev.type === 'pointerup'); return; }
    if (!nav || ev.pointerId !== nav.id) return;
    const n = nav;
    nav = null;
    if (n.moved || !n.click || ev.type !== 'pointerup') { syncPanel(); return; }
    if (api.faceParts().grab(partAt(n.p0))) { drawOverlay(); return; }
    api.faceParts().stop();
    const e = pick(n.p0);
    if (!e && api.pickText(ev)) { api.showToast('Text selected'); return; }
    state.sel3D = e ? e.id : null;
    done();
  };
  window.addEventListener('pointerup', lift, true);
  window.addEventListener('pointercancel', lift, true);
  viewportContainer.addEventListener('contextmenu', (ev) => { if (active() && state.objs3D.length) ev.preventDefault(); });
  viewportContainer.addEventListener('wheel', (ev) => {
    if (!active() || !state.objs3D.length || ev.ctrlKey || ev.metaKey) return; // Ctrl + wheel still zooms the photo
    ev.preventDefault();
    ev.stopImmediatePropagation();
    // While carrying something, the wheel pushes it further away or pulls it closer
    if (op && op.direct && mode === 'move') { op.depth += -clamp(ev.deltaY, -120, 120) * 0.002; apply(); return; }
    dolly(Math.exp(-clamp(ev.deltaY, -120, 120) * 0.0015));
    api.commitSoon();
  }, { capture: true, passive: false });

  /* ---------------------------------------------------------------- KEYS */
  let mouse = { x: 0, y: 0 };
  viewportContainer.addEventListener('pointermove', (ev) => { mouse = local(ev); });
  window.addEventListener('keydown', (ev) => {
    if (!active() || api.typing() || document.querySelector('dialog[open]')) return;
    const k = ev.key.toLowerCase(), eat = () => { ev.preventDefault(); ev.stopImmediatePropagation(); };
    if (op && op.modal) {
      eat();
      if (k === 'escape') finish(false);
      else if (k === 'enter' || k === ' ') finish(true);
      else if (AXES.includes(k)) { op.axis = op.axis === k ? 'free' : k; apply(); help(); }
      else if (/^[\d.-]$/.test(k)) { op.typed = k === '-' ? (op.typed[0] === '-' ? op.typed.slice(1) : '-' + op.typed) : op.typed + k; apply(); help(); }
      else if (k === 'backspace') { op.typed = op.typed.slice(0, -1); apply(); help(); }
      return;
    }
    if (op || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const pad = { Numpad1: ev.shiftKey ? 'back' : 'front', Numpad3: ev.shiftKey ? 'left' : 'right', Numpad7: ev.shiftKey ? 'bottom' : 'top' }[ev.code];
    if (pad) { eat(); view(pad); return; }
    if (ev.code === 'Numpad0') { eat(); resetCamera(); return; }
    if (k === 'f' || ev.code === 'NumpadDecimal') { eat(); frame(); return; }
    const e = sel3D();
    if (!e) return;
    const kind = { g: 'move', r: 'turn', s: 'size' }[k];
    if (kind && !(kind === 'size' && e.kind === 'light')) {
      eat();
      const c = toScreen(e.root.position), over = Math.hypot(mouse.x - c.x, mouse.y - c.y) > 12 ? mouse : { x: c.x + 60, y: c.y };
      begin(kind, 'free', { ...over }, true);
    } else if (k === 'd' && ev.shiftKey) { eat(); duplicate(); }
    else if (k === 'delete' && document.activeElement.tagName !== 'BUTTON') { eat(); api.remove3D(); api.commitSoon(); }
    else if (k === 'h') { eat(); e.hide = !e.hide; done(); }
    else if (document.activeElement === viewportContainer) {
      const n = { arrowleft: ['px', -1], arrowright: ['px', 1], arrowup: ['py', 1], arrowdown: ['py', -1], pageup: ['pz', -1], pagedown: ['pz', 1] }[k];
      if (n) { eat(); e[n[0]] = +(e[n[0]] + n[1] * (ev.shiftKey ? 0.1 : 0.02)).toFixed(4); done(); }
    }
  }, true);

  /* ---------------------------------------------------------------- SHAPES, LIGHTS, DUPLICATE */
  const SHAPES = {
    Cube: T => new T.BoxGeometry(1, 1, 1, 8, 8, 8), Ball: T => new T.SphereGeometry(0.5, 64, 40),
    Cylinder: T => new T.CylinderGeometry(0.4, 0.4, 1, 64, 12), Cone: T => new T.ConeGeometry(0.5, 1, 64, 12),
    Ring: T => new T.TorusGeometry(0.36, 0.14, 32, 80), Pill: T => new T.CapsuleGeometry(0.25, 0.5, 20, 48),
    Pyramid: T => new T.ConeGeometry(0.6, 0.85, 4).rotateY(Math.PI / 4), Gem: T => new T.OctahedronGeometry(0.5),
    Panel: T => new T.BoxGeometry(1, 1, 0.02, 12, 12, 1)
  };
  function numbered(name) { let n = 1, t = name; while (state.objs3D.some(e => e.name === t)) t = name + ' ' + (++n); return t; }
  function addShape(name) {
    if (!api.threeReady()) return;
    const T = three(), m = new T.Mesh(SHAPES[name](T), new T.MeshStandardMaterial({ color: '#d9d9d9', roughness: 0.5, flatShading: name === 'Pyramid' || name === 'Gem' })), g = new T.Group();
    g.add(m);
    const e = api.make3DEntry(numbered(name), 'model', g, { s: 0.5 });
    api.addEntry3D(e);
    api.commitSoon();
  }
  function lightRoot(kind, x) {
    const T = three(), root = new T.Group();
    const l = kind === 'spot' ? new T.SpotLight(0xffffff, 1, 0, 0.5, 0.5, 2) : new T.PointLight(0xffffff, 1, 0, 2);
    if (kind === 'spot') { l.target.position.set(0, -1, 0); root.add(l.target); }
    // The lamps of a ready-made world glow without throwing the shadow of their own shade
    l.castShadow = !(x && x.world);
    l.shadow.mapSize.set(1024, 1024);
    l.shadow.bias = -0.002;
    l.shadow.camera.near = 0.05;
    l.position.set(0, 0, 0);
    root.add(l);
    return root;
  }
  function lightEntry(kind, extra) {
    return Object.assign({ id: 'o3' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: numbered(kind === 'spot' ? 'Spotlight' : 'Lamp'), kind: 'light', light: kind, root: lightRoot(kind, extra), base: 1,
      rx: 0, ry: 0, rz: 0, s: 1, sx: 1, sy: 1, sz: 1, px: 0.45, py: 0.75, pz: 0.6, look: 'original', rough: 0.2, color: '#ffd9a0', power: 4, cone: 35, hide: false }, extra);
  }
  function addLight(kind) {
    if (!api.threeReady()) return;
    api.addEntry3D(lightEntry(kind, kind === 'spot' ? { rx: -35, rz: -25 } : {}));
    mode = 'move';
    syncModes();
    api.commitSoon();
  }
  function duplicate() {
    const e = sel3D();
    if (!e) return;
    const T = three(), extra = { px: +(e.px + 0.15).toFixed(4) };
    [...FIELDS.filter(k => k !== 'px'), 'look', 'rough', 'color', 'base', 'depth', 'text', 'power', 'cone', 'soft', 'body', 'dress', 'set', 'vox', 'home', 'fx', 'phys', 'shape'].forEach(k => { if (e[k] !== undefined) extra[k] = e[k] && typeof e[k] === 'object' ? { ...e[k] } : e[k]; });
    let c;
    if (e.kind === 'light') c = lightEntry(e.light, extra);
    else {
      let skinned = false;
      const was = [];
      e.root.traverse(o => { if (o.isSkinnedMesh || o.isBone) skinned = true; });
      if (skinned && !e.head) { api.showToast('Objects with a skeleton cannot be copied. Import the file again instead.'); return; }
      // clone() would turn the stored materials in userData into text, so take them out first
      if (!e.head) e.root.traverse(o => { was.push([o, o.userData]); o.userData = {}; });
      const root = e.head || e.set ? null : e.root.clone(true);
      was.forEach(([o, u]) => { o.userData = u; });
      const src = [], out = [];
      if (root) { e.root.traverse(o => src.push(o)); root.traverse(o => out.push(o)); }
      out.forEach((o, i) => { if (!o.isMesh) return; const m = src[i].userData.origMat || src[i].material; o.material = Array.isArray(m) ? m.map(q => q.clone()) : m.clone(); if (e.kind === 'text') o.geometry = o.geometry.clone(); });
      if (e.head) { c = Object.assign(api.make3DEntry('', e.kind, new T.Group(), {}), extra, { head: { ...e.head } }); if (e.body) { c.fk0 = e.bones.map(b => ({ ...b.userData.fk })); c.hip = { ...e.hip }; } }
      else if (e.set) { c = Object.assign(api.make3DEntry('', 'model', new T.Group(), {}), extra); c.root.clear(); }
      else c = Object.assign(api.make3DEntry('', e.kind, new T.Group(), {}), extra, { root });
      if (c.look !== 'original' || c.fx) api.applyLook(c);
    }
    if (e.parts) {
      const host = c.root.getObjectByName('faceParts');
      if (host) host.parent.remove(host);
      c.parts = JSON.parse(JSON.stringify(e.parts));
      c.partV = { ...api.faceParts().values(e) };
    }
    c.name = numbered(e.name);
    api.addEntry3D(c);
    api.commitSoon();
  }
  function copies(e, n, change) {
    let made = 0;
    for (let i = 0; i < n; i++) { const had = state.objs3D.length; state.sel3D = e.id; duplicate(); if (state.objs3D.length === had) break; Object.assign(sel3D(), change(i)); made++; }
    state.sel3D = e.id;
    return made;
  }
  // Called for every object each time the scene is placed
  function placeLight(e) {
    const l = e.root.children.find(o => o.isLight);
    l.color.set(e.color);
    l.intensity = e.power;
    if (l.isSpotLight) l.angle = clamp(e.cone, 2, 85) * RAD;
  }

  /* ---------------------------------------------------------------- UNDO */
  const KEEP = [...FIELDS, 'lock', 'name', 'set', 'world', 'starter', 'look', 'rough', 'color', 'depth', 'hide', 'power', 'cone', 'parts', 'head', 'body', 'soft', 'fx', 'phys', 'shape', 'talks', 'voice', 'voicePitch', 'vox', 'song', 'cast'];
  // How each skeleton is bent, so undo and saved projects remember a pose. Nothing is kept for one standing at rest.
  const poseOf = (e) => { const p = (e.bones || []).map(b => { const f = b.userData.fk; return f && Math.hypot(f.x, f.y, f.z) > 0.05 ? [f.x, f.y, f.z].map(v => Math.round(v * 100) / 100) : 0; }); return p.some(Boolean) ? p : null; };
  function snapshot() {
    return { objs: state.objs3D.slice(), data: { poses: state.objs3D.map(poseOf), list: state.objs3D.map(e => [e.id, ...KEEP.map(k => e[k])]), cam: { ...cam }, light: { ...state.light3 }, shadow: { ...state.shadow3 }, shots: shots() } };
  }
  function restore(objs, d) {
    if (objs.length || state.objs3D.length) {
      const scene = api.ensureRenderer3D().scene;
      state.objs3D.forEach(e => { if (!objs.includes(e)) scene.remove(e.root); });
      objs.forEach(e => { if (!state.objs3D.includes(e)) scene.add(e.root); });
    }
    state.objs3D = objs.slice();
    objs.forEach((e, i) => {
      const was = [e.look, e.rough, e.color, JSON.stringify(e.fx)].join(), deep = e.depth;
      KEEP.forEach((k, j) => { const v = d.list[i][j + 1]; if (v === null || v === undefined) delete e[k]; else e[k] = v; });
      if (e.kind === 'light') return;
      const pose = d.poses && d.poses[i];
      if (d.poses && (pose || poseOf(e))) api.pose.set(e, pose);
      if (e.kind === 'text' && e.depth !== deep) api.rebuild3DText(e);
      if ([e.look, e.rough, e.color, JSON.stringify(e.fx)].join() !== was) { if (e.kind === 'text') { const m = e.root.children[0]; (m.userData.origMat || m.material).color.set(e.color); } api.applyLook(e); }
    });
    if (!sel3D()) state.sel3D = null;
    Object.assign(cam, d.cam); Object.assign(state.light3, d.light); Object.assign(state.shadow3, d.shadow);
    state.shots3D = d.shots;
    state.obj3DDirty = true;
    drawShots();
  }

  /* ---------------------------------------------------------------- PANEL */
  const num = (v) => +(+v).toFixed(2);
  const SLIDERS = {
    camLens: [() => cam.lens, v => setLens(v)], camClose: [() => Math.log2(cam.zoom), v => { cam.zoom = Math.pow(2, v); }],
    camAz: [() => ((cam.az + 180) % 360 + 360) % 360 - 180, v => { cam.az = v; }], camTilt: [() => cam.tilt, v => { cam.tilt = v; }], camRoll: [() => cam.roll, v => { cam.roll = v; }],
    sunAz: [() => state.light3.az, v => { state.light3.az = v; }], sunEl: [() => state.light3.el, v => { state.light3.el = v; }], sunInt: [() => state.light3.int, v => { state.light3.int = v; }],
    power: [() => (sel3D() || {}).power || 0, v => { const e = sel3D(); if (e) e.power = v; }], cone: [() => (sel3D() || {}).cone || 0, v => { const e = sel3D(); if (e) e.cone = v; }]
  };
  Object.keys(SLIDERS).forEach(k => $('param-' + k).addEventListener('input', (ev) => { SLIDERS[k][1](parseFloat(ev.target.value)); $('val-' + k).textContent = num(ev.target.value); soon(); }));
  $('btnTrace').addEventListener('click', () => { $('chkPT').click(); syncPanel(); });
  $('chkPT').addEventListener('change', () => syncPanel());
  function syncModes() {
    document.querySelectorAll('[data-mode3d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode3d === mode));
  }
  function syncPanel() {
    syncTools();
    Object.keys(SLIDERS).forEach(k => { const v = SLIDERS[k][0](), s = $('param-' + k); if (document.activeElement !== s || nav || op) s.value = v; $('val-' + k).textContent = k === 'camClose' ? num(Math.pow(2, v)) + '×' : Math.round(v * 10) / 10; });
    document.querySelectorAll('[data-lens]').forEach(b => b.setAttribute('aria-pressed', Math.round(cam.lens) === +b.dataset.lens));
    $('btnTrace').setAttribute('aria-pressed', $('chkPT').checked);
    $('chkFlat').checked = !!cam.flat;
    $('selShadow3D').value = state.shadow3.on;
    const e = sel3D(), light = !!e && e.kind === 'light';
    $('obj3DLight').classList.toggle('hidden', !light);
    $('coneRow').classList.toggle('hidden', !light || e.light !== 'spot');
    $('obj3DMat').classList.toggle('hidden', light);
    document.querySelectorAll('.size-only').forEach(q => q.classList.toggle('hidden', light));
    if (!e) return;
    if (document.activeElement !== $('obj3DName')) $('obj3DName').value = e.name;
    if (light) $('light3DColor').value = e.color;
    [['rotX', e.rx], ['rotY', e.ry], ['rotZ', e.rz], ['s3', e.s], ['px3', e.px], ['py3', e.py], ['pz3', e.pz], ['sx3', e.sx], ['sy3', e.sy], ['sz3', e.sz]].forEach(([k, v]) => { const s = $('param-' + k); if (document.activeElement !== s || nav || op) s.value = v; $('val-' + k).textContent = num(v); });
  }
  document.querySelectorAll('[data-mode3d]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode3d; hover = null; syncModes(); if (mode === 'pose') { const e = sel3D(); tip(e && joints(e).length ? 'Drag a white dot to bend that part. Drag anywhere else on the model to move all of it.' : 'Pick a character first, then drag the white dots to pose it.'); clearTimeout(tipTimer); tipTimer = setTimeout(() => tip(''), 6000); } drawOverlay(); }));
  document.querySelectorAll('[data-view3d]').forEach(b => b.addEventListener('click', () => view(b.dataset.view3d)));
  document.querySelectorAll('[data-lens]').forEach(b => b.addEventListener('click', () => { setLens(+b.dataset.lens); done(); }));
  document.querySelectorAll('[data-shape]').forEach(b => b.addEventListener('click', () => addShape(b.dataset.shape)));
  document.querySelectorAll('[data-light]').forEach(b => b.addEventListener('click', () => addLight(b.dataset.light)));
  $('btnFrame3D').addEventListener('click', frame);
  $('btnResetCam').addEventListener('click', resetCamera);
  $('btnDuplicate3D').addEventListener('click', duplicate);
  $('chkFlat').addEventListener('change', (ev) => { cam.flat = ev.target.checked; done(); });
  $('chkKeepSize').addEventListener('change', (ev) => { keepSize = ev.target.checked; });
  $('chkGrid3D').addEventListener('change', (ev) => { grid = ev.target.checked; drawOverlay(); });
  $('chkThirds').addEventListener('change', (ev) => { thirds = ev.target.checked; drawOverlay(); });
  $('chkLocal3D').addEventListener('change', (ev) => { space = ev.target.checked ? 'local' : 'world'; drawOverlay(); });
  $('obj3DName').addEventListener('input', (ev) => { const e = sel3D(); if (e) { e.name = ev.target.value.trim() || 'Object'; api.refresh3DPanel(); } });
  $('light3DColor').addEventListener('input', (ev) => { const e = sel3D(); if (e) { e.color = ev.target.value; soon(); } });
  $('selShadow3D').addEventListener('change', (ev) => {
    state.shadow3.on = ev.target.value;
    if (ev.target.value === 'floor') state.shadow3.pos = api.floorHeight();
    if (ev.target.value === 'wall') state.shadow3.pos = -0.4;
    done();
  });
  $('btnSaveShot').addEventListener('click', () => {
    let n = shots().length + 1;
    while (shots().some(s => s.name === 'View ' + n)) n++;
    shots().push({ name: 'View ' + n, v: grab(), flat: !!cam.flat });
    state.shotOn = shots().length - 1;
    drawShots();
    api.commitSoon();
  });
  const key = (cut) => { const f = api.keyCamera(grab(), cut); api.showToast((cut ? 'The picture cuts to this view at frame ' : 'The camera glides to this view by frame ') + f); };
  $('btnCamGlide').addEventListener('click', () => key(false));
  $('btnCamCut').addEventListener('click', () => key(true));
  syncModes();

  return { pick, soon, lightEntry, duplicate, rayAt, toScreen, worldPerPixel, copies, drawOverlay, syncPanel, placeLight, snapshot, restore, get busy() { return !!(op || nav || limb); }, cancel: () => { if (op) finish(false); nav = null; limb = null; hover = null; tip(''); }, joints: () => joints(sel3D()).map(j => ({ role: j.b.userData.role || j.b.name, x: j.s.x, y: j.s.y })) };
};
