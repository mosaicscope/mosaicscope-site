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

// The online fallback: LanguageTool's fixes laid over the built-in reading. Its server allows about
// twenty calls a minute, so calls are spaced out, and after a "busy" reply it is left alone a while.
let next = 0;
export async function readOnline(line, quick, check, now = Date.now) {
  if (now() < next) return null;
  next = now() + 3200;
  let found;
  try { found = await check(quick, "en-GB"); }
  catch (e) { if (/busy/.test(e.message)) next = now() + 60000; return null; }
  let out = quick, edge = quick.length;
  for (const m of [...found].sort((a, b) => b.at - a.at)) {
    if (m.fix == null || m.at + m.length > edge) continue;
    out = out.slice(0, m.at) + m.fix + out.slice(m.at + m.length);
    edge = m.at;
  }
  return out === quick ? null : sane(line, out);
}
