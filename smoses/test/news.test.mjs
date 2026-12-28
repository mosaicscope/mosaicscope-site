import { test } from "node:test";
import assert from "node:assert/strict";
import { collect, SOURCES } from "../functions/api/news.js";
import { onRequestGet as pageApi } from "../functions/api/page.js";
import { brief, parseFeed, plain } from "../lib/feeds.js";
import { parseDisasters, parseQuakes, parseWeather } from "../lib/alerts.js";
import { publicUrl, scanPage, scanSite } from "../lib/web.js";
import { briefing, buildStories, cluster, emptyPrefs, frontPage, learn } from "../engine.js";
import { combine, keysFor, seal, unseal } from "../account.js";
import { onRequestPost as accountApi } from "../functions/api/account.js";
import { research } from "../functions/api/research.js";
import { readWiki } from "../wiki.js";
import { justFacts } from "../digest.js";
import { tidy } from "../camera.js";
import { parseCommand, sentences, setNicknames, speakable } from "../voice.js";

const now = Date.parse("2026-12-28T12:00:00Z"), bbc = SOURCES[0];
const item = (source, title, hoursAgo = 1, extra = {}) => ({ source, title, url: `https://${source}.test/${encodeURIComponent(title)}`, time: now - hoursAgo * 3600e3, text: "", image: "", ...extra });

test("reads RSS: CDATA, entities, images and dates", () => {
  const [s] = parseFeed(`<rss><channel><title>x</title><item><title><![CDATA[Chips &amp; dips]]></title><description>&lt;p&gt;Hello &lt;b&gt;there&lt;/b&gt;.&lt;/p&gt;</description><link>https://a.test/1?x=1&amp;y=2</link><pubDate>Mon, 28 Dec 2026 10:00:00 GMT</pubDate><media:thumbnail width="240" url="https://i.test/a.jpg"/></item></channel></rss>`, bbc, now);
  assert.equal(s.title, "Chips & dips"); assert.equal(s.text, "Hello there."); assert.equal(s.url, "https://a.test/1?x=1&y=2");
  assert.equal(s.image, "https://i.test/a.jpg"); assert.equal(s.time, now - 2 * 3600e3);
});
test("reads Atom links and refuses unsafe or undated entries", () => {
  const e = (href, date) => `<entry><title type="html">T</title><link rel="alternate" href="${href}"/><published>${date}</published></entry>`;
  const got = parseFeed(`<feed>${e("https://a.test/ok", "2026-12-28T09:00:00Z")}${e("javascript:alert(1)", "2026-12-28T09:00:00Z")}${e("https://a.test/x", "soon")}</feed>`, bbc, now);
  assert.deepEqual(got.map((g) => g.url), ["https://a.test/ok"]);
});
test("markup never survives as tags and long text ends on a sentence", () => {
  assert.equal(plain("<script>bad()</script>Hi <img src=x onerror=1>you"), "Hi you");
  const b = brief("One sentence that is long enough to keep here. ".repeat(12));
  assert.ok(b.length <= 300 && b.endsWith("."));
});
test("a dead outlet is reported and the others still come through", async (t) => {
  t.mock.method(globalThis, "fetch", async (url) => String(url).includes("bbci") ? new Response("no", { status: 500 })
    : new Response(`<rss><item><title>Real story</title><link>https://a.test/1</link><pubDate>${new Date().toUTCString()}</pubDate></item></rss>`));
  const r = await collect();
  assert.equal(r.sources.find((s) => s.id === "bbc").ok, false);
  assert.equal(r.sources.find((s) => s.id === "guardian").ok, true);
  assert.ok(r.items.length > 5);
});
test("merges the same story and keeps different ones apart", () => {
  const groups = cluster([
    item("bbc", "Apple fined €500m by EU over App Store rules"), item("verge", "EU fines Apple €500 million over App Store rules", 2),
    item("ars", "Apple unveils new MacBook Air with M6 chip"), item("wired", "Microsoft outage takes down Teams for millions"),
    item("nyt", "Nvidia shares fall as chip export rules tighten"),
  ]);
  assert.deepEqual(groups.map((g) => g.length).sort(), [1, 1, 1, 2]);
});
test("matches on the summary too, but not on two unrelated breaches", () => {
  const groups = cluster([
    item("bleeping", "Vodafone data breach exposes banking details of some UK customers", 11, { text: "Vodafone is notifying customers in the UK that hackers accessed names, addresses and partial bank details." }),
    item("techcrunch", "Vodafone says cyberattack affected ‘limited information about some customers’", 10, { text: "The telecoms giant said hackers accessed names, addresses and some bank details of UK customers." }),
    item("bleeping", "Rogers warns of data breach impacting internet and TV customers", 12, { text: "The Canadian company says a third party viewed account information." }),
  ]);
  assert.deepEqual(groups.map((g) => g.length).sort(), [1, 2]);
});
test("a second feed from the same website doesn't count as more coverage", () => {
  const sources = [...SOURCES, { id: "site:x", name: "TechCrunch", weight: 1.1 }], t = "Vodafone confirms big customer data theft";
  assert.equal(buildStories([item("techcrunch", t), item("site:x", t)], sources, emptyPrefs(), now)[0].outlets.length, 1);
});
test("ranks wide coverage first, drops junk, and follows your taste", () => {
  const items = [item("bbc", "OpenAI sued by publishers over ChatGPT training"), item("nyt", "Publishers sue OpenAI over ChatGPT training data"),
    item("verge", "Nintendo reveals new Zelda game"), item("engadget", "Best Black Friday laptop deals"), item("sky", "Tesla robotaxi expands to Austin suburbs", 100)];
  const base = buildStories(items, SOURCES, emptyPrefs(), now);
  assert.equal(base.length, 2); assert.equal(base[0].outlets.length, 2); assert.ok(base[0].topics.includes("ai"));
  const p = emptyPrefs(); p.topics = { gaming: 2, ai: -3, policy: -3 };
  assert.match(buildStories(items, SOURCES, p, now)[0].title, /Nintendo/);
  p.muted = ["zelda"]; assert.equal(buildStories(items, SOURCES, p, now).length, 1);
  for (let i = 0; i < 99; i++) learn(p, base[0], 2);
  assert.equal(p.learned.ai, 10);
});
test("voice: needs the wake word unless you're mid-conversation", () => {
  assert.equal(parseCommand("stop the car"), null);
  assert.equal(parseCommand("next", true).cmd, "next");
  assert.equal(parseCommand("I think lunch is ready", true), null);
  assert.equal(parseCommand("Smoses").cmd, "wake");
});
test("voice: understands what people say", () => {
  const cases = { "read the news": "read", "read me the headlines": "read", "next": "next", "stop": "stop", "stop listening": "sleep", "tell me more": "more", "open number three": "open", "save this": "save",
    "what's new": "filter", "read AI news": "filter", "show security": "filter", "show saved": "filter", "search for Apple": "search", "not interested": "dislike", "more like this": "like", "faster": "faster", "help": "help", "banana": "unknown" };
  for (const [said, cmd] of Object.entries(cases)) assert.equal(parseCommand(`Hey Smoses, ${said}.`)?.cmd, cmd, said);
  assert.equal(parseCommand("smoses read the top five").count, 5);
  assert.equal(parseCommand("smoses read story 4").from, 4);
  assert.equal(parseCommand("smoses read the third story").from, 3);
  assert.equal(parseCommand("smoses any news about space x").arg, "space x");
  assert.equal(parseCommand("smoses open number three").n, 3);
});
test("long passages are split without losing words", () => {
  const t = "Version 3.5 costs $1.2bn, the U.S. says. " + "word ".repeat(120) + "end.";
  const parts = sentences(t);
  assert.ok(parts.every((p) => p.length <= 221)); assert.equal(parts.join(" ").replace(/\s+/g, " "), t.replace(/\s+/g, " "));
});

test("voice: answers to its name however the browser spells it, and to nicknames", () => {
  for (const n of ["Smoses", "Moses", "hey smosis", "It's Moses", "S Moses"]) assert.equal(parseCommand(`${n} next`)?.cmd, "next", n);
  assert.equal(parseCommand("computer next"), null);
  setNicknames(["computer"]); assert.equal(parseCommand("computer next").cmd, "next"); setNicknames();
  assert.equal(parseCommand("smoses read the full story").cmd, "full"); assert.equal(parseCommand("smoses scan this page").cmd, "full");
});
const para = (n) => `<p>Paragraph ${n} has plenty of real words in it, enough to count as writing and not a caption or a label.</p>`;
const pageHtml = `<html><head><title>Big story | Site</title><meta property="og:site_name" content="Site"><script src="https://www.googletagmanager.com/gtm.js"></script></head><body class="has-ads">
  <nav><p>Navigation words that go on for quite a while so that they might look like an article to a careless scanner.</p></nav>
  <article class="post"><h2>Part one</h2>${[1, 2, 3].map(para).join("")}<div class="ad-slot"><p>Buy this amazing mattress today, it is the best mattress you will ever own, honestly.</p></div>
  <div class="newsletter-signup"><p>Give us your email address and we will send you many emails every single day of the week.</p></div>
  ${[4, 5, 6].map(para).join("")}<p>5 &lt; 6 &amp; that is <b>fine</b>.</p><p>Advertisement</p></article><footer>${para("foot")}</footer></body></html>`;
test("page scanner keeps the article and drops ads, sign-ups and menus", () => {
  const p = scanPage(pageHtml, new URL("https://site.com/news/big-story")), all = p.body.map((b) => b.text).join("\n");
  assert.equal(p.title, "Big story"); assert.equal(p.body[0].kind, "heading");
  assert.ok(all.includes("Paragraph 1") && all.includes("Paragraph 6") && all.includes("5 < 6 & that is fine."), all);
  assert.ok(!/mattress|email|Navigation|foot|Advertisement/.test(all), all);
  assert.deepEqual(p.blocked, { ads: 1, trackers: 1 });
});
test("a front page gives its headlines instead", () => {
  const p = scanPage(`<body><h1>Site</h1>${["alpha", "beta", "gamma"].map((w) => `<a href="/news/${w}-story">The ${w} project ships after years of work</a>`).join("")}<a href="https://ads.example/x-y-z-long">A link to another website that is long enough</a></body>`, new URL("https://site.com/"));
  assert.equal(p.headlines.length, 3); assert.equal(p.headlines[0].url, "https://site.com/news/alpha-story");
});
test("only public web addresses are accepted", () => {
  assert.equal(publicUrl("bbc.com/news").href, "https://bbc.com/news");
  for (const bad of ["", "http://localhost/x", "http://127.0.0.1", "http://[::1]/", "http://2130706433/", "http://169.254.169.254/latest", "https://a.internal/", "file:///etc/passwd", "javascript:alert(1)", "https://user:pw@site.com", "https://site.com:8080/"]) assert.equal(publicUrl(bad), null, bad);
});
test("redirects to private addresses are refused, and outsiders can't use the scanner", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 302, headers: { location: "http://127.0.0.1/admin" } }));
  const ask = (site) => pageApi({ request: { url: "https://smoses.dev/api/page?url=https://site.com/a", headers: new Headers({ "Sec-Fetch-Site": site }) } });
  assert.equal((await ask("same-origin")).status, 422); assert.equal(globalThis.fetch.mock.callCount(), 1);
  assert.equal((await ask("cross-site")).status, 403); assert.equal(globalThis.fetch.mock.callCount(), 1);
});
test("adding a website finds its feed", async (t) => {
  const rss = `<rss><channel><title>My Blog - Latest</title><item><title>Hello world again</title><link>https://site.com/1</link><pubDate>Mon, 28 Dec 2026 10:00:00 GMT</pubDate></item></channel></rss>`;
  t.mock.method(globalThis, "fetch", async (u) => String(u).endsWith("/feed.xml") ? new Response(rss, { headers: { "content-type": "application/rss+xml" } }) : new Response(`<head><title>Home</title><meta property="og:site_name" content="My Blog"><link rel="alternate" type="application/rss+xml" href="/feed.xml"></head>`, { headers: { "content-type": "text/html" } }));
  const s = await scanSite(new URL("https://site.com/"));
  assert.deepEqual([s.name, s.kind, s.url, s.items.length], ["My Blog", "feed", "https://site.com/feed.xml", 1]);
});
test("a free website leads over one that charges, and stories nobody has free can be hidden", () => {
  const items = [item("nyt", "Senate passes landmark chip export bill"), item("sky", "Senate passes chip export bill in landmark vote"), item("wired", "Inside the quantum lab nobody talks about")];
  const all = buildStories(items, SOURCES, emptyPrefs(), now), free = buildStories(items, SOURCES, { ...emptyPrefs(), freeOnly: true }, now);
  assert.equal(all.find((s) => s.outlets.length === 2).source, "sky");
  assert.deepEqual([all.length, free.length], [2, 1]);
});
test("two feeds from one newsroom count once, and desks share the front page", () => {
  const items = [...["Quake", "Vote", "Summit", "Strike", "Border"].map((w, i) => item("aljazeera", `${w} number ${i} shakes ${w}land capital`)), item("propublica", "Insiders reveal hospital billing scheme", 60), item("bbc", "OpenAI releases chatbot"), item("bbcworld", "OpenAI releases chatbot")];
  const s = buildStories(items, SOURCES.map((x) => ({ ...x, site: x.site || x.id })), emptyPrefs(), now), front = frontPage(s).slice(0, 4).flatMap((x) => x.topics);
  assert.equal(s.find((x) => /OpenAI/.test(x.title)).outlets.length, 1);
  assert.ok(front.includes("watch") && front.includes("world"));
  assert.equal(frontPage(s).length, s.length); assert.equal(new Set(briefing(s)).size, briefing(s).length);
});
test("official alerts: routine ones left out, expired ones dropped, big ones first", () => {
  const quake = (mag, extra = {}) => ({ properties: { type: "earthquake", mag, place: "10 km S of Town", time: now - 1e6, url: `https://earthquake.usgs.gov/${mag}`, ...extra } });
  const q = parseQuakes({ features: [quake(4.8), quake(6.1), quake(7.4), quake(5, { tsunami: 1 })] }, now);
  assert.deepEqual(q.map((x) => [x.title.slice(10, 13), x.urgent]), [["6.1", false], ["7.4", true], ["5.0", false]]);
  const d = (level, id) => `<item><title>${level} earthquake (Magnitude 6.5M, Depth:10km) in Peru 28/12/2026 02:10 UTC, 4 million in 100km.</title><link>http://www.gdacs.org/r?id=${id}</link><pubDate>Mon, 28 Dec 2026 02:39:51 GMT</pubDate><gdacs:alertlevel>${level}</gdacs:alertlevel></item>`;
  const g = parseDisasters(`<rss>${d("Green", 1)}${d("Red", 2)}</rss>`, now);
  assert.deepEqual(g.map((x) => [x.title, x.urgent]), [["Red alert: earthquake (magnitude 6.5) in Peru", true]]);
  const w = (ends, area) => ({ properties: { "@id": `https://api.weather.gov/alerts/${area}`, event: "Blizzard Warning", senderName: "NWS X", areaDesc: area, sent: "2026-12-28T10:00:00Z", ends, status: "Actual", description: "* WHAT...Heavy snow.", instruction: "Stay home." } });
  const nws = parseWeather({ features: [w("2026-12-28T20:00:00Z", "A"), w("2026-12-28T20:00:00Z", "B"), w("2026-12-28T09:00:00Z", "C")] }, now);
  assert.equal(nws.length, 1); assert.equal(nws[0].title, "Blizzard Warning: A, B"); assert.match(nws[0].text, /Heavy snow\. What to do: Stay home/);
  const all = [...q, ...g, ...nws, item("bbc", "OpenAI releases chatbot")];
  assert.ok(frontPage(buildStories(all, SOURCES, emptyPrefs(), now))[0].urgent);
  assert.ok(!buildStories(all, SOURCES, emptyPrefs(), now + 9 * 3600e3).some((s) => /Blizzard/.test(s.title)));
});
test("nagging about ad blockers is dropped and a subscriber wall is noticed", () => {
  const p = "This paragraph carries enough plain writing to count as part of the article itself. ".repeat(3);
  const page = scanPage(`<article><p>${p}</p><p>One ${p}</p><p>Please turn off your ad blocker to support us.</p><p>Subscribe to continue reading this story.</p></article>`, new URL("https://a.test/news/story-one"));
  assert.equal(page.partial, true); assert.ok(!page.body.some((b) => /ad blocker|continue reading/.test(b.text)));
  assert.equal(scanPage(`<article><p>${p}</p><p>Two ${p}</p><p>Regulators said ad blockers remain legal.</p></article>`, new URL("https://a.test/news/story-two")).body.length, 3);
});
test("money is read the way a newsreader says it", () => {
  assert.equal(speakable("It raised $1.2bn and £900m."), "It raised 1.2 billion dollars and 900 million pounds.");
  assert.equal(speakable("A $5 coffee"), "A 5 dollars coffee");
});
test("understands the new sections by voice", () => {
  assert.equal(parseCommand("Smoses brief me").cmd, "brief");
  for (const [said, arg] of [["read emergency alerts", "alert"], ["read world news", "world"], ["read whistleblowers", "watch"], ["read current events", "world"]]) assert.equal(parseCommand(`Smoses ${said}`).arg, arg, said);
});
test("the app can be run by voice", () => {
  const want = { "open the camera": ["camera"], "scan this with my camera": ["camera"], "take a picture": ["snap"], "close the camera": ["close"], "scan bbc.com.": ["address", "bbc.com"], "add techcrunch dot com": ["addsite", "techcrunch.com"],
    "turn off sky news": ["site", "sky news"], "turn BBC on": ["site", "bbc"], "turn off the mic": ["sleep"], "change voice": ["voice", ""], "use Norman": ["voice", "norman"], "switch to Alba's voice": ["voice", "alba"], "switch to security": ["filter", "security"],
    "voice settings": ["settings", "voices"], "scroll down": ["scroll", "down"], "follow security": ["taste", "security"], "full stories": ["depth", true], "louder": ["volume", 0.2], "quiet": ["stop"], "what time is it": ["time"], "read the full story": ["full"], "next": ["next"], "show everything": ["filter", "top"], "search for apple": ["search", "apple"], "open number three": ["open"] };
  for (const [said, [cmd, arg]] of Object.entries(want)) { const c = parseCommand(`Smoses, ${said}`); assert.equal(c.cmd, cmd, said); if (arg !== undefined) assert.equal(c.arg, arg, said); }
});
test("camera text becomes paragraphs, without the smudges", () => {
  assert.deepEqual(tidy("TOWN NEWS\n\nThe coun-\ncil met on\nMonday.\n\n~~ | _ » ~\n"), ["TOWN NEWS", "The council met on Monday."]);
});
test("just the facts: keeps what outlets agree on, says who, drops opinion, and doesn't merge different figures", () => {
  const body = (...t) => t.map((text) => ({ kind: "text", text }));
  const d = justFacts("Ferry sinks off Norland coast", [
    { source: "bbc", body: body("At least 12 people died when a ferry sank off the Norland coast on Sunday, police said.", "I think this is a shocking moment that nobody in Norland will ever forget.", "The ferry sank because water entered the engine room during the storm, investigators said.") },
    { source: "npr", body: body("Police said at least 12 people died after the ferry sank off Norland's coast on Sunday.", "Investigators found 40 life jackets were missing from the ferry before it left harbour.") },
    { source: "dw", body: body("Police said at least 19 people died after the ferry sank off the Norland coast on Sunday.") }]);
  const all = [...d.facts, ...d.why], deaths = all.find((f) => /12 people/.test(f.text));
  assert.deepEqual(deaths.sources.sort(), ["bbc", "npr"]);
  assert.ok(!all.some((f) => /I think/.test(f.text))); assert.match(d.why[0].text, /because water/);
  assert.equal(parseCommand("Smoses, just the facts").cmd, "facts");
});
test("accounts: only the right password opens one, the server never sees settings, guessing is slowed", async () => {
  const box = new Map(), db = { get: async (k) => box.get(k) ?? null, put: async (k, v) => void box.set(k, v), delete: async (k) => void box.delete(k) };
  const call = async (body, site = "same-origin", env = { SMOSES: db }) => { const r = await accountApi({ request: { headers: new Headers({ "Sec-Fetch-Site": site }), json: async () => body }, env }); return [r.status, await r.json()]; };
  const me = await keysFor("chris.t", "a long password"), other = await keysFor("chris.t", "a long passwore"), sealed = await seal(me.lock, { sites: ["secret.test"] });
  assert.equal((await call({}, "cross-site"))[0], 403); assert.equal((await call({}, "same-origin", {}))[0], 503);
  const [ok, made] = await call({ action: "create", user: "Chris.T", key: me.key, box: sealed }); assert.equal(ok, 200);
  assert.equal((await call({ action: "create", user: "chris.t", key: other.key, box: sealed }))[0], 409);
  const [, got] = await call({ action: "open", user: "chris.t", key: me.key }); assert.deepEqual(await unseal(me.lock, got.box), { sites: ["secret.test"] });
  assert.ok(![...box.values()].some((v) => v.includes("secret") || v.includes(me.key)));
  assert.equal((await call({ action: "save", user: "chris.t", key: me.key, box: sealed, base: 1 }))[0], 409);
  assert.equal((await call({ action: "save", user: "chris.t", key: me.key, box: sealed, base: made.at }))[0], 200);
  for (let i = 0; i < 10; i++) assert.equal((await call({ action: "open", user: "chris.t", key: other.key }))[0], 401);
  assert.equal((await call({ action: "open", user: "chris.t", key: other.key }))[0], 429);
  assert.deepEqual(combine({ sites: [{ id: "a" }], saved: [], full: true }, { sites: [{ id: "b" }], saved: [], full: false }), { sites: [{ id: "a" }, { id: "b" }], saved: [], full: false });
});
test("research: free books first, one copy of each, and a silent catalogue is named", async (t) => {
  t.mock.method(globalThis, "fetch", async (u) => { u = String(u);
    if (u.includes("openlibrary")) return Response.json({ docs: [{ key: "/works/1", title: "Dracula Annotated", author_name: ["B Klinger"], ebook_access: "no_ebook" }, { key: "/works/2", title: "Frankenstein", author_name: ["Mary Shelley"], ebook_access: "public", ia: ["frank00"] }] });
    if (u.includes("gutendex")) return Response.json({ results: [{ id: 84, title: "Frankenstein", authors: [{ name: "Shelley, Mary Wollstonecraft" }] }] });
    return new Response("no", { status: 500 }); });
  const r = await research("frankenstein");
  assert.deepEqual(r.books.map((b) => [b.title, b.access]), [["Frankenstein", "free"], ["Dracula Annotated", ""]]);
  assert.ok(r.silent.includes("OpenAlex") && !r.silent.includes("Open Library"));
  const wiki = readWiki({ query: { pages: { 9: { index: 2, title: "B", fullurl: "https://en.wikipedia.org/wiki/B", extract: "b ".repeat(50) }, 4: { index: 1, title: "A", fullurl: "https://en.wikipedia.org/wiki/A", extract: "a ".repeat(50) }, 5: { index: 3, title: "C", fullurl: "javascript:x", extract: "c ".repeat(50) } } } });
  assert.deepEqual(wiki.map((w) => w.title), ["A", "B"]);
  assert.deepEqual([parseCommand("Smoses find the book Frankenstein").books, parseCommand("Smoses research solar storms").arg], [true, "solar storms"]);
});
test("sentences don't break after initials and months", () => { assert.deepEqual(sentences("On Dec. 12 the U.S. Senate met Dr. Lee. It voted."), ["On Dec. 12 the U.S. Senate met Dr. Lee.", "It voted."]); });
