// Import and export of .docx, .xlsx and .pptx.
import { zip, unzip } from "./zip.js";
import { parseAddr, literal, FErr, shiftFormula, forExcel } from "./formula.js";
import { dataURL } from "./ui.js";
import { ruleStyle } from "./sheetx.js";

const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
export const esc = (s) => String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const rels = (list) => X + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target, ext]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${esc(target)}"${ext ? ' TargetMode="External"' : ""}/>`).join("")}</Relationships>`;
const WM = "application/vnd.openxmlformats-officedocument.";
const types = (parts) => X + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="gif" ContentType="image/gif"/>${parts.map(([p, t]) => `<Override PartName="/${p}" ContentType="${WM}${t}+xml"/>`).join("")}</Types>`;
const hex = (css) => {
  if (!css) return null;
  if (/^#[0-9a-f]{6}$/i.test(css)) return css.slice(1).toUpperCase();
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(css);
  return m && m[4] !== "0" ? m.slice(1, 4).map((n) => (+n).toString(16).padStart(2, "0")).join("").toUpperCase() : null;
};
// data: URL -> { ext, bytes } for the formats Office accepts.
function media(src) {
  const m = /^data:image\/(png|jpeg|gif);base64,(.*)$/.exec(src || "");
  return m && { ext: m[1], bytes: Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)) };
}
const imageSize = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.width, i.height]); i.onerror = () => ok([200, 150]); i.src = src; });

/* ---------- reading helpers ---------- */
const xml = (files, path) => (files[path] ? new DOMParser().parseFromString(new TextDecoder().decode(files[path]), "application/xml") : null);
const all = (node, name) => (node ? [...node.getElementsByTagNameNS("*", name)] : []);
const kids = (node, name) => [...(node?.children || [])].filter((c) => !name || c.localName === name);
const kid = (node, ...path) => path.reduce((n, name) => kids(n, name)[0], node);
const at = (node, name) => (node ? [...node.attributes].find((a) => a.localName === name)?.value : undefined);
function relations(files, part) {
  const dir = part.slice(0, part.lastIndexOf("/") + 1), out = {};
  for (const r of all(xml(files, dir + "_rels/" + part.slice(dir.length) + ".rels"), "Relationship")) {
    const t = at(r, "Target");
    const path = [];
    for (const s of (t.startsWith("/") ? t.slice(1) : dir + t).split("/")) if (s === "..") path.pop(); else if (s !== ".") path.push(s);
    out[at(r, "Id")] = { target: at(r, "TargetMode") === "External" ? t : path.join("/"), type: at(r, "Type").split("/").pop() };
  }
  return out;
}
const picture = (files, path) => {
  const ext = path?.split(".").pop().toLowerCase().replace("jpg", "jpeg");
  return files[path] && ["png", "jpeg", "gif", "bmp", "webp"].includes(ext) ? dataURL(new Blob([files[path]], { type: "image/" + ext })) : null;
};

/* ---------- Word ---------- */
export async function toDocx(root, meta = {}) {
  const images = [], links = [];
  const run = (text, f) => {
    const p = (f.b ? "<w:b/>" : "") + (f.i ? "<w:i/>" : "") + (f.s ? "<w:strike/>" : "") + (f.color ? `<w:color w:val="${f.color}"/>` : "") +
      (f.size ? `<w:sz w:val="${Math.round(f.size * 2)}"/>` : "") + (f.u ? '<w:u w:val="single"/>' : "") +
      (f.bg ? `<w:shd w:val="clear" w:fill="${f.bg}"/>` : "") + (f.va ? `<w:vertAlign w:val="${f.va}"/>` : "");
    const font = f.font ? `<w:rFonts w:ascii="${esc(f.font)}" w:hAnsi="${esc(f.font)}"/>` : "";
    return `<w:r><w:rPr>${font}${p}</w:rPr><w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  };
  const formatOf = (e, f) => {
    const t = e.tagName, s = e.style, n = { ...f };
    if (t === "B" || t === "STRONG" || t === "TH" || /bold|[6-9]00/.test(s.fontWeight)) n.b = true;
    if (t === "I" || t === "EM" || s.fontStyle === "italic") n.i = true;
    if (t === "U" || t === "A" || s.textDecorationLine.includes("underline")) n.u = true;
    if (t === "S" || t === "STRIKE" || s.textDecorationLine.includes("line-through")) n.s = true;
    if (t === "SUB") n.va = "subscript";
    if (t === "SUP") n.va = "superscript";
    if (t === "A") n.color = "0B57D0";
    n.color = hex(s.color) || hex(e.getAttribute?.("color")) || n.color;
    n.bg = hex(s.backgroundColor) || n.bg;
    n.font = (s.fontFamily || e.getAttribute?.("face") || "").split(",")[0].replace(/["']/g, "") || n.font;
    if (s.fontSize.endsWith("pt")) n.size = parseFloat(s.fontSize);
    else if (s.fontSize.endsWith("px")) n.size = parseFloat(s.fontSize) * 0.75;
    else if (t === "FONT" && e.getAttribute("size")) n.size = [8, 10, 12, 14, 18, 24, 36][e.getAttribute("size") - 1];
    return n;
  };
  async function inline(node, f) {
    if (node.nodeType === 3) return node.data ? run(node.data.replace(/\s*\n\s*/g, " "), f) : "";
    if (node.nodeType !== 1) return "";
    if (node.tagName === "BR") return "<w:r><w:br/></w:r>";
    if (node.tagName === "IMG") {
      const m = media(node.src);
      if (!m) return "";
      const [w, h] = await imageSize(node.src);
      const cx = Math.min(node.width || w, 624), cy = Math.round((cx * h) / w) || 1;
      images.push(m);
      const n = images.length, e = `cx="${cx * 9525}" cy="${cy * 9525}"`;
      return `<w:r><w:drawing><wp:inline><wp:extent ${e}/><wp:docPr id="${n}" name="Picture ${n}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="image${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="img${n}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${e}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    }
    let out = "";
    for (const c of node.childNodes) out += await inline(c, formatOf(node, f));
    const href = node.tagName === "A" && node.getAttribute("href");
    if (href && !href.startsWith("#")) { links.push(href); return `<w:hyperlink r:id="link${links.length}">${out}</w:hyperlink>`; }
    return out;
  }
  const BLOCK = /^(P|DIV|H[1-6]|UL|OL|LI|TABLE|BLOCKQUOTE|PRE|HR|NAV|TBODY|THEAD)$/;
  const para = (runs, o) => {
    const p = (o.style ? `<w:pStyle w:val="${o.style}"/>` : "") + (o.num ? `<w:numPr><w:ilvl w:val="${o.level}"/><w:numId w:val="${o.num}"/></w:numPr>` : "") +
      (o.indent ? `<w:ind w:left="${o.indent}"/>` : "") + (o.align ? `<w:jc w:val="${o.align === "justify" ? "both" : o.align}"/>` : "");
    return `<w:p><w:pPr>${p}</w:pPr>${runs}</w:p>`;
  };
  async function blocks(node, o, f) {
    let out = "", loose = "";
    const flush = () => { if (loose) { out += para(loose, o); loose = ""; } };
    for (const c of node.childNodes) {
      if (c.nodeType !== 1 || !BLOCK.test(c.tagName)) {
        if (c.nodeType === 3 && !c.data.trim() && !loose) continue;
        loose += await inline(c, f);
        continue;
      }
      flush();
      const t = c.tagName, co = { ...o, align: c.style.textAlign || o.align };
      if (c.style.marginLeft) co.indent = Math.round(parseFloat(c.style.marginLeft) * 15);
      if (t === "HR") out += c.className === "break" ? '<w:p><w:r><w:br w:type="page"/></w:r></w:p>' : '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:color="999999"/></w:pBdr></w:pPr></w:p>';
      else if (t === "UL" || t === "OL") out += await blocks(c, { ...co, num: t === "UL" ? 1 : 2, level: o.num ? o.level + 1 : 0 }, f);
      else if (t === "TABLE") {
        const rows = [...c.rows];
        const cols = Math.max(1, ...rows.map((r) => [...r.cells].reduce((a, d) => a + d.colSpan, 0)));
        const side = '<w:val w:val="single"/>';
        out += `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map((s) => `<w:${s} w:val="single" w:sz="4" w:color="999999"/>`).join("")}</w:tblBorders></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${Math.floor(9360 / cols)}"/>`.repeat(cols)}</w:tblGrid>`;
        for (const r of rows) {
          out += "<w:tr>";
          for (const d of r.cells) out += `<w:tc><w:tcPr>${d.colSpan > 1 ? `<w:gridSpan w:val="${d.colSpan}"/>` : ""}</w:tcPr>${(await blocks(d, {}, formatOf(d, f))) || "<w:p/>"}</w:tc>`;
          out += "</w:tr>";
        }
        out += "</w:tbl><w:p/>";
      } else {
        if (/^H[1-6]$/.test(t)) co.style = "Heading" + t[1];
        if (t === "BLOCKQUOTE") co.style = "Quote";
        if (t === "PRE") co.style = "Code";
        if (t === "LI") {
          // a list item may hold its own nested list
          out += await blocks(c, co, formatOf(c, f));
        } else if (t === "PRE") {
          out += para(c.textContent.split("\n").map((l) => run(l, f)).join("<w:r><w:br/></w:r>"), co);
        } else {
          const inner = await blocks(c, co, formatOf(c, f));
          out += inner || para("", co);
        }
      }
    }
    flush();
    return out;
  }
  const body = (await blocks(root, {}, {})) || "<w:p/>";
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="' + REL + '" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
  const style = (id, name, size, extra = "", pPr = "") => `<w:style w:type="paragraph" w:styleId="${id}"${id === "Normal" ? ' w:default="1"' : ""}><w:name w:val="${name}"/>${id === "Normal" ? "" : '<w:basedOn w:val="Normal"/>'}<w:pPr>${pPr}</w:pPr><w:rPr>${extra}<w:sz w:val="${size}"/></w:rPr></w:style>`;
  const level = (i, fmt, text) => `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${text}"/><w:pPr><w:ind w:left="${720 * (i + 1)}" w:hanging="360"/></w:pPr></w:lvl>`;
  const list = (id, fmt, text) => `<w:abstractNum w:abstractNumId="${id}">${Array.from({ length: 9 }, (_, i) => level(i, fmt, text(i))).join("")}</w:abstractNum>`;
  const part = (tag, text, numbers) => X + `<w:${tag} ${NS}><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t xml:space="preserve">${esc(text || "")}${numbers ? " " : ""}</w:t></w:r>${numbers ? '<w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple>' : ""}</w:p></w:${tag}>`;
  const extras = [meta.header && ["hdr", "header", part("hdr", meta.header)], (meta.footer || meta.numbers) && ["ftr", "footer", part("ftr", meta.footer, meta.numbers)]].filter(Boolean);
  const refs = extras.map(([, kind]) => `<w:${kind}Reference w:type="default" r:id="${kind}"/>`).join("");
  const files = {
    "[Content_Types].xml": types([...extras.map(([, kind]) => [`word/${kind}1.xml`, "wordprocessingml." + kind]), ["word/document.xml", "wordprocessingml.document.main"], ["word/styles.xml", "wordprocessingml.styles"], ["word/numbering.xml", "wordprocessingml.numbering"]]),
    "_rels/.rels": rels([["r1", "officeDocument", "word/document.xml"]]),
    "word/document.xml": X + `<w:document ${NS}><w:body>${body}<w:sectPr>${refs}<w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>`,
    "word/styles.xml": X + `<w:styles ${NS}>${style("Normal", "Normal", 22, '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>', '<w:spacing w:after="120"/>')}${[32, 28, 24, 22, 22, 22].map((s, i) => style("Heading" + (i + 1), "heading " + (i + 1), s + 4, "<w:b/>", `<w:outlineLvl w:val="${i}"/>`)).join("")}${style("Quote", "Quote", 22, '<w:i/><w:color w:val="555555"/>', '<w:ind w:left="720"/>')}${style("Code", "Code", 20, '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/>')}</w:styles>`,
    "word/numbering.xml": X + `<w:numbering ${NS}>${list(1, "bullet", () => "•")}${list(2, "decimal", (i) => `%${i + 1}.`)}<w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="2"/></w:num></w:numbering>`,
    "word/_rels/document.xml.rels": rels([["s", "styles", "styles.xml"], ["n", "numbering", "numbering.xml"], ...extras.map(([, kind]) => [kind, kind, kind + "1.xml"]),
      ...images.map((m, i) => ["img" + (i + 1), "image", `media/image${i + 1}.${m.ext}`]), ...links.map((l, i) => ["link" + (i + 1), "hyperlink", l, true])]),
  };
  for (const [, kind, content] of extras) files[`word/${kind}1.xml`] = content;
  images.forEach((m, i) => (files[`word/media/image${i + 1}.${m.ext}`] = m.bytes));
  return zip(files);
}

export async function fromDocx(blob) {
  const files = await unzip(blob), doc = xml(files, "word/document.xml");
  if (!doc) throw new Error("That is not a Word document.");
  const rel = relations(files, "word/document.xml");
  const numbering = xml(files, "word/numbering.xml");
  const bulletOf = (numId) => {
    const num = all(numbering, "num").find((n) => at(n, "numId") === numId), abs = at(kid(num, "abstractNumId"), "val");
    const a = all(numbering, "abstractNum").find((n) => at(n, "abstractNumId") === abs);
    return at(all(a, "numFmt")[0], "val") === "bullet";
  };
  const on = (p, name) => { const e = kid(p, name); return e && !["0", "false", "none"].includes(at(e, "val")); };
  async function runs(node) {
    let out = "";
    for (const c of node.children) {
      if (c.localName === "hyperlink") { const t = rel[at(c, "id")]?.target; const inner = await runs(c); out += t ? `<a href="${esc(t)}">${inner}</a>` : inner; continue; }
      if (c.localName !== "r") { if (["ins", "smartTag", "sdt", "sdtContent", "fldSimple"].includes(c.localName)) out += await runs(c); continue; }
      const p = kid(c, "rPr");
      let t = "";
      for (const x of c.children) {
        if (x.localName === "t") t += esc(x.textContent);
        else if (x.localName === "tab") t += "&emsp;";
        else if (x.localName === "br") t += at(x, "type") === "page" ? '<hr class="break">' : "<br>";
        else if (x.localName === "drawing") {
          const id = at(all(x, "blip")[0], "embed"), src = await picture(files, rel[id]?.target);
          const w = Math.round(+at(all(x, "extent")[0], "cx") / 9525);
          if (src) t += `<img src="${src}" width="${w || 300}">`;
        }
      }
      if (!t) continue;
      const css = [];
      const colr = at(kid(p, "color"), "val"), size = at(kid(p, "sz"), "val"), font = at(kid(p, "rFonts"), "ascii"), fill = at(kid(p, "shd"), "fill");
      if (/^[0-9a-f]{6}$/i.test(colr)) css.push("color:#" + colr);
      if (/^[0-9a-f]{6}$/i.test(fill)) css.push("background-color:#" + fill);
      if (+size) css.push(`font-size:${size / 2}pt`);
      if (font) css.push(`font-family:'${font.replace(/[^\w -]/g, "")}'`);
      if (css.length) t = `<span style="${css.join(";")}">${t}</span>`;
      const va = at(kid(p, "vertAlign"), "val");
      if (va === "superscript") t = `<sup>${t}</sup>`;
      if (va === "subscript") t = `<sub>${t}</sub>`;
      for (const [k, tag] of [["b", "b"], ["i", "i"], ["u", "u"], ["strike", "s"]]) if (on(p, k)) t = `<${tag}>${t}</${tag}>`;
      out += t;
    }
    return out;
  }
  async function blocks(node) {
    let out = "";
    const open = [];
    const closeTo = (n) => { while (open.length > n) out += `</li></${open.pop()}>`; };
    for (const c of node.children) {
      if (c.localName === "p") {
        const p = kid(c, "pPr"), style = at(kid(p, "pStyle"), "val") || "", numId = at(kid(p, "numPr", "numId"), "val");
        const align = { center: "center", right: "right", end: "right", both: "justify" }[at(kid(p, "jc"), "val")];
        const inner = (await runs(c)) || "<br>";
        const listStyle = /^List(Bullet|Number)/.exec(style);
        if ((numId && numId !== "0") || listStyle) {
          const level = +(at(kid(p, "numPr", "ilvl"), "val") || 0) + 1;
          const tag = (listStyle ? listStyle[1] === "Bullet" : bulletOf(numId)) ? "ul" : "ol";
          closeTo(level);
          if (open.length === level && open[level - 1] !== tag) closeTo(level - 1);
          if (open.length === level) out += "</li><li>";
          else while (open.length < level) { out += `<${tag}><li>`; open.push(tag); }
          out += inner;
          continue;
        }
        closeTo(0);
        const h = /^(?:Heading|heading)(\d)/.exec(style);
        const tag = h ? "h" + Math.min(6, +h[1]) : style === "Title" ? "h1" : style === "Quote" ? "blockquote" : style === "Code" ? "pre" : "p";
        out += inner.startsWith('<hr class="break">') ? inner : `<${tag}${align ? ` style="text-align:${align}"` : ""}>${inner}</${tag}>`;
      } else if (c.localName === "tbl") {
        closeTo(0);
        out += "<table><tbody>";
        for (const tr of kids(c, "tr")) {
          out += "<tr>";
          for (const tc of kids(tr, "tc")) {
            const span = +at(kid(tc, "tcPr", "gridSpan"), "val") || 1;
            out += `<td${span > 1 ? ` colspan="${span}"` : ""}>${await blocks(tc)}</td>`;
          }
          out += "</tr>";
        }
        out += "</tbody></table>";
      } else if (c.localName === "sdt") out += await blocks(kid(c, "sdtContent") || c);
    }
    closeTo(0);
    return out;
  }
  return blocks(all(doc, "body")[0]);
}

/* ---------- Excel ---------- */
const FMT = { number: 4, currency: 7, percent: 10, date: 14 };
export function toXlsx(book, value) {
  const fonts = ['<font><sz val="11"/><name val="Calibri"/></font>'], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
  const xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>'], seen = { "": 0 };
  const index = (list, item) => { const i = list.indexOf(item); return i < 0 ? list.push(item) - 1 : i; };
  const styleOf = (s) => {
    const key = s ? JSON.stringify(s) : "";
    if (key in seen) return seen[key];
    const font = index(fonts, `<font>${s.b ? "<b/>" : ""}${s.i ? "<i/>" : ""}${s.u ? "<u/>" : ""}<sz val="11"/>${hex(s.color) ? `<color rgb="FF${hex(s.color)}"/>` : ""}<name val="Calibri"/></font>`);
    const fill = hex(s.bg) ? index(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${hex(s.bg)}"/></patternFill></fill>`) : 0;
    const align = ["left", "center", "right"].includes(s.align) ? `<alignment horizontal="${s.align}"/>` : "";
    return (seen[key] = xfs.push(`<xf numFmtId="${FMT[s.fmt] || 0}" fontId="${font}" fillId="${fill}" borderId="0" applyNumberFormat="1" applyAlignment="1">${align}</xf>`) - 1);
  };
  const MAIN = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + REL + '"';
  const files = {};
  book.sheets.forEach((sheet, si) => {
    const rows = {};
    const tint = ruleStyle(sheet.rules || [], (a) => (sheet.cells[a] ? value(si, a) : null));
    for (const [a, raw] of Object.entries(sheet.cells)) {
      const at_ = parseAddr(a), extra = at_ && tint(a, at_.c, at_.r)?.background;
      const cell = extra && hex(extra) ? { ...raw, s: { ...raw.s, bg: extra } } : raw;
      const p = parseAddr(a);
      if (p) (rows[p.r] ||= []).push([p.c, a, cell]);
    }
    const data = Object.keys(rows).map(Number).sort((a, b) => a - b).map((r) => `<row r="${r + 1}">${rows[r].sort((a, b) => a[0] - b[0]).map(([, a, cell]) => {
      const s = styleOf(cell.s), v = value(si, a), raw = cell.v || "";
      const attr = `r="${a}"${s ? ` s="${s}"` : ""}`;
      const formula = raw.startsWith("=") && raw.length > 1 ? `<f>${esc(forExcel(raw).slice(1))}</f>` : "";
      if (v == null) return `<c ${attr}/>`;
      if (typeof v === "number") return `<c ${attr}>${formula}<v>${v}</v></c>`;
      if (typeof v === "boolean") return `<c ${attr} t="b">${formula}<v>${+v}</v></c>`;
      if (v instanceof FErr) return `<c ${attr} t="e">${formula}<v>${esc(v.code)}</v></c>`;
      return formula ? `<c ${attr} t="str">${formula}<v>${esc(v)}</v></c>` : `<c ${attr} t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
    }).join("")}</row>`).join("");
    const cols = Object.entries(sheet.widths || {}).map(([c, w]) => `<col min="${+c + 1}" max="${+c + 1}" width="${(w / 7).toFixed(2)}" customWidth="1"/>`).join("");
    files[`xl/worksheets/sheet${si + 1}.xml`] = X + `<worksheet ${MAIN}>${cols ? `<cols>${cols}</cols>` : ""}<sheetData>${data}</sheetData>${sheet.merges?.length ? `<mergeCells count="${sheet.merges.length}">${sheet.merges.map((m) => `<mergeCell ref="${esc(m)}"/>`).join("")}</mergeCells>` : ""}</worksheet>`;
  });
  const n = book.sheets.map((_, i) => i + 1);
  Object.assign(files, {
    "[Content_Types].xml": types([["xl/workbook.xml", "spreadsheetml.sheet.main"], ["xl/styles.xml", "spreadsheetml.styles"], ...n.map((i) => [`xl/worksheets/sheet${i}.xml`, "spreadsheetml.worksheet"])]),
    "_rels/.rels": rels([["r1", "officeDocument", "xl/workbook.xml"]]),
    "xl/workbook.xml": X + `<workbook ${MAIN}><sheets>${book.sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="r${i + 1}"/>`).join("")}</sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": rels([...n.map((i) => ["r" + i, "worksheet", `worksheets/sheet${i}.xml`]), ["st", "styles", "styles.xml"]]),
    "xl/styles.xml": X + `<styleSheet ${MAIN}><fonts count="${fonts.length}">${fonts.join("")}</fonts><fills count="${fills.length}">${fills.join("")}</fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  });
  return zip(files);
}

export async function fromXlsx(blob) {
  const files = await unzip(blob), wb = xml(files, "xl/workbook.xml");
  if (!wb) throw new Error("That is not an Excel workbook.");
  const rel = relations(files, "xl/workbook.xml");
  const shared = all(xml(files, "xl/sharedStrings.xml"), "si").map((si) => all(si, "t").filter((t) => t.parentNode.localName !== "rPh").map((t) => t.textContent).join(""));
  const st = xml(files, "xl/styles.xml");
  const custom = Object.fromEntries(all(st, "numFmt").map((f) => [at(f, "numFmtId"), at(f, "formatCode")]));
  const fonts = kids(all(st, "fonts")[0], "font"), fills = kids(all(st, "fills")[0], "fill");
  const rgb = (e) => { const v = at(e, "rgb"); return v ? "#" + v.slice(-6) : undefined; };
  const styles = kids(all(st, "cellXfs")[0], "xf").map((x) => {
    const s = {}, id = +at(x, "numFmtId"), code = custom[id] || "", font = fonts[at(x, "fontId")], fill = fills[at(x, "fillId")];
    if ((id >= 14 && id <= 22) || /[dy]/i.test(code.replace(/\[.*?\]|".*?"/g, ""))) s.fmt = "date";
    else if (id === 9 || id === 10 || code.includes("%")) s.fmt = "percent";
    else if ((id >= 5 && id <= 8) || /[$€£]/.test(code)) s.fmt = "currency";
    else if (id >= 2 && id <= 4) s.fmt = "number";
    for (const k of ["b", "i", "u"]) if (kid(font, k)) s[k] = true;
    const color = rgb(kid(font, "color")), bg = rgb(kid(fill, "patternFill", "fgColor")), align = at(kid(x, "alignment"), "horizontal");
    if (color && color !== "#000000") s.color = color;
    if (bg) s.bg = bg;
    if (align) s.align = align;
    return Object.keys(s).length ? s : undefined;
  });
  const sheets = all(wb, "sheet").map((entry) => {
    const doc = xml(files, rel[at(entry, "id")]?.target), cells = {}, widths = {}, masters = {};
    for (const c of all(doc, "col")) for (let i = +at(c, "min"); i <= Math.min(+at(c, "max"), 100); i++) widths[i - 1] = Math.round(at(c, "width") * 7);
    for (const c of all(doc, "c")) {
      const a = at(c, "r"), t = at(c, "t"), f = kid(c, "f"), v = kid(c, "v")?.textContent;
      let raw = "";
      if (f) {
        const p = parseAddr(a), si = at(f, "si");
        if (f.textContent) { raw = "=" + f.textContent; if (at(f, "t") === "shared") masters[si] = { raw, p }; }
        else if (masters[si]) raw = shiftFormula(masters[si].raw, p.c - masters[si].p.c, p.r - masters[si].p.r);
      }
      if (!raw) {
        if (t === "s") raw = shared[v] ?? "";
        else if (t === "inlineStr") raw = all(c, "t").map((x) => x.textContent).join("");
        else if (t === "b") raw = v === "1" ? "TRUE" : "FALSE";
        else raw = v ?? "";
        // keep text that looks like a number or formula as text
        if ((t === "s" || t === "inlineStr" || t === "str") && (raw.startsWith("=") || typeof literal(raw) !== "string")) raw = "'" + raw;
      }
      const s = styles[+at(c, "s") || 0];
      if (raw !== "" || s) cells[a] = s ? { v: raw, s: { ...s } } : { v: raw };
    }
    return { name: at(entry, "name"), cells, widths, merges: all(doc, "mergeCell").map((m) => at(m, "ref")) };
  });
  return { sheets: sheets.length ? sheets : [{ name: "Sheet1", cells: {} }], active: 0 };
}

/* ---------- PowerPoint ---------- */
const EMU = 12700; // one slide pixel (960 x 540 canvas) is one point
const PNS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="' + REL + '" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const GROUP = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
const fillXml = (c) => (hex(c) ? `<a:solidFill><a:srgbClr val="${hex(c)}"/></a:solidFill>` : "<a:noFill/>");

export async function toPptx(deck) {
  const files = {}, parts = [];
  const xfrm = (e) => `<a:xfrm><a:off x="${Math.round(e.x * EMU)}" y="${Math.round(e.y * EMU)}"/><a:ext cx="${Math.round(e.w * EMU)}" cy="${Math.round(e.h * EMU)}"/></a:xfrm>`;
  let imageCount = 0;
  deck.slides.forEach((slide, si) => {
    const n = si + 1, rel = [["l", "slideLayout", "../slideLayouts/slideLayout1.xml"]];
    const shapes = slide.els.map((e, i) => {
      const id = i + 2;
      if (e.type === "image") {
        const m = media(e.src);
        if (!m) return "";
        const name = `image${++imageCount}.${m.ext}`;
        files["ppt/media/" + name] = m.bytes;
        rel.push(["i" + id, "image", "../media/" + name]);
        return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="Picture ${id}"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="i${id}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${xfrm(e)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
      }
      const rpr = `lang="en-US" sz="${Math.round((e.size || 24) * 100)}"${e.bold ? ' b="1"' : ""}${e.italic ? ' i="1"' : ""}`;
      const paras = String(e.text || "").split("\n").map((line) => `<a:p><a:pPr algn="${{ center: "ctr", right: "r" }[e.align] || "l"}"/>${line ? `<a:r><a:rPr ${rpr}>${fillXml(e.color || "#111111")}</a:rPr><a:t>${esc(line)}</a:t></a:r>` : `<a:endParaRPr ${rpr}/>`}</a:p>`).join("");
      return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Shape ${id}"/><p:cNvSpPr${e.type === "text" ? ' txBox="1"' : ""}/><p:nvPr/></p:nvSpPr><p:spPr>${xfrm(e)}<a:prstGeom prst="${e.type === "ellipse" ? "ellipse" : "rect"}"><a:avLst/></a:prstGeom>${fillXml(e.fill)}</p:spPr><p:txBody><a:bodyPr wrap="square" anchor="ctr"/><a:lstStyle/>${paras}</p:txBody></p:sp>`;
    }).join("");
    if (slide.notes) {
      rel.push(["n", "notesSlide", `../notesSlides/notesSlide${n}.xml`]);
      files[`ppt/notesSlides/notesSlide${n}.xml`] = X + `<p:notes ${PNS}><p:cSld><p:spTree>${GROUP}<p:sp><p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${slide.notes.split("\n").map((l) => `<a:p><a:r><a:t>${esc(l)}</a:t></a:r></a:p>`).join("")}</p:txBody></p:sp></p:spTree></p:cSld></p:notes>`;
      files[`ppt/notesSlides/_rels/notesSlide${n}.xml.rels`] = rels([["s", "slide", `../slides/slide${n}.xml`]]);
      parts.push([`ppt/notesSlides/notesSlide${n}.xml`, "presentationml.notesSlide"]);
    }
    const trans = { fade: "<p:fade/>", push: '<p:push dir="l"/>', zoom: "<p:zoom/>" }[slide.transition];
    files[`ppt/slides/slide${n}.xml`] = X + `<p:sld ${PNS}><p:cSld><p:bg><p:bgPr>${fillXml(slide.bg || "#ffffff")}<a:effectLst/></p:bgPr></p:bg><p:spTree>${GROUP}${shapes}</p:spTree></p:cSld>${trans ? `<p:transition>${trans}</p:transition>` : ""}</p:sld>`;
    files[`ppt/slides/_rels/slide${n}.xml.rels`] = rels(rel);
    parts.push([`ppt/slides/slide${n}.xml`, "presentationml.slide"]);
  });
  const scheme = ["dk1:000000", "lt1:FFFFFF", "dk2:1F497D", "lt2:EEECE1", "accent1:4F81BD", "accent2:C0504D", "accent3:9BBB59", "accent4:8064A2", "accent5:4BACC6", "accent6:F79646", "hlink:0000FF", "folHlink:800080"].map((s) => { const [k, v] = s.split(":"); return `<a:${k}><a:srgbClr val="${v}"/></a:${k}>`; }).join("");
  const three = (x) => x.repeat(3), solid = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', face = '<a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/>';
  Object.assign(files, {
    "_rels/.rels": rels([["r1", "officeDocument", "ppt/presentation.xml"]]),
    "ppt/presentation.xml": X + `<p:presentation ${PNS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="m"/></p:sldMasterIdLst><p:sldIdLst>${deck.slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="s${i + 1}"/>`).join("")}</p:sldIdLst><p:sldSz cx="${960 * EMU}" cy="${540 * EMU}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`,
    "ppt/_rels/presentation.xml.rels": rels([["m", "slideMaster", "slideMasters/slideMaster1.xml"], ["t", "theme", "theme/theme1.xml"], ...deck.slides.map((_, i) => ["s" + (i + 1), "slide", `slides/slide${i + 1}.xml`])]),
    "ppt/slideMasters/slideMaster1.xml": X + `<p:sldMaster ${PNS}><p:cSld><p:spTree>${GROUP}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="l"/></p:sldLayoutIdLst></p:sldMaster>`,
    "ppt/slideMasters/_rels/slideMaster1.xml.rels": rels([["l", "slideLayout", "../slideLayouts/slideLayout1.xml"], ["t", "theme", "../theme/theme1.xml"]]),
    "ppt/slideLayouts/slideLayout1.xml": X + `<p:sldLayout ${PNS} type="blank"><p:cSld name="Blank"><p:spTree>${GROUP}</p:spTree></p:cSld></p:sldLayout>`,
    "ppt/slideLayouts/_rels/slideLayout1.xml.rels": rels([["m", "slideMaster", "../slideMasters/slideMaster1.xml"]]),
    "ppt/theme/theme1.xml": X + `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Mosaic"><a:themeElements><a:clrScheme name="Mosaic">${scheme}</a:clrScheme><a:fontScheme name="Mosaic"><a:majorFont>${face}</a:majorFont><a:minorFont>${face}</a:minorFont></a:fontScheme><a:fmtScheme name="Mosaic"><a:fillStyleLst>${three(solid)}</a:fillStyleLst><a:lnStyleLst>${three(`<a:ln>${solid}</a:ln>`)}</a:lnStyleLst><a:effectStyleLst>${three("<a:effectStyle><a:effectLst/></a:effectStyle>")}</a:effectStyleLst><a:bgFillStyleLst>${three(solid)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`,
    "[Content_Types].xml": types([["ppt/presentation.xml", "presentationml.presentation.main"], ["ppt/slideMasters/slideMaster1.xml", "presentationml.slideMaster"], ["ppt/slideLayouts/slideLayout1.xml", "presentationml.slideLayout"], ["ppt/theme/theme1.xml", "theme"], ...parts]),
  });
  return zip(files);
}

export async function fromPptx(blob) {
  const files = await unzip(blob), pres = xml(files, "ppt/presentation.xml");
  if (!pres) throw new Error("That is not a PowerPoint presentation.");
  const rel = relations(files, "ppt/presentation.xml"), size = all(pres, "sldSz")[0];
  const scale = 960 / (+at(size, "cx") || 960 * EMU);
  const colorIn = (node) => { const v = at(kid(node, "solidFill", "srgbClr"), "val"); return v ? "#" + v : undefined; };
  const slides = [];
  for (const id of all(pres, "sldId")) {
    const path = rel[[...id.attributes].find((a) => a.name.endsWith(":id")).value].target, doc = xml(files, path), sr = relations(files, path);
    const slide = { bg: colorIn(all(doc, "bgPr")[0]) || "#ffffff", els: [], notes: "" };
    const tr = all(doc, "transition")[0]?.firstElementChild?.localName;
    if (["fade", "push", "zoom"].includes(tr)) slide.transition = tr;
    // placeholders without their own position take it from the layout
    const layoutPath = Object.values(sr).find((r) => r.type === "slideLayout")?.target;
    const inherited = all(xml(files, layoutPath), "sp");
    const boxOf = (sp) => {
      let off = all(sp, "off")[0], ext = all(sp, "ext").find((x) => at(x, "cx"));
      if (!off) {
        const ph = all(sp, "ph")[0];
        const match = inherited.find((s) => { const o = all(s, "ph")[0]; return o && ph && (at(o, "idx") === at(ph, "idx")) && (at(ph, "idx") || at(o, "type") === at(ph, "type")); });
        off = all(match, "off")[0]; ext = all(match, "ext").find((x) => at(x, "cx"));
        if (!off) return /title/i.test(at(ph, "type") || "") ? { x: 60, y: 30, w: 840, h: 100 } : { x: 60, y: 150, w: 840, h: 340 };
      }
      return { x: Math.round(at(off, "x") * scale), y: Math.round(at(off, "y") * scale), w: Math.round(at(ext, "cx") * scale), h: Math.round(at(ext, "cy") * scale) };
    };
    for (const node of all(kid(doc.documentElement, "cSld", "spTree"), "*")) {
      if (node.localName === "pic") {
        const src = await picture(files, sr[at(all(node, "blip")[0], "embed")]?.target);
        if (src) slide.els.push({ type: "image", src, ...boxOf(node) });
      } else if (node.localName === "sp") {
        const spPr = kid(node, "spPr"), paras = all(node, "p").filter((p) => p.parentNode.localName === "txBody");
        const text = paras.map((p) => all(p, "t").map((t) => t.textContent).join("")).join("\n");
        const fill = colorIn(spPr), geom = at(kid(spPr, "prstGeom"), "prst"), ph = at(all(node, "ph")[0], "type") || "";
        if (!text.trim() && !fill) continue;
        const rpr = all(node, "rPr")[0];
        slide.els.push({
          type: geom === "ellipse" ? "ellipse" : fill ? "rect" : "text", ...boxOf(node), text, fill,
          size: +at(rpr, "sz") / 100 || (/title/i.test(ph) ? 44 : 24), color: colorIn(rpr) || "#111111",
          bold: at(rpr, "b") === "1", italic: at(rpr, "i") === "1",
          align: { ctr: "center", r: "right" }[at(kid(paras[0], "pPr"), "algn")] || (ph === "ctrTitle" ? "center" : "left"),
        });
      }
    }
    const notes = Object.values(sr).find((r) => r.type === "notesSlide");
    if (notes) slide.notes = all(xml(files, notes.target), "sp").filter((s) => at(all(s, "ph")[0], "type") === "body")
      .flatMap((s) => all(s, "p").map((p) => all(p, "t").map((t) => t.textContent).join(""))).join("\n");
    slides.push(slide);
  }
  return { slides: slides.length ? slides : [{ bg: "#ffffff", els: [], notes: "" }] };
}
