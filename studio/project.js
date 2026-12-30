/* Whole projects: save, open, autosave with crash recovery and earlier versions. Kept in this browser,
   or written to a .mosaic file. A project is the undo snapshot plus everything needed to rebuild it. */
window.StudioProject = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets, DB = 'mosaicProjects', KEEP_AUTO = 8;
  const T = () => window.ThreeKit.THREE, state = api.state;
  const db = () => new Promise((ok, no) => { const q = indexedDB.open(DB, 1); q.onupgradeneeded = () => q.result.createObjectStore('p', { keyPath: 'id' }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('p', mode), r = fn(t.objectStore('p')); t.oncomplete = () => { d.close(); ok(r && r.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }); };
  const all = () => tx('readonly', s => s.getAll());
  const blobOf = (canvas) => new Promise(ok => canvas.toBlob(ok));
  const json = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const FIELDS = ['id', 'kind', 'name', 'base', 'rx', 'ry', 'rz', 's', 'sx', 'sy', 'sz', 'px', 'py', 'pz', 'hide', 'look', 'rough', 'color', 'depth', 'text', 'light', 'power', 'cone', 'set', 'world', 'starter', 'parts', 'head', 'body', 'dress', 'soft', 'fx', 'phys', 'shape', 'talks', 'voice', 'voicePitch', 'vox', 'song', 'cast', 'home', 'hip', 'handTrack', 'partV'];

  function packObject(e) {
    const o = {}; FIELDS.forEach(k => { if (e[k] !== undefined) o[k] = json(e[k]); });
    if (e.parts) o.partV = json(api.faces().values(e));
    if (e.bones && e.bones.length) o.fk = e.bones.map(b => json(b.userData.fk));
    // shapes, 3D text and imported models carry their own geometry
    if (!e.head && !e.set && e.kind !== 'light') {
      let skinned = false; e.root.traverse(x => { if (x.isSkinnedMesh) skinned = true; });
      if (skinned) o.lost = true;
      else {
        const was = []; e.root.traverse(x => { was.push([x, x.userData, x.material]); if (x.userData.origMat) x.material = x.userData.origMat; x.userData = {}; });
        try { o.mesh = e.root.toJSON(); } catch (err) { o.lost = true; }
        was.forEach(([x, u, m]) => { x.userData = u; if (m) x.material = m; });
      }
    }
    return o;
  }
  async function pack(name, auto) {
    const snap = api.snapshot();
    let photo = null;
    if (state.image) { const c = document.createElement('canvas'); c.width = state.imgWidth; c.height = state.imgHeight; c.getContext('2d').drawImage(state.image, 0, 0, c.width, c.height); photo = await blobOf(c); }
    const editor = window.editor && window.editor.data ? window.editor.data() : null;
    const objs = state.objs3D.map(packObject);
    return { id: (auto ? 'auto-' : 'p-') + Date.now(), name, auto, at: Date.now(), text: snap.text, frame: snap.frame, buffers: snap.buffers, glow: snap.glow.data, photo, photoName: state.imageName,
      objs, markers: state.anim.markers || [], locked: state.anim.locked || [], hidden: state.anim.hidden || [], editor, recs: window.StudioRecs ? [...window.StudioRecs] : [], lost: objs.filter(o => o.lost).map(o => o.name) };
  }
  function build(o) {
    const THREE = T();
    let e;
    if (o.kind === 'light') e = api.lightEntry(o.light, {});
    else {
      let root = new THREE.Group();
      if (o.mesh) root = new THREE.ObjectLoader().parse(o.mesh);
      e = api.make3DEntry(o.name, o.kind, new THREE.Group(), {});
      if (o.mesh) e.root = root;
    }
    FIELDS.forEach(k => { if (o[k] !== undefined && k !== 'partV') e[k] = json(o[k]); });
    if (o.partV) e.partV = json(o.partV);
    if (o.fk) e.fk0 = o.fk;
    return e;
  }
  async function load(p) {
    if (p.objs.length && !(await api.ready3D())) throw new Error('3D could not start in this browser.');
    if (p.photo) await new Promise((ok) => { const img = new Image(), url = URL.createObjectURL(p.photo); img.onload = () => { api.photo(img, p.photoName); URL.revokeObjectURL(url); ok(); }; img.onerror = ok; img.src = url; });
    if (window.StudioRecs) (p.recs || []).forEach(([k, v]) => window.StudioRecs.set(k, v));
    const objs = p.objs.map(build);
    state.anim.markers = p.markers || []; state.anim.locked = p.locked || []; state.anim.hidden = p.hidden || [];
    api.restore({ text: p.text, buffers: p.buffers || {}, glow: { rev: -1, has: !!p.glow, data: p.glow }, objs, frame: p.frame, keyText: JSON.stringify(JSON.parse(p.text).keys) });
    objs.forEach(e => { if (e.kind !== 'light' && (e.look !== 'original' || e.fx)) api.applyLook(e); });
    if (p.editor && window.editor.load) await window.editor.load(p.editor);
    api.seek(p.frame || 0);
    api.reset();
  }

  /* ---------------- files: binary things become text so a project is one file */
  const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  const un64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function encode(v) {
    if (v instanceof Blob) return { $blob: b64(await v.arrayBuffer()), type: v.type, name: v.name };
    if (typeof ImageData !== 'undefined' && v instanceof ImageData) return { $image: b64(v.data.buffer), w: v.width, h: v.height };
    if (ArrayBuffer.isView(v)) return { $array: v.constructor.name, data: b64(v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength)) };
    if (Array.isArray(v)) return Promise.all(v.map(encode));
    if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = await encode(v[k]); return o; }
    return v;
  }
  const ARRAYS = { Uint8Array, Uint8ClampedArray, Float32Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float64Array };
  function decode(v) {
    if (Array.isArray(v)) return v.map(decode);
    if (!v || typeof v !== 'object') return v;
    if (typeof v.$blob === 'string') return v.name ? new File([un64(v.$blob)], v.name, { type: v.type }) : new Blob([un64(v.$blob)], { type: v.type });
    if (typeof v.$image === 'string') return new ImageData(new Uint8ClampedArray(un64(v.$image).buffer), v.w, v.h);
    if (v.$array && ARRAYS[v.$array]) return new ARRAYS[v.$array](un64(v.data).buffer);
    return Object.fromEntries(Object.entries(v).map(([k, q]) => [k, decode(q)]));
  }

  /* ---------------- saving */
  let title = '', dirty = false, busy = false;
  async function save(name) {
    title = name || title || 'My project';
    const p = await pack(title, false), same = (await all()).find(q => !q.auto && q.name === title);
    if (same) p.id = same.id;
    await tx('readwrite', s => s.put(p));
    dirty = false;
    api.toast('Saved "' + title + '" in this browser.' + (p.lost.length ? ' Not included: ' + p.lost.join(', ') + ' (import those files again).' : ''));
    return p;
  }
  async function toFile() {
    const p = await pack(title || 'My project', false);
    api.download(new Blob([JSON.stringify({ mosaic: 1, ...(await encode(p)) })], { type: 'application/json' }), p.name.replace(/[^\w -]/g, '') + '.mosaic');
    dirty = false;
  }
  async function fromFile(file) {
    let p; try { p = JSON.parse(await file.text()); } catch (e) { throw new Error('That is not a project file.'); }
    if (!p.mosaic || !p.objs) throw new Error('That is not a project file.');
    p = decode(p); title = p.name; await load(p);
  }
  async function autosave() {
    if (!dirty || busy || state.anim.playing || state.anim.exporting || document.querySelector('dialog[open]')) return false;
    busy = true;
    try {
      const p = await pack(title || 'Unsaved work', true);
      await tx('readwrite', s => s.put(p));
      const old = (await all()).filter(q => q.auto).sort((a, b) => b.at - a.at).slice(KEEP_AUTO);
      if (old.length) await tx('readwrite', s => old.forEach(q => s.delete(q.id)));
      dirty = false;
      return true;
    } catch (e) { console.warn('Autosave failed', e); return false; } finally { busy = false; }
  }
  // anything the person does may change the work
  ['pointerup', 'change', 'keyup', 'drop'].forEach(n => window.addEventListener(n, (e) => { if (!(e.target.closest && e.target.closest('#projectDialog'))) dirty = true; }, true));
  setInterval(autosave, 20000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) autosave(); });
  window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------------- the window */
  let box = null, list, say, name;
  const when = (t) => new Date(t).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const run = async (what, fn) => { say.textContent = what; try { await fn(); say.textContent = ''; return true; } catch (e) { say.textContent = e.message || String(e); return false; } };
  async function fill() {
    const got = (await all()).sort((a, b) => b.at - a.at);
    const row = (p) => { const r = el('div', 'row'); r.append(el('span', '', (p.auto ? '' : p.name + ', ') + when(p.at)), button('Open', () => run('Opening…', async () => { title = p.name; await load(p); box.d.close(); api.toast('Opened.'); }), 'btn primary'), button('Delete', async () => { await tx('readwrite', s => s.delete(p.id)); fill(); })); return r; };
    const mine = got.filter(p => !p.auto), auto = got.filter(p => p.auto);
    list.replaceChildren(...(window.Guard ? [button('Speed and problems', () => { box.d.close(); window.Guard.panel(); }, 'btn block')] : []), el('h3', '', 'Saved projects'), ...(mine.length ? mine.map(row) : [el('p', 'hint', 'Nothing saved yet.')]), el('h3', '', 'Earlier versions (saved for you)'), ...(auto.length ? auto.map(row) : [el('p', 'hint', 'These appear as you work.')]));
  }
  function open() {
    if (!box) {
      box = dialog('projectDialog', 'Projects');
      name = el('input', 'field'); name.placeholder = 'Project name'; name.setAttribute('aria-label', 'Project name');
      say = el('p', 'hint'); say.setAttribute('role', 'status'); list = el('div', 'stack');
      const file = el('input'); file.type = 'file'; file.accept = '.mosaic,application/json'; file.hidden = true;
      file.addEventListener('change', async () => { const f = file.files[0]; file.value = ''; if (f && await run('Opening…', () => fromFile(f))) box.d.close(); });
      const row = el('div', 'row'); row.append(button('Save', () => run('Saving…', async () => { await save(name.value.trim()); await fill(); }), 'btn primary'), button('Save to a file', () => run('Writing the file…', toFile)), button('Open a file', () => file.click()), file);
      box.body.append(name, row, say, list);
    }
    name.value = title; fill(); box.d.showModal();
  }
  const top = button('Projects', open); top.title = 'Save or open your work (Ctrl+S saves)';
  (document.querySelector('header') || document.body).append(top);
  // on a narrow screen the top bar wraps onto a second line instead of running off the side
  const css = el('style', '', '@media (max-width: 1180px) { header { flex-wrap: wrap; height: auto !important; row-gap: 6px } }');
  document.head.append(css);
  // after a crash or a closed tab, offer the last autosave
  setTimeout(async () => {
    const last = (await all().catch(() => [])).filter(p => p.auto).sort((a, b) => b.at - a.at)[0];
    if (!last || Date.now() - last.at > 7 * 864e5 || !last.objs.length) return;
    const bar = el('div', 'row'); bar.id = 'restoreBar'; bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;width:max-content;max-width:calc(100% - 24px);flex-wrap:wrap;left:50%;bottom:16px;transform:translateX(-50%);z-index:50;background:#2a2a2a;border:1px solid #555;border-radius:10px;padding:8px 12px;align-items:center';
    bar.append(el('span', '', 'Your work from ' + when(last.at) + ' is here.'), button('Bring it back', async () => { bar.remove(); try { await load(last); } catch (e) { api.toast(e.message); } }, 'btn primary'), button('Not now', () => bar.remove()));
    document.body.append(bar);
  }, 2500);
  return { open, save, load, pack, autosave, toFile, fromFile, encode, decode, touch: () => { dirty = true; }, get dirty() { return dirty; }, get title() { return title; } };
};
