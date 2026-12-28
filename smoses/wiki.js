// Wikipedia's own search, asked straight from the browser as its open API allows.
export const readWiki = (d) => Object.values(d?.query?.pages || {}).sort((a, b) => a.index - b.index)
  .map((p) => ({ title: String(p.title || ""), url: /^https:\/\/en\.wikipedia\.org\//.test(p.fullurl) ? p.fullurl : "", text: String(p.extract || "").replace(/\s+/g, " ").trim().slice(0, 1500) })).filter((p) => p.url && p.text.length > 60);
/** Up to three articles, or null if Wikipedia didn't answer. */
export async function askWiki(q) {
  try {
    const r = await fetch(`https://en.wikipedia.org/w/api.php?origin=*&action=query&format=json&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=3&prop=extracts|info&exintro=1&explaintext=1&exlimit=3&inprop=url`, { signal: AbortSignal.timeout(10000) });
    return r.ok ? readWiki(await r.json()) : null;
  } catch { return null; }
}
