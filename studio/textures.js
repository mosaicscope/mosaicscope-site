/* Textures for cars, people, props and the world. Painted by code or taken from your own picture.
   They wrap on from three sides, so nothing needs to be unwrapped first. */
window.StudioTextures = function (api) {
  const { state } = api, { el, button, dialog } = window.StudioPresets, T = () => window.ThreeKit.THREE;
  const N = 512, rnd = (i) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };
  const dots = (x, n, size, colours, seed, round) => { for (let i = 0; i < n; i++) { x.fillStyle = colours[i % colours.length]; const s = size * (0.3 + rnd(seed + i)), a = rnd(seed + i * 2.3) * N, b = rnd(seed + i * 5.9) * N; if (round) { x.beginPath(); x.arc(a, b, s, 0, 7); x.fill(); } else x.fillRect(a, b, s, s); } };
  const fill = (x, c) => { x.fillStyle = c; x.fillRect(0, 0, N, N); };
  const lines = (x, c, w, n, wob, seed) => { x.strokeStyle = c; x.lineWidth = w; for (let i = 0; i < n; i++) { x.beginPath(); for (let a = 0; a <= N; a += 32) { const y = (i + 0.5) * N / n + (rnd(seed + i * 7 + a % N) - 0.5) * wob; if (a) x.lineTo(a, y); else x.moveTo(a, y); } x.stroke(); } };
  // name, first colour, second colour, how it is painted
  const PATTERNS = {
    Brick: ['#a5492f', '#d8cfc0', (x, a, b) => { fill(x, b); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { x.fillStyle = a; x.fillRect(c * 128 + (r % 2) * 64 + 4, r * 64 + 4, 120, 56); } dots(x, 1400, 4, ['#00000030'], 1); }],
    Wood: ['#9a6a3c', '#5d3a1e', (x, a, b) => { fill(x, a); lines(x, b, 3, 40, 14, 3); for (let i = 0; i < 4; i++) { x.fillStyle = b; x.fillRect(i * 128, 0, 3, N); } }],
    Marble: ['#eceae6', '#8b8d94', (x, a, b) => { fill(x, a); x.strokeStyle = b; for (let i = 0; i < 26; i++) { x.lineWidth = 0.5 + rnd(i) * 2.5; let px = rnd(i * 3) * N, py = rnd(i * 5) * N; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 12; k++) { px += (rnd(i * 11 + k) - 0.3) * 60; py += (rnd(i * 17 + k) - 0.5) * 60; x.lineTo(px, py); } x.stroke(); } }],
    'Metal plate': ['#9aa1aa', '#cfd5dc', (x, a, b) => { fill(x, a); x.fillStyle = b; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { x.save(); x.translate(c * 64 + 32, r * 64 + 32); x.rotate((r + c) % 2 ? 0.7 : -0.7); x.fillRect(-22, -5, 44, 10); x.restore(); } }],
    'Carbon fibre': ['#1a1b1e', '#3a3d44', (x, a, b) => { fill(x, a); x.fillStyle = b; for (let r = 0; r < 32; r++) for (let c = 0; c < 32; c++) if ((r + c) % 2 === 0) x.fillRect(c * 16, r * 16, 16, 8); else x.fillRect(c * 16, r * 16, 8, 16); }],
    Camo: ['#5d6b3a', '#2f3320', (x, a, b) => { fill(x, a); dots(x, 90, 46, [b, '#8a7a52', '#3f4a28'], 5, true); }],
    Stripes: ['#e8e8ea', '#c8202c', (x, a, b) => { fill(x, a); x.fillStyle = b; for (let i = 0; i < 8; i += 2) x.fillRect(0, i * 64, N, 64); }],
    Checker: ['#f2f2f2', '#17171a', (x, a, b) => { fill(x, a); x.fillStyle = b; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) x.fillRect(c * 64, r * 64, 64, 64); }],
    Flames: ['#160a08', '#ff6a00', (x, a, b) => { fill(x, a); [[b, 1], ['#ffb000', 0.68], ['#fff27a', 0.38]].forEach(([c, k], n) => { x.fillStyle = c; for (let i = 0; i < 8; i++) { const cx = i * 64 + 32, h = (260 + rnd(i + n) * 220) * k; x.beginPath(); x.moveTo(cx - 40 * k, N); x.quadraticCurveTo(cx - 36 * k, N - h * 0.6, cx + 18, N - h); x.quadraticCurveTo(cx - 4, N - h * 0.5, cx + 40 * k, N); x.fill(); } }); }],
    Galaxy: ['#0b0722', '#7b3fe4', (x, a, b) => { fill(x, a); x.globalAlpha = 0.14; dots(x, 60, 80, [b, '#1f7ae0', '#d0408a'], 9, true); x.globalAlpha = 1; dots(x, 700, 2, ['#ffffff', '#cfe0ff'], 21, true); }],
    Grass: ['#4f7a2c', '#7fb043', (x, a, b) => { fill(x, a); dots(x, 5000, 6, [b, '#3c6121', '#97c558'], 4); }],
    Sand: ['#d9bd82', '#b99a5e', (x, a, b) => { fill(x, a); dots(x, 6000, 3, [b, '#ecd7a4'], 8); }],
    Concrete: ['#9d9c98', '#7d7c78', (x, a, b) => { fill(x, a); dots(x, 3500, 5, [b, '#b6b5b0'], 12, true); }],
    'Leopard spots': ['#d9a54a', '#2a1a0e', (x, a, b) => { fill(x, a); x.strokeStyle = b; x.lineWidth = 9; for (let i = 0; i < 70; i++) { x.beginPath(); x.arc(rnd(i) * N, rnd(i * 3) * N, 12 + rnd(i * 7) * 12, rnd(i * 9) * 6, rnd(i * 9) * 6 + 4.3); x.stroke(); } }],
    Denim: ['#33558a', '#8fa8d0', (x, a, b) => { fill(x, a); x.strokeStyle = b; x.globalAlpha = 0.35; for (let i = -N; i < N; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + N, N); x.stroke(); } x.globalAlpha = 1; dots(x, 2500, 3, ['#ffffff30'], 15); }],
    'Neon grid': ['#0a0a14', '#00f0ff', (x, a, b) => { fill(x, a); x.strokeStyle = b; x.lineWidth = 4; x.shadowColor = b; x.shadowBlur = 14; for (let i = 0; i <= 8; i++) { x.strokeRect(i * 64, -8, 0.1, N + 16); x.strokeRect(-8, i * 64, N + 16, 0.1); } x.shadowBlur = 0; }],
    Rust: ['#7c6a5c', '#a2481c', (x, a, b) => { fill(x, a); dots(x, 160, 34, [b, '#7a3512', '#c06a28'], 31, true); dots(x, 2200, 4, ['#3a1c0c'], 33); }],
    Snow: ['#eef3fa', '#c9d8ee', (x, a, b) => { fill(x, a); dots(x, 1800, 6, [b, '#ffffff'], 41, true); }],
    'Water ripples': ['#1d6f94', '#8fd8ee', (x, a, b) => { fill(x, a); x.globalAlpha = 0.6; lines(x, b, 5, 16, 26, 51); x.globalAlpha = 1; }],
    'Polka dots': ['#f4f1ea', '#e0457b', (x, a, b) => { fill(x, a); x.fillStyle = b; for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) { x.beginPath(); x.arc(c * 64 + (r % 2) * 32, r * 64 + 32, 17, 0, 7); x.fill(); } }]
  };
  let mine = null;
  function picture(name, c1, c2) {
    if (name === 'My picture') return mine;
    const p = PATTERNS[name]; if (!p) return null;
    const c = document.createElement('canvas'); c.width = c.height = N; p[2](c.getContext('2d'), c1 || p[0], c2 || p[1]); return c;
  }

  // one material wearing a picture, projected from the front, side and top
  function wear(mat, texture, scale) {
    const m = mat.userData.plain ? mat : mat.clone();
    if (!mat.userData.plain) { m.userData = { ...mat.userData, plain: mat }; m.onBeforeCompile = (sh, r) => { if (mat.onBeforeCompile) mat.onBeforeCompile.call(m, sh, r); Object.assign(sh.uniforms, m.userData.u);
      sh.vertexShader = 'varying vec3 vTx; varying vec3 vTn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vTx = position; vTn = normal;');
      sh.fragmentShader = 'uniform sampler2D uTx; uniform float uTs; varying vec3 vTx; varying vec3 vTn;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  { vec3 w = pow(abs(normalize(vTn + 1e-5)), vec3(4.0)); w /= w.x + w.y + w.z; vec3 p = vTx * uTs; diffuseColor.rgb = texture2D(uTx, p.zy).rgb * w.x + texture2D(uTx, p.xz).rgb * w.y + texture2D(uTx, p.xy).rgb * w.z; }'); };
      m.customProgramCacheKey = () => 'studio-wear-' + mat.type; m.userData.u = { uTx: { value: null }, uTs: { value: 1 } }; }
    m.userData.u.uTx.value = texture; m.userData.u.uTs.value = scale; m.needsUpdate = true; return m;
  }
  const PARTS = { Everything: () => true, 'Car paint': (mt) => mt.userData.part === 'paint', Clothes: (mt, o) => /^wear/.test(o.name), Skin: (mt, o) => o.name === 'bodySkin' };
  function dress(root, texture, part, tiles) {
    root.updateMatrixWorld(true);
    const t = T(), size = new t.Box3().setFromObject(root).getSize(new t.Vector3()), big = Math.max(size.x, size.y, size.z) || 1, s = new t.Vector3(); let n = 0;
    root.traverse((o) => {
      if (!o.isMesh || Array.isArray(o.material)) return;
      const plain = o.material.userData.plain || o.material;
      if (!plain.isMeshStandardMaterial || plain.transparent || !PARTS[part](plain, o)) return;
      o.getWorldScale(s); const scale = tiles * Math.abs(s.x || 1) / big;
      if (texture) o.material = wear(o.material, texture, scale); else o.material = plain;
      n++;
    });
    return n;
  }
  const TARGETS = { car: (e) => !!e.car, person: (e) => !!e.head, props: (e) => !e.car && !e.head && !e.set && e.kind !== 'light', world: (e) => !!e.set, selected: (e) => e.id === state.sel3D };
  let floor = null;
  function ground(texture) {
    const t = T();
    if (floor) { floor.removeFromParent(); floor.geometry.dispose(); floor = null; }
    if (!texture) return;
    texture.repeat.set(24, 24);
    floor = new t.Mesh(new t.PlaneGeometry(60, 60), new t.MeshStandardMaterial({ map: texture, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.807; floor.receiveShadow = true; floor.userData = { decal: true }; api.scene().add(floor);
  }
  // apply({ target, pattern, part, tiles, colour, colour2 }) -> how many surfaces changed
  function apply(o) {
    if (!api.ready()) return 0;
    const t = T(), img = o.pattern === 'Original' ? null : picture(o.pattern, o.colour, o.colour2);
    if (o.pattern !== 'Original' && !img) { api.toast(o.pattern === 'My picture' ? 'Choose a picture first.' : 'No texture by that name.'); return 0; }
    let tx = null; if (img) { tx = img.tagName === 'CANVAS' ? new t.CanvasTexture(img) : new t.Texture(img); tx.wrapS = tx.wrapT = t.RepeatWrapping; tx.colorSpace = t.SRGBColorSpace; tx.anisotropy = 8; tx.needsUpdate = true; }
    let n = 0;
    if (o.target === 'ground') { ground(tx); n = 1; }
    else state.objs3D.filter(e => !e.hide && TARGETS[o.target](e)).forEach(e => { n += dress(e.root, tx, o.part || (o.target === 'car' ? 'Car paint' : o.target === 'person' ? 'Clothes' : 'Everything'), o.tiles || (o.target === 'world' ? 3 : 4)); });
    api.render();
    return n;
  }

  const box = dialog('textureDialog', 'Textures');
  const select = (label, opts) => { const l = el('label', 'fld', label), s = el('select', 'field'); opts.forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.append(o); }); s.setAttribute('aria-label', label); l.append(s); return [l, s]; };
  const [al, target] = select('Put it on', [['car', 'Cars'], ['person', 'People'], ['props', 'Props'], ['world', 'The set around them'], ['ground', 'The ground'], ['selected', 'The thing I picked']]);
  const [pl, part] = select('Which part', [['', 'The usual (paint, clothes)'], ['Everything', 'Everything'], ['Skin', 'Skin']]);
  const [sl, size] = select('Pattern size', [['2', 'Big'], ['4', 'Medium'], ['8', 'Small']]); size.value = '4';
  const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
  const go = (pattern) => { const n = apply({ target: target.value, pattern, part: part.value || undefined, tiles: +size.value * (target.value === 'world' ? 0.75 : 1) }); if (n) api.toast(pattern === 'Original' ? 'Back to how it was.' : pattern + ' is on.'); else if (pattern !== 'My picture' || mine) api.toast('Nothing to paint there yet. Add it first.'); };
  file.addEventListener('change', () => { const f = file.files[0]; if (!f) return; const img = new Image(); img.onload = () => { mine = img; go('My picture'); URL.revokeObjectURL(img.src); }; img.onerror = () => api.toast('That file is not a picture.'); img.src = URL.createObjectURL(f); file.value = ''; });
  const tiles = el('div', 'bigbox-grid');
  Object.keys(PATTERNS).forEach((name) => { const b = el('button', 'btn'); b.type = 'button'; const c = picture(name); c.style.width = '100%'; c.style.borderRadius = '6px'; b.append(c, el('span', '', name)); b.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:6px;height:auto'; b.addEventListener('click', () => go(name)); tiles.append(b); });
  const top = el('div', 'grid2'); top.append(al, pl, sl);
  box.body.append(top, button('Use my own picture', () => file.click(), 'btn primary block'), file, tiles, button('Put it back how it was', () => go('Original'), 'btn block'));
  const open = (what) => { if (what) target.value = what; if (!box.d.open) box.d.showModal(); };
  const host = document.getElementById('panel3D'), b = button('Textures', () => open(), 'btn block'); if (host) host.prepend(b);
  const use = (file) => new Promise((ok, no) => { const img = new Image(); img.onload = () => { mine = img; URL.revokeObjectURL(img.src); open(); go('My picture'); ok(); }; img.onerror = () => no(new Error('That file is not a picture.')); img.src = URL.createObjectURL(file); });
  return { open, apply, use, names: Object.keys(PATTERNS) };
};
