// Free time, clashes and fitting things in. Days are "2027-01-31", times are minutes after midnight. Pure.
import { occursOn } from "./calendar.js";

export const mins = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; };
export const clock = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(Math.round(n % 60)).padStart(2, "0")}`;
export const plus = (day, n) => { const d = new Date(day + "T12:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const weekday = (day) => new Date(day + "T12:00Z").getUTCDay();
export const monday = (day) => plus(day, -((weekday(day) + 6) % 7));
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const AWAY = /\b(holiday|annual leave|on leave|out of office|ooo|vacation|sick)\b/i;
export const length = (e) => e.mins || 60;
// what happens on a day: [{ e, from, to }], with an event that runs past midnight carried over
export function onDay(events, day) {
  const out = [], before = plus(day, -1);
  for (const e of events) {
    if (!e.time) { if (!e.free && AWAY.test(e.title) && occursOn(e, day)) out.push({ e, from: 0, to: 1440, all: true }); continue; }
    const s = mins(e.time), n = length(e);
    if (occursOn(e, day)) out.push({ e, from: s, to: Math.min(1440, s + n) });
    if (s + n > 1440 && occursOn(e, before)) out.push({ e, from: 0, to: Math.min(1440, s + n - 1440), over: true });
  }
  return out.sort((a, b) => a.from - b.from || a.to - b.to);
}
export function gaps(events, day, { from, to, days, edge = 0 }, now = null) {
  if (days && !days.includes(weekday(day))) return [];
  let at = Math.max(from, now && now.day === day ? now.at : 0);
  if (now && day < now.day) return [];
  const out = [];
  for (const b of onDay(events, day)) { if (b.e.free) continue; const s = b.from - edge, t = b.to + edge; if (s > at) out.push([at, Math.min(s, to)]); at = Math.max(at, t); if (at >= to) break; }
  if (at < to) out.push([at, to]);
  return out.filter(([a, b]) => b > a);
}
const up = (n, step) => Math.ceil(n / step) * step;
// earliest deadline first, in blocks, so nothing with a near date waits behind something later
export function fit(tasks, events, hours, now, { block = 120, least = 30, rest = 0, ahead = 60 } = {}) {
  const placed = [], late = [], held = [...events];
  for (const t of [...tasks].sort((a, b) => (a.by || "9999") < (b.by || "9999") ? -1 : (a.by || "9999") > (b.by || "9999") ? 1 : (b.top ? 1 : 0) - (a.top ? 1 : 0))) {
    let left = t.mins;
    const last = t.by && t.by < plus(now.day, ahead) ? t.by : plus(now.day, ahead), mine = [];
    for (let d = now.day; d <= last && left > 0; d = plus(d, 1)) for (const [a, b] of gaps(held, d, { ...hours, edge: rest }, now)) { let s = up(a, 15); while (left > 0) { const n = Math.min(left, block, b - s); if (n < Math.min(least, left)) break; const e = { title: t.title, date: d, time: clock(s), mins: n, task: true }; mine.push(e); held.push(e); left -= n; s = up(s + n + Math.max(rest, left > 0 && n === block ? 15 : 0), 15); } if (left <= 0) break; }
    placed.push(...mine);
    if (left > 0) late.push({ ...t, left });
  }
  return { placed, late };
}
export const freeMins = (events, hours, now, by, least = 30) => { let n = 0; for (let d = now.day; d <= by; d = plus(d, 1)) for (const [a, b] of gaps(events, d, hours, now)) if (b - a >= least) n += b - a; return n; };
export function risk(tasks, events, hours, now) {
  let need = 0;
  return tasks.filter((t) => t.by).sort((a, b) => (a.by < b.by ? -1 : 1)).map((t) => { need += t.mins; const free = t.by < now.day ? 0 : freeMins(events, hours, now, t.by), spare = free - need; return { ...t, need, free, spare, state: spare < 0 ? "No" : need > free * 0.8 ? "Tight" : "Yes" }; });
}
export function clashes(events, from, n) {
  const out = [];
  for (let i = 0; i < n; i++) { const day = plus(from, i), list = onDay(events, day).filter((q) => !q.all && !q.over && !q.e.free); list.forEach((a, k) => list.slice(k + 1).forEach((b) => b.from < a.to && out.push({ day, a, b }))); }
  return out;
}
export function nextFree(events, e, day, hours, now, ahead = 14) { const n = length(e), rest = events.filter((q) => q !== e || q.repeat); for (let i = 0; i <= ahead; i++) { const d = plus(day, i); for (const [a, b] of gaps(rest, d, hours, now)) { const s = up(a, 15); if (b - s >= n) return { date: d, time: clock(s) }; } } return null; }
// one occurrence moves; the rest of a repeating event stays
export function move(events, e, day, to) { const at = events.indexOf(e); if (!e.repeat) { events[at] = { ...e, ...to }; return; } const { repeat, every, until, skip, ...one } = e; events[at] = { ...e, skip: [...(skip || []), day] }; events.push({ ...one, id: crypto.randomUUID(), ...to }); }
// times when everyone is free: calendars is a list of event lists
export function shared(calendars, hours, now, n, { ahead = 14, edge = 0, step = 30, most = 20, perDay = 3, notice = 0 } = {}) {
  const out = [], all = calendars.flat(); let start = { ...now, at: now.at + notice };
  while (start.at >= 1440) start = { day: plus(start.day, 1), at: start.at - 1440 };
  for (let i = 0; i <= ahead && out.length < most; i++) { const day = plus(now.day, i); let k = 0; for (const [a, b] of gaps(all, day, { ...hours, edge }, start)) for (let s = up(a, step); s + n <= b && k < perDay && out.length < most; s += Math.max(step, n)) { out.push({ date: day, time: clock(s), mins: n }); k++; } }
  return out;
}
export function fair(meetings, people, from = {}) { // people: [{ name, events }]
  const n = Object.fromEntries(people.map((p) => [p.name, from[p.name] || 0])), held = new Map(people.map((p) => [p.name, [...p.events]])); let last = -1;
  return [...meetings].sort((a, b) => (a.date + a.time < b.date + b.time ? -1 : 1)).map((m) => {
    const s = mins(m.time), t = s + length(m), free = people.map((p, i) => ({ p, i })).filter(({ p }) => !onDay(held.get(p.name), m.date).some((q) => !q.e.free && q.from < t && q.to > s));
    free.sort((a, b) => n[a.p.name] - n[b.p.name] || ((a.i - last - 1 + people.length) % people.length) - ((b.i - last - 1 + people.length) % people.length));
    const who = free[0]; if (who) { n[who.p.name]++; held.get(who.p.name).push(m); last = who.i; }
    return { m, who: who?.p.name || "" };
  });
}
const KINDS = [["One to one", /\b(1[:\- ]?1|1 on 1|one[- ]to[- ]one|catch[- ]?up)\b/i], ["Interviews", /\binterview|candidate\b/i], ["Customers", /\b(client|customer|sales|demo|pitch|prospect|supplier)\b/i], ["Travel", /\b(travel|flight|train|drive|commute)\b/i], ["Focus and tasks", /\b(focus|deep work|write|writing|prep|task|admin|report)\b/i], ["Team meetings", /\b(team|stand-?up|sync|retro|planning|review|all[- ]hands|weekly|meeting|workshop|board)\b/i], ["Personal", /\b(lunch|gym|doctor|dentist|birthday|school|holiday|dinner|family)\b/i]];
export const kindOf = (e) => (e.travel ? "Travel" : e.task ? "Focus and tasks" : KINDS.find((k) => k[1].test(e.title))?.[0] || "Other");
export function report(events, from, weeks) { const out = new Map(), names = Array.from({ length: weeks }, (_, i) => plus(from, i * 7)); names.forEach((w, i) => { for (let d = 0; d < 7; d++) for (const q of onDay(events, plus(w, d))) { if (q.all || q.e.free) continue; const k = kindOf(q.e); (out.get(k) || out.set(k, Array(weeks).fill(0)).get(k))[i] += q.to - q.from; } }); return { weeks: names, rows: [...out].sort((a, b) => b[1].reduce((x, y) => x + y, 0) - a[1].reduce((x, y) => x + y, 0)) }; }
