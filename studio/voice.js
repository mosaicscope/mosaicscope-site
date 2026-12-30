/* The Voice tab of MosaicScope Studio: who sounds like what, what they say or sing, and how the lips follow.

   A line on the timeline is a recipe (words, feeling, notes), never a sound file: the sound is made from it
   when needed, so undo, a new voice or a new effect only means making it again. voxcore.js makes the built-in
   voices and all effects; voxai.js runs the AI voices. Recordings stay in memory on this device.

   e.vox  = { src: 'synth' | 'kokoro' | 'piper' | 'file' | 'silent', preset, p, voice, with, mix, pack, speaker, file, fx, vol }
   e.song = { notes: [{ t, d, n, v }], words, bpm, hold, glide }
   e.talks = [[first frame, last frame, is a question, { text, mood, notes, hold, glide, rate, rec }], …] */
window.StudioVoice = function (api) {
  'use strict';
  const X = window.VoxCore, { state } = api, anim = state.anim, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), copy = (o) => JSON.parse(JSON.stringify(o));

  /* ---------------------------------------------------------------- THE VOICES */
  const PRESETS = {
    Woman: { p: { pitch: 205, size: 1.17, breath: 0.14 } }, Man: { p: { pitch: 115 } }, Child: { p: { pitch: 290, size: 1.32, bright: 0.6 } },
    Elder: { p: { pitch: 138, size: 1.02, shake: 0.5, rough: 0.14, breath: 0.2, rate: 0.86 } }, Hero: { p: { pitch: 88, size: 0.93, tense: 0.5, range: 1.1 } }, Giant: { p: { pitch: 62, size: 0.8, rate: 0.82, rough: 0.2 } },
    Goofy: { p: { pitch: 175, size: 0.95, range: 2, nasal: 0.5, rate: 1.05 } }, Newsreader: { p: { pitch: 125, range: 1.25, rate: 1.1, tense: 0.4 } }, Witch: { p: { pitch: 245, size: 1.12, range: 1.7, rough: 0.5, nasal: 0.5 } },
    Chipmunk: { p: { pitch: 420, size: 1.5, rate: 1.22 } }, Robot: { p: { pitch: 110, flat: 1, tense: 0.8 }, fx: { robot: 40 } }, Alien: { p: { pitch: 170, size: 1.28, range: 1.4 }, fx: { wobble: 45, harmony: 'Octave down' } },
    Monster: { p: { pitch: 55, size: 0.72, rough: 0.8, rate: 0.85 }, fx: { drive: 22 } }, Ghost: { p: { pitch: 190, size: 1.1, whisper: 0.6, breath: 0.5, rate: 0.8, shake: 0.4 }, fx: { room: 75, roomSize: 90 } }, Whisper: { p: { whisper: 1, size: 1.08 } },
    Opera: { p: { pitch: 190, size: 1.08, vibrato: 1, tense: 0.45, rate: 0.85, range: 1.5 }, fx: { room: 50, roomSize: 70 } }
  };
  // Voice buttons from before this tab existed
  const OLD = { Deep: 'Hero', High: 'Child', Chipmunk: 'Chipmunk', Robot: 'Robot', Whisper: 'Whisper' };
  const HEADS = { Woman: 'Woman', Man: 'Man', Child: 'Child', Elder: 'Elder', Heavy: 'Giant', Hero: 'Hero', Alien: 'Alien', Goofy: 'Goofy' };
  const FX = {
    'No effect': {}, 'Auto-tune': { tune: 100, speed: 100 }, 'Soft tune': { tune: 70, speed: 70, double: 35, room: 20 }, 'Pop star': { tune: 100, speed: 92, double: 60, echo: 22, room: 28 }, Choir: { harmony: 'Choir', room: 65, roomSize: 85 }, Trio: { harmony: 'Trio', room: 20 }, Robot: { robot: 100 }, 'Old radio': { radio: 100, drive: 15 }, Megaphone: { radio: 75, drive: 55, echo: 15, echoTime: 12 }, Cave: { room: 80, roomSize: 95, echo: 35 }, 'Big hall': { room: 50, roomSize: 80 }, Canyon: { echo: 75, echoTime: 45, room: 20 }, Demon: { pitch: -5, size: -35, harmony: 'Octave down', drive: 30, room: 40 }, Tiny: { pitch: 9, size: 45 }, Underwater: { muffle: 72, wobble: 65, room: 30 }, 'Broken toy': { crush: 62, wobble: 30, pitch: 4 }, 'Behind a wall': { muffle: 62 }, Stutter: { chop: 80 }, Backwards: { reverse: true }
  };
  // Kokoro voices, with friendlier words for the codes: [name, group]
  const PEOPLE = { 'American women': ['af_heart', 'af_bella', 'af_nicole', 'af_aoede', 'af_kore', 'af_sarah', 'af_nova', 'af_alloy', 'af_sky', 'af_jessica', 'af_river'], 'American men': ['am_fenrir', 'am_michael', 'am_puck', 'am_echo', 'am_eric', 'am_liam', 'am_onyx', 'am_santa', 'am_adam'], 'British women': ['bf_emma', 'bf_isabella', 'bf_alice', 'bf_lily'], 'British men': ['bm_george', 'bm_fable', 'bm_lewis', 'bm_daniel'] };
  const nameOf = (id) => id.slice(3, 4).toUpperCase() + id.slice(4);
  // Only packs whose licence allows any use, also paid work. [name, megabytes, number of voices, path, licence, made from]
  const HUB = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/en/';
  const PACKS = {
    libritts: ['Big crowd, 904 voices', 79, 904, 'en_US/libritts_r/medium/en_US-libritts_r-medium', 'CC BY 4.0', 'LibriTTS-R'],
    vctk: ['Britain and beyond, 109 voices', 77, 109, 'en_GB/vctk/medium/en_GB-vctk-medium', 'CC BY 4.0', 'CSTR VCTK Corpus'],
    aru: ['Liverpool, 12 voices', 77, 12, 'en_GB/aru/medium/en_GB-aru-medium', 'CC BY 4.0', 'ARU speech corpus, University of Liverpool'],
    alba: ['Alba, Scottish', 63, 1, 'en_GB/alba/medium/en_GB-alba-medium', 'CC BY 4.0', 'Alba speech corpus, University of Edinburgh'],
    kristin: ['Kristin', 64, 1, 'en_US/kristin/medium/en_US-kristin-medium', 'public domain', 'LibriVox'], norman: ['Norman', 64, 1, 'en_US/norman/medium/en_US-norman-medium', 'public domain', 'LibriVox'], john: ['John', 64, 1, 'en_US/john/medium/en_US-john-medium', 'public domain', 'LibriVox'], bryce: ['Bryce', 64, 1, 'en_US/bryce/medium/en_US-bryce-medium', 'public domain', 'Bryce'],
    cori: ['Cori, British', 114, 1, 'en_GB/cori/high/en_GB-cori-high', 'public domain', 'LibriVox'], joe: ['Joe', 63, 1, 'en_US/joe/medium/en_US-joe-medium', 'CC0', 'OHF-Voice'], mike: ['Mike', 63, 1, 'en_US/mike/medium/en_US-mike-medium', 'CC0', 'OHF-Voice'], kathleen: ['Kathleen', 63, 1, 'en_US/kathleen/medium/en_US-kathleen-medium', 'CC0', 'OHF-Voice'], sam: ['Sam, neither man nor woman', 63, 1, 'en_US/sam/medium/en_US-sam-medium', 'Apache 2.0', 'Sam, Accenture']
  };
  // A face made from drawn or photo parts opens its mouth but has no lip or tongue shapes
  const photo = (e) => !!e.face && !e.parts && !e.head;
  const canTalk = (e) => !!e && !!(e.head || e.parts || e.face);
  const DEF = new WeakMap();
  function vox(e) {
    if (e.vox) return e.vox;
    const k = [e.voice, e.name, e.voicePitch].join(), d = DEF.get(e);
    if (d && d.k === k) return d.v;
    const old = e.voice && e.voice !== 'Normal' ? e.voice : null, name = old === 'Silent' ? 'Man' : OLD[old] || HEADS[(e.name || '').replace(/ \d+$/, '')] || 'Man';
    const v = { src: old === 'Silent' ? 'silent' : 'synth', preset: name, p: Object.assign({}, PRESETS[name].p), fx: Object.assign({}, PRESETS[name].fx) };
    if (e.voicePitch) v.p.pitch = e.voicePitch;
    DEF.set(e, { k, v });
    return v;
  }
  const preset = (n) => PRESETS[n] || PRESETS.Man;
  const own = (e) => e.vox || (e.vox = vox(e));
  const silent = (e) => vox(e).src === 'silent';
  const isAI = (v) => v.src === 'kokoro' || v.src === 'piper' || v.src === 'file';

  /* ---------------------------------------------------------------- THE DICTIONARY (CMU, 126,000 words) */
  let book = null;
  function dictionary() {
    if (!book) book = import('https://cdn.jsdelivr.net/npm/cmu-pronouncing-dictionary@3.0.0/index.js').then(m => X.setDictionary(m.dictionary)).catch(() => { book = null; });
    // Without it, spelling rules still say the words
    return Promise.race([book, new Promise(r => setTimeout(r, 6000))]);
  }

  /* ---------------------------------------------------------------- AI VOICES */
  let worker = null, asked = 0, tell = () => {};
  const waiting = new Map(), FILES = new Map();
  function ask(q) {
    if (!worker) {
      worker = new Worker('voxai.js', { type: 'module' });
      worker.onmessage = (ev) => { const d = ev.data, w = waiting.get(d.id); if (!w) return; if (d.done) { waiting.delete(d.id); w.yes(d); } else if (d.error) { waiting.delete(d.id); w.no(new Error(d.error)); } else tell('Downloading the voice: ' + Math.round(d.got / 1e6) + (d.total ? ' of ' + Math.round(d.total / 1e6) : '') + ' MB. This happens once.'); };
      worker.onerror = () => { waiting.forEach(w => w.no(new Error('this browser could not start the AI voices'))); waiting.clear(); worker = null; };
    }
    return new Promise((yes, no) => { const id = ++asked; waiting.set(id, { yes, no }); worker.postMessage(Object.assign({ id }, q)); });
  }
  function resample(x, a, b) {
    if (a === b) return x;
    const n = Math.floor(x.length * b / a), o = new Float32Array(n), at = (i) => x[clamp(i, 0, x.length - 1)];
    for (let i = 0; i < n; i++) { const p = i * a / b, j = Math.floor(p), t = p - j, y0 = at(j - 1), y1 = at(j), y2 = at(j + 1), y3 = at(j + 2), c = (y2 - y0) / 2, d = y0 - 2.5 * y1 + 2 * y2 - y3 / 2, e = (y3 - y0) / 2 + 1.5 * (y1 - y2); o[i] = ((e * t + d) * t + c) * t + y1; }
    return o;
  }
  // Long texts are spoken in pieces, cut at pauses where there are any
  function pieces(plan) {
    const out = [[]]; let n = 0;
    plan.phones.forEach((q, i) => { const l = out[out.length - 1], pv = plan.phones[i - 1]; if ((n > 70 && pv && pv.p === '_') || (n > 170 && pv && pv.w !== q.w)) { out.push([q]); n = 1; } else { l.push(q); n++; } });
    return out.filter(l => l.some(q => q.p !== '_')).map(l => l[0].p === '_' ? l : [{ p: '_', s: -1, w: l[0].w, end: '' }, ...l]);
  }
  async function aiSpeak(v, plan, speed) {
    const sound = [], phones = []; let t = 0;
    for (const part of pieces(plan)) {
      const sub = { phones: part, voice: plan.voice }, k = v.src === 'kokoro', s = X.ipa(sub, !k);
      const q = k ? { kind: 'kokoro', voice: v.voice || 'af_heart', with: v.with, mix: (v.mix || 0) / 100 } : v.src === 'file' ? Object.assign({ kind: 'piper', key: v.file, speaker: v.speaker || 0 }, FILES.get(v.file)) : { kind: 'piper', key: v.pack, url: HUB + PACKS[v.pack][3] + '.onnx', speaker: v.speaker || 0 };
      if (v.src === 'file' && !FILES.has(v.file)) throw new Error('open the voice file “' + v.file + '” again');
      const r = await ask(Object.assign(q, { chars: s.chars, speed })), x = X.level(resample(r.audio, r.rate, X.RATE)), len = x.length / X.RATE;
      let list;
      if (r.start) {
        const at = new Array(part.length).fill(null);
        s.of.forEach((i, c) => { if (i >= 0 && r.start[c] !== null && at[i] === null) at[i] = r.start[c]; });
        at[0] = 0; for (let i = part.length - 1, nx = len; i >= 0; i--) { if (at[i] === null) at[i] = nx; nx = at[i]; }
        list = part.map((p, i) => Object.assign({}, p, { t: at[i], d: (i < part.length - 1 ? at[i + 1] : len) - at[i] }));
      } else {
        // This kind of voice does not tell its timing, so our own voice says it too and the two are matched
        let u = 0; const guide = part.map(p => { const q2 = Object.assign({}, p, { t: u, d: p.d || 0.03 }); u += q2.d; return q2; });
        const f0 = new Float32Array(Math.ceil(u / X.FR) + 1).fill(150);
        list = X.align(x, X.RATE, { phones: guide, len: u, f0, voice: Object.assign({}, X.BASE, { size: 1.08 }) });
      }
      // The model leaves quiet at both ends
      const first = Math.max(0, (list[1] ? list[1].t : 0) - 0.04), lastQ = list.filter(p => p.p !== '_').pop(), end = Math.min(len, lastQ.t + lastQ.d + 0.12), more = plan.phones[plan.phones.length - 1] === part[part.length - 1] ? 0 : 0.16;
      list.forEach(p => { const a = clamp(p.t, first, end), b = clamp(p.t + p.d, first, end); phones.push(Object.assign(p, { t: a - first + t, d: b - a })); });
      phones[phones.length - 1].d += more;
      sound.push(x.subarray(Math.floor(first * X.RATE), Math.floor(end * X.RATE)), new Float32Array(Math.round(more * X.RATE)));
      t = sound.reduce((a, b) => a + b.length, 0) / X.RATE;
    }
    const audio = new Float32Array(sound.reduce((a, b) => a + b.length, 0)); let o = 0; sound.forEach(b => { audio.set(b, o); o += b.length; });
    return { audio, phones };
  }

  /* ---------------------------------------------------------------- MAKING A LINE
     raw = the voice alone, done = with effects. Both are remembered, so moving an effect slider never asks the AI again. */
  const RAW = new Map(), DONE = new Map(), RECS = new Map(), busy = new Map();
  const keep = (map, k, v) => { map.delete(k); map.set(k, v); if (map.size > 160) map.delete(map.keys().next().value); return v; };
  const rawKey = (v, l) => JSON.stringify([l.rec ? 'rec' : v.src, l.rec || (v.src === 'synth' ? v.p : v.src === 'kokoro' ? [v.voice, v.with, v.with ? v.mix : 0] : [v.pack, v.file, v.speaker]), l.text, l.rec ? 0 : l.mood, l.rate || 1, l.notes || 0, l.hold || 0, l.glide, X.hasDictionary() || l.dict === 0]);
  const doneKey = (v, l) => rawKey(v, l) + JSON.stringify(Object.assign({}, X.FX0, v.fx));
  const songOf = (l, voice, text) => X.planSong(text || l.text, voice, l.notes, { hold: l.hold, glide: l.glide });
  function rawNow(v, l) {
    if (l.rec) {
      const r = RECS.get(l.rec); if (!r) return null;
      const plan = l.text ? X.planSpeech(l.text, { pitch: 150, size: 1.08 }) : null, phones = plan ? X.align(r, X.RATE, plan) : null;
      if (l.notes && phones) { const s = songOf(Object.assign({}, l, { hold: true, notes: l.notes.slice(0, Math.max(1, X.syllables(plan.words).length)) }), {}); return { audio: X.toSong(r, X.RATE, X.pair(phones, s), s, 1), phones: s.phones, len: s.len, lead: s.lead, sung: true }; }
      return { audio: r, phones, len: r.length / X.RATE };
    }
    const p = Object.assign({}, v.p, { rate: (v.p && v.p.rate || 1) * (l.rate || 1) }), plan = l.notes ? songOf(l, p) : X.planSpeech(l.text, p, l.mood);
    return plan && { audio: X.render(plan), phones: plan.phones, len: plan.len, lead: plan.lead, sung: !!l.notes };
  }
  async function rawAI(v, l) {
    const m = X.MOOD[l.mood] || {}, song = l.notes ? songOf(l, { vibrato: 0.35 }) : null, plan = X.planSpeech(song ? song.words : l.text, {}, song ? 'Calm' : l.mood);
    if (!plan) return null;
    const r = await aiSpeak(v, plan, clamp((song ? 0.9 : m.rate || 1) * (l.rate || 1), 0.5, 2));
    if (!song) return { audio: r.audio, phones: r.phones, len: r.audio.length / X.RATE, lift: m.pitch ? 12 * Math.log2(m.pitch) * 0.6 : 0 };
    return { audio: X.toSong(r.audio, X.RATE, X.pair(r.phones, song), song, 1), phones: song.phones, len: song.len, lead: song.lead, sung: true };
  }
  function finish(v, l, raw) {
    if (!raw) return null;
    const fx = Object.assign({}, v.fx); if (raw.lift) fx.pitch = (fx.pitch || 0) + raw.lift;
    const plainFx = Object.keys(fx).every(k => fx[k] === X.FX0[k]), a = plainFx ? raw.audio : X.effects(raw.audio, X.RATE, fx, raw.sung).audio;
    return keep(DONE, doneKey(v, l), { audio: a, phones: raw.phones, len: raw.len, lead: raw.lead || 0 });
  }
  // What can be had at once: anything the built-in voice makes, or an AI line made earlier
  function now(v, l) {
    const k = doneKey(v, l); if (DONE.has(k)) return DONE.get(k);
    const rk = rawKey(v, l); let raw = RAW.get(rk);
    if (!raw && (l.rec || !isAI(v))) { raw = rawNow(v, l); if (raw) keep(RAW, rk, raw); }
    return raw ? finish(v, l, raw) : null;
  }
  async function make(v, l) {
    const r = now(v, l); if (r || l.rec || !isAI(v)) return r;
    const rk = rawKey(v, l);
    if (!busy.has(rk)) busy.set(rk, rawAI(v, l).then(q => { if (q) keep(RAW, rk, q); return q; }).finally(() => busy.delete(rk)));
    return finish(v, l, await busy.get(rk));
  }
  const buffer = (r) => { if (!r.buf) { r.buf = new AudioBuffer({ length: Math.max(1, r.audio.length), sampleRate: X.RATE, numberOfChannels: 1 }); r.buf.copyToChannel(r.audio, 0); } return r.buf; };
  // For the sound track: every line with its place, and the lines that still have to be made
  function lines() { return state.objs3D.filter(e => !e.hide && e.talks && !silent(e)).flatMap(e => e.talks.filter(t => t[3]).map(t => ({ e, t, v: vox(e) }))); }
  const track = () => lines().map(({ e, t, v }) => { const r = now(v, t[3]); return r && { f: t[0], buf: buffer(r), vol: (v.vol === undefined ? 100 : v.vol) / 100 * 0.95, who: e.id }; }).filter(Boolean);
  const missing = () => lines().filter(({ v, t }) => !now(v, t[3]) && !(t[3].rec && !RECS.has(t[3].rec)));
  async function prepare() { for (const { v, t } of missing()) await make(v, t[3]); }

  /* ---------------------------------------------------------------- PUTTING A LINE ON THE TIMELINE */
  function lips(K, e, r, f0, last, mood) {
    const id = (k) => e.id + '|f|' + k, ch = photo(e) ? ['mouth'] : ['mouth', 'wide', 'press', 'tongue', 'bite'], fps = anim.fps;
    K.wipe(ch.map(id), f0, last);
    if (!r.phones) { api.movie().follow(K, e, r.audio, X.RATE, f0, last); return; }
    const M = X.mouth(r.phones, fps, r.len), k = mood === 'Shouting' ? 1.2 : mood === 'Tired' ? 0.8 : 1;
    // Louder moments open the mouth wider
    const hop = Math.floor(X.RATE / fps), loud = M.map((q, f) => { let s = 0; for (let i = f * hop; i < Math.min(r.audio.length, (f + 1) * hop); i++) s += r.audio[i] * r.audio[i]; return Math.sqrt(s / hop); }), top = Math.max(0.05, ...loud);
    ch.forEach((name, c) => {
      const v = M.map((q, f) => clamp(c ? q[c] : q[0] * k * (0.78 + 0.32 * Math.min(1, loud[f] / top * 1.4)), -100, 110)), n = Math.min(v.length, last - f0);
      // Lips and jaw have weight: they pass through shapes without stopping in them. Closed lips stay truly closed
      const shut = (f) => M[f] && M[f][2] > 60, w = c < 2 ? v.map((q, f) => shut(f) ? q : (v[f - 1] === undefined ? q : v[f - 1]) * 0.22 + q * 0.56 + (v[f + 1] === undefined ? q : v[f + 1]) * 0.22) : v;
      K.putKey(id(name), f0, 0, 'curve').ease = 'curve';
      for (let f = 1; f < n; f++) if (f === n - 1 || Math.abs(w[f] - w[f - 1]) > 0.7 || Math.abs((w[f + 1] || 0) - w[f]) > 0.7) K.putKey(id(name), f0 + f, +w[f].toFixed(1), 'curve').ease = 'curve';
      K.putKey(id(name), last, 0, 'smooth');
    });
  }
  // How loud a line is at each frame, 0 to 1, for the head and the eyebrows to follow
  function loudness(e, line) { const l = Object.assign({ mood: 'Calm' }, line), v = vox(e), r = now(v, l) || rawNow(Object.assign({}, v, { src: 'synth', p: v.p || PRESETS.Man.p }), l); if (!r) return []; const hop = Math.floor(X.RATE / anim.fps), out = []; for (let i = 0; i < r.audio.length; i += hop) { let s = 0, n = 0; for (let j = i; j < Math.min(r.audio.length, i + hop); j += 4) { s += r.audio[j] * r.audio[j]; n++; } out.push(Math.sqrt(s / Math.max(1, n))); } const top = Math.max(1e-4, ...out); return out.map((q, i) => ((out[i - 1] || 0) + 2 * q + (out[i + 1] || 0)) / 4 / top); }
  function brows(K, e, f0, last, ask1) {
    const b = e.id + '|f|brow', bv = K.get(b);
    K.wipe([b], f0, last);
    [[f0, bv], [f0 + 4, clamp(bv + 28, -100, 100)], [f0 + 12, bv], [last - 6, clamp(bv + (ask1 ? 45 : 0), -100, 100)], [last, bv]].forEach(([q, v]) => { if (q >= f0 && q <= last) K.putKey(b, Math.round(q), v, 'smooth'); });
  }
  /* Lays a line down at a frame and returns its last frame. If an AI line is not made yet, the built-in timing
     is used until it is. `max` is the last frame it may use. */
  function lay(K, e, line, f0, max, keepBrows) {
    const v = vox(e), sec = ((max || 7200) - f0) / anim.fps;
    let l = Object.assign({ mood: 'Calm' }, line), r = now(v, l) || rawNow(Object.assign({}, v, { src: 'synth', p: v.p || PRESETS.Man.p }), l);
    if (!r) return f0;
    // A little faster when there is not enough room
    if (r.len > sec && sec > 0.3 && !l.notes && !l.rec) { l.rate = clamp((l.rate || 1) * r.len / sec * 1.03, 0.5, 1.5); r = now(v, l) || r; }
    const last = Math.min(max || 7200, f0 + Math.ceil(r.len * anim.fps) + 1);
    if (last >= anim.frames) anim.frames = Math.min(7200, last + 1);
    lips(K, e, r, f0, last, l.mood);
    if (!keepBrows) brows(K, e, f0, last, /\?\s*$/.test(l.text || ''));
    e.talks = (e.talks || []).filter(t => t[1] <= f0 || t[0] >= last).concat([[f0, last, /\?\s*$/.test(l.text || ''), l]]).sort((a, b) => a[0] - b[0]);
    return last;
  }
  function addRec(x, rate) { const id = 'r' + Date.now().toString(36) + RECS.size; RECS.set(id, X.level(resample(x, rate, X.RATE))); return id; }
  // After a change of voice: every line of this character is made again and the lips follow the new timing
  let turn = 0;
  async function again(K, e, quiet) {
    const v = own(e), mine = ++turn, todo = (e.talks || []).filter(t => t[3]);
    if (!todo.length || v.src === 'silent') return;
    try {
      if (!await window.StudioLong.each(todo, async (t) => { if (!now(v, t[3])) { tell('Making the lines in this voice…'); await make(v, t[3]); } }, 'Remaking line')) return;
    } catch (err) { tell('The voice could not be made: ' + err.message + '.'); return; }
    if (mine !== turn || !state.objs3D.includes(e)) return;
    const starts = state.objs3D.flatMap(o => (o.talks || []).map(t => t[0])).sort((a, b) => a - b), subs = (state.movie && state.movie.subs) || [];
    todo.forEach(t => {
      if (!e.talks.includes(t)) return;
      const nx = starts.find(f => f > t[0]), line = Object.assign({}, t[3]); if (!line.notes) delete line.rate;
      const was = t[1], room = nx ? nx - 1 : 7199, last = lay(K, e, line, t[0], line.notes || line.rec ? Math.max(room, was) : room, true);
      subs.forEach(s => { if (s.who === e.id && Math.abs(s.f0 - t[0]) < 3) s.f1 = Math.max(last, s.f0 + 6); });
    });
    // A faster fit asks the AI once more
    try { for (const t of e.talks) if (t[3] && !now(v, t[3])) await make(v, t[3]); } catch (err) { /* played when it can be made */ }
    if (!quiet) K.done('Every line now has the new voice.');
    api.changed();
  }

  /* ---------------------------------------------------------------- LISTENING
     Plays a line without touching the timeline, with the mouth moving along */
  const shape = (K, e, q) => { const id = e.id + '|f|'; K.setMany(photo(e) ? { [id + 'mouth']: q[0] } : { [id + 'mouth']: q[0], [id + 'wide']: q[1], [id + 'press']: q[2], [id + 'tongue']: q[3] }); state.obj3DDirty = true; api.render(); };
  let heard = null;
  function hush(K) { if (!heard) return; const h = heard; heard = null; try { h.src.stop(); } catch (e) { /* already over */ } cancelAnimationFrame(h.raf); if (h.e && K) { K.showFrame(anim.frame); } if (h.end) h.end(); }
  function listen(K, e, r, onTick, end) {
    hush(K);
    const c = api.audio(); if (c.state === 'suspended') c.resume();
    const src = c.createBufferSource(), g = c.createGain(), M = r.phones ? X.mouth(r.phones, 60, r.len) : null, id = e.id + '|f|', v = vox(e), t0 = c.currentTime + 0.05;
    src.buffer = buffer(r); g.gain.value = (v.vol === undefined ? 100 : v.vol) / 100 * 0.9; src.connect(g).connect(c.destination); src.start(t0);
    const h = heard = { src, e, end, raf: 0 };
    let last = 0;
    const tick = () => {
      if (heard !== h) return;
      const t = c.currentTime - t0, n = performance.now();
      if (t > r.audio.length / X.RATE) { hush(K); return; }
      if (onTick) onTick(t);
      if (M && n - last > 32) { last = n; const q = M[clamp(Math.round(t * 60), 0, M.length - 1)] || [0, 0, 0, 0]; shape(K, e, q); }
      h.raf = requestAnimationFrame(tick);
    };
    tick();
  }

  /* ---------------------------------------------------------------- TUNES
     Traditional melodies and a few of our own: [note, beats] */
  const TUNES = {
    Twinkle: { bpm: 110, words: 'Twinkle twinkle little star, how I wonder what you are', n: [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2], [65, 1], [65, 1], [64, 1], [64, 1], [62, 1], [62, 1], [60, 2]] },
    'Row your boat': { bpm: 120, words: 'Row row row your boat, gently down the stream', n: [[60, 1.5], [60, 1.5], [60, 1], [62, 0.5], [64, 1.5], [64, 1], [62, 0.5], [64, 1], [65, 0.5], [67, 3]] },
    'Ode to joy': { bpm: 126, words: 'We are singing in your picture, every voice is made of light', n: [[64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, 0.5], [62, 2]] },
    'Pop hook': { bpm: 104, words: 'Oh baby you light up my whole world tonight', n: [[69, 1.5], [67, 0.5], [64, 0.5], [67, 0.5], [69, 0.5], [72, 0.5], [71, 0.5], [69, 0.5], [67, 0.5], [64, 1], [62, 0.5], [64, 2]] },
    Rap: { bpm: 94, words: 'I came from a picture and I talk so quick, got a head full of jokes and a really cool trick', n: [57, 57, 57, 57, 60, 57, 57, 57, 55, 57, 60, 57, 57, 60, 57, 57, 57, 60, 57, 55, 57, 57, 60].map((k, i) => [k, i === 10 || i === 22 ? 1 : 0.5]) },
    Spooky: { bpm: 76, words: 'Who is walking in my house tonight', n: [[57, 1], [58, 1], [57, 1], [64, 1.5], [63, 0.5], [60, 1], [58, 1], [59, 1], [57, 3]] },
    Opera: { bpm: 72, words: 'Figure out who ate my sandwich', n: [[64, 1], [69, 1], [72, 1.5], [71, 0.5], [76, 2], [74, 0.5], [72, 0.5], [69, 3]] }
  };
  const beats = (T) => { let t = 0; const b = 60 / T.bpm; return T.n.map(([n, d]) => { const q = { t: +(t * b).toFixed(4), d: +(d * b * 0.95).toFixed(4), n, v: 0.8 }; t += d; return q; }); };
  function invent(words) {
    // Walks up and down a scale, comes home at the end, one note for each syllable
    words = String(words).slice(0, 600);
    const bpm = 84 + Math.floor(Math.random() * 50), b = 60 / bpm, key = 57 + Math.floor(Math.random() * 6), S = Math.random() < 0.6 ? X.SCALES.Major : X.SCALES.Minor, P = [0, 2, 4, 7, 9, 11, 12].map(i => key + S[i % 7] + 12 * Math.floor(i / 7)), sy = X.syllables(X.words(words)), out = [];
    let i = 2, t = 0; const rhythm = [[1, 0.5, 0.5, 1], [0.5, 0.5, 0.5, 0.5], [1.5, 0.5, 1, 1], [0.75, 0.25, 0.5, 0.5]][Math.floor(Math.random() * 4)];
    sy.forEach((s, k) => { const end = k === sy.length - 1, d = end ? 3 : rhythm[k % 4]; i = end ? 0 : clamp(i + Math.round((Math.random() - 0.5) * 4), 0, P.length - 1); out.push({ t: +(t * b).toFixed(4), d: +(d * b * 0.94).toFixed(4), n: P[i], v: s.nuc.s === 1 ? 0.95 : 0.7 }); t += d; });
    return { bpm, notes: out };
  }
  const songFor = (e) => e.song || (e.song = { notes: beats(TUNES.Twinkle), words: TUNES.Twinkle.words, bpm: TUNES.Twinkle.bpm, hold: false, glide: 0.05 });
  const songLine = (s) => ({ text: String(s.words).slice(0, window.StudioLong.BOX), notes: s.notes.map(q => ({ t: q.t, d: q.d, n: q.n, v: q.v })), hold: s.hold, glide: s.glide, mood: 'Calm' });

  /* ---------------------------------------------------------------- PLAYING LIVE
     The same voice box, running inside the sound card's own thread, so a key answers at once */
  let liveNode = null, liveOn = new Map(), sylAt = 0;
  async function liveStart() {
    const c = api.audio(); if (c.state === 'suspended') c.resume();
    if (liveNode) return liveNode;
    const code = 'const makeTract=' + X.makeTract.toString() + `;
const NP=${X.NP};
registerProcessor('vox-live', class extends AudioWorkletProcessor {
  constructor() { super(); this.v = []; this.bend = 0; this.mod = 0; this.t = 0; this.hop = Math.round(sampleRate * 0.005);
    this.port.onmessage = (e) => { const d = e.data;
      if (d.on) { this.v.filter(q => q.id === d.id).forEach(q => { q.free = true; }); this.v.push({ id: d.id, hz: d.hz, from: d.from || d.hz, vel: d.vel, fr: d.frames, k: 0, hold: d.hold, n: d.frames.length / NP, run: makeTract(sampleRate, d.voice), buf: new Float32Array(this.hop), at: this.hop, age: 0, P: null, vib: d.voice.vibrato }); if (this.v.length > 8) this.v.shift(); }
      else if (d.off) this.v.forEach(q => { if (q.id === d.id) q.free = true; }); else if (d.bend !== undefined) this.bend = d.bend; else if (d.mod !== undefined) this.mod = d.mod; else if (d.stop) this.v = []; }; }
  frame(q, k) { const o = q.fr.slice(k * NP, k * NP + NP), a = q.age * 0.005; o[0] = (q.hz + (q.from - q.hz) * Math.exp(-a / 0.03)) * Math.pow(2, (this.bend * 2 + (q.vib * 0.5 * Math.min(1, Math.max(0, a - 0.3) * 3) + this.mod) * Math.sin(a * 35)) / 12); o[3] = Math.max(o[3], o[0] * 1.03); o[15] = q.vel; return o; }
  process(i, outs) { const out = outs[0][0]; if (!out) return true;
    for (const q of this.v) for (let s = 0; s < out.length; s++) {
      if (q.at >= this.hop) { if (q.dead) break; if (!q.P) q.P = this.frame(q, 0); if (q.k < q.hold || q.free) q.k++; q.age++; if (q.k >= q.n - 1) q.dead = true; const Q = this.frame(q, Math.min(q.k, q.n - 1)); q.run(q.buf, 0, this.hop, q.P, Q, 0, 0); q.P = Q; q.at = 0; }
      out[s] += q.buf[q.at++]; }
    this.v = this.v.filter(q => !(q.dead && q.at >= this.hop));
    return true; }
});`;
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    try { await c.audioWorklet.addModule(url); } finally { URL.revokeObjectURL(url); }
    const n = new AudioWorkletNode(c, 'vox-live', { numberOfInputs: 0, outputChannelCount: [1] }), g = c.createGain(), lim = c.createDynamicsCompressor();
    g.gain.value = 2.2; n.connect(g).connect(lim).connect(c.destination);
    return (liveNode = n);
  }
  function noteOn(K, e, n, vel = 0.8) {
    if (!liveNode || liveOn.has(n)) return;
    const s = songFor(e), all = X.syllables(X.words(s.words || 'la')), sy = all.length ? all[sylAt++ % all.length] : null, v = vox(e), p = Object.assign({}, v.src === 'synth' ? v.p : PRESETS[v.preset || 'Woman'].p);
    if (!sy) return;
    const plan = X.planSong(sy.nuc.p === undefined ? 'la' : s.words, p, [{ t: 0, d: 0.5, n, v: 1 }], { hold: true, syl: [sy] });
    const frames = X.frames(plan), vow = plan.phones.find(q => q.sung), from = Math.max(0, Math.floor((plan.phones.find(q => q.p !== '_').t) / X.FR) - 1), prev = [...liveOn.values()].pop();
    liveNode.port.postMessage({ on: 1, id: n, hz: X.hzOf(n), from: prev && s.glide > 0 ? X.hzOf(prev.n) : X.hzOf(n), vel: 0.45 + 0.55 * vel, frames: frames.slice(from * X.NP), hold: Math.max(1, Math.floor((vow.t + vow.d * 0.5) / X.FR) - from), voice: plan.voice });
    const M = X.mouth([Object.assign({}, vow, { t: 0, d: 0.3 })], 10, 0.3)[1];
    liveOn.set(n, { n, t: performance.now(), vel }); face(K, e, M);
    if (taking) taking.open.set(n, { t: (performance.now() - taking.t0) / 1000, n, v: vel });
    if (roll) roll.draw();
  }
  function noteOff(K, e, n) {
    if (!liveOn.has(n)) return;
    liveOn.delete(n); if (liveNode) liveNode.port.postMessage({ off: 1, id: n });
    if (!liveOn.size) face(K, e, [0, 0, 0, 0]);
    if (taking && taking.open.has(n)) { const q = taking.open.get(n); taking.open.delete(n); taking.notes.push({ t: q.t, d: Math.max(0.06, (performance.now() - taking.t0) / 1000 - q.t), n, v: q.v }); }
    if (roll) roll.draw();
  }
  const face = (K, e, q) => shape(K, e, q);
  let midi = null, taking = null;
  async function connect(K, e, say) {
    if (!navigator.requestMIDIAccess) { say('This browser cannot use MIDI keyboards. Chrome, Edge and Firefox can. The keys on screen still work.'); return; }
    try { midi = await navigator.requestMIDIAccess(); } catch (err) { say('The MIDI keyboard was not allowed. You can still use the keys on screen.'); return; }
    await liveStart();
    const wire = () => { const l = [...midi.inputs.values()]; l.forEach(i => { i.onmidimessage = (ev) => { if (!roll) return; const [s, a, b] = ev.data, k = s & 0xf0, who = roll.e; if (k === 0x90 && b) noteOn(K, who, a, b / 127); else if (k === 0x80 || k === 0x90) noteOff(K, who, a); else if (k === 0xe0) liveNode.port.postMessage({ bend: ((b << 7 | a) - 8192) / 8192 }); else if (k === 0xb0 && a === 1) liveNode.port.postMessage({ mod: b / 127 }); }; }); return l; };
    const l = wire(); midi.onstatechange = () => { const q = wire(); if (roll) roll.say(q.length ? 'Connected: ' + q.map(i => i.name).join(', ') + '.' : 'No MIDI keyboard is plugged in.'); };
    say(l.length ? 'Connected: ' + l.map(i => i.name).join(', ') + '. Play it.' : 'No MIDI keyboard found. Plug one in and it connects by itself.');
  }

  /* ---------------------------------------------------------------- THE PIANO ROLL */
  let roll = null;
  const LOW = 36, HIGH = 84, isBlack = (n) => [1, 3, 6, 8, 10].includes(n % 12), noteName = (n) => X.NOTES[n % 12] + (Math.floor(n / 12) - 1);
  const KEYS = 'awsedftgyhujkol';
  function openRoll(K, e) {
    if (roll) roll.close();
    hush(K);
    const { el, btn, FIELD, MAIN } = K, S = songFor(e), box = el('section', 'roll');
    box.setAttribute('aria-label', 'Piano roll'); box.tabIndex = -1;
    let sel = S.notes.length ? 0 : -1, head = -1, zoom = 1, past = [], octave = 60, snap = 0.5, drag = null, making = 0;
    const beat = () => 60 / S.bpm, grid = () => snap ? snap * beat() : 0.01, fit = (t) => Math.max(0, Math.round(t / grid()) * grid());
    const mark = () => { past.push(JSON.stringify(S)); if (past.length > 60) past.shift(); }, sort = () => { const q = S.notes[sel]; S.notes.sort((a, b) => a.t - b.t || a.n - b.n); sel = q ? S.notes.indexOf(q) : -1; };
    const status = el('p', 'hint'); status.setAttribute('role', 'status');
    const say = (m) => { status.textContent = m; };
    const cv = el('canvas'); cv.tabIndex = 0; cv.setAttribute('role', 'application');
    const wrap = el('div', 'roll-grid'), W = 46, H = 13; wrap.append(cv);
    const px = () => 150 * zoom, total = () => Math.max(8, ...S.notes.map(q => q.t + q.d)) + 4;
    const X0 = (t) => W + t * px(), Y0 = (n) => (HIGH - n) * H;
    const label = () => { const q = S.notes[sel]; cv.setAttribute('aria-label', (q ? 'Note ' + (sel + 1) + ' of ' + S.notes.length + ', ' + noteName(q.n) + ', at ' + q.t.toFixed(2) + ' seconds, ' + q.d.toFixed(2) + ' long. ' : 'No note picked. ') + 'Arrow keys move the note, Shift and arrows change its length, N adds, Delete removes, comma and full stop pick another.'); };
    function draw() {
      const k = Math.min(2, window.devicePixelRatio || 1), w = Math.min(16000, Math.max(wrap.clientWidth, X0(total()))), h = (HIGH - LOW + 1) * H, x = cv.getContext('2d');
      if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
      x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#1b1b1b'; x.fillRect(0, 0, w, h);
      for (let n = LOW; n <= HIGH; n++) { x.fillStyle = isBlack(n) ? '#151515' : '#222'; x.fillRect(W, Y0(n), w, H - 1); }
      for (let b = 0; X0(b * beat()) < w; b += snap && snap < 1 ? snap : 1) { x.fillStyle = b % 4 === 0 ? '#5a5a5a' : b % 1 === 0 ? '#3c3c3c' : '#2a2a2a'; x.fillRect(Math.round(X0(b * beat())), 0, 1, h); }
      const sy = X.syllables(X.words(S.words || 'la')); x.textBaseline = 'middle';
      const order = S.notes.slice().sort((a, b) => a.t - b.t);
      S.notes.forEach((q, i) => { const a = X0(q.t), b = Math.max(6, q.d * px()), j = order.indexOf(q), on = i === sel; x.fillStyle = on ? '#ffffff' : 'hsl(205,' + Math.round(30 + q.v * 60) + '%,' + Math.round(42 + q.v * 16) + '%)'; x.beginPath(); x.roundRect(a, Y0(q.n) + 1, b - 1, H - 3, 3); x.fill(); const s = sy.length && (j < sy.length || !S.hold) ? sy[j % sy.length] : null, t = s ? s.label : '–'; x.fillStyle = on ? '#111' : '#0b1720'; x.font = '600 10px system-ui, sans-serif'; if (b > 14) x.fillText(t, a + 4, Y0(q.n) + H / 2, b - 6); });
      if (head >= 0) { x.fillStyle = '#ff6b5e'; x.fillRect(X0(head), 0, 2, h); }
      const sx = wrap.scrollLeft;
      for (let n = LOW; n <= HIGH; n++) { x.fillStyle = liveOn.has(n) ? '#ffb703' : isBlack(n) ? '#0c0c0c' : '#e8e8e8'; x.fillRect(sx, Y0(n), W - 3, H - 1); if (n % 12 === 0) { x.fillStyle = '#111'; x.font = '600 10px system-ui, sans-serif'; x.fillText(noteName(n), sx + 14, Y0(n) + H / 2); } }
      label();
    }
    const at = (ev) => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    const hit = (p) => { for (let i = S.notes.length - 1; i >= 0; i--) { const q = S.notes[i], a = X0(q.t), b = Math.max(6, q.d * px()); if (p.y >= Y0(q.n) && p.y < Y0(q.n) + H && p.x >= a && p.x <= a + b) return { i, edge: p.x > a + b - Math.min(9, b * 0.35) }; } return null; };
    const beep = (n) => { liveStart().then(() => { if (!roll) return; sylAt = sel >= 0 ? sel : 0; noteOn(K, e, n); setTimeout(() => noteOff(K, e, n), 260); }).catch(() => {}); };
    let tap = null;
    const add = (p) => { const n = clamp(HIGH - Math.floor(p.y / H), LOW, HIGH), t = Math.max(0, Math.floor((p.x - W) / px() / grid()) * grid()), q = { t, d: Math.max(0.1, (snap || 0.5) * beat() * 0.95), n, v: 0.8 }; S.notes.push(q); sort(); sel = S.notes.indexOf(q); drag = { p, q, t, d: q.d, n, edge: true }; beep(n); };
    cv.addEventListener('touchstart', ev => { const r = cv.getBoundingClientRect(), z = ev.touches[0]; if (hit({ x: z.clientX - r.left, y: z.clientY - r.top })) ev.preventDefault(); }, { passive: false });
    cv.addEventListener('pointerdown', ev => {
      const p = at(ev);
      if (p.x < wrap.scrollLeft + W) { const n = HIGH - Math.floor(p.y / H); beep(n); return; }
      const h = hit(p);
      // With a finger, an empty spot scrolls and a tap adds
      if (!h && ev.pointerType === 'touch') { tap = p; return; }
      mark(); making++;
      if (h) { sel = h.i; const q = S.notes[sel]; drag = { p, q, t: q.t, d: q.d, n: q.n, edge: h.edge }; }
      else add(p);
      cv.setPointerCapture(ev.pointerId); draw();
    });
    cv.addEventListener('pointermove', ev => {
      const p = at(ev);
      if (!drag) { const h = hit(p); cv.style.cursor = h ? (h.edge ? 'ew-resize' : 'grab') : p.x < wrap.scrollLeft + W ? 'pointer' : 'copy'; return; }
      const q = drag.q, dt = (p.x - drag.p.x) / px();
      if (drag.edge) q.d = Math.max(0.06, snap ? fit(drag.t + drag.d + dt) - drag.t || grid() * 0.95 : drag.d + dt);
      else { q.t = fit(drag.t + dt); q.n = clamp(drag.n - Math.round((p.y - drag.p.y) / H), LOW, HIGH); }
      draw();
    });
    const up = () => { if (!drag) return; const q = drag.q; if (q.n !== drag.n) beep(q.n); drag = null; sort(); sel = S.notes.indexOf(q); draw(); };
    cv.addEventListener('pointerup', () => { if (tap) { mark(); making++; add(tap); tap = null; drag = null; draw(); } up(); }); cv.addEventListener('pointercancel', () => { tap = null; up(); });
    cv.addEventListener('dblclick', ev => { const h = hit(at(ev)); if (h && past.length) { S.notes.splice(h.i, 1); sel = -1; draw(); } });
    wrap.addEventListener('scroll', draw);
    const remove = () => { if (sel < 0) return; mark(); S.notes.splice(sel, 1); sel = Math.min(sel, S.notes.length - 1); draw(); };
    cv.addEventListener('keydown', ev => {
      const q = S.notes[sel], k = ev.key; let ok = true;
      if (k === ',' || k === '.') { sel = clamp(sel + (k === '.' ? 1 : -1), 0, S.notes.length - 1); const z = S.notes[sel]; if (z) wrap.scrollLeft = clamp(X0(z.t) - 200, 0, 1e6); }
      else if (k === 'n' || k === 'N') { mark(); const z = { t: q ? q.t + q.d : 0, d: (snap || 0.5) * beat(), n: q ? q.n : 60, v: 0.8 }; S.notes.push(z); sort(); sel = S.notes.indexOf(z); beep(z.n); }
      else if (!q) ok = false;
      else if (k === 'Delete' || k === 'Backspace') remove();
      else if (k === 'ArrowUp' || k === 'ArrowDown') { mark(); q.n = clamp(q.n + (k === 'ArrowUp' ? 1 : -1) * (ev.shiftKey ? 12 : 1), LOW, HIGH); beep(q.n); }
      else if (k === 'ArrowLeft' || k === 'ArrowRight') { const s = (k === 'ArrowRight' ? 1 : -1) * grid(); mark(); if (ev.shiftKey) q.d = Math.max(0.06, q.d + s); else { q.t = Math.max(0, q.t + s); sort(); } }
      else ok = false;
      if (ok) { ev.preventDefault(); ev.stopPropagation(); draw(); }
    });

    // Playing with the computer's own keys
    const down = (ev) => {
      if (!roll || ev.ctrlKey || ev.metaKey || ev.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName || '') && ev.target.type !== 'range') return;
      if (ev.key === 'Escape') { ev.stopPropagation(); close(); return; }
      const i = KEYS.indexOf(ev.key.toLowerCase());
      if (i >= 0 && ev.key.length === 1) { ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) liveStart().then(() => { if (held.has(ev.code)) noteOn(K, e, held.get(ev.code)); }).catch(() => say('This browser cannot play the voice live.')); if (!ev.repeat) held.set(ev.code, octave + i); }
      else if (ev.key === 'z' || ev.key === 'x') { ev.preventDefault(); ev.stopImmediatePropagation(); octave = clamp(octave + (ev.key === 'x' ? 12 : -12), 36, 72); say('Keys start at ' + noteName(octave) + '.'); }
    };
    const held = new Map(), lift = (ev) => { if (held.has(ev.code)) { const n = held.get(ev.code); held.delete(ev.code); noteOff(K, e, n); } }, blur = () => { held.clear(); [...liveOn.keys()].forEach(n => noteOff(K, e, n)); };
    window.addEventListener('keydown', down, true); window.addEventListener('keyup', lift, true); window.addEventListener('blur', blur);

    const words = el('input', FIELD); words.value = S.words; words.addEventListener('focus', mark); words.addEventListener('input', () => { S.words = words.value; draw(); });
    const fld = (t, i) => { const l = el('label', 'fld', t); l.append(i); return l; };
    const pick1 = (t, opts, val, fn) => { const s = el('select', FIELD); opts.forEach(([v, n]) => { const o = el('option', '', n); o.value = v; s.append(o); }); s.value = val; s.addEventListener('change', () => { fn(s.value); draw(); }); return fld(t, s); };
    const bpm = el('input', FIELD + ' num'); Object.assign(bpm, { type: 'number', min: 40, max: 240, value: S.bpm }); bpm.addEventListener('change', () => { mark(); const b = clamp(+bpm.value || S.bpm, 40, 240), k = S.bpm / b; S.notes.forEach(q => { q.t *= k; q.d *= k; }); S.bpm = b; bpm.value = b; draw(); });
    const play = btn('Play', async () => {
      if (heard) { hush(K); return; }
      if (!S.notes.length) { say('Click in the grid to add a note first.'); return; }
      play.disabled = true; say(isAI(vox(e)) ? 'Making the song. AI voices need a moment…' : 'Making the song…');
      try { await dictionary(); const m = making, r = await make(vox(e), songLine(S)); if (!roll || m !== making) return; if (!r) { say('Type some words first.'); return; } play.textContent = 'Stop'; say(''); listen(K, e, r, t => { head = Math.max(0, t - r.lead); const a = X0(head); if (a > wrap.scrollLeft + wrap.clientWidth - 60) wrap.scrollLeft = a - W - 40; draw(); }, () => { play.textContent = 'Play'; head = -1; draw(); }); }
      catch (err) { say('The song could not be made: ' + err.message + '.'); }
      finally { play.disabled = false; }
    }, MAIN);
    const recB = btn('Record keys', async () => {
      if (taking) { [...liveOn.keys()].forEach(n => noteOff(K, e, n)); const n = taking.notes; taking = null; recB.textContent = 'Record keys'; if (n.length) { mark(); const t0 = Math.min(...n.map(q => q.t)); S.notes = X.melody(n.map(q => Object.assign(q, { t: q.t - t0 }))).map((q, i, a) => snap ? Object.assign(q, { t: fit(q.t), d: Math.max(0.08, Math.min(q.d, a[i + 1] ? Math.max(0.08, fit(a[i + 1].t) - fit(q.t)) : q.d)) }) : q); sel = 0; say(S.notes.length + ' notes recorded.'); } else say('No keys were played.'); draw(); return; }
      try { await liveStart(); } catch (err) { say('This browser cannot play the voice live.'); return; }
      sylAt = 0; taking = { t0: performance.now(), notes: [], open: new Map() }; recB.textContent = 'Stop recording'; say('Recording. Play the keys below, a MIDI keyboard, or A to L on your computer keyboard.');
    });
    const put = btn('Put on the timeline', async () => {
      if (!S.notes.length) { say('Add a note first.'); return; }
      put.disabled = true; hush(K); say('Making the song…');
      try { await dictionary(); const l = songLine(S); await make(vox(e), l); K.mark(); own(e); const f0 = Math.min(anim.frame, 7100), last = lay(K, e, l, f0); K.done(e.name + ' sings from ' + (f0 / anim.fps).toFixed(1) + ' to ' + (last / anim.fps).toFixed(1) + ' seconds. Press Play to watch.'); api.changed(); close(); }
      catch (err) { say('The song could not be made: ' + err.message + '.'); } finally { put.disabled = false; }
    }, MAIN);
    const load = (n, T) => { mark(); S.notes = T.notes || beats(T); S.bpm = T.bpm; if (T.words) S.words = T.words; bpm.value = S.bpm; words.value = S.words; sel = 0; wrap.scrollLeft = 0; draw(); center(); say(n + ' is ready. Press Play.'); };
    const tunes = pick1('Tune', [['', 'Pick a tune'], ...Object.keys(TUNES).map(n => [n, n]), ['new', 'Make one up for my words']], '', v => { if (v === 'new') load('A new tune', invent(S.words || 'la la la')); else if (v) load(v, TUNES[v]); tunes.lastChild.value = ''; });
    const file = btn('Open a MIDI file', () => K.pick('.mid,.midi', async f => {
      let M; try { M = X.readMidi(await f.arrayBuffer()); } catch (err) { say('That file could not be read: ' + err.message + '.'); return; }
      const best = M.tracks.map(t => ({ t, m: X.melody(t.notes) })).sort((a, b) => { const sc = (q) => { const c = q.t.notes.reduce((s, n) => s + n.n, 0) / q.t.notes.length; return Math.min(q.m.length, 300) * (/voc|voice|melod|lead|sing/i.test(q.t.name) ? 5 : 1) * (c > 52 && c < 84 ? 1 : 0.3); }; return sc(b) - sc(a); });
      if (!best.length || !best[0].m.length) { say('There are no notes in that file.'); return; }
      const take = (b) => { const long = b.m.filter(q => q.t < 120); load(b.t.name || 'The melody', { notes: long, bpm: M.bpm, words: M.lyric.trim() ? M.lyric.replace(/[\\/]/g, ' ').slice(0, 2000) : null }); if (long.length < b.m.length) say('The first two minutes were opened.'); };
      take(best[0]); parts.textContent = '';
      if (best.length > 1) parts.append(pick1('Part of the file', best.map((b, i) => [i, (b.t.name || 'Part ' + (i + 1)) + ', ' + b.m.length + ' notes']), 0, i => take(best[i])));
    }));
    const parts = el('div'), line = (...k) => { const r = el('div', 'roll-bar'); r.append(...k); return r; }, group = (...k) => { const g = el('div', 'roll-set'); g.append(...k); return g; };
    const undoB = btn('Undo', () => { const u = past.pop(); if (!u) { say('Nothing to undo.'); return; } Object.assign(S, JSON.parse(u)); words.value = S.words; bpm.value = S.bpm; sel = Math.min(sel, S.notes.length - 1); draw(); });
    const more = el('details', 'pop'), mb = el('div'), hold = K.check('Hold the last word if the tune is longer', !!S.hold, v => { mark(); S.hold = v; draw(); }), glide = K.check('Slide between notes', S.glide > 0, v => { mark(); S.glide = v ? 0.05 : 0; });
    more.append(el('summary', 'btn', 'More'), mb);
    mb.append(file, btn('Save as a MIDI file', () => api.downloadBlob(new Blob([X.writeMidi(S.notes, S.bpm, S.words)], { type: 'audio/midi' }), 'song.mid')), btn('Connect a MIDI keyboard', () => connect(K, e, say)), hold, glide, btn('Remove all notes', () => { mark(); S.notes = []; sel = -1; draw(); }));
    more.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.stopPropagation(); more.open = false; more.firstChild.focus(); } });
    const cl = btn('Close', () => close()), zoomB = [btn('−', () => { zoom = Math.max(0.3, zoom / 1.4); draw(); }), btn('+', () => { zoom = Math.min(4, zoom * 1.4); draw(); })]; zoomB[0].setAttribute('aria-label', 'Zoom out'); zoomB[1].setAttribute('aria-label', 'Zoom in');
    const wl = fld('Words', words); wl.classList.add('grow');
    box.append(line(play, recB, undoB, btn('Delete note', remove), tunes, more, put, cl), line(wl, fld('Beats a minute', bpm), pick1('Snap', [[1, 'Beat'], [0.5, 'Half'], [0.25, 'Quarter'], [0, 'Off']], snap, v => { snap = +v; }), group(...zoomB), parts), status, wrap);
    // A keyboard for fingers and mice
    const kb = el('div', 'roll-keys'); kb.setAttribute('role', 'group'); kb.setAttribute('aria-label', 'Play the voice');
    for (let n = 48; n <= 72; n++) {
      const b = el('button', 'roll-key' + (isBlack(n) ? ' black' : ''), n % 12 === 0 ? noteName(n) : ''); b.type = 'button'; b.setAttribute('aria-label', noteName(n)); b.dataset.n = n;
      const on = () => liveStart().then(() => { if (b.dataset.on) noteOn(K, e, n); }).catch(() => say('This browser cannot play the voice live.')), off = () => { delete b.dataset.on; noteOff(K, e, n); };
      b.addEventListener('pointerdown', ev => { ev.preventDefault(); b.dataset.on = '1'; on(); b.setPointerCapture(ev.pointerId); });
      ['pointerup', 'pointercancel'].forEach(t => b.addEventListener(t, off));
      b.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && !ev.repeat) { ev.preventDefault(); ev.stopPropagation(); b.dataset.on = '1'; on(); } }); b.addEventListener('keyup', off); b.addEventListener('blur', off);
      kb.append(b);
    }
    box.append(kb);
    const center = () => { const m = S.notes.length ? S.notes.map(q => q.n).sort((a, b) => a - b)[S.notes.length >> 1] : 62; wrap.scrollTop = Y0(m) - wrap.clientHeight / 2; };
    // The picture underneath must not react
    ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'dblclick', 'keydown', 'click'].forEach(t => box.addEventListener(t, ev => ev.stopPropagation()));
    function close() {
      if (!roll) return;
      hush(K); if (taking) taking = null; blur();
      window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', lift, true); window.removeEventListener('blur', blur); window.removeEventListener('resize', draw);
      roll = null; if (liveNode) liveNode.port.postMessage({ stop: 1 });
      box.remove(); api.stage.classList.remove('has-roll'); window.dispatchEvent(new Event('resize')); K.showFrame(anim.frame); K.redraw(); api.changed();
      const b = document.querySelector('[data-roll]'); if (b) b.focus();
    }
    roll = { draw, close, say, e };
    api.stage.append(box); api.stage.classList.add('has-roll'); window.addEventListener('resize', draw); window.dispatchEvent(new Event('resize'));
    dictionary().then(() => { if (roll) draw(); });
    draw(); center(); play.focus();
    say('Click to add a note, drag to move it, drag its end to stretch it. Double-click removes it. Each note takes the next syllable.');
  }

  /* ---------------------------------------------------------------- THE VOICE TAB */
  let text = '', mood = 'Calm', page = null, open = new Set(), rec = null, pending = 0;
  const MOODS = ['Calm', 'Happy', 'Sad', 'Angry', 'Surprised', 'Scared', 'Tired', 'Shouting'];
  const got = new Set();
  async function have() { try { const c = await caches.open('mosaic-voices'); for (const r of await c.keys()) { if (r.url.includes('Kokoro') && /onnx$/.test(r.url)) got.add('kokoro'); Object.keys(PACKS).forEach(k => { if (r.url.endsWith(PACKS[k][3] + '.onnx')) got.add(k); }); } } catch (e) { /* private windows keep nothing */ } }
  const checked = have();
  function tab(p, K) {
    const { el, btn, row, note: hint, head, grid, slider, FIELD, MAIN } = K, sel = api.sel3D(), actors = state.objs3D.filter(canTalk), e = canTalk(sel) ? sel : actors[0];
    tell = K.say; dictionary();
    if (!e) { p.append(hint('Voices need someone to speak. Pick a head and it appears on your picture.'), row(...api.headNames.map(n => btn(n, () => { const q = api.addHead(n); if (q) { q.py = -0.05; state.obj3DDirty = true; api.changed(); K.redraw(); } })))); return; }
    const v = vox(e), step = (title, ...kids) => { const s = el('section', 'step'), h = el('h3', '', title); s.append(h, ...kids); p.append(s); return s; };
    const sec = (title, ...kids) => { const d = el('details', 'sec'), s = el('summary'), b = el('div', 'sec-body'); s.append(el('h3', '', title)); d.open = open.has(title); d.addEventListener('toggle', () => { if (d.open) open.add(title); else open.delete(title); }); b.append(...kids); d.append(s, b); p.append(d); };
    const chips = (label, names, on, fn) => { const r = row(...names.map(n => { const b = btn(n, () => fn(n)); b.setAttribute('aria-pressed', Array.isArray(on) ? on.includes(n) : on === n); return b; })); r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); return r; };
    const choose = (label, groups, val, fn) => { const l = el('label', 'fld', label), s = el('select', FIELD); groups.forEach(([g, opts]) => { const to = g ? el('optgroup') : s; if (g) { to.label = g; s.append(to); } opts.forEach(([a, t]) => { const o = el('option', '', t); o.value = a; to.append(o); }); }); s.value = val || ''; s.addEventListener('change', () => fn(s.value)); l.append(s); return l; };
    // Changing the voice remakes what is already on the timeline
    const set = (o, quiet) => { K.mark(); e.vox = Object.assign(copy(v), o); e.voice = undefined; K.redraw(); api.changed(); const go = () => again(K, e, quiet); if (isAI(e.vox) && !ready(e.vox)) return; go(); };
    const ready = (q) => q.src === 'kokoro' ? got.has('kokoro') : q.src === 'piper' ? got.has(q.pack) : q.src === 'file' ? FILES.has(q.file) : true;
    const sample = async (words, what) => {
      const id = ++pending, q = vox(e);
      if (q.src === 'silent') { K.say('This voice is switched off.'); return; }
      const b = document.querySelector('[data-listen]'); if (b) b.disabled = true;
      try {
        K.stop(); await dictionary(); if (isAI(q)) K.say('Making the voice…');
        // Listening plays the start of a long script; the timeline gets all of it
        const r = await make(q, { text: window.StudioLong.lines(words).slice(0, 2).join(' '), mood }); if (id !== pending) return;
        if (isAI(q)) { got.add(q.src === 'piper' ? q.pack : q.src); }
        if (!r) { K.say('Type some words first.'); return; }
        K.redraw(); K.say(what || ''); listen(K, e, r);
      } catch (err) { K.say('The voice could not be made: ' + err.message + '.'); } finally { const z = document.querySelector('[data-listen]'); if (z) z.disabled = false; }
    };
    const words = () => text.trim() || 'Hello! I live in your picture.';

    if (actors.length > 1) p.append(choose('Who', [[null, actors.map(a => [a.id, a.name])]], e.id, id => { state.sel3D = actors.find(a => String(a.id) === id).id; api.refresh3D(); K.redraw(); }));
    const src = page || (v.src === 'silent' ? 'synth' : v.src), TABS = { synth: 'Built-in', kokoro: 'AI voices', piper: 'AI crowd', file: 'My file' };
    const list = el('div', 'stack');
    if (src === 'synth') {
      list.append(chips('Built-in voices', [...Object.keys(PRESETS), 'Silent'], v.src === 'silent' ? 'Silent' : v.src === 'synth' ? v.preset : '', n => {
        page = null;
        if (n === 'Silent') { set({ src: 'silent' }, true); K.say(e.name + ' is silent now. The lips still move.'); return; }
        const q = PRESETS[n]; set({ src: 'synth', preset: n, p: Object.assign({}, q.p), fx: Object.assign({}, q.fx) }, true); sample(words());
      }), hint('Made from scratch by this studio, right away and offline.'));
    } else if (src === 'kokoro') {
      const k = v.src === 'kokoro' ? v : { voice: 'af_heart' }, G = Object.entries(PEOPLE).map(([g, l]) => [g, l.map(i => [i, nameOf(i)])]), use = (o) => { set(Object.assign({ src: 'kokoro', voice: k.voice, with: k.with, mix: k.mix === undefined ? 50 : k.mix }, o, v.src === 'kokoro' ? {} : { fx: {} }), true); if (got.has('kokoro')) sample(words()); };
      list.append(hint('28 natural voices. Blend two to make a character nobody else has.'), choose('Voice', G, k.voice, x => use({ voice: x })), choose('Blend with', [[null, [['', 'Nobody']]], ...G], k.with, x => use({ with: x || undefined })));
      if (k.with) list.append(late(slider('How much of ' + nameOf(k.with) + ' %', 0, 100, 5, () => k.mix === undefined ? 50 : k.mix, x => { own(e).mix = x; })));
      if (!got.has('kokoro')) list.append(btn('Get the AI voices, 92 MB', () => { if (v.src !== 'kokoro') set({ src: 'kokoro', voice: k.voice, fx: {} }, true); sample(words()).then(() => again(K, e, true)); }, MAIN), hint('Downloads once, then works on this device. Your words are never sent anywhere.'));
      else if (v.src !== 'kokoro') list.append(btn('Use ' + nameOf(k.voice), () => use({}), MAIN));
    } else if (src === 'piper') {
      const k = v.src === 'piper' ? v : { pack: 'libritts', speaker: 0 }, P = PACKS[k.pack], use = (o) => { set(Object.assign({ src: 'piper', pack: k.pack, speaker: k.speaker || 0 }, o, v.src === 'piper' ? {} : { fx: {} }), true); if (got.has(e.vox.pack)) sample(words(), PACKS[e.vox.pack][2] > 1 ? 'Voice ' + (e.vox.speaker + 1) + '.' : ''); };
      list.append(hint('More than 1,000 people. Each pack is one download.'), choose('Pack', [['Many voices', ['libritts', 'vctk', 'aru'].map(i => [i, PACKS[i][0]])], ['One voice', Object.keys(PACKS).filter(i => PACKS[i][2] === 1).map(i => [i, PACKS[i][0]])]], k.pack, x => use({ pack: x, speaker: 0 })));
      if (P[2] > 1) list.append(late(slider('Voice number', 1, P[2], 1, () => (k.speaker || 0) + 1, x => { own(e).speaker = x - 1; }), v.src === 'piper'), btn('Surprise me with a voice', () => use({ speaker: Math.floor(Math.random() * P[2]) })));
      if (!got.has(k.pack)) list.append(btn('Get this pack, ' + P[1] + ' MB', () => { if (v.src !== 'piper') set({ src: 'piper', pack: k.pack, speaker: k.speaker || 0, fx: {} }, true); sample(words()).then(() => again(K, e, true)); }, MAIN), hint('Downloads once, then works on this device. Your words are never sent anywhere.'));
      else if (v.src !== 'piper') list.append(btn('Use this voice', () => use({}), MAIN));
    } else {
      list.append(hint('Add any English voice made for Piper. Pick its two files together: the .onnx and the .onnx.json. Only use voices you have the right to use.'), btn(v.src === 'file' ? 'Open another voice' : 'Open a voice', () => {
        const i = el('input'); Object.assign(i, { type: 'file', multiple: true, accept: '.onnx,.json' });
        i.addEventListener('change', async () => {
          const f = [...i.files], m = f.find(q => /\.onnx$/i.test(q.name)), j = f.find(q => /\.json$/i.test(q.name));
          if (!m || !j) { K.say('Pick both files together: the .onnx and the .onnx.json.'); return; }
          let c; try { c = JSON.parse(await j.text()); } catch (err) { K.say('The .json file could not be read.'); return; }
          if (!c.phoneme_id_map || !c.audio) { K.say('That .json file does not belong to a Piper voice.'); return; }
          const name = m.name.replace(/\.onnx$/i, ''); FILES.set(name, { file: await m.arrayBuffer(), config: c }); got.add('file');
          set({ src: 'file', file: name, speaker: 0, speakers: c.num_speakers || 1, fx: {} }, true); sample(words(), name + ' is ready.');
        });
        i.click();
      }, MAIN));
      if (v.src === 'file') { list.append(hint('Now using ' + v.file + '.')); if (v.speakers > 1) list.append(late(slider('Voice number', 1, v.speakers, 1, () => (v.speaker || 0) + 1, x => { own(e).speaker = x - 1; }))); }
    }
    // A slider that remakes the voice when it is let go
    function late(w, live = true) { const i = w.querySelector('input'); i.disabled = !live; i.addEventListener('change', () => { api.changed(); again(K, e, true); sample(words()); }); return w; }
    const seg = chips('Kind of voice', Object.values(TABS), TABS[src], n => { page = Object.keys(TABS).find(k => TABS[k] === n); K.redraw(); }); seg.classList.add('segs');
    step('1. Pick a voice for ' + e.name, seg, list);

    const ta = el('textarea', FIELD); ta.rows = 3; ta.value = text; ta.placeholder = 'Hello! I live in your picture.'; ta.setAttribute('aria-label', 'What ' + e.name + ' says'); ta.addEventListener('input', () => { text = ta.value; });
    const listenB = btn('Listen', () => { if (heard) hush(K); else sample(words()); }); listenB.dataset.listen = '';
    step('2. Write what to say', ta, chips('Feeling', MOODS, mood, n => { mood = n; K.redraw(); sample(words()); }), row(listenB, btn('Put on the timeline', async () => {
      own(e); await api.movie().speak(K, e, words(), mood);
    }, MAIN)));

    // Shape
    const num = (label, key, lo, hi, st, k = 1) => late(slider(label, lo, hi, st, () => Math.round((v.p && v.p[key] !== undefined ? v.p[key] : X.BASE[key]) * k * 100) / 100, x => { const q = own(e); q.p = Object.assign({}, q.p, { [key]: x / k }); }));
    if (v.src === 'synth') sec('Shape the voice', grid(num('Pitch', 'pitch', 45, 450, 5), num('Throat size, big to small', 'size', 65, 160, 1, 100), num('Speed %', 'rate', 50, 180, 5, 100), num('Tune up and down %', 'range', 0, 250, 5, 100), num('Breathy', 'breath', 0, 100, 5, 100), num('Rough', 'rough', 0, 100, 5, 100), num('Pressed', 'tense', 0, 100, 5, 100), num('Bright', 'bright', 5, 100, 5, 100), num('Shaky', 'shake', 0, 100, 5, 100), num('Through the nose', 'nasal', 0, 100, 5, 100), num('Whisper', 'whisper', 0, 100, 5, 100), num('Flat, like a robot', 'flat', 0, 100, 5, 100), num('Wobble when singing', 'vibrato', 0, 100, 5, 100)), btn('Surprise me', () => { const r = (a, b) => a + Math.random() * (b - a); set({ preset: 'Your own', p: { pitch: Math.round(r(60, 380)), size: +r(0.75, 1.45).toFixed(2), rate: +r(0.8, 1.25).toFixed(2), range: +r(0.4, 2).toFixed(2), breath: +r(0, 0.4).toFixed(2), rough: +(Math.random() < 0.4 ? r(0.1, 0.7) : 0).toFixed(2), tense: +r(0.1, 0.7).toFixed(2), bright: +r(0.3, 0.8).toFixed(2), shake: +(Math.random() < 0.3 ? r(0.1, 0.6) : 0).toFixed(2), nasal: +(Math.random() < 0.3 ? r(0.2, 0.7) : 0).toFixed(2) } }, true); sample(words()); }));

    // Effects
    const F = Object.assign({}, X.FX0, v.fx), fxs = (label, key, lo = 0, hi = 100, st = 5) => late(slider(label, lo, hi, st, () => F[key], x => { F[key] = x; const q = own(e); q.fx = Object.assign({}, q.fx, { [key]: x }); })), fxSet = (o) => { set({ fx: Object.assign({}, v.fx, o) }, true); sample(words()); };
    const same = Object.keys(FX).find(n => JSON.stringify(Object.assign({}, X.FX0, FX[n], { key: F.key, scale: F.scale })) === JSON.stringify(F));
    sec('Auto-tune and effects', chips('Ready effects', Object.keys(FX), same, n => { set({ fx: Object.assign({ key: F.key, scale: F.scale }, FX[n]) }, true); sample(words()); }),
      head('Auto-tune'), grid(fxs('How much', 'tune'), fxs('How fast it snaps', 'speed'), choose('Key', [[null, X.NOTES.map((n, i) => [i, n])]], String(F.key), x => fxSet({ key: +x })), choose('Scale', [[null, Object.keys(X.SCALES).map(n => [n, n])]], F.scale, x => fxSet({ scale: x })), choose('Extra voices', [[null, Object.keys(X.HARMONY).map(n => [n, n])]], F.harmony, x => fxSet({ harmony: x })), fxs('Doubled', 'double')),
      head('Pitch and size'), grid(fxs('Higher or lower', 'pitch', -24, 24, 1), fxs('Bigger or smaller', 'size', -80, 80, 5)),
      head('Space'), grid(fxs('Room', 'room'), fxs('Room size', 'roomSize'), fxs('Echo', 'echo'), fxs('Echo time', 'echoTime', 5, 80, 1)),
      head('Wreck it'), grid(fxs('Robot', 'robot'), fxs('Distortion', 'drive'), fxs('Crushed', 'crush'), fxs('Radio', 'radio'), fxs('Muffled', 'muffle'), fxs('Wobble', 'wobble'), fxs('Chopped', 'chop')), late(slider('Volume %', 0, 150, 5, () => v.vol === undefined ? 100 : v.vol, x => { own(e).vol = x; })), K.check('Backwards', F.reverse, x => fxSet({ reverse: x })));

    // Singing
    const rb = btn('Open the piano roll', () => { own(e); if (e.song === undefined) songFor(e); openRoll(K, e); }, MAIN); rb.dataset.roll = '';
    const sing = async (T, n) => { try { K.stop(); await dictionary(); e.song = { notes: T.notes || beats(T), bpm: T.bpm, words: text.trim() || T.words || words(), hold: false, glide: 0.05 }; K.say(isAI(v) ? 'Making the song. AI voices need a moment…' : 'Making the song…'); const r = await make(v, songLine(e.song)); if (v.src === 'silent') { K.say('This voice is switched off.'); return; } K.say(n + '. Open the piano roll to change it or put it on the timeline.'); listen(K, e, r); } catch (err) { K.say('The song could not be made: ' + err.message + '.'); } };
    sec('Sing and play', hint('Pick a tune to hear ' + e.name + ' sing. Your own words are used if you typed some.'), chips('Tunes', [...Object.keys(TUNES), 'Make one up'], null, n => n === 'Make one up' ? sing(invent(words()), 'A new tune') : sing(TUNES[n], n)), rb, hint('Draw notes, open a MIDI file, or play live with a MIDI keyboard.'));

    // The user's own voice
    const useRec = async (blob) => {
      try {
        const b = await api.audio().decodeAudioData(await blob.arrayBuffer()), id = addRec(b.getChannelData(0), b.sampleRate); await dictionary();
        K.mark(); own(e); if (e.vox.src === 'silent') e.vox.src = 'synth';
        const f0 = anim.frame, last = lay(K, e, { text: text.trim(), mood: 'Calm', rec: id }, f0); K.done(e.name + ' now says your recording, ' + ((last - f0) / anim.fps).toFixed(1) + ' seconds.' + (text.trim() ? ' The lips follow the words you typed.' : '')); api.changed();
      } catch (err) { K.say('That sound could not be read.'); }
    };
    const record = async () => {
      if (rec) { rec.stop(); return; }
      let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (err) { K.say('The microphone is off or not allowed. You can use a sound file instead.'); return; }
      const r = new MediaRecorder(s), partsR = []; rec = r; r.ondataavailable = ev => partsR.push(ev.data);
      r.onstop = async () => { rec = null; s.getTracks().forEach(t => t.stop()); await useRec(new Blob(partsR, { type: r.mimeType })); K.redraw(); };
      r.start(); K.redraw(); K.say('Recording. Speak, then press Stop recording.');
    };
    sec('Use my own voice', hint('Type the words above first, and the lips will match them exactly. Auto-tune and effects work on your voice too. It stays on this device.'), row(btn(rec ? 'Stop recording' : 'Record', record, MAIN), btn('Use a sound file', () => K.pick('audio/*,video/mp4', useRec))));
    if (rec) p.lastChild.open = true;

    const L = (e.talks || []).filter(t => t[3]);
    if (L.length) { const box = el('div', 'stack'); L.forEach((t, i) => { const d = t[3], r = el('div', 'item'), g = btn((t[0] / anim.fps).toFixed(1) + ' s: ' + (d.notes ? '♪ ' : d.rec ? '● ' : '') + (d.text || 'Your recording'), () => K.showFrame(t[0]), 'pick'), x = btn('Remove', () => { K.mark(); e.talks = e.talks.filter(q => q !== t); K.wipe(['mouth', 'wide', 'press', 'tongue'].map(k => e.id + '|f|' + k), t[0], t[1]); if (state.movie) state.movie.subs = state.movie.subs.filter(s => !(s.who === e.id && Math.abs(s.f0 - t[0]) < 3)); K.done('Line removed.'); api.changed(); }); x.setAttribute('aria-label', 'Remove line ' + (i + 1)); r.append(g, x); box.append(r); }); sec('Lines on the timeline', box); }
    sec('Credits', hint('Built-in voices, auto-tune, effects and singing: made from scratch for this studio.'), hint('AI voices: Kokoro 82M by hexgrad, Apache 2.0. Run with ONNX Runtime Web, MIT.'), hint('AI crowd: Piper voices by Rhasspy. ' + Object.values(PACKS).map(q => q[0].split(',')[0] + ' from ' + q[5] + ', ' + q[4]).join('; ') + '.'), hint('Pronunciation: CMU Pronouncing Dictionary, Carnegie Mellon University.'));
    checked.then(() => { if (!tab.seen) { tab.seen = true; if (got.size) K.redraw(); } });
  }

  // A finished song from the list, sung from frame f0 in the voice this person already has
  async function sing(K, e, name, f0) { const T = TUNES[name]; e.song = { notes: beats(T), words: T.words, bpm: T.bpm, hold: false, glide: 0.05 }; await dictionary(); const l = songLine(e.song); await make(vox(e), l); own(e); return lay(K, e, l, f0); }

  window.StudioRecs = RECS;
  return { preset, sing, beats: loudness, tab, lay, addRec, make, now, own, vox, silent, track, missing, prepare, dictionary, canTalk, isAI, hush, closeRoll: () => { if (roll) roll.close(); }, tell: (f) => { tell = f; }, PRESETS };
};
