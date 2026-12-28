// Just the facts: compares how several websites report one story, keeps the concrete details they share, says who
// reported each, and leaves out opinion and padding. It only picks sentences that were really written, never makes any up.
import { words } from "./engine.js";
import { sentences } from "./voice.js";

const PADDING = /^(but |so |well,|and yet|imagine|think about|in other words|to be (fair|clear)|it('s| is) (worth|no secret|clear|hard|easy|important)|here('s| is| are)|that('s| is) (why|because|what)|read|watch|listen|follow|click|sign up|subscribe|image|photo|video)|\?$|\b(i think|i believe|in my (view|opinion)|we (think|believe)|arguably|unbelievabl\w+|shocking\w*|jaw-dropping|game-?chang\w+|mind-blowing|must-read|you won't believe|stay tuned|newsletter|this (article|story|post)|contributed to this|(reporting|editing) by|all rights reserved)\b/i;
const WHY = /\b(because|due to|as a result|in response to|result(ed|ing) (from|in)|caused by|led to|in order to|(prompted|triggered|sparked|driven|blamed) (by|on)|blam(ed|es)|aim(ed|s) (at|to)|in retaliation|stem(s|med) from|following (a|an|the)|amid|over (concerns|fears|claims|allegations))\b/i;
const HARD = /\d|\b(said|says|confirmed|announced|according to|ruled|charged|killed|injured|arrested|signed|voted|filed|found|told|reported)\b/i;

/** Pages: [{ source, body }], best first. Returns { facts: [{ text, sources }], why: [...] }. */
export function justFacts(title, pages, max = 6) {
  const all = [];
  pages.forEach((p, n) => p.body.filter((b) => b.kind !== "heading").flatMap((b) => sentences(b.text, 1e6)).slice(0, 80).forEach((text, i) => {
    if (text.length < 45 || text.length > 330 || PADDING.test(text) || !/[.!”"’)]$/.test(text)) return;
    all.push({ text, i, n, source: p.source, words: words(text), nums: new Set((text.match(/\d[\d,.]*\d|\d/g) || []).map((x) => x.replace(/,/g, ""))) });
  }));
  const df = new Map(); for (const s of all) for (const w of s.words) df.set(w, (df.get(w) || 0) + 1);
  const idf = (w) => Math.log(1 + all.length / (df.get(w) || 1)), mass = (ws) => [...ws].reduce((t, w) => t + idf(w), 0), about = words(title);
  const alike = (a, b) => { let both = 0, n = 0; for (const w of a.words) if (b.words.has(w)) { both += idf(w); n++; } return n < 3 ? 0 : both / Math.min(mass(a.words), mass(b.words)); };
  // a different figure for the same thing isn't agreement
  const clash = (a, b) => a.nums.size && b.nums.size && ![...a.nums].some((x) => b.nums.has(x));
  for (const s of all) {
    s.backing = new Set([s.source]);
    for (const o of all) if (o.source !== s.source && !s.backing.has(o.source) && alike(s, o) >= 0.45 && !clash(s, o)) s.backing.add(o.source);
    const onTopic = [...s.words].filter((w) => about.has(w)).length;
    s.score = (s.backing.size - 1) * 2.2 + (HARD.test(s.text) ? 1 : 0) + Math.min(s.nums.size, 3) * 0.5 + Math.min(onTopic, 4) * 0.4 + 1.6 / (1 + s.i * 0.35) - s.n * 0.15;
  }
  const taken = [], take = (list, n) => { const got = []; for (const s of list) { if (got.length >= n) break; if (taken.some((t) => alike(s, t) > 0.5)) continue; taken.push(s); got.push(s); } return got.map((s) => ({ text: s.text, sources: [...s.backing] })); };
  const ranked = all.sort((a, b) => b.score - a.score);
  const why = take(ranked.filter((s) => WHY.test(s.text) && ([...s.words].some((w) => about.has(w)))).slice(0, 12), 2);
  return { facts: take(ranked, max), why };
}
