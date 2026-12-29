import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { corrector } from "../../office/correct.js";
import { startsSentence, capitalised } from "../../office/typing.js";
import * as W from "../../office/writing.js";

const read = (f) => readFileSync(new URL("../../office/lang/" + f, import.meta.url), "utf8").trim().split("\n");
const engine = corrector(read("words.txt").map((l) => l.split(" ")), {}, read("common.txt"), read("pairs.txt"), read("misspellings.txt"));

test("everyday typos are fixed, including a missed letter", () => {
  for (const [typed, meant] of [["teh", "the"], ["hme", "home"], ["mde", "made"], ["becuase", "because"], ["beroom", "bedroom"], ["recieve", "receive"], ["definately", "definitely"], ["alot", "a lot"], ["goverment", "government"], ["govrnment", "government"]]) assert.equal(engine.fix(typed), meant, typed);
});

test("real words, names and jargon are left alone", () => {
  for (const w of "made home receive Jacob Aroha whanau kumara api npm kubectl figma notion haka chur".split(" ")) assert.equal(engine.fix(w), null, w);
});

test("sentences get a capital, abbreviations and brands do not", () => {
  assert.ok(startsSentence("") && startsSentence("Done. ") && !startsSentence("See e.g. ") && !startsSentence("Ask Dr. ") && !startsSentence("and then "));
  assert.equal(capitalised("she"), "She");
  assert.equal(capitalised("iPhone"), "iPhone");
});

test("“I has” is caught after a comma, “Tom and I” is not", () => {
  W.loadWords(read("words.txt").join("\n"));
  const found = (t) => W.check(t, { spelling: false, style: false }).filter((p) => p.type === "grammar").length;
  assert.ok(found("It was wet, and I has a lot to do.") > 0);
  assert.equal(found("Tom and I are here."), 0);
});

test("long words with two slips are fixed, and the word before helps", () => {
  for (const [typed, meant] of [["acciednetally", "accidentally"], ["automaticly", "automatically"], ["antisipation", "anticipation"], ["calcaulted", "calculated"]]) assert.equal(engine.fix(typed), meant, typed);
  assert.equal(engine.fix("poimt", "normal", "good"), "point");
});

test("known misspellings are fixed, and choices are offered for unclear ones", () => {
  assert.equal(engine.fix("abandonned"), "abandoned");
  assert.ok(engine.suggest("teachre").includes("teacher") && engine.suggest("activy").length <= 5);
  assert.deepEqual(engine.suggest("house"), []);
});

test("days, months and places get their spelling and capital", () => {
  assert.equal(engine.fix("wednsday"), "Wednesday");
  assert.equal(engine.fix("monday"), "Monday");
  assert.equal(engine.fix("febuary"), "February");
  assert.equal(engine.fix("may"), null);
  assert.equal(engine.fix("march"), null);
});
