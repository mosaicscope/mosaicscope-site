/* What the Ask box understands. It forgives typos and other words for the same thing, does several
   requests in one go ("add a banana car and then make it night"), and remembers the last scene for "again" or "make it night". */
window.StudioBrain = function (api) {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const WORDS = 'paint texture video edit film movie music subtitle subtitles font caption captions colour color faster slower longer shorter surprise parody scene build drive crash headlights underglow hazards night sunset daytime scary dreamy banana toaster goofy remove clear undo save photo title hashtags script dialogue magazine text tips help instagram youtube tiktok facebook online find driving'.split(' ');
  const SAME = { ad: 'add', adn: 'and', teh: 'the', mkae: 'make', automobile: 'car', vehicle: 'car', clip: 'video', clips: 'video', vid: 'video', vids: 'video', snap: 'photo', selfie: 'photo', footage: 'video', song: 'music', tune: 'music', soundtrack: 'music', lettering: 'font', typeface: 'font', captions: 'subtitles', picture: 'photo', delete: 'remove', erase: 'remove', vid: 'video', pic: 'photo', lil: 'little', gimme: 'add', wanna: 'want', ute: 'pickup', lorry: 'truck' };
  // how many letters apart two words are
  function apart(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; let row = [...Array(b.length + 1)].map((_, i) => i); for (let i = 1; i <= a.length; i++) { let was = row[0]; row[0] = i; for (let j = 1; j <= b.length; j++) { const t = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, was + (a[i - 1] === b[j - 1] ? 0 : 1)); was = t; } } return row[b.length]; }
  // quoted words are left exactly as typed
  function tidy(text) {
    return text.split(/(["“][^"”]*["”])/).map((part, i) => i % 2 ? part : part.replace(/[A-Za-z]+/g, (w) => {
      const l = w.toLowerCase(); if (SAME[l]) return SAME[l];
      if (l.length < 5 || WORDS.includes(l)) return w;
      // a swapped pair of letters, or one letter wrong in a longish word
      const near = WORDS.find(k => k.length >= 5 && (apart(l, k) === 1 || (l.length === k.length && apart(l, k) === 2 && [...l].sort().join('') === [...k].sort().join(''))));
      return near || w;
    })).join('');
  }
  // what you like is remembered on this computer only
  const memory = (() => { try { return JSON.parse(localStorage.getItem('studioTaste')) || {}; } catch (e) { return {}; } })();
  const keep = () => { try { localStorage.setItem('studioTaste', JSON.stringify(memory)); } catch (e) { /* private window */ } };
  // measure the photo itself: brightness, spread, colour lean and how much colour there is
  function measure() {
    const img = api.state.image; if (!img) return null;
    const c = document.createElement('canvas'); c.width = 96; c.height = 96; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 96, 96);
    const d = x.getImageData(0, 0, 96, 96).data, L = []; let r = 0, g = 0, bl = 0, sat = 0, dark = 0, hot = 0;
    for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; L.push(l); r += d[i]; g += d[i + 1]; bl += d[i + 2]; const mx = Math.max(d[i], d[i + 1], d[i + 2]); sat += mx ? (mx - Math.min(d[i], d[i + 1], d[i + 2])) / mx : 0; if (l < 14) dark++; if (l > 242) hot++; }
    const n = L.length; L.sort((a, z) => a - z);
    return { mid: L[n >> 1] / 255, spread: (L[Math.floor(n * 0.95)] - L[Math.floor(n * 0.05)]) / 255, warm: (r - bl) / n / 255, green: (g - (r + bl) / 2) / n / 255, sat: sat / n, dark: dark / n, hot: hot / n };
  }
  // what a good editor would say about those numbers, and the sliders that would fix it
  function diagnose(m) {
    const notes = [], fix = {};
    if (m.mid < 0.32) { notes.push('it is dark'); fix.exposure = +Math.min(1.2, (0.42 - m.mid) * 3).toFixed(2); fix.shadows = 25; } else if (m.mid > 0.68) { notes.push('it is very bright'); fix.exposure = +Math.max(-1, (0.58 - m.mid) * 2.5).toFixed(2); fix.highlights = -30; }
    if (m.spread < 0.55) { notes.push('it looks flat'); fix.contrast = 22; fix.blacks = -12; fix.whites = 10; }
    if (m.hot > 0.04) { notes.push('the bright parts are burnt out'); fix.highlights = -45; }
    if (m.dark > 0.12) { notes.push('detail is lost in the shadows'); fix.shadows = 35; }
    if (m.warm > 0.14) { notes.push('there is a strong orange cast'); fix.temperature = -18; } else if (m.warm < -0.1) { notes.push('it leans blue'); fix.temperature = 18; }
    if (m.green > 0.05) { notes.push('there is a green cast'); fix.tint = 14; }
    if (m.sat < 0.2) { notes.push('the colour is weak'); fix.vibrance = 25; } else if (m.sat > 0.65) { notes.push('the colour is shouting'); fix.saturation = -15; }
    return { notes, fix };
  }
  const slide = (values) => Object.entries(values).forEach(([k, v]) => { const i = document.getElementById('param-' + k); if (i) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } });
  const FEELINGS = { 'cold winter': { temperature: -30, saturation: -20, contrast: 10, whites: 12 }, 'warm summer': { temperature: 25, vibrance: 25, exposure: 0.15 }, nostalgic: { temperature: 16, saturation: -18, blacks: 25, grain: 30, vignetteAmount: -20 }, moody: { exposure: -0.35, contrast: 30, shadows: -20, saturation: -15, vignetteAmount: -35 }, dreamy: { clarity: -30, highlights: 15, vibrance: 15, blacks: 18 }, gritty: { clarity: 40, contrast: 25, saturation: -30, grain: 35 }, happy: { exposure: 0.25, vibrance: 30, temperature: 8 }, cinematic: { contrast: 18, temperature: -8, tint: 6, vignetteAmount: -25, blacks: 8 } };
  const review = () => {
    const cuts = api.editor.cuts(), notes = []; if (!cuts.length) return null;
    const secs = cuts.map(q => (q.to - q.from) / q.speed), total = secs.reduce((a, v) => a + v, 0);
    if (total > 60) notes.push('at ' + Math.round(total) + ' seconds it is long for a short post'); if (total < 7) notes.push('under seven seconds is over before it lands');
    if (secs.some(v => v > 6)) notes.push('shot ' + (secs.findIndex(v => v > 6) + 1) + ' outstays its welcome'); if (cuts.length < 3) notes.push('more shots would give it a beginning, middle and end');
    if (!cuts.some(q => q.text)) notes.push('no words on screen, and many people watch muted'); if (!api.editor.songs().length) notes.push('there is no music');
    return { total, notes };
  };
  const moodOf = (t) => /funn|comed/.test(t) ? 'Comedy' : /scar|horror/.test(t) ? 'Horror' : /romantic|love/.test(t) ? 'Romance' : /action|excit/.test(t) ? 'Action' : /myster/.test(t) ? 'Mystery' : null;
  const sceneFrom = (genre, words) => { const all = [...Array(api.count())].map((_, i) => api.scene(i)).filter(s => (!genre || s.genre.includes(genre)) && !(last && s.title === last.title)); const keys = words.split(/\W+/).filter(w => w.length > 3 && !/story|about|film|movie|plan|make|with|scene|more|funnier|scarier/.test(w)); const hit = all.filter(s => keys.some(k => (s.title + ' ' + s.lines.join(' ') + ' ' + s.genre).toLowerCase().includes(k))); return pick(hit.length ? hit : all); };

  const split = (text) => text.split(/(?:\s+and then\s+|\s+then\s+|\s*;\s*|\.\s+(?=[A-Z])|\s+also\s+)(?=(?:[^"]*"[^"]*")*[^"]*$)/i).map(s => s.trim()).filter(Boolean);

  let last = null;
  const cars = () => api.state.objs3D.filter(e => e.car && !e.hide);
  const press = (label) => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === label && !x.disabled); if (b) b.click(); return !!b; };
  const build = (plan) => { last = plan; return api.movie(plan); };
  const COLOURS = { red: '#ff2030', blue: '#2060ff', green: '#20e060', pink: '#ff40b0', purple: '#a040ff', yellow: '#ffe020', orange: '#ff8a10', white: '#ffffff', black: '#000000', cyan: '#00d0ff' };
  const colourIn = (t) => Object.keys(COLOURS).find(c => new RegExp('\\b' + c + '\\b').test(t));
  const goofyIn = (t) => api.cars.GOOFY.findIndex(g => t.includes(g.toLowerCase()));
  const carFrom = (t) => { const g = goofyIn(t); if (g >= 0) return api.cars.BASE + g; if (/goofy|silly|funny/.test(t)) return api.cars.BASE + Math.floor(Math.random() * api.cars.GOOFY.length); const s = api.cars.STYLES.findIndex(x => t.includes(x.toLowerCase())); return (s >= 0 ? s : 0) * 20 + Math.floor(Math.random() * 20); };
  const about = (t) => { const w = t.match(/(?:about|for|called)\s+(.+)$/); return (w ? w[1] : '').replace(/["“”.?!]/g, '').trim(); };
  const found = (t) => { const keys = t.split(/\W+/).filter(w => w.length > 3 && !/about|write|script|dialogue|scene|give|make|some|with/.test(w)); const all = [...Array(api.count())].map((_, i) => i); const hit = all.filter(i => { const s = api.scene(i), h = (s.title + ' ' + s.genre + ' ' + s.lines.join(' ') + ' ' + s.place).toLowerCase(); return keys.some(k => h.includes(k)); }); return api.scene(pick(hit.length ? hit : all)); };

  // each feature: what it is, how to ask, and what it does
  const FEATURES = [
    ['Look at my photo', 'what is wrong with my photo', /(look at|check|review|critique|judge|wrong with|what do you think).*(photo|image|picture)/, () => { const m = measure(); if (!m) return 'Open a photo first.'; const d = diagnose(m); return d.notes.length ? 'I measured it: ' + d.notes.join(', ') + '. Say "fix my photo" and I will set the sliders.' : 'I measured it: light, contrast and colour are all in a sensible range. Try "make it feel cinematic".'; }],
    ['Fix my photo', 'fix my photo', /(fix|improve|enhance|correct|sort out).*(photo|image|picture)/, () => { const m = measure(); if (!m) return 'Open a photo first.'; const d = diagnose(m); if (!d.notes.length) return 'Nothing needs fixing by the numbers.'; slide(d.fix); return 'Fixed because ' + d.notes.join(', ') + '. Moved: ' + Object.entries(d.fix).map(([k, v]) => k + ' ' + (v > 0 ? '+' : '') + v).join(', ') + '. Double-click a slider name to reset it.'; }],
    ['Give it a feeling', 'make it feel like a cold winter', new RegExp('\\b(' + Object.keys(FEELINGS).join('|') + '|winter|summer)\\b.*|feel(s)? '), (t) => { const k = Object.keys(FEELINGS).find(f => t.includes(f) || t.includes(f.split(' ').pop())); if (!k) return 'Feelings I know: ' + Object.keys(FEELINGS).join(', ') + '.'; slide(FEELINGS[k]); memory.feel = k; keep(); return 'Graded it ' + k + '.'; }, (t) => /feel|look|grade|photo|make it/.test(t) && !/film|video|scene|story/.test(t)],
    ['Review my film', 'what do you think of my film', /(review|critique|check|judge|think of|wrong with).*(film|video|edit|movie)/, () => { const r = review(); if (!r) return 'Add some clips to the video editor first.'; return r.notes.length ? Math.round(r.total) + ' seconds. I would change this: ' + r.notes.join('; ') + '. Say "fix my film".' : 'Good shape: ' + Math.round(r.total) + ' seconds with words and music.'; }],
    ['Fix my film', 'fix my film', /(fix|improve|tighten).*(film|video|edit|movie)/, () => { if (!api.editor.count()) return 'Add some clips to the video editor first.'; api.editor.set({ length: 20, pace: 2.5 }); api.editor.auto(); api.editor.open(); return 'Recut to about 20 seconds with shots of around 2.5 seconds. Words and music are yours to add.'; }],
    ['Three-act story', 'plan a story about a lighthouse', /(plan|outline|write).*(story|three acts?|film|movie)/, (t) => { const w = about(t) || 'a stranger'; const g = moodOf(t) || pick(['Comedy', 'Mystery', 'Adventure']); const s = sceneFrom(null, w); last = s; return 'Act 1: an ordinary day, then ' + w + ' turns up and nobody agrees what it means. Act 2: they try the obvious fix, it backfires, and the two of them fall out. Act 3: the thing that annoyed them in act 1 turns out to be the answer. Tone: ' + g.toLowerCase() + '. Opening scene I would use: “' + s.title + '”. Say "build it".'; }],
    ['Shot list', 'shot list for my dog', /shot ?list|what (shots|should i film)/, (t) => { const w = about(t) || 'your subject'; return '1. Wide: where we are, 3s.  2. Close on ' + w + ', 2s.  3. Hands or a detail, 1.5s.  4. The action from low down, 3s.  5. Someone reacting, 2s.  6. The same wide as shot 1, with one thing changed, 3s.'; }],
    ['A week of posts', 'plan my posts for the week', /(week|calendar|schedule).*(post|content)|plan.*posts/, (t) => { const w = about(t.replace(/(for )?(the|this|next) week/, '')) || memory.likes || 'your project'; return ['Mon: before and after of ' + w, 'Tue: the one mistake you made', 'Wed: 15 second how-to', 'Thu: answer a question people ask', 'Fri: the finished piece, sound on', 'Sat: bloopers', 'Sun: ask which to do next'].join('  ·  '); }],
    ['Captions', 'write a caption about my trip', /\bcaption\b.*(about|for)|write.*caption/, (t) => { const w = about(t) || 'today'; return 'Short: "' + w + ', unedited feelings."  ·  Question: "Would you have done ' + w + ' like this?"  ·  Story: "It started as a small idea about ' + w + '. It did not stay small."'; }],
    ['Make it funnier or scarier', 'make it funnier', /(make it|more)\s.*(funn|scar|romantic|exciting|mysterious)/, (t) => { const g = moodOf(t); const s = sceneFrom(g, last ? last.title : ''); build(s); return 'Here is a ' + g.toLowerCase() + ' one: “' + s.title + '”.'; }],
    ['Another like that', 'another one', /^\s*(another|more)( one| like (that|this))?\s*$/, () => { if (!last || !last.genre) return 'Build a scene first, then ask for another.'; const s = sceneFrom(last.genre.split(' ')[0], ''); build(s); return 'Another ' + s.genre.toLowerCase() + ': “' + s.title + '”.'; }],
    ['Explain my scene', 'what is in my scene', /what.*(in|is) (my|the|this) scene|explain (the|my|this) scene|describe/, () => { if (!last) return 'No scene built yet.'; return '“' + (last.title || 'Your scene') + '” is in the ' + String(last.place).toLowerCase() + ', ' + String(last.light).toLowerCase() + ' light, with ' + (last.people || []).map(p => p.kind.toLowerCase()).join(' and ') + '. The joke or turn is in the second line: “' + ((last.lines || [])[1] || '') + '”'; }],
    ['Who are they', 'give them a backstory', /back ?story|who are (they|these)/, () => { const who = ['once won a regional prize and still mentions it', 'is hiding that they cannot drive', 'writes to a penpal nobody has met', 'promised to leave town last spring', 'keeps receipts for everything', 'is braver than they sound']; const p = (last && last.people) || [{ kind: 'Woman' }, { kind: 'Man' }]; return p.map((q, i) => 'The ' + q.kind.toLowerCase() + ' ' + who[(Math.floor(Math.random() * 3) * 2 + i) % who.length]).join('. ') + '.'; }],
    ['How a car rides', 'how does the banana car ride', /(how|why).*(ride|drive|handle|bounce|suspension)|tell me about.*car/, (t) => { const g = goofyIn(t), c = cars()[0]; const s = api.cars.spec(g >= 0 ? api.cars.BASE + g : c ? c.car.i : api.cars.BASE); return s.ride ? s.name + ' ' + s.ride.note + '. Springs ' + (s.ride.hz > 2.5 ? 'stiff' : s.ride.hz < 1.6 ? 'very soft' : 'medium') + ', ' + (s.ride.damp < 0.2 ? 'keeps bouncing' : s.ride.damp > 0.5 ? 'settles at once' : 'settles after a few bounces') + ', ' + s.axles.length * 2 + ' wheels.' : s.name + ' is an ordinary car: firm ride, four wheels, ' + Math.round(s.mass) + ' kg.'; }],
    ['Which car', 'which car for sand', /which car|best car/, (t) => /sand|mud|snow|dirt/.test(t) ? 'For loose ground use All four (4WD). Of the silly ones, Monster wheels has the travel for it; the sofa and snail do not.' : 'For speed on asphalt, the cheese wedge is low and stiff. For wobble, take the cupcake.'],
    ['Remember me', 'remember I like skateboarding', /^\s*(remember|i like|i love|my name is|call me)\b/, (t, text) => { const n = text.match(/(?:my name is|call me)\s+([\w'-]+)/i), l = text.match(/(?:i like|i love|remember(?: that)?(?: i like| i love)?)\s+(.+)/i); if (n) memory.name = n[1]; else if (l) memory.likes = l[1].replace(/[.!]$/, ''); keep(); return 'Noted' + (memory.name ? ', ' + memory.name : '') + (memory.likes ? '. I will use "' + memory.likes + '" in ideas' : '') + '. It stays on this computer.'; }],
    ['Forget me', 'forget everything about me', /forget (me|everything)/, () => { delete memory.name; delete memory.likes; delete memory.feel; keep(); return 'Forgotten.'; }],
    ['What next', 'what should I do next', /what (should|can) i do next|next step|i.?m stuck|im stuck|help me decide/, () => { if (!api.state.image) return 'Open a photo, or say "surprise me" for a scene.'; if (api.editor.count()) { const r = review(); return r && r.notes.length ? 'Your film: ' + r.notes[0] + '. Start there.' : 'Your film is in good shape. Say "save the video".'; } const d = diagnose(measure()); if (d.notes.length) return 'Your photo: ' + d.notes[0] + '. Say "fix my photo".'; return 'The photo is fine. Try "plan a story about ' + (memory.likes || 'your day') + '" or "add a rubber duck car".'; }],
    ['Surprise scene', 'surprise me', /surprise|random scene|anything|you choose/, () => { const s = api.scene(Math.floor(Math.random() * api.count())); build(s); return 'Building “' + s.title + '”.'; }],
    ['Parody presets', 'parody spy film', /parody|spoof/, (t) => { const all = [...Array(api.count())].map((_, i) => api.scene(i)).filter(s => /Parody/.test(s.genre)); const k = t.replace(/parody|spoof|film|movie|a |an |do |make |me /g, ' ').trim().split(/\s+/)[0]; const hit = all.filter(s => k && s.genre.toLowerCase().includes(k)); if (!all.length) return 'No parody scenes are loaded.'; const s = pick(hit.length ? hit : all); build(s); return s.genre + ': “' + s.title + '”.'; }],
    ['Add a car', 'add a banana car', /\b(add|put|bring|spawn|get)\b.*(\bcar\b|truck|banana|toaster|duck|goofy)/, (t) => { const e = api.cars.add(carFrom(t)); api.render(); return e ? 'Added the ' + e.car.name + '.' : 'Open a photo first.'; }],
    ['Drive', 'drive it on sand 4wd', /\bdrive\b|driving/, (t) => { const ground = Object.keys(api.cars.GROUND).find(g => t.includes(g.toLowerCase())) || 'Dirt'; const c = cars()[0]; const r = api.cars.drive({ model: c ? c.car.i : carFrom(t), ground, wheels: /4wd|4x4|all.?wheel/.test(t) ? 'All four (4WD)' : /front/.test(t) ? 'Front wheels' : 'Rear wheels', throttle: /fast|floor it/.test(t) ? 100 : 70, steer: /left/.test(t) ? 30 : /right/.test(t) ? -30 : 0, brake: /brake|stop/.test(t), lights: /night|light/.test(t) }); return r ? 'Driving on ' + ground.toLowerCase() + ', top speed ' + Math.round(r.top) + ' km/h.' : 'Open a photo first.'; }],
    ['Crash', 'crash it into a wall', /\bcrash|smash|wreck/, (t) => { const n = t.match(/(\d{2,3})/), c = cars()[0]; const r = api.cars.crash({ model: c ? c.car.i : carFrom(t), speed: n ? +n[1] : 70, into: /wall/.test(t) ? 'wall' : /another|other|car into car/.test(t) ? 'car' : 'all' }); return r ? 'Crash set up at ' + r.speed + ' km/h.' : 'Open a photo first.'; }],
    ['Car lights', 'headlights on, purple underglow', /headlights?|hazards?|underglow|indicator|signal/, (t) => { const c = cars()[0]; if (!c) return 'Add a car first.'; const off = /\boff\b/.test(t), o = {}; if (/headlight/.test(t)) o.head = !off; if (/hazard/.test(t)) o.hazard = !off; if (/underglow/.test(t)) { o.under = !off; const col = colourIn(t); if (col) o.colour = COLOURS[col]; } if (/left/.test(t)) o.left = !off; if (/right/.test(t)) o.right = !off; api.cars.light(c, o); return 'Lights ' + (off ? 'off' : 'set') + '.'; }],
    ['Time of day', 'make it night', /\b(night|sunset|daytime|day time|scary|dreamy|toxic)\b/, (t) => { const light = /night/.test(t) ? 'Night' : /sunset/.test(t) ? 'Sunset' : /scary/.test(t) ? 'Scary' : /dreamy/.test(t) ? 'Dreamy' : /toxic/.test(t) ? 'Toxic' : 'Day'; if (!last) last = api.scene(0); build({ ...last, light }); return 'Same scene, ' + light.toLowerCase() + ' light.'; }, (t) => !/build|add|story|video|edit/.test(t)],
    ['Change place', 'move it to the beach', /\b(move|take|set)\b.*\b(to|in)\b/, (t) => { const place = api.places.find(p => t.includes(p.toLowerCase())); if (!place) return 'Places: ' + api.places.join(', ') + '.'; if (!last) last = api.scene(0); build({ ...last, place }); return 'Moved to the ' + place.toLowerCase() + '.'; }],
    ['Add a person', 'add an alien to the scene', /\badd\b.*\b(person|woman|man|child|elder|alien|punk|elf|monster|cartoon|hero)\b/, (t) => { const kind = api.kinds.find(k => new RegExp('\\b' + k.toLowerCase() + '\\b').test(t)) || 'Woman'; if (!last) last = { ...api.scene(0), people: [] }; if (last.people.length >= 4) return 'A scene holds four people.'; build({ ...last, people: last.people.concat({ kind, body: '', act: 'wave', face: Math.floor(Math.random() * 30) }) }); return 'Added ' + (/^[AE]/.test(kind) ? 'an ' : 'a ') + kind.toLowerCase() + '.'; }],
    ['Add props', 'add 3 barrels', /\badd\b.*/, (t) => { const C = window.StudioCatalog, kind = C.KINDS.find(k => t.includes(k.toLowerCase())); if (!kind) return ''; const n = Math.min(10, +(t.match(/\b(\d+)\b/) || [0, 1])[1]); for (let i = 0; i < n; i++) api.addProp(C.nameOf(C.KINDS.indexOf(kind) * 100 + Math.floor(Math.random() * 100)), i); return 'Added ' + n + ' × ' + kind.toLowerCase() + '.'; }],
    ['Clear cars', 'remove the cars', /(remove|clear).*(car|crash|drive)/, () => { api.cars.clear(); cars().forEach(e => { e.hide = true; }); api.render(); return 'Cars gone.'; }],
    ['Remove the words', 'remove the words', /(remove|delete|clear|take off).*(words|captions|subtitles|text)/, () => { api.editor.script([]); return 'Words removed.'; }],
    ['Forget how I talk', 'forget how I talk', /forget how i (talk|speak|say)/, () => { api.mind.forget(); return 'Forgotten what I learned about your wording.'; }],
    ['Undo', 'undo that', /^\s*undo\b/, () => { const b = document.querySelector('[aria-label="Undo"], #btnUndo'); if (b && !b.disabled) { b.click(); return 'Undone.'; } return 'Nothing to undo.'; }],
    ['Post it', 'post it to tiktok', /\b(post|upload|publish)\b(?!.*(posts|week|plan))/, (t) => { if (!api.editor.count()) { api.editor.open(); return 'Add your videos or photos there, then say "post it" again.'; } const place = /insta|reel/.test(t) ? 'Instagram Reels' : /short/.test(t) ? 'YouTube Shorts' : /youtube/.test(t) ? 'YouTube' : /face/.test(t) ? 'Facebook' : 'TikTok'; api.editor.open(); api.editor.post(place); return 'Editing it for ' + place + '. When it is ready there is one button to press.'; }, (t) => !/tips|how|when|caption/.test(t)],
    ['Save the video', 'save the video', /(save|export|render).*(video|film|movie|mp4)/, () => { if (api.editor.cuts().length) { api.editor.open(); api.editor.save().catch(() => {}); return 'Saving your film. Keep this page in front.'; } api.render4k(); return 'Rendering the animation to MP4.'; }],
    ['Save the photo', 'save the photo', /(save|export|download).*(photo|image)/, () => press('Save photo') || press('Save') ? 'Opened saving.' : 'Open a photo first.'],
    ['Title ideas', 'titles about my dog', /titles? (ideas?|about|for)|name (my|the) (video|film)/, (t) => { const w = about(t) || memory.likes || 'today'; const W = w.replace(/\b\w/g, c => c.toUpperCase()); return ['I Was Not Ready for ' + W, 'The Truth About ' + W, W + ': Nobody Warned Me', '24 Hours With ' + W, 'Wait for the End (' + W + ')'].join('  ·  '); }],
    ['Hashtags', 'hashtags about skating', /hashtags?/, (t) => { const w = (about(t) || t.replace(/hashtags?/, '')).split(/\s+/).filter(x => x.length > 2 && !/the|and|for|about/.test(x)).map(x => x.replace(/\W/g, '')); return w.concat('shortfilm', 'madeathome', 'behindthescenes').slice(0, 6).map(x => '#' + x).join(' '); }],
    ['Script', 'write a script about a lighthouse', /script|dialogue|what should they say/, (t) => { const s = found(t); last = s; return '“' + s.title + '” (' + s.place + '): “' + s.lines[0] + '” / “' + s.lines[1] + '”. Say "build it" to make it.'; }],
    ['Build the last idea', 'build it', /^\s*(build|make|do) (it|that|this)\b|^\s*again\b/, () => { if (!last) return 'Ask me for a script or a scene first.'; build(last); return 'Building “' + (last.title || 'your scene') + '”.'; }],
    ['Subtitle font', 'use the Lobster font', /font/, (t, text) => { const m = text.match(/(?:use|set|try)\s+(?:the\s+)?(.+?)\s+font/i) || text.match(/font\s+(?:to\s+)?(.+)$/i); if (!m) { api.fonts.pick((f) => api.editor.useFont(f)); return 'Pick one from the library.'; } api.editor.useFont(m[1]).then(() => api.say('Subtitles now use ' + m[1] + '.'), (e) => api.say(e.message)); return 'Fetching ' + m[1] + '…'; }],
    ['Subtitle style', 'big yellow subtitles at the top', /subtitle|words on screen/, (t) => { const o = {}; if (/big|large|huge/.test(t)) o.textSize = 160; if (/small|tiny/.test(t)) o.textSize = 70; const c = colourIn(t); if (c) o.textColour = COLOURS[c]; if (/top/.test(t)) o.textPos = 'Top'; if (/middle|cent(er|re)/.test(t)) o.textPos = 'Middle'; if (/bottom/.test(t)) o.textPos = 'Bottom'; if (/box/.test(t)) o.textBox = !/no box/.test(t); if (/pop/.test(t)) o.textAnim = 'Pop'; if (/typewriter|typing/.test(t)) o.textAnim = 'Typewriter'; if (/capital|caps/.test(t)) o.allCaps = !/no caps/.test(t); api.editor.set(o); api.editor.open(); return 'Subtitle style updated.'; }],
    ['Longer or shorter film', 'make it shorter', /\b(longer|shorter|faster|slower)\b/, (t) => { const s = api.editor.settings(), o = {}; if (/longer/.test(t)) o.length = s.length * 1.5; if (/shorter/.test(t)) o.length = s.length * 0.6; if (/faster/.test(t)) o.pace = Math.max(0.8, (s.pace || 3) * 0.6); if (/slower/.test(t)) o.pace = Math.min(6, (s.pace || 2) * 1.6); api.editor.set(o); api.editor.open(); if (api.editor.count()) api.editor.auto(); return 'Film changed: ' + Math.round(api.editor.settings().length) + ' seconds.'; }, (t) => !/car|drive/.test(t)],
    ['Text on the photo', 'add text to my photo', /add (some )?text/, () => { api.tool('text'); return 'Text tool is open. Press "Add text", then click the photo.'; }],
    ['What can you do', 'help', /^\s*help\b|what can you (do|make)/, () => FEATURES.map(f => f[0] + ': "' + f[1] + '"').join('  ·  ')]
  ];
  // editing the film by asking: [name, example, pattern, edit, what to hand it]
  const off = (t) => !/\b(off|no|without|remove|stop)\b/.test(t);
  const EDITS = [
    ['Undo an edit', 'undo the edit', /undo (the |that |my )?(edit|cut|film|video)/, 'undo'],
    ['Speed ramp', 'add a speed ramp', /speed ?ramp/, 'ramp'],
    ['Freeze frame', 'freeze the ending', /freeze/, 'freeze'],
    ['Slow-motion replay', 'add an instant replay', /replay|slow.?mo/, 'replay'],
    ['Seamless loop', 'make it loop', /\bloop/, 'loop'],
    ['Strong opening', 'start with the best bit', /\bhook\b|(start|open) (with|on) the best|stronger (start|opening)/, 'hook'],
    ['Tighten', 'tighten it up', /tighten|snappier|punchier/, 'tighten'],
    ['Let it breathe', 'let the shots breathe', /breathe|hold the shots/, 'breathe'],
    ['Drop the weakest', 'cut the worst shot', /(cut|drop|remove|delete).*(worst|weakest|boring)/, 'dropWeakest'],
    ['Reverse', 'reverse the order', /reverse (the )?(order|shots|film|video)/, 'reverse'],
    ['Shuffle', 'shuffle the shots', /shuffle|mix up the (shots|order)/, 'shuffle'],
    ['Lines on shots', 'captions: hello | watch this | bye', /^\s*(captions?|lines|words)\s*:/, 'words', (t, text) => text.split(':').slice(1).join(':').split('|').map(x => x.trim()).filter(Boolean)],
    ['Colour looks', 'teal and orange look', /teal|vintage|neon|black and white|punchy|faded/, 'look', (t) => /teal/.test(t) ? 'Teal and orange' : /vintage/.test(t) ? 'Vintage' : /neon/.test(t) ? 'Neon' : /black and white/.test(t) ? 'Black and white' : /punchy/.test(t) ? 'Punchy' : 'Faded'],
    ['Flash cuts', 'use flash transitions', /flash/, 'join', () => 'Flash'],
    ['Glitch cuts', 'glitch transitions', /glitch/, 'join', () => 'Glitch'],
    ['Cinema bars', 'add cinema bars', /(cinema|black) bars|letter ?box/, 'bars', off],
    ['Film grain', 'add film grain', /grain/, 'grain', off],
    ['Dark edges', 'add a vignette', /vignette|dark edges/, 'vignette', off],
    ['Progress bar', 'add a progress bar', /progress bar/, 'progress', off],
    ['Bump on the beat', 'bump on the beat', /bump|pulse|on the beat/, 'pulse', off],
    ['Countdown', 'add a countdown', /count ?down|3.?2.?1/, 'countdown', off],
    ['End card', 'add follow for more', /end ?card|follow for more/, 'endCard', off],
    ['Your name', 'watermark @myname', /watermark|my (handle|name in the corner)|@\w+/, 'handle', (t, text) => (text.match(/@[\w.]+/) || [''])[0]],
    ['Title', 'call the video My Day', /(call|title|name) (it|the (video|film)) /, 'name', (t, text) => text.replace(/^.*?(call|title|name) (it|the (video|film)) /i, '').replace(/["“”]/g, '')],
    ['Mute clips', 'mute the clips', /\bmute\b|music only/, 'mute', off]
  ];
  // lines typed after "captions:" are words to show, so that one is looked at first
  [...EDITS].sort((a, b) => (b[3] === 'words') - (a[3] === 'words')).reverse().forEach(([label, example, match, name, arg]) => FEATURES.unshift([label, example, match, (t, text) => { api.editor.open(); return api.editor.edit(name, arg ? arg(t, text) : undefined); }]));

  // one request: the first feature that takes it
  function run(part) {
    const t = part.toLowerCase();
    for (const [, , match, act, also] of FEATURES) if (match.test(t) && (!also || also(t))) { try { const say = act(t, part); if (say) return say; } catch (e) { return e.message; } }
    return null;
  }
  // loose wording: ask the little model, act if it is sure, check with you if it is not
  let asked = null;
  const act = (label, text) => { const f = FEATURES.find(x => x[0] === label); if (!f) return null; try { return f[3](text.toLowerCase(), text) || null; } catch (e) { return e.message; } };
  function guess(text) {
    const [top, next] = api.mind.read(text); if (!top || top.score < 0.3) return null;
    if (top.score >= 0.52 && (!next || top.score - next.score > 0.07)) return act(top.label, text);
    asked = { text, label: top.label };
    return 'Do you mean "' + top.label.toLowerCase() + '"? Say yes and I will remember you put it that way.';
  }
  // the answer to that question
  function answer(text) {
    if (!asked) return null;
    const q = asked; asked = null;
    if (/^\s*(y|ye|yes|yeah|yep|yup|yas|aye|sure|ok|okay|do it|go|go on|go for it|alright|all right|absolutely|definitely|of course|sounds good|please do|that one|exactly|haan|bet)\b|^\s*(right|correct|please|that)\s*[.!]*$/i.test(text)) { api.mind.learn(q.text, q.label); return act(q.label, q.text) || 'Learned.'; }
    if (/^\s*(n|no|nah|nahh|nope|not really|never ?mind|cancel|wrong|not that|leave it|skip it|forget it)\b/i.test(text)) return 'All right. Say it another way, or type "help".';
    return null;
  }
  // text pasted from somewhere else becomes the words on the video
  function pasted(text) {
    const many = text.split('\n').filter(l => l.trim()).length;
    if (/^\s*[\[{]/.test(text) || (many < 3 && text.length < 220)) return null;
    api.editor.open();
    if (text.includes('-->')) { const n = api.editor.subtitles(text); return n ? 'Loaded ' + n + ' timed subtitles.' : null; }
    const lines = [];
    text.replace(/\r/g, '').split(/\n|(?<=[.!?])\s+/).forEach(raw => {
      // drop list numbers, bullets, bold marks, time stamps and labels such as "Caption:" or "Narrator:"
      let l = raw.replace(/^\s*([-*•>#]+|\d+[.)])\s*/, '').replace(/\*\*|__|`/g, '').replace(/^\s*[\[(]?\d{1,2}:\d{2}[^\])]*[\])]?\s*[-:]?\s*/, '').replace(/^\s*(caption|text|line|title|narrator|voice ?over|on screen|scene \d+|shot \d+)\s*\d*\s*:\s*/i, '').replace(/^["“]|["”]$/g, '').trim();
      if (!l || /^(here('s| is| are)|sure|certainly|of course|let me know)\b/i.test(l)) return;
      const words = l.split(/\s+/); while (words.length > 9) lines.push(words.splice(0, 8).join(' ')); lines.push(words.join(' '));
    });
    if (!lines.length) return null;
    const n = api.editor.script(lines);
    return 'Put your words on the video as ' + n + ' timed lines' + (api.editor.cuts().length ? '.' : '. Add your clips and they will show over them.') + ' Say "remove the words" to take them off.';
  }

  return { guess, answer, pasted, tidy, split, run, remember: (p) => { last = p; }, FEATURES: FEATURES.map(f => [f[0], f[1]]), mind: api.mind, nameFor: (t) => { const f = FEATURES.find(x => x[2].test(t.toLowerCase())); return f ? f[0] : null; } };
};
