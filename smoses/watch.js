// Watch list: things you name are looked for in your websites and in free worldwide news search, and you're told when something new turns up.
import { words, canonical } from "./engine.js";

export const terms = (prefs) => String(prefs.watchFor || "").split(",").map((t) => t.trim()).filter((t) => t.length > 1).slice(0, 12);
export const matches = (title, term) => { const have = words(title), want = [...words(term)]; return want.length > 0 && want.every((w) => have.has(w)); };
const hit = (term, x) => ({ id: canonical(x.url), url: x.url, title: x.title, text: x.text || "", source: x.source, time: x.time || Date.now(), outlets: [x.source], topics: [], links: [{ source: x.source, title: x.title, url: x.url }], score: 1, image: "", term });

let turn = 0;
/** One round: every term against the stories already here, and one term (in turn) searched across the web. Returns what's new enough to tell you. */
export async function check(prefs, stories, api) {
  const list = terms(prefs);
  prefs.found = (prefs.found || []).filter((f) => list.includes(f.term));
  prefs.watched = (prefs.watched || []).filter((t) => list.includes(t));
  if (!list.length) return [];
  const got = list.flatMap((term) => stories.filter((s) => matches(s.title, term)).map((s) => hit(term, s)));
  const term = list[turn++ % list.length];
  let searched = prefs.watchWeb === false;
  if (!searched) try {
    const r = await api(`api/research?only=news&q=${encodeURIComponent(term)}`);
    for (const x of [...(r.news || []), ...(r.talk || [])]) if (matches(x.title, term)) got.push(hit(term, { ...x, source: x.site || "news.ycombinator.com" }));
    searched = !r.silent?.length;
  } catch { /* offline or busy: the next round tries again */ }
  const have = new Set(prefs.found.map((f) => f.id)), added = got.filter((f) => !have.has(f.id) && have.add(f.id));
  prefs.found = [...added, ...prefs.found].sort((a, b) => b.time - a.time).slice(0, 60);
  const news = added.filter((f) => prefs.watched.includes(f.term));      // the first look at a term is a catch-up, not an alert
  if (searched && !prefs.watched.includes(term)) prefs.watched.push(term);
  return news;
}

/** Things you keep opening that you aren't watching yet, written the way the headlines write them. */
export function suggestions(prefs, stories) {
  const taken = new Set(terms(prefs).flatMap((t) => [...words(t)])), spelled = new Map();
  for (const s of [...stories, ...(prefs.saved || [])]) for (const raw of s.title.split(/[^\p{L}\p{N}.+-]+/u)) for (const w of words(raw)) if (!spelled.has(w)) spelled.set(w, raw.replace(/[.+-]+$/, ""));
  return Object.entries(prefs.words || {}).filter(([w, n]) => n >= 1 && w.length > 2 && !taken.has(w) && spelled.has(w)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([w]) => spelled.get(w));
}
