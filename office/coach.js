// A quiet second opinion on the sentence you just finished. It only speaks when it has a rewrite to offer.
import { concise } from "./writing.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const STRUCTURE = [
  [/^The reason (?:why )?(.+?) (?:is|was) (?:because|that) (.+)$/, (m) => `${cap(m[1])} because ${m[2]}`, "Say the cause directly."],
  [/^There (?:is|are|was|were) ((?:a|an|many|some|several|few|a few|a lot of|lots of) [\w' -]{1,40}?) (?:who|that) ((?!(?:is|are|I|we|you|he|she|they|it|the|a|an|my|our|your|their|his|her|its|this|these|those)\b|[A-Z])\w.+)$/, (m) => `${cap(m[1])} ${m[2]}`, "Start with who or what is acting."],
  [/^(?:I|We) (?:just )?(?:wanted|would like) to (?:let you know|say) that (.+)$/i, (m) => cap(m[1]), "Get straight to the point."],
];

export function coach(sentence) {
  const s = sentence.trim();
  if (s.split(/\s+/).length < 5) return null;
  for (const [re, fix, why] of STRUCTURE) { const m = re.exec(s); if (m) return { rewrite: fix(m), why }; }
  // a run-on: one "and then" after another, with nowhere to breathe
  if (s.split(/\s+/).length > 22 && (s.match(/\band (?:then )?/gi) || []).length >= 3) {
    const parts = s.split(/,? and then /i);
    if (parts.length >= 3) return { rewrite: parts.map((p, i) => (i ? "Then " + p : p)).join(". "), why: "This one runs on: try shorter sentences." };
  }
  if (s.split(/\s+/).length > 30) {
    // split where the idea turns, keeping both halves long enough to stand up
    for (const m of s.matchAll(/(?:, (but|and) |; )(?=\w)/g)) {
      const a = s.slice(0, m.index), b = s.slice(m.index + m[0].length);
      if (a.split(/\s+/).length > 10 && b.split(/\s+/).length > 10 && /^(I|we|you|they|he|she|it|the|this|that|there|our|my|their)\b/i.test(b)) return { rewrite: `${a}. ${m[1] === "but" ? "But " + b : cap(b)}`, why: "A long sentence: two short ones read more easily." };
    }
  }
  const tight = concise(s);
  return tight !== s && s.length - tight.length >= 4 ? { rewrite: cap(tight), why: "The same meaning in fewer words." } : null;
}
// only sources that share real words with what you are writing
export const relevantTo = (keys, found) => found.filter((f) => keys.filter((k) => `${f.title} ${f.summary || ""}`.toLowerCase().includes(k.toLowerCase().slice(0, 6))).length >= Math.min(2, keys.length));
