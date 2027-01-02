// The Premium screen. Every tool works the same way: pick it, see the result, press one button, undo if you like.
import { el, chooseFiles } from "./ui.js";
import { PREMIUM } from "./premium-list.js";

const LOADERS = { sheet: () => import("./premium-sheet.js"), write: () => import("./premium-write.js"), slides: () => import("./premium-slides.js"), pdf: () => import("./premium-pdf.js"), mail: () => import("./premium-mail.js"), cal: () => import("./premium-cal.js") };
const dialog = () => document.getElementById("dialog");
const recent = (app, id) => {
  let all = {};
  try { all = JSON.parse(localStorage.getItem("mosaic-office-premium")) || {}; } catch { /* first time, or storage is off */ }
  if (id) { all[app] = [id, ...(all[app] || []).filter((x) => x !== id)].slice(0, 4); try { localStorage.setItem("mosaic-office-premium", JSON.stringify(all)); } catch { /* full */ } }
  return all[app] || [];
};
export const toolsFor = (app, context) => PREMIUM.filter((t) => t.app === app).map((t) => ({ app: "all", group: "Premium: " + t.group, name: t.name, run: () => openTool(t.id, context) }));

export function openPremium(app, context) {
  const mine = PREMIUM.filter((t) => t.app === app), used = recent(app), d = dialog(), list = el("div", { className: "premium-list" });
  const row = (t) => el("button", { type: "button", onclick: () => openTool(t.id, context) }, el("b", {}, t.name), el("span", {}, t.what));
  const fill = (q) => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean), hit = mine.filter((t) => { const all = `${t.name} ${t.what} ${t.group} ${t.from}`.toLowerCase(); return words.every((w) => all.includes(w)); });
    const groups = new Map();
    if (!words.length && used.length) groups.set("Used lately", used.map((id) => mine.find((t) => t.id === id)).filter(Boolean));
    for (const t of hit) (groups.get(t.group) || groups.set(t.group, []).get(t.group)).push(t);
    list.replaceChildren(...[...groups].flatMap(([g, tools]) => [el("h3", {}, g), ...tools.map(row)]));
    if (!hit.length) list.append(el("p", { className: "dim" }, "Nothing matches. Try a simpler word."));
  };
  const search = el("input", { type: "search", placeholder: `What do you want to do? (${mine.length} tools)`, "aria-label": "Search premium tools", oninput: () => fill(search.value), onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); list.querySelector("button")?.click(); } } });
  d.replaceChildren(el("div", { className: "premium" }, el("header", {}, el("h2", {}, "Premium"), el("button", { type: "button", onclick: () => d.close(), "aria-label": "Close" }, "✕")), search, list));
  d.oncancel = null;
  fill("");
  if (!d.open) d.showModal();
  search.focus();
}

// a small table for previews: first row is the heading
export function grid(rows, { max = 12, mark } = {}) {
  const say = (v) => (v == null ? "" : typeof v === "number" ? String(+v.toPrecision(6)) : String(v));
  const body = rows.slice(1, max + 1);
  return el("div", { className: "premium-table" }, el("table", { className: "files" }, el("thead", {}, el("tr", {}, rows[0].map((h) => el("th", {}, say(h))))),
    el("tbody", {}, body.map((r, i) => el("tr", {}, rows[0].map((_, j) => el("td", { className: mark?.(r, j, i) || "" }, r[j]?.nodeType ? r[j] : say(r[j]))))))),
    rows.length - 1 > max ? el("p", { className: "dim" }, `And ${(rows.length - 1 - max).toLocaleString()} more.`) : null);
}
export const picture = (svg) => { const box = el("div", { className: "premium-chart" }); box.innerHTML = svg; return box; };
export const line = (t, cls = "") => el("p", { className: cls }, t);
export const big = (t) => el("p", { className: "premium-answer" }, t);

let bar = null;
function offerUndo(text, undo) {
  bar?.remove();
  bar = el("div", { className: "premium-done", role: "status" }, el("span", {}, text), undo ? el("button", { type: "button", onclick: () => { mine.remove(); undo(); } }, "Undo") : null, el("button", { type: "button", "aria-label": "Dismiss", onclick: () => mine.remove() }, "✕"));
  const mine = bar;
  document.body.append(bar);
  setTimeout(() => mine.remove(), 15000);
}

function field(f, changed) {
  let node, read;
  if (f.type === "many") {
    const boxes = f.options.map(([v, t]) => { const b = el("input", { type: "checkbox", checked: (f.value || []).includes(v), onchange: changed }); return [v, b, el("label", { className: "premium-check" }, b, t)]; });
    return { row: el("fieldset", { className: "premium-many", name: f.name }, el("legend", {}, f.label), boxes.map((b) => b[2])), read: () => boxes.filter((b) => b[1].checked).map((b) => b[0]) };
  }
  if (f.type === "check") { node = el("input", { type: "checkbox", checked: !!f.value, onchange: changed, name: f.name }); read = () => node.checked; return { row: el("label", { className: "premium-check" }, node, f.label), read }; }
  if (f.type === "file") {
    let files = [];
    const names = el("span", { className: "dim" });
    node = el("button", { type: "button", onclick: async () => { const got = await chooseFiles(f.accept || ""); if (got.length) { files = f.many ? got : got.slice(0, 1); names.textContent = " " + files.map((x) => x.name).join(", "); changed(); } } }, f.label);
    return { row: el("p", {}, node, names), read: () => files };
  }
  if (f.options) { node = el("select", { onchange: changed }, f.options.map(([v, t]) => el("option", { value: v }, t))); node.value = String(f.value ?? f.options[0]?.[0] ?? ""); read = () => node.value; }
  else if (f.type === "text-area") { node = el("textarea", { rows: f.rows || 5, oninput: changed, placeholder: f.hint || "", spellcheck: false }); node.value = f.value ?? ""; read = () => node.value; }
  else if (f.type === "number") { node = el("input", { type: "number", step: "any", value: f.value ?? "", oninput: changed }); read = () => (node.value === "" ? null : +node.value); }
  else { node = el("input", { type: f.type || "text", value: f.value ?? "", placeholder: f.hint || "", oninput: changed }); read = () => node.value; }
  node.name = f.name;
  return { row: el("label", {}, f.label, node), read };
}

// A tool is { fields, make(values) } where make gives { view, apply, ok, done, keep }. make may throw a plain sentence.
export async function openTool(id, context) {
  const t = PREMIUM.find((x) => x.id === id), d = dialog(), x = context();
  const out = el("div", { className: "premium-view", "aria-live": "polite" }, el("p", { className: "dim" }, "One moment…"));
  const go = el("button", { type: "button", className: "primary", hidden: true }), fields = el("div", { className: "premium-fields" });
  d.replaceChildren(el("div", { className: "premium" },
    el("header", {}, el("button", { type: "button", onclick: () => openPremium(t.app, context), "aria-label": "Back to all premium tools" }, "‹"), el("h2", {}, t.name), el("button", { type: "button", onclick: () => d.close(), "aria-label": "Close" }, "✕")),
    el("p", { className: "dim" }, t.what), fields, out, el("div", { className: "row" }, go)));
  d.oncancel = null;
  if (!d.open) d.showModal();
  recent(t.app, id);
  let spec, inputs = [], turn = 0, timer = 0;
  const wrong = (e) => { go.hidden = true; out.replaceChildren(el("p", { className: "premium-note" }, e instanceof TypeError || e instanceof ReferenceError || e instanceof RangeError ? "That did not work with this data." : e.message || String(e))); if (!(e instanceof Hint)) console.warn(id, e); };
  const run = async () => {
    const mine = ++turn;
    try {
      const made = await spec.make(Object.fromEntries(inputs.map(([name, read]) => [name, read()])));
      if (mine !== turn) return;
      out.replaceChildren(...[made.view].flat(9).filter((n) => n != null && n !== false).map((n) => (typeof n === "string" ? line(n) : n)));
      go.hidden = !made.apply;
      go.disabled = false;
      go.textContent = made.ok || "Do it";
      go.onclick = async () => {
        go.disabled = true;
        try {
          const undo = x.before?.(), said = await made.apply();
          if (!made.keep) d.close(); else go.disabled = false;
          offerUndo(typeof said === "string" ? said : made.done || "Done.", made.noUndo ? null : undo);
        } catch (e) { wrong(e); }
      };
    } catch (e) { if (mine === turn) wrong(e); }
  };
  try {
    const mod = await LOADERS[t.app]();
    spec = await mod.TOOLS[id](x);
    const soon = () => { clearTimeout(timer); timer = setTimeout(run, 180); };
    const made = (spec.fields || []).filter(Boolean).map((f) => [f, field(f, soon)]);
    inputs = made.map(([f, i]) => [f.name, i.read]);
    fields.replaceChildren(...made.map(([, i]) => i.row));
    await run();
  } catch (e) { wrong(e); }
}
// something for the person to do, as opposed to a fault
export class Hint extends Error {}
export const need = (ok, text) => { if (!ok) throw new Hint(text); return ok; };
