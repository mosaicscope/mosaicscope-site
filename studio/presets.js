/* 800 ready-made scenes for MosaicScope Studio, a mash-up generator, and a box for typing your own words.
   Each scene is put together from a theme: its place, people, moves, lines, light and things. The same number
   always gives the same scene, and no two have the same name or the same set of lines. */
window.StudioPresets = (function () {
  'use strict';
  const rnd = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 5.3) * 43758.5453; return s - Math.floor(s); };
  // [theme, world, moves, music, caption style, feelings, adjectives, nouns, openers, twists, endings, things, weapons?]
  const T = [
    ['Comedy', 'Living room', ['chat', 'nod', 'shake'], 'Happy', 'Classic', 'Happy Smug Surprised', 'Wobbly Suspicious Soggy Accidental Enormous Tiny Backwards Unlicensed', 'Sofa Sandwich Uncle Sock Teapot Cousin Lampshade Waffle',
      'I have invented a chair you stand on.|Nobody panic, the toaster is awake.|I counted my socks and got eleven and a half.|My plant has started leaving notes.|I ordered one spoon and they sent a canoe.|Good news. I found the remote. In the soup.',
      'It gets worse. It has opinions.|The neighbours want to rent it.|I asked it to stop and it asked why.|Apparently this is normal on Tuesdays.|Then the other one walked in.|I have the receipt, but it is screaming.',
      'So I married it. Administratively.|We do not speak of the soup.|Anyway, do you want one?|I am moving into the fridge.|Ten out of ten. Never again.|Do not tell the lamp.', 'Chair|Sofa|Table lamp'],
    ['Detective', 'Office', ['chat', 'idle', 'nod'], 'Spooky', 'Typewriter', 'Calm Smug Surprised', 'Midnight Crooked Silent Missing Velvet Double Rainy Borrowed', 'Alibi Envelope Witness Biscuit Ledger Footprint Umbrella Key',
      'The case walked in wearing two hats.|Somebody has been at the evidence biscuits.|I never trust a clock that whispers.|The victim is a sandwich. Half a sandwich.|You were seen near the filing cabinet.|There is a footprint on the ceiling.',
      'The butler has an identical butler.|The note was written in gravy.|Every suspect is allergic to the truth.|Then the lights went out, politely.|I found your name in my own handwriting.|The witness is a goldfish with a lawyer.',
      'It was me. I was investigating myself.|Arrest the umbrella.|Case closed. Lid optional.|I will take the biscuit as payment.|Never open the second envelope.|The truth was in the other trousers.', 'Desk|Filing cabinet|Mug'],
    ['Space', 'Moon base', ['idle', 'wave', 'chat'], 'Epic', 'Karaoke', 'Calm Surprised Angry', 'Orbital Frozen Lunar Seventh Drifting Solar Quantum Lost', 'Signal Airlock Comet Captain Probe Beacon Nebula Hatch',
      'Ground control, the moon moved.|We have one button left and it says maybe.|Something is knocking on the outside.|The ship computer wants a holiday.|I can see my house, and it is waving.|Oxygen is fine. Snacks are critical.',
      'It knows our names alphabetically.|The stars are blinking in order.|We docked with ourselves from Friday.|The alien only speaks in refunds.|Gravity has filed a complaint.|There are two of you and both are late.',
      'Tell Earth we tried the buttons.|Set course for snacks.|I am keeping the comet.|Nobody land. Ever again.|Beam up the biscuit.|Mission complete, mostly.', 'Rocket|Moon buggy|Radar dish'],
    ['Medieval', 'Castle', ['chat', 'cheer', 'wave'], 'Epic', 'Classic', 'Calm Angry Proud', 'Rusty Royal Forgotten Crimson Humble Iron Cursed Gallant', 'Crown Goblet Siege Squire Drawbridge Oath Gauntlet Banner',
      'Hear ye, the drawbridge is stuck again.|I challenge you to a polite duel.|The king has lost his third best crown.|A dragon is asking for directions.|My armour was sold to me as one size.|We ride at dawn, or shortly after lunch.',
      'The enemy brought a bigger ladder.|The prophecy has a spelling mistake.|Our catapult only throws compliments.|The wizard turned the horse into two horses.|The moat is full of opinions.|The royal taster has resigned.',
      'For glory, and for soup.|Lower the bridge and raise the snacks.|I yield, but sarcastically.|Long live whoever finds the crown.|Sheathe your spoons.|Let it be written, neatly.', 'Banner|Barrel|Sword in the stone', 1],
    ['Western', 'Farm', ['idle', 'chat', 'nod'], 'Chill', 'Yellow', 'Calm Smug Angry', 'Dusty Lonesome Crooked Golden Sunburnt Restless Quiet Outlaw', 'Saddle Canyon Sheriff Lasso Saloon Spur Coyote Wagon',
      'This town is not big enough for my hat.|I rode in on a horse with no sense of direction.|Somebody drank my entire trough.|The sheriff is three ducks in a coat.|Draw. A picture, I mean.|They call me Slow, because of the speed.',
      'Then the cactus stood up.|The bank only had coupons.|My boots left without me.|The outlaw wanted feedback.|High noon got moved to two.|The tumbleweed has a warrant.',
      'Ride on, after a nap.|We split the beans fifty fifty.|I hang up my spurs, loudly.|The duck keeps the badge.|Yee, and also haw.|Sunset is that way. Probably.', 'Barrel|Crate|Picket fence', 1],
    ['Horror, gently', 'Forest', ['sneak', 'idle', 'shake'], 'Spooky', 'Typewriter', 'Scared Surprised Calm', 'Creaking Pale Hollow Whispering Midnight Damp Forgotten Watching', 'Lantern Well Attic Scarecrow Mirror Cellar Music-box Stair',
      'Did the tree just sneeze?|I locked the door from the inside of the outside.|Something is humming my ringtone.|The map says you are already here.|My shadow went ahead without me.|There is one more of us than there was.',
      'It asked me to keep my voice down.|The footsteps are wearing slippers.|The mirror blinked first.|The attic is downstairs tonight.|The owl is taking notes.|The candle is blowing us out.',
      'Run. Or power walk.|I am the ghost. Sorry.|Nobody tell the scarecrow.|We live in the well now.|Turn the lights on inside your head.|Goodnight, whoever you are.', 'Lantern|Fallen log|Mushroom'],
    ['Cooking', 'Kitchen', ['chat', 'clap', 'nod'], 'Happy', 'Karaoke', 'Happy Surprised Sad', 'Flaming Secret Emergency Twelfth Crispy Runaway Forbidden Lumpy', 'Souffle Ladle Meatball Gravy Crumpet Whisk Dumpling Custard',
      'Today we boil something we will regret.|Step one: apologise to the onion.|The recipe calls for a small storm.|I have been whisking since April.|Never preheat a stranger.|This cake is load bearing.',
      'The dough has reached the ceiling.|Add a pinch of panic.|The timer is bargaining.|I seasoned the judge.|The pan is now a lifestyle.|It tastes purple.',
      'Serve immediately, from a distance.|Chef is under the table.|Bon appetit and good luck.|We order pizza.|Garnish with denial.|Seconds? Absolutely not.', 'Cooker|Fridge|Kettle'],
    ['School', 'Classroom', ['chat', 'wave', 'nod'], 'Chill', 'Classic', 'Calm Happy Angry', 'Surprise Overdue Invisible Extra Double Chalky Unmarked Friday', 'Homework Detention Globe Fraction Recess Pencil Exam Bell',
      'Good morning. The globe is missing a country.|Today we study the noise under my desk.|Who graded the goldfish?|The bell rang sideways again.|Put your pencils somewhere thoughtful.|This exam is mostly shapes.',
      'The answer is in the ceiling tiles.|A volcano has joined the class.|Somebody multiplied the teacher.|Detention has its own detention.|The chalk is writing back.|We have been on page four for a year.',
      'Class dismissed, sideways.|Extra marks for whoever explains it.|I am going to the staff room forever.|Your homework is to forget this.|The globe wins.|See me after the eclipse.', 'School desk|Blackboard|Globe'],
    ['Sports', 'Park', ['run', 'jump', 'cheer'], 'Happy', 'Yellow', 'Happy Proud Surprised', 'Final Unbeaten Muddy Heroic Offside Bouncy Reserve Championship', 'Trophy Whistle Sprint Keeper Relay Goalpost Mascot Coach',
      'Welcome to the world finals of standing still.|Our striker has befriended the ball.|The referee is hiding in the hedge.|I trained by thinking about stairs.|The mascot is in charge now.|Three seconds left, and a picnic.',
      'The goalpost has moved for personal reasons.|A duck has possession.|The crowd is one person with ten flags.|We scored on tomorrow.|The trophy is edible.|Both teams are lost.',
      'Victory lap, sitting down.|I retire immediately.|Give the duck the medal.|We won something, somewhere.|Hydrate and reflect.|Next season we bring legs.', 'Beach ball|Park bench|Flower bed'],
    ['Romance', 'Beach', ['idle', 'nod', 'wave'], 'Chill', 'Classic', 'Happy Sad Calm', 'Tidal Second Tender Awkward Paper Sunlit Borrowed Faraway', 'Letter Picnic Seashell Promise Dance Postcard Ribbon Lighthouse',
      'I wrote you a poem on a crisp.|You have sand in your sentence.|I practised this in front of a crab.|The sunset cost extra.|I brought flowers, mostly stems.|Your laugh sounds like a polite goose.',
      'A wave has taken the sandwiches.|I also love you, and crabs.|My feelings arrived early.|The crab is crying.|I forgot which of us is me.|The tide wants to chaperone.',
      'Stay until the chips run out.|Marry me on a weekday.|I will keep the crisp.|Then we float, gently.|Say it again, slower.|The lighthouse approves.', 'Parasol|Deck chair|Sandcastle'],
    ['Wizardry', "Wizard's den", ['chat', 'cheer', 'sneak'], 'Spooky', 'Karaoke', 'Smug Surprised Angry', 'Bubbling Forbidden Backwards Glittering Unstable Ancient Sneezing Hexed', 'Cauldron Wand Toad Potion Grimoire Crystal Broom Rune',
      'Never stir anticlockwise on a birthday.|I have turned my doubts into newts.|The spell book is out of office.|This wand was a bargain and a half.|The cauldron wants a name.|I summoned help. It sent a form.',
      'The toad is now the landlord.|Everything floats except the plan.|The broom has unionised.|The potion says no.|My beard is casting on its own.|We are three inches to the left of reality.',
      'Drink it and tell me nothing.|Abracadabra, and sorry.|I close the book on my own nose.|The toad and I are happy.|Poof, roughly.|Class of magic dismissed.', 'Cauldron|Crystals|Potion shelf'],
    ['Robots', 'Space station', ['idle', 'nod', 'shake'], 'Epic', 'Typewriter', 'Calm Surprised Smug', 'Rebooted Chrome Glitching Loyal Overclocked Recycled Polite Version-nine', 'Gear Circuit Battery Protocol Antenna Update Servo Manual',
      'Initiating small talk. Weather: yes.|My feelings require a firmware update.|I have detected a biscuit in the server.|Error: too much Monday.|I was built to lift. I wish to paint.|Please confirm you are not a toaster.',
      'The toaster has confirmed it is me.|I downloaded a cold.|My other half is a printer.|The update installed sarcasm.|I am now ninety percent magnet.|The manual is written by my mother.',
      'Shutting down with dignity.|Beep, but meaningfully.|I will dream of electric soup.|Goodbye, fleshy colleague.|Recharging my patience.|End of line. Start of nap.', 'Control desk|Energy core|Robot'],
    ['Newsroom', 'Film studio', ['chat', 'nod', 'idle'], 'None', 'Yellow', 'Calm Surprised Happy', 'Breaking Exclusive Late Local Unconfirmed Morning Live Regional', 'Bulletin Forecast Headline Interview Goose Traffic Report Anchor',
      'Breaking news: the news is broken.|A goose has been elected treasurer.|Traffic is stuck behind a slow idea.|Scientists confirm that Thursday is optional.|We go live to a man near a thing.|The forecast is mostly spoons.',
      'The goose has declined to comment.|Our reporter is the story now.|The story has left the building.|Sources say honk.|The teleprompter is improvising.|We are all in a different studio.',
      'Back to you, whoever you are.|Stay tuned or stay calm.|I never wanted the desk.|Good night and good crumbs.|More at never.|This has been something.', "Film camera|Stage light|Director's chair"],
    ['Action', 'City street', ['run', 'punch', 'kick'], 'Epic', 'Yellow', 'Angry Shouting Smug', 'Explosive Double-crossed Neon Last Relentless Turbo Undercover Midnight', 'Heist Rooftop Chase Briefcase Getaway Standoff Vault Signal',
      'The briefcase contains another briefcase.|We have ninety seconds and one bus ticket.|Cover me, I am fetching coffee.|They took my parking space. Big mistake.|The getaway driver is learning.|I work alone, with four friends.',
      'The vault was already on holiday.|Our disguises are too convincing.|The roof is lava, legally.|The villain wants to carpool.|The bomb is a cake with ambition.|Everything exploded tastefully.',
      'Walk away. Do not look back. Look a bit.|Keep the change, keep the briefcase.|We did it, whatever it was.|Cut the blue one. Any blue one.|I am too old for this Tuesday.|Roll credits, fast.', 'Taxi|Traffic light|Street bin', 1],
    ['Winter', 'Snowy village', ['walk', 'idle', 'wave'], 'Chill', 'Classic', 'Happy Sad Calm', 'Frosted Silver Quiet Frozen Cosy Powdered Glassy Northern', 'Sledge Mitten Cocoa Snowman Icicle Carol Chimney Scarf',
      'The snowman has been promoted.|I can see my words and some are misspelt.|My scarf is still arriving.|Somebody salted the dessert and sugared the road.|The penguin is only visiting.|It is so cold the echo stayed indoors.',
      'The sledge knows a shortcut to Norway.|The snowman wants his nose back with interest.|We are snowed in with a choir.|Cocoa levels are critical.|The icicle is a sword, allegedly.|My toes have formed a committee.',
      'Hibernate with me.|Spring can find us.|One more cocoa for the road.|Let it snow somewhere else.|The carrot was the real treasure.|Mittens up.', 'Snowman|Sledge|Christmas tree'],
    ['Party', 'Birthday party', ['dance', 'twist', 'cheer'], 'Happy', 'Karaoke', 'Happy Surprised Proud', 'Surprise Glitter Sticky Legendary Third Balloon Confetti Uninvited', 'Cake Piñata Toast Conga Candle Gift Playlist Cupcake',
      'Surprise. Wrong house, but surprise.|The cake has more candles than walls.|I brought a gift. It is a smaller party.|Nobody leave, the conga has locked the door.|The playlist is one song, bravely.|Happy birthday to whoever this is.',
      'The piñata fought back.|The balloons are voting.|Grandma started the second conga.|The cake is a hat now.|The clown is just an accountant.|We have run out of floor.',
      'Blow out the lamp and make a wish.|Same time tomorrow.|I am taking the piñata home.|Three cheers, roughly.|Dance like the floor owes you.|Party adjourned.', 'Cake|Balloons|Cupcake']
  ];
  const THEMES = T.map(t => ({ name: t[0], world: t[1], acts: t[2], music: t[3], style: t[4], feels: t[5].split(' '), adj: t[6].split(' '), noun: t[7].split(' '), a: t[8].split('|'), b: t[9].split('|'), c: t[10].split('|'), things: t[11].split('|'), armed: !!t[12] }));
  const WORLDS = ['Living room', 'Kitchen', 'Bedroom', 'Classroom', 'Office', 'Park', 'Forest', 'City street', 'Beach', 'Snowy village', 'Theatre stage', 'Music video', 'Castle', "Wizard's den", 'Space station', 'Moon base', 'Farm', 'Birthday party', 'Film studio'];
  const LIGHTS = [['studio', 1.3, '#ffffff'], ['sunset', 1.8, '#ffb070'], ['night', 0.8, '#9fb8ff'], ['sky', 2.2, '#fff4de'], ['studio', 1.1, '#ffd0f0'], ['sunset', 1.0, '#c8a0ff']];
  const ACTS = ['idle', 'chat', 'dance', 'twist', 'wave', 'clap', 'cheer', 'nod', 'shake', 'jump', 'punch', 'kick', 'walk', 'run', 'sneak', 'zombie'];
  // The first 600 are put together from the themes above; the ones after that were each written by hand (presets2.js)
  const BASE = 600, BOOK = [];
  { let head = null; (window.StudioPresetBook || '').trim().split('\n').forEach((line) => {
    if (!line.trim()) return;
    if (line[0] === '@') { const [name, acts, music, style, feels] = line.slice(1).split('|'); head = { name, acts: acts.split(','), music, style, feels: feels.split(' ') }; return; }
    const [title, world, things, ...said] = line.split('|'); BOOK.push({ head, title, world, things: things.split('+'), said });
  }); }
  const COUNT = BASE + BOOK.length, made = new Map(), GENRES = [...THEMES.map(t => t.name), ...new Set(BOOK.map(b => b.head.name))];

  // The people: 360 faces in groups of 30; the third group are children, who stay out of scenes with weapons
  const person = (i, k, grown) => { let n = Math.floor(rnd(i, k) * 360); if (grown && Math.floor(n / 30) === 2) n = (n + 30) % 360; return n; };
  function scene(i) {
    if (made.has(i)) return made.get(i);
    if (i >= BASE) {
      const b = BOOK[i - BASE], h = b.head, two = (i - BASE) % 7 !== 6;
      const out = { name: b.title, theme: h.name, n: i, world: b.world, who: two ? [person(i, 7), person(i, 8)] : [person(i, 7)], act: [h.acts[i % h.acts.length], h.acts[(i + 1) % h.acts.length]], music: h.music, style: h.style,
        lines: b.said.map((text, k) => [two ? k % 2 : 0, text, h.feels[Math.floor(rnd(i, k + 2) * h.feels.length)]]), title: b.title,
        light: rnd(i, 9) < 0.35 ? LIGHTS[Math.floor(rnd(i, 10) * LIGHTS.length)] : null, things: b.things.slice(), props: [], eyes: 0 };
      made.set(i, out);
      return out;
    }
    const t = THEMES[i % THEMES.length], n = Math.floor(i / THEMES.length), two = rnd(i, 1) > 0.3, q = (n * 5 + i) % 216;
    const name = t.adj[n % 8] + ' ' + t.noun[(n * 3 + Math.floor(n / 8)) % 8];
    const lines = [t.a[q % 6], t.b[Math.floor(q / 6) % 6], t.c[Math.floor(q / 36) % 6]].map((text, k) => [two ? k % 2 : 0, text, t.feels[Math.floor(rnd(i, k + 2) * t.feels.length)]]);
    const out = { name, theme: t.name, n: i, world: t.world, who: two ? [person(i, 7, t.armed), person(i, 8, t.armed)] : [person(i, 7, t.armed)], act: [t.acts[n % t.acts.length], t.acts[(n + 1) % t.acts.length]], music: t.music, style: t.style, lines, title: name,
      light: rnd(i, 9) < 0.45 ? LIGHTS[Math.floor(rnd(i, 10) * LIGHTS.length)] : null, things: [t.things[n % t.things.length]], props: [Math.floor(rnd(i, 11) * 6000), Math.floor(rnd(i, 12) * 6000)], eyes: rnd(i, 13) < 0.18 ? Math.floor(rnd(i, 14) * 1e6) : 0 };
    made.set(i, out);
    return out;
  }
  // Takes the place from one, the words from three others, and whatever else the dice say
  function mash(seed = Math.floor(Math.random() * 1e9)) {
    const r = (k) => rnd(seed % 100003, k), pick = (l, k) => l[Math.floor(r(k) * l.length)];
    const a = pick(THEMES, 1), b = pick(THEMES, 2), c = pick(THEMES, 3), crowd = 1 + Math.floor(r(4) * 3), armed = a.armed || b.armed || c.armed;
    const name = 'Mash-up: ' + pick(a.adj, 5) + ' ' + pick(b.noun, 6);
    return { name, theme: 'Mash-up', world: pick(WORLDS, 7), who: Array.from({ length: crowd }, (_, i) => person(seed % 100003, 20 + i, armed)), act: Array.from({ length: crowd }, (_, i) => pick(ACTS.slice(0, 12), 30 + i)), music: pick(['Happy', 'Chill', 'Spooky', 'Epic'], 8), style: pick(['Classic', 'Typewriter', 'Yellow', 'Karaoke'], 9),
      lines: [pick(a.a, 10), pick(b.b, 11), pick(c.b, 12), pick(a.c, 13)].map((text, k) => [k % crowd, text, pick(['Happy', 'Calm', 'Smug', 'Surprised', 'Angry', 'Sad'], 14 + k)]), title: name.slice(9), light: pick(LIGHTS, 18),
      things: [pick(a.things, 19), pick(b.things, 20)], props: [0, 1, 2, 3, 4].map(k => Math.floor(r(40 + k) * 6000)), eyes: r(21) < 0.6 ? Math.floor(r(22) * 1e6) + 1 : 0, sting: r(23) < 0.4 ? pick(['POW!', 'BOOM!', 'WHAT?!', 'LOL', 'OOPS!', 'YES!'], 24) : '' };
  }

  // What gets added once the people and the place are there
  function dress(I, team, set) {
    const spots = [[-1.9, -0.9], [1.9, -0.9], [-1.5, 0.35], [1.6, 0.4], [-2.4, 0.1], [2.4, 0.0], [-0.9, -1.3], [0.9, -1.3]];
    const names = [...(I.things || []), ...(I.props || []).map(n => window.StudioCatalog.nameOf(n))];
    names.forEach((n, i) => { const [x, z] = spots[i % spots.length]; set.place(n, { x, z, turn: (rnd(i, 61) - 0.5) * 80, world: I.world }); });
    if (I.eyes) team.forEach((e, i) => window.StudioEyes.crazy(e, I.eyes + i * 17));
  }

  /* ---------------------------------------------------------------- THE BOXES ON SCREEN */
  const el = (t, c, x) => { const q = document.createElement(t); if (c) q.className = c; if (x) q.textContent = x; return q; };
  const button = (text, fn, c = 'btn small') => { const b = el('button', c, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
  function dialog(id, title) {
    const d = el('dialog', 'bigbox'); d.id = id; d.setAttribute('aria-label', title);
    const head = el('div', 'row'), body = el('div', 'stack'); head.append(el('h3', '', title), button('Close', () => d.close())); d.append(head, body); document.body.append(d);
    return { d, body };
  }
  function panel(api) {
    const list = dialog('sceneDialog', COUNT + ' scenes'), words = dialog('wordsDialog', 'Your own words');
    let theme = 'All', find = '', page = 0;
    const search = el('input', 'field'), chips = el('div', 'chips'), grid = el('div', 'bigbox-grid'), pager = el('div', 'row'), where = el('span', 'hint');
    search.placeholder = 'Search the scenes'; search.setAttribute('aria-label', 'Search the scenes'); search.addEventListener('input', () => { find = search.value.trim().toLowerCase(); page = 0; fill(); });
    const play = async (I) => { list.d.close(); await api.start(I); };
    list.body.append(search, chips, grid, pager);
    function fill() {
      chips.replaceChildren(...['All', ...GENRES].map(n => { const b = button(n, () => { theme = n; page = 0; fill(); }); b.setAttribute('aria-pressed', n === theme); return b; }));
      const all = Array.from({ length: COUNT }, (_, i) => scene(i)).filter(s => (theme === 'All' || s.theme === theme) && (!find || (s.name + ' ' + s.theme + ' ' + s.world + ' ' + s.lines.map(l => l[1]).join(' ')).toLowerCase().includes(find)));
      const pages = Math.max(1, Math.ceil(all.length / 30)); page = Math.min(page, pages - 1);
      grid.replaceChildren(...all.slice(page * 30, page * 30 + 30).map(s => { const b = button('', () => play(s), 'card'); b.append(el('strong', '', s.name), el('span', '', s.theme + ' · ' + s.world), el('span', '', '“' + s.lines[0][1] + '”')); return b; }));
      where.textContent = all.length + ' scenes, page ' + (page + 1) + ' of ' + pages;
      pager.replaceChildren(button('Back', () => { page = (page + pages - 1) % pages; fill(); }), where, button('More', () => { page = (page + 1) % pages; fill(); }));
    }
    function editWords() {
      const I = api.last();
      if (!I) { api.showToast('Press a scene first, then type your own words.'); return; }
      const lines = (I.lines || []).map(l => l.slice()), title = el('input', 'field'), rows = el('div', 'stack'), many = I.who.length;
      if (!lines.length) lines.push([0, '', 'Happy']);
      title.value = I.title || ''; title.placeholder = 'Title (can be empty)'; title.setAttribute('aria-label', 'Title');
      const select = (label, values, v, fn) => { const s = el('select', 'field'); s.setAttribute('aria-label', label); values.forEach(([a, t]) => { const o = el('option', '', t); o.value = a; s.append(o); }); s.value = v; s.addEventListener('change', () => fn(s.value)); return s; };
      const draw = () => rows.replaceChildren(...lines.map((l, i) => {
        const r = el('div', 'word-row'), text = el('textarea', 'field'); text.rows = 2; text.value = l[1]; text.placeholder = 'Type what they say'; text.setAttribute('aria-label', 'Line ' + (i + 1)); text.addEventListener('input', () => { l[1] = text.value; });
        r.append(select('Who says line ' + (i + 1), Array.from({ length: many }, (_, k) => [k, 'Person ' + (k + 1)]), l[0], v => { l[0] = +v; }), text, select('Feeling of line ' + (i + 1), ['Calm', 'Happy', 'Sad', 'Angry', 'Surprised', 'Smug', 'Proud', 'Tired', 'Scared', 'Shouting'].map(f => [f, f]), l[2], v => { l[2] = v; }), button('Remove', () => { lines.splice(i, 1); draw(); }));
        return r;
      }));
      draw();
      words.body.replaceChildren(el('p', 'hint', 'Type anything. The people say it, with subtitles. Your people and your set stay as they are.'), title, rows,
        el('div', 'row'));
      words.body.lastChild.append(button('Add a line', () => { lines.push([lines.length % many, '', 'Happy']); draw(); }), button('Say my words', async () => { const said = lines.filter(l => l[1].trim()); if (!said.length) { api.showToast('Type a line first.'); return; } words.d.close(); await api.start({ ...I, lines: said, song: null, title: title.value.trim(), keep: true }); }, 'btn primary'));
      words.d.showModal();
    }
    const box = el('div', 'stack'), mine = button('Type your own words', editWords, 'btn block');
    box.append(button(COUNT + ' more scenes', () => { fill(); list.d.showModal(); }, 'btn primary block'), button('Mash-up generator', () => api.start(mash()), 'btn block'), mine);
    document.getElementById('startList').after(box);
    return { editWords, open: () => { fill(); list.d.showModal(); } };
  }
  return { THEMES, COUNT, scene, mash, dress, panel, dialog, el, button };
})();
