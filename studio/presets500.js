/* 500 photo presets for learning by doing: 25 techniques, each taken 4 ways and finished 5 ways. Every preset is
   only ordinary sliders, curves and colour wheels, so you can see what it changed and carry on from there.
   tools/check-presets.mjs draws all 500 and fails if any two come out looking the same. */
window.StudioPhotoPresets = (function () {
  'use strict';
  // A colour wheel push: hue in degrees (0 red, 60 yellow, 120 green, 240 blue) and how hard
  const W = (hue, amt) => ({ x: Math.cos(hue * Math.PI / 180) * amt, y: Math.sin(hue * Math.PI / 180) * amt });
  // Curves, written as points from darkest (0,0) to brightest (1,1)
  const S = (k) => [[0, 0], [0.25, 0.25 - k], [0.5, 0.5], [0.75, 0.75 + k], [1, 1]];
  const LIFT = (k) => [[0, k], [0.25, 0.25 + k * 0.4], [0.75, 0.75], [1, 1]];
  const MID = (k) => [[0, 0], [0.5, 0.5 + k], [1, 1]];
  const ENDS = (lo, hi) => [[0, lo], [1, hi]];

  /* [group name, what the technique teaches, what every preset in it starts from,
      [[way, what that way does, settings] x 4]] */
  const GROUPS = [
    ['Clean and natural', 'Good editing often starts by fixing light before colour: exposure for the whole picture, then shadows and highlights for its ends.', { vibrance: 10 }, [
      ['Open shadows', 'Lifting Shadows shows detail in dark areas without brightening the sky.', { shadows: 46, highlights: -18 }],
      ['Save the sky', 'Pulling Highlights down brings clouds and skin shine back.', { highlights: -62, whites: -16, exposure: 0.18 }],
      ['Brighter', 'A little Exposure lifts everything evenly; Blacks down keeps it from going grey.', { exposure: 0.55, blacks: -22, highlights: -20 }],
      ['Gentle depth', 'A soft S on the curve adds contrast more smoothly than the Contrast slider.', { curve: S(0.07), vibrance: 22 }]]],
    ['Golden hour', 'Late sun is warm and soft. Temperature warms the whole frame; the Highlights wheel can warm only the light.', { temperature: 30, highlights: -14 }, [
      ['Late sun', 'Temperature and a touch of magenta Tint copy the last hour of daylight.', { temperature: 44, tint: 8, shadows: 18 }],
      ['Honey light', 'The Highlights wheel at orange warms bright parts only.', { gain: W(38, 0.42), temperature: 16 }],
      ['Amber shadows', 'The Shadows wheel warms the dark parts, for a glow from below.', { lift: W(24, 0.34), exposure: 0.15 }],
      ['Hazy evening', 'Negative Dehaze adds mist, which makes low sun bloom.', { dehaze: -34, exposure: 0.22, contrast: -10 }]]],
    ['Cool morning', 'Blue light reads as early, calm or cold. Keep skin in mind: too much blue looks unwell.', { temperature: -24 }, [
      ['Blue hour', 'A strong cool Temperature with lower Exposure gives the minutes before sunrise.', { temperature: -52, exposure: -0.3, contrast: 12 }],
      ['Fresh air', 'Cool but bright: Exposure up, Whites up.', { exposure: 0.4, whites: 20, vibrance: 14 }],
      ['Mist', 'Less Dehaze and less Contrast make distance soft.', { dehaze: -30, contrast: -18, shadows: 22 }],
      ['Steel', 'Lower Saturation with cool shadows looks industrial and quiet.', { saturation: -30, lift: W(225, 0.3), contrast: 20 }]]],
    ['Teal and orange', 'Opposite colours make each other stand out: warm skin against cool shadows. This is done with the wheels.', { contrast: 12 }, [
      ['Cinema standard', 'Shadows to teal, Highlights to orange.', { lift: W(195, 0.38), gain: W(32, 0.32) }],
      ['Deep teal', 'Pushing the Shadows wheel further makes the night side colder.', { lift: W(188, 0.62), gain: W(30, 0.2), blacks: -18, exposure: -0.15 }],
      ['Warm skin', 'Midtones carry most skin, so a small orange there flatters faces.', { lift: W(200, 0.28), gamma: W(26, 0.28), vibrance: 18 }],
      ['Faded blockbuster', 'Lifting the curve\u2019s bottom point softens the blacks of the same grade.', { lift: W(192, 0.4), gain: W(40, 0.36), curve: LIFT(0.1), saturation: -14 }]]],
    ['Matte film', 'A matte look lifts the darkest point of the curve, so black prints as charcoal.', { curve: LIFT(0.09), saturation: -8 }, [
      ['Soft matte', 'A small lift and lower Contrast.', { contrast: -30, shadows: 38, exposure: 0.22 }],
      ['Chalk', 'A higher lift with less colour, like uncoated paper.', { curve: LIFT(0.17), saturation: -30, exposure: 0.15 }],
      ['Green matte', 'Lifting only the green curve tints the shadows, a common film habit.', { curveG: LIFT(0.13), curveB: LIFT(0.03) }],
      ['Plum matte', 'Lifting red and blue gives shadows a purple cast.', { curveR: LIFT(0.11), curveB: LIFT(0.17), contrast: 8 }]]],
    ['Rich contrast', 'Contrast separates light from dark. The S curve does it while protecting pure black and white.', { vibrance: 8 }, [
      ['S curve', 'Darker quarter-tones, brighter three-quarter tones.', { curve: S(0.12) }],
      ['Hard light', 'The Contrast slider pushed high, with highlights held.', { contrast: 52, highlights: -30 }],
      ['Deep blacks', 'Blacks down anchors the picture.', { blacks: -48, whites: 18, contrast: 14 }],
      ['Dense colour', 'Lower midtones make colours look heavier and richer.', { curve: MID(-0.09), saturation: 22, whites: 22 }]]],
    ['Bright and airy', 'High-key pictures keep almost everything above middle grey. Watch that whites keep some detail.', { exposure: 0.6, shadows: 40 }, [
      ['Window light', 'Exposure and Shadows up, Contrast down.', { contrast: -20, whites: 12 }],
      ['Cream', 'A warm, pale finish.', { temperature: 18, highlights: -30, gamma: W(48, 0.18), saturation: -10 }],
      ['Ice white', 'Cool highlights read as very clean.', { temperature: -20, whites: 34, highlights: -14 }],
      ['Glow', 'Negative Clarity lets light spread softly.', { clarity: -58, exposure: -0.15, shadows: -6, vibrance: 22, highlights: -20 }]]],
    ['Dark and moody', 'Low-key pictures spend most of their tones in the shadows, so one lit part leads the eye.', { exposure: -0.55, highlights: -24 }, [
      ['Low lamp', 'Warm light left in a dark room.', { temperature: 26, contrast: 22, blacks: -20 }],
      ['Storm', 'Cool and heavy, with extra Clarity in the cloud.', { temperature: -22, clarity: 34, saturation: -20 }],
      ['Velvet', 'Soft dark tones with lifted black.', { curve: LIFT(0.06), contrast: -8, saturation: -14, lift: W(262, 0.22) }],
      ['One light', 'Whites up against low Exposure makes the bright part sing.', { whites: 58, exposure: -0.2, blacks: -22, vignetteAmount: -46 }]]],
    ['Black and white', 'Without colour, tone does all the work. Saturation at -100 is the start, not the finish.', { saturation: -100 }, [
      ['Silver', 'A full range from black to white with a mild S.', { curve: S(0.06) }],
      ['Soft grey', 'Low contrast keeps every tone gentle.', { contrast: -28, shadows: 30 }],
      ['Bright print', 'A high-key monochrome.', { exposure: 0.6, whites: 26, highlights: -10 }],
      ['Warm filter', 'Temperature before the conversion changes which colours turn light, like a filter on the lens.', { temperature: 80, exposure: -0.3, highlights: -46, shadows: -18 }]]],
    ['Black and white drama', 'Strong monochrome uses hard contrast and Clarity to draw edges and texture.', { saturation: -100, contrast: 30 }, [
      ['Newsprint', 'Hard tones and crisp edges.', { clarity: 48, whites: 20, blacks: -20 }],
      ['Noir', 'Mostly black, with small bright parts.', { exposure: -0.6, curve: S(0.14), blacks: -40 }],
      ['Dark sky filter', 'A cool shift before conversion darkens warm skin and lightens sky.', { temperature: -70, dehaze: 34 }],
      ['Stark', 'Endpoints pushed out until the middle almost disappears.', { contrast: 74, whites: 34, highlights: 10 }]]],
    ['Toned monochrome', 'A print can be toned one colour. Convert to grey, then tint with curves or wheels.', { saturation: -100 }, [
      ['Sepia', 'Red raised and blue lowered in the middle gives brown.', { curveR: MID(0.09), curveB: MID(-0.1) }],
      ['Cyanotype', 'The old blueprint: blue up, red down.', { curveR: MID(-0.16), curveB: MID(0.14), contrast: 18 }],
      ['Selenium', 'Purple-brown shadows, neutral highlights.', { lift: W(320, 0.42), contrast: 22 }],
      ['Split tone', 'Cool shadows and warm highlights on the same grey.', { lift: W(220, 0.5), gain: W(45, 0.46) }]]],
    ['Vintage fade', 'Old prints lose black, gain warmth and drift in colour.', { curve: LIFT(0.11), saturation: -22 }, [
      ['Seventies', 'Warm and slightly orange.', { temperature: 28, gain: W(42, 0.24) }],
      ['Sun bleached', 'Bright, pale and low in contrast.', { exposure: 0.4, contrast: -24, highlights: 12, curve: ENDS(0.14, 0.95) }],
      ['Magenta age', 'Colour film often drifts to magenta as it ages.', { tint: 34, curveG: MID(-0.05) }],
      ['Green attic', 'Yellow-green midtones from old paper.', { gamma: W(88, 0.34), temperature: 10 }]]],
    ['Cross process', 'Developing film in the wrong chemicals bends each colour curve differently. Here you bend them yourself.', { contrast: 14, saturation: 8 }, [
      ['Green and magenta', 'Green gets an S, blue is flattened.', { curveG: S(0.1), curveB: ENDS(0.16, 0.84) }],
      ['Yellow highlights', 'Blue lowered at the top turns light yellow.', { curveB: ENDS(0.14, 0.72), curveR: S(0.06) }],
      ['Cold burn', 'Red flattened, blue raised.', { curveR: ENDS(0.12, 0.9), curveB: MID(0.11), curveG: S(0.05) }],
      ['Red push', 'Red gets a strong S for hot skin and deep shadows.', { curveR: S(0.14), curveB: LIFT(0.14) }]]],
    ['Portrait', 'For faces, reduce Clarity rather than blur, and use Vibrance, which protects strong colour and lifts weak.', { vibrance: 14 }, [
      ['Soft skin', 'Negative Clarity smooths texture.', { clarity: -36, shadows: 16 }],
      ['Warm studio', 'A little warmth and open shadows.', { temperature: 20, shadows: 34, highlights: -22, vignetteAmount: -14 }],
      ['Porcelain', 'Pale and cool, for a fashion look.', { exposure: 0.4, saturation: -20, temperature: -12, clarity: -18 }],
      ['Character', 'Positive Clarity keeps every line, for portraits with age or grit.', { clarity: 40, contrast: 16, saturation: -16 }]]],
    ['Landscape', 'Distance washes pictures out. Dehaze cuts through it, Clarity adds shape, Vibrance brings back green and blue.', { vibrance: 26 }, [
      ['Clear day', 'Dehaze does the heavy lifting.', { dehaze: 34, highlights: -30 }],
      ['Big sky', 'Highlights far down to show cloud shape.', { highlights: -82, shadows: 44, whites: -14, clarity: -18, contrast: -16 }],
      ['Deep valley', 'Darker and richer, with strong midtone shape.', { clarity: 44, exposure: -0.25, contrast: 18, saturation: 12 }],
      ['Alpine', 'Cool, crisp and bright at the top.', { temperature: -18, whites: 30, dehaze: 18, blacks: -18 }]]],
    ['Street', 'Street pictures often keep grit: more Clarity, less colour, real shadows.', { clarity: 28 }, [
      ['Concrete', 'Little colour and hard local contrast.', { saturation: -46, contrast: 18 }],
      ['Sodium lamps', 'Orange light with green shadows, like city lamps at night.', { temperature: 24, lift: W(145, 0.32), saturation: -12 }],
      ['Push process', 'Bright and hard, as if film was rated too fast.', { exposure: 0.35, contrast: 34, grain: 26, blacks: -14 }],
      ['Overcast', 'Flat light with lifted shadows and a cool edge.', { shadows: 52, temperature: -14, dehaze: 14, saturation: -24 }]]],
    ['Food', 'Food looks fresh when warm, bright and clear. Saturation is easy to overdo.', { temperature: 14, vibrance: 22 }, [
      ['Bakery', 'Golden and soft.', { temperature: 30, highlights: -26, clarity: -10 }],
      ['Greens', 'A little less magenta keeps leaves clean.', { tint: -18, vibrance: 38, temperature: 2 }],
      ['Dark table', 'Dim background, bright dish.', { exposure: -0.35, contrast: 30, vignetteAmount: -32, whites: 22 }],
      ['Bright menu', 'Clean and light for printed menus.', { exposure: 0.5, whites: 24, saturation: 12, shadows: 24 }]]],
    ['Night and neon', 'At night the colours come from the lamps. Tint and the wheels steer them apart.', { contrast: 16, vibrance: 24 }, [
      ['Magenta city', 'Tint towards magenta with blue shadows.', { tint: 42, lift: W(245, 0.4) }],
      ['Cyan rain', 'Cool everything, cyan in the middle tones.', { temperature: -34, gamma: W(185, 0.34), blacks: -22 }],
      ['Hot signs', 'Saturation up with highlights held back.', { saturation: 40, highlights: -48, shadows: -14 }],
      ['Violet haze', 'Negative Dehaze spreads the light into a purple air.', { dehaze: -36, gain: W(285, 0.34), exposure: 0.2 }]]],
    ['Pastel', 'Pastels are light colours: raise brightness, lower contrast and hold saturation back.', { exposure: 0.4, contrast: -30, saturation: -14 }, [
      ['Peach', 'Warm pink through the middle.', { gamma: W(22, 0.36), shadows: 20 }],
      ['Mint', 'A green-blue wash in the shadows.', { lift: W(165, 0.4), temperature: -6 }],
      ['Lavender', 'Soft violet highlights.', { gain: W(270, 0.34), tint: 12 }],
      ['Lemon', 'Pale yellow light.', { gain: W(60, 0.4), gamma: W(55, 0.16), whites: 10 }]]],
    ['Bleach bypass', 'Skipping a step in the lab left silver in the print: less colour, much more contrast.', { saturation: -52, contrast: 34 }, [
      ['Classic', 'The plain version of the look.', { clarity: 14, whites: 40, exposure: 0.25 }],
      ['War film', 'A green-grey cast.', { gamma: W(100, 0.22), temperature: -8, clarity: 30 }],
      ['Hot silver', 'Warm and burning.', { temperature: 30, whites: 30, highlights: 14 }],
      ['Cold silver', 'Blue-steel and dense.', { temperature: -30, exposure: -0.3, blacks: -28 }]]],
    ['Forest', 'Green is the hardest colour to keep natural. Tint and a warm or cool shift do more than Saturation.', { shadows: 20 }, [
      ['Deep woods', 'Darker, cooler greens.', { exposure: -0.3, temperature: -14, tint: -20, clarity: 20 }],
      ['Moss', 'Earthy greens with less yellow in them.', { saturation: -24, lift: W(110, 0.3), temperature: 8 }],
      ['Sunlit leaves', 'Warm light through green.', { temperature: 22, tint: -14, whites: 24, vibrance: 30 }],
      ['Fern fade', 'Soft, matte greens.', { curve: LIFT(0.09), tint: -30, contrast: -16 }]]],
    ['Beach and summer', 'Strong sun flattens and burns. Hold the highlights and feed the blues.', { highlights: -36, vibrance: 28 }, [
      ['Postcard', 'Bold blue and warm sand.', { saturation: 24, contrast: 14, temperature: 8 }],
      ['Salt air', 'Pale and breezy.', { exposure: 0.4, contrast: -18, dehaze: -14, temperature: -8 }],
      ['Sunset swim', 'Orange light, violet shadow.', { temperature: 36, lift: W(275, 0.34) }],
      ['Turquoise', 'Cyan midtones for water.', { gamma: W(190, 0.34), whites: 18 }]]],
    ['Winter', 'Snow fools a camera into grey. Raise Exposure and Whites until it is white again.', { exposure: 0.35, whites: 26 }, [
      ['Fresh snow', 'Clean white with soft blue shade.', { temperature: -10, lift: W(220, 0.24), highlights: -20 }],
      ['Frost', 'Colder and more textured.', { temperature: -38, clarity: 38, saturation: -18 }],
      ['Low winter sun', 'Warm light on a cold scene.', { temperature: 20, lift: W(225, 0.4), highlights: -34 }],
      ['White out', 'Almost all paper, little colour.', { exposure: 0.1, whites: -8, saturation: -56, contrast: -34, dehaze: -30 }]]],
    ['Autumn', 'Autumn colour lives in reds and yellows. Warm the picture and let blue fall away.', { temperature: 22 }, [
      ['Maple', 'Reds pushed forward.', { curveR: MID(0.07), saturation: 20 }],
      ['Harvest', 'Golden fields.', { gamma: W(46, 0.34), highlights: -18, vibrance: 22 }],
      ['Bonfire', 'Deep, smoky orange.', { exposure: -0.35, contrast: 30, lift: W(18, 0.3), dehaze: -10 }],
      ['Dry leaf', 'Brown and muted.', { saturation: -34, curveB: MID(-0.09), clarity: 18 }]]],
    ['Widescreen grade', 'Film colourists set shadows, midtones and highlights separately, then darken the corners.', { contrast: 18, vignetteAmount: -18 }, [
      ['Desert epic', 'Sand highlights, brown shadows.', { gain: W(48, 0.42), lift: W(20, 0.3), temperature: 12 }],
      ['Deep space', 'Blue everything, clean white.', { lift: W(235, 0.52), gamma: W(215, 0.2), whites: 14 }],
      ['Thriller', 'Sick green midtones, crushed blacks.', { gamma: W(115, 0.32), blacks: -34, saturation: -22 }],
      ['Romance', 'Rose highlights and soft edges.', { gain: W(348, 0.38), clarity: -24, curve: LIFT(0.05) }]]]
  ];

  const FINISHES = [
    ['Clean', 'Left as it is, so you can see the technique on its own.', {}],
    ['Matte', 'Finish: the black point of the curve is raised and the white point lowered.', { then: [[0, 0.11], [0.25, 0.29], [0.75, 0.72], [1, 0.93]] }],
    ['Film', 'Finish: grain, with highlights rolled off the way film does.', { grain: 44, saturation: -8, then: [[0, 0.01], [0.5, 0.48], [0.85, 0.8], [1, 0.9]] }],
    ['Spotlight', 'Finish: a vignette darkens the corners to hold the eye in the middle.', { vignetteAmount: -62, vignetteFeather: 68, exposure: 0.12 }],
    ['Crisp', 'Finish: more Clarity, deeper blacks and a steeper curve for bite.', { clarity: 46, contrast: 26, blacks: -22, whites: 16, then: [[0, 0], [0.25, 0.19], [0.75, 0.82], [1, 1]] }]
  ];

  // Straight lines between points are close enough for stacking one curve on another
  const at = (p, x) => { let i = 1; while (i < p.length - 1 && p[i][0] < x) i++; const [x0, y0] = p[i - 1], [x1, y1] = p[i]; return Math.max(0, Math.min(1, y0 + (y1 - y0) * (x - x0) / Math.max(1e-6, x1 - x0))); };
  const XS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.85, 1];
  const stack = (a, b) => (!a ? b : !b ? a : XS.map(x => [x, at(b, at(a, x))]));
  const WHEELS = ['lift', 'gamma', 'gain'], CURVES = ['curve', 'curveR', 'curveG', 'curveB'];

  // Later layers add to earlier ones: group, then the way, then the finish
  function merge(layers) {
    const out = {};
    layers.forEach(l => Object.entries(l).forEach(([k, v]) => {
      if (k === 'then') out.curve = stack(out.curve, v);
      else if (CURVES.includes(k)) out[k] = stack(out[k], v);
      else if (WHEELS.includes(k)) { const p = out[k] || { x: 0, y: 0 }; out[k] = { x: p.x + v.x, y: p.y + v.y }; }
      else if (k === 'vignetteFeather') out[k] = v;
      else out[k] = (out[k] || 0) + v;
    }));
    Object.keys(out).forEach(k => { if (typeof out[k] === 'number' && k !== 'vignetteFeather') out[k] = Math.max(k === 'exposure' ? -3 : k === 'grain' ? 0 : -100, Math.min(k === 'exposure' ? 3 : 100, Math.round(out[k] * 100) / 100)); });
    return out;
  }

  const ALL = GROUPS.flatMap(([group, lesson, base, ways], g) => ways.flatMap(([way, why, set], w) => FINISHES.map(([finish, how, extra], f) => ({
    id: g + '-' + w + '-' + f, g, group, name: finish === 'Clean' ? way : way + ' · ' + finish, lesson, why, how, set: merge([base, set, extra])
  }))));
  const byId = new Map(ALL.map(p => [p.id, p]));

  const NAMES = { exposure: 'Exposure', contrast: 'Contrast', highlights: 'Highlights', shadows: 'Shadows', whites: 'Whites', blacks: 'Blacks', temperature: 'Temperature', tint: 'Tint', vibrance: 'Vibrance', saturation: 'Saturation', clarity: 'Clarity', dehaze: 'Dehaze', vignetteAmount: 'Vignette', grain: 'Grain', lift: 'Shadows wheel', gamma: 'Midtones wheel', gain: 'Highlights wheel', curve: 'Tone curve', curveR: 'Red curve', curveG: 'Green curve', curveB: 'Blue curve' };
  const HUES = ['red', 'orange', 'yellow', 'yellow-green', 'green', 'green-blue', 'cyan', 'sky blue', 'blue', 'violet', 'magenta', 'pink'];
  // What a preset changes, in words, at a given amount
  function changes(p, amount = 100) {
    const k = amount / 100;
    return Object.entries(p.set).filter(([key]) => NAMES[key]).map(([key, v]) => {
      if (CURVES.includes(key)) return NAMES[key] + ' reshaped';
      if (WHEELS.includes(key)) return NAMES[key] + ' towards ' + HUES[Math.round((Math.atan2(v.y, v.x) * 180 / Math.PI + 360) % 360 / 30) % 12];
      const n = key === 'exposure' ? +(v * k).toFixed(2) : Math.round(v * k);
      return NAMES[key] + ' ' + (n > 0 ? '+' : '') + n;
    });
  }

  // The settings to use: a fresh set with the preset laid over it, at `amount` percent.
  // Noise reduction and the colour look belong to the photo, so they stay as they were.
  function make(id, amount, fresh, now) {
    const p = byId.get(id), k = amount / 100, g = fresh;
    g.denoise = now.denoise; g.lutIntensity = now.lutIntensity;
    Object.entries(p.set).forEach(([key, v]) => {
      if (WHEELS.includes(key)) g[key] = { x: v.x * k, y: v.y * k };
      else if (key === 'vignetteFeather') g[key] = v;
      else if (CURVES.includes(key)) g.curves[{ curve: 'rgb', curveR: 'r', curveG: 'g', curveB: 'b' }[key]] = v.map(([x, y]) => [x, Math.max(0, Math.min(1, x + (y - x) * k))]);
      else g[key] = v * k;
    });
    return g;
  }

  return { GROUPS: GROUPS.map(g => ({ name: g[0], lesson: g[1] })), ALL, byId, make, changes };
})();
