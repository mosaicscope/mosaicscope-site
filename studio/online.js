/* Pictures and music from open libraries (Openverse and Wikimedia Commons).
   Only the words you search for are sent, and only when you press search. Every result keeps its credit. */
window.StudioOnline = function (api) {
  const { el, button, dialog } = window.StudioPresets, used = [];
  async function json(url) { const r = await fetch(url); if (!r.ok) throw new Error('The library did not answer (' + r.status + ').'); return r.json(); }
  const plain = (html) => { const d = new DOMParser().parseFromString(String(html || ''), 'text/html'); return (d.body.textContent || '').trim().slice(0, 60); };
  const cc = (l) => l === 'cc0' ? 'CC0' : l === 'pdm' ? 'Public domain' : ('CC ' + l).toUpperCase();
  const SOURCES = {
    'Openverse pictures': async (q) => (await json('https://api.openverse.org/v1/images/?page_size=12&mature=false&q=' + encodeURIComponent(q))).results.map(r => ({ kind: 'picture', title: r.title || 'Untitled', by: r.creator || 'unknown', licence: cc(r.license), page: r.foreign_landing_url, thumb: r.thumbnail, file: r.thumbnail })),
    'Wikimedia Commons pictures': async (q) => Object.values(((await json('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&gsrsearch=' + encodeURIComponent('filetype:bitmap ' + q))).query || {}).pages || {}).map(p => { const i = p.imageinfo[0], m = i.extmetadata || {}; return { kind: 'picture', title: p.title.replace(/^File:|\.\w+$/g, ''), by: plain(m.Artist && m.Artist.value) || 'unknown', licence: plain(m.LicenseShortName && m.LicenseShortName.value) || 'see page', page: i.descriptionurl, thumb: i.thumburl, file: i.thumburl }; }),
    'Openverse music and sounds': async (q) => (await json('https://api.openverse.org/v1/audio/?page_size=10&mature=false&q=' + encodeURIComponent(q))).results.map(r => ({ kind: 'sound', title: r.title || 'Untitled', by: r.creator || 'unknown', licence: cc(r.license), page: r.foreign_landing_url, file: r.url }))
  };
  const credit = (r) => '“' + r.title + '” by ' + r.by + ', ' + r.licence + ', ' + r.page;
  const search = (source, words) => SOURCES[source](words);
  async function fetchFile(r) {
    let res; try { res = await fetch(r.file); } catch (e) { throw new Error('That site will not let the studio load this one. Open its page and download it yourself.'); }
    if (!res.ok) throw new Error('That file is gone. Try another.');
    const blob = await res.blob(); return new File([blob], r.title.slice(0, 40), { type: blob.type || (r.kind === 'sound' ? 'audio/mpeg' : 'image/jpeg') });
  }

  const box = dialog('onlineDialog', 'Find online'), status = el('p', 'hint'), grid = el('div', 'bigbox-grid'), words = el('input', 'field'), from = el('select', 'field');
  status.setAttribute('role', 'status'); words.type = 'search'; words.placeholder = 'rusty metal, beach sunset, drum loop'; words.setAttribute('aria-label', 'Search for'); from.setAttribute('aria-label', 'Library');
  Object.keys(SOURCES).forEach(k => { const o = el('option', '', k); o.value = k; from.append(o); });
  async function take(r, how) {
    status.textContent = 'Getting it…';
    try { const file = await fetchFile(r); await how(file); used.push(credit(r)); status.textContent = 'Done. Credit the maker when you post it.'; }
    catch (e) { status.textContent = e.message; }
  }
  async function go(q, source) {
    if (q !== undefined) words.value = q; if (source) from.value = source;
    if (words.value.trim().length < 2) { status.textContent = 'Type what you are looking for.'; return []; }
    status.textContent = 'Searching…'; grid.textContent = '';
    let found; try { found = await search(from.value, words.value.trim()); } catch (e) { status.textContent = e.message; return []; }
    status.textContent = found.length ? found.length + ' found. Check each licence before you post.' : 'Nothing found. Try other words.';
    found.forEach((r) => {
      const card = el('div', 'stack');
      if (r.thumb) { const i = el('img'); i.src = r.thumb; i.alt = r.title; i.loading = 'lazy'; i.style.cssText = 'width:100%;aspect-ratio:1;object-fit:cover;border-radius:6px'; card.append(i); }
      const a = el('a', 'hint', r.title.slice(0, 40) + ' · ' + r.by.slice(0, 24) + ' · ' + r.licence); a.href = r.page; a.target = '_blank'; a.rel = 'noopener noreferrer'; card.append(a);
      if (r.kind === 'picture') card.append(button('Paint with it', () => take(r, api.texture), 'btn small block'), button('Add to video', () => take(r, api.video), 'btn small block'));
      else card.append(button('Use as music', () => take(r, api.video), 'btn small block'));
      grid.append(card);
    });
    return found;
  }
  words.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  box.body.append(words, from, button('Search', () => go(), 'btn primary block'), status, grid, button('Copy the credits for what I used', () => { if (!used.length) { status.textContent = 'Nothing used yet.'; return; } navigator.clipboard.writeText(used.join('\n')).then(() => { status.textContent = 'Credits copied.'; }, () => { status.textContent = used.join(' | '); }); }, 'btn block'));
  const open = (q, source) => { if (!box.d.open) box.d.showModal(); if (q) go(q, source); };
  const host = document.getElementById('panel3D'), b = button('Find online', () => open(), 'btn block'); if (host) host.prepend(b);
  return { open, search, fetchFile, credits: () => used.slice(), SOURCES: Object.keys(SOURCES) };
};
