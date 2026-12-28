// Reads RSS and Atom feeds and turns their markup into plain text.

const PER_SOURCE = 30;
const MAX_CHARS = 1_500_000;

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", pound: "£", euro: "€", copy: "©", trade: "™", reg: "®" };
export function decode(s) {
  return String(s || "").replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]+));/gi, (m, hex, dec, name) => {
    if (name) return NAMED[name.toLowerCase()] ?? m;
    const n = hex ? parseInt(hex, 16) : parseInt(dec, 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : "";
  });
}

/** Feed markup to one line of plain text. The app only ever shows this as text, never as HTML. */
/** Novelty lettering back to ordinary letters: 𝓯𝓪𝓷𝓬𝔂, ｗｉｄｅ and ⓑⓤⓑⓑⓛⓔ text, stacked accents, and the "â€™" mess of a badly saved page. */
export function tidyLetters(t) {
  return t.replace(/[\u{1D400}-\u{1D7FF}\uFF01-\uFF5E\u24B6-\u24E9\u{1F130}-\u{1F149}\u{1F150}-\u{1F169}\u{1F170}-\u{1F189}\u2102-\u2149]+/gu, (m) => [...m].map((c) => { const n = c.codePointAt(0); for (const a of [0x1f130, 0x1f150, 0x1f170]) if (n >= a && n < a + 26) return String.fromCharCode(65 + n - a); return /[\u2116\u2122\u2126]/.test(c) ? c : c.normalize("NFKC"); }).join(""))
    .replace(/([\u0300-\u036f]{1,2})[\u0300-\u036f]+/g, "$1").replace(/â€™/g, "’").replace(/â€˜/g, "‘").replace(/â€œ/g, "“").replace(/â€\u009d/g, "”").replace(/â€“/g, "–").replace(/â€”/g, "—").replace(/â€¦/g, "…").replace(/Ã©/g, "é").replace(/Â(?=[ £©®°])/g, "");
}
/** A headline shouted entirely in capitals, calmed down to Title Case. */
export const calmCaps = (t) => (t.length > 24 && t === t.toUpperCase() && /[A-Z]{4}/.test(t) ? t.toLowerCase().replace(/(^|[\s“"(-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : t);
export function plain(s) {
  let t = String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  if (!/<[a-z]/i.test(t)) t = decode(t);          // escaped HTML inside the feed
  t = t.replace(/<(script|style|figure)\b[\s\S]*?<\/\1\s*>/gi, " ").replace(/<\/?[a-z!][^>]*>/gi, " ");
  return tidyLetters(decode(t)).replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, "").replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}

/** The first sentence or two, so every story is quick to read and quick to say out loud. */
export function brief(s, max = 300) {
  let t = plain(s)
    .replace(/\s*(The post .{0,200} appeared first on .*|Continue reading\.{0,3}|Read (more|full article|the full story).*|Comments)$/i, "")
    .replace(/\s*(\[(…|\.\.\.|&hellip;)\]|…)\s*$/, "…").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max), end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return end > max * 0.35 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:–—-]+$/, "") + "…";
}

export function webUrl(s) {
  try { const u = new URL(plain(s)); return u.protocol === "https:" || u.protocol === "http:" ? u.href : ""; } catch { return ""; }
}

const inner = (x, tag) => (x.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i")) || [])[1] || "";
const attr = (tag, name) => (tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, "i")) || [])[1] || "";

function image(x) {
  let best = "", width = -1;
  for (const tag of x.match(/<(?:media:content|media:thumbnail|enclosure)\b[^>]*>/gi) || []) {
    const url = attr(tag, "url"), type = attr(tag, "type") || attr(tag, "medium");
    if (!url || (type && !/image/i.test(type))) continue;
    const w = Number(attr(tag, "width")) || 0;
    if (w > width) { best = url; width = w; }
  }
  if (!best) best = attr((decode(x.slice(0, 6000)).match(/<img\b[^>]*>/i) || [""])[0], "src");
  const url = webUrl(best);
  return url.startsWith("https:") ? url : "";
}

/** RSS 2.0, RDF or Atom text to stories. Anything without a title, a web link and a real date is left out. */
export function parseFeed(xml, source, now = Date.now()) {
  xml = String(xml || "").slice(0, MAX_CHARS);
  const tag = /<entry[\s>]/i.test(xml) && !/<item[\s>]/i.test(xml) ? "entry" : "item";
  const out = [];
  for (const part of xml.split(new RegExp(`<${tag}(?=[\\s>])`, "i")).slice(1, PER_SOURCE + 1)) {
    const x = part.split(new RegExp(`</${tag}>`, "i"))[0];
    const links = x.match(/<link\b[^>]*>/gi) || [];
    const alt = links.find((l) => /href=/i.test(l) && (!/\srel=/i.test(l) || /rel=["']alternate/i.test(l)));
    const url = webUrl(inner(x, "link")) || (alt ? webUrl(attr(alt, "href")) : "");
    const title = plain(inner(x, "title"));
    const time = Date.parse(plain(inner(x, "pubDate") || inner(x, "published") || inner(x, "dc:date") || inner(x, "updated")));
    if (!title || !url || !Number.isFinite(time)) continue;
    const text = brief(inner(x, "description") || inner(x, "summary") || inner(x, "content") || inner(x, "content:encoded"));
    out.push({ source: source.id, title, url, time: Math.min(time, now), text: text === title ? "" : text, image: image(x) });
  }
  return out;
}
