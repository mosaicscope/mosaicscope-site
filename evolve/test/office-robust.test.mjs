// Mosaic Office: awkward, tricky and junk input. Answers must stay sensible.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as W from "../../office/writing.js";
import { findTable, analyseTable } from "../../office/data.js";
import { intent, command } from "../../office/acacia.js";
import { corrector } from "../../office/correct.js";
import { coach } from "../../office/coach.js";
import { parseLine, groceryList } from "../../office/grocery.js";

const words = readFileSync(new URL("../../office/lang/words.txt", import.meta.url), "utf8");
W.loadWords(words);
const c = corrector(words.trim().split("\n").map((l) => l.split(" ")));
const env = () => { const made = []; return { made, create: async (type, title, data) => (made.push({ type, title, data }), "x"), files: async () => [], memory: null }; };
const see = (rows) => analyseTable(findTable(rows)).observations.join(" ");

test("questions are not mistaken for orders, and 'don't' is obeyed", () => {
  for (const q of ["don't make slides, just tell me about bees", "show me how to add a chart", "plot twist ideas for my story", "the chart is wrong", "the graph looks wrong", "I have a presentation tomorrow and I'm nervous", "what did my report say about costs?", "when is my presentation?", "delete all my files"]) assert.equal(intent(q).kind, "ask", q);
  for (const q of ["can you make me a presentation on recycling", "chart this", "observations please, chart this", "give me a graph of 3, 4, 5", "turn my notes into slides"]) assert.equal(intent(q).kind, "make", q);
});

test("statistics only say things that mean something", () => {
  assert.doesNotMatch(see("City,Temp\nA,19\nB,16\nC,17"), /makes up/);
  assert.doesNotMatch(see("Name,Age\nAna,31\nBen,45\nCy,28"), /makes up/);
  assert.match(see("Team,Win rate\nA,45%\nB,60%"), /60%/);
  assert.match(see("Item,Price\nTea,$4\nCake,$7"), /\$7/);
  assert.match(see("Year,Profit\n2022,-500\n2023,200\n2024,900"), /up 1,400/);
  assert.match(see("Month,Sales\nJan,10\nFeb,\nMar,30"), /no figure for Feb/);
  assert.match(see("Month,Sales\nJan,5\nFeb,5\nMar,5"), /same everywhere/);
  assert.equal(analyseTable(findTable("ID,Phone\n1,5551234\n2,5559876")).series.length, 0);
  assert.equal(findTable("In 2023 we had 3 staff, 2 vans, and 1 office"), null);
  assert.equal(findTable("Hello Sam, I hope you are well.\nWe meet at 10, Queen Street."), null);
});

test("old figures are never reused for a new subject", async () => {
  const e = env(), state = { history: [], source: null };
  await command("make slides from Jan 40, Feb 55, Mar 70", e, state);
  assert.match((await command("make a chart of nothing", e, state)).text, /Give me something to work from/);
  await command("now a report too", e, state);
  assert.equal(e.made.at(-1).type, "write");
  assert.match((await command("make slides about my trip from Day 1: Tokyo, Day 2: Kyoto, Day 3: Osaka", e, state)).text, /your list/);
  assert.match(JSON.stringify(e.made.at(-1).data), /Kyoto/);
  assert.match((await command("   ", e, state)).text, /Ask me something/);
  assert.match((await command("chart ID,Phone\n1,5551234\n2,5559876", e, { history: [] })).text, /no amounts/);
});

test("auto-correct leaves good words alone at every level", () => {
  const good = "Kia ora whanau, Siobhan and Nguyen emailed the invoice to Wellington. The kubernetes cluster uses nginx and postgres with a webhook. We'll grab kai at the marae then livestream the hui. lol gonna wanna btw asap omg pls thx. Their colour and favourite neighbour organised it. config init async repo devops crypto blockchain wifi app vlog. They're sure we've done what you'd asked, isn't it Priya's turn?";
  for (const level of ["gentle", "normal", "strong"]) for (const w of good.split(/[^A-Za-z']+/).filter(Boolean)) assert.equal(c.fix(w, level), null, `${level}: ${w}`);
});

test("suggested sentences keep their meaning", () => {
  assert.equal(coach("What we need is a bigger room for the class."), null);
  assert.equal(coach("There are a few things that I would like to discuss with you."), null);
  assert.equal(coach("There are some people who the manager really likes."), null);
});

test("shopping lines in awkward shapes", () => {
  assert.deepEqual(parseLine("juice of 1 lemon"), { n: 1, unit: "", name: "lemon" });
  assert.deepEqual(parseLine("3 x 400g tins chickpeas"), { n: 3, unit: "can", name: "chickpea" });
});

test("web results must be about what was asked", async () => {
  const { onTopic } = await import("../../office/research.js");
  const racing = [{ title: "Max Verstappen", summary: "A Dutch racing driver in Formula One." }];
  assert.equal(onTopic("NaN this don't slides chart constructor", racing).length, 0);
  assert.equal(onTopic("make slides about kiwi birds", racing).length, 0);
  assert.equal(onTopic("Formula One drivers", racing).length, 1);
  assert.equal(onTopic("kiwi birds", [{ title: "Kiwi", summary: "Flightless birds of New Zealand." }]).length, 1);
});

test("random junk never throws", async (t) => {
  // no real network: answer every lookup with something unrelated, which must be ignored
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ query: { pages: { 1: { index: 1, title: "Max Verstappen", extract: "A Dutch racing driver.", fullurl: "https://example.org/v" } } }, message: { items: [] } }));
  t.after(() => (globalThis.fetch = real));
  let seed = 7;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const bits = ["make", "slides", "report", "chart", "this", "don't", "Jan", "40", ",", ":", "\n", "\t", "|", "%", "$", "-", "…", "“", "🙂", "<b>", "https://", "grocery", "list", "ingredients", "why", "?", "  ", "1/0", "NaN", "__proto__", "constructor"];
  const e = env(), state = { history: [], source: null };
  for (let i = 0; i < 400; i++) {
    const text = Array.from({ length: rnd(14) }, () => bits[rnd(bits.length)]).join(rnd(2) ? " " : "");
    const t = findTable(text);
    if (t) analyseTable(t);
    for (const w of text.split(/\s+/)) c.fix(w, "strong");
    coach(text); groceryList([{ title: "x", text }]);
    const r = await command(text, e, state);
    assert.ok(typeof r.text === "string" && r.text.length, JSON.stringify(text));
    assert.doesNotMatch(r.text, /Verstappen/, JSON.stringify(text));
    assert.doesNotMatch(r.text, /\bundefined\b|\bNaN\b(?!.*1\/0)|\[object/, JSON.stringify(text) + " -> " + r.text);
  }
});

test("words that are also JavaScript names are just words", () => {
  for (const w of ["constructor", "toString", "__proto__", "hasOwnProperty", "valueOf"]) {
    assert.doesNotThrow(() => c.fix(w, "strong"), w);
    W.learn(`The ${w} ${w} ${w} was here today.`);
    assert.ok(W.complete(w.slice(0, 4)).every((x) => typeof x === "string"), w);
    assert.equal(typeof W.memory.snippets[w], "undefined", w);
    assert.equal(parseLine(`2 ${w} apples`).unit, "");
  }
  assert.ok(W.predict("the constructor ") !== undefined);
  assert.ok(W.keywords("constructor constructor toString report budget").every((x) => typeof x === "string"));
});

test("large and repetitive tables are summed, not sampled", () => {
  const rows = [["Order", "Region", "Revenue", "Price"], ...Array.from({ length: 5000 }, (_, i) => [String(i + 1), "Region " + (i % 4), "10", "3"])];
  const a = analyseTable(rows);
  assert.deepEqual(a.series.map((s) => s.name), ["Revenue", "Price"]);
  assert.deepEqual(a.series[0].values, [12500, 12500, 12500, 12500]);
  assert.deepEqual(a.series[1].values, [3, 3, 3, 3]);
  assert.match(a.observations[0], /5,000 rows were grouped into 4/);
  assert.doesNotMatch(a.observations.join(" "), /Order/);
});

test("a switched-off model does not stop the work", async () => {
  const { controls } = await import("../../office/ai.js");
  const was = { brain: controls.brain, local: controls.local };
  Object.assign(controls, { brain: "local", local: "http://127.0.0.1:1/v1" });
  try {
    const e = env(), state = { history: [], source: null };
    await command("make slides from Jan 4, Feb 5, Mar 9", e, state);
    assert.equal(e.made.length, 1);
    const r = await command("make this sound more formal", { ...e, selection: "we can't do it, it's too late" }, state);
    assert.match(r.text, /built-in brain/);
    assert.match(r.text, /cannot/);
  } finally { Object.assign(controls, was); }
});

test("ingredients typed into the request make a list", async () => {
  const e = env();
  const r = await command("make me a grocery list from 2 eggs, 1 cup flour, 200ml milk and salt", e, { history: [], source: null });
  assert.equal(e.made.length, 1);
  for (const item of ["egg", "flour", "milk", "salt"]) assert.match(r.text, new RegExp(item, "i"));
});
