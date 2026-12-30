/* The prompt library: things to ask the studio, each with several ways of saying it. The first wording in a row
   is the one that gets run; typing any of the others does exactly the same. */
window.StudioPrompts = (function () {
  'use strict';
  const BOOK = {
    'Your photo': [
      'fix my photo|make my picture look better|sort this photo out|clean up the image|enhance my pic|this photo looks bad',
      'what is wrong with my photo|check my photo|rate my picture|critique this image|is this photo any good',
      'make it feel like a cold winter|give it a frosty mood|make it wintry|i want a chilly look',
      'make it feel like a warm summer|give it a sunny mood|make it summery|i want a hot day look',
      'add text to my photo|put words on the picture|write on my photo|i want lettering on the image',
      'save the photo|download my picture|export the image|keep this photo'
    ],
    'Make a magazine': [
      'make me a magazine about street food|create a street food zine|design a magazine on street eats|i need a food mag about roadside stalls',
      'make a 12 page wedding zine in blue and gold|twelve pages about our wedding, blue and gold|design a blue and gold wedding booklet of 12 pages',
      'a punk zine about skateboarding|make a loud diy zine on skating|skateboard fanzine, punk style',
      'a calm minimal magazine about gardens|make a quiet, simple garden journal|design a clean magazine on plants',
      'a bollywood magazine about movie nights|make a filmi glossy about cinema|design a retro hindi film magazine',
      'open magazine|magazine maker|i want to design pages|take me to the zine maker'
    ],
    'Add things in 3D': [
      'add a tabla pair|put a tabla pair in|i want a tabla pair|place some tabla drums',
      'add an auto rickshaw|bring in an auto rickshaw|i need an auto in the scene|put a tuk tuk in',
      'add a chai kettle|put a tea kettle in the scene|i want a chai pot|place a kettle of chai',
      'add a brass telescope|put a telescope in|i want a spyglass on a stand|place a telescope',
      'add 3 barrels|put three barrels in|i need a few barrels|drop in three casks',
      'add a banana car|put a banana car in|spawn a banana car|bring me a car shaped like a banana',
      'add an alien to the scene|put an alien in|bring in an alien|i want a visitor from space'
    ],
    'Scenes and films': [
      'surprise me|you pick|dealer\'s choice|show me something cool|anything you like|i cannot decide',
      'parody spy film|spoof a spy movie|make fun of spy films|a silly secret agent one',
      'another one|more like that|give me another|one more|same again but different',
      'make it funnier|more comedy|make it sillier|i want to laugh more',
      'make it scarier|more horror|make it spookier|frighten me a bit',
      'make it night|turn it to night|make it dark outside|night time|let the sun go down fully',
      'make it sunset|golden hour|evening light|sun going down',
      'move it to the beach|take us to the seaside|set it on the sand|shift the scene to the coast',
      'write a script about a lighthouse|give me dialogue about a lighthouse|what would they say in a lighthouse',
      'plan a story about a lighthouse|outline a film about a lighthouse|three acts about a lighthouse',
      'shot list for my dog|what should i film with my dog|which shots do i need for my dog',
      'build it|make that one|do that|yes build that'
    ],
    'Cars': [
      'drive it on sand 4wd|take the car for a spin on sand|floor it across the dunes|go driving on sand with all four wheels',
      'crash it into a wall|smash the car into a wall|wreck it on a wall|ram the wall',
      'headlights on, purple underglow|lights on with a purple glow underneath|switch on headlights and purple neon',
      'remove the cars|get rid of the cars|clear the cars away|no more cars'
    ],
    'Editing a film': [
      'tighten it up|speed up the pacing|it drags, cut the fat|make it snappier',
      'let the shots breathe|slow the pacing down|hold each shot longer',
      'cut the worst shot|drop the weakest clip|bin the boring one',
      'start with the best bit|stronger opening|hook them first',
      'add an instant replay|show that again in slow motion|run it back',
      'add a speed ramp|fast then slow then fast',
      'freeze the ending|stop on the last frame|end on a still',
      'make it loop|so it plays round forever|join the end to the start',
      'add cinema bars|black bars top and bottom|letterbox it',
      'add film grain|make it grainy|old film texture',
      'add a vignette|darken the edges|dim the corners',
      'add a countdown|count people in|three two one at the start',
      'add follow for more|put an end card on|ask them to follow at the end',
      'mute the clips|music only|silence the camera sound',
      'shuffle the shots|mix up the order|random order please',
      'reverse the order|play the shots backwards|last shot first',
      'teal and orange look|blockbuster colours|that teal orange grade',
      'vintage look|make it look old school|retro colours',
      'black and white look|take the colour out|monochrome it',
      'use flash transitions|white flash between shots',
      'glitch transitions|glitchy cuts between shots',
      'make it shorter|trim it down|it is too long',
      'make it longer|stretch it out|it is too short',
      'big yellow subtitles at the top|large yellow captions up top|huge yellow words above',
      'use the Lobster font|set the words in Lobster|change the lettering to Lobster',
      'remove the words|take the captions off|delete the subtitles',
      'undo the edit|put the film back how it was|take back that cut'
    ],
    'Sharing': [
      'save the video|export the movie|give me the video file|render my film',
      'post it to tiktok|put it on tiktok|share it to tiktok|upload this to tiktok',
      'write a caption about my trip|words to post under my trip|describe my trip for a post',
      'titles about my dog|name ideas for a dog video|what should i call my dog film',
      'hashtags about skating|tags for a skating clip|which hashtags for skateboarding',
      'plan my posts for the week|a posting calendar|what do i post each day'
    ],
    'Help': [
      'help|what can you do|show me your tricks|list everything|what are my options',
      'walk me through it|hold my hand|guide me step by step|i am new here',
      'what should i do next|i am stuck|help me decide|where do i go from here',
      'my computer is slow|it is laggy|this is an old laptop|make it run faster',
      'best quality|highest quality please|make it 4k|full power',
      'undo that|go back one|take that back|oops'
    ]
  };
  const norm = (t) => String(t || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    // politeness around the edges is still the same request
    .replace(/^(?:(?:hey|hi|ok|okay|yo|bro|please|pls|plz|can you|could you|will you|would you|can u|i want you to|i need you to|i would like you to|go ahead and) )+/, '').replace(/(?: (?:please|pls|plz|thanks|thank you|for me|now))+$/, '');
  const ROWS = Object.entries(BOOK).flatMap(([group, rows]) => rows.map(r => ({ group, ways: r.split('|') })));
  const map = new Map(); ROWS.forEach(r => r.ways.forEach(w => map.set(norm(w), r.ways[0])));
  const canon = (text) => map.get(norm(text)) || null;

  // The window that lists them
  function panel(api) {
    const { el, button, dialog } = window.StudioPresets, box = dialog('promptDialog', 'Prompt library');
    const search = el('input', 'field'), list = el('div', 'stack'), say = el('p', 'hint', ROWS.length + ' things to ask, ' + ROWS.reduce((n, r) => n + r.ways.length, 0) + ' ways of saying them. Press one to do it.');
    search.placeholder = 'Search, for example magazine'; search.setAttribute('aria-label', 'Search the prompt library');
    function fill() {
      const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const hit = ROWS.filter(r => words.every(w => (r.group + ' ' + r.ways.join(' ')).toLowerCase().includes(w)));
      list.replaceChildren(...[...new Set(hit.map(r => r.group))].map(g => {
        const d = el('details', 'sec'), sum = el('summary'), body = el('div', 'sec-body stack'); d.open = !!words.length; sum.append(el('h3', '', g)); d.append(sum, body);
        hit.filter(r => r.group === g).forEach(r => { const one = el('div', 'stack'); one.append(button(r.ways[0], () => { box.d.close(); api.run(r.ways[0]); }, 'btn block'), el('p', 'hint', 'Or say: ' + r.ways.slice(1).join(' · '))); body.append(one); });
        return d;
      }));
      if (!hit.length) list.append(el('p', 'hint', 'Nothing with those words. Try a shorter search.'));
    }
    search.addEventListener('input', fill); box.body.append(say, search, list);
    return { open: () => { fill(); box.d.showModal(); search.focus(); } };
  }
  return { ROWS, canon, norm, panel };
})();
