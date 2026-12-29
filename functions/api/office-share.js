// Cloudflare Pages Function: /api/office-share — read-only share links.
// POST {blob} (with a cloud sync token) stores an encrypted copy for 90 days and returns its id.
// GET ?id=… returns it. The key to read it is only ever in the link's #fragment.
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

export async function onRequestPost({ request, env }) {
  if (!env.OFFICE) return json({ error: "Sharing is not set up: bind a KV namespace called OFFICE." }, 503);
  if (!/^Bearer [A-Za-z0-9+/]{43}=$/.test(request.headers.get("Authorization") || "")) return json({ error: "Turn on cloud sync to share links." }, 401);
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad request" }, 400); }
  if (typeof b?.blob !== "string" || b.blob.length > 4_000_000 || !/^[A-Za-z0-9+/=.]+$/.test(b.blob)) return json({ error: "That file cannot be shared (4 MB limit)." }, 400);
  const id = crypto.randomUUID();
  await env.OFFICE.put("s:" + id, b.blob, { expirationTtl: 60 * 60 * 24 * 90 });
  return json({ id });
}
export async function onRequestGet({ request, env }) {
  if (!env.OFFICE) return json({ error: "Sharing is not set up." }, 503);
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^[a-f0-9-]{36}$/.test(id)) return json({ error: "bad link" }, 400);
  const blob = await env.OFFICE.get("s:" + id);
  return blob === null ? json({ error: "That link has expired or was never made." }, 404) : json({ blob });
}
