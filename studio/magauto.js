/* Makes a whole magazine from a sentence: reads what you asked for, picks a design, writes first-draft
   words about your subject and places drawings. It runs on this device by rules and word lists, not a
   language model, so the words are a starting draft to edit. */
window.StudioMagazineAuto = (function () {
  'use strict';
  const oneLine = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Any of these words or phrases, whole, however they are spaced or hyphenated
  const any = (list) => new RegExp('\\b(?:' + list.split('|').map(w => esc(w).replace(/ /g, '[ -]?')).join('|') + ')\\b', 'i');

  /* ---------------------------------------------------------------- WHAT PEOPLE CALL THINGS */
  const TOPIC = {
    Fashion: 'apparel|garments|attire|wear|fits|boutique|fashion|clothes|clothing|outfit|outfits|style guide|dress|dresses|sewing|thrift|thrifting|vintage|shoes|sneakers|wardrobe|couture|saree|sari|kurta|lehenga|streetwear|tailoring|jewellery|jewelry|makeup|beauty|skincare',
    Food: 'eats|foodie|cuisine|dishes|meals|tiffin|thali|bakery|drinks|food|foods|cook|cooking|recipe|recipes|dinner|lunch|breakfast|kitchen|bake|baking|cake|cakes|pizza|ramen|soup|coffee|chai|tea|eat|eating|snack|snacks|dessert|sweets|mithai|biryani|curry|chaat|dosa|restaurant|cafe|street food',
    Travel: 'wanderlust|sightseeing|itinerary|places to visit|weekend away|hills|travel|travelling|traveling|trip|trips|road trip|holiday|holidays|vacation|journey|abroad|map|backpacking|tour|tourism|getaway|trek|trekking|explore|destinations|beaches',
    Music: 'tunes|tracks|beats|bhajan|qawwali|ghazal|orchestra|music|band|bands|song|songs|album|albums|punk|rap|hip hop|jazz|gig|gigs|guitar|dj|vinyl|concert|concerts|playlist|singer|singers|raga|ragas|choir|festival lineup',
    Sport: 'games day|marathon|swimming|wrestling|chess club|athletics|league|tournament|sport|sports|football|soccer|cricket|basketball|running|runners|skate|skateboarding|surf|surfing|cycling|boxing|team|gym|fitness|workout|badminton|tennis|hockey|kabaddi|yoga|athletes|match',
    Tech: 'gizmos|electronics|phones|smartphone|digital|innovation|tech|technology|computer|computers|code|coding|programming|robot|robots|gadget|gadgets|internet|ai|app|apps|software|startup|startups|science|engineering',
    Nature: 'wild|outdoors|greenery|rivers|mountains|ocean life|monsoon plants|nature|bird|birds|animal|animals|garden|gardens|gardening|cat|cats|dog|dogs|pet|pets|puppies|kittens|insects|mushrooms|flowers|trees|forest|wildlife|plants|environment|climate',
    Games: 'gamer|playstation|xbox|nintendo|carrom|ludo|game|games|gaming|arcade|chess|console|pixel|video games|board games|puzzles|esports|toys',
    Home: 'living space|makeover|declutter|balcony|home|homes|house|room|rooms|interior|interiors|furniture|decor|flat|apartment|diy|craft|crafts|renovation',
    Cars: 'automobile|automobiles|wheels|jeep|jeeps|rickshaw|rickshaws|bullet|car|cars|motor|motorbike|motorbikes|motorcycle|bike|bikes|engine|drift|garage|truck|trucks|auto|scooter|scooters|racing|vehicles'
  };
  // Words that call for a design, and the kinds of theme they mean
  const STYLE = [
    ['bollywood|filmi|cinema poster|movie poster|film poster|hindi film|masala film', ['Hand-painted cinema']],
    ['miniature|mughal|rajput|pahari|royal indian|palace', ['Painted miniatures']],
    ['matchbox|label art|kitsch', ['Matchbox and label art']],
    ['comic|comics|cartoon|cartoons|storybook|chandamama|amar chitra', ['Story magazines for children']],
    ['block print|textile|fabric|indigo|handloom|khadi|ajrakh|bandhani', ['Block print and textile']],
    ['folk|madhubani|warli|kalighat|pattachitra|gond|tribal art', ['Folk painting traditions']],
    ['indian modern|indian modernism|art and architecture', ['Modern design and the arts']],
    ['newspaper|weekly|reportage|journalism|news magazine', ['Weeklies and reportage']],
    ['indian|india|desi|hindustani', ['Painted miniatures', 'Hand-painted cinema', 'Matchbox and label art', 'Block print and textile', 'Folk painting traditions', 'Modern design and the arts', 'Weeklies and reportage']],
    ['jugend|jugendstil|art nouveau|german|germany', ['Germany: Jugend line']],
    ['vienna|viennese|secession|austrian|klimt', ['Austria: Vienna square']],
    ['dutch|netherlands|amsterdam|wendingen', ['Netherlands: Turning pages']],
    ['russian|constructivist|constructivism|soviet|propaganda', ['Russia: Constructed diagonals']],
    ['japanese|japan|tokyo|zen', ['Japan: Vertical rhythm']],
    ['swiss|switzerland|grid|international style|neue grafik', ['Switzerland: Strict grid']],
    ['polish|poland|poster school', ['Poland: Painted poster']],
    ['italian|italy|milan|domus', ['Italy: House and design']],
    ['french|france|paris|parisian', ['France: Poster and plate']],
    ['british|britain|london|punk|fanzine|photocopy|diy zine', ['Britain: Youth and fanzine']],
    ['nordic|scandi|scandinavian|swedish|norwegian|danish|hygge', ['Nordic: Quiet north']],
    ['south african|south africa|johannesburg', ['South Africa: Street energy']],
    ['nigerian|nigeria|west african|african|lagos', ['Nigeria: Verse and woodcut']],
    ['moroccan|morocco|zellige|marrakech', ['Morocco: Pattern and poetry']],
    ['egyptian|egypt|cairo|arabic|arabian', ['Egypt: Caricature weekly']],
    ['brazilian|brazil|tropical|rio|carnival', ['Brazil: Colour and curve']],
    ['argentine|argentina|tango|buenos aires', ['Argentina: Satire and tango']],
    ['mexican|mexico|fiesta|papel picado', ['Mexico: Print workshop']],
    ['american|psychedelic|hippie|groovy|counterculture', ['United States: Counterculture']],
    ['chinese|china|shanghai', ['China: Shanghai pictorial']],
    ['high fashion|couture|editorial fashion|avant garde|avantgarde', ['Couture minimal', 'Sculptural', 'Deconstructed', 'Surreal couture', 'Street raw', 'Maximal', 'Monochrome', 'Future couture']],
    ['minimal|minimalist|clean|simple|plain|understated', ['Couture minimal', 'Switzerland: Strict grid', 'Nordic: Quiet north']],
    ['maximal|maximalist|busy|over the top|extra', ['Maximal']],
    ['black and white|monochrome|b and w', ['Monochrome']],
    ['futuristic|future|cyber|cyberpunk|y3k', ['Future couture', 'Technology', 'Space']],
    ['streetwear|street style|urban|graffiti', ['Street raw', 'South Africa: Street energy']],
    ['surreal|dreamlike|weird|strange', ['Surreal couture', 'Poland: Painted poster']],
    ['1890s|1900s|victorian|edwardian|antique', ['1890s to 1910s']], ['1920s|twenties|jazz age|art deco|deco', ['1920s']], ['1930s|thirties', ['1930s']], ['1940s|forties|wartime', ['1940s']], ['1950s|fifties|mid century', ['1950s']], ['1960s|sixties|mod', ['1960s']], ['1970s|seventies|70s|disco', ['1970s']], ['1980s|eighties|80s|synthwave', ['1980s']], ['1990s|nineties|90s|grunge', ['1990s']], ['2000s|noughties|y2k', ['2000s']], ['2010s', ['2010s']], ['2020s|right now|current|trendy|modern', ['2020s']],
    ['luxury|luxurious|elegant|classy|premium|rich', ['Luxury']], ['retro|vintage|old school|throwback', ['Decades', '1970s', '1960s']], ['art|gallery|museum', ['Art movements']]
  ];
  // How it should feel, when no design was named
  const FEEL = [
    ['kids|children|child|school kids|toddlers', ['Story magazines for children']],
    ['calm|quiet|peaceful|gentle|soft|serene|relaxed|mellow|soothing|slow', ['Wellness', 'Nordic: Quiet north']],
    ['loud|bold|energetic|hype|wild|vibrant|punchy|rowdy|electric|high energy', ['South Africa: Street energy', 'Maximal', 'Music']],
    ['romantic|love|sweet|cute|pretty|dreamy|tender|lovely|adorable', ['Beauty', 'Surreal couture']],
    ['dark|night|goth|gothic|moody|brooding|midnight|mysterious|shadowy', ['Space', 'Monochrome']],
    ['funny|silly|playful|fun|happy|cheerful|goofy|joyful|comic relief|lighthearted|upbeat', ['Story magazines for children', 'Matchbox and label art']]
  ];
  const OCCASION = [
    ['diwali|deepavali|deepawali', 'Diwali', ['Diya lamp', 'Firework', 'Rangoli', 'Marigold'], ['Painted miniatures', 'Matchbox and label art']],
    ['holi', 'Holi', ['Balloons', 'Sparkles', 'Water drop', 'Daisy'], ['Folk painting traditions', 'Brazil: Colour and curve']],
    ['eid|ramadan|ramzan', 'Eid', ['Crescent moon', 'Sparkles', 'Domed tomb', 'Paper lantern'], ['Morocco: Pattern and poetry', 'Painted miniatures']],
    ['christmas|xmas', 'Christmas', ['Snowflake', 'Gift box', 'Star burst', 'Cupcake'], ['Nordic: Quiet north', 'Seasons']],
    ['wedding|marriage|shaadi|shadi|engagement|bride|groom', 'wedding', ['Marigold', 'Kalash', 'Henna hand', 'Bangles', 'Diamond gem'], ['Block print and textile', 'Painted miniatures', 'Luxury']],
    ['birthday|bday|turning \\d+', 'birthday', ['Balloons', 'Cupcake', 'Party popper', 'Gift box'], ['Story magazines for children', 'Matchbox and label art']],
    ['graduation|farewell|convocation|alumni', 'farewell', ['Graduation cap', 'Trophy', 'Sparkles', 'Books'], ['Weeklies and reportage', 'Decades']],
    ['new year|new years', 'New Year', ['Firework', 'Party popper', 'Calendar', 'Sparkles'], ['Maximal', '1920s']],
    ['monsoon|rainy season|rains', 'monsoon', ['Rain cloud', 'Umbrella', 'Chai glass', 'Leaf'], ['Block print and textile', 'Weeklies and reportage']],
    ['summer', 'summer', ['Sun', 'Mango', 'Watermelon', 'Sunglasses'], ['Brazil: Colour and curve', 'Seasons']],
    ['winter', 'winter', ['Snowflake', 'Teapot', 'Mountains'], ['Nordic: Quiet north', 'Seasons']],
    ['anniversary|valentine|valentines', 'anniversary', ['Gift box', 'Daisy', 'Sparkles'], ['Beauty', 'France: Poster and plate']],
    ['launch|opening|my business|my shop|our shop|our cafe|brand', 'launch', ['Megaphone', 'Star burst', 'Rocket', 'Light bulb'], ['Weeklies and reportage', 'Switzerland: Strict grid']],
    ['portfolio|my work|resume', 'portfolio', ['Camera', 'Pencil', 'Paintbrush', 'Sparkles'], ['Couture minimal', 'Switzerland: Strict grid']],
    ['school|college|class magazine|campus', 'school', ['Books', 'Graduation cap', 'Pencil', 'Atom'], ['Story magazines for children', 'Modern design and the arts']]
  ];
  // Parts people ask for, and the page that answers each
  const PARTS = [
    ['contents|index page|table of contents', 'contents'], ['letter|editors note|editor note|editorial|welcome note|from the editor', 'letter'], ['interview|interviews|q and a|q&a|conversation|talk with', 'talk'],
    ['recipe|recipes|how to|howto|tutorial|guide|steps|diy|instructions|tips', 'steps'], ['photos|photo spread|gallery|pictures|photo essay|lookbook|collage', 'grid'], ['quote|quotes|sayings', 'quote'],
    ['story|stories|feature|article|articles|essay', 'opener'], ['profile|profiles|spotlight', 'side'], ['review|reviews|opinion|column|columns|news', 'columns'], ['poster|centrefold|centerfold|full page picture|big picture', 'full'], ['back cover|last page', 'back']
  ];
  const COLOURS = { red: 0, crimson: 355, scarlet: 8, orange: 28, saffron: 36, yellow: 52, gold: 45, golden: 45, lime: 85, green: 130, emerald: 155, teal: 180, turquoise: 175, cyan: 190, blue: 215, navy: 230, indigo: 245, purple: 275, violet: 270, lilac: 280, magenta: 310, pink: 335, rose: 345, maroon: 350, brown: 25 };
  const NUMBERS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
  const PLACES = 'india|mumbai|bombay|delhi|bangalore|bengaluru|kolkata|calcutta|chennai|madras|hyderabad|pune|jaipur|goa|kerala|punjab|gujarat|rajasthan|kashmir|assam|lucknow|ahmedabad|kochi|mysore|varanasi|shimla|manali|ladakh|london|paris|tokyo|kyoto|new york|brooklyn|chicago|lagos|nairobi|cairo|istanbul|dubai|singapore|bangkok|hong kong|shanghai|seoul|sydney|melbourne|toronto|vancouver|berlin|amsterdam|lisbon|porto|madrid|barcelona|rome|milan|venice|mexico city|havana|rio|sao paulo|buenos aires|lima|cape town|marrakech|accra|manila|jakarta|hanoi|kathmandu|colombo|dhaka|karachi|lahore';
  const LITTLE = new Set('a an the my our your his her their its of and or in on for to with about some all that this is are be me we i it very really'.split(' '));

  /* ---------------------------------------------------------------- READING THE REQUEST */
  function read(said) {
    let s = oneLine(said).slice(0, 600);
    const out = { said: s, name: '', head: '', pages: 12, parts: [], styles: [], colour: null, hue: null, audience: '', occasion: null, place: '', subject: '', topic: '' };
    const whole = s;
    const take = (re, fn) => { s = s.replace(re, (...m) => { const keep = fn ? fn(...m) : ''; return ' ' + (keep || '') + ' '; }); };

    take(/\b(?:called|named|titled|title(?: is|:)|name(?: is|:))\s+["“'‘]?([^"”'’,.;:]{2,40}?)["”'’]?(?=\s+(?:with|about|in|for|and|that|featuring)\b|\s*[,.;:]|\s*$)/i, (m, n) => { out.name = n.trim(); });
    take(/\bheadline\s*(?:is|:|saying|that says)?\s*["“']?([^"”.;]{2,60}?)["”']?(?=\s*[.;,]|\s+(?:with|in|and)\b|\s*$)/i, (m, n) => { out.head = n.trim(); });
    if (!out.name) take(/["“]([^"”]{2,40})["”]/, (m, n) => { out.name = n.trim(); });

    take(/\b(\d{1,2}|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)[\s-]*(?:pages?|pager|spreads?)\b/i, (m, n) => { out.pages = Math.max(1, Math.min(24, NUMBERS[n.toLowerCase()] || +n)); });
    if (/\b(one|single)[\s-]*page(r)?\b|\bjust (a|the) cover\b|\bcover only\b|\ba poster\b/i.test(whole)) out.pages = 1;
    else if (/\b(short|small|mini|little|quick) (magazine|zine|one|issue|booklet)\b|\bmini[\s-]?zine\b/i.test(whole)) out.pages = 8;
    else if (/\b(long|big|thick|full|huge) (magazine|zine|one|issue|booklet)\b/i.test(whole)) out.pages = 16;

    OCCASION.forEach(o => { if (!out.occasion && new RegExp('\\b(?:' + o[0] + ')\\b', 'i').test(whole)) out.occasion = o; });
    PARTS.forEach(([words, page]) => { if (any(words).test(whole)) out.parts.push(page); });
    STYLE.forEach(([words, cats]) => { if (any(words).test(whole)) out.styles.push({ words, cats }); });
    if (!out.styles.length) FEEL.forEach(([words, cats]) => { if (any(words).test(whole)) out.styles.push({ words, cats, feel: true }); });
    const colour = Object.keys(COLOURS).find(c => new RegExp('\\b(?:in|make it|with|use|colou?rs?)\\s+(?:a |soft |bright |dark |deep |pale )?' + c + '\\b|\\b' + c + '\\s+(?:and \\w+\\s+)?(?:colou?rs?|theme|palette|tones?)\\b', 'i').test(whole));
    if (colour) { out.colour = colour; out.hue = COLOURS[colour]; }
    take(/\b(?:and\s+)?(?:make it|in|with|using)\s+(?:a\s+|soft\s+|bright\s+|dark\s+|deep\s+|pale\s+)?(?:red|crimson|scarlet|orange|saffron|yellow|gold|golden|lime|green|emerald|teal|turquoise|cyan|blue|navy|indigo|purple|violet|lilac|magenta|pink|rose|maroon|brown)(?:\s+and\s+\w+)?(?:\s+(?:colou?rs?|theme|palette|tones?))?(?=\s*[,.;]|\s*$|\s+(?:with|for|and)\b)/gi);

    // Instructions about how it looks are not part of what it is about
    out.styles.forEach(({ words }) => take(new RegExp('\\b(?:in\\s+(?:a|an|the)?\\s*|with\\s+(?:a|an)?\\s*|make it\\s+)?(?:' + words.split('|').map(w => w.replace(/ /g, '[ -]?')).join('|') + ')(?:[\\s-]+(?:style|styled|look|theme|themed|vibe|vibes|aesthetic|design|inspired|feel))\\b|\\bin\\s+(?:a|an)\\s+(?:' + words + ')\\s*(?=[,.;]|$)|\\bmake it\\s+(?:' + words + ')\\b', 'gi')));
    take(/\bfor\s+((?:(?:my|our|the)\s+(?:best\s+|little\s+|big\s+)?(?:mum|mom|mother|dad|father|parents|sister|brother|friends?|grandma|grandpa|grandmother|grandfather|partner|wife|husband|girlfriend|boyfriend|teacher|class|team|family|daughter|son|kids|neighbours|neighbors|colleagues))|kids|children|students|beginners|everyone|adults|teenagers|teens|seniors)(?=\s*[,.;]|\s+(?:with|in|and)\b|\s*$)/i, (m, who) => { out.audience = who.trim(); });
    // "with recipes, an interview and a quiz" is a list of parts
    // Longest first, so "recipes" is not read as "recipe" with a stray s
    const partWords = '(?:' + (PARTS.map(p => p[0]).join('|') + '|quiz|quizzes|game|games|puzzle|puzzles').split('|').sort((a, b) => b.length - a.length).join('|') + ')\\b';
    take(new RegExp('\\b(?:with|including|include|add|plus|featuring|that has|and also)\\s+(?:(?:a|an|some|the|lots of|\\d+|two|three)\\s+)?(?:' + partWords + ')(?:(?:\\s*,\\s*|\\s+and\\s+|\\s*&\\s*|\\s+plus\\s+)(?:(?:a|an|some|the)\\s+)?(?:' + partWords + '))*', 'gi'));
    out.games = /\b(quiz|quizzes|game|games|puzzle|puzzles|interactive)\b/i.test(whole);

    take(/^\s*(?:hey|hi|yo|ok|okay)?[\s,]*(?:please\s+)?(?:can|could|will|would)?\s*(?:you\s+)?(?:please\s+)?(?:i(?:'d)?\s+(?:want|need|would like|like)\s+(?:to\s+(?:make|create)\s+)?|make|create|design|build|generate|give|do|write|start)?\s*(?:me\s+|us\s+)?(?:a|an|the|my|one)?\s+/i);
    // "a calm Japanese zine": words about the design sit in front of the word magazine
    const looks = [...STYLE.map(q => q[0]), ...FEEL.map(q => q[0]), Object.keys(COLOURS).join('|')].join('|').split('|').sort((a, b) => b.length - a.length).map(w => w.replace(/ /g, '[ -]?')).join('|');
    const front = new RegExp('\\b(?:' + looks + ')(?:[\\s,-]+(?:and\\s+)?)(?=(?:(?:short|small|mini|little|quick|long|big|thick|full|huge|new)\\s+)?(?:magazine|zine|mag|booklet|issue|lookbook|newsletter|catalogue|catalog|portfolio)\\b)', 'i');
    for (let k = 0; k < 4 && front.test(s); k++) take(front);
    // ...or trail after it: ", black and white", "from the 1970s"
    take(new RegExp('(?:[,;]\\s*(?:(?:in|with)\\s+)?|\\bfrom\\s+the\\s+)(?:' + looks + ')\\s*(?=[,.;]|$)', 'gi'));
    take(/\b(?:(?:short|small|mini|little|quick|long|big|thick|full|huge|new)\s+)?(?:magazine|zine|mag|booklet|issue|lookbook|newsletter|catalogue|catalog|portfolio)\b(?:\s+(?:that\s+is\s+|which\s+is\s+)?(?:all\s+about|about|on|for|of|covering))?/gi);
    take(/^\s*(?:all\s+about|about|on|for|of)\b/i);
    if (out.pages === 1) take(/\b(?:just\s+)?(?:a\s+|the\s+)?(?:one[\s-]*page(?:r)?|cover(?:\s+only)?|poster)\b(?:\s+(?:about|on|for|of))?/gi);

    // Where it is set
    const known = s.match(new RegExp('\\b(?:in|from|around|of|across|to)\\s+(' + PLACES + ')\\b', 'i')) || s.match(/\b(?:in|from|around|across)\s+([A-Z][a-z]{2,}(?:\s+[A-Z][a-z]+)?)/);
    if (known) { out.place = known[1].split(' ').map(cap).join(' '); if (s.replace(known[0], ' ').trim().length > 2) s = s.replace(known[0], ' '); }
    let subject = oneLine(s).replace(/\s+([,.;:!?])/g, '$1').replace(/^[,.;:!?\s-]+|[,.;:!?\s-]+$/g, '').replace(/^(?:about|on|for|of|and|with)\s+/i, '').replace(/\s+(?:and|with|in|on|for|of|about|that|it|make|to|from|the)$/i, '');
    subject = subject.split(/[.;!?]/)[0].trim();
    const words = subject.split(' ');
    while (words.length > 1 && LITTLE.has(words[0].toLowerCase()) && words[0].toLowerCase() !== 'my' && words[0].toLowerCase() !== 'our') words.shift();
    while (words.length > 1 && LITTLE.has(words[words.length - 1].toLowerCase())) words.pop();
    subject = words.slice(0, 8).join(' ');
    if (!subject || LITTLE.has(subject.toLowerCase())) subject = out.occasion ? out.occasion[1] : out.place || '';

    // A capital that is only there because it began the sentence goes back to small
    const first = subject.split(' ')[0];
    if (first && whole.startsWith(first) && /^[A-Z][a-z]+$/.test(first) && !new RegExp('^(?:' + PLACES + '|diwali|holi|eid|christmas|onam|pongal|navratri)$', 'i').test(first) && subject !== out.name) subject = first.toLowerCase() + subject.slice(first.length);
    // The kind of subject: the first thing named counts most
    const lead = (subject || whole).split(/\b(?:and|with|in|for|but)\b|[,;.]/i)[0];
    let best = 0;
    Object.entries(TOPIC).forEach(([k, list]) => {
      const found = (whole.match(new RegExp(any(list).source, 'gi')) || []).length;
      const score = found ? found + (any(list).test(lead) ? 3 : 0) : 0;
      if (score > best) { best = score; out.topic = k; }
    });
    out.subject = subject || (out.topic ? out.topic.toLowerCase() : 'small good things');
    return out;
  }

  /* ---------------------------------------------------------------- THE DESIGN */
  const hueOf = (h) => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; if (!d) return null; return 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4); };
  const TOPIC_CATS = { Fashion: ['Fashion', 'Beauty'], Food: ['Food'], Travel: ['Travel', 'Places'], Music: ['Music'], Sport: ['Sport'], Tech: ['Technology', 'Science'], Nature: ['Nature', 'Ocean'], Games: ['Technology', 'Decades'], Home: ['Interiors', 'Architecture'], Cars: ['Sport', 'Decades'] };
  function design(brief, themes, pick) {
    // A named design wins, then the occasion, then the subject
    const named = brief.styles.filter(q => !q.feel).sort((a, b) => a.cats.length - b.cats.length)[0] || brief.styles[0];
    const cats = named ? named.cats : brief.occasion ? brief.occasion[3] : TOPIC_CATS[brief.topic] || null;
    let pool = cats ? themes.filter(t => cats.includes(t.cat)) : themes;
    if (!pool.length) pool = themes;
    if (brief.hue !== null) {
      const gap = (t) => { const h = hueOf(t.colors[2]); if (h === null) return 180; const d = Math.abs(h - brief.hue) % 360; return d > 180 ? 360 - d : d; };
      let close = pool.filter(t => gap(t) < 18);
      // Nothing that colour in this design: keep the colour and look everywhere
      if (!close.length) close = themes.filter(t => gap(t) < 14);
      if (close.length) pool = close;
    }
    return pick(pool);
  }

  /* ---------------------------------------------------------------- THE WORDS
     {s} subject, {S} with a capital, {p} person, {P} with a capital, {l} place */
  const HEADS = ['All about\n{s}', 'The {s}\nissue', 'Why {s}\nmatters', 'For the love\nof {s}', '{S},\nup close', 'In praise\nof {s}', 'Start with\n{s}', 'Deep into\n{s}', '{S}\nright now', 'Our year\nof {s}', 'Meet the\n{s} people', 'More {s},\nplease', '{S}\nwithout fuss', 'The quiet joy\nof {s}', 'Everything\n{s}', '{S}:\na field guide'];
  const DECKS = ['Stories, pictures and practical notes about {s}', 'What we learned by paying close attention to {s}', 'The people, the places and the small details of {s}', 'A warm, honest look at {s}', 'Everything we wanted to know about {s} and were afraid to ask', 'Notes from the people who live and breathe {s}', 'For anyone who has ever fallen for {s}', 'How {s} gets made, shared and remembered', 'The good parts, the hard parts and the funny parts', 'Read it slowly, then go and try something'];
  const FEATS = [['First steps', 'How to begin with {s}'], ['The people', 'Who keeps {s} going'], ['Up close', 'The details most of us miss'], ['A day with a {p}', 'From first light to last'], ['Small wins', 'Five that changed everything'], ['Old and new', 'What has changed, what has not'], ['Ask us anything', 'Your questions on {s}'], ['The kit', 'What you need, and what you do not'], ['Mistakes we made', 'So you can skip them'], ['Where to go', 'Places worth the journey'], ['In pictures', '{S} as we saw it'], ['A short history', 'How {s} got here'], ['The big debate', 'Two sides, one table'], ['Weekend project', 'Finished by Sunday night'], ['Letters', 'You told us about {s}'], ['Next', 'Where {s} goes from here']];
  const OPENERS = ['It starts early, before the phones and the questions. Somebody puts the kettle on and, for one quiet hour, {s} has their whole attention.', 'Ask around about {s} and you will be sent to the same door. Knock twice. The {p} inside has been waiting to talk about it.', 'The first thing you notice is the noise, then the care underneath it. Nothing about {s} happens by accident here.', 'We came for an hour and stayed until dark. That tends to happen around {s}.', 'There is a table, a chair with a short leg and a list on the wall. This is where a surprising amount of {s} begins.', 'Nobody planned for it to become a whole issue. Then we started looking properly at {s}.'];
  const MIDDLES = ['“People think {s} is about having the right things,” says the {p} we came to meet. “Mostly it is about noticing.”', 'The method is simple enough to say and slow to learn: look, try, look again, change one thing.', 'By midday there are notes everywhere. Half will be thrown out, and nobody seems sorry about it.', 'What surprised us was how much of {s} happens between people, in passing, over something to drink.', 'Every regular has a different first memory of it, and each one insists theirs is the right way to start.', 'There are rules, though you will not find them written down. Be patient. Share what you know. Put things back.', 'The newest person in the room asks the best question, and for a moment everybody stops to think.', '“I did it badly for two years,” the {p} says, cheerfully. “Those were good years.”', 'Money helps less than you would expect. Time helps more than anyone admits.', 'The thing you would never photograph turns out to be the thing that holds it all together.'];
  const SUBHEADS = ['Start with what you have', 'The part nobody sees', 'What it asks of you', 'The turning point', 'A better way round', 'Who it is for', 'The long middle', 'Keep what works'];
  const CLOSERS = ['We asked what they would tell someone who wants to begin. “Begin,” they said. “Then ring me.”', 'As we left, the light was going and nobody had noticed. They were still talking about {s}.', 'It is not a grand story. It is a good one, and it is still going on this week.', 'If you take one thing from these pages, take this: you are allowed to start small.', 'Come back in a year. They promise it will be different, and better, and probably louder.'];
  const QA = [['How did {s} find you?', 'By accident. I was helping out for a week and somebody forgot to tell me to go home.'], ['What do people get wrong about it?', 'They wait until they are ready. Nobody is ready. You learn with your sleeves rolled up.'], ['What does a good day look like?', 'One small thing that works the way I hoped. That will carry me for a week.'], ['And a bad one?', 'Everything looks fine and feels wrong. I stop, I eat something, I try again tomorrow.'], ['What would you tell a beginner?', 'Copy someone you admire. You will get it wrong in your own way, and that part is yours.'], ['What do you never skip?', 'Cleaning up. The next start is half done if the last one ended properly.'], ['Who taught you?', 'A neighbour with more patience than sense. I try to be that for somebody now.'], ['Has it changed much?', 'The tools have. The feeling when it comes right has not moved an inch.'], ['Why does it matter?', 'Because people make time for it when they have none to spare.'], ['What is next?', 'Something smaller. I would like to do one thing so well that I can stop explaining it.']];
  const LETTERS = ['Dear reader,\nThis issue began as an argument about {s}, and nearly ended as one. Everyone here has an opinion.', 'Dear reader,\nI did not expect to care this much about {s}. Then the pictures came in and I lost an afternoon.', 'Hello,\nWe made this for people who want to know {s} properly, without being talked down to.', 'Dear friend,\nEvery so often a subject refuses to fit on one page. This time it was {s}.'];
  const LETTER_MID = ['What we agreed on in the end was simple. The people worth writing about are the ones who carry on when nobody is watching.', 'So we went to find them, asked plain questions and wrote down what they said.', 'Some of it is practical and some of it is only here because it made us smile.', 'You will find things to try tonight, and a few to think about for much longer.'];
  const LETTER_END = ['Read it slowly. Fold the corners. Lend it to somebody who will not give it back.\nSee you next time.', 'If we missed something, tell us. The next issue is already on the table.', 'Thank you for reading. Now go and make something.'];
  const QUOTES = ['You do not find time for {s}. You take it, and you do not give it back.', 'The secret is that there is no secret, only Tuesdays.', 'I fell for {s} slowly, and then all at once.', 'Do it badly first. It is the only door in.', 'Nobody remembers perfect. They remember that you turned up.', 'Keep the part that made you smile and fix the rest.', 'Small and finished beats large and imagined.', 'The best thing about {s} is who you meet on the way.'];
  const CAPTIONS = ['A quiet moment, somewhere near {s}.', 'The {p} at work, not looking up.', 'What the table looked like by four o’clock.', 'Proof that it happened.', 'The detail everybody walks past.', 'Left as we found it.'];
  const STEPS = {
    Food: [['Read the whole recipe', 'Then clear the counter.'], ['Gather everything', 'Chop before any heat goes on.'], ['Build the flavour slowly', 'Onions first, patience second.'], ['Taste as you go', 'Salt a little, then check.'], ['Rest it, then serve', 'Five minutes makes it better.']],
    Travel: [['Pick one place', 'Not five. One, properly.'], ['Book the first night only', 'Leave room for a good rumour.'], ['Pack half', 'Then take something out.'], ['Walk before you ride', 'The map makes sense on foot.'], ['Write three lines a day', 'You will want them later.']],
    Fashion: [['Empty one shelf', 'See what you really own.'], ['Choose a base', 'One colour you never tire of.'], ['Try three ways', 'Same piece, different partners.'], ['Mend before you buy', 'A button takes five minutes.'], ['Wear it out of the door', 'Confidence is the last layer.']],
    Music: [['Listen to one song twice', 'The second time, follow the bass.'], ['Clap the beat', 'Before you play a note.'], ['Learn four chords', 'Most of the world lives there.'], ['Record yourself', 'It is kinder than you think.'], ['Play for one person', 'Then two.']],
    Sport: [['Warm up properly', 'Five minutes, every time.'], ['Start easy', 'You should be able to talk.'], ['Fix one thing', 'Form first, speed later.'], ['Write it down', 'Progress hides from memory.'], ['Rest on purpose', 'It is part of the training.']],
    Home: [['Clear one corner', 'Finish it before the next.'], ['Measure twice', 'Write the numbers down.'], ['Light first', 'Move the lamp before the sofa.'], ['Try it for a week', 'Live with it, then decide.'], ['Add one living thing', 'A plant will do.']],
    any: [['Clear the table', 'You need more room than you think.'], ['Lay everything out', 'Look before you touch.'], ['Do the hard part first', 'The rest will feel like a rest.'], ['Stop and check', 'A minute now saves an hour.'], ['Finish it', 'Then show somebody.']]
  };
  const PEOPLE = { Food: ['cook', 'the kitchen'], Travel: ['guide', 'the last stop'], Fashion: ['tailor', 'the workroom'], Music: ['drummer', 'the back room'], Sport: ['coach', 'the bottom pitch'], Tech: ['engineer', 'the workshop'], Nature: ['ranger', 'the old path'], Games: ['designer', 'the arcade'], Home: ['joiner', 'the front room'], Cars: ['mechanic', 'the garage'] };
  const ART_FOR = { Food: ['Chai glass', 'Plate and cutlery', 'Noodle bowl', 'Mango'], Travel: ['Aeroplane', 'Map pin', 'Compass', 'Suitcase'], Fashion: ['Dress', 'Sunglasses', 'High heel', 'Handbag'], Music: ['Music note', 'Vinyl record', 'Headphones', 'Guitar'], Sport: ['Football', 'Trophy', 'Running shoe', 'Medal'], Tech: ['Laptop', 'Light bulb', 'Gear', 'Rocket'], Nature: ['Leaf', 'Butterfly', 'Daisy', 'Bird'], Games: ['Chess knight', 'Star burst', 'Sparkles', 'Trophy'], Home: ['Armchair', 'Potted plant', 'Desk lamp', 'House'], Cars: ['Truck', 'Gear', 'Signpost', 'Compass'] };

  // Cover lines sit in narrow columns, so they are short and do not repeat the subject
  const COVER_LINES = [['First steps', 'Start here'], ['The people', 'Who makes it'], ['Up close', 'What we missed'], ['One full day', 'Dawn to dusk'], ['Small wins', 'Five of them'], ['Old and new', 'What changed'], ['Ask us', 'Your questions'], ['The kit', 'What you need'], ['Mistakes', 'So you need not'], ['Where to go', 'Worth the trip'], ['In pictures', 'As we saw it'], ['Long ago', 'How it began'], ['Two sides', 'The big debate'], ['By Sunday', 'A quick project'], ['Letters', 'You told us'], ['What next', 'The road ahead']];
  // Draws from a list without repeating until the list runs out
  const dealer = (rnd) => (list) => { let left = []; return () => { if (!left.length) { left = list.slice(); for (let i = left.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [left[i], left[j]] = [left[j], left[i]]; } } return left.pop(); }; };

  function writer(brief, rnd = Math.random) {
    const [person, spot] = PEOPLE[brief.topic] || ['organiser', 'the meeting room'];
    const s = brief.subject, where = brief.place ? ' in ' + brief.place : '';
    const fill = (t) => t.replace(/\{S\}/g, cap(s)).replace(/\{s\}/g, s).replace(/\{P\}/g, cap(person)).replace(/\{p\}/g, person).replace(/\{l\}/g, brief.place || spot);
    const deal = dealer(rnd), CL = deal(COVER_LINES), H = deal(HEADS), D = deal(DECKS), F = deal(FEATS), O = deal(OPENERS), M = deal(MIDDLES), SH = deal(SUBHEADS), C = deal(CLOSERS), Q = deal(QUOTES), CAP = deal(CAPTIONS), L = deal(LETTERS), LM = deal(LETTER_MID), LE = deal(LETTER_END);
    const clip = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') : t;
    // A long subject makes short, general headlines, so covers stay readable
    // "More my garden, please" is not English: some shapes need a subject without "my"
    const owned = /^(my|our|your|the|a|an)\b/i.test(s), draw = () => { let t = H(); for (let i = 0; i < 8 && owned && /^(More|Meet|Everything|Our)\b/.test(t); i++) t = H(); return fill(t); };
    const head = () => { let h = draw(); for (let i = 0; i < 6 && h.replace('\n', ' ').length > 34; i++) h = draw(); return h.length > 44 ? cap(clip(s, 30)) : h; };
    // Four different middle paragraphs, even when the list starts again part way
    const middles = () => { const got = []; while (got.length < 4) { const t = M(); if (!got.includes(t)) got.push(t); } return got.map(fill); };
    const story = () => { const m = middles(); return [fill(O()), m[0], '# ' + SH(), m[1], m[2], '# ' + SH(), m[3], fill(C())].join('\n'); };
    const talk = () => dealer(rnd)(QA), steps = () => (STEPS[brief.topic] || STEPS.any).map(([h, t], i) => '# ' + (i + 1) + '  ' + h + '\n' + t).join('\n');
    const audience = brief.audience ? ' Made for ' + brief.audience + '.' : '';
    function words(layout, cover, n) {
      if (cover) {
        const w = { headline: brief.head || head(), deck: brief.audience ? fill(D()) + ', for ' + brief.audience : fill(D()) + where, kicker: brief.occasion ? brief.occasion[1] + ' issue' : brief.place ? brief.place + ' special' : 'Special issue' };
        for (let k = 0; k < 4; k++) w['l' + k] = CL().join('\n');
        return w;
      }
      const f = F().map(fill), q = talk(), pairs = [q(), q(), q(), q()];
      return {
        headline: { contents: 'Inside', letter: brief.occasion ? 'Happy\n' + brief.occasion[1] : 'Hello', talk: 'Ten minutes with a ' + person, steps: 'How to start', grid: 'In pictures', back: 'See you\nnext time', quote: 'Quote' }[layout] || f[0],
        deck: layout === 'back' ? 'The next issue is already on the table.' + audience : layout === 'grid' ? cap(s) + where + ', as we found it.' : f[1],
        kicker: { letter: 'From the editor', talk: 'The interview', steps: 'How to' }[layout] || (brief.place || 'Feature'),
        byline: layout === 'letter' ? 'The editor' : layout === 'quote' ? 'A ' + person + where : 'Words and pictures by you',
        body: layout === 'letter' ? [fill(L()), fill(LM()), fill(LM()), LE()].join('\n') : layout === 'talk' ? pairs.map(([a, b]) => '# ' + fill(a) + '\n' + fill(b)).join('\n') : story(),
        quote: fill(Q()), caption: fill(CAP()), steps: steps(), mark: '“'
      };
    }
    return { words, fill, person };
  }

  // Which pages, in what order: what was asked for is always in, then a balanced rest
  function pages(brief, cover) {
    const n = brief.pages;
    if (n < 2) return [cover];
    const back = n >= 4 || brief.parts.includes('back'), room = n - 1 - (back ? 1 : 0);
    const asked = brief.parts.filter(p => p !== 'back'), rest = ['contents', 'letter', 'opener', 'side', 'grid', 'talk', 'columns', 'quote', 'steps', 'full'];
    const chosen = asked.slice(0, room);
    rest.forEach(p => { if (chosen.length < room && !chosen.includes(p) && !(p === 'contents' && n < 5)) chosen.push(p); });
    const extra = ['opener', 'side', 'grid', 'columns', 'quote', 'full'];
    for (let i = 0; chosen.length < room; i++) chosen.push(extra[i % extra.length]);
    const order = ['contents', 'letter', 'opener', 'side', 'grid', 'talk', 'columns', 'quote', 'steps', 'full'];
    chosen.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    return [cover, ...chosen, ...(back ? ['back'] : [])];
  }

  // The drawings that suit this request: the occasion first, then words that name one, then the subject
  function drawings(brief, clip) {
    const said = brief.said.toLowerCase(), found = Object.entries(clip).filter(([name, a]) => (name + ' ' + a.words).toLowerCase().split(' ').some(w => w.length > 3 && new RegExp('\\b' + esc(w) + 's?\\b').test(said))).map(([name]) => name);
    return [...new Set([...(brief.occasion ? brief.occasion[2] : []), ...found.slice(0, 6), ...(ART_FOR[brief.topic] || ['Sparkles', 'Asterisk', 'Star burst', 'Loop arrow'])])].filter(n => clip[n]);
  }

  return { read, design, writer, pages, drawings, TOPIC, STYLE, OCCASION, PARTS, PEOPLE };
})();

/* The button: reads the sentence, builds the pages, and says what it did */
window.StudioMagazineAutoUI = function (api) {
  'use strict';
  const { $, el, btn, D, mag, T, apply, ART } = api, A = window.StudioMagazineAuto;
  const pick = (l) => l[Math.floor(Math.random() * l.length)], oneLine = (s) => String(s || '').replace(/\s+/g, ' ').trim(), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  let busy = false;

  // A clear square for a drawing, away from words and pictures, tried from the corners inwards
  function spot(pg, size) {
    const H = api.H(), blocked = pg.items.filter(i => i.type !== 'shape' || i.text !== undefined || i.kind === 'barcode' || i.kind === 'clip' || i.kind === 'burst').map(i => api.boxOf(i, pg));
    const xs = [100 - size - 3, 3, 100 - size - 14, 14, 50 - size / 2], ys = [3, H - size - 8, H * 0.5 - size / 2, H - size - 22, H * 0.28];
    for (const y of ys) for (const x of xs) if (!blocked.some(b => x < b.x + b.w + 1 && x + size + 1 > b.x && y < b.y + b.h + 1 && y + size + 1 > b.y)) return { x, y };
    return null;
  }

  async function make() {
    const input = $('zineSay'), out = $('zineHeard'), go = $('zineMake');
    if (busy) return;
    if (!oneLine(input.value)) { out.textContent = 'Say what you want first, for example: an 8 page Diwali magazine about sweets, with recipes.'; input.focus(); return; }
    busy = true; go.disabled = true; out.textContent = 'Making your magazine…';
    try {
      const brief = A.read(input.value), w = A.writer(brief), theme = A.design(brief, T.list, pick);
      const topic = D.TOPICS[brief.topic] ? brief.topic : 'Home';
      await api.loadFonts();
      api.start(topic, A.pages(brief, D.COVERS[theme.format] ? theme.format : D.TOPICS[topic].cover));
      const m = mag();
      const named = brief.name || brief.subject.split(' ').filter(q => !/^(a|an|the|my|our|of|and|in|for)$/i.test(q)).slice(0, 3).map(cap).join(' ').slice(0, 26).trim();
      m.words.masthead = named; m.named = true;
      m.words.strap = brief.occasion ? 'The ' + brief.occasion[1] + ' issue' : brief.place ? cap(brief.subject) + ', ' + brief.place : 'All about ' + brief.subject;
      m.pages.forEach((p, i) => { p.words = w.words(p.layout, !i, i); });
      await apply(theme);
      // Parts of the look that the words did not exist for yet
      m.pages.forEach(p => {
        api.build(p, p.layout);
        // A page that is too full loses a paragraph at a time until everything fits
        for (let k = 0; k < 8 && api.overflows(p) && p.words.body; k++) {
          const parts = p.words.body.split('\n');
          if (parts.length < 4) break;
          // Takes the paragraph before the ending; a heading left with nothing under it goes too
          parts.splice(parts.length - 2, 1);
          if (parts[parts.length - 2].startsWith('# ')) parts.splice(parts.length - 2, 1);
          p.words.body = parts.join('\n').replace(/\n# [^\n]*(?=\n# )/g, '');
          api.build(p, p.layout);
        }
      });
      const art = A.drawings(brief, ART.CLIP);
      let placed = 0, at = 0;
      m.pages.forEach((p, i) => {
        if (!i || !art.length || ['grid', 'full'].includes(p.layout)) return;
        const size = ['back', 'quote'].includes(p.layout) ? 18 : 11, where = spot(p, size);
        if (!where) return;
        p.items.push({ id: 'a' + Date.now().toString(36) + at, type: 'shape', kind: 'clip', art: art[at++ % art.length], own: true, key: 'xa' + i + at, x: +where.x.toFixed(1), y: +where.y.toFixed(1), w: size, h: size, color: p.layout === 'quote' ? 'paper' : p.layout === 'back' ? 'accent2' : 'accent' });
        placed++;
      });
      if (brief.games && api.playful) api.playful();
      api.go(0); api.done();
      const bits = [m.pages.length + (m.pages.length === 1 ? ' page' : ' pages'), 'design “' + theme.name + '” (' + theme.cat + ')', placed ? placed + ' drawings' : ''].filter(Boolean);
      out.textContent = 'Made ' + bits.join(', ') + '. The words are a first draft: press any of them on the page to change it.';
    } catch (err) {
      out.textContent = 'That did not work: ' + ((err && err.message) || err);
      if (window.Guard) window.Guard.say('The magazine could not be made. Your earlier pages can be brought back with Undo.');
    } finally { busy = false; go.disabled = false; }
  }
  $('zineMake').addEventListener('click', make);
  $('zineSay').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); make(); } });
  const tries = ['An 8 page Diwali magazine about sweets, with recipes and a quiz', 'Street food in Mumbai called Night Bites, bollywood style', 'A minimal Japanese zine about my garden', 'Wedding magazine for my sister in blue and gold, with photos'];
  const row = $('zineTries');
  if (row) tries.forEach(t => row.append(btn(t, () => { $('zineSay').value = t; $('zineSay').focus(); })));
};
