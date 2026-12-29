import test from "node:test";
import assert from "node:assert/strict";
import { sane, smartOn, readLine, readOnline } from "../../office/smart.js";

test("an AI reading is used only when it is the same line, tidied", async () => {
  const typed = "i t runs itsel figure out whnat makes esne";
  assert.equal(sane(typed, "It runs itself, figure out what makes sense"), "It runs itself, figure out what makes sense");
  assert.equal(sane(typed, "Sure! Here is the corrected line:\nIt runs itself"), null);
  assert.equal(sane(typed, "Yes."), null);
  assert.equal(await readLine(typed, async () => ({ text: "\"It runs itself figure out what makes sense\"" })), "It runs itself figure out what makes sense");
});

test("text stays on the device unless the writer chooses otherwise", () => {
  assert.ok(smartOn("local", null) && smartOn("browser", null) && !smartOn("gemini", null) && !smartOn("own", null));
  assert.ok(smartOn("gemini", true) && !smartOn("local", false) && !smartOn("builtin", true));
});

test("the online fallback lays fixes over the reading, spaces its calls and backs off", async () => {
  let t = 1e6, calls = 0;
  const now = () => t;
  const check = async () => { calls++; return [{ at: 0, length: 3, fix: "The" }, { at: 4, length: 4, fix: "cat" }, { at: 9, length: 3, fix: null }]; };
  assert.equal(await readOnline("teh catt sat", "teh catt sat", check, now), "The cat sat");
  assert.equal(await readOnline("teh catt sat", "teh catt sat", check, now), null);
  assert.equal(calls, 1);
  t += 4000;
  assert.equal(await readOnline("x y z", "x y z", async () => { throw new Error("LanguageTool is busy."); }, now), null);
  t += 30000;
  assert.equal(await readOnline("teh catt sat", "teh catt sat", check, now), null);
  assert.equal(calls, 1);
});

test("a run-on sentence gets a gentle split", async () => {
  const { coach } = await import("../../office/coach.js");
  const tip = coach("i went to the shop for milk and then i came home to make coffee and then i sat down and read the whole paper.");
  assert.match(tip.rewrite, /\. Then i came home/);
});
