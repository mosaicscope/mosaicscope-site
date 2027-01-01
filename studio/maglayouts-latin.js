/* Latin American traditions. Format: see maglayouts.js */
(function () {
  'use strict';
  const F = window.StudioMagazineLayouts.family;

  F('brazil', 'Brazil: O Cruzeiro to Senhor', 'Brazil', 'O Cruzeiro (from 1928) made big picture features and photo sequences; Senhor (1959 to 1964) swapped the usual cover photograph for illustration and rich colour, with Carlos Scliar central to its art direction.',
    { pal: ['#f7edd8', '#1c1b16', '#e4572e', '#17806d'], head: 'Bricolage Grotesque', body: 'Merriweather' },
`
Painted Sr: bg a; s 12 22 50 60 b blob; s 40 10 46 40 p blob a80; p 30 32 48 48 a; M 5 3 40 16 k; I 60 92 36 4 k r
Wave walk: bg p; s -10 62 60 22 i hill; s 40 62 70 22 i hill; s -10 80 120 22 b hill; p 18 16 64 44 r; M 5 3 90 11 b c; H 5 87 90 10 8 p c
Fruit discs: bg b; s 4 20 46 32 a circ; s 50 34 46 32 p circ; p 20 46 46 32 o; M 5 4 90 12 p c; H 10 82 80 14 10 p c
Rio slabs: bg p; s 0 0 40 45 b; s 40 0 60 20 a; s 40 20 30 25 k; p 70 20 30 25 ; p 0 45 100 38 ; M 4 4 32 14 p; H 5 85 90 12 10 a
Illustrated giant: bg k; p 8 8 84 74 d; H 6 60 88 20 22 b c; M 10 84 80 11 p c
Carnival scatter: bg p; s 6 20 14 10 a star; s 80 16 12 8.5 b star; s 10 70 10 7 b circ; s 82 66 12 8.5 a diamond; s 72 82 16 11 b blob; p 20 24 60 56 o b; M 8 4 84 11 i c; H 8 84 62 12 9 a
Palm column: bg b; s 66 10 30 30 a leaf; s 70 34 30 30 p leaf a70; p 6 22 62 66 a; M 6 4 88 13 p; H 6 90 88 8 7 p
Weekly photo feature: p 3 2.2 94 60 b; s 3 66 30 31 k; M 36 66 60 11 i; H 36 80 60 16 10 a; I 5 69 26 6 p
Bossa type: bg p; M 5 5 90 9 k; H 5 20 66 14 12 a; H 5 36 66 14 12 b; H 5 52 66 14 12 k; p 74 20 21 46 m; p 5 70 90 26
Modernist curve: bg p; s 0 0 100 40 b half a90; p 12 20 76 48 a; M 6 72 88 16 k c; D 20 90 60 7 3 a c
`,
`
Picture sequence: p 0 0 33 30 m; p 33.5 0 33 30 m; p 67 0 33 30 m; H 6 34 88 14 11 a; J 6 52 43 41 1; p 51 52 43 41 ; Z
Curve feature: s 50 -14 66 46 a circ; H 6 40 34 30 11 i; p 46 36 48 58 a; J 6 74 34 20 1; O 58 8 36 8 2.4 p r; Z
Colour of the year: s 0 0 100 46 b; H 8 8 84 20 14 p c; D 20 30 60 10 3.2 p c; p 20 38 60 30 r; J 8 72 40 21 1; J 52 72 40 21 1; Z
Short fiction art: p 0 0 55 100 d; K 61 12 33 3 2.2 a; H 61 17 33 24 9 i; J 61 44 33 49 1; Z
Beach report: p 0 0 100 50 ; s -10 46 120 14 p hill; H 6 60 50 12 9 b; J 6 75 27 18 1; J 36.5 75 27 18 1; p 67 60 27 33 r; Z
Music of the hills: p 6 6 40 28 o; H 50 8 44 22 10 a; J 6 40 27 53 1; J 36.5 40 27 53 1; p 67 40 27 26 ; Q 67 70 27 22 4 b; Z
Tropical table: bg p; p 50 5 45 32 o; p 5 30 45 32 o; p 50 55 45 32 o; H 5 6 40 18 9 b; J 5 66 40 27 1; J 55 40 40 12 1; Z
Architect's city: H 6 5 88 16 15 k; s 6 24 88 10 a round; D 10 26 80 6 3 p c; p 6 38 88 36 m; J 6 78 88 15 3; Z
Side illustration: s 66 0 34 100 a; p 69 20 28 60 a; H 6 6 54 14 10 i; J 6 24 54 69 2; Z
Goodbye wave: bg b; s -10 55 120 60 a hill; H 10 10 80 16 14 p c; p 30 30 40 28 o; J 20 70 60 22 2
`);

  F('argentina', 'Argentina: satire and the news weekly', 'Argentina', 'Caras y Caretas (Buenos Aires, 1898) framed drawn satire with ornament and theatre colour; the later news weeklies ran dense columns under a hard, modern masthead.',
    { pal: ['#f2e7cd', '#20160f', '#9c1f2e', '#2f6690'], head: 'Yeseva One', body: 'Crimson Pro' },
`
Theatre arch: bg a; s 8 6 84 80 b arch; p 15 14 70 66 a; s 4 84 92 12 p round; M 10 86 80 8 a c; I 20 2 60 3 p c
Satire frame: bg p; s 4 3 92 4 a; s 4 93 92 4 a; p 8 10 52 44 o; H 62 12 32 40 10 a r; M 8 58 84 15 i; D 8 76 48 13 3.4 i; p 60 74 32 16
Curtain poster: s 0 0 100 100 b; s 0 0 14 100 a torn; p 22 22 70 56 o; M 20 4 76 12 p c; H 20 82 76 13 11 p c
Fileteado swirl: bg k; s 6 5 30 14 b leaf; s 64 5 30 14 b leaf; s 6 81 30 14 b leaf; s 64 81 30 14 b leaf; M 10 20 80 14 p c; p 22 38 56 34 a; H 14 75 72 7 6 p c
News cut: bg p; s 0 0 100 18 a; M 4 3 92 12 p; H 4 21 60 16 10 i; D 66 21 30 16 2.8 i; p 4 40 92 46 m; L 0 4 88 29 9 3.2 a; L 1 35.5 88 29 9 3.2 i; L 2 67 88 29 9 3.2 a
Two actors: bg b; s 0 0 100 30 k; M 5 3 90 14 p c; p 6 20 40 40 o; p 54 44 40 40 o; H 52 22 42 18 10 p; H 6 66 42 18 10 p r
Lunfardo: bg a; H 5 5 90 40 24 p; p 40 40 55 44 o m; M 5 86 90 11 p; D 5 48 32 28 3.2 p
Obelisk: bg b; s 42 20 16 68 p; s 42 14 16 6 p hill; p 12 44 76 30 ; M 5 2 90 10 p c; H 5 90 90 8 6 p c
Tango diagonal: bg k; s -20 40 150 26 a @-24; p 28 14 56 62 a; M 4 3 92 9 p; H 8 78 84 14 11 p @-6 c
Caricature head: bg p; s 24 16 52 36.7 a circ; p 27 18 46 32.4 o; p 36 50 28 30 ; M 5 2 90 11 i c; H 5 83 90 13 9 a c
`,
`
Dense weekly: H 5 4 90 10 9 i; J 5 17 21 76 1; J 28 17 21 76 1; J 51 17 21 40 1; p 51 60 44 33 m; J 74 17 21 40 1; Z
Satire column: p 6 6 36 50 a; Q 6 60 36 30 4.6 a; H 46 6 48 20 10 i; J 46 30 48 63 2; Z
Ornament quote: s 20 8 60 0.6 a; s 20 66 60 0.6 a; Q 14 14 72 46 8 a c; Y 30 70 40 4 2.6 i c; p 38 78 24 16 o; Z
Theatre review: p 0 0 100 44 d; s 42 40 16 8 b diamond; H 6 52 88 12 10 a c; J 10 68 38 25 1; J 52 68 38 25 1; Z
Race results: H 6 5 88 8 7 b; s 6 16 88 6 i; K 8 17.5 84 3.6 3 p; J 6 25 60 68 2; p 69 25 25 20 m; p 69 48 25 20 m; p 69 71 25 22 m; Z
Café conversation: p 6 5 88 34 r; H 6 43 40 24 9 a; s 50 43 0.4 50 i; J 54 43 40 50 1; J 6 70 40 23 1; Z
Portrait gallery: H 6 4 88 9 8 i c; p 10 17 22 30 o b; p 39 17 22 30 o b; p 68 17 22 30 o b; p 24 55 22 30 o b; p 54 55 22 30 o b; O 10 48 22 6 2.2 a c; O 39 48 22 6 2.2 a c; O 68 48 22 6 2.2 a c; O 24 86 22 6 2.2 a c; O 54 86 22 6 2.2 a c
Blue page: bg b; H 8 6 60 26 13 p; J 8 36 40 56 1; p 54 44 40 48 a; Z
Serial strip: p 5 5 43 27 b; p 52 5 43 27 b; p 5 34 43 27 b; p 52 34 43 27 b; H 5 66 40 24 9 a; J 50 66 45 27 1; Z
Curtain fall: bg k; s 0 0 100 20 a hill; H 10 30 80 20 14 b c; J 25 54 50 28 1; Y 20 88 60 4 2.4 p c
`);

  F('mexico', 'Mexico: the print workshop', 'Mexico', 'The Taller de Gráfica Popular (1937) gave strong relief printing and plain speech; popular cut paper and market colour gave pink, marigold and hard black.',
    { pal: ['#f4e6c8', '#181210', '#e5197e', '#f29f05'], head: 'Ultra', body: 'Zilla Slab' },
`
Relief block: bg p; s 5 4 90 70 i; p 8 6 84 66 m; M 5 77 90 14 a c; H 5 92 90 6 5 i c
Papel picado: bg a; s 2 0 22 12 b stamp; s 27 0 22 12 p stamp; s 52 0 22 12 b stamp; s 77 0 21 12 p stamp; M 5 15 90 15 p c; p 10 33 80 52 b; H 5 88 90 9 8 p c
Marigold sun: bg k; s -5 5 110 77 b rays; s 24 25 52 36.7 b circ; p 28 28 44 31 o; M 5 66 90 15 p c; H 10 85 80 11 9 a c
Lucha mask: bg b; s 16 16 68 62 k shield; p 26 26 48 40 o d; s 26 40 48 4 a; M 5 2 90 11 k c; H 5 81 90 16 12 k c
Workshop sheet: bg p; H 5 4 90 30 22 i c; s 5 36 90 2 a; p 5 41 56 44 m; s 64 41 31 44 a; L 0 67 45 25 16 3.6 p; L 1 67 65 25 16 3.6 p; M 5 88 90 9 i
Cactus column: bg p; s 6 40 20 56 i round; s 2 50 10 22 i round; s 22 60 12 20 i round; p 34 20 60 62 a; M 5 3 90 13 a; H 34 85 60 11 8 i
Pink wall: bg a; p 20 30 60 46 b; H 5 8 90 18 18 p; s 5 80 90 0.8 p; M 5 83 60 13 k; I 68 88 27 4 k r
Skull garland: bg k; s 30 22 40 34 p circ; s 38 48 24 16 p round; s 37 32 10 7 k circ; s 53 32 10 7 k circ; p 40 70 20 14 o; M 5 4 90 13 a c; H 5 86 90 11 9 b c
Talavera: bg p; s 0 0 100 14 b; s 0 86 100 14 b; s 8 2 14 10 p diamond; s 78 2 14 10 p diamond; p 8 18 84 44 ; M 8 64 84 12 a c; D 16 78 68 6 3 i c; H 24 88 52 10 7 w c
Mural band: p 0 20 100 40 d; s 0 0 100 20 b; s 0 60 100 40 k; M 5 3 90 14 k; H 5 64 90 24 16 p; L 0 5 90 60 7 3.4 b
`,
`
Workshop essay: s 6 5 88 16 i; H 10 8 80 10 8 b; p 6 25 55 45 m; J 65 25 29 68 1; J 6 74 55 19 2; Z
Market walk: p 0 0 50 33 ; p 50 0 50 33 ; p 0 33 50 33 ; s 50 33 50 33 a; H 54 38 42 23 9 p; J 6 70 88 23 3; Z
Print proofs: bg p; p 10 6 36 40 m b @-3; p 54 10 36 40 m b @4; H 10 55 80 14 11 a c; J 10 72 38 21 1; J 52 72 38 21 1
Altar layers: s 10 70 80 8 a; s 20 62 60 8 b; s 30 54 40 8 a; p 33 16 34 38 a; H 10 4 80 9 7 i c; J 10 82 80 11 3; Z
Corrido verses: bg a; H 6 5 88 12 11 p c; Q 6 22 42 32 4.4 p; Q 52 22 42 32 4.4 k; p 6 58 88 35 m
Recipe of the pueblo: p 55 5 39 28 o; H 6 6 46 24 10 a; S 6 36 42 57 i; J 55 37 39 56 1; Z
Lucha report: p 0 0 100 70 d; s 4 60 50 20 a @-6; H 6 62 46 15 10 p @-6 U; J 58 74 36 19 1; J 6 84 48 9 2
Archive plate: p 22 8 56 52 b m; O 22 62 56 6 2.4 i c; H 6 72 30 20 7 a; J 40 72 54 21 2; s 6 4 88 0.6 i; Z
Colour field poem: s 0 0 100 100 b; s 10 10 80 80 a; Q 18 20 64 46 8 p c; p 38 70 24 16 o
Closing stamp: bg p; s 28 18 44 44 a stamp; p 34 24 32 32 ; H 10 68 80 12 9 i c; D 20 82 60 8 3 a c
`);

  F('cuba', 'Cuba: Tricontinental and the silkscreen', 'Cuba', 'Tricontinental, art directed by the poster designer Alfredo Rostgaard: flat silkscreen colour, early covers hand-pulled, bold symbols, and inside pages where one picture can run across many pages of text.',
    { pal: ['#fff3da', '#131313', '#f0461d', '#0f8f8a'], head: 'Big Shoulders Display', body: 'Work Sans' },
`
Flat symbol: bg a; s -14 38 78 55 k star; p 56 26 38 38 o d; M 5 4 90 13 p c; H 52 72 44 22 13 k r
Radiating fist: bg b; s 30 -20 100 72 p rays a60; p 6 20 44 60 m r; M 5 85 90 12 k; H 54 40 42 36 13 k
Silk layers: bg p; s 8 14 60 60 b; s 22 26 60 60 a a85; p 34 36 58 50 d; M 8 3 84 9 i; H 8 89 84 9 7 i
Island map: bg b; s 6 38 52 14 p blob; s 40 44 52 14 p blob; p 30 20 40 24 o; M 5 4 90 12 p c; H 5 66 90 28 16 p c
Bomb of colour: bg k; s 5 10 90 70 a burst; s 22 24 56 44 b burst; p 32 32 36 28 o; M 5 82 90 14 p c; I 5 3 90 4 p c
Three continents: bg p; p 5 22 28 56 a d; p 36 22 28 56 a d; p 67 22 28 56 a d; s 5 80 28 6 a; s 36 80 28 6 b; s 67 80 28 6 i; M 5 4 90 14 i c; H 5 88 90 9 8 i c
Dove cut: bg a; p 10 30 80 52 r; H 5 5 50 22 16 p; M 58 6 37 10 k r; D 58 17 37 10 3 p r; I 5 90 90 4 p
Rifle to pencil: bg p; s 44 6 12 70 i; s 44 76 12 12 a down; p 12 24 28 36 m; p 60 40 28 36 m; M 5 91 90 8 b c; H 60 6 36 26 10 a
Sugar cane: bg b; s 8 10 6 80 k @6; s 20 8 6 80 k @-4; s 74 10 6 80 k @-7; s 86 8 6 80 k @5; p 26 26 48 48 o; M 20 4 60 10 p c; H 20 80 60 14 10 p c
Op rings: bg a; s 10 22 80 56 k circ; s 18 27.6 64 45 a circ; s 26 33.2 48 34 k circ; s 34 38.8 32 22.6 p circ; M 5 3 90 13 k; H 5 82 90 14 11 k r
`,
`
Origami spread: p 0 0 50 100 d; J 54 8 18 85 1; J 76 8 18 85 1; H 6 70 38 22 10 w; Z
Solidarity page: H 6 4 88 18 16 a c; p 25 25 50 42 o m; J 6 70 28 23 1; J 36 70 28 23 1; J 66 70 28 23 1; s 6 23 88 1 i; Z
Anti-ad: bg b; p 14 10 72 62 r; s 58 58 36 25 a burst; H 63 65 26 10 6 p c; K 10 80 80 5 3.6 p c; D 20 87 60 8 3 p c
Flat diagram: s 6 6 26 26 a; s 36 14 26 26 b; s 68 6 26 26 i diamond; H 6 44 88 12 10 i; J 6 60 55 33 2; p 65 60 29 33 m; Z
Pictures across text: p 0 40 100 22 m; J 6 6 43 30 1; J 51 6 43 30 1; J 6 66 43 27 1; H 51 66 43 20 9 a; Z
Poster insert: s 5 4 90 92 a; p 10 7 80 60 d; H 10 70 80 16 15 p c; D 20 88 60 6 3 k c
Interview in teal: s 0 0 36 100 b; H 4 8 28 26 9 p; p 4 40 28 28 m; Y 4 72 28 6 2.4 p; J 40 8 54 85 2; Z
Dateline column: N 6 5 30 16 a 66; H 40 6 54 14 9 i; J 40 24 54 69 2; p 6 26 30 30 m; p 6 60 30 33 m; Z
Symbol essay: s 30 4 40 28 a ring; s 44 14 12 8.5 i circ; H 6 36 88 12 11 i c; J 14 52 34 41 1; J 52 52 34 41 1; Z
Back cover print: bg k; s 12 14 76 60 b half; p 30 30 40 32 d; H 10 78 80 10 9 a c; O 20 91 60 5 2.4 p c
`);

  F('andes', 'Andes and the north of South America', 'Chile · Peru · Colombia · Venezuela', 'Built from textile geometry (stepped frets and woven bands), mural colour and mid-century popular book design. Specific magazine records here are thin, so the geometry leads.',
    { pal: ['#f0e4cf', '#231b16', '#b5481d', '#2e6e63'], head: 'Alfa Slab One', body: 'Lora' },
`
Stepped fret: bg p; s 0 0 30 8 a; s 0 8 20 8 a; s 0 16 10 8 a; s 70 76 30 8 b; s 80 84 20 8 b; s 90 92 10 8 b; p 16 28 68 44 ; M 34 4 62 12 i r; H 6 78 60 18 10 a
Woven bands: s 0 0 7 100 a; s 9 0 3 100 b; s 14 0 1 100 i; s 85 0 1 100 i; s 88 0 3 100 b; s 93 0 7 100 a; p 22 10 56 22 o; M 18 35 64 12 i c; p 18 50 30 30; p 52 50 30 30; H 18 83 64 12 8 a c
Mountain mural: bg b; s -15 46 75 54 a diamond; s 40 38 80 62 k diamond; p 30 16 40 34 o; M 5 2 90 11 p c; H 5 82 90 15 12 p c
Loom grid: bg p; p 5 5 43 31 ; s 52 5 43 31 a; s 5 38 43 31 b; p 52 38 43 31 ; M 5 72 90 14 i c; H 5 88 90 9 8 a c
Sun stone: bg a; s 14 22 72 50.7 b octagon; s 22 28 56 39 p octagon; p 30 33 40 30 o; M 5 4 90 13 p c; H 5 78 90 18 13 p c
Paperback people: bg p; s 8 6 84 60 b; p 14 12 72 50 a m; H 8 69 84 17 13 i; M 8 88 84 9 a
Harbour Valpo: bg p; s 4 40 26 40 a; s 32 30 22 50 b; s 56 48 20 32 i; s 78 36 18 44 a; p 10 52 80 34 ; M 5 4 90 15 b c; H 5 89 90 8 7 i c
Coffee hills: s 0 0 100 100 p; s -20 58 90 40 b hill; s 30 50 90 46 a hill; s -10 72 120 34 i hill; p 28 22 44 36 o; M 6 4 88 12 i c; H 6 88 88 9 8 p c
Alpaca weave: bg k; s 0 24 100 4 a; s 0 30 100 2 p; s 0 68 100 2 p; s 0 72 100 4 b; p 14 34 72 32 ; M 5 5 90 14 p c; H 5 80 90 15 11 a c
Caribbean block: s 0 0 100 100 b; p 0 38 100 62 ; H 5 5 66 28 18 p; s 74 8 20 14 a circ; M 5 88 60 10 w
`,
`
Textile study: H 6 5 60 18 11 a; p 70 5 24 18 ; s 6 26 88 2 i; s 6 29 88 1 b; J 6 34 27 59 1; J 36.5 34 27 59 1; p 67 34 27 40 ; O 67 78 27 12 2.4 a; Z
High valley: p 0 0 100 55 ; s 0 55 100 8 a; K 6 57 88 4 3.4 p; H 6 67 40 22 9 i; J 50 67 44 26 1; Z
Fret margin: s 0 0 6 16 a; s 6 16 6 16 a; s 0 32 6 16 a; s 6 48 6 16 a; s 0 64 6 16 a; s 6 80 6 16 a; H 18 6 76 14 10 i; p 18 24 76 36 ; J 18 64 36 29 1; J 58 64 36 29 1
Mural feature: p 40 0 60 70 d; s 0 70 100 4 b; H 6 6 30 40 12 i; J 6 78 43 15 1; J 51 78 43 15 1
Seeds and grain: p 8 8 24 17 o; p 38 8 24 17 o; p 68 8 24 17 o; p 8 30 24 17 o; p 38 30 24 17 o; p 68 30 24 17 o; H 6 52 88 10 8 i c; J 6 66 88 27 3; Z
Voice from the mine: bg k; p 0 0 60 100 m; Q 64 12 32 46 6 b; J 64 62 32 31 1
Path of stones: H 6 5 40 20 10 b; p 50 5 44 22 r; J 6 30 40 22 1; p 6 56 44 22 r; J 54 34 40 22 1; p 50 62 44 22 r; J 6 82 40 11 1; Z
Festival of masks: bg a; p 10 6 38 40 o d; p 52 6 38 40 o d; H 8 50 84 16 13 p c; J 14 70 34 23 1; J 52 70 34 23 1
Cartographer: s 8 8 84 62 b; p 12 11 76 56 f; H 8 74 40 18 9 a; J 52 74 40 19 1; N 78 2 16 8 i N; Z
Last band: bg p; s 0 40 100 20 a; H 8 44 84 12 10 p c; J 20 66 60 26 2; p 40 12 20 22 a
`);
})();
