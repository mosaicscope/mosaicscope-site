import { test } from "node:test";
import assert from "node:assert/strict";
import { brief, collect, parseFeed, plain, SOURCES } from "../functions/api/news.js";
import { buildStories, cluster, emptyPrefs, learn } from "../engine.js";
import { parseCommand, sentences } from "../voice.js";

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
  assert.equal(parseCommand("Scout").cmd, "wake");
});
test("voice: understands what people say", () => {
  const cases = { "read the news": "read", "read me the headlines": "read", "next": "next", "stop": "stop", "stop listening": "sleep", "tell me more": "more", "open number three": "open", "save this": "save",
    "what's new": "filter", "read AI news": "filter", "show security": "filter", "show saved": "filter", "search for Apple": "search", "not interested": "dislike", "more like this": "like", "faster": "faster", "help": "help", "banana": "unknown" };
  for (const [said, cmd] of Object.entries(cases)) assert.equal(parseCommand(`Hey Scout, ${said}.`)?.cmd, cmd, said);
  assert.equal(parseCommand("scout read the top five").count, 5);
  assert.equal(parseCommand("scout read story 4").from, 4);
  assert.equal(parseCommand("scout read the third story").from, 3);
  assert.equal(parseCommand("scout any news about space x").arg, "space x");
  assert.equal(parseCommand("scout open number three").n, 3);
});
test("long passages are split without losing words", () => {
  const t = "Version 3.5 costs $1.2bn, the U.S. says. " + "word ".repeat(120) + "end.";
  const parts = sentences(t);
  assert.ok(parts.every((p) => p.length <= 221)); assert.equal(parts.join(" ").replace(/\s+/g, " "), t.replace(/\s+/g, " "));
});
