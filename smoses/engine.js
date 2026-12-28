// The sifting: takes the raw list from /api/news and turns it into one ranked list of stories.
// Drops the junk, merges the same story from different outlets, sorts it into topics, and ranks it by how many
// outlets run it, how fresh it is and what you've told the app you like. Pure functions, tested in test/news.test.mjs.

const HOUR = 3600e3;
export const MAX_AGE = 72 * HOUR;
/** Investigations take months and stay worth reading, so they're kept for two weeks. Everything else goes after three days. */
export const keepFor = (source) => (source?.keep ? source.keep * 24 * HOUR : source?.desk === "watch" ? 14 * 24 * HOUR : MAX_AGE);
/** Still worth showing: not too old, and not an alert that has run out. */
export const current = (item, source, now = Date.now()) => now - item.time < keepFor(source) && !(item.until && item.until < now);

export const TOPICS = [
  ["alert", "Emergency", /\b(earthquakes?|tsunami|evacuat\w+|state of emergency|wildfires?|hurricane|typhoon|cyclone|volcan\w+|erupt(s|ed|ion)|floods?|flooding|tornado(es)?|blizzard|landslides?|avalanche|stampede|crush|explosions?|(plane|train|air) crash|outbreaks?|epidemic|missiles?|air ?strikes?|terror(ist)? attack|mass shooting|gunman|death toll|power (cut|outage)s?|blackouts?)\b/i],
  ["world", "World", /(?!)/],                 // set by the website, not by words
  ["watch", "Whistleblowers", /\b(whistle-?blow\w*|leaked? (documents?|files?|memos?|emails?|records?|recordings?|cables?)|(internal|secret|confidential) (documents?|files?|memos?|emails?)|cover-?ups?|declassified|unsealed)\b/i],
  ["ai", "AI", /\b(a\.?i\.?|artificial intelligence|openai|chatgpt|anthropic|claude|gemini|deepmind|llms?|copilot|chatbots?|machine learning|neural|deepseek|mistral|midjourney|sora|grok|xai|agentic|superintelligence|deepfakes?)\b/i],
  ["security", "Security", /\b(hack(s|ed|er|ers|ing)?|breach(es|ed)?|malware|ransomware|phishing|vulnerabilit(y|ies)|zero-days?|exploit(s|ed)?|cyber\S*|spyware|botnet|cve-\d+|passwords?|encryption|backdoors?|data leak|scam(s|mers?)?)\b/i],
  ["policy", "Law & policy", /\b(lawsuit|sue[sd]?|suing|court|judge|antitrust|regulat\w+|ban(s|ned)?|senate|congress|parliament|eu|ftc|fcc|ofcom|doj|law|legislation|privacy|surveillance|fine[sd]|tariffs?|copyright|trial|government|minister)\b/i],
  ["business", "Business", /\b(ipo|shares?|stocks?|revenue|earnings|profits?|acqui\w+|merger|buyout|layoffs?|lay(s|ing)? off|job cuts|funding|raises|valuation|billion|investors?|startups?|ceo|market cap)\b/i],
  ["gadgets", "Gadgets", /\b(iphones?|ipads?|macbooks?|airpods|apple watch|android|pixel \d+|galaxy|smartphones?|phones?|laptops?|headphones|earbuds|smartwatch|wearables?|tablets?|camera|tvs?|hands-on|headset|smart glasses|kindle)\b/i],
  ["chips", "Chips & computing", /\b(chips?|chipmakers?|semiconductors?|nvidia|amd|intel|tsmc|gpus?|cpus?|arm|qualcomm|quantum|data cent(er|re)s?|supercomputers?|asml|risc-v)\b/i],
  ["software", "Software & web", /\b(linux|windows|microsoft 365|github|open[- ]source|browser|chrome|firefox|developers?|programming|python|rust|javascript|apps?|software|kernel|database|aws|cloud|outage|api)\b/i],
  ["social", "Social media", /\b(social media|facebook|instagram|tiktok|whatsapp|meta|twitter|elon musk|snapchat|reddit|youtube|bluesky|threads|influencers?|creators?|discord|telegram)\b/i],
  ["space", "Science & space", /\b(nasa|spacex|rocket|starship|satellites?|orbit|moon|mars|astronauts?|scientists?|physics|telescope|starlink|fusion|robots?|robotics|humanoid)\b/i],
  ["cars", "Cars & energy", /\b(tesla|evs?|electric (car|vehicle)s?|robotaxis?|self-driving|waymo|autonomous|batter(y|ies)|charging|solar|rivian|byd|energy grid|nuclear)\b/i],
  ["gaming", "Gaming", /\b(games?|gaming|gamers?|nintendo|switch 2|playstation|ps5|xbox|steam deck|valve|esports|gta)\b/i],
].map(([id, name, re]) => ({ id, name, re }));

// shopping lists, puzzle answers and adverts dressed as news
const JUNK = /\b(best .{0,40}(deals?|gifts?|to buy|you can buy|for 20\d\d)|deals? (of the|we|to|right)|early deals|promo codes?|coupons?|discount codes?|\d+% off|\$\d+ off|save (up to )?\$\d+|off right now|gift (guide|ideas)|lowest price|black friday|cyber monday|prime day|(connections|wordle|strands|crossword|quordle)\b.{0,40}(hints?|answers?|today)|hints and answers|horoscope|sponsored|webinar|podcast:|buying guide)\b/i;
// how-tos and round-ups: fine to browse, but not news, so they sink instead of vanishing
const EVERGREEN = /^(how (to|long|do|does|can)|what (is|are|does)|why (you|your|some)|the (best|purpose|pros)|your .{0,40}(can|should)|tired of|every new|tips?\b|a look back|(the )?\d+ (\w+ ){0,3}(ways?|tips?|things?|ideas?|reasons?|tricks?|apps?|features?|mistakes?|issues?|gadgets?|top|best)\b)|pros and cons|\b(the \d+ (top|best|biggest)|mistakes you|cast guide|spoiler|open thread|here['’]s how|features missing|years? in review|explained|review:|of the biggest)\b/i;
const BIG = /\b(breaking|outage|emergency|recall(s|ed)?|breach|zero-day|banned?|collapse[sd]?|arrest(ed)?|resigns?|steps down|bankrupt\w*|shuts? down|acquires?|merger|antitrust|record|landmark|first ever|unveils?|launches)\b/i;

const STOP = new Set("a an and are as at be been but by can could did do does for from had has have he her here his how i if in into is it its just may more most my new no not now of off on one or our out over says said say she so some than that the their them then there these they this to under up us was we were what when where which who why will with would you your after about against amid before get gets make makes via vs first last year years day week today tech technology company companies report reports set all inside could take takes use using show shows look back big way want wants need needs time people world plan plans launch launches launched".split(" "));

export function words(title) {
  const out = new Set();
  for (let w of title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’']s\b/g, "").replace(/[’']/g, "").match(/[a-z0-9][a-z0-9.+-]*/g) || []) {
    w = w.replace(/[.+-]+$/, "");
    if (STOP.has(w) || (w.length < 2 && !/\d/.test(w))) continue;
    if (w.length > 4) w = w.replace(/(ies)$/, "y").replace(/([^aeiou])(ing|ed)$/, "$1").replace(/([^s])s$/, "$1").replace(/e$/, "");
    out.add(w);
  }
  return out;
}

export const canonical = (url) => { try { const u = new URL(url); return (u.hostname.replace(/^www\./, "") + u.pathname).replace(/\/+$/, ""); } catch { return url; } };

export function topicsOf(item) {
  const hits = TOPICS.map((t) => [t.id, (t.re.test(item.title) ? 3 : 0) + (item.text && t.re.test(item.text) ? 1 : 0)]).filter((h) => h[1]);
  return hits.sort((a, b) => b[1] - a[1]).slice(0, 3).map((h) => h[0]);
}

export const isJunk = (item) => JUNK.test(item.title);

/** Same story, different outlets: headlines and summaries that share enough unusual words. */
const SAME = 0.25;       // tuned on a day of real headlines: lower starts joining unrelated breaches, higher splits true matches
export function cluster(items) {
  const docs = items.map((item) => ({ item, words: words(item.title), more: words(item.text), link: canonical(item.url) }));
  const df = new Map();
  for (const d of docs) for (const w of new Set([...d.words, ...d.more])) df.set(w, (df.get(w) || 0) + 1);
  const n = Math.max(docs.length, 60), idf = (w) => Math.log(1 + n / (df.get(w) || 1));
  for (const d of docs) {
    d.vec = new Map([...d.more].map((w) => [w, idf(w) * 0.45]));
    for (const w of d.words) d.vec.set(w, idf(w));
    const len = Math.sqrt([...d.vec.values()].reduce((s, v) => s + v * v, 0)) || 1;
    for (const [w, v] of d.vec) d.vec.set(w, v / len);
  }
  const alike = (a, b) => {
    if (a.link === b.link) return 1;
    if (Math.abs(a.item.time - b.item.time) > 48 * HOUR) return 0;
    let dot = 0, inTitle = 0, both = 0;
    for (const [w, v] of a.vec) if (b.vec.has(w)) {
      dot += v * b.vec.get(w); both++;
      if (a.words.has(w) && b.words.has(w)) inTitle++;
    }
    if (inTitle < (a.more.size && b.more.size ? 1 : 3) || both < 3) return 0;     // a bare headline needs more in common
    return a.item.source === b.item.source ? dot * 0.55 : dot;                     // one outlet rarely runs the same story twice
  };
  const groups = [], byWord = new Map(), byLink = new Map();
  for (const d of [...docs].sort((a, b) => a.item.time - b.item.time)) {
    const near = new Set();
    if (byLink.has(d.link)) near.add(byLink.get(d.link));
    for (const w of d.words) for (const g of byWord.get(w) || []) near.add(g);
    let best = null, score = SAME;
    for (const g of near) {
      // the average guards against one loose headline chaining unrelated stories together
      const s = g.map((m) => alike(d, m)), top = Math.max(...s), mean = s.reduce((x, y) => x + y, 0) / s.length;
      const v = top === 1 ? 1 : top * 0.7 + mean * 0.3;
      if (v >= score) { best = g; score = v; }
    }
    if (!best) groups.push((best = []));
    best.push(d);
    byLink.set(d.link, best);
    for (const w of d.words) { if (!byWord.has(w)) byWord.set(w, new Set()); byWord.get(w).add(best); }
  }
  return groups.map((g) => g.map((d) => d.item));
}

export const emptyPrefs = () => ({ topics: {}, learned: {}, words: {}, off: [], muted: [], hidden: [], rank: {}, junk: false, freeOnly: false });

export function buildStories(items, sources, prefs = emptyPrefs(), now = Date.now()) {
  const src = new Map(sources.map((s) => [s.id, s])), off = new Set(prefs.off), hidden = new Set(prefs.hidden);
  const muted = prefs.muted.map((m) => m.toLowerCase()).filter(Boolean);
  const usable = items.filter((i) => src.has(i.source) && !off.has(i.source) && current(i, src.get(i.source), now) && (prefs.junk || !isJunk(i))
    && !muted.some((m) => (i.title + " " + i.text).toLowerCase().includes(m)));
  // which newsroom a feed belongs to: BBC News and BBC World are one, and so is a site you added that's already built in
  const names = new Map(sources.map((s) => [s.name, s.site || s.id]).reverse()), newsroom = (id) => src.get(id).site || names.get(src.get(id).name);
  const trust = (id) => src.get(id).weight * (prefs.rank[id] || 1);      // you can put a website first or last
  const stories = [];
  for (const group of cluster(usable)) {
    const weight = (i) => trust(i.source), walled = (i) => !!src.get(i.source).wall;
    if (prefs.freeOnly && group.every(walled)) continue;          // nobody has it for free
    // Hacker News links to other people's reporting, so an outlet's own version leads when there is one
    const lead = [...group].sort((a, b) => (a.source === "hn") - (b.source === "hn") || walled(a) - walled(b) || weight(b) - weight(a) || b.time - a.time)[0];
    if (group.some((i) => hidden.has(canonical(i.url)))) continue;
    // two feeds from one website are still one website
    const outlets = [...new Map([...group].reverse().concat(lead).map((i) => [newsroom(i.source), i.source])).values()].sort((a, b) => (b === lead.source) - (a === lead.source));
    const text = lead.text.length > 60 ? lead.text : group.map((i) => i.text).sort((a, b) => b.length - a.length)[0] || "";
    const desks = new Set(group.map((i) => src.get(i.source).desk).filter((d) => d && d !== "tech"));
    const topics = [...new Set([...topicsOf({ title: group.map((i) => i.title).join(" · "), text }), ...desks])].filter((t) => t !== "alert" || desks.has("alert") || desks.has("world"));
    const newest = Math.max(...group.map((i) => i.time)), hn = group.find((i) => i.source === "hn");
    const age = Math.max(0, now - newest) / HOUR;
    const press = outlets.filter((o) => o !== "hn");
    const reach = press.reduce((s, o) => s + trust(o), 0);
    let score = 1 + reach + Math.max(0, press.length - 1) * 1.6 + Math.log10(1 + (hn?.points || 0)) * 0.7 + (BIG.test(lead.title) ? 0.7 : 0);
    if (!topics.length) score *= 0.4;             // general news from a tech outlet's feed
    if (!press.length) score *= 0.7;              // people are talking about it, but nobody has reported it
    if (EVERGREEN.test(lead.title)) score *= 0.3;
    const like = topics.reduce((s, t, i) => s + ((prefs.topics[t] || 0) * 0.45 + (prefs.learned[t] || 0) * 0.08) / (i + 1), 0);
    const taste = [...words(lead.title)].reduce((s, w) => s + (prefs.words?.[w] || 0), 0);      // words from stories you've picked before
    score *= Math.exp(Math.max(-0.8, Math.min(0.8, taste * 0.06)));
    score *= Math.exp(Math.max(-1.6, Math.min(1.2, like))) * Math.max(...outlets.map((o) => prefs.rank[o] || 1)) **0.8 * Math.pow(0.5, age / (desks.has("watch") ? 60 : 14));
    stories.push({
      id: canonical(lead.url), title: lead.title, url: lead.url, text, source: lead.source,
      image: lead.image || group.find((i) => i.image)?.image || "", time: newest, seen: lead.seen || false, outlets, topics, score,
      points: hn?.points || 0, comments: hn?.comments || 0, discuss: hn?.discuss || "",
      whole: lead.whole || false, page: lead.page || "", urgent: group.some((i) => i.urgent) && age < 24,
      links: [...new Map(group.map((i) => [i.source, { source: i.source, title: i.title, url: i.url }])).values()],
    });
  }
  return stories.sort((a, b) => b.score - a.score);
}

/** The front page: urgent alerts, then the ranking, but no desk gets more than its turn, so world news can't bury tech or the investigations. */
export function frontPage(stories) {
  const lanes = { world: [], watch: [], tech: [] }, used = { world: 0, watch: 0, tech: 0 }, out = stories.filter((s) => s.urgent);
  // official notices that aren't urgent worldwide stay under Emergency unless a newsroom has picked them up
  const quiet = stories.filter((s) => !s.urgent && s.topics.includes("alert") && !s.topics.includes("world"));
  for (const s of stories) if (!s.urgent && !quiet.includes(s)) lanes[s.topics.includes("watch") ? "watch" : s.topics.includes("world") ? "world" : "tech"].push(s);
  while (out.length < stories.length - quiet.length) {
    let best = null, top = -1;
    for (const d in lanes) if (lanes[d].length) { const v = lanes[d][0].score * 0.72 ** (used[d] - Math.min(...Object.keys(lanes).filter((x) => lanes[x].length).map((x) => used[x]))); if (v > top) { best = d; top = v; } }
    out.push(lanes[best].shift()); used[best]++;
  }
  return [...out, ...quiet];
}

/** A short bulletin: the biggest stories, then the best of each desk. */
export function briefing(stories) {
  const front = frontPage(stories), out = front.slice(0, 3);
  for (const [d, n] of [["world", 2], ["tech", 3], ["watch", 2]]) out.push(...front.filter((s) => !out.includes(s) && (d === "tech" ? !s.topics.includes("world") && !s.topics.includes("watch") : s.topics.includes(d))).slice(0, n));
  return out;
}

/** What changed between refreshes. A story counts as seen if any of its links was there before. */
export function freshStories(stories, seenLinks) {
  return stories.filter((s) => !s.links.some((l) => seenLinks.has(canonical(l.url))));
}

/** Learn from what you do, slowly, and never so far that a topic can't come back. */
export function learn(prefs, story, amount) {
  for (const t of story.topics) prefs.learned[t] = Math.max(-10, Math.min(10, (prefs.learned[t] || 0) + amount));
  const seen = (prefs.words ||= {});
  for (const w of words(story.title)) seen[w] = Math.max(-6, Math.min(6, (seen[w] || 0) + amount));
  const all = Object.entries(seen);      // only the strongest are kept, so it never grows without end
  if (all.length > 300) prefs.words = Object.fromEntries(all.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 250));
}

export function ago(time, now = Date.now()) {
  const m = Math.round((now - time) / 60e3);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)} hr ago`;
  const d = Math.round(m / 1440);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}
