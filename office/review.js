// Comments, tracked changes, version history, and headers and footers for documents.
import { el, ask } from "./ui.js";
import { show } from "./tools.js";
import { sanitize } from "./sanitize.js";

// Word-level difference: [[" " | "-" | "+", word]]
export function diffWords(a, b) {
  const x = a.split(/(\s+)/).filter(Boolean), y = b.split(/(\s+)/).filter(Boolean);
  let s = 0, e = 0;
  while (s < x.length && x[s] === y[s]) s++;
  while (e < x.length - s && e < y.length - s && x[x.length - 1 - e] === y[y.length - 1 - e]) e++;
  const p = x.slice(s, x.length - e), q = y.slice(s, y.length - e), out = x.slice(0, s).map((w) => [" ", w]);
  if (p.length * q.length > 4e6) out.push(...p.map((w) => ["-", w]), ...q.map((w) => ["+", w]));
  else {
    const t = Array.from({ length: p.length + 1 }, () => new Uint32Array(q.length + 1));
    for (let i = p.length - 1; i >= 0; i--) for (let j = q.length - 1; j >= 0; j--) t[i][j] = p[i] === q[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    for (let i = 0, j = 0; i < p.length || j < q.length; ) {
      if (i < p.length && j < q.length && p[i] === q[j]) out.push([" ", p[i++], j++]);
      else if (j < q.length && (i >= p.length || t[i][j + 1] > t[i + 1][j])) out.push(["+", q[j++]]);
      else out.push(["-", p[i++]]);
    }
  }
  return out.concat(x.slice(x.length - e).map((w) => [" ", w])).map(([k, w]) => [k, w]);
}
const paragraphsOf = (html) => { const d = document.createElement("div"); d.innerHTML = sanitize(html); return [...d.children].map((c) => ({ html: c.outerHTML, text: c.textContent })); };
// Pair up paragraphs: unchanged ones anchor the list, the runs between them are changes.
export function changes(before, after) {
  const same = [];
  const t = Array.from({ length: before.length + 1 }, () => new Uint32Array(after.length + 1));
  for (let i = before.length - 1; i >= 0; i--) for (let j = after.length - 1; j >= 0; j--) t[i][j] = before[i].html === after[j].html ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  for (let i = 0, j = 0; i < before.length || j < after.length; ) {
    if (i < before.length && j < after.length && before[i].html === after[j].html) { same.push({ old: [before[i++]], now: [after[j++]], changed: false }); continue; }
    let last = same.at(-1);
    if (!last?.changed) same.push((last = { old: [], now: [], changed: true }));
    if (j < after.length && (i >= before.length || t[i][j + 1] >= t[i + 1][j])) last.now.push(after[j++]); else last.old.push(before[i++]);
  }
  return same;
}

export function review({ doc, page, save }) {
  const data = doc.data;
  const track = () => {
    if (data.baseline == null) { data.baseline = page.innerHTML; save(); show("Track changes is on", "Edit as usual. Choose “Review changes” to accept or reject each change."); }
    else show("Track changes is already on", "Choose “Review changes”.");
  };
  function reviewChanges() {
    if (data.baseline == null) return show("Track changes is off", "Turn it on first.");
    const groups = changes(paragraphsOf(data.baseline), paragraphsOf(page.innerHTML));
    const finish = () => {
      const html = (list) => list.flatMap((g) => g.now.map((p) => p.html)).join("");
      page.innerHTML = sanitize(html(groups)) || "<p><br></p>";
      data.baseline = groups.some((g) => g.changed) ? groups.flatMap((g) => (g.changed ? g.old : g.now).map((p) => p.html)).join("") : null;
      save(); render();
    };
    function render() {
      const open = groups.filter((g) => g.changed);
      if (!open.length) { data.baseline = null; save(); return show("Review complete", "Every change has been dealt with. Track changes is now off."); }
      show(`${open.length} change${open.length > 1 ? "s" : ""}`, open.map((g) => el("div", { className: "change" },
        el("p", {}, diffWords(g.old.map((p) => p.text).join("\n"), g.now.map((p) => p.text).join("\n")).map(([k, w]) => (k === "+" ? el("ins", {}, w) : k === "-" ? el("del", {}, w) : w))),
        el("button", { className: "primary", onclick: () => { g.changed = false; finish(); } }, "Accept"), " ",
        el("button", { onclick: () => { g.now = g.old; g.changed = false; finish(); } }, "Reject"))));
    }
    render();
  }
  async function comment() {
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed || !page.contains(s.anchorNode)) return show("Comment", "Select some words first.");
    const range = s.getRangeAt(0).cloneRange(), quote = s.toString().slice(0, 80);
    const v = await ask("New comment", [{ name: "who", label: "Your name", value: localStorage.getItem("mosaic-office-name") || "" }, { name: "text", label: "Comment" }], "Add");
    if (!v?.text) return;
    localStorage.setItem("mosaic-office-name", v.who);
    const id = "c" + Date.now().toString(36);
    const mark = el("mark", { id });
    mark.append(range.extractContents());
    range.insertNode(mark);
    (data.comments ||= []).push({ id, who: v.who || "Me", text: v.text, quote, at: Date.now(), replies: [], done: false });
    save();
  }
  function comments() {
    const list = data.comments || [];
    show(`Comments (${list.filter((c) => !c.done).length} open)`, list.length ? list.map((c) => el("div", { className: "change" },
      el("p", {}, el("b", {}, c.who), ` on “${c.quote}”${c.done ? " · resolved" : ""}`), el("p", {}, c.text), c.replies.map((r) => el("p", { className: "dim" }, `${r.who}: ${r.text}`)),
      el("button", { onclick: () => { document.getElementById("dialog").close(); page.querySelector("#" + CSS.escape(c.id))?.scrollIntoView({ block: "center" }); } }, "Show"), " ",
      el("button", { onclick: async () => { const v = await ask("Reply", [{ name: "text", label: "Reply" }]); if (v?.text) { c.replies.push({ who: localStorage.getItem("mosaic-office-name") || "Me", text: v.text }); save(); } comments(); } }, "Reply"), " ",
      el("button", { onclick: () => { c.done = !c.done; save(); comments(); } }, c.done ? "Reopen" : "Resolve"), " ",
      el("button", { onclick: () => { const m = page.querySelector("#" + CSS.escape(c.id)); m?.replaceWith(...m.childNodes); list.splice(list.indexOf(c), 1); save(); comments(); } }, "Delete"))) : "No comments yet. Select words and choose “Add a comment”.");
  }
  async function headerFooter() {
    const v = await ask("Header and footer", [{ name: "header", label: "Header text", value: data.header || "" }, { name: "footer", label: "Footer text", value: data.footer || "" }, { name: "numbers", label: "Page numbers", value: data.numbers ? "1" : "", options: [["", "Off"], ["1", "In the footer"]] }]);
    if (v) { Object.assign(data, { header: v.header, footer: v.footer, numbers: !!v.numbers }); save(); }
  }
  return { track, reviewChanges, comment, comments, headerFooter };
}
