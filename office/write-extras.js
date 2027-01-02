// Write extras: live numbers, spare wordings, cuttings and sentence rhythm.
import { el, btn, ask } from "./ui.js";
import { show } from "./tools.js";
import { sanitize, waysOf } from "./sanitize.js";
import { evaluator, tokenize, literal, FErr } from "./formula.js";

/* ---------- live numbers: figures in a sentence that work each other out ---------- */
export const cleanName = (s) => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\W+/g, "_").replace(/^_+|_+$/g, "").replace(/^(?=\d)/, "n").slice(0, 40);
const cleanSum = (s) => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/^=/, "").replace(/^[£€$]\s*(?=[\d.])/, "");

// items: [{ name, sum }]. Sums use the spreadsheet's own formula engine; names stand for the other items.
export function workOut(items) {
  const at = new Map();
  items.forEach((x, i) => { const k = x.name?.toLowerCase(); if (k && !at.has(k)) at.set(k, i); });
  const cells = {};
  const bad = new Set();
  items.forEach((x, i) => {
    const sum = cleanSum(x.sum);
    if (typeof literal(sum) === "number") { cells["A" + (i + 1)] = { v: sum }; return; }
    try {
      const t = tokenize(sum);
      if (!t.length) throw new FErr("#ERROR!");
      cells["A" + (i + 1)] = { v: "=" + t.map((k, j) => {
        if (k.type === "name" && t.slice(j + 1).find((n) => n.type !== "ws")?.text === "(") return k.text;
        if (k.type !== "name" && k.type !== "ref") return k.text;
        const to = at.get(k.text.toLowerCase());
        if (to == null) throw new FErr("#NAME?");
        return "A" + (to + 1);
      }).join("") };
    } catch { bad.add(i); cells["A" + (i + 1)] = { v: "=nothing" }; }
  });
  const value = evaluator({ sheets: [{ name: "S", cells }] });
  return items.map((_, i) => { const v = bad.has(i) ? null : value(0, "A" + (i + 1)); return typeof v === "number" ? v : null; });
}
export function showNumber(v, fmt) {
  if (v == null) return "?";
  if (fmt === "bare") return String(+v.toFixed(2));
  if (fmt === "%") return +(v * 100).toFixed(1) + "%";
  const n = Math.abs(v).toLocaleString("en-US", fmt && v % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 2 });
  return (v < 0 ? "-" : "") + (fmt || "") + n;
}
// how far one notch of a drag moves a number
export function notch(v, fmt) {
  if (fmt === "%") return 0.01;
  if (v % 1) return 10 ** -Math.min(2, (String(v).split(".")[1] || "").length);
  return Math.max(1, 10 ** (Math.floor(Math.log10(Math.abs(v) || 1)) - 1));
}
const written = (v, fmt) => (fmt === "%" ? +(v * 100).toPrecision(12) + "%" : String(+v.toPrecision(12)));
const LOOKS = [["", "1,234.5"], ["bare", "1234.5"], ["$", "$1,234"], ["£", "£1,234"], ["€", "€1,234"], ["%", "12%"]];

/* ---------- rhythm: how long each sentence is next to its neighbours ---------- */
export const band = (words) => (words <= 8 ? 1 : words <= 18 ? 2 : words <= 30 ? 3 : 4);
export function rhythm(counts) {
  if (counts.length < 4) return { run: null, note: "Write four sentences or more to see a rhythm." };
  let best = { from: 0, length: 1 };
  for (let i = 0; i < counts.length; i++) {
    let lo = counts[i], hi = lo, j = i + 1;
    while (j < counts.length && Math.max(hi, counts[j]) - Math.min(lo, counts[j]) <= 4) { lo = Math.min(lo, counts[j]); hi = Math.max(hi, counts[j]); j++; }
    if (j - i > best.length) best = { from: i, length: j - i };
  }
  if (best.length >= 4) return { run: best, note: `Sentences ${best.from + 1} to ${best.from + best.length} are all about the same length, which can sound flat. Try cutting one short or joining two.` };
  const long = counts.filter((n) => n > 30).length;
  return { run: null, note: long ? `The lengths vary well. ${long} ${long > 1 ? "sentences run" : "sentence runs"} past 30 words.` : "The lengths vary well." };
}

const BLOCK = "p,li,h1,h2,h3,h4,h5,h6,blockquote,pre,td,th,div";
function sentencesIn(page) {
  const cut = new Intl.Segmenter(undefined, { granularity: "sentence" }), out = [];
  const blocks = new Map(), walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const b = n.parentElement.closest(BLOCK) || page;
    if (!b.closest("nav,h1,h2,h3,h4,h5,h6")) (blocks.get(b) || blocks.set(b, []).get(b)).push(n);
  }
  for (const nodes of blocks.values()) {
    const text = nodes.map((n) => n.data).join("");
    const spot = (i) => { for (const n of nodes) { if (i <= n.length) return [n, i]; i -= n.length; } return [nodes.at(-1), nodes.at(-1).length]; };
    for (const { segment, index } of cut.segment(text)) {
      const words = (segment.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
      if (!words) continue;
      const range = document.createRange();
      range.setStart(...spot(index + segment.length - segment.trimStart().length));
      range.setEnd(...spot(index + segment.trimEnd().length));
      out.push({ text: segment.trim(), words, range });
    }
  }
  return out;
}

// a copy of the page with nothing behind the words: for files and text that leave the app
export function withoutWordings(root) {
  for (const s of root.querySelectorAll("[data-ways]")) s.replaceWith(...s.childNodes);
  return root;
}
export function finished(page) {
  const copy = withoutWordings(page.cloneNode(true));
  for (const s of copy.querySelectorAll("[data-sum]")) s.replaceWith(s.textContent);
  return copy.innerHTML;
}

export function writeExtras({ doc, page, save, restore, cmd, selection }) {
  const dialog = document.getElementById("dialog");
  const nearest = (selector) => { const n = getSelection().anchorNode, e = n && (n.nodeType === 1 ? n : n.parentElement); return e && page.contains(e) ? e.closest(selector) : null; };

  // back to typing, just after the piece you were changing
  const caretAfter = (n) => { if (!n.isConnected || dialog.open) return; page.focus(); const r = document.createRange(); r.setStartAfter(n); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };

  /* live numbers */
  const lives = () => [...page.querySelectorAll("[data-sum]")];
  function settle() {
    const nodes = lives(), seen = new Set();
    if (!nodes.length) return;
    for (const n of nodes) {
      const name = n.dataset.live.toLowerCase();
      // a pasted copy of a named number follows the first one
      if (name && seen.has(name)) { n.dataset.sum = n.dataset.live; n.dataset.live = ""; }
      seen.add(name);
    }
    workOut(nodes.map((n) => ({ name: n.dataset.live, sum: n.dataset.sum }))).forEach((v, i) => {
      const t = showNumber(v, nodes[i].dataset.fmt);
      if (nodes[i].textContent !== t) nodes[i].textContent = t;
    });
  }
  const plain = (n) => { const v = literal(cleanSum(n.dataset.sum)); return typeof v === "number" ? v : null; };
  async function liveNumber(node) {
    if (!node) restore();
    const s = getSelection(), range = !node && s.rangeCount && page.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
    const picked = node ? "" : selection().trim(), names = lives().map((n) => n.dataset.live).filter((n) => n && n !== node?.dataset.live);
    const guess = /^([$£€])/.exec(picked)?.[1] || (/%$/.test(picked) ? "%" : /^\d{4}$/.test(picked) ? "bare" : "");
    const v = await ask(node ? "Change this live number" : "Live number", [
      { name: "sum", label: names.length ? `Number, or a sum using ${names.slice(0, 6).join(", ")}` : "Number (or a sum, once you have named some numbers)", value: node ? node.dataset.sum : typeof literal(cleanSum(picked)) === "number" ? cleanSum(picked) : "" },
      { name: "name", label: "Name, so other numbers can use it", value: node?.dataset.live || "" },
      { name: "fmt", label: "Show as", value: node ? node.dataset.fmt : guess, options: LOOKS }], node ? "Change" : "Insert");
    if (!v?.sum?.trim()) return;
    const name = cleanName(v.name);
    if (name && names.some((n) => n.toLowerCase() === name.toLowerCase())) return show("That name is taken", `There is already a live number called ${name}. Pick another name, or use ${name} inside a sum.`);
    if (workOut([...lives().filter((n) => n !== node).map((n) => ({ name: n.dataset.live, sum: n.dataset.sum })), { name, sum: v.sum }]).at(-1) == null)
      return show("That does not work out", names.length ? `Use numbers, + - * / and these names: ${names.join(", ")}.` : "Type a number first, give it a name, then use that name in the next one.");
    if (node) {
      const was = node.dataset.live;
      Object.assign(node.dataset, { sum: cleanSum(v.sum), live: name, fmt: v.fmt });
      // other sums keep working when a number is renamed
      if (was && name && was !== name) for (const n of lives()) if (plain(n) == null) n.dataset.sum = tokenize(n.dataset.sum).map((t) => (/name|ref/.test(t.type) && t.text.toLowerCase() === was.toLowerCase() ? name : t.text)).join("");
    } else {
      const span = el("span", { "data-live": name, "data-sum": cleanSum(v.sum), "data-fmt": v.fmt, contentEditable: "false" }, "0");
      // placed by hand: insertHTML moves pieces that cannot be typed in
      const spot = range || document.createRange(), gap = document.createTextNode("\u00a0");
      if (!range) { spot.selectNodeContents(page.lastElementChild || page); spot.collapse(false); }
      spot.deleteContents();
      spot.insertNode(span);
      const next = span.nextSibling;
      if (!(next?.nodeType === 3 && /^[\s.,;:!?)]/.test(next.data))) span.after(gap);
      page.focus();
      if (gap.isConnected) s.collapse(gap, 1); else s.collapse(next, 0);
    }
    settle();
    save();
  }
  async function allNumbers() {
    const nodes = lives();
    if (!nodes.length) return show("Live numbers", "None in this document yet. Choose “Live number” to add one, then drag it sideways to change it.");
    const v = await ask("Live numbers", nodes.map((n, i) => ({ name: "n" + i, label: `${n.dataset.live || "No name"} · now ${n.textContent}`, value: n.dataset.sum })), "Work it out");
    if (!v) return;
    nodes.forEach((n, i) => { if (v["n" + i].trim()) n.dataset.sum = cleanSum(v["n" + i]); });
    settle();
    save();
  }
  function grab(e) {
    const n = e.target.closest?.("[data-sum]");
    if (!n || e.button) return;
    e.preventDefault();
    const from = plain(n), x = e.clientX, fmt = n.dataset.fmt;
    let moved = false;
    const move = (m) => {
      if (from == null || (!moved && Math.abs(m.clientX - x) < 5)) return;
      moved = true;
      document.body.classList.add("dragging");
      const step = notch(from, fmt) / (m.shiftKey && fmt !== "%" ? 10 : 1);
      n.dataset.sum = written(from + step * Math.round((m.clientX - x) / 6), fmt);
      settle();
    };
    const up = (u) => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
      document.body.classList.remove("dragging");
      if (moved) { save(); caretAfter(n); } else if (u.type === "pointerup") liveNumber(n).finally(() => caretAfter(n));
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  }
  page.addEventListener("pointerdown", grab);
  page.addEventListener("pointerover", (e) => { const n = e.target.closest?.("[data-sum]"); if (n && !n.title) n.title = plain(n) == null ? `Worked out from ${n.dataset.sum}. Click to change.` : "Drag sideways to change. Click to edit."; });

  /* wordings: several versions of the same words, one showing */
  let menu = null;
  const shut = () => { menu?.remove(); menu = null; };
  const textOf = (html) => { const d = el("div"); d.innerHTML = sanitize(html); return d.textContent; };
  const keep = (span) => { const ways = waysOf(span.dataset.ways); ways[+span.dataset.way] = span.innerHTML; return ways; };
  function flip(span, i) {
    const ways = keep(span);
    span.dataset.ways = JSON.stringify(ways);
    span.dataset.way = i;
    span.innerHTML = sanitize(ways[i]);
    settle();
    save();
  }
  async function wording(span) {
    shut();
    if (!span?.dataset) { restore(); span = nearest("[data-ways]"); }
    const s = getSelection(), range = s.rangeCount && page.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null;
    if (!span) {
      const home = (n) => (n.nodeType === 1 ? n : n.parentElement).closest(BLOCK);
      if (!range || range.collapsed) return show("Another wording", "Select the words you are unsure about first. Both versions stay in place, and you can switch between them.");
      if (home(range.startContainer) !== home(range.endContainer)) return show("Another wording", "Select words inside one paragraph.");
      if (range.cloneContents().querySelector("[data-ways]")) return show("Another wording", "Part of that already has other wordings. Click it to see them.");
    } else if (waysOf(span.dataset.ways).length >= 8) return show("Another wording", "Eight wordings is the most one place can hold.");
    const now = span ? span.textContent : range.toString();
    const v = await ask("Another wording", [{ name: "text", label: `Instead of “${now.length > 80 ? now.slice(0, 80) + "…" : now}”`, value: now }], "Add");
    if (!v?.text.trim() || v.text === now) return;
    const extra = el("i", {}, v.text).innerHTML;
    if (!span) {
      span = el("span");
      span.append(range.extractContents());
      range.insertNode(span);
      span.dataset.ways = JSON.stringify([span.innerHTML]);
      span.dataset.way = 0;
    }
    const ways = [...keep(span), extra];
    span.dataset.ways = JSON.stringify(ways);
    flip(span, ways.length - 1);
    caretAfter(span);
  }
  function openMenu(span) {
    shut();
    const ways = keep(span), at = +span.dataset.way, box = span.getBoundingClientRect();
    menu = el("div", { className: "choices line ways", role: "group", "aria-label": "Wordings" },
      ways.map((w, i) => { const b = btn(textOf(w), `Use wording ${i + 1}`, () => { shut(); flip(span, i); caretAfter(span); }); b.setAttribute("aria-pressed", String(i === at)); return b; }),
      btn("+ Another", "Add another wording", () => wording(span)),
      btn("Keep only this", "Drop the other wordings", () => { shut(); span.replaceWith(...span.childNodes); save(); }));
    document.body.append(menu);
    menu.style.left = Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, box.left)) + "px";
    menu.style.top = (box.bottom + 6 + menu.offsetHeight > innerHeight ? Math.max(8, box.top - menu.offsetHeight - 6) : box.bottom + 6) + "px";
  }
  page.addEventListener("click", (e) => { const s = e.target.closest?.("[data-ways]"); if (s && !e.target.closest("[data-sum]") && getSelection().isCollapsed) openMenu(s); });
  const away = (e) => menu && !menu.contains(e.target) && shut();
  const escape = (e) => e.key === "Escape" && shut();
  document.addEventListener("pointerdown", away);
  document.addEventListener("keydown", escape);
  document.addEventListener("scroll", away, true);
  // the spare wordings are yours: text copied elsewhere carries only the one showing
  const copy = (e) => {
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed) return;
    const box = el("div");
    box.append(s.getRangeAt(0).cloneContents());
    if (!box.querySelector("[data-ways]")) return;
    e.preventDefault();
    e.clipboardData.setData("text/html", withoutWordings(box).innerHTML);
    e.clipboardData.setData("text/plain", s.toString());
    if (e.type === "cut") { cutting(s.toString()); cmd("delete"); }
  };
  page.addEventListener("copy", copy);
  page.addEventListener("cut", copy);

  /* cuttings: longer pieces you delete are kept on this device. Like old versions they are never synced or shared. */
  function cutting(text) {
    text = text.trim();
    const list = (doc.cuttings ||= []);
    if (text.length < 20 || list.at(-1)?.text === text) return;
    list.push({ at: Date.now(), text: text.slice(0, 20000) });
    if (list.length > 40) list.shift();
  }
  const removed = () => { const s = getSelection(); if (s.rangeCount && !s.isCollapsed && page.contains(s.anchorNode)) cutting(s.toString()); };
  page.addEventListener("beforeinput", (e) => { if (/^(delete|insert)/.test(e.inputType)) removed(); });
  page.addEventListener("paste", removed, true);
  function cuttings() {
    const list = doc.cuttings || [];
    show("Cuttings", list.length ? [el("p", { className: "dim" }, "Longer pieces you selected and deleted, newest first. They stay on this device and are left out of sync and sharing."),
      ...[...list].reverse().map((c) => el("div", { className: "change" }, el("p", {}, c.text.length > 280 ? c.text.slice(0, 280) + "…" : c.text), el("p", { className: "dim" }, new Date(c.at).toLocaleString()),
        el("button", { onclick: () => { dialog.close(); restore(); cmd("insertText", c.text); } }, "Put back at the cursor"), " ",
        el("button", { onclick: () => { list.splice(list.indexOf(c), 1); save(); cuttings(); } }, "Throw away"))),
      el("button", { onclick: () => { doc.cuttings = []; save(); cuttings(); } }, "Throw all away")]
      : "Nothing yet. Select a sentence or more and delete it, and it will wait here in case you want it back.");
  }

  /* rhythm */
  let coloured = false, later = 0;
  const wipe = () => { for (let i = 1; i < 5; i++) CSS.highlights?.delete("rhythm-" + i); };
  const paint = () => {
    wipe();
    if (!coloured) return;
    const sets = [[], [], [], []];
    for (const s of sentencesIn(page)) sets[band(s.words) - 1].push(s.range);
    sets.forEach((r, i) => r.length && CSS.highlights.set("rhythm-" + (i + 1), new Highlight(...r)));
  };
  page.addEventListener("input", () => { if (coloured) { clearTimeout(later); later = setTimeout(paint, 400); } });
  function showRhythm() {
    if (!Intl.Segmenter) return show("Rhythm", "This browser cannot split text into sentences. Try an up-to-date one.");
    const all = sentencesIn(page), { run, note } = rhythm(all.map((s) => s.words)), tall = Math.max(1, ...all.map((s) => s.words));
    const bars = el("div", { className: "bars" }, all.slice(0, 400).map((s, i) => {
      const label = `Sentence ${i + 1}, ${s.words} ${s.words === 1 ? "word" : "words"}: ${s.text.slice(0, 80)}`;
      const b = el("button", { className: "rhythm-" + band(s.words) + (run && i >= run.from && i < run.from + run.length ? " flat" : ""), title: label, "aria-label": label,
        onclick: () => { dialog.close(); page.focus(); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(s.range); s.range.startContainer.parentElement.scrollIntoView({ block: "center" }); } });
      b.style.height = Math.max(6, Math.round((s.words / tall) * 120)) + "px";
      return b;
    }));
    show("Rhythm", [el("p", {}, note), all.length ? bars : null,
      el("p", { className: "dim" }, "One bar for each sentence; taller means longer. Yellow is up to 8 words, green up to 18, blue up to 30, red beyond that. Pick a bar to go to the sentence."),
      CSS.highlights ? el("button", { "aria-pressed": String(coloured), onclick: () => { coloured = !coloured; paint(); dialog.close(); } }, coloured ? "Stop colouring the page" : "Colour the page") : null].filter(Boolean));
  }

  settle();
  const menuItems = [["live", "Live number", () => liveNumber()], ["lives", "All live numbers", allNumbers], ["way", "Another wording", () => wording()], ["cut", "Cuttings", cuttings], ["beat", "Rhythm", showRhythm]];
  return {
    settle, menu: menuItems, tools: menuItems.map(([, name, run]) => ["Extras", name, run]),
    destroy() { shut(); coloured = false; clearTimeout(later); wipe(); document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", escape); document.removeEventListener("scroll", away, true); },
  };
}
