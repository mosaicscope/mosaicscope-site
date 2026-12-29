import test from "node:test";
import assert from "node:assert/strict";
import { createLibrary, quote, questionsFor, research, researchHtml } from "../../office/library.js";
import * as P from "../../office/pdftools.js";

const shelf = () => {
  const lib = createLibrary();
  lib.add({ id: "a", title: "Soil Book", pages: ["Cats are common pets.", "Healthy soil holds water because fungi bind the particles together. Ploughing breaks the fungi.", "Worms improve drainage."] });
  lib.add({ id: "b", title: "Farm Book", pages: ["Fungi in soil move phosphorus to plant roots.", "Tractors need fuel."] });
  return lib;
};
test("answers come from several books with the page", async () => {
  const hits = await shelf().search("How do fungi help soil?");
  assert.deepEqual(new Set(hits.map((h) => h.where)), new Set(["Soil Book, p. 2", "Farm Book, p. 1"]));
  assert.match(quote("fungi soil water", hits.find((h) => h.title === "Soil Book").text), /fungi bind/);
  assert.equal((await shelf().search("quantum chromodynamics")).length, 0);
});

test("ten thousand pages stay quick", async () => {
  const lib = createLibrary();
  for (let b = 0; b < 10; b++) lib.add({ id: "b" + b, title: "Book " + b, pages: Array.from({ length: 1000 }, (_, i) => `Page ${i} talks about harvest ${i % 97} and weather, rainfall, barley and the market in town. `.repeat(8)) });
  lib.add({ id: "x", title: "Needle", pages: ["The kakapo is a flightless parrot."] });
  await lib.index();
  const t = performance.now();
  const hits = await lib.search("flightless kakapo parrot");
  await lib.search("barley rainfall market");
  assert.equal(hits[0].where, "Needle, p. 1");
  assert.ok(performance.now() - t < 1000);
});

test("research cites what it used and ignores loose matches", async () => {
  const search = { encyclopedia: async () => [{ title: "Soil fungi", summary: "Soil fungi help plants.", url: "https://example.org/f" }, { title: "Opera", summary: "Singing.", url: "https://example.org/o" }] };
  const r = await research("soil fungi", { library: shelf(), search });
  assert.equal(r.sections.length, questionsFor("soil fungi").length);
  assert.ok(r.references.some((x) => x.url === "https://example.org/f"));
  assert.ok(!r.references.some((x) => x.url === "https://example.org/o"));
  assert.match(researchHtml(r), /Soil Book, p\. 2/);
  const g = await research("soil fungi", { ask: async () => ({ text: "From Google.", sources: [{ title: "G", url: "https://example.org/g" }] }) });
  assert.match(researchHtml(g), /From Google[\s\S]*example\.org\/g/);
  const bad = await research("soil fungi", { ask: async () => { throw new Error("no key"); }, search });
  assert.equal(bad.sections[0].failed, "no key");
});

const pdf = async (n, word = "Page") => (await P.textToPdf(Array.from({ length: n }, (_, i) => ({ text: `${word} ${i + 1}\n` + "\n".repeat(60) })).slice(0, n))).bytes;
const count = async (b) => (await P.info(b)).pages;
test("pdf pages can be merged, picked, deleted, turned and split", async () => {
  const three = (await P.textToPdf([{ text: "one" }])).bytes;
  const all = await P.merge([three, three, three]);
  assert.equal(await count(all), 3);
  assert.equal(await count(await P.pick(all, "3,1")), 2);
  assert.equal(await count(await P.remove(all, "2")), 2);
  await assert.rejects(P.remove(all, "1-3"), /every page/);
  await assert.rejects(P.pick(all, "9"), /3 pages/);
  await assert.rejects(P.pick(all, "x"), /not a page/);
  assert.equal((await P.split(all, 1)).length, 3);
  assert.equal(await count(await P.blankPage(all, 1)), 4);
  assert.deepEqual(P.pageList("2-3, 1", 3), [1, 2, 0]);
  for (const made of [await P.rotate(all, "1", 90), await P.watermark(all, "DRAFT ☃"), await P.pageNumbers(all), await P.addText(all, { page: 2, text: "hi ☃" }), await P.highlight(all, { page: 1, x: 0.1, y: 0.1, w: 0.2, h: 0.05 }), await P.setInfo(all, { title: "T" })]) assert.equal(await count(made), 3);
  await assert.rejects(P.info(new TextEncoder().encode("not a pdf")), /could not be read/);
});
test("long text flows over pages and odd characters are counted", async () => {
  const r = await P.textToPdf([{ text: "word ".repeat(5000) }, { text: "x".repeat(2000) }, { text: "snow ☃" }]);
  assert.ok((await count(r.bytes)) > 2);
  assert.equal(r.lost, 1);
});
