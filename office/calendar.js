// Mosaic Calendar: month view, events, reminders, .ics in and out.
import { el, btn, group, download, chooseFile } from "./ui.js";
import { parseIcs } from "./formats.js";

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// every: each 2nd week and so on; until: the last day; skip: days taken out of a repeating event
export function occursOn(e, day) {
  if (day < e.date || (e.until && day > e.until) || e.skip?.includes(day)) return false;
  if (!e.repeat) return day === e.date;
  const a = new Date(e.date + "T12:00Z"), b = new Date(day + "T12:00Z"), n = e.every || 1, days = Math.round((b - a) / 864e5), months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (e.repeat === "daily") return days % n === 0;
  if (e.repeat === "weekly") return days % (7 * n) === 0;
  if (e.repeat === "monthly") return a.getUTCDate() === b.getUTCDate() && months % n === 0;
  if (e.repeat === "yearly") return day.slice(5) === e.date.slice(5) && (months / 12) % n === 0;
  return day === e.date;
}
const escIcs = (s) => String(s).replace(/([\\,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
export const toIcs = (events) => ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MosaicScope//Office//EN", ...events.flatMap((e) => ["BEGIN:VEVENT", `UID:${e.id}@mosaic`, `DTSTART:${e.date.replace(/-/g, "")}${e.time ? "T" + e.time.replace(":", "") + "00" : ""}`, `SUMMARY:${escIcs(e.title)}`, e.notes ? `DESCRIPTION:${escIcs(e.notes)}` : null, e.time ? `DURATION:PT${e.mins || 60}M` : null, e.repeat ? `RRULE:FREQ=${e.repeat.toUpperCase()}${e.every > 1 ? ";INTERVAL=" + e.every : ""}${e.until ? ";UNTIL=" + e.until.replace(/-/g, "") + (e.time ? "T235959" : "") : ""}` : null, ...(e.skip || []).map((d) => `EXDATE:${d.replace(/-/g, "")}${e.time ? "T" + e.time.replace(":", "") + "00" : ""}`), "END:VEVENT"].filter(Boolean)), "END:VCALENDAR", ""].join("\r\n");

export function mountCalendar({ doc, view, ribbon, changed }) {
  const data = doc.data;
  data.events ||= [];
  let month = new Date();
  month.setDate(1);
  const grid = el("div", { className: "month" }), heading = el("b");
  const save = () => { changed(); draw(); };
  function edit(e, date) {
    const d = document.getElementById("dialog");
    const field = (label, props) => { const i = el("input", props); return [el("label", {}, label, i), i]; };
    const [l1, title] = field("Event", { value: e?.title || "", required: true }), [l2, when] = field("Date", { type: "date", value: e?.date || date, required: true }), [l3, time] = field("Time", { type: "time", value: e?.time || "" }), [l4, notes] = field("Notes", { value: e?.notes || "" }), [l5, mins] = field("Minutes", { type: "number", min: 5, step: 5, value: e?.mins || 60 });
    const repeat = el("select", {}, ["", "daily", "weekly", "monthly", "yearly"].map((v) => el("option", { value: v, selected: v === (e?.repeat || "") }, v || "Does not repeat")));
    d.replaceChildren(el("form", { onsubmit: (ev) => { ev.preventDefault(); const next = { ...e, mins: Math.max(1, Math.round(+mins.value) || 60), id: e?.id || crypto.randomUUID(), title: title.value, date: when.value, time: time.value, notes: notes.value, repeat: repeat.value }; if (e) data.events[data.events.indexOf(e)] = next; else data.events.push(next); d.close(); save(); if (next.time && "Notification" in window && Notification.permission === "default") Notification.requestPermission(); } },
      el("h2", {}, e ? "Edit event" : "New event"), l1, l2, l3, l5, el("label", {}, "Repeats", repeat), l4,
      el("div", { className: "row" }, e && el("button", { type: "button", onclick: () => { data.events.splice(data.events.indexOf(e), 1); d.close(); save(); } }, "Delete"), el("button", { type: "button", onclick: () => d.close() }, "Cancel"), el("button", { className: "primary" }, "Save"))));
    d.oncancel = null;
    d.showModal();
  }
  function draw() {
    heading.textContent = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const start = new Date(month);
    start.setDate(1 - ((start.getDay() + 6) % 7));
    const today = iso(new Date());
    grid.replaceChildren(...["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((n) => el("b", {}, n)), ...Array.from({ length: 42 }, (_, i) => {
      const day = new Date(start); day.setDate(start.getDate() + i);
      const key = iso(day), events = data.events.filter((e) => occursOn(e, key)).sort((a, b) => (a.time || "").localeCompare(b.time || ""));
      return el("div", { className: `day${day.getMonth() === month.getMonth() ? "" : " other"}${key === today ? " today" : ""}`, onclick: () => edit(null, key) },
        el("button", { className: "num", "aria-label": "Add event on " + key }, String(day.getDate())),
        events.map((e) => el("button", { className: "event", onclick: (ev) => { ev.stopPropagation(); edit(e); } }, (e.time ? e.time + " " : "") + e.title)));
    }));
  }
  const step = (n) => { month.setMonth(month.getMonth() + n); draw(); };
  const merge = (events) => { data.events.push(...events.map((e) => ({ id: crypto.randomUUID(), ...e }))); save(); };
  ribbon.append(group(btn("‹", "Previous month", () => step(-1)), btn("Today", "Go to today", () => { month = new Date(); month.setDate(1); draw(); }), btn("›", "Next month", () => step(1)), heading),
    group(btn("+ Event", "New event", () => edit(null, iso(new Date()))), btn("Import .ics", "Import a calendar file", async () => { const f = await chooseFile(".ics"); if (f) merge(parseIcs(await f.text())); }), btn("Export .ics", "Export for other calendars", () => download((doc.title || "calendar") + ".ics", new Blob([toIcs(data.events)], { type: "text/calendar" })))));
  view.append(el("div", { className: "cal" }, grid));
  draw();
  const told = new Set();
  const remind = setInterval(() => {
    const now = new Date(), day = iso(now), time = now.toTimeString().slice(0, 5);
    for (const e of data.events) if (e.time === time && occursOn(e, day) && !told.has(e.id + day) && "Notification" in window && Notification.permission === "granted") { told.add(e.id + day); new Notification(e.title, { body: e.notes || e.time }); }
  }, 20000);
  return {
    destroy: () => clearInterval(remind),
    api: { type: "cal",
      premium: () => { const was = JSON.stringify(data); return { data, title: () => doc.title, save, goto: (day) => { month = new Date(day + "T12:00"); month.setDate(1); draw(); }, before: () => () => { for (const k of Object.keys(data)) delete data[k]; Object.assign(data, JSON.parse(was)); save(); } }; },
       text: () => data.events.map((e) => `${e.date} ${e.time || ""} ${e.title}`).join("\n"), selection: () => "", insert: (t) => merge([{ date: iso(new Date()), time: "", title: t }]), replace() {}, transform() {}, insertHTML() {} },
  };
}
