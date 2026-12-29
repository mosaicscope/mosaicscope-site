import test from "node:test";
import assert from "node:assert/strict";
import { deepCheck, LIMIT } from "../../office/languagetool.js";

test("the second opinion is read correctly and long text is cut", async () => {
  let sent;
  const fake = async (url, o) => { sent = o.body.get("text"); return { ok: true, status: 200, json: async () => ({ matches: [{ message: "Agreement.", offset: 4, length: 3, replacements: [{ value: "goes" }], context: { text: "She go " } }] }) }; };
  assert.deepEqual(await deepCheck("She goo", "en-GB", fake), [{ message: "Agreement.", wrong: "goo", around: "She go ", fix: "goes", at: 4, length: 3, kind: "", options: ["goes"] }]);
  await deepCheck("a".repeat(LIMIT + 50), "en-GB", fake);
  assert.equal(sent.length, LIMIT);
  await assert.rejects(deepCheck("x", "en-GB", async () => ({ status: 429, ok: false })), /busy/);
});
