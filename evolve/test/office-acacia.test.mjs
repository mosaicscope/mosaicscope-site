// Mosaic Office: data analysis, building files from chat, auto-correct, auto reference and web opening.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as W from "../../office/writing.js";
import { findTable, analyseTable, toNumber } from "../../office/data.js";
import { chartSVG } from "../../office/charts.js";
import { dataDeck, dataReport, dataSheet, textDeck } from "../../office/compose.js";
import { intent, command } from "../../office/acacia.js";
import { corrector } from "../../office/correct.js";
import { findRefs, needsSource, buildReferences } from "../../office/autoref.js";
import { onRequestPost, allowed } from "../../functions/api/office-fetch.js";

const words = readFileSync(new URL("../../office/lang/words.txt", import.meta.url), "utf8");
W.loadWords(words);
const tiers = words.trim().split("\n").map((l) => l.split(" "));

test("finds data and says what stands out", () => {
  assert.equal(toNumber("$1,200"), 1200);
  assert.equal(toNumber("abc"), null);
  const rows = findTable("Month,Sales,Costs\nJan,100,80\nFeb,130,90\nMar,170,95\nApr,220,99");
  const a = analyseTable(rows);
  assert.equal(a.chart, "line");
  assert.match(a.observations.join(" "), /Sales rose every period: 100 \(Jan\) to 220 \(Apr\), up 120%/);
  assert.match(a.observations.join(" "), /move together/);
  assert.equal(findTable("sales: Jan 40, Feb 55, Mar 70").length, 4);
  assert.equal(findTable("We met, talked and left."), null);
  assert.match(chartSVG({ type: "pie", labels: ["a", "<b>"], series: [{ name: "n", values: [1, 3] }] }), /&lt;b&gt; · 75%/);
});

test("builds a deck, report and sheet whose numbers come from the data", async () => {
  const rows = findTable("Fruit\tSales\nApple\t50\nPear\t30\nPlum\t20");
  const deck = await dataDeck(rows, "Fruit"), report = await dataReport(rows, "Fruit"), sheet = dataSheet(rows, "Fruit");
  assert.ok(deck.data.slides.length >= 4);
  assert.ok(deck.data.slides.some((s) => s.els.some((e) => e.type === "image")));
  assert.match(report.data.html, /Apple makes up 50% of all Sales/);
  assert.equal(sheet.data.sheets[0].cells.B5.v, "=SUM(B2:B4)");
  assert.ok(textDeck("Plan\nWe launch in May. We hire in June.\nRisks\nBudget may slip.", "Plan").data.slides.length >= 3);
});

test("the chat box makes files, follows up and leaves questions alone", async () => {
  assert.deepEqual(intent("make me a powerpoint and a report from this data").outputs, ["slides", "report"]);
  assert.equal(intent("how do I make a chart?").kind, "ask");
  assert.equal(intent("open https://example.org/a.pdf").kind, "open");
  const made = [], env = { create: async (type, title, data) => (made.push({ type, title, data }), "id" + made.length), memory: null };
  const state = { source: null, history: [] };
  const first = await command("make a powerpoint about sales from Jan 40, Feb 55, Mar 70", env, state);
  assert.equal(made[0].type, "slides");
  assert.match(first.text, /rose every period/);
  await command("now give me that as a report", env, state);
  assert.equal(made[1].type, "write");
  assert.match((await command("make me a report", env, { source: null, history: [] })).text, /Give me something to work from/);
  const sheetDoc = { id: "s", type: "sheet", title: "Takings", data: { active: 0, sheets: [{ name: "S", cells: { A1: { v: "Day" }, B1: { v: "Takings" }, A2: { v: "Mon" }, B2: { v: "10" }, A3: { v: "Tue" }, B3: { v: "=B2*3" } } }] } };
  assert.match((await command("observations please, chart this", { ...env, doc: sheetDoc }, { source: null, history: [] })).text, /30/);
});

test("auto-correct fixes fast typing, leaves good words and learns from undo", () => {
  const c = corrector(tiers);
  const cases = { teh: "the", recieve: "receive", becuase: "because", wrok: "work", hwo: "how", tomorow: "tomorrow", helllo: "hello", freind: "friend", thequick: "the quick", Thier: "Their", dont: "don't", jumpd: "jumped", wnated: "wanted", brwon: "brown", wiil: "will" };
  for (const [typed, want] of Object.entries(cases)) assert.equal(c.fix(typed, "strong"), want, typed);
  for (const keep of ["the", "work", "NASA", "iPhone", "Priya2", "form"]) assert.equal(c.fix(keep, "strong"), null, keep);
  assert.equal(c.fix("wrok", "off"), null);
  c.learn({ reject: "wrok" });
  assert.equal(c.fix("wrok", "strong"), null);
  const started = performance.now();
  for (const w of ["qzxv", "mispeling", "keybaord", "sentnce", "docmuent", "proably", "xylophnoe", "abcdefgh"]) c.fix(w, "strong");
  assert.ok((performance.now() - started) / 8 < 80, "too slow");
});

test("references are found and claims flagged", async () => {
  const text = "See https://example.org/page. Also 10.1000/xyz123.\nStudies show that 40% of people skim long reports.";
  assert.equal(findRefs(text).length, 2);
  assert.equal(needsSource(text).length, 1);
  const r = await buildReferences(text, { lookup: async () => ({ title: "A study", authors: [["Lee", "Ana"]], year: 2024, venue: "J", doi: "10.1000/xyz123" }), search: async () => [] });
  assert.match(r.refs.map((x) => x.entry).join(" "), /Lee, A\. \(2024\)\. A study/);
});

test("opening links needs a signed-in user and refuses private addresses", async () => {
  for (const bad of ["http://a.com/x", "https://localhost/x", "https://127.0.0.1/", "https://[::1]/", "https://db.internal/", "https://user:pw@a.com/", "https://a.com:8443/", "file:///etc/passwd", "https://2130706433/"]) assert.equal(allowed(bad), null, bad);
  const call = (auth, url, fetcher) => onRequestPost({ env: { OFFICE: {} }, request: new Request("https://x/api/office-fetch", { method: "POST", headers: { Authorization: auth }, body: JSON.stringify({ url }) }) }, fetcher);
  assert.equal((await call("", "https://a.com/")).status, 401);
  const token = "Bearer " + "a".repeat(43) + "=";
  const ok = await call(token, "https://a.com/f.csv", async () => new Response("a,b", { headers: { "Content-Type": "text/html" } }));
  assert.equal(ok.headers.get("Content-Type"), "application/octet-stream");
  assert.equal((await call(token, "https://a.com/r", async () => new Response(null, { status: 302, headers: { Location: "https://127.0.0.1/" } }))).status, 400);
});

test("model commentary that restates figures is dropped", async () => {
  const { safeCommentary } = await import("../../office/acacia.js");
  assert.equal(safeCommentary("The highest value was in January at 40. Demand may be seasonal. Sales fell. Check whether a promotion ran."), "Demand may be seasonal. Check whether a promotion ran.");
});
