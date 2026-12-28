// The sleep screen: a clock that fills the display, with the things you'd glance at. Touch, press or speak and it asks what you want.
import { FACES, Scene } from "./scene.js";
const $ = (id) => document.getElementById(id);
const SKY = [[[0], "Clear", "sun"], [[1, 2], "Partly cloudy", "part"], [[3], "Cloudy", "cloud"], [[45, 48], "Fog", "cloud"], [[51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], "Rain", "rain"], [[71, 73, 75, 77, 85, 86], "Snow", "snow"], [[95, 96, 99], "Storm", "storm"]];
const cloud = '<path d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.1 9.6 4.2 4.2 0 0 0 7 18z" fill="#cfd8e0"/>';
const ICON = { sun: '<circle cx="12" cy="12" r="4.6" fill="#ffcf24"/><g stroke="#ffcf24" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.4M12 19.600v2.400M2 12h2.400M19.600 12H22M4.930 4.930l1.700 1.700M17.370 17.370l1.700 1.700M4.930 19.070l1.700-1.700M17.370 6.630l1.700-1.700"/></g>', moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z" fill="#dfe8f0"/>', part: `<circle cx="16.500" cy="8" r="3.800" fill="#ffcf24"/>${cloud}`, cloud, rain: `<g transform="translate(0 -3)">${cloud}</g><path d="M8 18l-1 3M12.500 18l-1 3M17 18l-1 3" stroke="#4db5ff" stroke-width="2" stroke-linecap="round"/>`, snow: `<g transform="translate(0 -3)">${cloud}</g><g fill="#fff"><circle cx="8" cy="19" r="1.200"/><circle cx="12" cy="21" r="1.200"/><circle cx="16" cy="19" r="1.200"/></g>`, storm: `<g transform="translate(0 -3)">${cloud}</g><path d="M12.500 14l-3 4.500h3L11 22.500l4.500-5.500h-3l1.500-3z" fill="#ffcf24"/>` };
export const readSky = (d) => { const c = d?.current; if (!c || typeof c.temperature_2m !== "number") return null; const s = SKY.find(([codes]) => codes.includes(c.weather_code)) || SKY[2]; return { now: Math.round(c.temperature_2m), low: Math.round(d.daily?.temperature_2m_min?.[0]), high: Math.round(d.daily?.temperature_2m_max?.[0]), word: s[1], icon: s[2] === "sun" && !c.is_day ? "moon" : s[2] }; };
export const greeting = (h) => (h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : h < 22 ? "Good evening" : "Good night");
const ring = (part, inner, small = "") => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="5" pathLength="100" stroke-dasharray="75 25" stroke-linecap="round" transform="rotate(135 32 32)"/><circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,.88)" stroke-width="5" pathLength="100" stroke-dasharray="${Math.max(0.1, part * 75)} 100" stroke-linecap="round" transform="rotate(135 32 32)"/></svg><b>${inner}</b>${small ? `<i>${small}</i>` : ""}`;

export class Rest {
  /** info() gives { fresh, urgent, mic, up, of }; the rest are things to do. */
  constructor({ prefs, info, onWake, onAsk, onOpen, onClose }) {
    Object.assign(this, { prefs, info, onWake, onAsk, onOpen, onClose }); this.box = $("rest"); this.scene = new Scene($("rest-scene")); this.scene.quality = prefs.quality === "low" || prefs.quality === "high" ? prefs.quality : "balanced"; this.sky = null;
    this.scene.onLost = () => this.box.classList.add("is-plain");
    this.box.addEventListener("pointermove", (e) => this.scene.point(e.clientX / innerWidth, e.clientY / innerHeight));
    this.box.addEventListener("click", (e) => { if (e.target.closest("button, input, form, a")) return; if (this.awake) this.close(); else this.wake(); });
    this.box.addEventListener("cancel", (e) => { e.preventDefault(); this.close(); });
    this.box.addEventListener("keydown", (e) => { if (!this.awake && !["Escape", "Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key) && !e.target.closest("button")) { e.preventDefault(); this.wake(); } });
    $("rest-ask").onsubmit = (e) => { e.preventDefault(); const q = $("rest-q").value.trim(); $("rest-q").value = ""; if (q) { this.close(); this.onAsk(q); } };
  }
  get on() { return this.box.open; }
  open() {
    if (this.on) return;
    document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    this.sleep(); this.box.showModal(); this.box.focus();
    document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).then(() => { this.full = true; }).catch(() => {});    // needs a tap first; without one it just fills the window
    this.look(); this.draw(); this.timer = setInterval(() => this.draw(), 1000); this.weather(); this.onOpen();
  }
  look() { const chrome = FACES.some((f) => f[0] === this.prefs.face) && this.scene.start(this.prefs.face); if (!chrome) this.scene.stop(); this.box.dataset.face = chrome ? "chrome" : this.prefs.face === "black" ? "black" : "glow"; }
  sleep() { this.awake = false; this.box.classList.remove("is-awake"); $("rest-ask").hidden = true; clearTimeout(this.nap); }
  wake() {
    if (!this.on) return; this.awake = true; this.box.classList.add("is-awake"); $("rest-ask").hidden = false; $("rest-hello").textContent = "What would you like?";
    if (matchMedia("(pointer: fine)").matches) $("rest-q").focus();
    clearTimeout(this.nap); this.nap = setTimeout(() => { if (!$("rest-q").value) this.sleep(); this.draw(); }, 45000); this.onWake();
  }
  close() {
    if (!this.on) return; clearInterval(this.timer); this.scene.stop(); this.sleep(); this.box.close();
    if (this.full && document.fullscreenElement) document.exitFullscreen().catch(() => {}); this.full = false; this.onClose();
  }
  async draw() {
    const now = new Date(), i = this.info(), put = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
    put("rest-date", now.toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric" }));
    put("rest-time", this.prefs.h24 ? now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/ [AP]M/, ""));
    if (!this.awake) put("rest-hello", greeting(now.getHours()));
    put("rest-new", i.fresh ? `${i.fresh} new ${i.fresh === 1 ? "story" : "stories"}` : "Nothing new"); $("rest-new").classList.toggle("has-new", !!i.fresh);
    $("rest-alert").hidden = !i.urgent; put("rest-alert", i.urgent || ""); put("rest-note", i.note || "");
    $("rest-mic").setAttribute("aria-pressed", String(i.mic));
    // nudge everything a few dots each minute so nothing burns into the display
    const m = now.getMinutes(); this.box.style.setProperty("--nx", `${[0, 6, 10, 6, 0, -6, -10, -6][m % 8]}px`); this.box.style.setProperty("--ny", `${[-8, -5, 0, 5, 8, 5, 0, -5][m % 8]}px`);
    if (this.drawn === m && this.up === i.up) return; this.drawn = m; this.up = i.up;
    this.battery ??= await navigator.getBattery?.().catch(() => null) ?? false;
    const b = this.battery, w = this.sky, out = [];
    if (b) out.push(`<div class="w w--wide"><b>${Math.round(b.level * 100)}%</b><span>${b.charging ? "Charging" : "Battery"}</span><u><s style="width:${b.level * 100}%"></s></u></div>`);
    if (i.of) out.push(`<div class="w w--ring" role="img" aria-label="${i.up} of ${i.of} websites live">${ring(i.up / i.of, i.up, "live")}</div>`);
    if (w && Number.isFinite(w.high)) out.push(`<div class="w w--ring" role="img" aria-label="${w.now} degrees, low ${w.low}, high ${w.high}">${ring((w.now - w.low) / Math.max(1, w.high - w.low), w.now, `${w.low}&ensp;${w.high}`)}</div>`);
    $("rest-widgets").innerHTML = out.join("");
    $("rest-weather").innerHTML = w ? `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[w.icon]}</svg><span>${w.now}°</span><i>${w.word}</i>` : "";
    if (Date.now() - (this.skyAt || 0) > 20 * 60e3) this.weather();
  }
  /** Asks where you are once, when you switch weather on. The spot is rounded to about a kilometre. */
  place() { return new Promise((done, fail) => navigator.geolocation ? navigator.geolocation.getCurrentPosition((p) => { this.prefs.place = [p.coords.latitude, p.coords.longitude].map((x) => Math.round(x * 100) / 100); done(); }, fail, { timeout: 15000, maximumAge: 36e5 }) : fail(new Error("none"))); }
  async weather() {
    const p = this.prefs.place; if (!p) { this.sky = null; return; } this.skyAt = Date.now();
    try { const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p[0]}&longitude=${p[1]}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1${/-US$/i.test(navigator.language) ? "&temperature_unit=fahrenheit" : ""}`, { signal: AbortSignal.timeout(12000) }); if (r.ok) { this.sky = readSky(await r.json()); this.drawn = -1; } } catch { /* the last reading stays up */ }
  }
}
