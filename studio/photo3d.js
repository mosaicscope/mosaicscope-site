/* Photo to 3D for MosaicScope Studio. A depth model (Depth Anything V2 small, about 30 MB, fetched once and run on
   this device) guesses how far away each part of a photo is. It looks three times (as it is, mirrored, and closer in),
   lines the three answers up and averages them. The result is one surface seen from the front: a photo cannot show
   what is behind things. Also opens .splat, .ply and .stl files. */
window.StudioPhoto3D = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets, T = () => window.ThreeKit.THREE;
  const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2', MODEL = 'onnx-community/depth-anything-v2-small';
  let model = null, busy = false;
  async function load(say) {
    if (model) return model;
    say('Fetching the depth model (about 30 MB, only the first time)…');
    const X = await import(LIB);
    const run = await X.pipeline('depth-estimation', MODEL, { dtype: 'q8', progress_callback: (p) => { if (p.status === 'progress' && /onnx$/.test(p.file)) say('Fetching the depth model: ' + Math.round(p.progress) + '%'); } });
    return (model = { X, run });
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // One look: the model's answer as a small grid of numbers, bigger meaning nearer
  async function look(m, src) {
    const r = await m.run(m.X.RawImage.fromCanvas(src)), t = r.predicted_depth, [h, w] = t.dims.slice(-2);
    return { w, h, d: t.data };
  }
  const at = (g, u, v) => { const x = Math.max(0, Math.min(g.w - 1, u * (g.w - 1))), y = Math.max(0, Math.min(g.h - 1, v * (g.h - 1))), i = x | 0, j = y | 0, a = x - i, b = y - j, q = (p, r) => g.d[Math.min(g.h - 1, r) * g.w + Math.min(g.w - 1, p)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; };
  // Makes one look agree with another in scale and zero before they are averaged
  function fit(base, other) {
    let n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (let i = 0; i < base.length; i++) { const x = other[i]; if (Number.isNaN(x)) continue; n++; sx += x; sy += base[i]; sxx += x * x; sxy += x * base[i]; }
    const a = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), b = (sy - a * sx) / n;
    return other.map(x => a * x + b);
  }
  async function depthOf(img, say) {
    const m = await load(say), W = img.width, H = img.height, k = Math.min(1, 1036 / Math.max(W, H));
    const small = (flip, crop) => { const c = canvas(Math.round(W * k), Math.round(H * k)), x = c.getContext('2d'); if (flip) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(img, W * crop, H * crop, W * (1 - 2 * crop), H * (1 - 2 * crop), 0, 0, c.width, c.height); return c; };
    const passes = [];
    for (const [i, flip, crop] of [[1, false, 0], [2, true, 0], [3, false, 0.12]]) { say('Judging depth, look ' + i + ' of 3…'); await new Promise(r => setTimeout(r, 30)); passes.push({ g: await look(m, small(flip, crop)), flip, crop }); }
    const s = Math.min(1, 768 / Math.max(W, H)), w = Math.max(2, Math.round(W * s)), h = Math.max(2, Math.round(H * s));
    const layers = passes.map(p => { const out = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let u = i / (w - 1), v = j / (h - 1); u = (u - p.crop) / (1 - 2 * p.crop); v = (v - p.crop) / (1 - 2 * p.crop); out[j * w + i] = u < 0 || u > 1 || v < 0 || v > 1 ? NaN : at(p.g, p.flip ? 1 - u : u, v); } return out; });
    const fitted = [layers[0], fit(layers[0], layers[1]), fit(layers[0], layers[2])], d = new Float32Array(w * h);
    let lo = Infinity, hi = -Infinity, off = 0, seen = 0;
    for (let i = 0; i < d.length; i++) {
      let sum = 0, n = 0; fitted.forEach(f => { if (!Number.isNaN(f[i])) { sum += f[i]; n++; } });
      d[i] = sum / n; lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]);
      fitted.forEach(f => { if (!Number.isNaN(f[i])) { off += Math.abs(f[i] - d[i]); seen++; } });
    }
    for (let i = 0; i < d.length; i++) d[i] = (d[i] - lo) / (hi - lo || 1);
    return { w, h, d, agree: Math.round(100 * (1 - off / seen / (hi - lo || 1))) };
  }
  // The photo wrapped over a surface with that depth. A room is opened out in true perspective; an object stays a relief
  function surface(img, D, room, maxTex) {
    const t = T(), { w, h, d } = D, W = img.width, H = img.height, aspect = W / H, tan = Math.tan(27.5 * Math.PI / 180);
    const pos = new Float32Array(w * h * 3), uv = new Float32Array(w * h * 2), idx = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const n = j * w + i, u = i / (w - 1), v = j / (h - 1);
      if (room) { const z = 1 / (d[n] * 0.75 + 0.25); pos.set([(u - 0.5) * 2 * tan * aspect * z, (0.5 - v) * 2 * tan * z, -z + 2], n * 3); }
      else pos.set([(u - 0.5) * aspect, 0.5 - v, d[n] * 0.45], n * 3);
      uv.set([u, 1 - v], n * 2);
    }
    // No skin is stretched across a jump from near to far
    const whole = (a, b, c) => Math.max(d[a], d[b], d[c]) - Math.min(d[a], d[b], d[c]) < 0.07;
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i, b = a + 1, c = a + w, e = c + 1; if (whole(a, c, b)) idx.push(a, c, b); if (whole(b, c, e)) idx.push(b, c, e); }
    const geo = new t.BufferGeometry(); geo.setAttribute('position', new t.BufferAttribute(pos, 3)); geo.setAttribute('uv', new t.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const k = Math.min(1, maxTex / Math.max(W, H)), c = canvas(Math.round(W * k), Math.round(H * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const map = new t.CanvasTexture(c); map.colorSpace = t.SRGBColorSpace; map.anisotropy = 8;
    // The photo already has its own light in it, so it glows as it is and takes none from the set
    const mesh = new t.Mesh(geo, new t.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: map, roughness: 1, side: t.DoubleSide }));
    return { mesh, points: w * h, faces: idx.length / 3, tex: [c.width, c.height] };
  }

  /* ---------------------------------------------------------------- A SOLID MODEL
     Whatever stands nearest in the photo is cut out, then given a front, a back and closed sides, all wearing the photo.
     The back is a rounded guess, since the camera never saw it. */
  function subject(D) {
    const { w, h, d } = D, hist = new Array(256).fill(0); d.forEach(v => hist[Math.round(v * 255)]++);
    // The split between near and far that keeps the two groups most alike within themselves
    let all = 0; hist.forEach((n, i) => { all += n * i; });
    let cut = 128, best = 0, n0 = 0, s0 = 0;
    for (let i = 0; i < 255; i++) { n0 += hist[i]; s0 += hist[i] * i; const n1 = d.length - n0; if (!n0 || !n1) continue; const q = n0 * n1 * (s0 / n0 - (all - s0) / n1) ** 2; if (q > best) { best = q; cut = i; } }
    const near = new Uint8Array(w * h); for (let i = 0; i < d.length; i++) near[i] = d[i] * 255 > cut ? 1 : 0;
    // Only the biggest piece is kept
    const seen = new Int32Array(w * h), stack = []; let keep = 0, size = 0, id = 0;
    for (let s = 0; s < near.length; s++) {
      if (!near[s] || seen[s]) continue;
      id++; let count = 0; stack.push(s); seen[s] = id;
      while (stack.length) { const p = stack.pop(), x = p % w; count++; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < near.length && near[q] && !seen[q]) { seen[q] = id; stack.push(q); } }
      if (count > size) { size = count; keep = id; }
    }
    const mask = new Uint8Array(w * h); for (let i = 0; i < mask.length; i++) mask[i] = seen[i] === keep ? 1 : 0;
    return { mask, share: size / (w * h) };
  }
  function solid(img, D, maxTex) {
    const t = T(), { w, h, d } = D, { mask, share } = subject(D), aspect = img.width / img.height;
    if (share < 0.01) throw new Error('Nothing stands out from the background in this photo.');
    // How far each point is from the outline: the middle is thickest
    const far = new Float32Array(w * h), inside = (i, j) => i >= 0 && j >= 0 && i < w && j < h && mask[j * w + i];
    for (let i = 0; i < far.length; i++) far[i] = mask[i] ? 1e9 : 0;
    const relax = (i, j, di, dj, c) => { const v = inside(i + di, j + dj) ? far[(j + dj) * w + i + di] + c : c; if (v < far[j * w + i]) far[j * w + i] = v; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (mask[j * w + i]) { relax(i, j, -1, 0, 1); relax(i, j, 0, -1, 1); relax(i, j, -1, -1, 1.414); relax(i, j, 1, -1, 1.414); }
    for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) if (mask[j * w + i]) { relax(i, j, 1, 0, 1); relax(i, j, 0, 1, 1); relax(i, j, 1, 1, 1.414); relax(i, j, -1, 1, 1.414); }
    let deepest = 1, mean = 0, count = 0; for (let i = 0; i < far.length; i++) if (mask[i]) { deepest = Math.max(deepest, far[i]); mean += d[i]; count++; } mean /= count;
    const thick = deepest / h * 0.9, pos = [], uv = [], idx = [], front = new Int32Array(w * h).fill(-1), back = new Int32Array(w * h).fill(-1);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const n = j * w + i; if (!mask[n]) continue;
      // A point on the outline belongs to the front and the back at once, which closes the sides
      let rim = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!inside(i + a, j + b)) rim = true;
      const u = i / (w - 1), v = j / (h - 1), round = rim ? 0 : Math.sqrt(1 - (1 - Math.min(1, far[n] / deepest)) ** 2);
      const add = (z) => { pos.push((u - 0.5) * aspect, 0.5 - v, z); uv.push(u, 1 - v); return pos.length / 3 - 1; };
      front[n] = add(round * (thick + (d[n] - mean) * 0.35));
      back[n] = rim ? front[n] : add(-round * thick);
    }
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = j * w + i, b = a + 1, c = a + w, e = c + 1;
      for (const [p, q, r] of [[a, c, b], [b, c, e]]) if (mask[p] && mask[q] && mask[r]) { idx.push(front[p], front[q], front[r]); idx.push(back[p], back[r], back[q]); }
    }
    const geo = new t.BufferGeometry(); geo.setAttribute('position', new t.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new t.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const k = Math.min(1, maxTex / Math.max(img.width, img.height)), c = canvas(Math.round(img.width * k), Math.round(img.height * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const map = new t.CanvasTexture(c); map.colorSpace = t.SRGBColorSpace; map.anisotropy = 8;
    const mesh = new t.Mesh(geo, new t.MeshStandardMaterial({ map, roughness: 0.75, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.35 }));
    return { mesh, points: pos.length / 3, faces: idx.length / 3, tex: [c.width, c.height], share };
  }
  async function download() {
    if (!last) return;
    const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
    const bytes = await new GLTFExporter().parseAsync(last.mesh, { binary: true });
    api.download(new Blob([bytes], { type: 'model/gltf-binary' }), last.name + '.glb');
  }

  /* ---------------------------------------------------------------- OTHER 3D FILES */
  function cloud(pos, col) {
    const t = T(), geo = new t.BufferGeometry(); geo.setAttribute('position', new t.BufferAttribute(pos, 3)); geo.setAttribute('color', new t.BufferAttribute(col, 3)); geo.computeBoundingBox();
    const size = geo.boundingBox.getSize(new t.Vector3()).length();
    return new t.Points(geo, new t.PointsMaterial({ size: size / 420, vertexColors: true, sizeAttenuation: true }));
  }
  const lin = (c) => Math.pow(Math.max(0, Math.min(1, c)), 2.2);
  function splat(buf) {
    const n = Math.floor(buf.byteLength / 32); if (!n) throw new Error('This .splat file is empty.');
    const v = new DataView(buf), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const o = i * 32; pos.set([v.getFloat32(o, true), -v.getFloat32(o + 4, true), -v.getFloat32(o + 8, true)], i * 3); for (let k = 0; k < 3; k++) col[i * 3 + k] = lin(v.getUint8(o + 24 + k) / 255); }
    return cloud(pos, col);
  }
  // A .ply with no triangles is a cloud of points, including the kind 3D splat scanners write
  function points(buf) {
    const head = new TextDecoder().decode(buf.slice(0, 8000)), end = head.indexOf('end_header'); if (end < 0) throw new Error('This is not a .ply file.');
    if (/element face [1-9]/.test(head)) return null;
    const start = head.indexOf('\n', end) + 1, n = +(/element vertex (\d+)/.exec(head) || [])[1], ascii = /format ascii/.test(head);
    if (!n || /format binary_big_endian/.test(head)) throw new Error('This kind of .ply cannot be read.');
    const SIZE = { char: 1, uchar: 1, int8: 1, uint8: 1, short: 2, ushort: 2, int16: 2, uint16: 2, int: 4, uint: 4, int32: 4, uint32: 4, float: 4, float32: 4, double: 8, float64: 8 };
    const props = []; let stride = 0;
    head.slice(head.indexOf('element vertex'), end).split('\n').slice(1).some(l => { if (l.startsWith('element')) return true; const m = /^property (\w+) (\w+)/.exec(l); if (m) { props.push({ type: m[1], name: m[2], at: stride, i: props.length }); stride += SIZE[m[1]]; } return false; });
    const find = (name) => props.find(p => p.name === name), v = new DataView(buf, start), words = ascii ? new TextDecoder().decode(buf.slice(start)).trim().split(/\s+/) : null;
    const get = (row, p) => ascii ? +words[row * props.length + p.i] : /float|double/.test(p.type) ? (SIZE[p.type] === 8 ? v.getFloat64(row * stride + p.at, true) : v.getFloat32(row * stride + p.at, true)) : SIZE[p.type] === 1 ? v.getUint8(row * stride + p.at) : SIZE[p.type] === 2 ? v.getInt16(row * stride + p.at, true) : v.getInt32(row * stride + p.at, true);
    const xyz = ['x', 'y', 'z'].map(find), rgb = ['red', 'green', 'blue'].map(find), sh = ['f_dc_0', 'f_dc_1', 'f_dc_2'].map(find), pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { pos[i * 3 + k] = get(i, xyz[k]) * (sh[0] && k ? -1 : 1); col[i * 3 + k] = rgb[k] ? lin(get(i, rgb[k]) / 255) : sh[k] ? lin(0.5 + 0.2821 * get(i, sh[k])) : 0.6; }
    return cloud(pos, col);
  }
  async function open(ext, buf) {
    const t = T();
    if (ext === 'splat') return splat(buf);
    if (ext === 'ply') { const p = points(buf); if (p) return p; const { PLYLoader } = await import('three/addons/loaders/PLYLoader.js'), geo = new PLYLoader().parse(buf); geo.computeVertexNormals(); return new t.Mesh(geo, new t.MeshStandardMaterial({ vertexColors: !!geo.attributes.color, color: geo.attributes.color ? 0xffffff : 0xc9ccd2 })); }
    const { STLLoader } = await import('three/addons/loaders/STLLoader.js');
    return new t.Mesh(new STLLoader().parse(buf), new t.MeshStandardMaterial({ color: 0xc9ccd2, roughness: 0.6 }));
  }

  /* ---------------------------------------------------------------- THE BOX */
  const box = dialog('photo3dDialog', 'Photo to 3D'), note = el('p', 'hint'), input = el('input'), kind = el('select', 'field');
  note.setAttribute('role', 'status'); input.type = 'file'; input.accept = 'image/*'; input.className = 'hidden'; input.setAttribute('aria-label', 'Photo to turn 3D');
  [['solid', 'A solid 3D model of the person or thing'], ['room', 'A room or a place'], ['thing', 'The whole picture, raised']].forEach(([v, n]) => { const o = el('option', '', n); o.value = v; kind.append(o); }); kind.setAttribute('aria-label', 'What the photo shows');
  let last = null;
  const get = button('Download the model (.glb)', download, 'btn block hidden');
  async function build(file) {
    if (busy || !api.ready()) return; busy = true;
    const say = (s) => { note.textContent = s; };
    try {
      say('Opening the photo…');
      const img = await createImageBitmap(file), D = await depthOf(img, say);
      say('Building the surface…'); await new Promise(r => setTimeout(r, 30));
      const S = kind.value === 'solid' ? solid(img, D, api.maxTexture()) : surface(img, D, kind.value === 'room', api.maxTexture()), name = (file.name || 'Photo').replace(/\.\w+$/, '') + ' in 3D';
      api.add(S.mesh, name, S.share ? 1.5 : 0); last = { mesh: S.mesh, name }; get.classList.remove('hidden');
      say('Done. The three looks agree ' + D.agree + '%. ' + S.points.toLocaleString() + ' depth points, picture ' + S.tex.join(' × ') + ' pixels. Turn the camera to see the depth. Depth is estimated from the photo, not measured.' + (S.share ? ' The model is the nearest part, ' + Math.round(S.share * 100) + '% of the picture; its back is a guess.' : ''));
    } catch (e) { say('That did not work: ' + ((e && e.message) || e)); }
    busy = false;
  }
  input.addEventListener('change', () => { if (input.files[0]) build(input.files[0]); input.value = ''; });
  box.body.append(el('p', 'hint', 'Pick a photo of a room, a person or an object. It is judged on this device and never uploaded.'), kind, button('Choose a photo', () => input.click(), 'btn primary block'), input, note, get);
  document.getElementById('panel3D').prepend(button('Photo to 3D', () => box.d.showModal(), 'btn primary block'));
  return { open, build, depthOf, surface, solid, subject };
};
