/* The pool of ready answers: subtitle styles, ways of cutting, vibes, speed and how much show-off.
   Everything has a short name you can type, so it is found at once. Nothing here goes online except a font you pick. */
window.StudioPool = function (api) {
  // subtitles: name | colour | outline | size | where | how it arrives | box | capitals | font ('' keeps yours)
  const SUBS = `Clean|#ffffff|#000000|100|Bottom|Fade|0|0|
Bold pop|#ffffff|#000000|150|Middle|Pop|0|1|Anton
TikTok yellow|#ffe600|#000000|130|Middle|Pop|0|1|Montserrat
Karaoke green|#4dff6a|#06210c|125|Bottom|Typewriter|0|1|Poppins
Movie|#f4f4f4|#111111|90|Bottom|Fade|0|0|Lora
Documentary|#ffffff|#000000|85|Bottom|Fade|1|0|Source Sans 3
News bar|#ffffff|#b3001b|95|Bottom|None|1|1|Oswald
Comic|#ffffff|#1a1a1a|135|Top|Pop|0|1|Bangers
Neon pink|#ff4fd8|#2a0030|130|Middle|Fade|0|0|Monoton
Neon blue|#4fe3ff|#001a2e|125|Middle|Fade|0|0|Orbitron
Handwritten|#ffffff|#222222|140|Bottom|Fade|0|0|Caveat
Marker|#fff4c2|#2b1d00|130|Top|Pop|0|0|Permanent Marker
Typewriter|#f3e9d2|#1d1710|95|Bottom|Typewriter|0|0|Special Elite
Retro arcade|#ffd000|#c4006a|80|Top|Typewriter|0|1|Press Start 2P
Horror drip|#ff2a2a|#120000|140|Middle|Fade|0|0|Creepster
Luxury|#f2d58a|#1b1405|105|Bottom|Fade|0|1|Cinzel
Wedding|#ffffff|#6b4a55|160|Bottom|Fade|0|0|Great Vibes
Sports|#ffffff|#0a2a8a|140|Bottom|Pop|0|1|Bebas Neue
Gamer|#9dff00|#10001f|110|Top|Pop|1|1|Russo One
Cute|#ff8fb8|#ffffff|125|Bottom|Pop|0|0|Fredoka
Street|#ffffff|#ff3d00|145|Middle|Pop|0|1|Rubik Mono One
Minimal|#ffffff|#000000|70|Bottom|Fade|0|0|Inter
Whisper|#d7d7d7|#000000|65|Middle|Fade|0|0|EB Garamond
Shout|#ffffff|#000000|200|Middle|Pop|0|1|Anton
Black on white|#111111|#ffffff|100|Bottom|None|1|0|DM Sans
White on black|#ffffff|#000000|100|Bottom|None|1|0|
Sunset|#ffb36b|#4a1248|125|Bottom|Fade|0|0|Pacifico
Chalk|#f7f7f0|#2f4a3a|120|Top|Typewriter|0|0|Gochi Hand
Space|#cfe8ff|#05081c|105|Bottom|Typewriter|0|1|Audiowide
Podcast|#ffffff|#3a1a6b|110|Middle|Pop|1|0|Nunito`;
  // cuts: name | seconds a shot | transition | what it is good for
  const CUTS = `Jump cuts|1.2|Cut|talking and reactions
Lightning|0.6|Cut|hype and montages
Snappy|1.4|Cut|short posts
Steady|3|Cut|tutorials
Slow burn|5|Fade|moody stories
Film fades|4|Fade|weddings and travel
Black dips|3.5|Black|chapters
Whip slides|1.6|Slide|sport
Zoom punches|1.5|Zoom|comedy
Wipes|2.5|Wipe|retro
Flash beat|1|Flash|music and parties
Glitch cuts|1.2|Glitch|gaming and tech
Dreamy drift|4.5|Fade|soft memories
Trailer|1.8|Black|teasers
Vlog|3|Slide|days out
Showreel|2|Zoom|showing your work`;
  // vibes: name | colour | effects switched on | subtitle style | cut
  const VIBES = `Hollywood|Teal and orange|bars vignette|Movie|Film fades
Hype|Punchy|pulse progress|Bold pop|Flash beat
Chill|Faded|grain|Minimal|Steady
Retro tape|Vintage|grain vignette|Typewriter|Wipes
Cyberpunk|Neon|pulse grain|Neon blue|Glitch cuts
Noir|Black and white|vignette grain bars|Whisper|Slow burn
Summer|Warm|progress|Sunset|Vlog
Winter|Cool|vignette|Clean|Black dips
Horror|Night|vignette grain|Horror drip|Black dips
Romantic|Warm|vignette|Wedding|Dreamy drift
Sports highlight|Punchy|progress countdown|Sports|Whip slides
Gaming|Neon|progress pulse|Gamer|Glitch cuts
Comedy|Punchy|progress|Comic|Zoom punches
Documentary|Natural||Documentary|Steady
News report|Natural|progress|News bar|Jump cuts
Luxury ad|Teal and orange|bars|Luxury|Film fades
Street|Punchy|grain pulse|Street|Jump cuts
Kids party|Punchy|progress countdown|Cute|Snappy
Travel diary|Warm|bars|Handwritten|Vlog
Gym|Black and white|pulse progress|Shout|Lightning`;
  // lighting: name | brightness | contrast | colour strength | warmth (- is cooler) | shadows | dark edges | when to use it
  const LIGHTS = `Bright and clean|112|104|100|0|20|0|products and tutorials
Golden hour|106|104|118|28|10|0|outdoor portraits
Blue hour|92|110|105|-30|0|1|city evenings
Studio softbox|108|94|100|4|30|0|faces talking to camera
Hard noon|100|124|108|0|-10|0|street and sport
Candlelight|88|108|110|40|-10|1|intimate moments
Moonlight|76|112|70|-35|-15|1|night stories
Neon night|94|122|165|-12|-10|1|clubs and city signs
Overcast|106|92|88|-8|20|0|flat even days
Window light|104|100|96|8|25|0|quiet indoor shots
Spotlight|86|132|100|6|-30|1|performers
Backlit glow|114|88|108|18|35|0|hair light and silhouettes
Silhouette|82|145|90|10|-55|0|sunsets behind people
Low key|78|128|85|0|-35|1|drama
High key|124|86|92|2|45|0|beauty and fashion
Firelight|90|112|130|48|-15|1|camps and fireplaces
Office fix|106|106|104|12|10|0|greenish indoor light
Gym|96|126|80|-6|-15|1|training clips
Food|108|108|128|16|15|0|plates and drinks
Real estate|118|96|104|6|45|0|rooms
Concert|90|126|140|-18|-20|1|stage lights
Snow day|96|110|92|14|0|0|bright white scenes
Underwater|100|108|112|-40|10|0|pool and sea
Old film|102|90|70|22|30|1|memories`;
  const rows = (t) => t.split('\n').map(l => l.split('|'));
  const short = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const film = async () => { api.editor.open(); if (api.editor.count()) await api.editor.auto(); };
  const later = () => api.editor.count() ? '' : ' Add your clips and it will be used.';

  function subtitle(r) {
    const [name, colour, edge, size, pos, anim, box, caps, font] = r;
    api.editor.set({ textColour: colour, edgeColour: edge, textSize: +size, textPos: pos, textAnim: anim, textBox: box === '1', allCaps: caps === '1', font: 'system-ui', captions: true });
    if (font) api.editor.useFont(font).catch(() => {});
    api.editor.open(); return name + ' subtitles set.';
  }
  async function cut(r) { const [name, pace, join, good] = r; api.editor.set({ pace: +pace, join }); await film(); return name + ': ' + pace + ' seconds a shot with ' + join.toLowerCase() + ' transitions, good for ' + good + '.' + later(); }
  const FX = ['bars', 'vignette', 'grain', 'pulse', 'progress', 'countdown'];
  async function vibe(r) {
    const [name, colour, fx, sub, how] = r, on = {}; FX.forEach(k => { on[k] = fx.split(' ').includes(k); });
    api.editor.set({ ...on, colour, flair: false }); subtitle(rows(SUBS).find(s => s[0] === sub));
    const c = rows(CUTS).find(s => s[0] === how); api.editor.set({ pace: +c[1], join: c[2] }); await film();
    return name + ' vibe: ' + colour.toLowerCase() + ' colour, ' + sub.toLowerCase() + ' subtitles, ' + how.toLowerCase() + (fx ? ', plus ' + fx.replace(/ /g, ', ') : '') + '.' + later();
  }
  const clampN = (n) => Math.max(1, Math.min(10, Math.round(n)));
  async function speed(n) { n = clampN(n); const pace = +(6 - (n - 1) * 0.6).toFixed(1); api.editor.set({ pace }); await film(); return 'Speed ' + n + ' of 10: about ' + pace + ' seconds a shot.' + later(); }
  async function cool(n) {
    n = clampN(n);
    api.editor.set({ flair: false, vignette: n >= 3, progress: n >= 4, pulse: n >= 6, bars: n >= 7, countdown: n >= 8, grain: n >= 9, punch: n >= 2, join: n >= 9 ? 'Glitch' : n >= 7 ? 'Flash' : n >= 5 ? 'Zoom' : n >= 3 ? 'Fade' : 'Cut', colour: n >= 8 ? 'Teal and orange' : n >= 4 ? 'Punchy' : 'Natural' });
    await film(); return 'Cool level ' + n + ' of 10.' + later();
  }

  const slide = (values) => Object.entries(values).forEach(([k, v]) => { const i = document.getElementById('param-' + k); if (i) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } });
  function light(r) {
    const [name, bright, contrast, saturation, warm, shadows, edges, use] = r;
    api.editor.set({ bright: +bright, contrast: +contrast, saturation: +saturation, vignette: edges === '1', colour: +warm > 15 ? 'Warm' : +warm < -15 ? 'Cool' : 'Natural' });
    slide({ exposure: +((bright - 100) / 40).toFixed(2), contrast: contrast - 100, saturation: saturation - 100, temperature: +warm, shadows: +shadows, vignetteAmount: edges === '1' ? -30 : 0 });
    return name + ' lighting on your photo and film, good for ' + use + '.';
  }
  // look at what you have and say what light it needs
  async function lighting() {
    const clips = await api.editor.lighting(), tips = [];
    clips.forEach(c => { if (c.light < 0.3) tips.push('"' + c.name + '" is dark: face a window or add a lamp beside the camera'); else if (c.light > 0.72) tips.push('"' + c.name + '" is very bright: turn away from the sun or lower the exposure'); });
    const even = clips.length > 1 && Math.max(...clips.map(c => c.light)) - Math.min(...clips.map(c => c.light)) > 0.25;
    if (even) tips.push('your clips are lit very differently, so leave "Even out the light" on');
    const basics = 'What good light needs: the main light in front and a little to one side, nothing bright behind the face, and one colour of light (do not mix lamps and daylight).';
    return clips.length ? (tips.length ? tips.join('. ') + '.' : 'Your ' + clips.length + ' clips are lit evenly enough.') + ' ' + basics : basics + ' Add clips and I will check each one.';
  }
  // everything at once: the look, the cut, then render it ready to post
  const QUICK = [['TikTok', 'Hype', 'TikTok'], ['Reels', 'Summer', 'Instagram Reels'], ['Shorts', 'Comedy', 'YouTube Shorts'], ['YouTube', 'Hollywood', 'YouTube'], ['Facebook', 'Travel diary', 'Facebook']];
  async function quick([, look, place]) {
    if (!api.editor.count()) { api.editor.open(); return 'Add your videos or photos, then say it again.'; }
    await vibe(rows(VIBES).find(v => v[0] === look)); api.editor.post(place); return 'Making a ' + place + ' video with the ' + look.toLowerCase() + ' vibe. One press when it is ready.';
  }

  // one flat list with a shortcut for each, so anything is found straight away
  const list = [];
  rows(SUBS).forEach(r => list.push({ kind: 'subs', name: r[0], key: '/subs ' + short(r[0]), run: () => subtitle(r) }));
  rows(CUTS).forEach(r => list.push({ kind: 'cuts', name: r[0], key: '/cut ' + short(r[0]), note: r[3], run: () => cut(r) }));
  rows(VIBES).forEach(r => list.push({ kind: 'vibe', name: r[0], key: '/vibe ' + short(r[0]), run: () => vibe(r) }));
  rows(LIGHTS).forEach(r => list.push({ kind: 'light', name: r[0], key: '/light ' + short(r[0]), note: r[7], run: () => light(r) }));
  list.push({ kind: 'light', name: 'Check my lighting', key: '/check-light', run: lighting });
  QUICK.forEach(q => list.push({ kind: 'quick', name: 'Make my ' + q[0], key: '/make ' + q[0].toLowerCase(), run: () => quick(q) }));
  for (let n = 1; n <= 10; n++) { list.push({ kind: 'speed', name: 'Speed ' + n, key: '/speed ' + n, run: () => speed(n) }); list.push({ kind: 'cool', name: 'Cool ' + n, key: '/cool ' + n, run: () => cool(n) }); }
  api.features.forEach(([name, example]) => list.push({ kind: 'do', name, key: '/' + short(name), say: example }));

  // what to offer while you type: shortcut first, then names, then anything containing your words
  function find(text, most = 8) {
    const q = text.toLowerCase().trim(); if (!q) return [];
    const words = q.replace(/^\//, '').split(/\s+/);
    const score = (e) => e.key.startsWith(q) ? 3 : e.name.toLowerCase().startsWith(q) ? 2 : words.every(w => (e.key + ' ' + e.name + ' ' + (e.note || '') + ' ' + (e.say || '')).toLowerCase().includes(w)) ? 1 : 0;
    return list.map(e => [score(e), e]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, most).map(x => x[1]);
  }
  const some = (kind, n) => list.filter(e => e.kind === kind).sort(() => Math.random() - 0.5).slice(0, n);
  const names = (kind) => list.filter(e => e.kind === kind).map(e => e.name);

  // answer in words, or null if this is not for the pool. show() puts choices on screen as buttons
  async function answer(text, show) {
    const t = text.toLowerCase().trim();
    const exact = list.find(e => e.key === t); if (exact) return exact.run ? exact.run() : null;
    if (t.startsWith('/')) { const hit = find(t); if (hit.length === 1 && hit[0].run) return hit[0].run(); show(hit.length ? hit : some('vibe', 6)); return hit.length ? 'Pick one.' : 'No shortcut like that. Try /subs, /cut, /vibe, /speed or /cool.'; }
    let m = t.match(/\b(speed|fast(?:ness)?|pace)\b\D{0,12}(\d+)/) || t.match(/\b(\d+)\s*(?:\/\s*10|out of 10)?\s*(speed)\b/); if (m) return speed(+(m[2] === 'speed' ? m[1] : m[2]));
    m = t.match(/\b(cool(?:ness)?|hype|extra)\b\D{0,12}(\d+)/); if (m) return cool(+m[2]);
    if (/\b(how (fast|quick))\b/.test(t)) { show(some('speed', 10).sort((a, b) => parseInt(a.name.slice(6)) - parseInt(b.name.slice(6)))); return 'Pick a speed: 1 is slow, 10 is frantic.'; }
    if (/\bhow cool\b/.test(t)) { show(list.filter(e => e.kind === 'cool')); return 'Pick how cool: 1 is plain, 10 is everything at once.'; }
    if (/(check|how is|hows|how's|wrong with|need).*light|lighting (requirements?|check|tips|needs?)|what light(ing)? (do|should)/.test(t) || /^\s*what lighting\??\s*$/.test(t)) return lighting();
    const fast = QUICK.find(q => new RegExp('(make|do|one.?click|quick).*\\b' + q[0].toLowerCase() + '\\b').test(t) && !/post|title|caption|tag|tip/.test(t)); if (fast) return quick(fast);
    if (/(what|which|show|list|kind of|type of|options).*light|light(ing)? (styles?|options|looks?|presets?)|^\s*lighting\??\s*$/.test(t)) { show(list.filter(e => e.kind === 'light')); return (names('light').length - 1) + ' lighting looks. Pick one, or check what your footage needs.'; }
    // a named style said in ordinary words
    const named = list.filter(e => e.kind !== 'do' && e.kind !== 'speed' && e.kind !== 'cool').sort((a, b) => b.name.length - a.name.length).find(e => new RegExp('\\b' + e.name.toLowerCase() + '\\b').test(t) && (e.kind === 'subs' ? /sub|caption|words|text/.test(t) : e.kind === 'cuts' ? /cut|transition|edit/.test(t) : e.kind === 'light' ? /light|lit/.test(t) : /vibe|style|look|feel/.test(t)));
    if (named) return named.run();
    if (/(what|which|show|list|kind of|type of|options|choose|pick).*(subtitle|caption)|(subtitle|caption)s? (styles?|options|kinds?)|^\s*(add )?(subtitles|captions)\??\s*$/.test(t)) { show(list.filter(e => e.kind === 'subs')); return names('subs').length + ' subtitle styles. Pick one, or tell me a mood.'; }
    if (/(what|which|show|list|kind of|type of|options).*(cuts|transitions)|(cut|transition) (styles?|options|kinds?)/.test(t)) { show(list.filter(e => e.kind === 'cuts')); return names('cuts').length + ' ways to cut it. Pick one.'; }
    if (/(what|which|show|list).*(vibes?|styles?|looks?)|\bvibes?\b\??$/.test(t)) { show(list.filter(e => e.kind === 'vibe')); return names('vibe').length + ' vibes, each sets colour, subtitles, cuts and effects together.'; }
    if (/what (can|kind|sort)[^?]*(do|make|stuff|things)|what have you got|show me everything/.test(t)) { show([...some('vibe', 4), ...some('subs', 3), ...some('cuts', 3), ...some('do', 6)]); return 'I have ' + list.length + ' things ready. Here is a handful. Type / and a few letters to find any of them.'; }
    return null;
  }
  return { answer, find, list };
};
