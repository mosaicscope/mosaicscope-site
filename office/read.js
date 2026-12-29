// Reading: finds the parts of a document that matter to a question, and pulls out what it contains.
const STOP = new Set("the a an and or but of to in on for with is are was were be been it this that these those as at by from what who when where why how does do did can could would should will my our your their his her its about tell me please document text say says".split(" "));
export const stem = (w) => w.toLowerCase().replace(/['’]s$/, "").replace(/ies$/, "y").replace(/(?:ing|ed|es|ly|s)$/, (m, i) => (i > 2 ? "" : m)).replace(/e$/, "");
const tokens = (t) => (t.match(/[\p{L}\p{N}]+/gu) || []).filter((w) => !STOP.has(w.toLowerCase())).map(stem);
export const sentences = (t) => (t.match(/[^.!?\n]+(?:\.(?=\d)[^.!?\n]*)*[.!?]*["”')\]]*/g) || []).map((s) => s.trim()).filter(Boolean);

// BM25 over passages: rarer words count for more, long passages do not win by size.
export function rank(query, passages) {
  const docs = passages.map(tokens), mean = docs.reduce((a, d) => a + d.length, 0) / (docs.length || 1);
  const q = [...new Set(tokens(query))];
  const idf = Object.fromEntries(q.map((w) => { const n = docs.filter((d) => d.includes(w)).length; return [w, Math.log(1 + (docs.length - n + 0.5) / (n + 0.5))]; }));
  return docs.map((d, i) => {
    let score = 0, hit = 0;
    for (const w of q) { const f = d.filter((x) => x === w).length; if (f) { hit++; score += (idf[w] * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.length) / (mean || 1))); } }
    return { i, text: passages[i], score, cover: hit / (q.length || 1) };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
}

export function chunks(text, size = 6000) {
  const out = [];
  let now = "";
  for (let p of text.split(/\n+/)) {
    while (p.length > size) { const cut = p.lastIndexOf(" ", size) > size / 2 ? p.lastIndexOf(" ", size) : size; if (now) out.push(now), (now = ""); out.push(p.slice(0, cut)); p = p.slice(cut).trim(); }
    if (now && now.length + p.length + 1 > size) out.push(now), (now = "");
    now += (now ? "\n" : "") + p;
  }
  if (now.trim()) out.push(now);
  return out;
}
// The passages that bear on a question, in their original order, within a size limit.
export function relevant(question, text, size = 6000) {
  if (text.length <= size) return text;
  const parts = chunks(text, Math.min(900, size));
  const picked = new Set([0]);
  let used = parts[0].length;
  for (const { i } of rank(question, parts)) { if (!picked.has(i) && used + parts[i].length <= size) { picked.add(i); used += parts[i].length; } }
  return [...picked].sort((a, b) => a - b).map((i) => parts[i]).join("\n…\n");
}
// An answer taken from the document itself, or null when it does not cover the question.
export function answerFrom(question, text) {
  const all = sentences(text).filter((s) => !s.endsWith("?"));
  const best = rank(question, all).filter((x) => x.cover >= 0.5).slice(0, 3);
  return best.length ? best.sort((a, b) => a.i - b.i).map((x) => x.text) : null;
}

const unique = (l, n = 8) => [...new Set(l.map((x) => x.trim()))].slice(0, n);
export function digest(text) {
  const all = sentences(text);
  const month = "January|February|March|April|May|June|July|August|September|October|November|December";
  return {
    dates: unique(text.match(new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)? (?:${month})(?: \\d{4})?|\\b(?:${month}) \\d{1,2}(?:, \\d{4})?|\\b\\d{4}-\\d{2}-\\d{2}\\b|\\b(?:next|this) (?:week|month|Monday|Tuesday|Wednesday|Thursday|Friday)\\b|\\btomorrow\\b`, "g")) || []),
    figures: unique(text.match(/[$€£]\s?\d[\d,.]*(?:\s?(?:million|billion|thousand|k|m|bn))?|\b\d[\d,.]*\s?(?:%|percent\b|million\b|billion\b)/g) || []),
    names: unique((text.match(/(?<=[a-z,;] )(?:(?:Dr|Mr|Ms|Mrs)\.? )?[A-Z][a-z]+(?: [A-Z][a-z]+)*/g) || []).filter((n) => !new RegExp(`^(?:${month}|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|I)$`).test(n))),
    actions: unique(all.filter((s) => /\b(?:must|need(?:s)? to|should|will|has to|have to|deadline|due|by (?:Monday|Tuesday|Wednesday|Thursday|Friday|\d)|action:|to ?do)\b/i.test(s) && !s.endsWith("?")), 6),
    questions: unique(all.filter((s) => s.endsWith("?")), 6),
  };
}
