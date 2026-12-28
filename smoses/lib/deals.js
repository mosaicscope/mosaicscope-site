// The deals monitor's brain, shared by the 10-minute worker and the page. It reads only public feeds that shops publish.
export const SHOPS = [
  { id: "jbhifi", name: "JB Hi-Fi", base: "https://www.jbhifi.co.nz" },
  { id: "computerlounge", name: "Computer Lounge", base: "https://computerlounge.co.nz" },
  { id: "playtech", name: "Playtech", base: "https://www.playtech.co.nz" },
];
export const FEED = "https://www.cheapies.nz/deals/feed";
const MIN_OFF = 0.15, KEEP = 1200, PAGE = 100;
const UA = { "User-Agent": "Mozilla/5.0 (compatible; SmosesDeals/1.0)" };
const day = (t) => new Date(t).toISOString().slice(0, 10);
const money = (v) => Math.round(Number(v) * 100) / 100;

/** Products on one page of a shop's public list. */
export function readShop(shop, json) {
  const out = [];
  for (const p of json.products || []) {
    const v = (p.variants || []).filter((x) => x.available !== false).sort((a, b) => a.price - b.price)[0];
    if (!v) continue;
    const price = money(v.price), was = money(v.compare_at_price || 0), off = was > price ? 1 - price / was : 0;
    out.push({ id: `${shop.id}:${p.id}`, shop: shop.name, title: p.title, url: `${shop.base}/products/${p.handle}`, img: p.images?.[0]?.src || "", kind: p.product_type || "", price, was: off ? was : 0, off });
  }
  return out;
}

const unescape = (s) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&#0?39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Community-posted deals. This is how shops that refuse automated visitors, and deals seen on Facebook, can still show up. */
export function readFeed(xml) {
  return xml.split("<item>").slice(1).map((it) => {
    const tag = (n) => unescape(it.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`))?.[1] || "").trim();
    const meta = (n) => unescape(it.match(new RegExp(`<ozb:meta[^>]*\\s${n}="([^"]*)"`))?.[1] || "");
    const title = tag("title");
    const prices = [...title.matchAll(/\$\s?(\d[\d,]*(?:\.\d+)?)/g)].map((m) => Number(m[1].replace(/,/g, "")));
    const wasM = title.match(/(?:was|rrp|normally)\s*:?\s*A?\$\s?(\d[\d,]*(?:\.\d+)?)/i), pct = title.match(/(\d{1,2})%\s*off/i);
    const price = prices[0] ?? 0, was = wasM ? Number(wasM[1].replace(/,/g, "")) : 0;
    const off = was > price && price ? 1 - price / was : pct ? Number(pct[1]) / 100 : 0;
    return {
      id: `cheapies:${tag("link").split("/").pop()}`, shop: title.match(/@\s*([^@]+)$/)?.[1].trim() || "Community deal", via: "Cheapies",
      title, url: tag("link"), img: meta("image"), kind: tag("category"), price, was: was > price ? was : 0, off,
      posted: Date.parse(tag("pubDate")) || null, ends: Date.parse(meta("expiry")) || null,
      votes: (Number(meta("votes-pos")) || 0) - (Number(meta("votes-neg")) || 0),
    };
  }).filter((d) => d.title && d.url.startsWith("https://") && !/\b(sponsored|promoted|advertisement|paid partnership)\b/i.test(d.title));
}

/** The price record for one shop: every product, on sale or not, as [lowest charged, highest charged, first day seen].
    This is what exposes a made-up "was" price: it has to be a price the shop actually charged. */
export function note(book, seen, now = Date.now()) {
  const today = day(now);
  for (const d of seen) {
    const id = d.id.split(":")[1], old = book[id];
    book[id] = old ? [Math.min(old[0], d.price), Math.max(old[1], d.price), old[2]] : [d.price, d.price, today];
    d.book = book[id];
  }
  return book;
}

/** Is the shop's "was" price real? Judged only from prices Smoses has seen charged. */
export function verdict(d, now = Date.now()) {
  if (!d.was) return null;
  const prices = (d.hist || []).map((h) => h[1]);
  // a shop page or a forum post only ever claims a "was" price; Smoses believes none of it until its own watching confirms it
  if (d.via && !prices.length) return { kind: "unchecked", label: "Not checked yet", text: `Smoses hasn't watched this long enough to know if the claimed $${d.was} “was” price is real` };
  const [low, high, since] = d.book || [Math.min(d.price, ...prices), Math.max(d.price, ...prices), day(d.first || now)];
  const days = Math.max(0, Math.floor((now - Date.parse(since)) / 864e5));
  if (high >= d.was * 0.95) return { kind: "real", label: "Real discount", text: `It really did sell at $${high} while Smoses was watching` };
  if (days < 14) return { kind: "unchecked", label: "Not checked yet", text: `Smoses has watched this for ${days} days. It needs 14 to judge the 'was' price` };
  if (high <= d.price * 1.02) return { kind: "fake", label: "Looks fake", text: `In ${days} days it never sold for more than $${high}, so the $${d.was} 'was' price looks made up` };
  return { kind: "inflated", label: "Inflated", text: `The most it actually sold for in ${days} days was $${high} (low $${low}), not $${d.was}` };
}

/** How much Smoses trusts its own rating of this one: it grows the longer it has watched and the more price changes it has caught, never from the shop's own claim. */
export function confidence(d, now = Date.now()) {
  const days = d.first ? Math.max(0, Math.floor((now - d.first) / 864e5)) : 0;
  const changes = new Set((d.hist || []).map((h) => h[1])).size;
  const score = Math.max(0, Math.min(100, Math.round(Math.min(days / 30, 1) * 60 + Math.min(changes, 8) * 5)));
  const word = score >= 80 ? "very confident" : score >= 50 ? "fairly confident" : score >= 20 ? "still learning" : "just started watching";
  const text = days < 1 ? "Smoses just started watching this one, so take the rating with a grain of salt for now."
    : `Smoses has watched this for ${days} day${days === 1 ? "" : "s"} and caught ${changes} price change${changes === 1 ? "" : "s"}, so it's ${word} in this rating.`;
  return { score, word, days, changes, text };
}

/** Folds what was just seen into the stored record, keeping each item's price history. */
export function merge(state, seen, now = Date.now()) {
  const items = state.items || {}, today = day(now);
  for (const d of seen) {
    const old = items[d.id];
    if (!old && d.off < MIN_OFF && !d.via) continue; // only start following things that are on sale
    const hist = old?.hist || [];
    if (!hist.length || hist[hist.length - 1][1] !== d.price) hist.push([today, d.price]);
    items[d.id] = { ...old, ...d, hist: hist.slice(-30), first: old?.first || now, seen: now };
  }
  const rank = (d) => d.seen + d.off * 3 * 864e5;
  const keep = Object.values(items)
    .filter((d) => now - d.seen < 14 * 864e5 && !(d.ends && d.ends < now))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, KEEP);
  state.items = Object.fromEntries(keep.map((d) => [d.id, d]));
  return state;
}

/** How good a buy is it? A score out of 100 and the reasons in plain words. */
export function rate(d, now = Date.now()) {
  const why = [], hist = d.hist || [], prices = hist.map((h) => h[1]).filter(Boolean);
  const days = d.first ? Math.floor((now - d.first) / 864e5) : 0;
  let score = 35;
  if (d.off) {
    score += Math.min(40, d.off * 80);
    why.push(`${Math.round(d.off * 100)}% under the ${d.via === "your page" ? "usual price on that page" : d.via ? "price quoted in the post" : "shop's own 'was' price"}`);
  }
  if (prices.length > 1) {
    const low = Math.min(...prices), high = Math.max(...prices);
    if (d.price <= low && high > low) { score += 15; why.push(`Lowest price Smoses has seen (it was up to $${high})`); }
    else if (d.price > low) { score -= 20; why.push(`It has been cheaper: $${low}`); }
  } else if (days >= 7) why.push(`Price unchanged for ${days} days, so this may be its usual price`);
  if (days >= 21 && prices.length === 1) score -= 15;
  if (d.votes > 2) { score += Math.min(10, d.votes); why.push(`${d.votes} people voted it up`); }
  if (d.votes < 0) { score -= 20; why.push("People voted it down"); }
  // a claim nobody has been able to check is never a "great buy", and a made-up one is never a good one
  const check = verdict(d, now), trust = confidence(d, now);
  if (check) {
    why.unshift(check.text);
    if (check.kind === "real") score += 5 + Math.round(trust.score / 10);        // the longer it's watched this sell for real, the more it trusts it
    if (check.kind === "unchecked") score = Math.min(score, 55);
    if (check.kind === "inflated") score = Math.min(score, 50);
    if (check.kind === "fake") score = Math.min(score, 25);
  }
  score = Math.max(0, Math.min(100, Math.round(score)));
  return { score, check, trust, word: score >= 75 ? "Great buy" : score >= 60 ? "Good buy" : score >= 45 ? "Fair" : "Check first", why };
}

/** Plain words for anything with a clock on it. */
export function timeLeft(d, now = Date.now()) {
  if (!d.ends) return "";
  const h = (d.ends - now) / 36e5;
  return h <= 0 ? "Ended" : h < 1 ? "Ends within the hour" : h < 24 ? `Ends in ${Math.floor(h)} hours` : h < 72 ? `Ends in ${Math.floor(h / 24)} days` : "";
}

/** One monitoring round: the deal feed and one page of the next shop in turn, so each round stays light and polite.
    `books` reads and writes each shop's price record. */
export async function sweep(state, books, fetcher = fetch, now = Date.now()) {
  state.cursor ||= {};
  state.health ||= {};
  const seen = [];
  const get = async (url) => { const r = await fetcher(url, { headers: UA }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r; };
  const jobs = [
    ["cheapies", "Cheapies", async () => readFeed(await (await get(FEED)).text())],
    ...[SHOPS[(state.turn = ((state.turn ?? -1) + 1) % SHOPS.length)]].map((s) => [s.id, s.name, async () => {
      const page = state.cursor[s.id] || 1, json = await (await get(`${s.base}/products.json?limit=${PAGE}&page=${page}`)).json();
      state.cursor[s.id] = (json.products || []).length < PAGE || page >= 150 ? 1 : page + 1;
      const found = readShop(s, json), book = (await books.get(s.id)) || {};
      note(book, found, now);
      await books.put(s.id, book);
      return found;
    }]),
  ];
  for (const [id, name, run] of jobs) {
    try { seen.push(...await run()); state.health[id] = { name, ok: true, at: now }; }
    catch (e) { state.health[id] = { name, ok: false, at: now, error: String(e.message || e).slice(0, 80) }; }
  }
  state.checked = now;
  return merge(state, seen, now);
}
