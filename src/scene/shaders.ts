/*
 * One lamp, one beam, some dust. The beam is a soft cone of light drawn on a full-screen quad, with a slow haze
 * moving through it. The dust is a few hundred points; each one reads the same cone function, so a speck
 * brightens exactly where the beam passes over it.
 *
 * Coordinates: screen space with y in [-1, 1] and x in [-aspect, aspect].
 */

const LIGHT = /* glsl */ `
uniform vec2 uOrigin;   // lamp position
uniform vec2 uAim;      // unit vector the lamp points along
uniform float uCos;     // cos of the cone's half-angle

float lampAt(vec2 p) {
  vec2 d = p - uOrigin;
  float dist = length(d);
  float c = dot(d / max(dist, 0.0001), uAim);
  float side = smoothstep(uCos, 1.0, c);
  side *= side;
  // dim next to the lamp, brightest where it lands, gone again far away
  float reach = smoothstep(0.35, 1.7, dist) * (1.0 - smoothstep(2.7, 4.2, dist));
  return side * reach;
}
`

export const BEAM_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

export const BEAM_FRAG = /* glsl */ `
varying vec2 vUv;
uniform float uTime;
uniform float uAspect;
uniform float uIntensity;
uniform vec3 uColor;
${LIGHT}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  p.x *= uAspect;
  float l = lampAt(p);
  // haze stretched along the beam, drifting slowly
  vec2 d = p - uOrigin;
  float along = dot(d, uAim);
  float across = dot(d, vec2(-uAim.y, uAim.x));
  float haze = fbm(vec2(along * 0.8 - uTime * 0.025, across * 2.6 + uTime * 0.012));
  float v = l * (0.45 + 0.95 * haze) * uIntensity * 0.3;
  // one grey level of noise, so the soft gradient does not band on 8-bit screens
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  v += (g - 0.5) / 255.0;
  gl_FragColor = vec4(uColor * max(v, 0.0), 1.0);
}
`

export const DUST_VERT = /* glsl */ `
attribute vec2 aBase;   // resting position, NDC
attribute vec4 aSeed;   // x phase, y drift speed, z size seed, w depth (0 far .. 1 near)
uniform float uTime;
uniform float uScroll;
uniform float uAspect;
uniform float uPx;
uniform float uShow;
uniform float uBokeh;   // scale of the few large out-of-focus discs; smaller on phones
uniform vec2 uPointer;
varying float vAlpha;
varying float vBokeh;
${LIGHT}

void main() {
  float depth = aSeed.w;
  float par = mix(0.18, 1.5, depth);          // near specks travel further than far ones
  vec2 p = aBase;
  float t = uTime * aSeed.y;
  p.x += sin(t + aSeed.x * 6.2831) * 0.035;
  p.y += cos(t * 0.8 + aSeed.x * 4.1) * 0.045 + uTime * (0.004 + 0.01 * depth);
  p.y = mod(p.y + 1.2 - uScroll * par, 2.4) - 1.2;
  p += uPointer * par * 0.035;

  float lit = lampAt(vec2(p.x * uAspect, p.y));
  float bokeh = step(0.978, aSeed.z);
  vBokeh = bokeh;
  vAlpha = (0.1 + 1.15 * lit) * mix(0.35, 1.0, depth) * uShow * mix(1.0, 0.13, bokeh);

  float size = mix(1.5, 3.6, depth) * (0.7 + aSeed.z * 0.6);
  size = mix(size, (20.0 + 44.0 * (aSeed.z - 0.978) / 0.022) * uBokeh, bokeh);
  gl_PointSize = size * uPx;
  gl_Position = vec4(p, 0.0, 1.0);
}
`

export const DUST_FRAG = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
varying float vBokeh;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c) * 2.0;
  if (r > 1.0) discard;
  float soft = 1.0 - smoothstep(0.0, 1.0, r);
  float speck = soft * soft;
  // out-of-focus lamp: a filled disc with a slightly brighter rim, like a lens, not a soap bubble
  float body = 1.0 - smoothstep(0.84, 1.0, r);
  float rim = smoothstep(0.7, 0.92, r) * (1.0 - smoothstep(0.92, 1.0, r));
  float disc = 0.55 * body + 0.55 * rim;
  float a = mix(speck, disc, vBokeh) * vAlpha;
  gl_FragColor = vec4(uColor * a, 1.0);
}
`
