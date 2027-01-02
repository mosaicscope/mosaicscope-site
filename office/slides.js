// Mosaic Slides: the presentation editor and slideshow.
import { el, btn, pick, color, group, chooseFile, dataURL, download, history } from "./ui.js";
import { toPptx } from "./ooxml.js";
import { slideExtras, pacer } from "./slide-extras.js";

export const THEMES = {
  plain: { bg: "#ffffff", color: "#111111", accent: "#3b7ddd" },
  ink: { bg: "#0e0b0a", color: "#eee4d3", accent: "#f6b62c" },
  ocean: { bg: "#0b2545", color: "#ffffff", accent: "#13c4a3" },
  paper: { bg: "#f7f0e1", color: "#2b2118", accent: "#c0392b" },
  forest: { bg: "#1f3b2c", color: "#f4f1e8", accent: "#c6ff3d" },
};
const box = (text, x, y, w, h, size, more) => ({ type: "text", text, x, y, w, h, size, align: "left", ...more });
export function newSlide(layout = "content", theme = "plain") {
  const t = THEMES[theme] || THEMES.plain, c = { color: t.color };
  const els = {
    title: [box("Presentation title", 80, 160, 800, 130, 54, { ...c, bold: true, align: "center" }), box("Subtitle", 180, 310, 600, 60, 24, { ...c, align: "center" })],
    content: [box("Slide title", 60, 40, 840, 80, 40, { ...c, bold: true }), box("• First point\n• Second point", 60, 140, 840, 350, 26, c)],
    two: [box("Slide title", 60, 40, 840, 80, 40, { ...c, bold: true }), box("• Left", 60, 140, 400, 350, 24, c), box("• Right", 500, 140, 400, 350, 24, c)],
    blank: [],
  }[layout];
  return { bg: t.bg, els, notes: "", transition: "" };
}

function elementNode(e) {
  const n = el("div", { className: "el" });
  Object.assign(n.style, { left: e.x + "px", top: e.y + "px", width: e.w + "px", height: e.h + "px" });
  if (e.type === "image") { if (/^data:image\//.test(e.src)) n.append(el("img", { src: e.src, alt: "" })); return n; }
  if (e.fill) n.style.background = e.fill;
  if (e.type === "ellipse") n.style.borderRadius = "50%";
  const t = el("div", { className: "txt" });
  t.textContent = e.text || "";
  Object.assign(t.style, { fontSize: e.size + "px", color: e.color || "#111", fontWeight: e.bold ? "bold" : "", fontStyle: e.italic ? "italic" : "", textAlign: e.align || "left" });
  n.append(t);
  return n;
}
export function slideNode(s) {
  const n = el("div", { className: "slide" }, s.els.map(elementNode));
  n.style.background = s.bg;
  return n;
}
const fit = (node, host, pad = 0) => {
  const k = Math.max(0.05, Math.min((host.clientWidth - pad) / 960, (host.clientHeight - pad) / 540));
  Object.assign(node.style, { transform: `scale(${k})`, left: (host.clientWidth - 960 * k) / 2 + "px", top: (host.clientHeight - 540 * k) / 2 + "px" });
  return k;
};

export function mountSlides({ doc, view, ribbon, changed }) {
  const deck = doc.data;
  deck.slides ||= [newSlide("title")];
  let at = 0, sel = null, scale = 1, theme = "plain", show = null, copied = null;
  const thumbs = el("div", { className: "thumbs" }), canvas = el("div", { className: "canvas", tabIndex: 0 });
  const notes = el("textarea", { className: "notes", placeholder: "Speaker notes", "aria-label": "Speaker notes", oninput: () => { slide().notes = notes.value; changed(); }, onchange: () => hist.push() });
  const slide = () => deck.slides[at];
  const hist = history(() => deck, (d) => { deck.slides = d.slides; at = Math.min(at, deck.slides.length - 1); sel = null; draw(); changed(); });
  const commit = () => { hist.push(); draw(); changed(); };

  function drawThumbs() {
    thumbs.replaceChildren(...deck.slides.map((s, i) => el("button", { className: "thumb", draggable: true, "aria-current": String(i === at), "aria-label": `Slide ${i + 1}`,
      onclick: () => { at = i; sel = null; draw(); },
      ondragstart: (e) => e.dataTransfer.setData("text/slide", i),
      ondragover: (e) => e.preventDefault(),
      ondrop: (e) => { e.preventDefault(); const from = e.dataTransfer.getData("text/slide"); if (from === "") return; deck.slides.splice(i, 0, ...deck.slides.splice(+from, 1)); at = i; commit(); },
    }, el("span", { className: "dim" }, String(i + 1)), el("span", { className: "mini" }, slideNode(s)))));
  }
  let node = null;
  function select(e) {
    sel = e;
    [...node.children].forEach((n, i) => {
      const on = slide().els[i] === e;
      n.classList.toggle("on", on);
      n.querySelector(".handle")?.remove();
      if (on) n.append(el("span", { className: "handle" }));
    });
  }
  function draw() {
    node = slideNode(slide());
    canvas.replaceChildren(node);
    scale = fit(node, canvas, 32);
    notes.value = slide().notes || "";
    select(slide().els.includes(sel) ? sel : null);
    drawThumbs();
  }
  function editText(e) {
    if (e.type === "image") return;
    const n = node.children[slide().els.indexOf(e)], t = n.querySelector(".txt");
    n.classList.add("editing");
    t.contentEditable = "plaintext-only";
    t.focus();
    getSelection().selectAllChildren(t);
    t.addEventListener("input", () => { e.text = t.innerText.replace(/\n$/, ""); changed(); });
    t.addEventListener("blur", () => { n.classList.remove("editing"); t.contentEditable = "false"; hist.push(); drawThumbs(); }, { once: true });
  }
  canvas.addEventListener("pointerdown", (ev) => {
    const n = ev.target.closest(".el");
    if (!n) { document.activeElement.blur(); select(null); canvas.focus(); return; }
    if (n.classList.contains("editing")) return;
    ev.preventDefault();
    document.activeElement.blur();
    const e = slide().els[[...node.children].indexOf(n)], again = e === sel;
    const resize = ev.target.classList.contains("handle");
    select(e);
    canvas.focus();
    const start = { x: ev.clientX, y: ev.clientY, ...{ ex: e.x, ey: e.y, w: e.w, h: e.h } };
    let moved = false;
    const move = (m) => {
      const dx = (m.clientX - start.x) / scale, dy = (m.clientY - start.y) / scale;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      if (resize) { e.w = Math.max(20, Math.round(start.w + dx)); e.h = Math.max(20, Math.round(start.h + dy)); }
      else { e.x = Math.round(start.ex + dx); e.y = Math.round(start.ey + dy); }
      Object.assign(n.style, { left: e.x + "px", top: e.y + "px", width: e.w + "px", height: e.h + "px" });
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", () => { removeEventListener("pointermove", move); if (moved) { hist.push(); drawThumbs(); changed(); } else if (again) editText(e); }, { once: true });
  });
  canvas.addEventListener("dblclick", () => sel && editText(sel));
  canvas.addEventListener("keydown", (e) => {
    if (e.target !== canvas) return;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && k === "z") { e.preventDefault(); e.shiftKey ? hist.redo() : hist.undo(); }
    else if (mod && k === "y") { e.preventDefault(); hist.redo(); }
    else if (mod && k === "c" && sel) copied = structuredClone(sel);
    else if (mod && k === "v" && copied) { e.preventDefault(); const c = { ...copied, x: copied.x + 20, y: copied.y + 20 }; slide().els.push(c); sel = c; commit(); }
    else if (!sel) return;
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); slide().els.splice(slide().els.indexOf(sel), 1); sel = null; commit(); }
    else if (e.key === "Enter") { e.preventDefault(); editText(sel); }
    else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      const d = e.shiftKey ? 10 : 1;
      sel.x += e.key === "ArrowLeft" ? -d : e.key === "ArrowRight" ? d : 0;
      sel.y += e.key === "ArrowUp" ? -d : e.key === "ArrowDown" ? d : 0;
      commit();
    }
  });
  const style = (patch) => { if (!sel) return; Object.assign(sel, patch); commit(); };
  const add = (e) => { slide().els.push(e); sel = e; commit(); };
  async function image() {
    const f = await chooseFile("image/png,image/jpeg,image/gif");
    if (!f) return;
    const src = await dataURL(f), img = new Image();
    img.onload = () => { const k = Math.min(1, 600 / img.width, 400 / img.height), w = Math.round(img.width * k), h = Math.round(img.height * k); add({ type: "image", src, x: (960 - w) / 2, y: (540 - h) / 2, w, h }); };
    img.src = src;
  }
  const addSlide = (layout) => { deck.slides.splice(++at, 0, newSlide(layout, theme)); sel = null; commit(); };
  function applyTheme(name) {
    theme = name;
    const t = THEMES[name];
    for (const s of deck.slides) { s.bg = t.bg; for (const e of s.els) { if (e.type !== "image") e.color = t.color; if (e.type !== "text" && e.fill) e.fill = t.accent; } }
    commit();
  }
  function order(front) {
    if (!sel) return;
    const i = slide().els.indexOf(sel);
    slide().els.splice(i, 1);
    front ? slide().els.push(sel) : slide().els.unshift(sel);
    commit();
  }

  /* slideshow */
  function present(from) {
    let i = from;
    const pace = deck.pace ? pacer(deck, from) : null;
    const host = el("div", { className: "show", tabIndex: 0, "aria-label": "Slideshow. Arrow keys to move, Escape to leave." });
    const render = () => { const n = slideNode(deck.slides[i]); if (deck.slides[i].transition) n.classList.add(deck.slides[i].transition); host.replaceChildren(n, ...(pace ? [pace.node] : [])); pace?.go(i); fit(n, host); };
    const step = (d) => { if (i + d >= deck.slides.length) return end(); i = Math.max(0, i + d); render(); };
    const end = () => { removeEventListener("resize", render); document.removeEventListener("fullscreenchange", left); host.remove(); show = null; if (document.fullscreenElement) document.exitFullscreen(); at = Math.min(i, deck.slides.length - 1); sel = null; draw(); pace?.stop(); };
    const left = () => { if (!document.fullscreenElement) end(); };
    host.addEventListener("click", (e) => step(e.clientX < innerWidth / 4 ? -1 : 1));
    host.addEventListener("keydown", (e) => {
      if (["ArrowRight", "ArrowDown", " ", "PageDown", "Enter"].includes(e.key)) step(1);
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) step(-1);
      else if (e.key === "Escape") end();
      else if (e.key.toLowerCase() === "t") pace?.toggle();
      e.preventDefault();
    });
    document.body.append(host);
    show = end;
    addEventListener("resize", render);
    host.requestFullscreen?.().then(() => document.addEventListener("fullscreenchange", left)).catch(() => {});
    render();
    host.focus();
  }
  async function exportAs(kind) {
    if (kind === "pptx") download((doc.title || "Presentation") + ".pptx", await toPptx(deck));
  }

  const extras = slideExtras({ deck, index: () => at, commit, slideNode, fit });
  ribbon.append(
    group(btn("↶", "Undo", hist.undo), btn("↷", "Redo", hist.redo)),
    group(pick("New slide", [["", "＋ Slide…"], ["title", "Title slide"], ["content", "Title and content"], ["two", "Two columns"], ["blank", "Blank"]], (v) => v && addSlide(v)),
      btn("Duplicate", "Duplicate slide", () => { deck.slides.splice(at + 1, 0, structuredClone(slide())); at++; sel = null; commit(); }),
      btn("▲", "Move slide up", () => { if (at) { deck.slides.splice(at - 1, 0, ...deck.slides.splice(at, 1)); at--; commit(); } }),
      btn("▼", "Move slide down", () => { if (at < deck.slides.length - 1) { deck.slides.splice(at + 1, 0, ...deck.slides.splice(at, 1)); at++; commit(); } }),
      btn("Delete", "Delete slide", () => { if (deck.slides.length > 1) { deck.slides.splice(at, 1); at = Math.min(at, deck.slides.length - 1); sel = null; commit(); } })),
    group(btn("Text", "Add text box", () => add(box("Text", 330, 230, 300, 80, 28, { color: THEMES[theme].color }))),
      btn("▭", "Add rectangle", () => add({ type: "rect", text: "", x: 360, y: 200, w: 240, h: 140, size: 24, align: "center", color: "#ffffff", fill: THEMES[theme].accent })),
      btn("◯", "Add ellipse", () => add({ type: "ellipse", text: "", x: 390, y: 180, w: 180, h: 180, size: 24, align: "center", color: "#ffffff", fill: THEMES[theme].accent })),
      btn("Picture", "Add picture", image)),
    group(btn("A−", "Smaller text", () => style({ size: Math.max(8, (sel?.size || 24) - 2) })), btn("A+", "Bigger text", () => style({ size: Math.min(200, (sel?.size || 24) + 2) })),
      btn(el("b", {}, "B"), "Bold", () => style({ bold: !sel?.bold })), btn(el("i", {}, "I"), "Italic", () => style({ italic: !sel?.italic })),
      btn("⯇", "Align left", () => style({ align: "left" })), btn("≡", "Centre", () => style({ align: "center" })), btn("⯈", "Align right", () => style({ align: "right" })),
      color("Text colour", "#111111", (c) => style({ color: c })), color("Shape fill", "#3b7ddd", (c) => style({ fill: c })), btn("Front", "Bring to front", () => order(true)), btn("Back", "Send to back", () => order(false))),
    group(color("Slide background", "#ffffff", (c) => { slide().bg = c; commit(); }),
      pick("Theme", [["", "Theme…"], ...Object.keys(THEMES).map((k) => [k, k[0].toUpperCase() + k.slice(1)])], (v) => v && applyTheme(v)),
      pick("Transition", [["", "Transition…"], ["none", "None"], ["fade", "Fade"], ["push", "Push"], ["zoom", "Zoom"]], (v) => { if (v) { slide().transition = v === "none" ? "" : v; commit(); } }),
      pick("Extras", [["", "Extras…"], ...extras.menu.map(([k, name]) => [k, name])], (v) => extras.menu.find(([k]) => k === v)?.[2]()),
      btn("▶ Present", "Start slideshow from this slide", () => present(at)),
      pick("Download", [["", "Download…"], ["pptx", "PowerPoint (.pptx)"]], (v) => v && exportAs(v))),
  );
  view.append(el("div", { className: "deck" }, thumbs, el("div", { className: "stage" }, canvas, notes)));
  const resize = new ResizeObserver(() => { if (node) scale = fit(node, canvas, 32); });
  resize.observe(canvas);
  draw();
  const texts = () => deck.slides.flatMap((s) => s.els.filter((e) => e.type !== "image" && e.text).map((e) => e.text));
  const api = {
    type: "slides",
    premium: () => {
      const was = structuredClone(deck.slides), on = at;
      return {
        deck, at, sel: slide().els.includes(sel) ? sel : null, title: () => doc.title, theme: THEMES[theme], slideNode, commit,
        goto: (i, e) => { at = Math.max(0, Math.min(i, deck.slides.length - 1)); sel = e || null; draw(); },
        before: () => () => { deck.slides = was; at = on; sel = null; commit(); },
      };
    },
    text: () => texts().join("\n"),
    selection: () => sel?.text || "",
    replace: (t) => (sel ? style({ text: t }) : api.insert(t)),
    insert: (t) => add(box(t, 180, 200, 600, 140, 28, { color: THEMES[theme].color })),
    insertHTML: (h) => { const d = new DOMParser().parseFromString(h, "text/html"); api.insert(d.body.innerText); },
    transform: (fn) => { for (const e of sel ? [sel] : slide().els) if (e.type !== "image" && e.text) e.text = fn(e.text); commit(); },
    tools: [
      ...extras.tools,
      ["Slides", "Fit text to its box", () => { for (const n of node.children) { const e = slide().els[[...node.children].indexOf(n)], t = n.querySelector(".txt"); if (!t || !e.text) continue; let size = 120; t.style.fontSize = size + "px"; t.style.justifyContent = "flex-start"; while (size > 10 && (t.scrollHeight > t.clientHeight || t.scrollWidth > t.clientWidth)) t.style.fontSize = (size -= 2) + "px"; if (e === sel || !sel) e.size = size; } commit(); }],
      ["Slides", "Add slide numbers", () => { deck.slides.forEach((s, i) => { s.els = s.els.filter((e) => !e.number); s.els.push(box(String(i + 1), 880, 495, 60, 32, 14, { align: "right", number: true, color: s.els.find((e) => e.color)?.color })); }); commit(); }],
      ["Slides", "Same transition on every slide", () => { for (const s of deck.slides) s.transition = slide().transition; commit(); }],
      ["Slides", "Same background on every slide", () => { for (const s of deck.slides) s.bg = slide().bg; commit(); }],
      ["Slides", "Centre the selected item", () => sel && style({ x: Math.round((960 - sel.w) / 2), y: Math.round((540 - sel.h) / 2) })],
      ["Slides", "Fill the slide with the selected item", () => style({ x: 0, y: 0, w: 960, h: 540 })],
      ["Slides", "Line items up on the left", () => { if (!sel) return; for (const e of slide().els) if (e.type === "text") e.x = sel.x; commit(); }],
      ["Slides", "Add an agenda slide", () => { const s = newSlide("content", theme); s.els[0].text = "Agenda"; s.els[1].text = deck.slides.slice(1).map((x) => "• " + (x.els.find((e) => e.text && e.size >= 34)?.text || "")).filter((x) => x.length > 2).join("\n"); s.bg = slide().bg; for (const e of s.els) e.color = deck.slides[0].els.find((e) => e.color)?.color || e.color; deck.slides.splice(1, 0, s); commit(); }],
      ["Slides", "Start slideshow from the beginning", () => present(0)],
      ["Slides", "Print speaker notes", () => { const w = deck.slides.map((s, i) => `Slide ${i + 1}\n${s.notes || ""}`).join("\n\n"); download((doc.title || "notes") + " notes.txt", new Blob([w])); }],
    ],
  };
  return { api, destroy: () => { resize.disconnect(); show?.(); }, refresh: () => { at = Math.min(at, deck.slides.length - 1); const id = sel && slide().els.indexOf(sel); if (document.activeElement?.isContentEditable) return drawThumbs(); sel = null; void id; draw(); } };
}
