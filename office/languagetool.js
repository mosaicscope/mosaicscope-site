// A second opinion from LanguageTool, an open-source grammar checker. Only when you press the button or tick
// "check hard lines online": the text goes to its public server, which limits how much and how often.
export const LIMIT = 18000;

export async function deepCheck(text, language = "en-GB", fetcher = fetch) {
  const sent = String(text).slice(0, LIMIT);
  const res = await fetcher("https://api.languagetool.org/v2/check", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ text: sent, language }), signal: AbortSignal.timeout(15000) });
  if (res.status === 429) throw new Error("LanguageTool is busy. Try again in a minute.");
  if (!res.ok) throw new Error(`LanguageTool did not answer (${res.status}).`);
  return ((await res.json()).matches || []).map((m) => ({ message: m.message, wrong: sent.slice(m.offset, m.offset + m.length), around: m.context?.text || "", fix: m.replacements?.[0]?.value ?? null, at: m.offset, length: m.length, kind: m.rule?.issueType || "", options: (m.replacements || []).slice(0, 5).map((r) => r.value) }));
}
