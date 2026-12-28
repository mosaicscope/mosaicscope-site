# Changelog

## Unreleased

### Rendering, menus, goals and a clear phone screen
- The city view and third person render at the screen's real resolution, and lower sharpness before detail when a device struggles.
- Third person has a turnable camera, smooth walking, a sky with sun, moon, stars and haze, sunlit walls, and night with street lamps and lit windows. The city view's night is neutral and keeps you readable, and buildings in front of you become a faint outline.
- One searchable menu (Ctrl+K or /) replaces the long lists. Settings are tabbed.
- New: daily goals, milestones, hidden tiles, foot and car time trials, waypoints with a guide, emotes, auto-walk, cruise, and full / light / clean display levels.
- Phones: the middle of the screen stays empty in play. Pinch to zoom, drag to look, walk and look together, left-handed stick, and adjustable button opacity.
- `e2e/play-screen.mjs` checks these on a phone and a desktop.

### 23 October 2026: live districts, persistent crush, casino rooms, driving and building life
- Added a **Live city** dock/menu entry, direct access to real mapped Christchurch, worldwide city selection, and twenty functional street tools. Added MET Norway weather models worldwide, NZTA highway notices in New Zealand and TfL road disruptions in London, with provider/time/coverage attribution and explicit unavailable states. Vehicles and pedestrians remain simulated.
- Map selection prioritizes water and preserves both road and pedestrian networks. River centre-lines use OSM geometry with explicitly estimated widths when no width tag exists. A verified Christchurch snapshot remains available when the map service fails.
- Vehicle impacts retain up to eight local crush fields across saves. Subdivided metal surfaces change shape and shading; body fittings and lamp mounts sample the same deformation. Individual panel repairs clear their own crush history. Mapped traffic retains damage across frames and district revisits.
- Authored 23 distinct body families across the new four-wheel fleet. Normal parking and regional streets expose more models; old saves refresh only untouched, unowned background cars.
- Replaced the old flat spectator strip in blackjack, slots and video poker with native isometric rooms, occupied cabinets, bar/lounge activity, live cards/reels/held cards, room cameras and accessible game controls. Seated joints now use the chair's world plane. Crash Flight remains 2D.
- Combined the driving chat's Road/Sport/Drift/Trail modes, drivetrain/surface grip, automatic gears/RPM, drift chains, shared chassis contact geometry, tyre smoke/spray/dust and integrated engine sound.
- Combined the building chat's 60 authored occupant/activity tracks, animated window details, signs, lighting and rooftop activity in both the main world and mapped districts.
- Validation and data provenance are recorded in [LIVE-CITY-RELEASE.md](LIVE-CITY-RELEASE.md). This is a tuned 2.5D game simulation, with partial public road-data coverage; it does not claim a universal live traffic feed, engineering-grade crash physics or guaranteed frame rates on every device.

### Upgrade roadmap and game interface
- Added 77 purchasable upgrades across skills, crew, home, money, city, style and the Mosaics (roadmap items 12–77 and 89–99).
- Wired purchases into throwing, stealth, food, repair costs, justice, shifts, savings, businesses, crew healing, transport, stash storage, photo filters and animated world effects.
- Added crew recruitment, loyalty, titles, backup, portraits, an animal companion and an original album track unlocked through crew activities.
- Added gamepad controls, palette and device presets, control presets, F5 quick-save, F9 cinema mode, tab auto-pause, minimap pins and recorded event-chain playback. Existing save export/import and text scaling remain available.
- Rebuilt the city HUD and action dock, life dashboard and upgrade browser for desktop and touch screens.
- Rebuilt the Tessera casino lobby and navigation with table cards, wallet and session totals, recent results and mobile layouts. Active rounds must finish before changing tables or leaving.
- Save format v8 migrates existing games and retains purchases and crew progress.


### Batch 1: real life
- Sleep and fatigue affect mood, work safety and driving risk.
- Diet and hunger track meal quality, hunger and weight.
- Injuries recover over time and can leave scars.
- Children progress through childhood, teen and adult stages.
- Weekly budgets cover rent, power, phone and groceries; shortfalls become arrears.
- Savings earn weekly interest.
- Job applications return seeded offers or rejections.
- Shifts produce gross pay, tax and take-home payslips.
- Renting includes bond, rent rises and inspections.
- Driver licences progress from learner to restricted to full through practice and tests.
- WOF and registration expire; driving out of compliance can bring a fine and court review.
- School study earns credits for seeded exams and grades.
- Gifts build on existing character relationships.
- Birthdays create annual milestones and support gifts.
- Council rates accrue and street-bin stock is collected weekly.
- Local voting records election participation.
- Gym sessions improve fitness with a recovery cooldown.
- Cooking uses groceries to improve hunger and energy.
- All 18 systems have default-on switches, saved state and focused tests.
- Sound mix with tact: a central mix rule so the street never piles up. Footsteps are yours plus at most the nearest one or two others (muted taps, close only), crashes and horns beat doors and clinks, which beat footsteps and birds, with hard caps and spacing, a quieter world-sound bus under the music, fewer engines, softer weather and crowd beds, and a short duck of the ambience on big sounds. The older effects obey the same rule. Tighter 2D falloff.
- Hunter: every shop type gets its own tiny door jingle (17 of them, original), puddle splashes and wet footsteps in heavy rain, drip echoes off awnings, and a faint distant train that rumbles and clacks past every ~95s, louder near the airport (the nearest thing the city has to a station) with a long horn on arrival. All procedural, on the world-sound bus (J mutes).
- Hunter S Bombson's in-world sound layer (`src/audio/Diegetic.ts`, all synthesised, no samples): footsteps by surface (pave, road, grass, sand, court, gravel, wood and tile indoors, splashier in the rain), engines for all 12 car classes with gears and doppler as they pass, V8 burble and JDM pops, horns, police yelp and ambulance hi-lo sirens, crashes, car doors and ignition, rain, wind and thunder, birds by day (sparrow, warble, a tui) and crickets by night, distant traffic and crowd murmur that follow the camera and how busy the area is, shop bells and door latches, cans clinking, bin rummaging, the Avon Recycling Centre's machinery and coin drop, fountains, a food-truck sizzle, fridge hum in the cafes and diners, bass leaking through club walls, Terrance's clipped red-guy voice. Indoors the outside world is muffled; the 2D street view gets a flatter side-on mix. It has its own mute (J) and "World sound volume" setting, separate from the soundtrack (N mutes music only), a capped voice count and a smaller pool on phones.
- Lil Wooski scores the game (chill lofi: slow, warm, soft, no sharp sounds): ten scene themes (chase, Terrance, nightlife, recycling centre, Studio, interiors, 2D street, rain, dawn, city) with leitmotifs for Terrance, the Studio, the recycling centre, the cops and the club, 2-bar scene holds with riser/fall sweeps, an `inspo.json` Chris can edit to art-direct moods, and live Christchurch weather/time (free Open-Meteo via `/api/vibe`, clock fallback) that only ever bends the audio. See `docs/LIL_WOOSKI.md`.
- Photo mode (O or the Photo button): freeze the view, pick one of six filters and one of five original polaroid frames (Harbour Cream, Port Hills Dusk, Tape & Biro, Neon Kerb, Mosaic Tile), caption it, snap it or save a PNG. The gallery has a Polaroid spot on a red mat. Pictures pin to the Reputation wall in your villa's hallway (latest eight, plus a standing title), and notable moments (kisses, crashes, arrests, big recycling returns) are photographed automatically and the best hang framed on the gallery's Best moments wall. The album is stored under its own key, so it survives new worlds (`content/photos.ts`, `render/PolaroidArt.ts`, `ui/Photos.ts`).
- Street litter and recycling: cans, bottles, wrappers and cups on the pavements (messier round clubs, alleys and food streets), street bins by doors and benches, and the Avon Recycling Centre on Cashel Mall. Pick up cans and bottles (E), rummage bins, then cash them in at the centre: 10c a can, 20c a bottle, 25% bonus for 20+. Cleaners tidy up, litter persists in saves (no version bump).
- 2D street view: restyled as a gritty pixel-art brick alley (cobbles, bins, cans, puddles, lamp pools, chunky outlined people). Fixed people vanishing: the old filter was a hard +/-1.6 depth band plus a nearest-7 cut; now a wide band with a soft fade, hysteresis on the cap and smoothed positions (`render/Street2D.ts`, `tests/street2d.test.ts`).
- Interiors: 16 more places get their own floor plan so each feels like what it is: cafe, bakery, pizza, sushi, fish and chips, dairy, toy shop, sports shop, pawn shop, record shop, fuel station, barber, gym, nightclub, gallery and car dealership. Shop counters open the shop panel; the gallery and dealership desks open theirs. Only the Studio still uses the generic shopfront.
- Terrance the overcoder: a completely red NPC who always stands in front of the Studio. Talk to him for the latest changes and any team drama, read from `src/content/terrance-feed.json` (refresh with `npm run terrance`). He never wanders.
- Cars: 25 new vehicle classes (37 total) so the street stops looking like the same four cars. Everyday: kei mini, wagon, minivan, coupe, roadster, retro bug, EV, banger with rust and a mismatched door, camper with a pop-top. Work: double-cab ute, flatdeck, tradie van with ladder, ice-cream van, post van, tow truck, rubbish truck, Metro bus, hearse, fire engine. Performance: hot hatch, rally, lowrider, hot rod with flames, stretch limo, 4x4 with a spare wheel. Parody names only, 16 are for sale at the dealership.

## 0.4.0

- Cars: 25 new vehicle classes (37 total) so the street stops looking like the same four cars. Everyday: kei mini, wagon, minivan, coupe, roadster, retro bug, EV, banger with rust and a mismatched door, camper with a pop-top. Work: double-cab ute, flatdeck, tradie van with ladder, ice-cream van, post van, tow truck, rubbish truck, Metro bus, hearse, fire engine. Performance: hot hatch, rally, lowrider, hot rod with flames, stretch limo, 4x4 with a spare wheel. Parody names only, 16 are for sale at the dealership.
- Clinical layer: 249 evidence-tagged studies (`mind/Evidence.ts`), stress, anxiety, depression, trauma and a rare psychosis spectrum with genetic liability from families (`Psychopathology.ts`, `Kin.ts`), whanau support and stigma (`Whanau.ts`), care pathways, Putahi Mental Health Unit. Saves are now v6 (v5 migrates).
- Interiors: enterable interiors with props and people (hospital, Putahi, police, bank, office, apartments, house, hotel); other kinds use a generic shopfront until more are written.
- Zoo: visitors react to the animals you own.
- Mobile: zoom rescue on rotation, pinch/double-tap zoom blocked.
- Smoke test accepts the interior overlay for the police station.

## 0.3.0: the living city (2026-10-13)

- **Roads and traffic.** 4-lane roads (left-hand traffic), lane choice and changes, stop lines, give-way rules, pedestrian signals (people cross on the green man), a 164-tile map with clubs and a zoo placed in real Christchurch blocks.
- **Places.** The Pink Pukeko (comic strip club with the money-gun "make it rain" game, ownership and income), the Velvet Rooms (innuendo-only lounge), Velvet & Co. Luxury (property, rides, 18 animals), the Velvet Zoo, an HD casino (blackjack, European roulette, pokies, 9/6 video poker), the airport (tickets, check-in, x-ray, flights, six cities) and a travel log in Your Empire.
- **Stories.** The Famiglia (five chapters), 17 further missions across Mannequin Mike, Sir Ponsonby Velvet, the Night Kiwi, Dr Quakenstein, the zookeepers and Roastie Malone, contract hits, roast battles, burger shifts, pickpocketing, hold-ups, shoplifting, cartoon firearms (black market, gunfire crime, armed police, rare turf wars).
- **Dialogue.** About 15,500 lines of authored call-and-response exchanges, picked by time, weather, place, role, mood, relationship and recent events; paced by reading time; cute rounded bubbles heard only within about 4 tiles.
- **Phones.** Floating analog stick, a contextual action button, side buttons, a ⋯ sheet with every PC action, a slim menu bar, tucked HUD and radar, crossfaded 2D/3D.
- **Graphics.** Procedural material textures, ambient occlusion, a 2D street view (V), a police helicopter, an **Ultra** quality tier (2x textures with weathering and baked bump lighting, supersampled ground, native resolution, cinematic grade).
- **Life.** Time-away consequences (you get skinny and hungry, rent comes out, the crew misses you), calm everyday-life pacing, 50 crowd styles, natural passing and pace, focus mode, family phone calls.
- **Minds.** NPCs have psychologically grounded minds (see docs/MINDS.md).
- **Robustness.** A crash-proof main loop with a recovery panel, a chaos soak test, locked stats endpoint (`STATS_KEY`), anonymous play-time stats, a daily caretaker agent (Mark) that proposes improvements through pull requests.

## 0.2.0: the city (2026-10-12)

- **Christchurch.** The world is now central Christchurch inside the Four Avenues: real street names in their real order (Deans Ave … Madras St, Bealey Ave … Moorhouse Ave) and landmarks in the right blocks, including Hagley Park, the Botanic Gardens and the Avon, Cathedral Square, Victoria Square, the Arts Centre, Cashel Mall, the hospital, the police station and the SALT District, plus an airport. Street names are painted on the roads, the HUD shows street and district, a GTA-style district title fades in, and a radar minimap and full map (M) are added. In production the full map draws real OpenStreetMap streets via the new `/api/chch-map` Pages Function (© OpenStreetMap contributors, ODbL).
- **Buildings.** Proper storeys (tall shopfront ground floors, flats and offices above) with striped awnings, glass curtain walls, brick flats with balconies, gabled houses with chimneys, parapets, rooftop plant and water tanks, neon trim that glows after dark, and a smooth perspective cutaway that dissolves only what stands between the camera and you.
- **Cars.** Lofted 3D models with per-face lighting, raked glass, pillars, spoked wheels, liveries, light bars, wings, racing stripes and neon underglow. There are 12 classes with parody names, lane traffic with lights, driving, carjacking, crashes, towing, a dealership, Pay 'n' Spray at the fuel station, and a police helicopter with a searchlight at 3+ stars.
- **Life.** Cash in NZD, shops, food, pawning and barter. A full casino (blackjack, European roulette, Jacks or Better 9/6, and a pokie with an exact 92.54% RTP). Crime with witnesses, police, arrests and wanted stars; graffiti and cleaners; wounds, bleeding, bandages, collapse and hospital (nobody dies); romance, dates, affairs and gossip (off-screen, adults only).
- **People.** Unique names and faces, roles with workplaces and homes, and new parody characters: the Famiglia Tessera, Roastie Malone the roast comic, Sir Ponsonby Velvet and his VELVET models, the Night Kiwi, Dr Quakenstein, ski bunnies, smugglers and zookeepers.
- **Dialogue.** About 4,000 lines of authored call-and-response exchanges, picked by time, weather, place, roles, moods, relationships and recent events, never repeated between the same pair, and paced by reading time. Speech bubbles are calmer: only the three nearest conversations are heard.
- **Focus mode.** Important moments (being mugged, busted, crashing, a kiss, talking to someone) get letterbox bars, a vignette, a push-in and a caption. Family members phone you with branching calls.
- **Character cards.** Who they are, what they're doing, how they feel about you and a few fun facts; the detail lives behind "More".
- **MosaicScope.** Billboards carry the real logo and one short line, and click through to the site; the crew plug real Instagram posts and the real price list.
- **Saves.** v4, carrying cars, graffiti, tills, crime records and bookings; v3 saves migrate.
- **Fixes.** Dates no longer deadlock when both partners lead; repeat 111 calls no longer delay the ambulance; nobody can be pushed off the map edge; movers behind tall buildings sort correctly; keys work while a dev-panel checkbox has focus.

## 0.1.0: first playable world (2026-10-12)

- New: the Mosaics' world at `/world/`, a separate static page built from `game/` into `world/`. The only main-site change is that the footer easter egg's "Our world · coming soon" sign is now a link ("Our world · step inside").
- Simulation core: fixed-step clock, seeded RNG with savable state, typed config budgets, feature flags.
- World: seeded district generator with a connectivity guarantee, budgeted A* navigation with a request queue, uniform-grid spatial hash.
- Characters: player, 10 principal Mosaics (from the site's crew), 80 regulars, 420 background locals; dynamic simulation LOD with promotion and demotion that preserves state.
- AI: hierarchical state machine, 21 utility goals, GOAP planner for principals, needs/mood, stuck recovery, replanning, learned toy preferences.
- Physics: 2.5D toy physics with sub-stepping, layers/masks, durability, tethers, spring pads, pushable heavies, shields, capped knockback, stumble/fall/recover.
- Social: sparse relationship graph, memories with provenance, gossip with credibility, groups, reputation, reconciliation.
- Events: 34 event types with priority, dedupe, cooldowns, causal depth limits, backpressure and history with cause chains.
- Dialogue: context-conditioned templates, NPC conversations with consequences, player dialogue UI.
- Environment: day/night, weather, blackouts, parties, shooting stars.
- Rendering: Canvas 2D isometric renderer, chunked ground, depth sorting, batched crowds, particles, lighting, rain, bubbles, debug overlays, adaptive quality.
- UI: inspector, event log, dialogue, settings, saves (3 slots, schema v3, v1→v2→v3 migrations), tutorial, touch controls, developer panel.
- Audio: synthesised spatial sound (off by default).
- Tooling: 67 unit/integration tests, browser smoke test (14 checks), headless and in-browser benchmarks, feature catalogue generator (1,135 entries, honestly labelled).

## Player body upgrades
- Added purchasable gym tiers and ten body upgrades to the Life phone, persisted in saves.
- Added sprint energy use, weather protection, treatment and recovery bonuses, and hearing protection.
- Continued by the upgrade roadmap and interface release above.
