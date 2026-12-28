import type { Simulation } from "./Simulation";
import { TICKS_PER_HOUR } from "./Environment";
import { missionTarget } from "./CityMissions";

/**
 * Reasons to walk around: hidden mosaic tiles, three goals a day, checkpoint time trials and lifetime milestones.
 * All of it advances from the simulation clock (so pausing is fair) and is saved inside `worldFun.goals`.
 * Distances are stored in metres; one world tile is two metres.
 */
export const METRES = 2, TILE_CELL = 26, DAY_TICKS = TICKS_PER_HOUR * 24;
export type Medal = "gold" | "silver" | "bronze";
export type TrialKind = "foot" | "car";
export interface Trial { kind: TrialKind; points: { x: number; y: number }[]; next: number; started: number; par: number; metres: number }
export interface GoalState {
  walked: number; driven: number; greeted: number; trials: number; streets: number;
  found: string[]; medals: Record<Medal, number>; best: Record<TrialKind, number>;
  milestones: string[]; day: number; base: Record<string, number>; claimed: string[]; streak: number; swept: number; trial?: Trial;
}
export const newGoals = (): GoalState => ({ walked: 0, driven: 0, greeted: 0, trials: 0, streets: 0, found: [], medals: { gold: 0, silver: 0, bronze: 0 }, best: { foot: 0, car: 0 }, milestones: [], day: -1, base: {}, claimed: [], streak: 0, swept: -2 });

export function restoreGoals(raw: unknown): GoalState {
  const out = newGoals(); if (!raw || typeof raw !== "object") return out; const r = raw as Partial<GoalState>;
  const num = (v: unknown, max = 1e9) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(max, v) : 0;
  const words = (v: unknown, ok: (s: string) => boolean, max: number) => Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === "string" && ok(s)))].slice(-max) : [];
  out.walked = num(r.walked); out.driven = num(r.driven); out.greeted = num(r.greeted); out.trials = num(r.trials); out.streets = num(r.streets);
  out.found = words(r.found, s => /^-?\d{1,7},-?\d{1,7}$/.test(s), 4000);
  for (const m of ["gold", "silver", "bronze"] as const) out.medals[m] = num(r.medals?.[m]);
  for (const k of ["foot", "car"] as const) out.best[k] = num(r.best?.[k], 400);
  out.milestones = words(r.milestones, s => MILESTONES.some(m => m.id === s), 100);
  if (typeof r.day === "number" && Number.isInteger(r.day)) out.day = r.day;
  if (typeof r.swept === "number" && Number.isInteger(r.swept)) out.swept = r.swept;
  out.streak = num(r.streak, 1e5); out.claimed = words(r.claimed, s => GOALS.some(g => g.id === s), 3);
  if (r.base && typeof r.base === "object") for (const g of GOALS) if (Number.isFinite(r.base[g.id])) out.base[g.id] = r.base[g.id];
  return out; // a time trial never survives a reload: the clock would not be fair
}
export const goalsOf = (sim: Simulation): GoalState => sim.worldFun.goals ??= newGoals();

const hash = (x: number, y: number, k: number): number => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(k, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const toast = (sim: Simulation, text: string, kind = "acid"): void => { sim.toasts.push({ text, tick: sim.tick, kind } as Simulation["toasts"][number]); };
const pay = (sim: Simulation, cash: number): void => { sim.player.cash = Math.round((sim.player.cash + cash) * 100) / 100; };

// ---- hidden tiles ---------------------------------------------------------
export interface HiddenTile { id: string; x: number; y: number; hue: number }
/** Every 52 m square of any city hides one tile, always on the same bit of pavement. Squares with no pavement hide none. */
export function hiddenTile(sim: Simulation, cx: number, cy: number): HiddenTile | null {
  const x = (cx + 0.15 + hash(cx, cy, 1) * 0.7) * TILE_CELL, y = (cy + 0.15 + hash(cx, cy, 2) * 0.7) * TILE_CELL;
  if (!sim.world.inBounds(Math.floor(x), Math.floor(y))) return null;
  const p = sim.world.nearestFoot(x, y, 6); if (Math.hypot(p.x - x, p.y - y) > 10 || !sim.world.walkable(p.x, p.y)) return null;
  return { id: `${cx},${cy}`, x: p.x, y: p.y, hue: Math.floor(hash(cx, cy, 3) * 4) };
}
export function hiddenTilesNear(sim: Simulation, x: number, y: number, reach = 1): HiddenTile[] {
  const cx = Math.floor(x / TILE_CELL), cy = Math.floor(y / TILE_CELL), found = new Set(goalsOf(sim).found), out: HiddenTile[] = [];
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) { if (found.has(`${cx + i},${cy + j}`)) continue; const t = hiddenTile(sim, cx + i, cy + j); if (t) out.push(t); }
  return out;
}
const TILE_CASH = 12, SET_SIZE = 10, SET_CASH = 120;

// ---- daily goals ----------------------------------------------------------
interface Goal { id: string; text: (n: number) => string; target: number; unit?: string; value: (sim: Simulation, s: GoalState) => number }
const sum = (r: Record<string, number>) => Object.values(r).reduce((n, v) => n + v, 0);
export const GOALS: readonly Goal[] = [
  { id: "walk", target: 600, unit: "m", text: n => `Walk ${n} metres`, value: (_, s) => s.walked },
  { id: "drive", target: 2000, unit: "m", text: n => `Drive ${n / 1000} km`, value: (_, s) => s.driven },
  { id: "tiles", target: 3, text: n => `Find ${n} hidden mosaic tiles`, value: (_, s) => s.found.length },
  { id: "greet", target: 4, text: n => `Greet ${n} people with an emote`, value: (_, s) => s.greeted },
  { id: "trial", target: 1, text: () => "Finish a time trial", value: (_, s) => s.trials },
  { id: "street", target: 2, text: n => `Do ${n} street activities`, value: sim => sum(sim.worldFun.played) },
  { id: "streets", target: 5, text: n => `Pass through ${n} streets`, value: (_, s) => s.streets },
  { id: "recycle", target: 2, text: n => `Recycle ${n} bits of litter`, value: sim => sim.litter.recycled },
];
const GOAL_CASH = 40, SWEEP_CASH = 100;
export const dayOf = (sim: Simulation): number => Math.floor(sim.tick / DAY_TICKS);
export function todaysGoals(day: number): Goal[] {
  const pool = [...GOALS], out: Goal[] = [];
  for (let i = 0; i < 3; i++) out.push(pool.splice(Math.floor(hash(day, i, 7) * pool.length), 1)[0]);
  return out;
}
export function goalProgress(sim: Simulation, g: Goal): number { const s = goalsOf(sim); return s.claimed.includes(g.id) ? g.target : Math.max(0, Math.min(g.target, Math.floor(g.value(sim, s) - (s.base[g.id] ?? 0)))); }

// ---- milestones -----------------------------------------------------------
export const MILESTONES: readonly { id: string; title: string; brief: string; target: number; reward: number; value: (sim: Simulation, s: GoalState) => number }[] = [
  { id: "tile1", title: "First piece", brief: "Find a hidden mosaic tile", target: 1, reward: 20, value: (_, s) => s.found.length },
  { id: "tile10", title: "Ten-piece set", brief: "Find 10 hidden tiles", target: 10, reward: 80, value: (_, s) => s.found.length },
  { id: "tile50", title: "Half a wall", brief: "Find 50 hidden tiles", target: 50, reward: 400, value: (_, s) => s.found.length },
  { id: "tile150", title: "Tessera", brief: "Find 150 hidden tiles", target: 150, reward: 1500, value: (_, s) => s.found.length },
  { id: "walk2", title: "Worn soles", brief: "Walk 2 km", target: 2000, reward: 40, value: (_, s) => s.walked },
  { id: "walk20", title: "Knows the shortcuts", brief: "Walk 20 km", target: 20000, reward: 300, value: (_, s) => s.walked },
  { id: "drive10", title: "Sunday driver", brief: "Drive 10 km", target: 10000, reward: 80, value: (_, s) => s.driven },
  { id: "drive100", title: "Courier legs", brief: "Drive 100 km", target: 100000, reward: 600, value: (_, s) => s.driven },
  { id: "greet10", title: "Local face", brief: "Greet 10 people", target: 10, reward: 40, value: (_, s) => s.greeted },
  { id: "greet100", title: "Everyone's mate", brief: "Greet 100 people", target: 100, reward: 350, value: (_, s) => s.greeted },
  { id: "gold1", title: "Against the clock", brief: "Win a gold time-trial medal", target: 1, reward: 100, value: (_, s) => s.medals.gold },
  { id: "gold10", title: "Clockbreaker", brief: "Win 10 gold medals", target: 10, reward: 700, value: (_, s) => s.medals.gold },
  { id: "streak3", title: "Regular", brief: "Clear every daily goal 3 days running", target: 3, reward: 200, value: (_, s) => s.streak },
  { id: "mission4", title: "Reliable", brief: "Complete all four city missions", target: 4, reward: 250, value: sim => sim.worldFun.missions?.completed.length ?? 0 },
  { id: "recycle20", title: "Clean streets", brief: "Recycle 20 bits of litter", target: 20, reward: 120, value: sim => sim.litter.recycled },
  { id: "street25", title: "Never bored", brief: "Do 25 street activities", target: 25, reward: 150, value: sim => sum(sim.worldFun.played) },
];

// ---- time trials ----------------------------------------------------------
const PACE: Record<TrialKind, number> = { foot: 3.4, car: 9 }; // tiles a second for par
export const trialClock = (sim: Simulation, t: Trial): number => (sim.tick - t.started) / 60;
export function startTrial(sim: Simulation, kind: TrialKind): string {
  const p = sim.player, s = goalsOf(sim), w = sim.world;
  if (s.trial) return "Finish or drop the current time trial first.";
  if (p.phys !== 0 || p.inside >= 0) return "Step out onto the street first.";
  if (kind === "car" && p.inCar < 0) return "Get in a car first, then start the driving trial.";
  if (kind === "foot" && p.inCar >= 0) return "Get out of the car to run a street sprint.";
  const [lo, hi] = kind === "foot" ? [16, 34] : [40, 90], points: { x: number; y: number }[] = []; let at = { x: p.x, y: p.y }, heading = Math.floor(hash(Math.floor(p.x), Math.floor(p.y), sim.tick) * 16) * Math.PI / 8;
  const roads = (w.mapped?.streetSegments ?? []).filter(r => r.length > 6);
  const place = (x: number, y: number): { x: number; y: number } | null => {
    if (kind === "foot") { const q = w.nearestFoot(x, y, 8); return w.walkable(q.x, q.y) ? q : null; }
    if (roads.length) { let best: { x: number; y: number } | null = null, bd = 18; for (const r of roads) { const t = Math.max(2, Math.min(r.length - 2, (x - r.x) * r.dx + (y - r.y) * r.dy)), q = { x: r.x + r.dx * t, y: r.y + r.dy * t }, d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } } return best; }
    for (let r = 0; r < 14; r++) for (let a = 0; a < 8; a++) { const q = { x: x + Math.cos(a * Math.PI / 4) * r, y: y + Math.sin(a * Math.PI / 4) * r }; if (w.drivable(q.x, q.y)) return q; }
    return null;
  };
  for (let i = 0; i < 5; i++) {
    let next: { x: number; y: number } | null = null;
    for (let k = 0; k < 24 && !next; k++) {
      const a = heading + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4, d = lo + hash(i, k, sim.tick) * (hi - lo), q = place(at.x + Math.cos(a) * d, at.y + Math.sin(a) * d);
      if (q && Math.hypot(q.x - at.x, q.y - at.y) > lo * 0.7 && !points.some(o => Math.hypot(o.x - q.x, o.y - q.y) < lo * 0.5)) { next = q; heading = Math.atan2(q.y - at.y, q.x - at.x); }
    }
    if (!next) break; points.push(next); at = next;
  }
  if (points.length < 3) return "There is not enough open street here for a course. Try a few blocks away.";
  let tiles = 0, from = { x: p.x, y: p.y }; for (const q of points) { tiles += Math.hypot(q.x - from.x, q.y - from.y); from = q; }
  s.trial = { kind, points, next: 0, started: sim.tick, par: Math.round(tiles * 1.25 / PACE[kind] + 4), metres: Math.round(tiles * METRES) };
  return `${points.length} checkpoints, ${s.trial.metres} m. Par is ${s.trial.par} seconds.`;
}
export function dropTrial(sim: Simulation): void { goalsOf(sim).trial = undefined; }
export const medalFor = (seconds: number, par: number): Medal | null => seconds <= par * 0.8 ? "gold" : seconds <= par ? "silver" : seconds <= par * 1.4 ? "bronze" : null;
const MEDAL_CASH: Record<Medal, number> = { gold: 60, silver: 35, bronze: 15 };

/** What the on-screen arrow should point at: a running trial first, then the mission, then the player's own waypoint. */
export function guideTarget(sim: Simulation): { x: number; y: number; name: string; kind: "trial" | "mission" | "waypoint" } | null {
  const trial = sim.worldFun.goals?.trial;
  if (trial) { const q = trial.points[trial.next]; return { ...q, name: `Checkpoint ${trial.next + 1}/${trial.points.length}`, kind: "trial" }; }
  const mission = missionTarget(sim); if (mission) return { x: mission.x, y: mission.y, name: mission.name, kind: "mission" };
  const pin = [...sim.life.markers].reverse().find(m => m.icon === "⌖"); return pin ? { x: pin.x, y: pin.y, name: pin.name, kind: "waypoint" } : null;
}

/** Transient per-world tracking; nothing here needs saving. */
const last = new WeakMap<Simulation, { x: number; y: number; tick: number; street: string }>();
export function updateGoals(sim: Simulation): void {
  const s = goalsOf(sim), p = sim.player, was = last.get(sim);
  if (was && sim.tick > was.tick && sim.tick - was.tick <= 6 && p.inside < 0) {
    const d = Math.hypot(p.x - was.x, p.y - was.y); // a teleport or a respawn is not a walk
    if (d < (sim.tick - was.tick) * 0.7) { if (p.inCar >= 0) s.driven += d * METRES; else if (p.phys === 0) s.walked += d * METRES; }
  }
  const mark = was ?? { x: 0, y: 0, tick: 0, street: "" }; mark.x = p.x; mark.y = p.y; mark.tick = sim.tick; if (!was) last.set(sim, mark);

  const day = dayOf(sim);
  if (s.day !== day) { s.day = day; s.claimed = []; s.base = {}; for (const g of GOALS) s.base[g.id] = g.value(sim, s); }

  const t = s.trial;
  if (t) {
    const q = t.points[t.next], seconds = trialClock(sim, t), wrong = t.kind === "car" ? p.inCar < 0 : p.inCar >= 0;
    if (seconds > t.par * 3) { s.trial = undefined; toast(sim, "Time trial over: out of time", ""); }
    else if (!wrong && p.inside < 0 && Math.hypot(p.x - q.x, p.y - q.y) < (t.kind === "car" ? 5 : 2)) {
      sim.bus.emit("fx", { kind: "star", x: q.x, y: q.y, z: 1, n: 14, color: "#f6b62c" });
      if (++t.next >= t.points.length) {
        const medal = medalFor(seconds, t.par), speed = t.metres / Math.max(1, seconds) * 3.6; s.trial = undefined; s.trials++;
        const record = speed > s.best[t.kind] && s.best[t.kind] > 0; s.best[t.kind] = Math.max(s.best[t.kind], speed);
        if (medal) { s.medals[medal]++; pay(sim, MEDAL_CASH[medal]); }
        toast(sim, `${medal ? medal[0].toUpperCase() + medal.slice(1) + " medal" : "Finished"} · ${seconds.toFixed(1)}s, par ${t.par}s${medal ? ` · $${MEDAL_CASH[medal]}` : ""}${record ? " · best pace yet" : ""}`);
      }
    }
  }
  if (sim.tick % 12) return;

  if (p.phys === 0 && p.inside < 0 && p.inCar < 0) for (const tile of hiddenTilesNear(sim, p.x, p.y)) if (Math.hypot(tile.x - p.x, tile.y - p.y) < 1.5) {
    s.found.push(tile.id); const full = s.found.length % SET_SIZE === 0; pay(sim, TILE_CASH + (full ? SET_CASH : 0));
    sim.bus.emit("fx", { kind: "star", x: tile.x, y: tile.y, z: 0.6, n: 18, color: "#f6b62c" });
    toast(sim, full ? `Set of ${SET_SIZE} complete · $${TILE_CASH + SET_CASH}` : `Mosaic tile ${s.found.length} · $${TILE_CASH} · ${SET_SIZE - s.found.length % SET_SIZE} more for a set`);
  }
  const street = sim.world.streetName(p.x, p.y); if (street && street !== mark.street) { if (mark.street) s.streets++; mark.street = street; }

  const today = todaysGoals(day);
  for (const g of today) if (!s.claimed.includes(g.id) && g.value(sim, s) - (s.base[g.id] ?? 0) >= g.target) {
    s.claimed.push(g.id); pay(sim, GOAL_CASH); toast(sim, `Daily goal done: ${g.text(g.target)} · $${GOAL_CASH}`);
    if (today.every(o => s.claimed.includes(o.id))) { s.streak = s.swept === day - 1 ? s.streak + 1 : 1; s.swept = day; pay(sim, SWEEP_CASH); toast(sim, `All three goals cleared · $${SWEEP_CASH}${s.streak > 1 ? ` · ${s.streak} days running` : ""}`); }
  }
  for (const m of MILESTONES) if (!s.milestones.includes(m.id) && m.value(sim, s) >= m.target) { s.milestones.push(m.id); pay(sim, m.reward); toast(sim, `Milestone: ${m.title} · $${m.reward}`); }
}

// ---- emotes ---------------------------------------------------------------
export const EMOTES: readonly { id: string; label: string; icon: string; pose: string; line?: string; reply: string[] }[] = [
  { id: "wave", label: "Wave", icon: "👋", pose: "wave", reply: ["Hey!", "Hi there.", "Oh, hey you."] },
  { id: "dance", label: "Dance", icon: "🕺", pose: "dance", reply: ["Ha, look at you go.", "Yes! Moves.", "Someone's happy."] },
  { id: "cheer", label: "Cheer", icon: "🙌", pose: "cheer", line: "Woo!", reply: ["Woo!", "What are we cheering?", "Love the energy."] },
  { id: "bow", label: "Bow", icon: "🙇", pose: "bow", reply: ["How formal.", "At ease.", "Well, thank you."] },
  { id: "salute", label: "Salute", icon: "🫡", pose: "salute", reply: ["Carry on.", "Sir. Ma'am. Mosaic.", "Righto, captain."] },
  { id: "stretch", label: "Stretch", icon: "🤸", pose: "stretch", reply: ["Big day, is it?", "I should do that.", "Mind your back."] },
  { id: "sit", label: "Sit", icon: "🪑", pose: "sit", reply: ["Taking a load off?", "Good spot.", "You right down there?"] },
  { id: "photo", label: "Snap", icon: "📸", pose: "photo", line: "Hold still.", reply: ["Get my good side.", "Send me that one.", "Not the hair!"] },
];
const greetedAt = new WeakMap<Simulation, Map<number, number>>();
export function emote(sim: Simulation, id: string): string {
  const e = EMOTES.find(o => o.id === id), p = sim.player; if (!e) return "Unknown emote.";
  if (p.phys !== 0 || p.inCar >= 0 || p.inside >= 0) return "Stand on the street to use an emote.";
  p.vx = p.vy = 0; p.anim.pose = e.pose as typeof p.anim.pose; p.anim.poseT = 0; sim.worldFun.poseUntil = sim.tick + 150; if (e.line) sim.say(p, e.line, "say", 2);
  const near = sim.chars.filter(c => c.id !== p.id && c.inside < 0 && c.inCar < 0 && c.phys === 0 && Math.hypot(c.x - p.x, c.y - p.y) < 5).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  if (!near) return "";
  const log = greetedAt.get(sim) ?? new Map<number, number>(); greetedAt.set(sim, log); if (sim.tick - (log.get(near.id) ?? -1e9) < 3600) return ""; // once a minute each, so one person cannot be farmed
  log.set(near.id, sim.tick); goalsOf(sim).greeted++;
  const r = sim.relate(near, p.id), cold = r.grudge > 0.4; if (!cold) { r.aff = Math.min(1, r.aff + 0.05); near.emo.mood = Math.min(1, near.emo.mood + 0.06); p.needs.social = Math.min(1, p.needs.social + 0.04); }
  sim.say(near, cold ? "Not in the mood for you." : e.reply[Math.floor(hash(near.id, sim.tick, 5) * e.reply.length)], "say", 3); return "";
}
