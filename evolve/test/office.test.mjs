// Mosaic Office: formulas, ZIP, and two-device cloud sync against the real API handler.
import test from "node:test";
import assert from "node:assert/strict";
import { evaluator, shiftFormula, moveFormula } from "../../office/formula.js";
import { zip, unzip } from "../../office/zip.js";
import { api, keys, newCode, sync } from "../../office/cloud.js";
import { onRequestGet, onRequestPut } from "../../functions/api/office.js";

const calc = (cells) => {
  const value = evaluator({ sheets: [{ name: "Sheet1", cells: Object.fromEntries(Object.entries(cells).map(([k, v]) => [k, { v }])) }, { name: "My Data", cells: { A1: { v: "7" } } }] });
  return (a) => { const v = value(0, a); return v?.code ?? v; };
};

test("formulas", () => {
  const v = calc({
    A1: "10", A2: "20", A3: "hello", B1: "=SUM(A1:A3)", B2: "=AVERAGE(A1:A2)*2^2", B3: '=IF(B1>25,"big","small")', B4: "=A1/0", B5: "=B5+1",
    B6: "='My Data'!A1+1", B7: "=VLOOKUP(20,A1:B2,2,FALSE)", B8: '=COUNTIF(A1:A3,">10")', B9: "=IFERROR(B4,-1)", C1: "=-2^2", C2: "=50%+1",
    C3: '=UPPER(A3)&" "&LEN(A3)', C4: "=NOPE(1)", C5: "=1+", C6: "=ROUND(2.345,2)", C7: "=DATE(2026,1,1)-DATE(2025,1,1)", C8: "=XLOOKUP(\"x\",A1:A3,A1:A3,\"none\")",
  });
  assert.equal(v("B1"), 30);
  assert.equal(v("B2"), 60);
  assert.equal(v("B3"), "big");
  assert.equal(v("B4"), "#DIV/0!");
  assert.equal(v("B5"), "#CIRC!");
  assert.equal(v("B6"), 8);
  assert.equal(v("B8"), 1);
  assert.equal(v("B9"), -1);
  assert.equal(v("C1"), 4);
  assert.equal(v("C2"), 1.5);
  assert.equal(v("C3"), "HELLO 5");
  assert.equal(v("C4"), "#NAME?");
  assert.equal(v("C5"), "#ERROR!");
  assert.equal(v("C6"), 2.35);
  assert.equal(v("C7"), 365);
  assert.equal(v("C8"), "none");
});

test("reference rewriting", () => {
  assert.equal(shiftFormula('=A1+$B$2&"A1"', 1, 2), '=B3+$B$2&"A1"');
  assert.equal(moveFormula("=SUM(A1:A5)", "r", 2, 2, "S", "S"), "=SUM(A1:A7)");
  assert.equal(moveFormula("=A3+B1", "r", 2, -1, "S", "S"), "=#REF!+B1");
  assert.equal(moveFormula("=A3", "r", 0, 1, "Other", "S"), "=A3");
});

test("zip round trip", async () => {
  const files = await unzip(zip({ "a/b.xml": "<x>é</x>" }));
  assert.equal(new TextDecoder().decode(files["a/b.xml"]), "<x>é</x>");
});

function fakeKv() {
  const m = new Map();
  return {
    m,
    async getWithMetadata(k) { return m.get(k) || { value: null, metadata: null }; },
    async put(k, value, o) { m.set(k, { value, metadata: o.metadata }); },
    async list({ prefix }) { return { keys: [...m].filter(([k]) => k.startsWith(prefix)).map(([name, v]) => ({ name, metadata: v.metadata })), list_complete: true }; },
  };
}
const memory = () => {
  const m = new Map();
  return { m, all: async () => [...m.values()].map((d) => structuredClone(d)), get: async (id) => structuredClone(m.get(id)), put: async (d) => m.set(d.id, structuredClone(d)), remove: async (id) => m.delete(id) };
};

test("two devices sync through the API, encrypted, keeping conflicting edits", async () => {
  const env = { OFFICE: fakeKv() };
  const fetcher = (url, init) => {
    const request = new Request("https://x.test" + url, init);
    return (init.method === "GET" ? onRequestGet : onRequestPut)({ request, env });
  };
  const { token, key } = await keys(newCode());
  const call = api(token, fetcher);
  let n = 0;
  const device = () => { const store = memory(); return { store, sync: () => sync({ store, call, key, newId: () => "copy-000000" + n++ }) }; };
  const a = device(), b = device();
  const doc = { id: "doc-00000001", type: "write", title: "Secret plan", data: { html: "<p>private words</p>" }, updated: 1, rev: null, dirty: true };

  await a.store.put(doc);
  assert.equal((await a.sync()).up, 1);
  assert.ok(![...env.OFFICE.m.values()].some((v) => /private|Secret/.test(v.value)), "server holds only ciphertext");
  assert.equal((await b.sync()).down, 1);
  assert.equal((await b.store.get(doc.id)).title, "Secret plan");

  await a.store.put({ ...(await a.store.get(doc.id)), title: "From A", updated: 2, dirty: true });
  await b.store.put({ ...(await b.store.get(doc.id)), title: "From B", updated: 3, dirty: true });
  await a.sync();
  assert.equal((await b.sync()).conflicts, 1);
  assert.deepEqual((await b.store.all()).map((d) => d.title).sort(), ["From A", "From B (conflicted copy)"]);

  await b.sync();
  await a.sync();
  assert.equal(a.store.m.size, 2);
  await a.store.put({ ...(await a.store.get(doc.id)), deleted: true, dirty: true, data: null });
  await a.sync();
  await b.sync();
  assert.equal(b.store.m.has(doc.id), false, "deletion reaches the other device");

  const other = await keys(newCode());
  assert.equal((await api(other.token, fetcher)("GET")).docs.length, 0, "another code sees nothing");
  await assert.rejects(api("bad", fetcher)("GET"), /token/);
});
