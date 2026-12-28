// The activity log: what Smoses is doing in the background, in everyday words. Kept only while the app is open.
export class Log {
  constructor(max = 150) { this.max = max; this.list = []; this.onChange = () => {}; }
  /** kind: "ok" done, "busy" under way, "bad" a problem. A repeat of the last line just moves its time on. */
  add(text, kind = "ok", now = Date.now()) {
    const last = this.list[0];
    if (last?.text === text) { last.time = now; last.times++; } else { this.list.unshift({ text, kind, time: now, times: 1 }); this.list.length = Math.min(this.list.length, this.max); }
    this.onChange();
  }
  latest(n = 3) { return this.list.slice(0, n).map((e) => e.text); }
}
