// Scrub: removes what rides along with pasted or generated text. Hidden characters, watermarks,
// chat-window leftovers and markdown symbols are deleted outright.
const INVISIBLE = /[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\u3164\uFEFF\uFFA0\uFFF9-\uFFFB]/g;
// joiners are real in emoji and several scripts; only strip them where they cannot be doing anything
const JOINERS = /(?<=[\u0000-\u024F])[\u200C\u200D]+(?=[\u0000-\u024F]|$)/g;
const TAGS = /(?<!\u{1F3F4}[\u{E0020}-\u{E007F}]*)[\u{E0000}-\u{E007F}]/gu;
const SPACES = /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g;
const CHATTER = [
  /^\s*(?:certainly|sure|absolutely|of course|great question)[!,.][^\n]{0,120}?(?:here(?:'|’)?s|here is|here are)[^\n]*:\s*\n?/gim,
  /^\s*(?:here(?:'|’)?s|here is|here are) (?:a|an|the|your|some) (?:revised|rewritten|polished|improved|updated|draft|version)[^\n]*:\s*\n?/gim,
  /\bas an ai(?: language model)?,[^.!?\n]*[.!?]\s*/gi,
  /(?:^|(?<=[.!?]\s))(?:I hope this helps|Let me know if you(?:'|’)?(?:d like| have| need| want)|Would you like me to|Feel free to (?:ask|let me know))[^.!?\n]*[.!?]?/gim,
  /【[^】\n]*†[^】\n]*】|\[oaicite:[^\]]*\]|:contentReference\[[^\]]*\](?:\{[^}]*\})?|\bturn\d+(?:search|view|news)\d+\b/g,
];
export function scrub(text, { punctuation = true, markdown = true } = {}) {
  const counts = { hidden: 0, chatter: 0, markdown: 0, punctuation: 0 };
  const cut = (re, kind, to = "") => { text = text.replace(re, (...m) => { const next = typeof to === "function" ? to(...m) : to; if (next !== m[0]) counts[kind]++; return next; }); };
  for (const re of [INVISIBLE, JOINERS, TAGS]) cut(re, "hidden");
  cut(SPACES, "hidden", " ");
  for (const re of CHATTER) cut(re, "chatter");
  if (markdown) {
    cut(/\*\*(?=\S)([^\n]*?\S)\*\*/g, "markdown", (_, a) => a);
    cut(/^#{1,6} +/gm, "markdown");
    cut(/`([^`\n]+)`/g, "markdown", (_, a) => a);
  }
  if (punctuation) {
    cut(/ ?— ?/g, "punctuation", ", ");
    cut(/[“”]/g, "punctuation", '"');
    cut(/[‘’]/g, "punctuation", "'");
    cut(/…/g, "punctuation", "...");
  }
  return { text, counts, removed: Object.values(counts).reduce((a, b) => a + b, 0) };
}
// What is hiding in a piece of text, without changing it.
export const hidden = (text) => [INVISIBLE, JOINERS, TAGS].reduce((n, re) => n + (text.match(re)?.length || 0), 0);
// Scrub every text node of an element in place, keeping the formatting around it.
export function scrubNode(root, options) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
  let removed = 0;
  for (const n of nodes) { if (n.parentElement.closest("pre,code")) continue; const r = scrub(n.data, options); if (r.removed) { n.data = r.text; removed += r.removed; } }
  return removed;
}
