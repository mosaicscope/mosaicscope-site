// Spreadsheet formulas: a parser and evaluator (no eval), plus reference rewriting for
// copy/fill and for inserting or deleting rows and columns.
export const colName = (c) => { let s = ""; for (c++; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + ((c - 1) % 26)) + s; return s; };
export const colIndex = (s) => [...s.toUpperCase()].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1;
export const addr = (c, r) => colName(c) + (r + 1);
export const parseAddr = (a) => { const m = /^([A-Z]+)(\d+)$/.exec(a); return m && { c: colIndex(m[1]), r: +m[2] - 1 }; };

export class FErr { constructor(code) { this.code = code; } toString() { return this.code; } }
const fail = (code) => { throw new FErr(code); };

const TOKEN = /(\s+)|("(?:[^"]|"")*")|((?:(?:'(?:[^']|'')+'|[A-Za-z_][\w.]*)!)?\$?[A-Za-z]{1,3}\$?\d+(?![\w(]))|(\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+)|([A-Za-z_][\w.]*)|(#[A-Z0-9\/]+[!?]?)|(<=|>=|<>|[-+*\/^&=<>%(),:;])/y;
export function tokenize(src) {
  const out = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < src.length) {
    const m = TOKEN.exec(src);
    if (!m) fail("#ERROR!");
    const type = ["ws", "str", "ref", "num", "name", "err", "op"][m.slice(1).findIndex((x) => x !== undefined)];
    out.push({ type, text: m[0] });
  }
  return out;
}

function splitRef(text) {
  const bang = text.lastIndexOf("!");
  const sheet = bang < 0 ? null : text.slice(0, bang).replace(/^'|'$/g, "").replace(/''/g, "'");
  const m = /^(\$?)([A-Za-z]+)(\$?)(\d+)$/.exec(text.slice(bang + 1));
  return { prefix: text.slice(0, bang + 1), sheet, absC: m[1], c: colIndex(m[2]), absR: m[3], r: +m[4] - 1 };
}
const joinRef = (p) => (p.c < 0 || p.r < 0 ? "#REF!" : p.prefix + p.absC + colName(p.c) + p.absR + (p.r + 1));

const rewrite = (raw, fn) => {
  if (!raw.startsWith("=")) return raw;
  try { return "=" + tokenize(raw.slice(1)).map((t) => (t.type === "ref" ? fn(splitRef(t.text)) : t.text)).join(""); }
  catch { return raw; }
};
// Excel has no ABOUT; the average of the two ends is the same number.
export const forExcel = (raw) => { try { return raw.startsWith("=") ? "=" + tokenize(raw.slice(1)).map((t) => (t.type === "name" && /^about$/i.test(t.text) ? "AVERAGE" : t.text)).join("") : raw; } catch { return raw; } };
// Copying a formula moves its relative references.
export const shiftFormula = (raw, dc, dr) => rewrite(raw, (p) => joinRef({ ...p, c: p.absC ? p.c : p.c + dc, r: p.absR ? p.r : p.r + dr }));
// axis "r" or "c"; count > 0 inserts before `at`, count < 0 deletes from `at`.
export const moveFormula = (raw, axis, at, count, here, target) => rewrite(raw, (p) => {
  if ((p.sheet ?? here).toLowerCase() !== target.toLowerCase()) return joinRef(p);
  const v = p[axis];
  if (count < 0 && v >= at && v < at - count) return "#REF!";
  return joinRef({ ...p, [axis]: v >= at ? v + count : v });
});

function parse(tokens) {
  const t = tokens.filter((x) => x.type !== "ws");
  let i = 0;
  const peek = () => t[i]?.text;
  const eat = (x) => (t[i]?.text === x ? (i++, true) : false);
  const binary = (next, ops) => () => {
    let a = next();
    while (ops.includes(peek())) { const op = t[i++].text; a = { k: "bin", op, a, b: next() }; }
    return a;
  };
  const primary = () => {
    const x = t[i++] || fail("#ERROR!");
    if (x.type === "num") return { k: "val", v: +x.text };
    if (x.type === "str") return { k: "val", v: x.text.slice(1, -1).replace(/""/g, '"') };
    if (x.type === "err") fail(x.text);
    if (x.type === "ref") {
      if (!eat(":")) return { k: "ref", p: splitRef(x.text) };
      const y = t[i++];
      if (y?.type !== "ref") fail("#REF!");
      return { k: "range", a: splitRef(x.text), b: splitRef(y.text) };
    }
    if (x.type === "name") {
      const name = x.text.toUpperCase();
      if (!eat("(")) return name === "TRUE" || name === "FALSE" ? { k: "val", v: name === "TRUE" } : fail("#NAME?");
      const args = [];
      if (!eat(")")) {
        do { args.push(peek() === "," || peek() === ")" ? { k: "val", v: null } : compare()); } while (eat(",") || eat(";"));
        if (!eat(")")) fail("#ERROR!");
      }
      return { k: "call", name, args };
    }
    if (x.text === "(") { const e = compare(); if (!eat(")")) fail("#ERROR!"); return e; }
    return fail("#ERROR!");
  };
  const postfix = () => { let a = primary(); while (eat("%")) a = { k: "bin", op: "/", a, b: { k: "val", v: 100 } }; return a; };
  const unary = () => (eat("-") ? { k: "neg", a: unary() } : eat("+") ? unary() : postfix());
  const power = binary(unary, ["^"]);
  const term = binary(power, ["*", "/"]);
  const sum = binary(term, ["+", "-"]);
  const cat = binary(sum, ["&"]);
  const compare = binary(cat, ["=", "<>", "<", ">", "<=", ">="]);
  const tree = compare();
  if (i < t.length) fail("#ERROR!");
  return tree;
}

export const literal = (raw) => {
  if (raw === "" || raw == null) return null;
  if (raw.startsWith("'")) return raw.slice(1);
  const n = raw.trim().replace(/^\$/, "").replace(/,(?=\d{3}\b)/g, "");
  if (/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(n)) return +n;
  if (/^-?(\d+\.?\d*|\.\d+)%$/.test(n)) return parseFloat(n) / 100;
  if (/^(true|false)$/i.test(raw)) return raw.toLowerCase() === "true";
  return raw;
};

const num = (v) => {
  if (v instanceof FErr) throw v;
  if (v == null || v === "") return 0;
  if (typeof v === "boolean") return v ? 1 : 0;
  const n = typeof v === "number" ? v : literal(String(v));
  return typeof n === "number" ? n : fail("#VALUE!");
};
const str = (v) => { if (v instanceof FErr) throw v; return v == null ? "" : typeof v === "boolean" ? String(v).toUpperCase() : String(v); };
const bool = (v) => (typeof v === "string" && /^(true|false)$/i.test(v) ? /true/i.test(v) : !!num(v));
const same = (a, b) => (typeof a === "string" && typeof b === "string" ? a.toLowerCase() === b.toLowerCase() : a === b);
const order = (a, b) => (typeof a === "number" && typeof b === "number" ? a - b : str(a).localeCompare(str(b), undefined, { sensitivity: "base" }));
function matcher(crit) {
  const m = /^(<=|>=|<>|=|<|>)?([\s\S]*)$/.exec(str(crit));
  const op = m[1] || "=", want = literal(m[2]);
  const wild = typeof want === "string" && /[*?]/.test(want) &&
    new RegExp("^" + want.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", "i");
  return (v) => {
    const eq = wild ? wild.test(str(v)) : same(v, want) || (want === null && v == null);
    if (op === "=") return eq;
    if (op === "<>") return !eq;
    if (v == null || typeof v !== typeof want) return false;
    const d = order(v, want);
    return op === "<" ? d < 0 : op === ">" ? d > 0 : op === "<=" ? d <= 0 : d >= 0;
  };
}

// Excel date serials (days since 1899-12-30).
const serial = (y, m, d) => (Date.UTC(y, m, d) - Date.UTC(1899, 11, 30)) / 864e5;
export const fromSerial = (n) => new Date(Date.UTC(1899, 11, 30) + n * 864e5);

const flat = (args) => args.flatMap((a) => (Array.isArray(a) ? a.flat() : [a]));
// Numbers inside ranges skip text and blanks; typed-in arguments are converted.
const nums = (args) => args.flatMap((a) => (Array.isArray(a) ? a.flat().filter((v) => { if (v instanceof FErr) throw v; return typeof v === "number"; }) : [num(a)]));
const total = (a) => a.reduce((x, y) => x + y, 0);
const mean = (a) => (a.length ? total(a) / a.length : fail("#DIV/0!"));
const one = (a) => (Array.isArray(a) ? (a.length === 1 && a[0].length === 1 ? a[0][0] : fail("#VALUE!")) : a);
const table = (a) => (Array.isArray(a) ? a : [[a]]);
const round = (x, d, f) => { const m = 10 ** d; return (Math.sign(x) * f(Math.abs(x) * m * (1 + Number.EPSILON))) / m; };
function find(list, v, mode) {
  let best = -1;
  for (let i = 0; i < list.length; i++) {
    if (same(list[i], v)) return i;
    if (mode && list[i] != null && typeof list[i] === typeof v && order(list[i], v) * mode < 0) best = i;
  }
  return best < 0 ? fail("#N/A") : best;
}
function lookup(v, range, idx, approx, vertical) {
  const t = vertical ? table(range) : table(range)[0].map((_, c) => table(range).map((row) => row[c]));
  const row = t[find(t.map((r) => r[0]), one(v), approx === undefined || bool(one(approx)) ? 1 : 0)];
  const c = num(one(idx)) - 1;
  return c >= 0 && c < row.length ? row[c] : fail("#REF!");
}
const cond = (range, crit, values) => { const ok = matcher(one(crit)), v = flat([values ?? range]); return flat([range]).map((x, i) => (ok(x) ? v[i] : undefined)).filter((x) => x !== undefined); };

const FUNCS = {
  SUM: (...a) => total(nums(a)), PRODUCT: (...a) => nums(a).reduce((x, y) => x * y, 1),
  AVERAGE: (...a) => mean(nums(a)), MIN: (...a) => (nums(a).length ? Math.min(...nums(a)) : 0), MAX: (...a) => (nums(a).length ? Math.max(...nums(a)) : 0),
  MEDIAN: (...a) => { const s = nums(a).sort((x, y) => x - y), m = s.length >> 1; return s.length ? (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) : fail("#NUM!"); },
  STDEV: (...a) => { const s = nums(a), m = mean(s); return s.length > 1 ? Math.sqrt(total(s.map((x) => (x - m) ** 2)) / (s.length - 1)) : fail("#DIV/0!"); },
  COUNT: (...a) => flat(a).filter((v) => typeof v === "number").length,
  COUNTA: (...a) => flat(a).filter((v) => v != null && v !== "").length,
  COUNTBLANK: (...a) => flat(a).filter((v) => v == null || v === "").length,
  COUNTIF: (r, c) => cond(r, c).length, SUMIF: (r, c, s) => total(cond(r, c, s).filter((x) => typeof x === "number")),
  AVERAGEIF: (r, c, s) => mean(cond(r, c, s).filter((x) => typeof x === "number")),
  AND: (...a) => flat(a).filter((v) => v != null).every(bool), OR: (...a) => flat(a).filter((v) => v != null).some(bool), NOT: (a) => !bool(one(a)),
  ROUND: (x, d = 0) => round(num(one(x)), num(one(d)), Math.round), ROUNDUP: (x, d = 0) => round(num(one(x)), num(one(d)), Math.ceil), ROUNDDOWN: (x, d = 0) => round(num(one(x)), num(one(d)), Math.floor),
  ABS: (x) => Math.abs(num(one(x))), INT: (x) => Math.floor(num(one(x))), SQRT: (x) => (num(one(x)) < 0 ? fail("#NUM!") : Math.sqrt(num(one(x)))),
  MOD: (a, b) => { const d = num(one(b)); return d ? num(one(a)) - d * Math.floor(num(one(a)) / d) : fail("#DIV/0!"); },
  POWER: (a, b) => num(one(a)) ** num(one(b)), PI: () => Math.PI, RAND: () => Math.random(),
  RANDBETWEEN: (a, b) => Math.floor(Math.random() * (num(one(b)) - num(one(a)) + 1)) + num(one(a)),
  RANK: (x, r, asc) => { const s = nums([r]).sort((a, b) => (asc && bool(asc) ? a - b : b - a)), i = s.indexOf(num(one(x))); return i < 0 ? fail("#N/A") : i + 1; },
  LEN: (s) => str(one(s)).length, UPPER: (s) => str(one(s)).toUpperCase(), LOWER: (s) => str(one(s)).toLowerCase(), TRIM: (s) => str(one(s)).trim().replace(/ +/g, " "),
  LEFT: (s, n = 1) => str(one(s)).slice(0, num(one(n))), RIGHT: (s, n = 1) => (num(one(n)) ? str(one(s)).slice(-num(one(n))) : ""),
  MID: (s, a, n) => str(one(s)).substr(num(one(a)) - 1, num(one(n))),
  FIND: (f, s, at = 1) => { const i = str(one(s)).indexOf(str(one(f)), num(one(at)) - 1); return i < 0 ? fail("#VALUE!") : i + 1; },
  SUBSTITUTE: (s, a, b) => (str(one(a)) ? str(one(s)).split(str(one(a))).join(str(one(b))) : str(one(s))),
  CONCAT: (...a) => flat(a).map(str).join(""), CONCATENATE: (...a) => flat(a).map(str).join(""),
  TEXTJOIN: (d, skip, ...a) => flat(a).map(str).filter((s) => !bool(one(skip)) || s).join(str(one(d))),
  VALUE: (s) => num(one(s)),
  TODAY: () => { const d = new Date(); return serial(d.getFullYear(), d.getMonth(), d.getDate()); },
  NOW: () => { const d = new Date(); return (d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5 + 25569; },
  DATE: (y, m, d) => serial(num(one(y)), num(one(m)) - 1, num(one(d))),
  YEAR: (n) => fromSerial(num(one(n))).getUTCFullYear(), MONTH: (n) => fromSerial(num(one(n))).getUTCMonth() + 1, DAY: (n) => fromSerial(num(one(n))).getUTCDate(),
  VLOOKUP: (v, r, i, a) => lookup(v, r, i, a, true), HLOOKUP: (v, r, i, a) => lookup(v, r, i, a, false),
  INDEX: (r, row, col) => { let t = table(r), y = num(one(row)), x = col ? num(one(col)) : 1; if (!col && t.length === 1) [y, x] = [1, y]; return t[y - 1]?.[x - 1] !== undefined ? t[y - 1][x - 1] : fail("#REF!"); },
  MATCH: (v, r, type = 1) => find(flat([r]), one(v), num(one(type))) + 1,
  XLOOKUP: (v, keys, vals, missing) => { const i = flat([keys]).findIndex((k) => same(k, one(v))); return i >= 0 ? flat([vals])[i] : missing !== undefined ? one(missing) : fail("#N/A"); },
};
export const FUNCTION_NAMES = [...Object.keys(FUNCS), "ABOUT", "IF", "IFERROR", "ISBLANK", "ISNUMBER", "ISTEXT"].sort();

// book = { sheets: [{ name, cells: { A1: { v: "raw" } } }] }. Returns value(sheetIndex, "A1").
// ABOUT(low, high) is a guess: the midpoint here, or whatever draw(low, high, cell) says when working out odds.
// Pass the same trees map to skip re-reading formulas when evaluating a book many times.
export function evaluator(book, { draw, trees = new Map() } = {}) {
  let working = "";
  const read = (raw) => { let t = trees.get(raw); if (!t) trees.set(raw, (t = parse(tokenize(raw.slice(1))))); return t; };
  const cache = new Map(), busy = new Set();
  const sheetOf = (name, here) => (name == null ? here : book.sheets.findIndex((s) => s.name.toLowerCase() === name.toLowerCase()));
  function value(s, a) {
    const key = s + "!" + a;
    if (cache.has(key)) return cache.get(key);
    const raw = book.sheets[s]?.cells[a]?.v;
    let out;
    if (typeof raw === "string" && raw.startsWith("=") && raw.length > 1) {
      if (busy.has(key)) return new FErr("#CIRC!");
      busy.add(key);
      const outer = working;
      working = key;
      try {
        out = run(read(raw), s);
        if (Array.isArray(out)) out = one(out);
        if (typeof out === "number" && !Number.isFinite(out)) out = new FErr("#NUM!");
        out ??= 0;
      } catch (e) { out = e instanceof FErr ? e : new FErr("#ERROR!"); }
      working = outer;
      busy.delete(key);
    } else out = literal(raw);
    cache.set(key, out);
    return out;
  }
  function cell(p, here) { const s = sheetOf(p.sheet, here); if (s < 0) fail("#REF!"); const v = value(s, addr(p.c, p.r)); if (v instanceof FErr) throw v; return v; }
  function run(n, s) {
    switch (n.k) {
      case "val": return n.v;
      case "ref": return cell(n.p, s);
      case "range": {
        const [c1, c2] = [n.a.c, n.b.c].sort((x, y) => x - y), [r1, r2] = [n.a.r, n.b.r].sort((x, y) => x - y);
        if ((c2 - c1 + 1) * (r2 - r1 + 1) > 100000) fail("#REF!");
        return Array.from({ length: r2 - r1 + 1 }, (_, r) => Array.from({ length: c2 - c1 + 1 }, (_, c) => cell({ sheet: n.a.sheet, c: c1 + c, r: r1 + r }, s)));
      }
      case "neg": return -num(one(run(n.a, s)));
      case "bin": {
        const a = one(run(n.a, s)), b = one(run(n.b, s));
        switch (n.op) {
          case "+": return num(a) + num(b);
          case "-": return num(a) - num(b);
          case "*": return num(a) * num(b);
          case "/": return num(b) ? num(a) / num(b) : fail("#DIV/0!");
          case "^": return num(a) ** num(b);
          case "&": return str(a) + str(b);
          case "=": return same(a ?? "", b ?? "");
          case "<>": return !same(a ?? "", b ?? "");
          case "<": return order(a ?? 0, b ?? 0) < 0;
          case ">": return order(a ?? 0, b ?? 0) > 0;
          case "<=": return order(a ?? 0, b ?? 0) <= 0;
          default: return order(a ?? 0, b ?? 0) >= 0;
        }
      }
      default: {
        const { name, args } = n;
        if (name === "IF") return bool(one(run(args[0], s))) ? (args[1] ? run(args[1], s) : true) : args[2] ? run(args[2], s) : false;
        if (name === "IFERROR") { try { return one(run(args[0], s)); } catch (e) { if (e instanceof FErr && args[1]) return run(args[1], s); throw e; } }
        if (name === "ISBLANK" || name === "ISNUMBER" || name === "ISTEXT") {
          const v = one(run(args[0], s));
          return name === "ISBLANK" ? v == null : name === "ISNUMBER" ? typeof v === "number" : typeof v === "string";
        }
        if (name === "ABOUT") {
          if (args.length !== 2) fail("#VALUE!");
          const lo = num(one(run(args[0], s))), hi = num(one(run(args[1], s)));
          return draw ? draw(lo, hi, working) : (lo + hi) / 2;
        }
        const f = FUNCS[name] || fail("#NAME?");
        if (args.length < f.length && !["PI", "RAND", "TODAY", "NOW"].includes(name)) fail("#VALUE!");
        return f(...args.map((a) => run(a, s)));
      }
    }
  }
  return value;
}

export function format(v, fmt) {
  if (v == null) return "";
  if (v instanceof FErr) return v.code;
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (typeof v !== "number") return v;
  const fixed = (d, extra) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d, ...extra });
  if (fmt === "number") return fixed(2);
  if (fmt === "currency") return fixed(2, { style: "currency", currency: "USD" });
  if (fmt === "percent") return fixed(1, { style: "percent" });
  if (fmt === "date") return fromSerial(v).toISOString().slice(0, 10);
  return String(+v.toPrecision(12));
}
