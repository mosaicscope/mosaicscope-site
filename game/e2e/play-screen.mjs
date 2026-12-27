// The playing screen: gestures, menu search, goals, emotes, auto-walk, cruise and the display levels, on a phone and a desktop.
// Usage: node e2e/play-screen.mjs [url]   (CHROMIUM=/path/to/chrome to override the browser)
import { chromium } from "playwright-core";
const url = process.argv[2] || "http://127.0.0.1:4173/world/", ok = (v, m) => { if (!v) throw Error(m); };
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || "/opt/pw-browsers/chromium" });
const open = async (options) => {
  const ctx = await browser.newContext(options), page = await ctx.newPage(), errors = []; page.setDefaultTimeout(12000); page.on("pageerror", e => errors.push(e.message));
  await page.route("**/api/**", r => r.fulfill({ status: 503, json: { error: "Offline test" } })); await page.goto(url);
  for (const name of ["Start new game", "Start my story"]) await page.getByRole("button", { name, exact: true }).click();
  await page.waitForFunction(() => window.__mosaics?.sim?.tick > 5);
  await page.evaluate(() => { const g = window.__mosaics, s = g.sim; g.modal.close(); s.world.mapped = undefined; s.world.tiles.fill(17); s.world.blocked.fill(0); for (const c of s.chars) if (c !== s.player) Object.assign(c, { x: 3, y: 3, px: 3, py: 3, vx: 0, vy: 0 }); s.vehicles = []; Object.assign(s.player, { x: 50, y: 50, px: 50, py: 50, inCar: -1, inside: -1, phys: 0, stunUntil: 0 }); s.rebuildHash(); g.setSpeed(1); });
  return { ctx, page, errors, get: f => page.evaluate(f) };
};
const phone = async () => {
  const { ctx, page, errors, get } = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), cdp = await ctx.newCDPSession(page), touch = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
  const pinch = async () => { await touch("touchStart", [{ x: 230, y: 300, id: 1 }, { x: 290, y: 420, id: 2 }]); for (let i = 1; i <= 8; i++) await touch("touchMove", [{ x: 230 - i * 3, y: 300 - i * 9, id: 1 }, { x: 290 + i * 3, y: 420 + i * 9, id: 2 }]); await touch("touchEnd", []); };
  const zoom = await get(() => window.__mosaics.renderer.cam.targetZoom); await pinch(); ok(await get(() => window.__mosaics.renderer.cam.targetZoom) > zoom * 1.2, "Pinch does not zoom the city view");
  await page.getByRole("button", { name: "More", exact: true }).click(); await page.getByRole("menuitem", { name: "Camera", exact: true }).click(); await page.waitForTimeout(500); ok(await get(() => window.__mosaics.renderer.perspectiveActive), "Camera item does not switch view");
  const far = await get(() => window.__mosaics.renderer.perspectiveZoom); await pinch(); ok(await get(() => window.__mosaics.renderer.perspectiveZoom) < far, "Pinch does not zoom third person");
  const heading = await get(() => window.__mosaics.renderer.perspectiveHeading); await touch("touchStart", [{ x: 240, y: 380, id: 3 }]); for (let i = 1; i <= 8; i++) await touch("touchMove", [{ x: 240 + i * 15, y: 380, id: 3 }]); await touch("touchEnd", []); await page.waitForTimeout(150);
  ok(Math.abs(await get(() => window.__mosaics.renderer.perspectiveHeading) - heading) > 0.3, "Dragging does not turn the camera"); ok(!await get(() => window.__mosaics.moveTarget), "A look drag also walked the player");
  // stick and camera at the same time
  const x0 = await get(() => window.__mosaics.sim.player.x + window.__mosaics.sim.player.y), stick = await page.locator(".tc-base").boundingBox(), s = { x: stick.x + stick.width / 2, y: stick.y + stick.height / 2, id: 4 }, before = await get(() => window.__mosaics.renderer.perspectiveHeading);
  await touch("touchStart", [s]); await touch("touchMove", [{ ...s, y: s.y - 45 }]); await touch("touchStart", [{ ...s, y: s.y - 45 }, { x: 300, y: 380, id: 5 }]); for (let i = 1; i <= 6; i++) { await touch("touchMove", [{ ...s, y: s.y - 45 }, { x: 300 - i * 15, y: 380, id: 5 }]); await page.waitForTimeout(40); }
  const both = await get(() => ({ moved: window.__mosaics.sim.player.x + window.__mosaics.sim.player.y, heading: window.__mosaics.renderer.perspectiveHeading })); await touch("touchEnd", []); ok(Math.abs(both.moved - x0) > 0.05 && Math.abs(both.heading - before) > 0.2, "Cannot walk and look together " + JSON.stringify({ x0, before, both }));
  // the middle of the screen stays empty
  const covered = await get(() => { let n = 0; for (let y = 150; y < 600; y += 25) for (let x = 20; x < 390; x += 25) { const e = document.elementFromPoint(x, y); if (e && e.id !== "world") n++; } return n; }); ok(covered === 0, covered + " points in the middle of the screen are covered");
  ok(!await page.getByRole("button", { name: "Multiplayer world PIN" }).isVisible(), "World PIN still floats over the game");
  await get(() => { const g = window.__mosaics; g.settings.hud = "clean"; g.applySettings(); }); ok(!await page.locator(".hud").isVisible() && !await page.locator(".minimap").isVisible() && await page.getByRole("button", { name: "Menu", exact: true }).isVisible() && await page.locator(".tc-base").isVisible(), "Clean view hides the wrong things");
  ok(!errors.length, errors.join("\n")); await ctx.close();
};
const desktop = async () => {
  const { ctx, page, errors, get } = await open({ viewport: { width: 1280, height: 760 } });
  const rects = await get(() => [".bar .clock", ".hud", ".minimap", ".radio", ".game-dock", ".hint"].map(q => document.querySelector("#ui " + q)?.getBoundingClientRect()).filter(r => r?.width).map(r => [r.left, r.top, r.right, r.bottom])); rects.forEach((a, i) => rects.slice(i + 1).forEach(b => ok(Math.min(a[2], b[2]) <= Math.max(a[0], b[0]) || Math.min(a[3], b[3]) <= Math.max(a[1], b[1]), "HUD pieces overlap " + JSON.stringify([a, b]))));
  await page.getByRole("button", { name: "Menu", exact: true }).click(); ok(await page.locator(".game-menu").evaluate(e => e.scrollHeight <= e.clientHeight + 1), "The menu needs scrolling"); await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k"); await page.keyboard.type("trial"); await page.keyboard.press("Enter"); await page.getByRole("dialog", { name: "Goals & time trials" }).waitFor(); await page.getByRole("button", { name: "Trials", exact: true }).click(); await page.getByRole("button", { name: "Start sprint" }).click();
  ok(await get(() => !!window.__mosaics.sim.worldFun.goals.trial), "Time trial did not start"); await page.locator(".guide-pill", { hasText: "Checkpoint 1/" }).waitFor(); await page.getByRole("button", { name: "Clear waypoint" }).click(); ok(await get(() => !window.__mosaics.sim.worldFun.goals.trial), "Trial cannot be dropped");
  await page.keyboard.press("g"); await page.keyboard.press("2"); await page.waitForTimeout(200); ok(await get(() => window.__mosaics.sim.player.anim.pose) === "dance", "Emote did not play");
  await get(() => { window.__mosaics.sim.worldFun.poseUntil = 0; }); const at = await get(() => ({ x: window.__mosaics.sim.player.x, y: window.__mosaics.sim.player.y })); await page.keyboard.press("z"); await page.waitForTimeout(900); const to = await get(() => ({ x: window.__mosaics.sim.player.x, y: window.__mosaics.sim.player.y })); ok(Math.hypot(to.x - at.x, to.y - at.y) > 0.5, "Auto-walk does not walk"); await page.keyboard.down("s"); await page.waitForTimeout(200); await page.keyboard.up("s"); ok(!await get(() => window.__mosaics.auto), "Steering does not cancel auto-walk");
  await page.keyboard.press("n"); ok(await page.locator("#ui").getAttribute("data-hud") === "light" && !await page.locator(".game-dock").isVisible(), "Light display keeps the dock"); await page.keyboard.press("n"); await page.keyboard.press("n");
  ok(!errors.length, errors.join("\n")); await ctx.close();
};
try { const done = await Promise.allSettled([phone(), desktop()]); for (const d of done) if (d.status === "rejected") { console.error(d.reason); process.exitCode = 1; } if (!process.exitCode) console.log("PASS play screen on phone and desktop"); } finally { await browser.close(); }
