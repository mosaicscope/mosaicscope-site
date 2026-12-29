/* Rebuild a video: every person in it is replaced by a studio character whose joints sit on theirs.
   Step 1 reads the video frame by frame (MediaPipe, on this device) and saves what it found, so it can
   stop and carry on. Step 2 draws the characters over the video and writes a new one. */
window.StudioReskin = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets;
  const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MODELS = 'https://storage.googleapis.com/mediapipe-models/';
  const MUXER = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.mjs';
  const T = () => window.ThreeKit.THREE, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TUNE = { brow: 3.5, arm: 0.3, neck: 0.35, dye: 1, trust: 1 };
  const CHUNK = 150, MAXW = 1920, MW = 384;
  // What the object finder can name, and the studio prop that stands in for it
  const PROPS = { chair: 'Chair', couch: 'Leather sofa', 'potted plant': 'Potted plant', 'dining table': 'Table', tv: 'Television', laptop: 'Computer', book: 'Stack of books', clock: 'Clock', vase: 'Vase', bottle: 'Bottle', 'wine glass': 'Wine glass', cup: 'Goblet', 'teddy bear': 'Teddy bear', 'sports ball': 'Beach ball', bench: 'Park bench', 'traffic light': 'Traffic light', car: 'Sports car', boat: 'Sailing boat', bowl: 'Fruit bowl', sink: 'Sink unit', refrigerator: 'Fridge', backpack: 'Sack', handbag: 'Basket', suitcase: 'Treasure chest', bed: 'Bunk bed',
    bus: '*bus', truck: '*truck', bicycle: '*bike', motorcycle: '*bike', umbrella: '*umbrella', 'cell phone': '*slab', remote: '*slab', keyboard: '*keys', mouse: '*ball', banana: '*banana', apple: '*ball', orange: '*ball', pizza: '*disc', cake: '*cake', donut: '*ring', frisbee: '*disc', skateboard: '*board', surfboard: '*board', 'tennis racket': '*racket', 'baseball bat': '*stick', knife: '*stick', fork: '*stick', spoon: '*stick', toothbrush: '*stick', microwave: '*box', oven: '*box', toaster: '*box', toilet: '*toilet', 'stop sign': '*sign', 'fire hydrant': '*hydrant', 'parking meter': '*meter', kite: '*kite' };
  // Simple models for what the studio has no prop for yet, drawn in the colour of the real one
  function simple(kind, colour) {
    const t = T(), g = new t.Group(), m = (c, r = 0.5) => new t.MeshStandardMaterial({ color: c, roughness: r }), main = m(colour), dark = m('#1c1e22'), pale = m('#dfe3e6'), glass = m('#6f8ea6', 0.15);
    const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new t.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); g.add(o); return o; };
    const box = (w, h, d) => new t.BoxGeometry(w, h, d), cyl = (a, b, h, n = 32) => new t.CylinderGeometry(a, b, h, n), ring = (r, w) => new t.TorusGeometry(r, w, 14, 48), P2 = Math.PI / 2;
    const wheels = (list, r, z) => list.forEach(x => [-z, z].forEach(q => { add(cyl(r, r, 0.12), dark, x, r, q, P2); add(cyl(r * 0.5, r * 0.5, 0.13), pale, x, r, q, P2); }));
    ({
      bus: () => { add(box(4, 1.5, 1.2), main, 0, 1.15); add(box(3.7, 0.55, 1.22), glass, 0, 1.45); add(box(4.02, 0.1, 1.23), pale, 0, 0.75); wheels([-1.3, 1.3], 0.32, 0.56); },
      truck: () => { add(box(2.6, 1.6, 1.2), pale, 0.5, 1.2); add(box(1, 1.2, 1.2), main, -1.4, 1); add(box(0.5, 0.45, 1.22), glass, -1.55, 1.3); wheels([-1.35, 0.5, 1.3], 0.32, 0.56); },
      bike: () => { [-0.55, 0.55].forEach(x => { add(ring(0.36, 0.035), dark, x, 0.38); for (let i = 0; i < 8; i++) add(cyl(0.006, 0.006, 0.7, 6), pale, x, 0.38, 0, 0, 0, i * Math.PI / 8); }); [[-0.55, 0.38, -0.15, 0.85], [-0.15, 0.85, 0.35, 0.8], [0.35, 0.8, 0, 0.36], [-0.15, 0.85, 0, 0.36], [0, 0.36, -0.55, 0.38], [0.55, 0.38, 0.33, 0.98]].forEach(([a, b, c, d]) => add(cyl(0.026, 0.026, Math.hypot(c - a, d - b), 12), main, (a + c) / 2, (b + d) / 2, 0, 0, 0, Math.atan2(d - b, c - a) - P2)); add(box(0.24, 0.06, 0.13), dark, -0.17, 0.92); add(cyl(0.02, 0.02, 0.45, 12), dark, 0.33, 1, 0, P2); },
      umbrella: () => { add(new t.SphereGeometry(0.6, 32, 12, 0, 6.3, 0, 1.2), Object.assign(main, { side: 2 }), 0, 0.4); add(cyl(0.015, 0.015, 1, 10), dark, 0, 0.5); },
      slab: () => { add(box(0.36, 0.74, 0.05), dark); add(box(0.32, 0.66, 0.052), glass, 0, 0, 0.003); },
      keys: () => { add(box(1.4, 0.06, 0.5), main); for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) add(box(0.085, 0.04, 0.085), pale, -0.62 + i * 0.103, 0.045, -0.16 + r * 0.107); g.rotation.x = 0.7; },
      ball: () => { add(new t.SphereGeometry(0.5, 40, 28), main); add(cyl(0.02, 0.03, 0.18, 8), dark, 0, 0.55); },
      banana: () => { add(new t.TorusGeometry(0.5, 0.1, 14, 40, 2.2), main, 0, 0, 0, 0, 0, 3.6); },
      disc: () => { add(cyl(0.5, 0.46, 0.08, 48), main); add(cyl(0.42, 0.42, 0.09, 48), pale); g.rotation.x = 0.7; },
      cake: () => { add(cyl(0.5, 0.5, 0.4, 48), main); add(cyl(0.52, 0.52, 0.08, 48), pale, 0, 0.22); add(new t.SphereGeometry(0.07, 16, 12), m('#b8232f'), 0, 0.31); },
      ring: () => { add(new t.TorusGeometry(0.34, 0.16, 18, 48), main); },
      board: () => { add(new t.SphereGeometry(0.5, 40, 20), main).scale.set(0.35, 1.6, 0.06); },
      racket: () => { add(ring(0.32, 0.03), main, 0, 0.6).scale.y = 1.25; for (let i = -3; i < 4; i++) { add(cyl(0.004, 0.004, 0.7, 4), pale, i * 0.08, 0.6); add(cyl(0.004, 0.004, 0.55, 4), pale, 0, 0.6 + i * 0.1, 0, 0, 0, P2); } add(cyl(0.03, 0.035, 0.6, 12), dark, 0, -0.1); },
      stick: () => { add(cyl(0.07, 0.04, 1.2, 20), main); },
      box: () => { add(box(1, 0.6, 0.55), main); add(box(0.62, 0.42, 0.56), glass, -0.12, 0, 0.01); add(cyl(0.05, 0.05, 0.04, 20), pale, 0.37, 0.05, 0.29, P2); },
      toilet: () => { add(cyl(0.3, 0.2, 0.42), pale, 0, 0.21, 0.1); add(cyl(0.34, 0.34, 0.06), pale, 0, 0.45, 0.1); add(box(0.6, 0.45, 0.2), pale, 0, 0.62, -0.25); },
      sign: () => { add(cyl(0.5, 0.5, 0.05, 8), main, 0, 0, 0, P2, Math.PI / 8); add(box(0.6, 0.14, 0.02), pale, 0, 0, 0.04); },
      hydrant: () => { add(cyl(0.2, 0.24, 0.7), main, 0, 0.35); add(new t.SphereGeometry(0.21, 24, 14), main, 0, 0.72); add(cyl(0.08, 0.08, 0.62), main, 0, 0.5, 0, 0, 0, P2); },
      meter: () => { add(cyl(0.04, 0.04, 1.1), dark, 0, 0.5); add(box(0.24, 0.42, 0.18), main, 0, 1.2); add(box(0.16, 0.14, 0.19), glass, 0, 1.28); },
      kite: () => { add(new t.OctahedronGeometry(0.5), main).scale.set(0.8, 1.1, 0.05); }
    })[kind]();
    return g;
  }

  /* ---------------------------------------------------------------- saved readings */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { const q = indexedDB.open('mosaicReskin', 1); q.onupgradeneeded = () => q.result.createObjectStore('d'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
  const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('d', mode), q = fn(t.objectStore('d')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); };
  const put = (k, v) => tx('readwrite', s => s.put(v, k)), get = (k) => tx('readonly', s => s.get(k));

  /* ---------------------------------------------------------------- finding people */
  let models = null;
  async function load() {
    if (models) return models;
    const V = await import(CDN + '/vision_bundle.mjs'), files = await V.FilesetResolver.forVisionTasks(CDN + '/wasm');
    const make = async (Task, path, extra) => {
      for (const delegate of ['GPU', 'CPU']) {
        try { return await Task.createFromOptions(files, Object.assign({ baseOptions: { modelAssetPath: MODELS + path, delegate }, runningMode: 'IMAGE' }, extra)); }
        catch (e) { if (delegate === 'CPU') throw e; }
      }
    };
    looks = looks || await get('looks|3').catch(() => null) || null;
    models = {
      pose: await make(V.PoseLandmarker, 'pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task', { numPoses: 12, minPoseDetectionConfidence: 0.35, minPosePresenceConfidence: 0.35, outputSegmentationMasks: true }),
      face: await make(V.FaceLandmarker, 'face_landmarker/face_landmarker/float16/latest/face_landmarker.task', { numFaces: 1, outputFaceBlendshapes: true, minFaceDetectionConfidence: 0.3 }),
      parts: await make(V.ImageSegmenter, 'image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite', { outputCategoryMask: true, outputConfidenceMasks: false }),
      folk: await make(V.ObjectDetector, 'object_detector/efficientdet_lite2/float16/latest/efficientdet_lite2.tflite', { scoreThreshold: 0.22, maxResults: 60, categoryAllowlist: ['person'] }),
      things: await make(V.ObjectDetector, 'object_detector/efficientdet_lite2/float16/latest/efficientdet_lite2.tflite', { scoreThreshold: 0.3, maxResults: 25, categoryAllowlist: Object.keys(PROPS) })
    };
    return models;
  }

  // Part of a picture, enlarged: small and low-resolution people are read better that way
  const zoom = document.createElement('canvas');
  function crop(src, x, y, w, h, long) {
    const k = long / Math.max(w, h);
    zoom.width = Math.max(2, Math.round(w * k)); zoom.height = Math.max(2, Math.round(h * k));
    const g = zoom.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, w, h, 0, 0, zoom.width, zoom.height);
    return zoom;
  }
  // One person as numbers: 33 points of x, y (picture pixels), depth (metres), seen
  function findIn(src, W, H, box, mask) {
    const [x, y, w, h] = box, r = models.pose.detect(crop(src, x, y, w, h, 960)), out = [];
    // everywhere a person covers, kept small: it is what gets painted out later
    (r.segmentationMasks || []).forEach(m => {
      if (mask) {
        const a = m.getAsFloat32Array(), k = mask.w / W;
        for (let gy = Math.floor(y * k); gy < Math.min(mask.h, Math.ceil((y + h) * k)); gy++) for (let gx = Math.floor(x * k); gx < Math.min(mask.w, Math.ceil((x + w) * k)); gx++) {
          const u = Math.floor(((gx + 0.5) / k - x) / w * m.width), v = Math.floor(((gy + 0.5) / k - y) / h * m.height);
          if (u >= 0 && v >= 0 && u < m.width && v < m.height && a[v * m.width + u] > 0.25) mask.d[gy * mask.w + gx] = 1;
        }
      }
      m.close();
    });
    (r.landmarks || []).forEach((lm, i) => {
      const wl = r.worldLandmarks[i], pts = lm.map((p, j) => [x + p.x * w, y + p.y * h, wl[j].z, p.visibility === undefined ? 1 : p.visibility, wl[j].x, wl[j].y]);
      // someone cut by the edge of a tile is left to the tile that holds all of them
      const cut = [11, 12, 23, 24].some(j => (x > 0 && lm[j].x < 0.02) || (x + w < W - 1 && lm[j].x > 0.98) || (y > 0 && lm[j].y < 0.02) || (y + h < H - 1 && lm[j].y > 0.98));
      if (!cut && [11, 12].some(j => pts[j][3] > 0.35)) out.push(pts);
    });
    return out;
  }
  const midOf = (p, a, b) => [(p[a][0] + p[b][0]) / 2, (p[a][1] + p[b][1]) / 2];
  const sizeOf = (p) => { const s = midOf(p, 11, 12), h = midOf(p, 23, 24); return Math.max(8, Math.hypot(s[0] - h[0], s[1] - h[1]), Math.hypot(p[11][0] - p[12][0], p[11][1] - p[12][1])); };
  const centre = (p) => { const s = midOf(p, 11, 12), h = midOf(p, 23, 24); return [(s[0] + h[0]) / 2, (s[1] + h[1]) / 2]; };
  const same = (a, b) => { const p = centre(a), q = centre(b); return Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.55 * Math.max(sizeOf(a), sizeOf(b)); };
  // Each person is then looked at again, close up and on their own: far more exact when people overlap
  function refine(src, p, W, H, mask) {
    const seen = p.filter(q => q[3] > 0.4), xs = seen.map(q => q[0]), ys = seen.map(q => q[1]);
    if (xs.length < 4) return p;
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), side = Math.max(x1 - x0, y1 - y0) * 1.3;
    const bw = Math.min(W, Math.max(x1 - x0 + side * 0.12, side * 0.55)), bh = Math.min(H, side);
    const x = clamp((x0 + x1) / 2 - bw / 2, 0, W - bw), y = clamp((y0 + y1) / 2 - bh / 2, 0, H - bh);
    const again = findIn(src, W, H, [x, y, bw, bh], mask);
    const c = centre(p), d = (q) => Math.hypot(centre(q)[0] - c[0], centre(q)[1] - c[1]);
    const best = again.sort((a, b) => d(a) - d(b))[0];
    return best && d(best) < sizeOf(p) * 0.6 && sizeOf(best) / sizeOf(p) < 1.5 && sizeOf(p) / sizeOf(best) < 1.5 ? best : p;
  }
  // Where people are, as boxes: this finds a crowd that the body reader alone would miss
  function folk(src, W, H, small) {
    const areas = [[0, 0, W, H]], list = [];
    if (small) { const nx = W >= H ? 3 : 2, ny = W >= H ? 2 : 3, w = W / nx * 1.35, h = H / ny * 1.35; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) areas.push([(W - w) * i / (nx - 1), (H - h) * j / (ny - 1), w, h]); }
    areas.forEach(([x, y, w, h], n) => {
      const long = 896, k = long / Math.max(w, h);
      (models.folk.detect(crop(src, x, y, w, h, long)).detections || []).forEach(d => {
        const b = d.boundingBox, o = { s: d.categories[0].score, b: [x + b.originX / k, y + b.originY / k, b.width / k, b.height / k] };
        // half a person at the edge of an area belongs to the area that holds all of them
        if (n && ((x > 1 && b.originX < 6) || (y > 1 && b.originY < 6) || (x + w < W - 1 && b.originX + b.width > w * k - 6) || (y + h < H - 1 && b.originY + b.height > h * k - 6))) return;
        list.push(o);
      });
    });
    const inside = (a, b) => { const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]), h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h / Math.min(a[2] * a[3], b[2] * b[3]) : 0; };
    return list.sort((a, b) => b.s - a.s).filter((o, i, all) => !all.slice(0, i).some(q => overlap(q.b, o.b) > 0.5 || inside(q.b, o.b) > 0.8)).map(o => o.b);
  }
  function findPeople(src, W, H, small, mask, known) {
    const seeds = known && known.length ? known.map(p => refine(src, p, W, H, mask)) : null;
    if (seeds && seeds.every((r, i) => r !== known[i]) && !seeds.some((r, i) => seeds.some((q, j) => j < i && same(r, q)))) return seeds;
    const found = findIn(src, W, H, [0, 0, W, H], mask);
    if (small) {
      // overlapping squares-ish across the picture, for people too small to see at full size
      const w = W * 0.56, h = H * (W > H ? 1 : 0.56);
      const boxes = W > H ? [[0, 0], [W * 0.22, 0], [W - w, 0]] : [[0, 0], [0, H * 0.22], [0, H - h]];
      boxes.forEach(([x, y]) => findIn(src, W, H, W > H ? [x, y, w, h] : [x, y, W, h], mask).forEach(p => { const c = centre(p); if (sizeOf(p) < H * 0.13 && !found.some(q => same(p, q) || (Math.abs(c[0] - centre(q)[0]) < sizeOf(q) && Math.abs(c[1] - centre(q)[1]) < sizeOf(q) * 2))) found.push(p); }));
    }
    folk(src, W, H, small).forEach(b => {
      const mid = [b[0] + b[2] / 2, b[1] + b[3] / 2], off = (p) => { const c = centre(p); return Math.max(Math.abs(c[0] - mid[0]) / b[2], Math.abs(c[1] - mid[1]) / b[3]); };
      if (b[3] < 14 || found.some(q => off(q) < 0.4 && sizeOf(q) < Math.max(b[2], b[3]) && sizeOf(q) > Math.min(b[2], b[3]) * 0.12)) return;
      const w = b[2] * 1.3, h = b[3] * 1.25, x = Math.max(0, mid[0] - w / 2), y = Math.max(0, mid[1] - h / 2);
      const p = findIn(src, W, H, [x, y, Math.min(W - x, w), Math.min(H - y, h)], mask).filter(q => off(q) < 0.4).sort((q, r) => off(q) - off(r))[0];
      if (p && !found.some(q => same(p, q))) found.push(p);
    });
    // a closer look must never move one person onto another
    const near = (a, b) => Math.hypot(centre(a)[0] - centre(b)[0], centre(a)[1] - centre(b)[1]);
    const all = found.map((p, i) => { const r = refine(src, p, W, H, mask); return found.some((q, j) => j !== i && near(r, q) < near(r, p)) ? p : r; });
    // two bodies on one pair of hips is a muddle: the more twisted one is dropped, and filled in from the frames around it
    const lean = (p) => Math.abs(midOf(p, 11, 12)[0] - midOf(p, 23, 24)[0]) / sizeOf(p);
    return all.filter((p) => !all.some(q => q !== p && Math.hypot(midOf(p, 23, 24)[0] - midOf(q, 23, 24)[0], midOf(p, 23, 24)[1] - midOf(q, 23, 24)[1]) < sizeOf(q) * 0.6 && lean(p) > lean(q) + 0.35));
  }
  /* What every pixel is: 0 room, 1 hair, 2 bare skin, 3 face, 4 clothes, 5 other things worn */
  function label(src, x, y, w, h, long = 512) {
    const r = models.parts.segment(crop(src, x, y, w, h, long)), m = r.categoryMask, o = { a: m.getAsUint8Array().slice(), w: m.width, h: m.height, x, y, k: m.width / w };
    m.close(); if (r.close) r.close();
    return o;
  }
  // The exact outline of everyone, in place of the rough one that comes with the joints
  function outline(src, people, W, H, rough) {
    const boxes = people.map(p => { const q = p.filter(v => v[3] > 0.4), u = sizeOf(p) * 0.5, xs = q.map(v => v[0]), ys = q.map(v => v[1]); if (!q.length) return null; const x0 = clamp(Math.min(...xs) - u, 0, W), y0 = clamp(Math.min(...ys) - u * 1.2, 0, H), x1 = clamp(Math.max(...xs) + u, 0, W), y1 = clamp(Math.max(...ys) + u, 0, H); return [x0, y0, x1 - x0, y1 - y0]; });
    const out = rough.d.slice(), k = rough.w / W; out.sure = people.length > 0; out.wear = rough.d.slice();
    people.forEach((p, i) => {
      const b = boxes[i]; if (!b || b[2] < 8 || b[3] < 8) { out.sure = false; return; }
      const m = label(src, ...b), at = (x, y) => { const u = Math.floor((x - m.x) * m.k), v = Math.floor((y - m.y) * m.k); return u >= 0 && v >= 0 && u < m.w && v < m.h ? m.a[v * m.w + u] : 0; };
      const J = [0, 7, 8, 11, 12, 13, 14, 23, 24].filter(j => p[j][3] > 0.5 && p[j][0] > 0 && p[j][1] > 0 && p[j][0] < W && p[j][1] < H);
      if (J.length && sizeOf(p) > H * 0.08 && J.filter(j => at(p[j][0], p[j][1])).length < J.length * 0.25) { p.ghost = true; return; }
      if (!J.length || J.filter(j => at(p[j][0], p[j][1])).length < J.length * 0.5) { out.sure = false; TUNE.unsure = J.map(j => [j, at(p[j][0], p[j][1])]); return; }
      for (let y = Math.ceil(b[1] * k); y < Math.min(rough.h, Math.floor((b[1] + b[3]) * k)); y++) for (let x = Math.ceil(b[0] * k); x < Math.min(rough.w, Math.floor((b[0] + b[2]) * k)); x++) {
        const v = at((x + 0.5) / k, (y + 0.5) / k), c = y * rough.w + x;
        // inside someone else's box a cell they cover stays theirs
        out.wear[c] = v && v !== 1 && v !== 3 ? 1 : v ? 0 : out.wear[c];
        if (v) out[c] = 1; else if (!boxes.some((q, j) => j !== i && q && (x + 0.5) / k > q[0] && (x + 0.5) / k < q[0] + q[2] && (y + 0.5) / k > q[1] && (y + 0.5) / k < q[1] + q[3])) out[c] = out.wear[c] = 0;
      }
    });
    return out;
  }
  // Loose hair is finer than the outline can hold, so a little more is painted out round each head
  function wisps(bits, w, h, people, k) {
    const was = bits.slice();
    people.forEach(p => { const cx = (p[7][0] + p[8][0]) / 2 * k, cy = ((p[7][1] + p[8][1]) / 2 - sizeOf(p) * 0.1) * k, r = sizeOf(p) * 0.5 * k, g = Math.max(2, Math.round(r * 0.16)); for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(h, cy + r * 0.6); y++) for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(w, cx + r); x++) { if (was[y * w + x] || Math.hypot(x - cx, y - cy) > r) continue; for (let j = -g; j <= g; j++) for (let i = -g; i <= g; i++) if (x + i >= 0 && x + i < w && y + j >= 0 && y + j < h && was[(y + j) * w + x + i]) { bits[y * w + x] = 1; j = i = g + 1; } } });
    return bits;
  }
  // A head as a small map of hair and face, always the same size, so any two can be compared
  const HG = 44;
  function shrink(a, n, h, seen) {
    let x0 = n, x1 = -1, y0 = h, y1 = -1; const on = (q) => (!seen || seen[q]) && (a[q] === 1 || a[q] === 3), g = new Uint8Array(HG * HG);
    for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) { const q = j * n + i; if (a[q] !== 3 || !on(q)) continue; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (y1 - y0 < 6) return null;
    // measured from the face, because hair can be any size
    const size = (y1 - y0) * 2.6, x = (x0 + x1) / 2, y = (y0 + y1) / 2 - size * 0.06;
    for (let j = 0; j < HG; j++) for (let i = 0; i < HG; i++) { const I = Math.floor(x + ((i + 0.5) / HG - 0.5) * size), J = Math.floor(y + ((j + 0.5) / HG - 0.5) * size); if (I >= 0 && J >= 0 && I < n && J < h && on(J * n + I)) g[j * HG + i] = a[J * n + I]; }
    return { g, x, y, size };
  }
  function headMap(src, p, W, H) {
    const u = sizeOf(p), c = [(p[7][0] + p[8][0] + p[0][0]) / 3, (p[7][1] + p[8][1] + p[0][1]) / 3], s = Math.max(Math.hypot(p[7][0] - p[8][0], p[7][1] - p[8][1]) * 2.6, u * 1.15);
    if (s < 26 || p[0][3] < 0.4) return null;
    const x = c[0] - s / 2, y = c[1] - s / 2, m = label(src, x, y, s, s, 384), n = m.w, seen = new Uint8Array(n * m.h), todo = [], a = m.a;
    // only the head that holds this nose
    for (let r = 0; r < n * 0.2 && !todo.length; r += 2) for (let t = 0; t < 6.28 && !todo.length; t += 0.5) { const i = Math.round((p[0][0] - x) * m.k + r * Math.cos(t)), j = Math.round((p[0][1] - y) * m.k + r * Math.sin(t)); if (i >= 0 && j >= 0 && i < n && j < m.h && a[j * n + i] === 3) { todo.push(j * n + i); seen[j * n + i] = 1; } }
    if (!todo.length) return null;
    // something worn on the head is matched the way hair is
    let worn = 0, tall = 0, wx = [0, 0, 0]; { let t0 = m.h, f = 0; const q0 = todo[0] % n; for (let j = 0; j < m.h; j++) for (let i = 0; i < n; i++) if (a[j * n + i] === 3) { f++; if (j < t0) t0 = j; } else if (a[j * n + i] === 5 && j < (p[0][1] - y) * m.k) { worn++; if (Math.abs(i - q0) < n * 0.12) tall++; } if (worn > f * 0.22 && tall > n * 0.24 * n * 0.05) { const d0 = zoom.getContext('2d').getImageData(0, 0, zoom.width, zoom.height).data, l = []; for (let q = 0; q < a.length; q++) if (a[q] === 5) { if (l.length < 4000) l.push([d0[q * 4], d0[q * 4 + 1], d0[q * 4 + 2]]); a[q] = 1; } l.sort((u, v) => lum(u) - lum(v)); wx = l[l.length >> 1]; } else worn = 0; }
    let x0 = n, x1 = 0, y0 = m.h, y1 = 0, face = 0, fx0 = n, fx1 = 0, fy0 = m.h, fy1 = 0;
    while (todo.length) { const q = todo.pop(), i = q % n, j = (q - i) / n; x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); if (a[q] === 3) { face++; fx0 = Math.min(fx0, i); fx1 = Math.max(fx1, i); fy0 = Math.min(fy0, j); fy1 = Math.max(fy1, j); } [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([d, e]) => { const I = i + d, J = j + e, Q = J * n + I; if (I >= 0 && J >= 0 && I < n && J < m.h && !seen[Q] && (a[Q] === 1 || a[Q] === 3)) { seen[Q] = 1; todo.push(Q); } }); }
    if (face < n * m.h * 0.01) return null;
    const t = shrink(a, n, m.h, seen), g = t.g, size = t.size, cx = t.x, cy = t.y;
    // dark lower face against the cheek: a beard, from any side
    const px = zoom.getContext('2d').getImageData(0, 0, zoom.width, zoom.height).data, L = (q) => px[q * 4] * 0.3 + px[q * 4 + 1] * 0.59 + px[q * 4 + 2] * 0.11, mid = [], low = [], fh = fy1 - fy0;
    for (let j = fy0; j <= fy1; j += 2) for (let i = fx0; i <= fx1; i += 2) { const q = j * n + i; if (!seen[q] || a[q] !== 3) continue; const t = (j - fy0) / fh; if (t > 0.42 && t < 0.62) mid.push(L(q)); else if (t > 0.76 && t < 0.97) low.push(L(q)); }
    mid.sort((q, r) => q - r); const cheek = mid[Math.floor(mid.length * 0.6)] || 0;
    return { hat: worn ? hex(wx) : '', g, x: x + cx / m.k, y: y + cy / m.k, size: size / m.k, dark: low.length > 20 && cheek ? low.filter(v => v < cheek * 0.6).length / low.length : 0 };
  }
  // How alike two heads are, allowing a small slip and a small difference in size: [score, slip x, slip y, size]
  function alike(A, B, hairToo = 1, skip = 1) {
    let best = [-1, 0, 0, 1];
    for (const z of [0.88, 0.94, 1, 1.06, 1.13]) for (let dy = -4; dy <= 4; dy += 2) for (let dx = -6; dx <= 6; dx += 2) {
      let f = 0, F = 0, h = 0, Hh = 0;
      for (let j = 0; j < HG; j += skip) { const J = Math.floor((j + 0.5 - HG / 2 - dy) / z + HG / 2); for (let i = 0; i < HG; i += skip) { const I = Math.floor((i + 0.5 - HG / 2 - dx) / z + HG / 2), a = A[j * HG + i], b = I >= 0 && J >= 0 && I < HG && J < HG ? B[J * HG + I] : 0; if (a === 3 || b === 3) { F++; if (a === b) f++; } if (a === 1 || b === 1) { Hh++; if (a === b) h++; } } }
      const v = (f / Math.max(1, F) + hairToo * (Hh > 12 / skip / skip ? h / Hh : 1)) / (1 + hairToo);
      if (v > best[0]) best = [v, dx, dy, z];
    }
    return best;
  }
  const pack = (d) => { const o = new Uint8Array(Math.ceil(d.length / 8)); for (let i = 0; i < d.length; i++) if (d[i]) o[i >> 3] |= 1 << (i & 7); return o; };
  const unpack = (b, n) => { const o = new Uint8Array(n); for (let i = 0; i < n; i++) o[i] = (b[i >> 3] >> (i & 7)) & 1; return o; };
  function findThings(src, W, H) {
    const k = 960 / Math.max(W, H), r = models.things.detect(crop(src, 0, 0, W, H, 960));
    return (r.detections || []).map(d => { const b = d.boundingBox; return { name: d.categories[0].categoryName, score: d.categories[0].score, box: [b.originX / k, b.originY / k, b.width / k, b.height / k] }; });
  }
  const overlap = (a, b) => { const w = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]), h = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? w * h / (a[2] * a[3] + b[2] * b[3] - w * h) : 0; };
  // The same object keeps its number, so it stays put and keeps its colour
  function followThings(job, src, found, f) {
    return found.map(o => {
      let t = job.things.find(q => q.name === o.name && f - q.f <= job.fps && q.f !== f && overlap(q.box, o.box) > 0.25);
      if (!t) { const b = o.box, c = colourAt(src, b[0] + b[2] / 2, b[1] + b[3] / 2, Math.max(3, Math.min(b[2], b[3]) * 0.15)) || [130, 110, 90]; t = { id: job.things.length, name: o.name, colour: hex(c) }; job.things.push(t); }
      const box = t.f !== undefined && f - t.f <= 8 ? o.box.map((v, i) => t.box[i] + (v - t.box[i]) * 0.5) : o.box;
      Object.assign(t, { box, f, n: (t.n || 0) + 1, sure: Math.max(t.sure || 0, o.score) });
      return { id: t.id, box: box.map(Math.round) };
    });
  }
  // The mask can miss shoes, hands and hair, so the whole skeleton is covered too, generously
  function cover(mask, p, W) {
    const k = mask.w / W, u = sizeOf(p) * k;
    const dot = (x, y, r) => { for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(mask.h - 1, Math.ceil(y + r)); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(mask.w - 1, Math.ceil(x + r)); i++) if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) mask.d[j * mask.w + i] = 1; };
    const bone = (a, b, r) => { if (p[a][3] < 0.3 || p[b][3] < 0.3) return; for (let t = 0; t <= 1.001; t += 0.08) dot((p[a][0] + (p[b][0] - p[a][0]) * t) * k, (p[a][1] + (p[b][1] - p[a][1]) * t) * k, r * u); };
    [[11, 13, 0.17], [13, 15, 0.14], [15, 19, 0.14], [12, 14, 0.17], [14, 16, 0.14], [16, 20, 0.14], [23, 25, 0.24], [25, 27, 0.18], [27, 31, 0.18], [29, 31, 0.18], [24, 26, 0.24], [26, 28, 0.18], [28, 32, 0.18], [30, 32, 0.18], [11, 23, 0.3], [12, 24, 0.3], [11, 12, 0.24], [23, 24, 0.3]].forEach(([a, b, r]) => bone(a, b, r * 0.7));
    if (p[0][3] > 0.3) dot(p[0][0] * k, (p[0][1] - sizeOf(p) * 0.08) * k, u * 0.32);
  }
  // The proportions of a face, turned to look straight ahead first, as shares of its height
  function gauge(l, w, h) {
    const P = (i) => [l[i].x * w, l[i].y * h, l[i].z * w], less = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); };
    const X = unit(less(P(454), P(234))), y0 = less(P(152), P(10)), k = dot(y0, X), Y = unit(y0.map((v, i) => v - X[i] * k)), tall = dot(less(P(152), P(10)), Y) || 1;
    const x = (i) => dot(P(i), X) / tall, y = (i) => dot(P(i), Y) / tall, eyeL = (y(33) + y(133)) / 2, eyeR = (y(263) + y(362)) / 2, eye = (eyeL + eyeR) / 2;
    return {
      yaw: Math.abs(X[2]), pitch: Math.abs(Y[2]), px: tall,
      v: [x(454) - x(234), x(361) - x(132), x(397) - x(172), x(378) - x(149), (x(263) + x(362)) / 2 - (x(33) + x(133)) / 2, (x(263) - x(362) + x(133) - x(33)) / 2, (y(133) - y(33) + y(362) - y(263)) / 2, eye - y(10), eye - (y(105) + y(334)) / 2, y(2) - eye, x(358) - x(129), x(291) - x(61), y(13) - y(2), y(13) - y(0), y(17) - y(14), y(152) - y(17), (y(145) - y(159) + y(374) - y(386)) / 2]
    };
  }
  // The 478 points of a face turned to look straight ahead, one face tall, x to the right and y up
  function straight(l, w, h) {
    const P = l.map(q => [q.x * w, q.y * h, q.z * w]), less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); };
    const X = unit(less(P[454], P[234])), y0 = less(P[152], P[10]), k = dot(y0, X), Y = unit(y0.map((v, i) => v - X[i] * k)), Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]], tall = dot(y0, Y) || 1, o = P[168];
    return P.map(q => { const d = less(q, o); return [dot(d, X) / tall, -dot(d, Y) / tall, -dot(d, Z) / tall]; });
  }
  // Learnt from hundreds of studio heads of known shape, read exactly the way a photo is read: from points to sliders
  const LEARNT = {"names":["width","cheeks","jaw","chinWide","eyeWide","eyeSize","eyeTilt","eyeHigh","browHigh","noseLong","noseWide","mouthWide","mouthHigh","lipTop","lipLow","chin","long"],"pairs":[[454,234],[361,132],[397,172],[378,149],[356,127],[323,93],[365,136],[379,150],[263,33],[362,133],[386,159],[374,145],[334,105],[300,70],[285,55],[358,129],[327,98],[291,61],[269,39],[405,181],[280,50],[425,205],[473,468],[338,109]],"mids":[10,151,9,168,6,1,2,0,13,14,17,200,152],"mx":[0.84844,-0.16038,0.84559,-0.34936,0.71901,-0.53443,0.39933,-0.66936,0.83496,-0.07244,0.8564,-0.25136,0.62265,-0.58881,0.50174,-0.63588,0.5307,-0.02178,0.19781,-0.03805,0.39229,0.01856,0.38068,-0.05776,0.51553,0.15601,0.68622,0.08793,0.16602,0.09264,0.25532,-0.26609,0.20737,-0.30784,0.30794,-0.46689,0.17899,-0.4244,0.17867,-0.52439,0.59196,-0.23581,0.48509,-0.28671,0.3628,-0.02455,0.21263,0.26604,0.2686,0.19301,0.12837,0,-0.05528,-0.25946,-0.31159,-0.41815,-0.47067,-0.47655,-0.54432,-0.61765,-0.7314],"my":[0.02,0.0545,0.0063,0.0049,-0.0453,0.0242,0.0241,-0.0238,-0.0311,-0.0373,-0.0373,0.0032,-0.036,0.0426,-0.0051,0.0075,0.0241],"w":[[6.919,22.72,-19.876,56.38,8.375,-92.582,-18.624,49.816,13.531,-55.628,1.751,12.353,12.271,21.443,-1.85,16.015,2.563,51.716,-5.855,38.565,-0.341,-18.24,0.012,22.286,-10.166,-34.396,3.066,18.287,-2.574,-6.55,-40.841,-123.556,43.045,57.266,-3.871,16.179,-3.286,16.789,-3.976,-35.587,-27.733,-60.176,43.764,61.65,10.961,-43.705,-19.121,-27.272,39.762,-106.784,54.488,0,17.78,31.12,-5.558,-14.24,2.179,-0.106,35.205,-30.428,39.762],[-2.157,-41.192,20.96,-2.161,-3.626,102.31,8.204,-22.464,-25.383,20.997,16.495,-7.743,-4.63,-43.999,-2.38,-16.956,13.361,-53.431,0.636,-4.988,-5.936,16.98,-7.742,2.165,-4.593,14.946,-12.547,9.33,10.394,26.175,22.129,92.163,-9.676,-48.804,10.839,-13.819,-40.594,-53.094,19.094,23.512,9.265,-30.739,-9.145,-14.655,-4.633,26.714,3.411,32.14,-7.224,34.468,-54.284,0,-24.661,-8.913,-7.798,39.814,23.293,10.849,-19.131,-11.912,-7.224],[-21.032,-5.636,12.536,-91.516,8.439,55.396,16.09,-30.896,-1.821,76.597,0.867,-9.245,-13.718,3.569,-14.386,-59.775,-12.536,40.411,22.421,-0.166,-9.219,-12.415,-8.491,-84.733,13.314,-84.765,-1.987,54.785,-39.003,29.904,-4.8,-26.134,-16.145,33.325,8.228,-16.917,14.774,23.881,-36.108,47.014,-0.936,1.307,20.582,40.716,14.976,26.418,41.907,61.169,-27.404,-15.034,8.998,0,-79.209,3.285,18.722,-8.056,-17.674,1.34,-59.516,30.617,-27.404],[24.024,23.623,-18.448,-60.228,1.997,112.769,50.481,-62.942,-4.538,6.413,11.149,-30.158,-20.434,32.758,-11.877,-79.461,1.53,39.319,26.481,-6.991,19.901,-14.759,-38.095,-39.004,23.411,-0.849,-13.922,-5.686,-27.079,-14.79,-21.361,64.026,29.16,9.512,12.526,17.214,-56.224,-4.754,16.335,-26.898,-17.265,-23.729,36.495,-91.433,-4.558,18.973,-62.782,85.972,7.029,31.108,-25.69,0,-151.001,10.808,-18.628,46.577,-15.794,5.571,57.941,-112.338,7.029],[-12.881,-18.33,17.097,-12.324,8.703,44.691,25.613,-31.512,-11.563,8.713,0.075,13.046,-12.611,-13.951,-16.077,-7.472,4.052,-43.481,11.835,-9.629,2.615,15.608,-2.206,-18.936,9.373,-1.099,-4.872,12.852,9.288,20.822,22.863,73.763,-20.355,-31.547,15.573,1.338,-15.726,-43.989,-9.305,27.693,-0.004,-42.475,-15.193,24.756,6.083,28.365,-2.483,34.333,4.682,-8.718,-29.359,0,20.254,-0.218,-26.506,45.057,-2.208,-5.845,-21.133,-0.226,4.682],[-7.428,-24.25,-9.007,25.983,10.184,35.71,-16.918,35.443,12.28,0.94,-3.271,-2.943,4.6,-59.035,0.206,-6.323,13.357,-7.656,-37.741,-15.736,-8.718,64.884,28.633,-26.666,-10.91,-32.909,-10.27,28.383,-13.57,7.226,11.844,25.204,-6.84,10.211,0.979,4.429,-20.804,-27.157,8.499,-13.556,-12.085,12.324,21.357,-24.812,6.683,-6.045,18.057,0.373,2.156,-18.817,41.122,0,70.57,20.875,-52.238,23.665,8.408,8.722,10.282,-23.069,2.156],[2.173,10.369,-4.035,31.267,-0.555,-1.334,-15.554,39.078,-1.825,-34.701,-0.395,-9.547,7.536,-32.833,7.626,6.927,3.639,59.372,-18.999,-39.024,0.32,-32.499,-9.608,10.073,-1.664,40.897,3.511,35.626,38.009,-37.504,-19.544,11.963,21.488,-8.35,-0.056,14.148,-3.489,-2.987,-0.025,-6.961,-3.906,8.933,5.976,-46.892,-2.561,12.286,3.098,-83.824,11.337,68.743,-43.483,0,29.146,20.465,-20.859,6.207,-5.334,-3.269,10.982,-9.951,11.337],[-3.808,23.682,-0.691,-20.596,3.814,71.446,-2.093,48.536,10.618,4.957,0.102,-18.489,2.431,-52.715,-0.768,-44.584,-6.46,4.714,-38.87,-98.289,46.337,5.513,0.237,66.595,-10.923,-7.025,-14.196,16.551,16.12,0.472,-5.042,22.936,26.466,-42.012,-7.998,38.704,-12.557,-17.003,8.906,1.431,-26.62,42.548,17.733,-83.449,12.24,41.876,9.183,-22.874,31.959,-108.52,52.126,0,56.934,52.815,-57.04,44.527,-19.541,-21.679,20.884,-24.29,31.959],[1.141,4.172,0.271,33.446,-0.238,-32.72,-4.131,6.368,-5.682,-40.597,7.042,21.601,-0.927,19.714,1.658,-13.119,-7.406,31.056,16.238,37.145,-1.566,-36.622,-10.832,-19.202,-0.911,-3.547,-1.372,20.403,4.175,44.726,-12.762,-40.734,17.133,15.791,2.015,9.484,-4.087,-15.123,-3.001,-5.64,-7.02,-80.917,10.827,51.858,10.7,-25.777,-14.439,31.113,-12.438,16.162,-37.445,0,-47.327,17.846,-0.268,14.705,2.381,-8.723,8.865,4.906,-12.438],[4.36,0.078,2.967,40.027,5.445,-2.676,-25.527,-61.328,-10.092,-67.729,-1.902,20.935,5.715,65.178,1.413,-49.853,7.559,-107.622,-14.482,14.878,-4.082,56.886,4.734,101.375,19.238,-1.847,-7.431,24.048,-31.314,-24.286,27.053,-67.79,-21.243,14.593,1.827,11.966,-2.132,9.269,-11.588,35.366,-7.167,-77.834,16.989,100.518,-8.372,-28.558,11.072,-17.949,32.596,-18.861,15.955,0,-37.859,-22.229,0.655,-18.209,11.788,11.518,-55.716,58.997,32.596],[-0.254,22.654,-5.402,0.194,7.439,-63.381,-12.471,-20.66,-0.928,-24.279,1.501,32.116,-1.919,53.649,-4.778,-20.248,15.524,0.044,-4.361,-24.52,-8.124,1.736,-18.522,36.007,11.374,-18.888,0.718,35.875,-14.741,30.896,55.515,-90.415,6.855,77.793,-9.178,-24.102,-8.161,-24.962,-4.89,62.763,-3.874,-73.159,10.957,117.538,-0.063,-36.144,-21.479,35.254,18.181,-61.812,-15.707,0,79.199,9.717,-31.561,-4.915,27.098,19.806,-58.34,-39.641,18.181],[-1.231,-2.511,-5.001,26.514,8.633,-5.899,2.77,5.224,1.82,-6.757,-0.686,-10.3,0.408,-0.884,-10.587,-0.189,-0.01,-0.443,3.565,20.231,-11.532,15.219,-2.261,-3.79,3.331,-33.58,-6.787,31.343,-8.255,-2.975,-12.356,-40.16,14.464,11.975,9.113,7.905,-2.77,-4.536,11.584,-4.017,-12.045,-39.777,21.312,15.284,7.82,-7.243,6.156,-19.717,15.164,-5.718,10.447,0,-22.478,26.466,-11.612,4.579,2.146,-2.838,12.825,-11.507,15.164],[7.833,-8.033,-9.486,10.76,-3.661,-63.136,10.137,9.327,-8.621,5.715,7.79,4.111,-2.518,42.833,6.652,14.543,-5.224,-47.351,-13.948,14.572,-4.066,17.908,12.683,15.195,12.017,-55.058,-11.718,71.807,-6.336,7.24,29.301,-46.297,-2.376,-34.297,12.19,-5.006,-46.111,4.66,17.458,41.324,11.999,9.863,-27.1,-27.573,5.987,-9.578,4.035,10.897,-18.623,21.011,12.083,0,138.035,-37.774,25.998,10.024,40.04,-3.075,-23.431,-4.347,-18.623],[5.75,28.706,4.986,-33.403,-21.238,-42.784,-23.807,13.159,-12.761,-26.511,12.246,64.244,2.775,16.695,32.831,25.958,-14.001,49.798,-4.787,21.828,15.584,-37.542,35.172,-29.22,15.102,18.906,-1.801,-39.295,-31.253,3.018,7.62,30.002,-24.381,-26.867,-2.185,-57.188,27.989,87.267,1.018,-25.888,-25.113,-17.449,-2.23,-21.153,-8.093,11.884,18.505,-40.519,-9.346,82.599,-12.323,0,18.66,10.318,-16.516,11.348,-35.123,-13.152,55.479,-5.064,-9.346],[3.044,-14.712,-0.89,45.561,-3.411,-5.329,20.397,20.011,-5.467,12.628,0.525,-53.611,3.165,-8.175,-2.137,1.188,-0.786,9.643,-7.778,11.416,2.412,8.616,-8.962,8.7,-9.66,0.022,8.011,13.645,18.191,-9.092,-9.363,-41.34,9.355,10.639,-7.707,58.513,-12.624,-6.879,13.78,-61.448,-1.781,-28.985,4.986,59.449,6.374,-25.906,-25.513,66.434,27.742,-150.477,35.555,0,15.714,44.885,-55.306,-34.6,46.527,73.792,-49.16,-45.608,27.742],[-1.96,10.956,11.488,-53.51,-20.275,-41.324,-2.62,-48.679,-27.426,18.339,16.184,-0.646,-16.431,72.582,8.006,1.26,9.963,56.298,-0.25,34.166,-25.77,-44.923,-5.449,-77.154,-12.48,-9.802,8.962,-3.804,6.351,7.687,63.188,-141.744,-76.499,3.808,-12.287,19.682,24.823,-70.933,-5.803,-52.729,13.193,203.027,12.561,-49.233,16.791,41.546,25.27,41.062,-1.88,-127.212,16.162,0,-61.938,-9.861,102.117,-11.879,52.13,39.481,-23.388,57.39,-1.88],[1.496,-17.8,-7.689,43.623,6.35,-89.337,-4.111,-19.034,-7.289,-7.115,2.776,6.856,4.308,62.431,-2.443,29.988,10.678,10.327,10.007,86.879,-29.467,-1.098,-2.669,-10.348,7.831,-33.037,-3.901,30.818,-12.521,18.585,-3.661,-81.512,6.151,47.625,7.773,-21.403,-16.338,-8.753,-3.295,-25.48,-8.037,-79.769,14.233,70.696,9.69,-47.641,-10.977,5.646,13.166,-4.843,-27.917,0,6.792,3.823,-2.235,-10.094,41.323,10.592,8.608,-11.911,13.166]]};
  const blend = (faces) => { const best = faces.slice(0, 5), sum = best.reduce((t, q) => t + q.good, 0); return best[0].p.map((_, i) => [0, 1, 2].map(k => best.reduce((t, q) => t + q.p[i][k] * q.good, 0) / sum)); };
  // The slider settings that make the studio's head into this face, kept inside what looks natural
  function sliders(faces) {
    const P = blend(faces), x = [...LEARNT.pairs.flatMap(([a, b]) => [P[a][0] - P[b][0], (P[a][1] + P[b][1]) / 2]), ...LEARNT.mids.map(i => P[i][1])], out = {};
    LEARNT.names.forEach((n, k) => { out[n] = +clamp(LEARNT.my[k] + LEARNT.w[k].reduce((t, v, i) => t + v * (x[i] - LEARNT.mx[i]), 0) * TUNE.trust, -1.5, 1.5).toFixed(2); });
    return out;
  }
  const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  // Keeps the clearest looks at each face: big, turned towards the camera, mouth at rest
  function note(who, cv, l, s, face) {
    const w = cv.width, h = cv.height, g = gauge(l, w, h), size = g.px / w * s;
    const good = clamp((size - 20) / 90, 0, 1) * clamp(1.15 - g.yaw * 1.4, 0, 1) * clamp(1.15 - g.pitch * 1.4, 0, 1) * (face ? 1 - 0.5 * face.mouth / 100 - 0.3 * face.blink / 100 : 1);
    if (good < 0.04) return;
    const list = who.faces = who.faces || [], last = list[list.length - 1];
    if (list.length >= 9 && good <= last.good) return;
    const at = (i, r) => colourAt(cv, l[i].x * w, l[i].y * h, r), u = g.px * 0.03, mixed = (ids, r) => { const c = ids.map(i => at(i, r)).filter(Boolean).sort((a, b) => lum(a) - lum(b)); return c.length ? c[c.length >> 1] : null; };
    const skin = mixed([50, 280, 151, 205, 425, 5], u), lip = mixed([17, 0, 84, 314], Math.max(1, u * 0.4)), chin = mixed([199, 200, 175], u), tash = mixed([164, 167, 393], Math.max(1, u * 0.4)), brow = mixed([105, 334, 66, 296], Math.max(1, u * 0.35));
    // the coloured ring of the eye, between the pupil and the white, away from the lids
    let iris = null;
    const r = Math.hypot((l[469].x - l[471].x) * w, (l[469].y - l[471].y) * h) / 2;
    if (r / w * s > 2.2 && (!face || face.blink < 35)) { const c = []; [[468, 469], [468, 471], [473, 474], [473, 476]].forEach(([a, b]) => { const q = colourAt(cv, (l[a].x + (l[b].x - l[a].x) * 0.62) * w, (l[a].y + (l[b].y - l[a].y) * 0.62) * h + r * 0.15, Math.max(1, r * 0.18)); if (q) c.push(q); }); c.sort((a, b) => lum(a) - lum(b)); iris = c[c.length >> 1] || null; }
    // the white, half way from the ring to each corner
    const whites = [[468, 33, 469], [468, 133, 471], [473, 362, 476], [473, 263, 474]].map(([c, e, i]) => { const P = (k) => [l[k].x * w, l[k].y * h], a = P(c), b = P(e), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, one = (t) => colourAt(cv, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.max(1, r * 0.12)); return r / w * s > 2.2 && d > r * 1.35 ? [1.22, 1.38, 1.55].map(k => one(Math.min(0.85, k * r / d))).filter(Boolean).sort((a, b) => lum(b) - lum(a))[0] : null; }).filter(Boolean).sort((a, b) => lum(a) - lum(b)), white = whites[Math.max(0, whites.length - 2)] || null;
    list.push({ white, good: +good.toFixed(3), size: Math.round(size), face, p: straight(l, w, h).map(q => q.map(v => +v.toFixed(4))), skin, lip, chin, tash, brow, iris });
    // the face everything is built on should be at rest: lips together, eyes open
    const now = spans(irises(cv, l.map(q => [q.x * w, q.y * h, q.z * w]))), calm = good * clamp(1 - (now.gap - 8) / 60, 0.15, 1) * clamp((now.lid - 120) / 180, 0.2, 1);
    if (calm > (who.mug ? who.mug.good * 1.03 : 0) && good > 0.12 && size > 60) who.mug = { good: calm, w, h, d: cv.getContext('2d').getImageData(0, 0, w, h).data, l: Float32Array.from(l.flatMap(q => [q.x * w, q.y * h, q.z * w])), face: face ? Object.assign(Object.fromEntries(Object.entries(face).filter(([, v]) => typeof v === 'number')), now) : null };
    list.sort((a, b) => b.good - a.good); list.length = Math.min(list.length, 9);
    const mid = (k) => { const c = list.map(q => q[k]).filter(Boolean); return c.length ? [0, 1, 2].map(i => c.map(q => q[i]).sort((a, b) => a - b)[c.length >> 1]) : null; };
    const S = mid('skin'), I = mid('iris'), L = mid('lip'), C = mid('chin'), M = mid('tash');
    if (S && !who.edited && size > 40) who.skin = hex(S.map(v => v * 1.1));
    who.iris = I ? hex(I.map(v => v * 1.25)) : who.iris; const E = mid('white'); if (E) who.white = hex(E); who.lip = L && size > 40 ? hex(L) : who.lip;
  }
  function readFace(src, p, W, H, who) {
    const first = readFace.size || 1; if (first === 1 && who && !(who.faces || []).length) { for (const k of [1, 1.6, 0.7, 2.2]) { readFace.size = k === 1 ? 1.0001 : k; const got = readFace(src, p, W, H, who); readFace.size = 0; if (got) return got; } return null; }
    const nose = p[0], ear = Math.max(Math.hypot(p[7][0] - p[8][0], p[7][1] - p[8][1]), sizeOf(p) * 0.3), s = ear * 2.4 * first;
    if (nose[3] < 0.5 || s < 24) return null;
    const x = clamp(nose[0] - s / 2, 0, Math.max(0, W - s)), y = clamp(nose[1] - s / 2, 0, Math.max(0, H - s));
    const cv = crop(src, x, y, Math.min(s, W), Math.min(s, H), 384), r = models.face.detect(cv);
    const l = r.faceLandmarks && r.faceLandmarks[0];
    const out = r.faceBlendshapes && r.faceBlendshapes[0] ? api.face(r.faceBlendshapes[0].categories) : null;
    if (l && who) {
      const list = who.faces || [], g = gauge(l, cv.width, cv.height), keep = list.length < 9 || g.yaw < 0.25;
      if (keep) {
        const all = [l], hold = document.createElement('canvas'); hold.width = cv.width; hold.height = cv.height; hold.getContext('2d').drawImage(cv, 0, 0);
        const cx = (l[234].x + l[454].x) / 2 * cv.width, cy = (l[10].y + l[152].y) / 2 * cv.height;
        [1.55, 1.8].forEach(k => { const z = g.px * k, x0 = cx - z / 2, y0 = cy - z / 2, q = models.face.detect(crop(hold, x0, y0, z, z, 384)), m = q.faceLandmarks && q.faceLandmarks[0]; if (m) all.push(m.map(v => ({ x: (x0 + v.x * z) / hold.width, y: (y0 + v.y * z) / hold.height, z: v.z * z / hold.width }))); });
        note(who, hold, l.map((_, i) => { const t = { x: 0, y: 0, z: 0 }; all.forEach(m => { t.x += m[i].x / all.length; t.y += m[i].y / all.length; t.z += m[i].z / all.length; }); return t; }), s, out);
      }
    }
    if (l && out) { out.aim = aim(l, cv, x, y, s / 384); const k = Math.min(s, W) / cv.width, P = irises(src, l.map(q => [x + q.x * cv.width * k, y + q.y * cv.height * k, q.z * cv.width * k])); Object.assign(out, spans(P)); [0, 1].forEach(e => { const a = P[RING[e][0]], b = P[RING[e][8]]; out.aim['ex' + e] = +((a[0] + b[0]) / 2).toFixed(1); out.aim['ey' + e] = +((a[1] + b[1]) / 2).toFixed(1); }); }
    return out;
  }
  /* Finds each iris in the picture itself: the dark round disc inside the opening of the lids. The face reader alone
     sees most of a sideways look but hardly any of one up or down. P is in the picture's own pixels */
  const EYE = document.createElement('canvas'); EYE.width = 96; EYE.height = 64;
  function irises(src, P) {
    if (!P || !P[477]) return P;
    const out = P.slice(), g = EYE.getContext('2d', { willReadFrequently: true });
    [0, 1].forEach(e => {
      const R = RING[e], a = P[R[0]], b = P[R[8]], [p, q] = a[0] < b[0] ? [a, b] : [b, a], w = Math.hypot(q[0] - p[0], q[1] - p[1]); if (w < 14) return;
      const k = 64 / w, X = [(q[0] - p[0]) / w, (q[1] - p[1]) / w], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], to = (v) => { const x = v[0] - m[0], y = v[1] - m[1]; return [48 + (x * X[0] + y * X[1]) * k, 32 + (y * X[0] - x * X[1]) * k]; };
      const i0 = e ? 474 : 469, r = Math.hypot(P[i0][0] - P[i0 + 2][0], P[i0][1] - P[i0 + 2][1]) / 2 * k, poly = R.map(i => to(P[i])), lid = poly.map((v, i) => [v[0], v[1] + (i > 0 && i < 8 ? 1.5 : i > 8 ? -0.5 : 0)]); if (r < 6 || r > 24) return;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 96, 64); g.setTransform(X[0] * k, -X[1] * k, X[1] * k, X[0] * k, 48 - (m[0] * X[0] + m[1] * X[1]) * k, 32 - (m[1] * X[0] - m[0] * X[1]) * k); g.drawImage(src, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
      const d = g.getImageData(0, 0, 96, 64).data, seen = []; for (let y = 0; y < 64; y++) for (let x = 0; x < 96; x++) if (inside(lid, x + 0.5, y + 0.5)) { const o = (y * 96 + x) * 4; seen.push([x + 0.5, y + 0.5, d[o] * 0.5 + d[o + 1] * 0.4 + d[o + 2] * 0.1]); }
      if (seen.length < 260) return;
      const L = seen.map(v => v[2]).sort((u, v) => u - v), top = L[Math.floor(L.length * 0.9)], low = L[Math.floor(L.length * 0.1)]; if (top - low < 14) return;
      const r2 = r * r, o2 = r2 * 1.75, need = r2 * Math.PI * 0.3, score = (cx, cy) => { let s = 0, n = 0, t = 0, c = 0; for (const v of seen) { const D = (v[0] - cx) ** 2 + (v[1] - cy) ** 2; if (D < r2 * 0.9) { s += Math.min(v[2], top); n++; } else if (D > r2 * 1.1 && D < o2) { t += Math.min(v[2], top); c++; } } return n < need || c < 20 ? -99 : (t / c - s / n) * Math.min(1, n / (need * 1.8)); };
      let best = [-99, 0, 0]; for (let y = 16; y <= 48; y += 2) for (let x = 22; x <= 74; x += 2) { const s = score(x, y); if (s > best[0]) best = [s, x, y]; }
      if (best[0] < 6) return; const [, bx, by] = best; let sx = 0, sy = 0, sw = 0; for (let y = by - 2.5; y <= by + 2.5; y += 0.5) for (let x = bx - 2.5; x <= bx + 2.5; x += 0.5) { const s = Math.max(0, score(x, y) - best[0] * 0.93); sx += s * x; sy += s * y; sw += s; } const x = (sw ? sx / sw : bx) - 48, y = (sw ? sy / sw : by) - 32;
      const i = e ? 473 : 468; out[i] = [m[0] + (x * X[0] - y * X[1]) / k, m[1] + (x * X[1] + y * X[0]) / k, P[i][2]];
    });
    return out;
  }
  // How far apart lips and lids really are, in thousandths of the face's height
  function spans(P) {
    const t = Math.hypot(...[0, 1, 2].map(k => P[152][k] - P[10][k])) || 1, d = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1], (P[a][2] - P[b][2]) * 0.5), eye = (e) => { const a = RING[e]; return [4, 3, 5].reduce((s, i) => s + d(a[i], a[16 - i]), 0) / 3 / (d(a[0], a[8]) || 1); };
    // the chin drops with the jaw, so height is taken from brow to nose instead
    const u = d(9, 2) * 2.4 || t;
    // each eye by itself: where its ring sits between the corners once the turn of the head is taken out, how high its two lids stand, and how high the brow
    const F = frameOf(P), turn = clamp(Math.atan2(-F.Z[0], Math.abs(F.Z[2])), -1, 1), nod = clamp(Math.asin(clamp(-F.Z[1], -1, 1)), -1, 1), cos = Math.cos(turn), one = {};
    ['R', 'L'].forEach((s, e) => {
      const a = P[RING[e][0]], b = P[RING[e][8]], [p, q] = a[0] < b[0] ? [a, b] : [b, a], w = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, X = [(q[0] - p[0]) / w, (q[1] - p[1]) / w], c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const from = (i) => { const d = [P[i][0] - c[0], P[i][1] - c[1]]; return [(d[0] * X[0] + d[1] * X[1]) / w, (d[0] * X[1] - d[1] * X[0]) / w * cos]; }, up = (l) => l.reduce((t, i) => t + from(i)[1], 0) / l.length, eye = P[e ? 473 : 468] ? from(e ? 473 : 468) : [0, 0];
      one['gx' + s] = Math.asin(clamp(eye[0] * 2.18 - Math.tan(turn), -0.7, 0.7)) / 0.55 * 100; one['gy' + s] = Math.asin(clamp(eye[1] * 2.18 + Math.tan(nod), -0.6, 0.6)) / 0.42 * 100;
      one['hi' + s] = up([3, 4, 5].map(k => RING[e][k])) * 1000; one['lo' + s] = -up([11, 12, 13].map(k => RING[e][k])) * 1000; one['br' + s] = up(e ? [334, 296, 293] : [105, 66, 63]) * w / cos / u * 1000;
    });
    Object.keys(one).forEach(k => { one[k] = Math.round(one[k]); });
    return { ...one, turn: +(turn * 57.3).toFixed(1), nod: +(nod * 57.3).toFixed(1), gap: Math.round((d(13, 14) + d(82, 87) + d(312, 317)) / 3 / u * 1000), span: Math.round(d(61, 291) / u * 1000), lid: Math.round((eye(0) + eye(1)) / 2 * 1000) };
  }
  // Turn, nod and tilt of a face, and where the ears are, from its own points
  const AIM = { pitch: 0, back: 0, up: 0, wide: 1 };
  function aim(l, cv, x, y, k) {
    const V = T().Vector3, at = (i) => new V(x + l[i].x * cv.width * k, -(y + l[i].y * cv.height * k), -l[i].z * cv.width * k), a = at(454), b = at(234), X = a.clone().sub(b), w = X.length(), U = at(10).sub(at(152)), Z = X.clone().cross(U).normalize(); X.normalize(); const Y = Z.clone().cross(X);
    const e = new (T().Euler)().setFromRotationMatrix(new (T().Matrix4)().makeBasis(X, Y, Z), 'YXZ'), c = a.add(b).multiplyScalar(0.5).addScaledVector(Z, AIM.back * w).addScaledVector(Y, AIM.up * w), f = (v) => +v.toFixed(1);
    return { yaw: f(e.y * 57.3), pitch: f(e.x * 57.3 - AIM.pitch), roll: f(e.z * 57.3), x: f(c.x), y: f(-c.y), wide: f(w * AIM.wide) };
  }

  /* ---------------------------------------------------------------- who is who */
  const probe = document.createElement('canvas'); probe.width = probe.height = 8;
  function colourAt(src, x, y, r) {
    const g = probe.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, 8, 8); g.drawImage(src, x - r, y - r, r * 2, r * 2, 0, 0, 8, 8);
    const d = g.getImageData(0, 0, 8, 8).data, list = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) list.push([d[i], d[i + 1], d[i + 2]]);
    if (!list.length) return null;
    list.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
    return list[list.length >> 1];
  }
  const hex = (c) => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const share = (c) => { const t = c[0] + c[1] + c[2] + 1; return [c[0] / t, c[1] / t, c[2] / t]; };
  const skinLike = (c, skin) => { const a = share(c), b = share(skin), l = (c[0] + c[1] + c[2] + 1) / (skin[0] + skin[1] + skin[2] + 1); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.11 && a[0] > a[2] + 0.04 && l > 0.45 && l < 2.1 || far(c, skin) < 50; };
  function lookOf(src, p, mask) {
    const u = sizeOf(p), at = (x, y, r = u * 0.05) => colourAt(src, x, y, Math.max(2, r));
    const sh = midOf(p, 11, 12), hp = midOf(p, 23, 24), ear = Math.max(Math.hypot(p[7][0] - p[8][0], p[7][1] - p[8][1]), u * 0.3);
    const skin = at(p[0][0], p[0][1] + ear * 0.12, ear * 0.12) || [200, 150, 120];
    // the top of the head: whichever of a few spots looks least like skin
    let crown = p[0][1] - ear * 0.72;
    if (mask) { const k = mask.w / mask.of, col = clamp(Math.round(p[0][0] * k), 0, mask.w - 1); let y = Math.round((p[0][1] - ear * 0.3) * k); const stop = (p[0][1] - ear * 1.25) * k; while (y > 0 && y > stop && mask.body[(y - 1) * mask.w + col]) y--; crown = Math.min(p[0][1] - ear * 0.5, y / k); }
    const hair = [0.1, 0.16, 0.22].map(h => at(p[0][0], crown + ear * h, ear * 0.06)).filter(Boolean).sort((a, b) => far(b, skin) - far(a, skin))[0] || [60, 40, 30];
    // an open jacket: the middle of the chest is another colour from both sides of it
    const lapel = [11, 12].map(q => at(p[q][0] * 0.62 + sh[0] * 0.38, sh[1] * 0.8 + hp[1] * 0.2)), mid0 = at(sh[0], sh[1] * 0.93 + hp[1] * 0.07);
    const open = lapel.every(Boolean) && mid0 && lapel.every(c => far(c, mid0) > 70 && !skinLike(c, skin)) && far(lapel[0], lapel[1]) < 45 && !skinLike(mid0, skin);
    const top = (open && lapel[0]) || at(sh[0] * 0.6 + hp[0] * 0.4, sh[1] * 0.6 + hp[1] * 0.4, u * 0.1) || [80, 90, 140];
    const leg = (a, b, k) => at(p[a][0] * (1 - k) + p[b][0] * k, p[a][1] * (1 - k) + p[b][1] * k);
    // of the two legs, the one that looks less like what is between them (the room)
    const gapc = leg(25, 26, 0.5) || [0, 0, 0], legs = [[23, 25], [24, 26]].map(([a, b]) => p[b][3] > 0.4 && leg(a, b, 0.55)).filter(Boolean);
    const bottom = legs.sort((a, b) => far(b, gapc) - far(a, gapc))[0] || [45, 55, 80];
    const shin = p[27][3] > 0.5 ? leg(25, 27, 0.5) : null, fore = p[15][3] > 0.5 ? leg(13, 15, 0.5) : null;
    // hair hanging beside the face or below the ears, on either side
    const out = Math.sign(p[7][0] - p[8][0]) || 1;
    // long only if hair is found well below both ears, not just one dark strap or shadow
    const long = Math.abs(p[7][0] - p[8][0]) > u * 0.16 && [[7, out], [8, -out]].every(([i, way]) => [0.6, 0.95].some(down => [0, 0.14].some(side => { const c = at(p[i][0] + way * ear * side, p[i][1] + ear * down, ear * 0.06); return !!c && far(c, hair) < 30 && far(c, top) > 40 && far(c, skin) > 45; })));
    const upper = p[13][3] > 0.5 ? leg(11, 13, 0.6) : null, sleeve = [[11, 13], [12, 14]].map(([a, b]) => (p[b][3] > 0.5 ? leg(a, b, 0.3) : null)).filter(Boolean);
    const bare = [[27, 31], [28, 32]].some(([a, b]) => p[b][3] > 0.5 && [0.3, 0.5].every(t => { const c = leg(a, b, t); return !!c && skinLike(c, skin); }));
    const bareSkin = [upper, fore, shin].filter(c => c && skinLike(c, skin)).concat([skin]).sort((a, b) => lum(a) - lum(b)), tone = bareSkin.length > 2 ? bareSkin[Math.floor(bareSkin.length * 0.6)] : bareSkin.length === 2 ? bareSkin[0].map((v, i) => (v + bareSkin[1][i]) / 2) : skin;
    // picked up in daylight and lit again when drawn, so lifted a little first
    const lift = (c) => c.map(v => v * 1.1);
    return {
      kind: long ? 'Woman' : 'Man', skin: hex(lift(tone)), hair: hex(hair), top: hex(top), bottom: hex(bottom), shoes: bare ? 'Barefoot' : 'Trainers',
      topStyle: open ? 'Long sleeves' : upper && skinLike(upper, skin) && !(sleeve.length && sleeve.every(c => !skinLike(c, skin))) ? 'Vest' : fore && skinLike(fore, skin) ? 'T-shirt' : 'Long sleeves', bottomStyle: shin && skinLike(shin, skin) ? 'Shorts' : 'Jeans',
      sig: [...top, ...bottom, ...hair]
    };
  }
  const LIMBS = { LArm: [11, 13], LFore: [13, 15], RArm: [12, 14], RFore: [14, 16], LThigh: [23, 25], LShin: [25, 27], RThigh: [24, 26], RShin: [26, 28] };
  function measure(c, p, now) {
    if (!now) return;
    const k = now.w / now.of, h = now.body.length / now.w, u = sizeOf(p) * k, half = c.half = c.half || {};
    const on = (x, y) => { const i = Math.floor(x), j = Math.floor(y); return i >= 0 && j >= 0 && i < now.w && j < h && now.body[j * now.w + i]; };
    // steps out from a point until the outline ends; nothing if that is further than a limb can be
    const reach = (x, y, dx, dy, most) => { if (!on(x, y)) return 0; let d = 0; while (d < most && on(x + dx * d, y + dy * d)) d += 0.5; return d >= most ? 0 : d; };
    const note = (r, v) => { if (!v) return; const l = half[r] = half[r] || []; if (l.length < 25) l.push(+(v / u).toFixed(4)); };
    Object.entries(LIMBS).forEach(([r, [a, b]]) => {
      if (p[a][3] < 0.6 || p[b][3] < 0.6) return;
      const x = p[b][0] - p[a][0], y = p[b][1] - p[a][1], l = Math.hypot(x, y); if (l * k < u * 0.3) return;
      const got = [0.4, 0.5, 0.6].map(t => { const X = (p[a][0] + x * t) * k, Y = (p[a][1] + y * t) * k, A = reach(X, Y, -y / l, x / l, u * 0.4), B = reach(X, Y, y / l, -x / l, u * 0.4); return A && B ? (A + B) / 2 : 0; }).filter(Boolean).sort((q, w) => q - w);
      if (got.length > 1) note(r, got[got.length >> 1]);
    });
    if (Math.min(p[23][3], p[24][3]) < 0.5 || Math.hypot(p[11][0] - p[12][0], p[11][1] - p[12][1]) * k < u * 0.45) return;
    const sh = midOf(p, 11, 12), hp = midOf(p, 23, 24), x = hp[0] - sh[0], y = hp[1] - sh[1], l = Math.hypot(x, y) || 1;
    const mid = {};
    [['chest', 0.3], ['spine', 0.68], ['hips', 1]].forEach(([r, t]) => { const X = (sh[0] + x * t) * k, Y = (sh[1] + y * t) * k, A = reach(X, Y, -y / l, x / l, u * 0.6), B = reach(X, Y, y / l, -x / l, u * 0.6); note(r, A && B ? (A + B) / 2 : 0); if (A && B) mid[r] = clamp((B - A) / 2 / u, -0.14, 0.14); });
    return mid;
  }
  const apart = (a, b) => Math.hypot(...a.map((v, i) => (v - b[i]) * (i < 3 ? 1 : 0.55)));
  // Follows each person from frame to frame; someone who comes back is recognised by their colours
  function follow(job, src, found, f) {
    const live = job.live.filter(t => f - t.f <= job.fps * 0.6), used = new Set(), out = [];
    const pairs = [];
    found.forEach((p, i) => live.forEach(t => {
      const c = centre(p), d = Math.hypot(c[0] - t.c[0] - t.v[0] * (f - t.f), c[1] - t.c[1] - t.v[1] * (f - t.f)) / Math.max(sizeOf(p), t.s);
      if (d < 1.1 && sizeOf(p) / t.s < 2 && t.s / sizeOf(p) < 2) pairs.push([d, i, t]);
    }));
    pairs.sort((a, b) => a[0] - b[0]);
    const who = [];
    pairs.forEach(([, i, t]) => { if (who[i] === undefined && !used.has(t.id)) { who[i] = t.id; used.add(t.id); } });
    found.forEach((p, i) => {
      if (who[i] === undefined) {
        const look = lookOf(src, p, job.now);
        let best = null, score = 75;
        job.cast.forEach(c => { if (used.has(c.id)) return; const d = apart(look.sig, c.sig); if (d < score) { score = d; best = c; } });
        if (!best) { best = Object.assign({ id: job.cast.length, frames: 0 }, look); job.cast.push(best); }
        who[i] = best.id; used.add(best.id);
      }
      const id = who[i], old = job.live.find(t => t.id === id), c = centre(p), gap = old ? f - old.f : 0;
      const v = old && gap > 0 && gap <= 3 ? [(c[0] - old.c[0]) / gap, (c[1] - old.c[1]) / gap] : [0, 0];
      if (old) Object.assign(old, { c, v, s: sizeOf(p), f }); else job.live.push({ id, c, v, s: sizeOf(p), f });
      const c2 = job.cast[id];
      c2.frames++;
      const lean = measure(c2, p, job.now) || {}, was = (job.live.find(t => t.id === id) || {}).lean || {}; ['chest', 'spine', 'hips'].forEach(r => { lean[r] = +((was[r] || 0) * 0.6 + (lean[r] === undefined ? was[r] || 0 : lean[r]) * 0.4).toFixed(4); if (job.photo && lean[r]) lean[r] *= 2.5; }); (job.live.find(t => t.id === id) || {}).lean = lean; p.lean = lean;
      if (!c2.edited && (c2.frames % 5 === 0) && (c2.seen = c2.seen || []).length < 9) {
        c2.seen.push(lookOf(src, p, job.now));
        const median = (list) => hex([1, 3, 5].map(i => list.map(h => parseInt(h.slice(i, i + 2), 16)).sort((a, b) => a - b)[list.length >> 1]));
        const most = (k) => { const n = {}; c2.seen.forEach(l => { n[l[k]] = (n[l[k]] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
        ['skin', 'hair', 'top', 'bottom'].forEach(k => { c2[k] = median(c2.seen.map(l => l[k])); });
        ['kind', 'topStyle', 'bottomStyle', 'shoes'].forEach(k => { c2[k] = most(k); });
      }
      out.push({ id, p, lean: p.lean });
    });
    return out;
  }

  /* ---------------------------------------------------------------- heads tried on
     One studio head wears every hairstyle and turns through every angle. The rig knows what is hair and what is
     face, so each look is an exact map, ready to be held against the map read from the picture */
  const BN = 210, STAND = (() => { const p = Array.from({ length: 33 }, () => [210, 200, 0, 1, 0, 0]), set = (i, x, y) => { p[i] = [210 + x * 150, 330 + y * 150, 0, 1, x * 0.5, y * 0.5]; }; [[11, 0.42, 0], [12, -0.42, 0], [13, 0.62, 0.6], [14, -0.62, 0.6], [15, 0.66, 1.15], [16, -0.66, 1.15], [19, 0.66, 1.3], [20, -0.66, 1.3], [23, 0.25, 1.05], [24, -0.25, 1.05], [25, 0.26, 1.9], [26, -0.26, 1.9], [27, 0.26, 2.7], [28, -0.26, 2.7], [31, 0.28, 2.8], [32, -0.28, 2.8]].forEach(q => set(...q)); return p; })();
  const STYLES = ['Short', 'Buzz', 'Messy', 'Long', 'Waves', 'Bob', 'Curly', 'Afro', 'Mohawk', 'Balding', 'Slick', 'Pixie', 'Bowl', 'Spiky', 'Pompadour', 'Undercut', 'Dreads', 'Ponytail', 'Bun', 'Pigtails', 'Braids', 'Space buns', 'Puffs'];
  const TURNS = Array.from({ length: 13 }, (_, i) => i * 15 - 90), plainHead = () => ({ id: 'try', kind: 'Man', skin: '#c98f6e', hair: '#2e231c', top: '#40506a', bottom: '#2b3850', topStyle: 'T-shirt', bottomStyle: 'Jeans', shoes: 'Trainers', hairStyle: 'Short' });
  let looks = null;
  function wardrobe() {
    if (looks && looks.length > 300) return looks;
    const fig = figure(plainHead()), t = T(), flat = (color) => new t.MeshBasicMaterial({ color, side: t.DoubleSide }), red = flat(0xff0000), green = flat(0x00ff00), blue = flat(0x0000ff), skin = flat(0x00ff00), hairId = fig.e.parts.items.find(i => i.type === 'hair').id; let hair = null;
    // the neck is not the face: cut from the ear lobe to the chin
    skin.onBeforeCompile = (h) => { h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;'); h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (vAt.y < -0.35 - (vAt.z + 0.05) * 1.08) gl_FragColor = vec4(0.0, 0.0, 1.0, 1.0);'); };
    fig.group.traverse(o => { if (o.isMesh) o.material = blue; });
    onHead(fig).forEach(g => g.traverse(o => { if (!o.isMesh) return; o.material = o.name === 'headSkin' ? skin : green; if (o.userData.part === hairId) { hair = o; o.material = red; } }));
    const st = scene(BN, BN), px = new Uint8Array(BN * BN * 4), gl = st.R.getContext(), k = BN / 420; Object.assign(st.cam, { right: 420, top: 420 }); st.cam.updateProjectionMatrix();
    const caps = new Map(), shoot = (style, yaw, pitch) => {
      pose(fig, STAND.map(q => q.slice()), null, 420, null, { yaw, pitch, x: 210, y: 205, wide: 96 });
      st.s.add(fig.group); st.R.render(st.s, st.cam); gl.readPixels(0, 0, BN, BN, gl.RGBA, gl.UNSIGNED_BYTE, px); st.s.remove(fig.group);
      const a = new Uint8Array(BN * BN); for (let j = 0; j < BN; j++) for (let i = 0; i < BN; i++) { const q = ((BN - 1 - j) * BN + i) * 4; if (px[q + 3] > 127) a[j * BN + i] = px[q] > 127 ? 1 : px[q + 1] > 127 ? 3 : 4; }
      // cropped hair reads as one dark cap, not as the scalp between the hairs
      if (style === 'Short') caps.set(yaw + '|' + pitch, a.slice());
      if (style === 'Buzz') { const cap = caps.get(yaw + '|' + pitch); for (let i = 0; i < a.length; i++) if (a[i] === 3 && cap[i] === 1) a[i] = 1; }
      const m = shrink(a, BN, BN, null); if (!m) return;
      looks.push({ style, yaw, pitch, g: m.g, ex: (210 * k - m.x) / m.size, ey: (205 * k - m.y) / m.size, wide: 96 * k / m.size });
    };
    looks = [];
    ['', ...STYLES].forEach(style => {
      if (style) { pose(fig, STAND.map(q => q.slice()), null, 420, null, { yaw: 0, pitch: 0, x: 210, y: 205, wide: 96 }); const geo = api.hair(fig.e, style); if (!geo) return; hair.geometry.dispose(); hair.geometry = geo; }
      hair.visible = !!style;
      TURNS.forEach(yaw => (['Short', 'Bob', 'Buzz'].includes(style) ? [0, -20, 20] : [0]).forEach(pitch => shoot(style, yaw, pitch)));
    });
    drop(fig); [red, green, blue, skin].forEach(m => m.dispose());
    put('looks|3', looks).catch(() => {});
    return looks;
  }
  // Which way a head points when no face can be read on it
  function turnOf(map, least = 0) {
    const score = new Map(); let best = null;
    wardrobe().forEach(t => { if (Math.abs(t.yaw) < least) return; const m = alike(map.g, t.g, 0.6, 2); score.set(t, m[0]); if (!best || m[0] > best.m[0]) best = { t, m }; });
    if (!best || best.m[0] < 0.45) return null;
    // between two angles, by how well each neighbour fits
    const near = (d) => { const t = looks.find(q => q.style === best.t.style && q.pitch === best.t.pitch && q.yaw === best.t.yaw + d); return t && score.has(t) ? score.get(t) : best.m[0] - 0.1; }, l = near(-15), r = near(15), bend = 2 * best.m[0] - l - r;
    return Object.assign({ score: +best.m[0].toFixed(3) }, settle(map, best.t, best.m), { yaw: Math.round(best.t.yaw + (bend > 1e-4 ? clamp((r - l) / (2 * bend), -0.5, 0.5) * 15 : 0)) });
  }
  const settle = (map, t, m) => { const s = map.size * m[3], c = [map.x + m[1] / HG * map.size, map.y + m[2] / HG * map.size]; return { yaw: t.yaw, pitch: t.pitch, x: +(c[0] + t.ex * s).toFixed(1), y: +(c[1] + t.ey * s).toFixed(1), wide: +(t.wide * s).toFixed(1) }; };
  // Every hairstyle in the studio is held against the head at the angle seen, and the nearest shape is kept
  const ragged = (g) => { let n = 0, e = 0; for (let i = HG + 1; i < g.length - HG; i++) if (g[i] === 1) { n++; e += (g[i - 1] !== 1) + (g[i + 1] !== 1) + (g[i - HG] !== 1) + (g[i + HG] !== 1); } return n ? e / Math.sqrt(n) : 0; };
  const RARE = { 'Space buns': 0.05, Pigtails: 0.05, Puffs: 0.05, Braids: 0.03, Mohawk: 0.03, Dreads: 0.03, Bun: 0.02, Ponytail: 0.02, Bowl: 0.03, Pompadour: 0.01 };
  function barber(c) {
    if (c.head && c.hat && c.hatStyle === undefined) milliner(c);
    if (!c.head || c.hairStyle !== undefined) return;
    if (c.hat) { c.hairStyle = 'Short'; const b = (c.faces || []).map(q => q.brow).filter(Boolean)[0]; if (b && !c.edited) c.hair = hex(b.map(v => v * 0.7)); return; }
    const yaw = TURNS.slice().sort((a, b) => Math.abs(a - c.head.yaw) - Math.abs(b - c.head.yaw))[0], bald = c.head.g.filter(v => v === 1).length < 25;
    const rough = ragged(c.head.g), tries = wardrobe().filter(t => !t.pitch && t.yaw === yaw && (bald ? ['', 'Balding', 'Buzz'].includes(t.style) : t.style)).map(t => [t.style, +(alike(c.head.g, t.g, 1.6)[0] - (RARE[t.style] || 0) - 0.02 * Math.min(3, Math.abs(ragged(t.g) - rough))).toFixed(3)]).sort((a, b) => b[1] - a[1]);
    c.hairStyle = tries.length ? tries[0][0] : 'Short'; c.tries = tries.slice(0, 5);
    if (!c.edited && !c.beard && ['Long', 'Waves', 'Pigtails', 'Braids'].includes(c.hairStyle)) c.kind = 'Woman';
  }
  // Hats are tried on the same way, at the angle seen
  const HATS = ['Knit cap', 'Cap', 'Backwards cap', 'Bucket', 'Fedora', 'Cowboy', 'Beret', 'Hard hat', 'Top hat', 'Bandana', 'Santa'], racks = new Map();
  function milliner(c) {
    const yaw = TURNS.slice().sort((a, b) => Math.abs(a - c.head.yaw) - Math.abs(b - c.head.yaw))[0];
    if (!racks.has(yaw)) racks.set(yaw, HATS.map(style => {
      const fig = figure(Object.assign(plainHead(), { id: 'hat', hat: '#30343c', hatStyle: style })), t = T(), flat = (color) => new t.MeshBasicMaterial({ color, side: t.DoubleSide }), red = flat(0xff0000), green = flat(0x00ff00), blue = flat(0x0000ff);
      fig.group.traverse(o => { if (o.isMesh) o.material = blue; }); onHead(fig).forEach(g => g.traverse(o => { if (o.isMesh) o.material = /^hat|^hair/.test(o.userData.part || '') || fig.e.parts.items.some(i => i.type === 'hair' && i.id === o.userData.part) ? red : green; }));
      const st = scene(BN, BN), px = new Uint8Array(BN * BN * 4), gl = st.R.getContext(), a = new Uint8Array(BN * BN); Object.assign(st.cam, { right: 420, top: 420 }); st.cam.updateProjectionMatrix(); pose(fig, STAND.map(q => q.slice()), null, 420, null, { yaw, pitch: 0, x: 210, y: 205, wide: 96 });
      st.s.add(fig.group); st.R.render(st.s, st.cam); gl.readPixels(0, 0, BN, BN, gl.RGBA, gl.UNSIGNED_BYTE, px); st.s.remove(fig.group); drop(fig); [red, green, blue].forEach(m => m.dispose());
      for (let j = 0; j < BN; j++) for (let i = 0; i < BN; i++) { const q = ((BN - 1 - j) * BN + i) * 4; if (px[q + 3] > 127) a[j * BN + i] = px[q] > 127 ? 1 : px[q + 1] > 127 && j < 150 ? 3 : 4; }
      const m = shrink(a, BN, BN, null); return m && { style, g: m.g };
    }).filter(Boolean));
    c.hatTries = racks.get(yaw).map(t => [t.style, +(alike(c.head.g, t.g, 1.6)[0] + (t.style === 'Knit cap' ? 0.03 : 0)).toFixed(3)]).sort((a, b) => b[1] - a[1]); c.hatStyle = c.hatTries[0][0];
  }
  // The clearest look at each head is remembered for the hair and beard
  function remember(c, map, yaw, pitch) {
    if (!c || !map) return;
    (c.darks = c.darks || []).length < 40 && c.darks.push(map.dark);
    (c.hats = c.hats || []).length < 41 && c.hats.push(map.hat); const worn = c.hats.filter(Boolean); c.hat = worn.length > c.hats.length / 2 ? worn[worn.length >> 1] : '';
    if (!c.head || (map.size > c.head.size * 1.15 && !!map.hat === !!c.hat)) c.head = { g: map.g, size: map.size, yaw, pitch };
    const d = c.darks.slice().sort((a, b) => a - b)[c.darks.length >> 1];
    if (!c.edited) c.beard = d > 0.6 ? 'Short beard' : d > 0.46 ? 'Stubble' : '';
  }

  /* ---------------------------------------------------------------- a head moulded to one person
     The studio head is drawn, read by the same reader as the real face, and bent until both read the same. Their own
     skin, brows and beard, redrawn as animation, are laid over it, so all of it moves with the rig */
  const RIM = 420, RING = [[33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7], [263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249]], INNER = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
  const frameOf = (P) => { const less = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); }, X = unit(less(P[454], P[234])), y0 = less(P[152], P[10]), k = dot(y0, X), Y = unit(y0.map((v, i) => v - X[i] * k)), Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]]; return { X, Y, Z, tall: dot(y0, Y) || 1, o: P[168] }; };
  // One head, straight on, on a plain ground: the picture, and the way back from it to the head's own space
  function sitting(fig, face, size = 512) {
    const t = T(), st = scene(size, size), k = size / RIM, p = STAND.map(q => q.slice());
    pose(fig, p, face || null, RIM, null, { yaw: 0, pitch: 0, x: 210, y: 215, wide: 170 });
    Object.assign(st.cam, { right: RIM, top: RIM }); st.cam.updateProjectionMatrix(); st.sky.color.set('#ffffff'); st.key.color.set('#ffffff'); st.sky.intensity = 2.9; st.key.intensity = 2.1;
    fig.paint.on.value = 0; st.s.add(fig.group); st.R.setClearColor(0xb8c0c8, 1); st.R.clear(); st.R.render(st.s, st.cam); st.R.setClearColor(0, 0); st.s.remove(fig.group);
    const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(st.R.domElement, 0, 0);
    const skin = fig.e.headRig.group.getObjectByName('headSkin'), back = skin.matrixWorld.clone().invert();
    return { c, back: (x, y, z) => new t.Vector3(x / k, RIM - y / k, z).applyMatrix4(back), one: 1 / k / new t.Vector3().setFromMatrixScale(skin.matrixWorld).x };
  }
  function pointsOn(c) { const r = models.face.detect(c), l = r.faceLandmarks && r.faceLandmarks[0]; return l ? irises(c, l.map(q => [q.x * c.width, q.y * c.height, q.z * c.width])) : null; }
  // Weights for the soft pull, one solve for all three directions
  function pull(at, want, r, ease) {
    const n = at.length / 3, A = new Float64Array(n * n), B = Float64Array.from(want);
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { const d = Math.hypot(at[i * 3] - at[j * 3], at[i * 3 + 1] - at[j * 3 + 1], at[i * 3 + 2] - at[j * 3 + 2]) / r, e = Math.max(0, 1 - d); A[i * n + j] = e * e * e * e * (4 * d + 1) + (i === j ? ease : 0); }
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = A[i * n + j]; for (let k = 0; k < j; k++) s -= A[i * n + k] * A[j * n + k]; A[i * n + j] = i === j ? Math.sqrt(Math.max(1e-9, s)) : s / A[j * n + j]; }
    for (let q = 0; q < 3; q++) { for (let i = 0; i < n; i++) { let s = B[i * 3 + q]; for (let k = 0; k < i; k++) s -= A[i * n + k] * B[k * 3 + q]; B[i * 3 + q] = s / A[i * n + i]; } for (let i = n - 1; i >= 0; i--) { let s = B[i * 3 + q]; for (let k = i + 1; k < n; k++) s -= A[k * n + i] * B[k * 3 + q]; B[i * 3 + q] = s / A[i * n + i]; } }
    return B;
  }
  const SOFT = 0.9;
  function mould(c, rounds = 4) {
    if (!c.mug || c.moulded === c.mug.good) return;
    const L = c.mug.l, W = Array.from({ length: 478 }, (_, i) => [L[i * 3], L[i * 3 + 1], L[i * 3 + 2]]), F = frameOf(W), want = straight(W.map(q => ({ x: q[0], y: q[1], z: q[2] })), 1, 1), open = (P, e) => { const a = RING[e], w = Math.hypot(P[a[0]][0] - P[a[8]][0], P[a[0]][1] - P[a[8]][1]); return [4, 3, 5].reduce((t, i) => t + Math.hypot(P[a[i]][0] - P[a[16 - i]][0], P[a[i]][1] - P[a[16 - i]][1]), 0) / 3 / w; };
    c.bend = null; c.eyeAt = null; c.lids = null; c.match = []; const hat = c.hat; c.hat = '';
    { const cv = document.createElement('canvas'); cv.width = c.mug.w; cv.height = c.mug.h; const g = cv.getContext('2d'), im = g.createImageData(cv.width, cv.height); im.data.set(c.mug.d); g.putImageData(im, 0, 0); const q = [223, 27, 222, 443, 257, 442, 224, 444].map(i => colourAt(cv, W[i][0], W[i][1], cv.width * 0.006)).filter(Boolean).sort((a, b) => lum(a) - lum(b)); if (q.length) c.lidTone = hex(q[Math.floor(q.length * 0.7)].map(v => v * 0.92)); }
    let base = null, best = null, sum = new Float64Array(468 * 3), go = 1; const hair = c.hairStyle; if (hat) c.hairStyle = '';
    for (let n = 0; n <= rounds; n++) {
      const fig = figure(c), shot = sitting(fig, null), P = pointsOn(shot.c); if (!P) break;
      const G = frameOf(P), now = straight(P.map(q => ({ x: q[0], y: q[1], z: q[2] })), 1, 1), tall = G.tall * shot.one, off = want.slice(0, 468).reduce((t, q, i) => t + Math.hypot(q[0] - now[i][0], q[1] - now[i][1]), 0) / 468;
      c.match.push(+(off * 100).toFixed(2));
      const A = fig.e.headRig.S.pos, N = fig.e.headRig.S.info.length;
      // a try that made things worse is dropped, and the next one goes half as far from the best so far
      if (best && off >= best.off) { go *= 0.5; const b = best.next; if (n === rounds) break; sum = best.sum.map((v, i) => v + b.step[i] * go); c.bend = { at: Array.from(base, v => +v.toFixed(4)), w: Array.from(pull(base, sum, SOFT, 0.04), v => +v.toFixed(4)), r: SOFT }; continue; }
      best = { off, sum: sum.slice(), bend: c.bend };
      if (n === rounds) break;
      const deep = (x, y) => { let z = -9, b = 1e9; for (let i = 0; i < N; i++) { const o = i * 3, d = Math.hypot(A[o] - x, A[o + 1] - y); if (d < 0.05 && A[o + 2] > z) z = A[o + 2]; if (z < -8 && d < b) { b = d; best.z = A[o + 2]; } } return z < -8 ? best.z : z; };
      // the first look settles how their measurements map onto this head; eyes are placed from them directly
      if (!base) {
        const o = shot.back(P[168][0], P[168][1], 0), L = (i) => [o.x + want[i][0] * tall, o.y + want[i][1] * tall], a = L(454), b = L(234), r4 = (l) => l.map(v => +v.toFixed(4));
        c.fit = { wide: +Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(4), mid: r4([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), o: r4([o.x, o.y]), tall: +tall.toFixed(4) };
        const eyes = [1, 0].map(e => { const q = RING[e], out = L(q[0]), inn = L(q[8]), w = Math.hypot(out[0] - inn[0], out[1] - inn[1]), x = (out[0] + inn[0]) / 2, y = (out[1] + inn[1]) / 2, up = [3, 4, 5].reduce((t, k) => t + L(q[k])[1], 0) / 3 - y, low = y - [11, 12, 13].reduce((t, k) => t + L(q[k])[1], 0) / 3, i = e ? 474 : 469, ring = Math.hypot(want[i][0] - want[i + 2][0], want[i][1] - want[i + 2][1]) * tall; return { at: r4([x, y, w / (2 * 1.09 * 0.225), Math.atan2(out[1] - inn[1], Math.abs(out[0] - inn[0])) * 57.3]), up: Math.asin(clamp(up / w * 2, 0.08, 0.9)) + 0.08, low: Math.asin(clamp(low / w * 2, 0.05, 0.85)) + 0.04, iris: ring / w }; });
        c.eyeAt = eyes.map(q => q.at); c.lids = r4([(eyes[0].up + eyes[1].up) / 2, (eyes[0].low + eyes[1].low) / 2]); c.irisSize = +clamp((eyes[0].iris + eyes[1].iris) / 2 * 2.3, 0.6, 1.5).toFixed(2);
      }
      // where each point sits on the head before any bending
      if (!base) { base = new Float64Array(468 * 3); for (let i = 0; i < 468; i++) { const q = shot.back(P[i][0], P[i][1], 0); base[i * 3] = q.x; base[i * 3 + 1] = q.y; base[i * 3 + 2] = deep(q.x, q.y); } }
      const step = new Float64Array(468 * 3); for (let i = 0; i < 468; i++) for (let k = 0; k < 3; k++) { step[i * 3 + k] = (want[i][k] - now[i][k]) * tall * (k === 2 ? 0.5 : 1); sum[i * 3 + k] += step[i * 3 + k]; } go = 1;
      const w = pull(base, sum, SOFT, 0.04), r4 = (a) => Array.from(a, v => +v.toFixed(4));
      c.bend = { at: r4(base), w: r4(w), r: SOFT };
      best.next = { step };
    }
    c.hat = hat; c.hairStyle = hair;
    if (best) { c.bend = best.bend; c.close = +(best.off * 100).toFixed(2); }
    if (c.hat && c.fit) hemOf(c, F);
    c.moulded = c.mug.good;
  }
  // Where the edge of a cap runs, in front and beside the face, in the head's own space
  function hemOf(c, F) {
    const { w, h, d } = c.mug, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h); im.data.set(d); g.putImageData(im, 0, 0);
    const m = label(cv, 0, 0, w, h, w), rows = Array.from({ length: 10 }, () => []), wide = 0.6, up = (x, y) => c.fit.o[1] - ((x - F.o[0]) * F.Y[0] + (y - F.o[1]) * F.Y[1]) / F.tall * c.fit.tall, out = (x, y) => ((x - F.o[0]) * F.X[0] + (y - F.o[1]) * F.X[1]) / F.tall;
    for (let i = 0; i < m.w; i += 2) { let last = -1; for (let j = 0; j < m.h; j++) if (m.a[j * m.w + i] === 5) last = j; if (last < 0) continue; const x = (i + 0.5) / m.k, y = (last + 0.5) / m.k, o = Math.abs(out(x, y)), k = Math.round(o / wide * 9); if (k < 10) rows[k].push(up(x, y)); }
    const mid = (l) => l.sort((a, b) => a - b)[l.length >> 1], edge = rows.map(l => l.length > 1 ? mid(l) : null); if (edge[0] === null || edge.filter(v => v !== null).length < 6) return;
    // and how far out the cap stands beside the face
    const outs = []; for (let j = 0; j < m.h; j++) { let far = 0; for (let i = 1; i < m.w - 1; i++) if (m.a[j * m.w + i] === 5) { const x = (i + 0.5) / m.k, y = (j + 0.5) / m.k, u = up(x, y); if (u < c.fit.o[1] + 0.05 && u > c.fit.o[1] - 0.45 * c.fit.tall) far = Math.max(far, Math.abs(out(x, y))); } if (far > 0.4) outs.push(far); }
    c.hemW = outs.length > 3 ? +(mid(outs) * c.fit.tall / 1.1).toFixed(3) : +(c.fit.wide * 0.52).toFixed(3);
    // the edge only ever drops on its way back
    for (let i = 1; i < 10; i++) edge[i] = edge[i] === null ? edge[i - 1] : Math.min(edge[i], edge[i - 1]);
    const soft = edge.map((v, i) => (edge[Math.max(0, i - 1)] + 2 * v + edge[Math.min(9, i + 1)]) / 4); soft[9] = edge[9];
    c.hem = soft.map(v => +v.toFixed(3)); c.hemX = +(wide * c.fit.tall).toFixed(3);
    // nothing with a brim comes down over the ears
    if (!c.edited && c.hem[9] < c.hem[0] - 0.5) c.hatStyle = 'Knit cap';
  }
  // How wide this head's lips part for each step of the jaw, on the same scale as the real ones
  function jawOf(fig, c) {
    // seen from the front: what is not lip or skin between nose and chin is open mouth
    const e = fig.e, out = [], rest = fig.rested, red = new (T().MeshBasicMaterial)({ color: 0xff0000, side: T().DoubleSide }), was = []; fig.rested = null; fig.test.value = 1;
    e.headRig.group.traverse(o => { if (o.isMesh && o.name !== 'headSkin') { was.push([o, o.material]); o.material = red; } });
    const size = 360, x0 = c.fit.o[0], top = c.fit.o[1] - 0.42 * c.fit.tall, end = c.fit.o[1] - 0.85 * c.fit.tall;
    for (let m = 0; m <= 100; m += 10) {
      const s = sitting(fig, { mouth: m }, size), d = s.c.getContext('2d').getImageData(0, 0, size, size).data, o = s.back(0, 0, 0), a = s.back(1, 1, 0), X = Math.round((x0 - o.x) / (a.x - o.x)), y0 = Math.round((top - o.y) / (a.y - o.y)), y1 = Math.min(size, Math.round((end - o.y) / (a.y - o.y))), half = Math.max(1, Math.round(0.05 * c.fit.tall / s.one)); let n = 0;
      for (let x = X - half; x <= X + half; x++) for (let y = Math.max(0, y0); y < y1; y++) { const i = (y * size + x) * 4; if (d[i] > d[i + 1]) n++; }
      out.push(n / (2 * half + 1) * s.one / c.fit.tall);
    }
    was.forEach(([o, m]) => { o.material = m; }); red.dispose(); fig.test.value = 0; fig.rested = rest;
    const z = out[0]; let up = 0; return out.map((v, i) => { up = Math.max(up, v - z); return up + i * 1e-5; });
  }
  // What the face reader says about this head for known settings, so real readings can be turned back into settings
  function readBack(fig, c) {
    const rest = fig.rested, lids = c.lids ? { L: c.lids, R: c.lids } : null; fig.rested = null;
    const look = (v) => { const P = pointsOn(sitting(fig, { lids, ...v }, 640).c); return P && spans(P); }, zero = look({}), out = { gap: [], g: {} };
    if (zero) {
      let up = 0; [0, 10, 20, 35, 55, 80].forEach(m => { const q = m ? look({ mouth: m }) : zero; if (q) { up = Math.max(up + 0.5, q.gap); out.gap.push([up, m]); } });
      [['x', 50], ['y', 45]].forEach(([k, d]) => { const a = look({ ['look' + k]: -d }), b = look({ ['look' + k]: d }); ['L', 'R'].forEach(s => { const n = 'g' + k + s, slope = a && b ? (b[n] - a[n]) / (2 * d) : 0; if (slope > 0.3) out.g[n] = [slope, (a[n] + b[n] + zero[n]) / 3]; }); });
    }
    fig.rested = rest; return out;
  }
  const inside = (poly, x, y) => { let on = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if ((poly[i][1] > y) !== (poly[j][1] > y) && x < (poly[j][0] - poly[i][0]) * (y - poly[i][1]) / (poly[j][1] - poly[i][1]) + poly[i][0]) on = !on; return on; };
  // Their own skin as a picture to lay on the head: eyes and open mouth taken out, the rest grown past the edges
  function skinOf(c) {
    const { w, h, d, l } = c.mug, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }), img = g.createImageData(w, h); img.data.set(d); g.putImageData(img, 0, 0);
    const m = label(cv, 0, 0, w, h, w), P = (i) => [l[i * 3], l[i * 3 + 1]], big = (ids, k, up) => { const q = ids.map(P), x = q.reduce((t, v) => t + v[0], 0) / q.length, y = q.reduce((t, v) => t + v[1], 0) / q.length; return q.map(v => [x + (v[0] - x) * k, y + (v[1] - y) * (k + up)]); };
    const out = [big(RING[0], 1.12, 0.35), big(RING[1], 1.12, 0.35), big(INNER, 1, 0)], rgb = new Float32Array(w * h * 3), know = new Uint8Array(w * h), px = g.getImageData(0, 0, w, h), e = Math.max(2, Math.round(w / 110)), on = (x, y) => m.a[Math.min(m.h - 1, Math.floor(y * m.h / h)) * m.w + Math.min(m.w - 1, Math.floor(x * m.w / w))] === 3, tones = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x < e || y < e || x >= w - e || y >= h - e || !on(x, y) || !on(x - e, y) || !on(x + e, y) || !on(x, y - e) || !on(x, y + e) || out.some(q => inside(q, x, y))) continue; know[i] = 1; for (let k = 0; k < 3; k++) rgb[i * 3 + k] = px.data[i * 4 + k]; }
    [50, 280, 151, 205, 425, 101, 330].forEach(i => { const q = colourAt(cv, ...P(i), w * 0.012); if (q) tones.push(q); }); tones.sort((a, b) => lum(a) - lum(b));
    grown(rgb, know, w, h); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) px.data[i * 4 + k] = rgb[i * 3 + k]; px.data[i * 4 + 3] = 255; } g.putImageData(px, 0, 0);
    animated(g, w / 190);
    const t = new (T().CanvasTexture)(cv); t.colorSpace = T().SRGBColorSpace; t.flipY = false; t.generateMipmaps = true; t.minFilter = T().LinearMipmapLinearFilter; t.anisotropy = 8;
    return { t, tone: tones[tones.length >> 1] || [190, 140, 110], cv };
  }
  function dressFace(fig, c) {
    const h = fig.e.headRig, t = T(), mesh = h.group.getObjectByName('headSkin'), n = h.S.info.length, all = mesh.geometry.attributes.position.count, A = h.S.pos, uv = new Float32Array(all * 3).fill(-1), { w, h: H, l } = c.mug, F = frameOf(Array.from({ length: 478 }, (_, i) => [l[i * 3], l[i * 3 + 1], l[i * 3 + 2]])), s = F.tall / c.fit.tall;
    const N = mesh.geometry.attributes.normal.array; let top = -9; for (let i = 0; i < n; i++) if (Math.hypot(A[i * 3] - c.fit.o[0], A[i * 3 + 1] - c.fit.o[1]) < 0.06) top = Math.max(top, A[i * 3 + 2]);
    for (let i = 0; i < n; i++) { const o = i * 3, x = (A[o] - c.fit.o[0]) * s, y = (A[o + 1] - c.fit.o[1]) * s, z = (A[o + 2] - top) * s, f = [0, 1].map(k => F.o[k] + F.X[k] * x - F.Y[k] * y - F.Z[k] * z), look = -(F.X[2] * N[o] - F.Y[2] * N[o + 1] - F.Z[2] * N[o + 2]); uv[o] = f[0] / w; uv[o + 1] = f[1] / H; const q = clamp((look + 0.4) / 0.35, 0, 1); uv[o + 2] = q * q * (3 - 2 * q); }
    mesh.geometry.setAttribute('aMug', new t.BufferAttribute(uv, 3));
    const sk = skinOf(c), u = { uTest: fig.test = { value: 0 }, uMug: { value: sk.t }, uTone: { value: new t.Color(...sk.tone.map(v => v / 255)).convertSRGBToLinear() } }, mat = mesh.material, was = mat.onBeforeCompile;
    fig.mug = sk;
    mat.onBeforeCompile = function (sh, r) {
      if (was) was.call(mat, sh, r);
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'attribute vec3 aMug; varying vec3 vMug;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMug = aMug;');
      sh.fragmentShader = 'uniform sampler2D uMug; uniform float uTest; uniform vec3 uTone; varying vec3 vMug; vec3 own; float ownOn;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        own = mix(uTone, texture2D(uMug, vMug.xy).rgb, clamp(vMug.z, 0.0, 1.0)); ownOn = smoothstep(-0.6, -0.1, vMug.z); diffuseColor.rgb = mix(diffuseColor.rgb, own, ownOn);`).replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, own * (0.78 + 0.25 * smoothstep(-0.2, 1.0, normal.z)), ownOn * 0.88);
        #include <opaque_fragment>
        if (uTest > 0.5) gl_FragColor = ownOn > 0.5 ? vec4(0.0, 1.0, 0.0, 1.0) : vec4(1.0, 0.0, 0.0, 1.0);`);
    };
    mat.customProgramCacheKey = () => 'skin|mug'; mat.needsUpdate = true;
    // the lids wear the same skin, laid on where they rest
    fig.group.updateMatrixWorld(true); const back = mesh.matrixWorld.clone().invert(), lid = new t.MeshBasicMaterial({ map: sk.t, color: new t.Color(0.96, 0.96, 0.96), side: t.DoubleSide }), v = new t.Vector3();
    onHead(fig).forEach(g => g.traverse(o => { if (!o.isMesh || o.name !== 'lidSkin') return; const P = o.geometry.attributes.position, q = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).applyMatrix4(back); const x = (v.x - c.fit.o[0]) * s, y = (v.y - c.fit.o[1]) * s, z = (v.z - top) * s; q[i * 2] = (F.o[0] + F.X[0] * x - F.Y[0] * y - F.Z[0] * z) / w; q[i * 2 + 1] = (F.o[1] + F.X[1] * x - F.Y[1] * y - F.Z[1] * z) / H; } o.geometry.setAttribute('uv', new t.BufferAttribute(q, 2)); o.material = lid; }));
  }

  /* ---------------------------------------------------------------- the characters */
  const figures = new Map();
  const MAIN = ['hips', 'spine', 'chest', 'neck', 'head', 'LArm', 'LFore', 'LHand', 'RArm', 'RFore', 'RHand', 'LThigh', 'LShin', 'LFoot', 'RThigh', 'RShin', 'RFoot'];
  const rich = (h) => { const c = new (T().Color)(h), o = {}; c.getHSL(o); c.setHSL(o.h, clamp(o.s * 1.7, 0, 0.95), clamp(o.l * 0.8, 0.08, 0.45)); return '#' + c.getHexString(); };
  function figure(c) {
    const key = JSON.stringify([c.kind, c.skin, c.hair, c.top, c.bottom, c.topStyle, c.bottomStyle, c.shoes, c.shape || 0, c.iris || 0, c.lip || 0, c.beard || 0, (c.faces || []).map(q => q.good), c.glasses || 0, c.hat ? [c.hat, c.hatStyle, c.hem || 0] : 0, c.lidTone || 0, c.white || 0, c.irisSize || 0, c.hairStyle === undefined ? 0 : c.hairStyle, c.mug ? [c.mug.good, c.eyeAt || 0, c.lids || 0, c.bend ? c.bend.w.slice(0, 9) : 0, c.match ? c.match.length : 0] : 0]);
    const have = figures.get(c.id);
    if (have && have.key === key) return have;
    if (have) drop(have);
    const e = api.spawn(c.kind, (e) => {
      Object.assign(e.head, c.shape || {}); if (c.faces && c.faces.length) { const m = sliders(c.faces); Object.keys(m).forEach(k => { e.head[k] = m[k]; }); } e.head.skin = c.skin; if (c.lip) e.head.lip = c.lip; if (c.mug) { e.head.fuzz = 0; if (c.bend) e.head.bend = c.bend; if (c.eyeAt) { e.head.eyeAt = c.eyeAt; } } e.headFor = null;
      e.parts.items = e.parts.items.filter(i => i.type !== 'beard' && i.type !== 'tash');
      e.parts.items = e.parts.items.filter(i => i.type !== 'glasses');
      if (c.glasses) e.parts.items.push({ id: 'specs' + c.id, type: 'glasses', style: c.glasses, color: '#20242b', x: 0, y: 0.09, size: 0.95, gap: 1, turn: 0 });
      if (c.hairStyle !== undefined) { const h = e.parts.items.find(i => i.type === 'hair'); if (!c.hairStyle) e.parts.items = e.parts.items.filter(i => i.type !== 'hair'); else if (h) h.style = c.hairStyle; else e.parts.items.push({ id: 'hair' + c.id, type: 'hair', style: c.hairStyle, color: c.hair, x: 0, y: 0, size: 1, gap: 1, turn: 0 }); }
      const drawn = c.mug && !c.edited; if (c.mug) e.parts.items = e.parts.items.filter(i => i.type !== 'brows');
      if (c.beard && !drawn) e.parts.items.push(Object.assign({}, e.parts.items.find(i => i.type === 'hair') || { x: 0, y: 0, size: 1, gap: 1, turn: 0 }, { id: 'beard' + c.id, type: 'beard', style: c.beard, color: c.hair }));
      e.parts.items.forEach(i => { if (i.type === 'hair' || i.type === 'brows') i.color = c.hair; if (i.type === 'eyes') i.color = rich(c.iris || '#5a3b24'); });
      if (c.hat && c.hatStyle) { e.parts.items.push({ id: 'hat' + c.id, type: 'hat', style: c.hatStyle, color: c.hat, x: 0, y: 0, size: 1, gap: 1, turn: 0, ...(c.hem && c.hatStyle === 'Knit cap' ? { hem: c.hem, hemX: c.hemX, hemW: c.hemW } : {}) }); if (c.hem && c.hatStyle === 'Knit cap' && c.hem[9] < 0) e.parts.items = e.parts.items.filter(i => i.type !== 'ears' && i.type !== 'hair'); }
      if (c.mug) { if (c.lidTone) e.head.skin = c.lidTone; e.parts.items.forEach(i => { if (i.type === 'eyes') Object.assign(i, { color: hex([1, 3, 5].map(k => parseInt((c.iris || '#4a3020').slice(k, k + 2), 16) * 0.75)), sclera: c.white ? hex([1, 3, 5].map(k => parseInt(c.white.slice(k, k + 2), 16) * 0.76)) : '#9a9188', calm: true, dart: 0, lidTilt: 0, veins: 0, ...(c.lids ? { lids: c.lids } : {}), irisSize: c.irisSize || 1.2, wet: 0.45, lashLen: c.kind === 'Woman' ? 0.9 : 0.5, lashThick: 0.8 }); }); }
      e.body = Object.assign({}, window.StudioBody.BASE, window.StudioBody.FOR[c.kind] || {}, { chest: c.kind === 'Woman' ? 0.4 : -0.8 }, { top: c.topStyle, bottom: c.bottomStyle, shoes: c.shoes || 'Trainers', topColor: c.top, bottomColor: c.bottom });
    });
    if (!e || !e.bodyRig) throw new Error('The character could not be built. Open the 3D tool once, then try again.');
    const R = e.bodyRig, group = new (T().Group)();
    e.root.position.set(0, 0, 0); e.root.rotation.set(0, 0, 0); e.root.scale.setScalar(1);
    group.add(e.root);
    MAIN.forEach(r => R.by[r].quaternion.identity());
    group.updateMatrixWorld(true);
    const rest = {}, at = {};
    MAIN.forEach(r => { rest[r] = R.by[r].position.clone(); at[r] = R.by[r].getWorldPosition(new (T().Vector3)()); });
    const torso = at.hips.distanceTo(at.LArm.clone().add(at.RArm).multiplyScalar(0.5));
    const box = new (T().Box3)().setFromObject(e.headRig.group.getObjectByName('headSkin') || e.headRig.group);
    const fig = { key, e, R, group, rest, at, torso, headWide: box.max.x - box.min.x || torso * 0.6, headMid: box.getCenter(new (T().Vector3)()).sub(at.head) };
    fig.skullAt = R.by.head.worldToLocal(e.headRig.group.getObjectByName('headSkin').getWorldPosition(new (T().Vector3)())).negate(); fig.rad = thickness(fig); fig.girth = {}; swell(fig); fig.paint = { map: { value: null }, res: { value: new (T().Vector2)(1, 1) }, on: { value: 0 }, skin: { value: new (T().Color)(c.skin) } };
    R.fig.traverse(o => { if (o.isMesh && o.material && !onHead(fig).some(q => q.getObjectById(o.id))) dye(fig, o.material, /^wear/.test(o.name)); });
    if (c.hat) onHead(fig).forEach(g => g.traverse(o => { if (o.isMesh && o.userData.part === 'hat' + c.id) dye(fig, o.material, true); }));
    if (c.mug && c.fit) { fig.fit = c.fit; fig.rested = c.mug.face; fig.lids = c.lids; dressFace(fig, c); fig.jaw = jawOf(fig, c); fig.read = readBack(fig, c);
      [e.headRig.upper, e.headRig.lower].forEach(g => g.traverse(o => { if (o.isMesh && o.material.color && !o.userData.dim) { o.userData.dim = 1; o.material = o.material.clone(); const q = o.material.color; q.setRGB(q.r * 0.34, q.g * 0.27, q.b * 0.22); Object.assign(o.material, { clearcoat: 0, specularIntensity: 0.15, envMapIntensity: 0.2 }); } }));
      e.headRig.lower.children.forEach(o => { o.position.y -= 0.07; }); e.headRig.upper.children.forEach(o => { o.position.y += 0.03; o.position.z -= 0.03; }); }
    figures.set(c.id, fig);
    return fig;
  }
  // The head, and beside it the eyes, brows, hair and beard
  const onHead = (fig) => { const h = fig.e.headRig.group; return [h, ...h.parent.children.filter(o => o !== h && !o.isBone)]; };
  const NEXT = { LArm: 'LFore', LFore: 'LHand', RArm: 'RFore', RFore: 'RHand', LThigh: 'LShin', LShin: 'LFoot', RThigh: 'RShin', RShin: 'RFoot' };
  function thickness(fig) {
    const { R, rest, at } = fig, g = R.mesh.geometry.attributes, pos = R.M.pos, n = pos.length / 3, V = T().Vector3, v = new V(), a = new V(), out = {}, w = (i, b) => { let t = 0; for (let q = 0; q < 4; q++) if (g.skinIndex.array[i * 4 + q] === b) t += g.skinWeight.array[i * 4 + q]; return t; };
    Object.entries(NEXT).forEach(([r, c]) => { const b = R.names.indexOf(r), len = rest[c].length(), O = R.at[r], list = []; a.copy(rest[c]).normalize(); for (let i = 0; i < n; i++) { v.set(pos[i * 3] - O[0], pos[i * 3 + 1] - O[1], pos[i * 3 + 2] - O[2]); const t = v.dot(a); if (Math.abs(t / len - 0.5) > 0.12 || w(i, b) < 0.4) continue; list.push(v.addScaledVector(a, -t).length()); } list.sort((x, y) => x - y); out[r] = (list[Math.floor(list.length * 0.8)] || 0.3) + 0.03; });
    const arms = R.names.map((r, i) => (/Arm|Fore|Hand/.test(r) ? i : -1)).filter(i => i >= 0), top = (R.at.LArm[1]), low = R.at.hips[1];
    [['chest', 0.3], ['spine', 0.68], ['hips', 1]].forEach(([r, t]) => { const y = top + (low - top) * t; let m = 0; for (let i = 0; i < n; i++) if (Math.abs(pos[i * 3 + 1] - y) < 0.12 && arms.every(b => w(i, b) < 0.35)) m = Math.max(m, Math.abs(pos[i * 3])); out[r] = m + 0.05; });
    return out;
  }
  // Thickness lives in the skinning only, so joints stay exactly where they were put
  function swell(fig) {
    const { R, rest } = fig, sk = R.skeleton, plain = Object.getPrototypeOf(sk).update, M4 = T().Matrix4, k = new M4(), m = new M4();
    sk.update = function () {
      plain.call(this);
      this.bones.forEach((b, i) => {
        const r = R.names[i], g = fig.girth[r]; if (!g) return;
        if (NEXT[r]) { const a = rest[NEXT[r]].clone().normalize(), q = 1 - g; k.set(g + q * a.x * a.x, q * a.x * a.y, q * a.x * a.z, 0, q * a.x * a.y, g + q * a.y * a.y, q * a.y * a.z, 0, q * a.x * a.z, q * a.y * a.z, g + q * a.z * a.z, 0, 0, 0, 0, 1); }
        else k.makeScale(g, 1, Math.sqrt(g));
        m.multiplyMatrices(b.matrixWorld, k).multiply(this.boneInverses[i]).toArray(this.boneMatrices, i * 16);
      });
      if (this.boneTexture) this.boneTexture.needsUpdate = true;
    };
  }
  // The real clothes, laid on the body from where the camera stands. Garments never take on skin colour, so everyone stays dressed
  function dye(fig, mat, garment) {
    if (mat.userData.dyed) return; mat.userData.dyed = true;
    const was = mat.onBeforeCompile, key = mat.customProgramCacheKey, u = fig.paint;
    mat.onBeforeCompile = function (sh, r) {
      if (was) was.call(mat, sh, r);
      Object.assign(sh.uniforms, { uDye: u.map, uDyeRes: u.res, uDyeOn: u.on, uDyeSkin: u.skin });
      sh.fragmentShader = 'uniform sampler2D uDye; uniform vec2 uDyeRes; uniform float uDyeOn; uniform vec3 uDyeSkin; vec3 dyed; float dyedOn;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 dy = texture2D(uDye, gl_FragCoord.xy / uDyeRes).rgb; float k = uDyeOn;
          ${garment ? 'vec3 a = dy / (dy.r + dy.g + dy.b + 0.002), b = uDyeSkin / (uDyeSkin.r + uDyeSkin.g + uDyeSkin.b + 0.002); float l = dot(dy, vec3(0.33)) / (dot(uDyeSkin, vec3(0.33)) + 0.001); k *= 1.0 - (1.0 - smoothstep(0.10, 0.17, distance(a, b))) * smoothstep(0.12, 0.3, l) * step(a.b + 0.06, a.r);' : 'k *= 0.92;'}
          diffuseColor.rgb = mix(diffuseColor.rgb, dy, k); dyed = dy; dyedOn = k; }`).replace('#include <opaque_fragment>', `outgoingLight = mix(outgoingLight, dyed * (0.76 + 0.26 * smoothstep(-0.2, 1.0, normal.z)), dyedOn * 0.88);
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => (key ? key.call(mat) : '') + (garment ? '|dyeG' : '|dyeS');
    mat.needsUpdate = true;
  }
  const mid50 = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
  function fitGirth(fig, c) {
    fig.girth = {};
    Object.entries(c.half || {}).forEach(([r, l]) => { if (l.length) fig.girth[r] = clamp(mid50(l) * fig.torso / fig.rad[r], 0.6, 1.8); });
    // a limb never seen clearly takes after the other side
    Object.keys(NEXT).forEach(r => { const o = (r[0] === 'L' ? 'R' : 'L') + r.slice(1), g = fig.girth; if (g[r] === undefined && g[o] !== undefined) g[r] = g[o]; });
    [['LArm', 'LFore'], ['RArm', 'RFore'], ['LThigh', 'LShin'], ['RThigh', 'RShin']].forEach(([a, b]) => { const g = fig.girth; if (g[a] && g[b]) { const m = (g[a] + g[b]) / 2; g[a] = clamp(g[a], m * 0.95, m * 1.05); g[b] = clamp(g[b], m * 0.95, m * 1.05); } });
  }
  function drop(fig) { fig.group.removeFromParent(); window.StudioBody.dispose(fig.R); figures.delete([...figures].find(([, f]) => f === fig)?.[0]); }

  // Puts every joint of the character on the same joint of the person
  function pose(fig, p, face, H, lean, turn) {
    const V = T().Vector3, Q = T().Quaternion, { R, rest, at, group, e } = fig;
    const wide = Math.hypot(p[11][4] - p[23][4], p[11][5] - p[23][5]) || 0.5, px = Math.hypot(p[11][0] - p[23][0], p[11][1] - p[23][1]);
    const ppm = px > 4 && wide > 0.15 ? px / wide : sizeOf(p) / 0.5;
    const P = (i) => new V(p[i][0], H - p[i][1], -p[i][2] * ppm);
    const mid = (a, b) => a.clone().add(b).multiplyScalar(0.5);
    const shL = P(11), shR = P(12), sh = mid(shL, shR);
    let hipL = P(23), hipR = P(24);
    if (p[23][3] < 0.25 && p[24][3] < 0.25) { const w = shL.distanceTo(shR), down = new V(0, -w * 1.45, 0); hipL = sh.clone().add(down).add(new V((shL.x - sh.x) * 0.6, 0, 0)); hipR = sh.clone().add(down).add(new V((shR.x - sh.x) * 0.6, 0, 0)); }
    const hip = mid(hipL, hipR), S = Math.max(1e-3, hip.distanceTo(sh) / fig.torso);
    MAIN.forEach(r => { R.by[r].quaternion.identity(); R.by[r].position.copy(rest[r]); R.by[r].scale.setScalar(1); });
    group.scale.setScalar(S);
    group.updateMatrixWorld(true);
    const pq = (b) => b.parent.getWorldQuaternion(new Q());
    const world = (b, q) => { b.quaternion.copy(pq(b).invert().multiply(q)); b.updateMatrixWorld(true); };
    const place = (r, point) => { const b = R.by[r]; b.parent.updateWorldMatrix(true, false); b.position.copy(b.parent.worldToLocal(point.clone())); b.updateMatrixWorld(true); };
    const basis = (x, up) => { const X = x.clone().normalize(), Z = new V().crossVectors(X, up).normalize(), Y = new V().crossVectors(Z, X); return new Q().setFromRotationMatrix(new (T().Matrix4)().makeBasis(X, Y, Z)); };
    const up = sh.clone().sub(hip);
    const qHips = basis(hipL.clone().sub(hipR), up), qChest = basis(shL.clone().sub(shR), up);
    place('hips', hip); world(R.by.hips, qHips);
    world(R.by.spine, qHips.clone().slerp(qChest, 0.5));
    world(R.by.chest, qChest);
    if (lean) {
      const l = Math.hypot(up.x, up.y) || 1, side = new V(-up.y / l, up.x / l, 0).multiplyScalar(-sizeOf(p)), slip = (r, v) => { const b = R.by[r]; place(r, b.getWorldPosition(new V()).addScaledVector(side, v)); };
      slip('spine', lean.spine || 0); slip('chest', (lean.chest || 0) - (lean.spine || 0));
    }
    // part way only: the character's own shoulders keep the neckline right, and elbows and hands still land exactly
    group.updateMatrixWorld(true);
    place('LArm', R.by.LArm.getWorldPosition(new V()).lerp(shL, TUNE.arm)); place('RArm', R.by.RArm.getWorldPosition(new V()).lerp(shR, TUNE.arm)); place('LThigh', hipL); place('RThigh', hipR);
    // turn a bone so the next joint lies toward its target, then put that joint exactly on it
    const limb = (from, to, target, seen) => {
      const b = R.by[from];
      b.quaternion.identity(); b.updateMatrixWorld(true);
      if (!seen) return;
      const now = rest[to].clone().normalize().applyQuaternion(pq(b)), want = target.clone().sub(b.getWorldPosition(new V())).normalize();
      world(b, new Q().setFromUnitVectors(now, want).multiply(pq(b)));
      place(to, target);
    };
    for (const [s, a, b, c, tip, d, f, g, toe] of [['L', 11, 13, 15, 19, 23, 25, 27, 31], ['R', 12, 14, 16, 20, 24, 26, 28, 32]]) {
      const see = (i) => p[i][3] > 0.3;
      limb(s + 'Arm', s + 'Fore', P(b), see(b));
      limb(s + 'Fore', s + 'Hand', P(c), see(b) && see(c));
      const hand = R.by[s + 'Hand'];
      hand.quaternion.identity(); hand.updateMatrixWorld(true);
      if (see(c) && see(tip)) { const along = at[s + 'Hand'].clone().sub(at[s + 'Fore']).normalize().applyQuaternion(R.by[s + 'Fore'].getWorldQuaternion(new Q())); world(hand, new Q().setFromUnitVectors(along, P(tip).sub(P(c)).multiply(new V(1, 1, 0.35)).normalize()).multiply(pq(hand))); }
      limb(s + 'Thigh', s + 'Shin', P(f), see(f));
      limb(s + 'Shin', s + 'Foot', P(g), see(f) && see(g));
      const foot = R.by[s + 'Foot'];
      foot.quaternion.identity(); foot.updateMatrixWorld(true);
      if (see(g) && see(toe)) { const ahead = P(toe).sub(P(g)); ahead.y = 0; if (ahead.length() > 1) world(foot, basis(new V().crossVectors(new V(0, 1, 0), ahead), new V(0, 1, 0))); }
    }
    // the head faces where their nose and ears say
    const earL = P(7), earR = P(8), nose = P(0);
    if (turn) { const q = new Q().setFromEuler(new (T().Euler)((turn.pitch || 0) / 57.3, turn.yaw / 57.3, (turn.roll || 0) / 57.3, 'YXZ')), c = new V(turn.x, H - turn.y, (P(11).z + P(12).z) / 2 + (fig.fit ? turn.wide * 0.45 : 0)), h = turn.wide / 1.22 / 2; earL.set(h, 0, 0).applyQuaternion(q).add(c); earR.set(-h, 0, 0).applyQuaternion(q).add(c); nose.set(0, 0, h * 1.5).applyQuaternion(q).add(c); }
    const ears = mid(earL, earR), x = earL.clone().sub(earR), z = nose.clone().sub(ears);
    if (x.length() > 2 && z.length() > 2) {
      const X = x.normalize(), Z = z.addScaledVector(X, -z.dot(X)).normalize(), Y = new V().crossVectors(Z, X);
      const q = new Q().setFromRotationMatrix(new (T().Matrix4)().makeBasis(X, Y, Z));
      world(R.by.neck, qChest.clone().slerp(q, 0.4));
      world(R.by.head, q);
      const own = turn && fig.fit, size = clamp(own ? turn.wide / (fig.fit.wide * S) : earL.distanceTo(earR) * 1.22 / (fig.headWide * S), 0.6, 1.9);
      R.by.head.scale.setScalar(size); R.by.head.updateMatrixWorld(true);
      // the head sits where theirs is, and the neck runs up to it
      const seat = ears.clone().sub((own ? new V(fig.fit.mid[0], fig.fit.mid[1], fig.headMid.z + at.head.z).sub(fig.skullAt) : fig.headMid.clone()).multiplyScalar(S * size).applyQuaternion(q));
      const base = R.by.neck.getWorldPosition(new V());
      place('neck', base.lerp(sh.clone().lerp(seat, 0.3), TUNE.neck));
      world(R.by.neck, qChest.clone().slerp(q, 0.4));
      place('head', seat); world(R.by.head, q);
    }
    group.updateMatrixWorld(true);
    R.skeleton.update();
    // a moulded face already wears its owner's resting look, so only the change from it is played
    if (fig.rested && face) { const own = {}; Object.keys(face).forEach(k => { const v = face[k], b = fig.rested[k]; if (/^(gap|lid|span|g[xy][LR]|hi[LR]|lo[LR]|br[LR]|turn|nod|look[xy][LR]|blink[LR]|m_frontL[LR])$/.test(k)) return; own[k] = typeof v !== 'number' || typeof b !== 'number' ? v : ['brow', 'lookx', 'looky', 'smile'].includes(k) ? v - b : v <= b ? 0 : (v - b) / Math.max(0.3, 1 - b / 100); });
      const r = fig.rested; if (face.gap !== undefined && fig.jaw) { const G = fig.read && fig.read.gap, want = Math.max(0, face.gap - (r.gap || 0)) / 1000 * 0.85; let k = 1; while (k < fig.jaw.length - 1 && fig.jaw[k] < want) k++; const a = fig.jaw[k - 1], b = fig.jaw[k]; own.mouth = clamp((k - 1 + (want - a) / Math.max(1e-4, b - a)) * 10, 0, 100); if (G && G.length > 3) { let i = 1; while (i < G.length - 1 && G[i][0] < face.gap) i++; const [p, q] = [G[i - 1], G[i]]; own.mouth = face.gap <= (r.gap || 0) + 3 ? 0 : clamp(p[1] + (q[1] - p[1]) * (face.gap - p[0]) / (q[0] - p[0]), 0, 100); } if (want > 0.012) own.press = 0; own.bare = 0; own.wide = Math.min(own.wide || 0, 60); }
      if (face.hiL !== undefined && r.hiL !== undefined) {
        // the eyeballs turn to where each eye looks; at rest the two are taken to look at the same thing
        const mid = (k) => ((r[k + 'L'] || 0) + (r[k + 'R'] || 0)) / 2, g = (k, s) => { const B = fig.read && fig.read.g[k + s]; return clamp(B ? (face[k + s] - B[1]) / B[0] : face[k + s] - (r[k + s] - mid(k)), -100, 100); }; own.lids = {}; own.blink = 0; own.brow = 0;
        own.lookx = (g('gx', 'L') + g('gx', 'R')) / 2; own.looky = (g('gy', 'L') + g('gy', 'R')) / 2;
        const lift = [];
        ['L', 'R'].forEach(s => {
          own['lookx' + s] = g('gx', s) - own.lookx; own['looky' + s] = g('gy', s) - own.looky; own['blink' + s] = 0;
          // each lid stands where theirs does; a shut eye still reads as about 85, and there the two lids meet
          const rest = Math.max(120, r['hi' + s] + r['lo' + s]), part = clamp((face['hi' + s] + face['lo' + s] - 85) / (rest - 85), 0, 1.15), lo = face['lo' + s] / 1000, hi = part * rest / 1000 - lo;
          own.lids[s] = [Math.asin(clamp(hi * 2, -0.6, 0.95)) + 0.08 * part, Math.asin(clamp(lo * 2, -0.3, 0.9)) + 0.04 * part];
          lift.push(face['br' + s] - r['br' + s]); own['m_frontL' + s] = clamp((face['br' + s] - r['br' + s]) * TUNE.brow, 0, 100);
        });
        const both = (lift[0] + lift[1]) / 2; own.m_frontML = own.m_frontMR = clamp(both * TUNE.brow, 0, 100); own.brow = clamp(both * TUNE.brow, -100, 0); own.expr = 0;
      }
      face = own; }
    Object.assign(e.partV || (e.partV = {}), { mouth: 0, blink: 0, smile: 0, brow: 0, expr: 0, wide: 0, press: 0, tongue: 0, puff: 0, sneer: 0, lookx: 0, looky: 0, lids: null, lookxL: 0, lookxR: 0, lookyL: 0, lookyR: 0, blinkL: 0, blinkR: 0, m_frontLL: 0, m_frontLR: 0, m_frontML: 0, m_frontMR: 0 }, face || {});
    api.shapeFace(e); if (fig.rested) e.headRig.upper.visible = e.headRig.lower.visible = !face || (e.partV.mouth || 0) > 5;
    window.StudioBody.update(R, true);
    return { S, hip };
  }

  const things = new Map();
  function thing(t) {
    const key = t.name + t.colour; let have = things.get(t.id);
    if (have && have.key === key) return have;
    const model = PROPS[t.name][0] === '*' ? simple(PROPS[t.name].slice(1), t.colour) : api.prop(PROPS[t.name], t.colour), turn = new (T().Group)(), group = new (T().Group)();
    model.rotation.y = 0.35; turn.add(model); turn.updateMatrixWorld(true);
    const b = new (T().Box3)().setFromObject(turn), size = b.getSize(new (T().Vector3)()), mid = b.getCenter(new (T().Vector3)());
    turn.position.copy(mid).multiplyScalar(-1); group.add(turn);
    have = { key, group, size }; things.set(t.id, have);
    return have;
  }
  // Stretched to the box the real object filled, so it covers the same place
  function placeThing(fig, box, k, H) {
    const [x, y, w, h] = box.map(v => v * k), sx = w / (fig.size.x || 1), sy = h / (fig.size.y || 1);
    fig.group.scale.set(sx, sy, Math.min(sx, sy)); fig.group.position.set(x + w / 2, H - (y + h / 2), 0);
  }

  /* ---------------------------------------------------------------- drawing */
  let stage = null;
  function scene(W, H) {
    if (!stage) {
      const R = new (T().WebGLRenderer)({ alpha: true, antialias: true, preserveDrawingBuffer: true });
      R.setClearColor(0, 0);
      const s = new (T().Scene)(), sky = new (T().HemisphereLight)(0xffffff, 0x556070, 1.5), key = new (T().DirectionalLight)(0xffffff, 1.4);
      key.position.set(0.4, 0.8, 1); s.add(sky, key);
      stage = { R, s, sky, key, cam: new (T().OrthographicCamera)(0, 1, 1, 0, -50000, 50000) };
    }
    stage.R.setSize(W, H, false);
    Object.assign(stage.cam, { left: 0, right: W, top: H, bottom: 0 }); stage.cam.updateProjectionMatrix();
    return stage;
  }
  // The room's own light colour and strength, so the characters belong in the picture
  function light(st, src, W, H) {
    const g = probe.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, W, H, 0, 0, 8, 8);
    const d = g.getImageData(0, 0, 8, 8).data; let r = 0, gr = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; }
    const n = 64, top = Math.max(r, gr, b) / n || 1, level = clamp((r + gr + b) / (3 * n) / 130 + 0.3, 0.9, 1.2);
    const tint = new (T().Color)(r / n / top, gr / n / top, b / n / top).lerp(new (T().Color)(1, 1, 1), 0.88);
    st.sky.color.copy(tint); st.key.color.copy(tint); st.sky.intensity = 2.9 * level; st.key.intensity = 2.1 * level;
  }
  /* The room, redrawn as animation: small texture is gathered into clean areas of colour, edges stay sharp and get a
     thin line, colours are a little richer. The same picture always gives the same result, so nothing crawls. */
  let easel = null;
  function animated(ctx, fine) {
    const W = ctx.canvas.width, H = ctx.canvas.height;
    if (!easel) {
      const c = document.createElement('canvas'), g = c.getContext('webgl2', { preserveDrawingBuffer: true }); if (!g) return;
      const pr = g.createProgram(), part = (type, src) => { const q = g.createShader(type); g.shaderSource(q, src); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(pr, q); };
      part(g.VERTEX_SHADER, `#version 300 es
        void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0; gl_Position = vec4(p, 0, 1); }`);
      part(g.FRAGMENT_SHADER, `#version 300 es
        precision highp float; uniform sampler2D t; uniform vec2 s; uniform float r; out vec4 o;
        vec3 at(vec2 d) { return texture(t, (gl_FragCoord.xy + d) / s).rgb; }
        float l(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
        void main() {
          vec3 sum = vec3(0); float all = 0.0;
          for (int k = 0; k < 8; k++) {
            float a = float(k) * 0.7853982; mat2 m = mat2(cos(a), sin(a), -sin(a), cos(a)); vec3 c = vec3(0), q = vec3(0); float n = 0.0;
            for (int i = 0; i <= 4; i++) for (int j = -2; j <= 2; j++) { vec2 d = vec2(float(i), float(j) * float(i) * 0.25) * r * 0.25; float w = exp(-dot(d, d) / (r * r) * 1.6); vec3 v = at(m * d); c += v * w; q += v * v * w; n += w; }
            c /= n; q = abs(q / n - c * c); float w = 1.0 / (1e-5 + pow(q.r + q.g + q.b, 4.0) * 4e6 + 1e-3); sum += c * w; all += w;
          }
          vec3 c = sum / all; float e = max(1.0, r * 0.28), gx = l(at(vec2(e, 0))) - l(at(vec2(-e, 0))), gy = l(at(vec2(0, e))) - l(at(vec2(0, -e)));
          float y = l(c), step1 = floor(y * 11.0) / 11.0, f = fract(y * 11.0), band = step1 + smoothstep(0.3, 0.7, f) / 11.0;
          c *= mix(1.0, band / max(y, 0.01), 0.55); c = mix(vec3(l(c)), c, 1.22);
          c *= 1.0 - 0.5 * smoothstep(0.16, 0.45, length(vec2(gx, gy)));
          o = vec4(clamp(c, 0.0, 1.0), 1);
        }`);
      g.linkProgram(pr); g.useProgram(pr); g.bindVertexArray(g.createVertexArray());
      const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b));
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
      easel = { c, g, s: g.getUniformLocation(pr, 's'), r: g.getUniformLocation(pr, 'r') };
    }
    const { c, g } = easel; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    g.viewport(0, 0, W, H); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, ctx.canvas); g.uniform2f(easel.s, W, H); g.uniform1f(easel.r, fine ? Math.max(0.8, Math.min(fine, Math.min(W, H) / 130)) : Math.max(2.5, Math.min(W, H) / 130)); g.drawArrays(g.TRIANGLES, 0, 3);
    ctx.drawImage(c, 0, 0);
  }
  const dress = document.createElement('canvas'); let dressMap = null;
  function clothing(job, src, bits, size) {
    const W = Math.min(1280, job.w), H = Math.max(2, Math.round(W * job.h / job.w)), mw = MW, mh = Math.max(2, Math.round(MW * job.h / job.w)), m = unpack(bits, mw * mh);
    dress.width = W; dress.height = H;
    const g = dress.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, W, H);
    const img = g.getImageData(0, 0, W, H), d = img.data, rgb = new Float32Array(W * H * 3), know = new Uint8Array(W * H);
    let deep = m;
    const near2 = (size || 99) * mw / job.w; for (let pass = 0; pass < (near2 > 14 ? 1 : 0); pass++) { const a = new Uint8Array(mw * mh); for (let y = 1; y < mh - 1; y++) for (let x = 1; x < mw - 1; x++) { const o = y * mw + x; a[o] = deep[o] && deep[o - 1] && deep[o + 1] && deep[o - mw] && deep[o + mw] ? 1 : 0; } deep = a; }
    for (let y = 0; y < H; y++) { const j = Math.min(mh - 2, Math.max(1, Math.floor(y * mh / H))); for (let x = 0; x < W; x++) { const q = Math.min(mw - 2, Math.max(1, Math.floor(x * mw / W))), o = j * mw + q, i = y * W + x; if (deep[o]) { know[i] = 1; for (let c = 0; c < 3; c++) rgb[i * 3 + c] = d[i * 4 + c]; } } }
    grown(rgb, know, W, H);
    for (let i = 0; i < W * H; i++) if (!know[i]) for (let c = 0; c < 3; c++) d[i * 4 + c] = rgb[i * 3 + c];
    g.putImageData(img, 0, 0);
    animated(g, (size || H * 0.2) * W / job.w * 0.045);
    if (dressMap) dressMap.dispose();
    dressMap = new (T().CanvasTexture)(dress); dressMap.colorSpace = T().SRGBColorSpace; dressMap.generateMipmaps = false; dressMap.minFilter = T().LinearFilter;
    return dressMap;
  }
  /* The last fit: every edge of the drawn people is slid onto the nearest edge of the real outline, what still falls
     outside it is trimmed, and a sliver left bare is filled with the redrawn cloth behind it */
  let tailor = null;
  function snap(job, drawn, bits, pins = []) {
    const mw = MW, mh = Math.max(2, Math.round(MW * job.h / job.w)), n = mw * mh, M = unpack(bits, n), W = drawn.width, H = drawn.height;
    if (!tailor) {
      const c = document.createElement('canvas'), small = document.createElement('canvas'), g = c.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true }), pr = g.createProgram(), part = (type, src) => { const q = g.createShader(type); g.shaderSource(q, src); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(pr, q); };
      part(g.VERTEX_SHADER, `#version 300 es
        out vec2 v; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; v = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0, 1); }`);
      part(g.FRAGMENT_SHADER, `#version 300 es
        precision highp float; in vec2 v; uniform sampler2D pic, way, cloth; out vec4 o;
        void main() { vec4 f = texture(way, v); vec4 c = texture(pic, v + f.xy); float a = smoothstep(0.38, 0.62, f.z); vec4 b = vec4(texture(cloth, v).rgb, 1.0), was = texture(cloth, v + f.xy); if (c.a > 0.9) c.rgb = clamp(c.rgb + (b.rgb - was.rgb) * (1.0 - smoothstep(0.18, 0.36, distance(c.rgb, was.rgb))), 0.0, 1.0); o = (c + b * (1.0 - c.a)) * a; }`);
      g.linkProgram(pr); g.useProgram(pr); g.bindVertexArray(g.createVertexArray()); g.getExtension('OES_texture_float_linear');
      const tex = ['pic', 'way', 'cloth'].map((k, i) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b)); g.uniform1i(g.getUniformLocation(pr, k), i); return t; });
      tailor = { c, g, small, tex };
    }
    const { c, g, small } = tailor; small.width = mw; small.height = mh; const s2 = small.getContext('2d', { willReadFrequently: true }); s2.drawImage(drawn, 0, 0, mw, mh); const px = s2.getImageData(0, 0, mw, mh).data, R = new Uint8Array(n); for (let i = 0; i < n; i++) R[i] = px[i * 4 + 3] > 127 ? 1 : 0;
    const blur = (a, r) => { const t = new Float32Array(n), o = new Float32Array(n), w = 2 * r + 1; for (let y = 0; y < mh; y++) { let q = 0; for (let x = -r; x < mw + r; x++) { if (x + r < mw) q += a[y * mw + Math.max(0, x + r)] * (x + r >= 0 ? 1 : 0); if (x - r - 1 >= 0) q -= a[y * mw + x - r - 1]; if (x >= 0 && x < mw) t[y * mw + x] = q / w; } } for (let x = 0; x < mw; x++) { let q = 0; for (let y = -r; y < mh + r; y++) { if (y + r < mh && y + r >= 0) q += t[(y + r) * mw + x]; if (y - r - 1 >= 0) q -= t[(y - r - 1) * mw + x]; if (y >= 0 && y < mh) o[y * mw + x] = q / w; } } return o; };
    const edge = (A) => { const s = blur(A, 2), l = []; for (let y = 1; y < mh - 1; y++) for (let x = 1; x < mw - 1; x++) { const i = y * mw + x; if (!A[i] || (A[i - 1] && A[i + 1] && A[i - mw] && A[i + mw])) continue; if (x < 3 || y < 3 || x > mw - 4 || y > mh - 4) continue; const X = s[i + 1] - s[i - 1], Y = s[i + mw] - s[i - mw], d = Math.hypot(X, Y) || 1; l.push([x, y, X / d, Y / d]); } return l; };
    const a = edge(M), b = edge(R), far = Math.round(mw * 0.075), cell = far, grid = new Map(), vx = new Float32Array(n), vy = new Float32Array(n), vn = new Float32Array(n);
    b.forEach(q => { const k = Math.floor(q[0] / cell) + '|' + Math.floor(q[1] / cell); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(q); });
    a.forEach(q => { const I = Math.floor(q[0] / cell), J = Math.floor(q[1] / cell); let best = null, low = far * 1.5; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) (grid.get((I + i) + '|' + (J + j)) || []).forEach(r => { const turn = q[2] * r[2] + q[3] * r[3]; if (turn < 0.35) return; const d = Math.hypot(r[0] - q[0], r[1] - q[1]) * (1.6 - 0.6 * turn); if (d < low) { low = d; best = r; } }); if (!best) return; const i = q[1] * mw + q[0]; vx[i] = best[0] - q[0]; vy[i] = best[1] - q[1]; vn[i] = 1; });
    // faces are already in place to the point, so they are held still while the rest slides
    const k = mw / job.w; pins.forEach(q => { const a = q.wide * 0.49 * k, b = q.wide * 0.6 * k, X = q.x * k, Y = q.y * k, c = Math.cos((q.roll || 0) / 57.3), s = Math.sin((q.roll || 0) / 57.3); for (let j = Math.max(0, Math.floor(Y - b)); j <= Math.min(mh - 1, Y + b); j++) for (let i = Math.max(0, Math.floor(X - b)); i <= Math.min(mw - 1, X + b); i++) { const u = ((i - X) * c - (j - Y) * s) / a, v = ((i - X) * s + (j - Y) * c) / b; if (u * u + v * v < 1) { const o = j * mw + i; vx[o] = vy[o] = 0; vn[o] = 1; } } });
    const soft = (v) => blur(blur(v, 3), 3), wide = (v) => blur(blur(v, 9), 9), [x1, y1, n1] = [vx, vy, vn].map(soft), [x2, y2, n2] = [vx, vy, vn].map(wide), m = blur(M, 1), f = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const p = Math.min(1, n1[i] / 0.05), q = Math.min(1, n2[i] / 0.03), A = n1[i] > 1e-4 ? p : 0, B = (1 - A) * q; f[i * 4] = ((A ? x1[i] / n1[i] * A : 0) + (n2[i] > 1e-4 ? x2[i] / n2[i] * B : 0)) / mw; f[i * 4 + 1] = ((A ? y1[i] / n1[i] * A : 0) + (n2[i] > 1e-4 ? y2[i] / n2[i] * B : 0)) / mh; f[i * 4 + 2] = m[i]; }
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    g.viewport(0, 0, W, H); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, tailor.tex[0]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, drawn);
    g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, tailor.tex[2]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, dress);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tailor.tex[1]); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, mw, mh, 0, g.RGBA, g.FLOAT, f);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3);
    if (TUNE.score) { let bare = 0, all = 0, hit = 0, any = 0; for (let i = 0; i < n; i++) if (M[i]) { all++; const X = clamp(Math.round(i % mw + f[i * 4] * mw), 0, mw - 1), Y = clamp(Math.round(Math.floor(i / mw) + f[i * 4 + 1] * mh), 0, mh - 1); if (!R[Y * mw + X]) bare++; } for (let i = 0; i < n; i++) { if (M[i] && R[i]) hit++; if (M[i] || R[i]) any++; } TUNE.bare = bare / all; TUNE.before = hit / any; }
    return c;
  }
  function paint(job, ctx, src, frame, er) {
    // hair is chosen first: trying it on borrows the same stage
    (frame.people || []).forEach(o => { const c = job.cast[o.id]; if (c && !c.off) { barber(c); mould(c); figure(c); } });
    const W = ctx.canvas.width, H = ctx.canvas.height, k = W / job.w, st = scene(W, H);
    const people = (frame.people || []).filter(o => job.cast[o.id] && !job.cast[o.id].off && (job.photo || job.next < job.total || job.cast[o.id].frames >= Math.min(job.fps * 0.3, job.total / 4))), props = (frame.things || []).filter(o => job.things[o.id] && !job.things[o.id].off && job.things[o.id].sure > (o.box[2] * o.box[3] > job.w * job.h * 0.03 ? 0.68 : 0.5) && (job.photo || job.next < job.total || job.things[o.id].n > 2));
    ctx.drawImage(src, 0, 0, W, H);
    light(st, src, job.w, job.h);
    erase(job, er || eraser(job), ctx, src, job.keepPeople ? null : frame.mask, props.map(o => o.box));
    if (job.look !== 'filmed') animated(ctx);
    const map = frame.body && people.length ? clothing(job, src, frame.wear || frame.body, Math.min(...people.map(o => sizeOf(o.p)))) : null;
    st.R.clear(); st.R.autoClear = false;
    // big things stand behind people, small ones (in hands, on tables) in front; nearer people over farther
    const list = [];
    props.forEach(o => { const area = o.box[2] * o.box[3] / (job.w * job.h); list.push({ z: area > 0.03 ? -1e6 + o.box[1] + o.box[3] : 1e6 + o.box[1], thing: o }); });
    people.forEach(o => list.push({ z: sizeOf(o.p), person: o }));
    const snug = frame.sure && map && TUNE.snug !== false, lay = (own) => { ctx.drawImage(own && snug ? snap(job, st.R.domElement, frame.body, pins) : st.R.domElement, 0, 0, W, H); st.R.clear(); }, pins = (frame.people || []).map(o => job.cast[o.id] && !job.cast[o.id].off && (o.turn || (o.face && o.face.aim))).filter(q => q && q.wide > 0); let own = null;
    list.sort((a, b) => a.z - b.z).forEach(o => {
      let fig; if (own !== null && own !== !!o.person) lay(own); own = !!o.person;
      if (o.thing) { fig = thing(job.things[o.thing.id]); placeThing(fig, o.thing.box, k, H); }
      else { fig = figure(job.cast[o.person.id]); fitGirth(fig, job.cast[o.person.id]); fig.paint.map.value = map; fig.paint.on.value = map ? TUNE.dye : 0; fig.paint.res.value.set(W, H); pose(fig, o.person.p.map(q => [q[0] * k, q[1] * k, q[2], q[3], q[4], q[5]]), o.person.face, H, o.person.lean, o.person.turn && Object.assign({}, o.person.turn, { x: o.person.turn.x * k, y: o.person.turn.y * k, wide: o.person.turn.wide * k })); }
      st.s.add(fig.group); st.R.clearDepth(); st.R.render(st.s, st.cam); st.s.remove(fig.group);
    });
    if (own !== null) { if (TUNE.score) { TUNE.raw = document.createElement('canvas'); TUNE.raw.width = W; TUNE.raw.height = H; TUNE.raw.getContext('2d').drawImage(own && snug ? snap(job, st.R.domElement, frame.body, pins) : st.R.domElement, 0, 0); } lay(own); }
    st.R.autoClear = true;
    if (TUNE.score && frame.body) {
      const mh = Math.max(2, Math.round(MW * job.h / job.w)), m = unpack(frame.body, MW * mh), c = document.createElement('canvas'); c.width = MW; c.height = mh; const g = c.getContext('2d'); g.drawImage(TUNE.raw || st.R.domElement, 0, 0, MW, mh); const d = g.getImageData(0, 0, MW, mh).data; let both = 0, any = 0;
      for (let i = 0; i < m.length; i++) { const a = m[i], b = d[i * 4 + 3] > 127; if (a && b) both++; if (a || b) any++; }
      TUNE.last = both / any;
      const e = g.createImageData(MW, mh); for (let i = 0; i < m.length; i++) { const a = m[i], b = d[i * 4 + 3] > 127; e.data.set(a && b ? [90, 90, 90, 255] : a ? [255, 40, 40, 255] : b ? [60, 140, 255, 255] : [0, 0, 0, 255], i * 4); } g.putImageData(e, 0, 0); TUNE.map = c;
    }
  }

  /* The animated look: every picture drawn by the trained network, each head squared up on its eyes. gaze remembers the
     last eyes of each person, so someone whose face is missed for a moment does not flick back to a photo */
  const gaze = new Map(), animatedLook = (job) => job.style !== 'models';
  // one picture at a time: a preview still drawing must not run into the video being made
  let queue = Promise.resolve();
  function render(...a) { const p = queue.then(() => renderOne(...a)); queue = p.catch(() => {}); return p; }
  async function renderOne(job, ctx, src, frame, er, live) {
    if (!animatedLook(job)) { paint(job, ctx, src, frame, er); return; }
    if (!live) gaze.clear();
    const heads = [], seen = new Set();
    (frame.people || []).forEach(o => {
      const c = job.cast[o.id], t = o.turn, n = o.p[0], was = gaze.get(o.id), has = t && isFinite(t.ex0); if (!c || c.off || (!has && !was)) return; seen.add(o.id);
      let e = has ? [t.ex0, t.ey0, t.ex1, t.ey1] : was.e.map((v, i) => v + n[i % 2] - was.n[i % 2]);
      if (has && was) { const u = Math.hypot(e[2] - e[0], e[3] - e[1]) || 1; e = e.map((v, i) => { const d = v - was.e[i]; return was.e[i] + d * clamp(0.35 + Math.abs(d) / u * 12, 0.35, 1); }); }
      const part = clamp((was ? was.part : live ? 0.85 : 1) + (has ? 0.15 : -0.1), 0, 1); gaze.set(o.id, { e, n: [n[0], n[1]], part });
      heads.push({ eyes: [[e[0] / job.w, e[1] / job.h], [e[2] / job.w, e[3] / job.h]], iris: c.iris, part, widen: 1 / Math.max(0.55, Math.cos((t && t.yaw || 0) / 57.3)), open: has && lidsOf(c, o.face), rest: c.drawn || (c.drawn = [0, 0]), at: o.at });
    });
    gaze.forEach((v, id) => { if (!seen.has(id)) gaze.delete(id); });
    await window.StudioToon.draw(ctx, src, heads, live, eyesOn);
    const left = (frame.people || []).filter(o => job.cast[o.id] && job.cast[o.id].off); if (left.length && frame.body) asFilmed(job, ctx, src, frame, left);
  }
  // How open each eye is, 1 being this person's own resting look; viewer's left first. A shut eye still reads as about 85
  function lidsOf(c, face) {
    const r = c.mug && c.mug.face; if (!face || !r || r.hiL === undefined || face.hiL === undefined) return null;
    return ['R', 'L'].map(s => clamp((face['hi' + s] + face['lo' + s] - 95) / (Math.max(180, r['hi' + s] + r['lo' + s]) - 95), 0, 1.05));
  }
  function eyesOn(c) {
    const r = models.face.detect(c), l = r.faceLandmarks && r.faceLandmarks[0]; if (!l) return null;
    return { at: l.slice(0, 468).map(p => [p.x * c.width, p.y * c.height]), eyes: RING.map(q => { const X = (i) => l[q[i]].x * c.width, Y = (i) => l[q[i]].y * c.height, m = (a) => a.reduce((t, i) => t + Y(i), 0) / a.length; return { x: (X(0) + X(8)) / 2, w: Math.max(6, Math.abs(X(0) - X(8))), top: m([3, 4, 5]), low: m([11, 12, 13]) }; }) };
  }
  // People left as filmed are put back over the drawing, along their own outline
  function asFilmed(job, ctx, src, frame, left) {
    const mw = MW, mh = Math.max(2, Math.round(MW * job.h / job.w)), rough = { w: mw, h: mh, d: unpack(frame.body, mw * mh) }, m = outline(src, frame.people.map(o => o.p), job.w, job.h, rough), c = document.createElement('canvas'), g = c.getContext('2d'), im = g.createImageData(mw, mh), k = mw / job.w; c.width = mw; c.height = mh;
    const near = (frame.people || []).map(o => ({ off: left.includes(o), p: o.p.filter(q => q[3] > 0.3).map(q => [q[0] * k, q[1] * k]) }));
    for (let i = 0; i < m.length; i++) if (m[i]) { const x = i % mw, y = Math.floor(i / mw); let best = 1e9, off = false; near.forEach(o => o.p.forEach(q => { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < best) { best = d; off = o.off; } })); if (off) im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); const o = document.createElement('canvas'); o.width = ctx.canvas.width; o.height = ctx.canvas.height; const q = o.getContext('2d'); q.filter = 'blur(2px)'; q.drawImage(c, 0, 0, o.width, o.height); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.drawImage(src, 0, 0, o.width, o.height); ctx.drawImage(o, 0, 0);
  }

  /* ---------------------------------------------------------------- the two passes */
  function open2(video, t) {
    return new Promise((ok) => {
      if (video.show) { video.show(t).then(ok, ok); return; }
      const at = clamp(t, 0, Math.max(0, video.duration - 0.001));
      if (Math.abs(video.currentTime - at) < 1e-4 && video.readyState >= 2) return ok();
      const done = () => { clearTimeout(timer); video.removeEventListener('seeked', done); ok(); }, timer = setTimeout(done, 8000);
      video.addEventListener('seeked', done); video.currentTime = at;
    });
  }
  // Straight through the file where that works, otherwise with the browser's own player
  async function loadVideo(file) {
    try { return await window.StudioReel.open(file, MAXW); } catch (e) { console.warn('Reading with the video player instead:', e.message); return playerFor(file); }
  }
  function playerFor(file) {
    return new Promise((ok, no) => {
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.onloadeddata = () => (v.videoWidth ? ok(v) : no(new Error('This file has no picture.')));
      v.onerror = () => no(new Error('This browser cannot open that video format. MP4 and WebM work best.'));
      v.src = URL.createObjectURL(file);
    });
  }
  async function newJob(file, video, fps, small) {
    const id = [file.name, file.size, fps, small ? 's' : 'n', 'v64'].join('|');
    const old = await get('job|' + id).catch(() => null);
    return old || { id, w: video.videoWidth, h: video.videoHeight, fps, small, total: Math.max(1, Math.floor(video.duration * fps)), next: 0, cast: [], live: [], things: [] };
  }
  // The slow passes (zoomed tiles, faces, objects) only run as often as they are needed
  // Expression, and which way the head points: from the face where there is one, from the head's shape where there is not
  function headed(src, p, W, H, c, before, f) {
    if (f % 2 && before && job.cast.length > 2) return { face: before.face, turn: before.turn ? Object.assign({}, before.turn, { x: before.turn.x + p[0][0] - before.p[0][0], y: before.turn.y + p[0][1] - before.p[0][1], ...(before.turn.ex0 === undefined ? {} : Object.fromEntries(['ex0', 'ex1', 'ey0', 'ey1'].map(k => [k, before.turn[k] + p[0][k[1] === 'x' ? 0 : 1] - before.p[0][k[1] === 'x' ? 0 : 1]]))) }) : null };
    const face = readFace(src, p, W, H, c), own = face && face.aim, map = !own || (!(job && job.quick) && (!c.head || f % 24 === 0)) ? headMap(src, p, W, H) : null;
    if (own) delete face.aim;
    const far = own || !map ? null : turnOf(map, map.size > 70 ? 60 : 0); let turn = own || far;
    if (map && turn) remember(c, map, turn.yaw, turn.pitch);
    if (turn && before && before.turn) { const b = before.turn, m = (k, t) => +((b[k] || 0) + ((turn[k] || 0) - (b[k] || 0)) * t).toFixed(1); turn = { yaw: m('yaw', 0.65), pitch: m('pitch', 0.65), roll: m('roll', 0.65), wide: m('wide', 0.4), x: turn.x, y: turn.y, ...(own ? { ex0: own.ex0, ey0: own.ey0, ex1: own.ex1, ey1: own.ey1 } : {}) }; }
    return { face, turn };
  }
  async function readOne(job, video, f, last) {
    await open2(video, (f + 0.5) / job.fps);
    const mask = { w: MW, h: Math.max(2, Math.round(MW * job.h / job.w)), d: null };
    mask.d = new Uint8Array(mask.w * mask.h);
    const tiles = job.small && (!last || f % 6 === 0 || job.tiny);
    // where everyone should be by now, from how they were moving
    const known = last && f % 3 && !tiles ? last.people.map(o => { const t = job.live.find(q => q.id === o.id), v = t ? t.v : [0, 0]; return o.p.map(q => [q[0] + v[0], q[1] + v[1], ...q.slice(2)]); }) : null;
    const found = findPeople(video, job.w, job.h, tiles, mask, known);
    if (tiles) job.tiny = found.some(p => sizeOf(p) < job.h * 0.09);
    job.now = { w: mask.w, of: job.w, body: outline(video, found, job.w, job.h, mask) }; const wear = pack(job.now.body.wear);
    if (job.now.body.sure) mask.d = job.now.body.slice(); else { job.now.body.forEach((v, i) => { if (v) mask.d[i] = 1; }); found.forEach(p => cover(mask, p, job.w)); }
    const people = follow(job, video, found.filter(p => !p.ghost), f).map(o => {
      const before = last && last.people.find(q => q.id === o.id);
      return { id: o.id, lean: o.lean, p: o.p.map(q => q.map((n, i) => (i < 2 ? Math.round(n * 10) / 10 : Math.round(n * 1000) / 1000))), ...headed(video, o.p, job.w, job.h, job.cast[o.id], before, f) };
    });
    const things = job.quick ? [] : !last || f % 4 === 0 ? followThings(job, video, findThings(video, job.w, job.h), f) : last.things;
    return { people, things, mask: pack(mask.d), body: pack(job.now.body), wear, sure: !!job.now.body.sure };
  }
  /* The animated look needs far less than the 3D models do: who is there, looked up now and then, and each face, followed
     from frame to frame. So reading and drawing happen in one go. S holds what is known so far */
  const spy = document.createElement('canvas'); spy.width = 16; spy.height = 9;
  function peek(src, box) {
    const s = box.s, x = box.x - s / 2, y = box.y - s / 2; if (!(s > 16)) return null; const r = models.face.detect(crop(src, x, y, s, s, 288)), l = r.faceLandmarks && r.faceLandmarks[0]; if (!l) return null;
    const P = l.map(q => [x + q.x * s, y + q.y * s, q.z * s]), far = (a, b) => Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); return { P, box: { x: (P[10][0] + P[152][0] + P[234][0] + P[454][0]) / 4, y: (P[10][1] + P[152][1] + P[234][1] + P[454][1]) / 4, s: Math.max(far(10, 152), far(234, 454)) * 1.9 } };
  }
  async function glance(job, video, f, S) {
    await open2(video, (f + 0.5) / job.fps); const g = spy.getContext('2d', { willReadFrequently: true }); g.drawImage(video, 0, 0, 16, 9); const now = g.getImageData(0, 0, 16, 9).data; let diff = 0; if (S.sig) for (let i = 0; i < now.length; i++) diff += Math.abs(now[i] - S.sig[i]); const cut = !S.sig || diff / 432 > 24; S.sig = now;
    const since = f - S.at;
    if (cut || !S.key || since >= 10 || (S.lost && since >= 2) || (since >= 2 && job.cast.some(c => c.off))) {
      if (cut) { job.live = []; S.people = []; window.StudioToon.fresh(); gaze.clear(); }
      const old = new Map((S.people || []).map(o => [o.id, o])); S.key = await readOne(job, video, f, cut ? null : S.key); S.at = f;
      S.people = S.key.people.map(o => { const t = o.turn, n = o.p[0], ear = Math.max(Math.hypot(o.p[7][0] - o.p[8][0], o.p[7][1] - o.p[8][1]), sizeOf(o.p) * 0.3), was = old.get(o.id); return { id: o.id, p: o.p, guess: n[3] > 0.4 ? { x: t && isFinite(t.ex0) ? (t.ex0 + t.ex1) / 2 : n[0], y: t && isFinite(t.ey0) ? (t.ey0 + t.ey1) / 2 + ear * 0.25 : n[1], s: ear * 2.4 } : null, box: was && was.box, seen: was && was.seen }; });
    }
    S.lost = false;
    return { mask: S.key.mask, body: S.key.body, things: [], people: S.people.map(o => {
      const got = (o.box && peek(video, o.box)) || (o.guess && peek(video, o.guess)); if (!got) { if (o.seen) S.lost = true; o.seen = false; o.box = null; return { id: o.id, p: o.p }; }
      o.box = got.box; o.seen = true; const { P } = got, m = (e, k) => (P[RING[e][0]][k] + P[RING[e][8]][k]) / 2, face = spans(P); o.p = o.p.slice(); o.p[0] = [P[1][0], P[1][1], ...o.p[0].slice(2)];
      return { id: o.id, p: o.p, face, turn: { yaw: face.turn, ex0: m(0, 0), ey0: m(0, 1), ex1: m(1, 0), ey1: m(1, 1) }, at: P.slice(0, 468).map(q => [q[0] / job.w, q[1] / job.h]) };
    }) };
  }
  // A quick look at a few moments, to learn everyone's own eyes and how open they usually are
  async function meet(job, video, tell) {
    const n = Math.min(8, job.total); await load();
    for (let i = 0; i < n; i++) { tell(i / n, 'Getting to know who is in it.'); job.live = []; await readOne(job, video, Math.floor(job.total * (i + 0.5) / n), null); await new Promise(r => setTimeout(r)); }
    job.live = []; job.now = null; job.met = true; await put('job|' + job.id, job);
  }
  async function read(job, video, tell, stopped) {
    await load();
    const began = performance.now();
    // carry on from the start of the last whole chunk
    job.next = Math.floor(job.next / CHUNK) * CHUNK;
    // the animated look needs no props or head shapes, so it reads without them
    job.quick = false;
    const from = job.next;
    let chunk = [], last = null;
    for (let f = job.next; f < job.total; f++) {
      if (stopped()) break;
      last = await readOne(job, video, f, last);
      chunk.push(last);
      if (chunk.length === CHUNK || f === job.total - 1) {
        await put('frames|' + job.id + '|' + Math.floor(f / CHUNK), chunk);
        job.next = f + 1; chunk = [];
        job.now = null; await put('job|' + job.id, job);
      }
      if (f % 3 === 0) { const each = (performance.now() - began) / Math.max(1, f - from + 1); tell(f / job.total, 'Reading frame ' + (f + 1) + ' of ' + job.total + '. About ' + time(each * (job.total - f) / 1000) + ' left.'); await new Promise(r => setTimeout(r)); }
    }
    return job.next >= job.total;
  }

  /* ---------------------------------------------------------------- taking the real people out */
  const tiny = document.createElement('canvas'), patch = document.createElement('canvas'), soft = document.createElement('canvas');
  // The background seen in other frames fills the hole. Where it was never seen, it is grown in from the edges
  function eraser(job) {
    const W = Math.min(job.photo ? 1280 : 640, job.w), H = Math.max(2, Math.round(W * job.h / job.w)), n = W * H;
    tiny.width = patch.width = W; tiny.height = patch.height = H;
    return { W, H, n, plate: new Float32Array(n * 3), have: new Uint8Array(n) };
  }
  function holes(job, er, data, boxes) {
    const { W, H, n } = er, mw = MW, mh = Math.max(2, Math.round(MW * job.h / job.w)), m = data ? unpack(data, mw * mh) : new Uint8Array(mw * mh);
    boxes.forEach(([x, y, w, h]) => { const k = mw / job.w; for (let j = Math.max(0, Math.floor((y - h * 0.04) * k)); j < Math.min(mh, Math.ceil((y + h * 1.04) * k)); j++) for (let i = Math.max(0, Math.floor((x - w * 0.04) * k)); i < Math.min(mw, Math.ceil((x + w * 1.04) * k)); i++) m[j * mw + i] = 1; });
    // grown well past the edge, so nothing of the person shows round the character
    const grow = 2, g = new Uint8Array(mw * mh), o = new Uint8Array(mw * mh);
    for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) if (m[j * mw + i]) g.fill(1, j * mw + Math.max(0, i - grow), j * mw + Math.min(mw - 1, i + grow) + 1);
    for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) if (g[j * mw + i]) for (let q = Math.max(0, j - grow); q <= Math.min(mh - 1, j + grow); q++) o[q * mw + i] = 1;
    const out = new Uint8Array(n);
    for (let j = 0; j < H; j++) { const row = Math.floor(j * mh / H) * mw; for (let i = 0; i < W; i++) out[j * W + i] = o[row + Math.floor(i * mw / W)]; }
    return out;
  }
  const grab = (er, src) => { const g = tiny.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, er.W, er.H); return g.getImageData(0, 0, er.W, er.H).data; };
  // Learns the background; a different shot or a moving camera starts it again
  function learn(er, px, hole, keep) {
    let diff = 0, seen = 0;
    for (let i = 0; i < er.n; i += 7) if (!hole[i] && er.have[i]) { diff += Math.abs(px[i * 4] - er.plate[i * 3]) + Math.abs(px[i * 4 + 1] - er.plate[i * 3 + 1]); seen++; }
    const changed = seen > 50 && diff / seen > 36;
    if (changed && keep) return true;
    if (changed) er.have.fill(0);
    for (let i = 0; i < er.n; i++) if (!hole[i] && !(keep && er.have[i])) { er.plate[i * 3] = px[i * 4]; er.plate[i * 3 + 1] = px[i * 4 + 1]; er.plate[i * 3 + 2] = px[i * 4 + 2]; er.have[i] = 1; }
    return changed;
  }
  function grown(rgb, know, w, h) {
    if (w < 2 || h < 2 || know.every(v => v)) return;
    const sw = Math.ceil(w / 2), sh = Math.ceil(h / 2), c = new Float32Array(sw * sh * 3), k = new Uint8Array(sw * sh);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) { let n = 0; for (let y = j * 2; y < Math.min(h, j * 2 + 2); y++) for (let x = i * 2; x < Math.min(w, i * 2 + 2); x++) if (know[y * w + x]) { for (let q = 0; q < 3; q++) c[(j * sw + i) * 3 + q] += rgb[(y * w + x) * 3 + q]; n++; } if (n) { for (let q = 0; q < 3; q++) c[(j * sw + i) * 3 + q] /= n; k[j * sw + i] = 1; } }
    grown(c, k, sw, sh);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!know[y * w + x]) {
      const u = clamp((x - 0.5) / 2, 0, sw - 1), v = clamp((y - 0.5) / 2, 0, sh - 1), x0 = u | 0, y0 = v | 0, x1 = Math.min(sw - 1, x0 + 1), y1 = Math.min(sh - 1, y0 + 1), fx = u - x0, fy = v - y0;
      for (let q = 0; q < 3; q++) rgb[(y * w + x) * 3 + q] = (c[(y0 * sw + x0) * 3 + q] * (1 - fx) + c[(y0 * sw + x1) * 3 + q] * fx) * (1 - fy) + (c[(y1 * sw + x0) * 3 + q] * (1 - fx) + c[(y1 * sw + x1) * 3 + q] * fx) * fy;
    }
    for (let pass = 0; pass < 4; pass++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (!know[y * w + x]) { const i = (y * w + x) * 3; for (let q = 0; q < 3; q++) rgb[i + q] = (rgb[i + q - 3] + rgb[i + q + 3] + rgb[i + q - w * 3] + rgb[i + q + w * 3]) / 4; }
  }
  function across(rgb, know, w, h) {
    const n = w * h, near = [0, 1, 2, 3].map(() => new Int32Array(n).fill(-1));
    for (let y = 0; y < h; y++) { let l = -1; for (let x = 0; x < w; x++) { const i = y * w + x; if (know[i]) l = i; near[0][i] = l; } l = -1; for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (know[i]) l = i; near[1][i] = l; } }
    for (let x = 0; x < w; x++) { let l = -1; for (let y = 0; y < h; y++) { const i = y * w + x; if (know[i]) l = i; near[2][i] = l; } l = -1; for (let y = h - 1; y >= 0; y--) { const i = y * w + x; if (know[i]) l = i; near[3][i] = l; } }
    const done = new Uint8Array(know), out = [0, 0, 0], soft2 = rgb.slice();
    grown(soft2, know, w, h);
    for (let i = 0; i < n; i++) if (!know[i]) {
      let sum = 0, worst = 1e9; out[0] = out[1] = out[2] = 0;
      for (const [a, b, step] of [[near[0][i], near[1][i], 1], [near[2][i], near[3][i], w]]) {
        if (a < 0 && b < 0) continue;
        const da = a < 0 ? 1e6 : (i - a) / step, dc = b < 0 ? 1e6 : (b - i) / step, A = (a < 0 ? b : a) * 3, B = (b < 0 ? a : b) * 3, t = da / (da + dc);
        const gap = Math.abs(rgb[A] - rgb[B]) + Math.abs(rgb[A + 1] - rgb[B + 1]) + Math.abs(rgb[A + 2] - rgb[B + 2]) + (a < 0 || b < 0 ? 60 : 0), k = 1 / ((8 + gap) * (8 + gap) * (4 + Math.min(da, dc)));
        worst = Math.min(worst, gap);
        for (let q = 0; q < 3; q++) out[q] += (rgb[A + q] * (1 - t) + rgb[B + q] * t) * k; sum += k;
      }
      if (sum) { for (let q = 0; q < 3; q++) { const m = clamp((worst - 18) / 50, 0, 1); rgb[i * 3 + q] = out[q] / sum * (1 - m) + soft2[i * 3 + q] * m; } done[i] = 1; }
    }
    for (let pass = 0; pass < 6; pass++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (know[i]) continue; for (let q = 0; q < 3; q++) { const o = i * 3 + q; rgb[o] = rgb[o] * 0.4 + (rgb[o - 3] + rgb[o + 3]) * 0.2 + (rgb[o - w * 3] + rgb[o + w * 3]) * 0.1; } }
    return done;
  }
  // How far the camera has moved since the background was learnt, found by sliding one over the other
  function drift(er, px, hole) {
    const { W, H, plate, have } = er, pts = [];
    for (let y = 12; y < H - 12; y += 7) for (let x = 12; x < W - 12; x += 7) { const i = y * W + x; if (!hole[i]) pts.push(x, y); }
    const cost = (dx, dy) => { let e = 0, n = 0; for (let k = 0; k < pts.length; k += 2) { const x = pts[k] - dx, y = pts[k + 1] - dy; if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; if (!have[i]) continue; const o = (pts[k + 1] * W + pts[k]) * 4; e += Math.min(90, Math.abs(px[o] - plate[i * 3]) + Math.abs(px[o + 1] - plate[i * 3 + 1]) + Math.abs(px[o + 2] - plate[i * 3 + 2])); n++; } return n > pts.length / 8 ? e / n : 1e9; };
    const still = cost(0, 0); let best = [still, 0, 0];
    if (still < 9) return [0, 0];
    for (let step = 8; step >= 1; step >>= 1) { const [, bx, by] = best; const span = step === 8 ? 4 : 2; for (let j = -span; j <= span; j++) for (let i = -span; i <= span; i++) { const e = cost(bx + i * step, by + j * step); if (e < best[0]) best = [e, bx + i * step, by + j * step]; } }
    return best[0] < still * 0.75 ? [best[1], best[2]] : [0, 0];
  }
  function slide(er, dx, dy) {
    if (!dx && !dy) return;
    const { W, H } = er, plate = new Float32Array(er.n * 3), have = new Uint8Array(er.n);
    for (let y = 0; y < H; y++) { const v = y - dy; if (v < 0 || v >= H) continue; for (let x = 0; x < W; x++) { const u = x - dx; if (u < 0 || u >= W) continue; const a = (y * W + x), b = v * W + u; if (er.have[b]) { have[a] = 1; plate[a * 3] = er.plate[b * 3]; plate[a * 3 + 1] = er.plate[b * 3 + 1]; plate[a * 3 + 2] = er.plate[b * 3 + 2]; } } }
    er.plate = plate; er.have = have;
  }
  function erase(job, er, ctx, src, data, boxes) {
    const hole = holes(job, er, data, boxes), px = grab(er, src);
    slide(er, ...drift(er, px, hole));
    let off = 0, seen = 0; for (let i = 0; i < er.n; i += 5) if (!hole[i] && er.have[i]) { off += Math.abs(px[i * 4] - er.plate[i * 3]) + Math.abs(px[i * 4 + 1] - er.plate[i * 3 + 1]) + Math.abs(px[i * 4 + 2] - er.plate[i * 3 + 2]); seen++; }
    const loose = seen > 50 && off / seen > 9; if (loose) er.have.fill(0);
    learn(er, px, hole);
    const rgb = new Float32Array(er.n * 3), know = new Uint8Array(er.n);
    for (let i = 0; i < er.n; i++) {
      if (hole[i] && er.have[i]) { rgb.set(er.plate.subarray(i * 3, i * 3 + 3), i * 3); know[i] = 1; }
      else if (!hole[i]) { rgb[i * 3] = px[i * 4]; rgb[i * 3 + 1] = px[i * 4 + 1]; rgb[i * 3 + 2] = px[i * 4 + 2]; know[i] = 1; }
    }
    grown(rgb, across(rgb, know, er.W, er.H), er.W, er.H);
    const g = patch.getContext('2d'), img = g.createImageData(er.W, er.H), d = img.data;
    for (let i = 0; i < er.n; i++) if (hole[i]) { d[i * 4] = rgb[i * 3]; d[i * 4 + 1] = rgb[i * 3 + 1]; d[i * 4 + 2] = rgb[i * 3 + 2]; d[i * 4 + 3] = 255; }
    g.putImageData(img, 0, 0);
    soft.width = er.W; soft.height = er.H;
    const s2 = soft.getContext('2d'); s2.filter = 'blur(2px)'; s2.drawImage(patch, 0, 0); s2.filter = 'none'; s2.drawImage(patch, 0, 0);
    ctx.drawImage(soft, 0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  // Before a shot is drawn, later frames of it are looked at for the parts of the room now hidden
  async function lookAhead(job, video, er, f) {
    for (let k = 1; k <= 10; k++) {
      const at = f + k * job.fps; if (at >= job.total) break;
      const saved = await get('frames|' + job.id + '|' + Math.floor(at / CHUNK)), o = saved && saved[at % CHUNK];
      if (!o) break;
      await open2(video, (at + 0.5) / job.fps);
      if (learn(er, grab(er, video), holes(job, er, o.mask, []), true)) break;
    }
    await open2(video, (f + 0.5) / job.fps);
  }

  const time = (s) => (s < 90 ? Math.ceil(s) + ' seconds' : s < 5400 ? Math.ceil(s / 60) + ' minutes' : (s / 3600).toFixed(1) + ' hours');
  // Takes the camera's jitter out without dragging behind fast movement
  function steady(held, people, f) {
    people.forEach(o => {
      const h = held.get(o.id);
      if (h && f - h.f === 1) {
        const u = sizeOf(o.p);
        o.p = o.p.map((q, i) => { const was = h.p[i], move = Math.hypot(q[0] - was[0], q[1] - was[1]) / u, a = clamp(0.4 + move * 9, 0.4, 1); return q.map((n, j) => was[j] + (n - was[j]) * a); });
        if (o.face && h.face) Object.keys(o.face).forEach(k => { const d = o.face[k] - h.face[k], quick = /^(gap|lid|hi|lo|g[xy])/.test(k) ? clamp(0.5 + Math.abs(d) / 40, 0.5, 1) : 0.7; o.face[k] = Math.round(h.face[k] + d * quick); });
      }
      if (!o.face && h && f - h.f < 8) o.face = h.face;
      held.set(o.id, { p: o.p, face: o.face, f });
    });
    return people;
  }
  // Someone missed for a few frames is filled in from either side, so nobody flickers
  function bridge(frames, gap) {
    frames.forEach((frame, f) => frame.people.forEach(o => {
      let n = 1; while (n <= gap && frames[f + n] && !frames[f + n].people.some(q => q.id === o.id)) n++;
      const next = n > 1 && n <= gap && frames[f + n] && frames[f + n].people.find(q => q.id === o.id);
      if (!next) return;
      for (let i = 1; i < n; i++) frames[f + i].people.push({ id: o.id, lean: o.lean, face: o.face, turn: o.turn && next.turn ? Object.fromEntries(Object.keys(o.turn).map(k => [k, (o.turn[k] || 0) + ((next.turn[k] || 0) - (o.turn[k] || 0)) * i / n])) : null, p: o.p.map((q, j) => q.map((v, c) => v + (next.p[j][c] - v) * i / n)) });
    }));
    return frames;
  }
  async function soundOf(file) {
    try {
      const ac = new OfflineAudioContext(2, 1, 44100);
      return await ac.decodeAudioData(await file.arrayBuffer());
    } catch (e) { return null; }
  }
  async function write(job, video, file, ctx, tell, stopped, sink) {
    if (!window.VideoEncoder) throw new Error('This browser cannot write MP4 files. Use Chrome or Edge.');
    const lib = await import(MUXER), W = ctx.canvas.width, H = ctx.canvas.height;
    let cfg = null;
    const base = { width: W, height: H, bitrate: Math.round(W * H * job.fps * 0.12), framerate: job.fps };
    for (const codec of ['avc1.640034', 'avc1.640033', 'avc1.4d0033', 'avc1.42003e']) { const q = Object.assign({ codec }, base); if ((await VideoEncoder.isConfigSupported(q)).supported) { cfg = q; break; } }
    if (!cfg) throw new Error('This computer cannot write a video that size.');
    tell(0, 'Reading the sound.');
    const audio = await soundOf(file), ac = { codec: 'mp4a.40.2', sampleRate: 44100, numberOfChannels: 2, bitrate: 128000 };
    if (animatedLook(job)) { tell(0, 'Fetching the animated look.'); await window.StudioToon.load(); window.StudioToon.fresh(); gaze.clear(); } else job.cast.forEach(c => { if (!c.off) { barber(c); mould(c); } });
    const quick = animatedLook(job), recipe = quick ? 'fast1|' + W + '|' + H + '|' + JSON.stringify(job.cast.filter(c => c.off || c.edited).map(c => [c.id, c.off, c.iris])) : [...JSON.stringify([job.cast.map(c => [c.kind, c.skin, c.hair, c.top, c.bottom, c.topStyle, c.bottomStyle, c.shoes, c.off]), job.things.map(t => [t.colour, t.off]), W, H, job.look || '', job.style || 'toon6', job.cast.map(c => [c.iris, c.lip, c.hairStyle, c.beard, c.glasses, (c.faces || []).length])])].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7), piece = (n) => 'video|' + job.id + '|' + n;
    const sound = !!(audio && window.AudioEncoder && (await AudioEncoder.isConfigSupported(ac)).supported);
    const target = sink ? new lib.FileSystemWritableFileStreamTarget(sink) : new lib.ArrayBufferTarget();
    const mux = new lib.Muxer({ target, video: { codec: 'avc', width: W, height: H, frameRate: job.fps }, fastStart: sink ? false : 'in-memory', firstTimestampBehavior: 'offset', ...(sound ? { audio: { codec: 'aac', sampleRate: 44100, numberOfChannels: 2 } } : {}) });
    let bad = null, bits = [], meta = null;
    const enc = new VideoEncoder({ output: (c, m) => { if (m && m.decoderConfig) meta = m; const data = new Uint8Array(c.byteLength); c.copyTo(data); bits.push({ data, type: c.type, t: c.timestamp, d: c.duration }); }, error: e => { bad = e; } });
    enc.configure(cfg);
    const S = { at: -99 }; if (quick) job.live = [];
    const held = new Map(), began = performance.now();
    let chunk = [], at = -1;
    const er = eraser(job);
    let first = 0;
    for (; first * CHUNK < job.total; first++) { const old = await get(piece(first)); if (!old || old.recipe !== recipe) break; }
    const start = first * CHUNK;
    for (let f = start; f < job.total && !bad && !stopped(); f++) {
      const c = Math.floor(f / CHUNK);
      if (c !== at) { at = c; chunk = quick ? [] : bridge((await get('frames|' + job.id + '|' + c)) || [], Math.round(job.fps / 4)); }
      await open2(video, (f + 0.5) / job.fps);
      const now = quick ? await glance(job, video, f, S) : chunk[f % CHUNK] || { people: [], things: [], mask: null };
      // a fresh shot: learn its background before drawing it
      if (!animatedLook(job) && now.mask && (f === start || (f % 5 === 0 && !drift(er, grab(er, video), holes(job, er, now.mask, [])).some(v => v) && learn(er, grab(er, video), holes(job, er, now.mask, []), true)))) { er.have.fill(0); learn(er, grab(er, video), holes(job, er, now.mask, [])); await lookAhead(job, video, er, f); }
      if (!quick) steady(held, now.people, f);
      await render(job, ctx, video, now, er, f > start);
      const frame = new VideoFrame(ctx.canvas, { timestamp: Math.round(f * 1e6 / job.fps), duration: Math.round(1e6 / job.fps) });
      enc.encode(frame, { keyFrame: f % CHUNK === 0 || f % (job.fps * 2) === 0 }); frame.close();
      if (f % CHUNK === CHUNK - 1 || f === job.total - 1) { await enc.flush(); await put(piece(c), { recipe, meta, bits }); bits = []; if (quick) { const live = job.live, was = job.now; job.now = null; await put('job|' + job.id, job); job.live = live; job.now = was; } }
      while (enc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 5));
      if (f % 3 === 0) { tell(f / job.total, 'Drawing frame ' + (f + 1) + ' of ' + job.total + '. About ' + time((performance.now() - began) / (f - start + 1) * (job.total - f) / 1000) + ' left.'); await new Promise(r => setTimeout(r)); }
    }
    await enc.flush(); enc.close();
    if (stopped()) return { halted: true };
    if (bad) throw bad;
    tell(1, 'Putting the video together.');
    for (let n = 0; n * CHUNK < job.total; n++) { const o = await get(piece(n)); o.bits.forEach((b, i) => mux.addVideoChunkRaw(b.data, b.type, b.t, b.d, i ? undefined : o.meta)); }
    if (sound && !bad) {
      const a = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: e => { bad = e; } });
      a.configure(ac);
      const end = Math.min(audio.length, Math.round(job.total / job.fps * 44100)), L = audio.getChannelData(0), Rr = audio.getChannelData(audio.numberOfChannels > 1 ? 1 : 0);
      for (let i = 0; i < end; i += 4410) {
        const n = Math.min(4410, end - i), data = new Float32Array(n * 2); data.set(L.subarray(i, i + n)); data.set(Rr.subarray(i, i + n), n);
        const d = new AudioData({ format: 'f32-planar', sampleRate: 44100, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / 44100), data }); a.encode(d); d.close();
        while (a.encodeQueueSize > 20) await new Promise(r => setTimeout(r, 5));
      }
      await a.flush(); a.close();
    }
    if (bad) throw bad;
    mux.finalize();
    return { blob: sink ? null : new Blob([target.buffer], { type: 'video/mp4' }), sound };
  }

  /* ---------------------------------------------------------------- the window */
  let box = null, file = null, video = null, job = null, canvas, say, bar, speed, room, look, small, goRead, goMake, goStop, list, scrub, savePic, still = null, busy = false, halt = false;
  const tell = (part, text) => { bar.value = part; say.textContent = text; };
  const fit = () => { const k = Math.min(1, MAXW / Math.max(video.videoWidth, video.videoHeight)); canvas.width = Math.round(video.videoWidth * k / 2) * 2; canvas.height = Math.round(video.videoHeight * k / 2) * 2; };
  const lock = (on) => { busy = on; [goRead, goMake, speed, small, scrub, look].forEach(b => { b.disabled = on; }); goStop.hidden = !on; bar.hidden = !on; if (!on) state(); };
  const state = () => { const pic = !!still; savePic.hidden = !pic; [goRead, goMake, scrub, speed].forEach(b => { b.hidden = pic; }); goRead.disabled = !file; const fast = !job || animatedLook(job); goRead.hidden = pic || fast; goMake.textContent = fast ? 'Make the new video' : '2. Make the new video'; goMake.disabled = !job || (fast ? !job.met : job.next < job.total); scrub.disabled = !file; goRead.textContent = job && job.next && job.next < job.total ? '1. Carry on reading' : '1. Read the video'; };
  let showing = Promise.resolve();
  const preview = () => (showing = showing.then(show, show));
  async function show() {
    if (still) { await render(job, canvas.getContext('2d'), still.src, still.frame); return; }
    if (!video || busy) return;
    const t = scrub.value / 1000 * video.duration, ctx = canvas.getContext('2d');
    await open2(video, t);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    if (!job) return;
    const f = clamp(Math.floor(t * job.fps), 0, job.total - 1);
    try {
      if (animatedLook(job)) { await load(); const live = job.live; job.live = []; const frame = await glance(job, video, f, { at: -99 }); job.live = live; await render(job, ctx, video, frame); return; }
      const saved = await get('frames|' + job.id + '|' + Math.floor(f / CHUNK));
      const frame = saved && saved[f % CHUNK];
      if (!frame) { await load(); const tmp = Object.assign({}, job, { cast: job.cast.map(c => Object.assign({}, c)), live: [], things: [] }); await render(tmp, ctx, video, await readOne(tmp, video, f)); return; }
      await render(job, ctx, video, frame);
    } catch (e) { say.textContent = 'Preview failed: ' + e.message; }
  }
  function people() {
    list.textContent = '';
    if (!job || (!job.cast.length && !job.things.length)) return;
    const change = () => { put('job|' + job.id, job); preview(); };
    const shown = job.cast.filter(c => animatedLook(job) ? c.mug : c.frames >= Math.min(job.fps / 2, job.total / 4)).sort((a, b) => b.frames - a.frames).slice(0, 24);
    list.append(el('p', 'hint', shown.length + (shown.length === 1 ? ' person found. ' : ' people found. ') + 'Change anyone who looks wrong.'));
    shown.forEach((c, n) => {
      const row = el('div', 'row'), kind = el('select', 'field');
      api.kinds().forEach(k => { const o = el('option', '', k); o.value = k; kind.append(o); });
      kind.value = c.kind; kind.setAttribute('aria-label', 'Character for person ' + (n + 1));
      kind.addEventListener('change', () => { c.kind = kind.value; c.edited = true; change(); });
      const mine = !animatedLook(job); row.append(el('span', '', 'Person ' + (n + 1))); if (mine) row.append(kind);
      for (const [key, label] of mine ? [['skin', 'Skin'], ['hair', 'Hair'], ['top', 'Top'], ['bottom', 'Legs']] : [['iris', 'Eyes']]) {
        const lab = el('label', '', label + ' '), i = el('input'); i.type = 'color'; i.value = c[key];
        i.addEventListener('change', () => { c[key] = i.value; c.edited = true; change(); }); lab.append(i); row.append(lab);
      }
      const pick = (key, label, names) => { const lab2 = el('label', '', label + ' '), q = el('select', 'field'); [['', 'None'], ...names.map(v => [v, v])].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; q.append(o); }); q.value = c[key] || ''; q.addEventListener('change', () => { c[key] = q.value; c.edited = true; change(); }); lab2.append(q); row.append(lab2); };
      if (mine) { pick('hairStyle', 'Hair style', STYLES); pick('hatStyle', 'Hat', HATS); pick('beard', 'Beard', ['Stubble', 'Short beard', 'Full', 'Goatee', 'Van Dyke']); pick('glasses', 'Glasses', ['Round', 'Square', 'Sunglasses', 'Aviator', 'Cat eye']); }
      const lab = el('label', '', 'Leave as filmed '), off = el('input'); off.type = 'checkbox'; off.checked = !!c.off;
      off.addEventListener('change', () => { c.off = off.checked; change(); }); lab.append(off); row.append(lab);
      list.append(row);
    });
    const kinds = [...new Set(job.things.map(t => t.name))];
    if (kinds.length && !animatedLook(job)) {
      const row = el('div', 'row'); row.append(el('span', '', 'Props swapped:'));
      kinds.forEach(name => { const lab = el('label', '', name + ' '), on = el('input'); on.type = 'checkbox'; on.checked = !job.things.find(t => t.name === name).off; on.addEventListener('change', () => { job.things.forEach(t => { if (t.name === name) t.off = !on.checked; }); change(); }); lab.append(on); row.append(lab); });
      list.append(row);
    }
  }
  async function prepare2() { lock(true); try { await meet(job, video, tell); } finally { lock(false); } people(); await preview(); say.textContent = 'Ready.'; }
  async function prepare() {
    figures.forEach(drop); figures.clear(); things.clear();
    job = await newJob(file, video, +speed.value, small.checked); room.value = job.look || ''; look.value = job.style || ''; room.hidden = animatedLook(job); job.quick = animatedLook(job);
    if (job.quick && !job.met) { lock(true); try { await meet(job, video, tell); } finally { lock(false); } }
    state(); people(); await preview();
  }
  // A still photo: read, swap and save in one go
  async function photo(f) {
    const img = await createImageBitmap(f), k = Math.min(1, 2560 / Math.max(img.width, img.height));
    const src = document.createElement('canvas'); src.width = Math.round(img.width * k); src.height = Math.round(img.height * k); src.getContext('2d').drawImage(img, 0, 0, src.width, src.height);
    const one = { id: 'photo|' + f.name + '|' + f.size, w: src.width, h: src.height, fps: 1, small: small.checked, total: 1, next: 1, cast: [], live: [], things: [], photo: true, look: room.value, style: look.value };
    await load();
    const mask = { w: MW, h: Math.max(2, Math.round(MW * one.h / one.w)), d: null }; mask.d = new Uint8Array(mask.w * mask.h);
    const found = findPeople(src, one.w, one.h, one.small, mask);
    one.now = { w: mask.w, of: one.w, body: outline(src, found, one.w, one.h, mask) };
    if (one.now.body.sure) mask.d = one.now.body.slice(); else { one.now.body.forEach((v, i) => { if (v) mask.d[i] = 1; }); found.forEach(p => cover(mask, p, one.w)); }
    const people = follow(one, src, found, 0).map(o => ({ id: o.id, p: o.p, lean: o.lean, ...headed(src, o.p, one.w, one.h, one.cast[o.id], null, 0) }));
    one.cast.forEach(c => { c.frames = 1; });
    still = { src, frame: { people, things: followThings(one, src, findThings(src, one.w, one.h), 0), mask: pack(mask.d), body: pack(one.now.body), wear: pack(one.now.body.wear), sure: !!one.now.body.sure } };
    job = one; canvas.width = one.w; canvas.height = one.h; canvas.hidden = false;
    await render(job, canvas.getContext('2d'), src, still.frame);
  }
  function savePicture() {
    canvas.toBlob(b => { const a = el('a'); a.href = URL.createObjectURL(b); a.download = file.name.replace(/\.[^.]+$/, '') + ' rebuilt.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }, 'image/png');
  }
  async function choose(f) {
    try {
      still = null;
      if (/^image\//.test(f.type)) {
        file = f; video = null; job = null; say.textContent = 'Reading your photo.';
        figures.forEach(drop); figures.clear(); things.clear();
        await photo(f); state(); people();
        say.textContent = still.frame.people.length ? 'Done. Change anyone below, then save the picture.' : 'No person was found in this photo.';
        return;
      }
      file = null; job = null; say.textContent = 'Opening the video.';
      video = await loadVideo(f); file = f; fit(); canvas.hidden = false; scrub.value = 200;
      await prepare();
      say.textContent = f.name + ', ' + time(video.duration) + ' long.' + (video.duration > 1800 ? ' Over 30 minutes: it may run out of memory.' : '');
    } catch (e) { say.textContent = e.message; state(); }
  }
  async function readAll() {
    lock(true); halt = false; await showing;
    try {
      const all = await read(job, video, tell, () => halt);
      say.textContent = all ? 'Done reading. Check the people below, then make the new video.' : 'Stopped. What was read is saved.';
    } catch (e) { say.textContent = 'Reading stopped: ' + e.message; }
    lock(false); people(); preview();
  }
  async function makeAll() {
    const name = file.name.replace(/\.[^.]+$/, '') + ' rebuilt.mp4';
    let sink = null, handle = null;
    if (window.showSaveFilePicker && video.duration > 120) {
      try { handle = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: 'Video', accept: { 'video/mp4': ['.mp4'] } }] }); sink = await handle.createWritable(); }
      catch (e) { if (e.name === 'AbortError') return; sink = null; }
    }
    lock(true); halt = false; await showing;
    try {
      const out = await write(job, video, file, canvas.getContext('2d'), tell, () => halt, sink);
      if (out.halted) { if (sink) await sink.abort(); say.textContent = 'Stopped. What was drawn is saved: press "Make the new video" to carry on.'; lock(false); return; }
      if (sink) await sink.close();
      if (out.blob) { const a = el('a'); a.href = URL.createObjectURL(out.blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
      say.textContent = 'Saved ' + name + '.' + (out.sound ? '' : ' No sound was found in the original.');
    } catch (e) { if (sink) sink.abort().catch(() => { }); say.textContent = 'Could not make the video: ' + e.message; }
    lock(false);
  }
  function build() {
    box = dialog('reskinDialog', 'Rebuild a video or photo with your characters');
    const pick = el('input'); pick.type = 'file'; pick.accept = 'video/*,image/*,.mkv,.mov'; pick.hidden = true;
    pick.addEventListener('change', () => { if (pick.files[0]) choose(pick.files[0]); pick.value = ''; });
    canvas = el('canvas'); canvas.hidden = true; canvas.style.cssText = 'width:100%;max-height:45vh;object-fit:contain;background:#000;border-radius:8px';
    scrub = el('input'); scrub.type = 'range'; scrub.min = 0; scrub.max = 1000; scrub.value = 200; scrub.style.width = '100%'; scrub.setAttribute('aria-label', 'Preview moment'); scrub.addEventListener('change', preview);
    speed = el('select', 'field'); [[30, '30 frames a second'], [60, '60, for very fast action'], [24, '24, film'], [12, '12, quickest']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; speed.append(o); });
    speed.setAttribute('aria-label', 'Frames a second'); speed.addEventListener('change', () => file && prepare());
    small = el('input'); small.type = 'checkbox'; small.checked = true; small.addEventListener('change', () => file && prepare());
    const smallLab = el('label', '', 'Look for small and far-off people (slower) '); smallLab.append(small);
    room = el('select', 'field'); [['', 'Animated background'], ['filmed', 'Background as filmed']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; room.append(o); });
    room.setAttribute('aria-label', 'Background'); room.addEventListener('change', () => { if (!job) return; job.look = room.value; put('job|' + job.id, job); preview(); });
    look = el('select', 'field'); [['', 'Look: animated film'], ['models', 'Look: studio 3D models']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; look.append(o); }); room.hidden = true;
    look.setAttribute('aria-label', 'Look'); look.addEventListener('change', async () => { room.hidden = look.value !== 'models'; if (!job || busy) return; job.style = look.value; const again = job.quick && !animatedLook(job) && !still; job.quick = animatedLook(job); if (again) { job.next = 0; job.met = false; job.cast = []; job.live = []; job.things = []; } if (job.quick && !still && !job.met) { await prepare2(); return; } if (!still) put('job|' + job.id, job); state(); if (again) { people(); say.textContent = 'The 3D models look needs a closer reading. Press "1. Read the video".'; return; } people(); say.textContent = 'Drawing the preview.'; await preview(); if (say.textContent === 'Drawing the preview.') say.textContent = ''; });
    say = el('p', 'hint', 'Your video never leaves this computer. Long videos take hours; you can stop and carry on later.'); say.setAttribute('role', 'status');
    bar = el('progress'); bar.max = 1; bar.hidden = true; bar.style.width = '100%';
    goRead = button('1. Read the video', readAll, 'btn primary'); goMake = button('2. Make the new video', makeAll, 'btn primary'); goStop = button('Stop', () => { halt = true; }); goStop.hidden = true;
    const top = el('div', 'row'); top.append(button('Choose a video or photo', () => !busy && pick.click()), look, speed, room, smallLab, pick);
    const run = el('div', 'row'); savePic = button('Save picture', savePicture, 'btn primary'); savePic.hidden = true; run.append(goRead, goMake, savePic, goStop);
    list = el('div', 'stack');
    box.body.append(top, canvas, scrub, say, bar, run, list);
    state();
  }
  function open() { if (!box) build(); box.d.showModal(); }
  return { TUNE, spawn: api.spawn, animated, readFace, straight, note, gauge, ready: () => models, again: () => preview(), lookOf, open, choose, load, findPeople, mould, sitting, pointsOn, spans, follow, pose, figure, label, headMap, turnOf, wardrobe, alike, barber, headed, AIM, STAND, scene, paint, render, glance, meet, read, write, readOne, newJob, loadVideo, sizeOf, eraser, bridge, figures, things, prop: api.prop, job: () => job };
};
