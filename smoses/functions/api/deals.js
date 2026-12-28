// The page asks here for what the 10-minute monitor has found.
export async function onRequestGet({ env }) {
  const raw = env.SMOSES ? await env.SMOSES.get("deals:state") : null;
  return new Response(raw || '{"items":{},"health":{}}', { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" } });
}
