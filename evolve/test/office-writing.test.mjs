// Mosaic Office: writing checks, Tui's built-in brain and model connections, templates, sheets extras, live merge, APIs.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const words = readFileSync(new URL("../../office/lang/words.txt", import.meta.url), "utf8");
const W = await import("../../office/writing.js");
const realFetch = globalThis.fetch;
W.loadWords(words);
const { think, formulaFrom, summarise } = await import("../../office/brain.js");
const { askAI, setControls } = await import("../../office/ai.js");
const { DECKS, DOCS, SHEETS } = await import("../../office/templates.js");
const { pivot, runMacro } = await import("../../office/sheetx.js");
const { toUnits, diffUnits, applyPatch, fromUnits } = await import("../../office/collab.js");
const { parseCsv, rtfText, parseIcs } = await import("../../office/formats.js");
const share = await import("../../functions/api/office-share.js");
const aiFn = await import("../../functions/api/office-ai.js");

test("spelling, grammar and learned words", () => {
  const kinds = (t) => W.check(t).map((p) => `${p.type}:${t.slice(p.at, p.at + p.length)}`);
  assert.ok(kinds("This is a sentance.").includes("spelling:sentance"));
  assert.ok(W.suggest("sentance").includes("sentence"));
  assert.ok(kinds("We could of gone.").some((k) => k.startsWith("grammar:")));
  W.addWord("zorblat");
  assert.ok(!kinds("A zorblat.").includes("spelling:zorblat"));
});

test("built-in brain works with no key or server", async () => {
  globalThis.fetch = () => { throw new Error("no network expected"); };
  try {
    assert.match((await askAI("grammar", "i could of done it")).text, /could have/i);
    assert.equal(formulaFrom("average of B2 to B10"), "=AVERAGE(B2:B10)");
    assert.equal(formulaFrom("total of column c"), "=SUM(C2:C100)");
    assert.equal(summarise("Cats sleep a lot. Cats hunt mice. The sky is blue. Cats purr.", 2).length, 2);
    await assert.rejects(askAI("read", "", { image: "data:," }), /connected AI/);
  } finally { globalThis.fetch = realFetch; }
  const fake = { encyclopedia: async () => [{ title: "Tūī", url: "https://example.org/tui", summary: "The tui is a bird native to New Zealand." }], papers: async () => [] };
  const answer = await think("answer", "Where is the tui bird native to?", { search: fake });
  assert.match(answer.text, /New Zealand/);
  assert.equal(answer.sources.length, 1);
});

test("a local GGUF model is asked over the OpenAI-style protocol", async () => {
  let seen;
  globalThis.fetch = async (url, init) => { seen = { url, init, body: JSON.parse(init.body) }; return new Response(JSON.stringify({ choices: [{ message: { content: "<think>hmm</think>Better text." } }] })); };
  try {
    setControls({ brain: "local", local: "http://localhost:8080/v1/", model: "my.gguf", key: "leftover" });
    assert.equal((await askAI("improve", "bad text")).text, "Better text.");
    assert.equal(seen.url, "http://localhost:8080/v1/chat/completions");
    assert.equal(seen.body.model, "my.gguf");
    assert.ok(!seen.init.headers.Authorization);
    setControls({ local: "http://evil.example/v1" });
    await assert.rejects(askAI("improve", "x"), /https/);
  } finally { globalThis.fetch = realFetch; setControls({ brain: "builtin", key: "" }); }
});

test("templates", () => {
  assert.equal(DECKS.length, 500);
  assert.equal(new Set(DECKS.map((d) => d.name)).size, 500);
  for (const d of DECKS) assert.ok(d.build().slides.length >= 5, d.name);
  for (const d of DOCS) assert.ok(d.build().html);
  for (const s of SHEETS) assert.ok(s.build());
});

test("pivot, macros and import parsers", () => {
  assert.deepEqual(pivot([["a", "n", 5], ["a", "s", 3], ["b", "n", 1]], 0, 1, 2, "sum", "Fruit"), [["Fruit", "n", "s", "Total"], ["a", 5, 3, 8], ["b", 1, "", 1], ["Total", 6, 3, 9]]);
  const did = [];
  assert.equal(runMacro("SET hi; constructor x", { SET: (a) => did.push(a) }).length, 1);
  assert.deepEqual(did, ["hi"]);
  assert.deepEqual(parseCsv('a,"b,c"\n1,2'), [["a", "b,c"], ["1", "2"]]);
  assert.match(rtfText("{\\rtf1 Hello\\par World}"), /Hello\s+World/);
  assert.equal(parseIcs("BEGIN:VEVENT\nDTSTART:20261230T0900\nSUMMARY:Standup\nEND:VEVENT\n").length, 1);
});

test("live edits to different paragraphs both survive", () => {
  const doc = () => ({ blocks: [{ id: "a", html: "<p>one</p>" }, { id: "b", html: "<p>two</p>" }] });
  const host = toUnits("write", doc()), guest = toUnits("write", doc());
  const edited = doc(); edited.blocks[1].html = "<p>TWO</p>";
  const patch = diffUnits(guest, toUnits("write", edited));
  host.units.a = "<p>ONE</p>";
  assert.deepEqual(fromUnits("write", {}, applyPatch(host, patch)).blocks.map((b) => b.html), ["<p>ONE</p>", "<p>TWO</p>"]);
});

test("share links and the hosted AI refuse the unauthorised", async () => {
  const kv = new Map();
  const env = { OFFICE: { put: async (k, v) => kv.set(k, v), get: async (k) => kv.get(k) ?? null } };
  const post = (auth) => share.onRequestPost({ env, request: new Request("https://x/api/office-share", { method: "POST", headers: { Authorization: auth }, body: JSON.stringify({ blob: "sealed" }) }) });
  assert.ok((await post("Bearer nope")).status >= 400);
  const ok = await post("Bearer " + "a".repeat(43) + "=");
  assert.equal(ok.status, 200);
  const { id } = await ok.json();
  assert.equal((await (await share.onRequestGet({ env, request: new Request("https://x/api/office-share?id=" + id) })).json()).blob, "sealed");
  const ai = (e) => aiFn.onRequestPost({ env: e, request: new Request("https://x/api/office-ai", { method: "POST", headers: { "X-Access-Code": "wrong" }, body: "{}" }) });
  assert.ok((await ai({})).status >= 400);
  assert.ok((await ai({ GEMINI_API_KEY: "k", AI_ACCESS_CODE: "right" })).status >= 400);
});
