/* The studio helper: one small button. Type what you want in plain words.
   It works on its own; a bigger brain (on this computer, or your own server) is optional. */
window.StudioHelper = function (api) {
  const { state } = api, { el, button, dialog } = window.StudioPresets;
  const POSTS = {
    YouTube: ['3840', 'Wide (16:9). 4K, 24 or 30 frames a second.', ['Show the best moment in the first 5 seconds.', 'Use a title under 60 characters that says what happens.', 'Put one clear face on the thumbnail with big words.']],
    'YouTube Shorts': ['1920', 'Tall (9:16), 1080 by 1920, under 60 seconds.', ['Start mid-action with no intro.', 'Keep words away from the bottom and right edge.', 'End so it loops back to the start.']],
    Instagram: ['1920', 'Reels: tall (9:16). Posts: 4:5 or square, 1080 wide.', ['Hook people in the first 2 seconds.', 'Add captions, because many watch with sound off.', 'Three to five hashtags that really fit.']],
    TikTok: ['1920', 'Tall (9:16), 1080 by 1920.', ['Say or show the point in the first second.', 'Keep it 15 to 30 seconds.', 'Keep the middle of the screen for the action.']],
    Facebook: ['1920', 'Square or 4:5 for the feed, 1080 wide.', ['Big captions: it starts muted.', 'Lead with a question people want to answer.', 'Upload the video itself, not a link to it.']]
  };
  const EDIT_TIPS = ['Cut as soon as the point has landed.', 'Change the camera when someone new speaks.', 'Keep one colour mood for the whole film.', 'Let music sit well under the voices.', 'Watch it once with the sound off: it should still make sense.'];
  const MODEL = 'HuggingFaceTB/SmolLM2-360M-Instruct';
  let llm = null, creative = 30, quality = 'Balanced';
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function setQuality(level) {
    quality = level;
    if (!api.ready()) return;
    const R = api.renderer(), on = level !== 'Light';
    R.renderer.shadowMap.enabled = on;
    R.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
    api.size(level === 'Light' ? 1280 : level === 'Balanced' ? 1920 : 3840);
    api.render();
  }

  // turns ordinary words into editor settings
  function editWords(text) {
    const t = text.toLowerCase(), o = {}, E = api.editor, has = (re) => re.test(t);
    const long = t.match(/(\d+)\s*(seconds?|secs?|s\b|minutes?|mins?)/); if (long) o.length = +long[1] * (long[2][0] === 'm' ? 60 : 1);
    if (has(/tiktok|reels?\b|shorts\b|vertical|tall|phone/)) o.shape = 'Tall 9:16'; else if (has(/instagram post|4:5/)) o.shape = 'Post 4:5'; else if (has(/square/)) o.shape = 'Square 1:1'; else if (has(/\b4k\b/)) o.shape = '4K wide'; else if (has(/youtube|wide|landscape/)) o.shape = 'Wide 16:9';
    const style = E.STYLES.slice(1).find(s => t.includes(s.toLowerCase())) || (has(/hype|energetic|quick|punchy/) ? 'Fast' : has(/epic|film.?like|movie.?like/) ? 'Cinematic' : ''); if (style) o.style = style;
    const colour = E.COLOURS.find(c => c !== 'Natural' && t.includes(c.toLowerCase())) || (has(/b&w|black & white/) ? 'Black and white' : ''); if (colour) o.colour = colour;
    if (has(/slow.?mo|slow motion/)) o.speed = '0.5'; else if (has(/speed.?up|time.?lapse/)) o.speed = '2'; else if (has(/normal speed/)) o.speed = '1';
    if (has(/fast cuts|quick cuts/)) o.pace = 0.8; else if (has(/long shots|slow cuts/)) o.pace = 6;
    const join = E.JOINS.find(j => new RegExp('\\b' + j.toLowerCase() + 's? (transition|in)|' + j.toLowerCase() + ' transition').test(t)); if (join) o.join = join;
    if (has(/brighter/)) o.bright = 118; if (has(/darker/)) o.bright = 82; if (has(/more colou?r|vivid/)) o.saturation = 135;
    if (has(/no (captions|words|text)/)) o.captions = false; if (has(/no music|without music/)) o.music = 0; if (has(/mute|no sound/)) o.volume = 0;
    const title = text.match(/(?:title|called|named)\s*[:\-]?\s*["“]([^"”]+)["”]/i); if (title) o.title = title[1];
    const ending = text.match(/(?:end with|ending)\s*[:\-]?\s*["“]([^"”]+)["”]/i); if (ending) o.ending = ending[1];
    if (has(/best (bit|part|shot)s? first|hook/)) o.order = 'Best first';
    return o;
  }
  function edit(text) {
    const o = editWords(text), E = api.editor; o.creativity = creative; E.set(o); E.open();
    const chosen = Object.entries(o).filter(([k]) => k !== 'creativity').map(([k, v]) => k + ' ' + v).join(', ');
    if (E.count()) { E.auto(); return { say: 'Cutting your film now' + (chosen ? ' (' + chosen + ')' : '') + '.' }; }
    return { say: 'Editor is ready' + (chosen ? ' with ' + chosen : '') + '. Press "Add videos or photos" and I cut it for you.' };
  }

  // understands what you typed; returns what it did, in words
  function act(text) {
    const t = text.toLowerCase(), X = api.textures;
    const find = text.match(/^\s*(?:find|search|look for|get me)\s+(?:online\s+)?(?:for\s+)?(.+)/i);
    if (find) { const sound = /music|sound|song|beat|loop/.test(t), q = find[1].replace(/\b(online|a|an|some|pictures?|photos?|images?|of|music|sounds?)\b/gi, ' ').replace(/\s+/g, ' ').trim() || find[1]; api.online.open(q, sound ? 'Openverse music and sounds' : 'Openverse pictures'); return { say: 'Searching the open libraries for “' + q + '”.' }; }
    if (/\b(edit|cut|trim)\b.*\b(video|clips?|film|footage)\b|\b(video|reel|montage|clips|footage)\b|video editor/.test(t)) return edit(text);
    const site = Object.keys(POSTS).sort((a, b) => b.length - a.length).find(k => t.includes(k.toLowerCase())) || (/\bshorts\b/.test(t) ? 'YouTube Shorts' : /\breels?\b|insta/.test(t) ? 'Instagram' : '');
    if (site) { const [size, shape, tips] = POSTS[site]; api.size(+size); return { say: site + ': ' + shape + ' ' + tips.join(' ') + ' Your video will now save at ' + size + ' wide or tall.' }; }
    const pattern = X.names.find(n => t.includes(n.toLowerCase().split(' ')[0]));
    if (pattern && /texture|paint|wrap|make|put|cover|turn/.test(t)) {
      const target = /\bcars?\b|truck/.test(t) ? 'car' : /people|person|cloth|shirt|outfit|everyone|him\b|her\b|them\b/.test(t) ? 'person' : /ground|floor|road/.test(t) ? 'ground' : /world|set|room|wall|house/.test(t) ? 'world' : /prop|thing/.test(t) ? 'props' : 'selected';
      const n = X.apply({ target, pattern });
      return { say: n ? 'Put ' + pattern.toLowerCase() + ' on ' + (target === 'selected' ? 'what you picked' : 'the ' + target) + '.' : 'There is nothing there to paint yet. Add it, or pick it, then ask again.' };
    }
    if (/textur/.test(t)) { X.open(); return { say: 'Here are the textures.' }; }
    if (/magazine|zine/.test(t)) {
      api.tool('magazine');
      // anything more than "open it" is a description, so hand it to the magazine maker
      const describes = t.replace(/\b(open|go|to|take|me|the|a|an|i|want|need|make|create|design|my|zine|magazine|maker|please|show)\b/g, '').trim().length > 2;
      const field = document.getElementById('zineSay'), make = document.getElementById('zineMake');
      if (describes && field && make) { box.d.close(); field.value = text; setTimeout(() => make.click(), 400); return { say: 'Making that magazine now.' }; }
      return { say: 'Opened Magazine. Describe what you want in the box at the top and press “Make my magazine”.' };
    }
    if (/slow|lag|laptop|old computer|faster/.test(t)) { setQuality('Light'); return { say: 'Set to Light: no shadows, smaller video. Change it back any time.' }; }
    if (/best quality|4k|high.?end/.test(t)) { setQuality('Best'); return { say: 'Set to Best: shadows and 4K video.' }; }
    if (/tips?|edit|improve|better/.test(t)) return { say: EDIT_TIPS.join(' ') };
    if (/\b(build|scene|movie|film)\b|alien|punk|car|man|woman/.test(t) && text.trim().split(/\s+/).length > 2) {
      const plan = api.words(text);
      // the more creative it is allowed to be, the more it adds by itself
      if (creative > 40 && !plan.props.length) plan.props = [...Array(Math.round(creative / 30))].map(() => api.randomProp());
      if (creative > 60) { plan.light = pick(api.lights); plan.mood = pick(['Happy', 'Angry', 'Sad', 'Surprised', 'Smug', 'Calm']); }
      api.brain.remember(plan); api.movie(plan).then(() => { if (creative > 75) X.apply({ target: pick(['car', 'person', 'ground']), pattern: pick(X.names) }); });
      return { say: 'Building “' + plan.title + '” now.' };
    }
    return { say: '', unknown: true };
  }

  async function loadBrain(report) {
    const lib = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5');
    llm = await lib.pipeline('text-generation', MODEL, { dtype: 'q4', device: navigator.gpu ? 'webgpu' : 'wasm', progress_callback: (p) => { if (p.status === 'progress' && /onnx/.test(p.file)) report(Math.round(p.progress)); } });
  }
  async function think(text) {
    const out = await llm([{ role: 'system', content: 'You help make short films, videos and magazines. Answer in under 80 words.' }, { role: 'user', content: text }], { max_new_tokens: 160, do_sample: creative > 0, temperature: 0.2 + creative / 100 });
    return out[0].generated_text.slice(-1)[0].content;
  }

  const box = dialog('helperDialog', 'Ask the studio');
  const ask = el('textarea', 'field'), log = el('div', 'stack'), chips = el('div', 'chips'); log.setAttribute('role', 'log');
  ask.rows = 2; ask.placeholder = 'Say it however you like, or paste text to put on your video.'; ask.setAttribute('aria-label', 'What do you want');
  const line = (who, words) => { const p = el('p', who === 'You' ? '' : 'hint', who + ': ' + words); log.prepend(p); return p; };
  // choices as buttons, and suggestions while you type
  const picks = el('div', 'chips'); picks.setAttribute('aria-label', 'Choices');
  const show = (list) => { picks.textContent = ''; picks.style.cssText = 'max-height:30vh;overflow:auto'; list.forEach(e => { const b = button(e.name, () => send(e.run ? e.key : e.say), 'btn small'); b.title = e.key; picks.append(b); }); };
  ask.addEventListener('input', () => { show(api.pool.find(ask.value)); });
  ask.addEventListener('keydown', (e) => { if (e.key === 'Tab' && ask.value.startsWith('/')) { const hit = api.pool.find(ask.value, 1)[0]; if (hit) { e.preventDefault(); ask.value = hit.key; } } });
  // plain questions about where things are, getting walked through, files and the show
  function holdHand(text) {
    const t = text.toLowerCase().trim();
    // a set piece by its name: "add a tabla pair", "put three of the chai kettle in"
    const want = t.replace(/[.!?]+$/, '').match(/^(?:please )?(?:add|put|bring|place|give me|i want|i need|drop in)(?: in)? (?:(a|an|the|some|one|two|three|four|five|\d) )?(.+?)(?: (?:in|into) (?:the |my )?(?:scene|set|room|picture))?(?: in)?$/);
    if (want && api.set && api.set()) {
      const name = want[2].replace(/\b(tuk tuk)\b/, 'auto rickshaw'), hit = api.set().LIST.map(q => q[0]).find(n => n.toLowerCase() === name || n.toLowerCase() + 's' === name);
      if (hit) {
        const many = { two: 2, three: 3, four: 4, five: 5 }[want[1]] || Math.min(5, +want[1] || 1); let got = 0;
        api.tool('three');
        for (let i = 0; i < many; i++) if (api.set().add(hit)) got++;
        box.d.close(); return got ? 'Added ' + (got > 1 ? got + ' × ' : '') + hit + '. Drag it where you want it.' : 'The 3D tools are still loading. Try again in a moment.';
      }
    }
    const named = api.guide.names.find(n => t === n.toLowerCase()); if (named) { box.d.close(); return api.guide.walk(named); }
    const who = t.match(/^(?:please )?(?:add|make|create|i want) (?:me )?(?:a |an |another |a new )?(character|person|guy|girl|man|woman|child|kid|elder|hero|alien)$/);
    if (who) { box.d.close(); api.show.add({ character: 'Woman', person: 'Woman', guy: 'Man', man: 'Man', girl: 'Woman', woman: 'Woman', child: 'Child', kid: 'Child', elder: 'Elder', hero: 'Hero', alien: 'Alien' }[who[1]]); return 'Added. Say "save this character" to keep them for your show.'; }
    if (/(music|song|beat|tune)/.test(t) && /(make|create|studio|write|adjust|edit|change|my own)/.test(t)) { box.d.close(); window.music.open(); return 'Here is the music studio. Tap a style to hear it.'; }
    if (/character studio|portrait/.test(t)) { box.d.close(); window.portraits.open(); return 'Here is the character studio.'; }
    if (/ways to (make|do)|movie ideas|make (me )?a (movie|film)( for me)?$/.test(t)) { box.d.close(); window.hub.open('movies'); return 'Pick a kind of film.'; }
    if (/^(post|upload|share)( it| this| my (video|film|movie))?$/.test(t)) { box.d.close(); window.hub.open('post'); return 'Where is it going?'; }
    if (/^make it for me$/.test(t)) { show([{ name: 'A video', say: 'Make a video' }, { name: 'A photo better', say: 'fix my photo' }, { name: 'A 3D movie', say: 'Make a 3D movie' }, { name: 'My show', say: 'my show' }]); return 'What are we making?'; }
    if (/walk me|hold my hand|guide me|teach me|step by step|i don'?t know (how|what|where)|i'?m (new|lost|confused)|help me (make|start|do)/.test(t)) {
      const g = /video|film|edit/.test(t) && !/3d/.test(t) ? 'Make a video' : /photo|pic/.test(t) ? 'Fix a photo' : /character|person|face/.test(t) ? 'Make a character' : /show|series|episode/.test(t) ? 'Start a show' : /magazine/.test(t) ? 'Make a magazine' : /3d|movie|cartoon|animat/.test(t) ? 'Make a 3D movie' : null;
      if (g) { box.d.close(); return api.guide.walk(g); }
      show(api.guide.names.map(n => ({ name: n, say: n }))); return 'No problem, I will go one step at a time. What do you want to make?';
    }
    if (/(bring in|import|upload|open|load|add) (a |my |any )?(file|zip|model|stuff)/.test(t)) { api.anyFile.choose(); return 'Pick any file and I will put it where it belongs. You can also drag it onto the screen.'; }
    if (/(save|keep) (this |my |the )?(character|person|guy|girl|them|him|her)/.test(t)) return api.show.hire();
    if (/(next|new|another) episode|make an episode/.test(t)) { box.d.close(); api.show.episode().then(m => line('Studio', m), e => line('Studio', e.message)); return 'Making the next episode.'; }
    if (/\bmy (show|series|cast)\b/.test(t)) { box.d.close(); api.show.open(); return 'Here is your show.'; }
    if (/^(where('s| is| are| do)|how (do|can) (i|you)|show me (how|where)|find the|which button)/.test(t) && !/light|subtitle|vibe|cut|post|fast|cool/.test(t)) { const wasOpen = box.d.open; box.d.close(); const found = api.guide.show(t); if (found) return found; if (wasOpen) box.d.showModal(); }
    return null;
  }
  async function send(text) {
    text = (text || ask.value).trim(); if (!text) return;
    // a wording from the prompt library means the same as the first one in its row
    const known = window.StudioPrompts && window.StudioPrompts.canon(text); if (known) text = known;
    ask.value = '';
    picks.textContent = '';
    const help = holdHand(text);
    if (help) { line('Studio', help); line('You', text); return help; }
    const ready = await api.pool.answer(text, show);
    if (ready) { line('Studio', ready); line('You', text); return ready; }
    // a yes or no to a guess, or a block of text pasted from somewhere else
    const short = api.brain.answer(text) || api.brain.pasted(text);
    if (short) { line('Studio', short); line('You', text.length > 120 ? text.slice(0, 120) + '…' : text); return short; }
    // tidy the words, then do each request in turn
    const parts = /^\s*(captions?|lines|words)\s*:/i.test(text) ? [text] : api.brain.split(api.brain.tidy(text)), said = [];
    for (const part of parts) {
      let say = /^\s*(find|search|look for|get me)\b|textur|^\s*(tips|editing)|^\s*(edit|cut|trim)\b.*\bvideo|tips for|laptop|quality/i.test(part) ? null : api.brain.run(part);
      if (say === null) { const r = act(part); if (!r.unknown) say = r.say; }
      if (say === null) say = api.brain.guess(part);
      if (say !== null) said.push(say);
    }
    const r = { unknown: !said.length };
    if (!r.unknown) { line('Studio', said.join(' ')); line('You', text); return said.join(' '); }
    const p = line('Studio', llm ? 'Thinking…' : 'I don’t know that one. Try: paint the car flames, tips for YouTube, build a scene, or turn on the bigger brain below.'); line('You', text);
    if (llm) { try { p.textContent = 'Studio: ' + await think(text); } catch (e) { p.textContent = 'Studio: the model could not answer on this computer.'; } }
  }
  ['Walk me through it', 'Make it for me'].forEach((s) => chips.append(button(s, () => send(s === 'Brick world' ? 'put brick on the world' : s), 'btn small')));
  chips.append(button('What can you do?', () => send('help'), 'btn small'));
  if (window.StudioPrompts) {
    const lib = window.StudioPrompts.panel({ run: (words) => { open(); send(words); } });
    chips.append(button('Prompt library', () => { box.d.close(); lib.open(); }, 'btn small'));
    // the other wordings also teach the little model, so near misses are understood too
    window.StudioPrompts.ROWS.forEach(r => { const f = api.brain.nameFor(r.ways[0]); if (f) api.brain.mind.also(r.ways.map(w => ({ label: f, text: w }))); });
  }
  const slide = el('input'); slide.type = 'range'; slide.min = 0; slide.max = 100; slide.value = creative; slide.setAttribute('aria-label', 'How creative'); slide.addEventListener('input', () => { creative = +slide.value; });
  const cl = el('label', 'fld', 'How creative: only what I say ←→ surprise me'); cl.append(slide);
  const ql = el('label', 'fld', 'This computer'), qs = el('select', 'field'); [['Light', 'Light: old laptop or phone'], ['Balanced', 'Balanced'], ['Best', 'Best: strong PC']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; qs.append(o); }); qs.value = quality; qs.setAttribute('aria-label', 'This computer'); qs.addEventListener('change', () => setQuality(qs.value)); ql.append(qs);
  const brain = button('Add a bigger brain (about 270 MB download)', async () => { brain.disabled = true; try { await loadBrain((n) => { brain.textContent = 'Downloading ' + n + '%'; }); brain.textContent = 'Bigger brain is on'; } catch (e) { brain.disabled = false; brain.textContent = 'It could not load here. Try again'; } }, 'btn block');
  const more = el('details', 'sec'), sum = el('summary'), body = el('div', 'sec-body stack'); sum.append(el('h3', '', 'Settings')); body.append(cl, ql, brain, button('Use another AI instead', () => { box.d.close(); api.otherAI(); }, 'btn block')); more.append(sum, body);
  box.body.append(ask, button('Do it', () => send(), 'btn primary block'), picks, api.anyFile.button(), chips, log, more);
  new MutationObserver(() => { while (log.children.length > 4) log.lastElementChild.remove(); }).observe(log, { childList: true });
  ask.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  const open = () => { if (!box.d.open) box.d.showModal(); ask.focus(); };
  const save = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Save photo'), mineBtn = button('Ask', open); mineBtn.title = 'Ask the studio'; if (save) save.before(mineBtn);
  // three things on show in the 3D panel, the rest folded away
  (function tidyPanel() {
    const panel = document.getElementById('panel3D'); if (!panel) return;
    const names = ['One-click movie', 'Type it', 'Type a scene', 'Video editor', 'Cars and crashes', 'Textures', 'Find online', 'Photo to 3D', 'Easy hit movie', 'My folders'];
    const found = names.map(n => [...panel.querySelectorAll('button')].find(b => b.textContent.startsWith(n))).filter(Boolean);
    const main = el('div', 'stack'), fold = el('details', 'sec'), sum = el('summary'), rest = el('div', 'grid2'), old = [...new Set(found.map(b => b.parentElement))];
    sum.append(el('h3', '', 'More tools')); fold.append(sum, rest);
    found.forEach((b, i) => { b.className = i === 0 ? 'btn primary block' : 'btn block'; (i < 3 ? main : rest).append(b); });
    main.append(fold); panel.prepend(main);
    old.forEach(o => { if (o !== panel && !o.children.length) o.remove(); });
  })();
  return { open, act, send, setQuality, editWords, say: (t) => line('Studio', t) };
};
