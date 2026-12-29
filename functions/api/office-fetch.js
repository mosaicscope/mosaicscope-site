// Cloudflare Pages Function: /api/office-fetch — fetches a public document so it can be opened in the editor.
// Needs a cloud sync token, so strangers cannot use the site as a proxy. Public https addresses only.
const json = (o, s) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
export const allowed = (raw) => {
  let u;
  try { u = new URL(raw); } catch { return null; }
  const h = u.hostname.toLowerCase();
  if (u.protocol !== "https:" || u.port || u.username || u.password) return null;
  if (!h.includes(".") || h.startsWith("[") || /^[\d.]+$/.test(h) || /\.(local|internal|localhost|lan|home)$/.test(h) || h.endsWith(".")) return null;
  return u;
};
const MAX = 8_000_000;

export async function onRequestPost({ request, env }, fetcher = fetch) {
  if (!env.OFFICE || !/^Bearer [A-Za-z0-9+/]{43}=$/.test(request.headers.get("Authorization") || "")) return json({ error: "Sign in to the cloud to open links from other sites." }, 401);
  let url = allowed((await request.json().catch(() => ({}))).url);
  for (let hop = 0; url && hop < 4; hop++) {
    const res = await fetcher(url.href, { redirect: "manual", headers: { "User-Agent": "MosaicOffice" }, signal: AbortSignal.timeout(8000) });
    if (res.status >= 300 && res.status < 400 && res.headers.get("Location")) { url = allowed(new URL(res.headers.get("Location"), url).href); continue; }
    if (!res.ok) return json({ error: `That site answered ${res.status}.` }, 502);
    if (+res.headers.get("Content-Length") > MAX) return json({ error: "That file is larger than 8 MB." }, 413);
    const chunks = [];
    let size = 0;
    for await (const chunk of res.body) { size += chunk.length; if (size > MAX) return json({ error: "That file is larger than 8 MB." }, 413); chunks.push(chunk); }
    // served as a download so nothing from another site can ever run on this one
    return new Response(new Blob(chunks), { headers: { "Content-Type": "application/octet-stream", "X-Source-Type": res.headers.get("Content-Type") || "", "Content-Disposition": "attachment", "X-Content-Type-Options": "nosniff" } });
  }
  return json({ error: "That address cannot be opened. Use a public https link." }, 400);
}
