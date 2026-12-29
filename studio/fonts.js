/* One font library for every editor: the public Fontsource collection (open-licence fonts, the Google Fonts set among them).
   The list is fetched when you first open it, and a font's file only when you look at it or use it. */
window.StudioFonts = function () {
  const { el, button, dialog } = window.StudioPresets, PAGE = 24;
  let all = null; const loaded = new Map();
  async function list() {
    if (all) return all;
    const r = await fetch('https://api.fontsource.org/v1/fonts'); if (!r.ok) throw new Error('The font library did not answer.');
    return (all = (await r.json()).filter(f => f.category !== 'icons' && f.type !== 'icons'));
  }
  const find = (name) => (all || []).find(f => f.family.toLowerCase() === String(name).toLowerCase().trim());
  // load one family so canvases and pages can draw with it
  async function load(name) {
    await list();
    const f = find(name); if (!f) throw new Error('No font called ' + name + ' in the library.');
    if (!loaded.has(f.family)) loaded.set(f.family, (async () => {
      const subset = f.subsets.includes('latin') ? 'latin' : f.defSubset, want = f.weights.includes(400) ? [400] : [f.weights[0]];
      if (f.weights.includes(700)) want.push(700);
      await Promise.all(want.map(async (w) => { const face = new FontFace(f.family, 'url(https://cdn.jsdelivr.net/fontsource/fonts/' + f.id + '@latest/' + subset + '-' + w + '-normal.woff2)', { weight: String(w) }); await face.load(); document.fonts.add(face); }));
      return f.family;
    })().catch((e) => { loaded.delete(f.family); throw new Error(name + ' could not be loaded.'); }));
    return loaded.get(f.family);
  }

  const box = dialog('fontDialog', 'Fonts'), words = el('input', 'field'), kind = el('select', 'field'), status = el('p', 'hint'), rows = el('div', 'stack'), pager = el('div', 'grid2');
  words.type = 'search'; words.placeholder = 'Search fonts by name'; words.setAttribute('aria-label', 'Search fonts'); kind.setAttribute('aria-label', 'Kind of font'); status.setAttribute('role', 'status');
  [['', 'Every kind'], ['sans-serif', 'Plain'], ['serif', 'Serif'], ['display', 'Big and fancy'], ['handwriting', 'Handwriting'], ['monospace', 'Typewriter']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; kind.append(o); });
  let page = 0, done = null, drawn = 0;
  async function show() {
    const mine = ++drawn; rows.textContent = ''; pager.textContent = '';
    let fonts; try { status.textContent = 'Opening the library…'; fonts = await list(); } catch (e) { status.textContent = e.message; return; }
    if (mine !== drawn) return;
    const q = words.value.trim().toLowerCase(), hit = fonts.filter(f => (!q || f.family.toLowerCase().includes(q)) && (!kind.value || f.category === kind.value)), pages = Math.max(1, Math.ceil(hit.length / PAGE));
    page = Math.min(page, pages - 1);
    status.textContent = hit.length + ' fonts. Page ' + (page + 1) + ' of ' + pages + '.';
    hit.slice(page * PAGE, page * PAGE + PAGE).forEach((f) => {
      const b = button(f.family, async () => { try { await load(f.family); if (done) await done(f.family); box.d.close(); } catch (e) { status.textContent = e.message; } }, 'btn block');
      b.style.fontSize = '20px'; rows.append(b);
      load(f.family).then(() => { if (mine === drawn) b.style.fontFamily = '"' + f.family + '"'; }, () => {});
    });
    pager.append(button('Previous', () => { page = Math.max(0, page - 1); show(); }, 'btn block'), button('Next', () => { page++; show(); }, 'btn block'));
  }
  words.addEventListener('input', () => { page = 0; show(); }); kind.addEventListener('change', () => { page = 0; show(); });
  box.body.append(words, kind, status, rows, pager);
  // every editor opens this the same way and is handed the name of the font picked
  function pick(then) { done = then; if (!box.d.open) box.d.showModal(); show(); }
  return { list, find, load, pick };
};
