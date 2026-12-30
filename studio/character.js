/* Character and animation dock for MosaicScope Studio.
   Rigging, posing on the picture, face textures, motions, timeline and clip export.

   Every animatable value has a track id, and state.anim.keys[id] = [{ f, v, ease, m }]:
     <object>|rx ry rz s px py rough     <object>|b<bone>|x y z     <object>|hip|x y z
     <object>|f|mouth blink smile brow expr
     cam|…   light|…   shadow|…   photo|…   fx|…   t:<text>|…
   resolve(id) finds where the value lives, so sliders, auto-key, playback and undo share one path. */
window.StudioCharacter = function (api) {
  'use strict';
  const { state, render, sel3D, applyFK, syncFK, skinnedMeshes, viewportContainer, glCanvas } = api;
  const anim = state.anim;
  const RAD = Math.PI / 180;
  const three = () => window.ThreeKit.THREE;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LIB = {
    mp4: 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.mjs',
    gif: 'https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js',
    vision: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21',
    face: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
  };

  let isOpen = false, tab = 'easy', joints = null, mirrorJoints = true, selHandle = null, drag = null;
  const active = () => { const e = sel3D(); return e && e.kind === 'model' ? e : null; };
  const rigged = () => { const e = active(); if (!e) return null; ensure(e); return e.bones.length ? e : null; };

  function ensure(e) {
    if (!e.bones) api.initBones(e);
    if (!e.hip) e.hip = { x: 0, y: 0, z: 0 };
    if (e.bones.length && e.rigFor !== e.bones) { e.rigFor = e.bones; e.rig = readRig(e); }
  }

  /* ---------------------------------------------------------------- TRACKS */
  const OBJ = ['rx', 'ry', 'rz', 's', 'px', 'py', 'pz', 'sx', 'sy', 'sz', 'rough'], LAMP = ['power', 'cone'];
  const TEXT = ['x', 'y', 'size', 'arc', 'warpAmt', 'reveal', 'opacity'];
  const CAM = ['az', 'tilt', 'zoom', 'x', 'y', 'z', 'roll', 'lens'];
  const FACE = ['mouth', 'blink', 'smile', 'brow', 'expr', 'wide', 'press', 'tongue', 'puff', 'sneer', 'lookx', 'looky', 'bare', 'bite', 'lookxL', 'lookxR', 'lookyL', 'lookyR', 'blinkL', 'blinkR', 'tongueSide', 'tongueUp', 'tongueWide', 'squintL', 'squintR', 'openL', 'openR', 'pupil'], MU = window.StudioMuscles;
  const faceIds = (e) => e.head ? FACE.concat(MU.TRACKS) : FACE;
  const NAMES = {
    rx: 'Tilt', ry: 'Turn', rz: 'Roll', s: 'Size', px: 'Left / right', py: 'Up / down', pz: 'Back / forward', sx: 'Width', sy: 'Height', sz: 'Depth', power: 'Brightness', cone: 'Beam width', lens: 'Lens', rough: 'Roughness',
    az: 'Orbit', tilt: 'Height', zoom: 'Zoom', roll: 'Roll', int: 'Brightness', el: 'Height', x: 'X', y: 'Y', z: 'Z',
    size: 'Size', arc: 'Arc', warpAmt: 'Warp', reveal: 'Letters shown', opacity: 'Opacity', strength: 'Shadow strength', pos: 'Shadow position',
    mouth: 'Mouth open', blink: 'Blink', smile: 'Smile', brow: 'Eyebrows', expr: 'Expression', wide: 'Round / wide', press: 'Lips together', tongue: 'Tongue', puff: 'Puffed cheeks', sneer: 'Snarl', bare: 'Show the teeth', bite: 'Lip on the teeth', ...MU.LABELS, lookx: 'Eyes left / right', looky: 'Eyes up / down', lookxL: 'Left eye, left / right', lookxR: 'Right eye, left / right', lookyL: 'Left eye, up / down', lookyR: 'Right eye, up / down', blinkL: 'Left lid', blinkR: 'Right lid', tongueSide: 'Tongue left / right', tongueUp: 'Tongue curl up / down', tongueWide: 'Tongue wide / narrow', squintL: 'Left squint', squintR: 'Right squint', openL: 'Left eye wide', openR: 'Right eye wide', pupil: 'Pupil size', filterIntensity: 'Filter'
  };
  const objOf = (id) => state.objs3D.find(x => x.id === id.split('|')[0]);

  // A face is a picture on the head, 3D parts, or both; they share one set of values
  const hasFace = (e) => !!(e.face || e.parts || e.head);

  function resolve(id) {
    const p = id.split('|');
    if (p[0] === 'cam') return [state.cam3, p[1]];
    if (p[0] === 'light') return [state.light3, p[1]];
    if (p[0] === 'shadow') return [state.shadow3, p[1]];
    if (p[0] === 'photo') return [state.global, p[1]];
    if (p[0] === 'fx') return [state, p[1]];
    if (p[0].startsWith('t:')) { const t = state.texts.find(x => 't:' + x.id === p[0]); return t ? [t, p[1]] : null; }
    const e = state.objs3D.find(x => x.id === p[0]);
    if (!e) return null;
    if (p[1] === 'hip') { ensure(e); return [e.hip, p[2]]; }
    if (p[1] === 'f') return hasFace(e) ? [api.faceParts().values(e), p[2]] : null;
    if (p.length === 3) { ensure(e); const b = e.bones[+p[1].slice(1)]; return b ? [b.userData.fk, p[2]] : null; }
    return [e, p[1]];
  }
  const get = (id) => { const r = resolve(id); return r ? +r[0][r[1]] || 0 : 0; };

  function allIds() {
    const out = [];
    CAM.forEach(k => out.push('cam|' + k));
    ['az', 'el', 'int'].forEach(k => out.push('light|' + k));
    ['strength', 'pos'].forEach(k => out.push('shadow|' + k));
    Object.keys(state.global).forEach(k => { if (typeof state.global[k] === 'number') out.push('photo|' + k); });
    out.push('fx|filterIntensity');
    state.texts.forEach(t => TEXT.forEach(k => out.push('t:' + t.id + '|' + k)));
    state.objs3D.forEach(e => {
      OBJ.forEach(k => out.push(e.id + '|' + k));
      if (e.kind === 'light') LAMP.forEach(k => out.push(e.id + '|' + k));
      if (hasFace(e)) faceIds(e).forEach(k => out.push(e.id + '|f|' + k));
      if (e.kind !== 'model') return;
      ensure(e);
      if (!e.bones.length) return;
      ['x', 'y', 'z'].forEach(k => out.push(e.id + '|hip|' + k));
      e.bones.forEach((b, i) => ['x', 'y', 'z'].forEach(k => out.push(e.id + '|b' + i + '|' + k)));
    });
    return out;
  }

  // Writes values into the scene, then refreshes only what they touch
  function setMany(vals) {
    const bones = new Set(), hips = new Set(), faces = new Set(), looks = new Set();
    let text = false;
    Object.keys(vals).forEach(id => {
      const r = resolve(id), p = id.split('|');
      if (!r) return;
      r[0][r[1]] = vals[id];
      if (p[0].startsWith('t:')) text = true;
      else if (p[0] === 'photo') {
        const s = document.getElementById('param-' + p[1]), t = document.getElementById('val-' + p[1]);
        if (s) s.value = vals[id];
        if (t) t.textContent = Math.round(vals[id] * 100) / 100;
      } else if (p[1] === 'hip') hips.add(objOf(id));
      else if (p[1] === 'f') faces.add(objOf(id));
      else if (p[1] === 'rough') looks.add(objOf(id));
      else if (p.length === 3) bones.add(objOf(id).bones[+p[1].slice(1)]);
    });
    hips.forEach(applyHip);
    bones.forEach(applyFK);
    faces.forEach(drawFace);
    looks.forEach(e => e.root.traverse(o => { if (o.isMesh && !o.userData.decal && e.look !== 'original' && 'roughness' in o.material) o.material.roughness = e.rough; }));
    if (text) { api.drawTexts(); if (!anim.playing && !anim.exporting) api.updateTextPanel(); }
    state.obj3DDirty = true;
  }

  const slopeAt = (keys, i) => {
    const k = keys[i], a = keys[i - 1], b = keys[i + 1];
    if (k.m !== undefined) return k.m;
    if (!a || !b) {
      // A track that ends where it began is a loop: carry the slope across the join
      const n = keys.length, z = keys[n - 1];
      if (n < 4 || Math.abs(keys[0].v - z.v) > 1e-3) return 0;
      return (keys[1].v - keys[n - 2].v) / Math.max(1, keys[1].f - keys[0].f + z.f - keys[n - 2].f);
    }
    return (b.v - a.v) / Math.max(1, b.f - a.f);
  };
  function evalTrack(keys, f) {
    if (f <= keys[0].f) return keys[0].v;
    const last = keys[keys.length - 1];
    if (f >= last.f) return last.v;
    let i = 0;
    while (keys[i + 1].f <= f) i++;
    const a = keys[i], b = keys[i + 1], n = b.f - a.f;
    let t = (f - a.f) / n;
    if (a.ease === 'hold') return a.v;
    if (a.ease === 'curve') {
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * a.v + (t3 - 2 * t2 + t) * n * slopeAt(keys, i) + (3 * t2 - 2 * t3) * b.v + (t3 - t2) * n * slopeAt(keys, i + 1);
    }
    if (a.ease === 'smooth') t = t * t * (3 - 2 * t);
    else if (a.ease === 'over') { const s = 1.9, u = t - 1; t = 1 + (s + 1) * u * u * u + s * u * u; }
    else if (a.ease === 'bounce') {
      const q = 7.5625, d = 2.75;
      t = t < 1 / d ? q * t * t : t < 2 / d ? q * (t -= 1.5 / d) * t + 0.75 : t < 2.5 / d ? q * (t -= 2.25 / d) * t + 0.9375 : q * (t -= 2.625 / d) * t + 0.984375;
    }
    return a.v + (b.v - a.v) * t;
  }

  let snap = {};
  const syncSnap = () => { snap = {}; allIds().forEach(id => { snap[id] = get(id); }); };

  function valuesAt(f, only) {
    const v = {};
    Object.keys(anim.keys).forEach(id => { if (anim.keys[id].length && (!only || only(id)) && resolve(id)) v[id] = evalTrack(anim.keys[id], f); });
    return v;
  }
  function applyFrame(f) {
    anim.frame = f;
    if (api.physics().active()) state.obj3DDirty = true;
    const vals = valuesAt(f);
    (anim.hidden || []).forEach(id => { delete vals[id]; });
    setMany(vals);
    if (window.weapons) window.weapons.seek(f, anim.playing || anim.exporting);
    if (window.cars) window.cars.seek(f);
    if (!anim.playing && !anim.exporting) syncSnap();
  }

  function putKey(id, f, v, ease) {
    const arr = anim.keys[id] || (anim.keys[id] = []);
    // The keys are in frame order, so the place is found by halving and nothing is ever sorted again
    let lo = 0, hi = arr.length;
    if (hi && arr[hi - 1].f < f) lo = hi;
    else while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid].f < f) lo = mid + 1; else hi = mid; }
    if (arr[lo] && arr[lo].f === f) { arr[lo].v = v; return arr[lo]; }
    const prev = arr[lo - 1];
    const n = { f, v, ease: ease || (prev && prev.ease) || 'smooth' };
    arr.splice(lo, 0, n);
    return n;
  }
  // The three axes of a joint are keyed together, or they would blend from different frames
  const siblings = (id) => { const p = id.split('|'); return p.length === 3 && p[1] !== 'f' ? ['x', 'y', 'z'].map(a => p[0] + '|' + p[1] + '|' + a) : [id]; };

  // Auto-key: whatever changed since the last look gets a key at the playhead. A first change after
  // frame 0 also keys the old value at the start. At frame 0 a change just sets the starting value.
  function record() {
    if (anim.playing || anim.exporting || drag === 'joints') return;
    if (!isOpen || !anim.autokey) { syncSnap(); return; }
    let hit = false;
    const done = new Set();
    allIds().forEach(id => {
      const v = get(id), was = snap[id];
      if (was === undefined || Math.abs(v - was) < 1e-5 || done.has(id)) { return; }
      siblings(id).forEach(s => {
        done.add(s);
        const has = anim.keys[s] && anim.keys[s].length;
        if (!has && anim.frame === 0) return;
        if (!has) putKey(s, 0, snap[s] === undefined ? get(s) : snap[s]);
        putKey(s, anim.frame, get(s));
        hit = true;
      });
    });
    syncSnap();
    if (hit) drawTimeline();
  }

  /* ---------------------------------------------------------------- UNDO */
  const past = [];
  // What a movie changes on its actors, so undo can put it back
  const ACTOR = ['name', 'head', 'body', 'dress', 'shape', 'parts', 'cast', 'soft', 'talks', 'voice', 'voicePitch', 'vox', 'song'];
  function mark(movie) {
    const vals = {};
    allIds().forEach(id => { vals[id] = get(id); });
    past.push({ keys: JSON.stringify(anim.keys), vals, frame: anim.frame, frames: anim.frames, movie: typeof movie === 'string' ? movie : JSON.stringify(api.movie().data() || null), actors: JSON.stringify(state.objs3D.filter(e => e.head).map(e => [e.id, ...ACTOR.map(k => e[k] === undefined ? null : e[k])])) });
    if (past.length > 40) past.shift();
  }
  function undo() {
    const u = past.pop();
    if (!u) { say('Nothing to undo.'); return; }
    anim.keys = JSON.parse(u.keys);
    anim.frame = u.frame; anim.frames = u.frames;
    api.movie().restore(JSON.parse(u.movie));
    JSON.parse(u.actors).forEach(([id, ...v]) => { const e = state.objs3D.find(o => o.id === id); if (!e) return; ACTOR.forEach((k, i) => { e[k] = v[i] === null ? undefined : v[i]; }); e.partsFor = null; });
    selKeys = [];
    setMany(u.vals);
    syncSnap();
    render();
    refresh();
  }

  /* ---------------------------------------------------------------- SKELETON
     Works out which bone is which, and a body frame (X = the character's left, Y = up, Z = forward)
     so motions, mirroring and copying work on any skeleton, whatever way its bones point. */
  const PARENT = {
    hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck',
    LArm: 'chest', LFore: 'LArm', LHand: 'LFore', RArm: 'chest', RFore: 'RArm', RHand: 'RFore',
    LThigh: 'hips', LShin: 'LThigh', LFoot: 'LShin', RThigh: 'hips', RShin: 'RThigh', RFoot: 'RShin'
  };
  const ROLES = Object.keys(PARENT);
  const depthOf = (b) => { let d = 0; while (b.parent) { d++; b = b.parent; } return d; };
  const inside = (b, top) => { while (b) { if (b === top) return true; b = b.parent; } return false; };

  function findRoles(bones) {
    if (bones[0] && bones[0].userData.role) {
      const r = {};
      bones.forEach(b => { r[b.userData.role] = b; });
      return r;
    }
    const skip = /finger|thumb|index|middle|ring|pinky|little|twist|pole|target|ctrl|helper|(^|[^a-z])(ik|end|tip|nub)([^a-z]|$)|end$|[LR]\d{3}$/i;
    const side = (n) => /left/i.test(n) || /(^|[^a-zA-Z])[lL]([^a-zA-Z]|$)/.test(n) || /[a-z]L\d*$/.test(n) ? 'L'
      : /right/i.test(n) || /(^|[^a-zA-Z])[rR]([^a-zA-Z]|$)/.test(n) || /[a-z]R\d*$/.test(n) ? 'R' : '';
    // FBX files can nest each bone inside another of the same name; the outer one moves both
    const clean = bones.filter(b => !(b.parent && b.parent.isBone && b.parent.name === b.name)).map(b => ({ b, n: b.name.replace(/^.*mixamorig\d*:?/i, '').replace(/^(skeleton|armature|bip\d*)[_ ]?/i, ''), d: depthOf(b) }))
      .filter(x => !skip.test(x.n)).sort((a, b) => a.d - b.d);
    const r = {};
    ['L', 'R'].forEach(s => {
      const mine = clean.filter(x => side(x.n) === s);
      let arm = mine.filter(x => /arm|shoulder|clav|collar|elbow|wrist|hand/i.test(x.n));
      const noCollar = arm.filter(x => !/clav|collar|shoulder/i.test(x.n));
      if (noCollar.length >= 2) arm = noCollar;
      const leg = mine.filter(x => /leg|thigh|calf|shin|knee|foot|ankle|toe|hip/i.test(x.n));
      const chain = (list) => list.reduce((c, x) => (!c.length || inside(x.b, c[c.length - 1]) ? c.concat(x.b) : c), []);
      const a = chain(arm), l = chain(leg);
      [r[s + 'Arm'], r[s + 'Fore'], r[s + 'Hand']] = a;
      [r[s + 'Thigh'], r[s + 'Shin'], r[s + 'Foot']] = l;
    });
    if (!r.LThigh || !r.RThigh || !r.LShin || !r.RShin || !r.LFoot || !r.RFoot) return null;
    const join = (a, b) => { let p = a.parent; while (p && !inside(b, p)) p = p.parent; return p && p.isBone ? p : null; };
    r.hips = join(r.LThigh, r.RThigh);
    if (!r.hips) return null;
    const mid = clean.filter(x => !side(x.n));
    const necks = mid.filter(x => /neck/i.test(x.n)), heads = mid.filter(x => /head/i.test(x.n));
    r.head = heads[0] ? heads[0].b : necks.length > 1 ? necks[necks.length - 1].b : undefined;
    r.neck = necks[0] && necks[0].b !== r.head ? necks[0].b : undefined;
    r.chest = r.LArm && r.RArm ? join(r.LArm, r.RArm) : undefined;
    if (r.chest === r.hips) r.chest = undefined;
    const top = r.chest || r.neck || r.head;
    if (top) {
      const path = [];
      for (let b = top.parent; b && b !== r.hips; b = b.parent) path.unshift(b);
      if (path[0] && inside(path[0], r.hips)) r.spine = path[0];
    }
    if (!r.head) return null;
    return r;
  }

  // New bones for a body that was made again: the pose and the motion carry over
  function rebone(e, change) {
    const fk = e.bones && e.bones.length ? e.bones.map(b => ({ ...b.userData.fk })) : e.fk0, hip = e.hip;
    delete e.fk0;
    change();
    e.bones = null; e.rig = null; e.rigFor = null; e.hip = null;
    ensure(e);
    if (!fk || fk.length !== e.bones.length) return;
    e.posed = true;
    e.bones.forEach((b, i) => { b.userData.fk = fk[i]; applyFK(b); });
    if (hip) { e.hip = hip; applyHip(e); }
  }
  // At ease: weight on one leg, elbows soft, arms a little away from the body
  const EASE = { hips: [0, 0, 1.5], spine: [1, 0, -2], chest: [-1, 0, -0.5], head: [1, 0, 1], LArm: [3, 0, 9], RArm: [1, 0, -9], LFore: [-16, 6, 0], RFore: [-20, -6, 0], LHand: [-4, 0, -3], RHand: [-4, 0, 3], LThigh: [-2, 0, 4], RThigh: [1, 0, -4], LShin: [5, 0, 0], RShin: [1, 0, 0], LFoot: [-3, 0, -5], RFoot: [-2, 0, 3] };
  const HOLD = { R: { RArm: [-22, 0, -10], RFore: [-78, -8, 0], RHand: [0, 0, 0] }, L: { LArm: [-22, 0, 10], LFore: [-78, 8, 0], LHand: [0, 0, 0] } };
  function standing(e) { ensure(e); if (!e.rig || e.posed) { e.posed = false; return; } const F = Object.assign({}, FULL, EASE); if (e.parts) ['held', 'held2'].forEach((t, i) => { if (e.parts.items.some(p => p.type === t)) Object.assign(F, HOLD[i ? 'L' : 'R']); }); setPose(e, F); plantFeet(e, 0); syncSnap(); }
  function holdPose(e, side) { ensure(e); if (!e.rig) return; setPose(e, Object.assign(getPose(e), HOLD[side])); syncSnap(); state.obj3DDirty = true; }

  function atRest(e, fn) {
    const keep = e.bones.map(b => Object.assign({}, b.userData.fk)), hip = e.hip;
    e.hip = { x: 0, y: 0, z: 0 };
    if (e.rig) applyHip(e);
    e.bones.forEach(b => { b.quaternion.copy(b.userData.rest); });
    e.root.updateMatrixWorld(true);
    const out = fn();
    e.hip = hip;
    if (e.rig) applyHip(e);
    e.bones.forEach((b, i) => { b.userData.fk = keep[i]; applyFK(b); });
    e.root.updateMatrixWorld(true);
    return out;
  }

  function readRig(e) {
    const T = three(), roles = findRoles(e.bones);
    if (!roles) return null;
    e.rig = null;
    return atRest(e, () => {
      const inv = e.root.matrixWorld.clone().invert(), hq = e.root.getWorldQuaternion(new T.Quaternion()).invert();
      const pos = (b) => new T.Vector3().setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv);
      const p = {};
      ROLES.forEach(r => { if (roles[r]) p[r] = pos(roles[r]); });
      const Y = p.head.clone().sub(p.hips).normalize();
      const X = p.LThigh.clone().sub(p.RThigh);
      if (p.LArm && p.RArm) X.add(p.LArm.clone().sub(p.RArm));
      X.addScaledVector(Y, -X.dot(Y)).normalize();
      const Z = X.clone().cross(Y);
      const qB = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)), qBi = qB.clone().invert();
      const toBody = (v) => v.clone().applyQuaternion(qBi);
      const S = {}, body = {};
      ROLES.forEach(r => {
        if (!roles[r]) return;
        S[r] = qBi.clone().multiply(hq).multiply(roles[r].getWorldQuaternion(new T.Quaternion()));
        body[r] = toBody(p[r]);
      });
      const H = body.head.y - Math.min(body.LFoot.y, body.RFoot.y);
      // N: the turn that brings each arm from its bind pose (T, A or down) to hanging at the side
      const N = {}, one = new T.Quaternion();
      ROLES.forEach(r => { N[r] = one; });
      [['L', 1], ['R', -1]].forEach(([s, k]) => {
        const a = body[s + 'Arm'], f = body[s + 'Fore'], h = body[s + 'Hand'];
        if (!a || !f) return;
        const down = new T.Vector3(0.14 * k, -1, 0).normalize();
        N[s + 'Arm'] = new T.Quaternion().setFromUnitVectors(f.clone().sub(a).normalize(), down);
        N[s + 'Fore'] = N[s + 'Hand'] = h ? new T.Quaternion().setFromUnitVectors(h.clone().sub(f).normalize(), down) : N[s + 'Arm'];
      });
      // Heel and toe points, held in each foot bone's space, keep the feet on the floor
      const soles = [];
      ['LFoot', 'RFoot'].forEach(r => [-0.03, 0.12].forEach(z => {
        const v = body[r].clone().add(new T.Vector3(0, -0.04 * H, z * H)).applyQuaternion(qB).applyMatrix4(e.root.matrixWorld);
        soles.push([roles[r], roles[r].worldToLocal(v)]);
      }));
      const hipsLocal = roles.hips.position.clone();
      const parentInv = inv.clone().multiply(roles.hips.parent.matrixWorld).invert();
      const rig = { roles, qB, qBi, S, N, H, soles, hipsLocal, parentInv, body };
      rig.floor = lowest(e, rig);
      return rig;
    });
  }

  function lowest(e, rig) {
    const T = three(), inv = e.root.matrixWorld.clone().invert();
    return Math.min(...rig.soles.map(([b, v]) => b.localToWorld(v.clone()).applyMatrix4(inv).applyQuaternion(rig.qBi).y));
  }

  // Moves the hips off their rest position. Units are body heights, along the body's own axes.
  function applyHip(e) {
    if (!e.rig || !e.hip) return;
    const g = e.rig, T = three(), v = new T.Vector3(e.hip.x, e.hip.y, e.hip.z).multiplyScalar(g.H).applyQuaternion(g.qB);
    const o = new T.Vector3(0, 0, 0).applyMatrix4(g.parentInv);
    g.roles.hips.position.copy(g.hipsLocal).add(v.applyMatrix4(g.parentInv).sub(o));
    g.roles.hips.updateMatrixWorld(true);
  }

  const vecToQuat = (v) => {
    const T = three(), a = Math.hypot(v[0], v[1], v[2]);
    return a < 1e-6 ? new T.Quaternion() : new T.Quaternion().setFromAxisAngle(new T.Vector3(v[0] / a, v[1] / a, v[2] / a), a * RAD);
  };
  const quatToVec = (q) => {
    const w = q.w < 0 ? -1 : 1, s = Math.hypot(q.x, q.y, q.z);
    if (s < 1e-7) return [0, 0, 0];
    const a = 2 * Math.atan2(s, q.w * w) / RAD * w / s;
    return [q.x * a, q.y * a, q.z * a];
  };
  const parentRole = (g, r) => { let p = PARENT[r]; while (p && !g.roles[p]) p = PARENT[p]; return p; };

  // A pose is { role: [x, y, z] } in degrees, measured from standing with the arms down
  function setPose(e, F) {
    const g = e.rig;
    ROLES.forEach(r => {
      const b = g.roles[r];
      if (!b) return;
      const p = parentRole(g, r), chain = [r];
      for (let q = PARENT[r]; q && q !== p; q = PARENT[q]) chain.unshift(q);
      if (!chain.some(c => F[c])) return;
      const D = p ? g.N[p].clone().invert() : vecToQuat([0, 0, 0]);
      chain.forEach(c => { if (F[c]) D.multiply(vecToQuat(F[c])); });
      D.multiply(g.N[r]);
      b.quaternion.copy(b.userData.rest).multiply(g.S[r].clone().invert().multiply(D).multiply(g.S[r]));
      b.updateMatrixWorld(true);
      syncFK(b);
    });
  }
  function getPose(e) {
    const g = e.rig, F = {};
    ROLES.forEach(r => {
      const b = g.roles[r];
      if (!b) return;
      const f = b.userData.fk, p = parentRole(g, r);
      const D = g.S[r].clone().multiply(vecToQuat([f.x, f.y, f.z])).multiply(g.S[r].clone().invert());
      F[r] = quatToVec((p ? g.N[p].clone() : vecToQuat([0, 0, 0])).multiply(D).multiply(g.N[r].clone().invert()));
    });
    return F;
  }
  const swap = (r) => r[0] === 'L' ? 'R' + r.slice(1) : /^R[A-Z]/.test(r) ? 'L' + r.slice(1) : r;
  const mirrored = (F) => { const o = {}; Object.keys(F).forEach(r => { const v = F[r]; o[swap(r)] = [v[0], -v[1], -v[2]]; }); return o; };
  function plantFeet(e, lift) {
    e.hip.y = 0;
    applyHip(e);
    e.hip.y = (e.rig.floor - lowest(e, e.rig)) / e.rig.H + (lift || 0);
    applyHip(e);
  }

  /* ---------------------------------------------------------------- HUMANOID AUTO-RIG */
  const JOINTS = ['hips', 'spine', 'chest', 'neck', 'head', 'top', 'LArm', 'LFore', 'LHand', 'RArm', 'RFore', 'RHand', 'LThigh', 'LShin', 'LFoot', 'RThigh', 'RShin', 'RFoot'];
  const JLINES = [['hips', 'spine'], ['spine', 'chest'], ['chest', 'neck'], ['neck', 'head'], ['head', 'top'], ['chest', 'LArm'], ['LArm', 'LFore'], ['LFore', 'LHand'], ['chest', 'RArm'], ['RArm', 'RFore'], ['RFore', 'RHand'], ['hips', 'LThigh'], ['LThigh', 'LShin'], ['LShin', 'LFoot'], ['hips', 'RThigh'], ['RThigh', 'RShin'], ['RShin', 'RFoot']];
  const LABEL = { hips: 'Hips', spine: 'Belly', chest: 'Chest', neck: 'Neck', head: 'Chin', top: 'Head top', Arm: 'shoulder', Fore: 'elbow', Hand: 'wrist', Thigh: 'hip', Shin: 'knee', Foot: 'ankle' };
  const jointLabel = (r) => LABEL[r] || (r[0] === 'L' ? 'Left ' : 'Right ') + LABEL[r.slice(1)];

  function eachVertex(e, fn) {
    const T = three(), v = new T.Vector3();
    e.root.updateMatrixWorld(true);
    e.root.traverse(o => {
      if (!o.isMesh || o.userData.decal) return;
      const n = o.geometry.attributes.position.count;
      for (let i = 0; i < n; i++) {
        o.getVertexPosition(i, v);
        fn(v.applyMatrix4(o.matrixWorld), o, i);
      }
    });
  }

  // Reads the body shape from the front. World axes: x = right on screen, y = up, z = toward the viewer.
  function findJoints() {
    const e = active();
    if (!e) { say('Import or select a 3D character first.'); return; }
    if (e.bones && e.bones.length) atRest(e, () => { scan(e); }); else { api.place3D(api.ensureRenderer3D(), state.imgWidth / state.imgHeight); scan(e); }
    say('Drag any dot that is off, then press Build skeleton.');
    render();
    drawTab();
  }
  function scan(e) {
    const pts = [];
    let n = 0;
    eachVertex(e, () => { n++; });
    const every = Math.max(1, Math.floor(n / 30000));
    let c = 0;
    eachVertex(e, v => { if (c++ % every === 0) pts.push([v.x, v.y, v.z]); });
    if (!pts.length) { say('No mesh found in this model.'); return; }
    const ys = pts.map(p => p[1]).sort((a, b) => a - b), y0 = ys[0], H = (ys[ys.length - 1] - y0) || 1;
    const band = (a, b, f) => pts.filter(p => p[1] >= y0 + a * H && p[1] <= y0 + b * H && (!f || f(p)));
    const avg = (l, k, d) => l.length ? l.reduce((s, p) => s + p[k], 0) / l.length : d;
    const headPts = band(0.9, 1), cx = (Math.min(...headPts.map(p => p[0])) + Math.max(...headPts.map(p => p[0]))) / 2;
    // The neck is the narrowest slice between the shoulders and the head
    let neckY = 0.83, best = Infinity;
    const headW = Math.max(...band(0.86, 0.96).map(p => Math.abs(p[0] - cx)), 0.03 * H);
    for (let s = 0.62; s < 0.9; s += 0.02) {
      const l = band(s - 0.012, s + 0.012);
      if (l.length < 6) continue;
      const w = Math.max(...l.map(p => Math.abs(p[0] - cx)));
      if (w < best) { best = w; neckY = s; }
    }
    if (best > headW * 0.95) neckY = 0.83;
    const at = (x, y) => {
      const near = pts.filter(p => Math.hypot(p[0] - x, p[1] - y) < 0.05 * H);
      if (!near.length) return avg(pts, 2, 0);
      const z = near.map(p => p[2]);
      return (Math.min(...z) + Math.max(...z)) / 2;
    };
    const P = {}, put = (r, x, y) => { P[r] = { x, y, z: at(x, y) }; };
    const Y = (k) => y0 + k * H, hipY = 0.53 * Math.min(1, neckY / 0.8), shY = neckY - 0.025;
    put('hips', cx, Y(hipY)); put('spine', cx, Y(hipY + (neckY - hipY) * 0.33)); put('chest', cx, Y(hipY + (neckY - hipY) * 0.68));
    put('neck', cx, Y(neckY)); put('head', cx, Y(neckY + (1 - neckY) * 0.24)); put('top', cx, Y(0.995));
    [['L', 1], ['R', -1]].forEach(([s, k]) => {
      const far = Math.max(...pts.map(p => (p[0] - cx) * k));
      const out = pts.filter(p => (p[0] - cx) * k > far * (far > 0.3 * H ? 0.97 : 0.75) && p[1] > Y(0.3));
      out.sort((a, b) => a[1] - b[1]);
      const tip = far > 0.3 * H ? [avg(out, 0, cx + far * k), avg(out, 1, Y(shY))] : [out[0] ? out[0][0] : cx + far * k, out[0] ? out[0][1] : Y(0.42)];
      const sx = cx + k * Math.min(0.11 * H, far * 0.7), sy = Y(shY);
      put(s + 'Arm', sx, sy);
      put(s + 'Fore', sx + (tip[0] - sx) * 0.42, sy + (tip[1] - sy) * 0.42);
      put(s + 'Hand', sx + (tip[0] - sx) * 0.77, sy + (tip[1] - sy) * 0.77);
      const mine = (p) => (p[0] - cx) * k > 0.005 * H && (p[0] - cx) * k < 0.3 * H;
      const ankle = avg(band(0.03, 0.08, mine), 0, cx + k * 0.06 * H), knee = avg(band(0.22, 0.3, mine), 0, cx + k * 0.06 * H);
      put(s + 'Thigh', cx + (knee - cx) * 0.95, Y(hipY - 0.02));
      put(s + 'Shin', knee, Y(0.52 * hipY)); put(s + 'Foot', ankle, Y(0.055));
    });
    joints = { e, P, H, cx, at };
  }

  const segDist = (p, a, b) => {
    const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = x * x + y * y + z * z || 1e-9;
    const t = clamp(((p.x - a.x) * x + (p.y - a.y) * y + (p.z - a.z) * z) / l, 0, 1);
    return Math.hypot(p.x - a.x - x * t, p.y - a.y - y * t, p.z - a.z - z * t);
  };

  function buildSkeleton() {
    if (!joints) return;
    const T = three(), { e, P, H, cx } = joints;
    const model = e.root.children[0];
    if (e.bones && e.bones.length) flatten(e);
    removeFaceMeshes(e);
    e.root.updateMatrixWorld(true);
    Object.keys(anim.keys).forEach(id => { if (new RegExp('^' + e.id + '\\|(b\\d+|hip)\\|').test(id)) delete anim.keys[id]; });
    const V = (r) => new T.Vector3(P[r].x, P[r].y, P[r].z);
    const bones = ROLES.map(r => { const b = new T.Bone(); b.userData.role = r; b.name = r.replace(/^L(?=[A-Z])/, 'Left').replace(/^R(?=[A-Z])/, 'Right'); return b; });
    const byRole = Object.fromEntries(ROLES.map((r, i) => [r, bones[i]]));
    ROLES.forEach(r => {
      const at = model.worldToLocal(V(r));
      if (PARENT[r]) { byRole[r].position.copy(at.sub(model.worldToLocal(V(PARENT[r])))); byRole[PARENT[r]].add(byRole[r]); }
      else { byRole[r].position.copy(at); model.add(byRole[r]); }
    });
    model.updateMatrixWorld(true);
    // Each bone owns the skin near its segments, measured against how thick that body part is
    const seg = [], add = (r, a, b, rad) => seg.push([ROLES.indexOf(r), a, b, rad * H]);
    const ext = (a, b, k) => b.clone().add(b.clone().sub(a).multiplyScalar(k));
    add('hips', V('hips'), V('spine'), 0.085); add('hips', V('LThigh'), V('RThigh'), 0.075);
    add('spine', V('spine'), V('chest'), 0.09); add('chest', V('chest'), V('neck'), 0.09);
    add('chest', V('LArm').lerp(V('chest'), 0.35), V('RArm').lerp(V('chest'), 0.35), 0.06);
    add('neck', V('neck'), V('head'), 0.045); add('head', V('head'), V('top'), 0.1);
    ['L', 'R'].forEach(s => {
      add(s + 'Arm', V(s + 'Arm'), V(s + 'Fore'), 0.04); add(s + 'Fore', V(s + 'Fore'), V(s + 'Hand'), 0.035);
      add(s + 'Hand', V(s + 'Hand'), ext(V(s + 'Fore'), V(s + 'Hand'), 0.5), 0.035);
      add(s + 'Thigh', V(s + 'Thigh'), V(s + 'Shin'), 0.06); add(s + 'Shin', V(s + 'Shin'), V(s + 'Foot'), 0.045);
      add(s + 'Foot', V(s + 'Foot'), V(s + 'Foot').add(new T.Vector3(0, -0.03 * H, 0.11 * H)), 0.04);
    });
    const nb = ROLES.length, headI = ROLES.indexOf('head'), hy0 = P.neck.y, hy1 = P.head.y + 0.02 * H;
    const sideOf = ROLES.map(r => /^L[A-Z]/.test(r) ? 1 : /^R[A-Z]/.test(r) ? -1 : 0);
    const skeleton = new T.Skeleton(bones), meshes = [];
    model.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) meshes.push(o); });
    const p = new T.Vector3();
    meshes.forEach(m => {
      const g = m.geometry.clone(), pos = g.attributes.position, n = pos.count;
      const W = new Float32Array(n * nb), weld = new Int32Array(n), cells = new Map();
      const q = 1e5 / H, at = new Float32Array(n * 3);
      for (let v = 0; v < n; v++) {
        p.fromBufferAttribute(pos, v).applyMatrix4(m.matrixWorld).toArray(at, v * 3);
        const key = Math.round(p.x * q) + ',' + Math.round(p.y * q) + ',' + Math.round(p.z * q);
        if (!cells.has(key)) cells.set(key, v);
        weld[v] = cells.get(key);
      }
      const near = n > 250000 ? null : neighbours(weld, g);
      const arms = near ? ['L', 'R'].map((s, i) => ({ side: 1 - 2 * i, L: V(s + 'Arm').distanceTo(V(s + 'Hand')), d: alongSkin(at, weld, near, V(s + 'Hand'), 0.08 * H) })) : [];
      const ease = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
      for (let v = 0; v < n; v++) {
        p.fromArray(at, v * 3);
        let sum = 0;
        for (const [bi, a, b, rad] of seg) {
          // Limbs of one side do not reach across the middle of the body
          const over = -(p.x - cx) * sideOf[bi] / H;
          if (sideOf[bi] && over > 0.02) continue;
          const w = Math.pow(Math.max(segDist(p, a, b) / rad, 0.15), -6);
          if (w > W[v * nb + bi]) { sum += w - W[v * nb + bi]; W[v * nb + bi] = w; }
        }
        // An arm resting against the body is close in space but far along the skin
        arms.forEach(a => {
          const d = a.d && a.d[weld[v]];
          if (!d && d !== 0 || d === Infinity) return;
          const body = ease(d, 0.8 * a.L, 1.1 * a.L), arm = 1 - ease(d, 1.0 * a.L, 1.3 * a.L);
          ROLES.forEach((r, k) => {
            const mine = /Arm|Fore|Hand/.test(r) && sideOf[k] === a.side;
            const w = W[v * nb + k] * (mine ? arm : body);
            sum += w - W[v * nb + k];
            W[v * nb + k] = w;
          });
        });
        if (!(sum > 0)) { sum = 1; W[v * nb + ROLES.indexOf('chest')] = 1; }
        for (let k = 0; k < nb; k++) W[v * nb + k] /= sum;
        // The head stays rigid, so faces do not stretch
        const t = clamp((p.y - hy0) / (hy1 - hy0), 0, 1), up = t * t * (3 - 2 * t), limb = sideOf.reduce((s, x, k) => s + (x ? W[v * nb + k] : 0), 0);
        const h = up * (1 - limb);
        for (let k = 0; k < nb; k++) W[v * nb + k] = W[v * nb + k] * (1 - h) + (k === headI ? h : 0);
      }
      if (near) smoothWeights(W, nb, near);
      const I = new Uint16Array(n * 4), Q = new Float32Array(n * 4);
      for (let v = 0; v < n; v++) {
        let sum = 0;
        for (let s = 0; s < 4; s++) {
          let b = 0, bw = -1;
          for (let k = 0; k < nb; k++) if (W[weld[v] * nb + k] > bw && !(s > 0 && I.subarray(v * 4, v * 4 + s).includes(k))) { bw = W[weld[v] * nb + k]; b = k; }
          I[v * 4 + s] = b; Q[v * 4 + s] = Math.max(0, bw); sum += Math.max(0, bw);
        }
        for (let s = 0; s < 4; s++) Q[v * 4 + s] /= sum || 1;
      }
      g.setAttribute('skinIndex', new T.Uint16BufferAttribute(I, 4));
      g.setAttribute('skinWeight', new T.Float32BufferAttribute(Q, 4));
      const sm = new T.SkinnedMesh(g, m.material);
      sm.name = m.name; sm.userData = m.userData; sm.frustumCulled = false;
      sm.position.copy(m.position); sm.quaternion.copy(m.quaternion); sm.scale.copy(m.scale);
      m.parent.add(sm);
      m.parent.remove(m);
      m.children.slice().forEach(c => sm.add(c));
      sm.updateMatrixWorld(true);
      sm.bind(skeleton);
    });
    e.bones = bones;
    bones.forEach(b => { b.userData.rest = b.quaternion.clone(); b.userData.fk = { x: 0, y: 0, z: 0 }; });
    e.hip = { x: 0, y: 0, z: 0 };
    e.poses = e.poses || {};
    joints = null;
    ensure(e);
    if (e.face) buildFaceMeshes(e);
    syncSnap();
    state.obj3DDirty = true;
    tab = 'pose';
    render();
    api.refresh3DPanel();
    say('Skeleton built: ' + nb + ' bones. Drag a hand or foot on the picture.');
  }

  function neighbours(weld, g) {
    const n = weld.length, idx = g.index ? g.index.array : null, tri = idx ? idx.length : n;
    const near = Array.from({ length: n }, () => null);
    const link = (a, b) => { if (a === b) return; (near[a] || (near[a] = new Set())).add(b); (near[b] || (near[b] = new Set())).add(a); };
    for (let i = 0; i + 2 < tri; i += 3) {
      const a = weld[idx ? idx[i] : i], b = weld[idx ? idx[i + 1] : i + 1], c = weld[idx ? idx[i + 2] : i + 2];
      link(a, b); link(b, c); link(c, a);
    }
    return near;
  }
  function smoothWeights(W, nb, near) {
    for (let pass = 0; pass < 3; pass++) {
      const old = W.slice();
      for (let v = 0; v < near.length; v++) {
        if (!near[v]) continue;
        for (let k = 0; k < nb; k++) {
          let s = 0;
          near[v].forEach(u => { s += old[u * nb + k]; });
          W[v * nb + k] = old[v * nb + k] * 0.5 + 0.5 * s / near[v].size;
        }
      }
    }
  }
  // Shortest distance over the mesh surface from the skin nearest a point (Dijkstra). Null if this
  // mesh has no skin there; Infinity for parts that are not connected to it.
  function alongSkin(at, weld, near, from, within) {
    const n = weld.length, d = new Float64Array(n).fill(Infinity), heap = [];
    let seed = -1, best = within;
    for (let v = 0; v < n; v++) { const q = Math.hypot(at[v * 3] - from.x, at[v * 3 + 1] - from.y, at[v * 3 + 2] - from.z); if (near[v] && q < best) { best = q; seed = v; } }
    if (seed < 0) return null;
    const push = (k, v) => { let i = heap.push([k, v]) - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => {
      const top = heap[0], end = heap.pop();
      if (heap.length) { heap[0] = end; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } }
      return top;
    };
    d[seed] = 0;
    push(0, seed);
    while (heap.length) {
      const [k, v] = pop();
      if (k > d[v]) continue;
      near[v].forEach(u => { const q = k + Math.hypot(at[u * 3] - at[v * 3], at[u * 3 + 1] - at[v * 3 + 1], at[u * 3 + 2] - at[v * 3 + 2]); if (q < d[u]) { d[u] = q; push(q, u); } });
    }
    return d;
  }

  // Turns a skinned model back into plain meshes in its rest pose, ready for a new skeleton
  function flatten(e) {
    const T = three(), v = new T.Vector3();
    atRest(e, () => {
      skinnedMeshes(e).forEach(sm => {
        const g = sm.geometry.clone(), pos = g.attributes.position;
        const out = new Float32Array(pos.count * 3);
        for (let i = 0; i < pos.count; i++) { sm.getVertexPosition(i, v); v.toArray(out, i * 3); }
        g.setAttribute('position', new T.Float32BufferAttribute(out, 3));
        g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight');
        g.morphAttributes = {};
        g.computeVertexNormals();
        const m = new T.Mesh(g, sm.material);
        m.name = sm.name; m.userData = sm.userData;
        m.position.copy(sm.position); m.quaternion.copy(sm.quaternion); m.scale.copy(sm.scale);
        sm.parent.add(m);
        sm.parent.remove(sm);
      });
      // Solid parts hung on the old bones (a robot's plates, a hat) must outlive them
      const parts = [];
      e.root.traverse(o => { if (o.isMesh && e.bones.some(b => inside(o, b))) parts.push(o); });
      e.root.updateMatrixWorld(true);
      parts.forEach(o => e.root.children[0].attach(o));
    });
    e.bones.filter(b => !b.parent || !b.parent.isBone).forEach(b => { if (b.parent) b.parent.remove(b); });
    e.bones = []; e.rig = null; e.rigFor = null;
  }

  /* ---------------------------------------------------------------- POSING ON THE PICTURE */
  const cv = document.createElement('canvas');
  cv.className = 'layer';
  viewportContainer.appendChild(cv);

  function toScreen(v) {
    const c = v.clone().project(api.ensureRenderer3D().camera);
    return api.uvToScreen((c.x + 1) / 2, (1 - c.y) / 2);
  }
  const wpos = (b) => new (three().Vector3)().setFromMatrixPosition(b.matrixWorld);
  // Where the pointer lands on the plane through a point that faces the camera
  function onPlane(ev, through) {
    const T = three(), cam = api.ensureRenderer3D().camera, r = glCanvas.getBoundingClientRect();
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2), cam);
    const pl = new T.Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(new T.Vector3()), through);
    return ray.ray.intersectPlane(pl, new T.Vector3()) || through.clone();
  }

  function handles() {
    if (joints) return Object.keys(joints.P).map(r => ({ id: r, at: new (three().Vector3)(joints.P[r].x, joints.P[r].y, joints.P[r].z), label: jointLabel(r) }));
    const e = rigged();
    if (!e) { const h = tab === 'face' && active(); return h && h.headRig ? faceDots(h) : []; }
    if (!e.rig) return e.bones.map((b, i) => ({ id: 'b' + i, at: wpos(b), bone: b, small: true, label: b.name }));
    const R = e.rig.roles, T = three(), out = [];
    ROLES.forEach(r => { if (R[r]) out.push({ id: r, at: wpos(R[r]), bone: R[r], big: /Hand|Foot|hips/.test(r), label: r === 'neck' ? 'Shoulders: drag to lean' : r === 'spine' ? 'Belly: drag to bend' : r === 'chest' ? 'Chest: drag to bend' : jointLabel(r) }); });
    if (e.headRig) { // on a small figure the face dots would sit on top of the neck and head ones
      const f = faceDots(e); if (f.length) { const a = toScreen(f[0].at), b = toScreen(f[3].at); if (Math.hypot(a.x - b.x, a.y - b.y) > 46) out.push(...f); }
    }
    const tip = (bone, id, v, label) => out.push({ id, bone, label, at: bone.localToWorld(bone.worldToLocal(wpos(bone)).add(v)) });
    const local = (r, x, y, z) => new T.Vector3(x, y, z).multiplyScalar(e.rig.H).applyQuaternion(e.rig.S[r].clone().invert()).divideScalar(boneScale(e, R[r]));
    tip(R.head, 'headTip', local('head', 0, 0.16, 0), 'Head: drag to tilt');
    tip(R.LFoot, 'LToe', local('LFoot', 0, -0.03, 0.12), 'Left toe');
    tip(R.RFoot, 'RToe', local('RFoot', 0, -0.03, 0.12), 'Right toe');
    return out;
  }
  // Dots on the face itself: drag them to work the jaw, tongue, eyes and brows by hand
  function faceDots(e) {
    const T = three(), h = e.headRig; if (!h || !h.group || !h.group.visible) return [];
    h.group.updateWorldMatrix(true, false);
    return [['jaw', 0, -0.36, 'Jaw: drag down to open'], ['tongue', 0.17, -0.1, 'Tongue: drag down to stick out, sideways to steer'], ['eyes', 0, 0.56, 'Eyes: drag to look'], ['brows', 0, 0.82, 'Brows: drag up or down']]
      .map(([k, x, y, label]) => ({ id: 'f:' + k, face: k, small: true, label, at: h.group.localToWorld(new T.Vector3(x, h.S.lineY + y, h.lipZ)) }));
  }
  const FACEDRAG = { jaw: [['mouth', 0, 0.8, 0]], tongue: [['tongue', 0, 0.8, 0], ['tongueSide', 1, 0, -100]], eyes: [['lookx', 1, 0, -100], ['looky', 0, -1, -100]], brows: [['brow', 0, -1.2, -100]] };
  function dragFace(ev, d) {
    const vals = {}, id = d.e.id + '|f|';
    FACEDRAG[d.face].forEach(([k, ax, ay, lo]) => { vals[id + k] = Math.round(clamp(d.base[k] + (ev.clientX - d.x0) * ax + (ev.clientY - d.y0) * ay, lo, 100)); });
    if (d.face === 'tongue' && vals[id + 'tongue'] > 5) vals[id + 'mouth'] = Math.max(d.base.mouth, 45);
    setMany(vals);
  }
  const boneScale = (e, b) => { const v = new (three().Vector3)(); const s = b.getWorldScale(v).x, h = e.root.getWorldScale(new (three().Vector3)()).x; return s / h || 1; };

  function turnWorld(b, dq) {
    const T = three(), q = dq.clone().multiply(b.getWorldQuaternion(new T.Quaternion()));
    b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
    b.updateMatrixWorld(true);
    syncFK(b);
  }
  function setWorldQuat(b, q) { turnWorld(b, q.clone().multiply(b.getWorldQuaternion(new (three().Quaternion)()).invert())); }
  function aim(b, from, to) {
    const T = three(), o = wpos(b), u = from.clone().sub(o).normalize(), v = to.clone().sub(o).normalize();
    if (u.lengthSq() < 0.5 || v.lengthSq() < 0.5) return;
    turnWorld(b, new T.Quaternion().setFromUnitVectors(u, v));
  }
  // Two-bone IK: the elbow or knee keeps bending the way it already bends, or the natural way if straight
  function reach(e, up, lo, end, target, hint, keepEnd) {
    const T = three(), a = wpos(up), b = wpos(lo), c = wpos(end), endQ = end.getWorldQuaternion(new T.Quaternion());
    const l1 = a.distanceTo(b), l2 = b.distanceTo(c), dir = target.clone().sub(a);
    const d = clamp(dir.length(), Math.abs(l1 - l2) * 1.02 + 1e-5, (l1 + l2) * 0.999);
    dir.normalize();
    const ac = c.clone().sub(a).normalize(), bend = b.clone().sub(a);
    bend.addScaledVector(ac, -bend.dot(ac));
    const h = hint.clone().applyQuaternion(e.rig.qB).applyQuaternion(e.root.getWorldQuaternion(new T.Quaternion()));
    const pole = bend.length() > 0.04 * l1 ? bend.applyQuaternion(new T.Quaternion().setFromUnitVectors(ac, dir)) : h;
    pole.addScaledVector(dir, -pole.dot(dir)).normalize();
    const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    aim(up, b, a.clone().addScaledVector(dir, x).addScaledVector(pole, y));
    aim(lo, wpos(end), a.clone().addScaledVector(dir, d));
    if (keepEnd) setWorldQuat(end, endQ);
  }
  const reachLimb = (e, r, target) => {
    const R = e.rig.roles, s = r[0], V = three().Vector3;
    if (/Hand/.test(r)) reach(e, R[s + 'Arm'], R[s + 'Fore'], R[r], target, new V(0, 0, -1), false);
    else reach(e, R[s + 'Thigh'], R[s + 'Shin'], R[r], target, new V(0, 0, 1), true);
  };

  function moveHandle(ev) {
    const T = three(), d = drag, to = onPlane(ev, d.start).add(d.grab);
    if (d.joint) {
      const J = joints, r = d.joint;
      J.P[r] = { x: to.x, y: to.y, z: J.at(to.x, to.y) };
      const o = swap(r);
      if (mirrorJoints && o !== r) { const x = 2 * J.cx - to.x; J.P[o] = { x, y: to.y, z: J.at(x, to.y) }; }
      return;
    }
    const e = d.e, id = d.id, R = e.rig && e.rig.roles;
    if (d.face) { dragFace(ev, d); state.obj3DDirty = true; return; }
    if (d.twist) { // shift-drag spins the bone around its own length
      const kid = d.bone.children.find(c => c.isBone), axis = (kid ? wpos(kid).sub(wpos(d.bone)) : new T.Vector3(0, 1, 0)).normalize();
      turnWorld(d.bone, new T.Quaternion().setFromAxisAngle(axis, (ev.clientX - d.lastX) * 0.01));
      d.lastX = ev.clientX;
    } else if (!R) { if (d.bone.parent && d.bone.parent.isBone) aim(d.bone.parent, wpos(d.bone), to); }
    else if (id === 'hips') {
      const v = to.clone().sub(d.start).applyQuaternion(e.root.getWorldQuaternion(new T.Quaternion()).invert()).applyQuaternion(e.rig.qBi)
        .divideScalar(e.root.getWorldScale(new T.Vector3()).x * e.rig.H);
      e.hip = { x: d.hip.x + v.x, y: d.hip.y + v.y, z: d.hip.z + v.z };
      applyHip(e);
      ['LFoot', 'RFoot'].forEach(f => { reachLimb(e, f, d.feet[f].p); setWorldQuat(R[f], d.feet[f].q); });
    } else if (/Hand|Foot/.test(id) && R[id[0] + (/Hand/.test(id) ? 'Fore' : 'Shin')]) reachLimb(e, id, to);
    else if (/Fore|Shin/.test(id)) aim(R[id[0] + (/Fore/.test(id) ? 'Arm' : 'Thigh')], wpos(R[id]), to);
    else if (id === 'headTip') aim(R.head, d.tip(), to);
    else if (/Toe/.test(id)) aim(R[id[0] + 'Foot'], d.tip(), to);
    else if (id === 'head') { const b = R.neck || R.head.parent; if (b.isBone) aim(b, wpos(R.head), to); }
    else if (id === 'spine' || id === 'chest') { const b = R[id], up = id === 'spine' ? R.chest : R.neck; if (b && up) aim(b, wpos(up), wpos(up).add(to.clone().sub(d.tip()).multiplyScalar(0.45))); }
    else if (id === 'neck' || /Arm/.test(id)) { const b = R.spine || R.chest; if (b) aim(b, wpos(R[id]), to); }
    state.obj3DDirty = true;
  }

  const posing = () => isOpen && api.tool() === 'animate' && !anim.playing && !anim.exporting && (joints || (tab === 'pose' && rigged()) || (tab === 'face' && active() && active().headRig));
  let queued = null;
  viewportContainer.addEventListener('pointerdown', (ev) => {
    if (!posing() || ev.button !== 0 || state.spacePressed || ev.target.closest('button')) return;
    const vp = viewportContainer.getBoundingClientRect(), x = ev.clientX - vp.left, y = ev.clientY - vp.top;
    let hit = null, best = ev.pointerType === 'touch' ? 28 : 16;
    handles().forEach(h => { const s = toScreen(h.at), d = Math.hypot(s.x - x, s.y - y) - (h.big ? 4 : 0); if (d < best) { best = d; hit = h; } });
    ev.preventDefault();
    ev.stopImmediatePropagation();
    const e = joints ? joints.e : rigged() || active();
    if (!hit && !rigged() && !joints) return;
    if (hit) {
      const p = onPlane(ev, hit.at);
      drag = { start: hit.at.clone(), grab: hit.at.clone().sub(p), id: hit.id, bone: hit.bone, e, joint: joints ? hit.id : null, twist: ev.shiftKey && !joints, lastX: ev.clientX, hip: e.hip && Object.assign({}, e.hip) };
      drag.tip = () => handles().find(h => h.id === hit.id).at;
      if (hit.face) { drag.face = hit.face; drag.x0 = ev.clientX; drag.y0 = ev.clientY; drag.base = Object.fromEntries(['mouth', 'tongue', 'tongueSide', 'lookx', 'looky', 'brow'].map(k => [k, get(e.id + '|f|' + k)])); }
      if (!joints) {
        mark();
        if (e.rig) { drag.feet = {}; ['LFoot', 'RFoot'].forEach(f => { drag.feet[f] = { p: wpos(e.rig.roles[f]), q: e.rig.roles[f].getWorldQuaternion(new (three().Quaternion)()) }; }); }
        if (hit.bone) api.setBone(hit.bone);
      }
      selHandle = hit.id;
    } else if (!joints) { mark(); drag = { spin: true, e, x: ev.clientX, y: ev.clientY, rx: e.rx, ry: e.ry }; selHandle = null; }
    const move = (m) => {
      if (m.pointerId !== ev.pointerId) return;
      m.stopImmediatePropagation();
      const first = !queued;
      queued = m;
      if (first) requestAnimationFrame(() => {
        const q = queued;
        queued = null;
        if (!drag) return;
        if (drag.spin) { drag.e.ry = drag.ry + (q.clientX - drag.x) * 0.5; drag.e.rx = clamp(drag.rx + (q.clientY - drag.y) * 0.3, -90, 90); state.obj3DDirty = true; } else moveHandle(q);
        render();
      });
    };
    const up = (m) => {
      if (m.pointerId !== ev.pointerId) return;
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', up, true);
      window.removeEventListener('pointercancel', up, true);
      if (queued && drag && !drag.spin) moveHandle(queued);
      drag = null;
      render();
      api.refresh3DPanel();
    };
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('pointercancel', up, true);
    render();
  }, true);

  function drawOverlay() {
    record();
    const w = viewportContainer.clientWidth, h = viewportContainer.clientHeight, dpr = window.Guard && window.Guard.light() ? 1 : window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    const x = cv.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    if (!posing()) return;
    const hs = handles(), at = {};
    hs.forEach(q => { at[q.id] = toScreen(q.at); });
    const e = joints ? null : rigged(), lines = [];
    if (!hs.length) return;
    if (joints) JLINES.forEach(l => lines.push([at[l[0]], at[l[1]]]));
    else if (e && e.rig) {
      ROLES.forEach(r => { const p = parentRole(e.rig, r); if (p && e.rig.roles[r]) lines.push([toScreen(wpos(e.rig.roles[p])), toScreen(wpos(e.rig.roles[r]))]); });
      lines.push([at.head, at.headTip], [at.LFoot, at.LToe], [at.RFoot, at.RToe]);
    } else if (e) e.bones.forEach(b => { if (b.parent.isBone) lines.push([toScreen(wpos(b.parent)), toScreen(wpos(b))]); });
    [['rgba(0,0,0,0.55)', 5], ['#60a5fa', 2]].forEach(([c, lw]) => {
      x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'round';
      x.beginPath();
      lines.forEach(([a, b]) => { if (a && b) { x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); } });
      x.stroke();
    });
    const sy = hs.map(q => at[q.id].y), dot = clamp((Math.max(...sy) - Math.min(...sy)) / 230, 0.5, 1); // smaller dots on a small figure
    hs.forEach(q => {
      const s = at[q.id], on = q.id === selHandle;
      x.beginPath();
      x.arc(s.x, s.y, (q.small ? 4 : q.big ? 8 : 5.5) * dot, 0, 7);
      x.fillStyle = on ? '#f59e0b' : '#f4f4f5'; x.strokeStyle = '#3b82f6'; x.lineWidth = 2;
      x.fill(); x.stroke();
      if (on) {
        x.font = '600 12px system-ui, sans-serif';
        x.strokeStyle = 'rgba(0,0,0,0.8)'; x.lineWidth = 3; x.fillStyle = '#fff';
        x.strokeText(q.label, s.x + 12, s.y + 4); x.fillText(q.label, s.x + 12, s.y + 4);
      }
    });
  }

  /* ---------------------------------------------------------------- FACE TEXTURES
     The photo is drawn on a canvas, warped for blinking and talking, and shown on a thin copy of the
     front of the head that shares the head's bones, so it moves with the character. */
  const FS = 512;
  let visionP = null;
  function faceFinder() {
    if (!visionP) visionP = (async () => {
      const V = await import(LIB.vision + '/vision_bundle.mjs');
      const files = await V.FilesetResolver.forVisionTasks(LIB.vision + '/wasm');
      return V.FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: LIB.face }, runningMode: 'IMAGE', numFaces: 1 });
    })().catch(err => { visionP = null; throw err; });
    return visionP;
  }

  // Straightens and crops the photo so the face fills the canvas. Returns eye and mouth positions.
  async function prepFace(img) {
    const iw = img.width, ih = img.height, c = document.createElement('canvas');
    c.width = c.height = FS;
    const x = c.getContext('2d');
    let L = null, note = '';
    try {
      const k = Math.min(1, 1024 / Math.max(iw, ih)), s = document.createElement('canvas');
      s.width = Math.round(iw * k); s.height = Math.round(ih * k);
      s.getContext('2d').drawImage(img, 0, 0, s.width, s.height);
      L = (await faceFinder()).detect(s).faceLandmarks[0] || null;
      if (!L) note = 'No face was found in that picture, so it is centred as it is. Drag the dots onto the eyes and mouth.';
    } catch (err) { note = 'The face finder could not load, so drag the dots onto the eyes and mouth yourself.'; }
    if (!L) {
      const k = FS / Math.min(iw, ih);
      x.drawImage(img, (FS - iw * k) / 2, (FS - ih * k) / 2, iw * k, ih * k);
      return { src: c, note, eyes: [{ x: 180, y: 215, w: 38, h: 15 }, { x: 332, y: 215, w: 38, h: 15 }], mouth: { x: 256, y: 365, w: 55 }, bottom: 470 };
    }
    const P = (i) => ({ x: L[i].x * iw, y: L[i].y * ih }), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const e1 = mid(P(33), P(133)), e2 = mid(P(263), P(362)), roll = Math.atan2(e2.y - e1.y, e2.x - e1.x);
    const top = P(10), chin = P(152), ctr = mid(top, chin), k = FS * 0.8 / Math.hypot(top.x - chin.x, top.y - chin.y);
    x.translate(FS / 2, FS / 2); x.rotate(-roll); x.scale(k, k); x.translate(-ctr.x, -ctr.y);
    x.drawImage(img, 0, 0);
    const cs = Math.cos(-roll) * k, sn = Math.sin(-roll) * k;
    const M = (p) => ({ x: FS / 2 + (p.x - ctr.x) * cs - (p.y - ctr.y) * sn, y: FS / 2 + (p.x - ctr.x) * sn + (p.y - ctr.y) * cs });
    const eye = (o, i, t, b) => { const a = M(P(o)), d = M(P(i)), u = M(P(t)), v = M(P(b)), m = mid(a, d); return { x: m.x, y: (u.y + v.y) / 2, w: Math.abs(a.x - d.x) / 2, h: Math.max(5, Math.abs(u.y - v.y) / 2) }; };
    const ml = M(P(61)), mr = M(P(291)), line = mid(M(P(13)), M(P(14)));
    return { src: c, note: 'Face found and lined up.', eyes: [eye(33, 133, 159, 145), eye(263, 362, 386, 374)], mouth: { x: line.x, y: line.y, w: Math.abs(mr.x - ml.x) / 2 }, bottom: M(chin).y };
  }

  function paintFace(ctx, s, v) {
    const { src, eyes, mouth } = s, open = clamp(v.mouth, 0, 100) / 100, smile = clamp(v.smile, -100, 100) / 100, brow = clamp(v.brow, -100, 100) / 100, blink = clamp(v.blink, 0, 100) / 100;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, FS, FS);
    ctx.drawImage(src, 0, 0);
    const eyeY = (eyes[0].y + eyes[1].y) / 2;
    if (brow) {
      const base = eyeY - eyes[0].h * 1.6, topY = Math.max(0, base - 130), midY = base - 38, move = -brow * 14;
      ctx.drawImage(src, 0, topY, FS, midY - topY, 0, topY, FS, midY - topY + move);
      ctx.drawImage(src, 0, midY, FS, base - midY, 0, midY + move, FS, base - midY - move);
    }
    if (blink > 0.02) eyes.forEach(e => {
      const w = e.w * 1.25, h = e.h * 1.35, top = e.y - h, drop = 2 * h * blink;
      ctx.save();
      ctx.beginPath(); ctx.ellipse(e.x, e.y, w, h, 0, 0, 7); ctx.clip();
      ctx.drawImage(src, e.x - w, top - h * 0.75, 2 * w, h * 0.7, e.x - w, top - 1, 2 * w, drop + 1);
      ctx.strokeStyle = 'rgba(30,18,14,0.75)'; ctx.lineWidth = Math.max(2, e.h * 0.22);
      ctx.beginPath(); ctx.moveTo(e.x - w, e.y - h * 0.2 + drop * 0.35); ctx.quadraticCurveTo(e.x, top + drop + h * 0.15, e.x + w, e.y - h * 0.2 + drop * 0.35); ctx.stroke();
      ctx.restore();
    });
    if (open > 0.01 || smile) {
      const m = mouth, bottom = Math.max(m.y + 40, s.bottom + 8), noseY = eyeY + (m.y - eyeY) * 0.62, gap = open * Math.min(52, (bottom - m.y) * 0.5), reachX = m.w * 1.9;
      const x0 = Math.max(0, Math.floor(m.x - reachX)), x1 = Math.min(FS, Math.ceil(m.x + reachX));
      const at = (px) => {
        const u = (px - m.x) / m.w, a = Math.abs(u), fall = clamp((1.9 - a) / 0.9, 0, 1);
        const lift = -smile * 17 * (Math.min(a, 1) ** 2 - 0.25) * fall * fall * (3 - 2 * fall);
        const o = a < 0.96 ? Math.sqrt(1 - (a / 0.96) ** 2) : 0, jaw = gap * 0.8 * Math.max(o, 0.55 * fall * fall);
        return { up: m.y + lift - gap * 0.2 * o, lo: m.y + lift + (o ? jaw : 0), o };
      };
      for (let px = x0; px < x1; px++) {
        const a = at(px);
        if (a.o && gap > 1) { ctx.fillStyle = '#2a0d0f'; ctx.fillRect(px, a.up - 1, 1, a.lo - a.up + 2); }
      }
      if (gap > 6) {
        ctx.save();
        ctx.beginPath();
        for (let px = Math.ceil(m.x - m.w * 0.8); px < m.x + m.w * 0.8; px++) { const a = at(px); ctx.rect(px, a.up, 1, Math.min(gap * 0.32, (a.lo - a.up) * 0.45)); }
        ctx.clip(); ctx.fillStyle = '#e9e2d8'; ctx.fillRect(0, 0, FS, FS); ctx.restore();
      }
      for (let px = x0; px < x1; px++) {
        const a = at(px);
        ctx.drawImage(src, px, noseY, 1, m.y - noseY, px, noseY, 1, a.up - noseY);
        ctx.drawImage(src, px, m.y, 1, bottom - m.y, px, a.lo, 1, bottom - a.lo);
      }
    }
  }

  function drawFace(e) {
    const f = e.face;
    if (e.parts || e.head) { api.faceParts().pose(e); state.obj3DDirty = true; }
    if (!f || !f.slots.length) return;
    const s = f.slots[clamp(Math.round(f.v.expr), 0, f.slots.length - 1)], x = f.canvas.getContext('2d');
    paintFace(x, s, f.v);
    // Soft oval edge, so the photo melts into the head
    const soft = clamp(f.edge / 100, 0.02, 0.98), g = x.createRadialGradient(0, 0, 1 - soft, 0, 0, 1);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.save();
    x.globalCompositeOperation = 'destination-in';
    x.translate(FS / 2, FS / 2); x.scale(FS * 0.36, FS * 0.46);
    x.fillStyle = g; x.fillRect(-2, -2, 4, 4);
    x.restore();
    if (f.tex) f.tex.needsUpdate = true;
    state.obj3DDirty = true;
  }

  function removeFaceMeshes(e) {
    if (!e.face) return;
    (e.face.meshes || []).forEach(m => { if (m.parent) m.parent.remove(m); m.geometry.dispose(); });
    e.face.meshes = [];
  }

  function buildFaceMeshes(e) {
    const T = three(), f = e.face;
    removeFaceMeshes(e);
    if (!f.tex) {
      f.tex = new T.CanvasTexture(f.canvas);
      f.tex.colorSpace = T.SRGBColorSpace;
      f.mat = new T.MeshStandardMaterial({ map: f.tex, transparent: true, roughness: 0.75, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    }
    const work = () => {
      e.root.updateMatrixWorld(true);
      const g = e.rig, inv = e.root.matrixWorld.clone().invert();
      if (!f.frame) {
        // With a skeleton the front is known; without one, the front is whatever faces the viewer now
        const q = g ? g.qBi.clone() : e.root.getWorldQuaternion(new T.Quaternion());
        f.frame = q.toArray();
      }
      const M = new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().fromArray(f.frame)).multiply(inv);
      const src = [];
      let lo = Infinity, hi = -Infinity;
      e.root.traverse(o => { if (o.isMesh && !o.userData.decal) src.push(o); });
      const data = src.map(o => {
        const n = o.geometry.attributes.position.count, p = new Float32Array(n * 3), v = new T.Vector3();
        for (let i = 0; i < n; i++) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(M).toArray(p, i * 3); lo = Math.min(lo, v.y); hi = Math.max(hi, v.y); }
        return { o, n, p };
      });
      const cutY = hi - (hi - lo) * 0.17, box = new T.Box3(), v = new T.Vector3();
      data.forEach(d => {
        const sk = d.o.isSkinnedMesh && g, a = d.o.geometry.attributes, own = sk ? d.o.skeleton.bones.map(b => inside(b, g.roles.head)) : null;
        d.head = new Uint8Array(d.n);
        for (let i = 0; i < d.n; i++) {
          if (sk) { let w = 0; for (let k = 0; k < 4; k++) if (own[a.skinIndex.getComponent(i, k)]) w += a.skinWeight.getComponent(i, k); d.head[i] = w > 0.45 ? 1 : 0; }
          else d.head[i] = d.p[i * 3 + 1] > cutY ? 1 : 0;
          if (d.head[i]) box.expandByPoint(v.fromArray(d.p, i * 3));
        }
      });
      if (box.isEmpty()) return 0;
      const size = box.getSize(new T.Vector3());
      f.box = { x: (box.min.x + box.max.x) / 2, y: box.min.y + size.y * 0.46, h: size.y * 1.05 };
      const eps = size.y * 0.006;
      let made = 0;
      data.forEach(d => {
        const geo = d.o.geometry, ix = geo.index, cnt = ix ? ix.count : d.n, keep = [];
        const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
        for (let i = 0; i + 2 < cnt; i += 3) {
          const t = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k);
          if (!t.every(k => d.head[k])) continue;
          a.fromArray(d.p, t[0] * 3); b.fromArray(d.p, t[1] * 3); c.fromArray(d.p, t[2] * 3);
          b.sub(a); c.sub(a); b.cross(c).normalize();
          if (b.z > 0.12) keep.push(...t);
        }
        if (!keep.length) return;
        made += keep.length / 3;
        const out = new T.BufferGeometry(), src3 = geo.attributes, nrm = src3.normal, m = keep.length;
        const P = new Float32Array(m * 3), Nn = new Float32Array(m * 3), flat = new Float32Array(m * 2);
        const s = eps / (d.o.matrixWorld.getMaxScaleOnAxis() / e.root.matrixWorld.getMaxScaleOnAxis());
        keep.forEach((k, i) => {
          a.fromBufferAttribute(src3.position, k); b.fromBufferAttribute(nrm, k);
          a.addScaledVector(b, s).toArray(P, i * 3); b.toArray(Nn, i * 3);
          flat[i * 2] = d.p[k * 3]; flat[i * 2 + 1] = d.p[k * 3 + 1];
        });
        out.setAttribute('position', new T.BufferAttribute(P, 3));
        out.setAttribute('normal', new T.BufferAttribute(Nn, 3));
        out.setAttribute('uv', new T.BufferAttribute(new Float32Array(m * 2), 2));
        let mesh;
        if (d.o.isSkinnedMesh) {
          const I = new Uint16Array(m * 4), W = new Float32Array(m * 4);
          keep.forEach((k, i) => { for (let j = 0; j < 4; j++) { I[i * 4 + j] = src3.skinIndex.getComponent(k, j); W[i * 4 + j] = src3.skinWeight.getComponent(k, j); } });
          out.setAttribute('skinIndex', new T.BufferAttribute(I, 4));
          out.setAttribute('skinWeight', new T.BufferAttribute(W, 4));
          mesh = new T.SkinnedMesh(out, f.mat);
        } else mesh = new T.Mesh(out, f.mat);
        mesh.position.copy(d.o.position); mesh.quaternion.copy(d.o.quaternion); mesh.scale.copy(d.o.scale);
        mesh.userData = { decal: true, flat };
        mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.receiveShadow = false;
        d.o.parent.add(mesh);
        mesh.updateMatrixWorld(true);
        if (mesh.isSkinnedMesh) mesh.bind(d.o.skeleton, d.o.bindMatrix);
        f.meshes.push(mesh);
      });
      return made;
    };
    const made = e.bones && e.bones.length ? atRest(e, work) : work();
    if (made) placeFace(e);
    return made;
  }

  function placeFace(e) {
    const f = e.face, b = f.box, h = b.h * f.size / 100, c = Math.cos(f.turn * RAD), s = Math.sin(f.turn * RAD);
    f.meshes.forEach(m => {
      const uv = m.geometry.attributes.uv, p = m.userData.flat;
      for (let i = 0; i < uv.count; i++) {
        const x = (p[i * 2] - b.x) / h - f.dx / 100, y = (p[i * 2 + 1] - b.y) / h - f.dy / 100;
        uv.setXY(i, clamp(0.5 + x * c + y * s, 0, 1), clamp(0.5 - x * s + y * c, 0, 1));
      }
      uv.needsUpdate = true;
    });
    state.obj3DDirty = true;
  }

  // Where the head is, for 3D face parts: +Z points out of the face, the middle of the head is 0.
  // Call it at rest. A figure without a skeleton uses its top part, a simple shape uses all of itself.
  function headFrame(e) {
    if (e.head) { const T = three(), p = e.headRig.group.position; return { matrix: new T.Matrix4().makeTranslation(p.x, p.y - 0.05, p.z), half: new T.Vector3(0.8, 1.2, 1), attach: e.headRig.group.parent }; }
    const T = three(), g = e.rig, inv = e.root.matrixWorld.clone().invert(), P = e.parts;
    if (!P.frame) P.frame = e.root.getWorldQuaternion(new T.Quaternion()).toArray();
    const q = g ? g.qBi.clone() : new T.Quaternion().fromArray(P.frame), M = new T.Matrix4().makeRotationFromQuaternion(q).multiply(inv);
    const box = new T.Box3(), all = new T.Box3(), v = new T.Vector3(), pts = [];
    eachVertex(e, (w, o, i) => {
      v.copy(w).applyMatrix4(M);
      all.expandByPoint(v);
      if (!g) { pts.push(v.x, v.y, v.z); return; }
      if (!o.isSkinnedMesh) return;
      const a = o.geometry.attributes, own = o.userData.headBones || (o.userData.headBones = o.skeleton.bones.map(b => inside(b, g.roles.head)));
      let w8 = 0;
      for (let k = 0; k < 4; k++) if (own[a.skinIndex.getComponent(i, k)]) w8 += a.skinWeight.getComponent(i, k);
      if (w8 > 0.45) box.expandByPoint(v);
    });
    if (all.isEmpty()) return null;
    if (!g || box.isEmpty()) {
      const s = all.getSize(new T.Vector3()), cut = s.y > 1.7 * Math.max(s.z, 0.6 * s.x) && s.y > 1.3 * s.x ? all.max.y - s.y * 0.16 : -Infinity;
      box.makeEmpty();
      for (let i = 0; i < pts.length; i += 3) if (pts[i + 1] >= cut) box.expandByPoint(v.set(pts[i], pts[i + 1], pts[i + 2]));
      if (box.isEmpty()) box.copy(all);
    }
    const c = box.getCenter(new T.Vector3()), half = box.getSize(new T.Vector3()).multiplyScalar(0.5), attach = g ? g.roles.head : e.root;
    const matrix = attach.matrixWorld.clone().invert().multiply(e.root.matrixWorld).multiply(new T.Matrix4().makeRotationFromQuaternion(q.invert())).multiply(new T.Matrix4().makeTranslation(c.x, c.y, c.z));
    ['x', 'y', 'z'].forEach(k => { half[k] = Math.max(half[k], 1e-4); });
    return { matrix, half, attach };
  }

  async function addFace(file) {
    const e = active();
    if (!e) { say('Import or select a 3D character first.'); return; }
    say('Finding the face in your picture… (the first time downloads about 13 MB)');
    let img;
    try { img = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (err) { say('That picture could not be opened.'); return; }
    const slot = await prepFace(img);
    if (!state.objs3D.includes(e)) return;
    ensure(e);
    if (!e.face) {
      const c = document.createElement('canvas');
      c.width = c.height = FS;
      e.face = { slots: [], canvas: c, v: Object.assign({ mouth: 0, blink: 0, smile: 0, brow: 0, expr: 0 }, e.partV), size: 100, dx: 0, dy: 0, turn: 0, edge: 30, meshes: [] };
    }
    if (e.face.slots.length >= 8) { say('A character can hold 8 face pictures. Remove one first.'); return; }
    e.face.slots.push(slot);
    e.face.v.expr = e.face.slots.length - 1;
    drawFace(e);
    const made = e.face.meshes.length || buildFaceMeshes(e);
    syncSnap();
    render();
    drawTab();
    say(made ? slot.note : 'No head was found on this model. Turn it to face you, or build a skeleton first.');
  }

  /* ---------------------------------------------------------------- MOTIONS
     Each returns a pose for t = 0…1. Angles are degrees. x swings back (minus is forward), y turns
     to the character's left, z lifts the left arm (minus lifts the right one). */
  const S = Math.sin, C = Math.cos, TAU = Math.PI * 2, pos0 = (v) => Math.max(0, v);
  const bump = (t, a, b) => t > a && t < b ? S((t - a) / (b - a) * Math.PI) : 0;
  const ramp = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* Walking and running follow how people's joints really turn through one step (typical values from gait labs):
     percent of the step, degrees. Hip and ankle: forward and up are plus. The other leg is half a step later. */
  const GAIT = {
    walk: { hip: [[0, 28], [12, 23], [30, 5], [50, -11], [60, -3], [72, 19], [86, 32], [94, 30]], knee: [[0, 4], [13, 19], [28, 10], [40, 5], [52, 14], [62, 40], [72, 62], [84, 34], [95, 4]], ankle: [[0, 0], [7, -7], [22, 4], [45, 11], [55, -4], [63, -18], [74, -4], [85, 2]] },
    run: { hip: [[0, 38], [15, 30], [32, -2], [42, -12], [55, 8], [72, 52], [85, 56], [95, 43]], knee: [[0, 18], [15, 42], [32, 22], [42, 24], [58, 82], [70, 106], [84, 72], [95, 22]], ankle: [[0, 4], [16, 23], [30, 5], [40, -24], [52, -14], [70, 2], [88, 5]] }
  };
  // A smooth closed curve through the points
  const along = (l, p) => { p = ((p % 1) + 1) % 1 * 100; const n = l.length; let i = n - 1; while (i >= 0 && l[i][0] > p) i--; const q = (k) => { const w = Math.floor(k / n), a = l[((k % n) + n) % n]; return [a[0] + w * 100, a[1]]; }, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), t = (p - b[0]) / (c[0] - b[0]), m0 = (c[1] - a[1]) / (c[0] - a[0]) * (c[0] - b[0]), m1 = (d[1] - b[1]) / (d[0] - b[0]) * (c[0] - b[0]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * m1; };
  // Soft wandering that never repeats: one value, -1 to 1, that drifts from place to place
  const drift = (x, seed) => { const i = Math.floor(x), u = x - i, k = u * u * u * (u * (6 * u - 15) + 10), h = (q) => { const v = Math.sin(q * 12.9898 + seed * 78.233) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; return h(i) + (h(i + 1) - h(i)) * k; };
  function stride(t, o) {
    const G = GAIT[o.gait || 'walk'], k = o.size === undefined ? 1 : o.size, L = o.lean || 0, c = C(TAU * t), s = S(TAU * t);
    // The hips turn with the forward leg and drop on the side that swings; the shoulders turn the other way, a little late
    const F = { hips: [L * 0.5, -(o.turn || 5) * c, -(o.drop || 3.5) * S(TAU * t + 0.5)], spine: [L * 0.3 + 1.2 * S(2 * TAU * t), (o.turn || 5) * 0.7 * c, (o.drop || 3.5) * 0.7 * S(TAU * t + 0.4)], chest: [(o.chest || 0) + L * 0.2, (o.turn || 5) * 1.5 * C(TAU * t - 0.25), (o.drop || 3.5) * 0.3 * S(TAU * t)], neck: [0, -(o.turn || 5) * 0.6 * C(TAU * t - 0.3), 0], head: [-L * 0.6 + 1.6 * S(2 * TAU * t + 0.9), -(o.turn || 5) * 0.55 * C(TAU * t - 0.4), -s * 0.8] };
    [['L', 0, 1], ['R', 0.5, -1]].forEach(([q, ph, m]) => {
      const p = t + ph, hip = along(G.hip, p) * k + (o.crouch || 0), kn = along(G.knee, p) * (o.lift || k) + (o.crouch || 0) * 1.7, an = along(G.ankle, p) * k + (o.crouch || 0) * 0.7, w = C(TAU * p - 0.12), e = C(TAU * p - 0.5);
      F[q + 'Thigh'] = [-hip - L * 0.5, 0, m * 1.5]; F[q + 'Shin'] = [Math.max(0, kn), 0, 0]; F[q + 'Foot'] = [-an, 0, 0];
      // Arms swing like loose weights: the elbow and the wrist come after the shoulder
      F[q + 'Arm'] = [o.arm * w - (o.fore || 0), 0, m * (5 + (o.out || 0))]; F[q + 'Fore'] = [-o.elbow - o.arm * 0.42 * pos0(-e) - 3 * e, m * (o.in || 0), 0]; F[q + 'Hand'] = [4 * C(TAU * p - 0.9), 0, -m * 3];
    });
    return { F, lift: (o.hop || 0) * pos0(S(2 * TAU * t - 1.35)), hip: [0.012 * (o.sway === undefined ? 1 : o.sway) * S(TAU * t + 0.5), 0, 0] };
  }
  // Breathing in is quicker than breathing out, and there is a short rest after
  const breath = (s) => { const u = (s / 3.9) % 1; return u < 0.4 ? 0.5 - 0.5 * C(u / 0.4 * Math.PI) : u < 0.92 ? 0.5 + 0.5 * C((u - 0.4) / 0.52 * Math.PI) : 0; };
  // Standing: the weight rests on one leg for a while, then moves to the other
  function stand(s, q) {
    const w = Math.max(-1, Math.min(1, drift(s / 3.6, q) * 1.9)), b = breath(s + q % 4), n = (f, k) => drift(s * f, q + k), up = pos0(w), dn = pos0(-w);
    return { F: { hips: [0.6 * n(0.3, 1), 3 * n(0.22, 2), 2.6 * w], spine: [0.8 + 0.8 * n(0.35, 3) - 0.8 * b, -1.6 * n(0.22, 2), -2 * w], chest: [0.4 - 1.8 * b, 1.4 * n(0.27, 5), -0.9 * w], neck: [1.2 * b, 2 * n(0.3, 6), 0.8 * n(0.33, 7)], head: [2.2 * n(0.42, 8), 6 * n(0.31, 9), 2 * n(0.37, 10) + 0.6 * w],
      LArm: [2 + 2.5 * n(0.4, 11), 0, 7 + 1.3 * b + 1.2 * w], RArm: [1 + 2.5 * n(0.4, 12), 0, -7 - 1.3 * b + 1.2 * w], LFore: [-15 - 4 * n(0.45, 13), 6, 0], RFore: [-18 - 4 * n(0.45, 14), -6, 0], LHand: [-3 + 4 * n(0.5, 15), 0, -3], RHand: [-3 + 4 * n(0.5, 16), 0, 3],
      LThigh: [-1 - 5 * up, 0, 3 - 2.6 * w], RThigh: [-1 - 5 * dn, 0, -3 - 2.6 * w], LShin: [2 + 10 * up, 0, 0], RShin: [2 + 10 * dn, 0, 0], LFoot: [-1 - 5 * up, 0, 0], RFoot: [-1 - 5 * dn, 0, 0] }, hip: [-0.02 * w, 0, 0.004 * n(0.3, 17)] };
  }
  /* Hands that go with talking: a stroke comes, holds and falls back, never twice the same. The strong hand does more */
  function gestures(s, q) {
    const go = (sd) => { const u = s * 0.62 + sd * 3.1, i = Math.floor(u), f = u - i, on = drift(i * 7.3 + 0.5, q + sd) > (sd === 1 ? -0.45 : 0.1) ? 1 : 0.15; return on * ramp(f, 0, 0.26) * (1 - ramp(f, 0.62, 1)); }, r = go(1), l = go(2), n = (f, k) => drift(s * f, q + k), beat = S(TAU * s * 2.1) * 0.5 + 0.5 * n(3, 30);
    return { LArm: [-6 - 24 * l, 0, 8 + 7 * l], RArm: [-8 - 28 * r, 0, -8 - 8 * r], LFore: [-22 - 62 * l - 5 * l * beat, -14 * l * (1 + n(0.6, 31)), 0], RFore: [-26 - 64 * r - 7 * r * beat, 14 * r * (1 + n(0.6, 32)), 0], LHand: [-6 - 14 * l * n(1.3, 33), 0, -6 * l], RHand: [-6 - 16 * r * n(1.3, 34), 0, 6 * r], chest: [1 + 1.5 * n(0.5, 35), 3.5 * n(0.4, 36) + 2 * (r - l), 1.2 * n(0.35, 37)] };
  }
  const MOTIONS = {
    idle: { name: 'Stand and breathe', sec: 4, free: true, at: (t, sec, q) => stand(sec, q) },
    walk: { name: 'Walk', sec: 1.1, at: t => stride(t, { arm: 21, elbow: 17, lean: 2.5 }) },
    run: { name: 'Run', sec: 0.66, at: t => stride(t, { gait: 'run', arm: 38, elbow: 88, fore: 4, in: 12, lean: 9, hop: 0.055, turn: 8, drop: 4 }) },
    sneak: { name: 'Sneak', sec: 1.8, at: t => stride(t, { size: 0.75, lift: 1.15, crouch: 24, arm: 9, elbow: 82, fore: 26, in: 10, lean: 20, chest: 8, turn: 7 }) },
    zombie: { name: 'Zombie', sec: 2, at: t => { const m = stride(t, { size: 0.5, lift: 0.35, crouch: 6, arm: 0, elbow: 0, lean: 7, drop: 7, turn: 8, sway: 3 }); m.F.LArm = [-82 + 6 * S(TAU * t), 0, 6]; m.F.RArm = [-72 + 6 * C(TAU * t), 0, -4]; m.F.LFore = [-10, 0, 0]; m.F.RFore = [-18, 0, 0]; m.F.head = [6, 0, 16 * S(TAU * t)]; return m; } },
    dance: { name: 'Dance', sec: 2, n: 16, at: t => { const b = TAU * t, d = Math.abs(S(b * 2)); return { F: { hips: [0, 12 * S(b), 7 * S(b)], spine: [4, -8 * S(b), -7 * S(b)], chest: [6 * d, -10 * S(b), 0], head: [8 * d - 4, 10 * S(b), 5 * S(b)], LArm: [-50 - 30 * S(b), 0, 28 + 20 * C(b)], RArm: [-50 + 30 * S(b), 0, -28 - 20 * C(b)], LFore: [-85 - 20 * C(2 * b), 0, 0], RFore: [-85 + 20 * C(2 * b), 0, 0], LThigh: [-22 * d - 10 * pos0(S(b)), 0, 6 - 7 * S(b)], RThigh: [-22 * d - 10 * pos0(-S(b)), 0, -6 - 7 * S(b)], LShin: [40 * d + 16 * pos0(S(b)), 0, 0], RShin: [40 * d + 16 * pos0(-S(b)), 0, 0], LFoot: [-18 * d, 0, 0], RFoot: [-18 * d, 0, 0] }, hip: [0.045 * S(b), 0, 0] }; } },
    twist: { name: 'Twist', sec: 1, at: t => { const s = S(TAU * t); return { F: { hips: [0, 28 * s, 0], spine: [6, -22 * s, 0], chest: [4, -26 * s, 0], head: [0, 18 * s, 0], LArm: [-30 + 25 * s, 0, 18], RArm: [-30 - 25 * s, 0, -18], LFore: [-85, 0, 0], RFore: [-85, 0, 0], LThigh: [-26, 0, 7], RThigh: [-26, 0, -7], LShin: [46, 0, 0], RShin: [46, 0, 0], LFoot: [-20, 0, 0], RFoot: [-20, 0, 0] } }; } },
    jump: { name: 'Jump', sec: 1.4, once: true, n: 14, at: t => { const cr = bump(t, 0, 0.36) + 0.8 * bump(t, 0.66, 1), air = bump(t, 0.3, 0.72), up = ramp(t, 0.2, 0.38) * (1 - ramp(t, 0.6, 0.85)); return { F: { hips: [22 * cr, 0, 0], spine: [12 * cr, 0, 0], chest: [6 * cr - 8 * air, 0, 0], head: [-22 * cr, 0, 0], LArm: [40 * cr - 150 * up, 0, 10 + 10 * air], RArm: [40 * cr - 150 * up, 0, -10 - 10 * air], LFore: [-20 - 20 * cr, 0, 0], RFore: [-20 - 20 * cr, 0, 0], LThigh: [-62 * cr - 26 * air, 0, 3], RThigh: [-62 * cr - 10 * air, 0, -3], LShin: [84 * cr + 46 * air, 0, 0], RShin: [84 * cr + 30 * air, 0, 0], LFoot: [-42 * cr + 28 * air, 0, 0], RFoot: [-42 * cr + 28 * air, 0, 0] }, lift: 0.3 * air }; } },
    wave: { name: 'Wave', sec: 0.9, top: true, at: t => ({ F: { LArm: [0, 0, 118], LFore: [-20, 0, 38 + 24 * S(TAU * t)], LHand: [0, 0, 14 * S(TAU * t + 0.6)], head: [0, 6, 5 + 2 * S(TAU * t)] } }) },
    clap: { name: 'Clap', sec: 0.6, top: true, at: t => { const c = 0.5 + 0.5 * C(TAU * t); return { F: { LArm: [-52, 0, -4 + 24 * c], RArm: [-52, 0, 4 - 24 * c], LFore: [-48, -30, 0], RFore: [-48, 30, 0], LHand: [0, 0, 0], RHand: [0, 0, 0], head: [4 * c, 0, 0] } }; } },
    cheer: { name: 'Cheer', sec: 0.8, top: true, at: t => { const s = Math.abs(S(TAU * t / 2 + 0.01)); return { F: { LArm: [-12, 0, 150 + 14 * s], RArm: [-12, 0, -150 - 14 * s], LFore: [0, 0, 28 - 24 * s], RFore: [0, 0, -28 + 24 * s], chest: [-8, 0, 0], head: [-10, 0, 0] } }; } },
    punch: { name: 'Punch', sec: 0.9, n: 12, at: t => { const l = bump(t, 0, 0.42), r = bump(t, 0.48, 0.9); return { F: { hips: [4, -12 * l + 16 * r, 0], spine: [4, -10 * l + 14 * r, 0], chest: [4, -14 * l + 18 * r, 0], head: [2, 26 * l - 34 * r, 0], LArm: [-42 - 44 * l, 0, 12 * (1 - l)], RArm: [-42 - 44 * r, 0, -12 * (1 - r)], LFore: [-112 + 106 * l, 0, 0], RFore: [-112 + 106 * r, 0, 0], LThigh: [-26, 0, 8], RThigh: [8, 0, -10], LShin: [28, 0, 0], RShin: [22, 0, 0], LFoot: [-6, 0, 0], RFoot: [-26, 0, 0] } }; } },
    kick: { name: 'Kick', sec: 1.2, n: 12, once: true, at: t => { const w = bump(t, 0, 0.4), k = bump(t, 0.28, 0.85); return { F: { hips: [-14 * k, 10 * k, 0], spine: [8 * w - 6 * k, 0, 0], chest: [0, -12 * k, 0], head: [10 * k, 0, 0], RThigh: [26 * w - 92 * k, 0, 0], RShin: [70 * w + 12 * k, 0, 0], RFoot: [14 * k, 0, 0], LThigh: [-8 - 8 * k, 0, 0], LShin: [16, 0, 0], LFoot: [-8, 0, 0], LArm: [-60 * k, 0, 22], RArm: [44 * k, 0, -24], LFore: [-60, 0, 0], RFore: [-50, 0, 0] } }; } },
    nod: { name: 'Nod yes', sec: 0.7, top: true, at: t => ({ F: { head: [9 - 11 * C(TAU * t), 0, 0], neck: [3 - 3 * C(TAU * t), 0, 0] } }) },
    shake: { name: 'Shake no', sec: 0.8, top: true, at: t => ({ F: { head: [0, 24 * S(TAU * t), 0], neck: [0, 6 * S(TAU * t), 0] } }) },
    chat: { name: 'Chat', sec: 2.6, top: true, n: 12, face: 'talk', free: true, at: (t, sec, q) => ({ F: Object.assign(gestures(sec, q), { neck: [0, 2 * drift(sec * 0.5, q + 41), 0], head: [3 * drift(sec * 0.9, q + 42), 7 * drift(sec * 0.45, q + 43), 2.5 * drift(sec * 0.6, q + 44)] }) }) }
  };
  const POSES = {
    Stand: { LFore: [-8, 0, 0], RFore: [-8, 0, 0] },
    Hero: { chest: [-8, 0, 0], head: [-6, 0, 0], LArm: [14, 0, 42], RArm: [14, 0, -42], LFore: [-28, 0, -86], RFore: [-28, 0, 86], LThigh: [0, 0, 13], RThigh: [0, 0, -13], LFoot: [0, 0, -11], RFoot: [0, 0, 11] },
    Sit: { LThigh: [-88, 0, 6], RThigh: [-88, 0, -6], LShin: [88, 0, 0], RShin: [88, 0, 0], LArm: [-28, 0, 4], RArm: [-28, 0, -4], LFore: [-52, 0, 0], RFore: [-52, 0, 0] },
    'Hands up': { LArm: [0, 0, 160], RArm: [0, 0, -160], LFore: [-12, 0, 0], RFore: [-12, 0, 0], head: [-10, 0, 0] },
    Think: { RArm: [-48, 0, 8], RFore: [-125, 25, 0], LArm: [-20, 0, 0], LFore: [-72, -55, 0], head: [10, -8, -5], spine: [4, 0, 0] },
    Lunge: { hips: [8, 0, 0], LThigh: [-78, 0, 0], LShin: [80, 0, 0], LFoot: [-10, 0, 0], RThigh: [30, 0, 0], RShin: [26, 0, 0], RFoot: [-24, 0, 0], LArm: [36, 0, 12], RArm: [-60, 0, -8], LFore: [-40, 0, 0], RFore: [-60, 0, 0] }
  };
  const FULL = Object.fromEntries(ROLES.map(r => [r, [0, 0, 0]]));

  let speed = 100, strength = 100, clip = null;
  const boneIds = (e, r) => { const i = e.bones.indexOf(e.rig.roles[r]); return ['x', 'y', 'z'].map(a => e.id + '|b' + i + '|' + a); };
  const hipIds = (e) => ['x', 'y', 'z'].map(a => e.id + '|hip|' + a);
  function wipe(ids, f0, f1) { ids.forEach(id => { if (anim.keys[id]) anim.keys[id] = anim.keys[id].filter(k => k.f < f0 || k.f > f1); }); }

  // Poses the character at each frame and stores the result as ordinary, editable keys
  function bake(e, frames, roles, useHip, poseAt) {
    const g = e.rig, rs = roles.filter(r => g.roles[r]), f0 = frames[0], f1 = frames[frames.length - 1];
    const ids = [].concat(...rs.map(r => boneIds(e, r)), useHip ? hipIds(e) : []);
    const before = {};
    ids.forEach(id => { before[id] = get(id); });
    const rows = frames.map(f => { poseAt(f); return ids.map(get); });
    wipe(ids, f0, f1);
    ids.forEach((id, i) => {
      if (f0 > 0 && !(anim.keys[id] && anim.keys[id].length)) putKey(id, 0, before[id], 'hold');
      frames.forEach((f, j) => { const k = putKey(id, f, rows[j][i], 'curve'); k.ease = 'curve'; delete k.m; });
    });
  }

  function needRig() {
    const e = rigged();
    if (!e) { say('This needs a skeleton. Open Skeleton and press Find joints.'); return null; }
    if (!e.rig) { say('The arms and legs of this skeleton could not be recognised. Open Skeleton to build a new one.'); return null; }
    return e;
  }
  function span() { const f0 = anim.frame >= anim.frames - 2 ? 0 : anim.frame; return [f0, anim.frames]; }

  // How late each part of the body follows, as a part of one cycle. Loose ends arrive last
  const LATE = { hips: 0, spine: 0.012, chest: 0.028, neck: 0.045, head: 0.06, LArm: 0.02, RArm: 0.035, LFore: 0.05, RFore: 0.065, LHand: 0.085, RHand: 0.1 };
  const seedOf = (e) => { let h = 7; for (const c of e.id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 13; };
  function addMotion(key, across, quiet, under) {
    const e = needRig();
    if (!e) return;
    if (!quiet) mark();
    const m = MOTIONS[key], [f0, end] = span(), len = m.sec * anim.fps * 100 / speed;
    const cycles = m.once ? 1 : Math.max(1, Math.round((end - f0) / len)), cyc = m.once ? Math.min(len, end - f0) : (end - f0) / cycles;
    const n = Math.max(4, Math.round(cyc / Math.max(2, Math.round(anim.fps / 14)))), frames = [], q = seedOf(e), own = !m.free && !m.once && !m.gait && !['walk', 'run', 'sneak', 'zombie'].includes(key);
    for (let i = 0; i <= cycles * n; i++) { const f = Math.round(f0 + i * cyc / n); if (frames[frames.length - 1] !== f) frames.push(f); }
    const k = strength / 100, first = m.at(0).F, roles = under ? ROLES.filter(r => !anim.keys[boneIds(e, r)[0]]) : m.top ? Object.keys(first) : ROLES;
    const was = before(e, f0);
    bake(e, frames, roles, !m.top, f => {
      const u = (f - f0) / cyc, sec = (f - f0) / anim.fps * speed / 100, r = m.at(m.once ? clamp(u, 0, 1) : u % 1, sec, q), F = m.top ? {} : Object.assign({}, FULL);
      Object.keys(r.F).forEach(b => { F[b] = r.F[b].slice(); });
      // Loose ends come late, no two rounds are quite alike, and the body keeps breathing under it
      if (own) Object.keys(LATE).forEach(b => { if (!r.F[b]) return; const z = m.at((((u - LATE[b]) % 1) + 1) % 1, sec, q).F[b], big = 1 + 0.1 * drift(u * 0.8, q + 3); F[b] = z.map(v => v * big); });
      if (!m.free) { const d = (b, x, i) => { if (F[b]) F[b][x] += i; }; d('head', 0, 1.4 * drift(sec * 0.6, q + 51)); d('head', 1, 2.6 * drift(sec * 0.4, q + 52)); d('head', 2, 1.2 * drift(sec * 0.5, q + 53)); d('chest', 0, -1.2 * breath(sec)); ['LArm', 'RArm', 'LFore', 'RFore'].forEach((b, i) => d(b, 0, 2 * drift(sec * 0.7, q + 60 + i))); }
      Object.keys(F).forEach(b => { F[b] = F[b].map(v => v * k); });
      setPose(e, F);
      if (!m.top) { const h = r.hip || [0, 0, 0]; e.hip.x = h[0] * k; e.hip.z = h[2] * k; plantFeet(e, (r.lift || 0) * k); }
    });
    blendIn(was, f0);
    if (across) {
      const z = new (three().Vector3)(0, 0, 1).applyQuaternion(e.rig.qB), ry = 90 - Math.atan2(z.x, z.z) / RAD;
      ['px', 'ry'].forEach(p => wipe([e.id + '|' + p], f0, end));
      putKey(e.id + '|ry', f0, ry, 'linear');
      putKey(e.id + '|px', f0, -1.25, 'linear').ease = 'linear';
      putKey(e.id + '|px', end, 1.25, 'linear');
    }
    if (quiet) return;
    remember(e, m.name, f0, end);
    if (m.face && hasFace(e)) talkKeys(e, 'la la la oh yeah so then we go', f0, end, true);
    done(m.name + ' added from frame ' + f0 + '. Press play.');
  }
  // The head of someone with a body turns on the neck; without a body the whole head turns
  function headKeys(e, rows) {
    if (e.body) ensure(e);
    if (e.body && e.rig) { const by = new Map(rows.map(r => [r[0], r])); bake(e, [...by.keys()], ['neck', 'head'], false, f => { const [, x, y, z] = by.get(f); setPose(e, { neck: [x * 0.35, y * 0.4, z * 0.3], head: [x * 0.65, y * 0.6, z * 0.7] }); }); return; }
    const b = [e.rx, e.ry, e.rz];
    wipe(['rx', 'ry', 'rz'].map(k => e.id + '|' + k), rows[0][0], rows[rows.length - 1][0]);
    rows.forEach(([f, ...v]) => ['rx', 'ry', 'rz'].forEach((k, i) => { putKey(e.id + '|' + k, f, +(b[i] + v[i]).toFixed(2), 'curve').ease = 'curve'; }));
  }
  function done(msg) {
    applyFrame(anim.frame);
    render();
    refresh();
    say(msg);
  }

  function applyPoseNow(F, msg) {
    const e = needRig();
    if (!e) return;
    mark();
    setPose(e, Object.assign({}, FULL, F));
    plantFeet(e, 0);
    state.obj3DDirty = true;
    render();
    say(msg);
  }

  // Motion copy: stored as poses from standing, so it fits any other character's skeleton
  function copyMotion() {
    const e = needRig();
    if (!e) return;
    const ids = Object.keys(anim.keys).filter(id => objOf(id) === e && /\|(b\d+|hip)\|/.test(id) && anim.keys[id].length);
    if (!ids.length) { say('This character has no body motion to copy yet.'); return; }
    const frames = [...new Set([].concat(...ids.map(id => anim.keys[id].map(k => k.f))))].sort((a, b) => a - b), now = anim.frame;
    clip = { fps: anim.fps, name: e.name, poses: frames.map(f => { setMany(valuesAt(f, id => ids.includes(id))); return { f: f - frames[0], F: getPose(e), hip: Object.assign({}, e.hip) }; }) };
    applyFrame(now);
    render();
    drawTab();
    say('Copied ' + frames.length + ' poses. Select another character, then press Paste.');
  }
  // eases from where the body was into the move that starts at f0
  const bodyIds = (e) => [].concat(...ROLES.filter(r => e.rig.roles[r]).map(r => boneIds(e, r)), hipIds(e));
  function before(e, f0) { const was = {}; bodyIds(e).forEach(id => { const k = anim.keys[id]; if (k && k.length && k[0].f < f0) was[id] = evalTrack(k, f0); }); return was; }
  function blendIn(was, f0) {
    const n = Math.round(anim.fps * 0.4);
    Object.keys(was).forEach(id => (anim.keys[id] || []).forEach(k => { if (k.f < f0 || k.f > f0 + n) return; const t = (k.f - f0) / n, w = t * t * (3 - 2 * t); k.v = was[id] + (k.v - was[id]) * w; }));
    applyFrame(anim.frame); render(); drawTimeline();
  }
  function pasteMotion(c, mirror) {
    const e = needRig();
    if (!e || !c) return;
    mark();
    const f0 = anim.frame, k = anim.fps / c.fps, by = new Map();
    c.poses.forEach(p => by.set(f0 + Math.round(p.f * k), p));
    const frames = [...by.keys()].filter(f => f <= anim.frames), was = before(e, f0);
    bake(e, frames, ROLES, true, f => {
      const p = by.get(f);
      setPose(e, mirror ? mirrored(p.F) : p.F);
      e.hip = { x: mirror ? -p.hip.x : p.hip.x, y: p.hip.y, z: p.hip.z };
      applyHip(e);
    });
    blendIn(was, f0);
    done('Motion added at frame ' + f0 + ', blended in from what came before.');
  }
  const SAVE = 'mosaicMotions';
  const savedMotions = () => { try { return JSON.parse(localStorage.getItem(SAVE) || '{}'); } catch (err) { return {}; } };

  const MOVES = 'mosaicMoves';
  const allMoves = () => { try { return JSON.parse(localStorage.getItem(MOVES) || '{}'); } catch (err) { return {}; } };
  const keepMoves = (m) => { try { localStorage.setItem(MOVES, JSON.stringify(m)); } catch (err) { say('There is no room to save more moves. Remove one first.'); } };
  function remember(e, name, f0, f1) {
    const ids = [].concat(...ROLES.filter(r => e.rig.roles[r]).map(r => boneIds(e, r)), hipIds(e)).filter(id => anim.keys[id] && anim.keys[id].length), now = anim.frame;
    const frames = [...new Set([].concat(...ids.map(id => anim.keys[id].map(k => k.f))))].filter(f => f >= f0 && f <= f1).sort((a, b) => a - b);
    if (frames.length < 2) return;
    const poses = frames.map(f => { setMany(valuesAt(f, id => ids.includes(id))); const F = getPose(e); Object.keys(F).forEach(r => { F[r] = F[r].map(v => +v.toFixed(1)); }); return { f: f - frames[0], F, hip: Object.assign({}, e.hip) }; });
    applyFrame(now);
    const all = allMoves(); all[e.name] = (all[e.name] || []).filter(m => m.name !== name).concat({ name, fps: anim.fps, poses }).slice(-8); keepMoves(all);
  }
  function movesPanel(p) {
    const e = rigged(); if (!e || !e.rig) return;
    const all = allMoves(), names = Object.keys(all).filter(n => all[n].length).sort((a, b) => (b === e.name) - (a === e.name));
    p.append(head(e.name + '’s moves'));
    if (!names.length) { p.append(note('Every movement you give a character is saved here to use again.')); return; }
    const s = el('select', FIELD); s.setAttribute('aria-label', 'Saved moves');
    names.forEach(n => { const g = el('optgroup'); g.label = n === e.name ? n : 'Borrow from ' + n; all[n].forEach((m, i) => { const o = el('option', '', m.name); o.value = n + '|' + i; g.append(o); }); s.append(g); });
    const picked = () => { const [n, i] = s.value.split('|'); return { n, i: +i, m: all[n][+i] }; };
    p.append(s, row(btn('Do this move here', () => pasteMotion(picked().m), MAIN), btn('Forget it', () => { const q = picked(); all[q.n].splice(q.i, 1); keepMoves(all); drawTab(); })));
  }

  // Motion that came inside a GLB or FBX file
  function useClip(a) {
    const e = rigged();
    if (!e) { say('This file has a motion but no bones, so it cannot be used here.'); return; }
    mark();
    const T = three(), model = e.root.children[0], [f0, end] = span(), rate = anim.fps * 100 / speed;
    const mixer = new T.AnimationMixer(model), keep = e.bones.map(b => [b.position.clone(), b.scale.clone()]);
    mixer.clipAction(a).play();
    const len = Math.max(1, a.duration * rate), step = Math.max(1, Math.round(anim.fps / 10)), frames = [];
    for (let f = f0; f < end; f += step) frames.push(f);
    frames.push(end);
    const ids = [].concat(...e.bones.map((b, i) => ['x', 'y', 'z'].map(k => e.id + '|b' + i + '|' + k)), e.rig ? hipIds(e) : []);
    let base = null;
    const rows = frames.map(f => {
      mixer.setTime(((f - f0) % len) / rate);
      e.bones.forEach(syncFK);
      if (e.rig) {
        const g = e.rig, M = g.parentInv.clone().invert(), h = g.roles.hips.position.clone().applyMatrix4(M).sub(g.hipsLocal.clone().applyMatrix4(M)).applyQuaternion(g.qBi).divideScalar(g.H);
        if (!base) base = h.clone();
        e.hip = { x: h.x - base.x, y: h.y, z: h.z - base.z };
      }
      return ids.map(get);
    });
    mixer.stopAllAction();
    mixer.uncacheRoot(model);
    e.bones.forEach((b, i) => { b.position.copy(keep[i][0]); b.scale.copy(keep[i][1]); });
    wipe(ids, f0, end);
    ids.forEach((id, i) => {
      const col = rows.map(r => r[i]);
      if (Math.max(...col) - Math.min(...col) < 1e-4 && Math.abs(col[0]) < 1e-4) return;
      frames.forEach((f, j) => { putKey(id, f, col[j], 'curve').ease = 'curve'; });
    });
    done('Added “' + (a.name || 'motion') + '” from the file.');
  }

  function keysFor(id, list, f0) { wipe([id], f0, anim.frames); list.forEach(([f, v, ease]) => { putKey(id, Math.round(f), v, ease || 'smooth').ease = ease || 'smooth'; }); }
  function blinkKeys(e) {
    const list = [[0, 0]], fps = anim.fps, q = seedOf(e), R = (n) => { const s = Math.sin(n * 57.3 + q) * 43758.5; return s - Math.floor(s); };
    // Lids drop fast and rise slowly. Waits are uneven, and now and then there are two in a row
    for (let f = fps * (0.5 + R(1)), i = 2; f + 0.4 * fps < anim.frames; i++) { const full = 88 + 12 * R(i + 90); list.push([f, 0, 'curve'], [f + 0.08 * fps, full, 'curve'], [f + 0.17 * fps, full * 0.4, 'curve'], [f + 0.34 * fps, 0]); f += R(i + 30) < 0.13 ? 0.42 * fps : fps * (1.1 - 2 * Math.log(1 - 0.85 * R(i))); }
    keysFor(e.id + '|f|blink', list, 0);
  }
  /* Speech. Letters become sounds, and every sound is a mouth shape: [jaw, round/wide, lips together, tongue] */
  const SHAPES = {
    A: [72, 5, 0, 0], E: [40, 45, 0, 10], I: [20, 80, 0, 25], O: [55, -65, 0, 0], U: [22, -100, 0, 0], M: [0, 0, 100, 0], F: [12, 15, 60, 0, 100], TH: [18, 10, 0, 95], L: [32, 10, 0, 75],
    T: [14, 22, 0, 62], S: [7, 50, 0, 30], SH: [14, -60, 0, 25], R: [20, -48, 0, 35], W: [12, -92, 0, 0], K: [24, 6, 0, 10], UH: [38, 0, 0, 0], H: [30, 5, 0, 0]
  };
  const SOUNDS = [['tion', 'SH UH M'], ['igh', 'A I'], ['tch', 'T SH'], ['sch', 'S K'], ['th', 'TH'], ['sh', 'SH'], ['ch', 'T SH'], ['ph', 'F'], ['wh', 'W'], ['ck', 'K'], ['ng', 'K'], ['qu', 'K W'], ['ee', 'I'], ['ea', 'I'], ['ie', 'I'], ['oo', 'U'], ['ou', 'A U'], ['ow', 'A U'], ['oa', 'O U'], ['oi', 'O I'], ['oy', 'O I'], ['ai', 'E I'], ['ay', 'E I'], ['ey', 'E I'], ['au', 'O'], ['aw', 'O'], ['er', 'UH R'], ['ur', 'UH R'], ['ir', 'UH R'],
    ['a', 'A'], ['e', 'E'], ['i', 'E'], ['o', 'O'], ['u', 'UH'], ['y', 'I'], ['m', 'M'], ['b', 'M'], ['p', 'M'], ['f', 'F'], ['v', 'F'], ['l', 'L'], ['t', 'T'], ['d', 'T'], ['n', 'T'], ['s', 'S'], ['z', 'S'], ['c', 'K'], ['x', 'K S'], ['j', 'SH'], ['g', 'K'], ['k', 'K'], ['q', 'K'], ['r', 'R'], ['w', 'W'], ['h', 'H']];
  const VOWEL = new Set(['A', 'E', 'I', 'O', 'U', 'UH']);
  function soundsOf(words) {
    const out = [];
    words.toLowerCase().split(/\s+/).forEach(w => {
      const letters = w.replace(/[^a-z]/g, ''), end = /[.!?…]$/.test(w) ? 6 : /[,;:]$/.test(w) ? 3.5 : 0.5;
      let i = 0, first = true;
      while (i < letters.length) {
        const s = SOUNDS.find(([k]) => letters.startsWith(k, i));
        // A last silent e, and doubled letters, make no sound of their own
        if (s && !(s[0] === 'e' && i === letters.length - 1 && letters.length > 3) && !(i && s[0].length === 1 && letters[i - 1] === s[0])) s[1].split(' ').forEach(x => { const v = VOWEL.has(x); out.push({ x, n: v ? (first ? 2.4 : 1.7) : 1, a: v ? (first ? 1.12 : 0.85) : 1 }); if (v) first = false; });
        i += s ? s[0].length : 1;
      }
      out.push({ x: null, n: end });
    });
    return out;
  }
  function speak(e, words, f0, end) {
    const list = soundsOf(words), unit = anim.fps * 0.062 * 100 / speed, ids = ['mouth', 'wide', 'press', 'tongue', 'bite'].map(k => e.id + '|f|' + k);
    // Long lines are fitted into the time there is
    const total = list.reduce((s, q) => s + q.n, 0) * unit, k = Math.min(1, Math.max(1, end - f0 - 2) / total), last = Math.min(end, Math.ceil(f0 + total * k) + 2), loud = strength / 100;
    wipe(ids, f0, last);
    const put = (f, s, a = 1) => ids.forEach((id, i) => { putKey(id, Math.round(f), +clamp((s[i] || 0) * (i === 0 ? a * loud : 1), -100, 110).toFixed(1), 'smooth').ease = 'smooth'; });
    let f = f0 + 1;
    put(f0, [0, 0, 0, 0]);
    list.forEach((q) => {
      const len = q.n * unit * k;
      if (q.x) put(f + len * 0.45, SHAPES[q.x], q.a);
      else if (q.n > 1) { put(f + Math.min(2, len * 0.3), [0, 0, 0, 0]); put(f + len, [0, 0, 0, 0]); }
      f += len;
    });
    put(last, [0, 0, 0, 0]);
    // Eyebrows lift on the first word, and a little on questions
    const b = e.id + '|f|brow', bv = get(b);
    wipe([b], f0, last);
    [[f0, bv], [f0 + 4, clamp(bv + 28, -100, 100)], [f0 + 12, bv], [last - 6, clamp(bv + (/\?/.test(words) ? 45 : 0), -100, 100)], [last, bv]].forEach(([q, v]) => { if (q >= f0 && q <= last) putKey(b, Math.round(q), v, 'smooth'); });
    return last;
  }
  // Eyes jump from place to place and rest there, the way real ones do
  function glanceKeys(e) {
    const ids = ['lookx', 'looky'].map(k => e.id + '|f|' + k);
    wipe(ids, 0, anim.frames);
    let f = 0, i = 1, x = 0, y = 0;
    const R = (n) => { const s = Math.sin(n * 91.7 + 2.1) * 43758.5; return s - Math.floor(s); };
    ids.forEach(id => putKey(id, 0, 0, 'smooth'));
    while (f < anim.frames - 4) {
      f += Math.round(anim.fps * (0.35 + 2 * R(i) * R(i + 7)));
      if (f >= anim.frames - 3) break;
      putKey(ids[0], f, x, 'smooth'); putKey(ids[1], f, y, 'smooth');
      const far = R(i + 120) > 0.72 ? 1 : 0.28; x = Math.round((R(i + 40) - 0.5) * 80 * far); y = Math.round((R(i + 80) - 0.6) * 36 * far);
      putKey(ids[0], f + 2, x, 'smooth'); putKey(ids[1], f + 2, y, 'smooth');
      i++;
    }
  }
  function talkKeys(e, words, f0, end, mute) {
    if (!mute) return api.voice().lay(kit, e, { text: words }, f0, end);
    if (!e.face) return speak(e, words, f0, end);
    const list = [[f0, 0]], step = Math.max(1, anim.fps * 0.075 * 100 / speed);
    const open = { a: 85, o: 72, u: 40, e: 55, i: 45, y: 38, m: 0, b: 0, p: 0, f: 8, v: 8, w: 25, ' ': 4 };
    let f = f0 + step;
    for (const ch of words.toLowerCase()) {
      if (f >= end) break;
      if (/[.,!?]/.test(ch)) { list.push([f, 0]); f += step * 4; continue; }
      const v = open[ch];
      if (v === undefined) { f += step * 0.5; continue; }
      list.push([f, v]);
      f += step;
    }
    list.push([Math.min(f, end), 0]);
    keysFor(e.id + '|f|mouth', list, f0);
  }

  const EFFECTS = {
    Object: {
      Spin: (id, f, n, e) => keysFor(id + 'ry', [[f, e.ry, 'linear'], [n, e.ry + 360]], f),
      Bounce: (id, f, n, e) => { const l = []; for (let i = 0; i <= 4; i++) l.push([f + (n - f) * i / 4, i % 2 ? e.py : e.py + 0.35, i % 2 ? 'smooth' : 'bounce']); keysFor(id + 'py', l, f); },
      Float: (id, f, n, e) => keysFor(id + 'py', [0, 1, 2, 3, 4].map(i => [f + (n - f) * i / 4, e.py + (i % 2 ? (i === 1 ? 0.07 : -0.07) : 0)]), f),
      'Pop in': (id, f, n, e) => keysFor(id + 's', [[f, 0.01, 'over'], [Math.min(n, f + anim.fps * 0.6), e.s]], f)
    },
    Camera: {
      'Orbit round': (f, n) => keysFor('cam|az', [[f, state.cam3.az, 'linear'], [n, state.cam3.az + 360]], f),
      'Push in': (f, n) => keysFor('cam|zoom', [[f, state.cam3.zoom], [n, state.cam3.zoom * 1.7]], f),
      Swing: (f, n) => keysFor('cam|az', [0, 1, 2, 3, 4].map(i => [f + (n - f) * i / 4, state.cam3.az + [0, 28, 0, -28, 0][i]]), f),
      Shake: (f, n) => ['x', 'y', 'roll'].forEach((k, j) => { const l = []; for (let q = f, i = 0; q < n; q += 2, i++) l.push([q, state.cam3[k] + (k === 'roll' ? 1.4 : 0.012) * S(i * 2.4 + j * 2) * C(i * 1.3 + j), 'curve']); keysFor('cam|' + k, l, f); })
    },
    Light: {
      Sweep: (f, n) => keysFor('light|az', [[f, -80], [(f + n) / 2, 80], [n, -80]], f),
      'Circle round': (f, n) => keysFor('light|az', [[f, state.light3.az, 'linear'], [n, state.light3.az + 360]], f),
      Flicker: (f, n) => { const l = []; for (let q = f, i = 0; q < n; q += 2, i++) l.push([q, 1.3 + 0.8 * S(i * 2.1) * C(i * 0.9), 'hold']); keysFor('light|int', l, f); },
      'Fade up': (f, n) => keysFor('light|int', [[f, 0], [f + (n - f) * 0.5, state.light3.int || 1.3]], f)
    },
    Text: {
      Typewriter: (f, n, t, id) => keysFor(id + 'reveal', [[f, 0, 'linear'], [f + Math.min((n - f) * 0.7, [...t.text].length * anim.fps * 0.09), 100]], f),
      'Fade in': (f, n, t, id) => keysFor(id + 'opacity', [[f, 0], [f + Math.min(n - f, anim.fps), 100]], f),
      'Slide in': (f, n, t, id) => { keysFor(id + 'x', [[f, t.x - 0.9, 'over'], [f + Math.min(n - f, anim.fps), t.x]], f); },
      'Pop up': (f, n, t, id) => keysFor(id + 'size', [[f, 0.5, 'over'], [f + Math.min(n - f, anim.fps * 0.6), t.size]], f),
      Wobble: (f, n, t, id) => keysFor(id + 'arc', [0, 1, 2, 3, 4].map(i => [f + (n - f) * i / 4, [0, 45, 0, -45, 0][i]]), f)
    },
    Photo: {
      'Fade from black': (f, n) => keysFor('photo|exposure', [[f, photoMin('exposure')], [f + Math.min(n - f, anim.fps * 1.5), state.global.exposure]], f),
      'Drain colour': (f, n) => keysFor('photo|saturation', [[f, state.global.saturation], [n, photoMin('saturation')]], f)
    }
  };
  const photoMin = (k) => { const s = document.getElementById('param-' + k); return s ? parseFloat(s.min) : -1; };
  function addEffect(group, name) {
    const fn = EFFECTS[group][name], [f, n] = span(), e = sel3D(), t = api.selectedText();
    if (group === 'Object' && !e) { say('Select a 3D object first.'); return; }
    if (group === 'Text' && !t) { say('Select a text box on the photo first.'); return; }
    mark();
    if (group === 'Object') fn(e.id + '|', f, n, e); else if (group === 'Text') fn(f, n, t, 't:' + t.id + '|'); else fn(f, n);
    done(name + ' added from frame ' + f + '.');
  }

  /* ---------------------------------------------------------------- ONION SKIN */
  let ghostMat = null;
  function drawOnionSkin(R, aspect) {
    if (!anim.onion || !isOpen || anim.playing || anim.exporting || joints) return;
    const T = three(), only = (id) => !!objOf(id), ids = Object.keys(anim.keys).filter(id => only(id) && anim.keys[id].length && resolve(id) && !/\|f\||\|rough$/.test(id));
    if (!ids.length) return;
    if (!ghostMat) ghostMat = new T.MeshBasicMaterial({ transparent: true, depthWrite: false });
    const now = {}, step = Math.max(2, Math.round(anim.fps / 6)), vis = R.catcher.visible;
    ids.forEach(id => { now[id] = get(id); });
    R.scene.overrideMaterial = ghostMat;
    const auto = R.renderer.shadowMap.autoUpdate;
    R.renderer.shadowMap.autoUpdate = false;
    [[-2, 0.1, 0xff6b6b], [2, 0.1, 0x4ade80], [-1, 0.22, 0xff6b6b], [1, 0.22, 0x4ade80]].forEach(([k, o, c]) => {
      const f = anim.frame + k * step;
      if (f < 0 || f >= anim.frames) return;
      setMany(valuesAt(f, id => ids.includes(id)));
      api.place3D(R, aspect);
      R.catcher.visible = false;
      ghostMat.color.set(c); ghostMat.opacity = o;
      R.renderer.render(R.scene, R.camera);
      R.renderer.clearDepth();
    });
    R.scene.overrideMaterial = null;
    R.renderer.shadowMap.autoUpdate = auto;
    setMany(now);
    api.place3D(R, aspect);
    R.catcher.visible = vis;
  }

  /* ---------------------------------------------------------------- PLAYBACK */
  let raf = 0, last = 0, acc = 0;
  function tick(ts) {
    if (!anim.playing) return;
    acc += last ? Math.min(ts - last, 500) : 0;
    last = ts;
    const heard = api.movie().clock(), n = heard === null ? Math.floor(acc / (1000 / anim.fps)) : Math.floor(heard) - anim.frame;
    if (n > 0) { acc = heard === null ? acc - n * 1000 / anim.fps : 0; const next = (anim.frame + n) % anim.frames, again = next < anim.frame; applyFrame(next); if (again) api.movie().playing(true); render(); drawTransport(); drawTimeline(); } // skips frames to hold real speed
    raf = requestAnimationFrame(tick);
  }
  function setPlaying(on) {
    if (on === anim.playing) return;
    anim.playing = on;
    cancelAnimationFrame(raf);
    api.movie().playing(on);
    if (on) { last = 0; acc = 0; raf = requestAnimationFrame(tick); } else { syncSnap(); if (window.weapons) window.weapons.seek(anim.frame, false); state.obj3DDirty = true; render(); api.refresh3DPanel(); }
    refresh();
  }
  function showFrame(f) {
    f = clamp(Math.round(f), 0, anim.frames - 1);
    if (anim.playing) setPlaying(false);
    applyFrame(f);
    render();
    refresh();
  }
  function keyAll() {
    const e = sel3D(), t = api.selectedText();
    mark();
    if (e) {
      (e.kind === 'light' ? [...OBJ.slice(0, 7), ...LAMP] : OBJ.slice(0, 10)).forEach(k => putKey(e.id + '|' + k, anim.frame, get(e.id + '|' + k)));
      if (hasFace(e)) FACE.forEach(k => putKey(e.id + '|f|' + k, anim.frame, get(e.id + '|f|' + k), k === 'expr' ? 'hold' : 'smooth'));
      if (e.bones && e.bones.length) {
        e.bones.forEach((b, i) => { const f = b.userData.fk, id = e.id + '|b' + i + '|'; if (Math.hypot(f.x, f.y, f.z) > 0.01 || anim.keys[id + 'x']) ['x', 'y', 'z'].forEach(a => putKey(id + a, anim.frame, f[a])); });
        hipIds(e).forEach(id => putKey(id, anim.frame, get(id)));
      }
    } else if (t) TEXT.forEach(k => putKey('t:' + t.id + '|' + k, anim.frame, get('t:' + t.id + '|' + k)));
    else CAM.forEach(k => putKey('cam|' + k, anim.frame, get('cam|' + k)));
    refresh();
    say('Key set at frame ' + anim.frame + '.');
  }

  /* ---------------------------------------------------------------- EXPORT
     Frames are rendered one at a time and encoded, so quality never depends on playback speed
     and path-traced clips work the same way as preview ones. */
  let stopExport = false, outSize = 1280, lastSaid = '';
  async function renderFrames(each) {
    if (!state.image) { say('Open a photo first.'); return false; }
    setPlaying(false);
    tab = 'export';
    const back = anim.frame;
    anim.exporting = true;
    stopExport = false;
    drawTab();
    let ok = true;
    try {
      for (let f = 0; f < anim.frames; f++) {
        if (stopExport) { ok = false; break; }
        applyFrame(f);
        render();
        if (api.tracing.on && state.objs3D.length) await api.tracing.run;
        await each(f);
        say('Rendering frame ' + (f + 1) + ' of ' + anim.frames + '…');
        if (meter) meter.value = (f + 1) / anim.frames;
        if (f % 4 === 0) await new Promise(r => setTimeout(r));
      }
    } finally {
      anim.exporting = false;
      applyFrame(back);
      render();
      refresh();
    }
    if (!ok) say('Export stopped.');
    return ok;
  }
  // Where the video will be posted: its shape, size, and the part that app buttons do not cover
  const PLACES = {
    '': { name: 'Same shape as the photo' },
    youtube: { name: 'YouTube, 16:9', w: 1920, h: 1080, safe: [0.05, 0.05, 0.05, 0.1] },
    tiktok: { name: 'TikTok, 9:16', w: 1080, h: 1920, safe: [0.11, 0.17, 0.06, 0.2] },
    reels: { name: 'Instagram Reels, 9:16', w: 1080, h: 1920, safe: [0.11, 0.08, 0.06, 0.2] },
    post: { name: 'Instagram post, 4:5', w: 1080, h: 1350, safe: [0.05, 0.05, 0.05, 0.05] },
    square: { name: 'Square, 1:1', w: 1080, h: 1080, safe: [0.05, 0.05, 0.05, 0.05] }
  };
  let place = '', queue = [], guides = false, meter = null;
  // the middle of the picture, cut to the shape asked for
  function cut(sw, sh, w, h) { const k = Math.min(sw / w, sh / h); return [(sw - w * k) / 2, (sh - h * k) / 2, w * k, h * k]; }
  function paintOut(x, c, f) {
    x.drawImage(glCanvas, ...cut(glCanvas.width, glCanvas.height, c.width, c.height), 0, 0, c.width, c.height);
    api.movie().paint(x, c.width, c.height, f);
  }
  function drawGuides() {
    let g = document.getElementById('safeGuides');
    const P = PLACES[place];
    if (!guides || !P.w || tab !== 'export' || anim.exporting) { if (g) g.remove(); return; }
    if (!g) { g = document.createElement('div'); g.id = 'safeGuides'; g.setAttribute('aria-hidden', 'true'); g.append(document.createElement('div')); document.body.append(g); }
    const r = glCanvas.getBoundingClientRect(), [x, y, w, h] = cut(r.width, r.height, P.w, P.h), [t, rt, l, b] = P.safe;
    g.style.cssText = `position:fixed;pointer-events:none;z-index:5;left:${r.left + x}px;top:${r.top + y}px;width:${w}px;height:${h}px;box-shadow:0 0 0 9999px rgba(0,0,0,.45);outline:1px solid #fff`;
    g.firstChild.style.cssText = `position:absolute;left:${l * 100}%;top:${t * 100}%;right:${rt * 100}%;bottom:${b * 100}%;border:1px dashed #fbbf24`;
  }
  window.addEventListener('resize', () => drawGuides());
  document.addEventListener('click', () => setTimeout(() => { if (!host.offsetParent) guides = false; drawGuides(); }, 0));
  function outCanvas(max, even) {
    const P = PLACES[place], sw = P.w || glCanvas.width, sh = P.h || glCanvas.height, k = Math.min(1, max / Math.max(sw, sh)), c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(sw * k)); c.height = Math.max(2, Math.round(sh * k));
    if (even) { c.width -= c.width % 2; c.height -= c.height % 2; }
    return c;
  }
  const guard = (fn) => async () => { if (anim.exporting) return; try { await fn(); } catch (err) { say('Export failed: ' + ((err && err.message) || err)); } };
  const exportGIF = guard(async () => {
    const { GIFEncoder, quantize, applyPalette } = await import(LIB.gif);
    const gif = GIFEncoder(), c = outCanvas(Math.min(outSize, 640)), x = c.getContext('2d', { willReadFrequently: true });
    // GIF timing is in hundredths of a second, so 50 fps is the most it can show
    const skip = Math.max(1, Math.ceil(anim.fps / 25)), cs = (f) => Math.round(f * 100 / anim.fps);
    const ok = await renderFrames(async f => {
      if (f % skip) return;
      paintOut(x, c, f);
      const { data } = x.getImageData(0, 0, c.width, c.height), pal = quantize(data, 256);
      gif.writeFrame(applyPalette(data, pal), c.width, c.height, { palette: pal, delay: (cs(Math.min(f + skip, anim.frames)) - cs(f)) * 10 });
    });
    if (!ok) return;
    gif.finish();
    const b = new Blob([gif.bytes()], { type: 'image/gif' });
    api.downloadBlob(b, 'mosaic-animation.gif');
    say('GIF saved, ' + (b.size / 1048576).toFixed(1) + ' MB.');
  });
  const exportMP4 = guard(async () => {
    if (!window.VideoEncoder) { say('This browser cannot write MP4 files. Use GIF or PNG frames.'); return; }
    const { Muxer, ArrayBufferTarget } = await import(LIB.mp4);
    const c = outCanvas(outSize, true), x = c.getContext('2d'), base = { width: c.width, height: c.height, bitrate: Math.round(clamp(c.width * c.height * anim.fps * 0.15, 2e6, 4e7)), framerate: anim.fps };
    let cfg = null;
    for (const codec of ['avc1.640033', 'avc1.4d0033', 'avc1.42003e', 'avc1.42001f']) { const q = Object.assign({ codec }, base); if ((await VideoEncoder.isConfigSupported(q)).supported) { cfg = q; break; } }
    if (!cfg) { say('This browser cannot encode video at this size. Try a smaller size.'); return; }
    const sound = await api.movie().track(), ac = sound ? await api.movie().audioCodec() : null;
    const target = new ArrayBufferTarget(), mux = new Muxer({ target, video: { codec: 'avc', width: c.width, height: c.height, frameRate: anim.fps }, fastStart: 'in-memory', ...(ac ? { audio: { codec: ac.name, sampleRate: 48000, numberOfChannels: 2 } } : {}) });
    let bad = null;
    const enc = new VideoEncoder({ output: (chunk, meta) => mux.addVideoChunk(chunk, meta), error: err => { bad = err; } });
    enc.configure(cfg);
    const ok = await renderFrames(async f => {
      if (bad) throw bad;
      paintOut(x, c, f);
      const vf = new VideoFrame(c, { timestamp: Math.round(f * 1e6 / anim.fps), duration: Math.round(1e6 / anim.fps) });
      enc.encode(vf, { keyFrame: f % (anim.fps * 2) === 0 });
      vf.close();
      while (enc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 5));
    });
    if (!ok) { enc.close(); return; }
    await enc.flush();
    if (bad) throw bad;
    if (ac) { say('Adding the sound…'); await api.movie().encode(mux, ac.codec, sound); }
    mux.finalize();
    const b = new Blob([target.buffer], { type: 'video/mp4' });
    api.downloadBlob(b, 'mosaic-animation.mp4');
    say('MP4 saved, ' + (b.size / 1048576).toFixed(1) + ' MB' + (ac ? ', with sound.' : sound ? '. This browser could not add the sound.' : '.'));
  });
  const exportPNG = guard(async () => {
    const files = [];
    const ok = await renderFrames(async f => {
      const c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = glCanvas.width; c.height = glCanvas.height;
      x.drawImage(glCanvas, 0, 0);
      api.movie().paint(x, c.width, c.height, f);
      const b = await new Promise(r => c.toBlob(r, 'image/png'));
      files.push({ name: 'frame_' + String(f).padStart(4, '0') + '.png', data: new Uint8Array(await b.arrayBuffer()) });
    });
    if (!ok) return;
    api.downloadBlob(api.buildZip(files), 'mosaic-frames.zip');
    say('Saved ' + files.length + ' PNG frames in a zip.');
  });

  // characters and objects only, with nothing behind them
  const exportAlpha = guard(async () => {
    if (!state.objs3D.length) { say('Add a character or an object first.'); return; }
    const files = [], c = outCanvas(outSize), x = c.getContext('2d');
    const ok = await renderFrames(async f => {
      const layer = api.layer3D();
      x.clearRect(0, 0, c.width, c.height);
      x.drawImage(layer, ...cut(layer.width, layer.height, c.width, c.height), 0, 0, c.width, c.height);
      const b = await new Promise(r => c.toBlob(r, 'image/png'));
      files.push({ name: 'frame_' + String(f).padStart(4, '0') + '.png', data: new Uint8Array(await b.arrayBuffer()) });
    });
    if (!ok) return;
    api.downloadBlob(api.buildZip(files), 'mosaic-transparent.zip');
    say('Saved ' + files.length + ' transparent PNG frames in a zip.');
  });
  const KINDS = { mp4: ['MP4 video', () => exportMP4()], gif: ['GIF', () => exportGIF()], png: ['PNG frames', () => exportPNG()], alpha: ['Transparent frames', () => exportAlpha()] };
  async function runQueue() {
    const jobs = queue.slice(), was = [place, outSize];
    for (const j of jobs) {
      place = j.place; outSize = j.size;
      await KINDS[j.kind][1]();
      if (stopExport) break;
      queue.splice(queue.indexOf(j), 1);
    }
    [place, outSize] = was; refresh();
    if (!stopExport) say('Queue finished: ' + jobs.length + ' exports saved.');
  }

  /* ---------------------------------------------------------------- DOCK */
  const BTN = 'btn small', MAIN = 'btn small primary', FIELD = 'field';
  const host = document.getElementById('panelAnimate');
  const dock = document.getElementById('csDock');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const btn = (text, fn, cls, title) => { const b = el('button', cls || BTN, text); b.type = 'button'; if (title) b.title = title; b.addEventListener('click', fn); return b; };
  const row = (...kids) => { const r = el('div', 'row'); r.append(...kids); return r; };
  const note = (t) => el('p', 'hint', t);
  const head = (t) => el('h4', '', t);
  let live = [];
  function slider(label, min, max, step, read, write) {
    const w = el('label', 'ctl'), top = el('div', 'ctl-top'), val = el('span', 'val'), i = el('input', 'slider');
    top.append(el('span', '', label), val);
    i.setAttribute('aria-label', label);
    Object.assign(i, { type: 'range', min, max, step });
    const show = () => { if (document.activeElement !== i || !i.matches(':active')) i.value = read(); val.textContent = Math.round(read() * 100) / 100; };
    i.addEventListener('pointerdown', mark);
    i.addEventListener('input', () => { write(parseFloat(i.value)); render(); val.textContent = Math.round(read() * 100) / 100; });
    show();
    live.push(show);
    w.append(top, i);
    return w;
  }
  const track = (label, id, min, max, step) => slider(label, min, max, step, () => get(id), v => setMany({ [id]: v }));
  const grid = (...kids) => { const g = el('div', 'grid2'); g.append(...kids); return g; };
  function check(label, on, fn) { const l = el('label', 'check'), i = el('input'); i.type = 'checkbox'; i.checked = on; i.addEventListener('change', () => fn(i.checked)); l.append(i, label); return l; }
  function pick(accept, fn, multi) { const i = el('input'); i.type = 'file'; i.accept = accept; i.multiple = !!multi; i.addEventListener('change', async () => { for (const f of i.files) await fn(f); }); i.click(); }

  const TABS = { easy: 'Easy', voice: 'Voice', rig: 'Skeleton', pose: 'Pose', face: 'Face', motion: 'Motion', movie: 'Movie', scene: 'Scene', export: 'Save video', time: 'Timeline' };
  const phone = () => window.innerWidth < 768;
  const GROUPS = { 'Character': ['easy', 'rig', 'pose', 'face'], 'Acting': ['motion', 'voice', 'time'], 'Film': ['movie', 'scene'], 'Save': ['export'] };
  const groupOf = (k) => Object.keys(GROUPS).find(g => GROUPS[g].includes(k));
  const lastIn = {};
  // A group that opens and closes, and stays the way you left it
  const opened = new Set(['Body']);
  function fold(title, ...kids) {
    const d = el('details', 'sec'), s = el('summary'), b = el('div', 'sec-body');
    s.append(el('h3', '', title));
    d.open = opened.has(title);
    d.addEventListener('toggle', () => { if (d.open) opened.add(title); else opened.delete(title); });
    b.append(...kids);
    d.append(s, b);
    return d;
  }
  const ui = {};
  function buildDock() {
    dock.textContent = host.textContent = '';
    ui.tabs = el('div', 'tabs');
    ui.tabs.setAttribute('role', 'tablist');
    ui.tabs.setAttribute('aria-label', 'Animation steps');
    Object.keys(TABS).forEach(k => {
      const b = btn(TABS[k], () => showTab(k), ' ');
      b.dataset.tab = k;
      b.setAttribute('role', 'tab');
      ui.tabs.append(b);
    });
    ui.tabs.addEventListener('keydown', ev => {
      const d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      const all = [...ui.tabs.children].filter(b => !b.classList.contains('hidden')), to = all[(all.findIndex(b => b.dataset.tab === tab) + d + all.length) % all.length];
      showTab(to.dataset.tab);
      to.focus();
    });
    ui.status = el('p', 'hint');
    ui.status.setAttribute('role', 'status');
    ui.panel = el('div', 'stack');
    ui.panel.setAttribute('role', 'tabpanel');
    ui.groups = el('div', 'tabs');
    ui.groups.setAttribute('role', 'group');
    ui.groups.setAttribute('aria-label', 'Animate sections');
    Object.keys(GROUPS).forEach(g => { const b = btn(g, () => showTab(lastIn[g] || GROUPS[g][0]), ' '); b.dataset.group = g; ui.groups.append(b); });
    host.append(ui.groups, ui.tabs, ui.status, ui.panel);

    ui.play = btn('Play', () => setPlaying(!anim.playing), MAIN);
    ui.frame = el('input', 'slider frame-slider');
    Object.assign(ui.frame, { type: 'range', min: 0, value: 0 });
    ui.frame.setAttribute('aria-label', 'Frame');
    ui.frame.addEventListener('input', () => showFrame(+ui.frame.value));
    ui.count = el('span', 'count');
    const num = (label, key, lo, hi) => {
      const l = el('label', 'fld', label), i = el('input', 'field num');
      Object.assign(i, { type: 'number', min: lo, max: hi, value: anim[key] });
      i.addEventListener('change', () => { anim[key] = clamp(parseInt(i.value, 10) || anim[key], lo, hi); if (anim.frame >= anim.frames) applyFrame(anim.frames - 1); render(); refresh(); });
      ui['num_' + key] = i;
      l.append(i);
      return l;
    };
    // Only shown while keys are selected
    ui.ease = el('select', FIELD);
    ui.ease.setAttribute('aria-label', 'Movement after the selected keys');
    [['smooth', 'Smooth'], ['linear', 'Steady'], ['curve', 'Flowing curve'], ['hold', 'Hold'], ['over', 'Overshoot'], ['bounce', 'Bounce']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; ui.ease.append(o); });
    ui.ease.addEventListener('change', () => { mark(); selKeys.forEach(s => { s.k.ease = ui.ease.value; }); applyFrame(anim.frame); render(); drawTimeline(); });
    ui.keyTools = row(ui.ease, btn('Copy', copyKeys), btn('Delete', deleteKeys));
    ui.paste = btn('Paste keys', pasteKeys);
    ui.dots = btn('Show keys', () => { showKeys = !showKeys; selKeys = []; drawTimeline(); }, BTN, 'Show every single key, for fine work');
    ui.mode = btn('Curves', () => { graph = !graph; drawTimeline(); }, BTN, 'Switch between the key list and the graph');
    const more = el('details', 'pop'), box = el('div'), sum = el('summary', BTN, 'Options');
    box.append(num('Length in frames', 'frames', 2, 7200), num('Frames per second', 'fps', 1, 60),
      check('Record changes as I make them', anim.autokey, v => { anim.autokey = v; syncSnap(); }),
      check('Show ghosts of nearby frames', anim.onion, v => { anim.onion = v; state.obj3DDirty = true; render(); }),
      btn('Clear the whole animation', () => { mark(); anim.keys = {}; selKeys = []; syncSnap(); state.obj3DDirty = true; render(); refresh(); say('Animation cleared. Undo brings it back.'); }));
    more.append(sum, box);
    document.addEventListener('pointerdown', ev => { if (!more.contains(ev.target)) more.open = false; });
    more.addEventListener('keydown', ev => { if (ev.key === 'Escape') { more.open = false; sum.focus(); } });
    ui.close = btn('Close timeline', () => open(false), BTN + ' push');
    ui.bar = el('div', 'bar');
    const tools = [btn('Marker', marker, BTN, 'Add or remove a marker here (M)'), btn('−', () => zoom(1 / 1.6), BTN, 'Zoom the timeline out'), btn('+', () => zoom(1.6), BTN, 'Zoom the timeline in (or Ctrl and scroll)')];
    box.prepend(check('Snap blocks into place', snapOn, v => { snapOn = v; }));
    ui.bar.append(ui.play, btn('To start', () => showFrame(0)), ui.frame, ui.count, btn('Add key', keyAll, BTN, 'Save the selected object as it is now, at this frame'), ...tools, ui.keyTools, ui.paste, ui.dots, ui.mode, more, ui.close);
    ui.time = ui.wrap = el('div', 'time');
    ui.canvas = el('canvas');
    ui.canvas.setAttribute('role', 'img');
    ui.canvas.setAttribute('aria-label', 'Timeline. Drag a block to move it, drag its right end to change its speed. Use the frame slider to move through it with the keyboard.');
    ui.wrap.append(ui.canvas);
    ui.canvas.addEventListener('pointerdown', timelineDown);
    ui.canvas.addEventListener('wheel', (ev) => {
      if (ev.ctrlKey) { ev.preventDefault(); zoom(ev.deltaY < 0 ? 1.25 : 0.8, fOf(ev.clientX - ui.canvas.getBoundingClientRect().left)); }
      else if (tz > 1 && (ev.shiftKey || ev.deltaX)) { ev.preventDefault(); off = clamp(off + (ev.deltaX || ev.deltaY) / plotW() * span_(), 0, anim.frames - span_()); drawTimeline(); }
    }, { passive: false });
    dock.append(ui.bar, ui.time);
  }
  function showTab(k) { if (k !== tab) api.voice().hush(kit); tab = k; if (k !== 'rig') joints = null; refresh(); render(); if (k === 'time') dock.scrollIntoView({ block: 'start' }); }
  // On phones the timeline lives inside the panel; on bigger screens it sits under the photo
  function placeDock() {
    const inPanel = phone();
    if (inPanel && dock.parentElement !== host) host.insertBefore(dock, ui.panel);
    if (!inPanel && dock.parentElement === host) document.querySelector('.stage').append(dock);
  }
  function say(m) { lastSaid = m; if (ui.status) { ui.status.textContent = m; ui.status.title = m; } }

  function drawTransport() {
    if (!ui.play) return; // Animate has not been opened yet
    ui.play.textContent = anim.playing ? 'Pause' : 'Play';
    ui.count.textContent = anim.frame + ' / ' + (anim.frames - 1);
    ui.frame.max = anim.frames - 1;
    ui.frame.value = anim.frame;
    ['frames', 'fps'].forEach(k => { if (document.activeElement !== ui['num_' + k]) ui['num_' + k].value = anim[k]; });
  }

  function drawTab() {
    if (!isOpen) return;
    ui.bar.inert = ui.time.inert = anim.exporting; // only Stop works while frames are rendering
    ui.bar.classList.toggle('busy', anim.exporting);
    placeDock();
    const wide = !phone();
    if (wide && tab === 'time') { tab = 'motion'; return drawTab(); }
    ui.panel.classList.toggle('hidden', tab === 'time');
    ui.bar.classList.toggle('hidden', !wide && tab === 'easy'); // the easy steps have their own Play button
    ui.time.classList.toggle('hidden', !wide && tab !== 'time');
    ui.close.classList.toggle('hidden', !wide || api.tool() === 'animate');
    [...ui.tabs.children].forEach(b => { const on = b.dataset.tab === tab; b.classList.toggle('hidden', wide && b.dataset.tab === 'time'); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    const group = groupOf(tab); lastIn[group] = tab;
    [...ui.tabs.children].forEach(b => { if (groupOf(b.dataset.tab) !== group) b.classList.add('hidden'); });
    ui.tabs.classList.toggle('hidden', [...ui.tabs.children].filter(b => !b.classList.contains('hidden')).length < 2);
    [...ui.groups.children].forEach(b => b.setAttribute('aria-selected', b.dataset.group === group));
    live = [];
    const p = ui.panel, e = active();
    p.textContent = '';
    if (tab === 'time') { drawTimeline(); return; }
    if (!['easy', 'voice', 'scene', 'export', 'movie'].includes(tab) && !e) {
      p.append(note(state.image ? 'Add a 3D character to start. GLB, FBX and OBJ files work, with or without a skeleton.' : 'Open a photo first, then add a 3D character.'), row(btn('Import a character', () => pick('.glb,.gltf,.fbx,.obj,.ply,.splat,.stl', async f => { await api.import3DFile(f); if (active()) { tab = rigged() ? 'pose' : 'rig'; refresh(); } }), MAIN)));
      if (state.objs3D.length) p.append(head('Or use one you added'), row(...state.objs3D.map(o => btn(o.name, () => { state.sel3D = o.id; api.refresh3DPanel(); render(); }))));
      if (tab === 'motion') { p.append(head('Animate something else')); effectGroups(p, true); }
      return;
    }
    ({ easy: (q) => api.movie().easy(q, kit), voice: (q) => api.voice().tab(q, kit), rig: tabRig, pose: tabPose, face: tabFace, motion: tabMotion, movie: tabMovie, scene: tabScene, export: tabExport })[tab](p, e);
  }

  function tabRig(p, e) {
    ensure(e);
    if (joints && joints.e !== e) joints = null;
    if (joints) {
      p.append(note('Drag the dots onto the middle of each joint. Then build the skeleton.'), row(btn('Build skeleton', () => { say('Building…'); setTimeout(buildSkeleton, 30); }, MAIN), btn('Find again', findJoints), btn('Cancel', () => { joints = null; render(); drawTab(); })), check('Move both sides together', mirrorJoints, v => { mirrorJoints = v; }));
      return;
    }
    if (e.bones.length) p.append(note(e.rig ? 'Ready: this skeleton has ' + e.bones.length + ' bones, and its arms and legs were recognised.' : 'This skeleton has ' + e.bones.length + ' bones, but its arms and legs were not recognised. You can still drag its joints. For motions, build a new skeleton.'));
    else p.append(note('This model has no skeleton yet. Turn it so it stands up and faces you, then find its joints.'));
    p.append(row(btn(e.bones.length ? 'Replace with a new skeleton' : 'Find joints', findJoints, e.bones.length ? BTN : MAIN), ...(e.bones.length ? [btn('Pose it', () => { tab = 'pose'; refresh(); render(); }, MAIN)] : [])));
    p.append(row(btn('Turn left', () => turn('ry', -90)), btn('Turn right', () => turn('ry', 90)), btn('Stand up', () => turn('rx', -90))));
  }
  function turn(k, d) { const e = active(); mark(); setMany({ [e.id + '|' + k]: ((e[k] + d + 540) % 360) - 180 }); render(); api.refresh3DPanel(); }

  let poseClip = null;
  function tabPose(p, e) {
    ensure(e);
    if (!e.bones.length) { p.append(note('Build a skeleton first.'), row(btn('Go to Skeleton', () => { tab = 'rig'; refresh(); }, MAIN))); return; }
    p.append(note('Drag any dot on the picture. Hands and feet pull the whole limb. Drag the hips to crouch. Hold Shift to twist. Drag empty space to turn the character.'));
    if (e.rig) p.append(head('Ready poses'), row(...Object.keys(POSES).map(k => btn(k, () => applyPoseNow(POSES[k], k + ' pose set.')))));
    const tools = [btn('Reset pose', () => { mark(); api.resetRig(); render(); })];
    if (e.rig) tools.push(btn('Mirror', () => applyMirror(e)), btn('Copy left to right', () => copySide(e, 'L')), btn('Copy right to left', () => copySide(e, 'R')), btn('Feet on floor', () => { mark(); plantFeet(e, 0); state.obj3DDirty = true; render(); }), btn('Copy pose', () => { poseClip = { F: getPose(e), hip: Object.assign({}, e.hip) }; drawTab(); say('Pose copied.'); }));
    if (e.rig && poseClip) tools.push(btn('Paste pose', () => { mark(); setPose(e, poseClip.F); e.hip = Object.assign({}, poseClip.hip); applyHip(e); state.obj3DDirty = true; render(); }));
    p.append(fold('More pose tools', row(...tools)));
  }
  function applyMirror(e) { mark(); const F = mirrored(getPose(e)); setPose(e, F); e.hip.x = -e.hip.x; applyHip(e); state.obj3DDirty = true; render(); }
  function copySide(e, from) { mark(); const F = getPose(e), o = {}; Object.keys(F).forEach(r => { if (r[0] === from && /^[LR][A-Z]/.test(r)) o[swap(r)] = [F[r][0], -F[r][1], -F[r][2]]; }); setPose(e, o); state.obj3DDirty = true; render(); }

  function tabFace(p, e) {
    const add = btn(e.face ? 'Add another face' : 'Choose a face picture', () => pick('image/*', addFace, true), MAIN);
    const kit = btn(e.parts ? 'Change the 3D parts' : 'Add 3D eyes, nose, mouth…', api.openFaceKit);
    if (!e.face && (e.parts || e.head)) {
      const words = el('textarea', FIELD), id = e.id + '|f|';
      words.rows = 2;
      words.placeholder = 'Type words to say';
      words.setAttribute('aria-label', 'Words to say');
      p.append(words, row(btn('Say it', () => { mark(); const [f0, end] = span(); talkKeys(e, words.value || 'hello there', f0, end); done('Talking added from frame ' + f0 + '. Press play to hear it.'); api.movie().draw(); }, MAIN), btn('Auto blink', () => { mark(); blinkKeys(e); done('Blinking added.'); }), btn('Eyes look around', () => { mark(); glanceKeys(e); done('Eye movement added.'); })));
      // One click sets the whole face; what a set does not name goes back to rest
      const chips = (title, set) => { const r = row(...Object.keys(set).map(k => btn(k, () => { mark(); const v = {}; faceIds(e).forEach(q => { if (q !== 'expr' && (title === 'Feelings' || ['mouth', 'wide', 'press', 'tongue', 'bite', 'bare'].includes(q))) v[id + q] = set[k][q] || 0; }); setMany(v); render(); drawTab(); }))); r.setAttribute('role', 'group'); r.setAttribute('aria-label', title); p.append(head(title), r); };
      const T4 = (s) => ({ mouth: s[0], wide: s[1], press: s[2], tongue: s[3], bite: s[4] || 0 });
      chips('Feelings', { Calm: {}, Happy: { smile: 80, brow: 20, mouth: 8, wide: 15 }, Laughing: { smile: 100, mouth: 62, brow: 30, blink: 55, wide: 25 }, Sad: { smile: -75, brow: -20, blink: 25, looky: -35 }, Angry: { brow: -100, sneer: 65, press: 35, smile: -30, wide: 20 }, Surprised: { mouth: 55, wide: -45, brow: 100 }, Scared: { mouth: 30, wide: 60, brow: 80, smile: -40 }, Disgusted: { sneer: 100, smile: -50, brow: -50, blink: 30, tongue: 30, mouth: 12 }, Smug: { smile: 45, press: 60, blink: 35, lookx: 45, brow: 25 }, Tired: { blink: 62, mouth: 10, smile: -15 }, Shouting: { mouth: 105, wide: 25, brow: -70, sneer: 50 }, Silly: { mouth: 45, tongue: 100, blink: 20, lookx: -60, looky: 40, smile: 60 } });
      chips('Mouth shapes', { 'Ah': T4(SHAPES.A), 'Eh': T4(SHAPES.E), 'Ee': T4(SHAPES.I), 'Oh': T4(SHAPES.O), 'Oo': T4(SHAPES.U), 'M B P': T4(SHAPES.M), 'F V': T4(SHAPES.F), 'Th': T4(SHAPES.TH), 'L': T4(SHAPES.L), 'S Z': T4(SHAPES.S), 'Sh Ch': T4(SHAPES.SH), 'R': T4(SHAPES.R), 'W': T4(SHAPES.W), Kiss: { mouth: 4, wide: -100, press: 35 }, 'Show teeth': { mouth: 3, bare: 100, wide: 40 }, 'Bite lip': { bite: 100, mouth: 6 } });
      p.append(grid(...[['Mouth open', 'mouth', 0], ['Round / wide', 'wide', -100], ['Lips together', 'press', 0], ['Tongue', 'tongue', 0], ['Smile', 'smile', -100], ['Snarl', 'sneer', 0], ['Show the teeth', 'bare', 0], ['Lip on the teeth', 'bite', 0], ['Puffed cheeks', 'puff', 0], ['Eyebrows', 'brow', -100], ['Blink', 'blink', 0], ['Eyes left / right', 'lookx', -100], ['Eyes up / down', 'looky', -100]].map(([t, k, a]) => track(t, id + k, a, 100, 1))));
      p.append(fold('Each eye on its own', note('These add to the sliders above, so you can wink, cross the eyes or let one wander.'), grid(...['lookxL', 'lookxR', 'lookyL', 'lookyR', 'blinkL', 'blinkR'].map(k => track(NAMES[k], id + k, -100, 100, 1)))));
      p.append(fold('Tongue and eyes, fine control', note('Open the mouth a little to see the tongue. You can also drag the dots on the face.'), grid(...[['tongueSide', -100], ['tongueUp', -100], ['tongueWide', -100], ['pupil', -100], ['squintL', 0], ['squintR', 0], ['openL', 0], ['openR', 0]].map(([k, lo]) => track(NAMES[k], id + k, lo, 100, 1)))));
      if (e.head) {
        const seen = check('Show the muscles', !!e.muscles, (on) => { api.faceParts().showMuscles(e, on); state.obj3DDirty = true; render(); });
        p.append(fold('Muscles', note(MU.COUNT + ' muscles and ' + MU.POINTS.length + ' soft points move this face. The sliders add to what the face is already doing.'), seen, ...MU.GROUPS.map(g => fold(g, grid(...MU.TRACKS.filter(t => MU.LIST[t.slice(2)] ? MU.LIST[t.slice(2)][8] === g : MU.LIST[t.slice(2, -1)][8] === g).map(t => track(MU.LABELS[t], id + t, -100, 100, 1)))))));
      }
      p.append(row(kit, ...(e.head ? [] : [btn('Use a face picture', () => pick('image/*', addFace, true))])));
      return;
    }
    if (!e.face) {
      p.append(note('Add ready-made 3D parts, or use a picture.'), row(kit));
      p.append(note('Pick a front-facing photo. The eyes and mouth are found for you, on this device, and the face is fitted to the head.' + (e.bones && e.bones.length ? '' : ' Turn the model so its face points at you first.')), row(add));
      return;
    }
    const f = e.face, cur = clamp(Math.round(f.v.expr), 0, f.slots.length - 1), slot = f.slots[cur], id = e.id + '|f|';
    const faces = row();
    f.slots.forEach((s, i) => {
      const b = btn('', () => { mark(); setMany({ [id + 'expr']: i }); const k = (anim.keys[id + 'expr'] || []); k.forEach(q => { q.ease = 'hold'; }); render(); (anim.keys[id + 'expr'] || []).forEach(q => { q.ease = 'hold'; }); drawTab(); }, 'face-pick', 'Face ' + (i + 1));
      b.setAttribute('aria-pressed', i === cur);
      b.setAttribute('aria-label', 'Face ' + (i + 1));
      const c = el('canvas');
      c.width = c.height = 48;
      c.getContext('2d').drawImage(s.src, 0, 0, 48, 48);
      b.append(c);
      faces.append(b);
    });
    faces.append(add);
    p.append(faces);
    const wrap = el('div', 'face-row'), c = el('canvas');
    c.width = c.height = 300;
    const dots = [slot.eyes[0], slot.eyes[1], slot.mouth];
    const show = () => {
      const x = c.getContext('2d'), k = 300 / FS;
      x.drawImage(slot.src, 0, 0, 300, 300);
      dots.forEach((d, i) => { x.beginPath(); x.ellipse(d.x * k, d.y * k, d.w * k, (d.h || 12) * k, 0, 0, 7); x.strokeStyle = i < 2 ? '#60a5fa' : '#f59e0b'; x.lineWidth = 3; x.stroke(); });
    };
    show();
    c.addEventListener('pointerdown', ev => {
      const at = m => { const r = c.getBoundingClientRect(); return [(m.clientX - r.left) / r.width * FS, (m.clientY - r.top) / r.height * FS]; };
      const [x, y] = at(ev), d = dots.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      c.setPointerCapture(ev.pointerId);
      const mv = m => { [d.x, d.y] = at(m); show(); drawFace(e); render(); };
      c.addEventListener('pointermove', mv);
      c.addEventListener('pointerup', () => c.removeEventListener('pointermove', mv), { once: true });
    });
    const quick = el('div', 'stack'), words = el('input', FIELD);
    words.placeholder = 'Type words to say';
    words.setAttribute('aria-label', 'Words to say');
    quick.append(words, row(btn('Say it', () => { mark(); const [f0, end] = span(); talkKeys(e, words.value || 'hello there', f0, end); done('Talking added from frame ' + f0 + '.'); }, MAIN), btn('Auto blink', () => { mark(); blinkKeys(e); done('Blinking added.'); }), btn('Remove face', () => {
      mark();
      if (f.slots.length > 1) { f.slots.splice(cur, 1); f.v.expr = 0; delete anim.keys[id + 'expr']; drawFace(e); }
      else { removeFaceMeshes(e); if (f.tex) { f.tex.dispose(); f.mat.dispose(); } delete e.face; Object.keys(anim.keys).forEach(k => { if (k.startsWith(id)) delete anim.keys[k]; }); state.obj3DDirty = true; }
      render(); refresh();
    })), note('Drag the rings onto the eyes and mouth if they are off.'));
    wrap.append(c, quick);
    p.append(wrap, grid(track('Mouth open', id + 'mouth', 0, 100, 1), track('Blink', id + 'blink', 0, 100, 1), track('Smile', id + 'smile', -100, 100, 1), track('Eyebrows', id + 'brow', -100, 100, 1)));
    const fit = (label, k, a, b) => slider(label, a, b, 1, () => f[k], v => { f[k] = v; if (k === 'edge') drawFace(e); else placeFace(e); });
    p.append(fold('Fit on the head', fit('Size', 'size', 30, 250), fit('Up / down', 'dy', -60, 60), fit('Left / right', 'dx', -60, 60), fit('Turn', 'turn', -45, 45), fit('Soft edge', 'edge', 2, 98)));
  }

  function effectGroups(p, skipObject) {
    Object.keys(EFFECTS).forEach(g => { if (g === 'Object' && skipObject) return; p.append(fold(g, row(...Object.keys(EFFECTS[g]).map(n => btn(n, () => addEffect(g, n)))))); });
  }
  function tabMotion(p, e) {
    p.append(note('Click a motion to add it from the playhead to the end. Wave, clap, nod and chat go on top of walking or dancing.'));
    movesPanel(p);
    p.append(row(btn('Walking styles', () => window.walks.open(), MAIN), btn('Motion capture (camera)', () => window.mocap.open(), MAIN)));
      p.append(row(...Object.keys(MOTIONS).filter(k => k !== 'custom').map(k => btn(MOTIONS[k].name, () => addMotion(k))), btn('Walk across', () => addMotion('walk', true)), btn('Run across', () => addMotion('run', true))));
    p.append(grid(slider('Speed %', 25, 300, 5, () => speed, v => { speed = v; }), slider('Strength %', 10, 180, 5, () => strength, v => { strength = v; })));
    const clips = (e.root.children[0].animations || []);
    if (clips.length) p.append(head('Already in this file'), row(...clips.map((a, i) => btn(a.name || 'Motion ' + (i + 1), () => useClip(a)))));
    const saved = savedMotions(), tools = [btn('Copy motion', copyMotion)];
    if (clip) tools.push(btn('Paste', () => pasteMotion(clip), MAIN), btn('Paste mirrored', () => pasteMotion(clip, true)), btn('Save copied motion', () => {
      const all = savedMotions(), name = (clip.name.replace(/\.\w+$/, '') + ' ' + (Object.keys(all).length + 1)).slice(0, 30);
      all[name] = clip;
      try { localStorage.setItem(SAVE, JSON.stringify(all)); say('Saved as “' + name + '” in this browser.'); } catch (err) { say('This browser has no room to save it.'); }
      drawTab();
    }));
    const share = [row(...tools)];
    if (Object.keys(saved).length) share.push(row(...[].concat(...Object.keys(saved).map(n => [btn(n, () => pasteMotion(saved[n])), btn('×', () => { const all = savedMotions(); delete all[n]; localStorage.setItem(SAVE, JSON.stringify(all)); drawTab(); }, BTN, 'Delete ' + n)]))));
    p.append(fold('Copy to another character', ...share));
    p.append(head('Animate something else'));
    effectGroups(p);
  }

  // Lowest point of the selected object (or of everything), so the shadow starts at its feet
  function floorHeight() {
    let y = Infinity;
    (sel3D() ? [sel3D()] : state.objs3D).forEach(e => eachVertex(e, v => { y = Math.min(y, v.y); }));
    return y === Infinity ? -0.5 : clamp(y, -2, 0.5);
  }
  function tabScene(p) {
    const kind = (label, v) => { const b = btn(label, () => { state.shadow3.on = v; if (v === 'floor') state.shadow3.pos = floorHeight(); if (v === 'wall') state.shadow3.pos = -0.4; syncSnap(); state.obj3DDirty = true; render(); drawTab(); }); b.setAttribute('aria-pressed', state.shadow3.on === v); return b; };
    p.append(head('Shadow on the photo'), row(kind('Off', 'off'), kind('On the floor', 'floor'), kind('On a wall', 'wall')));
    if (state.shadow3.on !== 'off') p.append(grid(track('Strength', 'shadow|strength', 0, 100, 1), track(state.shadow3.on === 'floor' ? 'Floor height' : 'Wall distance', 'shadow|pos', -2, 0.5, 0.01), slider(state.shadow3.on === 'floor' ? 'Floor slope' : 'Wall angle', -60, 60, 1, () => state.shadow3.tilt, v => { state.shadow3.tilt = v; state.obj3DDirty = true; })));
    p.append(head('Light'), grid(track('Direction', 'light|az', -180, 180, 1), track('Height', 'light|el', 5, 89, 1), track('Brightness', 'light|int', 0, 6, 0.05)));
    p.append(fold('Camera', grid(track('Orbit', 'cam|az', -180, 180, 1), track('Height', 'cam|tilt', -80, 80, 1), track('Zoom', 'cam|zoom', 0.1, 10, 0.01), track('Lens mm', 'cam|lens', 14, 200, 1), track('Roll', 'cam|roll', -45, 45, 0.5), track('Pan', 'cam|x', -1.5, 1.5, 0.01), track('Lift', 'cam|y', -1.5, 1.5, 0.01)), note('The camera moves the 3D objects. Your photo is a flat backdrop, so it stays still.'), row(btn('Reset camera', () => { mark(); setMany({ 'cam|az': 0, 'cam|tilt': 0, 'cam|zoom': 1, 'cam|x': 0, 'cam|y': 0, 'cam|z': 0, 'cam|roll': 0, 'cam|lens': 12 / Math.tan(17.5 * RAD) }); render(); }))));
    const t = api.selectedText();
    if (t) { const id = 't:' + t.id + '|'; p.append(head('Selected text'), grid(track('Letters shown %', id + 'reveal', 0, 100, 1), track('Opacity %', id + 'opacity', 0, 100, 1), track('Left / right', id + 'x', -0.5, 1.5, 0.01), track('Up / down', id + 'y', -0.5, 1.5, 0.01))); }
  }

  const kit = {
    el, btn, row, note, head, grid, slider, check, pick, FIELD, MAIN, say, mark, putKey, wipe, speak, setMany, get, play: () => { showFrame(0); setPlaying(true); }, stop: () => setPlaying(false), blinkKeys, glanceKeys, headKeys, drift, motion: (e, key, across, under) => { state.sel3D = e.id; addMotion(key, across, true, under); }, showFrame, refresh, redraw: () => { if (isOpen) drawTab(); },
    done: (m) => { if (anim.frame >= anim.frames) anim.frame = 0; syncSnap(); applyFrame(anim.frame); refresh(); api.refresh3DPanel(); render(); say(m); }, tab: (t) => { tab = t; refresh(); }
  };
  function tabMovie(p) { api.movie().tab(p, kit); }

  function tabExport(p) {
    meter = null;
    if (anim.exporting) { meter = el('progress'); meter.max = 1; meter.value = 0; meter.style.width = '100%'; meter.setAttribute('aria-label', 'Export progress'); p.append(note('Rendering' + (queue.length > 1 ? ', ' + queue.length + ' in the queue' : '') + '. You can stop at any time.'), meter, row(btn('Stop', () => { stopExport = true; }, MAIN))); return; }
    const where = el('select', FIELD);
    Object.entries(PLACES).forEach(([v, q]) => { const o = el('option', '', q.name); o.value = v; where.append(o); });
    where.value = place; where.setAttribute('aria-label', 'Where will you post it');
    where.addEventListener('change', () => { place = where.value; guides = !!PLACES[place].w; if (PLACES[place].w) outSize = 1920; refresh(); drawGuides(); });
    p.append(row(el('span', '', 'Post to'), where));
    if (place) p.append(row(btn(guides ? 'Hide safe area guides' : 'Show safe area guides', () => { guides = !guides; refresh(); drawGuides(); })));
    const kind = el('select', FIELD);
    Object.entries(KINDS).forEach(([v, q]) => { const o = el('option', '', q[0]); o.value = v; kind.append(o); });
    kind.setAttribute('aria-label', 'Kind of file for the queue');
    p.append(row(kind, btn('Add to queue', () => { queue.push({ kind: kind.value, place, size: outSize }); refresh(); })));
    queue.forEach((j, i) => p.append(row(el('span', '', (i + 1) + '. ' + KINDS[j.kind][0] + ', ' + PLACES[j.place].name + ', ' + j.size + ' px'), btn('Remove', () => { queue.splice(i, 1); refresh(); }))));
    if (queue.length) p.append(row(btn('Export the queue (' + queue.length + ')', runQueue, MAIN)));
    p.append(row(btn('Transparent frames', exportAlpha, BTN, 'Characters and objects only, as PNG frames with no background')));
    const s = el('select', FIELD);
    [[640, 'Small, 640 px'], [1280, 'HD, 1280 px'], [1920, 'Full HD, 1920 px'], [3840, '4K, 3840 px']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.append(o); });
    s.value = outSize;
    s.setAttribute('aria-label', 'Longest side');
    s.addEventListener('change', () => { outSize = +s.value; });
    p.append(note((anim.frames / anim.fps).toFixed(1) + ' seconds, ' + anim.frames + ' frames. ' + (api.tracing.on ? 'Realistic light is on. This is slow but looks best.' : 'For the best look, turn on realistic light in the 3D tool.')), row(el('span', '', 'Longest side'), s), row(btn('Save MP4', exportMP4, MAIN), btn('Save GIF', exportGIF), btn('Save PNG frames', exportPNG)), note('GIFs are at most 640 px and 25 frames a second. PNG frames are full size. Sizes never go above your photo.'));
  }

  /* ---------------------------------------------------------------- TIMELINE AND GRAPH */
  let graph = false, showKeys = false, selKeys = [], openRows = new Set(), pickedRow = null, rows = [], keyClip = null;
  const RH = 30, TOP = 24, LW = 160;
  const COLORS = ['#f87171', '#4ade80', '#60a5fa', '#fbbf24', '#c084fc', '#22d3ee', '#fb923c'];

  function buildRows() {
    const groups = new Map();
    Object.keys(anim.keys).forEach(id => {
      if (!anim.keys[id].length) return;
      if (!resolve(id)) { delete anim.keys[id]; return; }
      const p = id.split('|'), e = objOf(id), nm = e ? e.name.replace(/\.\w+$/, '').slice(0, 12) : '';
      const [g, sub] = p[0] === 'cam' ? ['Camera', p[1]] : p[0] === 'light' || p[0] === 'shadow' ? ['Light and shadow', p[0] + p[1]] : p[0] === 'photo' || p[0] === 'fx' ? ['Photo', p[1]]
        : p[0].startsWith('t:') ? ['Text: ' + state.texts.find(t => 't:' + t.id === p[0]).text.slice(0, 12), p[1]] : p[1] === 'f' ? [nm + ' face', p[2]] : p.length === 3 ? [nm + ' body', p[1]] : [nm + ' object', p[1]];
      const gid = p[0] + g;
      if (!groups.has(gid)) groups.set(gid, { gid, label: g, ids: [], subs: new Map() });
      const G = groups.get(gid);
      G.ids.push(id);
      const label = /^b\d+$/.test(p[1]) ? e.bones[+p[1].slice(1)].name : p[1] === 'hip' ? 'Hips move' : NAMES[p[p.length - 1]] || p[p.length - 1];
      if (!G.subs.has(sub)) G.subs.set(sub, { gid: gid + sub, label, ids: [], sub: true });
      G.subs.get(sub).ids.push(id);
    });
    rows = [];
    groups.forEach(G => { rows.push(G); if (openRows.has(G.gid)) G.subs.forEach(s => rows.push(s)); });
    sounds = api.movie().sounds ? api.movie().sounds() : [];
    if (sounds.length) rows.push({ gid: 'sound', label: 'Sound', ids: [], sound: true, subs: new Map() });
  }
  const plotW = () => ui.canvas.clientWidth - LW - 12;
  // the part of the clip on screen: zoom 1 shows all of it
  let tz = 1, off = 0, snapOn = true, sounds = [];
  const span_ = () => anim.frames / tz;
  const xOf = (f) => LW + (f - off) / span_() * plotW();
  const fOf = (x) => off + (x - LW) / plotW() * span_();
  function zoom(by, around) {
    const f = around === undefined ? anim.frame : around, was = (f - off) / span_();
    tz = clamp(tz * by, 1, Math.max(1, anim.frames / 12));
    off = clamp(f - was * span_(), 0, anim.frames - span_());
    drawTimeline();
  }
  const markers = () => anim.markers || (anim.markers = []);
  function marker() {
    const m = markers(), i = m.findIndex(f => Math.abs(f - anim.frame) <= 1);
    if (i >= 0) m.splice(i, 1); else m.push(anim.frame);
    m.sort((a, b) => a - b); drawTimeline(); say(i >= 0 ? 'Marker removed.' : 'Marker added at frame ' + anim.frame + '.');
  }
  // how far a block should jump so one of its ends lands on something
  function snapBy(edges, targets) {
    let best = null;
    if (snapOn) edges.forEach(e => targets.forEach(t => { const d = t - e; if (Math.abs(xOf(t) - xOf(e)) < 8 && (best === null || Math.abs(d) < Math.abs(best))) best = d; }));
    return best || 0;
  }
  const has = (list, r) => r.ids.length && r.ids.every(id => (list || []).includes(id));
  function flip(key, r) {
    const list = new Set(anim[key] || []), on = has(anim[key], r);
    r.ids.forEach(id => { if (on) list.delete(id); else list.add(id); });
    anim[key] = [...list];
    if (key === 'hidden') { applyFrame(anim.frame); render(); }
    drawTimeline();
  }
  const isSel = (id, k) => selKeys.some(s => s.k === k && s.id === id);

  function clipsOf(r) {
    const at = [...new Set(r.ids.flatMap(id => anim.keys[id].map(k => k.f)))].sort((a, b) => a - b), gap = Math.max(12, anim.fps * 0.75), out = [];
    at.forEach(f => { const c = out[out.length - 1]; if (c && f - c.to <= gap) c.to = f; else out.push({ from: f, to: f }); });
    return out;
  }
  const clipBox = (c) => { const a = xOf(c.from) - 5; return [a, Math.max(14, xOf(c.to) + 5 - a)]; };
  const clipKeys = (r, c) => r.ids.flatMap(id => anim.keys[id].filter(k => k.f >= c.from && k.f <= c.to).map(k => ({ id, k })));
  const CLIP = [[/face$/, '#8b5cf6', 'Face'], [/body$/, '#2563eb', 'Movement'], [/^Camera$/, '#0f766e', 'Camera'], [/^Light/, '#a16207', 'Light'], [/^Text/, '#be185d', 'Text'], [/^Photo$/, '#c2410c', 'Photo']];
  const clipLook = (r) => CLIP.find(q => q[0].test(r.label)) || [null, r.sub ? '#475569' : '#4b5563', r.sub ? r.label : 'Object'];

  let view = null;
  function drawTimeline() {
    if (!ui.play) return;
    if (!isOpen || !ui.canvas) return;
    buildRows();
    const none = !rows.length && !phone();
    if (ui.canvas.classList.contains('hidden') !== none) { ui.canvas.classList.toggle('hidden', none); ui.wrap.classList.toggle('empty', none); window.dispatchEvent(new Event('resize')); }
    ui.mode.classList.toggle('hidden', !rows.length);
    ui.dots.classList.toggle('hidden', !rows.length || graph);
    ui.dots.textContent = showKeys ? 'Simple view' : 'Show keys';
    ui.keyTools.classList.toggle('hidden', !selKeys.length);
    ui.ease.classList.toggle('hidden', !showKeys && !graph);
    ui.paste.classList.toggle('hidden', !keyClip);
    if (!ui.canvas.offsetParent) return;
    const w = ui.canvas.clientWidth, h = Math.max(ui.wrap.clientHeight - 2, graph ? 120 : TOP + rows.length * RH + 6), dpr = window.devicePixelRatio || 1;
    ui.canvas.width = w * dpr; ui.canvas.height = h * dpr; ui.canvas.style.height = h + 'px';
    ui.mode.textContent = graph ? 'Back' : 'Curves';
    if (selKeys[0] && document.activeElement !== ui.ease) ui.ease.value = selKeys[0].k.ease;
    const x = ui.canvas.getContext('2d');
    x.scale(dpr, dpr);
    x.font = '12px system-ui, sans-serif';
    x.fillStyle = '#1e1e1e'; x.fillRect(0, 0, w, h);
    off = clamp(off, 0, Math.max(0, anim.frames - span_()));
    if (anim.playing && (anim.frame < off || anim.frame > off + span_())) off = clamp(anim.frame, 0, anim.frames - span_());
    const every = [1, 2, 5, 10, 12, 24, 48, 60, 120, 240].find(s => s / span_() * plotW() > 34) || 300;
    for (let f = Math.ceil(off / every) * every; f <= off + span_(); f += every) { x.fillStyle = '#333333'; x.fillRect(xOf(f), TOP - 4, 1, h); x.fillStyle = '#bdbdbd'; x.fillText(f, xOf(f) + 2, 11); }
    if (!rows.length) { x.fillStyle = '#bdbdbd'; x.font = '14px system-ui, sans-serif'; x.fillText('Nothing is animated yet. Pick a motion to start.', LW - 130, TOP + 34); }
    const clipLabel = (s, y, on, inset) => { x.fillStyle = on ? '#ffffff' : '#bdbdbd'; let t = s; while (t.length > 3 && x.measureText(t).width > LW - 22 - inset) t = t.slice(0, -1); x.fillText(t, 16 + inset, y); };
    if (!graph) rows.forEach((r, i) => {
      const y = TOP + i * RH, on = pickedRow === r.gid;
      if (on) { x.fillStyle = '#3a3a3a'; x.fillRect(0, y, w, RH); }
      x.fillStyle = '#333333'; x.fillRect(0, y + RH - 1, w, 1);
      if (!r.sub && !r.sound) { x.fillStyle = '#bdbdbd'; x.fillText(openRows.has(r.gid) ? '▾' : '▸', 5, y + 19); }
      clipLabel(r.label, y + 19, on || !r.sub, r.sub ? 10 : 0);
      if (r.ids.length) { x.fillStyle = '#1e1e1e'; x.fillRect(LW - 46, y + 4, 42, RH - 9); x.fillStyle = '#ffffff'; x.globalAlpha = has(anim.locked, r) ? 1 : 0.3; x.fillText('🔒', LW - 44, y + 19); x.globalAlpha = has(anim.hidden, r) ? 0.25 : 0.9; x.fillText('👁', LW - 22, y + 19); x.globalAlpha = 1; }
      x.save(); x.beginPath(); x.rect(LW - 6, y, w - LW + 6, RH); x.clip();
      if (r.sound) {
        sounds.forEach(q => {
          const len = q.buf.duration * anim.fps, a = xOf(q.f), b = xOf(q.f + len), d = q.buf.getChannelData(0), mid = y + RH / 2 - 1;
          x.fillStyle = '#134e4a'; x.fillRect(a, y + 3, Math.max(2, b - a), RH - 7); x.fillStyle = '#5eead4';
          for (let px = Math.max(a, LW); px < Math.min(b, w); px += 2) { const i = Math.floor((px - a) / (b - a) * d.length), j = Math.min(d.length, i + Math.ceil(d.length / Math.max(1, b - a) * 2)); let top = 0; for (let k = i; k < j; k += 16) top = Math.max(top, Math.abs(d[k])); x.fillRect(px, mid - top * 11, 1.5, Math.max(1, top * 22)); }
        });
        x.restore(); return;
      }
      if (has(anim.hidden, r)) x.globalAlpha = 0.35;
      if (!showKeys) {
        const [, colour, word] = clipLook(r);
        clipsOf(r).forEach(c => {
          const [px, wide] = clipBox(c), picked = clipKeys(r, c).every(q => isSel(q.id, q.k));
          x.fillStyle = colour; x.beginPath(); x.roundRect(px, y + 4, wide, RH - 9, 6); x.fill();
          if (picked) { x.strokeStyle = '#fbbf24'; x.lineWidth = 2; x.stroke(); }
          const text = word + '  ' + ((c.to - c.from) / anim.fps).toFixed(1) + ' s';
          if (x.measureText(text).width < wide - 18) { x.fillStyle = '#ffffff'; x.fillText(text, px + 8, y + 19); }
          if (wide > 24) { x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(px + wide - 6, y + 9, 2, RH - 19); }
        });
        x.restore(); return;
      }
      const seen = new Map();
      r.ids.forEach(id => anim.keys[id].forEach(k => seen.set(k.f, seen.get(k.f) || isSel(id, k))));
      seen.forEach((s, f) => { const px = xOf(f), py = y + RH / 2; x.fillStyle = s ? '#fbbf24' : r.sub ? '#60a5fa' : '#93c5fd'; x.beginPath(); x.moveTo(px, py - 5); x.lineTo(px + 5, py); x.lineTo(px, py + 5); x.lineTo(px - 5, py); x.fill(); });
      x.restore();
    });
    else if (rows.length) {
      const r = rows.find(q => q.gid === pickedRow) || rows[0], ids = r.ids.slice(0, 40);
      let lo = Infinity, hi = -Infinity;
      if (drag && drag.view) [lo, hi] = drag.view;
      else {
        ids.forEach(id => { for (let i = 0; i <= 80; i++) { const v = evalTrack(anim.keys[id], i / 80 * anim.frames); lo = Math.min(lo, v); hi = Math.max(hi, v); } });
        if (hi - lo < 1e-3) { lo -= 1; hi += 1; }
        const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
      }
      const yOf = v => TOP + 6 + (hi - v) / (hi - lo) * (h - TOP - 14);
      view = { ids, lo, hi, yOf, vOf: y => hi - (y - TOP - 6) / (h - TOP - 14) * (hi - lo) };
      x.save(); x.beginPath(); x.rect(LW - 4, TOP - 4, w, h); x.clip();
      ids.forEach((id, i) => {
        const keys = anim.keys[id];
        x.strokeStyle = COLORS[i % 7]; x.lineWidth = 1.5; x.beginPath();
        for (let px = 0; px <= plotW(); px += 2) { const y = yOf(evalTrack(keys, px / plotW() * anim.frames)); if (px) x.lineTo(LW + px, y); else x.moveTo(LW, y); }
        x.stroke();
        keys.forEach((k, j) => {
          const px = xOf(k.f), py = yOf(k.v), s = isSel(id, k);
          x.fillStyle = s ? '#fbbf24' : COLORS[i % 7]; x.fillRect(px - 3, py - 3, 6, 6);
          if (s && selKeys.length === 1) { const q = handleAt(id, k, j); x.strokeStyle = '#fbbf24'; x.beginPath(); x.moveTo(px, py); x.lineTo(q.x, q.y); x.stroke(); x.beginPath(); x.arc(q.x, q.y, 4, 0, 7); x.fill(); }
        });
      });
      x.restore();
      x.fillStyle = '#bdbdbd'; x.fillText(Math.round(hi * 10) / 10, LW - 34, TOP + 10); x.fillText(Math.round(lo * 10) / 10, LW - 34, h - 6);
      clipLabel(r.label, TOP + 12, true, -12);
      ids.slice(0, Math.floor((h - TOP - 26) / 13)).forEach((id, i) => { x.fillStyle = COLORS[i % 7]; const p = id.split('|'), n = NAMES[p[p.length - 1]] || p[p.length - 1], b = /^b\d+$/.test(p[1]) ? objOf(id).bones[+p[1].slice(1)].name.slice(-10) + ' ' : ''; x.fillText((b + n).slice(0, 19), 5, TOP + 28 + i * 13); });
    }
    markers().forEach(f => { const px = xOf(f); if (px < LW || px > w) return; x.fillStyle = '#fbbf24'; x.fillRect(px, 0, 1, h); x.beginPath(); x.moveTo(px, 12); x.lineTo(px + 8, 16); x.lineTo(px, 20); x.fill(); });
    x.fillStyle = '#f87171'; x.fillRect(xOf(anim.frame) - 0.5, 0, 1.5, h);
    x.beginPath(); x.moveTo(xOf(anim.frame) - 5, 0); x.lineTo(xOf(anim.frame) + 5, 0); x.lineTo(xOf(anim.frame), 8); x.fill();
  }
  // The slope handle of a key in the graph, 40 px to its right along the curve
  function handleAt(id, k, j) { const f = 40 / plotW() * anim.frames; return { x: xOf(k.f) + 40, y: view.yOf(k.v + slopeAt(anim.keys[id], j) * f), df: f }; }

  function timelineDown(ev) {
    if (anim.exporting) return;
    const c = ui.canvas, at = m => { const r = c.getBoundingClientRect(); return [m.clientX - r.left, m.clientY - r.top]; };
    const [x, y] = at(ev);
    buildRows();
    let mv = null, up = null;
    if (y < TOP) mv = m => showFrame(fOf(at(m)[0]));
    else if (graph) {
      if (!view || x < LW - 6) return;
      let hit = null;
      if (selKeys.length === 1 && view.ids.includes(selKeys[0].id)) { const s = selKeys[0], q = handleAt(s.id, s.k, anim.keys[s.id].indexOf(s.k)); if (Math.hypot(q.x - x, q.y - y) < 9) hit = { slope: true, s, df: q.df }; }
      if (!hit) view.ids.forEach(id => anim.keys[id].forEach(k => { const d = Math.hypot(xOf(k.f) - x, view.yOf(k.v) - y); if (d < 8 && (!hit || d < hit.d)) hit = { d, id, k }; }));
      if (hit) {
        mark();
        drag = { view: [view.lo, view.hi] };
        const vw = view;
        if (hit.slope) mv = m => {
          const s = hit.s, a = anim.keys[s.id], j = a.indexOf(s.k);
          s.k.m = (vw.vOf(at(m)[1]) - s.k.v) / hit.df;
          s.k.ease = 'curve';
          if (a[j - 1]) a[j - 1].ease = 'curve';
        };
        else {
          selKeys = [{ id: hit.id, k: hit.k }];
          mv = m => { const [mx, my] = at(m); moveKey(hit.id, hit.k, clamp(Math.round(fOf(mx)), 0, anim.frames)); hit.k.v = vw.vOf(my); };
        }
        const inner = mv;
        mv = m => { inner(m); applyFrame(anim.frame); render(); };
        up = () => { drag = null; };
      } else mv = m => showFrame(fOf(at(m)[0]));
    } else {
      const r = rows[Math.floor((y - TOP) / RH)];
      if (!r || r.sound) mv = m => showFrame(fOf(at(m)[0]));
      else {
        pickedRow = r.gid;
        if (x > LW - 48 && x < LW - 4) { flip(x < LW - 25 ? 'locked' : 'hidden', r); return; }
        if (has(anim.locked, r) && x >= LW - 6) { say('This track is locked.'); mv = m => showFrame(fOf(at(m)[0])); }
        else if (x < LW - 6) { if (!r.sub) { if (openRows.has(r.gid)) openRows.delete(r.gid); else openRows.add(r.gid); } drawTimeline(); return; }
        if (!showKeys) {
          const c = clipsOf(r).find(q => { const [px, wide] = clipBox(q); return x >= px && x <= px + wide; });
          if (!c) { selKeys = []; mv = m => showFrame(fOf(at(m)[0])); }
          else {
            const mine = clipKeys(r, c), [px, wide] = clipBox(c), stretch = wide > 24 && x > px + wide - 10 && c.to > c.from, from = mine.map(q => q.k.f), grab = fOf(x);
            selKeys = mine; mark();
            mv = m => {
              let d = fOf(at(m)[0]) - grab;
              const edges = stretch ? [c.to + d] : [c.from + d, c.to + d], targets = [0, anim.frames, anim.frame, ...markers(), ...rows.flatMap(o => o === r || o.sound ? [] : clipsOf(o).flatMap(q => [q.from, q.to]))];
              d += snapBy(edges, targets);
              if (stretch) { const by = clamp((c.to - c.from + d) / (c.to - c.from), 0.15, (anim.frames - c.from) / (c.to - c.from)); mine.forEach((q, i) => { q.k.f = Math.round(c.from + (from[i] - c.from) * by); }); }
              else { const step = clamp(Math.round(d), -c.from, anim.frames - c.to); mine.forEach((q, i) => { q.k.f = from[i] + step; }); }
            };
            up = () => { mine.forEach(q => { if ((anim.keys[q.id] || []).includes(q.k)) settle(q.id, q.k); }); selKeys = mine.filter(q => (anim.keys[q.id] || []).includes(q.k)); applyFrame(anim.frame); render(); };
            drawTimeline();
          }
        } else {
        const near = [];
        r.ids.forEach(id => anim.keys[id].forEach(k => near.push({ id, k, d: Math.abs(xOf(k.f) - x) })));
        near.sort((a, b) => a.d - b.d);
        if (near[0] && near[0].d < 8) {
          const f = near[0].k.f, mine = near.filter(n => n.k.f === f).map(n => ({ id: n.id, k: n.k }));
          if (ev.shiftKey) selKeys = selKeys.concat(mine.filter(n => !isSel(n.id, n.k)));
          else if (!mine.every(n => isSel(n.id, n.k))) selKeys = mine;
          mark();
          const from = selKeys.map(s => s.k.f), lo = Math.min(...from), hi = Math.max(...from);
          mv = m => { const d = clamp(Math.round(fOf(at(m)[0]) - f), -lo, anim.frames - hi); selKeys.forEach((s, i) => { s.k.f = from[i] + d; }); };
          up = () => { selKeys.forEach(s => settle(s.id, s.k)); applyFrame(anim.frame); render(); };
          drawTimeline();
        } else { selKeys = []; mv = m => showFrame(fOf(at(m)[0])); }
        }
      }
    }
    c.setPointerCapture(ev.pointerId);
    if (mv && y < TOP) mv(ev);
    let moved = false;
    const move = m => { if (!moved && Math.hypot(m.clientX - ev.clientX, m.clientY - ev.clientY) < 3) return; moved = true; mv(m); drawTimeline(); };
    const end = m => { c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', end); c.removeEventListener('pointercancel', end); if (!moved && !up) mv(m); if (up) up(); drawTimeline(); };
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
  }
  // A key dropped on another key replaces it
  function settle(id, k) { anim.keys[id] = anim.keys[id].filter(q => q === k || q.f !== k.f).sort((a, b) => a.f - b.f); }
  function moveKey(id, k, f) { if (anim.keys[id].some(q => q !== k && q.f === f)) return; k.f = f; anim.keys[id].sort((a, b) => a.f - b.f); }
  function deleteKeys() {
    if (!selKeys.length) { say('Click a block or a key first.'); return; }
    selKeys = selKeys.filter(s => !(anim.locked || []).includes(s.id));
    if (!selKeys.length) { say('That track is locked.'); return; }
    mark();
    selKeys.forEach(s => { anim.keys[s.id] = (anim.keys[s.id] || []).filter(k => k !== s.k); if (!anim.keys[s.id].length) delete anim.keys[s.id]; });
    selKeys = [];
    applyFrame(anim.frame); render(); refresh();
  }
  function copyKeys() {
    if (!selKeys.length) { say('Click a key first. Hold Shift to pick more.'); return; }
    const f0 = Math.min(...selKeys.map(s => s.k.f));
    keyClip = selKeys.map(s => ({ id: s.id, k: Object.assign({}, s.k, { f: s.k.f - f0 }) }));
    say('Copied ' + keyClip.length + ' keys. Move to another frame and paste.');
    drawTimeline();
  }
  function pasteKeys() {
    if (!keyClip) { say('Copy some keys first.'); return; }
    mark();
    keyClip.forEach(s => { if (resolve(s.id)) Object.assign(putKey(s.id, Math.min(anim.frames, anim.frame + s.k.f), s.k.v, s.k.ease), { ease: s.k.ease }, s.k.m === undefined ? {} : { m: s.k.m }); });
    applyFrame(anim.frame); render(); refresh();
  }

  function refresh() {
    if (!isOpen) return;
    drawTransport();
    const typing = ui.panel.contains(document.activeElement) && /INPUT|SELECT/.test(document.activeElement.tagName);
    if (typing && !anim.exporting) live.forEach(f => f()); else drawTab();
    drawTimeline();
  }
  function open(on) {
    isOpen = on;
    if (on && !dock.firstChild) buildDock();
    if (!on) { setPlaying(false); joints = null; }
    dock.classList.toggle('hidden', !on);
    if (on) placeDock();
    syncSnap();
    state.obj3DDirty = true;
    window.dispatchEvent(new Event('resize'));
    if (on) { const e = active(); if (e && tab === 'rig' && rigged()) tab = 'pose'; refresh(); }
    render();
  }

  // The timeline stays while something is animated, so photo, text and 3D changes can be recorded too
  function toolChanged(name) {
    if (name === 'animate') { if (!isOpen) open(true); else refresh(); }
    else if (isOpen) { joints = null; if (phone() || !Object.keys(anim.keys).length) open(false); else refresh(); }
  }
  window.addEventListener('resize', () => { if (isOpen) refresh(); });
  window.addEventListener('keydown', (ev) => {
    if (!isOpen || anim.exporting || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '')) return;
    if (ev.key === 'Delete' && selKeys.length && !state.selectedTextId) { ev.preventDefault(); deleteKeys(); }
  });

  // Keys the camera at the current frame. A cut holds the earlier view until then; a glide eases into this one.
  function keyCamera(v, cut) {
    if (!isOpen) open(true);
    mark();
    const f = anim.frame;
    CAM.forEach(k => {
      const id = 'cam|' + k, keys = anim.keys[id] || [], prev = keys.filter(q => q.f < f).pop();
      if (prev) prev.ease = cut ? 'hold' : 'smooth';
      putKey(id, f, v[k]).ease = 'smooth';
    });
    syncSnap(); render(); refresh();
    return f;
  }

  const motion = { MOTIONS, stride, remember, addMotion, needRig, setPose, plantFeet, bake, wipe, putKey, setMany, mark, showFrame, anim };
  return { motion, marker, zoom, drawTimeline, setSize: (n) => { outSize = n; }, saveMovie: async (size) => { if (size) outSize = size; await exportMP4(); return lastSaid; }, start: (n) => { if (!isOpen) open(true); tab = 'easy'; refresh(); return api.movie().start(n, kit); }, rebone, standing, holdPose, kit, valueAt: evalTrack, mark, showFrame, play: (on) => setPlaying(on === undefined ? !anim.playing : on), open, headFrame, atRest: (e, fn) => { if (e.kind === 'model') ensure(e); return e.bones && e.bones.length ? atRest(e, fn) : fn(); }, floorHeight, keyCamera, toolChanged, easy: () => { tab = 'easy'; refresh(); }, undo, sync: syncSnap, record, applyHip, refresh, drawOverlay, drawOnionSkin };
};
