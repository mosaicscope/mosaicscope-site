/* Create: one button, five big choices. Also 25 quick ways to make a film, and posting. */
window.StudioHub = function (api) {
  const { el, button, dialog } = window.StudioPresets;
  const box = dialog('hubDialog', 'What do you want to make?'), body = el('div', 'stack'), status = el('p', 'hint'); status.setAttribute('role', 'status');
  const say = (t) => { status.textContent = t; };
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  // a written scene, from a kind of film if one is asked for
  function scene(kind) { const e = api.engine; for (let n = 0; n < 600; n++) { const s = e.scene(Math.floor(Math.random() * e.COUNT)); if (!kind || kind.test(s.genre)) return s; } return e.scene(0); }
  const car = (action, extra) => ({ model: Math.floor(Math.random() * 400), action, ground: any(['Dirt', 'Sand']), wheels: 'All four (4WD)', speed: 90, lights: true, ...extra });
  // 3D films: made from the written scenes, then given a twist
  const THREE = [
    ['Surprise film', () => scene()], ['Comedy sketch', () => scene(/comedy|sitcom/i)], ['Scary one', () => scene(/horror|thriller/i)], ['Action scene', () => scene(/action|hero/i)], ['Love story', () => scene(/roman/i)], ['Space adventure', () => scene(/sci|space/i)], ['Parody', () => scene(/parod/i)],
    ['Night version', () => ({ ...scene(), light: 'Night', cam: 'Handheld' })], ['Shaky found footage', () => ({ ...scene(/horror|thriller|drama/i), cam: 'Handheld', light: 'Night' })], ['Car chase', () => ({ ...scene(/action/i), cars: [car('drive')] })], ['Big crash', () => ({ ...scene(/action/i), cars: [car('crash', { speed: 140 })] })], ['Silly car day', () => ({ ...scene(/comedy/i), cars: [car('drive', { model: 400 + Math.floor(Math.random() * 20), speed: 40 })] })],
    ['Alien visitors', () => { const s = scene(); s.people = s.people.map((p, i) => ({ ...p, kind: i ? p.kind : 'Alien' })); return s; }], ['Monster night', () => { const s = scene(/comedy|horror/i); s.people = s.people.map(p => ({ ...p, kind: 'Monster' })); s.light = 'Night'; return s; }], ['Kids take over', () => { const s = scene(/comedy|family|adventure/i); s.people = s.people.map(p => ({ ...p, kind: 'Child' })); return s; }], ['Room full of stuff', () => scene(), { props: 8 }]
  ];
  // films from your own clips and photos, each a different feel
  const CLIPS = [['Trailer', '/vibe hollywood', '/cut trailer'], ['Hype reel', '/vibe hype'], ['Holiday memories', '/vibe travel-diary'], ['Old home video', '/vibe retro-tape'], ['Music video', '/vibe cyberpunk', '/cut flash-beat'], ['Black and white mystery', '/vibe noir'], ['News report', '/vibe news-report'], ['Party recap', '/vibe kids-party'], ['Sports highlights', '/vibe sports-highlight']];
  async function make3D([name, plan, opt]) {
    say('Making "' + name + '"…'); box.d.close(); api.tool('three'); const p = plan(); await api.engine.movie(p, opt || {}); api.toast(name + ': "' + p.title + '"');
  }
  async function fromClips([name, ...keys]) {
    if (!api.editor.count()) { api.editor.open(); box.d.close(); api.toast('Add your videos or photos, then pick "' + name + '" again.'); return; }
    box.d.close(); for (const k of keys) await api.pool.answer(k, () => {}); api.editor.open(); api.toast(name + ' is ready to watch.');
  }
  const PLACES = ['YouTube', 'YouTube Shorts', 'Instagram Reels', 'Facebook', 'TikTok'];
  async function post(place) { api.editor.open(); box.d.close(); if (!api.editor.count()) return api.toast('Make or add a film first, then press Post again.'); await api.editor.post(place); }
  const tiles = (list) => { const g = el('div', 'grid2'); list.forEach(([t, fn]) => g.append(button(t, fn, 'btn block'))); return g; };
  function page(title, ...kids) { body.textContent = ''; say(''); body.append(el('h4', '', title), ...kids, button('Back', home, 'btn block')); }
  const run = (fn) => () => Promise.resolve(fn()).catch(e => say(e.message || String(e)));
  const movies = () => page('Pick one. Each press makes a new film.', el('p', 'hint', 'Animated films'), tiles(THREE.map(r => [r[0], run(() => make3D(r))])), el('p', 'hint', 'From your own videos and photos'), tiles(CLIPS.map(r => [r[0], run(() => fromClips(r))])));
  const posting = () => page('Where is it going?', tiles(PLACES.map(p => [p, run(() => post(p))])), el('p', 'hint', 'The video is made to fit, then the upload page opens. You press Post there.'));
  function home() {
    body.textContent = ''; say('');
    const big = [['Make a movie', movies], ['Character studio', () => { box.d.close(); api.portraits.open(); }], ['Music studio', () => { box.d.close(); api.music.open(); }], ['Edit my video', () => { box.d.close(); api.editor.open(); }], ['Post it', posting], ['Just tell me what you want', () => { box.d.close(); api.ask(); }]];
    big.forEach(([t, fn]) => { const b = button(t, fn, 'btn block'); b.style.cssText = 'padding:18px;font-size:16px'; body.append(b); });
  }
  box.body.append(body, status);
  const open = (to) => { home(); if (to === 'movies') movies(); if (to === 'post') posting(); if (!box.d.open) box.d.showModal(); };
  const save = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Save photo'), mine = button('Create', () => open()); mine.className = 'btn primary'; if (save) save.before(mine);
  return { open, count: THREE.length + CLIPS.length, three: THREE, make3D };
};
