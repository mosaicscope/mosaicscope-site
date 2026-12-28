import { h } from "./dom";
import type { Simulation } from "../sim/Simulation";
import { dropTrial, guideTarget, METRES, trialClock } from "../sim/StreetGoals";

/** One small pill that says where you are heading: arrow, distance, name, and the clock during a time trial. */
export class GuidePill {
  readonly el: HTMLElement; private arrow = h("i", { text: "➤", "aria-hidden": "true" }); private text = h("span"); private last = "";
  constructor(private sim: () => Simulation, private bearing: (dx: number, dy: number) => number) {
    this.el = h("div.guide-pill.hidden", { role: "group", "aria-label": "Waypoint" }, [this.arrow, this.text, h("button", { "aria-label": "Clear waypoint", text: "×", onclick: () => this.clear() })]);
  }
  private clear(): void { const sim = this.sim(), t = guideTarget(sim); if (t?.kind === "trial") dropTrial(sim); else if (t?.kind === "waypoint") sim.life.markers = sim.life.markers.filter(m => !(m.icon === "⌖" && m.x === t.x && m.y === t.y)); this.update(); }
  update(): void {
    const sim = this.sim(), t = guideTarget(sim), p = sim.player; this.el.classList.toggle("hidden", !t || p.inside >= 0); if (!t) return;
    const dx = t.x - p.x, dy = t.y - p.y, m = Math.hypot(dx, dy) * METRES;
    // your own waypoint clears itself once you are there
    if (t.kind === "waypoint" && m < 6) { this.clear(); return; }
    this.arrow.style.transform = `rotate(${this.bearing(dx, dy).toFixed(3)}rad)`;
    const trial = sim.worldFun.goals?.trial, text = `${m >= 1000 ? (m / 1000).toFixed(1) + " km" : Math.round(m) + " m"} · ${t.name}${trial ? ` · ${trialClock(sim, trial).toFixed(0)}s / ${trial.par}s` : ""}`;
    if (text !== this.last) { this.last = text; this.text.textContent = text; } this.el.classList.toggle("fixed", t.kind === "mission");
  }
}
