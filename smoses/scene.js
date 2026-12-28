// The sleep screen's watch and wire clock: a small ray tracer that runs on the graphics chip. Each dot on screen follows a ray of light
// into the room, off the steel, the glass or the floor, and on to whatever that reflects. Shadows, bounced light and
// reflections of reflections all come from following rays, not from painting them in, and your pointer or finger is a real light in the room.
const VERT = "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";
// Seven clocks. The watches are Smoses' own designs in the great styles of watchmaking, not copies of anyone's product.
export const FACES = [["diver", "Diver"], ["porthole", "Porthole skeleton"], ["octagon", "Octagon"], ["dress", "Gold moonphase"], ["tourbillon", "Tourbillon"], ["roulette", "Roulette"], ["wire", "Wire"]];
const FRAG = (face) => `#version 300 es
${face === "wire" ? "" : `#define WATCH\n#define STYLE ${FACES.findIndex((f) => f[0] === face) + 1}`}
precision highp float; out vec4 o;
uniform vec2 size, shift; uniform vec3 hands, lamp; uniform float glow, zoom, aa, wheel, seed; uniform vec4 run; uniform sampler2D art;
const vec3 C = vec3(0., 1.012, 0.);
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float box(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }
float cap(vec2 p, float z, float a, float back, float len, float r, float dz) { p = rot(a) * p; float h = clamp(p.y, -back, len); return length(vec3(p.x, p.y - h, z - dz)) - r * mix(1.15, .7, clamp(h / len, 0., 1.)); }
vec2 near(vec2 a, vec2 b) { return a.x < b.x ? a : b; }
#ifdef WATCH
#if STYLE == 1 || STYLE == 3
const vec3 METAL = vec3(.92, .96, 1.);
#elif STYLE == 4 || STYLE == 6
const vec3 METAL = vec3(1., .66, .24);
#else
const vec3 METAL = vec3(1., .6, .42);
#endif
float slab(float d2, float z, float half_, float soft) { vec2 w = vec2(d2, abs(z) - half_) + soft; return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - soft; }
float hand(vec2 p, float z, float a, float dz, float back, float len, float wide, float tip) {
  p = rot(a) * p; float h = clamp(p.y / len, 0., 1.);
#if STYLE == 4 || STYLE == 5
  float w = .007 + wide * 1.1 * pow(max(sin(3.1416 * pow(h, 1.5)), 0.), 1.4) * (1. - h * .3);
#else
  float w = mix(wide, tip, h); w *= smoothstep(len + .012, len - .07, p.y) * .75 + .25;
#endif
  return slab(max(abs(p.x) - w, abs(p.y - (len - back) * .5) - (len + back) * .5), z - dz + abs(p.x) * .25, .006, .003) * .8;
}
bool inlay(vec2 p, float a, float from, float len, float wide, float tip) {
#if STYLE > 3
  return false;
#endif
  p = rot(a) * p; float w = mix(wide, tip, clamp(p.y / len, 0., 1.)) - .012; return p.y > from && p.y < len - .06 && abs(p.x) < w;
}
float gear(vec2 p, float z, float rad, float teeth, float a, float half_) {
  float r = length(p); if (r > rad + .06) return max(r - rad - .02, abs(z) - half_); float g = atan(p.x, p.y) + a, k = 1.2566, t = r - rad - .009 * clamp(cos(teeth * g) * 2., -1., 1.);
  float spoke = abs(sin((mod(g, k) - k * .5))) * r - .011, hole = max(max(r - rad * .8, rad * .26 - r), -spoke); return slab(max(t, -hole), z, half_, .003) * .75;
}
vec2 map(vec3 p) {
  vec2 d = vec2(p.z + .62, 5.); vec3 q = p - C; float r = length(q.xy);
  float far = max(abs(q.z) - .3, abs(q.x) - 1.2); if (far > .15) return near(d, vec2(far, 1.));
  float a = atan(q.x, q.y), y = abs(q.y), x = abs(q.x);
  if (r > .66) {
    if (y > .55) {      // the band, curving away top and bottom
      float bz = q.z + .05 + .16 * max(y - .95, 0.) * max(y - .95, 0.);
#if STYLE == 1
      float cell = .215, k = mod(q.y + cell * .5, cell) - cell * .5;
      d = near(d, vec2(box(vec3(q.x, k, bz + .5 * x * x), vec3(.175, .094, .045)) - .011, 1.)); d = near(d, vec2(box(vec3(x - .345, mod(q.y, cell) - cell * .5, bz + .006 + .5 * (x - .345) * (x - .345)), vec3(.146, .096, .042)) - .009, 8.));
#elif STYLE == 3
      float cell = .15, k = mod(q.y + cell * .5, cell) - cell * .5, wide = .6 - .1 * (y - .8);
      d = near(d, vec2(box(vec3(q.x, k, bz + .12 * x * x), vec3(wide, .058, .045)) - .012, 8.)); d = near(d, vec2(box(vec3(x - .2, mod(q.y, cell) - cell * .5, bz + .004), vec3(.07, .03, .042)) - .012, 1.));
#else
      d = near(d, vec2(box(vec3(q.x, y - 2., bz - .02 * cos(x * 5.) + .006), vec3(.44 - .04 * (y - .9), 1.35, .035)) - .02, 10.));
#endif
#if STYLE == 1 || STYLE == 4 || STYLE == 5 || STYLE == 6
      if (y < 1.16) d = near(d, vec2(box(vec3(x - .55 + .1 * max(y - .9, 0.), y - .87, q.z + .03 + .35 * max(y - .85, 0.) * max(y - .85, 0.)), vec3(.045, .17, .06)) - .025, STYLE == 1 ? 8. : 1.));
#endif
    }
#if STYLE == 3
    float oc = max(max(x, y), (x + y) * .7071);
    d = near(d, vec2(max(slab(max(x * .98, max(y * .94, (x + y) * .69)) - .95, q.z + .03, .09, .03), -max(r - .685, .03 - q.z)), 8.));
    d = near(d, vec2(max(slab(oc - .885, q.z - .1, .045, .022), .69 - r) * .9, 8.));
    { float s = floor(a / .7853982) + .5; vec2 t = rot(s * .7853982) * q.xy - vec2(0., .82); vec2 h = abs(t); d = near(d, vec2(max(slab(max(h.x * .866 + h.y * .5, h.y) - .042, q.z - .146, .012, .004), -box(vec3(rot(s * 1.7) * t, q.z - .16), vec3(.05, .006, .008))), 1.)); }
#else
#if STYLE == 4
    float R = .85;
#else
    float R = .93;
#endif
    d = near(d, vec2(max(slab(r - R - .025, q.z + .02, .125, .03), -max(r - .685, .03 - q.z)), STYLE == 1 ? 8. : 1.));
#if STYLE == 1
    float cut = r + .009 * smoothstep(-.5, .5, cos(a * 60.)); d = near(d, vec2((max(abs(cut - .935) - .03, abs(q.z - .1) - .03) - .01) * .8, 1.));
    d = near(d, vec2(max(abs(r - .797) - .1, abs(q.z - .128 + (r - .797) * .16) - .016) - .004, 2.));
#elif STYLE == 2
    d = near(d, vec2(max(slab(r - .925, q.z - .11, .04, .02), .69 - r), 13.));
    d = near(d, vec2(box(vec3(x - .98, q.y, q.z), vec3(.07, .24, .08)) - .02, 13.));
    { float s = floor(a / 1.0471976) + .5; vec2 t = rot(s * 1.0471976) * q.xy - vec2(0., .81); d = near(d, vec2(max(slab(length(t) - .046, q.z - .152, .01, .005), -box(vec3(rot(s * 2.3) * t, q.z - .165), vec3(.06, .0075, .009))), 1.)); }
#elif STYLE == 4
    d = near(d, vec2(length(vec2(r - .8, (q.z - .08) * 1.3)) - .055, 1.)); d = near(d, vec2(length(vec2(r - .725, q.z - .1)) - .022, 1.));
#elif STYLE == 5
    d = near(d, vec2(max(slab(r - .94, q.z - .09, .05, .045), .69 - r), 1.));
#else
    d = near(d, vec2(max(abs(r - .8) - .095, abs(q.z - .1 + (r - .8) * -.12) - .02) - .006, 2.)); d = near(d, vec2(length(vec2(r - .92, q.z - .115)) - .03, 1.));
#endif
#endif
    d = near(d, vec2(max(abs(r - .69) - .007, abs(q.z - .085) - .055) - .004, 1.));
    if (q.x > .75) { float c = atan(q.y, q.z), o_ = STYLE == 4 ? .92 : STYLE == 3 ? 1.02 : 1.045; d = near(d, vec2((max(length(q.yz) - .085 - .006 * cos(c * 26.), abs(q.x - o_) - .055) - .008) * .8, 1.));
#if STYLE == 1
      d = near(d, vec2(box(vec3(q.x - .96, y - .15, q.z), vec3(.05, .055, .05)) - .025, 8.));
#endif
    }
  }
  if (r < .75) {
    float s = floor(a / .5235988 + .5); vec2 t = rot(s * .5235988) * q.xy; s = mod(s + 12., 12.); float m;
#if STYLE == 1
    d = near(d, vec2(max(r - .688, abs(q.z - .015) - .015), 6.)); t.y -= .545;
    if (s < .5) m = max(abs(t.x) * .86 - t.y * .5 - .036, t.y - .062);
    else if (abs(s - 3.) < .5) m = max(abs(t.x) - .05, abs(t.y) - .062);
    else if (abs(s - 6.) < .5 || abs(s - 9.) < .5) m = max(abs(t.x) - .03, abs(t.y) - .075);
    else m = length(t) - .044;
    d = near(d, vec2(max(m, abs(q.z - .036) - .008) - .002, m < -.0085 ? (abs(s - 3.) < .5 ? 9. : 7.) : 1.));
#elif STYLE == 2
    // open-worked: the wheels that drive the hands, turning at their real speeds against each other
    d = near(d, vec2(q.z + .085, 15.)); float w = wheel;
    d = near(d, vec2(gear(q.xy - vec2(-.26, .2), q.z + .05, .23, 48., w * .2, .009), 11.)); d = near(d, vec2(gear(q.xy - vec2(.19, .27), q.z + .036, .2, 40., -w * .24, .009), 11.));
    d = near(d, vec2(gear(q.xy - vec2(.3, -.1), q.z + .05, .17, 36., w * .5, .009), 11.)); d = near(d, vec2(gear(q.xy - vec2(.12, -.33), q.z + .036, .16, 32., -w * .53, .009), 11.));
    { vec2 b = q.xy - vec2(-.27, -.24); float l = length(b); d = near(d, vec2(slab(abs(l - .17) - .014, q.z + .03, .012, .004), 1.)); vec2 e = rot(run.y) * b; d = near(d, vec2(max(box(vec3(e, q.z + .03), vec3(.165, .008, .006)), l - .17), 1.)); float sp = abs(fract(l / .018 - atan(b.x, b.y) / 6.2832 + run.y * .06) - .5) * .018; d = near(d, vec2(max(max(abs(sp) - .0022, l - .085), abs(q.z + .045) - .005) * .7, 3.)); }
    { vec2 e = rot(.7) * q.xy; float br = min(slab(abs(e.x) - .03 - .02 * abs(e.y), q.z + .005, .012, .005), slab(abs(e.y) - .024, q.z + .005, .012, .005)); d = near(d, vec2(max(br, r - .6), 13.)); }
    d = near(d, vec2(slab(abs(r - .62) - .068, q.z - .005, .02, .004), 6.));
    m = max(abs(abs(t.x) - (mod(s, 3.) < .5 ? .022 : 0.)) - .014, abs(t.y - .575) - .075); d = near(d, vec2(slab(m, q.z - .036, .012, .004), m < -.006 ? 7. : 1.));
    { vec2 g = q.xy; float j = min(min(length(g - vec2(-.26, .2)), length(g - vec2(.19, .27))), min(min(length(g - vec2(.3, -.1)), length(g - vec2(.12, -.33))), length(g - vec2(-.27, -.24)))); d = near(d, vec2(slab(j - .022, q.z + .01, .018, .006), 12.)); }
#elif STYLE == 3
    // hundreds of tiny raised squares, cut into the dial itself
    { vec2 g = abs(mod(q.xy + .02, .04) - .02); float sq = max(g.x, g.y); float up = r < .6 && !(abs(q.x) < .24 && abs(abs(q.y) - .28) < .055) ? .011 * smoothstep(.0185, .0135, sq) : .011; d = near(d, vec2(max(r - .688, abs(q.z - .012) - .012 - up) * .7, 6.)); }
    m = max(abs(abs(t.x) - (s < .5 ? .026 : 0.)) - .017, abs(t.y - .52) - .085); if (abs(s - 3.) < .5) m = max(abs(t.x) - .052, abs(t.y - .53) - .066);
    d = near(d, vec2(slab(m, q.z - .036, .014, .004), m < -.006 ? (abs(s - 3.) < .5 ? 9. : 7.) : 1.));
#elif STYLE == 4
    { float hole = length(q.xy - vec2(0., -.33)) - .15; d = near(d, vec2(max(max(r - .688, abs(q.z - .015) - .015), -hole), 6.)); d = near(d, vec2(max(hole, abs(q.z + .01) - .008), 6.)); d = near(d, vec2(length(vec2(hole, q.z - .03)) - .007, 1.)); }
#elif STYLE == 5
    vec2 b = q.xy - vec2(0., -.3); float l = length(b);
    d = near(d, vec2(max(max(r - .688, abs(q.z - .012) - .018), .262 - l), 6.)); d = near(d, vec2(max(l - .3, abs(q.z + .1) - .012), 15.)); d = near(d, vec2(length(vec2(l - .264, q.z - .032)) - .011, 1.));
    if (l < .3) {
      d = near(d, vec2(gear(b, q.z + .066, .235, 60., 0., .007), 11.));                                  // the fixed wheel the cage walks round
      vec2 e = rot(run.x) * b; float g = atan(e.x, e.y), k = 2.0943951, sec = mod(g + k * .5, k) - k * .5; vec2 arm = vec2(sin(sec), cos(sec)) * l;
      float cage = min(abs(l - .212) - .008, max(abs(arm.x) - .010 - .02 * smoothstep(.09, .02, l), l - .212)); d = near(d, vec2(slab(cage, q.z - .02, .009, .004), 8.)); d = near(d, vec2(max(slab(cage, q.z + .052, .007, .003), .03 - l), 8.));
      d = near(d, vec2(max(length(vec3(arm.x, arm.y - .19, 0.).xy) - .013, abs(q.z + .016) - .036), 1.));     // pillars
      d = near(d, vec2(slab(max(abs(e.x) - .006, abs(e.y - .222) - .022), q.z - .034, .004, .002), 3.));       // the small seconds pointer
      vec2 f = rot(run.x + run.y) * b; float w = abs(l - .152) - .011; w = min(w, max(abs(f.x) - .007, l - .15)); d = near(d, vec2(slab(w, q.z + .016, .011, .004), 11.));
      vec2 u = abs(f); d = near(d, vec2(length(vec3(min(length(u - vec2(.115, .115)), length(u - vec2(.0, .17))), q.z + .016, 0.)) - .012, 1.));
      float sp = abs(fract(l / .015 - g / 6.2832 + run.y * .07) - .5) * .015; d = near(d, vec2(max(max(sp - .0018, l - .085), abs(q.z + .036) - .004) * .7, 3.));
      d = near(d, vec2(length(vec3(b, q.z - .022)) - .019, 12.));
    }
    { float br = max(abs(b.y) - .014 - .03 * smoothstep(.12, .3, abs(b.x)), abs(b.x) - .33); d = near(d, vec2(max(slab(br, q.z - .058, .012, .008), .034 - l), 1.)); d = near(d, vec2(slab(abs(l - .034) - .012, q.z - .058, .012, .005), 1.)); d = near(d, vec2(slab(length(vec2(abs(b.x) - .295, b.y)) - .02, q.z - .072, .006, .003), 3.)); }
    if (s < 4.5 || s > 7.5) { m = max(abs(abs(t.x) - (s < .5 ? .02 : 0.)) - .011 * (1. + (t.y - .54) * 2.), abs(t.y - .56) - .075); d = near(d, vec2(slab(m, q.z - .036 + abs(t.x) * .3, .01, .003) * .9, 1.)); }
#else
    // a real wheel: 37 pockets, a turning rotor, and a ball that runs, drops and rides round
    { vec2 e = rot(wheel) * q.xy; float g = atan(e.x, e.y), k = .16981582, sec = (floor(g / k) + .5) * k; vec2 f = rot(sec) * e;
      float dish = .03 * smoothstep(.36, .3, r) - .035 * smoothstep(.39, .41, r) * smoothstep(.52, .5, r); d = near(d, vec2(max(r - .59, abs(q.z - dish) - .015) * .8, 6.));
      vec2 h = rot(sec + (g > sec ? k : -k) * .5) * e; d = near(d, vec2(slab(max(abs(h.x) - .0035, abs(h.y - .455) - .055), q.z - .01, .018, .002), 1.));
      d = near(d, vec2(length(vec2(r - .395, q.z - .03)) - .009, 1.)); d = near(d, vec2(length(vec2(r - .59, q.z - .03)) - .009, 1.));
      vec2 u = abs(e); u = u.x > u.y ? u.yx : u; d = near(d, vec2(length(vec3(u.x, u.y - clamp(u.y, 0., .2), q.z - .06)) - .011, 1.)); d = near(d, vec2(length(vec3(u - vec2(0., .21), q.z - .06)) - .024, 1.)); d = near(d, vec2(length(vec3(q.xy, q.z - .035)) - .062, 1.)); }
    d = near(d, vec2(max(abs(r - .645) - .048, abs(q.z - .012 - .5 * max(r - .62, 0.)) - .012), 14.));
    { vec2 e = rot(run.z) * q.xy; d = near(d, vec2(length(vec3(e.x, e.y - run.w, q.z - (run.w > .6 ? .062 : .012))) - .026, 16.)); }
#endif
#if STYLE == 6
    float hz = .108; const float hl = .36, ml = .58, hw = .02, mw = .016;
#elif STYLE == 4 || STYLE == 5
    float hz = .076; const float hl = .37, ml = .57, hw = .028, mw = .022;
#else
    float hz = .066; const float hl = .4, ml = .6, hw = .034, mw = .026;
#endif
    d = near(d, vec2(hand(q.xy, q.z, hands.x, hz, .1, hl, hw, hw * 1.25), inlay(q.xy, hands.x, .12, hl, hw, hw * 1.25) ? 7. : (STYLE == 4 ? 3. : 1.)));
    d = near(d, vec2(hand(q.xy, q.z, hands.y, hz + .02, .12, ml, mw, mw * 1.25), inlay(q.xy, hands.y, .12, ml, mw, mw * 1.25) ? 7. : (STYLE == 4 ? 3. : 1.)));
#if STYLE < 5
    if (hands.z > -90.) { vec2 h = rot(hands.z) * q.xy; d = near(d, vec2(max(max(abs(h.x) - .005, abs(h.y - .22) - .4), abs(q.z - hz - .042) - .004) - .002, STYLE == 4 ? 3. : 1.));
#if STYLE == 1
      d = near(d, vec2(max(length(h - vec2(0., .43)) - .026, abs(q.z - .108) - .005) - .002, length(h - vec2(0., .43)) < .019 ? 7. : 1.));
#endif
    }
#endif
    d = near(d, vec2(max(r - .03, abs(q.z - hz - .024) - .03) - .004, 1.));
  }
  return d;
}
#else
vec2 map(vec3 p) {
  vec2 d = vec2(p.y, 4.); d = near(d, vec2(p.z + .62, 5.));
  vec3 q = p - C; float r = length(q.xy);
  float far = max(abs(q.z) - .11, r - 1.05);      // how far to the clock's thin slab: rays may jump that much, never more
  if (far > .12) d = near(d, vec2(far, 1.)); else {
    float a = atan(q.x, q.y);
    // the rim: one length of wire wound round twice by hand, so the two passes wander apart and cross
    d = near(d, vec2(length(vec2(r - 1. - .010 * sin(2. * a + .6) - .004 * sin(5. * a), q.z - .016 * sin(a + 1.))) - .0095, 1.));
    d = near(d, vec2(length(vec2(r - 1.004 + .017 * sin(a + 2.1) + .007 * sin(3. * a), q.z + .02 * sin(a * 2.))) - .0065, 1.));
    float s = floor(a / .5235988 + .5); vec2 t = rot(s * .5235988) * q.xy; float big = step(abs(mod(s + 12., 3.)), .1);
    d = near(d, vec2(length(vec3(t.x, t.y - clamp(t.y, .885 - .075 * big, .925), q.z)) - .0065, 1.));
    d = near(d, vec2(cap(q.xy, q.z, hands.x, .13, .5, .0125, .03), 1.));
    d = near(d, vec2(cap(q.xy, q.z, hands.y, .16, .77, .0095, .06), 1.));
    if (hands.z > -90.) d = near(d, vec2(cap(q.xy, q.z, hands.z, .2, .84, .0045, .085), 3.));
    d = near(d, vec2(length(vec2(r - .036, q.z - .045)) - .0085, 1.));
  }
  return d;
}
#endif
vec3 normal(vec3 p) { vec2 e = vec2(.0006, -.0006); return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x + e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x); }
vec2 march(vec3 a, vec3 d, int n) { float t = .004, m = 0.; for (int i = 0; i < 130; i++) { if (i >= n) break; vec2 h = map(a + d * t); m = h.y; if (h.x < .0004 * t + .00015) return vec2(t, m); t += h.x * .86; if (t > 14.) break; } return vec2(-1., 0.); }
// Random numbers that spread themselves out evenly from frame to frame, so the grain clears several times faster.
const float STEP[12] = float[12](.6180340, .4142136, .7320508, .2360680, .6457513, .3166248, .6055513, .1231056, .3588989, .7958315, .3851648, .5677644);
uint rs; int draw_; float rnd() { rs = rs * 747796405u + 2891336453u; uint w = ((rs >> ((rs >> 28u) + 4u)) ^ rs) * 277803737u; float v = float((w >> 22u) ^ w) / 4294967295.; return draw_ < 12 ? fract(v + STEP[draw_++] * seed) : fract(v + seed * .7548777); }
vec3 ball() { float z = rnd() * 2. - 1., a = rnd() * 6.2831853, r = sqrt(max(0., 1. - z * z)); return vec3(r * cos(a), r * sin(a), z); }
const vec3 KEY = vec3(-.4480, .6517, .6110);      // where the big softbox hangs
// the photographer's studio around the watch: a large softbox, a tall strip, a warm bounce card and black flags between them.
// Metal has no colour of its own, so this is what you see in it.
vec3 studio(vec3 d) {
  vec3 c = mix(vec3(.010, .012, .016), vec3(.07, .085, .11), smoothstep(-.5, 1., d.y));
  vec3 u = normalize(cross(KEY, vec3(0., 1., 0.))), w = cross(u, KEY); float f = dot(d, KEY);
  if (f > 0.) { vec2 q = abs(vec2(dot(d, u), dot(d, w)) / f); c += vec3(4.6, 4.9, 5.3) * smoothstep(.36, .27, q.x) * smoothstep(.27, .19, q.y) * (1.15 - .9 * dot(q, q)); }
  c += vec3(2.5, 2.7, 3.0) * smoothstep(.62, .67, d.x) * smoothstep(.83, .78, d.x) * smoothstep(-.55, -.4, d.y) * smoothstep(.75, .55, d.y) * step(-.2, d.z);
  c += vec3(1.0, .62, .36) * .7 * smoothstep(-.45, -.62, d.y) * smoothstep(.9, .2, abs(d.x)) * smoothstep(-.1, .3, d.z);
#ifdef WATCH
  float t = d.y + d.x * .5; c += vec3(.62, .67, .75) * smoothstep(.35, .8, d.z) * smoothstep(-.09, .13, t) * smoothstep(.6, .2, t);      // a card beside the lens: the soft sweep over flat steel
#endif
  return c;
}
vec3 lampSeen(vec3 a, vec3 d, float far) { float t = clamp(dot(lamp - a, d), 0., far); float q = length(a + d * t - lamp); return vec3(.55, .82, 1.) * glow * (.0022 / (q * q + .0009) + .010 / (q * q * 6. + .25)); }
vec3 paint(vec3 p, float m) {
#ifdef WATCH
  vec2 g2 = p.xy - C.xy; float gr = length(g2), ray = .5 + .5 * pow(abs(cos(atan(g2.x, g2.y) - 2.2 + lamp.x * .5)), 3.);
#if STYLE == 6
  if (gr < .6) g2 = rot(wheel) * g2;
#endif
  vec3 ink = pow(texture(art, vec2(.5 + g2.x * .5, .5 - g2.y * .5)).rgb, vec3(2.2)), base;
  if (m < 1.5) base = METAL * .02; else if (m < 2.5) base = ink; else if (m < 3.5) base = vec3(.006, .022, .13); else if (m < 5.5) base = vec3(.02, .022, .026);
  else if (m < 6.5) base = ink * (STYLE == 6 ? 1. : .55 + .95 * ray); else if (m < 7.5) base = vec3(.62, .72, .68); else if (m < 8.5) base = METAL * .05 * (.86 + .28 * fract(sin(floor(p.y * 900.) * 12.9) * 43758.5));
  else if (m < 9.5) base = ink; else if (m < 10.5) { vec2 k = vec2(p.x - C.x, p.y); base = STYLE == 2 ? vec3(.012) : STYLE == 5 ? vec3(.018, .02, .03) : STYLE == 6 ? vec3(.03, .012, .008) : vec3(.075, .028, .012); vec2 e = abs(fract(k * vec2(3.4 + 3. * abs(k.x), 10.) + vec2(floor(k.y * 10.) * .5 + .12 * sin(k.y * 31.), .07 * sin(k.x * 23.))) - .5); if (STYLE != 2) { float side = smoothstep(.12, .3, abs(k.x)); float ed = length(max(e - vec2(.3), 0.)); base *= .8 + .45 * smoothstep(.2, .02, ed) * (1. - .35 * side) + .12 * sin(k.x * 90. + sin(k.y * 70.) * 2.) * sin(k.y * 110.); if (abs(abs(k.x) - .385) < .006 && fract(k.y * 15.) < .62) base = vec3(.3, .22, .14); } }
  else if (m < 11.5) base = vec3(.10, .065, .022); else if (m < 12.5) base = vec3(.4, .005, .035); else if (m < 13.5) base = vec3(.016); else if (m < 14.5) base = vec3(.09, .03, .012) * (.7 + .5 * sin(gr * 260. + sin(atan(g2.x, g2.y) * 9.) * 3.)); 
  else if (m < 15.5) { vec2 e = fract(p.xy * 17.) - .5; base = mix(vec3(.05), METAL * .16, .4 + .6 * abs(sin(atan(e.x, e.y) * 2. + length(e) * 7.))); } else base = vec3(.85);
#else
  vec3 base = m < 1.5 ? vec3(.05, .055, .06) : m < 2.5 ? vec3(.02, .024, .03) : m < 3.5 ? vec3(.06, .3, .55) : m < 4.5 ? vec3(.022, .024, .028) : vec3(.036, .038, .042);
#endif
  return base;
}
// how a surface treats light: x is how much it mirrors head-on, y how rough it is
vec2 finish(float m) {
#ifdef WATCH
  return m < 1.5 ? vec2(.94, .012) : m < 2.5 ? vec2(.05, .008) : m < 3.5 ? vec2(.8, .03) : m < 5.5 ? vec2(.0, 1.) : m < 6.5 ? vec2(.045, .10) : m < 7.5 ? vec2(.03, .3) : m < 8.5 ? vec2(.86, .10) : m < 9.5 ? vec2(.03, .2) : m < 10.5 ? vec2(.035, .30) : m < 11.5 ? vec2(.88, .07) : m < 12.5 ? vec2(.16, .01) : m < 13.5 ? vec2(.055, .05) : m < 14.5 ? vec2(.05, .03) : m < 15.5 ? vec2(.55, .22) : vec2(.06, .02);
#else
  return m < 1.5 ? vec2(.93, .015) : m > 3.5 && m < 4.5 ? vec2(.10, .02) : vec2(0., 1.);
#endif
}
vec3 metal(float m) {
#ifdef WATCH
  return m < 1.5 || (m > 7.5 && m < 8.5) || (m > 14.5 && m < 15.5) ? METAL : m > 2.5 && m < 3.5 ? vec3(.04, .12, .62) : m > 10.5 && m < 11.5 ? vec3(1., .74, .36) : vec3(1.);
#else
  return vec3(1.);
#endif
}
bool open(vec3 p, vec3 d, float far) { vec2 h = march(p, d, 60); return h.x < 0. || h.x > far; }
/** One ray of light followed backwards from your eye: up to five surfaces, with real shadows and light bounced off everything nearby. */
vec3 seen(vec3 a, vec3 d) {
  vec3 c = vec3(0.), through = vec3(1.), start = a; float first = 14.;
#ifdef WATCH
  // the domed glass goes on top: part of the light bounces off it before reaching the dial
  { float t = (.15 - a.z) / d.z; vec3 g = a + d * t, q = g - C; float e = length(q.xy); if (e < .685) { vec3 n = normalize(vec3(q.xy * .34, 1.)), v = reflect(d, n); float f = .022 + .9 * pow(1. - max(dot(n, -d), 0.), 5.) + .05 * smoothstep(.62, .685, e); c += (studio(v) + lampSeen(g, v, 14.)) * f; through *= 1. - f; } }
#endif
  for (int k = 0; k < 5; k++) {
    vec2 h = march(a, d, k == 0 ? 130 : 80); float far = h.x < 0. ? 14. : h.x; if (k == 0) first = far;
    c += through * lampSeen(a, d, far) * (k == 0 ? .16 : 1.);
    if (h.x < 0.) { c += through * studio(d); break; }
    vec3 p = a + d * h.x, n = normal(p), base = paint(p, h.y), b = p + n * .004; vec2 fin = finish(h.y); float m = h.y;
    // straight from the softbox, aimed at a random point on it, which is what makes shadows sharp near and soft far
    vec3 key = normalize(KEY + ball() * .17), light = vec3(0.); float nk = dot(n, key); if (nk > 0. && open(b, key, 5.)) light += vec3(2.0, 2.1, 2.25) * nk;
    vec3 l = lamp + ball() * .05 - p; float d2 = dot(l, l); l /= sqrt(d2); float nl = dot(n, l); if (nl > 0. && k < 2 && open(b, l, sqrt(d2) - .03)) light += vec3(.5, .8, 1.) * glow * 2.2 * nl / (d2 + .3);
    // and light arriving from everywhere else: one ray in a random direction, picking up the colour of whatever it meets
    vec3 g = normalize(n + ball() * .999); if (k < 2) { vec2 e = march(b, g, 44); light += e.x < 0. || e.x > 2.5 ? min(studio(g), vec3(1.6)) * .75 : paint(b + g * e.x, e.y) * .5 + metal(e.y) * finish(e.y).x * .12; } else light += .12;
    vec3 body = base * light;
#ifdef WATCH
    if (m > 6.5 && m < 7.5) body += vec3(.02, .055, .05);
    if (m > 4.5 && m < 5.5) { float q = length((p.xy - C.xy - vec2(-.35, -.15)) * vec2(.8, 1.)); body += vec3(.012, .055, .11) * exp(-q * q * 1.1) * min(dot(light, vec3(.5)), 1.); }
#else
    if (m > 2.5 && m < 3.5) body += vec3(.06, .38, .8);
    if (m > 4.5) { float q = length((p.xy - C.xy - vec2(-.35, -.15)) * vec2(.8, 1.)); body += vec3(.01, .05, .1) * exp(-q * q * 1.1) * min(dot(light, vec3(.5)), 1.); }
#endif
    float mirror = fin.x <= 0. ? 0. : fin.x + (1. - fin.x) * pow(1. - max(dot(n, -d), 0.), 5.) * (1. - fin.y * 2.);
    c += through * body * (1. - mirror * .8); through *= mirror * metal(m); if (max(through.r, max(through.g, through.b)) < .015) break;
    vec3 j = ball() * fin.y;
#ifdef WATCH
    if (m > 7.5 && m < 8.5) j *= vec3(.12, 1.9, .5);      // brushed steel smears reflections across the grain
    if (m > 5.5 && m < 6.5) { vec2 q = normalize(p.xy - C.xy + .0001); j = vec3(-q.y, q.x, 0.) * dot(j, vec3(1.)) * 2.4 + j * .2; }      // a sunburst dial, brushed outward from the middle
#endif
    d = normalize(reflect(d, n) + j); if (dot(d, n) < .01) d = normalize(d + n * (.02 - dot(d, n))); a = b;
  }
#ifdef WATCH
  c *= mix(1., .12, smoothstep(1.15, 2.6, abs((start + (first < 13. ? first : 6.) * normalize(C - start)).y - C.y)));
#endif
  return c;
}
void main() {
  rs = uint(gl_FragCoord.x) * 1973u + uint(gl_FragCoord.y) * 9277u * 7919u; draw_ = 0;
  vec3 eye = C + vec3(0., .42, 5.2), f = normalize(C - eye), x = normalize(cross(f, vec3(0., 1., 0.))), y = cross(x, f), c = vec3(0.);
  for (float i = 0.; i < aa; i++) {
    draw_ = i < .5 ? 0 : 12;
    vec2 uv = (gl_FragCoord.xy - .5 + vec2(rnd(), rnd()) - size * (.5 + shift)) / (min(size.x, size.y) * zoom);
    vec3 s = max(seen(eye, normalize(f * 5.2 + x * uv.x + y * uv.y)), 0.) * .92; c += (s * (2.51 * s + .03)) / (s * (2.43 * s + .59) + .14);
  }
  c = pow(clamp(c / aa, 0., 1.), vec3(.4545)); vec2 v = gl_FragCoord.xy / size - .5; o = vec4(c * (1. - dot(v, v) * .7), 1.);
}`;
// Each frame follows only a few rays per dot, so this pass averages many frames into one clean picture. Where something has moved, the old picture
// is held to colours seen nearby right now, so hands and gears don't leave trails.
const MIX = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D now, old; uniform float keep, hold;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy), top = textureSize(now, 0) - 1; vec3 c = texelFetch(now, p, 0).rgb, h = texelFetch(old, p, 0).rgb, m = vec3(0.), v = vec3(0.);
  if (hold > .5) { for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { vec3 s = texelFetch(now, clamp(p + ivec2(i, j), ivec2(0), top), 0).rgb; m += s; v += s * s; } m /= 25.; v = sqrt(max(v / 25. - m * m, 0.)) * 1.25 + .012; h = clamp(h, m - v, m + v); }
  o = vec4(mix(c, h, keep), 1.);
}`;
const SHOW = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D now; uniform vec2 size;
void main() { vec2 e = 1. / size, u = gl_FragCoord.xy * e; vec3 c = texture(now, u).rgb, b = (texture(now, u + vec2(e.x, 0.)).rgb + texture(now, u - vec2(e.x, 0.)).rgb + texture(now, u + vec2(0., e.y)).rgb + texture(now, u - vec2(0., e.y)).rgb) * .25; o = vec4(c + clamp((c - b) * .35, -.04, .04) + fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) / 255. - .002, 1.); }`;
export class Scene {
  constructor(canvas) { this.canvas = canvas; this.scale = 1; this.light = [-0.7, 0.8]; this.aim = [-0.7, 0.8]; this.still = false; this.slow = 0; this.on = false; this.quality = 'balanced'; }
  /** False when this device can't run it; the sleep screen then keeps its soft glow. */
  setup(face = "diver") {
    if (this.bad) return false; if (this.gl && this.face === face) return true;
    const gl = this.gl || this.canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!gl) return !(this.bad = true);
    const part = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
    const make = (frag) => { const p = gl.createProgram(); for (const x of [part(gl.VERTEX_SHADER, VERT), part(gl.FRAGMENT_SHADER, frag)]) { gl.attachShader(p, x); gl.deleteShader(x); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); if (gl.getProgramParameter(p, gl.LINK_STATUS)) return p; this.why = gl.getProgramInfoLog(p); return null; };
    if (!this.gl) {
      this.deep = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float");
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      this.mix = make(MIX); this.show = make(SHOW); if (!this.mix || !this.show) return !(this.bad = true);
    }
    const prog = make(FRAG(face)); if (!prog) return !(this.bad = true); if (this.prog) gl.deleteProgram(this.prog); this.prog = prog; gl.useProgram(prog);
    this.u = Object.fromEntries(["size", "shift", "hands", "lamp", "glow", "zoom", "aa", "art", "wheel", "run", "seed"].map((n) => [n, gl.getUniformLocation(prog, n)]));
    if (!this.gl) this.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.stop(); this.bad = true; this.onLost?.(); });
    this.gl = gl; this.face = face; this.day = -1; this.count = 0; return true;
  }
  /** How hard the clock works: rays per dot and the share of dots drawn. */
  static TIERS = { low: { rays: 1, scale: 0.6 }, balanced: { rays: 2, scale: 0.85 }, high: { rays: 4, scale: 1 } };
  point(x, y) { this.aim = [x * 2 - 1, 1 - y * 2]; }
  /** The printing: minute marks, numerals, the name, today's date, tonight's moon. */
  print(now) {
    if (this.face === "wire" || this.day === now.getDate()) return; this.day = now.getDate();
    const S = 2048, k = S / 2, c = document.createElement("canvas"), x = c.getContext("2d"), { gl, face } = this, turn = Math.PI * 2; c.width = c.height = S; x.translate(k, k); x.scale(k, k); x.textAlign = "center"; x.textBaseline = "middle";
    const LOOK = { diver: ["#123a72", "#f2f5f7", "#0c1a33"], porthole: ["#17191c", "#e9edf0", "#111"], octagon: ["#2d5474", "#f2f5f7", "#333"], dress: ["#ddd3bd", "#1d2440", "#eee6d4"], tourbillon: ["#d9dcdd", "#23262b", "#d9dcdd"], roulette: ["#4a1c10", "#e9c877", "#140807"] }, [dial, ink, bezel] = LOOK[face];
    const spin = (a, f) => { x.save(); x.rotate(a); f(); x.restore(); }, disc = (r, fill, at = [0, 0]) => { x.fillStyle = fill; x.beginPath(); x.arc(...at, r, 0, turn); x.fill(); };
    // letters are drawn at a hundred times the size and shrunk, because browsers won't set type smaller than a dot
    const text = (t, px, py, size, font = '600 S "Public Sans", Arial, sans-serif', gap = 0) => { x.save(); x.translate(px, py); x.scale(0.01, 0.01); x.font = font.replace("S", `${size * 100}px`); x.letterSpacing = `${gap * 100}px`; x.fillText(t, 0, 0); x.restore(); };
    const marks = (from, long, short, wide = 0.005) => { for (let i = 0; i < 60; i++) spin((i / 60) * turn, () => x.fillRect(-(i % 5 ? wide / 2 : wide), -from, i % 5 ? wide : wide * 2, i % 5 ? short : long)); }, name = '400 S "Michroma", "Eurostile", sans-serif', old = '500 S "Playfair Display", "Times New Roman", serif';
    x.fillStyle = bezel; x.fillRect(-1, -1, 2, 2); disc(0.7, dial); x.fillStyle = ink;
    const day = (at) => { x.fillStyle = "#f4f4f1"; x.fillRect(at - 0.056, -0.064, 0.112, 0.128); x.fillStyle = "#16181b"; text(this.day, at, 0.004, 0.08, '700 S "Public Sans", Arial, sans-serif'); };
    if (face === "diver") {
      marks(0.668, 0.034, 0.024); x.fillStyle = "#e6eaee"; for (let i = 0; i < 60; i++) if (i % 10 && (i < 15 || i % 5 === 0)) spin((i / 60) * turn, () => x.fillRect(-(i % 5 ? 0.004 : 0.008), -0.87, i % 5 ? 0.008 : 0.016, i % 5 ? 0.075 : 0.13));
      for (const n of [10, 20, 30, 40, 50]) spin((n / 60) * turn, () => text(n, 0, -0.795, 0.135, '700 S "Public Sans", Arial, sans-serif')); x.beginPath(); x.moveTo(-0.075, -0.868); x.lineTo(0.075, -0.868); x.lineTo(0, -0.725); x.fill();
      x.fillStyle = ink; text("SMOSES", 0, -0.27, 0.058, name); text("LIVE NEWS", 0, -0.205, 0.028); text("LISTENS  ·  READS  ·  WATCHES", 0, 0.27, 0.026); day(0.545);
    } else if (face === "porthole") marks(0.684, 0.03, 0.018);
    else if (face === "octagon") { marks(0.672, 0.045, 0.028); text("SMOSES", 0, -0.29, 0.056, name); text("AUTOMATIC NEWS", 0, 0.27, 0.027, undefined, 0.004); day(0.53); }
    else if (face === "dress") {
      marks(0.672, 0.024, 0.014, 0.0035); ["XII", "I", "II", "III", "IIII", "V", "", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => spin((i / 12) * turn, () => text(n, 0, -0.545, 0.135, old))); text("Smoses", 0, -0.25, 0.082, old);
      // the moon as it is tonight: 0 is new, a half is full
      const age = ((((now - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530588) + 29.530588) % 29.530588 / 29.530588, m = [0, 0.33]; disc(0.152, "#0b1a44", m); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.03 + 0.115 * Math.sqrt(i / 26); disc(i % 4 ? 0.0022 : 0.004, "#e8cf8a", [Math.sin(a) * r, 0.33 + Math.cos(a) * r]); }
      disc(0.088, "#1c2b57", m); x.fillStyle = "#f0d58c"; x.beginPath(); const wax = age < 0.5, side = wax ? 1 : -1, bulge = Math.cos(age * turn) * 0.088; x.arc(0, 0.33, 0.088, -Math.PI / 2, Math.PI / 2, !wax); x.ellipse(0, 0.33, Math.abs(bulge), 0.088, 0, Math.PI / 2, -Math.PI / 2, bulge * side > 0 ? wax : !wax); x.fill();
    } else if (face === "tourbillon") {
      x.strokeStyle = "rgba(60,66,74,.34)"; x.lineWidth = 0.0022; for (let i = 0; i < 72; i++) spin((i / 72) * turn, () => { x.beginPath(); x.arc(0.24, 0, 0.24, 0, turn); x.stroke(); });      // engine turning
      disc(0.0, dial); x.lineWidth = 0.13; x.strokeStyle = dial; x.beginPath(); x.arc(0, 0, 0.615, 0, turn); x.stroke(); disc(0.15, dial, [0, -0.29]); x.fillStyle = ink; marks(0.672, 0.026, 0.016, 0.0035); text("Smoses", 0, -0.31, 0.078, old); text("TOURBILLON", 0, -0.235, 0.026, undefined, 0.006);
    } else {
      const order = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26], step = turn / 37, wedge = (i, from, to, fill) => { x.fillStyle = fill; x.beginPath(); x.arc(0, 0, to, (i - 0.5) * step - Math.PI / 2, (i + 0.5) * step - Math.PI / 2); x.arc(0, 0, from, (i + 0.5) * step - Math.PI / 2, (i - 0.5) * step - Math.PI / 2, true); x.fill(); };
      order.forEach((n, i) => { const f = n === 0 ? "#0e7a3c" : i % 2 ? "#b3121d" : "#101113"; wedge(i, 0.39, 0.515, f); wedge(i, 0.515, 0.6, f); x.fillStyle = "#fff"; spin(i * step, () => text(n, 0, -0.553, 0.058, '700 S "Public Sans", Arial, sans-serif')); });
      for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? "#5b2413" : "#7a3a1c"; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 0.39, (i / 16) * turn, ((i + 1) / 16) * turn); x.fill(); } x.fillStyle = ink; for (let i = 0; i < 12; i++) spin((i / 12) * turn, () => { x.save(); x.translate(0, -0.8); x.rotate(-(i / 12) * turn); text(i || 12, 0, 0, 0.115, old); x.restore(); }); for (let i = 0; i < 60; i++) if (i % 5) spin((i / 60) * turn, () => x.fillRect(-0.003, -0.735, 0.006, 0.018));
    }
    gl.bindTexture(gl.TEXTURE_2D, (this.tex ??= gl.createTexture())); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.uniform1i(this.u.art, 0);
  }
  /** Where the moving parts are at this instant. Everything comes from the time itself, so nothing drifts. */
  works(now) {
    const turn = Math.PI * 2, t = now.getTime() / 1000, s = t % 60, swing = Math.sin(t * turn * 2.5) * 2.4;      // a balance wheel swinging five beats a second
    if (this.face !== "roulette") return { wheel: ((t % 600) / 600) * turn * 10, run: [(Math.floor(s * 5) / 5 / 60) * turn, swing, 0, 0] };
    // each minute the ball runs against the wheel, slows, drops into one of the 37 pockets and rides round until it's lifted out
    const wheel = (x) => -(((x % 14) / 14) * turn), base = t - s, pocket = Math.floor(Math.abs(Math.sin(Math.floor(t / 60) * 91.7) * 43758.5) % 37) * (turn / 37), land = 13, ride = (x) => wheel(base + x) * -1 + pocket;
    const fall = Math.min(1, Math.max(0, (s - land + 1.4) / 1.4)), hop = fall < 1 ? Math.abs(Math.sin(fall * Math.PI * 3)) * (1 - fall) * 0.05 : 0;
    return { wheel: -wheel(t), run: [0, swing, s < land ? ride(land) - 0.32 * (land - s) ** 2 - 0.45 * (land - s) : ride(s), s > 58.6 ? 9 : 0.648 - 0.2 * fall ** 2 + hop] };
  }
  start(face) { if (!this.setup(face)) return false; cancelAnimationFrame(this.frame); this.on = true; this.last = 0; this.minute = -1; this.frame = requestAnimationFrame((t) => this.tick(t)); return true; }
  stop() { this.on = false; cancelAnimationFrame(this.frame); }
  tick(t) {
    if (!this.on) return;
    this.frame = requestAnimationFrame((n) => this.tick(n));
    const now = new Date();
    if (this.still) {      // a new picture each minute, built up a little at a time so an old computer never strains
      if (now.getMinutes() !== this.minute || this.wide !== innerWidth) { this.minute = now.getMinutes(); this.wide = innerWidth; this.count = 0; this.at = now; }
      if (this.count >= 60 || t - this.last < 260) return; this.last = t; return this.draw(this.at, 1, false);
    }
    if (t - this.last < 31) return;
    const took = this.last ? t - this.last : 0; this.last = t; this.onFrame?.(took);
    // too slow for this device: fewer dots first, then one careful picture a minute, which costs almost nothing
    // quality: Low keeps the clock light on older machines, High lets fast graphics chips take more rays per dot
    const cap = Scene.TIERS[this.quality] || Scene.TIERS.balanced; this.rays = Math.min(this.rays || 1, cap.rays); this.scale = Math.min(this.scale, cap.scale);
    if (took > 60) { if (++this.slow > 6) { this.slow = 0; if (this.scale > 0.5 && took < 170) this.scale *= 0.8; else { this.still = true; this.scale = 0.8; this.count = 0; } } } else { this.slow = Math.max(0, this.slow - 0.5); if (took < 40) this.rays = Math.min(cap.rays, (this.rays || 1) + 0.01); }
    if (took > 45) this.rays = Math.max(1, (this.rays || 1) - 0.25);
    for (const i of [0, 1]) this.light[i] += (this.aim[i] - this.light[i]) * 0.12;
    this.draw(now, Math.floor(this.rays || 1), true);
  }
  draw(now, aa, moving) {
    const { gl, u, canvas } = this, wide = innerWidth > innerHeight * 1.1, box = canvas.getBoundingClientRect(), dots = Math.min(1, Math.sqrt((moving ? 1.3e6 : 1.1e6) / (box.width * box.height * devicePixelRatio ** 2))) * devicePixelRatio * this.scale;
    const w = Math.max(2, Math.round(box.width * dots)), h = Math.max(2, Math.round(box.height * dots)); if (canvas.width !== w || canvas.height !== h || !this.pads) { canvas.width = w; canvas.height = h; this.paper(w, h); }
    gl.useProgram(this.prog); this.print(now); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex || null); gl.viewport(0, 0, w, h); gl.uniform2f(u.size, w, h);
    const shift = wide ? [0.2, 0.0] : [0, -0.03], zoom = this.face !== "wire" ? (wide ? 0.36 : 0.37) : wide ? 0.33 : 0.36; gl.uniform2f(u.shift, ...shift); gl.uniform1f(u.zoom, zoom); gl.uniform1f(u.aa, aa);
    const beat = this.face === "wire" ? 1000 : 8, s = now.getSeconds() + Math.floor((now.getMilliseconds() / 1000) * beat) / beat, m = now.getMinutes() + s / 60, hr = (now.getHours() % 12) + m / 60, turn = Math.PI * 2;
    gl.uniform3f(u.hands, (hr / 12) * turn, (m / 60) * turn, moving || this.whole ? (s / 60) * turn : -99); gl.uniform1f(u.seed, (this.n = ((this.n || 0) + 1) % 65000));
    const works = this.works(now); gl.uniform1f(u.wheel, works.wheel); gl.uniform4f(u.run, ...works.run);
    const k = Math.min(w, h) * zoom; gl.uniform3f(u.lamp, ((this.light[0] / 2 - shift[0]) * w) / k, 1.012 + ((this.light[1] / 2 - shift[1]) * h) / k, 0.85); gl.uniform1f(u.glow, 1);
    const [cur, a, b] = this.pads, go = (to) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.drawArrays(gl.TRIANGLES, 0, 3); }, use = (unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); };
    go(cur.f); gl.useProgram(this.mix); use(0, cur.t); use(1, a.t); const at = (p, n) => gl.getUniformLocation(p, n); gl.uniform1i(at(this.mix, "now"), 0); gl.uniform1i(at(this.mix, "old"), 1); gl.uniform1f(at(this.mix, "keep"), this.count ? Math.min(this.count / (this.count + 1), moving ? 0.94 : 1) : 0); gl.uniform1f(at(this.mix, "hold"), moving ? 1 : 0); go(b.f);
    gl.useProgram(this.show); use(0, b.t); gl.uniform1i(at(this.show, "now"), 0); gl.uniform2f(at(this.show, "size"), w, h); go(null); this.pads = [cur, b, a]; this.count++;
  }
  /** Off-screen pictures to average into. */
  paper(w, h) {
    const { gl } = this; for (const p of this.pads || []) { gl.deleteTexture(p.t); gl.deleteFramebuffer(p.f); }
    this.pads = [0, 1, 2].map((i) => { const t = gl.createTexture(), f = gl.createFramebuffer(), deep = i && this.deep; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, deep ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, deep ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f }; }); this.count = 0; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
}
