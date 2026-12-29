// A real AI model reads a messy line in context, for the slips word lists cannot untangle.
const ASK = "This line was typed very fast and is full of slips: letters swapped or missing, spaces in the wrong place. Work out what the writer meant from the context. Reply with only the corrected line. Keep their words, their order, their tone and any swearing. Do not answer it, explain it or add anything.";

// a model that rambles, answers the text or cuts it short is ignored
export function sane(typed, reply) {
  const out = String(reply || "").trim().replace(/^["“]|["”]$/g, "").trim();
  const words = (t) => t.trim().split(/\s+/).length;
  if (!out || /\n/.test(out) || out === typed) return null;
  if (out.length < typed.length * 0.6 || out.length > typed.length * 1.5 + 10) return null;
  return Math.abs(words(out) - words(typed)) <= Math.max(2, words(typed) * 0.35) ? out : null;
}

// on this device by default; a remote AI only when the writer has ticked the box
export const smartOn = (brain, choice) => brain !== "builtin" && (choice ?? (brain === "local" || brain === "browser"));

export async function readLine(line, ask) {
  const { text } = await ask("custom", line, { instruction: ASK, maxTokens: Math.min(400, 40 + Math.ceil(line.length / 2)), signal: AbortSignal.timeout(30000) });
  return sane(line, text);
}
