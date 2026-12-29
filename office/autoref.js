// Auto reference: turns the links and DOIs in a file into a numbered reference list, and suggests
// sources for claims that have none. Long files are worked through a few lookups at a time.
import { cite, SOURCES } from "./research.js";
import { sentences } from "./read.js";
import { terms } from "./brain.js";

export function findRefs(text) {
  const out = new Map();
  for (const m of text.matchAll(/\b(10\.\d{4,9}\/[^\s"<>]+)|\bhttps?:\/\/[^\s"<>()]+(?:\([^\s"<>()]*\))?[^\s"<>().,;]/g)) {
    const raw = m[0].replace(/[.,;:)\]]+$/, ""), doi = /10\.\d{4,9}\/[^\s"<>]+/.exec(raw)?.[0];
    out.set(doi ? doi.toLowerCase() : raw, { raw, doi, url: doi ? "https://doi.org/" + doi : raw });
  }
  return [...out.values()];
}
// sentences that state something checkable and have no citation beside them
export const needsSource = (text) => sentences(text).filter((s) => s.length > 40 && /\d+(\.\d+)?\s?%|\b\d{4}\b.*\b(study|survey|report|census)\b|\b(studies|research|evidence|experts|scientists) (show|suggest|say|found|agree)/i.test(s) && !/\([^)]*\b(19|20)\d\d[a-z]?\)|\[\d+\]|https?:/.test(s));

async function byDoi(doi) {
  const r = await fetch("https://api.crossref.org/works/" + encodeURIComponent(doi), { signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error("not found");
  const i = (await r.json()).message;
  return { title: i.title?.[0] || doi, authors: (i.author || []).map((a) => [a.family, a.given]).filter((a) => a[0]), year: i.issued?.["date-parts"]?.[0]?.[0], venue: i["container-title"]?.[0] || "", doi, url: i.URL };
}
export async function buildReferences(text, { style = "APA", lookup = byDoi, search = SOURCES.papers, limit = 40, onStep = () => {} } = {}) {
  const refs = findRefs(text).slice(0, limit), out = [];
  for (let i = 0; i < refs.length; i += 4) {
    onStep(`Looking up references ${i + 1} to ${Math.min(i + 4, refs.length)} of ${refs.length}`);
    out.push(...(await Promise.all(refs.slice(i, i + 4).map(async (ref) => {
      const found = ref.doi ? await lookup(ref.doi).catch(() => null) : null;
      return { ...ref, entry: found ? cite(found, style) : `${new URL(ref.url).hostname.replace(/^www\./, "")}. (n.d.). ${ref.url} (details not found: check this one)` };
    }))));
  }
  const claims = [];
  for (const claim of needsSource(text).slice(0, 6)) {
    onStep("Finding sources for claims");
    const found = await search(terms(claim).slice(0, 7).join(" ")).catch(() => []);
    claims.push({ claim, options: found.slice(0, 2).map((f) => ({ entry: cite(f, style), url: f.url, title: f.title })) });
  }
  return { refs: out, claims };
}
