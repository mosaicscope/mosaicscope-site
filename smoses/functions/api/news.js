// Cloudflare Pages Function: /api/news
// The latest technology stories from the outlets below, for Smoses. The browser can't read other sites' feeds
// directly, so this fetches them server-side, boils each one down to plain text and returns one list.
// Only public RSS/Atom feeds and the Hacker News search API: no keys, no scraping. Sorting, merging and ranking happen in
// the browser (engine.js) because they depend on what you like. Cached for two minutes.
// To add an outlet, add a line here: id, name, feed address, and how much its judgement counts (1 is normal).

import { parseFeed, plain, webUrl } from "../../lib/feeds.js";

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

const UA = "Mozilla/5.0 (compatible; SmosesNews/1.0; feed reader)";
const TIMEOUT_MS = 7000;
const TTL = 120;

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
