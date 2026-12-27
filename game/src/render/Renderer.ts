import { StreetMarkers } from "./StreetMarkers";
import { renderDpr, MIN_SCALE } from "./Resolution";
import {DrivingView} from './DrivingView';
import {waterCurrent,waterDepth} from '../sim/WaterPhysics';
import {VehicleIndex} from '../sim/VehicleIndex';
import type {MappedBuilding} from '../ui/DestinationDistrict';
import {impactRagdollPose} from '../physics/ImpactRagdoll';
import {missionTarget} from '../sim/CityMissions';
import {injuryResponse} from '../sim/InjuryResponse';
import {mappedMoverDepth} from './MappedDepth';
import {trafficRadiusForView} from '../sim/TrafficBudget';
import {MAPPED_FIGURE_SCALE} from '../world/WorldScale';
import {drawStreetProp} from './StreetProps';
import {worldIndex} from '../world/WorldIndex';
import {drawAircraft} from './Aircraft';
import {aircraftForSku} from '../content/aircraft';
import {farmObjects,drawFarmObject} from './Farm';
import {drawCommerceArt,drawCommerceObject} from './CommerceArt';
import {applySubstanceMotion,drawSubstanceProps} from './SubstanceMotion';
import {gunGrips} from './GunRig';
import {detailedCrowd,CrowdArtworkBudget} from './CrowdDetail';
import {visibleWeaponMotion} from './WeaponMotion';
import {drawDetachedLimb} from './DamageArt';
import {applyNegativeReaction} from './NegativeReactions';
import {drawDebris,drawFacadeDamage} from "./CivicArt";
import {setDamageBlood} from "./DamageArt";
import { ScreenBounds, beginSignFrame, reserveSign } from "./ScreenBounds";
import { drawUpgradeEffects } from "./UpgradeEffects";
import { drawStreetStories } from "./StreetStories";
import type { Simulation } from "../sim/Simulation";
import { Character, Lod, Phys, Toy } from "../entities/types";
import { TOYS } from "../content/toys";
import { drawLitter } from "./LitterArt";
import { T, TILE_HEIGHT, ROAD_W } from "../world/World";
import { Camera } from "./Camera";
import { Terrain, drawTallTile, drawPoi } from "./Terrain";
import { decorGrid, mappedStreetDecor } from "./StreetDecor";
import { drawPanel, gatherFlora, flora, setPanelResolution } from "./Flora";
import { Particles } from "./Particles";
import { Lighting, Rain } from "./Lighting";
import { NightFX } from "./NightFX";
import { pose, solve, drawFigure, pathSilhouette, J, gaitOf, applyGait, applyLegVariation, reachArm, Angles } from "./StickFigure";
import { drawToy, drawIsoBox } from "./ToyArt";
import { INK } from "./palette";
import { drawBuildingTile, GLOW } from "./Buildings";
import { resetHdBudget } from "./StickFigure";
import { hurtOf } from "../sim/Life";
import { setTextureTier } from "./Textures";
import { AD_BOXES, AdBox } from "./Ads";
import { drawCar, drawHeli, drawVehicleFragment, headlights } from "./Cars";
import { lightGreenFor, Light } from "../sim/Traffic";
import type { Graffiti } from "../world/World";
import type { DebugFlags } from "../debug/flags";
import { friendship, hostility } from "../social/Social";
import { LOD_NAMES } from "../entities/types";
import { StreetView } from "./Street2D";
import {MappedArchitecture} from './MappedArchitecture';
import {MappedGround} from './MappedGround';
import {drawMappedFacadeDamage} from './MappedFacadeArt';

/** The side-on 2D street is switched off: the 3D city is the only view. Flip to true to bring it back. */
const STREET_2D = false;

export type Quality = 0 | 1 | 2 | 3; // low, medium, high, ultra
interface Item { d: number; kind: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15; ref: number; sx: number; sy: number } // 14 exact mapped building
interface Decal { x: number; y: number; r: number; color: string; born: number; life: number; rot: number; blood?:boolean; fall?:number }

export interface RenderOptions { selected: number; hovered: number; debug: DebugFlags; reduceMotion: boolean; quality: Quality; showNames: boolean; quietInterface?:boolean }

/**
 * Canvas 2D renderer. Rendering reads simulation state and never writes simulation state
 * (anim.phase/poseT are cosmetic and owned here). Draw order: ground chunks -> shadows ->
 * depth-sorted world (tiles, props, toys, figures; background figures batched by colour) ->
 * particles -> lighting -> rain -> bubbles/labels -> debug.
 */
export class Renderer {
  private artworkBudget=new CrowdArtworkBudget();
  readonly cam = new Camera();
  drivingViewEnabled = false;
  /** Light mode (see app/Safeguards.ts): flat city view only, lowest detail. */
  safeMode = false;
  cycleCamera():void{if(this.safeMode){this.drivingViewEnabled=false;return;}this.drivingViewEnabled=!this.drivingViewEnabled;}
  private lastPerspective?:boolean;
  get perspectiveActive():boolean{return this.drivingViewEnabled&&!this.safeMode&&this.sim.player.inside<0;}
  get perspectiveHeading():number{return this.drivingView.heading;}
  screenToWorld(x:number,y:number,height=0):{x:number;y:number}{return this.perspectiveActive?this.drivingView.unproject(x,y,height):this.cam.toWorldAtHeight(x,y,height);}
  worldToScreen(x:number,y:number,height=0):{x:number;y:number}{return this.perspectiveActive?this.drivingView.project(x,y,height):this.cam.toScreen(x,y,height,{x:0,y:0});}
  private drivingView = new DrivingView();
  setGpuPreference(highPerformance:boolean):void{this.drivingView.setGpuPreference(highPerformance);}
  readonly g: CanvasRenderingContext2D;
  terrain: Terrain;
  get aerialStatus(){return this.mappedArt.aerialStatus;}
  private mappedArt=new MappedArchitecture();private mappedGround=new MappedGround();
  particles: Particles;
  private lighting = new Lighting();
  private glowCv = document.createElement("canvas");
  private glowG: CanvasRenderingContext2D | null = null;
  private rain = new Rain();
  private nightFx = new NightFX();
  private items: Item[] = [];
  private nItems = 0;
  private pt = { x: 0, y: 0 };
  private pt2 = { x: 0, y: 0 };
  private dpr = 1;
  private time = 0;
  private motion = new Map<number,{x:number;y:number;speed:number}>();
  private lastPose = new Map<number, string>();
  private gaits=new WeakMap<Character,ReturnType<typeof gaitOf>>();

  /** screen boxes of drawn figures for picking: id, x0, y0, x1, y1 */
  private pickBoxes: number[] = [];
  stats = { items: 0, figures: 0, silhouettes: 0, batches: 0, frameMs: 0 };
  /** ground stains (fake blood, paint, water) that fade out */
  private decals: Decal[] = [];
  /** smoothed speech-bubble opacity per character (graceful fade in/out) */
  private bubblePositions=new Map<number,{text:string;dx:number;dy:number}>();
  private bubbleAlpha = new Map<number, number>();
  private graffitiMap = new Map<string, Graffiti>();
  private graffitiStamp = -1;
  fakeBlood = true;
  selectedCar = -1;

  constructor(public canvas: HTMLCanvasElement, public sim: Simulation) {
    const g = canvas.getContext("2d", { alpha: false });
    if (!g) throw new Error("Canvas 2D is not available");
    this.g = g;
    this.terrain = new Terrain(sim.world);
    this.particles = new Particles(sim.cfg.maxParticles);
    this.cam.worldSize = sim.world.size;
    this.cam.unbounded=!!sim.world.mapped;
    this.cam.lookAt(sim.player.x, sim.player.y, true);
    this.cam.follow = sim.playerId;
    sim.bus.on("fx", (f) => this.onFx(f));
  }

  setSim(sim: Simulation): void {
    this.mappedArt.clear();this.mappedGround=new MappedGround();
    this.bubblePositions.clear();this.decals.length=0;
    this.sim = sim; this.terrain = new Terrain(sim.world); this.terrain.setUltra(this.qualityNow === 3); this.particles.clear(); this.lastPose.clear(); this.motion.clear();
    this.cam.worldSize = sim.world.size;this.cam.unbounded=!!sim.world.mapped; this.cam.lookAt(sim.player.x, sim.player.y, true); this.cam.follow = sim.playerId;
    sim.bus.on("fx", (f) => this.onFx(f));
  }

  private onFx(f: { kind: string; x: number; y: number; z: number; n?: number; color?: string; text?: string; a?: number }): void {
    if (Math.hypot(f.x - this.cam.x, f.y - this.cam.y) > 40 / Math.max(0.5, this.cam.zoom)) return;
    if (f.kind === "blood" && !this.fakeBlood) return;
    if (f.kind === "skid") {
      // Contact positions come from the same chassis geometry as the rendered wheels.
      this.decals.push({ x: f.x, y: f.y, r: 0.07, color: "rgba(14,11,10,.45)", born: this.time, life: 25, rot: 0 });
      if (this.decals.length > 220) this.decals.splice(0, this.decals.length - 220);
      return;
    }
    this.particles.spawn(f.kind as any, f.x, f.y, f.z, f.n, f.color, f.text, Math.random, f.a);
    if (f.kind === "blood" || f.kind === "paint" || f.kind === "water") {
      const n = f.kind === "blood" ? 3 : 2;
      for (let i = 0; i < n; i++) this.decals.push({ x: f.x + (Math.random() - 0.5) * 0.8, y: f.y + (Math.random() - 0.5) * 0.8, r: 0.12 + Math.random() * (f.kind === "water" ? 0.35 : 0.22), color: f.kind === "blood" ? "#7a0d12" : f.kind === "paint" ? f.color ?? "#ff7ad9" : "rgba(61,214,255,.5)", born: this.time, life: f.kind === "water" ? 6 : 75, blood:f.kind==="blood", rot: Math.random() * 3 });
      if (this.decals.length > 220) this.decals.splice(0, this.decals.length - 220);
    }
  }

  /** Bleeding characters leave drips (called by the renderer each frame for visible ones). */
  drip(x: number, y: number): void {
    if (!this.fakeBlood) return;
    this.decals.push({ x: x + (Math.random() - 0.5) * 0.4, y: y + (Math.random() - 0.5) * 0.4, r: 0.06 + Math.random() * 0.1, color: "#7a0d12", born: this.time, life: 75, blood:true, fall:.3, rot:Math.random()*6.28 });
    if (this.decals.length > 220) this.decals.shift();
  }

  /** 0.6..1: lowered by the frame-time governor before any artwork is given up. */
  resolution = 1;
  private lastQuality: Quality = 1;
  setResolution(scale: number): void { const next = Math.max(MIN_SCALE, Math.min(1, scale)); if (next === this.resolution) return; this.resolution = next; this.resize(this.lastQuality); }
  /** Camera gestures reach whichever view is showing. */
  lookBy(dx: number, dy: number): void { if (this.perspectiveActive) this.drivingView.look(dx * this.lookSpeed, dy * this.lookSpeed * (this.invertLook ? -1 : 1), this.sim.player.inCar < 0); else this.cam.panBy(dx, dy); }
  /** Drag-to-look speed; negative tilt = inverted. */
  lookSpeed = 1; invertLook = false;
  private streetMarkers = new StreetMarkers();
  /** Collectibles and the guide beam, over whichever camera just drew. */
  overlay(reduceMotion: boolean): void {
    if (this.street2D || this.sim.player.inside >= 0) return;
    this.g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.streetMarkers.draw(this.g, this.sim, (x, y, z) => this.worldToScreen(x, y, z), this.perspectiveActive ? (x, y) => this.drivingView.inFront(x, y) && this.sim.world.lineOfSight(this.sim.player.x, this.sim.player.y, x, y) : () => true, this.cam.viewW, this.cam.viewH, this.time, reduceMotion);
  }
  get perspectiveZoom(): number { return this.drivingView.zoom; }
  setPerspectiveZoom(pull: number): void { this.drivingView.setZoom(pull); }
  recentre(): void { this.drivingView.recentre(this.sim.player.inCar < 0 ? this.sim.player.facing : undefined); }

  resize(quality: Quality): void {
    this.lastQuality = quality;
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    const native = window.devicePixelRatio || 1;
    this.dpr = renderDpr(w, h, native, quality, this.resolution); // see Resolution.ts: sharpness and artwork are budgeted separately
    setPanelResolution(this.dpr);
    this.canvas.width = Math.round(w * this.dpr); this.canvas.height = Math.round(h * this.dpr);
    this.cam.resize(w, h);
    this.particles.scale = quality === 0 ? 0.35 : quality === 1 ? 0.7 : quality === 2 ? 1 : 1.4;
    // Ultra: richer textures (2x density, weathering, baked bump light) and supersampled ground
    setTextureTier(quality === 3); this.terrain.setUltra(quality === 3);
    this.qualityNow = quality;
  }

  private push(d: number, kind: Item["kind"], ref: number, sx: number, sy: number): void {
    let it = this.items[this.nItems];
    if (!it) { it = { d: 0, kind: 0, ref: 0, sx: 0, sy: 0 }; this.items[this.nItems] = it; }
    it.d = d; it.kind = kind; it.ref = ref; it.sx = sx; it.sy = sy;
    this.nItems++;
  }

  render(alpha: number, dt: number, o: RenderOptions): void {
    setDamageBlood(this.fakeBlood);
    const t0 = performance.now();
    flora.update(this.stats.frameMs, dt, o.reduceMotion); // governor: last frame's render cost decides how much wild greenery to draw (holds ~45 fps)
    beginSignFrame(this.cam.viewW,this.cam.viewH);
    const sim = this.sim, g = this.g, cam = this.cam;
    this.time += o.reduceMotion ? dt * 0.4 : dt;
    const time = this.time;
    // camera follow
    if (cam.follow >= 0 && sim.chars[cam.follow]) { const f = sim.chars[cam.follow],car=f.inCar>=0?sim.vehicles[f.inCar]:undefined;const vx=car?.vx??0,vy=car?.vy??0,speed=Math.hypot(vx,vy),ahead=car?Math.min(.32,4/Math.max(1,speed)):0;cam.lookAt(f.x+vx*ahead,f.y+vy*ahead); }
    const perspective=this.perspectiveActive;if(this.lastPerspective!==undefined&&this.lastPerspective!==perspective&&!o.reduceMotion)this.crossfade();this.lastPerspective=perspective;
    if(perspective) { cam.update(dt,o.reduceMotion); sim.focus.x=sim.player.x; sim.focus.y=sim.player.y; sim.trafficRadius=46; this.drivingView.draw(g,sim,cam.viewW,cam.viewH,this.dpr,time,alpha,dt,this.particles,this.rain,o.quality,o.reduceMotion); if(!o.quietInterface)this.drawPerspectiveBubbles(); this.stats.frameMs=performance.now()-t0; return; }
    // zoomed right in: the camera drops to street level for a flat 2D side view; zoom out to go back to 3D
    // (hysteresis stops it flickering at the boundary mid-pinch; a quick crossfade hides the switch)
    const want2D = STREET_2D && (this.in2D ? cam.zoom > 2.8 : cam.zoom > 3.4);
    if (want2D !== this.in2D) { this.in2D = want2D; this.crossfade(); }
    if (want2D) { cam.update(dt, o.reduceMotion); this.render2D(alpha, dt, o); if (o.quality === 3) this.cinematic(sim); this.stats.frameMs = performance.now() - t0; return; }
    cam.update(dt, o.reduceMotion);
    const z=cam.zoom;
    sim.focus.x = cam.x; sim.focus.y = cam.y;sim.trafficRadius=trafficRadiusForView(cam.viewW,cam.viewH,cam.zoom);
    for(const id of new Set([sim.playerId,cam.follow])){const c=sim.chars[id];if(!c||c.inside>=0)continue;const at=cam.toScreen(c.x,c.y,0,{x:0,y:0}),left=Math.max(2,at.x-20*z),top=Math.max(2,at.y-80*z),right=Math.min(cam.viewW-2,at.x+20*z),bottom=Math.min(cam.viewH-2,at.y+12*z);if(right>left&&bottom>top)reserveSign('body:'+id,{x:left,y:top,w:right-left,h:bottom-top});}

    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = INK; g.fillRect(0, 0, cam.viewW, cam.viewH);
    this.terrain.draw(g, cam);
    const mapped=sim.world.mapped;
    if(mapped)this.mappedGround.draw(g,cam,mapped);
    // ground decals
    for (let i = this.decals.length - 1; i >= 0; i--) {
      const dcl = this.decals[i], age = this.time - dcl.born;
      if(dcl.blood&&!this.fakeBlood)continue;
      if (age > dcl.life) { this.decals.splice(i, 1); continue; }
      cam.toScreen(dcl.x, dcl.y, 0, this.pt);
      if (this.pt.x < -20 || this.pt.y < -20 || this.pt.x > cam.viewW + 20 || this.pt.y > cam.viewH + 20) continue;
      g.globalAlpha = Math.min(0.85, (1 - age / dcl.life) * 1.4);
      g.fillStyle = dcl.color;
      if(dcl.blood){
        const radius=dcl.r*z*(age<.3?.5+age/.6:1),seed=dcl.x*17+dcl.y*31;
        g.fillStyle=age<10?'#7b2222':age<35?'#612321':'#4e2924';g.beginPath();
        for(let j=0;j<16;j++){const a=j*Math.PI/8,rough=1+.16*Math.sin(j*2.7+seed)+.08*Math.cos(j*4.1+seed);const xx=this.pt.x+Math.cos(a)*radius*38*rough,yy=this.pt.y+Math.sin(a)*radius*18*rough;j?g.lineTo(xx,yy):g.moveTo(xx,yy);}g.closePath();g.fill();
        if(age<12){g.fillStyle='#b4574a55';g.beginPath();g.ellipse(this.pt.x-radius*5,this.pt.y-radius*3,radius*12,radius*3,dcl.rot*.2,0,7);g.fill();}
        if(dcl.fall&&age<dcl.fall){const h=(1-Math.pow(age/dcl.fall,2))*19*z;g.fillStyle='#8e3029';g.beginPath();g.ellipse(this.pt.x,this.pt.y-h,1.1*z,2.1*z,0,0,7);g.fill();}
      }else{g.beginPath(); g.ellipse(this.pt.x, this.pt.y, dcl.r * 45 * z, dcl.r * 22 * z, dcl.rot * 0.2, 0, 6.283); g.fill();}
    }
    g.globalAlpha = 1;
    // graffiti lookup (rebuilt only when the list changes)
    const gs = sim.world.graffiti.length + (sim.world.graffiti[0]?.id ?? 0) * 1000;
    if (gs !== this.graffitiStamp) { this.graffitiStamp = gs; this.graffitiMap.clear(); for (const gr of sim.world.graffiti) this.graffitiMap.set(`${gr.tx},${gr.ty},${gr.face}`, gr); }

    // visible tile range (bounding box of the screen corners in world space)
    const c1 = cam.toWorld(0, 0), c2 = cam.toWorld(cam.viewW, 0), c3 = cam.toWorld(0, cam.viewH), c4 = cam.toWorld(cam.viewW, cam.viewH);
    const S = sim.world.size;
    const low=mapped?-Infinity:0,high=mapped?Infinity:S-1;
    const minX = Math.max(low, Math.floor(Math.min(c1.x, c2.x, c3.x, c4.x)) - 2), maxX = Math.min(high, Math.ceil(Math.max(c1.x, c2.x, c3.x, c4.x)) + 12);
    const minY = Math.max(low, Math.floor(Math.min(c1.y, c2.y, c3.y, c4.y)) - 2), maxY = Math.min(high, Math.ceil(Math.max(c1.y, c2.y, c3.y, c4.y)) + 12);
    const inView = (sx: number, sy: number, m: number) => sx > -m && sy > -m && sx < cam.viewW + m && sy < cam.viewH + m * 0.3;

    this.nItems = 0;
    this.viewB.clear();this.viewMapped.length=0;
    if(1-sim.daylight>.3)this.lightIndex.rebuild(sim.vehicles);
    const lightCandidates:import('../entities/types').Vehicle[]=[];
    const openingByBuilding=new Map<number|string,import('../sim/MappedFacadeDamage').MappedFacadeRecord[]>();for(const record of sim.mappedDamage.values())if(record.opening||record.collapsed){const group=openingByBuilding.get(record.buildingId)??[];group.push(record);openingByBuilding.set(record.buildingId,group);}
    resetHdBudget(Math.abs(cam.targetZoom-z)>.025?12:o.quality === 3 ? 400 : o.quality === 2 ? 40 : o.quality === 1 ? 20 : 0);
    const pt = this.pt;
    for (let ty = minY; ty <= maxY; ty++) for (let tx = minX; tx <= maxX; tx++) {
      const t = sim.world.tile(tx,ty);
      if(mapped&&t===T.BUILDING)continue;
      if (TILE_HEIGHT[t] === undefined && t !== T.TREE && t !== T.BUILDING) continue;
      if (t === T.STAGE) continue;
      cam.toScreen(tx, ty, 0, pt);
      // towers rise far above their footprint: keep tiles whose base is below the screen edge
      if (t === T.BUILDING ? !(pt.x > -140 * z && pt.x < cam.viewW + 140 * z && pt.y > -60 * z && pt.y < cam.viewH + 330 * z) : !inView(pt.x, pt.y, 140 * z)) continue;
      this.push(tx + ty + 1, 2, ty * S + tx, pt.x, pt.y);
      if (t === T.BUILDING) this.viewB.add(sim.world.buildingOf[ty * S + tx]);
    }
    if(mapped){this.mappedArt.aerialEnabled=mapped.visibility.aerialRoofs!==false;this.mappedArt.beginFrame(o.quality,Math.abs(cam.zoom-cam.targetZoom)>.015);for(const id of worldIndex(sim.world).buildings.query(minX-20,minY-20,maxX+20,maxY+20)){const b=sim.world.buildings[id];if(b.x1<minX-20||b.y1<minY-20||b.x0>maxX+20||b.y0>maxY+20)continue;cam.toScreen(b.x0,b.y0,0,pt);const footprint=mapped.byBuilding.get(b.id);if(!footprint)continue;const depth=Math.max(...footprint.points.map(p=>(p[0]+p[1])/2+mapped.offsetX+mapped.offsetY));this.push(depth,14,b.id,pt.x,pt.y);this.viewB.add(b.id);this.viewMapped.push(footprint);}}
    for (const p of mapped?[...worldIndex(sim.world).pois.query(minX-4,minY-4,maxX+4,maxY+4)].map(id=>sim.world.pois[id]):sim.world.pois) {
      if(mapped&&!mapped.visibility.fixtures&&p.kind!=='door')continue;
      cam.toScreen(p.x, p.y, 0, pt);
      if (!inView(pt.x, pt.y, 120 * z)) continue;
      this.push(p.x + p.y, 3, p.id, pt.x, pt.y);
    }
    for(let i=0;i<sim.commerce.purchases.length;i++){const order=sim.commerce.purchases[i];if(!order.sku.startsWith('civic:')&&order.sku!=='defense:launcher')continue;const b=sim.world.buildings[order.building];if(!b)continue;
      cam.toScreen(b.door.x,b.door.y,0,pt);if(inView(pt.x,pt.y,80*z))this.push(this.behind(b.door.x,b.door.y,b.door.x+b.door.y+.03),9,i*2,pt.x,pt.y);
      const f=order.flight;if(f){const t=Math.max(0,Math.min(1,(sim.tick-f.at)/(f.until-f.at))),x=b.door.x+(f.x-b.door.x)*t,y=b.door.y+(f.y-b.door.y)*t;cam.toScreen(x,y,Math.sin(t*Math.PI)*8+.5,pt);if(inView(pt.x,pt.y,80*z))this.push(this.behind(x,y,x+y+.03),9,i*2+1,pt.x,pt.y);}
    }
    // street dressing (kerb trees, planters, bollards, bike racks, cafe tables); skipped when zoomed far out
    if (z >= 0.5&&!mapped) {
      const dg = decorGrid(sim.world);
      for (let ty = minY; ty <= maxY; ty++) for (let tx = minX; tx <= maxX; tx++) {
        if (!dg[ty * S + tx]) continue;
        cam.toScreen(tx + 0.5, ty + 0.5, 0, pt);
        if (inView(pt.x, pt.y, 70 * z)) this.push(tx + ty + 1, 7, ty * S + tx, pt.x, pt.y);
      }
    }
    if (z >= 0.5 && mapped && mapped.visibility.fixtures) {
      for (let ty=minY;ty<=maxY;ty++) for(let tx=minX;tx<=maxX;tx++) {
        const kind=mappedStreetDecor(sim.world,tx,ty);if(!kind)continue;
        cam.toScreen(tx+.5,ty+.5,0,pt);if(inView(pt.x,pt.y,70*z))this.push(tx+ty+1,15,kind*1000+Math.abs(Math.imul(tx,73856093)^Math.imul(ty,19349663))%1000,pt.x,pt.y);
      }
    }
    // wild greenery and wildlife on open grass: panel blits, thinned by the governor, painter-sorted with everything else
    if (z >= 0.5) gatherFlora(sim.world, minX, maxX, minY, maxY, z, o.quality, time, 1 - sim.daylight, cam.x, cam.y, Infinity, (d, ref, wx, wy, lift) => { cam.toScreen(wx, wy, 0, pt); if (inView(pt.x, pt.y, 70 * z)) this.push(d, 15, ref, pt.x, pt.y - lift * z); });
    // Water effects must never paint over a mapped road deck, even where the
    // underlying terrain tile is water. Clip all surface effects together.
    g.save();g.beginPath();
    for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
      if(sim.world.tile(x,y)!==T.WATER||waterDepth(sim.world,x+.5,y+.5)<=0)continue;
      const a=cam.toScreen(x,y,0,{x:0,y:0}),b=cam.toScreen(x+1,y,0,{x:0,y:0}),c=cam.toScreen(x+1,y+1,0,{x:0,y:0}),d=cam.toScreen(x,y+1,0,{x:0,y:0});
      g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(c.x,c.y);g.lineTo(d.x,d.y);g.closePath();
    }g.clip();
    // water: drifting ripple crests (continuous across tiles, driven by world position) and sun glints
    this.drawWater(g, sim, o, minX, maxX, minY, maxY, time);
    // Live wave fronts and foam share the same physical surface state.
    g.save();for(const wave of sim.liquids.water){if(Math.hypot(wave.x-cam.x,wave.y-cam.y)>45/Math.max(.5,z))continue;
      g.strokeStyle='rgba(174,220,218,.38)';g.lineWidth=Math.max(.5,z*.65);g.beginPath();
      for(let row=1;row<6;row++)for(let col=1;col<9;col++){const i=row*10+col,wx=wave.x+(col-4.5)*.35,wy=wave.y+(row-3)*.35;if(sim.world.tile(Math.floor(wx),Math.floor(wy))!==T.WATER)continue;
        const gx=wave.height[i+1]-wave.height[i-1],gy=wave.height[i+10]-wave.height[i-10],strength=Math.hypot(gx,gy);if(strength<.009)continue;
        const len=Math.hypot(gx,gy)||1,tx=-gy/len*.13,ty=gx/len*.13,a=cam.toScreen(wx-tx,wy-ty,wave.height[i],{x:0,y:0}),b=cam.toScreen(wx+tx,wy+ty,wave.height[i],{x:0,y:0});g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);
      }g.stroke();
      for(let i=0;i<70;i++){const f=wave.foam[i];if(f<.12)continue;const wx=wave.x+(i%10-4.5)*.35,wy=wave.y+(Math.floor(i/10)-3)*.35;if(sim.world.tile(Math.floor(wx),Math.floor(wy))!==T.WATER)continue;const q=cam.toScreen(wx,wy,wave.height[i],{x:0,y:0});g.fillStyle='rgba(212,232,221,'+Math.min(.45,f*.42).toFixed(3)+')';g.beginPath();g.ellipse(q.x,q.y,Math.max(.7,z*(1+f*2)),Math.max(.4,z*(.4+f)),0,0,Math.PI*2);g.fill();}
    }
    g.restore();g.restore();g.save();
    for(const drop of sim.liquids.drops){if(drop.kind==='blood'&&!this.fakeBlood)continue;if(Math.hypot(drop.x-cam.x,drop.y-cam.y)>45/Math.max(.5,z))continue;const q=cam.toScreen(drop.x,drop.y,drop.z,{x:0,y:0});g.fillStyle=drop.kind==='blood'?'#8c2229':drop.kind==='vomit'?'#b0a849':'rgba(152,207,221,.7)';g.beginPath();g.ellipse(q.x,q.y,Math.max(1,drop.size*18*z),Math.max(.7,drop.size*(drop.ground?8:14)*z),0,0,Math.PI*2);g.fill();}g.restore();

    // real street names painted on the road between intersections
    if(!mapped)this.streetLabels(g, sim, z, inView);

    // shadows + sortables for toys and characters (interpolated)
    g.fillStyle = "rgba(0,0,0,.35)";
    for (const t of sim.toys) {
      if (t.state === "broken" || t.state === "held") continue;
      const x = t.px + (t.x - t.px) * alpha, y = t.py + (t.y - t.py) * alpha;
      cam.toScreen(x, y, 0, pt);
      if (!inView(pt.x, pt.y, 60)) continue;
      const r = (TOYS[t.def].uses.includes("heavy") ? 16 : 7) * z / (1 + t.z * 0.3);
      g.beginPath(); g.ellipse(pt.x, pt.y, r, r * 0.5, 0, 0, 6.283); g.fill();
      this.push(this.behind(x, y, x + y + 0.01), 1, t.id, pt.x, pt.y);
    }
    for(const c of sim.chars){if(c.inside>=0)continue;for(let wi=0;wi<c.wounds.length;wi++){const l=c.wounds[wi].detached;if(!l)continue;cam.toScreen(l.x,l.y,l.z,pt);if(inView(pt.x,pt.y,45*z))this.push(this.behind(l.x,l.y,l.x+l.y+.01),8,c.id*8+wi,pt.x,pt.y);}}
    for(const v of sim.vehicles)for(let i=0;i<(v.components?.debris.length??0);i++){const d=v.components!.debris[i];cam.toScreen(d.x,d.y,d.z,pt);if(inView(pt.x,pt.y,30))this.push(this.behind(d.x,d.y,d.x+d.y+.01),13,v.id*32+i,pt.x,pt.y);}
    for(const prop of sim.cityPlay.props){cam.toScreen(prop.x,prop.y,prop.z,pt);if(inView(pt.x,pt.y,40))this.push(this.behind(prop.x,prop.y,prop.x+prop.y+.02),12,prop.id,pt.x,pt.y);}
    // litter on the ground: cans, bottles, wrappers and cups
    for (const l of sim.litter.pieces) {
      if (l.taken) continue;
      cam.toScreen(l.x, l.y, 0, pt);
      if (!inView(pt.x, pt.y, 30)) continue;
      this.push(this.behind(l.x, l.y, l.x + l.y - 0.02), 6, l.id, pt.x, pt.y);
    }
    this.pickBoxes.length = 0;
    AD_BOXES.length = 0;
    sim.commerce.purchases.forEach((order,i)=>{if(!order.bay||!order.sku.startsWith('air:'))return;cam.toScreen(order.bay.x,order.bay.y,0,pt);if(inView(pt.x,pt.y,120*z))this.push(this.behind(order.bay.x,order.bay.y,order.bay.x+order.bay.y+.03),11,i,pt.x,pt.y);});
    const farm=mapped?[]:farmObjects(sim,o.reduceMotion?0:time,this.zooAnimals);
    farm.forEach((a,i)=>{cam.toScreen(a.x,a.y,0,pt);if(inView(pt.x,pt.y,80*z))this.push(this.behind(a.x,a.y,a.x+a.y+.03),10,i,pt.x,pt.y);});
    // cars and traffic lights
    for (const v of sim.vehicles) {
      if(mapped&&!mapped.visibility.traffic&&v.driver!==sim.playerId)continue;
      cam.toScreen(v.x, v.y, 0, pt);
      if (!inView(pt.x, pt.y, 80 * z)) continue;
      this.push(this.behind(v.x, v.y, v.x + v.y + 0.03), 4, v.id, pt.x, pt.y);
    }
    // one signal pole per intersection, on the kerb at its south-east corner (ref = r * 64 + c)
    const LP = sim.world.period, nl = sim.world.maxLine;
    for (let r = 0; r <= nl; r++) for (let cc = 0; cc <= nl; cc++) {
      const lx = cc * LP + ROAD_W + 0.15, ly = r * LP + ROAD_W + 0.15;
      if (lx > S || ly > S) continue;
      cam.toScreen(lx, ly, 0, pt);
      if (!inView(pt.x, pt.y, 80 * z)) continue;
      this.push(lx + ly, 5, r * 64 + cc, pt.x, pt.y);
    }
    for (const c of sim.chars) {
      if(mapped&&!mapped.visibility.people&&c.id!==sim.playerId)continue;
      if (c.lod === Lod.SLEEP || c.inside >= 0 || c.inCar >= 0) continue;
      const x = c.px + (c.x - c.px) * alpha, y = c.py + (c.y - c.py) * alpha;
      cam.toScreen(x, y, 0, pt);
      if (!inView(pt.x, pt.y, 80 * z)) continue;
      const bg = c.tier === "background" && !c.promoted && z < 1.25 && c.emo.fear<.65 && c.emo.frustration<.7 && c.emo.mood>-.55;
      if (!bg || o.quality > 0) {
        const r = (bg ? 7 : 9) * z * c.look.scale;
        g.globalAlpha = bg ? 0.5 : 1;
        g.beginPath(); g.ellipse(pt.x, pt.y, r, r * 0.45, 0, 0, 6.283); g.fill();
        g.globalAlpha = 1;
      }
      if (c.id === o.selected) { g.strokeStyle = "#c6ff3d"; g.lineWidth = 2; g.beginPath(); g.ellipse(pt.x, pt.y, 16 * z, 7 * z, 0, 0, 6.283); g.stroke(); g.fillStyle = "rgba(0,0,0,.35)"; }
      if (c.id === o.hovered && c.id !== o.selected) { g.strokeStyle = "rgba(238,228,211,.5)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(pt.x, pt.y, 14 * z, 6 * z, 0, 0, 6.283); g.stroke(); g.fillStyle = "rgba(0,0,0,.35)"; }
      this.push(this.behind(x, y, x + y + 0.02), 0, c.id, pt.x, pt.y);
    }

    // what to keep visible behind buildings: the player (or whoever the camera follows)
    const focusC = sim.chars[cam.follow >= 0 ? cam.follow : sim.playerId];
    const fv = focusC && focusC.inCar >= 0 ? sim.vehicles[focusC.inCar] : null;
    const fx0 = fv ? fv.x : focusC?.x ?? 0, fy0 = fv ? fv.y : focusC?.y ?? 0;
    cam.toScreen(fx0, fy0, 0.8, this.pt2);
    const focusSX = this.pt2.x, focusSY = this.pt2.y;
    this.updateCutaway(fx0, fy0, focusSX, focusSY, z, dt);
    // depth sort
    const items = this.items, n = this.nItems;
    const view = items.slice(0, n).sort((a, b) => a.d - b.d);
    const artworkBudget=this.artworkBudget.choose(o.quality,this.stats.frameMs);
    const detail=detailedCrowd(view.filter(i=>i.kind===0).map(i=>sim.chars[i.ref]),cam.x,cam.y,artworkBudget,o.selected,o.hovered,cam.follow);
    const workingCrews=new Set(Object.values(sim.world.civicDamage).map(d=>d.crew));
    this.stats.items = n;

    // draw sorted, batching consecutive background silhouettes of the same colour
    let batchColor = "", batching = false, figs = 0, sils = 0, batches = 0;
    const flush = () => { if (batching) { g.stroke(); g.globalAlpha = 1; batching = false; batches++; } };
    const isDark = sim.isDark, party = sim.env.party;
    for (const it of view) {
      if (it.kind === 0) {
        const c = sim.chars[it.ref];
        const bg = (c.fireUntil??0)<=sim.tick&&!detail.has(c.id)&&(artworkBudget<8||c.goal?.id!=='nearby_scene'&&c.goal?.id!=='street_life');
        const k = (mapped?MAPPED_FIGURE_SCALE:.44) * z * c.look.scale;
        const wx=c.px+(c.x-c.px)*alpha,wy=c.py+(c.y-c.py)*alpha;
        const previous=this.motion.get(c.id),distance=previous?Math.hypot(wx-previous.x,wy-previous.y):0;
        const instantaneous=distance<2?Math.min(9,distance/Math.max(dt,.001)):0;
        const spd=(previous?.speed??0)+(instantaneous-(previous?.speed??0))*(1-Math.exp(-dt*18));
        this.motion.set(c.id,{x:wx,y:wy,speed:spd});
        const moving=spd>.12;
        let G=this.gaits.get(c);if(!G){G=gaitOf(c.id);this.gaits.set(c,G);}
        c.anim.phase += Math.min(distance,.18)*Math.PI*2/1.65*G.cadence;
        const name = this.poseName(c, moving, spd);
        if (this.lastPose.get(c.id) !== name) { this.lastPose.set(c.id, name); c.anim.poseT = 0; } else c.anim.poseT += dt;
        const dir = this.screenDir(c);
        const swimDepth=c.tier==="player"?waterDepth(sim.world,c.x,c.y):0;
        const zOff = (c.z-Math.min(.55,swimDepth*.55)) * 26 * z;
        if (bg) {
          // background: cheap animation (sine idle, simple walk), batched strokes
          const a = pose(c.phys===Phys.DOWN ? name : moving ? "walk" : c.anim.pose === "dance" ? "dance" : c.anim.pose === "panic" ? "panic" : "idle", "loose", time + c.seedPhase, c.anim.phase, spd, 0);
          if(c.phys===Phys.DOWN&&!o.reduceMotion){const limbs=impactRagdollPose(c);a.armL+=limbs[0];a.armR+=limbs[1];a.thighL+=limbs[2];a.thighR+=limbs[3];a.foreL+=limbs[4]*.5;a.foreR+=limbs[5]*.5;a.bendL+=limbs[6]*.5;a.bendR+=limbs[7]*.5;a.tilt+=limbs[8]*.35;a.lean+=limbs[9]*.25;}
          applyGait(a, G);applyLegVariation(a,c.id,name,c.anim.phase);
          if (moving) this.foreshorten(a, c);
          solve(a, it.sx, it.sy - zOff, k, dir);
          const col = c.look.color;
          if (!batching || col !== batchColor) { flush(); g.strokeStyle = col; g.globalAlpha = 0.42; g.lineWidth = Math.max(0.9, 2.6 * k); g.lineCap = "round"; g.beginPath(); batching = true; batchColor = col; }
          pathSilhouette(g, k);
          sils++;
          this.pickBoxes.push(c.id, it.sx - 10 * z, it.sy - 50 * z, it.sx + 10 * z, it.sy);
          continue;
        }
        flush();
        const a = pose(name, c.style, time + c.seedPhase, c.anim.phase, spd, c.anim.poseT);
        applyGait(a, G);applyLegVariation(a,c.id,name,c.anim.phase);
        if(!a.lying&&!o.reduceMotion){const breath=Math.sin(time*(.8+(c.id%9)*.07)+c.seedPhase);a.bob+=breath*.7;a.lean+=breath*.012;}
        if (c.wounds.length && !a.lying) {
          // a bad leg barely swings and the body drops onto the good one; a hurt torso hunches; a head knock lolls
          const h = hurtOf(c),response=injuryResponse(c);
          a.bob+=response.buckle*9;a.lean+=response.guard*.3;a.tilt+=Math.sin(time*17+c.id)*response.tremor;a.foreR+=Math.sin(time*21+c.id)*response.tremor*2;a.bob+=Math.sin(time*5)*response.breathe*3;
          if (h.leg > 0 && moving) { const k = Math.min(0.7, h.leg * 0.25); a.thighR *= 1 - k; a.bendR *= 1 - k; a.bob += Math.max(0, Math.sin(c.anim.phase)) * 3 * k; }
          if (h.torso > 0) { a.lean += Math.min(0.35, h.torso * 0.1); a.armL = Math.max(a.armL, 0.6); a.foreL = Math.max(a.foreL, 1.6); }
          if (h.head >= 2) a.tilt += Math.sin(time * 1.3 + c.id) * Math.min(0.3, h.head * 0.08);
          if (h.arm > 0 && name !== "throw" && name !== "swing") { a.armR *= 0.3; a.foreR = Math.max(a.foreR, 1.4); }
        }
        if(c.phys===Phys.DOWN&&!o.reduceMotion){const limbs=impactRagdollPose(c);a.armL+=limbs[0];a.armR+=limbs[1];a.thighL+=limbs[2];a.thighR+=limbs[3];a.foreL+=limbs[4]*.5;a.foreR+=limbs[5]*.5;a.bendL+=limbs[6]*.5;a.bendR+=limbs[7]*.5;a.tilt+=limbs[8]*.35;a.lean+=limbs[9]*.25;a.tilt+=(limbs[0]-limbs[1])*.1;}
        applyNegativeReaction(a,c,time,spd,name,o.reduceMotion);
        if (moving && (name === "walk" || name === "run" || name === "panic")) this.foreshorten(a, c);
        else if(["talk","give","wave","inspect","press"].includes(name)){const f=.5+.5*Math.abs(Math.cos(c.facing)-Math.sin(c.facing))/Math.SQRT2;a.armL*=f;a.armR*=f;a.foreL*=.85;a.foreR*=.85;}
        applySubstanceMotion(a,c,sim.tick,time,o.reduceMotion);
        const held = c.hand >= 0 ? sim.toys[c.hand] : undefined;
        const gun = held && TOYS[held.def]?.weapon?.gun && !a.lying;
        if(gun){
          const angle=Math.atan2((Math.sin(c.facing)+Math.cos(c.facing))*.5,Math.abs(Math.cos(c.facing)-Math.sin(c.facing)));
          const ca=Math.cos(angle),sa=Math.sin(angle),shx=a.hipX+Math.sin(a.lean)*37*.93,shy=-61+a.bob-Math.cos(a.lean)*37*.93;
          const grip=(side:0|1,x:number,y:number)=>reachArm(a,side,shx,shy,shx+x*ca-y*sa,shy+x*sa+y*ca);
          const mechanism=visibleWeaponMotion(c.weaponAction,sim.tick,performance.now()/1000);
          const reloading=c.weaponAction?.weapon===held.def&&(c.weaponAction.reloadFrom??Infinity)<=sim.tick&&(c.weaponAction.reloadUntil??0)>sim.tick;
          const rig=gunGrips(held.def,mechanism,reloading);grip(1,rig.right.x,rig.right.y);grip(0,rig.left.x,rig.left.y);
        }
        solve(a, it.sx, it.sy - zOff, k, dir);
        // held toy behind or in front depending on hand
        if(swimDepth>.1){g.save();g.beginPath();g.rect(-10000,-10000,20000,10000+it.sy);g.clip();}
        drawFigure(g, c, it.sx, it.sy - zOff, k, dir, time, c.anim.flash, 1, undefined, !!gun || (c.substances?.actionUntil??0)>sim.tick);
        if(swimDepth>.1)g.restore();
        if((c.fireUntil??0)>sim.tick){
          g.save();for(let i=0;i<7;i++){const joint=[0,6,8,12,16,20,4][i],x=J[joint],y=J[joint+1],f=Math.sin(time*9+i*2+c.id),r=Math.max(1.5,5*k),h=(13+i%3*4+f*2)*k;
            const grad=g.createLinearGradient(x,y,x,y-h);grad.addColorStop(0,'rgba(255,229,151,.9)');grad.addColorStop(.4,'rgba(255,119,20,.8)');grad.addColorStop(1,'rgba(220,35,7,0)');g.fillStyle=grad;g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x-r,y-h*.55,x+f*2*k,y-h);g.quadraticCurveTo(x+r,y-h*.4,x+r,y);g.closePath();g.fill();
          }g.restore();
        }
        drawSubstanceProps(g,c,sim.tick,time,J,k);
        if(workingCrews.has(c.id)){g.fillStyle='#d4a04e';g.strokeStyle='#555d4b';g.lineWidth=k;g.beginPath();g.moveTo(J[6]-5*k,J[7]+3*k);g.lineTo(J[6]+5*k,J[7]+3*k);g.lineTo(J[0]+5*k,J[1]);g.lineTo(J[0]-5*k,J[1]);g.closePath();g.fill();g.stroke();g.strokeStyle='#e4ddbb';g.lineWidth=2*k;g.beginPath();g.moveTo(J[6]-4*k,J[7]+12*k);g.lineTo(J[6]+4*k,J[7]+12*k);g.stroke();}
        if (c.bleed > 0 && Math.random() < c.bleed * dt * 5) this.drip(c.x, c.y);
        // someone down and bleeding leaves a spreading pool
        if(c.phys===Phys.DOWN&&c.bleed>0&&this.fakeBlood&&Math.random()<dt*1.5){const pool=this.decals.find(d=>d.blood&&!d.fall&&Math.hypot(d.x-c.x,d.y-c.y)<.35);if(pool){pool.r=Math.min(.62,pool.r+.012);pool.born=this.time;}else{this.decals.push({x:c.x,y:c.y,r:.17,color:'#702323',blood:true,born:this.time,life:90,rot:c.id});if(this.decals.length>220)this.decals.shift();}}
        this.drawHeld(c, k, dir, a.armR);
        figs++;
        this.pickBoxes.push(c.id, it.sx - 14 * z, it.sy - zOff - 52 * z * c.look.scale, it.sx + 14 * z, it.sy + 4);
      } else if (it.kind === 1) {
        flush();
        const t = sim.toys[it.ref];
        this.drawWorldToy(t, it.sx, it.sy, z, alpha);
      } else if (it.kind === 2) {
        flush();
        const t = sim.world.tiles[it.ref];
        if (t === T.BUILDING) {
          const tx = it.ref % S, ty = (it.ref - tx) / S;
          const b = sim.world.buildingAt(tx, ty)!;
          // buildings in front of the player dissolve in a soft circle around them (eased in and out)
          let a = 1;
          const occ = this.cut.get(b.id) ?? 0;
          if (occ > 0.01) {
            const H = b.height * 26 * z, dd = Math.hypot(it.sx - focusSX, (it.sy + 16 * z - H * 0.5) - focusSY) / z;
            const k = Math.min(1, Math.max(0, (dd - 70) / 120)), sm = k * k * (3 - 2 * k);
            a = 1 - occ * (1 - (0.1 + 0.9 * sm));
          }
          drawBuildingTile(g, sim.world, b, tx, ty, it.sx, it.sy, z, time, 1 - sim.daylight + (sim.env.power ? 0 : -0.5), a, this.graffitiMap);
          drawFacadeDamage(g,sim.world,b.id,tx,ty,it.sx,it.sy,z);
        } else drawTallTile(g, t, it.sx, it.sy, z, time, (it.ref * 0.618) % 1);
      } else if(it.kind===15){
        flush();drawPanel(g,Math.floor(it.ref/1000),it.sx,it.sy,z,time,1-sim.daylight,(it.ref%1000)/1000);
      } else if(it.kind===14){
        flush();const source=mapped!.byBuilding.get(it.ref)!;
        const P=(x:number,y:number,height=0):[number,number]=>{const p=cam.toScreen(x/2+mapped!.offsetX,y/2+mapped!.offsetY,height/2,{x:0,y:0});return[p.x,p.y];};
        const damageP=(x:number,y:number,height=0):[number,number]=>{const p=cam.toScreen(x,y,height,{x:0,y:0});return[p.x,p.y];};
        const openings=openingByBuilding.get(source.id)??[];
        this.mappedArt.draw(g,source,P,16*z,[focusSX,focusSY],openings,damageP);
        if(!openings.some(d=>d.collapsed))drawMappedFacadeDamage(g,sim.mappedDamage,damageP,32*z,sim.tick/60,source.id);
        if(!openings.some(d=>d.collapsed)&&o.quality>=2&&1-sim.daylight>.3)GLOW.push(layer=>{this.mappedArt.glow(layer,source,P,16*z,1-sim.daylight,openings,damageP);drawMappedFacadeDamage(layer,sim.mappedDamage,damageP,32*z,sim.tick/60,source.id,true);});
      } else if (it.kind === 4) {
        flush();
        // Share painter order with the car. Nearer building silhouettes erase these lights too.
        if (1 - sim.daylight > 0.3) {
          const vehicle = sim.vehicles[it.ref], strength = Math.min(1 - sim.daylight, sim.env.power ? 0.65 : 0.35);
          GLOW.push(layer => headlights(layer, cam, vehicle, strength, sim.world, this.lightIndex.query(vehicle.x,vehicle.y,12,lightCandidates)));
        }
        const vehicle=sim.vehicles[it.ref];if((vehicle.water?.submersion??0)>0){g.save();const surface=cam.toScreen(vehicle.x,vehicle.y,0,{x:0,y:0});g.beginPath();g.rect(-10000,-10000,20000,10000+surface.y);g.clip();}
        const weather=sim.world.mapped?.liveConditions,wind=weather?.weather&&Date.now()-Date.parse(weather.fetchedAt)<1800000?weather.weather:null,dir=wind?.windDirection,angle=(dir??0)*Math.PI/180,strength=Math.min(1,(wind?.wind??0)/12);
        drawCar(g, cam, vehicle, alpha, time, 1 - sim.daylight, it.ref === this.selectedCar,sim.chars[vehicle.driver],dir==null?0:-Math.sin(angle)*strength,dir==null?0:Math.cos(angle)*strength);
        if((vehicle.water?.submersion??0)>0)g.restore();
      } else if (it.kind === 5) {
        flush();
        this.drawLight(it.ref % 64, Math.floor(it.ref / 64), it.sx, it.sy, z);
      } else if (it.kind === 6) {
        flush();
        const l = sim.litter.pieces[it.ref];
        drawLitter(g, l.kind, l.tone, l.rot, it.sx, it.sy, z);
      } else if(it.kind===8){flush();const c=sim.chars[Math.floor(it.ref/8)],w=c?.wounds[it.ref%8];if(c&&w?.detached)drawDetachedLimb(g,c,w,it.sx,it.sy,(mapped?MAPPED_FIGURE_SCALE:.44)*z*c.look.scale);
      } else if (it.kind === 7) {
        flush();
        if(drawDebris(g,sim.world.civicDamage[`d:${it.ref}`],it.sx,it.sy,z))continue;
        drawPanel(g, decorGrid(sim.world)[it.ref], it.sx, it.sy, z, time, 1 - sim.daylight, (it.ref * 0.618) % 1);
      } else {
        flush();
        if(it.kind===13){drawVehicleFragment(g,cam,sim.vehicles[Math.floor(it.ref/32)],it.ref%32);continue;}
        if(it.kind===12){drawStreetProp(g,cam,sim.cityPlay.props[it.ref],time);continue;}
        if(it.kind===11){const order=sim.commerce.purchases[it.ref],a=aircraftForSku(order.sku);g.save();g.translate(it.sx,it.sy);g.scale(z,z);g.fillStyle='#444f4b';g.strokeStyle='#a9a58d';g.lineWidth=1;g.beginPath();g.moveTo(-34,-16);g.lineTo(-34,-43);g.quadraticCurveTo(0,-65,34,-43);g.lineTo(34,-16);g.closePath();g.fill();g.stroke();g.fillStyle='#242c29';g.fillRect(-29,-38,58,25);drawAircraft(g,a,0,-4,Math.min(1.4,64/(a.length*5)));g.restore();continue;}
        if(it.kind===10){drawFarmObject(g,cam,farm[it.ref],time);continue;}
        if(drawDebris(g,sim.world.civicDamage[`p:${it.ref}`],it.sx,it.sy,z,sim.world.pois[it.ref]))continue;
        if(it.kind===9){drawCommerceObject(g,sim,cam,o.reduceMotion,it.ref);continue;}
        drawPoi(g, sim.world.pois[it.ref], it.sx, it.sy, z, time, party, isDark);
      }
    }
    flush();
    // pursuit helicopters fly above everything else
    for (const hl of sim.pursuit.helis) if (hl.on) drawHeli(g, cam, hl, time, 1 - sim.daylight);
    const activeMission=sim.worldFun.missions?.active,mission=missionTarget(sim);
    if(activeMission&&activeMission.id!=='city-drive'&&mission){const carrying=activeMission.stage>0,at=carrying?sim.player:mission;if(!carrying||sim.player.inCar<0){const q=cam.toScreen(at.x,at.y,.22,{x:0,y:0}),size=Math.max(5,Math.min(18,cam.zoom*7));g.fillStyle='#b58b55';g.fillRect(q.x+7,q.y-size,size,size*.7);g.strokeStyle='#6d4c2a';g.lineWidth=1;g.strokeRect(q.x+7,q.y-size,size,size*.7);g.fillStyle='#f1d89d';g.fillRect(q.x+7+size*.4,q.y-size,size*.2,size*.7);}}

    for(const pin of [...sim.life.markers,...(mission?[{...mission,name:'Mission · '+mission.name,icon:'⌖'}]:[])]){if(pin.icon!=='⌖')continue;const p=cam.toScreen(pin.x,pin.y,.12,{x:0,y:0});if(p.x<0||p.y<0||p.x>cam.viewW||p.y>cam.viewH)continue;g.strokeStyle='#8df0ce';g.lineWidth=2;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x,p.y-38);g.stroke();g.fillStyle='#8df0ce';g.beginPath();g.arc(p.x,p.y-42,7,0,Math.PI*2);g.fill();g.fillStyle='#102d2a';g.fillRect(p.x-3,p.y-45,6,6);const label=pin.name.slice(0,35),box={x:p.x-120,y:p.y-72,w:240,h:22};if(reserveSign('address:'+pin.name,box)){g.fillStyle='#132e2dea';g.fillRect(box.x,box.y,box.w,box.h);g.fillStyle='#c0f0dc';g.font='600 12px system-ui';g.textAlign='center';g.fillText(label,p.x,p.y-56);g.textAlign='start';}}
    this.stats.figures = figs; this.stats.silhouettes = sils; this.stats.batches = batches;

    this.particles.update(dt);
    this.particles.draw(g, cam);
    if (party && !o.reduceMotion && Math.random() < dt * 6) this.particles.spawn("music", sim.stagePoint.x - 2 + Math.random() * 2, sim.stagePoint.y + Math.random() * 2, 1.5, 1, ["#c6ff3d", "#ff7ad9", "#3dd6ff"][Math.floor(Math.random() * 3)]);
    this.lighting.draw(g, sim, cam, time, o.quality, o.reduceMotion);
    drawStreetStories(g,sim,cam,time,o.reduceMotion);
    this.nightFx.draw(g, sim, cam, time, o.quality, o.reduceMotion, minX, maxX, minY, maxY);
    if (GLOW.length) {
      // emissive pass: windows, bloom and spill go on their own layer so nearer buildings can wipe what is behind them
      const cv = this.glowCv, W = this.canvas.width, H = this.canvas.height;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const lg = this.glowG ?? (this.glowG = cv.getContext("2d")!);
      lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H); lg.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      for (const f of GLOW) f(lg);
      GLOW.length = 0;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore();
    }
    this.drawHeli(g, sim, time, z);
    if(!mapped||mapped.visibility.weather)this.rain.draw(g, sim.env.rain, cam.viewW, cam.viewH, dt, o.quality === 0 ? 60 : o.quality === 1 ? 160 : 260, o.reduceMotion);

    drawUpgradeEffects(g, sim, cam, time, o.reduceMotion, o.quality);
    drawCommerceArt(g,sim,cam,o.reduceMotion);
    if(mapped?.visibility.labels&&!o.quietInterface){g.font='600 11px system-ui';g.textAlign='center';for(const id of this.viewB){const b=sim.world.buildings[id],source=mapped.byBuilding.get(id)!;const text=source.name||source.tags.address||(['casino','studio','hospital','police','airport'].includes(b.kind)?b.name:'');if(!text)continue;const p=cam.toScreen((b.x0+b.x1+1)/2,(b.y0+b.y1+1)/2,source.height/2+.25,{x:0,y:0}),name=text.length>36?text.slice(0,35)+'…':text,w=Math.min(250,g.measureText(name).width+14),box={x:p.x-w/2,y:p.y-18,w,h:20};if(!reserveSign('mapped:'+id,box))continue;g.fillStyle='#142c30e6';g.fillRect(box.x,box.y,box.w,box.h);g.fillStyle='#ded4ad';g.fillText(name,p.x,p.y-4,w-8);}g.textAlign='start';}
    if(!o.quietInterface)this.drawBubbles(view, o);
    this.drawDebug(o.debug, alpha);
    if (o.quality === 3) this.cinematic(sim);
    this.stats.frameMs = performance.now() - t0;
  }

  /** Animated water. Low: the old soft shimmer. Higher tiers: two ripple layers, travelling glints, more on Ultra. */
  private drawWater(g: CanvasRenderingContext2D, sim: Simulation, o: RenderOptions, minX: number, maxX: number, minY: number, maxY: number, time: number): void {
    const cam = this.cam, z = cam.zoom, pt = this.pt, q = o.quality, t = o.reduceMotion ? 0 : time,roughness=waterCurrent(sim).roughness;
    // Clip flowing highlights to the water footprint, keeping the surface off bridges and land.
    g.save();g.beginPath();let count=0;
    for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
      if(sim.world.tile(x,y)!==T.WATER)continue;count++;
      const a=cam.toScreen(x,y,.01,{x:0,y:0}),b=cam.toScreen(x+1,y,.01,{x:0,y:0}),c=cam.toScreen(x+1,y+1,.01,{x:0,y:0}),d=cam.toScreen(x,y+1,.01,{x:0,y:0});
      g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(c.x,c.y);g.lineTo(d.x,d.y);g.closePath();
    }
    if(count){g.clip();const stride=q>=2?2:3;g.lineCap='round';
      for(let layer=0;layer<2;layer++){g.beginPath();g.strokeStyle=layer?'rgba(174,220,218,.09)':'rgba(75,153,166,.13)';g.lineWidth=Math.max(.7,z*(layer?1.1:3));
        for(let y=minY-2;y<=maxY+2;y+=stride)for(let x=minX-3;x<=maxX+2;x+=5){
          const phase=t*(.45+roughness*.3)+x*.33+y*.46+layer*1.7,dy=Math.sin(phase)*(.16+roughness*.1);
          const a=cam.toScreen(x,y+dy,.015,{x:0,y:0}),b=cam.toScreen(x+2.5,y+dy+Math.sin(phase+1)*.25,.015,{x:0,y:0}),c=cam.toScreen(x+5,y+dy,.015,{x:0,y:0});
          g.moveTo(a.x,a.y);g.quadraticCurveTo(b.x,b.y,c.x,c.y);
        }g.stroke();
      }
    }g.restore();
    if(sim.env.rain>.1&&!o.reduceMotion){g.save();g.strokeStyle='rgba(194,221,217,'+Math.min(.3,sim.env.rain*.25).toFixed(3)+')';g.lineWidth=Math.max(.5,z*.45);g.beginPath();for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){if(sim.world.tile(x,y)!==T.WATER)continue;const seed=((x*37+y*71+Math.floor(t*3)*13)%23+23)%23;if(seed>1)continue;const phase=(t*2+(x*7+y*11)*.13)%1,p=cam.toScreen(x+.35,y+.55,.02,{x:0,y:0}),r=(1+phase*3)*z;g.moveTo(p.x+r,p.y);g.ellipse(p.x,p.y,r,r*.45,0,0,Math.PI*2);}g.stroke();g.restore();}
    if (q === 0) {
      g.strokeStyle='rgba(190,218,210,.12)';g.lineWidth=Math.max(.5,z*.45);g.beginPath();
      for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){if(sim.world.tile(x,y)!==T.WATER||((x*7+y*3)%5+5)%5!==0)continue;const drift=Math.sin(t*.8+x*1.3+y*.7)*.08,a=cam.toScreen(x+.15,y+.45+drift,.01,{x:0,y:0}),b=cam.toScreen(x+.65,y+.45+drift,.01,{x:0,y:0});g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);}g.stroke();return;
    }
    const seg = q >= 3 ? 6 : q === 2 ? 4 : 3;
    g.lineCap = "round";
    for (let layer = 0; layer < (q >= 2 ? 2 : 1); layer++) {
      g.strokeStyle = layer ? "rgba(150,235,255,.2)" : "rgba(255,255,255,.14)"; g.lineWidth = Math.max(1, (layer ? 1 : 1.4) * z);
      g.beginPath();
      for (let ty = minY; ty <= maxY; ty++) for (let tx = minX; tx <= maxX; tx++) {
        if (sim.world.tile(tx,ty) !== T.WATER || ((tx * 7 + ty * 3 + layer * 5) % 4 + 4) % 4 !== 0) continue;
        // each tile carries one wavy crest running along the iso x axis; phase comes from world position so crests line up neighbour to neighbour
        const v = 0.5 + (0.18+roughness*.18) * Math.sin((tx + ty * 0.7) * 1.7 + layer * 2.1 + t * (0.9 + layer * 0.35));
        for (let i = 0; i <= seg; i++) {
          const u = i / seg, wob = Math.sin((tx + u) * 2.3 + t * 1.3 + layer * 1.7 + ty * 0.9) * (0.035+roughness*.09);
          cam.toScreen(tx + u, ty + v + wob + layer * 0.18, 0, pt);
          if (i) g.lineTo(pt.x, pt.y); else g.moveTo(pt.x, pt.y);
        }
      }
      g.stroke();
    }
    // reflections of the lit shore: neon signs and street lamps smear down the water as wobbling, broken streaks (night) and a soft sky sheen (day)
    this.drawReflections(g, sim, minX, maxX, minY, maxY, t);
    // sun / street-light glints that twinkle and slide
    g.fillStyle = "rgba(255,255,255,.55)";
    const gl = q >= 3 ? 3 : 2;
    for (let ty = minY; ty <= maxY; ty++) for (let tx = minX; tx <= maxX; tx++) {
      if (sim.world.tile(tx,ty) !== T.WATER) continue;
      for (let k = 0; k < gl; k++) {
        const ph = Math.sin(t * 1.6 + tx * 12.9898 + ty * 78.233 + k * 4.1);
        if (ph < 0.93) continue;
        cam.toScreen(tx + 0.2 + ((tx * 37 + ty * 17 + k * 29) % 60) / 100, ty + 0.2 + ((tx * 13 + ty * 41 + k * 11) % 60) / 100, 0, pt);
        const r = (1 + (ph - 0.93) * 18) * z;
        g.beginPath(); g.ellipse(pt.x, pt.y, r * 1.8, r * 0.7, 0, 0, 6.283); g.fill();
      }
    }
    g.lineCap = "butt";
  }

  /** Per water tile: how strongly and in what colour the nearest lit shore reflects (cached; the shoreline never moves). */
  private reflTiles: { idx: Int32Array; col: Uint8Array; str: Uint8Array; cols: string[] } | null = null; private reflFor: unknown = null;
  private reflCache(sim: Simulation) {
    if (this.reflTiles && this.reflFor === sim.world) return this.reflTiles;
    const w = sim.world, S = w.size, R = 3, idx: number[] = [], col: number[] = [], str: number[] = [], cols: string[] = ["#ffd88a"];
    for (let ty = 0; ty < S; ty++) for (let tx = 0; tx < S; tx++) {
      if (w.tiles[ty * S + tx] !== T.WATER) continue;
      let best = 0, bc = -1, bd = 99;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const x = tx + dx, y = ty + dy, d = Math.abs(dx) + Math.abs(dy);
        if (d >= bd || !w.inBounds(x, y)) continue;
        const t = w.tiles[y * S + x];
        if (t === T.WATER) continue;
        let c = -1;
        if (t === T.BUILDING) { const b = w.buildings[w.buildingOf[y * S + x]]; if (b) { c = cols.indexOf(b.sign); if (c < 0) { cols.push(b.sign); c = cols.length - 1; } } }
        else if (t === T.PAVE || t === T.STREET || t === T.PATH || t === T.ROAD) c = 0;
        if (c < 0) continue;
        bd = d; bc = c; best = 4 - Math.min(3, Math.floor(d / 2));
      }
      if (bc >= 0) { idx.push(ty * S + tx); col.push(bc); str.push(best); }
    }
    this.reflFor = w;
    return (this.reflTiles = { idx: Int32Array.from(idx), col: Uint8Array.from(col), str: Uint8Array.from(str), cols });
  }

  private drawReflections(g: CanvasRenderingContext2D, sim: Simulation, minX: number, maxX: number, minY: number, maxY: number, t: number): void {
    const cam = this.cam, z = cam.zoom, pt = this.pt, S = sim.world.size, night = 1 - Math.min(1, Math.max(0, (sim.daylight - 0.15) / 0.5));
    // day: a broad pale sheen band sliding across the surface
    if (night < 0.9) {
      g.fillStyle = `rgba(255,236,200,${(0.07 * (1 - night)).toFixed(3)})`;
      for (let ty = minY; ty <= maxY; ty++) for (let tx = minX; tx <= maxX; tx++) {
        if (sim.world.tile(tx,ty) !== T.WATER || Math.sin((tx - ty) * 0.9 + t * 0.4) < 0.55) continue;
        cam.toScreen(tx + 0.5, ty + 0.5, 0, pt);
        g.beginPath(); g.ellipse(pt.x, pt.y, 20 * z, 6 * z, 0, 0, 6.283); g.fill();
      }
    }
    if (night < 0.15) return;
    // moon and sky: pale slivers drifting over every water tile, so ponds with no lit shore still shimmer
    g.fillStyle = `rgba(200,225,255,${(0.16 * night).toFixed(3)})`;
    for (let ty = minY; ty <= maxY; ty++) for (let tx = minX; tx <= maxX; tx++) {
      if (sim.world.tile(tx,ty) !== T.WATER) continue;
      const ph = Math.sin(t * 0.8 + tx * 5.3 + ty * 9.1);
      if (ph < 0.3) continue;
      cam.toScreen(tx + 0.5 + Math.sin(t * 0.5 + ty) * 0.15, ty + 0.5, 0, pt);
      g.beginPath(); g.ellipse(pt.x, pt.y, (4 + ph * 6) * z, (0.8 + ph) * z, 0, 0, 6.283); g.fill();
    }
    const rc = this.reflCache(sim), by = new Map<number, number[]>();
    for (let i = 0; i < rc.idx.length; i++) {
      const ty = (rc.idx[i] / S) | 0, tx = rc.idx[i] - ty * S;
      if (tx < minX || tx > maxX || ty < minY || ty > maxY) continue;
      let a = by.get(rc.col[i]); if (!a) by.set(rc.col[i], a = []);
      a.push(tx, ty, rc.str[i]);
    }
    g.lineCap = "round";
    for (const [c, a] of by) {
      g.strokeStyle = rc.cols[c]; g.globalAlpha = 0.5 * night;
      g.lineWidth = Math.max(1, 2 * z);
      g.beginPath();
      for (let i = 0; i < a.length; i += 3) {
        const tx = a[i], ty = a[i + 1], s = a[i + 2];
        const ph = t * 1.4 + tx * 2.1 + ty * 3.7;
        cam.toScreen(tx + 0.5, ty + 0.5, 0, pt);
        const x = pt.x + Math.sin(ph) * 3 * z, len = (3 + s * 2.2) * z;
        // broken into three dashes that shimmer in and out
        for (let k = 0; k < 3; k++) {
          if (Math.sin(ph * 1.7 + k * 2.3) < -0.35) continue;
          const y0 = pt.y - 8 * z + k * len * 1.2;
          g.moveTo(x + Math.sin(ph + k) * 2 * z, y0); g.lineTo(x + Math.sin(ph + k + 1) * 2 * z, y0 + len);
        }
      }
      g.stroke();
    }
    g.globalAlpha = 1; g.lineCap = "butt";
  }

  private poseName(c: Character, moving: boolean, spd: number): string {
    if (c.phys === Phys.DOWN) return "down";
    if (c.phys === Phys.RECOVER) return "recover";
    if (c.phys === Phys.STUMBLE) return "stumble";
    const p = c.anim.pose;
    if (p === "panic") return moving ? "panic" : "cheer";
    if (p && p !== "auto") {
      if (moving && (p === "watch" || p === "cheer" || p === "search" || p === "phone" || p === "think")) return spd > 2.6 ? "run" : "walk";
      return p;
    }
    if (c.talkWith >= 0) return "talk";
    if (moving) return spd > 2.6 ? "run" : "walk";
    return "idle";
  }

  /** +1 when the character faces screen-right, -1 for screen-left. */
  /** The figures are drawn side-on, so a stride swings left and right across the screen. Someone walking toward or
   *  away from the camera would scissor their legs sideways like a star jump; shorten the swing by how end-on they are. */
  private foreshorten(a: Angles, c: Character): void {
    const dx = Math.cos(c.facing) - Math.sin(c.facing), dy = (Math.cos(c.facing) + Math.sin(c.facing)) * 0.5;
    const f = 0.25 + 0.75 * Math.abs(dx) / (Math.hypot(dx, dy) || 1);
    a.thighL *= f; a.thighR *= f; a.armL *= f; a.armR *= f;
  }

  private screenDir(c: Character): number {
    const sx = Math.cos(c.facing) - Math.sin(c.facing);
    return sx >= 0 ? 1 : -1;
  }

  private drawHeld(c: Character, k: number, dir: number, armR: number): void {
    if (c.hand < 0) return;
    const t = this.sim.toys[c.hand];
    if (!t) return;
    const def = TOYS[t.def];
    if (def.uses.includes("shield")) { drawToy(this.g, t.def, J[10] + 3 * k * dir, J[11] - 4 * k, k, 0, t.color, 1, dir); return; }
    if(def.weapon?.gun){
      const angle=Math.atan2((Math.sin(c.facing)+Math.cos(c.facing))*.5,Math.cos(c.facing)-Math.sin(c.facing));
      this.g.save();this.g.translate(J[14],J[15]);this.g.rotate(angle-(dir<0?Math.PI:0));
      const motion=visibleWeaponMotion(c.weaponAction,this.sim.tick,performance.now()/1000),rig=gunGrips(t.def,motion,false);
      drawToy(this.g,t.def,rig.originX*k*dir,rig.originY*k,k*rig.scale,0,t.color,1,dir,motion);
      // Wrapped fingers sit over the grip rather than an open palm floating below the receiver.
      this.g.strokeStyle='#eee4d3';this.g.lineWidth=1.5*k;this.g.lineCap='round';this.g.beginPath();
      for(let i=-1;i<=1;i++){this.g.moveTo(-1.8*k,i*1.1*k);this.g.quadraticCurveTo(1.8*k,(i+.4)*1.1*k,2.2*k,(i+1)*1.1*k);}this.g.stroke();
      this.g.restore();return;
    }
    // melee toys extend along the forearm (elbow -> hand)
    const ang = Math.atan2(J[15] - J[13], J[14] - J[12]);
    drawToy(this.g, t.def, J[14], J[15], k, def.uses.includes("melee") ? ang : 0, t.color, 1, def.uses.includes("melee") ? 1 : dir);
    void armR;
  }

  private drawWorldToy(t: Toy, sx: number, sy: number, z: number, alpha: number): void {
    const g = this.g;
    const zz = t.pz + (t.z - t.pz) * alpha;
    const y = sy - zz * 26 * z;
    if (t.def === "box") { drawIsoBox(g, sx, sy, 10 * z, 5 * z, 12 * z, "#b07a3a", "#8a5a28", "#6b4420"); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = z; g.beginPath(); g.moveTo(sx - 5 * z, sy - 14.5 * z); g.lineTo(sx + 5 * z, sy - 19.5 * z); g.stroke(); return; }
    if (t.def === "crate") { drawIsoBox(g, sx, sy, 14 * z, 7 * z, 18 * z, "#7a4a22", "#5a3618", "#4a2c14"); return; }
    drawToy(g, t.def, sx, y - 4 * z, 0.41 * z, t.angle, t.color, 1, 1);
    // yo-yo string
    if (t.tether >= 0) {
      const c = this.sim.chars[t.tether];
      if (c) { this.cam.toScreen(c.x, c.y, c.z + 1, this.pt2); g.strokeStyle = "rgba(238,228,211,.6)"; g.lineWidth = 1; g.beginPath(); g.moveTo(this.pt2.x, this.pt2.y); g.lineTo(sx, y - 4 * z); g.stroke(); }
    }
  }

  /** The street camera uses the same nearby speech as the city view. */
  private drawPerspectiveBubbles():void {
    const sim=this.sim,g=this.g,p=sim.player,vehicle=p.inCar>=0?sim.vehicles[p.inCar]:undefined,x=vehicle?.x??p.x,y=vehicle?.y??p.y,w=this.cam.viewW,h=this.cam.viewH,bounds=new ScreenBounds(w,h,8);
    const ids:number[]=[];sim.charHash.query(x,y,7.2,ids);const nearby=ids.map(id=>sim.chars[id]).filter(c=>c&&c.bubble&&c.bubble.until>sim.tick&&c.inside<0&&c.inCar<0&&(c.id===p.id||Math.hypot(c.x-x,c.y-y)<(c.talkWith>=0?4.2:2.4)+(c.bubble.kind==='shout'?3:0))).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
    g.save();g.setTransform(this.dpr,0,0,this.dpr,0,0);g.font='600 13px ui-rounded, system-ui, sans-serif';g.textBaseline='alphabetic';let shown=0;
    if(!vehicle){const top=this.drivingView.project(x,y,1.05),foot=this.drivingView.project(x,y,0),tall=foot.y-top.y;bounds.reserve({x:top.x-tall*.18,y:top.y,w:tall*.36,h:tall*.6});} // nobody's speech covers your own face
    for(const c of nearby){if(shown>=2||!c.bubble)break;const at=this.drivingView.project(c.x,c.y,1.6*c.look.scale+c.z);if(at.x<0||at.x>w||at.y<0||at.y>h)continue;const lines=wrap(g,c.bubble.text,w<520?124:168),bw=Math.min(w<520?150:196,Math.max(...lines.map(t=>g.measureText(t).width)))+20,bh=lines.length*16+12,box=bounds.place(at.x-bw/2,at.y-bh-14,bw,bh);if(!box)continue;shown++;g.globalAlpha=Math.min(1,Math.max(0,(c.bubble.until-sim.tick)/20));g.fillStyle=c.bubble.kind==='shout'?'#914f45':'#fff8ee';g.strokeStyle=c.look.color;g.lineWidth=2;roundRect(g,box.x,box.y,bw,bh,12);g.fill();g.stroke();g.fillStyle=c.bubble.kind==='shout'?'#fff':'#2a2430';lines.forEach((line,i)=>g.fillText(line,box.x+10,box.y+19+i*16,bw-20));}
    g.restore();
  }

  private drawBubbles(view: Item[], o: RenderOptions): void {
    const sim = this.sim, g = this.g, cam = this.cam,z=cam.zoom;
    const small = cam.viewW < 520, maxB = small ? 2 : 3; // a calm street: only the few conversations nearest you are 'heard'
    let shown = 0;
    const bounds=new ScreenBounds(cam.viewW,cam.viewH);
    g.textBaseline = "alphabetic";
    // nearest to the camera centre first
    // speech is only "heard" near you: bubbles fade in as you approach and out as you leave
    const me = sim.player, mx = me.inCar >= 0 ? sim.vehicles[me.inCar].x : me.x, my = me.inCar >= 0 ? sim.vehicles[me.inCar].y : me.y;
    // conversations carry a little further than muttering to yourself; shouts carry furthest
    const HEAR_TALK = 4.2, HEAR_SOLO = 2.4;
    const cands: Item[] = [];
    for (const it of view) {
      if (it.kind !== 0) continue;
      const c = sim.chars[it.ref];
      const talking = !!c.bubble && c.bubble.until > sim.tick;
      if(!talking)this.bubblePositions.delete(c.id);
      const d = Math.hypot(c.x - mx, c.y - my);
      const hear = (c.talkWith >= 0 ? HEAR_TALK : HEAR_SOLO) + (talking && c.bubble!.kind === "shout" ? 3 : 0);
      const target = talking && (c.id === me.id || c.id === o.selected || c.talkWith === me.id || d < hear) ? 1 : 0;
      const a0 = this.bubbleAlpha.get(c.id) ?? 0;
      const a1 = a0 + (target - a0) * Math.min(1, (o.reduceMotion ? 20 : 6) * (1 / 60));
      if (a1 < 0.02 && target === 0) this.bubbleAlpha.delete(c.id); else this.bubbleAlpha.set(c.id, a1);
      if (a1 > 0.02 || this.markers.has(c.id) || (o.showNames && (c.tier === "principal" || c.tier === "player") && d < 14) || c.id === o.selected || c.id === o.hovered) cands.push(it);
    }
    // nearest to you first, and anyone talking to you before everyone else
    const pri = (c: Character) => (c.id === me.id || c.talkWith === me.id ? -100 : 0) + Math.hypot(c.x - mx, c.y - my);
    cands.sort((a, b) => pri(sim.chars[a.ref]) - pri(sim.chars[b.ref]));
    for (const it of cands) {
      const c = sim.chars[it.ref];
      const headY = it.sy - (c.z * 26 + 56 * c.look.scale) * z;
      if ((o.showNames && (c.tier === "principal" || c.tier === "player") && z > 0.6 && Math.hypot(c.x - mx, c.y - my) < 14) || c.id === o.selected || c.id === o.hovered) {
        g.font = `600 ${Math.round(Math.max(10, 10 * Math.min(1.3, z)))}px "IBM Plex Mono", ui-monospace, monospace`;
        g.textAlign = "center";
        g.fillStyle = "rgba(14,11,10,.7)";
        const w = g.measureText(c.name).width + 8;
        const nameBox=bounds.place(it.sx-w/2,it.sy+4,w,18);
        if(nameBox){g.fillRect(nameBox.x,nameBox.y,w,18);
        g.fillStyle = c.tier === "player" ? "#ec2a1c" : c.look.color;
        g.fillText(c.name,nameBox.x+w/2,nameBox.y+13);}
        g.textAlign = "start";
      }
      if (this.markers.has(c.id)) {
        const markerBox=bounds.place(it.sx-70,headY-65,140,50);
        if(markerBox){const mx=markerBox.x+70,my=markerBox.y+33;
        g.fillStyle = "#b48cff"; g.beginPath(); g.moveTo(mx, my - 12); g.lineTo(mx + 9, my); g.lineTo(mx, my + 12); g.lineTo(mx - 9, my); g.closePath(); g.fill();
        g.fillStyle = "#0e0b0a"; g.font = "900 13px 'Big Shoulders Display', Impact, sans-serif"; g.textAlign = "center"; g.fillText("!", mx, my + 5);
        g.font = "700 11px 'IBM Plex Mono', monospace"; g.fillStyle = "#b48cff"; g.fillText(c.nickname ? `${c.name.split(" ")[0]} "${c.nickname}"` : c.name, mx, my - 17); g.textAlign = "start";
        }
      }
      const ba = this.bubbleAlpha.get(c.id) ?? 0;
      if (!c.bubble || ba < 0.02 || shown >= maxB) continue;
      shown++;
      const txt = c.bubble.text, kind = c.bubble.kind;
      const fs = small ? 12 : 13;
      g.font = `${kind === "shout" ? "700 " : "600 "}${fs}px ui-rounded, "SF Pro Rounded", "Nunito", "Trebuchet MS", system-ui, sans-serif`;
      const lines = wrap(g, txt, small ? 124 : 168);
      const padX = 10, padY = 7;
      const w = Math.min(small ? 150 : 196, Math.max(...lines.map((l) => g.measureText(l).width))) + padX * 2, h = lines.length * (fs + 3) + padY * 2 - 3;
      const fade = Math.min(1, Math.max(0, (c.bubble.until - sim.tick) / 20)) * ba;
      if (fade < 0.02) continue;
      // gentle pop-in: grows from the speaker's head as it fades up
      const pop = 1;
      const tipX = it.sx, tipY = headY - 6;
      const pinned=this.bubblePositions.get(c.id);
      let bubbleBox;
      if(pinned?.text===txt){const r={x:Math.max(8,Math.min(cam.viewW-w-8,tipX+pinned.dx)),y:Math.max(76,Math.min(cam.viewH-h-95,tipY+pinned.dy)),w,h:h+12};bubbleBox=bounds.reserve(r)?r:null;}
      else{bubbleBox=bounds.place(tipX-w/2,tipY-h-24,w,h+12);if(bubbleBox)this.bubblePositions.set(c.id,{text:txt,dx:bubbleBox.x-tipX,dy:bubbleBox.y-tipY});}
      if(!bubbleBox)continue;
      const bx=bubbleBox.x,by=bubbleBox.y+8;
      const body = kind === "shout" ? "#914f45" : kind === "think" ? "#efe9ff" : "#fff8ee", ink = kind === "shout" ? "#fff" : "#2a2430", edge = c.look.color;
      g.save();
      g.globalAlpha = fade;
      g.translate(tipX, tipY); g.scale(pop, pop); g.translate(-tipX, -tipY);
      // soft drop shadow
      g.fillStyle = "rgba(0,0,0,.22)"; roundRect(g, bx + 1.5, by + 3, w, h, 13); g.fill();
      // body + curved tail in one fill
      g.fillStyle = body; g.strokeStyle = edge; g.lineWidth = 2;
      roundRect(g, bx, by, w, h, 13); g.fill(); g.stroke();
      if (kind === "think") { for (const [r, dy, dx] of [[3.2, 6, 2], [2.2, 12, -1]] as const) { g.beginPath(); g.arc(tipX + dx, by + h + dy, r, 0, 6.283); g.fill(); g.stroke(); } }
      else {
        const tx = Math.max(bx + 14, Math.min(bx + w - 14, tipX));
        g.beginPath(); g.moveTo(tx - 6, by + h - 1); g.quadraticCurveTo(tx - 1, by + h + 4, tipX, tipY + 2); g.quadraticCurveTo(tx + 3, by + h + 2, tx + 6, by + h - 1); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(tx - 6, by + h); g.quadraticCurveTo(tx - 1, by + h + 4, tipX, tipY + 2); g.quadraticCurveTo(tx + 3, by + h + 2, tx + 6, by + h); g.stroke();
        g.fillStyle = body; g.fillRect(tx - 5, by + h - 3, 10, 4); // hide the seam under the body edge
      }
      // speaker tag in their colour
      if (ba > 0.6 && c.tier !== "background") {
        const nm = c.name.split(" ")[0]; g.font = `700 ${Math.max(9, fs - 3)}px ui-rounded, "Trebuchet MS", system-ui, sans-serif`;
        const tw = g.measureText(nm).width + 10;
        g.fillStyle = edge; roundRect(g, bx + 8, by - 8, tw, 14, 7); g.fill();
        g.fillStyle = "#0e0b0a"; g.textBaseline = "middle"; g.fillText(nm, bx + 13, by - 1); g.textBaseline = "alphabetic";
        g.font = `${kind === "shout" ? "700 " : "600 "}${fs}px ui-rounded, "SF Pro Rounded", "Nunito", "Trebuchet MS", system-ui, sans-serif`;
      }
      g.fillStyle = ink; g.textBaseline = "alphabetic";
      lines.forEach((l, i) => g.fillText(l, bx + padX, by + padY + (i + 1) * (fs + 3) - 5,w-padX*2));
      g.restore();
      g.globalAlpha = 1;
    }
  }

  private drawDebug(d: DebugFlags, alpha: number): void {
    const sim = this.sim, g = this.g, cam = this.cam, z = cam.zoom, pt = this.pt, p2 = this.pt2;
    const any = Object.values(d).some(Boolean);
    if (!any) return;
    g.lineWidth = 1; g.font = "10px ui-monospace, monospace";
    const vis = (c: Character) => { cam.toScreen(c.x, c.y, 0, pt); return pt.x > -40 && pt.y > -40 && pt.x < cam.viewW + 40 && pt.y < cam.viewH + 40; };
    if (d.grid) {
      const h = sim.charHash, cs = h.cellSize;
      g.strokeStyle = "rgba(61,214,255,.25)";
      h.forEachCell((cx, cy, n) => {
        const x0 = cx * cs, y0 = cy * cs;
        cam.toScreen(x0, y0, 0, pt);
        g.beginPath(); g.moveTo(pt.x, pt.y);
        cam.toScreen(x0 + cs, y0, 0, pt); g.lineTo(pt.x, pt.y);
        cam.toScreen(x0 + cs, y0 + cs, 0, pt); g.lineTo(pt.x, pt.y);
        cam.toScreen(x0, y0 + cs, 0, pt); g.lineTo(pt.x, pt.y); g.closePath(); g.stroke();
        cam.toScreen(x0 + cs / 2, y0 + cs / 2, 0, pt); g.fillStyle = "rgba(61,214,255,.8)"; g.fillText(String(n), pt.x - 3, pt.y + 3);
      });
    }
    for (const c of sim.chars) {
      if (c.lod === Lod.SLEEP || !vis(c)) continue;
      const sx = pt.x, sy = pt.y;
      if (d.collision) { g.strokeStyle = "rgba(198,255,61,.7)"; g.beginPath(); g.ellipse(sx, sy, c.radius * 45 * z, c.radius * 22 * z, 0, 0, 6.283); g.stroke(); }
      if (d.hitboxes && c.tier !== "background") { g.strokeStyle = "rgba(236,42,28,.7)"; g.strokeRect(sx - 9 * z, sy - (c.z * 26 + 46) * z, 18 * z, 46 * z); }
      if (d.perception && (c.tier === "principal")) { g.strokeStyle = "rgba(246,182,44,.35)"; g.beginPath(); g.ellipse(sx, sy, 10 * 45 * z, 10 * 22 * z, 0, 0, 6.283); g.stroke(); }
      if (d.tiers) { g.fillStyle = ["#c6ff3d", "#3dd6ff", "#b48cff", "#9a8d80", "#555"][c.lod]; g.fillRect(sx - 3, sy + 2, 6, 6); }
      if (d.labels && c.tier !== "background") { g.fillStyle = "#eee4d3"; g.fillText(`${c.mode}${c.goal ? ":" + c.goal.id + "/" + (c.goal.plan[c.goal.stepIdx]?.kind ?? "") : ""}`, sx + 8, sy - 4); }
      if (d.labels && c.tier === "background") { g.fillStyle = "rgba(238,228,211,.5)"; g.fillText(LOD_NAMES[c.lod][0] + (c.promoted ? "+" : ""), sx + 5, sy); }
      if (d.velocity && (c.vx || c.vy || c.kx || c.ky)) { cam.toScreen(c.x + (c.vx + c.kx) * 0.5, c.y + (c.vy + c.ky) * 0.5, 0, p2); g.strokeStyle = "#ff7ad9"; g.beginPath(); g.moveTo(sx, sy); g.lineTo(p2.x, p2.y); g.stroke(); }
      if (d.paths && c.path && c.tier !== "background") {
        g.strokeStyle = "rgba(61,214,255,.6)"; g.beginPath(); g.moveTo(sx, sy);
        for (let i = c.pathIdx; i * 2 < c.path.length; i++) { cam.toScreen(c.path[i * 2], c.path[i * 2 + 1], 0, p2); g.lineTo(p2.x, p2.y); }
        g.stroke();
      }
      if (d.social && c.tier === "principal") {
        for (const [id, r] of c.rel) {
          const o = sim.chars[id];
          if (!o || o.tier === "background") continue;
          const f = friendship(r), h = hostility(r);
          if (f < 0.3 && h < 0.3) continue;
          cam.toScreen(o.x, o.y, 0, p2);
          g.strokeStyle = h > f ? `rgba(236,42,28,${h})` : `rgba(198,255,61,${f * 0.8})`;
          g.beginPath(); g.moveTo(sx, sy - 20 * z); g.lineTo(p2.x, p2.y - 20 * z); g.stroke();
        }
      }
    }
    if (d.velocity || d.collision) for (const t of sim.toys) {
      if (t.state === "broken" || t.state === "held") continue;
      cam.toScreen(t.x, t.y, t.z, pt);
      if (d.collision) { g.strokeStyle = "rgba(198,255,61,.7)"; g.beginPath(); g.ellipse(pt.x, pt.y, t.radius * 45 * z, t.radius * 22 * z, 0, 0, 6.283); g.stroke(); }
      if (d.velocity && (t.vx || t.vy)) { cam.toScreen(t.x + t.vx * 0.3, t.y + t.vy * 0.3, t.z + t.vz * 0.3, p2); g.strokeStyle = "#f6b62c"; g.beginPath(); g.moveTo(pt.x, pt.y); g.lineTo(p2.x, p2.y); g.stroke(); }
    }
    if (d.contacts) { g.fillStyle = "#ec2a1c"; for (const c of sim.physics.contactPoints) { cam.toScreen(c.x, c.y, c.z, pt); g.fillRect(pt.x - 2, pt.y - 2, 4, 4); } }
    if (d.events) {
      for (const e of sim.events.history.slice(-30)) {
        const age = (sim.tick - e.tick) / 60;
        if (age > 15) continue;
        cam.toScreen(e.x, e.y, 0, pt);
        g.strokeStyle = `rgba(236,42,28,${1 - age / 15})`; g.beginPath(); g.ellipse(pt.x, pt.y, e.radius * 32 * z, e.radius * 16 * z, 0, 0, 6.283); g.stroke();
        g.fillStyle = `rgba(238,228,211,${1 - age / 15})`; g.fillText(e.type + (e.cause >= 0 ? " ←" + e.cause : "") + " #" + e.id, pt.x + 4, pt.y - 4);
      }
    }
    void alpha;
  }

  private drawLight(c: number, r: number, sx: number, sy: number, z: number): void {
    const g = this.g;
    g.strokeStyle = "#3a3430"; g.lineWidth = 2 * z;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - 40 * z); g.stroke();
    g.fillStyle = "#0e0b0a"; g.fillRect(sx - 3 * z, sy - 52 * z, 6 * z, 13 * z);
    const tick = this.sim.tick;
    const ew = lightGreenFor(0, c, r, tick), ns = lightGreenFor(1, c, r, tick);
    const col = (l: Light) => (l.green ? (l.amber ? "#f6b62c" : "#3dff7a") : "#ff3b2f");
    g.fillStyle = col(ew); g.beginPath(); g.arc(sx, sy - 48 * z, 2 * z, 0, 6.283); g.fill();
    g.fillStyle = col(ns); g.beginPath(); g.arc(sx, sy - 43 * z, 2 * z, 0, 6.283); g.fill();
    // pedestrian heads lower down the pole: green man to cross the road whose traffic is held,
    // flashing red man at the end of the phase, steady red man otherwise (one per road)
    const blink = Math.floor(tick / 20) % 2 === 0;
    const man = (l: Light, x: number) => {
      g.fillStyle = "#0e0b0a"; g.fillRect(x - 2.6 * z, sy - 32 * z, 5.2 * z, 6 * z);
      if (l.flash && !blink) return;
      g.fillStyle = l.walk ? "#3dff7a" : "#ff3b2f"; g.fillRect(x - 1.2 * z, sy - 31 * z, 2.4 * z, 4 * z);
    };
    man(ns, sx - 3.2 * z); man(ew, sx + 3.2 * z);
  }

  /** Character under a screen point (topmost), or -1. */
  /** Police helicopter circling a 3+ star player, with a searchlight that sweeps after dark. */
  private heliA = 0;
  private drawHeli(g: CanvasRenderingContext2D, sim: Simulation, time: number, z: number): void {
    const p = sim.player;
    if (p.wanted < 3) return;
    const px = p.inCar >= 0 ? sim.vehicles[p.inCar].x : p.x, py = p.inCar >= 0 ? sim.vehicles[p.inCar].y : p.y;
    this.heliA = time * 0.45;
    const hx = px + Math.cos(this.heliA) * 5, hy = py + Math.sin(this.heliA) * 5, alt = 9;
    const cam = this.cam, pt = this.pt;
    // searchlight: a soft ellipse on the ground that wobbles around you
    const lx = px + Math.cos(time * 1.3) * 0.8, ly = py + Math.sin(time * 1.7) * 0.8;
    cam.toScreen(lx, ly, 0, pt); const gx = pt.x, gy = pt.y;
    cam.toScreen(hx, hy, alt, pt); const sx = pt.x, sy = pt.y;
    if (sim.daylight < 0.7) {
      g.globalCompositeOperation = "lighter";
      g.fillStyle = "rgba(220,235,255,.08)";
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(gx - 46 * z, gy); g.lineTo(gx + 46 * z, gy); g.closePath(); g.fill();
      const grd = g.createRadialGradient(gx, gy, 0, gx, gy, 52 * z);
      grd.addColorStop(0, "rgba(235,245,255,.35)"); grd.addColorStop(1, "rgba(235,245,255,0)");
      g.fillStyle = grd; g.beginPath(); g.ellipse(gx, gy, 52 * z, 26 * z, 0, 0, 6.283); g.fill();
      g.globalCompositeOperation = "source-over";
    }
    // shadow on the ground
    cam.toScreen(hx, hy, 0, pt);
    g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(pt.x, pt.y, 26 * z, 11 * z, 0, 0, 6.283); g.fill();
    // body
    const dir = Math.cos(this.heliA + Math.PI / 2) > 0 ? 1 : -1, k = z;
    g.save(); g.translate(sx, sy); g.scale(dir, 1);
    g.fillStyle = "#1c2836"; g.beginPath(); g.ellipse(0, 0, 22 * k, 10 * k, 0, 0, 6.283); g.fill();
    g.fillStyle = "#3a5068"; g.beginPath(); g.ellipse(9 * k, -2 * k, 9 * k, 6 * k, 0, 0, 6.283); g.fill();
    g.strokeStyle = "#1c2836"; g.lineWidth = 4 * k; g.beginPath(); g.moveTo(-18 * k, 0); g.lineTo(-44 * k, -5 * k); g.stroke();
    g.fillStyle = "#eee4d3"; g.font = `800 ${Math.max(6, 6 * k)}px monospace`; g.fillText("POLICE", -14 * k, 3 * k);
    g.strokeStyle = "#0e0b0a"; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(-14 * k, 11 * k); g.lineTo(14 * k, 11 * k); g.stroke();
    // rotor blur + tail rotor
    g.strokeStyle = "rgba(14,11,10,.55)"; g.lineWidth = 2 * k; g.beginPath(); g.ellipse(0, -12 * k, 40 * k, 5 * k, 0, 0, 6.283); g.stroke();
    const r = time * 40; g.strokeStyle = "rgba(14,11,10,.8)"; g.beginPath(); g.moveTo(Math.cos(r) * 40 * k, -12 * k + Math.sin(r) * 5 * k); g.lineTo(-Math.cos(r) * 40 * k, -12 * k - Math.sin(r) * 5 * k); g.stroke();
    g.beginPath(); g.arc(-44 * k, -5 * k, 6 * k, 0, 6.283); g.stroke();
    // beacon
    if (Math.floor(time * 3) % 2) { g.fillStyle = "#ff3b2f"; g.beginPath(); g.arc(0, 10 * k, 2.4 * k, 0, 6.283); g.fill(); }
    g.restore();
  }

  private street = new StreetView();
  /** Street-level 2D view: a gritty pixel-art alley, people side-on (see Street2D.ts). */
  private render2D(alpha: number, dt: number, o: RenderOptions): void {
    const sim = this.sim, cam = this.cam;
    const f = sim.chars[cam.follow >= 0 ? cam.follow : sim.playerId] ?? sim.player;
    this.street.draw(this.g, this.dpr, sim, f, cam.viewW, cam.viewH, cam.zoom, dt, this.time, (c, m, s) => this.poseName(c, m, s), alpha, o.reduceMotion);
  }

  private grain: HTMLCanvasElement | null = null; private vig: CanvasGradient | null = null; private vigKey = "";
  /**
   * Ultra finish: soft vignette, a warm/cool colour grade, fine film grain (animated, tiny) and a
   * wet-road sheen when it rains. All cached gradients/patterns, a handful of full-screen fills.
   */
  private cinematic(sim: Simulation): void {
    const g = this.g, W = this.cam.viewW, H = this.cam.viewH;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const key = `${W}x${H}`;
    if (this.vigKey !== key || !this.vig) { this.vig = g.createRadialGradient(W / 2, H * 0.52, Math.min(W, H) * 0.35, W / 2, H * 0.52, Math.max(W, H) * 0.78); this.vig.addColorStop(0, "rgba(0,0,0,0)"); this.vig.addColorStop(1, "rgba(4,3,10,.55)"); this.vigKey = key; }
    g.fillStyle = this.vig; g.fillRect(0, 0, W, H);
    // colour grade: warm highlights by day, cool shadows at night (soft-light so it never crushes the neon)
    g.globalCompositeOperation = "soft-light";
    g.fillStyle = sim.daylight > 0.5 ? "rgba(255,196,120,.10)" : "rgba(70,110,255,.12)"; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
    if (sim.env.raining) { g.fillStyle = "rgba(150,180,220,.045)"; g.fillRect(0, 0, W, H); }
    if (!this.grain) {
      const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, im = x.createImageData(128, 128);
      for (let i = 0; i < 128 * 128; i++) { const v = 118 + Math.random() * 20 | 0; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
      x.putImageData(im, 0, 0); this.grain = c;
    }
    const p = g.createPattern(this.grain, "repeat");
    if (p) { g.save(); g.translate((Math.random() * 128) | 0, (Math.random() * 128) | 0); g.globalCompositeOperation = "overlay"; g.globalAlpha = 0.07; g.fillStyle = p; g.fillRect(-128, -128, W + 256, H + 256); g.restore(); }
  }

  private qualityNow: Quality = 1;
  private in2D = false;
  /** true while the flat 2D street view is showing (audio uses a side-on mix) */
  get street2D(): boolean { return this.in2D; }
  private fadeEl: HTMLCanvasElement | null = null;
  /** Freeze the last frame on top of the canvas and fade it out, so 3D <-> 2D dissolves instead of cutting. */
  private crossfade(): void {
    const host = this.canvas.parentElement;
    if (!host) return;
    if (!this.fadeEl) { this.fadeEl = document.createElement("canvas"); this.fadeEl.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:0"; host.insertBefore(this.fadeEl, this.canvas.nextSibling); }
    const f = this.fadeEl;
    f.width = this.canvas.width; f.height = this.canvas.height;
    f.getContext("2d")!.drawImage(this.canvas, 0, 0);
    f.style.transition = "none"; f.style.opacity = "1";
    requestAnimationFrame(() => { f.style.transition = "opacity .38s ease-out"; f.style.opacity = "0"; });
  }

  /** Animals the player has bought (drawn in the Velvet Zoo). */
  zooAnimals: { kind: import("./Animals").AnimalKind; name: string }[] = [];

  /** Buildings on screen this frame, and how much each is cut away (0..1, eased). */
  private viewB = new Set<number>();
  private viewMapped:MappedBuilding[]=[];
  private lightIndex=new VehicleIndex();
  /** story contacts with a job: a bobbing marker and name above their head */
  markers = new Set<number>();
  private cut = new Map<number, number>();

  /** Is world point (x, y) behind building b (north or west of its footprint)? */
  private isBehind(b: { x0: number; y0: number; x1: number; y1: number }, x: number, y: number): boolean {
    return (y < b.y0 && x < b.x1 + 1) || (x < b.x0 && y < b.y1 + 1);
  }

  /**
   * Depth key for a mover. Per-tile sorting draws a tall building's roof over things standing behind
   * it with a larger x+y; anything behind a nearby building is pulled in front of that building's
   * first tile (keeping relative order among such movers).
   */
  private behind(x: number, y: number, d: number): number {
    const w = this.sim.world;
    if(w.mapped)return mappedMoverDepth(w.mapped,this.viewMapped,x,y,d);
    let out = d;
    for (const id of this.viewB) {
      const b = w.buildings[id];
      const base = b.x0 + b.y0;
      if (d <= base + 0.5 || d > b.x1 + b.y1 + 3 + b.height * 1.7) continue;
      if (!this.isBehind(b, x, y)) continue;
      // only if the roof can actually overlap it on screen
      const sx = x - y;
      if (sx < b.x0 - b.y1 - 2 || sx > b.x1 - b.y0 + 2) continue;
      const k = base + 0.45 * (1 - 1 / (1 + (d - base) * 0.1));
      if (k < out) out = k;
    }
    return out;
  }

  /** Ease each on-screen building towards cut away (it hides the focus) or solid. */
  private updateCutaway(fx: number, fy: number, fsx: number, fsy: number, z: number, dt: number): void {
    const w = this.sim.world, pt = this.pt, cam = this.cam;
    const ease = 1 - Math.exp(-dt * 7);
    for (const id of this.viewB) {
      const b = w.buildings[id];
      let target = 0;
      if (this.isBehind(b, fx, fy)) {
        cam.toScreen(b.x0, b.y1 + 1, 0, pt); const left = pt.x;
        cam.toScreen(b.x1 + 1, b.y0, 0, pt); const right = pt.x;
        cam.toScreen(b.x1 + 1, b.y1 + 1, 0, pt); const bottom = pt.y;
        cam.toScreen(b.x0, b.y0, b.height, pt); const topY = pt.y;
        if (fsx > left - 10 * z && fsx < right + 10 * z && fsy > topY - 10 * z && fsy < bottom) target = 1;
      }
      const cur = this.cut.get(id) ?? 0;
      const next = cur + (target - cur) * ease;
      if (next < 0.005 && target === 0) this.cut.delete(id); else this.cut.set(id, next);
    }
    for (const id of [...this.cut.keys()]) if (!this.viewB.has(id)) this.cut.delete(id);
  }

  /** Street names painted on the tarmac mid-block, aligned with the road in iso. */
  private streetLabels(g: CanvasRenderingContext2D, sim: Simulation, z: number, inView: (sx: number, sy: number, m: number) => boolean): void {
    const w = sim.world, P = w.period, cam = this.cam, pt = this.pt;
    if (!w.streetsX.length || z < 0.55) return;
    const k = (1 / 44) * this.dpr, d = this.dpr;
    g.save();
    g.fillStyle = "rgba(238,228,211,.42)";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `800 16px "Big Shoulders Display", Impact, sans-serif`;
    const n = w.maxLine;
    for (let line = 0; line <= n; line++) for (let blk = 0; blk < n; blk++) {
      const c = line * P + ROAD_W / 2, m = blk * P + ROAD_W + (P - ROAD_W) / 2; // on the centre line, mid-block
      // north-south road (x = c): text runs up-screen along -y
      cam.toScreen(c, m, 0, pt);
      if (inView(pt.x, pt.y, 60)) {
        const name = w.streetsX[line]?.toUpperCase();
        if (name) { g.setTransform(32 * z * k, -16 * z * k, 32 * z * k, 16 * z * k, pt.x * d, pt.y * d); g.fillText(name, 0, 0); }
      }
      // east-west road (y = c): text runs along +x
      cam.toScreen(m, c, 0, pt);
      if (inView(pt.x, pt.y, 60)) {
        const name = w.streetsY[line]?.toUpperCase();
        if (name) { g.setTransform(32 * z * k, 16 * z * k, -32 * z * k, 16 * z * k, pt.x * d, pt.y * d); g.fillText(name, 0, 0); }
      }
    }
    g.restore();
  }

  /** The clickable ad under a screen point (topmost first), if any. */
  pickAd(x: number, y: number): AdBox | null {
    for (let i = AD_BOXES.length - 1; i >= 0; i--) { const b = AD_BOXES[i]; if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return b; }
    return null;
  }

  pickCharacter(sx: number, sy: number): number {
    if(this.perspectiveActive)return this.drivingView.pickCharacter(sx,sy);
    const b = this.pickBoxes;
    let best = -1, bd = Infinity;
    for (let i = 0; i < b.length; i += 5) {
      if (sx >= b[i + 1] && sx <= b[i + 3] && sy >= b[i + 2] && sy <= b[i + 4]) {
        const cx = (b[i + 1] + b[i + 3]) / 2, d = Math.abs(sx - cx) - b[i + 4] * 0.001; // prefer nearer the camera (lower on screen)
        if (d < bd) { bd = d; best = b[i]; }
      }
    }
    return best;
  }

  pickToy(sx: number, sy: number): number {
    let best = -1, bd = 22 * Math.max(0.6, this.cam.zoom);
    for (const t of this.sim.toys) {
      if (t.state === "broken" || t.state === "held") continue;
      const q=this.worldToScreen(t.x,t.y,t.z);
      const d = Math.hypot(q.x - sx, q.y - 4 - sy);
      if (d < bd) { bd = d; best = t.id; }
    }
    return best;
  }
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(" "), out: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? cur + " " + w : w;
    if (g.measureText(test).width > max && cur) { out.push(cur); cur = w; } else cur = test;
  }
  if (cur) out.push(cur);
  return out.slice(0, 4);
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

