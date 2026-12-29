/* What the Ask box understands. It forgives typos and other words for the same thing, does several
   requests in one go ("add a banana car and then make it night"), and remembers the last scene for "again" or "make it night". */
window.StudioBrain = function (api) {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const WORDS = 'paint texture video edit film movie music subtitle subtitles font caption captions colour color faster slower longer shorter surprise parody scene build drive crash headlights underglow hazards night sunset daytime scary dreamy banana toaster goofy remove clear undo save photo title hashtags script dialogue magazine text tips help instagram youtube tiktok facebook online find driving'.split(' ');
  const SAME = { ad: 'add', adn: 'and', teh: 'the', mkae: 'make', automobile: 'car', vehicle: 'car', clip: 'video', clips: 'video', footage: 'video', song: 'music', tune: 'music', soundtrack: 'music', lettering: 'font', typeface: 'font', captions: 'subtitles', picture: 'photo', delete: 'remove', erase: 'remove', vid: 'video', pic: 'photo', lil: 'little', gimme: 'add', wanna: 'want', ute: 'pickup', lorry: 'truck' };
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
    ['Undo', 'undo that', /^\s*undo\b/, () => { const b = document.querySelector('[aria-label="Undo"], #btnUndo'); if (b && !b.disabled) { b.click(); return 'Undone.'; } return 'Nothing to undo.'; }],
    ['Save the video', 'save the video', /(save|export|render).*(video|film|movie|mp4)/, () => { if (api.editor.cuts().length) { api.editor.open(); api.editor.save().catch(() => {}); return 'Saving your film. Keep this page in front.'; } api.render4k(); return 'Rendering the animation to MP4.'; }],
    ['Save the photo', 'save the photo', /(save|export|download).*(photo|image)/, () => press('Save photo') || press('Save') ? 'Opened saving.' : 'Open a photo first.'],
    ['Title ideas', 'titles about my dog', /titles? (ideas?|about|for)|name (my|the) (video|film)/, (t) => { const w = about(t) || 'today'; const W = w.replace(/\b\w/g, c => c.toUpperCase()); return ['I Was Not Ready for ' + W, 'The Truth About ' + W, W + ': Nobody Warned Me', '24 Hours With ' + W, 'Wait for the End (' + W + ')'].join('  ·  '); }],
    ['Hashtags', 'hashtags about skating', /hashtags?/, (t) => { const w = (about(t) || t.replace(/hashtags?/, '')).split(/\s+/).filter(x => x.length > 2 && !/the|and|for|about/.test(x)).map(x => x.replace(/\W/g, '')); return w.concat('shortfilm', 'madeathome', 'behindthescenes').slice(0, 6).map(x => '#' + x).join(' '); }],
    ['Script', 'write a script about a lighthouse', /script|dialogue|what should they say/, (t) => { const s = found(t); last = s; return '“' + s.title + '” (' + s.place + '): “' + s.lines[0] + '” / “' + s.lines[1] + '”. Say "build it" to make it.'; }],
    ['Build the last idea', 'build it', /^\s*(build|make|do) (it|that|this)\b|^\s*again\b/, () => { if (!last) return 'Ask me for a script or a scene first.'; build(last); return 'Building “' + (last.title || 'your scene') + '”.'; }],
    ['Subtitle font', 'use the Lobster font', /font/, (t, text) => { const m = text.match(/(?:use|set|try)\s+(?:the\s+)?(.+?)\s+font/i) || text.match(/font\s+(?:to\s+)?(.+)$/i); if (!m) { api.fonts.pick((f) => api.editor.useFont(f)); return 'Pick one from the library.'; } api.editor.useFont(m[1]).then(() => api.say('Subtitles now use ' + m[1] + '.'), (e) => api.say(e.message)); return 'Fetching ' + m[1] + '…'; }],
    ['Subtitle style', 'big yellow subtitles at the top', /subtitle|words on screen/, (t) => { const o = {}; if (/big|large|huge/.test(t)) o.textSize = 160; if (/small|tiny/.test(t)) o.textSize = 70; const c = colourIn(t); if (c) o.textColour = COLOURS[c]; if (/top/.test(t)) o.textPos = 'Top'; if (/middle|cent(er|re)/.test(t)) o.textPos = 'Middle'; if (/bottom/.test(t)) o.textPos = 'Bottom'; if (/box/.test(t)) o.textBox = !/no box/.test(t); if (/pop/.test(t)) o.textAnim = 'Pop'; if (/typewriter|typing/.test(t)) o.textAnim = 'Typewriter'; if (/capital|caps/.test(t)) o.allCaps = !/no caps/.test(t); api.editor.set(o); api.editor.open(); return 'Subtitle style updated.'; }],
    ['Longer or shorter film', 'make it shorter', /\b(longer|shorter|faster|slower)\b/, (t) => { const s = api.editor.settings(), o = {}; if (/longer/.test(t)) o.length = s.length * 1.5; if (/shorter/.test(t)) o.length = s.length * 0.6; if (/faster/.test(t)) o.pace = Math.max(0.8, (s.pace || 3) * 0.6); if (/slower/.test(t)) o.pace = Math.min(6, (s.pace || 2) * 1.6); api.editor.set(o); api.editor.open(); if (api.editor.count()) api.editor.auto(); return 'Film changed: ' + Math.round(api.editor.settings().length) + ' seconds.'; }, (t) => !/car|drive/.test(t)],
    ['Text on the photo', 'add text to my photo', /add (some )?text/, () => { api.tool('text'); return 'Text tool is open. Press "Add text", then click the photo.'; }],
    ['What can you do', 'help', /^\s*help\b|what can you (do|make)/, () => FEATURES.map(f => f[0] + ': "' + f[1] + '"').join('  ·  ')]
  ];
  // one request: the first feature that takes it
  function run(part) {
    const t = part.toLowerCase();
    for (const [, , match, act, also] of FEATURES) if (match.test(t) && (!also || also(t))) { try { const say = act(t, part); if (say) return say; } catch (e) { return e.message; } }
    return null;
  }
  return { tidy, split, run, remember: (p) => { last = p; }, FEATURES: FEATURES.map(f => [f[0], f[1]]) };
};
