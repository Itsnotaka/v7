export const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/**
 * Screen-space shatter over the clean reel. Left of the split the photo passes through untouched;
 * past it, `p` ramps 0 → 1 over `uSpread` of the width and drives every layer: blocks erased
 * bottom-first into a staircase filled with the column's top-row colour, dark silhouettes crunched
 * against that fill, posterised thermal patches, displaced vertical strips and dashed scan lines.
 */
export const fragmentShader = `
precision highp float;

uniform sampler2D tScene;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uSplit;
uniform float uSpread;
uniform float uAmount;
uniform float uStrip;
uniform float uErase;
uniform float uHeat;
uniform float uCrunch;
uniform float uFlicker;
uniform float uGrain;
uniform float uGuide;

varying vec2 vUv;

float h11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float h21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x),
    mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

vec3 scene(vec2 uv) {
  return texture2D(tScene, uv).rgb;
}

vec3 heat(float t) {
  t = floor(clamp(t, 0.0, 1.0) * 6.0) / 5.0;
  vec3 a = vec3(0.10, 0.02, 0.18);
  vec3 b = vec3(0.66, 0.08, 0.52);
  vec3 c = vec3(1.00, 0.32, 0.52);
  vec3 d = vec3(1.00, 0.55, 0.26);
  vec3 e = vec3(1.00, 0.86, 0.40);
  vec3 f = vec3(0.44, 0.86, 0.50);
  if (t < 0.2) return mix(a, b, t / 0.2);
  if (t < 0.4) return mix(b, c, (t - 0.2) / 0.2);
  if (t < 0.6) return mix(c, d, (t - 0.4) / 0.2);
  if (t < 0.8) return mix(d, e, (t - 0.6) / 0.2);
  return mix(e, f, (t - 0.8) / 0.2);
}

void main() {
  vec2 px = gl_FragCoord.xy / uDpr;
  vec2 uv = px / uRes;
  float top = 1.0 - uv.y;
  vec3 clean = scene(uv);
  vec3 col = clean;

  float tick = floor(uTime * 9.0 * uFlicker);
  float slow = floor(uTime * 0.6 * uFlicker);

  float row = floor(px.y / 32.0);
  float edgeX = uSplit * uRes.x + (h21(vec2(row, 7.0)) - 0.5) * 48.0;
  float span = max(uSpread * uRes.x, 1.0);
  float p = clamp((px.x - edgeX) / span, 0.0, 1.0) * uAmount;

  if (px.x > edgeX && uAmount > 0.0) {
    // The column's own sky: its top rows stretched down, banded every 3px.
    float fcol = floor(px.x / 3.0);
    float fx = (fcol * 3.0 + 1.5) / uRes.x;
    vec3 fill = (scene(vec2(fx, 0.975)) + scene(vec2(fx, 0.94)) + scene(vec2(fx, 0.905))) / 3.0;
    fill *= 0.96 + 0.08 * h11(floor(px.x / 9.0) + slow * 0.13);

    // Staircase: big blocks fall away bottom-first, their edges crumbling in 4px grains.
    vec2 block = vec2(56.0, 44.0);
    vec2 bid = floor(px / block);
    vec2 bc = (bid + 0.5) * block;
    float bp = clamp((bc.x - edgeX) / span, 0.0, 1.0) * uAmount;
    float th = mix(0.02, 1.05, bc.y / uRes.y) + (h21(bid + 11.0) - 0.5) * 0.35;
    float grain4 = h21(floor(px / 4.0) + vec2(tick * 0.37, 0.0));
    if (bp * uErase + (grain4 - 0.5) * 0.08 > th) col = fill;

    // Crunch: darks kept as near-black silhouettes, lights swapped for the fill.
    float cm = vnoise(vec2(px.x / 140.0, px.y / 90.0) + vec2(0.0, slow * 0.37));
    float crunchZone = smoothstep(0.08, 0.3, p) * (1.0 - smoothstep(0.75, 1.0, p));
    if (cm * crunchZone * uCrunch > 0.36) {
      vec2 q = (floor(px / 3.0) + 0.5) * 3.0;
      vec3 s = scene(q / uRes);
      float dither = (h21(floor(px / 3.0)) - 0.5) * 0.12;
      col = luma(s) + dither < luma(fill) * 0.72 ? s * 0.22 : fill;
    }

    // Thermal: posterised false colour in 6px cells.
    float hm = vnoise(vec2(px.x / 220.0, px.y / 120.0) + vec2(3.7, slow * 0.21 + uTime * 0.03));
    float heatZone = smoothstep(0.18, 0.42, p) * (1.0 - smoothstep(0.8, 1.0, p));
    if (hm * heatZone * uHeat > 0.4) {
      vec2 q = (floor(px / 6.0) + 0.5) * 6.0;
      col = heat(luma(scene(q / uRes)) * 1.3 + (hm - 0.4) * 0.6);
    }

    // Strips: variable widths, a quarter of them flickering, denser further right.
    float coarse = floor(px.x / (uStrip * 4.0));
    float pick = h11(coarse * 1.7 + 0.3);
    float sw = uStrip * (pick < 0.45 ? 1.0 : (pick < 0.75 ? 0.5 : 2.0));
    float local = floor(px.x / sw);
    float sid = local + coarse * 31.0;
    float era = h11(sid * 0.37 + 1.0) < 0.25 ? tick : slow;
    float r0 = h21(vec2(sid, era));
    float r1 = h21(vec2(sid + 13.0, era));
    float r2 = h21(vec2(sid + 29.0, era));
    float r3 = h21(vec2(sid + 47.0, era));
    float sp = clamp(((local + 0.5) * sw - edgeX) / span, 0.0, 1.0) * uAmount;
    float y0 = r1 * 0.9;
    float len = mix(0.12, 1.0, r2 * r2);
    if (r0 < sp * 0.9 - 0.05 && top > y0 && top < y0 + len) {
      if (r3 < 0.45) {
        vec2 shift = vec2(
          -h21(vec2(sid, era + 5.0)) * 0.3 * sp,
          (h21(vec2(sid, era + 7.0)) - 0.5) * 0.4 * sp
        );
        vec2 su = uv + shift;
        float qy = h21(vec2(sid, 3.0)) < 0.3 ? 8.0 : 1.0;
        su.y = (floor(su.y * uRes.y / qy) + 0.5) * qy / uRes.y;
        bool outside = su.x < 0.0 || su.x > 1.0 || su.y < 0.0 || su.y > 1.0;
        col = outside ? fill : vec3(scene(su + vec2(2.0 / uRes.x, 0.0)).r, scene(su).gb);
      } else if (r3 < 0.6) {
        col = scene(vec2(uv.x, 1.0 - y0));
      } else if (r3 < 0.7) {
        col = clean * 0.18;
      } else if (r3 < 0.8) {
        vec3 pink = vec3(1.0, 0.36, 0.62);
        vec3 orange = vec3(1.0, 0.5, 0.25);
        col = mix(orange, pink, smoothstep(y0, y0 + len, top)) * (0.7 + 0.4 * luma(clean));
      } else {
        col = heat(luma(clean) * 1.2);
      }
    }

    // Scan lines: 1px dashed verticals.
    float ls = 41.0;
    float lid = floor(px.x / ls);
    float lx = (lid + h11(lid * 3.3 + 2.0)) * ls;
    float lp = clamp((lx - edgeX) / span, 0.0, 1.0) * uAmount;
    if (abs(px.x - lx) < 0.6 && h11(lid * 7.1 + slow) < lp * 0.5) {
      float dash = step(0.45, fract(top * uRes.y / (3.0 + 6.0 * h11(lid))));
      col = mix(col, vec3(1.0), 0.55 * dash);
    }
  }

  if (uGuide > 0.5 && abs(px.x - uSplit * uRes.x) < 0.5) {
    col = mix(col, vec3(1.0), 0.35 * step(0.5, fract(px.y / 6.0)));
  }

  col += (h21(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * uGrain;
  gl_FragColor = vec4(col, 1.0);
}
`;
