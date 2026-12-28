// Runs every 10 minutes on Cloudflare and records what is on sale.
import { sweep } from "./deals.js";

export default {
  async scheduled(event, env) {
    const state = JSON.parse((await env.SMOSES.get("deals:state")) || "{}");
    const books = {
      get: async (shop) => JSON.parse((await env.SMOSES.get(`deals:book:${shop}`)) || "{}"),
      put: (shop, book) => env.SMOSES.put(`deals:book:${shop}`, JSON.stringify(book)),
    };
    await env.SMOSES.put("deals:state", JSON.stringify(await sweep(state, books)));
  },
  async fetch() {
    return new Response("Smoses deals monitor");
  },
};
