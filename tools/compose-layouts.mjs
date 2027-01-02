// Composes studio/maglayouts-more.js: 400 pulp-tradition layouts and 600 more, from page-building rules.
// A candidate is kept only if its words fit, nothing collides, the colours read, and it looks like
// no layout already in the library. Same seed, same file.
//   python3 -m http.server 8765      (from the repository root)
//   node tools/compose-layouts.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
// Many of the layouts this wrote were later retired as repeats and edited out of the file by hand (studio/magretired.js).
// Running it again would bring every one of them back.
if (!process.argv.includes('--force')) { console.log('Not run: this would overwrite studio/maglayouts-more.js and bring back the repeats taken out in January 2027. Pass --force if that is what you want.'); process.exit(1); }
const here = (f) => new globalThis.URL(f, import.meta.url).pathname;
const OUT = here('../studio/maglayouts-more.js');

/* ---------------------------------------------------------------- THE SETS
   id | name | place | paper ink main second | head font | body font | grounds | pictures | ornaments | first words | second words | note */
const PULP = `
aucrime|Australian crime digests|Australia|#f3e9cf #15120f #c8201c #f2b705|Anton|Merriweather|p i a|window side3 tilt bordered duo solid lshape|burst band stripe slash disc|Midnight Harbour Razor Wharf Crooked Dockside Sly Back-lane Neon Rainy Double Silent|Alibi Payoff Witness Caper Ledger Motive Shakedown Informer Verdict Getaway Racket Stakeout|After the 1939 import restrictions Sydney presses filled the news stands with local digests: a loud painted scene, heavy lettering and a flat colour block for the title.
auwestern|Australian westerns|Australia|#f5e4bd #2a1a10 #b8461b #2f6f6a|Alfa Slab One|Merriweather|p a b|solid arch lshape split bordered bands3|hill sun band pennant star|Dusty Red-gum Lonely Iron Saddle Outback Bitter Last Wild Long Burnt Drover's|Trail Ridge Brand Crossing Gulch Muster Ambush Homestead Posse Stockade Canyon Reckoning|Sporting westerns and cattle stories from Australian houses of the 1940s and 50s: a big horizon, slab lettering and a sunburnt two-colour palette.
auromance|Australian romance digests|Australia|#fdf0e6 #3a1224 #d6336c #f4a261|Playfair Display|Lora|p a b|arch circle oval solid polaroid duo|heart ring rays rule scallop|Secret Summer Tender Reckless Moonlit Borrowed Second Stolen Sweet Distant Golden Restless|Promise Letter Harbour Dance Waltz Vow Holiday Suitor Garden Telegram Heiress Nurse|Romance titles of the Australian pulp years: soft shapes round a face, a script-like serif and warm pinks against cream.
auscience|Scientific thrillers|Australia|#e9f1e6 #0d1b2a #e4572e #2ec4b6|Orbitron|Work Sans|i b p|circle ringed solid stagger window grid4|rings rays dots disc triangle|Atomic Lunar Robot Vanishing Seventh Electric Frozen Radio Orbit Cobalt Unknown Solar|Signal Raider Colony Beam Engine Invasion Specimen Station Comet Formula Visitor Depths|The paperback science thriller series of the late 1940s: a planet or disc, technical capitals and one hot colour on deep blue.
auwar|War and air stories|Australia|#efe6d0 #1c2321 #a23b2a #556b2f|Oswald|Source Serif 4|p i b|diag solid strips4 lshape bands3 big2|stripe chevron star band badge|Northern Burning Silent Forward Coastal Desert Jungle Night Broken Iron Final Low|Sortie Patrol Convoy Squadron Beachhead Outpost Signal Crew Raid Flank Bridge Watch|War digests used hard diagonals, service stripes and condensed capitals.
ausport|Ring and turf stories|Australia|#fff6df #161616 #e63946 #1d6f42|Bebas Neue|Inter|p a i|solid trio stack3 split arch film|stripe checker disc burst band|Knockout Photo-finish Twelfth Underdog Muddy Record Champion Rough Final Fast Lucky Heavy|Round Finish Stakes Bout Oval Wicket Jockey Comeback Title Crowd Purse Sprint|Boxing, racing and cricket yarns: scoreboard capitals, checks and bold bands.
nzpulp|Across the Tasman|New Zealand|#f1ead8 #102a2a #d1495b #00798c|Archivo Black|Lora|p b a|solid bordered duo window big2 arch|wave triangle band disc frame|Southern Windward Glacier Harbour Misty Coastal Fernleaf High-country Breaking Salt Quiet Far|Passage Run Sound Crossing Station Tide Landfall Range Reef Lighthouse Voyage Camp|New Zealand read much Australian pulp after its 1938 import controls. Little was found on locally printed pulps, so this set is our own reading of that shelf: sea colours and clean frames.
nzweekly|Coast and bush weeklies|New Zealand|#fbf5e6 #23180f #2b7a4b #e09f3e|DM Serif Display|Merriweather|p i a|grid4 polaroid lshape stack3 solid side3|scallop frame rule dots leaf|Green Morning Hillside Riverbank Orchard Back-country Shearing Evening Township Pioneer Autumn Lakeside|Notebook Almanac Yarn Journal Gazette Errand Gathering Chronicle Holiday Season Picnic Fair|A story-weekly manner for the same years, drawn from general period printing rather than a surviving archive.
jasoosi|Hindi detective pocket books|India|#fff1c9 #1a0f2e #e5243b #0f8b8d|Rozha One|Karla|a p i|window circle tilt diag solid ringed|burst rays slash eye disc|Black Seventh Hidden Crimson Locked Masked Vanished Midnight Poison Double Shadow Last|Room Dagger Mansion Cipher Stranger Necklace Doctor Train Mirror Key Well Bungalow|Jasoosi series such as Jasoosi Duniya: a startled face, a ring of light, huge Devanagari-school lettering in red and yellow. Latin type stands in here.
kahaniyan|Story magazines of the north|India|#fdf3d8 #241409 #d00000 #ffba08|Yeseva One|Crimson Pro|p a b|big2 lshape duo bands3 split side3|band burst stripe frame star|True Strange Bitter Village Scarlet Broken Secret Restless Midnight Fateful Silent Twisted|Story Confession Wedding Inheritance Letter Quarrel Disappearance Promise Trial Rumour Debt Night|Manohar Kahaniyan and its neighbours sold on crude, striking covers with headlines that previewed the stories.
tamilpocket|Tamil pocket novels|Tamil Nadu|#fff4d6 #1b0b2e #ff3d2e #7b2cbf|Bowlby One|Manrope|i a b|solid stack3 tilt circle strips4 mosaic|burst disc stripe rays slash|Super Bumper Terror Tiger Midnight Diamond Danger Rocket Thunder Mystery Action Blazing|Diary Special Mission Detective Murder Chase Island Secret Agent Target Code Warning|The cheap Tamil crime and romance novels later collected by Blaft: loud collage covers, English boast words and hot colour.
shankar|The travelling detective|Tamil Nadu|#f4ecd6 #0e1f26 #c1121f #e9a100|Bungee|Manrope|p i b|window diag lshape oval film big2|globe triangle band badge rule|Globe Foreign Harbour Singapore Desert Alpine Island Express Embassy Silk Coral Jade|Clue Assignment Passport Courier Pursuit Dossier Emerald Rendezvous Suspect Signal Ticket Cargo|After the Tamil detective novels in which Tamilvanan's Shankarlal solves crimes around the world: travel motifs and poster type.
goyenda|Bengali mystery annuals|Bengal|#f7edd5 #13210f #b23a48 #386641|Lobster|Libre Franklin|p b i|arch oval window duo bordered solid|moon frame2 leaf rule dots|Whispering Monsoon Old Ancestral Lamplit Riverside Forgotten Winding Evening Hollow Amber Deserted|House Manuscript Idol Will Footstep Palace Ghat Seal Casket Diary Lantern Courtyard|No sources on goyenda magazine covers turned up, so this is our own reading: annual-style frames, night greens and a lamp-lit window.
usweird|Weird tales manner|United States|#efe2c4 #140d1c #8f2d56 #3ddc97|UnifrakturMaguntia|Lora|i a p|oval circle window ringed solid tilt|moon rays drop frame rule|Pale Hungry Nameless Sunken Violet Whispering Eleventh Hollow Crawling Ashen Forsaken Moonless|Crypt Idol Lamp Door Hour Orchard Staircase Mirror Chant Well Tenant Lantern|Pulp horror and fantasy: one lurid figure in a dark field, dripping or gothic lettering and a story list.
ushero|Hero adventure manner|United States|#fff3c4 #111111 #e10600 #1456d9|Staatliches|Inter|a b p|diag solid big2 strips4 split arch|burst star chevron disc band|Crimson Iron Phantom Sky Thunder Steel Masked Rocket Lightning Golden Night Atomic|Avenger Falcon Ranger Ace Comet Sentinel Fist Wing Shadow Marshal Hawk Rider|Single-character hero pulps: flat saturated colour, slanted stripes and a name set enormous, as cheap wood-pulp paper favoured.
usdetective|Hard-boiled detective manner|United States|#f2e8cf #0b0b0b #d62828 #fcbf49|Oswald|Source Serif 4|p i a|side3 window bordered lshape stack3 solid|slash disc band stripe corner|Cold Cheap Loaded Dead Hot Crooked Blind Rough Quick Dirty Slow Last|Rap Fare Dice Number Dame Gun Alley Fix Tip Squeal Bullet Goodbye|Detective pulps put lettering on a solid block beside the picture so the title stayed readable against a violent scene.`;

const MORE = `
lookbook|Lookbook|Modern|#f6f1ea #151515 #a8563c #7d8c78|Italiana|Manrope|p p i|duo trio stagger solid offset big2|rule ring disc|Linen Tailored Soft Weekend Studio Neutral Slow Crisp Draped Everyday Autumn Fluid|Edit Capsule Fitting Layer Wardrobe Line Study Form Season Muse Drop Rail
fooddesk|Food pages|Modern|#fff6e9 #23160d #e4572e #8ab17d|Fraunces|Lora|p a b|circle grid4 polaroid big2 solid arches|disc scallop dots leaf|Brown-butter Charred Sunday Orchard Salted Slow Market Kitchen Honey Smoked Green Late|Supper Table Recipe Pantry Harvest Loaf Broth Feast Spoon Crumb Plate Picnic
travelmag|Field guides|Modern|#f3efe3 #10232b #1c7293 #f4a259|Bricolage Grotesque|Work Sans|p b i|solid window lshape polaroid bands3 split|triangle wave disc ticket rule|Coastal Northern Slow Overland Island Quiet High Winding Early Open Far Salt|Route Atlas Passage Postcard Ferry Summit Station Harbour Detour Map Crossing Escape
music|Sound and vinyl|Modern|#f4f0e6 #0f0f14 #ff006e #3a86ff|Righteous|Space Mono|i a b|circle ringed strips4 tilt mosaic solid|rings dots bars disc stripe|Analog Reverb Late Static Double Loop Velvet Basement Low Off-beat Neon Raw|Side Session Groove Mix Press Encore Set Track Amp Chorus Bassline Tour
athletic|Sport desk|Modern|#f7f7f2 #0d1117 #ff4d00 #00a676|Teko|Inter|p i a|diag solid strips4 big2 stack3 split|chevron stripe checker band triangle|Fast Heavy Early Long Hill Track Final Cold Open Court Iron Clear|Lap Drill Split Rally Climb Match Sprint Set Lift Race Season Start
architecture|Built form|Modern|#eeece6 #17181a #b5651d #4a6670|Syne|DM Sans|p p b|grid4 offset lshape solid stack3 mosaic|rule grid frame corner|Concrete Quiet Open Brick Glass Stone Courtyard North Raw Vertical Measured Thin|Plan Section Span Volume Facade Threshold Stair Atrium Column Room Yard Frame
poetryq|Poetry quarterly|Modern|#faf6ee #24201c #7a3b69 #5f7a61|Cardo|Lora|p p i|arch oval circle solid offset bordered|rule leaf moon dots|Small Wintering Unsaid Evening River Paper Early Lent Quiet Folded Distant Plain|Psalm Margin Stanza Weather Orchard Letter Vigil Refrain Thaw Harbour Lamp Field
sciencej|Science notebook|Modern|#f1f5f2 #0b1f2a #2a9d8f #e76f51|Big Shoulders Display|Source Serif 4|p i a|circle ringed grid4 window big2 stack3|rings dots grid hex rule|Deep Micro Living Bright Hidden First Strange Fluid Orbital Warm Dense Slow|Cell Signal Orbit Sample Method Tide Spectrum Lattice Neuron Field Theory Trace
minimal|Bare pages|Modern|#fbfaf7 #111111 #d1495b #9a9a9a|Josefin Sans|Manrope|p p p|window offset solid oval duo trio|dot rule square|Still Plain Even Single Bare Calm Clear Pale Open Few Level Soft|Point Line Field Room Note Pause Sheet Edge Margin Rest Space Measure
brutal|Brutalist|Modern|#eaeaea #0a0a0a #ff2a00 #ccff00|Archivo Black|Space Mono|b p a|mosaic grid4 strips4 diag lshape stack3|bars stripe checker band slash|Hard Loud Raw Wrong Block Total Zero Brute Flat Blunt Heavy Harsh|Grid Stack Wall Mass Signal Cut Slab Notice Order Module Error Index
seventies|Seventies warmth|Modern|#f6e7cb #3b1f0f #d9631e #7a8b2a|Shrikhand|Lora|p a b|arch arches circle solid stagger oval|sunrise wave rings scallop disc|Amber Avocado Mellow Sunset Groovy Rust Golden Easy Hazy Warm Lazy Sunny|Daze Drive Porch Current Bloom Revue Hour Ride Jam Weekend Swing Glow
memphis|Memphis play|Modern|#fff8f0 #1b1b3a #ff6b9d #00c2d1|Quicksand|Work Sans|p b p|tilt circle polaroid stagger grid4 offset|triangle dots zigzag disc wave|Bouncy Wiggly Bright Pop Fizzy Jelly Zany Candy Loopy Bubble Confetti Lucky|Party Shape Riot Parade Mixer Doodle Squiggle Club Treat Splash Toybox Fair
punk|Photocopy zine|Modern|#f2f0e9 #0c0c0c #ff3b30 #ffe600|Permanent Marker|Special Elite|p i a|tilt polaroid mosaic diag solid stagger|torn slash burst checker stripe|Torn Noisy Cheap Midnight Stapled Feral Loud Borrowed Broke Squat Riot Spare|Issue Gig Flyer Manifesto Rant Scene Noise Crew Basement Demo Swap Riot
photobook|Photo book|Modern|#f7f5f0 #121212 #8c6d46 #42576b|Cormorant Garamond|DM Sans|p i p|solid window duo bordered offset film|rule corner|Long Northern Family Salt Winter Harbour Ordinary Distant Slow Last Early Inland|Exposure Negative Album Summer Portrait Road Survey Light Archive Return Witness Frame
wedding|Wedding album|Modern|#fbf6f0 #3b2f2f #b08968 #8a9a86|Pacifico|Cormorant Garamond|p p b|arch oval duo arches window bordered|ring leaf heart frame2 rule|Garden Ivory Morning Forever Orchard Candlelit Barefoot Blush Hillside Tender Golden Chapel|Vows Toast Dance Guest Bouquet Promise Aisle Supper Veil Blessing Welcome Keepsake
kids|Young readers|Modern|#fff9e6 #22223b #ef476f #06d6a0|Fascinate Inline|Quicksand|p a b|circle grid4 polaroid stagger arches big2|star cloud wave disc dots|Curious Silly Tiny Brave Sleepy Muddy Giggly Rocket Puddle Jumping Hidden Happy|Club Explorers Puzzle Garden Story Monster Map Picnic Lab Parade Den Treasure
garden|Garden notes|Modern|#f4f1e4 #1f2d1b #6a994e #bc6c25|Amatic SC|Lora|p p a|arch oval grid4 lshape solid circle|leaf scallop ring dots rule|Seed Mossy Early Kitchen Shade Wild Spring Potting Hedge Rainy Sunlit Winter|Bed Almanac Border Cutting Harvest Shed Bloom Trellis Compost Meadow Walk Plot
tech|Screen age|Modern|#eef2ff #0b0f1a #6c5ce7 #00d1b2|Syne|DM Sans|i p a|grid4 mosaic offset ringed lshape stack3|grid dots hex bars rule|Quantum Open Local Signal Synthetic Fast Quiet Remote Open-source Dense Patch Beta|Node Stack Build Loop Kernel Protocol Interface Feed Release System Thread Sandbox
gallery|Gallery catalogue|Modern|#f4f2ee #141414 #c0392b #2d5d7b|Tenor Sans|Manrope|p p i|window offset solid bordered trio duo|rule square corner|Private Second Late Blue Untitled Permanent Loaned Early North Quiet Large Small|Viewing Room Study Work Hanging Loan Survey Canvas Plinth Wing Catalogue Opening
wellness|Slow living|Modern|#f5f1ea #26352f #7f9c8b #d4a373|Italiana|Manrope|p b p|oval arch circle solid stagger window|sunrise wave rings leaf disc|Gentle Morning Quiet Breathing Soft Restful Clear Warm Unhurried Tidal Open Easy|Ritual Rest Stretch Bath Pause Habit Reset Practice Walk Evening Balance Nest
street|Street paper|Modern|#f0ede5 #101010 #f72585 #4cc9f0|Rubik Mono One|Inter|i a p|mosaic diag film tilt big2 strips4|slash burst stripe checker band|Corner Block Late Kerb Rooftop Subway Mural Crosstown Market Bridge Night Lower|Crew Tag Beat Drop Walk Shift Scene Spot Stoop Lane Cipher Run
motor|Motor journal|Modern|#f3efe6 #111418 #c1121f #ffb703|Bebas Neue|Work Sans|p i a|solid diag film split lshape stack3|checker stripe chevron badge band|Open Coastal Classic Late Dirt Chrome Mountain Restored Twin Long Flat Night|Road Engine Garage Rally Piston Lap Bonnet Gear Mile Torque Circuit Drive
cinema|Screen weekly|Modern|#f5ecd9 #13100e #9b111e #d4af37|Limelight|Merriweather|i i p|film solid arch bordered side3 trio|star rays disc rule frame2|Silver Second Lost Midnight Technicolour Silent Matinee Closing Velvet Final Opening Double|Reel Feature Premiere Close-up Marquee Take Screening Cast Scene Picture Matinee Credit
cafe|Café culture|Modern|#f6eee3 #2b1a12 #a65a36 #3d6b66|Caveat|Lora|p a i|polaroid circle duo solid lshape big2|scallop disc rule ring stripe|Corner Early Second Roasted Window Sunday Small Foggy Crowded Slow Neighbour Back-room|Cup Table Roast Counter Regular Pour Crema Bakery Queue Refill Booth Chalkboard`;

const sets = (text, pulp) => text.trim().split('\n').map(l => {
  const [id, name, region, pal, head, body, grounds, pics, orn, w1, w2, note] = l.split('|');
  return { id, name, region, pulp, pal: pal.split(' '), head, body, grounds: grounds.split(' '), pics: pics.split(' '), orn: orn.split(' '), w1: w1.split(' '), w2: w2.split(' '),
    note: note || name + ': composed for MosaicScope from general design practice for this kind of magazine.' };
});
const ALL = [...sets(PULP, true), ...sets(MORE, false)];

/* ---------------------------------------------------------------- RULES */
let seed = 20270102;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const pick = (a) => a[Math.floor(rnd() * a.length)];
const num = (a, b) => Math.round((a + rnd() * (b - a)) * 10) / 10;
const chance = (p) => rnd() < p;
const K = 1.4142; // a page is this many widths tall; y and h below are in percent of height

// Which colour letters read on which
const lum = (hex) => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const colours = (set) => ({ p: set.pal[0], i: set.pal[1], a: set.pal[2], b: set.pal[3], w: '#ffffff', k: '#16140f' });
const readable = (set, ground, min = 3.4) => { const c = colours(set), ok = ['p', 'i', 'a', 'b', 'w', 'k'].filter(k => k !== ground && contrast(c[k], c[ground]) >= min); return ok.length ? ok : [contrast('#ffffff', c[ground]) > contrast('#16140f', c[ground]) ? 'w' : 'k']; };
const other = (set, ground) => { const c = colours(set); const ok = ['a', 'b', 'i', 'p'].filter(k => k !== ground && contrast(c[k], c[ground]) >= 1.6); return ok.length ? pick(ok) : readable(set, ground)[0]; };

const P = (x, y, w, h, f = '') => `p ${r(x)} ${r(y)} ${r(w)} ${r(h)}${f ? ' ' + f : ''}`;
const S = (x, y, w, h, c, k = '') => `s ${r(x)} ${r(y)} ${r(w)} ${r(h)} ${c}${k ? ' ' + k : ''}`;
const r = (v) => Math.round(v * 10) / 10;

// Ways of putting pictures into a box (x, w in widths; y, h in percent)
const PICTURES = {
  solid: (z) => [P(z.x, z.y, z.w, z.h, pick(['', '', 'm', 'd', 'f']))],
  bordered: (z) => [P(z.x + 2, z.y + 1.5, z.w - 4, z.h - 3, 'b')],
  window: (z) => { const dx = z.w * num(0.08, 0.24), dy = z.h * num(0.06, 0.18); return [S(z.x, z.y, z.w, z.h, z.alt), P(z.x + dx, z.y + dy, z.w - 2 * dx, z.h - 2 * dy, pick(['', 'r', 'a', 'm']))]; },
  arch: (z) => [P(z.x + z.w * num(0, 0.18), z.y, z.w * num(0.6, 0.82), z.h, 'a')],
  arches: (z) => { const n = pick([2, 3]), g = 3, w = (z.w - g * (n - 1)) / n; return Array.from({ length: n }, (_, i) => P(z.x + i * (w + g), z.y + (i % 2) * z.h * 0.1, w, z.h * 0.9, 'a')); },
  circle: (z) => { const d = Math.min(z.w, z.h * K); return [P(z.x + (z.w - d) * num(0, 1), z.y, d, z.h, 'o')]; },
  ringed: (z) => { const d = Math.min(z.w, z.h * K), x = z.x + (z.w - d) / 2; return [S(x, z.y, d, z.h, z.alt, 'circ'), P(x + d * 0.09, z.y + z.h * 0.09, d * 0.82, z.h * 0.82, 'o'), ...(chance(0.5) ? [S(x - 4, z.y - 3, d + 8, z.h + 6, z.alt, 'ring')] : [])]; },
  oval: (z) => [P(z.x + z.w * 0.14, z.y, z.w * 0.72, z.h, 'r'), S(z.x, z.y + z.h * 0.62, z.w * 0.24, z.h * 0.3, z.alt, 'circ')],
  tilt: (z) => { const a = pick([-9, -6, -4, 4, 6, 9]); return [S(z.x + z.w * 0.1, z.y + z.h * 0.08, z.w * 0.8, z.h * 0.84, z.alt, '@' + -a), P(z.x + z.w * 0.1, z.y + z.h * 0.08, z.w * 0.8, z.h * 0.84, 'b @' + a)]; },
  duo: (z) => { const s = num(0.38, 0.62), g = pick([1.5, 3]); return [P(z.x, z.y, z.w * s - g / 2, z.h), P(z.x + z.w * s + g / 2, z.y + (chance(0.5) ? z.h * 0.12 : 0), z.w * (1 - s) - g / 2, z.h * 0.88, pick(['', 'm']))]; },
  trio: (z) => { const g = 2, w = (z.w - 2 * g) / 3, off = pick([0, 0.08, -0.08]); return [0, 1, 2].map(i => P(z.x + i * (w + g), z.y + z.h * (off > 0 ? i * off : -(2 - i) * off), w, z.h * (1 - Math.abs(off) * 2), i === 1 ? '' : pick(['', 'm']))); },
  stagger: (z) => [P(z.x, z.y, z.w * 0.46, z.h * 0.56), P(z.x + z.w * 0.52, z.y + z.h * 0.18, z.w * 0.48, z.h * 0.52, 'm'), P(z.x + z.w * 0.14, z.y + z.h * 0.62, z.w * 0.44, z.h * 0.38)],
  grid4: (z) => { const g = pick([1.2, 2.5]), w = (z.w - g) / 2, h = (z.h - g / K) / 2, swap = chance(0.4) ? Math.floor(rnd() * 4) : -1; return [0, 1, 2, 3].map(i => (i === swap ? S(z.x + (i % 2) * (w + g), z.y + Math.floor(i / 2) * (h + g / K), w, h, z.alt) : P(z.x + (i % 2) * (w + g), z.y + Math.floor(i / 2) * (h + g / K), w, h))); },
  stack3: (z) => { const g = 1.4, h = (z.h - 2 * g) / 3, off = num(0, 14); return [0, 1, 2].map(i => P(z.x + (i === 1 ? off : 0), z.y + i * (h + g), z.w - off, h, i === 1 ? 'm' : '')); },
  big2: (z) => { const s = num(0.56, 0.7), g = 2, flip = chance(0.5), bw = z.w * s - g / 2, sw = z.w - bw - g, bx = flip ? z.x + sw + g : z.x, sx = flip ? z.x : z.x + bw + g, h = (z.h - g / K) / 2; return [P(bx, z.y, bw, z.h), P(sx, z.y, sw, h, 'm'), P(sx, z.y + h + g / K, sw, h)]; },
  side3: (z) => { const flip = chance(0.5), bw = z.w * 0.7, sw = z.w - bw - 2, h = (z.h - 2.8) / 3, sx = flip ? z.x : z.x + bw + 2; return [P(flip ? z.x + sw + 2 : z.x, z.y, bw, z.h), ...[0, 1, 2].map(i => P(sx, z.y + i * (h + 1.4), sw, h, 'm'))]; },
  lshape: (z) => { const flip = chance(0.5), w = z.w * 0.62, h = z.h * 0.62; return [P(flip ? z.x + z.w - w : z.x, z.y, w, h), S(flip ? z.x : z.x + w + 2, z.y, z.w - w - 2, h, z.alt), P(z.x, z.y + h + 1.5, z.w, z.h - h - 1.5, pick(['', 'd']))]; },
  split: (z) => { const flip = chance(0.5), w = z.w * num(0.4, 0.6); return [P(flip ? z.x + z.w - w : z.x, z.y, w, z.h), S(flip ? z.x : z.x + w, z.y, z.w - w, z.h, z.alt), P(flip ? z.x + 5 : z.x + w + 5, z.y + z.h * num(0.1, 0.5), z.w - w - 10, z.h * 0.38, 'b')]; },
  strips4: (z) => { const n = pick([4, 5]), g = 1.2, w = (z.w - g * (n - 1)) / n, step = z.h * num(0.03, 0.08), up = chance(0.5); return Array.from({ length: n }, (_, i) => P(z.x + i * (w + g), z.y + (up ? (n - 1 - i) : i) * step, w, z.h - (n - 1) * step, i % 2 ? 'm' : '')); },
  bands3: (z) => { const g = 1.5, a = z.h * num(0.24, 0.5), b = (z.h - a - 2 * g) / 2; return [P(z.x, z.y, z.w, b, 'm'), P(z.x, z.y + b + g, z.w, a), P(z.x, z.y + b + a + 2 * g, z.w, b, 'd')]; },
  mosaic: (z) => { const g = 1.5, a = z.w * 0.58, h = z.h * 0.46, w = (z.w - 2 * g) / 3; return [P(z.x, z.y, a, h), P(z.x + a + g, z.y, z.w - a - g, h, 'm'), ...[0, 1, 2].map(i => P(z.x + i * (w + g), z.y + h + g, w, z.h - h - g, i === 1 ? 'd' : ''))]; },
  polaroid: (z) => [[0, 0.02, 0.54, -7], [0.44, 0.22, 0.54, 6], [0.1, 0.52, 0.54, -3]].map(([dx, dy, w, a]) => P(z.x + z.w * dx, z.y + z.h * dy, z.w * w, z.h * 0.45, 'b @' + a)),
  diag: (z) => [S(z.x - 8, z.y + z.h * 0.35, z.w + 16, z.h * 0.3, z.alt, '@' + pick([-18, -12, 12, 18])), P(z.x + z.w * 0.14, z.y + z.h * 0.06, z.w * 0.72, z.h * 0.88, pick(['b', 'b @5', 'b @-5']))],
  film: (z) => { const n = pick([2, 3]), h = (z.h - (n + 1) * 1.6) / n; return [S(z.x, z.y, z.w, z.h, 'k'), ...Array.from({ length: n }, (_, i) => P(z.x + 7, z.y + 1.6 + i * (h + 1.6), z.w - 14, h, i % 2 ? 'm' : ''))]; },
  offset: (z) => { const dx = pick([-6, 6]); return [S(z.x + z.w * 0.12 + dx, z.y + z.h * 0.08, z.w * 0.7, z.h * 0.92, z.alt), P(z.x + z.w * 0.12, z.y, z.w * 0.7, z.h * 0.9)]; }
};

// Ornaments: drawn first, so words and pictures sit over them
const ORNAMENTS = {
  burst: (c) => [S(pick([2, 74]), num(8, 70), 24, 17, c, 'burst a92')], disc: (c) => [S(pick([-10, 70]), pick([num(-6, 10), num(68, 84)]), 40, 28, c, 'circ')],
  band: (c) => [S(0, pick([0, 97]), 100, 3, c)], stripe: (c) => { const x = pick([0, 94]); return [S(x, 0, 2.4, 100, c), S(x === 0 ? 3.6 : 90.4, 0, 1.2, 100, c)]; },
  slash: (c) => [S(-10, num(10, 70), 120, num(5, 12), c, '@' + pick([-16, -9, 9, 16]))], rays: (c) => [S(5, num(4, 30), 90, 64, c, 'rays a45')], rings: (c) => [S(num(-20, 30), num(0, 40), 90, 64, c, 'ring'), S(num(20, 60), num(40, 70), 44, 31, c, 'ring')],
  rule: (c) => [S(5, 2.4, 90, 0.35, c), S(5, 97, 90, 0.35, c)], frame: (c) => [S(1.5, 1, 97, 98, c, 'frame a90')], frame2: (c) => [S(2, 1.4, 96, 97.2, c, 'frame2')],
  hill: (c) => [S(-12, 84, 80, 22, c, 'hill'), S(40, 88, 74, 18, c, 'hill a80')], sun: (c) => [S(14, 60, 72, 30, c, 'sunrise a80')], sunrise: (c) => [S(0, 76, 100, 24, c, 'sunrise a70')],
  pennant: (c) => [S(0, pick([4, 82]), 36, 8, c, 'pennant')], star: (c) => [S(pick([3, 82]), pick([2, 86]), 14, 10, c, 'star')], heart: (c) => [S(pick([4, 78]), pick([12, 72]), 18, 12, c, 'heart')],
  scallop: (c) => [S(0, 0, 100, 5, c, 'scallop @180'), S(0, 95, 100, 5, c, 'scallop')], dots: (c) => [S(pick([2, 68]), pick([4, 72]), 30, 21, c, 'dotgrid a80')], grid: (c) => [S(pick([0, 60]), pick([0, 62]), 40, 28, c, 'jali a45')],
  ring: (c) => [S(num(2, 55), num(4, 60), 40, 28, c, 'ring')], triangle: (c) => [S(pick([-8, 68]), pick([0, 78]), 40, 22, c, pick(['tri', 'tri @180']))], chevron: (c) => [0, 1, 2].map(i => S(pick([2, 88]), 30 + i * 6, 9, 5, c, 'tri @90')),
  badge: (c) => [S(pick([3, 76]), pick([74, 14]), 21, 15, c, 'badge')], wave: (c) => [S(0, pick([0, 86]), 100, 14, c, 'wave a85')], corner: (c) => [S(0, 0, 22, 2, c), S(0, 0, 2.6, 16, c), S(78, 98, 22, 2, c), S(97.4, 84, 2.6, 16, c)],
  eye: (c) => [S(2, 40, 22, 9, c, 'pill'), S(9, 41.5, 8, 6, 'k', 'circ')], globe: (c) => [S(62, 62, 46, 33, c, 'ring'), S(72, 62, 26, 33, c, 'ring')], moon: (c) => [S(pick([4, 76]), pick([6, 14]), 18, 13, c, 'moon')], leaf: (c) => [S(pick([-2, 80]), pick([8, 80]), 22, 15, c, 'leaf'), S(pick([6, 72]), pick([2, 88]), 14, 10, c, 'leaf @60')], drop: (c) => [0, 1, 2].map(i => S(8 + i * 34, num(1, 5), 7, 7, c, 'drop')),
  checker: (c) => [S(0, pick([0, 91]), 100, 9, c, 'checker a90')], bars: (c) => [S(pick([0, 74]), pick([4, 66]), 26, 24, c, 'bars')], zigzag: (c) => [S(0, pick([1, 88]), 100, 11, c, 'zigzag')], torn: (c) => [S(-3, num(60, 72), 106, num(30, 40), c, 'torn')], square: (c) => [S(pick([6, 86]), pick([6, 90]), 7, 5, c)], dot: (c) => [S(pick([8, 82]), pick([8, 84]), 9, 7, c, 'circ')], hex: (c) => [S(pick([-6, 78]), pick([4, 74]), 28, 20, c, 'hex a70')], cloud: (c) => [S(pick([-4, 72]), pick([6, 76]), 32, 14, c, 'cloud a85')], arrow: (c) => [S(pick([4, 78]), pick([10, 80]), 18, 9, c, 'wedge')],
  ticket: (c) => [S(58, pick([4, 88]), 36, 7, c, 'ticket')]
};

const ground = (set) => pick(set.grounds);
const tone = (set, g, min) => pick(readable(set, g, min));
const orn = (set, g) => { const out = []; if (chance(0.9)) { const a = pick(set.orn); out.push(...ORNAMENTS[a](other(set, g))); if (chance(0.45)) { const b = pick(set.orn.filter(o => o !== a)); if (b) out.push(...ORNAMENTS[b](other(set, g))); } } return out; };
const picsFor = (set, z) => PICTURES[chance(0.72) ? pick(set.pics) : pick(Object.keys(PICTURES))](z);

function cover(set) {
  const g = ground(set), name = tone(set, g), head = tone(set, g), small = tone(set, g, 4), parts = [`bg ${g}`, ...orn(set, g)];
  const align = pick(['', 'c', 'r']), caps = chance(0.5) ? ' U' : '';
  if (chance(0.16)) {
    // Picture to the edges, words on strips of colour
    const strip = pick(['p', 'i', 'a', 'b']), on = tone(set, strip, 4), strip2 = pick(['p', 'i', 'a', 'b', 'k']), on2 = tone(set, strip2, 4);
    const top = chance(0.6), my = top ? num(3, 10) : num(74, 82), hy = top ? num(52, 74) : num(6, 40), hw = num(46, 90), hx = pick([4, 96 - hw, (100 - hw) / 2]);
    parts.length = 0;
    parts.push(P(0, 0, 100, 100, pick(['', '', 'm', 'd'])), ...ORNAMENTS[pick(set.orn)](other(set, strip)), `M 6 ${my} ${num(50, 88)} ${num(9, 13)} ${on} bx=${strip}`, `H ${r(hx)} ${hy} ${hw} ${num(14, 22)} ${num(9, 15)} ${on2} bx=${strip2}${caps}`);
    if (chance(0.6)) { const ly = top ? num(18, 34) : num(52, 62); parts.push(`L 0 ${pick([5, 62])} ${ly} 32 12 ${num(3, 4.2)} w`); }
    return parts;
  }
  const side = chance(0.38) ? pick(['l', 'r']) : '', sw = num(24, 31);
  const mx = side === 'l' ? sw + 6 : 4, mw = side ? 100 - sw - 10 : 92;
  const vertical = !side && chance(0.1);
  const mh = num(9, 14), hh = num(11, 23);
  const order = pick(['MHP', 'MPH', 'PMH', 'HPM', 'MPH', 'MPH', 'PHM', 'HMP']);
  let y = num(3, 5);
  const free = 93 - y - mh - hh - 4, ph = Math.max(34, Math.min(free, num(free * 0.72, free)));
  const slot = { M: mh, H: hh, P: vertical ? ph + mh : ph };
  for (const part of vertical ? order.replace('M', '') : order) {
    const h = slot[part];
    if (part === 'M') parts.push(`M ${r(mx)} ${r(y)} ${r(mw)} ${r(h)} ${name}${align ? ' ' + align : ''}`);
    else if (part === 'H') { const w = side ? mw : num(58, 92), x = side ? mx : align === 'r' ? 96 - w : align === 'c' ? (100 - w) / 2 : 4; parts.push(`H ${r(x)} ${r(y)} ${r(w)} ${r(h)} ${num(9, 20)} ${head}${caps}${align ? ' ' + align : ''}`); }
    else {
      const bleed = !side && chance(0.4), z = { x: vertical ? 20 : bleed ? 0 : side ? mx : num(4, 14), y, h, alt: other(set, g) };
      z.w = vertical ? 76 : bleed ? 100 : side ? mw : 100 - z.x - num(4, 14);
      parts.push(...picsFor(set, z));
    }
    y += h + 1.6;
  }
  if (vertical) parts.push(`M -27 44 74 11 ${name} v`);
  if (side) {
    const x = side === 'l' ? 3 : 97 - sw, count = pick([1, 2, 3]), start = num(6, 30), gap = (86 - start) / count;
    if (chance(0.35)) { const block = other(set, g), on = tone(set, block, 4); parts.push(S(side === 'l' ? 0 : 97 - sw - 1.5, 0, sw + 4.5, 100, block)); for (let i = 0; i < count; i++) parts.push(`L ${i} ${r(x)} ${r(start + i * gap)} ${sw} 14 ${num(3.2, 4.4)} ${on}`); }
    else for (let i = 0; i < count; i++) parts.push(`L ${i} ${r(x)} ${r(start + i * gap)} ${sw} 14 ${num(3.2, 4.4)} ${small}${side === 'r' ? ' r' : ''}`);
  }
  const foot = pick(['issue', 'deck', 'kicker', 'lines', 'none']);
  if (y < 93.5) {
    if (foot === 'issue') parts.push(`I ${pick([4, 30, 56])} 95 40 3.4 ${small}${pick(['', ' c', ' r'])}`);
    else if (foot === 'kicker') parts.push(`K 5 95 60 3.6 2.4 ${small}`);
    else if (foot === 'deck' && y < 90) parts.push(`D ${pick([5, 25])} ${r(y)} 70 ${r(97 - y)} 2.8 ${small}${pick(['', ' c'])}`);
    else if (foot === 'lines' && y < 90) parts.push(`L 0 5 ${r(y)} 42 ${r(97 - y)} 3 ${small}`, `L 1 53 ${r(y)} 42 ${r(97 - y)} 3 ${small} r`);
  }
  return parts;
}

function inside(set) {
  // Story pages stay on the paper or ink colour, where small type reads
  const g = chance(0.72) ? 'p' : set.grounds.includes('i') ? 'i' : 'p', head = tone(set, g), small = tone(set, g, 4.2), parts = [`bg ${g}`, ...(chance(0.6) ? orn(set, g) : [])];
  const readableBody = contrast(colours(set)[g], '#ffffff') > 3 || contrast(colours(set)[g], '#16140f') > 6;
  if (!readableBody) parts[0] = 'bg p';
  const shape = pick(['top', 'top', 'hero', 'hero', 'side', 'side', 'bottom']), align = pick(['', 'c', '']), caps = chance(0.4) ? ' U' : '';
  const cols = pick([2, 2, 3]);
  const note = (x, y, w, h) => pick([`Q ${x} ${y} ${w} ${h} ${num(3.6, 5)} ${tone(set, g)}`, `O ${x} ${y} ${w} ${h} 2.4 ${small}`, `D ${x} ${y} ${w} ${h} 3 ${small}`, `K ${x} ${y} ${w} ${h} 2.6 ${small}`]);
  if (shape === 'top') {
    const hh = num(9, 18), kick = chance(0.5), y = (kick ? 8 : 4);
    if (kick) parts.push(`K 6 4 88 3.4 2.3 ${small}${align ? ' ' + align : ''}`);
    parts.push(`H 6 ${y} 88 ${hh} ${num(8, 17)} ${head}${caps}${align ? ' ' + align : ''}`);
    const top = y + hh + 2, ph = num(20, 44), bodyTop = top + ph + 2.5;
    parts.push(...picsFor(set, { x: pick([6, 0, 14]), y: top, w: 0, h: ph, alt: other(set, g) }.x === 0 ? { x: 0, y: top, w: 100, h: ph, alt: other(set, g) } : { x: pick([6, 14]), y: top, w: num(66, 80), h: ph, alt: other(set, g) }));
    parts.push(`J 6 ${r(bodyTop)} 88 ${r(93 - bodyTop)} ${cols}`);
  } else if (shape === 'hero') {
    const ph = num(30, 54), z = { x: pick([0, 0, 6]), y: 0, h: ph, alt: other(set, g) };
    z.w = z.x ? 88 : 100; if (z.x) z.y = 4;
    parts.push(...picsFor(set, z));
    let y = z.y + ph + 2;
    const hh = num(8, 14);
    parts.push(`H 6 ${r(y)} 88 ${hh} ${num(7, 13)} ${head}${caps}${align ? ' ' + align : ''}`);
    y += hh + 1;
    if (93 - y > 24 && chance(0.5)) { parts.push(`D 6 ${r(y)} 88 5.5 2.9 ${small}${align ? ' ' + align : ''}`); y += 7; }
    if (chance(0.3) && cols === 2) { parts.push(`J 6 ${r(y)} 57 ${r(93 - y)} 2`, note(68, r(y), 26, r(Math.min(22, 93 - y)))); }
    else parts.push(`J 6 ${r(y)} 88 ${r(93 - y)} ${cols}`);
  } else if (shape === 'side') {
    const left = chance(0.5), sw = num(32, 48), x = left ? 0 : 100 - sw, tx = left ? sw + 5 : 5, tw = 100 - sw - 10, full = chance(0.45);
    const z = { x: full ? x : left ? 5 : 100 - sw, y: full ? 0 : 5, w: full ? sw : sw - 5, h: full ? 100 : num(48, 86), alt: other(set, g) };
    parts.push(...picsFor(set, z));
    const hh = num(12, 24);
    parts.push(`H ${r(tx)} 5 ${r(tw)} ${hh} ${num(7, 12)} ${head}${caps}`);
    let y = 5 + hh + 2;
    if (chance(0.6)) { parts.push(note(r(tx), r(y), r(tw), 10)); y += 12; }
    const extra = !full && z.y + z.h < 66 && chance(0.6);
    if (extra) parts.push(note(r(left ? 5 : 100 - sw), r(z.y + z.h + 3), r(sw - 5), 14));
    parts.push(`J ${r(tx)} ${r(y)} ${r(tw)} ${r(93 - y)} ${tw > 52 ? 2 : 1}`);
  } else {
    const ph = num(28, 46), bodyH = num(22, 34), y = 4, by = 96 - ph - 4;
    const hh = Math.min(16, by - y - bodyH - 3);
    parts.push(`H 6 4 88 ${r(Math.max(9, hh))} ${num(8, 14)} ${head}${caps}${align ? ' ' + align : ''}`);
    const top = 4 + Math.max(9, hh) + 1.5;
    if (chance(0.4)) parts.push(`J 6 ${r(top)} 57 ${r(by - top - 2)} 2`, note(68, r(top), 26, r(Math.min(20, by - top - 2))));
    else parts.push(`J 6 ${r(top)} 88 ${r(by - top - 2)} ${cols}`);
    parts.push(...picsFor(set, { x: pick([0, 6]), y: by, w: 88, h: ph, alt: other(set, g) }));
    return parts;
  }
  parts.push('Z');
  return parts;
}

/* ---------------------------------------------------------------- CHOOSE */
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
// Leave out any earlier output, so a rerun composes against the hand-made library only
await page.route('**/maglayouts-more.js', route => route.fulfill({ body: '', contentType: 'application/javascript' }));
await page.goto(process.env.STUDIO_URL || 'http://127.0.0.1:8765/studio/');
await page.waitForTimeout(1500);
await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
await page.addScriptTag({ path: here('./magazine-signature.js') });
await page.click('[data-tool="magazine"]');
await page.waitForTimeout(2500);

await page.evaluate(async () => {
  const { D, shot, loadFonts } = window.StudioMagazineLab;
  await loadFonts(Object.keys(D.FONTS));
  const H = 141.42, { sign, alike } = window.magSignature(H), c = document.createElement('canvas');
  c.width = 100; c.height = 141;
  const famOf = Object.fromEntries(D.FAMILIES.map(f => [f.id, f])), style = (look) => ({ colors: look.pal, head: look.head, body: look.body });
  const topics = Object.keys(D.TOPICS), kept = [];
  for (const k of [...Object.keys(D.COVERS), ...Object.keys(D.INSIDE)]) {
    if (k === 'blank') continue;
    const d = D.LIBRARY[k];
    kept.push(sign(shot(c, k, d ? style(famOf[d.family].look) : { topic: 'Fashion' }, true).items));
  }
  const why = {};
  const no = (w) => { why[w] = (why[w] || 0) + 1; return w; };
  window.magWhy = why;
  window.magTry = (line, look, isCover) => {
    const into = isCover ? D.COVERS : D.INSIDE;
    into.trial = ['Trial', (L) => window.StudioMagazineLayouts.build(line, L)];
    D.LIBRARY.trial = { key: 'trial' };
    try {
      const first = shot(c, 'trial', style(look), true);
      const boxes = first.items.filter(i => i.type === 'text' || i.type === 'toc').map(i => {
        let x = i.x, y = i.y, w = i.w, h = i.h || i.tall;
        if (Math.abs(i.rot) === 90) { const cx = x + w / 2, cy = y + h / 2; [w, h] = [h, w]; x = cx - w / 2; y = cy - h / 2; }
        return { key: i.key, x, y, w, h };
      });
      if (boxes.some(q => q.x < -4 || q.y < -1 || q.x + q.w > 104 || q.y + q.h > H + 0.5)) return no('off page');
      for (let a = 0; a < boxes.length; a++) for (let b = a + 1; b < boxes.length; b++) {
        const p = boxes[a], q = boxes[b];
        if (Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x) > 0.8 && Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y) > 0.8) return no('words on words');
      }
      // Pictures drawn after words would hide them
      const words = first.items.map((i, n) => ({ i, n })).filter(o => o.i.type === 'text' || o.i.type === 'toc');
      for (const { i, n } of words) {
        const b = boxes.find(q => q.key === i.key);
        for (const [m, o] of first.items.entries()) {
          if (o.type !== 'photo' || (o.w > 99 && o.h > H * 0.97 && m < n)) continue;
          if (Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x) > 1.5 && Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y) > 1.5 && (!i.box || m > n)) return no('words on a picture');
        }
      }
      // A shape may sit wholly behind words as their ground, or keep clear; it may not cut through them
      for (const b of boxes) for (const o of first.items) {
        if (o.type !== 'shape' || ['ring', 'frame', 'frame2', 'fade'].includes(o.kind) || (o.w > 99 && o.h > H * 0.97)) continue;
        const turn = Math.abs(o.rot || 0) % 180, ang = turn * Math.PI / 180, ow = Math.abs(o.w * Math.cos(ang)) + Math.abs(o.h * Math.sin(ang)), oh = Math.abs(o.w * Math.sin(ang)) + Math.abs(o.h * Math.cos(ang)), ox = o.x + o.w / 2 - ow / 2, oy = o.y + o.h / 2 - oh / 2;
        const over = Math.max(0, Math.min(b.x + b.w, ox + ow) - Math.max(b.x, ox)) * Math.max(0, Math.min(b.y + b.h, oy + oh) - Math.max(b.y, oy));
        const inside = o.kind === 'rect' && !turn && ox <= b.x + 0.6 && oy <= b.y + 0.6 && ox + ow >= b.x + b.w - 0.6 && oy + oh >= b.y + b.h - 0.6;
        if (over > b.w * b.h * 0.03 && !inside && !first.items.find(i => i.type === 'text' && i.key === b.key && i.box)) return no('shape through words');
      }
      const s = sign(first.items);
      for (const k of kept) if (alike(s, k) > 0.695) return no('alike');
      for (const topic of topics) {
        const r = shot(c, 'trial', { ...style(look), topic }, true);
        if (r.empty.length) return no('empty ' + r.empty[0]);
        if (r.lost.some(i => !['body', 'steps', 'toc'].includes(i.key))) return no('does not fit ' + r.lost[0].key);
        if (r.sizes.some(([k, z]) => (k === 'headline' && z < 3.6) || z < 1.35)) return no('too small');
      }
      kept.push(s);
      return '';
    } finally { delete into.trial; delete D.LIBRARY.trial; }
  };
});

const used = new Set(await page.evaluate(() => Object.values(window.StudioMagazineLab.D.LIBRARY).map(d => d.name.toLowerCase())));
const output = [];
let tried = 0;
for (const [n, set] of ALL.entries()) {
  // 400 pulp across 16 sets; 600 across the other 24
  const want = set.pulp ? { c: n % 2 ? 12 : 13, i: n % 2 ? 13 : 12 } : { c: n % 2 ? 12 : 13, i: n % 2 ? 13 : 12 };
  const look = { pal: set.pal, head: set.head, body: set.body }, got = { c: [], i: [] };
  for (const kind of ['c', 'i']) {
    let guard = 0;
    while (got[kind].length < want[kind]) {
      if (++guard > 800) throw new Error(`${set.id} ${kind}: only ${got[kind].length} distinct designs after ${guard} tries; ${JSON.stringify(await page.evaluate(() => window.magWhy))}`);
      const batch = Array.from({ length: 12 }, () => (kind === 'c' ? cover : inside)(set).join('; '));
      const passed = await page.evaluate(({ batch, look, isCover, most }) => { const out = []; for (const line of batch) { if (out.length >= most) break; if (!window.magTry('T: ' + line, look, isCover)) out.push(line); } return out; }, { batch, look, isCover: kind === 'c', most: want[kind] - got[kind].length });
      tried += 12;
      got[kind].push(...passed);
    }
    got[kind] = got[kind].map(line => { let name; do { name = pick(set.w1) + ' ' + pick(set.w2).toLowerCase(); } while (used.has(name.toLowerCase())); used.add(name.toLowerCase()); return name + ': ' + line; });
  }
  output.push({ set, ...got });
  console.log(set.id, got.c.length + got.i.length, 'kept so far, tried', tried);
}
const q = (s) => JSON.stringify(s);
fs.writeFileSync(OUT, `/* 1,000 more layouts: 400 in pulp magazine traditions (Australia, New Zealand, India, the United States) and
   600 for today's kinds of magazine. Written by tools/compose-layouts.mjs from page-building rules and kept only
   when they passed its fit, contrast and look-alike tests. All original: no real cover, name or picture is copied.
   Format: see maglayouts.js. Research notes: docs/magazine-research.md */
(function () {
  'use strict';
  const F = window.StudioMagazineLayouts.family;
${output.map(({ set, c, i }) => `
  F(${q(set.id)}, ${q(set.name)}, ${q(set.region)}, ${q(set.note)},
    ${q({ pal: set.pal, head: set.head, body: set.body, shelf: set.pulp ? 'pulp' : 'modern' })},
\`
${c.join('\n')}
\`, \`
${i.join('\n')}
\`);`).join('\n')}
})();
`);
console.log('wrote', OUT, errors.length ? 'page errors: ' + errors.join(' | ') : '', JSON.stringify(await page.evaluate(() => window.magWhy)));
await browser.close();
