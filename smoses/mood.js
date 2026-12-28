// How a line should be said. It looks at the story and the sentence, and gives the voice a pace, a pitch, how lively to be,
// and how long to rest afterwards. Sad news slows down, emergencies tighten up, good news lifts, quotes and questions move more.
const GRAVE = /\b(kill(s|ed|ing)?|die[sd]?|dead(ly)?|deaths?|dying|murder\w*|massacre|funeral|mourn\w*|victims?|casualt\w+|bodies|suicide|fatal\w*|tragedy|genocide|stampede|crush(ed)?|famine|abus(e|ed)|grie[fv]\w*)\b/i;
const URGENT = /\b(evacuat\w+|warnings?|take (cover|shelter)|emergency|breaking|tsunami|imminent|life-threatening|urgent\w*|seek shelter|earthquake)\b/i;
const BRIGHT = /\b(wins?|won|celebrat\w+|breakthrough|rescued|cured?|triumph\w*|delight\w*|joy|champions?|success\w*|saved|first ever|milestone|award(s|ed)?|discover(s|ed|y))\b/i;
const MOODS = {
  calm: { speed: 1, pitch: 1, lively: 1, rest: 0.26 },
  grave: { speed: 0.92, pitch: 0.965, lively: 0.8, rest: 0.46 },
  urgent: { speed: 1.07, pitch: 1.025, lively: 1.15, rest: 0.16 },
  bright: { speed: 1.04, pitch: 1.04, lively: 1.45, rest: 0.22 },
};
/** The feel of a whole story, from its headline and summary. */
export function toneOf(story) {
  const t = `${story?.title || ""} ${story?.text || ""}`;
  return story?.urgent ? "urgent" : GRAVE.test(t) ? "grave" : URGENT.test(story?.title || "") ? "urgent" : BRIGHT.test(t) ? "bright" : "calm";
}
/** How the voice moves through a line. `at` is the sentence's place in its item: voices sink a little in pitch as a run of sentences goes on, then reset. */
export function moodOf(line, tone = "calm", at = 0) {
  const own = GRAVE.test(line) ? "grave" : tone === "grave" ? "grave" : URGENT.test(line) ? "urgent" : BRIGHT.test(line) ? "bright" : tone;
  const m = { name: own, ...MOODS[own] };
  if (/\?["”’]?$/.test(line)) { m.pitch *= 1.015; m.lively *= 1.25; m.rest += 0.1; }
  if (/^["“]|["“][^"”]{25,}["”]/.test(line)) { m.lively *= 1.25; m.speed *= 0.98; }
  if (/!$/.test(line) && own !== "grave") { m.lively *= 1.2; m.speed *= 1.03; }
  if (/^From .{2,60}\.$/.test(line)) m.rest = 0.34;
  // research on synthetic speech: pauses at phrase breaks sound more natural than slowing every word, and a pause should shrink as the speaking rate rises
  m.rest = m.rest / Math.max(0.6, m.speed);
  if (/[,;:]["”’)]?$/.test(line)) m.rest = Math.min(m.rest, 0.2);
  m.pitch *= 1 - 0.01 * Math.min(at, 8);
  // phrase-final lengthening: the last word of a sentence is held a touch longer
  if (/[.!?]["”’)]?$/.test(line)) m.speed *= 0.98;
  return m;
}
/** Cleans up a clip: trims dead air, evens the loudness from one sentence to the next, and softens the edges so nothing clicks. */
export function polish(pcm, rate) {
  const hush = 0.006; let a = 0, b = pcm.length - 1;
  while (a < b && Math.abs(pcm[a]) < hush) a++;
  while (b > a && Math.abs(pcm[b]) < hush) b--;
  a = Math.max(0, a - Math.round(rate * 0.03)); b = Math.min(pcm.length, b + Math.round(rate * 0.08));
  const out = pcm.slice(a, b); let peak = 1e-6, sum = 0, n = 0;
  for (const x of out) { const v = Math.abs(x); if (v > peak) peak = v; if (v > 0.02) { sum += x * x; n++; } }
  const gain = Math.min(0.92 / peak, 0.13 / Math.sqrt(sum / Math.max(1, n) || 1)), edge = Math.min(out.length >> 1, Math.round(rate * 0.006));
  for (let i = 0; i < out.length; i++) out[i] *= gain * Math.min(1, i / edge, (out.length - 1 - i) / edge);
  return out;
}
