// Official emergency feeds, straight from the agencies that issue them: free, public and never behind a paywall.
// Each story carries "whole" (the text is all there is, so there's no page to scan), "until" (when it expires) and
// "urgent" (big enough to go to the very top wherever you are).
import { brief, parseFeed, plain, webUrl } from "./feeds.js";

/** Earthquakes from the US Geological Survey, worldwide: strong ones, and any with a tsunami flag or a damage alert. */
export function parseQuakes(data, now = Date.now()) {
  return (data?.features || []).map((f) => f.properties || {}).filter((p) => p.type === "earthquake" && Number.isFinite(p.mag) && p.time && (p.mag >= 5.8 || p.tsunami || /yellow|orange|red/.test(p.alert || ""))).map((p) => ({
    source: "usgs", title: `Magnitude ${p.mag.toFixed(1)} earthquake: ${plain(p.place) || "location being confirmed"}`, url: webUrl(p.url), time: Math.min(p.time, now), image: "", whole: true,
    text: [`The US Geological Survey measured this earthquake at magnitude ${p.mag.toFixed(1)}.`, p.alert && p.alert !== "green" ? `Its estimate of damage and casualties is at ${p.alert} level.` : "", p.felt ? `${p.felt} ${p.felt === 1 ? "person has" : "people have"} reported feeling it.` : "", p.tsunami ? "Tsunami information may have been issued. Check tsunami.gov or your local authority." : "", p.status === "automatic" ? "This is an automatic reading and may be revised." : ""].filter(Boolean).join(" "),
    urgent: p.mag >= 7 || /orange|red/.test(p.alert || ""),
  })).filter((q) => q.url);
}

/** Disasters worldwide from GDACS (the UN and European Commission). Green alerts are routine and left out. */
export function parseDisasters(xml, now = Date.now()) {
  return String(xml || "").split(/<item(?=[\s>])/i).slice(1).flatMap((part) => {
    const level = (part.match(/<gdacs:alertlevel>\s*(\w+)/i) || [])[1];
    if (!/^(orange|red)$/i.test(level || "") || /<gdacs:iscurrent>\s*false/i.test(part)) return [];
    const [s] = parseFeed(`<item${part}`, { id: "gdacs" }, now);
    if (!s) return [];
    const what = s.title.replace(/^(green|orange|red)\s+/i, "").replace(/\bMagnitude (\d+(?:\.\d+)?)M\b/gi, "magnitude $1").replace(/,?\s*Depth:\s*[\d.]+\s*km/i, "").replace(/\s+\d\d\/\d\d\/\d{4}.*$/, "").replace(/^(flood|drought|forest fire|volcan\w*) (alert|notification) /i, "$1 ").replace(/\s*\.$/, "");
    return [{ ...s, url: s.url.replace(/^http:/, "https:"), title: `${level[0].toUpperCase()}${level.slice(1).toLowerCase()} alert: ${what}`, whole: true, urgent: /red/i.test(level) && now - s.time < 24 * 3600e3 }];
  });
}

/** The most severe weather warnings in force from the US National Weather Service. */
export function parseWeather(data, now = Date.now()) {
  const groups = new Map();
  for (const f of data?.features || []) {
    const p = f.properties || {}, until = Date.parse(p.ends || p.expires), time = Date.parse(p.sent);
    if (!p.event || !webUrl(p["@id"]) || !(until > now) || !Number.isFinite(time) || p.status !== "Actual" || p.messageType === "Cancel") continue;
    const id = `${p.event} ${p.senderName}`, had = groups.get(id);
    if (had) { had.areas.push(plain(p.areaDesc)); had.until = Math.max(had.until, until); continue; }
    groups.set(id, { p, until, time, areas: [plain(p.areaDesc)] });
  }
  return [...groups.values()].sort((a, b) => b.time - a.time).slice(0, 12).map(({ p, until, time, areas }) => {
    const list = [...new Set(areas.join("; ").split(/;\s*/))], where = list.slice(0, 3).join(", ") + (list.length > 3 ? ` and ${list.length - 3} more areas` : "");
    const say = (t) => plain(String(t || "").replace(/\* ?[A-Z][A-Z /]+\.\.\./g, " ").replace(/\.\.\./g, ", ").replace(/\n/g, " "));
    return { source: "nws", title: `${p.event}: ${where}`, url: webUrl(p["@id"]), page: "https://www.weather.gov/", time: Math.min(time, now), until, image: "", whole: true, text: [brief(say(p.description), 500), p.instruction ? `What to do: ${brief(say(p.instruction), 400)}` : ""].filter(Boolean).join(" ") };
  });
}

/** Disease outbreak notices from the World Health Organization. */
export function parseOutbreaks(data, now = Date.now()) {
  return (data?.value || []).map((v) => ({ source: "who", title: plain(v.Title || v.OverrideTitle), url: webUrl(`https://www.who.int/emergencies/disease-outbreak-news/item${v.ItemDefaultUrl || `/${v.UrlName}`}`), time: Math.min(Date.parse(v.PublicationDateAndTime || v.PublicationDate), now), text: brief(v.Summary || v.Overview || "", 500), image: "" }))
    .filter((v) => v.title && v.url && Number.isFinite(v.time)).map((v) => ({ ...v, title: /outbreak|disease/i.test(v.title) ? v.title : `Outbreak notice: ${v.title}` }));
}
