/* Swiss, French, British, Italian, Polish and Czech, Nordic and Iberian traditions. Format: see maglayouts.js */
(function () {
  'use strict';
  const F = window.StudioMagazineLayouts.family;

  F('swiss', 'The Swiss grid', 'Switzerland', 'As argued in Neue Grafik (from 1958): a measured grid, flush-left sans serif, white space as a working part, and no ornament. Every edge lines up with another.',
    { pal: ['#f4f4f1', '#111111', '#e0261c', '#8a8a86'], head: 'Archivo Black', body: 'Inter' },
`
Red square issue: bg p; M 6 5 60 8 i; s 6 20 58 41 a; N 10 24 50 33 p 7; p 66 20 28 41 m; H 6 65 58 18 9 i; D 66 65 28 18 2.8 i; I 6 92 88 3 i
Baseline stack: bg p; s 6 4 88 0.5 i; M 6 7 43 8 i; I 51 8 43 4 i; s 6 18 88 0.5 i; H 6 21 88 30 17 i; p 51 56 43 38; D 6 56 41 14 3 a
Circle on grid: bg a; s 6 24 66 46.5 p circ; p 40 46 54 38 o m; M 6 5 88 12 p; H 6 86 88 10 7 p
Quarter photo: bg p; p 50 50 50 50 m; M 6 6 88 10 a; H 6 22 60 24 12 i; L 0 6 56 40 10 3.4 i; L 1 6 68 40 10 3.4 i; L 2 6 80 40 10 3.4 i
Type only red: bg p; H 6 24 88 56 26 a; s 6 20 88 0.8 i; M 6 7 60 10 i; D 6 85 60 10 3 i; N 68 6 26 12 i →
Bars of measure: bg p; s 6 6 88 6 i; s 6 16 62 6 a; s 6 26 76 6 i; s 6 36 40 6 b; p 50 46 44 48 m; M 6 47 40 8 i; H 6 60 40 30 10 i
Top picture, ruled foot: p 36.5 6 57.5 56 m; M 6 6 27 7 i; s 6 66 88 0.4 i; H 36.5 69 57.5 20 11 i; L 0 6 20 27 12 3 i; L 1 6 36 27 12 3 a; L 2 6 52 27 12 3 i
Overprint discs: bg p; s 12 22 52 37 a circ a75; s 36 36 52 37 b circ a75; M 6 5 88 9 i; H 6 80 55 14 9 i; I 65 91 29 3 i r
Column portrait: bg i; p 36.5 6 27 88 m; M 6 6 27 7 p; H 67 6 27 40 7 p; D 6 72 27 22 2.8 a; I 67 90 27 4 p r
Offset modules: bg p; p 6 6 43 30; p 51 22 43 30 m; p 6 38 43 30 m; s 51 54 43 30 a; H 54 58 37 22 8 p; M 6 86 88 9 i
`,
`
Index page: H 51 5 43 8 7 i; T 51 18 43 74; p 6 5 38 22 m; p 6 29 38 22 m; p 6 53 38 22 m; J 6 78 38 15 1; Z
Four columns: s 6 30 88 0.5 i; H 6 6 88 10 8 i; D 6 18 60 9 3 a; J 6 33 88 28 4; p 6 65 65.5 29; O 74 65 20 10 2.2 i; Z
Hanging pictures: p 6 0 27 38 m; p 36.5 0 27 52 ; p 67 0 27 28 m; H 6 58 60 12 10 i; J 6 73 27 20 1; J 36.5 73 27 20 1; O 67 31 27 8 2.2 a; J 67 58 27 35 1; Z
Measured quote: s 6 10 20 1.6 a; Q 6 16 88 38 10 i; Y 6 58 43 4 2.6 i; J 51 58 43 35 1; p 6 66 43 27 m; Z
Diagram key: H 6 5 88 9 8 i; s 6 18 20 30 a; s 28 28 20 20 b; s 50 22 20 26 i; s 72 34 22 14 a; O 6 50 20 8 2.2 i; O 28 50 20 8 2.2 i; O 50 50 20 8 2.2 i; O 72 50 22 8 2.2 i; J 6 63 88 30 3; Z
Right half picture: p 50 0 50 100 m; K 6 8 38 3 2.2 a; H 6 13 40 26 9 i; J 6 42 40 51 1
Module nine: p 6 5 28 21; p 36 5 28 21; s 66 5 28 21 a; H 68 8 24 15 6 p; p 6 28 58 44 m; J 66 28 28 44 1; J 6 76 58 17 2; p 66 76 28 17; Z
Footline feature: p 28 22 66 60 ; H 6 5 88 14 12 i; J 6 22 18 60 1; s 6 86 88 0.5 i; I 6 88 60 3 i; Z
Split table: H 6 5 88 8 7 a; s 6 15 88 0.4 i; N 6 18 20 12 i 01; J 30 19 64 12 2; s 6 33 88 0.4 i; N 6 36 20 12 i 02; J 30 37 64 12 2; s 6 51 88 0.4 i; N 6 54 20 12 i 03; J 30 55 64 12 2; s 6 69 88 0.4 i; p 30 72 64 21 m; Z
Empty field: p 66 66 28 27 m; H 6 6 55 30 12 i; J 6 66 27 27 1; J 36 66 27 27 1; Z
`);

  F('french', 'French poster and photo essay', 'France', 'Vu (1928) built picture essays and photomontage spreads; the fashion plates and posters gave flat lithographed colour, drawn lettering and elegance that leaves air around the figure.',
    { pal: ['#f8efe3', '#1d1a2b', '#d2452d', '#2d5f8a'], head: 'Limelight', body: 'Cardo' },
`
Fashion plate: bg p; p 32 20 36 70 a; s 20 90 60 0.4 i; M 8 4 84 13 i c; I 30 92 40 3 i c; H 4 34 25 30 6 a; D 72 60 24 24 2.8 i r
Lithograph sky: bg b; s 0 55 100 45 a hill; s 66 6 24 17 p circ; p 20 30 60 55 a; M 5 5 58 14 p; H 10 87 80 10 8 p c
Montage spiral: bg p; p 8 24 46 40 m @-12; p 46 38 46 40 d @10; p 24 58 50 30 m @-4; M 5 3 90 16 a c; H 5 90 90 8 7 i c U
Boulevard: p 0 0 100 100 d; M 8 30 84 22 w c; H 20 56 60 12 9 w c; s 46 53 8 0.4 w; I 20 92 60 4 w c
Drawn curtain: bg a; s 0 0 20 100 i blob; s 80 0 20 100 i blob; p 24 18 52 66 a b; M 22 4 56 10 p c; H 22 87 56 10 7 p c
Salon card: bg p; s 10 7 80 86 i; s 11.4 8 77.2 84 p; M 18 12 64 10 i c; p 22 26 56 40 o b; H 18 70 64 13 8 b c; I 18 86 64 4 i c
Tricolour bands: s 0 0 100 22 b; s 0 22 100 22 p; s 0 44 100 22 a; p 22 10 56 46 a; M 6 70 88 13 i c; H 10 85 80 11 9 i c
Café table: bg p; s 20 42 60 42 b circ; p 30 49 40 28 o; M 6 6 88 20 a c; H 8 30 84 8 6 i c; L 0 4 88 28 9 3 i; L 1 68 88 28 9 3 i r
Reportage cover: p 0 18 100 82 m; s 0 0 100 18 p; M 4 3 44 13 a; L 0 52 3 44 13 3.6 i r; H 4 84 70 13 10 w bx=a
Parasol: bg p; s 14 10 72 38 a half; p 26 30 48 50 a; M 5 83 90 12 i c; I 5 3 90 4 i c
`,
`
Photo essay: p 0 0 64 48 m; p 66 0 34 30 m; p 66 32 34 16 m; H 6 52 58 12 9 a; J 6 66 58 27 2; p 68 52 32 41 m; Z
Plate and verse: bg p; p 6 6 32 54 a; p 62 40 32 54 a; Q 44 8 50 26 6 b; Y 44 36 40 4 2.4 i; Q 6 66 50 22 6 b r
Circular montage: p 6 8 44 31 o m; p 50 22 44 31 o m; p 12 42 44 31 o m; H 54 6 40 14 8 a; J 60 60 34 33 1; J 6 76 50 17 2; Z
Letter from town: s 0 0 100 22 b; H 6 5 88 13 11 p c; J 10 28 38 65 1; p 54 28 36 42 a; J 54 74 36 19 1; Z
Dressmaker page: p 6 5 30 70 a; p 38 15 30 70 a; H 72 6 22 28 7 i; J 72 38 22 55 1; O 6 78 30 10 2.2 b; O 38 88 30 5 2.2 b
Theatre bill: s 0 0 16 100 a; s 84 0 16 100 a; H 19 4 62 16 11 i c; p 19 22 62 30 ; D 22 55 56 6 2.8 a c; J 20 64 28 30 1; J 52 64 28 30 1; Z
Margin drawing: s 70 55 38 38 a blob; p 6 6 60 38 r; H 6 48 58 14 9 i; J 6 66 58 27 2; Q 72 62 24 24 3.4 p; Z
Tilted proofs: p 6 6 48 34 m @-5 b; p 44 32 50 34 m @6 b; H 58 6 36 20 8 a; J 6 48 34 45 1; J 46 72 48 21 2; Z
Cut-out caption: p 0 0 100 100; s 52 64 42 29 p; H 55 66 36 10 6 a; J 55 78 36 13 1
Two-part elegance: p 10 10 80 38 ; H 10 52 38 24 10 i; s 50 52 0.3 41 a; J 53 52 37 41 1; Z
`);

  F('british', 'British youth, Nova and the fanzine', 'Britain', 'Nova (1965 to 1975) paired big woodcut-like headlines with frank pictures; The Face (from 1980) ran type up the side and cut hard; punk fanzines used tape, photocopy and ransom blocks.',
    { pal: ['#f2f0ea', '#0f0f0f', '#e8126b', '#1fb5a8'], head: 'Bowlby One', body: 'Special Elite' },
`
Ransom blocks: p 0 0 100 100 m; s 6 6 22 16 a @-6; s 30 8 22 16 p @4; s 54 5 22 16 b @-3; s 76 8 20 16 k @7; M 6 10 88 10 k c bx=p @-1; H 6 68 70 14 11 k U bx=p @-3; L 0 6 85 60 10 5 k bx=a @2
Taped print: bg b; p 12 22 76 56 b m @-3; s 5 20 20 4 p a80 @-38; s 76 74 20 4 p a80 @-38; M 5 4 90 12 k; H 8 82 84 14 10 k U c
Spine runner: p 14 0 86 100; s 0 0 14 100 a; M 1 4 12 92 p v; H 20 72 74 14 13 w U; D 20 88 60 8 3.2 w
Big claim foot: bg k; H 4 3 92 30 22 p U; p 4 36 44 50 m; p 52 36 44 30 ; s 52 68 44 18 a; M 4 89 92 9 p
Frank portrait: bg p; p 0 12 58 88 ; M 3 1 94 9 k; H 61 16 36 36 13 a; L 0 61 60 36 14 4 k; L 1 61 78 36 14 4 k
Stencil night: bg k; s 10 12 80 60 a star a90; p 25 28 50 34 d; M 5 3 90 9 p; H 5 76 90 19 17 p U c
Photocopy grid: bg p; p 0 0 32 32 m; p 34 0 32 32 m @180; p 68 0 32 32 m; p 0 34 32 32 m @90; s 34 34 32 32 a; p 68 34 32 32 m; M 4 68 92 13 k; H 4 83 60 14 9 a U; p 68 83 28 14 m
Label maker: p 0 0 100 100; M 8 6 52 8 w bx=k; H 8 18 60 7 5 k bx=w; H 8 27 46 7 5 k bx=w; H 8 36 66 7 5 k bx=a; I 60 93 36 4 w bx=k r
Badge flash: bg a; s 38 4 58 41 b burst; p 8 24 60 58 o m; M 5 84 90 13 p c; K 56 18 22 5 4 k c @-10; H 5 6 30 14 7 p
Side stripes: s 0 0 100 100 p; s 70 0 8 100 a; s 80 0 8 100 b; p 4 14 62 72 m; M 4 2 62 10 k; H 4 88 62 10 8 k U
`,
`
Fanzine spread: p 4 4 44 40 m @-3; H 52 6 44 16 9 k U bx=b @2; J 52 26 42 30 1; p 30 60 66 33 m @2; J 4 48 44 45 1; Z
Woodcut head: H 6 4 88 30 22 k U; s 6 36 88 1.6 a; p 6 41 54 52; J 64 41 30 52 1; Z
Running up: H 4 6 14 88 10 a v U; p 22 0 78 44 m; J 22 50 36 43 1; Q 62 50 32 43 6 k; Z
Polaroid wall: bg p; p 5 5 28 22 b @-6; p 36 8 28 22 b @4; p 67 4 28 22 b @-2; p 10 33 28 22 b @5; p 55 31 28 22 b @-7; H 6 62 88 10 9 a c; J 6 75 43 18 1; J 51 75 43 18 1; Z
Big Q and A: Q 6 5 88 16 7 a; J 6 24 43 30 1; Q 6 56 88 14 7 b; J 6 73 88 20 2; p 51 24 43 30 m; Z
Black splash: bg k; p 0 0 100 50 d; H 6 53 88 20 15 a U; J 6 77 28 16 1; J 36 77 28 16 1; J 66 77 28 16 1
Typed report: J 14 8 50 84 1; H 66 8 30 30 9 a U; p 68 42 26 26 b m @5; s 66 74 30 16 b @-4; K 68 79 26 6 3 k c @-4; Z
Poster pull: s 0 0 100 100 a; p 10 6 80 60 m b; H 6 70 88 24 18 k c U
Listings: H 6 4 50 9 8 k U; J 6 17 27 76 1; J 36.5 17 27 76 1; J 67 45 27 48 1; p 67 17 27 25 m; s 6 14.5 88 0.6 a; Z
Torn pair: p 0 0 55 60 m; s 50 -3 14 70 p torn; p 56 30 44 63; H 60 6 36 20 9 k U; J 6 66 46 27 1; Z
`);

  F('italian', 'Italian house and design', 'Italy', 'Domus (Milan, founded by Gio Ponti in 1928) gave one object room to breathe: wide margins, refined type, clear modules and calm captions.',
    { pal: ['#f6f3ee', '#1e1e1c', '#b4562e', '#3f5d52'], head: 'Italiana', body: 'Cardo' },
`
One chair: bg p; p 30 38 40 40 ; M 10 6 80 16 i c; H 20 82 60 8 5 i c; I 20 92 60 3 a c
Terracotta room: bg a; s 0 74 100 26 p; p 40 30 52 56 a; M 6 4 88 14 p; H 6 80 32 16 6 a
Wide margin: bg p; p 20 16 74 68 ; M 20 4 50 8 i; H 20 87 50 10 6 b; L 0 3 20 15 14 2.6 i; L 1 3 40 15 14 2.6 i; L 2 3 60 15 14 2.6 i
Marble columns: bg p; p 8 24 24 64 a; p 38 18 24 70 a; p 68 24 24 64 a; M 8 4 84 11 i c; H 8 90 84 7 5 i c
Plan drawing: bg b; s 10 22 50 35 p; s 12 23.4 46 32.2 b; p 44 40 46 44 ; M 8 5 84 12 p; D 10 66 30 16 3 p; I 10 90 80 3 p
Object and name: p 24 12 52 52 ; s 0 70 100 0.3 i; M 8 73 84 14 i c; H 20 89 60 8 4.4 a c
Lemon still life: bg p; s 22 20 56 39.6 b circ a30; p 34 28 32 24 o; M 14 66 72 16 i c; D 24 85 52 8 2.8 i c; I 24 6 52 3 i c
Gallery wall: bg p; M 6 5 88 9 b c; p 12 20 34 28 b; p 54 20 34 44 b; p 12 52 34 38 b; H 54 68 38 22 7 i
Thin frame: p 0 0 100 100 f; s 6 4.2 88 0.3 w; s 6 95.5 88 0.3 w; M 12 7 76 12 w c; H 12 86 76 8 5 w c
Vertical masthead: bg p; M 5 6 14 88 i V; p 24 6 70 70 ; H 24 80 44 14 6 a; L 0 70 80 24 14 2.8 i
`,
`
Room tour: p 6 5 63 40; p 71 5 23 40; H 6 49 50 10 7 i; J 60 49 34 12 1; p 6 61 23 34; p 31 73 63 22; J 31 62 63 9 2; Z
Designer profile: p 6 6 40 56 ; H 52 6 42 16 9 i; D 52 25 42 10 2.8 a; J 52 40 42 53 1; p 6 66 40 27 ; Z
Four objects: bg p; p 10 10 30 22; p 60 10 30 22; O 10 34 30 8 2.4 i c; O 60 34 30 8 2.4 i c; p 10 52 30 22; p 60 52 30 22; O 10 76 30 8 2.4 i c; O 60 76 30 8 2.4 i c; H 20 45 60 5 4.4 a c
Drawing and photo: H 6 5 60 8 6 i; s 6 16 42 36 b; p 52 16 42 36; p 6 55 88 28; J 6 86 88 7 3; Z
Quiet opener: bg p; K 30 20 40 3 2 a c; H 14 26 72 16 11 i c; D 26 44 48 8 2.8 i c; p 26 60 48 30
Side gallery: p 0 0 30 33; p 0 34 30 32; p 0 67 30 33; H 36 8 58 14 10 i; J 36 26 27 67 1; J 67 26 27 44 1; O 67 74 27 12 2.2 a; Z
Full object: p 22 4 72 78 ; H 6 60 30 20 8 b; J 6 82 88 11 3; Z
Material study: s 6 5 28 30 a; s 36 5 28 30 b; s 66 5 28 30 i; O 6 37 28 8 2.4 i; O 36 37 28 8 2.4 i; O 66 37 28 8 2.4 i; H 6 48 88 8 6 i; p 6 59 43 34; J 51 59 43 34 1; Z
Margin essay: J 30 8 40 85 1 2.8; H 5 8 22 30 7 a; p 73 8 22 22; O 73 32 22 10 2.2 i; p 73 60 22 22; O 73 84 22 9 2.2 i
Architect's closing: bg b; H 10 10 80 10 8 p c; p 20 24 60 54 a; Q 20 82 60 10 3.4 p c
`);

  F('posterschools', 'Polish and Czech poster school', 'Poland · Czechia', 'The Polish poster school and the design magazine Projekt (from 1956), with Czech avant-garde typophoto: one surreal painted idea, hand lettering and shapes doing the talking.',
    { pal: ['#efe6d2', '#17141a', '#d9481f', '#2a6f77'], head: 'Rubik Mono One', body: 'Karla' },
`
Painted eye: bg k; s 14 22 72 36 p leaf; s 34 26 32 22.6 a circ; p 40 30 20 14 o; M 5 4 90 10 p; H 5 70 90 24 11 a c
Head of shapes: bg p; s 30 12 44 40 a blob; s 20 40 30 30 b circ; p 38 24 40 44 o d; M 5 3 60 9 i; H 5 76 62 20 10 i; I 70 92 26 4 i r
Keyhole: bg a; s 30 14 40 28 k circ; s 39 36 22 40 k; p 36 18 28 20 o; M 6 2 88 9 k c; H 6 80 88 17 12 k c
Hand and moon: bg b; s 56 8 38 27 p moon; p 10 24 56 56 a; M 6 82 88 14 p; H 6 4 44 16 8 p
Typophoto diagonal: bg p; p 20 27 66 46 d @-14; H 4 10 78 10 9 a @-8; H 20 78 76 10 9 i @-8; M 5 91 50 7 i
Circus lines: bg p; s -20 30 140 60 a rays a60; p 25 34 50 44 a; M 5 4 90 14 b c; H 5 82 90 14 10 i c
Mask: bg k; p 22 20 56 60 o d; s 20 36 60 6 a; M 6 4 88 11 p c; H 6 84 88 12 10 b c
Stacked hats: bg p; s 30 20 40 8 i half; s 24 28 52 2 i; s 32 31 36 8 a half; p 30 41 40 36 ; M 6 5 88 10 i c; H 6 81 88 15 11 a c
Fish bowl: bg b; s -10 40 60 56 a drop @-30; p 40 14 54 38 o; H 42 58 54 24 12 p; M 5 3 90 9 p; s 52 86 40 6 k leaf
Big word painting: bg a; H 4 4 92 36 24 k c; p 12 42 76 46 r; M 6 90 88 8 p c
`,
`
Surreal opener: p 20 4 60 44 o d; s 10 30 30 20 a drop; H 6 53 88 16 11 i c; J 6 73 43 20 1; J 51 73 43 20 1; Z
Poster catalogue: H 6 4 88 8 7 a; p 6 15 28 38 b; p 36 15 28 38 b; p 66 15 28 38 b; p 6 55 28 38 b; J 36 55 58 38 2; Z
Lettering study: H 6 6 88 20 18 i; H 6 28 88 14 12 a r; H 6 44 88 10 8 b c; J 6 60 55 33 2; p 65 60 29 33 o; Z
Dream column: s 0 0 28 100 b; p 3 8 22 22 o; p 3 40 22 22 o; p 3 72 22 22 o; H 34 6 60 14 9 i; J 34 24 60 69 2; Z
Cut shapes essay: s -8 -4 40 28 a blob; s 76 76 34 26 b blob; H 34 10 60 14 9 i; p 6 34 44 46 a; J 55 34 39 52 1; Z
Night thought: bg k; s 66 8 22 16 p moon; Q 8 28 84 30 9 p c; p 30 62 40 28 d; Y 20 93 60 3 2.4 a c
Director's frame: s 4 3 92 60 i; p 8 6 84 54 d; H 8 67 50 20 9 a; J 62 67 32 26 1; Y 8 89 50 4 2.4 i; Z
Scissor layout: p 0 0 40 45 m; p 60 55 40 45 m; s 40 0 2 100 a; s 58 0 2 100 b; H 63 8 33 30 8 i; J 6 52 32 41 1; Q 43 26 14 44 4 a c
Collage footnotes: p 12 10 50 40 b @-8; p 46 34 44 36 b m @9; H 6 74 55 18 10 i; O 66 8 28 14 2.4 a; J 66 74 28 19 1; Z
Curtain call: bg a; s 20 10 60 60 p star; p 36 28 28 24 o; H 10 74 80 12 10 k c; D 20 88 60 6 3 k c
`);

  F('nordic', 'Nordic quiet', 'Scandinavia', 'Scandinavian design habits: pale grounds, honest daylight pictures, gentle rounded shapes and generous air, with type that never shouts.',
    { pal: ['#eef0ec', '#243033', '#c0603a', '#7d9aa3'], head: 'Julius Sans One', body: 'Nunito' },
`
Daylight window: bg p; p 12 6 76 76 r; M 12 85 76 8 i c; I 12 95 76 3 b c
Low horizon: p 0 46 100 54 f; s 0 0 100 46 p; M 8 10 84 12 i c; H 20 28 60 8 5 a c; D 25 38 50 5 2.6 i c
Pebbles: bg p; s 8 20 46 30 b blob a60; s 50 60 42 28 a blob a50; p 24 26 52 52 o; M 6 4 88 10 i c; H 6 85 88 10 6 i c
Cabin square: bg b; p 32 34 60 42 ; M 8 7 60 9 p; H 8 81 60 12 6.4 p; I 72 94 20 3 p r
Soft column: bg p; p 40 0 60 100 r; M 4 6 32 7 i; H 4 60 32 22 5.4 i; L 0 4 20 32 10 3 b; L 1 4 34 32 10 3 b; I 4 90 32 3 a
Two calm prints: bg p; p 10 20 38 50 r; p 52 30 38 50 r; M 8 5 84 9 i; H 10 74 38 14 5.4 a; D 52 84 38 10 2.6 i
Snow field: bg w; s 0 80 100 20 b hill a50; p 38 40 24 30 a; M 10 8 80 13 i c; H 20 24 60 8 4.6 i c
Fjord bands: s 0 0 100 25 p; p 0 25 100 40; s 0 65 100 35 b; M 6 6 88 14 i; H 6 70 60 16 8 p; L 0 68 70 26 20 3 p r
Arch calm: bg p; s 18 15 64 70 b arch a40; p 24 22 52 60 a; M 10 2 80 9 i c; H 14 88 72 9 5.6 i c
Notebook lines: bg p; s 8 30 84 0.3 b; s 8 48 84 0.3 b; s 8 66 84 0.3 b; M 8 6 60 12 i; H 8 33 60 12 7 a; H 8 51 60 12 7 i; p 60 70 32 24 r; I 8 90 44 3 i
`,
`
Slow feature: p 10 6 80 46 r; H 20 57 60 10 7 i c; J 20 71 60 22 2; Z
Recipe calm: H 8 6 42 12 7 a; J 8 22 36 30 1; p 50 6 42 46 r; S 8 58 42 35 i; p 54 58 38 35 r; Z
Walk notes: p 0 0 100 40 f; H 8 46 36 20 7 i; J 52 46 40 47 1; p 8 70 36 23 r; Z
Three breaths: p 8 8 26 38 a; p 37 8 26 38 a; p 66 8 26 38 a; H 8 52 84 10 7 i c; D 20 64 60 8 2.8 b c; J 20 76 60 17 2; Z
Pale interview: s 0 0 40 100 b; p 7 8 26 18 o; H 7 30 28 20 6 p; J 46 8 46 85 1 2.7; Z
Quiet full bleed: p 0 0 100 100 l; H 12 12 50 14 8 k; J 12 66 38 26 1
Object shelf: H 8 5 84 8 6 i; s 8 38 84 0.8 b; p 12 20 18 18 r; p 40 16 20 22 r; p 70 24 18 14 r; s 8 66 84 0.8 b; p 16 46 22 20 r; p 60 48 22 18 r; J 8 72 84 21 3; Z
Wide leading: J 40 8 50 52 1 3; H 8 66 40 22 9 i; p 56 64 36 30 r; s 8 60 14 0.4 a; Z
Seasons grid: p 0 0 49 34; s 51 0 49 34 b; s 0 36 49 30 a; p 51 36 49 30; H 8 72 38 18 8 i; J 52 72 40 21 1
Closing window: bg p; p 30 18 40 44 a; Q 16 68 68 18 4.6 i c; Y 30 90 40 3 2.2 b c
`);

  F('iberian', 'Iberian tile and fado', 'Spain · Portugal', 'Tile-work geometry, painted poster colour and strong black type from Spanish and Portuguese print culture, arranged in repeating blocks and generous festival lettering.',
    { pal: ['#fbf3e1', '#231a14', '#c0341d', '#1c5a8a'], head: 'Abril Fatface', body: 'Karla' },
`
Azulejo frame: bg p; s 2 1.5 22 15.5 b diamond; s 76 1.5 22 15.5 b diamond; s 2 83 22 15.5 b diamond; s 76 83 22 15.5 b diamond; p 14 20 72 60 ; M 24 5 52 10 i c; H 24 85 52 12 7 a c
Tile checker: bg b; s 0 0 25 17.6 p; s 50 0 25 17.6 p; s 25 17.6 25 17.6 p; s 75 17.6 25 17.6 p; p 8 30 84 52; M 6 36 88 14 w c; H 6 85 88 12 10 p c
Fiesta fan: bg a; s 5 40 90 63 b half; p 22 30 56 44 o b; M 5 4 90 15 p c; H 10 78 80 12 9 p c; I 10 92 80 3 p c
Fado night: bg k; p 44 12 50 76 a d; M 5 4 60 8 p; H 5 30 36 40 12 a; D 5 74 36 14 3 p
Ceramic plate: bg p; s 10 20 80 56.4 b ring; s 16 24 68 48 a ring; p 22 28 56 40 o; M 6 4 88 12 i c; H 6 80 88 16 11 b c
Market awning: s 0 0 12.5 16 a hill; s 12.5 0 12.5 16 p hill; s 25 0 12.5 16 a hill; s 37.5 0 12.5 16 p hill; s 50 0 12.5 16 a hill; s 62.5 0 12.5 16 p hill; s 75 0 12.5 16 a hill; s 87.5 0 12.5 16 p hill; p 0 16 100 60; s 0 76 100 24 p; M 5 78 90 12 i c; H 5 91 90 7 6 a c
Harbour poster: bg b; s 0 66 100 34 a; p 10 38 80 40 b; H 5 4 90 20 22 p c; M 10 80 80 9 p c; I 10 91 80 4 p c
Sun and bull: bg p; s 30 10 60 42 a circ; p 6 28 60 56 ; M 5 87 60 10 i; H 70 60 26 34 7 b r
Cobbled rows: bg p; M 6 4 88 11 a; p 6 18 20 20 o; p 29 18 20 20 o; p 52 18 20 20 o; p 75 18 19 20 o; H 6 42 88 34 18 i; p 6 78 88 18 ; I 6 39 88 3 b
Vertical feast: p 0 0 70 100; s 70 0 30 100 a; M 72 4 26 92 p v; H 5 78 60 18 10 w
`,
`
Tile recipe: s 0 0 100 12 b; H 6 2.5 88 7 6 p c; p 6 16 43 34 b; S 53 16 41 34 i; p 53 54 41 34 b; J 6 54 43 39 1; Z
Fiesta report: p 0 0 100 48; s 30 42 40 12 a round; K 30 46 40 5 3.4 p c; H 6 58 88 12 9 i c; J 6 74 27 19 1; J 36.5 74 27 19 1; J 67 74 27 19 1; Z
Glaze details: p 6 6 42 42 o; p 52 52 42 42 o; H 54 8 40 20 9 b; J 54 30 40 20 1; J 6 54 40 39 1; Z
Poet of the port: s 0 0 34 100 b; Q 5 10 24 60 5 p; Y 5 76 24 6 2.4 p; H 40 6 54 16 10 a; J 40 26 54 40 2; p 40 70 54 23; Z
Poster feature: bg a; p 8 5 84 56 b; H 8 65 84 16 14 p c; J 14 84 72 10 2; Z
Arcade: p 6 5 28 50 a; p 36 5 28 50 a; p 66 5 28 50 a; H 6 60 50 18 9 a; J 60 60 34 33 1; D 6 80 50 12 3 b; Z
Dance steps: H 6 5 60 8 7 i; s 70 6 24 17 a circ; S 6 18 40 74 i; p 50 28 44 30 ; p 50 61 44 31 ; Z
Vineyard: p 0 55 100 45; H 6 6 40 20 10 b; J 50 6 44 44 2; D 6 30 40 16 3 i; Z
Ribboned letter: s -5 14 110 6 a @-4; s -5 22 110 6 b @-4; H 10 2 80 9 8 i c; J 12 34 36 58 1; J 52 34 36 58 1; Z
Lantern close: bg k; s 40 8 20 28 a round; p 25 42 50 34 o; H 10 80 80 10 8 p c; O 20 91 60 4 2.4 b c
`);
})();
