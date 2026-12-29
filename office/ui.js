// Small DOM helpers shared by the three editors.
export function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (k in n && k !== "list") n[k] = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter((c) => c != null && c !== false));
  return n;
}

// Toolbar buttons keep the editor's selection: mousedown must not move focus.
export const btn = (label, title, onclick) =>
  el("button", { type: "button", title, "aria-label": title, onclick, onmousedown: (e) => e.preventDefault() }, label);
export const pick = (title, options, onchange) => {
  const s = el("select", { title, "aria-label": title, onchange: () => { onchange(s.value); if (options[0][0] === "") s.value = ""; } },
    options.map(([v, t]) => el("option", { value: v }, t)));
  return s;
};
export const color = (title, value, onchange) => el("input", { type: "color", title, "aria-label": title, value, oninput: (e) => onchange(e.target.value) });
export const group = (...kids) => el("div", { className: "group" }, ...kids);

export function ask(title, fields, ok = "OK") {
  const d = document.getElementById("dialog");
  const inputs = fields.map((f) => f.options
    ? el("select", { name: f.name }, f.options.map(([v, t]) => el("option", { value: v, selected: v === f.value }, t)))
    : el("input", { name: f.name, value: f.value ?? "", type: f.type || "text" }));
  return new Promise((done) => {
    const close = (v) => { d.close(); done(v); };
    const form = el("form", { onsubmit: (e) => { e.preventDefault(); close(Object.fromEntries(inputs.map((i) => [i.name, i.value]))); } },
      el("h2", {}, title), fields.map((f, i) => el("label", {}, f.label, inputs[i])),
      el("div", { className: "row" }, el("button", { type: "button", onclick: () => close(null) }, "Cancel"), el("button", { className: "primary" }, ok)));
    d.replaceChildren(form);
    d.oncancel = () => done(null);
    d.showModal();
  });
}

export function chooseFile(accept) {
  return new Promise((done) => {
    const i = el("input", { type: "file", accept, onchange: () => done(i.files[0]) });
    i.click();
  });
}
export function chooseFiles(accept) {
  return new Promise((done) => {
    const i = el("input", { type: "file", accept, multiple: true, onchange: () => done([...i.files]) });
    i.click();
  });
}
export const dataURL = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
export function download(name, blob) {
  const a = el("a", { href: URL.createObjectURL(blob), download: name.replace(/[\\/:*?"<>|]+/g, "-") });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// Undo history of JSON snapshots, for the editors that own their data model.
export function history(data, restore) {
  const stack = [JSON.stringify(data())];
  let at = 0;
  const go = (step) => { if (stack[at + step] != null) { at += step; restore(JSON.parse(stack[at])); } };
  return {
    push() { const s = JSON.stringify(data()); if (s === stack[at]) return; stack.length = at + 1; stack.push(s); if (stack.length > 60) stack.shift(); at = stack.length - 1; },
    undo: () => go(-1), redo: () => go(1),
  };
}
