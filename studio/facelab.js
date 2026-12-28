/* Face lab for MosaicScope Studio: a finer face mesh, and live measurements read straight off the mesh.
   Sizes assume a head 24 cm tall. */
window.StudioFaceLab = function (api) {
  'use strict';
  const { el } = window.StudioPresets, state = api.state, CM = 10;
  const sec = el('details', 'sec'), sum = el('summary'), body = el('div', 'sec-body stack'), out = el('dl', 'elreadout'), box = el('input'), lab = el('label', 'row');
  sec.id = 'faceLabSec'; sum.append(el('h3', '', 'Face geometry and readout')); sec.append(sum, body); document.getElementById('faceSec').before(sec);
  const HEADS = window.StudioHeads(), pick = el('select', 'field'), xray = el('input'), xlab = el('label', 'row'), bars = el('div', 'stack'), inputs = {};
  xray.type = 'checkbox'; xlab.append(xray, el('span', '', 'See the skull through the skin'));
  pick.setAttribute('aria-label', 'Skull shape'); ['Skull shape: choose…', ...Object.keys(HEADS.SKULLS)].forEach((n, i) => { const o = el('option', '', n); o.value = i ? n : ''; pick.append(o); });
  const person = () => { const e = who(); if (!e) api.toast('Add a character first.'); return e; };
  const set = (change) => { const e = person(); if (!e) return; change(e.head); api.rebuild(); };
  pick.addEventListener('change', () => { const name = pick.value; pick.value = ''; if (name) set((look) => { HEADS.BONES.forEach(([k]) => delete look[k]); Object.assign(look, HEADS.SKULLS[name]); }); });
  xray.addEventListener('change', () => set((look) => { if (xray.checked) look.xray = 1; else delete look.xray; }));
  HEADS.BONES.forEach(([k, name]) => { const l = el('label', 'stack'), r = el('input'); r.type = 'range'; r.min = -1.5; r.max = 1.5; r.step = 0.1; r.addEventListener('change', () => set((look) => { look[k] = +r.value; })); l.append(el('span', '', name), r); bars.append(l); inputs[k] = r; });
  box.type = 'checkbox'; lab.append(box, el('span', '', 'Fine face mesh (about 3 times the points, heavier on slow computers)'));
  body.append(pick, xlab, bars, lab, out, el('p', 'hint', 'Measured from the face as it is this moment.'));
  const who = () => { const s = api.sel(); return s && s.headRig ? s : state.objs3D.find(e => e.headRig && !e.hide); };
  box.addEventListener('change', () => { const e = who(); if (!e) { box.checked = false; api.toast('Add a character first.'); return; } state.objs3D.filter(q => q.head).forEach(q => { if (box.checked) q.head.fine = 1; else delete q.head.fine; }); api.rebuild(); });
  function measure(e) {
    const h = e.headRig, p = h.geo.attributes.position.array, rest = h.S.pos, info = h.S.info, n = info.length;
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9, jaw = 0, cheek = 0, moved = 0, far = 0, sum = 0;
    for (let i = 0; i < n; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2], d = Math.hypot(x - rest[i * 3], y - rest[i * 3 + 1], z - rest[i * 3 + 2]);
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      if (z > 0 && y < -0.5 && y > -0.62) jaw = Math.max(jaw, Math.abs(x));
      if (z > 0 && y < 0 && y > -0.12) cheek = Math.max(cheek, Math.abs(x));
      if (d > 0.002) { moved++; sum += d; far = Math.max(far, d); }
    }
    // The lips are the innermost ring: the gap between its top and bottom is how open the mouth is
    const ring = n / (h.S.rings + 1); let top = -9, low = 9, left = 9, right = -9;
    for (let i = 0; i < ring; i++) { const x = p[i * 3], y = p[i * 3 + 1]; top = Math.max(top, y); low = Math.min(low, y); left = Math.min(left, x); right = Math.max(right, x); }
    const cm = (v) => (v * CM).toFixed(1) + ' cm', mm = (v) => (v * CM * 10).toFixed(1) + ' mm';
    const j = h.jawNow || { angle: 0, slide: 0 };
    return [['Person', e.name], ['Jaw swing', j.angle.toFixed(1) + '°'], ['Joint slide', mm(j.slide)], ['Mesh points', n.toLocaleString()], ['Triangles', (h.geo.index.count / 3).toLocaleString()], ['Head width', cm(x1 - x0)], ['Head height', cm(y1 - y0)], ['Head depth', cm(z1 - z0)], ['Cheek width', cm(cheek * 2)], ['Jaw width', cm(jaw * 2)], ['Mouth width', cm(right - left)], ['Mouth opening', mm(top - low)], ['Points moving', moved.toLocaleString()], ['Furthest move', mm(far)], ['Average move', mm(moved ? sum / moved : 0)]];
  }
  setInterval(() => {
    if (!sec.open || !sec.offsetParent) return;
    const e = who(); if (!e) { out.textContent = 'Add a character to measure.'; return; }
    box.checked = !!e.head.fine; xray.checked = !!e.head.xray;
    const B = HEADS.skullOf(e.head); Object.entries(inputs).forEach(([k, r]) => { if (document.activeElement !== r) r.value = B[k]; });
    const rows = measure(e);
    if (out.children.length !== rows.length * 2) { out.textContent = ''; rows.forEach(() => out.append(el('dt'), el('dd'))); }
    rows.forEach(([k, v], i) => { out.children[i * 2].textContent = k; out.children[i * 2 + 1].textContent = String(v); });
  }, 250);
  return { measure };
};
