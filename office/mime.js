// Reads .eml and .mbox mail, and writes drafts other mail apps can open. Messages are shown as plain text only.
const utf = (bytes, charset = "utf-8") => { try { return new TextDecoder(charset).decode(bytes); } catch { return new TextDecoder().decode(bytes); } };
const toBytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);
const qp = (s) => s.replace(/=\n/g, "").replace(/=([0-9A-Fa-f]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const b64 = (s) => { try { return atob(s.replace(/[^A-Za-z0-9+/=]/g, "")); } catch { return ""; } };
const words = (s) => s.replace(/\?=\s+=\?/g, "?==?").replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, (_, cs, how, body) => utf(toBytes(/b/i.test(how) ? b64(body) : qp(body.replace(/_/g, " "))), cs));

function split(raw) {
  const at = raw.indexOf("\n\n"), head = (at < 0 ? raw : raw.slice(0, at)).replace(/\n[ \t]+/g, " "), headers = {};
  for (const line of head.split("\n")) { const m = /^([\w-]+):\s*(.*)$/.exec(line); if (m && !(m[1].toLowerCase() in headers)) headers[m[1].toLowerCase()] = m[2]; }
  return { headers, body: at < 0 ? "" : raw.slice(at + 2) };
}
const strip = (html) => html.replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, "").replace(/<(br|\/p|\/div|\/tr|\/li|\/h\d)[^>]*>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\n{3,}/g, "\n\n");

// the readable text of a part, preferring plain over HTML, and the names of anything attached
function read(raw, files, depth = 0) {
  const { headers, body } = split(raw);
  const type = headers["content-type"] || "text/plain", disposition = headers["content-disposition"] || "";
  const boundary = /boundary="?([^";]+)"?/i.exec(type)?.[1];
  if (/^multipart\//i.test(type) && boundary && depth < 8) {
    const parts = body.split("--" + boundary).slice(1).filter((p) => !p.startsWith("--")).map((p) => read(p.replace(/^\n/, "").replace(/\n$/, ""), files, depth + 1));
    return parts.find((p) => p.kind === "plain") || parts.find((p) => p.kind === "html") || { kind: "", text: "" };
  }
  const name = /(?:file)?name="?([^";]+)"?/i.exec(disposition + ";" + type)?.[1];
  if (/^attachment/i.test(disposition) || (name && !/^text\//i.test(type))) { files.push(words(name || "attachment")); return { kind: "", text: "" }; }
  const encoding = (headers["content-transfer-encoding"] || "").toLowerCase();
  const decoded = utf(toBytes(encoding === "base64" ? b64(body) : encoding === "quoted-printable" ? qp(body) : body), /charset="?([\w-]+)/i.exec(type)?.[1] || "utf-8");
  if (/^text\/html/i.test(type)) return { kind: "html", text: strip(decoded).trim() };
  return /^text\//i.test(type) ? { kind: "plain", text: decoded.trim() } : { kind: "", text: "" };
}

// `raw` holds one character per byte
export function parseEml(raw) {
  raw = raw.replace(/\r\n?/g, "\n");
  const { headers } = split(raw), files = [], h = (n) => words(utf(toBytes(headers[n] || "")));
  const when = new Date(headers.date || "");
  return { from: h("from"), to: h("to"), cc: h("cc"), subject: h("subject"), date: isNaN(when) ? "" : when.toISOString(), body: read(raw, files).text, files };
}
export const parseMbox = (raw) => raw.replace(/\r\n?/g, "\n").split(/^From [^\n]*\n/m).filter((m) => /^[\w-]+:/.test(m)).slice(0, 2000).map((m) => parseEml(m.replace(/^>(>*From )/gm, "$1")));
export async function readMail(file) {
  const raw = [];
  const bytes = new Uint8Array(await file.arrayBuffer());
  for (let i = 0; i < bytes.length; i += 32768) raw.push(String.fromCharCode(...bytes.subarray(i, i + 32768)));
  const text = raw.join("");
  return /\.mbox$/i.test(file.name) ? parseMbox(text) : [parseEml(text)];
}

const clean = (s) => String(s || "").replace(/[\r\n]+/g, " ").trim(); // no header can start a new one
const header = (s) => (/^[\x20-\x7e]*$/.test(clean(s)) ? clean(s) : "=?utf-8?B?" + btoa(String.fromCharCode(...new TextEncoder().encode(clean(s)))) + "?=");
export const toEml = (m, unsent = false) => [`From: ${header(m.from)}`, `To: ${header(m.to)}`, m.cc ? `Cc: ${header(m.cc)}` : null, `Subject: ${header(m.subject)}`, `Date: ${new Date(m.date || Date.now()).toUTCString()}`, unsent ? "X-Unsent: 1" : null, "MIME-Version: 1.0", "Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: 8bit", "", String(m.body || "").replace(/\r?\n/g, "\r\n")].filter((l) => l !== null).join("\r\n");
export const toMbox = (messages) => messages.map((m) => "From mosaic@localhost Thu Jan 01 00:00:00 1970\n" + toEml(m).replace(/\r\n/g, "\n").replace(/^(>*From )/gm, ">$1") + "\n").join("\n");
export const mailto = (m) => "mailto:" + encodeURIComponent(clean(m.to)).replace(/%40/g, "@").replace(/%2C/g, ",") + "?" + [m.cc && "cc=" + encodeURIComponent(clean(m.cc)), "subject=" + encodeURIComponent(clean(m.subject)), "body=" + encodeURIComponent(String(m.body || "").replace(/\r?\n/g, "\r\n"))].filter(Boolean).join("&");
export const reply = (m) => ({ to: m.from, cc: "", subject: /^re:/i.test(m.subject) ? m.subject : "Re: " + m.subject, body: `\n\nOn ${m.date ? new Date(m.date).toLocaleString() : "an earlier date"}, ${m.from} wrote:\n${m.body.split("\n").map((l) => "> " + l).join("\n")}` });
