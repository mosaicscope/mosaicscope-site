// Cloudflare Pages Function: /api/news
// The latest technology stories from the outlets below, for Scout. The browser can't read other sites' feeds
// directly, so this fetches them server-side, boils each one down to plain text and returns one list.
// Only public RSS/Atom feeds and the Hacker News search API: no keys, no scraping. Sorting, merging and ranking happen in
// the browser (engine.js) because they depend on what you like. Cached for two minutes.
// To add an outlet, add a line here: id, name, feed address, and how much its judgement counts (1 is normal).

export const SOURCES = [
  { id: "bbc", name: "BBC News", url: "https://feeds.bbci.co.uk/news/technology/rss.xml", weight: 1.3 },
  { id: "guardian", name: "The Guardian", url: "https://www.theguardian.com/uk/technology/rss", weight: 1.2 },
  { id: "nyt", name: "New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml", weight: 1.2 },
  { id: "sky", name: "Sky News", url: "https://feeds.skynews.com/feeds/rss/technology.xml", weight: 1 },
  { id: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/feed/", weight: 1.1 },
  { id: "verge", name: "The Verge", url: "https://www.theverge.com/rss/index.xml", weight: 1.1 },
  { id: "ars", name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", weight: 1.15 },
  { id: "wired", name: "Wired", url: "https://www.wired.com/feed/rss", weight: 1.05 },
  { id: "engadget", name: "Engadget", url: "https://www.engadget.com/rss.xml", weight: 0.95 },
  { id: "register", name: "The Register", url: "https://www.theregister.com/headlines.atom", weight: 1 },
  { id: "mit", name: "MIT Technology Review", url: "https://www.technologyreview.com/feed/", weight: 1.1 },
  { id: "404", name: "404 Media", url: "https://www.404media.co/rss/", weight: 1 },
  { id: "bleeping", name: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/", weight: 1 },
  { id: "hn", name: "Hacker News", url: "https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=40", weight: 0.9 },
];

const UA = "Mozilla/5.0 (compatible; ScoutNews/1.0; feed reader)";
const PER_SOURCE = 30;
const MAX_CHARS = 1_500_000;
const TIMEOUT_MS = 7000;
const TTL = 120;

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", pound: "£", euro: "€", copy: "©", trade: "™", reg: "®" };
export function decode(s) {
  return String(s || "").replace(/&(?:#x([0-9a-f]{1,6})|#(\d{1,7})|([a-z]+));/gi, (m, hex, dec, name) => {
    if (name) return NAMED[name.toLowerCase()] ?? m;
    const n = hex ? parseInt(hex, 16) : parseInt(dec, 10);
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : "";
  });
}

/** Feed markup to one line of plain text. The app only ever shows this as text, never as HTML. */
export function plain(s) {
  let t = String(s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  if (!/<[a-z]/i.test(t)) t = decode(t);          // escaped HTML inside the feed
  t = t.replace(/<(script|style|figure)\b[\s\S]*?<\/\1\s*>/gi, " ").replace(/<\/?[a-z!][^>]*>/gi, " ");
  return decode(t).replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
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

export function parseHackerNews(data, now = Date.now()) {
  return (data?.hits || []).map((h) => ({
    source: "hn",
    title: plain(h.title),
    url: webUrl(h.url) || `https://news.ycombinator.com/item?id=${encodeURIComponent(h.objectID)}`,
    time: Math.min((Number(h.created_at_i) || 0) * 1000, now),
    text: "", image: "",
    points: Number(h.points) || 0,
    comments: Number(h.num_comments) || 0,
    discuss: `https://news.ycombinator.com/item?id=${encodeURIComponent(h.objectID)}`,
  })).filter((h) => h.title && h.time);
}

async function load(source) {
  const r = await fetch(source.url, {
    headers: { "User-Agent": UA, Accept: "application/rss+xml, application/atom+xml, application/xml, application/json;q=0.9, */*;q=0.5" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cf: { cacheTtl: TTL, cacheEverything: true },
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const items = source.id === "hn" ? parseHackerNews(await r.json()) : parseFeed(await r.text(), source);
  if (!items.length) throw new Error("no stories in feed");
  return items;
}

export async function collect() {
  const got = await Promise.allSettled(SOURCES.map(load));
  return {
    updated: Date.now(),
    // an outlet that fails is reported, never papered over
    sources: SOURCES.map((s, i) => ({ id: s.id, name: s.name, weight: s.weight, ok: got[i].status === "fulfilled", count: got[i].value?.length || 0 })),
    items: got.flatMap((g) => g.value || []),
  };
}

export async function onRequestGet(ctx) {
  const cache = caches.default, key = new Request(new URL("/api/news", ctx.request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const body = await collect();
  const ok = body.items.length > 0;
  const res = new Response(JSON.stringify(body), {
    status: ok ? 200 : 502,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": ok ? `public, max-age=30, s-maxage=${TTL}` : "no-store" },
  });
  if (ok) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
