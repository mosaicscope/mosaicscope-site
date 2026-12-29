/* My folders. Pick a media folder on this computer and new files are sorted into Photos, Videos, Music and 3D,
   by month. It moves files only after you say yes, never writes over one, and can put them back. It sorts by
   file type and date; it does not look inside the pictures. Works while this page is open, in Chrome or Edge. */
window.StudioMedia = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets;
  const KINDS = { Photos: /\.(jpe?g|png|webp|gif|heic|tiff?|bmp|nef|cr2|arw|dng)$/i, Videos: /\.(mp4|mov|webm|mkv|avi|m4v)$/i, Music: /\.(mp3|wav|m4a|flac|ogg|aac)$/i, '3D': /\.(glb|gltf|obj|fbx|stl|ply|splat)$/i };
  let root = null, timer = null, busy = false, moved = [], recent = [];
  const kindOf = (name) => Object.keys(KINDS).find(k => KINDS[k].test(name));
  // The new files waiting at the top of the folder. One still being copied in or downloaded is left alone
  async function waiting(settle) {
    const out = [];
    for await (const [name, h] of root.entries()) {
      if (h.kind !== 'file' || !kindOf(name)) continue;
      const f = await h.getFile(); if (Date.now() - f.lastModified < settle) continue;
      const d = new Date(f.lastModified);
      out.push({ name, kind: kindOf(name), month: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') });
    }
    return out;
  }
  const folder = async (kind, month, make) => (await root.getDirectoryHandle(kind, { create: make })).getDirectoryHandle(month, { create: make });
  async function freeName(dir, name) {
    const dot = name.lastIndexOf('.'); for (let n = 1; ; n++) { const next = n === 1 ? name : name.slice(0, dot) + ' (' + n + ')' + name.slice(dot); try { await dir.getFileHandle(next); } catch (e) { if (e.name === 'NotFoundError') return next; throw e; } }
  }
  // The copy is checked before the original is removed
  async function move(from, name, to, as) {
    const file = await (await from.getFileHandle(name)).getFile(), h = await to.getFileHandle(as, { create: true }), w = await h.createWritable();
    await w.write(file); await w.close();
    if ((await h.getFile()).size !== file.size) throw new Error('The copy of ' + name + ' came out wrong, so the original was kept.');
    await from.removeEntry(name);
  }
  async function sort(settle) {
    if (busy || !root) return 0; busy = true; const batch = [];
    try {
      for (const f of await waiting(settle)) {
        const dir = await folder(f.kind, f.month, true), as = await freeName(dir, f.name);
        await move(root, f.name, dir, as); batch.push({ ...f, as });
      }
      if (batch.length) { moved = batch; recent = batch.concat(recent).slice(0, 12); say('Sorted ' + batch.length + (batch.length === 1 ? ' file.' : ' files.')); }
    } catch (e) { say(e.message); }
    busy = false; draw(); return batch.length;
  }
  async function undo() {
    if (busy || !moved.length) return; busy = true;
    stop();
    try { let n = 0; for (const f of moved) { const dir = await folder(f.kind, f.month, false); await move(dir, f.as, root, await freeName(root, f.name)); n++; } say('Put back ' + n + '.'); recent = recent.filter(r => !moved.includes(r)); moved = []; } catch (e) { say(e.message); }
    busy = false; draw();
  }
  const stop = () => { clearInterval(timer); timer = null; watch.checked = false; };
  async function use(handle) { stop(); root = handle; moved = []; recent = []; await draw(); }

  const box = dialog('mediaDialog', 'My folders'), note = el('p', 'hint'), list = el('div', 'stack'), watch = el('input'), wl = el('label', 'row'), acts = el('div', 'stack');
  note.setAttribute('role', 'status'); watch.type = 'checkbox'; wl.append(watch, el('span', '', 'Keep sorting new files while this page is open'));
  const say = (t) => { note.textContent = t; };
  watch.addEventListener('change', () => { clearInterval(timer); timer = null; if (watch.checked && root) { sort(5000); timer = setInterval(() => sort(5000), 5000); } });
  const choose = button('Choose a folder', async () => {
    if (!window.showDirectoryPicker) { say('This browser cannot open folders. Use Chrome or Edge on a computer.'); return; }
    try { await use(await window.showDirectoryPicker({ mode: 'readwrite' })); } catch (e) { if (e.name !== 'AbortError') say(e.message); }
  }, 'btn primary block');
  async function open3(f) {
    try {
      const file = await (await (await folder(f.kind, f.month, false)).getFileHandle(f.as)).getFile(), dt = new DataTransfer(); dt.items.add(file);
      const input = document.getElementById(f.kind === '3D' ? 'fileInput3D' : 'fileInputImage'); input.files = dt.files; input.dispatchEvent(new Event('change', { bubbles: true })); box.d.close();
    } catch (e) { say(e.message); }
  }
  async function draw() {
    if (!root) { acts.replaceChildren(); list.replaceChildren(); return; }
    const w = await waiting(0), by = {}; w.forEach(f => { by[f.kind] = (by[f.kind] || 0) + 1; });
    acts.replaceChildren(el('p', '', w.length ? '“' + root.name + '” has ' + Object.entries(by).map(([k, n]) => n + ' in ' + k).join(', ') + ' to sort.' : '“' + root.name + '” is tidy.'));
    if (w.length) acts.append(button('Sort them now', () => sort(0), 'btn primary block'));
    if (moved.length) acts.append(button('Undo the last sort', undo, 'btn block'));
    acts.append(wl);
    list.replaceChildren(...recent.map(f => { const r = el('div', 'row'); r.append(el('span', 'hint', f.kind + ' / ' + f.month + ' / ' + f.as)); if (f.kind === 'Photos' || f.kind === '3D') r.append(button('Open', () => open3(f), 'btn')); return r; }));
  }
  box.body.append(el('p', 'hint', 'Choose a folder of photos, videos, music or 3D files. Nothing moves until you press Sort, and nothing leaves your computer.'), choose, acts, note, list);
  const open = () => { if (!box.d.open) box.d.showModal(); };
  // One tidy block of buttons in place of a tall stack
  const panel = document.getElementById('panel3D'), grid = el('div', 'grid2');
  const names = ['One-click movie', 'Type it, and I make the scene', 'Cars and crashes', 'Photo to 3D', 'Easy hit movie'];
  const found = names.map(n => [...panel.children].find(c => c.tagName === 'BUTTON' && c.textContent === n)).filter(Boolean);
  found.forEach((b, i) => { b.className = i ? 'btn block' : 'btn primary block'; if (b.textContent === 'Type it, and I make the scene') b.textContent = 'Type a scene'; grid.append(b); });
  grid.append(button('My folders', open, 'btn block'));
  panel.prepend(grid);
  return { open, use, sort, undo, get recent() { return recent; } };
};
