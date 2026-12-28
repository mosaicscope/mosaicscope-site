import { describe, expect, it } from "vitest";
import { renderDpr, MIN_SCALE } from "../src/render/Resolution";
import { SurfaceTone, airAt, hazeAt } from "../src/render/Atmosphere";
import { DrivingCamera } from "../src/render/DrivingCamera";
import { findCommands, type Command } from "../src/ui/GameMenu";
import { loadSettings, DEFAULT_SETTINGS } from "../src/persistence/Settings";
import { Simulation } from "../src/sim/Simulation";
import { DAY_TICKS, emote, goalsOf, guideTarget, hiddenTile, hiddenTilesNear, medalFor, restoreGoals, startTrial, todaysGoals, updateGoals } from "../src/sim/StreetGoals";

const lum = (hex: string) => [1, 3, 5].reduce((n, i) => n + parseInt(hex.slice(i, i + 2), 16), 0);

describe("render resolution", () => {
  it("draws phones sharper than one pixel per CSS pixel, even on the lowest tier", () => { expect(renderDpr(390, 844, 3, 0)).toBeGreaterThan(1.6); expect(renderDpr(390, 844, 3, 3)).toBe(2); });
  it("never goes below the old tier limits, above the screen, or below one", () => {
    expect(renderDpr(2560, 1440, 2, 1)).toBe(1.25); expect(renderDpr(1200, 760, 1, 3)).toBe(1); expect(renderDpr(390, 844, NaN, 2)).toBe(1); expect(renderDpr(1920, 1080, 2, 0, MIN_SCALE)).toBe(1);
  });
});

describe("atmosphere", () => {
  it("is darker at night, never blue, and fades far surfaces towards the haze", () => {
    const night = airAt(23, 0), day = airAt(12, 1); expect(night.ambient[0]).toBeLessThan(day.ambient[0] / 2);
    for (const air of [night, day, airAt(19, 0.4), airAt(12, 1, 1)]) for (const c of [air.zenith, air.horizon, air.haze]) expect(c[2]).toBeLessThanOrEqual(c[0]);
    expect(hazeAt(5, 200)).toBe(0); expect(hazeAt(60, 200)).toBeGreaterThan(hazeAt(30, 200));
  });
  it("returns plain hex so the GPU ground can use it, lights by lamp, and leaves glowing windows alone", () => {
    const tone = new SurfaceTone(); tone.setAir(airAt(23, 0)); const wall = tone.paint("#808080", 4);
    expect(wall).toMatch(/^#[0-9a-f]{6}$/); expect(lum(tone.paint("#808080", 4, 1))).toBeGreaterThan(lum(wall)); expect(tone.paint("#f0c46a", 4, -1)).toBe("#f0c46a"); expect(tone.paint("rgba(1,2,3,.4)", 4)).toBe("rgba(1,2,3,.4)");
  });
});

describe("orbit camera", () => {
  const walker = (vx: number, vy: number) => ({ x: 0, y: 0, px: 0, py: 0, facing: 0, vx, vy }) as never;
  const settle = (cam: DrivingCamera, c: never, n: number) => { let pose = cam.updateFoot(c, 1, 1 / 60); for (let i = 0; i < n; i++) { pose = cam.updateFoot(c, 1, 1 / 60); cam.framed(pose, 1 / 60, true); } return pose; };
  it("drifts behind a walker but does not spin when they walk at the camera", () => {
    const side = settle(new DrivingCamera(), walker(0, 2), 400); expect(Math.sin(side.heading)).toBeGreaterThan(0.95);
    const back = settle(new DrivingCamera(), walker(-2, 0), 400); expect(Math.abs(back.heading)).toBeLessThan(0.05);
  });
  it("keeps the player's look, and clamps zoom and tilt", () => {
    const cam = new DrivingCamera(), c = walker(0, 0); cam.updateFoot(c, 1, 1 / 60); cam.look(1, 9, true); cam.setZoom(99);
    const pose = cam.framed(cam.updateFoot(c, 1, 1 / 60), 1 / 60, true); expect(pose.heading).toBeCloseTo(1); expect(cam.zoom).toBe(2.4); expect(cam.pitch).toBe(1);
    cam.recentre(0); expect(cam.framed(cam.updateFoot(c, 1, 1 / 60), 1 / 60, true).heading).toBeCloseTo(0);
  });
});

describe("menu search", () => {
  const list = [["Go", "City map"], ["Play", "Goals & time trials"], ["System", "Settings", "graphics sound"]].map(([group, label, also]) => ({ group, label, also, run: () => {} }) as Command);
  it("matches word starts in labels, groups and synonyms", () => {
    expect(findCommands(list, "graph").map(c => c.label)).toEqual(["Settings"]); expect(findCommands(list, "TIME tri")[0].label).toBe("Goals & time trials"); expect(findCommands(list, "zzz")).toEqual([]); expect(findCommands(list, " ")).toHaveLength(3);
  });
});

describe("new settings", () => {
  const load = (value: unknown) => loadSettings({ get: () => JSON.stringify(value), set: () => {}, remove: () => {} } as never);
  it("falls back when stored values are wrong", () => {
    const s = load({ hud: "none", followZoom: 90, touchOpacity: "x", lefty: 1, recent: [1, "City map"] });
    expect([s.hud, s.followZoom, s.touchOpacity, s.lefty, s.recent]).toEqual([DEFAULT_SETTINGS.hud, 1, DEFAULT_SETTINGS.touchOpacity, false, ["City map"]]); expect(load({ hud: "clean", followZoom: 2 }).hud).toBe("clean");
  });
});

describe("street goals", () => {
  const world = () => { const sim = new Simulation({ seed: 7 }); sim.player.inside = -1; sim.player.inCar = -1; sim.player.phys = 0; updateGoals(sim); return sim; };
  const put = (sim: Simulation, x: number, y: number) => { sim.player.x = sim.player.px = x; sim.player.y = sim.player.py = y; };
  it("hides each tile in a fixed, walkable place and pays for it once", () => {
    const sim = world(), t = hiddenTilesNear(sim, sim.player.x, sim.player.y, 3)[0]; expect(t).toBeTruthy(); expect(sim.world.walkable(t.x, t.y)).toBe(true);
    const [cx, cy] = t.id.split(",").map(Number); expect(hiddenTile(sim, cx, cy)).toEqual(t);
    put(sim, t.x, t.y); const cash = sim.player.cash; sim.tick = 12 * 50; updateGoals(sim); expect(goalsOf(sim).found).toContain(t.id); const after = sim.player.cash; expect(after).toBeGreaterThan(cash);
    sim.tick += 12; updateGoals(sim); expect(goalsOf(sim).found.filter(f => f === t.id)).toHaveLength(1); expect(sim.player.cash).toBe(after);
  });
  it("counts steps but not teleports", () => {
    const sim = world(); sim.tick++; put(sim, sim.player.x + 0.05, sim.player.y); updateGoals(sim); expect(goalsOf(sim).walked).toBeCloseTo(0.1); sim.tick++; put(sim, sim.player.x + 60, sim.player.y); updateGoals(sim); expect(goalsOf(sim).walked).toBeCloseTo(0.1);
  });
  it("gives three different goals a day and starts them from zero each morning", () => {
    for (let d = 0; d < 40; d++) expect(new Set(todaysGoals(d).map(g => g.id)).size).toBe(3);
    const sim = world(), s = goalsOf(sim); s.walked = 5000; s.claimed = ["walk"]; sim.tick += DAY_TICKS; updateGoals(sim); expect(s.claimed).toEqual([]); expect(s.base.walk).toBe(5000);
  });
  it("runs a sprint through its checkpoints and awards a medal", () => {
    const sim = world(); const text = startTrial(sim, "foot"), s = goalsOf(sim); expect(s.trial, text).toBeTruthy(); const trial = s.trial!; expect(startTrial(sim, "foot")).toMatch(/current time trial/);
    for (const q of trial.points) { expect(guideTarget(sim)).toMatchObject({ x: q.x, y: q.y, kind: "trial" }); sim.tick += 30; put(sim, q.x, q.y); updateGoals(sim); }
    expect(s.trial).toBeUndefined(); expect(s.medals.gold).toBe(1); expect(s.trials).toBe(1); expect([medalFor(8, 10), medalFor(10, 10), medalFor(14, 10), medalFor(15, 10)]).toEqual(["gold", "silver", "bronze", null]);
  });
  it("needs a car for the driving run, and greets each person once a minute", () => {
    const sim = world(); expect(startTrial(sim, "car")).toMatch(/car/); const c = sim.chars.find(o => o.id !== sim.playerId)!; for (const o of sim.chars) if (o.id !== sim.playerId) o.x = -900; Object.assign(c, { x: sim.player.x + 1, y: sim.player.y, inside: -1, inCar: -1, phys: 0 });
    expect(emote(sim, "wave")).toBe(""); emote(sim, "wave"); expect(goalsOf(sim).greeted).toBe(1); expect(sim.player.anim.pose).toBe("wave");
  });
  it("restores saves defensively and drops a running trial", () => {
    const s = restoreGoals({ walked: "far", driven: 12, found: ["1,2", "1,2", "bad", 4], milestones: ["tile1", "nope"], medals: { gold: 2 }, trial: {}, claimed: ["walk", "x"] });
    expect([s.walked, s.driven, s.found, s.milestones, s.medals, s.trial, s.claimed]).toEqual([0, 12, ["1,2"], ["tile1"], { gold: 2, silver: 0, bronze: 0 }, undefined, ["walk"]]); expect(restoreGoals(null).found).toEqual([]);
  });
});
