import { GameMenu, type Command } from "../ui/GameMenu";
import { GuidePill } from "../ui/GuidePill";
import { EmoteWheel } from "../ui/EmoteWheel";
import { showGoals } from "../ui/GoalsPanel";
import { emote } from "../sim/StreetGoals";
import { toggleFullscreen, fullscreenAvailable } from "../ui/Fullscreen";
import { MIN_SCALE } from "../render/Resolution";
import {vehicleCondition,vehicleInspection} from '../sim/VehicleCondition';
import {resetDrivingTelemetry} from '../sim/DrivingTelemetry';
import {mappedDrivingLimit} from '../sim/MappedTraffic';
import {arcadeDriving,drivingTopSpeed} from '../sim/ArcadeDriving';
import {drivingSetup} from '../sim/DrivingExperience';
import {showMissions} from '../ui/MissionBoard';
import {missionStatus} from '../sim/CityMissions';
import {AddressPanel} from '../ui/AddressPanel';
import {Running} from '../sim/Running';
import {CityLifePanel} from '../ui/CityLifePanel';
import {CityStreamer} from '../world/CityStreamer';
import {challengeStatus} from '../sim/CityChallenges';
import {nudgeStreetProp} from '../sim/StreetProps';
import {RetroPhone} from '../ui/RetroPhone';
import {useSubstance} from '../sim/Substances';
import {farmPlot} from '../sim/FarmPlot';
import {launchRocket} from '../sim/Rockets';
import {WorldMarket} from '../ui/WorldMarket';
import {Marina} from '../ui/Marina';
import {MARKET,deliverySite} from '../sim/Commerce';
import {accessoryControls} from '../ui/Accessories';
import {reactionCatalogue} from '../ui/ReactionCatalogue';
import {weaponMechanism,liveWeaponMechanism} from '../ui/WeaponMechanism';
import {stealWeapon,gainTheft} from "../sim/WeaponTheft";
import {nearestLoosePiece,clearLoosePiece} from "../sim/Litter";
import {equipmentPace} from "../content/combat";
import { Armory } from "../ui/Armory";
import { UNARMED, unarmedMove } from "../content/combat";
import { Welcome } from "../ui/Welcome";
import { UpgradeAmbience } from "../audio/UpgradeAmbience";
import { EventReplay } from "../ui/EventReplay";
import { hasUpgrade } from "../content/upgrades";
import { bodyPace, hasBody } from "../sim/life/body";
import { LifePhone } from "../ui/LifePhone";
import { repairVehicle } from "../sim/VehicleDamage";
import { Activities } from "../ui/Activities";
import { titleOf } from "../sim/Expansion";
import type { Character } from "../entities/types";
import { nearestBin, rummageBin, scrapCount, scrapValue } from "../sim/Litter";
import { LITTER, SACK_CAP } from "../content/litter";
import { Club } from "../ui/Club";
import "../ui/club.css";
import { Luxury } from "../ui/Luxury";
import { TouchControls } from "../ui/Touch";
import "../ui/casino.css";
import "../ui/cage.css";
import "../ui/lobby/lobby.css";
import "../ui/arcade/arcade.css";
import { RoastBattle } from "../ui/minigames/Roast";
import { BurgerShift } from "../ui/minigames/Burger";
import "../ui/minigames/minigames.css";
import { Travel } from "../ui/Travel";
import {WorldCityPanel} from '../ui/WorldCityPanel';
import { HeistUI } from "../ui/Heist";
import "../ui/travel.css";
import { Minimap } from "../ui/Minimap";
import { ROLE_LABEL } from "../content/names";
import { Simulation } from "../sim/Simulation";
import { zooState } from "../mind/Town";
import { SimulationClock } from "../core/clock";
import { Renderer, Quality } from "../render/Renderer";
import { AudioSystem } from "../audio/Audio";
import { appStorage } from "../persistence/storage";
import { SaveSystem, SaveError } from "../persistence/SaveSystem";
import { setGravityScale, gravityScale } from "../physics/PhysicsWorld";
import {substancePhase,impairment} from '../sim/Substances';
import {showHairStudio} from '../ui/HairStudio';
import { Settings, loadSettings, saveSettings } from "../persistence/Settings";
import { newDebugFlags, newLifeSystemFlags } from "../debug/flags";
import { DevPanel } from "../debug/DevPanel";
import { Inspector } from "../ui/Inspector";
import { EventLog } from "../ui/EventLog";
import { DialogueUI } from "../ui/DialogueUI";
import { TerranceUI } from "../ui/Terrance";
import { ModalHost, settingsBody, keysList } from "../ui/Modals";
import { LlmBrain, LlmChoice, LlmKind, choiceFromQuery, llmFromChoice, setLlmPool } from "../ai/llm";
import { brainsBody } from "../ui/BrainsPanel";
import { BRAIN_IDS } from "../persistence/Settings";
import { OPENAI_COMPAT_PRESETS } from "../ai/llm/backends";
import { h, fmtHour } from "../ui/dom";
import { logoImg } from "../ui/logo";
import { moveTo, stop } from "../ai/steps";
import { canPickUp } from "../inventory/Inventory";
import {continueSlot} from '../persistence/ContinueCookie';
import { TOYS, canThrow, isMelee, BLACK_MARKET_SUPPLIES } from "../content/toys";
import { setImpactIntensity } from "../physics/combat";
import { Phys } from "../entities/types";
import { Casino } from "../ui/Casino";
import { Places, Radio } from "../ui/Places";
import { InteriorOverlay } from "../ui/InteriorOverlay";
import { nearestCar, playerInput, seat, unseat } from "../sim/Traffic";
import { cycleDriveMode, DRIVE_MODE_LABELS, supportsManual, setManualTransmission, shiftManual, cycleDriverAssists, ASSIST_LABELS } from "../sim/DrivingExperience";
import { handlingProfile } from "../sim/VehicleHandling";
import { wound,useBandage } from "../sim/Life";
import { commitCrime, fmtCash, exitBuilding, consume } from "../sim/Society";
import { VEHICLES } from "../content/vehicles";
import { MOSAIC } from "../content/mosaicscope";
import { carried, detach, transfer } from "../inventory/Inventory";
import { BUILDINGS } from "../content/buildings";
import { billAbsence, collect } from "../sim/Arrears";
import { Photos } from "../ui/Photos";
import { MOMENTS } from "../content/photos";
import { HeatCue } from "../ui/HeatCue";
import { raiseCue } from "../sim/Pursuit";
import { carDiagram } from "../ui/CarSilhouette";
import { showWealth } from "../ui/WealthPanel";
import { recordInteriorVisit } from "../sim/WorldFun";
import { enterSafeMode } from "./Safeguards";

/** Wires simulation, renderer, input, audio, UI and persistence together and runs the loop. */
export class Game {
  sim: Simulation;
  clock = new SimulationClock({ step: 1 / 60, maxStepsPerFrame: 8 });
  renderer: Renderer;
  audio: AudioSystem;
  store = appStorage;
  saves = new SaveSystem(this.store,true);
  settings: Settings;
  debug = newDebugFlags();
  lifeFlags = newLifeSystemFlags();
  ui: HTMLElement;
  inspector: Inspector; log: EventLog; dialogue: DialogueUI; terrance: TerranceUI; modal = new ModalHost(); dev: DevPanel;
  private selected = -1; private hovered = -1;
  private keys = new Set<string>();
  private mouse = { x: 0, y: 0, down: false, dragging: false, sx: 0, sy: 0, button: 0 };
  private moveTarget: { x: number; y: number } | null = null;
  private pendingTalk = -1;
  private pendingEnter: { building: number; studio: boolean } | null = null;
  // Start phones within a conservative frame budget; desktop starts at medium.
  private quality: Quality = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches ? 0 : 1;
  private dtMin = 16.7; private dtWin = 0; private dtWinMin = 99;
  private fpsAvg = 60; private slowFor = 0; private fastFor = 0;
  private ticksThisSecond = 0; private tickRate = 0; private tickWindow = 0;
  private toastEl: HTMLElement; private hintEl: HTMLElement; private clockEl: HTMLElement; private speedEls: HTMLButtonElement[] = [];
  private soundBtn!: HTMLButtonElement;
  private last = performance.now();
  private raf = 0;
  private reduceMotionOS = false;
  private touches = new Map<number, { x: number; y: number }>();
  photos!: Photos; casino: Casino; places: Places; radio: Radio; interior: InteriorOverlay;
  private hudEl: HTMLElement;
  private combatHelpButton:HTMLButtonElement|null=null;
  private areaEl: HTMLElement = h("div.areaname", { "aria-live": "polite" }); private lastArea = ""; private bustedEl: HTMLElement; private lastBusted = -1; private heat!: HeatCue;
  private gestured = false;
  private pinchDist = 0; private pinching = false; private pinchStart = 0;
  private settleFrom = performance.now(); private sharpAt = -1e9; private sharpWait = 2.5;

  private aimPoint: { x: number; y: number; id: number } | null = null;
  private crosshair = h('div.world-crosshair.hidden', { 'aria-hidden': 'true' });
  private aimTools = h('div.aim-tools.hidden');
  private returnButton = h('button.btn.return-player.hidden', { text: 'Return to player · C', onclick: () => this.returnToPlayer() });
  private rootEl: HTMLElement;
  constructor(private canvas: HTMLCanvasElement, root: HTMLElement) {
    canvas.tabIndex=0;
    this.rootEl = root;
    this.settings = loadSettings(this.store);
    this.sim = new Simulation({ cityMap:'christchurch',trafficCars:750,pathsPerTick:2,backgroundCount: Math.min(this.settings.density * 4, 900) }, {}, this.lifeFlags);
    this.renderer = new Renderer(canvas, this.sim);
    if(this.settings.streetZoom!==undefined){this.renderer.cam.setZoom(this.settings.streetZoom);this.renderer.cam.zoom=this.settings.streetZoom;}
    void this.cityPanel.refresh(true);
    this.audio = new AudioSystem(() => this.renderer.cam);
    this.audio.attach(this.sim);
    this.ui = root;
    const S = () => this.sim;
    this.inspector = new Inspector(S, { talk: (id) => this.talkTo(id), follow: (id) => { this.renderer.cam.follow = id; }, select: (id) => this.select(id) });
    this.log = new EventLog(S, (x, y) => { this.renderer.cam.follow = -1; this.renderer.cam.lookAt(x, y); });
    this.dialogue = new DialogueUI(S);
    this.terrance = new TerranceUI(S);
    this.terrance.onSpeak = (t) => this.audio?.speak(t);
    this.dev = new DevPanel(S, this.renderer, this.debug, this.lifeFlags, {
      selected:()=>this.selected,setSpeed:n=>this.setSpeed(n),step:()=>{this.setSpeed(0);this.sim.step();this.clock.tick=this.sim.tick;},setQuality:q=>{if(['auto','low','medium','high','ultra','ultra-ultra'].includes(q)){this.settings.quality=q as typeof this.settings.quality;this.applySettings();this.persistSettings();}},
      quality: () => this.settings.quality === "ultra-ultra" ? "ultra-ultra" : (this.settings.quality === "auto" ? "auto→" : "") + ["low", "medium", "high", "ultra"][this.quality], speed: () => (this.clock.paused ? 0 : this.clock.speed),
      fps: () => this.fpsAvg, tickRate: () => this.tickRate, reset: (seed) => this.reset(seed), toast: (t) => this.toast(t),
      teleport: () => { const p = this.renderer.screenToWorld(this.mouse.x, this.mouse.y); const w = this.sim.world.nearestWalkable(p.x, p.y); this.sim.player.x = w.x; this.sim.player.y = w.y; },
    });
    // debug console: type mosaics.help() in the browser console
    (window as unknown as { mosaics: object }).mosaics = {
      help: () => "mosaics.gravity(v) sets toy gravity (0.1 to 2); mosaics.toast(text) shows a toast; mosaics.saveSlots() lists slots; mosaics.colourBlind(true|false) switches the palette; mosaics.toys() lists toy states; mosaics.people() counts people near you; mosaics.save('1') saves to a slot; mosaics.toyCount(), saveList(), clearSlot(slot), colourBlindState(), restart(), gravityToast(), helpers() lists all helpers",
      gravity: (v: number) => { setGravityScale(v); return `gravity ${gravityScale}`; },
      toast: (text: string) => this.toast(text),
      saveSlots: () => ["1", "2", "3"].map((s) => ({ slot: s, info: this.saves.info(s) })),
      repairToys: () => { let n = 0; for (const t of this.sim.toys) if (this.sim.physics.repairToy(t)) n++; return `repaired ${n} toy(s)`; },
      toys: () => this.sim.toys.map((t) => ({ def: t.def, state: t.state, durability: Math.round(t.durability), max: t.maxDurability })),
      people: () => ({ total: this.sim.chars.length, nearby: this.sim.chars.filter((c) => c !== this.sim.player && Math.hypot(c.x - this.sim.player.x, c.y - this.sim.player.y) < 12).length }),
      save: (slot: string) => { const r = this.saves.save(this.sim, slot); return r.ok ? `saved to slot ${slot} (${Math.round(r.bytes / 1024)} KB)` : `couldn't save: ${r.error}`; },
      toyCount: () => ({ total: this.sim.toys.length, broken: this.sim.toys.filter((t) => t.state === "broken").length }),
      saveList: () => ["1", "2", "3"].map((slot) => { const i = this.saves.info(slot); return { slot, when: i ? i.savedAt : "empty" }; }),
      clearSlot: (slot: string) => { this.saves.remove(slot); return `cleared slot ${slot}`; },
      colourBlindState: () => document.documentElement.classList.contains("cb") ? "on" : "off",
      restart: () => { this.reset(Math.floor(Math.random() * 1e9)); return "world restarted"; },
      gravityToast: () => { this.toast(`gravity ${gravityScale}`); return `gravity ${gravityScale}`; },
      helpers: () => ["help", "gravity", "toast", "saveSlots", "toys", "people", "save", "colourBlind", "repairToys", "toyCount", "saveList", "clearSlot", "colourBlindState", "restart", "gravityToast", "helpers"],
      colourBlind: (on: boolean) => { try { localStorage.setItem("ms-colourblind", on ? "1" : "0"); } catch { /* storage blocked */ } document.documentElement.classList.toggle("cb", on); return `colour-blind ${on ? "on" : "off"}`; },
    };
    try { if (localStorage.getItem("ms-colourblind") === "1") document.documentElement.classList.add("cb"); } catch { /* storage blocked: default palette */ }
    this.toastEl = h("div.toasts", { "aria-live": "polite" });
    this.hintEl = h("div.hint");
    this.clockEl = h("span.clock");
    this.casino = new Casino({
      socialState:()=>this.sim.cityPlay.casino,tick:()=>this.sim.tick,guestDrink:id=>{const c=this.sim.chars[id];if(!c||c.id%6===0||c.substances?.crisis)return "They decline politely. No charge.";if(this.sim.player.cash<12)return "Not enough cash.";if(!useSubstance(this.sim,c,"alcohol"))return "They have had enough for now.";this.sim.player.cash-=12;const rel=this.sim.relate(c,this.sim.playerId);rel.aff=Math.min(1,rel.aff+.05);return "A drink is served to "+c.name+". They thank you.";},
      getCash: () => this.sim.player.cash, setCash: (v) => { this.sim.player.cash = Math.round(v * 100) / 100; },
      onEvent: (t, big) => { this.toast(t, big ? "acid" : ""); if (big) this.sim.emit({ type: "casino", x: this.sim.player.x, y: this.sim.player.y, actors: [this.sim.playerId], data: { amount: 0, game: "player" }, summary: t }); },
      buyDrink:kind=>this.venueDrink(kind),dealer:()=>this.venueDealer(),canConfront:()=>this.canConfrontDealer(),confront:()=>this.confrontDealer(),
      strategy: () => hasUpgrade(this.sim.life.upgrades, "strategy"),
      people: () => this.sim.chars,
      patrons: () => this.sim.chars.filter((c) => c.inside >= 0 && this.sim.world.buildings[c.inside]?.kind === "casino").length + 3,
    }, () => { this.clock.paused = this.pausedBefore; });
    this.activities.onVisitFarm=()=>{const plot=farmPlot(this.sim.world);if(!plot){this.toast('No clear farm plot on this map');return;}this.returnToPlayer(false);this.moveTarget={...plot.gate};this.renderer.cam.lookAt(plot.gate.x,plot.gate.y,true);this.toast('Your farm gate · walk or tap to explore');};
    this.activities.onMissions=()=>this.openMissions();
    this.activities.onCityLife=()=>this.cityLifePanel.show();
    this.dialogue.onCityLife=id=>this.cityLifePanel.showForResident(id);
    this.rootEl.append(this.cityLifePanel.route);
    this.activities.onFun=kind=>{if(kind==="roast")this.roast.start();else this.burger.start();};
    this.casino.onMoreGames = () => this.activities.show("Betting");
    this.places = new Places(() => this.sim, (t, b, cls) => this.modal.show(t, b, cls), () => this.modal.close(), (t, k) => this.toast(t, k));
    this.interior = new InteriorOverlay({
      sim: () => this.sim, toast: (t, k) => this.toast(t, k), launch: (what, b) => {if(what==='casino'){this.pausedBefore=this.clock.paused;this.casino.show();}else if(what==='travel')this.travel.show();else if(what==='club-strip'||what==='club-velvet')this.club.show(what==='club-strip'?'strip':'velvet');else if(what==='diner-shift')this.burger.start();else if(what==='armory')this.armory.show();else this.places.launch(what, b);}, modalOpen: () => this.modal.open||this.casino.open||this.travel.open||this.club.open,
      keys: () => ({ up: this.settings.keys.up, down: this.settings.keys.down, left: this.settings.keys.left, right: this.settings.keys.right, use: this.settings.keys.pickup }),
    });
    this.places.openInterior = (b) => {this.modal.close();this.closeTransientMenus();this.interior.show(b);};
    this.photos = new Photos({
      authors:()=>this.sim.chars.filter(c=>c.tier==="principal"||c.id===this.sim.playerId).map(c=>({id:c.id,name:c.name})),
      unlocked: id => hasUpgrade(this.sim.life.upgrades, id),
      world: () => this.renderer.canvas, interior: () => (this.interior.open ? this.interior.canvas : null),
      show: (t, b, cls) => this.modal.show(t, b, cls), close: () => this.modal.close(), toast: (t, k) => this.toast(t, k),
      where: () => { const p = this.sim.player; return this.sim.world.streetName(p.x, p.y) || ""; }, simRep: () => this.sim.player.reputation,
      subjects: () => { // the Mosaics on screen, nearest the middle of the frame first
        const cv = this.renderer.canvas, w = cv.clientWidth || window.innerWidth, hh = cv.clientHeight || window.innerHeight, pt = { x: 0, y: 0 };
        const seen: { c: Character; d: number }[] = [];
        for (const c of this.sim.chars) {
          if (c.tier !== "principal" || c === this.sim.player) continue;
          Object.assign(pt,this.renderer.worldToScreen(c.x,c.y,c.z));
          if (pt.x < 0 || pt.y < 0 || pt.x > w || pt.y > hh) continue;
          seen.push({ c, d: Math.hypot(pt.x - w / 2, pt.y - hh / 2) });
        }
        return seen.sort((a, b) => a.d - b.d).map(({ c }) => ({ id: c.id, name: c.name, nickname: c.nickname, bio: c.bio, catchphrase: c.catchphrase, likes: c.likes, style: c.style }));
      },
    }, this.store);
    this.places.photos = this.photos;
    this.dialogue.onTrade = (id) => this.places.trade(this.sim.chars[id]);
    this.radio = new Radio(MOSAIC.soundcloud);
    this.hudEl = h("div.hud", { "aria-live": "polite" });
    this.bustedEl = h("div.busted.hidden", { role: "alert" });
    this.heat = new HeatCue({ reduceMotion: () => this.reduceMotionOS || !!this.settings.gentle, setSlow: (on) => { if (on && this.clock.speed === 1) this.clock.speed = 0.3; else if (!on && this.clock.speed === 0.3) this.clock.speed = 1; }, project: (x, y, h = 0) => this.renderer.worldToScreen(x, y, h) });
    this.heat.mountOverlay(this.canvas);
    root.append(this.club.el, this.luxury.el, this.touch.el, this.roast.el, this.burger.el, this.travel.el, this.marina.el, this.minimap.el, this.minimap.big, this.focusEl, this.phone.el, this.buildBar(), this.hudEl, this.areaEl, this.inspector.el, this.log.el, this.dialogue.el, this.terrance.el, this.dev.el, this.hintEl, this.toastEl, this.radio.el, this.buildTouch(), this.interior.el, this.modal.el, this.casino.el, this.bustedEl, this.heat.el);
    // browsers only allow sound after a gesture: the first click/key starts the playlist
    const firstGesture = () => { if (this.gestured) return; this.gestured = true; if (this.settings.sound) this.audio.setEnabled(true); }; // the radio only plays when you press ▶
    window.addEventListener("pointerdown", firstGesture, { once: false, capture: true });
    window.addEventListener("keydown", firstGesture, { capture: true });
    this.modal.beforeOpen = () => this.preparePanel('modal');
    this.dev.beforeOpen = () => this.preparePanel('dev');
    this.casino.beforeOpen = () => this.preparePanel('casino');
    this.club.beforeOpen = () => this.preparePanel('club');
    this.luxury.beforeOpen = () => this.preparePanel('luxury');
    this.dialogue.onStory = id => { void this.openSaltStory(id); };
    this.aimTools.append(h('span', { text: 'Tap / click to aim' }), h('button.btn', { text: 'Fire · F / Space', onpointerdown: (e: PointerEvent) => { e.preventDefault(); this.touchFire = true; this.act('throw'); }, onclick: (e: MouseEvent) => { if (e.detail === 0) this.act('throw'); } }), h('button.btn', { text: 'Clear aim', onclick: () => { this.aimPoint = null; } }));
    window.addEventListener('pointerup', () => { this.touchFire = false; });
    window.addEventListener('pointercancel', () => { this.touchFire = false; });
    root.append(this.crosshair, this.aimTools, this.returnButton);
    this.applySettings();
    this.connectLlm();
    this.bindInput();
    this.bindSim();
    this.bindStats();
    // phones: stop the browser's own pinch/double-tap page zoom from fighting the game's camera
    for (const ev of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(ev, (e) => e.preventDefault());
    // iOS Safari ignores user-scalable=no: stop double-tap zoom, pinch-zoom of the page and long-press selection ourselves
    let lastTouchEnd = 0;
    document.addEventListener("touchend", (e) => { const n = Date.now(); if (n - lastTouchEnd < 350 && (e.target as HTMLElement | null)?.closest?.("input,textarea,button,.tc") == null) e.preventDefault(); lastTouchEnd = n; }, { passive: false });
    // block iPhone's page-scroll on every drag (one finger too), so the stick is not cancelled mid-drag; panels that scroll keep working
    document.addEventListener("touchmove", (e) => {
      if(e.touches.length>1){e.preventDefault();return;}
      let el = e.target as HTMLElement | null;
      while (el && el !== document.body) {
        const cs = getComputedStyle(el);
        if ((cs.overflowY === "auto" || cs.overflowY === "scroll") && el.scrollHeight > el.clientHeight + 1) return;
        el = el.parentElement;
      }
      e.preventDefault();
    }, { passive: false });
    document.addEventListener("selectstart", (e) => { if (!(e.target as HTMLElement | null)?.closest?.("input,textarea")) e.preventDefault(); });
    addEventListener("error", (e) => this.fault("window", e.error ?? e.message));
    addEventListener("unhandledrejection", (e) => this.fault("promise", e.reason));
    this.loadEmpire();
    this.applyAbsence();
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    this.reduceMotionOS = !!mq?.matches;
    mq?.addEventListener?.("change", (e) => { this.reduceMotionOS = e.matches; });
    window.addEventListener("resize", () => this.renderer.resize(this.quality));
    canvas.addEventListener("contextlost", (e) => { e.preventDefault(); cancelAnimationFrame(this.raf); });
    canvas.addEventListener("contextrestored", () => { this.renderer.terrain.invalidateAll(); this.loop(); });
    let hiddenWasPaused = false, visibilityPaused = false;
    document.addEventListener("visibilitychange", () => {
      this.last = performance.now(); this.keys.clear();
      if (document.hidden && this.settings.autoPause) { hiddenWasPaused = this.clock.paused; this.clock.paused = true; visibilityPaused = true; }
      else if (!document.hidden && visibilityPaused) { this.clock.paused = hiddenWasPaused; visibilityPaused = false; }
    });
    this.welcome=new Welcome({
      player:()=>this.sim.player,
      latest:()=>this.latestSave(),
      continue:slot=>{try{this.swapSim(this.saves.load(slot,this.lifeFlags));this.starting=false;this.clock.paused=false;this.lastAutoSave=performance.now();return null;}catch{return "That save could not be loaded. Your other slots are still available.";}},
      create:(name,look)=>{this.reset(Math.floor(Math.random()*1e9));this.sim.player.name=name;this.sim.player.look=look;this.starting=false;this.clock.paused=false;this.autoSave();return null;},
    });
    this.rootEl.append(this.welcome.el);this.clock.paused=true;this.welcome.show();
    window.addEventListener("pagehide",()=>this.autoSave());
    document.addEventListener("visibilitychange",()=>{if(document.hidden)this.autoSave();});
  }

  private starting=true;
  private welcome!:Welcome;
  private lastAutoSave=0;
  private latestSave(){
    const slot=continueSlot(),info=slot&&['resume','quick','1','2','3'].includes(slot)?this.saves.info(slot):null;
    if(slot&&info&&Number.isFinite(Date.parse(info.savedAt)))return {slot,...info};
    return ["resume","quick","1","2","3"].map(slot=>{const info=this.saves.info(slot);return info&&Number.isFinite(Date.parse(info.savedAt))?{slot,...info}:null;}).filter((v):v is NonNullable<typeof v>=>!!v).sort((a,b)=>Date.parse(b.savedAt)-Date.parse(a.savedAt))[0]??null;
  }
  private autoSave(){
    if(this.starting||this.casino.open)return;
    this.lastAutoSave=performance.now();const result=this.saves.save(this.sim,"resume","Your continuing story");
    if(result.ok){try{document.cookie=`mosaics_continue=resume; Path=/world/; Max-Age=31536000; SameSite=Lax${location.protocol==="https:"?"; Secure":""}`;}catch{/* Browser save still works when cookies are blocked. */}}
    else this.toast(result.error||"Automatic save could not be written. Export from Save.");
  }
  get reduceMotion(): boolean { return this.settings.reducedMotion ?? this.reduceMotionOS; }

  start(): void { this.renderer.resize(this.quality); this.loop(); }

  // ------------------------------------------------------------------ main loop
  /** Run one part of the frame; a failure is counted and survived, never fatal. */
  private guard(name: string, fn: () => void): void {
    try { fn(); } catch (e) { this.fault(name, e); }
  }
  private faults: number[] = []; private faultEl: HTMLElement | null = null;
  private fault(name: string, e: unknown): void {
    const now = performance.now();
    console.error(`[mosaics:${name}]`, e);
    this.faults.push(now); this.faults = this.faults.filter((t) => now - t < 5000);
    // drawing keeps failing: drop to the light version of the same game rather than a dead or dark screen
    if (name === "render" && !this.renderer.safeMode && this.faults.filter((t) => now - t < 3000).length >= 3) { this.faults = []; enterSafeMode(this, "Drawing hit a snag, so the game switched to light mode (flat city view, lowest detail). Your progress is safe."); return; }
    if (this.faults.length >= 8 && !this.faultEl) {
      // something keeps failing: stop the clock and let the player choose, instead of a dead screen
      this.setSpeed(0);
      this.faultEl = h("div.fault", { role: "alertdialog", "aria-label": "Something glitched" }, [
        h("h2", { text: "Something glitched" }), h("p", { text: "The city hit a snag. Your cash and progress are safe in this tab." }),
        h("div.row", null, [
          h("button.btn.acid", { onclick: () => { this.faultEl?.remove(); this.faultEl = null; this.faults = []; this.setSpeed(1); }, text: "Keep going" }),
          h("button.btn", { onclick: () => location.reload(), text: "Reload" }),
        ]),
      ]);
      this.rootEl.append(this.faultEl);
    }
  }

  private loop = (): void => {
    this.raf = requestAnimationFrame(this.loop);
    this.guard("frame", () => this.frame());
  };

  private frame(): void {
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    this.pollGamepad();
    const movementKeys = this.settings.keys;
    if (!this.modal.open && !this.dev.visible && [movementKeys.up, movementKeys.down, movementKeys.left, movementKeys.right, "arrowup", "arrowdown", "arrowleft", "arrowright"].some(k => this.keys.has(k))) {
      const p = this.sim.player;
      if (!this.interior.open && p.inside >= 0 && this.sim.world.buildings[p.inside]?.kind === 'hospital' && p.jailUntil <= this.sim.tick && p.arrestedBy < 0) exitBuilding(this.sim, p);
      this.returnToPlayer(false); if (this.clock.paused) this.setSpeed(1);
    }
    if(!this.phone.open&&!this.modal.open&&!this.casino.open&&!this.dev.visible&&!this.travel.open&&!this.club.open&&!this.luxury.open&&!this.interior.open&&(this.keys.has(this.settings.keys.throw)||this.keys.has(this.settings.keys.swing)||this.mouse.down&&this.mouse.button===2||this.touchFire)){const p=this.sim.player;if(p.hand>=0&&TOYS[this.sim.toys[p.hand].def]?.weapon?.mode==='auto')this.act('throw');}
    const steps = this.clock.advance(dt,Math.max(2,Math.ceil(this.clock.speed)));
    for (let i = 0; i < steps; i++) this.guard("sim", () => { this.controlPlayer(); this.sim.step(); });
    this.ticksThisSecond += steps; this.tickWindow += dt;
    if (this.tickWindow >= 1) { this.tickRate = this.ticksThisSecond / this.tickWindow; this.ticksThisSecond = 0; this.tickWindow = 0; }
    this.hovered = this.mouse.dragging ? -1 : this.renderer.pickCharacter(this.mouse.x, this.mouse.y);
    const ad = this.hovered < 0 && !this.mouse.dragging ? this.renderer.pickAd(this.mouse.x, this.mouse.y) : null;
    this.canvas.style.cursor = ad || this.hovered >= 0 ? "pointer" : "";
    this.canvas.title = ad ? `${ad.label} (opens in a new tab)` : "";
    if (!this.interior.open&&!this.travel.open&&!this.club.open&&!this.casino.open&&(!this.modal.open||this.modal.el.classList.contains("touch-tut"))) this.guard("render", () => { this.renderer.render(this.clock.paused ? 1 : this.clock.alpha, dt, { selected: this.selected, hovered: this.hovered, debug: this.debug, reduceMotion: this.reduceMotion, quality: this.quality, showNames: this.settings.showNames,quietInterface:this.dialogue.open||this.modal.open||this.casino.open||this.dev.visible }); this.renderer.overlay(this.reduceMotion); });
    this.updateAimUI();
    this.guard("audio", () => {
      const f = this.interior.footing;
      this.audio.scene = { interior: this.interior.building?.kind ?? null, moving: f.moving, running: f.running, in2D: this.renderer.street2D };
      this.audio.update(this.sim, this.interior.kind);
      const intoxication=impairment(this.sim.player);this.canvas.style.filter = intoxication>.1?`saturate(${1+intoxication*.25}) contrast(${1-intoxication*.12}) sepia(${intoxication*.12})`:this.audio.dream > 0.01 && !this.reduceMotion ? `hue-rotate(${(this.audio.dream * 28).toFixed(1)}deg) saturate(${(1 + this.audio.dream * 0.12).toFixed(2)})` : "";
    });
    this.fpsAvg = this.fpsAvg * 0.95 + (1 / Math.max(dt, 0.001)) * 0.05;
    this.adaptQuality(dt);
    this.guard("dev", () => this.dev.update(dt));
    this.guard("ui", () => this.uiTick(now));
    this.guard("heat", () => this.heat.frame(this.sim, now, !this.starting && !this.interior.open && !this.casino.open && !this.travel.open));
  }

  private upgradeAmbience = new UpgradeAmbience();
  private lastUi = 0; private lastGuide = 0; private movedAt = 0;
  private pausedBefore = false;

  private showDriveData=false;
  private cameraButton?:HTMLButtonElement;
  private updateHud(): void {
    const sim = this.sim, p = sim.player;
    const stars = "★".repeat(p.wanted) + "☆".repeat(5 - p.wanted);
    const bar = (label: string, v: number, col: string) => [h("span", { text: label }), h("div.gauge", null, [h("i", { style: { width: Math.round(v * 100) + "%", background: col } })])];
    const kids: HTMLElement[] = [h("div.cash", { text: fmtCash(p.cash) }), h("div.stars" + (p.wanted ? ".flash" : "") + (sim.pursuit.phase === "search" ? ".searching" : ""), { "aria-label": `Wanted level ${p.wanted}` }, [h("b", { text: stars.slice(0, p.wanted) }), stars.slice(p.wanted)]),
      ...(p.wanted > 0 && sim.pursuit.tactic ? [h("div.heat-line", null, [h("span", { text: sim.pursuit.tactic }), ...(sim.pursuit.phase === "search" ? [h("div.gauge.heat-gauge", null, [h("i", { style: { width: Math.round(Math.max(0, sim.pursuit.searchUntil - sim.tick) / sim.pursuit.searchTotal * 100) + "%" } })]), h("small", { text: Math.hypot(p.x - sim.pursuit.seenX, p.y - sim.pursuit.seenY) > sim.pursuit.radius ? "Out of the zone · stay hidden" : "Leave the red zone" })] : [])])] : []),
      h("div.bars", null, [...bar("health", p.blood * p.emo.composure ** 0.3, p.bleed > 0 ? "#c56d64" : "#b2b49a"), ...bar("hunger", p.hunger, "#bea56e"), ...bar("energy", p.needs.energy, "#8b9fa7"), ...bar("mood", (p.emo.mood + 1) / 2, "#a29aac")])];
    if (titleOf(sim.expansion)) kids.push(h("div.car", { text: titleOf(sim.expansion) + " · " + (sim.expansion.graduated[sim.expansion.graduated.length - 1] ?? "") }));
    if (p.inCar >= 0) {
      const v=sim.vehicles[p.inCar],speed=Math.hypot(v.vx??Math.cos(v.heading)*v.speed,v.vy??Math.sin(v.heading)*v.speed),pt=v.powertrain;
      kids.push(h("div.car",null,[h("div.drive-speed",null,[h("b",{text:String(Math.round(speed*7.2))})," km/h"]),h("div.drive-name",{text:VEHICLES[v.cls].name}),
        h("div.drive-meta",{text:`${handlingProfile(v.cls).drive.toUpperCase()} · ${pt?(pt.gear<0?'R':(v.manualTransmission?'M':'D')+pt.gear)+' · '+Math.round(pt.rpm)+' rpm':'Automatic'}`}),
        ...(v.manualTransmission?[h("button.btn.drive-gear",{type:"button",text:"− Gear","aria-label":"Shift down",onclick:()=>{this.shiftDriver(v,-1);}}),h("button.btn.drive-gear",{type:"button",text:"+ Gear","aria-label":"Shift up",onclick:()=>{this.shiftDriver(v,1);}})]:[]),
        ...(v.parkingBrake?[h("button.btn",{type:"button",text:"Parking brake ON · release","aria-label":"Release parking brake",onclick:()=>{v.parkingBrake=false;this.updateHud();}})]:[]),
        this.conditionButton(v),
        h("div.drive-alert",{text:v.water?.locked?"ENGINE HYDROLOCKED · exit and recover":v.components?.wheels.some(w=>!w.missing&&(w.attachment??1)<.65)?"WHEEL HANGING · stop and repair":v.components?.wheels.some(w=>w.missing)?"WHEEL MISSING · stop and repair":(v.components?.structure?.temperature??0)>.6?"ENGINE OVERHEATING · pull over":(v.components?.structure?.brakeHeat??0)>.8?"BRAKES HOT · allow cooling":(v.components?.structure?.oil??1)<.25?"LOW OIL · service needed":(v.components?.structure?.coolant??1)<.25?"LOW COOLANT · service needed":(v.flatLeft||v.flatRight?"FLAT TYRE":"")+((v.heat??0)>.5?" · ENGINE HOT: pull over":"")})
      ]));
    }
    this.cameraButton??=h('button.btn.camera-toggle',{type:'button','aria-label':'Toggle driving camera',onclick:()=>this.toggleCamera()}) as HTMLButtonElement;this.cameraButton.textContent=this.renderer.drivingViewEnabled?'Camera: third person':'Camera: city view';kids.push(this.cameraButton);
    if(sim.pendingAmbulance.has(p.id))kids.push(h('div.car.medical-status',{text:p.phys===Phys.DOWN?'Ambulance on the way · stay still for treatment':'Ambulance on the way · move clear of traffic'}));
    if(p.substances)kids.push(h('div.car',{text:substancePhase(p,sim.tick)}));
    if (p.bleed > 0) kids.push(h("div.car", { text: "You're bleeding. B to bandage." }));
    if(p.hand>=0){const d=sim.toys[p.hand].def,w=TOYS[d].weapon;if(w?.gun){const base=d==='golden_pistol'?'pistol':d,load=p.combat?.load??'standard',key=load==='standard'?base:base+':'+load;kids.push(h('div.combat-status',{text:`${TOYS[d].name} · ${p.combat?.ammo[key]??'∞'} rounds · ${w.mode??'semi'}`}));}}
    this.combatHelpButton??=h("button.btn.combat-help",{text:"Fight / gun controls",onclick:()=>this.openCombatControls()}) as HTMLButtonElement;kids.push(this.combatHelpButton);
    const mission=missionStatus(sim);if(mission)kids.push(h("div.car.obj",{text:mission}));const challenge=challengeStatus(sim);if(challenge)kids.push(h("div.car.obj",{text:challenge}));const obj = this.objective(); if (obj) kids.push(h("div.car.obj", { text: obj }));
    const hudScroll=this.hudEl.scrollTop,keep=new Set(kids);for(const child of [...this.hudEl.children])if(!keep.has(child as HTMLElement))child.remove();for(let i=0;i<kids.length;i++)if(this.hudEl.children[i]!==kids[i])this.hudEl.insertBefore(kids[i],this.hudEl.children[i]??null);this.hudEl.scrollTop=hudScroll;
    this.hudEl.classList.toggle("beside-log", !this.log.el.classList.contains("hidden"));
    if (sim.bustedAt !== this.lastBusted && sim.bustedAt >= 0) {
      this.lastBusted = sim.bustedAt;
      raiseCue(sim, "busted", "Busted", `Fined ${fmtCash(sim.bustedFine)} · weapons confiscated`);
    }
  }

  private cityStreamer=new CityStreamer();
  private uiTick(now: number): void {
    this.cityStreamer.update(this.sim,now,this.renderer.perspectiveActive);
    if(this.starting)return;
    if(now-this.lastAutoSave>30000)this.autoSave();void this.cityPanel.refresh();
    const miniGameOpen=!this.roast.el.classList.contains("hidden")||!this.burger.el.classList.contains("hidden");
    if(miniGameOpen)return;
    this.elevationCredit.hidden=!(this.sim.world.mapped?.elevation?.size);
    const aerial=this.renderer.aerialStatus;this.aerialCredit.hidden=!aerial.loaded||this.sim.world.mapped?.visibility.aerialRoofs===false;this.aerialCredit.textContent='Aerial: '+(aerial.owners.join(', ')||'Canterbury Maps')+' · CC BY 4.0';this.aerialCredit.title=aerial.surveys.join('; ')+' · Reprojected and clipped to mapped roofs. Facades estimated.';
    this.tickFocus(now);
    this.rootEl.classList.toggle("panel-open", this.modal.open || this.casino.open || this.club.open || this.luxury.open);
    this.touch.update();this.cityLifePanel.update();
    if (now - this.clubTickAt > 1000) { const earned = this.club.tick(Math.min(5, (now - (this.clubTickAt || now)) / 1000)); this.clubTickAt = now; if (earned > 0) this.sim.player.cash += earned; }
    this.renderer.zooAnimals = this.luxury.empire.animals; zooState.animals = this.luxury.empire.animals.length;
    this.rootEl.classList.toggle('conversation-open',this.dialogue.open);
    this.rootEl.classList.toggle('activity-open',this.modal.open||this.casino.open);
    if(this.keys.has("escape"))this.remoteLauncher=null;
    this.touch.el.classList.toggle("hidden", !!this.rootEl.querySelector(".bar.open") || this.phone.open || this.casino.open || this.interior.open || (this.modal.open && !this.modal.el.classList.contains("touch-tut")) || this.dialogue.open || this.terrance.open || this.travel.open || this.marina.open || this.minimap.bigOpen || this.luxury.open || this.club.open);
    this.tickStory(now);
    this.minimap.update(now);
    { const p = this.sim.player, v = p.inCar >= 0 ? this.sim.vehicles[p.inCar] : null, busy = Math.hypot(v ? v.vx ?? v.speed : p.vx, v ? v.vy ?? 0 : p.vy) > .6; if (busy) this.movedAt = now; this.rootEl.classList.toggle("moving", this.settings.hudFade && now - this.movedAt < 900 && !this.clock.paused); }
    if (now - this.lastGuide > 80) { this.lastGuide = now; this.guide.update(); }
    if (now - this.lastUi < 250) return;

    this.lastUi = now;
    this.upgradeAmbience.update(this.gestured && this.settings.sound && this.settings.sfx && this.sim.env.raining && hasUpgrade(this.sim.life.upgrades, "rainsound"), this.settings.volume * this.settings.sfxVolume);
    const sim = this.sim;
    const wx = { clear: "clear", cloudy: "cloudy", rain: "rain", storm: "storm" }[sim.env.weather];
    const pl = sim.player, area = sim.world.areaAt(pl.x, pl.y);
    const where = [sim.world.streetName(pl.x, pl.y), area && area.kind !== "street" ? area.name : ""].filter(Boolean).join(" · ");
    this.clockEl.replaceChildren(h("b", { text: fmtHour(sim.hour) }), h("span.wx", { text: ` · ${wx}${sim.env.power ? "" : " · power out"}${sim.env.party ? " · party on" : ""} · ${where}${sim.world.mapped?.streaming?.loading ? " · loading streets…" : sim.world.mapped?.streaming?.error ? " · map offline" : ""}` }));
    // GTA-style district title when you walk into a new place
    const areaName = area && area.kind !== "street" ? area.name : "";
    if (areaName && areaName !== this.lastArea) {
      this.areaEl.textContent = areaName;
      this.areaEl.classList.remove("show"); void this.areaEl.offsetWidth; this.areaEl.classList.add("show");
    }
    if (areaName) this.lastArea = areaName;
    this.inspector.update();
    this.log.update();
    this.dialogue.check(); this.terrance.check();
    this.updateHint();
    this.updateHud();
    this.speedEls.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.speed === (this.clock.paused ? "0" : String(this.clock.speed)))));
    // toasts for notable events near the player
    for (const t of sim.toasts.splice(0)) this.toast(t.text, t.kind);
    // zone splash: name the district when the player walks into a different area
    const here = sim.world.areaAt(sim.player.x, sim.player.y);
    if (here && here.id !== this.zoneId) { this.zoneId = here.id; this.toast(here.name, "zone"); }
  }
  /** id of the district the player was last in (-1 before the first frame), for the zone splash */
  private zoneId = -1;

  private adaptQuality(dt: number): void {
    this.sim.detailBudget=[8,16,24,40][this.quality];
    if (this.settings.quality !== "auto") return;
    const ms = dt * 1000;
    // learn the screen's refresh interval (the shortest frames we see) so a 144 Hz or 120 Hz display is held near its own rate, and a 60 Hz one is not over-trimmed
    this.dtWin += dt; this.dtWinMin = Math.min(this.dtWinMin, ms); if (this.dtWin > 3) { this.dtMin = Math.min(20, Math.max(5, this.dtWinMin)); this.dtWin = 0; this.dtWinMin = 99; }
    this.sim.detailBudget=[8,16,24,40][this.quality];
    // hold 45fps: the flora governor trims wild greenery first (from ~49fps); sustained frames over 22ms (45fps) step the quality tier down; recover slowly
    const slow = Math.max(12, this.dtMin * 1.45), fast = Math.max(9, this.dtMin * 1.15);
    if (ms > slow) { this.slowFor += dt; this.fastFor = 0; } else if (ms < fast) { this.fastFor += dt; this.slowFor = Math.max(0, this.slowFor - dt); } else { this.fastFor = 0; }
    // Sharpness goes first and comes back first: a slightly softer frame is less visible than artwork popping between tiers.
    // Loading a district stalls a few frames, which says nothing about the device: only a sustained slow second counts, and a step that did not hold waits longer next time.
    const now = performance.now();
    if (now - this.settleFrom < 5000) { this.slowFor = 0; return; }
    if (this.slowFor > .8 && this.renderer.resolution > MIN_SCALE + .01 && (window.devicePixelRatio || 1) > 1) { this.sharpWait = now - this.sharpAt < 6000 ? Math.min(30, this.sharpWait * 2) : 2.5; this.renderer.setResolution(this.renderer.resolution - .14); this.slowFor = 0; return; }
    if (this.fastFor > this.sharpWait && this.renderer.resolution < 1) { this.sharpAt = now; this.renderer.setResolution(this.renderer.resolution + .14); this.fastFor = 0; return; }
    if (this.slowFor > .4 && this.quality > 0) { this.quality = (this.quality - 1) as Quality; this.slowFor = 0; this.renderer.resize(this.quality); }
    if (this.fastFor > 12 && this.quality < (this.renderer.safeMode ? 1 : 2)) { this.quality = (this.quality + 1) as Quality; this.fastFor = 0; this.renderer.resize(this.quality); }
  }

  // ------------------------------------------------------------------ player
  private running=new Running();
  private controlPlayer(): void {
    const sim = this.sim, p = sim.player, k = this.settings.keys;
    if (this.phone.open || this.travel.open || this.interior.open || (this.modal.open&&!this.modal.el.classList.contains("touch-tut")) || this.dev.visible || this.casino.open || this.club.open || this.luxury.open) { this.running.reset();p.vx = p.vy = 0; playerInput.throttle = 0; playerInput.steer = 0; playerInput.brake = true; playerInput.serviceBrake=0; return; } // you're indoors; the street body waits at the door
    if (p.inCar >= 0) {
      this.running.reset();
      const up = this.keys.has(k.up) || this.keys.has("arrowup"), down = this.keys.has(k.down) || this.keys.has("arrowdown");
      const left = this.keys.has(k.left) || this.keys.has("arrowleft"), right = this.keys.has(k.right) || this.keys.has("arrowright");
      playerInput.throttle = up ? 1 : down ? -1 : 0;
      playerInput.steer = (right ? 1 : 0) - (left ? 1 : 0);
      playerInput.throttle *= 1-impairment(p)*.4;
      playerInput.brake = this.keys.has(" ") || this.touchHandbrake;
      playerInput.serviceBrake = this.touchBrake?1:0;
      // touch: stick x steers, y is gas (up) / reverse (down)
      if (this.touchMove.x || this.touchMove.y) { playerInput.steer = this.touchMove.x; playerInput.throttle = -this.touchMove.y; }
      if (this.padMove.x || this.padMove.y) { playerInput.steer = this.padMove.x; playerInput.throttle = -this.padMove.y; }
      if (this.auto && (playerInput.throttle < 0 || playerInput.brake || playerInput.serviceBrake)) this.toggleAuto(false);
      if (this.auto && playerInput.throttle <= 0) { const v = sim.vehicles[p.inCar], now = Math.hypot(v.vx ?? Math.cos(v.heading) * v.speed, v.vy ?? Math.sin(v.heading) * v.speed); playerInput.throttle = Math.max(0, Math.min(1, (this.autoSpeed - now) * 0.6)); }
      this.renderer.cam.follow = p.id;
      return;
    }
    if (p.phys !== Phys.OK || sim.tick < p.stunUntil) { this.auto = false; this.running.reset();stop(p); return; }
    let ix = 0, iy = 0;
    if (this.keys.has(k.up) || this.keys.has("arrowup")) iy -= 1;
    if (this.keys.has(k.down) || this.keys.has("arrowdown")) iy += 1;
    if (this.keys.has(k.left) || this.keys.has("arrowleft")) ix -= 1;
    if (this.keys.has(k.right) || this.keys.has("arrowright")) ix += 1;
    // touch stick: analog, push past ~94% to sprint
    if (this.touchMove.x || this.touchMove.y) { ix = this.touchMove.x; iy = this.touchMove.y; }
    if (this.padMove.x || this.padMove.y) { ix = this.padMove.x; iy = this.padMove.y; }
    if (this.auto) {
      const facing = this.renderer.perspectiveActive ? this.renderer.perspectiveHeading : p.facing;
      if (ix || iy || this.moveTarget || this.pendingTalk >= 0) this.toggleAuto(false);
      else { const pace = p.speed * equipmentPace(p, sim.toys) * bodyPace(sim.life.body, sim.env.raining, sim.daylight); this.running.reset(); p.vx = Math.cos(facing) * pace; p.vy = Math.sin(facing) * pace; if (this.renderer.cam.follow !== p.id) this.renderer.cam.follow = p.id; return; }
    }
    if (ix || iy) {
      // moving yourself brings the camera back to you (tapping someone to inspect had left it on them)
      if (this.renderer.cam.follow !== p.id) this.renderer.cam.follow = p.id;
      // screen directions -> world: screen up = (-1,-1), screen right = (1,-1)
      const a=this.renderer.perspectiveHeading,wx=this.renderer.perspectiveActive?ix*-Math.sin(a)-iy*Math.cos(a):ix+iy,wy=this.renderer.perspectiveActive?ix*Math.cos(a)-iy*Math.sin(a):iy-ix,l=Math.hypot(wx,wy);
      const sprint = (this.keys.has("shift") || this.touch.sprintHeld || Math.hypot(this.padMove.x,this.padMove.y) > .94) && p.needs.energy > 0.1;
      const bike = sim.life.upgrades.bike && hasUpgrade(sim.life.upgrades, "ruby");
      const pace=p.speed*equipmentPace(p,sim.toys)*bodyPace(sim.life.body,sim.env.raining,sim.daylight),effort=Math.min(1,Math.hypot(ix,iy));
      const run=this.running.step(pace,sprint&&!bike,p.needs.energy,effort,sim.step_dt);
      const speed=bike?pace*effort*1.65*(hasUpgrade(sim.life.upgrades,"bikelanes")?1.2:1):run.speed;
      if(bike)this.running.reset();
      p.needs.energy=Math.max(0,p.needs.energy-run.energyCost*(hasBody(sim.life.body,"shoes")?.6:1));
      p.vx = (wx / l) * speed; p.vy = (wy / l) * speed;
      this.moveTarget = null; this.pendingTalk = -1;
      if (this.dialogue.open) this.dialogue.close();
      if (this.terrance.open) this.terrance.close();
      this.renderer.cam.follow = p.id;
    } else if (this.moveTarget) {
      this.running.reset();
      if (moveTo(p, this.moveTarget.x, this.moveTarget.y, sim, 0.3)) {
        this.moveTarget = null; stop(p);
        // walked to a door you clicked: go in
        if (this.pendingEnter) { const d = this.pendingEnter; this.pendingEnter = null; this.enterPlace(d); }
      }
    } else if (this.pendingTalk >= 0) {
      this.running.reset();
      const t = sim.chars[this.pendingTalk];
      if (!t) this.pendingTalk = -1;
      else if (Math.hypot(t.x - p.x, t.y - p.y) < 1.8) { stop(p); const id = this.pendingTalk; this.pendingTalk = -1; this.openTalk(id); }
      else moveTo(p, t.x, t.y, sim, 1.4);
    } else {this.running.reset();stop(p);}
    if (p.anim.pose !== "auto" && !(sim.worldFun.poseUntil&&sim.tick<sim.worldFun.poseUntil) && sim.tick % 30 === 0) p.anim.pose = "auto";
  }

  private nearestToy(maxD = 1.4) {
    const p = this.sim.player;
    let best = null, bd = maxD;
    for (const t of this.sim.toys) { if (canPickUp(p, t, maxD) === "unavailable") continue; const d = Math.hypot(t.x - p.x, t.y - p.y); if (d < bd && t.z < 1.6) { bd = d; best = t; } }
    return best;
  }

  private nearestLitter() { const p = this.sim.player; return p.phys === Phys.OK ? nearestLoosePiece(this.sim.litter, p.x, p.y, 1.4) : null; }
  private nearestBin() { const p = this.sim.player; return p.phys === Phys.OK ? nearestBin(this.sim.world, p.x, p.y, 1.5) : null; }

  /** Pick a can or bottle off the street, or rummage a bin for the ones people left in it. */
  private scavenge(): boolean {
    const sim = this.sim, p = sim.player;
    const piece = this.nearestLitter();
    if (piece) {
      const what = LITTER[piece.kind].name, r = clearLoosePiece(sim, p, piece);
      if (r === "full") this.toast(`Sack's full (${SACK_CAP}). Cash in at the recycling centre.`);
      else if(r==="tidied")this.toast(`Cleared ${what} · street tidied`);
      else if (r === "ok") { p.anim.pose = "kick"; p.anim.poseT = 0.15; this.toast(`Picked up a ${what} · ${scrapCount(p)} in your sack (${fmtCash(scrapValue(p))})`, scrapCount(p) % 5 === 0 ? "spark" : ""); }
      return true;
    }
    const bin = this.nearestBin();
    if (bin) {
      const got = rummageBin(sim, p, bin);
      if (got.can + got.bottle) this.toast(`Rummaged the bin: ${[got.can && `${got.can} can${got.can > 1 ? "s" : ""}`, got.bottle && `${got.bottle} bottle${got.bottle > 1 ? "s" : ""}`].filter(Boolean).join(" and ")} · ${scrapCount(p)} in your sack`);
      else this.toast(got.full ? `Sack's full (${SACK_CAP}). Cash in at the recycling centre.` : "Nothing in this bin but regret.");
      return true;
    }
    return false;
  }

  private nearestPerson(maxD = 2.5): number {
    const p = this.sim.player;
    let best = -1, bd = maxD;
    for (const c of this.sim.chars) { if (c === p || (c.tier === "background" && !c.promoted)) continue; const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; best = c.id; } }
    return best;
  }

  /** Door (POI) within reach of the player, if any. */
  private nearDoor(): { building: number; studio: boolean } | null {
    const sim = this.sim, p = sim.player;
    let best: { building: number; studio: boolean } | null = null, bd = p.inCar >= 0 ? 4 : 2.4; // generous: walking up to a shopfront is enough
    for (const poi of sim.world.pois) {
      if (poi.kind !== "door") continue;
      const d = Math.hypot(poi.x - p.x, poi.y - p.y);
      if (d >= bd) continue;
      if (poi.building === -2) { bd = d; best = { building: -1, studio: true }; continue; }
      const b = sim.world.buildings[poi.building ?? -1];
      if (b && BUILDINGS[b.kind].enterable) { bd = d; best = { building: b.id, studio: false }; }
    }
    return best;
  }

  private enterPlace(door: { building: number; studio: boolean }): void {
    const sim = this.sim;
    const b = door.studio?sim.world.buildings.find(b=>b.kind==='studio'):sim.world.buildings[door.building];
    if(!b)return;
    if (b.kind === "casino") { this.statsCasino++; }
    this.places.enter(b);
  }

  /** E: get out of the car / go into a place / pick up / get into a car. */
  private interact(): void {
    const sim = this.sim, p = sim.player;
    // Pay 'n' Spray: roll up to the fuel station in a car to lose the heat
    if (p.inCar >= 0) {
      const v = sim.vehicles[p.inCar], fuel = sim.world.buildings.find((b) => b.kind === "garage");
      if (fuel && Math.hypot(fuel.door.x + 0.5 - v.x, fuel.door.y + 0.5 - v.y) < 4 && Math.abs(v.speed) < 2 && (p.wanted > 0 || v.damage > 0.2 || v.flatLeft || v.flatRight || v.burnt)) {
        const cost = 150 + p.wanted * 100;
        if (p.cash < cost) { this.toast(`Respray is ${fmtCash(cost)}. You're short.`, "red"); return; }
        p.cash -= cost; p.wanted = 0; repairVehicle(v);
        for (const c of sim.chars) if (c.pursuing === p.id) { c.pursuing = -1; c.goal = null; }
        const cols = VEHICLES[v.cls].colors; v.color = cols[(cols.indexOf(v.color) + 1) % cols.length]; v.plate = v.plate.split("").reverse().join("");
        this.toast(`Fresh paint · ${fmtCash(cost)} · new plates · cops lost you`);
        return;
      }
    }
    const coop = (window as unknown as { __mp?: { coop?: import("../net/Coop").Coop } }).__mp?.coop;
    if (coop?.riding) { coop.leaveRide(sim); return; }
    if (p.inCar >= 0) { const v = sim.vehicles[p.inCar]; if (Math.abs(v.speed) > 2) { this.toast("Slow down to get out"); return; } const door = this.nearDoor(); v.speed = 0; unseat(sim, v); v.state = "parked"; this.renderer.cam.follow = p.id; if (door) this.enterPlace(door); return; } // pull up outside and E walks you straight in
    const door = this.nearDoor();
    // At the entrance itself E means enter; nearby litter must not steal the door action.
    const atEntrance=door&&sim.world.pois.some(q=>q.kind==='door'&&q.building===(door.studio?-2:door.building)&&Math.hypot(q.x-p.x,q.y-p.y)<=.65);
    if(atEntrance){this.enterPlace(door!);return;}
    if (this.nearestToy()) { this.act("pickup"); return; }
    if (this.nearestLitter()) { this.scavenge(); return; }
    if (door) { this.enterPlace(door); return; }
    if (this.nearestToy()) { this.act("pickup"); return; }
    if (this.scavenge()) return;
    if(nudgeStreetProp(sim))return;
    const car = nearestCar(sim, p.x, p.y, 2.2);
    if (!car) { this.toast("Nothing to pick up here"); return; }
    if (coop?.isGhostCar(car)) { if (!coop.ride(sim, car)) this.toast("Nobody is driving that"); return; }
    if (car.forSale) { this.toast(`For sale: ${fmtCash(car.price)}. Buy it inside the dealership.`); return; }
    const mine = car.owner === p.id;
    if (car.driver >= 0) {
      // carjacking: drag the driver out
      const d = unseat(sim, car);
      if (d) { d.phys = Phys.STUMBLE; d.physTimer = 0.8; d.kx = Math.cos(car.heading + 1.5) * 3; d.ky = Math.sin(car.heading + 1.5) * 3; this.sim.say(d, "Hey! My car!", "shout", 2); const r = sim.relate(d, p.id); r.grudge = Math.min(1, r.grudge + 0.7); }
      commitCrime(sim, p, "car_theft", d);
    } else if (!mine) commitCrime(sim, p, "car_theft", car.owner >= 0 ? sim.chars[car.owner] : null);
    seat(sim, p, car);
    car.state = "free"; car.siren = false;
    this.toast(`${mine ? "Your" : "Stolen"} ${VEHICLES[car.cls].name}: W/S drive, A/D steer, Space brake, H horn, E get out`);
  }

  /**
   * R: at a shop door with a weapon in hand you hold up the till; otherwise you pickpocket the nearest
   * person. Lifting is easier from behind and when they're distracted (talking, on a phone, busy), and
   * harder face to face or from someone nervous. Witnesses report it (wanted stars).
   */
  private rob(): void {
    const sim = this.sim, p = sim.player;
    const held = p.hand >= 0 ? sim.toys[p.hand] : null, armed = !!held && TOYS[held.def].category === "weapon";
    const door = this.nearDoor();
    if (door && !door.studio && armed) {
      const b = sim.world.buildings[door.building];
      const take = Math.round((sim.tills[b.id] ?? 0) + 120 + Math.random() * 380);
      sim.tills[b.id] = 0; p.cash += take;
      commitCrime(sim, p, "armed_robbery", null);
      p.wanted = Math.max(p.wanted, 3);
      this.toast(`Hold-up · ${b.name} · ${fmtCash(take)} from the till · RUN`, "red");
      return;
    }
    if (door && !door.studio && !armed) { this.toast("You'd need something scarier in your hand to rob a till", "red"); return; }
    const id = this.nearestPerson(1.4);
    if (id < 0) { this.toast("Nobody close enough to rob"); return; }
    const v = sim.chars[id];
    const behind = Math.cos(Math.atan2(p.y - v.y, p.x - v.x) - v.facing) < -0.2; // you're behind their back
    const distracted = v.talkWith >= 0 || v.anim.pose === "phone" || v.goal?.id === "eat" || v.goal?.id === "shop";
    const notice = Math.max(0.05, Math.min(0.95, 0.55 - (behind ? 0.3 : 0) - (distracted ? 0.2 : 0) + v.emo.fear * 0.3 + v.pers.curiosity * 0.2));
    if (sim.rng.next() < notice * (hasUpgrade(sim.life.upgrades, "stealth") ? 0.65 : 1)) {
      this.sim.say(v, "Oi! Hands off!", "shout", 1.6);
      const r = sim.relate(v, p.id); r.grudge = Math.min(1, r.grudge + 0.5); r.trust = Math.max(-1, r.trust - 0.5);
      commitCrime(sim, p, "pickpocket", v);
      this.toast(`${v.name.split(" ")[0]} caught you${behind ? "" : " (try from behind)"}`, "red");
      return;
    }
    const stolen=stealWeapon(sim,p,v);
    if(stolen!=='none'){this.toast(stolen==='stolen'?`Stole ${v.name.split(' ')[0]}'s weapon · equipped with ammunition`:stolen==='skill'?'Advanced weapon: build your theft rank with successful smaller thefts':'Hands and bag are full');return;}
    const loot = carried(v).map((tid) => sim.toys[tid]).find((t) => t && ["phone", "watch", "chain", "headphones", "camera"].includes(t.def));
    if (loot && Math.random() < 0.5 && transfer(v,p,loot,false)) { this.toast(`Lifted ${v.name.split(" ")[0]}'s ${TOYS[loot.def].name} · pawn it for cash`, "acid"); }
    else { const take = Math.min(v.cash, 15 + Math.round(Math.random() * 70)); v.cash -= take; p.cash += take; this.toast(take ? `Lifted ${fmtCash(take)} clean` : "Empty pockets", take ? "acid" : ""); }
    gainTheft(p);
    // a clean lift can still be seen by someone else
    if (Math.random() < 0.35) commitCrime(sim, p, "pickpocket", v);
  }

  private bandage(): void {
    const sim = this.sim, p = sim.player;
    const target = p.wounds.some((w) => !w.bandaged) ? p : (() => { const id = this.nearestPerson(1.6); return id >= 0 && sim.chars[id].wounds.some((w) => !w.bandaged) ? sim.chars[id] : null; })();
    if (!target) { this.toast("Nobody here needs a bandage"); return; }
    if (!useBandage(sim, p, target)) { this.toast("You need a bandage (dairies and the Z station sell them)"); return; }
    if (target !== p) { const r = sim.relate(target, p.id); r.trust = Math.min(1, r.trust + 0.25); r.aff = Math.min(1, r.aff + 0.2); this.toast(`You bandaged ${target.name}`, "acid"); }
    else this.toast("Bandaged up");
  }

  private act(kind: "pickup" | "drop" | "throw" | "swing" | "talk"): void {
    const sim = this.sim, p = sim.player;
    if(p.inCar>=0&&kind==='throw'&&sim.vehicles[p.inCar].cls==='tank'){
      if(sim.tick<this.cannonAt)return;const v=sim.vehicles[p.inCar];if((v.cannonRounds??12)<=0){this.toast('Out of shells · restock at the armory');return;}v.cannonRounds=(v.cannonRounds??12)-1;this.cannonAt=sim.tick+120;const dx=Math.cos(v.heading),dy=Math.sin(v.heading),shell=sim.spawnToy('cannonball',v.x+dx*2.9,v.y+dy*2.9);if(shell){shell.state='flying';shell.z=1.1;shell.vx=dx*24;shell.vy=dy*24;shell.vz=1;shell.thrower=p.id;shell.throwTick=sim.tick;sim.bus.emit('fx',{kind:'spark',x:shell.x,y:shell.y,z:1.1,n:18});sim.bus.emit('sound',{kind:'bang_shotgun',x:v.x,y:v.y,vol:1});commitCrime(sim,p,'assault',null);}return;
    }
    if (p.phys !== Phys.OK || p.inCar >= 0) {if((kind==='throw'||kind==='swing')&&performance.now()>this.ammoAlertAt){this.ammoAlertAt=performance.now()+2500;this.toast('Recover your footing before attacking');}return;}
    const cursor = this.renderer.screenToWorld(this.mouse.x, this.mouse.y);
    switch (kind) {
      case "pickup": {
        const t = this.nearestToy();
        if (!t) { this.toast("No toy in reach"); return; }
        const r = sim.pickupToy(p, t);
        if (r === "full") this.toast("Hands and bag are full (Q to drop)");
        else if (r === "hand" || r === "bag") { if (t.owner >= 0 && t.owner !== p.id) sim.playerAct(`picked up ${sim.chars[t.owner].name}'s ${TOYS[t.def].name}`, null); }
        break;
      }
      case "drop": if (p.hand >= 0) sim.dropHeld(p); break;
      case "throw": {
        if(p.hand>=0&&TOYS[sim.toys[p.hand].def]?.uses.includes('ranged')){
          const aim = this.aimPoint ?? this.aimAt(this.mouse.x, this.mouse.y);
          const tracked=aim.id>=0?sim.chars[aim.id]:undefined;
          if(tracked&&tracked.inCar<0&&tracked.inside<0){aim.x=tracked.x;aim.y=tracked.y;}
          const id = aim.id;
          if(this.clock.paused)this.setSpeed(1);
          const fired=sim.shootAt(p,aim.x,aim.y,id),def=sim.toys[p.hand].def,base=def==='golden_pistol'?'pistol':def,key=(p.combat?.load??'standard')==='standard'?base:base+':'+p.combat?.load;if(!fired&&p.combat&&(p.combat.ammo[key]??0)<=0&&performance.now()>this.ammoAlertAt){this.ammoAlertAt=performance.now()+2500;this.toast('Out of ammunition · visit the armory');}return;
        }
        if (p.hand < 0 || !canThrow(sim.toys[p.hand].def)) { const t = this.nearestToy(); if (t && TOYS[t.def].uses.includes("heavy")) sim.kickToy(p, t, cursor.x, cursor.y); else this.toast(p.hand < 0 ? "Pick something up first (E)" : "That one doesn't throw. Swing it (Space)"); return; }
        const target = this.hovered >= 0 && this.hovered !== p.id ? this.hovered : -1;
        p.facing = Math.atan2(cursor.y - p.y, cursor.x - p.x);
        p.anim.pose = "throw"; p.anim.poseT = 0.4;
        sim.throwHeld(p, cursor.x, cursor.y, target);
        break;
      }
      case "swing": {
        if(this.clock.paused)this.setSpeed(1);
        if(p.hand>=0&&TOYS[sim.toys[p.hand]?.def]?.weapon?.gun){this.act('throw');return;}
        const reach=p.hand>=0?TOYS[sim.toys[p.hand].def]?.weapon?.reach??1.4:unarmedMove(p.combat?.style,p.combat?.xp).reach;
        const target=this.selected>=0&&this.selected!==p.id&&Math.hypot(sim.chars[this.selected].x-p.x,sim.chars[this.selected].y-p.y)<reach+1?sim.chars[this.selected]:sim.chars[this.nearestPerson(reach+.3)];
        p.facing = target?Math.atan2(target.y-p.y,target.x-p.x):Math.atan2(cursor.y - p.y, cursor.x - p.x);
        // empty-handed, the swing key throws one of the 20 punches at random; holding a melee item swings it
        p.anim.pose = p.hand >= 0 && isMelee(sim.toys[p.hand].def) ? "swing" : unarmedMove(p.combat?.style,p.combat?.xp).pose;
        p.anim.poseT = 0.3;
        if (p.hand >= 0 && isMelee(sim.toys[p.hand].def)) sim.swingHeld(p);
        else if (p.hand >= 0 && (canThrow(sim.toys[p.hand].def)||TOYS[sim.toys[p.hand].def].uses.includes("ranged"))) this.act("throw");
        else { sim.punchHeld(p); const t = this.nearestToy(1.2); if (t) sim.kickToy(p, t, cursor.x, cursor.y); }
        break;
      }
      case "talk": {
        const id = this.selected >= 0 && this.selected !== p.id && Math.hypot(sim.chars[this.selected].x - p.x, sim.chars[this.selected].y - p.y) < 12 ? this.selected : this.nearestPerson();
        if (id < 0) { this.toast("Nobody close enough to talk to"); return; }
        this.talkTo(id);
      }
    }
  }

  private talkTo(id: number): void {
    const p = this.sim.player, c = this.sim.chars[id];
    if (!c || c === p) return;
    if (Math.hypot(c.x - p.x, c.y - p.y) < 1.8) this.openTalk(id);
    else { this.pendingTalk = id; this.moveTarget = null; }
  }

  select(id: number): void {
    this.selected = id;
    this.inspector.show(id);
    // Inspection is selection only. Following a person is an explicit Inspector action.
    if (id === this.sim.playerId || id < 0) this.returnToPlayer(false);
  }

  // ------------------------------------------------------------------ input
  private hasGun(): boolean {
    const p = this.sim.player;
    return p.hand >= 0 && !!TOYS[this.sim.toys[p.hand]?.def]?.weapon?.gun;
  }

  private aimAt(x: number, y: number): { x: number; y: number; id: number } {
    const id = this.renderer.pickCharacter(x, y), target = id >= 0 && id !== this.sim.playerId ? this.sim.chars[id] : null;
    const point = target ? { x: target.x, y: target.y } : this.renderer.screenToWorld(x, y, 1.05);
    return { ...point, id: target?.id ?? -1 };
  }

  private updateAimUI(): void {
    const blocked = this.starting || this.modal.open || this.dev.visible || this.casino.open || this.interior.open || this.dialogue.open || this.phone.open || this.club.open || this.luxury.open || this.marina.open;
    const armed = this.hasGun() && !blocked;
    this.aimTools.classList.toggle('hidden', !armed);
    this.crosshair.classList.toggle('hidden', !armed || !this.aimPoint);
    this.returnButton.classList.toggle('hidden', blocked || this.renderer.cam.follow === this.sim.playerId);
    if (armed && this.aimPoint) {
      const target=this.aimPoint.id>=0?this.sim.chars[this.aimPoint.id]:undefined;if(target&&target.inCar<0&&target.inside<0){this.aimPoint.x=target.x;this.aimPoint.y=target.y;}
      const pt = this.renderer.worldToScreen(this.aimPoint.x, this.aimPoint.y, 1.05);
      this.crosshair.style.transform = `translate(${pt.x}px,${pt.y}px)`;
    }
  }

  private returnToPlayer(snap = true): void {
    this.replay.stop();
    this.renderer.cam.follow = this.sim.playerId;
    if (snap) {
      this.pendingTalk = -1; this.pendingEnter = null; this.moveTarget = null;
      this.dialogue.close(); this.terrance.close(); this.unfocus();
      this.phone.open = false; this.phone.el.classList.add('hidden');
      this.renderer.cam.lookAt(this.sim.player.x, this.sim.player.y, true); this.renderer.recentre();
      this.canvas.focus({ preventScroll: true });
    } else if (this.focusHeld && [this.settings.keys.up, this.settings.keys.down, this.settings.keys.left, this.settings.keys.right, 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => this.keys.has(k))) {
      this.dialogue.close(); this.unfocus();
    }
  }

  private useHeldItem(): void {
    const p=this.sim.player,t=p.hand>=0?this.sim.toys[p.hand]:null;
    if(!t||t.def==='bandage'||!consume(this.sim,p,t)){this.toast('Hold a consumable first. Inventory & condition lists what you carry.');return;}
    this.moveTarget=null;this.pendingTalk=-1;this.pendingEnter=null;stop(p);
    this.setSpeed(1);this.canvas.focus();
  }

  private resumeGame(): void {
    if (!this.preparePanel('modal')) return;
    this.modal.close(); this.interior.close();
    const p = this.sim.player;
    if (p.inside >= 0 && p.jailUntil <= this.sim.tick && p.arrestedBy < 0) exitBuilding(this.sim, p);
    if (p.inside < 0 && p.inCar < 0 && !this.sim.world.walkable(p.x, p.y)) {
      const point = this.sim.world.nearestWalkable(p.x, p.y); p.x = p.px = point.x; p.y = p.py = point.y;
    }
    this.returnToPlayer(); this.setSpeed(1);
    this.canvas.focus({ preventScroll: true });
  }

  private preparePanel(owner: 'modal' | 'dev' | 'casino' | 'club' | 'luxury'): boolean {
    // A paid casino hand must settle before opening a different full-screen panel.
    if (owner !== 'casino' && this.casino.open) {
      this.casino.close();
      if (this.casino.open) { this.toast('Finish the current casino round before opening another panel'); return false; }
    }
    if (owner !== 'modal') this.modal.close();
    if (owner !== 'dev') this.dev.toggle(false);
    if (owner !== 'club') this.club.close();
    if (owner !== 'luxury') this.luxury.close();
    this.closeTransientMenus();
    return true;
  }

  private closeTransientMenus(): void {
    this.replay.stop();
    this.keys.clear(); this.mouse.down = false; this.touchFire = false;
    this.dialogue.close(); this.terrance.close(); this.log.toggle(false); this.minimap.toggle(false); this.unfocus();
    this.phone.open = false; this.phone.el.classList.add('hidden');
    this.rootEl.querySelector('.bar')?.classList.remove('open');
    this.rootEl.querySelector('.menu-toggle')?.setAttribute('aria-expanded', 'false');
  }

  private async openSaltStory(npc = -1): Promise<void> {
    this.modal.show('SALT story', [h('p', { text: 'Opening your story…' })]);
    try {
      const { showSaltStory } = await import('../ui/SaltStory');
      if (!this.modal.open || this.modal.el.querySelector('h2')?.textContent !== 'SALT story') return;
      showSaltStory(this.modal, this.sim, npc >= 0 ? () => this.dialogue.start(npc) : undefined, () => this.activities.show('Explore'));
    } catch {
      if (this.modal.open && this.modal.el.querySelector('h2')?.textContent === 'SALT story') this.modal.show('SALT story', [h('p', { text: 'The story could not load. Check your connection and open SALT story again.' })]);
    }
  }

  private conditionDiagram(v:import('../entities/types').Vehicle):HTMLElement {
    return carDiagram(v,this.sim);
  }
  private conditionButton(v:import('../entities/types').Vehicle):HTMLElement {
    const c=vehicleCondition(v),status=c.worst>=.7?'Critical':c.worst>=.25?'Damaged':'Healthy';
    return h('button.btn.drive-settings',{type:'button','aria-label':'Drive settings',onclick:()=>this.openDriveSettings(v)},[this.conditionDiagram(v),h('span.condition-caption',{text:status+' · Damage & drive'})]);
  }
  private openDriveSettings(v:import('../entities/types').Vehicle):void {
    const partGroup=(name:string)=>/wheel|tyre|suspension|knuckle|strut|ball joint|tie rod|axle|caliper|bearing|damper|control arm|brake/i.test(name)?'Wheels & brakes':/radiator|coolant|water pump|fan|thermostat/i.test(name)?'Cooling':/door|sill|pillar|body|rail|brace|crash|bonnet|boot|roof|bulkhead|apron|quarter|frame/i.test(name)?'Body & frame':/gear|clutch|transmission|differential|drive shaft|driveshaft|coupling/i.test(name)?'Drivetrain':/steering|rack|pinion/i.test(name)?'Steering':'Engine & electrical';
    const partRow=(part:{name:string;damage:number})=>h('div.damage-part',null,[h('span',{text:part.name}),h('span.damage-value',{text:Math.round(part.damage*100)+'%'}),h('span.damage-meter',null,[h('i',{style:{width:Math.round(part.damage*100)+'%'}})])]);
    const partSummary=(parts:{name:string;damage:number}[])=>{
      if(!parts.length)return h('div.damage-overview',null,[h('strong',{text:'No damaged parts'})]);
      const groups=new Map<string,typeof parts>();for(const part of parts){const key=partGroup(part.name),list=groups.get(key)??[];list.push(part);groups.set(key,list);}
      return h('div.damage-overview',null,[h('div.damage-heading',null,[h('strong',{text:'Most damaged'}),h('span',{text:parts.length+' affected'})]),...parts.slice(0,4).map(partRow),
        h('details.condition-section.damage-all',null,[h('summary',{text:'All damaged parts by system'}),...Array.from(groups,([name,items])=>h('details.damage-group',null,[h('summary',{text:name+' · '+items.length}),h('div.damage-list',null,items.map(partRow))]))])]);
    };
    const render=()=>{const report=vehicleInspection(v);const section=(title:string,lines:string[])=>h('details.condition-section',null,[h('summary',{text:title}),...lines.map(text=>h('p',{text}))]);this.modal.show('Car damage & drive',[
      h('div.condition-detail',null,[this.conditionDiagram(v),h('div',null,[h('strong',{text:'Vehicle condition'}),h('p',{text:vehicleCondition(v).forecast})])]),
      h('p',{text:`Engine ${Math.round(vehicleCondition(v).engine*100)}% damaged · gearbox ${Math.round(vehicleCondition(v).gearbox*100)}% · oil ${Math.round(vehicleCondition(v).oil*100)}% · coolant ${Math.round(vehicleCondition(v).coolant*100)}%`}),
      ...report.warnings.map(text=>h('p.condition-warning',{text})),
      ...report.effects.map(text=>h('p',{text})),
      partSummary(report.condition.issues),
      section('Body and glass',report.body),section('Wheels and brakes',report.wheels),
      section('Mechanical systems',report.mechanical.length?report.mechanical:['No structural mechanical damage recorded.']),
      section('Recent impacts',report.impacts.length?report.impacts:['No impacts recorded.']),
      h('p',{text:'Choose your transmission and driver aids. Gear buttons stay available while driving.'}),
      h('p',{text:`${handlingProfile(v.cls).drive.toUpperCase()} · tyres ${Math.round((v.tyreHeat??0)*100)}% warm${v.dynamics?.wheels.some(w=>w.pressure<.65)?' · LOW TYRE':''}${(v.dynamics?.brakeFade??0)>.1?' · BRAKE FADE':''}${(v.dynamics?.aquaplaning??0)>.2?' · WET GRIP':''}`}),
      ...(supportsManual(v)?[h('button.btn',{type:'button',text:v.manualTransmission?'Manual gears · switch to auto':'Automatic · switch to manual','aria-label':'Toggle manual transmission',onclick:()=>{setManualTransmission(v,!v.manualTransmission);this.updateHud();render();}})]:[]),
      h('button.btn',{type:'button',text:DRIVE_MODE_LABELS[v.driveMode??'road']+' mode ↻','aria-label':'Change driving mode',onclick:()=>{cycleDriveMode(v);this.updateHud();render();}}),
      h('button.btn',{type:'button',text:'Driver aids: '+ASSIST_LABELS[v.assistMode??'auto']+' ↻','aria-label':'Change driver aids',onclick:()=>{cycleDriverAssists(v);this.updateHud();render();}}),
      h('button.btn',{type:'button',text:this.showDriveData?'Hide drive data':'Show drive data','aria-label':'Toggle driving data',onclick:()=>{this.showDriveData=!this.showDriveData;render();}}),
      ...(this.showDriveData&&v.telemetry?[h('p',{text:`Trip ${(v.telemetry.distance/1000).toFixed(2)} km · peak ${Math.round(v.telemetry.topKmh)} km/h`}),h('p',{text:`0–100 ${v.telemetry.best0100?.toFixed(1)??'—'} s · 80–0 ${v.telemetry.lastBrakeDistance?.toFixed(0)??'—'} m`}),h('button.btn',{text:'Reset trip',onclick:()=>{resetDrivingTelemetry(v);render();}})]:[]),
      h('button.btn',{text:'Done',onclick:()=>this.modal.close()})
    ],'drive-settings-panel');};render();
  }
  private shiftDriver(v:import('../entities/types').Vehicle,direction:1|-1):void {
    const limit=mappedDrivingLimit(this.sim,v),top=drivingTopSpeed(v,arcadeDriving(v,limit).top,drivingSetup(v).range);
    if(!shiftManual(v,direction,v.speed,top))this.toast('Shift unavailable at this speed', '');
    this.updateHud();
  }
  private bindInput(): void {
    const cv = this.canvas;
    window.addEventListener("keydown", (e) => {
      if(this.starting)return;
      const el = e.target as HTMLElement, tag = el.tagName;
      const key = e.key.toLowerCase(), k = this.settings.keys;
      if(this.phone.open&&/^[1-9]$/.test(key)){e.preventDefault();(this.phone.el.querySelectorAll<HTMLButtonElement>(".opts button")[+key-1])?.click();return;}
      if (key === "f5") { e.preventDefault(); if (!e.repeat) this.quickSave(); return; }
      if (key === "f9") { e.preventDefault(); if (!e.repeat) this.toggleCinema(); return; }
      // only fields you type into swallow keys; a ticked checkbox or slider shouldn't freeze the controls
      const typing = tag === "SELECT" || tag === "TEXTAREA" || tag === "INPUT" && !["checkbox", "radio", "range", "button"].includes((el as HTMLInputElement).type);
      if (key !== "escape" && typing) return;
      if ([k.up,k.down,k.left,k.right,'arrowup','arrowdown','arrowleft','arrowright'].includes(key) && !this.modal.open && !this.dev.visible) {
        if (this.menu.open) this.menu.show(false);
      }
      if (key === "k" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!this.modal.open && !this.casino.open) this.menu.show(true, true); return; }
      if (e.ctrlKey || e.metaKey || e.altKey) return; // browser shortcuts are not game keys
      if (key === "escape" && this.menu.open) { this.menu.show(false); return; }
      if (this.emotes.open) { if (key === "escape") { this.emotes.show(false); return; } if (/^[1-8]$/.test(key)) { e.preventDefault(); this.emotes.pick(+key - 1); return; } }
      if (key === "escape" && this.casino.open) { this.casino.close(); return; }
      if (key === "escape" && this.minimap.bigOpen) { this.minimap.toggle(false); return; }
      if (key === "escape") { if (this.modal.open) this.modal.close(); else if (this.terrance.open) this.terrance.close(); else if (this.dialogue.open) this.dialogue.close(); else { this.select(-1); this.dev.toggle(false); this.log.toggle(false); } return; }
      if (this.modal.open || this.dev.visible && key !== k.dev && key !== '~') return;
      if (this.terrance.open && /^[1-9]$/.test(key)) { if (this.terrance.key(+key)) e.preventDefault(); return; }
      if (this.dialogue.open && /^[1-9]$/.test(key)) { if (this.dialogue.key(+key)) e.preventDefault(); return; }
      if ((tag === "BUTTON" || tag === "INPUT") && (key === " " || key === "enter")) return;
      this.keys.add(key);
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) e.preventDefault();
      if (e.repeat) return;
      if (this.casino.open) return;
      if (key === 'v' && !Object.values(k).includes('v')) { e.preventDefault(); this.toggleCamera(); return; }
      if (this.sim.player.inCar >= 0 && (key === '[' || key === ']')) { e.preventDefault(); this.shiftDriver(this.sim.vehicles[this.sim.player.inCar],key===']'?1:-1); return; }
      if (this.sim.player.inCar >= 0 && key === k.horn) { const v = this.sim.vehicles[this.sim.player.inCar]; this.sim.bus.emit("sound", { kind: "horn", x: v.x, y: v.y, vol: 0.8 }); return; }
      if (key === k.pickup) this.interact();
      else if (key === k.rob) this.rob();
      else if (key === k.bandage) this.bandage();
      else if (key === k.drop) this.act("drop");
      else if (key === k.throw) this.act("throw");
      else if (key === k.swing) this.act("swing");
      else if (key === k.talk) this.act("talk");
      else if (key === "u") this.useHeldItem();
      else if (key === k.pause) this.setSpeed(this.clock.paused ? this.clock.speed : 0);
      else if (key === k.inspect) this.select(this.sim.playerId);
      else if (key === k.log) this.log.toggle();
      else if (key === "m") this.minimap.toggle();
      else if (key === "j" && ![k.up, k.down, k.left, k.right].includes(key)) { this.settings.sfx = !this.settings.sfx; this.applySettings(); this.persistSettings(); this.toast(this.settings.sfx ? "World sounds on (J)" : "World sounds off (J)", ""); }
      else if (key === k.dev || key === "~") this.dev.toggle();
      else if (key === "c") this.returnToPlayer();
      else if (key === "o") this.photos.open();
      else if (Object.values(k).includes(key)) return; // a key the player has remapped wins over the extras below
      else if (key === "/") { e.preventDefault(); this.menu.show(true, true); }
      else if (key === "?") this.openHelp();
      else if (key === "g") this.emotes.show();
      else if (key === "k") this.openGoals();
      else if (key === "z") this.toggleAuto();
      else if (key === "n") this.cycleHud();
      else if (key === "=" || key === "+") this.zoomBy(1.2);
      else if (key === "-") this.zoomBy(1 / 1.2);
    });
    window.addEventListener("keyup", (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener("blur",()=>{this.keys.clear();this.mouse.down=false;this.mouse.dragging=false;this.touches.clear();this.touchFire=false;this.touchMove={x:0,y:0};this.touchBrake=false;this.touchHandbrake=false;});
    cv.addEventListener("contextmenu", (e) => e.preventDefault());
    cv.addEventListener("pointerdown", (e) => {
      this.rootEl.querySelector('.bar')?.classList.remove('open'); this.rootEl.querySelector('.menu-toggle')?.setAttribute('aria-expanded','false');
      cv.focus({preventScroll:true});
      try{cv.setPointerCapture(e.pointerId);}catch{/* cancelled or synthetic pointer */}
      this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.touches.size === 2) { const [a, b] = [...this.touches.values()]; this.pinchDist = this.pinchStart = Math.hypot(a.x - b.x, a.y - b.y); this.pinching = false; }
      this.mouse = { ...this.mouse, x: e.clientX, y: e.clientY, down: true, dragging: false, sx: e.clientX, sy: e.clientY, button: e.button };
      if(e.button===2){e.preventDefault();if(this.hasGun())this.aimPoint=this.aimAt(e.clientX,e.clientY);this.act('throw');}
    });
    cv.addEventListener("pointermove", (e) => {
      const prev = this.touches.get(e.pointerId);
      if (prev) this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.touches.size === 2) {
        const [a, b] = [...this.touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        // two resting thumbs wobble: only a deliberate spread or squeeze zooms
        if (!this.pinching && Math.abs(d - this.pinchStart) > 14) { this.pinching = true; this.pinchDist = d; }
        if (this.pinching && this.pinchDist > 0) this.zoomBy(d / this.pinchDist);
        this.pinchDist = d; this.mouse.dragging = true; return;
      }
      if (this.mouse.down && this.mouse.button!==2 && (this.mouse.dragging || Math.hypot(e.clientX - this.mouse.sx, e.clientY - this.mouse.sy) > 8)) {
        this.mouse.dragging = true;
        this.renderer.lookBy(e.clientX - this.mouse.x, e.clientY - this.mouse.y);
      }
      this.mouse.x = e.clientX; this.mouse.y = e.clientY;
      if (this.mouse.down && this.mouse.button === 2 && this.hasGun()) this.aimPoint = this.aimAt(e.clientX, e.clientY);
    });
    const up = (e: PointerEvent) => {
      this.touches.delete(e.pointerId);
      if (this.touches.size < 2) this.pinchDist = 0;
      if (!this.mouse.down) return;
      this.mouse.down = false;
      if (this.mouse.dragging) { this.mouse.dragging = false; return; }
      if(e.button!==2)this.click(e.clientX, e.clientY, e.button);
    };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("lostpointercapture",()=>{this.mouse.down=false;this.mouse.dragging=false;this.touchFire=false;});
    cv.addEventListener("pointercancel",()=>{this.mouse.down=false;this.mouse.dragging=false;this.touches.clear();this.touchFire=false;this.touchMove={x:0,y:0};});
    cv.addEventListener("wheel", (e) => { e.preventDefault(); this.zoomBy(Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  }

  private click(x: number, y: number, button: number): void {
    const sim = this.sim, p = sim.player;
    if(this.remoteLauncher!==null){const id=this.remoteLauncher;this.remoteLauncher=null;const point=this.renderer.screenToWorld(x,y);this.toast(launchRocket(sim,id,point.x,point.y));return;}
    if (button === 2) { this.mouse.x = x; this.mouse.y = y; this.act("throw"); return; }
    if (this.hasGun()) {
      this.aimPoint = this.aimAt(x, y); this.moveTarget = null; this.pendingTalk = -1; this.pendingEnter = null;
      p.path = null; p.vx = p.vy = 0; p.facing = Math.atan2(this.aimPoint.y - p.y, this.aimPoint.x - p.x);
      return;
    }
    const id = this.renderer.pickCharacter(x, y);
    if (id >= 0) { this.select(id === this.selected && id !== p.id ? -1 : id); if (id !== p.id && this.selected === id && Math.hypot(sim.chars[id].x - p.x, sim.chars[id].y - p.y) < 1.8) this.openTalk(id); return; }
    const ad = this.renderer.pickAd(x, y);
    if (ad) { window.open(ad.url, "_blank", "noopener"); this.toast("Opening the MosaicScope site in a new tab"); return; }
    const tid = this.renderer.pickToy(x, y);
    if (tid >= 0) {
      const t = sim.toys[tid];
      if (Math.hypot(t.x - p.x, t.y - p.y) < 1.4 && TOYS[t.def].portable) { sim.pickupToy(p, t); return; }
      this.moveTarget = { x: t.x, y: t.y }; this.renderer.cam.follow = p.id; return;
    }
    const w = this.renderer.screenToWorld(x, y);
    // clicked a building you can go into: walk to its door and step inside
    const b = this.buildingAtScreen(w.x, w.y);
    if (b) {
      const door = sim.world.pois.find((q) => q.kind === "door" && q.building === b.id);
      if (door) {
        const d = { building: b.id, studio: false };
        if (Math.hypot(door.x - p.x, door.y - p.y) < 1.6) { this.enterPlace(d); return; }
        this.moveTarget = { x: door.x, y: door.y }; this.pendingEnter = d; this.pendingTalk = -1; this.renderer.cam.follow = p.id;
        this.toast(`Heading into ${b.name}`);
        return;
      }
    }
    this.pendingEnter = null;
    if (sim.world.walkable(w.x, w.y)) { this.moveTarget = { x: w.x, y: w.y }; this.pendingTalk = -1; this.renderer.cam.follow = p.id; this.sim.bus.emit("fx", { kind: "spring", x: w.x, y: w.y, z: 0, n: 1 }); }
  }

  /**
   * The enterable building under a ground point picked from the screen. Walls and roofs sit above
   * the ground, so we walk the view ray towards the camera (+x, +y) looking for a footprint.
   */
  private buildingAtScreen(wx: number, wy: number): import("../world/World").Building | null {
    const w = this.sim.world;
    for (let k = 0; k <= 14; k += 0.5) {
      const b = w.buildingAt(Math.floor(wx + k), Math.floor(wy + k));
      if (b && BUILDINGS[b.kind].enterable) { if (k * 0.8 <= b.height * 1.25 + 1) return b; }
    }
    return null;
  }

  private updateHint(): void {
    const sim = this.sim, p = sim.player, k = this.settings.keys;
    const parts: (HTMLElement | string)[] = [];
    const kb = (s: string) => h("kbd", { text: s === " " ? "Space" : s.toUpperCase() });
    if (p.inCar >= 0) { this.hintEl.replaceChildren(kb("W"), "/", kb("S"), " accelerate / brake / reverse · ", kb("A"), "/", kb("D"), " steer · ", kb(" "), " handbrake · ", kb("H"), " horn · ", kb(k.pickup), " get out"); return; }
    if(p.hand<0)parts.push(kb(k.swing),` ${unarmedMove(p.combat?.style,p.combat?.xp).name.toLowerCase()} nearby person · `);
    const door = this.nearDoor();
    if (door) parts.push(kb(k.pickup), " go into ", h("b", { text: door.studio ? "MosaicScope Studio" : sim.world.buildings[door.building].name }), " · ");
    else { const car = nearestCar(sim, p.x, p.y, 2.2); if (car && !this.nearestToy()) parts.push(kb(k.pickup), car.forSale ? " (for sale) " : car.owner === p.id ? " get in your car · " : " steal the car · "); }
    if (p.hand >= 0) {
      const d = sim.toys[p.hand].def;
      parts.push("Holding ", h("b", { text: TOYS[d].name }), " · ");
      const gun=TOYS[d].weapon;
      if(gun?.gun){const base=d==='golden_pistol'?'pistol':d,load=p.combat?.load??'standard',key=load==='standard'?base:base+':'+load;parts.push(kb(k.throw),gun.mode==='auto'?" hold to fire · ":" fire · ",`${p.combat?.ammo[key]??'∞'} rounds · ${gun.mode??'semi'} · select person to aim · `);}
      if (canThrow(d)) parts.push(kb(k.throw), " throw at cursor · ");
      if (isMelee(d)) parts.push(kb(k.swing), " swing · ");
      parts.push(kb(k.drop), " drop · ");
    } else {
      const t = this.nearestToy();
      if (t) parts.push(kb(k.pickup), " pick up ", h("b", { text: TOYS[t.def].name }), " · ");
      else if (!door) {
        const lit = this.nearestLitter(), bin = lit ? null : this.nearestBin();
        if (lit) parts.push(kb(k.pickup), " pick up ", h("b", { text: LITTER[lit.kind].name }), " · ");
        else if (bin) parts.push(kb(k.pickup), " rummage ", h("b", { text: "the bin" }), " · ");
      }
    }
    if (scrapCount(p) > 0) parts.push("Sack ", h("b", { text: `${scrapCount(p)} (${fmtCash(scrapValue(p))})` }), " · ");
    const n = this.nearestPerson();
    if (n >= 0) parts.push(kb(k.talk), " talk to ", h("b", { text: sim.chars[n].name }), " · ");
    if(this.nearestPerson(1.4)>=0)parts.push(h("button",{text:"Pickpocket · "+k.rob.toUpperCase(),onclick:()=>this.rob(),"aria-label":"Pickpocket nearby person"})," · ");
    parts.push("click people to inspect · ", kb("?"), " help");
    this.hintEl.replaceChildren(...parts);
  }

  // ------------------------------------------------------------------ sim hooks
  private bindSim(): void {
    const sim = this.sim;
    setImpactIntensity(this.settings.gentle ? 0.55 : 1);
    sim.bus.on("event", (e) => {
      const p = sim.player, near = Math.hypot(e.x - p.x, e.y - p.y) < 14 || e.radius > 100;
      if (e.type === "party") this.toast("🎵 " + e.summary, "acid");
      else if (e.type === "blackout") this.toast(e.summary, "red");
      else if (e.type === "power_back" || e.type === "rare_meteor" || e.type === "weather") this.toast(e.summary);
      else if (near && e.actors.includes(p.id) && (e.type === "reconcile" || e.type === "friendship")) this.toast(e.summary);
      if (e.actors.includes(p.id) && e.type === "knockdown") this.toast("You got knocked down!", "red");
      // important moments in your life get the camera's full attention
      if (e.actors.includes(p.id)) {
        const street = sim.world.streetName(e.x, e.y) || "the street";
        const other = e.actors.find((id) => id !== p.id), on = other !== undefined && other >= 0 ? sim.chars[other] : null;
        const F: Record<string, () => [string, string] | null> = {
          crime: () => (e.actors[0] === p.id ? null : ["Mugged", `${street}. ${on ? on.name.split(" ")[0] + " got you." : ""}`]),
          car_hit: () => (e.actors[0] === p.id ? ["Hit and run?", street] : ["Hit by a car", street]),
          kiss: () => ["A moment", on ? `You and ${on.name.split(" ")[0]}` : ""], date: () => ["Date night", on ? `With ${on.name.split(" ")[0]}` : ""],
          collapse: () => ["Down", "Someone call an ambulance"], hospital: () => ["Patched up", "Christchurch Hospital"],
          caught_cheating: () => ["Caught", "This is going to be a conversation"], breakup: () => ["It's over", on ? on.name.split(" ")[0] : ""],
          injury: () => (+e.data.level >= 2 ? ["Hurt", "That's going to need a bandage (B)"] : null),
        };
        const f = F[e.type]?.();
        if(f){if(['car_hit','injury','collapse'].includes(e.type))this.toast(f[0]+' · '+f[1],'red');else this.focus(f[0],f[1],3.6);}
        // crime and crash get the heat cue instead of a snapshot
        if (e.type === "crime" && e.actors[0] === p.id && +(e.data?.noticed ?? 0)) raiseCue(sim, "wanted", "Wanted", `${String(e.data?.kind ?? "crime").replace(/_/g, " ")} · ${street} · ${"★".repeat(p.wanted)}`);
        if (e.type === "car_crash" && !+(e.data?.police ?? 0)) raiseCue(sim, "crash", "Wrecked", street);
        if (e.type in MOMENTS && !["crime", "car_crash", "car_hit", "arrest", "busted"].includes(e.type)) this.photos.moment(e.type, street, on ? on.name.split(" ")[0] : "");
      }
    });
  }

  // ------------------------------------------------------------------ story contacts
  /**
   * Each contact has a chain of jobs. Talk to them for the next one; one job runs at a time. Stops are
   * "b:<building kind>" (nearest door) or "a:<area name>". The chains cross over: the Don wants the
   * Night Kiwi gone, Dr Quakenstein wants the Don's casino, Sir P bankrolls everyone, Mike moves the goods.
   */
  private story: Record<string, { ch: number }> = {};
  private job: { who: string; step: number; until: number } | null = null;
  private static STORY: Record<string, { title: string; brief: string; stops: [string, string][]; pay: number; heat?: number; secs?: number }[]> = {
    "Vito Tessera": [
      { title: "The Famiglia 1 · Pies for the Don", brief: "Take this box to Moorhouse Fuel. Don't open it. It's pies.", stops: [["b:garage", "Drop the box at Moorhouse Fuel"]], pay: 200 },
      { title: "The Famiglia 2 · The Tomato Fund", brief: "Visit our friends. They 'donate' to my tomato garden.", stops: [["b:dairy", "Collect from the dairy"], ["b:pizza", "Collect from the pizza shop"], ["b:sushi", "Collect from the sushi bar"]], pay: 500 },
      { title: "The Famiglia 3 · Moon Sherbet", brief: "SALT District has a parcel of Moon Sherbet. Casino. Ninety seconds.", stops: [["a:SALT District", "Pick up the Moon Sherbet"], ["b:casino", "Bring it to the Tessera, fast"]], pay: 1200, heat: 1, secs: 90 },
      { title: "The Famiglia 4 · The Riccarton Boys", brief: "They're selling hubcaps on my street. Go to the car yards. Make an impression.", stops: [["b:dealership", "Make an impression at the car yards"]], pay: 2500, heat: 2 },
      { title: "The Famiglia 5 · Made", brief: "Come back to the Tessera. Family dinner. Wear something nice.", stops: [["b:casino", "Family dinner at the Tessera"]], pay: 10000 },
    ],
    "Mike Dodd": [
      { title: "Mannequin Mike 1 · Leg Day", brief: "Forty mannequin legs at the airport. Riverside Market. Two minutes. Don't ask.", stops: [["b:airport", "Collect the legs at the airport"], ["a:Riverside Market", "Deliver to Riverside Market"]], pay: 600, secs: 120 },
      { title: "Mannequin Mike 2 · Gnome Run", brief: "The Botanic Gardens gnomes are 'retiring'. To the Tuam Laneways.", stops: [["a:Botanic Gardens", "Load the gnomes"], ["a:Tuam Laneways", "Drop them in the laneways"]], pay: 900, heat: 1 },
    ],
    "Sir Ponsonby Velvet": [
      { title: "Velvet 1 · Kevin's Escape", brief: "Kevin the giraffe has left the zoo. Last seen in Hagley Park North. Bring him home.", stops: [["a:Hagley Park North", "Find Kevin in Hagley Park"], ["a:Velvet Zoo", "Walk Kevin back to the zoo"]], pay: 1500 },
      { title: "Velvet 2 · The VELVET Cover", brief: "Book MosaicScope for my cover shoot, darling. Studio first, then the Hotel on Worcester.", stops: [["b:studio", "Book the shoot at MosaicScope Studio"], ["b:hotel", "Bring the crew to the hotel set"]], pay: 2000 },
      { title: "Velvet 3 · A Whale Too Far", brief: "My whale arrives at the airport. It doesn't fit anywhere. Find it a pool. Victoria Square will do.", stops: [["b:airport", "Meet the whale at the airport"], ["a:Victoria Square", "Release it into the Avon (temporarily)"]], pay: 5000, secs: 150 },
    ],
    "Bryce Wainui": [
      { title: "Night Kiwi 1 · The Kiwi-signal", brief: "*gravelly* Someone's lit the Kiwi-signal over Cathedral Square. Go. I'll... meet you there.", stops: [["a:Cathedral Square", "Answer the Kiwi-signal"]], pay: 300 },
      { title: "Night Kiwi 2 · The Cone Bandit", brief: "Someone's stealing road cones. The trail leads to the SALT District, then the station.", stops: [["a:SALT District", "Catch the cone bandit"], ["b:police", "Hand them in at the station"]], pay: 800 },
      { title: "Night Kiwi 3 · Secret Identity", brief: "My suit is at the dry cleaner's at the Arts Centre. Nobody can know. Bring it to Latimer Square.", stops: [["a:Arts Centre", "Collect the suit (discreetly)"], ["a:Latimer Square", "Deliver it to the Night Kiwi"]], pay: 1200, secs: 100 },
    ],
    "Hamish Quake": [
      { title: "Dr Quakenstein 1 · Freeze the Avon", brief: "MWAHAHA. Fetch ice from a dairy. Victoria Square. The Avon will FREEZE. (Bring a lot of ice.)", stops: [["b:dairy", "Buy every bag of ice"], ["a:Victoria Square", "Dump it in the Avon"]], pay: 400 },
      { title: "Dr Quakenstein 2 · The Spire Heist", brief: "The Cathedral spire! To my lair under the Arts Centre! Do not let the Night Kiwi see you.", stops: [["a:Cathedral Square", "'Borrow' the spire"], ["a:Arts Centre", "Into the lair"]], pay: 1500, heat: 2 },
      { title: "Dr Quakenstein 3 · The Cone Ransom", brief: "Every road cone in High St. Then we hold the Don's casino to ransom. Christchurch will KNEEL.", stops: [["a:High St", "Collect the cones"], ["b:casino", "Deliver the ransom note to the Don"]], pay: 3000, heat: 1 },
    ],
    "Robyn Kea": [
      { title: "Zoo 1 · Feeding Time", brief: "Kevin only eats fish and chips from Sumner-style shops. Grab a bag and bring it to the zoo. Don't ask.", stops: [["b:fishchips", "Buy fish and chips"], ["a:Velvet Zoo", "Feed Kevin"]], pay: 700 },
      { title: "Zoo 2 · Kea Heist", brief: "The kea stole four wiper blades and hid them at the car yards. Get them back before Sir P notices.", stops: [["b:dealership", "Find the stolen wiper blades"], ["a:Velvet Zoo", "Return them (to the kea's disappointment)"]], pay: 1100, secs: 120 },
      { title: "Zoo 3 · Whale Watch", brief: "The whale needs company. Sir P's idea: bring the Night Kiwi to cheer it up. Meet him in Victoria Square first.", stops: [["a:Victoria Square", "Find the Night Kiwi"], ["a:Velvet Zoo", "Introduce him to the whale"]], pay: 1800 },
    ],
    "Pete Gumboots": [
      { title: "Gumboots 1 · Penguin Break", brief: "Three penguins waddled off towards Cathedral Square. They're easy to spot. They're wearing nothing.", stops: [["a:Cathedral Square", "Round up the penguins"], ["a:Velvet Zoo", "Waddle them home"]], pay: 800, secs: 100 },
      { title: "Gumboots 2 · Peacock Politics", brief: "The peacocks have unionised and are bullying the butler. Take this bribe of pies to the Arts Centre hall, then talk terms.", stops: [["b:bakery", "Buy the pies"], ["a:Velvet Zoo", "Negotiate with the peacocks"]], pay: 1400 },
    ],
    "Roastie Malone": [
      { title: "Roastie 1 · Open Mic", brief: "Town Hall open mic tonight. You, me, a mic, and the entire Famiglia in the front row. Show up.", stops: [["a:Town Hall", "Play the Town Hall open mic"]], pay: 700 },
    ],
  };
  private stopTarget(spec: string, label: string): { x: number; y: number; label: string } | null {
    const w = this.sim.world, p = this.sim.player;
    if (spec.startsWith("b:")) {
      const b = w.buildings.filter((x) => x.kind === spec.slice(2)).sort((a, c) => Math.hypot(a.door.x - p.x, a.door.y - p.y) - Math.hypot(c.door.x - p.x, c.door.y - p.y))[0];
      return b ? { x: b.door.x + 0.5, y: b.door.y + 0.5, label } : null;
    }
    const a = w.areas.find((x) => x.name === spec.slice(2));
    return a ? { x: a.cx, y: a.cy, label } : null;
  }
  private currentJob() { return this.job ? Game.STORY[this.job.who]?.[this.story[this.job.who]?.ch ?? 0] ?? null : null; }
  private storyTarget(): { x: number; y: number; label: string } | null {
    const job = this.currentJob();
    if (!job || !this.job) return null;
    const st = job.stops[this.job.step - 1];
    return st ? this.stopTarget(st[0], st[1]) : null;
  }
  /** A story contact? (they get a marker in the world and on the radar) */
  isContact(c: { name: string }): boolean { return !!Game.STORY[c.name]; }
  hasJob(c: { name: string }): boolean { const ch = this.story[c.name]?.ch ?? 0; return !!Game.STORY[c.name]?.[ch]; }
  private talkToContact(name: string): void {
    const chain = Game.STORY[name], st = (this.story[name] ??= { ch: 0 }), job = chain[st.ch], first = name.split(" ")[0];
    if (!job) { this.focus(first, "\"Nothing for you right now. Legend.\"", 3); return; }
    if (this.job && this.job.who !== name) { this.focus(first, "\"Finish what you're doing first.\"", 3); return; }
    if (this.job) { this.focus(first, `"${this.storyTarget()?.label ?? "Get it done"}."`, 3); return; }
    this.job = { who: name, step: 1, until: job.secs ? performance.now() + job.secs * 1000 : 0 };
    this.focus(job.title, `"${job.brief}"`, 5);
  }
  private tickStory(now: number): void {
    this.tickContract();
    const job = this.currentJob(), ct = this.contract ? this.sim.chars[this.contract.target] : null;
    const t = this.storyTarget() ?? (ct ? { x: ct.x, y: ct.y, label: "contract" } : null);
    this.minimap.target = t;
    const live = this.sim.chars.filter((c) => this.isContact(c) && this.hasJob(c) && c.inside < 0);
    this.minimap.contacts = live.map((c) => ({ x: c.x, y: c.y }));
    this.renderer.markers = new Set(live.map((c) => c.id));
    if (!job || !t || !this.job) return;
    const p = this.sim.player, px = p.inCar >= 0 ? this.sim.vehicles[p.inCar].x : p.x, py = p.inCar >= 0 ? this.sim.vehicles[p.inCar].y : p.y;
    if (this.job.until && now > this.job.until) { this.job = null; this.focus("Too slow", "Talk to them again to retry.", 3); return; }
    if (Math.hypot(px - t.x, py - t.y) > 2.6) return;
    if (this.job.step < job.stops.length) { this.job.step++; this.toast(`✓ ${t.label}`, "acid"); return; }
    p.cash += job.pay; if (job.heat) p.wanted = Math.max(p.wanted, job.heat);
    this.story[this.job.who].ch++; this.job = null;
    this.statsMissions++;
    this.focus(job.title.split(" · ")[1] + " · done", `+${fmtCash(job.pay)}${job.heat ? ` · the cops noticed (${job.heat}★)` : ""}`, 4);
  }
  // ------------------------------------------------------------------ contracts (the target is gone for good)
  private contract: { target: number; pay: number; from: string } | null = null;
  private offerContract(from: { name: string }): void {
    const sim = this.sim, first = from.name.split(" ")[0];
    if (this.contract) { const t = sim.chars[this.contract.target]; this.focus(first, `"${t ? t.name : "They"} is still walking around. Fix that."`, 3); return; }
    const pool = sim.chars.filter((c) => c.tier === "mid" && c.role !== "mobster" && c.role !== "cop" && c.inside < 0 && c.inCar < 0 && !this.isContact(c));
    const t = pool[Math.floor(Math.random() * pool.length)];
    if (!t) return;
    const pay = 400 + Math.round(Math.random() * 1200);
    const why = ["owes the Don money", "put pineapple on the Don's pizza", "parked in the Don's spot", "called the tomatoes 'just okay'", "dated Gina and didn't call", "sold the Famiglia a dodgy hubcap"][Math.floor(Math.random() * 6)];
    this.contract = { target: t.id, pay, from: first };
    this.focus("Contract", `${t.name} ${why}. Whack them: ${fmtCash(pay)}.`, 4.5);
  }
  private tickContract(): void {
    const c = this.contract;
    if (!c) return;
    const t = this.sim.chars[c.target];
    if (!t) { this.contract = null; return; }
    if (t.phys === Phys.DOWN) {
      const sim = this.sim;
      sim.player.cash += c.pay; sim.player.wanted = Math.max(sim.player.wanted, 3);
      // whacked: a last cartoon burst, then they're gone from the city for good
      sim.bus.emit("fx", { kind: "blood", x: t.x, y: t.y, z: 0.6, n: 60, color: "#b3121b" });
      sim.bus.emit("fx", { kind: "gib", x: t.x, y: t.y, z: 1, n: 12 });
      sim.bus.emit("fx", { kind: "text", x: t.x, y: t.y, z: 2.2, n: 1, color: "#eee4d3", text: "💀 RIP" });
      if (t.talkWith >= 0) sim.dialogue.end(t);
      t.goal = null; t.path = null; t.vx = t.vy = 0; t.partner = -1;
      const morgue = sim.world.buildings.find((b) => b.kind === "hospital");
      t.inside = morgue ? morgue.id : 0; t.insideUntil = Number.MAX_SAFE_INTEGER; t.bubble = null;
      for (const o of sim.chars) if (o.partner === t.id) o.partner = -1;
      this.toast(`Whacked · RIP ${t.name}. ${c.from} paid ${fmtCash(c.pay)}. The cops want a word (3★).`, "red");
      this.toast(`📰 Press: ${t.name} found dead on ${sim.world.streetName(t.x, t.y) || "a city street"}. Police appeal for witnesses.`, "red");
      this.contract = null;
    }
  }

  objective(): string {
    if (this.contract && !this.job) { const t = this.sim.chars[this.contract.target]; return t ? `🎯 Whack ${t.name}` : ""; }
    const t = this.storyTarget();
    if (!t || !this.job) return "";
    const left = this.job.until ? Math.max(0, Math.ceil((this.job.until - performance.now()) / 1000)) : 0;
    return `★ ${t.label}${left ? ` · ${left}s` : ""}`;
  }

  /** Open a conversation with the camera on the two of you. */
  private openTalk(id: number): void {
    const don = this.sim.chars[id];
    if (don && this.isContact(don) && (this.hasJob(don) || this.job?.who === don.name) && !(don.role === "comic" && !this.job && (this.story[don.name]?.ch ?? 0) > 0)) { this.talkToContact(don.name); return; }
    if (don && don.role === "overcoder") { this.terrance.start(id); return; } // Terrance: latest changes and team drama
    if (don && don.role === "comic") { this.roast.start(); return; } // Roastie Malone: roast battle
    if (don && don.role === "mogul") { this.luxury.show(); return; } // Sir P shows you his catalogue
    if (don && don.role === "smuggler" && !this.isContact(don)) { this.blackMarket(don.name.split(" ")[0]); return; }
    if (don && don.role === "mobster" && !this.isContact(don)) { this.offerContract(don); return; }
    this.dialogue.start(id);
    const c = this.sim.chars[id];
    if (!c || !this.dialogue.open) return;
    const r = this.sim.player.rel.get(id), close = (r?.aff ?? 0) > 0.35, first = c.name.split(" ")[0];
    const label = this.sim.player.partner === id ? "Your person" : close ? (c.look.kind === "girl" ? "Your homegirl" : "Your homie") : c.tier === "principal" ? "One of the Mosaics" : ROLE_LABEL[c.role] ? `The ${ROLE_LABEL[c.role]}` : "";
    this.focus(c.nickname ? `${first} "${c.nickname}"` : first, label, 0, true);
  }

  // ------------------------------------------------------------------ luxury & the zoo
  private luxury = new Luxury({ getCash: () => this.sim.player.cash, setCash: (v) => { this.sim.player.cash = v; this.saveEmpire(); }, toast: (t) => this.toast(t, "acid"), changed:(id,price)=>{if(id)this.deliverLegacy(id,price);this.saveEmpire();} });
  private marina = new Marina(()=>this.sim,()=>this.resumeGame(),()=>{this.travel.arriveFromSea();});
  private remoteLauncher:number|null=null;
  private market = new WorldMarket({hangar:(id)=>{const bay=this.sim.commerce.purchases.find(o=>o.id===id)?.bay;if(!bay)return;this.returnToPlayer(false);this.renderer.cam.lookAt(bay.x,bay.y,true);this.moveTarget={...bay};this.toast('Your aircraft hangar');},sim:()=>this.sim,show:(title,body)=>this.modal.show(title,body),close:()=>this.modal.close(),toast:t=>this.toast(t),collection:()=>this.luxury.show(),target:id=>{this.remoteLauncher=id;this.returnToPlayer();this.toast("Tap a map position to aim the launcher. Escape cancels. A shot costs $1,000.");},sail:id=>{this.returnToPlayer();this.setSpeed(0);this.marina.show(id);},fly:()=>this.travel.privateDeparture(),visit:id=>{const b=this.sim.world.buildings[id];if(!b)return;this.returnToPlayer();this.moveTarget={x:b.door.x,y:b.door.y};this.pendingEnter={building:b.id,studio:false};this.setSpeed(1);}});
  private deliverLegacy(id:string,paidPrice?:number):void {
    const sku=id==='gold-hovercraft'?'boat:hovercraft':id==='road-cone-naming'?'civic:cone':id==='cathedral-statue'?'civic:statue':id==='yacht'?'boat:yacht':id==='private-jet'?'air:private-jet':id==='helicopter'?'air:helicopter':id.includes('mansion')||id.includes('house')||id.includes('penthouse')?'property:home':id==='diamond-toaster'?'home:toaster':'';
    if(!sku)return;const item=MARKET.find(i=>i.id===sku);if(!item)return;const building=deliverySite(this.sim,sku);this.sim.commerce.purchases.push({id:this.sim.commerce.serial++,sku,name:item.name,building,price:paidPrice??item.price,tick:this.sim.tick});
  }
  private saveEmpire(): void { try { localStorage.setItem("mosaics-world:empire", JSON.stringify(this.luxury.empire)); } catch { /* private mode */ } }
  private loadEmpire(): void { try { const e = JSON.parse(localStorage.getItem("mosaics-world:empire") ?? "null"); if (e && Array.isArray(e.items)) this.luxury.load(e); } catch { /* ignore */ } }

  // ------------------------------------------------------------------ black market (Dodge sells guns out of a boot)
  private blackMarket(who: string): void {
    const sim = this.sim, p = sim.player;
    const rows = BLACK_MARKET_SUPPLIES.map((id) => {
      const d = TOYS[id];
      return h("li.item", null, [h("div", null, [h("b", { text: d.name }), h("small", { text: d.blurb ?? "" })]), h("span.price", { text: fmtCash(d.value) }),
        h("button.btn", { disabled: p.cash < d.value, onclick: () => { if (p.cash < d.value) return; p.cash -= d.value; const t = sim.spawnToy(id, p.x, p.y); if (t) sim.pickupToy(p, t); this.toast(`${who}: "Never saw you."`, "acid"); this.modal.close(); }, text: "Buy" })]);
    });
    this.modal.show(`${who}'s boot`, [h("p", { text: `"Cash only. No refunds. If anyone asks, you bought a hubcap."` }), h("ul.items", null, rows)]);
  }

  // ------------------------------------------------------------------ the clubs
  private owned = new Set<string>((() => { try { return JSON.parse(localStorage.getItem("mosaics-world:owned") ?? "[]") as string[]; } catch { return []; } })());
  private venueDrink(kind:'water'|'beer'|'wine'):string{const s=this.sim,p=s.player,price=kind==='beer'?8:kind==='wine'?12:0;if(p.cash<price)return 'Not enough cash.';if(kind!=='water'&&!useSubstance(s,p,'alcohol'))return 'Finish your current action before ordering another drink.';p.cash-=price;if(kind==='water')p.hunger=Math.min(1,p.hunger+.03);return kind==='water'?'A glass of water. It does not instantly remove intoxication.':`Your ${kind} is served. You feel warm and a little unsteady.`;}
  private venueConsume(kind:"alcohol"|"cannabis"|"stimulant"|"sedative",label:string):{ok:boolean;msg:string}{const s=this.sim,p=s.player;if(!useSubstance(s,p,kind))return{ok:false,msg:"Finish what you are doing, or get help, before ordering again."};const t={alcohol:"It goes down easy.",cannabis:"The room goes soft and slow.",stimulant:"Your heart picks up and the music gets louder.",sedative:"Everything softens and slows down."};return{ok:true,msg:label+". "+t[kind]};}
  private venueDealer():Character|undefined{const casino=this.sim.world.buildings.find(b=>b.kind==='casino');return this.sim.chars.find(c=>c.workplace===casino?.id&&c.id!==this.sim.playerId)??this.sim.chars.find(c=>c.role==='office'&&c.id!==this.sim.playerId)??this.sim.chars.find(c=>c.tier==='background');}
  private dealerHitAt=-1;private canConfrontDealer():boolean{const s=this.sim.player.substances;return !!s&&!s.crisis&&(s.levels.alcohol>.6||s.levels.stimulant>.6)&&this.sim.tick>=this.dealerHitAt;}
  private confrontDealer():string{if(!this.canConfrontDealer())return 'You decide to keep your distance.';const d=this.venueDealer();if(!d)return 'The table is closed.';this.dealerHitAt=this.sim.tick+300;wound(this.sim,d,'head',1,'bruise',this.sim.playerId,this.sim.player.x,this.sim.player.y);d.emo.fear=Math.max(.6,d.emo.fear);d.emo.frustration=Math.max(.7,d.emo.frustration);commitCrime(this.sim,this.sim.player,'assault',d);return 'You lash out. The dealer recoils and security reports the assault. Police have been notified.';}
  private club = new Club({people:()=>this.sim.chars,buyDrink:kind=>this.venueDrink(kind),consume:(k,l)=>this.venueConsume(k,l),
    getCash: () => this.sim.player.cash, setCash: (v) => { this.sim.player.cash = v; }, toast: (t) => this.toast(t, "acid"),
    playerName: () => "you", owned: (k) => this.owned.has(k),
    setOwned: (k, v) => { if (v) this.owned.add(k); else this.owned.delete(k); try { localStorage.setItem("mosaics-world:owned", JSON.stringify([...this.owned])); } catch { /* private mode */ } },
  });
  private clubTickAt = 0;

  // ------------------------------------------------------------------ touch controls
  private touchMove = { x: 0, y: 0 }; private touchBrake = false;
  private touchHandbrake=false; private touchFire=false; private ammoAlertAt=0;
  private touch = new TouchControls({
    attackLabel:()=>{const p=this.sim.player,d=p.hand>=0?TOYS[this.sim.toys[p.hand].def]:undefined;return d?.weapon?.gun?'Fire':d&&p.hand>=0&&isMelee(this.sim.toys[p.hand].def)?'Strike':unarmedMove(p.combat?.style,p.combat?.xp).name;},
    fire: held=>{this.touchFire=held;},
    armedVehicle:()=>this.sim.player.inCar>=0&&this.sim.vehicles[this.sim.player.inCar].cls==='tank',
    move: (x, y) => { this.touchMove.x=x;this.touchMove.y=y;if((x||y)&&this.clock?.paused&&(!this.modal.open||this.modal.el.classList.contains("touch-tut"))&&!this.phone.open&&!this.casino.open&&!this.interior.open)this.setSpeed(1); },
    brake: (held: boolean) => { this.touchBrake = held; },
    handbrake: (held:boolean)=>{this.touchHandbrake=held;},
    zoom: (dir: number) => { this.zoomBy(dir > 0 ? 1.4 : 1 / 1.4); },
    inCar: () => this.sim.player.inCar >= 0,
    action: (n) => {
      const sim = this.sim, p = sim.player;
      if (n === "use") this.interact();
      else if (n === "talk") { const id = this.nearestPerson(3); if (id >= 0) this.openTalk(id); else this.toast("Nobody close enough to talk to"); }
      else if (n === "throw") this.throwAtSelected();
      else if (n === "swing") this.act("swing");
      else if (n === "rob") this.rob();
      else if (n === "bandage") this.bandage();
      else if (n === "horn") sim.bus.emit("sound", { kind: "horn", x: p.x, y: p.y, vol: 0.8 });
      else if (n === "map") this.minimap.toggle();
      else if(n === "zoomIn"||n === "zoomOut")this.zoomBy(n === "zoomIn"?1.4:1/1.4);
      else if(n === "combatHelp")this.openCombatControls();
      else if (n === "camera") this.toggleCamera();
      else if (n === "auto") this.toggleAuto();
      else if (n === "emote") this.emotes.show(true);
      else if (n === "goals") this.openGoals();
      else if (n === "recentre") this.returnToPlayer();
      else if (n === "pickup") this.act("pickup");
      else if (n === "drop") this.act("drop");
      // Sprint comes from analog stick pressure in controlPlayer; never mutate base speed.
    },
    context: () => {
      const sim = this.sim, p = sim.player;
      if (p.inCar >= 0) return { label: "Get out", icon: "exit" };
      const rt = (window as unknown as { __mp?: { coop?: import("../net/Coop").Coop } }).__mp?.coop?.rideTarget(sim); if (rt) return { label: `Ride with ${rt.name}`, icon: "use" };
      const d = this.nearDoor(); if (d) return { label: d.studio ? "Enter Studio" : `Enter ${sim.world.buildings[d.building].name}`, icon: "use" };
      if (this.nearestToy()) return { label: "Pick up", icon: "pickup" };
      if (this.nearestLitter()) return { label: "Pick up litter", icon: "use" };
      if (this.nearestBin()) return { label: "Rummage bin", icon: "use" };
      const id = this.nearestPerson(1.8); if (id >= 0) return { label: `Talk to ${sim.chars[id].name.split(" ")[0]}`, icon: "talk" };
      return null;
    },
  });

  // ------------------------------------------------------------------ life goes on while you're away
  /**
   * The world remembers when you last played. Stay away and there are consequences: you lose weight
   * and the fridge is empty, rent and bills come out of your cash, the crew misses you (and Tiles is
   * a little hurt), and the city has moved on a bit. Real elapsed time counts (capped at 30 days).
   */
  private applyAbsence(): void {
    let last = 0;
    try { last = +(localStorage.getItem("mosaics-world:last") ?? 0); } catch { /* private mode */ }
    const mark = () => { try { localStorage.setItem("mosaics-world:last", String(Date.now())); } catch { /* ignore */ } };
    mark(); addEventListener("pagehide", mark); setInterval(mark, 30000);
    if (!last) return;
    const hours = (Date.now() - last) / 3600000;
    if (hours < 6) return;
    const days = Math.min(30, hours / 24), sim = this.sim, p = sim.player;
    const notes: string[] = [];
    if (days >= 0.25) { p.hunger = Math.min(p.hunger, Math.max(0.12, 0.6 - days * 0.12)); notes.push("you're starving"); }
    if (days >= 1.5) { const k = Math.max(0.7, 1 - days * 0.025); p.look.build = Math.min(p.look.build ?? 1, k); notes.push(k < 0.85 ? "you've gone skinny" : "you've lost a bit of weight"); }
    // unpaid rent becomes arrears (capped, with interest) kept in localStorage, and the collector takes a share of what you hold
    let owed = 0;
    try { owed = +(localStorage.getItem("mosaics-world:arrears") ?? 0) || 0; } catch { /* private mode */ }
    const bill = billAbsence(days, p.cash, owed);
    if (bill.paid >= 5) { p.cash -= bill.paid; notes.push(`rent and bills took ${fmtCash(bill.paid)}`); }
    const visit = collect(p.cash, bill.arrears);
    if (visit.taken >= 5) { p.cash -= visit.taken; notes.push(`the landlord's nephew collected ${fmtCash(visit.taken)} of back rent`); }
    if (visit.left >= 5) notes.push(`you still owe ${fmtCash(visit.left)} in arrears`);
    try { localStorage.setItem("mosaics-world:arrears", String(visit.left)); } catch { /* ignore */ }
    const crew = sim.chars.filter((c) => c.tier === "principal" && c.name !== "Chris");
    if (days >= 1) for (const c of crew) { const r = sim.relate(c, p.id); r.aff = Math.min(1, r.aff + 0.05); r.fam = Math.min(1, r.fam + 0.05); }
    const tiles = crew.find((c) => c.name === "Tiles"), glitter = crew.find((c) => c.name === "Glitter");
    const miss = days < 3 ? "The crew says you were quiet." : days < 10 ? `Glitter: "${days.toFixed(0)} days?! We thought you'd moved to Auckland."` : "Tiles: \"Thought you were gone for good, bro.\"";
    if (tiles && glitter && days >= 3) { sim.say(glitter, days < 10 ? "There you are! We missed you!" : "Where have you BEEN?!", "shout", 4); }
    const when = days < 1 ? `${Math.round(hours)} hours` : `${days.toFixed(days < 3 ? 1 : 0)} days`;
    setTimeout(() => this.focus("Welcome back", `Gone ${when}: ${notes.join(", ") || "the city carried on"}. ${miss}`, 6), 1500);
  }

  // ------------------------------------------------------------------ anonymous play-time stats
  /** One beacon when the visitor leaves: seconds played, whether they've been before, missions, casino. */
  private statsStart = performance.now(); private statsSent = false; statsMissions = 0; statsCasino = 0;
  private bindStats(): void {
    let returning = false;
    try { const k = "mosaics-world:visits", v = +(localStorage.getItem(k) ?? 0); returning = v > 0; localStorage.setItem(k, String(v + 1)); } catch { /* private mode */ }
    const send = () => {
      if (this.statsSent) return;
      this.statsSent = true;
      const body = JSON.stringify({ seconds: Math.round((performance.now() - this.statsStart) / 1000), returning, missions: this.statsMissions, casino: this.statsCasino, mobile: matchMedia("(pointer: coarse)").matches });
      try { navigator.sendBeacon?.("/api/world-stats", new Blob([body], { type: "application/json" })); } catch { /* offline */ }
    };
    addEventListener("pagehide", send);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") send(); else { this.statsSent = false; } });
  }

  // ------------------------------------------------------------------ focus mode
  private minimap = new Minimap(() => this.sim,()=>{this.minimap.toggle(false);this.addressPanel.show();});
  private roast = new RoastBattle((r) => { if (r.won) { this.sim.player.cash += 150; this.focus("You won the roast", `Crowd ${Math.round(r.crowd)}% · +$150 · Roastie respects you now`, 3.5); } else this.focus("Roasted", "Roastie Malone wins this one. Run it back.", 3); });
  private burger = new BurgerShift((r) => { this.sim.player.cash += r.pay; this.toast(`Shift done: ${r.orders} orders, ${r.perfect} perfect. Paid ${fmtCash(r.pay)}`, "acid"); this.focus("Shift over", `Lyttelton Diner paid you ${fmtCash(r.pay)}`, 3); });
  private heist = new HeistUI(this.modal);
  private travel = new Travel({
    homeCity:()=>this.openLiveCity(),
    takeComfortTablet:()=>useSubstance(this.sim,this.sim.player,'sedative'),
    player:()=>this.sim.player,people:()=>this.sim.chars,
    venueVisit:key=>recordInteriorVisit(this.sim,"dest:"+key),
    refresh:kind=>{const p=this.sim.player;if(kind==='eat')p.hunger=Math.min(1,p.hunger+.25);else p.needs.energy=Math.min(1,p.needs.energy+.2);},
    getCash: () => this.sim.player.cash, setCash: (v) => { this.sim.player.cash = v; },
    companions: () => this.sim.chars.filter((c) => c.tier === "principal" && c.name !== "Chris").map((c) => ({ name: c.name, color: c.look.color })),
    carried: () => carried(this.sim.player).map((id) => this.sim.toys[id]).filter(Boolean).map((t) => ({ id: t.id, def:t.def,name: TOYS[t.def].name, category: TOYS[t.def].category ?? "toy" })),
    confiscate: (ids) => { const p = this.sim.player; for (const id of ids) { const t = this.sim.toys[id]; if (!t) continue; detach(p, id); t.state = "broken"; t.x = -100; t.holder = -1; } },
    onReturn: (summary, souvenirs, photos) => {
      this.resumeGame(); this.toast(summary, "acid");
      // the trip goes in the Empire tab as a travel log entry
      const when = new Date().toLocaleDateString("en-NZ", { day: "numeric", month: "short" });
      this.luxury.empire.items.push(`✈ ${when}: ${summary}${souvenirs.length ? ` · souvenirs: ${souvenirs.join(", ")}` : ""}${photos ? ` · ${photos} photos for @mosaicscope` : ""}`);
      this.saveEmpire();
    },
    toast: (t) => this.toast(t),
  });
  private focusEl = h("div.focus", { "aria-hidden": "true" }, [h("div.focus-bar.top"), h("div.focus-bar.bot"), h("div.focus-cap", null, [h("b"), h("span")])]);
  private focusUntil = 0; private focusZoom = 0; private focusHeld = false;
  /** Letterbox, vignette, push in on the player, caption. `secs` <= 0 holds until unfocus(). */
  focus(title: string, sub = "", secs = 3.5, talk = false): void {
    const cam = this.renderer.cam;
    if (!this.focusEl.classList.contains("on")) this.focusZoom = cam.targetZoom;
    // a gentler push-in on phones (the screen is already small), never past street-view territory
    const coarse = matchMedia("(pointer: coarse)").matches;
    if(!coarse&&!talk)cam.setZoom(Math.max(this.focusZoom, 2.2));
    cam.follow = this.sim.playerId;
    (this.focusEl.querySelector(".focus-cap b") as HTMLElement).textContent = title;
    (this.focusEl.querySelector(".focus-cap span") as HTMLElement).textContent = sub;
    this.focusEl.classList.remove("on"); this.focusEl.classList.toggle("talk", talk); void this.focusEl.offsetWidth; this.focusEl.classList.add("on");
    this.focusHeld = secs <= 0;
    this.focusUntil = secs > 0 ? performance.now() + secs * 1000 : Infinity;
  }
  unfocus(): void {
    if (!this.focusEl.classList.contains("on")) return;
    this.focusEl.classList.remove("on"); this.focusHeld = false; this.focusUntil = 0;
    this.renderer.cam.setZoom(this.focusZoom || 1.5);
  }
  private tickFocus(now: number): void {
    if (this.focusEl.classList.contains("on") && !this.focusHeld && now > this.focusUntil) this.unfocus();
    if (this.focusHeld && !this.dialogue.open && !this.phone.open) this.unfocus();
  }

  private phone = new RetroPhone(()=>this.sim,()=>this.unfocus());

  private toast(text: string, kind = ""): void {
    const el = h("div.toast" + (kind ? "." + kind : ""), { text });
    this.toastEl.prepend(el);
    while (this.toastEl.children.length > 3) this.toastEl.lastElementChild?.remove();
    setTimeout(() => el.remove(), 3500);
  }

  // ------------------------------------------------------------------ chrome
  private activities = new Activities(() => this.sim, this.modal, (text) => this.toast(text));
  private armory = new Armory(()=>this.sim,this.modal,t=>this.toast(t));
  private cannonAt=0;
  private lifePhone = new LifePhone(() => this.sim, this.modal, tab => this.activities.show(tab), (x,y) => { this.moveTarget = {x,y}; this.pendingTalk = -1; this.renderer.cam.follow = this.sim.playerId; });
  private cityLifePanel=new CityLifePanel({sim:()=>this.sim,modal:this.modal,sources:()=>this.openLiveCity(),walk:p=>{this.moveTarget={x:p.x,y:p.y};this.pendingTalk=-1;this.renderer.cam.follow=this.sim.playerId;this.setSpeed(1);this.toast("Walking to "+p.name);},toast:t=>this.toast(t)});
  private addressPanel=new AddressPanel({sim:()=>this.sim,modal:this.modal,camera:()=>this.renderer.cam,arrive:(x,y)=>{this.moveTarget=null;this.pendingTalk=-1;this.pendingEnter=null;this.keys.clear();this.touchMove={x:0,y:0};this.renderer.cam.lookAt(x,y,true);this.renderer.cam.follow=this.sim.playerId;this.setSpeed(1);},walk:(x,y)=>{this.moveTarget={x,y};this.pendingTalk=-1;this.renderer.cam.follow=this.sim.playerId;this.setSpeed(1);},toast:t=>this.toast(t),worldCities:()=>this.travel.worldCities()});
  private cityPanel=new WorldCityPanel({sim:()=>this.sim,camera:()=>this.renderer.cam,close:()=>this.modal.close(),walk:(x,y)=>{this.moveTarget={x,y};this.pendingTalk=-1;this.renderer.cam.follow=this.sim.playerId;this.setSpeed(1);},talk:id=>this.talkTo(id),vehicle:()=>this.interact(),stop:()=>{this.moveTarget=null;this.pendingTalk=-1;},toast:t=>this.toast(t)});
  private openStreetLife():void{void import('../ui/StreetLifePanel').then(m=>m.showStreetLife(this.modal,this.sim,(x,y)=>{this.moveTarget={x,y};this.pendingTalk=-1;this.renderer.cam.follow=this.sim.playerId;this.setSpeed(1);}));}
  private openLiveCity():void{this.modal.show('Christchurch · live city',[this.cityPanel.render()]);}
  private elevationCredit=h('a.aerial-credit.elevation-credit',{href:'https://open-meteo.com/en/docs/elevation-api',target:'_blank',rel:'noopener',text:'Elevation: Copernicus DEM · Open-Meteo'});
  private aerialCredit=h('a.aerial-credit',{href:'https://gisimagery.ecan.govt.nz/arcgis/rest/services/Imagery/Latest_Imagery/ImageServer',target:'_blank',rel:'noopener',text:'Aerial: Canterbury Maps · CC BY 4.0'});
  private openMissions():void{showMissions(this.sim,this.modal,()=>this.resumeGame(),text=>this.toast(text));}
  private openWealth():void{showWealth(this.sim,this.modal,()=>this.resumeGame(),text=>this.toast(text,'acid'));}

  private menu!: GameMenu;
  private emotes = new EmoteWheel(id => { const text = emote(this.sim, id); if (text) this.toast(text); });
  private guide = new GuidePill(() => this.sim, (dx, dy) => { if (this.renderer.perspectiveActive) return Math.atan2(dy, dx) - this.renderer.perspectiveHeading - Math.PI / 2; const at = this.renderer.worldToScreen(this.sim.player.x, this.sim.player.y), to = this.renderer.worldToScreen(this.sim.player.x + dx, this.sim.player.y + dy); return Math.atan2(to.y - at.y, to.x - at.x); });
  private walkTo(x: number, y: number): void { this.modal.close(); this.moveTarget = { x, y }; this.pendingTalk = -1; this.renderer.cam.follow = this.sim.playerId; this.setSpeed(1); this.canvas.focus(); }
  /** Replace the guide waypoint (there is only ever one). */
  private setWaypoint(x: number, y: number, name: string): void { this.sim.life.markers = [...this.sim.life.markers.filter(m => m.icon !== "⌖"), { x, y, name, icon: "⌖" }]; this.guide.update(); }
  private openGoals(tab: "Today" | "Trials" | "Milestones" = "Today"): void { showGoals(this.modal, this.sim, text => { this.toast(text, "acid"); this.resumeGame(); }, (x, y, name) => { this.setWaypoint(x, y, name); this.resumeGame(); }, tab); }
  private toggleCamera(): void { this.renderer.cycleCamera(); this.updateHud(); }
  /** Full HUD, a light one, or nothing but the controls. */
  private cycleHud(): void { const order = ["full", "light", "clean"] as const; this.settings.hud = order[(order.indexOf(this.settings.hud) + 1) % 3]; this.applySettings(); this.persistSettings(); this.toast({ full: "Full display (N)", light: "Light display (N)", clean: "Clean view: controls only (N)" }[this.settings.hud]); }

  /** Everything the menu can do. Labels are unique: they are also what search and "recent" use. */
  private commands(): Command[] {
    const go = "Go", life = "You", play = "Play", act = "Action", sys = "System";
    return [
      { group: go, label: "Resume game", run: () => this.resumeGame() },
      { group: go, label: "Address search & teleport", main: true, also: "travel street find place city", run: () => this.addressPanel.show() },
      { group: go, label: "City map", main: true, key: "M", also: "waypoint pin minimap", run: () => this.minimap.toggle() },
      { group: go, label: "Street life", also: "nearby activity people around", run: () => this.openStreetLife() },
      { group: go, label: "Live mapped city", also: "christchurch data traffic", run: () => this.openLiveCity() },
      { group: go, label: "Return to player", key: "C", also: "recentre camera me", run: () => this.returnToPlayer() },
      { group: go, label: "Switch camera", main: true, key: "V", also: "third person city view perspective", run: () => this.toggleCamera() },
      { group: life, label: "Life & upgrades", main: true, also: "phone shop skills", run: () => this.lifePhone.show() },
      { group: life, label: "Daily life", also: "home work food sleep", run: () => this.cityLifePanel.show() },
      { group: life, label: "Mobile phone", also: "calls messages apps", run: () => this.phone.home() },
      { group: life, label: "Inventory & condition", also: "items bag health", run: () => { void import('../ui/InventoryCondition').then(m => m.showInventoryCondition(this.modal, this.sim, () => { this.setSpeed(1); this.canvas.focus(); })); } },
      { group: life, label: "Appearance", also: "hair clothes look", run: () => showHairStudio(this.modal, this.sim.player) },
      { group: life, label: "Me", key: "I", also: "inspect stats needs", run: () => this.select(this.sim.playerId) },
      { group: life, label: "Markets & wealth", also: "money invest bank stocks", run: () => this.openWealth() },
      { group: life, label: "Online market", also: "buy sell shop", run: () => this.market.show() },
      { group: play, label: "Goals & time trials", main: true, key: "K", also: "daily tiles collect milestones achievements race checkpoint", run: () => this.openGoals() },
      { group: play, label: "City missions", main: true, also: "jobs quests courier", run: () => this.openMissions() },
      { group: play, label: "Street play · games, walks & discoveries", also: "mini skill", run: () => { void import('../ui/WorldPlay').then(m => m.showWorldPlay(this.modal, this.sim, text => this.toast(text), (x, y) => this.walkTo(x, y))); } },
      { group: play, label: "All activities · betting, racing, farm, UC", also: "horse hub", run: () => this.activities.show('Hub') },
      { group: play, label: "Casino", also: "poker slots cards", run: () => this.casino.show() },
      { group: play, label: "Strip club (18+)", run: () => { this.pausedBefore = this.clock.paused; this.club.show('strip'); } },
      { group: play, label: "SALT story", run: () => { void this.openSaltStory(); } },
      { group: play, label: "Heist", also: "crew rob bank", run: () => this.heist.open() },
      { group: act, label: "Emotes", main: true, key: "G", also: "wave dance greet", run: () => this.emotes.show(true) },
      { group: act, label: "Auto-walk / cruise control", key: "Z", also: "autopilot run drive", run: () => this.toggleAuto() },
      { group: act, label: "Fight / gun controls", also: "combat weapon help", run: () => this.openCombatControls() },
      { group: act, label: "Armory & gun store", also: "weapons ammo", run: () => this.armory.show() },
      { group: act, label: "Vehicle & street workshop", also: "car tune repair", run: () => { void import('../ui/VehicleWorkshop').then(m => m.showVehicleWorkshop(this.modal, this.sim)); } },
      { group: act, label: "Photo", key: "O", also: "camera picture", run: () => this.photos.open() },
      { group: act, label: "Play together (World PIN)", also: "multiplayer friends online join", run: () => document.querySelector<HTMLElement>(".mp-btn")?.click() },
      { group: sys, label: "Save game", main: true, key: "F5", also: "load export backup", run: () => this.openSaves() },
      { group: sys, label: "Settings", main: true, also: "graphics sound controls keys", run: () => this.openSettings() },
      { group: sys, label: "Display: full, light or clean", key: "N", also: "hud hide ui screen", run: () => this.cycleHud() },
      ...(fullscreenAvailable() ? [{ group: sys, label: "Full screen", run: toggleFullscreen }] : []),
      { group: sys, label: "Sound on or off", also: "mute audio music", run: () => this.soundBtn.click() },
      { group: sys, label: "Help", also: "keys how to play", run: () => this.openHelp() },
      { group: sys, label: "Event log", key: "L", run: () => this.log.toggle() },
      { group: sys, label: "Event replay", run: () => this.replay.show() },
      { group: sys, label: "AI brains", also: "model ollama", run: () => this.openBrains() },
      { group: sys, label: "Developer console", key: "`", run: () => this.dev.toggle() },
      { group: sys, label: "Back to MosaicScope", also: "exit home website", run: () => { this.autoSave(); location.href = "/"; } },
    ];
  }
  /** Keep walking the way you face, or hold the current speed in a car, until you steer it off. */
  private auto = false; private autoSpeed = 0;
  private toggleAuto(on = !this.auto): void {
    const p = this.sim.player; if (on === this.auto) return; this.auto = on;
    if (on && p.inCar >= 0) { const v = this.sim.vehicles[p.inCar]; this.autoSpeed = Math.max(4, Math.hypot(v.vx ?? Math.cos(v.heading) * v.speed, v.vy ?? Math.sin(v.heading) * v.speed)); }
    if (on && this.clock.paused) this.setSpeed(1);
    this.toast(on ? p.inCar >= 0 ? `Cruise control at ${Math.round(this.autoSpeed * 7.2)} km/h · brake to cancel` : "Auto-walk on · steer or stop to cancel" : p.inCar >= 0 ? "Cruise control off" : "Auto-walk off");
  }

  private buildBar(): HTMLElement {
    this.menu = new GameMenu(this.commands(), () => this.settings.recent, label => { this.settings.recent = [label, ...this.settings.recent.filter(l => l !== label)].slice(0, 4); this.persistSettings(); }, () => { this.dev.toggle(false); this.emotes.show(false); }, () => this.canvas.focus({ preventScroll: true }));
    this.clockEl = h("div.clock");
    this.speedEls = [[0, "Ⅱ"], [1, "▶"]].map(([v, label]) => h("button", { "data-speed": v, "aria-label": v === 0 ? "Pause" : `Speed ${v}x`, "aria-pressed": "false", onclick: () => this.setSpeed(+v), text: label }) as HTMLButtonElement);
    this.soundBtn = h("button.btn.iconbtn", { "aria-label": "Sound on/off", onclick: () => { this.settings.sound = !this.settings.sound; this.applySettings(); this.persistSettings(); } }) as HTMLButtonElement;
    const command = (label: string, icon: string, fn: () => void, cls = "", short = label) => h("button.dock-command" + cls, { onclick: fn, "aria-label": label, title: label }, [h("span", { text: icon, "aria-hidden": "true" }), h("b", { text: short })]);
    const dock = h("nav.game-dock", { "aria-label": "Game actions" }, [
      command("Address / teleport", "⌖",()=>this.addressPanel.show(), ".travel-launch", "Travel"),
      command("Nearby", "◉",()=>this.openStreetLife()),
      command("Life & upgrades", "◆", () => this.lifePhone.show(), "", "Life"),
      command("City map", "▦", () => this.minimap.toggle(), "", "Map"),
      command('Live city','◉',()=>this.openLiveCity(), '.dock-secondary'),
      command("Casino", "♠", () => { this.pausedBefore = this.clock.paused; this.casino.show(); }, ".casino-launch.dock-secondary"),
      command("Strip club", "♥", () => { this.pausedBefore = this.clock.paused; this.club.show("strip"); }, ".dock-secondary"),
      command("Daily life", "☀", () => this.cityLifePanel.show()),
      command("Missions", "◎", () => this.openMissions()),
      command("Goals", "★", () => this.openGoals()),
      command("Wealth", "$", () => this.openWealth(), ".dock-secondary"),
      command("Photo", "▣", () => this.photos.open(), ".dock-secondary"),
      command("Save", "↓", () => this.openSaves(), ".dock-secondary"),
    ]);
    this.rootEl.append(dock,this.guide.el,this.emotes.el,this.aerialCredit,this.elevationCredit);
    return h("header.bar", null, [
      h("a.brand", { href: "/", title: "Back to MosaicScope" }, [logoImg("brand-logo")]),
      this.clockEl, h("div.spacer"), h("div.seg", { role: "group", "aria-label": "Simulation speed" }, this.speedEls), this.soundBtn,
      this.menu.toggle, this.menu.el,
    ]);
  }

  private buildTouch(): HTMLElement {
    const b = (label: string, fn: () => void) => h("button", { onpointerdown: (e: Event) => { e.preventDefault(); fn(); }, text: label });
    return h("div.touch", { "aria-label": "Touch actions" }, [
      b("Pick up", () => this.act("pickup")), b("Throw", () => { this.mouse.x = innerWidth / 2 + 60; this.mouse.y = innerHeight / 2 - 20; this.throwAtSelected(); }),
      b("Swing", () => this.act("swing")), b("Talk", () => this.act("talk")),
      b("Use / Enter", () => this.interact()), b("Bandage", () => this.bandage()),
    ]);
  }

  private throwAtSelected(): void {
    const sim = this.sim, p = sim.player;
    const t = this.selected >= 0 && this.selected !== p.id ? sim.chars[this.selected] : null;
    if (t) { const pt = this.renderer.worldToScreen(t.x,t.y,0); this.mouse.x = pt.x; this.mouse.y = pt.y; this.hovered = t.id; }
    else { const a = p.facing; const pt = this.renderer.worldToScreen(p.x+Math.cos(a)*4,p.y+Math.sin(a)*4,0); this.mouse.x = pt.x; this.mouse.y = pt.y; }
    this.act("throw");
  }

  setSpeed(v: number): void {
    this.clock.speed=1;this.clock.paused=v<=0;
  }

  private padMove = { x: 0, y: 0 };
  private padButtons = new Set<number>();
  private cinema = false;
  private replay = new EventReplay(() => this.sim, () => this.renderer.cam, this.modal, () => {
    const wasPaused = this.clock.paused; this.clock.paused = true;
    return () => { this.clock.paused = wasPaused; };
  });
  private quickSave(): void {
    if (this.casino.open) { this.toast("Leave the casino to cash out before saving."); return; }
    const result = this.saves.save(this.sim, "quick");
    this.toast(result.ok ? "Quick-save complete · load it from Save" : result.error || "Could not save.");
  }
  private toggleCinema(): void {
    this.cinema = !this.cinema; this.rootEl.classList.toggle("cinema", this.cinema);
    let exit = this.rootEl.querySelector(".cinema-exit");
    if (!exit) { exit = h("button.btn.cinema-exit", { text: "Exit cinema · F9", onclick: () => this.toggleCinema() }); this.rootEl.append(exit); }
  }
  private pollGamepad(): void {
    this.padMove = { x: 0, y: 0 };
    const pad = this.settings.gamepad ? Array.from(navigator.getGamepads?.() ?? []).find(p => p?.connected) : null;
    if (!pad) { this.padButtons.clear(); return; }
    const dead = (n: number) => Math.abs(n) > 0.18 ? n : 0;
    const modal = this.modal.open || this.casino.open || this.club.open || this.luxury.open;
    if (!modal) this.padMove = { x: dead(pad.axes[0] || 0), y: dead(pad.axes[1] || 0) };
    const pressed = new Set(pad.buttons.map((b, i) => b.pressed ? i : -1).filter(i => i >= 0));
    const edge = (i: number) => pressed.has(i) && !this.padButtons.has(i);
    if (edge(9)) this.setSpeed(this.clock.paused ? this.clock.speed : 0);
    if (edge(1)) { if (this.casino.open) this.casino.close(); else if (this.modal.open) this.modal.close(); }
    if (modal && (edge(12) || edge(13) || edge(14) || edge(15))) {
      const panel = this.casino.open ? this.casino.el : this.modal.el;
      const buttons = Array.from(panel.querySelectorAll<HTMLElement>("button:not(:disabled), input, select")).filter(b => b.getBoundingClientRect().width > 0);
      const i = buttons.indexOf(document.activeElement as HTMLElement), dir = edge(12) || edge(14) ? -1 : 1;
      buttons[(i + dir + buttons.length) % buttons.length]?.focus();
    }
    if (edge(0)) { if (modal) (document.activeElement as HTMLElement)?.click(); else this.interact(); }
    if (edge(2) && !modal) this.act("throw");
    if (edge(3) && !modal) this.lifePhone.show();
    this.padButtons = pressed;
  }
  private applySettings(): void {
    const s = this.settings;
    this.rootEl.dataset.hud = s.hud; this.rootEl.classList.toggle("no-minimap", !s.minimap); this.rootEl.classList.toggle("lefty", s.lefty); this.rootEl.style.setProperty("--touch-op", String(s.touchOpacity));
    this.renderer.lookSpeed = s.lookSpeed; this.renderer.invertLook = s.invertLook; this.renderer.setPerspectiveZoom(s.followZoom);
    document.documentElement.dataset.palette = s.palette;
    document.documentElement.classList.toggle("cb", s.palette !== "standard");
    this.renderer.fakeBlood = s.fakeBlood; this.sim.fakeBlood = s.fakeBlood;
    // muting silences everything, radio included; unmuting never restarts the radio on its own
    if (this.radio) { if (!s.sound && this.radio.playing) this.radio.pause(); this.radio.setVolume(s.volume); }
    document.documentElement.style.setProperty("--ts", String(s.textScale));
    this.audio.setVolume(s.volume);
    this.audio.setSfx(s.sfx, s.sfxVolume);
    if (this.gestured && s.sound !== this.audio.enabled) this.audio.setEnabled(s.sound);
    this.soundBtn.textContent = s.sound ? "🔊" : "🔇";
    this.soundBtn.classList.toggle("on", s.sound);
    setImpactIntensity(s.gentle ? 0.55 : 1);
    this.renderer.setGpuPreference(s.quality === "ultra-ultra");
    const q = s.quality === "low" ? 0 : s.quality === "medium" ? 1 : s.quality === "high" ? 2 : (s.quality === "ultra" || s.quality === "ultra-ultra") ? 3 : this.quality;
    if (q !== this.quality || s.quality !== "auto") { this.quality = q as Quality; this.renderer.resize(this.quality); }
  }

  private zoomSaveTimer=0;
  /** Zoom whichever camera is showing: >1 moves closer. */
  private zoomBy(f:number):void {if(this.renderer.perspectiveActive){this.renderer.setPerspectiveZoom(this.renderer.perspectiveZoom/f);this.settings.followZoom=this.renderer.perspectiveZoom;clearTimeout(this.zoomSaveTimer);this.zoomSaveTimer=window.setTimeout(()=>this.persistSettings(),350);}else this.setStreetZoom(this.renderer.cam.targetZoom*f);}
  private setStreetZoom(z:number):void {this.renderer.cam.setZoom(z);if(this.focusEl.classList.contains('on'))this.focusZoom=this.renderer.cam.targetZoom;this.settings.streetZoom=this.renderer.cam.targetZoom;clearTimeout(this.zoomSaveTimer);this.zoomSaveTimer=window.setTimeout(()=>this.persistSettings(),350);}
  private persistSettings(): void { saveSettings(this.store, this.settings); }

  // ---- optional model brains (the 🧠 tab) ----
  private brainStatus = new Map<string, string>();
  private brainKeys = new Map<string, string>();
  private brains = new Map<string, LlmBrain>();
  private gguf: File | null = null;
  private brainRetry = 0;

  /** The enabled brains as backend choices. A ?llm= URL parameter adds one more, which is handy for testing. */
  private brainChoices(): [string, LlmChoice][] {
    const out: [string, LlmChoice][] = [];
    for (const id of BRAIN_IDS) {
      const b = this.settings.brains[id];
      if (!b?.on) continue;
      const p = OPENAI_COMPAT_PRESETS.find((x) => x.id === id);
      out.push([id, {
        kind: id as LlmKind,
        url: b.url || p?.url,
        model: b.model || p?.model,
        token: b.key,
        file: id === "gguf" ? this.gguf ?? undefined : undefined,
      }]);
    }
    const q = choiceFromQuery(location.search);
    if (q) out.push(["url:" + q.kind, q]);
    return out;
  }

  /**
   * Connect every enabled brain that isn't connected yet (or whose settings changed), test it, and hand the working
   * ones to the sim. Failed ones are retried every 30 s, so starting Ollama later just works.
   */
  private connectLlm(): void {
    const wanted = this.brainChoices();
    const ids = new Set(wanted.map(([id]) => id));
    for (const id of [...this.brains.keys()]) if (!ids.has(id)) { this.brains.delete(id); this.brainKeys.delete(id); }
    for (const id of [...this.brainStatus.keys()]) if (!ids.has(id)) this.brainStatus.delete(id);
    const publish = () => setLlmPool([...this.brains.values()]);
    publish();
    for (const [id, c] of wanted) {
      const key = JSON.stringify({ ...c, file: c.file ? (c.file as File).name + c.file.size : null });
      if (this.brainKeys.get(id) === key && (this.brains.has(id) || this.brainStatus.get(id)?.startsWith("connecting"))) continue;
      this.brainKeys.set(id, key);
      this.brains.delete(id);
      publish();
      if (c.kind === "gguf" && !c.file) { this.brainStatus.set(id, "drop a .gguf file"); continue; }
      this.brainStatus.set(id, c.kind === "webllm" || c.kind === "gguf" ? "connecting… (loading the model)" : "connecting…");
      llmFromChoice(c).then(async (b) => {
        if (this.brainKeys.get(id) !== key) return; // settings changed while connecting
        if (!b) { this.brainStatus.set(id, "needs a key / model / address"); return; }
        const ok = await b.test();
        if (this.brainKeys.get(id) !== key) return;
        if (ok) { this.brains.set(id, b); this.brainStatus.set(id, "connected ✓"); this.toast(`AI brain connected: ${id}`); }
        else { this.brainStatus.set(id, "not reachable (will retry)"); this.brainKeys.delete(id); }
        publish();
      });
    }
    clearInterval(this.brainRetry);
    if (wanted.length) this.brainRetry = window.setInterval(() => this.connectLlm(), 30_000);
  }

  private openBrains(): void {
    this.modal.show("AI brains", brainsBody({
      settings: this.settings,
      status: (id) => this.brainStatus.get(id) ?? (this.settings.brains[id]?.on ? "waiting…" : "off"),
      ggufName: () => (this.gguf ? this.gguf.name : ""),
      setGguf: (f) => { this.gguf = f; },
      save: () => this.persistSettings(),
      reconnect: () => this.connectLlm(),
    }), "brains");
  }

  private openSettings(): void {
    this.modal.show("Settings", [
      ...settingsBody(this.settings, (s, needsReset) => { this.settings = s; this.applySettings(); this.persistSettings(); if (needsReset) this.toast("Crowd size applies when you reset the world"); }),
      h("div.row", null, [
        h("button.btn", { onclick: () => { if (confirm("Start a fresh world? Unsaved progress is lost.")) { this.modal.close(); this.reset(Math.floor(Math.random() * 1e9)); } }, text: "New world (new seed)" }),
        h("button.btn", { onclick: () => { this.modal.close(); this.reset(); }, text: "Restart this world" }),
        h("button.btn", { onclick: () => { this.settings.tutorialDone = false; this.modal.close(); this.tutorial(0); }, text: "Replay tutorial" }),
        h("button.btn", { text: "Cinema mode", onclick: () => { this.modal.close(); this.toggleCinema(); } }),
      ]),
    ], "settings-panel");
  }

  private openSaves(): void {
    const slots = ["resume", "quick", "1", "2", "3"];
    const body = h("div.slots");
    const msg = h("p", { "aria-live": "polite" });
    const render = () => body.replaceChildren(...slots.map((s) => {
      const info = this.saves.info(s);
      return h("div.slot", null, [
        h("div", null, [h("b", { text: `Slot ${s}` }), h("small", { text: info ? `${info.savedAt === "corrupted" ? "damaged" : new Date(info.savedAt).toLocaleString()} · day time ${fmtHour((this.sim.env.startHour + info.tick / 3600) % 24)}` : "empty" })]),
        h("button.btn", { onclick: () => { const r = this.saves.save(this.sim, s); msg.textContent = r.ok ? `Saved to slot ${s} (${Math.round(r.bytes / 1024)} KB).` : `Couldn't save: ${r.error}`; msg.className = r.ok ? "" : "err"; render(); }, text: "Save" }),
        h("button.btn", { disabled: !info, onclick: () => this.load(s, msg), text: "Load" }),
        h("button.btn", { disabled: !info, onclick: () => this.exportSave(s, msg), text: "Export" }),
        h("button.btn", { onclick: () => this.importSave(s, msg, render), text: "Import" }),
      ]);
    }));
    render();
    this.modal.show("Save & load", [h("p", { style: { color: "var(--dim)" }, text: "Saves live in this browser only (local storage). They keep everyone's memories, friendships, grudges and toys." }), body, msg]);
  }

  /** Download a slot's save as a .json file. */
  private exportSave(slot: string, msg: HTMLElement): void {
    const raw = this.saves.raw(slot);
    if (!raw) { msg.textContent = "There is no save in that slot."; msg.className = "err"; return; }
    const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `mosaics-save-${slot}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    msg.textContent = `Exported slot ${slot}.`; msg.className = "";
  }

  /** Load a .json save file into a slot, after checking it is a valid save. */
  private importSave(slot: string, msg: HTMLElement, done: () => void): void {
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".json,application/json";
    input.onchange = () => {
      const file = input.files?.[0]; if (!file) return;
      file.text().then((t) => {
        try { this.saves.importRaw(slot, t); msg.textContent = `Imported into slot ${slot}.`; msg.className = ""; done(); }
        catch (e) { msg.textContent = `Couldn't import: ${(e as Error).message}`; msg.className = "err"; }
      });
    };
    input.click();
  }

  private load(slot: string, msg: HTMLElement): void {
    try {
      const sim = this.saves.load(slot, this.lifeFlags);
      this.swapSim(sim);
      msg.textContent = `Loaded slot ${slot}.`; msg.className = "";
      this.modal.close(); this.toast("World loaded");
    } catch (e) {
      msg.textContent = e instanceof SaveError ? e.message : "That save couldn't be loaded (it may be damaged)."; msg.className = "err";
      console.warn(e);
    }
  }

  reset(seed?: number): void {
    const sim = new Simulation({ cityMap:'christchurch',trafficCars:750,pathsPerTick:2,seed: seed ?? this.sim.cfg.seed, backgroundCount: Math.min(this.settings.density * 4, 900) }, {}, this.lifeFlags);
    this.swapSim(sim);
    this.toast(seed !== undefined ? `New world · seed ${seed}` : "World restarted");
  }

  private swapSim(sim: Simulation): void {
    sim.fakeBlood = this.settings.fakeBlood;
    this.dialogue.close();
    this.replay.stop();
    this.sim = sim; this.aimPoint = null; this.minimap.reset();
    this.renderer.setSim(sim);
    void this.cityPanel.refresh(true);
    this.audio.attach(sim);
    this.select(-1); this.moveTarget = null; this.pendingTalk = -1;
    this.bindSim();
    this.clock.tick = sim.tick;
  }

  private openEquippedWeapon():void{
    this.modal.show('Equipped gun · live action',[liveWeaponMechanism({
      state:()=>{const p=this.sim.player,def=p.hand>=0?this.sim.toys[p.hand]?.def??'':'',base=def==='golden_pistol'?'pistol':def,load=p.combat?.load??'standard',key=load==='standard'?base:base+':'+load;return{def,action:p.weaponAction,tick:this.sim.tick,rounds:p.combat?.ammo[key]??0,status:(p.combat?.reloadUntil??0)>this.sim.tick?'Reloading':p.phys!==Phys.OK?'Recovering':'Ready'};},
      fire:()=>{const p=this.sim.player,old=this.mouse;const aim=this.renderer.worldToScreen(p.x+Math.cos(p.facing)*8,p.y+Math.sin(p.facing)*8,0);this.mouse={...old,x:aim.x,y:aim.y};this.act('throw');this.mouse=old;},
      focus:()=>{this.modal.close();this.renderer.cam.follow=this.sim.playerId;this.renderer.cam.frameStreet();},
    })],'activities');
  }

  private openCombatControls():void{
    const p=this.sim.player,k=this.settings.keys,key=(v:string)=>v===' '?'Space':v.toUpperCase();
    const combat=p.combat??={style:'jab',xp:0,ammo:{},vest:0,helmet:0};
    const styles=h('div.combat-styles',{'aria-label':'Fighting style'},Object.entries(UNARMED).map(([id,m])=>h('button.btn',{text:m.name+(combat.xp<m.xp?` · ${m.xp} XP`:''),disabled:combat.xp<m.xp,'aria-pressed':combat.style===id,onclick:()=>{combat.style=id as typeof combat.style;this.modal.close();this.canvas.focus({preventScroll:true});this.toast(`${m.name} selected · Space attacks nearby people`);}})));
    const row=(title:string,text:string)=>h('article.ax-card',null,[h('h3',{text:title}),h('p',{text})]);
    this.modal.show('Fight / gun controls',[
      h('p.ax-status',{text:'Tap or click to place the crosshair, then fire. Get close for melee. Close this panel to resume play.'}),
      h('div.combat-actions',null,[h('button.btn.acid',{text:'Open armory / equip weapons',onclick:()=>this.armory.show()}),h('button.btn',{text:'Inspect equipped gun',onclick:()=>this.openEquippedWeapon()})]),
      h('h3',{text:'Choose your unarmed style'}),styles,
      h('div.ax-grid',null,[
        row('Fighting',`${key(k.swing)} attacks with your selected style or held melee weapon. On mobile, tap the named attack button (Jab, Slap, Shove or Strike). Empty your hands to use unarmed moves.`),
        row('Guns',`${key(k.throw)} or right-click fires your equipped gun. Space also fires a held gun. Hold it for automatic fire with an SMG; tap for semi-auto guns. On mobile, tap Fire; hold Fire with an SMG. Tap or left-click a person or position to place the crosshair, then fire. Right-click aims and fires immediately; hold and move it to track. WASD moves; C returns the camera to you.`),
        row('Tank cannon',`While driving a tank, ${key(k.throw)} fires the cannon. On mobile, tap Cannon. The cannon needs shells and has a cooldown between shots.`),
        row('Equipment and ammunition',`${key(k.pickup)} picks up nearby equipment. ${key(k.drop)} drops the held item. Use Armory & gun store to buy or equip a weapon, choose an ammunition load and refill its reserve. Magazines reload automatically; an empty reserve needs ammunition.`),
        row('Injuries and protection',`${key('b')} bandages bleeding. Armour protects covered areas and wears down. Moving, repeated shots and arm injuries reduce aim. Heavy gear slows walking. Attacks can cause injuries, witnesses and police pursuit.`),
      ]),
      h('details.combat-extra',null,[h('summary',{text:'Weapon mechanism and accessories'}),weaponMechanism(p.hand>=0?this.sim.toys[p.hand]?.def:'pistol'),accessoryControls(p)]),
      h('button.btn',{text:'Browse reaction animations',onclick:()=>this.modal.show('Reaction catalogue',[reactionCatalogue(this.sim.player)],'activities reaction-modal')}),
    ],'activities combat-controls');
  }

  private openHelp(): void {
    this.modal.show("How to play", [
      h("p", { text: "This is the Mosaics' world: Tiles, Glitter and the crew from the bottom of mosaicscope.co.nz, plus hundreds of locals. Everyone has needs, moods, memories and opinions. Nothing is scripted: fights, friendships, rumours and parties come out of what people actually see and do." }),
      h("button.btn",{text:"Fight / gun controls",onclick:()=>this.openCombatControls()}),
      keysList(this.settings.keys),
      h("p", { style: { color: "var(--dim)" }, text: "Tip: throw a ball near someone and watch who gets blamed. Open the Log to see why things happened." }),
    ]);
  }

  private tutorial(step: number): void {
    const touchUI = TouchControls.wanted();
    const steps: [string, string][] = [
      ["Welcome to <i>our world</i>", "You're the stranger in white and red. Tiles, Glitter and the rest of the Mosaics live here with a few hundred locals. Nothing is scripted."],
      ["Move & look", touchUI ? "Tap the ground to walk there. Use + and \u2212 to adjust the view. Tap anyone to see what they're feeling, what they remember and who they can't stand." : "WASD or arrow keys to walk, or click the ground. Drag to pan, scroll or pinch to zoom. Click anyone to see what they're feeling, what they remember and who they can't stand."],
      ["Toys", "E picks up the nearest toy. F (or right-click) throws it at your cursor, Space swings a foam sword. Hits have consequences: people remember who threw what."],
      ["Talk", "T talks to the nearest person. They only know what they've seen or heard, and they'll tell you where they heard it. Press L for the event log, and ? for all controls."],
    ];
    const [title, text] = steps[step];
    const h2 = h("h2"); h2.innerHTML = title; // static, trusted markup
    const next = step < steps.length - 1;
    this.modal.show("Tutorial", [
      h("p.step", { text: `${step + 1} / ${steps.length}` }), h2, h("p", { text }),
      h("div.row", null, [
        h("button.btn.red", { onclick: () => { if (next) this.tutorial(step + 1); else { this.settings.tutorialDone = true; this.persistSettings(); this.modal.close(); } }, text: next ? "Next" : "Let's go" }),
        h("button.btn", { onclick: () => { this.settings.tutorialDone = true; this.persistSettings(); this.modal.close(); }, text: "Skip" }),
      ]),
    ], "tut");
    // on a phone the tutorial floats at the top and lets taps through, so the joystick works under it
    this.modal.el.classList.toggle("touch-tut", touchUI);
  }
}
