// 3D scenery, part 2: the WebGL2 renderer behind the 2D game canvas. It draws one scene of scenes.js with a perspective camera
// placed so that the plane z = 0 lands exactly on the 2D camera's pixels: a fighter drawn by the 2D canvas stands on the 3D stage, and
// everything behind it moves with true parallax. Presentation only: it is handed plain numbers and never touches the sim.
// createBackdrop returns null when WebGL2 is missing or a shader fails; the game then draws its flat stage as before.
import { meshBuilder, matIdentity, matMul, matPlace, matPerspective, matOrtho, matLookAt, linColor, MESH_STRIDE } from './mesh.js';
import { SCENES } from './scenes.js';
import { ITEM_MODELS } from './props.js';

const BD_FOV = 38 * Math.PI / 180, BD_SHADOW = 1024, BD_LIGHTS = 6, BD_GROUND = 612, BD_CENTRE = 800;   // BD_GROUND / BD_CENTRE: scene (0, 0) in world units (the main stage's top centre)

const BD_COMMON = `#version 300 es
precision highp float; precision highp int;
uniform vec3 uZenith, uMid, uHorizon, uBelow, uSunDir, uSunCol, uNebula; uniform vec4 uSky; uniform vec3 uDiscDir; uniform float uTime, uExposure, uDirect; uniform vec2 uRes;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
vec3 skyBase(vec3 d) {
  vec3 c = d.y > 0. ? mix(mix(uHorizon, uMid, smoothstep(0., .22, d.y)), uZenith, smoothstep(.14, .75, d.y)) : mix(uHorizon, uBelow, smoothstep(0., -.22, d.y));
  float s = max(dot(d, uSunDir), 0.); return c + uSunCol * (pow(s, 6.) * .10 + pow(s, 60.) * .22);
}
vec3 finish(vec3 c) {   // exposure, filmic curve, soft vignette, gamma, a little dither against banding
  if (uDirect < .5) return min(c * uExposure, vec3(24.));   // the post pass finishes the picture
  vec2 q = gl_FragCoord.xy / uRes - .5; c *= uExposure * (1. - dot(q, q) * .55);
  c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.);
  return pow(c, vec3(1. / 2.2)) + (hash(gl_FragCoord.xy) - .5) / 255.;
}`;

const BD_SKY_VS = `#version 300 es
in vec2 aQ; out vec2 vQ; void main() { vQ = aQ; gl_Position = vec4(aQ, .99999, 1.); }`;
const BD_SKY_FS = BD_COMMON + `
in vec2 vQ; out vec4 o; uniform vec2 uTan; uniform vec3 uAurora; uniform float uBands;
void main() {
  vec3 d = normalize(vec3(vQ * uTan, -1.)); vec3 c = skyBase(d);
  float disc = smoothstep(uSky.x, uSky.x + .0006, dot(d, uDiscDir)); c += uSunCol * pow(max(dot(d, uDiscDir), 0.), 24.) * .3 * step(uSky.x, 1.); 
  if (uSky.y > 0.) {   // stars: one jittered point per cell, two sizes, twinkling
    for (int k = 0; k < 2; k++) { vec2 g = d.xy / -d.z * (k == 0 ? 38. : 90.), i = floor(g), f = fract(g) - .5; float h = hash(i + float(k) * 7.); vec2 j = (vec2(hash(i + 3.1), hash(i + 9.7)) - .5) * .7;
      float r = length(f - j), tw = .65 + .35 * sin(uTime * (1. + h * 3.) + h * 40.); c += uSky.y * step(.80, h) * smoothstep(k == 0 ? .055 : .09, 0., r) * tw * mix(vec3(.7, .8, 1.), vec3(1., .85, .7), hash(i + 5.)) * (k == 0 ? 1.6 : .6); } }
  if (uNebula.r + uNebula.g + uNebula.b > 0.) { vec2 p = d.xy * 2.2 + vec2(uTime * .002, 0.); float n = fbm(p + fbm(p * 1.7 + 4.) * 1.4), m = fbm(p * 1.3 + 21.); c += uNebula * pow(n, 2.6) * 2.2 + uNebula.bgr * pow(m, 4.) * 1.6; }
  if (uSky.z > 0. && d.y > .005) {   // clouds on a flat layer above, thinning towards the horizon
    vec2 p = d.xz / (d.y + .07) * .55 + vec2(uTime * .006, uTime * .002); float n = fbm(p + fbm(p * 2.1) * .5), a = smoothstep(1. - uSky.z, 1.18 - uSky.z * .6, n) * smoothstep(.005, .16, d.y);
    vec3 lit = mix(uHorizon, vec3(1.), .35) + uSunCol * .25 * pow(max(dot(d, uSunDir), 0.), 3.); c = mix(c, mix(lit, uMid * .8, smoothstep(.5, .95, n)), a * .8); disc *= 1. - a * .55; }
  if (uAurora.r + uAurora.g + uAurora.b > 0.) { float x = d.x / -d.z * 2.; for (int i = 0; i < 3; i++) { float k = float(i), w = noise(vec2(x * 1.6 + k * 7. + uTime * .05, uTime * .07 + k)) * .5 + .18 + k * .08, y = d.y - w * .55, ray = .45 + .55 * noise(vec2(x * 22. + k * 31., uTime * .5)); c += mix(uAurora, uAurora.brg, k * .4) * smoothstep(0., .02, y) * exp(-max(y, 0.) * 9.) * ray * .7; } }
  if (uBands > 0.) { float v = dot(d - uDiscDir, vec3(0., 1., 0.)); disc *= v > 0.02 ? 1. : smoothstep(.35, .5, abs(fract(v * uBands) - .5) + .5 + v * 2.2); }   // the low half of an 80s sun is cut into bars
  c = mix(c, uSunCol * uSky.w, disc);
  o = vec4(finish(c), 1.);
}`;

const BD_MESH_VS = `#version 300 es
precision highp float; precision highp int;
layout(location = 0) in vec3 aP; layout(location = 1) in vec3 aN; layout(location = 2) in vec3 aC; layout(location = 3) in vec3 aA;
uniform mat4 uVP, uM; uniform float uTime, uWind, uExcite, uMirror, uMirrorOn, uHue; out vec3 vW, vN, vC; out vec2 vA;
const vec3 POSTER[6] = vec3[6](vec3(1., .044, .377), vec3(1., .26, .01), vec3(1., .727, .051), vec3(.017, .677, .52), vec3(.063, .157, 1.), vec3(.305, .047, .886));   // Secret Forest
vec3 poster(float t) { t = fract(t) * 6.; int i = int(t); return mix(POSTER[i], POSTER[(i + 1) % 6], fract(t)); }
void main() {
  vec4 w = uM * vec4(aP, 1.); int k = int(aA.y + .5);
  if (k == 1) { float s = uTime * (1.6 + abs(uWind) * 2.4); w.z += sin(s * 1.7 + w.x * .035 + w.y * .05) * aA.z; w.x += (sin(s + w.y * .03 + w.z * .01) * .45 + uWind * 1.1) * aA.z; }
  if (k == 2) { float f = fract(aA.z * 7.31); w.y += max(0., sin(uTime * (3. + f * 3.) + aA.z * 6.283)) * (1.5 + uExcite * 26.); }
  if (k == 4) w.y += sin(w.x * .004 + uTime * .12) * 26. + sin(w.z * .006 - uTime * .1 + w.x * .002) * 22.;
  vW = w.xyz; vN = mat3(uM) * aN; vC = aC; vA = vec2(aA.x, aA.y);
  if (k == 9) vC *= poster(uHue * .035 + aA.z);   // uHue = the time, or nothing when the screen is to be calm
  if (k == 5) vA.x *= .78 + .22 * sin(uTime * 7. + aA.z * 50.) * sin(uTime * 3.1 + aA.z * 20.);
  if (uMirrorOn > .5) { w.y = 2. * uMirror - w.y; w.x += sin(w.y * .06 + uTime * 1.8) * 2.2; }
  gl_Position = uVP * w;
}`;
const BD_MESH_FS = BD_COMMON + `
precision highp sampler2DShadow;
in vec3 vW, vN, vC; in vec2 vA; out vec4 o;
uniform vec4 uBoss; uniform vec3 uEye, uAmbTop, uAmbBot, uLP[${BD_LIGHTS}], uLC[${BD_LIGHTS}], uTint; uniform vec4 uFig[4]; uniform vec2 uFog; uniform float uMirror, uMirrorOn, uShadowOn, uPulse, uAdd, uCel, uCloudSh, uCaustic, uWind, uTintAdd; uniform mat4 uSVP; uniform sampler2DShadow uShadow; uniform sampler2D uBoard;
float shade(float nl) {
  if (uShadowOn < .5) return 1.; vec4 s = uSVP * vec4(vW + normalize(vN) * 3., 1.); vec3 q = s.xyz / s.w * .5 + .5; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. || q.z > 1.) return 1.;
  float b = q.z - .0012, r = 1. / ${BD_SHADOW}., t = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) t += texture(uShadow, vec3(q.xy + vec2(x, y) * r * 1.4, b)); return t / 9.;
}
void main() {
  if (uMirrorOn > .5 && vW.y < uMirror) discard;
  int k = int(vA.y + .5); vec3 v = vW - uEye; float dist = length(v); v /= dist;
  if (uAdd > .5) { o = vec4(vC * vA.x * (uTintAdd > .5 ? uTint : vec3(1.)) * uExposure * exp(-dist * uFog.x * .5), 0.); return; }   // light shafts and beams: added on top
  vec3 N = normalize(vN), c; float alpha = 1.;
  if (k == 3) {   // water: moving ripples, sky reflection by Fresnel, sun glitter; see-through enough to show the mirrored scene
    vec2 p = vW.xz * .02; float t = uTime;
    vec2 g = vec2(cos(p.x * 1.3 + t * .9) + cos(p.x * 2.9 - p.y * 1.7 + t * 1.6) * .8 + cos(p.x * 6.1 + p.y * 4. - t * 2.3) * .6, cos(p.y * 1.7 - t * .7) + cos(p.y * 3.7 + p.x * 1.1 + t * 1.4) * .8 + cos(p.y * 7.3 - p.x * 3. + t * 2.1) * .6) * .035;
    vec3 n = normalize(vec3(g.x, 1., g.y)), r = reflect(v, n); r.y = abs(r.y); float f = .05 + .95 * pow(1. - max(dot(-v, n), 0.), 5.);
    c = mix(vC, skyBase(r), clamp(f, 0., 1.)) + uSunCol * pow(max(dot(r, uSunDir), 0.), 220.) * 3.; alpha = mix(.66, .93, f);
    for (int i = 0; i < ${BD_LIGHTS}; i++) { vec3 L = uLP[i] - vW; c += uLC[i] * pow(max(dot(r, normalize(L)), 0.), 40.) * 1.5; }
  } else if (k == 4) {   // a sea of clouds
    vec2 p = vW.xz * .0021 + vec2(uTime * .012, 0.); float n = fbm(p + fbm(p * 2.3) * .6); c = mix(vC * uAmbTop * 1.1, vC * (uAmbTop + uSunCol * .75), smoothstep(.28, .72, n));
  } else {
    float nl = max(dot(N, uSunDir), 0.), up = N.y * .5 + .5, lit = nl * (nl > 0. ? shade(nl) : 0.);
    if (uCel > 0.) lit = mix(lit, smoothstep(.10, .16, lit) * .42 + smoothstep(.46, .52, lit) * .42, uCel);   // painted light: two flat steps
    if (uCloudSh > 0.) lit *= 1. - uCloudSh * smoothstep(.42, .62, fbm(vW.xz * .0011 + vec2(uTime * (.045 + abs(uWind) * .2), 0.)));   // cloud shadows sweep the land
    c = vC * (mix(uAmbBot, uAmbTop, up) + uSunCol * lit);
    if (uCaustic > 0.) { vec2 q = (N.y > .5 ? vW.xz : vW.xy + vW.z) * .045; float a = noise(q + uTime * .7), b = noise(q * 1.7 - uTime * .5), w = pow(1. - abs(a - b), 9.); c += vC * uAmbTop * w * uCaustic * smoothstep(260., -140., vW.y); }
    c += vC * uHorizon * pow(1. - max(dot(N, -v), 0.), 3.) * .35;
    for (int i = 0; i < ${BD_LIGHTS}; i++) { vec3 L = uLP[i] - vW; float d2 = dot(L, L); c += vC * uLC[i] * (.35 + .65 * max(dot(N, L / sqrt(d2 + 1.)), 0.)) / (1. + d2 / 14000.); }
    if (N.y > .7) for (int i = 0; i < 4; i++) { vec4 q = uFig[i]; float h = q.y - vW.y; if (q.w > 0. && h > -8. && h < 420.) { float s = q.z * (1. + h * .004); vec2 e = vec2(vW.x - q.x, vW.z * 1.7) / s; c *= 1. - q.w * exp(-dot(e, e)) * (1. - h / 420.); } }   // the fighters' soft shadows
    if (k == 6) { vec2 q = vec2((vW.x + 420.) / 840., (830. - vW.y) / 360.); vec3 t = pow(texture(uBoard, q).rgb, vec3(2.2)); c = (t + uTint * .035) * vA.x * (.82 + .18 * sin(vW.y * 1.1)) * (1. + uPulse * .4); }   // the stadium's scoreboard
    else if (k == 8) c = vC * vA.x * uBoss.x * (.86 + .14 * sin(uTime * 5. + vW.x * .13 + vW.y * .09));   // the boss's own lights: uBoss = how bright, how hot, hit just now
    else if (k == 7) {   // steel: a dim mirror of the sky, a hard light from the sun and a soft one from every lamp
      vec3 r = reflect(v, N); float fr = pow(1. - max(dot(N, -v), 0.), 4.), s = max(dot(r, uSunDir), 0.), sh = .25 + .75 * shade(1.); c = c * .72 + skyBase(r) * (.05 + .30 * fr) + uSunCol * sh * (pow(s, 14.) * .10 + pow(s, 70.) * .55);
      for (int i = 0; i < ${BD_LIGHTS}; i++) { vec3 L = uLP[i] - vW; float d2 = dot(L, L); c += uLC[i] * (.02 + vC * 1.6) * pow(max(dot(r, L / sqrt(d2 + 1.)), 0.), 12.) / (1. + d2 / 30000.); }
      float gap = 1. - smoothstep(.014, .036, max(vC.r, max(vC.g, vC.b)));   // heat glows in the gaps between the plates first, on the plates only when he is close to bursting
      c += vec3(1., .15, .03) * (uBoss.y * gap * (1.9 + .5 * sin(uTime * 3. + vW.y * .06)) + max(uBoss.y - .8, 0.) * .8 * smoothstep(.46, .8, fbm(vW.xy * .035 + vec2(0., uTime * .25)))) + vC * vA.x * uBoss.x; c = mix(c, vec3(1.5, 1.42, 1.36), uBoss.z);
    } else c += vC * vA.x * (1. + uPulse);
  }
  float f = 1. - exp(-pow(dist * uFog.x, 1.5)); if (k == 3 || k == 4) f = max(f, smoothstep(uFog.y * .35, uFog.y, dist));
  c = mix(c, skyBase(v), clamp(f, 0., 1.)); if (k == 3) alpha = max(alpha, f);
  o = vec4(finish(c), alpha);
}`;
const BD_DEPTH_FS = `#version 300 es
precision mediump float; in vec2 vA; void main() { if (vA.y > 2.5 && vA.y < 4.5) discard; }`;

// Points: every particle's path is a pure function of time (start + velocity x age + gravity), so nothing is stepped or stored.
const BD_PT_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aP; layout(location = 1) in vec4 aV; layout(location = 2) in vec4 aL; layout(location = 3) in vec3 aC;
uniform mat4 uVP; uniform float uTime, uWind, uPx; out vec3 vC; out float vF; out float vR;
void main() {
  float life = aL.x, u = life > 0. ? fract(uTime / life + aL.y) : 0., t = u * life; vec3 w = aP + aV.xyz * t; w.y -= .5 * aV.w * t * t;
  if (aL.w > 0.) { w.x += sin(t * 1.3 + aL.y * 40.) * aL.w + uWind * t * aL.w * 3.; w.z += cos(t * 1.1 + aL.y * 70.) * aL.w * .6; }
  gl_Position = uVP * vec4(w, 1.); gl_PointSize = clamp(aL.z * uPx / gl_Position.w, 1., 900.); vC = aC; vR = uTime * (.6 + aL.y) + aL.y * 30.;
  vF = life > 0. ? smoothstep(0., .12, u) * smoothstep(1., .75, u) : .86 + .14 * sin(uTime * (1.5 + aL.y * 2.) + aL.y * 60.);
}`;
const BD_PT_FS = `#version 300 es
precision highp float; in vec3 vC; in float vF, vR; out vec4 o; uniform float uSoft, uExposure, uDirect;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.; if (uSoft > .5) { float r = max(0., 1. - length(p)); vec3 g = vC * uExposure * r * r * vF; o = vec4(uDirect > .5 ? pow(g, vec3(.8)) : g * 1.25, 0.); return; }
  float c = cos(vR), s = sin(vR); p = mat2(c, -s, s, c) * p; p.y *= 1.7 + sin(vR * 2.3) * .7; float a = smoothstep(1., .75, length(p)); if (a < .02) discard; o = vec4((uDirect > .5 ? pow(vC, vec3(1. / 2.2)) : vC * 1.1) * a * vF, a * vF);
}`;

// The 3D camera that matches a 2D view { x, y, h } (world point at the screen's centre, world height shown): on the plane z = 0 both agree exactly.
export function planeCamera(view, aspect) {
  const D = view.h / 2 / Math.tan(BD_FOV / 2), eye = [view.x - BD_CENTRE, BD_GROUND - view.y, D];
  return { eye, VP: matMul(matPerspective(BD_FOV, aspect, Math.max(4, D * 0.25), 16000), matPlace(-eye[0], -eye[1], -eye[2])) };
}

// The finishing pass. The scene is drawn in linear HDR; bright parts bloom, the sun throws shafts, then grade, film curve and the chosen look.
const BD_QUAD_VS = `#version 300 es
in vec2 aQ; out vec2 vUV; void main() { vUV = aQ * .5 + .5; gl_Position = vec4(aQ, 0., 1.); }`;
const BD_DOWN_FS = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uCut;
void main() { vec3 s = vec3(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) { vec3 c = min(texture(uTex, vUV + vec2(x, y) * uPx).rgb, vec3(12.)); if (uCut > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uCut, uCut * 2.4, l); } s += c * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); } o = vec4(s / 16., 1.); }`;
const BD_POST_FS = `#version 300 es
precision highp float; in vec2 vUV; out vec4 o; uniform sampler2D uTex, uB0, uB1, uB2, uB3; uniform vec2 uRes, uFocus, uSunUV; uniform vec3 uLift, uGain, uHal; uniform float uTime, uSat, uCon, uBloom, uRays, uLook, uPunch, uLines, uImpact, uHeat, uVig;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float wedge(vec2 uv, float s, float inner) { vec2 d = (uv - uFocus) * vec2(uRes.x / uRes.y, 1.); float a = atan(d.y, d.x) * 28., r = length(d), n = noise(vec2(a, s)) * .65 + noise(vec2(a * 2.7, s + 9.)) * .35; return smoothstep(.56, .66, n + (r - inner) * .55) * smoothstep(inner * .55, inner * 1.5, r); }   // manga focus lines towards a point
vec3 film(vec3 c) { return clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.); }
void main() {
  vec2 uv = vUV, q = uv - .5; float cut = floor(uTime * 12.);
  if (uLook > .5 && uLook < 1.5) uv += (vec2(hash(vec2(cut, 1.)), hash(vec2(cut, 2.))) - .5) * .0009;   // cels never sit perfectly still
  if (uHeat > 0.) uv += vec2(noise(vec2(uv.x * 46., uv.y * 30. - uTime * 2.2)) - .5, noise(vec2(uv.x * 38. + 9., uv.y * 26. - uTime * 2.6)) - .5) * .0055 * uHeat * smoothstep(.72, .30, uv.y);
  if (uLook > 1.5) uv.x += (noise(vec2(uv.y * 90., cut)) - .5) * .0022 + step(.985, noise(vec2(uv.y * 7. - uTime * .7, 3.))) * .012;
  vec2 ca = q * (uPunch * .022 + (uLook > 1.5 ? .0045 : 0.)); vec3 c = vec3(texture(uTex, uv - ca).r, texture(uTex, uv).g, texture(uTex, uv + ca).b);
  vec3 b0 = texture(uB0, uv).rgb, b1 = texture(uB1, uv).rgb, b2 = texture(uB2, uv).rgb, b3 = texture(uB3, uv).rgb, gl = b0 * .30 + b1 * .30 + b2 * .28 + b3 * .30;
  c += gl * uBloom; c += uHal * (b2 + b3).r * .55 * uBloom;   // halation: bright edges bleed warm, like film
  if (uRays > 0.) { vec2 st = (uSunUV - uv) / 14.; vec2 p = uv + st * hash(gl_FragCoord.xy + uTime); vec3 s = vec3(0.); float w = 1.; for (int i = 0; i < 13; i++) { s += texture(uB1, p).rgb * w; w *= .9; p += st; } c += s / 8. * uRays; }
  c = film(c); c = pow(c, vec3(1. / 2.2)); float l = dot(c, vec3(.299, .587, .114));
  c = mix(vec3(l), c, uSat); c = (c - .5) * uCon + .5; c += uLift * (1. - l) * (1. - l) * .5; c *= mix(vec3(1.), uGain, smoothstep(.2, .9, l));
  c *= 1. - dot(q, q) * uVig;
  if (uLines > 0.) { float w = wedge(uv, cut, .34 - uLines * .1); c = mix(c, vec3(1.), w * min(1., uLines) * .85); }
  if (uImpact > .5) { float k = smoothstep(.40, .43, l + (noise(uv * vec2(uRes.x / uRes.y, 1.) * 90.) - .5) * .10), w = wedge(uv, cut + 3., .20); vec3 A = mix(vec3(.02, .02, .05), vec3(.96), max(k * .25, w)), B = mix(vec3(.97, .95, .9), vec3(.86, .06, .12), w); c = uImpact < 1.5 ? A : mix(B, vec3(.03, .03, .08), (1. - k) * .55 * (1. - w)); }
  if (uLook > .5 && uLook < 1.5) c += (noise(gl_FragCoord.xy * .75 + cut * 17.) - .5) * .03 + (hash(gl_FragCoord.xy + cut) - .5) * .02;
  if (uLook > 1.5) { c *= .93 + .07 * sin(gl_FragCoord.y * 2.1); c = mix(c, c.gbr * vec3(1.05, .95, 1.1), .05) + (hash(gl_FragCoord.xy + uTime) - .5) * .075; c.r += b1.r * .08; }
  o = vec4(c + (hash(gl_FragCoord.xy) - .5) / 255., 1.);
}`;

export function createBackdrop(cv) {
  const gl = cv && cv.getContext ? cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }) : null; if (!gl) return null;
  const program = (vs, fs, attribs) => {
    const P = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const S = gl.createShader(t); gl.shaderSource(S, s); gl.compileShader(S); if (!gl.getShaderParameter(S, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(S)); gl.attachShader(P, S); }
    (attribs || []).forEach((a, i) => gl.bindAttribLocation(P, i, a)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(P));
    const U = {}, n = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS) || 0; for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(P, i).name.replace('[0]', ''); U[name] = gl.getUniformLocation(P, name); }
    return { P, U };
  };
  let sky, mesh, depth, pts, down, post, hdr = false, rt = null, quad, shadowTex, shadowFb, boardTex, boardKey = null, lost = false; const cache = {}, propVao = {};
  try {
    sky = program(BD_SKY_VS, BD_SKY_FS, ['aQ']); mesh = program(BD_MESH_VS, BD_MESH_FS); depth = program(BD_MESH_VS, BD_DEPTH_FS); hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); if (hdr) { down = program(BD_QUAD_VS, BD_DOWN_FS, ['aQ']); post = program(BD_QUAD_VS, BD_POST_FS, ['aQ']); } pts = program(BD_PT_VS, BD_PT_FS);
    quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    shadowTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, BD_SHADOW, BD_SHADOW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    shadowFb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); boardTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, boardTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 26, 60, 255]));
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  } catch (e) { if (typeof console !== 'undefined') console.warn('Stick Melee: 3D scenery is off (' + e.message + ')'); return null; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });

  // Render targets for one canvas size: a multisampled HDR picture, its resolved copy and 4 shrinking blur levels.
  function targets(W, H) {
    if (rt && rt.W === W && rt.H === H) return rt; if (rt) { rt.tex.forEach(t => { gl.deleteTexture(t.t); gl.deleteFramebuffer(t.f); }); gl.deleteFramebuffer(rt.ms); rt.rb.forEach(b => gl.deleteRenderbuffer(b)); }
    const tex = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
    const T = [tex(W, H)]; for (let i = 0, w = W, h = H; i < 5; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); T.push(tex(w, h)); }
    const ms = gl.createFramebuffer(), n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), rb = [gl.RGBA16F, gl.DEPTH_COMPONENT24].map((fmt, i) => { const b = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, b); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fmt, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, b); return b; });
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; rt = { W, H, tex: T, ms, rb, ok }; if (!ok) hdr = false; return rt;
  }
  function vao(list, layout, stride) {
    if (!list.length) return null; const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list), gl.STATIC_DRAW);
    let o = 0; layout.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, o * 4); o += n; }); gl.bindVertexArray(null); return { v, b, n: list.length / stride };
  }
  const meshVao = (seed, fn) => { const B = meshBuilder(seed); fn(B); return vao(B.data, [3, 3, 3, 3], MESH_STRIDE); };
  const pointVao = list => vao(list.flatMap(p => [...p.p, ...(p.v || [0, 0, 0]), p.g || 0, p.life || 0, p.ph || 0, p.size, p.sway || 0, ...linColor(p.col).map(c => c * (p.i || 1))]), [3, 4, 4, 3], 14);
  function compile(key, w) {
    const S = SCENES[key] || SCENES.battlefield, B = meshBuilder(7), info = { w };
    S.build(B, info); const rnd = meshBuilder(99);
    return { S, still: vao(B.data, [3, 3, 3, 3], MESH_STRIDE), parts: (S.parts ? S.parts(info) : []).map((q, i) => ({ q, m: meshVao(31 + i, q.build) })), water: S.water ? meshVao(5, q => S.water.build(q, info)) : null,
      shafts: S.shafts ? meshVao(9, q => S.shafts(q, info)) : null, glows: pointVao(S.glows ? S.glows(rnd, info) : []), motes: pointVao(S.motes ? S.motes(rnd, info) : []), plats: {} };
  }
  // Three scenes stay on the graphics card, the last ones used; all 36 of the stage screen at once made phones give the whole canvas up.
  const BD_KEEP = 3, used = [];
  function sceneOf(key, w) {
    const ck = key + '|' + w; if (used[used.length - 1] === ck && cache[ck]) return cache[ck]; const at = used.indexOf(ck); if (at >= 0) used.splice(at, 1); used.push(ck); if (cache[ck]) return cache[ck];
    while (used.length > BD_KEEP) { const old = used.shift(), C = cache[old]; delete cache[old]; if (C) [C.still, C.water, C.shafts, C.glows, C.motes, ...C.parts.map(q => q.m), ...Object.values(C.plats)].forEach(m => { if (m) { gl.deleteVertexArray(m.v); gl.deleteBuffer(m.b); } }); } return cache[ck] = compile(key, w);
  }
  const I = matIdentity(), v3 = (u, a) => gl.uniform3f(u, a[0], a[1], a[2]);

  // f: { key, w (main stage width), cssW, cssH, scale (canvas pixels per CSS pixel), view { x, y, h }, time, wind, excite, form, platforms, lights, figures, ball, shadows, pulse, formLift, formK, spin, board { key, canvas }, props, mf, hazards, warn, gust, look ('clean' | 'anime' | 'vhs'), focus { x, y in 0..1 }, lines, punch, impact, calm (colours that wander stand still) }
  function draw(f) {
    if (lost || gl.isContextLost()) return false;
    const W = Math.max(1, Math.round(f.cssW * f.scale)), H = Math.max(1, Math.round(f.cssH * f.scale)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const C = sceneOf(f.key, f.w), S = C.S, L = S.look(f), aspect = f.cssW / f.cssH, { eye, VP } = planeCamera(f.view, aspect);
    const sl = Math.hypot(...L.sun), sun = L.sun.map(v => v / sl), solid = [{ m: C.still, M: I }], list = solid;
    const glowing = [], front = []; C.parts.forEach(({ q, m }) => { const r = q.at(f.time, f), list = q.over && !(f.boss && f.boss.deep) ? front : q.add ? glowing : solid; (r && typeof r[0] !== 'number' ? r : [r]).forEach(M => { if (M) list.push({ m, M }); }); });
    f.platforms.forEach((q, i) => { if (q.y > 5000) return; const pk = [i, q.w, q.h, q.depth || 0, q.tilts ? 0 : q.slope || 0, f.form].join('|');   // (a piece that is gone is far below)
      const m = C.plats[pk] || (C.plats[pk] = meshVao(61 + i, b => q.main ? S.deck(b, q.w, q.depth, i) : S.plat(b, q.w, q, i)));
      list.push({ m, M: matPlace(q.x + q.w / 2 - BD_CENTRE, BD_GROUND - q.y - (q.slope ? q.slope * q.w / 2 : 0), 0, q.slope ? { rz: -Math.atan(q.slope), s: [Math.hypot(1, q.slope), 1, 1] } : {}) }); });
    for (const q of f.props || []) { const fn = ITEM_MODELS[q.type]; if (!fn) continue; const m = propVao[q.type] || (propVao[q.type] = meshVao(77, fn)); list.push({ m, M: matMul(matPlace(q.x - BD_CENTRE, BD_GROUND - q.y + (q.dy || 0), q.z || 0, { rz: q.rz, s: q.s }), matPlace(0, 0, 0, { rx: q.rx, ry: q.ry })) }); }
    const drawAll = (U, all = list) => { for (const d of all) { if (!d.m) continue; gl.uniformMatrix4fv(U.uM, false, d.M); gl.bindVertexArray(d.m.v); gl.drawArrays(gl.TRIANGLES, 0, d.m.n); } };
    const P = hdr ? targets(W, H) : null, useHdr = hdr && P.ok, dl = L.disc3 || L.sun, dn = Math.hypot(...dl), disc = dl.map(v => v / dn);
    const shared = U => { gl.uniform1f(U.uDirect, useHdr ? 0 : 1); if (U.uDiscDir) v3(U.uDiscDir, disc); gl.uniform1f(U.uTime, f.time); if (U.uHue) gl.uniform1f(U.uHue, f.calm ? 0 : f.time); gl.uniform1f(U.uExposure, L.exposure || 1); gl.uniform2f(U.uRes, W, H); v3(U.uZenith, L.zenith); v3(U.uMid, L.mid); v3(U.uHorizon, L.horizon); v3(U.uBelow, L.below); v3(U.uSunDir, sun); v3(U.uSunCol, L.sunCol);
      gl.uniform4f(U.uSky, L.disc || 2, L.stars || 0, L.clouds || 0, L.discGain || 1); if (U.uNebula) v3(U.uNebula, L.nebula || [0, 0, 0]); if (U.uAurora) { v3(U.uAurora, L.aurora || [0, 0, 0]); gl.uniform1f(U.uBands, L.bands || 0); } };
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE);

    let SVP = I;
    if (f.shadows) {   // the sun's depth map over the stage and what stands near it
      const c = [0, 80, -260], R = 1150; SVP = matMul(matOrtho(-R, R, -R * 0.7, R * 0.7, 10, 4200), matLookAt(c.map((v, i) => v + sun[i] * 2100), c, [0, 1, 0]));
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb); gl.viewport(0, 0, BD_SHADOW, BD_SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depth.P); gl.uniformMatrix4fv(depth.U.uVP, false, SVP);
      gl.uniform1f(depth.U.uTime, f.time); gl.uniform1f(depth.U.uWind, f.wind); gl.uniform1f(depth.U.uExcite, f.excite); gl.uniform1f(depth.U.uMirrorOn, 0); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); drawAll(depth.U); drawAll(depth.U, front); gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, useHdr ? P.ms : null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.useProgram(sky.P); shared(sky.U); gl.uniform2f(sky.U.uTan, Math.tan(BD_FOV / 2) * aspect, Math.tan(BD_FOV / 2)); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); const U = mesh.U; gl.useProgram(mesh.P); shared(U); gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniformMatrix4fv(U.uSVP, false, SVP); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.uniform1i(U.uShadow, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, boardTex); gl.uniform1i(U.uBoard, 1); if (f.board && f.board.key !== boardKey) { boardKey = f.board.key; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.board.canvas); } gl.activeTexture(gl.TEXTURE0);
    v3(U.uEye, eye); gl.uniform4f(U.uBoss, f.boss ? f.boss.lit : 1, f.boss ? f.boss.heat : 0, f.boss ? f.boss.hit : 0, 0); v3(U.uAmbTop, L.ambTop); v3(U.uAmbBot, L.ambBot); gl.uniform2f(U.uFog, L.fog, L.far || 9000); gl.uniform1f(U.uWind, f.wind); gl.uniform1f(U.uExcite, f.excite); gl.uniform1f(U.uPulse, f.pulse || 0); gl.uniform1f(U.uShadowOn, f.shadows ? 1 : 0); gl.uniform1f(U.uAdd, 0); gl.uniform1f(U.uTintAdd, 1); v3(U.uTint, L.tint || [1, 1, 1]); gl.uniform1f(U.uCel, f.look === 'anime' ? 0.8 : 0); gl.uniform1f(U.uCloudSh, L.cloudShadow || 0); gl.uniform1f(U.uCaustic, L.caustic || 0);
    const lp = new Float32Array(BD_LIGHTS * 3), lc = new Float32Array(BD_LIGHTS * 3); [...f.lights, ...(L.lamps || [])].slice(0, BD_LIGHTS).forEach((q, i) => { lp.set(q.p || [q.x - BD_CENTRE, BD_GROUND - q.y, q.z === undefined ? 50 : q.z], i * 3); lc.set(q.c, i * 3); }); gl.uniform3fv(U.uLP, lp); gl.uniform3fv(U.uLC, lc);
    const fg = new Float32Array(16); f.figures.slice(0, 4).forEach((q, i) => fg.set([q.x - BD_CENTRE, BD_GROUND - q.y, q.r, q.a], i * 4)); gl.uniform4fv(U.uFig, fg);
    if (S.water && S.water.mirror) { gl.uniform1f(U.uMirror, S.water.y); gl.uniform1f(U.uMirrorOn, 1); drawAll(U); gl.clear(gl.DEPTH_BUFFER_BIT); }   // the scene upside down below the water line first
    gl.uniform1f(U.uMirrorOn, 0); drawAll(U);
    gl.enable(gl.BLEND); gl.uniformMatrix4fv(U.uM, false, I);
    if (C.water) { gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(C.water.v); gl.drawArrays(gl.TRIANGLES, 0, C.water.n); }
    gl.depthMask(false);
    if (C.shafts) { gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(U.uAdd, 1); gl.bindVertexArray(C.shafts.v); gl.drawArrays(gl.TRIANGLES, 0, C.shafts.n); }
    if (glowing.length) { gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(U.uAdd, 1); gl.uniform1f(U.uTintAdd, L.tintBeams ? 1 : 0); for (const d of glowing) { if (!d.m) continue; gl.uniformMatrix4fv(U.uM, false, d.M); gl.bindVertexArray(d.m.v); gl.drawArrays(gl.TRIANGLES, 0, d.m.n); } }
    gl.useProgram(pts.P); gl.uniform1f(pts.U.uDirect, useHdr ? 0 : 1); gl.uniformMatrix4fv(pts.U.uVP, false, VP); gl.uniform1f(pts.U.uTime, f.time); gl.uniform1f(pts.U.uWind, f.wind); gl.uniform1f(pts.U.uPx, H / (2 * Math.tan(BD_FOV / 2))); gl.uniform1f(pts.U.uExposure, L.exposure || 1);
    if (C.motes) { gl.uniform1f(pts.U.uSoft, S.moteGlow ? 1 : 0); gl.blendFunc(gl.ONE, S.moteGlow ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(C.motes.v); gl.drawArrays(gl.POINTS, 0, C.motes.n); }
    if (C.glows) { gl.uniform1f(pts.U.uSoft, 1); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(C.glows.v); gl.drawArrays(gl.POINTS, 0, C.glows.n); }
    if (front.length) { gl.disable(gl.BLEND); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(mesh.P); gl.uniform1f(U.uAdd, 0); gl.uniform1f(U.uTintAdd, 1); drawAll(U, front); }   // `over`: nothing of the scene stands in front of it
    gl.disable(gl.BLEND); if (useHdr) finishPicture(P, f, L, disc, aspect, W, H); gl.depthMask(true); gl.bindVertexArray(null); return true;
  }
  function finishPicture(P, f, L, disc, aspect, W, H) {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, P.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, P.tex[0].f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(quad); gl.useProgram(down.P); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(down.U.uTex, 0);
    for (let i = 1; i < P.tex.length; i++) { const a = P.tex[i - 1], b = P.tex[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform2f(down.U.uPx, 1.3 / a.w, 1.3 / a.h); gl.uniform1f(down.U.uCut, i === 1 ? L.glowFrom || 0.75 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(post.P); const U = post.U, T = Math.tan(BD_FOV / 2), G = L.grade || {}, u1 = (n, v) => gl.uniform1f(U[n], v), u3 = (n, a) => gl.uniform3f(U[n], a[0], a[1], a[2]);
    ['uTex', 'uB0', 'uB1', 'uB2', 'uB3'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, P.tex[i ? i + 1 : 0].t); gl.uniform1i(U[n], i); }); gl.activeTexture(gl.TEXTURE0);
    const front = disc[2] < -0.05, sx = front ? disc[0] / -disc[2] / (T * aspect) * 0.5 + 0.5 : 0, sy = front ? disc[1] / -disc[2] / T * 0.5 + 0.5 : 0, k = f.look === 'clean' ? 0.55 : 1;
    gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uFocus, f.focus ? f.focus.x : 0.5, f.focus ? f.focus.y : 0.5); gl.uniform2f(U.uSunUV, sx, sy); u3('uLift', G.lift || [0, 0, 0]); u3('uGain', G.gain || [1, 1, 1]); u3('uHal', f.look === 'anime' ? [0.9, 0.28, 0.16] : [0, 0, 0]);
    u1('uTime', f.time); u1('uSat', (G.sat || 1) * (f.look === 'anime' ? 1.1 : f.look === 'vhs' ? 0.9 : 1)); u1('uCon', (G.con || 1) * (f.look === 'anime' ? 1.06 : 1)); u1('uBloom', (L.bloom === undefined ? 0.7 : L.bloom) * k); u1('uRays', front ? (L.rays || 0) * k : 0); u1('uLook', f.look === 'anime' ? 1 : f.look === 'vhs' ? 2 : 0); u1('uPunch', f.punch || 0); u1('uLines', f.lines || 0); u1('uImpact', f.impact || 0); u1('uHeat', L.heat || 0); u1('uVig', G.vig === undefined ? 0.5 : G.vig); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return { draw, ok: () => !lost, hdr: () => hdr, compiled: () => Object.keys(cache) };
}

// Keeps the scenery smooth: `ms` = time between two displayed frames. After a slow spell it lowers the scenery's resolution one step, and the
// last step turns it off. If frames stay slow even then, the scenery was not the cause (a 30 Hz screen, a busy phone): it comes back at half
// resolution and stays. q = { i, buf, done } is changed in place; returns the scale to draw at (0 = off).
export const SCENERY_STEPS = [1, 0.75, 0.55, 0.4, 0];
export function sceneryScale(q, ms) {
  if (!q.done && ms > 0 && ms < 250) {
    q.buf.push(ms);
    if (q.buf.length >= 90) {
      const slow = q.buf.slice().sort((a, b) => a - b)[60] > 21, last = SCENERY_STEPS.length - 1; q.buf.length = 0;   // two thirds of 90 frames under ~48 fps
      if (q.i === last) { q.done = true; if (slow) q.i = 2; } else if (slow) q.i++;
    }
  }
  return SCENERY_STEPS[q.i];
}
