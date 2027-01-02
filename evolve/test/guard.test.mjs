import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the guard ignores a blocked visitor counter but still reports a missing file", () => {
  const src = readFileSync(new URL("../../guard.js", import.meta.url), "utf8");
  const body = src.slice(src.indexOf("addEventListener('error', (ev) => {") + "addEventListener('error', (ev) => {".length, src.indexOf("addEventListener('unhandledrejection'")).replace(/\}, true\);\s*$/, "");
  const noted = [], run = new Function("ev", "window", "location", "note", body);
  const fail = (url) => run({ target: { tagName: "SCRIPT", src: url } }, {}, { origin: "https://example.org" }, (...a) => noted.push(a));
  fail("https://static.cloudflareinsights.com/beacon.min.js");
  assert.deepEqual(noted, []);
  fail("https://example.org/office/main.js");
  fail("https://example.net/static.cloudflareinsights.com/x.js");
  assert.equal(noted.length, 2);
});
