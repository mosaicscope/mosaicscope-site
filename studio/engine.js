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
    if (!line.trim()) return;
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
  // Everything an AI needs to know about what this studio can put in a scene
  const ACTS = 'chat|idle|walk|run|dance|punch|jump|wave|cheer|sneak', MOODS = 'Happy|Angry|Sad|Surprised|Smug|Calm';
  const names = (o) => (Array.isArray(o) ? o : Object.keys(o));
  const list = (o) => names(o).join(', ');
  const PROMPT = (idea) => `You are directing a short 3D film in a studio with a fixed library. Reply with ONE JSON object and nothing else.

IDEA: ${idea || 'surprise me'}

CHARACTERS (1 to 4 people)
kind: ${list(api.kinds)}
face: a number 1 to 30, a different looking person of that kind
body: ${list(window.StudioBody.TYPES)} (or leave empty)
act: ${list(L(ACTS))}
Children are never hurt and cars always stop before them.

WORLD
place: ${list(api.places)}
light: ${list(api.lights)}
mood: ${list(L(MOODS))}
cam: Steady, Handheld
shape: Wide, Tall, Square
music: Chill, Happy, Spooky, None

PROPS (0 to 8, written as "Finish Shape")
finish: ${list(window.StudioCatalog.FINISH.map(f => f[0]))}
shape: ${list(window.StudioCatalog.KINDS)}

CARS (0 or 1)
style: ${list(window.cars.STYLES)}
action: park, drive, crash
ground (for drive): ${list(window.cars.GROUND)}
wheels (for drive): ${list(window.cars.DRIVES)}
speed: km/h, 10 to 160 (for crash)
headlights: true or false

TEXTURES (0 to 4, optional)
target: car, person, props, world, ground
pattern: ${window.textures ? window.textures.names.join(', ') : ''}

VIDEO EDIT (optional; used when the person adds their own clips)
shape: ${window.editor ? window.editor.SHAPES.join(', ') : ''}
style: ${window.editor ? window.editor.STYLES.join(', ') : ''}
colour: Auto, ${window.editor ? window.editor.COLOURS.join(', ') : ''}
join: Auto, ${window.editor ? window.editor.JOINS.join(', ') : ''}
length: seconds, 3 to 600
pace: seconds per shot, 0 to let the studio choose
speed: Auto, 0.5, 1, 1.5, 2
order: Auto, As filmed, Best first
bright, contrast: 50 to 150. saturation: 0 to 200. music, volume: 0 to 100
captions: true or false. title, ending: words on screen

SHAPE OF THE ANSWER
{"title":"","place":"","light":"","mood":"","cam":"","shape":"","music":"","people":[{"kind":"","face":1,"body":"","act":""}],"lines":["spoken line, taking turns"],"props":["Oak Chair"],"cars":[{"style":"","action":"","ground":"","wheels":"","speed":60,"headlights":false}],"textures":[{"target":"ground","pattern":"Sand"}],"edit":{"style":"Cinematic","length":30}}`;
  // "Oak Chair" or just "chair" becomes a prop the library has
  function propName(text) {
    const C = window.StudioCatalog, t = String(text).toLowerCase(), k = C.KINDS.findIndex(x => t.includes(x.toLowerCase())); if (k < 0) return null;
    const f = C.FINISH.findIndex(x => t.includes(x[0].toLowerCase()));
    return C.nameOf(k * 100 + Math.max(0, f) * 10 + Math.floor(Math.random() * 10));
  }
  function carSpec(c) {
    const styles = window.cars.STYLES, at = styles.findIndex(x => x.toLowerCase() === String(c.style).toLowerCase());
    return { model: Math.max(0, at) * 20 + Math.floor(Math.random() * 20), action: ['park', 'drive', 'crash'].includes(c.action) ? c.action : 'park', ground: window.cars.GROUND[c.ground] ? c.ground : 'Dirt', wheels: window.cars.DRIVES[c.wheels] ? c.wheels : 'Rear wheels', speed: Math.max(10, Math.min(160, +c.speed || 60)), lights: !!c.headlights };
  }
  // The quick way: the keywords in your own words, no AI needed
  function fromWords(text) {
    const s = api.read(text), t = text.toLowerCase().replace(/[“"][^“”"]*[”"]/g, ' '), C = window.StudioCatalog;
    s.props = C.KINDS.filter(k => new RegExp('\\b' + k.toLowerCase() + 's?\\b').test(t)).slice(0, 8).map(propName);
    const style = window.cars.STYLES.find(x => t.includes(x.toLowerCase())) || (/\btruck\b/.test(t) ? 'Pickup' : /\bjeep\b|4x4|4wd/.test(t) ? 'SUV' : /\bcars?\b|driv|crash|drift/.test(t) ? 'Sedan' : '');
    const ground = Object.keys(window.cars.GROUND).find(g => t.includes(g.toLowerCase()));
    s.cars = style ? [carSpec({ style, action: /crash|smash|wreck/.test(t) ? 'crash' : /driv|race|drift|speed|off.?road/.test(t) || ground ? 'drive' : 'park', ground, wheels: /4wd|4x4|all.?wheel|four.?wheel/.test(t) ? 'All four (4WD)' : /front.?wheel|fwd/.test(t) ? 'Front wheels' : 'Rear wheels', headlights: /night|dark|headlight/.test(t) })] : [];
    return s;
  }
  // Whatever comes back is checked field by field; anything unknown gets a safe value
  function clean(text) {
    const m = /\{[\s\S]*\}/.exec(text); if (!m) throw new Error('There is no scene in that answer.');
    const o = JSON.parse(m[0]), one = (v, list, d) => (list.includes(v) ? v : d), str = (v, n) => String(v || '').slice(0, n);
    const people = (Array.isArray(o.people) ? o.people : []).slice(0, 4).map((p, i) => ({ kind: one(p && p.kind, Object.keys(api.kinds), i % 2 ? 'Man' : 'Woman'), act: one(p && p.act, L(ACTS), 'chat'), body: one(p && p.body, Object.keys(window.StudioBody.TYPES), ''), face: Math.max(0, Math.min(29, (parseInt(p && p.face, 10) || i * 9 + 1) - 1)) }));
    const C = window.StudioCatalog, props = (Array.isArray(o.props) ? o.props : []).map(String).map(n => propName(n)).filter(Boolean).slice(0, 8);
    const cars = (Array.isArray(o.cars) ? o.cars : []).slice(0, 1).map(c => carSpec(c || {}));
    return { title: str(o.title, 40), place: one(o.place, names(api.places), 'Living room'), light: one(o.light, names(api.lights), 'Day'), mood: one(o.mood, L(MOODS), 'Calm'), props, cars, cam: one(o.cam, ['Steady', 'Handheld'], 'Steady'), shape: one(o.shape, ['Wide', 'Tall', 'Square'], 'Keep my photo'), music: one(o.music, L('Chill|Happy|Spooky|None'), 'Chill'), people: people.length ? people : [{ kind: 'Woman', act: 'chat', body: '', face: 0 }], lines: (Array.isArray(o.lines) ? o.lines : []).slice(0, 8).map(x => str(x, 140)).filter(Boolean), hits: '',
      textures: (Array.isArray(o.textures) ? o.textures : []).slice(0, 4).filter(x => x && window.textures && window.textures.names.includes(x.pattern)).map(x => ({ target: one(x.target, L('car|person|props|world|ground'), 'ground'), pattern: x.pattern })),
      edit: o.edit && typeof o.edit === 'object' && !Array.isArray(o.edit) ? o.edit : null };
  }

  /* ---------------------------------------------------------------- ONE CLICK */
  let busy = false;
  async function movie(plan, opt) {
    if (busy || !api.ready()) return; busy = true;
    try {
      await api.make(plan);
      const things = (plan.props || []).concat([...Array(opt.props || 0)].map(() => window.StudioCatalog.nameOf(Math.floor(Math.random() * window.StudioCatalog.COUNT))));
      things.forEach((name, i) => api.addProp(name, i));
      const c = (plan.cars || [])[0];
      if (c && c.action === 'drive') window.cars.drive({ ...c, throttle: 70, steer: 0, brake: false });
      else if (c && c.action === 'crash') window.cars.crash({ model: c.model, speed: c.speed, into: 'all' });
      else if (c) { const e = window.cars.add(c.model); if (c.lights) window.cars.light(e, { head: true }); }
      (plan.textures || []).forEach(x => window.textures.apply(x));
      if (plan.edit && window.editor) window.editor.set(plan.edit);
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
  const words = el('textarea', 'field'), paste = el('textarea', 'field'), said = el('p', 'hint'); said.setAttribute('role', 'status');
  words.rows = 3; words.placeholder = 'Two punks and an alien, a 4WD pickup drifting in sand at night, a barrel and a tent'; words.setAttribute('aria-label', 'Your words');
  paste.rows = 3; paste.placeholder = 'Paste the AI answer here'; paste.setAttribute('aria-label', 'Answer from your AI');
  const quick = el('div', 'stack'), typeBox = document.querySelector('#directorDialog textarea').closest('dialog');
  const build = (plan) => { typeBox.close(); movie(plan, {}); };
  quick.append(el('h4', '', 'Fast: your words, built now'), words, button('Build it now', () => { if (words.value.trim().length < 3) { said.textContent = 'Type a few words first.'; return; } build(fromWords(words.value)); }, 'btn primary block'),
    el('h4', '', 'Smart: let another AI direct it'), button('1. Copy the prompt with the whole cast and library', () => { const p = PROMPT(words.value); navigator.clipboard.writeText(p).then(() => { said.textContent = 'Copied. Paste it into any AI, then paste its answer below.'; }, () => { paste.value = p; said.textContent = 'Copy the text from the box below.'; }); }, 'btn block'), paste,
    button('2. Bring it to life', () => { try { build(clean(paste.value)); } catch (e) { said.textContent = e.message; } }, 'btn block'), said);
  const old = el('details', 'sec'), oldSum = el('summary'), oldBody = el('div', 'sec-body stack'); oldSum.append(el('h3', '', 'Check the plan first, or browse written scenes')); old.append(oldSum, oldBody);
  const holder = typeBox.querySelector('textarea').parentElement; [...holder.children].forEach(c => oldBody.append(c)); holder.append(quick, old);
  const open = () => { if (!box.d.open) box.d.showModal(); };
  document.getElementById('panel3D').prepend(button('One-click movie', open, 'btn primary block'));
  return { open, scene, random, clean, dataset, fromWords, prompt: PROMPT, movie, COUNT, GENRES, CASTS };
};
