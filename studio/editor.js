/* The video editor that does the work: add clips, and it cuts the film.
   It looks at each clip for movement and detail, keeps the best parts, and picks speed, joins, colour and titles.
   Everything it chose can be changed by hand. Saving plays the film once and records it. */
window.StudioEditor = function (api) {
  const { el, button, dialog } = window.StudioPresets;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), FPS = 30;
  const SHAPES = { 'Wide 16:9': [1920, 1080], 'Tall 9:16': [1080, 1920], 'Square 1:1': [1080, 1080], 'Post 4:5': [1080, 1350], '4K wide': [3840, 2160], 'Light 720p': [1280, 720] };
  const COLOURS = { Natural: 'none', Warm: 'sepia(0.25) saturate(1.2)', Cool: 'saturate(0.9) hue-rotate(12deg) brightness(1.02)', Punchy: 'contrast(1.18) saturate(1.3)', Faded: 'contrast(0.86) brightness(1.08) saturate(0.8)', 'Black and white': 'grayscale(1) contrast(1.1)', Night: 'brightness(0.8) contrast(1.15) hue-rotate(15deg)' };
  const JOINS = ['Cut', 'Fade', 'Black', 'Slide', 'Zoom', 'Wipe'];
  // pace = seconds kept from each shot
  const STYLES = {
    'Let the AI choose': null,
    Fast: { pace: 1.4, joins: ['Cut', 'Cut', 'Zoom', 'Slide'], colour: 'Punchy' },
    Cinematic: { pace: 4, joins: ['Fade', 'Black'], colour: 'Warm' },
    Vlog: { pace: 3, joins: ['Cut', 'Slide'], colour: 'Natural' },
    Dreamy: { pace: 3.5, joins: ['Fade'], colour: 'Faded' },
    Dramatic: { pace: 2.5, joins: ['Black', 'Zoom', 'Cut'], colour: 'Night' },
    Retro: { pace: 2.5, joins: ['Wipe', 'Slide'], colour: 'Faded' }
  };
  const SET = { shape: 'Wide 16:9', length: 30, style: 'Let the AI choose', pace: 0, speed: 'Auto', join: 'Auto', joinTime: 0.5, colour: 'Auto', bright: 100, contrast: 100, saturation: 100, order: 'Auto', captions: true, title: '', ending: '', volume: 100, music: 40, zoom: true, fill: 'Fill the frame', creativity: 40 };
  const clips = []; let cuts = [], music = null, audio = null, run = null;

  /* ---------------------------------------------------------------- CLIPS */
  const once = (node, name, bad) => new Promise((ok, no) => { node.addEventListener(name, () => ok(), { once: true }); if (bad) node.addEventListener('error', () => no(new Error(bad)), { once: true }); });
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const seek = async (v, t) => { if (Math.abs(v.currentTime - t) < 0.02) return; const got = once(v, 'seeked'); v.currentTime = t; await Promise.race([got, wait(1500)]); };
  async function addFile(file) {
    const url = URL.createObjectURL(file), name = file.name || 'clip';
    if (/^image\//.test(file.type)) { const img = new Image(); img.src = url; await img.decode(); clips.push({ name, img, dur: 0, looks: [] }); }
    else if (/^video\//.test(file.type)) {
      const v = document.createElement('video'); v.preload = 'auto'; v.playsInline = true; v.src = url;
      await once(v, 'loadeddata', name + ' could not be read.');
      // recordings made in a browser often have no length until you jump to the end
      if (!isFinite(v.duration)) { const got = once(v, 'durationchange'); v.currentTime = 1e7; await Promise.race([got, wait(3000)]); await seek(v, 0); }
      clips.push({ name, v, dur: isFinite(v.duration) ? v.duration : 5, looks: null });
    } else if (/^audio\//.test(file.type)) { const a = document.createElement('audio'); a.src = url; a.loop = true; music = a; return 'music'; }
    else throw new Error(name + ' is not a video, picture or sound.');
    return 'clip';
  }
  // watch a clip the quick way: a few small frames, how much moves, how much detail
  async function study(c) {
    if (c.looks) return;
    const n = clamp(Math.round(c.dur * 2), 6, 60), s = document.createElement('canvas'); s.width = 48; s.height = 27;
    const x = s.getContext('2d', { willReadFrequently: true }), looks = []; let was = null;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n * c.dur; await seek(c.v, t); x.drawImage(c.v, 0, 0, 48, 27);
      const d = x.getImageData(0, 0, 48, 27).data, g = new Float32Array(48 * 27); let sum = 0, edge = 0, move = 0;
      for (let k = 0; k < g.length; k++) { g[k] = (d[k * 4] * 0.3 + d[k * 4 + 1] * 0.59 + d[k * 4 + 2] * 0.11) / 255; sum += g[k]; }
      for (let k = 1; k < g.length; k++) { edge += Math.abs(g[k] - g[k - 1]); if (was) move += Math.abs(g[k] - was[k]); }
      const light = sum / g.length, motion = move / g.length;
      looks.push({ t, light, motion, score: edge / g.length * 3 + Math.min(motion, 0.15) * 4 - (light < 0.12 || light > 0.92 ? 1 : 0) });
      was = g;
    }
    c.looks = looks;
  }

  /* ---------------------------------------------------------------- THE AI CUT */
  // pure choosing: looks at what was studied and returns the list of shots
  function plan(list, o) {
    const average = (a) => a.reduce((s, q) => s + q, 0) / (a.length || 1);
    const moving = average(list.filter(c => c.v).map(c => average(c.looks.map(l => l.motion)))), short = o.shape === 'Tall 9:16' || o.length <= 20;
    const styleName = o.style !== 'Let the AI choose' ? o.style : short ? 'Fast' : moving > 0.06 ? 'Vlog' : 'Cinematic', st = STYLES[styleName];
    const pace = o.pace || st.pace, shots = [], used = list.map(() => []), wild = o.creativity / 100;
    let total = 0, turn = 0, stuck = 0;
    while (total < o.length - 0.4 && stuck < list.length) {
      const k = turn % list.length, c = list[k], round = Math.floor(turn / list.length); turn++;
      const speedOf = (l) => o.speed !== 'Auto' ? +o.speed : l.motion > 0.09 && styleName !== 'Fast' ? 0.5 : l.motion < 0.008 && styleName !== 'Cinematic' ? 1.5 : 1;
      let shot = null;
      if (c.img) { if (!round) shot = { clip: c, from: 0, to: pace, speed: 1, score: 0.3 }; }
      else {
        const free = c.looks.map((l, n) => { const speed = speedOf(l), need = Math.min(c.dur, pace * speed), from = clamp(l.t - need / 2, 0, c.dur - need); return { clip: c, from, to: from + need, speed, score: l.score + wild * 0.3 * ((n * 0.618) % 1) }; })
          .filter(q => !used[k].some(u => q.from < u.to - 0.05 && q.to > u.from + 0.05)).sort((a, b) => b.score - a.score);
        shot = free[0] || null;
        // no room for a full shot: use whatever is still left over
        if (!shot) { let from = 0; for (const u of used[k].slice().sort((a, b) => a.from - b.from).concat({ from: c.dur, to: c.dur })) { if (u.from - from >= 0.6) { shot = { clip: c, from, to: Math.min(u.from, from + pace), speed: 1, score: 0 }; break; } from = Math.max(from, u.to); } }
      }
      if (!shot) { stuck++; continue; }
      stuck = 0;
      const left = o.length - total; if ((shot.to - shot.from) / shot.speed > left) shot.to = shot.from + left * shot.speed;
      if (shot.to - shot.from < 0.3) break;
      used[k].push(shot); shot.at = k; shots.push(shot); total += (shot.to - shot.from) / shot.speed;
    }
    // story order by default; short posts open on the strongest shot
    if (o.order !== 'As chosen') shots.sort((a, b) => a.at - b.at || a.from - b.from);
    if (shots.length > 2 && (o.order === 'Best first' || (o.order === 'Auto' && short))) { const best = shots.reduce((a, b) => b.score > a.score ? b : a); shots.splice(shots.indexOf(best), 1); shots.unshift(best); }
    const colour = o.colour === 'Auto' ? st.colour : o.colour;
    shots.forEach((q, i) => { q.join = i === 0 ? 'Black' : o.join === 'Auto' ? st.joins[(i + Math.floor(wild * i * 3)) % st.joins.length] : o.join; q.colour = colour; q.text = ''; });
    if (shots.length && o.captions) { if (o.title) shots[0].text = o.title; if (o.ending && shots.length > 1) shots[shots.length - 1].text = o.ending; }
    return { shots, style: styleName, seconds: total };
  }
  async function auto(say) {
    if (!clips.length) throw new Error('Add at least one video or photo first.');
    for (let i = 0; i < clips.length; i++) { say('Watching clip ' + (i + 1) + ' of ' + clips.length + '…'); await study(clips[i]); }
    const p = plan(clips, SET); cuts = p.shots;
    say(p.style + ' cut: ' + cuts.length + ' shots, ' + p.seconds.toFixed(1) + ' seconds' + (p.seconds < SET.length - 1 ? ' (your clips are shorter than the length you asked for)' : '') + '.');
    return p;
  }

  /* ---------------------------------------------------------------- PLAY AND SAVE */
  const view = el('canvas'), vx = view.getContext('2d'), last = document.createElement('canvas'), lx = last.getContext('2d');
  view.style.cssText = 'width:100%;max-height:40vh;object-fit:contain;background:#000;border-radius:8px';
  function size() { const [w, h] = SHAPES[SET.shape]; if (view.width !== w || view.height !== h) { view.width = last.width = w; view.height = last.height = h; } }
  function frame(shot, at) {
    const w = view.width, h = view.height, src = shot.clip.v || shot.clip.img, sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
    if (!sw) return;
    const len = (shot.to - shot.from) / shot.speed, into = shot.join === 'Cut' ? 1 : clamp(at / Math.min(SET.joinTime, len * 0.6), 0, 1);
    const fit = SET.fill === 'Fill the frame' ? Math.max(w / sw, h / sh) : Math.min(w / sw, h / sh), grow = (SET.zoom && shot.clip.img ? 1 + 0.08 * at / len : 1) * (shot.join === 'Zoom' ? 1.25 - 0.25 * into : 1);
    const dw = sw * fit * grow, dh = sh * fit * grow;
    vx.save(); vx.fillStyle = '#000'; vx.fillRect(0, 0, w, h);
    if (into < 1 && shot.join !== 'Black' && shot.join !== 'Zoom') vx.drawImage(last, 0, 0);
    if (into < 1) {
      if (shot.join === 'Fade' || shot.join === 'Black') vx.globalAlpha = into;
      else if (shot.join === 'Slide') vx.translate(w * (1 - into), 0);
      else if (shot.join === 'Wipe') { vx.beginPath(); vx.rect(0, 0, w * into, h); vx.clip(); }
    }
    const base = COLOURS[shot.colour] === 'none' ? '' : COLOURS[shot.colour];
    const tune = SET.bright === 100 && SET.contrast === 100 && SET.saturation === 100 ? '' : ' brightness(' + SET.bright + '%) contrast(' + SET.contrast + '%) saturate(' + SET.saturation + '%)';
    vx.filter = (base + tune).trim() || 'none';
    vx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
    vx.restore();
    if (shot.text) { const px = Math.round(Math.min(w, h) * 0.07); vx.font = '700 ' + px + 'px system-ui, sans-serif'; vx.textAlign = 'center'; vx.lineJoin = 'round'; vx.lineWidth = px * 0.18; vx.strokeStyle = '#000'; vx.fillStyle = '#fff'; vx.strokeText(shot.text, w / 2, h * 0.84, w * 0.92); vx.fillText(shot.text, w / 2, h * 0.84, w * 0.92); }
  }
  function wire() {
    if (!audio) { const ac = new AudioContext(); audio = { ac, tape: ac.createMediaStreamDestination(), clip: ac.createGain(), song: ac.createGain(), done: new WeakSet() }; [audio.clip, audio.song].forEach(g => { g.connect(ac.destination); g.connect(audio.tape); }); }
    const hook = (m, to) => { if (m && !audio.done.has(m)) { audio.done.add(m); audio.ac.createMediaElementSource(m).connect(to); } };
    cuts.forEach(q => hook(q.clip.v, audio.clip)); hook(music, audio.song);
    audio.clip.gain.value = SET.volume / 100; audio.song.gain.value = SET.music / 100;
    return audio;
  }
  const stop = () => { if (run) run.stop = true; };
  // plays every shot onto the screen; used both to watch and to record
  async function play(say, saving) {
    if (!cuts.length) throw new Error('Press "Make my film" first.');
    stop(); const me = run = { stop: false }; size(); const a = wire(); if (a.ac.state === 'suspended') await Promise.race([a.ac.resume(), wait(500)]);
    if (music) { music.currentTime = 0; music.play().catch(() => {}); }
    for (let i = 0; i < cuts.length && !me.stop; i++) {
      const q = cuts[i], v = q.clip.v, len = (q.to - q.from) / q.speed;
      lx.drawImage(view, 0, 0);
      if (v) { await seek(v, q.from); v.playbackRate = q.speed; try { await v.play(); } catch (e) { v.muted = true; await v.play().catch(() => {}); } }
      say((saving ? 'Saving' : 'Playing') + ' shot ' + (i + 1) + ' of ' + cuts.length);
      const began = performance.now();
      for (let at = 0; at < len && !me.stop; at = (performance.now() - began) / 1000) { frame(q, at); await wait(1000 / FPS); }
      if (v) v.pause();
    }
    if (music) music.pause();
    if (run === me) run = null;
    return !me.stop;
  }
  async function save(say) {
    if (!cuts.length) throw new Error('Press "Make my film" first.');
    size(); const a = wire(), stream = view.captureStream(FPS);
    a.tape.stream.getAudioTracks().forEach(t => stream.addTrack(t));
    const type = ['video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t));
    if (!type) throw new Error('This browser cannot record video.');
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: clamp(view.width * view.height * FPS * 0.12, 3e6, 4e7) }), parts = [];
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    const ended = once(rec, 'stop');
    rec.start(500);
    const whole = await play(say, true);
    rec.stop(); await ended;
    if (!whole) { say('Stopped. Nothing was saved.'); return null; }
    const blob = new Blob(parts, { type: type.split(';')[0] }), ext = /mp4/.test(type) ? 'mp4' : 'webm';
    api.download(blob, 'my-film.' + ext);
    say('Saved my-film.' + ext + ', ' + (blob.size / 1048576).toFixed(1) + ' MB.');
    return blob;
  }

  /* ---------------------------------------------------------------- THE WINDOW */
  const box = dialog('editorDialog', 'Video editor'), status = el('p', 'hint'), list = el('div', 'stack'), controls = [];
  status.setAttribute('role', 'status');
  const say = (t) => { status.textContent = t; };
  const tryIt = (fn) => async () => { try { await fn(); } catch (e) { say(e.message); } };
  const picker = el('input'); picker.type = 'file'; picker.accept = 'video/*,image/*,audio/*'; picker.multiple = true; picker.hidden = true;
  async function make() { await auto(say); showCuts(); if (cuts.length) { size(); frame(cuts[0], SET.joinTime); } }
  // the AI gets to work by itself as soon as there is something to cut
  async function take(files) {
    for (const f of files) { try { say('Opening ' + f.name + '…'); if (await addFile(f) === 'music') say('Music added.'); } catch (e) { say(e.message); } }
    if (clips.length) await make();
  }
  picker.addEventListener('change', () => { take([...picker.files]).catch(e => say(e.message)); picker.value = ''; });
  function control(key, label, options, range) {
    const w = el('label', 'fld', label); let i;
    if (options) { i = el('select', 'field'); options.forEach(v => { const o = el('option', '', String(v)); o.value = v; i.append(o); }); }
    else if (range) { i = el('input'); i.type = 'range'; [i.min, i.max, i.step] = range; }
    else if (typeof SET[key] === 'boolean') { i = el('input'); i.type = 'checkbox'; }
    else { i = el('input', 'field'); i.type = 'text'; }
    i.setAttribute('aria-label', label); w.append(i);
    const show = () => { if (i.type === 'checkbox') { i.checked = SET[key]; return; } if (options && ![...i.options].some(o => o.value === String(SET[key]))) { const o = el('option', '', String(SET[key])); o.value = SET[key]; i.append(o); } i.value = SET[key]; };
    i.addEventListener('change', () => { SET[key] = i.type === 'checkbox' ? i.checked : typeof SET[key] === 'number' ? +i.value : i.value; });
    show(); controls.push(show); return w;
  }
  const fold = (title, ...kids) => { const d = el('details', 'sec'), s = el('summary'), b = el('div', 'sec-body stack'); s.append(el('h3', '', title)); b.append(...kids); d.append(s, b); return d; };
  const grid = (...kids) => { const g = el('div', 'grid2'); g.append(...kids); return g; };
  function showCuts() {
    list.textContent = '';
    cuts.forEach((q, i) => {
      const field = (label, node) => { const l = el('label', 'fld', label); node.setAttribute('aria-label', label + ' for shot ' + (i + 1)); l.append(node); return l; };
      const num = (value, fn) => { const n = el('input', 'field'); n.type = 'number'; n.step = '0.1'; n.min = '0'; n.value = value.toFixed(1); n.addEventListener('change', () => { fn(+n.value); showCuts(); }); return n; };
      const sel = (opts, value, fn) => { const s = el('select', 'field'); opts.forEach(v => { const o = el('option', '', String(v)); o.value = v; s.append(o); }); s.value = value; s.addEventListener('change', () => fn(s.value)); return s; };
      const words = el('input', 'field'); words.type = 'text'; words.value = q.text; words.addEventListener('change', () => { q.text = words.value; });
      const move = (d) => { const j = i + d; if (j < 0 || j >= cuts.length) return; [cuts[i], cuts[j]] = [cuts[j], cuts[i]]; showCuts(); };
      const end = q.clip.v ? q.clip.dur : 60;
      list.append(fold('Shot ' + (i + 1) + ': ' + q.clip.name.slice(0, 24),
        grid(field('Starts at (s)', num(q.from, v => { q.from = clamp(v, 0, q.to - 0.2); })), field('Ends at (s)', num(q.to, v => { q.to = clamp(v, q.from + 0.2, end); })),
          field('Clip speed', sel([0.25, 0.5, 1, 1.5, 2, 4], q.speed, v => { q.speed = +v; })), field('Transition in', sel(JOINS, q.join, v => { q.join = v; })),
          field('Colour', sel(Object.keys(COLOURS), q.colour, v => { q.colour = v; })), field('Words on screen', words)),
        grid(button('Move earlier', () => move(-1), 'btn block'), button('Move later', () => move(1), 'btn block'), button('Remove', () => { cuts.splice(i, 1); showCuts(); }, 'btn block'))));
    });
  }
  function clear() { stop(); clips.length = 0; cuts = []; music = null; showCuts(); vx.clearRect(0, 0, view.width, view.height); say(''); }
  box.body.append(
    button('Add videos, photos or music', () => picker.click(), 'btn primary block'), picker,
    grid(control('shape', 'Shape', Object.keys(SHAPES)), control('length', 'Length (s)', [10, 15, 30, 45, 60, 90, 180]), control('style', 'Style', Object.keys(STYLES)), control('title', 'Title')),
    button('Make my film', tryIt(make), 'btn primary block'),
    view, grid(button('Watch', tryIt(() => play(say)), 'btn block'), button('Stop', stop, 'btn block')),
    button('Save the film', tryIt(() => save(say)), 'btn primary block'), status,
    fold('More AI settings', grid(
      control('pace', 'Seconds per shot (0 = AI)', [0, 0.8, 1.4, 2, 3, 4, 6]), control('speed', 'Clip speed', ['Auto', 0.5, 1, 1.5, 2]),
      control('join', 'Transitions', ['Auto'].concat(JOINS)), control('joinTime', 'Transition length (s)', [0.2, 0.5, 0.8, 1.2]),
      control('colour', 'Colour', ['Auto'].concat(Object.keys(COLOURS))), control('order', 'Order', ['Auto', 'As filmed', 'Best first', 'As chosen']),
      control('bright', 'Brightness', null, [50, 150, 1]), control('contrast', 'Contrast', null, [50, 150, 1]),
      control('saturation', 'Colour strength', null, [0, 200, 1]), control('creativity', 'How creative', null, [0, 100, 1]),
      control('volume', 'Clip sound', null, [0, 100, 1]), control('music', 'Music sound', null, [0, 100, 1]),
      control('fill', 'Framing', ['Fill the frame', 'Show all of it']), control('ending', 'Ending words'),
      control('captions', 'Show words'), control('zoom', 'Slow zoom on photos'))),
    fold('Change shots by hand', list), button('Start over', clear, 'btn block'));
  const open = () => { if (!box.d.open) box.d.showModal(); };
  box.d.addEventListener('close', stop);
  const host = document.getElementById('panel3D'), b = button('Video editor', open, 'btn block'); if (host) host.prepend(b);
  // setting things from outside: the Ask box and other AIs use this
  function set(o) { Object.keys(o).forEach(k => { if (k in SET) SET[k] = typeof SET[k] === 'number' ? (isFinite(+o[k]) ? +o[k] : SET[k]) : typeof SET[k] === 'boolean' ? !!o[k] : String(o[k]); }); if (!SHAPES[SET.shape]) SET.shape = 'Wide 16:9'; if (!(SET.style in STYLES)) SET.style = 'Let the AI choose'; if (SET.colour !== 'Auto' && !(SET.colour in COLOURS)) SET.colour = 'Auto'; if (SET.join !== 'Auto' && !JOINS.includes(SET.join)) SET.join = 'Auto'; SET.length = clamp(SET.length, 3, 600); controls.forEach(f => f()); }
  return { open, set, settings: () => ({ ...SET }), add: take, addFile, auto: make, save: () => save(say), play: () => play(say), stop, plan, clear, SHAPES: Object.keys(SHAPES), STYLES: Object.keys(STYLES), COLOURS: Object.keys(COLOURS), JOINS, count: () => clips.length, cuts: () => cuts, status: () => status.textContent };
};
