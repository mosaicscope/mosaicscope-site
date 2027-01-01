/* The video editor that does the work: add clips, and it cuts the film.
   It looks at each clip for movement and detail, keeps the best parts, and picks speed, joins, colour and titles.
   Everything it chose can be changed by hand. Saving plays the film once and records it. */
window.StudioEditor = function (api) {
  const { el, button, dialog } = window.StudioPresets;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), FPS = 30;
  const SHAPES = { 'Wide 16:9': [1920, 1080], 'Tall 9:16': [1080, 1920], 'Square 1:1': [1080, 1080], 'Post 4:5': [1080, 1350], '4K wide': [3840, 2160], 'Light 720p': [1280, 720] };
  const COLOURS = { Natural: 'none', Warm: 'sepia(0.25) saturate(1.2)', Cool: 'saturate(0.9) hue-rotate(12deg) brightness(1.02)', Punchy: 'contrast(1.18) saturate(1.3)', Faded: 'contrast(0.86) brightness(1.08) saturate(0.8)', 'Black and white': 'grayscale(1) contrast(1.1)', Night: 'brightness(0.8) contrast(1.15) hue-rotate(15deg)', 'Teal and orange': 'sepia(0.35) saturate(1.6) hue-rotate(-12deg) contrast(1.1)', Vintage: 'sepia(0.55) contrast(0.92) brightness(1.05)', Neon: 'saturate(2) contrast(1.2) hue-rotate(-8deg)' };
  const JOINS = ['Cut', 'Fade', 'Black', 'Slide', 'Zoom', 'Wipe', 'Flash', 'Glitch'];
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
  const SET = { shape: 'Wide 16:9', length: 30, style: 'Let the AI choose', pace: 0, speed: 'Auto', join: 'Auto', joinTime: 0.5, colour: 'Auto', bright: 100, contrast: 100, saturation: 100, order: 'Auto', captions: true, title: '', ending: '', volume: 100, music: 40, font: 'system-ui', textSize: 100, textColour: '#ffffff', edgeColour: '#000000', textBox: false, textPos: 'Bottom', textAnim: 'Fade', allCaps: false, fade: true, zoom: true, fill: 'Fill the frame', creativity: 40, beat: true, match: true, punch: true, flair: true, bars: false, grain: false, vignette: false, progress: false, pulse: false, countdown: false, titleCard: false, endCard: false, handle: '' };
  let tempoNow = 0; const past = [];
  const clips = [], songs = []; let cues = [], cuts = [], audio = null, run = null;

  /* ---------------------------------------------------------------- CLIPS */
  const once = (node, name, bad) => new Promise((ok, no) => { node.addEventListener(name, () => ok(), { once: true }); if (bad) node.addEventListener('error', () => no(new Error(bad)), { once: true }); });
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const seek = async (v, t) => { if (Math.abs(v.currentTime - t) < 0.02) return; const got = once(v, 'seeked'); v.currentTime = t; await Promise.race([got, wait(1500)]); };
  /* ---------------------------------------------------------------- MUSIC, ANY FORMAT */
  const SOUND = /\.(mp3|wav|m4a|m4b|aac|ogg|oga|opus|flac|weba|aif|aiff|aifc|wma|amr|ac3|eac3|dts|ape|wv|tta|mka|caf|au|snd|ra|mp2|mpc|spx|gsm|voc|3ga|alac|dsf|dff)$/i;
  const VIDEO = /\.(mp4|m4v|mov|webm|mkv|avi|wmv|flv|mpg|mpeg|3gp|ts|mts|m2ts|ogv)$/i, PICTURE = /\.(jpe?g|png|gif|webp|bmp|avif|svg)$/i;
  const kindOf = (f) => /^image\//.test(f.type) || PICTURE.test(f.name) ? 'picture' : /^audio\//.test(f.type) || SOUND.test(f.name) ? 'sound' : /^video\//.test(f.type) || VIDEO.test(f.name) ? 'video' : 'other';
  // can this browser play it as it is?
  const tryPlay = (url) => new Promise((ok) => { const a = document.createElement('audio'); a.preload = 'auto'; a.addEventListener('loadeddata', () => ok(a), { once: true }); a.addEventListener('error', () => ok(null), { once: true }); setTimeout(() => ok(null), 8000); a.src = url; });
  let ff = null;
  async function converter(say) {
    if (ff) return ff;
    say('Getting the converter, about 31 MB, only the first time…');
    const base = 'https://cdn.jsdelivr.net/npm/@ffmpeg/';
    const { FFmpeg } = await import(base + 'ffmpeg@0.12.10/dist/esm/index.js');
    const blob = async (url, type) => { const r = await fetch(url); if (!r.ok) throw new Error('The converter could not be downloaded.'); return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type })); };
    const worker = URL.createObjectURL(new Blob(['import "' + base + 'ffmpeg@0.12.10/dist/esm/worker.js";'], { type: 'text/javascript' }));
    const f = new FFmpeg();
    await f.load({ classWorkerURL: worker, coreURL: await blob(base + 'core@0.12.6/dist/esm/ffmpeg-core.js', 'text/javascript'), wasmURL: await blob(base + 'core@0.12.6/dist/esm/ffmpeg-core.wasm', 'application/wasm') });
    return (ff = f);
  }
  // anything else is turned into a WAV here on this computer; the file is not sent anywhere
  async function convert(file, say) {
    const f = await converter(say), from = 'in' + ((file.name.match(/\.\w{1,5}$/) || [''])[0]);
    say('Converting ' + file.name + '…');
    await f.writeFile(from, new Uint8Array(await file.arrayBuffer()));
    const code = await f.exec(['-i', from, '-vn', '-ac', '2', '-ar', '44100', 'out.wav']);
    let data = null; if (code === 0) data = await f.readFile('out.wav');
    await f.deleteFile(from).catch(() => {}); await f.deleteFile('out.wav').catch(() => {});
    if (!data || data.length < 100) throw new Error('No sound could be read from ' + file.name + '.');
    return new Blob([data.buffer], { type: 'audio/wav' });
  }
  async function addMusic(file, say) {
    say = say || (() => {});
    let a = await tryPlay(URL.createObjectURL(file)), converted = false;
    if (!a) { a = await tryPlay(URL.createObjectURL(await convert(file, say))); converted = true; }
    if (!a) throw new Error(file.name + ' could not be played.');
    songs.push({ name: file.name || 'music', file, a, from: 0, converted });
    showSongs();
    say('Music added: ' + file.name + (converted ? ' (converted so it plays here).' : '.'));
    return converted;
  }

  async function addFile(file, say) {
    const kind = kindOf(file), name = file.name || 'clip';
    if (kind === 'sound' || kind === 'other') { await addMusic(file, say || (() => {})); return 'music'; }
    const url = URL.createObjectURL(file);
    if (kind === 'picture') { const img = new Image(); img.src = url; await img.decode(); clips.push({ name, file, img, dur: 0, looks: [] }); }
    else {
      const v = document.createElement('video'); v.preload = 'auto'; v.playsInline = true; v.src = url;
      await once(v, 'loadeddata', name + ' could not be read.');
      // recordings made in a browser often have no length until you jump to the end
      if (!isFinite(v.duration)) { const got = once(v, 'durationchange'); v.currentTime = 1e7; await Promise.race([got, wait(3000)]); await seek(v, 0); }
      clips.push({ name, file, v, dur: isFinite(v.duration) ? v.duration : 5, looks: null });
    }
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
      if (i === n >> 1) c.thumb = s.toDataURL('image/jpeg', 0.7);
      looks.push({ t, light, motion, score: edge / g.length * 3 + Math.min(motion, 0.15) * 4 - (light < 0.12 || light > 0.92 ? 1 : 0) - Math.max(0, motion - 0.18) * 6 });   // wild shake counts against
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
    // with music, shots last a whole number of beats, so the cuts land on them
    const beat = o.beat && o.tempo ? 60 / o.tempo : 0, wanted = o.pace || st.pace;
    const pace = beat ? Math.max(1, Math.round(wanted / beat)) * beat : wanted, shots = [], used = list.map(() => []), wild = o.creativity / 100;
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
    // photos can simply stay up longer to reach the length asked for
    const stills = shots.filter(q => q.clip.img); if (stills.length && total < o.length - 0.4) { const more = Math.min(6, (o.length - total) / stills.length); stills.forEach(q => { q.to += more; total += more; }); }
    // story order by default; short posts open on the strongest shot
    if (o.order !== 'As chosen') shots.sort((a, b) => a.at - b.at || a.from - b.from);
    if (shots.length > 2 && (o.order === 'Best first' || (o.order === 'Auto' && short))) { const best = shots.reduce((a, b) => b.score > a.score ? b : a); shots.splice(shots.indexOf(best), 1); shots.unshift(best); }
    const colour = o.colour === 'Auto' ? st.colour : o.colour;
    shots.forEach((q, i) => { q.join = i === 0 ? 'Black' : o.join === 'Auto' ? st.joins[(i + Math.floor(wild * i * 3)) % st.joins.length] : o.join; q.colour = colour; q.text = ''; });
    if (shots.length && o.captions) { if (o.title) shots[0].text = o.title; if (o.ending && shots.length > 1) shots[shots.length - 1].text = o.ending; }
    // a pro's finishing: even out the exposure between shots, and change the framing across a cut in the same clip
    shots.forEach((q, i) => {
      const near = q.clip.looks && q.clip.looks.filter(l => l.t >= q.from - 0.5 && l.t <= q.to + 0.5), light = near && near.length ? average(near.map(l => l.light)) : 0;
      q.lift = o.match && light ? clamp(1 + (0.46 - light) * 0.6, 0.85, 1.25) : 1;
      q.punch = o.punch && i && shots[i - 1].clip === q.clip && shots[i - 1].punch === 1 ? 1.14 : 1;
      if (q.punch > 1 && q.join !== 'Black') q.join = 'Cut';
    });
    return { shots, style: styleName, seconds: total, beat };
  }
  // how fast the music goes: find where the loudness jumps, then the gap that repeats best
  async function tempoOf(song) {
    if (song.tempo !== undefined) return song.tempo;
    try {
      const ac = new OfflineAudioContext(1, 1, 22050), data = await ac.decodeAudioData(await (await fetch(song.a.src)).arrayBuffer()), d = data.getChannelData(0), hop = 512, rate = data.sampleRate / hop;
      const loud = []; for (let i = 0; i + hop < d.length && loud.length < rate * 60; i += hop) { let e = 0; for (let k = 0; k < hop; k++) e += d[i + k] * d[i + k]; loud.push(Math.sqrt(e / hop)); }
      const jump = loud.map((v, i) => Math.max(0, v - (loud[i - 1] || 0))), mean = jump.reduce((a, v) => a + v, 0) / (jump.length || 1), c = jump.map(v => v - mean);
      let best = 0, at = 0, zero = c.reduce((a, v) => a + v * v, 0);
      for (let lag = Math.floor(rate * 60 / 180); lag <= Math.ceil(rate * 60 / 70); lag++) { let sum = 0; for (let i = lag; i < c.length; i++) sum += c[i] * c[i - lag]; if (sum > best) { best = sum; at = lag; } }
      return (song.tempo = at && zero && best / zero > 0.08 ? 60 * rate / at : 0);
    } catch (e) { return (song.tempo = 0); }
  }
  // the finishing touches the AI chooses by itself, to suit the style it picked
  function flair(style) {
    const short = SET.shape === 'Tall 9:16' || SET.length <= 20, busiest = cuts.filter(q => q.clip.v).sort((a, b) => b.score - a.score)[0];
    Object.assign(SET, { bars: style === 'Cinematic' && !short, vignette: style === 'Cinematic' || style === 'Dramatic', grain: style === 'Retro', pulse: style === 'Fast' && songs.length > 0, progress: short });
    if (busiest && cuts.length > 2 && style !== 'Dreamy') busiest.ramp = true;
    if (style === 'Fast') cuts.forEach((q, i) => { if (i && i % 4 === 0) q.join = 'Flash'; });
    if (SET.title) SET.titleCard = true;
    controls.forEach(f => f());
  }
  // one change at a time, each one undoable
  const flip = (key, on, yes, no) => { SET[key] = on; return on ? yes : no; };
  const EDITS = {
    ramp: () => { const q = cuts.filter(c => c.clip.v).sort((a, b) => b.score - a.score)[0]; if (!q) return 'A speed ramp needs a video clip.'; q.ramp = true; return 'Speed ramp on shot ' + (cuts.indexOf(q) + 1) + ': fast, slow on the action, fast again.'; },
    freeze: () => { cuts[cuts.length - 1].freeze = true; return 'The last shot freezes.'; },
    replay: () => { const q = cuts.reduce((a, b) => b.score > a.score ? b : a); cuts.push({ ...q, speed: 0.5, to: q.from + (q.to - q.from) * 0.6, text: 'REPLAY', join: 'Flash', ramp: false }); return 'Added a slow-motion replay of the best moment.'; },
    loop: () => { const q = cuts[0]; cuts.push({ ...q, to: q.from + Math.min(0.8 * q.speed, q.to - q.from), text: '', join: 'Fade', ramp: false, freeze: false }); return 'It now ends where it starts, so it loops.'; },
    hook: () => { const q = cuts.reduce((a, b) => b.score > a.score ? b : a); cuts.splice(cuts.indexOf(q), 1); cuts.unshift(q); q.join = 'Flash'; return 'Opening on the strongest shot.'; },
    tighten: () => { cuts.forEach(q => { q.to = q.from + Math.max(0.4 * q.speed, (q.to - q.from) * 0.75); }); return 'Every shot is a quarter shorter.'; },
    breathe: () => { cuts.forEach(q => { q.to = Math.min(q.clip.v ? q.clip.dur : 600, q.from + (q.to - q.from) * 1.35); }); return 'Shots held a bit longer.'; },
    dropWeakest: () => { if (cuts.length < 2) return 'Only one shot left.'; const q = cuts.reduce((a, b) => b.score < a.score ? b : a); cuts.splice(cuts.indexOf(q), 1); return 'Removed the weakest shot.'; },
    reverse: () => { cuts.reverse(); return 'Shot order reversed.'; },
    shuffle: () => { for (let i = cuts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cuts[i], cuts[j]] = [cuts[j], cuts[i]]; } return 'Shots shuffled.'; },
    words: (list) => { if (!list || !list.length) return 'Give me the lines like this: captions: first | second | third'; cuts.forEach((q, i) => { q.text = list[i] || ''; }); return 'Put ' + Math.min(list.length, cuts.length) + ' lines on the shots.'; },
    look: (name) => { const c = Object.keys(COLOURS).find(k => k.toLowerCase() === String(name).toLowerCase()); if (!c) return 'Looks: ' + Object.keys(COLOURS).join(', ') + '.'; cuts.forEach(q => { q.colour = c; }); SET.colour = c; return c + ' look on every shot.'; },
    join: (name) => { cuts.forEach((q, i) => { if (i) q.join = name; }); return name + ' between the shots.'; },
    bars: (on) => flip('bars', on, 'Cinema bars on.', 'Bars off.'), grain: (on) => flip('grain', on, 'Film grain on.', 'Grain off.'),
    vignette: (on) => flip('vignette', on, 'Darkened the edges.', 'Edges back to normal.'), progress: (on) => flip('progress', on, 'Progress bar on.', 'Progress bar off.'),
    pulse: (on) => flip('pulse', on, 'The picture now bumps on the beat.', 'Bumping off.'), countdown: (on) => flip('countdown', on, '3, 2, 1 at the start.', 'Countdown off.'),
    titleCard: (on) => flip('titleCard', on, 'Big title over the opening' + (SET.title ? '.' : '. Say "call it My Day" to change the words.'), 'Title off.'),
    endCard: (on) => flip('endCard', on, '"' + (SET.ending || 'Follow for more') + '" at the end.', 'End card off.'),
    handle: (name) => { SET.handle = name; return name ? name + ' is in the corner.' : 'Name removed.'; },
    name: (title) => { SET.title = title; SET.titleCard = true; return 'Titled "' + title + '".'; },
    mute: (on) => { SET.volume = on ? 0 : 100; return on ? 'Clip sound off, music only.' : 'Clip sound back.'; }
  };
  function edit(name, arg) {
    if (name === 'undo') { const was = past.pop(); if (!was) return 'Nothing to undo in the film.'; cuts = was.cuts; Object.assign(SET, was.set); controls.forEach(f => f()); showCuts(); return 'Undone.'; }
    if (!EDITS[name]) return '';
    if (!cuts.length) return 'Add your clips to the video editor first.';
    past.push({ cuts: cuts.map(q => ({ ...q })), set: { ...SET } }); if (past.length > 30) past.shift();
    const reply = EDITS[name](arg); controls.forEach(f => f()); showCuts(); size(); frame(cuts[0], SET.joinTime, 1.6);
    return reply;
  }
  async function auto(say) {
    if (!clips.length) throw new Error('Add at least one video or photo first.');
    for (let i = 0; i < clips.length; i++) { say('Watching clip ' + (i + 1) + ' of ' + clips.length + '…'); await study(clips[i]); }
    let tempo = 0; if (SET.beat && songs.length) { say('Listening to the music…'); tempo = await tempoOf(songs[0]); }
    const p = plan(clips, { ...SET, tempo }); cuts = p.shots; tempoNow = tempo ? 60 / tempo : 0; past.length = 0;
    if (SET.flair) flair(p.style);
    if (cues.length && cues[0].a === 0) script(cues.map(c => c.text));
    say(p.style + ' cut: ' + cuts.length + ' shots, ' + p.seconds.toFixed(1) + ' seconds' + (p.seconds < SET.length - 1 ? ' (your clips are shorter than the length you asked for)' : '') + (p.beat ? ', cut to the beat at ' + Math.round(tempo) + ' a minute' : '') + '.');
    return p;
  }

  /* ---------------------------------------------------------------- PLAY AND SAVE */
  const view = el('canvas'), vx = view.getContext('2d'), last = document.createElement('canvas'), lx = last.getContext('2d');
  view.style.cssText = 'width:100%;max-height:40vh;object-fit:contain;background:#000;border-radius:8px';
  function size() { const [w, h] = SHAPES[SET.shape]; if (view.width !== w || view.height !== h) { view.width = last.width = w; view.height = last.height = h; } }
  // the words on screen: a subtitle file wins, otherwise the shot's own words
  function words(shot, at, time) {
    const cue = time === undefined ? null : cues.find(c => time >= c.a && time < c.b);
    let text = cue ? cue.text : shot.text; if (!text) return;
    if (SET.allCaps) text = text.toUpperCase();
    const w = view.width, h = view.height, px = Math.round(Math.min(w, h) * 0.07 * SET.textSize / 100), t = cue ? time - cue.a : at, k = clamp(t / 0.35, 0, 1);
    if (SET.textAnim === 'Typewriter') text = text.slice(0, Math.ceil(t * 22));
    vx.save(); vx.font = '700 ' + px + 'px "' + SET.font + '", system-ui, sans-serif'; vx.textAlign = 'center'; vx.textBaseline = 'middle'; vx.lineJoin = 'round';
    const lines = []; text.split('\n').forEach(p => { let l = ''; p.split(/\s+/).forEach(word => { const n = l ? l + ' ' + word : word; if (l && vx.measureText(n).width > w * 0.9) { lines.push(l); l = word; } else l = n; }); lines.push(l); });
    const lh = px * 1.25, y = SET.textPos === 'Top' ? h * 0.1 + lh / 2 : SET.textPos === 'Middle' ? h / 2 - (lines.length - 1) * lh / 2 : h * (h > w * 1.5 ? 0.74 : SET.bars ? 0.83 : 0.88) - (lines.length - 1) * lh;
    if (SET.textAnim === 'Fade') vx.globalAlpha = k;
    if (SET.textAnim === 'Pop') { const g = 0.6 + 0.4 * k + 0.1 * Math.sin(k * Math.PI); vx.translate(w / 2, y); vx.scale(g, g); vx.translate(-w / 2, -y); }
    lines.forEach((l, i) => {
      const yy = y + i * lh;
      if (SET.textBox) { const wide = vx.measureText(l).width + px * 0.6; vx.fillStyle = SET.edgeColour; vx.fillRect((w - wide) / 2, yy - lh / 2, wide, lh); }
      else { vx.lineWidth = px * 0.18; vx.strokeStyle = SET.edgeColour; vx.strokeText(l, w / 2, yy); }
      vx.fillStyle = SET.textColour; vx.fillText(l, w / 2, yy);
    });
    vx.restore();
  }
  function subtitles(text) {
    const sec = (t) => { const p = t.replace(',', '.').split(':').map(Number); return p.reduce((n, v) => n * 60 + v, 0); };
    cues = String(text).replace(/\r/g, '').split(/\n\n+/).map((block) => { const lines = block.split('\n'), i = lines.findIndex(l => l.includes('-->')); if (i < 0) return null; const [a, b] = lines[i].split('-->'); return { a: sec(a.trim()), b: sec(b.trim().split(' ')[0]), text: lines.slice(i + 1).join('\n').replace(/<[^>]+>/g, '') }; }).filter(c => c && c.text && c.b > c.a);
    return cues.length;
  }
  // plain lines of text, spread over the film by how long each takes to read
  function script(lines) {
    cues = [];
    if (lines.length) {
      const total = cuts.length ? whole() : Math.max(SET.length, lines.length * 1.6), all = lines.reduce((n, l) => n + l.length + 8, 0);
      let at = 0; cues = lines.map(text => { const a = at; at += total * (text.length + 8) / all; return { a, b: at - 0.05, text }; });
    }
    if (cuts.length) { size(); frame(cuts[0], SET.joinTime, 0.6); }
    return cues.length;
  }
  // how brightly each clip and photo is lit, 0 to 1
  async function lighting() {
    const out = [];
    for (const c of clips) {
      let light;
      if (c.v) { await study(c); light = c.looks.reduce((n, l) => n + l.light, 0) / c.looks.length; }
      else { const s = document.createElement('canvas'); s.width = s.height = 32; const x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(c.img, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; light = sum / (d.length / 4) / 255; }
      out.push({ name: c.name, light });
    }
    return out;
  }
  async function useFont(name) { const f = await api.fonts.load(name); SET.font = f; controls.forEach(fn => fn()); if (cuts.length) { size(); frame(cuts[0], SET.joinTime); } return f; }
  // what sits on top of the picture
  const whole = () => cuts.reduce((n, q) => n + (q.to - q.from) / q.speed, 0);
  function overlays(time) {
    const w = view.width, h = view.height, total = whole(), u = Math.min(w, h);
    vx.save();
    if (SET.vignette) { const g = vx.createRadialGradient(w / 2, h / 2, u * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000b'); vx.fillStyle = g; vx.fillRect(0, 0, w, h); }
    if (SET.grain) { const step = Math.max(2, u / 270); for (let i = 0; i < 1400; i++) { vx.fillStyle = Math.random() < 0.5 ? '#ffffff30' : '#00000040'; vx.fillRect(Math.random() * w, Math.random() * h, step, step); } }
    if (SET.bars) { vx.fillStyle = '#000'; const b = h * 0.09; vx.fillRect(0, 0, w, b); vx.fillRect(0, h - b, w, b); }
    vx.textAlign = 'center'; vx.textBaseline = 'middle'; vx.lineJoin = 'round';
    const big = (text, size, y) => { let px = Math.round(u * size); const font = () => { vx.font = '800 ' + px + 'px "' + SET.font + '", system-ui, sans-serif'; }; font(); while (px > 12 && vx.measureText(text).width > w * 0.9) { px -= 4; font(); } vx.lineWidth = px * 0.14; vx.strokeStyle = '#000c'; vx.strokeText(text, w / 2, y); vx.fillStyle = '#fff'; vx.fillText(text, w / 2, y); };
    if (time !== undefined) {
      if (SET.countdown && time < 1.5) big(String(3 - Math.floor(time * 2)), 0.3, h / 2);
      else if (SET.titleCard && time < 2.4) big(SET.title || 'Watch this', 0.11, h * 0.2);
      if (SET.endCard && total - time < 1.8) big(SET.ending || 'Follow for more', 0.09, h * 0.45);
      if (SET.progress) { vx.fillStyle = '#ffffffcc'; vx.fillRect(0, 0, w * clamp(time / total, 0, 1), Math.max(4, h * 0.006)); }
    }
    if (SET.handle) { vx.globalAlpha = 0.75; vx.textAlign = 'left'; vx.font = '700 ' + Math.round(u * 0.035) + 'px system-ui'; vx.fillStyle = '#fff'; vx.fillText(SET.handle, w * 0.04, h * (SET.bars ? 0.13 : 0.05)); }
    vx.restore();
  }
  function frame(shot, at, time) {
    const w = view.width, h = view.height, src = shot.clip.v || shot.clip.img, sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
    if (!sw) return;
    const len = (shot.to - shot.from) / shot.speed, into = shot.join === 'Cut' ? 1 : clamp(at / Math.min(SET.joinTime, len * 0.6), 0, 1);
    const fit = SET.fill === 'Fill the frame' ? Math.max(w / sw, h / sh) : Math.min(w / sw, h / sh), grow = (SET.zoom && shot.clip.img ? 1 + 0.08 * at / len : 1) * (shot.join === 'Zoom' ? 1.25 - 0.25 * into : 1) * (shot.punch || 1) * (SET.pulse && time !== undefined ? 1 + 0.05 * Math.max(0, 1 - ((time % (tempoNow || 0.5)) / 0.18)) : 1);
    const dw = sw * fit * grow, dh = sh * fit * grow;
    vx.save(); vx.fillStyle = '#000'; vx.fillRect(0, 0, w, h);
    if (into < 1 && !['Black', 'Zoom', 'Flash', 'Glitch'].includes(shot.join)) vx.drawImage(last, 0, 0);
    if (into < 1) {
      if (shot.join === 'Fade' || shot.join === 'Black') vx.globalAlpha = into;
      else if (shot.join === 'Slide') vx.translate(w * (1 - into), 0);
      else if (shot.join === 'Wipe') { vx.beginPath(); vx.rect(0, 0, w * into, h); vx.clip(); }
    }
    const base = COLOURS[shot.colour] === 'none' ? '' : COLOURS[shot.colour];
    const tune = SET.bright === 100 && SET.contrast === 100 && SET.saturation === 100 ? '' : ' brightness(' + SET.bright + '%) contrast(' + SET.contrast + '%) saturate(' + SET.saturation + '%)';
    const even = shot.lift && Math.abs(shot.lift - 1) > 0.02 ? ' brightness(' + shot.lift.toFixed(2) + ')' : '';
    vx.filter = (base + tune + even).trim() || 'none';
    vx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh);
    if (shot.join === 'Glitch' && into < 1) for (let i = 0; i < 9; i++) { const y = Math.random() * h, band = h * (0.02 + Math.random() * 0.05); vx.drawImage(view, 0, y, w, band, (Math.random() - 0.5) * w * 0.18 * (1 - into), y, w, band); }
    vx.restore();
    if (shot.join === 'Flash' && into < 1) { vx.save(); vx.globalAlpha = 1 - into; vx.fillStyle = '#fff'; vx.fillRect(0, 0, w, h); vx.restore(); }
    overlays(time);
    words(shot, at, time);
  }
  function wire() {
    if (!audio) { const ac = new AudioContext(); audio = { ac, tape: ac.createMediaStreamDestination(), clip: ac.createGain(), song: ac.createGain(), done: new WeakSet() }; const level = ac.createDynamicsCompressor(); level.threshold.value = -16; level.ratio.value = 3; level.attack.value = 0.01; level.release.value = 0.2; level.connect(ac.destination); level.connect(audio.tape); [audio.clip, audio.song].forEach(g => g.connect(level)); }
    const hook = (m, to) => { if (m && !audio.done.has(m)) { audio.done.add(m); audio.ac.createMediaElementSource(m).connect(to); } };
    cuts.forEach(q => hook(q.clip.v, audio.clip)); songs.forEach(q => hook(q.a, audio.song));
    audio.clip.gain.value = SET.volume / 100; audio.song.gain.value = SET.music / 100;
    return audio;
  }
  const stop = () => { if (run) run.stop = true; };
  // plays every shot onto the screen; used both to watch and to record
  async function play(say, saving) {
    if (!cuts.length) throw new Error('Press "Make my film" first.');
    stop(); const me = run = { stop: false }; size(); const a = wire(); if (a.ac.state === 'suspended') await Promise.race([a.ac.resume(), wait(500)]);
    const total = cuts.reduce((n, q) => n + (q.to - q.from) / q.speed, 0), gain = a.song.gain, now = a.ac.currentTime, loud = SET.music / 100;
    gain.cancelScheduledValues(now); gain.setValueAtTime(SET.fade ? 0 : loud, now);
    if (SET.fade) { gain.linearRampToValueAtTime(loud, now + 1); gain.setValueAtTime(loud, now + Math.max(1, total - 2)); gain.linearRampToValueAtTime(0, now + Math.max(1.1, total)); }
    let on = null;
    // one song after another, round again if the film is longer
    const sing = (i) => { if (me.stop || !songs.length) return; const q = songs[i % songs.length]; on = q.a; on.currentTime = Math.min(q.from, Math.max(0, (on.duration || 1e9) - 0.5)); on.onended = () => sing(i + 1); on.play().catch(() => {}); };
    sing(0);
    for (let i = 0; i < cuts.length && !me.stop; i++) {
      const q = cuts[i], v = q.clip.v, len = (q.to - q.from) / q.speed;
      lx.drawImage(view, 0, 0);
      const t0 = a.ac.currentTime, vol = SET.volume / 100; a.clip.gain.cancelScheduledValues(t0); a.clip.gain.setValueAtTime(0, t0); a.clip.gain.linearRampToValueAtTime(vol, t0 + 0.06);
      if (v) { await seek(v, q.from); v.playbackRate = q.speed; try { await v.play(); } catch (e) { v.muted = true; await v.play().catch(() => {}); } }
      say((saving ? 'Saving' : 'Playing') + ' shot ' + (i + 1) + ' of ' + cuts.length);
      const began = performance.now(), before = cuts.slice(0, i).reduce((n, c) => n + (c.to - c.from) / c.speed, 0);
      for (let at = 0; at < len && !me.stop; at = (performance.now() - began) / 1000) {
        if (v && q.ramp) v.playbackRate = clamp(q.speed * (at > len * 0.35 && at < len * 0.65 ? 0.4 : 1.6), 0.25, 4);
        if (v && q.freeze && at > len * 0.55 && !v.paused) v.pause();
        frame(q, at, before + at); playhead(before + at); await new Promise(r => setTimeout(r, 1000 / FPS));
      }
      if (v) v.pause();
    }
    if (on) { on.onended = null; on.pause(); }
    if (run === me) run = null;
    return !me.stop;
  }
  async function save(say, hold) {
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
    if (!hold) { api.download(blob, 'my-film.' + ext); say('Saved my-film.' + ext + ', ' + (blob.size / 1048576).toFixed(1) + ' MB.'); }
    blob.ext = ext; return blob;
  }

  /* ---------------------------------------------------------------- THE WORKSPACE */
  // One screen, three places: what you have on the left, the film in the middle, what you can change on the right
  const box = dialog('editorDialog', 'Video editor'), status = el('p', 'vs-status'), controls = [];
  status.setAttribute('role', 'status');
  box.d.dataset.keep = '1';
  const say = (t) => { status.textContent = t; };
  const tryIt = (fn) => async () => { try { await fn(); } catch (e) { say(e.message); } };
  const picker = el('input'); picker.type = 'file'; picker.multiple = true; picker.hidden = true;
  async function make() { await auto(say); sel = 0; showCuts(); if (cuts.length) { size(); frame(cuts[0], SET.joinTime); } }
  // the AI gets to work by itself as soon as there is something to cut
  async function take(files) {
    let added = 0;
    for (const f of files) { try { say('Opening ' + f.name + '…'); if (await addFile(await window.StudioFormats.open(f, say), say) !== 'music') added++; } catch (e) { say(e.message); } }
    showMedia();
    if (added) await make();
  }
  if (picker.accept) picker.accept += ',' + window.StudioFormats.ACCEPT;
  picker.addEventListener('change', () => { take([...picker.files]).catch(e => say(e.message)); picker.value = ''; });
  const tunes = el('div', 'stack'), media = el('div', 'vs-media'), musicPick = el('input'); musicPick.type = 'file'; musicPick.multiple = true; musicPick.hidden = true;
  musicPick.addEventListener('change', async () => { const files = [...musicPick.files]; musicPick.value = ''; for (const f of files) { try { say('Opening ' + f.name + '…'); await addMusic(f, say); } catch (e) { say(e.message || 'That file could not be read.'); } } });
  function showMedia() {
    media.textContent = '';
    clips.forEach(c => { const m = el('div', 'vs-clip'), img = el('img'); img.alt = ''; img.src = c.thumb || (c.img ? c.img.src : 'data:,'); m.append(img, el('span', '', c.name)); m.title = c.name; media.append(m); });
    if (!clips.length) media.append(el('p', 'hint', 'Drop videos, photos or music anywhere on this screen.'));
  }
  function showSongs() {
    tunes.textContent = '';
    songs.forEach((q, i) => {
      const row = el('div', 'vs-song'), start = el('input', 'field'), l = el('label', 'fld', 'Starts at (s)');
      start.type = 'number'; start.min = '0'; start.step = '1'; start.value = q.from; start.setAttribute('aria-label', 'Start ' + q.name + ' at, seconds'); start.addEventListener('change', () => { q.from = Math.max(0, +start.value || 0); }); l.append(start);
      row.append(el('strong', '', q.name.slice(0, 28)), l, button('Remove', () => { q.a.pause(); songs.splice(i, 1); showSongs(); }, 'btn small'));
      tunes.append(row);
    });
  }
  const subPick = el('input'); subPick.type = 'file'; subPick.accept = '.srt,.vtt'; subPick.hidden = true;
  subPick.addEventListener('change', async () => { const f = subPick.files[0]; subPick.value = ''; if (!f) return; const n = subtitles(await f.text()); say(n ? n + ' subtitles loaded.' : 'No subtitles found in that file.'); });
  // Show the change on the frame you are looking at, as you make it
  let soon = 0;
  const preview = () => { if (soon || run || !cuts.length) return; soon = requestAnimationFrame(() => { soon = 0; const q = cuts[sel] || cuts[0]; size(); frame(q, SET.joinTime, 1); }); };
  function control(key, label, options, range) {
    let w, i, val;
    if (range) {
      w = el('div', 'ctl'); const top = el('div', 'ctl-top'); val = el('span', 'val');
      i = el('input', 'slider'); i.type = 'range'; [i.min, i.max, i.step] = range; i.id = 'vs-' + key; i.dataset.home = SET[key];
      const l = el('label', '', label); l.htmlFor = i.id; top.append(l, val); w.append(top, i);
    } else if (typeof SET[key] === 'boolean' && !options) {
      w = el('label', 'vs-switch'); i = el('input'); i.type = 'checkbox'; w.append(el('span', '', label), i);
    } else {
      w = el('label', 'fld', label);
      if (options) { i = el('select', 'field'); options.forEach(v => { const o = el('option', '', String(v)); o.value = v; i.append(o); }); }
      else { i = el('input', 'field'); i.type = String(SET[key])[0] === '#' ? 'color' : 'text'; }
      w.append(i);
    }
    i.setAttribute('aria-label', label);
    const show = () => { if (val) val.textContent = SET[key]; if (i.type === 'checkbox') { i.checked = SET[key]; return; } if (options && ![...i.options].some(o => o.value === String(SET[key]))) { const o = el('option', '', String(SET[key])); o.value = SET[key]; i.append(o); } i.value = SET[key]; };
    const take = () => { SET[key] = i.type === 'checkbox' ? i.checked : typeof SET[key] === 'number' ? +i.value : i.value; if (val) val.textContent = SET[key]; preview(); };
    i.addEventListener('input', take); i.addEventListener('change', take);
    show(); controls.push(show); return w;
  }
  const grid = (...kids) => { const g = el('div', 'grid2'); g.append(...kids); return g; };
  const group = (title, ...kids) => { const s = el('section', 'vs-group'); if (title) s.append(el('h4', '', title)); s.append(...kids); return s; };

  /* the timeline: press a shot to pick it, drag it to move it, drag its right edge to make it longer or shorter */
  const track = el('div', 'vs-track'); track.setAttribute('role', 'list'); track.setAttribute('aria-label', 'Timeline');
  const ruler = el('div', 'vs-ruler'), head = el('div', 'vs-playhead'), lane = el('div', 'vs-lane'), clock = el('span', 'vs-clock');
  let sel = 0, PX = 46;
  const len = (q) => (q.to - q.from) / q.speed, most = (q) => q.clip.v ? q.clip.dur : 600;
  const moveShot = (i, j) => { j = clamp(j, 0, cuts.length - 1); if (j === i) return i; cuts.splice(j, 0, cuts.splice(i, 1)[0]); return j; };
  const trimShot = (q, seconds) => { q.to = clamp(q.from + seconds * q.speed, q.from + 0.3 * q.speed, most(q)); };
  const zoom = el('input', 'slider'); zoom.type = 'range'; zoom.min = 12; zoom.max = 160; zoom.step = 1; zoom.value = PX; zoom.setAttribute('aria-label', 'Timeline zoom');
  zoom.addEventListener('input', () => { PX = +zoom.value; drawTrack(); });
  const stamp = (s) => Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0');
  function playhead(t) { head.style.transform = 'translateX(' + t * PX + 'px)'; clock.textContent = stamp(t) + ' / ' + stamp(whole()); }
  const pick = (i) => { sel = clamp(i, 0, Math.max(0, cuts.length - 1)); [...track.children].forEach((b, n) => b.setAttribute('aria-current', n === sel)); showShot(); };
  function drawTrack(focus) {
    track.textContent = ''; ruler.textContent = '';
    const total = whole(), every = PX < 30 ? 5 : PX < 70 ? 2 : 1;
    for (let s = 0; s <= total; s += every) { const m = el('span', '', s + 's'); m.style.left = s * PX + 'px'; ruler.append(m); }
    let at = 0;
    cuts.forEach((q, i) => {
      const block = el('div', 'vs-shot'), edge = el('span', 'vs-edge'), name = el('b', '', (i + 1) + ' · ' + len(q).toFixed(1) + 's');
      block.tabIndex = 0; block.setAttribute('role', 'listitem'); block.setAttribute('aria-current', i === sel); block.setAttribute('aria-label', 'Shot ' + (i + 1) + ', ' + q.clip.name + ', ' + len(q).toFixed(1) + ' seconds. Arrows move it, shift and arrows change its length, delete removes it.');
      block.style.width = len(q) * PX + 'px';
      if (q.clip.thumb || q.clip.img) block.style.backgroundImage = 'url("' + (q.clip.thumb || q.clip.img.src) + '")';
      block.append(name, edge);
      block.addEventListener('pointerdown', (e) => {
        e.preventDefault(); block.focus({ preventScroll: true }); block.setPointerCapture(e.pointerId);
        const trimming = e.target === edge, x0 = e.clientX, was = len(q); let dx = 0;
        pick(i); playhead(cuts.slice(0, i).reduce((n, c) => n + len(c), 0));
        const move = (m) => { dx = m.clientX - x0; if (trimming) { trimShot(q, was + dx / PX); block.style.width = len(q) * PX + 'px'; name.textContent = (i + 1) + ' · ' + len(q).toFixed(1) + 's'; } else if (Math.abs(dx) > 4) { block.style.transform = 'translateX(' + dx + 'px)'; block.classList.add('lift'); } };
        const up = () => {
          block.removeEventListener('pointermove', move); block.removeEventListener('pointerup', up); block.removeEventListener('pointercancel', up);
          if (!trimming && Math.abs(dx) > 8) { const centre = block.offsetLeft + dx + block.offsetWidth / 2; const j = [...track.children].filter(o => o !== block && o.offsetLeft + o.offsetWidth / 2 < centre).length; sel = moveShot(i, j); showCuts(); }
          else { block.style.transform = ''; block.classList.remove('lift'); if (trimming) showCuts(); else { size(); frame(q, SET.joinTime); } }
        };
        block.addEventListener('pointermove', move); block.addEventListener('pointerup', up); block.addEventListener('pointercancel', up);
      });
      block.addEventListener('keydown', (e) => {
        const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; let j = i;
        if (step && e.shiftKey) trimShot(q, len(q) + step * 0.2); else if (step) j = moveShot(i, i + step); else if (e.key === 'Delete') cuts.splice(i, 1); else return;
        e.preventDefault(); sel = Math.min(j, cuts.length - 1); showCuts(Math.max(0, sel));
      });
      track.append(block);
      at += len(q);
    });
    playhead(cuts.slice(0, sel).reduce((n, c) => n + len(c), 0));
    if (focus !== undefined && track.children[focus]) track.children[focus].focus();
  }
  const shotBox = el('div', 'stack');
  function showShot() {
    shotBox.textContent = '';
    const q = cuts[sel], i = sel;
    if (!q) { shotBox.append(el('p', 'hint', 'Make your film first, then press a shot on the timeline.')); return; }
    const field = (label, node) => { const l = el('label', 'fld', label); node.setAttribute('aria-label', label); l.append(node); return l; };
    const again = () => { size(); frame(q, SET.joinTime); };
    const range = (label, value, min, max, step, fn) => {
      const w = el('div', 'ctl'), top = el('div', 'ctl-top'), v = el('span', 'val', value.toFixed(1)), r = el('input', 'slider'), l = el('label', '', label);
      r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = value; r.setAttribute('aria-label', label);
      r.addEventListener('input', () => { fn(+r.value); v.textContent = (+r.value).toFixed(1); preview(); });
      r.addEventListener('change', () => { drawTrack(); });
      top.append(l, v); w.append(top, r); return w;
    };
    const opts = (list, value, fn) => { const s = el('select', 'field'); list.forEach(v => { const o = el('option', '', String(v)); o.value = v; s.append(o); }); s.value = value; s.addEventListener('change', () => { fn(s.value); drawTrack(); again(); }); return s; };
    const words = el('input', 'field'); words.type = 'text'; words.value = q.text; words.addEventListener('input', () => { q.text = words.value; preview(); });
    const end = q.clip.v ? q.clip.dur : 60;
    const move = (d) => { sel = moveShot(i, i + d); showCuts(); };
    shotBox.append(el('p', 'vs-name', 'Shot ' + (i + 1) + ' of ' + cuts.length + ' · ' + q.clip.name),
      range('Starts at', q.from, 0, end, 0.1, v => { q.from = clamp(v, 0, q.to - 0.2); }), range('Ends at', q.to, 0, end, 0.1, v => { q.to = clamp(v, q.from + 0.2, end); }),
      grid(field('Speed', opts([0.25, 0.5, 1, 1.5, 2, 4], q.speed, v => { q.speed = +v; })), field('Transition in', opts(JOINS, q.join, v => { q.join = v; }))),
      grid(field('Colour', opts(Object.keys(COLOURS), q.colour, v => { q.colour = v; })), field('Words on screen', words)),
      grid(button('◀ Earlier', () => move(-1), 'btn block'), button('Later ▶', () => move(1), 'btn block')),
      button('Remove this shot', () => { cuts.splice(i, 1); sel = Math.max(0, i - 1); showCuts(); }, 'btn block'));
  }
  function showCuts(focus) {
    sel = clamp(focus !== undefined ? focus : sel, 0, Math.max(0, cuts.length - 1));
    drawTrack(focus);
    showShot();
    box.d.classList.toggle('vs-empty', !cuts.length);
    showMedia();
  }
  function clear() { stop(); clips.length = 0; cuts = []; songs.length = 0; cues = []; past.length = 0; sel = 0; postPanel.textContent = ''; showSongs(); showCuts(); vx.clearRect(0, 0, view.width, view.height); say(''); }
  /* ---------------------------------------------------------------- POSTING */
  // each place: the shape and longest length that suit it, and where its upload page is
  const PLACES = {
    TikTok: ['Tall 9:16', 45, 'https://www.tiktok.com/tiktokstudio/upload', ['fyp', 'foryou']],
    'Instagram Reels': ['Tall 9:16', 45, 'https://www.instagram.com/', ['reels', 'explore']],
    'YouTube Shorts': ['Tall 9:16', 59, 'https://www.youtube.com/upload', ['shorts']],
    YouTube: ['Wide 16:9', 180, 'https://www.youtube.com/upload', ['video']],
    Facebook: ['Tall 9:16', 60, 'https://www.facebook.com/reels/create', ['reels']]
  };
  const postPanel = el('div', 'stack'), where = el('select', 'field'); where.setAttribute('aria-label', 'Where to post');
  Object.keys(PLACES).forEach(n => { const o = el('option', '', n); o.value = n; where.append(o); });
  async function post(place) {
    if (!PLACES[place]) place = where.value; where.value = place;
    const [shape, longest, url, tags] = PLACES[place];
    if (!clips.length) throw new Error('Add your videos or photos first, then press Post.');
    open(); postPanel.textContent = '';
    if (SET.shape !== shape || SET.length > longest || !cuts.length) { set({ shape, length: Math.min(SET.length, longest) }); await make(); }
    tab('Post'); say('Making your ' + place + ' video. Keep this page in front.');
    const blob = await save(say, true); if (!blob) return null;
    const name = 'my-' + place.toLowerCase().replace(/ /g, '-') + '.' + blob.ext, file = new File([blob], name, { type: blob.type });
    const about = SET.title || 'Made this today', words = el('textarea', 'field'); words.rows = 4; words.setAttribute('aria-label', 'Caption');
    words.value = about + '\nWatch to the end. What would you have done?\n' + tags.concat('madeathome', 'behindthescenes').map(t => '#' + t).join(' ');
    const sheet = !!(navigator.canShare && navigator.canShare({ files: [file] })) && /Android|iPhone|iPad/i.test(navigator.userAgent);
    const go = button(sheet ? 'Post to ' + place : 'Open ' + place + ' to post', async () => {
      const copied = navigator.clipboard ? navigator.clipboard.writeText(words.value).then(() => true, () => false) : Promise.resolve(false);
      if (sheet) { try { await navigator.share({ files: [file], text: words.value }); say('Sent to the app. Press Post there.'); } catch (e) { if (e.name !== 'AbortError') say(e.message); } return; }
      api.download(blob, name); window.open(url, '_blank', 'noopener');
      say(((await copied) ? 'Caption copied. ' : 'Copy the caption above. ') + 'On the ' + place + ' page, drag in ' + name + ' from your downloads, paste, and press Post.');
    }, 'btn primary block');
    postPanel.append(el('p', 'hint', 'Your video is ready. Change the caption if you like.'), words, go);
    say('Ready. One press below.'); go.scrollIntoView({ block: 'center' });
    return { blob, name, caption: words.value };
  }
  const postButton = button('Make it and post', tryIt(() => post()), 'btn primary block');
  const TABS = {
    Film: [group('Your film', grid(control('shape', 'Shape', Object.keys(SHAPES)), control('length', 'Length (s)', [10, 15, 30, 45, 60, 90, 180])), grid(control('style', 'Style', Object.keys(STYLES)), control('title', 'Title'))),
      button('Make my film', tryIt(make), 'btn primary block'),
      group('Cutting', control('pace', 'Seconds per shot (0 = choose for me)', null, [0, 8, 0.1]), grid(control('speed', 'Clip speed', ['Auto', 0.5, 1, 1.5, 2]), control('order', 'Order', ['Auto', 'As filmed', 'Best first', 'As chosen'])), grid(control('join', 'Transitions', ['Auto'].concat(JOINS)), control('fill', 'Framing', ['Fill the frame', 'Show all of it'])), control('joinTime', 'Transition length (s)', null, [0.1, 1.5, 0.05]), control('creativity', 'How creative', null, [0, 100, 1]), control('flair', 'Let the AI add effects'), control('punch', 'Punch in between cuts'), control('zoom', 'Slow zoom on photos'))],
    Look: [group('Colour', control('colour', 'Look', ['Auto'].concat(Object.keys(COLOURS))), control('bright', 'Brightness', null, [50, 150, 1]), control('contrast', 'Contrast', null, [50, 150, 1]), control('saturation', 'Colour strength', null, [0, 200, 1]), control('match', 'Even out the light')),
      group('Finish', control('bars', 'Cinema bars'), control('grain', 'Film grain'), control('vignette', 'Dark edges'), control('progress', 'Progress bar'), control('pulse', 'Bump on the beat'))],
    Sound: [group('Levels', control('volume', 'Clip sound', null, [0, 100, 1]), control('music', 'Music', null, [0, 100, 1]), control('fade', 'Fade the music in and out'), control('beat', 'Cut to the music beat')),
      group('Music', button('Add music (any format)', () => musicPick.click(), 'btn block'), tunes)],
    Text: [group('Words and subtitles', control('captions', 'Show words'), button('Choose a font (public library)', () => api.fonts.pick(useFont), 'btn block'),
      control('textSize', 'Size', null, [50, 220, 5]), grid(control('textColour', 'Colour'), control('edgeColour', 'Outline or box')), grid(control('textPos', 'Where', ['Bottom', 'Middle', 'Top']), control('textAnim', 'Appears', ['Fade', 'Pop', 'Typewriter', 'None'])), control('textBox', 'Box behind the words'), control('allCaps', 'ALL CAPITALS')),
      group('Cards', control('titleCard', 'Title at the start'), control('countdown', '3, 2, 1 at the start'), control('endCard', 'Card at the end'), control('ending', 'Ending words'), control('handle', 'Your name in the corner')),
      group('Subtitle file', button('Open .srt or .vtt', () => subPick.click(), 'btn block'), button('Remove subtitles', () => { cues = []; say('Subtitles removed.'); }, 'btn block'))],
    Shot: [shotBox],
    Post: [group('Save or share', button('Save the film', tryIt(() => save(say)), 'btn primary block'), where, postButton, postPanel)]
  };
  const tabs = el('div', 'vs-tabs'), panels = {};
  tabs.setAttribute('role', 'tablist');
  const inspector = el('aside', 'vs-inspector');
  inspector.append(tabs);
  function tab(name) { Object.entries(panels).forEach(([n, p]) => { p.hidden = n !== name; }); [...tabs.children].forEach(b => b.setAttribute('aria-selected', b.textContent === name)); }
  Object.entries(TABS).forEach(([name, kids]) => {
    const b = button(name, () => tab(name), 'vs-tab'), p = el('div', 'vs-panel'); b.setAttribute('role', 'tab'); p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-label', name);
    p.append(...kids); panels[name] = p; tabs.append(b); inspector.append(p);
  });
  const toggle = () => { if (run) stop(); else tryIt(() => play(say))(); };
  const left = el('aside', 'vs-left'), centre = el('div', 'vs-centre'), stage = el('div', 'vs-stage'), bar = el('div', 'vs-transport'), under = el('div', 'vs-timeline');
  left.append(button('+ Videos or photos', () => picker.click(), 'btn primary block'), button('+ Music', () => musicPick.click(), 'btn block'), picker, musicPick, subPick, media, button('Start over', clear, 'btn small'));
  view.style.cssText = '';
  view.className = 'vs-view';
  const blank = el('div', 'vs-blank'); blank.append(el('h4', '', 'Drop your clips here'), el('p', '', 'Videos, photos and music. Your film is cut for you, then change anything you like.'), button('Choose files', () => picker.click(), 'btn primary'));
  stage.append(view, blank);
  bar.append(button('▶ Play / Stop', toggle, 'btn'), clock, el('span', 'vs-gap'), el('span', 'hint', 'Zoom'), zoom);
  lane.append(ruler, track, head);
  under.append(lane);
  centre.append(stage, bar, under, status);
  const top = box.body.previousElementSibling;
  top.classList.add('vs-top');
  top.querySelector('button').before(button('Export', () => tab('Post'), 'btn primary'));
  box.body.classList.remove('stack');
  box.body.classList.add('vs');
  box.body.append(left, centre, inspector);
  box.d.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); });
  box.d.addEventListener('drop', (e) => { e.preventDefault(); e.stopPropagation(); take([...e.dataTransfer.files]).catch(x => say(x.message)); });
  box.d.addEventListener('keydown', (e) => { if (e.key === ' ' && !e.target.closest('input, select, textarea, button, summary')) { e.preventDefault(); toggle(); } });
  tab('Film'); showCuts();
  const open = () => { if (!box.d.open) box.d.showModal(); };
  box.d.addEventListener('close', stop);
  // It has its own place in the tool rail
  const rail = document.querySelector('.rail [data-tool=magazine]');
  if (rail) { const b = el('button', 'tool'); b.type = 'button'; b.id = 'btnVideo'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="5" width="13" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3z"/></svg><span>Video</span>'; b.addEventListener('click', open); rail.before(b); }
  // setting things from outside: the Ask box and other AIs use this
  function set(o) { Object.keys(o).forEach(k => { if (k in SET) SET[k] = typeof SET[k] === 'number' ? (isFinite(+o[k]) ? +o[k] : SET[k]) : typeof SET[k] === 'boolean' ? !!o[k] : String(o[k]); }); if (!SHAPES[SET.shape]) SET.shape = 'Wide 16:9'; if (!(SET.style in STYLES)) SET.style = 'Let the AI choose'; if (SET.colour !== 'Auto' && !(SET.colour in COLOURS)) SET.colour = 'Auto'; if (SET.join !== 'Auto' && !JOINS.includes(SET.join)) SET.join = 'Auto'; SET.length = clamp(SET.length, 3, 600); controls.forEach(f => f()); }
  // for saving whole projects: the settings and the files themselves
  const data = () => ({ set: { ...SET }, clips: clips.map(c => c.file).filter(Boolean), songs: songs.filter(q => q.file).map(q => ({ file: q.file, from: q.from })), cues: JSON.parse(JSON.stringify(cues)) });
  async function load(d) {
    clear(); set(d.set || {});
    for (const f of d.clips || []) await addFile(f);
    for (const q of d.songs || []) { await addMusic(q.file); songs[songs.length - 1].from = q.from; }
    cues = d.cues || []; showSongs();
  }
  return { data, load, open, set, settings: () => ({ ...SET }), post: (p) => post(p).catch(e => { say(e.message); return null; }), lighting, edit, script, add: take, addFile, subtitles, useFont, addMusic, convert, songs: () => songs, auto: make, save: () => save(say), play: () => play(say), stop, plan, clear, SHAPES: Object.keys(SHAPES), STYLES: Object.keys(STYLES), COLOURS: Object.keys(COLOURS), JOINS, count: () => clips.length, track, cuts: () => cuts, status: () => status.textContent };
};
