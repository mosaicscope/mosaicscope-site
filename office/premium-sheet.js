// Premium tools for Sheets: joining, reshaping, cleaning and creating. The numbers side is in premium-sheet-more.js.
import { shiftFormula, tokenize, colName } from "./formula.js";
import * as M from "./premium-math.js";
import { guess } from "./premium-table.js";
import { MORE } from "./premium-sheet-more.js";
import { need, grid, line, big, text, raw, addr, area, onTable, readTable, col, cols, sheetsField, otherTable, pct, fill, look, toSheet, toCells, eachCell, overCells, where, plural, many } from "./premium-kit.js";

const key = (v) => text(v).trim().toLowerCase();
const blank = (v) => v == null || v === "";
const keep = (T, r) => T.cols.map((c) => T.copy(r, c.i));
const pairsOf = (s) => s.split("\n").map((l) => l.split(/\s*(?:=>|→|\t|=)\s*/)).filter((p) => p.length > 1 && p[0]);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pool = (n) => crypto.getRandomValues(new Uint32Array(n));
const chance = () => pool(1)[0] / 4294967296;
const shuffled = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(chance() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const same = (A, B) => { const shared = A.cols.find((c) => B.cols.some((d) => key(d.name) === key(c.name))); return shared ? [String(shared.i), String(B.cols.find((d) => key(d.name) === key(shared.name)).i)] : ["0", "0"]; };
const two = (x) => need(x.book.sheets.length > 1, "This needs a second sheet to look in. Add one, put the other table on it, then come back.");

// a tool that brings columns over from a table on another sheet
const joiner = (finder, { note } = {}) => onTable((T, x) => {
  two(x);
  const first = x.book.sheets.findIndex((s, i) => i !== x.s && Object.keys(s.cells).length), B = otherTable(x, need(first >= 0 ? String(first) : "", "The other sheets are empty.")), [a, b] = same(T, B);
  return {
    fields: [sheetsField(x, "from", "Look in this sheet", x.s), col(T, "a", "Match this column here", a), { name: "b", label: "With this column there", type: "text", value: B.cols[+b].name, hint: "its heading" }, ...(finder.fields || [])].map((f) => (f.name === "from" ? { ...f, value: String(first) } : f)),
    make(v) {
      const B = otherTable(x, v.from), bi = B.cols.find((c) => key(c.name) === key(v.b))?.i;
      need(bi != null, `There is no “${v.b}” there. The headings are: ${B.headings().join(", ")}.`);
      const bring = B.cols.filter((c) => c.i !== bi), found = T.rows.map((r) => finder.find(r[+v.a], B, bi, v)), hit = found.filter(Boolean).length;
      const rows = [[...T.headings(), ...bring.map((c) => c.name), ...(finder.extra || [])], ...T.rows.map((_, r) => [...keep(T, r), ...bring.map((c) => (found[r] ? B.copy(found[r].row, c.i) : null)), ...(finder.extra ? finder.more(found[r]) : [])])];
      return toSheet(x, "Joined", rows, { say: `${hit.toLocaleString()} of ${plural(T.rows.length, "row")} matched.`, note });
    },
  };
});

const UNITS = {
  "mi-km": ["Miles to kilometres", 1.609344], "km-mi": ["Kilometres to miles", 1 / 1.609344], "ft-m": ["Feet to metres", 0.3048], "m-ft": ["Metres to feet", 1 / 0.3048], "in-cm": ["Inches to centimetres", 2.54], "cm-in": ["Centimetres to inches", 1 / 2.54],
  "lb-kg": ["Pounds to kilos", 0.45359237], "kg-lb": ["Kilos to pounds", 1 / 0.45359237], "oz-g": ["Ounces to grams", 28.349523125], "g-oz": ["Grams to ounces", 1 / 28.349523125], "gal-l": ["US gallons to litres", 3.785411784], "l-gal": ["Litres to US gallons", 1 / 3.785411784],
  "f-c": ["Fahrenheit to Celsius", (v) => ((v - 32) * 5) / 9], "c-f": ["Celsius to Fahrenheit", (v) => (v * 9) / 5 + 32], "ac-ha": ["Acres to hectares", 0.40468564224], "ha-ac": ["Hectares to acres", 1 / 0.40468564224], "sqft-sqm": ["Square feet to square metres", 0.09290304], "sqm-sqft": ["Square metres to square feet", 1 / 0.09290304], "mpg-l": ["US miles a gallon to litres per 100 km", (v) => 235.214583 / v], "kwh-mj": ["kWh to megajoules", 3.6], "h-min": ["Hours to minutes", 60], "min-h": ["Minutes to hours", 1 / 60],
};
const FIRST = "Amara Ben Chloe Daniel Elena Farid Grace Hugo Imani Jack Kenji Layla Mateo Nadia Omar Priya Quinn Rosa Sam Tara Umar Vera Wei Yusuf Zoe".split(" "), LAST = "Ahmed Baker Chen Diaz Evans Fischer Garcia Hughes Ivanov Jones Khan Lopez Moore Nguyen Okafor Patel Quigley Rossi Smith Tanaka Usman Vargas Wilson Young Zhang".split(" ");
const pickOne = (a) => a[Math.floor(chance() * a.length)];
const NUM = (v) => typeof v === "number";

export const TOOLS = {
  ...MORE,
  /* join and look up */
  "merge-tables": joiner({ find: (k, B, bi) => { const row = blank(k) ? -1 : B.rows.findIndex((r) => key(r[bi]) === key(k)); return row < 0 ? null : { row }; } }, { note: "Where a value appears twice in the other table, the first one is used." }),
  "lookup-fuzzy": joiner({
    fields: [{ name: "level", label: "How close is close enough?", options: [["0.75", "Close"], ["0.6", "Loose"], ["0.88", "Nearly the same"]] }], extra: ["Matched with", "How alike"],
    find: (k, B, bi, v) => { let best = null; if (!blank(k)) B.rows.forEach((r, row) => { const s = blank(r[bi]) ? 0 : M.alike(text(k), text(r[bi])); if (s >= +v.level && (!best || s > best.s)) best = { row, s, with: text(r[bi]) }; }); return best; },
    more: (f) => (f ? [f.with, pct(f.s)] : [null, null]),
  }, { note: "Check the “Matched with” column before you rely on it." }),
  "lookup-many": (x) => onTable((T) => ({
    fields: [cols(T, "keys", "These columns must all match", T.cols.slice(0, 2).map((c) => String(c.i))), { name: "want", label: "What to look for, in the same order, separated by commas", value: T.cols.slice(0, 2).map((c) => text(T.rows[0][c.i])).join(", ") }],
    make(v) {
      need(v.keys.length, "Tick at least one column to match.");
      const want = v.want.split(",").map(key), rows = T.rows.map((_, i) => i).filter((i) => v.keys.every((k, j) => !want[j] || key(T.rows[i][+k]) === want[j] || (NUM(T.rows[i][+k]) && T.rows[i][+k] === +want[j])));
      need(rows.length, "No row matches all of those.");
      return toSheet(x, "Found", [T.headings(), ...rows.map((i) => keep(T, i))], { say: `${plural(rows.length, "row")} ${rows.length === 1 ? "matches" : "match"}.` });
    },
  }))(x),
  "lookup-all": onTable((T, x) => ({
    fields: [col(T, "k", "For each", guess(T, /name|customer|client|group|category/i, "text")), col(T, "want", "List every", guess(T, /item|product|order/i, null, [guess(T, /name|customer|client|group|category/i, "text")])), { name: "once", label: "List each only once", type: "check", value: true }],
    make(v) {
      const by = new Map();
      T.rows.forEach((r) => { if (blank(r[+v.k])) return; const g = by.get(key(r[+v.k])) || by.set(key(r[+v.k]), { name: r[+v.k], all: [] }).get(key(r[+v.k])); if (!blank(r[+v.want])) g.all.push(text(r[+v.want])); });
      return toSheet(x, "Every match", [[T.cols[+v.k].name, T.cols[+v.want].name, "How many"], ...[...by.values()].map((g) => { const all = v.once ? [...new Set(g.all)] : g.all; return [g.name, all.join(", "), all.length]; })]);
    },
  })),
  "lookup-sheets": (x) => ({
    fields: [{ name: "want", label: "Look for (one on each line)", type: "text-area", rows: 3, value: text(x.value(addr(x.at.c, x.at.r))) }, { name: "part", label: "Part of a cell is enough", type: "check", value: true }],
    make(v) {
      const want = v.want.split("\n").map(key).filter(Boolean), rows = [["Looking for", "Sheet", "Cell", "What it says", "Rest of the row"]];
      need(want.length, "Type something to look for.");
      x.book.sheets.forEach((s, i) => { const by = {}; for (const a of Object.keys(s.cells)) { const r = a.replace(/\D/g, ""); (by[r] ||= []).push(a); } for (const a of Object.keys(s.cells)) { const t = text(x.valueAt(i, a)), w = want.find((q) => (v.part ? key(t).includes(q) : key(t) === q)); if (w) rows.push([w, s.name, a, t, by[a.replace(/\D/g, "")].filter((b) => b !== a).map((b) => text(x.valueAt(i, b))).filter(Boolean).join(" · ").slice(0, 200)]); } });
      need(rows.length > 1, "Not found on any sheet.");
      return toSheet(x, "Found", rows, { say: `Found ${plural(rows.length - 1, "time")}.` });
    },
  }),
  "fuzzy-duplicates": onTable((T, x) => ({
    fields: [col(T, "c", "Look down this column", guess(T, /name|company|customer/i, "text")), { name: "level", label: "How alike?", options: [["0.8", "Close"], ["0.65", "Loose"], ["0.9", "Nearly the same"]] }, { name: "fix", label: "What to do", options: [["fix", "Change them all to the most common spelling"], ["list", "Just list them on a new sheet"]] }],
    make(v) {
      const c = +v.c, list = T.rows.map((r) => r[c]).filter((t) => typeof t === "string" && t.trim());
      need(new Set(list).size <= 1500, "That is more than 1,500 different entries. Select part of the column and try again.");
      const groups = M.nearGroups(list, +v.level);
      need(groups.length, "Nothing looks like the same thing typed twice.");
      if (v.fix === "list") return toSheet(x, "Near duplicates", [["Most common", "Also written as"], ...groups.map((g) => [g[0], g.slice(1).join(" · ")])], { say: `${plural(groups.length, "group")} found.` });
      const to = new Map(groups.flatMap((g) => g.slice(1).map((n) => [n, g[0]])));
      return toCells(x, T.rows.flatMap((r, i) => (to.has(r[c]) && !x.cells[T.at(i, c)].v.startsWith("=") ? [{ a: T.at(i, c), v: raw(to.get(r[c])) }] : [])));
    },
  })),
  "merge-duplicates": onTable((T, x) => ({
    fields: [cols(T, "keys", "Rows are the same when these match", [guess(T, /name|customer|client|id|email/i, "text")]), { name: "join", label: "Join words with", value: ", " }],
    make(v) {
      need(v.keys.length, "Tick at least one column.");
      const by = new Map();
      T.rows.forEach((r, i) => { const k = JSON.stringify(v.keys.map((c) => key(r[+c]))); (by.get(k) || by.set(k, []).get(k)).push(i); });
      need(by.size < T.rows.length, "No two rows match on those columns.");
      const rows = [...by.values()].map((list) => T.cols.map((c) => { if (list.length === 1 || v.keys.includes(String(c.i))) return T.copy(list[0], c.i); const all = list.map((i) => T.rows[i][c.i]).filter((t) => !blank(t)); if (c.num) return { v: String(+M.sum(all.filter(NUM)).toPrecision(12)), s: T.copy(list[0], c.i)?.s }; if (c.date && all.every(NUM)) return { v: String(Math.max(...all)), s: { fmt: "date" } }; return [...new Set(all.map(text))].join(v.join); }));
      return toSheet(x, "Merged rows", [T.headings(), ...rows], { say: `${plural(T.rows.length, "row")} become ${by.size.toLocaleString()}.`, note: "Numbers are added up, words are joined, and the latest date is kept." });
    },
  })),
  "compare-sheets": (x) => { two(x); return {
    fields: [{ ...sheetsField(x, "a", "Compare"), value: String(x.s) }, { ...sheetsField(x, "b", "With"), value: String(x.book.sheets.findIndex((_, i) => i !== x.s)) }, { name: "paint", label: "Also colour the differences yellow on the first sheet", type: "check", value: false }],
    make(v) {
      need(v.a !== v.b, "Choose two different sheets.");
      const A = x.book.sheets[v.a], B = x.book.sheets[v.b], all = [...new Set([...Object.keys(A.cells), ...Object.keys(B.cells)])].map((a) => [a, text(x.valueAt(+v.a, a)), text(x.valueAt(+v.b, a))]).filter(([, p, q]) => p !== q).sort((p, q) => { const [a, b] = [p, q].map((k) => +k[0].replace(/\D/g, "")); return a - b || p[0].length - q[0].length || (p[0] < q[0] ? -1 : 1); });
      need(all.length, "The two sheets say exactly the same thing.");
      const out = toSheet(x, "Differences", [["Cell", A.name, B.name], ...all], { say: `${plural(all.length, "cell")} ${all.length === 1 ? "is" : "are"} different.` }), go = out.apply;
      return { ...out, apply: () => { if (v.paint) for (const [a] of all) { const c = (A.cells[a] ||= { v: "" }); c.s = { ...c.s, bg: "#fff3a3", color: "#1f2328" }; } return go(); } };
    },
  }; },
  "compare-lists": onTable((T, x) => { need(T.cols.length > 1, "Put the two lists in columns next to each other, then come back."); return {
    fields: [col(T, "a", "First list", "0"), col(T, "b", "Second list", "1")],
    make(v) {
      const list = (i) => new Map(T.rows.map((r) => r[+i]).filter((t) => !blank(t)).map((t) => [key(t), t])), A = list(v.a), B = list(v.b), both = [...A].filter(([k]) => B.has(k)).map(([, t]) => t), left = [...A].filter(([k]) => !B.has(k)).map(([, t]) => t), right = [...B].filter(([k]) => !A.has(k)).map(([, t]) => t);
      return toSheet(x, "Compared lists", [["In both", `Only in ${T.cols[+v.a].name}`, `Only in ${T.cols[+v.b].name}`], ...Array.from({ length: Math.max(both.length, left.length, right.length) }, (_, i) => [both[i], left[i], right[i]])], { say: `${both.length} in both, ${left.length} only in the first, ${right.length} only in the second.` });
    },
  }; }),

  /* reshape */
  unpivot: onTable((T, x) => ({
    fields: [cols(T, "keep", "Keep these columns as they are", T.cols.filter((c) => !c.num).map((c) => String(c.i))), { name: "head", label: "Call the headings", value: "Type" }, { name: "value", label: "Call the numbers", value: "Value" }],
    make(v) { const k = v.keep.map(Number), rest = T.cols.filter((c) => !k.includes(c.i)); need(rest.length, "Leave at least one column unticked. Those become the list."); return toSheet(x, "List", [[...k.map((i) => T.cols[i].name), v.head || "Type", v.value || "Value"], ...T.rows.flatMap((r, i) => rest.filter((c) => !blank(r[c.i])).map((c) => [...k.map((j) => T.copy(i, j)), c.name, T.copy(i, c.i)]))]); },
  })),
  "transpose-key": onTable((T, x) => { const k = guess(T, /name|id|customer|client/i, "text"); return {
    fields: [col(T, "k", "One row for each", k), col(T, "val", "Put these side by side", guess(T, /value|item|answer|score/i, null, [k]))],
    make(v) { const by = new Map(); T.rows.forEach((r, i) => { if (!blank(r[+v.k])) (by.get(key(r[+v.k])) || by.set(key(r[+v.k]), []).get(key(r[+v.k]))).push(i); }); const most = Math.max(...[...by.values()].map((l) => l.length)); return toSheet(x, "By " + T.cols[+v.k].name, [[T.cols[+v.k].name, ...Array.from({ length: most }, (_, i) => `${T.cols[+v.val].name} ${i + 1}`)], ...[...by.values()].map((l) => [T.copy(l[0], +v.k), ...Array.from({ length: most }, (_, i) => (l[i] == null ? null : T.copy(l[i], +v.val)))])]); },
  }; }),
  "split-sheets": onTable((T, x) => ({
    fields: [col(T, "c", "A new sheet for each", guess(T, /type|region|group|category|team|country|department/i, "text"))],
    make(v) {
      const by = new Map();
      T.rows.forEach((r, i) => { const k = key(r[+v.c]) || "(blank)"; (by.get(k) || by.set(k, { name: text(r[+v.c]) || "Blank", rows: [] }).get(k)).rows.push(i); });
      need(by.size <= 60, `That would make ${by.size} sheets. Choose a column with fewer different values.`);
      return { view: [big(`${plural(by.size, "new sheet")}.`), grid([["Sheet", "Rows"], ...[...by.values()].map((g) => [g.name, g.rows.length])])], ok: `Make ${plural(by.size, "sheet")}`, apply() { const at = x.book.sheets.length; for (const g of by.values()) x.newSheet(g.name, [T.headings(), ...g.rows.map((i) => keep(T, i))]); x.show(at); } };
    },
  })),
  "split-rows": onTable((T, x) => ({
    fields: [col(T, "c", "Split this column", String(T.cols.find((c) => c.values.some((t) => /[,;\n|]/.test(text(t))))?.i ?? 0)), { name: "sep", label: "At each", options: [[",", "Comma"], [";", "Semicolon"], ["\n", "New line"], ["|", "Bar |"], ["/", "Slash"], [" ", "Space"]] }],
    make(v) { const c = +v.c, rows = T.rows.flatMap((r, i) => { const parts = typeof r[c] === "string" ? r[c].split(v.sep).map((s) => s.trim()).filter(Boolean) : []; return (parts.length > 1 ? parts : [null]).map((p) => T.cols.map((k) => (k.i === c && p != null ? p : T.copy(i, k.i)))); }); need(rows.length > T.rows.length, "Nothing in that column is split by that mark."); return toSheet(x, "Split rows", [T.headings(), ...rows], { say: `${plural(T.rows.length, "row")} become ${rows.length.toLocaleString()}.` }); },
  })),
  "combine-sheets": (x) => { two(x); return {
    fields: [{ name: "which", label: "Stack these sheets", type: "many", value: x.book.sheets.map((_, i) => String(i)), options: x.book.sheets.map((s, i) => [String(i), s.name]) }, { name: "from", label: "Add a column saying which sheet each row came from", type: "check", value: true }],
    make(v) {
      const all = v.which.filter((i) => Object.keys(x.book.sheets[i].cells).length).map((i) => [x.book.sheets[i].name, otherTable(x, i)]), names = [];
      need(all.length > 1, "Tick at least two sheets that have something on them.");
      for (const [, T] of all) for (const c of T.cols) if (!names.some((n) => key(n) === key(c.name))) names.push(c.name);
      const rows = all.flatMap(([n, T]) => { const at = names.map((h) => T.cols.find((c) => key(c.name) === key(h))?.i); return T.rows.map((_, i) => [...(v.from ? [n] : []), ...at.map((c) => (c == null ? null : T.copy(i, c)))]); });
      return toSheet(x, "Combined", [[...(v.from ? ["Sheet"] : []), ...names], ...rows], { say: `${plural(rows.length, "row")} from ${all.length} sheets.` });
    },
  }; },
  consolidate: (x) => { two(x); return {
    fields: [{ name: "which", label: "Add up these sheets", type: "many", value: x.book.sheets.map((_, i) => String(i)), options: x.book.sheets.map((s, i) => [String(i), s.name]) }, { name: "how", label: "Work out", options: [["sum", "The total"], ["mean", "The average"], ["max", "The highest"], ["min", "The lowest"]] }],
    make(v) {
      const all = v.which.filter((i) => Object.keys(x.book.sheets[i].cells).length).map((i) => otherTable(x, i)), rows = new Map(), heads = [];
      need(all.length > 1, "Tick at least two sheets that have something on them.");
      for (const T of all) for (const r of T.rows) { const k = key(r[0]); if (!k) continue; const R = rows.get(k) || rows.set(k, { name: r[0], by: {} }).get(k); for (const c of T.cols.slice(1)) if (NUM(r[c.i])) { if (!heads.some((h) => key(h) === key(c.name))) heads.push(c.name); (R.by[key(c.name)] ||= []).push(r[c.i]); } }
      need(heads.length, "There are no numbers to add up. Labels should be in the first column.");
      const f = { sum: M.sum, mean: M.mean, max: (a) => Math.max(...a), min: (a) => Math.min(...a) }[v.how];
      return toSheet(x, "All together", [[all[0].cols[0].name, ...heads], ...[...rows.values()].map((R) => [R.name, ...heads.map((h) => (R.by[key(h)] ? f(R.by[key(h)]) : null))])], { note: "Rows are matched by the first column and columns by their heading, so the order can differ." });
    },
  }; },
  "reshape-range": (x) => { const g = area(x), wide = g.c2 > g.c1; return {
    fields: [{ name: "to", label: "Make it", value: wide ? "1" : "3", options: [["1", "One long column"], ...[2, 3, 4, 5, 6, 8, 10].map((n) => [String(n), `${n} columns`])] }, { name: "by", label: "Read it", options: [["r", "Across, then down"], ["c", "Down, then across"]] }],
    make(v) { const T = readTable(x, false), n = +v.to, cells = []; if (v.by === "r") T.rows.forEach((_, r) => T.cols.forEach((c) => cells.push(T.copy(r, c.i)))); else T.cols.forEach((c) => T.rows.forEach((_, r) => cells.push(T.copy(r, c.i)))); const list = cells.filter((c) => c && c.v !== ""), h = Math.ceil(list.length / n), rows = Array.from({ length: h }, (_, r) => Array.from({ length: n }, (_, c) => list[v.by === "r" ? r * n + c : c * h + r] ?? null)); const out = toSheet(x, "Reshaped", [rows[0].map((_, i) => colName(i)), ...rows], { say: `${where(g)} becomes ${h} rows by ${n}.` }); return { ...out, apply() { const name = x.newSheet("Reshaped", rows, { plain: true }); x.show(); return `Done. It is on the sheet “${name}”.`; } }; },
  }; },
  "swap-ranges": (x) => { const g = x.range(), A = where(g), w = g.c2 - g.c1 + 1; return {
    fields: [{ name: "a", label: "Swap this", value: A }, { name: "b", label: "With this (the top left cell is enough)", value: addr(g.c2 + 1, g.r1) }],
    make(v) {
      const read = (s) => { const m = /^\s*([A-Z]{1,2}\d+)(?::([A-Z]{1,2}\d+))?\s*$/i.exec(s); need(m, "Type cells like A1:B5."); const p = (q) => { const [, c, r] = /([A-Z]+)(\d+)/i.exec(q); return { c: [...c.toUpperCase()].reduce((t, k) => t * 26 + k.charCodeAt(0) - 64, 0) - 1, r: +r - 1 }; }, a = p(m[1]), b = p(m[2] || m[1]); return { c1: Math.min(a.c, b.c), c2: Math.max(a.c, b.c), r1: Math.min(a.r, b.r), r2: Math.max(a.r, b.r) }; };
      const a = read(v.a), b = read(v.b), dc = b.c1 - a.c1, dr = b.r1 - a.r1, cw = a.c2 - a.c1, ch = a.r2 - a.r1;
      need(Math.abs(dc) > cw || Math.abs(dr) > ch, "Those two blocks overlap. Choose blocks that do not touch the same cells.");
      const list = [];
      eachCell(a, (k, c, r) => { const o = addr(c + dc, r + dr), p = x.cells[k], q = x.cells[o]; list.push({ a: k, v: q?.v ?? "", s: q?.s ?? null }, { a: o, v: p?.v ?? "", s: p?.s ?? null }); });
      return toCells(x, list, { say: `${where(a)} and ${where({ c1: b.c1, r1: b.r1, c2: b.c1 + cw, r2: b.r1 + ch })} change places.`, ok: "Swap them" });
    },
  }; },
  flip: (x) => ({
    fields: [{ name: "way", label: "Flip", options: [["v", "Upside down (last row first)"], ["h", "Back to front (last column first)"]] }],
    make(v) { const T = readTable(x), g = { ...T.g, r1: v.way === "v" ? T.top : T.g.r1 }, list = []; eachCell(g, (a, c, r) => { const from = v.way === "v" ? [c, g.r1 + g.r2 - r] : [g.c1 + g.c2 - c, r], q = x.cells[addr(...from)]; list.push({ a, v: q ? shiftFormula(q.v, c - from[0], r - from[1]) : "", s: q?.s ?? null }); }); return toCells(x, list, { say: `${where(g)} is turned ${v.way === "v" ? "upside down" : "back to front"}.`, ok: "Flip it" }); },
  }),
  "blank-rows": onTable((T, x) => ({
    fields: [{ name: "every", label: "After every how many rows?", type: "number", value: 1 }, { name: "n", label: "How many blank rows?", type: "number", value: 1 }],
    make(v) { const e = Math.max(1, Math.floor(v.every || 1)), n = Math.min(20, Math.max(1, Math.floor(v.n || 1))), rows = T.rows.flatMap((_, i) => [keep(T, i), ...((i + 1) % e === 0 && i < T.rows.length - 1 ? Array.from({ length: n }, () => T.cols.map(() => null)) : [])]); return toSheet(x, "Spaced", [T.headings(), ...rows]); },
  })),
  "delete-blanks": (x) => ({
    make() {
      const used = Object.keys(x.cells).filter((a) => x.cells[a].v !== "").map((a) => /([A-Z]+)(\d+)/.exec(a)).map((m) => [[...m[1]].reduce((t, k) => t * 26 + k.charCodeAt(0) - 64, 0) - 1, +m[2] - 1]);
      need(used.length, "This sheet is empty.");
      const sel = x.range(), g = many(sel) ? sel : { c1: Math.min(...used.map((u) => u[0])), c2: Math.max(...used.map((u) => u[0])), r1: Math.min(...used.map((u) => u[1])), r2: Math.max(...used.map((u) => u[1])) };
      const R = new Set(used.map((u) => u[1])), C = new Set(used.map((u) => u[0])), rows = [], cs = [];
      for (let r = g.r1; r <= g.r2; r++) if (R.has(r)) rows.push(r);
      for (let c = g.c1; c <= g.c2; c++) if (C.has(c)) cs.push(c);
      const gone = g.r2 - g.r1 + 1 - rows.length, goneC = g.c2 - g.c1 + 1 - cs.length;
      need(gone || goneC, "There are no blank rows or columns in the way.");
      const sums = Object.values(x.cells).some((c) => c.v.startsWith("="));
      const T = readTable({ ...x, range: () => g }, false), made = rows.map((r) => cs.map((c) => T.copy(r - g.r1, c - g.c1)));
      return { view: [big(`${plural(gone, "blank row")} and ${plural(goneC, "blank column")} will go.`), sums && line("Formulas in the copy become their answers, so nothing ends up pointing at the wrong cell. Your own sheet stays as it is."), look([cs.map((_, i) => colName(i)), ...made])], ok: "Make a closed-up copy", apply() { const n = x.newSheet("No gaps", made, { plain: true }); x.show(); return `Done. It is on the sheet “${n}”.`; } };
    },
  }),
  "super-filter": onTable((T, x) => { const ops = [["has", "contains"], ["is", "is exactly"], ["not", "is not"], [">", "is more than"], ["<", "is less than"], ["blank", "is blank"], ["full", "is filled in"]], c = guess(T, null, "text"), d = guess(T, null, "num"); return {
    fields: [col(T, "c1", "Where", c), { name: "o1", label: "is or contains", options: ops }, { name: "v1", label: "This", value: text(T.rows[0]?.[+c]) }, { name: "link", label: "And then", options: [["", "That is all"], ["and", "and also"], ["or", "or else"]] }, col(T, "c2", "Second condition: where", d), { name: "o2", label: "is or contains", value: ">", options: ops }, { name: "v2", label: "This", value: "0" }],
    make(v) {
      const test = (r, c, o, w) => { const t = r[+c], n = M.readDate(w) != null && !/^-?[\d.]+$/.test(w) ? M.readDate(w) : parseFloat(w), q = typeof t === "number" ? t : M.readDate(t); return o === "has" ? key(t).includes(key(w)) : o === "is" ? key(t) === key(w) : o === "not" ? key(t) !== key(w) : o === "blank" ? blank(t) : o === "full" ? !blank(t) : q != null && Number.isFinite(n) && (o === ">" ? q > n : q < n); };
      const rows = T.rows.map((_, i) => i).filter((i) => { const a = test(T.rows[i], v.c1, v.o1, v.v1); return !v.link ? a : v.link === "and" ? a && test(T.rows[i], v.c2, v.o2, v.v2) : a || test(T.rows[i], v.c2, v.o2, v.v2); });
      need(rows.length, "No row fits. Loosen the conditions.");
      return toSheet(x, "Filtered", [T.headings(), ...rows.map((i) => keep(T, i))], { say: `${rows.length.toLocaleString()} of ${plural(T.rows.length, "row")} fit.` });
    },
  }; }),
  cards: onTable((T, x) => ({
    fields: [cols(T, "use", "Put these on each card, one line each", T.cols.slice(0, 6).map((c) => String(c.i))), { name: "n", label: "Cards across", options: [["3", "3"], ["2", "2"], ["4", "4"]] }],
    make(v) { need(v.use.length, "Tick at least one column."); const n = +v.n, cards = T.rows.map((r) => v.use.map((c) => text(r[+c])).filter(Boolean)).filter((c) => c.length), tall = Math.max(...cards.map((c) => c.length)) + 1, rows = []; for (let i = 0; i < cards.length; i += n) for (let l = 0; l < tall; l++) rows.push(Array.from({ length: n }, (_, k) => { const t = cards[i + k]?.[l]; return t ? { v: raw(t), ...(l ? {} : { s: { b: true } }) } : null; })); return { view: [big(plural(cards.length, "card") + "."), look([Array.from({ length: n }, (_, i) => `Card ${i + 1}`), ...rows], { max: tall * 3 })], ok: "Put them on a new sheet", apply() { const name = x.newSheet("Cards", rows, { plain: true, widths: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, 220])) }); x.show(); return `Done. They are on the sheet “${name}”.`; } }; },
  })),

  /* clean up */
  "fill-blanks": onTable((T, x) => ({
    fields: [cols(T, "use", "In these columns", T.cols.filter((c) => c.values.some(blank)).map((c) => String(c.i))), { name: "way", label: "Fill with", options: [["above", "The value above"], ["below", "The value below"], ["zero", "0"], ["text", "This word"]] }, { name: "word", label: "Word (if you chose it)", value: "n/a" }],
    make(v) { const list = []; for (const c of v.use.map(Number)) { let last = null; const order = T.rows.map((_, i) => i); if (v.way === "below") order.reverse(); for (const r of order) { if (!blank(T.rows[r][c])) last = T.copy(r, c); else if (v.way === "zero") list.push({ a: T.at(r, c), v: "0" }); else if (v.way === "text") list.push({ a: T.at(r, c), v: raw(v.word) }); else if (last) list.push({ a: T.at(r, c), v: last.v, s: last.s }); } } return toCells(x, list, { what: "gap" }); },
  })),
  "split-names": onTable((T, x) => ({
    fields: [col(T, "c", "Names are in", guess(T, /name|contact|person/i, "text"))],
    make(v) { const parts = T.rows.map((r) => M.splitName(text(r[+v.c]))), use = [["title", "Title"], ["first", "First name"], ["middle", "Middle"], ["last", "Last name"], ["suffix", "Suffix"]].filter(([k]) => parts.some((p) => p[k])); return toSheet(x, "Names", [[...T.headings(), ...use.map((u) => u[1])], ...T.rows.map((_, i) => [...keep(T, i), ...use.map(([k]) => parts[i][k])])], { note: "Names vary around the world, so have a look down the list." }); },
  })),
  "merge-keep": (x) => { const g = x.range(); need(many(g), "Select the cells to join first."); return {
    fields: [{ name: "how", label: "Join", options: [["row", "Each row into its first cell"], ["col", "Each column into its top cell"], ["all", "Everything into one cell"]] }, { name: "sep", label: "With this between", value: " " }],
    make(v) { const groups = new Map(); eachCell(g, (a, c, r) => { const k = v.how === "row" ? r : v.how === "col" ? c : 0; (groups.get(k) || groups.set(k, []).get(k)).push(a); }); const list = []; for (const cells of groups.values()) { const t = cells.map((a) => text(x.value(a))).filter((s) => s.trim()).join(v.sep); cells.forEach((a, i) => list.push({ a, v: i ? "" : raw(t) })); } return toCells(x, list, { ok: "Join them" }); },
  }; },
  "add-text": (x) => ({
    fields: [{ name: "pre", label: "Before", value: "", hint: "for example: INV-" }, { name: "post", label: "After", value: "" }],
    make(v) { need(v.pre || v.post, "Type what to add. It will show here first."); return overCells(x, (t) => raw(v.pre + t.replace(/^'/, "") + v.post)); },
  }),
  extract: onTable((T, x) => { const KINDS = { num: [/-?\d[\d,]*(?:\.\d+)?/g, "Numbers"], email: [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "Email addresses"], link: [/(?:https?:\/\/|www\.)[^\s<>"']+/g, "Links"], phone: [/\+?\d[\d\s().-]{6,}\d/g, "Phone numbers"], date: [/\b\d{1,4}[-\/.]\d{1,2}[-\/.]\d{1,4}\b/g, "Dates"], tag: [/#[\p{L}\p{N}_]+/gu, "Hashtags"], caps: [/\b[A-Z][A-Z0-9-]{2,}\b/g, "Codes in capitals"], money: [/[$£€]\s?\d[\d,]*(?:\.\d+)?/g, "Amounts of money"] }, c = guess(T, /note|text|comment|detail|description|contact/i, "text"); return {
    fields: [col(T, "c", "Look in", c), { name: "kind", label: "Pull out", value: Object.keys(KINDS).filter((k) => k !== "num").find((k) => T.cols[+c].values.some((t) => text(t).match(KINDS[k][0]))) || "num", options: Object.entries(KINDS).map(([k, r]) => [k, r[1]]) }, { name: "all", label: "Take every one, not just the first", type: "check", value: false }],
    make(v) { const got = T.rows.map((r) => text(r[+v.c]).match(KINDS[v.kind][0]) || []), hit = got.filter((g) => g.length).length; need(hit, "None found in that column."); return toSheet(x, "Pulled out", [[...T.headings(), KINDS[v.kind][1]], ...T.rows.map((_, i) => [...keep(T, i), !got[i].length ? null : v.all && got[i].length > 1 ? got[i].join(", ") : v.kind === "num" ? +got[i][0].replace(/,/g, "") : got[i][0]])], { say: `Found in ${hit.toLocaleString()} of ${plural(T.rows.length, "row")}.` }); },
  }; }),
  "remove-chars": (x) => ({
    fields: [{ name: "kind", label: "Remove", options: [["space", "Extra spaces"], ["allspace", "All spaces"], ["break", "Line breaks"], ["digit", "Digits"], ["letter", "Letters"], ["symbol", "Symbols and punctuation"], ["hidden", "Hidden characters"], ["first", "The first few characters"], ["last", "The last few characters"], ["own", "This text"]] }, { name: "n", label: "How many (for first or last)", type: "number", value: 1 }, { name: "own", label: "Text (if you chose it)", value: "" }],
    make(v) { const n = Math.max(0, Math.floor(v.n || 0)), F = { space: (t) => t.replace(/[ \t\u00a0]+/g, " ").trim(), allspace: (t) => t.replace(/\s+/g, ""), break: (t) => t.replace(/\s*\r?\n\s*/g, " "), digit: (t) => t.replace(/\p{N}/gu, ""), letter: (t) => t.replace(/\p{L}/gu, ""), symbol: (t) => t.replace(/[^\p{L}\p{N}\s]/gu, ""), hidden: (t) => t.replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff\u00ad\x00-\x08\x0b-\x1f]/g, ""), first: (t) => [...t].slice(n).join(""), last: (t) => [...t].slice(0, Math.max(0, [...t].length - n)).join(""), own: (t) => (v.own ? t.split(v.own).join("") : t) }; return overCells(x, (t) => { const was = t.replace(/^'/, ""), now = F[v.kind](was); return was === now ? null : t.startsWith("'") ? raw(now) : now.startsWith("=") ? "'" + now : now; }); },
  }),
  "replace-list": (x) => ({
    fields: [{ name: "list", label: "One on each line, like this: old = new", type: "text-area", rows: 5, value: "", hint: "St = Street\nRd = Road" }, { name: "whole", label: "Whole words only", type: "check", value: true }, { name: "case", label: "Capitals matter", type: "check", value: false }],
    make(v) { const p = pairsOf(v.list); need(p.length, "Type your pairs. The changes will show here before anything happens."); const map = new Map(p.map(([a, b]) => [v.case ? a : a.toLowerCase(), b])), re = new RegExp((v.whole ? "(?<![\\p{L}\\p{N}])" : "") + "(?:" + [...p].sort((a, b) => b[0].length - a[0].length).map((q) => esc(q[0])).join("|") + ")" + (v.whole ? "(?![\\p{L}\\p{N}])" : ""), "gu" + (v.case ? "" : "i")); return overCells(x, (t) => { const now = t.replace(re, (m) => map.get(v.case ? m : m.toLowerCase()) ?? m); return now.startsWith("=") ? "'" + now : now; }); },
  }),
  "reverse-text": (x) => ({
    fields: [{ name: "sep", label: "Swap the parts around each", options: [[",", "Comma"], [" ", "Space"], ["-", "Dash"], ["/", "Slash"], [";", "Semicolon"], ["", "Letter (spell it backwards)"]] }],
    make: (v) => overCells(x, (t) => { t = t.replace(/^'/, ""); if (!v.sep) return raw([...t].reverse().join("")); const p = t.split(v.sep).map((s) => s.trim()); return p.length < 2 ? null : raw(p.reverse().join(v.sep === "," || v.sep === ";" ? v.sep + " " : v.sep)); }),
  }),
  "fix-dates": (x) => ({
    fields: [{ name: "first", label: "In 03/04/2026, the day is", value: /^en-US/.test(navigator.language) ? "m" : "d", options: [["d", "3 (3 April)"], ["m", "4 (March 4)"]] }],
    make(v) { const list = []; let odd = 0; eachCell(area(x), (a) => { const c = x.cells[a]; if (!c || c.v === "" || c.v.startsWith("=")) return; const t = c.v.replace(/^'/, ""); if (/^-?[\d.,]+$/.test(t)) return; const d = M.readDate(t, v.first === "d"); if (d != null) { list.push({ a, v: String(d), s: { ...c.s, fmt: "date" } }); if (/^(\d{1,2})[-\/. ](\d{1,2})[-\/. ]/.test(t)) { const [, p, q] = /^(\d{1,2})\D(\d{1,2})/.exec(t); if (+p <= 12 && +q <= 12 && p !== q) odd++; } } }); need(list.length, "No written-out dates found here."); return { ...toCells(x, list), view: [big(`${plural(list.length, "date")} will become real dates you can sort.`), odd ? line(`${odd} could be read either way, so check the choice above.`) : null, grid([["Cell", "Now", "After"], ...list.map((e) => [e.a, x.cells[e.a].v.replace(/^'/, ""), M.showDate(+e.v)])], { max: 8 })] }; },
  }),
  units: (x) => ({
    fields: [{ name: "u", label: "Convert", options: Object.entries(UNITS).map(([k, u]) => [k, u[0]]) }, { name: "d", label: "Decimal places", type: "number", value: 2 }],
    make(v) { const f = UNITS[v.u][1], d = Math.min(10, Math.max(0, v.d ?? 2)); return overCells(x, (t, a) => { const n = x.value(a); return NUM(n) ? String(+(typeof f === "function" ? f(n) : n * f).toFixed(d)) : null; }); },
  }),
  operate: (x) => ({
    fields: [{ name: "op", label: "Do this", options: [["*", "Multiply by"], ["+", "Add"], ["-", "Take away"], ["/", "Divide by"], ["^", "Raise to the power"], ["round", "Round to this many places"], ["near", "Round to the nearest"], ["abs", "Drop the minus sign"], ["neg", "Flip the sign"]] }, { name: "n", label: "Number", type: "number", value: 2 }],
    make(v) { const n = v.n ?? 0; need(!(v.op === "/" && !n) && !(v.op === "near" && !n), "That cannot be 0."); const F = { "*": (a) => a * n, "+": (a) => a + n, "-": (a) => a - n, "/": (a) => a / n, "^": (a) => a ** n, round: (a) => +a.toFixed(Math.min(10, Math.max(0, n))), near: (a) => Math.round(a / n) * n, abs: Math.abs, neg: (a) => -a }; return overCells(x, (t, a) => { const q = x.value(a); if (!NUM(q)) return null; const r = F[v.op](q); return Number.isFinite(r) ? String(+r.toPrecision(12)) : null; }); },
  }),
  "wrap-errors": (x) => ({
    fields: [{ name: "show", label: "Show this instead", value: "", hint: "leave empty for a blank" }, { name: "only", label: "Only where there is an error now", type: "check", value: false }],
    make: (v) => overCells(x, (t, a) => { if (!t.startsWith("=") || /^=IFERROR\(/i.test(t) || (v.only && !x.value(a)?.code)) return null; const s = v.show.trim(); return `=IFERROR(${t.slice(1)},${s !== "" && Number.isFinite(+s) ? s : `"${v.show.replace(/"/g, "”")}"`})`; }, { formulas: true, what: "formula" }),
  }),
  "convert-refs": (x) => ({
    fields: [{ name: "to", label: "Make references", options: [["cr", "Locked both ways ($A$1)"], ["c", "Locked to the column ($A1)"], ["r", "Locked to the row (A$1)"], ["", "Free to move (A1)"]] }],
    make: (v) => overCells(x, (t) => (t.startsWith("=") ? t.replace(/"[^"]*"|'[^']*'!|(?<![A-Za-z0-9_$.])\$?([A-Za-z]{1,3})\$?(\d+)(?![\d(A-Za-z_])/g, (m, c, r) => (c ? (v.to.includes("c") ? "$" : "") + c.toUpperCase() + (v.to.includes("r") ? "$" : "") + r : m)) : null), { formulas: true, what: "formula" }),
  }),
  "shade-groups": onTable((T, x) => ({
    fields: [col(T, "c", "A new stripe when this changes", guess(T, /type|region|group|category|date|customer/i)), { name: "bg", label: "Colour", type: "color", value: "#dbeafe" }],
    make(v) { let on = true, n = 1; const list = T.rows.flatMap((r, i) => { if (i && key(r[+v.c]) !== key(T.rows[i - 1][+v.c])) { on = !on; n++; } return T.cols.map((c) => { const a = T.at(i, c.i), q = x.cells[a], s = { ...q?.s }; if (on) { s.bg = v.bg; s.color = "#1f2328"; } else delete s.bg; return { a, v: q?.v ?? "", s }; }); }); return toCells(x, list, { say: `${plural(n, "group")}, in stripes.`, ok: "Shade them" }); },
  })),
  "colour-sum": (x) => ({ make() { const g = area(x), by = new Map(); eachCell(g, (a) => { const c = x.cells[a]; if (!c || c.v === "") return; const k = c.s?.bg || "none", q = by.get(k) || by.set(k, { n: 0, sum: 0, nums: 0 }).get(k), v = x.value(a); q.n++; if (NUM(v)) { q.sum += v; q.nums++; } }); need([...by.keys()].some((k) => k !== "none"), "None of these cells has a fill colour."); return toSheet(x, "By colour", [["Colour", "Cells", "Total", "Average"], ...[...by].map(([k, q]) => [k === "none" ? "No colour" : { v: k, s: { bg: k, color: k } }, q.n, q.sum, q.nums ? q.sum / q.nums : null])], { note: `From ${where(g)}.` }); } }),

  /* create */
  "random-data": (x) => { const g = x.range(); return {
    fields: [{ name: "kind", label: "Fill with", options: [["int", "Whole numbers"], ["dec", "Decimals"], ["bell", "Numbers in a bell curve"], ["date", "Dates"], ["name", "Names"], ["id", "IDs"], ["pass", "Passwords"], ["yes", "Yes or No"], ["list", "From my own list"]] }, { name: "lo", label: "From (number or date)", value: "1" }, { name: "hi", label: "To", value: "100" }, { name: "n", label: "How many", type: "number", value: many(g) ? (g.r2 - g.r1 + 1) : 20 }, { name: "list", label: "My list, separated by commas", value: "Red, Green, Blue" }],
    make(v) {
      const num = (s, d) => M.readDate(s) ?? (Number.isFinite(parseFloat(s)) ? parseFloat(s) : d), isDate = v.kind === "date", lo = num(v.lo, 1), hi = num(v.hi, 100), base = Math.floor(Date.now() / 864e5) + 25569, [a, b] = isDate && hi < 1000 ? [base - 365, base] : lo <= hi ? [lo, hi] : [hi, lo], n = Math.min(1900, Math.max(1, Math.floor(v.n || 1))), own = v.list.split(",").map((s) => s.trim()).filter(Boolean), letters = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*-_";
      need(v.kind !== "list" || own.length, "Type a list to choose from.");
      const one = { int: () => String(Math.floor(a + chance() * (Math.floor(b) - Math.ceil(a) + 1))), dec: () => String(+(a + chance() * (b - a)).toFixed(2)), bell: () => String(+((a + b) / 2 + Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(2 * Math.PI * chance()) * ((b - a) / 6)).toFixed(2)), date: () => String(Math.floor(a + chance() * (b - a + 1))), name: () => `${pickOne(FIRST)} ${pickOne(LAST)}`, id: () => crypto.randomUUID().slice(0, 8).toUpperCase(), pass: () => [...pool(16)].map((r) => letters[r % letters.length]).join(""), yes: () => pickOne(["Yes", "No"]), list: () => pickOne(own) }[v.kind];
      const at = x.range(), list = [];
      for (let r = 0; r < n; r++) for (let c = at.c1; c <= at.c2; c++) { const t = one(); list.push({ a: addr(c, at.r1 + r), v: ["id", "pass", "list", "name"].includes(v.kind) ? raw(t) : t, s: isDate ? { fmt: "date" } : undefined }); }
      const over = list.filter((e) => x.cells[e.a]?.v).length, out = toCells(x, list, { ok: `Fill ${plural(list.length, "cell")}` });
      return { ...out, view: [big(`${plural(list.length, "cell")} from ${list[0].a} down.`), over ? line(`${plural(over, "cell")} already had something in and will be replaced.`) : null, grid([["Cell", "New"], ...list.map((e) => [e.a, isDate ? M.showDate(+e.v) : e.v.replace(/^'/, "")])], { max: 6 })] };
    },
  }; },
  shuffle: onTable((T, x) => ({
    fields: [{ name: "what", label: "Do this", options: [["all", "Shuffle every row"], ["some", "Pick some rows at random"], ["teams", "Put rows into random teams"]] }, { name: "n", label: "How many rows, or teams", type: "number", value: Math.min(5, T.rows.length) }],
    make(v) { const n = Math.min(T.rows.length, Math.max(1, Math.floor(v.n || 1))), order = shuffled(T.rows.map((_, i) => i)); if (v.what === "teams") return toSheet(x, "Teams", [["Team", ...T.headings()], ...order.map((i, k) => [(k % n) + 1, ...keep(T, i)]).sort((a, b) => a[0] - b[0])]); return toSheet(x, v.what === "all" ? "Shuffled" : "Sample", [T.headings(), ...(v.what === "all" ? order : order.slice(0, n)).map((i) => keep(T, i))]); },
  })),
  "make-up-number": onTable((T, x) => ({
    fields: [col(T, "c", "Amounts are in", guess(T, /amount|total|price|value|invoice/i, "num")), { name: "total", label: "They should add up to", type: "number", value: "" }],
    make(v) {
      need(v.total != null, "Type the total you are looking for.");
      const at = T.rows.map((r, i) => [r[+v.c], i]).filter(([n]) => NUM(n)), { found, gaveUp } = M.makeUp(at.map((p) => p[0]), v.total);
      need(found.length, gaveUp ? "Nothing found in the time allowed. Try with fewer rows selected." : "No set of these adds up to exactly that.");
      const rows = [["Answer", ...T.headings()], ...found.flatMap((f, k) => f.map((j) => [k + 1, ...keep(T, at[j][1])]))];
      return toSheet(x, "Adds up", rows, { say: found.length === 1 && !gaveUp ? `One answer: ${plural(found[0].length, "amount")}.` : `${found.length === 5 ? "At least 5" : found.length} possible answers.`, note: found.length > 1 ? "More than one set fits, so check which one is real." : null });
    },
  })),
  "sheet-index": (x) => ({ make: () => toSheet(x, "Contents", [["Sheet", "Filled cells", "Formulas", "First heading"], ...x.book.sheets.map((s, i) => { const k = Object.keys(s.cells).filter((a) => s.cells[a].v !== ""); return [s.name, k.length, k.filter((a) => s.cells[a].v.startsWith("=")).length, text(x.valueAt(i, k.find((a) => a === "A1") || k[0] || "A1"))]; })]) }),
  "sort-sheets": (x) => ({
    fields: [{ name: "way", label: "Order", options: [["az", "A to Z"], ["za", "Z to A"]] }],
    make(v) { const order = [...x.book.sheets].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })); if (v.way === "za") order.reverse(); need(order.some((s, i) => s !== x.book.sheets[i]), "The tabs are already in that order."); return { view: [grid([["Now", "After"], ...order.map((s, i) => [x.book.sheets[i].name, s.name])], { max: 30 })], ok: "Sort the tabs", apply() { const here = x.book.sheets[x.s]; x.book.sheets.splice(0, x.book.sheets.length, ...order); x.show(order.indexOf(here)); } }; },
  }),
  "make-sheets": onTable((T, x) => ({
    fields: [col(T, "c", "A sheet for each", guess(T, /name|month|team|region/i, "text")), { name: "copy", label: "Start each one as", value: "", options: [["", "An empty sheet"], ...x.book.sheets.map((s, i) => [String(i), `A copy of ${s.name}`])] }],
    make(v) { const names = [...new Set(T.rows.map((r) => text(r[+v.c]).trim()).filter(Boolean))]; need(names.length && names.length <= 60, names.length ? "That is more than 60 sheets. Select fewer names." : "That column is empty."); return { view: [big(plural(names.length, "new sheet") + "."), line(names.slice(0, 30).join(", ") + (names.length > 30 ? "…" : ""))], ok: `Make ${plural(names.length, "sheet")}`, apply() { const from = v.copy === "" ? null : structuredClone(x.book.sheets[v.copy]), at = x.book.sheets.length; for (const n of names) { x.newSheet(n, [[]], { plain: true }); const s = x.book.sheets.at(-1); if (from) Object.assign(s, structuredClone({ ...from, name: s.name })); } x.show(at); } }; },
  })),

  /* check a model */
  autocolour: (x) => ({ fields: [{ name: "all", label: "Do every sheet", type: "check", value: false }], make(v) {
    const which = v.all ? x.book.sheets : [x.book.sheets[x.s]], n = { "Typed numbers": [0, "#1d4ed8"], Formulas: [0, "#111827"], "Links to other sheets": [0, "#15803d"] }, list = [];
    for (const s of which) for (const a of Object.keys(s.cells)) { const c = s.cells[a], f = c.v.startsWith("="), k = f ? (c.v.replace(/"[^"]*"/g, "").includes("!") ? "Links to other sheets" : "Formulas") : c.v !== "" && /^-?[$£€]?[\d.,]+%?$/.test(c.v) ? "Typed numbers" : null; if (k) { n[k][0]++; list.push([c, n[k][1]]); } }
    need(list.length, "There are no numbers or formulas here.");
    return { view: [grid([["Kind", "Cells", "Colour"], ...Object.entries(n).map(([k, [c, h]]) => [k, c, h === "#1d4ed8" ? "Blue" : h === "#15803d" ? "Green" : "Black"])]), line("This is the colour code finance teams use, so anyone can see what is safe to change.")], ok: `Colour ${plural(list.length, "cell")}`, apply() { for (const [c, h] of list) c.s = { ...c.s, color: h }; x.commit(); x.build(); } };
  } }),
  "model-check": (x) => ({ make() {
    const rows = [["Sheet", "Cell", "What is wrong", "What it holds"]], add = (s, a, w, t) => rows.push([s.name, a, w, t]);
    x.book.sheets.forEach((s, i) => { const shape = shapes(s.cells); for (const a of Object.keys(s.cells)) { const c = s.cells[a], v = x.valueAt(i, a), [, L, R] = /([A-Z]+)(\d+)/.exec(a), up = shape[L + (+R - 1)], down = shape[L + (+R + 1)];
      if (v?.code) add(s, a, `Shows ${v.code}`, c.v);
      else if (/^'-?[\d.,]+$/.test(c.v)) add(s, a, "A number stored as text, so sums will skip it", c.v.slice(1));
      else if (up && up === down && !c.v.startsWith("=") && c.v !== "" && NUM(v)) add(s, a, "A typed number in the middle of a column of formulas", c.v);
      else if (up && up === down && shape[a] && shape[a] !== up) add(s, a, "A formula unlike the ones above and below it", c.v);
      if (c.v.startsWith("=")) { let t = []; try { t = tokenize(c.v.slice(1)); } catch { /* shown as an error above */ } if (/[*+\-\/]\s*\d*\.?\d{2,}|\d{2,}\.?\d*\s*[*+\-\/]/.test(c.v.replace(/"[^"]*"|\$?[A-Z]{1,3}\$?\d+/g, "x")) && t.length) add(s, a, "A number typed inside a formula", c.v); const m = /(?:SUM|AVERAGE)\(\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)\)/i.exec(c.v); if (m && m[1] === m[3] && m[1].toUpperCase() === L && +m[4] < +R - 1 && NUM(x.valueAt(i, L + (+R - 1)))) add(s, a, "The total stops short of the row above it", c.v); } } });
    if (rows.length === 1) return { view: [big("No mistakes found."), line("Checked for errors, typed-over formulas, odd formulas, numbers stored as text, buried numbers and short totals.")] };
    return toSheet(x, "Checks", rows, { say: `${plural(rows.length - 1, "thing")} to look at.`, note: "Some may be on purpose." });
  } }),
  "formula-map": (x) => ({ make() {
    const shape = shapes(x.cells), ids = new Map(), cells = Object.keys(shape), tint = ["#bfdbfe", "#bbf7d0", "#fde68a", "#fbcfe8", "#ddd6fe", "#fed7aa", "#a5f3fc", "#e9d5ff"];
    need(cells.length, "There are no formulas on this sheet.");
    for (const a of cells) if (!ids.has(shape[a])) ids.set(shape[a], { n: ids.size, cells: [] });
    for (const a of cells) ids.get(shape[a]).cells.push(a);
    const alone = [...ids.values()].filter((q) => q.cells.length === 1).length, rows = [["Pattern", "Example", "Cells", "Where"], ...[...ids.values()].map((q) => [fill(`Pattern ${q.n + 1}`, tint[q.n % tint.length]), "'" + x.cells[q.cells[0]].v, q.cells.length, q.cells.slice(0, 12).join(", ") + (q.cells.length > 12 ? "…" : "")])].map((r, i) => (i ? [r[0], { v: r[1] }, r[2], r[3]] : r));
    return { view: [big(`${plural(cells.length, "formula")} in ${plural(ids.size, "pattern")}.`), alone ? line(`${plural(alone, "formula")} ${alone === 1 ? "matches" : "match"} no other. Those are the ones to check.`) : null, look(rows)], ok: "Colour the formulas by pattern", apply() { for (const a of cells) x.cells[a].s = { ...x.cells[a].s, bg: tint[ids.get(shape[a]).n % tint.length], color: "#1f2328" }; x.commit(); x.build(); } };
  } }),
};
// a formula written relative to its own cell, so copies of the same formula look alike
function shapes(cells) {
  const out = {};
  for (const [a, c] of Object.entries(cells)) if (c.v.startsWith("=")) { const [, L, R] = /([A-Z]+)(\d+)/.exec(a), C = [...L].reduce((t, k) => t * 26 + k.charCodeAt(0) - 64, 0); out[a] = c.v.replace(/"[^"]*"|(?<![A-Za-z0-9_$.])(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![\d(A-Za-z_])/g, (m, lc, l, lr, r) => (l ? `[${lc ? "$" + l.toUpperCase() : [...l.toUpperCase()].reduce((t, k) => t * 26 + k.charCodeAt(0) - 64, 0) - C},${lr ? "$" + r : r - R}]` : m)).toUpperCase(); }
  return out;
}
