/**
 * How many canvas pixels to draw per CSS pixel. Detail (textures, crowd art) and sharpness are separate costs:
 * a phone has few CSS pixels, so it can stay sharp on the lowest detail tier. Each tier has a pixel budget;
 * `scale` (1 = full) is lowered first when frames run slow, and never takes a screen below one pixel per CSS pixel.
 */
const FLOOR = [1, 1.25, 1.5, 2] as const, BUDGET = [0.95e6, 1.6e6, 2.8e6, Infinity] as const;
export const MIN_SCALE = 0.6;
export function renderDpr(width: number, height: number, native: number, quality: 0 | 1 | 2 | 3, scale = 1): number {
  const screen = Math.max(1, Number.isFinite(native) ? native : 1), area = Math.max(1, width * height);
  const wanted = Math.min(2, screen, Math.max(FLOOR[quality], Math.sqrt(BUDGET[quality] / area)));
  return Math.max(1, wanted * Math.max(MIN_SCALE, Math.min(1, scale)));
}
