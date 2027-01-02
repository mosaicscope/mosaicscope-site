import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readSigns, checkAI, polish, tells, lost, kept, rewrite, brief } from "../../office/human.js";

const model = readSigns(readFileSync(new URL("../../office/lang/aisigns.txt", import.meta.url), "utf8"));
const AI = "In today's fast-paced world, it is important to note that technology plays a crucial role in education. Moreover, schools utilize a wide array of tools to foster a seamless learning experience, highlighting the importance of access for all students. It's not just about devices, it's about empowering every learner to thrive. Furthermore, this comprehensive approach not only improves outcomes but also builds confidence, ensuring that students are prepared for an ever-evolving landscape. By leveraging innovative solutions, educators can navigate the complexities of modern teaching. Ultimately, the integration of technology stands as a testament to the transformative potential of collaboration, creativity, and innovation.";
const PERSON = "I got to the bus stop about ten past seven and it had already gone, which was typical. Dad said he'd drive me but the car was nearly out of petrol so we went the long way round past the school and filled up. He told me the same story about the dog again. I didn't mind. By the time we got there half the team had started warming up and the coach just pointed at the bench, so I sat on it for twenty minutes and ate my sandwich. We lost anyway. Three nil, I think, or it might have been four.";

test("the check tells plain cases apart and refuses to judge short text", () => {
  assert.equal(checkAI(AI, model).level, "strong");
  assert.equal(checkAI(PERSON, model).level, "few");
  assert.match(checkAI(PERSON, model).detail, /does not prove/);
  assert.equal(checkAI("Far too short.", model).level, "short");
});
test("habits are found and edited out without touching quotes, links or other meanings", () => {
  const out = polish(AI, { strength: 3 });
  assert.ok(tells(AI).length >= 10);
  assert.equal(tells(out).length, 0, out);
  assert.match(out, /^Technology is central to education\./);
  const safe = "“We delve into it,” she said. See https://example.org/delve-into and (Crucial, 2020). Foster care gave him leverage.";
  assert.equal(polish(safe, { strength: 3 }), safe);
});
test("rules keep both halves of a contrast and the writer's apostrophes", () => {
  assert.equal(polish("It’s not just about devices, it’s about people."), "It’s about people, not just devices.");
  assert.equal(polish("We bought tools — tape, glue and string — for the job."), "We bought tools (tape, glue and string) for the job.");
  assert.equal(polish("We don't know.", { voice: "academic" }), "We do not know.");
  assert.equal(polish(PERSON, { strength: 1 }), PERSON);
});
test("a rewrite that drops or invents a fact is caught", () => {
  assert.deepEqual(lost("In 2021, about 4,500 people met Jane Doe.", "About 4500 people met Jane Doe in 2021."), { missing: [], added: [] });
  assert.ok(lost("We saw Jane Doe.", "We saw her.").missing.includes("Jane Doe"));
  assert.deepEqual(lost("Many came.", "All 300 came.").added, ["300"]);
});
test("a version that wanders off the subject is refused", async () => {
  const text = "North Korea has a history of obtaining weapons through illicit means, such as smuggling or violating international sanctions.";
  const silly = "North Korea has been sneaky before and got some big cool toys from friends by breaking a few rules now and then.";
  assert.ok(kept(text, silly) < 0.45);
  const r = await rewrite(text, { model, ask: async () => silly });
  assert.equal(r.refused, 2);
  assert.equal(r.text, text);
});
test("bad versions are refused, good ones win, and a dead model falls back to rules", async () => {
  const text = "The report by Jane Doe found that 42 schools utilize tablets in most of their classes.";
  const replies = ["Some schools use tablets in lots of their lessons these days.", "Sure! Here is the text:\n\nJane Doe's report found 42 schools using tablets in most classes."];
  const asked = [];
  const r = await rewrite("Title\n\n" + text, { model, tries: 3, ask: async (_, i) => (asked.push(i), replies[Math.min(asked.length - 1, 1)]) });
  assert.equal(r.text, "Title\n\nJane Doe's report found 42 schools using tablets in most classes.");
  assert.equal(r.refused, 1);
  assert.match(asked[1], /left out: .*42/);
  const dead = await rewrite(text, { model, ask: async () => { throw new Error("No free calls left."); } });
  assert.equal(dead.problem, "No free calls left.");
  assert.match(dead.text, /42 schools use tablets/);
  assert.match(brief("expert", 3), /serious magazine/);
});
test("free services take over from each other when one is busy", async () => {
  const { askFree, controls } = await import("../../office/ai.js");
  Object.assign(controls, { free: "openrouter", freeKeys: { openrouter: "a", groq: "b" } });
  const hit = [];
  const get = async (url, o) => { hit.push([new URL(url).host, o.headers.Authorization]); return hit.length === 1 ? { ok: false, status: 429, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: "Hello" } }] }) }; };
  assert.deepEqual(await askFree({ messages: [] }, undefined, get), { reply: "Hello", by: "Groq" });
  assert.deepEqual(hit, [["openrouter.ai", "Bearer a"], ["api.groq.com", "Bearer b"]]);
  controls.freeKeys = {};
  await assert.rejects(askFree({ messages: [] }, undefined, get), /free key/);
});
