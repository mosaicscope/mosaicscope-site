// Mosaic Office: Tui's skills, long-term memory and the way it decides where to look.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SET_A, SET_B } from "./office-mind-cases.mjs";
import { route, SKILLS } from "../../office/skills.js";
import { memoryStore, mapBackend } from "../../office/memory.js";
import { respond, feedback, understand } from "../../office/mind.js";
import { controls } from "../../office/ai.js";
import * as W from "../../office/writing.js";

W.loadWords(readFileSync(new URL("../../office/lang/words.txt", import.meta.url), "utf8"));
const offline = { searx: async () => [], encyclopedia: async () => [], papers: async () => [] };
const note = (html, extra = {}) => ({ id: "d1", type: "write", title: "Notes", data: { html }, ...extra });

test("skills are found from how people ask", () => {
  assert.ok(SKILLS.length >= 200);
  for (const s of SKILLS) if (s.asks[0]) assert.ok(s.instruction, s.name);
  for (const [set, floor] of [[SET_A, 0.95], [SET_B, 0.88]]) {
    const first = set.filter(([q, want]) => route(q)[0]?.skill.name === want).length / set.length;
    const top3 = set.filter(([q, want]) => route(q).some((r) => r.skill.name === want)).length / set.length;
    assert.ok(first >= floor, `first ${first}`);
    assert.equal(top3, 1);
  }
  assert.equal(understand("When is the launch?").kind, "question");
  assert.equal(understand("What did I write about the budget?").kind, "memory");
  assert.equal(understand("how do I add page numbers").kind, "app");
  assert.equal(understand("who are you").kind, "self");
});

test("memory recalls across files, learns from ratings and stays under its limit", async () => {
  const memory = memoryStore(mapBackend(), { capBytes: () => 60000 });
  await memory.add("doc:a", "document", "Budget", "The marketing budget for 2027 is $40,000.\nPriya signs it off.");
  await memory.add("doc:b", "document", "Garden", "Plant the tomatoes in October.");
  assert.equal((await memory.recall("who signs off the marketing budget"))[0].source, "doc:a");
  assert.equal((await memory.recall("tomatoes"))[0].source, "doc:b");
  await memory.add("doc:a", "document", "Budget", "The budget moved to $55,000.");
  assert.doesNotMatch((await memory.recall("budget")).map((c) => c.text).join(), /40,000/);
  for (let i = 0; i < 200; i++) await memory.add("web:" + i, "web", "Page " + i, "Filler about weather and clouds. ".repeat(8));
  const stats = await memory.stats();
  assert.ok(stats.bytes <= 60000, String(stats.bytes));
  assert.equal(stats.document, 2);
  assert.equal(await memory.forget("doc:b"), 1);
  assert.deepEqual(await memory.recall("tomatoes"), []);
});

test("answers from the open file, then memory, then the web, and says which", async () => {
  const memory = memoryStore(mapBackend());
  const env = { memory, search: offline };
  const here = await respond("When is the launch?", { ...env, doc: note("<p>The launch is on 3 March 2027.</p>") });
  assert.match(here.text, /3 March 2027/);
  assert.equal(here.confidence, "high");
  assert.ok(!here.looked.includes("the web"));

  await respond("remember that the wifi password is hidden in the blue folder", env);
  const later = await respond("Where did I say the wifi password is?", env);
  assert.match(later.text, /blue folder/);

  let sent;
  const web = { ...offline, encyclopedia: async (q) => ((sent = q), [{ title: "Kiwi", url: "https://example.org/kiwi", summary: "The kiwi is a flightless bird found in New Zealand." }]) };
  const far = await respond("Where is the kiwi bird found?", { memory, search: web, doc: note("<p>Secret salary figures.</p>") });
  assert.match(far.text, /New Zealand/);
  assert.equal(far.sources[0].url, "https://example.org/kiwi");
  assert.doesNotMatch(sent, /salary|secret/i);

  await feedback(memory, far, true);
  const again = await respond("Where is the kiwi bird found?", env);
  assert.deepEqual(again.looked, ["an answer you liked before"]);

  await respond("forget the wifi password", env);
  assert.doesNotMatch((await respond("Where did I say the wifi password is?", env)).text, /blue folder/);
  assert.match((await respond("what do you know about me", env)).text, /answers you liked/);
  assert.match((await respond("how do I add page numbers", { tools: [{ name: "Header, footer and page numbers", group: "Page" }] })).text, /page numbers/);
});

test("a connected model gets the skill, the notes and a time limit", async () => {
  Object.assign(controls, { brain: "own", url: "https://ai.example", memory: true, budget: 2, shareMemory: false });
  const memory = memoryStore(mapBackend());
  await memory.add("doc:other", "document", "Private diary", "The launch secret is in my diary.");
  const seen = [];
  const ask = async (task, text, opts) => (seen.push({ task, text, ...opts }), { text: "model reply", sources: [] });
  await respond("write a cover letter", { ask, memory, search: offline });
  assert.match(seen[0].instruction, /cover letter/i);
  await respond("What is the launch secret?", { ask, memory, search: offline, doc: note("<p>Launch notes.</p>") });
  assert.doesNotMatch(seen[1].context, /diary/);
  const hang = (task, text, { signal }) => new Promise((ok, no) => signal.addEventListener("abort", () => no(signal.reason)));
  const started = Date.now();
  assert.match((await respond("write a poem", { ask: hang, memory })).text, /longer than 2 seconds/);
  assert.ok(Date.now() - started < 4000);
  Object.assign(controls, { brain: "builtin", url: "", budget: 10 });
});
