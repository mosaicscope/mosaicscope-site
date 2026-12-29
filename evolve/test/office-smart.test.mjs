import test from "node:test";
import assert from "node:assert/strict";
import { sane, smartOn, readLine } from "../../office/smart.js";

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
