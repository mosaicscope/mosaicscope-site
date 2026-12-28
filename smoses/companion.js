// The helper: one box for sums, words, claims and questions. It works out which one you mean, does it, and shows where the answer came from.
import { calculate, pretty } from "./calc.js";
import { checkClaim, grounded, pick } from "./ask.js";
import { lookUpWord } from "./dict.js";
import { askWiki } from "./wiki.js";
import { askGoogle } from "./google.js";
import { words } from "./engine.js";
import { countPrimes } from "./bench.js";

const SIZE = { thousand: 1e3, million: 1e6, billion: 1e9 };
/** What kind of question is this? */
export function route(q) {
  const t = q.trim().replace(/\s+/g, " "), low = t.toLowerCase().replace(/[?.!]+$/, "");
  const sum = calculate(t); if (sum) return { kind: "sum", ...sum };
  const p = low.match(/primes?\b.*?\b(?:below|under|up to|less than|before)\s+(?:a |an |one )?([\d,.]*)\s*(thousand|million|billion)?$/);
  if (p && (p[1] || p[2])) return { kind: "primes", n: (Number(p[1].replace(/,/g, "")) || 1) * (SIZE[p[2]] || 1) };
  const w = low.match(/^(?:define|definition of|(?:what(?:'s| is) )?the (?:meaning|definition) of|meaning of) (?:the word )?["“]?([\w' -]{1,40}?)["”]?$/) || low.match(/^what does ["“]?([\w' -]{1,40}?)["”]? mean$/);
  if (w) return { kind: "word", word: w[1] };
  const c = t.match(/^(?:fact[- ]?check|is it true(?: that)?|check (?:if|whether|that))[:\s]+(.{8,})$/i);
  if (c) return { kind: "claim", claim: c[1].replace(/\?$/, "") };
  return { kind: "question" };
}

export function companion(app) {
  const { el, key, link, spans, pages, prefs, brain, nameOf, log } = app;
  const show = (id) => nameOf(id).replace(/ (News|World)$/, "");
  const say = (job, text) => { job.busy = text; app.redraw(job.story); };
  let last = null;

  /** Pages worth reading for this question: what you're looking at, your own websites, then Wikipedia. */
  async function gather(q, about, job, wide) {
    const out = [], want = words(q);
    if (about && !about.tool) {
      const job2 = pages.get(about.id); if (!about.whole && !job2?.page) await app.scan(about);
      const page = pages.get(about.id)?.page; out.push({ source: show(about.source), url: about.url, body: page?.body.length ? page.body : [{ kind: "text", text: `${about.title}. ${about.text}` }] });
    }
    if (about?.tool) out.push(...(pages.get(about.id)?.used || []));
    say(job, "Reading what your websites say");
    const near = app.stories().map((s) => { const have = words(`${s.title} ${s.text}`); return { s, n: [...want].filter((w) => have.has(w)).length }; }).filter((x) => x.n >= Math.min(2, want.size) && x.n).sort((a, b) => b.n - a.n).slice(0, 4);
    const wikiQ = q.replace(/^(who|what|when|where|why|how)('s| is| are| was| were| did| does| do| many| much| long| old)*\s+(the |a |an )?/i, "").replace(/\?$/, "");
    const [reads, wiki, more] = await Promise.all([
      Promise.all(near.map(({ s }) => (s.whole ? { body: [{ kind: "text", text: s.text }] } : app.getPage(s.url)).then?.((p) => p, () => null) ?? { body: [{ kind: "text", text: s.text }] })),
      askWiki(wikiQ), wide ? app.api(`api/research?q=${encodeURIComponent([...want].join(" ").slice(0, 120) || q)}`).catch(() => null) : null]);
    near.forEach(({ s }, i) => out.push({ source: show(s.source), url: s.url, body: reads[i]?.body?.length ? reads[i].body : [{ kind: "text", text: `${s.title}. ${s.text}` }] }));
    for (const w of wiki || []) out.push({ source: "Wikipedia", url: w.url, body: [{ kind: "text", text: w.text }] });
    if (more?.news.length) { say(job, "Reading news from around the world"); const got = await Promise.all(more.news.slice(0, 4).map((n) => app.getPage(n.url).then((p) => ({ source: n.site, url: n.url, body: p.body }), () => null))); out.push(...got.filter((p) => p?.body.length)); }
    if (more) for (const s of more.studies) if (s.text) out.push({ source: `Study, ${s.year}`, url: s.url, body: [{ kind: "text", text: s.text }] });
    return out;
  }

  const tasks = {
    async sum(job, r) { job.big = r.answer; job.speak = [`That's ${r.answer}.`]; },
    async primes(job, r) {
      if (r.n > 1e10) { job.lead = "That one's too big for me. Try up to 10 billion."; job.speak = [job.lead]; return; }
      say(job, "Your computer is working it out"); log(`Working out primes below ${pretty(r.n)} using your computer's processor`, "busy");
      const t = performance.now(), n = await countPrimes(r.n), s = (performance.now() - t) / 1000;
      job.big = pretty(n); job.lead = `There are ${pretty(n)} prime numbers below ${pretty(r.n)}. Your computer checked every number in ${s < 1 ? "under a second" : `${s.toFixed(1)} seconds`}.`; job.speak = [job.lead];
    },
    async word(job, r) {
      const got = await lookUpWord(r.word); job.story.title = r.word;
      if (!got?.length) { job.lead = got ? `“${r.word}” isn't in the dictionary. Check the spelling.` : "The dictionary didn't answer. Try again in a moment."; job.speak = [job.lead]; return; }
      job.word = got; job.link = [`https://en.wiktionary.org/wiki/${encodeURIComponent(r.word)}`, "Full entry on Wiktionary"];
      job.speak = [`${r.word}.`, ...got.slice(0, 2).map((p) => `${p.part}: ${p.means[0].text}`)];
    },
    async claim(job, r, about) {
      const used = (job.used = await gather(r.claim, about, job, true)), c = (job.check = checkClaim(r.claim, used));
      job.story.title = r.claim; job.lead = c.say; job.link = [`https://toolbox.google.com/factcheck/explorer/search/${encodeURIComponent(r.claim)}`, "See what professional fact-checkers have published"];
      const first = c.backs[0] || c.disputes[0] || c.differs[0]; job.speak = [c.say, ...(first ? [`${first.source} says: ${first.text}`] : [])];
      if (prefs.google) try { say(job, "Asking Google to check it too"); job.google = await askGoogle(prefs.google, `Fact-check this claim. Say whether reliable sources support it, dispute it, or don't settle it, and why: "${r.claim}"`); job.speak = [job.google.text]; } catch (e) { job.note = e.message; }
    },
    async question(job, _, about, q) {
      const thin = about && words(q).size < 2, ask = thin ? `${q} ${about.title}` : q;
      if (prefs.google) {
        say(job, "Searching Google for the answer"); log("Asked Google's helper to search for an answer", "busy");
        const p = about && !about.tool ? pages.get(about.id)?.page : null;
        try { job.google = await askGoogle(prefs.google, about ? `${q}\n(This is about: ${about.title})` : q, { lines: p ? p.body : [] }); if (job.google.text) { job.speak = [job.google.text]; return; } } catch (e) { job.note = e.message; }
      }
      job.used = await gather(ask, about, job, false); let lines = pick(ask, job.used);
      if (lines.length < 2) { job.used.push(...(await gather(ask, null, job, true))); lines = pick(ask, job.used); }
      if (!lines.length) { job.lead = "I couldn't find a good answer to that in free sources."; job.retry = q; job.speak = [job.lead]; return; }
      job.lines = lines; job.speak = lines.slice(0, 3).map((l, i) => (i && l.source === lines[i - 1].source ? l.text : `${l.source} says: ${l.text}`));
      if (prefs.brain) {
        say(job, brain.is === "ready" ? "Thinking it over on this computer" : "Waking the helper on this computer");
        const ready = await Promise.race([brain.load(prefs.brain), new Promise((r) => setTimeout(r, 60000, false))]);
        // whatever it writes has to be backed by the lines above, word for word and number for number, or it isn't shown
        const text = ready ? grounded(await brain.ask(ask, lines), ask, lines) : "";
        if (text) { job.lead = text; job.byAi = true; job.speak = [text]; } else if (!ready) job.note = brain.why || "The helper is still starting, so here's what the sources say.";
      }
    },
  };

  async function ask(q, { aloud = false, about = null } = {}) {
    q = String(q || "").trim(); if (!q) return guide(about);
    const r = route(q), s = app.page({ id: `ask ${Date.now()}`, title: q }), job = { story: s, busy: "Looking for the answer", about };
    pages.set(s.id, job); app.open(s); last = s; app.caption("Looking for the answer");
    try { await tasks[r.kind](job, r, about, q); } catch { job.lead = "Something went wrong finding that. Try again."; job.speak = [job.lead]; }
    job.busy = ""; app.redraw(s); app.caption(job.big || "Here's what I found."); log(`Answered: ${s.title.slice(0, 70)}`);
    if (aloud) app.play(s);
    return job;
  }
  /** The empty helper page: what to try, for this story or in general. */
  function guide(about = null) {
    const s = app.page({ id: `ask guide ${about?.id || ""}`, title: about ? "Ask about this story" : "Ask me anything" });
    pages.set(s.id, { story: s, about, guide: about ? [["Why did this happen?"], ["Who is involved?"], ["What happens next?"], [`Fact check: ${about.title}`, "Fact check the headline"]] : [["What is a solar storm?"], ["15 percent of 80"], ["5 miles in km"], ["Define ephemeral"], ["Is it true that goldfish have a three second memory?"], ["How many primes below 100 million"]], speak: ["Ask me anything."] });
    app.open(s);
  }
  const from = (l) => el("span", { className: "who" }, l.url ? link(l.url, l.source) : l.source);
  const list = (title, rows) => (rows?.length ? [el("h4", { textContent: title }), el("ul", { className: "others" }, ...rows.map((l) => el("li", {}, ...spans(l.text), from(l))))] : []);
  function draw(s) {
    const job = pages.get(s.id) || {}, c = job.check, box = el("input", { type: "text", placeholder: "Ask something else", autocomplete: "off", spellcheck: true, enterKeyHint: "send" });
    box.setAttribute("aria-label", "Ask something else");
    const form = el("form", { className: "adder", onsubmit(e) { e.preventDefault(); if (box.value.trim()) ask(box.value, { about: job.about || (last && !job.guide ? s : null) }); } }, box, el("button", { className: "key key--live", type: "submit", textContent: "Ask" }));
    const g = job.google, chips = g?.chips ? el("iframe", { className: "chips", title: "Google Search suggestions", sandbox: "allow-popups allow-popups-to-escape-sandbox", srcdoc: `<base target="_blank">${g.chips}` }) : null;
    return [
      el("h2", { className: "line", textContent: s.title }), job.about ? el("p", { className: "who", textContent: `About: ${job.about.title}` }) : null,
      job.busy ? el("p", { className: "scanbar is-busy", textContent: job.busy }) : null, job.note ? el("p", { className: "scanbar", textContent: job.note }) : null,
      job.big ? el("p", { className: "big line", textContent: job.big }) : null,
      g?.text ? el("div", { className: "copy" }, ...g.text.split(/\n+/).filter(Boolean).map((t) => el("p", {}, ...spans(t)))) : null,
      g?.text ? el("p", { className: "who", textContent: "Written by Google Gemini from a live search. It can be wrong, so check the sources." }) : null, chips,
      ...(g?.sources.length ? [el("h4", { textContent: "Where Google looked" }), el("ul", { className: "others" }, ...g.sources.map((x) => el("li", {}, link(x.url, x.title))))] : []),
      job.lead ? el("div", { className: "copy" }, el("p", { className: c ? `verdict is-${c.verdict}` : "" }, ...spans(job.lead))) : null,
      job.byAi ? el("p", { className: "who", textContent: "Written by the AI on this computer, then checked against the lines below." }) : null,
      ...(job.word || []).flatMap((p) => [el("h4", { textContent: p.part }), el("ol", { className: "means" }, ...p.means.map((m) => el("li", {}, ...spans(m.text), m.example ? el("span", { className: "who", textContent: m.example }) : null)))]),
      ...list("What the sources say", job.lines), ...(c ? [...list("Backs it up", c.backs), ...list("Disputes it", c.disputes), ...list("Different numbers", c.differs), ...list("Related, but doesn't settle it", c.near)] : []),
      job.link ? link(...job.link) : null, job.retry ? key("Research it instead", () => app.lookUp(job.retry)) : null,
      !job.busy && !job.guide && job.speak ? el("div", { className: "acts" }, key("Listen", () => app.play(s))) : null,
      job.guide ? el("div", { className: "tries" }, ...job.guide.map(([q, text]) => key(text || q, () => ask(q, { about: job.about })))) : null,
      job.busy ? null : form,
    ].filter(Boolean);
  }
  return { ask, guide, draw, last: () => last };
}
