import { worldToScreen, screenToWorld, Pt, Z_PX } from "../world/iso";
import { clamp } from "../core/math";

/** World-space camera: looks at (x, y) on the ground plane with a zoom; smooth follow and bounds. */
export class Camera {
  x = 32; y = 32; zoom = 1.1;
  targetX = 32; targetY = 32; targetZoom = 1.1;
  /** Optional direction from scene toward the viewer for perspective model faces. */
  viewVector?: [number,number,number];
  follow = -1;           // character id to follow (-1 = free)
  viewW = 800; viewH = 600;
  minZoom = 0.55; maxZoom = 7;
  worldSize = 64;
  unbounded=false;
  private s: Pt = { x: 0, y: 0 };
  private c: Pt = { x: 0, y: 0 };

  private automaticFraming=true;
  private sized=false;
  resize(w: number, h: number): void { if (this.sized && w === this.viewW && h === this.viewH) return; /* a sharpness change is not a new screen: keep any close-up */ this.sized = true; this.viewW = w; this.viewH = h;if(this.automaticFraming)this.frameStreet(); }
  /** Readable starting scale. Manual zoom survives viewport changes. */
  frameStreet():void {this.automaticFraming=true;this.zoom=this.targetZoom=clamp(Math.min(this.viewW,this.viewH)/330,2.2,2.4);}


  update(dt: number, reduceMotion: boolean): void {
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 8);
    this.x += (this.targetX - this.x) * k;
    this.y += (this.targetY - this.y) * k;
    this.zoom += (this.targetZoom - this.zoom) * (reduceMotion ? 1 : 1 - Math.exp(-dt * 10));
    const S = this.worldSize;
    if(!this.unbounded){this.x = clamp(this.x, 0, S); this.y = clamp(this.y, 0, S);}
  }

  setZoom(z: number): void { this.automaticFraming=false;this.targetZoom = clamp(z, this.minZoom, this.maxZoom); }
  lookAt(x: number, y: number, snap = false): void {
    this.targetX = this.unbounded?x:clamp(x, 0, this.worldSize); this.targetY = this.unbounded?y:clamp(y, 0, this.worldSize);
    if (snap) { this.x = this.targetX; this.y = this.targetY; }
  }

  /** World -> CSS pixel screen coordinates. */
  toScreen(wx: number, wy: number, wz: number, out: Pt): Pt {
    worldToScreen(wx, wy, wz, this.s);
    worldToScreen(this.x, this.y, 0, this.c);
    out.x = (this.s.x - this.c.x) * this.zoom + this.viewW / 2;
    out.y = (this.s.y - this.c.y) * this.zoom + this.viewH / 2;
    return out;
  }

  /** CSS pixel screen -> world ground point. */
  toWorld(sx: number, sy: number, out: Pt = { x: 0, y: 0 }): Pt {
    worldToScreen(this.x, this.y, 0, this.c);
    return screenToWorld((sx - this.viewW / 2) / this.zoom + this.c.x, (sy - this.viewH / 2) / this.zoom + this.c.y, out);
  }

  /** Inverse projection at a known height: aiming at a torso must not resolve behind its feet. */
  toWorldAtHeight(sx: number, sy: number, height: number): Pt {
    return this.toWorld(sx, sy + height * Z_PX * this.zoom);
  }

  /** Pan by a screen-space delta (drag). */
  panBy(dx: number, dy: number): void {
    const a = this.toWorld(this.viewW / 2, this.viewH / 2), b = this.toWorld(this.viewW / 2 - dx, this.viewH / 2 - dy);
    this.lookAt(this.targetX + (b.x - a.x), this.targetY + (b.y - a.y), true);
    this.follow = -1;
  }
}
