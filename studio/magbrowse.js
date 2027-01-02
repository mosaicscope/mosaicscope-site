/* One place to find every magazine layout and page effect: grouped by tradition, searchable, with favourites.
   Thumbnails are drawn only when they scroll into view, a few at a time, so the window opens at once. */
window.StudioMagazineBrowse = function (api) {
  'use strict';
  const { D, FX, el, btn, $, mag, page } = api, dialog = window.StudioPresets.dialog;
  const KEY = 'mosaic.magfav', stays = window.StudioMagazineRetired.live;
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem(KEY) || '[]').map(stays)); } catch (e) { /* private window */ }
  const saveFavs = () => { try { localStorage.setItem(KEY, JSON.stringify([...favs])); } catch (e) { /* private window */ } };

  /* ---------------------------------------------------------------- GROUPS */
  const F = D.FORMATS, grouped = new Set([...F.fashion, ...F.eras, ...F.india, ...F.world]);
  const set = (id, name, note, keys, look) => ({ id, name, note, keys, look });
  const SHELVES = [['couture', 'High fashion, one idea each'], ['studio', 'Studio and themes'], ['tradition', 'Design traditions of the world'], ['pulp', 'Pulp magazines'], ['modern', 'Magazines of today']];
  const groups = [
    set('studio-c', 'Studio covers', 'The everyday starting points.', Object.keys(D.COVERS).filter(k => !grouped.has(k) && !D.LIBRARY[k])),
    set('studio-i', 'Studio inside pages', 'Contents, letters, features, interviews and back covers.', Object.keys(D.INSIDE).filter(k => !D.LIBRARY[k])),
    set('fashion', 'High fashion covers', 'Covers built round the figure and the name.', F.fashion),
    set('eras', 'Covers through the years', 'One cover in the manner of each period.', F.eras),
    set('india', 'Indian design covers', 'Motifs and colour from Indian design.', F.india),
    set('world', 'Covers from around the world', 'Motifs and colour from many places.', F.world),
    ...D.FAMILIES.map(f => set(f.id, f.name, f.note, Object.values(D.LIBRARY).filter(d => d.family === f.id).map(d => d.key), f.look))
  ];
  groups.forEach(g => { const fam = D.FAMILIES.find(f => f.id === g.id); g.shelf = fam ? g.look.shelf || 'tradition' : 'studio'; g.region = fam ? fam.region : ''; });
  // How many pictures a layout asks for, worked out once when first needed
  const need = new Map(), blank = D.make(() => 6, 141.42, (it) => it);
  const picturesIn = (k) => { if (!need.has(k)) need.set(k, (D.COVERS[k] || D.INSIDE[k])[1](blank).filter(i => i.type === 'photo').length); return need.get(k); };
  const PICS = { 0: (n) => !n, 1: (n) => n === 1, 2: (n) => n === 2 || n === 3, 4: (n) => n >= 4 };
  const RECENT = 'mosaic.magrecent';
  let recent = [];
  try { recent = [...new Set(JSON.parse(localStorage.getItem(RECENT) || '[]').map(stays))]; } catch (e) { /* private window */ }
  const used = (k) => { recent = [k, ...recent.filter(x => x !== k)].slice(0, 30); try { localStorage.setItem(RECENT, JSON.stringify(recent)); } catch (e) { /* private window */ } };
  const groupOf = (key) => groups.find(g => g.keys.includes(key)) || groups[0];
  const nameOf = (k) => (D.COVERS[k] || D.INSIDE[k] || [k])[0];

  /* ---------------------------------------------------------------- LAZY DRAWING */
  const queue = [];
  let busy = false;
  const pump = () => {
    if (busy) return;
    busy = true;
    const step = () => {
      const t0 = performance.now();
      while (queue.length && performance.now() - t0 < 24) { const job = queue.shift(); if (job.node.isConnected) job.draw(); }
      if (queue.length) setTimeout(step, 0); else busy = false;
    };
    setTimeout(step, 0);
  };
  const seen = new IntersectionObserver((list) => list.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); queue.push({ node: e.target, draw: e.target.paintThumb }); pump(); }), { rootMargin: '300px' });

  const star = (id, card, after) => {
    const b = btn('', (ev) => { ev.stopPropagation(); if (favs.has(id)) favs.delete(id); else favs.add(id); saveFavs(); mark(); if (after) after(); }, 'mb-star');
    const mark = () => { b.textContent = favs.has(id) ? '★' : '☆'; b.setAttribute('aria-pressed', favs.has(id)); b.setAttribute('aria-label', (favs.has(id) ? 'Remove from favourites: ' : 'Add to favourites: ') + card); };
    mark();
    return b;
  };
  function card(id, name, w, h, paint, use, current, after) {
    const box = el('div', 'mb-card'), b = btn('', use, 'mb-pick'), c = el('canvas');
    c.width = w; c.height = h;
    b.append(c, el('span', '', name)); b.setAttribute('aria-pressed', current);
    box.append(b, star(id, name, after));
    box.paintThumb = () => paint(c);
    seen.observe(box);
    return box;
  }

  /* ---------------------------------------------------------------- LAYOUTS */
  const L = dialog('magLayouts', 'Layouts');
  L.d.dataset.keep = '';
  L.d.classList.add('mb');
  const find = el('input', 'field'), where = el('select', 'field'), kind = el('select', 'field'), count = el('select', 'field'), match = el('input'), matchRow = el('label', 'check'), note = el('p', 'hint mb-note'), grid = el('div', 'mb-grid'), tools = el('div', 'mb-tools');
  find.type = 'search'; find.placeholder = 'Search by name, place or style'; find.setAttribute('aria-label', 'Search layouts');
  where.setAttribute('aria-label', 'Tradition or set'); kind.setAttribute('aria-label', 'Covers or inside pages');
  const option = (into, v, n) => { const o = el('option', '', n); o.value = v; into.append(o); };
  [['', 'Every set'], ['*', '★ Favourites'], ['+', 'Used lately']].forEach(([v, n]) => option(where, v, n));
  SHELVES.forEach(([id, name]) => {
    const mine = groups.filter(g => g.shelf === id), box = el('optgroup');
    box.label = name;
    option(box, '=' + id, 'All of ' + name.toLowerCase() + ' (' + mine.reduce((n, g) => n + g.keys.length, 0) + ')');
    mine.forEach(g => option(box, g.id, g.name + ' (' + g.keys.length + ')'));
    where.append(box);
  });
  [['', 'Any number of pictures'], ['0', 'No pictures'], ['1', 'One picture'], ['2', 'Two or three'], ['4', 'Four or more']].forEach(([v, n]) => option(count, v, n));
  count.setAttribute('aria-label', 'Pictures used');
  [['', 'Covers and inside'], ['c', 'Covers only'], ['i', 'Inside pages only']].forEach(([v, n]) => { const o = el('option', '', n); o.value = v; kind.append(o); });
  match.type = 'checkbox'; match.checked = true; matchRow.append(match, document.createTextNode(' Use the set’s own colours and type'));
  tools.append(find, where, kind, count);
  L.body.append(tools, matchRow, note, grid);
  // A couture cover has colours and type of its own; the others share their set's
  const ownLook = (k, g) => (D.LIBRARY[k] || {}).look || g.look;
  const lookFor = (k, g) => { const l = match.checked && ownLook(k, g); return l ? { colors: l.pal.slice(), head: l.head, body: l.body } : {}; };
  // Cards are added a screenful at a time as you scroll, so thousands stay quick
  let rest = [];
  const more = el('button', 'btn small mb-more', 'Show more');
  more.type = 'button';
  const near = new IntersectionObserver((list) => { if (list.some(e => e.isIntersecting)) grow(); }, { rootMargin: '600px' });
  function grow() {
    more.remove();
    rest.splice(0, 60).forEach(make => grid.append(make()));
    if (rest.length) { grid.append(more); near.unobserve(more); near.observe(more); }
  }
  more.addEventListener('click', grow);
  function shelf() {
    seen.disconnect(); queue.length = 0; near.disconnect();
    const q = find.value.trim().toLowerCase(), v = where.value, one = groups.find(g => g.id === v), whole = v[0] === '=' && v.slice(1), now = page().layout, H = Math.round(150 * api.ratio());
    const words = q.split(/\s+/).filter(Boolean);
    grid.textContent = ''; rest = [];
    note.textContent = one ? one.note : v === '*' ? 'The layouts you have starred.' : v === '+' ? 'The layouts you picked last, newest first.' : 'Pick a set to read what makes its designs work, or search by name, place or style.';
    const fits = (k, g) => (!kind.value || (D.COVERS[k] ? 'c' : 'i') === kind.value) && (!count.value || PICS[count.value](picturesIn(k))) && (!words.length || words.every(w => (nameOf(k) + ' ' + g.name + ' ' + g.region + ' ' + (D.COVERS[k] ? 'cover' : 'inside')).toLowerCase().includes(w)));
    const one_ = (k, g) => () => card(k, nameOf(k), 150, H,
      (c) => {
        const use = lookFor(k, g), draw = () => api.shot(c, k, { ...use, look: { ...mag().look, fx: '' } });
        const late = [use.head, use.body].filter(f => f && ![...document.fonts].some(x => x.family.replace(/["']/g, '') === f));
        draw();
        // Drawn again once its own type has arrived
        if (late.length) api.loadFonts(late).then(() => { if (c.isConnected) { queue.push({ node: c, draw }); pump(); } });
      },
      async () => { used(k); await api.use(k, match.checked && ownLook(k, g)); L.d.close(); },
      k === now, () => { if (where.value === '*') shelf(); });
    const head = (text) => () => el('h4', 'mb-head', text);
    let total = 0;
    if (v === '+') {
      recent.forEach(k => { const g = groups.find(x => x.keys.includes(k)); if (g && fits(k, g)) { total++; rest.push(one_(k, g)); } });
    } else {
      groups.filter(g => (!one || g === one) && (!whole || g.shelf === whole)).forEach(g => {
        const hit = g.keys.filter(k => (v !== '*' || favs.has(k)) && fits(k, g));
        if (!hit.length) return;
        total += hit.length;
        rest.push(head(g.name), ...hit.map(k => one_(k, g)));
      });
    }
    grow();
    if (!total) grid.append(el('p', 'hint', v === '*' && !words.length ? 'No favourites yet. Tap the star on any layout to keep it here.' : v === '+' && !recent.length ? 'Nothing used yet. Layouts you pick will wait here.' : 'Nothing matches. Try a shorter word or fewer filters.'));
    else note.textContent += ' ' + total + (total === 1 ? ' layout.' : ' layouts.');
  }
  let wait = 0;
  find.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(shelf, 160); });
  [where, kind, count, match].forEach(i => i.addEventListener('change', shelf));

  /* ---------------------------------------------------------------- EFFECTS */
  const E = dialog('magEffects', 'Page effects');
  E.d.dataset.keep = '';
  E.d.classList.add('mb');
  const eFind = el('input', 'field'), eSet = el('select', 'field'), eGrid = el('div', 'mb-grid'), eNote = el('p', 'hint mb-note'), eTools = el('div', 'mb-tools');
  eFind.type = 'search'; eFind.placeholder = 'Search effects'; eFind.setAttribute('aria-label', 'Search effects'); eSet.setAttribute('aria-label', 'Effect family');
  [['', 'Every family'], ['*', '★ Favourites'], ...FX.FAMILIES.map(f => [f.id, f.name])].forEach(([v, n]) => { const o = el('option', '', n); o.value = v; eSet.append(o); });
  eTools.append(eFind, eSet);
  E.body.append(eTools, eNote, eGrid);
  const look = () => Object.assign({ fx: '', fxAmt: 100, fxOn: 'pictures' }, mag().look);
  // What each thumbnail starts from: your picture when effects go on pictures, your page when they go on the page
  function base() {
    const c = el('canvas'), whole = look().fxOn === 'page';
    c.width = 180; c.height = whole ? Math.round(180 * api.ratio()) : 200;
    const x = c.getContext('2d', { willReadFrequently: true });
    if (whole) api.shot(c, page().layout, { look: { ...mag().look, fx: '' } });
    else { const img = api.picture(), s = Math.max(c.width / img.width, c.height / img.height); x.drawImage(img, (c.width - img.width * s) / 2, (c.height - img.height * s) / 2, img.width * s, img.height * s); }
    return { c, pageWidth: whole ? c.width : c.width * 1.6 };
  }
  function effects() {
    seen.disconnect(); queue.length = 0;
    const q = eFind.value.trim().toLowerCase(), one = FX.FAMILIES.find(f => f.id === eSet.value), now = look().fx, from = base();
    eGrid.textContent = '';
    eNote.textContent = (one ? one.note : eSet.value === '*' ? 'The effects you have starred.' : FX.ALL.length + ' effects in ' + FX.FAMILIES.length + ' families.') + (look().fxOn === 'page' ? ' Shown on the whole page.' : ' Shown on your picture.');
    const none = btn('No effect', () => { api.setFx({ fx: '' }); E.d.close(); }, 'btn small'); eGrid.append(none);
    let total = 0;
    FX.FAMILIES.filter(f => !one || f === one).forEach(f => {
      const hit = FX.ALL.filter(e => e.family === f.id && (eSet.value !== '*' || favs.has('fx:' + e.id)) && (!q || (e.name + ' ' + f.name).toLowerCase().includes(q)));
      if (!hit.length) return;
      total += hit.length;
      eGrid.append(el('h4', 'mb-head', f.name));
      hit.forEach(e => eGrid.append(card('fx:' + e.id, e.name, from.c.width, from.c.height,
        (c) => { c.getContext('2d', { willReadFrequently: true }).drawImage(from.c, 0, 0); FX.apply(c, e.id, 1, from.pageWidth); },
        () => { api.setFx({ fx: e.id }); E.d.close(); },
        e.id === now, () => { if (eSet.value === '*') effects(); })));
    });
    if (!total) eGrid.append(el('p', 'hint', eSet.value === '*' && !q ? 'No favourites yet. Tap the star on any effect to keep it here.' : 'Nothing matches. Try a shorter word.'));
  }
  eFind.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(effects, 160); });
  eSet.addEventListener('change', effects);
  [L.d, E.d].forEach(d => d.addEventListener('close', () => { seen.disconnect(); near.disconnect(); queue.length = 0; }));

  /* ---------------------------------------------------------------- IN THE SIDE PANEL */
  const amt = $('magFxAmt'), amtVal = $('magFxAmtVal'), on = $('magFxOn');
  let kinOf = '';
  $('magAllLayouts').textContent = 'Browse all ' + groups.reduce((n, g) => n + g.keys.length, 0) + ' layouts';
  $('magAllLayouts').addEventListener('click', async () => { await api.loadFonts(); where.value = groupOf(page().layout).id; find.value = ''; L.d.showModal(); shelf(); });
  $('magAllEffects').textContent = 'Browse ' + FX.ALL.length + ' effects';
  $('magAllEffects').addEventListener('click', () => { const e = FX.byId.get(look().fx); eSet.value = e ? e.family : ''; eFind.value = ''; E.d.showModal(); effects(); });
  $('magFxOff').addEventListener('click', () => api.setFx({ fx: '' }));
  amt.addEventListener('input', () => { amtVal.textContent = amt.value; api.setFx({ fxAmt: +amt.value }, true); });
  amt.addEventListener('change', () => api.setFx({ fxAmt: +amt.value }));
  on.addEventListener('change', () => api.setFx({ fxOn: on.value }));

  // Keeps the side panel in step, and lists the rest of the current page's set for quick swapping
  function panel() {
    const l = look(), e = FX.byId.get(l.fx), g = groupOf(page().layout);
    $('magFxName').textContent = e ? e.name : 'No effect';
    amt.value = l.fxAmt; amtVal.textContent = l.fxAmt; on.value = l.fxOn;
    amt.disabled = $('magFxOff').disabled = !e;
    $('magKinName').textContent = nameOf(page().layout) + ' · ' + g.name;
    if (kinOf === g.id) return false;
    kinOf = g.id;
    const box = $('magKin');
    box.textContent = '';
    g.keys.forEach(k => { const b = btn('', async () => { await api.use(k); }, 'mag-layout'); b.dataset.magLayout = k; b.append(el('canvas'), el('span', '', nameOf(k))); box.append(b); });
    return true;
  }
  return { panel, groups, groupOf };
};
