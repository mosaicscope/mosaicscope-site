import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as W from "../../office/writing.js";
import { plainly } from "../../office/plain.js";
import { intent } from "../../office/acacia.js";

const words = readFileSync(new URL("../../office/lang/words.txt", import.meta.url), "utf8");
await W.loadWordsGently(words);

test("rushed typing is understood", () => {
  for (const [said, kind, out] of [
    ["mke me a pwoer point from this", "make", "slides"], ["i need it ot make me a wreport form my data", "make", "report"],
    ["gimme a grocry list from all my recipies", "grocery"], ["can u make slides abt kiwi birds", "make", "slides"],
    ["pls mak a chrat of sales: jan 4 feb 5", "make", "chart"], ["waht am i writting", "read"], ["whats misisng", "read"],
    ["bring me stuf", "bring"], ["make it shoter", "revise"], ["do me a ppt on soil health", "make", "slides"],
    ["i wanna spreadsheet of my budget: rent 500, food 200", "make", "sheet"], ["fidn me soem sources", "bring"],
  ]) {
    const i = intent(said);
    assert.equal(i.kind, kind, `${said} -> ${plainly(said)}`);
    if (out) assert.ok(i.outputs.includes(out), said);
  }
});

test("good English and your own material are left alone", () => {
  for (const s of ["How do I make a chart?", "I made a short list of the last five gifts.", "Please take the plan to the farm and paint the gate.", "Can you find the word for a small slide in the snow?", "make slides: teh pwoer of mke, pls"]) {
    const out = plainly(s);
    assert.equal(out, s, s);
  }
  assert.equal(plainly("open https://example.org/pls/u.pdf"), "open https://example.org/pls/u.pdf");
});

test("the gentle loader gives the same dictionary", () => {
  assert.ok(W.known("harvest") && !W.known("harvset"));
  assert.ok(W.suggest("recieve").includes("receive"));
});
