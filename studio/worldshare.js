/* World builder and sharing for MosaicScope Studio.
   World builder: time of day moves the sun and its colour, and whole groups of things can be scattered at once.
   Sharing: a plain page cannot post to anyone's account, so it sets the picture to the right shape and hands the
   saved video to the phone's share menu, or saves it and opens that site's upload page. */
window.StudioWorldShare = function (api) {
  'use strict';
  const { el, button } = window.StudioPresets, $ = (id) => document.getElementById(id), state = api.state;
  const section = (id, title) => { const sec = el('details', 'sec'), sum = el('summary'), body = el('div', 'sec-body stack'); sec.id = id; sum.append(el('h3', '', title)); sec.append(sum, body); $('faceSec').before(sec); return body; };
  const slider = (label, lo, hi, v, fn) => { const d = el('div'), l = el('label', '', label), s = el('input', 'slider'); s.type = 'range'; s.min = lo; s.max = hi; s.value = v; s.setAttribute('aria-label', label); s.addEventListener('input', () => fn(+s.value)); d.append(l, s); return { d, s, l }; };

  /* ---------------------------------------------------------------- WORLD */
  function daytime(h) {
    const day = Math.sin((h - 6) / 12 * Math.PI), low = day < 0.35;
    state.light3.az = (h - 12) * 12; state.light3.el = Math.max(8, day * 70);
    if (day <= 0) api.setLight('night', 0.7, '#9fb8ff');
    else if (low) api.setLight('sunset', 1.1 + day * 2, h < 12 ? '#ffc890' : '#ff9a55');
    else api.setLight('sky', 1.6 + day, '#fff4e0');
    api.redraw();
  }
  const GROUPS = { Forest: ['Tree', 'Tree', 'Tree', 'Rock', 'Mushroom'], Village: ['Fence', 'Cart', 'Well', 'Barrel', 'Sign', 'Lantern', 'Tent'], 'Castle yard': ['Banner', 'Weapon rack', 'Barrel', 'Crate', 'Armour stand', 'Pillar', 'Anvil'], Graveyard: ['Tombstone', 'Tombstone', 'Tombstone', 'Skull', 'Gate', 'Tree'], 'Treasure hall': ['Treasure chest', 'Candelabra', 'Goblet', 'Crown', 'Statue', 'Vase'], Workshop: ['Machine', 'Robot', 'Wheel', 'Anvil', 'Shelf', 'Crate'], 'Crystal cave': ['Crystal', 'Crystal', 'Rock', 'Lantern'], Market: ['Table', 'Basket', 'Sack', 'Jar', 'Bottle', 'Cart'] };
  let many = 10, spread = 4, batches = [];
  function scatter(group) {
    if (!api.ready()) return 0;
    const C = window.StudioCatalog, made = [], finish = Math.floor(Math.random() * 10);
    for (let i = 0; i < many; i++) {
      const kind = C.KINDS.indexOf(GROUPS[group][i % GROUPS[group].length]), a = Math.PI * (0.03 + 0.94 * (i + Math.random() * 0.7) / many), r = spread * (0.55 + 0.45 * Math.random());
      // Trees, rocks and mushrooms keep natural colours
      const f = /Tree|Mushroom|Rock/.test(C.KINDS[kind]) ? 5 : finish;
      const e = api.set().place(C.nameOf(kind * 100 + f * 10 + Math.floor(Math.random() * 10)), { x: Math.cos(a) * r * 1.2, z: -Math.sin(a) * r + 0.5, turn: Math.random() * 360, size: 0.8 + Math.random() * 0.4 });
      if (e) made.push(e);
    }
    batches.push(made);
    return made.length;
  }
  function takeBack() { const last = batches.pop(); if (!last) { api.showToast('Nothing to take back.'); return; } last.forEach(e => api.drop(e)); api.redraw(); api.commit(); }
  const world = section('builderSec', 'World builder');
  const clock = slider('Time of day: 12:00', 0, 24, 12, (h) => { clock.l.textContent = 'Time of day: ' + h + ':00'; daytime(h); });
  const groups = el('div', 'chips'); Object.keys(GROUPS).forEach(n => groups.append(button(n, () => scatter(n))));
  world.append(clock.d, slider('How many things', 3, 30, many, (v) => { many = v; }).d, slider('How far out', 2, 8, spread, (v) => { spread = v; }).d, el('p', 'hint', 'Add a whole group around your scene:'), groups,
    button('Surprise me with a whole world', () => { if (!api.ready()) return; const names = Object.keys(api.set().WORLDS); api.set().world(names[Math.floor(Math.random() * names.length)], true); const g = Object.keys(GROUPS); scatter(g[Math.floor(Math.random() * g.length)]); const h = 7 + Math.floor(Math.random() * 14); clock.s.value = h; clock.l.textContent = 'Time of day: ' + h + ':00'; daytime(h); }, 'btn primary block'),
    button('Take back the last group', takeBack, 'btn block'));

  /* ---------------------------------------------------------------- SHARE */
  const SITES = [['YouTube', 'https://www.youtube.com/upload', 1920, 1080], ['YouTube Shorts', 'https://www.youtube.com/upload', 1080, 1920], ['Instagram Reels', 'https://www.instagram.com/', 1080, 1920], ['Instagram post', 'https://www.instagram.com/', 1080, 1350], ['TikTok', 'https://www.tiktok.com/upload', 1080, 1920], ['Facebook', 'https://www.facebook.com/', 1920, 1080], ['X', 'https://x.com/compose/post', 1920, 1080], ['Reddit', 'https://www.reddit.com/submit', 1920, 1080], ['LinkedIn', 'https://www.linkedin.com/feed/', 1080, 1080]];
  const share = section('shareSec', 'Share your video'), pick = el('select', 'field'), info = el('p', 'hint');
  pick.setAttribute('aria-label', 'Where to share'); SITES.forEach(([n], i) => { const o = el('option', '', n); o.value = i; pick.append(o); });
  const tell = () => { const v = api.lastVideo(), [, , w, h] = SITES[+pick.value]; info.textContent = 'Best shape: ' + w + ' × ' + h + '. ' + (v ? 'Ready to send: ' + v.name : 'Save your movie first (Animate, then save the video).'); };
  pick.addEventListener('change', tell);
  // A plain backdrop of the right shape takes the place of the photo, so the movie comes out that shape
  function shape() {
    const [, , w, h] = SITES[+pick.value], c = el('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b3550'); g.addColorStop(1, '#12141c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    c.toBlob(b => { const list = new DataTransfer(); list.items.add(new File([b], 'backdrop-' + w + 'x' + h + '.png', { type: 'image/png' })); const input = $('fileInputImage'); input.files = list.files; input.dispatchEvent(new Event('change', { bubbles: true })); });
  }
  async function send() {
    const v = api.lastVideo(), [name, url] = SITES[+pick.value];
    if (!v) { tell(); api.showToast('Save your movie first.'); return; }
    const file = new File([v.blob], v.name, { type: v.blob.type });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: v.name }); return; } catch (err) { if (err.name === 'AbortError') return; } }
    window.open(url, '_blank', 'noopener'); api.download(v.blob, v.name); api.showToast('Video saved. Add it on the ' + name + ' page that just opened.');
  }
  share.append(pick, info, button('Use this shape (replaces the photo with a plain backdrop)', shape, 'btn block'), button('Send my video', send, 'btn primary block'), el('p', 'hint', 'You sign in and press post on the site yourself. Nothing is uploaded from here.'));
  $('shareSec').addEventListener('toggle', tell);
  return { daytime, scatter, takeBack, shape, send, pick, GROUPS };
};
