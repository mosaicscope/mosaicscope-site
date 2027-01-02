/* The two shelves in the magazine panel: word art, and clip art with shapes. Press one to put it on the page. */
window.StudioMagazineShelves = function (api) {
  'use strict';
  const { ART, el, btn, $, color, loadFont, item, addItem, done, H, page, toast, on } = api;
  const search = (label, hint) => { const i = el('input', 'field'); i.type = 'search'; i.placeholder = hint; i.setAttribute('aria-label', label); return i; };

  /* ---------------- word art */
  const words = el('input', 'field'), find = search('Search word art', 'Search: neon, truck, zine…'), grid = el('div', 'thumbs mag-thumbs wa-thumbs'), count = el('p', 'hint');
  words.maxLength = 60; words.placeholder = 'Your words'; words.setAttribute('aria-label', 'Word art words'); count.setAttribute('role', 'status');
  $('magWordArt').append(el('p', 'hint', 'Type your words, then press a style. With words on the page picked, the style goes onto them.'), words, find, count, grid);
  const said = () => words.value.trim() || 'Big News';
  function use(s) {
    const it = item();
    if (it && it.type === 'text') { it.wa = s.name; page().edited = true; done(); return; }
    addItem({ type: 'text', text: said(), font: 'head', size: 18, lead: 1.05, x: 8, w: 84, fit: true, color: 'auto', wa: s.name });
    toast(s.name + ' added. Drag it where you want it.');
  }
  function picture(c, s) {
    const x = c.getContext('2d'), W = c.width, size = 18;
    x.clearRect(0, 0, W, c.height);
    x.fillStyle = color('paper'); x.fillRect(0, 0, W, c.height);
    ART.drawWordArt(x, s.name, { x: 8, w: 84, y: 0, color: 'auto' }, [{ t: said().slice(0, 14), size, y: 33 }], W / 100, color);
  }
  let many = 12, run = 0;
  const more = btn('Show more styles', () => { many += 12; words_(); }, 'btn small');
  $('magWordArt').append(more);
  function words_() {
    const q = find.value.trim().toLowerCase(), list = ART.WORDART.filter(s => !q || (s.name + ' ' + s.words + ' ' + s.paint + ' ' + s.bend + ' ' + s.font).toLowerCase().includes(q)), mine = ++run;
    grid.textContent = '';
    count.textContent = list.length ? Math.min(many, list.length) + ' of ' + list.length + ' styles' : 'No style has that word. Try neon, film or kids.';
    more.classList.toggle('hidden', list.length <= many);
    list.slice(0, many).forEach(s => {
      const b = btn('', () => use(s), 'mag-layout', s.name + ' word art'), c = el('canvas');
      c.width = 200; c.height = 96; b.append(c, el('span', '', s.name)); grid.append(b);
      loadFont(s.font).then(() => { if (mine === run && on()) picture(c, s); });
    });
  }
  find.addEventListener('input', () => { many = 12; words_(); });
  words.addEventListener('input', () => { clearTimeout(words.t); words.t = setTimeout(words_, 200); });

  /* ---------------- clip art and shapes */
  const find2 = search('Search overlays and clip art', 'Search: frame, tape, glow, coffee…'), kind = el('select', 'field'), grid2 = el('div', 'clip-grid'), count2 = el('p', 'hint');
  kind.setAttribute('aria-label', 'Kind of clip art'); count2.setAttribute('role', 'status');
  [['', 'Every kind'], ...ART.groups().map(g => [g, g]), ['Shapes', 'Shapes']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; kind.append(o); });
  $('magClip').append(find2, kind, count2, grid2);
  const nice = (k) => k[0].toUpperCase() + k.slice(1);
  const ALL = [...Object.entries(ART.CLIP).map(([name, a]) => ({ name, group: a.group, words: a.words, clip: true })), ...Object.keys(ART.SHAPES).map(k => ({ name: k, group: 'Shapes', words: 'shape', clip: false }))];
  function put(a) {
    const size = 30, base = { type: 'shape', x: 35, y: H() * 0.38, w: size, h: size, color: 'accent' };
    // Frames, corners and light are made to sit over the whole page
    const whole = ['Frames', 'Corners', 'Light and glow'].includes(a.group) ? { x: 0, y: 0, w: 100, h: H() } : {};
    addItem(a.clip ? { ...base, ...whole, kind: 'clip', art: a.name } : { ...base, kind: a.name });
  }
  function clips() {
    const q = find2.value.trim().toLowerCase(), list = ALL.filter(a => (!kind.value || a.group === kind.value) && (!q || (a.name + ' ' + a.words + ' ' + a.group).toLowerCase().includes(q)));
    grid2.textContent = '';
    count2.textContent = list.length ? list.length + (list.length === 1 ? ' drawing' : ' drawings') : 'Nothing has that word. Try food, rain or party.';
    list.forEach(a => {
      const b = btn('', () => put(a), 'clip-btn', a.clip ? a.name : nice(a.name) + ' shape'), c = el('canvas');
      c.width = c.height = 64; b.title = a.clip ? a.name : nice(a.name);
      const x = c.getContext('2d');
      x.fillStyle = '#f4f1ea';
      if (a.clip) ART.drawClip(x, a.name, 5, 5, 54, 54, '#f4f1ea'); else x.fill(ART.placed(ART.SHAPES[a.name], 5, 5, 54, 54), 'evenodd');
      b.append(c); grid2.append(b);
    });
  }
  find2.addEventListener('input', clips); kind.addEventListener('change', clips);
  // Drawn when opened, so a closed shelf costs nothing
  $('magWordSec').addEventListener('toggle', () => { if ($('magWordSec').open) words_(); });
  $('magClipSec').addEventListener('toggle', () => { if ($('magClipSec').open && !grid2.childElementCount) clips(); });
};
