// Talks to Orqify, Smoses's sister app: a small media server that runs on a PC on your home network.
// Orqify must be started with --allow-app https://smoses.pages.dev (or wherever this page is served from)
// before it will answer Smoses at all -- that is Orqify's own choice, made on its own PC, not this page's.
//
// Orqify's own certificate is self-signed, so the first connect can fail with a plain network error until
// you've visited Orqify's own /cert link once and told the browser to trust it; connecting() explains that
// rather than pretending it's some other problem.

const clean = (url) => String(url || "").trim().replace(/\/+$/, "");

async function call(orqify, path, opts = {}) {
  if (!orqify.url) throw new Error("not connected");
  const headers = { ...(opts.headers || {}) };
  if (orqify.token) headers.Authorization = `Bearer ${orqify.token}`;
  let res;
  try {
    res = await fetch(clean(orqify.url) + path, { ...opts, headers, credentials: "omit" });
  } catch {
    throw new Error("can't reach it -- check it's on, on the same network, and its certificate is trusted in this browser");
  }
  if (res.status === 401) throw new Error("not paired -- connect again with its PIN");
  if (!res.ok) throw new Error(`Orqify said no (${res.status})`);
  return res.status === 204 ? null : res.json();
}

/** Pairs with a PIN typed from Orqify's own /qr page, and remembers the token it hands back. */
export async function connect(orqify, url, pin) {
  const base = clean(url);
  const res = await fetch(base + "/api/pair", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin, deviceName: "Smoses", wantsToken: true }),
    credentials: "omit",
  }).catch(() => { throw new Error("can't reach it -- check the address, that it's on, and that its certificate is trusted here"); });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.token) throw new Error(body.error || "wrong PIN, or it didn't give Smoses a token (is --allow-app set to this page's address?)");
  return { url: base, token: body.token, name: "" };
}

/** What's on, from Orqify's point of view: its library and the one shared "watch together" position. */
export async function status(orqify) {
  const [lib, room] = await Promise.all([call(orqify, "/api/library"), call(orqify, "/api/room")]);
  const playing = room.itemId ? lib.find((i) => i.id === room.itemId) : null;
  return { library: lib, room, playing };
}

/** load / play / pause / seek the one shared position everyone paired to that PC follows. */
export function room(orqify, action, itemId, position = 0) {
  return call(orqify, "/api/room", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, itemId, position }) });
}

/** Finds the library item whose title best matches what was said, for "play <title> on orqify". */
export function findTitle(lib, said) {
  const words = String(said || "").toLowerCase().match(/[a-z0-9]+/g) || [];
  if (!words.length) return null;
  let best = null, bestScore = 0;
  for (const item of lib) {
    const have = new Set((item.title || "").toLowerCase().match(/[a-z0-9]+/g) || []);
    const score = words.filter((w) => have.has(w)).length / Math.max(1, words.length);
    if (score > bestScore) { bestScore = score; best = item; }
  }
  return bestScore >= 0.5 ? best : null;
}
