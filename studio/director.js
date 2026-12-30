/* Director for MosaicScope Studio. Type a paragraph, check the plan it reads out of it, and press Make.
   It also holds 70 written scenes. Everything is worked out on this device from the words themselves:
   it looks for places, people, feelings, actions and quoted lines. It is not an AI model. */
window.StudioDirector = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets, state = api.state;
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  // Which of the 360 faces: each kind of person has its own thirty
  const KINDS = { Woman: 0, Man: 30, Child: 60, Elder: 90, Strong: 120, Monster: 270, Alien: 300, Gentle: 150, Elegant: 180, Punk: 210, Elf: 240, Cartoon: 330 };
  // many ways of naming each place; the first that fits wins, so the narrower ones come before the wider ones
  const PLACES = { 'Living room': /living ?room|sitting room|drawing room|lounge|\bhome\b|house|sofa|couch|\bflat\b|apartment/, Kitchen: /kitchen|cook|dinner|breakfast|lunch|canteen|pantry/, Bedroom: /bedroom|\bbed\b|sleep|wake|dorm|nursery/, Classroom: /class|school|teacher|lesson|college|tuition|lecture/, Office: /office|\bwork\b|\bboss\b|meeting|\bdesk\b|\bbank\b|clinic|\bvet\b|surgery|lost property/, Park: /\bpark\b|picnic|garden|playground|\blawn\b|maidan/, Forest: /forest|woods|jungle|camp|fortune teller|fortune telling/, 'City street': /street|\bcity\b|\btown\b|alley|\bshop|road|market|bazaar|bazar|\bgully\b|chai ?stall|tea ?stall|tapri|railway|\btrain\b|platform|car ?wash|rooftop|terrace|downtown|pavement|sidewalk/, Beach: /beach|\bsea\b|seaside|shore|coast|ocean|\bsand\b|island/, 'Snowy village': /snow|winter|christmas|\bice\b|frosty|himalaya/, 'Theatre stage': /theat|\bstage\b|comedy|audition|auditorium|auction/, 'Music video': /music|concert|\bclub\b|disco|\bband\b|\bsing|\bgig\b|dance floor/, Castle: /castle|\bking\b|queen|knight|dragon|medieval|dungeon|palace|\bfort\b|escape room/, 'Space station': /\bspace\b|station|\bship\b|rocket|orbit|starship/, 'Moon base': /\bmoon\b|\bmars\b|planet|lunar|crater/, Farm: /\bfarm|\bbarn\b|\bcow\b|tractor|village field|paddy|orchard/, 'Birthday party': /birthday|\bparty\b|\bcake\b|celebration/, 'Film studio': /\bfilm\b|movie set|camera crew|shooting set/, 'Plain studio': /\bplain\b|\bblank\b|empty (room|space|studio)/ };
  const LIGHTS = { Day: ['studio', 1.8, '#ffffff'], Sunset: ['sky', 2, '#ffb070'], Night: ['studio', 0.55, '#7d9cff'], Scary: ['studio', 1.1, '#ff3b30'], Dreamy: ['sky', 1.6, '#e3b0ff'], Toxic: ['studio', 1.2, '#7dff6a'] };
  const ACTS = [['dance', /\bdanc|disco/], ['run', /\brun|chase|flee|escape/], ['walk', /\bwalk|stroll|arriv/], ['punch', /punch|fight|battle|\bbox/], ['jump', /\bjump|leap/], ['wave', /\bwave|hello|greet|goodbye/], ['cheer', /cheer|\bwins?\b|celebrat|\bscore/], ['clap', /\bclap|applau/], ['zombie', /zombie|undead/], ['sneak', /sneak|creep|\bhid(e|ing)\b|stealth/]];
  const FEELS = [['Angry', /angry|furious|fight|shout|rage|battle/], ['Sad', /\bsad|\bcry|goodbye|lonely|\bmiss/], ['Surprised', /surpris|shock|\bwow\b|suddenly|scream/], ['Smug', /smug|villain|evil|\bplot|secret/], ['Happy', /happy|\bjoy|laugh|\blove|party|\bfun\b/]];
  const TALK = { Happy: ['This is the best day ever.', 'I could not agree more.', 'Look how good this is.', 'Stay a little longer.'], Angry: ['You knew, and you said nothing.', 'Do not tell me to calm down.', 'This ends tonight.', 'Say that again.'], Sad: ['I kept your chair for you.', 'It is quieter than I thought.', 'I did not want it to go this way.', 'Write to me.'], Surprised: ['Wait. Did that just happen?', 'You have got to see this.', 'That was not there before.', 'How long have you been standing there?'], Smug: ['Everything is going to plan.', 'You never checked the drawer.', 'I did try to warn you.', 'Do sit down.'], Calm: ['Here we are, then.', 'Take your time.', 'Tell me what you saw.', 'We will manage.'] };

  /* ---------------------------------------------------------------- READING THE PARAGRAPH */
  function read(text) {
    const t = text.toLowerCase(), seed = Math.abs([...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));
    const quoted = (text.match(/[“"][^“”"]{2,120}[”"]/g) || []).map(q => q.slice(1, -1));
    // The spoken words are left out when looking for places and people
    const s = t.replace(/[“"][^“”"]*[”"]/g, ' ');
    const place = Object.keys(PLACES).find(k => PLACES[k].test(s)) || 'Living room';
    const light = /\bnight|midnight|\bdark|moonlit/.test(s) ? 'Night' : /sunset|evening|dusk|golden hour|sundown/.test(s) ? 'Sunset' : /scary|horror|blood|haunt|creepy/.test(s) ? 'Scary' : /dream|magic|fairy/.test(s) ? 'Dreamy' : /toxic|radio|slime|\blab\b/.test(s) ? 'Toxic' : 'Day';
    const people = [], count = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, 2: 2, 3: 3, 4: 4 };
    const re = /\b(?:(a|an|one|two|three|four|2|3|4)\s+)?(?:(?!and\b|or\b|with\b)\w+\s+)?(women|woman|girls?|lady|ladies|queens?|witch(?:es)?|men|man|boys?|guys?|kings?|knights?|children|child|kids?|baby|grandm\w+|grandp\w+|grandd?ad|grann?y|gran|punks?|elves|elf|fairies|fairy|cartoons?|monsters?|ogres?|zombies?|aliens?|wrestlers?|soldiers?|people|friends)\b/g;
    for (let m; (m = re.exec(s)) && people.length < 4;) {
      const w = m[2], plural = /^(women|girls|ladies|men|boys|guys|kings|knights|children|kids|monsters|ogres|zombies|aliens|punks|elves|fairies|cartoons|wrestlers|soldiers|people|friends|queens|witches)$/.test(w);
      const kind = /^(child|children|kids?|baby|boys?|girls?)$/.test(w) ? 'Child' : /grand|\bold\b/.test(m[0]) ? 'Elder' : /monster|ogre|zombie/.test(w) ? 'Monster' : /alien/.test(w) ? 'Alien' : /punk/.test(w) ? 'Punk' : /^(elf|elves|fairy|fairies)$/.test(w) ? 'Elf' : /cartoon/.test(w) ? 'Cartoon' : /wrestler|soldier|knight/.test(w) ? 'Strong' : /^(women|woman|lady|ladies|queens?|witch(es)?)$/.test(w) ? 'Woman' : /^(men|man|guys?|kings?)$/.test(w) ? 'Man' : null;
      for (let i = 0, n = count[m[1]] || (plural ? 2 : 1); i < n && people.length < 4; i++) people.push(kind || (people.length % 2 ? 'Man' : 'Woman'));
    }
    if (!people.length) people.push('Woman', 'Man');
    const mood = (FEELS.find(f => f[1].test(s)) || ['Calm'])[0], act = ACTS.filter(a => a[1].test(s)).map(a => a[0]);
    const lines = quoted.length ? quoted : [...Array(Math.max(2, people.length))].map((_, i) => TALK[mood][(seed + i) % TALK[mood].length]);
    const hits = /shoot|\bshot|blaster|\bgun|blood|wound|chainsaw|arrow|\bstab|slash/.test(s) ? (/chainsaw|slash/.test(s) ? 'Chainsaw' : /arrow|\bbow\b/.test(s) ? 'Longbow' : 'Toy blaster') : '';
    const cam = /handheld|hand[ -]held|shaky|found footage|documentary/.test(s) ? 'Handheld' : 'Steady';
    const shape = /tiktok|\breels?\b|\bshorts\b|vertical|phone/.test(s) ? 'Tall' : /\bsquare\b/.test(s) ? 'Square' : 'Keep my photo';
    const title = (text.match(/(?:called|titled)\s+[“"]?([^.“”",]{2,40})/i) || [])[1] || '';
    return { place, light, people: people.map((kind, i) => ({ kind, body: '', act: act[i % Math.max(1, act.length)] || 'chat', face: (seed + i * 7) % 30 })), mood, lines, hits, cam, shape, title: title.trim(), music: /dance|party|concert|disco/.test(s) ? 'Happy' : /scary|horror|\bnight/.test(s) ? 'Spooky' : 'Chill' };
  }

  /* ---------------------------------------------------------------- THE WRITTEN SCENES
     Title | place | who | light | mood | action | first line | second line. W woman, M man, C child, E elder, S strong, X monster, A alien */
  const BOOK = `The Last Biscuit|Kitchen|WM|Day|Angry|chat|There was one biscuit. One.|I was looking after it for you.
Night Shift|Office|M|Night|Calm|idle|The printer started on its own again.|It is printing my name.
Beach Reunion|Beach|WW|Sunset|Happy|wave|You still walk like you own the sand.|I do. I have papers.
The Audition|Theatre stage|MW|Day|Surprised|chat|You want me to cry as a teapot?|A disappointed teapot.
Castle Ransom|Castle|SE|Night|Smug|chat|The crown for the recipe.|Keep the crown. The soup stays.
Lost in the Pines|Forest|MW|Night|Surprised|sneak|That tree was on our left before.|Trees do not move. Do they?
Moon Delivery|Moon base|WA|Day|Happy|wave|Parcel for Crater Nine.|We ordered that in 1969.
Snow Day|Snowy village|CC|Day|Happy|jump|No school for a week!|I am never taking this hat off.
Farm Uprising|Farm|EX|Sunset|Angry|chat|Get off my pumpkins.|They asked me to stay.
Rooftop Goodbye|City street|MW|Sunset|Sad|idle|Your bus is the next one.|Let it go past.
The Mirror Speaks|Bedroom|WX|Scary|Smug|chat|You are not my reflection.|I have been practising.
Exam Panic|Classroom|MW|Day|Surprised|chat|Question one is a drawing of a goose.|So is question two.
Space Plumber|Space station|MA|Day|Calm|idle|Your pipes are upside down.|There is no up here.
Birthday Ambush|Birthday party|WMC|Day|Happy|cheer|Surprise!|I live here. I let you in.
Director's Cut|Film studio|EM|Day|Angry|chat|Cut! Who ate the prop banana?|It was a very good prop.
Disco Grandparents|Music video|EE|Dreamy|Happy|dance|My knee says no.|Your knee is outvoted.
The Interview|Office|WA|Day|Calm|chat|Where do you see yourself in five years?|On your planet, in charge.
Dragon Rent|Castle|SX|Sunset|Angry|punch|The cave is three months behind.|I have been paying in bones.
Ghost Roommate|Living room|MW|Night|Calm|idle|You left the tap running.|I have not had hands since 1840.
Camp Stories|Forest|ECC|Night|Smug|chat|And the hook was still on the door.|Grandad, we have zips.
Zombie Brunch|Kitchen|XW|Day|Happy|zombie|Table for one. Raw.|We do a very rare egg.
The Heist|Office|MWM|Night|Smug|sneak|The safe is behind the calendar.|Which month?
Mars Picnic|Moon base|WM|Sunset|Sad|idle|I miss rain.|I will pour the kettle on your head.
Yard Sale|Park|EM|Day|Calm|chat|How much for the lamp?|It comes with the genie.
Boxing Day|Theatre stage|SS|Day|Angry|punch|Twelve rounds, then tea.|Make it six. I am hungry.
Wedding Nerves|Bedroom|WE|Day|Surprised|chat|I cannot find the other shoe.|You are standing in it.
The Oracle|Castle|EW|Dreamy|Calm|chat|You will meet a tall stranger.|I asked about parking.
Street Magician|City street|MC|Day|Surprised|clap|Is this your card?|How is it inside a sandwich?
Lab Accident|Space station|WX|Toxic|Surprised|jump|The sample has grown legs.|And opinions.
Lighthouse Keeper|Beach|E|Night|Sad|wave|Forty years and no ship waved back.|Tonight one did.
Bake Off|Kitchen|WWM|Day|Smug|clap|My sponge has never sunk.|It has never risen either.
Alien Exchange Student|Classroom|AC|Day|Happy|wave|On my world, lunch eats you.|Ours is only a bit like that.
The Duel|Snowy village|MM|Sunset|Angry|chat|Ten paces.|My legs are short. Make it twenty.
Vampire Dentist|Office|XW|Scary|Smug|chat|Open wide.|You go first.
Rain Check|Living room|MM|Night|Sad|idle|You never came to the game.|I watched from the car.
Harvest Dance|Farm|WME|Sunset|Happy|dance|The barn has not shaken like this in years.|Is it meant to lean?
Stowaway|Space station|CA|Night|Surprised|sneak|Do not tell them I am aboard.|I am also not aboard.
Royal Taster|Castle|MW|Day|Calm|chat|The stew is safe, your majesty.|Then why are you green?
Gym Legend|Film studio|SM|Day|Happy|cheer|One more rep for the camera.|The camera is exhausted.
Missing Cat|Park|WC|Sunset|Sad|walk|Call her name again.|She only comes when you insult her.
Stand-up Disaster|Theatre stage|M|Day|Smug|wave|You have been a wonderful chair.|Both of you.
Midnight Snack|Kitchen|C|Night|Surprised|sneak|The fridge light knows.|The fridge light tells nobody.
Time Traveller|City street|EW|Toxic|Surprised|run|What year is this?|The expensive one.
The Recruit|Moon base|SW|Day|Angry|chat|You call that a salute?|In low gravity it is a ballet.
Forest Witch|Forest|WC|Scary|Smug|chat|Have you tried the gingerbread?|I have read this one.
Penthouse Offer|Office|MW|Sunset|Smug|chat|Name your price.|Your chair, and you leaving it.
Ice Fishing|Snowy village|ME|Night|Calm|idle|Three hours, no fish.|Best day of my year.
Superhero Laundry|Bedroom|S|Day|Sad|idle|The cape shrank.|It is a very brave scarf now.
Karaoke Final|Music video|WM|Dreamy|Happy|dance|That was my song.|Then you should have sung it better.
Haunted Audition|Film studio|WX|Scary|Surprised|jump|The monster costume is great.|What costume?
The Neighbour|Living room|EM|Day|Angry|chat|Your hedge is in my airspace.|Your gnome started it.
Desert Island|Beach|MA|Day|Calm|chat|Are you rescue?|I was hoping you were.
Science Fair|Classroom|CC|Toxic|Surprised|jump|Mine is a volcano.|Mine is the reason we should leave.
The Coronation|Castle|CE|Day|Happy|cheer|Do I have to wear the whole crown?|Only on the outside.
Last Train|City street|WM|Night|Sad|walk|Say it before the doors close.|The doors have opinions about timing.
Tractor Chase|Farm|EM|Day|Angry|run|Bring back my tractor!|It is a very slow getaway.
Moonlight Proposal|Park|MW|Night|Happy|idle|I had a speech.|Skip to the ring.
Alien Landlord|Living room|AM|Dreamy|Smug|chat|Rent is due in moons.|Which of your moons?
Monster Therapy|Office|XE|Day|Sad|chat|Nobody screams for the right reasons any more.|And how does that make you feel?
Pirate Radio|Space station|MW|Night|Calm|chat|Is anyone out there listening?|Only your mum. Turn it down.
The Food Critic|Birthday party|EW|Day|Smug|chat|The cake lacks ambition.|It is a cake for a six year old.
Night at the Museum Shop|Film studio|MX|Scary|Surprised|run|The mannequin blinked.|You blinked first.
Green Room|Theatre stage|WW|Day|Calm|idle|How do you stop your hands shaking?|I give them something to hold.
Sandcastle War|Beach|CCE|Day|Angry|run|That was the west wing!|The tide is on my side.
Cabin Fever|Snowy village|WMM|Night|Surprised|chat|Who moved the matches?|The moose.
Robot Butler|Living room|ME|Day|Calm|chat|Your tea, sir. It is soup.|Carry on.
Galactic Court|Space station|AAE|Dreamy|Angry|chat|The accused parked on a comet.|It was not signposted.
The Comeback|Music video|E|Sunset|Happy|dance|They said I was finished.|I was only sitting down.
Graveyard Shift|Forest|SX|Scary|Calm|zombie|You dig, I will hold the lamp.|You are what I was digging up.
End Credits|Film studio|WMEC|Sunset|Happy|wave|That is a wrap, everyone.|Can we go home now?
Elevator Truce|Office|MM|Day|Angry|idle|Press any floor you like, I am not speaking to you.|You pressed all of them.
Soup Diplomacy|Kitchen|AW|Day|Calm|chat|Your envoy has fallen in the minestrone.|Then we are at war, and also hungry.
Paper Planes|Classroom|CE|Day|Happy|cheer|It flew all the way to the clock!|Do it again before I remember I am the teacher.
Sock Parliament|Bedroom|WM|Day|Angry|chat|There are nine left socks and no right ones.|The washing machine has a government now.
Bench Statues|Park|EE|Day|Calm|idle|If we do not move, the pigeons will think we are famous.|One already asked for my autograph.
Owl Census|Forest|SE|Night|Calm|sneak|Forty one owls, and one man in a coat.|Do not count me. I am off duty.
Parking Meter Opera|City street|M|Sunset|Sad|wave|Seven minutes late, and you give me a ticket.|I had brought you coins.
Jellyfish Verdict|Beach|WC|Day|Surprised|jump|The jellyfish winked at me.|It has no eyes. Start running anyway.
Yeti Manners|Snowy village|XW|Day|Happy|clap|I have been practising saying please.|Say it again, without the growl.
Curtain Trouble|Theatre stage|C|Day|Surprised|wave|I am a tree and nobody told me when to stop.|Keep being a tree. They love you.
Encore for Nobody|Music video|S|Night|Sad|idle|The crowd went home an hour ago.|Then this one is for the mop.
Moat Inspector|Castle|WM|Day|Smug|chat|Your moat has failed on crocodiles.|They are on their lunch.
Gravity Lesson|Space station|CW|Dreamy|Happy|jump|I poured the juice and it stayed there.|Drink it before it gets ideas.
Crater Golf|Moon base|MM|Day|Happy|cheer|That ball is not coming back.|Put it down as a hole in one.
Scarecrow Union|Farm|XE|Sunset|Angry|chat|We want hats, breaks and fewer crows.|You may have one of the three.
Candle Arithmetic|Birthday party|EC|Night|Happy|clap|How many candles is that?|Enough to need the fire brigade.
Green Screen Blues|Film studio|AM|Toxic|Sad|idle|I was hired to be invisible.|Then why can I see you crying?
White Room Riddle|Plain studio|WW|Day|Surprised|chat|Where did the walls go?|I think they were never paid for.
Remote Hostage|Living room|CM|Day|Smug|chat|The remote for one biscuit.|Half now, half after the cartoon.
Cereal Prophet|Kitchen|E|Dreamy|Calm|idle|The oat hoops have spelled a warning.|It says buy more milk.
Alarm Clock Duel|Bedroom|W|Night|Angry|punch|You will not ring again.|I have set four of you.
Chalk Ghost|Classroom|XC|Scary|Calm|idle|I have been on this blackboard since 1962.|Could you help with fractions, then?
Sticky Note War|Office|WM|Day|Smug|chat|I labelled my stapler.|I labelled your label.
Kite Rescue|Park|SC|Day|Happy|jump|Hold my ankles and count to three.|You are holding my ankles.
Mushroom Door|Forest|WA|Dreamy|Surprised|sneak|There is a letterbox on that toadstool.|Do not read their post.
Umbrella Swap|City street|EW|Night|Calm|walk|That is my umbrella.|Then this is your rain.
Message in a Thermos|Beach|E|Sunset|Sad|wave|If found, please tell Margaret the tea is cold.|I should have written sooner.
Sleigh Trouble|Snowy village|MX|Night|Angry|chat|Your reindeer is double parked.|That is not a reindeer. That is Derek.
Understudy Uprising|Theatre stage|MMW|Scary|Smug|sneak|The lead has locked himself in a wardrobe.|How sad. Pass me the crown.
Triangle Solo|Music video|C|Dreamy|Happy|dance|One ting. I have waited all song.|Make it a loud one.
Siege by Snail|Castle|SW|Day|Calm|chat|The enemy will reach the gate by spring.|Wake me in February.
Airlock Etiquette|Space station|AE|Scary|Surprised|run|You left the outer door on the latch.|At home we just prop it with a shoe.
Flag Argument|Moon base|WWM|Day|Angry|chat|The flag is upside down.|There is no up. We covered this.
Sheep Election|Farm|WC|Day|Happy|cheer|The woolly one has won by a mile.|She promised more gates left open.
Pinata Negotiator|Birthday party|MC|Day|Surprised|punch|The donkey wants to talk terms.|I have a stick and no patience.
Stunt Pigeon|Film studio|EX|Day|Smug|clap|My bird does his own falls.|He flew off. That is not falling.
The Silent Treatment|Living room|WW|Night|Sad|idle|We have not spoken since the jigsaw.|I found the last piece in my coat.
Dough Escape|Kitchen|SC|Toxic|Surprised|run|The bread dough has reached the hallway.|Bring the big spoon.
Dream Interview|Bedroom|AC|Dreamy|Calm|chat|Why do humans lie down for eight hours?|So the toys can have a turn.
Homework Alibi|Classroom|CA|Day|Smug|chat|My dog did not eat it. My alien did.|It was delicious and mostly wrong.
Coffee Rebellion|Office|S|Day|Angry|punch|Empty pot. Again.|Somebody here has no soul.
Duck Court|Park|MWC|Day|Calm|chat|The duck stands accused of taking a sandwich.|The duck offers no comment.
Lantern Walk|Forest|EC|Night|Happy|walk|Are we lost, Gran?|We are early for somewhere else.
Hot Dog Philosopher|City street|MW|Day|Calm|chat|Is a hot dog a sandwich?|Buy one or move along.
Tide Negotiations|Beach|S|Day|Angry|wave|Not one more inch, ocean.|Fine. You may have the towel.
Snowman Witness|Snowy village|WC|Night|Surprised|sneak|He was facing the other way.|He has your scarf on now.
Ventriloquist Strike|Theatre stage|EX|Day|Angry|chat|I will be doing my own talking tonight.|Then who is moving my lips?
Armour Fitting|Castle|MC|Day|Happy|clap|A saucepan helmet, sir knight.|It still smells of custard. Perfect.
Comet Wish|Space station|WM|Dreamy|Sad|idle|I wished us home.|Look out of the window. Slowly.
Rover Funeral|Moon base|EW|Sunset|Sad|wave|He was a good little wheelie machine.|He is beeping. Cancel the flowers.
Egg Count|Farm|M|Day|Surprised|chat|Twelve hens and thirty eggs.|Somebody is showing off.
Balloon Animal Crisis|Birthday party|XC|Day|Sad|chat|I can only make snakes.|Then it is a snake party.
Laugh Track|Film studio|WM|Toxic|Smug|cheer|The audience is a button.|Press it. I need this.
Fort Treaty|Living room|CCM|Sunset|Happy|cheer|Grown-ups may enter on their knees.|I demand a cushion and a snack.
Recipe Feud|Kitchen|EEW|Day|Angry|chat|Your mother never used nutmeg.|She used it to spite yours.
Night Light|Bedroom|CX|Night|Calm|idle|Are you the monster under my bed?|I am. I am frightened of the one in the wardrobe.
Robot Recital|Music video|AW|Dreamy|Happy|dance|I have learned your dance called the Sprinkler.|Nobody must ever know who taught you.
Last Page|Plain studio|E|Sunset|Calm|wave|Every story I had, I have told twice.|Then sit down and hear one of mine.
Lost Property|Office|AE|Night|Surprised|chat|One umbrella, two gloves, and me.|Sign here if nobody claims you.
Wrong Door|Plain studio|XM|Scary|Surprised|run|I ordered a haunted house, not a white room.|The deposit does not cover walls.`.trim().split('\n').map(l => l.split('|'));
  const LETTER = { W: 'Woman', M: 'Man', C: 'Child', E: 'Elder', S: 'Strong', X: 'Monster', A: 'Alien' };
  const fromBook = (i) => { const [title, place, who, light, mood, act, a, b] = BOOK[i]; return { title, place, light, mood, lines: [a, b], hits: '', cam: 'Steady', shape: 'Keep my photo', music: mood === 'Happy' ? 'Happy' : mood === 'Smug' || light === 'Scary' ? 'Spooky' : 'Chill', people: [...who].map((c, k) => ({ kind: LETTER[c], body: '', act, face: (i * 11 + k * 17) % 30 })) }; };

  /* ---------------------------------------------------------------- MAKING IT */
  let busy = false;
  async function backdrop(shape) {
    if (shape === 'Keep my photo' && state.image) return;
    const [w, h] = shape === 'Tall' ? [1080, 1920] : shape === 'Square' ? [1080, 1080] : [1920, 1080], c = el('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b3550'); g.addColorStop(1, '#12141c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const b = await new Promise(r => c.toBlob(r, 'image/png')), list = new DataTransfer(); list.items.add(new File([b], 'backdrop.png', { type: 'image/png' }));
    const input = document.getElementById('fileInputImage'); input.files = list.files; input.dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 40 && !(state.imgWidth === w && state.imgHeight === h); i++) await wait(100);
  }
  // A hand-held camera: the body breathes, steps and drifts, the hands tremble, and it trails a little behind a move
  function handheld(jolt) {
    const a = state.anim, people = state.objs3D.filter(e => e.head && !e.hide).length;
    const wave = (t, k) => Math.sin(t * 1.3 + k) * 0.55 + Math.sin(t * 2.9 + k * 2.3) * 0.3 + Math.sin(t * 7.7 + k * 4.1) * 0.15;
    [['x', 0.016], ['y', 0.013], ['roll', 0.8], ['az', 0.55], ['tilt', 0.35]].forEach(([p, amp], k) => {
      const id = 'cam|' + p, track = a.keys[id] || [], next = []; let lag = null;
      for (let f = 0; f < a.frames; f += 2) {
        const t = f / a.fps, base = track.length ? api.valueAt(track, f) : state.cam3[p] || 0;
        lag = lag === null ? base : lag + (base - lag) * 0.45;
        const breath = p === 'y' ? Math.sin(t * 1.6) * 0.006 : 0, step = p === 'y' && people > 2 ? Math.abs(Math.sin(t * 5.6)) * 0.008 : 0;
        const hit = jolt && f >= jolt.f ? Math.exp(-(f - jolt.f) / 6) * Math.sin((f - jolt.f) * 2.4 + k) * jolt.power : 0;
        next.push({ f, v: lag + amp * (wave(t * 2, k * 1.9) + hit * 6) + breath + step, ease: 'smooth' });
      }
      a.keys[id] = next;
    });
  }
  async function make(plan) {
    if (busy) return; busy = true;
    try {
      if (!api.ready()) return;
      api.tool('animate');
      api.toast('Making your scene…');
      await backdrop(plan.shape);
      const n = plan.people.length, name = plan.title || 'My scene';
      const I = { name, world: plan.place, who: plan.people.map(p => (KINDS[p.kind] || 0) + (p.face || 0)), act: plan.people.map(p => p.act), music: plan.music, lines: plan.lines.filter(Boolean).map((l, i) => [i % n, l, plan.mood]), title: plan.title || undefined, light: LIGHTS[plan.light] };
      await api.start(I);
      const team = state.objs3D.filter(e => e.head && !e.hide).slice(-n);
      team.forEach((e, i) => {
        const p = plan.people[i], B = api.FP().BODY;
        if (p.kind === 'Child') { e.kid = true; return; }
        if (p.body && B.TYPES[p.body]) api.FP().dressBody(e, B.TYPES[p.body], true);
        else if (e.body) api.FP().dressBody(e, { male: p.kind === 'Woman' ? 0 : 1 });
      });
      if (plan.cam === 'Handheld') handheld();
      state.obj3DDirty = true; api.render(); api.changed();
      if (plan.hits && window.weapons) { window.weapons.easy(plan.hits); api.toast('Scene ready. Tap where the hits go, then Save video. Children cannot be hit.'); }
      else api.toast('Scene ready. It is playing now.');
    } finally { busy = false; }
  }

  /* ---------------------------------------------------------------- THE BOXES */
  const box = dialog('directorDialog', 'Type it, and I make the scene'), shelf = dialog('bookDialog', BOOK.length + ' written scenes');
  const words = el('textarea', 'field'); words.rows = 5; words.setAttribute('aria-label', 'Describe your movie');
  words.placeholder = 'Two friends on a beach at sunset. One says "You came back." Handheld, for TikTok.';
  const form = el('div', 'stack');
  const select = (label, list, value, fn) => { const l = el('label', 'fld', label), s = el('select', 'field'); list.forEach(v => { const o = el('option', '', v.label || v); o.value = v.value !== undefined ? v.value : v; s.append(o); }); s.value = value; s.addEventListener('change', () => fn(s.value)); l.append(s); return l; };
  function ask(plan) {
    const B = api.FP().BODY, grid = el('div', 'grid2');
    grid.append(select('Place', Object.keys(PLACES), plan.place, v => { plan.place = v; }), select('Light', Object.keys(LIGHTS), plan.light, v => { plan.light = v; }),
      select('Feeling', Object.keys(TALK), plan.mood, v => { plan.mood = v; }), select('Camera', ['Steady', 'Handheld'], plan.cam, v => { plan.cam = v; }),
      select('Video shape', ['Keep my photo', 'Wide', 'Tall', 'Square'], plan.shape, v => { plan.shape = v; }), select('Music', ['Chill', 'Happy', 'Spooky', 'None'], plan.music, v => { plan.music = v; }),
      select('Weapon hits', [{ value: '', label: 'None' }, 'Toy blaster', 'Scatter blaster', 'Longbow', 'Chainsaw'], plan.hits, v => { plan.hits = v; }));
    const cast = el('div', 'stack');
    const drawCast = () => {
      cast.replaceChildren(...plan.people.map((p, i) => { const r = el('div', 'grid2'); r.append(select('Person ' + (i + 1), Object.keys(KINDS), p.kind, v => { p.kind = v; }), select('Body', [{ value: '', label: 'Their own' }, ...Object.keys(B.TYPES)], p.body, v => { p.body = v; }), select('Doing', ['chat', 'idle', 'walk', 'run', 'dance', 'wave', 'clap', 'cheer', 'jump', 'punch', 'sneak', 'zombie'], p.act, v => { p.act = v; })); return r; }));
      const more = el('div', 'row'); if (plan.people.length < 4) more.append(button('Add a person', () => { plan.people.push({ kind: 'Woman', body: '', act: 'chat', face: plan.people.length * 7 }); drawCast(); })); if (plan.people.length > 1) more.append(button('Remove one', () => { plan.people.pop(); drawCast(); })); cast.append(more);
    };
    drawCast();
    const said = el('textarea', 'field'); said.rows = 4; said.value = plan.lines.join('\n'); said.addEventListener('input', () => { plan.lines = said.value.split('\n').map(s => s.trim()).filter(Boolean); });
    const sl = el('label', 'fld', 'What they say, one line each, taking turns'); sl.append(said);
    const tt = el('input', 'field'); tt.value = plan.title; tt.addEventListener('input', () => { plan.title = tt.value; }); const tl = el('label', 'fld', 'Title on screen (optional)'); tl.append(tt);
    form.replaceChildren(el('h4', '', 'Check the plan, change anything, then make it'), grid, cast, sl, tl, button('Make it', () => { box.d.close(); make(plan); }, 'btn primary block'));
    form.scrollIntoView({ block: 'nearest' });
  }
  box.body.append(el('p', 'hint', 'Say where it is, who is in it and what happens. Put spoken words in "quotes". It reads your words on this device; it is not an AI.'), words,
    button('Plan it', () => { if (words.value.trim().length < 4) { api.toast('Type a sentence or two first.'); return; } ask(read(words.value)); }, 'btn primary block'),
    button(BOOK.length + ' written scenes', () => { box.d.close(); shelf.d.showModal(); }, 'btn block'), form);
  const grid = el('div', 'bigbox-grid');
  grid.append(...BOOK.map((s, i) => { const b = button('', () => { shelf.d.close(); box.d.showModal(); ask(fromBook(i)); }, 'card'); b.append(el('strong', '', s[0]), el('span', '', s[1] + ' · “' + s[6] + '”')); return b; }));
  shelf.body.append(grid);
  const open = () => { if (!box.d.open) box.d.showModal(); };
  document.getElementById('panel3D').prepend(button('Type it, and I make the scene', open, 'btn primary block'));
  return { handheld, open, read, make, count: BOOK.length, book: fromBook, KINDS, PLACES, LIGHTS };
};
