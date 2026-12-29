import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as W from "../../office/writing.js";
import { claimOf, verdict, factCheck } from "../../office/factcheck.js";

W.loadWords(readFileSync(new URL("../../office/lang/words.txt", import.meta.url), "utf8"));
const grammar = (s) => W.check(s).filter((p) => p.type === "grammar");

test("common grammar slips are caught with a fix", () => {
  for (const s of ["The results was clear.", "She go to work every day.", "They is going.", "He did not went home.", "There is many reasons.", "I look forward to hear from you.", "If I would have known, I would have came.", "It depend of the weather.", "She can sings well."]) assert.ok(grammar(s).length, s);
  assert.equal(grammar("She go home.")[0].fix[0], "She goes");
});

test("correct sentences are not flagged", () => {
  for (const s of ["Does she go there?", "Let it work overnight.", "I like it like that.", "Each of the students has a book.", "The analysis of the results was short.", "May has been warm.", "The trash can needs emptying.", "If you need more help then ask.", "She did not found the company alone.", "Watching it come together was fun."]) assert.deepEqual(grammar(s).map((p) => p.message), [], s);
});

const tower = "The Eiffel Tower is a lattice tower in Paris. Constructed from 1887 to 1889 as the entrance to the fair. The tower is 330 metres (1,083 ft) tall. The tower was completed on 31 March 1889.";

test("a figure that differs from the article is pointed out", () => {
  const v = verdict(claimOf("The Eiffel Tower was completed in 1898."), tower);
  assert.equal(v.state, "differs");
  assert.equal(v.found.value, 1889);
  assert.equal(verdict(claimOf("The Eiffel Tower is 330 metres tall."), tower).state, "agrees");
  assert.equal(verdict(claimOf("The Eiffel Tower has 12 floors."), tower).state, "unconfirmed");
  assert.equal(claimOf("I had 3 coffees today."), null);
});

test("only the name is sent, and an unrelated article is ignored", async () => {
  let asked = "";
  const fake = (title) => async (url) => { asked = url; return { ok: true, json: async () => ({ query: { pages: { 1: { title, fullurl: "https://x", extract: tower } } } }) }; };
  const r = await factCheck("Honestly the Eiffel Tower was completed in 1898.", fake("Eiffel Tower"));
  assert.equal(r.state, "differs");
  assert.ok(asked.endsWith("gsrsearch=Eiffel%20Tower"), asked);
  assert.equal((await factCheck("Mount Kenya is 5199 metres high.", fake("Banana"))).state, "unconfirmed");
});
