/* Russian and European traditions. Format: see maglayouts.js */
(function () {
  'use strict';
  const F = window.StudioMagazineLayouts.family;

  F('constructivist', 'Russian constructivism', 'Russia', 'After the constructivist journals of the 1920s (LEF and its circle): diagonals, red and black wedges, heavy bars that point the eye, cut-out photographs and type used as a building part.',
    { pal: ['#ece3ce', '#141210', '#c42a1a', '#7b7466'], head: 'Oswald', body: 'Libre Franklin' },
`
Red wedge: bg p; s -40 58 130 30 a @-32; p 36 6 58 44 m; M 6 4 28 12 i; H 8 60 84 13 12 w U @-32; L 0 54 80 40 11 4 i r; I 6 93 40 3 i
Megaphone: bg a; p 2 30 40 40 o m; s 38 44 70 9 p @-18; s 40 57 70 9 k; H 42 19 54 23 15 p U; M 4 3 92 10 k; L 0 44 72 50 11 4 p; L 1 44 85 50 11 4 p
Bar grid: bg p; s 0 0 14 100 k; M 2 3 94 10 a V; s 18 6 78 3 k; p 18 12 78 46 m; s 18 61 40 33 a; H 21 64 34 27 11 p U; L 0 62 62 34 14 4 i; L 1 62 78 34 14 4 i
Tower stack: bg p; H 5 3 90 14 16 k U c; H 14 19 72 12 12 a U c; H 24 33 52 10 9 k U c; p 30 45 40 40 m; s 10 45 16 40 a; s 74 45 16 40 k; M 5 88 90 9 a c
Circle target: bg p; s 8 16 84 58 k circ; s 18 23 64 44 p circ; p 28 30 44 30 o d; s 50 44 60 2.4 a @-35; M 5 4 90 9 a; H 5 78 90 17 15 k U
Photomontage lean: bg b; p 6 12 52 60 m @-8; p 46 30 48 52 m @7; s 0 82 100 18 a; M 5 2 90 9 k r; H 5 85 90 11 10 p U
Numeral drive: bg p; N 2 14 56 56 a 5; s 62 14 34 56 k; D 65 20 28 44 4.4 p; M 5 3 90 9 k; H 5 74 90 20 14 k U
Crane lines: p 0 0 100 100 m; s -10 22 130 2 a @24; s -10 48 130 2 a @-24; s 0 0 100 13 a; M 5 2 90 10 p; H 40 78 56 18 11 w U r bx=k
Black half: s 0 0 58 100 k; s 58 0 42 100 p; p 26 26 62 42 m b; M 4 4 50 11 p; H 62 72 34 24 10 k U
Arrow field: bg a; s 0 0 62 62 p diamond; p 46 36 48 46 m; M 44 4 52 12 k r; H 5 66 38 28 12 p U; L 0 46 85 50 11 3.6 k
`,
`
Wedge opener: s -30 -6 110 36 a @-14; H 6 6 60 18 12 p U; p 38 34 56 34 m; J 6 36 28 57 1; J 38 72 56 21 2; Z
Factory strip: p 0 0 100 28 m; s 0 28 100 3 a; H 6 35 40 20 11 k U; J 52 35 42 30 1; p 6 58 42 35 m; J 52 68 42 25 1; Z
Figures in red: H 6 5 88 9 9 k U; N 6 18 42 20 a 40; O 52 20 42 16 3 k; s 6 40 88 0.8 k; N 52 44 42 20 a 12; O 6 46 42 16 3 k; s 6 66 88 0.8 k; J 6 70 88 23 3; Z
Vertical slogan: s 0 0 22 100 a; H 3 6 16 88 13 p v U; p 26 6 68 40 m; J 26 50 32 43 1; J 62 50 32 43 1; Z
Crossed blocks: p 6 6 56 44 m; s 64 6 30 44 k; Q 67 10 24 36 4.4 p; s 6 53 30 40 a; H 9 57 24 32 8 p U; J 40 53 54 40 2; Z
Angle caption: s -20 -8 100 34 a @-20; p 28 12 72 48 m; K 6 64 60 4 3 a; H 6 70 40 22 10 k U; J 50 70 44 25 1; Z
Worker portraits: H 58 5 36 26 10 a U; p 6 5 46 30 o m; p 48 36 46 30 o m; p 6 67 46 30 o m; J 6 39 38 24 1; J 58 70 36 23 1
Red column: J 6 6 30 87 1; s 39 6 22 87 a; H 42 10 16 79 12 p V U; p 64 6 30 30 m; J 64 40 30 53 1; Z
Blueprint claim: bg k; H 6 6 88 30 20 p U; s 6 40 40 1.4 a; J 6 45 40 48 1; p 50 45 44 48 m; Z
Poster spread: bg a; p 20 20 60 60 o m; H 6 5 88 12 12 p c U; H 6 83 88 10 9 k c U
`);

  F('photomonthly', 'The photo monthly and fold-out', 'Russia', 'After USSR in Construction, designed in part by Rodchenko, Stepanova and Lissitzky: one subject per issue, pictures that run edge to edge, panels that unfold and a caption spine holding them together.',
    { pal: ['#e9e1cf', '#1c1a17', '#a8331f', '#5d6b57'], head: 'Bebas Neue', body: 'Source Serif 4' },
`
Three panels: p 0 0 33 100 m; p 34 0 32 100; p 67 0 33 100 m; s 0 60 100 16 p; M 4 61.5 92 13 a c; I 30 2 40 4 w c
Horizon fold: p 0 0 100 38 d; s 0 38 100 24 p; p 0 62 100 38 m; M 5 40 90 14 i c; H 5 55 90 6 5 a c U
Spine captions: p 16 0 84 100; s 0 0 16 100 p; K 2 6 12 16 2.4 a; D 2 28 12 16 2.4 i; I 2 50 12 16 a; M 19 4 76 13 u; H 19 82 76 13 13 u U r
Giant figure: p 12 12 76 88 ; s 0 0 100 12 k; M 3 1 60 10 p; I 66 4 30 4 p r; H 3 72 40 24 14 w U; s 3 69 40 1 a
Gatefold steps: bg p; p 0 0 25 56 m; p 25 5 25 56 m; p 50 10 25 56 m; p 75 15 25 56 m; M 10 73 80 9 i c; H 4 86 92 11 11 i c U
Issue subject: bg a; H 40 4 56 40 20 p U r; p 4 42 70 54 m; M 5 6 32 8 p; N 76 82 22 12 k 03
Lens circle: p 0 0 100 100 m; s 16 18 68 48 a ring; s 22 22 56 40 p ring; M 6 3 88 11 w c; s 0 80 100 20 a; H 6 82 88 15 14 p c U
Relay strip: bg k; M 5 4 90 12 p; p 0 22 20 58 m; p 20 28 20 58; p 40 34 20 58 m; p 60 40 20 58 d; p 80 46 20 50 m; H 45 19 50 18 10 p r U
Monument low: bg p; p 20 4 60 58 a m; H 4 65 92 15 13 a c U; M 10 83 80 9 i c; I 10 94 80 3 i c
Survey split: bg p; p 0 0 70 46; p 72 0 28 22 m; p 72 24 28 22 m; s 0 48 38 52 a; p 40 48 60 30 m; M 42 81 55 10 i; H 4 52 30 44 9 p U
`,
`
Unfold opener: p 0 0 100 62; s 62 44 38 30 a; H 65 47 32 24 10 p U; J 6 66 52 27 2; O 62 78 32 14 2.4 i; Z
Before and after: H 6 4 88 9 10 a c U; p 0 16 49.5 50 m; p 50.5 16 49.5 50; K 6 68 40 4 3 i c; K 54 68 40 4 3 a c; J 6 74 40 19 1; J 54 74 40 19 1; Z
Mosaic of labour: p 0 0 30 58 m; p 32 0 68 18; p 32 20 22 38 m; H 58 22 38 28 11 i U; J 58 52 38 41 1; p 0 60 54 12; J 4 76 48 17 2; Z
Foldout numbers: bg k; N 4 6 30 18 a 180; N 36 6 30 18 p 65; N 68 6 28 18 a 9; O 4 25 30 8 2.4 p; O 36 25 30 8 2.4 p; O 68 25 28 8 2.4 p; p 0 36 100 44 d; J 6 83 88 10 3
Caption rail: p 22 0 78 72; O 4 6 15 20 2.4 i; H 4 30 15 40 7 a U; p 4 76 44 20 m; O 52 76 42 8 2.4 i; J 52 86 42 10 2
Map of works: H 6 5 50 18 11 i U; p 40 16 54 54 o m; N 44 30 8 7 a ●; N 74 44 8 7 a ●; N 58 58 8 7 a ●; J 6 28 30 44 1; J 6 75 88 18 3; Z
Long panorama: p 0 30 100 30; H 6 8 88 16 18 a U c; D 20 24 60 4 2.8 i c; J 6 64 28 29 1; J 36 64 28 29 1; J 66 64 28 29 1; Z
Face and fact: p 22 0 56 56 o m; H 6 60 88 12 12 a c U; D 20 73 60 5 2.8 i c; J 6 80 27 14 1; J 36.5 80 27 14 1; J 67 80 27 14 1
Stepped plates: p 6 6 40 26; p 26 35 40 26 m; p 46 64 40 26; H 52 8 42 18 10 i U; J 6 66 36 27 1; J 70 35 24 26 1; Z
Red dispatch: s 0 0 100 100 a; H 6 6 88 14 16 p U; J 6 24 42 69 1; p 52 24 42 34 m; p 52 60 42 33 m
`);

  F('jugend', 'German line, from Jugend to twen', 'Germany', 'Two German high points: the drawn, whiplash freedom of Jugend (Munich, 1896), and Willy Fleckhaus’s twen (from 1959), a strict 12-column grid broken with hard crops and huge contrasts of size.',
    { pal: ['#f4f0e6', '#101010', '#d6462b', '#2c5f4f'], head: 'Bricolage Grotesque', body: 'Work Sans' },
`
Edge crop: p 38 0 62 100 m; s 0 0 38 100 a; M 3 3 32 7 w; H 3 40 72 40 22 w U bx=k
Black field face: bg k; p 40 18 66 82 m; M 5 4 90 12 w; H 5 24 34 40 13 w; D 5 68 32 14 3.2 b
Giant lowercase: bg a; p 22 30 56 56 o; M 4 2 92 20 k c; H 6 89 88 9 7 p c
Drawn border: bg p; s 4 3 18 12 b blob; s 78 82 18 14 a blob; s 74 4 22 10 a blob a70; M 14 14 72 12 i c; p 18 30 64 46 a; H 18 80 64 10 8 b c
Twelve columns: bg p; M 5 4 40 9 i; H 51 4 44 18 10 a; p 5 24 42 72 m; p 49.5 30 22 30 ; D 74 30 21 38 2.8 i; L 0 49.5 74 45 18 3.4 i
Yellow square: bg p; s 0 0 100 70 a; p 0 30 70 70 m; M 5 4 90 16 p r; H 73 74 24 22 9 i
Spiral name: p 4 4 60 44 o d; p 40 50 52 38 o m; M 4 90 92 9 i c; H 66 12 30 30 9 a r; H 5 58 32 26 9 i
Hard halves: p 0 0 100 48 m; s 0 48 100 4 a; p 0 52 100 48; M 4 38 92 10 u c; H 4 88 60 10 9 u
Munich frieze: bg b; s 0 66 100 34 p hill; p 14 16 72 58 a; M 6 3 88 11 p c; H 10 80 80 12 10 i c; I 10 93 80 3 i c
Type over eye: p 0 22 100 30 m; s 0 0 100 22 i; M 5 4 90 14 p; H 5 58 90 26 17 a; L 0 5 87 42 10 3.4 i; L 1 53 87 42 10 3.4 i
`,
`
Bleed and column: p 0 0 70 100 m; H 73 5 23 30 8 i; J 73 40 23 53 1; Z
Huge initial: N 2 4 40 40 a R; H 48 40 46 20 9 i; J 48 63 46 30 1; p 6 56 38 37 m; Z
Small picture, big space: p 62 10 32 22 m; H 6 40 88 24 20 i; J 6 70 42 23 1; O 62 34 32 4 2.2 a; Z
Grid of twelve: p 6 6 21 20; p 28.3 6 21 20; p 50.6 6 21 20; p 73 6 21 20; H 6 30 88 12 11 a; J 6 45 21 48 1; J 28.3 45 21 48 1; J 50.6 45 21 48 1; p 73 45 21 48; Z
Ornament head: s 34 4 32 12 b blob; H 10 19 80 12 10 i c; D 22 33 56 6 3 a c; J 12 43 36 50 1; J 52 43 36 50 1; s 6 43 2 50 b; s 92 43 2 50 b; Z
Crop to the mouth: p 0 30 100 26 m; H 2 5 96 22 19 k U c; J 6 62 27 31 1; J 36.5 62 27 31 1; p 67 62 33 38 m
Black page: bg k; p 6 6 44 88 m; H 56 10 38 24 11 p; J 56 40 38 40 1; Y 56 84 38 4 2.4 a
Curved portrait: p 45 8 49 66 a; H 6 14 36 30 12 b; D 6 48 34 14 3 i; J 6 66 36 27 1; O 45 77 49 5 2.2 i c; Z
Sequence frames: H 6 5 55 10 9 i; p 6 19 88 17 m; p 6 38 88 17 m; p 6 57 88 17 m; J 6 77 88 16 4; Z
Interview break: Q 6 6 88 34 9 a; p 6 44 30 49 m; J 40 44 26 49 1; J 69 44 25 49 1; Z
`);

  F('lowlands', 'Vienna square and Dutch turning pages', 'Austria · Netherlands', 'Ver Sacrum (Vienna, from 1898) worked in squares, checks and gold; Wendingen (Netherlands, from 1918) built letters and borders out of rules and blocks, and printed on folded sheets.',
    { pal: ['#efe4c8', '#1a1712', '#b07c1c', '#2f4858'], head: 'Staatliches', body: 'Cardo' },
`
Secession square: bg p; s 12 8 76 54 i; p 14 9.4 72 51; M 12 65 76 10 i c; s 12 77 8 5.6 a; s 28 77 8 5.6 a; s 44 77 8 5.6 a; s 60 77 8 5.6 a; s 76 77 8 5.6 a; H 12 86 76 10 6 i c
Gold pillar pair: bg p; s 6 4 10 92 a; s 84 4 10 92 a; M 20 6 60 12 i c; p 22 22 56 56 a; H 22 81 56 13 7 i c
Check band: bg p; s 5 3 10 7 i; s 25 3 10 7 i; s 45 3 10 7 i; s 65 3 10 7 i; s 85 3 10 7 i; s 15 10 10 7 i; s 35 10 10 7 i; s 55 10 10 7 i; s 75 10 10 7 i; M 5 20 90 12 i c; p 5 36 90 46; H 5 85 90 11 8 a c
Built frame: bg b; s 4 3 92 5 k; s 4 92 92 5 k; s 4 8 7 84 k; s 89 8 7 84 k; s 14 11 72 78 p; M 18 15 64 12 i c; p 22 30 56 42; H 18 76 64 10 8 a c
Square quarter: p 0 0 50 35; s 50 0 50 35 a; s 0 35 50 35 i; p 50 35 50 35; M 4 38 42 20 p; H 54 5 42 25 9 k; s 0 70 100 30 p; D 6 76 60 14 3.6 i; I 70 90 24 3 i r
Tall monogram: bg i; M 30 6 40 10 a c; s 49.5 18 1 14 a; p 25 34 50 50 b; H 10 87 80 9 7 p c U
Arched gold: bg a; p 8 6 40 62 a; p 52 20 40 62 a; H 54 5 40 12 7 k; M 8 72 40 9 k c; H 8 86 84 10 7 k c
Block letters: bg p; H 4 4 58 46 20 i U; s 66 4 30 46 b; p 68 6 26 42 m; s 4 53 92 1.4 i; M 4 58 92 14 a; p 4 76 44 20; L 0 52 76 44 9 3.6 i; L 1 52 86 44 9 3.6 i
Folded sheet: bg p; s 50 0 0.4 100 i; p 8 8 38 46 ; p 54 42 38 46 d; M 54 10 42 11 i c; H 8 60 38 24 9 a; H 54 24 38 12 6 i r
Nested squares: bg k; s 8 6 84 59.4 a; s 13 9.5 74 52.4 k; p 18 13 64 45.2; M 8 70 84 13 p c; D 20 86 60 8 3 a c
`,
`
Square head: s 6 5 40 28 i; H 9 9 34 20 8 a U; J 50 5 44 28 1; p 6 37 88 40; J 6 80 88 13 3; Z
Bordered text: s 4 3 92 1.6 a; s 4 93 92 1.6 a; H 12 10 76 10 8 i c; J 12 24 36 64 1; J 52 24 36 64 1; s 50 24 0.3 64 a; Z
Object plates: bg p; p 10 6 36 30 b; p 54 6 36 30 b; O 10 38 36 5 2.2 i c; O 54 38 36 5 2.2 i c; p 10 47 36 30 b; p 54 47 36 30 b; O 10 79 36 5 2.2 i c; O 54 79 36 5 2.2 i c; H 10 87 80 7 5 a c
Side rules: s 14 0 1.4 100 i; s 17 0 0.5 100 i; H 22 6 72 16 13 i U; D 22 24 60 8 3 a; p 22 35 72 34; J 22 73 72 20 3; H 2 20 10 60 6 a v
Gold column: s 66 0 34 100 a; H 70 8 26 34 10 p U; p 70 50 26 30; J 6 8 56 85 2; Z
Frieze top: p 0 0 100 16 d; s 0 17 100 1 i; K 30 22 40 3 2.2 a c; H 6 27 88 14 11 i c; J 6 45 27 48 1; J 36.5 45 27 48 1; J 67 45 27 48 1; s 0 95 100 1 i
Architect's sheet: H 6 5 30 26 9 i U; p 40 5 54 38 m; p 6 46 54 38 m; J 64 47 30 46 1; O 6 87 54 6 2.2 a; J 6 33 30 10 1; Z
Centre medallion: bg p; p 32 30 36 36 o; H 10 8 80 14 11 a c U; J 6 30 22 62 1; J 72 30 22 62 1; D 30 72 40 20 3.4 i c
Stepped blocks: s 6 6 30 20 i; s 36 16 30 20 a; s 66 26 28 20 b; H 8 9 26 15 6 p; H 38 19 26 15 6 k; H 68 29 24 15 6 p; J 6 52 88 41 3; Z
Closing ornament: bg i; s 38 16 24 17 a diamond; H 12 40 76 14 10 p c; J 24 60 52 24 1; s 20 89 60 0.6 a
`);
})();
