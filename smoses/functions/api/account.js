// Cloudflare Pages Function: POST /api/account  { action: "create" | "open" | "save" | "delete", user, key, box?, at?, base? }
// Keeps one scrambled bundle of settings per username, so your websites follow you between devices.
// The password never comes here. The browser turns it into two keys (account.js): one proves who you are, the other
// scrambles the bundle and never leaves the device, so nobody running this server can read anyone's settings.
// Needs a KV namespace bound as SMOSES (see README). Without one, accounts say they aren't switched on.
const NAME = /^[a-z0-9][a-z0-9_.-]{2,29}$/, KEY = /^[A-Za-z0-9+/]{43}=$/, BOX = /^[A-Za-z0-9+/=.]{20,400000}$/;
const TRIES = 10, LOCK = 900;

const hash = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
function same(a, b) { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; }

export async function onRequestPost({ request, env }) {
  const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  if (request.headers.get("Sec-Fetch-Site") !== "same-origin") return send({ error: "Open this from Smoses." }, 403);
  const db = env?.SMOSES;
  if (!db) return send({ error: "Accounts aren't switched on for this copy of Smoses yet." }, 503);
  if (Number(request.headers.get("content-length")) > 450000) return send({ error: "That's too much to save." }, 413);
  let m; try { m = await request.json(); } catch { m = null; }
  const user = String(m?.user || "").toLowerCase();
  if (!NAME.test(user)) return send({ error: "Usernames are 3 to 30 letters, numbers, dots or dashes." }, 400);
  if (!KEY.test(m.key || "")) return send({ error: "Something went wrong. Try again." }, 400);
  const at = Date.now(), wantsBox = m.action === "create" || m.action === "save";
  if (wantsBox && !BOX.test(m.box || "")) return send({ error: "Something went wrong saving. Try again." }, 400);

  const ip = await hash(`${user} ${request.headers.get("CF-Connecting-IP") || ""}`), lock = `try:${ip}`;
  const tries = Number(await db.get(lock)) || 0;
  if (tries >= TRIES) return send({ error: "Too many tries. Wait 15 minutes." }, 429);

  const had = JSON.parse((await db.get(`user:${user}`)) || "null"), proof = await hash(`${user} ${m.key}`);
  if (m.action === "create") {
    if (had) return send({ error: "That username is taken." }, 409);
    await db.put(`user:${user}`, JSON.stringify({ proof, box: m.box, at }));
    return send({ at });
  }
  if (!had || !same(proof, had.proof)) {
    await db.put(lock, String(tries + 1), { expirationTtl: LOCK });
    return send({ error: "That username and password don't match." }, 401);
  }
  if (m.action === "open") return send({ box: had.box, at: had.at });
  if (m.action === "delete") { await db.delete(`user:${user}`); return send({ gone: true }); }
  if (m.action === "save") {
    if (m.base !== had.at) return send({ error: "Another device saved first.", box: had.box, at: had.at }, 409);     // the browser combines them and tries again
    await db.put(`user:${user}`, JSON.stringify({ proof, box: m.box, at }));
    return send({ at });
  }
  return send({ error: "Something went wrong. Try again." }, 400);
}
