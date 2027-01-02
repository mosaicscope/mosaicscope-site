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
Harbour getaway: bg i; s 74 57 24 17 b burst a92; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; M 4 4.9 92 13.6 b c; p 6 20.1 81.2 52.5; H 5.6 74.2 88.7 14.8 13.5 b U c
Midnight ledger: bg i; s 74 44.3 24 17 a burst a92; M 4 4.2 92 11.6 p c; p 4.7 17.4 63.8 47.3; p 70.5 17.4 25.3 14.8 m; p 70.5 33.6 25.3 14.8 m; p 70.5 49.9 25.3 14.8 m; H 10.5 66.3 79.1 14.8 12.1 w c
Double shakedown: bg i; s 0 4.3 100 54.8 b; p 10 9.8 80 43.8 r; H 4.8 60.7 91.2 11.8 14.6 w r; M 4 74.1 92 13 b r
Rainy ledger: bg p; s 74 35.5 24 17 i burst a92; s 0 0 100 3 i; H 18.2 4.6 77.8 11.5 16.2 a U r; M 4 17.7 92 9.4 a r; p 0 28.7 49.3 56.1; p 50.8 28.7 49.3 49.4; I 30 95 40 3.4 a
Midnight shakedown: p 0 0 100 100; s -10 19.3 120 9.9 a @16; M 6 77 83.6 10.2 w bx=i; H 27 8 69 21.5 11.4 p bx=i U; L 0 62 57.7 32 12 3.4 w
Midnight informer: bg a; H 31.6 5 64.4 15.7 9.1 p U; p 33.6 23.8 60.4 54.3 b; M 31.6 81.2 64.4 9.2 p; L 0 3 22.4 25.6 14 3.6 p; L 1 3 54.2 25.6 14 3.7 p
Silent payoff: p 0 0 100 100; s 2 59.9 24 17 i burst a92; M 6 4 50.8 11.1 i bx=b; H 38.5 72.4 57.5 16.9 13.5 w bx=i; L 0 5 19.8 32 12 4 w
Dockside motive: p 0 0 100 100; s -10 0.1 40 28 p circ; M 6 5.4 53.9 10.1 w bx=i; H 47.3 66.4 48.7 19.8 12.7 a bx=p U
Back-lane ledger: bg i; H 35.7 3.9 60.3 17.3 18.5 p U r; M 35.7 22.8 60.3 10.4 b r; p 35.7 34.8 34.7 54.4; p 73.4 41.3 22.6 47.9 m; L 0 3 9.7 29.7 14 3.4 b; L 1 3 35.1 29.7 14 4 b; L 2 3 60.6 29.7 14 4 b; K 5 95 60 3.6 2.4 b
Back-lane verdict: bg p; s 0 97 100 3 i; p 36.5 4.9 56.3 60; p 12.4 4.9 22.1 19.1 m; p 12.4 25.4 22.1 19.1 m; p 12.4 45.8 22.1 19.1 m; H 19.9 66.5 76.1 11.9 13.9 k r; M 4 80 92 11.2 i r
Back-lane informer: bg a; M 31.3 3.5 64.7 9.5 p r; p 55.9 14.6 40.1 33.4; s 31.3 14.6 22.6 33.4 p; p 31.3 49.5 64.7 19; H 31.3 70.1 64.7 11.5 19.3 p U r; L 0 3 9.2 25.3 14 3.3 p; L 1 3 34.8 25.3 14 4.1 p; L 2 3 60.4 25.3 14 3.3 p; I 4 95 40 3.4 p r
Sly verdict: bg i; s 0 0 2.4 100 b; s 3.6 0 1.2 100 b; s -10 -4.8 40 28 a circ; p 12.8 5.3 78.7 52.6 b; H 5.9 61 88.2 17.6 13.9 w U c; M 4 80.2 92 10 b c; K 5 95 60 3.6 2.4 w
Neon stakeout: p 0 0 100 100; s -10 71.7 40 28 b circ; M 6 81.2 56.1 11.2 w bx=a; H 47.1 14.9 48.9 18.9 14.2 w bx=a; L 0 62 58.9 32 12 3.9 w
`, `
Wharf motive: bg i; H 6 4 88 16 13 b; J 6 21.5 57 30 2; D 68 21.5 26 20 3 w; s 0 53.5 88 38.5 a; p 17.6 57.4 52.8 30.8 r
Neon ledger: bg i; s 0 0 100 3 b; H 6 4 88 10.4 15.7 b U; s 0 16.4 100 33.3 p; p 10 19.7 80 26.6; J 6 52.2 88 40.8 3; Z
Back-lane racket: bg i; s 70 2.1 40 28 b circ; s 61.1 5 33.9 52.5 p; p 67.9 10.3 20.3 42; H 5 5 51.1 14.4 9 p; D 61.1 60.5 33.9 14 3 b; J 5 21.4 51.1 71.6 1; Z
Back-lane motive: bg p; s 2 22.2 24 17 i burst a92; p 7 6.5 27.2 69 b; H 41.2 5 53.8 20.9 8.4 k; J 41.2 27.9 53.8 65.1 2; Z
Harbour informer: bg p; K 6 4 88 3.4 2.3 k; H 6 8 88 12.8 8.7 i U; p 6 22.8 77.8 26.7 m; J 6 52 88 41 2; Z
Dockside caper: bg p; H 6 4 88 16 10.9 k U; J 6 21.5 57 27.9 2; O 68 21.5 26 20 2.4 k; p 6 51.4 88 40.6 m
Rainy stakeout: bg i; s 14.8 6.8 70.4 29.2 p @-4; p 14.8 6.8 70.4 29.2 b @4; H 6 40.8 88 13.5 7.6 b c; D 6 55.3 88 5.5 2.9 w c; J 6 62.3 88 30.7 3; Z
Razor getaway: bg i; p 62.5 5 20.2 31.1; s 84.7 5 10.4 31.1 a; p 62.5 37.6 32.5 17.5 d; H 5 5 52.5 22.5 10.2 b; D 5 29.5 52.5 10 3 p; Q 62.5 58.1 32.5 14 3.6 p; J 5 41.5 52.5 51.5 2; Z
Harbour stakeout: bg p; s 59.2 11.3 31.8 66.5 i @-6; p 59.2 11.3 31.8 66.5 b @6; H 5 5 45.2 23.8 8.3 i U; O 5 30.8 45.2 10 2.4 i; J 5 42.8 45.2 50.2 1; Z
Rainy payoff: bg p; H 6 4 88 17.5 9.1 i c; s 0 23.5 100 29.2 a; p 10 26.4 80 23.4 m; J 6 55.2 88 37.8 2; Z
Midnight verdict: bg p; s 0 0 100 3 i; H 6 4 88 9.2 15 a; p 14 15.7 40.1 12.1 b @-7; p 46.6 21.1 40.1 12.1 b @6; p 21.4 29.1 40.1 12.1 b @-3; J 6 44.5 88 48.5 2; Z
Wharf stakeout: bg p; s 0 0 100 3 a; s 6 4 88 53 i; p 23.6 14.6 52.8 31.8 r; H 6 59 88 12.5 7.7 i; J 6 72.5 88 20.5 3; Z
`);

  F("auwestern", "Australian westerns", "Australia", "Sporting westerns and cattle stories from Australian houses of the 1940s and 50s: a big horizon, slab lettering and a sunburnt two-colour palette.",
    {"pal":["#f5e4bd","#2a1a10","#b8461b","#2f6f6a"],"head":"Alfa Slab One","body":"Merriweather","shelf":"pulp"},
`
Iron muster: bg p; p 38.6 3.7 48.9 36.1; s 8.6 3.7 28 36.1 b; p 8.6 41.3 78.9 20.7; M 4 63.6 92 9.6 b c; H 11.5 74.8 77.1 15.1 12.3 a c
Red-gum posse: p 0 0 100 100 d; s 14 60 72 30 b sunrise a80; M 6 6.6 74.8 9.6 i bx=p; H 4 69.1 75.2 19.2 10.6 p bx=i; L 0 5 24.8 32 12 3.3 w
Burnt brand: bg p; s -12 84 80 22 a hill; s 40 88 74 18 a hill a80; M 35.2 3.4 60.8 13.6 a; H 35.2 18.6 60.8 14.7 19.2 k U; p 35.2 34.9 60.8 14.5 m; p 35.2 50.9 60.8 13.7; p 35.2 66.1 60.8 14.5 d; L 0 3 17.5 29.2 14 3.3 b; L 1 3 40.3 29.2 14 3.6 b; L 2 3 63.2 29.2 14 3.6 b
Long gulch: bg b; s -12 84 80 22 i hill; s 40 88 74 18 i hill a80; p 47 3.6 49 39.5 a; M 34.7 44.7 61.3 13 w c; H 34.7 59.3 61.3 21.7 16.1 p c; s 0 0 33.2 100 p; L 0 3 12.4 28.7 14 4.4 k; L 1 3 49.2 28.7 14 3.3 k
Dusty posse: bg a; s 82 86 14 10 i star; s -12 84 80 22 p hill; s 40 88 74 18 p hill a80; H 26.4 4.7 69.6 12.5 16.4 w U r; M 4 18.8 92 10.1 k r; p 0 30.5 100 58 d
Wild muster: bg b; M 32.7 3.2 63.3 10.3 w c; p 32.7 15.1 14.9 40.5; p 48.8 15.1 14.9 40.5 m; p 65 15.1 14.9 40.5; p 81.1 15.1 14.9 40.5 m; H 32.7 57.2 63.3 21 14.3 w U c; s 0 0 31.2 100 p; L 0 3 15.4 26.7 14 3.7 b; L 1 3 50.7 26.7 14 3.6 b; I 56 95 40 3.4 w r
Dusty stockade: p 0 0 100 100; s 3 2 14 10 i star; M 6 7.7 63.7 11.3 p bx=a; H 4 63.5 55.5 17.4 14.3 p bx=k U; L 0 5 25.5 32 12 4.1 w
Long homestead: bg a; s 0 97 100 3 i; M 4 4 92 11 k; p 0 16.6 100 9.1 m; p 0 27.2 100 21.1; p 0 49.8 100 9.1 d; H 4 60.4 71.8 17.2 18.9 w
Lonely trail: bg p; s 0 97 100 3 a; H 4 3.8 60 18.6 10.9 b U; p 4 24 34.8 19.8; p 40.3 24 23.7 19.8 m; p 4 45.3 19 21.8; p 24.5 45.3 19 21.8 d; p 45 45.3 19 21.8; M 4 68.7 60 13.5 i; L 0 67 28.8 30 14 3.3 a r; D 5 83.8 70 13.2 2.8 a
Iron ridge: bg a; s 0 82 36 8 i pennant; M 4 3.2 64.1 12.6 k r; p 10.4 17.4 51.3 45.9 a; H 4 64.9 64.1 16.5 14.9 p r; L 0 71.1 7.4 25.9 14 4.2 p r
Burnt canyon: bg p; H 10.8 4.6 78.5 20.2 17.8 k U c; M 4 26.4 92 10.4 a c; p 4.5 38.4 52.8 20.6; p 58.8 38.4 36.7 20.6 m; p 4.5 60.5 29.3 22.7; p 35.3 60.5 29.3 22.7 d; p 66.2 60.5 29.3 22.7
Saddle trail: bg a; s 0 82 36 8 p pennant; s 3 86 14 10 i star; M 4 4.3 92 13.1 k; p 22.5 19 59.8 49.6 a; H 4 70.2 87.7 11.9 10.3 k U
`, `
Long reckoning: bg p; K 6 4 88 3.4 2.3 k c; H 6 8 88 15.5 16.8 a U c; s 11.9 25.5 57.8 40.9 a circ; p 17.1 29.2 47.4 33.5 o; s 7.9 22.5 65.8 46.9 a ring; J 6 68.9 88 24.1 3; Z
Bitter trail: bg p; H 6 4 88 12 14 i; p 50 18 50 42; s 0 18 50 42 i; p 5 34.8 40 16 b; J 6 62.5 88 30.5 2; Z
Outback stockade: bg p; s 0 0 100 3 i; K 6 4 88 3.4 2.3 a; H 6 8 88 13.3 15.8 a U; s 10 26.5 80 33.8 i @6; p 10 26.5 80 33.8 b @-6; J 6 66 88 27 2; Z
Last stockade: bg p; p 23.6 5 18.6 61.3; s 5 5 18.6 61.3 i; p 10 17.3 8.6 23.3 b; H 47.1 5 47.9 23.9 7.7 b U; O 47.1 30.9 47.9 10 2.4 b; J 47.1 42.9 47.9 50.1 1; Z
Wild ridge: bg p; p 6 4 54.6 23.1; s 62.6 4 31.4 23.1 a; p 6 28.6 88 12.7; H 6 43.3 88 8.2 11.4 i U c; J 6 52.5 88 40.5 2; Z
Dusty reckoning: bg p; s 0 82 36 8 i pennant; s 0 97 100 3 b; H 6 4 88 16 12.1 i U; J 6 21.5 57 39.1 2; O 68 21.5 26 20 2.4 i; s 6 62.6 88 29.4 i; p 23.6 65.5 52.8 23.5 r
Dusty ridge: bg p; p 0 0 92.4 11.7; p 7.6 13.1 92.4 11.7 m; p 0 26.2 92.4 11.7; H 6 39.9 88 8.2 10.6 a; D 6 49.1 88 5.5 2.9 k; J 6 56.1 88 36.9 3; Z
Outback canyon: bg p; s -12 84 80 22 a hill; s 40 88 74 18 a hill a80; s 3 86 14 10 a star; H 6 4 88 16 12.9 k; J 6 21.5 88 38.6 2; p 6 62.1 61.6 29.9; p 69.6 62.1 24.4 9 m; p 69.6 72.5 24.4 9 m; p 69.6 83 24.4 9 m
Red-gum trail: bg p; p 50 0 50 47.7; s 0 0 50 47.7 a; p 5 4.8 40 18.1 b; H 6 49.7 88 13.6 11 a c; J 6 64.3 57 28.7 2; D 68 64.3 26 22 3 a; Z
Bitter muster: bg p; s 14 60 72 30 a sunrise a80; H 6 4 88 9 13.1 i c; J 6 14.5 88 30.5 2; p 0 47 88 9.8 m; p 0 58.3 88 22.5; p 0 82.3 88 9.8 d
Drover's canyon: bg p; s 82 86 14 10 b star; s 0 0 100 3 i; p 0 0 60 44.9; s 60 0 40 44.9 b; p 65 22.5 30 17.1 b; H 6 46.9 88 12.5 11.9 k U; J 6 60.4 88 32.6 2; Z
Drover's ambush: bg p; p 58.8 4 35.2 30.1; s 6 4 52.8 30.1 i; p 11 10 42.8 11.4 b; H 6 36.1 88 8.3 11.1 a; J 6 45.4 88 47.6 2; Z
Burnt crossing: bg p; p 38 0 62 25.4; s 0 0 36 25.4 b; p 0 26.9 100 14 d; H 6 42.9 88 13.3 9.9 a c; D 6 57.2 88 5.5 2.9 k c; J 6 64.2 57 28.8 2; D 68 64.2 26 22 3 k; Z
`);

  F("auromance", "Australian romance digests", "Australia", "Romance titles of the Australian pulp years: soft shapes round a face, a script-like serif and warm pinks against cream.",
    {"pal":["#fdf0e6","#3a1224","#d6336c","#f4a261"],"head":"Playfair Display","body":"Lora","shelf":"pulp"},
`
Summer garden: bg a; s 0 0 100 5 b scallop @180; s 0 95 100 5 b scallop; p 36.6 4.6 32.1 23.7 b @-7; p 62.7 15.1 32.1 23.7 b @6; p 42.5 30.9 32.1 23.7 b @-3; H 36.6 57.7 59.4 19.9 19.5 i U c; M 36.6 79.2 59.4 10 i c; L 0 3 14.1 30.6 14 3.3 w; L 1 3 50.1 30.6 14 3.6 w
Borrowed letter: bg a; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; H 10 3 80.1 21.2 16.2 k U c; M 4 25.8 92 12.2 w c; p 20 39.6 60.7 46.3 a; L 0 5 87.5 42 9.5 3 w; L 1 53 87.5 42 9.5 3 w r
Secret garden: bg a; s 29.7 57.1 40 28 i ring; M 4 4.1 65.4 11.2 p; p 10.5 16.9 39.2 52.4 a; H 4 70.9 65.4 13.6 9.9 p; s 70.9 0 29.1 100 b; L 0 72.4 27.4 24.6 14 3.3 i; L 1 72.4 46.9 24.6 14 3.3 i; L 2 72.4 66.5 24.6 14 3.3 i
Stolen suitor: bg a; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; H 32.5 3.9 63.5 19.4 18.2 p U r; M 4 24.9 92 11.8 w r; p 0 39.3 54 22.9 b @-7; p 44 49.5 54 22.9 b @6; p 10 64.8 54 22.9 b @-3
Borrowed suitor: bg b; s 40 25.4 40 28 p ring; H 4 4.3 70.9 16.2 18.9 i U; M 4 22.1 92 14 i; p 8.9 37.7 14.5 50.9; p 24.6 37.7 14.5 50.9 m; p 40.3 37.7 14.5 50.9; p 56 37.7 14.5 50.9 m; p 71.7 37.7 14.5 50.9
Second heiress: bg a; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; s 33.3 44.7 40 28 i ring; M 33.2 3.3 62.8 11.2 k r; p 42 16.1 45.2 39.9 r; s 33.2 40.8 15.1 12 i circ; H 33.2 57.6 62.8 21.2 13.6 i r; L 0 3 8.6 27.2 14 3.4 w; L 1 3 47.3 27.2 14 4.3 w
Sweet suitor: bg p; s 32.7 55.3 40 28 i ring; p 16.4 3.8 46.4 44.8 a; M 4 50.2 92 12.7 k c; H 4.6 64.5 90.8 20.3 14.7 k U c; D 25 86.4 70 10.6 2.8 i c
Distant dance: bg p; M 36.8 4.2 59.2 12 k; p 36.8 18.8 32 21.4 b @-7; p 62.8 28.3 32 21.4 b @6; p 42.7 42.5 32 21.4 b @-3; H 36.8 66.9 59.2 22.9 13.5 i U; L 0 3 21.5 30.8 14 3.9 a; L 1 3 53.8 30.8 14 3.9 a
Distant waltz: bg b; s 35.4 21.2 40 28 p ring; M 4 3.7 63.1 12.2 k c; p 4 17.5 63.1 41.4 d; H 4 60.5 63.1 21.7 9.2 i U c; s 68.6 0 31.4 100 p; L 0 70.1 26.9 26.9 14 3.3 k; L 1 70.1 46.6 26.9 14 4.2 k; L 2 70.1 66.3 26.9 14 4 k; K 5 95 60 3.6 2.4 k
Second harbour: bg p; s 11 6.2 40 28 i ring; s 0 0 100 5 i scallop @180; s 0 95 100 5 i scallop; p 7.7 5.4 42.7 20.5 b @-7; p 42.5 14.5 42.7 20.5 b @6; p 15.6 28.2 42.7 20.5 b @-3; M 4 51.6 92 12.7 k r; H 31.1 65.9 64.9 21.5 14.8 k r
Summer vow: bg a; s 53.3 39.6 40 28 i ring; H 31.6 4.2 64.4 17.3 11.3 w U; M 31.6 23.1 64.4 10.2 p; p 31.6 34.9 30.7 46.1 a; p 65.3 40 30.7 46.1 a; L 0 3 22.7 25.6 14 3.6 p
Second suitor: bg b; s 4 55.1 40 28 p ring; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; p 47.5 3.9 36.4 52.3 a; H 35.4 57.8 60.6 12.9 15.5 k r; M 35.4 72.3 60.6 13.9 k r; L 0 3 11.2 29.4 14 4 k; D 25 87.8 70 9.2 2.8 k
Distant vow: bg b; s 4 72 18 12 a heart; H 34.1 3.5 61.9 20.8 11.5 i r; M 34.1 25.9 61.9 11.5 k r; p 34.1 39 24 42.8; p 59.6 39 36.4 37.7 m; L 0 3 28.5 28.1 14 3.5 k; L 1 3 57.3 28.1 14 3.4 k
`, `
Second nurse: bg p; p 0 0 40.6 100 o; H 45.6 5 49.4 13.2 9.2 i; J 45.6 20.2 49.4 72.8 1; Z
Restless vow: bg p; s 45.3 53.1 40 28 b ring; H 6 4 88 16 11.8 a U; J 6 21.5 57 38.9 2; Q 68 21.5 26 20 3.7 i; p 18.3 62.4 63.4 29.6 r; s 6 80.8 21.1 8.9 a circ
Sweet letter: bg p; p 0 0.7 54 14.8 b @-7; p 44 7.2 54 14.8 b @6; p 10 17.1 54 14.8 b @-3; H 6 34.8 88 9.3 12.1 i U c; J 6 45.1 88 47.9 2; Z
Borrowed vow: bg p; p 0 0 94 14.1; p 6 15.5 94 14.1 m; p 0 30.9 94 14.1; H 6 47 88 10.6 11.5 k c; D 6 58.6 88 5.5 2.9 k c; J 6 65.6 57 27.4 2; D 68 65.6 26 22 3 k; Z
Tender vow: bg p; p 2.6 0 74.2 52.5 o; H 6 54.5 88 11.9 8.8 a U; D 6 67.4 88 5.5 2.9 k; J 6 74.4 88 18.6 3; Z
Golden suitor: bg p; p 52.7 5 15.4 83.5; p 71.1 15 23.9 73.5; H 5 5 42.7 16.8 10.3 k; K 5 23.8 42.7 10 2.6 k; J 5 35.8 42.7 57.2 1; Z
Moonlit heiress: bg p; p 40.4 4 53.6 37.9 o; H 6 43.9 88 11.8 7 k c; D 6 56.7 88 5.5 2.9 k c; J 6 63.7 88 29.3 2; Z
Borrowed nurse: bg p; p 0 1 54 22.8 b @-7; p 44 11.1 54 22.8 b @6; p 10 26.3 54 22.8 b @-3; H 6 52.6 88 9.2 7.2 k U; D 6 62.8 88 5.5 2.9 i; J 6 69.8 57 23.2 2; Q 68 69.8 26 22 3.9 i; Z
Stolen holiday: bg p; s 51.1 36.3 40 28 a ring; H 6 4 88 11 16.3 k c; s 22.4 17 55.3 39.1 i circ; p 27.3 20.5 45.3 32.1 o; J 6 58.6 88 34.4 2; Z
Borrowed dance: bg p; p 10.1 0 49.5 35 o; H 6 37 88 13.2 11.2 i c; D 6 51.2 88 5.5 2.9 k c; J 6 58.2 57 34.8 2; K 68 58.2 26 22 2.6 k; Z
Sweet harbour: bg p; p 0 0 48.8 17.8; p 51.3 0 48.8 17.8; p 0 19.6 48.8 17.8; s 51.3 19.6 48.8 17.8 a; H 6 39.4 88 12.4 12.2 k; D 6 52.8 88 5.5 2.9 i; J 6 59.8 88 33.2 2; Z
Sweet vow: bg p; s 10.3 23.3 40 28 i ring; p 66 5 29 59.8 d; H 5 5 56 22.6 7.2 k U; K 66 67.8 29 14 2.6 i; J 5 29.6 56 63.4 2; Z
`);

  F("auscience", "Scientific thrillers", "Australia", "The paperback science thriller series of the late 1940s: a planet or disc, technical capitals and one hot colour on deep blue.",
    {"pal":["#e9f1e6","#0d1b2a","#e4572e","#2ec4b6"],"head":"Orbitron","body":"Work Sans","shelf":"pulp"},
`
Cobalt formula: bg i; s -0.7 38.7 90 64 p ring; s 40.2 62 44 31 p ring; M 4 4.2 92 10.2 p; s 7 16 86 60.8 b circ; p 14.7 21.5 70.5 49.9 o; s 3 13 94 66.8 b ring; H 4 78.4 63.5 12.9 18.8 w
Robot colony: bg b; s -4.1 5.5 90 64 i ring; s 32.9 48.1 44 31 i ring; M 31.9 3.2 64.1 13.2 i; p 31.9 18 37.5 45.7; p 71.4 18 24.6 22.1 m; p 71.4 41.6 24.6 22.1; H 31.9 65.3 64.1 19 9.4 i; L 0 3 28.3 25.9 14 3.3 i; L 1 3 47.5 25.9 14 4.1 i; L 2 3 66.8 25.9 14 3.5 i; K 5 95 60 3.6 2.4 i
Electric beam: bg b; M 4 4.8 92 9.7 k r; p 11.6 16.1 78.1 45.7 d; H 31.2 63.4 64.8 11 16.9 i r; L 0 5 76 42 21 3 i; L 1 53 76 42 21 3 i r
Seventh colony: bg p; s 27.3 20.6 90 64 b ring; s 52.5 48.5 44 31 b ring; H 10 4.4 80.1 16.6 15.2 i c; M 4 22.6 92 11.9 k c; s 0 36.1 100 54.1 b; p 10 41.5 80 43.3 a
Atomic colony: p 0 0 100 100; s -10 70.8 40 28 b circ; M 6 7 79.6 10.5 b bx=i; H 4 55 48 15.9 9.5 a bx=k
Lunar visitor: bg p; s 26.2 20.3 90 64 b ring; s 25 40.5 44 31 b ring; M 4 3.4 92 10.9 i c; p 12.5 15.9 35.1 26.4; p 52.2 24.4 36.6 24.5 m; p 23.2 45.1 33.6 17.9; H 4.8 64.6 90.5 13.9 17.3 k c; K 5 95 60 3.6 2.4 k
Unknown station: p 0 0 100 100; s 70 73.5 40 28 b circ; M 6 79.7 87.6 9.9 b bx=i; H 21.7 20.4 74.3 17.5 12.5 i bx=p U
Electric depths: bg i; s -15.5 19.3 90 64 a ring; s 47.1 60.4 44 31 a ring; s 15.9 3.8 70.6 49.9 a circ; p 22.2 8.3 57.9 40.9 o; s 11.9 0.8 78.6 55.9 a ring; M 4 55.3 92 12.5 a c; H 20.8 69.4 58.5 22.2 11.4 a c
Atomic depths: p 0 0 100 100; s 2 72 30 21 i dotgrid a80; M 6 7.4 62.3 12.2 k bx=b; H 5.6 71.7 88.7 17 11.9 p bx=i
Solar specimen: bg p; s 18.1 8.9 90 64 i ring; s 31.3 49.9 44 31 i ring; H 9.7 3.4 80.6 20.5 20 k U c; M 4 25.5 92 13.8 k c; p 0 40.9 100 42 f; K 5 95 60 3.6 2.4 i
Solar formula: bg p; M 35.9 3.7 60.1 9 k r; H 35.9 14.3 60.1 20.5 19.6 k U r; p 35.9 36.4 27.6 25; p 67.2 44.4 28.8 23.2 m; p 44.3 64.1 26.4 16.9; L 0 3 7.7 29.9 14 3.4 k; L 1 3 33.8 29.9 14 3.4 k; L 2 3 59.9 29.9 14 3.5 k; L 0 5 82.6 42 14.4 3 k; L 1 53 82.6 42 14.4 3 k r
Radio visitor: bg p; s 68 78 40 22 a tri; p 4 4.1 28.3 23.7; p 34.8 4.1 28.3 23.7; p 4 29.5 28.3 23.7; p 34.8 29.5 28.3 23.7; M 4 54.8 59 10.8 i c; H 4 67.2 59 11.4 15.5 k c; s 64.5 0 35.5 100 a; L 0 66 21.2 31 14 3.6 i; L 1 66 42.8 31 14 3.2 i; L 2 66 64.4 31 14 4.3 i; K 5 95 60 3.6 2.4 k
`, `
Electric station: bg i; H 6 4 88 16 13.6 p; J 6 21.5 88 40.1 2; p 47.8 63.6 40.2 28.4 o
Frozen raider: bg p; p 5 5 41.4 72.1 o; H 51.4 5 43.6 18.3 7.8 i; K 51.4 25.3 43.6 10 2.6 k; J 51.4 37.3 43.6 55.7 1; Z
Seventh depths: bg i; s 29.2 16.7 90 64 a ring; s 44.9 40.7 44 31 a ring; p 18.3 4 63.4 51.6 r; s 6 36 21.1 15.5 p circ; H 6 57.6 88 8.1 11.8 b; D 6 66.7 88 5.5 2.9 p; J 6 73.7 88 19.3 2; Z
Orbit signal: bg i; s 14.4 26 90 64 a ring; s 52.4 69.5 44 31 a ring; s 68 0 40 22 p tri @180; p 0 0 46 19.4; p 52 6.2 48 18 m; p 14 21.5 44 13.1; H 6 36.6 88 11.3 7.7 b; D 6 48.9 88 5.5 2.9 p; J 6 55.9 88 37.1 3; Z
Robot invasion: bg p; s 67.4 0 32.6 100 i circ; p 70.3 9 26.7 82 o; s 63.4 -3 40.6 106 i ring; H 5 5 57.4 19.4 10.3 k; D 5 26.4 57.4 10 3 i; J 5 38.4 57.4 54.6 2; Z
Unknown depths: bg i; s 68 0 40 22 b tri @180; s -7.1 2.9 90 64 p ring; s 21.4 58.2 44 31 p ring; p 0 0 46 27.3; p 52 8.8 48 25.4 m; p 14 30.3 44 18.5; H 6 50.8 88 9.7 11.7 p c; J 6 61.5 88 31.5 2; Z
Vanishing colony: bg i; s -10 -5.3 40 28 a circ; s 0 0 100 42.1 b; p 20 4.2 60 33.7 r; H 6 44.1 88 12.1 11.1 p U; D 6 57.2 88 5.5 2.9 b; J 6 64.2 88 28.8 2; Z
Unknown comet: bg i; s 70 5.6 40 28 p circ; p 17.4 0 56.4 39.9 o; H 6 41.9 88 9.6 10 b; D 6 52.5 88 5.5 2.9 w; J 6 59.5 57 33.5 2; Q 68 59.5 26 22 4 b; Z
Frozen signal: bg p; s 68 0 40 22 b tri @180; s 22.2 31.8 90 64 i ring; s 31.1 50.1 44 31 i ring; p 0 0 49.4 19.8; p 50.6 0 49.4 19.8; p 0 20.6 49.4 19.8; p 50.6 20.6 49.4 19.8; H 6 42.4 88 13.2 7.6 i; D 6 56.6 88 5.5 2.9 i; J 6 63.6 88 29.4 2; Z
Atomic station: bg p; s 0.2 7.7 90 64 i ring; s 45.6 45.6 44 31 i ring; K 6 4 88 3.4 2.3 i; H 6 8 88 13 11.1 i; p 6 23 56.8 44 a; J 6 69.5 88 23.5 2; Z
Radio specimen: bg p; s -9.2 15.9 90 64 a ring; s 36.9 56.2 44 31 a ring; p 0 0 47.3 100 o; H 52.3 5 42.7 13.1 7 k U; Q 52.3 20.1 42.7 10 3.7 k; J 52.3 32.1 42.7 60.9 1; Z
Seventh visitor: bg p; s -10 6.7 40 28 a circ; s 0 0 100 47.3 k; p 7 1.6 86 13.6; p 7 16.8 86 13.6 m; p 7 32.1 86 13.6; H 6 49.3 88 13.5 8.3 k; D 6 63.8 88 5.5 2.9 k; J 6 70.8 88 22.2 3; Z
Radio beam: bg p; p 66 0 34 100 o; H 5 5 56 18.2 8.9 i U; Q 5 25.2 56 10 3.9 k; J 5 37.2 56 55.8 2; Z
`);

  F("auwar", "War and air stories", "Australia", "War digests used hard diagonals, service stripes and condensed capitals.",
    {"pal":["#efe6d0","#1c2321","#a23b2a","#556b2f"],"head":"Oswald","body":"Source Serif 4","shelf":"pulp"},
`
Low watch: bg b; s 0 0 100 3 p; p 23.9 3.7 43.1 50.4; p 4 3.7 17.9 24.5 m; p 4 29.6 17.9 24.5; H 4 55.7 63 17.4 12.1 p U; M 4 74.7 63 10.9 w; L 0 70 27.7 27 14 4 p r; L 1 70 56.9 27 14 4.2 p r; I 30 95 40 3.4 p
Final signal: bg b; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; p 13.8 4.6 81.8 46 d; M 4 52.2 92 10.9 p r; H 15 64.7 81 12.1 9.2 p U r; K 5 95 60 3.6 2.4 w
Final sortie: bg p; H 4 4.7 67.5 14.2 14.8 b; M 4 20.5 92 10.5 i; s 5.4 53.2 89 17.7 a @12; p 23.6 36.1 52.6 51.8 b; I 56 95 40 3.4 a
Coastal signal: bg i; s 0 0 100 3 p; H 4 4.5 74.4 14 10.9 w; M 4 20.1 92 11 p; p 0 32.7 59 53.1; p 61 32.7 39 25.8 m; p 61 60 39 25.8; L 0 5 87.4 42 9.6 3 w; L 1 53 87.4 42 9.6 3 w r
Coastal raid: bg i; s 3 2 14 10 b star; p 38 3.3 62 26.7; s 0 3.3 36 26.7 a; p 0 31.5 100 14.8; H 4 47.9 85.9 19.2 10.5 w; M 4 68.7 92 13.3 p; I 56 95 40 3.4 p r
Low flank: p 0 0 100 100 d; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; M 6 74 70.7 12.9 w bx=a; H 4 26.3 72.5 21.3 10.7 p bx=b U
Final raid: bg p; s 94 0 2.4 100 a; s 90.4 0 1.2 100 a; s 88 30 9 5 i tri @90; s 2 36 9 5 i tri @90; s 88 42 9 5 i tri @90; s -3.6 19.6 98.5 13.8 a @-12; p 16 6.3 59.4 40.5 b @5; H 9 51.1 87 15 11.5 a U r; M 4 67.7 92 11.9 k r; D 5 81.2 70 15.8 2.8 k c
Silent sortie: bg b; s 2 30 9 5 p tri @90; s 2 36 9 5 p tri @90; s 2 42 9 5 p tri @90; H 4 3.5 64.6 16 9.2 p U c; M 4 21.1 64.6 9.7 p c; p 4 32.4 64.6 53.5; L 0 71.6 21 25.4 14 4 w r
Night patrol: bg p; s 94 0 2.4 100 b; s 90.4 0 1.2 100 b; s -1.9 18.1 103.3 12 a @-18; p 18.3 6.5 62.9 35.2 b @5; H 25.3 45.7 70.7 18.3 16.2 k r; M 4 65.6 92 12.6 i r; D 25 79.8 70 17.2 2.8 i c
Jungle watch: p 0 0 100 100; s 2 30 9 5 i tri @90; s 2 36 9 5 i tri @90; s 88 42 9 5 i tri @90; M 6 5.6 73.2 9.7 w bx=a; H 27.6 54.5 68.4 15.5 10.2 w bx=a; L 0 62 20.7 32 12 3.1 w
Iron flank: bg i; s 82 86 14 10 a star; s 3 14 21 15 a badge; M 32.4 3.5 63.6 12.1 p r; s 32.4 17.2 63.6 37.3 k; p 39.4 18.8 49.6 10.3; p 39.4 30.7 49.6 10.3 m; p 39.4 42.6 49.6 10.3; H 32.4 56.1 63.6 22 18.9 w U r; L 0 3 29.2 26.4 14 3.9 p; L 1 3 48.1 26.4 14 4.2 p; L 2 3 67.1 26.4 14 4.2 p; I 4 95 40 3.4 p c
Iron squadron: bg p; s 82 2 14 10 b star; s 0 0 100 3 b; p 4 24.4 11.7 30.4; p 16.9 19.4 11.7 30.4 m; p 29.8 14.3 11.7 30.4; p 42.8 9.3 11.7 30.4 m; p 55.7 4.2 11.7 30.4; M 4 56.4 63.4 9.9 a c; H 4 67.9 63.4 19.1 9.5 i c; L 0 70.4 22.3 26.6 14 3.9 b r; L 0 5 88.6 42 8.4 3 b; L 1 53 88.6 42 8.4 3 b r
Final flank: p 0 0 100 100; s 0 97 100 3 i; M 6 81.2 87.9 10.4 p bx=a; H 4 27.2 52.2 19.3 13.1 i bx=p U; L 0 5 60 32 12 3.1 w
`, `
Silent raid: bg p; p 39.4 4 54.6 30.7; s 6 4 31.4 30.7 a; p 6 36.2 88 17.3; H 6 55.5 88 12.7 11.3 i c; J 6 69.2 88 23.8 2; Z
Silent flank: bg i; p 5 5 8.6 69.9; p 14.8 5 8.6 69.9 m; p 24.5 5 8.6 69.9; p 34.3 5 8.6 69.9 m; H 47.9 5 47.1 17 10 w; J 47.9 24 47.1 69 1; Z
Iron sortie: bg i; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 56.9 5 25.4 57.6 a; H 5 5 42.7 18.2 11.4 w; Q 52.7 65.6 42.3 14 3.8 p; J 5 25.2 42.7 67.8 1; Z
Burning flank: bg p; H 6 4 88 9 10.6 a; J 6 14.5 57 30.8 2; Q 68 14.5 26 20 4.1 a; p 6 47.3 43.4 21.9; p 50.6 47.3 43.4 21.9; p 6 70.1 43.4 21.9; p 50.6 70.1 43.4 21.9
Night signal: bg p; s 0 0 100 53.6 b; p 10 10.7 80 32.2; H 6 55.6 88 13.6 8.3 k; J 6 70.2 88 22.8 2; Z
Broken watch: bg i; H 6 4 88 16.7 11.1 w U c; p 14 22.7 71 40.8; J 6 66 88 27 2; Z
Forward raid: bg i; H 6 4 88 14.1 8.9 p; J 6 19.6 88 24.8 2; p 6 60.1 21.1 31.9; p 28.3 55.5 21.1 31.9 m; p 50.6 51 21.1 31.9; p 72.9 46.4 21.1 31.9 m
Northern bridge: bg p; p 31 0 69 51.2; p 0 0 29 24.9 m; p 0 26.3 29 24.9; H 6 53.2 88 13 11 i; J 6 67.2 57 25.8 2; Q 68 67.2 26 22 3.6 k; Z
Broken signal: bg i; s 82 2 14 10 a star; p 39.4 4 54.6 26.5; s 6 4 31.4 26.5 b; p 6 32 88 14.7; H 6 48.7 88 8.6 11 p; D 6 58.3 88 5.5 2.9 w; J 6 65.3 88 27.7 3; Z
Iron outpost: bg i; K 6 4 88 3.4 2.3 w c; H 6 8 88 15.9 14 p c; p 6 25.9 78.6 11.7 m; p 6 39.1 78.6 17.6; p 6 58.1 78.6 11.7 d; J 6 72.3 88 20.7 2; Z
Final patrol: bg i; s 82 86 14 10 p star; s 0 0 2.4 100 p; s 3.6 0 1.2 100 p; H 6 4 88 11.6 15.2 p U; p 6 17.6 16.4 38.4; p 23.6 17.6 16.4 38.4 m; p 41.2 17.6 16.4 38.4; p 58.7 17.6 16.4 38.4 m; J 6 58.5 88 34.5 3; Z
Broken beachhead: bg p; p 6 4 88 6.3 m; p 6 11.8 88 15.6; p 6 28.9 88 6.3 d; H 6 37.2 88 9 10.4 a U; J 6 47.2 57 45.8 2; Q 68 47.2 26 22 3.7 b; Z
`);

  F("ausport", "Ring and turf stories", "Australia", "Boxing, racing and cricket yarns: scoreboard capitals, checks and bold bands.",
    {"pal":["#fff6df","#161616","#e63946","#1d6f42"],"head":"Bebas Neue","body":"Inter","shelf":"pulp"},
`
Fast oval: bg a; H 12.1 3.1 75.7 17.9 18.8 p U c; s 10.3 22.6 78.4 52.5 k; p 17.3 24.2 64.4 23.9; p 17.3 49.7 64.4 23.9 m; M 4 76.7 92 10.6 w c; D 5 88.9 70 8.1 2.8 i
Heavy crowd: bg i; H 21.7 3.9 74.3 22.3 15.7 w r; s 4.4 27.8 88.6 49.3 a; p 22.1 32.7 53.2 39.4; M 4 78.7 92 11.2 p r; I 4 95 40 3.4 p r
Muddy bout: p 0 0 100 100 m; s 70 5.8 40 28 i circ; M 6 79.6 71 10.4 k bx=a; H 9.6 10 86.4 16.6 12.7 p bx=b
Record oval: bg i; s 94 0 2.4 100 b; s 90.4 0 1.2 100 b; M 4 4.7 92 13.4 p r; s 10 22.9 80 33.7 a @-4; p 10 22.9 80 33.7 b @4; H 20 61.4 76 17.2 14.1 a r; K 5 95 60 3.6 2.4 p
Fast jockey: p 0 0 100 100 d; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; M 6 6.3 63.9 10.4 i bx=a; H 16.7 53.9 66.7 14.1 11.9 p bx=b
Photo-finish comeback: p 0 0 100 100; s -10 -4.1 40 28 b circ; M 6 7.1 66.3 11.7 k bx=p; H 42 68.9 54 19.5 11.6 w bx=i U
Final title: bg i; s 2 60.9 24 17 p burst a92; M 33.4 4 62.6 9.3 w c; p 33.4 14.9 19.5 47.6; p 54.9 19.4 19.5 47.6; p 76.5 24 19.5 47.6; H 33.4 73.2 62.6 13.9 10.3 p U c; s 0 0 31.9 100 b; L 0 3 25.1 27.4 14 3.6 w
Photo-finish jockey: p 0 0 100 100; s 70 75.1 40 28 i circ; M 6 8 76.8 10.6 b bx=p; H 16.8 62.4 79.2 17.5 12 k bx=p U; L 0 62 28.8 32 12 3.5 w
Champion purse: bg a; s 0 91 100 9 i checker a90; M 32 4.1 64 12.2 w r; H 32 17.9 64 13.1 9.6 p r; p 38.4 32.6 38.4 54.1 a; L 0 3 15.8 26 14 3.7 w
Fast purse: bg i; s 94 0 2.4 100 b; s 90.4 0 1.2 100 b; p 0 4.2 100 12.6 m; p 0 18.3 100 18.8; p 0 38.6 100 12.6 d; M 4 52.8 92 11.3 w c; H 17.5 65.7 64.9 12.8 17.3 a U c; I 4 95 40 3.4 w
Champion round: p 0 0 100 100; s 2 62.8 24 17 i burst a92; M 6 80.7 69.5 11.9 p bx=b; H 23.3 35.7 72.7 14.8 11.2 w bx=i U
Twelfth sprint: p 0 0 100 100 m; s 0 0 100 9 p checker a90; M 6 79.2 62.9 9.9 k bx=a; H 4 10.6 50.6 15.1 12.8 p bx=b
`, `
Knockout oval: bg p; p 5 5 14.7 49.7; s 19.7 5 22 49.7 b; p 24.7 19.9 12 18.9 b; H 46.7 5 48.3 16.1 11.5 i; D 46.7 23.1 48.3 10 3 k; D 5 57.7 36.7 14 3 k; J 46.7 35.1 48.3 57.9 1; Z
Underdog oval: bg p; H 6 4 88 9.1 14.1 i c; p 0 15.1 40 37.4; s 40 15.1 60 37.4 a; p 45 26.3 50 14.2 b; J 6 55 88 38 2; Z
Heavy comeback: bg i; p 10 0 70 51.5 a; H 6 53.5 88 9.5 12.7 p c; D 6 64 88 5.5 2.9 a c; J 6 71 88 22 2; Z
Underdog crowd: bg i; p 61.6 5 19.7 27.2; p 75.3 33.6 19.7 27.2 m; p 61.6 62.3 19.7 27.2; H 5 5 51.6 17 10.8 a U; Q 5 24 51.6 10 4.6 p; J 5 36 51.6 57 1; Z
Underdog stakes: bg i; s 0 0 100 3 a; s 0 0 100 9 p checker a90; p 6 4 84.1 11.7; p 9.9 17.1 84.1 11.7 m; p 6 30.3 84.1 11.7; H 6 44 88 11.2 7.5 p U c; D 6 56.2 88 5.5 2.9 w c; J 6 63.2 57 29.8 2; K 68 63.2 26 22 2.6 w; Z
Rough stakes: bg p; p 6 5.1 47.5 23.7 b @-7; p 44.7 15.6 47.5 23.7 b @6; p 14.8 31.4 47.5 23.7 b @-3; H 6 58.7 88 10.3 11.9 i U; J 6 70 88 23 2; Z
Record jockey: bg p; s 74 12.2 24 17 i burst a92; s 0 0 100 3 a; s 66.5 5 28.5 51.2 k; p 73.5 6.6 14.5 23.2; p 73.5 31.4 14.5 23.2 m; H 5 5 56.5 19.2 10.5 k; D 5 26.2 56.5 10 3 b; D 66.5 59.2 28.5 14 3 b; J 5 38.2 56.5 54.8 2; Z
Record comeback: bg p; p 53.5 5 12.5 40.4 m; p 68 8.8 12.5 40.4; p 82.5 12.7 12.5 40.4 m; H 5 5 43.5 16.5 8.7 b U; K 5 23.5 43.5 10 2.6 b; Q 53.5 56.1 41.5 14 3.7 i; J 5 35.5 43.5 57.5 1; Z
Photo-finish oval: bg i; H 6 4 88 12.3 10.6 p U; s 14 18.3 66.8 21.7 k; p 21 19.9 52.8 5.1; p 21 26.6 52.8 5.1 m; p 21 33.3 52.8 5.1; J 6 42.5 88 50.5 2; Z
Champion sprint: bg p; s 54.5 5 40.5 51.5 a; p 62.6 10.2 24.3 41.2 a; H 5 5 44.5 19.8 7.5 k U; K 54.5 59.5 40.5 14 2.6 b; J 5 26.8 44.5 66.2 1; Z
Final crowd: bg p; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; H 6 4 88 12.8 9.8 k; J 6 18.3 88 32.9 3; s 0 53.2 88 38.8 k; p 7 54.8 74 17; p 7 73.4 74 17 m
Rough bout: bg i; s 0 0 100 9 a checker a90; p 14.8 4 52.8 50.9 a; H 6 56.9 88 12.5 11.6 a; J 6 70.4 88 22.6 3; Z
Muddy purse: bg i; s 0 0 100 9 p checker a90; p 6 12.4 28 43.9 m; p 36 8.2 28 43.9; p 66 4 28 43.9 m; H 6 58.3 88 13.3 9.1 p U; J 6 72.6 88 20.4 2; Z
`);

  F("nzpulp", "Across the Tasman", "New Zealand", "New Zealand read much Australian pulp after its 1938 import controls. Little was found on locally printed pulps, so this set is our own reading of that shelf: sea colours and clean frames.",
    {"pal":["#f1ead8","#102a2a","#d1495b","#00798c"],"head":"Archivo Black","body":"Lora","shelf":"pulp"},
`
Fernleaf reef: bg a; p 32.9 3.5 24.5 42.7; p 58.9 8.6 37.1 37.6 m; M 32.9 47.8 63.1 13.9 p c; H 32.9 63.3 63.1 22.8 19.9 i U c; L 0 3 26.7 26.9 14 4.3 k; L 1 3 46.5 26.9 14 3.3 k; L 2 3 66.2 26.9 14 3.5 k; K 5 95 60 3.6 2.4 k
Windward voyage: p 0 0 100 100 d; s 1.5 1 97 98 a frame a90; M 6 79.9 64.4 9.8 b bx=p; H 10.3 9.9 79.4 18.4 14.5 a bx=k
Windward tide: bg a; M 33.3 4.3 62.7 10.6 k; p 33.3 16.5 36.1 60.8; p 72.4 16.5 23.6 53.5; H 33.3 78.9 62.7 11.5 11.6 p U; L 0 3 28.6 27.3 14 3.2 w; L 1 3 47.7 27.3 14 3.4 w; L 2 3 66.9 27.3 14 4.1 w; I 30 95 40 3.4 w c
Misty station: bg p; H 34.1 4.3 61.9 19.8 12.5 b r; p 0 25.7 70 52.5 f; s 74 25.7 26 52.5 a; M 4 79.8 92 10.8 b r; I 4 95 40 3.4 i c
Far range: bg a; s -10 69.1 40 28 i circ; M 4 3.8 92 10.4 i r; H 6.2 15.8 89.8 13.2 13.8 w r; s 6.1 30.6 82.5 53 k; p 13.1 32.2 68.5 24.1; p 13.1 57.9 68.5 24.1 m; I 56 95 40 3.4 w c
Coastal run: p 0 0 100 100; s 0 97 100 3 p; M 6 3.5 74.5 12.7 w bx=a; H 45.3 54.5 50.7 20 11.2 p bx=b; L 0 5 21.4 32 12 4 w
High-country crossing: p 0 0 100 100 d; s 0 97 100 3 p; M 6 76.6 67.1 11 w bx=a; H 23.1 23.4 53.8 19.4 9.3 p bx=i; L 0 62 61.4 32 12 3.5 w
Misty reef: p 0 0 100 100 m; s -8 0 40 22 b tri; M 6 9.6 61.6 12.1 w bx=i; H 12.5 68.6 83.5 19.7 13.6 i bx=p U; L 0 62 26.1 32 12 3.4 w
Salt reef: bg p; s -10 -0.3 40 28 a circ; p 4 4 59.6 55 f; H 4 60.6 59.6 19.5 19.5 b U; M 4 81.7 59.6 10.2 a; s 65.1 0 34.9 100 b; L 0 66.6 20.6 30.4 14 3.8 p; L 1 66.6 53.3 30.4 14 4.3 p
Coastal reef: bg p; s 1.5 1 97 98 b frame a90; H 14.3 3.3 81.7 13.7 19 b r; M 4 18.6 92 14 b r; s 14 34.2 74.9 50.1 b; p 29 44.2 44.9 30.1 r; K 5 95 60 3.6 2.4 b
Harbour voyage: p 0 0 100 100; s 0 86 100 14 i wave a85; M 6 79.1 67.7 10.7 w bx=b; H 8.9 15.5 87.1 18.4 13 p bx=i U; L 0 62 54.6 32 12 3.2 w
Windward run: p 0 0 100 100; s -8 0 40 22 b tri @180; M 6 81.2 81.2 10.9 p bx=i; H 4 33.9 54.7 15.3 9.8 p bx=k; L 0 5 58 32 12 4 w
Misty tide: bg a; s -10 7.7 40 28 i circ; s 1.5 1 97 98 p frame a90; p 7.2 3.3 46.8 62.3; p 56 3.3 30.8 30.4 m; p 56 35.2 30.8 30.4; M 4 67.2 92 9.4 w r; H 5.4 78.2 90.6 13.4 13.3 k r; K 5 95 60 3.6 2.4 w
`, `
Southern run: bg p; p 41 0 59 42.1; p 0 0 39 20.3 m; p 0 21.8 39 20.3; H 6 44.1 88 11.3 12.7 i; D 6 56.4 88 5.5 2.9 b; J 6 63.4 57 29.6 2; Q 68 63.4 26 22 3.8 i; Z
Windward crossing: bg p; s 0 0 100 14 i wave a85; s 1.5 1 97 98 i frame a90; p 2 1.5 96 49.1 b; H 6 54.1 88 9 9.6 b; J 6 64.1 57 28.9 2; O 68 64.1 26 22 2.4 b; Z
Harbour landfall: bg p; s 1.5 1 97 98 i frame a90; H 6 4 88 16 10.7 b; J 6 21.5 88 34.7 3; p 0 58.2 40.5 18.9; p 45.8 64.3 42.2 17.6 m; p 12.3 79.2 38.7 12.8
Breaking reef: bg p; s 1.5 1 97 98 a frame a90; s 0 0 100 3 a; s 66.6 5 28.4 62.3 a; p 72.3 11.2 17 49.8; H 5 5 56.6 23.1 10.1 a U; O 5 30.1 56.6 10 2.4 k; J 5 42.1 56.6 50.9 2; Z
Glacier sound: bg p; s 6 4 88 43.7 i; p 14.8 8.4 70.4 35; H 6 49.7 88 10.4 11.2 i; D 6 61.1 88 5.5 2.9 i; J 6 68.1 88 24.9 2; Z
Fernleaf passage: bg p; s 1.5 1 97 98 a frame a90; K 6 4 88 3.4 2.3 i; H 6 8 88 10.6 8.9 i U; p 14 20.6 32.2 42.2; p 49.2 20.6 32.2 37.1; J 6 65.3 88 27.7 2; Z
Far tide: bg p; s 70 5 40 28 b circ; s 1.5 1 97 98 b frame a90; p 6 4 52.8 49.5; s 58.8 4 35.2 49.5 a; p 63.8 18.9 25.2 18.8 b; H 6 55.5 88 10.7 12 a; J 6 67.2 88 25.8 3; Z
Breaking crossing: bg p; s 1.5 1 97 98 a frame a90; s 0 0 100 40.3 b; p 20 4 60 32.2 r; H 6 42.3 88 12.4 7.1 i; J 6 55.7 88 37.3 3; Z
High-country lighthouse: bg p; s 0 0 100 30.2 i; p 20 6 60 18.1 m; H 6 32.2 88 10.4 8.1 k U; J 6 43.6 88 49.4 2; Z
Coastal camp: bg p; s 1.5 1 97 98 a frame a90; H 6 4 88 12.3 15.1 k; p 14 18.3 49.9 31.6 a; J 6 52.4 88 40.6 2; Z
Quiet passage: bg p; s 1.5 1 97 98 i frame a90; s 5 5 40.1 54 a; p 13 10.4 24.1 43.2 m; H 50.1 5 44.9 22.5 7.6 b; Q 50.1 29.5 44.9 10 4.4 i; J 50.1 41.5 44.9 51.5 1; Z
Glacier landfall: bg p; s 68 0 40 22 i tri; s 0 0 100 37.5 a; p 20 3.8 60 30; H 6 39.5 88 8.1 7.5 k U; J 6 48.6 88 44.4 3; Z
`);

  F("nzweekly", "Coast and bush weeklies", "New Zealand", "A story-weekly manner for the same years, drawn from general period printing rather than a surviving archive.",
    {"pal":["#fbf5e6","#23180f","#2b7a4b","#e09f3e"],"head":"DM Serif Display","body":"Merriweather","shelf":"pulp"},
`
Orchard almanac: bg i; s 1.5 1 97 98 b frame a90; p 4 3 41.5 43.9; p 47.5 3 15.8 13.7 m; p 47.5 18.1 15.8 13.7 m; p 47.5 33.2 15.8 13.7 m; M 4 48.5 59.3 11.4 w r; H 4 61.5 59.3 21.6 14.7 b U r; L 0 66.3 22.3 30.7 14 4.2 p r; L 1 66.3 43.5 30.7 14 3.6 p r; L 2 66.3 64.8 30.7 14 3.4 p r; D 25 84.7 70 12.3 2.8 p
Morning chronicle: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; H 19.4 3.2 61.2 22.7 19.2 p U c; p 0 27.5 48.8 25.5; p 51.3 27.5 48.8 25.5; s 0 54.8 48.8 25.5 b; p 51.3 54.8 48.8 25.5; M 4 81.9 92 10 w c
Autumn errand: p 0 0 100 100 m; s -2 8 22 15 b leaf; s 6 88 14 10 b leaf @60; M 6 8.2 60.1 9.7 w bx=a; H 17.5 62.1 64.9 14.7 10.6 a bx=p; L 0 62 30.2 32 12 3.6 w
Lakeside yarn: p 0 0 100 100; s -2 8 22 15 p leaf; s 6 88 14 10 p leaf @60; M 6 76.3 65.1 11.4 w bx=a; H 15.7 39.5 68.6 15.8 12.1 w bx=i U
Riverbank yarn: p 0 0 100 100 d; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; M 6 9.8 70.5 12.8 w bx=a; H 4 62.3 86.2 17 13.9 p bx=k U
Green gathering: p 0 0 100 100 m; s 80 8 22 15 p leaf; s 6 2 14 10 p leaf @60; M 6 4.7 83.5 10.9 i bx=b; H 22.2 60.4 55.7 19.5 12.6 a bx=p U; L 0 5 29.9 32 12 3 w
Riverbank errand: bg p; s 0 0 100 5 a scallop @180; s 0 95 100 5 a scallop; M 4 4.7 61.7 13.5 a r; p 4 19.8 43.2 46.5; p 49.2 19.8 16.5 14.6 m; p 49.2 35.8 16.5 14.6 m; p 49.2 51.7 16.5 14.6 m; H 4 67.9 61.7 20.6 11.7 a r; s 67.2 0 32.8 100 b; L 0 68.7 26.5 28.3 14 4.1 k
Green chronicle: p 0 0 100 100 d; s 1.5 1 97 98 a frame a90; M 6 76.3 60.9 10.4 k bx=b; H 35 30.8 61 18.4 9.2 i bx=b; L 0 62 57.5 32 12 4 w
Pioneer errand: bg a; H 35.3 4.3 60.7 18.9 13.4 p U c; s 35.3 24.8 60.7 49.4 k; p 42.3 26.4 46.7 14.3; p 42.3 42.3 46.7 14.3 m; p 42.3 58.3 46.7 14.3; M 35.3 75.8 60.7 12.6 p c; L 0 3 25.7 29.3 14 3.6 p; L 1 3 55.9 29.3 14 3.2 p
Shearing notebook: p 0 0 100 100; s 80 80 22 15 a leaf; s 6 88 14 10 a leaf @60; M 6 8.7 53.5 10.1 i bx=p; H 4 55.2 69.5 15.7 11.8 k bx=b U
Orchard season: p 0 0 100 100 m; s 0 0 100 5 a scallop @180; s 0 95 100 5 a scallop; M 6 7.6 56.3 9.5 i bx=p; H 4 54.3 62.7 14.4 13.7 w bx=k
Lakeside season: bg a; s 68 4 30 21 b dotgrid a80; p 0 4.1 54 23 b @-7; p 44 14.3 54 23 b @6; p 10 29.6 54 23 b @-3; H 29.9 55.7 66.1 13.5 11.4 p r; M 4 70.8 92 11.4 w r; K 5 95 60 3.6 2.4 p
`, `
Morning gazette: bg p; p 58.2 5 25.6 17.3; p 69.4 23.7 25.6 17.3 m; p 58.2 42.4 25.6 17.3; H 5 5 48.2 15.8 10.8 i; O 5 22.8 48.2 10 2.4 a; D 58.2 62.7 36.8 14 3 a; J 5 34.8 48.2 58.2 1; Z
Lakeside fair: bg i; p 0 0 94.8 17; p 5.2 18.4 94.8 17 m; p 0 36.9 94.8 17; H 6 55.9 88 9.4 7.9 p; D 6 66.3 88 5.5 2.9 p; J 6 73.3 88 19.7 3; Z
Shearing holiday: bg p; p 75.9 5 19.1 50.4; s 56.8 5 19.1 50.4 a; p 61.8 30.2 9.1 19.2 b; H 5 5 46.8 13 8.1 a; D 5 20 46.8 10 3 k; J 5 32 46.8 61 1; Z
Riverbank notebook: bg p; s 1.5 1 97 98 i frame a90; p 0 0.6 54 14.4 b @-7; p 44 7 54 14.4 b @6; p 10 16.6 54 14.4 b @-3; H 6 34 88 11.1 7.1 i c; D 6 46.1 88 5.5 2.9 a c; J 6 53.1 57 39.9 2; K 68 53.1 26 22 2.6 a; Z
Hillside season: bg p; p 38 0 62 19; s 0 0 36 19 i; p 0 20.5 100 10.2 d; H 6 32.7 88 9.7 11.2 a; D 6 43.4 88 5.5 2.9 i; J 6 50.4 57 42.6 2; K 68 50.4 26 22 2.6 i; Z
Hillside gathering: bg p; K 6 4 88 3.4 2.3 i c; H 6 8 88 10.2 8.9 a U c; p 6 20.2 63 12.5; p 10.6 34.1 63 12.5 m; p 6 48 63 12.5; J 6 63 88 30 2; Z
Riverbank fair: bg p; p 5 5 37.7 17.6; p 9.3 24 37.7 17.6 m; p 5 43 37.7 17.6; H 52 5 43 20.3 11.8 i; D 5 63.6 42 14 3 k; J 52 27.3 43 65.7 1; Z
Lakeside gathering: bg i; p 55.5 5 24.5 35.3; s 82 5 13 35.3 b; p 55.5 41.8 39.5 20.2; H 5 5 45.5 15.8 8.6 p; D 5 22.8 45.5 10 3 b; J 5 34.8 45.5 58.2 1; Z
Pioneer gathering: bg p; H 6 4 88 13.7 16.8 k c; p 0 19.7 62 23.5; s 64 19.7 36 23.5 a; p 0 44.7 100 12.9 d; J 6 60.1 88 32.9 2; Z
Orchard picnic: bg i; p 20 5 24.6 35.5; s 5 5 13 35.5 b; p 5 42 39.6 20.2; H 49.6 5 45.4 13 8.1 w U; Q 49.6 20 45.4 10 4.8 b; K 5 65.2 39.6 14 2.6 b; J 49.6 32 45.4 61 1; Z
Pioneer almanac: bg i; H 6 4 88 13.6 13.3 p; p 38 19.6 62 19.7; s 0 19.6 36 19.7 b; p 0 40.8 100 10.5 d; J 6 53.8 88 39.2 3; Z
Autumn holiday: bg p; p 55.2 5 24.7 50.8; s 81.9 5 13.1 50.8 a; p 55.2 57.3 39.8 29.6 d; H 5 5 45.2 19.7 9.4 k U; Q 5 26.7 45.2 10 4.4 a; J 5 38.7 45.2 54.3 1; Z
Orchard journal: bg i; s 80 80 22 15 b leaf; s 6 88 14 10 b leaf @60; H 6 4 88 12.7 12.1 p; J 6 18.2 57 31 2; Q 68 18.2 26 20 4.1 w; p 0 51.2 85.8 12.7; p 2.2 65.3 85.8 12.7 m; p 0 79.3 85.8 12.7
`);

  F("jasoosi", "Hindi detective pocket books", "India", "Jasoosi series such as Jasoosi Duniya: a startled face, a ring of light, huge Devanagari-school lettering in red and yellow. Latin type stands in here.",
    {"pal":["#fff1c9","#1a0f2e","#e5243b","#0f8b8d"],"head":"Rozha One","body":"Karla","shelf":"pulp"},
`
Black dagger: p 0 0 100 100 d; s 2 40 22 9 b pill; s 9 41.5 8 6 k circ; M 6 8.9 63.2 11.1 a bx=p; H 11.6 52.9 76.7 19.1 12.5 b bx=i; L 0 5 25.2 32 12 3.4 w
Seventh room: bg p; s 20 6.8 67.2 33.9 i @-6; p 20 6.8 67.2 33.9 b @6; M 4 45.5 92 10.4 a r; H 18.2 57.5 77.8 20.9 9 k r
Shadow mirror: bg i; H 4 4.7 59.7 18.5 11.3 p; M 4 24.8 92 10.3 w; p 13.3 36.7 76.9 54.4 o
Black mirror: bg p; s 2 36.9 24 17 b burst a92; H 18.9 4.4 77.1 22.6 18.7 i r; p 0 29.4 54 17.6 b @-7; p 44 37.2 54 17.6 b @6; p 10 48.9 54 17.6 b @-3; M 4 69.2 92 9.6 a r
Locked well: p 0 0 100 100 m; s 2 40 22 9 p pill; s 9 41.5 8 6 k circ; M 6 6.3 76.2 11.3 i bx=a; H 4 56.3 76.4 18.5 10.1 i bx=b; L 0 62 22.8 32 12 3.1 w
Seventh cipher: bg a; s 2 40 22 9 i pill; s 9 41.5 8 6 k circ; M 31.7 3.1 64.3 11.8 k r; s 31.7 16.5 64.3 53.4 i circ; p 37.5 21.3 52.7 43.8 o; H 31.7 71.5 64.3 12.1 19.2 i U r; L 0 3 20.1 25.7 14 3.4 w; I 56 95 40 3.4 w c
Shadow doctor: bg a; s -10 37.6 120 9 i @16; M 4 3 92 9.4 k; p 5.2 14 84.5 61.8; H 4 77.4 85 13.5 13.2 k U
Shadow dagger: bg i; s 70 68.7 40 28 a circ; H 4 4.8 72.8 16.3 13.4 p U; M 4 22.7 92 9.7 b; p 4.2 34 79 16.6; p 15.1 52 79 16.6 m; p 4.2 70 79 16.6; K 5 95 60 3.6 2.4 w
Vanished well: p 0 0 100 100; s 74 22.5 24 17 b burst a92; M 6 8.5 87.5 12.5 k bx=p; H 4 73.2 46.9 16.9 12.4 i bx=p; L 0 5 29.4 32 12 3.2 w
Double mansion: bg a; s 2 40 22 9 p pill; s 9 41.5 8 6 k circ; H 37.9 3.7 58.1 13.7 10.6 k U r; s 9.2 19 82.2 58.1 p circ; p 16.6 24.2 67.4 47.6 o; s 5.2 16 90.2 64.1 p ring; M 4 78.7 92 9.4 k r; L 0 5 89.7 42 7.3 3 p; L 1 53 89.7 42 7.3 3 p r
Masked mirror: bg i; H 4 3.6 64.1 19.1 14.6 a U r; s 4 24.3 64.1 45.7 p; p 16.8 28.9 38.5 36.6 r; M 4 71.6 64.1 12.6 w r; L 0 71.1 16.5 25.9 14 3.7 p r; L 1 71.1 51.3 25.9 14 4.2 p r; K 5 95 60 3.6 2.4 p
Seventh doctor: bg p; s 2 40 22 9 b pill; s 9 41.5 8 6 k circ; M 4 3.4 92 9 a r; s -2.8 32.6 105 15.9 i @18; p 17.7 17.2 64.1 46.6 b @5; H 12.9 68.6 83.1 22.4 10.4 b U r
Crimson cipher: bg i; H 4 3.9 64.8 16.3 11.4 p U c; M 4 21.8 64.8 13.3 p c; s 4 36.7 64.8 40.2 b; p 10.5 44.7 51.8 24.1 a; L 0 71.8 22 25.2 14 4.2 a r; L 1 71.8 43.3 25.2 14 4 a r; L 2 71.8 64.7 25.2 14 3.6 a r; L 0 5 78.5 42 18.5 3 a; L 1 53 78.5 42 18.5 3 a r
`, `
Hidden well: bg p; s 15.6 0 68.9 48.7 a circ; p 21.8 4.4 56.5 39.9 o; s 11.6 -3 76.9 54.7 a ring; H 6 50.7 88 8.9 8.1 k; D 6 60.6 88 5.5 2.9 k; J 6 67.6 57 25.4 2; O 68 67.6 26 22 2.4 k; Z
Seventh mansion: bg i; s 2 40 22 9 b pill; s 9 41.5 8 6 k circ; K 6 4 88 3.4 2.3 b; H 6 8 88 10.3 14.7 w; p 24.9 20.3 32.4 22.9 o; J 6 45.7 88 47.3 3; Z
Seventh mirror: bg p; s 64.4 8 31.7 84 a @-9; p 64.4 8 31.7 84 b @9; H 5 5 50.4 21.3 9.1 b U; Q 5 28.3 50.4 10 4.1 k; J 5 40.3 50.4 52.7 1; Z
Poison train: bg p; H 6 4 88 13.3 11.7 i c; J 6 18.8 57 31.7 2; Q 68 18.8 26 20 4.8 i; p 6 52.5 42.8 18.9; p 51.3 52.5 42.8 18.9; s 6 73.1 42.8 18.9 a; p 51.3 73.1 42.8 18.9
Last dagger: bg i; p 5 5 31.1 57.9 o; H 41.1 5 53.9 17.5 10.1 w; D 5 65.9 31.1 14 3 w; J 41.1 24.5 53.9 68.5 2; Z
Vanished doctor: bg p; s 54.7 5 40.3 57.7 i circ; p 58.3 10.2 33 47.3 o; s 50.7 2 48.3 63.7 i ring; H 5 5 44.7 16.6 8.7 b U; J 5 23.6 44.7 69.4 1; Z
Midnight cipher: bg p; H 6 4 88 16.7 10.4 i U; s 0 22.7 100 40.2 b; p 20 26.7 60 32.2 a; J 6 65.4 88 27.6 2; Z
Seventh bungalow: bg i; K 6 4 88 3.4 2.3 p; H 6 8 88 14.7 8.3 p; s 26.4 24.7 52.2 36.9 p circ; p 31.1 28 42.8 30.3 o; J 6 64.1 88 28.9 2; Z
Poison mirror: bg i; H 6 4 88 17.3 10.8 p U; s 6 23.3 67.4 33.6 p; p 19.5 26.7 40.4 26.9; J 6 59.4 88 33.6 2; Z
Hidden dagger: bg p; s 5 5 30.5 72.7 i; p 11.1 19.5 18.3 43.6 r; H 40.5 5 54.5 23.8 7.1 k U; O 40.5 30.8 54.5 10 2.4 k; J 40.5 42.8 54.5 50.2 2; Z
Double train: bg p; s 0 0 100 43.6 k; p 7 1.6 86 12.4; p 7 15.6 86 12.4 m; p 7 29.6 86 12.4; H 6 45.6 88 13.6 7.4 a; D 6 60.2 88 5.5 2.9 k; J 6 67.2 57 25.8 2; Q 68 67.2 26 22 4.9 a; Z
Poison cipher: bg i; p 5 5 33.6 85.8 o; H 43.6 5 51.4 22.5 11.8 p; D 43.6 29.5 51.4 10 3 p; J 43.6 41.5 51.4 51.5 1; Z
`);

  F("kahaniyan", "Story magazines of the north", "India", "Manohar Kahaniyan and its neighbours sold on crude, striking covers with headlines that previewed the stories.",
    {"pal":["#fdf3d8","#241409","#d00000","#ffba08"],"head":"Yeseva One","body":"Crimson Pro","shelf":"pulp"},
`
Bitter story: bg a; s 3 2 14 10 b star; s 1.5 1 97 98 i frame a90; M 36.6 3.8 59.4 10.4 w c; H 36.6 15.8 59.4 14.1 12.4 p U c; p 44.9 31.5 42.8 46.4 r; s 36.6 60.3 14.3 13.9 p circ; L 0 3 25.7 30.6 14 3.7 w
Bitter debt: bg b; H 4 4.1 63.1 17.4 19.6 i r; s 4 23.1 63.1 45.6 k; p 11 24.7 49.1 20.4; p 11 46.7 49.1 20.4 m; M 4 70.3 63.1 10.3 k r; L 0 70.1 6 26.9 14 3.5 i r; L 1 70.1 32.7 26.9 14 4.4 i r; L 2 70.1 59.3 26.9 14 3.8 i r; D 5 82.2 70 14.8 2.8 i c
Village wedding: bg a; s 82 2 14 10 i star; M 4 4 59.4 9.4 w; p 4 15 59.4 11.9 m; p 4 28.4 59.4 17.8; p 4 47.7 59.4 11.9 d; H 4 61.2 59.4 21.9 15 w; L 0 66.4 17.2 30.6 14 4.4 w r; D 5 84.7 70 12.3 2.8 w
Village debt: bg b; s 0 0 100 3 a; H 33.9 3.8 62.1 12.2 10.1 k c; p 33.9 18.6 33.5 23.4 b @-7; p 61.2 29 33.5 23.4 b @6; p 40.1 44.6 33.5 23.4 b @-3; M 33.9 71.2 62.1 10.3 k c; L 0 3 13.5 27.9 14 3.9 k; L 1 3 49.8 27.9 14 3.4 k; I 4 95 40 3.4 k
Broken night: p 0 0 100 100; s 1.5 1 97 98 i frame a90; M 6 4.4 72.4 12.5 k bx=b; H 6.5 53.4 87 21.5 10.9 i bx=p; L 0 62 33.8 32 12 3.2 w
Restless inheritance: bg p; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; s 1.5 1 97 98 a frame a90; M 4 3.7 61.3 10.9 k r; H 4 16.2 61.3 16.9 12.3 i r; p 4 34.7 61.3 11.2 m; p 4 47.4 61.3 16.9; p 4 65.8 61.3 11.2 d; L 0 68.3 12.3 28.7 14 3.4 k r
Twisted quarrel: bg p; s 1.5 1 97 98 i frame a90; p 9.3 4 84.4 16.7 m; p 9.3 22.2 84.4 9.1; p 9.3 32.7 84.4 16.7 d; H 5.8 51 90.2 18.5 19.9 k U r; M 4 71.1 92 12.2 a r
Village promise: bg p; s 1.5 1 97 98 a frame a90; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; M 4 4.2 63.7 9.4 i c; p 4 15.2 31.3 20.6; p 36.5 15.2 31.3 20.6; p 4 36.6 31.3 20.6; p 36.5 36.6 31.3 20.6; H 4 58.8 63.7 18.1 11.8 a c; L 0 70.7 16.8 26.3 14 3.7 i r; I 30 95 40 3.4 i r
Midnight disappearance: bg b; s 74 61.8 24 17 i burst a92; s 0 0 100 3 i; M 4 4.1 92 12.8 i r; H 28.4 18.5 67.6 14.5 9.4 i U r; p 40 34.6 48 52.8; p 6.4 34.6 31.6 25.7 m; p 6.4 61.7 31.6 25.7; K 5 95 60 3.6 2.4 k
Fateful debt: bg a; s 2 38.4 24 17 i burst a92; s 1.5 1 97 98 p frame a90; M 4 3.2 92 12.7 w r; p 32.7 17.5 56.9 51.6; p 6.9 17.5 23.8 25.1 m; p 6.9 44 23.8 25.1; H 34.2 70.7 61.8 17.5 13.7 w U r; I 4 95 40 3.4 w
Restless night: p 0 0 100 100 d; s 0 97 100 3 a; M 6 77.8 84 9.6 i bx=b; H 4 7.2 84.3 19.8 13 p bx=i U
Scarlet disappearance: bg a; s 1.5 1 97 98 p frame a90; s 0 97 100 3 p; M 31.6 3.7 64.4 10.9 p r; p 31.6 16.2 60.8 14.4; p 35.2 32 60.8 14.4 m; p 31.6 47.8 60.8 14.4; H 31.6 63.8 64.4 17.7 10.6 p r; L 0 3 17.4 25.6 14 4.2 w; L 0 5 83.1 42 13.9 3 w; L 1 53 83.1 42 13.9 3 w r
`, `
Secret inheritance: bg p; s 3 86 14 10 a star; s 1.5 1 97 98 a frame a90; H 6 4 88 14.8 9.2 k c; J 6 20.3 88 26.9 2; p 33.4 49.2 54.6 26.5; s 0 49.2 31.4 26.5 a; p 0 77.2 88 14.8
Midnight wedding: bg p; p 0 0 62 31.2; s 64 0 36 31.2 a; p 0 32.7 100 17.6; H 6 52.3 88 11.2 9.7 k; J 6 64.5 88 28.5 3; Z
Secret rumour: bg p; K 6 4 88 3.4 2.3 a c; H 6 8 88 16.7 12.4 i c; p 14 26.7 35.3 30.5; s 49.3 26.7 35.3 30.5 a; p 54.3 42 25.3 11.6 b; J 6 59.7 88 33.3 3; Z
Village rumour: bg p; s 1.5 1 97 98 a frame a90; s 4.8 8 38.2 84 a @9; p 4.8 8 38.2 84 b @-9; H 52.7 5 42.3 18.9 10 k; D 52.7 25.9 42.3 10 3 k; J 52.7 37.9 42.3 55.1 1; Z
Secret debt: bg p; s 1.5 1 97 98 i frame a90; H 6 4 88 9.9 9.5 a U c; J 6 15.4 57 32.8 2; O 68 15.4 26 20 2.4 k; p 0 50.2 44 41.8; s 44 50.2 44 41.8 a; p 49 54.4 34 15.9 b
Strange story: bg p; p 40 0 60 50.6; s 0 0 40 50.6 a; p 5 25.3 30 19.2 b; H 6 52.6 88 8.6 9.4 k; J 6 62.2 88 30.8 3; Z
Bitter night: bg p; s 1.5 1 97 98 a frame a90; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 6 4 21.1 31.2; p 28.3 8.5 21.1 31.2 m; p 50.6 12.9 21.1 31.2; p 72.9 17.4 21.1 31.2 m; H 6 50.5 88 11.8 9.1 a c; D 6 63.3 88 5.5 2.9 i c; J 6 70.3 88 22.7 2; Z
Broken debt: bg p; p 0 0 50 52.3; s 50 0 50 52.3 i; p 55 15.7 40 19.9 b; H 6 54.3 88 11.5 8 a U c; D 6 66.8 88 5.5 2.9 a c; J 6 73.8 88 19.2 2; Z
Scarlet inheritance: bg p; s 74 25.9 24 17 a burst a92; s 57.5 5 37.5 53.4 a circ; p 60.9 9.8 30.7 43.8 o; H 5 5 47.5 14.3 11.1 k; Q 5 21.3 47.5 10 3.6 a; J 5 33.3 47.5 59.7 1; Z
Midnight trial: bg p; H 6 4 88 12.7 13.6 a U c; J 6 18.2 57 32.2 2; K 68 18.2 26 20 2.6 i; s 16 52.4 56 39.6 i circ; p 21 56 45.9 32.5 o
Twisted letter: bg p; p 6 4 44 44.3; s 50 4 44 44.3 a; p 55 12.9 34 16.8 b; H 6 50.3 88 10.3 12.8 a; J 6 61.6 88 31.4 3; Z
Strange debt: bg p; s 2 33.8 24 17 a burst a92; s 1.5 1 97 98 i frame a90; H 6 4 88 9.7 16 i; p 41 15.7 59 41.1; p 0 15.7 39 19.8 m; p 0 37 39 19.8; J 6 59.3 88 33.7 3; Z
Fateful inheritance: bg p; p 5 5 16.7 46.3; p 23.9 19.9 17.4 43 m; p 10.1 56.3 16 31.4; H 46.3 5 48.7 12.8 7.7 a U; Q 46.3 19.8 48.7 10 4.9 i; J 46.3 31.8 48.7 61.2 1; Z
`);

  F("tamilpocket", "Tamil pocket novels", "Tamil Nadu", "The cheap Tamil crime and romance novels later collected by Blaft: loud collage covers, English boast words and hot colour.",
    {"pal":["#fff4d6","#1b0b2e","#ff3d2e","#7b2cbf"],"head":"Bowlby One","body":"Manrope","shelf":"pulp"},
`
Tiger target: p 0 0 100 100 m; s -10 57.3 120 9.2 p @-16; M 6 81.5 87.7 9.2 w bx=b; H 4 15.9 70.4 17.7 9.8 p bx=i
Terror special: bg a; s 2 31.7 24 17 p burst a92; s -10 83.8 40 28 p circ; M 4 3.1 92 11.4 k r; H 11.2 16.1 84.8 18.8 10 k r; p 4.4 36.5 79.5 15.1; p 7.8 53 79.5 15.1 m; p 4.4 69.4 79.5 15.1
Thunder agent: p 0 0 100 100; s 74 15.3 24 17 b burst a92; M 6 8.3 50.8 11.3 b bx=p; H 10.1 64.3 85.9 18.7 15 a bx=k
Mystery special: bg a; M 4 4.1 92 11.3 k; H 4 17 60.6 18 19.4 k U; s 10 40.7 80 43.3 b @6; p 10 40.7 80 43.3 b @-6; D 5 89.7 70 7.3 2.8 k
Bumper murder: p 0 0 100 100; s 94 0 2.4 100 a; s 90.4 0 1.2 100 a; M 6 76.8 55.6 9.7 i bx=p; H 41.4 20.8 54.6 16.2 11 p bx=b; L 0 5 59.8 32 12 4 w
Super code: p 0 0 100 100 d; s -10 45.2 120 6 b @9; M 6 76.4 78.2 12.9 a bx=i; H 11.8 6.6 76.4 14.2 10.9 w bx=b; L 0 62 58.9 32 12 3.7 w
Action island: bg b; s -10 31.2 120 11.3 a @-16; s 20.7 8.5 62.2 39.8 a @9; p 20.7 8.5 62.2 39.8 b @-9; M 4 53.7 92 9.8 w; H 4 65.1 66.2 14.7 19.2 p U; I 30 95 40 3.4 p
Midnight agent: bg b; s 2 49.6 24 17 p burst a92; M 4 4.5 65.2 9.7 w c; p 4 15.8 40.4 38.2; s 46.4 15.8 22.8 38.2 a; p 4 55.5 65.2 21.9 d; H 4 79 65.2 12.5 17.3 w U c; L 0 72.2 13 24.8 14 3.8 p r
Thunder special: bg a; M 4 4.6 92 9.2 w r; p 6 15.4 75 15; p 13.5 31.8 75 15 m; p 6 48.3 75 15; H 27.4 64.9 68.6 15.8 12.8 w U r; K 5 95 60 3.6 2.4 k
Bumper agent: bg b; s -10 29 120 10.2 p @-16; M 4 3.9 92 9.1 w c; s 7.4 14.6 82.9 44 k; p 14.4 16.2 68.9 19.6; p 14.4 37.4 68.9 19.6 m; H 4.4 60.2 91.2 18.7 12.5 w U c; L 0 5 80.5 42 16.5 3 p; L 1 53 80.5 42 16.5 3 p r
Blazing target: bg b; H 33 4.1 63 18.8 9.6 w c; p 33 24.5 49.3 14.1; p 46.7 40 49.3 14.1 m; p 33 55.6 49.3 14.1; M 33 71.3 63 11 w c; L 0 3 25.5 27 14 4.1 p; L 1 3 45.7 27 14 3.9 p; L 2 3 65.8 27 14 3.6 p; I 4 95 40 3.4 p c
Terror code: p 0 0 100 100; s 74 23.3 24 17 i burst a92; M 6 78.5 71.1 9.6 k bx=p; H 26.4 27.1 69.6 20.4 12.7 p bx=i U; L 0 62 53.7 32 12 3.1 w
Action agent: p 0 0 100 100; s -10 82.4 40 28 i circ; M 6 77.9 66.7 12.3 i bx=a; H 6.3 34.6 87.5 20.4 10.3 k bx=p U; L 0 5 59.4 32 12 3.3 w
`, `
Blazing diary: bg p; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; H 6 4 88 16 12.7 b U; J 6 21.5 88 32.3 2; p 50 55.8 44 36.2; s 6 55.8 44 36.2 b; p 11 66.7 34 13.8 b
Danger mission: bg p; p 5 5 21.3 15.8; p 16.8 22.2 21.3 15.8 m; p 5 39.5 21.3 15.8; H 43.1 5 51.9 16.2 12 b; Q 43.1 23.2 51.9 10 4 i; Q 5 58.3 33.1 14 4.8 k; J 43.1 35.2 51.9 57.8 1; Z
Midnight mission: bg i; H 6 4 88 16 10.1 p; J 6 21.5 88 29.5 2; p 39.4 53 54.6 24.2; s 6 53 31.4 24.2 p; p 6 78.7 88 13.3 d
Diamond target: bg p; p 66.5 27 4.7 32.9; p 72.4 21.5 4.7 32.9 m; p 78.4 16 4.7 32.9; p 84.3 10.5 4.7 32.9 m; p 90.3 5 4.7 32.9; H 5 5 56.5 15 10.5 b U; D 5 22 56.5 10 3 b; J 5 34 56.5 59 2; Z
Super chase: bg i; p 35.9 0 48.6 34.4 o; H 6 36.4 88 9.8 10.6 a; D 6 47.2 88 5.5 2.9 a; J 6 54.2 88 38.8 2; Z
Rocket island: bg p; p 65.9 5 11.6 79.8; s 77.5 5 17.5 79.8 i; p 82.5 44.9 7.5 30.3 b; H 5 5 55.9 15.1 9.3 i; Q 5 22.1 55.9 10 4.5 k; J 5 34.1 55.9 58.9 2; Z
Action mission: bg i; p 0 0 24.1 32.3; p 25.3 4.6 24.1 32.3 m; p 50.6 9.2 24.1 32.3; p 75.9 13.9 24.1 32.3 m; H 6 48.2 88 10.8 9.5 a; D 6 60 88 5.5 2.9 p; J 6 67 88 26 2; Z
Blazing chase: bg i; s 2 20 24 17 a burst a92; K 6 4 88 3.4 2.3 w c; H 6 8 88 10.7 8.9 w c; p 0 20.7 58 17.1; p 59.5 20.7 40.5 17.1 m; p 0 39.3 32.3 18.5; p 33.8 39.3 32.3 18.5 d; p 67.7 39.3 32.3 18.5; J 6 60.3 88 32.7 2; Z
Bumper special: bg i; s 69.9 8 26.7 84 a @4; p 69.9 8 26.7 84 b @-4; H 5 5 56.6 22.1 8.8 p U; J 5 29.1 56.6 63.9 2; Z
Danger code: bg i; p 58.5 5 17.7 30.7; p 77.4 5 17.7 30.7; p 58.5 36.6 17.7 30.7; p 77.4 36.6 17.7 30.7; H 5 5 48.5 22.9 11 p; Q 5 29.9 48.5 10 5 p; J 5 41.9 48.5 51.1 1; Z
Rocket chase: bg p; p 56.4 0 43.6 100 o; H 5 5 46.4 18.4 8.5 i; J 5 25.4 46.4 67.6 1; Z
Danger secret: bg i; p 59.6 5 35.4 85.8 f; H 5 5 49.6 12.7 8.9 p U; D 5 19.7 49.6 10 3 w; J 5 31.7 49.6 61.3 1; Z
`);

  F("shankar", "The travelling detective", "Tamil Nadu", "After the Tamil detective novels in which Tamilvanan's Shankarlal solves crimes around the world: travel motifs and poster type.",
    {"pal":["#f4ecd6","#0e1f26","#c1121f","#e9a100"],"head":"Bungee","body":"Manrope","shelf":"pulp"},
`
Singapore assignment: bg i; s 62 62 46 33 p ring; s 72 62 26 33 p ring; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; H 9.3 3.6 81.5 13.5 12.7 w c; s 11.7 18.7 75.8 60.6 a; p 26.9 24.8 45.5 48.5 m; M 4 80.9 92 11 b c
Island signal: bg b; s 62 62 46 33 p ring; s 72 62 26 33 p ring; p 32.3 4 54 52.5; p 7.7 4 22.6 25.5 m; p 7.7 31 22.6 25.5; H 14.7 58.1 81.3 15.7 15.7 i r; M 4 75.4 92 10.5 i r; I 4 95 40 3.4 i c
Island assignment: bg b; M 4 4.2 92 10 k; s 7.9 15.8 82.5 63.1 a; p 16.2 22.1 66 50.5 a; H 4 80.5 73.2 11.1 13.5 i; I 30 95 40 3.4 i
Foreign rendezvous: bg i; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; M 4 3.5 92 10 b; s 13.7 15.1 81.1 53.7 b; p 21.8 20.5 64.9 43 r; H 4 70.4 63.5 11.5 14.9 b U
Silk ticket: p 0 0 100 100; s 62 62 46 33 b ring; s 72 62 26 33 b ring; M 6 81.3 73 10 w bx=a; H 46.4 35.3 49.6 19.6 11.3 a bx=p U; L 0 62 57.1 32 12 4 w
Embassy dossier: bg p; M 4 3.5 92 12.8 a r; s 13.1 17.9 77 47.1 k; p 20.1 19.5 63 21.2; p 20.1 42.3 63 21.2 m; H 9.4 66.6 86.6 14.4 14.6 i r
Coral passport: bg i; s 0 0 100 3 p; M 4 4.1 92 13.6 b r; s 11 22.3 58.2 34.1 p; p 17 19.3 58.2 33.4; H 28.1 58 67.9 22.4 16.9 b U r; K 5 95 60 3.6 2.4 p
Coral courier: bg i; s 0 97 100 3 b; p 17.4 3.3 60.6 36.2 r; s 5.6 25.7 20.2 10.9 a circ; H 11.1 41.1 84.9 23 12.5 w U r; M 4 65.7 92 12.8 b r; L 0 5 80.1 42 16.9 3 w; L 1 53 80.1 42 16.9 3 w r
Coral emerald: bg i; s 62 62 46 33 a ring; s 72 62 26 33 a ring; s 0 97 100 3 b; H 24.3 3.4 71.7 14.1 19.8 w U r; p 11.7 19.1 77.3 15.3 m; p 11.7 35.9 77.3 14.4; p 11.7 51.7 77.3 15.3 d; M 4 68.6 92 11.2 w r
Harbour cargo: bg i; s 0 0 100 3 a; H 14.8 4.7 70.5 17.7 18.9 w c; p 38 24 62 30.4; s 0 24 36 30.4 b; p 0 55.9 100 17.1; M 4 74.6 92 12.3 b c
Foreign passport: bg b; s 62 62 46 33 i ring; s 72 62 26 33 i ring; s 76 74 21 15 p badge; M 4 4.2 92 13.5 k; s 3 37 98.9 15.2 i @12; p 22.6 22.3 59.7 44.5 b @5; H 4 71.5 73.7 12 12.9 i U; D 5 85.1 70 11.9 2.8 i c
Island suspect: bg b; s 68 0 40 22 a tri; s 62 62 46 33 i ring; s 72 62 26 33 i ring; p 24.1 3.2 59.5 41.4 r; s 12.5 28.9 19.8 12.4 a circ; M 4 46.2 92 12.9 k; H 4 60.7 67.6 16.6 15.9 i
`, `
Alpine dossier: bg i; s 67.1 5 27.9 49.9 k; p 74.1 6.6 13.9 14.5; p 74.1 22.7 13.9 14.5 m; p 74.1 38.8 13.9 14.5; H 5 5 57.1 15.2 11.7 p U; Q 5 22.2 57.1 10 4.7 p; J 5 34.2 57.1 58.8 2; Z
Island emerald: bg p; H 6 4 88 13 12.8 i U; J 6 18.5 88 30.1 2; s 6 50.6 88 41.4 b; p 23.6 58.9 52.8 24.8 m
Desert clue: bg p; s 5 5 39.3 77.4 i; p 12.9 12.7 23.6 61.9 a; H 49.3 5 45.7 12.6 7.5 k; J 49.3 19.6 45.7 73.4 1; Z
Harbour dossier: bg p; s 62 62 46 33 i ring; s 72 62 26 33 i ring; s 3 74 21 15 i badge; s 5 5 41.8 80.2 k; p 12 6.6 27.8 24.6; p 12 32.8 27.8 24.6 m; p 12 59 27.8 24.6; H 51.8 5 43.2 17.4 8 k U; K 51.8 24.4 43.2 10 2.6 a; J 51.8 36.4 43.2 56.6 1; Z
Silk clue: bg p; p 10.5 5 28.5 61 r; s 5 42.8 9.5 18.3 i circ; H 49.6 5 45.4 22.7 7.1 i; Q 49.6 29.7 45.4 10 4.1 a; J 49.6 41.7 45.4 51.3 1; Z
Alpine rendezvous: bg i; s 62.5 0 37.5 100 p circ; p 65.9 9 30.7 82 o; s 58.5 -3 45.5 106 p ring; H 5 5 52.5 12.1 9.3 b U; J 5 19.1 52.5 73.9 2; Z
Globe pursuit: bg i; s 0 0 100 3 p; s -2 22.6 104 15.9 b @18; p 18.3 7.2 63.4 46.7 b @5; H 6 59.1 88 13.7 7.8 b c; J 6 73.8 88 19.2 3; Z
Singapore passport: bg p; s 6 4 88 35 a; p 23.6 7.5 52.8 28 m; H 6 41 88 8.9 12.9 a U; J 6 50.9 57 42.1 2; Q 68 50.9 26 22 3.6 k; Z
Singapore emerald: bg i; s 0 0 100 3 b; s 52.1 5 42.9 53.7 k; p 59.1 6.6 28.9 15.8; p 59.1 24 28.9 15.8 m; p 59.1 41.3 28.9 15.8; H 5 5 42.1 18.5 9.3 w U; K 5 25.5 42.1 10 2.6 p; J 5 37.5 42.1 55.5 1; Z
Desert courier: bg p; s 62 62 46 33 b ring; s 72 62 26 33 b ring; H 6 4 88 16 12.8 k; J 6 21.5 88 30.3 2; p 6 53.8 35.2 38.2; s 41.2 53.8 52.8 38.2 b; p 46.2 57.6 42.8 14.5 b
Alpine ticket: bg i; s 68 0 40 22 p tri @180; s 62 62 46 33 p ring; s 72 62 26 33 p ring; s 0 0 100 31.5 k; p 7 1.6 86 8.4; p 7 11.6 86 8.4 m; p 7 21.5 86 8.4; H 6 33.5 88 12.3 9.7 w; D 6 46.8 88 5.5 2.9 w; J 6 53.8 88 39.2 2; Z
Globe suspect: bg i; s 62 62 46 33 a ring; s 72 62 26 33 a ring; K 6 4 88 3.4 2.3 w c; H 6 8 88 16.5 13.8 w c; s 0 26.5 100 39.5 p; p 10 30.5 80 31.6; J 6 68.5 88 24.5 2; Z
Alpine suspect: bg p; s 68 0 40 22 i tri @180; s 6 4 88 50.1 k; p 13 5.6 74 22.7; p 13 29.9 74 22.7 m; H 6 56.1 88 8.5 9.1 a U; D 6 65.6 88 5.5 2.9 a; J 6 72.6 57 20.4 2; K 68 72.6 26 20.4 2.6 a; Z
`);

  F("goyenda", "Bengali mystery annuals", "Bengal", "No sources on goyenda magazine covers turned up, so this is our own reading: annual-style frames, night greens and a lamp-lit window.",
    {"pal":["#f7edd5","#13210f","#b23a48","#386641"],"head":"Lobster","body":"Libre Franklin","shelf":"pulp"},
`
Amber ghat: bg p; s 2 1.4 96 97.2 b frame2; H 20.5 4 59 13.4 16.8 i c; M 4 19 92 11.1 a c; p 8.1 31.7 50.8 53.3; p 61.9 31.7 33.3 46.9; D 5 86.6 70 10.4 2.8 k c
Whispering manuscript: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; M 4 4.6 92 13 p c; s 12.9 19.2 76.9 47 a; p 28.3 23.9 46.1 37.6 a; H 16.5 67.8 66.9 16.1 19.6 w U c; D 25 85.5 70 11.5 2.8 p c
Whispering ghat: bg b; s 2 1.4 96 97.2 p frame2; M 4 4 92 10.6 p c; H 10.4 16.2 79.2 15.1 19.6 w U c; p 0 32.9 100 45.6 m
Monsoon ghat: bg p; s 76 14 18 13 a moon; H 4 3.3 68.6 20.7 12.3 b U; p 0 25.6 70 48.1; p 72 25.6 28 15.1 m; p 72 42.1 28 15.1 m; p 72 58.6 28 15.1 m; M 4 75.3 92 13.4 b
Riverside diary: bg b; s 2 1.4 96 97.2 i frame2; M 36.2 4 59.8 10.6 p; p 36.2 16.2 29.2 54.2; p 66.9 16.2 29.2 47.7; H 36.2 72 59.8 19.2 11.7 w; L 0 3 9.6 30.2 14 3.7 p; L 1 3 47.8 30.2 14 4.1 p
Winding house: bg i; s 2 1.4 96 97.2 p frame2; H 20.4 4.1 59.2 18.4 18.3 w U c; M 4 24.1 92 10.6 w c; s 13.5 40.5 57.3 48.8 p; p 19.5 36.3 57.3 47.7
Deserted footstep: p 0 0 100 100; s -2 80 22 15 i leaf; s 6 88 14 10 i leaf @60; M 6 78.9 71.1 12.3 p bx=b; H 4 29.3 74.1 18.5 10.5 p bx=i U; L 0 5 60.7 32 12 3.3 w
Amber diary: p 0 0 100 100; s 68 72 30 21 a dotgrid a80; M 6 76.9 67 9.9 b bx=p; H 42.5 14.4 53.5 14.4 14.1 w bx=b; L 0 62 54.2 32 12 3.8 w
Riverside will: bg i; s 2 1.4 96 97.2 p frame2; H 4 4.1 83.1 22.8 16.9 p; s 4.6 28.5 86.5 43.5 a; p 13.3 37.2 69.2 26.1 a; M 4 73.6 92 10.4 w; K 5 95 60 3.6 2.4 w
Evening ghat: bg b; s 2 1.4 96 97.2 i frame2; p 2 5.7 96 47 b; H 19.5 55.8 76.5 12.8 13.9 p r; M 4 70.2 92 9.7 w r; K 5 95 60 3.6 2.4 p
Riverside seal: bg i; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; M 4 4.1 92 12.8 p r; p 21.7 18.5 60.1 42.9 r; s 10 45.1 20 12.9 a circ; H 35.3 63 60.7 14.3 18.3 p r
Monsoon seal: bg p; s -2 80 22 15 i leaf; s 72 88 14 10 i leaf @60; M 35.2 3.5 60.8 10.5 a c; H 35.2 15.6 60.8 11.9 18 k c; p 35.2 29.1 60.8 51.4 o; L 0 3 9.3 29.2 14 4.1 k; L 1 3 34.9 29.2 14 3.5 k; L 2 3 60.4 29.2 14 4.4 k; I 4 95 40 3.4 k c
Old lantern: p 0 0 100 100; s 68 4 30 21 a dotgrid a80; M 6 8.7 71.1 13 i bx=p; H 16.5 55.1 66.9 18.4 10.2 w bx=k; L 0 5 21.8 32 12 3.8 w
`, `
Deserted lantern: bg i; s 76 14 18 13 a moon; s 52.5 0 47.5 100 a; p 57.3 10 38 80 r; H 5 5 42.5 13.9 11.2 w; Q 5 20.9 42.5 10 4.5 w; J 5 32.9 42.5 60.1 1; Z
Deserted will: bg i; s 76 14 18 13 a moon; s 62.2 5 32.8 64.7 p circ; p 65.2 10.8 26.9 53.1 o; s 58.2 2 40.8 70.7 p ring; H 5 5 52.2 13 7.8 w U; Q 5 20 52.2 10 4.2 p; J 5 32 52.2 61 2; Z
Evening courtyard: bg p; H 6 4 88 16 10.9 b U c; J 6 21.5 57 22.8 2; Q 68 21.5 26 20 4.8 k; s 6 46.3 88 45.7 i; p 23.6 50.9 52.8 36.6
Whispering diary: bg p; p 31.8 4 62.2 44 o; H 6 50 88 10.9 8.2 b; J 6 61.9 88 31.1 2; Z
Evening casket: bg i; s 5 5 34.9 50.1 b; p 8.5 10 27.9 40.1 a; H 44.9 5 50.1 15.1 11.1 w; Q 44.9 22.1 50.1 10 4.3 w; J 44.9 34.1 50.1 58.9 1; Z
Evening idol: bg p; s 2 1.4 96 97.2 b frame2; p 6 9.1 28 26.6 m; p 36 6.5 28 26.6; p 66 4 28 26.6 m; H 6 37.7 88 10 12.4 i; D 6 48.7 88 5.5 2.9 a; J 6 55.7 57 37.3 2; Q 68 55.7 26 22 4.2 b; Z
Lamplit ghat: bg p; s 25.7 4 48.5 34.3 i circ; p 30.1 7.1 39.8 28.1 o; s 21.7 1 56.5 40.3 i ring; H 6 40.3 88 10.7 11.3 k; J 6 52 88 41 2; Z
Monsoon footstep: bg p; H 6 4 88 13.2 9.6 i U c; J 6 18.7 57 25.4 2; K 68 18.7 26 20 2.6 b; p 14.8 46.1 52.8 45.9 a
Lamplit casket: bg i; s 4 6 18 13 p moon; s 2 1.4 96 97.2 p frame2; p 5 5 24.3 70.5 a; H 44.7 5 50.3 12.9 7.3 w U; J 44.7 19.9 50.3 73.1 1; Z
Ancestral idol: bg i; s 2 1.4 96 97.2 b frame2; s 26.2 0 47.5 33.6 a circ; p 30.5 3 39 27.6 o; H 6 35.6 88 9.3 12.5 p; J 6 45.9 88 47.1 2; Z
Deserted idol: bg i; s 6 4 88 46.7 p; p 23.6 13.3 52.8 28 m; H 6 52.7 88 10.1 11.8 w; D 6 63.8 88 5.5 2.9 p; J 6 70.8 88 22.2 2; Z
Winding casket: bg i; s 2 1.4 96 97.2 b frame2; p 0 0 100 44.5 f; H 6 46.5 88 8.7 10.2 w; J 6 56.2 88 36.8 2; Z
`);

  F("usweird", "Weird tales manner", "United States", "Pulp horror and fantasy: one lurid figure in a dark field, dripping or gothic lettering and a story list.",
    {"pal":["#efe2c4","#140d1c","#8f2d56","#3ddc97"],"head":"UnifrakturMaguntia","body":"Lora","shelf":"pulp"},
`
Hungry tenant: bg p; s 1.5 1 97 98 i frame a90; H 31.3 3.3 64.7 17.6 17.7 k r; s 33.5 22.5 60.2 42.6 a circ; p 38.9 26.3 49.4 34.9 o; s 29.5 19.5 68.2 48.6 a ring; M 31.3 66.7 64.7 11.1 i r; L 0 3 11.3 25.3 14 3.6 i; L 1 3 48.7 25.3 14 3.4 i; K 5 95 60 3.6 2.4 i
Moonless door: bg a; s 1.5 1 97 98 p frame a90; M 4 4.5 92 13.4 b r; H 37.3 19.5 58.7 20.8 11.8 b U r; p 14 41.9 72 38.2 r; s 0 65.6 24 11.5 p circ; L 0 5 81.7 42 15.3 3 b; L 1 53 81.7 42 15.3 3 b r
Violet lantern: bg i; s 1.5 1 97 98 p frame a90; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; p 0 3.3 70 43.4; p 72 3.3 28 13.5 m; p 72 18.2 28 13.5 m; p 72 33.2 28 13.5 m; M 4 48.3 92 13.8 p r; H 16.9 63.7 79.1 16.1 16.5 p r
Ashen hour: p 0 0 100 100; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; M 6 9 86.7 9.8 b bx=i; H 19.1 61 61.8 16.8 10.6 k bx=p
Crawling idol: bg a; s 4 6 18 13 p moon; s 1.5 1 97 98 i frame a90; p 4 5.3 35.3 24.1 b @-7; p 32.8 16 35.3 24.1 b @6; p 10.5 32 35.3 24.1 b @-3; M 4 59.3 65.4 9.4 w c; H 4 70.3 65.4 21.8 17.4 p c; L 0 72.4 26.1 24.6 14 4.2 p r; L 1 72.4 46.1 24.6 14 4.2 p r; L 2 72.4 66 24.6 14 4.2 p r
Pale orchard: bg p; s 34.3 3.3 61.7 50.7 a circ; p 39.9 7.9 50.6 41.6 o; H 34.3 55.6 61.7 13.9 11.7 i; M 34.3 71.1 61.7 10.2 k; L 0 3 30 28.3 14 4.2 k; I 56 95 40 3.4 k r
Moonless idol: bg a; H 14.8 4.7 70.4 21.4 15.6 p c; M 4 27.7 92 12.6 b c; p 13.6 41.9 30.6 50.3; p 47.2 47.9 46.6 44.3 m
Crawling lamp: bg i; s 8 4.8 7 7 b drop; s 42 1.7 7 7 b drop; s 76 3.2 7 7 b drop; p 14.7 3.8 67 47.4 o; H 4 52.8 89.1 22 15.2 b U; M 4 76.4 92 13 b
Pale door: bg a; p 9.7 3.1 77.5 54.8 o; H 9.2 59.5 86.8 18.2 13.2 b U r; M 4 79.3 92 9.1 w r
Nameless tenant: bg i; s 1.5 1 97 98 a frame a90; s 8 3.6 7 7 b drop; s 42 3.1 7 7 b drop; s 76 4.4 7 7 b drop; p 4 4.9 65.1 58.6; M 4 65.1 65.1 12.3 b; H 4 79 65.1 12.9 16.8 b U; L 0 72.1 23.3 24.9 14 3.5 b r; L 1 72.1 44.2 24.9 14 4.3 b r; L 2 72.1 65.1 24.9 14 3.3 b r
Ashen staircase: bg i; s 4 6 18 13 a moon; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; p 15.1 4.4 81.2 57.4 o; H 19.3 63.4 61.4 12.5 13.8 p c; M 4 77.5 92 10.7 p c; L 0 5 89.8 42 7.2 3 p; L 1 53 89.8 42 7.2 3 p r
Forsaken lamp: bg i; s 76 6 18 13 b moon; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; s 9.5 4 80 47.6 p; p 17.5 8.8 64 38.1 a; M 4 53.2 92 11.1 w c; H 20.6 65.9 58.9 20 15.3 w c; D 25 87.5 70 9.5 2.8 p
`, `
Eleventh lantern: bg p; s 5 5 42.6 55.2 i circ; p 8.8 10 34.9 45.3 o; s 1 2 50.6 61.2 i ring; H 52.6 5 42.4 12.4 8.4 a; K 52.6 19.4 42.4 10 2.6 i; J 52.6 31.4 42.4 61.6 1; Z
Moonless mirror: bg p; s 0 0 47.2 100 a; p 9.4 10 28.3 80 r; H 52.2 5 42.8 23.9 11.2 i; J 52.2 30.9 42.8 62.1 1; Z
Moonless chant: bg p; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; H 6 4 88 16 8.5 i U c; J 6 21.5 57 27.5 2; K 68 21.5 26 20 2.6 i; s 21 51 58 41 a circ; p 26.2 54.7 47.5 33.6 o; s 17 48 66 47 a ring
Hollow tenant: bg i; H 6 4 88 16 9.9 w U; J 6 21.5 57 39.6 2; K 68 21.5 26 20 2.6 p; p 6 63.1 40.9 28.9 o
Eleventh hour: bg i; H 6 4 88 11.1 11.3 p U; J 6 16.6 88 29.8 2; s 6 48.4 88 43.6 a; p 23.6 52.8 52.8 34.9 a
Hollow orchard: bg p; s 21.2 4 57.7 40.8 i circ; p 26.3 7.7 47.3 33.5 o; H 6 46.8 88 12.5 10.3 i U c; D 6 60.3 88 5.5 2.9 i c; J 6 67.3 88 25.7 2; Z
Hungry orchard: bg i; s 6 4 88 31.1 p; p 14.8 10.2 70.4 18.7 r; H 6 37.1 88 12.6 10.9 p U; J 6 50.7 57 42.3 2; Q 68 50.7 26 22 4.5 w; Z
Moonless well: bg i; s 55.5 5 39.5 53.5 p; p 63.4 15.7 23.7 32.1 m; H 5 5 45.5 14.5 11.4 b; O 5 21.5 45.5 10 2.4 b; Q 55.5 61.5 39.5 14 4 p; J 5 33.5 45.5 59.5 1; Z
Eleventh staircase: bg i; s 6 4 88 44.6 a; p 23.6 8.5 52.8 35.7; H 6 50.6 88 11 10.6 w; J 6 62.6 57 30.4 2; Q 68 62.6 26 22 4 w; Z
Sunken crypt: bg p; s 27.6 0 44.8 31.7 i circ; p 31.6 2.9 36.8 26 o; H 6 33.7 88 12.5 7.9 k U c; D 6 47.2 88 5.5 2.9 a c; J 6 54.2 57 38.8 2; Q 68 54.2 26 22 3.8 i; Z
Crawling well: bg i; s 60.6 9.6 30.6 48.2 a @-9; p 60.6 9.6 30.6 48.2 b @9; H 5 5 46.8 19.4 11.8 b; K 5 26.4 46.8 10 2.6 w; D 56.8 65.4 38.2 14 3 w; J 5 38.4 46.8 54.6 1; Z
Whispering idol: bg p; s 0 0 100 44.4 i; p 10 8.9 80 26.6 a; H 6 46.4 88 8.3 12.7 i c; J 6 55.7 88 37.3 3; Z
Violet chant: bg p; p 27.1 4 61.7 43.6 o; H 6 49.6 88 13.9 8.1 a U; J 6 64.5 57 28.5 2; Q 68 64.5 26 22 3.8 k; Z
`);

  F("ushero", "Hero adventure manner", "United States", "Single-character hero pulps: flat saturated colour, slanted stripes and a name set enormous, as cheap wood-pulp paper favoured.",
    {"pal":["#fff3c4","#111111","#e10600","#1456d9"],"head":"Staatliches","body":"Inter","shelf":"pulp"},
`
Masked sentinel: bg p; s 88 30 9 5 a tri @90; s 88 36 9 5 a tri @90; s 2 42 9 5 a tri @90; M 4 4.2 61.1 11.9 i; p 4 17.7 29.1 47.2; p 36.1 23.4 29.1 41.5; H 4 66.5 61.1 16 9.9 a; L 0 68.1 10.6 28.9 14 3.9 k r; L 1 68.1 48.3 28.9 14 4.1 k r; L 0 5 84.1 42 12.9 3 k; L 1 53 84.1 42 12.9 3 k r
Rocket sentinel: p 0 0 100 100; s 2 30.3 24 17 a burst a92; M 6 76.1 87.1 10.3 w bx=i; H 19.3 28.8 61.4 20.2 12.8 p bx=k U
Rocket fist: bg a; M 4 4 92 10.7 k c; p 11.8 16.3 18.2 28.4; p 31.2 20.4 18.2 28.4 m; p 50.6 24.4 18.2 28.4; p 70 28.5 18.2 28.4 m; H 21 58.5 58.1 19.8 13 p c; L 0 5 79.9 42 17.1 3 w; L 1 53 79.9 42 17.1 3 w r
Rocket shadow: bg p; M 4 4.8 92 13.1 i r; p 7.1 19.5 79.7 46.7 m; H 25.2 67.8 70.8 14.6 14.5 b U r; I 30 95 40 3.4 a c
Atomic ranger: p 0 0 100 100; s -10 69.7 40 28 i circ; M 6 8.8 85.5 12.6 w bx=b; H 31.7 58.1 64.3 19.6 11.5 w bx=b; L 0 5 23.1 32 12 3.2 w
Lightning ace: bg p; M 4 4 92 9.4 b r; H 26.2 15 69.8 11.3 15.7 k U r; p 0 27.9 50 57.2; s 50 27.9 50 57.2 i; p 55 50.8 40 21.7 b; I 30 95 40 3.4 a r
Atomic avenger: bg a; s 0 0 100 3 p; M 4 4.9 92 12.2 i c; s 13.2 18.7 76.3 51.8 k; p 20.2 20.3 62.3 15.1; p 20.2 37 62.3 15.1 m; p 20.2 53.8 62.3 15.1; H 17 72.1 66.1 14.1 13.5 k c; K 5 95 60 3.6 2.4 w
Thunder wing: p 0 0 100 100 d; s 74 10.4 24 17 p burst a92; M 6 77.2 76.5 9.2 p bx=i; H 12.5 6.9 75.1 19.5 11.8 p bx=a
Sky fist: bg b; s 2 23.7 24 17 i burst a92; H 36.4 3.4 59.6 22.9 17.4 p r; s 6 31.9 70 46.5 i; p 12 27.9 70 45.5; M 4 80 92 10.3 p r; I 4 95 40 3.4 p
Iron ace: bg p; s 74 46 24 17 b burst a92; s 0 0 100 3 a; H 33.8 4.3 62.2 22.7 12.1 k; M 33.8 28.6 62.2 9.9 a; s 35.2 40.1 59.4 42 b circ; p 40.5 43.9 48.7 34.4 o; L 0 3 15.6 27.8 14 3.4 b; I 30 95 40 3.4 b
Masked marshal: bg a; s 2 38.6 24 17 p burst a92; s 0 0 100 3 i; M 4 4.7 59.1 11.3 i; p 22.7 17.6 40.4 50.7; p 4 17.6 16.7 24.6 m; p 4 43.7 16.7 24.6; H 4 69.9 59.1 19.4 15.5 w U; L 0 66.1 22.6 30.9 14 3.2 w r; L 1 66.1 43.7 30.9 14 3.8 w r; L 2 66.1 64.9 30.9 14 3.7 w r
Sky ranger: p 0 0 100 100; s 70 80.1 40 28 b circ; M 6 4.9 64.1 10.4 p bx=i; H 13 65.6 83 18.5 14.2 a bx=p U; L 0 5 30.4 32 12 4.2 w
Steel avenger: p 0 0 100 100; s 70 76.1 40 28 p circ; M 6 76.4 56.1 11.5 w bx=i; H 16.8 26.1 66.4 15.7 9.8 w bx=b U; L 0 5 58.6 32 12 3.8 w
`, `
Iron sentinel: bg p; s 0 0 100 3 a; s 5 5 32.3 59 k; p 12 6.6 18.3 27.1; p 12 35.3 18.3 27.1 m; H 42.3 5 52.7 18.6 11.6 a U; K 42.3 25.6 52.7 10 2.6 a; Q 5 67 32.3 14 4.6 a; J 42.3 37.6 52.7 55.4 2; Z
Lightning ranger: bg p; s 3 86 14 10 i star; p 50 0 50 33.1; s 0 0 50 33.1 a; p 5 16.6 40 12.6 b; H 6 35.1 88 13.5 10.5 i; D 6 49.6 88 5.5 2.9 b; J 6 56.6 88 36.4 2; Z
Masked falcon: bg p; H 6 4 88 14.2 12.8 k U; J 6 19.7 57 31.9 2; K 68 19.7 26 20 2.6 i; p 44 53.6 44 38.4; s 0 53.6 44 38.4 a; p 5 61.3 34 14.6 b
Masked wing: bg p; p 17.1 5 18.1 58; s 5 5 12.1 58 a; p 10 16.6 2.1 22 b; H 40.2 5 54.8 17.8 8.8 i; Q 40.2 24.8 54.8 10 3.8 a; J 40.2 36.8 54.8 56.2 2; Z
Crimson fist: bg p; s -2 17.9 104 11.9 b @18; p 18.3 6.4 63.4 34.8 b; H 6 45.6 88 8.5 8.1 a U; J 6 55.1 57 37.9 2; O 68 55.1 26 22 2.4 i; Z
Iron wing: bg p; p 0 0 60 37.7; s 60 0 40 37.7 b; p 65 11.3 30 14.3 b; H 6 39.7 88 9.9 11.8 b; J 6 50.6 57 42.4 2; Q 68 50.6 26 22 4.2 b; Z
Steel ace: bg p; p 45.7 0 42.9 30.3 o; H 6 32.3 88 10.2 11.3 a U; J 6 43.5 57 49.5 2; Q 68 43.5 26 22 4.2 a; Z
Thunder ranger: bg p; p 5 5 19.1 69.9; s 24.1 5 19.1 69.9 b; p 29.1 40 9.1 26.6 b; H 48.1 5 46.9 15.9 10.6 b; Q 48.1 22.9 46.9 10 3.7 b; J 48.1 34.9 46.9 58.1 1; Z
Thunder hawk: bg p; p 76 5 19 84.9; s 57 5 19 84.9 i; p 62 39 9 32.3 b; H 5 5 47 20.4 11.1 i; D 5 27.4 47 10 3 i; J 5 39.4 47 53.6 1; Z
Golden marshal: bg p; s 3 2 14 10 a star; s 0 0 100 3 b; p 5 5 20.1 65.8; s 25.1 5 13.4 65.8 i; p 30.1 31.3 3.4 25 b; H 43.5 5 51.5 17.9 9.7 a; J 43.5 24.9 51.5 68.1 1; Z
Rocket avenger: bg p; s 2 30 9 5 i tri @90; s 2 36 9 5 i tri @90; s 88 42 9 5 i tri @90; s 82 86 14 10 i star; H 6 4 88 16 9.6 k U; J 6 21.5 57 36.2 2; D 68 21.5 26 20 3 k; p 6 59.7 35.2 32.3; s 41.2 59.7 52.8 32.3 a; p 46.2 72.6 42.8 12.3 b
Lightning sentinel: bg p; s 82 86 14 10 i star; s 0 0 100 3 i; H 6 4 88 9 8.8 i U; J 6 14.5 88 29.7 2; p 50 46.2 44 45.8; s 6 46.2 44 45.8 b; p 11 55.4 34 17.4 b
`);

  F("usdetective", "Hard-boiled detective manner", "United States", "Detective pulps put lettering on a solid block beside the picture so the title stayed readable against a violent scene.",
    {"pal":["#f2e8cf","#0b0b0b","#d62828","#fcbf49"],"head":"Oswald","body":"Source Serif 4","shelf":"pulp"},
`
Rough dice: bg p; s -10 31.7 120 6.9 i @-9; s 0 97 100 3 i; p 0 3.7 46 31.1; p 52 13.7 48 28.9 m; p 14 38.2 44 21.1; M 4 60.9 92 9.6 a; H 4 72.1 61.1 19.6 18.4 a U
Hot tip: p 0 0 100 100 m; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; M 6 75 79.3 12.5 a bx=p; H 4 18.1 47.1 17.3 9.9 p bx=i U; L 0 5 53 32 12 3.3 w
Dirty dice: p 0 0 100 100; s -10 81.8 40 28 a circ; M 6 76.5 69.9 11.2 k bx=b; H 4 25.6 48.6 21.3 10.3 p bx=k U
Dead fare: bg a; s 0 0 2.4 100 b; s 3.6 0 1.2 100 b; s 13.5 4.6 77.4 54.4 p; p 29 10 46.4 43.5 a; H 7.6 60.6 88.4 18 19.4 w U r; M 4 80.2 92 10.8 w r
Cheap gun: bg i; s 0 0 100 3 a; H 16.7 3.5 79.3 17.8 9.4 w r; p 2 24.4 96 49.3 b; M 4 76.8 92 10.1 w r; D 5 88.5 70 8.5 2.8 p
Blind tip: bg i; p 6 4.8 58.6 42.7 b; H 4 50.6 62.6 18.9 19.4 p c; M 4 71.1 62.6 10 w c; s 68.1 0 31.9 100 p; L 0 69.6 12.3 27.4 14 4.3 a; L 1 69.6 36.9 27.4 14 4 a; L 2 69.6 61.4 27.4 14 4.3 a; K 5 95 60 3.6 2.4 p
Rough dame: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; H 37.8 4 58.2 21.2 12.1 i r; p 10.4 28.3 77.2 41.5 b; M 4 72.9 92 10.9 a r; L 0 5 85.4 42 11.6 3 a; L 1 53 85.4 42 11.6 3 a r
Cheap rap: bg a; s -10 44.3 120 11.8 p @-9; s 0 0 2.4 100 p; s 3.6 0 1.2 100 p; M 4 3.2 92 9.1 p; p 0 13.9 100 14.9 m; p 0 30.3 100 21.8; p 0 53.6 100 14.9 d; H 4 70.1 62.6 15.4 19.7 i; D 25 87.1 70 9.9 2.8 w c
Quick bullet: bg p; s 0 0 100 3 a; H 4 5 61 19.7 13.1 k U r; p 4 26.3 37.8 28.1; s 43.8 26.3 21.2 28.1 a; p 4 55.9 61 15.8; M 4 73.3 61 10.7 k r; L 0 68 15.2 29 14 4 i r; I 4 95 40 3.4 i r
Dead gun: bg i; p 36 6.5 58 38.1 b; H 34 47.7 62 16.1 16.9 p U r; M 34 65.4 62 12.5 b r; L 0 3 19.2 28 14 4 w; D 5 79.5 70 17.5 2.8 w c
Dirty alley: bg p; M 4 4.4 92 10.7 a r; p 0 16.7 97.6 17.1; p 2.4 35.2 97.6 17.1 m; p 0 53.6 97.6 17.1; H 13.4 72.3 82.6 18.7 14 i r; I 56 95 40 3.4 k
Loaded dice: p 0 0 100 100; s 0 0 100 3 i; M 6 5.3 85.1 9.7 i bx=b; H 9.6 63.7 80.8 20.8 10.3 k bx=b U; L 0 5 18.8 32 12 3.9 w
`, `
Cheap tip: bg i; p 39.4 4 54.6 20.1; s 6 4 31.4 20.1 p; p 6 25.6 88 10.8 d; H 6 38.4 88 13 7 b; D 6 52.4 88 5.5 2.9 w; J 6 59.4 88 33.6 2; Z
Hot bullet: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; s 6 4 88 48.2 i; p 14.8 8.8 70.4 38.6; H 6 54.2 88 8.1 9 a c; D 6 63.3 88 5.5 2.9 k c; J 6 70.3 88 22.7 3; Z
Quick fix: bg i; p 0 0 100 47.1; H 6 49.1 88 13.6 12.4 a U c; J 6 63.7 57 29.3 2; Q 68 63.7 26 22 4.6 a; Z
Cheap fare: bg p; p 6 4 42.8 15.8; s 51.3 4 42.8 15.8 a; p 6 21.5 42.8 15.8; p 51.3 21.5 42.8 15.8; H 6 39.3 88 11.8 8.1 k c; D 6 52.1 88 5.5 2.9 k c; J 6 59.1 57 33.9 2; Q 68 59.1 26 22 4.3 k; Z
Crooked alley: bg i; p 61.1 5 22.6 19.7; p 72.4 26.1 22.6 19.7 m; p 61.1 47.3 22.6 19.7; H 5 5 51.1 17.8 10.6 w; K 5 24.8 51.1 10 2.6 b; J 5 36.8 51.1 56.2 1; Z
Hot number: bg i; s 0 0 100 41.5 b; p 10 4.2 80 33.2 m; H 6 43.5 88 11.6 9.5 w U c; D 6 56.1 88 5.5 2.9 w c; J 6 63.1 57 29.9 2; Q 68 63.1 26 22 4.6 a; Z
Cold gun: bg i; s 6 4 88 51 b; p 14.8 14.2 70.4 30.6 a; H 6 57 88 9.4 9.4 a; D 6 67.4 88 5.5 2.9 p; J 6 74.4 88 18.6 2; Z
Cheap bullet: bg i; s 0 97 100 3 b; s 0 0 22 2 p; s 0 0 2.6 16 p; s 78 98 22 2 p; s 97.4 84 2.6 16 p; H 6 4 88 16 12 a; J 6 21.5 88 32.5 2; p 0 56 54.6 22.3; s 56.6 56 31.4 22.3 b; p 0 79.8 88 12.2
Dirty squeal: bg p; K 6 4 88 3.4 2.3 k c; H 6 8 88 9.7 14.9 a c; s 14 19.7 72.6 39.6 i; p 21.3 27.6 58.1 23.8; J 6 61.8 88 31.2 3; Z
Crooked number: bg p; p 6 4 54.6 33.5; s 62.6 4 31.4 33.5 a; p 6 39 88 19 d; H 6 60 88 9.5 9.5 k; J 6 70.5 88 22.5 2; Z
Hot alley: bg i; p 7 6.5 27.6 54.8 b; H 41.6 5 53.4 23.9 7.1 w; Q 41.6 30.9 53.4 10 5 a; K 5 65.8 31.6 14 2.6 p; J 41.6 42.9 53.4 50.1 2; Z
Blind fare: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; K 6 4 88 3.4 2.3 i; H 6 8 88 16.3 12.8 a; p 0 26.3 62 26.8; s 64 26.3 36 26.8 i; p 0 54.6 100 14.9; J 6 72 88 21 2; Z
Dead number: bg p; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; H 6 4 88 12 12.2 a U c; s 14 18 78.5 30.5 a; p 29.7 21.1 47.1 24.4 r; J 6 51 88 42 3; Z
`);

  F("lookbook", "Lookbook", "Modern", "Lookbook: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f6f1ea","#151515","#a8563c","#7d8c78"],"head":"Italiana","body":"Manrope","shelf":"modern"},
`
Linen edit: bg p; H 4 4 62.3 14.2 14 a U r; s 17.5 23.4 43.6 41 i; p 11.5 19.8 43.6 40.1; M 4 66 62.3 13.7 i r; L 0 69.3 11 27.7 14 3.9 i r; K 5 95 60 3.6 2.4 i
Fluid muse: bg p; s 70 70.2 40 28 a circ; M 4 3.7 92 12.5 i c; H 12.4 17.8 75.3 21.7 14.8 a U c; s 14.6 41.1 70.9 50.1 i circ; p 21 45.6 58.1 41.1 o; s 10.6 38.1 78.9 56.1 i ring
Autumn fitting: bg i; s 41.2 47.9 40 28 b ring; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; M 4 3.2 92 10.7 p c; p 5.3 15.5 84.4 48.8; H 9.8 65.9 80.4 17.2 19.4 p c; L 0 5 84.7 42 12.3 3 w; L 1 53 84.7 42 12.3 3 w r
Crisp edit: p 0 0 100 100 m; s 8 5.2 40 28 a ring; M 6 78.8 87.4 10.3 i bx=p; H 10.7 26.9 85.3 14.8 9.6 w bx=i
Everyday edit: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; H 4 3.9 75.1 14 9.5 i; M 4 19.5 92 10.2 i; p 4.7 31.3 43.9 50.4 a; p 51.6 36.9 43.9 50.4 a
Slow edit: p 0 0 100 100 m; s 45.5 43.8 40 28 i ring; M 6 77.3 86 10.9 p bx=a; H 38.7 6.2 57.3 18.9 13.1 i bx=b U; L 0 62 57.8 32 12 3.3 w
Studio muse: bg i; M 4 4 92 11.1 b; p 7.3 16.7 26.9 43.5 m; p 36.2 20.8 26.9 43.5; p 65.2 25 26.9 43.5 m; H 4 70.1 65.8 17.6 18.4 b U; D 5 89.3 70 7.7 2.8 w c
Weekend layer: p 0 0 100 100 d; s 25.9 31.7 40 28 a ring; M 6 81.7 68.9 11.4 b bx=i; H 14 9.2 82 15.2 12 i bx=p; L 0 5 60.6 32 12 3.5 w
Everyday fitting: p 0 0 100 100; s 19.9 20.1 40 28 b ring; M 6 4.2 76.7 10.9 a bx=p; H 4 62.4 64.7 18.4 9.1 w bx=a U
Draped edit: bg p; s 6.2 45.3 40 28 i ring; M 4 3.1 92 12.4 a r; H 13 17.1 83 22.6 9.4 a U r; p 0 41.3 39.3 37; p 40.8 45.7 59.3 32.6; D 25 79.9 70 17.1 2.8 k
Neutral rail: bg p; s 39.7 36.9 40 28 b ring; s 6 6.9 70 42.4 i; p 12 3.2 70 41.5; M 4 50.9 92 11.2 k r; H 10.7 63.7 85.3 19.7 9.9 i r
Slow rail: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 3.4 44.2 40 28 b ring; H 35.5 4.7 60.5 12.7 10.9 p r; p 35.5 19 35.3 58.8; p 72.8 19 23.2 28.7 m; p 72.8 49.1 23.2 28.7; M 35.5 79.4 60.5 11.8 p r; s 0 0 34 100 a; L 0 3 13.7 29.5 14 3.8 w; L 1 3 37.8 29.5 14 4.2 w; L 2 3 61.9 29.5 14 3.8 w
Linen study: bg i; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; H 4 4.3 79.4 16.5 12.8 b U; M 4 22.4 92 11.5 w; p 0 35.5 46 28.8; p 52 44.8 48 26.8 m; p 14 67.4 44 19.6
`, `
Weekend line: bg p; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; H 6 4 88 11.1 10.7 a c; J 6 16.6 57 31.2 2; O 68 16.6 26 20 2.4 a; p 39.4 49.8 54.6 26.2; s 6 49.8 31.4 26.2 a; p 6 77.5 88 14.5 d
Neutral muse: bg i; p 5 13.3 12.5 43.4 m; p 19.5 9.1 12.5 43.4; p 34.1 5 12.5 43.4 m; H 51.6 5 43.4 17.3 11 w; Q 51.6 24.3 43.4 10 4.9 w; Q 5 59.7 41.6 14 3.7 w; J 51.6 36.3 43.4 56.7 1; Z
Everyday wardrobe: bg i; H 6 4 88 11 9.3 p U; J 6 16.5 57 33.1 2; K 68 16.5 26 20 2.6 p; p 12.3 51.6 57.1 40.4 o
Autumn edit: bg p; p 67.3 5 7.2 44.8 a; p 77.5 10 7.2 44.8 a; p 87.8 5 7.2 44.8 a; H 5 5 57.3 15 7.8 i; Q 5 22 57.3 10 4.1 k; K 67.3 57.8 27.7 14 2.6 k; J 5 34 57.3 59 2; Z
Linen wardrobe: bg i; H 6 4 88 17.7 11.8 b U; p 52.5 23.7 38.5 42.9; s 14 23.7 38.5 42.9 a; p 19 28 28.5 16.3 b; J 6 69.1 88 23.9 3; Z
Everyday study: bg i; p 6 5 47.5 22.4 b @-7; p 44.7 15 47.5 22.4 b @6; p 14.8 29.9 47.5 22.4 b @-3; H 6 55.8 88 10.6 9.8 b; D 6 67.4 88 5.5 2.9 b; J 6 74.4 57 18.6 2; Q 68 74.4 26 18.6 4.8 w; Z
Draped wardrobe: bg p; s 39.2 58.5 40 28 a ring; p 6 4 43.3 44; p 50.8 9.3 43.3 38.7; H 6 50 88 9.3 10.5 a c; J 6 60.3 57 32.7 2; D 68 60.3 26 22 3 k; Z
Studio form: bg p; s 70 3.4 40 28 a circ; s 37.8 48.5 40 28 i ring; p 6 4 40.5 28.2; p 51.8 13.1 42.2 26.2 m; p 18.3 35.2 38.7 19.2; H 6 56.4 88 12.6 9.7 i; J 6 70 57 23 2; Q 68 70 26 22 4.8 a; Z
Tailored line: bg p; p 61 5 15.6 28.7; p 78.7 14.2 16.3 26.6 m; p 65.8 36.7 15 19.5; H 5 5 51 12.5 11.5 i; K 5 19.5 51 10 2.6 i; Q 61 59.2 34 14 4.1 i; J 5 31.5 51 61.5 1; Z
Everyday drop: bg i; s 70 5.6 40 28 p circ; s 4.9 28.9 40 28 p ring; s 6 4 70 45.5 p; p 12 0 70 44.6; H 6 51.5 88 8.4 9.4 p U; D 6 60.9 88 5.5 2.9 b; J 6 67.9 88 25.1 2; Z
Crisp muse: bg i; p 0 0 46 20; p 52 6.4 48 18.6 m; p 14 22.1 44 13.6; H 6 37.7 88 8.2 10.7 a U; D 6 46.9 88 5.5 2.9 p; J 6 53.9 57 39.1 2; K 68 53.9 26 22 2.6 p; Z
Soft muse: bg i; s 70 -4.2 40 28 p circ; p 52 5 19.8 39.9; p 74.4 17.8 20.6 37 m; p 58 49.1 18.9 27.1; H 5 5 42 23.5 9.2 a U; J 5 30.5 42 62.5 1; Z
`);

  F("fooddesk", "Food pages", "Modern", "Food pages: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fff6e9","#23160d","#e4572e","#8ab17d"],"head":"Fraunces","body":"Lora","shelf":"modern"},
`
Sunday picnic: bg b; s 80 80 22 15 p leaf; s 6 2 14 10 p leaf @60; p 0 4.3 100 40.2; H 18.7 46.1 62.6 16.4 9.2 k U c; M 4 64.1 92 13.2 k c; I 30 95 40 3.4 i
Green pantry: p 0 0 100 100 d; s 80 8 22 15 i leaf; s 72 88 14 10 i leaf @60; M 6 6.2 79.7 12.4 k bx=a; H 6.1 66.8 87.7 15.9 11.7 i bx=b U
Smoked harvest: bg a; M 30.7 3.4 65.3 10 i; H 30.7 15 65.3 12.8 9.6 p; p 30.7 30.6 35.3 28.1 b @-7; p 59.4 43.1 35.3 28.1 b @6; p 37.2 61.8 35.3 28.1 b @-3; s 0 0 29.2 100 p; L 0 3 27 24.7 14 4.2 k
Smoked picnic: bg a; s 68 72 30 21 i dotgrid a80; H 4 3.2 65.2 21.6 14.8 w U c; M 4 26.4 65.2 13.9 w c; p 31.1 41.9 38.1 40.3; p 4 41.9 25.1 19.4 m; p 4 62.8 25.1 19.4; L 0 72.2 9 24.8 14 4.2 k r
Smoked spoon: bg p; s 70 74.6 40 28 i circ; M 4 4.2 92 9.9 i r; H 27.7 15.7 68.3 22 14 k U r; p 26.1 39.3 71 50.2 o; I 4 95 40 3.4 k r
Orchard spoon: bg a; s -2 80 22 15 i leaf; s 72 88 14 10 i leaf @60; M 4 4.3 92 13.9 p c; H 17.9 19.8 64.3 17.9 11.1 w c; p 0 39.3 70 50.5; p 72 39.3 28 15.9 m; p 72 56.6 28 15.9 m; p 72 73.9 28 15.9 m
Charred supper: p 0 0 100 100; s -10 77.1 40 28 i circ; M 6 9.8 83.4 10.5 i bx=a; H 9.3 69.9 81.5 14.7 11 w bx=k; L 0 62 31.9 32 12 4.1 w
Market pantry: bg b; s -2 80 22 15 p leaf; s 72 88 14 10 p leaf @60; M 4 3.5 92 10.4 i; H 4 15.5 64.1 11.6 11.9 i U; p 7.1 28.7 84.7 62.3 m
Sunday recipe: bg a; s -10 75 40 28 p circ; s 68 72 30 21 p dotgrid a80; M 4 4.3 92 10.9 w c; H 10 16.8 79.9 20.6 19.3 w U c; s 4.5 39 41.6 19.2 p; p 48.6 39 41.6 19.2; p 4.5 60 41.6 19.2; p 48.6 60 41.6 19.2
Kitchen supper: p 0 0 100 100 m; s 2 4 30 21 a dotgrid a80; M 6 6.3 58.8 9.3 i bx=p; H 28.4 57.9 67.6 18.1 13.4 k bx=a U; L 0 62 21.6 32 12 4.1 w
Green picnic: p 0 0 100 100 m; s 0 0 100 5 i scallop @180; s 0 95 100 5 i scallop; M 6 74.1 80.9 9.4 k bx=b; H 44.1 26.2 51.9 18.1 13.4 i bx=a; L 0 5 55 32 12 4 w
Salted supper: p 0 0 100 100 m; s -2 8 22 15 a leaf; s 72 2 14 10 a leaf @60; M 6 81.3 81.2 12.3 k bx=p; H 4 31 83.6 15.6 12.3 k bx=b U; L 0 62 52.4 32 12 3.8 w
`, `
Slow pantry: bg p; s 2 4 30 21 a dotgrid a80; p 8.9 4 58.8 41.6 o; H 6 47.6 88 8.1 12.6 a; J 6 56.7 88 36.3 2; Z
Slow recipe: bg p; H 6 4 88 11.2 14.5 i; s 6 17.2 66.4 43.4 k; p 13 18.8 52.4 19.3; p 13 39.7 52.4 19.3 m; J 6 63.1 88 29.9 3; Z
Slow harvest: bg p; p 5 5 19.4 45.7 a; p 27.4 10.1 19.4 45.7 a; H 51.7 5 43.3 23.3 8.7 k U; Q 51.7 30.3 43.3 10 4.8 k; Q 5 58.8 41.7 14 4.1 k; J 51.7 42.3 43.3 50.7 1; Z
Late spoon: bg p; p 53.9 5 11.7 47.5 a; p 68.6 10.3 11.7 47.5 a; p 83.3 5 11.7 47.5 a; H 5 5 43.9 23 11 k U; K 53.9 60.8 41.1 14 2.6 i; J 5 30 43.9 63 1; Z
Salted broth: bg p; p 48.3 4 45.7 32.3 o; H 6 38.3 88 13.7 8.1 i; J 6 53 57 40 2; K 68 53 26 22 2.6 k; Z
Sunday loaf: bg p; s 0 0 100 51.1 b; p 20 10.2 60 30.7 a; H 6 53.1 88 12 9.5 k U; J 6 66.1 57 26.9 2; Q 68 66.1 26 22 4.2 k; Z
Market feast: bg p; s 80 8 22 15 b leaf; s 72 2 14 10 b leaf @60; p 12.5 0 58.3 41.2 o; H 6 43.2 88 10.4 8.1 a U c; J 6 54.6 57 38.4 2; Q 68 54.6 26 22 4.1 a; Z
Slow spoon: bg p; p 57.6 5 37.4 71.2 o; H 5 5 47.6 23.4 11.7 k U; Q 5 30.4 47.6 10 4.8 k; J 5 42.4 47.6 50.6 1; Z
Sunday pantry: bg p; p 6 4 43.4 16.5; p 50.6 4 43.4 16.5; s 6 21.3 43.4 16.5 b; p 50.6 21.3 43.4 16.5; H 6 39.8 88 11.6 9.8 a; D 6 52.4 88 5.5 2.9 k; J 6 59.4 88 33.6 2; Z
Kitchen picnic: bg p; K 6 4 88 3.4 2.3 k; H 6 8 88 11.2 15.7 a; s 14 21.2 67.8 43.6 k; p 21 22.8 53.8 12.4; p 21 36.8 53.8 12.4 m; p 21 50.8 53.8 12.4; J 6 67.3 88 25.7 2; Z
Salted harvest: bg p; p 0 2 19 45 b @-7; p 15.5 22 19 45 b @6; p 3.5 52 19 45 b @-3; H 40.2 5 54.8 21.9 8 a U; Q 40.2 28.9 54.8 10 3.6 i; J 40.2 40.9 54.8 52.1 2; Z
Salted spoon: bg p; s 68 4 30 21 b dotgrid a80; p 6 4 42.8 24.8; p 51.3 4 42.8 24.8; s 6 30.6 42.8 24.8 a; p 51.3 30.6 42.8 24.8; H 6 57.4 88 12.9 9.3 k U; J 6 71.3 88 21.7 3; Z
Green recipe: bg p; p 5 5 17.7 40.7; s 25.2 5 17.7 40.7 i; p 5 47.5 17.7 40.7; p 25.2 47.5 17.7 40.7; H 47.9 5 47.1 12.8 9 a U; O 47.9 19.8 47.1 10 2.4 i; J 47.9 31.8 47.1 61.2 1; Z
`);

  F("travelmag", "Field guides", "Modern", "Field guides: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f3efe3","#10232b","#1c7293","#f4a259"],"head":"Bricolage Grotesque","body":"Work Sans","shelf":"modern"},
`
Overland crossing: p 0 0 100 100; s 0 86 100 14 b wave a85; M 6 9.9 51.1 10.4 w bx=a; H 4 54.8 47.8 18.3 10 w bx=a U
Island route: bg i; s 58 4 36 7 a ticket; p 42.5 4.2 45.4 52.4; s 12.2 4.2 30.3 52.4 a; p 17.2 19.9 20.3 19.9 b; M 4 58.2 92 12.6 b r; H 17.2 72.4 78.8 19.7 10.8 p r
Early map: bg b; p 10.7 4.7 31.4 43.7; s 42.1 4.7 47.2 43.7 p; p 47.1 22.2 37.2 16.6 b; M 4 50 92 9.9 i; H 4 61.5 85.2 17.4 16.7 i U
Quiet postcard: p 0 0 100 100 d; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 6 80.9 52.2 10.2 p bx=a; H 18.3 24.4 63.5 14.2 13.7 p bx=k
Early detour: bg p; s 58 88 36 7 i ticket; M 4 4.6 92 10 k; s 0 16.2 100 44.8 i; p 10 20.7 80 35.8; H 4 62.6 74.2 16.4 9.9 a; K 5 95 60 3.6 2.4 a
Winding route: p 0 0 100 100; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; M 6 78.1 63.9 9.4 b bx=i; H 28.5 13.7 67.5 18.4 9.8 p bx=k U; L 0 5 53.5 32 12 3.4 w
Overland station: p 0 0 100 100 d; s -8 78 40 22 b tri @180; M 6 80.1 67.8 10.2 w bx=i; H 4 14.7 77.4 20.3 13 b bx=k
Quiet route: p 0 0 100 100; s 0 0 100 14 p wave a85; M 6 7.3 59.9 10.7 p bx=i; H 4 56 72.4 18.8 9.1 b bx=k
Overland atlas: p 0 0 100 100 d; s 58 88 36 7 p ticket; M 6 4.7 57.6 11 p bx=a; H 31.4 65.7 64.6 16.8 10.5 w bx=a; L 0 5 20.3 32 12 3.8 w
Early atlas: bg b; M 4 3.5 92 12.8 i r; p 0 19.1 54 27.3 b @-7; p 44 31.3 54 27.3 b @6; p 10 49.5 54 27.3 b @-3; H 32.8 80.2 63.2 11.1 17.3 k U r; I 56 95 40 3.4 i r
High detour: bg i; H 36.5 4 59.5 13.9 12.2 w; M 36.5 19.5 59.5 10.1 w; p 66.3 31.2 29.8 50.5; s 36.5 31.2 29.8 50.5 a; p 41.5 51.4 19.8 19.2 b; L 0 3 7.4 30.5 14 3.8 b; L 1 3 46.7 30.5 14 4.1 b; K 5 95 60 3.6 2.4 b
High map: bg i; s 0 86 100 14 p wave a85; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; M 4 4.1 62.5 10.2 b c; s 4 15.9 62.5 44.2 b; p 10.3 24.7 50 26.5 a; H 4 61.7 62.5 17.8 15.5 b c; L 0 69.5 8.8 27.5 14 3.8 w r; L 1 69.5 34.5 27.5 14 3.8 w r; L 2 69.5 60.3 27.5 14 3.8 w r
Far postcard: bg b; s 0 0 100 14 i wave a85; p 5.1 4.6 83.6 42 f; H 4 48.2 68.4 20.2 15 i; M 4 70 92 13.5 k
`, `
Winding ferry: bg i; s 3.5 8 28 84 p @9; p 3.5 8 28 84 b @-9; H 40 5 55 18.4 11.6 b U; Q 40 25.4 55 10 4.1 b; J 40 37.4 55 55.6 2; Z
Early summit: bg p; s 58 4 36 7 b ticket; s 14.8 8.2 70.4 43.7 b @9; p 14.8 8.2 70.4 43.7 b @-9; H 6 58 88 13.9 10.2 k; J 6 72.9 88 20.1 3; Z
Overland postcard: bg p; s 0 0 100 14 b wave a85; p 6 4 44 53.6; s 50 4 44 53.6 b; p 55 14.7 34 20.4 b; H 6 59.6 88 11.1 11 a c; J 6 71.7 57 21.3 2; K 68 71.7 26 21.3 2.6 k; Z
Early ferry: bg p; s 0 86 100 14 b wave a85; s 68 78 40 22 i tri; H 6 4 88 16 10.3 k; J 6 21.5 88 27.3 3; s -2 65.2 104 12.4 i @18; p 18.3 53.3 63.4 36.3 b
Overland passage: bg p; p 21.1 5 26.2 30.1; s 5 5 14.1 30.1 b; p 5 36.6 42.3 17; H 52.3 5 42.7 14.2 10.2 i; Q 52.3 21.2 42.7 10 4.2 k; J 52.3 33.2 42.7 59.8 1; Z
Coastal harbour: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 0 86 100 14 p wave a85; H 6 4 88 11.9 12 p; J 6 17.4 88 28.3 2; p 50 47.7 44 44.3; s 6 47.7 44 44.3 a; p 11 69.9 34 16.8 b
Island postcard: bg i; p 40 0 60 51.6; s 0 0 40 51.6 p; p 5 10.3 30 19.6 b; H 6 53.6 88 13.5 11.1 p; J 6 68.1 88 24.9 3; Z
Open ferry: bg p; s 58 88 36 7 i ticket; s 0 86 100 14 i wave a85; H 6 4 88 10.6 8.5 i U; J 6 16.1 57 31.5 2; O 68 16.1 26 20 2.4 i; p 0 49.6 52.8 42.4; s 52.8 49.6 35.2 42.4 i; p 57.8 58.1 25.2 16.1 b
Far summit: bg p; s 0 0 100 36.6 b; p 10 7.3 80 22 m; H 6 38.6 88 12.3 12.7 i U; J 6 51.9 57 41.1 2; O 68 51.9 26 22 2.4 k; Z
Salt ferry: bg i; s 12.3 0 75.4 53.3 b circ; p 19.1 4.8 61.8 43.7 o; H 6 55.3 88 9.9 8.7 p U; J 6 66.2 88 26.8 2; Z
Coastal ferry: bg i; p 58.8 4 35.2 52.5; s 6 4 52.8 52.5 p; p 11 30.3 42.8 20 b; H 6 58.5 88 10.3 9.7 b; J 6 69.8 57 23.2 2; K 68 69.8 26 22 2.6 b; Z
Coastal station: bg i; p 58.8 4 35.2 52.9; s 6 4 52.8 52.9 a; p 11 9.3 42.8 20.1 b; H 6 58.9 88 10.2 7.5 p c; J 6 70.1 88 22.9 2; Z
`);

  F("music", "Sound and vinyl", "Modern", "Sound and vinyl: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f4f0e6","#0f0f14","#ff006e","#3a86ff"],"head":"Righteous","body":"Space Mono","shelf":"modern"},
`
Velvet mix: bg a; H 36.5 3.6 59.5 22.6 12.8 k U r; M 4 27.8 92 12.4 i r; p 11.6 41.8 61.4 43.4 o; L 0 5 86.8 42 10.2 3 k; L 1 53 86.8 42 10.2 3 k r
Low bassline: bg i; s 6.1 0.3 90 64 b ring; s 46.4 57.1 44 31 b ring; M 4 3.1 62 9.2 a r; p 4 13.9 36 23; p 41.5 13.9 24.5 23 m; p 4 38.4 19.7 25.4; p 25.2 38.4 19.7 25.4 d; p 46.3 38.4 19.7 25.4; H 4 65.4 62 16 17.6 a r; s 67.5 0 32.5 100 p; L 0 69 16.4 28 14 3.7 k; K 5 95 60 3.6 2.4 p
Loop mix: bg a; s 70 2.8 40 28 i circ; s 13.3 8.1 65.5 39.9 i @-9; p 13.3 8.1 65.5 39.9 b @9; H 11.5 53.4 84.5 15.8 17.1 i U r; M 4 70.8 92 10.7 k r
Velvet encore: bg i; M 4 3.2 92 10.8 b c; s 14 15.6 76.9 54.4 a circ; p 21 20.5 63.1 44.6 o; H 6.2 71.6 87.6 17.5 11.5 p c
Double chorus: bg b; p 12.8 4.9 45 51.4 r; s 4 36.8 15 15.4 p circ; M 4 57.9 62.5 9.9 i; H 4 69.4 62.5 21.6 9.2 w; s 68 0 32 100 p; L 0 69.5 20 27.5 14 4 i
Late groove: bg i; M 4 4.5 92 11.6 w r; p 0 17.7 100 10.1 m; p 0 29.3 100 15.4; p 0 46.2 100 10.1 d; H 7.6 57.8 88.4 22.4 19.7 a U r; L 0 5 81.8 42 15.2 3 b; L 1 53 81.8 42 15.2 3 b r
Static encore: p 0 0 100 100; s 2 72 30 21 p dotgrid a80; M 6 81.9 71.1 9.6 k bx=b; H 4 24.4 76.9 21.1 13.1 a bx=i
Double track: p 0 0 100 100; s 0 66 26 24 i bars; M 6 81.7 59.2 10.6 k bx=b; H 7.3 19.7 85.4 16 14.1 a bx=i
Double encore: bg a; s 9.9 32.2 90 64 i ring; s 51.4 45.2 44 31 i ring; M 4 3.4 92 12 i r; s 15.5 17 69 48.8 i circ; p 21.7 21.4 56.6 40 o; H 24.8 67.4 71.2 16.9 9.9 w r; K 5 95 60 3.6 2.4 k
Off-beat tour: p 0 0 100 100 m; s 0 4 26 24 b bars; M 6 6.9 80.6 12.5 p bx=i; H 4 53.8 47 21.4 14.2 k bx=p U
Basement track: bg b; H 4 3.5 91.7 13.2 9.7 i U; s 12.6 22.1 66.2 39.6 i @-6; p 12.6 22.1 66.2 39.6 b @6; M 4 67 92 9.2 w; D 25 77.8 70 19.2 2.8 i c
Double bassline: p 0 0 100 100; s 68 72 30 21 a dotgrid a80; M 6 79 55 12.2 i bx=p; H 13 13.3 74.1 20.6 10.6 i bx=a U
`, `
Velvet chorus: bg p; s 6.8 28.6 90 64 a ring; s 38 52.8 44 31 a ring; p 0 16.6 19 25; p 20.2 12.5 19 25 m; p 40.5 8.3 19 25; p 60.7 4.2 19 25 m; p 81 0 19 25; H 6 43.6 88 11.6 10.5 i c; J 6 56.2 88 36.8 3; Z
Double groove: bg p; s -10 -2.6 40 28 i circ; s 5.1 3.7 90 64 a ring; s 38.7 67.8 44 31 a ring; p 5 5 38.9 51.3 o; H 48.9 5 46.1 18.6 9.2 i; J 48.9 25.6 46.1 67.4 1; Z
Reverb press: bg p; s 0.2 30.4 90 64 b ring; s 22.3 62.5 44 31 b ring; s -10 -4 40 28 a circ; p 5 5 12.9 77.7; p 20.9 5 20.1 68.4; H 46 5 49 12 11.2 i; K 46 19 49 10 2.6 k; J 46 31 49 62 1; Z
Off-beat encore: bg p; s 16.8 0 66.5 47 i circ; p 22.7 4.2 54.5 38.5 o; s 12.8 -3 74.5 53 i ring; H 6 49 88 11.1 11.6 i; J 6 61.1 57 31.9 2; Q 68 61.1 26 22 4.6 i; Z
Neon mix: bg i; s 11.1 31.7 90 64 a ring; s 50.1 54.5 44 31 a ring; s 10 2.6 80 27 p @9; p 10 2.6 80 27 b @-9; H 6 34.2 88 13.9 9.2 w U; J 6 49.1 88 43.9 3; Z
Raw track: bg i; s 18.2 27.2 90 64 p ring; s 40.6 70 44 31 p ring; s 0 66 26 24 a bars; p 5 31.4 5.3 39.5; p 11.5 24.8 5.3 39.5 m; p 17.9 18.2 5.3 39.5; p 24.4 11.6 5.3 39.5 m; p 30.8 5 5.3 39.5; H 41.1 5 53.9 14.7 9.3 p U; O 41.1 21.7 53.9 10 2.4 p; J 41.1 33.7 53.9 59.3 2; Z
Loop chorus: bg p; s 68 4 30 21 i dotgrid a80; s 27.7 13.7 90 64 i ring; s 38.9 49.5 44 31 i ring; s 66.9 0 33.1 100 a circ; p 69.9 9 27.1 82 o; s 62.9 -3 41.1 106 a ring; H 5 5 56.9 21.3 8.2 k; Q 5 28.3 56.9 10 4 k; J 5 40.3 56.9 52.7 2; Z
Static tour: bg i; s 23.6 28.9 90 64 b ring; s 52.5 63.6 44 31 b ring; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 5 5 32.2 86 o; H 42.2 5 52.8 15.4 10.9 a U; J 42.2 22.4 52.8 70.6 2; Z
Loop tour: bg i; p 78.6 5 16.4 52.3; s 67.6 5 11 52.3 a; p 72.6 20.7 1 19.9 b; H 5 5 57.6 14 8.7 w U; Q 67.6 60.3 27.4 14 4.8 p; J 5 21 57.6 72 2; Z
Analog amp: bg p; s 10.6 27.3 90 64 b ring; s 31.6 42.3 44 31 b ring; s 25.3 0 49.5 35 b circ; p 29.7 3.2 40.6 28.7 o; H 6 37 88 11.2 8.2 i U c; J 6 49.2 88 43.8 2; Z
Off-beat side: bg i; s 19.6 30 90 64 p ring; s 47.8 61.9 44 31 p ring; s 70 3.7 40 28 p circ; p 10.4 0 47.9 33.9 o; H 6 35.9 88 10.2 8.2 b c; J 6 47.1 88 45.9 2; Z
Velvet tour: bg i; s 9.5 11.7 90 64 b ring; s 41.7 60.9 44 31 b ring; p 5 5 33.6 58.3; H 43.6 5 51.4 18.3 9 a U; Q 43.6 25.3 51.4 10 3.7 b; K 5 66.3 33.6 14 2.6 a; J 43.6 37.3 51.4 55.7 1; Z
Static groove: bg p; s 18 38.9 90 64 a ring; s 48.2 55.4 44 31 a ring; H 6 4 88 12.5 16.3 i U; p 6 18.5 79.9 42.9; J 6 63.9 88 29.1 2; Z
`);

  F("athletic", "Sport desk", "Modern", "Sport desk: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f7f7f2","#0d1117","#ff4d00","#00a676"],"head":"Teko","body":"Inter","shelf":"modern"},
`
Open climb: bg p; s 2 30 9 5 a tri @90; s 2 36 9 5 a tri @90; s 2 42 9 5 a tri @90; M 4 4.2 65.1 13.8 i c; p 4 19.6 65.1 41.3 m; H 4 62.5 65.1 18.7 10.1 k U c; L 0 72.1 29.6 24.9 14 4.3 i r; L 1 72.1 48.4 24.9 14 4.4 i r; L 2 72.1 67.2 24.9 14 3.4 i r; D 25 82.8 70 14.2 2.8 i
Heavy drill: bg p; s 0 0 100 3 b; s -8 78 40 22 i tri; H 11.4 4.7 84.6 13.9 11.3 k r; M 4 20.2 92 9.6 i r; p 38 31.4 62 35.7; s 0 31.4 36 35.7 i; p 0 68.6 100 20.4 d
Hill season: p 0 0 100 100; s 0 0 100 9 p checker a90; M 6 6.1 75.2 11.9 i bx=a; H 28.2 56.8 67.8 21.9 9.9 i bx=p
Cold race: p 0 0 100 100; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; M 6 7.8 72.4 10.5 k bx=b; H 4 70.2 58.8 18.7 11.9 k bx=b U
Clear season: p 0 0 100 100 d; s 0 91 100 9 p checker a90; M 6 7.9 84 12.6 i bx=b; H 17.4 70.5 78.6 20.1 9.9 i bx=b U
Open set: bg i; s -8 0 40 22 a tri; p 49.4 4 40.3 54; s 9.1 4 40.3 54 b; p 14.1 9.4 30.3 20.5 b; M 4 59.6 92 9.5 w; H 4 70.7 91.6 12.9 13 w; L 0 5 85.2 42 11.8 3 w; L 1 53 85.2 42 11.8 3 w r
Heavy split: bg p; s 0 97 100 3 i; s 0 0 2.4 100 b; s 3.6 0 1.2 100 b; H 8.4 3.2 87.6 20.6 16.5 i U r; p 41 25.4 59 43; p 0 25.4 39 20.8 m; p 0 47.6 39 20.8; M 4 70 92 10.2 k r
Iron rally: p 0 0 100 100 m; s 2 30 9 5 a tri @90; s 88 36 9 5 a tri @90; s 88 42 9 5 a tri @90; M 6 76.6 87.3 12.4 p bx=i; H 4 33.9 68.5 14.7 12.8 k bx=b U
Hill sprint: p 0 0 100 100; s 94 0 2.4 100 p; s 90.4 0 1.2 100 p; M 6 4.4 62.2 10.2 k bx=b; H 4 65.4 51.6 16.6 14.1 w bx=i U; L 0 5 24.3 32 12 3.1 w
Open start: bg i; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; s 2 30 9 5 b tri @90; s 88 36 9 5 b tri @90; s 88 42 9 5 b tri @90; p 0 4.7 99.4 14.5; p 0.6 20.6 99.4 14.5 m; p 0 36.6 99.4 14.5; H 4 52.7 77.6 13.2 14.8 w U; M 4 67.5 92 11.9 p; L 0 5 81 42 16 3 p; L 1 53 81 42 16 3 p r
Court season: bg a; s 0 0 100 3 i; M 4 3.8 92 11.9 i; H 4 17.3 79.2 21.3 13.8 k U; p 0 40.2 59 44.3; p 61 40.2 39 21.4 m; p 61 63.1 39 21.4; L 0 5 86.1 42 10.9 3 k; L 1 53 86.1 42 10.9 3 k r
Track match: p 0 0 100 100 m; s 0 0 100 9 p checker a90; M 6 79.3 72.5 11.8 i bx=a; H 44.2 21 51.8 15.2 13.8 k bx=b
Open race: p 0 0 100 100; s 0 97 100 3 p; M 6 9.5 70.5 10.1 i bx=a; H 4 69.7 49.3 15.7 13.1 i bx=a; L 0 62 20.4 32 12 3.5 w
`, `
Early match: bg p; p 60.6 5 13.8 62.9; s 74.4 5 20.6 62.9 b; p 79.4 36.5 10.6 23.9 b; H 5 5 50.6 19.9 9.9 k U; O 5 26.9 50.6 10 2.4 k; J 5 38.9 50.6 54.1 1; Z
Early climb: bg p; s 0 0 100 9 a checker a90; p 6 4 40.5 27.1; p 51.8 12.7 42.2 25.2 m; p 18.3 34 38.7 18.4; H 6 54.4 88 9 10.6 k U; J 6 64.4 57 28.6 2; K 68 64.4 26 22 2.6 k; Z
Long split: bg p; p 61.6 5 24.9 16.2; p 70.1 22.6 24.9 16.2 m; p 61.6 40.3 24.9 16.2; H 5 5 51.6 22.1 9.1 k; Q 5 29.1 51.6 10 4.3 i; Q 61.6 59.5 33.4 14 3.9 k; J 5 41.1 51.6 51.9 1; Z
Fast rally: bg p; p 6 13.8 21.1 22.9; p 28.3 10.5 21.1 22.9 m; p 50.6 7.3 21.1 22.9; p 72.9 4 21.1 22.9 m; H 6 38.7 88 11.2 10.8 i c; J 6 50.9 57 42.1 2; O 68 50.9 26 22 2.4 k; Z
Fast start: bg i; H 6 4 88 16 10.3 w c; J 6 21.5 57 30.9 2; Q 68 21.5 26 20 4.6 b; p 0 65.7 21.1 26.3; p 22.3 61.9 21.1 26.3 m; p 44.6 58.2 21.1 26.3; p 66.9 54.4 21.1 26.3 m
Heavy rally: bg i; s 0 0 100 3 p; p 5 5 17.5 24.7; p 15.8 31.1 17.5 24.7 m; p 5 57.3 17.5 24.7; H 38.3 5 56.7 15.1 11.7 w; D 38.3 22.1 56.7 10 3 b; J 38.3 34.1 56.7 58.9 2; Z
Fast set: bg i; s 0 91 100 9 b checker a90; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; H 6 4 88 16 8.2 a c; J 6 21.5 57 37.9 2; Q 68 21.5 26 20 4.7 p; p 6 61.4 44 30.6; s 50 61.4 44 30.6 p; p 55 67.5 34 11.6 b
Court split: bg p; H 6 4 88 9 12.7 k; J 6 14.5 57 30.1 2; Q 68 14.5 26 20 3.7 i; p 0 46.6 35.2 45.4; s 35.2 46.6 52.8 45.4 b; p 40.2 64.8 42.8 17.3 b
Open rally: bg i; p 60 0 40 31.9; s 0 0 60 31.9 b; p 5 6.4 50 12.1 b; H 6 33.9 88 8.7 12.6 w; D 6 43.6 88 5.5 2.9 a; J 6 50.6 88 42.4 2; Z
Fast match: bg p; p 53.3 5 20.9 59.2; s 74.2 5 20.9 59.2 i; p 79.2 28.7 10.9 22.5 b; H 5 5 43.3 15.2 9.9 i U; K 5 22.2 43.3 10 2.6 k; O 53.3 67.2 41.7 14 2.4 k; J 5 34.2 43.3 58.8 1; Z
Court lap: bg i; p 10.4 0 65.3 46.2 o; H 6 48.2 88 10.7 8.7 p U; D 6 59.9 88 5.5 2.9 a; J 6 66.9 57 26.1 2; Q 68 66.9 26 22 3.9 a; Z
Track lift: bg i; p 0 0 60 47.6; s 60 0 40 47.6 p; p 65 19 30 18.1 b; H 6 49.6 88 10.8 7.3 w U c; D 6 61.4 88 5.5 2.9 b c; J 6 68.4 57 24.6 2; Q 68 68.4 26 22 4 w; Z
`);

  F("architecture", "Built form", "Modern", "Built form: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#eeece6","#17181a","#b5651d","#4a6670"],"head":"Syne","body":"DM Sans","shelf":"modern"},
`
North facade: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; H 8.6 4.2 82.8 16 13.9 k c; M 4 21.8 92 9.6 i c; p 7 33 77.1 13.7; p 15.8 48.1 77.1 13.7 m; p 7 63.1 77.1 13.7; D 25 78.4 70 18.6 2.8 k c
Glass span: bg p; M 4 4.9 64.9 11.9 a r; p 4 18.4 52.3 13.5; p 16.6 33.3 52.3 13.5 m; p 4 48.1 52.3 13.5; H 4 63.2 64.9 13.3 11.5 i U r; L 0 71.9 17.8 25.1 14 3.7 k r; L 1 71.9 40.5 25.1 14 4.1 k r; L 2 71.9 63.3 25.1 14 4.2 k r; K 5 95 60 3.6 2.4 k
Brick atrium: bg b; s 0 0 22 2 p; s 0 0 2.6 16 p; s 78 98 22 2 p; s 97.4 84 2.6 16 p; H 4 3.8 63.3 16 16.7 p U; M 4 21.4 63.3 13.3 p; s 17.6 39.8 44.3 39.7 p; p 11.6 36.3 44.3 38.9; L 0 70.3 23.6 26.7 14 3.9 p r; L 1 70.3 54.8 26.7 14 3.3 p r; L 0 5 81.1 42 15.9 3 p; L 1 53 81.1 42 15.9 3 p r
Glass plan: p 0 0 100 100 d; s 1.5 1 97 98 p frame a90; M 6 81.6 86.7 10.4 w bx=a; H 4 21.8 79.9 21.6 14.7 p bx=b
North plan: bg p; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; M 4 3.3 92 13.5 a r; p 11.6 19.3 42.9 20 b @-7; p 46.6 28.2 42.9 20 b @6; p 19.6 41.5 42.9 20 b @-3; H 30.6 64.5 65.4 15.3 15.7 b r; L 0 5 81.4 42 15.6 3 b; L 1 53 81.4 42 15.6 3 b r
Raw volume: bg p; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; M 4 4.8 92 12.1 a r; p 38 18.5 62 27.5; s 0 18.5 36 27.5 i; p 0 47.5 100 15.3 d; H 9.3 64.4 86.7 13.2 9.3 i U r
Brick frame: bg b; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; M 31.4 3.7 64.6 10.6 w c; p 31.4 15.9 64.6 52.6; H 31.4 70.1 64.6 17.6 17.3 p c; L 0 3 29.1 25.4 14 3.7 w; L 1 3 57.6 25.4 14 3.9 w; L 0 5 89.3 42 7.7 3 w; L 1 53 89.3 42 7.7 3 w r
Courtyard span: bg p; s 1.5 1 97 98 a frame a90; M 30.7 4.8 65.3 11.2 i; s 44.5 21.3 45.7 42.6 i; p 38.5 17.6 45.7 41.7; H 30.7 65.5 65.3 20.7 10.2 a U; L 0 3 24.7 24.7 14 4 i; L 1 3 45.1 24.7 14 3.9 i; L 2 3 65.6 24.7 14 3.3 i; D 5 87.8 70 9.2 2.8 i c
Quiet plan: bg p; p 11.7 4.9 44.7 25.3; p 57.9 4.9 30.8 25.3 m; p 11.7 31.7 24.7 28.3; p 37.9 31.7 24.7 28.3 d; p 64 31.7 24.7 28.3; M 4 61.6 92 11 i r; H 34.2 74.2 61.8 17.9 19.1 k U r
Brick facade: bg p; s 1.5 1 97 98 a frame a90; M 4 4.4 92 11 b c; p 9.9 17 37.2 28.4; p 51.9 26.1 38.8 26.4 m; p 21.2 48.4 35.6 19.3; H 14.4 69.3 71.3 16.1 15 a U c
Courtyard atrium: bg b; s 1.5 1 97 98 i frame a90; H 4 3.6 90.3 15.8 12.4 p; p 12.9 21 44.6 23.1; p 59 21 30.8 23.1 m; p 12.9 45.6 24.6 25.7; p 39 45.6 24.6 25.7 d; p 65.2 45.6 24.6 25.7; M 4 72.9 92 10.6 p; I 30 95 40 3.4 p r
Measured frame: bg p; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; M 4 4.9 63.1 10.6 i r; p 4 17.1 63.1 48.6; H 4 67.3 63.1 19.1 14 k r; L 0 70.1 8.7 26.9 14 3.3 b r; L 0 5 88 42 9 3 b; L 1 53 88 42 9 3 b r
`, `
Thin plan: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; s 1.5 1 97 98 b frame a90; K 6 4 88 3.4 2.3 b; H 6 8 88 16.4 10.7 b; p 0 26.4 94.6 13.5; p 5.4 41.3 94.6 13.5 m; p 0 56.3 94.6 13.5; J 6 72.3 88 20.7 2; Z
Quiet room: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; s 1.5 1 97 98 i frame a90; p 56.2 5 18.2 37; p 76.9 5 18.2 37; p 56.2 43.7 18.2 37; p 76.9 43.7 18.2 37; H 5 5 46.2 13.1 9.4 a; J 5 20.1 46.2 72.9 1; Z
Thin stair: bg p; s 77.1 10.8 19 66.6 i; p 71.1 5 19 65.2; H 5 5 57.8 12.7 9.9 a U; D 5 19.7 57.8 10 3 i; J 5 31.7 57.8 61.3 2; Z
Quiet section: bg p; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; s 60 62 40 28 i jali a45; p 76.2 5 18.8 47.1; s 64.6 5 9.6 47.1 b; p 64.6 53.6 30.4 27.3 d; H 5 5 54.6 23.1 9.7 k; K 5 30.1 54.6 10 2.6 i; J 5 42.1 54.6 50.9 2; Z
Raw frame: bg p; p 39.4 4 54.6 28.3; s 6 4 31.4 28.3 i; p 6 33.8 88 15.8; H 6 51.6 88 12.3 7.7 a; D 6 64.9 88 5.5 2.9 i; J 6 71.9 57 21.1 2; Q 68 71.9 26 21.1 5 k; Z
Courtyard facade: bg p; H 6 4 88 14.1 13.7 k; p 42.5 20.1 46.4 26.6; s 14 20.1 26.5 26.6 a; p 14 48.2 74.9 14.8; J 6 65.5 88 27.5 3; Z
Open yard: bg p; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; p 58.8 4 35.2 44.5; s 6 4 52.8 44.5 b; p 11 17.4 42.8 16.9 b; H 6 50.5 88 11.6 11.8 b c; J 6 63.1 88 29.9 3; Z
Glass frame: bg p; K 6 4 88 3.4 2.3 i c; H 6 8 88 17.7 11.1 i U c; p 44.3 27.7 49.5 21.5; s 14 27.7 28.3 21.5 b; p 14 50.7 79.8 11.7 d; J 6 64.9 88 28.1 3; Z
Quiet yard: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; p 5 5 7.1 34.8; p 13.3 10.8 7.1 34.8 m; p 21.6 16.6 7.1 34.8; p 30 22.4 7.1 34.8 m; p 38.3 28.2 7.1 34.8; H 50.4 5 44.6 16 9.1 i U; K 50.4 23 44.6 10 2.6 b; Q 5 66 40.4 14 4.9 b; J 50.4 35 44.6 58 1; Z
Open plan: bg p; s 60 62 40 28 a jali a45; s 69.4 9.5 25.1 52.1 i; p 63.4 5 25.1 50.9; H 5 5 49.1 13.2 11.3 b; J 5 20.2 49.1 72.8 1; Z
Glass column: bg p; H 6 4 88 14.9 10.2 a U c; p 0 20.9 49.4 20.3; p 50.6 20.9 49.4 20.3; p 0 42 49.4 20.3; s 50.6 42 49.4 20.3 b; J 6 64.8 88 28.2 2; Z
Concrete yard: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; s 0 62 40 28 a jali a45; H 6 4 88 11.1 11.5 a U; J 6 16.6 57 32.2 2; K 68 16.6 26 20 2.6 b; p 6 50.8 54.6 25.5; s 62.6 50.8 31.4 25.5 i; p 6 77.8 88 14.2
Quiet column: bg p; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; H 6 4 88 14.4 13.9 b; J 6 19.9 57 26.5 2; Q 68 19.9 26 20 4.4 k; s 8.8 51.9 70.4 36.6 a @-6; p 8.8 51.9 70.4 36.6 b @6
`);

  F("poetryq", "Poetry quarterly", "Modern", "Poetry quarterly: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#faf6ee","#24201c","#7a3b69","#5f7a61"],"head":"Cardo","body":"Lora","shelf":"modern"},
`
Evening weather: p 0 0 100 100; s 4 6 18 13 p moon; M 6 81.9 58.8 9.8 p bx=a; H 4 16.5 82.9 17.5 10.4 p bx=a U; L 0 62 60 32 12 4.1 w
Early vigil: p 0 0 100 100 m; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; M 6 77.2 59.6 10.9 k bx=p; H 26.7 37.6 69.3 15.1 11.5 w bx=i
Paper stanza: bg i; M 4 3.4 92 11.4 w; p 0 16.4 100 44.8 d; H 4 62.8 81.2 13.8 11.6 p U; D 5 78.2 70 18.8 2.8 w
Plain weather: p 0 0 100 100 d; s 68 4 30 21 i dotgrid a80; M 6 6.5 58 11.1 a bx=p; H 4 54.6 59.2 14.2 11.4 w bx=k; L 0 62 32.8 32 12 3.8 w
Early orchard: bg i; s 4 6 18 13 a moon; p 18.5 4.3 62.9 44.5 o; M 4 50.4 92 9.6 w r; H 27.9 61.6 68.1 19.6 17 w r
Plain thaw: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; s -2 80 22 15 a leaf; s 6 88 14 10 a leaf @60; p 7.8 4.8 78.4 42.4 f; M 4 48.8 92 11.7 b c; H 5.6 62.1 88.8 15.6 13.6 a U c; D 25 79.3 70 17.7 2.8 b
Unsaid vigil: p 0 0 100 100 m; s 80 8 22 15 b leaf; s 6 2 14 10 b leaf @60; M 6 4.8 54.4 11.3 a bx=p; H 4 53.3 63.5 21.8 11.6 p bx=i U; L 0 5 19.7 32 12 3.6 w
Plain refrain: p 0 0 100 100; s -2 8 22 15 a leaf; s 6 88 14 10 a leaf @60; M 6 6.1 63.2 12.6 i bx=p; H 6.1 58.8 87.8 18.2 9.2 w bx=a
Quiet refrain: p 0 0 100 100 d; s 4 14 18 13 i moon; M 6 79.8 53.2 12.7 i bx=p; H 4 28.2 71.6 14.9 9.8 p bx=b; L 0 5 60.8 32 12 3.5 w
Quiet thaw: p 0 0 100 100 m; s 68 72 30 21 a dotgrid a80; M 6 4.3 86.4 11 p bx=i; H 4 65 65.9 17.1 9.2 p bx=a U; L 0 62 22.1 32 12 4.1 w
Early refrain: bg i; H 10.9 4.6 78.3 12.6 14.2 b U c; M 4 18.8 92 9.3 b c; p 11.7 29.7 48.5 48.8; p 63.2 35.6 31.9 42.9; I 4 95 40 3.4 w
Unsaid orchard: bg p; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; H 19.7 5 76.3 15.6 14.2 k r; p 6.1 22.2 66.6 44.5 a; M 4 68.3 92 13.9 i r; L 0 5 83.8 42 13.2 3 i; L 1 53 83.8 42 13.2 3 i r
Wintering margin: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; s 80 80 22 15 b leaf; s 6 88 14 10 b leaf @60; H 4 3.4 59.1 21.3 18.1 b U; p 4 26.3 59.1 45.8 o; M 4 73.7 59.1 12.5 i; L 0 66.1 25.1 30.9 14 3.7 b r; L 1 66.1 45.4 30.9 14 3.3 b r; L 2 66.1 65.7 30.9 14 3.7 b r
`, `
Evening psalm: bg i; s 68 4 30 21 b dotgrid a80; p 0 0 70 37.3 a; H 6 39.3 88 10.7 8 p c; J 6 51 57 42 2; D 68 51 26 22 3 w; Z
Small margin: bg p; s 22.6 8.1 61.6 46.9 a; p 16.6 4 61.6 45.9; H 6 57 88 13.2 7.7 b; J 6 71.2 57 21.8 2; Q 68 71.2 26 21.8 3.7 k; Z
Early letter: bg p; s 65.2 9.6 18.9 53 a; p 71.2 5 18.9 51.8; H 5 5 58 22.8 9.1 k U; Q 5 29.8 58 10 4.8 k; J 5 41.8 58 51.2 2; Z
Small letter: bg i; s 18 3.6 70 41.5 p; p 12 0 70 40.6; H 6 47.1 88 12.1 8.6 b U; J 6 60.2 57 32.8 2; K 68 60.2 26 22 2.6 w; Z
Paper orchard: bg i; s 0 0 46.7 100 b circ; p 4.2 9 38.3 82 o; s -4 -3 54.7 106 b ring; H 51.7 5 43.3 22.9 11.6 p U; Q 51.7 29.9 43.3 10 4 p; J 51.7 41.9 43.3 51.1 1; Z
Paper thaw: bg i; p 0 0 40 41.3; s 40 0 60 41.3 a; p 45 16.5 50 15.7 b; H 6 43.3 88 11.7 11.3 p U; D 6 56 88 5.5 2.9 p; J 6 63 88 30 2; Z
Unsaid refrain: bg p; H 6 4 88 16 9.8 i; J 6 21.5 57 25.8 2; Q 68 21.5 26 20 4.5 b; s 6 49.3 43.4 20.9 a; p 50.6 49.3 43.4 20.9; p 6 71.1 43.4 20.9; p 50.6 71.1 43.4 20.9
Unsaid lamp: bg i; s 0 0 100 48.8 p; p 10 4.9 80 39 r; H 6 50.8 88 13.6 9.4 p U c; D 6 65.4 88 5.5 2.9 p c; J 6 72.4 88 20.6 3; Z
Distant field: bg p; s 80 80 22 15 i leaf; s 72 2 14 10 i leaf @60; p 40 0 60 34.5; s 0 0 40 34.5 b; p 5 13.8 30 13.1 b; H 6 36.5 88 11.1 11.5 b; D 6 48.6 88 5.5 2.9 i; J 6 55.6 57 37.4 2; Q 68 55.6 26 22 4.8 i; Z
Small stanza: bg p; s 2 72 30 21 i dotgrid a80; s 5 5 39.4 78.1 i circ; p 8.5 12 32.3 64 o; s 1 2 47.4 84.1 i ring; H 49.4 5 45.6 16.5 8 k U; Q 49.4 23.5 45.6 10 3.7 i; J 49.4 35.5 45.6 57.5 1; Z
Plain field: bg p; s 6 4 88 36.6 a; p 23.6 7.7 52.8 29.3; H 6 42.6 88 9.7 9.5 i; D 6 53.3 88 5.5 2.9 b; J 6 60.3 57 32.7 2; K 68 60.3 26 22 2.6 b; Z
Folded refrain: bg p; s 4 6 18 13 b moon; p 60 0 40 39.9; s 0 0 60 39.9 b; p 5 16 50 15.2 b; H 6 41.9 88 10.6 10.4 b U c; D 6 53.5 88 5.5 2.9 k c; J 6 60.5 88 32.5 2; Z
`);

  F("sciencej", "Science notebook", "Modern", "Science notebook: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f1f5f2","#0b1f2a","#2a9d8f","#e76f51"],"head":"Big Shoulders Display","body":"Source Serif 4","shelf":"modern"},
`
First lattice: p 0 0 100 100; s 60 0 40 28 a jali a45; M 6 81.8 51.1 10.7 b bx=i; H 16.9 33.1 79.1 21.4 10.1 i bx=p; L 0 5 58.3 32 12 3.3 w
Dense lattice: p 0 0 100 100; s -6 74 28 20 p hex a70; M 6 8.3 63.7 11.6 i bx=a; H 44.3 56.5 51.7 16.3 11.5 b bx=i U
Fluid method: p 0 0 100 100; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; M 6 75.3 69.6 12.9 b bx=i; H 4 38.1 75.8 18.9 14 k bx=p U; L 0 5 56.5 32 12 3.8 w
Deep sample: bg i; H 37.9 4.8 58.1 20.3 10.8 w r; M 4 26.7 92 12.3 w r; s 7.9 40.6 80.6 45.9 a; p 16 49.8 64.5 27.5 a; L 0 5 88.1 42 8.9 3 b; L 1 53 88.1 42 8.9 3 b r
Bright lattice: bg p; s -4.6 13.2 90 64 a ring; s 31.2 43.1 44 31 a ring; M 32.8 4.8 63.2 13.1 k c; s 39.1 22.9 50.6 36 b @-4; p 39.1 22.9 50.6 36 b @4; H 32.8 63.9 63.2 19.7 17.6 i c; L 0 3 10.4 26.8 14 4.1 i; I 30 95 40 3.4 i
Dense orbit: bg p; s 78 74 28 20 a hex a70; M 4 4.6 92 10.2 i r; H 27.8 16.4 68.2 21.6 14.1 i U r; s 24.4 39.6 55.9 39.5 b circ; p 29.4 43.2 45.8 32.4 o; K 5 95 60 3.6 2.4 i
Deep theory: p 0 0 100 100 m; s 78 74 28 20 p hex a70; M 6 8.4 57.6 10.5 k bx=b; H 4 66.8 47.8 16.2 12.2 i bx=a U
Living neuron: bg p; s 68 4 30 21 i dotgrid a80; p 7.1 4.6 20.5 34.2; p 28.8 9.5 20.5 34.2 m; p 50.4 14.4 20.5 34.2; p 72.1 19.2 20.5 34.2 m; M 4 55 92 10.4 i r; H 16.2 67 79.8 15.5 19.9 i r; I 56 95 40 3.4 i c
Living tide: p 0 0 100 100; s 60 62 40 28 a jali a45; M 6 5.7 81.7 12.9 w bx=i; H 4 54.8 79.8 15 12.4 p bx=k; L 0 62 29.3 32 12 3.1 w
Fluid sample: p 0 0 100 100 m; s -18.2 32.3 90 64 p ring; s 41.8 46.2 44 31 p ring; M 6 4.1 78.4 12 i bx=a; H 4 59.8 64.5 20.3 14.7 w bx=i; L 0 5 27.6 32 12 3.5 w
Dense trace: bg i; M 4 4.9 63.9 12.7 a; H 4 19.2 63.9 22.5 13.2 w U; p 30.6 43.3 37.3 40.9; p 4 43.3 24.6 19.7 m; p 4 64.5 24.6 19.7; L 0 70.9 16.2 26.1 14 3.3 p r; L 1 70.9 39.5 26.1 14 3.5 p r; L 2 70.9 62.7 26.1 14 4.1 p r; D 5 85.8 70 11.2 2.8 p c
Slow neuron: bg p; s 26.8 7 90 64 i ring; s 27.7 65.2 44 31 i ring; s -6 4 28 20 b hex a70; p 0 3.3 59 50.7; p 61 3.3 39 24.6 m; p 61 29.4 39 24.6; H 8.5 55.6 87.5 21.1 13.9 i U r; M 4 78.3 92 11.3 k r
`, `
Fluid theory: bg i; s 6 4 43.4 22 b; p 50.6 4 43.4 22; p 6 26.9 43.4 22; p 50.6 26.9 43.4 22; H 6 50.9 88 13.7 8.3 b c; J 6 65.6 88 27.4 3; Z
Dense neuron: bg i; s -6 74 28 20 b hex a70; s -0.6 19.5 90 64 p ring; s 30.1 43.3 44 31 p ring; p 5 5 20.2 25.6; p 17.1 32 20.2 25.6 m; p 5 59.1 20.2 25.6; H 42.3 5 52.7 19.1 10 p U; O 42.3 26.1 52.7 10 2.4 a; J 42.3 38.1 52.7 54.9 2; Z
Fluid cell: bg i; s -10.5 39.8 90 64 a ring; s 49.8 51.6 44 31 a ring; H 6 4 88 16 12.6 w U; J 6 21.5 57 34 2; O 68 21.5 26 20 2.4 b; p 37.4 57.5 48.8 34.5 o
Living orbit: bg i; s 55.3 5 39.7 80.3 k; p 62.3 6.6 25.7 24.6; p 62.3 32.8 25.7 24.6 m; p 62.3 59.1 25.7 24.6; H 5 5 45.3 14.5 8.7 b U; Q 5 21.5 45.3 10 3.7 a; J 5 33.5 45.3 59.5 1; Z
Bright theory: bg p; s 23.5 28.3 90 64 a ring; s 41.2 56.3 44 31 a ring; p 0 0 37.9 100 o; H 42.9 5 52.1 21.3 11.7 k U; O 42.9 28.3 52.1 10 2.4 k; J 42.9 40.3 52.1 52.7 2; Z
Micro signal: bg p; s 7.1 7.7 90 64 i ring; s 38.9 65.4 44 31 i ring; H 6 4 88 15.3 8.9 i c; J 6 20.8 57 24.6 2; Q 68 20.8 26 20 4.2 i; p 28.4 47.4 63.1 44.6 o
Orbital trace: bg p; s 10.8 20 90 64 i ring; s 25.8 52.8 44 31 i ring; H 6 4 88 15.6 15.6 k; p 6 21.6 73.3 7.1; p 11.5 30.1 73.3 7.1 m; p 6 38.6 73.3 7.1; J 6 48.2 88 44.8 2; Z
Strange cell: bg i; p 0 0 49.4 14.9; p 50.6 0 49.4 14.9; p 0 15.7 49.4 14.9; s 50.6 15.7 49.4 14.9 b; H 6 32.6 88 11.9 11.2 a U; D 6 45.5 88 5.5 2.9 w; J 6 52.5 57 40.5 2; D 68 52.5 26 22 3 w; Z
Deep lattice: bg p; s 53.6 5 41.4 60.9 i; p 57.7 17.2 33.1 36.5 r; H 5 5 43.6 20 10.4 i; D 5 27 43.6 10 3 k; Q 53.6 68.9 41.4 14 4 i; J 5 39 43.6 54 1; Z
Dense spectrum: bg i; s 54.3 0 45.7 100 p circ; p 58.4 9 37.5 82 o; s 50.3 -3 53.7 106 p ring; H 5 5 44.3 22.9 7.7 w U; K 5 29.9 44.3 10 2.6 a; J 5 41.9 44.3 51.1 1; Z
Hidden spectrum: bg i; s 9.2 10.7 90 64 b ring; s 47.3 45.6 44 31 b ring; p 53.2 5 41.8 67.2 o; H 5 5 43.2 16.1 7.1 b U; D 5 23.1 43.2 10 3 a; J 5 35.1 43.2 57.9 1; Z
Dense signal: bg p; s 15.7 4 68.6 48.5 a circ; p 21.9 8.4 56.2 39.8 o; H 6 54.5 88 8.7 12.5 i U; D 6 64.2 88 5.5 2.9 k; J 6 71.2 88 21.8 2; Z
Hidden orbit: bg p; s 4.7 14.2 90 64 i ring; s 50.1 55.3 44 31 i ring; p 18.3 4 63.4 53.4 r; s 6 37.1 21.1 16 i circ; H 6 59.4 88 10.2 8.1 k U; J 6 70.6 88 22.4 2; Z
`);

  F("minimal", "Bare pages", "Modern", "Bare pages: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fbfaf7","#111111","#d1495b","#9a9a9a"],"head":"Josefin Sans","body":"Manrope","shelf":"modern"},
`
Clear edge: bg p; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 8 84 9 7 b circ; M 4 3.4 62.2 11.9 k; H 4 16.9 62.2 11.1 18.3 i; p 4 29.6 36.1 28; p 41.6 29.6 24.6 28 m; p 4 59.1 19.7 31.3; p 25.2 59.1 19.7 31.3 d; p 46.5 59.1 19.7 31.3; s 67.7 0 32.3 100 i; L 0 69.2 21.6 27.8 14 3.6 b; L 1 69.2 53.8 27.8 14 3.6 b
Clear point: p 0 0 100 100; s 8 8 9 7 i circ; M 6 76.4 50.5 9.9 a bx=p; H 4 17.1 70.4 16.5 13.1 k bx=b U
Even edge: p 0 0 100 100 m; s 86 6 7 5 i; M 6 9.1 56.8 12.2 p bx=a; H 16.2 62.8 67.7 19.7 13.9 k bx=b
Pale space: p 0 0 100 100; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; M 6 77.1 66 9.1 i bx=b; H 25.7 13.8 48.7 21.1 13.7 i bx=a; L 0 5 59.3 32 12 3.6 w
Single field: p 0 0 100 100 d; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; M 6 78.9 84.4 12.1 a bx=i; H 27.9 20.1 68.1 21.1 13.7 k bx=p U
Single margin: bg p; s 86 6 7 5 a; s 82 84 9 7 a circ; s 32.7 4.3 63.3 41.4 k; p 39.7 5.9 49.3 11.7; p 39.7 19.2 49.3 11.7 m; p 39.7 32.4 49.3 11.7; H 32.7 47.3 63.3 22.5 14.3 i r; M 32.7 71.4 63.3 10.7 a r; s 0 0 31.2 100 a; L 0 3 17.3 26.7 14 3.4 p; L 1 3 51.7 26.7 14 4 p; I 30 95 40 3.4 k c
Pale point: bg p; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; H 4 3.8 60.8 21.4 11.5 a; s 5.3 30.1 42.6 38.2 a; p 11.3 26.8 42.6 37.4; M 4 69.9 60.8 12.9 a; L 0 67.8 9.4 29.2 14 4.1 k r; D 5 84.4 70 12.6 2.8 k
Calm margin: p 0 0 100 100; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 6 80.5 74.5 11.2 k bx=b; H 4 24.7 65.6 18.8 9.8 w bx=i; L 0 62 54.7 32 12 4 w
Level note: bg p; s 6 90 7 5 a; s 0 3.5 100 45.6 b; p 10 8.1 80 36.5 m; H 15.3 50.7 69.4 22.1 14.2 k U c; M 4 74.4 92 11.5 i c; D 25 87.5 70 9.5 2.8 k c
Bare edge: bg p; s 86 6 7 5 a; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; H 4 3.8 61.1 21.6 17 k; s 5.3 30.8 42.8 43.5 a; p 11.3 27 42.8 42.6; M 4 75.9 61.1 12.7 k; s 66.6 0 33.4 100 i; L 0 68.1 29.8 28.9 14 3.9 b; L 1 68.1 57.9 28.9 14 3.6 b
Still sheet: p 0 0 100 100; s 8 8 9 7 p circ; M 6 76.1 87.9 10.9 i bx=b; H 4 28 68.4 15.1 15 i bx=a; L 0 5 58.6 32 12 3.3 w
Still point: bg p; s 6 90 7 5 i; M 31.2 3.7 64.8 12.2 i r; p 31.2 17.5 64.8 57.3 d; H 31.2 76.4 64.8 12.6 16.6 i U r; s 0 0 29.7 100 b; L 0 3 20.8 25.2 14 4.2 i; L 1 3 53.4 25.2 14 4.4 i
Few note: bg p; s 82 84 9 7 i circ; M 4 4.8 63.9 10.4 a c; p 12.9 16.8 46 43.1 r; s 4 43.5 15.3 12.9 a circ; H 4 61.5 63.9 13.9 18.7 i U c; s 69.4 0 30.6 100 a; L 0 70.9 15.7 26.1 14 3.5 w; L 1 70.9 50.8 26.1 14 3.9 w; K 5 95 60 3.6 2.4 k
`, `
Few space: bg p; H 6 4 88 11.9 9.3 i U; J 6 17.4 57 32.8 2; Q 68 17.4 26 20 4 k; s 0 52.2 88 39.8 i; p 17.6 56.2 52.8 31.8 m
Plain note: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; H 6 4 88 16 11.1 i; J 6 21.5 88 36.4 3; s 21.3 59.9 45.4 32.1 i circ; p 25.4 62.8 37.2 26.3 o; s 17.3 56.9 53.4 38.1 i ring
Calm edge: bg p; s 86 6 7 5 a; p 0 0 48.8 25.8; s 51.3 0 48.8 25.8 b; p 0 27.5 48.8 25.8; p 51.3 27.5 48.8 25.8; H 6 55.3 88 9 9.5 a c; J 6 65.3 57 27.7 2; Q 68 65.3 26 22 4.6 a; Z
Plain rest: bg p; s 82 8 9 7 a circ; s 0 0 100 40 i; p 10 4 80 32 m; H 6 42 88 9.6 9.3 k; D 6 52.6 88 5.5 2.9 i; J 6 59.6 57 33.4 2; K 68 59.6 26 22 2.6 i; Z
Even pause: bg p; s 6 90 7 5 a; p 6 4 44 39.4; s 50 4 44 39.4 a; p 55 7.9 34 15 b; H 6 45.4 88 9.2 11.9 k c; D 6 55.6 88 5.5 2.9 k c; J 6 62.6 88 30.4 2; Z
Clear space: bg p; p 14 0 72 38.9 r; s 0 24.1 24 11.7 a circ; H 6 40.9 88 8.5 7.7 k c; D 6 50.4 88 5.5 2.9 k c; J 6 57.4 57 35.6 2; Q 68 57.4 26 22 4.5 k; Z
Level edge: bg p; s 82 84 9 7 a circ; s 6 4 88 40.6 a; p 23.6 12.1 52.8 24.4; H 6 46.6 88 9 11.3 i; D 6 56.6 88 5.5 2.9 i; J 6 63.6 57 29.4 2; Q 68 63.6 26 22 4.7 a; Z
Soft edge: bg p; s 0 0 100 31.5 a; p 20 6.3 60 18.9 r; H 6 33.5 88 11.1 10.1 a U c; D 6 45.6 88 5.5 2.9 i c; J 6 52.6 57 40.4 2; Q 68 52.6 26 22 4.2 i; Z
Clear field: bg p; s 6 6 7 5 i; s 0 0 100 46.9 b; p 20 4.7 60 37.5; H 6 48.9 88 8.1 11.5 k U; D 6 58 88 5.5 2.9 k; J 6 65 57 28 2; K 68 65 26 22 2.6 k; Z
Still room: bg p; s 28.5 0 43 30.4 a circ; p 32.4 2.7 35.3 24.9 o; s 24.5 -3 51 36.4 a ring; H 6 32.4 88 11.3 7.2 a U; J 6 44.7 57 48.3 2; D 68 44.7 26 22 3 k; Z
Level rest: bg p; p 6 4 43.3 53; p 50.8 10.4 43.3 46.6 m; H 6 59 88 13.1 10.7 i; J 6 73.1 57 19.9 2; Q 68 73.1 26 19.9 4.5 a; Z
Soft point: bg p; p 0 0 48.8 23.3; p 51.3 0 48.8 23.3; p 0 25 48.8 23.3; s 51.3 25 48.8 23.3 b; H 6 50.3 88 13 12.1 a U; D 6 64.3 88 5.5 2.9 i; J 6 71.3 88 21.7 3; Z
`);

  F("brutal", "Brutalist", "Modern", "Brutalist: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#eaeaea","#0a0a0a","#ff2a00","#ccff00"],"head":"Archivo Black","body":"Space Mono","shelf":"modern"},
`
Brute module: bg a; s 0 0 100 3 b; s 4.4 4.3 89.8 42 k; p 11.4 5.9 75.8 18.6; p 11.4 26.1 75.8 18.6 m; M 4 47.9 92 9.8 i c; H 13.2 59.3 73.6 18.5 14.4 i U c; I 4 95 40 3.4 k c
Blunt module: bg a; s 0 0 100 3 i; M 4 4.8 92 10.9 w; s -2.1 37.3 97.9 17.1 b @-12; p 17.4 20.7 59 50.2 b; H 4 75.9 90.2 11.5 14.8 i; I 4 95 40 3.4 i c
Hard mass: bg a; s 0 97 100 3 b; s 0 0 100 9 i checker a90; p 0 4.8 49.4 22.3; p 50.6 4.8 49.4 22.3; p 0 28 49.4 22.3; p 50.6 28 49.4 22.3; M 4 51.9 92 12.8 k; H 4 66.3 80.7 15 16.1 w
Wrong cut: bg b; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; s -10 46.9 120 11.7 i @9; M 4 4.3 92 10.1 k r; H 5.4 16 90.6 18.7 19 i U r; p 0 36.3 48.8 20.7; p 51.3 36.3 48.8 20.7; p 0 58.7 48.8 20.7; s 51.3 58.7 48.8 20.7 i
Wrong order: bg b; s 0 0 100 3 a; s 0 91 100 9 a checker a90; M 4 4.5 64.6 12.7 i c; H 4 18.8 64.6 18.6 18.3 i c; p 4 39 40.1 23.8; s 46.1 39 22.5 23.8 a; p 4 64.3 64.6 13.1; L 0 71.6 16.2 25.4 14 4.3 k r
Raw cut: p 0 0 100 100; s 74 66 26 24 i bars; M 6 78.2 68.5 11.1 i bx=b; H 21.2 32.4 74.8 19.7 9.2 i bx=b; L 0 5 61 32 12 3.9 w
Blunt notice: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; s -10 37.8 120 5.2 i @9; M 4 5 92 10.9 i c; p 0 17.5 48.8 23.5; s 51.3 17.5 48.8 23.5 a; p 0 42.7 48.8 23.5; p 51.3 42.7 48.8 23.5; H 20.8 67.8 58.5 13 18.8 k U c; I 30 95 40 3.4 i r
Harsh notice: bg b; M 34.9 5 61.1 13 i c; p 58.1 19.6 37.9 22.6; s 34.9 19.6 21.2 22.6 a; p 34.9 43.7 61.1 12.4; H 34.9 57.7 61.1 23 17.3 k U c; L 0 3 29.1 28.9 14 3.2 i; K 5 95 60 3.6 2.4 i
Brute cut: p 0 0 100 100 d; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; M 6 4.7 72.2 10.7 i bx=p; H 4 58.6 86.1 18.4 9.8 b bx=k
Raw notice: bg b; s 74 4 26 24 i bars; p 7.9 5 83.7 61.1 o; M 4 67.7 92 9.2 i r; H 26.9 78.5 69.1 11.9 13.2 k r
Wrong wall: p 0 0 100 100 m; s 0 66 26 24 i bars; M 6 9.1 58.8 9.1 i bx=b; H 12.3 70.2 75.4 21.1 13.2 k bx=b U; L 0 5 29.8 32 12 3.2 w
Raw wall: bg p; s 0 97 100 3 a; H 10.2 3.9 79.6 11.6 11.7 k U c; M 4 17.1 92 13.8 i c; s 2.3 48 92.3 13.3 i @-18; p 21 35.2 54.9 39.1 b @5
`, `
Flat grid: bg p; p 6 23.4 16.6 29; p 23.8 18.5 16.6 29 m; p 41.7 13.7 16.6 29; p 59.5 8.8 16.6 29 m; p 77.4 4 16.6 29; H 6 54.4 88 8.7 12.2 k U; J 6 64.1 88 28.9 2; Z
Wrong notice: bg p; p 19.1 5 22.9 51.3; s 5 5 12.1 51.3 a; p 5 57.8 37 30 d; H 47 5 48 16.4 9.8 i; K 47 23.4 48 10 2.6 k; J 47 35.4 48 57.6 1; Z
Block error: bg p; s 0 0 100 3 i; s 59.7 5 35.3 77.8 k; p 66.7 6.6 21.3 23.8; p 66.7 32 21.3 23.8 m; p 66.7 57.4 21.3 23.8; H 5 5 49.7 20.4 10.2 i; J 5 27.4 49.7 65.6 1; Z
Loud signal: bg p; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 6 16.5 21.1 29.1; p 28.3 12.3 21.1 29.1 m; p 50.6 8.2 21.1 29.1; p 72.9 4 21.1 29.1 m; H 6 47.6 88 9.6 7.7 k U; J 6 58.2 57 34.8 2; Q 68 58.2 26 22 5 i; Z
Harsh wall: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; p 6 4 42.8 19.3; p 51.3 4 42.8 19.3; s 6 25.1 42.8 19.3 a; p 51.3 25.1 42.8 19.3; H 6 46.4 88 10.2 7.6 i U; D 6 57.6 88 5.5 2.9 i; J 6 64.6 88 28.4 2; Z
Block slab: bg p; H 6 4 88 16 11.6 k U c; J 6 21.5 57 22.9 2; Q 68 21.5 26 20 4.6 k; p 6 46.4 43.4 22.4; p 50.6 46.4 43.4 22.4; p 6 69.6 43.4 22.4; s 50.6 69.6 43.4 22.4 i
Loud mass: bg p; p 54.2 5 19.8 36.4; p 75.2 5 19.8 36.4; p 54.2 42.2 19.8 36.4; s 75.2 42.2 19.8 36.4 a; H 5 5 44.2 14.3 9.2 k U; J 5 21.3 44.2 71.7 1; Z
Harsh order: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; p 23.1 4 45.3 32 o; H 6 38 88 8.5 12.3 i c; J 6 47.5 57 45.5 2; O 68 47.5 26 22 2.4 i; Z
Hard grid: bg p; p 39.4 4 54.6 22.3; s 6 4 31.4 22.3 i; p 6 27.8 88 12.2 d; H 6 42 88 9.2 8.6 k; D 6 52.2 88 5.5 2.9 i; J 6 59.2 57 33.8 2; Q 68 59.2 26 22 4.3 i; Z
Block notice: bg p; s 74 4 26 24 a bars; p 6 4 43.4 25.1; p 50.6 4 43.4 25.1; p 6 29.9 43.4 25.1; s 50.6 29.9 43.4 25.1 i; H 6 57 88 10.5 9.2 i; D 6 68.5 88 5.5 2.9 i; J 6 75.5 88 17.5 2; Z
Zero module: bg p; K 6 4 88 3.4 2.3 k; H 6 8 88 17.7 14 k U; p 0 27.7 49.4 17.9; p 50.6 27.7 49.4 17.9; p 0 46.4 49.4 17.9; s 50.6 46.4 49.4 17.9 a; J 6 66.8 88 26.2 3; Z
Hard index: bg p; p 6 20.9 16.6 25.4; p 23.8 16.7 16.6 25.4 m; p 41.7 12.5 16.6 25.4; p 59.5 8.2 16.6 25.4 m; p 77.4 4 16.6 25.4; H 6 48.3 88 9.2 11.5 i; D 6 58.5 88 5.5 2.9 i; J 6 65.5 57 27.5 2; K 68 65.5 26 22 2.6 i; Z
Hard order: bg p; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; K 6 4 88 3.4 2.3 i; H 6 8 88 11.8 16.8 k; p 38 21.8 62 21.1; s 0 21.8 36 21.1 a; p 0 44.4 100 11.4 d; J 6 58.3 88 34.7 2; Z
`);

  F("seventies", "Seventies warmth", "Modern", "Seventies warmth: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f6e7cb","#3b1f0f","#d9631e","#7a8b2a"],"head":"Shrikhand","body":"Lora","shelf":"modern"},
`
Sunset glow: bg a; s 36.7 4.6 59.3 52 k; p 43.7 6.2 45.3 15.2; p 43.7 23 45.3 15.2 m; p 43.7 39.8 45.3 15.2; H 36.7 58.2 59.3 17.9 15.2 k r; M 36.7 77.7 59.3 12 w r; s 0 0 35.2 100 p; L 0 3 8.4 30.7 14 3.8 k
Warm revue: p 0 0 100 100; s 0 86 100 14 p wave a85; M 6 78.3 77.5 12.9 i bx=a; H 4 33.2 49.4 19.6 14 p bx=i U; L 0 62 60.3 32 12 4.1 w
Hazy porch: bg a; s 0 0 100 14 i wave a85; p 4 4 43.8 53.9 a; H 4 59.5 62.5 11 11.7 i U c; M 4 72.1 62.5 12.7 w c; L 0 69.5 19 27.5 14 3.3 k r; L 0 5 86.4 42 10.6 3 k; L 1 53 86.4 42 10.6 3 k r
Sunset ride: bg b; s -14.5 15.8 90 64 i ring; s 40.2 66 44 31 i ring; M 4 3.3 92 9.5 w; H 4 14.4 85 19.5 9.4 w; p 0 35.5 46 24.9; p 52 43.5 48 23.1 m; p 14 63.1 44 16.9; D 25 81.6 70 15.4 2.8 k c
Groovy hour: bg b; s -4.2 26.4 90 64 p ring; s 32.2 56.1 44 31 p ring; M 4 4.4 60.9 10.3 w c; H 4 16.3 60.9 21.7 18.1 k U c; p 4 39.6 60.9 44; L 0 67.9 28.6 29.1 14 4.1 k r; L 1 67.9 57.3 29.1 14 3.5 k r; K 5 95 60 3.6 2.4 k
Lazy current: p 0 0 100 100; s -10 83.2 40 28 i circ; M 6 78.1 76 12.6 i bx=a; H 23 29 73 19.3 9.5 p bx=k U; L 0 62 58.2 32 12 4 w
Mellow revue: bg a; s 0 76 100 24 p sunrise a70; M 4 4.2 61.3 9.1 w r; H 4 14.9 61.3 17.5 10.3 i U r; p 4 34 11.3 57.8; p 16.5 34 11.3 57.8 m; p 29 34 11.3 57.8; p 41.5 34 11.3 57.8 m; p 54 34 11.3 57.8; s 66.8 0 33.2 100 p; L 0 68.3 29.7 28.7 14 4 i; L 1 68.3 57.9 28.7 14 3.2 i
Lazy drive: bg a; s -13.5 4.7 90 64 p ring; s 44.7 54.1 44 31 p ring; M 34.7 4.4 61.3 12.9 i r; H 34.7 18.9 61.3 19.1 14.7 i r; p 43.3 39.6 44.1 42.7 r; s 34.7 66.1 14.7 12.8 p circ; L 0 3 16.9 28.7 14 4 k; L 1 3 51.5 28.7 14 4.3 k; L 0 5 83.9 42 13.1 3 k; L 1 53 83.9 42 13.1 3 k r
Avocado bloom: bg b; s 23.4 1 90 64 p ring; s 54.3 41.9 44 31 p ring; M 4 3.6 92 12.9 w r; p 12.8 18.1 36.6 25.8; p 54.2 26.4 38.2 23.9 m; p 23.9 46.6 35 17.5; H 34.1 65.7 61.9 17.8 14.2 w r; I 4 95 40 3.4 k
Sunny hour: p 0 0 100 100 m; s 0 0 100 5 p scallop @180; s 0 95 100 5 p scallop; M 6 81.3 74.4 9.1 k bx=b; H 17.2 34.5 65.7 15.9 13.3 p bx=i U; L 0 62 55.2 32 12 3.7 w
Mellow porch: bg p; s 4.4 32.3 90 64 i ring; s 56.9 68.3 44 31 i ring; H 16 3.7 68 20.7 15.8 k U c; M 4 26 92 12.9 i c; p 9.8 40.5 37.4 25.3; p 52.1 48.6 39 23.5 m; p 21.2 68.5 35.8 17.2
Avocado jam: p 0 0 100 100 m; s -10 80.3 40 28 i circ; M 6 74.1 51.2 13 k bx=b; H 16.3 20.7 67.5 15.1 10.8 i bx=p
Groovy jam: p 0 0 100 100; s 0 0 100 5 a scallop @180; s 0 95 100 5 a scallop; M 6 78 53.8 12.3 a bx=i; H 4 23.8 89.6 18.9 14.1 a bx=i
`, `
Sunset current: bg p; s 12.4 17.3 90 64 b ring; s 58.2 40.6 44 31 b ring; K 6 4 88 3.4 2.3 k; H 6 8 88 15.1 13.8 i; p 14 25.1 36.5 18.8; p 55.3 31.1 38.1 17.5 m; p 25.1 45.9 34.9 12.8; J 6 61.2 88 31.8 3; Z
Hazy swing: bg p; s 3.6 19.7 90 64 a ring; s 50.7 48.9 44 31 a ring; H 6 4 88 16 13.7 i c; J 6 21.5 88 31.2 2; s 0 54.7 88 37.3 k; p 7 56.3 74 10.3; p 7 68.2 74 10.3 m; p 7 80.1 74 10.3
Golden drive: bg p; s -7.1 5.1 90 64 i ring; s 43.7 60.3 44 31 i ring; K 6 4 88 3.4 2.3 i; H 6 8 88 15.1 13 k U; p 23.7 25.1 49.8 43.6 r; s 14 52.1 16.6 13.1 b circ; J 6 71.2 88 21.8 2; Z
Hazy revue: bg p; s 16.8 10.5 90 64 i ring; s 20.6 50.7 44 31 i ring; H 6 4 88 16 13.2 i c; J 6 21.5 88 28.6 3; p 15.8 52.1 56.4 39.9 o
Avocado current: bg p; s -10 0.8 90 64 a ring; s 46.7 59.2 44 31 a ring; H 6 4 88 13 10.4 k U; J 6 18.5 88 28.4 2; p 6 48.9 40.5 24.1; p 51.8 56.7 42.2 22.4 m; p 18.3 75.6 38.7 16.4
Rust weekend: bg p; s 0 76 100 24 a sunrise a70; H 6 4 88 11.7 11.8 k; J 6 17.2 57 29.2 2; Q 68 17.2 26 20 4.5 i; p 6 49.3 47.5 19.6 b @-7; p 44.7 58 47.5 19.6 b @6; p 14.8 71.1 47.5 19.6 b @-3
Amber glow: bg p; s 2.1 13.6 90 64 a ring; s 45.2 56.6 44 31 a ring; H 6 4 88 11.7 12.1 i U; J 6 17.2 88 30 3; p 24.7 49.2 60.5 42.8 o
Lazy jam: bg p; s 6.3 37.7 90 64 b ring; s 49.4 50.1 44 31 b ring; p 0 0 32.8 100 o; H 37.8 5 57.2 15.9 7.4 i; J 37.8 22.9 57.2 70.1 2; Z
Golden jam: bg p; s -2.9 24.3 90 64 i ring; s 29.3 52.7 44 31 i ring; p 22.9 5 17.9 71.3; s 5 5 17.9 71.3 a; p 10 12.1 7.9 27.1 b; H 45.7 5 49.3 13.2 8.4 k U; J 45.7 20.2 49.3 72.8 1; Z
Golden hour: bg p; s 0 0 100 14 b wave a85; s 19 7.4 90 64 b ring; s 53 61.4 44 31 b ring; p 14 0 72 50 r; s 0 31 24 15 b circ; H 6 52 88 9.7 12.6 i U; J 6 62.7 57 30.3 2; Q 68 62.7 26 22 3.6 k; Z
Amber hour: bg p; s 19.5 9.7 90 64 b ring; s 39.2 66.4 44 31 b ring; s 70 -1.4 40 28 a circ; p 10 0 49.8 35.2 o; H 6 37.2 88 9.1 8 i U c; D 6 47.3 88 5.5 2.9 i c; J 6 54.3 88 38.7 2; Z
Rust ride: bg p; s -9.2 38.4 90 64 i ring; s 43.7 58.4 44 31 i ring; p 66 5 29 85.2; H 5 5 56 17.4 9.4 k; O 5 24.4 56 10 2.4 i; J 5 36.4 56 56.6 2; Z
`);

  F("memphis", "Memphis play", "Modern", "Memphis play: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fff8f0","#1b1b3a","#ff6b9d","#00c2d1"],"head":"Quicksand","body":"Work Sans","shelf":"modern"},
`
Zany mixer: bg p; s 2 72 30 21 i dotgrid a80; H 34.2 4.5 61.8 11.8 18.3 k U c; M 34.2 17.9 61.8 10.5 k c; p 36.2 31.5 57.8 57 b; L 0 3 11.8 28.2 14 4 k
Bouncy parade: bg p; s 0 86 100 14 a wave a85; M 4 4.8 92 13.1 i r; p 10.3 19.5 41.5 19.9; p 54.3 19.5 41.5 19.9; p 10.3 41.1 41.5 19.9; p 54.3 41.1 41.5 19.9; H 9.5 62.6 86.5 15.8 10.2 i U r
Lucky fair: bg b; s -8 78 40 22 p tri; s 0 86 100 14 p wave a85; M 4 3.6 63.2 12.3 k r; H 4 17.5 63.2 19.4 14.4 i U r; p 4 38.5 59.6 14.6; p 7.6 54.5 59.6 14.6 m; p 4 70.6 59.6 14.6; s 68.7 0 31.3 100 p; L 0 70.2 9.2 26.8 14 4.3 i; L 1 70.2 47.6 26.8 14 3.7 i
Pop treat: p 0 0 100 100 d; s 0 86 100 14 i wave a85; M 6 7.8 84.2 11.5 k bx=b; H 5.3 61.6 89.5 21.3 10.3 k bx=a
Pop riot: bg p; s 68 4 30 21 i dotgrid a80; p 25.1 3.8 59.5 42.1 o; H 9.4 47.5 86.6 13.3 19.1 k r; M 4 62.4 92 13.7 i r; D 5 77.7 70 19.3 2.8 i c
Bouncy party: p 0 0 100 100 m; s 2 4 30 21 b dotgrid a80; M 6 80.2 86.9 11 b bx=i; H 4 39 71.1 18.2 12.9 i bx=b U; L 0 5 57 32 12 4 w
Jelly treat: bg p; H 4 4 72 18.2 13.2 i; M 4 23.8 92 13.7 i; s 9.2 43.1 56.8 45.7 a; p 15.2 39.1 56.8 44.7; K 5 95 60 3.6 2.4 i
Wiggly splash: bg p; s 2 4 30 21 a dotgrid a80; p 4 3.3 61.2 47.2 o; H 4 52.1 61.2 14.9 12.2 i; M 4 68.6 61.2 10.7 i; L 0 68.2 21 28.8 14 3.5 k r; L 1 68.2 53.5 28.8 14 4 k r; D 5 80.9 70 16.1 2.8 k c
Loopy mixer: bg b; s 5.8 8.2 45.8 52.5 i; p 11.8 3.6 45.8 51.4; H 4 62.3 65.4 17.4 15.7 i U c; M 4 81.3 65.4 10.6 k c; L 0 72.4 14.8 24.6 14 3.7 k r; L 1 72.4 38.5 24.6 14 4.2 k r; L 2 72.4 62.3 24.6 14 3.8 k r
Bright club: bg p; p 0 4.3 54 23.3 b @-7; p 44 14.7 54 23.3 b @6; p 10 30.2 54 23.3 b @-3; M 4 56.7 92 11.4 i c; H 6.7 69.7 86.6 19.1 15.6 i c; K 5 95 60 3.6 2.4 k
Lucky party: p 0 0 100 100 d; s 68 0 40 22 b tri; M 6 8.7 70.3 12.2 k bx=p; H 46.6 54.6 49.4 15.2 11.9 a bx=i
Bright fair: bg b; s 0 0 100 14 p wave a85; s 2 4 30 21 i dotgrid a80; s 23.8 7 58.4 41.1 i; p 17.8 3.4 58.4 40.2; H 11.7 49.7 76.6 16.2 10.3 i c; M 4 67.5 92 10.6 i c; D 5 79.7 70 17.3 2.8 i c
`, `
Pop splash: bg p; s 53.8 0 46.2 100 a; p 63 10 27.7 80 a; H 5 5 43.8 18.6 8.2 i; K 5 25.6 43.8 10 2.6 i; J 5 37.6 43.8 55.4 1; Z
Pop party: bg p; s 0 0 100 14 i wave a85; p 0 0 46 23.6; p 52 7.6 48 21.9 m; p 14 26.2 44 16; H 6 44.2 88 8.7 10.4 k; J 6 53.9 57 39.1 2; O 68 53.9 26 22 2.4 i; Z
Bright doodle: bg p; s 0 1 100 11 b zigzag; p 19.4 4 65.6 46.4 o; H 6 52.4 88 10.5 10.9 k; D 6 63.9 88 5.5 2.9 k; J 6 70.9 57 22.1 2; Q 68 70.9 26 22 3.7 k; Z
Pop toybox: bg p; s 68 72 30 21 b dotgrid a80; s 0 86 100 14 a wave a85; H 6 4 88 9 10.2 i c; J 6 14.5 88 31 3; s 4.6 51.1 61.6 40.9 i; p 10.6 47.5 61.6 40.1
Bubble shape: bg p; s 2 4 30 21 i dotgrid a80; s 0 1 100 11 i zigzag; s 6 4 88 40.4 i; p 23.6 12.1 52.8 24.2 r; H 6 46.4 88 12.6 8.5 k c; D 6 60 88 5.5 2.9 i c; J 6 67 57 26 2; O 68 67 26 22 2.4 i; Z
Wiggly riot: bg p; s 14.7 9.2 21.6 48.6 i; p 8.7 5 21.6 47.5; H 40.9 5 54.1 13 10.1 k; O 40.9 20 54.1 10 2.4 k; Q 5 60.8 30.9 14 3.7 i; J 40.9 32 54.1 61 2; Z
Wiggly toybox: bg p; s 22.6 0 54.9 38.8 a circ; p 27.5 3.5 45 31.8 o; s 18.6 -3 62.9 44.8 a ring; H 6 40.8 88 10 7.3 i U; D 6 51.8 88 5.5 2.9 k; J 6 58.8 57 34.2 2; Q 68 58.8 26 22 4.6 i; Z
Bouncy squiggle: bg p; p 5 5 27 63.8 o; H 37 5 58 16.3 7 k U; Q 37 23.3 58 10 4 i; J 37 35.3 58 57.7 2; Z
Candy fair: bg p; s 68 0 40 22 a tri; s 0 1 100 11 b zigzag; s 6 4.2 70 47.9 i; p 12 0 70 46.9; H 6 54.1 88 11.7 8.9 k; D 6 66.8 88 5.5 2.9 k; J 6 73.8 57 19.2 2; Q 68 73.8 26 19.2 4.6 i; Z
Bright splash: bg p; s 68 0 40 22 b tri; s 26.6 0 46.8 33.1 b circ; p 30.8 3 38.4 27.1 o; H 6 35.1 88 11.7 12.1 i; D 6 47.8 88 5.5 2.9 k; J 6 54.8 88 38.2 2; Z
Fizzy toybox: bg p; p 53 5 19.3 36.7; p 74.8 16.8 20.2 34.1 m; p 58.9 45.6 18.5 24.9; H 5 5 43 20.8 10.7 k; Q 5 27.8 43 10 5 k; J 5 39.8 43 53.2 1; Z
Bouncy riot: bg p; p 0 0 48.8 15.3; s 51.3 0 48.8 15.3 i; p 0 17 48.8 15.3; p 51.3 17 48.8 15.3; H 6 34.3 88 13.7 11.3 i; D 6 49 88 5.5 2.9 i; J 6 56 57 37 2; D 68 56 26 22 3 i; Z
Pop squiggle: bg p; s -10 -2.1 40 28 a circ; s 2 4 30 21 i dotgrid a80; p 0 0.9 54 20.3 b @-7; p 44 9.9 54 20.3 b @6; p 10 23.5 54 20.3 b @-3; H 6 47.2 88 10.4 11.5 k c; D 6 58.6 88 5.5 2.9 k c; J 6 65.6 57 27.4 2; Q 68 65.6 26 22 5 k; Z
`);

  F("punk", "Photocopy zine", "Modern", "Photocopy zine: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f2f0e9","#0c0c0c","#ff3b30","#ffe600"],"head":"Permanent Marker","body":"Special Elite","shelf":"modern"},
`
Riot swap: p 0 0 100 100 m; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; M 6 8 76.2 10.2 i bx=a; H 44.5 57.2 51.5 17.5 14.6 a bx=k U
Spare gig: bg a; s 0 0 2.4 100 b; s 3.6 0 1.2 100 b; s -3 60.5 106 32.4 i torn; M 4 4.1 92 9.8 i r; H 15.4 15.5 80.6 15.2 11.3 i U r; s 6.6 32.3 86.5 46.4 p; p 15.3 36.9 69.2 37.1 r; K 5 95 60 3.6 2.4 k
Feral crew: p 0 0 100 100; s 74 38.4 24 17 i burst a92; M 6 8.1 54.9 12.3 i bx=a; H 25 73.6 50.1 19.5 12.2 k bx=a U; L 0 62 24.6 32 12 3.4 w
Cheap gig: bg i; s 74 51.9 24 17 p burst a92; H 35.4 4.4 60.6 17.7 16.1 b; M 35.4 23.7 60.6 12.7 b; s 41.5 41.7 48.5 38.8 p @4; p 41.5 41.7 48.5 38.8 b @-4; L 0 3 27.2 29.4 14 3.8 b; L 1 3 46.8 29.4 14 3.5 b; L 2 3 66.4 29.4 14 4 b; D 5 85.8 70 11.2 2.8 b
Cheap swap: p 0 0 100 100 d; s -10 59 120 9.1 i @16; M 6 5.1 57.7 12.8 i bx=p; H 4 57.8 53 17.5 10.6 a bx=k; L 0 62 29.6 32 12 3.3 w
Loud issue: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; s -8 24.2 116 16.7 i @12; p 14 8 72 48.9 b @-5; M 4 61.9 92 11.5 i r; H 4.2 75 91.8 11.5 16.3 i U r; I 56 95 40 3.4 i r
Stapled swap: p 0 0 100 100; s -10 31.6 120 9.2 b @16; M 6 5.2 62.3 12.7 w bx=i; H 5.8 54.1 88.5 14.6 10.3 i bx=a U
Torn basement: p 0 0 100 100 d; s -3 64.9 106 32.1 b torn; M 6 5 64.8 10.4 i bx=a; H 4 56.7 87.5 18.2 13.6 b bx=k U; L 0 5 31.3 32 12 4 w
Feral issue: bg p; s -10 41.4 120 5.1 i @-16; H 4 4.6 82.5 12.8 11.9 i; s -8 35.2 116 13.9 a @18; p 14 21.8 72 40.7 b; M 4 66.8 92 9.5 k; L 0 5 77.9 42 19.1 3 i; L 1 53 77.9 42 19.1 3 i r
Feral basement: p 0 0 100 100 d; s -3 62 106 39.9 i torn; M 6 6.3 81.1 9.6 k bx=a; H 4 58.3 49.5 19.5 9.4 k bx=b U; L 0 5 32.9 32 12 4 w
Noisy manifesto: bg a; s -3 61.5 106 32 p torn; M 4 4.1 92 11.3 k c; H 7 17 86.1 21.4 14.5 k c; p 10.5 40 36.3 23; p 51.6 47.4 37.9 21.4 m; p 21.6 65.5 34.8 15.6; I 30 95 40 3.4 i c
Torn manifesto: bg p; s -3 62 106 32.1 a torn; M 4 3 92 12.6 i r; H 33.8 17.2 62.2 12.7 15.2 i r; p 0 32.7 54 27.3 b @-7; p 44 44.8 54 27.3 b @6; p 10 63 54 27.3 b @-3
Midnight demo: bg p; s 74 53.4 24 17 i burst a92; H 4 4.8 63.2 19.9 16.2 k U; p 0 26.3 46 27.6; p 52 35.2 48 25.6 m; p 14 56.8 44 18.7; M 4 77.1 92 12.2 i
`, `
Midnight gig: bg i; p 11.5 0 61.5 43.5 o; H 6 45.5 88 10.9 11.7 a U; D 6 57.4 88 5.5 2.9 w; J 6 64.4 88 28.6 2; Z
Borrowed swap: bg i; K 6 4 88 3.4 2.3 a; H 6 8 88 17.2 10.6 p; p 0 27.2 100 4.7 m; p 0 33.4 100 12.3; p 0 47.2 100 4.7 d; J 6 54.3 88 38.7 2; Z
Feral rant: bg i; s 54.1 5 40.9 59 b circ; p 57.8 10.3 33.5 48.4 o; H 5 5 44.1 19.7 9.9 b; Q 5 26.7 44.1 10 4.7 w; J 5 38.7 44.1 54.3 1; Z
Stapled riot: bg i; p 0 0 58 15; p 59.5 0 40.5 15 m; p 0 16.5 32.3 16.1; p 33.8 16.5 32.3 16.1 d; p 67.7 16.5 32.3 16.1; H 6 34.6 88 13.5 12.2 w; D 6 49.1 88 5.5 2.9 b; J 6 56.1 57 36.9 2; Q 68 56.1 26 22 4.9 b; Z
Riot flyer: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; s 0 0 100 9 i checker a90; p 6 4.8 47.5 18.5 b @-7; p 44.7 13.1 47.5 18.5 b @6; p 14.8 25.4 47.5 18.5 b @-3; H 6 47.2 88 9.5 8.3 i U; J 6 57.7 57 35.3 2; O 68 57.7 26 22 2.4 k; Z
Riot demo: bg p; p 6 4 43.4 23.5; p 50.6 4 43.4 23.5; s 6 28.4 43.4 23.5 i; p 50.6 28.4 43.4 23.5; H 6 53.9 88 9.8 10.5 k c; J 6 64.7 57 28.3 2; Q 68 64.7 26 22 3.7 i; Z
Loud manifesto: bg p; p 5 19.6 6 34; p 12.3 14.7 6 34 m; p 19.5 9.9 6 34; p 26.7 5 6 34 m; H 37.8 5 57.2 16.9 9.3 k; O 37.8 23.9 57.2 10 2.4 i; K 5 56.6 27.8 14 2.6 i; J 37.8 35.9 57.2 57.1 2; Z
Squat demo: bg i; s -3 68.4 106 31.6 b torn; H 6 4 88 11.6 11.5 a; J 6 17.1 88 33.4 2; p 6 53.3 47.5 17.8 b @-7; p 44.7 61.2 47.5 17.8 b @6; p 14.8 73 47.5 17.8 b @-3
Borrowed noise: bg i; p 0 2 17.6 45 b @-7; p 14.3 22 17.6 45 b @6; p 3.3 52 17.6 45 b @-3; H 37.5 5 57.5 20.9 9.3 w; K 37.5 27.9 57.5 10 2.6 b; J 37.5 39.9 57.5 53.1 2; Z
Stapled manifesto: bg p; s -2 22.5 104 15.8 a @-18; p 18.3 7.2 63.4 46.5 b; H 6 58.8 88 8.3 11.6 i U; D 6 68.1 88 5.5 2.9 i; J 6 75.1 57 17.9 2; Q 68 75.1 26 17.9 4.3 k; Z
Squat gig: bg i; s 14.8 7.2 70.4 33.3 p @9; p 14.8 7.2 70.4 33.3 b @-9; H 6 45.6 88 10.2 7.9 p c; J 6 56.8 57 36.2 2; Q 68 56.8 26 22 4.4 b; Z
Stapled flyer: bg i; K 6 4 88 3.4 2.3 w; H 6 8 88 10.3 13.3 a; s 6 20.3 68.3 35.9 k; p 13 21.9 54.3 9.8; p 13 33.3 54.3 9.8 m; p 13 44.8 54.3 9.8; J 6 58.7 88 34.3 2; Z
`);

  F("photobook", "Photo book", "Modern", "Photo book: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f7f5f0","#121212","#8c6d46","#42576b"],"head":"Cormorant Garamond","body":"DM Sans","shelf":"modern"},
`
Ordinary return: p 0 0 100 100; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 6 8.3 62.3 9.6 w bx=b; H 4 73.4 86.4 15.2 12.7 p bx=i U; L 0 62 28.5 32 12 3.1 w
Last portrait: p 0 0 100 100 m; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; M 6 9.8 55.9 11.1 a bx=p; H 4 73.9 50 14.6 14.2 w bx=k U; L 0 62 23.8 32 12 3.1 w
Long negative: bg p; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; H 35 3.6 61 14.7 17.9 b r; M 4 19.9 92 13.8 b r; p 8.3 35.3 46.5 43.2; p 56.3 40.5 30.8 38; L 0 5 80.1 42 16.9 3 a; L 1 53 80.1 42 16.9 3 a r
Inland archive: p 0 0 100 100; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 6 5.4 51.4 10 p bx=a; H 4 64.2 46.7 14.6 9.9 w bx=k U
Northern album: p 0 0 100 100; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; M 6 5.5 77.2 11.2 k bx=p; H 12.7 52.2 83.3 15.3 13 a bx=p U
Harbour road: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; M 4 3.8 92 13.9 p c; H 15.6 19.3 68.8 21.3 19.2 a c; s 13.1 42.2 79 37.2 p; p 21 45.9 63.2 29.8 a; D 25 81 70 16 2.8 w
Winter archive: bg p; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; p 0 3.3 19 45.1; p 20.2 3.3 19 45.1 m; p 40.5 3.3 19 45.1; p 60.7 3.3 19 45.1 m; p 81 3.3 19 45.1; H 14.9 50 70.3 20 15 i U c; M 4 71.6 92 12.3 k c; D 25 85.5 70 11.5 2.8 k c
Inland survey: bg p; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; M 4 3.8 92 14 k; s -8 36.9 116 15 b @18; p 14 22.4 72 44 b @-5; H 4 71 65.2 12.4 16.4 a; I 30 95 40 3.4 i r
Family light: bg i; s 0 0 22 2 p; s 0 0 2.6 16 p; s 78 98 22 2 p; s 97.4 84 2.6 16 p; M 4 3.6 92 9.9 w r; s 6 19.1 70 46.5 a; p 12 15.1 70 45.5; H 34.4 67.2 61.6 19.5 13.6 p r; D 25 88.3 70 8.7 2.8 w c
Winter summer: p 0 0 100 100 m; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; M 6 81.2 50.1 12.9 w bx=i; H 11.9 20.7 76.2 20.9 12.7 b bx=p
Early album: bg p; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; H 4 4.1 59.4 11.6 19.5 i U; p 4 17.3 22.3 49.4; p 29.3 23.2 34.1 43.5 m; M 4 68.3 59.4 11.6 i; L 0 66.4 20.7 30.6 14 3.4 k r; D 25 81.5 70 15.5 2.8 k c
Ordinary portrait: p 0 0 100 100 d; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 6 7.7 70.6 9.6 a bx=p; H 4 62.4 48 20.4 10.4 p bx=i U; L 0 62 24.8 32 12 3.7 w
`, `
Long archive: bg i; s 0 0 22 2 p; s 0 0 2.6 16 p; s 78 98 22 2 p; s 97.4 84 2.6 16 p; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; H 6 4 88 16 10.8 a U; J 6 21.5 88 26.4 3; p 44 49.9 44 42.1; s 0 49.9 44 42.1 p; p 5 58.3 34 16 b
Inland exposure: bg p; s 53.6 5 41.4 65.1 k; p 60.6 6.6 27.4 19.6; p 60.6 27.8 27.4 19.6 m; p 60.6 48.9 27.4 19.6; H 5 5 43.6 12.4 11.6 k; O 5 19.4 43.6 10 2.4 k; J 5 31.4 43.6 61.6 1; Z
Slow album: bg p; s 0 0 100 53.4 k; p 7 1.6 86 15.7; p 7 18.9 86 15.7 m; p 7 36.1 86 15.7; H 6 55.4 88 12.3 12.3 k; D 6 68.7 88 5.5 2.9 a; J 6 75.7 88 17.3 3; Z
Distant witness: bg i; H 6 4 88 9 11 w c; J 6 14.5 57 30 2; O 68 14.5 26 20 2.4 p; s 0 46.5 88 45.5 p; p 8.8 55.6 70.4 27.3
Salt frame: bg i; s 6 4 88 31.8 a; p 23.6 10.4 52.8 19.1 a; H 6 37.8 88 9 12.6 p; D 6 47.8 88 5.5 2.9 p; J 6 54.8 88 38.2 2; Z
Slow return: bg p; p 0 0 62 21.1; s 64 0 36 21.1 b; p 0 22.6 100 11.4; H 6 36 88 8.9 12.9 i U; J 6 45.9 57 47.1 2; D 68 45.9 26 22 3 i; Z
Early survey: bg p; s 6 4 88 32.2 k; p 13 5.6 74 8.6; p 13 15.8 74 8.6 m; p 13 26 74 8.6; H 6 38.2 88 13.7 7 a; D 6 52.9 88 5.5 2.9 i; J 6 59.9 88 33.1 3; Z
Winter road: bg i; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; H 6 4 88 14.9 11.3 w; J 6 20.4 88 24.1 2; s 6 46.5 88 45.5 k; p 13 48.1 74 13; p 13 62.7 74 13 m; p 13 77.4 74 13
Harbour frame: bg p; s 21.5 0 57 40.3 i circ; p 26.6 3.6 46.7 33 o; s 17.5 -3 65 46.3 i ring; H 6 42.3 88 12.1 11.9 k U; D 6 55.4 88 5.5 2.9 i; J 6 62.4 57 30.6 2; D 68 62.4 26 22 3 i; Z
Distant survey: bg i; s 4 11.9 29.3 78.9 p; p 10 5 29.3 77.2; H 51.9 5 43.1 23.8 8.9 w; D 51.9 30.8 43.1 10 3 w; J 51.9 42.8 43.1 50.2 1; Z
Family road: bg i; H 6 4 88 11.1 8 p; s 0 17.1 100 42.7 a; p 20 21.4 60 34.2; J 6 62.3 88 30.7 2; Z
Northern summer: bg i; s 0 0 22 2 p; s 0 0 2.6 16 p; s 78 98 22 2 p; s 97.4 84 2.6 16 p; p 38 0 62 21.1; s 0 0 36 21.1 p; p 0 22.6 100 11.5 d; H 6 36.1 88 12.6 8.9 p c; D 6 49.7 88 5.5 2.9 p c; J 6 56.7 57 36.3 2; K 68 56.7 26 22 2.6 p; Z
Inland road: bg p; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; H 6 4 88 13.8 9.7 b; s 12.1 19.8 59.8 42.3 i circ; p 17.5 23.6 49.1 34.7 o; J 6 64.6 88 28.4 3; Z
`);

  F("wedding", "Wedding album", "Modern", "Wedding album: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fbf6f0","#3b2f2f","#b08968","#8a9a86"],"head":"Pacifico","body":"Cormorant Garamond","shelf":"modern"},
`
Candlelit aisle: bg p; s 2 1.4 96 97.2 i frame2; s 5.8 3.5 86 50.3 a; p 14.4 13.6 68.8 30.2; M 4 55.4 92 10.2 i r; H 32.1 67.2 63.9 16.2 11.5 k U r; I 56 95 40 3.4 k
Barefoot supper: p 0 0 100 100; s -2 8 22 15 p leaf; s 6 2 14 10 p leaf @60; M 6 6.2 66.8 9.4 k bx=a; H 4 62.1 83.3 19.9 12.8 k bx=b U; L 0 62 24.9 32 12 3.7 w
Ivory aisle: bg p; s 78 72 18 12 a heart; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; M 4 3.9 62.8 11.3 i c; H 4 16.8 62.8 11.2 16.5 k U c; p 10.3 29.6 50.2 59.3 a; L 0 69.8 23.8 27.2 14 3.7 k r
Blush aisle: bg p; s 2 1.4 96 97.2 a frame2; p 7.5 3.9 27 50.9 a; p 37.5 9.6 27 50.9 a; p 67.6 3.9 27 50.9 a; M 4 62 92 13.8 i; H 4 77.4 59.8 14.5 9.5 k U
Barefoot welcome: p 0 0 100 100; s 78 72 18 12 b heart; M 6 8.9 67.6 9.8 p bx=i; H 19.5 66.5 61 15.8 10.5 i bx=a U; L 0 5 29.3 32 12 3.8 w
Forever bouquet: bg b; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 4 4.9 92 12.5 k; s 0 19 100 51.1 p; p 10 24.1 80 40.9 r; H 4 71.7 89.4 18.1 19 i U
Forever promise: bg b; s 2 1.4 96 97.2 p frame2; s -2 80 22 15 p leaf; s 72 2 14 10 p leaf @60; s 13.7 4 81.1 50.9 i; p 21.8 9.1 64.9 40.7 m; M 4 56.5 92 11.2 k c; H 6.8 69.3 86.4 12.8 18.7 k c; K 5 95 60 3.6 2.4 k
Hillside toast: bg p; M 4 4.7 61.6 12.6 k; H 4 18.9 61.6 21.9 19.4 k U; p 6 43.9 57.6 46.7 b; L 0 68.6 9.1 28.4 14 3.4 k r; L 1 68.6 47.6 28.4 14 3.4 k r
Golden bouquet: p 0 0 100 100 m; s 4 12 18 12 p heart; M 6 6 81 9 k bx=b; H 18.7 55.8 62.7 15 14.6 i bx=b
Ivory promise: bg p; p 10.7 9.7 24.1 34.5; p 36.8 6.4 24.1 34.5; p 63 3.1 24.1 34.5 m; M 4 45.8 92 14 i; H 4 61.4 65.9 19.1 18.1 k; D 25 82.1 70 14.9 2.8 i
Tender vows: bg b; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; s 2 1.4 96 97.2 p frame2; H 26.7 4.2 69.3 18.6 18.1 i r; p 26 24.4 58.9 46.4 a; M 4 72.4 92 12.2 k r
Hillside veil: p 0 0 100 100 d; s 47.2 14.4 40 28 i ring; M 6 80.6 82.3 10.1 k bx=p; H 12.9 7.9 74.2 20.3 9.5 w bx=i U; L 0 62 61 32 12 3.1 w
Orchard veil: bg b; M 4 4.2 92 9.1 k r; p 0 14.9 39.3 44.6; p 40.8 20.3 59.3 39.2; H 21.4 61.1 74.6 21.8 13.9 k r
`, `
Garden aisle: bg p; s 2 1.4 96 97.2 b frame2; p 18.3 4 63.4 42.4 r; s 6 30.3 21.1 12.7 a circ; H 6 48.4 88 14 8.3 i; J 6 63.4 57 29.6 2; Q 68 63.4 26 22 4.7 i; Z
Candlelit toast: bg p; H 6 4 88 14.4 13.7 i U; J 6 19.9 57 32.7 2; K 68 19.9 26 20 2.6 i; p 6 54.6 44 37.4; s 50 54.6 44 37.4 b; p 55 69.6 34 14.2 b
Chapel keepsake: bg p; s 6 4 88 53 k; p 13 5.6 74 15.5; p 13 22.7 74 15.5 m; p 13 39.9 74 15.5; H 6 59 88 13.3 11.5 i U; J 6 73.3 57 19.7 2; Q 68 73.3 26 19.7 4.2 k; Z
Golden aisle: bg p; s 5.9 6.7 40 28 b ring; H 6 4 88 10 8.3 k U c; J 6 15.5 88 33.4 2; p 44 50.9 44 41.1; s 0 50.9 44 41.1 b; p 5 67.3 34 15.6 b
Morning supper: bg p; s 6.4 22.8 40 28 a ring; s -2 20.2 104 13.9 b @-18; p 18.3 6.8 63.4 40.7 b; H 6 52.3 88 13 10.3 i U c; D 6 66.3 88 5.5 2.9 i c; J 6 73.3 57 19.7 2; K 68 73.3 26 19.7 2.6 i; Z
Garden welcome: bg p; p 5 5 17.9 59.9; s 22.9 5 17.9 59.9 i; p 27.9 23 7.9 22.8 b; H 45.7 5 49.3 20.1 9.9 k; Q 45.7 27.1 49.3 10 4 i; O 5 67.9 35.7 14 2.4 i; J 45.7 39.1 49.3 53.9 1; Z
Orchard bouquet: bg p; s 43.5 59.2 40 28 b ring; p 0 0 38.5 31.5; p 41.5 0 58.5 27.7; H 6 33.5 88 8.6 11.2 i U; D 6 43.1 88 5.5 2.9 k; J 6 50.1 57 42.9 2; Q 68 50.1 26 22 3.6 k; Z
Hillside bouquet: bg p; s 4 12 18 12 b heart; s 2 1.4 96 97.2 b frame2; p 6 4 88 53.2 m; H 6 59.2 88 10.9 10.6 k; J 6 71.1 88 21.9 3; Z
Orchard keepsake: bg p; s 2 1.4 96 97.2 i frame2; p 6 4 27.3 37.4 a; p 36.3 8.2 27.3 37.4 a; p 66.7 4 27.3 37.4 a; H 6 47.6 88 9.4 12.6 k U c; D 6 58 88 5.5 2.9 i c; J 6 65 88 28 3; Z
Golden supper: bg p; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 2 1.4 96 97.2 i frame2; H 6 4 88 12.1 8.1 i U c; J 6 17.6 57 27.3 2; Q 68 17.6 26 20 4.6 i; p 0 46.9 27.3 40.6 a; p 30.3 51.4 27.3 40.6 a; p 60.7 46.9 27.3 40.6 a
Golden toast: bg p; p 58.3 5 30.7 55 r; s 52.3 39.1 10.2 16.5 i circ; H 5 5 42.3 17.7 7.6 k; Q 5 24.7 42.3 10 4.4 i; Q 52.3 63 42.7 14 4.1 k; J 5 36.7 42.3 56.3 1; Z
Garden vows: bg p; s 80 8 22 15 i leaf; s 72 2 14 10 i leaf @60; s 2 1.4 96 97.2 i frame2; p 58.8 4 35.2 48; s 6 4 52.8 48 a; p 11 28 42.8 18.2 b; H 6 54 88 9.7 10.1 i c; D 6 64.7 88 5.5 2.9 k c; J 6 71.7 57 21.3 2; K 68 71.7 26 21.3 2.6 k; Z
`);

  F("kids", "Young readers", "Modern", "Young readers: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#fff9e6","#22223b","#ef476f","#06d6a0"],"head":"Fascinate Inline","body":"Quicksand","shelf":"modern"},
`
Curious monster: p 0 0 100 100; s 82 2 14 10 p star; M 6 8.2 58.4 9.4 i bx=a; H 12.3 69.2 83.7 14.8 10.5 i bx=b U; L 0 62 26.6 32 12 3.5 w
Rocket picnic: p 0 0 100 100; s -10 79.5 40 28 a circ; M 6 3.4 55.6 12.7 i bx=b; H 4 61.3 76.6 17 11.1 k bx=a U
Hidden story: p 0 0 100 100 m; s 2 4 30 21 a dotgrid a80; M 6 3.4 69.8 11.7 i bx=b; H 25.7 69.4 70.3 16.3 9.6 k bx=b
Sleepy monster: bg b; s 72 6 32 14 a cloud a85; p 0 10.8 32 38.3; p 34 7.1 32 38.3; p 68 3.5 32 38.3; H 4 50.7 83 21 14.8 i U; M 4 73.3 92 13.1 i; D 25 88 70 9 2.8 i
Silly lab: p 0 0 100 100 d; s 68 72 30 21 b dotgrid a80; M 6 74.4 59.8 12.8 p bx=i; H 4 17.9 72 15.5 10.8 k bx=a U; L 0 5 59.3 32 12 3.2 w
Rocket lab: p 0 0 100 100 d; s 0 0 100 14 i wave a85; M 6 80.8 67.8 10.6 i bx=b; H 4 25 69.1 14 10.8 k bx=p U
Tiny parade: bg b; s 82 86 14 10 i star; H 4 4.8 65 13.4 17.9 k U c; p 4 19.8 31.3 21.3; p 37.8 19.8 31.3 21.3; p 4 42.8 31.3 21.3; p 37.8 42.8 31.3 21.3; M 4 65.7 65 12 k c; L 0 72 16.3 25 14 3.6 i r; I 30 95 40 3.4 i c
Muddy den: p 0 0 100 100; s 82 2 14 10 a star; M 6 4.4 78.7 10.2 k bx=p; H 4 54.9 54.4 18.8 12.8 a bx=k
Muddy garden: bg b; s -4 6 32 14 a cloud a85; M 31.1 4.4 64.9 11.7 k r; p 31.1 17.7 38.9 43.8 a; H 31.1 63.1 64.9 13.3 9.2 k U r; L 0 3 23.7 25.1 14 4 i; L 1 3 44.5 25.1 14 3.5 i; L 2 3 65.2 25.1 14 3.7 i
Hidden treasure: bg b; s 0 86 100 14 a wave a85; H 36.3 4.4 59.7 15 10.5 i r; M 4 21 92 12.9 i r; p 34.4 35.5 52.1 43.6; p 12.1 35.5 20.3 13.6 m; p 12.1 50.5 20.3 13.6 m; p 12.1 65.5 20.3 13.6 m
Happy den: p 0 0 100 100 d; s 68 72 30 21 i dotgrid a80; M 6 8 67.1 10.1 k bx=b; H 32.6 60.7 63.4 19.6 13.1 k bx=p; L 0 62 19.1 32 12 3.5 w
Muddy story: bg a; s 68 4 30 21 i dotgrid a80; p 12.5 4.4 37.4 27.4; p 54.8 13.2 39.1 25.4 m; p 23.9 34.7 35.8 18.6; M 4 54.9 92 11.4 p r; H 10.5 67.9 85.5 12.4 16.9 i U r; L 0 5 81.9 42 15.1 3 i; L 1 53 81.9 42 15.1 3 i r
`, `
Brave story: bg p; H 6 4 88 16.3 13.9 k c; p 6 22.3 39.8 38.4; s 45.8 22.3 39.8 38.4 b; p 50.8 37.7 29.8 14.6 b; J 6 63.2 88 29.8 2; Z
Hidden lab: bg p; p 0 0 48.8 25.5; p 51.3 0 48.8 25.5; s 0 27.3 48.8 25.5 i; p 51.3 27.3 48.8 25.5; H 6 54.8 88 8.6 7.7 k; D 6 64.4 88 5.5 2.9 i; J 6 71.4 88 21.6 3; Z
Tiny story: bg p; s 82 86 14 10 a star; p 5 5 18.6 41.1; p 26.1 5 18.6 41.1; s 5 47.9 18.6 41.1 b; p 26.1 47.9 18.6 41.1; H 49.7 5 45.3 19 7.3 i U; J 49.7 26 45.3 67 1; Z
Giggly puzzle: bg p; s -10 -1.8 40 28 a circ; p 27.9 4 60.7 42.9 o; H 6 48.9 88 9.6 8.3 k; J 6 59.5 57 33.5 2; O 68 59.5 26 22 2.4 i; Z
Brave den: bg p; H 6 4 88 11 11.7 k; p 50.5 17 49.5 35 o; J 6 54.5 88 38.5 3; Z
Sleepy map: bg p; s 0 0 100 14 a wave a85; s 2 4 30 21 i dotgrid a80; s -2 16.8 104 11 b @18; p 18.3 6.2 63.4 32.3 b; H 6 42.7 88 9.4 8.8 i U; D 6 53.1 88 5.5 2.9 k; J 6 60.1 57 32.9 2; Q 68 60.1 26 22 3.9 k; Z
Happy lab: bg p; p 5 5 17.1 59; s 22.1 5 25.6 59 b; p 27.1 16.8 15.6 22.4 b; H 52.7 5 42.3 13.1 7.8 k; O 5 67 42.7 14 2.4 k; J 52.7 20.1 42.3 72.9 1; Z
Muddy picnic: bg p; s 2 4 30 21 a dotgrid a80; s 3 2 14 10 i star; s 6 4 42.8 25.8 b; p 51.3 4 42.8 25.8; p 6 31.6 42.8 25.8; p 51.3 31.6 42.8 25.8; H 6 59.4 88 11.6 7.9 a; J 6 72 88 21 2; Z
Curious garden: bg p; s 82 2 14 10 a star; p 39.6 0 56 39.6 o; H 6 41.6 88 13.8 10.3 k U; J 6 56.4 57 36.6 2; Q 68 56.4 26 22 4 k; Z
Rocket story: bg p; s 5 5 42.1 49.6 b circ; p 8.8 9.5 34.5 40.7 o; s 1 2 50.1 55.6 b ring; H 52.1 5 42.9 22.5 10.3 i; O 5 57.6 42.1 14 2.4 k; J 52.1 29.5 42.9 63.5 1; Z
Tiny club: bg p; p 69.6 5 25.4 43.9; s 54.1 5 13.5 43.9 i; p 54.1 50.4 40.9 25.4 d; H 5 5 44.1 17.7 8 a; Q 5 24.7 44.1 10 4.9 a; J 5 36.7 44.1 56.3 1; Z
Puddle garden: bg p; K 6 4 88 3.4 2.3 i; H 6 8 88 13.9 12.9 k; p 14 23.9 34.9 20.8; p 51.4 23.9 34.9 20.8; s 14 46.4 34.9 20.8 a; p 51.4 46.4 34.9 20.8; J 6 69.7 88 23.3 2; Z
Silly treasure: bg p; K 6 4 88 3.4 2.3 i c; H 6 8 88 17.3 13.5 k c; p 6 27.3 35.4 24.2; p 46 35.1 36.9 22.5 m; p 16.8 54.1 33.8 16.4; J 6 73 88 20 2; Z
`);

  F("garden", "Garden notes", "Modern", "Garden notes: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f4f1e4","#1f2d1b","#6a994e","#bc6c25"],"head":"Amatic SC","body":"Lora","shelf":"modern"},
`
Wild shed: p 0 0 100 100 d; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 6 81.3 87.9 12 k bx=p; H 4 30.4 68.4 15.1 14.9 i bx=p; L 0 5 52.7 32 12 3.6 w
Hedge bed: bg a; s 53.2 58.2 40 28 p ring; M 4 3.3 59.6 12.6 k c; p 4 17.5 37 26.7; s 43 17.5 20.6 26.7 i; p 4 45.7 59.6 14.9 d; H 4 62.2 59.6 19 19.4 i U c; s 65.1 0 34.9 100 i; L 0 66.6 24.7 30.4 14 4.4 w; L 1 66.6 45.1 30.4 14 3.3 w; L 2 66.6 65.6 30.4 14 4.3 w; K 5 95 60 3.6 2.4 i
Rainy bloom: bg a; s 42.4 8 40 28 i ring; M 4 3.7 65.9 10.7 i c; p 4.3 16 65.1 46 o; H 4 63.6 65.9 17.3 12.2 k c; L 0 72.9 27 24.1 14 3.5 i r; L 1 72.9 56.5 24.1 14 3.3 i r; D 5 82.5 70 14.5 2.8 i c
Seed meadow: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; s 15.6 55.1 40 28 a ring; M 31.9 4.2 64.1 13.9 k; p 33.9 21.2 60.1 46.6 b; H 31.9 70.9 64.1 14.6 12.2 k; L 0 3 19.4 25.9 14 4.3 k; D 5 87.1 70 9.9 2.8 k c
Winter harvest: bg p; s 68 72 30 21 b dotgrid a80; H 4 3.7 60.4 21.8 16.2 i; p 10 27.1 36.2 51.9 a; M 4 80.6 60.4 9.2 k; L 0 67.4 21 29.6 14 3.4 k r; L 1 67.4 53.5 29.6 14 3.7 k r
Shade bed: p 0 0 100 100 d; s 15.7 58 40 28 i ring; M 6 79 51.5 12.7 k bx=p; H 18.1 9.7 63.9 16 10.4 i bx=a U
Kitchen walk: p 0 0 100 100; s 0 0 100 5 a scallop @180; s 0 95 100 5 a scallop; M 6 80.7 87.1 12 i bx=p; H 4 11.1 80.8 14.7 12.8 k bx=b
Spring meadow: p 0 0 100 100; s 2 4 30 21 i dotgrid a80; M 6 5.9 82.2 9.5 k bx=p; H 38.2 68.3 57.8 16 9.3 i bx=a; L 0 5 29.5 32 12 4.1 w
Seed cutting: p 0 0 100 100; s 0 0 100 5 i scallop @180; s 0 95 100 5 i scallop; M 6 9.7 79 12.7 k bx=b; H 4 71.4 58 20.7 11.1 a bx=k U; L 0 62 26.5 32 12 3.3 w
Kitchen plot: bg p; M 32.5 4.6 63.5 11.4 i; p 32.5 17.6 63.5 50.7 f; H 32.5 69.9 63.5 11.9 9.8 b; L 0 3 21.4 26.5 14 3.3 k; L 1 3 42.9 26.5 14 3.5 k; L 2 3 64.5 26.5 14 4.4 k
Spring walk: bg p; p 4.9 3.4 63.4 44.8 o; H 4 49.8 65.5 22.5 19 b c; M 4 73.9 65.5 11.6 i c; L 0 72.5 13.4 24.5 14 4.1 k r; K 5 95 60 3.6 2.4 k
Early almanac: bg a; M 4 4 92 10.6 i r; p 4.5 16.2 90.1 55.7 m; H 24 73.5 72 13.4 15.3 k U r; K 5 95 60 3.6 2.4 i
Sunlit bloom: p 0 0 100 100; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; M 6 74.8 87.2 9.2 k bx=a; H 19.6 9.2 60.9 20.2 13 p bx=i; L 0 5 56.1 32 12 4 w
`, `
Early border: bg p; p 76.9 5 18.1 32.7; s 65.8 5 9.1 32.7 i; p 65.8 39.2 29.2 18.6 d; H 5 5 55.8 18.4 9.9 k U; D 5 25.4 55.8 10 3 k; Q 65.8 60.8 29.2 14 3.7 k; J 5 37.4 55.8 55.6 2; Z
Potting almanac: bg p; s 80 8 22 15 b leaf; s 72 2 14 10 b leaf @60; s 3.4 48.3 40 28 i ring; p 7.9 4 69 48.8 o; H 6 54.8 88 9.8 11.5 i c; J 6 65.6 57 27.4 2; Q 68 65.6 26 22 4.4 i; Z
Winter plot: bg p; s 2 72 30 21 a dotgrid a80; p 5 5 16.7 64.5; s 21.7 5 25 64.5 i; p 26.7 24.3 15 24.5 b; H 51.7 5 43.3 18.5 9.1 i U; D 51.7 25.5 43.3 10 3 k; J 51.7 37.5 43.3 55.5 1; Z
Shade cutting: bg p; s 0 0 48.8 26.1 b; p 51.3 0 48.8 26.1; p 0 27.9 48.8 26.1; p 51.3 27.9 48.8 26.1; H 6 56 88 8.2 10 b U; D 6 65.2 88 5.5 2.9 i; J 6 72.2 88 20.8 3; Z
Mossy walk: bg p; p 54.5 5 40.5 59.8 o; H 5 5 44.5 12.7 9 b; Q 54.5 67.8 40.5 14 4.3 i; J 5 19.7 44.5 73.3 1; Z
Potting shed: bg p; p 10 0 60 47 a; H 6 49 88 12.3 8.4 b U c; D 6 62.3 88 5.5 2.9 i c; J 6 69.3 57 23.7 2; K 68 69.3 26 22 2.6 i; Z
Seed trellis: bg p; s 44.5 18.4 40 28 i ring; s 2 4 30 21 i dotgrid a80; p 36.3 0 48.1 34 o; H 6 36 88 9.5 8.4 k U c; D 6 46.5 88 5.5 2.9 k c; J 6 53.5 57 39.5 2; O 68 53.5 26 22 2.4 k; Z
Shade compost: bg p; H 6 4 88 16 9.5 b U; J 6 21.5 88 25.7 3; p 58.8 49.2 35.2 42.8; s 6 49.2 52.8 42.8 a; p 11 53.5 42.8 16.3 b
Winter bed: bg p; s 2 72 30 21 a dotgrid a80; p 20.7 5 25.6 41; s 5 5 13.7 41 b; p 5 47.5 41.3 23.7; H 51.3 5 43.7 21.3 10 i U; K 51.3 28.3 43.7 10 2.6 i; J 51.3 40.3 43.7 52.7 1; Z
Potting plot: bg p; p 56.8 5 23.7 37.3; s 82.5 5 12.5 37.3 a; p 56.8 43.8 38.2 21.4; H 5 5 46.8 15.1 7.7 b U; Q 5 22.1 46.8 10 4.3 b; D 56.8 68.2 38.2 14 3 k; J 5 34.1 46.8 58.9 1; Z
Kitchen trellis: bg p; p 6 4 42.8 24.8; s 51.3 4 42.8 24.8 i; p 6 30.6 42.8 24.8; p 51.3 30.6 42.8 24.8; H 6 57.4 88 8.2 12.9 b; D 6 66.6 88 5.5 2.9 i; J 6 73.6 88 19.4 3; Z
Potting border: bg p; p 6 4 54.6 28.2; s 62.6 4 31.4 28.2 i; p 6 33.7 88 15.8 d; H 6 51.5 88 12.3 9.1 i c; J 6 64.8 57 28.2 2; Q 68 64.8 26 22 3.9 b; Z
`);

  F("tech", "Screen age", "Modern", "Screen age: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#eef2ff","#0b0f1a","#6c5ce7","#00d1b2"],"head":"Syne","body":"DM Sans","shelf":"modern"},
`
Dense kernel: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 4 3.3 92 9.9 i r; H 37.6 14.8 58.4 13.4 14.7 k r; p 0 29.8 87.6 19; p 12.4 50.2 87.6 19 m; p 0 70.7 87.6 19
Quiet release: bg i; s 78 4 28 20 p hex a70; p 13.1 4 36.4 28.5; s 52 4 36.4 28.5 a; p 13.1 34.2 36.4 28.5; p 52 34.2 36.4 28.5; M 4 64.3 92 9.9 a; H 4 75.8 64.5 14.9 9.6 p U
Patch stack: bg a; s -6 4 28 20 p hex a70; s 2 4 30 21 b dotgrid a80; p 4 4.1 30.3 27.2; p 35.5 4.1 30.3 27.2; p 4 32.2 30.3 27.2; p 35.5 32.2 30.3 27.2; H 4 61 61.7 16.6 12.6 k; M 4 79.2 61.7 9.1 p; L 0 68.7 25.8 28.3 14 3.8 w r; L 1 68.7 55.9 28.3 14 3.8 w r; D 25 89.9 70 7.1 2.8 w
Patch build: p 0 0 100 100; s 68 72 30 21 a dotgrid a80; M 6 81.2 51.9 11.1 k bx=p; H 13.7 22.9 72.7 15.5 11.9 k bx=b U
Beta thread: bg a; p 0 3.1 95.1 18.6; p 4.9 23.1 95.1 18.6 m; p 0 43 95.1 18.6; M 4 63.2 92 10 w r; H 21.4 74.8 74.6 17.1 9 i U r
Open release: p 0 0 100 100; s 74 4 26 24 a bars; M 6 8.1 71.9 10 i bx=b; H 10.8 69.1 85.2 18.9 14.9 b bx=i
Quiet interface: bg p; M 4 5 64 13.8 i c; s 17.7 23.6 44.8 37.4 b; p 11.7 20.4 44.8 36.5; H 4 62.6 64 21.8 16.2 k c; L 0 71 6.2 26 14 3.4 k r; L 1 71 32.8 26 14 3.4 k r; L 2 71 59.4 26 14 3.5 k r; I 56 95 40 3.4 k
Signal release: p 0 0 100 100 d; s 74 66 26 24 a bars; M 6 80.9 87.8 10.4 p bx=i; H 4 19.8 86.3 20.8 9.5 w bx=a; L 0 5 61.9 32 12 3.7 w
Patch kernel: bg a; s 2 4 30 21 p dotgrid a80; p 14 3.5 30.2 54.1; s 44.2 3.5 45.2 54.1 b; p 49.2 19.7 35.2 20.6 b; H 14.6 59.2 70.8 13.4 14.9 w c; M 4 74.2 92 10 w c; K 5 95 60 3.6 2.4 w
Signal feed: bg i; M 4 3.4 61.1 10.6 b; H 4 15.6 61.1 13.7 9.3 a; p 22.3 30.9 42.8 55.8; p 4 30.9 16.3 17.7 m; p 4 50 16.3 17.7 m; p 4 69 16.3 17.7 m; s 66.6 0 33.4 100 p; L 0 68.1 12.5 28.9 14 4.4 a
Patch system: p 0 0 100 100 m; s 0 62 40 28 a jali a45; M 6 9.3 84.1 12.1 b bx=i; H 29.9 57.5 66.1 18.2 12.3 a bx=p U; L 0 62 24.7 32 12 3.9 w
Fast loop: bg a; s 60 62 40 28 b jali a45; s 2 72 30 21 p dotgrid a80; M 4 3.1 60.4 9.1 p c; H 4 13.8 60.4 13.7 15 i c; p 4 29.1 29 22.6; p 35.5 29.1 29 22.6; p 4 53.5 29 22.6; p 35.5 53.5 29 22.6; L 0 67.4 12.3 29.6 14 4.4 w r; K 5 95 60 3.6 2.4 w
`, `
Quantum stack: bg i; p 0 0 48.8 21.6; p 51.3 0 48.8 21.6; p 0 23.3 48.8 21.6; s 51.3 23.3 48.8 21.6 a; H 6 46.9 88 10.6 8.5 p c; J 6 58.5 57 34.5 2; D 68 58.5 26 22 3 p; Z
Quiet sandbox: bg p; s 6 4 42.8 16.6 i; p 51.3 4 42.8 16.6; p 6 22.4 42.8 16.6; p 51.3 22.4 42.8 16.6; H 6 41 88 12.8 10.2 i; D 6 54.8 88 5.5 2.9 i; J 6 61.8 88 31.2 3; Z
Quiet node: bg i; s 60 0 40 28 b jali a45; s 19.9 0 60.1 42.5 b circ; p 25.4 3.8 49.3 34.9 o; s 15.9 -3 68.1 48.5 b ring; H 6 44.5 88 9.8 11.6 a U; J 6 55.3 88 37.7 3; Z
Remote loop: bg p; s 74 4 26 24 a bars; s -6 4 28 20 a hex a70; s 13.9 4 72.1 51 b circ; p 20.4 8.6 59.1 41.8 o; s 9.9 1 80.1 57 b ring; H 6 57 88 8.3 8.8 a; D 6 66.3 88 5.5 2.9 k; J 6 73.3 88 19.7 3; Z
Dense stack: bg i; s 5 5 37.4 69 p circ; p 8.4 11.2 30.7 56.6 o; s 1 2 45.4 75 p ring; H 47.4 5 47.6 13.7 8.9 a U; D 47.4 20.7 47.6 10 3 b; J 47.4 32.7 47.6 60.3 1; Z
Open-source system: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 60 62 40 28 p jali a45; H 6 4 88 16 8.4 p U; J 6 21.5 57 38.3 2; Q 68 21.5 26 20 4.7 a; s 28.6 61.8 42.7 30.2 b circ; p 32.5 64.5 35 24.8 o; s 24.6 58.8 50.7 36.2 b ring
Open feed: bg i; s 2 72 30 21 p dotgrid a80; s 15.2 10.5 24.2 63.3 b; p 9.2 5 24.2 61.9; H 44.6 5 50.4 15.6 10.3 b; J 44.6 22.6 50.4 70.4 1; Z
Signal loop: bg p; s 2 4 30 21 a dotgrid a80; p 0 0 48.8 26.1; p 51.3 0 48.8 26.1; s 0 27.8 48.8 26.1 a; p 51.3 27.8 48.8 26.1; H 6 55.9 88 9.2 7.2 k U; D 6 66.1 88 5.5 2.9 i; J 6 73.1 57 19.9 2; Q 68 73.1 26 19.9 4 k; Z
Remote kernel: bg p; s -6 4 28 20 b hex a70; s 0 62 40 28 a jali a45; p 5 5 24.9 43.4; s 31.9 5 13.3 43.4 b; p 5 49.9 40.2 25.1; H 50.2 5 44.8 19.1 8.1 a; J 50.2 26.1 44.8 66.9 1; Z
Dense interface: bg p; s 78 74 28 20 i hex a70; s 60 0 40 28 i jali a45; p 59.9 5 17 39.2; p 78.1 5 17 39.2; p 59.9 45 17 39.2; s 78.1 45 17 39.2 i; H 5 5 49.9 18.6 10.8 i; Q 5 25.6 49.9 10 3.7 k; J 5 37.6 49.9 55.4 1; Z
Fast kernel: bg i; s 74 4 26 24 p bars; s 0 0 40 28 b jali a45; p 0 0 98.5 12.6; p 1.5 14 98.5 12.6 m; p 0 27.9 98.5 12.6; H 6 42.5 88 9.5 12.3 p U; D 6 53 88 5.5 2.9 b; J 6 60 88 33 3; Z
Beta node: bg i; s 74 66 26 24 p bars; p 53.8 5 27.6 16.6; p 67.4 23 27.6 16.6 m; p 53.8 41.1 27.6 16.6; H 5 5 43.8 18.5 10.9 b; Q 5 25.5 43.8 10 3.8 b; J 5 37.5 43.8 55.5 1; Z
Dense release: bg i; s 5 5 35.7 48.7 p circ; p 8.2 9.4 29.3 39.9 o; s 1 2 43.7 54.7 p ring; H 45.7 5 49.3 22.1 10 a; D 45.7 29.1 49.3 10 3 b; Q 5 56.7 35.7 14 3.8 w; J 45.7 41.1 49.3 51.9 1; Z
`);

  F("gallery", "Gallery catalogue", "Modern", "Gallery catalogue: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f4f2ee","#141414","#c0392b","#2d5d7b"],"head":"Tenor Sans","body":"Manrope","shelf":"modern"},
`
Loaned loan: bg i; s 0 0 22 2 p; s 0 0 2.6 16 p; s 78 98 22 2 p; s 97.4 84 2.6 16 p; M 4 4.2 92 10.8 w; p 0 16.6 32 40.9 m; p 34 20.5 32 40.9; p 68 24.4 32 40.9 m; H 4 66.9 79 21.6 16.2 w U
Loaned room: bg i; s 0 0 22 2 p; s 0 0 2.6 16 p; s 78 98 22 2 p; s 97.4 84 2.6 16 p; s 6 90 7 5 a; p 5.7 4.5 86.3 57 f; M 4 63.1 92 10.8 p; H 4 75.5 60 14.4 17.9 p U
Private catalogue: p 0 0 100 100; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 6 78.5 55.5 9.8 w bx=a; H 13.9 30.6 72.2 15.1 13.3 p bx=i
Permanent canvas: bg i; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; s 6 90 7 5 b; M 30.6 4.8 65.4 9.9 p; s 30.6 16.3 65.4 58.5 p; p 43.7 22.2 39.2 46.8 a; H 30.6 76.4 65.4 12.4 17.3 w; L 0 3 11 24.6 14 3.9 p; L 1 3 36 24.6 14 3.8 p; L 2 3 61 24.6 14 3.7 p; I 4 95 40 3.4 p
Untitled survey: p 0 0 100 100; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; M 6 74.3 69.5 9.2 w bx=a; H 4 14 65.3 21.8 11 w bx=b U
Early hanging: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 4 3.2 92 10.6 i; H 4 15.4 69.8 18.2 11.7 b; p 2 36.7 96 43.5 b; L 0 5 83.3 42 13.7 3 i; L 1 53 83.3 42 13.7 3 i r
North work: bg p; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; p 0 3.5 31.3 49.9 a; p 34.3 9 31.3 49.9 a; p 68.7 3.5 31.3 49.9 a; H 6.4 60.5 89.6 11.9 9.2 i U r; M 4 74 92 10.7 b r; D 5 86.3 70 10.7 2.8 b
Large wing: bg p; H 12.1 4.9 83.9 19.2 11.5 b r; p 7.1 33.2 26 39.2; p 35.1 29.4 26 39.2; p 63.1 25.7 26 39.2; M 4 74 92 12.1 k r; K 5 95 60 3.6 2.4 b
Private survey: bg p; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; p 12 6.5 72.8 44.2 b; H 4 53.8 89 18.5 16.9 a U; M 4 73.9 92 13.1 i; L 0 5 88.6 42 8.4 3 i; L 1 53 88.6 42 8.4 3 i r
North viewing: bg p; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 4 3.9 92 13.1 i r; p 0 18.6 46 28.2; p 52 27.7 48 26.2 m; p 14 49.8 44 19.1; H 34.5 70.5 61.5 15.3 13.7 k r
North opening: bg p; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; H 30.3 4 65.7 23 17 k U r; p 32.3 30.1 61.7 37.7 b; M 30.3 70.9 65.7 12.5 i r; L 0 3 15.4 24.3 14 3.8 b; L 1 3 38.9 24.3 14 3.9 b; L 2 3 62.5 24.3 14 3.8 b; L 0 5 85 42 12 3 b; L 1 53 85 42 12 3 b r
Untitled wing: bg p; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; H 17.1 4.3 65.8 18.2 18 b c; s 29.6 28.3 56.3 48.8 b; p 23.6 24.1 56.3 47.7; M 4 78.7 92 9 i c; D 25 89.3 70 7.7 2.8 b c
Late survey: bg p; s 6 6 7 5 b; H 36.2 4.7 59.8 21.9 13 k; p 36.2 28.2 18.6 39.2 m; p 56.8 31.9 18.6 39.2; p 77.4 35.7 18.6 39.2; M 36.2 76.5 59.8 10.9 k; L 0 3 13.4 30.2 14 4.1 b; L 1 3 37.6 30.2 14 4 b; L 2 3 61.8 30.2 14 3.7 b; K 5 95 60 3.6 2.4 b
`, `
Small opening: bg i; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; H 6 4 88 11.5 15.4 p c; p 60 17.5 40 38.4; s 0 17.5 60 38.4 p; p 5 21.3 50 14.6 b; J 6 58.4 88 34.6 3; Z
Blue canvas: bg i; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; s 5 2.4 90 0.4 p; s 5 97 90 0.4 p; H 6 4 88 16 9.2 w U; J 6 21.5 88 34.8 2; s 6 58.3 88 33.7 a; p 14.8 65 70.4 20.2 r
Permanent room: bg i; H 6 4 88 17 9.5 p; s 14 23 74 43.2 b; p 28.8 31.6 44.4 25.9 m; J 6 68.7 88 24.3 2; Z
Early opening: bg i; s 6 2.7 70 30.5 p; p 12 0 70 29.9; H 6 35.2 88 12 11.2 p; J 6 48.2 57 44.8 2; D 68 48.2 26 22 3 p; Z
Loaned opening: bg i; p 17.2 0 42.7 30.2 o; H 6 32.2 88 8.1 11.9 w c; J 6 41.3 88 51.7 2; Z
Blue study: bg p; s 0 0 22 2 i; s 0 0 2.6 16 i; s 78 98 22 2 i; s 97.4 84 2.6 16 i; s 14.6 9 21.1 45.5 a; p 8.6 5 21.1 44.6; H 40.2 5 54.8 23.2 9 k; Q 40.2 30.2 54.8 10 4.8 b; Q 5 57.5 30.2 14 4.8 i; J 40.2 42.2 54.8 50.8 2; Z
Large plinth: bg p; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; s 56.9 11.2 25.5 71.2 b; p 62.9 5 25.5 69.7; H 5 5 48.5 22.1 11.4 k; Q 5 29.1 48.5 10 4.5 k; J 5 41.1 48.5 51.9 1; Z
Untitled catalogue: bg i; p 5 5 12.8 44.9 m; p 19.8 9.3 12.8 44.9; p 34.7 13.5 12.8 44.9 m; H 52.5 5 42.5 12.4 11 w; K 52.5 19.4 42.5 10 2.6 w; K 5 61.4 42.5 14 2.6 w; J 52.5 31.4 42.5 61.6 1; Z
Second hanging: bg p; p 50 4 44 40.1; s 6 4 44 40.1 a; p 11 16 34 15.2 b; H 6 46.1 88 13.8 12.2 i; D 6 60.9 88 5.5 2.9 k; J 6 67.9 57 25.1 2; D 68 67.9 26 22 3 k; Z
Private hanging: bg i; s 0 0 22 2 b; s 0 0 2.6 16 b; s 78 98 22 2 b; s 97.4 84 2.6 16 b; s 5 5 34.6 56.1 a; p 11.9 10.6 20.8 44.9 a; H 44.6 5 50.4 23.8 10.7 p; Q 44.6 30.8 50.4 10 3.8 w; Q 5 64.1 34.6 14 4.3 w; J 44.6 42.8 50.4 50.2 1; Z
Permanent opening: bg p; s 86 6 7 5 a; s 0 0 22 2 a; s 0 0 2.6 16 a; s 78 98 22 2 a; s 97.4 84 2.6 16 a; s 0 0 100 51.1 b; p 10 5.1 80 40.9; H 6 53.1 88 9.8 12.5 i U c; J 6 63.9 57 29.1 2; Q 68 63.9 26 22 3.7 k; Z
Large work: bg p; p 26.1 5 21.1 61.7; s 5 5 21.1 61.7 i; p 10 35.9 11.1 23.4 b; H 52.2 5 42.8 14.2 8.2 a U; J 52.2 21.2 42.8 71.8 1; Z
`);

  F("wellness", "Slow living", "Modern", "Slow living: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f5f1ea","#26352f","#7f9c8b","#d4a373"],"head":"Italiana","body":"Manrope","shelf":"modern"},
`
Warm stretch: p 0 0 100 100 d; s -2 80 22 15 p leaf; s 72 88 14 10 p leaf @60; M 6 5.7 84.7 9.3 i bx=b; H 5.5 72 88.9 15.6 12.4 k bx=b; L 0 62 21.2 32 12 3.6 w
Easy balance: bg b; M 32 3.4 64 13.4 k c; p 41 18.4 46.1 42.9 r; s 32 45 15.4 12.9 p circ; H 32 62.9 64 22.2 16.5 i U c; L 0 3 28.6 26 14 3.9 k; L 1 3 57.3 26 14 3.4 k; K 5 95 60 3.6 2.4 k
Restful walk: p 0 0 100 100 m; s 22.2 12.7 90 64 b ring; s 24.2 59.7 44 31 b ring; M 6 7.2 61.9 11.2 b bx=i; H 9.5 69.7 81 15.3 14 w bx=k U; L 0 5 21.5 32 12 3.2 w
Open walk: bg b; H 4 3.1 64.3 11.3 15.8 i; M 4 16 64.3 13.8 i; p 13 31.4 46.3 49.6 r; s 4 62.2 15.4 14.9 p circ; L 0 71.3 7.7 25.7 14 3.7 i r; L 1 71.3 46.9 25.7 14 3.4 i r; L 0 5 82.6 42 14.4 3 i; L 1 53 82.6 42 14.4 3 i r
Gentle stretch: p 0 0 100 100 m; s 80 8 22 15 p leaf; s 72 2 14 10 p leaf @60; M 6 8.8 50.2 12.6 i bx=b; H 39 64.6 57 19.3 10.5 a bx=k; L 0 62 32.9 32 12 3.8 w
Restful pause: p 0 0 100 100; s 0 76 100 24 i sunrise a70; M 6 6.9 84.9 12 i bx=b; H 4 64.7 80.4 17 9.4 k bx=b U; L 0 5 22.1 32 12 4.2 w
Unhurried ritual: p 0 0 100 100; s 0 86 100 14 i wave a85; M 6 8.6 71.6 11.6 k bx=b; H 26.5 52.7 47 15.7 13.6 w bx=i U
Gentle evening: p 0 0 100 100 d; s -10 79 40 28 p circ; M 6 7.2 57.2 12.7 i bx=a; H 4 57 63.1 16.7 13.2 p bx=i
Gentle nest: bg p; s -3.5 28.9 90 64 b ring; s 20.4 61.9 44 31 b ring; H 4 3.2 67.6 13.6 18 k; p 12 18.4 80.5 57.9 d; M 4 77.9 92 11.1 k
Breathing bath: p 0 0 100 100 m; s 70 3.1 40 28 b circ; M 6 75.2 79.2 10.7 p bx=i; H 4 16.7 70.4 20.4 13.7 k bx=b
Warm practice: bg b; M 4 4.7 92 9.3 i c; p 0 15.6 46 27.6; p 52 24.5 48 25.6 m; p 14 46.1 44 18.7; H 6.5 66.4 86.9 22.4 18.6 k U c
Morning rest: bg p; s 22.7 6.5 90 64 i ring; s 54.6 43.7 44 31 i ring; M 4 4 92 13.4 k c; p 14 19 72 54.9 r; s 0 53 24 16.5 i circ; H 12.5 75.5 74.9 12.5 15.1 i c
`, `
Warm rest: bg p; s 25.8 32.4 90 64 a ring; s 58.3 47.8 44 31 a ring; H 6 4 88 12.8 11.7 i; p 6 18.8 34.2 19.3; p 44.7 25 35.7 17.9 m; p 16.4 40.1 32.7 13.1; J 6 55.7 88 37.3 2; Z
Morning stretch: bg p; s 27.4 2.1 90 64 b ring; s 59.8 57.2 44 31 b ring; p 61 5 28.4 84.3 r; s 55.5 57.3 9.5 25.3 b circ; H 5 5 45.5 17.3 9.8 i; D 5 24.3 45.5 10 3 k; J 5 36.3 45.5 56.7 1; Z
Tidal ritual: bg p; s -4.1 10.7 90 64 a ring; s 40.7 54.4 44 31 a ring; s -2 17.9 104 11.9 i @-12; p 18.3 6.4 63.4 34.8 b @5; H 6 45.6 88 10.9 10.8 k U; J 6 57.5 88 35.5 2; Z
Soft ritual: bg p; s 19.4 2.6 90 64 a ring; s 28.4 67 44 31 a ring; p 0 0.7 54 16.7 b @-7; p 44 8.1 54 16.7 b @6; p 10 19.2 54 16.7 b @-3; H 6 39 88 13.8 12.9 i c; D 6 53.8 88 5.5 2.9 i c; J 6 60.8 88 32.2 2; Z
Quiet balance: bg p; s 0.3 10.8 90 64 i ring; s 35.4 63.3 44 31 i ring; s 70 8.6 40 28 b circ; s -2 20.6 104 14.2 i @-18; p 18.3 6.8 63.4 41.7 b @-5; H 6 53.4 88 10.1 12.2 k; J 6 64.5 57 28.5 2; O 68 64.5 26 22 2.4 i; Z
Easy bath: bg p; s 14.5 2.7 90 64 b ring; s 45.9 57.4 44 31 b ring; H 6 4 88 16 10.2 k; J 6 21.5 57 33 2; D 68 21.5 26 20 3 k; p 0 56.5 40.5 19.9; p 45.8 62.9 42.2 18.5 m; p 12.3 78.5 38.7 13.5
Breathing practice: bg p; s 5.2 32.5 90 64 a ring; s 46.9 65.9 44 31 a ring; p 5 5 16.7 36.6; p 23.9 16.8 17.5 34 m; p 10.1 45.5 16 24.9; H 46.4 5 48.6 17.8 7.4 k; O 46.4 24.8 48.6 10 2.4 i; J 46.4 36.8 48.6 56.2 1; Z
Tidal pause: bg p; s -2 80 22 15 b leaf; s 6 2 14 10 b leaf @60; s 28.8 15.6 90 64 a ring; s 40.1 67.9 44 31 a ring; p 17.4 5 29 73.8; p 5 5 10.4 23.7 m; p 5 30.1 10.4 23.7 m; p 5 55.1 10.4 23.7 m; H 51.4 5 43.6 17.2 10.9 i U; Q 51.4 24.2 43.6 10 4.7 k; J 51.4 36.2 43.6 56.8 1; Z
Unhurried bath: bg p; s 15.8 16.1 90 64 i ring; s 48.3 49.8 44 31 i ring; p 59.8 5 6.1 68.2; p 67.1 5 6.1 68.2 m; p 74.4 5 6.1 68.2; p 81.6 5 6.1 68.2 m; p 88.9 5 6.1 68.2; H 5 5 49.8 23.4 7.6 i; K 5 30.4 49.8 10 2.6 i; J 5 42.4 49.8 50.6 1; Z
Restful habit: bg p; s -14.1 39.8 90 64 b ring; s 45 63.9 44 31 b ring; s 0 0 100 36.3 b; p 10 3.6 80 29 a; H 6 38.3 88 12.6 9.4 i U; J 6 51.9 88 41.1 2; Z
Warm balance: bg p; s 0 76 100 24 b sunrise a70; s 24.8 26.1 90 64 b ring; s 45.5 59.5 44 31 b ring; H 6 4 88 16 11.5 i c; J 6 21.5 57 34.7 2; Q 68 21.5 26 20 4 i; p 39.4 58.2 54.6 21; s 6 58.2 31.4 21 b; p 6 80.7 88 11.3
Soft reset: bg p; s 10.5 13.6 90 64 b ring; s 45.7 42.9 44 31 b ring; p 0 0 46 29.8; p 52 9.6 48 27.7 m; p 14 33 44 20.2; H 6 55.2 88 12.4 11.3 i U; J 6 68.6 88 24.4 2; Z
Soft practice: bg p; s -14.8 0.7 90 64 a ring; s 47.4 54.1 44 31 a ring; H 6 4 88 13.7 17 k U; s 6 19.7 70.4 24.9 b; p 20.1 24.7 42.2 14.9; J 6 47.1 88 45.9 2; Z
`);

  F("street", "Street paper", "Modern", "Street paper: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f0ede5","#101010","#f72585","#4cc9f0"],"head":"Rubik Mono One","body":"Inter","shelf":"modern"},
`
Bridge scene: p 0 0 100 100; s 0 0 100 9 p checker a90; M 6 75.6 87.6 11.5 i bx=b; H 21.2 38.9 57.7 16.8 13.6 i bx=b; L 0 5 61.5 32 12 3.3 w
Lower run: bg i; s 0 97 100 3 a; H 20.2 3.1 75.8 16.7 10.4 p r; M 4 21.4 92 11.5 p r; s 10 38.5 80 41.8 p @6; p 10 38.5 80 41.8 b @-6; D 25 85.9 70 11.1 2.8 b c
Rooftop spot: bg i; s 2 35.8 24 17 p burst a92; s 94 0 2.4 100 p; s 90.4 0 1.2 100 p; M 4 4.9 92 10.6 w r; s 6.3 17.1 83.6 41.8 k; p 13.3 18.7 69.6 18.5; p 13.3 38.8 69.6 18.5 m; H 23.8 60.5 72.2 21.6 13.7 a U r; D 25 83.7 70 13.3 2.8 a c
Rooftop lane: bg p; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; s 0 0 100 9 a checker a90; s 12.5 3.3 77 46.1 k; p 19.5 4.9 63 13.2; p 19.5 19.7 63 13.2 m; p 19.5 34.6 63 13.2; M 4 51 92 12.3 i c; H 16.8 64.9 66.5 15.4 17 i c; K 5 95 60 3.6 2.4 k
Subway drop: bg a; s -10 41.8 120 9.3 p @-16; M 4 3.7 92 12.5 k; p 12 17.8 18.7 32.2; p 31.9 22.4 18.7 32.2 m; p 51.8 27 18.7 32.2; p 71.6 31.6 18.7 32.2 m; H 4 65.4 74.6 13.4 9.2 i; D 25 80.4 70 16.6 2.8 i
Late beat: p 0 0 100 100; s 0 0 100 9 p checker a90; M 6 79 70.2 12.9 i bx=a; H 34.8 27.5 61.2 20.4 10.6 b bx=i U
Subway scene: p 0 0 100 100; s 0 0 100 9 p checker a90; M 6 80.4 52.3 12.9 w bx=i; H 4 13.8 55.3 20.4 9.1 k bx=b
Kerb drop: bg i; s 0 4.9 100 40.9 k; p 7 6.5 86 11.5; p 7 19.6 86 11.5 m; p 7 32.7 86 11.5; H 4 47.4 66.6 19.8 17.2 p; M 4 68.8 92 12.4 b; L 0 5 82.8 42 14.2 3 w; L 1 53 82.8 42 14.2 3 w r
Lower drop: p 0 0 100 100; s 0 0 100 9 p checker a90; M 6 3.5 59.2 9.8 b bx=i; H 16.5 55.9 79.5 15.4 13.7 k bx=a
Kerb crew: bg p; s 0 0 100 3 b; M 32.8 3.9 63.2 12.9 k; p 41.6 18.4 45.5 56 r; s 32.8 53.1 15.2 16.8 i circ; H 32.8 76 63.2 13.7 16.6 i U; L 0 3 15 26.8 14 4.2 k; L 1 3 38.7 26.8 14 3.5 k; L 2 3 62.3 26.8 14 4.1 k
Bridge lane: bg a; s 0 0 100 3 p; s 3.8 24 90.6 16.7 i @-18; p 22.2 7.8 53.7 49.1 b @5; M 4 61.9 92 11.1 w r; H 27.7 74.6 68.3 13.4 11.7 w r; D 25 89.6 70 7.4 2.8 k
Block stoop: bg i; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; H 4 4.1 70.1 19.9 19.9 p; p 8.9 25.6 15.5 46.2; p 25.6 25.6 15.5 46.2 m; p 42.2 25.6 15.5 46.2; p 58.9 25.6 15.5 46.2 m; p 75.5 25.6 15.5 46.2; M 4 73.4 92 11.3 b; L 0 5 86.3 42 10.7 3 w; L 1 53 86.3 42 10.7 3 w r
Corner drop: p 0 0 100 100 m; s 0 0 2.4 100 b; s 3.6 0 1.2 100 b; M 6 7 77.3 12.2 k bx=p; H 12.6 62.1 74.7 19.7 10.9 w bx=k U; L 0 62 28.5 32 12 4.1 w
`, `
Mural spot: bg p; s 2 17.4 24 17 i burst a92; s 6 4 88 30.3 k; p 13 5.6 74 8; p 13 15.2 74 8 m; p 13 24.7 74 8; H 6 36.3 88 11.6 11 k c; D 6 48.9 88 5.5 2.9 i c; J 6 55.9 57 37.1 2; O 68 55.9 26 22 2.4 i; Z
Kerb shift: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; p 6 4 16.6 30.5; p 23.8 9.1 16.6 30.5 m; p 41.7 14.2 16.6 30.5; p 59.5 19.2 16.6 30.5 m; p 77.4 24.3 16.6 30.5; H 6 56.8 88 12.7 9.1 k; J 6 70.5 57 22.5 2; D 68 70.5 26 22 3 i; Z
Subway stoop: bg i; s 0 0 100 3 b; K 6 4 88 3.4 2.3 a; H 6 8 88 13.1 11.3 p; s 14 23.1 72.8 43.3 k; p 21 24.7 58.8 19.3; p 21 45.6 58.8 19.3 m; J 6 68.9 88 24.1 3; Z
Mural lane: bg p; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 6 4 35.2 44.7; s 41.2 4 52.8 44.7 b; p 46.2 17.4 42.8 17 b; H 6 50.7 88 12.7 9.4 k; J 6 64.4 57 28.6 2; Q 68 64.4 26 22 4 k; Z
Mural stoop: bg i; s 6 4 88 53.6 k; p 13 5.6 74 15.7; p 13 22.9 74 15.7 m; p 13 40.3 74 15.7; H 6 59.6 88 8.6 12.8 b U; J 6 69.2 88 23.8 3; Z
Corner shift: bg i; s 0 0 100 9 a checker a90; p 50 4 44 40.8; s 6 4 44 40.8 a; p 11 24.4 34 15.5 b; H 6 46.8 88 11.4 11.4 a; J 6 59.2 57 33.8 2; Q 68 59.2 26 22 4.2 p; Z
Bridge tag: bg p; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 52.9 5 24.4 30.5; p 78.8 5 16.2 30.5 m; p 52.9 37 13 34.2; p 67.4 37 13 34.2 d; p 82 37 13 34.2; H 5 5 42.9 14.6 8.2 k U; Q 5 21.6 42.9 10 3.9 i; J 5 33.6 42.9 59.4 1; Z
Lower stoop: bg i; p 6 4 35.2 48; s 41.2 4 52.8 48 p; p 46.2 13.6 42.8 18.2 b; H 6 54 88 13.2 9.4 a; D 6 68.2 88 5.5 2.9 b; J 6 75.2 88 17.8 2; Z
Mural shift: bg i; p 0 15.9 24.1 37; p 25.3 10.6 24.1 37 m; p 50.6 5.3 24.1 37; p 75.9 0 24.1 37 m; H 6 54.9 88 12.9 12.2 a U c; D 6 68.8 88 5.5 2.9 b c; J 6 75.8 57 17.2 2; O 68 75.8 26 17.2 2.4 b; Z
Market crew: bg i; s 2 9.5 24 17 a burst a92; p 6 4 54.6 26.2; s 62.6 4 31.4 26.2 a; p 6 31.7 88 14.6; H 6 48.3 88 13.8 11 w; D 6 63.1 88 5.5 2.9 p; J 6 70.1 88 22.9 2; Z
Market drop: bg i; s 0 0 100 3 b; p 57.5 5 21.8 23; p 80.8 5 14.3 23 m; p 57.5 29.5 11.5 25.5; p 70.5 29.5 11.5 25.5 d; p 83.5 29.5 11.5 25.5; H 5 5 47.5 17.8 9.9 a; Q 5 24.8 47.5 10 3.7 w; Q 57.5 58 37.5 14 5 w; J 5 36.8 47.5 56.2 1; Z
Night crew: bg i; s 0 0 100 3 b; s 2 67.3 24 17 a burst a92; s 5 5 39.4 63.5 k; p 12 6.6 25.4 19; p 12 27.2 25.4 19 m; p 12 47.9 25.4 19; H 49.4 5 45.6 23.7 11.3 b U; K 49.4 30.7 45.6 10 2.6 w; J 49.4 42.7 45.6 50.3 1; Z
`);

  F("motor", "Motor journal", "Modern", "Motor journal: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f3efe6","#111418","#c1121f","#ffb703"],"head":"Bebas Neue","body":"Work Sans","shelf":"modern"},
`
Mountain lap: p 0 0 100 100; s 0 97 100 3 a; M 6 74.9 72.7 11.8 a bx=p; H 41.3 12.8 54.7 15.6 11.2 b bx=k U; L 0 5 60.8 32 12 3.6 w
Night garage: p 0 0 100 100; s 0 91 100 9 b checker a90; M 6 79.2 70.8 10.9 w bx=i; H 33.3 32.3 62.7 17.9 10.8 b bx=k; L 0 5 54.8 32 12 3.3 w
Open piston: bg a; s 0 0 2.4 100 b; s 3.6 0 1.2 100 b; s -1 21 98.7 13.9 i @-18; p 18.6 7.6 59.5 40.7 b @-5; H 5 52.6 89.9 17 15.9 w U c; M 4 71.2 92 12.2 w c; L 0 5 85 42 12 3 w; L 1 53 85 42 12 3 w r
Classic bonnet: bg a; s 0 97 100 3 b; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; M 4 4.4 65.5 11.6 p; s 4 17.6 65.5 53.6 k; p 11 19.2 51.5 24.4; p 11 45.2 51.5 24.4 m; H 4 72.8 65.5 19.1 15.6 w; L 0 72.5 16.4 24.5 14 4.4 p r; L 1 72.5 39.6 24.5 14 4 p r; L 2 72.5 62.8 24.5 14 4.1 p r
Twin bonnet: bg a; s 0 0 100 9 p checker a90; p 30.4 3.8 65.6 42; M 30.4 47.4 65.6 9.8 b; H 30.4 58.8 65.6 17.7 16.6 w; L 0 3 25.6 24.4 14 3.6 w; L 0 5 78.1 42 18.9 3 w; L 1 53 78.1 42 18.9 3 w r
Chrome torque: bg p; M 31.9 3.9 64.1 11.1 k; p 58.5 16.6 37.5 54.8; p 31.9 16.6 24.6 26.7 m; p 31.9 44.7 24.6 26.7; H 31.9 73 64.1 17.4 16.9 i; L 0 3 14.7 25.9 14 3.9 i; L 1 3 50.3 25.9 14 3.3 i; K 5 95 60 3.6 2.4 i
Chrome lap: bg p; H 19.7 4.3 76.3 11.1 9.3 a r; M 4 17 92 9.5 k r; p 37.5 28.1 48.9 30.7; s 7.6 28.1 27.9 30.7 a; p 7.6 60.3 78.8 17.3
Long road: p 0 0 100 100 d; s 0 0 100 9 b checker a90; M 6 5.1 60.6 10.9 w bx=i; H 4 52.1 49.8 18.1 10 p bx=k U; L 0 62 28.8 32 12 4.1 w
Chrome mile: bg i; s 0 0 100 3 p; H 30.2 3.4 65.8 17.3 12 p U r; M 4 22.3 92 12.3 b r; s 5.6 36.2 82.2 47 k; p 12.6 37.8 68.2 13.5; p 12.6 52.9 68.2 13.5 m; p 12.6 68.1 68.2 13.5
Coastal garage: bg p; s 0 0 2.4 100 i; s 3.6 0 1.2 100 i; M 4 3.8 60.2 10.5 k; H 4 15.9 60.2 14.5 15.3 i U; p 26.9 32 37.3 33.9; s 4 32 20.9 33.9 a; p 4 67.4 60.2 19.2 d; L 0 67.2 19.2 29.8 14 4.2 a r; L 1 67.2 52.6 29.8 14 3.2 a r; D 5 88.2 70 8.8 2.8 a c
Classic piston: bg a; s 76 74 21 15 i badge; M 4 4.4 92 11.4 b c; p 4.4 17.4 77.7 12; p 12.6 30.8 77.7 12 m; p 4.4 44.3 77.7 12; H 20.7 57.9 58.6 22.6 18.5 b U c
Flat road: p 0 0 100 100; s 76 14 21 15 a badge; M 6 74.4 57.1 10.8 i bx=b; H 4 33.7 79.7 19.5 13.7 i bx=b U; L 0 62 56.6 32 12 3.4 w
`, `
Mountain engine: bg i; s 2 30 9 5 b tri @90; s 2 36 9 5 b tri @90; s 2 42 9 5 b tri @90; p 79.4 5 15.6 80.2; s 56.1 5 23.3 80.2 p; p 61.1 21 13.3 30.5 b; H 5 5 46.1 12.5 9.2 p; O 5 19.5 46.1 10 2.4 w; J 5 31.5 46.1 61.5 1; Z
Night engine: bg i; p 73.7 5 21.3 66.8; s 52.4 5 21.3 66.8 p; p 57.4 18.4 11.3 25.4 b; H 5 5 42.4 15.4 11 p U; K 5 22.4 42.4 10 2.6 b; J 5 34.4 42.4 58.6 1; Z
Mountain mile: bg p; s 2 30 9 5 i tri @90; s 88 36 9 5 i tri @90; s 88 42 9 5 i tri @90; p 0 2 25.5 45 b @-7; p 20.8 22 25.5 45 b @6; p 4.7 52 25.5 45 b @-3; H 52.2 5 42.8 15.1 8.7 k U; Q 52.2 22.1 42.8 10 4.4 i; J 52.2 34.1 42.8 58.9 1; Z
Dirt drive: bg p; p 78.2 5 16.8 79.1; s 53 5 25.2 79.1 a; p 58 36.6 15.2 30.1 b; H 5 5 43 13.9 10.6 k U; K 5 20.9 43 10 2.6 k; J 5 32.9 43 60.1 1; Z
Classic mile: bg i; K 6 4 88 3.4 2.3 b c; H 6 8 88 10.1 16.9 w U c; p 0 20.1 40 39.9; s 40 20.1 60 39.9 a; p 45 24.1 50 15.2 b; J 6 62.5 88 30.5 3; Z
Dirt circuit: bg i; s 0 0 2.4 100 p; s 3.6 0 1.2 100 p; s -8 11.8 116 10.1 b @-12; p 14 2 72 29.6 b; H 6 35.6 88 8.6 9.8 w; D 6 45.2 88 5.5 2.9 w; J 6 52.2 57 40.8 2; Q 68 52.2 26 22 4.7 w; Z
Mountain torque: bg p; p 0 0 60 43.9; s 60 0 40 43.9 a; p 65 17.6 30 16.7 b; H 6 45.9 88 10 12.9 a U; J 6 56.9 57 36.1 2; Q 68 56.9 26 22 4.3 a; Z
Twin torque: bg i; s 88 30 9 5 p tri @90; s 88 36 9 5 p tri @90; s 88 42 9 5 p tri @90; H 6 4 88 13.2 10.5 b; J 6 18.7 88 25.8 2; p 6 46.5 54.6 28.2; s 62.6 46.5 31.4 28.2 b; p 6 76.2 88 15.8 d
Late rally: bg i; K 6 4 88 3.4 2.3 p c; H 6 8 88 11.2 8.1 p U c; p 60 21.2 40 32.2; s 0 21.2 60 32.2 p; p 5 30.9 50 12.2 b; J 6 55.9 88 37.1 2; Z
Chrome road: bg i; s 24 0 51.9 36.7 p circ; p 28.7 3.3 42.6 30.1 o; s 20 -3 59.9 42.7 p ring; H 6 38.7 88 10.8 11 p; J 6 50.5 57 42.5 2; K 68 50.5 26 22 2.6 b; Z
Coastal circuit: bg i; K 6 4 88 3.4 2.3 w c; H 6 8 88 17.1 12.7 w c; p 6 27.1 34.2 40.1; s 40.2 27.1 34.2 40.1 p; p 45.2 39.1 24.2 15.2 b; J 6 69.7 88 23.3 3; Z
Restored torque: bg i; p 25.5 5 13.7 61.3; s 5 5 20.5 61.3 a; p 10 23.4 10.5 23.3 b; H 44.2 5 50.8 15.2 8.1 b; D 44.2 22.2 50.8 10 3 p; J 44.2 34.2 50.8 58.8 1; Z
Twin rally: bg p; K 6 4 88 3.4 2.3 i; H 6 8 88 11 8.4 a U; p 60 21 40 42.1; s 0 21 60 42.1 a; p 5 37.8 50 16 b; J 6 65.6 88 27.4 2; Z
`);

  F("cinema", "Screen weekly", "Modern", "Screen weekly: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f5ecd9","#13100e","#9b111e","#d4af37"],"head":"Limelight","body":"Merriweather","shelf":"modern"},
`
Technicolour scene: p 0 0 100 100; s 82 86 14 10 b star; M 6 7.7 56.2 10.6 p bx=i; H 4 55.6 46 18 14.5 b bx=k; L 0 5 22.4 32 12 3.3 w
Silent screening: bg i; s 82 86 14 10 a star; M 4 4.4 92 12.3 p r; H 37.9 18.3 58.1 13.7 9.8 w r; p 0 33.6 32 46.4 m; p 34 38 32 46.4; p 68 42.4 32 46.4; I 4 95 40 3.4 p c
Final picture: p 0 0 100 100 d; s 82 2 14 10 i star; M 6 76.1 51.1 11 w bx=a; H 37.8 6.7 58.2 20.1 11.9 w bx=i U; L 0 5 56.5 32 12 3.1 w
Lost picture: p 0 0 100 100 d; s 3 2 14 10 a star; M 6 6.7 61.3 11.7 a bx=p; H 22.4 67.5 73.6 19.6 10.2 w bx=i U; L 0 62 24.5 32 12 3.9 w
Technicolour matinee: bg i; s 5.6 3.8 81.5 46.5 k; p 12.6 5.4 67.5 13.4; p 12.6 20.4 67.5 13.4 m; p 12.6 35.3 67.5 13.4; H 26 51.9 70 18.6 16.4 w r; M 4 72.1 92 10.2 b r; L 0 5 83.9 42 13.1 3 w; L 1 53 83.9 42 13.1 3 w r
Technicolour premiere: p 0 0 100 100; s 5 10.5 90 64 p rays a45; M 6 5.2 77.3 11.7 a bx=b; H 23.7 53.1 72.3 18.3 9.7 k bx=p
Midnight take: bg p; M 4 3.9 92 13.2 k r; H 10.2 18.7 85.8 12.1 10.3 k U r; s 0 32.4 100 50.6 k; p 7 34 86 22.9; p 7 58.5 86 22.9 m; L 0 5 84.6 42 12.4 3 k; L 1 53 84.6 42 12.4 3 k r
Silent scene: bg i; H 4 4.7 62 15.2 9.2 w U c; s 4 21.5 62 53.5 k; p 11 23.1 48 24.4; p 11 49.1 48 24.4 m; M 4 76.6 62 13.5 p c; s 67.5 0 32.5 100 b; L 0 69 8.7 28 14 3.5 a
Midnight scene: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; H 9.7 3.3 80.6 11.1 11.4 p c; M 4 16 92 12.1 b c; s 0 29.7 100 61.4 k; p 7 31.3 86 18.3; p 7 51.2 86 18.3 m; p 7 71.2 86 18.3
Final cast: p 0 0 100 100 d; s 5 2.4 90 0.4 i; s 5 97 90 0.4 i; M 6 74.5 74.4 12 w bx=a; H 4 33.7 75.4 14.7 11.4 w bx=a U; L 0 62 55.7 32 12 4 w
Velvet premiere: bg i; s 2 1.4 96 97.2 p frame2; p 7.7 5.7 80.7 47.4 b; M 4 56.2 92 13.9 w; H 4 71.7 78 11.4 17.6 w; L 0 5 84.7 42 12.3 3 w; L 1 53 84.7 42 12.3 3 w r
Silver credit: bg i; s 2 1.4 96 97.2 b frame2; s 3 86 14 10 a star; M 32.7 3.4 63.3 11.1 b r; H 32.7 16.1 63.3 19.9 16.2 p U r; p 32.7 37.6 63.3 46.6 f; L 0 3 23.8 26.7 14 3.9 b; L 1 3 54.9 26.7 14 4.2 b
Closing cast: bg i; s 2 1.4 96 97.2 b frame2; M 4 4.3 92 9.3 p r; p 2 16.7 96 58.7 b; H 25.1 78.5 70.9 13 10.6 w U r; K 5 95 60 3.6 2.4 w
`, `
Velvet close-up: bg i; s 2 1.4 96 97.2 p frame2; H 6 4 88 11 10.1 w; J 6 16.5 88 30.6 2; p 32.4 49.1 61.6 42.9; p 6 49.1 24.4 13.4 m; p 6 63.9 24.4 13.4 m; p 6 78.6 24.4 13.4 m
Silver marquee: bg i; s 2 1.4 96 97.2 p frame2; H 6 4 88 16.8 15.5 p U; s 6 38 84 13 a @18; p 23.5 25.4 49 38.2 b @-5; J 6 68.7 88 24.3 2; Z
Velvet take: bg i; p 5 5 11 41.6; p 18 9 11 41.6; p 31.1 12.9 11 41.6; H 47.1 5 47.9 19.7 11.9 p; Q 47.1 26.7 47.9 10 4.6 w; D 5 57.5 37.1 14 3 b; J 47.1 38.7 47.9 54.3 1; Z
Second close-up: bg i; s 0 0 100 44.4 k; p 7 1.6 86 12.7; p 7 15.9 86 12.7 m; p 7 30.1 86 12.7; H 6 46.4 88 12.9 9.3 p c; D 6 60.3 88 5.5 2.9 p c; J 6 67.3 88 25.7 2; Z
Technicolour cast: bg i; K 6 4 88 3.4 2.3 w c; H 6 8 88 10 14.6 b c; s 0 20 100 42.5 k; p 7 21.6 86 18.9; p 7 42.1 86 18.9 m; J 6 65 88 28 3; Z
Midnight matinee: bg i; s 2 1.4 96 97.2 p frame2; K 6 4 88 3.4 2.3 w c; H 6 8 88 17.2 15.4 w c; p 6 27.2 48.2 20.3; s 56.2 27.2 27.5 20.3 a; p 6 49 77.7 10.9; J 6 62.4 88 30.6 2; Z
Velvet cast: bg i; s 2 1.4 96 97.2 a frame2; K 6 4 88 3.4 2.3 b; H 6 8 88 10.1 16.2 w U; p 52.6 20.1 31.1 23.5; s 6 20.1 46.6 23.5 b; p 11 27.2 36.6 8.9 b; J 6 46.1 88 46.9 3; Z
Lost marquee: bg i; s 2 1.4 96 97.2 a frame2; p 6 18.3 16.6 21.5; p 23.8 14.7 16.6 21.5 m; p 41.7 11.2 16.6 21.5; p 59.5 7.6 16.6 21.5 m; p 77.4 4 16.6 21.5; H 6 41.8 88 9.9 9.3 w; D 6 52.7 88 5.5 2.9 p; J 6 59.7 57 33.3 2; K 68 59.7 26 22 2.6 p; Z
Opening marquee: bg i; s 2 1.4 96 97.2 p frame2; s 51.3 11 30 69.3 a; p 57.3 5 30 67.8; H 5 5 42.2 19.3 8.9 w; Q 5 26.3 42.2 10 4 b; J 5 38.3 42.2 54.7 1; Z
Final marquee: bg i; s 2 1.4 96 97.2 a frame2; p 6 11.9 28 41.3 m; p 36 7.9 28 41.3; p 66 4 28 41.3; H 6 55.2 88 13.7 12.9 b; J 6 69.9 57 23.1 2; D 68 69.9 26 22 3 w; Z
Silver picture: bg i; s 82 2 14 10 b star; p 54.5 5 19.7 29; s 75.4 5 19.7 29 b; p 54.5 34.9 19.7 29; p 75.4 34.9 19.7 29; H 5 5 44.5 19.3 8.3 b; Q 5 26.3 44.5 10 4.6 b; K 54.5 66.9 40.5 14 2.6 w; J 5 38.3 44.5 54.7 1; Z
Double screening: bg i; s 2 1.4 96 97.2 b frame2; s 82 86 14 10 p star; p 57.3 5 37.7 54 o; H 5 5 47.3 13.5 9.4 w; Q 57.3 62 37.7 14 4.3 b; J 5 20.5 47.3 72.5 1; Z
`);

  F("cafe", "Café culture", "Modern", "Café culture: composed for MosaicScope from general design practice for this kind of magazine.",
    {"pal":["#f6eee3","#2b1a12","#a65a36","#3d6b66"],"head":"Caveat","body":"Lora","shelf":"modern"},
`
Roasted counter: bg p; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 20.7 40 40 28 i ring; M 4 4.5 92 9.1 a; p 0 16.3 54 24.2 b @-7; p 44 27 54 24.2 b @6; p 10 43.2 54 24.2 b @-3; H 4 70.6 78.7 13.3 17.5 b U
Sunday counter: bg a; s 0 0 2.4 100 p; s 3.6 0 1.2 100 p; s 70 76.1 40 28 p circ; M 4 3.8 92 13.9 k; H 4 19.3 77.8 19.7 15.3 p U; p 19.5 40.6 65.4 44.3 a; I 4 95 40 3.4 w
Roasted roast: bg p; s 5 2.4 90 0.4 b; s 5 97 90 0.4 b; M 33.2 4.9 62.8 11.7 i; p 33.2 19.1 33.9 20.1 b @-7; p 60.8 28 33.9 20.1 b @6; p 39.5 41.4 33.9 20.1 b @-3; H 33.2 64.4 62.8 12.2 15.3 b; L 0 3 7.6 27.2 14 4 b; L 0 5 78.2 42 18.8 3 b; L 1 53 78.2 42 18.8 3 b r
Crowded counter: bg i; M 37 4.8 59 9.2 p; p 37 15.6 59 45.8; H 37 63 59 20.3 12.4 p; L 0 3 11 31 14 4.1 p; L 1 3 36 31 14 3.4 p; L 2 3 61 31 14 3.8 p; K 5 95 60 3.6 2.4 p
Slow crema: bg i; s 5 2.4 90 0.4 a; s 5 97 90 0.4 a; s 50 47.2 40 28 b ring; p 4 3.1 64.1 47.5 o; H 4 52.2 64.1 22 9.5 p c; M 4 75.8 64.1 12.9 w c; L 0 71.1 13.8 25.9 14 3.9 p r
Window counter: bg i; M 4 4.2 92 11.2 w c; p 0 17.9 54 20.4 b @-7; p 44 27 54 20.4 b @6; p 10 40.6 54 20.4 b @-3; H 14.9 64 70.2 17 17.9 w U c
Neighbour table: p 0 0 100 100; s 0 0 100 5 a scallop @180; s 0 95 100 5 a scallop; M 6 4.8 74.9 9.9 i bx=p; H 21.4 64.4 57.3 14.4 12.9 w bx=k U; L 0 5 18.1 32 12 3.4 w
Back-room chalkboard: p 0 0 100 100 m; s 94 0 2.4 100 a; s 90.4 0 1.2 100 a; M 6 77.1 85.2 10.9 w bx=i; H 6.6 19.5 89.4 18.2 10.2 p bx=i; L 0 5 55 32 12 3.1 w
Sunday booth: bg p; s -10 73.9 40 28 a circ; s 0 0 2.4 100 b; s 3.6 0 1.2 100 b; M 4 3.5 92 9.5 i r; p 14.9 16.1 71.2 52.6 b; H 33 71.8 63 13.1 17.2 k r
Slow chalkboard: bg a; s 94 0 2.4 100 p; s 90.4 0 1.2 100 p; p 23.8 3 64.3 45.5 o; M 4 50.1 92 12.3 p r; H 23.2 64 72.8 22.2 9.2 w U r
Crowded roast: bg a; s 94 0 2.4 100 i; s 90.4 0 1.2 100 i; M 4 4.7 92 13.5 w; p 0 19.8 100 47.6; H 4 69 65.7 14.5 12.9 p; L 0 5 85.1 42 11.9 3 w; L 1 53 85.1 42 11.9 3 w r
Early bakery: bg a; s 52.9 14.9 40 28 p ring; M 31.9 3.7 64.1 9.8 w c; H 31.9 15.1 64.1 16.2 11.6 k c; p 32.1 32.9 63.5 44.9 o; s 0 0 30.4 100 i; L 0 3 6.1 25.9 14 3.8 w; L 1 3 46.1 25.9 14 4.4 w; I 56 95 40 3.4 p r
`, `
Roasted cup: bg i; p 0 0 62 27.2; s 64 0 36 27.2 a; p 0 28.7 100 15.2 d; H 6 45.9 88 9 12.7 w c; D 6 55.9 88 5.5 2.9 w c; J 6 62.9 88 30.1 2; Z
Second regular: bg i; s 0 0 2.4 100 p; s 3.6 0 1.2 100 p; p 54.9 5 18.4 35.5; p 75.8 16.4 19.2 33 m; p 60.5 44.3 17.6 24.1; H 5 5 44.9 12.9 8.4 w U; D 5 19.9 44.9 10 3 p; J 5 31.9 44.9 61.1 1; Z
Foggy counter: bg i; p 40 0 60 45.1; s 0 0 40 45.1 a; p 5 9 30 17.1 b; H 6 47.1 88 10.7 12.1 w c; D 6 58.8 88 5.5 2.9 w c; J 6 65.8 57 27.2 2; K 68 65.8 26 22 2.6 w; Z
Corner refill: bg p; K 6 4 88 3.4 2.3 i; H 6 8 88 16 10 k U; s 0 26 100 43.3 a; p 20 30.3 60 34.6 m; J 6 71.8 88 21.2 2; Z
Foggy booth: bg i; s 21.7 41.4 40 28 a ring; p 5 5 24.4 52.3; s 31.4 5 13 52.3 p; p 5 58.8 39.4 30.6; H 49.4 5 45.6 20.4 10.4 p; O 49.4 27.4 45.6 10 2.4 p; J 49.4 39.4 45.6 53.6 1; Z
Crowded cup: bg p; s 44.2 33.1 40 28 a ring; s 0 0 2.4 100 a; s 3.6 0 1.2 100 a; p 5 5 32.3 55.2 o; H 42.3 5 52.7 20.2 11.7 i U; K 42.3 27.2 52.7 10 2.6 k; O 5 63.2 32.3 14 2.4 k; J 42.3 39.2 52.7 53.8 2; Z
Neighbour pour: bg i; s 0 0 2.4 100 b; s 3.6 0 1.2 100 b; s 4.4 8 40 28 b ring; p 50 0 50 38.7; s 0 0 50 38.7 b; p 5 7.7 40 14.7 b; H 6 40.7 88 12.1 9.5 w; J 6 53.8 88 39.2 3; Z
Foggy pour: bg i; s 24.8 32.6 40 28 p ring; p 38 0 62 31.6; s 0 0 36 31.6 b; p 0 33.1 100 17.9; H 6 53 88 9.2 8.9 p; J 6 63.2 57 29.8 2; Q 68 63.2 26 22 3.9 p; Z
Small pour: bg p; s 40.3 47.3 40 28 i ring; p 0 0 45.9 100 o; H 50.9 5 44.1 19.2 9.1 b U; Q 50.9 26.2 44.1 10 4 i; J 50.9 38.2 44.1 54.8 1; Z
Corner roast: bg p; s 25.6 58.9 40 28 a ring; K 6 4 88 3.4 2.3 b c; H 6 8 88 15.7 13.1 i c; p 38 25.7 62 27; s 0 25.7 36 27 i; p 0 54.2 100 15.1; J 6 71.8 88 21.2 2; Z
Back-room refill: bg i; p 6 4.8 47.5 17.1 b @-7; p 44.7 12.3 47.5 17.1 b @6; p 14.8 23.7 47.5 17.1 b @-3; H 6 43.9 88 8.1 8.2 w; J 6 53 57 40 2; K 68 53 26 22 2.6 w; Z
Window crema: bg i; s 5 5 42 64.1 k; p 12 6.6 28 19.2; p 12 27.4 28 19.2 m; p 12 48.3 28 19.2; H 52 5 43 13.2 8.4 w; O 52 20.2 43 10 2.4 w; J 52 32.2 43 60.8 1; Z
Roasted crema: bg i; p 5 5 17 76.9; s 22 5 25.6 76.9 a; p 27 28.1 15.6 29.2 b; H 52.6 5 42.4 21.8 9.1 p; K 52.6 28.8 42.4 10 2.6 p; J 52.6 40.8 42.4 52.2 1; Z
`);
})();
