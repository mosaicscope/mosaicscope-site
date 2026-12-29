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

test("a whole messy line is read as a sentence, and a clean one is left alone", () => {
  assert.equal(engine.tidy("it shoul dbe good but still amke sense of it"), "it should be good but still make sense of it");
  assert.equal(engine.tidy("I wan tit to be mor eattractive adn interacive."), "I want it to be more attractive and interactive.");
  assert.equal(engine.tidy("like ook at this type style opf writing"), "like look at this type style of writing");
  for (const clean of ["Publishing requires the account owner's authorised session.", "Each agent's own success steers its picks.", "Ask Priya about the git commit, then call me."]) assert.equal(engine.tidy(clean), clean);
});

test("a stray letter joins its word", () => {
  assert.ok(engine.tidy("i t is good to see you").startsWith("it is good"));
});

test("joining pieces never swallows a word, and the dials apply", () => {
  assert.ok(engine.tidy("it shoul dbe good").split(" ").length >= 4);
  engine.tune({ slip: 8, common: 1.5 });
  assert.equal(engine.tidy("see you on thursday"), "see you on Thursday");
  engine.tune({ slip: 6, common: 0.6 });
});

test("percent after a number, and the next word only when one clearly leads", () => {
  assert.ok(engine.tidy("at least 90 percenrt sure").includes("90 percent"));
  assert.equal(typeof engine.next("thank"), "string");
  assert.equal(engine.next("qzxv"), "");
});
