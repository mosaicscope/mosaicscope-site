// Every piece of HTML that did not come from typing (imports, paste, cloud) goes through here.
const TAGS = new Set("P DIV BR SPAN B STRONG I EM U S STRIKE SUB SUP H1 H2 H3 H4 H5 H6 UL OL LI BLOCKQUOTE PRE CODE A IMG TABLE THEAD TBODY TR TD TH HR FONT NAV MARK".split(" "));
const DROP = new Set("SCRIPT STYLE IFRAME OBJECT EMBED TEMPLATE META LINK TITLE HEAD SVG MATH NOSCRIPT FORM INPUT BUTTON TEXTAREA SELECT VIDEO AUDIO".split(" "));
const STYLES = ["line-height", "color", "background-color", "font-family", "font-size", "font-weight", "font-style", "text-decoration-line", "text-align", "margin-left", "width", "height", "vertical-align"];
const LOOKS = new Set(["", "bare", "$", "£", "€", "%"]);
// the versions kept behind a wording; each one is cleaned again before it is shown
export const waysOf = (json) => { try { const w = JSON.parse(json); return Array.isArray(w) ? w.filter((x) => typeof x === "string").slice(0, 8) : []; } catch { return []; } };
const safeUrl = (u, img) => (img ? /^(data:image\/(png|jpe?g|gif|webp|bmp);|https:)/i : /^(https?:|mailto:|#)/i).test(u.trim());

export function sanitize(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const clean = (node, out) => {
    for (const c of node.childNodes) {
      if (c.nodeType === 3) { out.append(c.data); continue; }
      if (c.nodeType !== 1) continue;
      const tag = c.tagName.toUpperCase();
      if (DROP.has(tag)) continue;
      if (!TAGS.has(tag)) { clean(c, out); continue; }
      const n = document.createElement(tag);
      for (const p of STYLES) { const v = c.style.getPropertyValue(p); if (v && !/url\s*\(/i.test(v)) n.style.setProperty(p, v); }
      if (tag === "A" && safeUrl(c.getAttribute("href") || "", false)) { n.setAttribute("href", c.getAttribute("href")); n.rel = "noopener noreferrer"; }
      if (tag === "IMG") { if (!safeUrl(c.getAttribute("src") || "", true)) continue; n.setAttribute("src", c.getAttribute("src")); n.alt = c.alt; if (+c.getAttribute("width")) n.width = +c.getAttribute("width"); }
      if (tag === "HR" && c.classList.contains("break")) n.className = "break";
      if (tag === "NAV") n.setAttribute("contenteditable", "false");
      if (tag === "FONT") for (const a of ["face", "size", "color"]) if (c.hasAttribute(a)) n.setAttribute(a, c.getAttribute(a));
      for (const a of ["colspan", "rowspan", "id"]) if (/^[\w-]+$/.test(c.getAttribute(a) || "")) n.setAttribute(a, c.getAttribute(a));
      if (/^[\w-]+$/.test(c.getAttribute("data-b") || "")) n.setAttribute("data-b", c.getAttribute("data-b"));
      if (tag === "SPAN" && c.dataset.sum && c.dataset.sum.length <= 200) {
        const { live = "", fmt = "" } = c.dataset;
        n.dataset.live = /^\w{0,40}$/.test(live) ? live : ""; n.dataset.sum = c.dataset.sum; n.dataset.fmt = LOOKS.has(fmt) ? fmt : "";
        n.setAttribute("contenteditable", "false");
      }
      if (tag === "SPAN" && c.dataset.ways) {
        const ways = waysOf(c.dataset.ways), at = +c.dataset.way;
        if (ways.length && ways[at] != null) { n.dataset.ways = JSON.stringify(ways); n.dataset.way = at; }
      }
      clean(c, n);
      out.append(n);
    }
  };
  const out = document.createElement("div");
  clean(doc.body, out);
  return out.innerHTML;
}
