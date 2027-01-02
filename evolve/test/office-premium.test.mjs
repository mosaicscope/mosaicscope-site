// Premium tools: the catalogue matches what is built, and the maths behind the tools is right.
// The reference numbers in data/premium-stats.json were worked out with SciPy and friends.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PREMIUM } from "../../office/premium-list.js";
import * as M from "../../office/premium-math.js";
import * as T from "../../office/premium-text.js";
import * as P from "../../office/premium-pdf-pages.js";
import * as C from "../../office/premium-cal-time.js";
import * as R from "../../office/mailrules.js";
import { parseIcs } from "../../office/formats.js";
import { occursOn, toIcs } from "../../office/calendar.js";

const FILES = { sheet: ["sheet"], write: ["write"], slides: ["slides"], pdf: ["pdf"], mail: ["mail"], cal: ["cal"] };
// enough of a page for the tool files to load
const node = () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, append() {}, addEventListener() {}, getContext: () => ({}) });
globalThis.document ??= { createElement: node, createElementNS: node, getElementById: node, querySelector: node, addEventListener() {}, body: node(), head: node(), documentElement: node() };
test("there are 200 tools, each built once, with a plain name and a source", async () => {
  assert.equal(PREMIUM.length, 200);
  assert.equal(new Set(PREMIUM.map((t) => `${t.app}/${t.id}`)).size, 200);
  for (const t of PREMIUM) assert.ok(t.name && t.what && t.from && t.group, t.id);
  for (const app of Object.keys(FILES)) {
    const { TOOLS } = await import(`../../office/premium-${app}.js`), want = PREMIUM.filter((t) => t.app === app).map((t) => t.id).sort();
    assert.deepEqual(Object.keys(TOOLS).sort(), want, app);
  }
});

test("statistics agree with SciPy", () => {
  const d = JSON.parse(readFileSync(new URL("./data/premium-stats.json", import.meta.url), "utf8")), o = d.out, col = (j) => d.X.map((r) => r[j]), near = (a, b, n) => assert.ok(Math.abs(a - b) < 2e-3 * Math.max(1e-3, Math.abs(b)), `${n}: ${a} is not ${b}`);
  const L = M.logistic(d.X, d.y), k = M.kaplanMeier(d.t, d.e);
  near(M.normality(d.g[0]).p, o.ad, "normality"); near(M.kruskal(d.g).p, o.kw, "Kruskal"); near(M.brownForsythe(d.g).p, o.bf, "Brown-Forsythe"); near(M.friedman(d.rep).p, o.fr, "Friedman"); near(M.contingency(d.a, d.b).p, o.ch, "chi-squared");
  near(L.beta[0], o.beta[1], "logistic"); near(L.se[1], o.se[1], "logistic error"); near(M.pca(d.X).share[1], o.pca[1], "components"); near(M.pairwise(["a", "b", "c"], d.g)[0].adjusted, o.holm[0], "Holm");
  near(M.roc(col(0), d.y).auc, o.auc, "ROC"); near(M.kappa(d.a, d.b).k, o.kappa, "kappa"); near(k.steps.at(-1).s, o.km, "survival"); near(M.hclust(M.standardise(d.X)).at(-1).height, o.ward, "Ward");
});

test("reading text: speech, echoes, spelling variants and exact word changes", () => {
  const a = ["a", "b", "c", "d"], b = ["a", "x", "c", "d", "e"], kinds = T.changes(a, b).map((c) => c[0]);
  assert.equal(kinds.length, 6);
  assert.ok(T.variants("The colour of the center.", "").hits?.length !== 0);
  assert.ok(T.echoes("The lantern swung. Another lantern burned.").length);
  assert.ok(T.unfinished("Pay [●] by TBC.").length >= 2);
});

test("booklet pages fold into order", () => {
  assert.deepEqual(P.foldOrder(8).flat(), [7, 0, 1, 6, 5, 2, 3, 4]);
});

const E = (date, time, mins, m = {}) => ({ id: date + time, title: "Busy", date, time, mins, repeat: "", ...m }), hours = { from: 540, to: 1020, days: [1, 2, 3, 4, 5] }, now = { day: "2027-01-04", at: 480 };
test("tasks go into free time before the deadline, and it says when they will not fit", () => {
  const busy = [E("2027-01-04", "09:00", 420)], r = C.fit([{ title: "Later", mins: 60, by: "2027-01-08" }, { title: "Soon", mins: 60, by: "2027-01-04" }, { title: "Huge", mins: 3000, by: "2027-01-05" }], busy, hours, now);
  const soon = r.placed.find((p) => p.title === "Soon");
  assert.deepEqual([soon.date, soon.time], ["2027-01-04", "16:00"]);
  assert.deepEqual(r.late.map((l) => l.title), ["Huge"]);
  const all = [...busy, ...r.placed].map((e) => [e.date, C.mins(e.time), C.mins(e.time) + e.mins]);
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => assert.ok(a[0] !== b[0] || a[2] <= b[1] || b[2] <= a[1], "blocks overlap")));
});
test("shared times avoid everyone's meetings, holidays and the night before", () => {
  const s = C.shared([[E("2027-01-04", "09:00", 420)], [E("2027-01-04", "16:00", 60), { ...E("2027-01-05", "", 0), title: "Holiday" }]], hours, now, 60, { most: 1 });
  assert.deepEqual(s, [{ date: "2027-01-06", time: "09:00", mins: 60 }]);
  assert.equal(C.onDay([E("2027-01-04", "23:00", 120)], "2027-01-05")[0].to, 60);
});
test("moving one of a repeating event leaves the others", () => {
  const ev = [E("2027-01-04", "10:00", 30, { repeat: "weekly" })]; C.move(ev, ev[0], "2027-01-11", { date: "2027-01-12", time: "11:00" });
  assert.deepEqual(["2027-01-04", "2027-01-11", "2027-01-18"].map((d) => occursOn(ev[0], d)), [true, false, true]);
  assert.equal(ev[1].repeat, undefined); assert.equal(ev[1].date, "2027-01-12");
});
test("calendar files keep length, several weekdays, end dates and days off", () => {
  const file = ["BEGIN:VEVENT", "DTSTART:20270104T093000", "DTEND:20270104T101500", "RRULE:FREQ=WEEKLY;BYDAY=MO,WE;COUNT=4", "EXDATE:20270111T093000", "SUMMARY:Team", "BEGIN:VALARM", "DESCRIPTION:alarm", "DURATION:PT5M", "END:VALARM", "END:VEVENT"].join("\r\n"), ev = parseIcs(file), on = (e) => ["04", "06", "11", "13", "18", "20"].filter((d) => e.some((q) => occursOn(q, "2027-01-" + d)));
  assert.deepEqual(ev.map((e) => [e.date, e.mins, e.notes]), [["2027-01-04", 45, undefined], ["2027-01-06", 45, undefined]]);
  assert.deepEqual(on(ev), ["04", "06", "13"]);
  const back = parseIcs(toIcs(ev.map((e) => ({ id: "x", ...e })))); assert.deepEqual(on(back), ["04", "06", "13"]); assert.equal(back[0].mins, 45);
});
test("meetings are shared out fairly and never to someone who is busy", () => {
  const r = C.fair([E("2027-01-04", "09:00", 60), E("2027-01-04", "09:30", 60), E("2027-01-04", "10:00", 60), E("2027-01-05", "09:00", 60)], [{ name: "Ann", events: [E("2027-01-05", "08:00", 120)] }, { name: "Bob", events: [] }]);
  assert.deepEqual(r.map((q) => q.who), ["Ann", "Bob", "Ann", "Bob"]);
});
test("mail: names, piles, copies and repeats", () => {
  assert.deepEqual(R.people('"Smith, Ann" <ann@x.com>, bob.j@y.org, info@z.com').map(R.firstName), ["Ann", "Bob", ""]);
  assert.equal(R.fillIn("Hi {first}", { address: "info@z.com" }), "Hi there");
  assert.deepEqual([{ from: "a@b.c", subject: "Lunch" }, { from: "a@b.c", body: "Unsubscribe" }, { from: "no-reply@b.c", subject: "Your receipt" }, { from: "no-reply@b.c", subject: "New sign in" }].map(R.pile), ["People", "Newsletters", "Receipts", "Notices"]);
  const m = { to: "ann@big.com", cc: "", subject: "Hi" }, rules = [{ when: "@big.com", cc: "boss@w.com" }]; R.withCc(m, rules); R.withCc(m, rules); assert.equal(m.cc, "boss@w.com");
  const one = { id: 1, folder: "inbox", from: "a@b.c", to: "", subject: "S", body: "x", date: "2027-01-01T10:00:00Z" }; assert.equal(R.repeats([one, { ...one, id: 2 }, { ...one, id: 3, body: "y" }]).length, 1);
});
