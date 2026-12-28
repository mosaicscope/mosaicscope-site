// Cloudflare Pages Function: /api/office — storage for Mosaic Office cloud sync.
// GET            list this workspace's files (ids and revisions only)
// GET  ?id=…     one encrypted file
// PUT  {id, blob, baseRev, deleted}   save; 409 if the stored revision is not baseRev
// Files arrive already encrypted by the browser. A workspace is whoever holds its sync code.
// Needs a KV namespace bound to this project as OFFICE. Without it, cloud sync is off.

const MAX_BLOB = 4_000_000;
const MAX_FILES = 300;
const ID = /^[a-z0-9-]{8,40}$/;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

async function workspace(request) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!/^[A-Za-z0-9+/]{43}=$/.test(token)) return null;
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
  return "w:" + [...hash.slice(0, 20)].map((b) => b.toString(16).padStart(2, "0")).join("") + ":";
}

async function listAll(kv, prefix) {
  const out = [];
  let cursor;
  do {
    const page = await kv.list({ prefix, cursor });
    out.push(...page.keys);
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return out;
}

export async function onRequestGet({ request, env }) {
  if (!env.OFFICE) return json({ error: "Cloud sync is not set up: bind a KV namespace called OFFICE to this Pages project." }, 503);
  const ws = await workspace(request);
  if (!ws) return json({ error: "missing or bad sync token" }, 401);
  const id = new URL(request.url).searchParams.get("id");
  if (id === null) {
    const files = await listAll(env.OFFICE, ws);
    return json({ docs: files.map((k) => ({ id: k.name.slice(ws.length), ...k.metadata })) });
  }
  if (!ID.test(id)) return json({ error: "bad file id" }, 400);
  const { value, metadata } = await env.OFFICE.getWithMetadata(ws + id);
  return value === null ? json({ error: "no such file" }, 404) : json({ blob: value, ...metadata });
}

export async function onRequestPut({ request, env }) {
  if (!env.OFFICE) return json({ error: "Cloud sync is not set up: bind a KV namespace called OFFICE to this Pages project." }, 503);
  const ws = await workspace(request);
  if (!ws) return json({ error: "missing or bad sync token" }, 401);
  if (+request.headers.get("Content-Length") > MAX_BLOB + 1000) return json({ error: "That file is too large for cloud sync (4 MB limit)." }, 413);
  let b;
  try { b = await request.json(); } catch { return json({ error: "bad request" }, 400); }
  if (!b || !ID.test(b.id) || typeof b.blob !== "string" || !/^[A-Za-z0-9+/=.]*$/.test(b.blob)) return json({ error: "bad request" }, 400);
  if (b.blob.length > MAX_BLOB) return json({ error: "That file is too large for cloud sync (4 MB limit)." }, 413);
  const key = ws + b.id;
  const old = await env.OFFICE.getWithMetadata(key);
  if (old.value !== null && old.metadata.rev !== b.baseRev) return json({ error: "conflict", rev: old.metadata.rev }, 409);
  if (old.value === null && (await listAll(env.OFFICE, ws)).length >= MAX_FILES) return json({ error: "This workspace is full (300 files)." }, 413);
  const rev = crypto.randomUUID();
  const deleted = b.deleted === true;
  await env.OFFICE.put(key, deleted ? "" : b.blob, {
    metadata: { rev, deleted, updated: Date.now() },
    ...(deleted ? { expirationTtl: 60 * 60 * 24 * 90 } : {}),
  });
  return json({ rev });
}
