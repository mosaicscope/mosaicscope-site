import { h } from "./dom";
import type { ModalHost } from "./Modals";
import type { Simulation } from "../sim/Simulation";
import { MILESTONES, dropTrial, goalProgress, goalsOf, hiddenTilesNear, startTrial, todaysGoals, dayOf, METRES } from "../sim/StreetGoals";

const meter = (now: number, target: number): HTMLElement => h("div.goal-meter", { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": target, "aria-valuenow": Math.min(now, target) }, [h("i", { style: { width: Math.min(100, now / target * 100) + "%" } })]);
const row = (title: string, brief: string, now: number, target: number, reward: string, unit = ""): HTMLElement => { const done = now >= target, n = (v: number) => Math.floor(v).toLocaleString("en-NZ"); return h("li.goal-row" + (done ? ".done" : ""), null, [h("div", null, [h("b", { text: title }), h("small", { text: brief })]), h("span", { text: done ? "Done" : `${n(now)} / ${n(target)}${unit}` }), h("em", { text: reward }), meter(now, target)]); };

/** Daily goals, hidden tiles, time trials and milestones in one place. */
export function showGoals(modal: ModalHost, sim: Simulation, done: (message: string) => void, guide: (x: number, y: number, name: string) => void, tab: "Today" | "Trials" | "Milestones" = "Today"): void {
  const s = goalsOf(sim), body = h("div.goals"), nav = h("div.goal-tabs", { role: "group", "aria-label": "Goal sections" });
  const draw = (on: typeof tab): void => {
    nav.replaceChildren(...(["Today", "Trials", "Milestones"] as const).map(t => h("button.btn", { text: t, "aria-pressed": String(t === on), onclick: () => draw(t) })));
    if (on === "Today") {
      const near = hiddenTilesNear(sim, sim.player.x, sim.player.y, 2).sort((a, b) => Math.hypot(a.x - sim.player.x, a.y - sim.player.y) - Math.hypot(b.x - sim.player.x, b.y - sim.player.y))[0];
      body.replaceChildren(h("ul", null, todaysGoals(dayOf(sim)).map(g => row(g.text(g.target), "", goalProgress(sim, g), g.target, "$40", g.unit ? " " + g.unit : ""))),
        h("p.goal-note", { text: `Clear all three for another $100.${s.streak ? ` Streak: ${s.streak} day${s.streak > 1 ? "s" : ""}.` : ""}` }),
        h("div.goal-card", null, [h("div", null, [h("b", { text: `Mosaic tiles · ${s.found.length} found` }), h("small", { text: near ? `The nearest is about ${Math.max(5, Math.round(Math.hypot(near.x - sim.player.x, near.y - sim.player.y) * METRES / 10) * 10)} m away. Look for the glow on the pavement.` : "None left around here. Head for a new block." })]),
          near ? h("button.btn", { text: "Point me there", onclick: () => { modal.close(); guide(near.x, near.y, "Mosaic tile"); } }) : null]));
    } else if (on === "Trials") {
      const start = (kind: "foot" | "car") => () => { const text = startTrial(sim, kind); if (s.trial) { modal.close(); done(text); } else note.textContent = text; }, note = h("p.goal-note", { role: "status", text: "Five checkpoints from wherever you stand. Gold is 20% under par, silver beats par, bronze is within 40%." });
      body.replaceChildren(note, h("div.goal-card", null, [h("div", null, [h("b", { text: "Street sprint" }), h("small", { text: s.best.foot ? `Best pace ${s.best.foot.toFixed(1)} km/h` : "On foot, no finishes yet" })]), h("button.btn", { text: "Start sprint", disabled: !!s.trial, onclick: start("foot") })]),
        h("div.goal-card", null, [h("div", null, [h("b", { text: "Driving run" }), h("small", { text: s.best.car ? `Best pace ${s.best.car.toFixed(1)} km/h` : "In any car, no finishes yet" })]), h("button.btn", { text: "Start run", disabled: !!s.trial, onclick: start("car") })]),
        h("p.goal-note", { text: `Medals: ${s.medals.gold} gold, ${s.medals.silver} silver, ${s.medals.bronze} bronze` }), ...(s.trial ? [h("button.btn", { text: "Drop current trial", onclick: () => { dropTrial(sim); draw("Trials"); } })] : []));
    } else body.replaceChildren(h("ul.goal-grid", null, MILESTONES.map(m => row(m.title, m.brief, s.milestones.includes(m.id) ? m.target : m.value(sim, s), m.target, "$" + m.reward))));
    modal.fit();
  };
  draw(tab); modal.show("Goals & time trials", [nav, body], "goals-panel");
}
