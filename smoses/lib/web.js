// Shared by the functions: fetching a web page safely, and boiling it down to the article with the ads taken out.
import { brief, decode, parseFeed, plain, webUrl } from "./feeds.js";

const UA = "Mozilla/5.0 (compatible; SmosesNews/1.0; feed reader)";
const MAX_BYTES = 3_000_000, TIMEOUT_MS = 9000;

export class ScanError extends Error { constructor(code, message) { super(message); this.code = code; } }

/** A public web address, or null. Typing "bbc.com" is enough. Numeric and internal addresses are refused. */
export function publicUrl(input) {
  let s = String(input || "").trim();
  if (!s || s.length > 2000) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s) || /^[^/:]+\.[^/:]+:\d/.test(s)) s = "https://" + s;
  let u; try { u = new URL(s); } catch { return null; }
  const h = u.hostname.toLowerCase().replace(/\.$/, "");
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port) return null;
  if (!/^[a-z0-9.-]+\.[a-z][a-z0-9-]*[a-z0-9]$/.test(h) || /(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|invalid|onion|arpa)$/.test(h)) return null;
  u.hash = "";
  return u;
}

/** Fetch text from a public address, checking every redirect and stopping at a size limit. */
export async function getText(url, cacheTtl = 300) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  for (let hop = 0; hop < 6; hop++) {
    let r;
    try {
      r = await fetch(url.href, { redirect: "manual", signal, cf: { cacheTtl, cacheEverything: true },
        headers: { "User-Agent": UA, "Accept-Language": "en", Accept: "text/html, application/xhtml+xml, application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.5" } });
    } catch { throw new ScanError("unreachable", "That website didn't answer."); }
    if (r.status >= 300 && r.status < 400 && r.headers.get("location")) {
      let to; try { to = publicUrl(new URL(r.headers.get("location"), url).href); } catch { to = null; }
      if (!to) throw new ScanError("refused", "That link leads somewhere Smoses can't open.");
      url = to; continue;
    }
    if ([401, 402, 403, 429, 451].includes(r.status)) throw new ScanError("blocked", "This website doesn't let apps read its pages.");
    if (!r.ok) throw new ScanError("missing", `The website answered with an error (${r.status}).`);
    if (!/html|xml|rss|text\/plain/i.test(r.headers.get("content-type") || "text/html")) throw new ScanError("nottext", "That link isn't a web page.");
    const reader = r.body.getReader(), chunks = []; let size = 0;
    try {
      for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); if ((size += value.length) > MAX_BYTES) { reader.cancel().catch(() => {}); break; } }
    } catch { throw new ScanError("unreachable", "That website stopped answering."); }
    const all = new Uint8Array(size); let at = 0;
    for (const c of chunks) { all.set(c, at); at += c.length; }
    const charset = (r.headers.get("content-type") || "").match(/charset=["']?([\w-]+)/i)?.[1] || "utf-8";
    let text; try { text = new TextDecoder(charset).decode(all); } catch { text = new TextDecoder().decode(all); }
    return { url, text };
  }
  throw new ScanError("refused", "That link redirects in circles.");
}

/* ---------- the ad blocker ---------- */
const AD = /^(ads?|adv|advert\w*|ads?[-_].*|.*[-_]ads?|ad(slot|unit|box|wrap|container|banner|sense)\w*|.*[-_](ad|ads|advert)[-_].*|dfp.*|gpt[-_]?ad.*|google[-_]?ads?.*|sponsor\w*([-_].*)?|promoted.*|paid[-_]?(content|post).*|native[-_]?ad.*|taboola.*|outbrain.*|affiliate.*|commercial[-_].*)$/i;
const NOISE = /(^|[-_])(newsletter|related|recommend\w*|share|sharing|social|comments?|cookie|consent|gdpr|popup|pop-up|modal|overlay|subscribe|signup|sign-up|paywall|breadcrumbs?|sidebar|promo|most-?(read|popular)|trending|toolbar|tags|author-?bio|byline|caption|figcaption|read-?(more|next)|more-?(on|from|stories)|sr-only|visually-hidden|screen-reader\w*)($|[-_])/i;
const TRACKER = /doubleclick|googlesyndication|google-analytics|googletagmanager|googletagservices|connect\.facebook|scorecardresearch|taboola|outbrain|amazon-adsystem|criteo|chartbeat|hotjar|segment\.(com|io)|permutive|quantserve|adsrvr|pubmatic|rubiconproject|prebid|adnxs|moatads|parsely|newrelic|optimizely|tinypass|piano\.io|onetrust|cookielaw|pixel|beacon|analytics|adsystem|\/ads?[/.]/i;
const LINE = /^(advertisement|sponsored|sign up|subscribe|read (more|next)|related( stories| articles)?\b|share (this|on)|follow us|image (credit|source|caption)|by (clicking|submitting|signing)|we use cookies|this (article|post|story) (may )?contains? affiliate|if you buy|when you (buy|purchase)|you can unsubscribe|get the latest|more from|bring your questions|(on|join us on) \w+ \d+\w*, join|comments?$|loading|skip )/i;

// "turn off your ad blocker" and other nagging. Smoses never runs a site's scripts, so these are only stray text here
const NAG = /ad-?\s?block(er|ing)?\b.{0,60}\b(off|disable|detected|whitelist|allow|pause)|\b(disable|turn off|pause|whitelist|allow) .{0,30}(ad-?\s?block(er|ing)?s?|ads)\b|^(enable|please enable) (javascript|cookies)/i;
// a site saying the rest is for subscribers
const WALL = /^(already (a|an) (subscriber|member)|(subscribe|sign in|log in|register|create (a|an) (free )?account) .{0,40}(continue|keep|read|unlock|finish)|to (continue|keep) reading|(this|the rest of this) (article|story|post|content) is (for|only|exclusive|available to|reserved)|you('ve| have) (reached|read) your .{0,30}(limit|free))/i;

const RAW = new Set(["script", "style", "noscript", "template", "svg", "iframe", "textarea", "object", "video", "audio"]);
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const SKIP = new Set(["nav", "footer", "aside", "form", "button", "select", "dialog", "figure", "header", "menu"]);
const BLOCK = new Set(["p", "h2", "h3", "h4", "li", "blockquote", "pre"]);
const KEEP = new Set(["html", "body", "main", "article"]);
const attrs = (s) => { const o = {}; for (const m of s.matchAll(/([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) o[m[1].toLowerCase()] ??= decode(m[2] ?? m[3] ?? m[4] ?? ""); return o; };

function walk(html, strict) {
  const root = { tag: "#", parent: null, mass: 0 }, blocks = [], links = [], meta = {}, feeds = [], ld = [];
  const tag = /<!--[\s\S]*?-->|<(\/?)([a-z][a-z0-9:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi;
  let node = root, last = 0, ads = 0, trackers = 0, dropped = null, title = "", inTitle = false, anchor = null, m;
  const text = (t) => {
    if (inTitle) title += t;
    if (dropped || !t.trim()) { if (!dropped && t && node.block) node.block.text += " "; return; }
    if (anchor) anchor.text += t;
    for (let n = node; n; n = n.parent) if (n.block) { n.block.text += t; if (anchor) n.block.linked += t.length; break; }
  };
  while ((m = tag.exec(html))) {
    text(html.slice(last, m.index)); last = tag.lastIndex;
    if (!m[2]) continue;
    const name = m[2].toLowerCase();
    if (m[1]) {
      if (name === "title") inTitle = false;
      if (name === "a" && anchor) { if (!dropped) links.push(anchor); anchor = null; }
      let n = node; while (n && n.tag !== name) n = n.parent;
      if (!n) continue;
      for (let x = node; x !== n.parent; x = x.parent) if (x === dropped) dropped = null;
      node = n.parent; continue;
    }
    const a = attrs(m[3]);
    if (RAW.has(name)) {
      if (name === "script" || name === "iframe") { if (TRACKER.test(a.src || "")) trackers++; }
      if (m[3].endsWith("/") && name === "svg") continue;
      const end = html.slice(last).search(new RegExp(`</${name}\\s*>`, "i"));
      if (end < 0) break;
      const body = html.slice(last, last + end);
      if (name === "script" && /ld\+json/i.test(a.type || "")) ld.push(body);
      else if (name === "script" && !a.src && TRACKER.test(body.slice(0, 3000))) trackers++;
      last = tag.lastIndex = html.indexOf(">", last + end) + 1;
      continue;
    }
    if (name === "meta") { const k = (a.property || a.name || "").toLowerCase(); if (k && a.content && !meta[k]) meta[k] = a.content; continue; }
    if (name === "link") { if (/alternate/i.test(a.rel || "") && /rss|atom/i.test(a.type || "") && a.href && !/comment/i.test(a.href + (a.title || ""))) feeds.push(a.href); continue; }
    if (name === "img") { if (TRACKER.test(a.src || "") || (a.width === "1" && a.height === "1")) trackers++; continue; }
    if (name === "br") { text(" "); continue; }
    if (VOID.has(name)) continue;
    if (name === "title" && !title) inTitle = true;
    if (BLOCK.has(name) || name === "div") for (let n = node; n; n = n.parent) { if (n.tag === "p") { if (n !== dropped) node = n.parent; break; } if (KEEP.has(n.tag)) break; }
    node = { tag: name, parent: node, mass: 0 };
    if (name === "a" && a.href) anchor = { href: a.href, text: "" };
    if (!dropped && !KEEP.has(name)) {
      const names = `${a.class || ""} ${a.id || ""}`.split(/\s+/).filter(Boolean);
      const isAd = names.some((c) => AD.test(c)) || "data-ad" in a || "data-ad-slot" in a || "data-ad-unit" in a || /^(advertisement|sponsored)/i.test(a["aria-label"] || "");
      if (isAd) { ads++; dropped = node; }
      else if (SKIP.has(name) || "hidden" in a || a["aria-hidden"] === "true" || (strict && names.some((c) => NOISE.test(c)))) dropped = node;
    }
    if (!dropped && BLOCK.has(name)) { node.block = { tag: name, text: "", linked: 0, node }; blocks.push(node.block); }
  }
  return { root, blocks, links, meta, feeds, ld, ads, trackers, title };
}

function article(w) {
  const good = w.blocks.map((b) => ({ ...b, text: plain(b.text.replace(/</g, "&lt;")) }))
    .filter((b) => b.text.length > 1 && b.linked < b.text.length * 0.6 && !LINE.test(b.text) && !WALL.test(b.text) && !(b.text.length < 300 && NAG.test(b.text)));
  const paras = good.filter((b) => (b.tag === "p" || b.tag === "blockquote") && b.text.length > 40);
  let total = 0;
  for (const b of paras) { total += b.text.length; for (let n = b.node.parent; n; n = n.parent) n.mass += b.text.length; }
  if (!total) return [];
  // the article is the smallest box holding most of the page's writing
  let box = null, depth = -1;
  for (const b of paras) { let d = 0, chain = []; for (let n = b.node.parent; n; n = n.parent) chain.unshift(n); for (const n of chain) { if (n.mass >= total * 0.6 && d > depth) { box = n; depth = d; } d++; } }
  const inside = good.filter((b) => { for (let n = b.node.parent; n; n = n.parent) if (n === box) return true; return false; });
  const seen = new Set(), out = [];
  for (const b of inside) { if (seen.has(b.text)) continue; seen.add(b.text); out.push({ kind: b.tag[0] === "h" ? "heading" : b.tag === "li" ? "item" : "text", text: b.text }); }
  while (out.length && out.at(-1).kind === "heading") out.pop();
  return out.slice(0, 400);
}

const size = (list) => list.reduce((s, p) => s + p.text.length, 0);

/** One web page, cleaned: the article if there is one, otherwise the headlines on it. */
export function scanPage(html, url) {
  let w = walk(html, true), body = article(w);
  if (size(body) < 500) { const loose = article(walk(html, false)); if (size(loose) > size(body) * 1.5) body = loose; }
  // sites say so themselves when only part of a story is free; that part is all Smoses shows
  const partial = w.ld.some((j) => /"isAccessibleForFree"\s*:\s*"?false/i.test(j)) || w.blocks.some((b) => b.text.length < 400 && WALL.test(plain(b.text.replace(/</g, "&lt;"))));
  const host = url.hostname.replace(/^www\./, ""), abs = (h) => { try { return webUrl(new URL(h, url).href); } catch { return ""; } };
  const seen = new Set(), headlines = [];
  for (const l of w.links) {
    const text = plain(l.text.replace(/</g, "&lt;")), href = abs(l.href);
    if (!href || text.length < 28 || text.length > 220 || text.split(" ").length < 5 || LINE.test(text)) continue;
    const u = new URL(href);
    if (u.hostname.replace(/^www\./, "").split(".").slice(-2).join(".") !== host.split(".").slice(-2).join(".") || u.pathname.length < 9) continue;
    const key = u.host + u.pathname; if (seen.has(key)) continue;
    seen.add(key); headlines.push({ title: text, url: href });
  }
  const site = plain(w.meta["og:site_name"] || "") || host;
  let title = plain(w.meta["og:title"] || w.title) || host;
  for (const sep of [" | ", " - ", " – ", " — "]) if (title.endsWith(sep + site)) title = title.slice(0, -(sep + site).length);
  const image = abs(w.meta["og:image"] || "");
  const time = Date.parse(w.meta["article:published_time"] || "");
  // front pages and section pages are lists of stories, however much blurb they carry
  const isList = headlines.length >= 5 && (url.pathname.length < 2 || (/website/i.test(w.meta["og:type"] || "") && headlines.length >= 10));
  const isArticle = size(body) >= 400 && !isList;
  return {
    url: url.href, site, title,
    image: image.startsWith("https:") ? image : "", time: Number.isFinite(time) ? time : 0,
    body: isArticle ? body : [], headlines: isArticle ? [] : headlines.slice(0, 30), partial,
    summary: brief(w.meta["og:description"] || w.meta.description || ""),
    blocked: { ads: w.ads, trackers: w.trackers }, feeds: w.feeds.map(abs).filter(Boolean).slice(0, 8),
  };
}

const isFeed = (t) => /<(rss|feed|rdf:RDF)[\s>]/i.test(t.slice(0, 1500));

/** A website the user added: its feed if it has one, otherwise the headlines on the page. */
export async function scanSite(url) {
  let name = url.hostname.replace(/^www\./, ""), got, trouble;
  try { got = await getText(url); } catch (e) { trouble = e; }
  const fromFeed = (g) => {
    const items = parseFeed(g.text, { id: "site" }), t = plain((g.text.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
    return items.length ? { name: t.split(/\s[|–—:-]\s/)[0].slice(0, 40) || name, url: g.url.href, kind: "feed", items } : null;
  };
  // many sites publish a feed for apps even when their front page is closed to them
  const usual = async () => {
    for (const path of ["/feed/", "/rss", "/rss.xml"]) {
      try { const g = await getText(new URL(path, url)), f = isFeed(g.text) && fromFeed(g); if (f) return { ...f, name }; } catch { /* try the next one */ }
    }
    return null;
  };
  if (trouble) { const f = trouble.code !== "unreachable" && url.pathname === "/" && await usual(); if (f) return f; throw trouble; }
  if (isFeed(got.text)) { const f = fromFeed(got); if (f) return f; throw new ScanError("empty", "That feed has no stories in it."); }
  const page = scanPage(got.text, got.url);
  if (page.site !== name) name = page.site.slice(0, 40);
  // asked for one section? then only that section's feed will do, or the headlines on its page
  const section = got.url.pathname.replace(/\/+$/, ""), own = section ? page.feeds.filter((f) => f.includes(section + "/") || f.includes(section + ".")) : page.feeds;
  const feeds = own.length || page.headlines.length >= 5 ? own : page.feeds;
  for (const href of feeds.slice(0, 2)) {
    const u = publicUrl(href); if (!u) continue;
    try { const g = await getText(u), f = isFeed(g.text) && fromFeed(g); if (f) return { ...f, name }; } catch { /* try the next one */ }
  }
  if (page.headlines.length < 3) { const f = await usual(); if (f) return f; }
  if (page.headlines.length < 3) throw new ScanError("empty", "I couldn't find any stories there. Try the address of its news page.");
  return { name, url: got.url.href, kind: "page", items: page.headlines.map((h) => ({ source: "site", ...h, time: 0, text: "", image: "" })) };
}

/** Only this website's own pages may use the scanner, so it can't be borrowed as a proxy. */
export async function answer(ctx, work, maxAge) {
  const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": status === 200 ? `private, max-age=${maxAge}` : "no-store" } });
  if (ctx.request.headers.get("Sec-Fetch-Site") !== "same-origin") return send({ error: "Open this from Smoses." }, 403);
  const url = publicUrl(new URL(ctx.request.url).searchParams.get("url"));
  if (!url) return send({ error: "That doesn't look like a website address.", code: "badurl" }, 400);
  try { return send(await work(url)); }
  catch (e) { return e instanceof ScanError ? send({ error: e.message, code: e.code }, 422) : send({ error: "Something went wrong scanning that page.", code: "failed" }, 500); }
}
