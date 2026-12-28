// When Smoses speaks up on its own. All plain sums, so it can be tested without waiting for a clock.
const mins = (t) => { const m = /^(\d{1,2}):(\d\d)$/.exec(t || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : -1; };
/** Is this moment inside the quiet hours? They may run past midnight. */
export function isQuiet(date, from, to) {
  const a = mins(from), b = mins(to), n = date.getHours() * 60 + date.getMinutes();
  return a < 0 || b < 0 || a === b ? false : a < b ? n >= a && n < b : n >= a || n < b;
}
/** The slot a repeating job is in: it's due whenever this changes. every = minutes, lined up with the clock. */
export const slot = (date, every) => (every ? `${date.getFullYear()}-${date.getMonth()}-${date.getDate()} ${Math.floor((date.getHours() * 60 + date.getMinutes()) / every)}` : "");
/** "It's quarter past three." */
export function sayTime(date) {
  const names = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"], h = date.getHours(), m = date.getMinutes(), at = (x) => (x % 24 === 0 ? "midnight" : x % 24 === 12 ? "midday" : names[x % 12]);
  if (m === 0) return h % 12 === 0 ? `It's ${at(h)}.` : `It's ${at(h)} o'clock.`;
  if (m === 15) return `It's quarter past ${at(h)}.`;
  if (m === 30) return `It's half past ${at(h)}.`;
  if (m === 45) return `It's quarter to ${at(h + 1)}.`;
  return `It's ${date.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}.`;
}
/** Which new stories are worth saying, for how chatty you asked it to be. */
export function worthSaying(stories, how, topTen) {
  if (how === "none") return [];
  const list = how === "alerts" ? stories.filter((s) => s.urgent) : how === "all" ? stories : stories.filter((s) => s.urgent || s.outlets.length > 1 || topTen.has(s.id));
  return [...list].sort((a, b) => !!b.urgent - !!a.urgent);
}
