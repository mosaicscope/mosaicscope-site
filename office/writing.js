// The writing engine: spelling, grammar, flow, rewriting and prediction. Runs entirely on this device.
import { REDUNDANT, LONGWINDED, MISHEARD, CLICHES, UNSUPPORTED, IN_CONTEXT, GRAMMAR } from "./phrases.js";
import { catches } from "./rules.js";
let tiers = null, rank = null, byLength = null;

export function loadWords(text) {
  rank = new Map();
  tiers = text.trim().split("\n").map((l) => l.split(" "));
  tiers.forEach((list, t) => list.forEach((w) => rank.set(w.toLowerCase(), t)));
  // the word list has no proper nouns, and these are too common to flag
  for (const w of "monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december".split(" ")) if (!rank.has(w)) rank.set(w, 0);
  byLength = [];
  for (const w of rank.keys()) (byLength[w.length] ||= []).push(w);
}
export const ready = () => !!rank;
// the same, a few thousand words at a time, so the screen never stalls
export async function loadWordsGently(text, pause = () => new Promise((ok) => setTimeout(ok))) {
  const lists = [], seen = new Map(), lengths = [];
  let until = Date.now() + 8;
  for (const line of text.trim().split("\n")) {
    const list = line.split(" "), tier = lists.push(list) - 1;
    for (const w of list) {
      const key = w.toLowerCase();
      if (!seen.has(key)) (lengths[key.length] ||= []).push(key);
      seen.set(key, tier);
      if (Date.now() > until) { await pause(); until = Date.now() + 8; }
    }
  }
  for (const w of "monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december".split(" ")) if (!seen.has(w)) { seen.set(w, 0); (lengths[w.length] ||= []).push(w); }
  rank = seen; tiers = lists; byLength = lengths;
}
let fetching = null;
export function fetchWords() {
  if (rank) return Promise.resolve();
  return (fetching ||= fetch("lang/words.txt").then((r) => { if (!r.ok) throw new Error("no word list"); return r.text(); }).then((t) => loadWordsGently(t)).catch((e) => { fetching = null; throw e; }));
}

/* ---------- what it has learned about you (kept in localStorage) ---------- */
const dict = (from) => Object.assign(Object.create(null), from);
const blank = () => ({ words: [], ignored: [], freq: dict(), next: dict(), sentences: 0, length: 0, hours: Array(24).fill(0), snippets: dict() });
export let memory = blank();
const store = typeof localStorage === "undefined" ? null : localStorage;
try {
  memory = { ...blank(), ...JSON.parse(store?.getItem("mosaic-office-memory") || "{}") };
  memory.freq = dict(memory.freq); memory.snippets = dict(memory.snippets);
  memory.next = dict(Object.entries(memory.next).map(([k, v]) => [k, dict(v)]).reduce((all, [k, v]) => ((all[k] = v), all), dict()));
} catch { /* start fresh */ }
export const remember = () => { try { store?.setItem("mosaic-office-memory", JSON.stringify(memory)); } catch { /* storage full */ } };
export function forgetAll() { memory = blank(); remember(); }
export function addWord(w) { w = w.toLowerCase(); if (!memory.words.includes(w)) memory.words.push(w); remember(); }
export function removeWord(w) { memory.words = memory.words.filter((x) => x !== w.toLowerCase()); remember(); }
export function ignoreWord(w) { memory.ignored.push(w.toLowerCase()); remember(); }

const WORD = /[\p{L}][\p{L}'’]*/gu;
export const wordsOf = (t) => t.match(WORD) || [];
export const sentencesOf = (t) => (t.match(/[^.!?\n]+[.!?]*["”')\]]*/g) || []).map((s) => s.trim()).filter(Boolean);

// Learn from finished writing: counts which word tends to follow which.
export function learn(text) {
  for (const s of sentencesOf(text)) {
    const w = wordsOf(s).map((x) => x.toLowerCase());
    if (w.length < 3) continue;
    memory.sentences++; memory.length += w.length;
    w.forEach((x, i) => {
      memory.freq[x] = (memory.freq[x] || 0) + 1;
      if (i) { const n = (memory.next[w[i - 1]] ||= dict()); n[x] = (n[x] || 0) + 1; }
      if (i > 1) { const n = (memory.next[w[i - 2] + " " + w[i - 1]] ||= dict()); n[x] = (n[x] || 0) + 1; }
    });
  }
  const keys = Object.keys(memory.next);
  if (keys.length > 6000) for (const k of keys.slice(0, keys.length - 5000)) delete memory.next[k];
  remember();
}
export function styleProfile() {
  const top = Object.entries(memory.freq).filter(([w]) => w.length > 5).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([w]) => w);
  return { sentences: memory.sentences, averageSentenceWords: memory.sentences ? Math.round(memory.length / memory.sentences) : 0, favouriteWords: top };
}

/* ---------- spelling ---------- */
const CONTRACTION = /^(.*?)(n't|'s|'re|'ve|'ll|'d|'m)$/;
export function known(word) {
  if (!rank) return true;
  const w = word.toLowerCase().replace(/’/g, "'").replace(/^'+|'+$/g, "");
  if (w.length < 2 || rank.has(w) || memory.words.includes(w) || memory.ignored.includes(w)) return true;
  if (word.length <= 5 && word === word.toUpperCase()) return true; // acronyms
  const c = CONTRACTION.exec(w);
  if (c && (rank.has(c[1]) || memory.words.includes(c[1]) || ["ca", "wo", "ai", "sha"].includes(c[1]))) return true;
  return w.includes("-") && w.split("-").every(known);
}
export function distance(a, b, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let two = null, one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (two && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, two[j - 2] + 1);
      row.push(v);
      best = Math.min(best, v);
    }
    if (best > max) return max + 1;
    two = one; one = row;
  }
  return one[b.length];
}
const matchCase = (src, w) => (src === src.toUpperCase() && src.length > 1 ? w.toUpperCase() : src[0] === src[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w);
export function suggest(word, limit = 5) {
  if (!rank) return [];
  const w = word.toLowerCase(), found = [];
  const check = (c) => {
    const d = distance(w, c);
    if (d > 2) return;
    // common words and words that start the same way come first
    const score = d * 10 + (rank.get(c) ?? 0) - (c[0] === w[0] ? 3 : 0) - (c.length === w.length ? 1 : 0) - (memory.freq[c] ? 4 : 0);
    found.push([score, c]);
  };
  for (let n = w.length - 2; n <= w.length + 2; n++) for (const c of byLength[n] || []) check(c);
  memory.words.forEach(check);
  return found.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, c]) => matchCase(word, c));
}
export function complete(prefix, limit = 4) {
  if (!rank || prefix.length < 2) return [];
  const p = prefix.toLowerCase();
  const mine = [...new Set([...Object.keys(memory.freq), ...memory.words])].filter((w) => w.length > p.length && w.startsWith(p)).sort((a, b) => (memory.freq[b] || 0) - (memory.freq[a] || 0));
  const out = mine.slice(0, limit);
  for (const list of tiers) {
    if (out.length >= limit) break;
    for (const w of list) if (w.length > p.length && w.startsWith(p) && !w.includes("'") && !out.includes(w) && out.length < limit) out.push(w);
  }
  return out.map((w) => matchCase(prefix, w));
}
const STARTERS = { "in order": "to", "as a": "result", "on the": "other hand", "for": "example", "in": "addition", "thank you": "for your time", "looking": "forward to hearing from you", "please": "let me know if you have any questions", "i hope": "you are well", "as well": "as", "one of": "the most", "in the": "first place", "this": "means that", "the results": "show that", "according": "to" };
// What usually comes next, from your own writing first. Returns a short phrase or "".
export function predict(before) {
  const w = wordsOf(before.toLowerCase());
  if (!w.length) return "";
  const out = [];
  let a = w.at(-2), b = w.at(-1);
  for (let i = 0; i < 6; i++) {
    const n = memory.next[a + " " + b] || (i ? null : memory.next[b]);
    const best = n && Object.entries(n).sort((x, y) => y[1] - x[1])[0];
    if (!best || best[1] < 2) break;
    out.push(best[0]); a = b; b = best[0];
  }
  if (out.length) return out.join(" ");
  return STARTERS[w.slice(-2).join(" ")] || STARTERS[w.at(-1)] || "";
}

/* ---------- grammar and style ---------- */
const WORDY = { "in order to": "to", "due to the fact that": "because", "at this point in time": "now", "in the event that": "if", "a large number of": "many", "for the purpose of": "for", "in spite of the fact that": "although", "has the ability to": "can", "is able to": "can", "in close proximity to": "near", "prior to": "before", "subsequent to": "after", "with regard to": "about", "in relation to": "about", "the majority of": "most", "each and every": "every", "first and foremost": "first", "end result": "result", "future plans": "plans", "past history": "history", "very unique": "unique", "absolutely essential": "essential", "completely eliminate": "eliminate", "basically": "", "actually": "", "literally": "" };
const STIFF = { "delve into": "explore", "delve": "dig", "utilize": "use", "utilise": "use", "leverage": "use", "facilitate": "help", "commence": "start", "terminate": "end", "endeavour": "try", "endeavor": "try", "ascertain": "find out", "furthermore": "also", "moreover": "also", "additionally": "also", "consequently": "so", "nevertheless": "still", "plethora": "lot", "myriad": "many", "paramount": "vital", "tapestry": "mix", "testament to": "proof of", "in today's fast-paced world": "today", "it is important to note that": "note that", "it's worth noting that": "note that", "in conclusion": "so", "seamlessly": "smoothly", "robust": "strong", "cutting-edge": "new", "game-changer": "big change", "foster": "build", "pivotal": "key", "meticulous": "careful", "realm": "field", "embark on": "start" };
const CONFUSED = [
  [/\b(could|would|should|must|might) of\b/gi, (m) => m.split(" ")[0] + " have", "Use “have”, not “of”."],
  [/\byour (welcome|right|wrong|going|the best)\b/gi, (m) => "you’re " + m.slice(5), "“You’re” means “you are”."],
  [/\bits (a|an|the|not|been|going|very)\b/gi, (m) => "it’s " + m.slice(4), "“It’s” means “it is”."],
  [/\btheir (is|are|was|were)\b/gi, (m) => "there " + m.slice(6), "Use “there” here."],
  [/\b(more|less|better|worse|bigger|smaller|higher|lower|faster|rather|other) then\b/gi, (m) => m.slice(0, -4) + "than", "Comparisons use “than”."],
  [/\b(loose) (the|a|your|my|weight)\b/gi, (m) => "lose" + m.slice(5), "“Lose” means to misplace."],
  [/\balot\b/gi, () => "a lot", "“A lot” is two words."],
  [/\b(i)\b(?=\s|'|’|,|\.)/g, () => "I", "Capitalise “I”."],
  [/\b(dont|doesnt|cant|wont|isnt|didnt|wasnt|couldnt|shouldnt|wouldnt|im|ive|youre|theyre)\b/gi, (m) => ({ dont: "don’t", doesnt: "doesn’t", cant: "can’t", wont: "won’t", isnt: "isn’t", didnt: "didn’t", wasnt: "wasn’t", couldnt: "couldn’t", shouldnt: "shouldn’t", wouldnt: "wouldn’t", im: "I’m", ive: "I’ve", youre: "you’re", theyre: "they’re" })[m.toLowerCase()], "Missing apostrophe."],
];
const phraseRegex = (map) => new RegExp("\\b(" + Object.keys(map).sort((a, b) => b.length - a.length).join("|").replace(/'/g, "['’]") + ")\\b", "gi");
const WORDY_RE = phraseRegex(WORDY), STIFF_RE = phraseRegex(STIFF);
// thousands of characters of patterns, built once
const REDUNDANT_MAP = Object.fromEntries(REDUNDANT), LONG_MAP = Object.fromEntries(LONGWINDED), HEARD_MAP = Object.fromEntries(MISHEARD);
const REDUNDANT_RE = phraseRegex(REDUNDANT_MAP), LONG_RE = phraseRegex(LONG_MAP), HEARD_RE = phraseRegex(HEARD_MAP);
const CLICHE_RE = phraseRegex(Object.fromEntries(CLICHES.map((c) => [c, ""]))), CLAIM_RE = phraseRegex(Object.fromEntries(UNSUPPORTED.map((c) => [c, ""])));
// one quick look for all of them, so ordinary text pays for one pattern instead of forty
const ANY_CONTEXT = new RegExp(IN_CONTEXT.map((r) => `(?:${r[0].source})`).join("|"), "i");
const LOOKALIKE = { а: "a", е: "e", о: "o", р: "p", с: "c", х: "x", у: "y", і: "i", ј: "j", ѕ: "s", А: "A", В: "B", Е: "E", К: "K", М: "M", Н: "H", О: "O", Р: "P", С: "C", Т: "T", Х: "X", ο: "o", α: "a", ν: "v", Α: "A", Ο: "O" };
const fromMap = (map, m) => { const r = map[m.toLowerCase().replace(/’/g, "'")]; return r ? matchCase(m, r) : ""; };

// Problems in one block of text: { at, length, type, message, fix: [replacements] }
export function check(text, { spelling = true, grammar = true, style = true } = {}) {
  const out = [];
  const add = (at, length, type, message, fix = []) => out.push({ at, length, type, message, fix });
  const scan = (re, fn) => { re.lastIndex = 0; for (let m; (m = re.exec(text)); ) { fn(m); if (!m[0]) re.lastIndex++; } };
  // the catch list goes first: it has a ready fix, so it wins over a plain "not in the dictionary"
  for (const c of catches(text)) if ({ spelling, grammar, style }[c.type]) add(c.at, c.length, c.type, c.message, [matchCase(text.slice(c.at, c.at + c.length), c.fix[0])]);
  if (grammar) {
    // text that arrived in the wrong encoding, and look-alike letters from another alphabet
    scan(/â€™|â€˜|â€œ|â€\u009d|â€“|â€”|Ã©|Ã¨|Ã¼|Ã±|Â(?=[ £°])/g, (m) => add(m.index, m[0].length, "grammar", "Garbled characters.", [{ "â€™": "’", "â€˜": "‘", "â€œ": "“", "â€\u009d": "”", "â€“": "–", "â€”": "—", "Ã©": "é", "Ã¨": "è", "Ã¼": "ü", "Ã±": "ñ", "Â": "" }[m[0]]]));
    scan(/(?=\p{L}*[\p{Script=Cyrillic}\p{Script=Greek}])(?=\p{L}*[A-Za-z])(?<!\p{L})\p{L}{3,}/gu, (m) => add(m.index, m[0].length, "grammar", "Mixed alphabets: a look-alike letter is hiding here.", [[...m[0]].map((c) => LOOKALIKE[c] || c).join("")]));
    scan(/([!?,;:])\1+|(?<!\.)\.\.(?!\.)/g, (m) => add(m.index, m[0].length, "grammar", "Doubled punctuation.", [m[0][0]]));
  }
  if (style) scan(/[^.!?\n]+[.!?]?/g, (m) => { if ((m[0].match(/,/g) || []).length >= 4 && wordsOf(m[0]).length > 25) add(m.index + m[0].search(/\S/), m[0].trim().length, "style", "Muddled: this sentence is doing too much. Split it where the idea changes."); });
  // the wrong word or phrase: these carry a ready fix, so they go ahead of the dictionary
  if (grammar) {
    scan(new RegExp(HEARD_RE), (m) => add(m.index, m[0].length, "grammar", "This phrase is usually written differently.", [fromMap(HEARD_MAP, m[0])]));
    if (ANY_CONTEXT.test(text)) for (const [re, from, to, why] of IN_CONTEXT) scan(new RegExp(re.source, "gi"), (m) => {
      const at = m[0].toLowerCase().indexOf(from);
      if (at < 0) return;
      const lead = from.length - from.trimStart().length, word = from.trim();
      add(m.index + at + lead, word.length, "grammar", why, [matchCase(text.slice(m.index + at + lead, m.index + at + lead + word.length), to.trim())]);
    });
  }
  if (spelling) scan(new RegExp(WORD), (m) => { if (!/[\d@\/\\]/.test(text[m.index - 1] || "") && !known(m[0])) add(m.index, m[0].length, "spelling", "Not in the dictionary."); });
  if (grammar) {
    scan(/\b([\p{L}]+)(\s+)\1\b/giu, (m) => { if (!["had", "that", "very"].includes(m[1].toLowerCase())) add(m.index, m[0].length, "grammar", "Repeated word.", [m[1]]); });
    scan(/\b(a) (?=[aeio][a-z]|hour|honest)(?!one\b|once|eu)/gi, (m) => add(m.index, 1, "grammar", "Use “an” before a vowel sound.", [matchCase(m[1], "an")]));
    scan(/\b(an) (?=[bcdfgjklmnpqrstvwxz][a-z])/gi, (m) => add(m.index, 2, "grammar", "Use “a” before a consonant sound.", [matchCase(m[1], "a")]));
    scan(/[^\s.!?]( {2,})(?=\S)/g, (m) => add(m.index + 1, m[1].length, "grammar", "Extra spaces.", [" "]));
    scan(/ +(?=[,.;:!?](\s|$))/g, (m) => add(m.index, m[0].length, "grammar", "No space before punctuation.", [""]));
    scan(/[,;:](?=\p{L})/gu, (m) => add(m.index, 1, "grammar", "Add a space after this.", [m[0] + " "]));
    scan(/(?<=^|[.!?]\s+)(?<!\b(?:e\.g|i\.e|etc|vs|Dr|Mr|Ms|Mrs)\.\s+)[a-z](?=[a-z])/g, (m) => add(m.index, 1, "grammar", "Start the sentence with a capital.", [m[0].toUpperCase()]));
    for (const [re, fix, message] of [...CONFUSED, ...GRAMMAR]) scan(new RegExp(re.source, re.global ? re.flags : re.flags + "g"), (m) => add(m.index, m[0].length, "grammar", message, [matchCase(m[0], fix(m[0]))]));
  }
  if (style) {
    // a claim with a source or a figure in the same sentence is left alone
    scan(new RegExp(CLAIM_RE), (m) => { const rest = text.slice(m.index).split(/[.!?](\s|$)/)[0]; if (!/\d|\(|\[|according to|https?:/i.test(rest)) add(m.index, m[0].length, "style", "Says who? Name the source, or give the figure."); });
    scan(new RegExp(REDUNDANT_RE), (m) => add(m.index, m[0].length, "style", "Says the same thing twice.", [fromMap(REDUNDANT_MAP, m[0])]));
    scan(new RegExp(LONG_RE), (m) => add(m.index, m[0].length, "style", "This can be shorter.", [fromMap(LONG_MAP, m[0])]));
    scan(new RegExp(CLICHE_RE), (m) => add(m.index, m[0].length, "style", "A tired phrase. Say the plain thing you mean."));
    scan(new RegExp(WORDY_RE), (m) => add(m.index, m[0].length, "style", "This can be shorter.", [fromMap(WORDY, m[0])]));
    scan(/\b(is|are|was|were|be|been|being)\s+(\w+ed|given|taken|made|done|seen|known|written|shown)\b(\s+by\b)/gi, (m) => add(m.index, m[0].length, "style", "Passive voice: say who does it first."));
    scan(/[^.!?\n]+[.!?]?/g, (m) => { if (wordsOf(m[0]).length > 35) add(m.index + m[0].search(/\S/), m[0].trim().length, "style", "Long sentence. Consider splitting it."); });
  }
  out.sort((a, b) => a.at - b.at || b.length - a.length);
  return out.filter((x, i) => !out.slice(0, i).some((y) => y.at <= x.at && x.at < y.at + y.length));
}

export const syllables = (w) => Math.max(1, (w.toLowerCase().replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g) || []).length);
const TRANSITIONS = /\b(however|therefore|meanwhile|because|although|also|then|first|second|finally|next|for example|as a result|in contrast|similarly|still|so|but|yet)\b/i;
export function analyse(text) {
  const words = wordsOf(text), sents = sentencesOf(text).filter((s) => wordsOf(s).length), paras = text.split(/\n+/).filter((p) => p.trim());
  const n = words.length || 1, s = sents.length || 1, syl = words.reduce((a, w) => a + syllables(w), 0);
  const lengths = sents.map((x) => wordsOf(x).length), mean = n / s;
  const spread = Math.sqrt(lengths.reduce((a, l) => a + (l - mean) ** 2, 0) / s);
  const ease = Math.round(Math.max(0, Math.min(100, 206.835 - 1.015 * (n / s) - 84.6 * (syl / n))));
  const flow = [];
  if (sents.length > 3 && spread < 4) flow.push("Your sentences are all about the same length. Mix short and long ones.");
  const starts = sents.map((x) => (wordsOf(x)[0] || "").toLowerCase());
  const runs = starts.filter((w, i) => i > 1 && w === starts[i - 1] && w === starts[i - 2]);
  if (runs.length) flow.push(`Three sentences in a row start with “${runs[0]}”.`);
  if (sents.length > 5 && sents.filter((x) => TRANSITIONS.test(x)).length / s < 0.15) flow.push("Few linking words. Add “because”, “however” or “for example” to guide the reader.");
  if (paras.some((p) => wordsOf(p).length > 150)) flow.push("A paragraph runs past 150 words. Break it up.");
  const skip = new Set("the and that with for this have from are was were will would their there they them your about which when what been more than into some also because".split(" "));
  const counts = dict();
  for (const w of words) { const k = w.toLowerCase(); if (k.length > 3 && !skip.has(k)) counts[k] = (counts[k] || 0) + 1; }
  const overused = Object.entries(counts).filter(([, c]) => c > 3 && c / n > 0.02).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (overused.length) flow.push("Used a lot: " + overused.map(([w, c]) => `${w} (${c})`).join(", ") + ".");
  return { words: words.length, characters: text.length, sentences: sents.length, paragraphs: paras.length, averageSentence: Math.round(mean * 10) / 10, ease,
    grade: Math.max(0, Math.round((0.39 * (n / s) + 11.8 * (syl / n) - 15.59) * 10) / 10), level: ease >= 80 ? "Very easy" : ease >= 60 ? "Plain" : ease >= 40 ? "Fairly hard" : "Hard",
    readingMinutes: Math.max(1, Math.round(n / 220)), speakingMinutes: Math.max(1, Math.round(n / 140)), flow, overused,
    unique: new Set(words.map((w) => w.toLowerCase())).size, longest: sents.reduce((a, x) => (x.length > a.length ? x : a), "") };
}
// Important words, most important first; used to search for sources.
export function keywords(text, limit = 6) {
  const stop = new Set("about after again against also among because been before being between both could does doing down during each from further have having here into itself just more most myself only other ought over same should some such than that their theirs them then there these they this those through under until very were what when where which while will with would your yours".split(" "));
  const score = dict();
  for (const w of wordsOf(text)) { const k = w.toLowerCase(); if (k.length > 3 && !stop.has(k)) score[k] = (score[k] || 0) + 1 + (rank ? Math.max(0, (rank.get(k) ?? 6) - 1) / 3 : 0); }
  return Object.entries(score).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([w]) => w);
}

/* ---------- rewriting, without any server ---------- */
const CONTRACT = [["do not", "don't"], ["does not", "doesn't"], ["is not", "isn't"], ["are not", "aren't"], ["cannot", "can't"], ["will not", "won't"], ["it is", "it's"], ["that is", "that's"], ["we are", "we're"], ["you are", "you're"], ["they are", "they're"], ["I am", "I'm"], ["did not", "didn't"], ["have not", "haven't"], ["would not", "wouldn't"]];
const swap = (text, pairs) => pairs.reduce((t, [a, b]) => t.replace(new RegExp("\\b" + a.replace(/'/g, "['’]") + "\\b", "gi"), (m) => matchCase(m, b)), text);
const tidy = (t) => t.replace(/ {2,}/g, " ").replace(/ +([,.;:!?])/g, "$1").replace(/(^|[.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase());
export const humanize = (t) => tidy(swap(t.replace(STIFF_RE, (m) => fromMap(STIFF, m)), CONTRACT));
export const formalize = (t) => tidy(swap(t, CONTRACT.map(([a, b]) => [b, a]).concat([["get", "obtain"], ["a lot of", "many"], ["kids", "children"], ["show", "demonstrate"], ["but", "however"]])));
export const concise = (t) => tidy(t.replace(WORDY_RE, (m) => fromMap(WORDY, m)));
export function fixAll(text, opts) {
  for (const p of check(text, { spelling: false, style: false, ...opts }).reverse()) if (p.fix.length) text = text.slice(0, p.at) + p.fix[0] + text.slice(p.at + p.length);
  return text;
}
