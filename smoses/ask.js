// How the helper stays honest. It finds the lines in real sources that answer a question, and anything the AI writes is
// checked against them: a sentence with a word or number the sources don't contain is thrown away.
import { words } from "./engine.js";
import { sentences } from "./voice.js";

const numbers = (t) => new Set((t.match(/\d[\d,]*(?:\.\d+)?/g) || []).map((x) => x.replace(/,/g, "").replace(/^0+(?=\d)/, "")));
const FILLER = words("what which who whom whose why when where how does did do is are was were tell explain happen happened happening mean many much long ask know find information according source sources");
const GLUE = words("because also although however while since during between within without include including there therefore according reported reports source sources state stated yes no not article story both each other another one two using such being well mention mentioned");
const key = (q) => new Set([...words(q)].filter((w) => !FILLER.has(w)));
const lines = (pages) => pages.flatMap((p, n) => p.body.filter((b) => b.kind !== "heading").flatMap((b) => sentences(b.text, 1e6)).slice(0, 120).filter((t) => t.length > 30 && t.length < 420).map((text, i) => ({ text, i, n, source: p.source, url: p.url || "", words: words(text), nums: numbers(text) })));
const weigher = (all) => { const df = new Map(); for (const s of all) for (const w of s.words) df.set(w, (df.get(w) || 0) + 1); return (w) => Math.log(1 + (all.length + 1) / ((df.get(w) || 0) + 1)); };

/** The lines that best answer a question. Pages: [{ source, url, body }]. */
export function pick(question, pages, max = 6) {
  const all = lines(pages), idf = weigher(all), want = key(question); if (!want.size) return [];
  const total = [...want].reduce((t, w) => t + idf(w), 0), why = /\bwhy|cause/i.test(question), count = /\bhow (many|much|long|old|far)|when\b/i.test(question);
  for (const s of all) {
    const hit = [...want].filter((w) => s.words.has(w)); s.cover = hit.reduce((t, w) => t + idf(w), 0) / total;
    s.score = s.cover ? s.cover + (why && /\b(because|due to|after|cause|found|over)\b/i.test(s.text) ? .2 : 0) + (count && s.nums.size ? .2 : 0) + .15 / (1 + s.i) - s.n * .02 : 0;
  }
  const out = [];
  for (const s of all.filter((s) => s.cover >= .34).sort((a, b) => b.score - a.score)) {
    if (out.length >= max) break;
    if (out.some((o) => [...s.words].filter((w) => o.words.has(w)).length > s.words.size * .7)) continue;
    out.push(s);
  }
  // a line's neighbour often finishes the thought
  if (out.length && out.length < max) { const a = out[0], next = all.find((s) => s.n === a.n && s.i === a.i + 1); if (next && !out.includes(next)) out.splice(1, 0, next); }
  return out;
}

/** Keeps only the AI's sentences whose every meaningful word and number is in the sources. */
export function grounded(answer, question, sources) {
  const known = new Set(GLUE), nums = new Set(); for (const s of [{ text: question }, ...sources]) { for (const w of words(s.text)) known.add(w); }
  for (const s of sources) for (const n of numbers(s.text)) nums.add(n);
  return sentences(String(answer || "").replace(/\[\d+\]|\*+/g, "").replace(/\s+([.,])/g, "$1"), 1e6).filter((s) => s.length > 12 && [...words(s)].every((w) => known.has(w)) && [...numbers(s)].every((n) => nums.has(n))).join(" ");
}

const DENIES = /\b(false|fake|hoax|debunk\w*|untrue|misleading|no evidence|myth|denie[sd]|incorrect|fabricated|baseless|did not|didn['’]t|was not|wasn['’]t|were not|is not|isn['’]t|never)\b/i;
/** What sources say about a claim. It reports who backs it, never that something simply "is true". */
export function checkClaim(claim, pages) {
  const all = lines(pages), idf = weigher(all), want = key(claim), nums = numbers(claim), denied = DENIES.test(claim), total = [...want].reduce((t, w) => t + idf(w), 0) || 1;
  const backs = [], differs = [], disputes = [], near = [];
  for (const s of all) {
    const cover = [...want].filter((w) => s.words.has(w) || nums.has(w)).reduce((t, w) => t + idf(w), 0) / total, hit = [...want].filter((w) => s.words.has(w)).length;
    if (cover < .45 || hit < 2) continue;
    const row = { text: s.text, source: s.source, url: s.url, cover };
    if (cover < .7) near.push(row);
    else if (DENIES.test(s.text) !== denied) disputes.push(row);
    else if (nums.size && s.nums.size && ![...nums].every((n) => s.nums.has(n))) differs.push(row);
    else if (nums.size && !s.nums.size) near.push(row);
    else backs.push(row);
  }
  const best = (list) => [...new Map(list.sort((a, b) => a.cover - b.cover).map((r) => [r.source, r])).values()].sort((a, b) => b.cover - a.cover).slice(0, 4);
  const b = best(backs), x = best(disputes), d = best(differs), n = b.length;
  const verdict = n && (x.length || d.length) ? ["mixed", "Sources disagree. Read both sides below."] : x.length ? ["disputed", "Sources dispute this."] : d.length ? ["differs", "Sources report it with different numbers."]
    : n > 1 ? ["backed", `${n} sources report this.`] : n ? ["single", "Only one source reports this, so treat it with care."] : ["none", "I found nothing that backs this up. That doesn't prove it's false."];
  return { verdict: verdict[0], say: verdict[1], backs: b, disputes: x, differs: d, near: n || x.length || d.length ? [] : best(near) };
}
