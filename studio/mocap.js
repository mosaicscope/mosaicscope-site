/* Motion capture from any camera or video file: body, hands and face. Everything is worked out on
   this device (MediaPipe models, loaded once from the internet); no picture is sent anywhere. */
window.StudioMocap = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets, K = api.kit, DEG = 180 / Math.PI;
  const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MODELS = 'https://storage.googleapis.com/mediapipe-models/';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const LEVELS = { light: { label: 'Older computer', w: 320, fps: 12, hands: false, gpu: false }, normal: { label: 'Normal', w: 640, fps: 24, hands: true, gpu: true }, best: { label: 'Best', w: 960, fps: 30, hands: true, gpu: true, model: 'full' } };
  let models = null, loaded = '';
  async function load(level) {
    if (models && loaded === level) return models;
    const L = LEVELS[level], V = await import(CDN + '/vision_bundle.mjs'), files = await V.FilesetResolver.forVisionTasks(CDN + '/wasm');
    const make = async (Task, path, extra) => {
      for (const delegate of L.gpu ? ['GPU', 'CPU'] : ['CPU']) {
        try { return await Task.createFromOptions(files, Object.assign({ baseOptions: { modelAssetPath: MODELS + path, delegate }, runningMode: 'VIDEO' }, extra)); }
        catch (e) { if (delegate === 'CPU') throw e; }
      }
    };
    const size = L.model || 'lite';
    models = {
      pose: await make(V.PoseLandmarker, 'pose_landmarker/pose_landmarker_' + size + '/float16/latest/pose_landmarker_' + size + '.task', { numPoses: 1 }),
      face: await make(V.FaceLandmarker, 'face_landmarker/face_landmarker/float16/latest/face_landmarker.task', { numFaces: 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true }),
      hand: L.hands ? await make(V.HandLandmarker, 'hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task', { numHands: 2 }) : null
    };
    loaded = level;
    return models;
  }

  /* ---------------- from points to joint turns. The character's frame: +x its left, +y up, +z forward */
  // Camera points are x right, y down, z away. Mirrored, so your right hand moves the character's right hand on screen
  const vec = (a, b) => { const v = [b.x - a.x, -(b.y - a.y), -(b.z - a.z)], l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 });
  const T = () => window.ThreeKit.THREE;
  // The turn [x, z] that carries a limb hanging straight down to point along d, given its parent's turn
  function aim(d, parent) {
    const v = new (T().Vector3)(...d).applyQuaternion(parent.clone().invert());
    // straight out sideways the forward angle means nothing, so it fades to zero there instead of flipping
    const z = Math.asin(clamp(v.x, -1, 1)), x = Math.atan2(-v.z, -v.y + 1e-9) * clamp((Math.hypot(v.y, v.z) - 0.06) / 0.2, 0, 1);
    return [x * DEG, 0, z * DEG];
  }
  const turn = (a) => new (T().Quaternion)().setFromEuler(new (T().Euler)(a[0] / DEG, a[1] / DEG, a[2] / DEG, 'XYZ'));
  function body(P, mirror) {
    // P: 33 world landmarks. 11/12 shoulders, 13/14 elbows, 15/16 wrists, 23/24 hips, 25/26 knees, 27/28 ankles
    const p = mirror ? P.map(q => ({ x: -q.x, y: q.y, z: q.z, visibility: q.visibility })) : P, side = mirror ? { L: 0, R: 1 } : { L: 1, R: 0 };
    // after mirroring, the point that was the person's right is the one at +x
    const at = (i, s) => p[i + (mirror ? (s === 'L' ? 1 : 0) : (s === 'L' ? 0 : 1))], seen = (...q) => q.every(n => (n.visibility === undefined ? 1 : n.visibility) > 0.5);
    const F = {}, shoulders = mid(at(11, 'L'), at(11, 'R')), hips = mid(at(23, 'L'), at(23, 'R')), hasHips = seen(at(23, 'L'), at(23, 'R'));
    const sl = vec(at(11, 'R'), at(11, 'L')), yaw = Math.atan2(-sl[2], sl[0]) * DEG;
    let lean = 0, tilt = -Math.asin(clamp(sl[1], -1, 1)) * DEG;
    if (hasHips) { const up = vec(hips, shoulders); lean = Math.atan2(up[2], up[1]) * DEG; tilt = -Math.asin(clamp(up[0], -1, 1)) * DEG; }
    const torso = [clamp(lean, -30, 80), clamp(yaw, -70, 70), clamp(tilt, -40, 40)];
    F.spine = torso.map(v => v * 0.55); F.chest = torso.map(v => v * 0.45);
    const chest = turn(F.spine).multiply(turn(F.chest)), none = new (T().Quaternion)();
    for (const s of ['L', 'R']) {
      const sh = at(11, s), eb = at(13, s), wr = at(15, s);
      if (seen(eb)) { F[s + 'Arm'] = aim(vec(sh, eb), chest); const up = chest.clone().multiply(turn(F[s + 'Arm'])); if (seen(wr)) F[s + 'Fore'] = aim(vec(eb, wr), up); }
      const hp = at(23, s), kn = at(25, s), an = at(27, s);
      if (seen(hp, kn)) { F[s + 'Thigh'] = aim(vec(hp, kn), none); const q = turn(F[s + 'Thigh']); if (seen(an)) { const a = aim(vec(kn, an), q); F[s + 'Shin'] = [clamp(a[0], 0, 150), 0, clamp(a[2], -15, 15)]; } }
    }
    return F;
  }
  function face(shapes) {
    const b = {}; shapes.forEach(c => { b[c.categoryName] = c.score; });
    const g = (k) => b[k] || 0, two = (k) => (g(k + 'Left') + g(k + 'Right')) / 2, pc = (v, lo = 0) => Math.round(clamp(v * 100, lo, 100));
    return {
      mouth: pc(g('jawOpen') * 1.5), blink: pc((two('eyeBlink') - 0.15) * 1.5), smile: pc((two('mouthSmile') - two('mouthFrown') * 1.6) * 1.4, -100), brow: pc((g('browInnerUp') + two('browOuterUp') - two('browDown') * 1.8) * 1.1, -100),
      wide: pc(two('mouthStretch') * 1.4 - g('mouthPucker') - g('mouthFunnel') * 0.6, -100), press: pc(two('mouthPress') * 1.4), puff: pc(g('cheekPuff') * 2), sneer: pc(two('noseSneer') * 1.8),
      lookx: pc((g('eyeLookOutLeft') + g('eyeLookInRight') - g('eyeLookInLeft') - g('eyeLookOutRight')) / 2 * 1.5, -100), looky: pc((two('eyeLookUp') - two('eyeLookDown')) * 1.5, -100), bare: pc(two('mouthUpperUp')),
      // what each side does beyond the two together: winks, eyes that turn in, one raised brow
      ...(() => { const x = [g('eyeLookOutLeft') - g('eyeLookInLeft'), g('eyeLookInRight') - g('eyeLookOutRight')], y = ['Left', 'Right'].map(s => g('eyeLookUp' + s) - g('eyeLookDown' + s)), b = ['Left', 'Right'].map(s => g('eyeBlink' + s)), o = ['Left', 'Right'].map(s => g('browOuterUp' + s) - g('browDown' + s)), off = (q, i, k) => pc((q[i] - (q[0] + q[1]) / 2) * k, -100); const sq = ['Left', 'Right'].map(s => g('eyeSquint' + s)), wd = ['Left', 'Right'].map(s => g('eyeWide' + s)); return { squintL: pc((sq[0] - 0.4) * 1.8), squintR: pc((sq[1] - 0.4) * 1.8), openL: pc((wd[0] - 0.15) * 1.5), openR: pc((wd[1] - 0.15) * 1.5), lookxL: off(x, 0, 1.5), lookxR: off(x, 1, 1.5), lookyL: off(y, 0, 1.5), lookyR: off(y, 1, 1.5), blinkL: off(b, 0, 1.5), blinkR: off(b, 1, 1.5), m_frontLL: off(o, 0, 1.1), m_frontLR: off(o, 1, 1.1) }; })()
    };
  }
  // Which of the hand shapes is closest: how straight each finger is, thumb first
  function handShape(H) {
    const d = (a, b) => Math.hypot(H[a].x - H[b].x, H[a].y - H[b].y, H[a].z - H[b].z);
    const curl = [[1, 4], [5, 8], [9, 12], [13, 16], [17, 20]].map(([a, t]) => clamp((1 - d(a, t) / (d(a, a + 1) + d(a + 1, a + 2) + d(a + 2, t) || 1)) * 2.6, 0, 1));
    const all = window.StudioBody.HANDS; let best = 'Relaxed', score = 1e9;
    Object.entries(all).forEach(([n, v]) => { const s = v.reduce((q, c, i) => q + (clamp(c, 0, 1) - curl[i]) ** 2 * (i ? 1 : 0.5), 0); if (s < score) { score = s; best = n; } });
    return best;
  }
  // One picture to one pose
  function read(source, time, mirror = true) {
    const out = { F: null, face: null, head: null, hands: {} };
    const p = models.pose.detectForVideo(source, time); if (p.worldLandmarks && p.worldLandmarks[0]) out.F = body(p.worldLandmarks[0], mirror);
    const f = models.face.detectForVideo(source, time);
    if (f.faceBlendshapes && f.faceBlendshapes[0]) { out.face = face(f.faceBlendshapes[0].categories); if (mirror) { const v = out.face; v.lookx = -v.lookx; [v.lookxL, v.lookxR] = [-v.lookxR, -v.lookxL]; ['lookyL', 'blinkL', 'm_frontLL', 'squintL', 'openL'].forEach(k => { const o = k.slice(0, -1) + 'R'; [v[k], v[o]] = [v[o], v[k]]; }); } }
    if (f.facialTransformationMatrixes && f.facialTransformationMatrixes[0]) {
      const m = new (T().Matrix4)().fromArray(f.facialTransformationMatrixes[0].data), e = new (T().Euler)().setFromRotationMatrix(m, 'YXZ');
      out.head = [clamp(e.x * DEG, -40, 40), clamp((mirror ? -e.y : e.y) * DEG, -60, 60), clamp((mirror ? -e.z : e.z) * DEG, -35, 35)];
    }
    if (models.hand) { const h = models.hand.detectForVideo(source, time); (h.landmarks || []).forEach((pts, i) => { const label = h.handednesses[i][0].categoryName; out.hands[(label === 'Left') === mirror ? 'L' : 'R'] = handShape(h.worldLandmarks[i]); }); }
    return out;
  }
  // Puts a pose on the character, smoothing out the camera's jitter
  let held = {};
  function apply(e, r, ease) {
    const soft = (key, v) => (held[key] = held[key] === undefined ? v : held[key] + (v - held[key]) * ease);
    const F = {};
    if (r.F) Object.entries(r.F).forEach(([k, v]) => { F[k] = v.map((x, i) => soft(k + i, x)); });
    if (r.head) { const h = r.head.map((x, i) => soft('h' + i, x)); F.neck = [h[0] * 0.35, h[1] * 0.4, h[2] * 0.3]; F.head = [h[0] * 0.65, h[1] * 0.6, h[2] * 0.7]; }
    if (e.rig && Object.keys(F).length) { K.setPose(e, F); K.plantFeet(e, 0); }
    if (r.face) { const v = {}; Object.entries(r.face).forEach(([k, x]) => { v[e.id + '|f|' + k] = Math.round(held['f' + k] = held['f' + k] === undefined ? x : held['f' + k] + (x - held['f' + k]) * Math.min(1, ease * 1.6)); }); K.setMany(v); }
    if (e.bodyRig) { ['L', 'R'].forEach(s => { if (r.hands[s]) e.bodyRig.B['hand' + s] = r.hands[s]; }); window.StudioBody.update(e.bodyRig, true); }
    return F;
  }
  function record(e, takes) {
    K.mark();
    const fps = K.anim.fps, f0 = K.anim.frame >= K.anim.frames - 2 ? 0 : K.anim.frame, end = f0 + Math.ceil(takes[takes.length - 1].t * fps);
    if (end > K.anim.frames) K.anim.frames = Math.min(3600, end);
    const roles = [...new Set(takes.flatMap(k => Object.keys(k.F)))], faces = [...new Set(takes.flatMap(k => Object.keys(k.face || {})))];
    held = {}; let at = 0; const frames = [];
    for (let f = f0; f <= Math.min(end, K.anim.frames); f += 2) frames.push(f);
    const nearest = (f) => { const t = (f - f0) / fps; while (at < takes.length - 1 && takes[at + 1].t <= t) at++; return takes[at]; };
    if (roles.length && e.rig) K.bake(e, frames, roles, true, f => { const k = nearest(f); K.setPose(e, k.F); K.plantFeet(e, 0); });
    at = 0; faces.forEach(n => { at = 0; K.wipe([e.id + '|f|' + n], f0, end); frames.forEach(f => { const k = nearest(f); if (k.face) K.putKey(e.id + '|f|' + n, f, k.face[n], 'linear'); }); });
    at = 0; e.handTrack = frames.map(f => { const k = nearest(f); return { f, L: k.hands.L, R: k.hands.R }; });
    if (roles.length && e.rig) K.remember(e, 'Captured ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), f0, Math.min(end, K.anim.frames));
    K.showFrame(f0);
    return { from: f0, to: Math.min(end, K.anim.frames), keys: frames.length };
  }

  /* ---------------- the window */
  let box = null, video, say, level, go, rec, stream = null, running = false, takes = null, started = 0, seen = 0;
  const tell = (s) => { say.textContent = s; };
  function stop() { running = false; if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; if (video) { video.pause(); video.srcObject = null; video.removeAttribute('src'); } if (go) go.textContent = 'Start camera'; }
  function finish() {
    const e = K.needRig(), t = takes; takes = null; rec.textContent = 'Record';
    if (!e || !t || t.length < 3) return tell('Nothing was recorded. Make sure you are in the picture.');
    const r = record(e, t); tell('Recorded ' + ((r.to - r.from) / K.anim.fps).toFixed(1) + ' seconds onto ' + e.name + '. Close this and press play.'); api.redraw();
  }
  async function start(file) {
    const e = K.needRig(); if (!e) return tell('Pick a character with a body first (Animate, then Movie, or the Character studio).');
    stop(); tell('Getting ready. The first time takes a little while.');
    const L = LEVELS[level.value];
    try {
      await load(level.value);
      if (file) { video.src = URL.createObjectURL(file); video.loop = false; }
      else { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: L.w }, facingMode: 'user' }, audio: false }); video.srcObject = stream; }
      await video.play();
    } catch (err) { stop(); return tell(err && err.name === 'NotAllowedError' ? 'The camera was not allowed. Allow it in the address bar, or use a video file.' : err && err.name === 'NotFoundError' ? 'No camera found. Use a video file instead.' : 'Capture could not start: ' + (err.message || err)); }
    running = true; held = {}; go.textContent = 'Stop camera'; tell(file ? 'Reading your video.' : 'Step back so the camera sees as much of you as you want captured.');
    if (file) { takes = []; started = performance.now(); rec.textContent = 'Stop and keep'; }
    let last = 0;
    const tick = () => {
      if (!running) return;
      if (!box.d.open) return stop();
      const now = performance.now();
      if (now - last >= 1000 / L.fps && video.readyState >= 2) {
        last = now;
        try {
          const r = read(video, now, !file), F = apply(e, r, level.value === 'light' ? 0.7 : 0.55);
          seen = (r.F ? 1 : 0) + (r.face ? 2 : 0);
          if (takes) takes.push({ t: file ? video.currentTime : (now - started) / 1000, F, face: r.face, hands: r.hands });
          api.redraw();
          if (!takes) tell(['Looking for you.', 'Seeing your body.', 'Seeing your face.', 'Seeing body and face.'][seen] + (Object.keys(r.hands).length ? ' Hands: ' + Object.values(r.hands).join(', ') + '.' : ''));
          else tell('Recording: ' + takes[takes.length - 1].t.toFixed(1) + ' s');
        } catch (err) { stop(); return tell('Capture stopped: ' + (err.message || err)); }
      }
      if (file && video.ended) { running = false; finish(); return stop(); }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  function build() {
    box = dialog('mocapDialog', 'Motion capture');
    video = el('video'); video.muted = true; video.playsInline = true; video.style.cssText = 'width:240px;max-width:100%;transform:scaleX(-1);border-radius:8px;background:#000';
    say = el('p', 'hint', 'Your camera or a video moves the character: body, hands and face. The picture stays on this device.'); say.setAttribute('role', 'status');
    level = el('select', 'field'); Object.entries(LEVELS).forEach(([k, v]) => { const o = el('option', '', v.label); o.value = k; level.append(o); }); level.value = (navigator.hardwareConcurrency || 4) <= 4 ? 'light' : 'normal'; level.setAttribute('aria-label', 'Computer speed');
    go = button('Start camera', () => (stream ? stop() : (video.style.transform = 'scaleX(-1)', start())), 'btn primary');
    rec = button('Record', () => { if (takes) { finish(); return; } if (!running) return tell('Start the camera first.'); takes = []; started = performance.now(); rec.textContent = 'Stop and keep'; });
    const file = el('input'); file.type = 'file'; file.accept = 'video/*'; file.hidden = true; file.addEventListener('change', () => { if (file.files[0]) { video.style.transform = ''; start(file.files[0]); } file.value = ''; });
    const row = el('div', 'row'); row.append(go, rec, button('Use a video file', () => file.click()), level, file);
    box.body.append(video, say, row);
    box.d.addEventListener('close', stop);
  }
  function open() { if (!box) build(); box.d.showModal(); }
  return { open, load, read, apply, record, body, face, handShape };
};
