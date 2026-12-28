import { GROUND } from "./palette";
import { T } from "../world/World";

/**
 * One air model for the third-person view: sky, distance haze and ambient light all come from the same clock,
 * so a building fades into exactly the sky behind it. Colours follow docs/LOOK.md: day is lifted ink, night is
 * near-black with a sodium glow at the skyline. No blue washes.
 */
export type RGB = [number, number, number];
export interface Air { zenith: RGB; horizon: RGB; haze: RGB; ambient: RGB; night: number; reach: number }

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const css = (c: RGB, a = 1): string => a >= 1 ? `rgb(${c.map(Math.round).join(",")})` : `rgba(${c.map(Math.round).join(",")},${a.toFixed(3)})`;

export function airAt(hour: number, daylight: number, rain = 0): Air {
  const h = ((hour % 24) + 24) % 24, day = clamp01(daylight), wet = clamp01(rain);
  const glow = Math.max(0, 1 - Math.abs(h - 18.9) / 1.9, 0.75 * (1 - Math.abs(h - 6.3) / 1.3));
  let zenith = mix([10, 9, 9], [92, 87, 82], day), horizon = mix([46, 34, 25], [178, 169, 156], day);
  zenith = mix(zenith, [74, 48, 40], glow * 0.45); horizon = mix(horizon, [222, 140, 74], glow * 0.62);
  zenith = mix(zenith, mix([12, 11, 11], [70, 67, 64], day), wet * 0.8); horizon = mix(horizon, mix([34, 28, 24], [112, 107, 101], day), wet * 0.8);
  const ambient = mix(mix([0.3, 0.28, 0.275], [0.93, 0.905, 0.87], day), [0.9, 0.7, 0.55], glow * 0.28);
  return { zenith, horizon, haze: mix(horizon, zenith, 0.28), ambient: mix(ambient, [ambient[0] * 0.8, ambient[1] * 0.8, ambient[2] * 0.8], wet), night: 1 - day, reach: (150 + 90 * day) * (1 - wet * 0.45) };
}

/** How far a surface at this depth (tiles) has faded into the haze, 0..0.93. */
export const hazeAt = (depth: number, reach: number): number => 0.93 * (1 - Math.exp(-Math.max(0, depth - 16) / reach));

const LAMP: RGB = [1, 0.8, 0.5], LIGHT_STEPS = 12, HAZE_STEPS = 24;
/** Lights and hazes a paint colour. Results are cached per colour, light step and haze step. */
export class SurfaceTone {
  air: Air = airAt(12, 1); private key = ""; private cache = new Map<string, string[]>(); private entries = 0;
  setAir(air: Air): void {
    // hour changes every frame; only rebuild when a colour would visibly move
    const key = [...air.haze.map(n => Math.round(n / 2)), ...air.ambient.map(n => Math.round(n * 80)), Math.round(air.reach / 8)].join();
    if (key !== this.key) { this.key = key; this.air = air; this.cache.clear(); this.entries = 0; } else this.air = { ...air, haze: this.air.haze, ambient: this.air.ambient, reach: this.air.reach };
  }
  /** `light` 0..1 is lamp light on top of the ambient; -1 means the surface makes its own light and only takes haze. `shade` darkens a face turned from the sun. */
  paint(color: string, depth: number, light = 0, shade = 1): string {
    if (color.charCodeAt(0) !== 35 || color.length < 7) return color;
    const lq = light < 0 ? 0 : 1 + Math.round(clamp01(light) * LIGHT_STEPS), hq = Math.round(hazeAt(depth, this.air.reach) * HAZE_STEPS), sq = Math.round(Math.max(0, Math.min(1.25, shade)) * 8);
    let row = this.cache.get(color); if (!row) this.cache.set(color, row = []);
    const at = (sq * (LIGHT_STEPS + 2) + lq) * (HAZE_STEPS + 1) + hq, found = row[at]; if (found) return found;
    if (this.entries++ > 20000) { this.cache.clear(); this.entries = 0; this.cache.set(color, row = []); }
    const n = parseInt(color.slice(1, 7), 16), f = hq / HAZE_STEPS, glow = lq ? (lq - 1) / LIGHT_STEPS : 0, s = sq / 8, { ambient, haze } = this.air;
    let hex = "#";
    for (let i = 0; i < 3; i++) {
      const base = n >> (16 - i * 8) & 255, lit = lq ? base * Math.min(1.1, ambient[i] * s + glow * LAMP[i] * 0.85) : base;
      hex += Math.round(Math.max(0, Math.min(255, lit + (haze[i] - lit) * f))).toString(16).padStart(2, "0");
    }
    return row[at] = hex + color.slice(7);
  }
}

const TAU = Math.PI * 2, wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const rand = (i: number) => { const n = Math.sin(i * 127.1 + 3.7) * 43758.5453; return n - Math.floor(n); };
/** Sky, stars, sun or moon and drifting cloud, all fixed to compass bearings so they turn with the camera. */
export function drawSky(g: CanvasRenderingContext2D, w: number, h: number, horizon: number, focal: number, heading: number, hour: number, time: number, air: Air, cloud: number, quality: number): void {
  const sky = g.createLinearGradient(0, Math.min(0, horizon - h * 0.5), 0, Math.max(1, horizon));
  sky.addColorStop(0, css(air.zenith)); sky.addColorStop(0.55, css(mix(air.zenith, air.horizon, 0.35))); sky.addColorStop(1, css(air.horizon));
  g.fillStyle = sky; g.fillRect(0, 0, w, Math.max(0, horizon) + 1);
  const at = (bearing: number, up: number): { x: number; y: number } | null => { const d = wrap(bearing - heading); return Math.abs(d) > 1.35 ? null : { x: w / 2 + Math.tan(d) * focal, y: horizon - up * focal }; };
  if (air.night > 0.35 && cloud < 0.8) {
    g.fillStyle = "#eee4d3"; const n = quality === 0 ? 70 : 150;
    for (let i = 0; i < n; i++) {
      const p = at(rand(i) * TAU, 0.08 + rand(i + 500) * 1.1); if (!p || p.y < 0 || p.x < 0 || p.x > w) continue;
      g.globalAlpha = (air.night - 0.35) * (1 - cloud) * (0.25 + rand(i + 900) * 0.6) * (0.8 + 0.2 * Math.sin(time * (0.6 + rand(i + 70)) + i)); const s = rand(i + 40) > 0.9 ? 2 : 1.1; g.fillRect(p.x, p.y, s, s);
    }
    g.globalAlpha = 1;
  }
  // sun: rises east (+x), highest to the north (-y, southern hemisphere), sets west; the moon runs twelve hours behind
  const body = (t: number, up: boolean): void => {
    const height = Math.sin(t); if (height < 0.02) return; const p = at(Math.atan2(-Math.max(0.05, height), Math.cos(t)), height * 0.62 + 0.03); if (!p) return;
    const r = Math.max(9, focal * (up ? 0.035 : 0.03)), halo = r * (up ? 7 : 4), tint: RGB = up ? [255, 226, 176] : [238, 228, 211], strength = (1 - cloud * 0.85) * (up ? 0.55 : 0.22), glow = g.createRadialGradient(p.x, p.y, r * 0.6, p.x, p.y, halo);
    glow.addColorStop(0, css(tint, strength)); glow.addColorStop(1, css(tint, 0)); g.fillStyle = glow; g.fillRect(p.x - halo, p.y - halo, halo * 2, halo * 2);
    g.globalAlpha = 1 - cloud * 0.8; g.fillStyle = up ? "#fff3da" : "#eee4d3"; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill();
    if (!up) { g.globalAlpha *= 0.12; g.fillStyle = "#1a1412"; for (const [x, y, s] of [[-0.3, -0.2, 0.26], [0.25, 0.3, 0.2], [0.3, -0.35, 0.13]]) { g.beginPath(); g.arc(p.x + x * r, p.y + y * r, s * r, 0, TAU); g.fill(); } }
    g.globalAlpha = 1;
  };
  body(Math.PI * (hour - 6) / 12, true); body(Math.PI * (((hour + 12) % 24) - 6) / 12, false);
  const lit = mix(air.horizon, [255, 246, 232], 0.25 * (1 - air.night)), banks = Math.round(5 + cloud * 11);
  for (let i = 0; i < banks; i++) {
    const p = at(rand(i + 11) * TAU + time * 0.0012 * (0.6 + rand(i + 21)), 0.12 + rand(i + 31) * 0.42); if (!p) continue;
    const len = focal * (0.22 + rand(i + 41) * 0.4), thick = len * 0.09; g.fillStyle = css(lit, 0.07 + cloud * 0.14); g.beginPath();
    for (let k = 0; k < 4; k++) { const u = k / 3 - 0.5, x = p.x + u * len, y = p.y - rand(i * 7 + k) * thick, rx = len * 0.24; g.moveTo(x + rx, y); g.ellipse(x, y, rx, thick * (1.1 - Math.abs(u)), 0, 0, TAU); } g.fill();
  }
  // the ground beyond the last tile meets the sky in the same haze
  const ground = parseInt(GROUND[T.PAVE][0].slice(1), 16), far: RGB = [(ground >> 16) * air.ambient[0], (ground >> 8 & 255) * air.ambient[1], (ground & 255) * air.ambient[2]], base = g.createLinearGradient(0, horizon, 0, Math.min(h, horizon + h * 0.22));
  base.addColorStop(0, css(air.haze)); base.addColorStop(1, css(far)); g.fillStyle = base; g.fillRect(0, horizon, w, h - horizon);
}
