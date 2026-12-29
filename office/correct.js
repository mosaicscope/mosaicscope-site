// Auto-correct for fast, messy typing. Weighs slips by where the keys are, and learns from what you undo.
const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const PLACE = {};
ROWS.forEach((row, r) => [...row].forEach((k, c) => (PLACE[k] = [r, c + r * 0.4])));
const near = (a, b) => PLACE[a] && PLACE[b] && Math.hypot(PLACE[a][0] - PLACE[b][0], PLACE[a][1] - PLACE[b][1]) < 1.5;
const LETTERS = "abcdefghijklmnopqrstuvwxyz'";

const GLUE = new Set(["of", "to", "it", "is", "in"]);
const SMALL = new Set("a i an as at be by do go he if in is it me my no of on or so to up us we am".split(" "));
// the line reader's dials: cost of a slip, weight on word pairs, and how widely it looks
export const TUNING = { slip: 6, blend: 0.9, backoff: -0.4, rare: 60000, beam: 10, choices: 24, reach: 2.3, real: 0.8, double: 0.4, brush: 0.6, extra: 0.862, miss: 0.75, vowel: 0.5, near: 0.6, wrong: 1.7, swap: 0.375, first: 0.112, split: 1.8, join: 0.5, listed: 0.3, common: 0.6, fits: 0.8, wider: 1.45 };
const COMMON = 300, EXTRA = 0.2, ALONE = 0.5;
const PAIR = 0.3, SOUND = 0.15, HEARD = 3.2;
export const LEVELS = { gentle: { max: 1, margin: 1.4, min: 4, limit: 0.75 }, normal: { max: 2, margin: 0.5, min: 3, limit: 1.45 }, strong: { max: 2, margin: 0, min: 3, limit: 2.1 } };
// words the dictionary does not list but people mean: tech, everyday shorthand and Aotearoa
const KEEP = new Set("viewport whitespace yaw cafe git cron repo npm jsx tsx csv svg png app apps blog blogs vlog vlogs wifi emoji emojis hashtag podcast podcasts selfie smartphone website online offline email emails login logout signup dropdown checkbox metadata dataset backend frontend fullstack devops async await config init repo repos webhook webhooks api apis url urls json html css https http nginx postgres postgresql kubernetes docker redis github gitlab npm yaml sql nosql crypto blockchain bitcoin livestream com org net www lol omg btw asap pls plz thx idk imo tbh fyi brb gonna wanna gotta kinda sorta dunno ya yeah nah ok okay kia ora whanau kai marae hui haere mahi aroha iwi hapu tamariki haka chur jandals togs kumara pavlova aws canva xero gguf qwen vite yeet rizz tauranga pakeha aotearoa mana tapu koha korero karakia waka".split(" "));
// the slips people make most, fixed at once
const SURE = { teh: "the", ti: "it", fo: "of", ot: "to", iw: "I", uis: "is", wahts: "what's", definately: "definitely", definitly: "definitely", seperate: "separate", untill: "until", tommorow: "tomorrow", tommorrow: "tomorrow", wich: "which", beleive: "believe", freind: "friend", thier: "their", becasue: "because", occured: "occurred", alot: "a lot", goverment: "government", enviroment: "environment", neccessary: "necessary", accomodate: "accommodate", wierd: "weird", realy: "really", probly: "probably", diffrent: "different", intresting: "interesting", writting: "writing", youre: "you're", theyre: "they're", couldnt: "couldn't", wouldnt: "wouldn't", shouldnt: "shouldn't", wasnt: "wasn't", arent: "aren't", hasnt: "hasn't", havent: "haven't", thats: "that's", whats: "what's", adn: "and", nad: "and", hte: "the", taht: "that", thta: "that", waht: "what", wiht: "with", yuo: "you", yoru: "your", recieve: "receive", becuase: "because", dont: "don't", cant: "can't", wont: "won't", im: "I'm", ive: "I've", isnt: "isn't", didnt: "didn't", doesnt: "doesn't", i: "I" };

// roughly how a word sounds, so "fonetic" spellings find their word
export const sound = (w) => w.replace(/'/g, "").replace(/ph/g, "f").replace(/^kn/, "n").replace(/^wr/, "r").replace(/^ps/, "s").replace(/gh(?=t|$)/g, "").replace(/tion|sion|cion|shun/g, "Sn").replace(/sh|ch/g, "S").replace(/c(?=[eiy])/g, "s").replace(/ck|c|q/g, "k").replace(/dg/g, "j").replace(/z/g, "s").replace(/x/g, "ks").replace(/(?!^)[aeiouyhw]/g, "").replace(/(.)\1+/g, "$1").replace(/^[aeiou]/, "a");

// names the word list leaves out; written with their capital
const PROPER = new Map("Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December English French German Spanish Chinese Japanese Christmas Easter Matariki Waitangi Anzac Google Microsoft Apple Android iPhone YouTube Facebook Instagram Zealand Australia Australian America American Britain British England Scotland Ireland Europe European Africa African Asia Asian India Indian China Japan Korea Canada Fiji Samoa Samoan Tonga Tongan Auckland Wellington Christchurch Hamilton Tauranga Dunedin Napier Hastings Nelson Rotorua Whangarei Invercargill Queenstown Palmerston Taranaki Waikato Otago Canterbury Northland Southland Sydney Melbourne Brisbane London".split(" ").map((w) => [w.toLowerCase(), w]));
// these are also ordinary words, so a lower-case one is left alone
const EITHER = new Set(["march", "may", "august", "apple", "china", "nelson"]);

// one letter typed early or late: "awht" for "what"
export function moved(a, b) {
  if (a.length !== b.length || a.length < 4) return false;
  for (let i = 0; i < a.length; i++) { const rest = a.slice(0, i) + a.slice(i + 1); for (let j = 0; j < a.length; j++) if (Math.abs(i - j) > 1 && rest.slice(0, j) + a[i] + rest.slice(j) === b) return true; }
  return false;
}

const SAME = new Set(["cs", "sc", "sz", "zs", "ck", "kc"]);
// a number-row key caught while reaching for a letter under it: "e3aten"
const ABOVE = { 1: "q", 2: "qw", 3: "we", 4: "er", 5: "rt", 6: "ty", 7: "yu", 8: "ui", 9: "io", 0: "op" };
export const undigit = (w) => w.replace(/(\d)/g, (d, _, i) => (ABOVE[d].includes(w[i - 1]) || ABOVE[d].includes(w[i + 1]) ? "" : d));

export function cost(typed, word, max = 2.6) {
  const n = typed.length, m = word.length;
  if (moved(typed, word)) return 0.8;
  if (Math.abs(n - m) > 2) return 99;
  let two = null, one = Array.from({ length: m + 1 }, (_, j) => j);
  for (let i = 1; i <= n; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= m; j++) {
      const a = typed[i - 1], b = word[j - 1];
      let v = Math.min(
        one[j] + (a === typed[i - 2] ? 0.5 : 1), // a key hit twice costs little
        row[j - 1] + (b === word[j - 2] ? 0.5 : b === "'" ? 0.2 : b === "e" && word[j] === "d" && j === m - 1 ? 0.4 : "aeiou".includes(b) ? 0.6 : 0.7), // missed double letters, apostrophes and vowels are common
        one[j - 1] + (a === b ? 0 : a === typed[i - 2] && b === word[j] ? 0.5 : near(a, b) ? 0.6 : "aeiou".includes(a) && "aeiou".includes(b) ? 0.7 : 1.4));
      if (two && j > 1 && a === word[j - 2] && typed[i - 2] === b) v = Math.min(v, two[j - 2] + 0.6);
      row.push(v);
      if (v < best) best = v;
    }
    if (best > max) return 99;
    two = one; one = row;
  }
  return one[m];
}

// common: words from most used to least, so the likelier word wins a close call
export function corrector(tiers, learned = {}, common = [], pairs = [], listed = [], tuning = {}) {
  const T = { ...TUNING, ...tuning };
  // "typo meant" lines: misspellings people are known to make
  const misses = new Map(listed.map((l) => [l.slice(0, l.indexOf(" ")), l.slice(l.indexOf(" ") + 1)]));
  // pairs: "the next" lines, most used first, so the word before helps choose
  // each line is "first second score": score is how surprising the second word is after the first
  const after = new Map(), odds = new Map(), reach = Math.log(pairs.length + 2);
  pairs.forEach((line, i) => { const cut = line.lastIndexOf(" "), key = line.slice(0, cut); after.set(key, i); odds.set(key, +line.slice(cut + 1) / 10); });
  const follows = (prev, w) => { const i = prev ? after.get(prev + " " + w) : undefined; return i === undefined ? 0 : PAIR * (1.4 - Math.log(i + 1) / reach); };
  const used = new Map(common.map((w, i) => [w, i])), span = Math.log(common.length + 2);
  const often = (w) => (used.has(w) ? 0.55 * (1 - Math.log(used.get(w) + 1) / span) + (used.get(w) < COMMON ? EXTRA : 0) : 0);
  const rank = new Map(), buckets = new Map();
  let sounds = null;
  const soundsLike = (key) => { if (!sounds) { sounds = new Map(); for (const k of rank.keys()) { const s = sound(k); (sounds.get(s) || sounds.set(s, []).get(s)).push(k); } } return sounds.get(key) || []; };
  tiers.forEach((list, t) => list.forEach((w) => { const k = w.toLowerCase(); if (!rank.has(k)) { rank.set(k, t); const key = k.length; (buckets.get(key) || buckets.set(key, []).get(key)).push(k); } }));
  for (const k of PROPER.keys()) if (!rank.has(k)) { rank.set(k, 1); (buckets.get(k.length) || buckets.set(k.length, []).get(k.length)).push(k); }
  const mine = new Set(learned.words || []), never = new Set(learned.never || []), always = Object.assign(Object.create(null), learned.always), freq = Object.assign(Object.create(null), learned.freq);
  const known = (w) => rank.has(w) || mine.has(w) || KEEP.has(w);
  // contractions and possessives of real words are real words
  const isWord = (w) => known(w) || (/(n't|'(s|re|ve|ll|d))$/.test(w) && (known(w.replace(/(n't|'(s|re|ve|ll|d|m))$/, "")) || w === "won't" || w === "can't"));
  const score = (typed, w, prev) => cost(typed, w) - follows(prev, w) + (rank.get(w) ?? 3) * 0.12 - (freq[w] ? 0.3 : 0) - (mine.has(w) ? 0.3 : 0) - often(w) - (sound(w) === sound(typed) ? SOUND : 0) - (w.length === typed.length + 1 ? 0.1 : 0) + (w[0] === typed[0] ? 0 : 0.6);
  // every string one slip away: cheap to make and check
  function* edits(w) {
    for (let i = 0; i <= w.length; i++) {
      if (i < w.length) yield w.slice(0, i) + w.slice(i + 1);
      if (i < w.length - 1) yield w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2);
      for (const c of LETTERS) { if (i < w.length) yield w.slice(0, i) + c + w.slice(i + 1); yield w.slice(0, i) + c + w.slice(i); }
    }
  }
  function ranked(w, squeezed, prev, far) {
    const found = new Map();
    for (const c of edits(squeezed)) if (isWord(c) && !found.has(c)) found.set(c, score(w, c, prev));
    if (far && w.length > 3 && ![...found.keys()].some((c) => (rank.get(c) ?? 0) <= 1)) {
      const reach = w.length >= 8 ? 2.8 : 2.2;
      // the tree search finds the neighbours quickly; the single-word prices then decide
      for (const [c] of search(w, reach + 0.3)) { if ((c[0] !== w[0] && c[1] !== w[1]) || found.has(c) || Math.abs(c.length - w.length) > 2 || !rank.has(c)) continue; if (cost(w, c, reach) <= reach) found.set(c, score(w, c, prev)); }
    }
    // the same sound, a little further off than spelling alone would look
    if (far && w.length >= 5) for (const c of soundsLike(sound(w))) if (!found.has(c) && (c[0] === w[0] || c[1] === w[1]) && cost(w, c, HEARD) <= HEARD) found.set(c, score(w, c, prev));
    return [...found].sort((a, b) => a[1] - b[1]);
  }
  // the likeliest words, for showing as choices
  function suggest(word, before = "", limit = 5) {
    const w = word.toLowerCase().replace(/’/g, "'");
    if (w.length < 3 || /[^a-z']/.test(w) || isWord(w) || never.has(w)) return [];
    const out = [misses.get(w), Object.hasOwn(SURE, w) ? SURE[w] : null, ...ranked(w, w.replace(/(.)\1{2,}/g, "$1$1"), String(before).toLowerCase(), true).map((x) => x[0]).filter((c) => !c.includes("'") || rank.has(c))].filter(Boolean).map((c) => PROPER.get(c) || c);
    return [...new Set(out)].slice(0, limit);
  }
  function fix(word, level = "normal", before = "") {
    const prev = String(before).toLowerCase().replace(/’/g, "'");
    const rule = LEVELS[level];
    if (!rule) return null;
    const w = word.toLowerCase().replace(/’/g, "'");
    const shape = (raw) => { const out = PROPER.get(raw) || raw; return out.startsWith("I") ? out : word.length > 1 && word === word.toUpperCase() ? out.toUpperCase() : word[0] === word[0].toUpperCase() ? out[0].toUpperCase() + out.slice(1) : out; };
    if (never.has(w)) return null;
    if (always[w]) return shape(always[w]);
    if (Object.hasOwn(SURE, w) && word !== SURE[w]) return shape(SURE[w]);
    if (word === w && PROPER.has(w) && !EITHER.has(w)) return PROPER.get(w);
    if (misses.has(w) && !mine.has(w) && !KEEP.has(w) && !rank.has(w)) return shape(misses.get(w));
    // leave real words, names, acronyms and anything with digits alone
    if (w.length < rule.min || isWord(w) || /[^a-z']/.test(w) || (/^.+[A-Z]/.test(word) && word !== word.toUpperCase()) || (word.length < 6 && word === word.toUpperCase())) return null;
    const squeezed = w.replace(/(.)\1{2,}/g, "$1$1"); // hellllo
    if (squeezed !== w && isWord(squeezed)) return shape(squeezed);
    // three letters leave too little to go on: only swap letters that are plainly in the wrong order
    if (w.length === 3) { for (const i of [1, 0]) { const c = w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2); if ((rank.get(c) ?? 9) <= 1) return shape(c); }
      // one letter missed out of a very common word, when only one such word fits
      const gaps = [...new Set(edits(w))].filter((c) => c.length === 4 && c[0] === w[0] && (used.get(c) ?? 1e9) < 700 && cost(w, c) <= 1).sort((a, b) => used.get(a) - used.get(b));
      return gaps.length && (!gaps[1] || used.get(gaps[1]) > used.get(gaps[0]) * 4) ? shape(gaps[0]) : null; }
    const best = ranked(w, squeezed, prev, rule.max > 1);
    // two words run together
    if (!best.length || best[0][1] > 1) for (let i = 1; w.length >= 6 && i < w.length; i++) { const a = w.slice(0, i), b = w.slice(i); if ((a.length > 2 || a === "a" || a === "i") && (b.length > 2 || (a.length > 3 && GLUE.has(b))) && (rank.get(a) ?? 9) <= 1 && (rank.get(b) ?? 9) <= 1) return shape((a === "i" ? "I" : a) + " " + b); }
    // a capital usually means a name, so only an unmistakable slip is changed
    const capital = word[0] !== w[0] && word !== word.toUpperCase();
    const alone = best.length === 1 && w.length >= 6 && level !== "gentle" ? ALONE : 0;
    if (!best.length || best[0][1] > (capital ? Math.min(1, rule.limit) : rule.limit + (w.length >= 7 ? 0.4 : 0) + (w.length >= 10 ? 0.2 : 0) + alone)) return null;
    // only act when one word is clearly the closest
    if (best[1] && best[1][1] - best[0][1] < rule.margin * (follows(prev, best[0][0]) ? 0.2 : 0.45)) return null;
    return shape(best[0][0]);
  }
  // Reads a whole line and picks the likeliest sentence, allowing for letters and spaces in the wrong place.
  const usual = (w) => SMALL.has(w) || (used.get(w) ?? 1e9) < 9000;
  // only short real words are second-guessed: that is where a slip makes another word ("nad", "wan")
  const odd = (w) => (w.length === 1 && w !== "a" && w !== "i") || !usual(w) && !PROPER.has(w) && !mine.has(w) && !KEEP.has(w) && !(isWord(w) && (w.length > 4 || (w.length === 4 && used.has(w)) || w.includes("'")));
  // The words as a tree of letters, so all words that start alike are measured together.
  let tree = null, rows = [], table = null, priced = "";
  const code = (c) => (c === "'" ? 26 : c >= "a" && c <= "z" ? c.charCodeAt(0) - 97 : 27);
  function grow() {
    const root = { kids: new Map() };
    const add = (w) => { let node = root; for (const c of w) { let next = node.kids.get(c); if (!next) node.kids.set(c, (next = { kids: new Map() })); node = next; } node.word = w; };
    for (const w of rank.keys()) if (used.has(w) || rank.get(w) <= 1) add(w);
    for (const w of PROPER.keys()) add(w);
    for (const w of [...mine, ...KEEP, "i'm", "don't", "can't", "it's", "i've", "i'll", "he's", "she's", "that's", "what's", "you're", "we're", "they're", "isn't", "didn't", "doesn't", "won't", "wasn't", "couldn't", "wouldn't", "shouldn't", "haven't", "aren't", "let's", "there's", "who's", "i'd"]) add(w);
    // flat lists are far quicker to walk than maps
    const pack = (node) => ({ word: node.word, next: [...node.kids].map(([c, kid]) => ({ c: code(c), ...pack(kid) })) });
    tree = pack(root);
  }
  // what typing one letter for another costs, worked out once for the current dials
  function price() {
    const key = [T.near, T.wrong, T.vowel, T.miss].join();
    if (key === priced) return;
    priced = key;
    table = new Float64Array(28 * 28);
    const letters = "abcdefghijklmnopqrstuvwxyz'?";
    for (const a of letters) for (const c of letters) table[code(a) * 28 + code(c)] = a === c ? 0 : near(a, c) ? T.near : SAME.has(a + c) || ("aeiou".includes(a) && "aeiou".includes(c)) ? 0.7 : T.wrong;
  }
  // Damerau distance walked down the tree, with each kind of slip priced by how often fingers make it
  function search(typed, max) {
    if (!tree) grow();
    price();
    const n = typed.length, out = [], t = new Int8Array(n), extra = new Float64Array(n + 1), missing = new Float64Array(28);
    for (let c = 0; c < 28; c++) missing[c] = c === 26 ? 0.15 : "aeiou".includes("abcdefghijklmnopqrstuvwxyz'?"[c]) ? T.vowel : T.miss;
    for (let i = 1; i <= n; i++) { const a = typed[i - 1]; t[i - 1] = code(a); extra[i] = a === typed[i - 2] || a === typed[i] ? T.double : near(a, typed[i - 2]) || near(a, typed[i]) ? T.brush : a === "'" ? 0.3 : T.extra; }
    while (rows.length < n + 24 || rows[0].length < n + 1) rows = Array.from({ length: n + 40 }, () => new Float64Array(Math.max(64, n + 1)));
    const top = rows[0];
    top[0] = 0;
    for (let i = 1; i <= n; i++) top[i] = top[i - 1] + extra[i];
    const walk = (node, depth, last) => {
      const above = rows[depth - 1], higher = depth > 1 ? rows[depth - 2] : null, row = rows[depth];
      for (const next of node.next) {
        const c = next.c, miss = c === last ? 0.45 : missing[c];
        let left = above[0] + miss, low = left;
        row[0] = left;
        for (let i = 1; i <= n; i++) {
          const a = t[i - 1];
          let v = above[i - 1] + table[a * 28 + c];
          const gone = above[i] + miss, added = left + extra[i];
          if (gone < v) v = gone;
          if (added < v) v = added;
          if (higher !== null && i > 1 && a === last && t[i - 2] === c && higher[i - 2] + T.swap < v) v = higher[i - 2] + T.swap;
          row[i] = left = v;
          if (v < low) low = v;
        }
        if (next.word !== undefined && row[n] <= max) out.push([next.word, row[n] + (next.word[0] === typed[0] ? 0 : T.first)]);
        if (low <= max && depth < rows.length - 1) walk(next, depth + 1, c);
      }
    };
    walk(tree, 1, -1);
    return out;
  }
  // how far a guess may stray, by the length of what was typed
  const stretch = (w) => T.reach * (w.length < 2 ? 0 : w.length === 2 ? 0.4 : w.length === 3 ? 0.6 : w.length === 4 ? 0.75 : w.length < 7 ? 0.9 : 1.1);
  const halves = new Map();
  function half(w) {
    let list = halves.get(w);
    if (!list) {
      list = isWord(w) && usual(w) ? [[w, 0]] : search(w, Math.min(1, stretch(w))).filter(([c]) => usual(c)).sort((a, b) => a[1] - b[1]).slice(0, 4);
      if (halves.size > 4000) halves.clear();
      halves.set(w, list);
    }
    return list;
  }
  const seen = new Map();
  function options(w, far = true) {
    const key = far ? w : "~" + w;
    if (seen.has(key) || seen.has(w)) return seen.get(w) || seen.get(key);
    const out = new Map(), add = (c, n) => { if (!out.has(c) || out.get(c) > n) out.set(c, n); };
    const real = isWord(w) || mine.has(w) || KEEP.has(w);
    const bare = /\d/.test(w) ? undigit(w) : w;
    if (bare !== w && bare.length > 3) for (const [c, n] of options(bare, far)) add(c, n + 0.3);
    // an everyday short word can still be a slip for another; only the words around it can say so
    if (far && !odd(w) && real && w.length >= 2 && w.length <= 4 && T.common < 3) for (const [c, d] of search(w, 1)) if (c !== w && usual(c)) add(c, d + T.common);
    // what a lone letter is usually left over from
    if (w.length === 1 && w !== "a" && w !== "i") for (const c of ["it", "to", "at", "a", "i"]) { const d = cost(w, c, 9); if (d <= 1.3) add(c, d); }
    // a letter on its own, other than "a" or "i", is almost always a slip
    if (w.length === 1 && w !== "a" && w !== "i") add(w, 2);
    else if (real) add(w, odd(w) ? 0.45 : 0);
    else add(w, 2.4); // left as typed
    if (odd(w) && !mine.has(w) && !KEEP.has(w)) {
      if (misses.has(w)) add(misses.get(w), T.listed);
      if (Object.hasOwn(SURE, w)) add(SURE[w].toLowerCase(), T.listed);
      if (w.length > 1) for (const [c, d] of search(w, real ? T.reach * 0.45 : far ? stretch(w) : Math.min(stretch(w), 1.2))) { const n = d - (w.length > 3 && sound(w) === sound(c) ? 0.4 : 0); add(c, real ? n + T.real : n); }
      const single = w.replace(/(.)\1+/g, "$1");
      if (single !== w && single.length > 1 && isWord(single)) add(single, 0.6);
      // two words with the space missed
      for (let i = 1; i < w.length; i++) { const a = w.slice(0, i), b = w.slice(i); if (usual(a) && usual(b) && (a.length > 1 || a === "a" || a === "i") && after.has(a + " " + b)) add(a + " " + b, 0.9); }
      // and the space missed between two words that have slips of their own
      if (far && !real && w.length >= 6) for (let i = 2; i <= w.length - 2; i++) {
        const left = half(w.slice(0, i)), right = half(w.slice(i));
        for (const [a, n] of left) for (const [b, m] of right) if (after.has(a + " " + b) && n + m <= T.split) add(a + " " + b, 0.9 + n + m);
      }
    }
    const list = [...out].map(([c, n]) => [c, n, likely("", c.split(" ")[0]) - T.slip * n]).sort((a, b) => b[2] - a[2]).slice(0, T.choices).map(([c, n]) => [c, n]);
    if (seen.size > 4000) seen.clear();
    seen.set(key, list);
    return list;
  }
  // how likely a word is after the one before it, on a log scale
  const likely = (prev, w) => {
    const alone = -Math.log((used.get(w) ?? (rank.has(w) || mine.has(w) || KEEP.has(w) || PROPER.has(w) ? T.rare : 3e6)) + 10) - 2.4;
    const q = prev ? odds.get(prev + " " + w) : undefined;
    return q === undefined ? alone + T.backoff : Math.log(T.blend * Math.exp(-q) + (1 - T.blend) * Math.exp(alone));
  };
  // fallback: a word that is still not a word gets a second, wider search, judged by its neighbours
  function rescue(words) {
    return words.map((w, i) => {
      if (w.length < 4 || w.length > 24 || isWord(w) || mine.has(w) || KEEP.has(w) || PROPER.has(w) || w.includes(" ")) return w;
      let best = null, score = -Infinity;
      for (const [c, d] of search(w, stretch(w) * T.wider)) {
        if (!usual(c)) continue;
        const s = likely(words[i - 1] || "", c) + (words[i + 1] ? likely(c, words[i + 1]) : 0) - T.slip * 0.6 * d;
        if (s > score) { score = s; best = c; }
      }
      return best || w;
    });
  }
  function decode(words) {
    // beam[i]: best ways of reading the first i typed words, keyed by the last word written
    const beam = Array.from({ length: words.length + 1 }, () => new Map());
    beam[0].set("", { score: 0, out: [] });
    const step = (from, to, choice, penalty) => {
      for (const [last, way] of beam[from]) {
        let score = way.score - T.slip * penalty, prev = last;
        for (const w of choice.split(" ")) { score += likely(prev, w); prev = w; }
        const held = beam[to].get(prev);
        if (!held || held.score < score) beam[to].set(prev, { score, out: [...way.out, choice] });
      }
    };
    for (let i = 0; i < words.length; i++) {
      if (beam[i].size > T.beam) beam[i] = new Map([...beam[i]].sort((a, b) => b[1].score - a[1].score).slice(0, T.beam));
      const a = words[i], b = words[i + 1];
      // a real word that already sits well with its neighbours is much harder to overrule
      const fits = isWord(a) && (after.has(words[i - 1] + " " + a) || after.has(a + " " + b));
      for (const [c, n] of options(a)) step(i, i + 1, c, n && fits && c !== a ? n + T.fits : n);
      // a whole everyday word is never swallowed into its neighbour
      if (b === undefined || (a !== "i" && Object.hasOwn(SURE, a)) || misses.has(a) || (!odd(a) && !odd(b)) || (usual(a) && b.length > 5) || (usual(b) && a.length > 5)) continue;
      // one word broken by a space
      for (const [c, n] of options(a + b, false)) if (n < 1.5 && !c.includes(" ") && c.length >= a.length + b.length - 1 && isWord(c)) step(i, i + 2, c, n + (isWord(b) ? T.join : 0.15));
      // a letter or two on the wrong side of the space
      for (const [x, y] of [[a + b[0], b.slice(1)], [a.slice(0, -1), a.slice(-1) + b], [a + b.slice(0, 2), b.slice(2)]]) {
        if (!x || !y) continue;
        for (const [c, n] of options(x, false).slice(0, 5)) for (const [d, m] of options(y, false).slice(0, 5)) if (n + m < T.split + 0.1 && isWord(c) && (isWord(d) || d.includes(" "))) step(i, i + 2, c + " " + d, n + m + T.join);
      }
    }
    return [...beam[words.length].values()].sort((a, b) => b.score - a.score)[0]?.out.join(" ").split(" ") || words;
  }
  // text in, the same text tidied out; punctuation, spacing, names, numbers and links stay
  const dress = (w) => (w === "i" ? "I" : w.startsWith("i'") ? "I" + w.slice(1) : PROPER.has(w) && !EITHER.has(w) ? PROPER.get(w) : w);
  function tidy(text) {
    return String(text).split(/([.!?,;:()"“”\n]+)/).map((part, i) => {
      if (i % 2) return part;
      const bits = part.split(/(\s+)/);
      let out = "", run = [], gaps = [], gap = "", first = true;
      const flush = () => {
        if (!run.length) return;
        const typed = run.map((t) => t.toLowerCase().replace(/’/g, "'"));
        // straight after a number, a mangled "percent" is percent
        const said = typed.map((w, k) => (k === 0 && /\d$/.test(out.trimEnd()) && /^pe?r/.test(w) && !isWord(w) && cost(w, "percent", 3) <= 3 ? "percent" : w));
        const read = rescue(decode(said).join(" ").split(" "));
        if (read.join(" ") === typed.join(" ")) out += run.map((t, k) => (k ? gaps[k - 1] : "") + (dress(typed[k]) !== typed[k] ? dress(typed[k]) : t)).join("");
        else {
          const line = read.map((w) => (typed.includes(w) && run[typed.indexOf(w)] !== w ? run[typed.indexOf(w)] : dress(w))).join(" ");
          out += /^[A-Z]/.test(run[0]) ? line[0].toUpperCase() + line.slice(1) : line;
        }
        run = []; gaps = [];
      };
      for (const bit of bits) {
        if (!bit) continue;
        if (/^\s+$/.test(bit)) { gap = bit; continue; }
        const plain = /^[a-z'’]+$/.test(bit) || (/^[a-z'’]*\d[a-z'’]*$/.test(bit) && undigit(bit).length > 3 && !/\d/.test(undigit(bit))) || (first && /^[A-Z][a-z'’]+$/.test(bit));
        first = false;
        if (plain && (!run.length || gap === " ")) { if (run.length) gaps.push(gap); else out += gap; run.push(bit); }
        else { flush(); out += gap + bit; }
        gap = "";
      }
      flush();
      return out + gap;
    }).join("");
  }
  // the word most likely to come next, only when one clearly leads
  let followers = null;
  function next(prev) {
    if (!followers) {
      followers = new Map();
      for (const [key, p] of odds) { const [a, b] = key.split(" "), had = followers.get(a); if (p <= 2.5 && (!had || p < had[1])) followers.set(a, [b, p]); }
    }
    const best = followers.get(String(prev).toLowerCase().replace(/’/g, "'"));
    return best ? dress(best[0]) : "";
  }
  return {
    next,
    tidy,
    options,
    fix,
    suggest,
    warm: () => { if (!tree) grow(); price(); soundsLike(""); },
    tune: (patch) => { Object.assign(T, patch); seen.clear(); halves.clear(); },
    learn: ({ reject, accept }) => { if (reject) { never.add(reject.toLowerCase()); delete always[reject.toLowerCase()]; } if (accept) always[accept[0].toLowerCase()] = accept[1]; },
  };
}
