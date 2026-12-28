// The dictionary: Wiktionary, asked straight from the browser.
import { plain } from "./lib/feeds.js";
export const readWord = (d) => (d?.en || []).map((p) => ({ part: plain(p.partOfSpeech), means: (p.definitions || []).map((m) => ({ text: plain(m.definition), example: plain(m.parsedExamples?.[0]?.example || m.examples?.[0] || "") })).filter((m) => m.text).slice(0, 4) })).filter((p) => p.means.length).slice(0, 4);
/** Meanings, [] when the word isn't there, or null when Wiktionary didn't answer. */
export async function lookUpWord(word) {
  const w = word.trim().replace(/\s+/g, "_").slice(0, 80);
  try {
    for (const form of new Set([w, w.toLowerCase()])) {
      const r = await fetch(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(form)}`, { signal: AbortSignal.timeout(9000) });
      if (r.ok) { const got = readWord(await r.json()); if (got.length) return got; } else if (r.status !== 404) return null;
    }
    return [];
  } catch { return null; }
}
