// The live editing relay: one Durable Object per room passes encrypted messages between the
// people in it. It stores nothing and cannot read anything.
export class Room {
  constructor(ctx) { this.ctx = ctx; }
  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") return new Response("expected a websocket", { status: 426 });
    if (this.ctx.getWebSockets().length >= 20) return new Response("room is full", { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(from, message) {
    if (typeof message !== "string" || message.length > 1_000_000) return;
    for (const ws of this.ctx.getWebSockets()) if (ws !== from) ws.send(message);
  }
  webSocketClose(ws) { try { ws.close(); } catch { /* already closed */ } }
}
export default { fetch: () => new Response("Mosaic Office live relay") };
