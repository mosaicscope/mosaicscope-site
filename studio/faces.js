/* Faces for MosaicScope Studio: 360 ready people and 20 movie stars, the face shaper, and characters that can be saved and used again.

   A face is a recipe: numbers for the shape, a set of teeth, parts, clothes and a voice. The 360 are worked out
   from their number, so the same number always gives the same person. None of them is a real one. */
window.StudioFaces = function (api) {
  'use strict';
  const { state, FP } = api, H = FP.HEADS, BASE = H.BASE, $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, three = () => window.ThreeKit.THREE;
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
  const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(mix(v, q[i], t)).toString(16).padStart(2, '0')).join(''); };
  const OUTLINE = ['width', 'skull', 'long', 'foreTall', 'foreOut', 'cheeks', 'cheekHigh', 'jaw', 'jawLow', 'chin', 'chinWide', 'chinOut'];
  const FORM = H.FORM;

  /* ---------------------------------------------------------------- THE 360 WORKED-OUT PEOPLE */
  const SKIN = ['#f2cdb4', '#eab99a', '#e0ab8c', '#d9a184', '#c98f6e', '#b87a58', '#a86f4d', '#8d5a3e', '#7d4f36', '#5f3a28', '#4a2c1e'], EYES = ['#5b3a24', '#4a2f1c', '#3a2415', '#6a4a2c', '#8a6a2a', '#4a6f94', '#5f86a8', '#5a7d4c', '#6f8796', '#3f7a68'];
  const DARK = ['#120c0a', '#1c1310', '#2b1d14', '#3b2a20'], LIGHT = ['#4a2f1f', '#6b4226', '#8a5a2b', '#a33d1e', '#c8602a', '#c9a35a', '#d8b36a'], WILD = ['#c2185b', '#2a7de1', '#1fb88a', '#8a3fd1', '#f0c419', '#e8482f', '#f2f2f2', '#ff7ab8'], CLOTH = ['#b8465a', '#3a5a8c', '#38724f', '#e0a92e', '#6b3fa0', '#d8792a', '#24262a', '#e8e4da', '#2a8f9a', '#8c2f39', '#7a8a3a', '#d77a9a'];
  const FIRST = 'Ada Aki Alba Amara Anouk Asha Aya Bea Bibi Bo Cam Cleo Coco Dina Dot Edie Eli Elio Ember Esme Etta Fay Fern Finn Flo Gia Gus Hana Hugo Ida Imani Ines Io Iris Ivo Jae Jada Joss Juno Kai Kaya Kit Koa Lale Lars Leo Lior Lola Lux Mabel Mae Malik Mara Milo Mina Moss Nadia Nell Nia Nico Noor Ode Olga Omar Opal Otis Otto Pax Pearl Pia Quinn Ravi Rae Remy Rio Roma Rosa Rufus Sage Sami Sasha Selma Shay Sol Sunny Suki Tariq Tess Theo Tomo Uma Vada Vera Vik Wren Xan Yara Yuki Yusuf Zadie Zane Zeb Zola Zuri Abel Agnes Basil Clem Dara Enzo Faye Goran Hedda Idris Jules Klaus Lena Marlo Nils Petra'.split(' ');
  const SY = [['Bra', 'Gru', 'Kra', 'Zor', 'Mog', 'Thra', 'Ulg', 'Vex', 'Snar', 'Dro'], ['El', 'Sy', 'Lua', 'Fae', 'Ili', 'Nim', 'Aru', 'Cala', 'Thia', 'Wyn'], ['Zi', 'Qua', 'Xe', 'Plo', 'Bli', 'Oo', 'Vree', 'Nu', 'Kyl', 'Ta']], EN = [['gash', 'dor', 'nak', 'zul', 'bog', 'mog', 'tusk', 'rok', 'dak'], ['riel', 'wen', 'dris', 'nor', 'lith', 'mira', 'sil', 'thas', 'belle'], ['norp', 'tz', 'lon', 'blip', 'vox', 'zar', 'koo', 'dex', 'mip']];
  // [name, bias on the shape, how far people differ, what they wear and grow]
  const GROUPS = [
    ['Women', { jaw: -0.35, chin: -0.15, brow: -0.5, noseWide: -0.15, lips: 0.2, neck: -0.45, eyeSize: 0.15, cheekHigh: 0.25 }, 0.75, { hair: ['Long', 'Waves', 'Bob', 'Curly', 'Afro', 'Ponytail', 'Bun', 'Braids', 'Pixie', 'Dreads', 'Puffs'], eyes: ['Lashes', 'Natural', 'Lashes'], body: 'Woman', voice: ['Woman'] }],
    ['Men', { jaw: 0.3, chin: 0.2, brow: 0.35, neck: 0.4, stubble: 0.3 }, 0.75, { hair: ['Short', 'Messy', 'Buzz', 'Curly', 'Afro', 'Slick', 'Undercut', 'Pompadour', 'Balding', 'Dreads', 'Spiky', ''], beard: ['', '', '', 'Full', 'Goatee', 'Short beard', 'Van Dyke', 'Sideburns', 'Mutton chops', 'Chin curtain', 'Soul patch'], tash: 0.14, body: 'Man', voice: ['Man', 'Newsreader'] }],
    ['Kids', { width: 0.2, jaw: -0.6, chin: -0.7, cheeks: 0.65, brow: -0.8, noseLong: -0.7, noseUp: 0.5, lips: 0.1, mouthWide: -0.25, neck: -0.9, skull: 0.45, eyeSize: 0.55, foreTall: 0.3 }, 0.4, { hair: ['Messy', 'Bowl', 'Bob', 'Pigtails', 'Curly', 'Puffs', 'Short', 'Space buns', 'Braids', 'Afro'], teeth: ['One missing', 'Gap', 'Natural', 'Big front', 'Braces'], freckles: 0.4, body: 'Child', voice: ['Child'] }],
    ['Grandparents', { age: 0.95, bags: 0.6, cheeks: -0.4, noseLong: 0.4, noseWide: 0.25, lips: -0.45, chin: 0.15, jawLow: 0.3 }, 0.7, { hair: ['Balding', 'Short', 'Bun', 'Curly', 'Bob', 'Slick', 'Waves', ''], grey: true, beard: ['', '', '', 'Full', 'Wizard', 'Short beard', 'Mutton chops'], glasses: 0.45, teeth: ['Worn', 'Natural', 'Gold tooth', 'One missing'], body: 'Elder', voice: ['Elder'] }],
    ['Strong', { jaw: 0.9, chin: 0.6, chinWide: 0.6, brow: 0.7, neck: 1.1, width: 0.1, cheekHigh: 0.4, mouthWide: 0.2 }, 0.6, { hair: ['Buzz', 'Short', 'Mohawk', 'Undercut', 'Ponytail', 'Braids', 'Dreads', ''], beard: ['', '', 'Full', 'Short beard', 'Braided beard'], body: 'Hero', voice: ['Hero', 'Giant'] }],
    ['Soft and round', { width: 0.65, cheeks: 0.9, jaw: 0.35, neck: 0.8, lips: 0.25, chinOut: -0.2 }, 0.6, { hair: ['Curly', 'Afro', 'Bob', 'Short', 'Bun', 'Messy', 'Waves', 'Balding'], beard: ['', '', 'Full', 'Goatee', 'Chin curtain'], tash: 0.15, body: 'Heavy', voice: ['Giant', 'Woman', 'Man'] }],
    ['Elegant', { long: 0.4, cheekHigh: 0.9, cheeks: -0.45, jaw: -0.1, noseLong: 0.25, noseBridge: -0.4, eyeTilt: 0.5, neck: -0.2, chinOut: 0.2 }, 0.65, { hair: ['Slick', 'Bun', 'Pixie', 'Waves', 'Pompadour', 'Long', 'Buzz'], tash: 0.18, glasses: 0.15, extra: [['earring', 0.45], ['neck', 0.35]], body: 'Man', dress: ['Jacket', 'Long sleeves'], voice: ['Woman', 'Newsreader', 'Opera'] }],
    ['Punks', { cheekHigh: 0.3, jaw: 0.1 }, 0.9, { hair: ['Mohawk', 'Spiky', 'Undercut', 'Space buns', 'Dreads', 'Buzz', 'Pigtails', 'Messy'], wild: true, extra: [['face', 0.75], ['earring', 0.6]], teeth: ['Gold tooth', 'Fangs', 'Gap', 'Natural'], body: 'Man', dress: ['Vest', 'Jacket', 'Hoodie'], voice: ['Man', 'Woman', 'Witch'] }],
    ['Elves and fairies', { long: 0.35, chin: 0.35, jaw: -0.7, cheekHigh: 1, eyeTilt: 0.9, eyeSize: 0.35, noseUp: 0.4, noseBridge: -0.5, noseWide: -0.4, chinWide: -0.6 }, 0.65, { ears: 'Elf', names: 1, hair: ['Long', 'Waves', 'Braids', 'Ponytail', 'Pixie', 'Slick'], pale: true, eyeWild: true, beard: ['', '', '', '', 'Braided beard'], extra: [['hat', 0.25, ['Flower crown', 'Tiara', 'Crown']]], body: 'Woman', voice: ['Woman', 'Ghost', 'Whisper'] }],
    ['Monsters', { brow: 1.1, jaw: 0.9, chinOut: 0.7, noseWide: 0.8, width: 0.3, mouthWide: 0.7, eyeDeep: 0.6, neck: 0.8, overbite: -0.7 }, 1, { ears: 'Elf', names: 0, tint: ['#7fa05a', '#8a9a6a', '#7a8fae', '#a8675a', '#8d7aa8', '#6f8a7a', '#b09a5a', '#8a8f94'], hair: ['', '', 'Mohawk', 'Spiky', 'Dreads', 'Balding'], beard: ['', '', 'Braided beard', 'Chin curtain'], teeth: ['Fangs', 'Pointed', 'Pointed', 'One missing'], eyeWild: true, extra: [['hat', 0.3, ['Horns', 'Viking', 'Antlers']], ['face', 0.2, ['Nose ring', 'Septum ring']]], body: 'Heavy', voice: ['Monster', 'Giant'] }],
    ['Aliens', { skull: 1, foreTall: 0.7, jaw: -1, chin: -0.4, noseLong: -0.8, noseWide: -0.7, lips: -0.6, mouthWide: -0.3, eyeSize: 0.8, eyeWide: 0.6, brow: -0.8, neck: -1 }, 0.9, { ears: '', names: 2, brows: false, tint: ['#8fb58a', '#8aa7d8', '#b79ad8', '#d89ab0', '#7ac0b8', '#c8c06a', '#a8b0b8', '#e0926a'], hair: ['', '', '', '', 'Mohawk', 'Spiky'], wild: true, eyes: ['Dot', 'Cat', 'Glowing', 'Big', 'Natural'], eyeWild: true, teeth: ['Pointed', 'Natural', 'Gap'], body: 'Alien', voice: ['Alien', 'Robot', 'Chipmunk'] }],
    ['Cartoon', { noseLong: 0.7, noseBall: 1, mouthWide: 0.6, cheeks: 0.4, eyeSize: 0.6 }, 1.5, { hair: ['Mohawk', 'Spiky', 'Bowl', 'Afro', 'Puffs', 'Pompadour', 'Pigtails', 'Messy', ''], wild: 0.45, eyes: ['Big', 'Big', 'Natural', 'Sleepy'], glasses: 0.3, extra: [['hat', 0.35]], teeth: ['Big front', 'Gap', 'One missing', 'Braces', 'Natural'], tash: 0.18, body: 'Goofy', voice: ['Goofy', 'Chipmunk', 'Witch', 'Child'] }]
  ];
  /* ---------------------------------------------------------------- 20 MOVIE STARS */
  // Hand-made, realistic screen types. All invented: none copies a real person
  // [name, type, head shape, skin, eyes, lashes, hair, other parts, skin life, body, clothes, voice]
  const STARS = [
    ['Cole Brannigan', 'Action lead', { jaw: 0.75, chin: 0.45, chinWide: 0.5, cheekHigh: 0.55, cheeks: -0.3, brow: 0.45, cleft: 0.5, neck: 0.6 }, '#d9a184', '#4a6f94', 0, ['Short', '#2b1d14'], [], { stubble: 0.55, age: 0.2 }, 'Hero', ['Jacket', 'Jeans', '#24262a'], 'Hero'],
    ['Vivienne Larkspur', 'Golden age siren', { jaw: -0.4, cheekHigh: 0.7, lips: 0.5, eyeSize: 0.3, noseWide: -0.3, chin: -0.1, neck: -0.4 }, '#f2cdb4', '#5f86a8', 1, ['Waves', '#d8b36a'], [['earring']], { moles: 0.5 }, 'Woman', ['Long sleeves', 'Long skirt', '#8c2f39'], 'Woman'],
    ['Julian Ashcombe', 'Charming rogue', { long: 0.3, jaw: 0.1, chin: 0.2, cheekHigh: 0.5, mouthWide: 0.3, mouthTilt: 0.6, noseLong: 0.2 }, '#e0ab8c', '#6a4a2c', 0, ['Slick', '#3b2a20'], [], { stubble: 0.25 }, 'Man', ['Jacket', 'Jeans', '#3a5a8c'], 'Man'],
    ['Imara Solenne', 'Commanding lead', { cheekHigh: 0.9, jaw: -0.2, lips: 0.7, noseWide: 0.35, long: 0.15, neck: -0.2 }, '#5f3a28', '#3a2415', 1, ['Buzz', '#120c0a'], [['earring']], {}, 'Woman', ['Long sleeves', 'Jeans', '#e0a92e'], 'Woman'],
    ['Silas Thorne', 'Brooding antihero', { long: 0.4, cheeks: -0.6, cheekHigh: 0.8, brow: 0.6, eyeDeep: 0.4, jaw: 0.3 }, '#eab99a', '#6f8796', 0, ['Messy', '#1c1310'], [], { stubble: 0.7, age: 0.25, bags: 0.3 }, 'Man', ['Hoodie', 'Jeans', '#24262a'], 'Man'],
    ['Mei Harlowe', 'Martial arts star', { jaw: -0.45, cheekHigh: 0.6, chin: 0.1, eyeTilt: 0.5, noseBridge: -0.2, neck: -0.3 }, '#e0ab8c', '#3a2415', 1, ['Ponytail', '#120c0a'], [], {}, 'Woman', ['Vest', 'Joggers', '#38724f'], 'Woman'],
    ['Augustus Penrose', 'Elder statesman', { long: 0.3, noseLong: 0.45, brow: 0.3, lips: -0.3, jaw: 0.2 }, '#eab99a', '#5f86a8', 0, ['Short', '#d8d4cc'], [['beard', 'Short beard', '#d8d4cc']], { age: 0.85, bags: 0.45 }, 'Elder', ['Jacket', 'Jeans', '#5a5048'], 'Elder'],
    ['Dolores Quill', 'Grande dame', { cheekHigh: 0.6, noseLong: 0.3, chin: 0.15, lips: -0.2, jaw: -0.2 }, '#f2cdb4', '#5a7d4c', 1, ['Bun', '#b8b4ac'], [['glasses', 'Round', '#c9a35a'], ['earring']], { age: 0.8, bags: 0.3 }, 'Elder', ['Long sleeves', 'Long skirt', '#6b3fa0'], 'Elder'],
    ['Rafael Montevar', 'Romantic lead', { jaw: 0.4, chin: 0.25, cheekHigh: 0.6, lips: 0.2, eyeSize: 0.1, noseBridge: 0.2 }, '#b87a58', '#4a2f1c', 0, ['Waves', '#1c1310'], [], { stubble: 0.35 }, 'Man', ['Long sleeves', 'Jeans', '#e8e4da'], 'Man'],
    ['Freya Kincaid', 'Fiery heroine', { jaw: -0.2, cheekHigh: 0.5, noseUp: 0.3, eyeSize: 0.35, chin: 0.15, lips: 0.25 }, '#f2cdb4', '#3f7a68', 1, ['Curly', '#a33d1e'], [], { freckles: 0.75 }, 'Woman', ['Jacket', 'Jeans', '#7a8a3a'], 'Woman'],
    ['Tobias Wren', 'Awkward genius', { long: 0.45, jaw: -0.5, chin: -0.2, noseLong: 0.35, width: -0.35, neck: -0.3 }, '#f2cdb4', '#6f8796', 0, ['Curly', '#6b4226'], [['glasses', 'Square', '#20242b']], { freckles: 0.3 }, 'Man', ['Long sleeves', 'Jeans', '#2a8f9a'], 'Man'],
    ['Priya Sundaram', 'Secret agent', { cheekHigh: 0.7, jaw: -0.3, eyeSize: 0.3, noseBridge: 0.15, lips: 0.35, eyeTilt: 0.25 }, '#a86f4d', '#4a2f1c', 1, ['Bob', '#120c0a'], [['earring']], {}, 'Woman', ['Jacket', 'Jeans', '#24262a'], 'Newsreader'],
    ['Bruno Kastellan', 'Heavy villain', { width: 0.45, jaw: 0.9, brow: 0.8, noseWide: 0.55, neck: 1, eyeDeep: 0.4, lips: -0.25 }, '#d9a184', '#5b3a24', 0, ['', ''], [['beard', 'Goatee', '#2b1d14']], { age: 0.45, stubble: 0.4 }, 'Heavy', ['Jacket', 'Jeans', '#24262a'], 'Giant'],
    ['Odette Marchand', 'Ice queen', { long: 0.35, cheekHigh: 1, cheeks: -0.5, noseWide: -0.4, chin: 0.25, eyeTilt: 0.4 }, '#f2cdb4', '#6f8796', 1, ['Pixie', '#e8e6e0'], [['earring']], {}, 'Woman', ['Long sleeves', 'Long skirt', '#e8e4da'], 'Woman'],
    ['Kwame Delacourt', 'Comic lead', { mouthWide: 0.75, mouthTilt: 0.7, cheeks: 0.4, noseWide: 0.4, lips: 0.45, eyeSize: 0.25 }, '#7d4f36', '#3a2415', 0, ['Afro', '#120c0a'], [], { stubble: 0.2 }, 'Man', ['T-shirt', 'Jeans', '#d8792a'], 'Man'],
    ['Jonah Pike', 'Frontier drifter', { long: 0.35, jaw: 0.5, cheeks: -0.55, cheekHigh: 0.7, brow: 0.5, noseHump: 0.3 }, '#c98f6e', '#5f86a8', 0, ['Short', '#8a5a2b'], [['hat', 'Fedora', '#5a5048'], ['beard', 'Short beard', '#6b4226']], { age: 0.45, stubble: 0.6 }, 'Man', ['Vest', 'Jeans', '#7a4a2a'], 'Man'],
    ['Hana Mizuki', 'Indie darling', { width: 0.15, jaw: -0.55, cheeks: 0.25, noseLong: -0.25, eyeSize: 0.45, chin: -0.25 }, '#eab99a', '#3a2415', 1, ['Long', '#1c1310'], [], {}, 'Woman', ['Hoodie', 'Jeans', '#d77a9a'], 'Woman'],
    ['Dex Harlan', 'Space pilot', { jaw: 0.45, chin: 0.35, chinOut: 0.2, cheekHigh: 0.45, noseLong: 0.1, neck: 0.4 }, '#c98f6e', '#5a7d4c', 0, ['Undercut', '#4a2f1f'], [], { stubble: 0.3 }, 'Hero', ['Jacket', 'Joggers', '#38724f'], 'Hero'],
    ['Marisol Vega', 'Dance film star', { cheekHigh: 0.55, lips: 0.55, eyeSize: 0.3, jaw: -0.3, mouthWide: 0.25 }, '#b87a58', '#6a4a2c', 1, ['Braids', '#2b1d14'], [['earring']], {}, 'Woman', ['Vest', 'Joggers', '#b8465a'], 'Woman'],
    ['Winston Hale', 'Faithful butler', { long: 0.55, noseLong: 0.6, width: -0.3, lips: -0.45, chin: 0.2, brow: -0.1 }, '#eab99a', '#6f8796', 0, ['Balding', '#8d8d8d'], [['glasses', 'Monocle', '#c9a35a']], { age: 0.7, bags: 0.35 }, 'Elder', ['Jacket', 'Jeans', '#20242b'], 'Newsreader']
  ];
  const PER = 30, BASE_COUNT = GROUPS.length * PER, COUNT = BASE_COUNT + STARS.length, made = new Map();
  function star(n) {
    const [name, type, shape, skin, eye, lashes, hair, extra, life, kind, clothes, voice] = STARS[n - BASE_COUNT], grey = life.age > 0.6, hairTone = hair[1] || '#2b1d14';
    const head = { ...BASE, ...Object.fromEntries(FORM.map(k => [k, 0])), ...shape };
    // Kept gentle: strong cheek and jaw numbers turn a real-looking face lumpy
    Object.entries({ cheekHigh: 0.35, jaw: 0.6, cheeks: (shape.cheeks || 0) < 0 ? 0.15 : 0.5 }).forEach(([k, q]) => { if (head[k]) head[k] = +(head[k] * q).toFixed(2); });
    Object.assign(head, { skin, lip: blend(skin, lashes ? '#a8303f' : '#8d3238', lashes ? 0.55 : 0.34), uneven: 0.2, blush: lashes ? 0.45 : 0.25, freckles: 0, moles: 0, age: 0.08, bags: 0, stubble: 0, fuzz: 0.25, seed: n + 1, teeth: 'Natural', toothSize: 0, toothGap: 0, crooked: 0.05, toothShade: grey ? 0.35 : 0.08, overbite: 0 }, life);
    const parts = [['eyes', lashes ? 'Lashes' : 'Natural', eye], ['brows', lashes ? 'Thin' : 'Natural', grey ? '#b8b4ac' : blend(hairTone, '#2b1d14', 0.5)], ['ears', 'Natural', '', 1]];
    if (hair[0]) parts.push(['hair', hair[0], hairTone, 1]);
    extra.forEach(([t, s, col]) => parts.push([t, s || FP.stylesOf(t)[0], col || (t === 'earring' ? '#e0c068' : '#20242b')]));
    const body = { ...FP.BODY.BASE, ...FP.BODY.FOR[kind] };
    body.top = clothes[0]; body.bottom = clothes[1]; body.shoes = 'Boots'; body.topColor = clothes[2]; body.bottomColor = '#24262a'; body.shoeColor = '#24262a';
    return { n, name, type, group: 'Movie stars', head, parts, body, voice, pitch: 1 };
  }
  function recipe(n) {
    if (made.has(n)) return made.get(n);
    if (n >= BASE_COUNT) { const s = star(n); made.set(n, s); return s; }
    const g = Math.floor(n / PER), [group, bias, amp, o] = GROUPS[g]; let c = 0;
    const r = () => hash(n + 1, ++c), pick = (l) => l[Math.floor(r() * l.length) % l.length], head = { ...BASE, ...Object.fromEntries(FORM.map(k => [k, 0])) };
    FORM.forEach(k => { const a = r() + r() - 1; head[k] = +clamp((bias[k] || 0) + a * amp, -1.6, 1.6).toFixed(2); });
    head.neck = +clamp((bias.neck || 0) + (r() - 0.5) * 0.4, -1.2, 1.3).toFixed(2);
    // Skin goes evenly from pale to dark through each group
    const tone = o.tint ? 0 : ((n * 7) % PER) / PER * (o.pale ? 0.85 : 1), si = tone * (SKIN.length - 1);
    head.skin = o.tint ? blend(pick(o.tint), '#ffffff', r() * 0.18) : blend(SKIN[Math.floor(si)], SKIN[Math.min(SKIN.length - 1, Math.floor(si) + 1)], si % 1);
    head.lip = blend(head.skin, o.tint ? '#5a3038' : pick(['#9c3a44', '#a8505a', '#8d3238', '#b0405a']), o.tint ? 0.35 : 0.42 + r() * 0.2);
    head.uneven = +(r() * 0.55).toFixed(2); head.blush = +(0.2 + r() * 0.6).toFixed(2);
    head.freckles = r() < (o.freckles || 0.16) && tone < 0.55 ? +(0.4 + r() * 0.6).toFixed(2) : 0; head.moles = r() < 0.3 ? +(r() * 0.6).toFixed(2) : 0;
    head.age = bias.age ? +(0.7 + r() * 0.3).toFixed(2) : g === 2 ? 0 : +Math.max(0, r() * 0.7 - 0.3).toFixed(2); head.bags = +Math.max(0, (bias.bags || 0) + r() * 0.5 - 0.3).toFixed(2);
    head.stubble = bias.stubble ? +(r() * 0.8).toFixed(2) : 0; head.fuzz = +(0.2 + r() * 0.4).toFixed(2);
    // Teeth of their own
    Object.assign(head, { seed: n + 1, teeth: r() < 0.45 && !o.teeth ? 'Natural' : pick(o.teeth || H.TEETH), toothSize: +((r() + r() - 1) * 1.1).toFixed(2), toothGap: +(r() * r() * 0.8).toFixed(2), crooked: +(r() * r() * 0.9).toFixed(2), toothShade: +clamp(r() * 0.6 + (bias.age ? 0.3 : 0), 0, 1).toFixed(2), overbite: +clamp((bias.overbite || 0) + (r() - 0.4) * 0.8, -1, 1).toFixed(2) });
    const wild = o.wild === true || r() < (o.wild || 0), hair = wild ? pick(WILD) : o.grey ? pick(['#d8d4cc', '#b8b4ac', '#8d8d8d', '#e8e6e0']) : r() < tone * 1.3 ? pick(DARK) : pick(LIGHT), brow = wild ? pick([hair, '#2b1d14']) : hair;
    const parts = [['eyes', pick(o.eyes || ['Natural', 'Natural', 'Natural', 'Sleepy', 'Lashes']), o.eyeWild && r() < 0.7 ? pick(['#c9a227', '#3f9a68', '#b01c1c', '#8a3fd1', '#35c4e8', '#e87a1c']) : tone > 0.6 ? pick(EYES.slice(0, 4)) : pick(EYES)]], add = (t, s, col, sz) => parts.push([t, s, col, sz]);
    if (parts[0][1] === 'Dot') { parts[0][2] = pick(['#07090c', '#140a18', '#0a1410']); parts[0][3] = 1.9 + r() * 0.8; }
    if (o.brows !== false) add('brows', pick(g === 0 || g === 2 || g === 8 ? ['Thin', 'Thin', 'Natural'] : ['Natural', 'Bushy', 'Natural', 'Thin']), brow);
    if (o.ears !== '') add('ears', o.ears || 'Natural', '', +(0.85 + r() * 0.35 + (g === 11 ? r() * 0.5 : 0)).toFixed(2));
    const hs = pick(o.hair); if (hs) add('hair', hs, hair, +(0.8 + r() * 0.4).toFixed(2));
    const bs = o.beard ? pick(o.beard) : ''; if (bs) add('beard', bs, brow, +(0.8 + r() * 0.35).toFixed(2));
    if (r() < (o.tash || 0)) add('tash', pick(FP.stylesOf('tash')), brow);
    if (r() < (o.glasses || 0.08)) add('glasses', pick(g === 3 ? ['Round', 'Square', 'Monocle'] : FP.stylesOf('glasses')), pick(['#20242b', '#8c2f39', '#c9a35a', '#2a5a8c']));
    (o.extra || []).forEach(([t, p, l]) => { if (r() < p) add(t, pick(l || FP.stylesOf(t).filter(s => !['Pipe', 'Tears', 'Tie', 'Medal', 'Halo', 'Clown nose'].includes(s)))); });
    if (g < 6 && r() < 0.1) add('hat', pick(['Cap', 'Beanie', 'Fedora', 'Beret', 'Headband', 'Bucket', 'Bandana', 'Headphones']));
    // Clothes and a voice near that kind of person, never quite the same
    const body = { ...FP.BODY.BASE, ...FP.BODY.FOR[o.body] }; ['tall', 'build', 'shoulders', 'hips'].forEach(k => { body[k] = +clamp(body[k] + (r() + r() - 1) * 0.5, -1.7, 1.5).toFixed(2); });
    if (g !== 4 && g !== 10) { body.top = pick(o.dress || ['T-shirt', 'Long sleeves', 'Hoodie', 'Vest', 'Jacket']); body.bottom = pick(g === 2 ? ['Shorts', 'Jeans', 'Joggers'] : g === 0 || g === 8 ? ['Jeans', 'Skirt', 'Long skirt', 'Joggers'] : ['Jeans', 'Joggers', 'Shorts', 'Jeans']); body.shoes = pick(['Trainers', 'Boots', 'Trainers']); }
    body.topColor = pick(CLOTH); body.bottomColor = g === 4 || g === 10 ? body.topColor : pick(['#2b3850', '#24262a', '#5a5048', '#6f6a5a', '#3a4a3a']); body.shoeColor = pick(['#e8e8ea', '#24262a', '#7a4a2a', '#b01c2c']);
    const name = o.names === undefined ? FIRST[(n * 37 + g) % FIRST.length] + ' ' + 'ABCDEFGHKLMNPRSTVWYZ'[Math.floor(r() * 20)] + '.' : (() => { const a = n % PER; return SY[o.names][a % 10] + EN[o.names][(a * 4 + Math.floor(a / 10)) % 9]; })();
    const f = { n, name, group, head, parts, body, voice: pick(o.voice), pitch: 0.86 + r() * 0.3 };
    made.set(n, f);
    return f;
  }
  // Turns the head that is there into this person. Its place, its motion and its lines stay
  function wear(e, f) {
    e.head = { ...f.head };
    e.parts = { frame: e.parts && e.parts.frame, items: f.parts.map(a => FP.fresh(...a)) };
    FP.placeEyes(e);
    delete e.shape;
    // A child's face means a child, whatever body it is given: nothing may wound them
    e.kid = f.group === GROUPS[2][0];
    if (e.body) e.body = { ...f.body };
    e.dress = f.body;
    const p = api.voicePreset(f.voice);
    e.vox = { src: 'synth', preset: f.voice, p: { ...p.p, pitch: Math.round((p.p.pitch || 115) * f.pitch) }, fx: { ...p.fx } };
    e.name = f.name; e.partsFor = null;
    unique(e);
    state.obj3DDirty = true;
  }
  function unique(e) { const b = e.name; let n = 1; while (state.objs3D.some(q => q !== e && q.name === e.name)) e.name = b + ' ' + (++n); }
  const cast = (f, e) => { if (e) { wear(e, f); return e; } return FP.addHead('Woman', q => wear(q, f)); };

  /* ---------------------------------------------------------------- SHAPING */
  const target = () => { const e = FP.target(); return e && e.head ? e : null; };
  const SHAPES = {
    Oval: { long: 0.2, cheekHigh: 0.2, jaw: -0.2 }, Round: { width: 0.6, long: -0.5, cheeks: 0.8, jaw: 0.1, chin: -0.5, chinWide: 0.3 }, Square: { jaw: 1.1, chinWide: 0.9, width: 0.2, jawLow: 0.5 }, Heart: { width: 0.25, foreTall: 0.5, cheekHigh: 0.7, jaw: -1, chinWide: -0.9, chin: 0.2 }, Diamond: { cheekHigh: 1.3, jaw: -0.6, chinWide: -0.6, foreTall: 0.2, width: -0.1 }, Long: { long: 1.1, chin: 0.6, width: -0.4, foreTall: 0.5 }, Triangle: { jaw: 1.3, cheeks: 0.6, foreTall: -0.6, width: -0.2, jawLow: 0.6 },
    Chiselled: { jaw: 0.8, cheekHigh: 1.1, cheeks: -0.8, chin: 0.5, chinOut: 0.5, brow: 0.6, cleft: 0.9 }, Baby: { cheeks: 1, foreTall: 0.8, jaw: -0.7, chin: -0.9, eyeSize: 0.8, noseLong: -0.8, noseUp: 0.6, brow: -0.9 }, Doll: { eyeSize: 1, eyeWide: 0.3, noseWide: -0.8, noseLong: -0.5, lips: 0.8, mouthWide: -0.6, jaw: -0.8, chin: -0.3, cheekHigh: 0.5 }, Elf: { eyeTilt: 1, cheekHigh: 1.2, jaw: -0.8, chinWide: -0.9, chin: 0.5, noseUp: 0.6, noseBridge: -0.6, noseWide: -0.5 }, Fox: { eyeTilt: 1.4, noseLong: 0.5, noseWide: -0.8, chin: 0.2, chinWide: -1, jaw: -0.9, cheekHigh: 0.8, mouthTilt: 0.8 },
    Caveman: { brow: 1.5, foreOut: -1.2, foreTall: -0.6, jaw: 1.1, chinOut: 0.4, noseWide: 1.2, nostrils: 0.8, eyeDeep: 1 }, Ogre: { jaw: 1.5, chinOut: 1.2, brow: 1.2, noseWide: 1.4, noseBall: 1, neck: 1.4, mouthWide: 1, eyeSize: -0.6, foreTall: -0.7 }, Witch: { noseLong: 1.4, noseHump: 1.4, chin: 1.2, chinOut: 1, chinWide: -0.8, cheeks: -1, cheekHigh: 0.9, noseUp: -0.8 }, Egghead: { skull: 1.3, foreTall: 1.2, foreOut: 0.9, jaw: -1, chin: -0.4, neck: -0.8 }, 'Big nose': { noseLong: 1.6, noseWide: 1.3, noseBall: 1.4, noseHump: 0.7 }, 'Big grin': { mouthWide: 1.5, lips: 0.5, mouthTilt: 1, cheeks: 0.6 }
  };
  const change = (fn) => { const e = target(); if (!e) return; fn(e.head, e); FP.done(); };
  const put = (h, k, v) => { h[k] = +clamp(v, -2, 2).toFixed(2); };
  const outline = (name) => change(h => { const s = SHAPES[name]; if (Object.keys(s).every(k => OUTLINE.includes(k))) OUTLINE.forEach(k => { h[k] = 0; }); else FORM.forEach(k => { h[k] = 0; }); Object.entries(s).forEach(([k, v]) => put(h, k, v)); });
  const scale = (q) => change(h => FORM.forEach(k => put(h, k, (h[k] || 0) * q)));
  const wobble = () => change(h => FORM.forEach(k => put(h, k, (h[k] || 0) + (Math.random() + Math.random() - 1) * 0.45)));
  // Between two faces: every number, colour and part finds its place in the middle
  function mixed(a, b, t) {
    const head = {}, pb = Object.fromEntries(b.parts.map(p => [p[0], p]));
    Object.keys({ ...a.head, ...b.head }).forEach(k => { const x = a.head[k] === undefined ? BASE[k] : a.head[k], y = b.head[k] === undefined ? BASE[k] : b.head[k]; head[k] = typeof x === 'number' && k !== 'seed' ? +mix(x, y, t).toFixed(3) : /^#/.test(x) && /^#/.test(y) ? blend(x, y, t) : t < 0.5 ? x : y; });
    const main = t < 0.5 ? a : b;
    return { ...main, head, parts: main.parts.map(p => { const o = t < 0.5 ? pb[p[0]] : a.parts.find(q => q[0] === p[0]); return o && p[2] && o[2] ? [p[0], p[1], blend(p[2], o[2], t < 0.5 ? t : 1 - t), p[3]] : p; }) };
  }

  /* Pulling the face itself. Each dot belongs to one feature; every direction it can go has a number of its own.
     While it moves, the skin slides between surfaces worked out when the drag began; the real one is made at the end. */
  const L0 = (h) => { const w = 1 + h.width * 0.14, nl = 1 + h.noseLong * 0.28, nw = 1 + h.noseWide * 0.3; return { w, tipY: -0.31 - 0.1 * (nl - 1) + h.noseUp * 0.07, tipZ: 0.98 + 0.13 * nl, nw, W: 0.285 * (1 + 0.24 * h.mouthWide) }; };
  const DOTS = [
    ['Top of the head', () => [0, 1.2, -0.1], { y: ['skull', 0.13] }], ['Forehead', () => [0, 0.7, 0.75], { y: ['foreTall', 0.07], z: ['foreOut', 0.09] }], ['Side of the head', q => [0.8 * q.w, 0.4, 0], { x: ['width', 0.11], y: ['skull', 0.1] }],
    ['Brow', () => [0.37, 0.27, 0.85], { y: ['browHigh', 0.05], z: ['brow', 0.03], x: ['brow', 0.05] }], ['Eye', (q, h) => [0.31 * q.w + 0.045 * (h.eyeWide || 0), 0.05 + 0.05 * (h.eyeHigh || 0), 0.75], { x: ['eyeWide', 0.045], y: ['eyeHigh', 0.05], z: ['eyeDeep', -0.05] }], ['Eye corner', (q, h) => [0.5 * q.w + 0.045 * (h.eyeWide || 0), 0.05 + 0.05 * (h.eyeHigh || 0) + 0.03 * (h.eyeTilt || 0), 0.6], { x: ['eyeSize', 0.05], y: ['eyeTilt', 0.04] }],
    ['Cheekbone', q => [0.56 * q.w, -0.15, 0.6], { x: ['cheekHigh', 0.05], z: ['cheekHigh', 0.05] }], ['Cheek', q => [0.5 * q.w, -0.5, 0.55], { x: ['cheeks', 0.09], z: ['cheeks', 0.09] }],
    ['Bridge of the nose', () => [0, 0, 0.95], { x: ['noseBridge', 0.05], y: ['noseHump', 0.06], z: ['noseHump', 0.06] }], ['Tip of the nose', q => [0, q.tipY, q.tipZ + 0.1], { y: ['noseUp', 0.07], x: ['noseBall', 0.05], z: ['noseLong', 0.037] }], ['Nostril', q => [0.17 * q.nw, q.tipY - 0.04, q.tipZ - 0.1], { x: ['noseWide', 0.055], y: ['noseLong', -0.03], z: ['nostrils', 0.04] }],
    ['Corner of the mouth', q => [q.W, -0.7, 0.75], { x: ['mouthWide', 0.068], y: ['mouthTilt', 0.045] }], ['Upper lip', () => [0, -0.62, 0.9], { y: ['lipTop', 0.05], z: ['lips', 0.03] }], ['Lower lip', () => [0, -0.8, 0.9], { y: ['lipLow', -0.05], z: ['lips', 0.03] }], ['Under the nose', () => [0, -0.52, 0.9], { y: ['mouthHigh', 0.06] }],
    ['Jaw', q => [0.62 * q.w * (1 + (q.j || 0)), -0.75, 0.15], { x: ['jaw', 0.1], y: ['jawLow', -0.1] }], ['Side of the chin', () => [0.2, -1.1, 0.7], { x: ['chinWide', 0.09], y: ['cleft', 0.09] }], ['Chin', () => [0, -1.2, 0.75], { y: ['chin', -0.09], z: ['chinOut', 0.11], x: ['chinWide', 0.09] }], ['Neck', () => [0.45, -1.45, -0.1], { x: ['neck', 0.07] }]
  ];
  let on = false, drag = null, spots = [], hover = -1, dirty = null;
  function place(e) {
    const S = e.headRig.S, q = L0(e.head), A = e.headRig.geo.attributes.position.array; q.j = 0.12 * e.head.jaw;
    if (dirty !== S) { dirty = S; const all = []; DOTS.forEach(([, at], k) => { const p = at(q, e.head), sides = p[0] ? [1, -1] : [1]; sides.forEach(s => { let b = 0, best = 1e9; for (let i = 0; i < S.info.length; i++) { const d = (S.pos[i * 3] - p[0] * s) ** 2 + (S.pos[i * 3 + 1] - p[1]) ** 2 + (S.pos[i * 3 + 2] - p[2]) ** 2; if (d < best) { best = d; b = i; } } all.push({ k, s, i: b }); }); }); spots = all; }
    const T = three(), m = e.headRig.group.children[0], N = e.headRig.geo.attributes.normal, eye = api.camera().position, v = new T.Vector3(), n = new T.Vector3(), R = new T.Matrix3().getNormalMatrix(m.matrixWorld);
    spots.forEach(d => { v.fromArray(A, d.i * 3).applyMatrix4(m.matrixWorld); n.fromBufferAttribute(N, d.i).applyMatrix3(R); d.seen = n.dot(eye.clone().sub(v)) > 0; const s = api.toScreen(v); d.x = s.x; d.y = s.y; d.at = v.clone(); });
  }
  const nearest = (p, r) => { let b = -1; spots.forEach((d, i) => { const k = Math.hypot(d.x - p.x, d.y - p.y); if (d.seen && k < r) { r = k; b = i; } }); return b; };
  function down(p, ev) {
    const e = target(); if (!e) return false;
    place(e);
    const i = nearest(p, ev.pointerType === 'touch' ? 30 : 18); if (i < 0) return false;
    const T = three(), d = spots[i], h = { ...BASE, ...e.head }, ways = DOTS[d.k][2], base = H.surface(h), S = e.headRig.S, keys = [...new Set(Object.values(ways).map(w => w[0]))], to = {};
    keys.forEach(k => { const up = h[k] > 1.2 ? -0.5 : 0.5, q = H.surface({ ...h, [k]: h[k] + up }); for (let j = 0; j < q.length; j++) q[j] = (q[j] - base[j]) / up; to[k] = q; });
    drag = { e, d, i, h, ways, to, keys, start: S.pos.slice(), was: Object.fromEntries(keys.map(k => [k, h[k]])), inv: e.headRig.group.children[0].matrixWorld.clone().invert(), plane: new T.Plane().setFromNormalAndCoplanarPoint(api.camera().getWorldDirection(new T.Vector3()), d.at), from: null };
    drag.from = api.rayAt(p).ray.intersectPlane(drag.plane, new T.Vector3()).applyMatrix4(drag.inv);
    return true;
  }
  function move(p) {
    if (!drag) { const e = target(); if (!e) return false; place(e); const i = nearest(p, 18); if (i !== hover) { hover = i; api.redraw(); } return false; }
    const T = three(), g = drag, v = api.rayAt(p).ray.intersectPlane(g.plane, new T.Vector3()); if (!v) return true;
    v.applyMatrix4(g.inv).sub(g.from); v.x *= g.d.s;
    const now = { ...g.was }, dir = g.plane.normal.clone().transformDirection(g.inv);
    // Seen from the front a face cannot be pulled forward, and from the side it cannot be pulled wider
    Object.entries(g.ways).forEach(([a, [k, step]]) => { if (Math.abs(dir[a]) > 0.92) return; now[k] += v[a] / step; });
    g.keys.forEach(k => { now[k] = clamp(now[k], -2, 2); });
    const P = g.e.headRig.S.pos; P.set(g.start);
    g.keys.forEach(k => { const t = now[k] - g.was[k], D = g.to[k]; if (t) for (let j = 0; j < P.length; j++) P[j] += D[j] * t; });
    g.now = now;
    FP.slide(g.e, { ...g.h, ...now });
    FP.pose(g.e);
    state.obj3DDirty = true; api.render();
    return true;
  }
  function up() {
    if (!drag) return false;
    const g = drag; drag = null;
    if (g.now) { Object.entries(g.now).forEach(([k, v]) => put(g.e.head, k, v)); FP.done(); }
    return true;
  }
  function draw(x) {
    const e = target(); if (!on || !e || !e.headRig) return;
    place(e);
    const show = drag ? drag.i : hover;
    spots.forEach((d, i) => { if (!d.seen) return; const lit = i === show || (show >= 0 && spots[show].k === d.k); x.beginPath(); x.arc(d.x, d.y, lit ? 8 : 5, 0, 7); x.fillStyle = lit ? '#fff' : 'rgba(255,255,255,0.88)'; x.fill(); x.lineWidth = lit ? 3 : 1.5; x.strokeStyle = lit ? '#1463e0' : 'rgba(0,0,0,0.7)'; x.stroke(); });
    if (show >= 0 && spots[show]) { const d = spots[show], t = DOTS[d.k][0]; x.font = '600 13px system-ui, sans-serif'; const w = x.measureText(t).width + 16; x.fillStyle = 'rgba(20,20,20,0.88)'; x.fillRect(d.x - w / 2, d.y - 38, w, 22); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, d.x, d.y - 27); }
  }
  function pull(want) {
    on = want === undefined ? !on : want; drag = null; hover = -1; dirty = null;
    if (on) { api.sculptOff(); FP.stop(); }
    sync(); api.redraw();
  }

  /* ---------------------------------------------------------------- SAVED PEOPLE (kept in this browser) */
  const STORE = 'mosaicPeople', FIELDS = ['head', 'body', 'dress', 'soft', 'vox'];
  const saved = () => { try { const l = JSON.parse(localStorage.getItem(STORE) || '[]'); return Array.isArray(l) ? l : []; } catch (err) { return []; } };
  function keep(l) { try { localStorage.setItem(STORE, JSON.stringify(l)); return true; } catch (err) { api.showToast('This browser has no room left for more characters. Delete one or save it as a file.'); return false; } }
  const copy = (o) => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  const pack = (e) => ({ v: 1, id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: e.name, parts: copy(e.parts.items), shape: api.shapeOf(e), pic: portrait(e), ...Object.fromEntries(FIELDS.map(k => [k, copy(e[k])])) });
  function unpack(e, c) {
    e.head = { ...BASE, ...copy(c.head) }; e.parts = { items: copy(c.parts) }; FIELDS.slice(1).forEach(k => { if (c[k] === undefined || c[k] === null) delete e[k]; else e[k] = copy(c[k]); });
    delete e.shape; if (c.shape) e.shape = api.shapeFrom(c.shape);
    e.name = String(c.name || 'Character').slice(0, 40); e.partsFor = null; unique(e); state.obj3DDirty = true;
  }
  // A small picture of the head, made on the side
  let cam = null;
  function portrait(e, size = 112, o = {}) {
    const T = three(), R = api.renderer(), r = R.renderer, was = new T.Vector2(), alpha = r.getClearAlpha(), col = new T.Color(); r.getSize(was); r.getClearColor(col);
    if (!cam) cam = new T.PerspectiveCamera(24, 1, 0.01, 50);
    FP.check(e); e.root.updateMatrixWorld(true);
    const m = (e.bodyRig ? e.headRig.group : e.root).matrixWorld, at = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(e.headRig.group.matrixWorld);
    const far = 7.55 / (o.zoom || 1), a = (o.turn === undefined ? 12 : o.turn) * Math.PI / 180;
    cam.position.copy(at(Math.sin(a) * far, -0.02 + (o.height || 0), Math.cos(a) * far)); cam.up.set(0, 1, 0).transformDirection(m); cam.lookAt(at(0, -0.05, 0));
    if (o.on) { cam.position.set(o.on.x + (o.from ? o.from[0] : 0), o.on.y + (o.from ? o.from[1] : 0), o.on.z + (o.from ? o.from[2] : 2)); cam.up.set(0, 1, 0); cam.lookAt(o.on); } cam.updateMatrixWorld(true);
    const others = state.objs3D.filter(q => q !== e && q.root.visible), c = document.createElement('canvas'); others.forEach(q => { q.root.visible = false; });
    const cv = R.catcher.visible, ev = e.root.visible; R.catcher.visible = false; e.root.visible = true;
    r.setSize(size, size, false); r.setClearColor(o.back || '#56606c', 1); r.clear(); r.render(R.scene, cam);
    c.width = c.height = size; c.getContext('2d').drawImage(r.domElement, 0, 0, size, size);
    r.setClearColor(col, alpha); r.setSize(was.x, was.y, false); others.forEach(q => { q.root.visible = true; }); R.catcher.visible = cv; e.root.visible = ev; state.obj3DDirty = true;
    return c.toDataURL('image/jpeg', size > 200 ? 0.95 : 0.8);
  }
  function save(e) { if (!e || !e.head) return; const l = saved(), c = pack(e); l.unshift(c); if (keep(l)) { api.showToast(e.name + ' is saved. Find them under My characters.'); sync(); } api.render(); return c; }
  function use(c, e) { if (e) { unpack(e, c); api.settled(); return e; } const q = FP.addHead('Woman', n => unpack(n, c)); if (q && q.body) Object.assign(q, { s: 1.62, py: 0 }); api.settled(); return q; }
  // A file from elsewhere is only used if it really is a character
  const real = (c) => c && typeof c === 'object' && c.head && typeof c.head === 'object' && Array.isArray(c.parts) && c.parts.every(p => p && FP.TYPES[p.type] && FP.TYPES[p.type].styles.includes(p.style) && [p.x, p.y, p.size].every(Number.isFinite)) && Object.entries(c.head).every(([k, v]) => BASE[k] === undefined || typeof v === typeof BASE[k]) && (!c.pic || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.pic));
  async function load(file) {
    try { const d = JSON.parse(await file.text()), l = (Array.isArray(d) ? d : [d]).filter(real); if (!l.length) throw 0; l.forEach((c, i) => { c.id = 'c' + Date.now().toString(36) + i; c.name = String(c.name || 'Character').slice(0, 40); }); if (keep(l.concat(saved()))) api.showToast(l.length === 1 ? l[0].name + ' is added.' : l.length + ' characters are added.'); fill(); sync(); } catch (err) { api.showToast('That file has no character in it.'); }
  }

  /* ---------------------------------------------------------------- THE GALLERY */
  const dlg = $('facesDialog'), CELL = 96, COLS = 20;
  let show = 'All', into = null, after = null;
  const el = (t, c, s) => { const q = document.createElement(t); if (c) q.className = c; if (s) q.textContent = s; return q; };
  const button = (t, fn, c) => { const b = el('button', c || 'btn small', t); b.type = 'button'; b.addEventListener('click', fn); return b; };
  function choose(e) { dlg.close(); api.settled(); if (e) state.sel3D = e.id; FP.done(); api.refresh3D(); if (after) after(e); }
  function fill() {
    const g = $('facesGrid'), l = saved(), kinds = ['All', ...(l.length ? ['My characters'] : []), 'Movie stars', ...GROUPS.map(q => q[0])]; if (!kinds.includes(show)) show = 'All';
    $('facesKinds').replaceChildren(...kinds.map(k => { const b = button(k, () => { show = k; fill(); }); b.setAttribute('aria-pressed', k === show); return b; }));
    $('facesHint').textContent = into ? 'Pick a face for ' + into.name + '. Their motion and their lines stay.' : 'Pick someone to add them to your picture.';
    const out = document.createDocumentFragment();
    if (show === 'My characters') l.forEach(c => {
      const d = el('div', 'face-mine'), b = button('', () => choose(use(c, into)), 'face'), im = el('img'); im.alt = ''; if (c.pic) im.src = c.pic; b.append(im, el('span', '', c.name));
      const name = button('Rename', () => { const f = el('input', 'field'); f.value = c.name; f.maxLength = 40; f.setAttribute('aria-label', 'New name'); name.replaceWith(f); f.focus(); f.addEventListener('change', () => { const q = saved(); q.find(o => o.id === c.id).name = f.value.trim() || c.name; keep(q); fill(); }); });
      const del = button('Delete', () => { if (del.dataset.sure) { keep(saved().filter(o => o.id !== c.id)); fill(); sync(); } else { del.dataset.sure = 1; del.textContent = 'Delete for good?'; } });
      const row = el('div', 'row'); row.append(name, button('Save file', () => api.download(new Blob([JSON.stringify(c)], { type: 'application/json' }), c.name.replace(/[^\w -]/g, '') + '.character.json')), del); d.append(b, row); out.append(d);
    });
    else for (let n = 0; n < COUNT; n++) { const f = recipe(n); if (show !== 'All' && f.group !== show) continue; const b = button('', () => choose(cast(f, into)), 'face'), p = el('i'); p.style.backgroundPosition = -(n % COLS) * CELL + 'px ' + -Math.floor(n / COLS) * CELL + 'px'; b.append(p, el('span', '', f.name)); if (f.type) b.title = f.name + ': ' + f.type; out.append(b); }
    g.replaceChildren(out); g.classList.toggle('mine', show === 'My characters'); g.scrollTop = 0;
  }
  function open(e, kind, then) { into = e || null; after = then || null; if (kind) show = kind; fill(); if (!dlg.open) dlg.showModal(); }
  $('facesAny').addEventListener('click', () => { const l = []; for (let n = 0; n < COUNT; n++) if (['All', 'My characters', recipe(n).group].includes(show)) l.push(n); choose(cast(recipe(l[Math.floor(Math.random() * l.length)]), into)); });
  $('facesFile').addEventListener('change', (ev) => { if (ev.target.files[0]) load(ev.target.files[0]); ev.target.value = ''; });
  $('facesLoad').addEventListener('click', () => $('facesFile').click());
  $('facesClose').addEventListener('click', () => dlg.close());

  /* ---------------------------------------------------------------- PANEL */
  $('faceShapes').append(...Object.keys(SHAPES).map(n => button(n, () => outline(n))));
  $('btnPull').addEventListener('click', () => pull());
  $('btnMoreFace').addEventListener('click', () => scale(1.3));
  $('btnLessFace').addEventListener('click', () => scale(0.75));
  $('btnTwistFace').addEventListener('click', wobble);
  $('btnFaces').addEventListener('click', () => open(target()));
  $('btnFacesAdd').addEventListener('click', () => open(null));
  $('btnMine').addEventListener('click', () => open(null, saved().length ? 'My characters' : 'All'));
  $('btnSavePerson').addEventListener('click', () => save(target()));
  const me = (e) => ({ head: { ...e.head }, parts: e.parts.items.map(i => [i.type, i.style, i.color, i.size, copy(i)]), body: e.body, own: true });
  let mixA = null, mixT = 0;
  $('btnMixWith').addEventListener('click', () => { const e = target(); if (!e) return; const a = me(e); pickFor(f => { mixA = { id: e.id, a, b: f }; $('param-mixFace').value = 50; blendTo(50); sync(); }); });
  function pickFor(fn) { into = target(); after = null; fill(); $('facesHint').textContent = 'Pick the face to mix with.'; const g = $('facesGrid'); const stop = (ev) => { const b = ev.target.closest('.face'); if (!b || show === 'My characters') return; ev.stopImmediatePropagation(); const list = show === 'All' ? null : show; let n = [...g.children].indexOf(b); if (list) n += GROUPS.findIndex(q => q[0] === list) * PER; dlg.close(); fn(recipe(n)); }; g.addEventListener('click', stop, true); dlg.addEventListener('close', () => g.removeEventListener('click', stop, true), { once: true }); if (show === 'My characters') show = 'All'; fill(); $('facesHint').textContent = 'Pick the face to mix with.'; dlg.showModal(); }
  function blendTo(v) {
    const e = target(); if (!e || !mixA || mixA.id !== e.id) return;
    const t = v / 100, f = mixed(mixA.a, mixA.b, t); e.head = f.head;
    // Your own parts keep the places you gave them
    if (t < 0.5) { const was = mixA.a.parts; e.parts.items = f.parts.map((p, i) => ({ ...copy(was[i][4]), color: p[2] })); } else { e.parts.items = f.parts.map(a => FP.fresh(...a.slice(0, 4))); FP.placeEyes(e); }
    FP.done();
  }
  $('param-mixFace').addEventListener('input', (ev) => { clearTimeout(mixT); const v = +ev.target.value; $('val-mixFace').textContent = v; mixT = setTimeout(() => blendTo(v), 60); });
  function sync() {
    const e = target(); if (!e) { if (on) { on = false; } }
    $('btnPull').setAttribute('aria-pressed', on); $('btnPull').textContent = on ? 'Stop pulling the face' : 'Pull the face into shape';
    $('pullHint').classList.toggle('hidden', !on);
    if (mixA && (!e || mixA.id !== e.id)) mixA = null;
    $('mixRow').classList.toggle('hidden', !mixA);
    $('btnMine').classList.toggle('hidden', !saved().length);
  }
  sync();
  return { COUNT, GROUPS, SHAPES, recipe, cast, wear, open, pull, save, use, saved, pack, unpack, portrait, outline, mixed, sync, down, move, up, draw, get on() { return on; } };
};
