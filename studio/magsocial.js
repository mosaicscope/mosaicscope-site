/* Turns magazine pages into ready-to-post pictures for Instagram and other sites, at each one's exact size.
   A page that is still as its layout made it is laid out again for the new shape. A page you have changed, or one
   whose words would not fit, is shown whole on a matching background, so nothing of yours is moved or lost.
   Wide shapes get their own side-by-side arrangement: picture on one side, words on the other. */
window.StudioMagazineSocial = function (api) {
  'use strict';
  const { el, btn, $, mag, page } = api, dialog = window.StudioPresets.dialog;
  // Sizes as published by the sites and social tools in early 2027; check a site if it crops differently
  const SIZES = [
    ['ig45', 'Instagram post, tall (4:5)', 1080, 1350], ['ig11', 'Instagram post, square', 1080, 1080], ['story', 'Instagram story or reel, TikTok', 1080, 1920],
    ['pin', 'Pinterest pin', 1000, 1500], ['square', 'Facebook or LinkedIn square', 1200, 1200], ['link', 'LinkedIn or Facebook link picture', 1200, 627],
    ['x', 'X post, wide', 1600, 900], ['xhead', 'X header', 1500, 500], ['yt', 'YouTube thumbnail', 1280, 720]
  ];
  const S = dialog('magSocial', 'Make it for Instagram and other sites');
  S.d.dataset.keep = '';
  S.d.classList.add('mb');
  const chosen = new Set(['ig45', 'ig11', 'story']);
  const note = el('p', 'hint mb-note', 'Tick where you are posting. Each preview shows exactly what will be saved.');
  const picks = el('div', 'chips'), tools = el('div', 'mb-tools'), grid = el('div', 'soc-grid'), status = el('p', 'hint'), foot = el('div', 'row');
  const how = el('select', 'field'), which = el('select', 'field'), type = el('select', 'field');
  [['auto', 'Rearrange to suit each shape'], ['fit', 'Keep my page whole, on a background']].forEach(([v, n]) => { const o = el('option', '', n); o.value = v; how.append(o); });
  [['one', 'This page'], ['all', 'Every page']].forEach(([v, n]) => { const o = el('option', '', n); o.value = v; which.append(o); });
  [['jpeg', 'JPG, smaller files'], ['png', 'PNG, no loss']].forEach(([v, n]) => { const o = el('option', '', n); o.value = v; type.append(o); });
  how.setAttribute('aria-label', 'How to fit the page'); which.setAttribute('aria-label', 'Which pages'); type.setAttribute('aria-label', 'File type');
  tools.append(how, which, type);
  const go = btn('Save', () => save(), 'btn primary');
  foot.append(go, status);
  S.body.append(note, picks, tools, grid, foot);
  SIZES.forEach(([id, name, w, h]) => {
    const b = btn(name, () => { if (chosen.has(id)) chosen.delete(id); else chosen.add(id); show(); });
    b.dataset.soc = id; b.title = w + ' × ' + h;
    picks.append(b);
  });
  let turn = 0;
  async function show() {
    const mine = ++turn;
    picks.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', chosen.has(b.dataset.soc)));
    go.disabled = !chosen.size;
    go.textContent = chosen.size ? 'Save ' + chosen.size * (which.value === 'all' ? mag().pages.length : 1) + ' pictures' : 'Tick a size first';
    grid.textContent = '';
    for (const [id, name, w, h] of SIZES) {
      if (!chosen.has(id)) continue;
      const box = el('figure', 'soc-card'), c = el('canvas'), k = 240 / Math.max(w, h);
      c.width = Math.round(w * k); c.height = Math.round(h * k);
      const cap = el('figcaption', '', name + ' · ' + w + ' × ' + h);
      box.append(c, cap); grid.append(box);
      await new Promise(r => setTimeout(r, 0));
      if (mine !== turn || !S.d.open) return;
      const did = api.render(c, page(), how.value);
      cap.append(el('span', 'soc-how', did));
    }
  }
  async function save() {
    const pages = which.value === 'all' ? mag().pages : [page()], files = [], name = api.fileName(), png = type.value === 'png';
    go.disabled = true;
    try {
      await api.loadFonts();
      for (const [id, , w, h] of SIZES) {
        if (!chosen.has(id)) continue;
        for (let i = 0; i < pages.length; i++) {
          status.textContent = 'Making ' + (files.length + 1) + ' of ' + chosen.size * pages.length + '…';
          await new Promise(r => setTimeout(r, 0));
          const c = el('canvas'); c.width = w; c.height = h;
          api.render(c, pages[i], how.value, true);
          files.push({ name: `${name}-${id}-${w}x${h}${pages.length > 1 ? '-page-' + String(i + 1).padStart(2, '0') : ''}.${png ? 'png' : 'jpg'}`, data: await api.bytes(c, 'image/' + type.value, 0.92) });
        }
      }
      if (files.length === 1) api.downloadBlob(new Blob([files[0].data], { type: 'image/' + type.value }), files[0].name);
      else api.downloadBlob(api.buildZip(files), name + '-social.zip');
      status.textContent = 'Saved ' + files.length + (files.length === 1 ? ' picture.' : ' pictures in one zip file.');
    } catch (err) { status.textContent = 'Could not save: ' + ((err && err.message) || err); }
    go.disabled = false;
  }
  [how, which, type].forEach(i => i.addEventListener('change', show));
  $('magSocialBtn').addEventListener('click', async () => { await api.loadFonts(); status.textContent = ''; S.d.showModal(); show(); });
  return { SIZES };
};
