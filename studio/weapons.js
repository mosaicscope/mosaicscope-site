/* Weapons and hits for MosaicScope Studio. Pick up a game weapon, then click in the picture to fire.
   Holes stick to whatever was hit and move with it. Grown characters and creatures can bleed: drops fly with
   gravity and drag, leave marks on the floor, and the wound runs. Children are never wounded.
   The effects are live on screen; they are not keyframed, so a saved movie does not include them. */
window.StudioWeapons = function (api) {
  'use strict';
  const T = () => window.ThreeKit.THREE, FLOOR = -0.81, state = api.state;
  const GUNS = { 'Toy blaster': { speed: 320, pellets: 1, spread: 0.004, hole: 0.013, blood: 26 }, 'Scatter blaster': { speed: 380, pellets: 9, spread: 0.06, hole: 0.008, blood: 7 }, 'Longbow': { speed: 60, pellets: 1, spread: 0.006, hole: 0.016, blood: 20, arrow: true }, 'Chainsaw': { speed: 20, pellets: 14, spread: 0.035, hole: 0.009, blood: 12, saw: true } };
  const on = { fire: false, blood: true, gun: 'Toy blaster' };
  let marks = [], drops = [], pools = [], runs = [], stats, raf = 0, last = 0, read = () => {};
  const clear0 = () => { stats = { shots: 0, hits: 0, misses: 0, holes: 0, drops: 0, last: '—' }; };
  clear0();
  // Who must never be wounded: anyone built as a child
  const child = (e) => !e.creature && ((e.body && e.body.tall <= -0.9) || (e.dress && e.dress.tall <= -0.9) || (e.head && e.head.seed === 5.6) || e.kid);
  const person = (e) => !!(e && (e.head || e.body));
  let geo = null, mats = null;
  const kit = () => {
    if (geo) return; const t = T();
    geo = { disc: new t.CircleGeometry(1, 20), ring: new t.RingGeometry(1, 1.9, 20), drop: new t.SphereGeometry(1, 8, 6), run: new t.PlaneGeometry(1, 1).translate(0, -0.5, 0), shaft: new t.CylinderGeometry(0.008, 0.008, 0.4, 8).rotateX(Math.PI / 2).translate(0, 0, 0.17) };
    const flat = (color, o) => new t.MeshPhysicalMaterial({ color, roughness: 0.3, side: t.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, ...o });
    mats = { hole: flat('#0b0807', { roughness: 0.9 }), scorch: flat('#3a2d24', { transparent: true, opacity: 0.75, roughness: 0.9 }), blood: flat('#9c0b12', { roughness: 0.08, clearcoat: 1 }), wood: flat('#8a5a34', { roughness: 0.7 }) };
  };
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
    host.attach(q); marks.push(q);
    while (marks.length > 400) marks.shift().removeFromParent();
  }
  function wound(hit, dir, normal, gun) {
    kit();
    const t = T(), r = gun.hole * (0.8 + Math.random() * 0.5), h = mesh(geo.disc, mats.hole);
    h.scale.set(r, r * (gun.saw ? 0.3 : 1), 1); stick(hit.object, h, hit.point, normal, 0.0045); stats.holes++;
    if (!gun.saw) { const s = mesh(geo.ring, mats.scorch); s.scale.setScalar(r); stick(hit.object, s, hit.point, normal, 0.0025); }
    if (gun.arrow) { const a = mesh(geo.shaft, mats.wood); a.position.copy(hit.point); a.lookAt(hit.point.clone().sub(dir)); api.scene().add(a); api.scene().updateMatrixWorld(true); hit.object.attach(a); marks.push(a); }
    return r;
  }
  function bleed(hit, dir, normal, gun, r) {
    const t = T();
    const s = mesh(geo.disc, mats.blood); s.scale.set(r * 2.6, r * (gun.saw ? 1.2 : 2.6), 1); stick(hit.object, s, hit.point, normal, 0.0036);
    // The run follows gravity along the skin
    const down = new t.Vector3(0, -1, 0).addScaledVector(normal, normal.y).normalize(), w = mesh(geo.run, mats.blood);
    w.position.copy(hit.point).addScaledVector(normal, 0.006);
    const side = new t.Vector3().crossVectors(down.clone().negate(), normal).normalize(), up = down.clone().negate(), out = new t.Vector3().crossVectors(side, up);
    w.quaternion.setFromRotationMatrix(new t.Matrix4().makeBasis(side, up, out)); w.scale.set(r * 1.5, 0.02, 1);
    api.scene().add(w); api.scene().updateMatrixWorld(true); hit.object.attach(w); marks.push(w); runs.push({ q: w, len: 0.05 + Math.random() * 0.14, age: 0 });
    for (let i = 0; i < gun.blood; i++) {
      const back = Math.random() < 0.65, base = back ? normal : dir, v = base.clone().multiplyScalar(0.4 + Math.random() * 1.6).add(new t.Vector3(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).multiplyScalar(1.3));
      const d = mesh(geo.drop, mats.blood); d.position.copy(hit.point).addScaledVector(base, back ? 0.01 : 0.05); d.scale.setScalar(0.004 + Math.random() * 0.008);
      api.scene().add(d); drops.push({ q: d, v, r: d.scale.x }); stats.drops++;
    }
  }
  function shoot(ray) {
    const t = T(), gun = GUNS[on.gun]; stats.shots++;
    const list = state.objs3D.filter(e => !e.hide && e.kind !== 'light');
    for (let n = 0; n < gun.pellets; n++) {
      const dir = ray.ray.direction.clone().add(new t.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(gun.spread)).normalize();
      const rc = new t.Raycaster(ray.ray.origin, dir), found = rc.intersectObjects(list.map(e => e.root), true).find(h => h.face && h.object.isMesh && h.object.visible && !h.object.userData.volume && !h.object.userData.effect);
      if (!found) { stats.misses++; continue; }
      const e = list.find(x => { let o = found.object; while (o) { if (o === x.root) return true; o = o.parent; } return false; });
      if (person(e) && child(e)) { api.showToast('No hits on children.'); stats.misses++; continue; }
      const normal = found.face.normal.clone().transformDirection(found.object.matrixWorld); if (normal.dot(dir) > 0) normal.negate();
      stats.hits++;
      const r = wound(found, dir, normal, gun);
      if (on.blood && person(e)) bleed(found, dir, normal, gun, r);
      stats.last = (e ? e.name : 'something') + ', ' + found.distance.toFixed(2) + ' m, ' + Math.round(gun.speed * Math.exp(-0.002 * found.distance)) + ' m/s, ' + Math.round(Math.acos(Math.min(1, Math.abs(normal.dot(dir)))) * 180 / Math.PI) + '° off square';
    }
    redraw(); wake();
  }
  function tick(ts) {
    raf = 0;
    const dt = last ? Math.min(0.04, (ts - last) / 1000) : 0.016; last = ts;
    drops = drops.filter(d => {
      const sp = d.v.length(), vt = 64 * Math.sqrt(d.r);
      d.v.multiplyScalar(1 - Math.min(0.5, 9.81 / (vt * vt) * sp * dt)); d.v.y -= 9.81 * dt; d.q.position.addScaledVector(d.v, dt);
      if (d.q.position.y > FLOOR + 0.002) return true;
      d.q.removeFromParent();
      const p = mesh(geo.disc, mats.blood); p.rotation.x = -Math.PI / 2; p.position.set(d.q.position.x, FLOOR + 0.002 + pools.length * 2e-6, d.q.position.z); p.scale.setScalar(d.r * (2 + d.v.length() * 0.8)); api.scene().add(p); pools.push(p);
      while (pools.length > 500) pools.shift().removeFromParent();
      return false;
    });
    runs = runs.filter(w => { w.age += dt; const k = Math.min(1, w.age / 3.5); w.q.scale.y = Math.max(0.001, w.len * (1 - (1 - k) * (1 - k))); return k < 1; });
    redraw();
    if (drops.length || runs.length) wake(); else last = 0;
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  function cleanUp() { [...marks, ...pools, ...drops.map(d => d.q)].forEach(q => q.removeFromParent()); marks = []; pools = []; drops = []; runs = []; clear0(); redraw(); }

  // While firing is on, a click in the picture fires instead of moving things
  window.addEventListener('pointerdown', (ev) => {
    if (!on.fire || ev.button !== 0 || !api.viewport.contains(ev.target) || ev.target.closest('button, .zoom, .bar3d') || !api.active()) return;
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
  body.append(el('p', 'hint', 'Pick a character and give them something to hold. Then press Start firing and click what you want to hit.'), give, pick, fire, gore, button('Clean up', cleanUp, 'btn block'), out, el('p', 'hint', 'Hits show on screen while you work. They are not saved into movies.'));
  read = () => {
    if (!sec.open) return;
    const rows = [['Shots', stats.shots], ['Hits', stats.hits], ['Misses', stats.misses], ['Holes', stats.holes], ['Blood drops', stats.drops], ['Last hit', stats.last]];
    if (out.children.length !== rows.length * 2) { out.textContent = ''; rows.forEach(() => out.append(el('dt'), el('dd'))); }
    rows.forEach(([k, v], i) => { out.children[i * 2].textContent = k; out.children[i * 2 + 1].textContent = String(v); });
  };
  sec.addEventListener('toggle', read);
  return { on, shoot, cleanUp, step: (ts) => { cancelAnimationFrame(raf); tick(ts); }, child, stats: () => stats, live: () => ({ marks: marks.length, drops: drops.length, pools: pools.length }) };
};
