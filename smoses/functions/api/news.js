// Cloudflare Pages Function: /api/news?desk=tech|world|watch|alert
// The latest stories from the outlets below, for Smoses, one desk at a time so no single request does too much work. The browser can't read other sites' feeds
// directly, so this fetches them server-side, boils each one down to plain text and returns one list.
// Only public feeds and official public data: no keys, no scraping. Sorting, merging and ranking happen in
// the browser (engine.js) because they depend on what you like. Cached for two minutes.
// To add an outlet, add a line here: id, name, feed address, and how much its judgement counts (1 is normal).

import { parseDisasters, parseOutbreaks, parseQuakes, parseWeather } from "../../lib/alerts.js";
import { parseFeed, plain, webUrl } from "../../lib/feeds.js";

// Four desks: tech (the default), world, watch (whistleblowers and investigations) and alert (official emergency feeds).
// "site" ties two feeds from one newsroom together. "wall" marks a website that charges for most of its stories.
export const SOURCES = [
  { id: "bbc", name: "BBC News", url: "https://feeds.bbci.co.uk/news/technology/rss.xml", weight: 1.3 },
  { id: "guardian", name: "The Guardian", url: "https://www.theguardian.com/uk/technology/rss", weight: 1.2 },
  { id: "nyt", name: "New York Times", url: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml", weight: 1.2, wall: true },
  { id: "sky", name: "Sky News", url: "https://feeds.skynews.com/feeds/rss/technology.xml", weight: 1 },
  { id: "techcrunch", name: "TechCrunch", url: "https://techcrunch.com/feed/", weight: 1.1 },
  { id: "verge", name: "The Verge", url: "https://www.theverge.com/rss/index.xml", weight: 1.1, wall: true },
  { id: "ars", name: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", weight: 1.15 },
  { id: "wired", name: "Wired", url: "https://www.wired.com/feed/rss", weight: 1.05, wall: true },
  { id: "engadget", name: "Engadget", url: "https://www.engadget.com/rss.xml", weight: 0.95 },
  { id: "register", name: "The Register", url: "https://www.theregister.com/headlines.atom", weight: 1 },
  { id: "mit", name: "MIT Technology Review", url: "https://www.technologyreview.com/feed/", weight: 1.1, wall: true },
  { id: "404", name: "404 Media", url: "https://www.404media.co/rss/", weight: 1 },
  { id: "bleeping", name: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/", weight: 1 },
  { id: "hn", name: "Hacker News", url: "https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=40", weight: 0.9 },

  { id: "bbcworld", desk: "world", site: "bbc", name: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml", weight: 1.3 },
  { id: "nytworld", desk: "world", site: "nyt", name: "New York Times World", url: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml", weight: 1.2, wall: true },
  { id: "skyworld", desk: "world", site: "sky", name: "Sky News World", url: "https://feeds.skynews.com/feeds/rss/world.xml", weight: 1 },
  { id: "aljazeera", desk: "world", name: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", weight: 1.1 },
  { id: "npr", desk: "world", name: "NPR", url: "https://feeds.npr.org/1001/rss.xml", weight: 1.1 },
  { id: "dw", desk: "world", name: "DW", url: "https://rss.dw.com/rdf/rss-en-all", weight: 1.05 },
  { id: "france24", desk: "world", name: "France 24", url: "https://www.france24.com/en/rss", weight: 1.05 },

  { id: "wnn", desk: "watch", name: "Whistleblower Network News", url: "https://whistleblowersblog.org/feed/", weight: 1.2 },
  { id: "propublica", desk: "watch", name: "ProPublica", url: "https://www.propublica.org/feeds/propublica/main", weight: 1.3 },
  { id: "icij", desk: "watch", name: "ICIJ", url: "https://www.icij.org/feed/", weight: 1.25 },
  { id: "occrp", desk: "watch", name: "OCCRP", url: "https://www.occrp.org/en/feed", weight: 1.15 },
  { id: "bellingcat", desk: "watch", name: "Bellingcat", url: "https://www.bellingcat.com/feed/", weight: 1.2 },
  { id: "intercept", desk: "watch", name: "The Intercept", url: "https://theintercept.com/feed/?rss", weight: 1.1 },
  { id: "pressfreedom", desk: "watch", name: "Freedom of the Press", url: "https://freedom.press/issues/feed/", weight: 1 },
  { id: "eff", desk: "watch", name: "EFF", url: "https://www.eff.org/rss/updates.xml", weight: 0.8 },

  { id: "gdacs", desk: "alert", name: "GDACS disaster alerts", url: "https://www.gdacs.org/xml/rss.xml", weight: 1.3, read: async (r) => parseDisasters(await r.text()) },
  { id: "usgs", desk: "alert", name: "USGS earthquakes", url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson", weight: 1.2, json: true, read: async (r) => parseQuakes(await r.json()) },
  { id: "who", desk: "alert", keep: 14, name: "WHO outbreaks", url: "https://www.who.int/api/news/diseaseoutbreaknews?sf_culture=en&$orderby=PublicationDateAndTime%20desc&$top=10&$select=Title,OverrideTitle,UrlName,ItemDefaultUrl,PublicationDate,PublicationDateAndTime,Summary", weight: 1, json: true, read: async (r) => parseOutbreaks(await r.json()) },
  { id: "nws", desk: "alert", name: "US National Weather Service", url: "https://api.weather.gov/alerts/active?status=actual&message_type=alert&severity=Extreme", weight: 0.5, json: true, read: async (r) => parseWeather(await r.json()) },
];
export const DESKS = ["tech", "world", "watch", "alert"];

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
    headers: { "User-Agent": UA, Accept: source.json ? "application/geo+json, application/json" : "application/rss+xml, application/atom+xml, application/xml, application/json;q=0.9, */*;q=0.5" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cf: { cacheTtl: TTL, cacheEverything: true },
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  // an agency with nothing to warn about is good news, not a fault
  if (source.read) return source.read(r);
  const items = source.id === "hn" ? parseHackerNews(await r.json()) : parseFeed(await r.text(), source);
  if (!items.length) throw new Error("no stories in feed");
  return items;
}

export async function collect(desk = "tech") {
  const list = SOURCES.filter((s) => (s.desk || "tech") === desk), got = await Promise.allSettled(list.map(load));
  return {
    updated: Date.now(),
    // an outlet that fails is reported, never papered over
    sources: list.map((s, i) => ({ id: s.id, name: s.name, desk, site: s.site || s.id, wall: !!s.wall, keep: s.keep || 0, weight: s.weight, ok: got[i].status === "fulfilled", count: got[i].value?.length || 0 })),
    items: got.flatMap((g) => g.value || []),
  };
}

export async function onRequestGet(ctx) {
  const cache = caches.default, asked = new URL(ctx.request.url).searchParams.get("desk"), desk = DESKS.includes(asked) ? asked : "tech";
  const key = new Request(new URL(`/api/news?desk=${desk}`, ctx.request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const body = await collect(desk);
  const ok = body.sources.some((s) => s.ok), ttl = desk === "alert" ? 60 : TTL;
  const res = new Response(JSON.stringify(body), {
    status: ok ? 200 : 502,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": ok ? `public, max-age=30, s-maxage=${ttl}` : "no-store" },
  });
  if (ok) ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}
