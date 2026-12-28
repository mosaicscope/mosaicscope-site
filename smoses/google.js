// Google's Gemini with live Google Search, using your own free key from Google AI Studio. The key stays on this device and goes only to Google.
const ASK = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";
const RULES = "You are Smoses, a calm news and research helper. Search before answering anything factual. Give the answer first, in plain everyday words, then the few facts that matter, with dates and numbers. Say so when sources disagree or something isn't known. Write in your own words and never reproduce articles. No headings, no filler. Under 150 words unless asked for more.";
export function readGoogle(d) {
  const c = d?.candidates?.[0], g = c?.groundingMetadata || {}, seen = new Set();
  return { text: (c?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("").replace(/\*\*|^#+ /gm, "").trim(),
    sources: (g.groundingChunks || []).map((x) => ({ url: x.web?.uri || "", title: x.web?.title || "" })).filter((x) => /^https:\/\//.test(x.url) && !seen.has(x.title) && seen.add(x.title)).slice(0, 8), chips: g.searchEntryPoint?.renderedContent || "" };
}
export async function askGoogle(key, question, { lines = [], rules = RULES, search = true } = {}) {
  const about = lines.length ? `Text I'm looking at:\n${lines.map((l) => l.text).join("\n").slice(0, 6000)}\n\n` : "";
  let r; try {
    r = await fetch(ASK, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: `${rules} Today is ${new Date().toDateString()}.` }] }, contents: [{ role: "user", parts: [{ text: about + question }] }], ...(search && { tools: [{ google_search: {} }] }) }), signal: AbortSignal.timeout(45000) });
  } catch { throw new Error("Google didn't answer. Check your connection."); }
  if (r.ok) return readGoogle(await r.json());
  throw new Error(r.status === 429 ? "Google's free limit is used up for now. It comes back by itself." : [400, 401, 403].includes(r.status) ? "Google didn't accept that key." : "Google's helper is having trouble. Try again soon.");
}
