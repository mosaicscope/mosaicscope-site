// Fact check as you write: names and figures in a sentence, compared with the Wikipedia article on that name.
// Only the name is sent. It can point at a figure that differs; it cannot prove a sentence true.
const SKIP = new Set("the a an this that these those it he she they we i you in on at by for from of and but so when while after before since because however also there here its his her their our my your january february march april may june july august september october november december monday tuesday wednesday thursday friday saturday sunday".split(" "));
const UNITS = { m: "metre", meter: "metre", meters: "metre", metres: "metre", metre: "metre", ft: "foot", feet: "foot", foot: "foot", km: "kilometre", kilometers: "kilometre", kilometres: "kilometre", miles: "mile", mile: "mile", kg: "kilogram", tonnes: "tonne", tons: "tonne", million: "million", billion: "billion", thousand: "thousand", percent: "percent", "%": "percent", people: "people", inhabitants: "people", residents: "people", years: "years", floors: "floor", storeys: "floor", stories: "floor", steps: "step" };
const NUMBER = /\b\d[\d,]*(?:\.\d+)?(?:\s?(?:%|[A-Za-z]+))?/g;

export function figures(text) {
  return [...String(text).matchAll(NUMBER)].map((m) => {
    const [, digits, word = ""] = /^([\d,.]+)\s?(.*)$/.exec(m[0]);
    const value = Number(digits.replace(/,/g, "").replace(/\.$/, "")), unit = UNITS[word.toLowerCase()] || "";
    const kind = unit || (/^\d{4}$/.test(digits) && value > 1000 && value < 2100 ? "year" : "");
    return { value, kind, text: digits.replace(/[.,]$/, "") };
  }).filter((f) => f.kind && Number.isFinite(f.value));
}

const stems = (s) => new Set((String(s).toLowerCase().match(/\p{L}{4,}/gu) || []).filter((w) => !SKIP.has(w)).map((w) => w.slice(0, 5)));

// the name a sentence is about: the longest run of capitalised words
export function claimOf(sentence) {
  const runs = [...String(sentence).matchAll(/\p{Lu}[\p{L}'’.-]*(?:\s+(?:(?:of the|of|de)\s+)?\p{Lu}[\p{L}'’-]*)*/gu)]
    .map((m) => { const w = m[0].replace(/[.'’]+$/, "").split(/\s+/); while (w.length && SKIP.has(w[0].toLowerCase())) w.shift(); return w.join(" "); })
    .filter((r) => r.length > 2);
  const subject = runs.sort((a, b) => b.split(" ").length - a.split(" ").length || b.length - a.length)[0];
  const numbers = figures(sentence);
  return subject && numbers.length ? { sentence: sentence.trim(), subject, numbers } : null;
}

export function verdict(claim, article) {
  const lines = String(article).split(/(?<=[.!?])\s+|\n+/).filter(Boolean), all = figures(article);
  const own = stems(claim.subject), about = [...stems(claim.sentence)].filter((s) => !own.has(s));
  for (const n of claim.numbers) {
    if (all.some((f) => f.value === n.value && f.kind === n.kind)) continue;
    let best = null, top = 0;
    for (const line of lines) {
      const other = figures(line).filter((f) => f.kind === n.kind);
      if (!other.length) continue;
      const words = stems(line), score = about.filter((s) => words.has(s)).length;
      if (score > top) { top = score; best = { line, other }; }
    }
    if (!best) return { state: "unconfirmed", number: n };
    const nearest = best.other.sort((a, b) => Math.abs(a.value - n.value) - Math.abs(b.value - n.value))[0];
    return { state: "differs", number: n, found: nearest, quote: best.line.slice(0, 260) };
  }
  return { state: "agrees" };
}

const cache = new Map();
export async function article(subject, fetcher = fetch) {
  const key = subject.toLowerCase();
  if (cache.has(key)) return cache.get(key);
  const r = await fetcher("https://en.wikipedia.org/w/api.php?origin=*&format=json&action=query&generator=search&gsrlimit=1&prop=extracts|info&explaintext&inprop=url&gsrsearch=" + encodeURIComponent(subject), { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error("Search failed (" + r.status + ")");
  const page = Object.values((await r.json()).query?.pages || {})[0];
  // an article about something else says nothing about your sentence
  const names = stems(subject), fits = page && [...stems(page.title)].some((s) => names.has(s));
  const found = fits ? { title: page.title, url: page.fullurl, text: page.extract || "" } : null;
  if (cache.size > 40) cache.clear();
  cache.set(key, found);
  return found;
}

export async function factCheck(sentence, fetcher) {
  const claim = claimOf(sentence);
  if (!claim) return null;
  const found = await article(claim.subject, fetcher);
  return found ? { ...claim, ...verdict(claim, found.text), source: found.title, url: found.url } : { ...claim, state: "unconfirmed" };
}
