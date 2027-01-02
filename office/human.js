// The AI check and the humaniser. Both run on this device. The check is a small trained model plus a list
// of habits; the humaniser edits those habits out, and with an AI model connected writes several versions
// and keeps the one that reads best without losing a name, a figure or a quote.
import { styleProfile, sentencesOf, wordsOf } from "./writing.js";

/* ---------- the check ---------- */
const TOKEN = /[a-z]+(?:'[a-z]+)?|[.,;!?()"—–]|\d+/g;
const tokens = (t) => (t.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').match(TOKEN) || []).map((w) => (/^\d/.test(w) ? "#" : w));

// the first line of the file is the bias and the two thresholds; then one "words<tab>weight" a line
export function readSigns(text) {
  const lines = text.trim().split("\n"), [bias, some, strong] = lines[0].split(" ").map(Number);
  return { bias, some, strong, weights: new Map(lines.slice(1).map((l) => { const [k, v] = l.split("\t"); return [k, v / 100]; })) };
}
let signs = null;
export const loadSigns = () => (signs ||= fetch(new URL("./lang/aisigns.txt", import.meta.url)).then((r) => { if (!r.ok) throw new Error("The checker did not load. Try again when you are online."); return r.text(); }).then(readSigns).catch((e) => { signs = null; throw e; }));

export function score(text, model) {
  const t = tokens(text), count = new Map();
  t.forEach((w, i) => { for (const k of i ? [w, t[i - 1] + " " + w] : [w]) if (model.weights.has(k)) count.set(k, (count.get(k) || 0) + 1); });
  let sum = 0, size = 0;
  for (const [k, n] of count) { const v = 1 + Math.log(n); sum += v * model.weights.get(k); size += v * v; }
  return (size ? sum / Math.sqrt(size) : 0) + model.bias;
}

export const ENOUGH = 80;
export function checkAI(text, model) {
  const words = wordsOf(text).length, found = tells(text);
  if (words < ENOUGH) return { level: "short", words, tells: found, title: "Too short to judge", detail: `I need about ${ENOUGH} words. There are ${words}.` };
  const s = score(text, model), level = s > model.strong ? "strong" : s > model.some ? "some" : "few";
  // where a reader scanning from "few" to "strong" would put it; not a probability
  const mark = Math.round(100 / (1 + Math.exp(-(s - (model.some + model.strong) / 2) * 1.4)));
  const lines = sentencesOf(text).filter((x) => wordsOf(x).length > 5).map((x) => ({ text: x, score: score(x, model) })).filter((x) => x.score > model.some).sort((a, b) => b.score - a.score).slice(0, 5);
  return { level, score: s, mark, words, tells: found, lines: level === "few" ? [] : lines,
    title: { strong: "Strong signs of AI writing", some: "Some signs of AI writing", few: "Few signs of AI writing" }[level],
    detail: { strong: "In testing, about 1 in 100 passages written by people scored this high. In news and web writing it was 2 to 5 in 100.", some: "Plenty of people write like this too. In testing, 1 in 20 human passages scored this high.", few: "That does not prove a person wrote it. The newest AI models usually pass this check." }[level] };
}

/* ---------- habits ---------- */
const cap = (s) => s && s[0].toUpperCase() + s.slice(1);
const like = (from, to) => (/^[A-Z]/.test(from) ? cap(to) : to);
// verb families: each ending keeps its own replacement
const verbs = (list) => list.trim().split("\n").flatMap((l) => { const [a, b] = l.split("|").map((x) => x.trim().split(/\s*,\s*/)); return a.map((w, i) => [w, b[i]]); });
const DET = "(?=\\s+(?:the|a|an|this|that|these|those|our|your|their|its|his|her|my|both|new|existing|all)\\b)";
const VERBS = verbs(`
delve into, delves into, delving into, delved into | look at, looks at, looking at, looked at
utilize, utilizes, utilizing, utilized | use, uses, using, used
utilise, utilises, utilising, utilised | use, uses, using, used
facilitate, facilitates, facilitating, facilitated | help, helps, helping, helped
underscore, underscores, underscoring, underscored | show, shows, showing, showed
showcase, showcases, showcasing, showcased | show, shows, showing, showed
elucidate, elucidates, elucidating, elucidated | explain, explains, explaining, explained
commence, commences, commencing, commenced | start, starts, starting, started
ascertain, ascertains, ascertaining, ascertained | find out, finds out, finding out, found out
embark on, embarks on, embarking on, embarked on | start, starts, starting, started
navigate the complexities of, navigates the complexities of, navigating the complexities of, navigated the complexities of | deal with, deals with, dealing with, dealt with
leveraging, harnessing, streamlining | using, using, simplifying
garner, garners, garnering, garnered | get, gets, getting, got`);
const GUARDED = verbs(`
leverage, leverages, leveraging, leveraged | use, uses, using, used
harness, harnesses, harnessing, harnessed | use, uses, using, used
foster, fosters, fostering, fostered | build, builds, building, built
bolster, bolsters, bolstering, bolstered | support, supports, supporting, supported
streamline, streamlines, streamlining, streamlined | simplify, simplifies, simplifying, simplified`);
const WORDS = Object.entries({ "a plethora of": "many", "a myriad of": "many", "myriad": "many", "a wide array of": "many", "a wide range of": "many", "a multitude of": "many", "a tapestry of": "a mix of", "a rich tapestry of": "a mix of", "multifaceted": "complex", "intricate": "detailed", "intricacies": "details", "meticulous": "careful", "meticulously": "carefully", "pivotal": "key", "paramount": "vital", "seamless": "smooth", "seamlessly": "smoothly", "holistic": "whole", "cutting-edge": "modern", "state-of-the-art": "modern", "groundbreaking": "new", "ever-evolving": "changing", "ever-changing": "changing", "game-changer": "big change", "game-changing": "important", "vibrant": "lively", "bustling": "busy", "invaluable": "very useful", "noteworthy": "notable", "in the realm of": "in", "in the world of": "in", "at the forefront of": "leading", "due to the fact that": "because", "in order to": "to", "with regard to": "about", "with respect to": "about", "a significant number of": "many", "has the potential to": "could", "have the potential to": "could", "is able to": "can", "are able to": "can" });
const esc = (w) => w.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
const mapRe = (pairs, tail = "\\b") => [new RegExp(`\\b(${pairs.map(([w]) => esc(w)).sort((a, b) => b.length - a.length).join("|")})${tail}`, "gi"), new Map(pairs)];

// how much of a hand each habit needs: 1 is always safe, 2 reshapes a clause, 3 reshapes a sentence
const swapRule = (level, why, [re, map]) => ({ level, why, re, to: (m) => like(m[0], map.get(m[0].toLowerCase())) });
const START = "(?<=^|[.!?]['\"”’)]?\\s|\\n)";
const RULES = [
  { level: 1, why: "Filler before the point", re: new RegExp(START + "(?:it(?:'|’)?s? (?:is )?(?:important|worth|crucial|essential|interesting)(?: to)? (?:not(?:e|ing)|mention(?:ing)?|remember(?:ing)?|understand(?:ing)?|recogni[sz](?:e|ing)) that|it should be noted that|needless to say,?|at its core,|at the end of the day,|in today(?:'|’)s (?:[\\w-]+ )*(?:world|age|era|landscape|society),|when all is said and done,|in the ever-evolving (?:world|landscape) of [\\w ]{2,30},)\\s+(\\w)", "gi"), to: (m) => m[1].toUpperCase() },
  { level: 1, why: "Stiff linking word", re: new RegExp(START + "(?:moreover|furthermore|additionally|notably|importantly|consequently|ultimately|in conclusion|in summary|to sum up|overall),\\s+(\\w)", "gi"), to: (m) => m[1].toUpperCase() },
  { level: 1, why: "Inflated importance", re: /\b(play|plays|played|playing) an? (?:\w+ and )?(?:crucial|vital|pivotal|significant|key|critical|central|essential|important) role in\b/gi, to: (m) => like(m[0], { play: "are central to", plays: "is central to", played: "was central to", playing: "being central to" }[m[1].toLowerCase()]) },
  { level: 1, why: "Inflated importance", re: /\b(stand|stands|stood|serve|serves|served) as an? (?:\w+ )?(?:testament|reminder) (?:to|of)\b/gi, to: (m) => like(m[0], /d$/i.test(m[1]) && !/^stand$/i.test(m[1]) ? "showed" : /s$/i.test(m[1]) ? "shows" : "show") },
  { level: 1, why: "Inflated importance", re: /\b(is|are|was|were) a testament to\b/gi, to: (m) => ({ is: "shows", are: "show", was: "showed", were: "showed" })[m[1].toLowerCase()] },
  swapRule(1, "A word AI overuses", mapRe(VERBS)), swapRule(1, "A word AI overuses", mapRe(GUARDED, DET)), swapRule(1, "A word AI overuses", mapRe(WORDS)),
  { level: 2, why: "“Not only… but also”", re: /\bnot only ([^,.;!?]{3,80}?),? but (?:also )?/gi, to: (m) => like(m[0], `${m[1]} and `) },
  { level: 2, why: "“It’s not just X, it’s Y”", re: new RegExp(START + "(it|this|that)((?:'|’)s| is) not (just|only|merely|simply) (about )?([^,.;!?—–]{2,70}?)(?:,|;|\\s*[—–])\\s*(?:it|this|that)(?:(?:'|’)s| is) (about )?([^.!?\n]{2,120})(?=[.!?])", "gi"), to: (m) => `${m[1]}${m[2]} ${m[6] || ""}${m[7]}, not just ${m[4] && !m[6] ? m[4] : ""}${m[5]}` },
  { level: 2, why: "A comment tacked on the end", re: /, (highlighting|underscoring|emphasi[sz]ing|demonstrating|showcasing|reflecting|illustrating) ((?:the|its|their|how|a|an|our)\b[^.!?;\n]{8,})(?=[.!?])/g, to: (m) => `. This ${{ h: "highlights", u: "shows", e: "stresses", d: "shows", s: "shows", r: "reflects", i: "shows" }[m[1][0]]} ${m[2]}` },
  { level: 2, why: "Dash used for drama", re: /(\w)\s*—\s*([^—.!?\n]{2,80}?)\s*—\s*(?=\w)/g, to: (m) => (/[,;]/.test(m[2]) ? `${m[1]} (${m[2].trim()}) ` : `${m[1]}, ${m[2].trim()}, `) },
  { level: 2, why: "Dash used for drama", re: /(\w)\s*—\s*(?=(\w+))/g, to: (m) => m[1] + (/^(it|this|that|they|we|you|he|she|i|there)$/i.test(m[2]) ? "; " : ", ") },
  { level: 3, why: "Too long in one breath", re: /(?<=[^.!?\n]{70,}), (and|but|so) (?=(?:it|this|they|we|you|he|she|I|there|these|those)\b[^.!?\n]{30,}[.!?])/g, to: (m) => `. ${m[1] === "and" ? "" : cap(m[1]) + " "}` },
];

// quotes, links, addresses and citations are never touched
const KEEP = /https?:\/\/\S+|\S+@\S+\.\w+|“[^”\n]*”|"[^"\n]*"|\([A-Z][^()\n]*\d{4}[a-z]?[^()\n]*\)|\[\d+(?:[-,]\s*\d+)*\]/g;
function shielded(text, fn) {
  const held = [];
  const out = fn(text.replace(KEEP, (m) => `\uE000${held.push(m) - 1}\uE001`));
  return out.replace(/\uE000(\d+)\uE001/g, (_, i) => held[+i]);
}

export function tells(text) {
  const out = [], kept = [...text.matchAll(KEEP)].map((m) => [m.index, m.index + m[0].length]);
  for (const r of RULES) for (const m of text.matchAll(r.re)) {
    const end = m.index + m[0].length;
    if (!kept.some(([a, b]) => a < end && m.index < b) && !out.some((o) => o.at < end && m.index < o.at + o.length)) out.push({ at: m.index, length: m[0].length, text: m[0].replace(/,?\s+\w$/, "").replace(/^, /, "").trim(), why: r.why, level: r.level });
  }
  return out.sort((a, b) => a.at - b.at);
}

/* ---------- the humaniser, on this device ---------- */
export const VOICES = {
  natural: { name: "Natural", ask: "Write the way a thoughtful person talks: plain words, contractions, some short sentences.", short: true },
  mine: { name: "Like me", ask: "Match the writer's own voice, described below.", short: true },
  professional: { name: "Professional", ask: "Clear, confident business English. Direct verbs, no jargon, no padding.", short: false },
  academic: { name: "Academic", ask: "Careful academic English: precise claims, hedged only where the evidence needs it, no contractions, no grand statements.", short: false },
  expert: { name: "High level", ask: "Write at the level of an experienced editor at a serious magazine: exact words, strong verbs, concrete detail already in the text, varied rhythm, and each sentence leading to the next.", short: false },
};
const SHORT = [["do not", "don't"], ["does not", "doesn't"], ["did not", "didn't"], ["is not", "isn't"], ["are not", "aren't"], ["was not", "wasn't"], ["cannot", "can't"], ["will not", "won't"], ["would not", "wouldn't"], ["should not", "shouldn't"], ["could not", "couldn't"], ["have not", "haven't"], ["has not", "hasn't"], ["it is", "it's"], ["that is", "that's"], ["there is", "there's"], ["we are", "we're"], ["you are", "you're"], ["they are", "they're"], ["I am", "I'm"], ["we have", "we've"], ["I have", "I've"]];
// "it is" shortens only when something follows it, and "we have" only before a past participle
const SHORT_RE = SHORT.map(([a, b]) => [new RegExp(`\\b${a}\\b(?=${/have$/.test(a) ? " (?:been|seen|done|made|found|had|taken|\\w{2,}ed)\\b" : / is$| are$| am$/.test(a) ? " [a-z]" : ""})`, "gi"), b]);
const LONG_RE = SHORT.filter(([, b]) => /n't$/.test(b)).map(([a, b]) => [new RegExp(`\\b${b.replace("'", "['’]")}\\b`, "gi"), a]);

const mend = (t) => t
  .replace(/\b([Aa])n (?=(?:key|vital|busy|lively|smooth|careful|complex|detailed|big|changing|modern|new|whole|very|notable|simple|many|leading)\b)/g, "$1 ")
  .replace(/\b([Aa]) (?=important\b)/g, "$1n ")
  .replace(/[ \t]{2,}/g, " ").replace(/ +([,.;:!?])/g, "$1")
  .replace(/(^|[.!?]\s+|\n)([a-z])(?=[a-z']*[ ,])/g, (_, a, b) => a + b.toUpperCase());

export function polish(text, { strength = 2, voice = "natural" } = {}) {
  const v = VOICES[voice] || VOICES.natural;
  const out = shielded(text, (t) => {
    for (const r of RULES) if (r.level <= strength) for (let last = ""; last !== t; ) { last = t; t = t.replace(r.re, (...a) => r.to(a)); }
    if (v.short && strength > 1) for (const [re, b] of SHORT_RE) t = t.replace(re, (m) => like(m, b));
    if (voice === "academic") for (const [re, a] of LONG_RE) t = t.replace(re, (m) => like(m, a));
    return mend(t);
  });
  // the same kind of apostrophe the writer already uses
  return /’/.test(text) && !/\w'\w/.test(text) ? out.replace(/(?<=\w)'(?=\w)/g, "’") : out;
}

/* ---------- the humaniser, with an AI model ---------- */
// what must survive a rewrite: figures, names in the middle of sentences, quotes, links, citations
export function facts(text) {
  const out = new Set((text.match(KEEP) || []));
  for (const m of text.matchAll(/\d[\d,.]*\d|\d/g)) out.add(m[0]);
  for (const m of text.matchAll(/(?<=[a-z,;] )[A-Z][a-zA-Z'’-]+(?: [A-Z][a-zA-Z'’-]+)*/g)) if (m[0].length > 1 && !/^I['’]/.test(m[0])) out.add(m[0]);
  return [...out];
}
const flat = (s) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/(?<=\d),(?=\d{3})/g, "");
export function lost(before, after) {
  const said = flat(after), known = new Set(flat(before).match(/\d[\d.]*\d|\d/g) || []);
  const missing = facts(before).filter((f) => !said.includes(flat(f)));
  const added = [...new Set(said.match(/\d[\d.]*\d|\d/g) || [])].filter((n) => !known.has(n));
  return { missing, added };
}
// how much of the subject is still there: the share of the longer words that come back in some form
const stems = (t) => new Set((t.toLowerCase().match(/[a-z]{5,}/g) || []).map((w) => w.slice(0, 5)));
export function kept(before, after) {
  const a = stems(before), b = stems(after);
  return a.size < 6 ? 1 : [...a].filter((w) => b.has(w)).length / a.size;
}
const DRIFT = 0.42;
const clean = (reply) => String(reply || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim().replace(/^(?:sure|certainly|of course|here(?:'s| is| are))[^\n]*:\s*\n+/i, "").replace(/^```\w*\n|\n```$/g, "").replace(/^"([\s\S]*)"$/, "$1").trim();

export const brief = (voice, strength, notes = []) => [
  "Rewrite the text so it reads as if a skilled person wrote it.", (VOICES[voice] || VOICES.natural).ask,
  strength > 2 ? "You may reorder ideas inside a paragraph and recast any sentence." : strength > 1 ? "Recast sentences where it helps, but keep the order of ideas." : "Change as little as you can.",
  "Keep every fact, name, number, quotation, link and citation exactly. Add no new facts, examples or opinions. Keep the same language and about the same length.",
  "Keep the seriousness of the original: no jokes, slang or chatty asides unless they are already there, and no talking down.",
  "Mix short and long sentences. Avoid these habits: “not only… but also”, “it's not X, it's Y”, lists of three, dashes for drama, a comment tacked on with “highlighting…”, and words like delve, crucial, pivotal, testament, tapestry, landscape, seamless, moreover.",
  ...notes, "Reply with only the rewritten text."].join(" ");

// Each paragraph gets a few tries. A try that loses or invents a fact is thrown away, the rest are
// scored by the check above, and one that reads clearly worse than the on-device edit loses to it.
export async function rewrite(text, { ask, model, voice = "natural", strength = 2, tries = 2, onStep = () => {}, signal } = {}) {
  const parts = text.split(/(\n+)/), todo = parts.filter((p, i) => i % 2 === 0 && wordsOf(p).length >= 8).length;
  const report = { byModel: 0, byRules: 0, refused: 0, problem: "" };
  let done = 0, out = "";
  const me = voice === "mine" ? styleProfile() : null;
  const mine = me?.sentences > 20 ? [`The writer's sentences average ${me.averageSentenceWords} words; they often use: ${(me.favouriteWords || []).slice(0, 10).join(", ")}.`] : [];
  const rate = (t) => score(t, model) + tells(t).length * 0.25;
  for (const [i, part] of parts.entries()) {
    if (i % 2 || wordsOf(part).length < 8) { out += i % 2 ? part : part && polish(part, { strength, voice }); continue; }
    signal?.throwIfAborted();
    onStep(++done, todo);
    const fallback = polish(part, { strength, voice });
    let best = null, at = Infinity, notes = mine;
    for (let n = 0; ask && !report.problem && n < tries; n++) {
      let said;
      try { said = clean(await ask(part, brief(voice, strength, notes))); } catch (e) { signal?.throwIfAborted(); report.problem = e.message; break; }
      const size = wordsOf(said).length / wordsOf(part).length, gone = lost(part, said);
      if (gone.missing.length || gone.added.length || size < 0.5 || size > 1.7 || kept(part, said) < DRIFT) {
        report.refused++;
        notes = [...mine, gone.missing.length ? `Your last try left out: ${gone.missing.slice(0, 6).join("; ")}. Keep them.` : gone.added.length ? "Your last try added figures that are not in the text. Do not." : size < 0.5 || size > 1.7 ? "Your last try was the wrong length." : "Your last try drifted from the meaning. Stay closer to the text."];
        continue;
      }
      const tidy = polish(said, { strength: 1, voice }), r = rate(tidy) + (1 - kept(part, said)) * 2;
      if (r < at) { best = tidy; at = r; }
      if (r < model.some - 0.5) break;
      notes = [...mine, "Your last try still sounded generic. Be plainer and vary the rhythm more."];
    }
    if (at > rate(fallback) + 0.5) best = null;
    if (best != null) report.byModel++; else report.byRules++;
    // one paragraph in, one paragraph out
    out += (best ?? fallback).replace(/\s*\n+\s*/g, " ");
  }
  return { text: out, ...report };
}
