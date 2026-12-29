/* Music studio: build a song from blocks, or change a tune you bring in, then put it in the film.
   All the sound is made on this computer. */
window.StudioMusic = function (api) {
  const { el, button, dialog } = window.StudioPresets;
  const STEPS = 16, ROWS = ['Kick', 'Snare', 'Hat', 'Bass', 'Chord', 'Lead high', 'Lead mid', 'Lead low'];
  const SCALES = { Happy: [0, 2, 4, 7, 9], Sad: [0, 3, 5, 7, 10], Spooky: [0, 1, 4, 6, 7], Dreamy: [0, 2, 4, 6, 9] };
  // style: speed, mood, lead sound, one string a row (x = play)
  const STYLES = {
    'Pop': [112, 'Happy', 'triangle', 'x.......x.......', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'x..x..x.x..x..x.', 'x.......x.......', '..x.......x.....', '....x.......x...', 'x.......x.......'],
    'Hip hop': [86, 'Sad', 'sine', 'x......x..x.....', '....x.......x...', 'x.x.x.x.x.x.x.xx', 'x......x..x.....', 'x...............', '..........x.....', '...x..........x.', '................'],
    'House': [124, 'Happy', 'square', 'x...x...x...x...', '....x.......x...', '..x...x...x...x.', '..x...x...x...x.', '...x.......x....', 'x.....x.....x...', '................', '...x.....x......'],
    'Trap': [140, 'Sad', 'triangle', 'x......x.x......', '........x.......', 'xxxxx.xxxxxxx.xx', 'x......x.x......', 'x...............', '......x.......x.', '...x.......x....', '................'],
    'Lo-fi': [74, 'Dreamy', 'sine', 'x.......x.x.....', '....x.......x...', '..x...x...x...x.', 'x.......x.......', 'x.......x.......', '....x...........', '..........x.....', '.x............x.'],
    'Rock': [132, 'Happy', 'sawtooth', 'x.....x.x.......', '....x.......x...', 'x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.x.', 'x...x...x...x...', '................', 'x.......x..x....', '................'],
    'Spooky': [70, 'Spooky', 'sine', 'x...............', '................', '....x.......x...', 'x.......x.......', 'x...............', '......x.......x.', '...x............', '..........x.....'],
    'Chiptune': [150, 'Happy', 'square', 'x...x...x...x...', '....x.......x...', '..x...x...x...x.', 'x.x.x.x.x.x.x.x.', '................', 'x..x..x...x..x..', '.x..x..x.....x..', '................'],
    'Cinema': [66, 'Sad', 'sawtooth', 'x.......x.......', '............x...', '................', 'x...x...x...x...', 'x.......x.......', '........x.......', '....x.......x...', 'x...............'],
    'Party': [128, 'Happy', 'square', 'x...x...x...x...', '....x..x....x..x', 'x.xxx.xxx.xxx.xx', '.x.x.x.x.x.x.x.x', '..x...x...x...x.', 'x...x.x.....x.x.', '..x.....x.x.....', '................']
  };
  const song = { tempo: 112, mood: 'Happy', wave: 'triangle', key: 0, bars: 8, grid: [], vol: [0.9, 0.6, 0.3, 0.55, 0.3, 0.35, 0.35, 0.35] };
  const load = (name) => { const [tempo, mood, wave, ...rows] = STYLES[name]; Object.assign(song, { tempo, mood, wave, grid: rows.map(r => [...r].map(c => c === 'x')) }); };
  load('Pop');
  const note = (n, base) => { const s = SCALES[song.mood]; return base * Math.pow(2, (s[((n % s.length) + s.length) % s.length] + 12 * Math.floor(n / s.length) + song.key) / 12); };
  function voice(c, out, row, at, step, noise) {
    const g = c.createGain(), v = song.vol[row], bar = Math.floor(step / STEPS), i = step % STEPS; g.connect(out);
    const env = (len) => { g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.001, v), at + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, at + len); };
    const osc = (type, f, len, to) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len); o.connect(g); o.start(at); o.stop(at + len + 0.02); };
    if (row === 0) { env(0.3); osc('sine', 150, 0.3, 40); return; }
    if (row === 1 || row === 2) { const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = row === 1 ? 1500 : 7000; s.connect(f); f.connect(g); env(row === 1 ? 0.18 : 0.05); s.start(at); s.stop(at + 0.2); return; }
    const root = [0, 3, 4, 2][bar % 4], len = 60 / song.tempo / 4;
    if (row === 3) { env(len * 1.8); osc('sawtooth', note(root, 55), len * 1.8); }
    else if (row === 4) { env(len * 6); [0, 2, 4].forEach(k => osc('triangle', note(root + k, 220), len * 6)); }
    else { env(len * 2); osc(song.wave, note(root + (7 - row) * 2 + 2 + (i % 4 === 2 ? 1 : 0), 440), len * 2); }
  }
  const hiss = (c) => { const b = c.createBuffer(1, c.sampleRate / 4, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  async function render() {
    const len = 60 / song.tempo / 4, total = STEPS * song.bars, c = new OfflineAudioContext(2, Math.ceil((total * len + 1) * 44100), 44100), out = c.createDynamicsCompressor(), noise = hiss(c); out.connect(c.destination);
    for (let s = 0; s < total; s++) ROWS.forEach((_, r) => { if (song.grid[r][s % STEPS]) voice(c, out, r, s * len, s, noise); });
    return c.startRendering();
  }
  function wav(buf) {
    const ch = buf.numberOfChannels, n = buf.length, v = new DataView(new ArrayBuffer(44 + n * ch * 2)), text = (at, s) => [...s].forEach((x, i) => v.setUint8(at + i, x.charCodeAt(0)));
    text(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, n * ch * 2, true);
    const data = [...Array(ch)].map((_, i) => buf.getChannelData(i));
    for (let i = 0, at = 44; i < n; i++) for (let k = 0; k < ch; k++, at += 2) v.setInt16(at, Math.max(-1, Math.min(1, data[k][i])) * 32767, true);
    return new Blob([v.buffer], { type: 'audio/wav' });
  }
  // change a tune you bring in
  let tune = null;
  const TUNE = { speed: 1, volume: 1, bass: 0, treble: 0, echo: 0, fadeIn: 0, fadeOut: 0, start: 0, end: 0 };
  async function open_(file) { const c = new AudioContext(); try { tune = { name: file.name, buf: await c.decodeAudioData(await file.arrayBuffer()) }; } finally { c.close(); } TUNE.start = 0; TUNE.end = +tune.buf.duration.toFixed(1); }
  async function changed() {
    const b = tune.buf, from = Math.max(0, TUNE.start), to = Math.min(b.duration, TUNE.end || b.duration), len = Math.max(0.2, to - from) / TUNE.speed + (TUNE.echo ? 1.5 : 0);
    const c = new OfflineAudioContext(b.numberOfChannels, Math.ceil(len * b.sampleRate), b.sampleRate), s = c.createBufferSource(), lo = c.createBiquadFilter(), hi = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; s.playbackRate.value = TUNE.speed; lo.type = 'lowshelf'; lo.frequency.value = 200; lo.gain.value = TUNE.bass; hi.type = 'highshelf'; hi.frequency.value = 3500; hi.gain.value = TUNE.treble;
    const body = Math.max(0.2, to - from) / TUNE.speed; g.gain.setValueAtTime(TUNE.fadeIn ? 0 : TUNE.volume, 0); if (TUNE.fadeIn) g.gain.linearRampToValueAtTime(TUNE.volume, Math.min(TUNE.fadeIn, body)); if (TUNE.fadeOut) { g.gain.setValueAtTime(TUNE.volume, Math.max(TUNE.fadeIn, body - TUNE.fadeOut)); g.gain.linearRampToValueAtTime(0, body); }
    s.connect(lo); lo.connect(hi); hi.connect(g); g.connect(c.destination);
    if (TUNE.echo) { const d = c.createDelay(1), back = c.createGain(); d.delayTime.value = 0.28; back.gain.value = TUNE.echo; g.connect(d); d.connect(back); back.connect(d); back.connect(c.destination); }
    s.start(0, from, to - from); return c.startRendering();
  }

  const box = dialog('musicDialog', 'Music studio'), status = el('p', 'hint'), board = el('div'), tuneBox = el('div', 'stack'); status.setAttribute('role', 'status');
  const say = (t) => { status.textContent = t; };
  let playing = null;
  function stop() { if (playing) { playing.s.stop(); playing.c.close(); playing = null; } }
  function sound(buf, loop) { stop(); const c = new AudioContext(), s = c.createBufferSource(); s.buffer = buf; s.loop = loop; s.connect(c.destination); s.start(); playing = { c, s }; }
  box.d.addEventListener('close', stop);
  const replay = () => { if (playing) render().then(b => sound(b, true)); };
  const sel = (label, list, get, set) => { const w = el('label', 'fld', label), i = el('select', 'field'); list.forEach(([v, t]) => { const o = el('option', '', t); o.value = v; i.append(o); }); i.value = get(); i.setAttribute('aria-label', label); i.addEventListener('change', () => { set(i.value); replay(); }); w.append(i); return w; };
  function drawBoard() {
    board.textContent = ''; board.style.cssText = 'overflow-x:auto';
    ROWS.forEach((name, r) => {
      const line = el('div'); line.style.cssText = 'display:grid;grid-template-columns:64px repeat(16,minmax(16px,1fr));gap:2px;margin-bottom:2px;align-items:center';
      line.append(el('span', 'hint', name));
      song.grid[r].forEach((on, i) => { const b = el('button'); b.type = 'button'; const paint = () => { b.style.cssText = 'height:24px;border:0;border-radius:4px;cursor:pointer;background:' + (song.grid[r][i] ? '#ffd21e' : i % 4 ? '#2c2e34' : '#3b3e46'); b.setAttribute('aria-pressed', song.grid[r][i]); }; b.setAttribute('aria-label', name + ' beat ' + (i + 1)); b.addEventListener('click', () => { song.grid[r][i] = !song.grid[r][i]; paint(); replay(); }); paint(); line.append(b); });
      board.append(line);
    });
  }
  const grid = (...k) => { const g = el('div', 'grid2'); g.append(...k); return g; };
  const controls = el('div');
  function drawControls() {
    controls.textContent = '';
    controls.append(grid(sel('Speed', [70, 74, 86, 100, 112, 124, 128, 132, 140, 150, 66].sort((a, b) => a - b).map(n => [n, n + ' beats a minute']), () => song.tempo, v => { song.tempo = +v; }), sel('Mood', Object.keys(SCALES).map(k => [k, k]), () => song.mood, v => { song.mood = v; }),
      sel('Lead sound', [['sine', 'Soft'], ['triangle', 'Warm'], ['square', 'Game'], ['sawtooth', 'Bright']], () => song.wave, v => { song.wave = v; }), sel('Higher or lower', [-5, -3, -2, 0, 2, 3, 5, 7].map(n => [n, n ? (n > 0 ? '+' : '') + n : 'Normal']), () => song.key, v => { song.key = +v; }), sel('How long', [4, 8, 16, 32].map(n => [n, n + ' bars']), () => song.bars, v => { song.bars = +v; })));
  }
  const styles = el('div', 'chips'); Object.keys(STYLES).forEach(n => styles.append(button(n, () => { load(n); drawBoard(); drawControls(); render().then(b => sound(b, true)); }, 'btn small')));
  function surprise() { const names = Object.keys(STYLES); load(names[Math.floor(Math.random() * names.length)]); [5, 6, 7].forEach(r => { song.grid[r] = song.grid[r].map((_, i) => Math.random() < (i % 2 ? 0.08 : 0.2)); }); song.key = [-3, -2, 0, 2, 3][Math.floor(Math.random() * 5)]; drawBoard(); drawControls(); render().then(b => sound(b, true)); }
  async function use(buf, name) { say('Putting it in the film…'); api.editor.open(); await api.editor.add([new File([wav(buf)], name + '.wav', { type: 'audio/wav' })]); box.d.close(); }
  const pickFile = el('input'); pickFile.type = 'file'; pickFile.accept = 'audio/*,video/*'; pickFile.hidden = true;
  pickFile.addEventListener('change', async () => { const f = pickFile.files[0]; pickFile.value = ''; if (!f) return; try { say('Opening ' + f.name + '…'); await open_(f); drawTune(); say(''); } catch (e) { say('This computer could not open that sound. Try it in the video editor, which converts more kinds.'); } });
  function drawTune() {
    tuneBox.textContent = ''; if (!tune) return;
    const slide = (label, key, lo, hi, step) => { const w = el('label', 'fld', label), i = el('input'); i.type = 'range'; Object.assign(i, { min: lo, max: hi, step }); i.value = TUNE[key]; i.setAttribute('aria-label', label); i.addEventListener('input', () => { TUNE[key] = +i.value; }); w.append(i); return w; };
    tuneBox.append(el('p', 'hint', tune.name + ' · ' + tune.buf.duration.toFixed(1) + ' seconds'),
      grid(slide('Speed and pitch', 'speed', 0.5, 2, 0.05), slide('Loudness', 'volume', 0, 2, 0.05), slide('Bass', 'bass', -12, 12, 1), slide('Treble', 'treble', -12, 12, 1), slide('Echo', 'echo', 0, 0.7, 0.05), slide('Fade in (s)', 'fadeIn', 0, 8, 0.5), slide('Fade out (s)', 'fadeOut', 0, 8, 0.5), slide('Start at (s)', 'start', 0, TUNE.end, 0.1), slide('End at (s)', 'end', 0.2, +tune.buf.duration.toFixed(1), 0.1)),
      grid(button('Hear the change', async () => sound(await changed(), false), 'btn block'), button('Use it in the film', async () => use(await changed(), tune.name.replace(/\.[^.]+$/, '') + ' edit'), 'btn primary block')),
      button('Save the tune', async () => api.download(wav(await changed()), tune.name.replace(/\.[^.]+$/, '') + ' edit.wav'), 'btn block'));
  }
  const fine = el('details', 'sec'), fs = el('summary'), fb = el('div', 'sec-body stack'); fs.append(el('h3', '', 'Change the notes and sound')); fb.append(controls, board); fine.append(fs, fb);
  const mine = el('details', 'sec'), ms = el('summary'), mb = el('div', 'sec-body stack'); ms.append(el('h3', '', 'Adjust a tune of your own')); mb.append(button('Open a song or recording', () => pickFile.click(), 'btn block'), pickFile, tuneBox); mine.append(ms, mb);
  box.body.append(el('p', 'hint', 'Tap a style to hear it.'), styles, grid(button('Surprise me', surprise, 'btn block'), button('Stop', stop, 'btn block')),
    button('Use this song in the film', async () => { stop(); await use(await render(), 'My song'); }, 'btn primary block'), button('Save the song', async () => api.download(wav(await render()), 'My song.wav'), 'btn block'), fine, mine, status);
  return { open: () => { drawBoard(); drawControls(); if (!box.d.open) box.d.showModal(); }, render, wav, load, styles: Object.keys(STYLES) };
};
