/* Movies for MosaicScope Studio: subtitles, titles, effects, sound, voices and ready-made scenes.

   One function paints everything that sits on top of the picture, for the screen and for saved videos, and one
   function schedules every sound, for the speakers and for the saved sound track, so both always match.
   state.movie is plain data. A recorded voice is kept beside it and stays on this device. */
window.StudioMovie = function (api) {
  'use strict';
  const { state } = api, anim = state.anim;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180;
  const hash = (n) => { const s = Math.sin(n * 91.345 + 47.853) * 43758.5453; return s - Math.floor(s); };
  const EMPTY = { subs: [], items: [], style: 'Classic', size: 100, place: 'bottom', bars: false, film: false, music: 'None', musicVol: 40, voiceAt: 0 };
  const M = () => state.movie || (state.movie = JSON.parse(JSON.stringify(EMPTY)));
  const STYLES = ['Classic', 'Yellow', 'Boxed', 'Karaoke', 'Typewriter', 'Comic', 'Neon'];
  const BIG = "'Arial Black', 'Segoe UI Black', Impact, system-ui, sans-serif", TXT = "'Segoe UI', system-ui, -apple-system, Roboto, sans-serif";
  const out = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3), back = (t) => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };

  /* ---------------------------------------------------------------- PICTURE */
  function wrap(x, text, max) {
    const lines = [];
    text.split('\n').forEach(p => { let l = ''; p.split(/\s+/).forEach(w => { const t = l ? l + ' ' + w : w; if (l && x.measureText(t).width > max) { lines.push(l); l = w; } else l = t; }); lines.push(l); });
    return lines;
  }
  const rounded = (x, a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); };
  function star(x, cx, cy, r, n, seed) { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = r * (i % 2 ? 0.68 : 0.92 + 0.28 * hash(i + seed)); x.lineTo(cx + Math.cos(a) * q * 1.25, cy + Math.sin(a) * q); } x.closePath(); }
  function sub(x, w, h, s, f) {
    const m = M(), t = (f - s.f0) / Math.max(1, s.f1 - s.f0), z = Math.min(w, h * 1.3) * 0.047 * m.size / 100, st = m.style, big = st === 'Comic' || st === 'Neon';
    x.save();
    x.font = (big ? '800 ' : st === 'Typewriter' ? '600 ' : '650 ') + z + 'px ' + (st === 'Comic' ? "'Comic Sans MS', 'Chalkboard SE', " + BIG : st === 'Typewriter' ? "'Courier New', monospace" : TXT);
    if (m.font) x.font = (big ? '800 ' : '650 ') + z + 'px "' + m.font + '", ' + TXT;
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    let text = s.text;
    const lines = wrap(x, text, w * (st === 'Comic' ? 0.42 : 0.84)), lh = z * 1.28, bar = m.bars ? h * 0.11 : h * 0.045, H = lines.length * lh;
    let cx = w / 2, cy = m.place === 'top' ? bar + H / 2 + z * 0.4 : m.place === 'middle' ? h / 2 : h - bar - H / 2 - z * 0.4;
    if (st === 'Comic') {
      // The bubble points at whoever is talking
      const at = s.who && api.whereIs(s.who), W = Math.max(...lines.map(l => x.measureText(l).width)) + z * 2.2, B = H + z * 1.5, px = at ? at.x * w : w / 2, py = at ? at.y * h : h * 0.6;
      cx = clamp(px + (px < w / 2 ? 1 : -1) * w * 0.16, W / 2 + z * 0.4, w - W / 2 - z * 0.4); cy = Math.max(B / 2 + z * 0.5 + (m.bars ? h * 0.09 : 0), py - h * 0.36);
      const k = back((f - s.f0) / 5); x.translate(cx, cy); x.scale(k, k); x.translate(-cx, -cy);
      const tail = [cx + (px - cx) * 0.55, cy + B / 2 + (py - cy - B / 2) * 0.45];
      const shape = () => { x.beginPath(); x.ellipse(cx, cy, W / 2 * 1.08, B / 2 * 1.12, 0, 0, 7); }, wedge = () => { x.beginPath(); x.moveTo(cx - z * 0.9, cy + B * 0.42); x.lineTo(tail[0], tail[1]); x.lineTo(cx + z * 0.9, cy + B * 0.42); x.closePath(); };
      x.lineWidth = z * 0.2; x.strokeStyle = '#111'; shape(); x.stroke(); wedge(); x.stroke(); x.fillStyle = '#fff'; shape(); x.fill(); wedge(); x.fill();
    }
    let n = 0;
    const total = text.replace(/\s+/g, ' ').length, words = text.split(/\s+/).length;
    let word = 0;
    lines.forEach((l, i) => {
      const y = cy - H / 2 + lh * (i + 0.5);
      if (st === 'Boxed') { const W = x.measureText(l).width + z * 0.8; x.fillStyle = 'rgba(0,0,0,0.82)'; x.fillRect(cx - W / 2, y - lh / 2, W, lh + 1); x.fillStyle = '#fff'; x.fillText(l, cx, y); return; }
      if (st === 'Typewriter') { const shown = Math.ceil(total * Math.min(1, t * 1.5)) - n, W = x.measureText(l).width; n += l.length + 1; if (shown <= 0) return; x.textAlign = 'left'; x.lineWidth = z * 0.2; x.strokeStyle = 'rgba(0,0,0,0.9)'; const q = l.slice(0, shown); x.strokeText(q, cx - W / 2, y); x.fillStyle = '#e9ffe4'; x.fillText(q, cx - W / 2, y); x.textAlign = 'center'; return; }
      if (st === 'Karaoke') {
        const W = x.measureText(l).width; let a = cx - W / 2; x.textAlign = 'left';
        l.split(' ').forEach(q => { const on = Math.floor(t * words * 1.02) === word, was = t * words > word; word++; const qw = x.measureText(q + ' ').width; x.save(); if (on) { const mx = a + x.measureText(q).width / 2; x.translate(mx, y); x.scale(1.12, 1.12); x.translate(-mx, -y); } x.lineWidth = z * 0.24; x.strokeStyle = '#000'; x.strokeText(q, a, y); x.fillStyle = on ? '#ffe14a' : was ? '#ffffff' : '#d5d5d5'; x.fillText(q, a, y); x.restore(); a += qw; });
        x.textAlign = 'center'; return;
      }
      if (st === 'Comic') { x.fillStyle = '#111'; x.fillText(l, cx, y); return; }
      if (st === 'Neon') { x.shadowColor = '#ff2fd0'; x.shadowBlur = z * 0.9; x.lineWidth = z * 0.16; x.strokeStyle = '#3a0530'; x.strokeText(l, cx, y); x.fillStyle = '#ffe9fb'; x.fillText(l, cx, y); x.fillText(l, cx, y); return; }
      x.lineWidth = z * 0.2; x.strokeStyle = 'rgba(0,0,0,0.92)'; x.strokeText(l, cx, y); x.fillStyle = st === 'Yellow' ? '#ffe14a' : '#fff'; x.fillText(l, cx, y);
    });
    x.restore();
  }
  const ITEMS = {
    'Big title': (x, w, h, q, f, t) => { const k = out((f - q.f0) / 14), o = Math.min(k, clamp((q.f1 - f) / 8, 0, 1)); x.globalAlpha = o; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = h * 0.17; x.font = '900 ' + z + 'px ' + BIG; const W = x.measureText(q.text.toUpperCase()).width; if (W > w * 0.88) { z *= w * 0.88 / W; x.font = '900 ' + z + 'px ' + BIG; } x.shadowColor = 'rgba(0,0,0,0.75)'; x.shadowBlur = z * 0.4; x.fillStyle = '#fff'; if ('letterSpacing' in x) x.letterSpacing = ((1 - k) * z * 0.5 + t * z * 0.06) + 'px'; x.fillText(q.text.toUpperCase(), w / 2, h * 0.47); if (q.small) { if ('letterSpacing' in x) x.letterSpacing = z * 0.08 + 'px'; x.font = '600 ' + h * 0.042 + 'px ' + TXT; x.fillText(q.small, w / 2, h * 0.47 + z * 0.8); } },
    'Name tag': (x, w, h, q, f) => { const k = out((f - q.f0) / 10) * out((q.f1 - f) / 8), z = h * 0.052; x.font = '800 ' + z + 'px ' + TXT; const W = Math.max(x.measureText(q.text).width, w * 0.2) + z * 1.6, y = h * 0.56; x.save(); x.beginPath(); x.rect(w * 0.05, y - z, W * k, z * 3.4); x.clip(); x.fillStyle = '#d7263d'; x.fillRect(w * 0.05, y - z * 0.1, z * 0.28, z * 2.5); x.fillStyle = 'rgba(12,14,20,0.9)'; x.fillRect(w * 0.05 + z * 0.28, y - z * 0.1, W, z * 2.5); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(q.text, w * 0.05 + z * 0.8, y + z * 0.7); x.font = '500 ' + z * 0.62 + 'px ' + TXT; x.fillStyle = '#d6dae3'; x.fillText(q.small || '', w * 0.05 + z * 0.8, y + z * 1.65); x.restore(); },
    Credits: (x, w, h, q, f, t) => { const z = h * 0.05, l = q.text.split('\n'); x.fillStyle = 'rgba(0,0,0,' + 0.75 * Math.min(1, (f - q.f0) / 12) + ')'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#fff'; l.forEach((s, i) => { const y = h * 1.05 + i * z * 1.7 - t * (h * 1.15 + l.length * z * 1.7); x.font = (i % 2 ? '700 ' + z : '500 ' + z * 0.62) + 'px ' + TXT; x.fillText(s, w / 2, y); }); },
    Sticker: (x, w, h, q, f) => { const k = back((f - q.f0) / 6) * out((q.f1 - f) / 4), a = (hash(q.f0) - 0.5) * 0.5 + Math.sin(f * 0.9) * 0.03, r = h * 0.17, cx = w * (q.x || 0.72), cy = h * (q.y || 0.3); x.translate(cx, cy); x.rotate(a); x.scale(k, k); star(x, 0, 0, r * 1.18, 13, q.f0); x.fillStyle = '#111'; x.fill(); star(x, 0, 0, r, 13, q.f0); x.fillStyle = '#ffd91f'; x.fill(); star(x, 0, 0, r * 0.8, 13, q.f0 + 5); x.fillStyle = '#ff4b33'; x.fill(); let z = r * 0.9; x.font = '900 ' + z + 'px ' + BIG; z *= Math.min(1.2, r * 1.75 / x.measureText(q.text).width); x.font = '900 ' + z + 'px ' + BIG; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = z * 0.2; x.strokeStyle = '#111'; x.strokeText(q.text, 0, 0); x.fillStyle = '#fff'; x.fillText(q.text, 0, 0); },
    'Fade in': (x, w, h, q, f, t) => { x.globalAlpha = 1 - t; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); },
    'Fade out': (x, w, h, q, f, t) => { x.globalAlpha = t; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); },
    Flash: (x, w, h, q, f, t) => { x.globalAlpha = 1 - t; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); },
    Wipe: (x, w, h, q, f, t) => { const a = t * 2.6 - 0.8; x.fillStyle = '#d7263d'; x.beginPath(); x.moveTo((a - 0.5) * w, 0); x.lineTo((a + 0.35) * w, 0); x.lineTo((a + 0.15) * w, h); x.lineTo((a - 0.7) * w, h); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo((a + 0.38) * w, 0); x.lineTo((a + 0.43) * w, 0); x.lineTo((a + 0.23) * w, h); x.lineTo((a + 0.18) * w, h); x.fill(); },
    'Iris out': (x, w, h, q, f, t) => { const r = Math.hypot(w, h) / 2 * Math.max(0, 1 - t * 1.05); x.fillStyle = '#000'; x.beginPath(); x.rect(0, 0, w, h); x.moveTo(w / 2 + r, h * 0.45); x.arc(w / 2, h * 0.45, r, 0, Math.PI * 2, true); x.fill('evenodd'); },
    'Speed lines': (x, w, h, q, f) => { x.fillStyle = 'rgba(255,255,255,0.85)'; const s = Math.floor(f / 2); for (let i = 0; i < 70; i++) { const a = i / 70 * 6.283 + hash(i + s) * 0.08, r = Math.min(w, h) * (0.42 + 0.25 * hash(i * 3 + s)), R = Math.hypot(w, h), d = 0.004 + 0.012 * hash(i + s * 7); x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); x.lineTo(w / 2 + Math.cos(a - d) * R, h / 2 + Math.sin(a - d) * R); x.lineTo(w / 2 + Math.cos(a + d) * R, h / 2 + Math.sin(a + d) * R); x.fill(); } },
    Rain: (x, w, h, q, f) => { x.strokeStyle = 'rgba(205,222,255,0.5)'; x.lineWidth = Math.max(1, h * 0.002); x.beginPath(); for (let i = 0; i < 240; i++) { const v = 0.05 + 0.03 * hash(i + 9), y = ((hash(i) + (f - q.f0) * v) % 1.1) * h, a = ((hash(i + 500) * 1.2 - (f - q.f0) * v * 0.12) % 1.2 + 1.2) % 1.2 * w; x.moveTo(a, y); x.lineTo(a - h * 0.006, y + h * 0.055); } x.stroke(); },
    Confetti: (x, w, h, q, f) => { for (let i = 0; i < 130; i++) { const v = 0.006 + 0.007 * hash(i + 3), y = ((f - q.f0) * v - hash(i + 60) * 0.7) * h * 1.2; if (y < -20 || y > h) continue; x.save(); x.translate(hash(i) * w + Math.sin(f * 0.1 + i) * w * 0.015, y); x.rotate(f * 0.12 * (hash(i) - 0.5) * 4 + i); x.scale(1, Math.cos(f * 0.25 + i)); x.fillStyle = ['#ff4b33', '#ffd91f', '#2fc4ff', '#5fe36c', '#ff5fc8'][i % 5]; x.fillRect(-h * 0.009, -h * 0.006, h * 0.018, h * 0.012); x.restore(); } }
  };
  function paint(x, w, h, f, still) {
    const m = state.movie;
    if (!m) return;
    const list = (over) => m.items.forEach(q => { if (f < q.f0 || f >= q.f1 || /Fade|Iris|Flash|Wipe/.test(q.kind) !== over) return; if (still && /Fade/.test(q.kind)) return; x.save(); ITEMS[q.kind](x, w, h, q, f, (f - q.f0) / Math.max(1, q.f1 - q.f0 - 1)); x.restore(); });
    x.save();
    x.beginPath(); x.rect(0, 0, w, h); x.clip();
    if (m.film) {
      // Old film: brown and grey, a dark edge, scratches and flicker
      x.save(); x.globalCompositeOperation = 'color'; x.fillStyle = 'hsl(35,16%,50%)'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(' + [240, 226, 200].map(c => Math.round(c * (0.93 + 0.07 * hash(f)))).join() + ')'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.55); g.addColorStop(0, '#fff'); g.addColorStop(1, '#4a4036'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore();
      x.strokeStyle = 'rgba(255,250,235,0.35)'; x.lineWidth = Math.max(1, w * 0.0009); for (let i = 0; i < 3; i++) if (hash(f + i * 31) > 0.5) { const a = hash(Math.floor(f / 5) + i * 7) * w; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + w * 0.004, h); x.stroke(); }
      x.fillStyle = 'rgba(20,14,8,0.6)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(hash(f * 3 + i) * w, hash(f * 5 + i) * h, h * 0.004 * hash(f + i), 0, 7); x.fill(); }
    }
    list(false);
    if (m.bars) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h * 0.105); x.fillRect(0, h * 0.895, w, h * 0.106); }
    m.subs.forEach(s => { if (f >= s.f0 && f < s.f1 && s.text.trim()) sub(x, w, h, s, f); });
    list(true);
    x.restore();
  }
  const cv = document.createElement('canvas');
  cv.className = 'movie-layer';
  cv.setAttribute('aria-hidden', 'true');
  api.viewportContainer.append(cv);
  // Lays the words over the picture on screen
  function draw() {
    const m = state.movie, on = m && state.image && api.shown() && (m.subs.length || m.items.length || m.bars || m.film) && !state.holdOriginal;
    cv.classList.toggle('hidden', !on);
    if (!on) return;
    const a = api.uvToScreen(0, 0), b = api.uvToScreen(1, 1), k = Math.min(window.devicePixelRatio || 1, 2), w = Math.round((b.x - a.x) * k), h = Math.round((b.y - a.y) * k), s = Math.min(1, 2400 / Math.max(w, h, 1));
    if (cv.width !== Math.round(w * s) || cv.height !== Math.round(h * s)) { cv.width = Math.round(w * s); cv.height = Math.round(h * s); }
    Object.assign(cv.style, { left: a.x + 'px', top: a.y + 'px', width: b.x - a.x + 'px', height: b.y - a.y + 'px' });
    const x = cv.getContext('2d');
    x.clearRect(0, 0, cv.width, cv.height);
    // The film look has to mix with the picture under it
    if (m.film) x.drawImage(api.glCanvas, 0, 0, cv.width, cv.height);
    paint(x, cv.width, cv.height, anim.frame, !anim.playing); // a paused picture is never hidden by a fade
  }

  /* ---------------------------------------------------------------- SOUND */
  let voice = null, ctx = null, live = null;
  const audio = () => ctx || (ctx = new AudioContext());
  const V = () => api.voice();
  const note = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const MUSIC = {
    None: null,
    Happy: { bpm: 126, chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], bass: 1, pluck: [0, 1, 2, 1, 0, 2, 1, 2], drum: 1, wave: 'triangle' },
    Spooky: { bpm: 72, chords: [[57, 60, 64], [56, 59, 63], [57, 60, 65], [52, 56, 59]], pad: 1, pluck: [0, null, 2, null, 1, null, null, null], wave: 'sine', high: 12 },
    Epic: { bpm: 96, chords: [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]], pad: 1, bass: 1, drum: 2, wave: 'sawtooth' },
    Chill: { bpm: 82, chords: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]], pad: 1, drum: 1, bass: 1, wave: 'sine' },
    Arcade: { bpm: 150, chords: [[60, 64, 67], [62, 65, 69], [64, 67, 71], [55, 59, 62]], pluck: [0, 1, 2, 1, 2, 1, 0, 1], bass: 1, drum: 1, wave: 'square' },
    News: { bpm: 118, chords: [[50, 57, 62], [50, 57, 62], [48, 55, 60], [45, 52, 57]], pluck: [0, 0, 1, 0, 2, 0, 1, 0], bass: 1, drum: 2, wave: 'triangle' }
  };
  function noise(c, sec) { const b = c.createBuffer(1, Math.max(1, Math.floor(sec * c.sampleRate)), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = hash(i * 0.37) * 2 - 1; return b; }
  // Puts every sound on the clock. `t0` is the moment of frame `from`
  function schedule(c, dest, from, t0) {
    const fps = anim.fps, end = anim.frames / fps, off = from / fps, T = (f) => t0 + f / fps - off, m = M(), nodes = [], hiss = noise(c, 2);
    const start = (n, at, stop) => { if (stop <= t0) return false; n.start(Math.max(at, t0)); n.stop(stop); nodes.push(n); return true; };
    const tone = (freq, at, len, vol, type, to) => { if (at + len <= t0 || at < t0 - 0.01) return; const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + Math.min(0.02, len / 4)); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g).connect(dest); start(o, at, at + len); };
    const puff = (at, len, vol, freq, type = 'highpass') => { if (at < t0 - 0.01) return; const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = hiss; q.type = type; q.frequency.value = freq; g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len); s.connect(q).connect(g).connect(dest); start(s, at, at + len); };
    if (voice) { const s = c.createBufferSource(), g = c.createGain(), at = T(m.voiceAt), skip = Math.max(0, t0 - at), len = Math.min(voice.duration, end - m.voiceAt / fps); if (skip < len) { s.buffer = voice; g.gain.value = 1; s.connect(g).connect(dest); s.start(Math.max(at, t0), skip, len - skip); nodes.push(s); } }
    // Every line the characters say or sing (made in voice.js)
    V().track().forEach(q => {
      if (voice && q.who === m.voiceWho) return;
      const at = T(q.f), skip = Math.max(0, t0 - at);
      if (skip >= q.buf.duration) return;
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = q.buf; g.gain.value = q.vol; s.connect(g).connect(dest); s.start(Math.max(at, t0), skip); nodes.push(s);
    });
    // Effects bring their own sounds
    if (m.sounds !== false) m.items.forEach(q => {
      const at = T(q.f0);
      if (q.kind === 'Sticker') { tone(170, at, 0.28, 0.5, 'sine', 42); puff(at, 0.22, 0.35, 900, 'lowpass'); }
      if (q.kind === 'Big title') { tone(62, at, 1.4, 0.5, 'sine', 34); puff(at, 0.9, 0.18, 500, 'lowpass'); }
      if (q.kind === 'Flash') { puff(at, 0.12, 0.3, 2500); }
      if (q.kind === 'Wipe') { puff(at, 0.45, 0.2, 1400, 'bandpass'); }
      if (q.kind === 'Iris out') { [72, 67, 64, 60].forEach((n, i) => tone(note(n), at + i * 0.13, 0.25, 0.16, 'triangle')); }
      if (q.kind === 'Rain') { const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(); s.buffer = hiss; s.loop = true; lp.type = 'lowpass'; lp.frequency.value = 5200; g.gain.value = 0.05; s.connect(lp).connect(g).connect(dest); start(s, at, T(Math.min(q.f1, anim.frames))); }
    });
    const S = MUSIC[m.music];
    if (S) {
      // music dips while someone is speaking, and fades at both ends
      const said = m.duck === false ? [] : sounds().map(q => [T(q.f) - 0.12, T(q.f) + q.buf.duration + 0.15]), fi = m.fadeIn === undefined ? 0.5 : m.fadeIn, fo = m.fadeOut === undefined ? 1 : m.fadeOut;
      const level = (at) => { const p = at - t0 + off; return m.musicVol / 100 * 0.32 * (said.some(([a, b]) => at >= a && at <= b) ? 0.3 : 1) * (fi ? Math.min(1, p / fi) : 1) * (fo ? Math.max(0, Math.min(1, (end + off - p) / fo)) : 1); };
      const beat = 60 / S.bpm, step = beat / 2, n = Math.ceil(end / step);
      for (let i = 0; i < n; i++) {
        const at = t0 + i * step - off, ch = S.chords[Math.floor(i / 8) % S.chords.length];
        if (at < t0 - 0.01) continue;
        const V = Math.max(0.0002, level(at));
        if (S.pad && i % 8 === 0) ch.forEach(k => tone(note(k), at, step * 8.4, V * 0.32, S.wave));
        if (S.bass && i % 2 === 0) tone(note(ch[0] - 12 - (ch[0] > 55 ? 12 : 0)), at, beat * 0.9, V * 0.75, 'triangle');
        if (S.pluck) { const k = S.pluck[i % 8]; if (k !== null) tone(note(ch[k] + (S.high || 0) + 12), at, step * 1.6, V * (S.wave === 'square' ? 0.22 : 0.5), S.wave); }
        if (S.drum) { if (i % 8 === 0 || i % 8 === (S.drum === 2 ? 3 : 4)) tone(130, at, 0.22, V * 1.4, 'sine', 40); if (i % 4 === 2) puff(at, 0.14, V * 0.7, 1500); if (S.drum === 1) puff(at, 0.035, V * 0.22, 7000); }
      }
    }
    return nodes;
  }
  // what the timeline draws as a waveform
  const sounds = () => (window.StudioRecs && state.movie && voice ? [{ f: state.movie.voiceAt || 0, buf: voice }] : []).concat(V().track().filter(q => q.buf));
  const hasSound = () => { const m = state.movie; return !!voice || !!m && (m.music !== 'None' || m.items.some(q => /Sticker|title|Flash|Wipe|Iris|Rain/.test(q.kind)) && m.sounds !== false) || state.objs3D.some(e => !e.hide && e.talks && e.talks.length && !V().silent(e)); };
  let ask = 0;
  function playing(on) {
    const mine = ++ask;
    if (on) V().hush();
    if (live) { live.g.gain.value = 0; live.nodes.forEach(n => { try { n.stop(); } catch (e) { /* already over */ } }); live.g.disconnect(); live = null; }
    if (!on || !hasSound()) return;
    // An AI line that is not made yet joins in as soon as it is ready
    if (V().missing().length) V().prepare().then(() => { if (mine === ask && anim.playing) playing(true); }).catch(() => {});
    const c = audio();
    if (c.state === 'suspended') c.resume();
    const g = c.createGain(), lim = c.createDynamicsCompressor();
    g.gain.value = 0.9; g.connect(lim).connect(c.destination);
    const t0 = c.currentTime + 0.02;
    live = { g, c, t0, f: anim.frame, nodes: schedule(c, g, anim.frame, t0) };
  }
  // The frame that belongs to the sound being heard now, so lips stay on the words on slow computers
  const clock = () => live && live.c.state === 'running' ? live.f + (live.c.currentTime - live.t0 - (live.c.outputLatency || 0)) * anim.fps : null;
  // The whole sound track, for a saved video
  async function track() {
    if (!hasSound()) return null;
    await V().prepare();
    const rate = 48000, c = new OfflineAudioContext(2, Math.ceil(anim.frames / anim.fps * rate), rate), lim = c.createDynamicsCompressor();
    lim.connect(c.destination);
    schedule(c, lim, 0, 0);
    return c.startRendering();
  }
  // Hands the sound to the video file in small blocks
  async function encode(mux, codec, buf) {
    let bad = null;
    const enc = new AudioEncoder({ output: (k, meta) => mux.addAudioChunk(k, meta), error: e => { bad = e; } }), n = 4800, L = buf.getChannelData(0), Rr = buf.getChannelData(1);
    enc.configure({ codec, sampleRate: buf.sampleRate, numberOfChannels: 2, bitrate: 160000 });
    for (let i = 0; i < buf.length; i += n) { const k = Math.min(n, buf.length - i), d = new Float32Array(k * 2); d.set(L.subarray(i, i + k), 0); d.set(Rr.subarray(i, i + k), k); const a = new AudioData({ format: 'f32-planar', sampleRate: buf.sampleRate, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(i / buf.sampleRate * 1e6), data: d }); enc.encode(a); a.close(); if (bad) throw bad; while (enc.encodeQueueSize > 20) await new Promise(r => setTimeout(r, 4)); }
    await enc.flush(); enc.close();
    if (bad) throw bad;
  }
  async function audioCodec() { if (!window.AudioEncoder) return null; for (const [codec, name] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) { try { if ((await AudioEncoder.isConfigSupported({ codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 })).supported) return { codec, name }; } catch (e) { /* try the next one */ } } return null; }

  /* Lips from a recording: how loud it is opens the jaw, and where the sound sits (low, middle, hiss) shapes the lips */
  function follow(K, e, d, sr, from, to) {
    const fps = anim.fps, n = Math.min(anim.frames - from, to - from, Math.floor(d.length / sr * fps)), raw = [];
    let peak = 0.01;
    for (let f = 0; f < n; f++) {
      const a = Math.floor(f / fps * sr), b = Math.min(d.length, Math.floor((f + 1) / fps * sr));
      let e2 = 0, z = 0, lo = 0, low = 0, diff = 0;
      for (let i = a + 1; i < b; i++) { const s = d[i]; e2 += s * s; lo += (s - lo) * 0.09; low += lo * lo; diff += (s - d[i - 1]) ** 2; if ((s >= 0) !== (d[i - 1] >= 0)) z++; }
      const k = Math.max(1, b - a), rms = Math.sqrt(e2 / k);
      peak = Math.max(peak, rms);
      raw.push({ rms, z: z / k * sr / 2, low: low / (e2 + 1e-9), hi: diff / (e2 + 1e-9) });
    }
    const ids = ['mouth', 'wide', 'press', 'tongue'].map(k => e.id + '|f|' + k);
    K.wipe(ids, from, from + n);
    let last = 0;
    raw.forEach((q, f) => {
      const l = clamp(q.rms / peak * 1.5, 0, 1), hiss = q.z > 2600 && l > 0.03, loud = l < 0.06 ? 0 : Math.pow(l, 0.65), mouth = hiss ? 9 : loud * 82, wide = hiss ? 45 : l < 0.06 ? 0 : clamp((q.z - 750) * 0.09 - (q.low > 0.55 ? 45 : 0), -80, 70), quick = last > 18 && l < 0.1;
      last = mouth;
      [mouth, wide, quick ? 85 : 0, hiss ? 35 : 0].forEach((v, i) => { K.putKey(ids[i], from + f, Math.round(v), 'smooth'); });
    });
    ids.forEach(id => K.putKey(id, Math.min(anim.frames - 1, from + n), 0, 'smooth'));
  }
  function lipsync(K, e) { const m = M(); follow(K, e, voice.getChannelData(0), voice.sampleRate, m.voiceAt, MAXF); m.voiceWho = e.id; }

  /* ---------------------------------------------------------------- SUBTITLE FILES */
  const stamp = (f) => { const ms = Math.round(f / anim.fps * 1000), p = (n, k) => String(n).padStart(k, '0'); return p(Math.floor(ms / 3600000), 2) + ':' + p(Math.floor(ms / 60000) % 60, 2) + ':' + p(Math.floor(ms / 1000) % 60, 2) + ',' + p(ms % 1000, 3); };
  const toSRT = () => M().subs.slice().sort((a, b) => a.f0 - b.f0).map((s, i) => (i + 1) + '\n' + stamp(s.f0) + ' --> ' + stamp(s.f1) + '\n' + s.text + '\n').join('\n');
  function fromSRT(t) {
    const sec = (s) => { const q = s.replace(',', '.').split(':').map(Number); return q.reduce((a, b) => a * 60 + b, 0); }, l = [];
    t.replace(/\r/g, '').split(/\n\s*\n/).forEach(b => { const m = b.match(/([\d:.,]+)\s*-->\s*([\d:.,]+)[^\n]*\n([\s\S]+)/); if (m) l.push({ f0: Math.round(sec(m[1]) * anim.fps), f1: Math.round(sec(m[2]) * anim.fps), text: m[3].trim().replace(/<[^>]+>/g, '') }); });
    return l;
  }
  const MAXF = 7200;
  const grow = (f) => { if (f > anim.frames) anim.frames = Math.min(MAXF, Math.ceil(f)); };

  /* ---------------------------------------------------------------- READY-MADE SCENES
     [who, words, feeling]. Who: 0 = left, 1 = right */
  const IDEAS = {
    Interview: { cast: ['Woman', 'Goofy'], title: ['Tonight', 'with nobody you know'], music: 'Chill', style: 'Classic', lines: [[0, 'So, you say you invented sleep?', 'Smug'], [1, 'Yes. One night I just closed my eyes.', 'Proud'], [0, 'And then what happened?', 'Surprised'], [1, 'No idea. I was asleep!', 'Happy']], tag: [['Dana Desk', 'Host'], ['Rick Pillow', 'Inventor of sleep']] },
    Horror: { cast: ['Child', 'Elder'], title: ['Do not blink'], music: 'Spooky', style: 'Typewriter', bars: true, light: ['night', 0.7, '#9fb8ff'], rain: true, lines: [[0, 'Grandpa, who is that behind you?', 'Scared'], [1, 'There is nobody behind me.', 'Tired'], [0, 'Then who is holding your hand?', 'Scared'], [1, 'Oh no.', 'Surprised']], sting: 'AAAH!' },
    'Breaking news': { cast: ['Man', 'Alien'], title: ['Breaking news'], music: 'News', style: 'Boxed', lines: [[0, 'Good evening. A cat has been elected mayor.', 'Calm'], [1, 'We come in peace. Take us to the cat.', 'Calm'], [0, 'The cat could not be reached. It was in a box.', 'Smug']], tag: [['Max Volume', 'Live in the studio'], ['Zorp', 'Visitor']] },
    'Soap opera': { cast: ['Woman', 'Hero'], title: ['Hearts of cheese'], music: 'Epic', style: 'Yellow', bars: true, wind: true, lines: [[1, 'I have to tell you something.', 'Sad'], [0, 'You ate my sandwich?', 'Surprised'], [1, 'Worse. I ate both halves!', 'Sad'], [0, 'You monster!', 'Shouting']], sting: 'GASP!' },
    'Action trailer': { cast: ['Hero', 'Heavy'], title: ['Final parking', 'This summer'], music: 'Epic', style: 'Comic', bars: true, wind: true, lines: [[0, 'That was my parking spot.', 'Angry'], [1, 'Was.', 'Smug'], [0, 'You have three seconds.', 'Angry'], [1, 'I only need two!', 'Shouting']], sting: 'BOOM!', lines2: true },
    'Silent film': { cast: ['Goofy', 'Elder'], title: ['The big sneeze'], music: 'Happy', style: 'Classic', film: true, silent: true, lines: [[0, 'I say! Have you seen my hat?', 'Surprised'], [1, 'You are wearing it.', 'Smug'], [0, 'Then who is wearing my head?', 'Scared']], iris: true },
    'Cooking show': { cast: ['Heavy', 'Child'], title: ['Burnt!', 'the cooking show'], music: 'Happy', style: 'Karaoke', lines: [[0, 'First, we add a little salt.', 'Happy'], [1, 'You put in the whole bag!', 'Surprised'], [0, 'It is a big soup.', 'Smug'], [1, 'It is a cup of tea!', 'Shouting']], sting: 'OOPS!' },
    'Space crew': { cast: ['Alien', 'Man'], title: ['Lost in parking orbit'], music: 'Arcade', style: 'Neon', float: true, light: ['neon', 0.9, '#c9b8ff'], lines: [[1, 'Captain, we are out of snacks.', 'Scared'], [0, 'Impossible. Check the snack engine.', 'Angry'], [1, 'You ate the snack engine.', 'Tired'], [0, 'Then prepare to order pizza!', 'Shouting']], sting: 'PEW!' }
  };
  const FEEL = { Calm: {}, Happy: { smile: 70, brow: 15 }, Proud: { smile: 45, brow: 35 }, Smug: { smile: 40, brow: 25 }, Sad: { smile: -65, brow: -15 }, Angry: { smile: -25, sneer: 45, brow: -85 }, Surprised: { smile: -5, brow: 90 }, Scared: { smile: -45, brow: 75 }, Tired: { smile: -15, brow: -10 }, Shouting: { smile: 10, sneer: 40, brow: -55 } };
  const world = (e) => ({ x: e.px * api.HALF_H * state.imgWidth / state.imgHeight, y: e.py * api.HALF_H });
  function shot(K, f0, f1, v, push) {
    // Holds until the next cut, with a slow push in
    Object.entries(v).forEach(([k, val]) => { K.putKey('cam|' + k, f0, val, 'linear').ease = k === 'zoom' && push ? 'linear' : 'hold'; });
    if (push) K.putKey('cam|zoom', Math.max(f0 + 1, f1 - 1), v.zoom * push, 'hold').ease = 'hold';
  }
  const WIDE = { az: 0, tilt: 2, zoom: 1.02, x: 0, y: 0, z: 0, roll: 0 };
  function closeUp(e, i) { const w = world(e); return { az: (i % 2 ? -1 : 1) * (6 + 6 * hash(i)), tilt: [0, -7, 5][i % 3], zoom: clamp((e.head ? 1.35 : 1.7) / Math.max(0.2, e.s), 0.8, 4), x: w.x, y: w.y - 0.02, z: 0, roll: i % 4 === 3 ? 6 : 0 }; }
  /* The head while talking. Three things add up: slow wandering, a small dip with every strong syllable, and a
     lean that belongs to the feeling. It starts before the voice, and settles after it. */
  const LEAN = { Sad: [7, 0, 4], Tired: [6, 0, 5], Proud: [-5, 0, 0], Smug: [-3, 5, 4], Angry: [5, 0, 0], Scared: [-4, 0, 2], Surprised: [-5, 0, 0], Shouting: [-2, 0, 0], Happy: [-1, 0, 3] };
  function act(K, e, text, f0, last, feel) {
    const B = V().beats(e, { text, mood: feel }), fps = anim.fps, q = (e.id.charCodeAt(4) || 9) * 1.7 + f0 * 0.013, L = LEAN[feel] || [0, 0, 0], big = { Shouting: 1.7, Angry: 1.35, Happy: 1.25, Tired: 0.55, Sad: 0.65 }[feel] || 1, hits = [];
    for (let f = 2; f < B.length - 2; f++) if (B[f] > 0.42 && B[f] >= B[f - 1] && B[f] > B[f + 1] && (!hits.length || f - hits[hits.length - 1][0] > fps * 0.24)) hits.push([f, B[f]]);
    // The strongest syllables get the clear nods, the rest only a hint
    const strong = hits.map(h => h[1]).sort((x, y) => y - x)[Math.floor(hits.length * 0.35)] || 1, rows = [], step = Math.max(2, Math.round(fps / 12)), a = Math.max(0, f0 - Math.round(fps * 0.25)), z = Math.min(anim.frames, last + Math.round(fps * 0.7));
    for (let f = a; ; f = Math.min(z, f + step)) {
      const t = f / fps, u = (f - f0) / fps, end = (last - f) / fps, on = clamp((f - a) / (fps * 0.45), 0, 1), off = clamp((z - f) / (fps * 0.75), 0, 1), w = on * on * (3 - 2 * on) * off * off * (3 - 2 * off); let nod = 0, tip = 0;
      hits.forEach(([h, p], i) => { const s = u - h / fps + 0.03; if (s < -0.25 || s > 0.75) return; const k = (p >= strong ? 3.6 : 1.1) * p, sh = s < 0 ? -0.35 * Math.exp(-((s + 0.09) ** 2) / 0.006) : Math.exp(-((s - 0.11) ** 2) / 0.011) - 0.22 * Math.exp(-((s - 0.38) ** 2) / 0.02); nod += k * sh; tip += k * sh * 0.4 * (hash(i + f0) - 0.5); });
      const ask = /\?\s*$/.test(text) ? clamp(1 - end / 0.5, 0, 1) : 0, no = /\b(no|not|never|nobody|nothing|don't|can't)\b/i.test(text) ? 1.7 : 1;
      rows.push([f, w * (L[0] + big * (1.9 * K.drift(t * 0.8, q) + nod) - 3 * ask), w * (L[1] + big * no * (4.2 * K.drift(t * 0.55, q + 4) + 1.4 * K.drift(t * 1.5, q + 5)) + tip), w * (L[2] + big * (1.8 * K.drift(t * 0.5, q + 8) + tip) + 4 * ask)]);
      if (f >= z) break;
    }
    K.headKeys(e, rows);
    // Eyebrows go up with the strongest syllable or two
    const b = e.id + '|f|brow', base = K.get(b), brow = hits.filter(h => h[1] >= strong).sort((x, y) => y[1] - x[1]).slice(0, 1 + Math.floor((last - f0) / fps / 2.2)).sort((x, y) => x[0] - y[0]);
    brow.forEach(([h]) => { const f = f0 + h, v = (anim.keys[b] || []).filter(k => k.f <= f).pop(), at = v ? v.v : base; if (f - 4 <= f0 + 1 || f + 9 >= last - 6) return; K.wipe([b], f - 4, f + 9); K.putKey(b, f - 4, at, 'curve').ease = 'curve'; K.putKey(b, f, clamp(at + 24, -100, 100), 'curve').ease = 'curve'; K.putKey(b, f + 9, at, 'smooth').ease = 'smooth'; });
  }
  function say(K, e, text, f0, feel, max) {
    const last = V().lay(K, e, { text, mood: feel }, f0, max || MAXF), F = FEEL[feel] || {};
    ['smile', 'sneer'].forEach(k => { const id = e.id + '|f|' + k, arr = anim.keys[id] || []; K.putKey(id, Math.max(0, f0 - 3), arr.length ? arr[arr.length - 1].v : 0, 'smooth'); K.putKey(id, f0 + 4, F[k] || 0, 'smooth'); K.putKey(id, last, F[k] || 0, 'smooth'); });
    if (F.brow) (anim.keys[e.id + '|f|brow'] || []).forEach(k => { if (k.f >= f0 && k.f <= last) k.v = clamp(k.v + F.brow, -100, 100); });
    act(K, e, text, f0, last, feel);
    return last;
  }
  // AI voices are made before their lines are laid down, so the lips get the real timing
  async function ready(K, e, l, mood) {
    try { await V().dictionary(); if (V().isAI(V().vox(e))) { V().tell(K.say); K.say('Making the voice…'); } return await window.StudioLong.each(l, text => V().make(V().vox(e), { text, mood }), 'Making line'); } catch (err) { K.say('The voice could not be made: ' + err.message + '.'); return false; }
  }
  // One script at a time, so two presses never run over each other
  let talking = false;
  async function oneScript(K, job) {
    if (talking) { K.say('Still working on the last script.'); return; }
    talking = true;
    try { await job(); } finally { talking = false; }
  }
  // Lines one after the other from the playhead, with subtitles. A long script is made a part at a time
  function speak(K, e, script, mood) {
    return oneScript(K, () => window.StudioLong.inParts(window.StudioLong.lines(script), async (l, part, total) => {
      if (!await ready(K, e, l, mood)) return false;
      K.mark();
      if (total > 1) { K.stop(); K.showFrame(0); clear(e); }
      const m = M(), keep = total > 1 ? 10 : anim.frames; let f = total > 1 ? 6 : anim.frame; anim.frames = MAXF;
      await window.StudioLong.each(l, text => { const a = f; f = say(K, e, text, f, mood) + 4; m.subs = m.subs.filter(s => s.who !== e.id || s.f1 <= a || s.f0 >= f); m.subs.push({ f0: a, f1: f, text, who: e.id }); f += 3; }, 'Voicing line');
      anim.frames = Math.max(keep, Math.min(MAXF, f + 4)); m.subs.sort((a, b) => a.f0 - b.f0);
      K.done(e.name + ' says ' + (l.length === 1 ? 'it' : l.length + ' lines') + '. Press Play to watch.'); api.changed();
    }));
  }
  async function makeIdea(name, K) {
    const I = IDEAS[name];
    K.say('Setting the scene…');
    await new Promise(r => setTimeout(r, 40));
    let heads = state.objs3D.filter(e => e.head && !e.hide);
    // Uses the heads that are already here, and adds the ones that are missing
    while (heads.length < 2) { const e = api.addHead(I.cast[heads.length]); if (!e) return; e.cast = JSON.stringify(e.head); heads.push(e); }
    heads = heads.slice(0, 2);
    await V().dictionary();
    try { for (const [who, text, mood] of I.lines) if (heads[who].vox && !I.silent) await V().make(heads[who].vox, { text, mood }); } catch (err) { /* those lines are made when they play */ }
    K.mark();
    // An actor that came with an earlier scene and was not changed by hand plays the new part
    heads.forEach((e, i) => { if (e.cast && e.cast === JSON.stringify(e.head) && e.name !== I.cast[i]) { api.recast(e, I.cast[i]); e.cast = JSON.stringify(e.head); e.soft = undefined; } });
    heads.forEach((e, i) => { Object.keys(anim.keys).forEach(id => { if (id.startsWith(e.id + '|')) delete anim.keys[id]; }); Object.assign(e, { px: i ? 0.42 : -0.42, py: -0.12, pz: 0, rx: 0, ry: i ? -32 : 32, rz: 0, s: 0.72, talks: [] }); if (I.silent && !V().silent(e)) e.vox = Object.assign({}, V().vox(e), { was: e.vox ? e.vox.src : 'none', src: 'silent' }); else if (!I.silent && e.vox && e.vox.was) e.vox = e.vox.was === 'none' ? undefined : Object.assign({}, e.vox, { src: e.vox.was, was: undefined }); if (I.wind) e.soft = Object.assign({}, e.soft, { wind: 32, sway: 85, stiff: 14 }); if (I.float) e.soft = Object.assign({}, e.soft, { weight: -45, stiff: 3, sway: 55 }); });
    Object.keys(anim.keys).forEach(id => { if (id.startsWith('cam|')) delete anim.keys[id]; });
    const m = state.movie = Object.assign(JSON.parse(JSON.stringify(EMPTY)), { style: I.style, music: I.music, bars: !!I.bars, film: !!I.film, voiceAt: 0 });
    anim.frames = MAXF; anim.frame = 0;
    let f = 44, n = 0;
    m.items.push({ kind: 'Fade in', f0: 0, f1: 12, text: '' }, { kind: 'Big title', f0: 4, f1: 42, text: I.title[0], small: I.title[1] || '' });
    shot(K, 0, 42, WIDE, 1.1);
    const seen = new Set();
    I.lines.forEach(([who, text, feel], i) => {
      const e = heads[who], a = f, last = say(K, e, text, f, feel);
      m.subs.push({ f0: a, f1: last + 4, text, who: e.id });
      if (I.tag && !seen.has(who)) { seen.add(who); m.items.push({ kind: 'Name tag', f0: a + 4, f1: Math.max(a + 40, last), text: I.tag[who][0], small: I.tag[who][1] }); }
      shot(K, a - 2, last + 6, i % 3 === 2 ? WIDE : closeUp(e, n++), i === I.lines.length - 1 ? 1.35 : 1.09);
      f = last + (i === I.lines.length - 2 ? 16 : 9);
    });
    if (I.sting) { m.items.push({ kind: 'Flash', f0: f - 2, f1: f + 5, text: '' }, { kind: 'Sticker', f0: f - 2, f1: f + 26, text: I.sting, x: 0.5, y: 0.36 }); shot(K, f - 2, f + 30, WIDE, 1.2); heads.forEach(e => { ['mouth', 'brow'].forEach(k => { K.putKey(e.id + '|f|' + k, f - 3, 0, 'smooth'); K.putKey(e.id + '|f|' + k, f + 2, k === 'mouth' ? 70 : 100, 'smooth'); }); }); f += 24; }
    if (I.rain) m.items.push({ kind: 'Rain', f0: 0, f1: f + 30, text: '' });
    m.items.push({ kind: I.iris ? 'Iris out' : 'Fade out', f0: f + 12, f1: f + 30, text: '' });
    anim.frames = f + 30;
    heads.forEach(e => { K.blinkKeys(e); K.glanceKeys(e); if (I.float) { K.putKey(e.id + '|py', 0, -0.12, 'smooth'); for (let q = 0, i = 0; q < anim.frames; q += 30, i++) K.putKey(e.id + '|py', q, -0.12 + (i % 2 ? 0.07 : -0.03), 'smooth'); } });
    api.setLight(...(I.light || ['studio', 1.3, '#ffffff']));
    K.done('“' + name + '” is ready. Press play, then change any line below.');
    api.changed();
  }
  /* ---------------------------------------------------------------- READY-MADE STARTS: press one, it plays, change anything after
     who: which of the 360 people, act: how the body moves, go: walks from one side to the other */
  const STARTS = {
    'Say hello': { world: 'Living room', who: [4], act: ['chat'], music: 'Chill', lines: [[0, 'Hello! Welcome to my living room.', 'Happy'], [0, 'You can move the sofa. I will not tell anyone.', 'Smug']] },
    'Pop star': { world: 'Music video', who: [210], act: ['dance'], song: 'Pop hook', music: 'None' },
    'Walk in the park': { world: 'Park', who: [37], act: ['walk'], go: true, sec: 6, music: 'Happy' },
    'Teacher': { world: 'Classroom', who: [95], act: ['chat'], music: 'None', lines: [[0, 'Good morning, everybody.', 'Happy'], [0, 'Who ate my homework?', 'Angry'], [0, 'Oh. It was me.', 'Sad']] },
    'Space call': { world: 'Moon base', who: [305], act: ['idle'], music: 'Spooky', lines: [[0, 'Earth, can you hear me?', 'Surprised'], [0, 'Somebody parked in my crater.', 'Angry']] },
    'Stand-up': { world: 'Theatre stage', who: [44], act: ['chat'], music: 'None', lines: [[0, 'I asked my cat for some advice.', 'Smug'], [0, 'She said nothing. She was right.', 'Happy']] },
    'Fairy tale': { world: 'Castle', who: [242], act: ['wave'], music: 'Epic', lines: [[0, 'Once upon a time, there was a very small horse.', 'Calm'], [0, 'No, wait. That is a normal horse.', 'Surprised']] },
    'Two friends': { world: 'Beach', who: [8, 41], act: ['chat', 'idle'], music: 'Happy', lines: [[0, 'Did you bring the sandwiches?', 'Happy'], [1, 'I brought the sand.', 'Smug'], [0, 'Good start.', 'Sad']] },
    'Party dance': { world: 'Birthday party', who: [66, 339], act: ['twist', 'dance'], sec: 6, music: 'Happy' },
    'Magic lesson': { world: "Wizard's den", who: [108], act: ['chat'], music: 'Spooky', lines: [[0, 'First, we warm the pot.', 'Calm'], [0, 'Then we run!', 'Surprised']] },
    'Snow run': { world: 'Snowy village', who: [130], act: ['run'], go: true, sec: 4, music: 'Happy' },
    'Film day': { world: 'Film studio', who: [185], act: ['clap'], music: 'Chill', lines: [[0, 'Quiet, please! And, action!', 'Happy']] }
  };
  let last = null;
  async function start(name, K) {
    let I = typeof name === 'string' ? STARTS[name] : name; if (I !== name) name = I && name; else name = I.name; if (!I.part) last = I;
    // A long script becomes parts, each made like a scene of its own with the same people
    if (I.lines && !I.part) {
      const flat = I.lines.flatMap(([w, text, feel]) => window.StudioLong.cut(text, window.StudioLong.LINE).map(t => [w, t, feel]));
      if (window.StudioLong.parts(flat).length > 1) { await window.StudioLong.inParts(flat, (lines, i) => start(Object.assign({}, I, { name, lines, part: i + 1, keep: I.keep || i > 0, title: i ? '' : I.title }), K)); return; }
      I = Object.assign({}, I, { lines: flat });
    }
    const SE = api.set(), FP = api.faceParts(), FA = api.faces(), fps = anim.fps, mine = JSON.stringify(state.objs3D.map(e => e.id));
    K.stop(); K.say('Getting ready…'); K.mark();
    await V().dictionary(); if (JSON.stringify(state.objs3D.map(e => e.id)) !== mine) return;
    // People from an earlier start leave; your own people step out of the picture but stay in the list
    const had = I.keep ? state.objs3D.filter(e => e.head && !e.hide && e.starter) : [], keep = had.length >= I.who.length;
    if (!keep) state.objs3D.filter(e => e.head).forEach(e => { if (e.starter) api.drop(e); else e.hide = true; });
    // One thing at a time with a breath between, so building the scene never locks the page
    const team = keep ? had.slice(0, I.who.length) : [];
    if (!keep) for (const n of I.who) { await window.StudioLong.breathe(); const e = api.addHead('Woman'); if (!e) return; FP.setBody(e, true); FA.wear(e, FA.recipe(n || 0)); e.starter = name; team.push(e); }
    anim.keys = Object.fromEntries(Object.entries(anim.keys).filter(([id]) => !id.startsWith('cam|')));
    if (I.look !== undefined) window.StudioCreatures.become(team[0], I.look, FP);
    await window.StudioLong.breathe();
    if (!keep) SE.world(I.world, true);
    await window.StudioLong.breathe();
    if (I.part > 1) team.forEach(clear);
    const n = team.length, spot = state.objs3D.filter(e => e.head && !e.hide), k = 1 / (api.HALF_H * state.imgWidth / state.imgHeight);
    spot.forEach((e, i) => { e.px = +((i - (n - 1) / 2) * 0.95 * k).toFixed(4); e.ry = n > 1 ? (i ? -22 : 22) : 0; if (I.go) e.pz = +(1.25 / api.HALF_H).toFixed(4); });
    // One drawing first, so everyone has a skeleton before they get their moves
    state.obj3DDirty = true; api.render();
    await window.StudioLong.breathe();
    const m = state.movie = Object.assign(JSON.parse(JSON.stringify(EMPTY)), { music: I.music || 'None', voiceAt: 0 }), cam = { ...state.cam3 };
    anim.frame = 0; anim.frames = MAXF; let f = 8; const cuts = [], at = [];
    if (I.song) f = await V().sing(K, team[0], I.song, 6) + 14;
    else if (I.lines) { await window.StudioLong.each(I.lines, ([w, text, feel]) => { const a = f; f = say(K, team[w], text, f, feel) + 4; at.push([a, f, w]); m.subs.push({ f0: a, f1: f, text, who: team[w].id }); f += 7; }, 'Voicing line'); f += 12; }
    else f = Math.round(I.sec * fps);
    anim.frames = Math.min(MAXF, f); anim.frame = 0;
    // The body moves under the talking: the head keeps what the words gave it
    for (const [i, e] of team.entries()) { K.say('Moving ' + e.name + '…'); await window.StudioLong.breathe(); const said = {}; Object.keys(anim.keys).forEach(id => { if (id.startsWith(e.id + '|')) said[id] = anim.keys[id]; }); K.motion(e, I.act[i] || 'idle', !!I.go); if (I.act[i] === 'chat' || I.act[i] === 'wave' || I.act[i] === 'clap') { await window.StudioLong.breathe(); K.motion(e, 'idle', false, true); } Object.assign(anim.keys, said); K.blinkKeys(e); K.glanceKeys(e); }
    const v = (z, more) => ({ az: cam.az, tilt: cam.tilt, zoom: cam.zoom * z, x: 0, y: cam.y, z: 0, roll: 0, ...more }), face = (e, i) => { const w = world(e); return v(1, { zoom: 1.75, x: w.x, y: (I.world === 'Theatre stage' ? 0.43 : 0) + 0.55, z: 0.3, az: i % 2 ? -14 : 12, tilt: 3 }); };
    shot(K, 0, I.song ? 52 : at[1] ? at[1][0] - 2 : anim.frames, v(1), 1.1);
    if (I.lines) at.forEach(([a, b, w], i) => { if (i) shot(K, a - 2, b + 6, i % 3 === 2 ? v(1.1) : face(team[w], i), 1.06); });
    if (I.song) for (let i = 1, q = 52; q < anim.frames - 30; q += 52, i++) shot(K, q, q + 52, i % 2 ? face(team[0], i) : v(1.05, { az: i % 4 ? -20 : 18 }), 1.08);
    if (I.title) m.items.push({ kind: 'Big title', f0: 2, f1: Math.min(anim.frames, 40), text: I.title, small: '' });
    if (I.style) m.style = I.style;
    if (I.sting) m.items.push({ kind: 'Sticker', f0: Math.max(0, anim.frames - 30), f1: anim.frames, text: I.sting, x: 0.5, y: 0.36 });
    if (I.light && !keep) api.setLight(...I.light);
    if (I.theme && !keep) window.StudioPresets.dress(I, team, SE);
    state.sel3D = team[0].id; K.done('“' + name + '” is ready. Change the person, the words or the world.'); api.refresh3D(); api.changed(); K.play();
  }
  // Cuts between the heads and the wide view by who is talking
  function direct(K) {
    const list = state.objs3D.filter(e => e.kind !== 'light' && !e.hide);
    if (!list.length) { K.say('Add a 3D object first.'); return; }
    K.mark();
    Object.keys(anim.keys).forEach(id => { if (id.startsWith('cam|')) delete anim.keys[id]; });
    const cuts = [];
    list.forEach(e => (e.talks || []).forEach(l => cuts.push([l[0], e])));
    cuts.sort((a, b) => a[0] - b[0]);
    if (!cuts.length || cuts[0][0] > 14) cuts.unshift([0, null]);
    if (cuts.length < 3) { cuts.length = 0; const n = Math.max(3, Math.round(anim.frames / anim.fps / 2.2)); for (let i = 0; i < n; i++) cuts.push([Math.round(i * anim.frames / n), i % 3 === 0 ? null : list[i % list.length]]); }
    cuts.forEach(([f, e], i) => { const end = i + 1 < cuts.length ? cuts[i + 1][0] : anim.frames; shot(K, Math.max(0, f - (i ? 2 : 0)), end - 2, e && i % 4 !== 3 ? closeUp(e, i) : { ...WIDE, az: (hash(i) - 0.5) * 24 }, 1.1); });
    K.done(cuts.length + ' camera shots added.');
    api.changed();
  }

  /* ---------------------------------------------------------------- PANEL (drawn by the Animate tool) */
  let saved = 'null';
  let rec = null, open = new Set(['Ready-made scenes']);
  function tab(p, K) {
    const { el, btn, row, note: hint, head, grid, slider, check, pick, FIELD, MAIN } = K, m = M();
    saved = JSON.stringify(m);
    // One undo step for each change made in this panel
    const step = () => { const now = JSON.stringify(state.movie || null); if (now !== saved) { K.mark(saved); saved = now; } };
    const sec = (title, ...kids) => { const d = el('details', 'sec'), s = el('summary'), b = el('div', 'sec-body'); s.append(el('h3', '', title)); d.open = open.has(title); d.addEventListener('toggle', () => { if (d.open) open.add(title); else open.delete(title); }); b.append(...kids); d.append(s, b); p.append(d); };
    const chips = (label, names, on, fn) => { const r = row(...names.map(n => { const b = btn(n, () => fn(n)); if (on !== null) b.setAttribute('aria-pressed', on === n); return b; })); r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); return r; };
    const redraw = () => { step(); draw(); K.redraw(); api.changed(); }, sel = api.sel3D(), talker = sel && (sel.head || sel.parts || sel.face) ? sel : null;
    const field = (label, v, fn, type) => { const i = el(type === 'area' ? 'textarea' : 'input', FIELD); if (type === 'area') i.rows = 2; else if (type) { i.type = type; i.step = '0.1'; i.min = 0; } i.value = v; i.setAttribute('aria-label', label); i.addEventListener('change', () => { fn(i.value); step(); draw(); api.changed(); }); return i; };
    const sel1 = (label, list, v, fn) => { const s = el('select', FIELD); list.forEach(([a, t]) => { const o = el('option', '', t); o.value = a; s.append(o); }); s.value = v; s.addEventListener('change', () => { fn(s.value); redraw(); }); const l = el('label', 'fld', label + ' '); l.append(s); return l; };

    sec('Ready-made scenes', hint('Pick one to get two actors, lines, camera cuts, music and titles. Heads you made yourself are kept as actors.'), chips('Ready-made scenes', Object.keys(IDEAS), null, n => makeIdea(n, K)));

    const words = el('textarea', FIELD);
    words.rows = 4; words.placeholder = 'One line per subtitle'; words.setAttribute('aria-label', 'Subtitle lines');
    const add = async (talk) => {
      const all = window.StudioLong.lines(words.value);
      if (!all.length) { K.say('Type a line first.'); return; }
      open.add('Subtitles');
      if (talk) { await speak(K, talker, all, 'Calm'); return; }
      await window.StudioLong.inParts(all, async (l, part, total) => {
        K.mark();
        // A later part takes the place of the one before it
        if (total > 1) m.subs = m.subs.filter(s => s.who);
        let f = total > 1 ? 0 : anim.frame;
        const keep = total > 1 ? 10 : anim.frames;
        l.forEach(text => { const a = f; f += Math.round(anim.fps * Math.max(1.1, text.length * 0.065)); m.subs.push({ f0: a, f1: f, text }); f += 3; });
        anim.frames = Math.max(keep, Math.min(MAXF, f + 4));
        m.subs.sort((a, b) => a.f0 - b.f0);
        K.done(l.length + (l.length === 1 ? ' subtitle added.' : ' subtitles added.'));
        api.changed();
      });
    };
    const list = el('div', 'stack');
    m.subs.forEach((s, i) => { const t = 'Subtitle ' + (i + 1); const box = el('div', 'sub-row'); box.append(field(t + ' words', s.text, v => { s.text = v; }, 'area'), field(t + ' start, seconds', +(s.f0 / anim.fps).toFixed(2), v => { s.f0 = Math.round(v * anim.fps); }, 'number'), field(t + ' end, seconds', +(s.f1 / anim.fps).toFixed(2), v => { s.f1 = Math.max(s.f0 + 1, Math.round(v * anim.fps)); grow(s.f1); }, 'number'), btn('Go to', () => K.showFrame(s.f0)), btn('Remove', () => { m.subs.splice(i, 1); redraw(); })); box.children[3].setAttribute('aria-label', 'Go to ' + t.toLowerCase()); box.children[4].setAttribute('aria-label', 'Remove ' + t.toLowerCase()); list.append(box); });
    sec('Subtitles', words, btn('Choose a font (public library)', () => window.fonts.pick((f) => { M().font = f; K.say('Subtitles now use ' + f + '.'); })), row(btn('Add subtitles', () => add(false), MAIN), ...(talker ? [btn(talker.name + ' says them', () => add(true))] : [])), head('Style'), chips('Subtitle style', STYLES, m.style, n => { m.style = n; redraw(); }),
      grid(slider('Size %', 50, 200, 5, () => m.size, v => { m.size = v; draw(); }), sel1('Place', [['bottom', 'Bottom'], ['middle', 'Middle'], ['top', 'Top']], m.place, v => { m.place = v; })), ...(m.subs.length ? [head('Lines: words, start and end in seconds'), list] : []),
      row(btn('Open a subtitle file', () => pick('.srt,.vtt', async f => { const l = fromSRT(await f.text()); if (!l.length) { K.say('No subtitles found in that file.'); return; } m.subs = l; grow(Math.max(...l.map(s => s.f1))); redraw(); K.say(l.length + ' subtitles opened.'); })), ...(m.subs.length ? [btn('Save subtitle file', () => api.downloadBlob(new Blob([toSRT()], { type: 'text/plain' }), 'subtitles.srt')), btn('Remove all', () => { m.subs = []; redraw(); })] : [])));

    const text = el('input', FIELD), small = el('input', FIELD);
    text.placeholder = 'Title or name'; text.setAttribute('aria-label', 'Title or name'); small.placeholder = 'Smaller line'; small.setAttribute('aria-label', 'Smaller line');
    const LEN = { 'Fade in': 14, 'Fade out': 16, Flash: 7, Wipe: 18, 'Iris out': 24, Sticker: 28, 'Speed lines': 24, 'Big title': 60, 'Name tag': 72 };
    const put = (kind, t) => { const len = LEN[kind] || 96, f0 = kind === 'Fade out' || kind === 'Iris out' ? Math.max(0, anim.frames - len) : kind === 'Fade in' ? 0 : Math.min(anim.frame, Math.max(0, anim.frames - 6)); m.items.push({ kind, f0, f1: kind === 'Fade out' || kind === 'Iris out' ? anim.frames : f0 + len, text: t || text.value || (kind === 'Credits' ? 'Directed by\nYou\nStarring\nEveryone here\nSnacks\nPlenty' : kind === 'Name tag' ? 'Your name' : 'My movie'), small: small.value, x: 0.25 + 0.5 * hash(anim.frame + m.items.length), y: 0.24 + 0.2 * hash(m.items.length + 3) }); if (kind !== 'Fade out' && kind !== 'Iris out') grow(f0 + len); open.add('Titles and effects'); redraw(); K.say(kind + ' added at ' + (f0 / anim.fps).toFixed(1) + ' seconds.'); };
    const items = el('div', 'stack');
    m.items.forEach((q, i) => { const t = q.kind + ' ' + (i + 1), box = el('div', 'sub-row'), words = /title|tag|Credits|Sticker/.test(q.kind); box.append(words ? field(t + ' words', q.text, v => { q.text = v; }, q.kind === 'Credits' ? 'area' : '') : el('span', '', q.kind), field(t + ' start, seconds', +(q.f0 / anim.fps).toFixed(2), v => { q.f0 = Math.round(v * anim.fps); }, 'number'), field(t + ' end, seconds', +(q.f1 / anim.fps).toFixed(2), v => { q.f1 = Math.max(q.f0 + 1, Math.round(v * anim.fps)); }, 'number'), btn('Go to', () => K.showFrame(q.f0 + 6)), btn('Remove', () => { m.items.splice(i, 1); redraw(); })); box.children[3].setAttribute('aria-label', 'Go to ' + t); box.children[4].setAttribute('aria-label', 'Remove ' + t); items.append(box); });
    sec('Titles and effects', text, small, chips('Titles', ['Big title', 'Name tag', 'Credits'], null, n => put(n)), head('Comic hits'), chips('Comic hits', ['POW!', 'BOOM!', 'WHAT?!', 'LOL', 'OOPS!', 'YES!'], null, n => put('Sticker', n)), head('Effects'), chips('Effects', ['Fade in', 'Fade out', 'Flash', 'Wipe', 'Iris out', 'Speed lines', 'Rain', 'Confetti'], null, n => put(n)), row(check('Cinema bars', m.bars, v => { m.bars = v; redraw(); }), check('Old film', m.film, v => { m.film = v; redraw(); })), ...(m.items.length ? [head('On the timeline'), items] : []));

    const v = [btn('Voices, singing and effects', () => K.tab('voice'))];
    const own = async (f) => { try { if (talker) { const b = await audio().decodeAudioData(await f.arrayBuffer()), id = V().addRec(b.getChannelData(0), b.sampleRate); K.mark(); const at = anim.frame, last = V().lay(K, talker, { text: '', rec: id }, at); K.done(talker.name + ' now says your recording. ' + ((last - at) / anim.fps).toFixed(1) + ' seconds.'); api.changed(); return; } voice = await audio().decodeAudioData(await f.arrayBuffer()); m.voiceAt = anim.frame; grow(anim.frame + voice.duration * anim.fps); K.done('Sound added. Select a head, then press “Move the lips”. ' + voice.duration.toFixed(1) + ' seconds.'); api.changed(); } catch (e) { K.say('That sound could not be read.'); } };
    const record = async () => {
      if (rec) { rec.stop(); return; }
      let s;
      try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { K.say('The microphone is off or not allowed. You can use a sound file instead.'); return; }
      const r = new MediaRecorder(s), parts = [];
      rec = r; r.ondataavailable = (e) => parts.push(e.data);
      r.onstop = async () => { rec = null; s.getTracks().forEach(t => t.stop()); await own(new Blob(parts, { type: r.mimeType })); K.redraw(); };
      r.start(); K.redraw(); K.say('Recording. Speak, then press Stop recording.');
    };
    sec('Voices and music', ...v, row(...[['Music dips under speech', 'duck', m.duck !== false, (on) => on], ['Music fades in and out', 'fades', m.fadeIn !== 0, (on) => on]].map(([name, key, is]) => { const b = btn(name + (is ? ': on' : ': off'), () => { K.mark(); if (key === 'duck') m.duck = !is; else { m.fadeIn = is ? 0 : 0.5; m.fadeOut = is ? 0 : 1; } K.redraw(); }); b.setAttribute('aria-pressed', is); return b; })), head('Your own voice'), hint('Record or open a sound, and the selected head says it. It stays on this device.'), row(btn(rec ? 'Stop recording' : 'Record my voice', record, MAIN), btn('Use a sound file', () => pick('audio/*,video/mp4', own)), ...(voice ? [btn('Move the lips', () => { if (!talker) { K.say('Select a head first.'); return; } K.mark(); lipsync(K, talker); K.done('Lips now follow the sound.'); api.changed(); }), btn('Remove sound', () => { voice = null; m.voiceWho = null; redraw(); })] : [])), head('Music'), chips('Music', Object.keys(MUSIC), m.music, n => { m.music = n; redraw(); }), slider('Music volume', 0, 100, 5, () => m.musicVol, x => { m.musicVol = x; }), check('Sounds for titles and effects', m.sounds !== false, x => { m.sounds = x; }));

    sec('Camera and length', row(btn('Direct it for me', () => direct(K), MAIN)), hint('Cuts between close-ups and wide shots, following who is talking.'), head('Length'), chips('Length', ['3 s', '10 s', '20 s', '30 s', '60 s'], Math.round(anim.frames / anim.fps) + ' s', n => { anim.frames = Math.min(MAXF, parseInt(n, 10) * anim.fps); if (anim.frame >= anim.frames) K.showFrame(anim.frames - 1); K.refresh(); }));
    p.append(row(btn('Save the movie', () => K.tab('export'), MAIN), btn('Start over', () => { K.mark(); state.movie = null; state.objs3D.forEach(e => { delete e.talks; }); Object.keys(anim.keys).forEach(id => { if (id.startsWith('cam|')) delete anim.keys[id]; }); redraw(); })));
  }
  /* ---------------------------------------------------------------- THE EASY STEPS
     One head, one face, one Record button. While recording, the head follows the pointer and the lips follow the
     microphone. Everything ends up as normal keys, so the other tabs can still change it. */
  let take = null, line = '', mood = 'Calm';
  const badge = document.createElement('div');
  badge.className = 'take hidden'; badge.setAttribute('role', 'status');
  api.viewportContainer.append(badge);
  const easyHead = () => { const s = api.sel3D(); return s && s.head ? s : state.objs3D.find(e => e.head && !e.hide) || null; };
  const MOODS = ['Calm', 'Happy', 'Sad', 'Angry', 'Surprised', 'Smug'];
  const moodFace = (n) => ({ smile: (FEEL[n].smile || 0), sneer: (FEEL[n].sneer || 0), brow: (FEEL[n].brow || 0) });
  const MOVED = ['rx', 'ry', 'rz', 'f|smile', 'f|sneer', 'f|brow', 'f|mouth', 'f|wide', 'f|press', 'f|tongue', 'f|round'];
  const clear = (e) => { Object.keys(anim.keys).forEach(id => { if (MOVED.some(k => id === e.id + '|' + k)) delete anim.keys[id]; }); e.talks = []; const m = M(); m.subs = m.subs.filter(s => s.who !== e.id); };
  async function performance1(K, e) {
    const wait = (ms) => new Promise(r => setTimeout(r, ms)), me = take = { stop: () => { me.off = true; } };
    const V = api.viewportContainer, base = { rx: e.rx, ry: e.ry }, at = { x: 0, y: 0, down: false };
    let mic = null, heard = null, tool = null, parts = [], node = null, buf = null;
    K.stop(); K.showFrame(0); K.redraw();
    const show = (t) => { badge.textContent = t; badge.classList.toggle('hidden', !t); };
    show('Asking for the microphone…');
    try { mic = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (err) { /* no microphone: the mouse button opens the mouth */ }
    const move = (ev) => { if (ev.target.closest && !V.contains(ev.target) && !at.down) return; const r = V.getBoundingClientRect(); at.x = clamp((ev.clientX - r.left) / r.width * 2 - 1, -1, 1); at.y = clamp((ev.clientY - r.top) / r.height * 2 - 1, -1, 1); if (V.contains(ev.target)) { ev.preventDefault(); ev.stopImmediatePropagation(); } };
    const down = (ev) => { if (!V.contains(ev.target)) return; at.down = true; move(ev); }, up = () => { at.down = false; };
    const key = (ev) => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName || '')) return; const n = MOODS[+ev.key - 1]; if (n) { mood = n; press(); } else if (ev.key === ' ') at.down = ev.type === 'keydown'; else if (ev.key === 'Escape') me.stop(); else return; ev.preventDefault(); ev.stopImmediatePropagation(); };
    const press = () => document.querySelectorAll('[data-mood]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mood === mood));
    const L = [['pointermove', move], ['pointerdown', down], ['pointerup', up], ['pointercancel', up], ['keydown', key], ['keyup', (ev) => { if (ev.key === ' ') { at.down = false; ev.preventDefault(); ev.stopImmediatePropagation(); } }]];
    L.forEach(([t, f]) => window.addEventListener(t, f, true));
    const rows = [];
    try {
      for (let n = 3; n && !me.off; n--) { show(String(n)); await wait(700); }
      if (!me.off) {
        if (mic) {
          const c = audio(); if (c.resume) c.resume();
          node = c.createAnalyser(); node.fftSize = 1024; buf = new Float32Array(1024); c.createMediaStreamSource(mic).connect(node);
          tool = new MediaRecorder(mic); tool.ondataavailable = (ev) => parts.push(ev.data); heard = new Promise(r => { tool.onstop = r; }); tool.start();
        }
        const t0 = window.performance.now(), now = { rx: 0, ry: 0, mouth: 0, smile: 0, sneer: 0, brow: 0 };
        let peak = 0.03;
        while (!me.off) {
          const t = (window.performance.now() - t0) / 1000, f = Math.floor(t * anim.fps);
          if (t > 60) break;
          let open1 = at.down ? 75 : 0;
          if (node) { node.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const l = Math.sqrt(s / buf.length); peak = Math.max(peak * 0.999, l); open1 = l < 0.012 ? 0 : Math.pow(clamp(l / peak, 0, 1), 0.65) * 82; }
          const F = moodFace(mood), go = (k, v, q) => { now[k] += (v - now[k]) * q; };
          go('ry', at.x * 42, 0.22); go('rx', at.y * 26, 0.22); go('mouth', open1, 0.55); go('smile', F.smile, 0.2); go('sneer', F.sneer, 0.2); go('brow', F.brow, 0.2);
          if (!rows.length || f > rows[rows.length - 1].f) rows.push({ f, ...now });
          K.setMany({ [e.id + '|rx']: base.rx + now.rx, [e.id + '|ry']: base.ry + now.ry, [e.id + '|f|mouth']: now.mouth, [e.id + '|f|smile']: now.smile, [e.id + '|f|sneer']: now.sneer, [e.id + '|f|brow']: now.brow });
          state.obj3DDirty = true; api.render();
          show('● Recording ' + t.toFixed(0) + ' s');
          await wait(1000 / anim.fps - 2);
        }
      }
    } finally {
      L.forEach(([t, f]) => window.removeEventListener(t, f, true));
      if (tool && tool.state !== 'inactive') { tool.stop(); await heard; }
      if (mic) mic.getTracks().forEach(q => q.stop());
      take = null; show('');
      K.setMany({ [e.id + '|rx']: base.rx, [e.id + '|ry']: base.ry, ...Object.fromEntries(['mouth', 'smile', 'sneer', 'brow'].map(k => [e.id + '|f|' + k, 0])) });
    }
    if (rows.length < 5) { K.redraw(); K.say('Nothing was recorded.'); api.changed(); return; }
    K.mark(); clear(e);
    const m = M(), end = rows[rows.length - 1].f;
    anim.frames = clamp(end + 1, 10, MAXF);
    let sound = false;
    if (parts.length) try { const b = await audio().decodeAudioData(await new Blob(parts, { type: tool.mimeType }).arrayBuffer()); sound = V().addRec(b.getChannelData(0), b.sampleRate); } catch (err) { /* keeps the movement without the sound */ }
    if (m.voiceWho === e.id || !sound) { voice = null; m.voiceWho = null; }
    rows.forEach((r, i) => { if (i % 2 && i < rows.length - 1) return; K.putKey(e.id + '|rx', r.f, +(base.rx + r.rx).toFixed(2), 'curve').ease = 'curve'; K.putKey(e.id + '|ry', r.f, +(base.ry + r.ry).toFixed(2), 'curve').ease = 'curve'; ['smile', 'sneer', 'brow'].forEach(k => { K.putKey(e.id + '|f|' + k, r.f, Math.round(r[k]), 'curve').ease = 'curve'; }); if (!sound) K.putKey(e.id + '|f|mouth', r.f, Math.round(r.mouth), 'smooth'); });
    if (sound) { if (V().silent(e)) V().own(e).src = 'synth'; V().lay(K, e, { text: '', rec: sound }, 0, anim.frames - 1, true); }
    K.blinkKeys(e); anim.frame = 0;
    K.done(sound ? 'Recorded, with your voice.' : mic ? 'Recorded the movement, but the sound could not be read.' : 'Recorded without sound: the microphone is off or not allowed.');
    api.changed(); K.play();
  }
  async function sayLines(K, e) {
    const all = window.StudioLong.lines(line);
    if (!all.length) { K.say('Type what it should say first.'); return; }
    await oneScript(K, () => window.StudioLong.inParts(all, async (l) => {
      if (!await ready(K, e, l, mood)) return false;
      K.stop(); K.showFrame(0); K.mark(); clear(e);
      const m = M(); if (m.voiceWho === e.id) { voice = null; m.voiceWho = null; }
      let f = 6; anim.frames = MAXF;
      await window.StudioLong.each(l, text => { const a = f; f = say(K, e, text, f, mood) + 4; m.subs.push({ f0: a, f1: f, text, who: e.id }); f += 5; }, 'Voicing line');
      m.subs.sort((a, b) => a.f0 - b.f0);
      anim.frames = clamp(m.subs.reduce((n, s) => Math.max(n, s.f1 + 4), f + 8), 10, MAXF); anim.frame = 0;
      K.blinkKeys(e); K.done(e.name + ' is talking.'); api.changed(); K.play();
    }));
  }
  function easy(p, K) {
    const { el, btn, row, note: hint, FIELD, MAIN } = K, e = easyHead(), FP = api.faceParts();
    if (window.director && !take) p.append(btn('Type it, and I make the scene', () => window.director.open(), MAIN));
    const step = (n, title, ...kids) => { const s = el('section', 'step'), h = el('h3', '', n + '. ' + title); s.append(h, ...kids); p.append(s); };
    const group = (label, ...kids) => { const r = row(...kids); r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); return r; };
    const face = (fn) => { K.mark(); fn(); e.soft = undefined; api.changed(); K.redraw(); };
    const moods = () => group('Feeling', ...MOODS.map((n, i) => { const b = btn(take ? (i + 1) + ' ' + n : n, () => { mood = n; document.querySelectorAll('[data-mood]').forEach(q => q.setAttribute('aria-pressed', q.dataset.mood === n)); }); b.dataset.mood = n; b.setAttribute('aria-pressed', mood === n); return b; }));
    if (take) {
      step(3, 'Recording', hint('Talk, and move the pointer over the picture to turn the head. No microphone? Hold the mouse button or Space to open the mouth.'), moods(), btn('Stop recording', () => take && take.stop(), MAIN));
      return;
    }
    const go = el('details', 'sec'), gs = el('summary', '', 'Ready-made scenes: press one and watch'); go.append(gs, group('Ready-made scenes', ...Object.keys(STARTS).map(n => btn(n, () => start(n, K))), btn('Build a world', () => api.set().open('Worlds')))); go.open = !e; p.append(go);
    step(1, 'Pick a head', group('Heads', ...api.headNames.map(n => { const b = btn(n, () => {
      if (!e) { const q = api.addHead(n); if (q) { q.py = -0.05; state.obj3DDirty = true; api.changed(); K.redraw(); } return; }
      K.mark(); api.recast(e, n); e.soft = undefined; api.refresh3D(); api.changed(); K.redraw();
    }); b.setAttribute('aria-pressed', !!e && e.name.replace(/ \d+$/, '') === n); return b; })));
    if (!e) { p.append(hint('It appears on your picture. Then you can change its face and record it.')); return; }
    const pickPart = (label, type, none) => { const l = el('label', 'fld', label), s = el('select', FIELD), it = e.parts.items.find(i => i.type === type); [...(none ? [['', none]] : []), ...FP.stylesOf(type).map(v => [v, v])].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.append(o); }); s.value = it ? it.style : ''; s.addEventListener('change', () => face(() => FP.swap(e, type, s.value))); l.append(s); return l; };
    const skin = el('label', 'fld inline'), ci = el('input'); ci.type = 'color'; ci.value = e.head.skin; ci.addEventListener('change', () => face(() => { e.head.skin = ci.value; })); skin.append(ci, 'Skin');
    const parts = el('div', 'grid2'); parts.append(pickPart('Eyes', 'eyes'), pickPart('Hair', 'hair', 'No hair'), pickPart('Ears', 'ears', 'No ears'), pickPart('Glasses', 'glasses', 'No glasses'));
    const B = FP.BODY, body = (o, reshape) => { K.mark(); FP.dressBody(e, o, reshape); api.refresh3D(); api.changed(); frame('Full body'); };
    const choose = (label, list, value, fn) => { const l = el('label', 'fld', label), s = el('select', FIELD); list.forEach(v => { const o = el('option', '', v); o.value = v; s.append(o); }); s.value = value; s.addEventListener('change', () => fn(s.value)); l.append(s); return l; };
    // Points the camera at the chosen person, near or far
    const frame = (n) => { const c = state.cam3, y = e.root.position.y, x = e.root.position.x, tall = e.body ? e.s * 0.5 : e.s * 0.25; const v = { 'Close-up': [e.body ? 2.6 : 1.9, y + (e.body ? tall * 0.72 : 0)], 'Half': [1.7, y + (e.body ? tall * 0.4 : 0)], 'Full body': [1, y], 'Wide': [0.7, y] }[n]; Object.assign(c, { x, y: v[1], z: 0, az: 0, tilt: 0, roll: 0, zoom: v[0] }); state.obj3DDirty = true; api.changed(); };
    const bodyKids = [group('Body', btn('Head only', () => { K.mark(); FP.setBody(e, false); api.refresh3D(); api.changed(); frame('Half'); K.redraw(); }), ...Object.keys(B.SHAPES).map(n => btn(n, () => { body(B.SHAPES[n], true); K.redraw(); })))];
    if (e.body) {
      const g = el('div', 'grid2');
      g.append(choose('Top', B.TOPS, e.body.top, v => body({ top: v })), choose('Bottom', B.BOTTOMS, e.body.bottom, v => body({ bottom: v })), choose('Shoes', B.SHOES, e.body.shoes, v => body({ shoes: v })));
      [['topColor', 'Top colour'], ['bottomColor', 'Bottom colour']].forEach(([k, t]) => { const l = el('label', 'fld inline'), i = el('input'); i.type = 'color'; i.value = e.body[k]; i.addEventListener('change', () => body({ [k]: i.value })); l.append(i, t); g.append(l); });
      bodyKids.push(g, ...[['tall', 'Height'], ['build', 'Weight'], ['muscle', 'Muscle'], ['belly', 'Belly']].map(([k, t]) => { const l = el('label', 'fld', t), i = el('input', 'slider'); Object.assign(i, { type: 'range', min: -1.5, max: 1.5, step: 0.05, value: e.body[k] || 0 }); i.addEventListener('change', () => body({ [k]: +i.value })); l.append(i); return l; }));
    }
    const types = el('select', FIELD), tl = el('label', 'fld', '50 ready people: pick one'); [['', 'Choose…'], ...Object.keys(B.TYPES).map(n => [n, n])].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; types.append(o); }); types.addEventListener('change', () => { if (types.value) { body(B.TYPES[types.value], true); K.redraw(); } }); tl.append(types);
    step(2, 'Pick a body', tl, ...bodyKids);
    step(3, 'Change the face', btn('New random face', () => face(() => { FP.shuffle(e); })), parts, group('More', skin, btn('Nose, lips and more', () => { state.sel3D = e.id; api.refresh3D(); api.openFaceKit(); })));
    const other = (n) => { const q = api.addHead(n); if (!q) return; const k = state.objs3D.filter(o => o.head).length; FP.dressBody(q, {}); q.px = (k % 2 ? -1 : 1) * 0.55 * Math.floor(k / 2 + 0.5); state.sel3D = q.id; state.obj3DDirty = true; api.refresh3D(); api.changed(); K.redraw(); };
    const people = state.objs3D.filter(o => o.head);
    step(4, 'Set the scene',
      el('h4', '', 'Place'), group('Place', ...Object.keys(api.set().WORLDS).map(n => btn(n, () => { api.set().world(n); K.redraw(); }))),
      el('h4', '', 'Light'), group('Light', ...[['Day', 'studio', 1.8, '#ffffff'], ['Sunset', 'sky', 2, '#ffb070'], ['Night', 'studio', 0.5, '#7d9cff'], ['Scary', 'studio', 1.1, '#ff3b30']].map(([n, env, int, col]) => btn(n, () => { api.setLight(env, int, col); api.changed(); }))),
      el('h4', '', 'Camera'), group('Camera', ...['Close-up', 'Half', 'Full body', 'Wide'].map(n => btn(n, () => frame(n)))),
      el('h4', '', 'People'), group('People', ...people.map(o => { const b = btn(o.name, () => { state.sel3D = o.id; api.refresh3D(); K.redraw(); }); b.setAttribute('aria-pressed', o === e); return b; }), ...api.headNames.filter(n => n !== 'Child').map(n => btn('Add ' + n, () => other(n)))));
    const W = window.weapons;
    if (W) step(5, 'Wounds and blood', hint('Pick a weapon, then tap where the wound goes. It bleeds, runs and pools, and it is saved in your video. Children are never hurt.'),
      group('Weapon', ...['Toy blaster', 'Scatter blaster', 'Longbow', 'Chainsaw'].map(n => btn(n, () => W.easy(n)))),
      choose('How much blood', ['Light', 'Heavy', 'Crazy'], W.on.amount, v => { W.on.amount = v; }), btn('Clean up', () => W.cleanUp()));
    const ta = el('textarea', FIELD), l = el('label', 'fld', 'Or type what it says'); ta.rows = 2; ta.value = line; ta.placeholder = 'Hello! I live in your picture.'; ta.addEventListener('input', () => { line = ta.value; }); l.append(ta);
    step(6, 'Record it', hint('Press Record, then talk and move the pointer. The head copies you. Your voice stays on this device.'), btn('● Record', () => performance1(K, e), MAIN), el('h4', '', 'Feeling'), moods(), l, group('Say it', btn('Say it', () => sayLines(K, e)), btn('Change the voice', () => K.tab('voice'))));
    const made = Object.keys(anim.keys).some(id => id.startsWith(e.id + '|'));
    step(7, 'Watch and save', made ? group('Watch and save', btn(anim.playing ? 'Stop' : 'Play', () => anim.playing ? K.stop() : K.play()), btn('Save video', () => K.tab('export'), MAIN)) : hint('Record something first.'));
  }

  return { easy, paint, draw, tab, playing, sounds, track, clock, encode, audioCodec, hasSound, follow, speak, audio, data: () => state.movie, STARTS, start, lastStart: () => last, restore: (d) => { state.movie = d; saved = JSON.stringify(d); draw(); }, makeIdea };
};
