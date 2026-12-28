/* The scene engine for MosaicScope Studio. It holds scenes by film style, mixes casts by kind of character,
   makes a movie in one click, talks to an AI of your choosing by copy and paste or your own address, and writes
   out paragraph-to-scene pairs that can train a model. The scenes are original: no film's lines or names. */
window.StudioEngine = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets;
  const L = (s) => s.split('|'), LETTER = { W: 'Woman', M: 'Man', C: 'Child', E: 'Elder', S: 'Strong', X: 'Monster', A: 'Alien' };
  // The written scenes, each under the style of film it belongs to
  const BOOK = [], GENRES = []; let head = null;
  window.StudioScenes.trim().split('\n').forEach((line) => {
    if (line[0] === '@') { const [name, places, light, mood, acts] = line.slice(1).split('|'); head = { name, places: places.split(','), light, mood, acts: acts.split(',') }; GENRES.push(name); return; }
    const [title, place, who, a, b] = line.split('|'); BOOK.push({ head, title, place: head.places[+place], who, lines: [a, b] });
  });
  const COUNT = BOOK.length;
  const pick = (list, r) => list[Math.floor(r * list.length) % list.length];
  function scene(i) {
    i = ((i % COUNT) + COUNT) % COUNT;
    const s = BOOK[i], h = s.head;
    return {
      title: s.title, genre: h.name, place: s.place, light: h.light, mood: h.mood, lines: s.lines.slice(),
      people: s.who.split('').map((c, n) => ({ kind: LETTER[c], body: '', act: h.acts[(i + n) % h.acts.length], face: (i + n * 11) % 30 })),
      hits: '', cam: i % 3 === 0 ? 'Handheld' : 'Steady', shape: 'Keep my photo', music: h.mood === 'Happy' ? 'Happy' : h.name === 'Horror' || h.name === 'Noir' ? 'Spooky' : 'Chill'
    };
  }
  const CASTS = { 'Actors': ['Woman', 'Man', 'Elder'], 'Aliens': ['Alien'], 'Monsters': ['Monster'], 'Heroes': ['Strong', 'Woman', 'Man'], 'Elegant': ['Elegant'], 'Punks': ['Punk'], 'Fairy folk': ['Elf'], 'Cartoons': ['Cartoon'], 'Family': ['Woman', 'Man', 'Child', 'Elder'], 'Everyone mixed': ['Woman', 'Man', 'Elder', 'Strong', 'Elegant', 'Punk', 'Elf', 'Cartoon', 'Monster', 'Alien'] };
  function random(o) {
    const some = BOOK.map((s, i) => i).filter(i => !o.genre || BOOK[i].head.name === o.genre), n = o.index >= 0 ? o.index : pick(some, Math.random()), s = scene(n);
    if (o.cast) { const kinds = CASTS[o.cast], bodies = Object.keys(window.StudioBody.TYPES); s.people = s.people.map((p) => ({ ...p, kind: pick(kinds, Math.random()), face: Math.floor(Math.random() * 30), body: Math.random() < 0.6 ? pick(bodies, Math.random()) : '' })); }
    return s;
  }
  const paragraph = (s) => `${s.people.map(p => 'a ' + p.kind.toLowerCase()).join(' and ')} in the ${s.place.toLowerCase()}, ${s.light.toLowerCase()}, ${s.mood.toLowerCase()} ${s.genre.toLowerCase()} scene${s.cam === 'Handheld' ? ', handheld' : ''}. ${s.lines.map(l => '"' + l + '"').join(' ')}`;
  // Paragraph and finished plan, one pair a line: the shape most fine-tuning tools take
  function dataset() {
    return BOOK.map((b, i) => { const s = scene(i); return JSON.stringify({ messages: [{ role: 'user', content: paragraph(s) }, { role: 'assistant', content: JSON.stringify(s) }] }); }).join('\n');
  }

  /* ---------------------------------------------------------------- ANY AI */
  const PROMPT = (idea) => `Write one short film scene as JSON only, no other text.\nIdea: ${idea || 'surprise me'}\nFields: title; place (one of ${Object.keys(api.places).join(', ')}); light (${Object.keys(api.lights).join(', ')}); mood (Happy, Angry, Sad, Surprised, Smug, Calm); cam (Steady or Handheld); shape (Wide, Tall or Square); music (Chill, Happy, Spooky, None); people (1 to 4 of {kind: ${Object.keys(api.kinds).join(', ')}; act: chat, idle, walk, run, dance, punch, jump, wave, cheer, sneak}); lines (spoken lines, taking turns).`;
  // Whatever comes back is checked field by field; anything unknown gets a safe value
  function clean(text) {
    const m = /\{[\s\S]*\}/.exec(text); if (!m) throw new Error('There is no scene in that answer.');
    const o = JSON.parse(m[0]), one = (v, list, d) => (list.includes(v) ? v : d), str = (v, n) => String(v || '').slice(0, n);
    const people = (Array.isArray(o.people) ? o.people : []).slice(0, 4).map((p, i) => ({ kind: one(p && p.kind, Object.keys(api.kinds), i % 2 ? 'Man' : 'Woman'), act: one(p && p.act, L('chat|idle|walk|run|dance|punch|jump|wave|cheer|sneak'), 'chat'), body: '', face: i * 9 }));
    return { title: str(o.title, 40), place: one(o.place, Object.keys(api.places), 'Living room'), light: one(o.light, Object.keys(api.lights), 'Day'), mood: one(o.mood, L('Happy|Angry|Sad|Surprised|Smug|Calm'), 'Calm'), cam: one(o.cam, ['Steady', 'Handheld'], 'Steady'), shape: one(o.shape, ['Wide', 'Tall', 'Square'], 'Keep my photo'), music: one(o.music, L('Chill|Happy|Spooky|None'), 'Chill'), people: people.length ? people : [{ kind: 'Woman', act: 'chat', body: '', face: 0 }], lines: (Array.isArray(o.lines) ? o.lines : []).slice(0, 8).map(x => str(x, 140)).filter(Boolean), hits: '' };
  }

  /* ---------------------------------------------------------------- ONE CLICK */
  let busy = false;
  async function movie(plan, opt) {
    if (busy || !api.ready()) return; busy = true;
    try {
      await api.make(plan);
      for (let i = 0; i < (opt.props || 0); i++) api.addProp(window.StudioCatalog.nameOf(Math.floor(Math.random() * window.StudioCatalog.COUNT)), i);
      if (opt.render) { api.toast('Rendering in 4K. This can take a few minutes.'); api.toast(await api.render4k()); }
    } finally { busy = false; }
  }

  /* ---------------------------------------------------------------- THE BOX */
  const box = dialog('engineDialog', 'Movie engine'), status = el('p', 'hint'); status.setAttribute('role', 'status');
  const select = (label, list) => { const l = el('label', 'fld', label), s = el('select', 'field'); list.forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.append(o); }); l.append(s); return [l, s]; };
  const [gl, genre] = select('Kind of film', [['', 'Any'], ...GENRES.map(g => [g, g])]), [cl, cast] = select('Who is in it', [['', 'As the scene says'], ...Object.keys(CASTS).map(c => [c, c])]), [pl, props] = select('Random props', [[0, 'None'], [3, '3'], [8, '8'], [15, '15']]);
  const go = (render) => { box.d.close(); movie(random({ genre: genre.value, cast: cast.value }), { props: +props.value, render }); };
  const idea = el('textarea', 'field'), reply = el('textarea', 'field'), url = el('input', 'field');
  idea.rows = 2; idea.placeholder = 'Your idea, for example: a robot chef quits'; idea.setAttribute('aria-label', 'Your idea'); reply.rows = 3; reply.placeholder = 'Paste the AI answer here'; reply.setAttribute('aria-label', 'AI answer'); url.placeholder = 'http://localhost:8000/scene'; url.setAttribute('aria-label', 'Your own AI address');
  const use = (text) => { try { const s = clean(text); box.d.close(); movie(s, {}); } catch (e) { status.textContent = e.message; } };
  async function ask() {
    status.textContent = 'Asking your AI…';
    try { const r = await fetch(url.value, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: PROMPT(idea.value) }) }); if (!r.ok) throw new Error('It answered ' + r.status); use(await r.text()); } catch (e) { status.textContent = 'That did not work: ' + e.message; }
  }
  const grid = el('div', 'grid2'); grid.append(gl, cl, pl);
  const ai = el('details', 'sec'), sum = el('summary'), body = el('div', 'sec-body stack'); sum.append(el('h3', '', 'Use an AI, or train your own')); ai.append(sum, body);
  body.append(idea, button('Copy a prompt for any AI', () => navigator.clipboard.writeText(PROMPT(idea.value)).then(() => { status.textContent = 'Copied. Paste it into your AI, then paste its answer below.'; }, () => { reply.value = PROMPT(idea.value); status.textContent = 'Copy the text from the box below.'; }), 'btn block'), reply, button('Make this scene', () => use(reply.value), 'btn block'),
    el('p', 'hint', 'Or your own AI server. It receives {"prompt": …} and answers with the scene. Your idea is sent to that address.'), url, button('Ask my server', ask, 'btn block'),
    button('Download ' + COUNT + ' training pairs', () => api.download(new Blob([dataset()], { type: 'application/jsonl' }), 'mosaicscope-scenes.jsonl'), 'btn block'));
  box.body.append(grid, button('Make my movie and render 4K', () => go(true), 'btn primary block'), button('Make it, let me look first', () => go(false), 'btn block'), el('p', 'hint', COUNT + ' written scenes in ' + GENRES.length + ' film styles. No two share a title or a line.'), ai, status);
  const open = () => { if (!box.d.open) box.d.showModal(); };
  document.getElementById('panel3D').prepend(button('One-click movie', open, 'btn primary block'));
  return { open, scene, random, clean, dataset, movie, COUNT, GENRES, CASTS };
};
