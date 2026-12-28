/* Weapons and hits for MosaicScope Studio. Pick up a game weapon, then click in the picture to fire.
   Holes stick to whatever was hit and move with it. Grown characters and creatures can bleed: drops fly with
   gravity and drag, leave marks on the floor, and the wound runs. Children are never wounded.
   Every shot is stamped with the frame it was fired on, and everything it leaves is worked out from its age,
   so Play and Save show the same hits at the same moments. */
window.StudioWeapons = function (api) {
  'use strict';
  const T = () => window.ThreeKit.THREE, FLOOR = -0.81, state = api.state;
  const GUNS = { 'Toy blaster': { speed: 320, pellets: 1, spread: 0.004, hole: 0.013, blood: 26 }, 'Scatter blaster': { speed: 380, pellets: 9, spread: 0.06, hole: 0.008, blood: 7 }, 'Longbow': { speed: 60, pellets: 1, spread: 0.006, hole: 0.016, blood: 20, arrow: true }, 'Chainsaw': { speed: 20, pellets: 14, spread: 0.035, hole: 0.009, blood: 12, saw: true } };
  const on = { fire: false, blood: true, gun: 'Toy blaster', amount: 'Heavy' };
  const AMOUNT = { Light: 0.5, Heavy: 1, Crazy: 2.2 };
  let shots = [], cur = null, stats, raf = 0, read = () => {};
  const clear0 = () => { stats = { shots: 0, hits: 0, misses: 0, holes: 0, drops: 0, last: '—' }; };
  clear0();
  // Who must never be wounded: anyone built as a child
  const child = (e) => !e.creature && ((e.body && e.body.tall <= -0.9) || (e.dress && e.dress.tall <= -0.9) || (e.head && e.head.seed === 5.6) || e.kid || /^(child|kid|baby)/i.test(e.name || ''));
  const person = (e) => !!(e && (e.head || e.body));
  let geo = null, mats = null, blobs = null;
  const kit = () => {
    if (geo) return; const t = T();
    geo = { disc: new t.CircleGeometry(1, 20), ring: new t.RingGeometry(1, 1.9, 20), drop: new t.SphereGeometry(1, 8, 6), run: new t.PlaneGeometry(1, 1).translate(0, -0.5, 0), shaft: new t.CylinderGeometry(0.008, 0.008, 0.4, 8).rotateX(Math.PI / 2).translate(0, 0, 0.17) };
    // Liquid never lands as a perfect circle
    blobs = [0, 1, 2, 3, 4, 5].map(() => { const g = new t.CircleGeometry(1, 40), p = g.attributes.position, a = Math.random() * 9, b = Math.random() * 9; for (let i = 1; i < p.count; i++) { const th = Math.atan2(p.getY(i), p.getX(i)), k = 1 + 0.18 * Math.sin(th * 3 + a) + 0.11 * Math.sin(th * 5 + b) + 0.06 * Math.sin(th * 11 + a * b); p.setXY(i, p.getX(i) * k, p.getY(i) * k); } return g; });
    const flat = (color, o) => new t.MeshPhysicalMaterial({ color, roughness: 0.3, side: t.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, ...o });
    mats = { flash: new t.MeshBasicMaterial({ color: '#ffd27a' }), hole: flat('#0b0807', { roughness: 0.9 }), scorch: flat('#3a2d24', { transparent: true, opacity: 0.75, roughness: 0.9 }), blood: flat('#9c0b12', { roughness: 0.08, clearcoat: 1 }), dark: flat('#560207', { roughness: 0.55, envMapIntensity: 0.3 }), wood: flat('#8a5a34', { roughness: 0.7 }) };
  };
  const blob = () => blobs[Math.floor(Math.random() * blobs.length)];
  const mesh = (g, m) => { const q = new (T().Mesh)(g, m); q.userData.effect = true; q.raycast = () => {}; return q; };
  const redraw = () => { state.obj3DDirty = true; api.render(); read(); };
  // A mark is put down in the world, then handed to what it is stuck on, so it moves with it
  function stick(obj, q, point, normal, lift) {
    const t = T(); q.position.copy(point).addScaledVector(normal, lift); q.quaternion.setFromUnitVectors(new t.Vector3(0, 0, 1), normal);
    const scene = api.scene(); scene.add(q); scene.updateMatrixWorld(true);
    let host = obj;
    if (obj.isSkinnedMesh) {
      let best = null, near = 1e9; const p = new t.Vector3();
      obj.skeleton.bones.forEach(b => { const d = b.getWorldPosition(p).distanceToSquared(point); if (d < near) { near = d; best = b; } });
      host = best || obj;
    }
    host.attach(q); cur.parts.push(q);
  }
  function wound(hit, dir, normal, gun) {
    kit();
    const t = T(), r = gun.hole * (0.8 + Math.random() * 0.5), h = mesh(geo.disc, mats.hole);
    h.scale.set(r, r * (gun.saw ? 0.3 : 1), 1); stick(hit.object, h, hit.point, normal, 0.0045); stats.holes++;
    if (!gun.saw) { const s = mesh(geo.ring, mats.scorch); s.scale.setScalar(r); stick(hit.object, s, hit.point, normal, 0.0025); }
    if (gun.arrow) { const a = mesh(geo.shaft, mats.wood); a.position.copy(hit.point); a.lookAt(hit.point.clone().sub(dir)); api.scene().add(a); api.scene().updateMatrixWorld(true); hit.object.attach(a); cur.parts.push(a); }
    return r;
  }
  // Something that appears, then spreads to its full size
  // Sizes are given in the world's units, so allow for whatever scale the thing it is stuck on has
  function grow(q, t0, dur, x, y, line) { const k = q.scale.clone(); cur.grow.push({ q, t0, dur, x: x * k.x, y: y * k.y, line }); }
  // A trickle finds its way down the skin, one short step at a time, feeling for the surface under it
  function trickle(hit, normal, width, steps, lean) {
    const t = T(), rc = new t.Raycaster(), n = normal.clone(); let at = hit.point.clone(), k = 0;
    for (; k < steps; k++) {
      const down = new t.Vector3(0, -1, 0).addScaledVector(n, n.y);
      if (down.lengthSq() < 0.04) break;
      down.normalize();
      const side = new t.Vector3().crossVectors(down, n).normalize(), want = at.clone().addScaledVector(down, 0.02).addScaledVector(side, lean + (Math.random() - 0.5) * 0.009);
      rc.set(want.clone().addScaledVector(n, 0.05), n.clone().negate()); rc.far = 0.11;
      const found = rc.intersectObject(hit.object, false)[0];
      if (!found) break;
      const next = found.point, up = at.clone().sub(next), len = up.length();
      if (len > 0.06 || next.y > at.y) break;
      up.normalize(); n.copy(found.face.normal).transformDirection(hit.object.matrixWorld); if (n.dot(normal) < -0.2) n.negate();
      const across = new t.Vector3().crossVectors(up, n).normalize(), out = new t.Vector3().crossVectors(across, up), w = width * (1 - 0.55 * k / steps);
      const seg = mesh(geo.run, mats.blood); seg.position.copy(at).addScaledVector(n, 0.005); seg.quaternion.setFromRotationMatrix(new t.Matrix4().makeBasis(across, up, out));
      api.scene().add(seg); api.scene().updateMatrixWorld(true); hit.object.attach(seg); cur.parts.push(seg); grow(seg, 0.2 + k * 0.2, 0.2, w, len * 1.25, true);
      at = next.clone();
    }
    const bead = mesh(geo.disc, mats.blood); stick(hit.object, bead, at, n, 0.0062); grow(bead, 0.2 + k * 0.2, 0.3, width * 0.8, width);
    return { at, n, when: 0.4 + k * 0.2 };
  }
  function droplet(from, v, r, anchor, t0) {
    const d = mesh(geo.drop, mats.blood); d.position.copy(from); d.scale.setScalar(r); api.scene().add(d); fall(d, v, anchor, t0); stats.drops++;
  }
  function bleed(hit, dir, normal, gun, r, who, first) {
    const t = T(), A = AMOUNT[on.amount], rnd = () => Math.random() - 0.5;
    const s = mesh(blob(), mats.dark); stick(hit.object, s, hit.point, normal, 0.0036); grow(s, 0, 1.6, r * 2.8 * Math.sqrt(A), r * (gun.saw ? 1.4 : 2.8) * Math.sqrt(A));
    const spray = (n, speed, t0) => { for (let i = 0; i < n; i++) { const back = Math.random() < 0.65, base = back ? normal : dir; droplet(hit.point.clone().addScaledVector(base, back ? 0.01 : 0.05), base.clone().multiplyScalar(speed * (0.3 + Math.random())).add(new t.Vector3(rnd(), rnd() + 0.2, rnd()).multiplyScalar(speed * 0.7)), 0.003 + Math.random() * 0.008, s, t0 + Math.random() * 0.08); } };
    spray(Math.ceil(gun.blood * A), 1.5, 0);
    if (!first) return;
    // It keeps pumping, weaker each beat
    for (let p = 1; p <= Math.round(3 * A); p++) spray(Math.ceil(6 * A), 1.3 / (1 + p * 0.45), p * 0.8);
    let end = null;
    const trails = Math.max(1, Math.round(1.6 * A));
    for (let i = 0; i < trails; i++) { const e = trickle(hit, normal, r * (i ? 0.9 : 1.6), Math.round((10 + Math.random() * 14) * Math.sqrt(A)), (i - (trails - 1) / 2) * 0.006); if (!i) end = e; }
    // Drips fall off the end of the longest trickle
    for (let i = 0; i < Math.round(9 * A); i++) droplet(end.at.clone().addScaledVector(end.n, 0.012), end.n.clone().multiplyScalar(0.08), 0.007 + Math.random() * 0.004, s, end.when + i * 0.55);
    // The puddle under the wound creeps outward
    const under = end.at.clone().addScaledVector(end.n, 0.04), pool = mesh(blob(), mats.dark);
    pool.rotation.x = -Math.PI / 2; pool.rotation.z = Math.random() * 6; pool.position.set(under.x, floorAt(under.x, under.z) + 0.004 + Math.random() * 0.0015, under.z); api.scene().add(pool); cur.parts.push(pool);
    const R = (0.12 + Math.random() * 0.07) * Math.sqrt(A); grow(pool, 0.7, 11, R, R * 0.8);
    // Whatever stands behind gets spattered
    const rc = new t.Raycaster(hit.point.clone().addScaledVector(dir, 0.08), dir.clone()); rc.far = 3.5;
    const behind = rc.intersectObjects(state.objs3D.filter(e => e !== who && !e.hide && e.kind !== 'light' && !(person(e) && child(e))).map(e => e.root), true).find(h => h.face && h.object.isMesh && !h.object.userData.effect && !h.object.userData.volume);
    if (behind) {
      const n = behind.face.normal.clone().transformDirection(behind.object.matrixWorld); if (n.dot(dir) > 0) n.negate();
      const a = new t.Vector3().crossVectors(n, Math.abs(n.y) > 0.9 ? new t.Vector3(1, 0, 0) : new t.Vector3(0, 1, 0)).normalize(), b = new t.Vector3().crossVectors(n, a), when = behind.distance / 14;
      for (let i = 0; i < Math.round(16 * A); i++) { const far = Math.pow(Math.random(), 1.7) * 0.3, th = Math.random() * 7, q = mesh(blob(), mats.blood); stick(behind.object, q, behind.point.clone().addScaledVector(a, Math.cos(th) * far).addScaledVector(b, Math.sin(th) * far), n, 0.004 + Math.random() * 0.001); const sz = (0.006 + Math.random() * 0.022 * (1 - far * 2.5)) * Math.sqrt(A); grow(q, when, 0.08, sz, sz * (0.7 + Math.random() * 0.8)); }
    }
  }
  // A drop's whole flight is worked out when it leaves the wound, so any moment of it can be shown again
  // The top of whatever lies on the ground there: the floor itself, a rug, a step
  function floorAt(x, z) {
    const t = T(), rc = new t.Raycaster(new t.Vector3(x, FLOOR + 0.22, z), new t.Vector3(0, -1, 0)); rc.far = 0.3;
    const found = rc.intersectObjects(state.objs3D.filter(e => !e.hide && e.kind !== 'light' && !person(e)).map(e => e.root), true).find(h => h.object.isMesh && !h.object.userData.effect && !h.object.userData.volume);
    return found ? Math.max(FLOOR, found.point.y) : FLOOR;
  }
  function fall(d, v, anchor, t0) {
    const floor = floorAt(d.position.x, d.position.z);
    const path = [d.position.clone()], p = d.position.clone(), r = d.scale.x, vt = 64 * Math.sqrt(r), dt = 1 / 60;
    while (p.y > floor + 0.002 && path.length < 240) { v.multiplyScalar(1 - Math.min(0.5, 9.81 / (vt * vt) * v.length() * dt)); v.y -= 9.81 * dt; p.addScaledVector(v, dt); path.push(p.clone()); }
    const pool = mesh(blob(), mats.blood); pool.rotation.x = -Math.PI / 2; pool.position.set(p.x, floor + 0.002 + Math.random() * 0.001, p.z); pool.scale.setScalar(r * (2 + v.length() * 0.8)); api.scene().add(pool);
    cur.drops.push({ q: d, path, pool, anchor, t0: t0 || 0, from: anchor.getWorldPosition(new (T().Vector3)()) });
  }
  // The streak and spark seen for the first instant of a shot
  function flash(ray, point, saw) {
    const t = T(), f = mesh(geo.drop, mats.flash); f.position.copy(point); f.scale.setScalar(saw ? 0.015 : 0.035); api.scene().add(f); cur.flash.push(f);
    if (saw) return;
    const from = ray.origin.clone().addScaledVector(ray.direction, 0.6); from.y -= 0.22;
    const line = mesh(geo.drop, mats.flash); line.position.copy(from).lerp(point, 0.5); line.lookAt(point); line.scale.set(0.004, 0.004, from.distanceTo(point) / 2); api.scene().add(line); cur.flash.push(line);
  }
  // Shows one shot as it is so many seconds after it was fired
  function pose(s, age) {
    const here = age >= 0, v = new (T().Vector3)();
    s.parts.forEach(q => { q.visible = here; });
    s.flash.forEach(q => { q.visible = here && age < 0.1; });
    s.grow.forEach(g => { const k = Math.min(1, (age - g.t0) / g.dur), e = 1 - (1 - Math.max(0, k)) ** 2; g.q.visible = age >= g.t0; g.q.scale.x = g.line ? g.x : g.x * (0.25 + 0.75 * e); g.q.scale.y = Math.max(1e-6, g.y * (g.line ? e : 0.25 + 0.75 * e)); });
    s.drops.forEach(d => {
      const gone = age >= d.t0, i = Math.floor((age - d.t0) * 60), flying = gone && i < d.path.length;
      d.q.visible = flying; d.pool.visible = gone && !flying;
      if (flying) d.q.position.copy(d.path[i]).add(d.anchor.getWorldPosition(v).sub(d.from));
    });
  }
  // Called for every frame shown. While playing or saving, time comes from the frame; while editing, from the clock
  function seek(f, timed) {
    if (!shots.length) return;
    const now = performance.now(), fps = state.anim.fps;
    shots.forEach(s => pose(s, timed ? (f - s.at) / fps : (now - s.born) / 1000));
    state.obj3DDirty = true;
  }
  // Shots taken while the picture stood still are played one after another, and the movie is made long enough
  function arrange() {
    const a = state.anim, fps = a.fps, still = shots.filter(s => s.still), gap = Math.min(0.6, 20 / Math.max(1, still.length));
    still.forEach((s, i) => { s.at = Math.round(fps * (0.7 + i * gap)); });
    const need = Math.min(fps * 60, Math.max(0, ...shots.map(s => s.at)) + fps * (on.blood ? 8 : 3));
    a.frames = Object.keys(a.keys).length || state.movie ? Math.max(a.frames, need) : need;
  }
  function drop(s) { [...s.parts, ...s.flash, ...s.drops.flatMap(d => [d.q, d.pool])].forEach(q => q.removeFromParent()); }
  function shoot(ray) {
    const t = T(), gun = GUNS[on.gun]; stats.shots++;
    const list = state.objs3D.filter(e => !e.hide && e.kind !== 'light');
    cur = { at: state.anim.frame, still: !state.anim.playing, born: performance.now(), parts: [], flash: [], drops: [], grow: [] };
    let bled = 0;
    for (let n = 0; n < gun.pellets; n++) {
      const dir = ray.ray.direction.clone().add(new t.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(gun.spread)).normalize();
      const rc = new t.Raycaster(ray.ray.origin, dir), found = rc.intersectObjects(list.map(e => e.root), true).find(h => h.face && h.object.isMesh && h.object.visible && !h.object.userData.volume && !h.object.userData.effect);
      if (!found) { stats.misses++; continue; }
      const e = list.find(x => { let o = found.object; while (o) { if (o === x.root) return true; o = o.parent; } return false; });
      if (person(e) && child(e)) { api.showToast('No hits on children.'); stats.misses++; continue; }
      const normal = found.face.normal.clone().transformDirection(found.object.matrixWorld); if (normal.dot(dir) > 0) normal.negate();
      stats.hits++;
      const r = wound(found, dir, normal, gun);
      flash(rc.ray, found.point, gun.saw);
      if (on.blood && person(e)) bleed(found, dir, normal, gun, r, e, bled++ < 2);
      stats.last = (e ? e.name : 'something') + ', ' + found.distance.toFixed(2) + ' m, ' + Math.round(gun.speed * Math.exp(-0.002 * found.distance)) + ' m/s, ' + Math.round(Math.acos(Math.min(1, Math.abs(normal.dot(dir)))) * 180 / Math.PI) + '° off square';
    }
    if (cur.parts.length) { shots.push(cur); while (shots.length > 60) drop(shots.shift()); pose(cur, 0); }
    redraw(); wake();
  }
  function tick() {
    raf = 0;
    if (state.anim.playing || state.anim.exporting) return;
    seek(state.anim.frame, false); redraw();
    if (shots.some(s => performance.now() - s.born < 13000)) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  function cleanUp() { shots.forEach(drop); shots = []; clear0(); redraw(); }

  // While firing is on, a click in the picture fires instead of moving things
  window.addEventListener('pointerdown', (ev) => {
    if (!on.fire || ev.button !== 0 || !api.viewport.contains(ev.target) || ev.target.closest('button, select, .zoom, .bar3d, .hitbar') || !api.active()) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    const r = api.viewport.getBoundingClientRect();
    shoot(api.rayAt({ x: ev.clientX - r.left, y: ev.clientY - r.top }));
  }, true);

  /* ---------------------------------------------------------------- PANEL */
  const { el, button } = window.StudioPresets, $ = (id) => document.getElementById(id);
  const sec = el('details', 'sec'), sum = el('summary'), body = el('div', 'sec-body stack'), out = el('dl', 'elreadout');
  sec.id = 'weaponSec'; sum.append(el('h3', '', 'Weapons and hits')); sec.append(sum, body); $('faceSec').before(sec);
  const give = el('div', 'chips');
  ['Toy blaster', 'Scatter blaster', 'Longbow', 'Chainsaw', 'Sword', 'Battle axe', 'Mace and chain', 'Shield'].forEach(n => give.append(button(n, () => {
    if (GUNS[n]) { on.gun = n; pick.value = n; }
    if (!api.give(n)) api.showToast(GUNS[n] ? n + ' is ready to fire.' : 'Pick a character first, then choose what they hold.');
    read();
  })));
  const pick = el('select', 'field'); pick.setAttribute('aria-label', 'Fire with');
  Object.keys(GUNS).forEach(n => { const o = el('option', '', n); o.value = n; pick.append(o); });
  pick.addEventListener('change', () => { on.gun = pick.value; });
  const fire = button('Start firing', () => { on.fire = !on.fire; fire.textContent = on.fire ? 'Stop firing' : 'Start firing'; fire.setAttribute('aria-pressed', on.fire); if (on.fire) api.showToast('Click in the picture to fire.'); }, 'btn primary block');
  const gore = el('label', 'row'), box = el('input'); box.type = 'checkbox'; box.checked = true; box.addEventListener('change', () => { on.blood = box.checked; }); gore.append(box, el('span', '', 'Blood (grown characters and creatures only)'));
  body.append(el('p', 'hint', 'Pick a character and give them something to hold. Then press Start firing and click what you want to hit.'), give, pick, fire, gore, button('Clean up', cleanUp, 'btn block'), out, el('p', 'hint', 'Play and Save video show the hits in the order you made them.'));
  read = () => {
    if (!sec.open) return;
    const rows = [['Shots', stats.shots], ['Hits', stats.hits], ['Misses', stats.misses], ['Holes', stats.holes], ['Blood drops', stats.drops], ['Last hit', stats.last]];
    if (out.children.length !== rows.length * 2) { out.textContent = ''; rows.forEach(() => out.append(el('dt'), el('dd'))); }
    rows.forEach(([k, v], i) => { out.children[i * 2].textContent = k; out.children[i * 2 + 1].textContent = String(v); });
  };
  sec.addEventListener('toggle', read);

  /* ---------------------------------------------------------------- EASY MODE
     One bar over the picture: tap to hit, watch, save. */
  const bar = el('div', 'hitbar hidden'), note = el('p', 'hitbar-note'), guns = el('div', 'hitbar-row'), acts = el('div', 'hitbar-row');
  bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Easy hit movie');
  note.setAttribute('role', 'status');
  const say = (t) => { note.textContent = t; };
  const firing = (v) => { on.fire = v; fire.textContent = v ? 'Stop firing' : 'Start firing'; fire.setAttribute('aria-pressed', v); };
  Object.keys(GUNS).forEach(n => { const b = button(n, () => { on.gun = n; pick.value = n; api.give(n); firing(true); mark(); say('Tap what you want to hit.'); }); b.dataset.gun = n; guns.append(b); });
  const mark = () => guns.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.gun === on.gun));
  const watch = button('Watch', () => {
    if (state.anim.playing) { api.play(false); watch.textContent = 'Watch'; firing(true); say('Tap what you want to hit.'); return; }
    if (!shots.length) { say('Tap the picture first.'); return; }
    firing(false); arrange(); api.show(0); api.play(true); watch.textContent = 'Stop'; say('Playing your movie.');
  });
  const save = button('Save video', async () => {
    if (!shots.length) { say('Tap the picture first.'); return; }
    if (state.anim.exporting) return;
    firing(false); arrange(); watch.textContent = 'Watch'; save.disabled = true; say('Saving your video. Keep this tab open.');
    const done = await api.save();
    save.disabled = false; firing(true); say(done);
  }, 'btn primary');
  acts.append(watch, save, button('Clear', () => { cleanUp(); say('Cleared. Tap what you want to hit.'); }), button('Done', () => { firing(false); api.play(false); watch.textContent = 'Watch'; bar.classList.add('hidden'); }));
  bar.append(note, guns, acts); api.viewport.append(bar);
  const openEasy = (gun) => {
    if (gun) { on.gun = gun; pick.value = gun; api.give(gun); }
    if (!state.objs3D.some(person)) api.addPerson();
    bar.classList.remove('hidden'); firing(true); mark(); say('Tap what you want to hit. Then press Save video.');
  };
  const easy = button('Easy hit movie', () => openEasy(), 'btn primary block');
  $('panel3D').prepend(easy);
  return { easy: openEasy, on, shoot, cleanUp, seek, arrange, child, stats: () => stats, live: () => ({ shots: shots.length, at: shots.map(s => s.at), shown: shots.filter(s => s.parts[0].visible).length }) };
};
