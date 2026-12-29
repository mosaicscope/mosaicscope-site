// Cloudflare Pages Function: /api/office-live?room=… — hands a websocket to the room's relay.
// Needs the Durable Object binding ROOMS (see office/collab-worker/wrangler.toml).
export async function onRequestGet({ request, env }) {
  if (!env.ROOMS) return new Response("Live editing is not set up.", { status: 503 });
  const room = new URL(request.url).searchParams.get("room") || "";
  if (!/^[a-f0-9]{24}$/.test(room)) return new Response("bad room", { status: 400 });
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return new Response("forbidden", { status: 403 });
  return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(request);
}
