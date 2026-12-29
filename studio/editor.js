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
  const SET = { shape: 'Wide 16:9', length: 30, style: 'Let the AI choose', pace: 0, speed: 'Auto', join: 'Auto', joinTime: 0.5, colour: 'Auto', bright: 100, contrast: 100, saturation: 100, order: 'Auto', captions: true, title: '', ending: '', volume: 100, music: 40, font: 'system-ui', textSize: 100, textColour: '#ffffff', edgeColour: '#000000', textBox: false, textPos: 'Bottom', textAnim: 'Fade', allCaps: false, fade: true, zoom: true, fill: 'Fill the frame', creativity: 40 };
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
    songs.push({ name: file.name || 'music', a, from: 0, converted });
    showSongs();
    say('Music added: ' + file.name + (converted ? ' (converted so it plays here).' : '.'));
    return converted;
  }

  async function addFile(file, say) {
    const kind = kindOf(file), name = file.name || 'clip';
    if (kind === 'sound' || kind === 'other') { await addMusic(file, say || (() => {})); return 'music'; }
    const url = URL.createObjectURL(file);
    if (kind === 'picture') { const img = new Image(); img.src = url; await img.decode(); clips.push({ name, img, dur: 0, looks: [] }); }
    else {
      const v = document.createElement('video'); v.preload = 'auto'; v.playsInline = true; v.src = url;
      await once(v, 'loadeddata', name + ' could not be read.');
      // recordings made in a browser often have no length until you jump to the end
      if (!isFinite(v.duration)) { const got = once(v, 'durationchange'); v.currentTime = 1e7; await Promise.race([got, wait(3000)]); await seek(v, 0); }
      clips.push({ name, v, dur: isFinite(v.duration) ? v.duration : 5, looks: null });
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
    // photos can simply stay up longer to reach the length asked for
    const stills = shots.filter(q => q.clip.img); if (stills.length && total < o.length - 0.4) { const more = Math.min(6, (o.length - total) / stills.length); stills.forEach(q => { q.to += more; total += more; }); }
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
  // the words on screen: a subtitle file wins, otherwise the shot's own words
  function words(shot, at, time) {
    const cue = time === undefined ? null : cues.find(c => time >= c.a && time < c.b);
    let text = cue ? cue.text : shot.text; if (!text) return;
    if (SET.allCaps) text = text.toUpperCase();
    const w = view.width, h = view.height, px = Math.round(Math.min(w, h) * 0.07 * SET.textSize / 100), t = cue ? time - cue.a : at, k = clamp(t / 0.35, 0, 1);
    if (SET.textAnim === 'Typewriter') text = text.slice(0, Math.ceil(t * 22));
    vx.save(); vx.font = '700 ' + px + 'px "' + SET.font + '", system-ui, sans-serif'; vx.textAlign = 'center'; vx.textBaseline = 'middle'; vx.lineJoin = 'round';
    const lines = []; text.split('\n').forEach(p => { let l = ''; p.split(/\s+/).forEach(word => { const n = l ? l + ' ' + word : word; if (l && vx.measureText(n).width > w * 0.9) { lines.push(l); l = word; } else l = n; }); lines.push(l); });
    const lh = px * 1.25, y = SET.textPos === 'Top' ? h * 0.1 + lh / 2 : SET.textPos === 'Middle' ? h / 2 - (lines.length - 1) * lh / 2 : h * 0.88 - (lines.length - 1) * lh;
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
  async function useFont(name) { const f = await api.fonts.load(name); SET.font = f; controls.forEach(fn => fn()); if (cuts.length) { size(); frame(cuts[0], SET.joinTime); } return f; }
  function frame(shot, at, time) {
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
    words(shot, at, time);
  }
  function wire() {
    if (!audio) { const ac = new AudioContext(); audio = { ac, tape: ac.createMediaStreamDestination(), clip: ac.createGain(), song: ac.createGain(), done: new WeakSet() }; [audio.clip, audio.song].forEach(g => { g.connect(ac.destination); g.connect(audio.tape); }); }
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
      if (v) { await seek(v, q.from); v.playbackRate = q.speed; try { await v.play(); } catch (e) { v.muted = true; await v.play().catch(() => {}); } }
      say((saving ? 'Saving' : 'Playing') + ' shot ' + (i + 1) + ' of ' + cuts.length);
      const began = performance.now(), before = cuts.slice(0, i).reduce((n, c) => n + (c.to - c.from) / c.speed, 0);
      for (let at = 0; at < len && !me.stop; at = (performance.now() - began) / 1000) { frame(q, at, before + at); await wait(1000 / FPS); }
      if (v) v.pause();
    }
    if (on) { on.onended = null; on.pause(); }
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
  const picker = el('input'); picker.type = 'file'; picker.multiple = true; picker.hidden = true;
  async function make() { await auto(say); showCuts(); if (cuts.length) { size(); frame(cuts[0], SET.joinTime); } }
  // the AI gets to work by itself as soon as there is something to cut
  async function take(files) {
    let added = 0;
    for (const f of files) { try { say('Opening ' + f.name + '…'); if (await addFile(f, say) !== 'music') added++; } catch (e) { say(e.message); } }
    if (added) await make();
  }
  picker.addEventListener('change', () => { take([...picker.files]).catch(e => say(e.message)); picker.value = ''; });
  const tunes = el('div', 'stack'), musicPick = el('input'); musicPick.type = 'file'; musicPick.multiple = true; musicPick.hidden = true;
  musicPick.addEventListener('change', async () => { const files = [...musicPick.files]; musicPick.value = ''; for (const f of files) { try { say('Opening ' + f.name + '…'); await addMusic(f, say); } catch (e) { say(e.message || 'That file could not be read.'); } } });
  function showSongs() {
    tunes.textContent = '';
    songs.forEach((q, i) => {
      const row = el('div', 'grid2'), start = el('input', 'field'), l = el('label', 'fld', (i + 1) + '. ' + q.name.slice(0, 26) + ': start at (s)');
      start.type = 'number'; start.min = '0'; start.step = '1'; start.value = q.from; start.setAttribute('aria-label', 'Start ' + q.name + ' at, seconds'); start.addEventListener('change', () => { q.from = Math.max(0, +start.value || 0); }); l.append(start);
      row.append(l, button('Remove song', () => { q.a.pause(); songs.splice(i, 1); showSongs(); }, 'btn block'));
      tunes.append(row);
    });
  }
  const subPick = el('input'); subPick.type = 'file'; subPick.accept = '.srt,.vtt'; subPick.hidden = true;
  subPick.addEventListener('change', async () => { const f = subPick.files[0]; subPick.value = ''; if (!f) return; const n = subtitles(await f.text()); say(n ? n + ' subtitles loaded.' : 'No subtitles found in that file.'); });
  function control(key, label, options, range) {
    const w = el('label', 'fld', label); let i;
    if (options) { i = el('select', 'field'); options.forEach(v => { const o = el('option', '', String(v)); o.value = v; i.append(o); }); }
    else if (range) { i = el('input'); i.type = 'range'; [i.min, i.max, i.step] = range; }
    else if (typeof SET[key] === 'boolean') { i = el('input'); i.type = 'checkbox'; }
    else { i = el('input', 'field'); i.type = String(SET[key])[0] === '#' ? 'color' : 'text'; }
    i.setAttribute('aria-label', label); w.append(i);
    const show = () => { if (i.type === 'checkbox') { i.checked = SET[key]; return; } if (options && ![...i.options].some(o => o.value === String(SET[key]))) { const o = el('option', '', String(SET[key])); o.value = SET[key]; i.append(o); } i.value = SET[key]; };
    i.addEventListener('change', () => { SET[key] = i.type === 'checkbox' ? i.checked : typeof SET[key] === 'number' ? +i.value : i.value; });
    show(); controls.push(show); return w;
  }
  const fold = (title, ...kids) => { const d = el('details', 'sec'), s = el('summary'), b = el('div', 'sec-body stack'); s.append(el('h3', '', title)); b.append(...kids); d.append(s, b); return d; };
  const grid = (...kids) => { const g = el('div', 'grid2'); g.append(...kids); return g; };
  // the timeline: drag a block to move it, drag its right edge to make it longer or shorter
  const track = el('div'); track.setAttribute('role', 'list'); track.setAttribute('aria-label', 'Timeline'); track.style.cssText = 'display:flex;gap:3px;overflow-x:auto;padding:4px 0;touch-action:pan-x;min-height:58px';
  const PX = 46, len = (q) => (q.to - q.from) / q.speed, most = (q) => q.clip.v ? q.clip.dur : 600;
  const moveShot = (i, j) => { j = clamp(j, 0, cuts.length - 1); if (j === i) return i; cuts.splice(j, 0, cuts.splice(i, 1)[0]); return j; };
  const trimShot = (q, seconds) => { q.to = clamp(q.from + seconds * q.speed, q.from + 0.3 * q.speed, most(q)); };
  function drawTrack(focus) {
    track.textContent = '';
    cuts.forEach((q, i) => {
      const block = el('div'), edge = el('span');
      block.tabIndex = 0; block.setAttribute('role', 'listitem'); block.setAttribute('aria-label', 'Shot ' + (i + 1) + ', ' + q.clip.name + ', ' + len(q).toFixed(1) + ' seconds. Arrows move it, shift and arrows change its length, delete removes it.');
      block.textContent = (i + 1) + ' · ' + len(q).toFixed(1) + 's';
      block.style.cssText = 'position:relative;flex:0 0 ' + Math.max(48, len(q) * PX) + 'px;height:52px;border-radius:6px;background:hsl(' + (clips.indexOf(q.clip) * 67 + 210) % 360 + ',45%,32%);color:#fff;font-size:12px;padding:6px;cursor:grab;touch-action:none;user-select:none;overflow:hidden';
      edge.style.cssText = 'position:absolute;right:0;top:0;bottom:0;width:14px;background:#ffffff55;cursor:ew-resize';
      block.append(edge);
      block.addEventListener('pointerdown', (e) => {
        e.preventDefault(); block.setPointerCapture(e.pointerId);
        const trimming = e.target === edge, x0 = e.clientX, was = len(q); let dx = 0;
        const move = (m) => { dx = m.clientX - x0; if (trimming) { trimShot(q, was + dx / PX); block.style.flexBasis = Math.max(48, len(q) * PX) + 'px'; block.firstChild.textContent = (i + 1) + ' · ' + len(q).toFixed(1) + 's'; } else block.style.transform = 'translateX(' + dx + 'px)'; };
        const up = () => {
          block.removeEventListener('pointermove', move); block.removeEventListener('pointerup', up); block.removeEventListener('pointercancel', up);
          if (!trimming && Math.abs(dx) > 8) { const at = block.offsetLeft + dx + block.offsetWidth / 2; const j = [...track.children].filter(o => o !== block && o.offsetLeft + o.offsetWidth / 2 < at).length; moveShot(i, j); }
          else if (!trimming) { size(); frame(q, SET.joinTime); }
          showCuts();
        };
        block.addEventListener('pointermove', move); block.addEventListener('pointerup', up); block.addEventListener('pointercancel', up);
      });
      block.addEventListener('keydown', (e) => {
        const step = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; let j = i;
        if (step && e.shiftKey) trimShot(q, len(q) + step * 0.2); else if (step) j = moveShot(i, i + step); else if (e.key === 'Delete') cuts.splice(i, 1); else return;
        e.preventDefault(); showCuts(Math.min(j, cuts.length - 1));
      });
      track.append(block);
    });
    if (focus !== undefined && track.children[focus]) track.children[focus].focus();
  }
  function showCuts(focus) {
    list.textContent = '';
    drawTrack(focus);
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
  function clear() { stop(); clips.length = 0; cuts = []; songs.length = 0; cues = []; showSongs(); showCuts(); vx.clearRect(0, 0, view.width, view.height); say(''); }
  box.body.append(
    button('Add videos or photos', () => picker.click(), 'btn primary block'), picker,
    button('Add music (any format)', () => musicPick.click(), 'btn block'), musicPick, tunes,
    grid(control('shape', 'Shape', Object.keys(SHAPES)), control('length', 'Length (s)', [10, 15, 30, 45, 60, 90, 180]), control('style', 'Style', Object.keys(STYLES)), control('title', 'Title')),
    button('Make my film', tryIt(make), 'btn primary block'),
    view, track, grid(button('Watch', tryIt(() => play(say)), 'btn block'), button('Stop', stop, 'btn block')),
    button('Save the film', tryIt(() => save(say)), 'btn primary block'), status,
    fold('Words and subtitles',
      button('Choose a font (public library)', () => api.fonts.pick(useFont), 'btn block'),
      grid(control('font', 'Font'), control('textSize', 'Size', null, [50, 220, 5]), control('textColour', 'Colour'), control('edgeColour', 'Outline or box colour'),
        control('textPos', 'Where', ['Bottom', 'Middle', 'Top']), control('textAnim', 'How it appears', ['Fade', 'Pop', 'Typewriter', 'None']), control('textBox', 'Box behind the words'), control('allCaps', 'ALL CAPITALS')),
      button('Open a subtitle file (.srt or .vtt)', () => subPick.click(), 'btn block'), subPick, button('Remove subtitle file', () => { cues = []; say('Subtitles removed.'); }, 'btn block')),
    fold('More AI settings', grid(
      control('pace', 'Seconds per shot (0 = AI)', [0, 0.8, 1.4, 2, 3, 4, 6]), control('speed', 'Clip speed', ['Auto', 0.5, 1, 1.5, 2]),
      control('join', 'Transitions', ['Auto'].concat(JOINS)), control('joinTime', 'Transition length (s)', [0.2, 0.5, 0.8, 1.2]),
      control('colour', 'Colour', ['Auto'].concat(Object.keys(COLOURS))), control('order', 'Order', ['Auto', 'As filmed', 'Best first', 'As chosen']),
      control('bright', 'Brightness', null, [50, 150, 1]), control('contrast', 'Contrast', null, [50, 150, 1]),
      control('saturation', 'Colour strength', null, [0, 200, 1]), control('creativity', 'How creative', null, [0, 100, 1]),
      control('volume', 'Clip sound', null, [0, 100, 1]), control('music', 'Music sound', null, [0, 100, 1]),
      control('fill', 'Framing', ['Fill the frame', 'Show all of it']), control('ending', 'Ending words'),
      control('captions', 'Show words'), control('fade', 'Fade music in and out'), control('zoom', 'Slow zoom on photos'))),
    fold('Change shots by hand', list), button('Start over', clear, 'btn block'));
  const open = () => { if (!box.d.open) box.d.showModal(); };
  box.d.addEventListener('close', stop);
  const host = document.getElementById('panel3D'), b = button('Video editor', open, 'btn block'); if (host) host.prepend(b);
  // setting things from outside: the Ask box and other AIs use this
  function set(o) { Object.keys(o).forEach(k => { if (k in SET) SET[k] = typeof SET[k] === 'number' ? (isFinite(+o[k]) ? +o[k] : SET[k]) : typeof SET[k] === 'boolean' ? !!o[k] : String(o[k]); }); if (!SHAPES[SET.shape]) SET.shape = 'Wide 16:9'; if (!(SET.style in STYLES)) SET.style = 'Let the AI choose'; if (SET.colour !== 'Auto' && !(SET.colour in COLOURS)) SET.colour = 'Auto'; if (SET.join !== 'Auto' && !JOINS.includes(SET.join)) SET.join = 'Auto'; SET.length = clamp(SET.length, 3, 600); controls.forEach(f => f()); }
  return { open, set, settings: () => ({ ...SET }), add: take, addFile, subtitles, useFont, addMusic, convert, songs: () => songs, auto: make, save: () => save(say), play: () => play(say), stop, plan, clear, SHAPES: Object.keys(SHAPES), STYLES: Object.keys(STYLES), COLOURS: Object.keys(COLOURS), JOINS, count: () => clips.length, track, cuts: () => cuts, status: () => status.textContent };
};
