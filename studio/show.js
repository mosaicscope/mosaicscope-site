/* Your show: keep the same characters from one episode to the next. The cast are your saved characters;
   an episode is a scene plan. Everything is kept in this browser, and can be saved as a file. */
window.StudioShow = function (api) {
  const { el, button, dialog } = window.StudioPresets;
  const KEY = 'studioShow', blank = () => ({ name: 'My show', cast: [], episodes: [] });
  let show = blank(); try { show = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* a fresh one */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(show)); return true; } catch (e) { say('This browser is out of room. Save the show to a file and remove an old cast member.'); return false; } };
  const box = dialog('showDialog', 'My show'), status = el('p', 'hint'), body = el('div', 'stack'); status.setAttribute('role', 'status');
  const say = (t) => { status.textContent = t; return t; };
  const people = () => api.state.objs3D.filter(e => e.head && !e.hide);
  // keep whoever is selected, or everyone on screen
  function hire() {
    const on = people(), chosen = on.find(e => e.id === api.state.sel3D), list = chosen ? [chosen] : on;
    if (!list.length) return say('Put a character in the 3D scene first: press "Add a character".');
    let n = 0; list.forEach(e => { if (show.cast.some(c => c.name === e.name)) return; show.cast.push(api.faces().pack(e)); n++; });
    keep(); draw(); return say(n ? n + ' added to the cast.' : 'They are already in the cast.');
  }
  // the cast take the parts in the scene, in order
  async function play(plan) {
    api.tool('three'); await api.movie(plan); const on = people();
    show.cast.slice(0, on.length).forEach((c, i) => api.faces().use(c, on[i]));
    api.render(); return on.length;
  }
  async function episode(about) {
    const plan = api.scene(about), n = show.episodes.length + 1;
    show.episodes.push({ title: 'Episode ' + n + ': ' + plan.title, plan }); keep(); draw(); box.d.close();
    await play(plan);
    return 'Made episode ' + n + ', "' + plan.title + '"' + (show.cast.length ? ', starring ' + show.cast.slice(0, plan.people.length).map(c => c.name).join(' and ') : '') + '.';
  }
  function draw() {
    body.textContent = '';
    const title = el('input', 'field'); title.value = show.name; title.setAttribute('aria-label', 'Name of the show'); title.addEventListener('change', () => { show.name = title.value.slice(0, 60) || 'My show'; keep(); });
    body.append(title, el('h4', '', 'Cast (' + show.cast.length + ')'));
    show.cast.forEach((c, i) => { const r = el('div', 'grid2'), who = el('div', '', c.name); if (c.pic) { const im = el('img'); im.src = c.pic; im.alt = ''; im.width = 44; im.style.verticalAlign = 'middle'; who.prepend(im); } r.append(who, button('Take out', () => { show.cast.splice(i, 1); keep(); draw(); }, 'btn block')); body.append(r); });
    body.append(button('Add the character on screen to the cast', hire, 'btn block'), el('h4', '', 'Episodes (' + show.episodes.length + ')'));
    show.episodes.forEach((ep, i) => { const r = el('div', 'grid2'); r.append(button(ep.title, () => { box.d.close(); play(ep.plan).catch(e => say(e.message)); }, 'btn block'), button('Remove', () => { show.episodes.splice(i, 1); keep(); draw(); }, 'btn block')); body.append(r); });
    body.append(button('Make the next episode', () => episode().catch(e => say(e.message)), 'btn primary block'),
      button('Save the show to a file', () => api.download(new Blob([JSON.stringify({ mosaicShow: 1, ...show })], { type: 'application/json' }), show.name.replace(/[^\w -]/g, '') + '.show.json'), 'btn block'));
  }
  function load(data) {
    if (!data || !data.mosaicShow || !Array.isArray(data.cast) || !Array.isArray(data.episodes)) return null;
    show = { name: String(data.name || 'My show').slice(0, 60), cast: data.cast.filter(c => c && c.head && Array.isArray(c.parts)), episodes: data.episodes.filter(e => e && e.plan && Array.isArray(e.plan.people)) };
    keep(); draw(); return 'Opened the show "' + show.name + '": ' + show.cast.length + ' cast, ' + show.episodes.length + ' episodes.';
  }
  box.body.append(body, status);
  const open = () => { draw(); if (!box.d.open) box.d.showModal(); };
  const host = document.getElementById('panel3D'); if (host) { const b = button('My show', open, 'btn block'); const more = [...host.querySelectorAll('summary')].find(s => s.textContent === 'More tools'); if (more) more.parentElement.querySelector('.grid2').append(b); else host.prepend(b); }
  return { add: (n) => { api.tool('three'); api.addHead(n); }, open, hire, episode, load, get: () => show };
};
