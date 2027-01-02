// Extras: live numbers, odds, what-if, rhythm and talk pacing.
import test from "node:test";
import assert from "node:assert/strict";
import { workOut, showNumber, notch, rhythm, cleanName } from "../../office/write-extras.js";
import { simulate, whatIf, labelOf } from "../../office/sheet-extras.js";
import { budgets, lateness, tooSmall } from "../../office/slide-extras.js";
import { evaluator, forExcel } from "../../office/formula.js";

const book = (cells) => ({ active: 0, sheets: [{ name: "S", cells: Object.fromEntries(Object.entries(cells).map(([k, v]) => [k, { v }])) }] });

test("live numbers work each other out, in any order", () => {
  assert.deepEqual(workOut([{ name: "total", sum: "price * Guests" }, { name: "price", sum: "$40" }, { name: "guests", sum: "1,200" }, { name: "q1", sum: "5%" }, { name: "", sum: "q1 * price" }]), [48000, 40, 1200, 0.05, 2]);
  assert.deepEqual(workOut([{ name: "sum", sum: "4" }, { name: "", sum: "SUM(sum, 2)" }, { name: "", sum: "ROUND(sum/3, 1)" }]), [4, 6, 1.3]);
});
test("a live number that cannot be worked out says so and never reaches another cell", () => {
  assert.deepEqual(workOut([{ name: "a", sum: "b" }, { name: "b", sum: "a" }, { name: "", sum: "A1" }, { name: "", sum: "1 +" }, { name: "", sum: "nope" }, { name: "", sum: "1/0" }]), [null, null, null, null, null, null]);
});
test("live numbers keep their look and a sensible step", () => {
  assert.equal(showNumber(1234.5, "$"), "$1,234.50");
  assert.equal(showNumber(-40, "£"), "-£40");
  assert.equal(showNumber(0.125, "%"), "12.5%");
  assert.equal(showNumber(2026, "bare"), "2026");
  assert.deepEqual([notch(40), notch(450), notch(1200), notch(2.5), notch(0), notch(0.1, "%")], [1, 10, 100, 0.1, 1, 0.01]);
  assert.equal(cleanName("Price per kilo (NZ)"), "Price_per_kilo_NZ");
});
test("rhythm finds a run of same-length sentences", () => {
  assert.deepEqual(rhythm([3, 12, 13, 12, 14, 30]).run, { from: 1, length: 4 });
  assert.equal(rhythm([3, 20, 8, 31]).run, null);
});
test("ABOUT is the midpoint in the sheet and AVERAGE in Excel", () => {
  assert.equal(evaluator(book({ A1: "=ABOUT(40,60)*2" }))(0, "A1"), 100);
  assert.equal(forExcel('=ABOUT(40,60)&"ABOUT("'), '=AVERAGE(40,60)&"ABOUT("');
});
test("odds: range, chance, and which guess matters most", () => {
  const r = simulate(book({ A1: "=ABOUT(40,60)", A2: "=ABOUT(9,11)", A3: "=A1+A2+A1-A1" }), 0, "A3", { ms: 5000 });
  assert.ok(Math.abs(r.low - 50) < 1.5 && Math.abs(r.high - 70) < 1.5, `${r.low} ${r.high}`);
  assert.ok(Math.abs(r.chance(60) - 0.5) < 0.05);
  assert.equal(r.drivers[0].key, "0!A1");
  assert.ok(r.drivers[0].share > 0.95);
  assert.equal(simulate(book({ A1: "5" }), 0, "A1").uncertain, false);
  assert.ok(simulate(book({ A1: "=ABOUT(1,100)" }), 0, "A1").values[0] >= 0);
});
test("trying a number lists what moves and leaves the workbook alone", () => {
  const b = book({ A1: "Price", B1: "10", A2: "Total", B2: "=B1*3", B3: "=RAND()", B4: "=5+5" }), was = JSON.stringify(b);
  assert.deepEqual(whatIf(b, 0, "B1")("20"), [{ sheet: 0, a: "B2", before: 30, after: 60, steady: true }]);
  assert.equal(JSON.stringify(b), was);
  assert.equal(labelOf(b.sheets[0].cells, "B2"), "Total");
});
test("talk time follows the notes, and lateness counts only once a slide overruns", () => {
  const s = (notes, text = "") => ({ notes, els: [{ type: "text", text, size: 12 }] });
  const plan = budgets([s("one two"), s("word ".repeat(100))], 600);
  assert.ok(Math.abs(plan[0] + plan[1] - 600) < 1e-9 && plan[1] > plan[0] * 4);
  assert.equal(lateness([60, 60], [30, 0], 0), 0);
  assert.equal(lateness([60, 60], [80, 0], 0), 20);
  assert.equal(lateness([60, 60], [30, 0], 1), -30);
  assert.equal(tooSmall([s("", "tiny")]).length, 1);
});
