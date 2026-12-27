import type { Simulation } from "../sim/Simulation";
import { guideTarget, hiddenTilesNear, type HiddenTile } from "../sim/StreetGoals";

/** Hidden tiles and the current target, drawn over either camera. Light is a small sodium pool, as docs/LOOK.md asks. */
const TILE_PAINT = ["#b3343c", "#f6b62c", "#eee4d3", "#5f8f7a"];
export class StreetMarkers {
  private tiles: HiddenTile[] = []; private at = ""; private count = -1;
  draw(g: CanvasRenderingContext2D, sim: Simulation, toScreen: (x: number, y: number, z?: number) => { x: number; y: number }, visible: (x: number, y: number) => boolean, w: number, h: number, time: number, still: boolean): void {
    const p = sim.player, found = sim.worldFun.goals?.found.length ?? 0, key = `${Math.floor(p.x / 6)},${Math.floor(p.y / 6)},${sim.world.mapped?.revision ?? 0}`;
    if (key !== this.at || found !== this.count) { this.at = key; this.count = found; this.tiles = hiddenTilesNear(sim, p.x, p.y).filter(t => Math.hypot(t.x - p.x, t.y - p.y) < 26); }
    const beat = still ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.4); g.save();
    for (const t of this.tiles) {
      if (!visible(t.x, t.y)) continue; const c = [[-0.19, -0.19], [0.19, -0.19], [0.19, 0.19], [-0.19, 0.19]].map(([x, y]) => toScreen(t.x + x, t.y + y, 0.03)); if (c.every(q => q.x < 0 || q.y < 0 || q.x > w || q.y > h)) continue;
      const mid = toScreen(t.x, t.y, 0.03), r = Math.max(8, Math.hypot(c[0].x - c[2].x, c[0].y - c[2].y) * 2), pool = g.createRadialGradient(mid.x, mid.y, 0, mid.x, mid.y, r); pool.addColorStop(0, `rgba(246,182,44,${0.3 + beat * 0.2})`); pool.addColorStop(1, "rgba(246,182,44,0)"); g.fillStyle = pool; g.fillRect(mid.x - r, mid.y - r, r * 2, r * 2);
      g.beginPath(); c.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.closePath(); g.fillStyle = TILE_PAINT[t.hue]; g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#0e0b0a"; g.stroke();
    }
    const t = guideTarget(sim);
    if (t && visible(t.x, t.y)) {
      const foot = toScreen(t.x, t.y, 0), top = toScreen(t.x, t.y, 5), wide = Math.max(4, Math.min(46, Math.abs(foot.y - top.y) * 0.22));
      if (foot.x > -60 && foot.x < w + 60 && foot.y > -20 && top.y < h) {
        const beam = g.createLinearGradient(0, foot.y, 0, top.y); beam.addColorStop(0, `rgba(246,182,44,${0.34 + beat * 0.14})`); beam.addColorStop(1, "rgba(246,182,44,0)"); g.fillStyle = beam; g.fillRect(foot.x - wide / 2, top.y, wide, foot.y - top.y);
        g.strokeStyle = "#f6b62c"; g.lineWidth = 2; g.beginPath(); g.ellipse(foot.x, foot.y, wide * (0.8 + beat * 0.25), wide * (0.36 + beat * 0.1), 0, 0, Math.PI * 2); g.stroke();
      }
    }
    g.restore();
  }
}
