// Works out what this computer can handle and keeps checking while the app runs. A web page can't read a processor's or graphics chip's
// real load or temperature, so this uses what the browser does disclose, plus how smoothly frames are actually arriving.
const TIERS = ["low", "balanced", "high"];
const gl2 = () => { try { const c = document.createElement("canvas"), g = c.getContext("webgl2"); if (!g) return null; const d = g.getExtension("WEBGL_debug_renderer_info"); const r = d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER); g.getExtension("WEBGL_lose_context")?.loseContext(); return String(r); } catch { return null; } };
const rank = (s) => (/swiftshader|llvmpipe|software|basic render/i.test(s || "") ? 0 : /intel.*(hd|uhd|iris)|mali|adreno 5|apple gpu.*a1[0-4]?\b/i.test(s || "") ? 1 : /rtx|rx \d|radeon (pro )?(rx|5\d{3}|6\d{3}|7\d{3})|apple (m\d|gpu)|adreno 7|mali-g7|arc/i.test(s || "") ? 3 : 2);
export class Hardware {
  constructor() {
    this.frames = []; this.long = 0; this.log = []; this.tierNow = "balanced";
    const n = navigator, c = n.connection || {};
    this.spec = { cores: n.hardwareConcurrency || 1, memory: n.deviceMemory || null, touch: n.maxTouchPoints > 0, screen: `${screen.width} × ${screen.height}`, pixelRatio: devicePixelRatio, reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches, saveData: !!c.saveData, browser: n.userAgent.match(/(Firefox|Edg|Chrome|Safari)\/[\d.]+/)?.[0] || "Unknown browser", system: /Windows/.test(n.userAgent) ? "Windows" : /Mac/.test(n.userAgent) ? "Mac" : /Android/.test(n.userAgent) ? "Android" : /iPhone|iPad/.test(n.userAgent) ? "iPhone or iPad" : /Linux/.test(n.userAgent) ? "Linux" : "Unknown" };
    this.net = { type: c.effectiveType || "unknown", rtt: c.rtt ?? null, downlink: c.downlink ?? null, online: n.onLine };
    c.addEventListener?.("change", () => { this.net = { ...this.net, type: c.effectiveType || "unknown", rtt: c.rtt ?? null, downlink: c.downlink ?? null }; });
    addEventListener("online", () => { this.net.online = true; this.note("Back online"); }); addEventListener("offline", () => { this.net.online = false; this.note("You're offline. Stories will come back when you reconnect."); });
    try { new PerformanceObserver((l) => { this.long += l.getEntries().length; }).observe({ entryTypes: ["longtask"] }); } catch { /* not on every browser */ }
    this.gpuName = gl2(); this.gpuRank = rank(this.gpuName);
    navigator.gpu?.requestAdapter?.().then((a) => { this.webgpu = !!a; if (a?.info) this.gpuName ||= [a.info.vendor, a.info.architecture].filter(Boolean).join(" "); }).catch(() => { this.webgpu = false; });
    navigator.getBattery?.().then((b) => { this.battery = b; b.addEventListener("levelchange", () => this.change()); b.addEventListener("chargingchange", () => this.change()); }).catch(() => {});
  }
  note(text) { this.log.unshift({ at: Date.now(), text }); this.log.length = Math.min(this.log.length, 20); this.onChange?.(); }
  change() { this.onChange?.(); }
  /** Called every frame. Keeps the last few seconds of frame times. */
  frame(ms) { if (ms > 0 && ms < 2000) { this.frames.push(ms); if (this.frames.length > 240) this.frames.shift(); } }
  stats() {
    const f = [...this.frames].sort((a, b) => a - b), at = (p) => (f.length ? Math.round(f[Math.min(f.length - 1, Math.floor(f.length * p))] * 10) / 10 : null);
    const fps = f.length ? Math.round(1000 / (f.reduce((a, b) => a + b, 0) / f.length)) : null;
    return { fps, median: at(0.5), p95: at(0.95), longTasks: this.long, gpu: this.gpuName || "Not shown by this browser", webgpu: !!this.webgpu, net: this.net, battery: this.battery ? { level: Math.round(this.battery.level * 100), charging: this.battery.charging } : null };
  }
  /** The best clock quality this computer can keep up with, judged from what it reports and how its frames are behaving right now. */
  suggest() {
    const s = this.spec; let score = 1;
    if (s.cores >= 8) score += 1; else if (s.cores <= 2) score -= 1;
    if (s.memory && s.memory >= 8) score += 0.5; else if (s.memory && s.memory <= 2) score -= 1;
    score += this.gpuRank === 3 ? 1 : this.gpuRank === 0 ? -1.5 : this.gpuRank === 1 ? -0.5 : 0;
    if (this.battery && !this.battery.charging && this.battery.level < 0.2) score -= 1;
    if (s.saveData || (this.net.type && /2g|slow/.test(this.net.type))) score -= 0.5;
    const base = score >= 2.5 ? "high" : score >= 1 ? "balanced" : "low", st = this.stats(), struggling = st.p95 && st.p95 > 40, smooth = st.p95 && st.p95 < 22;
    let i = TIERS.indexOf(base); if (struggling) i = Math.max(0, i - 1); else if (smooth && this.tierNow !== base) i = Math.min(2, TIERS.indexOf(this.tierNow) + (this.lastUp && Date.now() - this.lastUp > 30e3 ? 1 : 0));
    const next = TIERS[i]; if (TIERS.indexOf(next) > TIERS.indexOf(this.tierNow)) this.lastUp = Date.now(); if (next !== this.tierNow) this.note(`Clock quality ${struggling ? "lowered" : "raised"} to ${next} to keep it smooth`); this.tierNow = next; return next;
  }
  /** What the Computer tab shows: a plain description and the honest limits. */
  describe() {
    const s = this.spec, st = this.stats(), tier = this.suggest(); return { tier, rows: [["System", s.system], ["Browser", s.browser], ["Processor cores", String(s.cores)], ["Memory", s.memory ? `${s.memory} GB or more` : "Not shared by this browser"], ["Graphics chip", st.gpu], ["Graphics computing (WebGPU)", st.webgpu ? "Available" : "Not available"], ["Screen", s.screen], ["Touchscreen", s.touch ? "Yes" : "No"], ["Frame rate now", st.fps ? `${st.fps} per second` : "Measuring"], ["Smoothness (slowest 5% of frames)", st.p95 ? `${st.p95} ms` : "Measuring"], ["Slow-downs this session", String(st.longTasks)], ["Network", st.net.online ? `${st.net.type}${st.net.rtt ? `, ${st.net.rtt} ms delay` : ""}` : "Offline"], ["Battery", st.battery ? `${st.battery.level}%${st.battery.charging ? ", charging" : ""}` : "Not shared by this browser"]], limits: "A web page can't read this computer's real processor load, graphics load or temperature. Smoses judges from the things above and from how smoothly frames arrive." };
  }
}
