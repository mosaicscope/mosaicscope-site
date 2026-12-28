// The sheet's brain: reads a formula, works it out, and says plainly when it can't. No page, no storage, so it can be tested on its own.
export const colName = (n) => { let s = ""; for (n++; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
export const colNum = (s) => [...s.toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;
export const addr = (r, c) => colName(c) + (r + 1);
export const place = (a) => { const m = /^\$?([A-Z]{1,3})\$?(\d+)$/i.exec(a); return m && [m[2] - 1, colNum(m[1])]; };
export class Oops { constructor(code) { this.code = code; } toString() { return this.code; } }
const VALUE = new Oops("#VALUE!"), DIV = new Oops("#DIV/0!"), REF = new Oops("#REF!"), NA = new Oops("#N/A"), NUM = new Oops("#NUM!"), NAME = new Oops("#NAME?");
export const WHY = { "#VALUE!": "This needs a number but found words.", "#DIV/0!": "This divides by zero or an empty cell.", "#REF!": "This points at a cell that no longer exists.", "#N/A": "Nothing matched what you looked for.", "#NUM!": "There's no sensible number for this.", "#NAME?": "I don't know that name. Check the spelling.", "#LOOP!": "This cell depends on itself.", "#ERROR!": "I can't read this formula. Check the brackets and commas." };

const TOKEN = /\s*(?:("(?:[^"]|"")*")|((?:'[^']+'|[A-Za-z_][\w.]*)!)?(\$?[A-Za-z]{1,3}\$?\d+)(?::(\$?[A-Za-z]{1,3}\$?\d+))?(?![\w(])|((?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|([A-Za-z_][\w.]*)|(<=|>=|<>|[-+*/^&=<>(),%:]))/y;
function tokens(src) {
  const out = []; TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < src.length) {
    if (!src.slice(TOKEN.lastIndex).trim()) break;
    const m = TOKEN.exec(src); if (!m) throw new Oops("#ERROR!");
    if (m[1] !== undefined) out.push({ t: "text", v: m[1].slice(1, -1).replace(/""/g, '"') });
    else if (m[3]) out.push({ t: "ref", sheet: m[2] ? m[2].slice(0, -1).replace(/^'|'$/g, "") : null, a: m[3], b: m[4] });
    else if (m[5] !== undefined) out.push({ t: "num", v: Number(m[5]) });
    else if (m[6]) out.push({ t: "name", v: m[6].toUpperCase() }); else out.push({ t: m[7] });
  }
  return out;
}
const POWER = { "=": 1, "<>": 1, "<": 1, ">": 1, "<=": 1, ">=": 1, "&": 2, "+": 3, "-": 3, "*": 4, "/": 4, "^": 6 };
export function parse(src) {
  const ts = tokens(src); let i = 0; const need = (t) => { if (ts[i++]?.t !== t) throw new Oops("#ERROR!"); };
  const atom = () => {
    const k = ts[i++]; if (!k) throw new Oops("#ERROR!"); let node;
    if (k.t === "-" || k.t === "+") return { op: "neg", s: k.t === "-" ? -1 : 1, a: expr(6) };
    if (k.t === "num" || k.t === "text") node = { op: "is", v: k.v }; else if (k.t === "ref") node = { op: "ref", ...k };
    else if (k.t === "(") { node = expr(0); need(")"); }
    else if (k.t === "name") {
      if (ts[i]?.t === "(") { i++; const args = []; if (ts[i]?.t !== ")") for (;;) { args.push(ts[i]?.t === "," || ts[i]?.t === ")" ? { op: "is", v: null } : expr(0)); if (ts[i]?.t !== ",") break; i++; } need(")"); node = { op: "call", f: k.v, args }; }
      else if (k.v === "TRUE" || k.v === "FALSE") node = { op: "is", v: k.v === "TRUE" }; else throw NAME;
    } else throw new Oops("#ERROR!");
    while (ts[i]?.t === "%") { i++; node = { op: "pct", a: node }; }
    return node;
  };
  const expr = (min) => { let a = atom(); while (ts[i] && POWER[ts[i].t] > min) { const o = ts[i++].t; a = { op: o, a, b: expr(POWER[o]) }; } return a; };
  const tree = expr(0); if (i < ts.length) throw new Oops("#ERROR!"); return tree;
}

// values
const flat = (args) => args.flatMap((a) => (Array.isArray(a) ? a.flat() : [a]));
const num = (v) => { if (v instanceof Oops) throw v; if (v === null || v === "" || v === undefined) return 0; if (typeof v === "boolean") return v ? 1 : 0; if (typeof v === "number") return v; const n = toNumber(v); if (n === null) throw VALUE; return n; };
const text = (v) => { if (v instanceof Oops) throw v; return v === null || v === undefined ? "" : typeof v === "boolean" ? (v ? "TRUE" : "FALSE") : typeof v === "number" ? String(Number(v.toPrecision(15))) : String(v); };
const one = (v) => (Array.isArray(v) ? v[0]?.[0] ?? null : v), truth = (v) => { v = one(v); if (v instanceof Oops) throw v; if (typeof v === "string") { if (/^true$/i.test(v)) return true; if (/^false$/i.test(v)) return false; throw VALUE; } return !!v; };
/** Only real numbers count when adding up a range, the way every spreadsheet does it. */
const nums = (args) => args.flatMap((a) => { if (Array.isArray(a)) return a.flat().filter((v) => { if (v instanceof Oops) throw v; return typeof v === "number"; }); return a === null ? [] : [num(a)]; });
const DAY = 864e5, ZERO = Date.UTC(1899, 11, 30);
export const toSerial = (y, m, d) => Math.round((Date.UTC(y, m, d) - ZERO) / DAY), fromSerial = (n) => new Date(ZERO + Math.round(n * DAY));
const nowSerial = (d = new Date()) => (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()) - ZERO) / DAY;
/** "1,200", "£5.50", "12%", "2026-03-01" → a number, or null when it's just words. */
export function toNumber(s) {
  const t = String(s).trim(); if (!t) return null;
  const m = /^([-+]?)([£$€¥]?)(\d{1,3}(?:,\d{3})+|\d+)?(\.\d+)?([eE][-+]?\d+)?(%?)$/.exec(t); if (m && (m[3] || m[4])) return Number(m[1] + (m[3] || "0").replace(/,/g, "") + (m[4] || "") + (m[5] || "")) / (m[6] ? 100 : 1);
  const d = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t); if (d && d[2] >= 1 && d[2] <= 12 && d[3] >= 1 && d[3] <= 31) return toSerial(+d[1], d[2] - 1, +d[3]);
  return null;
}
const same = (a, b) => { if (typeof a === "string" || typeof b === "string") return text(a).toLowerCase() === text(b).toLowerCase(); return num(a) === num(b); };
const order = (a, b) => { const k = (v) => (typeof v === "boolean" ? 2 : typeof v === "string" ? 1 : 0); if (a === null) a = typeof b === "string" ? "" : 0; if (b === null) b = typeof a === "string" ? "" : 0; return k(a) - k(b) || (typeof a === "string" ? a.toLowerCase().localeCompare(b.toLowerCase()) : a - b); };
/** ">5", "<>done", "app*" → a test. */
function rule(c) {
  c = one(c); if (typeof c !== "string") return (v) => v !== null && same(v, c);
  const [, op, rest] = /^(<=|>=|<>|<|>|=)?([\s\S]*)$/.exec(c), n = toNumber(rest);
  if (op && op !== "=" && op !== "<>") return (v) => (n !== null ? typeof v === "number" && (op === "<" ? v < n : op === ">" ? v > n : op === "<=" ? v <= n : v >= n) : typeof v === "string" && (op[0] === "<" ? order(v, rest) < (op[1] ? 1 : 0) : order(v, rest) > (op[1] ? -1 : 0)));
  const re = new RegExp(`^${rest.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[\\s\\S]*").replace(/\?/g, "[\\s\\S]")}$`, "i"), hit = (v) => (n !== null && typeof v === "number" ? v === n : re.test(v instanceof Oops ? v.code : text(v)));
  return op === "<>" ? (v) => !hit(v) : hit;
}
const pairs = (args) => { const out = []; for (let i = 0; i < args.length; i += 2) out.push([flat([args[i]]), rule(args[i + 1])]); return (i) => out.every(([list, ok]) => ok(list[i] ?? null)); };
const mean = (l) => { if (!l.length) throw DIV; return l.reduce((a, b) => a + b, 0) / l.length; }, spread = (l, less) => { if (l.length <= less) throw DIV; const m = mean(l); return l.reduce((a, b) => a + (b - m) ** 2, 0) / (l.length - less); };
const quant = (l, p) => { if (!l.length || p < 0 || p > 1) throw NUM; const s = [...l].sort((a, b) => a - b), x = p * (s.length - 1), i = Math.floor(x); return s[i] + (x - i) * ((s[i + 1] ?? s[i]) - s[i]); };
const round = (n, d, how) => { const k = 10 ** Math.trunc(d); return (Math.sign(n) * how(Number((Math.abs(n) * k).toPrecision(15)))) / k; };
const day = (v) => fromSerial(num(one(v))), shift = (v, m, end) => { const d = day(v), last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + m + 1, 0)); return toSerial(last.getUTCFullYear(), last.getUTCMonth(), end ? last.getUTCDate() : Math.min(d.getUTCDate(), last.getUTCDate())); };
const pay = (r, n, pv, fv = 0, type = 0) => (r ? -(r * (pv * (1 + r) ** n + fv)) / ((1 + r * type) * ((1 + r) ** n - 1)) : -(pv + fv) / n);
const seek = (list, want, mode) => { if (mode === 0) { const ok = rule(typeof want === "string" ? `=${want}` : want); return list.findIndex(ok); } let at = -1; for (let i = 0; i < list.length; i++) { if (list[i] === null) continue; const o = order(list[i], want); if (mode > 0 ? o <= 0 : o >= 0) at = i; else break; } return at; };
const math = (f) => (a) => { const v = f(num(one(a))); if (!Number.isFinite(v)) throw NUM; return v; };
const get = (rows, r, c) => { if (!rows[r] || rows[r][c] === undefined) throw REF; return rows[r][c]; };
const table = (v) => (Array.isArray(v) ? v : [[v]]);

export const FUNCTIONS = {
  SUM: (...a) => nums(a).reduce((x, y) => x + y, 0), AVERAGE: (...a) => mean(nums(a)), MIN: (...a) => { const l = nums(a); return l.length ? l.reduce((x, y) => Math.min(x, y)) : 0; }, MAX: (...a) => { const l = nums(a); return l.length ? l.reduce((x, y) => Math.max(x, y)) : 0; },
  COUNT: (...a) => flat(a).filter((v) => typeof v === "number").length, COUNTA: (...a) => flat(a).filter((v) => v !== null && v !== "").length, COUNTBLANK: (...a) => flat(a).filter((v) => v === null || v === "").length, PRODUCT: (...a) => nums(a).reduce((x, y) => x * y, 1),
  MEDIAN: (...a) => quant(nums(a), 0.5), MODE: (...a) => { const n = new Map(); for (const v of nums(a)) n.set(v, (n.get(v) || 0) + 1); const top = [...n].sort((x, y) => y[1] - x[1])[0]; if (!top || top[1] < 2) throw NA; return top[0]; }, STDEV: (...a) => Math.sqrt(spread(nums(a), 1)), STDEVP: (...a) => Math.sqrt(spread(nums(a), 0)), VAR: (...a) => spread(nums(a), 1), PERCENTILE: (a, p) => quant(nums([a]), num(one(p))), QUARTILE: (a, q) => quant(nums([a]), num(one(q)) / 4),
  LARGE: (a, k) => { const v = nums([a]).sort((x, y) => y - x)[num(one(k)) - 1]; if (v === undefined) throw NUM; return v; }, SMALL: (a, k) => { const v = nums([a]).sort((x, y) => x - y)[num(one(k)) - 1]; if (v === undefined) throw NUM; return v; }, RANK: (v, a, up) => { const l = nums([a]), n = num(one(v)); if (!l.includes(n)) throw NA; return 1 + l.filter((x) => (up && num(one(up)) ? x < n : x > n)).length; },
  SUMIF: (r, c, s) => { const ok = rule(c), from = flat([s ?? r]); return flat([r]).reduce((t, v, i) => t + (ok(v) && typeof from[i] === "number" ? from[i] : 0), 0); }, COUNTIF: (r, c) => flat([r]).filter(rule(c)).length, AVERAGEIF: (r, c, s) => { const ok = rule(c), from = flat([s ?? r]); return mean(from.filter((v, i) => typeof v === "number" && ok(flat([r])[i]))); },
  SUMIFS: (s, ...p) => { const ok = pairs(p); return flat([s]).reduce((t, v, i) => t + (typeof v === "number" && ok(i) ? v : 0), 0); }, COUNTIFS: (...p) => { const ok = pairs(p); return flat([p[0]]).filter((_, i) => ok(i)).length; }, AVERAGEIFS: (s, ...p) => { const ok = pairs(p); return mean(flat([s]).filter((v, i) => typeof v === "number" && ok(i))); }, SUMPRODUCT: (...a) => { const l = a.map((x) => flat([x])); if (l.some((x) => x.length !== l[0].length)) throw VALUE; return l[0].reduce((t, _, i) => t + l.reduce((p, x) => p * (typeof x[i] === "number" ? x[i] : 0), 1), 0); },
  ROUND: (n, d = 0) => round(num(one(n)), num(one(d)), Math.round), ROUNDUP: (n, d = 0) => round(num(one(n)), num(one(d)), Math.ceil), ROUNDDOWN: (n, d = 0) => round(num(one(n)), num(one(d)), Math.floor), INT: math(Math.floor), TRUNC: math(Math.trunc), ABS: math(Math.abs), SIGN: math(Math.sign), SQRT: math(Math.sqrt), EXP: math(Math.exp), LN: math(Math.log), LOG10: math(Math.log10), LOG: (n, b = 10) => math((x) => Math.log(x) / Math.log(num(one(b))))(n), SIN: math(Math.sin), COS: math(Math.cos), TAN: math(Math.tan), ASIN: math(Math.asin), ACOS: math(Math.acos), ATAN: math(Math.atan), RADIANS: math((x) => (x * Math.PI) / 180), DEGREES: math((x) => (x * 180) / Math.PI), PI: () => Math.PI,
  POWER: (a, b) => math((x) => x ** num(one(b)))(a), MOD: (a, b) => { const x = num(one(a)), y = num(one(b)); if (!y) throw DIV; return x - y * Math.floor(x / y); }, CEILING: (a, b = 1) => { const k = num(one(b)); return k ? Math.ceil(num(one(a)) / k) * k : 0; }, FLOOR: (a, b = 1) => { const k = num(one(b)); if (!k) throw DIV; return Math.floor(num(one(a)) / k) * k; }, RAND: () => Math.random(), RANDBETWEEN: (a, b) => { const x = Math.ceil(num(one(a))); return x + Math.floor(Math.random() * (Math.floor(num(one(b))) - x + 1)); }, FACT: math((x) => { if (x < 0 || x > 170) return NaN; let r = 1; for (let i = 2; i <= x; i++) r *= i; return r; }),
  AND: (...a) => flat(a).filter((v) => v !== null).every(truth), OR: (...a) => flat(a).filter((v) => v !== null).some(truth), NOT: (a) => !truth(a), XOR: (...a) => flat(a).filter(truth).length % 2 === 1, NA: () => { throw NA; }, ISBLANK: (a) => one(a) === null, ISNUMBER: (a) => typeof one(a) === "number", ISTEXT: (a) => typeof one(a) === "string",
  LEN: (a) => text(one(a)).length, UPPER: (a) => text(one(a)).toUpperCase(), LOWER: (a) => text(one(a)).toLowerCase(), PROPER: (a) => text(one(a)).toLowerCase().replace(/(^|[^\p{L}'’])(\p{L})/gu, (_, x, y) => x + y.toUpperCase()), TRIM: (a) => text(one(a)).trim().replace(/ +/g, " "), LEFT: (a, n = 1) => text(one(a)).slice(0, num(one(n))), RIGHT: (a, n = 1) => { const k = num(one(n)); return k ? text(one(a)).slice(-k) : ""; }, MID: (a, s, n) => text(one(a)).substr(num(one(s)) - 1, num(one(n))), CONCAT: (...a) => flat(a).map(text).join(""), CONCATENATE: (...a) => flat(a).map(text).join(""), TEXTJOIN: (d, skip, ...a) => flat(a).map(text).filter((s) => s || !truth(skip)).join(text(one(d))),
  REPT: (a, n) => text(one(a)).repeat(Math.min(5000, Math.max(0, num(one(n))))), FIND: (a, b, s = 1) => { const i = text(one(b)).indexOf(text(one(a)), num(one(s)) - 1); if (i < 0) throw VALUE; return i + 1; }, SEARCH: (a, b, s = 1) => { const i = text(one(b)).toLowerCase().indexOf(text(one(a)).toLowerCase(), num(one(s)) - 1); if (i < 0) throw VALUE; return i + 1; }, SUBSTITUTE: (a, x, y) => (text(one(x)) ? text(one(a)).split(text(one(x))).join(text(one(y))) : text(one(a))), VALUE: (a) => num(one(a)), TEXT: (a, f) => show(num(one(a)), text(one(f))), EXACT: (a, b) => text(one(a)) === text(one(b)), CHAR: (n) => String.fromCharCode(num(one(n))), CODE: (a) => text(one(a)).charCodeAt(0),
  TODAY: () => Math.floor(nowSerial()), NOW: () => nowSerial(), DATE: (y, m, d) => toSerial(num(one(y)), num(one(m)) - 1, num(one(d))), YEAR: (d) => day(d).getUTCFullYear(), MONTH: (d) => day(d).getUTCMonth() + 1, DAY: (d) => day(d).getUTCDate(), HOUR: (d) => day(d).getUTCHours(), MINUTE: (d) => day(d).getUTCMinutes(), WEEKDAY: (d, t = 1) => { const w = day(d).getUTCDay(); return num(one(t)) === 2 ? w || 7 : w + 1; }, EDATE: (d, m) => shift(d, num(one(m))), EOMONTH: (d, m) => shift(d, num(one(m)), true), DAYS: (a, b) => num(one(a)) - num(one(b)), NETWORKDAYS: (a, b) => { let n = 0; const x = Math.floor(num(one(a))), y = Math.floor(num(one(b))); if (Math.abs(y - x) > 40000) throw NUM; for (let i = Math.min(x, y); i <= Math.max(x, y); i++) { const w = fromSerial(i).getUTCDay(); if (w && w < 6) n++; } return y < x ? -n : n; }, DATEDIF: (a, b, u) => { const x = day(a), y = day(b), k = text(one(u)).toUpperCase(); if (y < x) throw NUM; if (k === "D") return Math.floor((y - x) / DAY); const m = (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + y.getUTCMonth() - x.getUTCMonth() - (y.getUTCDate() < x.getUTCDate() ? 1 : 0); return k === "Y" ? Math.floor(m / 12) : m; },
  VLOOKUP: (w, t, c, near = true) => { const rows = table(t), i = seek(rows.map((r) => r[0]), one(w), truth(near) ? 1 : 0); if (i < 0) throw NA; return get(rows, i, num(one(c)) - 1); }, HLOOKUP: (w, t, r, near = true) => { const rows = table(t), i = seek(rows[0], one(w), truth(near) ? 1 : 0); if (i < 0) throw NA; return get(rows, num(one(r)) - 1, i); }, XLOOKUP: (w, l, r, none) => { const i = seek(flat([l]), one(w), 0); if (i < 0) { if (none === undefined) throw NA; return one(none); } return flat([r])[i] ?? null; }, MATCH: (w, l, m = 1) => { const i = seek(flat([l]), one(w), num(one(m))); if (i < 0) throw NA; return i + 1; }, INDEX: (t, r, c) => { const rows = table(t), a = num(one(r)), b = c === undefined ? null : num(one(c)); return b === null ? (rows.length === 1 ? get(rows, 0, a - 1) : get(rows, a - 1, 0)) : get(rows, a - 1, b - 1); }, ROWS: (t) => table(t).length, COLUMNS: (t) => table(t)[0].length, UNIQUECOUNT: (...a) => new Set(flat(a).filter((v) => v !== null && v !== "").map((v) => text(v).toLowerCase())).size,
  PMT: (r, n, pv, fv = 0, t = 0) => pay(...[r, n, pv, fv, t].map((x) => num(one(x)))), FV: (r, n, p, pv = 0) => { const [a, b, c, d] = [r, n, p, pv].map((x) => num(one(x))); return a ? -(d * (1 + a) ** b + (c * ((1 + a) ** b - 1)) / a) : -(d + c * b); }, PV: (r, n, p, fv = 0) => { const [a, b, c, d] = [r, n, p, fv].map((x) => num(one(x))); return a ? -(d + (c * ((1 + a) ** b - 1)) / a) / (1 + a) ** b : -(d + c * b); }, NPV: (r, ...a) => nums(a).reduce((t, v, i) => t + v / (1 + num(one(r))) ** (i + 1), 0),
};
FUNCTIONS["STDEV.S"] = FUNCTIONS.STDEV; FUNCTIONS["STDEV.P"] = FUNCTIONS.STDEVP;

/** A workbook: { sheets: [{ name, cells: { A1: { v, f… } } }] }. Asks for a value and everything it depends on gets worked out, once. */
export class Book {
  constructor(sheets) { this.sheets = sheets; this.fresh(); }
  fresh() { this.done = new Map(); this.trees = this.trees || new Map(); }
  sheet(name) { const i = this.sheets.findIndex((s) => s.name.toLowerCase() === name.toLowerCase()); if (i < 0) throw REF; return i; }
  value(s, a) {
    const key = `${s} ${a}`; if (this.done.has(key)) { const v = this.done.get(key); return v === this ? new Oops("#LOOP!") : v; }
    const raw = this.sheets[s].cells[a]?.v; let v = null;
    if (raw === undefined || raw === "") v = null; else if (raw[0] === "'") v = raw.slice(1);
    else if (raw[0] === "=" && raw.length > 1) { this.done.set(key, this); try { let t = this.trees.get(raw); if (!t) { t = parse(raw.slice(1)); this.trees.set(raw, t); if (this.trees.size > 5000) this.trees.clear(); } v = one(this.run(t, s)); if (typeof v === "number" && !Number.isFinite(v)) v = NUM; } catch (e) { v = e instanceof Oops ? e : new Oops(e instanceof RangeError ? "#LOOP!" : "#ERROR!"); } }
    else v = /^true$/i.test(raw) ? true : /^false$/i.test(raw) ? false : toNumber(raw) ?? raw;
    this.done.set(key, v); return v;
  }
  range(s, a, b) { const x = place(a), y = place(b), r0 = Math.min(x[0], y[0]), r1 = Math.max(x[0], y[0]), c0 = Math.min(x[1], y[1]), c1 = Math.max(x[1], y[1]); if ((r1 - r0 + 1) * (c1 - c0 + 1) > 3e5) throw NUM; return Array.from({ length: r1 - r0 + 1 }, (_, i) => Array.from({ length: c1 - c0 + 1 }, (_, j) => this.value(s, addr(r0 + i, c0 + j)))); }
  run(n, s) {
    const go = (x) => this.run(x, s), lone = (x) => { const v = one(go(x)); if (v instanceof Oops) throw v; return v; };
    switch (n.op) {
      case "is": return n.v; case "neg": return n.s * num(lone(n.a)); case "pct": return num(lone(n.a)) / 100;
      case "ref": { const k = n.sheet === null ? s : this.sheet(n.sheet); return n.b ? this.range(k, n.a, n.b) : this.value(k, n.a.replace(/\$/g, "").toUpperCase()); }
      case "&": return text(lone(n.a)) + text(lone(n.b)); case "+": return num(lone(n.a)) + num(lone(n.b)); case "-": return num(lone(n.a)) - num(lone(n.b)); case "*": return num(lone(n.a)) * num(lone(n.b));
      case "/": { const b = num(lone(n.b)); if (!b) throw DIV; return num(lone(n.a)) / b; } case "^": { const v = num(lone(n.a)) ** num(lone(n.b)); if (!Number.isFinite(v)) throw NUM; return v; }
      case "=": case "<>": { const a = lone(n.a), b = lone(n.b), eq = (a === null ? (typeof b === "string" ? "" : 0) : a), e2 = (b === null ? (typeof a === "string" ? "" : 0) : b); return (typeof eq === typeof e2 && same(eq, e2)) === (n.op === "="); }
      case "<": return order(lone(n.a), lone(n.b)) < 0; case ">": return order(lone(n.a), lone(n.b)) > 0; case "<=": return order(lone(n.a), lone(n.b)) <= 0; case ">=": return order(lone(n.a), lone(n.b)) >= 0;
      default: {
        const a = n.args, few = (k) => { if (a.length < k) throw new Oops("#ERROR!"); };
        if (n.f === "IF") { few(2); return truth(go(a[0])) ? go(a[1]) : a[2] ? go(a[2]) : false; }
        if (n.f === "IFS") { for (let i = 0; i + 1 < a.length; i += 2) if (truth(go(a[i]))) return go(a[i + 1]); throw NA; }
        if (n.f === "SWITCH") { few(3); const v = lone(a[0]); let i = 1; for (; i + 1 < a.length; i += 2) if (same(v, lone(a[i]))) return go(a[i + 1]); if (i < a.length) return go(a[i]); throw NA; }
        if (["IFERROR", "IFNA", "ISERROR"].includes(n.f)) { few(1); let v; try { v = one(go(a[0])); } catch (e) { v = e instanceof Oops ? e : new Oops("#ERROR!"); } const bad = v instanceof Oops && (n.f !== "IFNA" || v.code === "#N/A"); return n.f === "ISERROR" ? bad : bad ? (a[1] ? go(a[1]) : "") : v; }
        const f = Object.hasOwn(FUNCTIONS, n.f) ? FUNCTIONS[n.f] : null; if (!f) throw NAME;
        const got = a.map(go); for (const v of got) if (v instanceof Oops && !/^(ISBLANK|ISNUMBER|ISTEXT|COUNT|COUNTA)$/.test(n.f)) throw v; return f(...got);
      }
    }
  }
}
export const NAMES = [...Object.keys(FUNCTIONS), "IF", "IFS", "SWITCH", "IFERROR", "IFNA", "ISERROR"].sort();

/** Rewrites the cell names in a formula. `move(row, col, fixedRow, fixedCol)` gives the new place, or null when the cell is gone. */
export function rewrite(f, move, on = () => true) {
  if (f?.[0] !== "=") return f;
  return f.replace(/"(?:[^"]|"")*"|((?:'[^']+'|[A-Za-z_][\w.]*)!)?(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?![\w(])/g, (m, sheet, fc, c, fr, r, at, all) => {
    if (!c || /[\w.]/.test(all[at - 1] || "") || !on(sheet ? sheet.slice(0, -1).replace(/^'|'$/g, "") : null)) return m;
    const to = move(r - 1, colNum(c), !!fr, !!fc); return !to || to[0] < 0 || to[1] < 0 ? "#REF!" : `${sheet || ""}${fc}${colName(to[1])}${fr}${to[0] + 1}`;
  });
}
/** What a copied formula becomes `dr` rows down and `dc` columns across. */
export const carry = (f, dr, dc) => rewrite(f, (r, c, fr, fc) => [fr ? r : r + dr, fc ? c : c + dc]);

const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** A value as it should look in its cell. Formats are the ones other spreadsheets use, such as 0.00, #,##0, 0%, yyyy-mm-dd. */
export function show(v, f = "") {
  if (v === null || v === undefined) return ""; if (v instanceof Oops) return v.code; if (typeof v === "boolean") return v ? "TRUE" : "FALSE"; if (typeof v !== "number") return String(v);
  if (!f || /^general$/i.test(f)) return Math.abs(v) >= 1e15 || (v && Math.abs(v) < 1e-7) ? v.toExponential(4).replace("e+", "E+").replace("e-", "E-") : String(Number(v.toPrecision(11)));
  if (/[ymdhs]/i.test(f.replace(/"[^"]*"|\[[^\]]*\]/g, "")) && !/[0#]/.test(f)) {
    const d = fromSerial(v), two = (n) => String(n).padStart(2, "0"), pm = /am\/pm/i.test(f); if (Number.isNaN(+d)) return String(v);
    return f.replace(/am\/pm|yyyy|yy|mmmm|mmm|mm|m|dddd|ddd|dd|d|hh|h|ss|s/gi, (k, at, all) => { const near = /h[^a-z]*$/i.test(all.slice(0, at)) || /^[^a-z]*s/i.test(all.slice(at + k.length)), h = pm ? d.getUTCHours() % 12 || 12 : d.getUTCHours(); switch (k.toLowerCase()) { case "yyyy": return d.getUTCFullYear(); case "yy": return two(d.getUTCFullYear() % 100); case "mmmm": return MON[d.getUTCMonth()]; case "mmm": return MON[d.getUTCMonth()].slice(0, 3); case "mm": return two(near ? d.getUTCMinutes() : d.getUTCMonth() + 1); case "m": return near ? d.getUTCMinutes() : d.getUTCMonth() + 1; case "dddd": return WEEK[d.getUTCDay()]; case "ddd": return WEEK[d.getUTCDay()].slice(0, 3); case "dd": return two(d.getUTCDate()); case "d": return d.getUTCDate(); case "hh": return two(h); case "h": return h; case "ss": return two(d.getUTCSeconds()); case "s": return d.getUTCSeconds(); default: return d.getUTCHours() < 12 ? "AM" : "PM"; } });
  }
  const m = /^([^0#]*)([#,0]*)(?:\.(0+))?([^0#]*)$/.exec(f.split(";")[0].replace(/"/g, "").replace(/\[\$([^\]-]*)[^\]]*\]/g, "$1").replace(/_./g, "").replace(/\\/g, "")); if (!m) return String(Number(v.toPrecision(11)));
  const n = /%/.test(m[4]) ? v * 100 : v, d = (m[3] || "").length, r = round(Math.abs(n), d, Math.round); return `${n < 0 && r ? "-" : ""}${m[1]}${r.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: m[2].includes(",") })}${m[4]}`;
}
