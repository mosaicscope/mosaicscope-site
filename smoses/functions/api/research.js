// Cloudflare Pages Function: /api/research?q=…
// One question to several free, open catalogues at once: OpenAlex (studies), Open Library and Project
// Gutenberg (books that are legal to read or borrow), GDELT (news worldwide) and Hacker News. No keys.
// Wikipedia is asked by the browser itself (wiki.js), because it limits shared servers.
import { brief, plain, webUrl } from "../../lib/feeds.js";
const e = encodeURIComponent, UA = "SmosesNews/1.0 (feed reader)";

export const PLACES = {
  studies: { name: "OpenAlex", url: (q) => `https://api.openalex.org/works?search=${e(q)}&per-page=6&select=display_name,publication_year,cited_by_count,open_access,primary_location,abstract_inverted_index,authorships,doi`,
    read: (d) => (d.results || []).map((w) => {
      const words = []; for (const [t, at] of Object.entries(w.abstract_inverted_index || {})) for (const i of at) if (i < 400) words[i] = t;
      return { title: plain(w.display_name), url: webUrl(w.open_access?.oa_url) || webUrl(w.doi) || webUrl(w.primary_location?.landing_page_url), free: !!w.open_access?.oa_url, year: Number(w.publication_year) || 0, cited: Number(w.cited_by_count) || 0,
        who: plain(w.authorships?.[0]?.author?.display_name) + (w.authorships?.length > 1 ? " and others" : ""), text: brief(words.filter(Boolean).join(" ").replace(/^abstract\W*/i, ""), 320) };
    }) },
  library: { name: "Open Library", url: (q) => `https://openlibrary.org/search.json?q=${e(q)}&limit=6&fields=key,title,author_name,first_publish_year,ebook_access,ia`,
    read: (d) => (d.docs || []).map((b) => ({ title: plain(b.title), who: plain(b.author_name?.[0]), year: Number(b.first_publish_year) || 0, access: { public: "free", borrowable: "borrow" }[b.ebook_access] || "",
      url: webUrl(b.ebook_access === "public" && b.ia?.[0] ? `https://archive.org/details/${e(b.ia[0])}` : `https://openlibrary.org${b.key}`) })) },
  gutenberg: { name: "Project Gutenberg", url: (q) => `https://gutendex.com/books/?search=${e(q)}`,
    read: (d) => (d.results || []).slice(0, 4).map((b) => ({ title: plain(b.title), who: plain(b.authors?.[0]?.name).replace(/^([^,]+), ([^,(]+).*$/, "$2 $1").trim(), year: 0, access: "free", url: `https://www.gutenberg.org/ebooks/${Number(b.id)}` })) },
  news: { name: "GDELT", url: (q) => `https://api.gdeltproject.org/api/v2/doc/doc?query=${e(`${q.replace(/["()]/g, " ")} sourcelang:english`)}&mode=artlist&maxrecords=12&format=json&timespan=14d&sort=hybridrel`,
    read: (d) => { const seen = new Set(); return (d.articles || []).map((a) => ({ title: plain(a.title).replace(/\s+([-|].*)$/, ""), url: webUrl(a.url), site: plain(a.domain), time: Date.parse(String(a.seendate).replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d).*/, "$1-$2-$3T$4:$5:00Z")) || 0 })).filter((a) => !seen.has(a.title) && seen.add(a.title)).slice(0, 6); } },
  talk: { name: "Hacker News", url: (q) => `https://hn.algolia.com/api/v1/search?query=${e(q)}&tags=story&hitsPerPage=4`,
    read: (d) => (d.hits || []).filter((h) => h.points > 5).map((h) => ({ title: plain(h.title), url: `https://news.ycombinator.com/item?id=${e(h.objectID)}`, points: Number(h.points) || 0, time: (Number(h.created_at_i) || 0) * 1000 })) },
};

export async function research(q, books = false, only = "") {
  const ids = books ? ["library", "gutenberg"] : only === "news" ? ["news", "talk"] : Object.keys(PLACES);
  const got = await Promise.allSettled(ids.map(async (id) => {
    const r = await fetch(PLACES[id].url(q), { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(12000), cf: { cacheTtl: 600, cacheEverything: true } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return PLACES[id].read(await r.json()).filter((x) => x.title && x.url);
  }));
  const of = (id) => got[ids.indexOf(id)]?.value || [], rank = { free: 0, borrow: 1, "": 2 }, seen = new Set();
  const key = (b) => `${b.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").slice(0, 5).join(" ").trim()} ${b.who.split(" ").pop().toLowerCase()}`;
  const shelf = [...of("library").slice(0, books ? 6 : 4), ...of("gutenberg")].sort((a, b) => rank[a.access] - rank[b.access]).filter((b) => !seen.has(key(b)) && seen.add(key(b)));
  return { q, studies: of("studies"), books: shelf.slice(0, books ? 10 : 5), news: of("news"), talk: of("talk"), silent: ids.filter((_, i) => got[i].status === "rejected").map((id) => PLACES[id].name) };
}

export async function onRequestGet({ request }) {
  const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "X-Content-Type-Options": "nosniff", "Cache-Control": status === 200 && !body.silent?.length ? "private, max-age=600" : "no-store" } });
  if (request.headers.get("Sec-Fetch-Site") !== "same-origin") return send({ error: "Open this from Smoses." }, 403);
  const p = new URL(request.url).searchParams, q = (p.get("q") || "").replace(/\s+/g, " ").trim().slice(0, 150);
  if (q.length < 2) return send({ error: "Type something to look up." }, 400);
  return send(await research(q, p.get("books") === "1", p.get("only") || ""));
}
