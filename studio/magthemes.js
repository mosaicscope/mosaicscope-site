/* 1400 magazine themes for MosaicScope Studio. Built and checked so that no two are alike.
   Each line: name|category|paper ink accent accent2|head font|reading font|texture|frame|photo look|headline effect|capitals|line up|headline size|letter spacing|cover format */
window.StudioMagazineThemes = (function () {
  'use strict';
  const CATS = ["Fashion","Beauty","Travel","Food","Architecture","Interiors","Music","Sport","Nature","Ocean","Science","Space","Technology","Art movements","Cinema","Decades","Seasons","Places","Luxury","Wellness","Couture minimal","Sculptural","Deconstructed","Surreal couture","Street raw","Maximal","Monochrome","Future couture","1890s to 1910s","1920s","1930s","1940s","1950s","1960s","1970s","1980s","1990s","2000s","2010s","2020s","Painted miniatures","Hand-painted cinema","Matchbox and label art","Story magazines for children","Block print and textile","Folk painting traditions","Modern design and the arts","Weeklies and reportage","Germany: Jugend line","Austria: Vienna square","Netherlands: Turning pages","Russia: Constructed diagonals","Japan: Vertical rhythm","Switzerland: Strict grid","Poland: Painted poster","Italy: House and design","France: Poster and plate","Britain: Youth and fanzine","Nordic: Quiet north","South Africa: Street energy","Nigeria: Verse and woodcut","Morocco: Pattern and poetry","Egypt: Caricature weekly","Brazil: Colour and curve","Argentina: Satire and tango","Mexico: Print workshop","United States: Counterculture","China: Shanghai pictorial"];
  const GROUPS = ["Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","Looks","High fashion","High fashion","High fashion","High fashion","High fashion","High fashion","High fashion","High fashion","Through the years","Through the years","Through the years","Through the years","Through the years","Through the years","Through the years","Through the years","Through the years","Through the years","Through the years","Through the years","India","India","India","India","India","India","India","India","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world","Around the world"];
  const NOTES = ["","","","","","","","","","","","","","","","","","","","","Let empty space do the work: one picture, one high-contrast serif, very few words. It follows the white-space approach Alexey Brodovitch used as art director of Harper’s Bazaar from 1934.","Treat the body and the type as architecture: big solid shapes, arches and circles, and a name set like a carved sign.","Show how it was made: cut paper, tilted blocks, contact sheets and overlaps. David Carson’s Ray Gun in the early 1990s is the best known example of breaking layout rules on purpose.","Make one thing impossible: a doubled face, a picture inside a picture, a colour that should not be there. Keep everything else calm so the trick reads at once.","Shoot it straight and set it loud. i-D, started by Terry Jones in 1980, made plain full-length street portraits and a playful logo its signature.","More is the idea: patterns, frames, stickers and clashing colour. Rank the words by size so the eye still knows where to start.","Black and white picture, one accent used once. Contrast of size and weight replaces colour.","Cold light, wide technical type and measured marks, as if the clothes were being tested.","Covers were illustrations in a frame, like small posters. The illustrated cover was at its height in the 1910s and 1920s.","Geometry took over: sunbursts, arches, strong diagonals and lettering drawn with a ruler. Vogue’s first colour photograph cover came in 1932, so drawing still ruled these years.","Photography and space arrived. Brodovitch joined Harper’s Bazaar in 1934 and opened up the page; picture weeklies put one large photograph under a boxed name.","Wartime and after: thick borders, plain bold names and short orders in big letters, made to be read quickly and printed cheaply.","The studio portrait and the modern grid. Names sat big and confident; in Germany, Willy Fleckhaus’s twen (from 1959) cropped pictures hard and set heavy sans headlines.","The big idea. George Lois’s Esquire covers of the 1960s made one witty composite picture carry the whole argument; elsewhere colour went psychedelic.","Two voices: soft warm lifestyle covers with rounded lettering, and by 1977 the cut-and-paste of punk flyers.","New wave design. Neville Brody art directed The Face from 1982, running type up the side, cutting pictures tight and building pages out of shapes.","A split decade. David Carson’s Ray Gun tore up the grid, while Fabien Baron’s 1992 redesign of Harper’s Bazaar set one elegant Didot in wide white space. Newsstand gloss filled every edge.","Celebrity faces, big numbers and many cover lines. One critic argued that by this time the ideal cover had moved from shock towards seduction.","Print slowed down: independent titles used small pictures, wide margins and plain type, or a cover made of words alone.","Screens shaped print: grids of many faces, very large type, layered shapes and saturated colour that still reads as a thumbnail.","Flat jewel colour, a ruled and painted margin and a scene held inside a frame, after Mughal, Rajput and Pahari miniature painting.","Huge painted faces, hot colour and slanted titles, after the hand-painted film posters of Indian streets.","One emblem, two or three flat inks and a ruled box, after the printed labels of Indian matchboxes.","Panels, speech shapes and bright flats, after children’s story magazines such as Chandamama, founded in 1947, and the Amar Chitra Katha comics that began in 1967.","Small motifs repeated by hand with a slight wobble and natural dye colour, after block printing and Indian textiles.","Bold outlines and grounds filled with pattern, after Kalighat, Madhubani, Warli, Gond and Pattachitra painting.","Generous pictures and a calm grid for art and architecture writing, an approach associated with Marg, founded in Bombay in 1946 with Mulk Raj Anand as editor.","Picture-led covers with a strong title band, after the Indian picture weeklies. The Illustrated Weekly of India ran for more than a century.","Whiplash curves and drawn plant borders, after Jugend, the Munich weekly founded in 1896 that gave Jugendstil its name.","Square formats, checker borders and gold, after Ver Sacrum, the magazine of the Vienna Secession from 1898.","Heavy rules and built-up lettering, after Wendingen, the Dutch art and architecture magazine started in 1918.","Red wedges, steep angles and cut-out photographs, after the constructivist magazines of the 1920s.","Columns that read down the page, open space and one small strong accent, as Japanese magazines often set their covers.","A measured grid, ragged-right sans serif and nothing decorative, as set out in the journal Neue Grafik from 1958.","Hand-painted shapes and a single surreal idea, after the Polish poster school and the design magazine Projekt, founded in 1956.","One beautiful object, wide margins and elegant type, after Domus, the Milan magazine founded by Gio Ponti in 1928.","Lithographed flat colour and drawn lettering, after the French poster and the illustrated fashion plate.","Tight condensed type, cropped portraits and photocopy grit, after youth magazines such as The Face, launched in 1980, and the fanzines around punk.","Pale grounds, honest photographs and plenty of air, after Scandinavian design.","A huge name, a confident portrait and bold strips of news, after Drum, the Johannesburg magazine begun in 1951.","Woodcut marks, indigo cloth and strong serif type, after Black Orpheus, the literary magazine founded in Ibadan in 1957.","Geometric tilework against poetry and criticism, a mix close to Souffles, the Rabat review founded in 1966.","Caricature, commentary and a lively masthead, after Rose al-Yusuf, the Cairo weekly founded in 1925.","Saturated colour, sweeping curves and big picture features, after O Cruzeiro, the illustrated weekly launched in 1928.","Drawn satire, ornament and theatre colour, after Caras y Caretas, the Buenos Aires weekly of 1898.","Cut paper, strong relief printing and fearless pink, after Mexican popular print and the Taller de Grafica Popular workshop of 1937.","Swirling colour, road signs and photocopied pages, after the underground press and concert posters of the 1960s and later zines.","Witty drawing and deco glamour, after the Shanghai pictorials of the 1930s such as Modern Sketch, begun in 1934."];
  const ROWS = `
Atelier Chalk|0|deecf01a1f209f7f6f178086|Instrument Serif|EB Garamond|none|sidebar|crisp|none|0|as|1|0.03|
Black Tie Hour|0|20342df7f3ecc6ab46be4321|Instrument Serif|Lora|linen|thin|crisp|none|1|left|0.94|-0.02|
Runway Red|0|e6eaec18090be32832ed19a9|Prata|Tenor Sans|linen|sidebar|mono|outline|1|left|0.88|0.03|
Silk Ivory|0|f8fafd0e1926755e4e158809|Italiana|Tenor Sans|grain|thin|soft|outline|0|right|0.88|-0.02|
Denim Edit|0|fdfcf9151c233480cc47331f|Prata|Tenor Sans|linen|sidebar|mono|outline|1|right|1|0.08|
Velvet Rope|0|390a37ecefecce2f86eb14e3|Julius Sans One|Inter|none|sidebar|clean|outline|1|center|0.94|0|
Powder Room|0|f89ae00f090ba73f6a196317|Instrument Serif|Inter|none|none|soft|outline|1|center|1|0|
Camel Coat|0|dff6ec250b16a87756c47d86|Prata|Lora|grain|thin|mono|outline|1|center|1.06|0|
Midnight Sequin|0|090d11f5f4f86d43e8105833|Instrument Serif|Lora|linen|sidebar|crisp|outline|0|as|1.06|0.03|
Street Cast|0|d1f8da133c1de13210c5f0d8|Italiana|Inter|none|double|mono|outline|0|as|1.06|0.08|
Linen Season|0|ded0f7212618697743c58442|Instrument Serif|EB Garamond|linen|none|clean|outline|0|left|1.06|-0.02|
Patent Leather|0|21161ae6d7dddf5f85231172|Prata|Tenor Sans|linen|sidebar|crisp|outline|0|right|1.12|0.08|
Sartorial Grey|0|dfdaf61d18333a4c6862d373|Gloock|Lora|linen|thin|crisp|outline|0|center|1.12|0.03|
Couture Lilac|0|e4e7f4342e0d793fb2843395|Bodoni Moda|Lora|linen|none|crisp|none|1|center|1.06|0.03|
Safari Tailor|0|5a3408eeebe0ad8e47522920|Prata|Lora|linen|double|clean|outline|1|as|1.06|0|
Liquid Chrome|0|2c1b0bd4dee94c789517db9e|Instrument Serif|Inter|grain|sidebar|crisp|none|1|left|1|0|
Ballet Studio|0|f4e1f00d3315c55977f5a4e7|Julius Sans One|Tenor Sans|linen|double|soft|outline|0|as|1.12|0.08|
Varsity Cloth|0|1c1168e3eaf73b63e5a7eef0|Bodoni Moda|EB Garamond|linen|double|clean|outline|1|center|0.94|0.08|
Houndstooth Press|0|defadd0d1b0c2c2c2ce7c392|Italiana|Lora|linen|thin|clean|none|1|right|1|0.08|
Emerald Gown|0|0c531ce2f0ec07b06b6ad966|Prata|Lora|linen|thin|mono|outline|1|as|1.06|0.08|
Butter Knit|0|8af5d315372c8d7d0796a3d5|Bodoni Moda|Tenor Sans|linen|double|clean|outline|0|left|0.94|-0.02|
Terracotta Weave|0|fbe8f0240a14d36342ddddc1|Gloock|Inter|linen|sidebar|soft|none|1|center|1|-0.02|
Orchid Bloom|0|980f44f6f8f7cf89ce213e95|Prata|Lora|grain|double|clean|none|1|right|1.12|0|
Frost Parka|0|f4d4ea10050c29869b8d98c6|Julius Sans One|Lora|linen|thin|mono|outline|0|as|0.94|-0.02|
Lacquer Nail|0|8efa8b1810129c1431332447|Instrument Serif|Inter|grain|sidebar|clean|outline|1|right|1|-0.02|
Rosewater|1|dbece516070bd34f5e350feb|Playfair Display|Karla|bokeh|arch|warm|shadow|1|center|1.12|0.08|
Night Serum|1|410b49e8ceeb41d7d593a5c4|Marcellus|Manrope|bokeh|arch|warm|shadow|0|as|1.06|0.03|
Peach Fuzz|1|8b0714eadadceeb78abf1fc5|Young Serif|DM Sans|grain|none|clean|none|0|center|1.06|0.03|
Clay Mask|1|faf6ea0d1531a284731b176d|Yeseva One|DM Sans|none|thin|clean|shadow|1|left|1.12|0|
Glass Skin|1|e5eff21b15132086c61be3ed|Cormorant Garamond|Manrope|grain|none|warm|none|1|left|0.88|0.03|
Berry Stain|1|0f2f41f3e1e8df1d819f1c12|Playfair Display|DM Sans|bokeh|arch|bright|shadow|1|as|0.94|0.03|
Vanilla Balm|1|fb898c2910115e4c141d3cb7|Yeseva One|Manrope|none|arch|bright|shadow|0|right|0.94|0.03|
Sage Ritual|1|f6dff911260f59874baafad7|Cormorant Garamond|Manrope|none|arch|bright|shadow|0|right|1.12|0|
Gold Dust|1|464b12e3e1f7c9b11531ced3|Yeseva One|DM Sans|bokeh|none|soft|shadow|1|as|1.06|-0.02|
Lavender Mist|1|d187f61a171b673c96ba59f5|Young Serif|Lora|bokeh|corners|warm|shadow|0|left|0.94|0|
Coral Tint|1|f8f5f6262b29fd460e532235|Young Serif|Lora|grain|corners|soft|none|1|left|0.94|-0.02|
Onyx Liner|1|1c1932f4f6e5d9d8e9a2330a|Yeseva One|Lora|bokeh|corners|clean|none|1|right|1.12|0|
Honey Glow|1|f9fcfb352913aa89053fcddd|Marcellus|DM Sans|bokeh|thin|soft|none|0|center|1.12|0.08|
Plum Shadow|1|184811e8ccefc56fe2bce4ae|Yeseva One|Manrope|bokeh|corners|soft|shadow|1|center|1.12|-0.02|
Mineral Water|1|e998fc24292329625dd52be4|Young Serif|DM Sans|bokeh|none|soft|shadow|1|center|1|0.08|
Cocoa Butter|1|fa90a4140e0f6f3b1fe33f4b|Young Serif|Karla|bokeh|arch|warm|shadow|1|as|1|0.08|
Petal Press|1|baf8ab141813cc4d82e987ec|Marcellus|DM Sans|grain|none|warm|none|1|as|0.88|-0.02|
Mint Cream|1|f0fafb182722116548a6b412|Yeseva One|Karla|bokeh|corners|warm|shadow|1|right|1|0|
Amber Oil|1|143145ebdcd1f2741ecd91c3|Yeseva One|Karla|bokeh|corners|clean|shadow|0|as|0.88|0.08|
Pearl Finish|1|eeede93d36136689b1c4747a|Cormorant Garamond|DM Sans|none|arch|clean|shadow|0|as|1.12|-0.02|
Hibiscus Lip|1|f5f3ec10173dff0d41e0a57f|Playfair Display|Karla|bokeh|corners|soft|shadow|0|right|0.94|0|
Oat Milk|1|a3a20710100e584c3ba15b60|Playfair Display|Manrope|bokeh|corners|soft|shadow|0|right|1|0.03|
Iris Wash|1|e7f0f715182c2029b2f275bd|Young Serif|Karla|grain|none|clean|shadow|1|right|0.94|-0.02|
Copper Glaze|1|09111be6ded4924e32b92a47|Young Serif|Manrope|grain|arch|soft|none|0|right|0.94|0.03|
Snow Algae|1|1f3b11eee9f1f594b4251ade|Marcellus|Lora|grain|corners|bright|shadow|0|as|1.12|0.03|
Riviera Morning|2|f4dbee1c0e19007bc8e50ca0|Alfa Slab One|Libre Franklin|grain|topband|faded|strip|1|right|1.06|0|
Desert Road|2|9e0916fcf6f2ed8349dcea6d|Fjalla One|Source Serif 4|none|corners|clean|none|1|right|1.06|0.08|
Alpine Pass|2|090e5bdcddef3a6b95614a07|Alfa Slab One|Source Serif 4|paper|corners|warm|none|0|right|0.94|-0.02|
Spice Market|2|433b14f3e5dedf593a1e641f|Oswald|Libre Franklin|grain|thick|warm|none|1|right|1.12|-0.02|
Island Ferry|2|f8edcf392f100b969eddc897|Fjalla One|Inter|grain|none|faded|strip|0|center|1|-0.02|
Old Quarter|2|f6f5df0f113a7b4532dee4c2|Alfa Slab One|Libre Franklin|grain|topband|clean|none|0|center|0.88|0|
Northern Lights|2|340c50f6f9f723e8771eb710|Oswald|Lora|none|topband|vivid|strip|0|left|1|0.03|
Lemon Coast|2|185295f7f5f0e29e04972579|Josefin Sans|Libre Franklin|none|topband|warm|none|1|right|0.94|0|
Night Train|2|2e0a09e7d9d9f8a92882ba0b|Josefin Sans|Source Serif 4|grain|none|faded|strip|0|center|1.12|0|
Jungle Trek|2|440c3ae1e6e22588406dddc4|Josefin Sans|Libre Franklin|none|thick|clean|strip|1|as|1|-0.02|
Harbour Town|2|ef90c41f22261536650ddb9e|Marcellus|Source Serif 4|grain|thick|warm|strip|1|as|1.12|0|
Saffron Temple|2|f8e9e5231a0dad7800e59d70|DM Serif Display|Lora|paper|topband|warm|strip|1|center|0.94|0.08|
Glacier Walk|2|f58dbc0c15111a5d75a76e32|Oswald|Lora|paper|topband|warm|strip|0|left|0.94|0|
Vineyard Weekend|2|f8dbfa0f080b6d1143ebcbbc|Marcellus|Inter|none|none|vivid|strip|0|right|1.12|-0.02|
Savanna Dusk|2|3d1010eed8d8ec8c6668738e|Josefin Sans|Inter|grain|none|faded|strip|0|center|0.88|0.03|
Azulejo|2|f3dfe316201e0d227cbb5e5b|DM Serif Display|Source Serif 4|none|topband|vivid|none|1|center|0.88|0|
Fjord Cabin|2|083831dde0e06b889cd324ef|Josefin Sans|Source Serif 4|none|thick|warm|strip|1|left|1.12|0|
Red Canyon|2|f5e08b0e0b0a852a08588552|Marcellus|Source Serif 4|grain|corners|warm|strip|1|as|1|0|
Monsoon Season|2|1b0c0df8eced2c6a64e91756|DM Serif Display|Source Serif 4|grain|topband|faded|strip|1|center|1|0.03|
Passport Stamp|2|ededeb131025442b8859e715|Oswald|Source Serif 4|none|thick|clean|strip|0|left|0.88|0.03|
Volcano Trail|2|491725f1dbe1ee875ca08c1e|Alfa Slab One|Lora|none|topband|warm|strip|0|right|0.94|0|
Cherry Orchard|2|f7e9ec0a1f1ba74d71bc812c|Oswald|Inter|grain|corners|warm|strip|1|right|0.88|0|
Backpack Diary|2|5c3711eef5df7fac3b166e6c|Oswald|Source Serif 4|paper|topband|vivid|none|1|left|1.06|-0.02|
Lantern Festival|2|121918e2f4f2e655721f5559|Marcellus|Source Serif 4|grain|thick|clean|strip|1|as|0.94|0|
Salt Flats|2|e9f4f72026282693aee86ee8|Alfa Slab One|Source Serif 4|none|topband|vivid|strip|0|as|1|0.08|
Sourdough|3|f8e1e3190809ab680fd40d15|Arvo|DM Sans|paper|thick|warm|strip|0|left|0.88|-0.02|
Tomato Vine|3|07438be8ddcfeb6d56f4d5b2|Abril Fatface|Crimson Pro|paper|none|warm|offset|1|center|0.94|0.08|
Espresso Bar|3|14140deff2dda1673df4f07f|Shrikhand|DM Sans|speckle|sidebar|clean|strip|0|left|0.94|0.08|
Citrus Press|3|f3f587110b05b66b001c16ee|Abril Fatface|Merriweather|speckle|thick|vivid|offset|1|center|1.06|0|
Olive Grove|3|f7f3ea0f1b3175971e2417cc|Shrikhand|Crimson Pro|speckle|sidebar|clean|offset|0|as|1.12|-0.02|
Blackberry Jam|3|343020efd4e6db3f98a1c2fa|Bowlby One|Karla|paper|double|crisp|offset|0|left|1|0|
Pistachio Cart|3|a1fc95201b20448629a283c4|Young Serif|DM Sans|none|sidebar|warm|offset|0|center|0.94|0|
Chilli Oil|3|0e4d1deed2ccf26523f0e997|Arvo|Crimson Pro|speckle|double|crisp|strip|1|as|0.88|0|
Sea Salt Kitchen|3|f6ded1050f142286b728df2c|Bowlby One|Crimson Pro|speckle|double|warm|offset|0|as|0.94|0.03|
Butcher Block|3|f3f8fc11253767110b126a90|Lobster|DM Sans|paper|double|vivid|strip|0|as|0.94|0|
Matcha Counter|3|daf4d829222a308c2bd1e943|Lobster|DM Sans|speckle|thick|crisp|strip|0|as|1.06|0|
Caramel Crackle|3|300e08f7f1e8a6610d2d117e|Shrikhand|Merriweather|paper|sidebar|warm|offset|0|as|1.06|0|
Rhubarb Patch|3|4b1342eef4efbf5181bad8be|Arvo|Merriweather|none|double|vivid|none|1|as|1|-0.02|
Charcoal Grill|3|0f2f1ad7e7dcf094003f6e46|Abril Fatface|Karla|speckle|double|crisp|offset|0|right|1|0.08|
Fig Season|3|f0d8f1250c25ac2fa7318814|Arvo|DM Sans|speckle|double|warm|strip|1|center|0.88|-0.02|
Buttermilk|3|f2f7d116113dbc7c14475124|Young Serif|Karla|speckle|sidebar|clean|strip|0|right|1.06|0.08|
Herb Garden|3|a0fc9b140b152e865853f43f|Arvo|Merriweather|paper|thick|warm|none|1|center|0.88|0.08|
Paprika House|3|9a0c3ed7f2e9fb7f565c5e35|Bowlby One|Karla|none|sidebar|vivid|offset|1|left|0.94|0.03|
Oyster Shack|3|0a3b20f3cfe2508684185ad4|Young Serif|Karla|none|double|vivid|strip|0|as|0.88|0.03|
Berry Sorbet|3|d8e3f30a111aef1a747c3514|Shrikhand|Crimson Pro|paper|double|crisp|offset|0|right|1.06|-0.02|
Noodle Night|3|0a1e2ee7eff5edb84b302b3c|Arvo|Crimson Pro|paper|none|crisp|offset|1|right|0.88|-0.02|
Cider Mill|3|113b7beeebe8c27e0ad93428|Lobster|Merriweather|paper|sidebar|crisp|offset|0|as|1.06|0|
Coconut Lime|3|e7f3dd0f180935910e60d1e1|Shrikhand|Merriweather|paper|double|vivid|strip|0|right|1|0.03|
Cacao Nib|3|221e18ebedf087644c23821a|Arvo|Merriweather|paper|sidebar|warm|offset|0|left|1|0.03|
Blue Plate|3|c1b2f712140d0949e93f384d|Abril Fatface|Crimson Pro|none|double|clean|offset|1|right|1.06|0.08|
Raw Concrete|4|d6f6df181514c6421473ea1f|Unica One|Manrope|concrete|none|mono|outline|1|right|0.94|-0.02|
Blueprint|4|3d1888f2f4fa557df293d00f|Big Shoulders Display|Inter|concrete|none|clean|outline|0|left|0.88|0.08|
Glass Tower|4|182a27f2ced5218ff076f0de|Space Grotesk|IBM Plex Serif|grid|thin|cool|outline|1|as|1.12|0|
Brickworks|4|d5f1d9112e169a3d15621f40|Big Shoulders Display|IBM Plex Serif|grid|corners|crisp|outline|0|center|1.12|0|
White Cube|4|dfeaea311d1e0f0f0f50f3e0|Syncopate|IBM Plex Serif|none|corners|clean|outline|1|as|0.88|0.08|
Steel Frame|4|2c2417f7f4e9ffe607efbc32|Big Shoulders Display|Manrope|concrete|none|crisp|outline|0|as|1|0.03|
Terrazzo Floor|4|f4d9dd411018c43c61ee3d52|Archivo Black|Manrope|none|offsetbox|clean|outline|1|right|0.94|0.08|
Timber Vault|4|0b2342f1ede79c5f3c2b5a81|Staatliches|IBM Plex Serif|concrete|thin|mono|outline|1|center|1.06|-0.02|
Brutal Block|4|f8989e2b0e0faf2900734541|Staatliches|Inter|concrete|thin|clean|none|1|right|1|0.03|
Arcade Arches|4|edf9f20f16121a3f362316bb|Space Grotesk|Manrope|grid|thin|crisp|none|1|right|0.88|0.08|
Skylight|4|f8dfed0c1d131876f3e5c1dc|Staatliches|Inter|concrete|offsetbox|crisp|outline|1|center|1.12|-0.02|
Copper Dome|4|181714d9e2ee337d624d630d|Unica One|Work Sans|concrete|none|crisp|outline|0|as|1|0|
Stair Core|4|dee9df0e0b0ec6625b83c468|Unica One|Inter|concrete|corners|crisp|none|0|left|0.94|0.08|
Green Roof|4|254783f3efe755ad56eb47cf|Big Shoulders Display|IBM Plex Serif|grid|sidebar|crisp|outline|1|right|1.12|0.03|
Marble Hall|4|f6dbdd2511138e795f511c26|Syncopate|Inter|concrete|sidebar|mono|outline|0|left|1.12|0.03|
Scaffold|4|3c150ed8eff3ffa02b8186e4|Syncopate|Inter|grid|sidebar|mono|outline|0|left|1|-0.02|
Pavilion|4|d6e9f713223515347a125572|Archivo Black|Manrope|concrete|offsetbox|cool|none|0|right|1.06|-0.02|
Limestone|4|09269ef1eee79f8b3d106026|Archivo Black|IBM Plex Serif|grid|sidebar|clean|none|1|as|0.88|0.08|
Cantilever|4|47360eced8f1fb4c00c168c4|Space Grotesk|Work Sans|concrete|sidebar|crisp|none|1|left|1.06|0|
Courtyard Tile|4|f0a49e192d2f056d67db265e|Syncopate|IBM Plex Serif|grid|corners|crisp|none|1|center|1|0|
Obsidian Lobby|4|06162befe6dbcfc69595a7e7|Space Grotesk|IBM Plex Serif|concrete|sidebar|cool|none|1|left|1|0|
Monolith|4|0f184cf2eed46b727c0d1466|Staatliches|Inter|grid|offsetbox|cool|none|0|center|0.88|-0.02|
Viaduct|4|f5e9e92d121d88365f48e9c2|Syncopate|IBM Plex Serif|concrete|sidebar|cool|outline|0|right|1.06|0.03|
Atrium Fern|4|182018f6f2f60f86413680bd|Syncopate|Manrope|grid|offsetbox|cool|none|0|left|0.94|-0.02|
Survey Line|4|dbf9e81c1117834119274126|Staatliches|Work Sans|concrete|sidebar|crisp|none|1|right|1.06|0|
Oak Table|5|f5f4f10c0b0a6f4d28cb3db1|Poiret One|Karla|linen|none|soft|none|0|right|0.94|0|
Velvet Sofa|5|0f3836f0d1d31f8aacdc7739|Fraunces|Libre Franklin|none|arch|faded|none|0|left|1.12|0|
Rattan Sun|5|fbf48f1d160dc6770d222b47|Zilla Slab|Libre Franklin|paper|none|faded|none|1|left|1.06|0.08|
Plaster Wall|5|fbf8f919302b81634fee2251|Tenor Sans|Libre Franklin|none|thin|soft|none|1|as|1.06|-0.02|
Indigo Dye|5|ae92f6080a16282ec4dbb897|Tenor Sans|Lora|linen|thick|faded|none|0|as|0.88|0|
Reading Nook|5|3c490eded8f4d4ad59838326|Poiret One|Karla|paper|arch|faded|none|0|as|0.88|0.03|
Ceramic Studio|5|f7fafb0c0e0e339099790f48|Oranienbaum|Crimson Pro|paper|thick|faded|none|0|right|1.12|0.03|
Moss Parlour|5|1b1d18e5eeda5f8c3853f23e|Oranienbaum|Crimson Pro|none|thin|clean|none|0|right|0.88|0|
Peony Hall|5|d9f3d32e0f35b4356816dc32|Cardo|Crimson Pro|paper|arch|warm|none|0|right|1.06|0|
Walnut Study|5|45470bf1f1d7ba8e4ade7fec|Zilla Slab|Libre Franklin|none|arch|clean|none|1|as|1.12|0.08|
Sunroom|5|eceef8302e21a27300447d0d|Poiret One|Libre Franklin|linen|thick|warm|none|0|right|0.94|0.03|
Slate Hearth|5|533d0ce7eef17690a4525133|Cardo|Crimson Pro|linen|thin|clean|none|0|right|0.94|0.08|
Gingham Kitchen|5|e2f8e31e1b1e9f2322ce6310|Fraunces|Crimson Pro|linen|none|warm|none|1|left|1.12|0.08|
Cane Chair|5|062575e9edf8987b28c8d2ee|Poiret One|Libre Franklin|none|thin|clean|none|0|left|1.06|0.03|
Bluestone|5|fb8ec2160d113a5a8d2721d0|Tenor Sans|Crimson Pro|linen|arch|clean|none|0|center|0.88|0|
Persimmon Door|5|f8cfd936241ac5511314697a|Tenor Sans|Karla|paper|arch|clean|none|0|left|1.12|0|
Quiet Corner|5|aceca52a112c56825dcf0e68|Poiret One|Lora|linen|thick|faded|none|1|left|0.88|-0.02|
Wine Cellar|5|1c1b15ced4f0b93a6ae0df3c|Zilla Slab|Crimson Pro|linen|thin|warm|none|0|as|1.12|0|
Linen Cupboard|5|eceaf32a300e7a82a6a5df4d|Poiret One|Libre Franklin|paper|none|faded|none|0|as|1.12|0.08|
Folding Screen|5|ecfaef16071325463b362b4d|Fraunces|Lora|paper|none|clean|none|1|as|0.88|-0.02|
Mid Century|5|faa6bb081411a34725de2beb|Fraunces|Libre Franklin|linen|arch|faded|none|0|left|1.06|0.08|
Lamp Glow|5|242a08f7f9e9ffe0941d3dd6|Tenor Sans|Crimson Pro|linen|arch|soft|none|0|center|0.94|-0.02|
Porcelain Shelf|5|f3f3f431261729489d7a6408|Tenor Sans|Crimson Pro|none|thick|soft|none|1|as|1|-0.02|
Fireside|5|4f2f0cf3f6fadd603867ef4d|Poiret One|Libre Franklin|linen|none|soft|none|1|left|1|0|
Window Seat|5|fbea89342f15817fae6c24d2|Oranienbaum|Lora|paper|thick|warm|none|1|center|1|0.08|
Vinyl Night|6|051813eee4e6ff03193cbef2|Rubik Mono One|Work Sans|scanlines|offsetbox|duo|outline|0|center|1.06|0.08|
Jazz Cellar|6|0e442df6f3f4f1aa1526ef59|Bungee|Space Mono|none|thick|mono|strip|0|as|1.06|-0.02|
Garage Rehearsal|6|f8e1ec2814148803084ceeb1|Teko|Work Sans|halftone|topband|duo|outline|1|as|1.06|0.03|
Synth Wave|6|32330cf0f1cefb3cee55d02d|Anton|Space Grotesk|none|offsetbox|duo|strip|1|left|0.94|0|
Folk Field|6|f7f5f116130c878b2b573910|Anton|Space Grotesk|scanlines|offsetbox|duo|strip|1|center|0.88|0|
Club Laser|6|3e1034d9eef112ffffd9592a|Anton|Work Sans|none|topband|vivid|outline|1|center|0.88|0|
Cassette Deck|6|f3f9810b0a12ea4d00cfd4b5|Rubik Mono One|DM Sans|scanlines|offsetbox|vivid|offset|1|left|0.94|0.03|
Opera Box|6|861361f6deeed9778d14bb2e|Anton|Work Sans|scanlines|topband|crisp|shadow|0|left|1.12|0.03|
Drum Machine|6|3b4a0becf3d8c8f7271d9311|Six Caps|Work Sans|grain|thick|vivid|strip|1|left|0.94|0|
Choir Loft|6|f7f1eb0e161e3240d53d4731|Teko|Space Mono|scanlines|thick|vivid|offset|1|left|1.12|0.08|
Soul Kitchen|6|eceae2171d30853b1e3b37b9|Monoton|Space Grotesk|none|offsetbox|duo|strip|0|right|1.06|0.08|
Punk Flyer|6|daf6e61e0c14ff095635d07d|Six Caps|Space Grotesk|scanlines|none|crisp|shadow|0|left|0.88|0|
Lo Fi Rain|6|191434d6deeb5075d5ebd285|Rubik Mono One|Space Grotesk|scanlines|offsetbox|vivid|strip|0|as|1.12|0.08|
Brass Section|6|13318deee4cbf7960a12c038|Rubik Mono One|DM Sans|scanlines|offsetbox|duo|shadow|0|as|0.88|-0.02|
Ambient Drift|6|670573edf4f24bc5a9966cf6|Teko|Work Sans|halftone|offsetbox|duo|shadow|1|right|0.94|0|
Basement Rave|6|402c11d6e1ef9c4bff551f4e|Monoton|Space Grotesk|grain|topband|duo|shadow|0|left|1|-0.02|
Country Porch|6|07389bf7f5f2cc775d5868d9|Six Caps|DM Sans|scanlines|offsetbox|vivid|outline|0|center|0.94|0.03|
Festival Wristband|6|edf6f91b2e290498615f2818|Monoton|Space Mono|halftone|none|mono|offset|0|right|1|0|
Record Shop|6|962208f2ebea74a6b281ec6e|Bungee|Space Grotesk|halftone|topband|duo|outline|0|right|1.06|0|
Encore|6|3e1f19f4f1f0ffe234adf1c8|Anton|Work Sans|scanlines|topband|vivid|shadow|1|right|1|0.03|
Neon Karaoke|6|044e23f3ecefff45a2076137|Rubik Mono One|DM Sans|grain|none|vivid|outline|0|as|0.94|-0.02|
String Quartet|6|e2e7eb170f0849261c507def|Rubik Mono One|DM Sans|scanlines|thick|crisp|outline|1|as|1.12|-0.02|
Bass Drop|6|ebe5e2150f234c00f3d3f1b7|Monoton|Space Mono|scanlines|thick|crisp|outline|0|right|1.06|-0.02|
Radio Static|6|161f21dce6ebaec5d2f6baa2|Anton|Space Mono|scanlines|thick|mono|outline|0|as|1.06|-0.02|
Tambourine|6|f7eed6111c3aff035f1e18a8|Six Caps|Work Sans|scanlines|topband|mono|strip|0|left|1|0|
Final Whistle|7|211911efe7dee5000aaef01f|Big Shoulders Display|Inter|speed|topband|vivid|offset|1|as|1.12|0|
Pool Lanes|7|461f0eebe4e10095db9612d1|Big Shoulders Display|DM Sans|speed|thick|crisp|offset|1|center|0.88|0.03|
Trail Runner|7|f1f7fb301e0de36d001b2093|Audiowide|DM Sans|speed|topband|cool|offset|1|as|1|0.08|
Court Vision|7|202115f1e5d5ff8321d51ae1|Bowlby One|Libre Franklin|halftone|sidebar|vivid|strip|1|center|1.12|0.03|
Summit Push|7|f3f3f71111150452ff1baf35|Bowlby One|DM Sans|halftone|sidebar|vivid|strip|0|right|1.12|0|
Skate Bowl|7|0d2645f2f5f8f2268850bf50|Big Shoulders Display|Manrope|none|thick|cool|shadow|0|right|0.88|0|
Clay Court|7|531318f9efebd53b21d7e3cd|Audiowide|Libre Franklin|grain|topband|cool|offset|0|as|1|0.03|
Velodrome|7|1b0e42d9d1eeb8fd08e32c51|Audiowide|DM Sans|grain|thick|mono|offset|1|as|1.12|-0.02|
Ring Corner|7|7a084df2cce3f64a3d6f3fd6|Ultra|Libre Franklin|grain|none|crisp|shadow|1|left|1|-0.02|
Ski Patrol|7|f5fefb201b1cde1c59cac7e8|Staatliches|Inter|halftone|sidebar|crisp|offset|1|as|0.94|0|
Cricket Green|7|daf6d6270c2a31632b1d9c7c|Audiowide|DM Sans|none|none|mono|offset|1|as|1.06|-0.02|
Surf Report|7|f7f9fd112a2a009b88396826|Bebas Neue|Libre Franklin|speed|sidebar|cool|shadow|0|center|0.94|0.08|
Gym Chalk|7|f9f5eb2b230b141f2a31e74e|Bebas Neue|DM Sans|halftone|none|vivid|strip|1|right|1.12|0.08|
Paddle Club|7|194191d9ebf12cb9cbf4dc57|Bebas Neue|Libre Franklin|halftone|thick|cool|offset|0|center|0.94|0.03|
Climbing Wall|7|f6ede0110e0a6d21ffe146c4|Big Shoulders Display|Libre Franklin|halftone|thick|crisp|strip|0|as|1|0.08|
Relay Baton|7|101312efcfd8fcf613e21417|Bowlby One|Libre Franklin|speed|thick|cool|strip|0|left|1.06|-0.02|
Rowing Dawn|7|0c1920f1d8ca0e699e237de4|Bowlby One|Libre Franklin|halftone|topband|vivid|strip|1|right|0.94|0.08|
Halftime|7|2a1d0df9f6f32cc301d06228|Bowlby One|Inter|grain|sidebar|mono|strip|0|as|0.94|0.03|
Derby Day|7|c7fa8b11081c8427c5ebcfc6|Ultra|Libre Franklin|speed|sidebar|mono|offset|0|left|1.06|0|
Marathon Mile|7|9df6bf133c23cc4e00e11945|Big Shoulders Display|Libre Franklin|halftone|thick|mono|strip|1|right|1|0.03|
Ice Rink|7|ebebf90e1c305a83ebabedb3|Audiowide|DM Sans|halftone|none|crisp|offset|0|center|0.88|0.08|
Fairway|7|2c5604e2edcd88b112edb979|Ultra|Manrope|halftone|topband|cool|shadow|0|left|1.12|0.03|
Grand Stand|7|8cf29920121fe51800384432|Audiowide|Manrope|none|thick|vivid|shadow|1|as|1.06|0|
Boxing Gym|7|061923e3dfda876544ecc0cc|Ultra|DM Sans|speed|thick|crisp|shadow|1|as|1|0.03|
Dirt Track|7|121208f8f2ef9f4f0f60c7f3|Staatliches|Libre Franklin|speed|sidebar|vivid|strip|0|right|1|0|
Fern Gully|8|0a0b15f8f8f257bf305d46b6|Libre Baskerville|Lora|paper|corners|clean|shadow|1|as|0.88|0|
Wildflower|8|fdf9fe292227c534af690e08|Gloock|Source Serif 4|speckle|thin|clean|none|0|center|1.12|-0.02|
Lichen Stone|8|1f0f8ee6e8d7a5b454b166ba|Cardo|Merriweather|speckle|none|faded|none|1|as|1|0.03|
River Delta|8|230b0be4f7f7286d70333d69|Libre Baskerville|Lora|speckle|thin|soft|none|0|center|1|0|
Autumn Leaf|8|f7f8f90d161cd56e005feecc|Cardo|Karla|speckle|arch|soft|shadow|1|as|1.12|0.08|
Bird Atlas|8|f9d9ee05120910414b264f37|Amatic SC|Source Serif 4|paper|arch|soft|shadow|1|left|1|0.03|
Mushroom Walk|8|87f3b02420236c5441135694|Cardo|Lora|speckle|thin|faded|none|0|center|0.94|0.08|
Meadow Noon|8|ce98fc140d1b3b5806bd163c|Libre Baskerville|Source Serif 4|linen|thin|warm|shadow|0|center|1|0|
Pine Ridge|8|294b0ddeefe154aa68935264|Gloock|Karla|none|corners|warm|none|1|right|0.88|-0.02|
Heather Moor|8|abf6842030189968c1d94322|EB Garamond|Merriweather|linen|arch|clean|none|1|as|1|0|
Tide Pool|8|85fab9232a260e645de69142|EB Garamond|Karla|speckle|arch|warm|shadow|0|as|0.88|-0.02|
Orchard Frost|8|4f410be8eaf5afbccedc90ec|EB Garamond|Karla|linen|corners|faded|shadow|1|as|0.94|0.08|
Sunflower Row|8|0c241ff2faf9fcd801364bc5|Cardo|Karla|paper|thin|warm|shadow|0|left|1.12|0.03|
Beehive|8|92b1f61b2230684d0597f14c|Gloock|Karla|paper|none|clean|none|1|left|0.94|0|
Redwood|8|113f47e1e5e5c7685d96680c|Fraunces|Karla|speckle|thin|soft|none|1|center|0.88|0.08|
Cloud Study|8|dadaf60b182a657a9f282149|Cardo|Merriweather|paper|arch|warm|shadow|0|right|0.88|0.08|
Butterfly Wing|8|f9fbfc221a15f3260b1a754c|Cardo|Merriweather|speckle|none|faded|none|0|center|1.06|0.03|
Night Moth|8|423411e2e6ef89865c5b17eb|Amatic SC|Karla|linen|arch|clean|shadow|0|right|1.06|0|
Dune Grass|8|e8f8e1373b156c6b37456c29|Libre Baskerville|Lora|speckle|corners|faded|none|1|center|1.12|0.03|
Waterfall|8|f3f5f51a090d1195916cede7|Gloock|Merriweather|speckle|thin|soft|shadow|1|as|1.06|0|
Acorn|8|f7fdfa10352253372da7df1a|Fraunces|Merriweather|speckle|arch|warm|shadow|0|left|0.88|0.08|
Glow Worm|8|0b354be9e5e3d6fe27db27e9|Amatic SC|Karla|speckle|none|clean|none|1|left|1.06|-0.02|
Spring Thaw|8|8fb3f409101d2d675d3771e0|Gloock|Lora|speckle|corners|faded|shadow|0|left|0.94|0.08|
Thunder Field|8|2d1d81eeedf6617ea5d81b14|Amatic SC|Karla|linen|corners|faded|none|1|as|0.88|0.08|
Poppy Verge|8|dbf6db2c0d2cdc4338194e48|Fraunces|Source Serif 4|none|thin|clean|none|0|right|0.94|-0.02|
Coral Reef|9|1b4321eefbf0f9b1bbe02a9c|Italiana|Inter|waves|double|duo|shadow|1|right|1|-0.02|
Lighthouse|9|89f38f2c2021cd4b55d0a373|Syne|Lora|none|topband|duo|shadow|0|right|0.88|0.08|
Deep Trench|9|0c4e34e4f0f21ed9ff171670|Julius Sans One|Lora|waves|topband|cool|none|0|as|1.06|0.08|
Sea Glass|9|f6e5fb32103c1a8d819317e4|Josefin Sans|Tenor Sans|none|topband|duo|none|0|left|0.88|-0.02|
Navy Signal|9|1b080be7f5f2f1d0ab605d3d|Josefin Sans|Tenor Sans|grain|double|cool|shadow|1|left|1.06|0.08|
Pearl Diver|9|921050f3f7fb729eebb7f8e8|DM Serif Display|Karla|waves|topband|soft|shadow|1|as|0.88|0.08|
Kelp Forest|9|1a171ef0edf49be222a1f5da|Syne|Lora|waves|thin|duo|shadow|0|center|0.88|0.08|
Regatta|9|faf6ed24221f0f33eae86a34|Italiana|Inter|waves|thin|soft|shadow|1|left|0.88|0|
Foam Line|9|f7f8f9181a1d0686c81b4bb3|DM Serif Display|Karla|grain|double|soft|none|1|as|1.12|0.08|
Shell Collector|9|e8f0f1120706d06d645892f6|Italiana|Tenor Sans|grain|thin|soft|shadow|0|left|1|0.03|
Storm Swell|9|104941e4e8eab8e9f7c8f9a9|Lobster|Inter|waves|thin|duo|shadow|0|as|0.94|0|
Harbour Rust|9|96baf8110f0cc12100137071|Josefin Sans|Inter|waves|none|duo|none|0|left|1|-0.02|
Starfish|9|f0f7d10f1105c25f00b5af1c|Julius Sans One|Inter|waves|none|clean|shadow|0|as|1|-0.02|
Moon Tide|9|161b09dbd8e1c3a8e7146c09|Italiana|Karla|grain|none|clean|none|0|center|1.06|0|
Lagoon|9|832d28faeceb00b3a4184ed0|Josefin Sans|Tenor Sans|grain|double|clean|shadow|0|left|1|0.08|
Sailcloth|9|f4e4aa2e270c202f5ec9eacf|Julius Sans One|Tenor Sans|waves|double|soft|shadow|0|left|0.94|0|
Whale Song|9|420a2ed3dfec437eacf593a2|Italiana|Inter|none|none|duo|shadow|1|right|0.88|-0.02|
Sunken Gold|9|0d1916ebdee2fad88818c989|DM Serif Display|Lora|none|topband|soft|none|1|as|1.12|0.03|
Anchor Rope|9|f4dada1507076751291fe91c|Julius Sans One|Lora|none|double|soft|shadow|1|center|0.88|0|
Blue Hour Swim|9|453d16f7f6f47b8eed24e839|Josefin Sans|Lora|waves|topband|clean|shadow|0|left|0.88|-0.02|
Sand Bar|9|88b6f80b14227e49196e1429|Syne|Tenor Sans|waves|topband|soft|shadow|0|center|0.94|-0.02|
Octopus Ink|9|2e0f45eae8ecca80ea264b30|Lobster|Tenor Sans|waves|none|duo|shadow|0|as|0.94|0|
Driftwood|9|045336eaf6f2ad9884165e1e|Italiana|Lora|waves|topband|duo|none|0|right|1|-0.02|
Arctic Current|9|f9fafb261c142e9fa990ed6e|Syne|Inter|waves|double|duo|none|1|center|1.06|0.08|
Flying Fish|9|eaedf11b1e241c25d14b1c53|Lobster|Karla|none|topband|duo|shadow|0|left|1.06|0|
Field Notes|10|f9fbfd181d1b32957213e61b|Syne|Space Mono|grid|corners|duo|outline|0|left|1.12|0|
Petri Dish|10|e4eaf514090fee289e67f3e4|Space Grotesk|Inter|dots|offsetbox|clean|none|1|left|1|0.08|
Spectrum|10|1d2275ebe8edb839ff0f27c1|Libre Baskerville|Space Mono|grid|none|crisp|outline|0|center|1|-0.02|
Particle Trace|10|15301bf3ddee0cffbac4ead3|Space Grotesk|Inter|dots|offsetbox|clean|outline|0|right|1.12|0.08|
Element Table|10|e1e7ec121f31003ac74123ea|Chakra Petch|Space Mono|dots|thin|duo|outline|1|as|0.88|0.03|
Fossil Bed|10|610a05f5e7e7a7876dcd1017|Major Mono Display|Space Mono|grid|offsetbox|crisp|outline|0|right|1.12|-0.02|
Lab Coat|10|e5faef3519280c9e944a94e2|Syne|Work Sans|dots|none|cool|outline|1|left|1|0|
Seismograph|10|e5fae01e291b9f004e41653e|Unbounded|Work Sans|grid|offsetbox|cool|none|0|left|1.12|0.03|
Double Helix|10|4c2211f0f7fa83e4f3ddb92e|Major Mono Display|Space Mono|dots|offsetbox|duo|none|1|as|0.94|0.08|
Magma Core|10|0e2244e9e4dcee6a00464d2f|Space Grotesk|Work Sans|dots|offsetbox|cool|outline|1|as|0.88|0.03|
Herbarium|10|60128de9dcf052af43707652|Chakra Petch|Space Mono|grid|thin|duo|outline|0|left|1.12|0|
Crystal Growth|10|eef6d6160f38916ff8305bac|Libre Baskerville|IBM Plex Serif|grid|corners|cool|outline|0|center|1|0|
Microscope|10|0d4412d2f1d5ed21d885565e|Syne|Inter|dots|offsetbox|cool|outline|1|left|0.88|0.08|
Weather Station|10|a4b2f41514111159bcf11c37|Chakra Petch|IBM Plex Serif|grid|thin|duo|none|0|right|0.88|0.08|
Chalk Theorem|10|2b091ee7f4ece5ecf092f8e5|Major Mono Display|Space Mono|grid|none|clean|outline|1|right|1|0.03|
Prism Bench|10|8a2218e6e2e2ff6a8f792f22|Unbounded|Work Sans|none|corners|duo|outline|0|as|0.88|0|
Isotope|10|050416cfcdeedade0d34e90d|Major Mono Display|Space Mono|dots|offsetbox|crisp|none|1|center|1.06|0.03|
Anatomy Plate|10|d5ebf7122732791a2674ee2b|Syne|IBM Plex Serif|dots|thin|duo|none|0|as|1|0.03|
Signal Noise|10|111b49f2ecd2f4cd21eab4a5|Unbounded|Work Sans|dots|corners|crisp|outline|0|center|0.94|-0.02|
Glasshouse Trial|10|093e0fd8e8e0428c61f11911|Syne|IBM Plex Serif|dots|offsetbox|cool|none|0|center|1|-0.02|
Orbit Math|10|f5fcfd23110f2d498ad54eef|Chakra Petch|IBM Plex Serif|dots|none|clean|none|0|left|1.12|0.08|
Amoeba|10|971533eff4f300bc8e185a20|Space Grotesk|Work Sans|grid|thin|cool|none|1|center|1.12|-0.02|
Kinetic|10|e9f2ee3b1328e464001c700c|Major Mono Display|IBM Plex Serif|none|corners|crisp|outline|0|center|1.12|-0.02|
Cold Fusion|10|961280eff6f060cfea52153a|Major Mono Display|Work Sans|grid|none|clean|none|0|as|0.94|0.08|
Data Garden|10|190723e9f3e086f700e2cc32|Space Grotesk|IBM Plex Serif|grid|offsetbox|cool|outline|1|as|0.94|0|
Launch Window|11|300c13f1efeed73b00d20d3e|Unbounded|Space Grotesk|stars|none|mono|shadow|0|left|1.12|0.03|
Saturn Rings|11|333e11efedeae1921a192858|Rozha One|Space Mono|none|corners|cool|outline|1|left|1|0|
Nebula Nursery|11|2b2517f8f5eda746ffe60d1e|Syncopate|Manrope|grain|double|mono|outline|0|right|0.94|0.08|
Lunar Dust|11|fbf5ea1b202a3b4659b0abfa|Unbounded|Manrope|stars|thin|vivid|outline|0|left|1.06|0.08|
Mars Colony|11|f787da141214ac171f1d5ca2|Unbounded|Space Mono|grain|double|duo|shadow|1|right|0.94|0|
Deep Field|11|3b2610f6eee4106df8e6e538|Unbounded|Inter|stars|thin|vivid|shadow|0|right|1|0.03|
Aurora Station|11|493315f5f7f963ac87ef12bf|Rozha One|Manrope|stars|none|mono|shadow|1|center|1.12|0.08|
Comet Tail|11|111b27ece8e567caf4ef3199|Rozha One|Inter|stars|corners|cool|outline|0|left|1|0.03|
Solar Flare|11|dffb8318161ea0830ee14e57|Rozha One|Space Mono|stars|double|cool|shadow|1|right|1.06|-0.02|
Void Walk|11|351113f0eaeaebebeb9119e2|Orbitron|Space Mono|none|none|mono|outline|0|as|1|-0.02|
Ground Control|11|d2dff50a0f110b2632da648a|Orbitron|Space Mono|grain|corners|duo|outline|0|right|0.94|0.03|
Red Dwarf|11|102524dce2e1ee1325bf8852|Julius Sans One|Manrope|stars|corners|duo|shadow|1|right|0.94|0.08|
Exoplanet|11|d9e7f10d181f1c8a84faa5b0|Rozha One|Space Mono|stars|double|cool|shadow|1|center|0.88|-0.02|
Star Chart|11|0f342cf3e6e9e4dd64c2adde|Audiowide|Space Grotesk|none|none|duo|outline|0|center|1.12|0|
Zero Gravity|11|f0e7e00e0a114c149984f4ea|Rozha One|Space Grotesk|grain|none|mono|outline|0|as|1|0.03|
Capsule Splashdown|11|d5e5f8241d15b53a13ca7a8b|Audiowide|Space Mono|grain|none|duo|outline|0|as|0.94|0.03|
Meteor Shower|11|493013eef1f5f83bbcc39220|Orbitron|Space Grotesk|stars|double|mono|outline|1|center|0.88|-0.02|
Observatory|11|f9f1871619325c69c7afe457|Syncopate|Space Mono|stars|double|duo|outline|1|center|1.06|0|
Cosmic Latte|11|fafbfc3d2614c0843d721125|Syncopate|Space Mono|none|thin|vivid|shadow|0|as|0.88|0.08|
Ion Drive|11|250720f4f6f536d9ff31286f|Audiowide|Manrope|stars|thin|vivid|outline|0|as|1.12|0|
Jupiter Storm|11|8cf3ab1f151c9354194e7f41|Unbounded|Space Mono|grain|none|duo|outline|0|center|0.94|0.03|
Pluto Postcard|11|510ba2f2f1f58f8895efe57c|Audiowide|Space Grotesk|stars|thin|cool|shadow|1|right|1|0|
Eclipse|11|464f0df0f2e8eaa305eef35b|Unbounded|Inter|none|corners|vivid|outline|1|center|1|-0.02|
Satellite|11|f3efdb0a101568879a274140|Audiowide|Space Grotesk|stars|corners|duo|outline|1|as|1.12|0|
Galactic Core|11|4f2216efd9e2ff7cbe36f039|Rozha One|Space Mono|grain|double|cool|shadow|1|as|1.06|0.03|
Terminal Green|12|071b06d2f1d135fd002ded2a|Orbitron|Manrope|scanlines|sidebar|cool|offset|1|center|1.06|-0.02|
Circuit Board|12|040c1cf0f3fbfaac0c7ecbf4|Unica One|Inter|grid|offsetbox|cool|none|0|as|0.94|0|
Soft Launch|12|eef0db292d0c1e1fd62e9ee3|Unica One|Inter|scanlines|offsetbox|duo|offset|0|right|0.94|0.03|
Glitch|12|f3f5f0220e1bff21cfd450f6|Space Grotesk|Work Sans|grid|none|cool|offset|0|left|0.88|0.08|
Server Room|12|4c340deae0d042d9f8cccfdd|Chakra Petch|Work Sans|grid|none|duo|offset|0|left|0.88|0.08|
Maker Bench|12|f78b98281d1e8c43034edb14|Space Grotesk|Space Mono|scanlines|sidebar|cool|offset|0|right|1.12|0.08|
Pixel Grid|12|21076ad6dbe53159ffe96c6b|Bricolage Grotesque|Work Sans|dots|none|crisp|none|1|right|1.12|0|
Open Source|12|efdde70a251405923de616b0|Space Grotesk|Inter|scanlines|offsetbox|mono|outline|0|as|1.06|0.03|
Robot Arm|12|703208f2e3d9e7d5290e1adf|Bricolage Grotesque|Work Sans|scanlines|sidebar|duo|outline|1|as|0.94|0.08|
Fibre Optic|12|0d2996d4e4e637d3e9a80b4c|Rubik Mono One|Manrope|scanlines|sidebar|duo|offset|0|center|1.12|-0.02|
Dark Mode|12|0f0c10e6ebe38c5df18d10d9|Unica One|Work Sans|dots|sidebar|cool|offset|0|as|1.12|-0.02|
Beta Build|12|f891e2142217bd0006cee995|Rubik Mono One|Manrope|scanlines|thin|mono|outline|0|center|1|0.03|
Solder Iron|12|122233dce2e8d454232beeaa|Chakra Petch|Work Sans|grid|none|mono|outline|0|left|0.88|0|
Cloud Nine|12|eceff6131c310f8fddea964c|Chakra Petch|Inter|dots|sidebar|crisp|outline|0|as|0.88|0|
Retro Console|12|f4f6f810192869759b4f1cef|Rubik Mono One|Manrope|dots|thin|cool|offset|0|center|1.12|0.03|
Smart Dust|12|e9ddf9201233588a1c196966|Space Grotesk|Manrope|grid|offsetbox|mono|none|0|left|0.88|-0.02|
Kernel Panic|12|114314f1edf1f63e350f2b73|Chakra Petch|Work Sans|grid|none|mono|offset|1|as|0.94|0.08|
Wireframe|12|dfddf21a1c083345691c169b|Unica One|Inter|grid|none|mono|offset|0|as|1.06|0.08|
Battery Low|12|36490bede9dcfff42c231d4f|Bricolage Grotesque|Space Mono|dots|offsetbox|mono|offset|1|center|1.12|-0.02|
Quantum Leap|12|1d0a2adde2d94b40fac22367|Orbitron|Manrope|scanlines|none|duo|offset|1|center|1|0.03|
Touch Screen|12|f795f412090dae2b53dc5f0c|Orbitron|Work Sans|dots|sidebar|duo|offset|0|center|0.88|0.03|
Drone View|12|ed98f10a2523096d70066120|Unica One|Work Sans|dots|offsetbox|cool|outline|1|right|0.88|0|
Command Line|12|4e3d0ddde3f3e6ebef85221c|Bricolage Grotesque|Manrope|dots|sidebar|mono|offset|0|as|1|0.03|
Haptic|12|f4f6f90a0c0de831ed314a5f|Chakra Petch|Work Sans|none|none|duo|outline|1|as|0.94|0.08|
Mesh Network|12|122a23deebe70ffba8b4114f|Rubik Mono One|Work Sans|dots|thin|crisp|offset|1|as|1.06|0.08|
Deco Gatsby|13|181e46eae9e1d8c2360b6015|Rozha One|Libre Franklin|halftone|thick|duo|offset|0|right|0.94|0.03|
Bauhaus Blocks|13|ecf4f4241c1ce1623a676022|UnifrakturMaguntia|Work Sans|halftone|double|mono|offset|0|left|1|0|
Swiss Poster|13|8af59f19341ebe2e00ba78ef|Alfa Slab One|Libre Franklin|grain|arch|faded|offset|0|as|0.88|0.03|
Memphis Squiggle|13|f9f4f80c2913f14f8ce3eb2d|Poiret One|Cardo|grain|thick|vivid|shadow|1|center|0.94|0|
Pop Dots|13|5a3b1becdecff1ec08e67ec3|Limelight|EB Garamond|halftone|arch|vivid|offset|0|left|0.88|0|
Cubist Table|13|fcf9f40d1218a582565617e8|Fascinate Inline|Libre Franklin|halftone|double|vivid|shadow|0|center|1|-0.02|
Fauve Garden|13|fa9386401611bc051d5a32d0|Poiret One|Work Sans|grain|offsetbox|vivid|offset|1|as|1.12|-0.02|
Surreal Sky|13|423910e7eaf3767ddad0a7e3|UnifrakturMaguntia|Cardo|halftone|offsetbox|faded|shadow|0|center|1.06|0|
Minimal Square|13|e5e3f61a18240c1012e6c132|Alfa Slab One|Libre Franklin|halftone|thick|duo|shadow|0|right|1|-0.02|
Op Stripe|13|95ee98251b1b0f0f0f749533|Fascinate Inline|EB Garamond|halftone|arch|faded|offset|1|right|0.88|0|
Art Nouveau Vine|13|dbd8f91c1b2a6f833dea6695|Fascinate Inline|Work Sans|grain|offsetbox|faded|offset|0|left|1.12|0|
Constructivist|13|481d13f9f3f1e41946f781e7|Rozha One|Cardo|halftone|arch|vivid|none|0|right|1.06|-0.02|
Impression Pond|13|e4ecf316232f328ba7ead00c|Poiret One|Libre Franklin|none|offsetbox|vivid|offset|0|left|1|0|
Baroque Drama|13|0e1418efdecfdaab70dc129f|Alfa Slab One|EB Garamond|paper|thick|faded|none|1|left|0.88|0.03|
Ukiyo Wave|13|930f5beff7f266a3d3e924c4|Alfa Slab One|EB Garamond|none|double|vivid|offset|1|as|1.12|0.08|
Rococo Ribbon|13|aef58622301ae03d722bf19c|Limelight|Cardo|none|arch|vivid|none|1|left|1.12|-0.02|
Futurist Speed|13|42390bf9f2eff68d7c551758|UnifrakturMaguntia|Cardo|paper|thick|duo|none|0|center|1.12|0|
Dada Cutout|13|f7e78b070a1b2e3445543d12|Rozha One|Cardo|halftone|double|vivid|offset|0|as|1|0.08|
Mosaic Ravenna|13|330c2af2fbf40da0aed8f3ba|Poiret One|EB Garamond|halftone|arch|mono|offset|1|as|0.88|0|
Fresco|13|7e450ef8f6f4d3a090276a29|Fascinate Inline|EB Garamond|halftone|thick|vivid|offset|0|left|0.88|0.08|
Woodcut|13|e0f3f633130f512e310e6343|Poiret One|EB Garamond|paper|offsetbox|mono|offset|1|center|0.94|0.08|
Risograph|13|f6ddf9251a26f1119f7994ec|Poiret One|Libre Franklin|paper|arch|duo|offset|0|center|1.12|0|
Cyanotype|13|f48db70a0f141b3149903e85|Rozha One|Work Sans|grain|offsetbox|faded|offset|1|center|0.94|-0.02|
Stained Glass|13|05111edcdfe3a53f49e238c4|Poiret One|EB Garamond|halftone|none|duo|shadow|1|as|1.06|0|
Ink Brush|13|f8d8d91c2121a61e2aa670c2|Poiret One|Libre Franklin|none|none|faded|shadow|1|left|0.88|0|
Film Noir|14|443a13f5f4f4c3c3c381eb1e|Special Elite|Crimson Pro|grain|thin|mono|strip|1|center|1|0.03|
Matinee|14|086113f1f8f2ea91959d7d1b|Gloock|Special Elite|scratches|thin|crisp|strip|0|right|1.06|0|
Western Sunset|14|e9e5e3151e24b96e18bbbced|Bebas Neue|Crimson Pro|none|letterbox|faded|strip|1|right|1.12|-0.02|
Sci Fi Serial|14|18490ed5f1d161ff342b383f|Limelight|Inter|scratches|letterbox|faded|none|0|center|0.88|-0.02|
Silver Screen|14|f7d4e4123a27767e869961ed|Bebas Neue|Special Elite|scratches|thick|crisp|shadow|0|as|0.88|0|
Director Cut|14|081429f8f7f5d3170354267f|Fjalla One|Source Serif 4|none|letterbox|duo|strip|0|left|0.94|-0.02|
Indie Premiere|14|075779e6f8f628c49f512a2b|Bebas Neue|Special Elite|grain|letterbox|duo|strip|0|right|1.06|0|
Drive In|14|450c39dcf5e1fdccda7a145f|Special Elite|Inter|scratches|thin|crisp|strip|1|as|0.88|0|
Technicolor|14|fad6812d26170475ebd6a3d2|Fjalla One|Crimson Pro|scratches|thick|duo|strip|1|right|0.88|-0.02|
Documentary|14|f2f1e814162e788d4dafb5e6|Fjalla One|Special Elite|grain|thick|duo|none|1|as|1|0.08|
Horror Matinee|14|13520ed1f2cef8727329da23|Gloock|Source Serif 4|scratches|letterbox|mono|shadow|1|as|1|-0.02|
Road Movie|14|def2e9381022a07b00a6e51b|Special Elite|Crimson Pro|scratches|thin|crisp|shadow|1|left|1|0.03|
Musical Number|14|f4d6f738103bed0057175743|Bebas Neue|Crimson Pro|scratches|thick|duo|strip|0|center|0.94|0.08|
Spy Thriller|14|0b1446f8f7f0fdad081120ba|Gloock|Special Elite|none|thick|duo|shadow|1|as|1.06|0.03|
Golden Award|14|dbfc931f1337806a19e227ce|Special Elite|Source Serif 4|grain|letterbox|crisp|strip|0|as|1|-0.02|
Screenplay|14|ede7e109141e242f36eb15c9|Fjalla One|Inter|scratches|letterbox|duo|strip|1|left|1.12|-0.02|
Monster Feature|14|1c4c15e2ead18dc7005329e2|Oswald|Special Elite|none|thin|faded|strip|0|right|1.06|-0.02|
Romance Reel|14|fb87a80e1412a5195cad5a7a|Oswald|Crimson Pro|grain|letterbox|mono|none|0|as|1|0|
Heist Plan|14|102120f3f6f90961eaf99793|Fjalla One|Special Elite|scratches|thin|duo|strip|0|right|1.06|-0.02|
Cartoon Short|14|f4c0870d141bba3b00f15da0|Bebas Neue|Special Elite|scratches|none|crisp|shadow|0|right|0.88|-0.02|
Art House|14|fbe6fa3b103a730b52cbdf23|Special Elite|Special Elite|none|thin|mono|shadow|1|left|1.12|-0.02|
Trailer Voice|14|46130df8f8f6ffa3091a8a90|Special Elite|Crimson Pro|scratches|thick|duo|strip|0|left|1.06|0|
Blooper Reel|14|f5d3f5102810a84df6f8ad9f|Fjalla One|Special Elite|scratches|none|crisp|shadow|0|left|0.94|0.03|
Set Design|14|10386df1edeeea59838095d6|Bebas Neue|Crimson Pro|scratches|letterbox|faded|shadow|0|left|1|0.08|
Closing Credits|14|2a251de8e5dfccd6dd5b1763|Limelight|Special Elite|grain|thin|duo|none|1|as|1.12|-0.02|
Twenties Jazz Age|15|3d250ad2e0f09684539bd4f0|Monoton|Karla|grain|topband|vivid|shadow|0|center|0.94|-0.02|
Thirties Streamline|15|f6edf40e23132f667cd84a10|Shrikhand|Lora|paper|none|vivid|strip|1|as|1.12|0.03|
Forties Ration|15|f2f2f021222550292073431e|Limelight|Karla|scratches|double|faded|shadow|0|center|1.06|0.03|
Fifties Diner|15|70074be7ede9e75462104f75|Limelight|Lora|scratches|thick|vivid|strip|0|as|1.12|0.08|
Sixties Mod|15|f6e4dc0c1316f03f00d6e579|Limelight|Lora|scratches|thick|faded|offset|1|as|0.88|-0.02|
Seventies Shag|15|940712deeeedf075003d355b|Righteous|Lora|paper|topband|warm|shadow|1|center|0.88|0.03|
Eighties Arcade|15|0b3f21e5d9deff0d8fdc18f1|Shrikhand|Zilla Slab|paper|none|faded|strip|1|right|0.88|0.08|
Nineties Grunge|15|280e49f5f6f056722f9b111e|Limelight|Zilla Slab|scratches|topband|vivid|offset|1|right|1.06|-0.02|
Y2K Bubble|15|081a9afbfaf301bdfc58bb8d|Shrikhand|Space Mono|grain|thick|faded|strip|1|left|0.94|0|
Tens Flat Design|15|daf7da341334fc45446a4c98|Alfa Slab One|Zilla Slab|grain|double|duo|strip|1|center|1.12|0.03|
Victorian Almanac|15|890936f0e2dca68c7a749b5a|Alfa Slab One|Zilla Slab|paper|none|vivid|shadow|1|as|1.12|0|
Edwardian Picnic|15|e5f7d3181e12566e499677f5|Monoton|Space Mono|scratches|none|warm|strip|1|as|0.94|0.03|
Atomic Age|15|87177deef3f300adb523b64b|Limelight|Karla|grain|none|warm|shadow|0|left|1|-0.02|
Flower Power|15|f1f1ea2f132fe818f1d0d558|Shrikhand|Karla|grain|topband|warm|shadow|0|as|1.12|0.08|
Disco Fever|15|1e1915f6f6f4ffee0f4c261a|Shrikhand|Karla|paper|topband|duo|strip|1|as|1|0.08|
Mixtape Summer|15|fcf4fd122f100d9f89b267e5|Righteous|Zilla Slab|paper|none|vivid|shadow|1|right|1.06|-0.02|
Dial Up|15|b28afb080a143643988dc61b|Alfa Slab One|Karla|scratches|topband|duo|offset|1|as|0.88|0.08|
Skate 92|15|182333e4e9f2fb01d0530967|Monoton|Space Mono|halftone|thick|warm|offset|1|as|0.88|0.03|
Mall Era|15|f9f9fa1e103b6c54d7cc9419|Shrikhand|Zilla Slab|scratches|none|faded|offset|1|right|1|0|
Polaroid 1977|15|f8f2f0342419b6815d24f1cf|Shrikhand|Zilla Slab|scratches|thick|faded|offset|1|left|0.94|0|
Penny Arcade|15|3c260cebdfd1e16100d97a13|Monoton|Space Mono|paper|thick|vivid|offset|0|left|0.88|-0.02|
Ticker Tape|15|d7ebf1281a160f2046633413|Monoton|Zilla Slab|grain|thick|duo|strip|0|as|1.06|0.08|
Station Wagon|15|12448ef3ead7b78b49c8e459|Alfa Slab One|Zilla Slab|scratches|topband|duo|strip|1|left|0.88|0.03|
Roller Rink|15|e88bf1271829af004a4825df|Limelight|Zilla Slab|paper|double|warm|strip|1|left|1.06|0.03|
Saturday Cartoons|15|def3f13113150c87ff631760|Limelight|Zilla Slab|scratches|topband|warm|strip|0|center|0.88|0.03|
First Snow|16|f2f3f40e0b083553a3f2f360|Amatic SC|Nunito|speckle|corners|cool|shadow|1|as|1.06|-0.02|
Thaw Day|16|ecfbed1409133da13ef8bfa6|Permanent Marker|Quicksand|snow|corners|bright|shadow|1|left|0.94|0.08|
Blossom Week|16|fbf9fa133429ef4e833c2562|Prata|Lora|snow|none|bright|shadow|0|as|1.06|-0.02|
April Rain|16|061396f0f4f75f86aa5658c0|Young Serif|Quicksand|snow|arch|cool|shadow|1|left|1.12|-0.02|
May Pole|16|3b1884ecefe4b7ec29e3a126|Young Serif|Karla|snow|none|soft|shadow|1|center|1.06|0|
Midsummer Eve|16|7fadfa1e222a7c520812d2ca|Fraunces|Quicksand|speckle|corners|warm|shadow|0|right|1.06|-0.02|
Heatwave|16|faf3f134221ef84500df473c|Young Serif|Nunito|paper|arch|cool|none|0|as|1.06|0|
August Haze|16|f9fdfb272119b27f240a3062|Yeseva One|Quicksand|paper|none|cool|shadow|1|center|0.88|0.03|
Harvest Moon|16|4b140eedebe5db8705e79593|Fraunces|Quicksand|snow|arch|soft|shadow|0|center|1|0|
Conker Time|16|f7f1871e1f336e4219ebc1ed|Fraunces|Nunito|paper|thin|bright|shadow|0|center|1.12|-0.02|
Fog Morning|16|11294bf4f7fb7383a2b8cbf3|Amatic SC|Quicksand|paper|thin|bright|shadow|0|center|0.88|0.03|
Bonfire Night|16|123b21dfe4e1e86b009a1f48|Amatic SC|Lora|speckle|none|cool|none|0|center|1|-0.02|
Candle Winter|16|3e0f09edd1ceffed96384886|Young Serif|Quicksand|speckle|corners|cool|shadow|0|as|1.12|-0.02|
Holly Lane|16|e6edf5112133f10b03a629e6|Permanent Marker|Nunito|speckle|none|warm|none|0|left|1.12|0.03|
January Clean|16|12547cf1f2f317a4ffcb3d4e|Permanent Marker|Lora|speckle|none|soft|shadow|1|left|1.12|0.08|
Snowdrop|16|f9d993151107207a49aa5d0d|Amatic SC|Quicksand|snow|arch|cool|none|0|as|0.94|0|
Kite Month|16|f8ecd413161d547bffe01415|Fraunces|Quicksand|none|corners|bright|shadow|0|center|0.94|0.08|
Strawberry June|16|f9eaa4361717f80c2168560d|Young Serif|Quicksand|snow|thin|warm|shadow|0|center|1.12|0.08|
Late Swim|16|1b111aefdfed099a92f3aae2|Permanent Marker|Quicksand|speckle|arch|cool|none|1|right|0.94|0.03|
Apple Crate|16|94fca1291226be200d6bf298|Fraunces|Quicksand|speckle|corners|soft|none|1|right|1|0.03|
Pumpkin Patch|16|412d0be4ebf7ba6a0f25ecba|Young Serif|Lora|snow|thin|warm|shadow|1|center|0.94|0.08|
Frosted Pane|16|12114df5f5e5c6e0f83f2c32|Permanent Marker|Karla|snow|corners|bright|shadow|1|center|1.06|0|
Lilac Evening|16|fb8df90c0f0c7014f04cb22c|Yeseva One|Quicksand|snow|arch|bright|shadow|0|center|1|0|
Summer Storm|16|120a1fe8e3ef4655d53ee6a3|Fraunces|Nunito|speckle|corners|warm|shadow|1|left|1.06|0|
New Leaf|16|e5e1f5130d2c246f35d079f7|Fraunces|Karla|snow|arch|soft|shadow|0|left|1.12|-0.02|
Tokyo Alley|17|4e380ce7e3e4ff30510e0bc6|Big Shoulders Display|IBM Plex Serif|dots|thin|faded|strip|0|as|1|0|
Lisbon Tram|17|d7f5ea1c10148c7a0023f2a6|Oranienbaum|Source Serif 4|dots|corners|vivid|strip|0|center|0.88|0.08|
Havana Porch|17|96180ce6f8f700b9cd91472e|Abril Fatface|Inter|dots|corners|mono|offset|1|left|1.12|-0.02|
Marrakesh Riad|17|efeeeb33201a921f12f3d83c|Big Shoulders Display|Source Serif 4|none|thin|faded|strip|0|left|0.94|0.03|
Reykjavik Harbour|17|161b40eeeef24f79891a12e2|Abril Fatface|IBM Plex Serif|paper|topband|mono|strip|0|left|0.94|0.03|
Mumbai Monsoon|17|802107f4f1f2f0599783efc3|Big Shoulders Display|IBM Plex Serif|none|none|mono|offset|0|center|1.12|-0.02|
Kyoto Garden|17|f6f9fb1c2b0c57a0260a700a|Fjalla One|Libre Franklin|dots|topband|faded|offset|1|as|0.94|0|
Brooklyn Stoop|17|093211d4e3d7c15944ac96bb|Bricolage Grotesque|Source Serif 4|dots|corners|faded|offset|0|left|1.06|0.03|
Paris Kiosk|17|f8d0f70e360f0c5659b7f260|Bricolage Grotesque|IBM Plex Serif|dots|corners|mono|offset|1|center|1.12|0.03|
Lagos Market|17|414d0df3f2f8ff710514b4ea|Fjalla One|Source Serif 4|paper|none|crisp|none|1|right|0.94|0.03|
Rio Steps|17|790e51f4e2ee02df7cf6a0f5|Fjalla One|Libre Franklin|none|corners|mono|offset|0|center|1.06|0.08|
Cairo Sunset|17|961711f7f6f5f7a7008be7e7|Oranienbaum|Libre Franklin|dots|sidebar|mono|offset|1|right|0.88|0|
Seoul Night|17|0f1a41f7f4e98f4cffa3f350|Bricolage Grotesque|Inter|paper|topband|mono|strip|1|as|1.06|-0.02|
Oslo Quiet|17|f2f0ec312a1755677f89740d|Abril Fatface|Source Serif 4|grain|sidebar|vivid|offset|1|left|0.94|-0.02|
Mexico City Walls|17|f2ecda111d3de5049de0a35f|Fjalla One|IBM Plex Serif|paper|topband|mono|strip|1|right|1|0.03|
London Drizzle|17|25175edad3f45776bae655cc|Fjalla One|Source Serif 4|grain|none|mono|offset|0|left|1.06|0|
Athens Rooftop|17|f3eee0100e090088ac148e58|Big Shoulders Display|Source Serif 4|dots|topband|mono|strip|1|left|1.06|0.08|
Bangkok Canal|17|131e26f0e1d605ffde79d10b|Fjalla One|IBM Plex Serif|paper|topband|mono|offset|1|right|0.94|-0.02|
Vienna Cafe|17|a2f79f061406561d15c3ebe2|Fjalla One|Source Serif 4|paper|topband|crisp|offset|0|left|1|0|
Sydney Ferry|17|5b2213efe9e81983e81f644a|Bricolage Grotesque|Source Serif 4|grain|none|mono|strip|1|as|0.94|0.03|
Nairobi Morning|17|f5f6f723160bee4e00db88e7|Big Shoulders Display|Inter|dots|topband|vivid|offset|0|right|1.06|0|
Buenos Aires Tango|17|510e46f4e8ebe22357d8744b|Abril Fatface|Libre Franklin|paper|sidebar|faded|none|0|center|1|-0.02|
Copenhagen Bike|17|f9e48511162ccb5453350a90|Josefin Sans|IBM Plex Serif|dots|none|crisp|offset|1|right|1.12|0.08|
Istanbul Bazaar|17|bdf9941412158520f856b913|Josefin Sans|Inter|paper|sidebar|faded|none|1|center|0.94|-0.02|
Santorini Blue|17|270e7bf6f9ed0e70f7230c68|Big Shoulders Display|Libre Franklin|none|sidebar|faded|strip|0|as|1|0|
Private Reserve|18|10253df1f2f3d5a26c144fe4|Bodoni Moda|Crimson Pro|marble|thin|mono|none|0|right|0.88|0.08|
Ivory Ledger|18|f7f3e305081296794eeccc37|Bodoni Moda|Tenor Sans|marble|double|crisp|none|1|right|1.12|0|
Sapphire Suite|18|141333eef1f56595fe4c427a|Bodoni Moda|Cardo|none|thin|soft|none|1|left|1.06|0.03|
Champagne Toast|18|e6fc842c32108e7f3e93c073|Cormorant Garamond|Crimson Pro|linen|none|mono|none|0|as|1.12|0.08|
Ebony Club|18|0c4f2cf2f8f5d0c2b10b659d|Cormorant Garamond|Crimson Pro|marble|corners|crisp|none|1|center|1.06|0|
Platinum Card|18|d5dcf20b1021647696e3ccaa|Playfair Display|Crimson Pro|marble|corners|mono|none|0|left|0.88|-0.02|
Ruby Lounge|18|1a382ff2dae1ffa0b276eeb9|Gloock|Cardo|none|double|warm|none|0|center|0.94|0.03|
Cashmere|18|9b0d1cecf6f5ab9a80344f81|Gloock|EB Garamond|linen|corners|warm|none|0|left|0.94|0|
Grand Piano|18|101e49ece8dbeeebe16ab92a|Cormorant Garamond|Cardo|marble|corners|mono|none|0|as|1|0.08|
Gilded Frame|18|f4f5ed1b1827c87900d824b5|Cormorant Garamond|EB Garamond|marble|double|mono|none|1|as|1.12|0|
Yacht Deck|18|d6d5f7171d220a51a4136f1f|Italiana|Cardo|none|none|mono|none|0|right|0.94|0|
Jade Room|18|184222e0ece34ee2a52b19af|Marcellus|Cardo|grain|double|mono|none|1|as|1|0.03|
Burgundy Estate|18|fcfbf90c0b09520926601857|Bodoni Moda|Cardo|marble|double|mono|none|1|right|0.94|-0.02|
Truffle|18|272f36d7e1e9d89f6d25ee11|Bodoni Moda|Tenor Sans|linen|corners|crisp|none|0|left|0.94|-0.02|
Opera Gloves|18|3f1a87ddd6e9e30fd731b96d|Gloock|Crimson Pro|grain|thin|soft|none|0|as|1.06|0.08|
Marquise|18|900a30eff9f77596ed1ca810|Playfair Display|Tenor Sans|marble|double|soft|none|1|center|1.12|0|
Antique Silver|18|162331e4ebf3939fb7f3e233|Cormorant Garamond|EB Garamond|linen|double|warm|none|1|right|1|0.03|
Orient Express|18|441c0cf1d4c8e3d382edbab5|Marcellus|EB Garamond|none|none|mono|none|0|right|1.06|0.03|
Pearl Strand|18|fbedfb3114307d6394b02036|Marcellus|EB Garamond|grain|double|soft|none|1|left|0.88|0.08|
Malachite|18|720518f2edee179763e8bfe1|Bodoni Moda|Tenor Sans|marble|double|soft|none|0|as|1.06|-0.02|
Black Orchid|18|12171ef6ebdac795f7f0389a|Playfair Display|EB Garamond|none|none|soft|none|0|center|0.94|0.08|
Bespoke|18|84adf60d11172f2f2f85b7bb|Cormorant Garamond|EB Garamond|marble|double|warm|none|1|right|1.12|-0.02|
Amber Library|18|1e3729f2e9dde8a96ac1cba9|Marcellus|Tenor Sans|marble|thin|warm|none|0|left|1.12|0|
Porcelain Gold|18|f7f9ef22280f93821c855cdf|Gloock|Crimson Pro|grain|corners|warm|none|0|right|1.06|0.03|
Regency Stripe|18|def0f505130e1542322dbeef|Marcellus|Cardo|none|none|soft|none|0|right|0.94|-0.02|
Morning Stretch|19|eae2dd160c08ff1e037ba5d2|Amatic SC|Nunito|waves|thin|bright|none|1|center|0.88|0|
Breathing Room|19|e187f51e0b22305a56cebac7|Amatic SC|Quicksand|paper|thick|soft|none|0|center|1.06|0.08|
Still Lake|19|0f1531e7ebee4778ae41c51a|Nunito|Nunito|waves|none|faded|none|1|center|0.88|-0.02|
Herbal Steam|19|eff4fc0f2614419c550e2c61|Quicksand|Nunito|bokeh|arch|bright|none|1|center|1|-0.02|
Slow Sunday|19|fc8f8c190f0f6f492db1ddde|Quicksand|Quicksand|waves|arch|clean|none|0|as|0.94|-0.02|
Deep Rest|19|371b0ef2e6e08372ce742608|Quicksand|Quicksand|bokeh|thick|soft|none|0|as|0.88|-0.02|
Sunlit Mat|19|8fb7fb0e1013765d041d3cab|Tenor Sans|Quicksand|bokeh|none|bright|none|0|as|0.88|0.08|
Cold Plunge|19|2a1a27f2f8f400bef31c6a3f|Amatic SC|DM Sans|waves|none|soft|none|0|right|1.12|0.03|
Tea Ceremony|19|310b4edecaee48783aeeee3d|Marcellus|Karla|bokeh|thick|faded|none|1|right|1|0.08|
Soft Focus|19|f9d9f62a1728af6084991090|Poiret One|Nunito|bokeh|thick|bright|none|1|left|1|-0.02|
Forest Bathing|19|fef7fa2b0d1b298c55ea0d1b|Nunito|Nunito|waves|none|bright|none|0|as|0.88|0.08|
Quiet Mind|19|b195ee15190c404d8d7d5f5b|Amatic SC|Nunito|paper|thin|clean|none|1|as|0.94|0|
Bare Feet|19|eef6f1152f1d704932b3b8e5|Nunito|Karla|waves|arch|bright|none|1|right|0.88|0.03|
Sound Bath|19|35113ef6ecf9ac4cffa5a9d6|Marcellus|Nunito|paper|arch|bright|none|0|left|1.12|0.08|
Garden Therapy|19|643d09f4e7d73bab61eddd78|Nunito|DM Sans|waves|thick|clean|none|1|left|0.88|0.03|
Warm Stones|19|0d3350f6f0eca07a5b23f1f1|Quicksand|Nunito|bokeh|thick|bright|none|0|center|1.12|0.08|
Open Window|19|f1fcf931131b0f8edaeea8f1|Tenor Sans|Karla|bokeh|arch|clean|none|0|center|0.94|0|
Journal Page|19|e6f4de1f3015866f9f962b79|Marcellus|Nunito|paper|thin|bright|none|0|as|1.06|0|
Gentle Walk|19|114a74f2f4eb92bc1c3a4b62|Quicksand|Quicksand|waves|arch|faded|none|0|right|1|0|
Salt Cave|19|4a370bf2ead9f9c7b9e1c37e|Tenor Sans|Quicksand|paper|arch|bright|none|1|left|1.12|0.08|
Balance Beam|19|f5ddea113d25204c5e7ee4d2|Quicksand|Nunito|paper|thick|soft|none|0|center|0.88|0.03|
Sleep Well|19|213335d8ddef848fd51f5453|Poiret One|DM Sans|bokeh|arch|bright|none|1|as|1|0.08|
Green Juice|19|faeddc204011339d1adaa6f3|Poiret One|DM Sans|paper|thin|bright|none|1|left|1.06|0|
Kind Words|19|85b5fb11233db9184b654aa1|Nunito|DM Sans|paper|thin|clean|none|1|center|1.06|0.08|
Daylight Habit|19|f8d4d0070f0fb865190ec93f|Quicksand|Quicksand|bokeh|thin|bright|none|1|as|0.88|0|
Quiet Atelier|20|d1f8dd0d2c179c856a6ae366|Julius Sans One|EB Garamond|linen|thin|soft|none|0|as|0.94|0.02|f_void
Pale Muslin|20|d1e2f72e26218d745eecf0a7|Prata|Tenor Sans|grain|none|mono|none|0|as|1|0.02|f_stamp
Salon Blanc|20|fbf8f738130e232323e42111|Bodoni Moda|Tenor Sans|grain|thin|mono|none|0|as|0.94|0.02|f_giant
Toile One|20|e7ddf01e0f2c8455a1f7ade5|Bodoni Moda|EB Garamond|none|none|mono|none|0|as|0.94|0.02|f_cathedral
First Fitting|20|e8fbe51526127f3f5425435a|Prata|Tenor Sans|linen|none|mono|none|0|as|0.94|0.02|f_notes
Ivory Dart|20|fdf8f826110e6c61301a5e8d|Gloock|EB Garamond|grain|thin|soft|none|0|as|0.94|0|f_void
Hem Allowance|20|f9f7f713222548636de62a80|Gloock|EB Garamond|none|none|clean|none|0|as|1|0.02|f_stamp
Bare Shoulder|20|f8b08513181b8c5d4b2a474c|Julius Sans One|Lora|none|thin|mono|none|0|as|1|0|f_giant
Silent Gown|20|f1eee5141c34162651d3b1a8|Gloock|Tenor Sans|linen|none|clean|none|0|as|1|0|f_cathedral
Pearl Button|20|e1ecf13720155875845fc6e1|Bodoni Moda|Lora|grain|none|soft|none|0|as|0.94|0.02|f_notes
Bias Cut|20|a5f98c2c19325b2935db4a18|Prata|Lora|none|none|soft|none|0|as|0.94|0|f_void
Soft Armour|20|e1f4db1f38186e7e3d54c4c6|Julius Sans One|Lora|linen|none|clean|none|0|as|1|0|f_stamp
White Gardenia|20|efe8ec0e2d211c5d3b7b0a6f|Italiana|Tenor Sans|none|thin|mono|none|0|as|1|0|f_giant
Seam Line|20|f783c2201c1f0f0f0f1e6206|Prata|Lora|linen|thin|clean|none|0|as|1|0.02|f_cathedral
Evening Column|20|3d4d0ff5f6f1e4ba7cf79393|Julius Sans One|EB Garamond|none|thin|soft|none|0|as|0.94|0|f_notes
Sheer Panel|20|f0d7ef0f32119f6e85ec2b10|Prata|Lora|linen|thin|soft|none|0|as|1|0.02|f_void
Undone Pleat|20|a69af5100d22434c6d0a1262|Gloock|Tenor Sans|linen|thin|soft|none|0|as|1|0|f_stamp
Porcelain Nape|20|f7eed4332d19ba6c6489763d|Gloock|EB Garamond|grain|thin|soft|none|0|as|0.94|0.02|f_giant
Long Glove|20|131906f7faf1efe3bfe76877|Prata|Tenor Sans|grain|none|soft|none|0|as|1|0.02|f_cathedral
Cool Organza|20|f7d1ef0e3717305a77a9976d|Bodoni Moda|EB Garamond|none|thin|mono|none|0|as|1|0.02|f_notes
Raw Silk Noon|20|84fbb709140ec1690c462648|Gloock|EB Garamond|linen|none|clean|none|0|as|1|0.02|f_void
Single Stitch|20|dff1eb0d281f5d0a19b3e9dd|Italiana|Lora|none|none|soft|none|0|as|0.94|0|f_stamp
Mirror Walk|20|11134cf4f3d87287a9b5a912|Gloock|Tenor Sans|grain|none|clean|none|0|as|0.94|0|f_giant
Chalk Mark|20|f28a97091917494a6d82bdde|Julius Sans One|EB Garamond|grain|thin|soft|none|0|as|0.94|0|f_cathedral
Last Look|20|132a20f1f3f2e0d0c198aa21|Italiana|Tenor Sans|none|thin|clean|none|0|as|1|0.02|f_notes
Folded Volume|21|eef7fb081419d67164e145f0|Instrument Serif|Work Sans|concrete|offsetbox|cool|shadow|0|as|0.94|0.02|f_monolith
Cantilever Shoulder|21|4b2f0bedf1f87081b9331e5f|Unica One|Manrope|concrete|offsetbox|crisp|shadow|0|as|0.94|0.02|f_eclipse
Stone Drape|21|052b64f2e8d98d775e536219|Marcellus|Manrope|none|offsetbox|cool|none|0|as|0.94|0|f_cathedral
Orbit Skirt|21|4f2e10ded8ea9b6aea84eff0|Bodoni Moda|Work Sans|concrete|thin|mono|none|0|as|1|0|f_spine
Carved Collar|21|ecdde9103b19ac5c7116d652|Marcellus|Work Sans|marble|corners|cool|none|0|as|0.94|0|f_masthead
Shell Bodice|21|a0bce1070d15ae3e1718235b|Instrument Serif|Manrope|marble|corners|crisp|shadow|0|as|1|0.02|f_diptych
Hollow Form|21|101918ddf6f32bc7a5f4a043|Bodoni Moda|Work Sans|none|offsetbox|cool|none|0|as|0.94|0|f_monolith
Pleated Tower|21|f4f5f717133b1819721b56c2|Instrument Serif|Inter|concrete|corners|mono|shadow|0|as|1|0.02|f_eclipse
Bronze Torso|21|093623eae4e69e853e624442|Instrument Serif|Inter|concrete|offsetbox|crisp|shadow|0|as|1|0.02|f_cathedral
Curved Seam|21|f5af8f13262fb21550c1ec65|Syncopate|Manrope|concrete|offsetbox|crisp|shadow|0|as|0.94|0|f_spine
Moulded Hip|21|d8f9dc1d111b498c43ee4ff0|Bodoni Moda|Work Sans|marble|corners|cool|none|0|as|0.94|0.02|f_masthead
Wire Cage|21|0d4c10dbebdbebebebb1a452|Instrument Serif|Manrope|marble|none|cool|none|0|as|0.94|0.02|f_diptych
Plaster Muse|21|f5f7da1e1c3172604c5c5e3d|Bodoni Moda|Work Sans|marble|offsetbox|cool|none|0|as|1|0.02|f_monolith
Spiral Sleeve|21|fac68c302315006ecadda919|Syncopate|Manrope|concrete|offsetbox|crisp|none|0|as|0.94|0.02|f_eclipse
Ridge Coat|21|3f0a31f8e4e6d22f47136223|Syncopate|Inter|concrete|none|mono|shadow|0|as|0.94|0.02|f_cathedral
Negative Waist|21|edeaeb080a0f18265b7e1761|Unica One|Work Sans|marble|thin|cool|shadow|0|as|0.94|0|f_spine
Lacquer Dome|21|50093cf1e4eded090ef4bcf1|Bodoni Moda|Manrope|marble|corners|crisp|none|0|as|1|0|f_masthead
Kiln Glaze|21|144130e9dce11d9b9f40352b|Marcellus|Manrope|marble|offsetbox|mono|shadow|0|as|1|0|f_diptych
Paper Armour|21|e8ecf93b30119b6f00414532|Instrument Serif|Inter|concrete|corners|crisp|shadow|0|as|0.94|0|f_monolith
Totem Line|21|faa6f82e212e884cb52dcbbd|Unica One|Work Sans|concrete|corners|crisp|shadow|0|as|1|0.02|f_eclipse
Basalt Cape|21|0a1924f3f4f67a8ea65c5e19|Syncopate|Manrope|concrete|corners|crisp|shadow|0|as|1|0.02|f_cathedral
Arc and Void|21|ebfaf0112117ff430838f2a1|Marcellus|Manrope|concrete|corners|cool|shadow|0|as|0.94|0|f_spine
Twisted Jersey|21|160513d7ebdad262c4567bf4|Bodoni Moda|Work Sans|marble|corners|cool|none|0|as|1|0|f_masthead
Keystone|21|182a72f1f0ec90835de865c0|Unica One|Manrope|concrete|corners|mono|none|0|as|0.94|0|f_diptych
Monument Gown|21|fbf7fd22122d0633200f67d9|Marcellus|Manrope|marble|offsetbox|crisp|shadow|0|as|0.94|0.02|f_monolith
Inside Out|22|fdf1f5280f18ce626d47313a|Bricolage Grotesque|Special Elite|paper|offsetbox|faded|outline|0|as|1|0.02|f_collage
Unfinished Hem|22|fbd48d2f291e926b40d87e34|Bricolage Grotesque|Space Mono|scratches|offsetbox|faded|strip|0|as|1|0.02|f_slash
Safety Pin Edit|22|3c2e0ef6e8eef600621fe7e0|Bricolage Grotesque|Space Mono|halftone|offsetbox|faded|outline|0|as|1|0|f_index
Basting Thread|22|ebf3f71b272e2c84d9cc3354|Syne|Space Mono|scratches|offsetbox|duo|offset|0|as|1|0.02|f_contact
Ripped Lining|22|92072ff7f4f5dd8074d694c2|Syne|Space Mono|none|offsetbox|faded|strip|0|as|1|0.02|f_band
Toile Scrap|22|ece2db2f1d10836957e58748|Major Mono Display|Work Sans|scratches|corners|crisp|offset|0|as|0.94|0|f_collage
Exposed Zip|22|4c450cefecd0f8c31e896147|Major Mono Display|Space Mono|halftone|corners|crisp|strip|0|as|0.94|0|f_slash
Tailor Tacks|22|e7f3e70513062a8a60101de4|Special Elite|Space Mono|grain|corners|mono|strip|0|as|1|0|f_index
Frayed Edge|22|800511ecf0f0d1780ed51811|Bricolage Grotesque|Special Elite|paper|corners|duo|offset|0|as|1|0.02|f_contact
Cut and Pin|22|e5ecf23626175d0790f43826|Bricolage Grotesque|Special Elite|paper|none|faded|strip|0|as|1|0.02|f_band
Offcut|22|493313c9d9f100d0ce63de87|Special Elite|Special Elite|grain|offsetbox|duo|outline|0|as|1|0.02|f_collage
Pattern Paper|22|e6ea902a1c1194725d601958|Major Mono Display|Work Sans|halftone|corners|crisp|outline|0|as|0.94|0.02|f_slash
Crooked Vent|22|082c6cefece8f61b0fea9c10|Archivo Black|Space Mono|paper|corners|duo|strip|0|as|0.94|0.02|f_index
Masking Tape|22|d7dbf5302c1c8376036e769b|Syne|Special Elite|scratches|none|duo|strip|0|as|0.94|0|f_contact
Salvage Selvedge|22|21071feff2ef4f6976b72699|Special Elite|Special Elite|grain|corners|faded|outline|0|as|1|0.02|f_band
Twice Sewn|22|cff7eb1b2f29641735e52cde|Major Mono Display|Space Mono|scratches|corners|faded|outline|0|as|1|0|f_collage
Loose Toggle|22|0c3640e0e2ee6383fe55660c|Major Mono Display|Space Mono|paper|none|crisp|strip|0|as|1|0|f_slash
Red Pencil|22|ddf5e10e2812df1f260a8d18|Syne|Special Elite|grain|none|faded|outline|0|as|0.94|0|f_index
Darned|22|baa2f1100d17515d272e3541|Major Mono Display|Special Elite|grain|corners|faded|outline|0|as|1|0.02|f_contact
Half Sleeve|22|114b24e4dbe1a2886ee0e022|Syne|Work Sans|halftone|offsetbox|faded|strip|0|as|1|0.02|f_band
Splice|22|320e41e4f6f206ffb56749f4|Bricolage Grotesque|Space Mono|grain|corners|crisp|strip|0|as|0.94|0.02|f_collage
Taped Seam|22|1a4d4bdae3e37795a7f9a9f4|Bricolage Grotesque|Work Sans|scratches|offsetbox|faded|strip|0|as|0.94|0.02|f_slash
Undertow Print|22|eff4f9140c281b0678dd15de|Bricolage Grotesque|Work Sans|scratches|offsetbox|duo|offset|0|as|1|0.02|f_index
Burnt Edge|22|1b1206ede3d6ff7710641364|Bricolage Grotesque|Special Elite|scratches|offsetbox|faded|strip|0|as|1|0|f_contact
Misaligned|22|f2dff436103af01ca6f13c37|Major Mono Display|Space Mono|scratches|corners|mono|offset|0|as|0.94|0.02|f_band
Lobster Hat|23|f4e296262520de455ff9cfb0|Fascinate Inline|Crimson Pro|bokeh|arch|duo|none|0|as|1|0|f_eclipse
Moth Gown|23|0c3811f2e5f08474827c0a31|Yeseva One|DM Sans|stars|none|vivid|shadow|0|as|1|0|f_window
Melting Clock Coat|23|e8f8f312382c947b01e1f194|Limelight|Cardo|stars|none|cool|offset|0|as|0.94|0|f_moods
Cloud Stole|23|f68eb918222b0d5baee84c60|Cormorant Garamond|Cardo|bokeh|double|cool|shadow|0|as|1|0|f_triptych
Keyhole Dress|23|140a06f9f2eef7084812a248|Yeseva One|DM Sans|waves|arch|soft|none|0|as|0.94|0.02|f_collage
Floating Glove|23|ecf7da130c20931bccc99eb9|Fascinate Inline|Crimson Pro|bokeh|double|soft|offset|0|as|0.94|0.02|f_eclipse
Glass Eye Brooch|23|080c1bdcdfed04e4ff8f1ae7|Fascinate Inline|DM Sans|waves|double|soft|offset|0|as|1|0.02|f_window
Paper Moon Cape|23|503c0fefede9fcbd7415b219|Yeseva One|Crimson Pro|waves|none|duo|offset|0|as|0.94|0.02|f_moods
Birdcage Veil|23|9cfb8f2b112f336133697943|Fascinate Inline|DM Sans|waves|none|soft|offset|0|as|1|0|f_triptych
Second Face|23|fcf8f730131cf64893136f81|Limelight|Cardo|waves|arch|soft|offset|0|as|1|0|f_collage
Velvet Fish|23|ab9ffc1b1c15091a2d63dc5d|Cormorant Garamond|Crimson Pro|stars|double|cool|shadow|0|as|1|0.02|f_eclipse
Orange Peel Suit|23|f5f6d816160ef657007d096f|Fascinate Inline|Crimson Pro|stars|double|vivid|shadow|0|as|1|0|f_window
Staircase Skirt|23|350e12f1eaeb9b6274b9aef4|Fascinate Inline|Cardo|stars|none|vivid|offset|0|as|1|0.02|f_moods
Teacup Collar|23|f7cfef17241a187eb9893736|Fascinate Inline|Cardo|stars|none|soft|offset|0|as|0.94|0.02|f_triptych
Ghost Ruffle|23|360c52d2cdec9584ff9019e0|Yeseva One|DM Sans|stars|arch|cool|shadow|0|as|0.94|0|f_collage
Mirror Swan|23|92f6ad10331a236864d2b3f6|Rozha One|Cardo|stars|double|soft|shadow|0|as|1|0.02|f_eclipse
Thumbprint Lace|23|e6f7dd290f366913357f9623|Cormorant Garamond|DM Sans|waves|none|vivid|shadow|0|as|1|0.02|f_window
Candle Wig|23|164733e3e2e0fdb2004395f3|Rozha One|Crimson Pro|stars|none|soft|offset|0|as|0.94|0|f_moods
Door In The Sea|23|66175ef3fcf40695cf1b0d93|Cormorant Garamond|Crimson Pro|bokeh|double|duo|none|0|as|0.94|0|f_triptych
Sleepwalker|23|061225ded9e66a657253171f|Fascinate Inline|Crimson Pro|waves|arch|soft|shadow|0|as|0.94|0|f_collage
Sugar Bone|23|0d3f64e6e9ece0a8cb082f66|Rozha One|Crimson Pro|bokeh|double|cool|offset|0|as|1|0.02|f_eclipse
Inkblot Silk|23|efd5f31b3c152f0f4f899ee5|Cormorant Garamond|Crimson Pro|bokeh|none|vivid|offset|0|as|1|0.02|f_window
Borrowed Shadow|23|1f180ae8ecf4f1948bcd8af6|Limelight|DM Sans|bokeh|arch|soft|offset|0|as|0.94|0|f_moods
Fur Spoon|23|8cb4f00e0f118d4b2edc29f3|Cormorant Garamond|Crimson Pro|stars|double|soft|offset|0|as|1|0.02|f_triptych
Upside Orchid|23|f1daed091b0ca72a8def3785|Cormorant Garamond|DM Sans|waves|double|duo|none|0|as|1|0.02|f_collage
Kerb Stance|24|dcf1de0a260eb240131197db|Bebas Neue|Space Grotesk|concrete|thick|mono|offset|0|as|1|0.02|f_corner
Night Bus Fit|24|0d4527f6f2f40bfcffc18457|Anton|Space Grotesk|grain|topband|mono|strip|0|as|1|0|f_weights
Stairwell|24|920897ecfaecf287bb4c2120|Anton|Space Grotesk|concrete|thick|crisp|offset|0|as|0.94|0.02|f_bleed
Corner Shop Glam|24|ecf2f71c0d0cb3050e2cbdc7|Anton|Space Mono|none|topband|clean|offset|0|as|0.94|0|f_wall
Tag and Tailor|24|253916e8ede4a6ff05cab4e7|Bebas Neue|Space Mono|none|thick|vivid|strip|0|as|1|0.02|f_stickers
Borough Coat|24|f786ab101a323147b7cd2abf|Bebas Neue|Inter|halftone|topband|clean|outline|0|as|1|0.02|f_masthead
Skate Stop Silk|24|172b10dbf1d3f30154e73210|Permanent Marker|Space Grotesk|none|none|crisp|outline|0|as|1|0.02|f_corner
Railing Pose|24|f1f1ef14113a977700c8c7b3|Rubik Mono One|Space Mono|halftone|none|clean|outline|0|as|0.94|0.02|f_weights
Market Puffer|24|fa90de1d2c21116d1a9873b7|Six Caps|Space Grotesk|none|none|crisp|strip|0|as|1|0.02|f_bleed
Underpass Chic|24|52360df6f3f9a773ff6c700a|Bebas Neue|Inter|concrete|topband|clean|outline|0|as|1|0.02|f_wall
Laundrette Look|24|eaf1f508141c008de5447d95|Anton|Space Mono|halftone|topband|vivid|outline|0|as|1|0|f_stickers
Rooftop Denim|24|96c1f5141a2194522a486d2b|Permanent Marker|Space Mono|concrete|thick|crisp|offset|0|as|1|0|f_masthead
Chain Link|24|493b12e7f0f8c8d1db0f7313|Rubik Mono One|Space Grotesk|none|topband|clean|offset|0|as|0.94|0|f_corner
Sticker Bomb Sneaker|24|6f0432dae5e0ff058e0d623b|Rubik Mono One|Inter|halftone|none|vivid|strip|0|as|1|0.02|f_weights
Last Train Home|24|1b170be0e5f3f8aa39eeb22a|Anton|Inter|grain|topband|crisp|offset|0|as|1|0|f_bleed
Bodega Fur|24|dfdaf41c172e6f810d3ce14a|Anton|Inter|halftone|topband|vivid|offset|0|as|0.94|0.02|f_wall
Bike Courier|24|122641f2eae4ff7a3b3fbdd2|Rubik Mono One|Space Mono|concrete|none|clean|offset|0|as|1|0.02|f_stickers
Sodium Light|24|141e46edeef2f27a001c62b9|Permanent Marker|Inter|halftone|thick|mono|outline|0|as|0.94|0.02|f_masthead
Fire Escape|24|dce8f9090d117a0126178323|Six Caps|Space Mono|none|thick|clean|strip|0|as|1|0.02|f_corner
Pavement Chalk|24|fa9bc83f11270850f599e8ae|Bebas Neue|Space Mono|none|topband|vivid|outline|0|as|0.94|0.02|f_weights
Hood Up|24|1b510ff6eaf926de5c4f70e5|Rubik Mono One|Space Mono|concrete|none|mono|offset|0|as|1|0|f_bleed
Two Stripes Home Made|24|ddf9e02414220f9e692b1a85|Six Caps|Space Grotesk|grain|none|clean|offset|0|as|0.94|0|f_wall
Cash Only|24|115382f6f5f447bd4f84f010|Six Caps|Space Mono|halftone|none|clean|offset|0|as|0.94|0|f_stickers
Cracked Screen|24|f7e1f00f391d0785c8d4c66a|Six Caps|Space Grotesk|grain|none|crisp|outline|0|as|1|0.02|f_masthead
Block Party Gown|24|105282f8ede4ff5ce60ddcd5|Bebas Neue|Space Grotesk|concrete|none|crisp|offset|0|as|1|0.02|f_corner
Brocade Riot|25|fca69c2e0e17c5123f30b3d6|Bowlby One|Zilla Slab|none|offsetbox|warm|shadow|0|as|1|0|f_stickers
Clashing Peonies|25|97f9aa070f08d755006cc1f1|Abril Fatface|Karla|speckle|arch|duo|strip|0|as|0.94|0.02|f_collage
Gilt and Fuchsia|25|4c142dfbf4fbdc04cfa0d799|Ultra|Zilla Slab|halftone|arch|warm|offset|0|as|0.94|0.02|f_contact
Parrot Palazzo|25|800f3aefe1e610a862a22b17|Shrikhand|DM Sans|halftone|offsetbox|bright|shadow|0|as|1|0.02|f_band
Tassel Storm|25|0b1d40e5e7ebfec40078f68c|Ultra|DM Sans|none|arch|vivid|offset|0|as|1|0|f_triptych
Sequin Flood|25|1e0491d6cff1bf07ffe0b1dd|Abril Fatface|Zilla Slab|paper|offsetbox|bright|shadow|0|as|1|0.02|f_stickers
Leopard Jubilee|25|9abcec3829148d460a49a0e5|Bowlby One|Karla|paper|offsetbox|duo|offset|0|as|0.94|0.02|f_collage
Ruffle Avalanche|25|f6f3f7221523ec006fdf0ef2|Shrikhand|DM Sans|speckle|double|bright|offset|0|as|1|0|f_contact
Jewel Box Spill|25|6c3d09e8eaeb35a2e0e92a42|Abril Fatface|Zilla Slab|speckle|double|vivid|strip|0|as|0.94|0.02|f_band
Chintz Uprising|25|e7f6df233519ff3485ef78df|Bowlby One|Zilla Slab|paper|arch|vivid|strip|0|as|0.94|0|f_triptych
Marigold Excess|25|252a0af6ebe0e99213e9c7e9|Abril Fatface|DM Sans|paper|double|bright|strip|0|as|1|0|f_stickers
Peacock Parade|25|0e2051d6dcec0995a48b0c0e|Ultra|Zilla Slab|speckle|thick|warm|strip|0|as|1|0.02|f_collage
Cherry On Cherry|25|774a1dfcf7f2f78cb34b8ca3|Abril Fatface|DM Sans|halftone|arch|warm|strip|0|as|0.94|0|f_contact
Tiger Lily Suit|25|e7b297191c1eb54000ed9335|Ultra|Karla|paper|double|bright|strip|0|as|1|0|f_band
Beaded Thunder|25|111849f4f3ebffdc24660f0a|Ultra|DM Sans|speckle|thick|warm|shadow|0|as|0.94|0|f_triptych
Harlequin Feast|25|055208e7eceb11ad929edafa|Bowlby One|Zilla Slab|paper|thick|bright|strip|0|as|0.94|0.02|f_stickers
Velvet Carnival|25|1e1d19e5dfe4c00aa1474134|Abril Fatface|DM Sans|speckle|double|vivid|shadow|0|as|1|0|f_collage
Wallpaper Gown|25|e5f2db101d0b557f455aee9b|Alfa Slab One|Karla|speckle|offsetbox|duo|shadow|0|as|1|0.02|f_contact
Candy Stripe Fur|25|98f589120a0cf2083db0a5c9|Alfa Slab One|Zilla Slab|speckle|thick|vivid|shadow|0|as|1|0.02|f_band
Opulent Lemon|25|f8f7d11d1b0eac8900e5b4ca|Alfa Slab One|Karla|speckle|offsetbox|vivid|offset|0|as|0.94|0|f_triptych
Plume Overload|25|f1f28c0f0f0e4637df7e139f|Abril Fatface|Karla|paper|offsetbox|bright|strip|0|as|1|0.02|f_stickers
Damask Disco|25|0e283bf3ece0cf6c044f44f4|Alfa Slab One|DM Sans|halftone|offsetbox|warm|shadow|0|as|1|0.02|f_collage
Rhinestone Rodeo|25|eee6e82b180fc55a09f1177b|Alfa Slab One|DM Sans|halftone|double|duo|strip|0|as|0.94|0|f_contact
Ikat Fireworks|25|73210ae0d7f4a77bf493167c|Abril Fatface|DM Sans|paper|double|bright|shadow|0|as|1|0|f_band
Everything Brooch|25|3a0d49e7f7f52adfcbb1d537|Shrikhand|DM Sans|speckle|arch|vivid|strip|0|as|0.94|0|f_triptych
Noir Rouge|26|411c1cf5eeedeb0016402a2c|Oswald|Lora|paper|double|mono|shadow|0|as|1|0.02|f_single
Silver Gelatin|26|3f0924e3f1e98891af098c94|Playfair Display|Inter|grain|double|mono|shadow|0|as|1|0.02|f_giant
Ink and Lemon|26|f5f3e91318318885007a0f5b|Bodoni Moda|Lora|paper|double|mono|shadow|0|as|1|0.02|f_spine
Graphite Rose|26|3d310fdee2efe2436b937231|Italiana|Libre Franklin|none|thick|mono|shadow|0|as|0.94|0|f_window
Charcoal Jade|26|ecf6ef130c111d9a9a98600a|Bodoni Moda|Inter|paper|double|mono|shadow|0|as|0.94|0.02|f_bleed
Carbon Cobalt|26|eae7f30907100f289af8dda4|Playfair Display|Inter|grain|double|mono|shadow|0|as|0.94|0.02|f_void
Smoke Tangerine|26|0f2016f8f2efe8652e1e4150|Six Caps|Inter|none|none|mono|none|0|as|1|0|f_single
Bone and Oxblood|26|f8cfe6100b0c430a0bb10a45|Oswald|Libre Franklin|none|thick|mono|shadow|0|as|0.94|0|f_giant
Newsroom Violet|26|eed7f618320f3f26d9db1e5c|Bodoni Moda|Libre Franklin|grain|thin|mono|none|0|as|1|0|f_spine
Flash and Mint|26|141019dfead116ee7130692f|Playfair Display|Lora|paper|thick|mono|none|0|as|1|0|f_window
Obsidian Gold|26|2b330df0eef7e9da57bd15b3|Playfair Display|Libre Franklin|grain|thick|mono|none|0|as|0.94|0.02|f_bleed
Salt Vermilion|26|e2f1e4133e19dd554dc397d2|Playfair Display|Libre Franklin|grain|double|mono|none|0|as|0.94|0|f_void
Ash Ultramarine|26|f78d8f0808125343bed2a16b|Italiana|Lora|paper|none|mono|shadow|0|as|1|0|f_single
Tar and Pink|26|3d193aece4ebff9db52e542a|Oswald|Libre Franklin|paper|thin|mono|none|0|as|0.94|0|f_giant
Pewter Sage|26|f4faf932101665976cc4bc88|Oswald|Inter|none|none|mono|shadow|0|as|1|0|f_spine
Press Black|26|e1f9e21338140f0f0fd41570|Six Caps|Lora|grain|double|mono|shadow|0|as|1|0|f_window
Moonlit Teal|26|0c471debf3f34bcbd0c92982|Italiana|Inter|none|thick|mono|none|0|as|1|0.02|f_bleed
Soot Saffron|26|4f440cf5f5f4ff9721ae2e1a|Oswald|Libre Franklin|paper|none|mono|shadow|0|as|1|0.02|f_void
Lead Crimson|26|fadb8f211e158c2237522917|Bodoni Moda|Inter|paper|thick|mono|shadow|0|as|0.94|0|f_single
Fog Burgundy|26|f7d1f42810193e0717dc5fde|Six Caps|Lora|paper|double|mono|none|0|as|0.94|0.02|f_giant
Zinc Chartreuse|26|1f2d1eeec8f063ae20158e25|Italiana|Lora|paper|none|mono|shadow|0|as|0.94|0.02|f_spine
Cinder Sky|26|071015f3f5f61e95f1bc979c|Oswald|Lora|paper|thin|mono|none|0|as|1|0.02|f_window
Gesso Umber|26|eaebed35201246342b9f446b|Oswald|Libre Franklin|grain|double|mono|none|0|as|1|0.02|f_bleed
Iron Lilac|26|07162addd4f39d6de131dc0e|Italiana|Lora|paper|double|mono|none|0|as|1|0.02|f_void
Blackout|26|0e494ce2d4d4ebebeb406f69|Bodoni Moda|Lora|paper|thick|mono|none|0|as|1|0.02|f_single
Liquid Mercury|27|462a0ef4f2ef4e8dc8eebc7f|Audiowide|Space Mono|none|corners|cool|offset|0|as|1|0.02|f_weights
Holo Sleeve|27|200d22ebe7f88045fff3b74b|Unbounded|Manrope|none|offsetbox|duo|outline|0|as|1|0|f_eclipse
Zero Seam|27|f6d5841d26272080a25d79c1|Chakra Petch|Manrope|scanlines|none|duo|offset|0|as|0.94|0|f_index
Printed Exoskeleton|27|08162bf2e9dbf0a603e564d6|Syne|Manrope|scanlines|corners|cool|outline|0|as|1|0.02|f_diptych
Neon Membrane|27|391f41daf1d62cff040c4c67|Chakra Petch|Manrope|scanlines|corners|duo|offset|0|as|0.94|0|f_slash
Vacuum Pleat|27|d1d7f80b0b0d2050f694b5f4|Unbounded|Space Mono|dots|thin|crisp|offset|0|as|1|0.02|f_notes
Self Lighting Hem|27|11493ff2f6f6fae6a37b1653|Chakra Petch|Manrope|grid|thin|duo|shadow|0|as|0.94|0.02|f_weights
Aerogel Cape|27|054b70eeedecc7e5f32616c3|Syne|Space Mono|scanlines|none|vivid|offset|0|as|0.94|0|f_eclipse
Chrome Bodysuit|27|420f25f7e9efe3eaf2dbade0|Syne|Space Grotesk|scanlines|thin|crisp|offset|0|as|0.94|0.02|f_index
Mycelium Weave|27|fbfaf73a2d16a78f50efb1e9|Unbounded|Manrope|grid|thin|crisp|outline|0|as|1|0.02|f_diptych
Orbital Parka|27|413b0ff6f5f0f5451542e59e|Audiowide|Manrope|none|thin|duo|outline|0|as|1|0.02|f_slash
Data Lace|27|f5d3f619211906818b43b76e|Chakra Petch|Manrope|dots|thin|cool|offset|0|as|0.94|0|f_notes
Carbon Bloom|27|204816dfeddcf96a97443a50|Audiowide|Space Mono|grid|corners|duo|offset|0|as|0.94|0.02|f_weights
Cryo White|27|f6f1e00711160266b9d2c1a3|Orbitron|Space Mono|grid|corners|cool|offset|0|as|0.94|0|f_eclipse
Magnet Closure|27|87f0f81a0d0cde3f52cdb57c|Chakra Petch|Space Grotesk|grid|offsetbox|duo|offset|0|as|1|0|f_index
Vapor Knit|27|a59ff01009185a04ef3d3ee7|Audiowide|Space Grotesk|dots|offsetbox|cool|outline|0|as|0.94|0.02|f_diptych
Solar Thread|27|45311ad6e1edffb11cc51570|Chakra Petch|Space Mono|none|offsetbox|vivid|outline|0|as|0.94|0.02|f_slash
Synthetic Petal|27|f4f0eb221d17f13baa51e76e|Audiowide|Space Grotesk|none|offsetbox|vivid|outline|0|as|0.94|0.02|f_notes
Echo Fabric|27|0e0c0ff3faf907f8c7db4be6|Unbounded|Space Grotesk|scanlines|thin|cool|shadow|0|as|1|0|f_weights
Tessellate|27|e7d9f21a182f3d15ecdfef16|Orbitron|Space Grotesk|scanlines|corners|duo|outline|0|as|1|0|f_eclipse
Lidar Stripe|27|0c222ff8faf553811cebce8c|Audiowide|Manrope|scanlines|corners|cool|outline|0|as|1|0.02|f_index
Ion Gloss|27|07161ee8eff31ad9fd5cbcd9|Orbitron|Space Mono|dots|corners|cool|offset|0|as|1|0.02|f_diptych
Kevlar Romance|27|f0e2e8103929d23c602bdcd0|Chakra Petch|Space Mono|dots|corners|duo|outline|0|as|1|0.02|f_slash
Phase Shift|27|e58dee360f3a5d13ffbec3e3|Chakra Petch|Space Grotesk|stars|none|duo|shadow|0|as|0.94|0.02|f_notes
Terraform Boot|27|f5f4f332170fdb6f08b84e3c|Unbounded|Space Grotesk|none|corners|duo|outline|0|as|1|0.02|f_weights
1893 Gaslight|28|f9fcf9103a169f4c2e82a689|Playfair Display|Crimson Pro|linen|thin|sepia|shadow|0|as|1|0|e_poster
1894 Peacock Screen|28|203b3ce4d4d42f9b8922dde4|Oranienbaum|Crimson Pro|speckle|corners|faded|none|0|as|0.94|0.02|e_plate
1895 Lily Border|28|e4f3df19151a2e4b27811b1b|Cardo|Crimson Pro|speckle|corners|faded|shadow|0|as|1|0|f_cathedral
1896 Bicycle Craze|28|0a620ff7f6f5d89583c6dde9|Libre Baskerville|Lora|linen|double|warm|shadow|0|as|1|0.02|e_poster
1897 Jubilee Plate|28|e9e4dd220b1ca036803556c6|Oranienbaum|Crimson Pro|linen|corners|warm|shadow|0|as|0.94|0|e_plate
1898 Iris Window|28|d0d7f82f290e414c9fc4ebec|Cardo|Crimson Pro|paper|arch|warm|shadow|0|as|0.94|0|f_cathedral
1899 Century Eve|28|0f503df4f7f7a3954f3a2092|Yeseva One|EB Garamond|speckle|double|sepia|none|0|as|0.94|0|e_poster
1900 World Fair|28|8cb1ee18232d1655af4918ef|Cardo|EB Garamond|speckle|double|sepia|none|0|as|1|0|e_plate
1901 Ivy Letter|28|fcc27f0f0b06223f29f19bef|Libre Baskerville|Crimson Pro|paper|double|sepia|none|0|as|0.94|0.02|f_cathedral
1902 Ostrich Plume|28|e2eadc220a127b3450d39bd0|Yeseva One|Lora|speckle|arch|sepia|shadow|0|as|1|0.02|e_poster
1903 First Flight|28|f6ead9161f2d348db0c7e0d8|Playfair Display|EB Garamond|paper|corners|warm|none|0|as|1|0.02|e_plate
1904 Motor Tour|28|8af3a21d1816813c1b64ef52|Cardo|Lora|speckle|corners|sepia|shadow|0|as|0.94|0.02|f_cathedral
1905 Parasol Walk|28|b6f594120c15df5065e3f11a|Yeseva One|Crimson Pro|paper|double|warm|shadow|0|as|1|0.02|e_poster
1906 Seaside Plate|28|f7f2e60f1c3a084b4f98b56f|Libre Baskerville|Crimson Pro|linen|double|faded|shadow|0|as|1|0|e_plate
1907 Golden Orchard|28|f7f7e20d0d25bd76167565f6|Oranienbaum|EB Garamond|speckle|corners|sepia|shadow|0|as|1|0|f_cathedral
1908 Winter Muff|28|4d3913ead3d7c87984e619df|Oranienbaum|Crimson Pro|paper|corners|sepia|none|0|as|1|0.02|e_poster
1909 Russian Season|28|081820ecd8cdce141b5c28f0|Cardo|Lora|speckle|double|warm|none|0|as|1|0|e_plate
1910 Comet Year|28|200e0de9e2e2d7c36063aec1|Cardo|EB Garamond|linen|corners|faded|shadow|0|as|0.94|0|f_cathedral
1911 Hobble Skirt|28|faf6ef211c269863b848213b|Libre Baskerville|EB Garamond|linen|arch|faded|none|0|as|1|0|e_poster
1912 Deck Chair|28|f8a2dd3214292161b4836ab6|Oranienbaum|Lora|speckle|arch|warm|none|0|as|1|0.02|e_plate
1913 Tango Craze|28|f7c490382613b84f289fd8e8|Cardo|Lora|paper|corners|faded|shadow|0|as|0.94|0|f_cathedral
1914 Last Summer|28|f5f5f6292e1278932be00d53|Oranienbaum|Lora|speckle|double|sepia|none|0|as|0.94|0|e_poster
1915 Red Cross Stitch|28|e2fae01c0a1e83000f27214b|Oranienbaum|Lora|speckle|corners|warm|shadow|0|as|0.94|0|e_plate
1916 Garden Gate|28|90f7b50a1108448932e4dead|Libre Baskerville|Crimson Pro|speckle|corners|warm|none|0|as|0.94|0.02|f_cathedral
1918 Armistice Morning|28|f7e6d413213b4d577732276b|Libre Baskerville|Lora|paper|corners|warm|none|0|as|0.94|0.02|e_poster
1920 Jazz Dawn|29|12433ce4d4d7bd9800651ff1|Poiret One|Tenor Sans|linen|double|duo|offset|0|as|1|0.02|e_sunburst
1920 Cloche Hat|29|f4fbfa0a100fb26e86cfdddb|Italiana|Cardo|paper|thin|duo|offset|0|as|0.94|0.02|e_diagonal
1921 Lacquer Box|29|4c0e0bf0e5e4dc2b260c8cdb|Gloock|EB Garamond|linen|arch|sepia|offset|0|as|0.94|0|e_plate
1921 Tea Dance|29|f7e5d13a27122c84924649b9|Poiret One|Tenor Sans|linen|arch|sepia|offset|0|as|1|0.02|e_poster
1922 Tomb Gold|29|25130df8f5f4ac9a23687f3f|Limelight|EB Garamond|linen|double|duo|none|0|as|1|0.02|e_sunburst
1922 Sailor Collar|29|f5ebe018130c183d74239e7f|Gloock|EB Garamond|none|offsetbox|faded|offset|0|as|1|0|e_diagonal
1923 Fringe|29|1b3a0ae2dce4bb54c74d20a4|Poiret One|Cardo|linen|thin|sepia|offset|0|as|1|0.02|e_plate
1923 Racing Green|29|531333f3f7f5158a407a228d|Limelight|Tenor Sans|none|thin|duo|offset|0|as|0.94|0.02|e_poster
1924 Riviera Stripe|29|fdf5f61f1012da6750500761|Italiana|EB Garamond|none|arch|duo|offset|0|as|0.94|0.02|e_sunburst
1924 Red Studio|29|03286febe6dbfd1113618eb2|Poiret One|Cardo|grain|double|duo|none|0|as|0.94|0|e_diagonal
1925 Exposition|29|0a2724dcebe9147d789fe848|Poiret One|Tenor Sans|linen|arch|duo|none|0|as|1|0|e_plate
1925 Fan Dancer|29|f691c22d1a228c3e6717ec33|Limelight|EB Garamond|linen|double|sepia|offset|0|as|1|0|e_poster
1926 Black Dress|29|34250fe9dfdfe9e9e91ea5e9|Italiana|Tenor Sans|paper|offsetbox|sepia|none|0|as|0.94|0|e_sunburst
1926 Zeppelin|29|110f6cdfeaf5657e982ae843|Poiret One|EB Garamond|none|thin|faded|offset|0|as|1|0.02|e_diagonal
1927 Talking Pictures|29|270e0bdff1f3e2943168220c|Limelight|Tenor Sans|paper|arch|sepia|offset|0|as|0.94|0|e_plate
1927 Charleston|29|214283dbe1eddd82656a0b23|Italiana|Tenor Sans|linen|offsetbox|duo|offset|0|as|1|0.02|e_poster
1928 Red Wedge|29|e8fae73a143ee60b2db2e7bf|Gloock|EB Garamond|linen|thin|faded|offset|0|as|0.94|0.02|e_sunburst
1928 Aviatrix|29|f6d08f281f11564a36adc347|Italiana|Tenor Sans|paper|thin|sepia|offset|0|as|1|0.02|e_diagonal
1929 Chrome Spire|29|262431eeefe87ca1df1b1b9d|Gloock|EB Garamond|none|arch|faded|none|0|as|1|0|e_plate
1929 Ticker Crash|29|eee2f31723111d5135ee2f44|Marcellus|Tenor Sans|linen|double|faded|offset|0|as|1|0.02|e_poster
1921 Peach Kimono|29|ecd694272213ce4517c812f0|Marcellus|Cardo|linen|thin|faded|none|0|as|1|0.02|e_sunburst
1923 Ivory Keys|29|dff2e1290d0d4646464af19d|Italiana|Tenor Sans|grain|arch|duo|none|0|as|0.94|0|e_diagonal
1925 Emerald Bob|29|f8f4e124200e0c5d33f4a1dd|Limelight|EB Garamond|linen|offsetbox|sepia|offset|0|as|0.94|0|e_plate
1927 Night Liner|29|23143ce2edce4463f5dc27bf|Gloock|Cardo|linen|offsetbox|sepia|offset|0|as|1|0.02|e_poster
1929 Last Cocktail|29|0c1c06dde9d9fe9cbbca4a12|Limelight|EB Garamond|linen|double|sepia|offset|0|as|1|0.02|e_sunburst
1930 Streamline|30|eae7e92e10263088bdb7ee9d|Staatliches|Lora|grain|thin|sepia|none|0|as|1|0|e_air
1930 Bias Satin|30|4d0e0cebe6e6806b56d5ee20|Poiret One|Tenor Sans|paper|thick|mono|shadow|0|as|0.94|0.02|e_weekly
1931 Tall City|30|ee99a21028257b4b1aac9a36|Josefin Sans|Lora|paper|thick|faded|shadow|0|as|0.94|0.02|f_stamp
1932 Colour Plate|30|ede5e7260c12f4276ae0a52a|Bodoni Moda|Libre Franklin|none|thick|mono|none|0|as|0.94|0|e_sunburst
1932 Winter Games|30|0e4a90dee9f369a4e43fdeb8|Poiret One|Libre Franklin|paper|thick|mono|none|0|as|0.94|0|e_air
1933 Sun Bathers|30|dbf5f10f0e0ebf6f00327979|Prata|Libre Franklin|none|thick|faded|shadow|0|as|0.94|0.02|e_weekly
1933 Night Radio|30|4d4710f5f2f0ea79004d67ee|Josefin Sans|Lora|none|none|faded|shadow|0|as|0.94|0.02|f_stamp
1934 White Page|30|f8d5ea140e12f41b0e1ad150|Josefin Sans|Tenor Sans|paper|thick|mono|shadow|0|as|1|0.02|e_sunburst
1934 Sail Away|30|87f3db321018004f8d25aa1b|Bodoni Moda|Lora|none|thick|faded|none|0|as|0.94|0.02|e_air
1935 Dust Road|30|f7f8f2131137bd66392d749d|Poiret One|Tenor Sans|grain|thin|sepia|none|0|as|1|0.02|e_weekly
1935 Screen Siren|30|0d244eeef1f8dbcba4ebf4c2|Staatliches|Tenor Sans|paper|thick|sepia|shadow|0|as|0.94|0.02|f_stamp
1936 Picture Story|30|d0f8d83d111096110e10883f|Staatliches|Tenor Sans|paper|thick|sepia|none|0|as|0.94|0|e_sunburst
1936 Olympic Lane|30|224f88f8f6f200bae3be74d5|Staatliches|Tenor Sans|paper|thick|mono|shadow|0|as|1|0|e_air
1937 Surreal Window|30|3c0d35edcbe89947bbed6646|Josefin Sans|Tenor Sans|grain|thin|faded|shadow|0|as|1|0.02|e_weekly
1937 Golden Bridge|30|fbc787160f07d7251613e5bb|Poiret One|Libre Franklin|grain|thin|mono|none|0|as|1|0|f_stamp
1938 Big Band|30|2b110ef5f4f3fdb23a2c1de5|Staatliches|Libre Franklin|none|thin|sepia|shadow|0|as|1|0|e_sunburst
1938 Country Weekend|30|f0eaf92016313d5a160a0a8e|Poiret One|Libre Franklin|none|thick|faded|shadow|0|as|0.94|0|e_air
1939 Tomorrow World|30|f5d6f912151200535a581b17|Staatliches|Lora|paper|thick|mono|shadow|0|as|1|0|e_weekly
1939 Blackout Curtain|30|0d324ff8f1eb748da2a1f1a5|Prata|Lora|none|none|faded|shadow|0|as|1|0|f_stamp
1931 Rose Deco|30|7c2675f0e5efc989a6272ab8|Bodoni Moda|Tenor Sans|paper|thick|mono|none|0|as|1|0.02|e_sunburst
1933 Jade Cigarette Case|30|3d0c3df2e1f2387e761a7c1c|Josefin Sans|Lora|grain|thin|sepia|shadow|0|as|0.94|0.02|e_air
1935 Liner Deck|30|f6d4e5171f2d2069e6ab2d5c|Poiret One|Tenor Sans|grain|none|sepia|shadow|0|as|1|0.02|e_weekly
1936 Velvet Turban|30|0c1b06efc9d8ca1e7147a35d|Josefin Sans|Lora|grain|thick|sepia|none|0|as|1|0|f_stamp
1937 Tennis Whites|30|eee6ea371526316e4c155659|Prata|Tenor Sans|grain|none|sepia|shadow|0|as|1|0.02|e_sunburst
1939 Ruby Heels|30|840a38f6e7ebfc5094ac7eea|Staatliches|Tenor Sans|grain|none|faded|shadow|0|as|0.94|0|e_air
1940 Home Front|31|98f8b6240e09773119d838a7|Fjalla One|Libre Franklin|halftone|topband|warm|none|0|as|1|0.02|e_digest
1940 Air Raid Moon|31|150e4fefeef4e0e6f5958ef4|Alfa Slab One|Zilla Slab|halftone|thick|faded|strip|0|as|0.94|0|e_weekly
1941 Victory Garden|31|ead3f61b350e4a881bd04316|Teko|Libre Franklin|grain|topband|sepia|strip|0|as|1|0|e_plate
1941 Factory Shift|31|f7e28f362e0f2b85b39c3b19|Teko|Zilla Slab|paper|topband|warm|strip|0|as|1|0|f_masthead
1942 Ration Book|31|eeeee3201e1c68370d7b8415|Oswald|Lora|grain|topband|mono|strip|0|as|0.94|0|e_digest
1942 Signal Flag|31|f9f1d8180f11ff0c52b1e629|Alfa Slab One|Zilla Slab|halftone|thin|warm|strip|0|as|1|0|e_weekly
1943 Riveter Red|31|7d0638f4e3eaff3e4933d085|Fjalla One|Zilla Slab|grain|thin|mono|none|0|as|1|0|e_plate
1943 Letters Home|31|dadaf9242412405c6f944190|Oswald|Lora|grain|none|sepia|strip|0|as|0.94|0|f_masthead
1944 Khaki Parade|31|080f7bebead99e95286cea37|Teko|Libre Franklin|paper|thin|faded|strip|0|as|0.94|0|e_digest
1944 Liberation Bells|31|ebdfe4090c140721d6ba9177|Teko|Zilla Slab|halftone|topband|sepia|strip|0|as|0.94|0|e_weekly
1945 Peace Edition|31|f9eaf3143821e94b446e2bcd|Fjalla One|Zilla Slab|grain|topband|sepia|strip|0|as|1|0.02|e_plate
1945 Ticker Tape Day|31|192135f8f5efbc77041a8d1e|Oswald|Zilla Slab|grain|thick|faded|none|0|as|0.94|0|f_masthead
1946 Sunday Drive|31|481968e2ebdb2090694f2d4a|Fjalla One|Lora|paper|none|sepia|strip|0|as|0.94|0|e_digest
1946 Nylon Return|31|faf8f912080cc57196206148|DM Serif Display|Libre Franklin|halftone|topband|warm|none|0|as|1|0|e_weekly
1947 New Silhouette|31|f9bf8d1a0b0b0f0f0f1f6f67|Fjalla One|Zilla Slab|halftone|none|sepia|strip|0|as|1|0.02|e_plate
1947 Desert Sound|31|520e12efcbcee19269515af1|Fjalla One|Zilla Slab|grain|topband|mono|strip|0|as|0.94|0|f_masthead
1948 Long Skirt|31|faf6ec28200d79144f1c1de0|Teko|Lora|halftone|thin|warm|strip|0|as|1|0|e_digest
1948 Television Night|31|2c2018dfebf261addd731525|Fjalla One|Libre Franklin|halftone|none|sepia|strip|0|as|0.94|0|e_weekly
1949 Jet Age Teaser|31|fb89fc080f08015b520e1b6b|Oswald|Zilla Slab|halftone|topband|sepia|none|0|as|1|0.02|e_plate
1949 Prom Corsage|31|90eccd142a23d3286fe5534a|Teko|Lora|halftone|thick|warm|strip|0|as|1|0|f_masthead
1941 Harbour Watch|31|1d1347e8eed23e70b33b655e|Teko|Zilla Slab|grain|topband|sepia|none|0|as|1|0|e_digest
1943 Victory Curl|31|daf8d7361019a73e501eb5d9|DM Serif Display|Lora|paper|none|mono|strip|0|as|1|0.02|e_weekly
1945 Homecoming|31|782206eff4f6ac8d004f9b5c|Oswald|Lora|halftone|thick|sepia|strip|0|as|1|0.02|e_plate
1947 Atom Garden|31|110d12f8f4fa77b459601512|Teko|Zilla Slab|halftone|thin|warm|none|0|as|1|0|f_masthead
1949 Red Lipstick|31|0a1d37ebe8e5cb21451cc3c6|Teko|Lora|halftone|topband|warm|strip|0|as|0.94|0|e_digest
1950 Full Skirt|32|f4d6ee172219ea246349f35a|Libre Baskerville|Libre Franklin|grain|topband|warm|offset|0|as|1|0.02|e_studio
1950 Diner Chrome|32|104697f3f0ec00c7afa7eccd|Prata|Libre Franklin|grain|topband|sepia|offset|0|as|1|0|e_swiss
1951 Atomic Kitchen|32|d4f7dc102f17d86500cd979d|Josefin Sans|Lora|grain|topband|warm|shadow|0|as|1|0.02|e_crop
1951 Long Cigarette Glove|32|f5f8aa13152a2d2c4f301260|Libre Baskerville|Karla|none|topband|sepia|shadow|0|as|1|0|e_digest
1952 Coronation Velvet|32|172207e2e3dfa435e1e4bcdd|Shrikhand|Libre Franklin|grain|topband|clean|offset|0|as|0.94|0|f_giant
1952 Lemon Sedan|32|eef9df1d13299e8f006b91e6|Josefin Sans|Libre Franklin|none|none|clean|offset|0|as|1|0|e_studio
1953 Cinemascope|32|2f1b07eae5e1287cf8140e7c|Libre Baskerville|Karla|paper|none|clean|none|0|as|1|0.02|e_swiss
1953 Everest|32|d4d4f8101017347faa585b29|Prata|Libre Franklin|none|topband|sepia|shadow|0|as|0.94|0|e_crop
1954 Capri Pant|32|f3d488070c18dd2a08154c8e|Libre Baskerville|Lora|paper|thin|sepia|offset|0|as|1|0|e_digest
1954 Rock Steady|32|0e3a41d8e6e8ff2211dd13bc|Pacifico|Karla|grain|topband|bright|shadow|0|as|1|0|f_giant
1955 Drive Through|32|81fa820d1d0df2274859850c|Shrikhand|Libre Franklin|grain|topband|bright|offset|0|as|0.94|0.02|e_studio
1955 Gingham Picnic|32|e1f7e02d0f2eb315226313b4|Josefin Sans|Lora|none|topband|bright|none|0|as|0.94|0|e_swiss
1956 Ball Gown|32|761595f3f2f4a393d9d9bae4|Prata|Karla|grain|topband|bright|offset|0|as|0.94|0|e_crop
1956 Scooter Holiday|32|d3f9e83619260865792fb015|Shrikhand|Libre Franklin|paper|topband|bright|offset|0|as|1|0|e_digest
1957 Sputnik|32|51420fd8dce6ffd7132a8e37|Pacifico|Libre Franklin|none|topband|bright|shadow|0|as|0.94|0|f_giant
1957 Sack Dress|32|f1f9f1123614609f322af34d|Josefin Sans|Lora|grain|thin|bright|shadow|0|as|0.94|0|e_studio
1958 Grid System|32|eedae13d1912e01d0d071c68|Prata|Karla|paper|thin|warm|shadow|0|as|0.94|0.02|e_swiss
1958 Hoop Toy|32|6f0b74f0e4f0ff2fa411aef1|Pacifico|Lora|paper|thin|warm|shadow|0|as|1|0|e_crop
1959 Hard Crop|32|09112fe7e6e0fff3773a1a7a|Pacifico|Lora|paper|topband|bright|none|0|as|1|0|e_digest
1959 Tail Fins|32|f7ebd2110d050087caa71fc4|Prata|Libre Franklin|none|thin|warm|offset|0|as|1|0|f_giant
1951 Poolside|32|8af9d0132e37018bb3611118|Libre Baskerville|Karla|none|none|warm|offset|0|as|0.94|0|e_studio
1953 Pearl Twinset|32|f6d1db240c11a16c7da3e50d|Libre Baskerville|Lora|none|thin|bright|offset|0|as|0.94|0|e_swiss
1955 Neon Motel|32|4d1414f3dedefc1c9c494d73|Prata|Lora|grain|topband|clean|offset|0|as|1|0.02|e_crop
1957 Espresso Jazz|32|0b1b3dede2d687642e8eea80|Libre Baskerville|Libre Franklin|none|thin|warm|offset|0|as|1|0.02|e_digest
1959 Modern Chair|32|130893e9e8f1508758b70c4b|Libre Baskerville|Libre Franklin|grain|topband|bright|none|0|as|1|0|f_giant
1960 New Frontier|33|fdf7f81914153570f9e921d4|Archivo Black|Work Sans|grain|thick|vivid|offset|0|as|0.94|0|e_idea
1960 Op Black|33|9df69a1606170f0f0f4d14c4|Ultra|Inter|halftone|thick|vivid|offset|0|as|0.94|0|e_poppy
1961 Orbit Man|33|46170de7ddd9f19160cc1269|Anton|Inter|halftone|thin|mono|none|0|as|1|0|f_stamp
1961 Pillbox Pink|33|88b1fb090a0ea41e35b4b738|Archivo Black|Work Sans|halftone|thick|duo|offset|0|as|0.94|0.02|e_swiss
1962 Soup Label|33|f7d1d6102f2bcb052d9da55f|Ultra|Space Grotesk|halftone|none|vivid|none|0|as|1|0.02|e_crop
1962 Surf Board|33|8d2c0bdfeef205a3fff1bad1|Anton|Inter|halftone|none|vivid|none|0|as|0.94|0|e_idea
1963 Dream Speech|33|f1d6d80f3431624311b1607a|Bricolage Grotesque|Inter|halftone|none|mono|offset|0|as|1|0|e_poppy
1963 Bob Cut|33|f3f6fb1521330f0f0f428517|Righteous|Space Grotesk|halftone|thick|duo|offset|0|as|0.94|0.02|f_stamp
1964 World Pavilion|33|f8d0f40f090e0b7c732a105f|Archivo Black|Space Grotesk|halftone|thick|mono|offset|0|as|0.94|0.02|e_swiss
1964 Mod Target|33|841550e0ebe5ff5c51a62662|Ultra|Inter|none|none|mono|offset|0|as|0.94|0.02|e_crop
1965 Big Idea|33|114c45f6eeeff1ca009dba81|Archivo Black|Work Sans|none|thin|mono|none|0|as|0.94|0.02|e_idea
1965 Mini Skirt|33|073665e4e7eaf747000fc80e|Bricolage Grotesque|Work Sans|halftone|none|duo|offset|0|as|1|0|e_poppy
1966 Pop Panel|33|1a238fefede1ffd122273551|Ultra|Work Sans|none|none|crisp|offset|0|as|0.94|0.02|f_stamp
1966 Vinyl Coat|33|3e1711cdcdefadaecee72b93|Righteous|Work Sans|grain|thin|duo|offset|0|as|1|0|e_swiss
1967 Love Summer|33|7e0b42f2eef0eb39e45611b0|Bricolage Grotesque|Inter|none|thin|crisp|none|0|as|0.94|0.02|e_crop
1967 Paisley Road|33|fbecfc183914922ce075f133|Ultra|Space Grotesk|halftone|thin|crisp|none|0|as|1|0.02|e_idea
1968 Barricade|33|263238d6dee3ff1c03baf6ce|Archivo Black|Inter|halftone|thin|vivid|none|0|as|0.94|0|e_poppy
1968 Liquid Poster|33|0c2e54edeeefff39b02710f2|Archivo Black|Space Grotesk|grain|none|crisp|offset|0|as|1|0|f_stamp
1969 Moon Step|33|0f0e52fafaef59a7fff2815b|Bricolage Grotesque|Work Sans|none|none|vivid|offset|0|as|1|0|e_swiss
1969 Mud Festival|33|f6ed992b291d827f171d0c9e|Anton|Inter|halftone|thin|vivid|offset|0|as|1|0.02|e_crop
1961 Paris Stripe|33|f4bf86060e15224ea74a501b|Archivo Black|Space Grotesk|halftone|thick|duo|none|0|as|0.94|0|e_idea
1963 Sharp Suit|33|182b42ddf2f02d9b862d0b71|Anton|Work Sans|halftone|thin|vivid|none|0|as|1|0.02|e_poppy
1965 Plastic Daisy|33|eceaf80d09221b8e2bc0f0a6|Ultra|Work Sans|grain|thick|duo|offset|0|as|1|0|f_stamp
1967 Tangerine Dream|33|e9eff4091015b86307ecf797|Bricolage Grotesque|Inter|none|thin|crisp|offset|0|as|1|0.02|e_swiss
1969 Last Waltz|33|f89d90160b09520a2f060e69|Archivo Black|Inter|none|thick|crisp|offset|0|as|1|0|e_crop
1970 Earth Day|34|f3fbf4123d191f5221f4c5a1|Righteous|Zilla Slab|halftone|thick|vivid|offset|0|as|0.94|0.02|e_rock
1970 Suede Fringe|34|0c3518e5efe8b46f2912ab42|Lobster|Zilla Slab|speckle|none|sepia|shadow|0|as|1|0|e_punk
1971 Road Band|34|101b22f2f7fbf97602d8d48a|Righteous|Karla|grain|thick|warm|strip|0|as|1|0.02|e_poppy
1971 Macrame|34|f0d7d8381315977434358d7a|Shrikhand|Zilla Slab|speckle|double|warm|offset|0|as|1|0.02|f_corner
1972 Platform Boot|34|f3a3ea161917a60d3c8be4ee|Abril Fatface|Karla|speckle|thick|faded|strip|0|as|1|0|e_rock
1972 Sunset Van|34|e2ef952c310dba6b0521d54f|Righteous|Karla|halftone|thick|vivid|strip|0|as|1|0.02|e_punk
1973 Mirror Ball|34|4b3a16efe6d2c3c0e39df0d4|Shrikhand|Zilla Slab|speckle|thick|vivid|strip|0|as|1|0|e_poppy
1973 Wrap Dress|34|fbf5fc1d36181f4a3b1d7923|Limelight|Karla|paper|thick|vivid|strip|0|as|1|0|f_corner
1974 Gas Queue|34|042d73f7f7f796890e4052b5|Limelight|Karla|speckle|topband|vivid|strip|0|as|1|0.02|e_rock
1974 Roller Girl|34|dde5f118070fec008b146112|Righteous|Lora|speckle|none|sepia|strip|0|as|0.94|0.02|e_punk
1975 Avocado Kitchen|34|f0d08c080d155a75161e3a6b|Righteous|Zilla Slab|grain|thick|faded|strip|0|as|0.94|0.02|e_poppy
1975 Glam Stripe|34|282d0ce8e6f2766acee645e5|Lobster|Zilla Slab|grain|thick|warm|strip|0|as|1|0|f_corner
1976 Bicentennial|34|e2dcf2090d162a63e73f36a9|Lobster|Lora|paper|thick|faded|shadow|0|as|1|0|e_rock
1976 Terracotta Summer|34|e5ede61e091ba74a3fc42160|Shrikhand|Zilla Slab|speckle|thick|vivid|strip|0|as|0.94|0.02|e_punk
1977 Safety Pin|34|0f4f3ee6dde0ff6180956be3|Lobster|Lora|paper|thick|vivid|shadow|0|as|0.94|0|e_poppy
1977 Xerox Riot|34|211298f4f4e6efff13f694c1|Abril Fatface|Zilla Slab|paper|double|faded|strip|0|as|1|0|f_corner
1978 Disco Inferno|34|4c1c0ef4efeec7a40ad02817|Lobster|Lora|speckle|thick|sepia|strip|0|as|1|0|e_rock
1978 Harvest Gold|34|eceddb3a3c10bf7408d3d8bc|Lobster|Karla|halftone|thick|warm|strip|0|as|1|0|e_punk
1979 Two Tone|34|fdf7fb3912291111116e8eab|Abril Fatface|Karla|grain|thick|faded|strip|0|as|1|0|e_poppy
1979 Post Punk|34|360b18f7f2f300eca18abcf9|Lobster|Karla|speckle|double|warm|strip|0|as|1|0|f_corner
1970 Orange Vinyl|34|fefbf81e2329de4e0bdd9334|Abril Fatface|Lora|paper|none|warm|offset|0|as|0.94|0|e_rock
1972 Denim Sunday|34|e5e4eb36390f2e52817d7aa4|Abril Fatface|Zilla Slab|speckle|double|faded|strip|0|as|0.94|0.02|e_punk
1974 Cassette Brown|34|abf7c73a27169a4f1b93f4e9|Shrikhand|Zilla Slab|halftone|topband|vivid|shadow|0|as|0.94|0|e_poppy
1976 Jogger|34|fae48e212228fa2928f5b6f3|Shrikhand|Karla|halftone|none|vivid|offset|0|as|0.94|0.02|f_corner
1978 Space Opera|34|48330beef2f91ac7e2252958|Limelight|Lora|speckle|double|sepia|offset|0|as|0.94|0.02|e_rock
1980 Wink Cover|35|87f89d2c1024b5019a0e5c2a|Six Caps|Space Mono|none|thick|cool|offset|0|as|0.94|0|e_wave
1980 Cube Puzzle|35|f8f3f61534263b82fc0bb514|Big Shoulders Display|Space Mono|dots|corners|duo|shadow|0|as|0.94|0.02|e_memphis
1981 Music Television|35|0a0e32d8d9e7fff9519e9df1|Teko|Space Grotesk|dots|thick|crisp|offset|0|as|1|0|f_wall
1981 Royal Lace|35|e4dcf8222618805bebecf36e|Six Caps|Work Sans|grid|thick|cool|shadow|0|as|1|0|f_band
1982 Vertical Type|35|fcf2f00f1010f44932347cf0|Syncopate|Space Grotesk|scanlines|thick|crisp|shadow|0|as|0.94|0|e_wave
1982 Aerobic|35|540b53e9dce8ff43a26b1d5e|Syncopate|Space Mono|scanlines|thick|cool|outline|0|as|1|0|e_memphis
1983 Sharp Shoulder|35|87f495361331121212d2a0b9|Teko|Space Grotesk|scanlines|thick|cool|outline|0|as|1|0|f_wall
1983 Home Computer|35|1e4018efd7f31dff02afbc6c|Six Caps|Work Sans|grid|none|duo|shadow|0|as|1|0|f_band
1984 Grey Screen|35|99094df6f2f447a2e26f4317|Six Caps|Space Grotesk|grid|thick|cool|shadow|0|as|1|0|e_wave
1984 Athletic Gold|35|1c1008eed9cca59000ae6a94|Big Shoulders Display|Space Mono|grid|none|duo|shadow|0|as|1|0|e_memphis
1985 Live Concert|35|f5e7f0150707810918726a50|Monoton|Work Sans|scanlines|corners|crisp|outline|0|as|0.94|0.02|f_wall
1985 Pastel Blazer|35|f3d9ee360f2e0e8797347d68|Monoton|Space Grotesk|scanlines|offsetbox|duo|outline|0|as|1|0.02|f_band
1986 Squiggle|35|f7e3db1f1b1aff1150e84d26|Monoton|Space Mono|scanlines|offsetbox|vivid|offset|0|as|1|0|e_wave
1986 Comet Return|35|114f3ad7e7e16cb6ec088f55|Monoton|Work Sans|dots|offsetbox|crisp|shadow|0|as|0.94|0.02|e_memphis
1987 Black Monday|35|0a220bebcdcef03853ac3380|Teko|Work Sans|scanlines|offsetbox|vivid|outline|0|as|1|0|f_wall
1987 Gallery Loft|35|f3eed71318320e4647f48f83|Syncopate|Space Mono|scanlines|thick|crisp|outline|0|as|1|0|f_band
1988 Acid House|35|274411e9f3e1dbfd2bf44a67|Syncopate|Space Grotesk|dots|thick|cool|offset|0|as|0.94|0|e_wave
1988 Power Suit|35|e19dc72924253a080d3196ac|Teko|Work Sans|dots|thick|cool|offset|0|as|0.94|0|e_memphis
1989 Wall Falls|35|08429bf4efe8ff693ee25ff5|Teko|Work Sans|grid|offsetbox|crisp|offset|0|as|0.94|0|f_wall
1989 Neon Sport|35|173447e6f1f03bffe91b66b2|Six Caps|Work Sans|none|corners|duo|outline|0|as|1|0|f_band
1981 Synth Pop|35|123e1eefccead346acce195f|Monoton|Work Sans|dots|corners|cool|shadow|0|as|0.94|0|e_wave
1983 Video Arcade|35|330c10d5e4e34554fbf59fe7|Big Shoulders Display|Space Mono|scanlines|corners|crisp|offset|0|as|1|0|e_memphis
1985 Geometric Studio|35|f7fafd080d11ec6a000b375c|Monoton|Space Mono|grid|offsetbox|cool|outline|0|as|1|0|f_wall
1987 Matte Black|35|35180cf0d4c8b8951fec33dc|Syncopate|Space Grotesk|dots|corners|crisp|shadow|0|as|0.94|0|f_band
1989 Teal Marble|35|f98ef4341b33156055640d1f|Big Shoulders Display|Work Sans|dots|offsetbox|duo|offset|0|as|1|0|e_wave
1990 Supermodel Line|36|efd7e0250e170f0f0f4e1e79|Bodoni Moda|Libre Franklin|scratches|offsetbox|duo|none|0|as|1|0.02|e_grunge
1990 Slip Dress|36|f79df11b2f1c805563e8e85c|Bodoni Moda|Inter|grain|offsetbox|faded|shadow|0|as|0.94|0|e_minimal
1991 Flannel|36|0b390ad2e6d1e03d58caf0a8|Syne|Inter|paper|none|clean|offset|0|as|0.94|0|e_gloss
1991 Web Page One|36|f7f1ea1d2730184183ec2021|Special Elite|Libre Franklin|paper|none|clean|offset|0|as|0.94|0|f_weights
1992 Didot Return|36|f8cee810361e84172e6d12b1|Special Elite|Libre Franklin|grain|thin|clean|offset|0|as|0.94|0|e_grunge
1992 Ray Noise|36|1e134ce8ecd89df400411a85|Special Elite|Libre Franklin|grain|none|mono|shadow|0|as|1|0.02|e_minimal
1993 Zine Staple|36|f6c898161114d92680ec6bef|Permanent Marker|Special Elite|scratches|thin|clean|shadow|0|as|1|0.02|e_gloss
1993 Stripped Back|36|dfe9f40f1d377f858e895131|Italiana|Inter|scratches|thin|duo|none|0|as|1|0|f_weights
1994 Britpop|36|0f5182f3ebebf87a66306810|Bodoni Moda|Inter|paper|thin|faded|shadow|0|as|1|0.02|e_grunge
1994 Coffee Shop|36|ecf5fc24180e5a482b76d5be|Bodoni Moda|Libre Franklin|none|offsetbox|faded|shadow|0|as|0.94|0|e_minimal
1995 Dial Tone|36|6d1f38f4f6f56b7cf0faa2c2|Permanent Marker|Special Elite|scratches|none|mono|offset|0|as|0.94|0.02|e_gloss
1995 Minimal Beige|36|f5f6f2110e36958764e42bee|Syne|Inter|none|thin|duo|none|0|as|0.94|0|f_weights
1996 Girl Power|36|430c48e7f3e6e0005ac1ca24|Permanent Marker|Special Elite|scratches|offsetbox|clean|shadow|0|as|1|0|e_grunge
1996 Glossy Red|36|163d18f5dfdfff20093c4831|Bodoni Moda|Special Elite|scratches|thin|clean|shadow|0|as|1|0|e_minimal
1997 Electronica|36|0d4645cef2f132fffd09884c|Syne|Libre Franklin|paper|thin|clean|shadow|0|as|1|0.02|e_gloss
1997 Frosted Lip|36|edf1eb182a0cc440ff141cc2|Permanent Marker|Special Elite|scratches|offsetbox|duo|none|0|as|0.94|0|f_weights
1998 Newsstand|36|971606f3f0efea75a0ae37e5|Permanent Marker|Libre Franklin|scratches|offsetbox|clean|none|0|as|1|0|e_grunge
1998 Cargo Pocket|36|f7f9e02f31117d8438d35c14|Permanent Marker|Special Elite|paper|thin|duo|offset|0|as|1|0.02|e_minimal
1999 Millennium Bug|36|27213dd8d5e353e766b98394|Bodoni Moda|Libre Franklin|scratches|offsetbox|faded|shadow|0|as|1|0|e_gloss
1999 Silver Puffer|36|2e0810f6e5e9b1b7cb21f266|Syne|Special Elite|scratches|none|faded|none|0|as|0.94|0.02|f_weights
1991 Grunge Violet|36|262c38f1e7d49c68c9c6cdd7|Italiana|Inter|paper|offsetbox|faded|none|0|as|0.94|0|e_grunge
1993 Waif Light|36|f1dbf32b0d2d5c897d8fa015|Syne|Special Elite|paper|offsetbox|clean|none|0|as|0.94|0|e_minimal
1995 Orange Lens|36|0a3a9df8f4ecf9842835b7e0|Syne|Libre Franklin|none|thin|mono|shadow|0|as|0.94|0|e_gloss
1997 Hologram Sticker|36|fa948716282a06686a452c21|Permanent Marker|Special Elite|paper|offsetbox|clean|none|0|as|0.94|0|f_weights
1999 Countdown|36|3d410defefedd2ac070c1aa5|Permanent Marker|Special Elite|paper|none|clean|none|0|as|1|0.02|e_grunge
2000 New Century|37|f9f3ed3122110c8dfb5529db|DM Serif Display|Manrope|none|none|crisp|none|0|as|0.94|0.02|e_numeral
2000 Blue Jelly|37|88f4c2090e0f1288b0b1f5db|Bebas Neue|DM Sans|bokeh|sidebar|vivid|strip|0|as|1|0.02|e_gloss
2001 Quiet September|37|f2d4e706110a2c3742e2eba3|Bebas Neue|DM Sans|bokeh|none|clean|strip|0|as|0.94|0|e_typeonly
2001 Low Rise|37|1d5a0df5edf0fc74abf6b1e8|Bebas Neue|Inter|dots|topband|vivid|strip|0|as|0.94|0.02|f_masthead
2002 Velour|37|f7f1d03c360fc151d12d5726|Oswald|DM Sans|bokeh|thin|clean|strip|0|as|1|0|f_giant
2002 Gadget White|37|faf9f40e142f868d9610d9a9|Fjalla One|DM Sans|dots|thin|clean|shadow|0|as|1|0.02|e_numeral
2003 Trucker Cap|37|f8eee218100cfa420beb9ea6|Oswald|Manrope|bokeh|sidebar|bright|strip|0|as|0.94|0.02|e_gloss
2003 Arctic Camo|37|1b1c21e4e4d90d5eff52b4e2|Oswald|DM Sans|dots|sidebar|bright|strip|0|as|0.94|0.02|e_typeonly
2004 Fifty Ways|37|b7f9b01f1111fd051c8e1e52|Marcellus|DM Sans|dots|none|crisp|strip|0|as|1|0.02|f_masthead
2004 Tabloid Yellow|37|f2f8d33439168c8100ee41a4|Bebas Neue|Inter|dots|topband|clean|shadow|0|as|0.94|0|f_giant
2005 Video Upload|37|f3d5d4170d0dea213f0c4967|Marcellus|Inter|dots|sidebar|bright|none|0|as|1|0|e_numeral
2005 Boho Skirt|37|98fcb6341129bd6c2a3d50ef|Oswald|DM Sans|bokeh|sidebar|clean|shadow|0|as|1|0.02|e_gloss
2006 Skinny Jean|37|2c0990eff1ea5c74e09c7b43|Oswald|Inter|dots|topband|vivid|strip|0|as|1|0.02|e_typeonly
2006 Green Issue|37|e5e2f8343816279540a68c15|Fjalla One|DM Sans|none|sidebar|vivid|shadow|0|as|1|0.02|f_masthead
2007 Touchscreen|37|1e0c4cf2f5e83452fb406545|Fjalla One|DM Sans|bokeh|thin|crisp|none|0|as|0.94|0|f_giant
2007 Gold Lame|37|2f1715dce9eaecd42ce38877|Bebas Neue|DM Sans|bokeh|thin|clean|shadow|0|as|1|0.02|e_numeral
2008 Election Poster|37|ecebe81422391c4568e49c11|Oswald|Inter|bokeh|sidebar|bright|strip|0|as|1|0.02|e_gloss
2008 Credit Crunch|37|442418e6dbd8d834837036ed|Fjalla One|Manrope|dots|sidebar|clean|shadow|0|as|1|0.02|e_typeonly
2009 Feed|37|d1f6e31023261887a1797aa9|Fjalla One|Manrope|dots|sidebar|bright|shadow|0|as|1|0|f_masthead
2009 Neon Legging|37|061f04e5f2d2b3d66b1a316d|DM Serif Display|Inter|bokeh|thin|crisp|strip|0|as|0.94|0|f_giant
2001 Frosted Gloss|37|c3f7ae2b1335d81ff7af240e|Bebas Neue|Manrope|none|sidebar|crisp|shadow|0|as|1|0.02|e_numeral
2003 Spray Tan|37|86bdfb0e0b068b5010fbbacb|Oswald|Manrope|dots|thin|vivid|none|0|as|0.94|0|e_gloss
2005 Indie Band|37|0e0b12edf1e8486b0a212fdf|Bebas Neue|Manrope|dots|sidebar|bright|none|0|as|0.94|0.02|e_typeonly
2007 Purple Carpet|37|f7eae51b1237440dfc5e200f|Fjalla One|DM Sans|dots|none|vivid|none|0|as|0.94|0.02|f_masthead
2009 Hope Poster|37|0e343bd9e1e2d25948a3d32c|Fjalla One|Manrope|dots|thin|bright|strip|0|as|0.94|0|f_giant
2010 Tablet Launch|38|f7e6d938210e1883f9377d67|Young Serif|Inter|none|arch|warm|none|0|as|1|0.02|e_quiet
2010 Flat Colour|38|034570e0dedcf564649f32f4|Gloock|DM Sans|grain|none|faded|none|0|as|0.94|0.02|e_typeonly
2011 Protest Square|38|3b0c0ffbf4f4d36674f18185|Gloock|Work Sans|paper|none|clean|none|0|as|0.94|0|f_void
2011 Washed Film|38|161571f4f4f9a6adb2b4ebde|Space Grotesk|Work Sans|paper|arch|clean|none|0|as|1|0.02|f_notes
2012 Sea Storm|38|090c38c9cbf00d6cec5b3b16|Space Grotesk|Inter|none|arch|warm|none|0|as|0.94|0.02|e_studio
2012 Kinfolk Table|38|f5dfdf091b1c927f61858ef6|Space Grotesk|Work Sans|paper|arch|faded|none|0|as|1|0|e_quiet
2013 Millennial Pink|38|0c5886f2f6f9e1939bd34ea4|Instrument Serif|Work Sans|none|arch|warm|none|0|as|1|0|e_typeonly
2013 Flat Lay|38|f0fdf41a3621029c7ad4225a|Young Serif|Work Sans|paper|arch|soft|none|0|as|1|0|f_void
2014 Selfie Stick|38|7d110dede4e4f65822de6ff5|Young Serif|Work Sans|grain|thin|faded|none|0|as|0.94|0.02|f_notes
2014 Normcore|38|f8e6ed0d2c1f6a747aefc5de|Gloock|Inter|none|arch|warm|none|0|as|0.94|0|e_studio
2015 Slow Read|38|f8f9831010387f6c53107a79|Space Grotesk|Inter|paper|arch|clean|none|0|as|0.94|0.02|e_quiet
2015 Terrazzo Return|38|fbf9f5151c30da7621903d65|Gloock|DM Sans|none|arch|soft|none|0|as|1|0|e_typeonly
2016 Year Of Shocks|38|110e0becd3d3ef6169e9dbc5|Instrument Serif|Work Sans|none|thin|soft|none|0|as|1|0.02|f_void
2016 Sage Room|38|d4d7f6142c144182485bbff3|Bricolage Grotesque|Work Sans|paper|thin|warm|none|0|as|1|0.02|f_notes
2017 Resist Type|38|0c3991eee1e6f84a872b5028|Bricolage Grotesque|DM Sans|none|none|faded|none|0|as|1|0|e_studio
2017 Fox Fur Fake|38|daf5e239112d8146187bf775|Gloock|DM Sans|none|arch|clean|none|0|as|1|0|e_quiet
2018 Gen Yellow|38|e2ef8e1e210a94810754aec8|Bricolage Grotesque|Work Sans|none|arch|faded|none|0|as|0.94|0|e_typeonly
2018 Silent Portrait|38|491125ecf8f3597486ab7614|Space Grotesk|Inter|paper|thin|faded|none|0|as|1|0.02|f_void
2019 Climate Strike|38|634c1ff7f4ef2cbf3be84fca|Instrument Serif|Work Sans|paper|none|warm|none|0|as|1|0.02|f_notes
2019 Butter Serif|38|d6d8f42e2c159d72000ce819|Young Serif|Inter|paper|arch|faded|none|0|as|0.94|0|e_studio
2011 Mustard Armchair|38|131932eaedf97d6b0cf06366|Young Serif|DM Sans|none|arch|faded|none|0|as|1|0.02|e_quiet
2013 Duotone Gig|38|162e42ecedee8a5ff30d2778|Instrument Serif|Work Sans|grain|none|soft|none|0|as|0.94|0.02|e_typeonly
2015 Plant Shelf|38|44193fdfe7e12da839806a0a|Gloock|Work Sans|grain|arch|clean|none|0|as|0.94|0.02|f_void
2017 Lilac Nail|38|f5f9e81f1735a872ff8dd97a|Instrument Serif|Work Sans|grain|arch|clean|none|0|as|0.94|0|f_notes
2019 Sand Studio|38|85f9c40c090b976448b83e3c|Instrument Serif|Work Sans|paper|arch|clean|none|0|as|0.94|0.02|e_studio
2020 Stay Home|39|dee3f11319290613f71d5b30|Syne|Manrope|waves|offsetbox|vivid|offset|0|as|1|0|e_layers
2020 Window Grid|39|040f1feef3f9e88b08f57066|Fraunces|Space Grotesk|waves|thin|vivid|offset|0|as|0.94|0.02|e_tiles
2020 Balcony Song|39|b6ed92110916db437233bae9|Unbounded|Space Grotesk|bokeh|none|soft|shadow|0|as|0.94|0.02|f_wall
2020 Sourdough Starter|39|dae6f309131ebb69141d23eb|Fraunces|Manrope|none|none|cool|outline|0|as|1|0|f_moods
2021 Reopening|39|8ef99f1014111680661f0d85|Fraunces|Manrope|none|offsetbox|crisp|outline|0|as|0.94|0.02|f_cathedral
2021 Dopamine Dress|39|fbb6ed0c2210df002f9e3d17|Fraunces|Space Grotesk|grain|thin|cool|shadow|0|as|0.94|0|e_layers
2021 Front Line|39|040e1bf0f5f91c64bde21a3b|Bricolage Grotesque|Space Grotesk|bokeh|thin|cool|outline|0|as|0.94|0|e_tiles
2022 Very Peri|39|faf0dc1b1b225250ae67c2f2|Syne|Manrope|waves|thick|soft|outline|0|as|1|0.02|f_wall
2022 Heat Record|39|3d0b11ecf4f3fe6d00255d0d|Unbounded|Space Grotesk|bokeh|offsetbox|soft|outline|0|as|1|0|f_moods
2022 Cut Out Season|39|f9e7f00b1d15c91a70bdbe91|Unbounded|Manrope|grain|thick|cool|outline|0|as|1|0|f_cathedral
2023 Chat Machine|39|26080fd4f0ea13e9c84e2d3a|Rozha One|Manrope|waves|none|cool|shadow|0|as|0.94|0.02|e_layers
2023 Pink Summer|39|610769cdf0caff028c4df256|Syne|Space Grotesk|none|thin|vivid|offset|0|as|0.94|0|e_tiles
2023 Quiet Luxury|39|e6e8ed3e291175513a1b157f|Syne|Space Grotesk|bokeh|thick|crisp|outline|0|as|1|0.02|f_wall
2024 Brat Green|39|222b3de4e8f1baff141a4e1b|Syne|Space Grotesk|bokeh|offsetbox|vivid|outline|0|as|0.94|0.02|f_moods
2024 Cherry Red|39|a2f1a2153515e61918be7616|Syne|DM Sans|grain|thick|cool|outline|0|as|1|0|f_cathedral
2024 Eclipse Path|39|4c111be7ebeae7b075c8f9ba|Bricolage Grotesque|Manrope|waves|offsetbox|cool|outline|0|as|0.94|0|e_layers
2025 Butter Yellow|39|335809e9f4ddbfac0ec9afed|Bricolage Grotesque|Manrope|grain|thin|soft|offset|0|as|1|0.02|e_tiles
2025 Mocha Year|39|f5f7cf151432b95d42a551b5|Bricolage Grotesque|Manrope|bokeh|thin|soft|shadow|0|as|0.94|0|f_wall
2026 Cloud Year|39|fbfbfa0d13197390a2700e86|Bricolage Grotesque|Manrope|bokeh|offsetbox|vivid|offset|0|as|0.94|0|f_moods
2026 Fresh Start|39|faf9fa311635029b568d1159|Syne|DM Sans|bokeh|offsetbox|soft|offset|0|as|1|0.02|f_cathedral
2021 Lavender Haze|39|33490ce2dbf59d83ff562732|Unbounded|DM Sans|waves|thick|soft|outline|0|as|0.94|0|e_layers
2022 Liquid Chrome Nail|39|1d3131efcecd529bffe28317|Syne|DM Sans|waves|none|cool|shadow|0|as|0.94|0.02|e_tiles
2023 Ballet Core|39|f2fbf622181ed96ba0c6807f|Syne|Space Grotesk|bokeh|thin|crisp|shadow|0|as|0.94|0|f_wall
2024 Aura Portrait|39|36193af5e8f7d6c3ff9fa853|Bricolage Grotesque|Space Grotesk|waves|offsetbox|soft|outline|0|as|0.94|0.02|f_moods
2025 Analog Bag|39|f2d8e118382ddf3b07dadac6|Rozha One|DM Sans|waves|offsetbox|vivid|outline|0|as|0.94|0.02|f_cathedral
Lapis Court|40|d5d3f8121030154372ba93e1|Cardo|Cardo|grain|double|soft|shadow|0|as|1|0|i_miniature
Vermilion Pavilion|40|723f07f1e9e2eb7d566589d9|Marcellus|Cardo|grain|corners|warm|shadow|0|as|1|0|i_jharokha
Monsoon Raga|40|4b2d11d8e3ec2288ae29dd1e|Marcellus|EB Garamond|grain|double|vivid|none|0|as|0.94|0|i_calendar
Gold Border|40|f9ebe6202526864b006af5f4|Rozha One|Cardo|none|corners|vivid|none|0|as|1|0.02|i_lattice
Peacock Terrace|40|3d3415e7f7f5009c77e5d4c9|Yeseva One|EB Garamond|none|arch|soft|none|0|as|1|0.02|i_miniature
Jharokha Dusk|40|a5f6881b34129b5a724e2e19|Marcellus|Crimson Pro|linen|double|warm|shadow|0|as|1|0.02|i_jharokha
Indigo Durbar|40|460d0de9eaf9636ab490c121|Cardo|Crimson Pro|paper|corners|clean|shadow|0|as|1|0|i_calendar
Saffron Margin|40|dde4f8161510ae5400186eef|Rozha One|Cardo|linen|corners|soft|none|0|as|0.94|0|i_lattice
Parrot Garden|40|e0f78a081205338f1f315b3d|Rozha One|EB Garamond|linen|double|vivid|shadow|0|as|1|0.02|i_miniature
Lotus Tank Moonlight|40|0e0c44e2e7f0aebdddf5b4b4|Marcellus|Cardo|linen|thin|vivid|none|0|as|0.94|0|i_jharokha
Kangra Spring|40|f3f7d9383f10789463d8e74c|Rozha One|Cardo|paper|arch|warm|shadow|0|as|0.94|0.02|i_calendar
Bundi Rain|40|751743f8f6f76690a354428f|Cardo|Cardo|linen|corners|vivid|shadow|0|as|1|0|i_lattice
Mewar Crimson|40|e4fae4113512af1b332cb179|Yeseva One|EB Garamond|grain|arch|clean|shadow|0|as|1|0|i_miniature
Kishangarh Profile|40|daf7d00f200ab37788cbc818|Marcellus|EB Garamond|linen|arch|clean|shadow|0|as|0.94|0|i_jharokha
Basohli Yellow|40|f3b29c1a180e645b00cd15c0|Marcellus|Cardo|linen|arch|warm|shadow|0|as|1|0.02|i_calendar
Deccan Starfield|40|0e082cd0caf15d59b47416a4|Marcellus|Crimson Pro|none|thin|warm|shadow|0|as|1|0.02|i_lattice
Malwa Panel|40|fbe988282511bb6c577f89f0|Cormorant Garamond|Crimson Pro|grain|arch|clean|shadow|0|as|1|0|i_miniature
Shekhawati Haveli|40|f8f9f916311fc97651303b46|Yeseva One|Cardo|grain|arch|vivid|shadow|0|as|1|0|i_jharokha
Falcon Portrait|40|f5f8d23424154524123b587e|Cardo|Cardo|paper|corners|clean|shadow|0|as|1|0.02|i_calendar
Cypress Border|40|10250df4f3f43e785c6a0d4c|Cardo|EB Garamond|linen|corners|vivid|shadow|0|as|0.94|0.02|i_lattice
Rosewater Court|40|b4fa88160b1dce5f83598d1a|Rozha One|Cardo|linen|corners|vivid|none|0|as|0.94|0|i_miniature
Turmeric Canopy|40|0b2130ece7d89480012a1572|Cardo|EB Garamond|paper|arch|vivid|shadow|0|as|0.94|0.02|i_jharokha
Emerald Wing|40|d7e1f4161b19054d2f62e465|Cormorant Garamond|Cardo|linen|thin|vivid|none|0|as|1|0|i_calendar
Elephant Procession|40|cff9a11f0f328877a49197f6|Cardo|EB Garamond|linen|thin|clean|shadow|0|as|0.94|0.02|i_lattice
Swing Festival|40|dbf5d4160a0ef312798a6c5d|Rozha One|Crimson Pro|linen|double|clean|shadow|0|as|0.94|0.02|i_miniature
Interval Card|41|0d3219fbf5f3ff670b1f9814|Bungee|Libre Franklin|speckle|none|warm|outline|0|as|0.94|0.02|i_matinee
House Full|41|0d4907f9eaebfa454e905423|Bungee|DM Sans|grain|topband|duo|strip|0|as|1|0|i_deco
First Day First Show|41|142622dae9e5ffd9426d0b52|Anton|Libre Franklin|halftone|topband|duo|offset|0|as|1|0.02|i_truck
Playback Singer|41|e9f7d7151c0ca7188cddd5e1|Shrikhand|Libre Franklin|speckle|letterbox|warm|strip|0|as|0.94|0.02|i_emergency
Villain Entry|41|170713e6e3e97f00fd6d74e9|Bungee|Libre Franklin|halftone|topband|vivid|strip|0|as|1|0.02|i_matinee
Silver Jubilee Run|41|151047d3d0efbcc4d208118e|Ultra|Libre Franklin|speckle|letterbox|crisp|outline|0|as|1|0|i_deco
Matinee Idol|41|e0f5e2061207b1110baa9d82|Shrikhand|DM Sans|speckle|letterbox|duo|shadow|0|as|0.94|0|i_truck
Balcony Stall|41|85fada101f28053d5e392678|Shrikhand|Karla|grain|letterbox|duo|offset|0|as|1|0.02|i_emergency
Poster Painter|41|f7d2d9100a07b63b1240284c|Shrikhand|Libre Franklin|halftone|topband|crisp|strip|0|as|1|0|i_matinee
Rain Song|41|191d1fd8e4ec0c9bf8b2c20f|Limelight|Libre Franklin|speckle|thick|warm|outline|0|as|0.94|0|i_deco
Dream Sequence|41|f5c1852c1d0d9421ffebf254|Bungee|Karla|speckle|none|vivid|strip|0|as|1|0.02|i_truck
Double Role|41|1b0b1fe2ebe80098717432f3|Anton|Libre Franklin|grain|topband|duo|shadow|0|as|0.94|0|i_emergency
Angry Young Reel|41|0a3b0bf4e2dffb0206a99610|Ultra|DM Sans|none|letterbox|warm|shadow|0|as|1|0|i_matinee
Qawwali Night|41|f69186221f1f2d26d50a5390|Anton|Libre Franklin|none|topband|warm|offset|0|as|1|0|i_deco
Studio Lot|41|f0eae8312511836926e010ed|Anton|DM Sans|speckle|thick|vivid|strip|0|as|0.94|0|i_truck
Cabaret Spotlight|41|39310cf8f6e9ff0694b153b4|Bungee|Karla|halftone|letterbox|crisp|strip|0|as|1|0.02|i_emergency
Climax Chase|41|ecaf8f14242c975700610c15|Bungee|Karla|grain|none|warm|offset|0|as|0.94|0.02|i_matinee
Lip Sync|41|f4f6f3251e20fb3a6a8376f3|Limelight|Libre Franklin|speckle|letterbox|vivid|shadow|0|as|1|0.02|i_deco
Trailer Reel|41|f9e897121007318e8217aa25|Anton|Libre Franklin|grain|thick|crisp|outline|0|as|0.94|0.02|i_truck
Talkie House|41|f7d5da3413184b2b0fdcb4bc|Limelight|DM Sans|none|letterbox|vivid|outline|0|as|0.94|0.02|i_emergency
Mythological Special|41|fbcd880f1f37806700909e75|Ultra|Libre Franklin|speckle|thick|duo|shadow|0|as|1|0|i_matinee
Hoarding Paint|41|fcfbfa2a241d087affba7545|Limelight|Libre Franklin|speckle|topband|duo|shadow|0|as|1|0|i_deco
Black Ticket|41|434a11ebefcceee79d89c0cd|Anton|Karla|halftone|letterbox|duo|outline|0|as|1|0.02|i_truck
Dialogue Book|41|ede7f82a3810404c9238d452|Alfa Slab One|Karla|none|letterbox|vivid|outline|0|as|1|0.02|i_emergency
Muhurat Shot|41|470d0fe8e6e4b255260d8914|Shrikhand|Karla|speckle|topband|crisp|offset|0|as|0.94|0|i_matinee
Safety Strike|42|f893bf1e1414b10523d61467|Staatliches|Zilla Slab|halftone|thin|faded|none|0|as|1|0.02|i_matchbox
Two Tigers|42|f1fcf912382be46600ea25ee|Alfa Slab One|Libre Franklin|halftone|thick|vivid|outline|0|as|1|0.02|i_bazaar
Lantern Emblem|42|f9a5e71707132871449bf583|Bowlby One|Zilla Slab|speckle|thick|crisp|outline|0|as|0.94|0|i_postal
Cockerel Emblem|42|e6f6e5173d14a6303d9647cb|Alfa Slab One|Work Sans|paper|thin|crisp|none|0|as|1|0|i_toran
Camel Crossing|42|9cfcbf32281da37f3dd3d12d|Oswald|Work Sans|speckle|double|faded|offset|0|as|1|0|i_matchbox
Anchor Box|42|e9e9fb0b0b0f11284a1e224c|Alfa Slab One|Libre Franklin|speckle|thick|crisp|outline|0|as|0.94|0|i_bazaar
Scooter Label|42|fab38d112f3e146888951989|Staatliches|Work Sans|speckle|thick|vivid|outline|0|as|1|0.02|i_postal
Bicycle Emblem|42|f1d8f91b0f1f184a32ebb7f9|Fjalla One|Libre Franklin|speckle|offsetbox|vivid|offset|0|as|1|0.02|i_toran
Rising Sun Strip|42|8cc7f32a170fc42a06bbf2aa|Alfa Slab One|Zilla Slab|halftone|double|crisp|outline|0|as|0.94|0|i_matchbox
Umbrella Seal|42|ebe0f01a22177e1e835d7880|Arvo|Work Sans|halftone|double|faded|outline|0|as|0.94|0|i_bazaar
Key and Lock|42|0b1e1bf4edd77b6b0541f3c7|Bowlby One|Zilla Slab|none|offsetbox|vivid|outline|0|as|0.94|0.02|i_postal
Parrot Label|42|054195edf5ee24ab40263782|Arvo|Zilla Slab|paper|thick|duo|outline|0|as|1|0.02|i_toran
Horseshoe Red|42|520c0dcaf1f1d03e3a8d41f2|Staatliches|Zilla Slab|none|double|crisp|outline|0|as|1|0.02|i_matchbox
Clock Face Label|42|d3d6f80e1232143442affae6|Arvo|Libre Franklin|speckle|thick|crisp|outline|0|as|0.94|0.02|i_bazaar
Lion Crest|42|3e4d0de4e2eec3994f296e6f|Alfa Slab One|Work Sans|none|offsetbox|faded|outline|0|as|1|0|i_postal
Aeroplane Label|42|cfcef81313394777a12dea40|Arvo|Zilla Slab|speckle|offsetbox|crisp|offset|0|as|1|0.02|i_toran
Three Stars Box|42|1c2907f8f4e7f6d5608aca0b|Arvo|Libre Franklin|speckle|thick|faded|offset|0|as|1|0.02|i_matchbox
Kettle Stamp|42|f2f7f3153219652d1f319b48|Oswald|Libre Franklin|halftone|double|crisp|offset|0|as|1|0.02|i_bazaar
Palmyra Strip|42|e1f8d525103132531f760c7e|Staatliches|Work Sans|paper|thick|crisp|offset|0|as|1|0|i_postal
Elephant Mark|42|d2d4f523192a8b65982ec4cd|Bowlby One|Zilla Slab|none|thick|duo|outline|0|as|1|0|i_toran
Lotus Stamp|42|872138f6ecf0da82afed2224|Bowlby One|Zilla Slab|halftone|thick|faded|outline|0|as|0.94|0.02|i_matchbox
Table Fan Emblem|42|fceaf60a2813008dc2823373|Arvo|Libre Franklin|paper|double|crisp|outline|0|as|0.94|0|i_bazaar
Comet Box|42|330e0bf3f7f876d1fae82512|Oswald|Zilla Slab|halftone|offsetbox|crisp|none|0|as|1|0|i_postal
Mango Label|42|f6c48f101112a062006f0b77|Alfa Slab One|Zilla Slab|none|offsetbox|vivid|outline|0|as|0.94|0|i_toran
Postcard Monkey|42|f192a338181e6453354b3050|Staatliches|Libre Franklin|halftone|double|faded|outline|0|as|0.94|0|i_matchbox
Grandmother Tale|43|f6d4e0271b1bb86355f3c257|Bowlby One|Nunito|dots|corners|bright|shadow|0|as|1|0.02|i_panels
Clever Crow|43|9997fb0b0d172b324de1640c|Young Serif|Karla|halftone|topband|clean|outline|0|as|1|0|i_pata
Talking Tortoise|43|411099dcd3ec3bd275853cbd|Righteous|Quicksand|dots|topband|vivid|outline|0|as|0.94|0|i_toran
Magic Almirah|43|f7d6f91b2b1a7e34e2335f0d|Righteous|Lora|paper|corners|bright|offset|0|as|0.94|0|i_bazaar
Flying Chariot|43|0d4536f1e7ceb38300b5d335|Bowlby One|Quicksand|halftone|thick|bright|outline|0|as|1|0|i_panels
Jungle Council|43|d8f5dc0f1f11349533d66312|Bowlby One|Quicksand|dots|none|bright|outline|0|as|0.94|0.02|i_pata
Riddle Page|43|f9f9fa0e2031ff4a0cda1271|Bungee|Quicksand|dots|thick|clean|outline|0|as|0.94|0|i_toran
Paper Boat Day|43|85f8e80a100f0b75ffbf2f56|Bungee|Karla|dots|topband|bright|outline|0|as|0.94|0.02|i_bazaar
Genie Lamp|43|4c2e0bd8e1ec059888a36a1b|Young Serif|Quicksand|paper|thick|vivid|outline|0|as|0.94|0|i_panels
Village Trickster|43|99f8c10f1813b37500f32dd7|Young Serif|Karla|paper|none|bright|offset|0|as|1|0|i_pata
Monkey Bridge|43|fbeff03e1215c17a5087a50b|Caveat|Nunito|halftone|none|warm|shadow|0|as|0.94|0|i_toran
Golden Swan|43|edefe12a2416957d053b0dec|Lobster|Nunito|dots|topband|warm|none|0|as|1|0|i_bazaar
Jackal and Drum|43|fa8dd1100d0d9b3431e0b185|Young Serif|Lora|none|corners|clean|offset|0|as|0.94|0|i_panels
Crocodile Friend|43|20172aeae6ee6ba487076c6b|Caveat|Karla|dots|none|vivid|offset|0|as|0.94|0|i_pata
Summer Holiday Number|43|564605e7e8eefb9e8cd0d40c|Righteous|Nunito|paper|corners|vivid|offset|0|as|1|0.02|i_toran
Pencil Box|43|d9f8a42a2e2496860d384f22|Caveat|Karla|dots|topband|clean|offset|0|as|1|0.02|i_bazaar
Kite Season|43|f9ddf40d3213ff0655f8a1eb|Bowlby One|Lora|none|thick|clean|outline|0|as|1|0.02|i_panels
Tiger Tail|43|092313d5efdfb05400f69ba2|Bungee|Lora|halftone|topband|bright|none|0|as|0.94|0|i_pata
Blue Elephant|43|fcf6e81217245663fbcde4d3|Bowlby One|Nunito|none|corners|clean|outline|0|as|1|0|i_toran
Tamarind Tree|43|aff6ae143414687e1479283d|Righteous|Nunito|halftone|none|vivid|outline|0|as|1|0|i_bazaar
King and Minister|43|fce38e240b177d1d558bac9e|Young Serif|Lora|dots|thick|bright|outline|0|as|0.94|0.02|i_panels
Sweet Shop Caper|43|490b35d8e2dbfb6e896233e1|Righteous|Karla|dots|thick|vivid|outline|0|as|0.94|0.02|i_pata
Night of Stories|43|524e0cf1f2fa98abffac1a5d|Righteous|Nunito|halftone|topband|vivid|outline|0|as|1|0.02|i_toran
Comic Shelf|43|360b1df5e4e6ea4a646eed1c|Bungee|Quicksand|halftone|topband|bright|outline|0|as|1|0|i_bazaar
Lending Library|43|e0faf429171b21527abcf5e7|Bungee|Quicksand|paper|topband|clean|outline|0|as|0.94|0|i_panels
Indigo Vat|44|e2eaf913243d10396215f11d|Prata|Manrope|speckle|sidebar|faded|none|0|as|1|0|i_blockprint
Madder Root|44|f6d1d124151589403f419995|Fraunces|Tenor Sans|speckle|double|faded|none|0|as|1|0|i_kolam
Sanganeri Sprig|44|ebfae81d3417c378917c58dc|Gloock|Source Serif 4|speckle|double|soft|none|0|as|0.94|0.02|i_toran
Bagru Earth|44|f4e9e625292a945123e7715e|Gloock|Manrope|speckle|sidebar|clean|none|0|as|0.94|0|i_lattice
Ajrakh Star|44|fbac900e08095f1522d48d6b|Gloock|Source Serif 4|paper|none|warm|none|0|as|1|0.02|i_blockprint
Bandhani Dot|44|f79287101e20a11b4f1e5025|Prata|Manrope|paper|thin|warm|none|0|as|0.94|0.02|i_kolam
Kalamkari Vine|44|f1dad9152e2f82623d99f090|Prata|Source Serif 4|paper|thin|clean|none|0|as|0.94|0|i_toran
Khadi White|44|f6f8db15132d9d815e9a0f70|DM Serif Display|Source Serif 4|grain|none|warm|none|0|as|1|0|i_lattice
Jaipur Paisley|44|f8e1f22f1127ef3c63782465|Gloock|Manrope|paper|sidebar|warm|none|0|as|0.94|0|i_blockprint
Pomegranate Butti|44|f5e5f3270e24931f3fd335e7|Instrument Serif|Manrope|linen|sidebar|soft|none|0|as|1|0.02|i_kolam
Ikat Blur|44|8c2604f2e6e250a3cdee82ee|Prata|Tenor Sans|speckle|none|faded|none|0|as|1|0.02|i_toran
Chikan Shadow|44|fbfcfb1334165e94822e6ba0|Fraunces|Manrope|speckle|none|clean|none|0|as|1|0.02|i_lattice
Kantha Running Stitch|44|fdf7f90f392ba84f469d5d63|Prata|Source Serif 4|paper|none|faded|none|0|as|1|0|i_blockprint
Mirror Work|44|1a1f1af1e4e1e99374aa0fee|Gloock|Manrope|linen|sidebar|soft|none|0|as|1|0|i_kolam
Brocade Gold|44|543b0de2e9f7bca600e2d189|Fraunces|Manrope|speckle|sidebar|warm|none|0|as|1|0|i_toran
Temple Border Weave|44|15290fd7edd0dd0f3ff117f0|Fraunces|Source Serif 4|linen|none|warm|none|0|as|1|0.02|i_lattice
Wooden Block|44|fcaeab050f0f5c4338e471d8|Prata|Lora|linen|sidebar|clean|none|0|as|1|0|i_blockprint
Dye House Yard|44|94f2db230c12246ea6546d4d|Fraunces|Source Serif 4|speckle|double|soft|none|0|as|1|0.02|i_kolam
Resist Print|44|300d14e4e6e94f6abf24a4d1|Fraunces|Source Serif 4|speckle|sidebar|warm|none|0|as|0.94|0.02|i_toran
Marigold Yardage|44|f4f4f2131a3ddc6c0b9af021|Instrument Serif|Manrope|paper|double|warm|none|0|as|0.94|0.02|i_lattice
Mul Cotton|44|d8f9df1f2f2d58968a81b682|Fraunces|Manrope|speckle|double|faded|none|0|as|0.94|0.02|i_blockprint
Phulkari Field|44|0a2808e6eee6f198ac727d35|Prata|Source Serif 4|linen|sidebar|clean|none|0|as|0.94|0|i_kolam
Zari Edge|44|d5f49b1c0e3676531f825c56|Instrument Serif|Manrope|linen|double|warm|none|0|as|0.94|0|i_toran
Washline Blue|44|eae8f8373a164979dfea7712|Instrument Serif|Tenor Sans|speckle|double|faded|none|0|as|0.94|0|i_lattice
Tailor Chalk Mark|44|0d113df5f3e856688ae87946|Fraunces|Source Serif 4|speckle|sidebar|soft|none|0|as|1|0|i_blockprint
Kalighat Cat|45|d2d0f71717093f6ec18186cb|Permanent Marker|Karla|paper|thick|clean|shadow|0|as|0.94|0.02|i_pata
Madhubani Fish|45|dfeef8102a3bf73542b3749f|Yeseva One|Karla|speckle|none|warm|outline|0|as|1|0|i_kolam
Warli Dance|45|141310f7f5f0995636387df0|Rozha One|Karla|paper|thick|faded|none|0|as|1|0.02|i_calendar
Pattachitra Chariot|45|45360de1e6f5fc2d4c0c597a|Rozha One|Karla|concrete|none|warm|outline|0|as|0.94|0.02|i_blockprint
Gond Deer|45|7a2a34f2f8f807a4ae5b9ccf|Yeseva One|Crimson Pro|concrete|thick|clean|outline|0|as|0.94|0|i_pata
Phad Scroll|45|6a4809f9f7f2e48a74a5f0d5|Yeseva One|Karla|concrete|double|faded|none|0|as|0.94|0|i_kolam
Cheriyal Frieze|45|f8d7e522141a8f00136eb3f1|Permanent Marker|Crimson Pro|grain|none|vivid|none|0|as|1|0|i_calendar
Pithora Horse|45|105098fbf6f0fe8031c6b825|Permanent Marker|Crimson Pro|speckle|double|faded|outline|0|as|0.94|0.02|i_blockprint
Mud Wall Art|45|91eeba0d351f7b45321a27cc|Yeseva One|Crimson Pro|grain|double|warm|outline|0|as|0.94|0|i_pata
Rice Paste White|45|0a1533f8f7f7e8dcccea4be4|Yeseva One|Karla|paper|double|clean|outline|0|as|0.94|0|i_kolam
Bamboo Brush|45|ddd7f22a2f193f4623362c49|Yeseva One|Crimson Pro|paper|offsetbox|warm|outline|0|as|0.94|0.02|i_calendar
Lampblack Line|45|095a05f1fbf09a9a9a992fe0|Permanent Marker|Crimson Pro|concrete|offsetbox|warm|outline|0|as|0.94|0|i_blockprint
Harvest Circle|45|163241f8f1eeecb17e095e18|Rozha One|Zilla Slab|paper|none|warm|outline|0|as|0.94|0.02|i_pata
Sohrai Cattle|45|f7eed5101a34912c10d9e399|Young Serif|Crimson Pro|concrete|offsetbox|warm|outline|0|as|0.94|0|i_kolam
Mandana Floor|45|800613eae6e6ce746874f021|Young Serif|Karla|speckle|thick|clean|outline|0|as|1|0.02|i_calendar
Tree of Life Panel|45|400c8fdcf0e7428e73f2b7c8|Young Serif|Karla|concrete|none|faded|shadow|0|as|1|0|i_blockprint
Snake Shrine|45|0b4519f3f5f4649687e4f8ba|Rozha One|Zilla Slab|grain|double|clean|outline|0|as|0.94|0|i_pata
Sun and Moon Wall|45|175071efedebfdcd008493b6|Permanent Marker|Zilla Slab|concrete|offsetbox|warm|outline|0|as|1|0|i_kolam
Tiger Dance|45|f0f3e817190fab820bea5f7b|Permanent Marker|Zilla Slab|concrete|offsetbox|warm|shadow|0|as|1|0|i_calendar
Village Fair Scroll|45|2a080bf0dddfb35908ed79df|Yeseva One|Zilla Slab|concrete|offsetbox|vivid|none|0|as|1|0.02|i_blockprint
Clay Horse|45|d5f0f63d1910e14d1e4c7e80|Rozha One|Crimson Pro|speckle|double|warm|none|0|as|0.94|0.02|i_pata
Leaf Cup Green|45|effbef0e310d5d9e512b402f|Permanent Marker|Zilla Slab|speckle|offsetbox|vivid|outline|0|as|0.94|0|i_kolam
Ochre Courtyard|45|fbca860e1e349863296eee57|Permanent Marker|Karla|grain|offsetbox|clean|outline|0|as|0.94|0.02|i_calendar
Storyteller Cloth|45|fcca8c0a0d1176121ce895cd|Young Serif|Karla|concrete|thick|faded|shadow|0|as|1|0.02|i_blockprint
Toy Cart|45|0b104bd3d4e51a99c6585c93|Yeseva One|Karla|grain|offsetbox|clean|outline|0|as|0.94|0.02|i_pata
Bombay Modern|46|f2f3f2123519c56732b374e5|Space Grotesk|Inter|grid|none|cool|none|0|as|1|0.02|i_lattice
Chandigarh Grid|46|e2e8f6312610a470197a0877|Unica One|IBM Plex Serif|grain|sidebar|crisp|none|0|as|0.94|0.02|i_weekly
Concrete Jaali|46|f0efed1e303177858658ed10|Unica One|Work Sans|concrete|sidebar|clean|none|0|as|1|0.02|i_deco
Progressive Studio|46|fbf5fb123212871583f3b01c|Libre Baskerville|Inter|concrete|none|crisp|none|0|as|1|0|i_miniature
Handloom Modernist|46|e8e1e60d3119233a25af6b12|Unica One|IBM Plex Serif|none|corners|clean|none|0|as|0.94|0.02|i_lattice
Museum Night Catalogue|46|111a45ccd1eb988e280c6870|Unica One|IBM Plex Serif|grain|thin|clean|none|0|as|0.94|0.02|i_weekly
Stepwell Study|46|e4f1ea10070ca18051cbe5e5|Unica One|IBM Plex Serif|grid|sidebar|crisp|none|0|as|0.94|0|i_deco
Cave Mural Review|46|173820e9e7e6c0613c1c1895|Syne|IBM Plex Serif|grid|sidebar|mono|none|0|as|0.94|0.02|i_miniature
Bronze Gallery|46|2e090fd9f3ef995b2e2316f1|Bricolage Grotesque|Inter|none|none|clean|none|0|as|0.94|0|i_lattice
Monsoon Architecture|46|f4f4f638310f377ece1f254e|Space Grotesk|Work Sans|grid|sidebar|mono|none|0|as|1|0.02|i_weekly
Design Institute Yellow|46|fae58b171a2b94770ed3c516|Syne|Work Sans|concrete|corners|mono|none|0|as|0.94|0.02|i_deco
Poet’s House Wash|46|f4dcef300d29607d90e28b9d|Space Grotesk|IBM Plex Serif|grid|sidebar|crisp|none|0|as|1|0|i_miniature
Santiniketan Ochre|46|f3f7da2c3011b37e003bd84a|Space Grotesk|Inter|concrete|sidebar|cool|none|0|as|1|0.02|i_lattice
Sculpture Court|46|0e0c44c9c8f16065691d686e|Julius Sans One|Inter|none|corners|crisp|none|0|as|1|0|i_weekly
Raga Notation|46|f2dbf80c06185a3e859fcb77|Libre Baskerville|Work Sans|concrete|sidebar|mono|none|0|as|1|0|i_deco
Heritage Survey|46|f5f6ef100e35603f28399cb4|Bricolage Grotesque|Inter|grain|none|mono|none|0|as|1|0|i_miniature
Port City Arts|46|f7f9fd1c1b19014040b469e7|Unica One|Work Sans|concrete|sidebar|cool|none|0|as|0.94|0|i_lattice
Gallery Opening Night|46|08280cfaf4f2ff7b557ae7cb|Libre Baskerville|IBM Plex Serif|concrete|sidebar|crisp|none|0|as|1|0|i_weekly
Craft Revival|46|e5fae71c081ada666cefb0d6|Libre Baskerville|Work Sans|grid|sidebar|mono|none|0|as|1|0.02|i_deco
Recital Programme|46|1e0f20e9ede98d4d7572f28e|Syne|IBM Plex Serif|grain|sidebar|clean|none|0|as|1|0.02|i_miniature
Book Art Folio|46|8f0480f9ecf85faabcdd8b77|Bricolage Grotesque|IBM Plex Serif|concrete|sidebar|crisp|none|0|as|0.94|0|i_lattice
Planner’s Sketch|46|fcf9ef2021261331a896a224|Unica One|IBM Plex Serif|grain|corners|cool|none|0|as|1|0.02|i_weekly
Tropical Veranda|46|1f4a77e0ece648b27d889821|Space Grotesk|IBM Plex Serif|concrete|sidebar|mono|none|0|as|0.94|0|i_deco
Stone Relief|46|191715ccd9efafa473083278|Bricolage Grotesque|Work Sans|grain|corners|cool|none|0|as|1|0|i_miniature
Quarterly Folio|46|fae2ed331b15cf4f10cbdd0e|Libre Baskerville|Work Sans|concrete|none|mono|none|0|as|0.94|0|i_lattice
Sunday Supplement|47|e2f5e01b3218db40681fc32c|Bebas Neue|Merriweather|halftone|topband|faded|strip|0|as|0.94|0.02|i_weekly
Reading Room Weekly|47|f8f8fd15173a0b193c1d1fc8|Abril Fatface|Merriweather|halftone|thick|faded|strip|0|as|0.94|0.02|i_emergency
Railway Stall Copy|47|8dccf01f1a18d5000f9c500c|Bebas Neue|Source Serif 4|grain|thick|mono|strip|0|as|1|0.02|i_chalkstall
Morning Edition Review|47|eae8df18150c12329574ee9a|Archivo Black|Merriweather|paper|topband|clean|strip|0|as|1|0.02|i_postal
Election Special|47|f6f6f3171635ed630359c0f0|Libre Baskerville|Source Serif 4|paper|none|crisp|strip|0|as|1|0.02|i_weekly
Cartoon Corner|47|122497d9dceefad83a66a273|Oswald|Source Serif 4|halftone|topband|crisp|none|0|as|1|0.02|i_emergency
Cover Story Red|47|89aff416120b6e08233eeaa5|Abril Fatface|Merriweather|paper|thin|crisp|strip|0|as|0.94|0.02|i_chalkstall
Photo Essay Pages|47|103b40ece8e87e7e7e34576e|Libre Baskerville|Source Serif 4|none|topband|clean|strip|0|as|1|0|i_postal
Letters Page|47|d4d9f61929145c80552754ea|Libre Baskerville|Merriweather|halftone|topband|crisp|strip|0|as|0.94|0|i_weekly
Summer Double Number|47|efdede3a2710ab6f00ebec1e|Bebas Neue|Source Serif 4|halftone|topband|mono|strip|0|as|1|0.02|i_emergency
Lamp Festival Annual|47|071d97d4d8ede9970fee8d8e|Teko|Libre Franklin|grain|none|mono|strip|0|as|1|0.02|i_chalkstall
Short Fiction Number|47|f7d4f51e18208c55a7143ee8|Oswald|Source Serif 4|grain|thin|mono|none|0|as|1|0.02|i_postal
Crossword Column|47|dce1f914192c182c35a92e17|Teko|Merriweather|halftone|topband|faded|strip|0|as|0.94|0|i_weekly
Verandah Reading|47|613d07efe2ce46af636985f6|Oswald|Source Serif 4|halftone|none|clean|strip|0|as|0.94|0.02|i_emergency
Barber Shop Copy|47|044964d9dfe100cbec917f0e|Archivo Black|Merriweather|paper|none|faded|strip|0|as|0.94|0.02|i_chalkstall
Reporter’s Notebook|47|d6f7e41832238a4b33f490c1|Abril Fatface|Merriweather|grain|topband|clean|strip|0|as|0.94|0|i_postal
Night Press|47|0c4c8bf4e4e5e27e7ce99625|Libre Baskerville|Libre Franklin|none|thin|crisp|strip|0|as|1|0|i_weekly
District Dispatch|47|060594f0f0d43481b4cf968f|Libre Baskerville|Merriweather|none|none|crisp|strip|0|as|0.94|0.02|i_emergency
Hot Type|47|0f2940e0e9f1f927070f3f5b|Oswald|Source Serif 4|paper|thin|crisp|strip|0|as|0.94|0|i_chalkstall
Gutter Margin|47|d6f4f7121919646c73d036e1|Teko|Libre Franklin|halftone|thick|mono|strip|0|as|1|0|i_postal
Inside Spread|47|0f463df5f8f71195e3463e86|Teko|Source Serif 4|paper|thin|crisp|strip|0|as|0.94|0|i_weekly
Back Page Humour|47|f98190200a0d085c4fb9d6b4|Teko|Libre Franklin|grain|topband|faded|strip|0|as|0.94|0.02|i_emergency
Serialised Novel|47|460b2fd9e2ddab616b4a2040|Archivo Black|Libre Franklin|halftone|topband|crisp|none|0|as|1|0.02|i_chalkstall
Literary Special|47|1a410de7e1ea9b7cbbe53024|Libre Baskerville|Source Serif 4|paper|none|faded|strip|0|as|1|0.02|i_postal
Rainy Week Reading|47|98f4e91e18193b79ebd9c56d|Teko|Source Serif 4|paper|none|mono|strip|0|as|1|0|i_weekly
Tendril Spring|48|def8db220c24458f3c155461|Yeseva One|Cardo|paper|double|warm|shadow|0|as|0.94|0|w_nouveau
Munich May|48|faa785131a1d42627d5fb869|Gloock|Cardo|none|arch|soft|shadow|0|as|0.94|0.02|w_rice
Isar Lily|48|f8d9e30d0a0bc94c77170984|Gloock|EB Garamond|linen|arch|faded|none|0|as|1|0|w_riviera
Schwabing Night|48|233a10f6f8f3917cc1dadd2c|Cardo|Cardo|paper|arch|warm|none|0|as|0.94|0.02|w_nouveau
Woodcut Satire|48|8c0d22dceae8ef711b30dc2d|Cardo|EB Garamond|linen|arch|faded|shadow|0|as|1|0.02|w_rice
Broadsheet Elf|48|140f49dbf1de277431dfb7de|Yeseva One|EB Garamond|linen|thin|soft|shadow|0|as|0.94|0|w_riviera
Black Forest Tale|48|baf6b7153e1220533d2f5d5f|Cardo|Cardo|paper|arch|faded|none|0|as|1|0.02|w_nouveau
Fraktur Revival|48|f7e9f01d1515510106ea7b22|Yeseva One|EB Garamond|linen|double|warm|shadow|0|as|0.94|0.02|w_rice
Cologne Glass|48|114048e0eff5268ada24f387|UnifrakturMaguntia|Cardo|paper|double|soft|shadow|0|as|0.94|0|w_riviera
Atelier Garland|48|f7f5d32c25208c62537b111a|Yeseva One|Cardo|linen|arch|soft|shadow|0|as|1|0.02|w_nouveau
Secession Gold|49|102137d3ddeaa27504d8e1ca|Italiana|Tenor Sans|none|corners|clean|none|0|as|1|0|w_chevron
Vienna Square|49|f1f3f11133101c1c1c2e4251|Italiana|Tenor Sans|none|double|soft|none|0|as|1|0|w_mosaic
Sacred Spring Page|49|f4f8d126291674893a311364|Marcellus|EB Garamond|grain|corners|clean|none|0|as|1|0.02|w_nouveau
Ringstrasse Evening|49|190d0fdbdde04a5fac7d0f5b|Julius Sans One|Tenor Sans|grain|corners|clean|none|0|as|0.94|0|w_chevron
Coffee House Folio|49|d3f9dc0f37194b3a2650191d|Julius Sans One|EB Garamond|linen|corners|clean|none|0|as|1|0|w_mosaic
Mosaic Portrait|49|7d1c1af9ecebdbbc44c9b4f0|Marcellus|Tenor Sans|none|corners|soft|none|0|as|0.94|0.02|w_nouveau
Linden Waltz|49|e0f5dd3112365e8c719e659e|Poiret One|EB Garamond|linen|double|clean|none|0|as|1|0|w_chevron
Danube Ornament|49|16557feaf5f923aed83b4a58|Italiana|EB Garamond|linen|corners|soft|none|0|as|0.94|0|w_mosaic
Laurel Dome|49|e5ecdb27222f6b6809bf7175|Italiana|Tenor Sans|none|corners|mono|none|0|as|0.94|0|w_nouveau
Workshop Checker|49|f8d8e9240d0ae63c146bedd2|Marcellus|Tenor Sans|grain|double|clean|none|0|as|1|0.02|w_chevron
Amsterdam Brick|50|8df8fc38121194513de799f6|Big Shoulders Display|Work Sans|none|offsetbox|duo|offset|0|as|1|0|w_strips
Turning Leaf Type|50|fefdf8090a10b2642ce39f20|Unica One|Inter|grain|offsetbox|duo|none|0|as|1|0|w_gridsystem
Canal House Type|50|f5e7d631261a2e4d5a523518|Unica One|Inter|paper|sidebar|crisp|offset|0|as|1|0.02|w_primary
Tulip Auction|50|fdbff00c3114b525474a425e|Syne|Work Sans|grain|sidebar|warm|offset|0|as|1|0.02|w_strips
Delft Tile Blue|50|f6f0d72625221c61c59471e4|Big Shoulders Display|Inter|grain|offsetbox|warm|none|0|as|0.94|0|w_gridsystem
Harbour Expressionist|50|4b2c11f1e2d59d66be265e72|Staatliches|Inter|none|thick|duo|offset|0|as|1|0|w_primary
Lead Rule|50|231609f5f6f8636b73270a91|Big Shoulders Display|Inter|grain|thick|warm|offset|0|as|0.94|0.02|w_strips
Windmill Folio|50|f8d187202329476e4fb7f5e7|Syne|Work Sans|grain|sidebar|warm|offset|0|as|0.94|0|w_gridsystem
Orange Quarter|50|fcf6f2301c0df84a00613e05|Staatliches|Work Sans|paper|offsetbox|crisp|offset|0|as|1|0.02|w_primary
Raffia Binding|50|f7f2e10b0d139a892c10f10e|Syne|Inter|grain|thick|duo|offset|0|as|1|0|w_strips
Red Signal Wedge|51|f1dce10e2d26a30013a5f55f|Anton|Work Sans|paper|topband|crisp|none|0|as|1|0|w_wedge
Photomontage Hall|51|390d2bd9efe0db1214b7e47f|Staatliches|Libre Franklin|none|none|crisp|strip|0|as|1|0|w_primary
Diagonal Workers|51|0849a0e4ebf5e97c8aafee66|Archivo Black|Libre Franklin|halftone|topband|mono|none|0|as|1|0.02|w_concrete
Tower Proposal|51|f3de8d111a3e471f0d8e23cd|Oswald|Libre Franklin|paper|thick|mono|strip|0|as|1|0|w_wedge
Black Square Issue|51|f6acd01e0c15ce0707ecabe9|Archivo Black|Libre Franklin|paper|topband|duo|strip|0|as|1|0|w_primary
Agit Train|51|e9f4fa1f23269d3f0159a654|Archivo Black|Libre Franklin|none|topband|duo|strip|0|as|1|0|w_concrete
Factory Whistle|51|f4f8e5141026b087007d250d|Oswald|Libre Franklin|halftone|thick|crisp|none|0|as|1|0.02|w_wedge
Winter Palace Grey|51|e3e5f91418385d728b5b68cd|Anton|Libre Franklin|paper|none|duo|strip|0|as|1|0.02|w_primary
Cosmos Poster|51|1b2022cee7f2ff5f5e4395d8|Oswald|Libre Franklin|none|topband|duo|strip|0|as|1|0.02|w_concrete
Bold Slogan|51|0e163bd6daeefdec283f3ff3|Oswald|Work Sans|halftone|topband|duo|strip|0|as|0.94|0|w_wedge
Shinjuku Column|52|0f2a4ceaeef3f50f5a461e4b|Syne|Tenor Sans|paper|sidebar|cool|none|0|as|0.94|0.02|w_columns
Indigo Noren|52|eadee2171b251f3eb04b2849|DM Serif Display|Tenor Sans|dots|sidebar|soft|none|0|as|0.94|0|w_rice
Kimono Ledger|52|d9f3d33113388738589c4410|Major Mono Display|Tenor Sans|none|sidebar|clean|none|0|as|1|0.02|w_northern
Cherry Press|52|e6fbf2130e0fcf668fea28b4|DM Serif Display|Tenor Sans|none|sidebar|cool|none|0|as|1|0|w_columns
Tatami Calm|52|dfd9f5303a12777e46a628ab|DM Serif Display|Manrope|paper|sidebar|soft|none|0|as|1|0.02|w_rice
Sumi Ink|52|ee98972620200f0f0f804c23|Major Mono Display|Manrope|dots|sidebar|cool|none|0|as|1|0|w_northern
Platform Zine|52|f98688281414015a436298ee|Major Mono Display|Manrope|grain|sidebar|cool|none|0|as|1|0.02|w_columns
Paper Crane Folio|52|f1f4f63c2511cb6e4c82d6f3|Major Mono Display|Manrope|grain|none|bright|none|0|as|0.94|0.02|w_rice
Harajuku Pop|52|f9b8e7143b1fcf15958724eb|DM Serif Display|Manrope|none|thin|bright|none|0|as|0.94|0.02|w_northern
Washi Morning|52|f7d0e6133d25a136334e850d|Major Mono Display|Tenor Sans|none|sidebar|bright|none|0|as|0.94|0.02|w_columns
Basel Module|53|f3f0eb132339ff110d6b6a0a|Inter|Inter|grid|thin|clean|none|0|as|0.94|0.02|w_gridsystem
Zurich Column|53|cecff81d1c132e60f5db6133|Inter|Inter|grid|sidebar|clean|none|0|as|1|0.02|w_concrete
Signal Red Grid|53|87256cf9f5f5f0858ded55d5|Inter|Inter|none|sidebar|crisp|none|0|as|0.94|0|w_primary
Alpine Sans|53|ebedf93832102e90a73a29dc|Archivo Black|Inter|grid|sidebar|clean|none|0|as|1|0.02|w_gridsystem
Timetable Order|53|f9f8f710162e9d8b0033754e|Archivo Black|Work Sans|grid|sidebar|mono|none|0|as|1|0|w_concrete
Museum Poster Rule|53|f491c01a2721161616adeb1f|Archivo Black|Work Sans|grid|none|mono|none|0|as|0.94|0.02|w_primary
Ragged Right|53|52290ef3e2d7ff481a9b9750|Inter|Inter|grid|sidebar|crisp|none|0|as|1|0.02|w_gridsystem
Concrete Art Sheet|53|f4fbf935131f019e3c8673c4|Space Grotesk|Inter|none|none|crisp|none|0|as|1|0.02|w_concrete
Helvetic Morning|53|d4d0f721202b6375949ca429|Space Grotesk|Inter|grid|none|crisp|none|0|as|0.94|0.02|w_primary
Proof Sheet Precision|53|efc090150d0500397f1112cd|Inter|Work Sans|grid|none|mono|none|0|as|1|0|w_gridsystem
Warsaw Cut Paper|54|f7deed37141be24d71619b0a|Fascinate Inline|Crimson Pro|speckle|none|duo|shadow|0|as|1|0|w_posterschool
Circus Clown Bill|54|f59c921d1a169545009ca1f2|Fascinate Inline|Crimson Pro|speckle|none|duo|shadow|0|as|0.94|0.02|w_poster67
Cracow Cellar|54|14200be9dbf59c2de0a6e17f|Fascinate Inline|Crimson Pro|speckle|thick|duo|none|0|as|0.94|0|w_wedge
Vistula Dream|54|820735e3e8f05d8bff9256f6|Shrikhand|Karla|grain|thick|duo|shadow|0|as|0.94|0.02|w_posterschool
Painted Hand|54|e3f5e11f0e0ef90529f1c726|Shrikhand|Karla|speckle|offsetbox|warm|shadow|0|as|0.94|0.02|w_poster67
Lodz Theatre Bill|54|3b134af0f3f338a187d533a2|Permanent Marker|Crimson Pro|paper|offsetbox|vivid|shadow|0|as|0.94|0.02|w_wedge
Surreal Eye|54|0e3a2cebd5dcc7830812c6d6|Amatic SC|Crimson Pro|paper|thick|vivid|shadow|0|as|1|0.02|w_posterschool
Amber Coast Bill|54|f7ede5102538886300f88ad9|Shrikhand|Crimson Pro|speckle|thick|duo|none|0|as|1|0|w_poster67
Ragged Brush|54|edabf7152c260e7862f3622e|Permanent Marker|Crimson Pro|grain|none|warm|shadow|0|as|1|0.02|w_wedge
Project Yellow|54|134193eae5d8ce8f092f5b44|Amatic SC|Crimson Pro|speckle|none|vivid|none|0|as|1|0|w_posterschool
Milan Studio|55|faf1e70f0b078b2d12e5c6ea|Julius Sans One|Inter|linen|thin|clean|none|0|as|0.94|0.02|w_northern
Ponte Arches|55|f4deeb10181e3f67a4c3739d|Italiana|Lora|grain|thin|soft|none|0|as|1|0.02|w_mosaic
Typewriter Showroom|55|eefced3a0f3cc3394fae9e7f|Instrument Serif|Lora|linen|corners|soft|none|0|as|1|0.02|w_gridsystem
Venetian Column|55|9af4c2232a2676264a31d389|Bodoni Moda|Inter|grain|corners|soft|none|0|as|1|0.02|w_northern
Aperitivo Hour|55|1b3738f5e2e1f89679731d3a|Bodoni Moda|Inter|linen|corners|clean|none|0|as|0.94|0.02|w_mosaic
Florentine Marble Paper|55|d6f8de18351f3e5d5cdc7cad|Bodoni Moda|Tenor Sans|grain|corners|clean|none|0|as|0.94|0.02|w_gridsystem
Rationalist Facade|55|dde5f7171c27907c51686e32|Julius Sans One|Lora|linen|corners|clean|none|0|as|1|0|w_northern
Amalfi Terrace|55|f0f4f708131d0b8f9f18215d|Julius Sans One|Tenor Sans|grain|none|warm|none|0|as|1|0|w_mosaic
Turin Workshop|55|05586cedf4d699a47682431a|Instrument Serif|Lora|grain|corners|clean|none|0|as|1|0|w_gridsystem
Travertine Shade|55|521c0ff0eeec9b7b61db93a1|Italiana|Lora|grain|thin|warm|none|0|as|0.94|0.02|w_northern
Left Bank Kiosk|56|f0e5d60c121c14235217991d|Lobster|EB Garamond|paper|none|warm|shadow|0|as|0.94|0|w_riviera
Montmartre Litho|56|510c18f6eff0c170704aeded|Cormorant Garamond|Lora|linen|none|soft|shadow|0|as|1|0|w_nouveau
Salon Fashion Plate|56|f1ddee123b188f5f736e4a45|Lobster|EB Garamond|linen|double|warm|shadow|0|as|0.94|0|w_posterschool
Terrace Folio|56|f2f6d021180ca76b317bb977|Cormorant Garamond|Lora|paper|none|faded|shadow|0|as|1|0.02|w_riviera
Marseille Soap|56|85f8881b21106a82567df5e6|Lobster|EB Garamond|none|thin|warm|none|0|as|1|0|w_nouveau
Provence Lavender Letter|56|f7f6f82719369876bd2bc22d|Limelight|EB Garamond|linen|double|faded|shadow|0|as|1|0.02|w_posterschool
Absinthe Poster|56|342509d5dbe65b8823dc8111|Prata|EB Garamond|paper|double|faded|shadow|0|as|1|0|w_riviera
Boulevard Illustrated|56|e7f3e71c331be8494f4e7d84|Cormorant Garamond|EB Garamond|none|none|warm|shadow|0|as|1|0.02|w_nouveau
Croquis Studio|56|f7f9f9111f2d3b4958276a86|Cormorant Garamond|Lora|linen|thin|faded|none|0|as|1|0.02|w_posterschool
Rive Noir|56|1d382cdcede6d387a432f235|Cormorant Garamond|EB Garamond|paper|none|warm|none|0|as|1|0|w_riviera
London Club Flyer|57|1b0d50f6f8ed94bd1069e1b6|Anton|Space Mono|grain|offsetbox|mono|strip|0|as|1|0.02|w_serial
Camden Market Cut|57|6c0b0fdbecebf9005ad6c116|Bebas Neue|Space Mono|halftone|topband|vivid|none|0|as|0.94|0|w_township
Manchester Rain Zine|57|1b1205eef1f455657fd8dcbe|Bebas Neue|Special Elite|halftone|topband|duo|offset|0|as|0.94|0.02|w_concrete
Condensed Youth|57|f9fbf9112e0fb50819274b21|Rubik Mono One|Special Elite|scanlines|thick|duo|offset|0|as|1|0|w_serial
Pirate Radio|57|13263ce8eaecfd9d46d3eb18|Bebas Neue|Special Elite|scanlines|offsetbox|mono|none|0|as|1|0|w_township
Fanzine Photocopy|57|f3d9e90b2a16242424b2d2fa|Anton|Space Mono|halftone|topband|crisp|none|0|as|1|0.02|w_concrete
Soho Midnight|57|172c3be8e3df9b63dbf0cf27|Six Caps|Special Elite|scanlines|thick|mono|offset|0|as|1|0|w_serial
Pier Print|57|891b06dff3f70dbdab303c59|Bebas Neue|Work Sans|none|topband|vivid|offset|0|as|1|0|w_township
Tube Map Colour|57|f5fcfe3b1d150419c6ccab1b|Six Caps|Special Elite|none|none|crisp|offset|0|as|0.94|0.02|w_concrete
Stamp Album Green|57|881047eaf6f037ae6f69ec43|Rubik Mono One|Special Elite|halftone|topband|vivid|none|0|as|1|0|w_serial
Stockholm Birch|58|eeecf4160e347b8d472d8034|Tenor Sans|Manrope|none|none|bright|none|0|as|0.94|0.02|w_northern
Oslo Fjord Page|58|f1faf91a201f394d5ad2e04d|Josefin Sans|Karla|none|none|soft|none|0|as|1|0|w_rice
Copenhagen Chair|58|e1e7ef0e1d33b571489be926|Young Serif|Karla|linen|thin|bright|none|0|as|1|0|w_gridsystem
Helsinki Print|58|e4f4e30f290dda4f51daa465|Tenor Sans|DM Sans|none|thin|bright|none|0|as|1|0|w_northern
Midnight Sun Issue|58|104532d5f4e8ffc914ef8278|Josefin Sans|Karla|linen|none|cool|none|0|as|1|0|w_rice
Hygge Margin|58|f3f2e7373517ae79638f4d9b|Josefin Sans|Karla|none|thin|clean|none|0|as|0.94|0.02|w_gridsystem
Reykjavik Wool|58|08188df3f3f08aa1bbed16dd|Josefin Sans|Karla|linen|thin|cool|none|0|as|0.94|0.02|w_northern
Gothenburg Tram|58|85d4fc21171227668e971227|Tenor Sans|DM Sans|linen|none|cool|none|0|as|1|0|w_rice
Lapland Dusk|58|090516e0dbf4b49de1b99ef9|Tenor Sans|Manrope|linen|none|clean|none|0|as|0.94|0.02|w_gridsystem
Pale Pine Desk|58|f2f6de1d173994894a9dc653|Young Serif|DM Sans|grain|none|cool|none|0|as|1|0|w_northern
Sophiatown Jazz|59|4c330deee3dcff780cd7ec61|Ultra|DM Sans|paper|thick|crisp|shadow|0|as|0.94|0.02|w_township
Township Beat|59|9f120df3ececff776f20929d|Anton|DM Sans|paper|thick|mono|offset|0|as|1|0|w_serial
Jacaranda Street|59|e7f4d81009209a78cf4c6b3e|Alfa Slab One|Libre Franklin|grain|none|vivid|offset|0|as|1|0.02|w_tropic
Shebeen Sign|59|36310afaf8f1f7d91092a8de|Bowlby One|DM Sans|halftone|thick|vivid|offset|0|as|0.94|0.02|w_township
Drumskin Headline|59|e3f8e71c17158a2603ce19d9|Bowlby One|Libre Franklin|paper|none|warm|strip|0|as|0.94|0.02|w_serial
Gold Reef Press|59|8c91f608091c534300c2aff5|Anton|DM Sans|none|topband|mono|shadow|0|as|0.94|0|w_tropic
Cape Flats Colour|59|f8fbfe0d11131b95e62e6a0d|Anton|Libre Franklin|halftone|thick|crisp|strip|0|as|0.94|0.02|w_township
Durban Surf Front|59|151b19d2ebe500b57a7edf8c|Bowlby One|Libre Franklin|grain|thick|crisp|offset|0|as|0.94|0.02|w_serial
Taxi Rank Type|59|e5e9a13a2314c76400aeacf0|Anton|DM Sans|halftone|topband|crisp|offset|0|as|1|0|w_tropic
Protea Page|59|fcf5f8123e2ab91b4c0d8fdc|Alfa Slab One|DM Sans|grain|topband|crisp|shadow|0|as|0.94|0.02|w_township
Ibadan Verse|60|d1def6182338994013a90a95|Rozha One|Zilla Slab|paper|thick|warm|shadow|0|as|1|0|w_strips
Adire Cloth|60|1a1441e4ebf62c64c1e5acd4|Young Serif|Zilla Slab|speckle|double|warm|shadow|0|as|0.94|0|w_tropic
Lagos Highlife|60|750808f0e7e7e4a80091137c|Bricolage Grotesque|Crimson Pro|speckle|double|warm|shadow|0|as|1|0.02|w_primary
Mbari Woodcut|60|f8f7d811123d170d07c5dec4|Bricolage Grotesque|Zilla Slab|paper|double|warm|shadow|0|as|0.94|0.02|w_strips
Bronze Head Folio|60|4b1f12edeae298731310576c|Young Serif|Zilla Slab|speckle|thick|duo|none|0|as|0.94|0|w_tropic
Delta Dusk|60|391724f3f8f6ab5e3a2f4f25|Bricolage Grotesque|Crimson Pro|grain|double|warm|shadow|0|as|1|0|w_primary
Talking Drum Column|60|d9f1d7251b25bd274c914474|Young Serif|Zilla Slab|grain|double|warm|none|0|as|1|0.02|w_strips
Harmattan Haze|60|83f9c926131a8a805cc0d3d4|Ultra|Crimson Pro|grain|thick|duo|shadow|0|as|1|0|w_tropic
Onitsha Pamphlet|60|901378dff6e3fc7f83b2d5c3|Young Serif|Crimson Pro|grain|thick|duo|none|0|as|0.94|0.02|w_primary
Market Stripe|60|d1f7d50f1e11008863dd8f6e|Ultra|Zilla Slab|grain|double|duo|none|0|as|1|0.02|w_strips
Rabat Breath|61|f991a821090e9c2d0a259b70|Oranienbaum|EB Garamond|linen|double|soft|none|0|as|0.94|0|w_mosaic
Zellige Review|61|f5e4f3123b16008989553e47|Marcellus|Source Serif 4|linen|thin|soft|none|0|as|0.94|0|w_wedge
Tangier Port Letter|61|f5d2e2310d1e1c397b41338e|Cormorant Garamond|Source Serif 4|none|double|duo|none|0|as|1|0|w_strips
Marrakech Dye Vats|61|1b0b09e9ececae323cea8925|Oranienbaum|Source Serif 4|linen|arch|duo|none|0|as|0.94|0.02|w_mosaic
Atlas Snow|61|f9f7f1161c364894b9f44a52|Cormorant Garamond|Source Serif 4|paper|arch|duo|none|0|as|0.94|0.02|w_wedge
Calligraphic Margin|61|f4f3ef29261b312116f2adf2|Cormorant Garamond|Source Serif 4|paper|thin|duo|none|0|as|0.94|0|w_strips
Medina Door|61|0d419df2f0eb1baf7ae1755f|Cormorant Garamond|EB Garamond|linen|double|duo|none|0|as|1|0.02|w_mosaic
Saffron Souk Folio|61|42211cf0eadeffc225080669|Syne|Source Serif 4|linen|arch|warm|none|0|as|0.94|0|w_wedge
Casablanca Facade|61|102446f6f1e8e7bc868b2b21|Syne|EB Garamond|paper|double|duo|none|0|as|0.94|0|w_strips
Mint Tea Pause|61|f9f7fa1f132b44a05e96e7ef|Cormorant Garamond|EB Garamond|linen|arch|duo|none|0|as|0.94|0.02|w_mosaic
Cairo Caricature|62|f9f6f6252020bc34196b0e14|DM Serif Display|Lora|none|topband|faded|none|0|as|0.94|0.02|w_serial
Nile Evening Page|62|501042f4f8fa23afc749302a|DM Serif Display|Lora|none|topband|mono|none|0|as|0.94|0.02|w_posterschool
Papyrus Column|62|e3f8f12b101a9e8645d74543|Abril Fatface|Libre Franklin|paper|thin|faded|strip|0|as|0.94|0|w_airmail
Corniche Breeze|62|f6eed411182d13909373080a|Oswald|Lora|none|thin|faded|strip|0|as|0.94|0.02|w_serial
Bazaar Lantern Page|62|150e0de4f5f5ff83232aeb2b|Abril Fatface|Lora|halftone|topband|mono|strip|0|as|0.94|0.02|w_posterschool
Square Type|62|205457f8f0f0ed827e6bbddf|DM Serif Display|Libre Franklin|halftone|double|mono|none|0|as|0.94|0.02|w_airmail
Oud Night|62|251e18f6ece4967e64f26f28|Oswald|Libre Franklin|halftone|topband|mono|strip|0|as|0.94|0.02|w_serial
Cotton Market|62|a2a6e818170a485b6c5711e1|Gloock|Libre Franklin|none|topband|warm|none|0|as|0.94|0.02|w_posterschool
Desert Rose Review|62|f7d5f3371332af5b6f9684c9|Oswald|Lora|none|topband|mono|strip|0|as|1|0|w_airmail
Balcony Washing|62|f589c30e0f10295a8deee96a|Abril Fatface|Libre Franklin|halftone|topband|warm|none|0|as|1|0|w_serial
Promenade Wave|63|f2fbf81c2e290082d528ec8c|Limelight|Karla|waves|none|bright|strip|0|as|0.94|0|w_tropic
Carnival Cover|63|290e1eeed6e0fd1696e1af90|Limelight|Karla|grain|thick|bright|strip|0|as|0.94|0.02|w_riviera
Bossa Quiet|63|f6d4e5121e19537c66e320e3|Limelight|Lora|waves|topband|bright|shadow|0|as|1|0|w_poster67
Capital Curve|63|802d55f4e4ec7a9dc7f0ed3c|Righteous|Karla|grain|topband|warm|strip|0|as|0.94|0.02|w_tropic
Canopy Feature|63|0e4631d3e9e11aa12feaccd2|Pacifico|DM Sans|grain|thick|vivid|shadow|0|as|0.94|0|w_riviera
Concrete Poem Page|63|d8f9e00e2f17ce2f10c9477d|Pacifico|Karla|waves|topband|vivid|none|0|as|0.94|0|w_poster67
Bahia Ribbon|63|902a0bf2eeedfff52b3b4f60|Limelight|DM Sans|grain|topband|vivid|strip|0|as|1|0|w_tropic
Football Sunday Special|63|81adf90a1c11005826eef3a4|Limelight|DM Sans|grain|topband|bright|shadow|0|as|0.94|0|w_riviera
Modernist Week Yellow|63|d3d7f816150c837908f6c4ad|Righteous|Lora|waves|topband|bright|shadow|0|as|1|0.02|w_poster67
Hillside Colour Stair|63|f5e0850b0b0cd942901c2358|Pacifico|DM Sans|none|topband|bright|none|0|as|0.94|0|w_tropic
Port City Satire|64|d1f8cf11320f8a1f272e64b3|Ultra|Merriweather|none|double|faded|shadow|0|as|1|0|w_airmail
Tango Salon|64|16140ce4e0d3d40107e0a7fa|Ultra|Merriweather|none|thin|warm|shadow|0|as|0.94|0|w_nouveau
Pampas Horizon|64|f8f4d22d2b1c8c66233da3e6|Abril Fatface|Merriweather|linen|corners|warm|shadow|0|as|0.94|0.02|w_serial
Painted Dockside|64|f3aa88050e15146293dd552d|Lobster|Merriweather|none|corners|warm|none|0|as|0.94|0|w_airmail
Porteno Cafe|64|fbfbfa271b0f3d270aedf58f|Yeseva One|Merriweather|paper|corners|warm|none|0|as|1|0|w_nouveau
Fileteado Scroll|64|0b2e40e8f0f4c9b441d6f887|Yeseva One|Merriweather|none|double|warm|shadow|0|as|0.94|0|w_serial
Andes Clear|64|d8d8ef12191d307abc419f78|Yeseva One|Merriweather|paper|double|faded|none|0|as|0.94|0|w_airmail
Mate Circle|64|054d09e8ebe86a9c5af37bf7|Lobster|Merriweather|linen|corners|faded|none|0|as|1|0|w_nouveau
Kiosk Caricature|64|b7f9ba0f3311db5d4ec213df|Lobster|Merriweather|linen|corners|warm|shadow|0|as|0.94|0|w_serial
Subway Mural Page|64|480f16ecf9f78c89eaddf4c1|Yeseva One|Lora|linen|corners|faded|shadow|0|as|0.94|0.02|w_airmail
Oaxaca Cut Paper|65|8dfcc711070dfa008c3c42f0|Bungee|Karla|paper|none|duo|outline|0|as|1|0.02|w_papel
Mercado Pink|65|fbf5f8290f1cff33a4ad185e|Alfa Slab One|Karla|halftone|thick|duo|offset|0|as|0.94|0|w_posterschool
Workshop Black|65|145408dbe8d9fd706b3e7963|Ultra|Karla|paper|offsetbox|mono|offset|0|as|1|0.02|w_wedge
Marigold Altar|65|0e4c28eee8e1ea8200dd85e9|Permanent Marker|Zilla Slab|halftone|thick|mono|outline|0|as|1|0|w_papel
Luchador Mask Number|65|8f2404e9e6f0b881ff294849|Bungee|Zilla Slab|halftone|offsetbox|duo|none|0|as|1|0.02|w_posterschool
Talavera Tile|65|fbf7f40f18240e3ba6248967|Alfa Slab One|Karla|speckle|offsetbox|duo|none|0|as|0.94|0.02|w_wedge
Jacaranda Patio|65|22350decf6e1a390b57f9dcd|Bungee|Karla|speckle|none|duo|outline|0|as|0.94|0|w_papel
Copper Canyon|65|224780eef3fac6907ab9bcea|Permanent Marker|Karla|halftone|offsetbox|mono|outline|0|as|1|0|w_posterschool
Muralist Wall|65|f6f9fd3927147a1e24f9ce9d|Permanent Marker|Zilla Slab|speckle|offsetbox|duo|outline|0|as|1|0.02|w_wedge
Cantina Neon|65|174127f0f9f31cecbc2d3645|Permanent Marker|Karla|halftone|thick|duo|offset|0|as|0.94|0|w_papel
Haight Swirl|66|3e320bf2ebe7f93900e9c0c9|Alfa Slab One|Libre Franklin|halftone|letterbox|faded|offset|0|as|0.94|0.02|w_poster67
Route Diner|66|edfbe71b3113972d43d2f264|Alfa Slab One|Special Elite|speckle|thick|vivid|offset|0|as|0.94|0.02|w_roadside
Brooklyn Photocopy|66|a689f90f0b161d182438603a|Alfa Slab One|Libre Franklin|speckle|none|warm|none|0|as|0.94|0.02|w_serial
Nashville Press|66|f8f9f91a131368453e8f31e3|Bebas Neue|Libre Franklin|speckle|letterbox|vivid|offset|0|as|1|0.02|w_poster67
Desert Motel Sign|66|493a13eefaf91ee5bcb52f0e|Fascinate Inline|Special Elite|paper|letterbox|faded|offset|0|as|1|0.02|w_roadside
Harlem Evening Verse|66|b7f8870a1006693098521e4c|Shrikhand|Special Elite|halftone|thick|vivid|shadow|0|as|0.94|0.02|w_serial
Pacific Surf Zine|66|fbe2fa1136130c918dafbca3|Bebas Neue|Libre Franklin|halftone|letterbox|warm|offset|0|as|1|0|w_poster67
Rust Belt Gazette|66|4d0e11ceebea9e6b46e454e8|Bebas Neue|Special Elite|speckle|thick|vivid|shadow|0|as|1|0|w_roadside
County Fair Poster|66|f9aba80714158a5600232cef|Bebas Neue|Special Elite|halftone|thick|faded|none|0|as|0.94|0.02|w_serial
Subway Tag|66|080e38e0eade1aff0a3de699|Fascinate Inline|Special Elite|speckle|letterbox|warm|shadow|0|as|1|0.02|w_poster67
Sketch Club Page|67|f9d4e7241919d8484ab15b0e|Rozha One|Tenor Sans|none|arch|soft|shadow|0|as|1|0|w_columns
Calendar Parlour|67|7f1d4dcff2e1e9c0c0ca8642|Rozha One|Crimson Pro|linen|arch|warm|none|0|as|1|0|w_chevron
Bund Neon|67|2c4b0cf8f4f5ff409be8dd3a|Rozha One|Tenor Sans|linen|arch|soft|shadow|0|as|1|0|w_rice
Lane House Pictorial|67|d1e8f81b2c2d194048b19a8d|Rozha One|Tenor Sans|linen|thin|vivid|shadow|0|as|0.94|0.02|w_columns
Ink Cartoon|67|d8f4dc1140170f0f0f8d5ad9|Oranienbaum|Crimson Pro|linen|thin|warm|shadow|0|as|1|0.02|w_chevron
Peony Pictorial|67|cff7e22b0f19cf5e94bacc59|Poiret One|Tenor Sans|paper|double|soft|shadow|0|as|0.94|0|w_rice
Teahouse Column|67|0d278fedecea9b8612693633|Rozha One|Crimson Pro|paper|thin|warm|shadow|0|as|1|0.02|w_columns
Lacquer Screen Page|67|510e17daf1eee8092a1c0e68|Oranienbaum|Tenor Sans|none|arch|soft|shadow|0|as|1|0|w_chevron
Jade Courtyard|67|205458f2f4f302b97ce288cd|Poiret One|Crimson Pro|linen|arch|warm|none|0|as|0.94|0|w_rice
Firecracker Scarlet|67|053663ebe8e8e85c44e43596|Rozha One|Crimson Pro|none|double|soft|shadow|0|as|1|0.02|w_columns
`;
  const list = ROWS.trim().split('\n').map(r => {
    const [name, cat, c, head, body, texture, frame, photo, effect, caps, align, scale, track, format] = r.split('|');
    return { name, cat: CATS[+cat], colors: [0, 6, 12, 18].map(i => '#' + c.slice(i, i + 6)), head, body, texture, frame, photo, effect, caps: +caps, align, scale: +scale, track: +track, format: format && window.StudioMagazineRetired.live(format) };
  });
  return { CATS, GROUPS, NOTES, list };
})();
