// Research from open sources, straight from the browser. Only the search words are sent.
const get = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(4000) }); if (!r.ok) throw new Error("Search failed (" + r.status + ")"); return r.json(); };
const strip = (s) => String(s || "").replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/gi, " ").trim();

export const SOURCES = {
  async papers(q) {
    const d = await get("https://api.crossref.org/works?rows=8&select=title,author,issued,container-title,DOI,URL,abstract,is-referenced-by-count&query=" + encodeURIComponent(q));
    return d.message.items.filter((i) => i.title?.[0]).map((i) => ({ kind: "paper", title: strip(i.title[0]), authors: (i.author || []).map((a) => [a.family, a.given]).filter((a) => a[0]), year: i.issued?.["date-parts"]?.[0]?.[0], venue: i["container-title"]?.[0] || "", url: i.URL, doi: i.DOI, summary: strip(i.abstract).slice(0, 400), cited: i["is-referenced-by-count"] }));
  },
  async medicine(q) {
    const d = await get("https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=8&resultType=core&query=" + encodeURIComponent(q));
    return d.resultList.result.map((i) => ({ kind: "paper", title: strip(i.title), authors: (i.authorString || "").replace(/\.$/, "").split(", ").filter(Boolean).map((a) => [a.split(" ")[0], a.split(" ").slice(1).join("")]), year: i.pubYear, venue: i.journalInfo?.journal?.title || "", url: i.doi ? "https://doi.org/" + i.doi : `https://europepmc.org/article/${i.source}/${i.id}`, doi: i.doi, summary: strip(i.abstractText).slice(0, 400), cited: i.citedByCount }));
  },
  // your own SearXNG server, which can include Google results. It must allow JSON output and this site.
  async searx(q, base) {
    const d = await get(base.replace(/\/+$/, "") + "/search?format=json&q=" + encodeURIComponent(q));
    return (d.results || []).filter((r) => /^https?:/.test(r.url)).slice(0, 8).map((r) => ({ kind: "web", title: strip(r.title), authors: [], venue: r.engine || "Web", url: r.url, summary: strip(r.content).slice(0, 500) }));
  },
  async encyclopedia(q) {
    const d = await get("https://en.wikipedia.org/w/api.php?origin=*&format=json&action=query&generator=search&gsrlimit=6&prop=extracts|info&exintro&explaintext&exsentences=4&inprop=url&gsrsearch=" + encodeURIComponent(q));
    return Object.values(d.query?.pages || {}).sort((a, b) => a.index - b.index).map((p) => ({ kind: "web", title: p.title, authors: [], venue: "Wikipedia", url: p.fullurl, summary: p.extract || "" }));
  },
};
export async function define(word) {
  const d = await get("https://en.wiktionary.org/api/rest_v1/page/definition/" + encodeURIComponent(word.toLowerCase()));
  return (d.en || []).flatMap((p) => p.definitions.slice(0, 3).map((x) => ({ part: p.partOfSpeech, text: strip(x.definition) }))).filter((x) => x.text).slice(0, 6);
}
export async function synonyms(word) {
  const d = await get("https://api.datamuse.com/words?max=14&rel_syn=" + encodeURIComponent(word));
  return d.length ? d.map((x) => x.word) : (await get("https://api.datamuse.com/words?max=14&ml=" + encodeURIComponent(word))).map((x) => x.word);
}

const initials = (g) => String(g || "").split(/[\s.-]+/).filter(Boolean).map((p) => p[0] + ".").join(" ");
export const STYLES = ["APA", "MLA", "Harvard", "Chicago"];
export function cite(s, style = "APA") {
  const year = s.year || "n.d.", a = s.authors || [];
  const apa = a.length ? a.slice(0, 7).map(([f, g]) => (g ? `${f}, ${initials(g)}` : f)).join(", ") : s.venue || "Unknown";
  const where = s.venue && a.length ? ` ${s.venue}.` : "";
  const link = s.doi ? "https://doi.org/" + s.doi : s.url;
  if (style === "MLA") return `${a.length ? a[0].join(", ") + (a.length > 1 ? ", et al" : "") + ". " : ""}“${s.title}.”${where ? where.replace(/\.$/, ",") : ""} ${year}, ${link}.`;
  if (style === "Harvard") return `${apa} (${year}) ‘${s.title}’.${where} Available at: ${link}.`;
  if (style === "Chicago") return `${apa}. ${year}. “${s.title}.”${where} ${link}.`;
  return `${apa} (${year}). ${s.title}.${where} ${link}`;
}
export const inText = (s) => `(${s.authors?.length ? s.authors[0][0] + (s.authors.length > 2 ? " et al." : s.authors.length === 2 ? " & " + s.authors[1][0] : "") : s.title.slice(0, 30)}, ${s.year || "n.d."})`;

// Nothing from the web is used unless it is plainly about what was asked: at least half
// of the subject words (and two, when there are that many) must appear in it.
const ORDER = new Set("make create build give show need want please about slides slide deck presentation power point powerpoint report document chart graph sheet find tell explain what when where which this that with from your have does into some".split(" "));
export function onTopic(query, found) {
  const words = [...new Set(String(query).toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [])].filter((w) => !ORDER.has(w));
  if (!words.length) return [];
  const need = Math.max(Math.ceil(words.length / 2), Math.min(2, words.length));
  return found.filter((f) => { const text = `${f.title} ${f.summary || ""}`.toLowerCase(); return words.filter((w) => text.includes(w.length > 4 ? w.slice(0, -1) : w)).length >= need; });
}
