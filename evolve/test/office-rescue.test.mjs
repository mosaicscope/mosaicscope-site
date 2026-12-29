// Mosaic Office: the catch list, rescues, document reading, scrubbing and phone handoff.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CATCHES, catches } from "../../office/rules.js";
import { inspect } from "../../office/nudge.js";
import { answerFrom, digest, chunks, relevant } from "../../office/read.js";
import { scrub } from "../../office/scrub.js";
import * as W from "../../office/writing.js";
import { think } from "../../office/brain.js";

W.loadWords(readFileSync(new URL("../../office/lang/words.txt", import.meta.url), "utf8"));
const quiet = { encyclopedia: async () => [], papers: async () => [] };

test("every entry in the catch list fires on itself and not on its fix", () => {
  assert.ok(CATCHES.length >= 500, String(CATCHES.length));
  assert.equal(new Set(CATCHES.map((c) => c.wrong.toLowerCase())).size, CATCHES.length);
  for (const c of CATCHES) {
    const [hit] = catches(`We said ${c.wrong} today.`);
    assert.ok(hit, c.wrong);
    assert.equal(hit.at, 8, c.wrong);
    assert.deepEqual(catches(`We said ${c.right} today.`), [], `${c.wrong} -> ${c.right}`);
  }
  assert.deepEqual(W.check("It was a free gift.").map((p) => p.fix[0]), ["gift"]);
});

test("rescues speak up only when something is wrong", () => {
  const ids = (...a) => inspect(...a).map((n) => n.id.split(":")[0]);
  assert.deepEqual(ids("write", {}, "A normal sentence on Tuesday 29 December 2026.\n\nStill typing ("), []);
  assert.deepEqual(ids("write", {}, "Meet Monday 29 December 2026 or 30 February.\n\nnext"), ["weekday", "date"]);
  assert.deepEqual(ids("write", {}, "Dear [Your name] (see below\n\nThanks"), ["bracket", "blank"]);

  const cells = { A1: { v: "Item" }, A2: { v: "x" }, B2: { v: "5" }, A3: { v: "y" }, B3: { v: "7" }, A4: { v: "Total" }, B4: { v: "13" }, C1: { v: "=1/0" }, D1: { v: "1 200" } };
  const data = { sheets: [{ name: "S", cells }], active: 0 };
  const found = inspect("sheet", data);
  assert.deepEqual(found.map((n) => n.id.split(":")[0]).sort(), ["error", "text", "total"]);
  found.forEach((n) => n.apply());
  assert.equal(cells.B4.v, "=SUM(B2:B3)");
  assert.equal(cells.D1.v, "1200");
  assert.deepEqual(inspect("sheet", data), []);

  const deck = { slides: [{ bg: "#ffffff", els: [{ type: "text", text: "word ".repeat(90), size: 10, color: "#fefefe" }], notes: "" }] };
  inspect("slides", deck).forEach((n) => n.apply());
  assert.deepEqual(inspect("slides", deck), []);
  assert.equal(inspect("cal", { events: [{ date: "2026-12-30", time: "09:00", title: "a" }, { date: "2026-12-30", time: "09:00", title: "b" }] }).length, 1);
});

test("reads the document to answer and explain", async () => {
  const doc = "The launch is planned for 3 March 2027.\nPriya must send the budget of $40,000 by Friday.\nThe office has a new kettle.\nWho will book the venue?";
  assert.match(answerFrom("When is the launch planned?", doc)[0], /3 March/);
  assert.equal(answerFrom("What is the capital of Peru?", doc), null);
  assert.match((await think("answer", "When is the launch planned?", { context: doc, search: quiet })).text, /In your document[\s\S]*3 March/);
  const d = digest(doc);
  assert.ok(d.dates.includes("3 March 2027"));
  assert.ok(d.figures.includes("$40,000"));
  assert.equal(d.questions.length, 1);
  assert.match((await think("explain", doc, { search: quiet })).text, /To do:/);
  const long = Array.from({ length: 400 }, (_, i) => `Filler paragraph number ${i} about nothing.`).join("\n") + "\nThe secret code word is pineapple.";
  assert.ok(chunks(long, 1000).every((c) => c.length <= 1000));
  assert.match(relevant("secret code word", long, 2000), /pineapple/);
});

test("scrub destroys hidden marks and chat leftovers but keeps real text", () => {
  const dirty = "Certainly! Here's a revised version:\nThe\u200B plan\u00A0is **good** — really\u{E0041}. I hope this helps!";
  assert.equal(scrub(dirty).text.trim(), "The plan is good, really.");
  const keep = "Family 👨\u200D👩\u200D👧 flag 🏴\u{E0067}\u{E0062}\u{E007F} and می\u200Cخواهم. Sure, we can.";
  assert.equal(scrub(keep).text, keep);
});
