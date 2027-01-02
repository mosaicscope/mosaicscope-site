/* 1,000 more layouts: 400 in pulp magazine traditions (Australia, New Zealand, India, the United States) and
   600 for today's kinds of magazine. Written by tools/compose-layouts.mjs from page-building rules and kept only
   when they passed its fit, contrast and look-alike tests. All original: no real cover, name or picture is copied.
   Format: see maglayouts.js. Research notes: docs/magazine-research.md */
(function () {
  'use strict';
  const F = window.StudioMagazineLayouts.family;

  F("aucrime", "Australian crime digests", "Australia", "After the 1939 import restrictions Sydney presses filled the news stands with local digests: a loud painted scene, heavy lettering and a flat colour block for the title.",
    {"pal":["#f3e9cf","#15120f","#c8201c","#f2b705"],"head":"Anton","body":"Merriweather","shelf":"pulp"},
`
-
-
Double shakedown: bg i; s 0 4.3 100 54.8 b; p 10 9.8 80 43.8 r; H 4.8 60.7 91.2 11.8 14.6 w r; M 4 74.1 92 13 b r
-
-
-
-
-
-
-
Back-lane informer: bg a; M 31.3 3.5 64.7 9.5 p r; p 55.9 14.6 40.1 33.4; s 31.3 14.6 22.6 33.4 p; p 31.3 49.5 64.7 19; H 31.3 70.1 64.7 11.5 19.3 p U r; L 0 3 9.2 25.3 14 3.3 p; L 1 3 34.8 25.3 14 4.1 p; L 2 3 60.4 25.3 14 3.3 p; I 4 95 40 3.4 p r
-
-
`, `
Wharf motive: bg i; H 6 4 88 16 13 b; J 6 21.5 57 30 2; D 68 21.5 26 20 3 w; s 0 53.5 88 38.5 a; p 17.6 57.4 52.8 30.8 r
Neon ledger: bg i; s 0 0 100 3 b; H 6 4 88 10.4 15.7 b U; s 0 16.4 100 33.3 p; p 10 19.7 80 26.6; J 6 52.2 88 40.8 3; Z
Back-lane racket: bg i; s 70 2.1 40 28 b circ; s 61.1 5 33.9 52.5 p; p 67.9 10.3 20.3 42; H 5 5 51.1 14.4 9 p; D 61.1 60.5 33.9 14 3 b; J 5 21.4 51.1 71.6 1; Z
Back-lane motive: bg p; s 2 22.2 24 17 i burst a92; p 7 6.5 27.2 69 b; H 41.2 5 53.8 20.9 8.4 k; J 41.2 27.9 53.8 65.1 2; Z
-
-
-
Razor getaway: bg i; p 62.5 5 20.2 31.1; s 84.7 5 10.4 31.1 a; p 62.5 37.6 32.5 17.5 d; H 5 5 52.5 22.5 10.2 b; D 5 29.5 52.5 10 3 p; Q 62.5 58.1 32.5 14 3.6 p; J 5 41.5 52.5 51.5 2; Z
-
-
Midnight verdict: bg p; s 0 0 100 3 i; H 6 4 88 9.2 15 a; p 14 15.7 40.1 12.1 b @-7; p 46.6 21.1 40.1 12.1 b @6; p 21.4 29.1 40.1 12.1 b @-3; J 6 44.5 88 48.5 2; Z
Wharf stakeout: bg p; s 0 0 100 3 a; s 6 4 88 53 i; p 23.6 14.6 52.8 31.8 r; H 6 59 88 12.5 7.7 i; J 6 72.5 88 20.5 3; Z
`);

  F("auwestern", "Australian westerns", "Australia", "Sporting westerns and cattle stories from Australian houses of the 1940s and 50s: a big horizon, slab lettering and a sunburnt two-colour palette.",
    {"pal":["#f5e4bd","#2a1a10","#b8461b","#2f6f6a"],"head":"Alfa Slab One","body":"Merriweather","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Long reckoning: bg p; K 6 4 88 3.4 2.3 k c; H 6 8 88 15.5 16.8 a U c; s 11.9 25.5 57.8 40.9 a circ; p 17.1 29.2 47.4 33.5 o; s 7.9 22.5 65.8 46.9 a ring; J 6 68.9 88 24.1 3; Z
Bitter trail: bg p; H 6 4 88 12 14 i; p 50 18 50 42; s 0 18 50 42 i; p 5 34.8 40 16 b; J 6 62.5 88 30.5 2; Z
-
Last stockade: bg p; p 23.6 5 18.6 61.3; s 5 5 18.6 61.3 i; p 10 17.3 8.6 23.3 b; H 47.1 5 47.9 23.9 7.7 b U; O 47.1 30.9 47.9 10 2.4 b; J 47.1 42.9 47.9 50.1 1; Z
Wild ridge: bg p; p 6 4 54.6 23.1; s 62.6 4 31.4 23.1 a; p 6 28.6 88 12.7; H 6 43.3 88 8.2 11.4 i U c; J 6 52.5 88 40.5 2; Z
Dusty reckoning: bg p; s 0 82 36 8 i pennant; s 0 97 100 3 b; H 6 4 88 16 12.1 i U; J 6 21.5 57 39.1 2; O 68 21.5 26 20 2.4 i; s 6 62.6 88 29.4 i; p 23.6 65.5 52.8 23.5 r
-
Outback canyon: bg p; s -12 84 80 22 a hill; s 40 88 74 18 a hill a80; s 3 86 14 10 a star; H 6 4 88 16 12.9 k; J 6 21.5 88 38.6 2; p 6 62.1 61.6 29.9; p 69.6 62.1 24.4 9 m; p 69.6 72.5 24.4 9 m; p 69.6 83 24.4 9 m
Red-gum trail: bg p; p 50 0 50 47.7; s 0 0 50 47.7 a; p 5 4.8 40 18.1 b; H 6 49.7 88 13.6 11 a c; J 6 64.3 57 28.7 2; D 68 64.3 26 22 3 a; Z
-
Drover's canyon: bg p; s 82 86 14 10 b star; s 0 0 100 3 i; p 0 0 60 44.9; s 60 0 40 44.9 b; p 65 22.5 30 17.1 b; H 6 46.9 88 12.5 11.9 k U; J 6 60.4 88 32.6 2; Z
Drover's ambush: bg p; p 58.8 4 35.2 30.1; s 6 4 52.8 30.1 i; p 11 10 42.8 11.4 b; H 6 36.1 88 8.3 11.1 a; J 6 45.4 88 47.6 2; Z
-
`);

  F("auromance", "Australian romance digests", "Australia", "Romance titles of the Australian pulp years: soft shapes round a face, a script-like serif and warm pinks against cream.",
    {"pal":["#fdf0e6","#3a1224","#d6336c","#f4a261"],"head":"Playfair Display","body":"Lora","shelf":"pulp"},
`
Summer garden: bg a; s 0 0 100 5 b scallop @180; s 0 95 100 5 b scallop; p 36.6 4.6 32.1 23.7 b @-7; p 62.7 15.1 32.1 23.7 b @6; p 42.5 30.9 32.1 23.7 b @-3; H 36.6 57.7 59.4 19.9 19.5 i U c; M 36.6 79.2 59.4 10 i c; L 0 3 14.1 30.6 14 3.3 w; L 1 3 50.1 30.6 14 3.6 w
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Second nurse: bg p; p 0 0 40.6 100 o; H 45.6 5 49.4 13.2 9.2 i; J 45.6 20.2 49.4 72.8 1; Z
Restless vow: bg p; s 45.3 53.1 40 28 b ring; H 6 4 88 16 11.8 a U; J 6 21.5 57 38.9 2; Q 68 21.5 26 20 3.7 i; p 18.3 62.4 63.4 29.6 r; s 6 80.8 21.1 8.9 a circ
-
-
-
-
Moonlit heiress: bg p; p 40.4 4 53.6 37.9 o; H 6 43.9 88 11.8 7 k c; D 6 56.7 88 5.5 2.9 k c; J 6 63.7 88 29.3 2; Z
-
Stolen holiday: bg p; s 51.1 36.3 40 28 a ring; H 6 4 88 11 16.3 k c; s 22.4 17 55.3 39.1 i circ; p 27.3 20.5 45.3 32.1 o; J 6 58.6 88 34.4 2; Z
-
-
Sweet vow: bg p; s 10.3 23.3 40 28 i ring; p 66 5 29 59.8 d; H 5 5 56 22.6 7.2 k U; K 66 67.8 29 14 2.6 i; J 5 29.6 56 63.4 2; Z
`);

  F("auscience", "Scientific thrillers", "Australia", "The paperback science thriller series of the late 1940s: a planet or disc, technical capitals and one hot colour on deep blue.",
    {"pal":["#e9f1e6","#0d1b2a","#e4572e","#2ec4b6"],"head":"Orbitron","body":"Work Sans","shelf":"pulp"},
`
-
-
-
-
-
Lunar visitor: bg p; s 26.2 20.3 90 64 b ring; s 25 40.5 44 31 b ring; M 4 3.4 92 10.9 i c; p 12.5 15.9 35.1 26.4; p 52.2 24.4 36.6 24.5 m; p 23.2 45.1 33.6 17.9; H 4.8 64.6 90.5 13.9 17.3 k c; K 5 95 60 3.6 2.4 k
-
-
-
-
Solar formula: bg p; M 35.9 3.7 60.1 9 k r; H 35.9 14.3 60.1 20.5 19.6 k U r; p 35.9 36.4 27.6 25; p 67.2 44.4 28.8 23.2 m; p 44.3 64.1 26.4 16.9; L 0 3 7.7 29.9 14 3.4 k; L 1 3 33.8 29.9 14 3.4 k; L 2 3 59.9 29.9 14 3.5 k; L 0 5 82.6 42 14.4 3 k; L 1 53 82.6 42 14.4 3 k r
-
`, `
Electric station: bg i; H 6 4 88 16 13.6 p; J 6 21.5 88 40.1 2; p 47.8 63.6 40.2 28.4 o
Frozen raider: bg p; p 5 5 41.4 72.1 o; H 51.4 5 43.6 18.3 7.8 i; K 51.4 25.3 43.6 10 2.6 k; J 51.4 37.3 43.6 55.7 1; Z
-
Orbit signal: bg i; s 14.4 26 90 64 a ring; s 52.4 69.5 44 31 a ring; s 68 0 40 22 p tri @180; p 0 0 46 19.4; p 52 6.2 48 18 m; p 14 21.5 44 13.1; H 6 36.6 88 11.3 7.7 b; D 6 48.9 88 5.5 2.9 p; J 6 55.9 88 37.1 3; Z
Robot invasion: bg p; s 67.4 0 32.6 100 i circ; p 70.3 9 26.7 82 o; s 63.4 -3 40.6 106 i ring; H 5 5 57.4 19.4 10.3 k; D 5 26.4 57.4 10 3 i; J 5 38.4 57.4 54.6 2; Z
Unknown depths: bg i; s 68 0 40 22 b tri @180; s -7.1 2.9 90 64 p ring; s 21.4 58.2 44 31 p ring; p 0 0 46 27.3; p 52 8.8 48 25.4 m; p 14 30.3 44 18.5; H 6 50.8 88 9.7 11.7 p c; J 6 61.5 88 31.5 2; Z
-
Unknown comet: bg i; s 70 5.6 40 28 p circ; p 17.4 0 56.4 39.9 o; H 6 41.9 88 9.6 10 b; D 6 52.5 88 5.5 2.9 w; J 6 59.5 57 33.5 2; Q 68 59.5 26 22 4 b; Z
-
-
-
-
Radio beam: bg p; p 66 0 34 100 o; H 5 5 56 18.2 8.9 i U; Q 5 25.2 56 10 3.9 k; J 5 37.2 56 55.8 2; Z
`);

  F("auwar", "War and air stories", "Australia", "War digests used hard diagonals, service stripes and condensed capitals.",
    {"pal":["#efe6d0","#1c2321","#a23b2a","#556b2f"],"head":"Oswald","body":"Source Serif 4","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
Iron squadron: bg p; s 82 2 14 10 b star; s 0 0 100 3 b; p 4 24.4 11.7 30.4; p 16.9 19.4 11.7 30.4 m; p 29.8 14.3 11.7 30.4; p 42.8 9.3 11.7 30.4 m; p 55.7 4.2 11.7 30.4; M 4 56.4 63.4 9.9 a c; H 4 67.9 63.4 19.1 9.5 i c; L 0 70.4 22.3 26.6 14 3.9 b r; L 0 5 88.6 42 8.4 3 b; L 1 53 88.6 42 8.4 3 b r
-
`, `
-
-
Iron sortie: bg i; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 56.9 5 25.4 57.6 a; H 5 5 42.7 18.2 11.4 w; Q 52.7 65.6 42.3 14 3.8 p; J 5 25.2 42.7 67.8 1; Z
-
Night signal: bg p; s 0 0 100 53.6 b; p 10 10.7 80 32.2; H 6 55.6 88 13.6 8.3 k; J 6 70.2 88 22.8 2; Z
-
Forward raid: bg i; H 6 4 88 14.1 8.9 p; J 6 19.6 88 24.8 2; p 6 60.1 21.1 31.9; p 28.3 55.5 21.1 31.9 m; p 50.6 51 21.1 31.9; p 72.9 46.4 21.1 31.9 m
-
-
-
-
-
`);

  F("ausport", "Ring and turf stories", "Australia", "Boxing, racing and cricket yarns: scoreboard capitals, checks and bold bands.",
    {"pal":["#fff6df","#161616","#e63946","#1d6f42"],"head":"Bebas Neue","body":"Inter","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Knockout oval: bg p; p 5 5 14.7 49.7; s 19.7 5 22 49.7 b; p 24.7 19.9 12 18.9 b; H 46.7 5 48.3 16.1 11.5 i; D 46.7 23.1 48.3 10 3 k; D 5 57.7 36.7 14 3 k; J 46.7 35.1 48.3 57.9 1; Z
-
-
Underdog crowd: bg i; p 61.6 5 19.7 27.2; p 75.3 33.6 19.7 27.2 m; p 61.6 62.3 19.7 27.2; H 5 5 51.6 17 10.8 a U; Q 5 24 51.6 10 4.6 p; J 5 36 51.6 57 1; Z
-
-
Record jockey: bg p; s 74 12.2 24 17 i burst a92; s 0 0 100 3 a; s 66.5 5 28.5 51.2 k; p 73.5 6.6 14.5 23.2; p 73.5 31.4 14.5 23.2 m; H 5 5 56.5 19.2 10.5 k; D 5 26.2 56.5 10 3 b; D 66.5 59.2 28.5 14 3 b; J 5 38.2 56.5 54.8 2; Z
-
Photo-finish oval: bg i; H 6 4 88 12.3 10.6 p U; s 14 18.3 66.8 21.7 k; p 21 19.9 52.8 5.1; p 21 26.6 52.8 5.1 m; p 21 33.3 52.8 5.1; J 6 42.5 88 50.5 2; Z
-
Final crowd: bg p; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; H 6 4 88 12.8 9.8 k; J 6 18.3 88 32.9 3; s 0 53.2 88 38.8 k; p 7 54.8 74 17; p 7 73.4 74 17 m
Rough bout: bg i; s 0 0 100 9 a checker a90; p 14.8 4 52.8 50.9 a; H 6 56.9 88 12.5 11.6 a; J 6 70.4 88 22.6 3; Z
-
`);

  F("nzpulp", "Across the Tasman", "New Zealand", "New Zealand read much Australian pulp after its 1938 import controls. Little was found on locally printed pulps, so this set is our own reading of that shelf: sea colours and clean frames.",
    {"pal":["#f1ead8","#102a2a","#d1495b","#00798c"],"head":"Archivo Black","body":"Lora","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
Harbour landfall: bg p; s 1.5 1 97 98 i frame a90; H 6 4 88 16 10.7 b; J 6 21.5 88 34.7 3; p 0 58.2 40.5 18.9; p 45.8 64.3 42.2 17.6 m; p 12.3 79.2 38.7 12.8
Breaking reef: bg p; s 1.5 1 97 98 a frame a90; s 0 0 100 3 a; s 66.6 5 28.4 62.3 a; p 72.3 11.2 17 49.8; H 5 5 56.6 23.1 10.1 a U; O 5 30.1 56.6 10 2.4 k; J 5 42.1 56.6 50.9 2; Z
Glacier sound: bg p; s 6 4 88 43.7 i; p 14.8 8.4 70.4 35; H 6 49.7 88 10.4 11.2 i; D 6 61.1 88 5.5 2.9 i; J 6 68.1 88 24.9 2; Z
Fernleaf passage: bg p; s 1.5 1 97 98 a frame a90; K 6 4 88 3.4 2.3 i; H 6 8 88 10.6 8.9 i U; p 14 20.6 32.2 42.2; p 49.2 20.6 32.2 37.1; J 6 65.3 88 27.7 2; Z
Far tide: bg p; s 70 5 40 28 b circ; s 1.5 1 97 98 b frame a90; p 6 4 52.8 49.5; s 58.8 4 35.2 49.5 a; p 63.8 18.9 25.2 18.8 b; H 6 55.5 88 10.7 12 a; J 6 67.2 88 25.8 3; Z
Breaking crossing: bg p; s 1.5 1 97 98 a frame a90; s 0 0 100 40.3 b; p 20 4 60 32.2 r; H 6 42.3 88 12.4 7.1 i; J 6 55.7 88 37.3 3; Z
-
-
Quiet passage: bg p; s 1.5 1 97 98 i frame a90; s 5 5 40.1 54 a; p 13 10.4 24.1 43.2 m; H 50.1 5 44.9 22.5 7.6 b; Q 50.1 29.5 44.9 10 4.4 i; J 50.1 41.5 44.9 51.5 1; Z
-
`);

  F("nzweekly", "Coast and bush weeklies", "New Zealand", "A story-weekly manner for the same years, drawn from general period printing rather than a surviving archive.",
    {"pal":["#fbf5e6","#23180f","#2b7a4b","#e09f3e"],"head":"DM Serif Display","body":"Merriweather","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Morning gazette: bg p; p 58.2 5 25.6 17.3; p 69.4 23.7 25.6 17.3 m; p 58.2 42.4 25.6 17.3; H 5 5 48.2 15.8 10.8 i; O 5 22.8 48.2 10 2.4 a; D 58.2 62.7 36.8 14 3 a; J 5 34.8 48.2 58.2 1; Z
-
Shearing holiday: bg p; p 75.9 5 19.1 50.4; s 56.8 5 19.1 50.4 a; p 61.8 30.2 9.1 19.2 b; H 5 5 46.8 13 8.1 a; D 5 20 46.8 10 3 k; J 5 32 46.8 61 1; Z
Riverbank notebook: bg p; s 1.5 1 97 98 i frame a90; p 0 0.6 54 14.4 b @-7; p 44 7 54 14.4 b @6; p 10 16.6 54 14.4 b @-3; H 6 34 88 11.1 7.1 i c; D 6 46.1 88 5.5 2.9 a c; J 6 53.1 57 39.9 2; K 68 53.1 26 22 2.6 a; Z
-
-
-
-
Pioneer gathering: bg p; H 6 4 88 13.7 16.8 k c; p 0 19.7 62 23.5; s 64 19.7 36 23.5 a; p 0 44.7 100 12.9 d; J 6 60.1 88 32.9 2; Z
Orchard picnic: bg i; p 20 5 24.6 35.5; s 5 5 13 35.5 b; p 5 42 39.6 20.2; H 49.6 5 45.4 13 8.1 w U; Q 49.6 20 45.4 10 4.8 b; K 5 65.2 39.6 14 2.6 b; J 49.6 32 45.4 61 1; Z
-
Autumn holiday: bg p; p 55.2 5 24.7 50.8; s 81.9 5 13.1 50.8 a; p 55.2 57.3 39.8 29.6 d; H 5 5 45.2 19.7 9.4 k U; Q 5 26.7 45.2 10 4.4 a; J 5 38.7 45.2 54.3 1; Z
-
`);

  F("jasoosi", "Hindi detective pocket books", "India", "Jasoosi series such as Jasoosi Duniya: a startled face, a ring of light, huge Devanagari-school lettering in red and yellow. Latin type stands in here.",
    {"pal":["#fff1c9","#1a0f2e","#e5243b","#0f8b8d"],"head":"Rozha One","body":"Karla","shelf":"pulp"},
`
-
-
-
Black mirror: bg p; s 2 36.9 24 17 b burst a92; H 18.9 4.4 77.1 22.6 18.7 i r; p 0 29.4 54 17.6 b @-7; p 44 37.2 54 17.6 b @6; p 10 48.9 54 17.6 b @-3; M 4 69.2 92 9.6 a r
-
-
-
-
-
-
-
-
-
`, `
Hidden well: bg p; s 15.6 0 68.9 48.7 a circ; p 21.8 4.4 56.5 39.9 o; s 11.6 -3 76.9 54.7 a ring; H 6 50.7 88 8.9 8.1 k; D 6 60.6 88 5.5 2.9 k; J 6 67.6 57 25.4 2; O 68 67.6 26 22 2.4 k; Z
Seventh mansion: bg i; s 2 40 22 9 b pill; s 9 41.5 8 6 k circ; K 6 4 88 3.4 2.3 b; H 6 8 88 10.3 14.7 w; p 24.9 20.3 32.4 22.9 o; J 6 45.7 88 47.3 3; Z
Seventh mirror: bg p; s 64.4 8 31.7 84 a @-9; p 64.4 8 31.7 84 b @9; H 5 5 50.4 21.3 9.1 b U; Q 5 28.3 50.4 10 4.1 k; J 5 40.3 50.4 52.7 1; Z
Poison train: bg p; H 6 4 88 13.3 11.7 i c; J 6 18.8 57 31.7 2; Q 68 18.8 26 20 4.8 i; p 6 52.5 42.8 18.9; p 51.3 52.5 42.8 18.9; s 6 73.1 42.8 18.9 a; p 51.3 73.1 42.8 18.9
Last dagger: bg i; p 5 5 31.1 57.9 o; H 41.1 5 53.9 17.5 10.1 w; D 5 65.9 31.1 14 3 w; J 41.1 24.5 53.9 68.5 2; Z
Vanished doctor: bg p; s 54.7 5 40.3 57.7 i circ; p 58.3 10.2 33 47.3 o; s 50.7 2 48.3 63.7 i ring; H 5 5 44.7 16.6 8.7 b U; J 5 23.6 44.7 69.4 1; Z
Midnight cipher: bg p; H 6 4 88 16.7 10.4 i U; s 0 22.7 100 40.2 b; p 20 26.7 60 32.2 a; J 6 65.4 88 27.6 2; Z
-
Poison mirror: bg i; H 6 4 88 17.3 10.8 p U; s 6 23.3 67.4 33.6 p; p 19.5 26.7 40.4 26.9; J 6 59.4 88 33.6 2; Z
Hidden dagger: bg p; s 5 5 30.5 72.7 i; p 11.1 19.5 18.3 43.6 r; H 40.5 5 54.5 23.8 7.1 k U; O 40.5 30.8 54.5 10 2.4 k; J 40.5 42.8 54.5 50.2 2; Z
Double train: bg p; s 0 0 100 43.6 k; p 7 1.6 86 12.4; p 7 15.6 86 12.4 m; p 7 29.6 86 12.4; H 6 45.6 88 13.6 7.4 a; D 6 60.2 88 5.5 2.9 k; J 6 67.2 57 25.8 2; Q 68 67.2 26 22 4.9 a; Z
-
`);

  F("kahaniyan", "Story magazines of the north", "India", "Manohar Kahaniyan and its neighbours sold on crude, striking covers with headlines that previewed the stories.",
    {"pal":["#fdf3d8","#241409","#d00000","#ffba08"],"head":"Yeseva One","body":"Crimson Pro","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Secret inheritance: bg p; s 3 86 14 10 a star; s 1.5 1 97 98 a frame a90; H 6 4 88 14.8 9.2 k c; J 6 20.3 88 26.9 2; p 33.4 49.2 54.6 26.5; s 0 49.2 31.4 26.5 a; p 0 77.2 88 14.8
-
Secret rumour: bg p; K 6 4 88 3.4 2.3 a c; H 6 8 88 16.7 12.4 i c; p 14 26.7 35.3 30.5; s 49.3 26.7 35.3 30.5 a; p 54.3 42 25.3 11.6 b; J 6 59.7 88 33.3 3; Z
-
Secret debt: bg p; s 1.5 1 97 98 i frame a90; H 6 4 88 9.9 9.5 a U c; J 6 15.4 57 32.8 2; O 68 15.4 26 20 2.4 k; p 0 50.2 44 41.8; s 44 50.2 44 41.8 a; p 49 54.4 34 15.9 b
-
Bitter night: bg p; s 1.5 1 97 98 a frame a90; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 6 4 21.1 31.2; p 28.3 8.5 21.1 31.2 m; p 50.6 12.9 21.1 31.2; p 72.9 17.4 21.1 31.2 m; H 6 50.5 88 11.8 9.1 a c; D 6 63.3 88 5.5 2.9 i c; J 6 70.3 88 22.7 2; Z
-
-
Midnight trial: bg p; H 6 4 88 12.7 13.6 a U c; J 6 18.2 57 32.2 2; K 68 18.2 26 20 2.6 i; s 16 52.4 56 39.6 i circ; p 21 56 45.9 32.5 o
-
-
Fateful inheritance: bg p; p 5 5 16.7 46.3; p 23.9 19.9 17.4 43 m; p 10.1 56.3 16 31.4; H 46.3 5 48.7 12.8 7.7 a U; Q 46.3 19.8 48.7 10 4.9 i; J 46.3 31.8 48.7 61.2 1; Z
`);

  F("tamilpocket", "Tamil pocket novels", "Tamil Nadu", "The cheap Tamil crime and romance novels later collected by Blaft: loud collage covers, English boast words and hot colour.",
    {"pal":["#fff4d6","#1b0b2e","#ff3d2e","#7b2cbf"],"head":"Bowlby One","body":"Manrope","shelf":"pulp"},
`
-
-
-
-
-
-
Action island: bg b; s -10 31.2 120 11.3 a @-16; s 20.7 8.5 62.2 39.8 a @9; p 20.7 8.5 62.2 39.8 b @-9; M 4 53.7 92 9.8 w; H 4 65.1 66.2 14.7 19.2 p U; I 30 95 40 3.4 p
-
-
-
Blazing target: bg b; H 33 4.1 63 18.8 9.6 w c; p 33 24.5 49.3 14.1; p 46.7 40 49.3 14.1 m; p 33 55.6 49.3 14.1; M 33 71.3 63 11 w c; L 0 3 25.5 27 14 4.1 p; L 1 3 45.7 27 14 3.9 p; L 2 3 65.8 27 14 3.6 p; I 4 95 40 3.4 p c
-
-
`, `
Blazing diary: bg p; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; H 6 4 88 16 12.7 b U; J 6 21.5 88 32.3 2; p 50 55.8 44 36.2; s 6 55.8 44 36.2 b; p 11 66.7 34 13.8 b
Danger mission: bg p; p 5 5 21.3 15.8; p 16.8 22.2 21.3 15.8 m; p 5 39.5 21.3 15.8; H 43.1 5 51.9 16.2 12 b; Q 43.1 23.2 51.9 10 4 i; Q 5 58.3 33.1 14 4.8 k; J 43.1 35.2 51.9 57.8 1; Z
-
Diamond target: bg p; p 66.5 27 4.7 32.9; p 72.4 21.5 4.7 32.9 m; p 78.4 16 4.7 32.9; p 84.3 10.5 4.7 32.9 m; p 90.3 5 4.7 32.9; H 5 5 56.5 15 10.5 b U; D 5 22 56.5 10 3 b; J 5 34 56.5 59 2; Z
-
Rocket island: bg p; p 65.9 5 11.6 79.8; s 77.5 5 17.5 79.8 i; p 82.5 44.9 7.5 30.3 b; H 5 5 55.9 15.1 9.3 i; Q 5 22.1 55.9 10 4.5 k; J 5 34.1 55.9 58.9 2; Z
-
-
Bumper special: bg i; s 69.9 8 26.7 84 a @4; p 69.9 8 26.7 84 b @-4; H 5 5 56.6 22.1 8.8 p U; J 5 29.1 56.6 63.9 2; Z
Danger code: bg i; p 58.5 5 17.7 30.7; p 77.4 5 17.7 30.7; p 58.5 36.6 17.7 30.7; p 77.4 36.6 17.7 30.7; H 5 5 48.5 22.9 11 p; Q 5 29.9 48.5 10 5 p; J 5 41.9 48.5 51.1 1; Z
-
-
`);

  F("shankar", "The travelling detective", "Tamil Nadu", "After the Tamil detective novels in which Tamilvanan's Shankarlal solves crimes around the world: travel motifs and poster type.",
    {"pal":["#f4ecd6","#0e1f26","#c1121f","#e9a100"],"head":"Bungee","body":"Manrope","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
Desert clue: bg p; s 5 5 39.3 77.4 i; p 12.9 12.7 23.6 61.9 a; H 49.3 5 45.7 12.6 7.5 k; J 49.3 19.6 45.7 73.4 1; Z
Harbour dossier: bg p; s 62 62 46 33 i ring; s 72 62 26 33 i ring; s 3 74 21 15 i badge; s 5 5 41.8 80.2 k; p 12 6.6 27.8 24.6; p 12 32.8 27.8 24.6 m; p 12 59 27.8 24.6; H 51.8 5 43.2 17.4 8 k U; K 51.8 24.4 43.2 10 2.6 a; J 51.8 36.4 43.2 56.6 1; Z
-
Alpine rendezvous: bg i; s 62.5 0 37.5 100 p circ; p 65.9 9 30.7 82 o; s 58.5 -3 45.5 106 p ring; H 5 5 52.5 12.1 9.3 b U; J 5 19.1 52.5 73.9 2; Z
-
Singapore passport: bg p; s 6 4 88 35 a; p 23.6 7.5 52.8 28 m; H 6 41 88 8.9 12.9 a U; J 6 50.9 57 42.1 2; Q 68 50.9 26 22 3.6 k; Z
Singapore emerald: bg i; s 0 0 100 3 b; s 52.1 5 42.9 53.7 k; p 59.1 6.6 28.9 15.8; p 59.1 24 28.9 15.8 m; p 59.1 41.3 28.9 15.8; H 5 5 42.1 18.5 9.3 w U; K 5 25.5 42.1 10 2.6 p; J 5 37.5 42.1 55.5 1; Z
-
-
-
-
`);

  F("goyenda", "Bengali mystery annuals", "Bengal", "No sources on goyenda magazine covers turned up, so this is our own reading: annual-style frames, night greens and a lamp-lit window.",
    {"pal":["#f7edd5","#13210f","#b23a48","#386641"],"head":"Lobster","body":"Libre Franklin","shelf":"pulp"},
`
-
-
-
-
Riverside diary: bg b; s 2 1.4 96 97.2 i frame2; M 36.2 4 59.8 10.6 p; p 36.2 16.2 29.2 54.2; p 66.9 16.2 29.2 47.7; H 36.2 72 59.8 19.2 11.7 w; L 0 3 9.6 30.2 14 3.7 p; L 1 3 47.8 30.2 14 4.1 p
-
-
-
Riverside will: bg i; s 2 1.4 96 97.2 p frame2; H 4 4.1 83.1 22.8 16.9 p; s 4.6 28.5 86.5 43.5 a; p 13.3 37.2 69.2 26.1 a; M 4 73.6 92 10.4 w; K 5 95 60 3.6 2.4 w
-
-
-
-
`, `
Deserted lantern: bg i; s 76 14 18 13 a moon; s 52.5 0 47.5 100 a; p 57.3 10 38 80 r; H 5 5 42.5 13.9 11.2 w; Q 5 20.9 42.5 10 4.5 w; J 5 32.9 42.5 60.1 1; Z
Deserted will: bg i; s 76 14 18 13 a moon; s 62.2 5 32.8 64.7 p circ; p 65.2 10.8 26.9 53.1 o; s 58.2 2 40.8 70.7 p ring; H 5 5 52.2 13 7.8 w U; Q 5 20 52.2 10 4.2 p; J 5 32 52.2 61 2; Z
-
-
Evening casket: bg i; s 5 5 34.9 50.1 b; p 8.5 10 27.9 40.1 a; H 44.9 5 50.1 15.1 11.1 w; Q 44.9 22.1 50.1 10 4.3 w; J 44.9 34.1 50.1 58.9 1; Z
Evening idol: bg p; s 2 1.4 96 97.2 b frame2; p 6 9.1 28 26.6 m; p 36 6.5 28 26.6; p 66 4 28 26.6 m; H 6 37.7 88 10 12.4 i; D 6 48.7 88 5.5 2.9 a; J 6 55.7 57 37.3 2; Q 68 55.7 26 22 4.2 b; Z
Lamplit ghat: bg p; s 25.7 4 48.5 34.3 i circ; p 30.1 7.1 39.8 28.1 o; s 21.7 1 56.5 40.3 i ring; H 6 40.3 88 10.7 11.3 k; J 6 52 88 41 2; Z
Monsoon footstep: bg p; H 6 4 88 13.2 9.6 i U c; J 6 18.7 57 25.4 2; K 68 18.7 26 20 2.6 b; p 14.8 46.1 52.8 45.9 a
Lamplit casket: bg i; s 4 6 18 13 p moon; s 2 1.4 96 97.2 p frame2; p 5 5 24.3 70.5 a; H 44.7 5 50.3 12.9 7.3 w U; J 44.7 19.9 50.3 73.1 1; Z
-
-
-
`);

  F("usweird", "Weird tales manner", "United States", "Pulp horror and fantasy: one lurid figure in a dark field, dripping or gothic lettering and a story list.",
    {"pal":["#efe2c4","#140d1c","#8f2d56","#3ddc97"],"head":"UnifrakturMaguntia","body":"Lora","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
-
-
-
-
Hungry orchard: bg i; s 6 4 88 31.1 p; p 14.8 10.2 70.4 18.7 r; H 6 37.1 88 12.6 10.9 p U; J 6 50.7 57 42.3 2; Q 68 50.7 26 22 4.5 w; Z
Moonless well: bg i; s 55.5 5 39.5 53.5 p; p 63.4 15.7 23.7 32.1 m; H 5 5 45.5 14.5 11.4 b; O 5 21.5 45.5 10 2.4 b; Q 55.5 61.5 39.5 14 4 p; J 5 33.5 45.5 59.5 1; Z
-
Sunken crypt: bg p; s 27.6 0 44.8 31.7 i circ; p 31.6 2.9 36.8 26 o; H 6 33.7 88 12.5 7.9 k U c; D 6 47.2 88 5.5 2.9 a c; J 6 54.2 57 38.8 2; Q 68 54.2 26 22 3.8 i; Z
-
-
-
`);

  F("ushero", "Hero adventure manner", "United States", "Single-character hero pulps: flat saturated colour, slanted stripes and a name set enormous, as cheap wood-pulp paper favoured.",
    {"pal":["#fff3c4","#111111","#e10600","#1456d9"],"head":"Staatliches","body":"Inter","shelf":"pulp"},
`
-
-
Rocket fist: bg a; M 4 4 92 10.7 k c; p 11.8 16.3 18.2 28.4; p 31.2 20.4 18.2 28.4 m; p 50.6 24.4 18.2 28.4; p 70 28.5 18.2 28.4 m; H 21 58.5 58.1 19.8 13 p c; L 0 5 79.9 42 17.1 3 w; L 1 53 79.9 42 17.1 3 w r
-
-
Lightning ace: bg p; M 4 4 92 9.4 b r; H 26.2 15 69.8 11.3 15.7 k U r; p 0 27.9 50 57.2; s 50 27.9 50 57.2 i; p 55 50.8 40 21.7 b; I 30 95 40 3.4 a r
-
-
-
-
-
-
-
`, `
Iron sentinel: bg p; s 0 0 100 3 a; s 5 5 32.3 59 k; p 12 6.6 18.3 27.1; p 12 35.3 18.3 27.1 m; H 42.3 5 52.7 18.6 11.6 a U; K 42.3 25.6 52.7 10 2.6 a; Q 5 67 32.3 14 4.6 a; J 42.3 37.6 52.7 55.4 2; Z
-
-
-
Crimson fist: bg p; s -2 17.9 104 11.9 b @18; p 18.3 6.4 63.4 34.8 b; H 6 45.6 88 8.5 8.1 a U; J 6 55.1 57 37.9 2; O 68 55.1 26 22 2.4 i; Z
-
Steel ace: bg p; p 45.7 0 42.9 30.3 o; H 6 32.3 88 10.2 11.3 a U; J 6 43.5 57 49.5 2; Q 68 43.5 26 22 4.2 a; Z
Thunder ranger: bg p; p 5 5 19.1 69.9; s 24.1 5 19.1 69.9 b; p 29.1 40 9.1 26.6 b; H 48.1 5 46.9 15.9 10.6 b; Q 48.1 22.9 46.9 10 3.7 b; J 48.1 34.9 46.9 58.1 1; Z
Thunder hawk: bg p; p 76 5 19 84.9; s 57 5 19 84.9 i; p 62 39 9 32.3 b; H 5 5 47 20.4 11.1 i; D 5 27.4 47 10 3 i; J 5 39.4 47 53.6 1; Z
-
Rocket avenger: bg p; s 2 30 9 5 i tri @90; s 2 36 9 5 i tri @90; s 88 42 9 5 i tri @90; s 82 86 14 10 i star; H 6 4 88 16 9.6 k U; J 6 21.5 57 36.2 2; D 68 21.5 26 20 3 k; p 6 59.7 35.2 32.3; s 41.2 59.7 52.8 32.3 a; p 46.2 72.6 42.8 12.3 b
-
`);

  F("usdetective", "Hard-boiled detective manner", "United States", "Detective pulps put lettering on a solid block beside the picture so the title stayed readable against a violent scene.",
    {"pal":["#f2e8cf","#0b0b0b","#d62828","#fcbf49"],"head":"Oswald","body":"Source Serif 4","shelf":"pulp"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
-
Cheap fare: bg p; p 6 4 42.8 15.8; s 51.3 4 42.8 15.8 a; p 6 21.5 42.8 15.8; p 51.3 21.5 42.8 15.8; H 6 39.3 88 11.8 8.1 k c; D 6 52.1 88 5.5 2.9 k c; J 6 59.1 57 33.9 2; Q 68 59.1 26 22 4.3 k; Z
-
-
-
-
Dirty squeal: bg p; K 6 4 88 3.4 2.3 k c; H 6 8 88 9.7 14.9 a c; s 14 19.7 72.6 39.6 i; p 21.3 27.6 58.1 23.8; J 6 61.8 88 31.2 3; Z
-
-
-
-
`);

  F("lookbook", "Lookbook", "Modern", "Lookbook: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f6f1ea","#151515","#a8563c","#7d8c78"],"head":"Italiana","body":"Manrope","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
Neutral muse: bg i; p 5 13.3 12.5 43.4 m; p 19.5 9.1 12.5 43.4; p 34.1 5 12.5 43.4 m; H 51.6 5 43.4 17.3 11 w; Q 51.6 24.3 43.4 10 4.9 w; Q 5 59.7 41.6 14 3.7 w; J 51.6 36.3 43.4 56.7 1; Z
-
Autumn edit: bg p; p 67.3 5 7.2 44.8 a; p 77.5 10 7.2 44.8 a; p 87.8 5 7.2 44.8 a; H 5 5 57.3 15 7.8 i; Q 5 22 57.3 10 4.1 k; K 67.3 57.8 27.7 14 2.6 k; J 5 34 57.3 59 2; Z
Linen wardrobe: bg i; H 6 4 88 17.7 11.8 b U; p 52.5 23.7 38.5 42.9; s 14 23.7 38.5 42.9 a; p 19 28 28.5 16.3 b; J 6 69.1 88 23.9 3; Z
-
-
-
Tailored line: bg p; p 61 5 15.6 28.7; p 78.7 14.2 16.3 26.6 m; p 65.8 36.7 15 19.5; H 5 5 51 12.5 11.5 i; K 5 19.5 51 10 2.6 i; Q 61 59.2 34 14 4.1 i; J 5 31.5 51 61.5 1; Z
-
-
Soft muse: bg i; s 70 -4.2 40 28 p circ; p 52 5 19.8 39.9; p 74.4 17.8 20.6 37 m; p 58 49.1 18.9 27.1; H 5 5 42 23.5 9.2 a U; J 5 30.5 42 62.5 1; Z
`);

  F("fooddesk", "Food pages", "Modern", "Food pages: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fff6e9","#23160d","#e4572e","#8ab17d"],"head":"Fraunces","body":"Lora","shelf":"modern"},
`
-
-
-
-
Smoked spoon: bg p; s 70 74.6 40 28 i circ; M 4 4.2 92 9.9 i r; H 27.7 15.7 68.3 22 14 k U r; p 26.1 39.3 71 50.2 o; I 4 95 40 3.4 k r
-
-
-
Sunday recipe: bg a; s -10 75 40 28 p circ; s 68 72 30 21 p dotgrid a80; M 4 4.3 92 10.9 w c; H 10 16.8 79.9 20.6 19.3 w U c; s 4.5 39 41.6 19.2 p; p 48.6 39 41.6 19.2; p 4.5 60 41.6 19.2; p 48.6 60 41.6 19.2
-
-
-
`, `
-
Slow recipe: bg p; H 6 4 88 11.2 14.5 i; s 6 17.2 66.4 43.4 k; p 13 18.8 52.4 19.3; p 13 39.7 52.4 19.3 m; J 6 63.1 88 29.9 3; Z
Slow harvest: bg p; p 5 5 19.4 45.7 a; p 27.4 10.1 19.4 45.7 a; H 51.7 5 43.3 23.3 8.7 k U; Q 51.7 30.3 43.3 10 4.8 k; Q 5 58.8 41.7 14 4.1 k; J 51.7 42.3 43.3 50.7 1; Z
-
-
-
-
Slow spoon: bg p; p 57.6 5 37.4 71.2 o; H 5 5 47.6 23.4 11.7 k U; Q 5 30.4 47.6 10 4.8 k; J 5 42.4 47.6 50.6 1; Z
Sunday pantry: bg p; p 6 4 43.4 16.5; p 50.6 4 43.4 16.5; s 6 21.3 43.4 16.5 b; p 50.6 21.3 43.4 16.5; H 6 39.8 88 11.6 9.8 a; D 6 52.4 88 5.5 2.9 k; J 6 59.4 88 33.6 2; Z
-
-
-
-
`);

  F("travelmag", "Field guides", "Modern", "Field guides: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f3efe3","#10232b","#1c7293","#f4a259"],"head":"Bricolage Grotesque","body":"Work Sans","shelf":"modern"},
`
-
Island route: bg i; s 58 4 36 7 a ticket; p 42.5 4.2 45.4 52.4; s 12.2 4.2 30.3 52.4 a; p 17.2 19.9 20.3 19.9 b; M 4 58.2 92 12.6 b r; H 17.2 72.4 78.8 19.7 10.8 p r
Early map: bg b; p 10.7 4.7 31.4 43.7; s 42.1 4.7 47.2 43.7 p; p 47.1 22.2 37.2 16.6 b; M 4 50 92 9.9 i; H 4 61.5 85.2 17.4 16.7 i U
-
-
-
-
-
-
-
-
-
-
`, `
-
-
-
-
-
Coastal harbour: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 0 86 100 14 p wave a85; H 6 4 88 11.9 12 p; J 6 17.4 88 28.3 2; p 50 47.7 44 44.3; s 6 47.7 44 44.3 a; p 11 69.9 34 16.8 b
-
-
-
-
Coastal ferry: bg i; p 58.8 4 35.2 52.5; s 6 4 52.8 52.5 p; p 11 30.3 42.8 20 b; H 6 58.5 88 10.3 9.7 b; J 6 69.8 57 23.2 2; K 68 69.8 26 22 2.6 b; Z
-
`);

  F("music", "Sound and vinyl", "Modern", "Sound and vinyl: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f4f0e6","#0f0f14","#ff006e","#3a86ff"],"head":"Righteous","body":"Space Mono","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Velvet chorus: bg p; s 6.8 28.6 90 64 a ring; s 38 52.8 44 31 a ring; p 0 16.6 19 25; p 20.2 12.5 19 25 m; p 40.5 8.3 19 25; p 60.7 4.2 19 25 m; p 81 0 19 25; H 6 43.6 88 11.6 10.5 i c; J 6 56.2 88 36.8 3; Z
Double groove: bg p; s -10 -2.6 40 28 i circ; s 5.1 3.7 90 64 a ring; s 38.7 67.8 44 31 a ring; p 5 5 38.9 51.3 o; H 48.9 5 46.1 18.6 9.2 i; J 48.9 25.6 46.1 67.4 1; Z
-
-
Neon mix: bg i; s 11.1 31.7 90 64 a ring; s 50.1 54.5 44 31 a ring; s 10 2.6 80 27 p @9; p 10 2.6 80 27 b @-9; H 6 34.2 88 13.9 9.2 w U; J 6 49.1 88 43.9 3; Z
Raw track: bg i; s 18.2 27.2 90 64 p ring; s 40.6 70 44 31 p ring; s 0 66 26 24 a bars; p 5 31.4 5.3 39.5; p 11.5 24.8 5.3 39.5 m; p 17.9 18.2 5.3 39.5; p 24.4 11.6 5.3 39.5 m; p 30.8 5 5.3 39.5; H 41.1 5 53.9 14.7 9.3 p U; O 41.1 21.7 53.9 10 2.4 p; J 41.1 33.7 53.9 59.3 2; Z
Loop chorus: bg p; s 68 4 30 21 i dotgrid a80; s 27.7 13.7 90 64 i ring; s 38.9 49.5 44 31 i ring; s 66.9 0 33.1 100 a circ; p 69.9 9 27.1 82 o; s 62.9 -3 41.1 106 a ring; H 5 5 56.9 21.3 8.2 k; Q 5 28.3 56.9 10 4 k; J 5 40.3 56.9 52.7 2; Z
Static tour: bg i; s 23.6 28.9 90 64 b ring; s 52.5 63.6 44 31 b ring; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 5 5 32.2 86 o; H 42.2 5 52.8 15.4 10.9 a U; J 42.2 22.4 52.8 70.6 2; Z
Loop tour: bg i; p 78.6 5 16.4 52.3; s 67.6 5 11 52.3 a; p 72.6 20.7 1 19.9 b; H 5 5 57.6 14 8.7 w U; Q 67.6 60.3 27.4 14 4.8 p; J 5 21 57.6 72 2; Z
-
Off-beat side: bg i; s 19.6 30 90 64 p ring; s 47.8 61.9 44 31 p ring; s 70 3.7 40 28 p circ; p 10.4 0 47.9 33.9 o; H 6 35.9 88 10.2 8.2 b c; J 6 47.1 88 45.9 2; Z
-
-
`);

  F("athletic", "Sport desk", "Modern", "Sport desk: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f7f7f2","#0d1117","#ff4d00","#00a676"],"head":"Teko","body":"Inter","shelf":"modern"},
`
-
-
-
-
-
Open set: bg i; s -8 0 40 22 a tri; p 49.4 4 40.3 54; s 9.1 4 40.3 54 b; p 14.1 9.4 30.3 20.5 b; M 4 59.6 92 9.5 w; H 4 70.7 91.6 12.9 13 w; L 0 5 85.2 42 11.8 3 w; L 1 53 85.2 42 11.8 3 w r
-
-
-
-
-
-
-
`, `
Early match: bg p; p 60.6 5 13.8 62.9; s 74.4 5 20.6 62.9 b; p 79.4 36.5 10.6 23.9 b; H 5 5 50.6 19.9 9.9 k U; O 5 26.9 50.6 10 2.4 k; J 5 38.9 50.6 54.1 1; Z
-
Long split: bg p; p 61.6 5 24.9 16.2; p 70.1 22.6 24.9 16.2 m; p 61.6 40.3 24.9 16.2; H 5 5 51.6 22.1 9.1 k; Q 5 29.1 51.6 10 4.3 i; Q 61.6 59.5 33.4 14 3.9 k; J 5 41.1 51.6 51.9 1; Z
-
Fast start: bg i; H 6 4 88 16 10.3 w c; J 6 21.5 57 30.9 2; Q 68 21.5 26 20 4.6 b; p 0 65.7 21.1 26.3; p 22.3 61.9 21.1 26.3 m; p 44.6 58.2 21.1 26.3; p 66.9 54.4 21.1 26.3 m
Heavy rally: bg i; s 0 0 100 3 p; p 5 5 17.5 24.7; p 15.8 31.1 17.5 24.7 m; p 5 57.3 17.5 24.7; H 38.3 5 56.7 15.1 11.7 w; D 38.3 22.1 56.7 10 3 b; J 38.3 34.1 56.7 58.9 2; Z
Fast set: bg i; s 0 91 100 9 b checker a90; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; H 6 4 88 16 8.2 a c; J 6 21.5 57 37.9 2; Q 68 21.5 26 20 4.7 p; p 6 61.4 44 30.6; s 50 61.4 44 30.6 p; p 55 67.5 34 11.6 b
-
-
-
-
-
`);

  F("architecture", "Built form", "Modern", "Built form: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#eeece6","#17181a","#b5651d","#4a6670"],"head":"Syne","body":"DM Sans","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
Quiet room: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; s 1.5 1 97 98 i frame a90; p 56.2 5 18.2 37; p 76.9 5 18.2 37; p 56.2 43.7 18.2 37; p 76.9 43.7 18.2 37; H 5 5 46.2 13.1 9.4 a; J 5 20.1 46.2 72.9 1; Z
Thin stair: bg p; s 77.1 10.8 19 66.6 i; p 71.1 5 19 65.2; H 5 5 57.8 12.7 9.9 a U; D 5 19.7 57.8 10 3 i; J 5 31.7 57.8 61.3 2; Z
Quiet section: bg p; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; s 60 62 40 28 i jali a45; p 76.2 5 18.8 47.1; s 64.6 5 9.6 47.1 b; p 64.6 53.6 30.4 27.3 d; H 5 5 54.6 23.1 9.7 k; K 5 30.1 54.6 10 2.6 i; J 5 42.1 54.6 50.9 2; Z
Raw frame: bg p; p 39.4 4 54.6 28.3; s 6 4 31.4 28.3 i; p 6 33.8 88 15.8; H 6 51.6 88 12.3 7.7 a; D 6 64.9 88 5.5 2.9 i; J 6 71.9 57 21.1 2; Q 68 71.9 26 21.1 5 k; Z
-
-
-
Quiet yard: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; p 5 5 7.1 34.8; p 13.3 10.8 7.1 34.8 m; p 21.6 16.6 7.1 34.8; p 30 22.4 7.1 34.8 m; p 38.3 28.2 7.1 34.8; H 50.4 5 44.6 16 9.1 i U; K 50.4 23 44.6 10 2.6 b; Q 5 66 40.4 14 4.9 b; J 50.4 35 44.6 58 1; Z
Open plan: bg p; s 60 62 40 28 a jali a45; s 69.4 9.5 25.1 52.1 i; p 63.4 5 25.1 50.9; H 5 5 49.1 13.2 11.3 b; J 5 20.2 49.1 72.8 1; Z
-
-
Quiet column: bg p; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; H 6 4 88 14.4 13.9 b; J 6 19.9 57 26.5 2; Q 68 19.9 26 20 4.4 k; s 8.8 51.9 70.4 36.6 a @-6; p 8.8 51.9 70.4 36.6 b @6
`);

  F("poetryq", "Poetry quarterly", "Modern", "Poetry quarterly: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#faf6ee","#24201c","#7a3b69","#5f7a61"],"head":"Cardo","body":"Lora","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
Early letter: bg p; s 65.2 9.6 18.9 53 a; p 71.2 5 18.9 51.8; H 5 5 58 22.8 9.1 k U; Q 5 29.8 58 10 4.8 k; J 5 41.8 58 51.2 2; Z
-
Paper orchard: bg i; s 0 0 46.7 100 b circ; p 4.2 9 38.3 82 o; s -4 -3 54.7 106 b ring; H 51.7 5 43.3 22.9 11.6 p U; Q 51.7 29.9 43.3 10 4 p; J 51.7 41.9 43.3 51.1 1; Z
-
-
-
-
-
-
-
`);

  F("sciencej", "Science notebook", "Modern", "Science notebook: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f1f5f2","#0b1f2a","#2a9d8f","#e76f51"],"head":"Big Shoulders Display","body":"Source Serif 4","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
Dense neuron: bg i; s -6 74 28 20 b hex a70; s -0.6 19.5 90 64 p ring; s 30.1 43.3 44 31 p ring; p 5 5 20.2 25.6; p 17.1 32 20.2 25.6 m; p 5 59.1 20.2 25.6; H 42.3 5 52.7 19.1 10 p U; O 42.3 26.1 52.7 10 2.4 a; J 42.3 38.1 52.7 54.9 2; Z
Fluid cell: bg i; s -10.5 39.8 90 64 a ring; s 49.8 51.6 44 31 a ring; H 6 4 88 16 12.6 w U; J 6 21.5 57 34 2; O 68 21.5 26 20 2.4 b; p 37.4 57.5 48.8 34.5 o
-
-
-
Orbital trace: bg p; s 10.8 20 90 64 i ring; s 25.8 52.8 44 31 i ring; H 6 4 88 15.6 15.6 k; p 6 21.6 73.3 7.1; p 11.5 30.1 73.3 7.1 m; p 6 38.6 73.3 7.1; J 6 48.2 88 44.8 2; Z
-
-
-
-
-
-
`);

  F("minimal", "Bare pages", "Modern", "Bare pages: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fbfaf7","#111111","#d1495b","#9a9a9a"],"head":"Josefin Sans","body":"Manrope","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
Plain note: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; H 6 4 88 16 11.1 i; J 6 21.5 88 36.4 3; s 21.3 59.9 45.4 32.1 i circ; p 25.4 62.8 37.2 26.3 o; s 17.3 56.9 53.4 38.1 i ring
Calm edge: bg p; s 86 6 7 5 a; p 0 0 48.8 25.8; s 51.3 0 48.8 25.8 b; p 0 27.5 48.8 25.8; p 51.3 27.5 48.8 25.8; H 6 55.3 88 9 9.5 a c; J 6 65.3 57 27.7 2; Q 68 65.3 26 22 4.6 a; Z
-
-
-
-
Soft edge: bg p; s 0 0 100 31.5 a; p 20 6.3 60 18.9 r; H 6 33.5 88 11.1 10.1 a U c; D 6 45.6 88 5.5 2.9 i c; J 6 52.6 57 40.4 2; Q 68 52.6 26 22 4.2 i; Z
-
-
-
-
`);

  F("brutal", "Brutalist", "Modern", "Brutalist: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#eaeaea","#0a0a0a","#ff2a00","#ccff00"],"head":"Archivo Black","body":"Space Mono","shelf":"modern"},
`
-
-
-
Wrong cut: bg b; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; s -10 46.9 120 11.7 i @9; M 4 4.3 92 10.1 k r; H 5.4 16 90.6 18.7 19 i U r; p 0 36.3 48.8 20.7; p 51.3 36.3 48.8 20.7; p 0 58.7 48.8 20.7; s 51.3 58.7 48.8 20.7 i
-
-
-
-
-
-
-
-
`, `
-
-
Block error: bg p; s 0 0 100 3 i; s 59.7 5 35.3 77.8 k; p 66.7 6.6 21.3 23.8; p 66.7 32 21.3 23.8 m; p 66.7 57.4 21.3 23.8; H 5 5 49.7 20.4 10.2 i; J 5 27.4 49.7 65.6 1; Z
-
-
Block slab: bg p; H 6 4 88 16 11.6 k U c; J 6 21.5 57 22.9 2; Q 68 21.5 26 20 4.6 k; p 6 46.4 43.4 22.4; p 50.6 46.4 43.4 22.4; p 6 69.6 43.4 22.4; s 50.6 69.6 43.4 22.4 i
Loud mass: bg p; p 54.2 5 19.8 36.4; p 75.2 5 19.8 36.4; p 54.2 42.2 19.8 36.4; s 75.2 42.2 19.8 36.4 a; H 5 5 44.2 14.3 9.2 k U; J 5 21.3 44.2 71.7 1; Z
Harsh order: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; p 23.1 4 45.3 32 o; H 6 38 88 8.5 12.3 i c; J 6 47.5 57 45.5 2; O 68 47.5 26 22 2.4 i; Z
-
-
Zero module: bg p; K 6 4 88 3.4 2.3 k; H 6 8 88 17.7 14 k U; p 0 27.7 49.4 17.9; p 50.6 27.7 49.4 17.9; p 0 46.4 49.4 17.9; s 50.6 46.4 49.4 17.9 a; J 6 66.8 88 26.2 3; Z
-
-
`);

  F("seventies", "Seventies warmth", "Modern", "Seventies warmth: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f6e7cb","#3b1f0f","#d9631e","#7a8b2a"],"head":"Shrikhand","body":"Lora","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Sunset current: bg p; s 12.4 17.3 90 64 b ring; s 58.2 40.6 44 31 b ring; K 6 4 88 3.4 2.3 k; H 6 8 88 15.1 13.8 i; p 14 25.1 36.5 18.8; p 55.3 31.1 38.1 17.5 m; p 25.1 45.9 34.9 12.8; J 6 61.2 88 31.8 3; Z
-
Golden drive: bg p; s -7.1 5.1 90 64 i ring; s 43.7 60.3 44 31 i ring; K 6 4 88 3.4 2.3 i; H 6 8 88 15.1 13 k U; p 23.7 25.1 49.8 43.6 r; s 14 52.1 16.6 13.1 b circ; J 6 71.2 88 21.8 2; Z
-
Avocado current: bg p; s -10 0.8 90 64 a ring; s 46.7 59.2 44 31 a ring; H 6 4 88 13 10.4 k U; J 6 18.5 88 28.4 2; p 6 48.9 40.5 24.1; p 51.8 56.7 42.2 22.4 m; p 18.3 75.6 38.7 16.4
-
-
Lazy jam: bg p; s 6.3 37.7 90 64 b ring; s 49.4 50.1 44 31 b ring; p 0 0 32.8 100 o; H 37.8 5 57.2 15.9 7.4 i; J 37.8 22.9 57.2 70.1 2; Z
-
-
-
-
`);

  F("memphis", "Memphis play", "Modern", "Memphis play: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fff8f0","#1b1b3a","#ff6b9d","#00c2d1"],"head":"Quicksand","body":"Work Sans","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
-
Pop toybox: bg p; s 68 72 30 21 b dotgrid a80; s 0 86 100 14 a wave a85; H 6 4 88 9 10.2 i c; J 6 14.5 88 31 3; s 4.6 51.1 61.6 40.9 i; p 10.6 47.5 61.6 40.1
-
-
Wiggly toybox: bg p; s 22.6 0 54.9 38.8 a circ; p 27.5 3.5 45 31.8 o; s 18.6 -3 62.9 44.8 a ring; H 6 40.8 88 10 7.3 i U; D 6 51.8 88 5.5 2.9 k; J 6 58.8 57 34.2 2; Q 68 58.8 26 22 4.6 i; Z
Bouncy squiggle: bg p; p 5 5 27 63.8 o; H 37 5 58 16.3 7 k U; Q 37 23.3 58 10 4 i; J 37 35.3 58 57.7 2; Z
-
-
-
-
-
`);

  F("punk", "Photocopy zine", "Modern", "Photocopy zine: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f2f0e9","#0c0c0c","#ff3b30","#ffe600"],"head":"Permanent Marker","body":"Special Elite","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
-
-
Riot flyer: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; s 0 0 100 9 i checker a90; p 6 4.8 47.5 18.5 b @-7; p 44.7 13.1 47.5 18.5 b @6; p 14.8 25.4 47.5 18.5 b @-3; H 6 47.2 88 9.5 8.3 i U; J 6 57.7 57 35.3 2; O 68 57.7 26 22 2.4 k; Z
-
Loud manifesto: bg p; p 5 19.6 6 34; p 12.3 14.7 6 34 m; p 19.5 9.9 6 34; p 26.7 5 6 34 m; H 37.8 5 57.2 16.9 9.3 k; O 37.8 23.9 57.2 10 2.4 i; K 5 56.6 27.8 14 2.6 i; J 37.8 35.9 57.2 57.1 2; Z
Squat demo: bg i; s -3 68.4 106 31.6 b torn; H 6 4 88 11.6 11.5 a; J 6 17.1 88 33.4 2; p 6 53.3 47.5 17.8 b @-7; p 44.7 61.2 47.5 17.8 b @6; p 14.8 73 47.5 17.8 b @-3
-
-
-
-
`);

  F("photobook", "Photo book", "Modern", "Photo book: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f7f5f0","#121212","#8c6d46","#42576b"],"head":"Cormorant Garamond","body":"DM Sans","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
Inland exposure: bg p; s 53.6 5 41.4 65.1 k; p 60.6 6.6 27.4 19.6; p 60.6 27.8 27.4 19.6 m; p 60.6 48.9 27.4 19.6; H 5 5 43.6 12.4 11.6 k; O 5 19.4 43.6 10 2.4 k; J 5 31.4 43.6 61.6 1; Z
-
Distant witness: bg i; H 6 4 88 9 11 w c; J 6 14.5 57 30 2; O 68 14.5 26 20 2.4 p; s 0 46.5 88 45.5 p; p 8.8 55.6 70.4 27.3
Salt frame: bg i; s 6 4 88 31.8 a; p 23.6 10.4 52.8 19.1 a; H 6 37.8 88 9 12.6 p; D 6 47.8 88 5.5 2.9 p; J 6 54.8 88 38.2 2; Z
-
Early survey: bg p; s 6 4 88 32.2 k; p 13 5.6 74 8.6; p 13 15.8 74 8.6 m; p 13 26 74 8.6; H 6 38.2 88 13.7 7 a; D 6 52.9 88 5.5 2.9 i; J 6 59.9 88 33.1 3; Z
-
-
-
-
-
-
`);

  F("wedding", "Wedding album", "Modern", "Wedding album: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fbf6f0","#3b2f2f","#b08968","#8a9a86"],"head":"Pacifico","body":"Cormorant Garamond","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
Ivory promise: bg p; p 10.7 9.7 24.1 34.5; p 36.8 6.4 24.1 34.5; p 63 3.1 24.1 34.5 m; M 4 45.8 92 14 i; H 4 61.4 65.9 19.1 18.1 k; D 25 82.1 70 14.9 2.8 i
-
-
-
`, `
Garden aisle: bg p; s 2 1.4 96 97.2 b frame2; p 18.3 4 63.4 42.4 r; s 6 30.3 21.1 12.7 a circ; H 6 48.4 88 14 8.3 i; J 6 63.4 57 29.6 2; Q 68 63.4 26 22 4.7 i; Z
-
Chapel keepsake: bg p; s 6 4 88 53 k; p 13 5.6 74 15.5; p 13 22.7 74 15.5 m; p 13 39.9 74 15.5; H 6 59 88 13.3 11.5 i U; J 6 73.3 57 19.7 2; Q 68 73.3 26 19.7 4.2 k; Z
-
-
Garden welcome: bg p; p 5 5 17.9 59.9; s 22.9 5 17.9 59.9 i; p 27.9 23 7.9 22.8 b; H 45.7 5 49.3 20.1 9.9 k; Q 45.7 27.1 49.3 10 4 i; O 5 67.9 35.7 14 2.4 i; J 45.7 39.1 49.3 53.9 1; Z
-
-
-
Golden supper: bg p; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 2 1.4 96 97.2 i frame2; H 6 4 88 12.1 8.1 i U c; J 6 17.6 57 27.3 2; Q 68 17.6 26 20 4.6 i; p 0 46.9 27.3 40.6 a; p 30.3 51.4 27.3 40.6 a; p 60.7 46.9 27.3 40.6 a
Golden toast: bg p; p 58.3 5 30.7 55 r; s 52.3 39.1 10.2 16.5 i circ; H 5 5 42.3 17.7 7.6 k; Q 5 24.7 42.3 10 4.4 i; Q 52.3 63 42.7 14 4.1 k; J 5 36.7 42.3 56.3 1; Z
-
`);

  F("kids", "Young readers", "Modern", "Young readers: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fff9e6","#22223b","#ef476f","#06d6a0"],"head":"Fascinate Inline","body":"Quicksand","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
-
Giggly puzzle: bg p; s -10 -1.8 40 28 a circ; p 27.9 4 60.7 42.9 o; H 6 48.9 88 9.6 8.3 k; J 6 59.5 57 33.5 2; O 68 59.5 26 22 2.4 i; Z
Brave den: bg p; H 6 4 88 11 11.7 k; p 50.5 17 49.5 35 o; J 6 54.5 88 38.5 3; Z
-
Happy lab: bg p; p 5 5 17.1 59; s 22.1 5 25.6 59 b; p 27.1 16.8 15.6 22.4 b; H 52.7 5 42.3 13.1 7.8 k; O 5 67 42.7 14 2.4 k; J 52.7 20.1 42.3 72.9 1; Z
-
Curious garden: bg p; s 82 2 14 10 a star; p 39.6 0 56 39.6 o; H 6 41.6 88 13.8 10.3 k U; J 6 56.4 57 36.6 2; Q 68 56.4 26 22 4 k; Z
Rocket story: bg p; s 5 5 42.1 49.6 b circ; p 8.8 9.5 34.5 40.7 o; s 1 2 50.1 55.6 b ring; H 52.1 5 42.9 22.5 10.3 i; O 5 57.6 42.1 14 2.4 k; J 52.1 29.5 42.9 63.5 1; Z
-
-
Silly treasure: bg p; K 6 4 88 3.4 2.3 i c; H 6 8 88 17.3 13.5 k c; p 6 27.3 35.4 24.2; p 46 35.1 36.9 22.5 m; p 16.8 54.1 33.8 16.4; J 6 73 88 20 2; Z
`);

  F("garden", "Garden notes", "Modern", "Garden notes: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f4f1e4","#1f2d1b","#6a994e","#bc6c25"],"head":"Amatic SC","body":"Lora","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Early border: bg p; p 76.9 5 18.1 32.7; s 65.8 5 9.1 32.7 i; p 65.8 39.2 29.2 18.6 d; H 5 5 55.8 18.4 9.9 k U; D 5 25.4 55.8 10 3 k; Q 65.8 60.8 29.2 14 3.7 k; J 5 37.4 55.8 55.6 2; Z
-
-
-
Mossy walk: bg p; p 54.5 5 40.5 59.8 o; H 5 5 44.5 12.7 9 b; Q 54.5 67.8 40.5 14 4.3 i; J 5 19.7 44.5 73.3 1; Z
-
-
-
-
-
-
-
`);

  F("tech", "Screen age", "Modern", "Screen age: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#eef2ff","#0b0f1a","#6c5ce7","#00d1b2"],"head":"Syne","body":"DM Sans","shelf":"modern"},
`
-
-
-
-
-
-
-
-
Patch kernel: bg a; s 2 4 30 21 p dotgrid a80; p 14 3.5 30.2 54.1; s 44.2 3.5 45.2 54.1 b; p 49.2 19.7 35.2 20.6 b; H 14.6 59.2 70.8 13.4 14.9 w c; M 4 74.2 92 10 w c; K 5 95 60 3.6 2.4 w
-
-
-
`, `
-
Quiet sandbox: bg p; s 6 4 42.8 16.6 i; p 51.3 4 42.8 16.6; p 6 22.4 42.8 16.6; p 51.3 22.4 42.8 16.6; H 6 41 88 12.8 10.2 i; D 6 54.8 88 5.5 2.9 i; J 6 61.8 88 31.2 3; Z
-
-
Dense stack: bg i; s 5 5 37.4 69 p circ; p 8.4 11.2 30.7 56.6 o; s 1 2 45.4 75 p ring; H 47.4 5 47.6 13.7 8.9 a U; D 47.4 20.7 47.6 10 3 b; J 47.4 32.7 47.6 60.3 1; Z
Open-source system: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 60 62 40 28 p jali a45; H 6 4 88 16 8.4 p U; J 6 21.5 57 38.3 2; Q 68 21.5 26 20 4.7 a; s 28.6 61.8 42.7 30.2 b circ; p 32.5 64.5 35 24.8 o; s 24.6 58.8 50.7 36.2 b ring
Open feed: bg i; s 2 72 30 21 p dotgrid a80; s 15.2 10.5 24.2 63.3 b; p 9.2 5 24.2 61.9; H 44.6 5 50.4 15.6 10.3 b; J 44.6 22.6 50.4 70.4 1; Z
-
Remote kernel: bg p; s -6 4 28 20 b hex a70; s 0 62 40 28 a jali a45; p 5 5 24.9 43.4; s 31.9 5 13.3 43.4 b; p 5 49.9 40.2 25.1; H 50.2 5 44.8 19.1 8.1 a; J 50.2 26.1 44.8 66.9 1; Z
-
-
Beta node: bg i; s 74 66 26 24 p bars; p 53.8 5 27.6 16.6; p 67.4 23 27.6 16.6 m; p 53.8 41.1 27.6 16.6; H 5 5 43.8 18.5 10.9 b; Q 5 25.5 43.8 10 3.8 b; J 5 37.5 43.8 55.5 1; Z
Dense release: bg i; s 5 5 35.7 48.7 p circ; p 8.2 9.4 29.3 39.9 o; s 1 2 43.7 54.7 p ring; H 45.7 5 49.3 22.1 10 a; D 45.7 29.1 49.3 10 3 b; Q 5 56.7 35.7 14 3.8 w; J 45.7 41.1 49.3 51.9 1; Z
`);

  F("gallery", "Gallery catalogue", "Modern", "Gallery catalogue: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f4f2ee","#141414","#c0392b","#2d5d7b"],"head":"Tenor Sans","body":"Manrope","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
Small opening: bg i; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; H 6 4 88 11.5 15.4 p c; p 60 17.5 40 38.4; s 0 17.5 60 38.4 p; p 5 21.3 50 14.6 b; J 6 58.4 88 34.6 3; Z
Blue canvas: bg i; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; H 6 4 88 16 9.2 w U; J 6 21.5 88 34.8 2; s 6 58.3 88 33.7 a; p 14.8 65 70.4 20.2 r
Permanent room: bg i; H 6 4 88 17 9.5 p; s 14 23 74 43.2 b; p 28.8 31.6 44.4 25.9 m; J 6 68.7 88 24.3 2; Z
-
-
Blue study: bg p; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; s 14.6 9 21.1 45.5 a; p 8.6 5 21.1 44.6; H 40.2 5 54.8 23.2 9 k; Q 40.2 30.2 54.8 10 4.8 b; Q 5 57.5 30.2 14 4.8 i; J 40.2 42.2 54.8 50.8 2; Z
-
-
-
Private hanging: bg i; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; s 5 5 34.6 56.1 a; p 11.9 10.6 20.8 44.9 a; H 44.6 5 50.4 23.8 10.7 p; Q 44.6 30.8 50.4 10 3.8 w; Q 5 64.1 34.6 14 4.3 w; J 44.6 42.8 50.4 50.2 1; Z
-
Large work: bg p; p 26.1 5 21.1 61.7; s 5 5 21.1 61.7 i; p 10 35.9 11.1 23.4 b; H 52.2 5 42.8 14.2 8.2 a U; J 52.2 21.2 42.8 71.8 1; Z
`);

  F("wellness", "Slow living", "Modern", "Slow living: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f5f1ea","#26352f","#7f9c8b","#d4a373"],"head":"Italiana","body":"Manrope","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
-
-
-
Easy bath: bg p; s 14.5 2.7 90 64 b ring; s 45.9 57.4 44 31 b ring; H 6 4 88 16 10.2 k; J 6 21.5 57 33 2; D 68 21.5 26 20 3 k; p 0 56.5 40.5 19.9; p 45.8 62.9 42.2 18.5 m; p 12.3 78.5 38.7 13.5
-
-
Unhurried bath: bg p; s 15.8 16.1 90 64 i ring; s 48.3 49.8 44 31 i ring; p 59.8 5 6.1 68.2; p 67.1 5 6.1 68.2 m; p 74.4 5 6.1 68.2; p 81.6 5 6.1 68.2 m; p 88.9 5 6.1 68.2; H 5 5 49.8 23.4 7.6 i; K 5 30.4 49.8 10 2.6 i; J 5 42.4 49.8 50.6 1; Z
Restful habit: bg p; s -14.1 39.8 90 64 b ring; s 45 63.9 44 31 b ring; s 0 0 100 36.3 b; p 10 3.6 80 29 a; H 6 38.3 88 12.6 9.4 i U; J 6 51.9 88 41.1 2; Z
Warm balance: bg p; s 0 76 100 24 b sunrise a70; s 24.8 26.1 90 64 b ring; s 45.5 59.5 44 31 b ring; H 6 4 88 16 11.5 i c; J 6 21.5 57 34.7 2; Q 68 21.5 26 20 4 i; p 39.4 58.2 54.6 21; s 6 58.2 31.4 21 b; p 6 80.7 88 11.3
-
Soft practice: bg p; s -14.8 0.7 90 64 a ring; s 47.4 54.1 44 31 a ring; H 6 4 88 13.7 17 k U; s 6 19.7 70.4 24.9 b; p 20.1 24.7 42.2 14.9; J 6 47.1 88 45.9 2; Z
`);

  F("street", "Street paper", "Modern", "Street paper: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f0ede5","#101010","#f72585","#4cc9f0"],"head":"Rubik Mono One","body":"Inter","shelf":"modern"},
`
-
-
-
-
Subway drop: bg a; s -10 41.8 120 9.3 p @-16; M 4 3.7 92 12.5 k; p 12 17.8 18.7 32.2; p 31.9 22.4 18.7 32.2 m; p 51.8 27 18.7 32.2; p 71.6 31.6 18.7 32.2 m; H 4 65.4 74.6 13.4 9.2 i; D 25 80.4 70 16.6 2.8 i
-
-
-
-
-
-
-
-
`, `
-
Kerb shift: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; p 6 4 16.6 30.5; p 23.8 9.1 16.6 30.5 m; p 41.7 14.2 16.6 30.5; p 59.5 19.2 16.6 30.5 m; p 77.4 24.3 16.6 30.5; H 6 56.8 88 12.7 9.1 k; J 6 70.5 57 22.5 2; D 68 70.5 26 22 3 i; Z
-
Mural lane: bg p; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 6 4 35.2 44.7; s 41.2 4 52.8 44.7 b; p 46.2 17.4 42.8 17 b; H 6 50.7 88 12.7 9.4 k; J 6 64.4 57 28.6 2; Q 68 64.4 26 22 4 k; Z
-
-
-
-
-
-
-
Night crew: bg i; s 0 0 100 3 b; s 2 67.3 24 17 a burst a92; s 5 5 39.4 63.5 k; p 12 6.6 25.4 19; p 12 27.2 25.4 19 m; p 12 47.9 25.4 19; H 49.4 5 45.6 23.7 11.3 b U; K 49.4 30.7 45.6 10 2.6 w; J 49.4 42.7 45.6 50.3 1; Z
`);

  F("motor", "Motor journal", "Modern", "Motor journal: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f3efe6","#111418","#c1121f","#ffb703"],"head":"Bebas Neue","body":"Work Sans","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
-
-
-
-
-
-
-
Late rally: bg i; K 6 4 88 3.4 2.3 p c; H 6 8 88 11.2 8.1 p U c; p 60 21.2 40 32.2; s 0 21.2 60 32.2 p; p 5 30.9 50 12.2 b; J 6 55.9 88 37.1 2; Z
-
-
-
-
`);

  F("cinema", "Screen weekly", "Modern", "Screen weekly: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f5ecd9","#13100e","#9b111e","#d4af37"],"head":"Limelight","body":"Merriweather","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
Silver marquee: bg i; s 2 1.4 96 97.2 p frame2; H 6 4 88 16.8 15.5 p U; s 6 38 84 13 a @18; p 23.5 25.4 49 38.2 b @-5; J 6 68.7 88 24.3 2; Z
-
-
-
Midnight matinee: bg i; s 2 1.4 96 97.2 p frame2; K 6 4 88 3.4 2.3 w c; H 6 8 88 17.2 15.4 w c; p 6 27.2 48.2 20.3; s 56.2 27.2 27.5 20.3 a; p 6 49 77.7 10.9; J 6 62.4 88 30.6 2; Z
Velvet cast: bg i; s 2 1.4 96 97.2 a frame2; K 6 4 88 3.4 2.3 b; H 6 8 88 10.1 16.2 w U; p 52.6 20.1 31.1 23.5; s 6 20.1 46.6 23.5 b; p 11 27.2 36.6 8.9 b; J 6 46.1 88 46.9 3; Z
-
Opening marquee: bg i; s 2 1.4 96 97.2 p frame2; s 51.3 11 30 69.3 a; p 57.3 5 30 67.8; H 5 5 42.2 19.3 8.9 w; Q 5 26.3 42.2 10 4 b; J 5 38.3 42.2 54.7 1; Z
-
-
Double screening: bg i; s 2 1.4 96 97.2 b frame2; s 82 86 14 10 p star; p 57.3 5 37.7 54 o; H 5 5 47.3 13.5 9.4 w; Q 57.3 62 37.7 14 4.3 b; J 5 20.5 47.3 72.5 1; Z
`);

  F("cafe", "Café culture", "Modern", "Café culture: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f6eee3","#2b1a12","#a65a36","#3d6b66"],"head":"Caveat","body":"Lora","shelf":"modern"},
`
-
-
-
-
-
-
-
-
-
-
-
-
`, `
-
Second regular: bg i; s 0 0 2.4 100 p; s 3.6 0 1.2 100 p; p 54.9 5 18.4 35.5; p 75.8 16.4 19.2 33 m; p 60.5 44.3 17.6 24.1; H 5 5 44.9 12.9 8.4 w U; D 5 19.9 44.9 10 3 p; J 5 31.9 44.9 61.1 1; Z
-
-
-
Crowded cup: bg p; s 44.2 33.1 40 28 a ring; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 5 5 32.3 55.2 o; H 42.3 5 52.7 20.2 11.7 i U; K 42.3 27.2 52.7 10 2.6 k; O 5 63.2 32.3 14 2.4 k; J 42.3 39.2 52.7 53.8 2; Z
-
-
-
-
-
-
-
`);
})();
