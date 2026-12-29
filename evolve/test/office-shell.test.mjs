import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { shell } from "../office-shell.mjs";

test("the preload list and offline copy match the files (run: node evolve/office-shell.mjs)", () => {
  const { index, sw } = shell();
  assert.equal(readFileSync(new URL("../../office/index.html", import.meta.url), "utf8"), index);
  assert.equal(readFileSync(new URL("../../office/sw.js", import.meta.url), "utf8"), sw);
});
