// The reading behind the premium Write tools. Text in, findings out: { at, len, note, to }. No page needed.
import { wordsOf, sentencesOf, analyse } from "./writing.js";

const set = (s) => new Set(s.trim().split(/\s+/));
const GLUE = set("a an the and or but if so as at by for from in into of off on onto out over to up with about after again all also am any are be been before being between both can could did do does doing down during each few further get got had has have having he her here hers him his how i is it its itself just like may me might more most much must my no nor not now of once only other our ours own same shall she should some such than that their theirs them then there these they this those through too under until upon us very was we were what when where which while who whom whose why will would you your yours because been every even still back there's it's that's i'm don't didn't");
const WORD = /[\p{L}][\p{L}'’]*/gu;
const low = (w) => w.toLowerCase().replace(/’/g, "'");
export function spans(text) { const out = []; for (const m of text.matchAll(WORD)) out.push({ w: m[0], k: low(m[0]), at: m.index, len: m[0].length }); return out; }
const NOT_END = /(?:^|[\s(“"])(?:mr|mrs|ms|dr|prof|st|jr|sr|vs|etc|e\.g|i\.e|no|fig|cf|approx|inc|ltd|co|[a-z])\.$/i;
export function sentences(text) {
  const out = [];
  let from = 0;
  for (const p of text.split("\n")) {
    let start = 0;
    for (const m of p.matchAll(/[.!?…]+["”’')\]]*(?=\s|$)/g)) { const end = m.index + m[0].length; if (NOT_END.test(p.slice(0, end)) && end < p.length) continue; push(start, end); start = end; }
    push(start, p.length);
    from += p.length + 1;
    function push(a, b) { const raw = p.slice(a, b), lead = raw.length - raw.trimStart().length, t = raw.trim(); if (/\p{L}/u.test(t)) out.push({ at: from + a + lead, len: t.length, text: t }); }
  }
  return out;
}
export function paragraphsOf(text) { const out = []; let at = 0; for (const p of text.split("\n")) { if (p.trim()) out.push({ at, len: p.length, text: p }); at += p.length + 1; } return out; }
const startSet = (text) => { const s = new Set(); for (const q of sentences(text)) { const m = /\p{L}/u.exec(q.text); s.add(q.at + m.index); } return s; };
const many = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const stem = (k) => k.replace(/'s$/, "").replace(/(?:ies)$/, "y").replace(/([^s])s$/, "$1").replace(/(?:ing|ed|ly)$/, "") || k;

/* style */
export const sticky = (text) => sentences(text).map((s) => { const w = spans(s.text), glue = w.filter((q) => GLUE.has(q.k)).length; return { ...s, glue: w.length ? glue / w.length : 0, n: w.length }; }).filter((s) => s.n >= 10 && s.glue >= 0.5).sort((a, b) => b.glue - a.glue).map((s) => ({ at: s.at, len: s.len, note: `${Math.round(s.glue * 100)}% small words. Say who does what.` }));
export function echoes(text, near = 20) {
  const w = spans(text), last = new Map(), out = new Map();
  w.forEach((q, i) => { if (q.k.length < 4 || GLUE.has(q.k)) return; const k = stem(q.k), j = last.get(k); if (j != null && i - j <= near) { const e = out.get(k) || out.set(k, { word: q.k, at: [] }).get(k); if (!e.at.includes(w[j])) e.at.push(w[j]); e.at.push(q); } last.set(k, i); });
  return [...out.values()].sort((a, b) => b.at.length - a.at.length).flatMap((e) => e.at.map((q) => ({ at: q.at, len: q.len, note: `“${e.word}” again within ${near} words`, group: e.word })));
}
const SLOW = set("had was were been thought felt knew remembered wondered realized realised seemed believed considered imagined recalled history background generally usually once ago always"), FAST = set("ran jumped grabbed hit threw shouted slammed turned pulled pushed rushed opened closed fell kicked caught raced burst snapped struck leapt fired broke cut drove went came took gave said asked");
export const pacing = (text) => paragraphsOf(text).filter((p) => spans(p.text).length > 7).map((p) => { const w = spans(p.text), slow = w.filter((q) => SLOW.has(q.k)).length / w.length, fast = w.filter((q) => FAST.has(q.k)).length / w.length, talk = (p.text.match(/[“"][^”"]+[”"]/g) || []).join(" ").length / p.text.length, long = w.length / Math.max(1, sentences(p.text).length), score = Math.max(0, Math.min(100, Math.round(50 + slow * 350 + (long - 15) * 1.5 - fast * 350 - talk * 40))); return { ...p, score, slow: score >= 65 }; });
const SAID = set("said says say asked asks ask"), TAGS = "said says asked asks replied answered shouted whispered yelled cried screamed muttered mumbled murmured exclaimed snapped growled hissed barked roared gasped sighed laughed giggled chuckled declared announced stated insisted demanded pleaded begged retorted interjected opined quipped sneered grunted moaned groaned wailed bellowed boomed chirped purred drawled stammered stuttered ejaculated smiled grinned smirked added continued told explained agreed argued warned admitted suggested called".split(" ");
export function dialogue(text) {
  const speech = [...text.matchAll(/“[^”\n]+”|"[^"\n]+"/g)].map((m) => ({ at: m.index, len: m[0].length })), all = spans(text).length || 1, spoken = speech.reduce((n, s) => n + spans(text.slice(s.at, s.at + s.len)).length, 0), finds = [], tag = new RegExp(`^[,.]?\\s*(?:(?:[Hh]e|[Ss]he|[Tt]hey|I|[Ww]e|[Ii]t|[Tt]he\\s+\\w+|[A-Z]\\w+)\\s+)?(${TAGS.join("|")})\\b(\\s+(?:he|she|they|I|the \\w+|[A-Z]\\w+))?(\\s+\\w+ly\\b)?`);
  let tags = 0;
  for (const s of speech) { const after = text.slice(s.at + s.len, s.at + s.len + 70), m = tag.exec(after); if (!m) continue; tags++; const at = s.at + s.len + after.indexOf(m[1]); if (!SAID.has(m[1].toLowerCase())) finds.push({ at, len: m[1].length, note: `“${m[1]}” draws attention to itself. “Said” is invisible.` }); else if (m[3]) finds.push({ at: s.at + s.len + m[0].lastIndexOf(m[3].trim()), len: m[3].trim().length, note: `“${m[3].trim()}” tells us how. Can the words do it?` }); }
  return { share: spoken / all, lines: speech.length, tags, finds };
}
const SENSES = { Sight: "see saw seen look looked watch watched bright dark colour color red blue green yellow black white gold golden silver shadow shadows light glow glowed gleam glitter shine shone pale dim glance glanced stare stared view shimmer sparkle blurred", Sound: "hear heard listen listened loud quiet silent silence noise whisper whispered shout shouted bang crash hum hummed buzz buzzed echo echoed click clicked roar roared creak creaked ring rang thud murmur hiss hissed music song rustle rustled", Touch: "touch touched feel cold hot warm cool rough smooth soft hard wet dry sharp sticky silky heavy icy damp grip gripped rub rubbed tingle sting stung ache ached", Smell: "smell smelled smelt scent stink stank odour odor fragrance perfume aroma musty reek reeked sniff sniffed smoky", Taste: "taste tasted sweet sour bitter salty spicy delicious tangy savoury savory flavour flavor bland tart" };
export const senses = (text) => { const w = spans(text); return Object.entries(SENSES).map(([name, list]) => { const s = set(list), hit = w.filter((q) => s.has(q.k)); return { name, n: hit.length, finds: hit.map((q) => ({ at: q.at, len: q.len, note: name })) }; }); };
const phrases = (text, list, note) => { const re = new RegExp(`(?<![\\p{L}'’])(?:${[...list].sort((a, b) => b.length - a.length).map(esc).join("|")})(?![\\p{L}'’])`, "giu"); return [...text.matchAll(re)].map((m) => ({ at: m.index, len: m[0].length, note: typeof note === "function" ? note(m[0].toLowerCase()) : note })); };
const WEAK = { Padding: ["very", "really", "quite", "rather", "just", "actually", "basically", "literally", "totally", "simply", "extremely", "absolutely", "somewhat", "fairly", "pretty much"], "Not sure": ["maybe", "perhaps", "possibly", "i think", "i feel", "i believe", "it seems", "kind of", "sort of", "probably", "might be", "could be"], Vague: ["thing", "things", "stuff", "a lot", "lots of", "nice", "good", "bad", "big", "small", "interesting", "various", "several", "some kind of", "something", "somehow", "etc"] };
export const weakWords = (text) => Object.entries(WEAK).flatMap(([k, l]) => phrases(text, l, k)).sort((a, b) => a.at - b.at);
const PRO = { "I, me, my": "i me my mine myself", "You": "you your yours yourself yourselves", "He": "he him his himself", "She": "she her hers herself", "We": "we us our ours ourselves", "They": "they them their theirs themselves", "It": "it its itself" };
export function pronouns(text) {
  const w = spans(text), starts = startSet(text), who = Object.entries(PRO).map(([name, l]) => { const s = set(l), hit = w.filter((q) => s.has(q.k.replace(/'.*/, ""))); return { name, n: hit.length, first: hit.filter((q) => starts.has(q.at)).length, finds: hit.map((q) => ({ at: q.at, len: q.len, note: name })) }; }).filter((p) => p.n);
  return { who, share: who.reduce((n, p) => n + p.n, 0) / (w.length || 1), first: who.reduce((n, p) => n + p.first, 0) / (starts.size || 1) };
}
const LINK = /^(?:however|therefore|meanwhile|because|although|though|also|then|first|second|third|finally|next|for (?:example|instance)|as a result|in (?:contrast|addition|short|fact|other words|the end)|similarly|still|so|but|yet|and|or|this|these|that|those|such|another|instead|later|after|before|when|while|since|once|now|even|on the other hand|at the same time|besides|moreover|furthermore|likewise|consequently|thus|hence)\b/i;
export const transitions = (text) => { const p = paragraphsOf(text).filter((q) => spans(q.text).length > 11), key = (t) => new Set(spans(t).filter((q) => q.k.length > 3 && !GLUE.has(q.k)).map((q) => stem(q.k))); return p.slice(1).flatMap((q, i) => { const s = sentences(q.text)[0]; if (!s || LINK.test(s.text)) return []; const was = key(p[i].text), now = key(s.text); return [...now].some((k) => was.has(k)) ? [] : [{ at: q.at + s.at, len: s.len, note: "Starts something new without a link back. Is that what you want?" }]; }); };
const SOUND = [["their", "there", "they're"], ["your", "you're"], ["its", "it's"], ["to", "too", "two"], ["then", "than"], ["affect", "effect"], ["whose", "who's"], ["principal", "principle"], ["complement", "compliment"], ["lose", "loose"], ["weather", "whether"], ["peace", "piece"], ["stationary", "stationery"], ["accept", "except"], ["advice", "advise"], ["practice", "practise"], ["led", "lead"], ["passed", "past"], ["bare", "bear"], ["brake", "break"], ["cite", "sight", "site"], ["council", "counsel"], ["discreet", "discrete"], ["elicit", "illicit"], ["ensure", "insure", "assure"], ["forth", "fourth"], ["hear", "here"], ["hole", "whole"], ["knew", "new"], ["know", "no"], ["peak", "peek", "pique"], ["pore", "pour", "poor"], ["quiet", "quite"], ["rain", "reign", "rein"], ["right", "write", "rite"], ["role", "roll"], ["steal", "steel"], ["threw", "through"], ["waist", "waste"], ["wear", "where", "were"]];
const PLAIN = new Set(["to", "no", "know", "new", "knew", "were", "where", "right", "here", "hear", "poor", "through", "two"]); // far too common to be worth a look every time
export const homonyms = (text, all = false) => spans(text).flatMap((q) => { const s = SOUND.find((g) => g.includes(q.k)); return s && (all || !PLAIN.has(q.k)) ? [{ at: q.at, len: q.len, note: `or ${s.filter((x) => x !== q.k).join(", ")}?`, group: s.join(" / ") }] : []; });
const FEEL = "happy sad angry afraid scared nervous excited worried anxious jealous lonely proud ashamed embarrassed guilty surprised shocked confused frustrated annoyed disappointed relieved bored tired furious terrified delighted miserable hopeful hopeless calm upset";
export const emotionTells = (text) => [...text.matchAll(new RegExp(`\\b(?:was|were|is|are|felt|feel|feels|feeling|looked|seemed|became|grew|got)\\s+(?:(?:so|very|really|a (?:little|bit)|quite|too)\\s+)?(${FEEL.split(" ").join("|")})\\b|\\b(?:with|in)\\s+(anger|fear|joy|sadness|excitement|relief|surprise|disgust|shame|despair)\\b`, "gi"))].map((m) => ({ at: m.index, len: m[0].length, note: `Names the feeling (${(m[1] || m[2]).toLowerCase()}). What would we see?` }));
export function openings(text) {
  const s = sentences(text).map((q) => { const w = spans(q.text); return { ...q, k: w[0]?.k, wl: w[0]?.len, wa: q.at + (w[0]?.at || 0) }; }), count = new Map(), runs = [];
  s.forEach((q) => count.set(q.k, (count.get(q.k) || 0) + 1));
  for (let i = 0; i < s.length; ) { let j = i; while (j < s.length && s[j].k === s[i].k) j++; if (j - i >= 3) runs.push(...s.slice(i, j).map((q) => ({ at: q.wa, len: q.wl, note: `${j - i} in a row start with “${q.k}”` }))); i = j; }
  return { total: s.length, top: [...count].sort((a, b) => b[1] - a[1]).slice(0, 6), finds: runs };
}
export const hardest = (text) => paragraphsOf(text).filter((p) => wordsOf(p.text).length >= 15).map((p) => { const a = analyse(p.text); return { ...p, grade: a.grade, level: a.level, words: a.words, long: a.averageSentence }; }).sort((a, b) => b.grade - a.grade);
// pairs: [["utilise", "use"], ...]
export function swaps(text, pairs, { whole = true, exact = false } = {}) {
  pairs = pairs.filter((p) => p[0]);
  if (!pairs.length) return [];
  const map = new Map(pairs.map(([a, b]) => [exact ? a : a.toLowerCase(), b ?? ""])), re = new RegExp((whole ? "(?<![\\p{L}\\p{N}])" : "") + "(?:" + pairs.map((p) => p[0]).sort((a, b) => b.length - a.length).map(esc).join("|") + ")" + (whole ? "(?![\\p{L}\\p{N}])" : ""), exact ? "gu" : "giu");
  return [...text.matchAll(re)].map((m) => { const to = map.get(exact ? m[0] : m[0].toLowerCase()); return { at: m.index, len: m[0].length, to: exact ? to : likeCase(m[0], to), note: to ? `Use “${to}”` : "Take out" }; }).filter((f) => f.to !== text.slice(f.at, f.at + f.len));
}
export const likeCase = (was, to) => (!to ? to : was.length > 1 && was === was.toUpperCase() && was !== was.toLowerCase() ? to.toUpperCase() : was[0] !== was[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to);
export const pairsFrom = (s) => s.split("\n").map((l) => l.split(/\s*(?:=>|→|\t|=)\s*/)).filter((p) => p.length > 1 && p[0].trim()).map((p) => [p[0].trim(), p[1].trim()]);

/* consistency: each returns groups of ways the same thing was written */
const ways = (list) => { const by = new Map(); for (const f of list) (by.get(f.group) || by.set(f.group, []).get(f.group)).push(f); return [...by].map(([name, finds]) => { const n = new Map(); finds.forEach((f) => n.set(f.way, (n.get(f.way) || 0) + 1)); return { name, finds, ways: [...n].sort((a, b) => b[1] - a[1]) }; }).filter((g) => g.ways.length > 1); };
export function hyphens(text) {
  const keys = new Map();
  for (const m of text.matchAll(/(?<![\p{L}-])(\p{L}{2,})-(\p{L}{2,})(?![\p{L}-])/gu)) keys.set((m[1] + m[2]).toLowerCase(), [m[1].toLowerCase(), m[2].toLowerCase()]);
  const w = spans(text);
  w.forEach((q, i) => { const n = w[i + 1]; if (n && text.slice(q.at + q.len, n.at) === " ") { const k = q.k + n.k; if (!keys.has(k) && w.some((z) => z.k === k)) keys.set(k, [q.k, n.k]); } });
  const out = [];
  for (const [k, [a, b]] of keys) for (const m of text.matchAll(new RegExp(`(?<![\\p{L}-])${esc(a)}([- ]?)${esc(b)}(?![\\p{L}-])`, "giu"))) out.push({ at: m.index, len: m[0].length, group: k, way: a + m[1] + b });
  return ways(out);
}
export function capitals(text) {
  const starts = startSet(text), by = new Map(), lines = new Set(paragraphsOf(text).filter((p) => { const w = spans(p.text); return w.length < 12 && w.filter((q) => /^\p{Lu}/u.test(q.w)).length > w.length * 0.6; }).flatMap((p) => spans(p.text).map((q) => p.at + q.at)));
  for (const q of spans(text)) { if (starts.has(q.at) || lines.has(q.at) || q.len < 4 || (q.w === q.w.toUpperCase()) || /[“"‘(]\s*$/.test(text.slice(Math.max(0, q.at - 2), q.at))) continue; (by.get(q.k) || by.set(q.k, []).get(q.k)).push({ at: q.at, len: q.len, group: q.k, way: /^\p{Lu}/u.test(q.w) ? q.k[0].toUpperCase() + q.k.slice(1) : q.k }); }
  return ways([...by.values()].flat());
}
const KNOWN = set("USA UK EU UN US TV PDF OK ID CEO HTML URL DIY FAQ AM PM BBC NASA NATO DVD CD GPS USB PC IT II III IV VI VII VIII IX XI XII");
export function abbreviations(text) {
  const uses = new Map(), defs = new Map(), out = [];
  for (const m of text.matchAll(/(?<![\p{L}\p{N}-])(\p{Lu}{2,6})s?(?![\p{L}\p{N}])/gu)) (uses.get(m[1]) || uses.set(m[1], []).get(m[1])).push(m.index);
  for (const m of text.matchAll(/((?:[\p{L}-]+\s+){1,8})\((\p{Lu}{2,6})s?\)/gu)) { const words = m[1].trim().split(/[\s-]+/), L = m[2]; let j = words.length, ok = true; for (let i = L.length - 1; i >= 0; i--) { do j--; while (j >= 0 && words[j][0].toUpperCase() !== L[i]); if (j < 0) { ok = false; break; } } if (ok) (defs.get(L) || defs.set(L, []).get(L)).push(m.index + m[0].indexOf("(") + 1); }
  for (const [a, at] of uses) {
    const d = defs.get(a) || [], line = (i, note) => out.push({ at: i, len: a.length, note, group: a });
    if (!d.length) { if (!KNOWN.has(a)) line(at[0], `${a} is never explained`); continue; }
    if (at[0] < d[0]) line(at[0], `${a} is used before it is explained`);
    d.slice(1).forEach((i) => line(i, `${a} is explained again`));
    if (at.length === d.length) line(d[0], `${a} is explained but never used. Drop the abbreviation.`);
  }
  return out.sort((a, b) => a.at - b.at);
}
const UKUS = "colour color,favour favor,honour honor,labour labor,neighbour neighbor,behaviour behavior,flavour flavor,humour humor,rumour rumor,harbour harbor,vapour vapor,odour odor,parlour parlor,favourite favorite,centre center,theatre theater,metre meter,litre liter,fibre fiber,calibre caliber,defence defense,offence offense,licence license,travelled traveled,travelling traveling,traveller traveler,cancelled canceled,cancelling canceling,modelling modeling,labelled labeled,fuelled fueled,jewellery jewelry,grey gray,tyre tire,plough plow,programme program,catalogue catalog,dialogue dialog,analogue analog,cheque check,kerb curb,aluminium aluminum,mould mold,moustache mustache,pyjamas pajamas,sceptical skeptical,storey story,ageing aging,judgement judgment,enrol enroll,fulfil fulfill,skilful skillful,instalment installment,analyse analyze,paralyse paralyze,catalyse catalyze,manoeuvre maneuver,paediatric pediatric,anaemia anemia,oestrogen estrogen,foetus fetus,whilst while,learnt learned,dreamt dreamed,burnt burned,spelt spelled".split(",").map((p) => p.split(" "));
const UNSURE = new Set(["check", "program", "story", "tire", "license", "while", "dialog", "meter", "learned", "burned", "burnt", "spelt", "curb"]); // also ordinary words on the other side
const ISE = /^(\p{L}{3,})(is|iz)(e|es|ed|ing|er|ers|ation|ations)$/u, NEVER = /^(?:advis|advert|surpris|exerc|comprom|superv|telev|improv|rev|dev|desp|disgu|franch|enterpr|prem|prom|expert|excis|incis|merchand|apprais|comprise|rais|prais|cruis|bruis|pris|siz|seiz|capsiz|prize)/;
export function variants(text, want = "") {
  const list = [], uk = new Map(UKUS.flatMap(([b, a]) => [[b, a], [b + "s", a + "s"], [b + "ed", a + "ed"], [b + "ing", a + "ing"]])), us = new Map([...uk].map(([b, a]) => [a, b]));
  for (const q of spans(text)) {
    const m = ISE.exec(q.k);
    if (uk.has(q.k)) list.push({ ...q, side: "uk", other: uk.get(q.k) });
    else if (us.has(q.k) && !UNSURE.has(q.k)) list.push({ ...q, side: "us", other: us.get(q.k) });
    else if (m && !NEVER.test(q.k) && !/^(?:prec|conc|otherw|likew|no|ra|po|w)is/.test(q.k)) list.push({ ...q, side: m[2] === "is" ? "uk" : "us", other: m[1] + (m[2] === "is" ? "iz" : "is") + m[3] });
  }
  const n = { uk: list.filter((q) => q.side === "uk").length, us: list.filter((q) => q.side === "us").length };
  want ||= n.us > n.uk ? "us" : "uk";
  return { ...n, want, finds: list.filter((q) => q.side !== want).map((q) => ({ at: q.at, len: q.len, to: likeCase(q.w, q.other), note: `${want === "uk" ? "British" : "American"}: ${q.other}` })) };
}
const SMALL = "zero one two three four five six seven eight nine ten eleven twelve".split(" ");
export function numerals(text, want = "words", upto = 10) {
  const out = { words: 0, digits: 0, finds: [] };
  for (const m of text.matchAll(/(?<![\p{L}\p{N}$£€.,:\/#%-])(\d{1,2})(?![\p{L}\p{N}%°:\/-]|[.,]\d)/gu)) { const n = +m[1], before = text.slice(Math.max(0, m.index - 14), m.index), after = text.slice(m.index + m[0].length, m.index + m[0].length + 14); if (n > upto || n > 12 || n === 0 || /(?:figure|table|clause|section|chapter|page|step|part|version|no\.?|article|level|room|unit|day|week)\s*$/i.test(before) || /^\s*(?:am|pm|a\.m|p\.m|kg|km|cm|mm|g|m|ml|mb|gb|hz|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|st|nd|rd|th|percent|per cent|million|billion|,?\s*\d{4})\b/i.test(after) || /(?:^|\n)\s*$/.test(before) && /^[.)]/.test(after) || /(?:january|february|march|april|may|june|july|august|september|october|november|december)\s*$/i.test(before)) continue; out.digits++; if (want === "words") out.finds.push({ at: m.index, len: m[0].length, to: startSetHas(text, m.index) ? likeCase("A", SMALL[n]) : SMALL[n], note: SMALL[n] }); }
  for (const q of spans(text)) { const n = SMALL.indexOf(q.k); if (n < 2 || n > upto) continue; out.words++; if (want === "digits" && !startSetHas(text, q.at)) out.finds.push({ at: q.at, len: q.len, to: String(n), note: String(n) }); }
  out.finds.sort((a, b) => a.at - b.at);
  return out;
}
const startSetHas = (text, at) => /(?:^|[.!?…]["”’')]*\s|\n)["“‘(]*$/.test(text.slice(Math.max(0, at - 6), at));
// lists: an array of lists, each an array of line texts
export const endings = (lists) => lists.map((items) => { const end = (t) => (/[.!?]$/.test(t) ? "." : /[;,]$/.test(t) ? t.at(-1) : ""), body = items.slice(0, -1).map(end), all = items.map(end), count = (e) => all.filter((x) => x === e).length, want = [".", ";", ",", ""].sort((a, b) => count(b) - count(a))[0], odd = items.map((_, i) => i).filter((i) => all[i] !== want && !(i === items.length - 1 && (want === ";" || want === ",") && all[i] === ".")); return { want, odd: new Set(body).size > 1 || odd.length ? odd : [] }; });

/* captions: “Figure 3” in the words against the captions themselves */
export function captionCheck(text) {
  const caps = [], out = [];
  for (const p of paragraphsOf(text)) { const m = /^\s*(figure|table)\s+(\d+)\s*[.:–—-]/i.exec(p.text); if (m) caps.push({ kind: m[1].toLowerCase(), n: +m[2], at: p.at, len: m[0].length }); }
  for (const kind of ["figure", "table"]) {
    const mine = caps.filter((c) => c.kind === kind), refs = [...text.matchAll(new RegExp(`\\b${kind}\\s+(\\d+)`, "gi"))].filter((m) => !mine.some((c) => m.index >= c.at && m.index < c.at + c.len)), Name = kind[0].toUpperCase() + kind.slice(1);
    mine.forEach((c, i) => { if (c.n !== i + 1) out.push({ at: c.at, len: c.len, note: `${Name} ${c.n} comes where ${Name} ${i + 1} should be` }); if (!refs.some((r) => +r[1] === c.n)) out.push({ at: c.at, len: c.len, note: `${Name} ${c.n} is never mentioned in the text` }); });
    for (const r of refs) if (!mine.some((c) => c.n === +r[1])) out.push({ at: r.index, len: r[0].length, note: `There is no ${Name} ${r[1]}` });
  }
  return out.sort((a, b) => a.at - b.at);
}

/* contracts */
export function definedTerms(text) {
  const defs = new Map(), out = [], add = (t, at, len) => { t = t.trim(); if (/^\p{Lu}/u.test(t) && t.length < 60) (defs.get(t) || defs.set(t, []).get(t)).push({ at, len }); };
  for (const m of text.matchAll(/[“"]([^”"\n]{2,60})[”"]\s+(?:means?|shall mean|has the meaning|refers to|includes)\b/g)) add(m[1], m.index, m[1].length + 2);
  for (const m of text.matchAll(/\((?:(?:together|collectively|each|in each case)[,\s]+)*(?:the|an?|our|each an?)?\s*[“"]([^”"\n]{2,60})[”"](?:\s+(?:or|and)\s+(?:the\s+)?[“"]([^”"\n]{2,60})[”"])?\)/gi)) { add(m[1], m.index + m[0].indexOf(m[1]) - 1, m[1].length + 2); if (m[2]) add(m[2], m.index + m[0].lastIndexOf(m[2]) - 1, m[2].length + 2); }
  const inDef = (i) => [...defs.values()].flat().some((d) => i >= d.at && i < d.at + d.len);
  for (const [t, at] of defs) { at.slice(1).forEach((d) => out.push({ ...d, note: `“${t}” is defined twice` })); const used = [...text.matchAll(new RegExp(`(?<![\\p{L}])${esc(t)}(?:s|es|'s|’s)?(?![\\p{L}])`, "gu"))].filter((m) => !inDef(m.index)); if (!used.length) out.push({ ...at[0], note: `“${t}” is defined but never used` }); else { const first = Math.min(...at.map((d) => d.at)), plain = [...text.matchAll(new RegExp(`(?<![\\p{L}])(?:the|this|that)\\s+${esc(t.toLowerCase())}(?![\\p{L}])`, "gu"))]; plain.slice(0, 5).forEach((m) => m.index > first && out.push({ at: m.index, len: m[0].length, note: `Did you mean the defined “${t}”?` })); } }
  const starts = startSet(text), loose = new Map(), heads = paragraphsOf(text).filter((p) => p.len < 70 && !/[.;:,]$/.test(p.text.trim())), inHead = (i) => heads.some((h) => i >= h.at && i < h.at + h.len);
  for (const m of text.matchAll(/(?<=\b(?:the|this|any|each|such|an?|of|under|all)\s)(\p{Lu}[\p{Ll}]+(?:\s\p{Lu}[\p{Ll}]+){0,3})(?![\p{L}])/gu)) { const t = m[1]; if (starts.has(m.index) || inDef(m.index) || inHead(m.index) || /^(?:January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|English|England|Wales|Scotland|United|European|American|British|Section|Clause|Schedule|Article|Annex|Exhibit|Appendix|Part|Act|Court|State)/.test(t) || [...defs.keys()].some((d) => t === d || t === d + "s" || t + "s" === d || t.startsWith(d + " ") || d.startsWith(t + " "))) continue; (loose.get(t) || loose.set(t, []).get(t)).push(m.index); }
  for (const [t, at] of loose) if (at.length > 1) out.push({ at: at[0], len: t.length, note: `“${t}” looks like a defined term (used ${at.length} times) but is never defined` });
  return { defs: [...defs].map(([t, d]) => ({ term: t, at: d[0].at, len: d[0].len })), finds: out.sort((a, b) => a.at - b.at) };
}
// numbers: [{ n: "4.2", at, len }] for every numbered clause, typed or from a numbered list
export const clauseNumbers = (text) => paragraphsOf(text).flatMap((p) => { const m = /^\s*(?:(?:clause|section|article)\s+)?(\d{1,3}(?:\.\d{1,3}){0,4})(?:[.):]?\s+|[.):]$)(?=\S|$)/i.exec(p.text); return m && !/^\s*\d{1,3}\s+(?:\p{Ll})/u.test(p.text) ? [{ n: m[1], at: p.at + m[0].indexOf(m[1]), len: m[1].length }] : []; });
export function crossRefs(text, numbers = clauseNumbers(text)) {
  const have = new Set(numbers.map((q) => q.n)), out = [];
  let total = 0;
  for (const q of numbers) { const p = q.n.split("."); for (let i = 1; i < p.length; i++) have.add(p.slice(0, i).join(".")); }
  for (const m of text.matchAll(/\b(clauses?|sections?|articles?|paragraphs?)\s+(\d{1,3}(?:\.\d{1,3})*(?:\([a-z]{1,4}\))*)((?:\s*(?:,|and|or|to)\s*\d{1,3}(?:\.\d{1,3})*)*)/gi)) {
    if (numbers.some((q) => q.at >= m.index && q.at < m.index + m[0].length)) continue;
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 24);
    if (/^\s*(?:of|in) (?:the|that|its) .*(?:act|code|regulation|law|agreement)/i.test(text.slice(m.index + m[0].length, m.index + m[0].length + 60)) && !/^\s*(?:of|in) (?:this|the) agreement/i.test(after)) continue;
    for (const r of (m[2].replace(/\(.*$/, "") + m[3]).matchAll(/\d+(?:\.\d+)*/g)) { total++; if (!have.has(r[0])) out.push({ at: m.index, len: m[0].length, note: `There is no ${m[1].toLowerCase().replace(/s$/, "")} ${r[0]}` }); }
  }
  return { total, clauses: numbers.length, finds: out };
}
export function clauseGaps(numbers) {
  const last = new Map(), out = [], seen = new Set();
  for (const q of numbers) { const p = q.n.split(".").map(Number), parent = p.slice(0, -1).join("."), n = p.at(-1), was = last.get(parent); if (seen.has(q.n)) out.push({ at: q.at, len: q.len, note: `${q.n} appears twice` }); else if (was == null ? n > 1 && (p.length > 1 || numbers[0] === q) : n !== was + 1) out.push({ at: q.at, len: q.len, note: was == null ? `Starts at ${q.n}, not ${[...p.slice(0, -1), 1].join(".")}` : `${q.n} comes after ${[...p.slice(0, -1), was].join(".")}` }); seen.add(q.n); last.set(parent, n); }
  return out;
}
export const unfinished = (text) => [...text.matchAll(/\[\s*[●•*_\s.…-]*\s*\]|\[[^\]\n]{1,80}\]|\bTB[CDA]\b|\bto be (?:confirmed|decided|agreed|completed)\b|_{3,}|\.{5,}|…{2,}|\bX{3,}\b|\bxx+\b|\blorem ipsum\b|<<[^>\n]*>>|\{\{[^}\n]*\}\}|[●■]|\bTODO\b|\?{2,}/gi)].filter((m) => !/^\[\d+\]$/.test(m[0]) && !(/^[●■]$/.test(m[0]) && /(?:^|\n)\s*$/.test(text.slice(Math.max(0, m.index - 3), m.index)))).map((m) => ({ at: m.index, len: m[0].length, note: "Still to fill in" }));

// what changed between two lists of words: [[kind, a, b]] where kind is "", "gone" or "added" (Myers)
export function changes(a, b, most = 4000) {
  let s = 0, e = 0;
  while (s < a.length && s < b.length && a[s] === b[s]) s++;
  while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
  const A = a.slice(s, a.length - e), B = b.slice(s, b.length - e), n = A.length, m = B.length, max = Math.min(n + m, most), v = new Int32Array(2 * max + 3), tape = [], steps = [];
  let found = -1;
  const mid = max + 1;
  for (let d = 0; d <= max && found < 0; d++) {
    tape.push(v.slice(mid - d - 1, mid + d + 2));
    for (let k = -d; k <= d; k += 2) { let x = k === -d || (k !== d && v[mid + k - 1] < v[mid + k + 1]) ? v[mid + k + 1] : v[mid + k - 1] + 1; while (x < n && x - k < m && A[x] === B[x - k]) x++; v[mid + k] = x; if (x >= n && x - k >= m) { found = d; break; } }
  }
  if (found < 0) { A.forEach((_, i) => steps.push(["gone", i, -1])); B.forEach((_, j) => steps.push(["added", -1, j])); }
  else {
    let x = n, y = m;
    for (let d = found; d > 0; d--) { const t = tape[d], at = (k) => t[k + d + 1], k = x - y, up = k === -d || (k !== d && at(k - 1) < at(k + 1)), pk = up ? k + 1 : k - 1, px = at(pk), py = px - pk; while (x > px && y > py && (x > px + (up ? 0 : 1) || y > py + (up ? 1 : 0))) steps.push(["", --x, --y]); if (up) steps.push(["added", -1, --y]); else steps.push(["gone", --x, -1]); }
    while (x > 0 && y > 0) steps.push(["", --x, --y]);
    steps.reverse();
  }
  return [...Array.from({ length: s }, (_, i) => ["", i, i]), ...steps.map(([k, i, j]) => [k, i < 0 ? -1 : i + s, j < 0 ? -1 : j + s]), ...Array.from({ length: e }, (_, i) => ["", a.length - e + i, b.length - e + i])];
}

/* a little dictionary of names, for fiction */
const NAMES = {
  British: ["Alice Arthur Beatrice Edmund Florence George Harriet Hugh Imogen Jasper Nell Oscar Poppy Rupert Tess Wilfred", "Ashdown Blackwood Carrow Fairfax Hartley Holloway Kingsley Marlowe Pemberton Ravenscroft Thorne Whitlock"],
  American: ["Austin Brooke Caleb Dakota Emmett Grace Hank June Logan Mae Nolan Ruby Savannah Travis Wade Wyatt", "Abbott Bishop Calloway Dalton Everett Hayes Lawson Maddox Porter Sullivan Walker Whitaker"],
  Irish: ["Aoife Brendan Cormac Deirdre Eoin Fiona Grainne Liam Maeve Niall Orla Padraig Roisin Seamus Sinead Tadhg", "Brennan Byrne Callaghan Doyle Flynn Gallagher Kavanagh Maguire Nolan O’Connor Quinn Sweeney"],
  Spanish: ["Alejandro Beatriz Carmen Diego Elena Fernando Inés Javier Lucía Marisol Mateo Paloma Rafael Sofía Tomás Valeria", "Aguilar Castillo Delgado Espinosa Fuentes Herrera Mendoza Navarro Ortega Romero Salazar Vega"],
  Nigerian: ["Adaeze Babajide Chiamaka Emeka Folake Ifeanyi Kelechi Ngozi Obinna Olumide Simisola Temitope Tunde Uche Yewande Zainab", "Adebayo Balogun Chukwu Eze Ibrahim Lawal Nwosu Obi Ogunleye Okafor Okonkwo Yusuf"],
  Indian: ["Aanya Arjun Deepa Ishaan Kavya Lakshmi Meera Nikhil Priya Rahul Rohan Sanjay Shreya Tara Varun Vikram", "Banerjee Bose Chatterjee Gupta Iyer Kapoor Malhotra Menon Nair Rao Sharma Verma"],
  Japanese: ["Aiko Daichi Emi Haruto Hana Kaito Kenji Mei Naoki Ren Sakura Sora Takumi Yui Yuki Yuto", "Fujimoto Hayashi Inoue Kobayashi Matsuda Nakamura Ogawa Sato Shimizu Tanaka Watanabe Yamamoto"],
  Arabic: ["Amira Farah Hassan Idris Jamila Karim Layla Mariam Nadia Omar Rania Samir Tariq Yara Youssef Zahra", "Abbas Darwish Farouk Haddad Hakim Khalil Mansour Nasser Qasim Rahman Saleh Zaki"],
  Fantasy: ["Aelar Brannoc Caelith Drystan Elowen Faelan Isolde Kaelen Lyra Morwen Nerys Orin Rhosyn Sorrel Thalia Vael", "Ashenmoor Briarwind Duskbane Emberfall Frosthollow Greymantle Ironvale Nightbloom Ravenmere Stormcrest Thornwood Winterbourne"],
};
export const NAME_KINDS = Object.keys(NAMES);
export function names(kind, n = 12, random = Math.random, letter = "") {
  const [f, l] = NAMES[kind].map((s) => s.split(" ")), first = letter ? f.filter((x) => x.normalize("NFD")[0].toLowerCase() === letter.toLowerCase()) : f, out = new Set();
  for (let i = 0; first.length && i < n * 30 && out.size < Math.min(n, first.length * l.length); i++) out.add(`${first[Math.floor(random() * first.length)]} ${l[Math.floor(random() * l.length)]}`);
  return [...out];
}

/* Code 128: letters, digits and symbols, packed two digits at a time where that is shorter */
const BARS = "212222,222122,222221,121223,121322,131222,122213,122312,132212,221213,221312,231212,112232,122132,122231,113222,123122,123221,223211,221132,221231,213212,223112,312131,311222,321122,321221,312212,322112,322211,212123,212321,232121,111323,131123,131321,112313,132113,132311,211313,231113,231311,112133,112331,132131,113123,113321,133121,313121,211331,231131,213113,213311,213131,311123,311321,331121,312113,312311,332111,314111,221411,431111,111224,111422,121124,121421,141122,141221,112214,112412,122114,122411,142112,142211,241211,221114,413111,241112,134111,111242,121142,121241,114212,124112,124211,411212,421112,421211,212141,214121,412121,111143,111341,131141,114113,114311,411113,411311,113141,114131,311141,411131,211412,211214,211232,2331112".split(",");
export function code128(text) {
  if (!/^[\x20-\x7e]{1,60}$/.test(text)) throw new Error("Use up to 60 plain letters, digits and symbols, with no accents.");
  const out = [], run = (i) => /^\d*/.exec(text.slice(i))[0].length;
  let i = 0, C = run(0) >= 4 || (run(0) === text.length && text.length === 2);
  out.push(C ? 105 : 104);
  while (i < text.length) {
    if (C) { if (run(i) >= 2) { out.push(+text.slice(i, i + 2)); i += 2; } else { out.push(100); C = false; } }
    else if (run(i) >= 4 && (run(i) % 2 === 0) && (run(i) >= 6 || i + run(i) === text.length)) { out.push(99); C = true; }
    else out.push(text.charCodeAt(i++) - 32);
  }
  out.push(out.reduce((s, v, k) => s + v * (k || 1), 0) % 103, 106);
  return out.map((v) => BARS[v]).join("");
}
export { many as plural, sentencesOf };
