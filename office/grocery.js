// One shopping list from any number of recipes: amounts added up, grouped by aisle. Nothing is guessed.
const UNITS = { g: "g", gram: "g", grams: "g", kg: "kg", ml: "ml", l: "l", litre: "l", litres: "l", liter: "l", liters: "l", tsp: "tsp", teaspoon: "tsp", teaspoons: "tsp", tbsp: "tbsp", tablespoon: "tbsp", tablespoons: "tbsp", cup: "cup", cups: "cup", oz: "oz", ounce: "oz", ounces: "oz", lb: "lb", lbs: "lb", pound: "lb", pounds: "lb", clove: "clove", cloves: "clove", can: "can", cans: "can", tin: "can", tins: "can", pinch: "pinch", bunch: "bunch", bunches: "bunch", slice: "slice", slices: "slice", packet: "packet", packets: "packet", pack: "packet", handful: "handful", stick: "stick", sticks: "stick", sprig: "sprig", sprigs: "sprig" };
const MASS = { g: 1, kg: 1000, oz: 28.35, lb: 453.6 }, VOLUME = { ml: 1, l: 1000, tsp: 5, tbsp: 15, cup: 250 };
const FRACTIONS = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
const AISLES = [
  ["Fruit and vegetables", /onion|garlic|tomato(?!.*(paste|puree|sauce))|potato|carrot|pepper(?!corn)|capsicum|lettuce|spinach|mushroom|lemon|lime|apple|banana|berr|herb|basil|parsley|coriander|cilantro|ginger|chill?i(?!.*(powder|flake))|courgette|zucchini|broccoli|cucumber|avocado|celery|spring|scallion|kale|cabbage|pumpkin|orange/],
  ["Meat and fish", /chicken(?!.*stock)|beef(?!.*stock)|pork|bacon|sausage|mince|lamb|fish|salmon|tuna|prawn|shrimp|ham\b|pancetta|steak/],
  ["Dairy and eggs", /milk(?!.*coconut)|butter(?!.*peanut)|cheese|parmesan|mozzarella|feta|cream|yog|egg/],
  ["Bakery", /bread|bun|roll\b|tortilla|wrap|pita|baguette/],
  ["Pantry", /./],
];
const DROP = /\b(finely|roughly|thinly|freshly|chopped|diced|sliced|minced|grated|crushed|peeled|softened|melted|beaten|large|small|medium|fresh|to taste|to serve|for serving|optional|about)\b/g;
const END = /^(method|instructions?|directions?|steps?|preparation|notes?|serves|to make)\b/i;

const amount = (s) => {
  const m = /^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (m) return +(m[1] || 0) + m[2] / m[3];
  const f = /^(\d*)\s*([½¼¾⅓⅔⅛])$/.exec(s);
  return f ? +(f[1] || 0) + FRACTIONS[f[2]] : +s;
};
const single = (name) => name.replace(/\bleaves\b/, "leaf").replace(/\b(tomato|potato)es\b/, "$1").replace(/ies\b/, "y").replace(/([^su])s\b(?!.*\s)/, "$1");

export function parseLine(line) {
  let s = line.replace(/^[\s•\-*☐▢□·]+/, "").replace(/\([^)]*\)/g, " ").trim();
  s = s.replace(/^(?:the )?(?:juice|zest|rind)(?: and (?:juice|zest))? of /i, "").replace(/^(\d+)\s*[x×]\s*\d+\s*(?:g|ml)\s+(?=(?:tins?|cans?)\b)/i, "$1 ");
  const q = /^((?:\d+\s+)?\d+\s*\/\s*\d+|\d*\s*[½¼¾⅓⅔⅛]|\d+(?:\.\d+)?|an?\b)(?:\s*(?:-|–|to)\s*(\d+(?:\.\d+)?))?\s*/i.exec(s);
  let n = null, unit = "";
  if (q) { n = q[2] ? +q[2] : /^an?$/i.test(q[1]) ? 1 : amount(q[1].trim()); s = s.slice(q[0].length); }
  const u = /^([a-z]+)\b\.?\s*/i.exec(s);
  if (u && Object.hasOwn(UNITS, u[1].toLowerCase()) && s.length > u[0].length) { unit = UNITS[u[1].toLowerCase()]; s = s.slice(u[0].length); n ??= 1; }
  const name = single(s.toLowerCase().replace(/^of\s+/, "").split(/,| - | for /)[0].replace(DROP, " ").replace(/[.:;]+$/, "").replace(/\s+/g, " ").trim());
  return name && name.length < 45 ? { n, unit, name } : null;
}
// the ingredient lines of one recipe
export function ingredients(text) {
  const lines = String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  const start = lines.findIndex((l) => /^ingredients\b/i.test(l));
  if (start >= 0) {
    const out = [];
    for (const l of lines.slice(start + 1)) { if (END.test(l)) break; if (/:$/.test(l) || /^for the\b/i.test(l)) continue; const p = parseLine(l); if (p) out.push(p); }
    return out;
  }
  // no heading: only short lines that start with an amount and a unit or a food count
  return lines.filter((l) => l.length < 60 && !/^\d+[.)]\s/.test(l) && /^[\s•\-*☐]*(\d|[½¼¾⅓⅔])[\d\s\/.½¼¾⅓⅔-]*\s*(g\b|kg\b|ml\b|tsp|tbsp|cups?|cloves?|cans?|tins?|eggs?|onions?|lemons?|tomato)/i.test(l)).map(parseLine).filter(Boolean);
}
export const looksLikeRecipe = (text) => ingredients(text).length >= 2;

const show = (n) => { const whole = Math.floor(n + 0.001), rest = n - whole, f = Object.entries(FRACTIONS).find(([, v]) => Math.abs(v - rest) < 0.02)?.[0]; return f ? (whole || "") + f : String(+n.toFixed(rest < 0.001 ? 0 : 1)); };
function total(parts) {
  const by = {};
  for (const { n, unit } of parts) if (n != null) by[unit] = (by[unit] || 0) + n;
  for (const [table, base] of [[MASS, "g"], [VOLUME, "ml"]]) {
    const used = Object.keys(by).filter((u) => u in table);
    if (used.length > 1) { const sum = used.reduce((t, u) => t + by[u] * table[u], 0); used.forEach((u) => delete by[u]); by[base] = sum; }
  }
  return Object.entries(by).map(([u, n]) => (u ? `${show(n)} ${u}${n > 1 && /^(cup|clove|can|bunch|slice|packet|handful|stick|sprig)$/.test(u) ? (u === "bunch" ? "es" : "s") : ""}` : show(n))).join(" + ");
}

// recipes: [{ title, text }] -> aisles of { name, amount, from }
export function groceryList(recipes) {
  const items = new Map(), used = [], skipped = [];
  for (const r of recipes) {
    const found = ingredients(r.text);
    if (!found.length) { skipped.push(r.title); continue; }
    used.push(r.title);
    for (const i of found) { const it = items.get(i.name) || { name: i.name, parts: [], from: new Set() }; it.parts.push(i); it.from.add(r.title); items.set(i.name, it); }
  }
  const aisles = AISLES.map(([aisle]) => ({ aisle, items: [] }));
  for (const it of [...items.values()].sort((a, b) => a.name.localeCompare(b.name))) aisles[AISLES.findIndex(([, re]) => re.test(it.name))].items.push({ name: it.name, amount: total(it.parts), from: [...it.from] });
  return { aisles: aisles.filter((a) => a.items.length), used, skipped, count: items.size };
}
