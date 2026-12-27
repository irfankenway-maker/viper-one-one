// What the ground looks like inside the big places: airport, stadium, power station, railway, cathedral square, hotel. Shader text only.
import { ZONES, AIR, LM } from './layout.js';
const F = (v) => v.toFixed(1), W = LM.bowl;
export const TRACKS = Array.from({ length: 10 }, (_, i) => 1826 + i * 11.4);                       // the tracks in the station, z of each
export const ZONE_GLSL = /* glsl */`
const vec4 ZR[${ZONES.length}] = vec4[${ZONES.length}](${ZONES.map((z) => `vec4(${[z.x0, z.x1, z.z0, z.z1].map(F).join()})`).join()});
vec3 tex2(float k, vec2 q) { return texture(tilesC, vec3(q, k)).rgb; }
vec3 slabs(vec2 p, float s, vec2 fw) { vec2 g = abs(fract(p / s) - .5) * s; vec2 id = floor(p / s); return tex2(1., p / 9.) * 1.75 * (.93 + .14 * gh(id)) * (1. - .28 * max(ln(g.x - s * .5, .06, fw.x), ln(g.y - s * .5, .06, fw.y))); }
// runway, taxiways, apron
void airport(vec2 p, float sd, vec2 fw, float f1, inout vec3 c, inout vec3 bn, inout float ro, inout vec3 em) {
  float big = tex2(2., p / 530.).r, x = p.x - (${F(AIR.run)}), y = p.y - 1440., ax = abs(x), ay = abs(y), tx = abs(p.x - (${F(AIR.taxi)}));
  vec3 gr = mix(tex2(8., p / 9.), tex2(8., p.yx / 41.), .5) * vec3(.80, .90, .52) * (.7 + .6 * big); c = gr; ro = .95; bn = texture(tilesN, vec3(p / 9., 8.)).xyz * 2. - 1.;
  vec3 asp = tex2(0., p / 7.) * (.75 + .5 * big); float cn = abs(fract((p.y - 520.) / 306.) - .5) * 306., link = step(p.x, ${F(AIR.taxi)}) * step(0., x) * (1. - smoothstep(11., 11. + f1, 153. - cn));
  float tw = max(1. - smoothstep(12., 12. + f1, tx), link) * step(ay, 975.); if (p.x > ${F(AIR.taxi)} && p.x < ${F(AIR.x0 + 370)}) tw = max(tw, 1. - smoothstep(11., 11. + f1, 153. - cn));
  c = mix(c, asp * .95, tw); ro = mix(ro, .82, tw); c = mix(c, vec3(.62, .44, .05), tw * max(ln(tx, .15, fw.x), tx > 14. ? ln(153. - cn, .15, fw.y) : 0.)); c = mix(c, vec3(.55, .40, .05), tw * ln(tx - 11.2, .12, fw.x) * .8);
  if (ax < 31. && ay < 985.) { float in_ = 1. - smoothstep(23., 23. + f1, ax); vec3 r = asp * mix(1.15, .72 + .12 * tex2(0., p / vec2(2.1, 60.)).r, in_); float rub = smoothstep(13., 2., abs(ax - 5.)) * smoothstep(560., 820., ay) * (1. - smoothstep(880., 960., ay)); r *= 1. - .55 * rub; 
    float m = ln(x, .45, fw.x) * step(abs(fract(y / 50.) - .5), .3) * step(ay, 880.); m = max(m, ln(ax - 22.2, .45, fw.x)); float k = step(925., ay) * step(ay, 957.); m = max(m, k * smoothstep(.27, .24, abs(fract(ax / 3.6) - .5)) * step(1.8, ax) * step(ax, 21.)); 
    float tz = 957. - ay; m = max(m, step(abs(ax - 9.), 4.) * step(300., tz) * step(tz, 345.)); for (int i = 0; i < 3; i++) { float q = tz - 150. - 150. * float(i) - (i > 0 ? 150. : 0.); m = max(m, step(0., q) * step(q, 23.) * step(abs(ax - 9.), 3.8 - float(i) * .7)); }
    c = mix(r, vec3(.66), m * (1. - .45 * rub) * .92 * step(ay, 960.)); ro = .8; bn *= .4; em += vec3(1., .75, .45) * step(abs(ax - 24.5), .25 + f1 * .5) * step(abs(fract(y / 60.) - .5), .006 + f1 / 120.) * .8; }
  else if (p.x > -3425. && p.x < -3040. && ay < 960.) { c = slabs(p, 7.5, fw) * (.72 + .5 * big); float oil = tex2(2., p / 37.).r; c *= .82 + .3 * oil; ro = .8; bn = vec3(0., 0., 1.); float gl = ln(p.x + 3392., .15, fw.x); if (p.y > 1130. && p.y < 1900.) { gl = max(gl, ln(abs(fract((p.y - 1130.) / 70.) - .5) * 70., .15, fw.y) * step(-3390., p.x) * step(p.x, -3166.)); } if (p.y < 1090.) { vec2 g = abs(fract((p - vec2(-3400., 520.)) / vec2(60., 80.)) - .5) * vec2(60., 80.); gl = max(gl, .7 * ln(g.y - 40., .15, fw.y) * step(-3392., p.x) * step(p.x, -3190.)); } c = mix(c, vec3(.62, .44, .05), gl * .9); }
  if (p.x > -3040. && ay < 985.) { float rx = abs(p.x - (${F(AIR.road)})); c = asp * 1.1; ro = .85; vec2 q = vec2(fract(p.x / 2.7) - .5, fract(p.y / 17.)); if (rx > 9.) c = mix(c, vec3(.55), ln(q.x * 2.7, .07, fw.x) * step(q.y, .31) * .8 * step(1190., p.y)); else { c *= .75; c = mix(c, vec3(.6), max(ln(rx, .08, fw.x) * step(abs(fract(p.y / 9.) - .5), .28), ln(rx - 6.6, .08, fw.x)) * .8); } }
  float way = abs(p.y - ${F(AIR.way)}); if (way < 11. && p.x > ${F(AIR.road)}) { c = asp * .8; c = mix(c, vec3(.6), max(ln(way, .1, fw.y), ln(way - 10., .08, fw.y))); ro = .8; }
  if (sd < 9.) { c = tex2(1., p / 6.) * 1.5; ro = .85; }
}
// a big yard that has been patched, driven on and stained for years, with painted bays in some parts
vec3 yard(vec2 p, vec2 fw, vec3 c) {
  vec2 id = floor(p / vec2(41., 27.)); float h = gh(id), f1 = max(fw.x, fw.y); c *= 1.15 + .55 * h; vec2 e = abs(fract(p / vec2(41., 27.)) - .5) * vec2(41., 27.); c *= 1. - .35 * max(ln(e.x - 20.5, .12, fw.x), ln(e.y - 13.5, .12, fw.y));
  float n = texture(noise3, vec3(p / 38., .2)).r, m = texture(noise3, vec3(p / 97., .7)).r; c *= mix(1., .80, smoothstep(.45, .80, n)); float tr = abs(p.y - 2040. + 26. * sin(p.x / 71.)); tr = min(tr, abs(p.y + 520. + 18. * sin(p.x / 53.))); c *= 1. - .35 * (smoothstep(1., .3, abs(tr - 1.6)) + smoothstep(1., .3, abs(tr - 5.4)));
  c = mix(c, tex2(8., p / 7.) * vec3(.75, .85, .48), smoothstep(.60, .80, m) * .4); vec2 b = floor(p / vec2(82., 54.)); if (gh(b + 5.) > .45) { vec2 q = fract(p / vec2(4.1, 54.)); float on = step(.12, q.y) * step(q.y, .42); c = mix(c, vec3(.58, .56, .50), .7 * max(ln((q.x - .5) * 4.1, .08, fw.x) * on, ln((q.y - .42) * 54., .1, fw.y))); } return c;
}
void zoneSurf(int z, vec2 p, vec2 fw, float f1, float big, inout vec3 c, inout vec3 bn, inout float ro, inout vec3 em) {
  if (z == 0) { // the plaza around the bowl and the car park
    vec2 d = p - vec2(${F(W.x)}, ${F(W.z)}); float a = atan(d.y, d.x), r = length(d / vec2(${F(W.rx)}, ${F(W.rz)})); 
    if (p.x > -968.) { c = tex2(0., p / 6.) * 1.3 * (.75 + .5 * big); vec2 q = vec2(fract(p.y / 2.7) - .5, fract((p.x + 968.) / 19.)); float b = ln(q.x * 2.7, .07, fw.y) * step(q.y, .29) * step(26., abs(p.y + 760.)); c = mix(c, vec3(.62), b * .75); ro = .85; float ln_ = ln(p.x + 966., .2, fw.x); c = mix(c, vec3(.6), ln_); }
    else { c = tex2(7., p / 3.6) * mix(vec3(1.15, 1.08, .98), vec3(.72, .70, .70), step(.5, fract(a * 28. / 6.28318)) * .7 + .3 * smoothstep(.02, 0., abs(fract(r * 9.) - .5) - .06)); ro = .75; bn = texture(tilesN, vec3(p / 3.6, 7.)).xyz * 2. - 1.; } }
  else if (z == 1) { // hard standing, gravel under the transformers
    c = yard(p, fw, slabs(p, 9., fw) * .85 * (.7 + .6 * big)); ro = .85; if (p.x < 2255. && p.x > 2052. && p.y > -616. && p.y < -566.) c = tex2(11., p / 5.) * .9; float y = max(ln(p.y + 562., .15, fw.y), ln(abs(p.y + 420.) - 0., .15, fw.y)); c = mix(c, vec3(.55, .42, .06), y * .7); }
  else if (z == 2) { // ballast, sleepers and rails; the goods yard
    if (p.y < 1946.) { c = tex2(11., p / 4.) * vec3(.62, .55, .48) * (.75 + .5 * big); ro = .95; float q = (p.y - ${F(TRACKS[0])}) / 11.4, n = floor(q + .5), o = abs(q - n) * 11.4; float in_ = step(-.5, n) * step(n, 9.5) * step(230., p.x); float sl = step(o, 1.3) * smoothstep(.34, .30, abs(fract(p.x / .65) - .5)); float nr = 1. - smoothstep(.05, .35, f1); c = mix(c, vec3(.17, .15, .13), in_ * mix(.35 * step(o, 1.3), sl, nr)); float rl = ln(o - .72, .045, fw.y); c = mix(c, vec3(.42, .40, .38), in_ * rl * mix(.6, 1., nr)); if (p.x > 230. && p.x < 470. && abs(fract(q) - .5) < .30 && q > 0. && q < 9.) { c = tex2(7., p / 3.) * .95; c = mix(c, vec3(.6, .5, .1), ln(abs(fract(q) - .5) - .27, .012, fw.y / 11.4)); } if (p.x < 200.) c = tex2(7., p / 3.6) * mix(1.05, .8, step(.5, fract((p.x + p.y) / 12.))); }
    else { c = mix(tex2(0., p / 6.) * 1.25, slabs(p, 6., fw) * .7, smoothstep(.42, .58, tex2(2., p / 210.).g)) * (.75 + .5 * big); c = yard(p, fw, c); ro = .85; c = mix(c, vec3(.55, .42, .06), max(ln(p.y - 1980., .12, fw.y), ln(p.y - 2150., .12, fw.y)) * .7); } }
  else if (z == 3) { // the cathedral square: a star in light and dark stone
    vec2 d = p - vec2(${F(LM.church.x)}, 735.); float a = atan(d.y, d.x), r = length(d); vec3 st = tex2(7., p / 2.6); float s = step(.5, fract(a * 8. / 6.28318 + .25 + (r < 26. ? .5 : 0.))); c = st * mix(vec3(1.25, 1.12, .95), vec3(.72, .62, .54), s * step(r, 52.)); c = mix(c, vec3(.75, .72, .66), ln(r - 26., .6, f1) + ln(r - 52., .6, f1)); ro = .7; bn = texture(tilesN, vec3(p / 2.6, 7.)).xyz * 2. - 1.; }
  else { // lawns and terraces of the hotel
    float w = min(abs(length(p - vec2(1190., -300.)) - 74.), abs(length(p - vec2(1190., -300.)) - 112.)); c = tex2(8., p / 9.) * vec3(.58, .95, .46) * (.7 + .6 * big); c = mix(c, tex2(7., p / 3.) * 1.15, smoothstep(3.2, 2.9, w)); if (p.y > -290.) c = mix(c, tex2(7., p / 3.) * vec3(1.25, 1.1, .9), step(abs(p.x - 1190.), 90.)); ro = .85; }
}`;
