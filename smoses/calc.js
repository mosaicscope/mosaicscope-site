// The calculator. Reads sums as typed or spoken ("15 percent of 80", "12 times 4", "5 miles in km") without ever running text as code.
const FN = {
  sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil, exp: Math.exp, ln: Math.log, log: Math.log10, log2: Math.log2,
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, min: Math.min, max: Math.max,
  sum: (...a) => a.reduce((x, y) => x + y, 0), mean: (...a) => FN.sum(...a) / a.length, average: (...a) => FN.mean(...a),
  median: (...a) => { a.sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; },
  sd: (...a) => { if (a.length < 2) throw new Error("sd needs two numbers"); const m = FN.mean(...a); return Math.sqrt(FN.sum(...a.map((x) => (x - m) ** 2)) / (a.length - 1)); },
};
const CONST = { pi: Math.PI, e: Math.E, tau: 2 * Math.PI };
// unit: [kind, size in the kind's base unit]
const UNIT = {}; const unit = (kind, list) => { for (const [names, size] of list) for (const n of names.split(" ")) UNIT[n] = [kind, size]; };
unit("length", [["mm millimetre millimeter", .001], ["cm centimetre centimeter", .01], ["m metre meter", 1], ["km kilometre kilometer", 1000], ["inch inches", .0254], ["ft foot feet", .3048], ["yd yard", .9144], ["mi mile", 1609.344]]);
unit("weight", [["mg milligram", 1e-6], ["g gram", .001], ["kg kilo kilogram", 1], ["tonne", 1000], ["oz ounce", .028349523125], ["lb pound", .45359237], ["stone", 6.35029318]]);
unit("volume", [["ml millilitre milliliter", .001], ["l litre liter", 1], ["pint", .56826125], ["gallon", 4.54609]]);
unit("time", [["second sec", 1], ["minute min", 60], ["hour hr", 3600], ["day", 86400], ["week", 604800], ["year", 31557600]]);
unit("data", [["kb kilobyte", 1e3], ["mb megabyte", 1e6], ["gb gigabyte", 1e9], ["tb terabyte", 1e12]]);
unit("speed", [["mph", .44704], ["kph kmh", 1 / 3.6], ["knot", .514444444]]);
const findUnit = (w) => UNIT[w] || UNIT[w.replace(/s$/, "")];
const TEMP = { c: "c", celsius: "c", centigrade: "c", f: "f", fahrenheit: "f", k: "k", kelvin: "k" };

function solve(text) {
  const parts = text.match(/\d+(?:\.\d+)?(?:e[+-]?\d+)?|\.\d+|[a-z][a-z0-9]*|\*\*|[-+*/^%!(),]/gi) || [];
  if (parts.join("").length !== text.replace(/\s+/g, "").length || !parts.length || parts.length > 400) throw new Error("not a sum");
  let i = 0; const peek = () => parts[i], eat = (t) => (parts[i] === t ? (i++, true) : false), need = (t) => { if (!eat(t)) throw new Error(`missing ${t}`); };
  const add = () => { let v = mul(); for (;;) { if (eat("+")) v += mul(); else if (eat("-")) v -= mul(); else return v; } };
  const mul = () => { let v = neg(); for (;;) { if (eat("*")) v *= neg(); else if (eat("/")) v /= neg(); else if (peek() === "%" && parts[i + 1] && !/^[-+*/^%!),]$/.test(parts[i + 1])) { i++; v %= neg(); } else return v; } };
  const neg = () => (eat("-") ? -neg() : eat("+") ? neg() : pow());
  const pow = () => { const v = post(); return eat("^") || eat("**") ? v ** neg() : v; };
  const post = () => { let v = atom(); for (;;) { if (eat("!")) { if (v < 0 || v > 170 || v % 1) throw new Error("bad factorial"); let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f; } else if (peek() === "%" && (!parts[i + 1] || /^[-+*/^%!),]$/.test(parts[i + 1]))) { i++; v /= 100; } else return v; } };
  const atom = () => {
    const t = parts[i++]; if (t === undefined) throw new Error("unfinished");
    if (t === "(") { const v = add(); need(")"); return v; }
    if (/^[\d.]/.test(t)) return Number(t);
    const w = t.toLowerCase();
    if (Object.hasOwn(FN, w)) { need("("); const a = [add()]; while (eat(",")) a.push(add()); need(")"); return FN[w](...a); }
    if (Object.hasOwn(CONST, w)) return CONST[w];
    throw new Error("unknown word");
  };
  const v = add(); if (i < parts.length) throw new Error("left over");
  return v;
}
export const pretty = (n) => { if (!Number.isFinite(n)) return n > 0 ? "infinity" : "not a number"; const r = Number(n.toPrecision(12)); return Math.abs(r) >= 1e15 || (r && Math.abs(r) < 1e-6) ? String(r) : r.toLocaleString("en", { maximumFractionDigits: 10 }); };

/** { answer, value, unit } or null when it isn't a sum. */
export function calculate(input) {
  let t = String(input || "").toLowerCase().trim().replace(/[?=]+$/g, "").replace(/^(please )?(calculate|work out|compute|what('s| is)|how much is|convert|how many)\s+/, "").replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").trim();
  const many = t.match(/^([a-z]+) (?:are |is )?(?:in|there in) (?:a |an |one )?(-?[\d.]+)?\s*([a-z]+)$/);          // "how many cm in a mile"
  if (many && findUnit(many[1]) && findUnit(many[3])) t = `${many[2] || 1} ${many[3]} to ${many[1]}`;
  const conv = t.match(/^(-?[\d.]+)\s*(?:degrees? )?([a-z]+) (?:in|to|into|as) (?:degrees? )?([a-z]+)$/);
  if (conv) {
    const n = Number(conv[1]), a = TEMP[conv[2]], b = TEMP[conv[3]], from = findUnit(conv[2]), to = findUnit(conv[3]);
    let v; if (a && b) { const c = a === "c" ? n : a === "f" ? (n - 32) * 5 / 9 : n - 273.15; v = b === "c" ? c : b === "f" ? c * 9 / 5 + 32 : c + 273.15; }
    else if (from && to && from[0] === to[0]) v = n * from[1] / to[1]; else return null;
    if (!Number.isFinite(v)) return null;
    v = Number(v.toPrecision(7)); return { value: v, answer: `${pretty(v)} ${a ? { c: "°C", f: "°F", k: "K" }[b] : conv[3]}` };
  }
  t = t.replace(/\b(\d+(?:\.\d+)?)\s*(?:percent|per cent|%) of\b/g, "($1/100)*").replace(/\bpercent|per cent\b/g, "%").replace(/\b(the )?square root of\s+([\d.]+)/g, "sqrt($2)").replace(/\b(plus|and)\b/g, "+").replace(/\bminus\b/g, "-").replace(/\b(times|multiplied by)\b/g, "*").replace(/(\d)\s*x\s*(?=\d)/g, "$1*").replace(/\b(divided by|over)\b/g, "/").replace(/\bsquared\b/g, "^2").replace(/\bcubed\b/g, "^3").replace(/\bto the power( of)?\b/g, "^").replace(/\bfactorial\b/g, "!");
  if (!/\d/.test(t) || !/[-+*/^%!(]/.test(t)) return null;
  try { const v = solve(t); return Number.isNaN(v) ? null : { value: v, answer: pretty(v) }; } catch { return null; }
}
