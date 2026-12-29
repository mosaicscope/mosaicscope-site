/* Bring in any file. It works out what it is and puts it where it belongs, then says what it did.
   Files stay on this computer. */
window.StudioAnyFile = function (api) {
  const { el, button } = window.StudioPresets;
  const ext = (n) => (n.split('.').pop() || '').toLowerCase();
  const KIND = {
    photo: /^(jpe?g|png|webp|gif|bmp|avif|svg|tiff?)$/, video: /^(mp4|m4v|mov|webm|mkv|avi|wmv|flv|mpg|mpeg|3gp|ts|mts|m2ts|ogv)$/,
    sound: /^(mp3|wav|m4a|m4b|aac|ogg|oga|opus|flac|weba|aiff?|aifc|wma|amr|ac3|eac3|dts|ape|wv|tta|mka|caf|au|snd|ra|mp2|mpc|alac)$/,
    model: /^(glb|gltf|obj|fbx|ply|splat|stl)$/, look: /^(cube|3dl|look|xmp)$/, subs: /^(srt|vtt)$/, words: /^(txt|md|rtf)$/, data: /^json$/, zip: /^zip$/, photoOdd: /^(heic|heif|raw|cr2|cr3|nef|arw|dng|psd)$/
  };
  const kindOf = (f) => Object.keys(KIND).find(k => KIND[k].test(ext(f.name))) || (/^image\//.test(f.type) ? 'photo' : /^video\//.test(f.type) ? 'video' : /^audio\//.test(f.type) ? 'sound' : 'unknown');
  let many = 0;
  async function one(f, depth) {
    const k = kindOf(f);
    if (k === 'photo') {
      // several pictures at once, or a film already on the go, means they are clips
      if (many > 1 || api.editor.count()) { api.editor.open(); await api.editor.add([f]); return f.name + ' added to your video.'; }
      await api.open(f); return f.name + ' opened as your photo.';
    }
    if (k === 'video' || k === 'sound') { api.editor.open(); await api.editor.add([f]); return f.name + (k === 'video' ? ' added to your video.' : ' added as music.'); }
    if (k === 'model') { api.tool('three'); await api.model(f); return f.name + ' placed in the 3D scene.'; }
    if (k === 'look') { await api.open(f); return f.name + ' applied as a colour look.'; }
    if (k === 'subs') { api.editor.open(); const n = api.editor.subtitles(await f.text()); return n ? n + (n === 1 ? ' subtitle' : ' subtitles') + ' loaded from ' + f.name + '.' : 'No subtitles found in ' + f.name + '.'; }
    if (k === 'words') { const t = (await f.text()).replace(/\\[a-z]+-?\d* ?|[{}]/g, ''); api.editor.open(); const n = api.editor.script(t.split(/\n|(?<=[.!?])\s+/).map(l => l.trim()).filter(Boolean)); return 'The words from ' + f.name + ' are on your video as ' + n + ' lines.'; }
    if (k === 'data') {
      const t = await f.text(); let d; try { d = JSON.parse(t); } catch (e) { return f.name + ' is not readable JSON.'; }
      const shown = api.show.load(d); if (shown) return shown;
      const first = Array.isArray(d) ? d[0] : d;
      if (first && first.head && first.parts) { await api.character(f); return 'Character loaded from ' + f.name + '. Find them under My characters.'; }
      if (first && (first.people || first.place)) { api.tool('three'); await api.scene(t); return 'Scene built from ' + f.name + '.'; }
      return f.name + ' is data I do not recognise.';
    }
    if (k === 'zip') {
      if (depth) return f.name + ' is a zip inside a zip; open that one by itself.';
      const { unzipSync } = await import('https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js');
      const all = Object.entries(unzipSync(new Uint8Array(await f.arrayBuffer()))).filter(([n, d]) => d.length && !/(^|\/)(\.|__MACOSX)/.test(n)).slice(0, 40);
      many = all.length; const out = []; for (const [n, d] of all) out.push(await safe(new File([d], n.split('/').pop()), 1));
      return 'Unpacked ' + all.length + ' files. ' + out.join(' ');
    }
    if (k === 'photoOdd') return f.name + ' is a ' + ext(f.name).toUpperCase() + ' file, which browsers cannot read. Save it as a JPG or PNG and bring that in.';
    return 'I do not know how to use ' + f.name + '. I can take photos, video, music, 3D models, colour looks, subtitles, text, characters, shows, scenes and zips.';
  }
  const safe = async (f, depth) => { try { return await one(f, depth); } catch (e) { return 'Could not use ' + f.name + ': ' + (e.message || e); } };
  async function take(files) {
    const list = [...files]; many = list.length; const out = [];
    for (const f of list) out.push(await safe(f, 0));
    const said = out.join(' '); api.toast(said.slice(0, 220)); return said;
  }
  const input = el('input'); input.type = 'file'; input.multiple = true; input.hidden = true; input.setAttribute('aria-label', 'Bring in any file'); document.body.append(input);
  input.addEventListener('change', () => { const f = [...input.files]; input.value = ''; take(f); });
  return { take, kindOf, choose: () => input.click(), button: () => button('Bring in any file', () => input.click(), 'btn block') };
};
