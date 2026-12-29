/* Character studio: one place to make someone, set up their portrait, and put them where you need them. */
window.StudioPortraits = function (api) {
  const { el, button, dialog } = window.StudioPresets;
  const box = dialog('portraitDialog', 'Character studio'), status = el('p', 'hint'), view = el('img'), who = el('select', 'field'); status.setAttribute('role', 'status');
  view.alt = 'Portrait of the character'; view.style.cssText = 'width:min(360px,100%);aspect-ratio:1;border-radius:12px;display:block;margin:0 auto';
  who.setAttribute('aria-label', 'Which character');
  const say = (t) => { status.textContent = t; };
  const LOOKS = { 'Studio grey': { back: '#56606c' }, 'Magazine white': { back: '#f2f0ec', zoom: 1.1 }, 'Midnight': { back: '#0d1026', turn: 30 }, 'Sunset': { back: '#c9603a', turn: -25 }, 'Passport': { back: '#e8eef5', turn: 0, zoom: 1.15, height: 0 }, 'Hero shot': { back: '#14141a', height: -0.9, turn: 22 }, 'Candid': { back: '#3f5a45', turn: -40, zoom: 0.9 }, 'Close up': { back: '#2b2b30', zoom: 1.7 } };
  const SET = { back: '#56606c', turn: 12, height: 0, zoom: 1 };
  const people = () => api.state.objs3D.filter(e => e.head && !e.hide);
  const current = () => people().find(e => e.id === who.value) || people()[0];
  let inputs = {};
  function draw() {
    const e = current(); if (!e) { view.removeAttribute('src'); say('No one yet. Press one of the "New" buttons.'); return; }
    view.src = api.faces().portrait(e, 640, SET);
  }
  function fill() { const list = people(); who.textContent = ''; list.forEach(e => { const o = el('option', '', e.name); o.value = e.id; who.append(o); }); if (list.some(e => e.id === api.state.sel3D)) who.value = api.state.sel3D; draw(); }
  function control(label, key, lo, hi, step) {
    const w = el('label', 'fld', label), i = el('input'); i.type = key === 'back' ? 'color' : 'range'; if (key !== 'back') Object.assign(i, { min: lo, max: hi, step }); i.value = SET[key]; i.setAttribute('aria-label', label);
    i.addEventListener('input', () => { SET[key] = key === 'back' ? i.value : +i.value; draw(); }); inputs[key] = i; w.append(i); return w;
  }
  const grid = (...k) => { const g = el('div', 'grid2'); g.append(...k); return g; };
  const added = (kind) => { api.tool('three'); api.addHead(kind); setTimeout(() => { fill(); const last = people().pop(); if (last) { who.value = last.id; api.state.sel3D = last.id; draw(); } say('Added ' + kind.toLowerCase() + '.'); }, 400); };
  const need = (fn) => () => { const e = current(); if (!e) return say('Make a character first.'); api.state.sel3D = e.id; fn(e); };
  const news = el('div', 'chips'); ['Woman', 'Man', 'Child', 'Elder', 'Hero', 'Alien', 'Goofy'].forEach(k => news.append(button('New ' + k.toLowerCase(), () => added(k), 'btn small')));
  const looks = el('div', 'chips'); Object.entries(LOOKS).forEach(([name, o]) => looks.append(button(name, () => { Object.assign(SET, { back: '#56606c', turn: 12, height: 0, zoom: 1 }, o); Object.entries(inputs).forEach(([k, i]) => { i.value = SET[k]; }); draw(); }, 'btn small')));
  const more = el('details', 'sec'), sum = el('summary'), body = el('div', 'sec-body stack'); sum.append(el('h3', '', 'Fine tune the portrait'));
  body.append(control('Background', 'back'), control('Turn the camera', 'turn', -80, 80, 1), control('Camera height', 'height', -2, 2, 0.05), control('Zoom', 'zoom', 0.6, 2.2, 0.05)); more.append(sum, body);
  const hands = el('div', 'grid2');
  [['L', 'Left hand'], ['R', 'Right hand']].forEach(([side, label]) => { const w = el('label', 'fld', label), s = el('select', 'field'); ['Moves by itself', ...Object.keys(window.StudioBody.HANDS)].forEach(n => { const o = el('option', '', n); o.value = n; s.append(o); }); s.setAttribute('aria-label', label);
    s.addEventListener('change', () => { const e = current(); if (!e || !e.bodyRig) return say('This one is a head only. Characters from a movie scene have hands.'); e.bodyRig.B['hand' + side] = e.body['hand' + side] = s.value; window.StudioBody.update(e.bodyRig, true); api.redraw(); say(label + ': ' + s.value.toLowerCase() + '.'); }); w.append(s); hands.append(w); });
  const windy = el('label', 'fld', 'Wind on clothes'), wind = el('select', 'field'); [['0', 'Still air'], ['0.25', 'Light breeze'], ['0.6', 'Windy'], ['1', 'Storm']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; wind.append(o); }); wind.setAttribute('aria-label', 'Wind on clothes');
  wind.addEventListener('change', () => { window.StudioWind = +wind.value; say(wind.value === '0' ? 'Still air.' : 'Wind set. Press play on the timeline to see it move.'); }); windy.append(wind);
  who.addEventListener('change', () => { api.state.sel3D = who.value; draw(); });
  box.body.append(news, who, view, looks, more, hands, windy,
    grid(button('Change the face', need(e => { box.d.close(); api.faces().open(e); }), 'btn block'), button('Shape the face by hand', need(() => { box.d.close(); api.tool('three'); document.getElementById('btnPull').click(); }), 'btn block')),
    el('h4', '', 'Put them in'),
    grid(button('My show', need(e => say(api.show.hire())), 'btn block'), button('The video', need(async (e) => { const blob = await (await fetch(view.src)).blob(); api.editor.open(); await api.editor.add([new File([blob], e.name + '.jpg', { type: 'image/jpeg' })]); box.d.close(); }), 'btn block'),
      button('The photo', need(async (e) => { await api.open(new File([await (await fetch(view.src)).blob()], e.name + '.jpg', { type: 'image/jpeg' })); box.d.close(); }), 'btn block'), button('Save portrait', need(e => api.download(view.src, e.name.replace(/[^\w -]/g, '') + ' portrait.jpg')), 'btn block')),
    status);
  return { faces: api.faces, open: () => { say(''); if (!box.d.open) box.d.showModal(); fill(); } };
};
